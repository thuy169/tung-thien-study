// Nhà công sở cũ có mái ngói, số 11 phố Phó Đức Chính: three storeys of stained cream concrete round a yard that is open to the left.
// Street front of seven bays: flat arches on heavy pillars, a tiled pent roof over them, two open galleries above, a thin tiled roof on top.
// Footprint: OpenStreetMap; heights and openings of the front: measured in Street View (May 2026); the sides, the backs and the yard are plain, nobody saw them.
import { arch } from './kit.js';
import { PAT } from '../landkit.js';
import { hash, lin } from '../townkit.js';

/** Words on boards: [text, background or null, colour]. */
export const WORDS = [];

const PALE = '#e0d5b8', PILLAR = '#ece1c5', GREY = '#bdb39b', GRIME = '#6d685a', BACK = '#dac88f', LOW = '#dccdac', SIDE = '#cfc4a6', DARK = '#16120f', LEAF = '#35231c', RUST = '#3b2f29', TILES = '#a4705e', ROOF = '#a4503c', IRONWORK = [4.2, 3.8, 2.7], IRON = '#d5cba9', SLAB = '#c4c1b8';
const U = 14.4, D = 7.3, N = 7, STEP = 27.6 / N, PU = Array.from({ length: N + 1 }, (_, i) => -13.8 + i * STEP);      // half the front, depth of the front wing, bays, middles of the pillars
const Y = 0.2, F1 = 4.85, F2 = 8.55, C1 = 8.02, C2 = 12.05, TOP = 12.5, SPRING = 3.28, BACKV = 1.6;                      // floors, ceilings of the two galleries, eaves, foot of the arches, wall behind the galleries
const rect = (a, b, c, d) => [[a, c], [b, c], [b, d], [a, d]], sq = (s0, s1, y0, y1) => [[s0, y0], [s1, y0], [s1, y1], [s0, y1]], lerp = (a, b, t) => a + (b - a) * t;
/** A hex colour made a little lighter or darker: no two pillars have weathered alike. */
const worn = (hex, k, d = 0.12) => { const f = 1 - d / 2 + d * hash(k, 17, 5); return lin(hex).map(x => x * f); };

/** Wall from y0 to y1 with real openings wins = [s0, s1, foot, head, kind]; behind each: 'glass' leaves of dark wood and glass, 'shut' louvred shutters, 'wood' old boarded leaves (behind the grilles). */
function wall(K, A, B, n, y0, y1, wins, { col = SIDE, mat = 'plaster', t = 0.24, kind = 'glass' } = {}) {
  const L = Math.hypot(B[0] - A[0], B[1] - A[1]), d = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], at = (s, q) => [A[0] + d[0] * s - n[0] * q, A[1] + d[1] * s - n[1] * q];
  K.panel(mat, A, B, n, sq(0, L, y0, y1), { t, col, both: false, rim: false, holes: wins.map(w => sq(w[0], w[1], w[2], w[3])) });
  for (const [a, b, lo, hi, what = kind] of wins) {
    const e = Math.min(t, 0.2), w = b - a;
    const c = lin(col).map(x => x * 0.8); for (const [s0, s1, h0, h1, N3] of [[a, a, lo, hi, 1], [b, b, lo, hi, -1]]) { const D3 = K.dir(d[0] * N3, d[1] * N3); K.m(mat).quad(K.X(...at(s0, 0), h0), K.X(...at(s1, e), h0), K.X(...at(s1, e), h1), K.X(...at(s0, 0), h1), [0, h0 / 4, e / 4, h1 / 4], c, [D3[0], 0, D3[1]]); }
    for (const [h, up] of [[lo, 1], [hi, -1]]) K.m(mat).quad(K.X(...at(a, 0), h), K.X(...at(b, 0), h), K.X(...at(b, e), h), K.X(...at(a, e), h), [0, 0, w / 4, e / 4], c, [0, up, 0]);
    if (what === 'shut') { K.pat(at(a, e), at(b, e), lo, hi, n, PAT.louvre, 0.7, [1.5, 1.15, 0.9]); continue; }
    if (what === 'wood') { K.sheet(K.m('wood'), at(a, e), at(b, e), lo, hi, n, [0, 0, w, hi - lo], '#7a5244'); continue; } K.sheet(K.m('plain'), at(a, e), at(b, e), lo, hi, n, null, DARK);
    K.near(() => leaves(K, at(a, e - 0.06), at(b, e - 0.06), n, lo, hi, w));
  }
}
/** Old folding doors or windows: dark wood, panes, solid boards at the foot, a row of small panes on top. */
function leaves(K, A, B, n, lo, hi, w) {
  const at = (t, q = 0) => [lerp(A[0], B[0], t) - n[0] * q, lerp(A[1], B[1], t) - n[1] * q], m = K.m('plain'), k = Math.max(2, Math.round(w / 0.68)), tr = hi - 0.52, sill = hi - lo > 2.2 ? lo + 0.75 : lo + 0.1, bar = (t0, t1, y0, y1, c = LEAF) => K.sheet(m, at(t0), at(t1), y0, y1, n, null, c), f = 0.05 / w;
  for (let i = 0; i <= k; i++) { const t = i / k; bar(Math.max(0, t - f), Math.min(1, t + f), lo, hi); }
  K.sheet(m, at(0, 0.015), at(1, 0.015), lo, sill, n, null, '#2b1c17'); bar(0, 1, hi - 0.07, hi); bar(0, 1, tr - 0.05, tr + 0.05); bar(0, 1, sill, sill + 0.07);
  for (let i = 0; i < k; i++) { const h = hash(i, Math.round(A[0] * 3), Math.round(lo)); K.sheet(m, at((i + 0.12) / k, 0.02), at((i + 0.88) / k, 0.02), sill + 0.07, tr - 0.05, n, null, h > 0.72 ? '#4b5f6a' : h > 0.4 ? '#262a2c' : '#1c1a19'); }
}
/** Iron railing with bars between two points, a rail on top. */
function rails(K, A, B, y0, y1, n, col, solid = 1) {
  K.pat(A, B, y0, y1, n, PAT.bars, 1.15, col); const L = Math.hypot(B[0] - A[0], B[1] - A[1]), W = K.sub(...A, (B[0] - A[0]) / L, (B[1] - A[1]) / L);
  K.near(() => W.block('plain', 0, L, -0.03, 0.03, y1 - 0.03, y1 + 0.03, { col: '#2f3633', sides: 'fbtu' })); if (solid) W.wall(0, L, -0.05, 0.05, y0 - 0.2, y1);
}
/** Bent flat iron of the ground floor, as on the real grilles: tall nested loops above, nested arches standing below them. mid: where the two meet (0…1). */
function grille(K, a, b, v, y0, y1, mid = 0.4) {
  const n = Math.max(1, Math.round((b - a) / 0.55)), w = (b - a) / n, m = K.m('plain'), N = K.dir(0, -1), c = lin(IRON), nor = [N[0], 0, N[1]], ym = lerp(y0, y1, mid);
  const line = (pts, d = 0.024) => { for (let i = 0; i < pts.length - 1; i++) { const [p, q] = [pts[i], pts[i + 1]], l = Math.hypot(q[0] - p[0], q[1] - p[1]), x = (q[1] - p[1]) / l * d / 2, y = (q[0] - p[0]) / l * d / 2; m.quad(K.X(p[0] + x, v, p[1] - y), K.X(q[0] + x, v, q[1] - y), K.X(q[0] - x, v, q[1] + y), K.X(p[0] - x, v, p[1] + y), null, c, nor); } };
  const bow = (s, y, r, g, k = 6) => Array.from({ length: k + 1 }, (_, i) => { const q = Math.PI * i / k; return [s - Math.cos(q) * r, y + g * Math.sin(q) * r]; });      // half circle from left to right, upwards (g 1) or downwards (−1)
  for (const y of [y0 + 0.012, ym, lerp(ym, y1, 0.62), y1 - 0.012]) line([[a, y], [b, y]], 0.02);
  for (let i = 0; i < n; i++) {
    const s = a + (i + 0.5) * w, R = w * 0.43, r = w * 0.2;
    line([...bow(s, y1 - R, R, 1), ...bow(s, ym + R, R, -1).reverse(), [s - R, y1 - R]]); line([[s - r, y1 - 0.02], ...bow(s, ym + R + 0.02, r, -1, 4), [s + r, y1 - 0.02]]);
    line([[s - R, y0], ...bow(s, ym - R - 0.03, R, 1), [s + R, y0]]); line([[s - r, y0], ...bow(s, ym - R - 0.05, r, 1, 4), [s + r, y0]]);
  }
}

export default function build(K) {
  street(K); upper(K); pent(K); wings(K); yard(K);
}

// ------------------------------------------------------------------ ground floor on the street: arcade, passage behind it, wall with grilles
function street(K) {
  K.ground('stone+', [[-21.3, -4.72], [15.1, -5.12], [15.1, 0.1], [-14.3, 0.1], [-14.3, 0.2], [-21.3, 0.2]], 0.022, SLAB);      // grey slabs up to the house, as wide as the street leaves room
  K.block('stone', -14.7, 14.7, -0.95, 0, 0, 0.1, { col: '#a19d92', sides: 'lrft', floor: 1 }); K.block('stone', -U - 0.01, U + 0.01, -0.6, BACKV + 0.3, 0, Y, { col: '#aaa598', sides: 'lrft', floor: 1 });
  // the wall over the pillars, cut out in flat arches
  const S = (u) => u + U, half = 0.4, foot = [[0, Y]]; for (let i = 0; i < N; i++) { const a = S(PU[i] + half), b = S(PU[i + 1] - half); foot.push([a, Y], ...arch(a, b, Y, SPRING, 'low', 12, 0.5).slice(2).reverse(), [b, Y]); }
  K.panel('plaster', [-U, 0], [U, 0], [0, -1], [...foot, [2 * U, Y], [2 * U, 4.96], [0, 4.96]], { t: 0.42, col: PALE, back: LOW, rimCol: GREY });
  PU.forEach((u, i) => {
    const c = worn(PILLAR, i), d = worn(PILLAR, i + 40, 0.2);
    K.block('plaster', u - 0.41, u + 0.41, -0.09, 0.5, Y, 3.16, { col: c, sides: 'lrfb' }); K.block('plaster', u - 0.5, u + 0.5, -0.17, 0.56, Y, 1.16, { col: d, sides: 'lrfb' }); K.block('plaster', u - 0.55, u + 0.55, -0.22, 0.6, 1.16, 1.28, { col: PILLAR, sides: 'lrfbtu' }); K.block('plaster', u - 0.53, u + 0.53, -0.2, 0.59, Y, Y + 0.1, { col: GRIME, sides: 'lrfbt' });
    K.block('plaster', u - 0.47, u + 0.47, -0.15, 0.55, 3.16, 3.29, { col: PILLAR, sides: 'lrfbtu' }); K.near(() => { K.block('plain', u - 0.42, u + 0.42, -0.1, 0.51, 3.12, 3.16, { col: GRIME, sides: 'lrfb' }); K.block('plain', u - 0.42, u + 0.42, -0.1, 0.51, 1.285, 1.31, { col: '#8c8676', sides: 'lrfb' }); });
    K.wall(u - 0.5, u + 0.5, -0.17, 0.56, 0, 4.6);
    // iron brackets that carry the pent roof
    K.near(() => { for (const g of [-0.13, 0.13]) { K.block('plain', u + g - 0.025, u + g + 0.025, -1, 0, 3.96, 4.01, { col: RUST }); K.block('plain', u + g - 0.025, u + g + 0.025, -0.05, 0, 3.42, 3.96, { col: RUST, sides: 'lrf' }); K.sweep('plain', [[u + g, -0.03, 3.44], [u + g, -0.45, 3.6], [u + g, -0.86, 3.96]], 0.045, 0.045, { col: RUST, caps: false }); } });
  });
  // wall behind the arcade; the second and the sixth bay are gates, the last one has a window and a door
  const mid = (i) => S((PU[i] + PU[i + 1]) / 2), win = (s, w) => [s - w / 2, s + w / 2, 1.3, 3.16, 'wood'], door = (s, w) => [s - w / 2, s + w / 2, Y + 0.02, 3.2, 'wood'], list = [win(mid(0), 2.1), door(mid(1), 2.74), win(mid(2), 2.1), win(mid(3), 2.1), win(mid(4), 2.1), door(mid(5), 2.74), win(mid(6) - 0.85, 1.15), door(mid(6) + 0.75, 1.3)];
  wall(K, [-U, BACKV], [U, BACKV], [0, -1], Y, 4.4, list, { col: LOW, t: 0.3 }); K.wall(-U, U, BACKV, BACKV + 0.3, 0, 4.4); K.block('plaster', -U, U, 0.3, BACKV, 4.36, 4.45, { col: '#b9b29c', sides: 'u' }); K.floor(rect(-U, U, 0, BACKV), 4.6);
  for (const [a, b, lo, hi] of list) {
    const p = a - U, q = b - U, v = BACKV + 0.1, tall = lo < 1, w = q - p, k = w > 2.5 ? 3 : 1;
    if (tall) {      // iron doors: a frame round every leaf
      for (let i = 0; i <= k; i++) { const x = p + w * i / k; K.box(Math.max(p, x - 0.05), Math.min(q, x + 0.05), v - 0.05, v + 0.02, lo, hi, '#d9d2bd'); } for (const y of [lo + 0.02, 1.72, hi - 0.06]) K.box(p, q, v - 0.04, v + 0.01, y, y + 0.06, '#cdc6b0');
      for (let i = 0; i < k; i++) K.near(() => grille(K, p + w * i / k + 0.05, p + w * (i + 1) / k - 0.05, v, lo + 0.08, hi - 0.06, 0.48));
    } else { K.near(() => grille(K, p, q, v, lo, hi)); K.block('plaster', p - 0.12, q + 0.12, BACKV - 0.08, BACKV, lo - 0.1, lo, { col: PILLAR, sides: 'lrftu' }); }
  }
  K.near(() => { for (const y of [1.0, 1.75, 2.5, 3.22]) for (let i = 0; i < N; i++) { const o = list.filter(w => w[0] > S(PU[i]) && w[1] < S(PU[i + 1]) && w[2] < y && w[3] > y), a = PU[i] + 0.3, b = PU[i + 1] - 0.3, cuts = [a, ...o.flatMap(w => [w[0] - U, w[1] - U]), b]; for (let j = 0; j < cuts.length; j += 2) K.box(cuts[j], cuts[j + 1], BACKV - 0.006, BACKV, y - 0.012, y + 0.012, '#a89f86'); } });
  // low railings between the pillars; before the two gates there is a gap in the middle to walk through
  for (let i = 0; i < N; i++) {
    const a = PU[i] + 0.5, b = PU[i + 1] - 0.5; K.near(() => K.box(a - 0.1, b + 0.1, 0.18, 0.22, 3.2, 3.24, '#d2cbb6')); 
    for (const [p, q] of i === 1 || i === 5 ? [[a, a + 0.68], [b - 0.68, b]] : [[a, b]]) { K.pat([p, 0.2], [q, 0.2], Y + 0.04, 1.27, [0, -1], PAT.scroll, 1.1, IRONWORK); K.near(() => { K.box(p, q, 0.185, 0.215, 1.08, 1.115, IRON); if (q - p < 1) K.box(p > a ? p : q - 0.04, p > a ? p + 0.04 : q, 0.18, 0.22, Y, 1.3, IRON); }); K.wall(p, q, 0.14, 0.26, 0, 1.4); }
  }
  for (const s of [-1, 1]) { K.panel('plaster', [s * (U - 0.02), 0.44], [s * (U - 0.02), BACKV], [s, 0], sq(0, BACKV - 0.44, 0, 4.6), { t: 0.25, col: SIDE, back: LOW }); K.wall(s * U, s * (U - 0.25), 0, BACKV, 0, 4.6); }
  // the ochre plate on the third pillar (words left out), cabinet and two trees on the pavement
  K.near(() => { K.box(PU[2] - 0.25, PU[2] + 0.25, -0.115, -0.09, 1.98, 2.74, '#9c855c'); K.box(PU[2] - 0.21, PU[2] + 0.21, -0.12, -0.115, 2.02, 2.7, '#bda577'); });
  K.block('stone', -1.7, -1.05, -2.75, -2.35, 0, 0.12, { col: '#8f8c84' }); K.block('plaster', -1.64, -1.11, -2.7, -2.4, 0.12, 1.45, { col: '#c9c8c0', solid: 1 }); K.block('plaster', -1.68, -1.07, -2.75, -2.36, 1.45, 1.53, { col: '#b5b3aa' }); K.near(() => { for (const x of [-1.46, -1.29]) K.box(x - 0.012, x + 0.012, -2.71, -2.7, 0.2, 1.4, '#7d7c76'); });
  K.tree(-9.4, -3.7, 1.12, 'sau'); K.tree(9.2, -3.3, 1.2, 'sau');
}

// ------------------------------------------------------------------ tiled pent roof along the whole front, turning round both corners
function pent(K) {
  const O = 0.95, v0 = -1.12, v1 = 0.3, y0 = 4.03, y1 = 5.3, end = 2.3, T = K.m('tiled'), c = lin(TILES), sl = Math.hypot(v1 - v0, y1 - y0), P = K.m('plain');
  const shade = (k) => (x, t) => { const f = 0.84 + 0.3 * hash(Math.round(x * 46), k, 3) + 0.12 * hash(Math.round(x * 90), Math.round(t * 4), 8) - (t < 0.1 ? 0.14 : 0), pale = 0.12 * hash(Math.round(x * 13), k, 9); return [c[0] * f + pale * 0.6, c[1] * f + pale * 0.6, c[2] * f + pale * 0.55]; };
  const front = (x, t, d = 0) => [(2 * x - 1) * (U + 0.08 + O * (1 - t)), lerp(v0, v1, t), lerp(y0, y1, t) - d], side = (s) => (x, t, d = 0) => [s * (U + 0.08 + O * (1 - t)), lerp(lerp(v0, v1, t), end, x), lerp(y0, y1, t) - d];
  for (const [fn, n, k, nor, len] of [[front, 46, 1, [0, -1], 2 * U + 2], [side(-1), 5, 2, [-1, 0], 3], [side(1), 5, 3, [1, 0], 3]]) {
    T.grid((x, t) => K.X(...fn(x, t)), n, 3, { col: shade(k), face: [0, 1, 0], uv: (x, t) => [x * len / 1.2, t * sl / 1.2] }); K.m('wood').grid((x, t) => K.X(...fn(x, t, 0.12)), Math.max(1, n >> 3), 1, { col: lin('#5b4a3c'), face: [0, -1, 0], uv: (x, t) => [t * sl, x * len] });
    P.grid((x, t) => K.X(...fn(x, 0, 0.14 * (1 - t))), Math.max(1, n >> 3), 1, { col: lin('#3a2a24'), face: (() => { const d = K.dir(...nor); return [d[0], 0, d[1]]; })() });
  }
  for (const s of [-1, 1]) { K.sweep('tiled', [[s * (U + 0.08 + O), v0, y0], [s * (U + 0.08), v1, y1]], 0.2, 0.1, { col: '#93503e' }); const f = side(s), a = f(1, 0), b = f(1, 1), d = K.dir(0, 1); P.tri(K.X(...a), K.X(...b), K.X(s * U, end, y0), [0, 0], [1, 1], [1, 0], lin(GREY), [d[0], 0, d[1]]); }
  K.block('plaster', -U - 0.08, U + 0.08, v1 - 0.03, v1 + 0.08, y1 - 0.05, y1 + 0.04, { col: '#8d8574', sides: 'lrft' });
}

// ------------------------------------------------------------------ two open galleries and the roof
function upper(K) {
  const S = (u) => u + U, mid = (i) => S((PU[i] + PU[i + 1]) / 2), V = 0.3, bay = (f) => Array.from({ length: N }, (_, i) => [mid(i) - 1.32, mid(i) + 1.32, f + 0.04, f + (f > F1 ? 2.85 : 2.62)]);
  for (const [f, c] of [[F1, C1], [F2, C2]]) { wall(K, [-U, BACKV + 0.05], [U, BACKV + 0.05], [0, -1], f - 0.1, c, bay(f), { col: BACK, t: 0.28 }); K.block('plaster', -U, U, V, BACKV + 0.1, f - 0.3, f, { col: '#a9a394', sides: 'fut' }); K.block('plaster', -U, U, V + 0.3, BACKV + 0.1, c - 0.02, c + 0.1, { col: lin('#e6dfc9').map(x => x * 1.35), sides: 'u' }); }
  K.wall(-U, U, V - 0.2, BACKV + 0.3, F1 + 0.2, TOP);
  // beams under the upper gallery: a parapet that sticks out over a lower band, dark with rain below the edge
  K.block('plaster', -U, U, V + 0.06, V + 0.36, 7.62, 8.06, { col: GREY, sides: 'lrfbu' }); K.block('plaster', -U, U, V - 0.02, V + 0.36, 8.06, F2 + 0.03, { col: PALE, sides: 'lrfbtu' }); K.block('plaster', -U - 0.06, U + 0.06, V - 0.1, V + 0.4, F2 + 0.03, F2 + 0.1, { col: '#c9c2af', sides: 'lrfbtu' });
  K.block('plaster', -U, U, V + 0.04, V + 0.36, 11.68, C2, { col: PALE, sides: 'lrfbu' });
  // slanting board under the eaves
  const d = K.dir(0, -1); K.m('plaster').quad(K.X(-U - 0.6, V + 0.04, C2), K.X(U + 0.6, V + 0.04, C2), K.X(U + 0.6, -0.72, TOP - 0.12), K.X(-U - 0.6, -0.72, TOP - 0.12), [0, 0, 7.5, 0.3], lin('#d9d1b4').map(x => x * 1.45), [d[0] * 0.8, -0.6, d[1] * 0.8]);
  PU.forEach((u, i) => {
    const c = worn(PILLAR, i + 80, 0.16), side = i < N ? 1 : -1;
    for (const [y0, y1] of [[F1, 7.64], [F2 + 0.08, 11.73]]) { K.block('plaster', u - 0.27, u + 0.15, V - 0.14, V + 0.345, y0, y1, { col: side > 0 ? c : worn('#b7b1a0', i), sides: 'lrfb' }); K.block('plaster', u + 0.15, u + 0.29, V - 0.04, V + 0.32, y0, y1, { col: GREY, sides: 'rfb' }); }
    K.block('plaster', u - 0.3, u + 0.3, V - 0.18, V + 0.02, 7.64, F2 + 0.115, { col: c, sides: 'lrftu' }); K.block('plaster', u - 0.34, u + 0.34, V - 0.2, V + 0.4, 11.59, 11.73, { col: PILLAR, sides: 'lrfbu' }); K.block('plaster', u - 0.1, u + 0.1, -0.2, V + 0.1, 11.79, 12.15, { col: PALE, sides: 'lrfu' });
    K.near(() => { K.sweep('plain', [[u, V - 0.17, 11.43], [u, V - 0.34, 11.78], [u, -0.66, 12.25]], 0.05, 0.05, { col: RUST, caps: false }); K.block('plain', u - 0.31, u + 0.31, V - 0.185, V, 7.61, 7.645, { col: GRIME, sides: 'lrfu' }); });
    if (i === N) return; const a = u + 0.29, b = PU[i + 1] - 0.27;
    rails(K, [a, V + 0.08], [b, V + 0.08], F1 + 0.02, F1 + 0.94, [0, -1], [0.7, 0.75, 0.7], 0); rails(K, [a, V + 0.08], [b, V + 0.08], F2 + 0.1, F2 + 0.98, [0, -1], [0.62, 0.85, 0.72], 0);
  });
  // ends of the galleries: a wall with an opening; the right one has a white lattice frame
  for (const s of [-1, 1]) for (const [f, c] of [[F1, C1], [F2, C2]]) { K.panel('plaster', [s * (U - 0.02), V + 0.02], [s * (U - 0.02), BACKV + 0.3], [s, 0], sq(0, BACKV + 0.28 - V, f - 0.4, c + 0.3), { t: 0.22, col: SIDE, back: BACK, holes: [sq(0.34, BACKV - V - 0.05, f + 0.95, f + 2.6)] }); K.near(() => { for (const y of [0.95, 1.78, 2.55]) K.box(s * (U - 0.14), s * (U - 0.08), V + 0.34, BACKV - 0.05, f + y, f + y + 0.05, '#e4e2d8'); for (const v of [V + 0.34, V + 0.76, BACKV - 0.1]) K.box(s * (U - 0.14), s * (U - 0.08), v, v + 0.05, f + 0.95, f + 2.6, '#e4e2d8'); }); }
  // a few pots on the galleries
  K.near(() => { for (const [i, t, f, col, r] of [[0, 0.7, F1, '#5d8038', 0.24], [2, 0.2, F2, '#6b8f3f', 0.2], [2, 0.34, F2, '#4f7434', 0.17], [4, 0.75, F2, '#5d8038', 0.22], [4, 0.25, F1, '#6f9444', 0.2], [6, 0.5, F2, '#567a38', 0.22]]) { const u = PU[i] + 0.4 + t * 3.1, v = V + 0.24, y = f + 0.62; K.lathe('plain', u, v, y, [[0.09, 0], [0.13, 0.2], [0.14, 0.22], [0, 0.22]], { col: '#a5573f', n: 8 }); for (let k = 0; k < 4; k++) K.blob('lawn', u + (hash(i, k, 1) - 0.5) * r * 1.4, v + (hash(i, k, 2) - 0.5) * 0.16, y + 0.3 + hash(i, k, 3) * r * 1.3, [r * 0.55, r * 0.5, r * 0.5], { col: lin(col).map(x => x * 5), n: 6, k: 4 }); } });
}

// ------------------------------------------------------------------ side and back walls, the two wings behind, tiled roofs
function wings(K) {
  const rows = (L, step, w, skip = () => false) => { const n = Math.max(1, Math.round(L / step)), o = []; for (const f of [Y, F1, F2]) for (let i = 0; i < n; i++) if (!skip(i, f)) { const s = (i + 0.5) * L / n; o.push([s - w / 2, s + w / 2, f + 1, f + 2.5]); } return o; };
  const side = (A, B, n, step, o = {}) => { const L = Math.hypot(B[0] - A[0], B[1] - A[1]), doors = o.door ? [[o.door - 0.75, o.door + 0.75, Y - 0.1, 2.5, 'glass']] : []; wall(K, A, B, n, 0, TOP, [...rows(L, step, 1.3, (i, f) => o.none || (o.door && f === Y && Math.abs((i + 0.5) * L / Math.max(1, Math.round(L / step)) - o.door) < 1.6)), ...doors], { col: o.col || SIDE, kind: 'shut' });
    for (const f of [F1, F2]) { const W = K.sub(...A, (B[0] - A[0]) / L, (B[1] - A[1]) / L), g = K.dir(...n), h = W.dir(0, 1), up = g[0] * h[0] + g[1] * h[1] > 0 ? 1 : -1; W.block('plaster', 0, L, 0, up * 0.05, f - 0.28, f - 0.1, { col: PALE, sides: up > 0 ? 'btu' : 'ftu' }); } };
  side([-U, BACKV], [-U, D], [-1, 0], 3); side([U, BACKV], [U, 11.8], [1, 0], 3.3); side([U, 11.8], [U, 24.1], [1, 0], 4, { none: 1 }); side([U, 24.1], [U, 29.45], [1, 0], 3);
  side([-U, D], [4.6, D], [0, 1], 3.9, { door: 9.5 }); side([4.6, D], [4.6, 21.1], [-1, 0], 3.4, { door: 6.8 }); side([-13.2, 20.9], [4.6, 21.05], [0, -1], 3.55, { door: 5.3 }); side([-13.2, 20.9], [-13.2, 29.4], [-1, 0], 3.6); side([-13.2, 29.4], [U, 29.45], [0, 1], 4.4);
  K.wall(-U, U, BACKV, D, 0, TOP); K.wall(4.6, U, D, 21, 0, TOP); K.wall(-13.2, U, 20.95, 29.45, 0, TOP);
  for (const [u, v, n] of [[-4.9, D, 1], [4.6, 14.1, 0], [-7.9, 20.9, -1]]) K.block('stone', n ? u - 1 : u - 0.5, n ? u + 1 : u, n ? Math.min(v, v + n * 0.5) : v - 1, n ? Math.max(v, v + n * 0.5) : v + 1, 0, 0.12, { col: '#a19d92', floor: 1 });
  // flat ceilings and the roofs on them
  for (const [a, b, c, d] of [[-U, U, V0, D], [4.6, U, D, 21], [-13.2, U, 20.9, 29.45]]) K.floor(rect(a, b, c, d), TOP);
  const o = { type: 'gable', curve: 1, sag: 0.04, col: ROOF, ridgeCol: '#8f8674', ends: 0, seg: 14, rw: 0.26, rh: 0.2, under: '#a59d88', edges: true };
  K.roof4(-U - 0.75, U + 0.75, -0.82, D + 0.6, TOP, 1.75, o); K.roof4(-13.9, U + 0.55, 20.4, 30.05, TOP, 1.95, o); K.roof4(4.05, U + 0.5, 3.4, 25.2, TOP - 0.02, 1.68, { ...o, along: 'v' });
  K.block('plaster', -U - 0.7, U + 0.7, -0.78, -0.7, TOP - 0.16, TOP - 0.02, { col: '#4b443c', sides: 'lrfb' });
  // gable triangles
  for (const [u, s, a, b, h] of [[-U, -1, 0.2, D, 1.75], [U, 1, 0.2, D, 1.75], [-13.2, -1, 20.9, 29.4, 1.95], [U, 1, 20.9, 29.4, 1.95]]) K.panel('plaster', [u, a], [u, b], [s, 0], [[0, TOP - 0.45], [b - a, TOP - 0.45], [b - a, TOP + 0.12], [(b - a) / 2, TOP + h - 0.14], [0, TOP + 0.12]], { t: 0.2, col: SIDE, both: false, rim: false });
}
const V0 = -0.75;

// ------------------------------------------------------------------ yard behind the gate on the left
function yard(K) {
  K.ground('cement', [[-21.2, 0.2], [-U, 0.2], [-U, D], [4.6, D], [4.6, 21.1], [-13.2, 21], [-21.2, 21]], 0.021, '#d6d2c6');
  K.tree(-0.6, 14.6, 0.95, 'sau'); K.tree(-9.5, 13.6, 0.8, 'bang');
  for (const [u, v] of [[-0.6, 14.6], [-9.5, 13.6]]) { K.lathe('stone', u, v, 0, [[1.15, 0], [1.15, 0.32], [0.95, 0.32], [0.95, 0.2], [0, 0.2]], { col: '#b9b4a6', n: 14 }); K.wall(u - 0.8, u + 0.8, v - 0.8, v + 0.8, 0, 0.5); }
  // piece of tiled wall, pillar beside the house, two leaves of blue-grey iron that rise to the middle; the right one stands ajar
  const v = 0.45, a = -19.1, b = -15.15, H = 2.75; K.block('stone', -21.2, a, v - 0.14, v + 0.14, 0, 2.7, { col: '#dcd9cd', solid: 1 }); K.block('plaster', -21.26, a + 0.06, v - 0.2, v + 0.2, 2.7, 2.8, { col: '#c5c0b0', sides: 'lrfbtu' }); K.block('plaster', b, b + 0.55, v - 0.26, v + 0.26, 0, H, { col: PILLAR, solid: 1 }); K.block('plaster', b - 0.06, b + 0.61, v - 0.32, v + 0.32, H, H + 0.12, { col: PALE, sides: 'lrfbtu' });
  const w = (b - a) / 2 - 0.04, iron = { col: '#41555f' }, leaf = (G) => {
    const top = (s) => 2.12 + 0.42 * Math.sin(s / w * Math.PI / 2) ** 2; for (const [s0, s1] of [[0, 0.07], [w - 0.07, w]]) G.block('plain', s0, s1, -0.03, 0.03, 0.08, top(s0) + 0.02, iron); G.sweep('plain', Array.from({ length: 9 }, (_, i) => [w * i / 8, 0, top(w * i / 8)]), 0.06, 0.07, iron); for (const y of [0.12, 0.62, 1.86]) G.block('plain', 0, w, -0.022, 0.022, y, y + 0.06, iron); G.wall(0, w, -0.05, 0.05, 0, 2.2);
    K.near(() => { const m = 15; for (let i = 1; i < m; i++) { const s = w * i / m; G.block('plain', s - 0.013, s + 0.013, -0.013, 0.013, 0.12, top(s) + (i % 2 ? 0.16 : 0.1), { ...iron, sides: 'lrfb' }); } G.sheet(G.m('plain'), [0.07, 0], [w - 0.07, 0], 0.18, 0.62, [0, -1], null, '#4a606b'); G.sheet(G.m('plain'), [0.07, 0.005], [w - 0.07, 0.005], 0.18, 0.62, [0, 1], null, '#4a606b'); });
  };
  leaf(K.sub(a + 0.02, v, 1, 0)); leaf(K.sub(b - 0.02, v, -0.3, 0.954, true));
}
