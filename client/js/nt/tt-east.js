// Fronts on the east side of Phố Tùng Thiện that the house letters of tools/apply-survey.mjs cannot show (Street View, May 2026; only looked at, nothing copied):
// the house with the bowed glass front between brown mouldings, the two concrete fronts with red parapets beside it, the coach office behind its stone portal, the wall with
// posters and the golden gate at the south end, the wide yellow board of the computer shop. Frame: u = metres south along the street (s of the survey), v = metres east of its middle.
// The houses themselves (storeys, side walls, roofs; also what is seen from far away) stand in tools/survey/pho-tung-thien.mjs; this only hangs on their fronts.
import { arch } from '../heritage/kit.js';
import { PAT } from '../landkit.js';
import { hash } from '../townkit.js';

export const WORDS = [
  ['MÁY TÍNH · CAMERA', '#f2b31e', '#c4231c', 'MÁY IN · LINH KIỆN · SỬA CHỮA'], ['XE KHÁCH SƠN TÂY – LÀO CAI', '#e6703a', '#ffffff', 'GIƯỜNG NẰM · CHẠY HẰNG NGÀY'], ['VĂN PHÒNG XE KHÁCH', null, '#a8483c'], ['XE KHÁCH', '#e6703a', '#ffffff', 'BÁN VÉ TẠI ĐÂY'],
];
/** Building line of the houses. */
const E = 15.9;

export default function ttEast(K) { glassHouse(K); redParapets(K); coachOffice(K); southEnd(K); computers(K); showers(K); }

/** The two golden showers before the bowed glass front in full bloom (as in the sample picture; the tree itself: nature.js). */
function showers(K) {
  K.near(() => { for (const [u, v, s] of [[411.4, 11.2, 1.2], [418.9, 11, 1.15]]) for (let i = 0; i < 190; i++) { const a = i * 2.39996, r = Math.sqrt((i + 0.4) / 190) * 2.7 * s, y = (6 - (r / (2.7 * s)) ** 2 * 1.5 - hash(i, u) * 1.5) * s, l = 0.22 + hash(i, v) * 0.3; K.lathe('plain', u + Math.cos(a) * r, v + Math.sin(a) * r, y - l, [[0.012, 0], [0.05, l * 0.5], [0.062, l * 0.85], [0.02, l]], { col: ['#f2c81e', '#e8b814', '#f6d646'][i % 3], n: 4, flat: true }); } });
}

/** The house of the sample picture: open porch with a flat arch, over it a bowed wall of green glass, brown mouldings below and above it. */
function glassHouse(K) {
  const u0 = 414.82, u1 = 419.18, L = u1 - u0, v = E + 1, OC = '#a07a52', OC2 = '#80603f', TAN = '#c6a272', n = 8, bow = (t, r) => [u0 + L * t, E + 0.12 - Math.sin(Math.PI * t) * r];
  for (const [a, b] of [[u0, u0 + 0.5], [u1 - 0.5, u1]]) K.block('plaster', a, b, E - 0.02, v, 0, 4.25, { col: OC, solid: 1, sides: 'lrf' });
  K.panel('plaster', [u0 + 0.5, E + 0.1], [u1 - 0.5, E + 0.1], [0, -1], [[0, 3], [L - 1, 3], [L - 1, 4.25], [0, 4.25]], { t: 0.2, col: OC, holes: [arch(0.02, L - 1.02, 3.02, 3.1, 'low', 10, 0.75)] });
  K.flat(u0 + 0.5, u1 - 0.5, E + 0.3, v, 4.24, '#8c6a4c', -1); K.block('stone', u0 + 0.1, u1 - 0.1, E - 0.35, v, 0, 0.16, { col: '#a89e8c', floor: 1, sides: 'lrft' });
  K.near(() => { for (const a of [u0 + 0.75, u1 - 0.75]) K.pot(a, E - 0.15, 0.16, 0.75, { plant: 'buihoa', size: 0.42 }); });
  const ring = (y0, y1, r, col) => K.prism('plaster', [...Array.from({ length: n + 1 }, (_, i) => bow(i / n, r)), [u1, v], [u0, v]], y0, y1, { col });
  ring(4.22, 4.5, 0.62, OC2); ring(4.5, 4.86, 0.78, OC); ring(4.86, 4.98, 0.9, '#b08d64'); ring(8.32, 8.5, 0.82, OC2); ring(8.5, 8.82, 0.96, OC); ring(8.82, 8.95, 1.06, '#b08d64');
  // panes: four rows between tan bars; every pane mirrors a little more or less of the sky
  const m = K.m('plain'), Y0 = 4.98, Y1 = 8.32, R = 4, r = 0.66, P = (i, y, o = 0) => { const q = bow(i / n, r + o); return K.X(q[0], q[1], y); }, tint = (i, j) => { const h = hash(i * 3.1, j * 7.7, 5), t = 0.55 + j * 0.13 + h * 0.3; return [0.035 * t, 0.25 * t, 0.225 * t]; }, N = (i) => { const a = bow(i / n, r), b = bow((i + 1) / n, r), l = Math.hypot(b[0] - a[0], b[1] - a[1]); return K.dir((b[1] - a[1]) / l, -(b[0] - a[0]) / l); };
  for (let i = 0; i < n; i++) { const d = N(i); for (let j = 0; j < R; j++) { const a = Y0 + (Y1 - Y0) * j / R, b = Y0 + (Y1 - Y0) * (j + 1) / R; m.quad(P(i, a), P(i + 1, a), P(i + 1, b), P(i, b), null, tint(i, j), [d[0], 0.12, d[1]]); } }
  for (let i = 0; i <= n; i++) { const q = bow(i / n, r); K.block('plain', q[0] - 0.045, q[0] + 0.045, q[1] - 0.07, q[1] + 0.02, Y0, Y1, { col: TAN, sides: 'lrf' }); }
  for (let j = 1; j < R; j++) { const y = Y0 + (Y1 - Y0) * j / R; for (let i = 0; i < n; i++) { const a = bow(i / n, r + 0.05), b = bow((i + 1) / n, r + 0.05); K.sweep('plain', [[...a, y - 0.03], [...b, y - 0.03]], 0.07, 0.06, { col: TAN, caps: false }); } }
  for (const [a, b] of [[u0, u0 + 0.12], [u1 - 0.12, u1]]) K.block('plaster', a, b, E + 0.05, v, 4.98, 8.32, { col: OC, sides: 'lrf' });
  K.block('plaster', u0, u1, v - 0.05, v + 0.25, 6.8, 8.85, { col: '#9a8a74', sides: 'lrbt' }); K.block('plaster', u0 + 0.5, u1 - 0.5, 25, 31, 6.8, 10.2, { col: '#e6e2d6', sides: 'lrfb' }); K.roof(u0 + 0.5, u1 - 0.5, 25, 31, 10.2, 1.2, { ov: 0.3, col: '#8a4a3c', wall: '#e6e2d6' });
}

/** The two old concrete fronts to the right of it: red parapets, sun blinds of concrete, three slit windows between fins. */
function redParapets(K) {
  const C = '#b4ad9c', D = '#8f897b', RED = '#c03a2d', DARK = '#26282a'; let a = 419.25, b = 422.9;
  K.block('plaster', a, b, E - 0.62, E, 3.55, 4.55, { col: C, sides: 'lrftu' }); K.block('plaster', a, b, E - 0.5, E, 5.95, 7.05, { col: RED, sides: 'lrftu' }); K.block('plaster', a, b, E - 0.6, E, 7.05, 7.16, { col: D, sides: 'lrftu' });
  K.box(a + 0.1, a + 2.05, E - 0.1, E - 0.02, 4.55, 5.95, DARK); K.near(() => { for (let i = 0; i < 9; i++) K.box(a + 0.16 + i * 0.23, a + 0.19 + i * 0.23, E - 0.5, E - 0.47, 4.55, 5.95, '#5a4a42'); for (const y of [4.98, 5.45]) K.box(a + 0.1, a + 2.05, E - 0.5, E - 0.47, y, y + 0.03, '#5a4a42'); });
  for (let i = 0; i < 6; i++) K.block('plain', a + 2.2, b - 0.12, E - 0.5, E - 0.28, 4.62 + i * 0.22, 4.74 + i * 0.22, { col: '#cfc9ba', sides: 'lrftu' }); K.box(a + 2.2, b - 0.12, E - 0.08, E - 0.02, 4.55, 5.95, DARK);
  a = 422.95; b = 426.95; K.block('plaster', a, b, E - 0.3, E, 3.6, 7.3, { col: '#c4beb0', sides: 'lrftu' }); for (let i = 0; i < 3; i++) { const x = a + 0.42 + i * 1.22; K.box(x, x + 0.56, E - 0.34, E - 0.29, 4.45, 6.6, DARK); K.box(x + 0.06, x + 0.09, E - 0.38, E - 0.34, 4.45, 6.6, '#7a5a48'); K.box(x + 0.45, x + 0.48, E - 0.38, E - 0.34, 4.45, 6.6, '#7a5a48'); K.block('plaster', x - 0.3, x - 0.12, E - 0.62, E - 0.3, 3.6, 7.1, { col: '#cfc9bb', sides: 'lrftu' }); K.block('plaster', x, x + 0.56, E - 0.42, E - 0.3, 6.75, 7.2, { col: RED, sides: 'lrftu' }); K.block('plaster', x - 0.05, x + 0.61, E - 0.5, E - 0.3, 3.75, 4.35, { col: '#aba595', sides: 'lrftu' }); }
  K.block('plaster', b - 0.24, b, E - 0.62, E - 0.3, 3.6, 7.1, { col: '#cfc9bb', sides: 'lrftu' });
}

/** The coach office: portal of pale stone tiles with an orange board, folding fence, the hall behind it, and over it the tall house with its lattice of bricks. */
function coachOffice(K) {
  const S0 = '#cdbf9f', S1 = '#b9ab8c', DK = '#3a3834', u0 = 427, a = 428.3, b = 435.5, u1 = 437.6, H = 4.75, back = 27;
  for (const [x0, x1] of [[u0, a], [b, u1]]) { K.block('stone', x0, x1, E, E + 0.5, 0, H + 1.9, { col: S0, sides: 'lrfbt', solid: 1 }); K.near(() => { for (let y = 0.62; y < H + 1.8; y += 0.62) K.box(x0 + 0.02, x1 - 0.02, E - 0.012, E - 0.004, y, y + 0.02, S1); }); K.wall(x0, x1, E, back, 0, H); K.block('stone', x0 < a ? a - 0.14 : b, x0 < a ? a : b + 0.14, E + 0.5, back, 0, H, { col: '#a89c84', sides: 'lr' }); }
  K.block('plaster', u0, u1, E + 0.05, back, H, H + 0.35, { col: '#a59b88', sides: 'ftu' }); K.ground('cement', [[a, E - 0.1], [b, E - 0.1], [b, back], [a, back]], 0.045, '#d8d0c2');
  K.block('plain', a - 0.5, b + 0.5, E - 0.35, E - 0.05, 4.62, 6.55, { col: '#e6703a', sides: 'lrftbu' }); K.text([a - 0.4, E - 0.36], [b + 0.4, E - 0.36], 4.92, 6.5, [0, -1], 1); K.box(a - 0.5, b + 0.5, E - 0.37, E - 0.35, 4.62, 4.84, '#1f7a4a'); K.text([a, E - 0.12], [b, E - 0.12], 6.62, 7.75, [0, -1], 2); K.box(a + 0.4, b - 0.4, E - 0.1, E - 0.06, 6.55, 6.62, '#8f9599');
  for (const [x0, x1] of [[u0 + 0.05, a - 0.1], [b + 0.12, u1 - 0.1]]) { K.box(x0, x1, E - 0.05, E - 0.01, 0.95, 3.1, '#e6703a'); K.text([x0 + 0.04, E - 0.06], [x1 - 0.04, E - 0.06], 2.3, 2.75, [0, -1], 3); K.box(x0, x1, E - 0.06, E - 0.05, 0.95, 1.12, '#1f7a4a'); K.box(x0 + 0.15, x1 - 0.15, E - 0.06, E - 0.05, 1.3, 2, '#f0e2c4'); }
  // hall: stone pillars, dark glass at the back
  for (const x of [a + 1.6, b - 1.6]) K.block('stone', x - 0.35, x + 0.35, 21, 21.7, 0, H, { col: '#9c8f78', sides: 'lrfb', solid: 1 }); K.box(a, b, back - 0.05, back, 0, H, DK, { solid: 1 }); K.box(a + 1.2, b - 1.2, back - 0.1, back - 0.06, 0.1, 2.9, '#4d6670'); K.near(() => { for (let i = 0; i <= 4; i++) K.box(a + 1.2 + i * 1.2 - 0.03, a + 1.2 + i * 1.2 + 0.03, back - 0.14, back - 0.1, 0.1, 2.9, '#c9ced0'); K.box(a + 2.2, b - 2.2, 23, 23.7, 0, 1.05, '#7a5a3c', { top: '#d8cfbf' }); });
  // folding fence between three red and white boxes
  for (const x of [a + 0.35, a + 1.75, a + 3.6, b - 1.75, b - 0.35]) K.block('plain', x - 0.17, x + 0.17, E + 0.02, E + 0.4, 0, 1.25, { col: '#c4322c', topCol: '#efece4' }); for (let x = a + 0.7; x < b - 0.6; x += 0.2) K.box(x - 0.02, x + 0.02, E + 0.19, E + 0.23, 0.06, 1.08, '#d9dcdc'); for (const y of [0.3, 1.02]) K.box(a + 0.5, b - 0.5, E + 0.18, E + 0.24, y, y + 0.05, '#d9dcdc'); K.wall(a, b, E + 0.05, E + 0.38, 0, 1.4);
  // the house behind: bands of concrete, blue windows, brick lattices; plants on the roof
  const x0 = 420.3, x1 = 437.9, V = 35.95, Y = [10.6, 15, 19.9, 23.6, 27.3]; for (const y of [7, ...Y]) K.block('plaster', x0 - 0.3, x1 + 0.3, V - 1.2, V, y - 0.35, y + 0.3, { col: '#b3a58c', sides: 'lrftu' });
  const lattice = (p, q, y0, y1) => { K.box(p, q, V - 0.7, V - 0.64, y0, y1, '#6a5d49'); const st = 0.62; K.near(() => { for (let y = y0 + 0.08, j = 0; y < y1 - 0.2; y += 0.36, j++) for (let x = p + (j % 2) * st / 2 + 0.05; x < q - 0.3; x += st) K.block('plain', x, x + 0.4, V - 0.82, V - 0.7, y, y + 0.22, { col: hash(x, y) < 0.5 ? '#a8977a' : '#93836a', sides: 'ft' }); }); }, glass = (p, q, y0, y1) => { K.box(p, q, V - 0.12, V - 0.05, y0, y1, '#28486f'); for (let x = p; x <= q + 0.01; x += (q - p) / 4) K.box(x - 0.05, x + 0.05, V - 0.18, V - 0.1, y0, y1, '#c4b79e'); };
  lattice(x0, x0 + 5, Y[0] + 0.3, Y[1] - 0.35); glass(x0 + 5.6, x1 - 0.8, Y[0] + 1, Y[1] - 0.5); glass(x0 + 0.4, x0 + 5, Y[1] + 0.6, Y[2] - 0.6); lattice(x0 + 5.4, x1, Y[1] + 0.3, Y[2] - 0.35); lattice(x0, x1, Y[2] + 0.3, Y[3] - 0.35); lattice(x0, x0 + 7.4, Y[3] + 0.3, Y[4] - 0.35); glass(x0 + 8.2, x1 - 0.4, Y[3] + 0.9, Y[4] - 0.5);
  for (let i = 0; i < 13; i++) { const x = x0 + 0.6 + i * 1.32; K.tree(x, V - 0.4, 1.4 + hash(i, 3) * 1.3, i > 7 && i % 2 ? 'bui' : 'buihoa', Y[4] + 0.28); }
}

/** Wall of stone tiles with posters on top and the golden gate of the yard behind it, up to the corner of ĐT416. */
function southEnd(K) {
  const a = 453.35, b = 462.4, w = 0.28, W = '#c0b294'; K.block('stone', a, b, E, E + w, 0, 2, { col: W, solid: 1 }); for (let x = a + 0.1; x < b; x += 2.25) K.block('plaster', x, x + 0.34, E - 0.08, E + w + 0.08, 0, 2.05, { col: '#d8c68e' });
  for (const [i, x] of [a + 0.2, a + 3.2, a + 6.2].entries()) { K.box(x, x + 2.8, E - 0.02, E + 0.05, 2.08, 3.85, ['#e2683c', '#3f7f6a', '#d85f38'][i]); if (i !== 1) K.text([x + 0.06, E - 0.035], [x + 2.74, E - 0.035], 2.5, 3.5, [0, -1], 3); else { K.box(x + 0.12, x + 2.68, E - 0.04, E - 0.02, 2.25, 3.2, '#e8dcc4'); K.box(x + 0.7, x + 2.1, E - 0.06, E - 0.04, 2.35, 2.85, '#b98a5a'); } K.box(x, x + 2.8, E - 0.04, E + 0.06, 2.02, 2.1, '#1f7a4a'); }
  for (const x of [b + 0.2, b + 5]) K.block('stone', x - 0.25, x + 0.25, E - 0.1, E + 0.4, 0, 2.75, { col: '#d8cba6', topCol: '#c9b98f', solid: 1 });
  for (const [p, q] of [[b + 0.5, b + 2.58], [b + 2.62, b + 4.7]]) { K.box(p, q, E + 0.13, E + 0.17, 0.12, 2.5, '#6a5426', { under: 1 }); K.pat([p, E + 0.1], [q, E + 0.1], 0.2, 2.4, [0, -1], PAT.scroll, 1.05, '#ffd76a'); for (const [x, y, X, Y] of [[p, 0.12, q, 0.26], [p, 2.36, q, 2.5], [p, 0.12, p + 0.12, 2.5], [q - 0.12, 0.12, q, 2.5], [p, 1.25, q, 1.35]]) K.box(x, X, E + 0.07, E + 0.13, y, Y, '#d8b254'); } K.wall(b + 0.4, b + 4.8, E + 0.05, E + 0.3, 0, 2.6);
}

/** Yellow board across both houses of the computer shop, and the board standing on its roof. */
function computers(K) {
  const a = 122.95, b = 132.55; K.block('plain', a, b, E - 1.18, E - 0.98, 3.75, 5.5, { col: '#f2b31e', sides: 'lrfbtu' }); K.text([a + 0.1, E - 1.19], [b - 0.1, E - 1.19], 3.85, 5.42, [0, -1], 0); K.box(a, b, E - 1.2, E - 0.96, 3.66, 3.76, '#2b3f8a'); for (const x of [a + 0.5, b - 0.55]) for (const y of [3.95, 5.2]) K.box(x, x + 0.05, E - 1, E, y, y + 0.05, '#7d8286');
  K.block('plain', a + 0.05, a + 4.85, E - 0.3, E - 0.12, 15.5, 18.2, { col: '#e39a2c', sides: 'lrfbtu' }); K.text([a + 0.15, E - 0.31], [a + 4.75, E - 0.31], 16.1, 17.9, [0, -1], 0); for (const x of [a + 0.1, a + 2.4, a + 4.75]) K.box(x, x + 0.07, E - 0.1, E - 0.03, 13.4, 18.1, '#7d4a3a');
}
