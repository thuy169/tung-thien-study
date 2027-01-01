// node tools/kiem/kiem-tra.mjs <dự án> [--ghi tệp.json] [--o "ix,iz;ix,iz"] [--luong 8]
// Dựng thật từng ô bản đồ trong Node (không cần trình duyệt) rồi hỏi: có cột, đèn, biển, cây, tường, vật cứng nào đứng trong lòng đường không (kể cả đường của ô bên);
// có nhà nào đè lên đường hay nằm trong nhà khác không; có khóm cỏ nào mọc trên nền lát không. In số vi phạm theo loại, ghi danh sách kèm toạ độ.
// Bỏ qua có ghi lý do (trường why): vật nằm trong dải phân cách, vật thuộc công trình dựng tay, vật trong danh sách tools/kiem/bo-qua.json.
import fs from 'node:fs'; import path from 'node:path'; import { spawn } from 'node:child_process';
const A = process.argv.slice(2), P = path.resolve(A[0] || '.'), opt = (k) => { const i = A.indexOf(k); return i < 0 ? null : A[i + 1]; };
const D = P + '/client/data/region/', load = () => { const C = new Map(); for (const f of fs.readdirSync(D)) if (/^r_/.test(f)) for (const [k, c] of Object.entries(JSON.parse(fs.readFileSync(D + f, 'utf8')))) C.set(k, c); return C; };
if (!opt('--phan')) {
  const n = +(opt('--luong') || 8), out = [], t0 = Date.now(), sum = {}; let cells = 0;
  await Promise.all(Array.from({ length: n }, (_, i) => new Promise((ok) => { const c = spawn(process.execPath, [process.argv[1], P, '--phan', i + '/' + n, ...(opt('--o') ? ['--o', opt('--o')] : [])], { stdio: ['ignore', 'pipe', 'inherit'] }); let s = ''; c.stdout.on('data', d => { s += d; }); c.on('close', (code) => { const l = s.split('\n').find(e => e.startsWith('@@')); if (!l) console.log('phần', i, 'hỏng', code, s.slice(-400)); else { const r = JSON.parse(l.slice(2)); cells += r.cells; out.push(...r.bad); for (const e of r.err) console.log('LỖI DỰNG', e); } ok(); }); })));
  const seen = new Set(), bad = out.filter(e => { const k = e.t + ',' + Math.round(e.x) + ',' + Math.round(e.z); if (seen.has(k)) return false; seen.add(k); return true; }); for (const e of bad) { const s = sum[e.t] ||= { loi: 0, lon: 0, bo: 0 }; if (e.why) s.bo++; else { s.loi++; if (e.w >= 7) s.lon++; } }
  console.log(cells, 'ô,', Math.round((Date.now() - t0) / 1000), 's'); for (const t of Object.keys(sum).sort()) console.log(t.padEnd(12), 'vi phạm', sum[t].loi, '| trên đường rộng từ 7 m', sum[t].lon, '| bỏ qua', sum[t].bo);
  if (opt('--ghi')) fs.writeFileSync(opt('--ghi'), '[\n' + bad.sort((a, b) => a.t < b.t ? -1 : a.t > b.t ? 1 : b.v - a.v).map(e => JSON.stringify(e)).join(',\n') + '\n]'); process.exit(0);
}
const [part, of] = opt('--phan').split('/').map(Number), { boot } = await import('./boot.mjs'), g = await boot(P), R = g.region, C = load(), { worldToLonLat } = await g.imp('geo.js'), { rowRings, unpackRow } = await g.imp('rows.js');
const m = p => [p[0] / 10, p[1] / 10], S = 30, put = (M, x0, x1, z0, z1, v) => { for (let x = Math.floor(x0 / S); x <= Math.floor(x1 / S); x++) for (let z = Math.floor(z0 / S); z <= Math.floor(z1 / S); z++) { const k = x + ',' + z, l = M.get(k); l ? l.push(v) : M.set(k, [v]); } }, at = (M, x, z) => M.get(Math.floor(x / S) + ',' + Math.floor(z / S)) || [];
const inP = (x, z, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const a = r[i], b = r[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
const dist = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); }, bb = r => { const X = r.map(p => p[0]), Z = r.map(p => p[1]); return [Math.min(...X), Math.max(...X), Math.min(...Z), Math.max(...Z)]; };
const HB = new Map(), FB = new Map(), RD = new Map(), MD = new Map(), HS = new Map(), PV = new Map(), HO = new Map(), skipF = new URL('./bo-qua.json', import.meta.url), SKIP = fs.existsSync(skipF) ? JSON.parse(fs.readFileSync(skipF, 'utf8')) : [];
const segsOf = (M, p, w, v) => { for (let i = 1; i < p.length; i++) { const a = m(p[i - 1]), b = m(p[i]), e = w / 2 + 1; put(M, Math.min(a[0], b[0]) - e, Math.max(a[0], b[0]) + e, Math.min(a[1], b[1]) - e, Math.max(a[1], b[1]) + e, [a, b, v]); } };
for (const [k, c] of C) {
  for (const r of c.roads) if (r.k === 'r') segsOf(RD, r.p, r.w, r); for (const r of c.med || []) if (!r.x) segsOf(MD, r.p, r.w, r.w);
  for (const b of c.box || []) if (b[7] <= 0.45 && Math.max(b[4], b[5]) >= 1.2) { const r = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => [b[0] / 10 + b[2] * u * (b[4] + .15) - b[3] * v * (b[5] + .15), b[1] / 10 + b[3] * u * (b[4] + .15) + b[2] * v * (b[5] + .15)]); put(FB, ...bb(r), r); }      // đảo, dải phân cách xây bằng khối thấp
  const hs = c.buildings.map(h => h.r.map(m)); for (const r of hs) put(HB, ...bb(r), r); for (const f of c.fill || []) for (const r of rowRings(unpackRow(f.p), f.d, f.g)) hs.push(r); HO.set(k, hs); for (const r of hs) put(HS, ...bb(r), r); for (const q of [...(c.pave || []), ...(c.slab || []), ...(c.plaza || [])]) { const r = q.map(m); put(PV, ...bb(r), r); }
}
/** How deep a spot lies inside the carriageway of any street: [metres, street]. */
const deep = (x, z) => { let v = 0, o = null; for (const [a, b, r] of at(RD, x, z)) { const e = r.w / 2 - dist(x, z, a, b); if (e > v) { v = e; o = r; } } return [v, o]; }, inMed = (x, z) => { if (at(MD, x, z).some(([a, b, w]) => dist(x, z, a, b) < w / 2 + 0.35)) return true; const [v, r] = deep(x, z); return !!r && ((r.w >= 14 && !r.o && v > r.w / 2 - 0.6) || (r.w >= 7 && at(FB, x, z).some(q => inP(x, z, q)))); };
const bad = [], err = []; let cells = 0, k0 = ''; const only = opt('--o')?.split(';'), keys = [...C.keys()].filter(k => !only || only.includes(k)).filter((_, i) => i % of === part), coll = R.world.coll, real = { aabb: coll.aabb, seg: coll.seg, add: coll.add };
const note = (e) => { const [lon, lat] = worldToLonLat(e.x, e.z); bad.push({ ...e, x: +e.x.toFixed(1), z: +e.z.toFixed(1), v: +e.v.toFixed(2), lat: +lat.toFixed(6), lon: +lon.toFixed(6), o: k0 }); };
const say = (t, x, z, lim, why = '', extra = {}) => { const [v, r] = deep(x, z); if (v <= lim) return; const s = SKIP.find(s => Math.hypot(s.x - x, s.z - z) < (s.r || 1) && (!s.t || s.t.includes(t))); why ||= inMed(x, z) ? 'trong dải phân cách' : s ? s.why : ''; note({ t, x, z, v, n: r.n || '', w: r.w, ...extra, ...(why ? { why } : {}) }); };
const src = () => (new Error().stack || '').split('\n').slice(3).map(l => l.match(/([\w-]+\.js):(\d+)/)).filter(m => m && !/^(physics|town|kit)\.js/.test(m[1])).slice(0, 2).map(m => m[1] + ':' + m[2]).join(' < ');      // tệp nào đặt vật này
const KIND = { 0.17: 'cot', 0.12: 'den', 0.08: 'bien', 0.2: 'tru-cong', 0.3: 'cay' };
for (const k of keys) {
  k0 = k; const [cx, cz] = k.split(',').map(Number), posts = [], segs = [], boxes = []; R.tile(cx, cz); await R.tile(cx, cz).promise; let inner = false;
  coll.aabb = function (a, b, c, d, y0, y1) { posts.push([(a + b) / 2, (c + d) / 2, +((b - a) / 2).toFixed(2), y0, y1, src()]); inner = true; try { return real.aabb.call(this, a, b, c, d, y0, y1); } finally { inner = false; } };
  coll.seg = function (p, q, t, y0, y1) { segs.push([p, q, t, y0, y1, src()]); inner = true; try { return real.seg.call(this, p, q, t, y0, y1); } finally { inner = false; } };
  coll.add = function (x, z, hx, hz, ax, az, y0, y1) { if (!inner) boxes.push([x, z, hx, hz, ax, az, y0, y1, src()]); return real.add.call(this, x, z, hx, hz, ax, az, y0, y1); };
  let t, ok = true; try { t = R.cellOf({ cx, cz, k }); t.build(); while (t.buildLate()); } catch (e) { err.push(k + ' ' + String(e.stack || e).slice(0, 400)); ok = false; } Object.assign(coll, real); if (!ok) continue; cells++;
  const own = (t.data.lm || []).flatMap(l => (l[7] || []).map(r => r.map(m))), hand = (x, z) => own.some(r => inP(x, z, r)) ? 'công trình dựng tay' : '';
  for (const [x, z, r, , , o] of posts) if (KIND[r]) say(KIND[r], x, z, 0.1, hand(x, z), { src: o });
  for (const [x, z] of t.plates || []) say('bien-ten', x, z, 0.05);
  for (const [p, q, th, y0, y1, o] of segs) if (y0 >= 0 && y0 < 1.5) { const n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 2)); let best = null, bv = 0.4; for (let i = 0; i <= n; i++) { const x = p[0] + (q[0] - p[0]) * i / n, z = p[1] + (q[1] - p[1]) * i / n, [v] = deep(x, z); if (v > bv) { bv = v; best = [x, z]; } } if (best) say('tuong', ...best, 0.4, hand(...best), { h: y1, src: o }); }
  for (const [x, z, hx, hz, , , y0, y1, o] of boxes) if (y0 < 1.2 && hx < 6 && hz < 6) say('vat', x, z, 0.3, hand(x, z), { c: [+(hx * 2).toFixed(1), +(hz * 2).toFixed(1), y1], src: o });
  for (const c of t.close || []) if (c.g.name === 'verge' && c.g.make) { let ms = []; try { ms = c.g.make(); } catch { /* */ }
    for (const o of ms) if (o?.geometry) { const p = o.geometry.attributes.position.array, inH = (x, z) => t.insideHouse(x, z) || at(HB, x, z).some(r => inP(x, z, r)), seen = new Set(); for (let i = 0; i < p.length; i += 18) { const x = (p[i] + p[i + 3]) / 2, z = (p[i + 2] + p[i + 5]) / 2, q = Math.round(x * 2) + ',' + Math.round(z * 2); if (seen.has(q)) continue; seen.add(q); const [v] = deep(x, z); if (v > 0.1 || at(PV, x, z).some(r => inP(x, z, r)) || inH(x, z)) note({ t: v > 0.1 ? 'co-duong' : 'co-lat', x, z, v, n: '', w: 0, src: (at(PV, x, z).some(r => inP(x, z, r)) ? 'lát ' : '') + (inH(x, z) ? 'nhà ' : '') + String(c.g.make).slice(0, 26) }); } o.geometry.dispose(); } }
  for (const h of HO.get(k)) {
    const c = h.reduce((a, p) => [a[0] + p[0] / h.length, a[1] + p[1] / h.length], [0, 0]); let v = 0.3, w = null; h.forEach((p, i) => { const q = h[(i + 1) % h.length]; for (let s = 0, n = Math.max(4, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]))); s < 1; s += 1 / n) { const e = [p[0] + (q[0] - p[0]) * s, p[1] + (q[1] - p[1]) * s], [d] = deep(...e); if (d > v) { v = d; w = e; } } }); if (w) say('nha-duong', ...w, 0.3);
    if (at(HS, ...c).some(r => r !== h && inP(...c, r) && !(r.length === h.length && r.every((p, i) => p[0] === h[i][0] && p[1] === h[i][1])))) note({ t: 'nha-chong', x: c[0], z: c[1], v: 1, n: '', w: 0 });
  }
  t.dispose(); if (cells % 40 === 0) { R.tiles.clear(); await new Promise(r => setTimeout(r, 0)); }
}
process.stdout.write('@@' + JSON.stringify({ cells, bad, err }) + '\n', () => process.exit(0));
