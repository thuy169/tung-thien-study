// Badminton on the four courts of the sports hall (heritage/nhathidau.js): against the computer (three levels) or against another player who waits at the court.
// First the flight and the rules (pure: no picture, no network; everything random comes in as rnd), then the computer player, then the game itself with its picture, keys and messages.
import * as THREE from 'three';
import { Avatar } from './avatars.js';
import { modal, show } from './rooms.js';
import { isTouch } from './touch.js';

// ------------------------------------------------------------------ the court: x across, z along, y up from the floor (metres), net at z = 0; side 0 plays at z > 0, side 1 at z < 0
export const HALF = 2.59, POST = 3.05, LONG = 6.7, SHORT = 1.98, NET = 1.55, WIN = 11, STEP = 1 / 120, REACH = 1.7;
const G = 9.81, DRAG = G / 6.8 ** 2, EDGE = 0.02, CLOSE = 0.95, SHOULDER = 1.25, RAD = Math.PI / 180;      // 6.8 m/s: as fast as a shuttle can fall; EDGE: a shuttle on the line is in
export const sgn = (side) => (side ? -1 : 1);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), r3 = (v) => Math.round(v * 1000) / 1000;
/** From which half of his side somebody serves with this many points: even = right hand, odd = left hand; the sign of x. */
export const serveX = (side, points) => sgn(side) * (points % 2 ? -1 : 1);

/** One step of the flight: s = { p: [x, y, z], v: [x, y, z] }. Returns '', 'net' (it falls back), 'cord' (it rolls over the tape) or 'floor'. */
export function fly(s) {
  const { p, v } = s, k = DRAG * Math.hypot(v[0], v[1], v[2]) * STEP, z0 = p[2], x0 = p[0], y0 = p[1]; let e = '';
  v[0] -= v[0] * k; v[1] -= v[1] * k + G * STEP; v[2] -= v[2] * k; for (let i = 0; i < 3; i++) p[i] += v[i] * STEP;
  if (z0 && z0 * p[2] <= 0) {
    const f = z0 / (z0 - p[2]), x = x0 + (p[0] - x0) * f, y = y0 + (p[1] - y0) * f;
    if (Math.abs(x) <= POST && y < NET) { if (y > NET - 0.04) { e = 'cord'; v[0] *= 0.4; v[1] = 0.6; v[2] *= 0.3; p[1] = NET + 0.01; } else { e = 'net'; p[0] = x; p[1] = y; p[2] = Math.sign(z0) * 0.04; v[0] *= 0.15; v[1] = Math.min(0, v[1]) * 0.3; v[2] *= -0.06; } }
  }
  if (p[1] <= 0) { p[1] = 0; return 'floor'; } return e;
}
/** The whole way of a shuttle: { x, z, t, net, path: [[t, x, y, z], …] }. */
export function trace(p, v) {
  const s = { p: [...p], v: [...v] }, path = [[0, ...p]]; let net = false; for (let i = 1; i < 1200; i++) { const e = fly(s); if (e === 'net') net = true; path.push([i * STEP, ...s.p]); if (e === 'floor') break; }
  return { x: s.p[0], z: s.p[2], t: (path.length - 1) * STEP, net, path };
}
/** Who gets the point when a shuttle that `side` hit last comes down at (x, z). from: the sign of x from which it was served, 0 = no serve. */
export function verdict(side, from, x, z) {
  const g = sgn(side), foe = 1 - side, ax = Math.abs(x), az = Math.abs(z); if (z * g >= 0) return { w: foe, why: from ? 'serve' : 'net' };
  if (from) return ax <= HALF + EDGE && x * from <= EDGE && az >= SHORT - EDGE && az <= LONG + EDGE ? { w: side, why: 'in' } : { w: foe, why: 'serve' };
  return ax <= HALF + EDGE && az <= LONG + EDGE ? { w: side, why: 'in' } : { w: foe, why: 'out' };
}

/** Flat flight in the plane of the shot from height y: how far it lands, how high it is after dn metres, its highest point. */
function plane(y, v0, el, dn) {
  let u = v0 * Math.cos(el), w = v0 * Math.sin(el), d = 0, top = y, h = dn <= 0 ? 99 : -1, m = dn; for (let i = 0; i < 1200 && y > 0; i++) { const k = DRAG * Math.hypot(u, w) * STEP, d0 = d, y0 = y; u -= u * k; w -= w * k + G * STEP; d += u * STEP; y += w * STEP; if (y > top) top = y; if (h < 0 && d >= m) h = y0 + (y - y0) * (m - d0) / (d - d0); }
  return [d, h, top];
}
//             lowest angle, how far above the net, metres behind the net
export const KINDS = { drop: { el: -12, over: 0.14, deep: 1.25 }, clear: { el: 44, over: 0.6, deep: 5.85 }, lift: { el: 54, over: 0.5, deep: 5.5 }, drive: { el: 2, over: 0.2, deep: 4.6 }, smash: { deep: 4.7 }, short: { el: 8, over: 0.12, deep: 2.45 }, long: { el: 50, over: 0.5, deep: 5.95 }, mid: { el: 34, over: 0.4, deep: 4.3 } };
const FAST = 62, ROOF = 7.5;      // m/s: nobody hits harder; m: the girders under the ceiling are at 7.9
/** Speed [x, y, z] that brings a shuttle from p over the net to (tx, deep metres behind it). off = [across, along, angle, speed]: the mistakes. */
export function aim(p, side, kind, tx, deep = KINDS[kind].deep, off = [0, 0, 0, 0], fast = 30) {
  const g = sgn(side), run = (t, d) => { const dx = t - p[0], dz = -g * d - p[2], D = Math.hypot(dx, dz) || 1e-6; return { dx: dx / D, dz: dz / D, D, dn: D * Math.abs(p[2]) / Math.max(0.01, Math.abs(dz)) }; }; let el = 0, v0 = 0, r = run(tx + off[0], Math.max(0.3, deep + off[1]));
  if (kind === 'smash') {      // the speed is given, the angle is looked for; if the net is in the way it goes further back, then it is no smash any more
    let ok = false; for (let d = deep + off[1]; d <= 6.5 && !ok; d += 0.35) { r = run(tx + off[0], d); let a = -75 * RAD, b = 12 * RAD; for (let i = 0; i < 16; i++) { el = (a + b) / 2; if (plane(p[1], fast, el, 0)[0] < r.D) a = el; else b = el; } ok = plane(p[1], fast, el, r.dn)[1] > NET + 0.07; } v0 = fast; if (!ok) return aim(p, side, 'drive', tx, 4.6, off);
  } else {
    const K = KINDS[kind]; let ok = false; for (let d = Math.max(0.3, deep + off[1]), e = K.el; !ok && d > 0.2; d -= 0.6, e = Math.min(K.el, Math.max(14, e - 6))) {      // too far for this player from here: a little shorter
      r = run(tx + off[0], d); for (let q = e; q <= 82 && !ok; q += 4) { el = q * RAD; if (plane(p[1], FAST, el, 0)[0] < r.D) continue; let a = 1, b = FAST; for (let i = 0; i < 12; i++) { v0 = (a + b) / 2; if (plane(p[1], v0, el, 0)[0] < r.D) a = v0; else b = v0; } const [, h, top] = plane(p[1], v0, el, r.dn); ok = h > NET + K.over && top < ROOF; if (top > ROOF) break; }
    } if (!ok) { el = 1.2; v0 = 11; }
  }
  el += off[2] * RAD; v0 *= 1 + off[3]; const c = Math.cos(el) * v0; return [r3(r.dx * c), r3(Math.sin(el) * v0), r3(r.dz * c)];
}
const bell = (rnd) => (rnd() + rnd() + rnd() + rnd() - 2) / 0.577;      // about a normal distribution
/** How far a stroke misses its aim: q = 1 a clean hit, 0 just reached with the edge of the racket; k = how clumsy the player is. */
export const slip = (q, k, rnd) => { const b = (1 - q) * k; return [bell(rnd) * (0.12 * k + 0.75 * b), bell(rnd) * (0.14 * k + 0.8 * b), bell(rnd) * (0.4 * k + 3.5 * b), bell(rnd) * (0.008 * k + 0.06 * b)]; };
/** Distance from the shoulder of somebody at pos = { x, z, y: height of a jump } to the shuttle, and how clean the hit would be. */
export const reach = (pos, p) => Math.hypot(pos.x - p[0], (pos.y || 0) + SHOULDER - p[1], pos.z - p[2]);
export const clean = (d) => clamp((REACH - d) / (REACH - CLOSE), 0, 1);
/** Which stroke somebody means: f = walking to the net (1) or away from it (−1), h = height of the shuttle. */
export const stroke = (f, h) => (f > 0.45 ? 'drop' : f < -0.45 ? 'clear' : h >= 1.95 ? 'smash' : h >= 1.15 ? 'drive' : 'lift');

/** One game: score, change of serve, flight, landing. judge: this copy decides the points (with two players only one of them does). */
export class Match {
  constructor({ first = 0, judge = true } = {}) { this.score = [0, 0]; this.srv = first; this.judge = judge; this.why = ''; this.p = [0, 1, 0]; this.v = [0, 0, 0]; this.air = false; this.acc = 0; this.winner = -1; this.next(); }
  get total() { return this.score[0] + this.score[1]; }
  set(phase) { this.phase = phase; this.t = 0; }
  /** Everybody to his place, the next serve. */
  next() { this.n = 0; this.last = -1; this.air = false; this.from = serveX(this.srv, this.score[this.srv]); this.set('serve'); }
  spot(side) { return side === this.srv ? [this.from * 0.8, sgn(side) * 2.45] : [-this.from * 1.2, sgn(side) * 4.1]; }
  /** Where somebody may walk now: [x0, x1, z0, z1] (z counted from the net). */
  zone(side) { if (this.phase !== 'serve') return [-3.3, 3.3, 0.38, 7.4]; const x = -this.from; return x > 0 ? [0.15, HALF, SHORT + 0.15, LONG] : [-HALF, -0.15, SHORT + 0.15, LONG]; }
  hand(side) { const [x, z] = this.spot(side); return [r3(x), 1.05, r3(z - sgn(side) * 0.4)]; }
  /** The serve: kind short | mid | long, tx = where to (across). */
  serve(kind, tx, off, side = this.srv) { const p = this.hand(side), x = -this.from * clamp(-this.from * tx, 0.3, 2.3); return this.take(side, { r: this.total, n: 1, p, v: aim(p, side, kind, x, undefined, off), s: kind }); }
  can(side) { return this.phase === 'fly' && this.last !== side && this.p[2] * sgn(side) > -0.1; }
  hit(side, kind, tx, off, deep, fast) { const p = this.p.map(r3); return this.take(side, { r: this.total, n: this.n + 1, p, v: aim(p, side, kind, clamp(tx, -2.3, 2.3), deep, off, fast), s: kind }); }
  /** A stroke, made here or by the other player: it is refused when it does not fit (an old message, twice the same side). */
  take(side, m) {
    if (m.r !== this.total || m.n !== this.n + 1 || side === this.last || !['serve', 'fly', 'land'].includes(this.phase) || (this.phase === 'serve') !== (m.n === 1) || (m.n === 1 && side !== this.srv)) return null;
    this.n = m.n; this.last = side; this.p = [...m.p]; this.v = [...m.v]; this.s = m.s; this.air = true; this.acc = 0; this.set('fly'); return m;
  }
  /** Lets the shuttle fly on; returns what happened: net, cord, land. */
  step(dt) {
    this.t += dt; const out = []; if (!this.air) return out; this.acc += dt;
    while (this.acc >= STEP && this.air) { this.acc -= STEP; const e = fly(this); if (e === 'floor') { this.air = false; if (this.phase === 'fly') { this.set('land'); out.push('land'); } } else if (e) out.push(e); } return out;
  }
  verdict() { return verdict(this.last, this.n === 1 ? this.from : 0, this.p[0], this.p[2]); }
  point(w, why) { this.score[w]++; this.srv = w; this.from = serveX(w, this.score[w]); this.why = why; this.gain = w; if (this.score[w] >= WIN) { this.winner = w; this.set('over'); } else this.set('dead'); }
}

// ------------------------------------------------------------------ the computer
/** v: metres a second, react: s until he sees where it goes, miss: share of strokes that go wrong, err: clumsy, smash / place: how often he smashes / plays away from the other one, leave: sees that a shuttle goes out, high: where he likes to hit it. */
export const LEVELS = {
  easy: { name: 'Dễ', v: 2.4, react: 0.45, miss: 0.1, err: 1.4, smash: 0.06, place: 0.1, leave: 0.25, high: 1.4, fast: 22 },
  mid: { name: 'Vừa', v: 2.8, react: 0.39, miss: 0.08, err: 1.2, smash: 0.25, place: 0.28, leave: 0.5, high: 1.7, fast: 25 },
  hard: { name: 'Khó', v: 3, react: 0.35, miss: 0.065, err: 1.05, smash: 0.32, place: 0.4, leave: 0.7, high: 1.8, fast: 27 },
};
export class Bot {
  constructor(level, side, rnd = Math.random) { this.L = typeof level === 'string' ? LEVELS[level] : level; this.side = side; this.rnd = rnd; const g = sgn(side); this.x = 0; this.y = 0; this.z = g * 4; this.home = [0, g * 3.9]; this.seen = -1; this.plan = null; this.wait = 0; }
  walk(dt, x, z, v = this.L.v) { const dx = x - this.x, dz = z - this.z, d = Math.hypot(dx, dz), s = Math.min(d, v * dt); if (d > 1e-4) { this.x += dx / d * s; this.z += dz / d * s; } }
  /** Where to meet the shuttle: a spot on the way that he reaches in time, as near as possible to the height he likes. */
  look(m) {
    const L = this.L, g = sgn(this.side), way = trace(m.p, m.v), j = verdict(m.last, m.n === 1 ? m.from : 0, way.x, way.z); if (way.net) return { off: true }; if (j.w === this.side && this.rnd() < L.leave) return { off: true }; let best = null, cost = 1e9;
    for (let i = 0; i < way.path.length; i += 4) { const [t, x, y, z] = way.path[i]; if (z * g < 0.25 || y > 2.5 || y < 0.3) continue; const tz = g * Math.max(0.5, Math.abs(z)), need = Math.max(0, Math.hypot(x - this.x, tz - this.z) - 0.45) / L.v, c = Math.abs(y - L.high) + Math.max(0, need - t) * 30 + t * 0.15; if (c < cost) { cost = c; best = { t, x, z: tz }; } }
    return best || { off: true };
  }
  /** One frame: moves, and gives the stroke he makes now (as Match.take wants it) or null. foe = { x, z }. */
  update(dt, m, foe) {
    const L = this.L, R = this.rnd, side = this.side;
    if (m.phase === 'serve' || m.phase === 'dead') {
      this.seen = -1; this.plan = null; if (m.phase === 'serve' || m.t > 0.6) this.walk(dt, ...m.spot(side), 4.5); if (m.phase !== 'serve' || m.srv !== side) { this.wait = 1.1 + R() * 0.8; return null; } if ((this.wait -= dt) > 0) return null;
      return m.serve(R() < 0.5 ? 'short' : 'long', -m.from * (0.5 + R() * 1.6), slip(R() < L.miss ? 0 : 0.85, L.err, R));
    }
    if (m.phase !== 'fly' || m.last === side) { this.walk(dt, ...this.home, L.v * 0.8); return null; }
    if (this.seen !== m.n) { this.seen = m.n; this.plan = null; this.lag = L.react * (0.75 + R() * 0.5); this.bad = R() < L.miss * (m.s === 'smash' ? 2.2 : 1); }
    if ((this.lag -= dt) > 0) return null; const P = this.plan ||= this.look(m); if (P.off) { this.walk(dt, ...this.home, 1); return null; }
    P.t -= dt; this.walk(dt, P.x, P.z); if (P.t > 0 || P.done || !m.can(side)) return null; const d = reach(this, m.p); if (d > REACH - 0.1) { if (P.t < -0.5) P.done = true; return null; } if (this.bad) { P.done = true; return null; }
    const h = m.p[1], away = foe && R() < L.place ? -Math.sign(foe.x || R() - 0.5) * (1.2 + R() * 0.9) : (R() - 0.5) * 3, near = Math.abs(m.p[2]) < 2.6, u = R();
    const kind = h >= 1.85 && R() < L.smash ? 'smash' : h < 1.15 ? (near && u < 0.35 ? 'drop' : 'lift') : u < 0.22 + L.place * 0.15 ? 'drop' : u < 0.45 ? 'drive' : 'clear'; P.done = true;
    return m.hit(side, kind, away, slip(clean(d) * 0.9, L.err, R), undefined, L.fast);
  }
}

// ------------------------------------------------------------------ the game in the hall
const WHY = { in: 'Cầu rơi trong sân', out: 'Cầu ra ngoài', net: 'Cầu không qua lưới', serve: 'Phát cầu hỏng' };
const NAMES = { smash: '💥 Đập cầu!', drop: 'Bỏ nhỏ', clear: 'Phông cầu', lift: 'Hất cầu', drive: 'Tạt cầu' };
const CSS = `#bdHud{position:absolute;left:50%;top:70px;transform:translateX(-50%);min-width:250px;padding:7px 12px;border-radius:12px;background:rgba(10,15,27,.78);border:1px solid var(--line);color:#fff;text-align:center;font-weight:600;z-index:3}
#bdHud .bd-row{display:flex;align-items:center;justify-content:center;gap:10px;font-size:14px}#bdHud .bd-row span{max-width:104px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#bdHud .bd-row span.srv::before{content:"🏸 "}#bdHud b{font-size:25px;font-variant-numeric:tabular-nums}
#bdHud .bd-msg{font-size:12.5px;color:#cfe0ff;min-height:16px}#bdHud button{border:1px solid var(--line);border-radius:8px;background:rgba(255,255,255,.1);color:#fff;font:600 12px var(--font);padding:5px 9px;pointer-events:auto;cursor:pointer}
.bd-pick{display:grid;gap:10px;margin:12px 0}.bd-pick .btn{padding:12px;text-align:left;white-space:normal}.touch #bdHud{top:calc(58px + env(safe-area-inset-top))}.touch.bd-on .t-pad .t-act{width:104px;height:104px;font-size:36px}.touch.bd-on .t-pad .t-act small{font-size:14px}
@media (max-width:620px){.touch #bdHud{top:calc(116px + env(safe-area-inset-top))}}`;

let racketG = null;
/** A racket of 67 cm: its handle at (0, 0, 0), the head up along y. */
export function makeRacket() {
  racketG ||= [[new THREE.CylinderGeometry(0.014, 0.016, 0.17, 8).translate(0, 0.03, 0), 0x23262b], [new THREE.CylinderGeometry(0.0042, 0.0042, 0.24, 6).translate(0, 0.235, 0), 0xd9dde2], [new THREE.TorusGeometry(0.11, 0.006, 6, 26).scale(1, 1.22, 1).translate(0, 0.485, 0), 0xd83a30], [strings(), 0xf4f6f8]];
  const o = new THREE.Group(); for (const [g, c] of racketG) o.add(g.index ? new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: c, roughness: 0.5 })) : new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: c, transparent: true, opacity: 0.75 }))); return o;
}
function strings() { const q = []; for (let i = -4; i <= 4; i++) { const x = i * 0.022, h = 0.134 * Math.sqrt(1 - (x / 0.11) ** 2), y = i * 0.027, w = 0.11 * Math.sqrt(1 - (y / 0.134) ** 2); q.push(x, 0.485 - h, 0, x, 0.485 + h, 0, -w, 0.485 + y, 0, w, 0.485 + y, 0); } return new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(q, 3)); }
/** The shuttle, cork at the front (−z); drawn larger than it is (a real one of 7 cm is lost on a screen). */
function makeShuttle() {
  const o = new THREE.Group(), cork = new THREE.Mesh(new THREE.SphereGeometry(0.014, 12, 8), new THREE.MeshStandardMaterial({ color: 0xf2e3c2, roughness: 0.7 })), skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.033, 0.012, 0.06, 14, 1, true).rotateX(Math.PI / 2).translate(0, 0, 0.04), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8, side: THREE.DoubleSide, emissive: 0x777777 })); o.add(cork, skirt); o.scale.setScalar(2.1); return o;
}
const div = (cls, tag = 'div') => { const e = document.createElement(tag); if (cls) e.className = cls; return e; };

export class Badminton {
  /** c: { scene, player, world, avatar(): own figure, players(): Map of the room, me(): own id, name(): own name, send(t, d), toast, esc, audio(), refresh(): windows opened or closed, gifts(): walking speed back to normal, drop(): empty the hands, third(): the view chosen in the settings } */
  constructor(c) {
    this.c = c; this.mode = ''; this.court = null; this.m = null; this.list = []; this.quitAt = 0;
    const st = div('', 'style'); st.textContent = CSS; document.head.appendChild(st); const h = this.hud = div('hidden'); h.id = 'bdHud'; const row = div('bd-row'); this.n0 = div('', 'span'); this.n1 = div('', 'span'); this.sc = div('', 'b'); this.msg = div('bd-msg'); const x = div('', 'button'); x.textContent = isTouch ? '✕ Rời sân' : '✕'; x.title = 'Rời sân (Q)'; x.onclick = () => { this.quitAt = performance.now(); this.leave(); };
    row.append(this.n0, this.sc, this.n1, x); h.append(row, this.msg); document.getElementById('hud')?.appendChild(h);
  }
  /** A game is being played: main.js gives E, the left button and Q to it. */
  get on() { return this.mode === 'play'; }
  say(s) { if (this.msg.textContent !== s) this.msg.textContent = s; }
  tell(k, d = {}) { this.c.send('bd', { k, ...d }); }
  toWorld(x, z) { const C = this.court; return [C.x + C.bz * x + C.bx * z, C.z - C.bx * x + C.bz * z]; }
  toCourt(X, Z) { const C = this.court, a = X - C.x, b = Z - C.z; return [a * C.bz - b * C.bx, a * C.bx + b * C.bz]; }
  label(i) { return `SÂN ${i + 1}`; }

  // ---- the choice
  open(court) {
    if (this.on) return; const { player: p, toast } = this.c; if (p.tray || p.holdBall >= 0) { toast('🏸 Cần rảnh tay mới cầm vợt được: ăn xong hoặc cất đồ (Q) trước nhé.'); return; }
    if (this.mode === 'wait') this.stop(); this.pick = court; this.list = []; const el = modal('bdModal', 'NHÀ THI ĐẤU · ' + this.label(court.i), '🏸 Chơi cầu lông'), body = el.querySelector('.act-body'); this.box = { el, body };
    body.onclick = (e) => { const b = e.target.closest('[data-b]')?.dataset.b; if (b) this.choose(b); }; this.draw(); show(el, { onOpen: () => this.c.refresh(), onClose: () => { this.pick = null; this.done(); } }); this.tell('ask');
  }
  draw() {
    const c = this.pick, { esc } = this.c; if (!c || !this.box) return; const here = this.list.filter(q => q[0] === c.i), foe = here.find(q => q[2] === 'wait'), busy = here.some(q => q[2] !== 'wait'), B = (k, t, s) => `<button class="btn" data-b="${k}">${t}<br><small>${s}</small></button>`;
    this.box.body.innerHTML = (busy ? '<p>⏳ Sân này đang có trận. Bạn ra sân khác, hoặc đợi các bạn đánh xong nhé.</p>' : `<div class="bd-pick">${foe ? B('join:' + foe[1], `🤝 Đấu với <b>${esc(this.nameOf(foe[1]))}</b>`, 'Bạn ấy đang chờ ở sân này') : B('wait', '🙋 Chờ bạn cùng chơi', 'Bạn khác tới sân này là vào đấu với bạn được')}${foe ? '' : B('easy', '🙂 Đấu với máy – Dễ', 'Máy chạy chậm, hay đánh hỏng') + B('mid', '😃 Đấu với máy – Vừa', 'Ngang sức với người mới chơi') + B('hard', '😤 Đấu với máy – Khó', 'Chạy nhanh, đập cầu và đánh vào chỗ trống')}</div>`)
      + `<p><small>Ai được <b>11 điểm</b> trước là thắng, mỗi pha cầu một điểm, ai thắng pha cầu thì được phát. Chạy tới <b>vòng tròn</b> trên sân, cầu tới gần thì ${isTouch ? 'bấm nút <b>🏸 Đánh</b>' : 'nhấn <b>chuột trái</b> hoặc phím <b>E</b>'}: vừa chạy lên lưới là <b>bỏ nhỏ</b>, vừa lùi là <b>phông cầu</b> ra cuối sân, đứng yên mà cầu cao là <b>đập cầu</b>; sang trái, sang phải để chọn góc. Đánh lúc cầu gần người thì chuẩn, với quá xa thì dễ hỏng.</small></p>`;
  }
  nameOf(id) { return this.c.players().get(id)?.name || 'Bạn cùng chơi'; }
  hide() { this.pick = null; document.getElementById('bdModal')?.classList.add('hidden'); this.c.refresh(); this.c.player.lock(); }
  done() { this.c.refresh(); this.c.player.lock(); }
  choose(b) {
    const court = this.pick; if (b === 'again') return this.again(); if (b === 'stop') { this.stop(); return; } if (!court) return; this.asked = court; this.level = LEVELS[b] ? b : null;
    if (this.level) { this.tell('solo', { c: court.i }); clearTimeout(this.late); this.late = setTimeout(() => this.solo(), 1500); } else if (b === 'wait') this.tell('wait', { c: court.i }); else this.tell('join', { c: court.i, to: Number(b.slice(5)) }); this.hide();
  }

  // ---- begin and end
  solo() {
    clearTimeout(this.late); const court = this.asked, L = LEVELS[this.level]; if (!court || !L || this.on) return; this.asked = null; this.court = court; const p = this.c.player.pos, side = this.toCourt(p.x, p.z)[1] < 0 ? 1 : 0;
    this.bot = new Bot(L, 1 - side); const av = new Avatar('Máy ' + L.name, { easy: '#43a047', mid: '#1e88e5', hard: '#e53935' }[this.level]); this.foe = { id: 0, name: `Máy (${L.name.toLowerCase()})`, avatar: av, own: true }; this.c.scene.add(av.root); this.begin(court, side, side, true);
  }
  begin(court, side, first, judge) {
    const { player: p, audio } = this.c; this.mode = 'play'; this.court = court; this.side = side; this.m = new Match({ first, judge }); this.swing = this.cool = this.ping = 0; this.heard = performance.now(); this.wants = this.foeWants = this.ended = false; document.body.classList.add('bd-on');
    if (!this.gear) { this.gear = { bird: makeShuttle(), ring: new THREE.Mesh(new THREE.RingGeometry(0.27, 0.36, 36).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: 0.9, depthWrite: false })), view: makeRacket() }; this.gear.ring.renderOrder = 2; }
    for (const o of Object.values(this.gear)) { o.visible = false; this.c.scene.add(o); } if (p.tray || p.holdBall >= 0) this.c.drop(); this.hold(this.c.avatar()); this.hold(this.foe.avatar); p.thirdPerson = true; this.place(true);
    this.hud.classList.remove('hidden'); this.score(); this.say(`Bắt đầu! ${this.m.srv === side ? 'Bạn phát cầu trước' : this.foe.name + ' phát cầu trước'}`); audio()?.whistle();
  }
  /** Racket into the right hand; the arms are held ready (avatars.js: anything in `holding` lifts them). */
  hold(av) { if (!av) return; const r = makeRacket(); r.position.set(-0.043, -0.27, 0); r.rotation.x = Math.PI + 0.9; av.arms[1].elbow.add(r); av.holding = 'racket'; (this.rackets ||= []).push([av, r]); }
  /** Both on their places at the first serve, looking at the net. */
  place(first) { const [x, z] = this.m.spot(this.side), [X, Z] = this.toWorld(x, z), g = sgn(this.side), C = this.court; this.at = [x, z]; this.spot = null; if (first) { this.c.player.teleport(X, C.y, Z, Math.atan2(g * C.bx, g * C.bz), true); this.c.player.pitch = 0.04; } if (this.bot) { [this.bot.x, this.bot.z] = this.m.spot(1 - this.side); this.show(0, true); } }
  /** The end for whatever reason; told = the server knows it already. */
  stop(msg = '', told = false) {
    clearTimeout(this.late); this.asked = null; if (!this.mode) return; const was = this.mode, { player: p } = this.c; this.mode = ''; if (!told) this.tell('quit'); this.hud.classList.add('hidden'); document.body.classList.remove('bd-on');
    if (was === 'play') {
      for (const [av, r] of this.rackets || []) { r.removeFromParent(); r.traverse(o => o.material?.dispose()); if (av.holding === 'racket') av.holding = null; } this.rackets = []; for (const o of Object.values(this.gear)) o.removeFromParent(); if (this.foe?.own) this.foe.avatar.dispose(); this.foe = this.bot = this.m = null;
      p.thirdPerson = this.c.third(); this.c.gifts(); const el = document.getElementById('bdModal'); if (el && !el.classList.contains('hidden')) { el.classList.add('hidden'); this.done(); }
    }
    this.court = null; if (msg) this.c.toast(msg, '', 5000);
  }
  clear() { this.stop('', true); }
  /** Q or the button on the score board; in a game it has to be pressed twice. */
  leave() { const p = this.c.player; if (!this.mode || (this.mode === 'wait' && (p.tray || p.holdBall >= 0))) return false; const now = performance.now(); if (this.mode === 'play' && this.m.phase !== 'over' && now - this.quitAt > 3000) { this.quitAt = now; this.c.toast('🏸 Nhấn <b>Q</b> lần nữa để bỏ trận.'); return true; } this.stop(this.mode === 'wait' ? '🏸 Đã thôi chờ.' : '🏸 Bạn đã rời sân.'); return true; }
  again() { if (!this.on || this.m.phase !== 'over') return; if (this.bot) { const w = this.m.winner; this.m = new Match({ first: w }); this.ended = false; this.hide(); this.place(true); this.score(); this.say(''); this.c.audio()?.whistle(); return; } if (this.wants) return; this.wants = true; this.tell('again'); this.result(); }
  result() {
    const m = this.m, el = modal('bdModal', 'KẾT QUẢ', m.winner === this.side ? '🏆 Bạn thắng!' : `🏸 ${this.foe.name} thắng`), body = el.querySelector('.act-body'), { esc } = this.c; this.box = { el, body }; body.onclick = (e) => { const b = e.target.closest('[data-b]')?.dataset.b; if (b) this.choose(b); };
    body.innerHTML = `<p style="font-size:34px;text-align:center;margin:8px 0"><b>${m.score[this.side]} – ${m.score[1 - this.side]}</b></p><p style="text-align:center">${m.winner === this.side ? 'Đánh hay lắm!' : 'Tiếc quá, thử lại ván nữa nhé!'}${this.foeWants ? `<br>${esc(this.foe.name)} muốn chơi lại.` : ''}</p><div class="row gap" style="justify-content:center">${this.wants ? `<span>⏳ Đang chờ ${esc(this.foe.name)} đồng ý…</span>` : '<button class="btn primary" data-b="again">🔁 Chơi lại</button>'}<button class="btn" data-b="stop">Rời sân</button></div>`;
    if (el.classList.contains('hidden')) show(el, { onOpen: () => this.c.refresh(), onClose: () => { this.stop(); this.done(); } });
  }

  // ---- messages from the server (server.js: case 'bd')
  hear(m) {
    const { toast, esc } = this.c;
    if (m.k === 'courts') { this.list = Array.isArray(m.l) ? m.l : []; this.draw(); return; }
    if (m.k === 'waiting') { if (!this.mode) toast(`🏸 <b>${esc(this.nameOf(m.id))}</b> đang chờ người đánh cầu lông ở <b>sân ${m.c + 1}</b>.`, '', 6000); return; }
    if (m.k === 'no') { clearTimeout(this.late); this.asked = null; toast('🏸 ' + esc(m.why || 'Sân này đang bận.')); return; }
    if (m.k === 'ok') { if (m.w === 'solo') { if (this.asked && this.level) this.solo(); else if (!this.on) this.tell('quit'); } else if (this.asked) { this.court = this.asked; this.asked = null; this.mode = 'wait'; this.hud.classList.remove('hidden'); this.score(); this.say('Bạn khác tới sân này bấm E là vào đấu.'); toast(`🏸 Đang chờ bạn chơi ở <b>sân ${m.c + 1}</b>. Cứ ở trong nhà thi đấu nhé.`, 'ok'); } else this.tell('quit'); return; }
    if (m.k === 'start') {
      if (this.on && this.foe?.id === m.foe) { this.wants = this.foeWants = this.ended = false; this.m = new Match({ first: m.first, judge: this.m.judge }); this.heard = performance.now(); this.hide(); this.place(true); this.score(); this.say(''); this.c.audio()?.whistle(); return; }
      const q = this.c.players().get(m.foe), court = this.mode === 'wait' ? this.court : this.asked; if (!q?.avatar || !court || this.on) { this.tell('quit'); return; } this.asked = null; this.foe = { id: m.foe, name: q.name, avatar: q.avatar }; toast(`🏸 Trận đấu với <b>${esc(q.name)}</b> bắt đầu!`, 'ok'); this.begin(court, m.side, m.first, m.side === 0); return;
    }
    if (m.k === 'end') { if (this.mode) this.stop(m.why === 'lost' ? `🏸 ${esc(this.foe?.name || 'Bạn ấy')} bị mất kết nối, trận đấu dừng lại.` : `🏸 ${esc(this.foe?.name || 'Bạn ấy')} đã rời sân, trận đấu dừng lại.`, true); return; }
    if (!this.on || this.bot) return; this.heard = performance.now(); const M = this.m, foe = 1 - this.side;
    if (m.k === 'hit') { if (M.phase === 'dead' && m.n === 1 && m.r === M.total) { M.next(); this.score(); } if (M.take(foe, { r: m.r, n: m.n, p: m.p, v: m.v, s: m.s })) this.struck(foe, m.s); }
    else if (m.k === 'down') { if (M.judge && m.r === M.total && m.n === M.n) { if (M.phase === 'land') this.award(); else if (M.phase === 'fly' && M.last === this.side) this.down = m.n; } }
    else if (m.k === 'pt') { if (!M.judge && m.s[0] + m.s[1] === M.total + 1) { M.point(m.w, m.why); this.counted(); } }
    else if (m.k === 'again') { this.foeWants = true; if (M.phase === 'over' && this.ended) this.result(); }
  }

  // ---- keys
  /** What the player wants now, seen from the court: f = to the net, l = across (as x). */
  intent() {
    const p = this.c.player, k = p.keys, on = (a, b) => (k.has(a) || k.has(b) ? 1 : 0), j = p.joy; let mx = on('KeyD', 'ArrowRight') - on('KeyA', 'ArrowLeft'), mz = on('KeyW', 'ArrowUp') - on('KeyS', 'ArrowDown'); if (j) { mx = j.x; mz = j.z; }
    const f = p.forward(), d = Math.hypot(mx, mz) || 1, X = (f.x * mz - f.z * mx) / d, Z = (f.z * mz + f.x * mx) / d, C = this.court, g = sgn(this.side), lx = f.x * C.bz - f.z * C.bx, lz = f.x * C.bx + f.z * C.bz; return { f: -g * (X * C.bx + Z * C.bz), l: X * C.bz - Z * C.bx, look: -g * lz > 0.35 ? lx / Math.abs(lz) : 0 };
  }
  /** E, the left mouse button or the touch button. Returns true while a game is on: nothing else may use the key then. */
  use() {
    if (!this.on) return false; const m = this.m, av = this.c.avatar(); if (!this.c.player.enabled) return true;
    if (m.phase === 'serve' && m.srv === this.side) { if (m.t > 0.35) { const w = this.intent(), h = m.serve(w.f > 0.45 ? 'short' : w.f < -0.45 ? 'long' : 'mid', -m.from * 1.3 + w.l * 1, slip(0.9, 1, Math.random)); if (h) { av.shoot(true); this.sent(h); } } return true; }
    if (m.phase === 'fly' && this.cool <= 0) { this.swing = 0.2; this.cool = 0.4; this.best = 9; av.shoot(true); this.c.audio()?.tone(520, 0.09, { vol: 0.03, type: 'sine', slide: 0.5 }); } return true;
  }
  get pos() { const p = this.c.player.pos, [x, z] = this.toCourt(p.x, p.z); return { x, z, y: Math.max(0, p.y - this.court.y) }; }
  /** The shuttle can be hit now. */
  get near() { return this.on && (this.m.phase === 'serve' ? this.m.srv === this.side : this.m.can(this.side) && reach(this.pos, this.m.p) < REACH); }
  get act() { return this.m.phase === 'serve' ? 'Phát cầu' : 'Đánh'; }
  /** The line under the crosshair: only when E does something. */
  prompt() {
    if (!this.on || !this.c.player.enabled) return ''; const m = this.m; if (!this.near) return ''; return m.phase === 'serve' ? (isTouch ? 'Phát cầu  ·  đẩy cần lên phát ngắn, kéo xuống phát dài' : 'Phát cầu  ·  giữ W phát ngắn, giữ S phát dài, A D chọn góc') : 'ĐÁNH!';
  }

  // ---- what happens
  sent(h) { if (!this.bot) this.tell('hit', h); this.struck(this.side, h.s); }
  struck(side, kind) {
    const a = this.c.audio(), hard = kind === 'smash'; a?.tone(hard ? 1500 : 1050, 0.05, { vol: hard ? 0.16 : 0.1, type: 'triangle', slide: 0.6 }); a?.tone(hard ? 260 : 330, 0.07, { vol: hard ? 0.12 : 0.06, slide: 0.5 }); this.down = 0;
    if (side !== this.side) this.foe.avatar.shoot?.(true); this.spot = trace(this.m.p, this.m.v); if (NAMES[kind]) this.say((side === this.side ? 'Bạn: ' : this.foe.name + ': ') + NAMES[kind]); else this.say(side === this.side ? 'Bạn phát cầu' : `${this.foe.name} phát cầu`);
  }
  /** The judge counts the point and tells the other one. */
  award() { const M = this.m, r = M.verdict(); M.point(r.w, r.why); if (!this.bot) this.tell('pt', { s: [...M.score], w: r.w, why: r.why }); this.counted(); }
  counted() { const M = this.m, mine = M.gain === this.side, a = this.c.audio(); this.score(); this.say(`${WHY[M.why] || ''} · ${mine ? 'điểm cho bạn' : 'điểm cho ' + this.foe.name}`); if (M.phase === 'over') a?.whistle(); else if (mine) a?.correct(); else a?.wrong(); }
  score() { const m = this.m, wait = this.mode === 'wait'; this.n0.textContent = this.c.name(); this.n1.textContent = wait ? '…' : this.foe.name; this.sc.textContent = wait ? '–' : `${m.score[this.side]} : ${m.score[1 - this.side]}`; this.n0.classList.toggle('srv', !wait && m.srv === this.side); this.n1.classList.toggle('srv', !wait && m.srv !== this.side); }

  /** Every frame, right after player.update(). */
  update(dt) {
    if (!this.mode) return; const { player: p } = this.c, now = performance.now(), C = this.court;
    if (this.mode === 'wait') { if (Math.hypot(p.pos.x - C.x, p.pos.z - C.z) > 32 || Math.abs(p.pos.y - C.y) > 4) this.stop('🏸 Bạn đã ra khỏi nhà thi đấu nên thôi chờ.'); return; }
    let [x, z] = this.toCourt(p.pos.x, p.pos.z); const m = this.m, s = this.side, g = sgn(s); if (Math.hypot(x, z) > 14 || Math.abs(p.pos.y - C.y) > 3 || p.bike || p.ride || p.seat >= 0) { this.stop('🏸 Bạn đã rời sân nên trận đấu dừng lại.'); return; }
    if (!this.bot) { if ((this.ping -= dt) <= 0) { this.ping = 2; this.tell('on'); } if (now - this.heard > 12000) { this.stop(`🏸 Mất liên lạc với ${this.c.esc(this.foe.name)}, trận đấu dừng lại.`); return; } }
    p.ground = false; p.walkBoost = 4.4 / (p.keys.has('ShiftLeft') || p.keys.has('ShiftRight') ? 4.3 : 2.3);      // on the court everybody runs
    const still = !!this.bot && !p.enabled && m.phase !== 'over';      // a window is open: the computer waits
    // own place: walks to the next serve by himself, the server stands still, nobody gets through the net
    const [sx, sz] = m.spot(s), goes = (m.phase === 'dead' && m.t > 0.5) || (m.phase === 'serve' && m.srv === s), x0 = x, z0 = z;
    if (goes) { [x, z] = this.at || [x, z]; const d = Math.hypot(sx - x, sz - z), q = d > 1e-3 ? Math.min(1, 5 * dt / d) : 1; p.moving = d > 0.02; x += (sx - x) * q; z += (sz - z) * q; p.vel.set(0, 0, 0); }
    else { const [a, b, c, d] = m.zone(s); x = clamp(x, a, b); z = g * clamp(z * g, c, d); }
    if (x !== x0 || z !== z0) { [p.pos.x, p.pos.z] = this.toWorld(x, z); if (!goes) { const [vx, vz] = [p.vel.x * C.bz - p.vel.z * C.bx, p.vel.x * C.bx + p.vel.z * C.bz], ax = x !== x0 ? 0 : vx, az = z !== z0 ? 0 : vz; p.vel.x = C.bz * ax + C.bx * az; p.vel.z = -C.bx * ax + C.bz * az; } p.updateCamera(); } this.at = [x, z];
    if (!still) this.play(dt); if (this.on) { this.show(dt); this.camera(); }
  }
  play(dt) {
    const m = this.m, s = this.side; this.cool -= dt;
    for (const e of m.step(dt)) { const a = this.c.audio(); if (e === 'net') { a?.tone(170, 0.1, { vol: 0.08, slide: 0.7 }); this.spot = null; } if (e === 'cord') { a?.tone(240, 0.06, { vol: 0.06 }); this.spot = trace(m.p, m.v); } if (e === 'land') { a?.tone(300, 0.04, { vol: 0.05, type: 'triangle' }); const mine = m.last !== s; if (!m.judge) { if (mine) this.tell('down', { r: m.total, n: m.n }); } else if (this.bot || mine || this.down === m.n || m.p[2] * sgn(m.last) >= 0) this.award(); } }
    if (m.phase === 'land' && m.judge && m.t > 1.2) this.award();      // (the other one may have hit it just in time: his message gets so long)
    if (this.swing > 0) {      // the stroke meets the shuttle where it is nearest to him during these 0.2 s
      this.swing -= dt; if (m.can(s)) { const me = this.pos, d = reach(me, m.p); if (d < REACH && (d < CLOSE || d > this.best || this.swing <= 0.02)) { const w = this.intent(), kind = stroke(w.f, m.p[1]), q = clean(d), deep = KINDS[kind].deep, h = m.hit(s, kind, clamp(m.p[0] + w.look * (Math.abs(m.p[2]) + deep), -1.7, 1.7) + w.l * 1.9, slip(q, 1, Math.random), deep, 25 + 7 * q); this.swing = 0; if (h) this.sent(h); } else this.best = Math.min(this.best, d); }
    }
    if (this.bot) { const h = this.bot.update(dt, m, this.pos); if (h) this.struck(1 - s, h.s); }
    if (m.phase === 'dead' && m.t > 2.4) { m.next(); this.swing = 0; this.spot = null; this.score(); this.say(m.srv === s ? 'Bạn phát cầu' : `${this.foe.name} phát cầu`); }
    if (m.phase === 'over' && m.t > 1.3) { if (!this.ended) { this.ended = true; this.result(); } else if (document.getElementById('bdModal')?.classList.contains('hidden')) this.stop(); }      // (closed with Esc)
  }
  /** The picture: shuttle, ring, figure of the computer, rackets. */
  show(dt, jump = false) {
    const m = this.m, C = this.court, { bird, ring, view } = this.gear, p = this.c.player, V = (x, y, z, o) => { const [X, Z] = this.toWorld(x, z); return o.set(X, C.y + y, Z); };
    if (this.bot) { const b = this.bot, [X, Z] = this.toWorld(b.x, b.z), g = sgn(b.side), av = this.foe.avatar; av.setState(X, C.y, Z, Math.atan2(g * C.bx, g * C.bz), -1, [], 0); if (jump) av.root.position.copy(av.target); av.updateRemote(dt || 1e-3); }
    bird.visible = m.phase !== 'over'; if (m.phase === 'serve') { const [x, y, z] = m.hand(m.srv); V(x, y - 0.08, z, bird.position); bird.rotation.set(-1.2, 0, 0); }
    else { V(m.p[0], Math.max(0.05, m.p[1]), m.p[2], bird.position); if (m.air && Math.hypot(...m.v) > 0.3) { const [X, Z] = this.toWorld(m.p[0] - m.v[0], m.p[2] - m.v[2]); bird.lookAt(X, bird.position.y - m.v[1], Z); } }      // (lookAt turns +z there: the feathers point back)
    const hot = m.phase === 'fly' && this.spot; ring.visible = !!hot; if (hot) { V(this.spot.x, 0.045, this.spot.z, ring.position); const to = m.last !== this.side, k = this.near; ring.material.color.setHex(k ? 0x36e07a : to ? 0xffd23f : 0xbfd4ff); ring.material.opacity = to ? 0.95 : 0.45; ring.scale.setScalar(k ? 1.25 : 1); }
    for (const [av, r] of this.rackets) { const k = clamp(av.shootT / 0.45, 0, 1); r.rotation.x = Math.PI + 0.9 * (1 - Math.sin(k * Math.PI)); }
    const cam = p.camera; view.visible = !p.thirdPerson; if (view.visible) { const k = clamp(this.c.avatar().shootT / 0.45, 0, 1), w = Math.sin(k * Math.PI); view.quaternion.copy(cam.quaternion).multiply(_q.setFromEuler(_e.set(-0.35 - w * 1.1, 0, -0.25 + w * 0.3))); view.position.set(0.3, -0.34 + w * 0.12, -0.6).applyQuaternion(cam.quaternion).add(cam.position); }
  }
  /** Seen from behind: a little further away and higher, so that one sees both halves and the shuttle in the air. */
  camera() { const p = this.c.player, c = p.camera; if (!p.thirdPerson) return; const { x, y, z } = c.position, B0 = Math.sin(p.yaw), B1 = Math.cos(p.yaw); for (let i = 1; i <= 8; i++) { const X = x + B0 * 0.2 * i, Z = z + B1 * 0.2 * i, Y = y + 0.0625 * i; if (this.c.world.coll.pointBlocked(X, Y, Z, 0.2)) break; c.position.set(X, Y, Z); } }
}
const _q = new THREE.Quaternion(), _e = new THREE.Euler();
