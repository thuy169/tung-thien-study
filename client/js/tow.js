// The tow truck and the driver who brings a car: both really drive along the streets (roadnet.js). A run is a small record that is saved and sent to the others,
//   { k: 'tow' | 'bring', id, f: [x, z, yaw] where the vehicle stands, to: [x, z, yaw] where it goes (bring: the third number is how many metres before that it stops), t: when it began (Date.now()), h: milliseconds lost behind others },
// and everything else follows from it: pose(run, now) tells where truck and vehicle are, so nothing jumps when the page is loaded again and everybody sees the same.
import * as THREE from 'three';
import { Kit, Rig, SKIN, wheel, roundBox, tube, ball, lower } from './carlod.js';
import { route, lane, drive } from './roadnet.js';
import { shapeOf } from './bodies.js';
import { toWorld } from './nt/lights.js';
import { FUELB } from './nt/plan.js';
import { TOW, BRING } from './carcfg.js';

// ------------------------------------------------------------------ the garage: the yard behind the small canopy of the blue petrol station
const G = (a, b) => toWorld(FUELB.at[0] + FUELB.a[0] * a + FUELB.b[0] * b, FUELB.at[1] + FUELB.a[1] * a + FUELB.b[1] * b), yawOf = (p, q) => Math.atan2(-(q[0] - p[0]), -(q[1] - p[1]));
/** Places for towed vehicles in the yard, noses to the street: [x, z, yaw]. */
export const SLOTS = [-11.2, -14.2, -17.2, -20.2, -23].map(a => [...G(a, 11.1), yawOf(G(a, 11.1), G(a, 0))]);
export const GARAGE = { at: G(-14, 6), name: 'Gara cứu hộ Phố Tùng Thiện', r: 17, bench: G(-13.2, 3.4) };
const GATE = G(-9, -13.6), IN = [G(-9, -12), G(-9, -6), G(-9.6, 0), G(-10.4, 5.2), G(-12.6, 7.4), G(-16, 7.7), G(-22, 7.7)], OUT = [G(-22, 7.7), G(-24.2, 4), G(-24, -4), G(-20, -10.4), G(-17, -13.6)];
export const atGarage = (x, z) => Math.hypot(x - GARAGE.at[0], z - GARAGE.at[1]) < GARAGE.r;

// ------------------------------------------------------------------ where everything is
const fine = (P) => { const q = []; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let s = 0; s < l; s += 1) q.push([a[0] + (b[0] - a[0]) * s / l, a[1] + (b[1] - a[1]) * s / l]); } q.push(P.at(-1)); let R = q; for (let k = 0; k < 8; k++) R = R.map((p, i) => (i && i < R.length - 1 ? [(R[i - 1][0] + p[0] * 2 + R[i + 1][0]) / 4, (R[i - 1][1] + p[1] * 2 + R[i + 1][1]) / 4] : p)); return R; };
/** From a vehicle at p that looks along (dx, dz) onto the way R: straight on where that way leads ahead, otherwise round in a bow, as one turns on a street. */
function join(p, dx, dz, R) {
  const far = (q, x, z) => Math.hypot(q[0] - x, q[1] - z), m = Math.min(R.length - 1, 6), hx = R[m][0] - R[0][0], hz = R[m][1] - R[0][1], l = Math.hypot(hx, hz) || 1, c = (hx * dx + hz * dz) / l; let k = 0;
  if (c > 0.35) { while (k < R.length - 2 && (R[k][0] - p[0]) * dx + (R[k][1] - p[1]) * dz < 5) k++; return fine([p, [p[0] + dx * 1.5, p[1] + dz * 1.5], ...R.slice(k)]); }
  const g = R[Math.min(R.length - 1, 12)], s = (g[1] - p[1]) * dx - (g[0] - p[0]) * dz > 2.5 ? 1 : -1, at = (a, b) => [p[0] + dx * a - dz * b * s, p[1] + dz * a + dx * b * s], bow = c > -0.5 ? [at(2, 0), at(5, 1)] : [at(2.5, 0), at(6, 0.6), at(8.6, 3), at(8.4, 6.2), at(5.6, 8)], e = bow.at(-1);      // to the left, unless the way lies on the right
  let near = 0; for (let i = 1; i < Math.min(R.length, 40); i++) if (far(R[i], ...e) < far(R[near], ...e)) near = i; k = near; while (k < R.length - 1 && far(R[k], ...e) < 6 && k < near + 9) k++; return fine([p, ...bow, ...R.slice(k)]);
}
const TAIL = 3.15, spot = (p) => ({ x: p[0], z: p[1] }), plans = new Map(), mix = (a, b, t) => a + (b - a) * t, ease = (t) => t * t * (3 - 2 * t), turn = (a, b, t) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * t;
const keyOf = (r) => [r.k, r.id, ...r.f, ...r.to, r.t].join();
/** The whole journey of a run, worked out once; null when there is no way. */
export function planOf(r) {
  const key = keyOf(r); if (plans.has(key)) return plans.get(key); if (plans.size > 40) plans.delete(plans.keys().next().value); let p = null;
  if (r.k === 'bring') {      // to[2]: so many metres before the end, others stand there
    const w = route(spot(r.f), spot(r.to)); if (w) { const D = drive(join([r.f[0], r.f[1]], -Math.sin(r.f[2]), -Math.cos(r.f[2]), ((L) => L.slice(0, Math.max(2, L.length - (r.to[2] || 0))))(lane(w))), { v: BRING.speed }); p = { k: 'bring', D, T: D.T + 1.5, L: D.L }; }
  } else {
    const a = route(spot(GATE), spot(r.f)), b = route(spot(r.f), spot(GATE)); if (a && b) {
      const A = lane(a), P1 = A.slice(-Math.min(A.length, TOW.from)), D1 = drive(P1, { v: TOW.fast, v0: P1.length < A.length ? TOW.fast * 0.8 : 0 }), B = lane(b), z1 = P1.at(-1), z0 = P1.at(-4) || P1[0], zl = Math.hypot(z1[0] - z0[0], z1[1] - z0[1]) || 1, slotIn = [...IN.slice(0, 5), ...(() => { const s = SLOTS.findIndex(q => Math.hypot(q[0] - r.to[0], q[1] - r.to[1]) < 1), k = [-11.2, -14.2, -17.2, -20.2, -23][Math.max(0, s)]; return k > -13 ? [] : [G(Math.min(-13.6, k + 1), 7.6)]; })()];
      const way = join(z1, (z1[0] - z0[0]) / zl, (z1[1] - z0[1]) / zl, [...B, GATE, ...slotIn]), D2 = drive(way, { v: TOW.slow }), off = D1.L;
      const y1 = way.at(-1), y0 = way.at(-5) || way[0], yl = Math.hypot(y1[0] - y0[0], y1[1] - y0[1]) || 1, out = join(y1, (y1[0] - y0[0]) / yl, (y1[1] - y0[1]) / yl, fine([y1, ...OUT.filter(q => Math.hypot(q[0] - y1[0], q[1] - y1[1]) > 3)])), D3 = drive(out, { v: 7 }), whole = drive([...P1, ...way.slice(1), ...out.slice(1)], { v: TOW.slow });
      // the towed vehicle hangs on the hook and follows it as a trailer does: its yaw at every half metre
      const hook = (d) => { const k = whole.stand(d + off, 1.9); return [k.x + Math.sin(k.yaw) * TAIL, k.z + Math.cos(k.yaw) * TAIL, k.yaw]; }, arm = shapeOf(r.id).L * 0.8 + 0.35, H0 = hook(0), W = [H0[0] + Math.sin(H0[2]) * arm, H0[1] + Math.cos(H0[2]) * arm], yaws = []; for (let d = 0; d <= D2.L + 0.5; d += 0.5) { const h = hook(d), x = h[0] - W[0], z = h[1] - W[1], l = Math.hypot(x, z) || 1; W[0] = h[0] - x / l * arm; W[1] = h[1] - z / l * arm; yaws.push(Math.atan2(-x / l, -z / l)); }
      const t1 = D1.T, t2 = t1 + TOW.hook, t3 = t2 + D2.T, t4 = t3 + TOW.down; p = { k: 'tow', D1, D2, D3, whole, off, hook, yaws, t1, t2, t3, t4, T: t4 + Math.min(D3.T, TOW.away), L: D2.L };
    }
  }
  plans.set(key, p); return p;      // (whole: the three parts of the job as one line, so that nothing jumps between them)
}
/** Seconds since the run began. */
export const clock = (r, now = Date.now()) => Math.max(0, (now - r.t - (r.h || 0)) / 1000);
/** { phase: 'come' | 'hook' | 'haul' | 'down' | 'leave' | 'drive' | 'done', truck: pose or null, car: pose (+ lift), left: seconds until the vehicle is there } */
export function pose(r, now = Date.now()) {
  const p = planOf(r); if (!p) return null; const t = clock(r, now), S = shapeOf(r.id), f = { x: r.f[0], z: r.f[1], yaw: r.f[2], lift: 0 }, to = { x: r.to[0], z: r.to[1], yaw: r.to[2], lift: 0 };
  if (p.k === 'bring') { const d = p.D.where(t - 1), e = Math.min(1.4, S.L * 0.31), q = p.D.stand(Math.max(e, d), e), k = ease(Math.min(1, Math.max(0, t / 2.5))); return { phase: t >= p.T ? 'done' : 'drive', truck: null, car: { x: mix(f.x, q.x, k), z: mix(f.z, q.z, k), yaw: turn(f.yaw, q.yaw, k), lift: 0, v: p.D.speed(t - 1) }, left: Math.max(0, p.T - t) }; }
  const hitch = (d) => { const [hx, hz] = p.hook(d), i = Math.min(p.yaws.length - 2, Math.floor(d * 2)), yaw = turn(p.yaws[i], p.yaws[i + 1], d * 2 - i), l = S.L / 2 + 0.35; return { x: hx + Math.sin(yaw) * l, z: hz + Math.cos(yaw) * l, yaw, lift: 1 }; }, left = Math.max(0, p.t4 - t);
  if (t < p.t1) return { phase: 'come', truck: { ...p.whole.stand(p.D1.where(t), 1.9), v: p.D1.speed(t) }, car: f, left };
  if (t < p.t2) { const q = hitch(0), k = ease(Math.min(1, Math.max(0, (t - p.t1 - 2) / (TOW.hook - 3)))); return { phase: 'hook', truck: { ...p.whole.stand(p.off, 1.9), v: 0 }, car: { x: mix(f.x, q.x, k), z: mix(f.z, q.z, k), yaw: turn(f.yaw, q.yaw, k), lift: Math.max(0, k * 2 - 1) }, left }; }
  if (t < p.t3) { const d = p.D2.where(t - p.t2); return { phase: 'haul', truck: { ...p.whole.stand(d + p.off, 1.9), v: p.D2.speed(t - p.t2) }, car: { ...hitch(d), v: p.D2.speed(t - p.t2) }, left }; }
  if (t < p.t4) { const q = hitch(p.D2.L), k = ease((t - p.t3) / TOW.down); return { phase: 'down', truck: { ...p.whole.stand(p.D2.L + p.off, 1.9), v: 0 }, car: { x: mix(q.x, to.x, k), z: mix(q.z, to.z, k), yaw: turn(q.yaw, to.yaw, k), lift: 1 - Math.min(1, k * 2) }, left }; }
  return { phase: t >= p.T ? 'done' : 'leave', truck: t >= p.T ? null : { ...p.whole.stand(p.off + p.D2.L + p.D3.where(t - p.t4), 1.9), v: p.D3.speed(t - p.t4) }, car: to, left: 0 };
}

// ------------------------------------------------------------------ the truck
const PLACES = [[-0.84, -2.05], [0.84, -2.05], [-0.84, 1.55], [0.84, 1.55]].map(([x, z]) => wheel(0.43, 0.27, x, 0.43, z, 6)); let S = null, sign = null;
function shapes() {
  if (S) return S; const s = new Kit(), OR = 0xe8730c, WH = 0xf2f3f1, DK = 0x24282c, ST = 0x9aa1a7;
  s.as('paint').add(roundBox(1.98, 0.85, 1.75, 6), OR, [0, 1.0, -2.2]); s.add(roundBox(1.86, 0.92, 1.45, 6), WH, [0, 1.82, -2.05]); s.add(roundBox(2.0, 0.34, 4.1, 6), OR, [0, 0.78, 0.95]); s.add(roundBox(2.02, 0.12, 4.12, 6), WH, [0, 0.72, 0.95]);
  s.as('glass').add(roundBox(1.66, 0.62, 0.04), 0x16202a, [0, 1.86, -2.79], [0.06, 0, 0]); for (const x of [-1, 1]) s.add(roundBox(0.03, 0.56, 0.95), 0x16202a, [x * 0.93, 1.86, -2.1]);
  s.as('parts').add(roundBox(1.96, 0.26, 0.18), DK, [0, 0.55, -3.1]); s.add(roundBox(1.1, 0.24, 0.05), DK, [0, 0.95, -3.08]); s.add(roundBox(1.7, 0.3, 5.2), DK, [0, 0.5, -0.1]); for (const x of [-1, 1]) { s.add(roundBox(0.34, 0.5, 1.5), DK, [x * 0.82, 1.15, -0.45]); s.add(ball(0.06, 0.12, 0.05), DK, [x * 1.12, 1.72, -2.72]); }
  s.as('metal').add(tube([[0, 0.95, -0.7], [0, 1.95, 1.2], [0, 2.3, 2.95]], 0.085), ST); for (const x of [-0.42, 0.42]) s.add(tube([[x, 0.95, 0.5], [x * 0.4, 1.7, 1.0]], 0.06), ST); s.add(tube([[0, 2.28, 2.93], [0, 1.1, 3.15]], 0.016), 0x3a3f44); s.add(roundBox(1.3, 0.09, 0.1), ST, [0, 0.42, 3.2]); s.add(roundBox(0.16, 0.12, 0.9), ST, [0, 0.45, 2.9]); s.add(ball(0.2, 0.16, 0.16), DK, [0, 1.08, -0.55]);
  s.as('lamp').add(roundBox(1.15, 0.13, 0.24), 0xffa21c, [0, 2.36, -2.05]); for (const x of [-1, 1]) { s.add(roundBox(0.3, 0.17, 0.04), 0xf4f0dc, [x * 0.74, 0.92, -3.09]); s.add(roundBox(0.26, 0.13, 0.03), 0xd0201c, [x * 0.8, 0.78, 3.01]); }
  return (S = { near: s.geometry(), ...lower(s, PLACES, { mid: 700, far: 220 }) });
}
/** { g, wheels, beacon(on), r } */
export function makeTow() {
  const q = shapes(), places = PLACES.map(w => ({ ...w, rotation: { x: 0 } })), g = new Rig({ ...q, near: [[q.near, SKIN]], places });
  if (!sign) { const c = document.createElement('canvas'); c.width = 256; c.height = 64; const x = c.getContext('2d'); x.fillStyle = '#e8730c'; x.fillRect(0, 0, 256, 64); x.fillStyle = '#fff'; x.font = 'bold 44px Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('CỨU HỘ 24/7', 128, 34); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; sign = [new THREE.PlaneGeometry(1.45, 0.36), new THREE.MeshStandardMaterial({ map: t, roughness: 0.5 }), new THREE.MeshBasicMaterial({ color: 0xffa21c })]; }
  for (const s of [-1, 1]) { const m = new THREE.Mesh(sign[0], sign[1]); m.position.set(s * 1.012, 0.82, 0.9); m.rotation.y = s * Math.PI / 2; g.add(m); } const b = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), sign[2]); b.position.set(0, 2.46, -2.05); g.add(b);
  return { g, wheels: places, r: 0.43, beacon: b };
}
/** Seat beside the driver of the truck. */
export const cabin = (q) => { const r = [Math.cos(q.yaw), -Math.sin(q.yaw)], f = [-Math.sin(q.yaw), -Math.cos(q.yaw)]; return { x: q.x + f[0] * 1.95 + r[0] * 0.45, z: q.z + f[1] * 1.95 + r[1] * 0.45, y: (q.y || 0) + 0.55, seatY: (q.y || 0) + 1.02, yaw: q.yaw }; };
