// Renting a flat in CHUNG CƯ THANH VỊ: who has rented what, the doors that open for it, the windows at the doors, at the reception and in the lift.
// Kept per player in settings.owned as 'can:<number>:<end, hours since 1970>' (synced with the account like everything in that list); every other entry stays as it is.
import * as THREE from 'three';
import { Frame } from '../kit.js';
import { loadSettings } from '../config.js';
import { skins } from '../heritage/art.js';
import { RENT } from './plan.js';
import { PAL, leaf, bx, face } from './flat-kit.js';
import { layout, DOOR, DOOR_H, BALCONY, styleOf } from './flat-home.js';
import { win } from './flat-ui.js';

const DAYS = 30, AHEAD = 90, ROOMY = 199, HOUR = 36e5, LOOK = 60000, SEEN = 9, hours = () => Date.now() / HOUR, mine = (s) => typeof s === 'string' && s.startsWith('can:');
// ------------------------------------------------------------------ what is rented
let built = null, live = null, kept = [], read = 0; const trial = new Map();      // live: the settings of the running game, known after the first E; before that they are read from where the game saves them
function owned() { if (live) return live.owned || []; const t = Date.now(); if (t - read > 1500) { read = t; const o = loadSettings().owned; kept = Array.isArray(o) ? o : []; } return kept; }
/** main.js hands over the settings of the running game when a player comes in. */
export const useSettings = (s) => { live = s; };
/** The flat where the player lives: { no, spot() } or null. Everybody rents one; who still has several from before (until 24 December 2026) lives in the one that lasts longest. spot(): where he stands, once the house is built. */
export function myHome() { let no = 0, best = 0; for (const [n, end] of rentals()) if (end >= best) { best = end; no = n; } return no ? { no, spot: () => { const u = built?.ctx.town.root && built.units.find(q => q.no === no); if (!u) return null; built.tick(null); const [x, y, z, yaw] = built.at(u, 1.55, 1.35, 0, 1); return { ok: true, x, y, z, yaw }; } } : null; }
/** number → end (hours) of everything rented now. */
export function rentals() { const m = new Map(), t = hours(); for (const s of owned()) if (mine(s)) { const [, no, end] = s.split(':'); if (+end > t) m.set(+no, Math.max(+end, m.get(+no) || 0)); } return m; }
function write(ctx, no, end) { const s = ctx.settings, t = hours(), rest = (s.owned || []).filter(x => !mine(x) || (+x.split(':')[1] !== no && +x.split(':')[2] > t)); s.owned = end ? [...rest, `can:${no}:${end}`] : rest; ctx.save(); }
const left = (end) => { const h = end - hours(); return h > 48 ? `${Math.floor(h / 24)} ngày` : `${Math.max(1, Math.ceil(h))} giờ`; };

// ------------------------------------------------------------------ the doors
/** units: { no, storey, i, D, X1, Wd, Y, R (kit of the flat: x along the front, z inwards), stage, acts, it (place to press E at the door), more (the contract, beside the door), balc (at the balcony) }.
 *  on: rented, open for a look, or somebody is still inside: then it is furnished and its doors obey the E key. door, slide: { open, t (0 shut … 1 open), coll }; wish: the entrance door shall stand open. */
export class Doors {
  constructor(K, units) {
    built = this; this.K = K; this.units = units; const ctx = this.ctx = K.ctx, S = () => ({ skin: {}, near: {}, close: false, textUV: () => [0, 0, 1, 1] }), kit = (s) => new K.constructor({ ...ctx }, new Frame(0, 0, 1, 0), s);
    // one shape for all entrance doors, one for all sliding doors to the balconies; both are drawn as instances
    const A = S(), a = kit(A), w = DOOR[1] - DOOR[0] - 0.02; leaf(a, 0, w, DOOR_H - 0.01, '#8d5a3a', '#74472c'); for (const v of [-1, 1]) { bx(a, w - 0.16, w - 0.04, v * 0.021, v * 0.05, 0.86, 1.2, '#24272b', 'lrfbtu'); a.block('lamp', w - 0.12, w - 0.08, v * 0.051, v * 0.053, 1.12, 1.15, { col: '#4aa3d8' }); } bx(a, w / 2 - 0.012, w / 2 + 0.012, -0.03, 0.03, 1.5, 1.524, '#c9a24a');
    const B = S(), b = kit(B), W = 1.62, H = 2.38; for (const [p, q, y0, y1] of [[0, 0.06, 0, H], [W - 0.06, W, 0, H], [0.06, W - 0.06, 0, 0.08], [0.06, W - 0.06, H - 0.06, H]]) b.block('room', p, q, -0.02, 0.02, y0, y1, { col: PAL.frame, sides: 'lrfbtu' }); b.block('room', 0.09, 0.115, 0.02, 0.05, 0.95, 1.2, { col: '#8d959a' });
    const back = S(), c = kit({ ...back, skin: back.skin }), plain = new (ctx.plain.constructor)(); c.ctx.plain = plain; face(c, 'plain', 0.05, W - 0.05, 0.008, 0.06, H - 0.05, 1, PAL.glass);
    const inst = (m, mat) => { const o = new THREE.InstancedMesh(m.build(mat).geometry, mat, units.length); o.frustumCulled = false; o.castShadow = false; o.receiveShadow = true; this.g.add(o); return o; }; this.g = new THREE.Group(); this.g.name = 'flat-doors';
    this.leaves = [inst(A.skin.room, skins().room), inst(A.skin.lamp, skins().lamp)]; this.slides = [inst(B.skin.room, skins().room), inst(plain, ctx.SH.plain)]; ctx.root.add(this.g); const mid = K.p(4, 4); (ctx.town.close ||= []).push({ g: this.g, x: mid[0], z: mid[1], r: 130 });
    const was = rentals(), shut = []; for (const u of units) { u.on = u.wish = false; u.door = { open: false, t: 0, coll: null }; u.slide = { open: false, t: 0, coll: null }; u.door.coll = this.lock(u, 'door'); if (this.want(u, was, null)) { this.set(u, true); u.slide.t = 1; } else { u.shutOnce = true; u.stage.r = -99; shut.push(...u.acts); } this.place(u); } this.off(shut); this.flush(); ctx.town.ticks ||= []; ctx.town.ticks.push((p) => this.tick(p));
  }
  lock(u, k) { const R = u.R, q = layout(u.D, u.X1), [a, b, z, t, h] = k === 'door' ? [DOOR[0] - 0.02, DOOR[1] + 0.02, 0.1, 0.1, DOOR_H] : [q.leafX, q.slide[1], u.D - 0.12, 0.08, q.slideH], c = R.p((a + b) / 2, z); return this.ctx.coll.box(c[0], c[1], (b - a) / 2, t, R.f.dx, R.f.dz, u.Y - 0.2, u.Y + h); }
  local(u, p) { const f = u.R.f, dx = p.x - f.ox, dz = p.z - f.oz; return [dx * f.dx + dz * f.dz, dx * f.nx + dz * f.nz]; }
  /** Stands somebody where the door would shut? */
  between(u, k, p) { if (!p || Math.abs(p.y - u.Y) > 1.7) return false; const [x, z] = this.local(u, p), q = layout(u.D, u.X1); return k === 'door' ? x > DOOR[0] - 0.35 && x < DOOR[1] + 0.35 && z > -0.36 && z < 0.56 : x > q.leafX - 0.35 && x < q.slide[1] + 0.35 && z > u.D - 0.56 && z < u.D + 0.32; }
  /** Is this spot in the flat, on its balcony or in its doorway? */
  inside(u, p) { if (!p || Math.abs(p.y - u.Y) > 1.7) return false; const [x, z] = this.local(u, p); return x > 0 && x < u.Wd && z > (u.door.open && x > DOOR[0] - 0.3 && x < DOOR[1] + 0.3 ? -0.45 : 0) && z < u.D + BALCONY + 0.1; }
  want(u, r, p) { return r.has(u.no) || (trial.get(u.no) || 0) > Date.now() || (p !== null && u.on && this.inside(u, p)); }      // whoever is inside can always get out again
  off(acts) { if (!acts.length) return; const T = this.ctx.town, gone = new Set(acts); this.ctx.world.removeInteracts(acts); T.acts = T.acts.filter(a => !gone.has(a)); }
  /** Furnishes a flat or clears it: things to press inside, its furniture. */
  set(u, on) {
    if (u.on === on) return; u.on = on; if (on) { if (u.shutOnce) { for (const a of u.acts) this.ctx.world.addInteract(a); this.ctx.town.acts.push(...u.acts); } }
    else { this.off(u.acts); const g = u.stage.g; if (g) { g.traverse(o => o.geometry?.dispose()); g.removeFromParent(); u.stage.g = null; } }
    u.shutOnce = true; u.stage.r = on ? SEEN : -99; this.shift(u, 'slide', on); if (!on) u.wish = false;
  }
  /** Opens or shuts one door ('door' or 'slide'): its collider at once, the leaf follows (swing). */
  shift(u, k, open) {
    const d = u[k], T = this.ctx.town; if (d.open === open) return; d.open = open;
    if (!open) d.coll ||= this.lock(u, k); else if (d.coll) { this.ctx.world.coll.removeAll([d.coll]); const i = T.colls.indexOf(d.coll); if (i >= 0) T.colls.splice(i, 1); d.coll = null; }
  }
  label(u, r) { const set = (it, l) => { if (it && it.label !== l) it.label = l; }, own = r.has(u.no); set(u.it, u.on ? `${u.door.open ? 'Đóng' : 'Mở'} cửa căn ${u.no}${own ? ' – nhà của bạn' : ' – đang xem thử'}` : `Căn ${u.no} – xem và thuê`); set(u.more, own ? `Căn ${u.no} – gia hạn, trả phòng` : `Căn ${u.no} – thuê căn này`); set(u.balc, `${u.slide.open ? 'Đóng' : 'Mở'} cửa ban công`); }
  tick(p) { const r = rentals(); let move = false; for (const u of this.units) { this.set(u, this.want(u, r, p)); this.shift(u, 'door', u.on && u.wish); this.label(u, r); if (u.door.t !== +u.door.open || u.slide.t !== +u.slide.open) move = true; } if (move && !this.run) this.swing(); }
  swing() { this.run = true; let was = performance.now(); const go = () => { if (!this.ctx.town.root) { this.run = false; return; } const now = performance.now(), d = Math.min(0.08, (now - was) / 1000) / 0.8; was = now; let more = false; for (const u of this.units) { let moved = false; for (const q of [u.door, u.slide]) { const to = +q.open; if (q.t === to) continue; q.t = to > q.t ? Math.min(to, q.t + d) : Math.max(to, q.t - d); if (q.t !== to) more = true; moved = true; } if (moved) this.place(u); } this.flush(); if (more) requestAnimationFrame(go); else this.run = false; }; requestAnimationFrame(go); }
  /** E at a door: whoever may go in opens and shuts it, everybody else gets the window about the flat. */
  press(ctx, u, k = 'door') {
    this.use(ctx); if (!u.on) { this.open(ctx, u); return; } const p = ctx.player?.pos || null;
    if (u[k].open && this.between(u, k, p)) { ctx.toast('Bạn đang đứng ngay lối cửa. Tránh ra một chút rồi đóng nhé.', '', 3500); return; }
    if (k === 'door') u.wish = !u.door.open; else this.shift(u, 'slide', !u.slide.open); this.tick(p); ctx.audio?.pop?.();
  }
  place(u) {
    const f = u.R.f, i = this.units.indexOf(u), ease = (t) => t * t * (3 - 2 * t), e = ease(u.door.t), e2 = ease(u.slide.t), s = -f.dz * f.nx + f.dx * f.nz > 0 ? 1 : -1, M = new THREE.Matrix4(), put = (L, o, dx, dz) => { M.makeRotationY(Math.atan2(-dz, dx)).setPosition(o[0], o[1], o[2]); for (const m of L) m.setMatrixAt(i, M); };
    const a = e * 1.6, c = Math.cos(a), n = Math.sin(a); put(this.leaves, u.R.X(DOOR[0] + 0.02 * (1 - e), 0.1, u.Y + 0.012), c * f.dx + n * f.nx, c * f.dz + n * f.nz);
    const q = layout(u.D, u.X1), x0 = q.leafX - 0.01 - 1.54 * e2; put(this.slides, u.R.X(s > 0 ? x0 : x0 + 1.62, u.D - 0.085, u.Y + 0.01), s * f.dx, s * f.dz);
  }
  flush() { for (const m of [...this.leaves, ...this.slides]) m.instanceMatrix.needsUpdate = true; }
  /** World spot in a flat and the way to look: [x, y, z, yaw]. */
  at(u, x, z, fx, fz) { const p = u.R.p(x, z); return [p[0], u.Y + 0.02, p[1], u.R.f.yaw(fx, fz)]; }
  enter(ctx, u) { ctx.go(...this.at(u, 1.55, 1.35, 0, 1)); } front(ctx, u) { ctx.go(...this.at(u, 1.5, -0.8, 0, 1)); }

  // ---------------------------------------------------------------- windows
  use(ctx) { live = ctx.settings; this.tick(ctx.player?.pos || null); }
  rent(ctx, u) {
    const r = rentals(), end = r.get(u.no), price = RENT[u.storey]; if (end ? r.size > 1 : r.size) { ctx.toast(`Mỗi người chỉ thuê <b>một căn</b>. Bạn trả ${end ? 'bớt các căn khác' : `căn <b>${[...r.keys()].join(', ')}</b>`} trước nhé.`, 'bad', 5000); return false; } if (end && end + DAYS * 24 > hours() + AHEAD * 24 + 1) { ctx.toast(`Chỉ gia hạn trước tối đa <b>${AHEAD} ngày</b>.`, 'bad', 5000); return false; }
    if (!end && (ctx.settings.owned || []).filter(s => !mine(s)).length + r.size >= ROOMY) { ctx.toast('Danh sách đồ của bạn đã đầy, chưa thuê thêm được.', 'bad', 5000); return false; } if (!ctx.pay(price, `thuê căn ${u.no} trong ${DAYS} ngày`)) return false;
    write(ctx, u.no, Math.ceil(end || hours()) + DAYS * 24); trial.delete(u.no); if (!end) u.wish = true; this.tick(ctx.player?.pos || null); ctx.audio?.correct?.(); ctx.toast(end ? `Đã gia hạn <b>căn ${u.no}</b> thêm ${DAYS} ngày.` : `Chúc mừng! <b>Căn ${u.no}</b> là nhà của bạn trong ${DAYS} ngày. Từ giờ vào game bạn sẽ xuất hiện ở đây.`, 'ok', 7000); return true;
  }
  /** One flat. far: opened at the reception, so there is a button that takes you there. */
  open(ctx, u, far = false) {
    this.use(ctx); const mineNow = rentals(), end = mineNow.get(u.no), other = end ? 0 : [...mineNow.keys()][0] || 0, price = RENT[u.storey], m = u.D * u.Wd, st = styleOf(u.storey, u.i), see = Math.max(0, (trial.get(u.no) || 0) - Date.now()), go = (f) => (b, x) => { x(); f(); }, B = (d, t, c = '') => `<button class="btn ${c}" data-${d}>${t}</button>`;
    win(ctx, 'flatDoor', `CHUNG CƯ THANH VỊ · TẦNG ${u.storey}`, `Căn hộ ${u.no}`, `<div style="display:flex;gap:18px;flex-wrap:wrap;align-items:center;justify-content:center">${plan(u)}<div style="flex:1 1 280px;line-height:1.7;font-size:15px"><div><b>${Math.round(m)} m²</b> và ban công ${Math.round(BALCONY * 5)} m² · 2 phòng ngủ · bếp · phòng tắm</div><div>Phong cách: ${st.id}</div><div>Tầng ${u.storey} trên 7, có thang máy</div><div style="margin:8px 0;padding:10px 14px;border-radius:10px;background:rgba(255,255,255,.08)">Giá thuê: <b style="font-size:20px;color:#ffc145">${ctx.vnd(price)}</b> / ${DAYS} ngày<br><small style="color:#9fb0cf">Tầng càng thấp thì càng đắt.</small></div>${end ? `<div style="color:#2ed3a0"><b>Bạn đang thuê căn này.</b> Còn ${left(end)}.</div>` : see ? `<div style="color:#ffc145">Đang mở cửa cho xem thử, còn ${Math.ceil(see / 1000)} giây.</div>` : `<div style="color:#9fb0cf">Ví của bạn: ${ctx.vnd(ctx.money())}</div>`}${other ? `<div style="color:#ffc145">Bạn đang thuê căn ${other}. Mỗi người chỉ thuê một căn.</div>` : ''}</div></div><div class="santa-acts" style="margin-top:16px">${end ? B('in', 'Vào nhà', 'primary') + B('more', `Gia hạn ${DAYS} ngày – ${ctx.vnd(price)}`) + B('back', 'Trả phòng', 'danger') : (other ? B('swap', `Trả căn ${other} để thuê căn này`, 'primary') : B('rent', `Thuê ${DAYS} ngày – ${ctx.vnd(price)}`, 'primary')) + (see ? B('in', 'Vào xem') : B('look', 'Xem thử 1 phút'))}${far ? B('lift', 'Đi thang máy tới cửa') + B('list', 'Danh sách căn hộ') : ''}</div>`,
      { '[data-rent],[data-more]': () => { if (this.rent(ctx, u)) this.open(ctx, u, far); }, '[data-in]': go(() => this.enter(ctx, u)), '[data-lift]': go(() => this.front(ctx, u)), '[data-list]': go(() => this.list(ctx)), '[data-back]': () => this.giveBack(ctx, u, far), '[data-swap]': () => this.giveBack(ctx, this.units.find(q => q.no === other), far, u),
        '[data-look]': go(() => { trial.set(u.no, Date.now() + LOOK); u.wish = true; this.tick(ctx.player?.pos || null); if (far) this.front(ctx, u); ctx.audio?.pop?.(); ctx.toast(`Cửa <b>căn ${u.no}</b> mở trong 1 phút, mời bạn vào xem!`, 'ok', 5000); }) });
  }
  /** next: the flat he wants instead. */
  giveBack(ctx, u, far, next = null) { win(ctx, 'flatDoor', 'TRẢ PHÒNG', `Trả căn ${u.no}?`, `<div class="santa-box"><p>Bạn sẽ không vào được căn này nữa và <b>tiền thuê không được hoàn lại</b>.</p></div><div class="santa-acts"><button class="btn danger" data-yes>Trả phòng</button><button class="btn primary" data-no>Giữ lại</button></div>`, { '[data-yes]': (b, x) => { write(ctx, u.no, 0); trial.delete(u.no); x(); this.tick(ctx.player?.pos || null); ctx.toast(`Đã trả <b>căn ${u.no}</b>. Hẹn gặp lại bạn!`, 'ok', 5000); if (next) this.open(ctx, next, far); }, '[data-no]': () => this.open(ctx, next || u, far) }); }
  /** All flats, at the reception. */
  list(ctx) {
    this.use(ctx); const r = rentals(), rows = [7, 6, 5, 4, 3, 2].map(s => `<div style="display:flex;gap:8px;align-items:center;margin:7px 0;flex-wrap:wrap"><div style="flex:0 0 150px;line-height:1.3"><b>Tầng ${s}</b><br><span style="color:#ffc145;font-size:13px">${ctx.vnd(RENT[s])}</span></div>${this.units.filter(u => u.storey === s).map(u => { const e = r.get(u.no); return `<button class="btn small ${e ? 'ok' : ''}" data-u="${u.no}" style="flex:1 1 84px;line-height:1.3"><b>${u.no}</b><br><small>${e ? 'của bạn' : 'còn trống'}</small></button>`; }).join('')}</div>`).join('');
    win(ctx, 'flatList', 'LỄ TÂN · QUẢN LÝ TÒA NHÀ', 'Thuê căn hộ', `<div class="santa-box" style="padding-bottom:8px">Bạn thích căn nào thì bấm vào căn đó. Giá cho ${DAYS} ngày, tầng càng thấp thì càng đắt.<br>Mỗi người chỉ thuê <b>một căn</b>, vào game sẽ xuất hiện ở căn đó. ${r.size ? `Bạn đang thuê căn <b>${[...r.keys()].join(', ')}</b>` : 'Bạn chưa thuê căn nào'} · Ví: <b>${ctx.vnd(ctx.money())}</b></div>${rows}`, { '[data-u]': (b, x) => { x(); this.open(ctx, this.units.find(u => u.no === +b.dataset.u), true); } });
  }
}
/** The buttons in the lift. stops: [storey, words, x, y, z, yaw]. */
export function openLift(ctx, stops, here) { win(ctx, 'flatLift', 'CHUNG CƯ THANH VỊ', 'Thang máy', `<div class="santa-opts" style="flex-direction:column;max-width:420px;margin:0 auto">${[...stops].reverse().map(s => `<button class="btn ${s[0] === here ? 'primary' : ''}" data-s="${s[0]}" ${s[0] === here ? 'disabled' : ''} style="display:flex;gap:14px;align-items:center;text-align:left"><b style="font-size:20px;width:26px;text-align:center">${s[0]}</b><span>${s[1]}${s[0] === here ? ' · bạn đang ở đây' : ''}</span></button>`).join('')}</div>`, { '[data-s]': (b, x) => { const s = stops.find(q => q[0] === +b.dataset.s); x(); ctx.audio?.pop?.(); ctx.go(s[2], s[3], s[4], s[5]); ctx.toast(`Tầng <b>${s[0]}</b> – ${s[1]}`, '', 2500); } }); }

/** Floor plan as a drawing. */
function plan(u) {
  const { P, zb, zc, slide, win: w } = layout(u.D, u.X1), k = 30, W = u.X1 + 0.1, D = u.D, X = (x) => (x * k).toFixed(1), rect = (x, z, a, b, c, o = '') => `<rect x="${X(x)}" y="${X(z)}" width="${X(a)}" height="${X(b)}" fill="${c}" ${o}/>`, line = (...p) => `<path d="M${p.map(q => X(q[0]) + ' ' + X(q[1])).join('L')}" stroke="#2b3444" stroke-width="4" fill="none"/>`, txt = (x, z, t) => `<text x="${X(x)}" y="${X(z)}" text-anchor="middle" font-size="12" font-weight="600" fill="#2b3444">${t}</text>`, f = 'stroke="#8a93a3" stroke-width="1" rx="3"';
  return `<svg viewBox="-8 -8 ${X(W).replace(/\..*/, '') * 1 + 16} ${Math.round((D + BALCONY) * k) + 16}" style="width:230px;max-width:70vw;background:#f5f2ea;border-radius:10px" font-family="Segoe UI, Arial, sans-serif">${rect(0, 0, P, D, '#f0dfc0')}${rect(P, 0, W - P, zb, '#cfe3e8')}${rect(P, zb, W - P, zc - zb, '#e3ead2')}${rect(P, zc, W - P, D - zc, '#eed9d2')}${rect(0.1, D, 5, BALCONY, '#dfe6df', 'stroke="#2b3444" stroke-width="1.5"')}
${rect(0.1, 1.7, 0.6, 2.8, '#fff', f)}${rect(0.1, 4.55, 0.65, 0.62, '#dfe5e8', f)}${rect(2.3, 2.9, 0.8, 1.3, '#d9b98f', f)}${rect(0.13, D - 3.2, 0.86, 2.2, '#9db1b5', f)}${rect(P - 0.45, D - 2.3, 0.4, 1.8, '#8a6a4a', f)}${rect(W - 2.1, D - 2.45, 2, 1.6, '#fff', f)}${rect(W - 1.9, zc + 0.05, 1.8, 0.55, '#c99a72', f)}${rect(W - 2.05, zb + 0.08, 1.95, 0.95, '#fff', f)}${rect(W - 1.7, zc - 0.65, 1.5, 0.58, '#d9b98f', f)}${rect(W - 1.05, 0.2, 0.95, 1, '#fff', f)}${rect(P + 0.15, 0.2, 0.7, 0.45, '#fff', f)}${rect(W - 0.7, zb - 0.75, 0.6, 0.6, '#fff', f)}
${line([DOOR[0], 0], [0, 0], [0, D], [slide[0], D])}${line([slide[1], D], [w[0], D])}${line([w[1], D], [W, D], [W, 0], [DOOR[1], 0])}${line([P, 0], [P, zb - 1.42])}${line([P, zb - 0.32], [P, zb + 0.25])}${line([P, zb + 1.35], [P, zc + 0.25])}${line([P, zc + 1.35], [P, D])}${line([P, zb], [W, zb])}${line([P, zc], [W, zc])}<path d="M${X(DOOR[0])} 0V${X(1.1)}A${X(1.1)} ${X(1.1)} 0 0 0 ${X(DOOR[1])} 0" stroke="#8a93a3" fill="none"/>${txt(2.5, D * 0.6, 'Phòng khách')}${txt(1.55, 2.1, 'Bếp')}${txt((P + W) / 2 - 0.4, 1.75, 'Tắm')}${txt((P + W) / 2 - 0.1, zc - 1.1, 'Phòng 2')}${txt((P + W) / 2 - 0.9, D - 2.65, 'Phòng 1')}${txt(2.6, D + 0.85, 'Ban công')}</svg>`;
}
