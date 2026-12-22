// Cutting flat shapes on the ground plan: water and fields must leave out streets, yards and each other. An outline is a list of [x, z]; "convex" ones
// may be cut out of each other piece by piece, any other outline can only be cut down to a convex one.
import * as THREE from 'three';

export const area = (p) => { let a = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) a += p[j][0] * p[i][1] - p[i][0] * p[j][1]; return a / 2; };
/** The same outline, going round so that its area is positive. */
export const turned = (p) => area(p) < 0 ? p.slice().reverse() : p;
export const boxOf = (p) => { let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity; for (const [x, z] of p) { if (x < a) a = x; if (x > c) c = x; if (z < b) b = z; if (z > d) d = z; } return [a, b, c, d]; };
export const meet = (a, b, pad = 0) => a[0] < b[2] + pad && a[2] > b[0] - pad && a[1] < b[3] + pad && a[3] > b[1] - pad;
/** What lies on the inner side (keep = 1) or the outer side (-1) of the line a → b of a positive outline. */
export function half(p, a, b, keep = 1) {
  const ex = b[0] - a[0], ez = b[1] - a[1], side = (q) => (ex * (q[1] - a[1]) - ez * (q[0] - a[0])) * keep, out = []; let q = p[p.length - 1], s = side(q);
  for (const r of p) { const t = side(r); if ((s > 0) !== (t > 0)) { const k = s / (s - t); out.push([q[0] + (r[0] - q[0]) * k, q[1] + (r[1] - q[1]) * k]); } if (t > 0) out.push(r); q = r; s = t; }
  return out;
}
/** An outline of any form, as far as it lies in the convex, positive outline q. */
export function clip(p, q) { for (let i = 0; i < q.length && p.length > 2; i++) p = half(p, q[i], q[(i + 1) % q.length]); return p.length > 2 ? p : []; }
/** The convex outline p without the convex, positive outline q: convex pieces. */
export function minus(p, q, least = 0.02) {
  const out = []; for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length], o = half(p, a, b, -1); if (o.length > 2 && Math.abs(area(o)) > least) out.push(o); p = half(p, a, b); if (p.length < 3 || Math.abs(area(p)) < least) return out; }
  return out;
}
/** Take a list of convex outlines, each with its box, out of a list of convex pieces. */
export function without(pieces, holes, least) {
  for (const h of holes) { let hit = false; const next = []; for (const p of pieces) { if (!meet(boxOf(p), h.box)) { next.push(p); continue; } hit = true; next.push(...minus(p, h.p, least)); } if (hit) pieces = next; if (!pieces.length) break; }
  return pieces;
}
/** Convex outlines that cover a line of width w (a street); at the corners they overlap. */
export function along(line, w) {
  const out = []; for (let i = 0; i + 1 < line.length; i++) {
    const a = line[i], b = line[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.01) continue; const dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L, e = (q, r) => { if (!q || !r) return 0; const l = Math.hypot(r[0] - q[0], r[1] - q[1]) || 1, c = Math.abs((r[0] - q[0]) / l * dz - (r[1] - q[1]) / l * dx); return Math.min(w / 2, c * w * 0.3); }, e0 = e(line[i - 1], a), e1 = e(b, line[i + 2]), h = w / 2;
    const p = turned([[a[0] - dx * e0 - dz * h, a[1] - dz * e0 + dx * h], [b[0] + dx * e1 - dz * h, b[1] + dz * e1 + dx * h], [b[0] + dx * e1 + dz * h, b[1] + dz * e1 - dx * h], [a[0] - dx * e0 + dz * h, a[1] - dz * e0 - dx * h]]); out.push({ p, box: boxOf(p) });
  } return out;
}
/** The smallest upright-on-its-longest-side rectangle round an outline, wider by pad: a house with its yard. */
export function wrap(r, pad = 0) {
  let k = 0, m = 0; for (let i = 0; i < r.length; i++) { const q = r[(i + 1) % r.length], l = Math.hypot(q[0] - r[i][0], q[1] - r[i][1]); if (l > m) { m = l; k = i; } } if (!m) return null;
  const a = r[k], b = r[(k + 1) % r.length], dx = (b[0] - a[0]) / m, dz = (b[1] - a[1]) / m; let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity; for (const q of r) { const u = (q[0] - a[0]) * dx + (q[1] - a[1]) * dz, v = (q[1] - a[1]) * dx - (q[0] - a[0]) * dz; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); }
  const p = turned([[u0 - pad, v0 - pad], [u1 + pad, v0 - pad], [u1 + pad, v1 + pad], [u0 - pad, v1 + pad]].map(([u, v]) => [a[0] + dx * u - dz * v, a[1] + dz * u + dx * v])); return { p, box: boxOf(p) };
}
/** Smooth random hills from 0 to 1, about one per metre: scale the coordinates before. */
export function noise(x, z, seed = 0) {
  const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), h = (p, q) => { const s = Math.sin(p * 127.1 + q * 311.7 + seed * 74.7) * 43758.5453; return s - Math.floor(s); };
  return (h(i, j) * (1 - a) + h(i + 1, j) * a) * (1 - b) + (h(i, j + 1) * (1 - a) + h(i + 1, j + 1) * a) * b;
}
/** Any outline as convex pieces. */
export const triangles = (r) => THREE.ShapeUtils.triangulateShape(r.map(p => new THREE.Vector2(p[0], p[1])), []).map(t => turned(t.map(i => r[i]))).filter(t => area(t) > 0.02);
