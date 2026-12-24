// Nhà thờ Sơn Tây (phố Lê Lợi): a front with two square flat-topped towers, a low gable with a round rose ornament between them, a pointed door;
// behind it a nave under one long tiled roof that goes round over the apse, and a small side building on each side.
// u: right, v: into the church; (0, 0) is the middle of the front, which looks west into the yard. Heights are taken from the proportions of a photograph.
import { C, ART, arch, artUV, circle } from './kit.js';
import { TILE_M } from './art.js';
import { lin } from '../townkit.js';
import { PAT, patUV } from '../landkit.js';

export const WORDS = [['GIÁO XỨ SƠN TÂY', '#0e0e10', '#e2261b']];

const WALL = '#cfd2d0', TRIM = '#eeeeea', IN = [1.22, 1.18, 1.09], VAULT = [1.72, 1.67, 1.54], GREY = '#9a9da0', DARK = '#39403d', DOOR = '#85564f', DOOR2 = '#6e453d', DOOR3 = '#97655a', PEW = [0.35, 0.18, 0.13], ROOF = '#b9bbb8', GOLD = '#d9a63c', RED = [0.5, 0.1, 0.07], BRONZE = '#42341f';
const Y = 0.75, Y2 = 1.09;                              // floor of the nave, floor of the chancel
const W = 6.6, T = 0.5, NAVE = 21.2, DEEP = 6;          // half width outside, thickness of the walls, end of the straight walls, depth of the apse behind it
const EAVE = 6.3, RIDGE = 10, OVER = 0.5;               // roof: its lower edge, its ridge, how far it sticks out
const LINES = [3.4, 6.73, 10.06, 13.23, 16.4];          // rows of columns; behind the last one the chancel begins
const rect = (a, b, c, d) => [[a, c], [b, c], [b, d], [a, d]];
const box = (s0, s1, y0, y1) => [[s0, y0], [s1, y0], [s1, y1], [s0, y1]];      // outline of a wall or a square opening
const flat = (K, du, dv) => { const d = K.dir(du, dv); return [d[0], 0, d[1]]; };      // direction on the site → direction in the world
const oval = (x, a) => Math.sqrt(Math.max(0, 1 - (x / a) ** 2));

// ------------------------------------------------------------------ small tools
/** Moulding along a path (its outer side is on the right hand of the way); prof = [[how far out, height], …] from bottom to top, mitred at the corners. */
function band(K, mat, path, prof, { col = TRIM, closed = false } = {}) {
  const n = path.length, e = closed ? n : n - 1, m = K.m(mat), k = TILE_M[mat] || 1, c = lin(col);
  const N = Array.from({ length: e }, (_, i) => { const a = path[i], b = path[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[1] - a[1]) / l, (a[0] - b[0]) / l]; });
  const at = (i, o) => { const q = N[closed ? (i + e - 1) % e : Math.max(0, i - 1)], r = N[closed ? i % e : Math.min(e - 1, i)], s = o / (1 + q[0] * r[0] + q[1] * r[1]), p = path[i % n]; return [p[0] + (q[0] + r[0]) * s, p[1] + (q[1] + r[1]) * s]; };
  for (let i = 0, along = 0; i < e; i++) {
    const L = Math.hypot(path[(i + 1) % n][0] - path[i][0], path[(i + 1) % n][1] - path[i][1]), d = K.dir(...N[i]);
    for (let j = 0; j < prof.length - 1; j++) { const [o0, y0] = prof[j], [o1, y1] = prof[j + 1]; m.quad(K.X(...at(i, o0), y0), K.X(...at(i + 1, o0), y0), K.X(...at(i + 1, o1), y1), K.X(...at(i, o1), y1), [along / k, y0 / k, (along + L) / k, y1 / k], c, [d[0] * (y1 - y0), o0 - o1, d[1] * (y1 - y0)]); }
    along += L;
  }
}
/** Profiles: a strong cornice from y0 to y1 that sticks out by p, the foot of a wall, foot and head of a pilaster. */
const cornice = (y0, y1, p) => { const h = y1 - y0; return [[-0.12, y0], [p * 0.16, y0], [p * 0.16, y0 + h * 0.2], [p * 0.3, y0 + h * 0.26], [p * 0.34, y0 + h * 0.4], [p * 0.52, y0 + h * 0.52], [p * 0.82, y0 + h * 0.62], [p * 0.82, y0 + h * 0.8], [p, y0 + h * 0.88], [p, y1], [-0.2, y1 + 0.03]]; };
const plinth = (y1, p) => [[p, 0], [p, y1 - 0.16], [p * 0.8, y1 - 0.1], [p * 0.62, y1 - 0.08], [p * 0.5, y1], [0, y1]];
const foot = (y) => [[0.05, y], [0.05, y + 0.12], [0.02, y + 0.17], [0, y + 0.2]], head = (y) => [[0, y - 0.36], [0.03, y - 0.34], [0.03, y - 0.3], [0, y - 0.28], [0.01, y - 0.2], [0.07, y - 0.1], [0.07, y], [0, y]];
/** Flat pilaster on a wall that stands on v = 0 of the kit and looks to −v. */
function pilaster(K, u, w, y0, y1, p = 0.13) {
  const path = [[u - w / 2, 0.02], [u - w / 2, -p], [u + w / 2, -p], [u + w / 2, 0.02]];
  K.block('plaster', u - w / 2, u + w / 2, -p, 0.02, y0, y1, { col: TRIM, sides: 'lrf' }); band(K, 'plaster', path, foot(y0)); band(K, 'plaster', path, head(y1));
}
/** Raised frame round a pointed opening o (outline made by arch), w wide, p in front of the wall. */
function frame(K, mat, A, B, n, [s0, s1, y0, ys], w, p, { col = TRIM, seg = 8 } = {}) {
  const out = arch(s0 - w, s1 + w, y0, ys, 'pointed', seg), hole = arch(s0, s1, y0, ys, 'pointed', seg), e = (P) => [P[0] + n[0] * p, P[1] + n[1] * p];
  K.panel(mat, e(A), e(B), n, [...out.slice(1), out[0], hole[0], ...hole.slice(1).reverse()], { t: p, col, both: false });
}
const cut = (o, y, g) => o.flatMap((a, i) => { const b = o[(i + 1) % o.length], p = g * (a[1] - y) >= 0, q = g * (b[1] - y) >= 0, r = p !== q ? [[a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]), y]] : []; return p ? [a, ...r] : r; });
/** Fills an opening (convex outline in [s, y] on A → B) with a part [x0, x1, y0, y1] of a carved picture, repeated every `step` metres upwards, q behind the wall. */
function fill(K, id, A, B, n, out, q, { part = [0.12, 0.88, 0.02, 0.48], step = 0.8, col = '#ffffff' } = {}) {
  const L = Math.hypot(B[0] - A[0], B[1] - A[1]), d = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], N = K.dir(...n), m = K.m('art'), [u0, v0, u1, v1] = artUV(id), c = lin(col), ss = out.map(p => p[0]), a = Math.min(...ss), w = Math.max(...ss) - a, ys = out.map(p => p[1]), lo = Math.min(...ys), hi = Math.max(...ys);
  for (let y = lo; y < hi - 0.01; y += step) {
    const o = cut(cut(out, y, 1), y + step, -1), P = o.map(([s, h]) => K.X(A[0] + d[0] * s - n[0] * q, A[1] + d[1] * s - n[1] * q, h)), U = o.map(([s, h]) => [u0 + (u1 - u0) * (part[0] + (part[1] - part[0]) * (s - a) / w), v0 + (v1 - v0) * (part[2] + (part[3] - part[2]) * (h - y) / step)]);
    for (let i = 1; i < o.length - 1; i++) m.tri(P[0], P[i], P[i + 1], U[0], U[i], U[i + 1], c, [N[0], 0, N[1]]);
  }
}
/** Pointed window with coloured panes: dark from outside, bright from inside. */
const glass = (K, A, B, n, out, q) => { fill(K, ART.glass, A, B, n, out, q, { col: '#7f8c96' }); fill(K, ART.glass, A, B, [-n[0], -n[1]], out, -q - 0.02, { col: [1.7, 1.7, 1.7] }); };
/** Standing robed figure, s metres high, looking to −v; no face, nothing in the hands. */
function figure(K, u, v, y, s, col) {
  const c = lin(col), R = [0.19, 0.175, 0.155, 0.14, 0.14, 0.15, 0.158, 0.14, 0.055], o = { col, n: 9, k: 6 };
  K.m('plain').grid((a, t) => { const q = a * 2 * Math.PI, i = Math.min(7.999, t * 8), j = Math.floor(i), r = (R[j] + (R[j + 1] - R[j]) * (i - j)) * s * (1 + 0.07 * Math.cos(q * 8) * (1 - t)); return K.X(u + Math.cos(q) * r, v + Math.sin(q) * r * 0.72, y + t * 0.83 * s); }, 24, 8, { col: c, from: K.X(u, v, y + s * 0.4) });
  K.blob('plain', u, v - 0.01 * s, y + 0.905 * s, [0.06 * s, 0.085 * s, 0.07 * s], o); K.blob('plain', u, v - 0.05 * s, y + 0.86 * s, [0.04 * s, 0.06 * s, 0.04 * s], { col, n: 7, k: 4 });
  // sleeves: round tubes bent at the elbow, the hands before the chest
  for (const g of [-1, 1]) {
    const S = [0.115, 0.01, 0.745], E = [0.24, -0.02, 0.5], H = [0.03, -0.17, g > 0 ? 0.6 : 0.54], P = (t) => S.map((z, i) => z * (1 - t) ** 2 + 2 * E[i] * t * (1 - t) + H[i] * t * t), at = ([a, b, h]) => K.X(u + g * a * s, v + b * s, y + h * s);
    K.m('plain').grid((q, t) => {
      const p = P(t), d = P(t + 0.01).map((z, i) => z - p[i]), l = Math.hypot(...d), T3 = d.map(z => z / l), k = Math.hypot(T3[0], T3[2]), e = [T3[2] / k, 0, -T3[0] / k], f = [T3[1] * e[2], T3[2] * e[0] - T3[0] * e[2], -T3[1] * e[0]], r = 0.062 * Math.sqrt(Math.min(1, (1 - t) * 9)), a = q * 2 * Math.PI;
      return at(p.map((z, i) => z + (e[i] * Math.cos(a) + f[i] * Math.sin(a)) * r));
    }, 9, 10, { col: c, from: at(P(0.5)) });
  }
}

export default function* build(K) {      // (step by step: Town.steps)
  K.glow(0, -11, 10, { flood: [280, 38] });
  yard(K); yield; front(K); yield; for (const s of [-1, 1]) { tower(K, s); yield; } body(K); yield; inside(K); yield; K.near(() => { furniture(K); highAltar(K); });
  K.info(3.9, -1.7, 1.2, 'Đọc về nhà thờ Sơn Tây', 'Nhà thờ Sơn Tây', 'nhathosontay');
}

// ------------------------------------------------------------------ yard
// The yard towards phố Lê Lợi as Street View showed it in May 2026: a stone fence with gothic rails, the gate standing open, a straight red path to the door, two fan palms, clipped conifers
const STONE = '#b3ab99', STONE_L = '#c0b8a6', STONE_D = '#807968', IRON = '#4a4139', FENCE = -28.2, SIDE = [-6.1, 5.2];      // line of the street fence; where it ends on the left (passage Ngõ 4 beside it) and on the right
function yard(K) {
  const pink = [0.92, 1.62, 2.5], pale = [0.72, 1.85, 3.0], red = [0.98, 1.16, 1.72], [L, R] = SIDE;
  K.ground('terra', [[-11.8, -14], [R, -14], [R, -12.4], [13.6, -12.4], [13.6, 30.4], [-11.8, 30.4]], 0.034, pink); K.ground('terra', rect(L, R, FENCE, -14), 0.034, pink); K.ground('terra', rect(-9.2, 5.6, -30.2, FENCE), 0.034, pink); K.ground('pave', rect(-9.2, 5.6, -33.2, -29.9), 0.015);      // the last piece lies under the pavement of the map and the asphalt: it only fills what they leave open
  K.ground('cement', rect(-9.2, L - 0.1, FENCE, -14), 0.0345, '#e2ddd1');      // Ngõ 4
  for (const [a, b, c] of [[-1.25, -0.72, pale], [-0.72, 0.72, red], [0.72, 1.25, pale]]) K.ground('terra', rect(a, b, -28.9, -1.9), 0.038, c);
  streetFence(K); railWall(K, [L, FENCE + 0.36], [L, -14.1]); railWall(K, [R, FENCE + 0.36], [R, -12.5]); railWall(K, [R + 0.3, -12.5], [13.4, -12.5]);
  for (const s of [-1, 1]) greenStrip(K, s);
  // trees read off the satellite picture and Street View; the ones among the houses of the street belong to the map
  K.tree(-3.7, -29.75, 1.4, 'xacu'); K.tree(24.4, -9, 0.9, 'xacu');
  K.block('stone', -6.15, -5.2, -29.95, -29.4, 0, 0.3, { col: '#a5a298', solid: 1 }); for (const [a, b, h] of [[-6.1, -5.72, 1.42], [-5.66, -5.25, 1.62]]) { K.block('plaster', a, b, -29.88, -29.47, 0.3, h, { col: '#b9bcb6', sides: 'lrfb' }); K.block('plaster', a - 0.03, b + 0.03, -29.91, -29.44, h, h + 0.05, { col: '#d2d3cd' }); K.near(() => { K.box(a + 0.04, b - 0.04, -29.895, -29.88, 0.4, h - 0.08, '#aeb2ac'); K.box(b - 0.09, b - 0.06, -29.905, -29.895, 0.8, 0.95, '#55585a'); }); } K.wall(-6.15, -5.2, -29.95, -29.4, 0, 1.65);
  K.fence([[-11.6, -13.8], [-11.6, 6]], 1.9, { mat: 'plaster', col: WALL, cap: 'slab', t: 0.24 });
  for (const v of [-11, -5.6, 0.4]) K.tree(-10.3, v, 0.72, 'sau');
  K.block('stone', 9.9, 13.2, -11.9, -1.6, 0, 0.16, { col: GREY, topMat: 'lawn' });
  for (const v of [-10.6, -7.3, -4]) K.tree(11.5, v, 1, 'tung');
  K.near(() => { for (let i = 0; i < 5; i++) { const v = -10.5 + i * 2.1; K.blob('lawn', 10.55, v, 0.55, [0.5, 0.52, 0.5], { col: [0.8, 0.95, 0.7], n: 10, k: 7 }); K.wall(10.2, 10.9, v - 0.35, v + 0.35, 0, 1); } });
}
/** Pillar of grey-beige stone: moulded foot, a pointed field on each side of the shaft, a cap with four little gables under a spire. */
function gothicPillar(K, u, v) {
  const q = (h, y0, y1, col = STONE, sides = 'lrfb') => K.block('plaster', u - h, u + h, v - h, v + h, y0, y1, { col, sides }), P = [[u - 0.36, v - 0.36], [u + 0.36, v - 0.36], [u + 0.36, v + 0.36], [u - 0.36, v + 0.36]];
  q(0.44, 0, 0.13, STONE_D, 'lrfbt'); q(0.36, 0.13, 0.84); band(K, 'plaster', P, [[0, 0.76], [0.05, 0.8], [0.05, 0.86], [-0.08, 0.96]], { col: STONE_L, closed: true }); q(0.285, 0.9, 2.98); q(0.41, 3.04, 3.12, STONE_L, 'lrfbtu'); band(K, 'plaster', P, [[-0.08, 2.86], [-0.02, 2.94], [0.05, 3.04]], { col: STONE_L, closed: true });
  K.lathe('plaster', u, v, 3.12, [[0.46, 0], [0.41, 0.08], [0.33, 0.42], [0.07, 1.02], [0.085, 1.05], [0.05, 1.1], [0, 1.18]], { col: STONE, n: 4, flat: true, turn: Math.PI / 4 });
  K.near(() => { for (let k = 0; k < 4; k++) {
    const F = K.turn(u, v, k), n = [0, -1], out = arch(0.08, 0.38, 1.06, 2.4, 'pointed', 6), hole = arch(0.115, 0.345, 1.1, 2.4, 'pointed', 6); F.panel('plaster', [-0.23, -0.297], [0.23, -0.297], n, [...out.slice(1), out[0], hole[0], ...hole.slice(1).reverse()], { t: 0.012, col: STONE_L, both: false });
    F.panel('plaster', [-0.15, -0.36], [0.15, -0.36], n, [[0, 3.13], [0.3, 3.13], [0.3, 3.36], [0.15, 3.56], [0, 3.36]], { t: 0.18, col: STONE_L, both: false }); F.panel('plain', [-0.15, -0.364], [0.15, -0.364], n, arch(0.105, 0.195, 3.16, 3.33, 'pointed', 4), { t: 0.004, col: '#2c2823', both: false, rim: false });
  } });
  K.wall(u - 0.38, u + 0.38, v - 0.38, v + 0.38, 0, 3.6);
}
/** Flat iron strip along points [s, y] in the plane b = 0 of the kit, seen from both sides. */
function strip(K, pts, w, col = IRON) {
  const m = K.m('plain'), c = lin(col), N = K.dir(0, -1), n0 = [N[0], 0, N[1]], n1 = [-N[0], 0, -N[1]];
  for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i], pts[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = -(b[1] - a[1]) / l * w / 2, y = (b[0] - a[0]) / l * w / 2; for (const [g, n] of [[-0.008, n0], [0.008, n1]]) m.quad(K.X(a[0] - x, g, a[1] - y), K.X(b[0] - x, g, b[1] - y), K.X(b[0] + x, g, b[1] + y), K.X(a[0] + x, g, a[1] + y), null, c, n); }
}
/** Bars with pointed arches that cross each other above them: from s0 to s1, feet at y0, springing line ys, points at y1. */
function gothicRail(K, s0, s1, y0, ys, y1, step = 0.16) {
  const n = Math.max(3, Math.round((s1 - s0) / step)), p = (s1 - s0) / n, h = y1 - ys, w = 0.022;
  for (let i = 1; i < n; i++) { const s = s0 + i * p; K.block('plain', s - w / 2, s + w / 2, -w / 2, w / 2, y0, ys, { col: IRON, sides: 'lrfb' }); }
  for (let i = -1; i <= n - 1; i++) { const a = s0 + i * p, o = arch(a, a + 2 * p, ys, ys, 'pointed', 6, h).slice(2).filter(q => q[0] > s0 - 1e-6 && q[0] < s1 + 1e-6); strip(K, o, 0.024); }
}
/** The fence on the street: four pillars, stone foot with lozenges, rails; the two leaves of the gate; a cloth high over it. */
function streetFence(K) {
  const [L, R] = SIDE, V = FENCE; for (const u of [L, -2.1, 2.1, R]) gothicPillar(K, u, V);
  for (const [a, b] of [[L + 0.3, -2.4], [2.4, R - 0.3]]) {
    const F = K.sub(a, V, 1, 0), w = b - a; K.block('plaster', a, b, V - 0.15, V + 0.15, 0, 0.68, { col: STONE, sides: 'fb' }); K.block('plaster', a, b, V - 0.21, V + 0.21, 0, 0.1, { col: STONE_D, sides: 'fbt' }); K.block('plaster', a, b, V - 0.21, V + 0.21, 0.68, 0.78, { col: STONE_L, sides: 'fbtu' }); K.wall(a, b, V - 0.16, V + 0.16, 0, 2.6);
    for (const s of [0.03, w / 2, w - 0.03]) K.block('plain', a + s - 0.035, a + s + 0.035, V - 0.035, V + 0.035, 0.78, 2.7, { col: IRON, sides: 'lrfb' }); K.block('plain', a, b, V - 0.035, V + 0.035, 2.64, 2.71, { col: IRON, sides: 'fbtu' });
    K.near(() => {
      for (const y of [0.84, 1.98]) K.block('plain', a, b, V - 0.02, V + 0.02, y, y + 0.045, { col: IRON, sides: 'fbtu' }); gothicRail(F, 0.07, w / 2 - 0.035, 0.84, 2.02, 2.62); gothicRail(F, w / 2 + 0.035, w - 0.07, 0.84, 2.02, 2.62);
      const st = [[0, 0.12], [0.09, 0.045], [0.36, 0], [0.09, -0.045], [0, -0.12], [-0.09, -0.045], [-0.36, 0], [-0.09, 0.045]];
      for (const g of [-1, 1]) for (const c of [w * 0.25, w * 0.75]) {
        const h = w * 0.25 - 0.09, W = K.turn(a + c, V + g * 0.15, g < 0 ? 0 : 2), N = K.dir(0, g), m = K.m('plaster'); for (const [s0, s1, y0, y1] of [[-h, h, 0.56, 0.62], [-h, h, 0.15, 0.21], [-h, -h + 0.05, 0.21, 0.56], [h - 0.05, h, 0.21, 0.56]]) W.block('plaster', s0, s1, -0.028, 0, y0, y1, { col: STONE_L, sides: 'lrftu' });
        st.forEach((p, i) => { const q = st[(i + 1) % 8]; m.tri(W.X(p[0], 0, 0.385 + p[1]), W.X(q[0], 0, 0.385 + q[1]), W.X(0, -0.06, 0.385), [0, 0], [0.1, 0], [0.05, 0.1], lin(STONE_L), [N[0], 0, N[1]]); });
      }
    });
  }
  // the two leaves, open into the yard: a sheet with a pierced row at the foot, bars and arches, an ogee on top
  for (const s of [-1, 1]) {
    const a = 1.33, w = 1.66, G = K.sub(s * 1.76, V + 0.08, -s * Math.cos(a), Math.sin(a)), top = (t) => 2.72 + 0.3 * (1 - Math.abs(2 * t - 1)) ** 1.6 + 0.07 * Math.sin(Math.PI * t), iron = { col: IRON };
    for (const [x0, x1] of [[0, 0.07], [w - 0.07, w]]) G.block('plain', x0, x1, -0.035, 0.035, 0.06, 2.74, iron); G.sweep('plain', Array.from({ length: 13 }, (_, i) => [w * i / 12, 0, top(i / 12) - 0.03]), 0.07, 0.07, iron); G.block('plain', 0, w, -0.02, 0.02, 0.1, 0.92, { ...iron, sides: 'fbtu' }); G.block('plain', 0, w, -0.03, 0.03, 0.9, 0.98, iron); G.wall(0, w, -0.06, 0.06, 0, 2.6);
    K.near(() => {
      for (const y of [1.12, 2.0, 2.6]) G.block('plain', 0.04, w - 0.04, -0.025, 0.025, y, y + 0.045, { ...iron, sides: 'fbtu' }); gothicRail(G, 0.07, w - 0.07, 0.98, 2.05, 2.6, 0.15); G.block('plain', w / 2 - 0.02, w / 2 + 0.02, -0.02, 0.02, 0.98, 2.95, { ...iron, sides: 'lrfb' });
      for (const g of [-1, 1]) for (let i = 0; i < 6; i++) { const c = w * (i + 0.5) / 6; G.panel('plain', [c - 0.1, g * 0.024], [c + 0.1, g * 0.024], [0, g], [[0.1, 0.62], [0.135, 0.665], [0.12, 0.7], [0.1, 0.685], [0.08, 0.7], [0.065, 0.665]], { t: 0.002, col: '#a8958a', both: false, rim: false }); G.block('plain', c - 0.11, c + 0.11, g * 0.02, g * 0.03, 0.16, 0.2, { col: '#5d5248' }); }
    });
  }
  // plain green cloth between two thin poles behind the gate pillars, higher than the spires
  const m = K.m('plain'), d = K.dir(0, -1), Z = V + 0.42; for (const s of [-1, 1]) K.lathe('plain', s * 2.42, Z, 0, [[0.025, 0], [0.025, 5.1]], { col: '#8c8f8e', n: 6 });
  for (const [u0, u1, y0, y1, col, q] of [[-2.4, 2.4, 4.22, 5.02, '#1b6c5d', 0], [-2.38, -1.75, 4.26, 4.98, '#2f79a8', 0.03], [1.85, 2.38, 4.26, 4.98, '#2f79a8', 0.03]]) for (const g of [1, -1]) { const c = lin(col); m.grid((x, t) => { const u = u0 + (u1 - u0) * x; return K.X(u, Z - 0.018 * Math.sin(u * 5.3) * (1 - 0.5 * t) - g * (0.006 + q), y0 + (y1 - y0) * t - 0.07 * (1 - (u / 2.4) ** 2)); }, Math.max(3, Math.round((u1 - u0) * 3)), 1, { col: (x) => c.map(z => z * (1 + 0.05 * Math.sin((u0 + (u1 - u0) * x) * 5.3))), face: [d[0] * g, 0, d[1] * g] }); }
}
/** Wall with rails between small rounded piers, from A to B: the rails hang down a little from pier to pier. */
function railWall(K, A, B) {
  const l = Math.hypot(B[0] - A[0], B[1] - A[1]), F = K.sub(...A, (B[0] - A[0]) / l, (B[1] - A[1]) / l), n = Math.max(1, Math.round(l / 3.4)), w = l / n, top = (t) => 2.24 - 0.2 * Math.sin(Math.PI * t), N = F.dir(0, -1);
  F.block('plaster', 0, l, -0.11, 0.11, 0, 0.76, { col: STONE, sides: 'fb' }); F.block('plaster', 0, l, -0.17, 0.17, 0.76, 0.84, { col: '#d2ccbd', sides: 'fbtu' }); F.wall(0, l, -0.12, 0.12, 0, 2.2);
  for (let i = 0; i <= n; i++) { F.block('plaster', i * w - 0.16, i * w + 0.16, -0.185, 0.185, 0, 2.3, { col: STONE, sides: 'lrfb' }); F.lathe('plaster', i * w, 0, 2.3, [[0.25, 0], [0.25, 0.06], [0.2, 0.15], [0.09, 0.22], [0, 0.24]], { col: STONE_L, n: 4, flat: true, turn: Math.PI / 4 }); }
  for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) { const s = (t) => i * w + 0.16 + (w - 0.32) * t, a = j / 4, b = (j + 1) / 4; K.S.pat.quad(F.X(s(a), 0, 0.84), F.X(s(b), 0, 0.84), F.X(s(b), 0, top(b)), F.X(s(a), 0, top(a)), patUV(PAT.bars), [2.2, 1.55, 1.45], [N[0], 0, N[1]]); }
  K.near(() => { for (let i = 0; i < n; i++) F.sweep('plain', Array.from({ length: 7 }, (_, j) => [i * w + 0.16 + (w - 0.32) * j / 6, 0, top(j / 6) - 0.02]), 0.09, 0.05, { col: '#7d7464', caps: false }); });
}
/** One open flower that faces away from its bush: five petals round a darker heart. turn: the side it grows on; up: how far it leans to the sky. */
function bloom(K, u, v, h, r, col, turn, up = 0.4) {
  const c = Math.cos(up), s = Math.sin(up), ct = Math.cos(turn), st = Math.sin(turn);
  for (let j = 0; j < 5; j++) { const a = j * 1.2566 + turn, x = Math.cos(a) * r * 0.6, y = Math.sin(a) * r * 0.6; K.blob('plain', u - st * x - ct * s * y, v + ct * x - st * s * y, h + c * y, [r * 0.42, r * 0.42, r * 0.42], { col, n: 6, k: 3 }); }
  K.blob('plain', u + ct * c * r * 0.26, v + st * c * r * 0.26, h + s * r * 0.26, [r * 0.32, r * 0.32, r * 0.32], { col: '#c8607f', n: 5, k: 3 });
}
/** Strip of lawn beside the path with a low green fence, a fan palm near the street, clipped conifers and flowering shrubs. */
function greenStrip(K, s) {
  const a = s < 0 ? SIDE[0] + 0.35 : 2.95, b = s < 0 ? -2.95 : SIDE[1] - 0.3, v0 = -26.6, v1 = -15.6, c = (a + b) / 2, green = [0.75, 3.1, 0.95], edge = s < 0 ? b : a;
  K.block('stone', a, b, v0, v1, 0, 0.13, { col: '#cbbfae', topMat: 'lawn' }); for (const [A, B, n] of [[[edge, v0], [edge, v1], [-s, 0]], [[a, v0], [b, v0], [0, -1]], [[a, v1], [b, v1], [0, 1]]]) K.pat(A, B, 0.132, 0.62, n, PAT.spikes, 0.75, green); K.wall(a, b, v0 - 0.05, v1 + 0.05, 0, 1.1);
  fanPalm(K, c + s * 0.15, -24, 5.1); K.tree(c, -20.4, 0.62, 'tung'); if (s > 0) K.tree(c + 0.3, -17, 0.5, 'tung'); else K.tree(c - 0.1, -17.2, 0.46, 'sau');      // on the left a tall shrub in flower, seen from the passage
  K.near(() => { for (let i = 0; i < 7; i++) {      // round bushes along the edge, every third one higher and in flower
    const v = v0 + 0.9 + i * 1.55, u = c - s * (0.6 + 0.2 * Math.sin(i * 2.3)), big = i % 3 === 1, at = (k) => [u + Math.sin(i * 5 + k * 2.4) * 0.2, v + Math.cos(i * 3.7 + k * 2.9) * 0.26, big ? 0.34 + k * 0.24 : 0.28 + (k % 2) * 0.16, 0.33 - k * 0.03]; for (let k = 0; k < (big ? 4 : 2); k++) { const [x, y, h, r] = at(k); K.blob('lawn', x, y, h, [r, 0.27, r], { col: [0.7 + k * 0.1, 0.85 + k * 0.1, 0.55], n: 6, k: 4 }); }
    if (big) for (let k = 0; k < 9; k++) { const p = k * 2.4 + i, up = 0.1 + 0.9 * ((k * 0.37 + i * 0.3) % 1), [x, y, h, r] = at(3 - k % 3); bloom(K, x + Math.cos(p) * Math.cos(up) * r, y + Math.sin(p) * Math.cos(up) * r, h + Math.sin(up) * 0.27, 0.06, k % 4 ? '#e58aa6' : '#f6e9e6', p, up); }      // on the skin of the bush, not beside it
  }
  if (s < 0) for (let k = 0; k < 12; k++) { const p = k * 2.4, h = 2.05 + 0.85 * ((k * 0.37) % 1), q = 0.74 - 0.5 * Math.abs(h - 2.4); bloom(K, c - 0.1 + Math.cos(p) * q, -17.2 + Math.sin(p) * q, h - 0.12, 0.07, k % 3 ? '#e793ab' : '#f3d6da', p); } });
}
/** Fan palm (cọ): a rough trunk, a crown of folded fans on long stalks; the lowest hang down and are dry. H: height of the heart of the crown. */
function fanPalm(K, u, v, H) {
  const m = K.m('plain'), O = K.X(u, v, H), leaves = 21, ribs = 9; K.tube('plaster', [[u, v, 0], [u + 0.05, v, H * 0.35], [u - 0.03, v + 0.04, H * 0.7], [u, v, H]], 0.2, { col: '#756753', n: 9, size: (t) => 1.1 - 0.35 * t }); K.lathe('plaster', u, v, H - 1.1, [[0.15, 0], [0.27, 0.3], [0.3, 0.75], [0.16, 1.15], [0, 1.2]], { col: '#5f4c37', n: 9 });
  for (let i = 0; i < leaves; i++) {
    const t = i / (leaves - 1), az = i * 2.39996, el = 1.25 - 2.15 * t ** 0.85, D = [Math.cos(az) * Math.cos(el), Math.sin(el), Math.sin(az) * Math.cos(el)], S = [-Math.sin(az), 0, Math.cos(az)], stalk = 0.75 + 0.35 * Math.sin(Math.PI * t), len = 1.12 + 0.14 * Math.sin(i * 7.7), dry = Math.max(0, (t - 0.84) / 0.16), g = 0.8 + 0.35 * ((i * 0.618) % 1);
    const col = [0.06 + 0.2 * dry, 0.15 + 0.05 * dry, 0.032 + 0.05 * dry].map(x => x * g), P = (d, s, y) => O.map((o, k) => o + D[k] * d + S[k] * s + (k === 1 ? y : 0)), C = P(stalk, 0, -0.1 * stalk), nor = [D[0] * 0.45, 0.89, D[2] * 0.45];
    const both = (a, b, c, k) => { const cc = col.map(x => x * k); for (const q of [[a, b, c], [a, c, b]]) for (const p of q) m.vert(p, nor, [0, 0], cc); }, at = (j, r, drop) => { const a = (j / ribs - 0.5) * 2.9; return P(stalk + Math.cos(a) * r, Math.sin(a) * r, -0.1 * stalk - drop); };
    both(P(0, -0.02, 0), P(0, 0.02, 0), C, 1.3);
    for (let j = 0; j < ribs; j++) { const a = at(j, len * 0.55, 0.05), b = at(j + 1, len * 0.55, 0.05), e = at(j + 0.5, len * (1.1 + 0.08 * Math.sin(j * 5 + i)), 0.36 + 0.14 * Math.sin(j * 3 + i)), f = at(j + 0.5, len * 0.58, -0.03); both(C, a, f, 0.72); both(C, f, b, 1.12); both(a, e, b, j % 2 ? 0.86 : 1.05); }
  }
}

// ------------------------------------------------------------------ front: one wall with the door and two niches, cornice, sign, gable
function front(K) {
  const A = [-W, 0], B = [W, 0], n = [0, -1], door = [W - 1.2, W + 1.2, Y + 0.01, 3.12], niche = (s) => [W + s * 4.9 - 0.525, W + s * 4.9 + 0.525, 2.1, 4.09];
  K.panel('plaster', A, B, n, box(0, 2 * W, 0, 7), { t: T, col: WALL, both: false, holes: [arch(...door, 'pointed', 12), arch(...niche(-1), 'pointed', 8), arch(...niche(1), 'pointed', 8)] });
  K.near(() => K.panel('plain', [-3.2, T], [3.2, T], [0, 1], box(0, 6.4, 0, 6.5), { col: IN, both: false, rim: false, holes: [arch(2, 4.4, Y + 0.01, 3.12, 'pointed', 12)] }));
  for (const s of [-1, 1]) K.wall(s * 1.2, s * 3.3, 0, T, 0, 7);
  band(K, 'plaster', [[-W, 3.4], [-W, 0], [-1.58, 0]], plinth(0.9, 0.2)); band(K, 'plaster', [[1.58, 0], [W, 0], [W, 3.4]], plinth(0.9, 0.2));
  band(K, 'plaster', [[-W, 3.6], [-W, 0], [W, 0], [W, 3.6]], cornice(6.36, 7, 0.42));
  for (const s of [-1, 1]) for (const u of [3.47, 3.99, 5.81, 6.33]) pilaster(K, s * u, 0.42, 0.9, 6.36);
  // moulded surround in two steps, steps of dark stone with a red carpet
  frame(K, 'plaster', A, B, n, door, 0.36, 0.1, { seg: 12 }); frame(K, 'plaster', A, B, n, door, 0.17, 0.19, { seg: 12 });
  for (let i = 0; i < 5; i++) {
    const y = (i + 1) * 0.15, v = i < 4 ? -1.9 + i * 0.32 : -0.62, far = i < 4 ? -0.5 : 0.12;
    K.block('stone', -3.2, 3.2, v, far, y - 0.15, y - 0.04, { col: DARK, sides: 'lrf' }); K.block('stone', -3.24, 3.24, v - 0.035, far, y - 0.04, y, { col: '#454d49', sides: 'lrftu' }); K.floor(rect(-3.24, 3.24, v - 0.035, i < 4 ? v + 0.32 : 0.6), y);
    K.box(-0.8, 0.8, v - 0.045, i < 4 ? v + 0.3 : 0.5, y - 0.142, y + 0.008, '#a3201b');
  }
  K.wall(-3.2, 3.2, -1.2, 0, -0.2, 0.4);
  // timber door: the pointed head is fixed, the two leaves stand open into the church
  const top = arch(door[0], door[1], 0, door[3], 'pointed', 12).slice(2), w = { col: DOOR };
  K.panel('wood', [-W, 0.26], [W, 0.26], n, top, { t: 0.08, col: DOOR, rim: false }); K.block('wood', -1.2, 1.2, 0.2, 0.4, 3.04, 3.2, { col: DOOR2 });
  for (let i = -3; i <= 3; i++) { const x = i * 0.32, h = 3.12 + Math.sqrt(Math.max(0, 5.76 - (1.2 + Math.abs(x)) ** 2)); K.block('wood', x - 0.03, x + 0.03, 0.21, 0.26, 3.2, h - 0.02, { col: DOOR2, sides: 'lrf' }); }
  for (const y of [3.75, 4.3]) { const x = Math.sqrt(5.76 - (y - 3.12) ** 2) - 1.2; K.block('wood', -x, x, 0.22, 0.26, y - 0.03, y + 0.03, { col: DOOR2, sides: 'ftu' }); }
  for (const s of [-1, 1]) {
    const L = K.sub(s * 1.17, 0.34, -s * Math.cos(1.2), Math.sin(1.2)); L.block('wood', 0, 1.13, -0.035, 0.035, Y + 0.02, 3.04, w); L.wall(0, 1.13, -0.06, 0.06, Y, 3);
    for (const f of [-1, 1]) for (let r = 0; r < 5; r++) for (const c of [0.31, 0.82]) L.block('wood', c - 0.19, c + 0.19, f * 0.035, f * 0.06, Y + 0.14 + r * 0.44, Y + 0.48 + r * 0.44, { col: DOOR3, sides: f < 0 ? 'lrftu' : 'lrbtu' });
  }
  // niches, almost black inside, each with a standing figure of dark bronze
  for (const s of [-1, 1]) {
    const c = s * 4.9, o = niche(s), k = lin('#17130f'), up = (x) => o[3] + Math.sqrt(Math.max(0, 1.1025 - (0.525 + Math.abs(x)) ** 2)), at = (a) => [1.05 * a - 0.525, 0.1 + 0.68 * oval(2 * a - 1, 1)], m = K.m('plain');
    m.grid((a, t) => { const [x, d] = at(a); return K.X(c + x, d, 2.1 + (up(x) - 2.1) * t); }, 8, 1, { col: k, face: flat(K, 0, -1) }); m.grid((a, t) => { const [x, d] = at(a); return K.X(c + x, 0.1 + (d - 0.1) * t, up(x) - 0.012); }, 8, 1, { col: k, face: [0, -1, 0] });
    frame(K, 'plaster', A, B, n, o, 0.13, 0.07); K.block('plaster', c - 0.72, c + 0.72, -0.2, 0.7, 1.96, 2.105, { col: TRIM, sides: 'lrftu' }); K.block('plaster', c - 0.56, c + 0.56, -0.13, 0, 1.8, 1.96, { col: TRIM, sides: 'lrfu' });
    K.near(() => { K.block('plain', c - 0.36, c + 0.36, 0.04, 0.62, 2.105, 2.26, { col: '#3a2f22' }); figure(K, c, 0.33, 2.26, 1.95, BRONZE); });
  }
  // the sign under the cornice
  K.block('plain', -3.34, 3.34, -0.27, -0.1, 5.58, 6.38, { col: '#0a0a0b' }); K.text([-3.24, -0.283], [3.24, -0.283], 5.62, 6.34, n, 0);
  // low gable between the towers: moulded edges, small steps under them, rose, two diamond vents, stone cross
  const g = [[0, 7], [5.8, 7], [5.8, 7.42], [2.9, 11], [0, 7.42]], slope = 3.58 / 2.9, vent = (x) => [[x, 8.02], [x + 0.13, 8.2], [x, 8.38], [x - 0.13, 8.2]];
  K.panel('plaster', [-2.9, 0.06], [2.9, 0.06], n, g, { t: 0.4, col: WALL, holes: [circle(2.9, 8.6, 0.8, 24), vent(1.35), vent(4.45)] });
  for (const s of [-1, 1]) K.sheet(K.m('plain'), [s * 1.35, 0.2], [s * 1.75, 0.2], 7.98, 8.42, n, null, '#1b1d1e');
  for (const [w1, h, d] of [[0.62, 0.1, 0.09], [0.52, 0.12, -0.02]]) K.sweep('plaster', [[-3.02, 0.26, 7.42 - 0.12 * slope + d], [0, 0.26, 11.02 + d * 1.3], [3.02, 0.26, 7.42 - 0.12 * slope + d]], w1, h, { col: TRIM });
  for (const s of [-1, 1]) for (let i = 0; i < 8; i++) { const x = 2.72 - i * 0.33, y = 11 - x * slope; for (const [q, h0, h1] of [[0.14, 0.34, 0.12], [0.07, 0.48, 0.34]]) K.block('plaster', s * x - q, s * x + q, 0, 0.08, y - h0, y - h1, { col: TRIM, sides: 'lrfu' }); }
  const ring = (r, v, w, h, mat, col) => K.sweep(mat, [...circle(0, 8.6, r, 24), [r, 8.6]].map(([u, y]) => [u, v, y]), w, h, { col, caps: false });
  ring(0.78, 0.05, 0.2, 0.14, 'plaster', TRIM); K.panel('plain', [-0.8, 0.2], [0.8, 0.2], n, circle(0.8, 8.6, 0.8, 24), { t: 0.02, col: '#f6f3ea', rim: false, both: false }); ring(0.68, 0.15, 0.08, 0.05, 'plain', GOLD); ring(0.2, 0.14, 0.08, 0.05, 'plain', GOLD);
  for (const a of [1, -1]) for (let i = -2; i <= 2; i++) { const q = i * 0.27, l = Math.sqrt(0.7 ** 2 - q * q) * Math.SQRT1_2, e = q * Math.SQRT1_2; K.sweep('plain', [[-l - a * e, 0.165, 8.6 - a * l + e], [l - a * e, 0.165, 8.6 + a * l + e]], 0.05, 0.045, { col: GOLD, caps: false }); }
  K.block('stone', -0.2, 0.2, 0.06, 0.46, 10.95, 11.18, { col: TRIM }); K.block('stone', -0.075, 0.075, 0.19, 0.33, 11.18, 12, { col: '#f4f3ee' }); K.block('stone', -0.29, 0.29, 0.19, 0.33, 11.57, 11.72, { col: '#f4f3ee' });
}

// ------------------------------------------------------------------ the two towers: three stages, flat top with an open parapet
function tower(K, s) {
  const c = s * 4.9, side = s > 0 ? 'r' : 'l', inner = s > 0 ? 'l' : 'r', louvre = { part: [0.12, 0.88, 0.02, 0.5], step: 1.25, col: '#5a5f60' };
  K.block('plaster', c - 1.7, c + 1.7, T, 3.4, 0, 7, { col: WALL, sides: side }); K.near(() => K.block('plain', c - 1.7, c + 1.7, T, 3.4, 0, 7, { col: IN, sides: inner + 'b' })); K.wall(c - 1.72, c + 1.72, -0.18, 3.4, 0, 18.3);
  { const S = K.turn(s * W, 1.7, s > 0 ? 1 : 3); for (const u of [-1.45, 1.45]) pilaster(S, u, 0.42, 0.9, 6.36); }
  // [foot, foot of the cornice, top, half width at the pilasters, foot and point of the windows, how far the cornice sticks out]
  for (const [y0, y1, y2, h, w0, w1, p] of [[7, 12.02, 12.6, 1.7, 8.7, 11.3, 0.32], [12.6, 16.2, 16.9, 1.58, 13.12, 16.02, 0.42]]) {
    const b = h - 0.1, R = rect(c - h, c + h, 1.7 - h, 1.7 + h);
    for (let k = 0; k < 4; k++) {
      const F = K.turn(c, 1.7, k), A = [-b, -b], B = [b, -b], n = [0, -1], win = [-0.53, 0.53].map(u => [b + u - 0.375, b + u + 0.375, w0, w1 - 0.65]);
      F.panel('plaster', A, B, n, box(0, 2 * b, y0, y1 + 0.05), { t: 0.26, col: WALL, both: false, holes: win.map(o => arch(...o, 'pointed', 8)) });
      for (const o of win) { fill(F, ART.louvre, A, B, n, arch(...o, 'pointed', 8), 0.17, louvre); frame(F, 'plaster', A, B, n, o, 0.1, 0.05); }
      F.block('plaster', -1.08, 1.08, -b - 0.12, -b, w0 - 0.13, w0, { col: TRIM, sides: 'lrftu' });
    }
    for (const a of [-1, 1]) for (const d of [-1, 1]) { const u = c + a * (h - 0.21), v = 1.7 + d * (h - 0.21), q = rect(u - 0.21, u + 0.21, v - 0.21, v + 0.21); K.block('plaster', u - 0.21, u + 0.21, v - 0.21, v + 0.21, y0, y1, { col: TRIM, sides: 'lrfb' }); band(K, 'plaster', q, head(y1), { closed: true }); band(K, 'plaster', q, foot(y0 + 0.42), { closed: true }); }
    band(K, 'plaster', R, [[0.07, y0], [0.07, y0 + 0.3], [0.03, y0 + 0.36], [0.03, y0 + 0.42], [-0.12, y0 + 0.42]], { closed: true }); band(K, 'plaster', R, cornice(y1, y2, p), { closed: true });
  }
  K.block('plaster', c - 1.6, c + 1.6, 0.1, 3.3, 16.8, 16.96, { col: ROOF, sides: 't' });
  for (let k = 0; k < 4; k++) { const F = K.turn(c, 1.7, k); F.panel('plaster', [-1.4, -1.5], [1.4, -1.5], [0, -1], box(0, 2.8, 16.94, 18.12), { t: 0.2, col: TRIM, holes: [0, 1, 2, 3].map(i => box(0.17 + i * 0.64, 0.71 + i * 0.64, 17.22, 17.94)) }); F.block('plaster', -1.6, -1.22, -1.6, -1.22, 16.94, 18.16, { col: TRIM, sides: 'lrfb' }); }
  band(K, 'plaster', rect(c - 1.55, c + 1.55, 0.15, 3.25), [[-0.3, 18.1], [0.1, 18.1], [0.12, 18.16], [0.12, 18.3], [-0.3, 18.3], [-0.3, 18.1]], { closed: true });
}

// ------------------------------------------------------------------ nave, apse and side buildings from outside
const APSE = 24, bend = (a, d) => [Math.cos(a) * (W - d), NAVE + Math.sin(a) * (DEEP - d)], GLASS = [Math.PI / 4, Math.PI * 3 / 4], HALF = 0.1;      // apse: angle a from the right to the left, d inside the outer face
function body(K) {
  const arc = Array.from({ length: APSE + 1 }, (_, i) => bend(Math.PI * i / APSE, 0)), path = [[W, 3.4], ...arc, [-W, 3.4]], ROOM = [[1, 9.4, 11.8, 15.6], [-1, 9.6, 10.2, 16.4]];
  band(K, 'plaster', path, plinth(0.9, 0.16)); band(K, 'plaster', path, cornice(5.78, 6.22, 0.3));
  for (const s of [-1, 1]) {
    const k = K.turn(s * W, 3.4, s > 0 ? 1 : 3), v = (x) => (x - 3.4) * s, A = s > 0 ? [W, 3.4] : [-W, 3.4], B = s > 0 ? [W, NAVE] : [-W, NAVE], n = [s, 0], L = NAVE - 3.4, win = [5.07, 8.4, 17.6, 20].map(x => [x - 3.4 - 0.55, x - 3.4 + 0.55, 1.9, 4.25]);
    K.panel('plaster', A, B, n, box(0, L, 0, 6.45), { t: T, col: WALL, both: false, holes: win.map(o => arch(...o, 'pointed', 8)) }); K.near(() => K.panel('plain', [s * A2, 3.4], [s * A2, NAVE], [-s, 0], box(0, L, 0, 6), { col: IN, both: false, rim: false, holes: win.map(o => arch(...o, 'pointed', 8)) })); K.wall(s * (W - T), s * (W + 0.12), 3.4, NAVE, 0, 6.4);
    for (const o of win) { const out = arch(...o, 'pointed', 8), a = o[0] + 3.4; glass(K, A, B, n, out, 0.24); frame(K, 'plaster', A, B, n, o, 0.14, 0.06); K.block('plaster', s * W, s * (W + 0.12), a - 0.2, a + 1.3, 1.76, 1.9, { col: TRIM }); }
    for (const x of [3.65, 6.73, 10.06, 16.4 + (s < 0 ? 0.25 : 0), 18.8, 21]) pilaster(k, v(x), 0.44, 0.9, 5.78, 0.12);
  }
  // round apse, with an opening on each side of the high altar
  const up = (a, g) => 3.95 + 1.25 * Math.sqrt(Math.max(0, 4 - (1 + Math.abs(a - g) / HALF) ** 2)) / 1.732, cuts = [0, ...GLASS.flatMap(g => [g - HALF, g + HALF]), Math.PI];
  const shell = (mat, d, look, col, top) => cuts.slice(1).forEach((a1, i) => {
    const a0 = cuts[i], g = i % 2 ? GLASS[i >> 1] : 0, seg = g ? 8 : Math.round((a1 - a0) / Math.PI * APSE), at = (x) => a0 + (a1 - a0) * x;
    const piece = (lo, hi) => K.m(mat).grid((x, t) => K.X(...bend(at(x), d), lo + (hi(at(x)) - lo) * t), seg, 1, { col: lin(col), face: flat(K, 0, look), uv: (x, t) => [at(x) * 1.575, (lo + (hi(at(x)) - lo) * t) / 4] });
    if (!g) { piece(0, () => top); return; } piece(0, () => 1.9); piece(top, (a) => up(a, g));
  });
  shell('plaster', 0, 1, WALL, 6.45); shell('plain', T, -1, IN, 5.4);
  for (const g of GLASS) {
    const o = [[g - HALF, 1.9], [g + HALF, 1.9], ...Array.from({ length: 9 }, (_, j) => { const a = g + HALF - 2 * HALF * j / 8; return [a, up(a, g)]; })], M = K.X(...bend(g, 0.25), 3.4);
    o.forEach(([a, y], j) => { const [b, z] = o[(j + 1) % o.length], p = K.X(...bend(a, 0), y), q = K.X(...bend(b, 0), z); K.m('plaster').quad(p, q, K.X(...bend(b, T), z), K.X(...bend(a, T), y), [0, 0, 0.2, 0.1], lin(TRIM), [M[0] - p[0], M[1] - (y + z) / 2, M[2] - p[2]]); });
  }
  for (const a of [0.1, 0.39, 0.61, 0.9].map(x => x * Math.PI)) { const n = [Math.cos(a) * DEEP, Math.sin(a) * W], l = Math.hypot(...n); pilaster(K.sub(...bend(a, 0.03), -n[1] / l, n[0] / l), 0, 0.44, 0.9, 5.78, 0.15); }
  for (let i = 0; i < 12; i++) { const p = bend(Math.PI * i / 12, T / 2), q = bend(Math.PI * (i + 1) / 12, T / 2), l = Math.hypot(q[0] - p[0], q[1] - p[1]); K.sub(...p, (q[0] - p[0]) / l, (q[1] - p[1]) / l).wall(-0.05, l + 0.05, -0.32, 0.27, 0, 6.4); }
  // roof: two slopes from the towers to the apse, then round it; the white wall that closes it between the towers
  const H = RIDGE - EAVE, col = C.tileOrange, w = W + OVER, d = DEEP + OVER, c = lin(col), on = (a, t, y = 0) => K.X(Math.cos(a) * w * (1 - t), NAVE + Math.sin(a) * d * (1 - t), EAVE + H * t + y);
  K.roof4(-w, w, 3.2, NAVE, EAVE, H, { type: 'gable', along: 'v', curve: 1, sag: 0, col, ridgeCol: '#b9674a', ends: 0, edges: false, seg: 24, rw: 0.3, rh: 0.24, under: '#cfcac0' });
  K.m('tiled').grid((x, t) => on(Math.PI * x, t), 28, 7, { col: (x, t) => { const f = 0.92 + 0.08 * Math.sin(Math.round(x * 28) * 5.3 + Math.round(t * 7) * 2.1) - (t < 0.05 ? 0.1 : 0); return c.map(z => z * f); }, face: [0, 1, 0], uv: (x, t) => [x * 17.4, t * 6.2] });
  K.m('wood').grid((x, t) => on(Math.PI * x, t * 0.2, -0.13), 28, 1, { col: lin('#cfcac0'), face: [0, -1, 0] }); K.m('plain').grid((x, t) => on(Math.PI * x, 0, -0.13 + 0.13 * t), 28, 1, { col: c.map(z => z * 0.7), face: flat(K, 0, 1) });
  K.blob('tiled', 0, NAVE, RIDGE + 0.06, [0.24, 0.2, 0.24], { col, n: 10, k: 6 });
  K.panel('plaster', [-3.2, 3.4], [3.2, 3.4], [0, -1], [[0, 6.45], [6.4, 6.45], [6.4, 8.2], [3.2, 9.86], [0, 8.2]], { t: 0.3, col: WALL, both: false }); K.block('plaster', -3.2, 3.2, 0.4, 3.4, 6.5, 7.06, { col: ROOF, sides: 't' });
  K.near(() => { K.block('plain', -3.2, 3.2, T, 3.7, 6.5, 7, { col: VAULT, sides: 'bu' }); K.panel('plain', [-3.2, 3.7], [3.2, 3.7], [0, 1], [[0, 6.5], [6.4, 6.5], [6.4, 8.2], [3.2, 9.8], [0, 8.2]], { col: IN, both: false, rim: false }); });
  // two small openings low in the right slope
  for (const v of [8.4, 14.8]) { const y = EAVE + H * (1 - 5.6 / w); K.block('plaster', 5.25, 5.85, v - 0.3, v + 0.3, y - 0.3, y + 0.42, { col: TRIM, sides: 'rfb' }); K.sheet(K.m('plain'), [5.862, v - 0.2], [5.862, v + 0.2], y - 0.02, y + 0.32, [1, 0], null, '#1d2022'); K.m('tiled').quad(K.X(5.98, v - 0.42, y + 0.36), K.X(5.98, v + 0.42, y + 0.36), K.X(4.7, v + 0.42, y + 0.56), K.X(4.7, v - 0.42, y + 0.56), [0, 0, 0.7, 1], c, [0, 1, 0]); }
  // side buildings: no picture of them → plain walls, flat roofs, closed doors
  for (const [s, e, v0, v1] of ROOM) {
    const a = Math.min(s * W, s * e), b = Math.max(s * W, s * e), k = K.turn(s * e, (v0 + v1) / 2, s > 0 ? 1 : 3), l = v1 - v0, way = s > 0 ? [[a, v0], [b, v0], [b, v1], [a, v1]] : [[b, v1], [a, v1], [a, v0], [b, v0]], win = l > 5 ? [l / 2 - 1.4, l / 2 + 1.4] : [l / 2];
    K.block('plaster', s * W, s * (Math.abs(e) - 0.25), v0, v1, 0, 4.3, { col: WALL, sides: 'fb' }); K.wall(a, b, v0, v1, 0, 4.6); K.block('plaster', a, b, v0, v1, 4.2, 4.34, { col: ROOF, sides: 't' });
    k.panel('plaster', [-l / 2, 0], [l / 2, 0], [0, -1], box(0, l, 0, 4.3), { t: 0.25, col: WALL, both: false, holes: win.map(x => box(x - 0.5, x + 0.5, 1.3, 2.9)) });
    for (const x of win) { fill(k, ART.louvre, [-l / 2, 0], [l / 2, 0], [0, -1], box(x - 0.5, x + 0.5, 1.3, 2.9), 0.16, { part: [0.12, 0.88, 0.02, 0.5], step: 0.8, col: '#9aa29f' }); k.block('plaster', x - l / 2 - 0.62, x - l / 2 + 0.62, -0.1, 0, 1.18, 1.3, { col: TRIM }); }
    band(K, 'plaster', way, plinth(0.5, 0.1)); band(K, 'plaster', way, cornice(3.9, 4.3, 0.24)); band(K, 'plaster', way, [[0, 4.3], [0, 4.55], [0.05, 4.57], [0.05, 4.64], [-0.2, 4.64], [-0.2, 4.3]]);
    const u = (a + b) / 2, z = v0; K.block('stone', u - 0.8, u + 0.8, z - 0.45, z, 0, 0.15, { col: GREY, floor: 1 }); K.block('plaster', u - 0.68, u + 0.68, z - 0.14, z, 0.15, 2.62, { col: TRIM, sides: 'lrftu' }); K.block('wood', u - 0.52, u + 0.52, z - 0.16, z - 0.14, 0.17, 2.46, { col: DOOR, sides: 'lrft' }); K.block('wood', u - 0.015, u + 0.015, z - 0.175, z - 0.16, 0.17, 2.46, { col: '#42170f', sides: 'lrf' });
  }
}

// ------------------------------------------------------------------ inside: floors, columns, arches, vaults
const A0 = 3.13, A1 = 3.57, A2 = W - T, SPRING = 6.1, CAP = 4.1;      // nave side and aisle side of the arcade wall, inner face of the outer wall, foot of the high vault, top of the capitals
const highVault = (u, v, v0, v1) => SPRING + 1.85 * Math.max(oval(u, A0), oval(v - (v0 + v1) / 2, (v1 - v0) / 2));
const aisleVault = (x, v, v0, v1) => CAP + 1.4 * Math.max(oval(x, (A2 - A1) / 2), oval(v - (v0 + v1) / 2, (v1 - v0) / 2));
const ease = (q) => (1 - Math.cos(Math.PI * q)) / 2;      // steps close together where a vault is steep
const chancel = (u) => 5.25 + 3.25 * oval(u, A2);
function inside(K) {
  const back = Array.from({ length: 13 }, (_, i) => bend(Math.PI * i / 12, T)), white = lin(VAULT), stone = { col: GREY };
  K.ground('stone', rect(-A2, A2, 3.4, 17.55), Y, GREY); K.ground('stone', rect(-3.2, 3.2, 0.12, 3.4), Y, GREY); K.floor(rect(-3.2, 3.2, -0.1, 3.5), Y); K.floor(rect(-A2, A2, 3.4, 17.6), Y);
  // chancel two dark steps up
  for (const [v, y] of [[17.2, 0.92], [17.55, Y2]]) K.block('stone', -A2, A2, v, v + 0.45, y - 0.17, y, { col: DARK, sides: 'ft' }); K.ground('stone', [[-A2, 18], [A2, 18], ...back], Y2, GREY); K.floor(rect(-A2, A2, 17.2, 17.6), 0.92); K.floor([[-A2, 17.55], [A2, 17.55], ...back], Y2);
  // ceilings for snow, rain and the camera
  K.floor(rect(-3.2, 3.2, 0.4, 4.3), 4.2); K.floor(rect(-A0, A0, 4.3, 16.6), 6.9); for (const s of [-1, 1]) K.floor(rect(s * A0, s * W, 3.4, 16.6), 4.9); K.floor([[-W, 16.6], [W, 16.6], ...back], 6.4);
  K.near(() => {
    const m = K.m('plain');
    for (const s of [-1, 1]) {
      // arcade: round arches on columns clad in grey marble with white capitals
      const L = 13, o = [[0, 7.99], [L, 7.99], [L, CAP]];
      for (let i = 3; i >= 0; i--) {
        const a = LINES[i] - 3.4 + (i ? 0.33 : 0.2), b = LINES[i + 1] - 3.4 - (i < 3 ? 0.33 : 0.2); o.push(...arch(a, b, 0, CAP, 'round', 10).slice(2));
        K.panel('plain', [s * (A0 - 0.05), 3.4], [s * (A0 - 0.05), 16.4], [-s, 0], [...arch(a - 0.16, b + 0.16, 0, CAP, 'round', 10).slice(2), ...arch(a, b, 0, CAP, 'round', 10).slice(2).reverse()], { t: 0.05, col: IN, both: false });
      }
      o.push([0, CAP]); K.panel('plain', [s * A0, 3.4], [s * A0, 16.4], [-s, 0], o, { t: A1 - A0, col: IN });
      const c = s * (A0 + A1) / 2;
      for (const v of LINES.slice(1, 4)) {
        K.block('stone', c - 0.4, c + 0.4, v - 0.4, v + 0.4, Y, Y + 0.16, stone); K.lathe('stone', c, v, Y + 0.16, [[0.38, 0], [0.4, 0.05], [0.37, 0.1], [0.32, 0.14], [0.34, 0.18], [0.3, 0.24], [0.3, 2.7]], { ...stone, n: 18 });
        K.lathe('plain', c, v, 3.61, [[0.3, 0], [0.35, 0.03], [0.35, 0.08], [0.3, 0.11], [0.3, 0.17], [0.34, 0.25], [0.42, 0.33], [0.42, 0.36]], { col: IN, n: 18 }); K.block('plain', c - 0.42, c + 0.42, v - 0.42, v + 0.42, 3.96, CAP + 0.02, { col: IN }); K.wall(c - 0.33, c + 0.33, v - 0.33, v + 0.33, Y, 4.2);
      }
      for (const [a, b] of [[3.4, 3.6], [16.2, 16.4]]) K.block('plain', s * A0, s * A1, a, b, Y, CAP + 0.01, { col: IN, sides: 'lrfb' }); K.wall(s * A0, s * A1, 3.4, 3.6, Y, CAP); K.wall(s * 2.95, s * 3.7, 16.2, 16.8, Y, 6);
      band(K, 'plain', s > 0 ? [[A0, 16.4], [A0, 3.4]] : [[-A0, 3.4], [-A0, 16.4]], [[0, 5.86], [0.03, 5.88], [0.09, 5.98], [0.09, 6.05], [0, 6.08]], { col: IN });
      // vaults of the aisle
      const mid = s * (A1 + A2) / 2, h = (A2 - A1) / 2, x = (q) => (2 * q - 1) * h;
      for (let i = 0; i < 4; i++) {
        const v0 = LINES[i], v1 = LINES[i + 1], y = (q, t) => aisleVault(x(q), v0 + (v1 - v0) * t, v0, v1);
        m.grid((q, t) => K.X(mid + x(ease(q)), v0 + (v1 - v0) * ease(t), y(ease(q), ease(t))), 10, 10, { col: white, face: [0, -1, 0], uv: (q, t) => [q * 0.6, t * 0.8] });
        if (i) K.sweep('plain', Array.from({ length: 9 }, (_, j) => { const a = Math.PI * j / 8; return [mid - Math.cos(a) * h, v0, CAP + Math.sin(a) * 1.4 - 0.1]; }), 0.24, 0.12, { col: IN, caps: false });
        for (const g of [0, 1]) K.sweep('plain', Array.from({ length: 9 }, (_, j) => { const q = ease(j / 8), t = g ? 1 - q : q; return [mid + x(q), v0 + (v1 - v0) * t, y(q, t) - 0.07]; }), 0.1, 0.1, { col: IN, caps: false });
        if (i) K.lathe('plain', s * (A2 - 0.02), v0, CAP - 0.35, [[0, 0], [0.1, 0.1], [0.12, 0.2], [0.17, 0.27], [0.17, 0.36]], { col: IN, n: 10 });
      }
    }
    // high vault: one bay between two rows of columns, with ribs across and along the two diagonals
    for (let i = 0; i < 4; i++) {
      const v0 = LINES[i], v1 = LINES[i + 1], x = (q) => (2 * q - 1) * A0, y = (q, t) => highVault(x(q), v0 + (v1 - v0) * t, v0, v1);
      m.grid((q, t) => K.X(x(ease(q)), v0 + (v1 - v0) * ease(t), y(ease(q), ease(t))), 14, 14, { col: white, face: [0, -1, 0], uv: (q, t) => [q * 1.6, t * 0.8] });
      for (const g of [0, 1]) K.sweep('plain', Array.from({ length: 15 }, (_, j) => { const q = ease(j / 14), t = g ? 1 - q : q; return [x(q), v0 + (v1 - v0) * t, y(q, t) - 0.1]; }), 0.14, 0.13, { col: IN, caps: false });
      if (i) K.sweep('plain', Array.from({ length: 15 }, (_, j) => { const a = Math.PI * j / 14; return [-Math.cos(a) * A0, v0, SPRING + Math.sin(a) * 1.85 - 0.13]; }), 0.3, 0.16, { col: IN, caps: false });
    }
    // arch before the chancel, the wide vault and half dome behind it
    const S = (u) => u + A2, up = (c, a, y, r, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const q = Math.PI * i / n; return [S(c - Math.cos(q) * a), y + Math.sin(q) * r]; }), ai = (A2 - 3.7) / 2;
    K.panel('plain', [-A2, 16.4], [A2, 16.4], [0, -1], [[0, CAP], ...up(-3.7 - ai, ai, CAP, 1.25, 10), [S(-3.7), Y], [S(-2.95), Y], ...up(0, 2.95, SPRING, 1.7), [S(2.95), Y], [S(3.7), Y], ...up(3.7 + ai, ai, CAP, 1.25, 10), [2 * A2, 5.3], ...up(0, A2, 5.3, 3.25, 20).reverse()].filter((p, i, l) => !i || Math.hypot(p[0] - l[i - 1][0], p[1] - l[i - 1][1]) > 1e-3), { t: 0.4, col: IN });
    m.grid((q, t) => { const a = Math.PI * q, u = -Math.cos(a) * A2; return K.X(u, 16.8 + (NAVE - 16.8) * t, chancel(u)); }, 20, 2, { col: white, face: [0, -1, 0], uv: (q, t) => [q * 3, t] });
    const dome = (a, t, k = 1) => { const r = Math.cos(t * Math.PI / 2) * k; return [Math.cos(a) * A2 * r, NAVE + Math.sin(a) * (DEEP - T) * r, 5.25 + 3.25 * Math.sin(t * Math.PI / 2) * k]; };
    m.grid((q, t) => K.X(...dome(Math.PI * q, t)), 24, 8, { col: white, face: [0, -1, 0], uv: (q, t) => [q * 4, t * 1.6] });
    for (const a of [0, 1, 2, 3, 4]) K.sweep('plain', Array.from({ length: 10 }, (_, j) => dome(Math.PI * (0.1 + a * 0.2), j / 9, 0.975)), 0.18, 0.12, { col: IN, caps: false });
    K.sweep('plain', Array.from({ length: 21 }, (_, j) => { const a = Math.PI * j / 20; return [-Math.cos(a) * (A2 - 0.05), NAVE, 5.25 + Math.sin(a) * 3.13]; }), 0.34, 0.14, { col: IN, caps: false });
    band(K, 'plain', [[-A2, 16.8], ...back.slice().reverse(), [A2, 16.8]], [[0, 5.28], [0.04, 5.3], [0.12, 5.4], [0.12, 5.48], [0, 5.52]].map(([o, y]) => [o, y - 0.02]), { col: IN });
    // gallery over the entrance with a rail of dark turned wood
    K.block('plain', -3.2, 3.2, 0.5, 4.3, 3.94, 4.2, { col: IN, sides: 'u' }); K.block('wood', -A0, A0, 4.3, 4.42, 3.86, 4.24, { col: C.limDark }); K.block('wood', -3.2, 3.2, 0.5, 4.3, 4.1, 4.205, { col: PEW, sides: 't' }); K.rail([-A0, 4.34], [A0, 4.34], 4.24, 0.92, { id: ART.turned, mat: 'wood', postCol: C.limDark, every: 1.55, t: 0.1 });
  });
}

// ------------------------------------------------------------------ pews, carpet, way of the cross, doors of the side rooms
function furniture(K) {
  const wood = { col: PEW }, side = [[0, Y], [0.52, Y], [0.5, Y + 0.5], [0.44, Y + 0.62], [0.42, Y + 0.95], [0.3, Y + 1.04], [0.16, Y + 1], [0.06, Y + 0.72], [0.02, Y + 0.3]].map(([s, y]) => [0.54 - s, y]);
  K.ground('plain', rect(-0.72, 0.72, 0.5, 17.18), Y + 0.007, '#a3201b'); for (let i = 0; i < 14; i++) { const v = 1.3 + i * 1.2; K.ground('plain', [[0, v - 0.42], [0.3, v], [0, v + 0.42], [-0.3, v]], Y + 0.012, '#ead9b5'); K.ground('plain', [[0, v - 0.24], [0.17, v], [0, v + 0.24], [-0.17, v]], Y + 0.016, '#a3201b'); } for (const u of [-0.66, 0.62]) K.ground('plain', rect(u, u + 0.04, 0.5, 17.18), Y + 0.012, '#ead9b5');
  for (const s of [-1, 1]) {
    for (let i = 0; i < 11; i++) {
      const v = 5.3 + i * 0.9; for (const u of [0.95, 2.85]) K.panel('wood', [s * u + 0.03, v], [s * u + 0.03, v + 0.54], [1, 0], side, { ...wood, t: 0.06, holes: [arch(0.18, 0.36, Y + 0.55, Y + 0.72, 'pointed', 4)] });
      K.block('wood', s * 0.98, s * 2.82, v + 0.02, v + 0.42, Y + 0.41, Y + 0.45, { ...wood, sides: 'fbtu' }); K.block('wood', s * 0.98, s * 2.82, v + 0.42, v + 0.46, Y + 0.45, Y + 0.96, { ...wood, sides: 'fbt' }); K.block('wood', s * 0.98, s * 2.82, v + 0.49, v + 0.58, Y + 0.16, Y + 0.2, { ...wood, sides: 'fbtu' });
    }
    K.wall(s * 0.92, s * 2.88, 5.3, 14.86, Y, Y + 0.95);
    // reliefs of the way of the cross: a figure under a cross, seven on each side
    const F = K.turn(s * A2, 0, s > 0 ? 3 : 1);
    for (const v of [6.25, 7.2, 9.6, 10.5, 11.5, 12.5, 15.2]) {
      const u = s > 0 ? -v : v; F.block('wood', u - 0.3, u + 0.3, -0.05, 0, 2.35, 3.15, { col: '#5c3322' }); F.block('plain', u - 0.24, u + 0.24, -0.065, -0.05, 2.41, 3.09, { col: '#8a5a3a', sides: 'lrft' });
      F.sweep('plain', [[u - 0.16, -0.09, 2.5], [u + 0.1, -0.09, 3.02]], 0.05, 0.05, { col: '#6b3f28' }); F.sweep('plain', [[u - 0.09, -0.1, 2.98], [u + 0.17, -0.1, 2.8]], 0.05, 0.05, { col: '#6b3f28' });
      F.blob('plain', u - 0.03, -0.07, 2.6, [0.1, 0.17, 0.05], { col: '#a26c47', n: 8, k: 4 }); F.blob('plain', u + 0.03, -0.09, 2.81, [0.05, 0.06, 0.04], { col: '#a26c47', n: 8, k: 4 });
    }
    const u = s > 0 ? -13.9 : 13.9; F.block('wood', u - 0.62, u + 0.62, -0.08, 0, Y, 3.1, { col: DOOR2, sides: 'lrft' });
    for (const x of [-0.27, 0.27]) for (const [a, b] of [[0.12, 1], [1.12, 2.2]]) F.block('wood', u + x - 0.21, u + x + 0.21, -0.105, -0.08, Y + a, Y + b, { col: DOOR3, sides: 'lrftu' });
  }
}

// ------------------------------------------------------------------ high altar of red and gold wood with three pointed gables, stained glass beside it, marble table before it
function highAltar(K) {
  const F = 23.75, n = [0, -1], P = (u) => u + 2.9, A = [-2.9, F], B = [2.9, F], gold = { col: GOLD }, red = { col: RED };
  K.block('wood', -3.05, 3.05, F - 0.55, F + 0.6, Y2, Y2 + 0.16, { col: '#4a150e' }); K.block('wood', -2.95, 2.95, F - 0.45, F + 0.55, Y2 + 0.16, 2.2, { ...red, solid: 1 }); K.art(ART.altar, [-2.9, F - 0.465], [2.9, F - 0.465], Y2 + 0.2, 2.14, n, { count: 5 }); K.block('plain', -3.02, 3.02, F - 0.52, F + 0.56, 2.2, 2.28, gold);
  const bays = [[0, 0.8, 4.55, 1.15, 5.55, 7.45], [-2.03, 0.6, 3.95, 0.87, 4.85, 6.25], [2.03, 0.6, 3.95, 0.87, 4.85, 6.25]];      // [middle, half width of the niche, its springing line, half width, foot and point of the gable]
  K.panel('wood', A, B, n, [[0, 2.28], [5.8, 2.28], [5.8, 4.85], [P(2.03), 6.25], [P(1.15), 4.85], [P(1.15), 5.55], [2.9, 7.45], [P(-1.15), 5.55], [P(-1.15), 4.85], [P(-2.03), 6.25], [0, 4.85]], { t: 0.35, ...red, holes: bays.map(([c, h, y]) => arch(P(c - h), P(c + h), 2.5, y, 'pointed', 10)) });
  for (const [c, h, y, w, g0, g1] of bays) {
    fill(K, ART.altar, A, B, n, arch(P(c - h), P(c + h), 2.5, y, 'pointed', 10), 0.3, { part: [0.03, 0.97, 0.18, 0.7], step: h * 1.6 }); frame(K, 'plain', A, B, n, [P(c - h), P(c + h), 2.5, y], 0.09, 0.07, { ...gold, seg: 10 });
    K.sweep('plain', [[c - w - 0.05, F, g0 - 0.03], [c, F, g1], [c + w + 0.05, F, g0 - 0.03]], 0.22, 0.09, gold); K.sweep('plain', [[c - w * 0.72, F - 0.02, g0 + 0.06], [c, F - 0.02, g1 - 0.32], [c + w * 0.72, F - 0.02, g0 + 0.06]], 0.08, 0.05, gold);
    for (const s of [-1, 1]) for (let i = 1; i < 6; i++) K.blob('plain', c + s * w * (1 - i / 6), F, g0 + (g1 - g0) * i / 6 + 0.12, [0.06, 0.08, 0.06], { ...gold, n: 6, k: 4 });
    K.lathe('plain', c, F, g1 + 0.03, [[0.05, 0], [0.09, 0.08], [0.04, 0.16], [0.07, 0.24], [0, 0.42]], { ...gold, n: 8 });
    K.sweep('plain', [...circle(c, g0 + (g1 - g0) * 0.36, w * 0.2, 12), [c + w * 0.2, g0 + (g1 - g0) * 0.36]].map(([u, z]) => [u, F - 0.03, z]), 0.06, 0.05, { ...gold, caps: false });
  }
  for (const [u, y] of [[-2.9, 5], [-1.15, 5.75], [1.15, 5.75], [2.9, 5]]) K.lathe('plain', u, F - 0.08, 2.28, [[0.13, 0], [0.13, 0.12], [0.07, 0.18], [0.07, y - 2.6], [0.12, y - 2.5], [0.12, y - 2.4], [0.09, y - 2.38], [0, y - 1.75]], { ...gold, n: 8 });
  // crucifix in the middle niche, table of white marble
  K.block('wood', -0.06, 0.06, F - 0.12, F - 0.04, 2.6, 4.95, { col: '#3a2015' }); K.block('wood', -0.55, 0.55, F - 0.12, F - 0.04, 4.24, 4.36, { col: '#3a2015' });
  { const c = { col: '#d9c3a0', n: 8, k: 5 }, v = F - 0.17; K.blob('plain', 0, v, 3.98, [0.11, 0.3, 0.07], c); K.blob('plain', 0, v - 0.01, 3.62, [0.1, 0.12, 0.075], { ...c, col: '#e6dabd' }); K.lathe('plain', 0, v, 2.95, [[0.04, 0], [0.07, 0.35], [0.09, 0.6]], { col: c.col, n: 8 }); K.blob('plain', 0.03, v - 0.03, 4.36, [0.07, 0.09, 0.07], c);
    for (const s of [-1, 1]) K.sweep('plain', [[s * 0.08, v, 4.14], [s * 0.3, v, 4.24], [s * 0.5, v, 4.3]], 0.06, 0.06, { col: c.col }); }
  const m = '#f3f2ee'; K.block('plain', -1.35, 1.35, 20.15, 21.05, Y2 + 0.86, Y2 + 0.98, { col: m }); K.block('plain', -1.2, 1.2, 20.27, 20.93, Y2, Y2 + 0.12, { col: m });
  for (const u of [-0.95, 0.95]) K.block('plain', u - 0.2, u + 0.2, 20.35, 20.85, Y2 + 0.12, Y2 + 0.86, { col: m }); K.block('plain', -0.75, 0.75, 20.5, 20.7, Y2 + 0.12, Y2 + 0.86, { col: '#dcdcd8' }); K.wall(-1.3, 1.3, 20.2, 21, Y2, Y2 + 0.98);
  // blue glass with a standing saint in plain colours
  for (const [i, g] of GLASS.entries()) {
    const a = bend(g + HALF, 0.25), b = bend(g - HALF, 0.25), l = Math.hypot(b[0] - a[0], b[1] - a[1]), inw = [(b[1] - a[1]) / l, (a[0] - b[0]) / l], out = arch(0, l, 1.9, 3.95, 'pointed', 8, 1.25);
    fill(K, ART.glass, a, b, inw, out, 0, { col: [0.5, 1.3, 3.2] }); fill(K, ART.glass, a, b, [-inw[0], -inw[1]], out, -0.02, { col: '#66788c' });
    const G = K.sub(a[0] + inw[0] * 0.02, a[1] + inw[1] * 0.02, (b[0] - a[0]) / l, (b[1] - a[1]) / l), c = l / 2;
    const half = (pts) => [...pts.map(([x, y]) => [c + x, y]), ...pts.map(([x, y]) => [c - x, y]).reverse()], cloak = half([[0.31, 2.2], [0.25, 3.1], [0.31, 3.45], [0.23, 3.74], [0.08, 3.86]]), robe = half([[0.15, 2.2], [0.1, 3.3], [0.07, 3.8]]);
    const layers = [[circle(c, 4.08, 0.25, 14), 0.01, '#f0c75a'], [cloak, 0.02, i ? '#a83226' : '#3f7d55'], [robe, 0.03, i ? '#e9d9a8' : '#ece6d6'], [circle(c, 4.04, 0.12, 12), 0.03, '#d9a982']];      // halo, cloak, robe, head
    for (const [o, d, col] of layers) G.panel('plain', [0, -d], [l, -d], [0, -1], o, { t: 0.002, col: lin(col).map(x => x * 1.5), both: false, rim: false });
  }
}
