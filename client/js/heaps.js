// Loose things along a surveyed street (tools/survey: boxes whose last number is 2 or 3): heaps of earth and rubble, stacks of boards and sheets.
import { hash } from './townkit.js';
const mul = (c, k) => c.map(v => v * k);

/** A heap hu x hv (half sizes) and h high: a low uneven mound. dx, dz: along its length. */
export function heap(M, x, z, dx, dz, hu, hv, h, c) {
  const N = 11, R = [[1.06, 0], [0.8, 0.42], [0.46, 0.84], [0, 1]], at = (i, j) => { const a = (i % N) / N * Math.PI * 2, k = 0.86 + hash(x + (i % N), z + j, 5) * 0.28, u = Math.cos(a) * hu * R[j][0] * k, v = Math.sin(a) * hv * R[j][0] * k; return [x + dx * u - dz * v, R[j][1] * h * (j && j < 3 ? 0.88 + hash(z + (i % N), x + j, 6) * 0.24 : 1), z + dz * u + dx * v]; };
  for (let j = 0; j < 3; j++) for (let i = 0; i < N; i++) { const t = mul(c, 0.8 + hash(x + i, z - j, 7) * 0.34), A = at(i, j), B = at(i + 1, j), C = at(i + 1, j + 1), D = at(i, j + 1), a = (i + 0.5) / N * Math.PI * 2, o = [dx * Math.cos(a) - dz * Math.sin(a), 1.2, dz * Math.cos(a) + dx * Math.sin(a)]; M.tri(A, B, C, [0, 0], [0, 0], [0, 0], t, o); if (j < 2) M.tri(A, C, D, [0, 0], [0, 0], [0, 0], t, o); }
}
/** A round lamp globe of radius r from y0 to y1. */
export function globe(M, x, z, r, y0, y1, c) {
  const h = (y1 - y0) / 2, m = y0 + h, V = (i, j) => { const a = i * Math.PI / 4, b = (j - 2) * Math.PI / 4, n = [Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b)]; M.vert([x + n[0] * r, m + n[1] * h, z + n[2] * r], n, [0, 0], c); };
  for (let j = 0; j < 4; j++) for (let i = 0; i < 8; i++) { if (j) { V(i, j); V(i + 1, j + 1); V(i + 1, j); } if (j < 3) { V(i, j); V(i, j + 1); V(i + 1, j + 1); } }
}
/** A stack of boards hu x hv (half sizes) and h high: layers of different length, each a little off the one below. */
export function planks(M, x, z, dx, dz, hu, hv, h, c) {
  const n = Math.max(2, Math.round(h / 0.16)), t = h / n; for (let i = 0; i < n; i++) {
    const m = Math.max(2, Math.round(hv / 0.24)), e = hv * 2 / m; for (let j = 0; j < m; j++) { const k = hash(x + i, z + j, 8), l = hu * (0.86 + k * 0.14), u = (hash(z + i, x + j, 9) - 0.5) * hu * 0.16, v = -hv + e * (j + 0.5); M.box(x + dx * u - dz * v, z + dz * u + dx * v, dx, dz, l, e / 2 - 0.012, i * t, (i + 1) * t - 0.025, mul(c, 0.72 + k * 0.5)); }
  }
}
