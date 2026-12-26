// The high-voltage line that crosses Phố Chùa Thông beside the river: lattice masts on both banks with their wires (part of the bridge, client/js/nt/bridge.js; same frame:
// a = metres along the street towards the north-east from the middle of the river, b = metres to the right of it). Seen from the bridge in Street View (May 2026) in several pictures and
// on satellite pictures; the two masts on the right are good to about 5 m, those on the left to about 20 m, heights are estimates.
import { lin } from '../townkit.js';

const EAST = [[63.5, 66.3], [159.2, 89.9]], WEST = [[25.4, -98.6], [-2.5, -130.5]], H = 35, COL = '#9ba2a5';

/** One mast: four legs that lean together, rings, crossed struts, three pairs of arms. */
function mast(k, a, b, turn) {
  const K = k.sub(a, b, Math.cos(turn), Math.sin(turn)), m = K.ctx.plain, c = lin(COL), half = (y) => (y < 22 ? 2.6 - 1.9 * y / 22 : 0.7 - 0.45 * (y - 22) / (H - 22));
  /** Thin bar between two places [a, b, y]: two crossed faces are enough at this distance. */
  const bar = (p, q, w) => { const P = K.X(...p), Q = K.X(...q), d = [Q[0] - P[0], Q[1] - P[1], Q[2] - P[2]], l = Math.hypot(...d) || 1, s = Math.abs(d[1]) / l > 0.9 ? [1, 0, 0] : [0, 1, 0], x = [d[1] * s[2] - d[2] * s[1], d[2] * s[0] - d[0] * s[2], d[0] * s[1] - d[1] * s[0]], xl = Math.hypot(...x) || 1, u = x.map(v => v / xl), v = [(d[1] * u[2] - d[2] * u[1]) / l, (d[2] * u[0] - d[0] * u[2]) / l, (d[0] * u[1] - d[1] * u[0]) / l]; for (const e of [u, v]) for (const f of [1, -1]) { const o = e.map(t => t * w / 2 * f); m.quad([P[0] - o[0], P[1] - o[1], P[2] - o[2]], [Q[0] - o[0], Q[1] - o[1], Q[2] - o[2]], [Q[0] + o[0], Q[1] + o[1], Q[2] + o[2]], [P[0] + o[0], P[1] + o[1], P[2] + o[2]], null, c, [f * (e === u ? v[0] : u[0]), 0.3, f * (e === u ? v[2] : u[2])]); } };
  const L = [[-1, -1], [1, -1], [1, 1], [-1, 1]], ys = [0, 5, 9.5, 13.5, 17, 20, 22.5, 25, 27.5, 30, 32.5, H];
  for (const [i, j] of L) { bar([i * half(0), j * half(0), 0], [i * half(22), j * half(22), 22], 0.2); bar([i * half(22), j * half(22), 22], [i * half(H), j * half(H), H], 0.15); K.block('cement', i * half(0) - 0.4, i * half(0) + 0.4, j * half(0) - 0.4, j * half(0) + 0.4, 0, 0.5, { col: '#b5b1a4' }); }
  for (let n = 1; n < ys.length; n++) { const y0 = ys[n - 1], y1 = ys[n], p = half(y0), q = half(y1); L.forEach(([i, j], e) => { const [r, t] = L[(e + 1) % 4]; bar([i * p, j * p, y0], [r * q, t * q, y1], 0.09); if (n % 2 || y0 < 20) bar([r * p, t * p, y0], [i * q, j * q, y1], 0.09); bar([i * q, j * q, y1], [r * q, t * q, y1], 0.09); }); }
  for (const [y, r] of ARMS) for (const s of [-1, 1]) { bar([0, s * half(y), y], [0, s * r, y + 0.2], 0.16); bar([0, s * half(y + 1.7), y + 1.7], [0, s * r, y + 0.2], 0.12); bar([0, s * r, y + 0.2], [0, s * r, y - 1.4], 0.12); }
  K.wall(-2.8, 2.8, -2.8, 2.8, 0, 4);
}
const ARMS = [[23.5, 5.2], [27.5, 4.4], [31.5, 3.6]];

export function pylons(k) {
  const line = [WEST[1], WEST[0], EAST[0]], dir = (p, q) => Math.atan2(q[1] - p[1], q[0] - p[0]), t = [dir(line[0], line[1]), dir(line[0], line[2]), dir(line[1], line[2])];      // the arms stand across the line
  line.forEach((p, i) => mast(k, ...p, t[i])); mast(k, ...EAST[1], dir(EAST[0], EAST[1]));
  const end = ([a, b], w, s, r, y) => [a - Math.sin(w) * s * r, b + Math.cos(w) * s * r, y - 1.4];
  for (const [p, q, w0, w1] of [[line[0], line[1], t[0], t[1]], [line[1], line[2], t[1], t[2]], [EAST[0], EAST[1], t[2], dir(EAST[0], EAST[1])]]) for (const [y, r] of ARMS) for (const s of [-1, 1]) { const A = end(p, w0, s, r, y), B = end(q, w1, s, r, y), sag = Math.hypot(B[0] - A[0], B[1] - A[1]) / 45, P = Array.from({ length: 9 }, (_, i) => { const u = i / 8; return [A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u, A[2] - 4 * sag * u * (1 - u)]; }); k.tube('plain', P, 0.035, { col: '#4a4e50', n: 3, size: () => 1 }); }
}
