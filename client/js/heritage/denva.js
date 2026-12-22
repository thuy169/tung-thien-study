// Đền Và (Đông Cung), a temple in a forest of old lim trees: broad steps and an open gate hall with a gilt dragon, two square towers with round windows,
// two low side halls, the front hall (tiền tế) under a ridge with two dragons and a sun, the closed rear hall (hậu cung) in the shape of the sign 工.
// u: right, v: into the plot; the middle of the front edge of the front hall is (0, 0). Outlines: OpenStreetMap and satellite pictures.
import { C, ART, arch, circle } from './kit.js';
import { hash, lin } from '../townkit.js';

export const WORDS = [['ĐỀN VÀ', null, '#3b352b'], ['(ĐÔNG CUNG)', null, '#3b352b'], ['DI TÍCH', null, '#3b352b'], ['LỊCH SỬ VĂN HOÁ', null, '#3b352b']];
const STEP = '#b7a994', RED = '#b9523c', DARKRED = '#5e1a14', GILT = '#c9a24a', BRONZE = '#6b5a34', BARK = '#8d8475';
const rect = (a, b, c, d) => [[a, c], [b, c], [b, d], [a, d]], both = [-1, 1], range = (n) => Array.from({ length: n }, (_, i) => i);
/** Lim trees: [u, v, size]. */
const LIM = [[-10.7, -25, 1.5], [10.8, -25.2, 1.55], [-20.5, -31.5, 1.6], [-23.5, -23.5, 1.45], [-20, -17.6, 1.5], [-29.5, -17, 1.6], [-13.5, -42.5, 1.4], [-24.5, -40, 1.55], [13.2, -41.5, 1.45], [23, -40.5, 1.6], [18.6, -26, 1.6], [28, -23.5, 1.5], [17.8, -17, 1.55], [24.5, -18.5, 1.4], [30.5, -9.5, 1.5], [17.2, -8, 1.35],
  [-24.5, 0.8, 1.55], [-18.6, 11.5, 1.6], [-27, 10, 1.5], [-18, 20.5, 1.7], [-25, 22, 1.6], [-18.8, 30, 1.5], [-10.5, 33.2, 1.65], [-2, 32.8, 1.5], [6.5, 33.4, 1.7], [15, 33, 1.5], [18.4, 24, 1.65], [26, 28.5, 1.55], [18.2, 14.5, 1.6], [26.5, 15.5, 1.7], [20.5, 6, 1.5], [30, 4.5, 1.45], [-30, -30, 1.5], [30.5, -33.5, 1.4]];

// ------------------------------------------------------------------ helpers
/** Round tube along a path of [u, v, y] points; r(t) = radius from its start (0) to its end (1); band < 1: every second ring is darker. */
function tube(K, mat, path, r, { col = '#ffffff', n = 6, band = 1 } = {}) {
  const c = lin(col), P = path.map(p => K.X(...p)), m = P.length - 1, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); };
  let N = null; const F = P.map((_, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(m, i + 1)], T = unit(b.map((x, d) => x - a[d])); N = unit(cross(cross(T, N || (Math.abs(T[1]) > 0.8 ? [1, 0, 0] : [0, 1, 0])), T)); return [N, cross(T, N)]; });
  K.m(mat).grid((s, t) => { const i = Math.round(t * m), a = s * 2 * Math.PI, q = r(t), [A, B] = F[i]; return P[i].map((x, d) => x + (A[d] * Math.cos(a) + B[d] * Math.sin(a)) * q); }, n, m, { col: (s, t) => (Math.round(t * m) % 2 ? c : c.map(x => x * band)), from: P[m >> 1], uv: (s, t) => [s, t * m * 0.3] });
}
/** Band of plaster round an arched opening. */
const archBand = (s0, s1, y0, ys, w) => [...arch(s0 - w, s1 + w, y0, ys).slice(1), [s0 - w, y0], [s0, y0], ...arch(s0, s1, y0, ys).slice(2).reverse(), [s1, y0]];
/** Narrow framed field on a pillar (in reality it carries a couplet; the words are not known). */
function field(K, A, B, y0, y1, n) {
  const L = Math.hypot(B[0] - A[0], B[1] - A[1]), d = [(B[0] - A[0]) / L * 0.035, (B[1] - A[1]) / L * 0.035], e = (p, k, q) => [p[0] + d[0] * k + n[0] * q, p[1] + d[1] * k + n[1] * q], m = K.m('plain');
  K.sheet(m, e(A, 0, 0.012), e(B, 0, 0.012), y0, y1, n, null, C.limeDark); K.sheet(m, e(A, 1, 0.024), e(B, -1, 0.024), y0 + 0.035, y1 - 0.035, n, null, '#ddd6c5');
}
/** Square plaster pillar with foot, head and framed fields on the given sides. */
function pier(K, u, v, y0, y1, w, faces, solid = 1) {
  const h = w / 2; K.block('plaster', u - h, u + h, v - h, v + h, y0, y1, { col: C.lime, solid, sides: 'lrfb' });
  for (const [a, b, g] of [[y0, y0 + 0.22, 0.05], [y1 - 0.34, y1 - 0.27, 0.04], [y1 - 0.12, y1, 0.06]]) K.block('plaster', u - h - g, u + h + g, v - h - g, v + h + g, a, b, { col: C.limeGrey, sides: 'lrfbtu' });
  for (const [a, b] of faces) { const p = [u + a * h, v + b * h], k = h * 0.62; field(K, [p[0] - b * k, p[1] - a * k], [p[0] + b * k, p[1] + a * k], y0 + 0.4, y1 - 0.5, [a, b]); }
}
/** Dragon seen from the side: at(t) = its middle line [u, v, y] from the tail (0) to the head (1), r = thickness, h = size of the head, d = the way it looks along u. */
function dragon(K, at, d, r, mat, col, light, m = 18, h = r) {
  const o = { col, n: 7, k: 4 }, e = at(1), P = range(m + 1).map(i => at(i / m)), N = K.dir(0, -1);
  tube(K, mat, P, (t) => r * (0.3 + 0.75 * Math.sin(Math.PI * Math.min(0.62, t * 0.85 + 0.05))), { col, n: 6, band: 0.6 }); K.curl(mat, P[0], [-d, 0], r * 4.5, 10, 230, r * 0.5, r * 1.1, { col: light, n: 6 });
  for (const [a, b, s] of [[0.9, 0.35, [1.35, 1.05, 1.05]], [2.4, 0.45, [1.1, 0.45, 0.7]], [2.1, -0.35, [0.9, 0.28, 0.55]]]) K.blob(mat, e[0] + d * h * a, e[1], e[2] + h * b, s.map(x => x * h), o);
  for (const s of both) K.curl(mat, [e[0] + d * h * 0.7, e[1] + s * h * 0.55, e[2] + h], [-d, 0], h * 3.4, 62, 8, h * 0.35, h * 0.4, { col: light, n: 4 });
  for (const [a, b, q] of [[-0.2, 0.5, 30], [-0.3, -0.1, 5], [-0.2, -0.7, -25]]) K.curl(mat, [e[0] + d * h * a, e[1], e[2] + h * b], [-d, 0], h * 3, q, q + 150, h * 0.7, h * 0.6, { col: light, n: 4 });
  for (let i = 1; i < m - 1; i++) { const a = P[i], b = P[i + 1], l = Math.hypot(b[0] - a[0], b[2] - a[2]), x = -(b[2] - a[2]) / l * d, y = (b[0] - a[0]) / l * d, X = (p, q) => K.X(p[0] + x * q, p[1], p[2] + y * q); K.m(mat).tri(X(a, r * 0.6), X(b, r * 0.6), X(a, r * 1.75), [0, 0], [0.2, 0], [0, 0.2], lin(light), [N[0], 0, N[1]]); K.m(mat).tri(X(a, r * 0.6), X(b, r * 0.6), X(a, r * 1.75), [0, 0], [0.2, 0], [0, 0.2], lin(light), [-N[0], 0, -N[1]]); }
  for (const t of [0.24, 0.5, 0.76]) { const p = at(t); for (const s of both) K.curl(mat, [p[0], p[1] + s * r * 0.7, p[2] - r * 0.2], [d, 0], r * 3.4, -80, 25, r * 0.55, r * 0.6, { col, n: 4, tip: 0.4 }); }
}
/** Old frangipani: thick, bare, crooked branches that fork again and again. lean: the side the crown leans to; above(u, v): height the branches must keep above (the roof of the gate). */
function frangipani(K, u, v, size, lean, seed, above) {
  const grow = (p, a, up, len, r, k, id) => {
    const Q = [p]; let q = p, w = a, e = up; for (let i = 0; i < 3; i++) { w += (hash(id, i, seed) - 0.5) * 1.1; e = Math.min(1.35, e + (hash(id, i, seed + 1) - 0.35) * 0.5); const l = len / 3; q = [q[0] + Math.cos(w) * Math.cos(e) * l, q[1] + Math.sin(w) * Math.cos(e) * l, q[2] + Math.sin(e) * l]; q[2] = Math.max(q[2], above(q[0], q[1])); Q.push(q); }
    tube(K, 'plain', Q, (t) => r * (1 - 0.24 * t), { col: BARK, n: k > 2 ? 7 : 4 }); if (!k) return;
    const n = k === 4 ? 3 : 2; for (let i = 0; i < n; i++) grow(q, w + (i - (n - 1) / 2) * (n === 3 ? 2 : 1.5) + (hash(id, i, seed + 2) - 0.5) * 0.7, Math.max(0.25, e - 0.3 - hash(id, i, seed + 3) * 0.4), len * (0.72 + hash(id, i, seed + 4) * 0.2), r * 0.72, k - 1, id * 3 + i + 1);
  };
  grow([u, v, -0.1], lean, 1.1, 1.9 * size, 0.3 * size, 4, 1); K.wall(u - 0.28, u + 0.28, v - 0.28, v + 0.28, 0, 2);
}
/** Dracaena in a pot: three stems with tufts of long hanging leaves. */
function dracaena(K, u, v, y) {
  const m = K.m('plain'); for (const [du, dv, h] of [[0, 0, 1], [0.14, 0.08, 0.68], [-0.13, 0.05, 0.45]]) {
    const top = [u + du * 1.4, v + dv * 1.4, y + h]; tube(K, 'plain', [[u + du, v + dv, y], top], () => 0.03, { col: '#8a7a5c', n: 5 });
    for (let i = 0; i < 13; i++) { const a = i * 2.4, s = 0.25 + (i % 5) * 0.17, c = Math.cos(a), q = Math.sin(a), at = (t, w) => K.X(top[0] + c * t * 0.62 * (0.5 + s) - q * w, top[1] + q * t * 0.62 * (0.5 + s) + c * w, top[2] + t * (1.05 - s) * 0.75 - t * t * 0.55 * s), col = lin(['#4d7a35', '#64913f', '#3f6a30'][i % 3]); for (const [t0, t1, w0, w1] of [[0, 0.5, 0.02, 0.04], [0.5, 1, 0.04, 0.004]]) for (const g of both) m.quad(at(t0, -w0), at(t0, w0), at(t1, w1), at(t1, -w1), null, col, [0, g, 0]); }
  }
}

export default function build(K) {
  // ---- ground: forecourt, yard of square tiles with an arm to the path on the left, bricks round the halls
  K.ground('lane', rect(-9, 9, -46, -32.2), 0.036, '#cdc4bc'); K.ground('terra', [[-6.7, -22], [6.7, -22], [6.7, -15.9], [11, -15.9], [11, -12.4], [6.7, -12.4], [6.7, -2.2], [-6.7, -2.2], [-6.7, -12.4], [-14.6, -12.4], [-14.6, -15.9], [-6.7, -15.9]], 0.037);
  K.ground('lane', rect(-8.8, 9.5, -2.2, 29.6), 0.034); K.ground('lane', rect(-22, -15.1, -12.4, -3.2), 0.028);

  // ---- gate hall (nghi môn): platform, eight steps over the whole width in front, steps down to the yard behind
  const G = 1.2, ga = 4.85, gb = 2.35, gv = -26.5;
  K.block('laterite', -5.2, 5.2, -29.5, -23.5, 0, G - 0.1, { sides: 'lrfb' }); K.block('stone', -5.24, 5.24, -29.54, -23.46, G - 0.12, G, { col: STEP, topMat: 'terra' }); K.floor(rect(-5.2, 5.2, -29.5, -23.5), G); K.wall(-5.2, 5.2, -29.5, -23.5, -0.2, G - 0.35);
  K.stairs(-5.2, 5.2, -29.5, G, { rise: 0.15, run: 0.4, col: STEP }); K.turn(0, -23.5, 2).stairs(-5.2, 5.2, 0, G, { rise: 0.2, run: 0.3, col: STEP });
  const gate = K.roof4(-5.6, 5.6, -30.2, -22.8, 3.95, 2.1, { type: 'gable', col: C.tileOld, sag: 0.24, ends: 0.8, seg: 10, rw: 0.24, rh: 0.3 }); K.floor(rect(-5.2, 5.2, -29.2, -23.8), 5.1);
  for (const s of both) {
    K.gableWall(s * 5.08, -29, -24, G - 0.02, 4.55, 1.55, s, { mat: 'plaster', t: 0.3, col: C.lime, up: -0.16, step: 0, cap: null });
    for (const u of [ga, gb]) pier(K, s * u, -28.9, G, 4.24, 0.44, [[0, -1], [-s, 0], ...(u === gb ? [[s, 0]] : [])]);
    pier(K, s * ga, -24.1, G, 4.24, 0.44, [[0, 1]]);
    for (const [u, v, top] of [[gb, gv, 5.95], [gb, -24.1, 4.55], [ga - 0.12, gv, 5.95]]) { K.lathe('laterite', s * u, v, G, [[0.3, 0], [0.3, 0.1], [0.22, 0.2], [0.15, 0.2]], { n: 8 }); K.post(s * u, v, G, top, 0.16, { col: C.limDark, base: null, n: 8 }); }
    for (const u of [ga - 0.1, gb]) { K.block('wood', s * u - 0.08, s * u + 0.08, -28.9, -24.1, 4.25, 4.48, { col: C.limDark, sides: 'lrtu' }); K.block('wood', s * u - 0.08, s * u + 0.08, -27.8, -25.2, 4.98, 5.18, { col: C.limDark, sides: 'lrfbtu' }); for (const v of [-27.6, -25.4]) K.lathe('wood', s * u, v, 4.48, [[0.09, 0], [0.09, 0.5]], { col: C.limDark, n: 6 }); }
    // side bay with timber doors standing open
    const a = s * gb, b = s * (ga - 0.12); K.block('wood', a, b, gv - 0.07, gv + 0.07, G + 2.35, G + 2.52, { col: C.limDark, sides: 'fbtu' }); K.block('wood', a, b, gv - 0.03, gv + 0.03, G + 2.52, 4.75, { col: C.limRed, sides: 'fbtu' });
    for (const [u, k] of [[a + s * 0.22, 1], [b - s * 0.22, -1]]) { K.block('wood', u - 0.05, u + 0.05, gv - 0.07, gv + 0.07, G, G + 2.35, { col: C.limDark }); K.art(ART.planks, [u + s * k * 0.06, gv + 0.08], [u + s * k * 0.06, gv + 0.98], G + 0.06, G + 2.3, [s * k, 0], { both: true }); K.wall(u - 0.06, u + 0.06, gv, gv + 0.98, G, G + 2.3); }
  }
  for (const v of [-28.9, -24.1]) K.block('wood', -5, 5, v - 0.09, v + 0.09, 4.2, 4.44, { col: C.limDark, sides: 'fbtu' }); K.block('wood', -5, 5, gv - 0.09, gv + 0.09, 5.72, 5.94, { col: C.limDark, sides: 'fbtu' });
  // dark red panel with a gilt dragon between the two middle columns
  K.block('wood', -gb, gb, gv - 0.06, gv + 0.06, G, 4.75, { col: C.limRed, solid: 1 }); K.block('plain', -2.15, 2.15, gv - 0.1, gv - 0.06, G + 0.25, G + 2.85, { col: DARKRED, sides: 'lrftu' });
  for (const [a, b, c, d] of [[-2.15, 2.15, 0.25, 0.37], [-2.15, 2.15, 2.73, 2.85], [-2.15, -2.03, 0.37, 2.73], [2.03, 2.15, 0.37, 2.73]]) K.block('plain', a, b, gv - 0.15, gv - 0.1, G + c, G + d, { col: '#a27a34', sides: 'lrftu' });
  K.near(() => {
    dragon(K, (t) => { const a = t * 4.45 * Math.PI; return [-1.55 + t * 2.6 + 0.19 * Math.sin(2 * a), gv - 0.13, G + 1.5 - 0.58 * Math.cos(a) * (0.7 + 0.3 * t) + 0.3 * t ** 6]; }, 1, 0.13, 'plain', GILT, '#e6c77a', 40, 0.17);
    for (const [u, y, d] of [[-1.85, 2.2, 1], [-1.72, 0.55, 1], [-0.98, 0.52, 1], [-0.72, 2.32, 1], [-0.1, 0.5, 1], [0.45, 2.34, 1], [0.7, 0.55, 1], [1.75, 0.55, -1], [1.9, 2.3, -1]]) for (const [x, l, q] of [[0, 0.8, 300], [d * 0.1, 0.5, 230]]) K.curl('plain', [u + x, gv - 0.12, G + y], [d, 0], l, 15, q, 0.06, 0.06, { col: GILT, n: 4 });
    K.blob('plain', 1.84, gv - 0.12, G + 1.55, [0.13, 0.13, 0.05], { col: '#e6c77a', n: 8, k: 3 });
  });

  // ---- in front of the gate: stele with the name, two glazed pots, a low wall with flower beds, frangipani on both sides
  K.block('stone', 6.75, 8.05, -33, -32.4, 0, 0.18, { col: C.stoneDark }); K.panel('stone', [6.9, -32.82], [7.9, -32.82], [0, -1], arch(0, 1, 0.18, 1.4, 'low', 10), { t: 0.22, col: '#b9b6ad' }); K.wall(6.8, 8, -33, -32.4, 0, 1.6);
  for (const [i, y, h] of [[0, 1.13, 0.24], [1, 0.95, 0.15], [2, 0.76, 0.15], [3, 0.6, 0.125]]) K.text([7.4 - h * 4, -32.835], [7.4 + h * 4, -32.835], y, y + h, [0, -1], i);
  K.info(7.4, -33.6, 1.2, 'Đọc về đền Và', 'Đền Và (Đông Cung)', 'denva');
  K.fence([[8.4, -29.4], [8.4, -31], [13.6, -31], [13.6, -29.4]], 0.5, { mat: 'stone', col: C.stoneDark, t: 0.4, cap: null }); K.ground('plain', rect(8.5, 13.5, -30.9, -29.4), 0.2, '#5a4634');
  K.near(() => {
    for (let i = 0; i < 12; i++) { const u = 8.85 + i * 0.38, v = -30.6 + hash(i, 5) * 1, r = 0.2 + hash(i, 6) * 0.1; K.blob('plain', u, v, 0.32, [r, r * 0.9, r], { col: ['#4f7a35', '#5f8a3c', '#476c33'][i % 3], n: 6, k: 3 }); if (i % 2) K.blob('plain', u + 0.05, v - 0.08, 0.32 + r, [0.08, 0.06, 0.08], { col: i % 4 === 1 ? '#c8453a' : '#dba23a', n: 5, k: 3 }); }
    for (const s of both) { K.pot(s * 5.95, -33.1, 0.036, 1.4, { col: '#c98d2c', plant: null }); dracaena(K, s * 5.95, -33.1, 0.66); }
  });
  const above = (u, v) => (Math.abs(u) < 6.2 && Math.abs(v - gv) < 4 ? gate.at(u, v) + 0.45 + (Math.abs(v - gv) < 0.5 ? 0.3 : 0) : 0); frangipani(K, -7.3, -28.6, 1.12, 0.3, 3, above); frangipani(K, 7.4, -27.6, 1.18, 2.9, 11, above);

  // ---- bell tower and drum tower: square, two storeys, eight curled corners, round windows in wreaths of clouds
  for (const s of both) {
    const T = K.sub(s * 9.3, -17.9, 1, 0), q = 1.8, w = 1.35, Y = 0.15;
    T.block('stone', -q - 0.15, q + 0.15, -q - 0.15, q + 0.15, 0, Y, { col: STEP, topMat: 'terra', floor: 1 }); T.floor(rect(-q, q, -q, q), 3); T.block('wood', -q + 0.2, q - 0.2, -q + 0.2, q - 0.2, 2.85, 2.95, { col: C.lim, sides: 'u' });
    for (const k of range(4)) {
      const F = T.turn(0, 0, k), door = k % 2, hole = arch(q - 0.6, q + 0.6, Y, 1.85), L = 2 * q;      // F looks to 0: the gate, 1 and 3: the sides, 2: the halls
      F.panel('plaster', [-q, -q], [q, -q], [0, -1], door ? [[0, Y], [q - 0.6, Y], ...hole.slice(2).reverse(), [q + 0.6, Y], [L, Y], [L, 3.08], [0, 3.08]] : [[0, Y], [L, Y], [L, 3.08], [0, 3.08]], { t: 0.24, col: C.lime });
      if (door) { F.panel('plaster', [-q, -q - 0.05], [q, -q - 0.05], [0, -1], archBand(q - 0.6, q + 0.6, Y, 1.85, 0.13), { t: 0.05, col: C.limeGrey, both: false }); for (const e of both) F.wall(e * 0.6, e * q, -q, -q + 0.24, 0, 3); } else { F.wall(-q, q, -q, -q + 0.24, 0, 3); F.panel('plaster', [-0.95, -q - 0.04], [0.95, -q - 0.04], [0, -1], [[0, 0.75], [1.9, 0.75], [1.9, 2.3], [0, 2.3]], { holes: [[[0.09, 0.84], [1.81, 0.84], [1.81, 2.21], [0.09, 2.21]]], t: 0.04, col: C.limeGrey, both: false }); }
      for (const [g, y0, y1] of [[0.1, Y, 0.42], [0.06, 2.38, 2.48], [0.12, 2.48, 2.62]]) for (const e of door && y1 < 2 ? both : [0]) F.block('plaster', e ? e * 0.74 : -q - g, e ? e * (q + g) : q + g, -q - g, -q, y0, y1, { col: C.limeGrey, sides: 'lrftu' });
      F.block('plaster', -q - 0.06, -q + 0.4, -q - 0.06, -q + 0.4, 0.5, 2.45, { col: C.lime, sides: 'lf' }); F.block('plaster', q - 0.4, q + 0.06, -q - 0.06, -q, 0.5, 2.45, { col: C.lime, sides: 'lf' });
      for (const e of both) field(F, [e * (q - 0.17) - 0.13, -q - 0.06], [e * (q - 0.17) + 0.13, -q - 0.06], 0.68, 2.3, [0, -1]);
      // upper storey
      F.panel('plaster', [-w, -w], [w, -w], [0, -1], [[0, 3.1], [2 * w, 3.1], [2 * w, 5.34], [0, 5.34]], { holes: [circle(w, 4.5, 0.4, 16)], t: 0.18, col: C.lime });
      F.panel('plaster', [-w, -w - 0.06], [w, -w - 0.06], [0, -1], circle(w, 4.5, 0.49, 16), { holes: [circle(w, 4.5, 0.4, 16)], t: 0.06, col: C.limeGrey, both: false });
      for (const e of both) F.block('plaster', e * (w - 0.24), e * (w + 0.05), -w - 0.05, -w, 3.5, 5.3, { col: C.limeGrey, sides: 'lrf' });
      F.near(() => { F.panel('plain', [-w, -w - 0.04], [w, -w - 0.04], [0, -1], range(28).map(i => { const a = i * Math.PI / 14, r = 0.57 + 0.12 * Math.abs(Math.sin(i * Math.PI / 4)); return [w + Math.cos(a) * r, 4.5 + Math.sin(a) * r]; }), { holes: [circle(w, 4.5, 0.47, 12)], t: 0.04, col: '#9aa7aa', both: false }); for (const i of range(6)) { const a = i * 60 + 30, r = a * Math.PI / 180; F.curl('plain', [Math.cos(r) * 0.49, -w - 0.06, 4.5 + Math.sin(r) * 0.49], [1, 0], 0.46, a + 60, a - 190, 0.07, 0.08, { col: '#b08d52', n: 4, tip: 0.5 }); } });
    }
    T.roof4(-2.4, 2.4, -2.4, 2.4, 2.72, 2.36, { type: 'hip', ridge: 0, cut: 0.4375, lift: 0.55, out: 0.22, col: C.tileDark, seg: 8, rw: 0.2, rh: 0.24, curls: 1.05 });
    T.roof4(-1.95, 1.95, -1.95, 1.95, 5.05, 1.6, { type: 'hip', ridge: 1, lift: 0.55, out: 0.2, col: C.tileDark, seg: 8, rw: 0.2, rh: 0.24, ends: 0.9, curls: 1 });
    T.lathe('plaster', 0, 0, 6.8, [[0.12, 0], [0.2, 0.14], [0.08, 0.26], [0.13, 0.36], [0, 0.6]], { col: C.limeGrey, n: 8 });
  }

  // ---- side halls (tả mạc, hữu mạc): open to the yard, three bays under two joined roofs, the one towards the front hall narrower
  for (const s of both) {
    const T = K.turn(s * 10, -7.75, s < 0 ? 1 : 3), e = -s, Y = 0.45, R = (a, b) => (e > 0 ? [a, b] : [-b, -a]);      // e·x: along the hall, growing towards the front hall
    T.block('brick', -4.75, 4.75, -3.2, 3.2, 0, Y - 0.1, { sides: 'lrfb' }); T.block('stone', -4.78, 4.78, -3.23, 3.23, Y - 0.1, Y, { col: STEP, topMat: 'terra', floor: 1 }); T.stairs(-1.3, 1.3, -3.2, Y, { rise: 0.15, run: 0.3, col: STEP, cheek: 0 }); T.floor(rect(-4.5, 4.5, -2.7, 2.7), 3.2);
    for (const [a, b, d, y, h, end] of [[-4.75, 1.5, 3.2, 2.55, 2.05, -1], [1.5, 4.75, 2.8, 2.55, 1.75, 1]]) {
      const [u0, u1] = R(a, b), f = d - 0.6, g = y + h * (0.6 / d) ** 1.12; T.roof4(u0, u1, -d, d, y, h, { type: 'gable', col: C.tile, ends: 0, seg: 8, rw: 0.2, rh: 0.22, sag: 0.05, curve: 1.06 });
      T.panel('plaster', [u0, f], [u1, f], [0, 1], [[0, Y], [u1 - u0, Y], [u1 - u0, g - 0.02], [0, g - 0.02]], { t: 0.24, col: C.lime }); T.wall(u0, u1, f - 0.24, f, Y, 3);
      T.gableWall(e * end * 4.6, -f, f, Y, g, h + y - g, e * end, { mat: 'brick', t: 0.28, up: -0.1, step: 0, cap: null, back: C.lime }); if (end < 0) T.gableWall(e * 1.46, -f, f, 2.64, g, h + y - g, e, { mat: 'brick', t: 0.2, up: -0.1, step: 0, cap: null, solid: 0 });
      T.block('wood', u0 + 0.1, u1 - 0.1, -f - 0.07, -f + 0.07, g - 0.24, g - 0.04, { col: C.lim, sides: 'fbtu' });
      for (const x of end < 0 ? [-4.4, -1.5, 1.3] : [4.4]) pier(T, e * x, -f, Y, g - 0.32, 0.32, []); if (end < 0) for (const [x, w, y0, y1] of [[-1.5, 0.08, g - 0.22, g - 0.02], [1.38, 0.13, 2.46, 2.66]]) T.block('wood', e * x - w, e * x + w, -f, f, y0, y1, { col: C.lim, sides: 'lrtu' });
    }
    // yellow wooden tables and benches; short pillars with lanterns and bonsai in front of the hall
    T.near(() => {
      for (const x of [-3, 0, 2.9]) { const a = e * x, q = x > 2 ? 0.1 : 0.3; T.block('wood', a - 0.9, a + 0.9, q - 0.4, q + 0.4, Y + 0.7, Y + 0.76, { col: '#f0b75c', sides: 'lrfbtu', solid: 1 }); for (const i of both) { for (const j of both) T.block('wood', a + i * 0.8 - 0.035, a + i * 0.8 + 0.035, q + j * 0.32 - 0.035, q + j * 0.32 + 0.035, Y, Y + 0.7, { col: '#d99f4a', sides: 'lrfb' }); T.block('wood', a - 0.85, a + 0.85, q + i * 0.72 - 0.14, q + i * 0.72 + 0.14, Y + 0.4, Y + 0.45, { col: '#f0b75c', sides: 'lrfbtu' }); for (const j of both) T.block('wood', a + j * 0.7 - 0.04, a + j * 0.7 + 0.04, q + i * 0.72 - 0.11, q + i * 0.72 + 0.11, Y, Y + 0.4, { col: '#d99f4a', sides: 'lrfb' }); } T.wall(a - 0.9, a + 0.9, q - 0.82, q + 0.82, Y, Y + 0.8); }
      for (const x of [-2.1, 2.1]) T.pot(x, -4.3, 0.037, 0.85, { col: '#a99f8c', plant: 'sau', size: 0.13 });
    });
    for (const x of [-3.6, 3.6]) lantern(T, x, -4.35);
  }

  // ---- yard: incense burner on the axis between two boxes for joss paper, flag poles, clipped pines in basins, a rockery
  K.block('stone', -0.75, 0.75, -6.95, -5.45, 0, 0.16, { col: C.stoneDark }); K.burner(0, -6.2, 0.16, 1.28, '#a8a293');
  for (const s of both) {
    tube(K, 'stone', range(9).map(i => { const a = -0.9 + i * 0.62; return [s * (0.62 + Math.cos(a) * 0.2), -6.2, 1.38 + Math.sin(a) * 0.24]; }), () => 0.05, { col: '#a8a293' });
    K.block('plain', s * 1.95 - 0.45, s * 1.95 + 0.45, -6.55, -5.85, 0.22, 1.15, { col: '#25272a', solid: 1 }); K.block('plain', s * 1.95 - 0.5, s * 1.95 + 0.5, -6.6, -5.8, 1.15, 1.22, { col: '#383b3f' }); for (const a of both) for (const b of both) K.block('plain', s * 1.95 + a * 0.38 - 0.03, s * 1.95 + a * 0.38 + 0.03, -6.2 + b * 0.28 - 0.03, -6.2 + b * 0.28 + 0.03, 0, 0.22, { col: '#25272a', sides: 'lrfb' });
    K.lathe('plain', s * 3.4, -6.2, 0, [[0.16, 0], [0.16, 0.14], [0.04, 0.16], [0.025, 7], [0.05, 7.05], [0, 7.15]], { col: '#c9ccce', n: 6 }); K.wall(s * 3.4 - 0.05, s * 3.4 + 0.05, -6.25, -6.15, 0, 3);
    for (const [v, z] of [[-13.6, 0.43], [-19, 0.48]]) { K.lathe('stone', s * 4.75, v, 0, [[0.62, 0], [0.7, 0.14], [0.88, 0.53], [0.92, 0.63], [0.8, 0.63], [0.78, 0.56], [0, 0.56]], { col: '#b0a996', n: 13 }); K.wall(s * 4.75 - 0.65, s * 4.75 + 0.65, v - 0.65, v + 0.65, 0, 1.2); K.tree(s * 4.75, v, z, 'tung', 0.54); }
  }
  K.near(() => {
    const cloth = (u0, d, y, w, h, colours) => { const n = colours.length * 2 - 1, X = (i, j, q) => K.X(u0 + d * w * i / n, -6.2 + Math.sin(i / n * 5.5 + j / n * 1.2) * 0.09 * i / n + q, y - h * j / n - 0.12 * (i / n) ** 2); for (const i of range(n)) for (const j of range(n)) { const c = lin(colours[Math.min(i, j, n - 1 - i, n - 1 - j)]); for (const g of both) { const N = K.dir(0, g); K.m('plain').quad(X(i, j + 1, g * 0.006), X(i + 1, j + 1, g * 0.006), X(i + 1, j, g * 0.006), X(i, j, g * 0.006), null, c, [N[0], 0, N[1]]); } } };
    cloth(-3.43, -1, 6.9, 1.5, 1.5, ['#c9281e', '#2f7d3b', '#e8c02c', '#2c4fa0', '#d8d8d0']); cloth(3.43, 1, 6.9, 1.5, 1, ['#d2261b', '#d2261b', '#d2261b']);
    // rockery: rough stones on a pedestal
    K.block('stone', -6.1, -4.7, -10.7, -9.5, 0, 0.4, { col: '#b0a996' }); K.block('stone', -6.16, -4.64, -10.76, -9.44, 0.4, 0.5, { col: STEP }); K.wall(-6.1, -4.7, -10.7, -9.5, 0, 1.4);
    for (const [u, v, r, h, n] of [[-5.4, -10.1, 0.38, 1.25, 7], [-5.75, -10.25, 0.27, 0.8, 6], [-5.05, -9.95, 0.27, 0.95, 6], [-5.3, -10.45, 0.2, 0.45, 5], [-5.65, -9.8, 0.22, 0.6, 5]]) K.lathe('stone', u, v, 0.48, [[r, 0], [r * 1.08, h * 0.2], [r * 0.72, h * 0.42], [r * 0.85, h * 0.62], [r * 0.4, h * 0.85], [0, h]], { col: '#8b8a84', n, flat: true, turn: h * 5 });
  });

  // ---- front hall (tiền tế): five bays and two end bays, open; five low steps over the whole front
  const light = (skip = 99) => Object.assign(K.turn(0, 0, 0), { post: (u, v, a, b, r, o) => { if (Math.abs(u) < skip) K.post(u, v, a, b, r, { ...o, n: 8 }); } });      // the kit with simpler columns, none inside the end walls
  const V = light(5).hall({ u0: -5.4, u1: 5.4, v0: 0.9, v1: 7.1, base: 0.8, lip: 0.9, baseMat: 'brick', kerb: STEP, H: 2.95, bays: [1.1, 1.6, 1.45, 2.5, 1.45, 1.6, 1.1], r: 0.14, wood: RED, front: 'open', back: 'open', left: 'plaster', right: 'plaster', wallCol: C.lime, altar: false, steps: [], roof: { over: 1.15, h: 3.35, tg: 0.6, lift: 0.85, out: 0.25, col: C.tileOld, under: '#6b2f20', rw: 0.3, rh: 0.42, ends: 1, curls: 0, curve: 1.14, seg: 16 } }), Y = V.Y, top = V.top;
  K.stairs(-6, 6, 0, Y, { rise: 0.134, run: 0.4, col: STEP });
  for (const s of both) for (const v of [0.9, 7.1]) pier(K, s * 5.42, v, Y, 3.48, 0.56, v < 1 ? [[0, -1], [s, 0], [-s, 0]] : [[s, 0]]);
  for (const s of both) for (const [d, l] of [[0, 1.65], [0.3, 0.75]]) K.curl('plaster', [s * (6.78 - d * 2), -0.48 + d * 2, V.roof.y + 0.8 + d * 0.4], [s, -1], l, d ? 60 : 24, d ? 200 : 168, d ? 0.15 : 0.22, d ? 0.22 : 0.3, { col: C.limeGrey, tip: 0.24, bend: 1.7 });      // only the front corners curl up: the rear ones lie under the eaves of the rear hall
  // ridge: two dragons and a flaming sun; small figures on the sloping ridges
  const ry = V.roof.y + V.roof.h + 0.34, star = (r, k) => range(24).map(i => { const a = i / 24 * 2 * Math.PI, q = i % 2 ? r : r * (k + 0.28 * Math.max(0, Math.sin(a))); return [1 + Math.cos(a) * q, ry + 0.75 + Math.sin(a) * q]; });
  K.near(() => {
    for (const s of both) dragon(K, (t) => [s * (3.15 - 2.35 * t), 4, ry + 0.18 + 0.2 * (1 - Math.cos(t * 4 * Math.PI)) * (0.6 + 0.4 * t) + Math.max(0, t - 0.8) * 1.6], -s, 0.15, 'plaster', '#b3a27c', '#8fa0a0', 14);
    K.lathe('plaster', 0, 4, ry - 0.03, [[0.42, 0], [0.34, 0.12], [0.16, 0.24], [0.2, 0.36]], { col: '#8fa0a0', n: 10 });
  });
  K.panel('plaster', [-1, 3.96], [1, 3.96], [0, -1], star(0.36, 1.35), { t: 0.08, col: '#c58a4a' }); K.panel('plaster', [-1, 3.92], [1, 3.92], [0, -1], circle(1, ry + 0.75, 0.29, 16), { t: 0.16, col: '#b9482f' });
  K.near(() => { for (const g of both) for (const b of both) for (const [u, v, k] of [[3.72, 0.8, 0.24], [3.8, 1.45, 0.24], [5.2, 3.2, 0.42]]) { const p = [g * u, 4 + b * v], y = V.roof.at(...p) + k; K.block('plaster', p[0] - 0.15, p[0] + 0.15, p[1] - 0.15, p[1] + 0.15, y - 0.1, y + 0.16, { col: C.limeGrey }); K.blob('plaster', p[0], p[1], y + 0.28, [0.1, 0.17, 0.1], { col: C.limeGrey, n: 5, k: 3 }); K.blob('plaster', p[0] + g * 0.06, p[1] + b * 0.06, y + 0.46, [0.09, 0.08, 0.09], { col: C.limeGrey, n: 5, k: 3 }); } });
  // inside: altar with two bronze cranes, incense table, carpet, big drum on a stand, lacquered boards without words
  K.near(() => {
    K.altar(0, 6.35, Y, 2.1, { d: 0.75, h: 1.2 }); K.block('plain', -0.75, 0.75, 4.75, 5.25, Y + 0.05, Y + 0.9, { col: '#6f1c13', topCol: '#a8742c', solid: 1 }); K.art(ART.altar, [-0.75, 4.735], [0.75, 4.735], Y + 0.05, Y + 0.9, [0, -1]); K.lathe('plain', 0, 5, Y + 0.9, [[0.09, 0], [0.06, 0.05], [0.17, 0.16], [0.15, 0.26], [0.18, 0.3], [0, 0.27]], { col: BRONZE, n: 10 }); K.flat(-0.95, 0.95, 0.1, 4.5, Y + 0.014, '#a3271f'); for (const s of both) { K.flat(s * 2.1 - 0.5, s * 2.1 + 0.5, 0.6, 7.6, Y + 0.014, '#a3271f'); crane(K, s * 1.2, 4.4, Y, -s); }
    const d = [3.55, 1.75]; tube(K, 'plain', range(7).map(i => [d[0], d[1] - 0.5 + i / 6, Y + 1.2]), (t) => 0.37 + 0.11 * Math.sin(Math.PI * t), { col: '#93261a', n: 13 }); for (const g of both) K.panel('plain', [d[0] - 0.5, d[1] + g * 0.51], [d[0] + 0.5, d[1] + g * 0.51], [0, g], circle(0.5, Y + 1.2, 0.38, 16), { t: 0.02, col: '#dcc79c', both: false });
    for (const g of both) { for (const k of both) K.block('wood', d[0] + k * 0.4 - 0.04, d[0] + k * 0.4 + 0.04, d[1] + g * 0.34 - 0.04, d[1] + g * 0.34 + 0.04, Y, Y + 1.25, { col: RED }); K.block('wood', d[0] - 0.44, d[0] + 0.44, d[1] + g * 0.34 - 0.03, d[1] + g * 0.34 + 0.03, Y + 0.7, Y + 0.8, { col: RED, sides: 'fbtu' }); } K.wall(d[0] - 0.48, d[0] + 0.48, d[1] - 0.5, d[1] + 0.5, Y, Y + 1.6);
    for (const [a, b] of [[-1.05, 1.05], [-2.6, -1.4], [1.4, 2.6]]) K.art(ART.board, [a, V.vs[1] - 0.2], [b, V.vs[1] - 0.2], top - 0.3, top + 0.35, [0, -1], { both: true });
    for (const i of range(5)) K.art(ART.dragon, [V.us[i + 1] + 0.14, 6.98], [V.us[i + 2] - 0.14, 6.98], top - 0.62, top - 0.26, [0, -1], { count: i === 2 ? 5 : 3, both: true });
  });

  // ---- rear hall (hậu cung), front part: closed by panel doors, the middle one open; three altars with thrones
  const Z = light().hall({ u0: -6.2, u1: 6.9, v0: 8.9, v1: 16.3, base: 0.8, lip: 0.9, baseMat: 'brick', kerb: STEP, H: 3.25, bays: [2.3, 2.5, 2.8, 2.5, 3], rows: [0, 0.7, 1], r: 0.15, wood: RED, front: ['doors', 'doors', 'open', 'doors', 'doors'], back: null, left: 'plaster', right: 'plaster', wallCol: C.lime, altar: false, steps: [], roof: { over: 0.75, h: 3.85, tg: 0.6, lift: 0.8, out: 0.3, col: C.tile, under: '#6b2f20', rw: 0.28, rh: 0.4, ends: 0.9, curls: 1.1, seg: 14 } });
  for (const s of both) { K.block('plaster', s * 5.28, s * 5.52, 7.1, 8.9, Y, 3.2, { col: C.lime, solid: 1 }); K.art(ART.doors, [s * 1.2, 9], [s * 1.2, 10.2], Y + 0.14, Y + 2.35, [-s, 0], { both: true }); K.wall(s * 1.17, s * 1.23, 9, 10.2, Y, Y + 2.3); } K.floor(rect(-5.4, 5.4, 7.1, 8.9), 3.4);
  K.block('wood', -6.2, 6.9, 16.2, 16.3, Y, 4.05, { col: RED, sides: 'f' }); K.block('plaster', -6.2, 6.9, 16.3, 16.5, Y, 4, { col: C.lime, sides: 'lrb', solid: 1 });
  K.near(() => { for (const [u, w] of [[0, 2.2], [-2.65, 1.9], [2.65, 1.9]]) { K.altar(u, 14.75, Y, w, { d: 0.7, h: 1.1 }); throne(K, u, 15.65, Y); } K.flat(-0.9, 0.9, 9.1, 14.1, Y + 0.014, '#a3271f'); for (const [a, b] of [[-1.15, 1.15], [-3.6, -1.7], [1.7, 3.6]]) K.art(ART.dragon, [a, 14.02], [b, 14.02], top + 0.05, top + 0.5, [0, -1], { count: 4, both: true }); });

  // ---- roofs of both halls from inside: boards behind the gables, corner rafters under the seams
  for (const [R, c, w, U, D, r, lift, out, p] of [[V.roof, 0, 4, 6.55, 4.25, 3.92, 0.85, 0.25, 1.14], [Z.roof, 0.35, 12.6, 7.3, 4.45, 4.54, 0.8, 0.3, 1.12]]) K.near(() => {
    const y = (q) => R.y + R.h * q ** p, edge = [0.58, 0.68, 0.78, 0.89, 1];
    for (const s of both) {
      const u = c + s * (r - 0.45); K.panel('wood', [u, w - 3], [u, w + 3], [-s, 0], [...edge.map(q => [3 - D * (1 - q), y(q) + 0.02]), ...edge.slice(0, 4).reverse().map(q => [3 + D * (1 - q), y(q) + 0.02])], { t: 0.05, col: '#6b2f20', both: false, rim: false }); K.flat(u, c + s * (r + 0.1), w - D * 0.41, w + D * 0.41, y(0.6), '#3a1c14', -1);
      for (const b of both) K.sweep('wood', range(6).map(i => { const q = 0.07 + i * 0.186, k = out * (1 - q) ** 2; return [c + s * (U + (r - U) * q + k), w + b * (D * (1 - 0.6 * q) + k), y(0.6 * q) + lift * (1 - q) ** 2 - 0.29]; }), 0.14, 0.17, { col: RED });
    }
  });

  // ---- rear hall, stem and back part: nothing is known about the inside → closed walls
  const st = K.m('tiled'), hi = 6.7, lo = 3.4, front = (y) => 17.05 - 4.45 * ((y - Z.roof.y) / Z.roof.h) ** (1 / 1.12), B = { y: 3.55, h: 3.75 }, back = (y) => 19.55 + 4.2 * ((y - B.y) / B.h) ** (1 / 1.12);
  K.block('brick', -4.5, 4.5, 17.24, 19.56, 0, 0.8, { sides: 'lrt', topMat: 'stone', topCol: STEP, solid: 1, floor: 1 }); K.block('plaster', -3.9, 3.9, 16.4, 20.6, 0.8, 3.6, { col: C.lime, sides: 'lr', solid: 1 });
  for (const s of both) { const c = lin(C.tile), P = (a, t) => { const y = lo + (hi - lo) * t ** 1.1, f = front(Math.max(y, Z.roof.y)) - 0.15, b = back(Math.max(y, B.y)) + 0.15; return K.X(s * 4.75 * (1 - t), f + (b - f) * a, y); }; st.grid(P, 4, 6, { col: c, face: [0, 1, 0], uv: (a, t) => [a * (3 + 7 * t) / 1.2, t * 4.7] }); K.m('plain').quad(K.X(s * 4.75, 17.1, lo - 0.13), K.X(s * 4.75, 19.7, lo - 0.13), K.X(s * 4.75, 19.7, lo), K.X(s * 4.75, 17.1, lo), null, lin(C.limeDark), [K.dir(s, 0)[0], 0, K.dir(s, 0)[1]]); K.flat(s * 3.9, s * 4.75, 17.1, 19.7, lo - 0.13, C.limDark, -1); }
  K.sweep('plaster', [[0, front(hi) - 0.1, hi - 0.05], [0, back(hi) + 0.1, hi - 0.05]], 0.26, 0.34, { col: C.limeGrey, caps: false });
  K.block('brick', -7.1, 7.8, 19.6, 27.9, 0, 0.7, { sides: 'lrfb' }); K.block('stone', -7.14, 7.84, 19.56, 27.94, 0.7, 0.8, { col: STEP }); K.floor(rect(-7.1, 7.8, 19.6, 27.9), 0.8); K.wall(-7.1, 7.8, 19.6, 27.9, -0.2, 0.45); K.block('plaster', -6.2, 6.9, 20.5, 27, 0.8, 4.05, { col: C.lime, sides: 'lrfb', solid: 1 });
  for (const u of [-6.2, -2.9, 0.35, 3.6, 6.9]) K.block('plaster', u - 0.2, u + 0.2, 26.9, 27.07, 0.8, 4, { col: C.limeGrey, sides: 'lrb' }); for (const [a, b] of [[0.8, 1.15], [3.72, 3.84]]) K.block('plaster', -6.27, 6.97, 20.43, 27.09, a, b, { col: C.limeGrey, sides: 'lrfbtu' });
  K.roof4(-7.15, 7.85, 19.55, 27.95, B.y, B.h, { tg: 0.6, lift: 0.8, out: 0.3, col: C.tile, rw: 0.28, rh: 0.4, ends: 0.9, curls: 1.1, seg: 14 });

  // ---- laterite wall round both sides and the back; it leaves the path on the left open
  K.fence([[-14.8, -12.2], [-14.8, 30.6], [14.8, 30.6], [14.8, -19.4], [11.2, -19.4]], 1.9, { t: 0.45, capCol: C.tileDark }); for (const [u, v] of [[-14.8, 30.6], [14.8, 30.6], [14.8, -19.4], [-14.8, -12.2]]) { K.block('laterite', u - 0.36, u + 0.36, v - 0.36, v + 0.36, 0, 2.3); K.lathe('plaster', u, v, 2.3, [[0.62, 0], [0.62, 0.09], [0, 0.42]], { col: C.limeGrey, n: 4, flat: true, turn: Math.PI / 4 }); }

  // ---- three low houses outside the wall (use unknown → plain)
  for (const [u, v, k, w, d] of [[-25.25, -7.25, 1, 7.5, 6.5], [23.5, -9.6, 3, 7.8, 6.1], [23.35, -0.9, 3, 6.2, 6.3]]) {
    const T = K.turn(u, v, k), a = w / 2 - 0.5, b = d / 2 - 0.6; T.block('stone', -w / 2, w / 2, -d / 2, d / 2, 0, 0.18, { col: STEP, floor: 1 }); T.block('plaster', -a, a, -b, b, 0.18, 2.85, { col: C.limeGrey, sides: 'fb', solid: 1 });
    T.roof4(-w / 2, w / 2, -d / 2 - 0.1, d / 2 + 0.1, 2.5, 2, { type: 'gable', col: k === 1 ? C.tile : C.tileNew, ends: 0, seg: 6, rw: 0.18, rh: 0.2, sag: 0.03, curve: 1.03, edges: false }); for (const s of both) T.gableWall(s * a, -b, b, 0.16, 2.88, 1.6, s, { mat: 'plaster', t: 0.2, col: C.limeGrey, up: -0.12, step: 0, cap: null });
    T.art(ART.doors, [-0.9, -b - 0.014], [0.9, -b - 0.014], 0.2, 2.35, [0, -1]); for (const s of both) T.art(ART.lattice, [s * 2 - 0.5, -b - 0.014], [s * 2 + 0.5, -b - 0.014], 1.1, 2.2, [0, -1], { col: '#8a7a68' });
  }

  // ---- trees: old lim trees all around, two large light-green crowns beside the front hall
  for (const [u, v, z] of LIM) K.tree(u, v, z, 'lim'); for (const [u, v] of [[-16.2, 5], [12, 4]]) K.tree(u, v, 1.75, 'xacu');
}

/** Short pillar with a lantern on top. */
function lantern(K, u, v) {
  const b = (a, y0, y1, col = C.lime) => K.block('plaster', u - a, u + a, v - a, v + a, y0, y1, { col, sides: 'lrfbtu' }); b(0.24, 0, 0.16, C.limeGrey); b(0.15, 0.16, 0.95); b(0.22, 0.95, 1.03, C.limeGrey); b(0.17, 1.03, 1.4); b(0.25, 1.4, 1.46, C.limeGrey);
  K.lathe('plaster', u, v, 1.46, [[0.32, 0], [0.12, 0.17], [0.05, 0.2], [0.07, 0.27], [0, 0.36]], { col: C.limeGrey, n: 4, flat: true, turn: Math.PI / 4 }); K.wall(u - 0.2, u + 0.2, v - 0.2, v + 0.2, 0, 1.5);
  for (const [a, c] of [[0, -1], [0, 1], [1, 0], [-1, 0]]) K.sheet(K.m('plain'), [u + a * 0.182 - c * 0.09, v + c * 0.182 - a * 0.09], [u + a * 0.182 + c * 0.09, v + c * 0.182 + a * 0.09], 1.09, 1.33, [a, c], null, '#3a322a');
}
/** Bronze crane standing on a tortoise; d: the way it looks along u. */
function crane(K, u, v, y, d) {
  const o = { col: BRONZE, n: 6, k: 4 }; K.blob('plain', u, v, y + 0.14, [0.3, 0.14, 0.22], o); K.blob('plain', u + d * 0.33, v, y + 0.17, [0.1, 0.07, 0.07], o); for (const s of both) tube(K, 'plain', [[u, v + s * 0.05, y + 0.24], [u - d * 0.03, v + s * 0.05, y + 0.6], [u, v + s * 0.05, y + 0.95]], () => 0.018, { col: BRONZE, n: 5 });
  K.blob('plain', u - d * 0.04, v, y + 1.05, [0.26, 0.13, 0.12], o); K.curl('plain', [u - d * 0.2, v, y + 1.03], [-d, 0], 0.3, -5, -55, 0.16, 0.05, { col: BRONZE, n: 3 });
  tube(K, 'plain', [[u + d * 0.14, v, y + 1.08], [u + d * 0.28, v, y + 1.25], [u + d * 0.24, v, y + 1.45], [u + d * 0.2, v, y + 1.62], [u + d * 0.27, v, y + 1.75]], (t) => 0.055 - 0.025 * t, { col: BRONZE, n: 6 }); K.blob('plain', u + d * 0.3, v, y + 1.77, [0.07, 0.05, 0.045], o); tube(K, 'plain', [[u + d * 0.33, v, y + 1.77], [u + d * 0.55, v, y + 1.72]], (t) => 0.02 * (1 - t) + 0.004, { col: BRONZE, n: 4 }); K.wall(u - 0.3, u + 0.3, v - 0.22, v + 0.22, y, y + 1.6);
}
/** Red and gilt throne on a high stand behind an altar. */
function throne(K, u, v, y) {
  const s = y + 1.15; K.block('plain', u - 0.6, u + 0.6, v - 0.38, v + 0.42, y, s, { col: '#6f1c13', solid: 1 }); K.block('plain', u - 0.64, u + 0.64, v - 0.42, v + 0.44, s, s + 0.05, { col: '#a8742c' }); K.block('plain', u - 0.42, u + 0.42, v - 0.28, v + 0.32, s + 0.05, s + 0.36, { col: '#8f2a1b' }); K.art(ART.altar, [u - 0.42, v - 0.295], [u + 0.42, v - 0.295], s + 0.05, s + 0.36, [0, -1]);
  K.panel('plain', [u - 0.36, v + 0.24], [u + 0.36, v + 0.24], [0, -1], arch(0, 0.72, s + 0.36, s + 1.15, 'low', 8), { t: 0.06, col: '#a8742c' }); K.art(ART.dragon, [u - 0.29, v + 0.22], [u + 0.29, v + 0.22], s + 0.42, s + 1.1, [0, -1]);
  tube(K, 'plain', range(9).map(i => { const a = Math.PI * i / 8; return [u + Math.cos(a) * 0.46, v - 0.22 + Math.sin(a) * 0.46, s + 0.72 + Math.sin(a) * 0.1]; }), () => 0.04, { col: GILT, n: 6 }); for (const k of both) { K.lathe('plain', u + k * 0.44, v - 0.2, s + 0.36, [[0.03, 0], [0.05, 0.16], [0.03, 0.34]], { col: '#8f2a1b', n: 6 }); K.blob('plain', u + k * 0.46, v - 0.27, s + 0.73, [0.07, 0.07, 0.09], { col: GILT, n: 7, k: 4 }); }
}
