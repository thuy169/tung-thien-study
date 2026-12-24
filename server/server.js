// Tùng Thiện Study — room server.
// Authoritative for: room membership, host, question pack, quiz session (votes, answers, scoring, timers),
// shared scratchpad. Relays avatar transforms at a fixed tick rate.
// Also serves the client folder over HTTP so the game can be played in a browser / over LAN.

import http from 'node:http';
import { readFile, writeFile, mkdir, stat } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import crypto from 'node:crypto';
import { WebSocketServer } from 'ws';
import { validatePack, publicQuestion, answerKey, isCorrect, describeAnswer } from '../client/shared/questionSchema.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CLIENT_DIR = path.resolve(__dirname, '..', 'client');
const PORT = Number(process.env.PORT) || 3000;
const TICK_HZ = 15;
const MAX_PLAYERS = 40;   // one shared world for everyone
const EMOTES = ['wave', 'thumbs', 'think', 'party', 'clap', 'question'];
const COLORS = ['#4f8cff', '#ff7a59', '#2ed3a0', '#c77dff', '#ffc145', '#ff5d8f', '#38c6e8', '#9be15d', '#f78c6b', '#a0a8ff', '#e2c044', '#6fd6ff', '#ff9ff3', '#54a0ff', '#1dd1a1', '#feca57'];

// ---------------------------------------------------------------- HTTP (static client)
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.ico': 'image/x-icon' };

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://x');
    if (url.pathname === '/health') {
      res.writeHead(200, { 'content-type': 'application/json' });
      return res.end(JSON.stringify({ ok: true, rooms: rooms.size, players: [...rooms.values()].reduce((n, r) => n + r.players.size, 0), accounts: acc.store, accountsNote: acc.note || undefined }));
    }
    if (url.pathname === '/api/account') {
      const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'content-type', 'access-control-allow-methods': 'POST, OPTIONS', 'cache-control': 'no-store' };
      if (req.method === 'OPTIONS') { res.writeHead(204, cors); return res.end(); }
      if (req.method !== 'POST') { res.writeHead(405, cors); return res.end(); }
      const ip = String(req.headers['cf-connecting-ip'] || String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || req.socket.remoteAddress || '');
      let r;
      try { r = await accountApi(JSON.parse(await readBody(req, 90000)), ip); }
      catch (e) { if (!e.status) { console.warn('account:', e.message); if (!acc.note) acc.note = String(e.message).slice(0, 140); } r = [e.status || 500, e.status === 413 ? 'Dữ liệu quá lớn.' : e.status === 400 ? 'Yêu cầu không hợp lệ.' : 'Máy chủ đang bận, thử lại sau nhé.']; }
      res.writeHead(r[0], { ...cors, 'content-type': 'application/json; charset=utf-8' });
      return res.end(JSON.stringify(typeof r[1] === 'string' ? { ok: false, msg: r[1] } : { ok: true, ...r[1] }));
    }
    let rel = decodeURIComponent(url.pathname);
    if (rel.endsWith('/')) rel += 'index.html';
    const file = path.resolve(CLIENT_DIR, '.' + rel);
    if (!file.startsWith(CLIENT_DIR + path.sep)) { res.writeHead(403); return res.end('Forbidden'); }
    const st = await stat(file).catch(() => null);
    if (!st || !st.isFile()) { res.writeHead(404); return res.end('Not found'); }
    const tag = `"${st.size.toString(36)}-${Math.floor(st.mtimeMs).toString(36)}"`;      // the browser asks again every time, but what it still has is not sent again (map files of a district one comes back to)
    if (String(req.headers['if-none-match'] || '').includes(tag)) { res.writeHead(304, { etag: tag, 'cache-control': 'no-cache' }); return res.end(); }
    res.writeHead(200, { 'content-type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream', 'cache-control': 'no-cache', etag: tag });
    res.end(await readFile(file));
  } catch (e) {
    res.writeHead(500); res.end('Server error');
  }
});

// ---------------------------------------------------------------- Guestbook wall (bảng lưu bút toàn trường)
// One wall for the whole school, kept in memory and saved to data/wall.json (best effort).
const WALL_FILE = path.resolve(process.env.WALL_FILE || path.join(__dirname, '..', 'data', 'wall.json'));
const WALL_MAX = 300;
const PAPERS = ['yellow', 'pink', 'blue', 'green', 'orange', 'purple', 'white'];
let wall = [];
if (!(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_KEY)) { try { const w = JSON.parse(readFileSync(WALL_FILE, 'utf8')); if (Array.isArray(w)) wall = w.slice(-WALL_MAX); } catch { /* no wall yet */ } }
// Supabase (optional, set SUPABASE_URL + SUPABASE_SERVICE_KEY on the host): notes survive redeploys.
// Table public.wall_notes – see SUPABASE.md. Without it, the wall falls back to data/wall.json.
const SB_URL = (process.env.SUPABASE_URL || '').trim().replace(/\/+$/, '');
const SB_KEY = (process.env.SUPABASE_SERVICE_KEY || '').trim();
const useSupabase = !!(SB_URL && SB_KEY);
async function sb(method, query = '', body) {
  const headers = { apikey: SB_KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' };
  if (SB_KEY.startsWith('eyJ')) headers.Authorization = `Bearer ${SB_KEY}`;   // legacy JWT keys; new sb_secret_ keys go in apikey only
  const r = await fetch(`${SB_URL}/rest/v1/wall_notes${query}`, { method, headers, body: body ? JSON.stringify(body) : undefined });
  if (!r.ok) throw new Error(`Supabase ${method} ${r.status}: ${(await r.text()).slice(0, 200)}`);
  return method === 'GET' ? r.json() : null;
}
const toRow = (n) => ({ id: n.id, by_id: n.by, name: n.name, color: n.color, text: n.text, ts: n.ts, paper: n.paper, x: n.x, y: n.y, rot: n.rot });
const fromRow = (r) => ({ id: r.id, by: r.by_id, name: r.name, color: r.color, text: r.text, ts: Number(r.ts), paper: r.paper, x: Number(r.x), y: Number(r.y), rot: r.rot });
if (useSupabase) {
  sb('GET', `?select=*&order=ts.desc&limit=${WALL_MAX}`)
    .then(rows => { const old = wall; wall = rows.map(fromRow).reverse(); for (const n of old) if (!wall.some(w => w.id === n.id)) wall.push(n); console.log(`Wall: ${wall.length} notes loaded from Supabase`); })
    .catch(e => console.warn('Wall: Supabase load failed –', e.message));
}
function wallStore(kind, n) {
  if (useSupabase) {
    const p = kind === 'add' ? sb('POST', '', toRow(n)) : sb('DELETE', `?id=eq.${encodeURIComponent(n.id)}`);
    p.catch(e => console.warn('Wall: Supabase write failed –', e.message));
  } else saveWall();
}
let wallSaveTimer = null;
function saveWall() {
  clearTimeout(wallSaveTimer);
  wallSaveTimer = setTimeout(async () => {
    try { await mkdir(path.dirname(WALL_FILE), { recursive: true }); await writeFile(WALL_FILE, JSON.stringify(wall)); }
    catch (e) { console.warn('wall save failed:', e.message); }
  }, 1500);
}
// ---------------------------------------------------------------- Tài khoản: ví tiền, trang phục, quà (theo tên đăng nhập)
// One small JSON file per account: in a private Supabase Storage bucket when Supabase is set up (the server makes
// the bucket itself), otherwise in data/accounts/. Passwords are kept only as salted scrypt hashes.
const ACC_DIR = path.resolve(process.env.ACCOUNT_DIR || path.join(__dirname, '..', 'data', 'accounts'));
const ACC_BUCKET = 'tts-accounts';
const acc = { store: useSupabase ? 'supabase' : 'file', note: '', cache: new Map(), queue: new Map(), auth: 'both' };
async function sbStore(method, p, body, extra = {}) {
  const headers = { apikey: SB_KEY, ...extra }; if (acc.auth === 'both') headers.Authorization = `Bearer ${SB_KEY}`;
  const r = await fetch(`${SB_URL}/storage/v1/${p}`, { method, headers, body }), text = await r.text();
  let code = r.status; if (!r.ok) { try { code = Number(JSON.parse(text).statusCode) || code; } catch { /* not JSON */ } }
  return { ok: r.ok, code, text };
}
const accReady = (async () => {
  if (acc.store !== 'supabase') return;
  let why = '';
  for (const v of ['both', 'apikey']) {   // legacy keys want the Authorization header too, the new ones may not
    try {
      acc.auth = v;
      const r = await sbStore('POST', 'bucket', JSON.stringify({ id: ACC_BUCKET, name: ACC_BUCKET, public: false }), { 'Content-Type': 'application/json' });
      if (r.ok || r.code === 409 || /exist|duplicate/i.test(r.text)) { console.log('Accounts: Supabase storage ready'); return; }
      why = `${r.code} ${r.text.slice(0, 120)}`;
    } catch (e) { why = e.message; }
  }
  acc.store = 'file'; acc.note = 'supabase: ' + why.slice(0, 160); console.warn('Accounts: Supabase storage failed, using files –', why);
})();
const accFile = (k) => path.join(ACC_DIR, k + '.json');
async function accRead(k) {
  if (acc.store === 'supabase') {
    const r = await sbStore('GET', `object/${ACC_BUCKET}/${k}.json?t=${Date.now()}`);
    if (r.ok) return JSON.parse(r.text);
    if (r.code === 404 || /not.?found/i.test(r.text)) return null;
    acc.note = `read ${r.code} ${r.text.slice(0, 140)}`; throw new Error(`account read ${r.code}`);
  }
  try { return JSON.parse(await readFile(accFile(k), 'utf8')); } catch (e) { if (e.code === 'ENOENT') return null; throw e; }
}
/** create: only if there is no such account yet → false when the name is taken. */
async function accWrite(k, rec, create = false) {
  const body = JSON.stringify(rec);
  if (acc.store === 'supabase') {
    const r = await sbStore('POST', `object/${ACC_BUCKET}/${k}.json`, body, { 'Content-Type': 'application/json', 'cache-control': 'max-age=0', 'x-upsert': create ? 'false' : 'true' });
    if (r.ok) return true;
    if (create && (r.code === 409 || /exist|duplicate/i.test(r.text))) return false;
    acc.note = `write ${r.code} ${r.text.slice(0, 140)}`; throw new Error(`account write ${r.code}`);
  }
  await mkdir(ACC_DIR, { recursive: true });
  try { await writeFile(accFile(k), body, { flag: create ? 'wx' : 'w' }); return true; } catch (e) { if (create && e.code === 'EEXIST') return false; throw e; }
}
function accSet(k, rec) { acc.cache.delete(k); acc.cache.set(k, rec); if (acc.cache.size > 3000) acc.cache.delete(acc.cache.keys().next().value); }
async function accGet(k) { if (acc.cache.has(k)) return acc.cache.get(k); const r = await accRead(k); accSet(k, r); return r; }
/** One thing at a time per account. */
function accLock(k, fn) {
  const p = (acc.queue.get(k) || Promise.resolve()).then(fn, fn), tail = p.catch(() => {});
  acc.queue.set(k, tail); tail.then(() => { if (acc.queue.get(k) === tail) acc.queue.delete(k); });
  return p;
}
const sha = (s) => crypto.createHash('sha256').update(String(s)).digest('hex');
const scrypt = (pass, salt) => new Promise((res, rej) => crypto.scrypt(pass, salt, 32, (e, k) => (e ? rej(e) : res(k.toString('hex')))));
const hits = new Map();
const over = (key, max, ms) => { const h = hits.get(key); return !!h && Date.now() - h.t < ms && h.n >= max; };
const hit = (key, ms) => { const h = hits.get(key), now = Date.now(); if (!h || now - h.t >= ms) hits.set(key, { t: now, n: 1 }); else h.n++; };
setInterval(() => { const now = Date.now(); for (const [k, h] of hits) if (now - h.t > 3600000) hits.delete(k); }, 600000).unref();
function readBody(req, max) {
  return new Promise((res, rej) => {
    let n = 0; const parts = [];
    req.on('data', (c) => { n += c.length; if (n > max) { rej(Object.assign(new Error('too big'), { status: 413 })); req.destroy(); } else parts.push(c); });
    req.on('end', () => res(Buffer.concat(parts).toString('utf8'))); req.on('error', rej);
  });
}
/** What an account may hold: the wallet, the look, the wardrobe, Santa's presents and the phone. */
function cleanData(d) {
  const o = {}, m = Number(d?.money);
  o.money = Number.isFinite(m) ? Math.max(-1e9, Math.min(Number.MAX_SAFE_INTEGER, Math.round(m))) : 100000;
  for (const k of ['look', 'gifts', 'phone']) if (d?.[k] && typeof d[k] === 'object' && !Array.isArray(d[k])) o[k] = d[k];
  if (d?.goods && typeof d.goods === 'object' && !Array.isArray(d.goods)) o.goods = Object.fromEntries(Object.entries(d.goods).filter(([k, n]) => k.length < 60 && Number.isInteger(n) && n > 0 && n < 1e6).slice(0, 700));
  if (d?.fuel && typeof d.fuel === 'object' && !Array.isArray(d.fuel)) o.fuel = Object.fromEntries(Object.entries(d.fuel).filter(([k, n]) => /^[a-z0-9]{1,12}$/i.test(k) && Number.isFinite(n) && n >= 0 && n <= 1000).slice(0, 120));      // litres left in each vehicle
  const cars = d?.cars, near = (v) => Number.isFinite(v) && Math.abs(v) <= 20000, spot = (p) => Array.isArray(p) && p.length === 3 && p.every(near);
  if (cars && typeof cars === 'object' && !Array.isArray(cars)) {      // where each vehicle stands (p, u), or that it was never fetched (g)
    o.cars = {}; for (const [k, r] of Object.entries(cars).slice(0, 120)) {
      if (!/^[a-z0-9]{1,12}$/i.test(k) || !r || typeof r !== 'object') continue; const q = o.cars[k] = { s: 'g' };
      if (near(r.x) && near(r.z) && near(r.a)) { q.x = r.x; q.z = r.z; q.a = r.a; q.y = near(r.y) ? r.y : 0; if (r.s === 'p' || r.s === 'u') q.s = r.s; }
      if (r.s === 'r' && spot(r.r?.f)) { [q.x, q.z, q.a] = r.r.f; q.y = 0; q.s = 'p'; }      // (until 24 December 2026 they were towed or driven to their owner)
    }
  }
  if (Array.isArray(d?.owned)) o.owned = [...new Set(d.owned.filter(x => typeof x === 'string' && x.length < 40))].slice(0, 200);
  if (JSON.stringify(o).length > 40000) throw Object.assign(new Error('too big'), { status: 413 });
  return o;
}
const BAD_LOGIN = 'Sai tên đăng nhập hoặc mật khẩu.';
async function accountApi(m, ip) {
  if (!m || typeof m !== 'object') throw Object.assign(new Error('bad'), { status: 400 });
  await accReady;
  const user = String(m.user || '').trim().toLowerCase(), op = m.op;
  if (!/^[a-z0-9_.]{3,20}$/.test(user)) return [400, 'Tên đăng nhập gồm 3–20 ký tự: chữ không dấu, số, dấu _ hoặc dấu chấm.'];
  if (op === 'register' || op === 'login') {
    const pass = String(m.pass || '');
    if (pass.length < 6 || pass.length > 72) return [400, 'Mật khẩu cần từ 6 đến 72 ký tự.'];
    // a whole class may sit behind one school address, so the limits per address are generous
    if (over(op + ip, op === 'register' ? 60 : 200, 3600000) || over('fail' + user, 8, 600000)) return [429, 'Thử quá nhiều lần rồi, đợi khoảng 10 phút rồi thử lại nhé.'];
    hit(op + ip, 3600000);
    return accLock(user, async () => {
      const token = crypto.randomBytes(24).toString('base64url');
      if (op === 'register') {
        if (await accGet(user)) return [409, 'Tên đăng nhập này đã có người dùng, hãy chọn tên khác.'];
        const salt = crypto.randomBytes(16).toString('hex');
        const rec = { user, salt, hash: await scrypt(pass, salt), tokens: [sha(token)], data: cleanData(m.data), created: Date.now(), saved: Date.now() };
        if (!(await accWrite(user, rec, true))) { acc.cache.delete(user); return [409, 'Tên đăng nhập này đã có người dùng, hãy chọn tên khác.']; }
        accSet(user, rec);
        return [200, { user, token, data: rec.data, saved: rec.saved }];
      }
      const rec = await accGet(user), got = Buffer.from(await scrypt(pass, rec?.salt || 'none'), 'hex');
      if (!rec || !crypto.timingSafeEqual(got, Buffer.from(rec.hash, 'hex'))) { hit('fail' + user, 600000); return [401, BAD_LOGIN]; }
      rec.tokens = [...rec.tokens, sha(token)].slice(-5);   // signed in on up to five devices
      await accWrite(user, rec);
      return [200, { user, token, data: rec.data, saved: rec.saved }];
    });
  }
  if (op !== 'load' && op !== 'save' && op !== 'fuel' && op !== 'logout') return [400, 'Yêu cầu không hợp lệ.'];
  return accLock(user, async () => {
    const rec = await accGet(user), t = sha(m.token || '');
    if (!rec || !rec.tokens.includes(t)) return [401, 'Phiên đăng nhập đã hết, hãy đăng nhập lại.'];
    if (op === 'load') return [200, { data: rec.data, saved: rec.saved }];
    if (op === 'logout') { rec.tokens = rec.tokens.filter(x => x !== t); await accWrite(user, rec); return [200, {}]; }
    if (over('save' + user, 40, 60000)) return [429, 'Lưu quá nhanh, đợi một chút nhé.'];
    hit('save' + user, 60000);
    if (m.base !== undefined && m.base !== rec.saved && rec.by !== t) return [409, { ok: false, msg: 'Máy khác vừa lưu.', data: rec.data, saved: rec.saved }];      // another device has saved since this one looked: it has to put both together first (account.js, merge)
    if (op === 'fuel') rec.data = cleanData({ ...rec.data, fuel: m.fuel, ...(m.cars && { cars: m.cars }) });      // only petrol and places of the vehicles: the rest stays as whichever device left it
    else rec.data = cleanData(m.data); rec.saved = Math.max(Date.now(), (rec.saved || 0) + 1); rec.by = t;
    await accWrite(user, rec);
    return [200, { saved: rec.saved }];
  });
}

function broadcastAll(msg) {
  const data = JSON.stringify(msg);
  for (const r of rooms.values()) for (const p of r.players.values()) if (p.ws.readyState === 1) p.ws.send(data);
}

// ---------------------------------------------------------------- Trợ lý AI: Gemini (tùy chọn)
// Set GEMINI_API_KEY on the host to let the teachers and the Gemini app answer any question.
// Without it the client falls back to its built-in tutor (tutor.js).
const GEMINI_KEY = (process.env.GEMINI_API_KEY || '').trim();
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-3.8-flash';
// when a model is overloaded or out of quota the next one answers; it is tried again after 3 minutes
const GEMINI_MODELS = [...new Set([GEMINI_MODEL, 'gemini-3.6-flash', 'gemini-3.5-flash-lite'])];
const modelRest = new Map();
const GEMINI_URL = process.env.GEMINI_URL || 'https://generativelanguage.googleapis.com/v1beta/interactions';
const ai = !!GEMINI_KEY;
if (ai) console.log('AI: Gemini on –', GEMINI_MODEL);
const AI_DAILY = Number(process.env.AI_DAILY_LIMIT) || 2000;
let aiDay = '', aiCount = 0;
const AI_BLOCKED = new Set(['safety', 'jailbreak', 'prohibited_content', 'blocklist']);
const SAFETY = ['harassment', 'hate_speech', 'sexually_explicit', 'dangerous_content', 'jailbreak'].map(type => ({ type, threshold: 'block_low_and_above' }));
const STUDENT_RULES = `
- Người dùng là học sinh THPT, có thể dưới 18 tuổi: từ chối nhẹ nhàng nội dung không phù hợp lứa tuổi. Nếu em nói về việc tự làm hại bản thân, bị bạo lực hay xâm hại, hãy động viên em báo ngay người lớn tin cậy và gọi Tổng đài Quốc gia Bảo vệ trẻ em 111.
- Không hỏi và không nhắc lại thông tin cá nhân của học sinh (họ tên, số điện thoại, địa chỉ, mật khẩu).
- Nếu được hỏi, luôn nói thật rằng bạn là AI (Gemini của Google), không phải người thật.`;

/** Chat history → one prompt. Sent whole each time with store:false, so Google keeps no conversation state. */
function aiPrompt(hist, turns, chars) {
  const list = (Array.isArray(hist) ? hist : []).slice(-turns)
    .map(h => ({ me: h?.role !== 'assistant', text: String(h?.content ?? '').slice(0, chars).trim() })).filter(h => h.text);
  const last = list.pop();
  if (!last?.me) return null;
  return list.length ? `Cuộc trò chuyện trước đó:\n\n${list.map(h => (h.me ? 'Học sinh: ' : 'Bạn: ') + h.text).join('\n\n')}\n\n---\nTin nhắn mới của học sinh (hãy trả lời tin này):\n${last.text}` : last.text;
}
/** → { text } | { blocked: true } | null; throws Error with .status */
async function askGemini(system, input, level) {
  if (!input) return null;
  const now = Date.now(), ready = GEMINI_MODELS.filter(m => (modelRest.get(m) || 0) < now);
  let err = null;
  for (const model of ready.length ? ready : GEMINI_MODELS) {
    try { const r = await callGemini(model, system, input, level); if (r) return r; }
    catch (e) {
      err = e; console.warn('AI error –', model, e.status || '', e.message);
      if (e.status === 401 || e.status === 403) break;          // bad key: no other model will help
      modelRest.set(model, Date.now() + 180000);
    }
  }
  if (err) throw err;
  return null;
}
async function callGemini(model, system, input, level) {
  const r = await fetch(GEMINI_URL, {
    method: 'POST', signal: AbortSignal.timeout(32000),
    headers: { 'x-goog-api-key': GEMINI_KEY, 'content-type': 'application/json', 'Api-Revision': '2026-05-20' },
    body: JSON.stringify({
      model, store: false, system_instruction: system + STUDENT_RULES, input,
      generation_config: { max_output_tokens: 8000, ...(model === GEMINI_MODEL ? { thinking_level: level } : {}) }, safety_settings: SAFETY,
    }),
  });
  const raw = await r.json().catch(() => null), j = Array.isArray(raw) ? raw[0] : raw;
  if (!r.ok || j?.error) {
    if (AI_BLOCKED.has(j?.error?.code)) return { blocked: true };
    throw Object.assign(new Error(String(j?.error?.message || 'HTTP error').slice(0, 200)), { status: r.status });
  }
  const text = (j?.steps || []).filter(x => x.type === 'model_output').flatMap(x => x.content || []).filter(c => c.type === 'text').map(c => c.text).join('').trim();
  return text ? { text } : null;
}
async function askTeacher(m) {
  const who = m.title === 'Thầy' ? 'thầy' : 'cô';
  const system = `Bạn là trợ lý AI đóng vai ${who} giáo dạy môn ${String(m.sub ?? '').slice(0, 60)} ở trường THPT Tùng Thiện (Sơn Tây, Hà Nội), đang trò chuyện với một học sinh trong game học tập 3D của trường.
- Luôn trả lời bằng tiếng Việt (môn Tiếng Anh thì được xen tiếng Anh), xưng ${who}, gọi học sinh là em; giọng thân thiện, kiên nhẫn, khích lệ.
- Khi em hỏi bài: giảng từng bước ngắn gọn, giải thích vì sao, rồi gợi ý em tự làm câu tương tự. Với bài tập về nhà, hướng dẫn cách làm chứ không chỉ đưa đáp số.
- Em có thể hỏi bài của môn khác hoặc kiến thức chung; vẫn trả lời đầy đủ, không từ chối chỉ vì câu hỏi ngoài môn.
- Câu hỏi đơn giản thì trả lời ngắn gọn. Dùng **in đậm** và gạch đầu dòng khi cần, không dùng tiêu đề markdown; công thức viết bằng LaTeX trong dấu $...$.`;
  const r = await askGemini(system, aiPrompt(m.hist, 12, 4000), 'low');
  return r?.blocked ? { text: `Câu này ${who} không trả lời được em ạ. Mình hỏi chuyện khác nhé!` } : r;
}
const APP_SYSTEM = `Bạn là Gemini, trợ lý AI của Google, đang chạy trên máy tính phòng Tin học của trường THPT Tùng Thiện (Sơn Tây, Hà Nội) trong một game học tập 3D.
- Trả lời bằng tiếng Việt, trừ khi học sinh viết bằng ngôn ngữ khác hoặc hỏi về ngoại ngữ.
- Giúp tra cứu kiến thức, giải thích khái niệm, giải bài tập mọi môn theo chương trình GDPT 2018, viết và sửa văn, lập trình, lập dàn ý, ôn thi.
- Khi giải bài tập: trình bày từng bước rõ ràng, nêu kiến thức dùng ở mỗi bước, có đáp số cuối cùng, rồi gợi ý cách tự kiểm tra.
- Dùng Markdown khi giúp dễ đọc. Công thức viết LaTeX trong $...$ (cùng dòng) hoặc $$...$$ (riêng dòng).
- Bạn không tra cứu web được: với thông tin mới hoặc không chắc chắn, hãy nói rõ là cần kiểm tra lại.
- Không giúp gian lận trong lúc đang thi hay kiểm tra.`;
async function askAssistant(m) {
  const r = await askGemini(APP_SYSTEM, aiPrompt(m.hist, 20, 6000), 'medium');
  return r?.blocked ? { text: 'Xin lỗi, mình không thể giúp với yêu cầu này. Bạn thử hỏi nội dung học tập khác nhé.' } : r;
}

// ---------------------------------------------------------------- Rooms
const rooms = new Map();
let nextId = 1;

function makeCode() {
  const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let c;
  do { c = Array.from({ length: 5 }, () => A[Math.floor(Math.random() * A.length)]).join(''); } while (rooms.has(c));
  return c;
}

const WORLD_CODE = 'CHUNG';
function createRoom(code) {
  const room = { code: code || makeCode(), hostId: null, players: new Map(), pack: null, session: null, notes: [], strokes: [], dirty: false, advanceTimer: null };
  rooms.set(room.code, room);
  return room;
}

function send(ws, msg) { if (ws.readyState === 1) ws.send(JSON.stringify(msg)); }
function broadcast(room, msg, exceptId = null) {
  const data = JSON.stringify(msg);
  for (const p of room.players.values()) if (p.id !== exceptId && p.ws.readyState === 1) p.ws.send(data);
}
function playerInfo(p) { return { id: p.id, name: p.name, color: p.color, state: p.state, look: p.look || null, mic: !!p.mic, cars: p.cars || [] }; }
/** The vehicles of a player that stand somewhere: [[code, x, z, yaw, 0, y]]; only one is out at a time. */
function cleanCars(l) {
  return (Array.isArray(l) ? l.slice(0, 1) : []).filter(q => Array.isArray(q) && Number.isInteger(q[0]) && q[0] > 3 && q[0] < 200 && q.length === 6 && q.every(v => Number.isFinite(v) && Math.abs(v) <= FAR));
}
function packInfo(room) {
  if (!room.pack) return null;
  const { pack, subjects, questions } = room.pack;
  const bySubject = {};
  for (const q of questions) bySubject[q.subject] = (bySubject[q.subject] || 0) + 1;
  return { ...pack, subjects, count: questions.length, bySubject };
}
function roomSnapshot(room) {
  return {
    code: room.code, hostId: room.hostId,
    players: [...room.players.values()].map(playerInfo),
    pack: packInfo(room), session: sessionView(room),
    notes: room.notes, strokes: room.strokes, wall,
  };
}

// ---------------------------------------------------------------- Quiz session
function points(q, hintsUsed, streak, secondsLeftFrac) {
  const base = [0, 100, 150, 200][q.difficulty] || 100;
  const streakBonus = Math.min(streak, 5) * 0.1 * base;
  const timeBonus = secondsLeftFrac > 0 ? Math.round(50 * secondsLeftFrac) : 0;
  return Math.max(10, Math.round(base + streakBonus + timeBonus - hintsUsed * 25));
}

function sessionView(room) {
  const s = room.session;
  if (!s) return null;
  const q = s.questions[s.index];
  return {
    mode: s.mode, status: s.status, index: s.index, total: s.questions.length,
    question: q && s.status !== 'finished' ? publicQuestion(q) : null,
    hints: q ? q.hints.slice(0, s.hintsShown) : [],
    votes: Object.fromEntries(Object.entries(s.votes).map(([id, v]) => [id, v.raw])),
    endsAt: s.endsAt, questionEndsAt: s.questionEndsAt, startedAt: s.startedAt,
    stats: s.stats, playerStats: s.playerStats, revealed: s.revealed, history: s.status === 'finished' ? s.history : undefined,
    serverNow: Date.now(),
  };
}
function pushSession(room) { broadcast(room, { t: 'session', session: sessionView(room) }); }

function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

function startSession(room, opts) {
  const all = room.pack.questions;
  const subjects = Array.isArray(opts.subjects) && opts.subjects.length ? new Set(opts.subjects) : null;
  const diff = Number(opts.difficulty) || 0;
  let pool = all.filter(q => (!subjects || subjects.has(q.subject)) && (!diff || q.difficulty === diff));
  if (!pool.length) return 'Không có câu hỏi nào khớp bộ lọc.';
  pool = opts.shuffle === false ? pool : shuffle([...pool]);
  const count = Math.max(1, Math.min(pool.length, Number(opts.count) || pool.length));
  const mode = opts.mode === 'sprint' ? 'sprint' : 'study';
  const now = Date.now();
  clearTimeout(room.advanceTimer);
  room.session = {
    mode, questions: pool.slice(0, count), index: 0, status: 'question',
    votes: {}, hintsShown: 0, revealed: null,
    questionTime: mode === 'study' ? Math.max(0, Math.min(600, Number(opts.questionTime) || 0)) : 0,
    startedAt: now,
    endsAt: mode === 'sprint' ? now + Math.max(30, Math.min(1800, Number(opts.sprintSeconds) || 180)) * 1000 : null,
    questionEndsAt: null, questionStartedAt: now,
    stats: { answered: 0, correct: 0, streak: 0, bestStreak: 0, score: 0, hintsUsed: 0 },
    playerStats: {}, history: [],
  };
  beginQuestion(room);
}

function beginQuestion(room) {
  const s = room.session;
  const q = s.questions[s.index];
  s.status = 'question'; s.votes = {}; s.hintsShown = 0; s.revealed = null;
  s.questionStartedAt = Date.now();
  const limit = q.timeLimit || s.questionTime;
  s.questionEndsAt = s.mode === 'study' && limit ? Date.now() + limit * 1000 : null;
  pushSession(room);
}

function resolveQuestion(room, reason) {
  const s = room.session;
  if (!s || s.status !== 'question') return;
  const q = s.questions[s.index];
  // Tally — majority wins, ties go to the answer that was chosen first.
  const tally = new Map();
  for (const v of Object.values(s.votes)) {
    if (v.key === null) continue;
    const t = tally.get(v.key) || { n: 0, first: Infinity, raw: v.raw };
    t.n++; t.first = Math.min(t.first, v.ts);
    tally.set(v.key, t);
  }
  let teamKey = null, best = null;
  for (const [k, t] of tally) if (!best || t.n > best.n || (t.n === best.n && t.first < best.first)) { best = t; teamKey = k; }
  const correct = isCorrect(q, teamKey);
  const st = s.stats;
  st.answered++;
  let gained = 0;
  if (correct) {
    st.correct++; st.streak++; st.bestStreak = Math.max(st.bestStreak, st.streak);
    let frac = 0;
    if (s.mode === 'sprint') frac = 0.5; else if (s.questionEndsAt) frac = Math.max(0, (s.questionEndsAt - Date.now()) / (s.questionEndsAt - s.questionStartedAt));
    gained = points(q, s.hintsShown, st.streak - 1, frac);
    st.score += gained;
  } else st.streak = 0;
  st.hintsUsed += s.hintsShown;
  const right = [];   // players whose own answer was right (they earn game money)
  for (const [pid, v] of Object.entries(s.votes)) {
    const ps = s.playerStats[pid] || (s.playerStats[pid] = { name: room.players.get(Number(pid))?.name || '?', votes: 0, correct: 0 });
    ps.votes++;
    if (isCorrect(q, v.key)) { ps.correct++; right.push(Number(pid)); }
  }
  s.revealed = {
    reason, teamAnswer: best ? best.raw : null, correct, gained, right, difficulty: q.difficulty, type: q.type,
    answer: q.answer,
    answerText: describeAnswer(q), solution: q.solution, allHints: q.hints, source: q.source,
  };
  s.history.push({ id: q.id, subject: q.subject, topic: q.topic, correct, teamAnswer: best ? best.raw : null });
  s.status = 'reveal';
  s.questionEndsAt = null;
  pushSession(room);
  if (s.mode === 'sprint') {
    clearTimeout(room.advanceTimer);
    room.advanceTimer = setTimeout(() => advance(room), correct ? 1800 : 3200);
  }
}

function advance(room) {
  const s = room.session;
  if (!s || s.status !== 'reveal') return;
  if (s.index + 1 >= s.questions.length || (s.endsAt && Date.now() >= s.endsAt)) return finishSession(room);
  s.index++;
  beginQuestion(room);
}

function finishSession(room) {
  const s = room.session;
  if (!s) return;
  clearTimeout(room.advanceTimer);
  s.status = 'finished'; s.questionEndsAt = null;
  pushSession(room);
}

function maybeAutoResolve(room) {
  const s = room.session;
  if (!s || s.status !== 'question' || room.players.size === 0) return;
  const allVoted = [...room.players.keys()].every(id => s.votes[id] && s.votes[id].key !== null);
  if (allVoted) resolveQuestion(room, 'all-voted');
}

// Session clocks.
setInterval(() => {
  const now = Date.now();
  for (const room of rooms.values()) {
    const s = room.session;
    if (!s) continue;
    if (s.endsAt && now >= s.endsAt && s.status !== 'finished') {
      if (s.status === 'question' && Object.keys(s.votes).length) resolveQuestion(room, 'time');
      finishSession(room);
    } else if (s.status === 'question' && s.questionEndsAt && now >= s.questionEndsAt) {
      resolveQuestion(room, 'time');
    }
  }
}, 250);

// Transform relay.
setInterval(() => {
  for (const room of rooms.values()) {
    if (!room.dirty) continue;
    room.dirty = false;
    const s = [];
    for (const p of room.players.values()) {
      if (!p.moved) continue;
      p.moved = false;
      const st = p.state;
      s.push([p.id, st.p[0], st.p[1], st.p[2], st.ry, st.sit, st.mv, st.air || 0, st.hb ?? -1, st.tr || '', st.bk || 0]);
    }
    if (s.length) broadcast(room, { t: 'st', s });
  }
}, 1000 / TICK_HZ);

const FAR = 20000;   // metres from the school: the map ends well inside this

// ---------------------------------------------------------------- Badminton (client/js/badminton.js)
// player.bd = { c: court 0–3, k: 'wait' | 'solo' | 'duel', to, side, s: points [side 0, side 1] (one array for both), again }. Side 0, the one who waited, is the referee: only his page sends the points.
const bdSay = (p, k, d = {}) => send(p.ws, { t: 'bd', k, ...d });
function bdEnd(room, player, why) { const b = player.bd; if (!b) return; player.bd = null; const foe = b.to && room.players.get(b.to); if (foe?.bd?.to === player.id) { foe.bd = null; bdSay(foe, 'end', { why }); } }
function bdMessage(room, player, m) {
  const k = String(m.k || ''), b = player.bd, foe = b?.to ? room.players.get(b.to) : null, now = Date.now(), nums = (l, n, max) => Array.isArray(l) && l.length === n && l.every(v => Number.isFinite(v) && Math.abs(v) <= max);
  if (['ask', 'wait', 'solo', 'join'].includes(k)) {
    if (now - (player.bdAt || 0) > 5000) { player.bdAt = now; player.bdN = 0; } if (++player.bdN > 20) return;
    if (k === 'ask') return bdSay(player, 'courts', { l: [...room.players.values()].filter(p => p.bd && p.id !== player.id).map(p => [p.bd.c, p.id, p.bd.k]) });
    const c = Number(m.c); if (!Number.isInteger(c) || c < 0 || c > 3 || b?.k === 'duel') return; if (b) bdEnd(room, player, 'quit');
    const here = [...room.players.values()].filter(p => p.bd?.c === c), near = (p) => Math.hypot(p.state.p[0] - player.state.p[0], p.state.p[2] - player.state.p[2]) < 60;
    if (k !== 'join') {
      if (here.length) return bdSay(player, 'no', { why: here[0].bd.k === 'wait' ? 'Đã có bạn chờ ở sân này. Bấm lại để vào đấu cùng nhé.' : 'Sân này đang có trận, bạn ra sân khác nhé.' });
      player.bd = { c, k }; bdSay(player, 'ok', { c, w: k }); if (k === 'wait' && now - (player.bdCall || 0) > 15000) { player.bdCall = now; for (const p of room.players.values()) if (p !== player && near(p)) bdSay(p, 'waiting', { id: player.id, c }); } return;
    }
    const to = here.find(p => p.id === Number(m.to) && p.bd.k === 'wait'); if (!to || to === player || to.ws.readyState !== 1 || !near(to)) return bdSay(player, 'no', { why: 'Bạn ấy không còn chờ ở sân này nữa.' });
    const s = [0, 0]; to.bd = { c, k: 'duel', to: player.id, side: 0, s }; player.bd = { c, k: 'duel', to: to.id, side: 1, s }; bdSay(to, 'start', { c, foe: player.id, side: 0, first: 1 }); bdSay(player, 'start', { c, foe: to.id, side: 1, first: 1 }); return;
  }
  if (k === 'quit') return bdEnd(room, player, 'quit');
  if (!foe || b.k !== 'duel') return; const { s } = b, sum = s[0] + s[1], over = Math.max(...s) >= 11, r = Number(m.r), n = Number(m.n);
  if (k === 'on') { if (now - (b.on || 0) > 900) { b.on = now; bdSay(foe, 'on'); } return; }
  if (k === 'again') { if (!over) return; b.again = true; if (!foe.bd?.again) return bdSay(foe, 'again'); const first = s[0] > s[1] ? 0 : 1; s[0] = s[1] = 0; b.again = foe.bd.again = false; bdSay(player, 'start', { c: b.c, foe: foe.id, side: b.side, first }); bdSay(foe, 'start', { c: b.c, foe: player.id, side: 1 - b.side, first }); return; }
  if (over) return;
  if (k === 'hit') {      // a stroke: where the shuttle was and how fast it goes; both pages let it fly by themselves
    if (r !== sum || !Number.isInteger(n) || n < 1 || n > 2000 || !nums(m.p, 3, 9) || m.p[1] < 0 || !nums(m.v, 3, 80) || !['drop', 'clear', 'lift', 'drive', 'smash', 'short', 'mid', 'long'].includes(m.s) || now - (b.hit || 0) < 150) return; b.hit = now; return bdSay(foe, 'hit', { r, n, p: m.p, v: m.v, s: m.s });
  }
  if (k === 'down') { if (r === sum && Number.isInteger(n) && now - (b.down || 0) > 300) { b.down = now; bdSay(foe, 'down', { r, n }); } return; }
  if (k === 'pt') {      // one point more for one of them, nothing else
    const w = Number(m.w); if (b.side !== 0 || (w !== 0 && w !== 1) || !nums(m.s, 2, 11) || m.s[w] !== s[w] + 1 || m.s[1 - w] !== s[1 - w] || !['in', 'out', 'net', 'serve'].includes(m.why) || now - (b.pt || 0) < 700) return; b.pt = now; s[w]++; bdSay(foe, 'pt', { s: [...s], w, why: m.why });
  }
}

// ---------------------------------------------------------------- WebSocket protocol
const wss = new WebSocketServer({ server, path: '/ws', maxPayload: 2 * 1024 * 1024 });
// ws re-emits the HTTP server's errors (e.g. port busy); they are handled by serverReady below.
wss.on('error', () => {});

wss.on('connection', (ws) => {
  let player = null;
  let room = null;
  let budget = 120; // simple flood protection: messages per second
  const refill = setInterval(() => { budget = 120; }, 1000);
  ws.isAlive = true;
  ws.on('pong', () => { ws.isAlive = true; });

  const isHost = () => room && player && room.hostId === player.id;
  const fail = (msg) => send(ws, { t: 'error', msg });

  ws.on('message', (raw) => {
    if (--budget < 0) return;
    let m;
    try { m = JSON.parse(raw); } catch { return; }
    if (!m || typeof m.t !== 'string') return;

    if (m.t === 'ping') return send(ws, { t: 'pong', c: m.c, s: Date.now() });

    if (m.t === 'hello') {
      if (player) return;
      const name = String(m.name || '').trim().slice(0, 20) || 'Học sinh';
      // single shared world: everybody lands in the same room, whatever code they send
      room = rooms.get(WORLD_CODE) || createRoom(WORLD_CODE);
      if (room.players.size >= MAX_PLAYERS) { room = null; return fail('Trường đang quá đông, thử lại sau nhé.'); }
      const used = new Set([...room.players.values()].map(p => p.color));
      player = {
        id: nextId++, name, ws, moved: true,
        color: COLORS.find(c => !used.has(c)) || COLORS[nextId % COLORS.length],
        state: { p: [48 + Math.random() * 4, 0, 24 + Math.random() * 4], ry: Math.PI / 2, sit: -1, mv: 0 },
      };
      room.players.set(player.id, player);
      if (!room.hostId) room.hostId = player.id;
      send(ws, { t: 'welcome', id: player.id, room: roomSnapshot(room), ai });
      broadcast(room, { t: 'join', player: playerInfo(player) }, player.id);
      return;
    }
    if (!player || !room) return;

    switch (m.t) {
      case 'st': {
        const p = Array.isArray(m.p) ? m.p.slice(0, 3).map(Number) : null;
        if (p?.length !== 3 || p.some(v => !isFinite(v) || Math.abs(v) > FAR)) return;
        player.state = { p: p.map(v => Math.round(v * 100) / 100), ry: Math.round((Number(m.ry) || 0) * 1000) / 1000, sit: Number.isInteger(m.sit) ? m.sit : -1, mv: m.mv ? 1 : 0, air: m.air ? 1 : 0, hb: Number.isInteger(m.hb) && m.hb >= 0 && m.hb <= 15 ? m.hb : -1, tr: typeof m.tr === 'string' ? m.tr.replace(/[^a-z0-9,]/g, '').slice(0, 80) : '', bk: Number.isInteger(m.bk) && (m.bk === 2 || m.bk === 3 || (m.bk >= 4 && m.bk <= 7) || (m.bk >= 10 && m.bk < 50) || (m.bk >= 100 && m.bk < 200) || (m.bk >= 1000 && m.bk < 4e6)) ? m.bk : m.bk ? 1 : 0 };   // bk: 1 = on a bicycle, 2 = passenger in a car / bus, 3 = doing a wheelie, 10 + n = steering boat n, 30 + n = passenger in boat n
        player.moved = true; room.dirty = true;
        break;
      }
      case 'ball': {
        // shared ball physics (football / basketballs): relay the latest kick to everyone else
        const i = Number(m.i), p = Array.isArray(m.p) ? m.p.slice(0, 3).map(Number) : null, v = Array.isArray(m.v) ? m.v.slice(0, 3).map(Number) : null;
        if (!Number.isInteger(i) || i < 0 || i > 15 || !p || !v || [...p, ...v].some(x => !isFinite(x) || Math.abs(x) > 500)) return;
        broadcast(room, { t: 'ball', i, p, v, by: player.id }, player.id);
        break;
      }
      case 'snow': {
        // snowball fight: everyone simulates the same throw; at most ~4 throws a second per player
        const p = Array.isArray(m.p) ? m.p.slice(0, 3).map(Number) : null, v = Array.isArray(m.v) ? m.v.slice(0, 3).map(Number) : null;
        if (p?.length !== 3 || v?.length !== 3 || p.some(x => !isFinite(x) || Math.abs(x) > FAR) || v.some(x => !isFinite(x) || Math.abs(x) > 40)) return;
        const now = Date.now(); if (now - (player.snowAt || 0) < 250) return; player.snowAt = now;
        broadcast(room, { t: 'snow', id: player.id, p, v }, player.id);
        break;
      }
      case 'lift': {
        // a button of a lift: the cabin moves in everybody's game; at most ~5 a second per player
        const l = Number(m.l), f = Number(m.f), now = Date.now(); if (!Number.isInteger(l) || !Number.isInteger(f) || l < 0 || l > 7 || f < 0 || f > 12 || now - (player.liftAt || 0) < 200) return;
        player.liftAt = now; broadcast(room, { t: 'lift', l, f }, player.id);
        break;
      }
      case 'music': {
        // a note played on a music-room instrument: everyone else hears it (positional on their side)
        const k = String(m.k || ''), n = Number(m.n), v = Number(m.v);
        if (!['piano', 'drums', 'guitar', 'xylo', 'tranh', 'organ'].includes(k) || !Number.isInteger(n) || n < 0 || n > 127) return;
        broadcast(room, { t: 'music', id: player.id, k, n, v: isFinite(v) ? Math.max(0, Math.min(1, v)) : 0.8 }, player.id);
        break;
      }
      case 'emote':
        if (EMOTES.includes(m.e)) broadcast(room, { t: 'emote', id: player.id, e: m.e });
        break;
      case 'pack': {
        if (!isHost()) return fail('Chỉ chủ phòng được đổi bộ câu hỏi.');
        if (room.session && room.session.status !== 'finished') return fail('Hãy kết thúc phiên học trước khi đổi bộ câu hỏi.');
        const r = validatePack(m.pack);
        if (!r.ok) return fail('Bộ câu hỏi lỗi: ' + r.errors.slice(0, 3).join(' | '));
        room.pack = r.pack;
        broadcast(room, { t: 'pack', pack: packInfo(room), by: player.name });
        break;
      }
      case 'start':
        if (!isHost()) return fail('Chỉ chủ phòng được bắt đầu.');
        if (!room.pack) return fail('Phòng chưa có bộ câu hỏi.');
        { const err = startSession(room, m.opts || {}); if (err) fail(err); }
        break;
      case 'vote': {
        const s = room.session;
        if (!s || s.status !== 'question') return;
        const q = s.questions[s.index];
        if (m.value === null) { delete s.votes[player.id]; pushSession(room); return; }
        const key = answerKey(q, m.value);
        if (key === null) return fail('Đáp án không hợp lệ.');
        const raw = q.type === 'multiple' ? key.split(',') : (q.type === 'single' || q.type === 'boolean') ? key : String(m.value).slice(0, 80);
        s.votes[player.id] = { key, raw, ts: s.votes[player.id]?.ts ?? Date.now() };
        pushSession(room);
        maybeAutoResolve(room);
        break;
      }
      case 'lock':
        if (!isHost()) return fail('Chỉ chủ phòng được chốt đáp án sớm.');
        resolveQuestion(room, 'locked');
        break;
      case 'hint': {
        const s = room.session;
        if (!s || s.status !== 'question') return;
        const q = s.questions[s.index];
        if (s.hintsShown < q.hints.length) { s.hintsShown++; pushSession(room); broadcast(room, { t: 'toast', msg: `${player.name} đã mở gợi ý ${s.hintsShown}` }); }
        break;
      }
      case 'next':
        if (!isHost()) return;
        advance(room);
        break;
      case 'end':
        if (!isHost()) return;
        if (room.session?.status === 'question') resolveQuestion(room, 'ended');
        finishSession(room);
        break;
      case 'reset':
        if (!isHost()) return;
        clearTimeout(room.advanceTimer);
        room.session = null;
        pushSession(room);
        break;
      case 'ask': {
        // a question for one of the teachers or the Gemini app → Gemini (if configured); { rid, text } or { rid, err }
        const rid = Number(m.rid) || 0, now = Date.now();
        if (!ai) return send(ws, { t: 'answer', rid, err: 'off' });
        const day = new Date().toISOString().slice(0, 10); if (day !== aiDay) { aiDay = day; aiCount = 0; }
        player.askTimes = (player.askTimes || []).filter(x => now - x < 600000);
        if (now - (player.askTimes.at(-1) || 0) < 2000 || player.askTimes.length >= 40 || aiCount >= AI_DAILY) return send(ws, { t: 'answer', rid, err: 'busy' });
        player.askTimes.push(now); aiCount++;
        (m.mode === 'app' ? askAssistant(m) : askTeacher(m))
          .then(a => send(ws, a ? { t: 'answer', rid, text: a.text } : { t: 'answer', rid, err: 'empty' }))
          .catch(e => { send(ws, { t: 'answer', rid, err: e.status === 429 ? 'busy' : 'fail' }); });
        break;
      }
      case 'sig': {
        // WebRTC voice + phone calls: relay a signalling message to one other player
        const to = room.players.get(Number(m.to));
        if (!to || to.id === player.id) return;
        const k = String(m.k || ''); if (!['offer', 'answer', 'ice', 'bye', 'ring', 'accept', 'decline', 'hangup', 'busy'].includes(k)) return;
        const d = m.d === undefined ? null : m.d;
        if (JSON.stringify(d ?? '').length > 20000) return;
        send(to.ws, { t: 'sig', from: player.id, k, d, ch: String(m.ch || '').slice(0, 8) });
        break;
      }
      case 'give': {
        // game money from one wallet to another: the giver's wallet is charged only after the 'gave' reply
        const to = room.players.get(Number(m.to)), n = Number(m.n), now = Date.now();
        if (!to || to.id === player.id || to.ws.readyState !== 1) return send(ws, { t: 'gave', err: 'Bạn đó vừa rời trường, tiền vẫn ở trong ví của bạn.' });
        if (!Number.isSafeInteger(n) || n < 1000) return send(ws, { t: 'gave', err: 'Số tiền ít nhất là 1.000đ.' });
        if (now - (player.gaveAt || 0) < 1000) return send(ws, { t: 'gave', err: 'Đợi một giây rồi cho tiếp nhé.' });
        player.gaveAt = now;
        // a phone that has just lost its network still looks connected for a while (the proxy in front of this server even answers pings for it):
        // the money goes over only once the other page itself has said something, its answer to 'there' or anything else
        const over = () => { clearTimeout(late); if (ws.readyState !== 1) return; send(to.ws, { t: 'money', from: player.id, n }); send(ws, { t: 'gave', to: to.id, n }); };
        const late = setTimeout(() => { to.ws.off('message', over); send(ws, { t: 'gave', err: 'Bạn đó đang mất kết nối, tiền vẫn ở trong ví của bạn.' }); }, 4000);
        to.ws.once('message', over); send(to.ws, { t: 'there' });
        break;
      }
      case 'cars': {
        // where the vehicles of this player stand: everybody sees them and can run into them
        player.cars = cleanCars(m.l); broadcast(room, { t: 'cars', id: player.id, l: player.cars }, player.id);
        break;
      }
      case 'crash': {
        // this player has driven into somebody else (k = 0) or into his vehicle (k = its code): the other one may ask for n, but only when he catches him ('catch'). Only for who is really beside him.
        // m = 1: both were driving: the first page that reports it decides who pays.
        const to = room.players.get(Number(m.to)), k = Number(m.k), v = Array.isArray(m.v) ? m.v.slice(0, 2).map(Number) : [], now = Date.now(), [x, , z] = player.state.p, n = Number(m.n), d = Number(m.d), by = (a, b) => Math.hypot(a - x, b - z) < 25;
        if (!to || to.id === player.id || !Number.isSafeInteger(n) || n < 0 || n > 1e11 || !Number.isInteger(k) || k < 0 || k > 199 || !(d >= 0 && d <= 100) || v.length !== 2 || v.some(q => !isFinite(q) || Math.abs(q) > 150)) return;
        const H = (player.hits ||= new Map()), key = to.id + ':' + k, car = k ? (to.cars || []).find(q => q[0] === k && by(q[1], q[2])) : null; if (now - (H.get(key) || 0) < 700 || !(car || by(to.state.p[0], to.state.p[2]))) return; H.set(key, now);
        if (m.m) { if (now - (to.hits?.get(player.id + ':d') || 0) < 2000) return send(ws, { t: 'crashed', to: to.id, k, n: 0, ask: 0, both: 1 }); H.set(to.id + ':d', now); }
        (to.claims ||= new Map()).set(player.id, { n: Math.max(n, to.claims.get(player.id)?.until > now ? to.claims.get(player.id).n : 0), until: now + 95000 });      // (ask, not n: pages that were opened before 24 December take n for money that has moved)
        send(to.ws, { t: 'crash', from: player.id, k, d: 0, n: 0, ask: n, v }); send(ws, { t: 'crashed', to: to.id, k, n: 0, ask: n });
        break;
      }
      case 'catch': {
        // whoever was hit stands on foot beside the one who did it. That one's page takes the money out of his wallet, as much as is there now, and says how much ('settle'); only then the other one gets it
        const id = Number(m.from), who = room.players.get(id), q = player.claims?.get(id), now = Date.now(); if (!who || !q || q.until < now || player.state.bk || Math.hypot(who.state.p[0] - player.state.p[0], who.state.p[2] - player.state.p[2]) > 8) return; player.claims.delete(id);
        const P = (who.paid ||= new Map()), l = (P.get(player.id) || []).filter(s => now - s < 36e5), o = { n: l.length < 15 ? q.n : 0 }, none = () => { if (who.owes.get(player.id) === o) { who.owes.delete(player.id); send(ws, { t: 'paid', from: id, n: 0 }); } }; P.set(player.id, [...l, now].slice(-20)); (who.owes ||= new Map()).set(player.id, o); if (!o.n) return none(); setTimeout(none, 5000); send(who.ws, { t: 'caught', by: player.id, n: o.n });
        break;
      }
      case 'settle': {
        const id = Number(m.to), o = player.owes?.get(id), to = room.players.get(id), n = Number(m.n); if (!o || !to || !Number.isSafeInteger(n) || n < 0) return; player.owes.delete(id); send(to.ws, { t: 'paid', from: player.id, n: Math.min(n, o.n) });
        break;
      }
      case 'bd': bdMessage(room, player, m); break;      // badminton in the sports hall
      case 'mic': {
        const on = !!m.on; if (player.mic === on) return; player.mic = on;
        broadcast(room, { t: 'mic', id: player.id, on }, player.id);
        break;
      }
      case 'look': {
        // appearance from the barber / stationery shops: hair style, hair colour, backpack colour
        const HAIRS = ['short', 'pony', 'buzz', 'bob', 'bun', 'long', 'spiky'];
        const hex = (v) => (typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v : undefined);
        const l = { ...(player.look || {}) };
        if (HAIRS.includes(m.hair)) l.hair = m.hair;
        if (hex(m.hairColor)) l.hairColor = m.hairColor;
        if (hex(m.pack)) l.pack = m.pack;
        if (hex(m.hat) || m.hat === 'antlers' || m.hat === 'none' || m.hat === 'nonla' || (typeof m.hat === 'string' && /^(cap|beanie):#[0-9a-f]{6}$/i.test(m.hat))) l.hat = m.hat;        // presents from Santa, hats from the clothes shop
        if (hex(m.shirt)) l.shirt = m.shirt;
        if (hex(m.pants)) l.pants = m.pants;
        if (['default', 'white', 'black', 'navy', 'red', 'pink', 'green', 'yellow', 'brown'].includes(m.shoes)) l.shoes = m.shoes;
        if (['none', 'round', 'sun'].includes(m.glasses)) l.glasses = m.glasses;
        if (hex(m.scarf) || m.scarf === 'none') l.scarf = m.scarf;
        player.look = l;
        broadcast(room, { t: 'look', id: player.id, look: l }, player.id);
        break;
      }      case 'wallPost': {
        const text = String(m.text || '').replace(/\s+$/g, '').slice(0, 240);
        if (!text.trim()) return;
        const now = Date.now();
        if (now - (player.lastWall || 0) < 4000) return fail('Đợi vài giây rồi dán tiếp nhé.');
        player.lastWall = now;
        const n = {
          id: now.toString(36) + '-' + player.id, by: player.id, name: player.name, color: player.color, text, ts: now,
          paper: PAPERS.includes(m.paper) ? m.paper : 'yellow',
          x: clamp01(m.x), y: clamp01(m.y), rot: Math.max(-8, Math.min(8, Math.round(Number(m.rot) || 0))),
        };
        wall.push(n); if (wall.length > WALL_MAX) wall.splice(0, wall.length - WALL_MAX);
        wallStore('add', n);
        broadcastAll({ t: 'wall', note: n });
        break;
      }
      case 'wallDel': {
        const i = wall.findIndex(n => n.id === m.id);
        if (i < 0 || wall[i].by !== player.id || wall[i].name !== player.name) return;   // only your own note, this visit
        const [gone] = wall.splice(i, 1); wallStore('del', gone);
        broadcastAll({ t: 'wallDel', id: m.id });
        break;
      }
      case 'note': {
        const text = String(m.text || '').trim().slice(0, 500);
        if (!text) return;
        const note = { id: Date.now() + '-' + player.id, by: player.id, name: player.name, color: player.color, text, ts: Date.now() };
        room.notes.push(note);
        if (room.notes.length > 200) room.notes.shift();
        broadcast(room, { t: 'note', note });
        break;
      }
      case 'stroke': {
        if (!Array.isArray(m.pts) || m.pts.length < 1) return;
        const pts = m.pts.slice(0, 400).map(pt => [clamp01(pt[0]), clamp01(pt[1])]);
        const stroke = { by: player.id, c: /^#[0-9a-f]{6}$/i.test(m.c) ? m.c : '#ffffff', w: Math.min(30, Math.max(1, Number(m.w) || 3)), e: !!m.e, pts };
        room.strokes.push(stroke);
        if (room.strokes.length > 3000) room.strokes.shift();
        broadcast(room, { t: 'stroke', stroke }, player.id);
        break;
      }
      case 'clearBoard':
        room.strokes = [];
        broadcast(room, { t: 'clearBoard', by: player.name });
        break;
    }
  });

  ws.on('close', () => {
    clearInterval(refill);
    if (!player || !room) return;
    bdEnd(room, player, 'lost'); room.players.delete(player.id);
    broadcast(room, { t: 'leave', id: player.id });
    if (room.players.size === 0) {
      // the shared world stays (notes & board kept); the study session resets
      clearTimeout(room.advanceTimer);
      room.hostId = null; room.session = null; room.pack = null;
      if (room.code !== WORLD_CODE) rooms.delete(room.code);
      return;
    }
    if (room.hostId === player.id) {
      room.hostId = room.players.keys().next().value;
      broadcast(room, { t: 'host', id: room.hostId });
    }
    maybeAutoResolve(room);
  });
});

function clamp01(v) { v = Number(v); return isFinite(v) ? Math.min(1, Math.max(0, Math.round(v * 10000) / 10000)) : 0; }

// Drop dead connections.
setInterval(() => {
  for (const ws of wss.clients) {
    if (!ws.isAlive) { ws.terminate(); continue; }
    ws.isAlive = false;
    ws.ping();
  }
}, 15000);

/** Resolves with the port actually used. Inside the desktop app (TTS_EMBEDDED) a busy port falls back to a free one. */
export const serverReady = new Promise((resolve, reject) => {
  const tryListen = (port) => {
    server.once('error', (e) => {
      if (e.code === 'EADDRINUSE' && process.env.TTS_EMBEDDED && port !== 0) tryListen(0);
      else reject(e);
    });
    server.listen(port, '0.0.0.0', () => {
      if (server.ttsReady) return;
      server.ttsReady = true;
      const p = server.address().port;
      console.log(`Tung Thien Study server ready on http://localhost:${p}  (WebSocket: ws://localhost:${p}/ws)`);
      resolve(p);
    });
  };
  tryListen(PORT);
});
if (!process.env.TTS_EMBEDDED) serverReady.catch((e) => { console.error(e.message); process.exit(1); });
