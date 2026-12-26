// Nhà ba tầng có hành lang trên phố Nguyễn Thái Học: a yellow public building with shops at street level, two open galleries of eight bays above them
// and a thick flat roof that sticks out all round. Footprint: OpenStreetMap; front: read off a street picture of December 2023; sides and back are plain, nobody saw them.
import { circle } from './kit.js';
import { PAT } from '../landkit.js';
import { hash, lin } from '../townkit.js';
import { withSkins } from './vuonhoa.js';
import { steelGate, pipeTower, netting } from './phodibo.js';

/** Words on boards: [text, background or null, colour]. */
export const WORDS = [['PHỐ ĐI BỘ', null, '#c4222c']];

const YELLOW = '#efd08a', COLUMN = '#f1dca4', BACK = '#e8b96a', PALE = '#ece0bd', CREAM = '#e6dcc0', SIDE = '#e3c27c', FRAME = '#dfe3e2', GLASS = '#27343a', GRIME = '#8d8160', SHUTTER = '#cdbb95', CEIL = lin('#efe3c6').map(x => x * 2);
const U = 11.5, D = 11, N = 8, STEP = (2 * U - 0.5) / N, PU = Array.from({ length: N + 1 }, (_, i) => -U + 0.25 + i * STEP);      // half the front, depth, bays, middles of the columns
const Y = 0.15, F1 = 4.05, F2 = 7.35, TOP = 10.55, V = 0.3, BACKV = 2.0;                                                      // floors, underside of the roof, line of the columns, wall behind the galleries
const rect = (a, b, c, d) => [[a, c], [b, c], [b, d], [a, d]], sq = (s0, s1, y0, y1) => [[s0, y0], [s1, y0], [s1, y1], [s0, y1]];
const worn = (hex, k, d = 0.1) => { const f = 1 - d / 2 + d * hash(k, 23, 5); return lin(hex).map(x => x * f); };

/** Wall from A to B with real openings [s0, s1, foot, head, leaves]: pale frames, a cross bar under the top panes, dark glass. */
function wall(K, A, B, n, y0, y1, wins, { col = SIDE, t = 0.2 } = {}) {
  const L = Math.hypot(B[0] - A[0], B[1] - A[1]), d = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], at = (s, q) => [A[0] + d[0] * s - n[0] * q, A[1] + d[1] * s - n[1] * q], m = K.m('plain');
  K.panel('plaster', A, B, n, sq(0, L, y0, y1), { t, col, both: false, rim: false, holes: wins.map(w => sq(w[0], w[1], w[2], w[3])) });
  for (const [a, b, lo, hi, k = 2] of wins) {
    const p = K.m('plaster'), c = lin(col).map(x => x * 0.85); for (const [s, g] of [[a, 1], [b, -1]]) { const q = K.dir(d[0] * g, d[1] * g); p.quad(K.X(...at(s, 0), lo), K.X(...at(s, t), lo), K.X(...at(s, t), hi), K.X(...at(s, 0), hi), [0, lo / 4, t / 4, hi / 4], c, [q[0], 0, q[1]]); } for (const [h, g] of [[lo, 1], [hi, -1]]) p.quad(K.X(...at(a, 0), h), K.X(...at(b, 0), h), K.X(...at(b, t), h), K.X(...at(a, t), h), [a / 4, 0, b / 4, t / 4], c, [0, g, 0]);
    K.sheet(m, at(a, t - 0.02), at(b, t - 0.02), lo, hi, n, null, GLASS);
    K.near(() => { const g = K.m('plain'), bar = (s0, s1, h0, h1) => K.sheet(g, at(s0, t - 0.07), at(s1, t - 0.07), h0, h1, n, null, FRAME), tr = hi - 0.55; for (let i = 0; i <= k; i++) { const s = a + (b - a) * i / k; bar(Math.max(a, s - 0.045), Math.min(b, s + 0.045), lo, hi); } bar(a, b, hi - 0.08, hi); bar(a, b, tr - 0.035, tr + 0.035); bar(a, b, lo, lo + 0.08); if (lo > y0 + 0.5) K.sheet(g, at(a - 0.06, -0.05), at(b + 0.06, -0.05), lo - 0.1, lo, n, null, PALE); });
  }
}
/** Plain cloth with stripes on the outside of a railing, hanging a little loose. No words on it. */
function cloth(K, u0, u1, v, y0, y1, bands) {
  const m = K.m('plain'), n = Math.max(4, Math.round((u1 - u0) / 0.7)); let y = y0;
  for (const [part, col] of bands) { const h = (y1 - y0) * part, a = y, b = y + h, c = lin(col); m.grid((x, t) => { const h2 = a + (b - a) * t, r = (h2 - y0) / (y1 - y0); return K.X(u0 + (u1 - u0) * x, v - 0.05 - 0.035 * Math.sin(x * n * 1.9) * (1 - Math.abs(2 * r - 1)), h2 + 0.02 * Math.sin(x * 9.4)); }, n, 1, { col: (x) => c.map(q => q * (0.9 + 0.16 * Math.sin(x * n * 1.9))), face: (() => { const d = K.dir(0, -1); return [d[0], 0, d[1]]; })() }); y = b; }
  K.sheet(m, [u0, v - 0.02], [u1, v - 0.02], y0, y1, [0, 1], null, '#8f8b80');
}

/** The house, the second steel gate of the walking street west of it (May 2026) and the tower of pipes beside the moat (December 2023). */
export default function build(K) {
  house(K); K.ground('cement', [[12.2, -5.0], [45.2, -6.2], [47, 20.7], [14.1, 22.9]], 0.0225, '#d6c3a4');      // the wide dusty yard between this house and the square
  withSkins(K, { net: netting() }, () => { steelGate(K.sub(18.3, -10.7, -0.0675, -0.9975), 0); pipeTower(K.sub(34.3, -19.5, 0.9975, -0.0675)); }); }

function house(K) {
  // ------------------------------------------------------------------ paving, step, ground floor
  K.ground('cement', [[-12.4, -1.5], [12.4, -3.05], [12.4, 0.2], [-12.4, 0.2]], 0.0335, '#d8d3c6'); K.ground('cement', rect(-12.4, -U, 0.2, 13), 0.021, '#cfcabd'); K.ground('cement', rect(-U, 12.4, D, 13), 0.021, '#cfcabd'); K.ground('cement', rect(U, 12.4, 0.2, D), 0.021, '#cfcabd');
  K.block('stone', -U - 0.1, U + 0.1, -0.35, 2, 0, Y, { col: '#b3aea2', sides: 'lrft', floor: 1 });
  const at = (i) => PU[i], GV = 0.55;      // GV: front of shutters and glass, a little behind the pillars
  PU.forEach((u, i) => { const w = i === 0 || i === N ? 0.3 : 0.36, a = Math.max(-U, u - w), b = Math.min(U, u + w); K.block('plaster', a, b, 0, 0.62, Y, 3.25, { col: worn(CREAM, i), sides: 'lrfb' }); K.near(() => { for (const y of [1.1, 2.2]) K.box(a, b, -0.004, 0, y, y + 0.02, '#a99f86'); K.block('plaster', a - 0.02, b + 0.02, -0.03, 0.6, Y, Y + 0.16, { col: '#a59b84', sides: 'lrft' }); }); K.wall(a, b, 0, 0.62, 0, 4); });
  K.block('plaster', -U, U, -0.03, 0.62, 3.25, 3.78, { col: PALE, sides: 'lrfbu' }); K.near(() => K.block('plain', -U, U, -0.045, -0.03, 3.25, 3.3, { col: GRIME, sides: 'ft' }));
  for (let i = 0; i < N; i++) {
    const a = at(i) + (i ? 0.36 : 0.3), b = at(i + 1) - (i < N - 1 ? 0.36 : 0.3), v = GV, m = K.m('plain'), front = (s0, s1, y0, y1, q, c) => K.sheet(m, [s0, q], [s1, q], y0, y1, [0, -1], null, c);
    if (i === 3 || i === 4 || i === 6) {      // roller shutters: slats of pressed steel
      const s = 26; for (let k = 0; k < s; k++) { const y0 = Y + (3.25 - Y) * k / s, y1 = Y + (3.25 - Y) * (k + 1) / s; front(a, b, y0, y1, v, lin(SHUTTER).map(x => x * (k % 2 ? 0.9 : 1.02) * (0.96 + 0.06 * hash(k, i, 3)))); }
      K.near(() => { for (const x of [a, b - 0.06]) K.box(x, x + 0.06, v - 0.05, v, Y, 3.25, '#a89a78'); K.box(a, b, v - 0.04, v, Y, Y + 0.08, '#8d8370'); }); K.wall(a, b, v - 0.05, v + 0.1, 0, 3.3);
    } else if (i === 5) {      // the way in to the stairs: dark, half open
      K.ground('cement', rect(a, b, 0.5, 4), Y + 0.004, '#a8a294'); K.floor(rect(a, b, 0, 4), Y); for (const [x, n] of [[a, 1], [b, -1]]) K.panel('plaster', [x, 0.63], [x, 4], [n, 0], sq(0, 3.37, Y, 3.3), { t: 0.1, col: '#6f6048', both: false, rim: false }); K.block('plaster', a, b, 3.9, 4, Y, 3.3, { col: '#544938', sides: 'f' }); K.block('plaster', a, b, 0.63, 4, 3.25, 3.35, { col: '#544c3e', sides: 'u' });
      K.wall(a - 0.36, a, 0.5, 4, 0, 3.4); K.wall(b, b + 0.36, 0.5, 4, 0, 3.4); K.wall(a, b, 3.9, 4.1, 0, 3.4); for (let k = 0; k < 6; k++) K.block('stone', a + 0.7, b, 2.2 + k * 0.28, 4, Y + k * 0.17, Y + (k + 1) * 0.17, { col: '#75705f', sides: 'lft' }); K.wall(a + 0.7, b, 2.2, 4, 0, 1.6);
    } else {      // glass doors: two broad panes and a pair of doors
      front(a, b, Y, 3.25, v + 0.05, '#1f2a2c'); K.near(() => { const g = K.m('plain'), f = (s0, s1, y0, y1, q, c) => K.sheet(g, [s0, q], [s1, q], y0, y1, [0, -1], null, c), w = b - a; for (const t of [0, 0.24, 0.5, 0.76, 1]) { const x = a + w * t; f(Math.max(a, x - 0.035), Math.min(b, x + 0.035), Y, 3.25, v - 0.01, '#8b9290'); } f(a, b, 2.45, 2.53, v - 0.01, '#8b9290'); f(a, b, Y, Y + 0.12, v - 0.02, '#6e7573'); for (const [t0, t1, c] of [[0.03, 0.22, '#33454a'], [0.27, 0.48, '#2c3d43'], [0.52, 0.73, '#3a4d52'], [0.78, 0.97, '#2f4147']]) f(a + w * t0, a + w * t1, Y + 0.15, 2.42, v + 0.02, c); for (const t of [0.46, 0.54]) K.box(a + w * t - 0.012, a + w * t + 0.012, v - 0.07, v - 0.04, 1, 1.7, '#cfd4d2'); }); K.wall(a, b, v - 0.02, v + 0.12, 0, 3.3);
    }
  }
  // striped tin roof over the two bays on the left, on thin poles
  { const m = K.m('plain'), n = 22, a = -12.2, b = -5.7; for (let i = 0; i < n; i++) { const u0 = a + (b - a) * i / n, u1 = a + (b - a) * (i + 1) / n, c = i % 2 ? '#a3aab4' : '#5f6d84', q = (y, d, f) => m.quad(K.X(u0, -1.35, 2.9 - d), K.X(u1, -1.35, 2.9 - d), K.X(u1, -0.02, 3.4 - d), K.X(u0, -0.02, 3.4 - d), null, lin(c).map(x => x * f), [0, y, 0]); q(1, 0, 1); q(-1, 0.03, 0.55); } K.block('plain', a, b, -1.37, -1.33, 2.8, 2.92, { col: '#7d8798', sides: 'fb' }); K.near(() => { for (const u of [a + 0.15, -9, b - 0.15]) { K.block('plain', u - 0.02, u + 0.02, -1.34, -0.02, 2.84, 2.88, { col: '#7b7f82', sides: 'lru' }); K.sweep('plain', [[u, -0.03, 2.3], [u, -0.95, 3.0]], 0.035, 0.035, { col: '#7b7f82', caps: false }); } }); }

  // ------------------------------------------------------------------ two galleries
  const S = (u) => u + U, w = (i, off, wd, k, lo = 0.95) => (f) => [S(PU[i]) + off, S(PU[i]) + off + wd, f + lo, f + 2.62, k], door = (i, off) => w(i, off, 0.95, 1, 0.06);
  const up1 = [w(0, 0.75, 1.25, 2), door(0, 2.25), door(1, 0.65), w(1, 1.75, 1.05, 2), w(2, 0.75, 1.15, 2), door(2, 2.2), w(3, 0.9, 1.3, 2), w(4, 0.35, 1.1, 2), door(4, 1.75), door(6, 0.6), w(6, 1.75, 1, 2), w(7, 0.7, 1.25, 2)], up2 = [w(0, 0.75, 1.25, 2), door(0, 2.2), w(2, 0.4, 1.15, 2), door(2, 1.9), w(3, 0.8, 1.3, 2), door(4, 0.4), w(4, 1.5, 1.1, 2), door(5, 0.9), w(6, 0.5, 1.2, 2), door(6, 2), w(7, 0.7, 1.25, 2)];
  for (const [f, top, list] of [[F1, F2 - 0.3, up1], [F2, TOP, up2]]) {
    wall(K, [-U, BACKV], [U, BACKV], [0, -1], f, top, list.map(g => g(f)), { col: BACK });
    K.block('plaster', -U - 0.12, U + 0.12, -0.12, BACKV + 0.1, f - 0.27, f, { col: '#e6cd96', topCol: '#a79f8a', sides: 'lrft' }); K.block('plain', -U - 0.12, U + 0.12, -0.12, BACKV + 0.1, f - 0.27, f, { col: CEIL, sides: 'u' }); K.block('plaster', -U - 0.16, U + 0.16, -0.17, 0.02, f - 0.07, f + 0.09, { col: '#ecd49c', sides: 'lrfbtu' }); K.near(() => K.block('plain', -U - 0.12, U + 0.12, -0.125, -0.12, f - 0.27, f - 0.2, { col: GRIME, sides: 'f' }));
    K.floor(rect(-U, U, 0, BACKV), f);
    for (let i = 0; i < N; i++) { const a = PU[i] + 0.2, b = PU[i + 1] - 0.2; K.pat([a, V], [b, V], f + 0.05, f + 0.93, [0, -1], PAT.bars, 1.15, [3.6, 2.9, 2.9]); K.near(() => K.block('plain', a, b, V - 0.03, V + 0.03, f + 0.92, f + 0.98, { col: '#c9c8c0', sides: 'fbtu' })); }
    for (const s of [-1, 1]) K.pat([s * (U - 0.05), V + 0.2], [s * (U - 0.05), BACKV], f + 0.05, f + 0.93, [s, 0], PAT.bars, 1.15, [3.6, 2.9, 2.9]);
    PU.forEach((u, i) => { K.block('plaster', u - 0.17, u + 0.17, V - 0.17, V + 0.19, f, top, { col: worn(COLUMN, i + f * 7), sides: 'lrfb' }); if (f === F1) { K.block('plaster', u - 0.185, u + 0.185, -0.42, V, F2 - 0.36, F2 + 0.02, { col: COLUMN, sides: 'lrftu' }); K.sweep('plaster', [[u, -0.36, F2 - 0.17], [u, -0.5, F2 - 0.17]], 0.34, 0.2, { col: COLUMN, size: (q) => 1 - 0.35 * q }); } else K.block('plaster', u - 0.15, u + 0.15, -0.3, V + 0.1, TOP - 0.2, TOP, { col: '#dfd0a4', sides: 'lrfu' }); });
  }
  K.wall(-U, U, 0, BACKV + 0.2, F1 + 0.4, TOP + 0.6); K.wall(-U, U, 0.7, D, 3.4, TOP);
  // cloths on the railings: blue, yellow and red above; red and white below
  K.near(() => {
    cloth(K, PU[2] - 0.15, PU[4] + 1.6, V - 0.24, F2 + 0.1, F2 + 1.06, [[0.14, '#2f7596'], [0.76, '#5db1cc'], [0.1, '#d9e6ea']]); cloth(K, PU[4] + 1.65, PU[6] - 1.4, V - 0.24, F2 + 0.1, F2 + 1.04, [[0.2, '#c8402c'], [0.6, '#e6b83c'], [0.2, '#c8402c']]); cloth(K, PU[6] - 1.35, PU[7] - 0.2, V - 0.24, F2 + 0.05, F2 + 1.02, [[0.86, '#c5301f'], [0.14, '#e5bb45']]);
    cloth(K, PU[2] + 0.3, PU[4] + 0.1, V - 0.24, F1 - 0.12, F1 + 0.98, [[0.12, '#e5bb45'], [0.88, '#b3231c']]); cloth(K, PU[4] + 0.15, PU[6] + 1.7, V - 0.24, F1 - 0.12, F1 + 0.98, [[0.14, '#30457a'], [0.72, '#e8e4da'], [0.14, '#b3231c']]);
    const star = (u, y, r) => K.panel('plain', [u - 1, V - 0.36], [u + 1, V - 0.36], [0, -1], Array.from({ length: 10 }, (_, i) => { const a = Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.4 : r; return [1 + Math.cos(a) * q, y + Math.sin(a) * q]; }), { t: 0.01, col: '#f2cd3a', both: false, rim: false }); star(PU[2] + 1.1, F1 + 0.48, 0.3);
    // flower pots and a bougainvillea on the lower gallery
    for (const [u, f, col, H] of [[PU[1] - 0.5, F1, '#d9588f', 1.35], [PU[1] - 0.95, F1, '#5f8f45', 0.7], [PU[7] + 1.2, F1, '#6b9a4c', 0.8]]) {
      const v = V - 0.05, y = f + 0.08; K.lathe('plain', u, v, y, [[0.1, 0], [0.15, 0.24], [0, 0.24]], { col: '#8f5a44', n: 8 }); for (let k = 0; k < 4; k++) { const a = k * 1.7 + u, q = 0.1 + 0.07 * k; K.sweep('plain', [[u, v, y + 0.2], [u + Math.cos(a) * q * 0.4, v - 0.03, y + 0.2 + H * 0.5], [u + Math.cos(a) * q * 1.7, v - 0.08 + Math.sin(a) * 0.08, y + 0.2 + H * (0.75 + 0.07 * k)]], 0.018, 0.018, { col: '#5a4a38', caps: false }); }
      for (let k = 0; k < 15; k++) { const h = 0.35 + 0.65 * hash(k, 6, u | 0), leaf = k % 3 === 0; K.blob('plain', u + (hash(k, 4, u | 0) - 0.5) * 0.85 * h, v - 0.06 + (hash(k, 5) - 0.5) * 0.24, y + 0.22 + h * H * 0.95, [0.085, 0.06, 0.075], { col: leaf ? '#547f3c' : col, n: 5, k: 3 }); }
    }
    for (const f of [F2 - 0.3, TOP]) for (let i = 0; i < N; i++) K.lathe('plain', PU[i] + STEP / 2, 1.1, f - 0.12, [[0, 0], [0.16, 0.03], [0.17, 0.09], [0.1, 0.12]], { col: '#d9d5c6', n: 8 });
  });

  // ------------------------------------------------------------------ roof slab, sides, back, mast
  const E = 0.95, EV = -1.05; K.block('plaster', -U - E, U + E, EV, D + 0.5, TOP, TOP + 0.52, { col: YELLOW, sides: 'lrfb' }); K.block('plain', -U - E, U + E, EV, D + 0.5, TOP, TOP + 0.1, { col: CEIL, sides: 'u' }); K.block('plaster', -U - E - 0.05, U + E + 0.05, EV - 0.05, D + 0.55, TOP + 0.52, TOP + 0.64, { col: '#a89c78', topCol: '#9b9482', sides: 'lrfbtu' }); K.floor(rect(-U - E, U + E, EV, D + 0.5), TOP + 0.64);
  K.near(() => { for (let i = 0; i < 9; i++) { const u = 5 + hash(i, 7) * 6.5; K.blob('lawn', u, EV + 0.05, TOP + 0.6, [0.22 + hash(i, 8) * 0.25, 0.1, 0.12], { col: [0.8, 0.9, 0.5], n: 6, k: 4 }); } });      // weeds that grow on the edge
  const sd = (L, n, w2, lo, hi) => Array.from({ length: n }, (_, i) => { const s = (i + 0.5) * L / n; return [s - w2 / 2, s + w2 / 2, lo, hi, 2]; });
  for (const s of [-1, 1]) { wall(K, [s * U, 0.62], [s * U, D], [s, 0], 0, F1, sd(D - 0.62, 2, 1.1, 1.3, 2.7)); for (const [f, t] of [[F1, F2], [F2, TOP]]) wall(K, [s * U, BACKV], [s * U, D], [s, 0], f, t, sd(D - BACKV, 3, 1.1, f + 0.95, f + 2.4)); K.wall(s * U, s * (U - 0.2), 0.5, D, 0, TOP); }
  for (const [f, t] of [[0, F1], [F1, F2], [F2, TOP]]) wall(K, [-U, D], [U, D], [0, 1], f, t, sd(2 * U, 6, 1.1, f + 1, f + 2.4)); K.wall(-U, U, D - 0.2, D, 0, TOP); K.wall(-U, PU[5], 0.6, D, 0, 3.5); K.wall(PU[6], U, 0.6, D, 0, 3.5); K.wall(-U, U, 4.1, D, 0, 3.5);
  // lattice mast on the roof, red and white; its place and shadow are on the satellite picture
  { const u = 3.2, v = 7.6, y0 = TOP + 0.64, H = 15, n = 10, r = (t) => 0.34 - 0.16 * t, tri = circle(0, 0, 1, 3); const P = (k, t) => [u + tri[k % 3][0] * r(t), v + tri[k % 3][1] * r(t), y0 + H * t]; for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { const c = { col: i % 2 ? '#d9d6d0' : '#b5483a', caps: false }; K.sweep('plain', [P(k, i / n), P(k, (i + 1) / n)], 0.055, 0.055, c); K.sweep('plain', [P(k, i / n), P(k + 1, (i + 1) / n)], 0.03, 0.03, c); } }
  // a tree with a whitewashed trunk past the right end: the picture shows none before the first six bays, the map has one before the seventh
  for (const [u, v, s] of [[12.7, -2.2, 0.95]]) { K.tree(u, v, s, 'xacu'); K.near(() => K.lathe('plain', u, v, 0.02, [[0.4 * s, 0], [0.33 * s, 0.25], [0.3 * s, 1.15], [0.27 * s, 1.16]], { col: '#eeece4', n: 12 })); }
}
