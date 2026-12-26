// Shared tools of the hospital (hospital.js, hosp-*.js): the words on its boards, windows with real depth, dark panes, cars, benches, roads with kerbs.
import { HROOMS } from './plan.js';
import { circle } from '../heritage/kit.js';
import { hash, lin } from '../townkit.js';
import { seat, litPane } from './stage.js';

// ------------------------------------------------------------------ words
const GREEN = '#0e7c63', RED = '#c4231c', BLUE = '#1c5fb0', INK = '#1f2a30';
/** key → [text, background, letters]; the names of the rooms are added under their own text. */
const MORE = {
  gilt: ['BỆNH VIỆN 105', null, '#e6b750'], red: ['BỆNH VIỆN 105', '#c01f1a', '#ffd93a'], cc: ['CẤP CỨU', RED, '#ffffff'], canteen: ['CĂNG TIN', RED, '#ffe45c'], pill: ['QUẦY THUỐC', GREEN, '#ffffff'], cars: ['NHÀ ĐỂ Ô TÔ', BLUE, '#ffffff'], bikes: ['NHÀ ĐỂ XE MÁY', BLUE, '#ffffff'], atm: ['MÁY RÚT TIỀN', '#1f3f9a', '#ffffff'],
  a5: ['NHÀ A5 · KHU ĐIỀU TRỊ', '#7a4a2c', '#ffe9b8'], map: ['SƠ ĐỒ BỆNH VIỆN', BLUE, '#ffffff'], lift: ['THANG MÁY', INK, '#ffffff'], stairs: ['CẦU THANG BỘ', GREEN, '#ffffff'],
  v1: ['TẬN TÂM', '#c01f1a', '#ffe45c'], v3: ['THÂN THIỆN', '#c01f1a', '#ffe45c'],
  w0: ['↑ CẤP CỨU · X-QUANG · SIÊU ÂM', BLUE, '#ffffff'], e0: ['↑ NHÀ THUỐC · KHÁM BỆNH · VIỆN PHÍ', BLUE, '#ffffff'], w1: ['↑ RĂNG HÀM MẶT · MẮT · PHỤC HỒI', BLUE, '#ffffff'], e1s: ['↑ DA LIỄU · TIM MẠCH · TIÊM CHỦNG', BLUE, '#ffffff'],
  w2: ['↑ PHÒNG MỔ 1 · 2 · GÂY MÊ', BLUE, '#ffffff'], e2: ['↑ HỒI SỨC · PHÒNG GIAO BAN', BLUE, '#ffffff'], w3: ['↑ BUỒNG BỆNH 401 – 403, 406 – 407', BLUE, '#ffffff'], e3: ['↑ BUỒNG BỆNH 404 – 405, 408', BLUE, '#ffffff'], back: ['↑ THANG MÁY · LỐI RA', GREEN, '#ffffff'],
};
const NAMES = [...new Set(HROOMS.map(r => r[6]))], KEYS = [...NAMES, ...Object.keys(MORE)];
export const WORDS = [...NAMES.map(n => [n, n === 'KHOA CẤP CỨU' ? RED : GREEN, '#ffffff']), ...Object.values(MORE)];
/** Words between A and B with their middle at height ym, never squeezed: the height follows from the length of the text (hmax: not higher than this). */
export function plate(K, key, A, B, ym, n, hmax = 9) {
  const i = KEYS.indexOf(key), f = Math.min(1, (WORDS[i][0].length * 64 + 80) / 1024), L = Math.hypot(B[0] - A[0], B[1] - A[1]); let h = L / (8 * f), q = 0.5; if (h > hmax) { q *= hmax / h; h = hmax; }
  const m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], d = [(B[0] - A[0]) * q, (B[1] - A[1]) * q], [u0, v0, u1, v1] = K.S.textUV(i), c = (u0 + u1) / 2, w = (u1 - u0) / 2 * f;
  K.sheet(K.S.text, [m[0] - d[0], m[1] - d[1]], [m[0] + d[0], m[1] + d[1]], ym - h / 2, ym + h / 2, n, [c - w, v0, c + w, v1]); return h;
}
/** A board: box with a frame and the words on it (both: on both faces). It stands on the line A → B, t thick. */
export function board(K, key, A, B, y0, y1, n, { t = 0.08, frame = '#d9dcdc', both = false } = {}) {
  const L = Math.hypot(B[0] - A[0], B[1] - A[1]), G = K.sub(...A, (B[0] - A[0]) / L, (B[1] - A[1]) / L), bg = WORDS[KEYS.indexOf(key)][1] || INK; G.box(-0.04, L + 0.04, -t / 2 + 0.012, t / 2 - 0.012, y0 - 0.04, y1 + 0.04, frame, { under: 1 }); G.box(0, L, -t / 2, t / 2, y0, y1, bg);
  for (const s of both ? [1, -1] : [1]) { const N = [n[0] * s, n[1] * s], o = t / 2 + 0.012; plate(K, key, [A[0] + N[0] * o, A[1] + N[1] * o], [B[0] + N[0] * o, B[1] + N[1] * o], (y0 + y1) / 2, N, y1 - y0); }
}

// ------------------------------------------------------------------ walls and windows
export const WHITE = '#f1f0ea', SOFT = '#dcdad0', BROWN = '#96623f', FRAME = '#4b555a', STONE = '#8f8b84', INNER = '#eef1ec';
export const range = (n) => Array.from({ length: n }, (_, i) => i), rect = (a, b, c, d) => [[a, c], [b, c], [b, d], [a, d]], both = [-1, 1];
/** Kit along a wall A → B whose outside looks to `out`: a along the wall, b into the building. */
export function side(K, A, B, out) { const L = Math.hypot(B[0] - A[0], B[1] - A[1]), d = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], flip = d[1] * out[0] - d[0] * out[1] < 0; return [K.sub(...A, ...d, flip), L]; }
/** Dark window glass that mirrors the sky: lighter towards the top, every pane a little different. */
export function pane(K, a0, a1, b, y0, y1, k = 1) {
  const N = K.dir(0, -1), A = K.X(a0, b, y0), B = K.X(a1, b, y0), C = K.X(a1, b, y1), D = K.X(a0, b, y1), g = k * (0.82 + hash(Math.round(A[0] * 3), Math.round(A[2] * 3), Math.round(y0 * 5)) * 0.36), lo = lin('#1c2a33').map(x => x * g), hi = lin('#6f8f9f').map(x => x * g), n = [N[0], 0, N[1]], m = K.m('plain');
  const f = (B[0] - A[0]) * N[1] - (B[2] - A[2]) * N[0] > 0, put = (P, c) => m.vert(P, n, [0, 0], c); for (const [p, q, r] of [[[A, lo], [B, lo], [C, hi]], [[A, lo], [C, hi], [D, hi]]]) { put(...p); if (f) { put(...q); put(...r); } else { put(...r); put(...q); } }
}
/** Window in the opening a0 … a1 × y0 … y1: frame at depth b, bars at the places va (along) and hy (heights); open: clear glass, seen from both sides. */
export function win(G, a0, a1, y0, y1, { b = 0.12, w = 0.06, d = 0.07, va = [], hy = [], open = false, col = FRAME, tint = '#d3e3e8', blind = 0, blindCol = '#e9e3d2' } = {}) {
  const h = w / 2, S = open ? 'lrfb' : 'lrf', T = open ? 'tufb' : 'tf';
  for (const a of [a0 + h, ...va, a1 - h]) G.block('plain', a - h, a + h, b, b + d, y0, y1, { col, sides: S }); for (const y of [y0 + h, ...hy, y1 - h]) G.block('plain', a0 + w, a1 - w, b + 0.008, b + d - 0.008, y - h, y + h, { col, sides: T });
  if (open) { G.sheet(G.m('glass'), [a0, b + d / 2], [a1, b + d / 2], y0, y1, [0, -1], null, tint); if (blind) G.sheet(G.m('room'), [a0 + w, b + d + 0.03], [a1 - w, b + d + 0.03], y1 - (y1 - y0) * blind, y1, [0, -1], null, blindCol); }
  else { const cut = [a0, ...va, a1]; for (let i = 0; i + 1 < cut.length; i++) pane(G, cut[i], cut[i + 1], b + d / 2, y0, y1); for (const [p, q] of a1 - a0 > 4 ? cut.slice(1).map((c, i) => [cut[i], c]) : [[a0, a1]]) litPane(G, [p, b + d / 4], [q, b + d / 4], y0, y1, [0, -1]); }
}
/** Storeys of window bands on a wall of length L (frame of side()): white strips right through, between them windows and brown fields.
 *  rows: [{ lo, hi, bays: [0, …, L], open, milk: (a) → frosted glass there? }]; t: thickness. The bands lie back, sills and heads stick out. */
export function bands(G, L, y0, y1, rows, { t = 0.3, col = WHITE, pier = 0.5, pierCol = BROWN, ledge = 0.12, top = 0, inner = false, hy = 0.5, mull = 1.05, ends = 0.25 } = {}) {
  let y = y0; const strip = (a, b, s) => { G.block('plaster', 0, L, 0, t, a, b, { col, sides: s }); if (inner) G.sheet(G.m('room'), [0, t + 0.004], [L, t + 0.004], a, b, [0, 1], null, INNER); };
  for (const r of rows) {
    strip(y, r.lo, 'ft' + (y > y0 ? 'u' : '')); y = r.hi; if (ledge) { G.block('plaster', -0.02, L + 0.02, -ledge, 0, r.lo - 0.1, r.lo, { col: SOFT, sides: 'ftulr' }); G.block('plaster', -0.02, L + 0.02, -ledge, 0, r.hi, r.hi + 0.09, { col: SOFT, sides: 'ftulr' }); }
    const B = r.bays, n = B.length - 1, S = inner ? 'lrfb' : 'lrf'; B.forEach((a, i) => { const e = i === 0 || i === n, p = e ? ends : pier / 2, a0 = i === 0 ? 0 : a - p, a1 = i === n ? L : a + p; if (a1 - a0 > 0.01) G.block('plaster', a0, a1, e ? 0 : 0.05, t - (inner ? 0.01 : 0), r.lo, r.hi, { col: e ? col : pierCol, sides: S }); });
    for (let i = 0; i < n; i++) { const a0 = B[i] + (i ? pier / 2 : ends), a1 = B[i + 1] - (i + 1 < n ? pier / 2 : ends), w = a1 - a0, m = Math.max(1, Math.round(w / mull)); if (w < 0.25) continue; const q = hash(Math.round(r.lo * 7), i, Math.round(L)), milk = r.milk?.((a0 + a1) / 2); win(G, a0, a1, r.lo, r.hi, { va: range(m - 1).map(j => a0 + w * (j + 1) / m), hy: hy ? [r.hi - hy] : [], open: r.open, blind: milk ? 1 : r.open && q < 0.3 ? 0.2 + q * 1.4 : 0, ...(milk && { blindCol: '#d5e2e4' }) }); }
  }
  strip(y, y1, 'fu' + (top ? 'tb' : ''));
}
/** About every `step` metres one boundary; the walls in `cuts` always get one, grid lines too close to them go. */
export function bays(L, step, cuts = [], shift = 0) { const n = Math.round(L / step), g = range(n - 1).map(i => (i + 1) * L / n).filter(a => cuts.every(c => Math.abs(c - shift - a) > 0.95)); return [0, ...g, ...cuts.map(c => c - shift).filter(a => a > 0.6 && a < L - 0.6), L].sort((a, b) => a - b); }
/** Low wall round a flat roof with its coping: outline points in order, inside is reached with `inn` metres. */
export function parapet(K, path, y0, y1, { t = 0.24, col = WHITE, cap = '#c9c6ba' } = {}) { for (let i = 0; i + 1 < path.length; i++) { const [a, b] = [path[i], path[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), G = K.sub(...a, (b[0] - a[0]) / L, (b[1] - a[1]) / L); G.block('plaster', -t / 2, L + t / 2, -t / 2, t / 2, y0, y1, { col, sides: 'fblr' }); G.block('plaster', -t / 2 - 0.07, L + t / 2 + 0.07, -t / 2 - 0.07, t / 2 + 0.07, y1, y1 + 0.1, { col: cap, sides: 'fblrtu' }); } }
/** Flat disc on an upright surface: cross, wheel, emblem. */
export const disc = (K, A, d, s, y, r, n, col, mat = 'plain', k = 12) => K.panel(mat, A, [A[0] + d[0], A[1] + d[1]], n, circle(s, y, r, k), { t: 0, col, both: false, rim: false });
/** Red cross on a white field; middle at s metres from A along d, on a surface looking to n; r = half its height. */
export function cross(K, A, d, s, y, r, n, { field = 1, col = '#d3231d', mat = 'plain' } = {}) {
  const e = (o) => [A[0] + n[0] * o, A[1] + n[1] * o], w = r * 0.32; if (field) disc(K, e(0.015), d, s, y, r * 1.45, n, '#ffffff', mat, 18);
  K.panel(mat, e(0.05), [e(0.05)[0] + d[0], e(0.05)[1] + d[1]], n, [[-w, -r], [w, -r], [w, -w], [r, -w], [r, w], [w, w], [w, r], [-w, r], [-w, w], [-r, w], [-r, -w], [-w, -w]].map(p => [s + p[0], y + p[1]]), { t: 0.04, col, both: false });
}
/** Outdoor part of an air conditioner on a wall (frame of side()). */
export const cooler = (G, a, y) => G.near(() => { G.block('plain', a - 0.42, a + 0.42, -0.36, -0.05, y, y + 0.58, { col: '#dcddd8', sides: 'lrftu' }); disc(G, [a, -0.37], [1, 0], -0.1, y + 0.29, 0.2, [0, -1], '#52585a', 'plain', 9); G.box(a - 0.36, a - 0.3, -0.36, 0, y - 0.1, y, '#8a8f90'); G.box(a + 0.3, a + 0.36, -0.36, 0, y - 0.1, y, '#8a8f90'); });

// ------------------------------------------------------------------ vehicles (they stand still)
const BODY = [[-2.2, 0.62, 0.36, 0.6], [-2.12, 0.79, 0.24, 0.7], [-1.85, 0.87, 0.2, 0.79], [-1.1, 0.9, 0.19, 0.9], [0, 0.9, 0.19, 0.94], [1.3, 0.9, 0.19, 0.97], [1.85, 0.88, 0.22, 0.96], [2.12, 0.81, 0.28, 0.9], [2.2, 0.7, 0.42, 0.8]].map(([z, w, a, b]) => { const h = [[0.92, a], [1, a + 0.12], [1, a + (b - a) * 0.42], [0.985, b - 0.12], [0.93, b - 0.03], [0.5, b + 0.015]]; return [...h.map(([k, y]) => [-w * k, z, y]), ...h.slice().reverse().map(([k, y]) => [w * k, z, y])]; });
const wheel = (T, x, z, r) => { const s = Math.sign(x), d = [0, 1]; disc(T, [x - s * 0.004, z], d, 0, r + 0.03, r * 1.16, [s, 0], '#0f1112', 'plain', 11); disc(T, [x + s * 0.012, z], d, 0, r, r, [s, 0], '#1f2123', 'plain', 11); disc(T, [x + s * 0.024, z], d, 0, r, r * 0.58, [s, 0], '#969da1', 'plain', 8); disc(T, [x + s * 0.034, z], d, 0, r, r * 0.2, [s, 0], '#4a5054', 'plain', 5); };
/** A parked car, 4.4 m; k: where its front looks (0: −v, 1: +u, 2: +v, 3: −u); tall: 1 = saloon … 1.25 = small van. */
export function car(K, u, v, k, col, tall = 1) {
  const T = K.turn(u, v, k); T.wall(-0.9, 0.9, -2.2, 2.2, 0, 1.5);
  K.near(() => {
    const m = T.m('plain'), top = 0.94 + 0.47 * tall, G = '#1b2429', back = tall > 1.1 ? 1.95 : 1.72, rb = tall > 1.1 ? 1.7 : 0.98; m.grid((s, t) => T.X(...BODY[Math.round(t * 8)][Math.round(s * 11)]), 11, 8, { col: lin(col), from: T.X(0, 0, 0.5) });
    const q = (a, b, c, d, n, cc) => { const N = T.dir(n[0], n[2]); m.quad(T.X(...a), T.X(...b), T.X(...c), T.X(...d), null, lin(cc), [N[0], n[1], N[1]]); }, A = [0.8, -1.0, 0.89], B = [0.62, -0.24, top], C = [0.8, back, 0.93], D = [0.62, rb, top], mx = (p) => [-p[0], p[1], p[2]];
    q(mx(A), A, B, mx(B), [0, 0.6, -0.8], G); q(mx(C), C, D, mx(D), [0, 0.6, 0.8], G); q(A, C, D, B, [0.93, 0.36, 0], G); q(mx(A), mx(C), mx(D), mx(B), [-0.93, 0.36, 0], G); T.block('plain', -0.64, 0.64, -0.28, rb + 0.04, top - 0.01, top + 0.045, { col, sides: 'lrfbt' });
    for (const s of both) { const P = (z, o) => [s * (0.8 - 0.18 * o + 0.012), z, 0.9 + (top - 0.9) * o]; for (const z of tall > 1.1 ? [0.36, 1.3] : [0.36]) q(P(z, 0), P(z + 0.1, 0), P(z + 0.08, 1), P(z + 0.02, 1), [s, 0.3, 0], col); q([s * 0.78, -1.04, 0.9], [s * 0.82, -0.94, 0.9], [s * 0.655, -0.2, top], [s * 0.6, -0.26, top], [s, 0.4, -0.3], col); T.block('plain', s * 0.9 - 0.06, s * 0.9 + 0.1 * s, -0.74, -0.6, 0.9, 1.02, { col });
      T.block('plain', s * 0.62 - 0.17, s * 0.62 + 0.17, -2.17, -2.05, 0.56, 0.7, { col: '#e9eef0', sides: 'ftlr' }); T.block('plain', s * 0.6 - 0.16, s * 0.6 + 0.16, 2.08, 2.2, 0.7, 0.84, { col: '#a81c16', sides: 'btlr' }); for (const z of [-1.36, 1.36]) wheel(T, s * 0.905, z, 0.32); }
    T.block('plain', -0.6, 0.6, -2.215, -2.1, 0.34, 0.56, { col: '#23282b', sides: 'ft' }); T.block('plain', -0.68, 0.68, 2.1, 2.215, 0.4, 0.68, { col, sides: 'bt' }); T.sheet(m, [-0.26, 2.225], [0.26, 2.225], 0.5, 0.62, [0, 1], null, '#eef0ee');
  });
}
/** White ambulance, 5.2 m, red band, cross and blue light. */
export function ambulance(K, u, v, k) {
  const T = K.turn(u, v, k); T.wall(-0.98, 0.98, -2.6, 2.6, 0, 2.2); T.panel('plain', [0.96, -2.6], [0.96, 2.6], [1, 0], [[0, 0.36], [5.2, 0.36], [5.2, 2.2], [5.08, 2.36], [1.62, 2.36], [1.2, 2.2], [0.72, 1.32], [0.1, 1.08], [0, 0.9]], { t: 1.92, col: '#f6f6f3' });
  const m = T.m('plain'), N = T.dir(0, -1), y = (z) => 1.32 + (z + 1.88) / 0.48 * 0.88 + 0.045; m.quad(T.X(-0.86, -1.86, y(-1.86)), T.X(0.86, -1.86, y(-1.86)), T.X(0.8, -1.44, y(-1.44)), T.X(-0.8, -1.44, y(-1.44)), null, lin('#1b2429'), [N[0], 0.5, N[1]]);
  K.near(() => {
    for (const s of both) { const x = s * 0.975, n = [s, 0], S = (a, b, c, d, col) => T.sheet(m2(T), [x, a], [x, b], c, d, n, null, col); S(-1.42, -0.5, 1.28, 1.92, '#1b2429'); S(-0.2, 0.9, 1.4, 1.95, '#26343b'); S(-2.5, 2.58, 0.92, 1.1, '#d3231d'); S(-0.38, -0.36, 0.5, 2.1, '#aeb3b4'); S(1.02, 1.04, 0.5, 2.1, '#aeb3b4'); cross(T, [x, 1.75], [0, 1], 0, 1.62, 0.24, n, { field: 0 }); plate(T, 'cc', [x + s * 0.01, -0.3], [x + s * 0.01, 1], 0.72, n, 0.3); for (const z of [-1.62, 1.55]) wheel(T, x, z, 0.36); T.block('plain', s * 0.8 - 0.14, s * 0.8 + 0.14, -2.64, -2.5, 0.72, 0.9, { col: '#f2f5f4', sides: 'ftlr' }); T.block('plain', s * 0.84 - 0.08, s * 0.84 + 0.08, 2.58, 2.63, 0.7, 1.05, { col: '#b01c16', sides: 'btlr' }); T.block('plain', s * 1 - 0.05, s * 1.12, -1.6, -1.48, 1.3, 1.6, { col: '#24282a' }); }
    T.block('plain', -0.9, 0.9, -2.66, -2.55, 0.36, 0.62, { col: '#3a3f42', sides: 'ftlr' }); T.sheet(m2(T), [-0.72, 2.612], [-0.06, 2.612], 1.4, 1.95, [0, 1], null, '#26343b'); T.sheet(m2(T), [0.06, 2.612], [0.72, 2.612], 1.4, 1.95, [0, 1], null, '#26343b'); T.sheet(m2(T), [-0.01, 2.61], [0.01, 2.61], 0.5, 2.1, [0, 1], null, '#9aa0a2'); T.block('plain', -0.9, 0.9, 2.58, 2.68, 0.36, 0.58, { col: '#3a3f42', sides: 'btlr' });
    T.block('plain', -0.62, 0.62, -1.2, -0.94, 2.36, 2.4, { col: '#d6d9d9' }); for (const s of both) T.block('lamp', s * 0.38 - 0.22, s * 0.38 + 0.22, -1.17, -0.97, 2.4, 2.53, { col: '#1b4fd6' }); T.block('plain', -0.14, 0.14, -1.17, -0.97, 2.4, 2.5, { col: '#eceeee' });
  });
}
const m2 = (T) => T.m('plain');
const PAINT = ['#f3f3f0', '#c4c8ca', '#2c3033', '#8f1f1d', '#24405f', '#e9e7e0', '#6c7276', '#3a4a40', '#b8a88a'];
export const paintOf = (i, j) => PAINT[Math.floor(hash(i, j, 61) * PAINT.length)];
/** A row of parked motorbikes along u from u0 to u1 at v, looking to −v (s = −1) or +v. */
export function bikes(K, u0, u1, v, s, seed, full = 0.8) { const n = Math.floor((u1 - u0) / 0.78); let a = null; const end = (b) => { if (a !== null) K.wall(a - 0.32, b + 0.32, v - 0.8, v + 0.8, 0, 1.05); a = null; }; let last = 0; for (let i = 0; i < n; i++) { const u = u0 + (i + 0.5) * (u1 - u0) / n; if (hash(i, seed, 5) > full) { end(last); continue; } if (a === null) a = u; last = u; const [x, z] = K.p(u, v + (hash(i, seed) - 0.5) * 0.16), d = K.dir((hash(i, seed, 3) - 0.5) * 0.16, s); K.ctx.bikes.push([x, z, Math.atan2(-d[1], d[0]), hash(i, seed, 7)]); } end(last); }

// ------------------------------------------------------------------ things that stand about
/** Garden bench; whoever sits on it looks to: 0 −v, 1 +u, 2 +v, 3 −u. */
export function bench(K, u, v, k, y = 0) { const T = K.turn(u, v, k); T.wall(-0.85, 0.85, -0.2, 0.3, y, y + 0.42); for (const x of [-0.42, 0.42]) seat(T, x, 0, x, -1, y, 0.44, 'Ngồi nghỉ'); K.near(() => { for (const x of both) { T.block('stone', x * 0.66 - 0.07, x * 0.66 + 0.07, -0.22, 0.26, y, y + 0.4, { col: '#b9b5aa', sides: 'lrfb' }); T.block('plain', x * 0.66 - 0.03, x * 0.66 + 0.03, 0.22, 0.27, y + 0.4, y + 0.86, { col: '#3c4245' }); } for (const b of [-0.22, -0.06, 0.1]) T.block('wood', -0.85, 0.85, b, b + 0.12, y + 0.4, y + 0.445, { col: '#b98a5c' }); for (const h of [0.56, 0.73]) T.block('wood', -0.85, 0.85, 0.2, 0.235, y + h, y + h + 0.12, { col: '#b98a5c' }); }); }
/** Pair of litter bins: green and orange. */
export function bin(K, u, v, k = 0) { const T = K.turn(u, v, k); T.wall(-0.5, 0.5, -0.22, 0.22, 0, 1); K.near(() => { for (const [x, c] of [[-0.26, '#2f8a4a'], [0.26, '#d9852b']]) { T.block('plain', x - 0.21, x + 0.21, -0.2, 0.2, 0.1, 0.82, { col: c }); T.block('plain', x - 0.23, x + 0.23, -0.22, 0.22, 0.82, 0.94, { col: '#e6e7e3' }); T.sheet(T.m('plain'), [x - 0.13, -0.212], [x + 0.13, -0.212], 0.62, 0.76, [0, -1], null, '#1d2022'); } T.box(-0.5, 0.5, -0.03, 0.03, 0.04, 0.1, '#6d7274'); }); }
/** Street lamp of the town at (u, v), its arm over (tu, tv). */
export function lamp(K, u, v, tu, tv) { const a = K.p(u, v), b = K.p(tu, tv); K.ctx.lamps.push([a[0], a[1], Math.atan2(b[1] - a[1], b[0] - a[0])]); }

// ------------------------------------------------------------------ ways: asphalt with kerbs round everything that is paved
export const inside = (p, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const a = r[i], b = r[j]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
/** Outline of a way of width w along a line. */
export function strip(line, w) { const n = line.length, L = [], R = []; line.forEach((p, i) => { const a = line[Math.max(0, i - 1)], b = line[Math.min(n - 1, i + 1)], d1 = [p[0] - a[0], p[1] - a[1]], d2 = [b[0] - p[0], b[1] - p[1]], u = (d) => { const l = Math.hypot(...d) || 1; return [d[0] / l, d[1] / l]; }, e = i === 0 ? u(d2) : i === n - 1 ? u(d1) : u([u(d1)[0] + u(d2)[0], u(d1)[1] + u(d2)[1]]), c = i === 0 || i === n - 1 ? 1 : Math.max(0.6, e[0] * u(d1)[0] + e[1] * u(d1)[1]), h = w / 2 / c; L.push([p[0] - e[1] * h, p[1] + e[0] * h]); R.push([p[0] + e[1] * h, p[1] - e[0] * h]); }); return [...L, ...R.reverse()]; }
/** Kerb stones round the paved outlines, except where one paved field meets another or `skip` says so. */
export function kerbs(k, polys, skip = () => false, col = '#d2cec1') {
  for (const P of polys) {
    let area = 0; P.forEach((p, i) => { const q = P[(i + 1) % P.length]; area += p[0] * q[1] - q[0] * p[1]; }); const s = area > 0 ? 1 : -1; let path = []; const flush = () => { if (path.length > 1) { const o = [path[0]]; for (let i = 1; i < path.length; i++) { const a = o.at(-1), b = path[i], c = path[i + 1]; if (c && Math.abs((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0])) < 1e-3) continue; o.push(b); } k.sweep('stone', o.map(p => [...p, 0.02]), 0.2, 0.12, { col, caps: true }); } path = []; };
    P.forEach((p, i) => { const q = P[(i + 1) % P.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round(L / 1.2)), N = [(q[1] - p[1]) / L * s, -(q[0] - p[0]) / L * s]; if (L < 0.05) return; for (let j = 0; j < n; j++) { const a = [p[0] + (q[0] - p[0]) * j / n, p[1] + (q[1] - p[1]) * j / n], b = [p[0] + (q[0] - p[0]) * (j + 1) / n, p[1] + (q[1] - p[1]) * (j + 1) / n], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], o = [m[0] + N[0] * 0.3, m[1] + N[1] * 0.3]; if (polys.some(r => r !== P && (inside(o, r) || inside(m, r))) || skip(m)) { flush(); continue; } if (!path.length) path.push(a); path.push(b); } });
    flush();
  }
}
