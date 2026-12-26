// Vehicles at the crossroads by the hospital: cars, taxis, scooters and a bus that drive along the streets of plan.js, wait at the red lights of lights.js, let each other pass
// and turn right through the lane of its own. How they look: traffic.js / carlod.js. Every player sees his own vehicles; the lights are the same for everybody.
//
// Sim is the driving alone (no pictures: it also runs in node for tests). Everybody follows a fixed path and only decides how fast. Nobody ever touches anybody, because
//   – in one lane everyone keeps behind the one in front;
//   – where two paths cross or join, the one who set out from the stop line first (ticket) goes first, the other one waits before the spot. As tickets are numbered in order, nobody can wait for each other in a circle.
import * as THREE from 'three';
import { LINES, SLIP, STOPS, ASPHALT, MEDIANS, BARRIER, BARRIER2, STRIP, GARDEN } from './plan.js';
import { state, toWorld, toPlan } from './lights.js';
import { Fleet } from '../carlod.js';
import { careful, extent } from '../heed.js';
import { overlap } from '../bodies.js';
import { makeCar, makeBus, makeMoto, carKind, taxiKind, busKind, motoKind, GLASS, CAR_COLORS, MOTO_COLORS, SHIRTS } from '../traffic.js';

// ------------------------------------------------------------------ lanes
const line = (i) => LINES[i][3], rep = (x, n) => Array(n).fill(x);
/** A line moved to the right of its direction, by a different distance (metres) at every point. */
const shift = (p, o) => p.map(([u, v], i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [u - (b[1] - a[1]) / l * o[i], v + (b[0] - a[0]) / l * o[i]]; });
// The streets go on beyond the plan: the first / last points are those of the map (region data), so that nobody appears or vanishes close to the crossroads.
const S_IN = [[-0.6, 262], [-0.6, 240], [-0.6, 200], ...line(1)], S_OUT = [...line(0), [-10.8, 201], [-10.8, 221], [-10.8, 262]];
const NE_IN = [[203.5, -194], [195.5, -185.5], [185.5, -174.5], [174.5, -165.5], [157.5, -151.5], ...line(6)], NE_OUT = [...line(5), [189.6, -163.2], [194.6, -167.2], [205.6, -178.9]];
const SW_IN = [[-196, 148.3], [-162, 122], ...line(4)], SW_OUT = [...line(3), [-155, 101], [-196, 133.3]];
const NW_IN = [[-149, -196], [-119, -148], [-104, -129], [-92, -110], [-83, -101], ...line(7)], NW_OUT = [...NW_IN].reverse();
/** Two lanes each way: L (nearer to the middle) for cars and for everybody who turns left, R for scooters. The painted lines of ground.js lie between them. */
const LANE = {
  S: { L: shift(S_IN, [-1.9, -1.9, -1.9, -1.9, -1.9, -1.9, -1.9, -1.9, -2.2, -2.4]), R: shift(S_IN, [2, 2, 2, 2, 2, 2, 1.9, 1.7, 1.1, 0.8]) },
  NE: { L: shift(NE_IN, [...rep(-1.3, 5), -1.7, ...rep(-1.85, 6)]), R: shift(NE_IN, [...rep(1.7, 5), ...rep(1.6, 7)]) },
  SW: { L: shift(SW_IN, [-1.5, -1.5, ...rep(-2.1, 7)]), R: shift(SW_IN, [2, 2, ...rep(2.1, 7)]) },
  NW: { L: shift(NW_IN, rep(1.9, 8)), R: shift(NW_IN, rep(4.7, 8)) },
};
const OUT = {
  S: { L: shift(S_OUT, [-2.8, -2.6, -2.3, -2, -1.9, -1.9, -1.9, -1.9, -1.9, -1.9]), R: shift(S_OUT, [0.4, 0.8, 1.4, 1.8, 2, 2, 2, 2, 2, 2]) },
  NE: { L: shift(NE_OUT, [-3, -3, -3, -3, -3, -2.8, -2.6, -2.7, -2.7, -2.7]), R: shift(NE_OUT, [0, 0, 0, 0, 0, -0.3, -0.5, -0.6, -0.6, -0.6]) },
  SW: { L: shift(SW_OUT, [...rep(-2, 7), -1.2, -1.3]), R: shift(SW_OUT, [...rep(2.2, 7), 2, 2]) },
  NW: { L: shift(NW_OUT, rep(1.9, 8)), R: shift(NW_OUT, rep(4.7, 8)) },
};
/** Ways over the crossroads: [from, to, lane, who (c car, b bus, m scooter), how often, points of the lane left out at its end, points in the middle, points left out at the start of the way on]. */
const WAYS = [
  ['S', 'NW', 'L', 'cb', 3, 0, [[-7.9, 20], [-9.9, 0], [-11.4, -14]], 0], ['S', 'NW', 'R', 'm', 4, 0, [[-4.9, 20], [-6.8, 0], [-8.4, -14]], 0], ['S', 'SW', 'L', 'cm', 2, 0, [[-7.2, 24], [-10.5, 13], [-18, 7], [-26, 6.3]], 0],
  ['NW', 'S', 'L', 'cb', 3, 0, [[-14.5, -14], [-13.2, 0], [-11.6, 20]], 0], ['NW', 'S', 'R', 'm', 4, 0, [[-17, -14], [-16.2, 0], [-14.9, 20]], 0], ['NW', 'NE', 'L', 'cm', 2, 1, [[-19, -28.2], [-14, -21.5], [-8.5, -17.3], [-1, -16.2], [6.5, -18]], 0],
  ['NW', 'SW', 'L', 'c', 1, 1, [[-18.6, -27.5], [-14.8, -20.5], [-14.6, -13], [-18.5, -7], [-26, -0.6]], 0], ['NW', 'SW', 'R', 'm', 2, 1, [[-20.3, -25.6], [-17, -19.8], [-16.7, -14.2], [-19.6, -10], [-27, -3.9]], 0],
  ['NE', 'SW', 'L', 'cb', 3, 0, [[-5.5, -18.5], [-18.1, -7.3]], 0], ['NE', 'SW', 'R', 'm', 4, 0, [[-7.5, -21.5], [-20, -10.8]], 0], ['NE', 'S', 'L', 'cm', 2, 0, [[-1, -22.5], [-7.4, -12.5], [-10.2, 0], [-11, 18]], 0],
  ['NE', 'NW', 'R', 'm', 2, 0, [[0.5, -29.6], [-5, -28.4], [-10.4, -30.4]], 1], ['NE', 'NW', 'L', 'c', 1, 0, [[0, -25.3], [-6.5, -24], [-12, -26.5], [-17.5, -32]], 1],
  ['SW', 'NE', 'L', 'cb', 3, 0, [[-32.8, 17.6], [-18.9, 4.5], [-3, -8.8]], 0], ['SW', 'NE', 'R', 'm', 4, 0, [[-30.9, 20], [-17.2, 6.7], [-2, -5.5]], 0], ['SW', 'S', 'L', 'c', 1, 1, [[-49.4, 32.1], [-40.8, 26.9], [-32, 26.8], [-25, 30.1], [-19.5, 35.5], [-15.8, 42.5], [-12.6, 52]], 1],
  ['SW', 'S', 'R', 'm', 2, 1, [[-47.3, 34.8], [-39, 29.2], [-32, 28.8], [-25.8, 32.2], [-21, 37.6], [-17.6, 44], [-15, 53]], 1], ['SW', 'NW', 'L', 'cm', 2, 0, [[-37, 20.4], [-26, 7.6], [-17.4, -4], [-12.6, -14.5], [-12.4, -23.5], [-15.8, -30.4]], 1],
  ['S', 'NE', 'slip', 'cm', 4],      // to the right through the lane behind the concrete blocks: no light
];
const STEP = 0.5, HW = { c: 0.92, b: 1.25, m: 0.4 };
/** Path through points: smooth, a place every STEP metres (world coordinates), with the speed at which it can be driven. */
function path(pts) {
  const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], 0, p[1])), false, 'centripetal'), n = pts.length - 1, q = []; for (let i = 0; i < n; i++) { const k = Math.max(4, Math.ceil(Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]) * 3)); for (let j = 0; j < k; j++) q.push(c.getPoint((i + j / k) / n)); } q.push(c.getPoint(1));
  const u = [], v = []; let s = 0, next = 0; for (let i = 1; i < q.length; i++) { const a = q[i - 1], b = q[i], l = a.distanceTo(b); for (; next <= s + l; next += STEP) { const t = (next - s) / l; u.push(a.x + (b.x - a.x) * t); v.push(a.z + (b.z - a.z) * t); } s += l; }
  const N = u.length, x = new Float64Array(N), z = new Float64Array(N), max = new Float32Array(N); for (let i = 0; i < N; i++) [x[i], z[i]] = toWorld(u[i], v[i]);
  for (let i = 0; i < N; i++) { const a = Math.max(0, i - 5), b = Math.min(N - 1, i + 5), m = (a + b) >> 1, w = Math.atan2(v[b] - v[m], u[b] - u[m]) - Math.atan2(v[m] - v[a], u[m] - u[a]), k = Math.abs(Math.atan2(Math.sin(w), Math.cos(w))) / ((b - a) / 2 * STEP); max[i] = Math.sqrt(2.1 / Math.max(k, 1e-4)); }
  for (let i = N - 2; i >= 0; i--) max[i] = Math.min(max[i], Math.sqrt(max[i + 1] ** 2 + 2 * 1.3 * STEP));      // brake in time for the bend
  return { u, v, x, z, max, n: N, L: (N - 1) * STEP };
}
/** Where a path crosses the stop line from a to b (metres from its start). */
function stopAt(p, [a, b]) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), e = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; for (let i = 1; i < p.n; i++) { const f = (j) => -(p.u[j] - a[0]) * e[1] + (p.v[j] - a[1]) * e[0], d0 = f(i - 1), d1 = f(i), s = (p.u[i] - a[0]) * e[0] + (p.v[i] - a[1]) * e[1]; if (d0 * d1 <= 0 && d0 !== d1 && s > -2 && s < l + 2) return (i - 1 + d0 / (d0 - d1)) * STEP; } return 0;
}
function routes() {
  const R = WAYS.map(([from, to, lane, who, often, cut, mid, skip]) => {
    let pts; if (lane === 'slip') { const o = LANE.S.R, n = NE_OUT.length; pts = [...o.slice(0, 4), [1.7, 150], [2.6, 134], [3.7, 118], [3.4, 98], [2.3, 76], ...SLIP.slice(0, 11), [62.2, -51.4], [73, -62.6], ...shift(NE_OUT, rep(3.4, n)).slice(5, 7), ...shift(NE_OUT, rep(2.4, n)).slice(7)]; }
    else pts = [...LANE[from][lane].slice(0, cut ? -cut : undefined), ...mid, ...OUT[to][lane].slice(skip)];
    const p = path(pts), gate = lane === 'slip' ? null : stopAt(p, STOPS[from]) - 0.45; return { ...p, id: from + '-' + to + '-' + lane, from, to, lane, who, often, gate, hw: Math.max(...[...who].map(k => HW[k])), meets: [] };
  });
  // where two paths touch: 'head' = they start as one lane, 'tail' = they end as one lane, 'cross' = the rest
  for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) {
    const A = R[i], B = R[j], near = A.hw + B.hw + 0.4, all = A.gate === null || B.gate === null, a0 = all ? 0 : Math.floor(A.gate - 14), b0 = all ? 0 : Math.floor(B.gate - 14), na = all ? Math.floor(A.L) : 118, nb = all ? Math.floor(B.L) : 118;
    const same = A.from === B.from && Math.hypot(A.x[0] - B.x[0], A.z[0] - B.z[0]) < 0.1, end = Math.hypot(A.x[A.n - 1] - B.x[B.n - 1], A.z[A.n - 1] - B.z[B.n - 1]) < 0.6, hit = new Uint8Array(na * nb), P = (r, s) => Math.min(r.n - 1, Math.round(s / STEP));
    for (let a = 0; a < na; a++) { const k = P(A, a0 + a), x = A.x[k], z = A.z[k]; for (let b = 0; b < nb;) { const q = P(B, b0 + b), d = Math.hypot(B.x[q] - x, B.z[q] - z) - near; if (d < 0) hit[a * nb + b] = 1; b += Math.max(1, Math.floor(d)); } }      // (as far away as it is, so far one can jump ahead)
    for (let h = 0; h < hit.length; h++) if (hit[h] === 1) {
      const m = { a: [1e9, -1e9], b: [1e9, -1e9], kind: 'cross' }, todo = [h]; hit[h] = 2;
      while (todo.length) { const c = todo.pop(), a = Math.floor(c / nb), b = c % nb, sa = a0 + a, sb = b0 + b; m.a = [Math.min(m.a[0], sa), Math.max(m.a[1], sa)]; m.b = [Math.min(m.b[0], sb), Math.max(m.b[1], sb)]; if (same && Math.abs(sa - sb) < 1.5 && sa < (A.gate ?? 30)) m.kind = 'head'; else if (end && Math.abs((A.L - sa) - (B.L - sb)) < 1.5 && (a === na - 1 || b === nb - 1)) m.kind = 'tail'; for (let da = -1; da <= 1; da++) for (let db = -1; db <= 1; db++) { const p = a + da, q = b + db; if (p >= 0 && q >= 0 && p < na && q < nb && hit[p * nb + q] === 1) { hit[p * nb + q] = 2; todo.push(p * nb + q); } } }
      if (m.kind === 'tail') m.a[1] = m.b[1] = 1e9; A.meets.push({ kind: m.kind, other: B, a: m.a, b: m.b }); B.meets.push({ kind: m.kind, other: A, a: m.b, b: m.a });
    }
  }
  for (const r of R) r.with = new Map(R.map(q => [q, r.meets.filter(m => m.other === q)])); return R;
}

// ---- where can one drive beside the lane?
const within = (P, u, v) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > v) !== (P[j][1] > v) && u < (P[j][0] - P[i][0]) * (v - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
const close = (L, u, v, d) => { for (let i = 1; i < L.length; i++) { const [a, b] = L[i - 1], x = L[i][0] - a, y = L[i][1] - b, t = Math.max(0, Math.min(1, ((u - a) * x + (v - b) * y) / (x * x + y * y))); if (Math.hypot(u - a - x * t, v - b - y * t) < d) return true; } return false; };
/** Is this spot of the plan asphalt without a strip, a block or a kerb? null: beyond the plan, nobody knows. */
const open = (u, v) => ((v > STRIP.parts[0][0] - 0.5 && Math.abs(u - STRIP.u) < STRIP.half + 0.35) || within(GARDEN, u, v) || close(BARRIER, u, v, 0.55) || close(BARRIER2, u, v, 0.55) || MEDIANS.some(([l, w]) => close(l, u, v, w / 2 + 0.3)) ? false : within(ASPHALT, u, v) ? true : null);

// ------------------------------------------------------------------ driving
/** cap: usual speed (m/s), a: how fast it gathers speed, gap: distance kept when standing, T: seconds behind the one in front. */
const DRIVE = { c: { cap: 10.5, a: 1.7, gap: 1.5, T: 1.1 }, b: { cap: 8.5, a: 1, gap: 2, T: 1.4 }, m: { cap: 9.5, a: 2.1, gap: 0.8, T: 0.8 } }, BRAKE = 2.2, FREE = Infinity, BEFORE = 0.9, SEE = 140, MID = (([x, z]) => ({ x, z }))(toWorld(-12, 0));
let ROUTES = null;

export class Sim {
  /** list: [{ who: 'c' | 'b' | 'm', len }, …]; every one of them gets s (middle, metres along its path), v, route, x, z, yaw. */
  constructor(list, rnd = Math.random) { this.routes = ROUTES ||= routes(); this.list = list; this.rnd = rnd; this.no = 0; this.reset(); }
  reset() { this.list.forEach((v, i) => { this.park(v); v.wait = i * 0.7 + this.rnd() * 3; }); }
  /** Off the road until it comes back somewhere else. */
  park(v) { v.route = null; v.s = v.v = v.acc = v.ds = 0; v.ticket = FREE; v.first = new Set(); v.stay = false; v.stuck = v.idle = v.bold = v.still = 0; v.goal = v.out = v.touch = null; v.crash = v.back = v.tight = v.touchT = 0; v.past = ''; v.lost = false; v.wild = undefined; v.x = 1e10; v.z = 0; v.wait = 1 + this.rnd() * 5; }
  /** Comes onto the road on one of the arms: as near to the crossroads as possible (so that there is something to see), but at least SEE metres from the player p. */
  enter(v, p) {
    const open = this.routes.filter(r => {
      if (!r.who.includes(v.who)) return false; const far = (s) => { const i = Math.round(s / STEP); return Math.hypot(r.x[i] - p.x, r.z[i] - p.z); }, low = Math.ceil(v.len / 2); let s = (r.gate ?? 205) - 70; while (s > low && far(s) < SEE) s -= 6; s = Math.max(low, s); if (far(s) < 90) return false;
      let n = 0; for (const o of this.list) if (o.route?.from === r.from && (o.route.lane === 'L') === (r.lane === 'L')) { const d = o.s - s; if (d < (o.len + v.len) / 2 + 12 && d > -(o.len + v.len) / 2 - 22) return false; if (o.ticket === FREE && o.route.gate) n++; }
      r.at = s; r.now = r.often / (1 + n * 2) ** 2; return n < 5;      // where few are waiting, more come
    });
    if (!open.length) { v.wait = 1; return; } let k = this.rnd() * open.reduce((a, r) => a + r.now, 0); const r = open.find(q => (k -= q.now) <= 0) || open[0]; v.route = r; v.s = r.at; const D = DRIVE[v.who]; v.pace = 0.9 + this.rnd() * 0.2; v.v = Math.min(r.max[Math.floor(v.s / STEP)], D.cap * v.pace) * 0.9; v.acc = 0; v.off = v.who === 'm' ? (this.rnd() - 0.5) * 0.4 : (this.rnd() - 0.5) * 0.14; v.base = v.off; this.pose(v);
  }
  /** Out of sight on the other side? */
  gone(v, p) { const r = v.route, f = v.s + v.len / 2; return f >= r.L || (f > (r.gate ?? 205) + 100 && Math.hypot(v.x - p.x, v.z - p.z) > SEE); }
  /** The two axles stand on the path; the body lies between them. */
  pose(v) {
    const r = v.route, e = v.len * 0.31, at = (s) => { const f = Math.max(0, Math.min(r.n - 1.001, s / STEP)), i = Math.floor(f), t = f - i; return [r.x[i] + (r.x[i + 1] - r.x[i]) * t, r.z[i] + (r.z[i + 1] - r.z[i]) * t]; }, a = at(v.s + e), b = at(v.s - e), l = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1;
    v.fx = (a[0] - b[0]) / l; v.fz = (a[1] - b[1]) / l; v.x = (a[0] + b[0]) / 2 - v.fz * v.off; v.z = (a[1] + b[1]) / 2 + v.fx * v.off; v.yaw = Math.atan2(-v.fx, -v.fz);
  }
  /** p: the player { x, z, vx, vz } or null, or a list of everything in the way (bodies of crash.js); eye: where he is when nobody has to stop for him (default: the middle of the crossroads). */
  step(dt, t, p = null, eye = p || MID) {
    if (!(dt > 0)) return;
    for (const v of this.list) { v.ds = 0; if (!v.route) { if ((v.wait -= dt) <= 0) this.enter(v, eye); continue; } this.drive(v, dt, t, p); const far = Math.hypot(v.x - eye.x, v.z - eye.z); if (this.gone(v, eye) || (v.lost && (far > 35 || v.still > (far > 25 ? 60 : far > 12 ? 80 : 120)))) this.park(v); else this.pose(v); }
  }
  /** v as a body of bodies.js, ds metres further on its path and at `off`. */
  box(v, ds = 0, off = v.off) { const q = { route: v.route, s: v.s + ds, len: v.len, off }; if (ds || off !== v.off) this.pose(q); else { q.x = v.x; q.z = v.z; q.fx = v.fx; q.fz = v.fz; } q.hl = v.len / 2; q.hw = HW[v.who]; return q; }
  /** Whom would v drive into (or deeper into than it stands already)? What stands there, somebody of the list, or null. */
  bumps(v, ds, off, obs) { let A = null; for (const o of obs) if (o.hl > 0.5 && Math.abs(o.x - v.x) < 13 && Math.abs(o.z - v.z) < 13 && (!o.key || careful(v, o))) { A ||= [this.box(v, ds, off), this.box(v)]; const q = overlap(A[0], o); if (q && q.depth > (overlap(A[1], o)?.depth || 0) + 1e-6) return o; }
    for (const o of this.list) { if (o === v || !o.route || Math.abs(o.x - v.x) > 13 || Math.abs(o.z - v.z) > 13) continue; A ||= [this.box(v, ds, off), this.box(v)]; const B = this.box(o), q = overlap(A[0], B); if (q && q.depth > (overlap(A[1], B)?.depth || 0) + 1e-6) return o; } return null; }
  /** A way round the obstacle b for v: how far to the left of its lane (−: to the right), or null. Only where there is asphalt, where nothing else stands, and where nobody comes along before v is back in its lane. */
  way(v, b, obs) {
    const h = HW[v.who], r = v.route, now = v.base - v.off, e = extent(b, v.x, v.z, v.fx, v.fz), D = Math.max(4, e.a1 + v.len / 2 + 2.5), end = Math.min(r.n - 2, Math.ceil((v.s + D + 3) / STEP)), T = (D + 6) / 3.2 + 1.5;
    for (let j = 0; j < 23; j++) {
      const m = (j % 2 ? -0.4 : 0.4) * Math.ceil(j / 2); if (Math.abs(m - now) < 0.05) continue; const spots = []; let ok = true; for (let i = Math.max(1, Math.floor((v.s - v.len / 2) / STEP)); ok && i <= end; i += 2) {
        const dx = r.x[i + 1] - r.x[i - 1], dz = r.z[i + 1] - r.z[i - 1], l = Math.hypot(dx, dz) || 1, fx = dx / l, fz = dz / l, o = v.base - m, X = r.x[i] - fz * o, Z = r.z[i] + fx * o; spots.push({ x: X, z: Z, fx, fz }); if (m) { const known = open(r.u[i], r.v[i]); if ([-h - 0.1, h + 0.1].some(s => { const q = open(...toPlan(X - fz * s, Z + fx * s)); return known ? !q : q === false; })) ok = false; }
      }
      const hit = (x, z, w) => spots.some(q => { const a = (x - q.x) * q.fx + (z - q.z) * q.fz, s = (z - q.z) * q.fx - (x - q.x) * q.fz; return Math.abs(a) < 0.6 && Math.abs(s) < w; });
      if (!ok || obs.some(o => o.hl > 0.5 && Math.hypot(o.x - v.x, o.z - v.z) < D + 8 && [-1, -0.5, 0, 0.5, 1].some(k => hit(o.x + o.fx * (o.hl - o.hw) * k, o.z + o.fz * (o.hl - o.hw) * k, h + o.hw + 0.25 + (v.tight || 0))))) continue;
      const busy = this.list.some(o => { if (o === v || !o.route || Math.hypot(o.x - v.x, o.z - v.z) > 90) return false; const back = (o.x - v.x) * v.fx + (o.z - v.z) * v.fz < -v.len / 2 - o.len / 2, q = o.route; if (back && (q === r || q.lane === r.lane) && q.from === r.from) return false; const f = o.s + o.len / 2, along = o.fx * v.fx + o.fz * v.fz > 0.6, go = o.v < 0.3 && o.still > 2 ? 1.5 : along ? o.v * 1.4 + 1.5 : Math.max(o.v, 4) * T * (v.stuck > 30 ? 0.2 : v.stuck > 14 ? 0.5 : 1), to = Math.min(q.n - 1, Math.ceil(Math.min(f + go, q.gate && f <= q.gate + 0.44 && o.ticket === FREE ? q.gate + 0.5 : 1e9) / STEP)); /* who drives the same way brakes behind v; who waits for the light stays there */ for (let i = Math.max(0, Math.floor((o.s - o.len / 2) / STEP)); i <= to; i += 2) if (hit(q.x[i], q.z[i], h + HW[o.who] + 0.35)) return true; return false; });
      if (!busy) { v.out = m ? { ...spots.at(-1), hl: v.len / 2, hw: h } : null; return m; }
    } return null;
  }
  drive(v, dt, t, p) {
    const obs = p ? Array.isArray(p) ? p : [p] : []; if (v.crash > 0) { v.crash -= dt; v.v = v.acc = 0; v.blocked = true; v.still += dt; for (const o of obs) if (o.key && Math.hypot(o.x - v.x, o.z - v.z) < 12) careful(v, o); return; }      // stands for a moment after a crash
    const D = DRIVE[v.who], r = v.route, front = v.s + v.len / 2, cap = Math.min(D.cap * v.pace, v.goal === null ? 99 : Math.abs(v.goal - v.off) > 0.15 ? 1.2 : 4, r.lane === 'slip' ? 8.5 : 99, r.max[Math.min(r.n - 1, Math.floor(Math.max(0, v.s) / STEP))]); let acc = D.a * (1 - (v.v / cap) ** 4), hard = FREE; acc = Math.max(acc, -3);
    /** Something in the way at `pos` that moves with speed w; gap: distance to keep, least: closer than that never. */
    const mind = (pos, w, gap, T, least) => { const d = Math.max(0.05, pos - front), want = gap + Math.max(0, v.v * T + v.v * (v.v - w) / (2 * Math.sqrt(D.a * BRAKE))); acc = Math.min(acc, D.a * (1 - (v.v / cap) ** 4 - (want / d) ** 2)); hard = Math.min(hard, pos - least); }, hold = (pos) => mind(Math.max(pos, front), 0, 0.25, 0.25, 0), follow = (o, pos) => mind(pos, o.v, D.gap, D.T, 0.45);
    // ---- the light
    if (r.gate && front <= r.gate + 0.44) {
      const c = state(r.from, t).c, d = r.gate - front, can = d >= v.v * v.v / 5.4 + 0.5 || v.v < 0.3;      // can: there is still room to stop; who has decided to stay, stays
      if (c === 'g') v.stay = false; else if (can) { v.ticket = FREE; v.stay = true; } const jam = v.ticket === FREE && this.list.some(o => o !== v && o.route && o.ticket !== FREE && o.still > 2 && r.with.get(o.route).length && o.s - o.len / 2 < o.route.gate + 75); if (v.ticket === FREE && !jam && (c === 'g' ? d < v.v * v.v / 4 + 2.5 : c === 'y' && !v.stay) && !this.list.some(o => o !== v && o.route?.from === r.from && o.route.gate && (o.route.lane === 'L') === (r.lane === 'L') && o.s > v.s && o.s + o.len / 2 <= o.route.gate && o.ticket === FREE)) v.ticket = ++this.no;
      if (v.ticket === FREE || c === 'r') hold(front <= r.gate ? r.gate : r.gate + 0.44);
    }
    // ---- the others
    for (const o of this.list) {
      const q = o.route; if (o === v || !q) continue; const of = o.s + o.len / 2, or = o.s - o.len / 2;
      if (q === r) { if (o.s > v.s) follow(o, or); continue; }
      const M = r.with.get(q); for (let i = 0; i < M.length; i++) {
        const { kind, a, b } = M[i], inA = front > a[0], inB = of > b[0], go = (ok) => { if (ok) v.first.add(o.ticket); else if (a[0] - BEFORE - front > v.v * v.v / 5) v.first.delete(o.ticket); return v.first.has(o.ticket); };      // go: time enough to be through before the other one, who has the right of way? Close to the spot nobody changes his mind
        if (kind === 'head') { if (o.s > v.s && or < b[1] + 1 && front - v.len < a[1] + 1) follow(o, or); continue; }
        if (kind === 'cross') {
          if (inA || or > b[1] || front < a[0] - 60) continue; if (!inB) { if (o.ticket >= v.ticket || (v.bold > 0 && o.v < 0.5 && this.clear(v, a[1] + v.len))) continue; const mine = (a[1] + v.len - front) / Math.max(v.v, 3.5) + 1.2, his = (b[0] - of) / Math.max(o.v, 6); if (go(mine < his && this.clear(v, a[1] + v.len))) continue; }
          hold(a[0] - BEFORE); continue;
        }
        const ev = r.L - v.s, eo = q.L - o.s;      // joining: how far each still has to go
        if (inA ? inB && eo < ev : inB || (o.ticket < v.ticket && !(v.bold > 0 && o.v < 0.5 && this.clear(v, a[0] + v.len + 3)) && !go(eo - ev > v.len / 2 + o.len / 2 + 4 + o.v * 2.4 && v.v > 2))) { const pos = r.L - eo - o.len / 2; if (inA || pos > a[0]) follow(o, pos); else hold(a[0] - BEFORE); }
      }
    }
    // ---- the player and what stands in the way
    v.blocked = false; let block = null, beside = false, stand = false; const aside = Math.abs(v.off - v.base) > 0.25; for (const o of this.list) {      // whoever drives round something, and the place where he comes back into his lane
      if (o === v || !o.route || (!aside && o.goal === null) || Math.abs(o.x - v.x) > 45 || Math.abs(o.z - v.z) > 45 || (o.route.from === r.from && o.s < v.s && o.s < (r.gate ?? 30))) continue; const w = Math.max(0, o.fx * v.fx + o.fz * v.fz) * o.v; let s = this.ahead(v, this.box(o)); if (s !== null) mind(Math.max(front, s - HW[o.who] - 0.2), w, 1.5, 0.7, 0.05); if (aside || !o.out || o.goal === o.base || (o.fx * v.fx + o.fz * v.fz) > 0.3) continue; s = this.ahead(v, o.out); if (s !== null) mind(Math.max(front, s - 1), 0, 2, 0.7, 0.05);
    }
    for (const o of obs) {
      const d = Math.hypot(o.x - v.x, o.z - v.z), big = o.hl > 0.5, still = big && Math.hypot(o.vx || 0, o.vz || 0) < 0.5; if (still && d < 110) stand = true; if (d > 34 + v.len / 2 + (o.hl || 0)) continue; if (v.goal !== null && still) { const e = extent(o, v.x, v.z, v.fx, v.fz), g = v.base - v.off, h = HW[v.who] + 0.3; if (e.a1 > -v.len / 2 - 1.2 && e.a0 < v.len / 2 + 6 && e.l0 - g < h && e.l1 - g > -h) beside = true; }
      const s = this.ahead(v, o); if (s === null || (o.key && !careful(v, o))) continue; v.blocked = true; if (!block || s < block.s) block = { o, s }; const w = Math.max(0, (o.vx || 0) * v.fx + (o.vz || 0) * v.fz); mind(Math.max(front, s - Math.max(0.4, big ? o.hw + 0.1 : 0)), w, big ? (v.goal === null ? 2.8 : 0.3) : 1.2, 0.7, 0.05);
    }
    v.stuck = v.blocked && v.v < 0.4 ? v.stuck + dt : 0;
    v.lost = stand && v.still > 55;      // a parked vehicle has brought everything to a stop: step() takes this one off the road
    // round a parked vehicle, when there is room beside it
    if (v.touchT > 0) { if ((v.touchT -= dt) <= 0) v.touch = null; else { hard = Math.min(hard, front); block = { o: v.touch, s: 0 }; } }
    if ((v.goal === null || Math.abs(v.goal - v.off) < 0.15 || v.touch) && block && (v.stuck > 3 || v.touch) && block.o.hl > 0.5 && Math.hypot(block.o.vx || 0, block.o.vz || 0) < 0.5) { if ((v.ask = (v.ask || 0) - dt) <= 0) { v.ask = 0.4; const m = this.way(v, block.o, obs.filter(o => o.hl > 0.5 && Math.hypot(o.vx || 0, o.vz || 0) < 0.5)); if (m !== null) { v.goal = v.base - m; v.past = block.o.key; v.touch = null; v.touchT = 0; } } }
    if (v.goal !== null) { if (!beside && !block) v.goal = v.base; const to = v.off + Math.max(-1.1 * dt, Math.min(1.1 * dt, v.goal - v.off)); const q = this.bumps(v, 0, to, obs); if (!q) v.off = to; else if (obs.includes(q)) v.back = 0.8; if (v.goal === v.base && Math.abs(v.off - v.base) < 0.01) { v.off = v.base; v.goal = null; v.past = ''; } }
    // when the player has stood in the way, two of them can end up waiting for each other after all: who has stood in the middle of the crossroads for 6 s then goes, if the other one stands as well
    v.still = v.v < 0.1 ? v.still + dt : 0; v.idle = v.v < 0.05 && v.ticket !== FREE && !v.blocked ? v.idle + dt : 0; if (v.idle > 6) { v.idle = 0; v.bold = 4; } else v.bold = Math.max(0, v.bold - dt);
    acc = Math.max(-7.5, acc); v.acc = acc > v.acc ? Math.min(acc, v.acc + dt * 4) : acc; const was = v.v; v.v = Math.max(0, was + v.acc * dt); let ds = (was + v.v) / 2 * dt; if (front + ds > hard) { ds = Math.max(0, hard - front); v.v = Math.min(v.v, ds / dt); } const q = ds > 0 && this.bumps(v, ds, v.off, obs); if (q) { ds = 0; v.v = 0; if (obs.includes(q)) { v.back = 0.8; v.tight = 0.3; v.touch = q; v.touchT = 5; } }
    if (v.back > 0) { v.back -= dt; v.v = v.acc = 0; ds = -0.7 * dt; if (v.s - v.len / 2 < 1 || this.bumps(v, ds, v.off, obs)) ds = 0; } v.s += ds; v.ds = ds;      // its corner has touched what stands there: a little back, then on in a wider bend
  }
  /** Will v get as far as `to` without having to stop for somebody in front of it? */
  clear(v, to) { for (const o of this.list) { if (o === v || !o.route) continue; if (o.route === v.route && o.s > v.s && o.s - o.len / 2 < to + 2) return false; if (o.route !== v.route) for (const m of v.route.with.get(o.route)) { const f = o.s + o.len / 2, b = o.s - o.len / 2; if (m.kind === 'head' ? o.s > v.s && b < to + 2 && b < m.b[1] : m.a[0] < to && b < m.b[1] && (f > m.b[0] || (o.ticket < v.ticket && !(v.bold > 0 && o.v < 0.5))) && v.s + v.len / 2 <= m.a[0] && !(m.kind === 'tail' && v.route.L - (o.route.L - b) > to + 2)) { if (m.kind === 'cross' && f <= m.b[0] && (m.b[0] - f) / Math.max(o.v, 6) > (m.a[1] + v.len - v.s) / Math.max(v.v, 3.5) + 1.2) continue; return false; } } } return true; }
  /** How far along the path of v something stands in its way, or null. A vehicle (hl, hw: half length and width) is looked at in several spots from its front to its rear. */
  ahead(v, p) {
    if (p.hl > 0.5) { let s = null; const n = Math.ceil(p.hl * 2 / 0.9), e = p.hl - Math.min(p.hw, p.hl); for (let i = 0; i <= n; i++) { const k = e * (2 * i / n - 1), q = this.ahead(v, { x: p.x + p.fx * k, z: p.z + p.fz * k, r: p.hw + 0.2 }); if (q !== null && (s === null || q < s)) s = q; } return s; }
    const r = v.route, i0 = Math.max(0, Math.floor(v.s / STEP)), i1 = Math.min(r.n - 1, Math.ceil((v.s + v.len / 2 + 6 + v.v * v.v / 3.6) / STEP)), w = (HW[v.who] + (p.r || 0.55)) ** 2; let best = 1e9, at = 0; for (let i = i0; i <= i1; i++) { const dx = r.x[i] - v.fz * v.off - p.x, dz = r.z[i] + v.fx * v.off - p.z, d = dx * dx + dz * dz; if (d < best) { best = d; at = i; } } return best < w ? at * STEP : null;
  }
}

// ------------------------------------------------------------------ the vehicles in the picture
const ON = 300, OFF = 340;      // metres from the middle of the crossroads: they are there from … on, gone beyond …
export class JunctionTraffic {
  constructor(scene) {
    const list = [], add = (v, who) => list.push(Object.assign(v, { who })), pick = (l, i) => l[(i * 5 + 2) % l.length]; add(makeBus(), 'b');
    ['sedan', 'taxi', 'suv', 'sedan', 'taxi', 'suv'].forEach((k, i) => add(makeCar(k === 'taxi' ? [0xffffff, 0x2e7d32][i >> 2] : pick(CAR_COLORS, i), k), 'c')); for (let i = 0; i < 11; i++) add(makeMoto(pick(MOTO_COLORS, i), SHIRTS[(i * 3 + 1) % SHIRTS.length], pick(MOTO_COLORS, i + 3), i % 4 === 1), 'm');
    const all = { sedan: () => carKind('sedan'), suv: () => carKind('suv'), taxi: taxiKind, bus: busKind, motoB: () => motoKind(false, false), motoG: () => motoKind(true, false), motoB2: () => motoKind(false, true), motoG2: () => motoKind(true, true) }, kinds = {}; for (const v of list) kinds[v.kind] ||= all[v.kind]();
    this.vehicles = list; this.sim = new Sim(list); this.on = false; this.honkT = 4; this.root = new Fleet(kinds, list, GLASS); this.root.visible = false; scene.add(this.root);
  }
  /** Every frame. time: seconds of the wall clock (the lights hang on it); player: the local Player (its place decides whether there is any traffic at all); solid: does he stand on the ground here (not: flying, not yet in a room)? obs: everything in the way of the vehicles (crash.js). */
  update(dt, time, player, audio, solid = true, obs = null) {
    const pos = player?.pos; if (!pos) return; const d = Math.hypot(pos.x - MID.x, pos.z - MID.z), was = this.on; this.on = d < (was ? OFF : ON); this.root.visible = this.on; if (!this.on) return;
    const p = obs || (solid && !player.ride && pos.y < 1.5 ? { x: pos.x, z: pos.z, vx: player.vel?.x || 0, vz: player.vel?.z || 0 } : null), S = this.sim;
    if (!was) { S.reset(); for (let t = 75; t > 0; t -= 0.1) S.step(0.1, time - t, p, pos); }      // when somebody arrives, the street is already busy
    S.step(dt, time, p, pos); this.honkT -= dt;
    for (const v of S.list) { if (!v.route) continue; const a = v.ds / v.r; if (a) for (const w of v.wheels) w.rotation.x -= a; if (v.stuck > 1.5 && this.honkT <= 0 && audio?.honk) { audio.honk(v.who === 'm'); this.honkT = 12 + Math.random() * 10; } }
  }
}
export { HW, routes as makeRoutes };      // for tests
