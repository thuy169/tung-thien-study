// Lifts one really rides in: call it at the door, walk into the cabin, press the button of a storey, the doors close, the cabin carries you there.
// The shaft is a hole in the slabs with walls all round; the floor of the cabin is a floor of the world (kit.js Floors) whose height changes. Every storey has doors with a collider that is
// only away while the cabin stands there with open doors. main.js calls runLifts() in every frame before the player moves. What somebody presses is told to the others in the room (server.js 'lift').
import * as THREE from 'three';
import { Mesher } from '../townkit.js';
import { skins } from '../heritage/art.js';
import { act } from './stage.js';
import { win } from './flat-ui.js';

const FAST = 2.4, PULL = 1.5, DOOR = 0.9, STAY = 7;      // metres per second, m/s²; seconds for the doors to open, and how long they stay open
const ALL = new Map(); let tell = null, snd = null;
/** fn(number of the lift, storey from 0): called for everything pressed here. */
export const onLift = (fn) => { tell = fn; };
/** Somebody else pressed a button. */
export function liftCall(id, i) { const l = ALL.get(id); if (l && Number.isInteger(i) && i >= 0 && i < l.ys.length) l.call(i); }
export function runLifts(dt, player, audio) { snd = audio; for (const l of ALL.values()) l.update(dt, player); }

/**
 * Two or more lifts side by side in the wall b0 … b1 of a hall that lies on the side of smaller b. K: kit of the house (a to the side, b into the wall).
 * o = { id: number of the first one, a: [middles], b0, b1, back: [inner end of each cabin], half: half width of the doorway, wide: half width of the cabin, ys: floors, h: height of the doors,
 *       names: what is on every storey, title: over the window, call: [[a, b], …] spots of the call buttons, sign: [half width, y0, y1, b] of the little display over the door }
 */
export function lifts(K, o) {
  const group = o.a.map((a, i) => new Lift(K, o, i));
  for (const [i, y] of o.ys.entries()) for (const [a, b] of o.call) act(K, a, b, y, 'Gọi thang máy', (ctx) => {
    const free = (l) => (l.at === i && !l.q.length ? 0 : 1 + Math.abs(l.y - y) + (l.q.length ? 30 : 0)), l = [...group].sort((p, q) => free(p) - free(q))[0]; ctx.audio?.click?.();
    if (l.at === i && l.t > 0.6) { l.stay = STAY; ctx.toast('Cửa thang máy đang mở, mời bạn vào.', '', 2500); return; } l.press(i); if (l.at !== i) ctx.toast('🛗 Đã gọi thang máy, chờ một chút nhé.', '', 2500);
  });
}

class Lift {
  constructor(K, o, n) {
    const id = o.id + n, old = ALL.get(id), S = { skin: {}, near: {}, close: false, textUV: () => [0, 0, 1, 1] }, a = this.a = o.a[n], W = o.wide, H = o.h, B = this.back = o.back[n], T = K.ctx.town; ALL.set(id, this);
    Object.assign(this, { id, o, K, ys: o.ys, T, q: [], v: 0, t: 0, open: false, stay: 0, near: false, y: old ? old.y : o.ys[0], at: old ? old.at ?? 0 : 0 }); if (old && old.at === null) this.y = o.ys[0];
    [this.x, this.z] = K.p(a, o.b1);
    // the shaft: walls beside and behind the cabin, the wall over every door, a door on every storey
    const top = o.ys.at(-1) + 3.2, low = o.ys[0] - 0.3; K.wall(a - W - 0.12, a - W, o.b1 - 0.02, B + 0.1, low, top); K.wall(a + W, a + W + 0.12, o.b1 - 0.02, B + 0.1, low, top); K.wall(a - W - 0.1, a + W + 0.1, B, B + 0.12, low, top);
    o.ys.forEach((y, i) => K.wall(a - o.half, a + o.half, o.b0, o.b1, y + H, (o.ys[i + 1] ?? y + 3.4) - 0.01)); this.shut = o.ys.map((_, i) => this.lock(i));
    // the floor that moves
    const pts = [[a - W, o.b0 + 0.02], [a + W, o.b0 + 0.02], [a + W, B], [a - W, B]].map(p => K.p(...p)), fl = K.ctx.world.fl; if (old?.floor) this.floor = old.floor; else { fl.poly(pts, this.y); this.floor = fl.items.at(-1); } this.floor.y = this.y;
    // what one sees: cabin, leaves of the doors, displays
    const k = new K.constructor({ ...K.ctx, plain: new Mesher() }, K.f, S), G = this.g = new THREE.Group(), box = (a0, a1, b0, b1, y0, y1, col, sides, mat = 'room') => k.block(mat, a0, a1, b0, b1, y0, y1, { col, sides }); G.name = 'lift'; k.y = 0;
    const F = o.b1 + 0.06, L = a - W, R = a + W, C = H + 0.16, E = 0.004; box(L, R, o.b0 + 0.02, B, -0.05, 0.004, '#4a5055', 'ft'); box(L, R, F, B, C, C + 0.05, '#eceeec', 'u'); box(L - 0.05, L, F, B, 0, C, '#c3cace', 'r'); box(R, R + 0.05, F, B, 0, C, '#c3cace', 'l'); box(L, R, B - 0.02, B, 0, C, '#b9c6cc', 'f');
    box(L - 0.05, a - o.half, F - 0.03, F, 0, C, '#aeb6ba', 'fbr'); box(a + o.half, R + 0.05, F - 0.03, F, 0, C, '#aeb6ba', 'fbl'); box(a - o.half, a + o.half, F - 0.03, F, H, C, '#aeb6ba', 'fbu');
    for (const f of [0.34, 0.67]) box(L + 2 * W * f - 0.006, L + 2 * W * f + 0.006, B - 0.024, B - 0.02, 0.1, C, '#8f9aa0', 'f'); box(L + 0.1, R - 0.1, B - 0.025, B - 0.02, 1.05, C - 0.12, '#d9e6ec', 'f');      // back wall with a mirror
    for (const [p, q, b0, b1] of [[L + E, L + 0.03, F + 0.04, B - 0.02], [R - 0.03, R - E, F + 0.04, B - 0.02], [L + 0.03, R - 0.03, B - 0.045, B - 0.02]]) box(p, q, b0, b1, 0, 0.1, '#5f676c', 'lrft');
    const rail = { col: '#e4e8ea' }; k.sweep('room', [[L + 0.06, F + 0.75, 0.92], [L + 0.06, B - 0.08, 0.92], [R - 0.06, B - 0.08, 0.92]], 0.035, 0.035, rail); for (const [p, b] of [[L + 0.03, F + 0.8], [L + 0.03, B - 0.1]]) box(L, p + 0.03, b - 0.012, b + 0.012, 0.925, 0.95, '#9aa2a6', 'lrfbtu');
    box(a - W * 0.62, a + W * 0.62, (F + B) / 2 - 0.22, (F + B) / 2 + 0.22, C - 0.012, C, '#fff6e0', 'u', 'lamp'); this.cab = new THREE.Group(); for (const [m, mat] of [[S.skin.room, skins().room], [S.skin.lamp, skins().lamp]]) this.cab.add(m.build(mat, { cast: false })); G.add(this.cab);
    const D = { ...S, skin: {} }, d = new K.constructor({ ...K.ctx, plain: new Mesher() }, K.f, D), w = o.half; d.block('room', 0.004, w, -0.014, 0.014, 0.01, H - 0.004, { col: '#c2c9cc', sides: 'lrfb' }); for (let j = 0; j < 4; j++) for (const s of [-1, 1]) d.block('room', w * (0.13 + j * 0.23), w * (0.13 + j * 0.23) + 0.014, s > 0 ? 0.014 : -0.017, s > 0 ? 0.017 : -0.014, 0.08, H - 0.1, { col: '#99a3a8', sides: 'fb' });
    this.leaves = new THREE.InstancedMesh(D.skin.room.build(skins().room).geometry, skins().room, 2 * o.ys.length + 2); this.leaves.frustumCulled = false; this.leaves.castShadow = false; this.leaves.receiveShadow = true; G.add(this.leaves);
    this.pic = picture(160, 72); this.pad = picture(160, 360); const quad = (mat, P, n) => { const m = new Mesher(), N = K.dir(...n), Q = P.map(p => K.X(...p)), r = (Q[1][0] - Q[0][0]) * N[1] - (Q[1][2] - Q[0][2]) * N[0] > 0 ? Q : [Q[1], Q[0], Q[3], Q[2]]; m.quad(...r, [0, 0, 1, 1], [1, 1, 1], [N[0], 0, N[1]]); return m.build(mat, { cast: false }); };
    const [sw, s0, s1, sb] = o.sign; o.ys.forEach((y) => G.add(quad(this.pic.mat, [[a - sw, sb, y + s0], [a + sw, sb, y + s0], [a + sw, sb, y + s1], [a - sw, sb, y + s1]], [0, -1])));
    this.cab.add(quad(this.pic.mat, [[a - 0.17, F + 0.012, H + 0.005], [a + 0.17, F + 0.012, H + 0.005], [a + 0.17, F + 0.012, C - 0.005], [a - 0.17, F + 0.012, C - 0.005]], [0, 1])); const e = R - 0.012, p0 = F + 0.2, p1 = p0 + 0.26; this.cab.add(quad(this.pad.mat, [[e, p0, 0.92], [e, p1, 0.92], [e, p1, 1.505], [e, p0, 1.505]], [-1, 0]));
    G.traverse(q => { if (q !== this.cab) { q.matrixAutoUpdate = false; q.updateMatrix(); } }); K.ctx.root.add(G); (T.close ||= []).push({ g: G, x: this.x, z: this.z, r: 60 }); T.own?.push(this.pic.mat, this.pad.mat);
    this.panel = act(K, a, (F + B) / 2, -99, 'Bấm nút chọn tầng', (ctx) => this.menu(ctx)); this.dress(); this.draw(true);
  }
  /** Collider of the closed door on storey i. */
  lock(i) { const o = this.o, K = this.K, c = K.p(this.a, (o.b0 + o.b1) / 2 + 0.02); return K.ctx.coll.box(c[0], c[1], o.half + 0.02, 0.07, K.f.dx, K.f.dz, o.ys[i] - 0.25, o.ys[i] + o.h); }
  bolt(i, on) { const c = this.shut[i], T = this.T; if (on === !!c) return; if (on) this.shut[i] = this.lock(i); else { this.K.ctx.world.coll.removeAll([c]); const j = T.colls.indexOf(c); if (j >= 0) T.colls.splice(j, 1); this.shut[i] = null; } }
  local(p) { const f = this.K.f, x = p.x - f.ox, z = p.z - f.oz; return [x * f.dx + z * f.dz - this.a, x * f.nx + z * f.nz]; }
  /** Pressed here: do it and tell the others. */
  press(i) { this.call(i); tell?.(this.id, i); }
  call(i) { this.stay = STAY; if (this.at === i && !this.q.length) { this.open = true; return; } if (!this.q.includes(i)) this.q.push(i); this.dress(); }

  update(dt, player) {
    const p = player.pos, o = this.o, far = Math.hypot(p.x - this.x, p.z - this.z) > 45; if (!this.T.root || (far && this.at !== null && !this.q.length && !this.t)) return;
    let [u, v] = this.local(p); const level = !far && Math.abs(p.y - this.y) < 1.3, inside = level && Math.abs(u) < o.wide + 0.05 && v > (o.b0 + o.b1) / 2 && v < this.back + 0.1, hear = inside || (!far && Math.abs(p.y - this.y) < 2 && Math.hypot(u, v - o.b0) < 9);
    this.inside = inside; const mark = inside ? this.y : -99; if (this.panel.pos.y !== mark) this.panel.pos.y = mark;
    if (this.at === null) {      // on the way
      const goal = this.ys[this.q[0]], d = goal - this.y, l = Math.abs(d); this.v = Math.max(0.06, Math.min(FAST, this.v + PULL * dt, Math.sqrt(2 * PULL * l))); const s = Math.sign(d) * Math.min(l, this.v * dt); this.y += s; this.floor.y = this.y; if (inside) { p.y += s; if (player.footY !== undefined) player.footY += s; }
      if (Math.abs(goal - this.y) < 0.002) { this.y = this.floor.y = goal; if (inside) p.y = goal; this.at = this.q.shift(); this.v = 0; this.open = true; this.stay = STAY; if (hear) { snd?.tone?.(880, 0.35, { vol: 0.06 }); snd?.tone?.(660, 0.5, { vol: 0.05, delay: 0.22 }); } this.dress(); }
      this.draw(); return;
    }
    const way = level && Math.abs(u) < o.half + 0.3 && v > o.b0 - 0.32 && v < o.b1 + 0.36, go = this.q.length > 0;
    if (go && this.q[0] === this.at) { this.q.shift(); this.open = true; this.stay = STAY; this.dress(); return; }
    if (go && way && inside) { const n = this.K.dir(0, 1), k = Math.min(dt * 1.5, o.b1 + 0.38 - v); p.x += n[0] * k; p.z += n[1] * k; }      // one step farther in, so that the door can close
    if (this.open) { if (this.t >= 1) this.stay -= dt; if ((go && !way && this.t >= 1) || (!go && this.stay <= 0 && !way)) { this.open = false; if (hear) snd?.tone?.(520, 0.12, { vol: 0.04 }); } }
    else if (way && this.t > 0) this.open = true;      // nobody gets caught in it
    const to = +this.open; if (this.t !== to) { this.t = to > this.t ? Math.min(1, this.t + dt / DOOR) : Math.max(0, this.t - dt / DOOR); this.bolt(this.at, this.t < 0.55); this.draw(); }
    if (go && !this.open && this.t === 0) { this.at = null; this.v = 0; this.dress(); }
  }
  /** Places the leaves, moves the cabin, renews the figure when the cabin passes a storey. */
  draw(first = false) {
    const o = this.o, K = this.K, e = this.t * this.t * (3 - 2 * this.t) * o.half * 0.97, M = new THREE.Matrix4(), n = o.ys.length, f = this.at === null ? this.ys.reduce((b, y, i) => (Math.abs(y - this.y) < Math.abs(this.ys[b] - this.y) ? i : b), 0) : this.at; let c = 0;
    const flip = new THREE.Matrix4().makeRotationY(Math.PI), put = (s, slide, b, y) => { const d = K.dir(this.a + s * slide, b); if (s > 0) M.makeTranslation(d[0], y, d[1]); else { const g = K.f; M.makeTranslation(2 * g.ox + d[0], y, 2 * g.oz + d[1]).multiply(flip); } this.leaves.setMatrixAt(c++, M); };      // (the left leaf is the right one turned round)
    for (let i = 0; i < n; i++) for (const s of [-1, 1]) put(s, i === this.at ? e : 0, o.b0 + 0.06, o.ys[i]); for (const s of [-1, 1]) put(s, e, o.b1 + 0.012, this.y + 0.004); this.leaves.instanceMatrix.needsUpdate = true;
    this.cab.position.y = this.y; this.cab.updateMatrix(); this.cab.updateMatrixWorld(true);      // (town.js freezes the matrices of everything it has built)
    if (f !== this.shown || first) { this.shown = f; this.dress(); }
  }
  /** The display with the storey and the arrow, the lit buttons. */
  dress() {
    const f = this.shown ?? 0, up = this.at === null ? Math.sign(this.ys[this.q[0]] - this.y) : 0, key = f + '|' + up + '|' + this.q.join(); if (key === this.key) return; this.key = key;
    this.pic.draw((g, w, h) => { g.fillStyle = '#14181d'; g.fillRect(0, 0, w, h); g.fillStyle = '#ff9a3c'; g.font = 'bold 62px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(f + 1), up ? w * 0.64 : w / 2, h / 2 + 4); if (up) { g.beginPath(); g.moveTo(w * 0.27, h / 2 - up * 20); g.lineTo(w * 0.27 - 20, h / 2 + up * 16); g.lineTo(w * 0.27 + 20, h / 2 + up * 16); g.fill(); } });
    this.pad.draw((g, w, h) => {
      g.fillStyle = '#8d979d'; g.fillRect(0, 0, w, h); g.fillStyle = '#d5dbde'; g.fillRect(6, 6, w - 12, h - 12); g.fillStyle = '#14181d'; g.fillRect(34, 18, w - 68, 50); g.fillStyle = '#ff9a3c'; g.font = 'bold 42px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText((up > 0 ? '▲' : up < 0 ? '▼' : '') + (f + 1), w / 2, 45);
      const n = this.ys.length, rows = Math.ceil(n / 2), st = (h - 96) / rows; for (let i = 0; i < n; i++) { const x = n % 2 && i === n - 1 ? w / 2 : i % 2 ? w * 0.7 : w * 0.3, y = h - 18 - st * (Math.floor(i / 2) + 0.5), on = this.q.includes(i); g.beginPath(); g.arc(x, y, 25, 0, 7); g.fillStyle = on ? '#ffb347' : '#f7f9fa'; g.fill(); g.lineWidth = 4; g.strokeStyle = on ? '#e0701a' : '#78838a'; g.stroke(); g.fillStyle = '#20262b'; g.font = 'bold 30px Arial, sans-serif'; g.fillText(String(i + 1), x, y + 2); }
    });
  }
  /** The buttons as a window. */
  menu(ctx) {
    const o = this.o, here = this.at, B = (i) => `<button class="btn ${this.q.includes(i) ? 'primary' : ''}" data-s="${i}" style="display:flex;gap:14px;align-items:center;text-align:left;white-space:normal"><b style="flex:0 0 44px;height:44px;line-height:40px;border-radius:50%;border:2px solid #9fb0cf;font-size:20px;text-align:center">${i + 1}</b><span>${o.names[i]}${i === here ? ' · bạn đang ở đây' : ''}</span></button>`;
    win(ctx, 'liftPanel', o.title, 'Chọn tầng', `<div style="display:grid;gap:9px;max-width:460px;margin:0 auto">${o.ys.map((_, i) => B(o.ys.length - 1 - i)).join('')}</div><div class="santa-acts" style="margin-top:14px"><button class="btn" data-open>◀ ▶ Mở cửa</button><button class="btn" data-shut>▶ ◀ Đóng cửa</button></div>`, {
      '[data-s]': (b, x) => { x(); ctx.audio?.click?.(); this.press(+b.dataset.s); }, '[data-open]': (b, x) => { x(); ctx.audio?.click?.(); if (this.at !== null) { this.open = true; this.stay = STAY; } }, '[data-shut]': (b, x) => { x(); ctx.audio?.click?.(); this.stay = 0; },
    });
  }
}
/** A small picture that is drawn again when something changes. */
function picture(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4; const mat = new THREE.MeshBasicMaterial({ map, side: THREE.DoubleSide, name: 'liftDisplay' }); return { mat, draw(fn) { fn(c.getContext('2d'), w, h); map.needsUpdate = true; } }; }
