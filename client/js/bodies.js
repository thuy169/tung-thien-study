// The solid shape of vehicles: a box as long and as wide as the vehicle whose top follows bonnet, windscreen, roof and boot, so that people can stand on it.
// A body: { x, z, fx, fz (unit vector to its front), hl, hw (half length, half width), top: [[u, height], …] with u = 0 front … 1 rear, y (height of the ground under it) }.
import { carShape } from './cars.js';
import { VEHICLES } from './traffic.js';

const NPC = {
  sedan: { L: 4.45, hw: 0.89, top: [[0, 0.62], [0.14, 0.8], [0.28, 0.93], [0.455, 1.45], [0.69, 1.45], [0.82, 0.98], [1, 0.88]] },
  suv: { L: 4.6, hw: 0.93, top: [[0, 0.74], [0.14, 0.95], [0.27, 1.05], [0.424, 1.7], [0.9, 1.7], [0.965, 1.08], [1, 1]] },
  bus: { L: 0, hw: 1.25, top: [[0, 3.05], [1, 3.05]] }, moto: { L: 1.95, hw: 0.38, top: [[0, 0.8], [0.35, 1], [0.45, 0.82], [1, 0.8]] },
  tow: { L: 6.3, hw: 1.02, top: [[0, 1.15], [0.03, 2.25], [0.285, 2.35], [0.295, 0.98], [1, 0.98]] },
};
NPC.taxi = NPC.sedan;
const own = {};
/** Shape of a vehicle of the garage (id) or of one that drives by itself (kind). */
export function shapeOf(id) {
  if (own[id]) return own[id]; const V = VEHICLES[id]; if (!V) return NPC[id] || NPC[String(id).startsWith('moto') ? 'moto' : 'sedan'];
  if (!V.car) return (own[id] = { ...NPC.moto, L: V.sport ? 2.05 : 1.95 }); const S = carShape(id);
  return (own[id] = { L: S.L, hw: S.W, top: [[0, S.nose], [0.08, S.nose + (S.hood - S.nose) * 0.6], [S.cowl[0], S.cowl[1]], [S.roof[0], S.H], [S.roof[1], S.H], [S.deck[0], S.deck[1]], [1, S.tail]] });
}
export const body = (kind, x, z, yaw, more = {}) => { const S = shapeOf(kind); return { kind, x, z, y: 0, fx: -Math.sin(yaw), fz: -Math.cos(yaw), hl: (more.len || S.L) / 2, hw: S.hw, top: S.top, vx: 0, vz: 0, ...more }; };
/** Height of the vehicle's surface (above its ground) at the share u of its length. */
export function topAt(b, u) { const T = b.top; if (u <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (u <= T[i][0]) return T[i - 1][1] + (T[i][1] - T[i - 1][1]) * (u - T[i - 1][0]) / (T[i][0] - T[i - 1][0] || 1); return T.at(-1)[1]; }
/** Place of a spot in the vehicle: a metres to its front, l metres to its right. */
export const local = (b, x, z) => { const dx = x - b.x, dz = z - b.z; return [dx * b.fx + dz * b.fz, dz * b.fx - dx * b.fz]; };
/** Surface under a spot, or null when it lies beside the vehicle. pad: a foot may stand a little over the edge. */
export function deckAt(b, x, z, pad = 0.12) { const [a, l] = local(b, x, z); return Math.abs(a) < b.hl + pad && Math.abs(l) < b.hw + pad ? b.y + topAt(b, 0.5 - a / (2 * b.hl)) : null; }
/** Two boxes: null, or { nx, nz, depth }: the way out for A. */
export function overlap(A, B) {
  const dx = A.x - B.x, dz = A.z - B.z; let depth = 1e9, nx = 0, nz = 0;
  for (const [ax, az] of [[A.fx, A.fz], [-A.fz, A.fx], [B.fx, B.fz], [-B.fz, B.fx]]) {
    const r = (o) => o.hl * Math.abs(o.fx * ax + o.fz * az) + o.hw * Math.abs(-o.fz * ax + o.fx * az), d = dx * ax + dz * az, p = r(A) + r(B) - Math.abs(d); if (p <= 0) return null; if (p < depth) { depth = p; const s = d < 0 ? -1 : 1; nx = ax * s; nz = az * s; }
  }
  return { nx, nz, depth };
}
/** Pushes a round person (radius r, feet at height y) out of the vehicle: [dx, dz] or null. Whoever stands on it or jumps over it is left alone. */
export function pushOut(b, x, z, y, r = 0.3) {
  if (y < b.y - 1.6) return null;      // it drives over a bridge, he walks below
  const [a, l] = local(b, x, z), ea = b.hl + r - Math.abs(a), el = b.hw + r - Math.abs(l); if (ea <= 0 || el <= 0) return null; const u = 0.5 - Math.max(-b.hl, Math.min(b.hl, a)) / (2 * b.hl); if (y >= b.y + topAt(b, u) - 0.3) return null;
  // on the bonnet or the boot already: only the cabin stands in the way, the slope of its windows is climbed
  if (y > b.y + 0.45 && ea > r + 0.05 && el > r + 0.05) { const s = 0.06, A = topAt(b, u + s), B = topAt(b, u - s), k = A < B ? -1 : 1; return [b.fx * 0.05 * k, b.fz * 0.05 * k]; }
  const [ga, gl] = el < ea ? [0, Math.sign(l || 1) * el] : [Math.sign(a || 1) * ea, 0]; return [b.fx * ga - b.fz * gl, b.fz * ga + b.fx * gl];
}
