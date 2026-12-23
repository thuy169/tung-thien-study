// The driver who brings a vehicle to its owner: he really drives along the streets (roadnet.js). A run is a small record that is saved and sent to the others,
//   { k: 'bring', id, f: [x, z, yaw] where the vehicle stands, to: [x, z, how many metres before that it stops], t: when it began (Date.now()), h: milliseconds lost behind others },
// and everything else follows from it: pose(run, now) tells where the vehicle is, so nothing jumps when the page is loaded again and everybody sees the same.
import { route, lane, drive } from './roadnet.js';
import { shapeOf } from './bodies.js';
import { toWorld } from './nt/lights.js';
import { BRING } from './carcfg.js';

/** From here (Phố Tùng Thiện) the dealer sets out with a vehicle that has never stood anywhere. */
export const DEALER = (([x, z]) => ({ x, z }))(toWorld(-12, 158));

const fine = (P) => { const q = []; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let s = 0; s < l; s += 1) q.push([a[0] + (b[0] - a[0]) * s / l, a[1] + (b[1] - a[1]) * s / l]); } q.push(P.at(-1)); let R = q; for (let k = 0; k < 8; k++) R = R.map((p, i) => (i && i < R.length - 1 ? [(R[i - 1][0] + p[0] * 2 + R[i + 1][0]) / 4, (R[i - 1][1] + p[1] * 2 + R[i + 1][1]) / 4] : p)); return R; };
/** From a vehicle at p that looks along (dx, dz) onto the way R: straight on where that way leads ahead, otherwise round in a bow, as one turns on a street. */
function join(p, dx, dz, R) {
  const far = (q, x, z) => Math.hypot(q[0] - x, q[1] - z), m = Math.min(R.length - 1, 6), hx = R[m][0] - R[0][0], hz = R[m][1] - R[0][1], l = Math.hypot(hx, hz) || 1, c = (hx * dx + hz * dz) / l; let k = 0;
  if (c > 0.35) { while (k < R.length - 2 && (R[k][0] - p[0]) * dx + (R[k][1] - p[1]) * dz < 5) k++; return fine([p, [p[0] + dx * 1.5, p[1] + dz * 1.5], ...R.slice(k)]); }
  const g = R[Math.min(R.length - 1, 12)], s = (g[1] - p[1]) * dx - (g[0] - p[0]) * dz > 2.5 ? 1 : -1, at = (a, b) => [p[0] + dx * a - dz * b * s, p[1] + dz * a + dx * b * s], bow = c > -0.5 ? [at(2, 0), at(5, 1)] : [at(2.5, 0), at(6, 0.6), at(8.6, 3), at(8.4, 6.2), at(5.6, 8)], e = bow.at(-1);      // to the left, unless the way lies on the right
  let near = 0; for (let i = 1; i < Math.min(R.length, 40); i++) if (far(R[i], ...e) < far(R[near], ...e)) near = i; k = near; while (k < R.length - 1 && far(R[k], ...e) < 6 && k < near + 9) k++; return fine([p, ...bow, ...R.slice(k)]);
}
const plans = new Map(), mix = (a, b, t) => a + (b - a) * t, ease = (t) => t * t * (3 - 2 * t), turn = (a, b, t) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * t;
/** The whole journey of a run, worked out once: { D, T: seconds, L: metres }; null when there is no way. */
export function planOf(r) {
  const key = [r.id, ...r.f, ...r.to, r.t].join(); if (plans.has(key)) return plans.get(key); if (plans.size > 40) plans.delete(plans.keys().next().value);
  const w = route({ x: r.f[0], z: r.f[1] }, { x: r.to[0], z: r.to[1] }); let p = null; if (w) { const L = lane(w), D = drive(join([r.f[0], r.f[1]], -Math.sin(r.f[2]), -Math.cos(r.f[2]), L.slice(0, Math.max(2, L.length - (r.to[2] || 0)))), { v: BRING.speed }); p = { D, T: D.T + 1.5, L: D.L }; } plans.set(key, p); return p;
}
/** { done, x, z, yaw, v, left: seconds until it is there } */
export function pose(r, now = Date.now()) {
  const p = planOf(r); if (!p) return null; const t = Math.max(0, (now - r.t - (r.h || 0)) / 1000), e = Math.min(1.4, shapeOf(r.id).L * 0.31), q = p.D.stand(Math.max(e, p.D.where(t - 1)), e), k = ease(Math.min(1, t / 2.5));
  return { done: t >= p.T, x: mix(r.f[0], q.x, k), z: mix(r.f[1], q.z, k), yaw: turn(r.f[2], q.yaw, k), v: p.D.speed(t - 1), left: Math.max(0, p.T - t) };
}
