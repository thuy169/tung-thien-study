// The two petrol stations of Phố Tùng Thiện: the red one beside the hospital, the blue one opposite. Looked at in Street View from three sides each (May 2026): canopy, one row of
// pumps along the street, the shop behind, the board on the green spot between the two drives. Nothing is copied, the names of the companies are left out.
// Frame of a station: a = along the street (to the right when you look at it), b = away from the street; the pumps stand on the line b = 0 round a = 0.
import { FUELS } from '../fuelcfg.js';
import { touchText } from '../touch.js';
import { hash, lin } from '../townkit.js';
import { PAT } from '../landkit.js';
import { act, staff } from './stage.js';
import { FUELR, FUELB } from './plan.js';

const row = ([n, p]) => `${n}  ${p.toLocaleString('vi-VN')} đ`;
const RED = '#cf6a5c', BRICK = '#b9402f', BLUE = '#1f4fae', CREAM = '#ecdcab';
const list = (bg, fg, band) => [
  ['CỬA HÀNG XĂNG DẦU', bg, fg], ['XĂNG DẦU PHỐ TÙNG THIỆN', band, '#ffffff', 'Mời bạn dừng xe, tắt máy cạnh trụ bơm'], [row(FUELS[0]), '#ffffff', '#1d2b4a'], [row(FUELS[1]), '#ffffff', '#1d2b4a'], [row(FUELS[2]), '#ffffff', '#1d2b4a'],
  ['CẤM LỬA', '#ffffff', '#d0201c'], ['TẮT MÁY KHI ĐỔ XĂNG', '#d0201c', '#ffffff'], ['0,00 LÍT      0 ĐỒNG', '#0b1510', '#58f0a0'], ['RON 95-III', bg, '#ffffff'], ['THAY DẦU · RỬA XE · BƠM LỐP', BLUE, '#ffffff'], ['BÌNH CHỮA CHÁY', '#d0201c', '#ffffff'], ['KHÔNG DÙNG ĐIỆN THOẠI', '#ffffff', '#d0201c'],
];
export const WORDSR = list('#cf6a5c', '#fff3ec', '#c23b2c'), WORDSB = list('#1f4fae', '#ffffff', '#2a62b8');

/** Frame of a station inside plan J, so that b leads away from the street whatever the direction. */
const face = (k, F) => { const [u, v] = F.at, [x, y] = F.a, [p, q] = F.b, K = k.sub(u, v, x, y), a = K.p(0, 1), w = k.p(u + p, v + q); return Math.hypot(a[0] - w[0], a[1] - w[1]) < 0.1 ? K : k.sub(u, v, x, y, true); };
/** Round sign on a surface looking to n: white disc, red ring and bar, black flame. */
function noFire(K, a, b, y, r, n) {
  const m = K.m('plain'), N = K.dir(...n), t = [-n[1], n[0]], P = (s, h, d) => K.X(a + t[0] * s + n[0] * d, b + t[1] * s + n[1] * d, y + h), T = Math.PI * 2, nn = [N[0], 0, N[1]];
  m.grid((s, q) => P(Math.cos(s * T) * r * q, Math.sin(s * T) * r * q, 0.012), 18, 1, { face: nn, col: lin('#c8201b') }); m.grid((s, q) => P(Math.cos(s * T) * r * 0.8 * q, Math.sin(s * T) * r * 0.8 * q, 0.017), 18, 1, { face: nn, col: lin('#f7f6f1') });
  for (const [x, h, w] of [[-0.16, 0.42, 0.2], [0.06, 0.62, 0.26], [0.26, 0.36, 0.16]]) m.grid((s, q) => P(r * (x + (s - 0.5) * w * 2 * (1 - q)), r * (-0.42 + q * h * 1.35), 0.021), 1, 3, { face: nn, col: lin('#1b1c1e') });
  m.grid((s, q) => { const c = (s - 0.5) * 1.5 * r, d = (q - 0.5) * 0.17 * r; return P((c - d) * 0.707, (-c - d) * 0.707, 0.026); }, 1, 1, { face: nn, col: lin('#c8201b') });
}
/** A petrol pump: cabinet with display, rows of buttons and brand band on both long sides, nozzles in their holsters at the ends, hoses hanging in a loop. */
function pump(K, a, y, col, band) {
  const w = 0.46, d = 0.27, P = K.sub(a, 0, 1, 0), o = { sides: 'lrfbt' };
  P.block('plain', -w - 0.03, w + 0.03, -d - 0.03, d + 0.03, y, y + 0.1, { col: '#3c4044', ...o }); P.block('plain', -w, w, -d, d, y + 0.1, y + 1.5, { col: '#f1f1ec', ...o }); P.block('plain', -w - 0.02, w + 0.02, -d - 0.02, d + 0.02, y + 1.5, y + 1.86, { col, ...o });
  for (const s of [-1, 1]) {
    const f = s * d, z = (e) => f + s * e, B = (a0, a1, y0, y1, e, c) => P.block('plain', a0, a1, Math.min(f, z(e)), Math.max(f, z(e)), y0, y1, { col: c, sides: s < 0 ? 'lrftu' : 'lrbtu' });
    B(-w + 0.03, w - 0.03, y + 1.02, y + 1.46, 0.02, '#23282d'); K.text([a - 0.38, z(0.024)], [a + 0.38, z(0.024)], y + 1.3, y + 1.395, [0, s], 7); for (let i = 0; i < 6; i++) B(-0.3 + i * 0.11, -0.23 + i * 0.11, y + 1.09, y + 1.16, 0.028, i % 3 ? '#cfd4d6' : '#e0b63a');
    B(-w + 0.03, w - 0.03, y + 0.18, y + 0.92, 0.012, '#e4e5e0'); B(-w + 0.03, w - 0.03, y + 0.62, y + 0.86, 0.018, band); for (let i = 0; i < 4; i++) B(-0.3, 0.3, y + 0.24 + i * 0.07, y + 0.265 + i * 0.07, 0.02, '#a9aeb0'); K.text([a - 0.42, f + s * 0.026], [a + 0.42, f + s * 0.026], y + 1.63, y + 1.735, [0, s], 8);
  }
  K.near(() => { for (const s of [-1, 1]) for (const g of [-1, 1]) {      // two hoses on each end: holster, nozzle with its spout and grip, black hose
    const x = s * (w + 0.05), b = g * 0.13; P.block('plain', x - 0.05, x + 0.05, b - 0.06, b + 0.06, y + 0.98, y + 1.24, { col: '#2b2f33', ...o }); P.tube('plain', [[x + s * 0.03, b, y + 1.12], [x + s * 0.12, b, y + 1.27], [x + s * 0.19, b, y + 1.22]], 0.022, { col: g > 0 ? '#c8322a' : '#2f7a45', n: 6, size: () => 1 }); P.tube('plain', [[x + s * 0.1, b, y + 1.26], [x + s * 0.06, b, y + 1.12], [x + s * 0.1, b, y + 1.0]], 0.016, { col: '#22262a', n: 5, size: () => 1 });
    P.tube('plain', [[x + s * 0.19, b, y + 1.22], [x + s * 0.27, b * 1.2, y + 0.85], [x + s * 0.24, b * 1.6, y + 0.36], [x + s * 0.1, b * 1.9, y + 0.3], [x + s * 0.02, b * 1.7, y + 0.8], [x - s * 0.02, b * 1.2, y + 1.7]], 0.02, { col: '#15171a', n: 6, size: () => 1 });
  } });
  P.wall(-w - 0.05, w + 0.05, -d - 0.03, d + 0.03, 0, y + 1.86);
}
/** Red fire extinguisher standing at (a, b). */
function extinguisher(K, a, b, y, s = 1) { K.lathe('plain', a, b, y, [[0.08 * s, 0], [0.085 * s, 0.03], [0.085 * s, 0.42 * s], [0.05 * s, 0.5 * s], [0.025 * s, 0.54 * s]], { col: '#c81f1a', n: 10 }); K.block('plain', a - 0.03, a + 0.07 * s, b - 0.018, b + 0.018, y + 0.54 * s, y + 0.6 * s, { col: '#1d2023', sides: 'lrfbt' }); K.tube('plain', [[a + 0.05 * s, b, y + 0.56 * s], [a + 0.13 * s, b, y + 0.42 * s], [a + 0.1 * s, b, y + 0.14 * s]], 0.012, { col: '#1d2023', n: 5, size: () => 1 }); }
/** Extinguishers, sand box, shovel and board against a wall that looks to −b. */
function fireCorner(K, a, b) {
  K.block('plain', a - 0.75, a + 0.75, b - 0.04, b, 1.15, 1.75, { col: '#c8201b', sides: 'lrfbt' }); K.text([a - 0.7, b - 0.05], [a + 0.7, b - 0.05], 1.52, 1.695, [0, -1], 10); for (const x of [-0.45, 0.45]) K.block('plain', a + x - 0.02, a + x + 0.02, b - 0.08, b - 0.04, 1.22, 1.44, { col: '#d9d9d4', sides: 'lrfbt' });
  for (const x of [-0.55, -0.25, 0.05]) extinguisher(K, a + x, b - 0.3, 0.05); K.block('plain', a + 0.3, a + 0.95, b - 0.5, b - 0.08, 0.04, 0.5, { col: '#c8201b', topCol: '#cdb98d', sides: 'lrfbt' }); K.wall(a - 0.7, a + 0.95, b - 0.5, b, 0, 1.2);
}
/** Wall with a coping and pillars from A to B. */
function wall(K, A, B, H, col, cap) {
  const L = Math.hypot(B[0] - A[0], B[1] - A[1]), W = K.sub(...A, (B[0] - A[0]) / L, (B[1] - A[1]) / L), n = Math.max(1, Math.round(L / 3.2)); W.block('plaster', 0, L, -0.1, 0.1, 0, H, { col, sides: 'fblr' }); W.block('stone', -0.06, L + 0.06, -0.16, 0.16, H, H + 0.1, { col: cap }); W.block('plaster', 0, L, -0.13, 0.13, 0, 0.35, { col: '#b9ab86', sides: 'fbt' });
  for (let i = 0; i <= n; i++) { const s = L * i / n; W.block('plaster', s - 0.17, s + 0.17, -0.17, 0.17, 0, H + 0.12, { col, sides: 'lrfb' }); W.block('stone', s - 0.21, s + 0.21, -0.21, 0.21, H + 0.12, H + 0.2, { col: cap }); } W.wall(0, L, -0.14, 0.14, 0, Math.max(H, 1.4));
}

/** o: pumps (their a), C = a of the front columns, top = [b0, b1] of the canopy, over = how far it sticks out beyond the columns, lip = with a slanting white skirt, house: [a0, a1, b0, b1, height], colours, green = [a0, a1, b0, b1] the spot between the drives, board = [a, b] */
function station(K, o, id) {
  const { pumps, C, over, col, band, post } = o, A = C + over, [T0, T1] = o.top, Y0 = 4.55, Y1 = o.lip ? 5.65 : 5.5, end = pumps.at(-1) + 1.15, G = 0.17;
  // ---- the row of pumps on its island with a black and yellow kerb, steel hoops at both ends
  K.block('stone', -end, end, -0.62, 0.62, 0, G, { col: '#c9c6bc', sides: 't' }); const n = Math.round(end * 2 / 0.36), w = end * 2 / n; for (let i = 0; i < n; i++) for (const s of [-1, 1]) K.block('plain', -end + i * w, -end + (i + 1) * w, s * 0.62, s * 0.52, 0, G + 0.01, { col: i % 2 ? '#e0b420' : '#1c1d1f', sides: s < 0 ? 'ft' : 'bt' }); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) K.block('plain', s * end, s * (end - 0.1), -0.62 + i * 0.31, -0.31 + i * 0.31, 0, G + 0.01, { col: i % 2 ? '#e0b420' : '#1c1d1f', sides: s < 0 ? 'lt' : 'rt' });
  K.floor([[-end, -0.62], [end, -0.62], [end, 0.62], [-end, 0.62]], G); for (const a of pumps) pump(K, a, G, col, band); K.bar(-end, end, -0.5, 0.5, 0, 3);
  for (const s of [-1, 1]) { K.tube('plain', [[s * (end - 0.22), -0.4, G], [s * (end - 0.22), -0.4, 0.85], [s * (end - 0.22), -0.25, 1], [s * (end - 0.22), 0.25, 1], [s * (end - 0.22), 0.4, 0.85], [s * (end - 0.22), 0.4, G]], 0.045, { col: '#e0b420', n: 8, size: () => 1 }); K.wall(s * (end - 0.22) - 0.06, s * (end - 0.22) + 0.06, -0.44, 0.44, 0, 1.2); }
  // where vehicles are filled up: fuel.js looks for these spots
  for (const a of pumps) { const p = K.p(a, 0); (K.ctx.town.pumps ||= []).push({ x: p[0], z: p[1], id }); }
  // ---- columns
  const column = (a, b, h, big) => { const r = big ? 0.27 : 0.2; K.block('stone', a - r - 0.14, a + r + 0.14, b - r - 0.14, b + r + 0.14, 0, 0.2, { col: '#c4c0b4' }); for (const [y0, y1, c] of post) K.block('plaster', a - r, a + r, b - r, b + r, 0.2 + (h - 0.2) * y0, 0.2 + (h - 0.2) * y1, { col: c, sides: 'lrfb' }); K.wall(a - r - 0.1, a + r + 0.1, b - r - 0.1, b + r + 0.1, 0, h); };
  const under = o.lip ? Y0 - 0.5 : Y0; for (const s of [-1, 1]) { column(s * C, 0, under, true); if (o.rear) column(s * C, o.rear, under, false); noFire(K, s * C, -0.27, 2.05, 0.24, [0, -1]); noFire(K, s * C, 0.27, 2.05, 0.24, [0, 1]); }
  // ---- canopy: fascia with trim, underside of white panels with lamps, gutter and pipe, the skirt of the blue one
  K.block('plain', -A, A, T0, T1, Y0, Y1, { col, topCol: '#8f9498', sides: 'lrfbt' }); for (const y of [Y0 - 0.001, Y1 - 0.09]) K.block('plain', -A - 0.04, A + 0.04, T0 - 0.04, T1 + 0.04, y, y + 0.09, { col: o.trim, sides: 'lrfbtu' }); K.floor([[-A, T0], [A, T0], [A, T1], [-A, T1]], Y1);
  if (o.lip) { const i = 1.15, m = K.m('plaster'), c = lin('#e3e5dc'), q = [[-A, T0], [A, T0], [A, T1], [-A, T1]], p = [[-A + i, T0 + i], [A - i, T0 + i], [A - i, T1 - i], [-A + i, T1 - i]], N = [[0, -1], [1, 0], [0, 1], [-1, 0]]; for (let j = 0; j < 4; j++) { const e = (j + 1) % 4, d = K.dir(...N[j]), mid = (x, y) => [(x[0] * 0.62 + y[0] * 0.38), (x[1] * 0.62 + y[1] * 0.38)], a = mid(q[j], p[j]), b = mid(q[e], p[e]); m.quad(K.X(...a, Y0 - 0.36), K.X(...b, Y0 - 0.36), K.X(...q[e], Y0), K.X(...q[j], Y0), [0, 0, 3, 0.2], c, [d[0], -0.5, d[1]]); m.quad(K.X(...p[j], Y0 - 0.5), K.X(...p[e], Y0 - 0.5), K.X(...b, Y0 - 0.36), K.X(...a, Y0 - 0.36), [0, 0, 3, 0.2], c, [d[0] * 0.3, -1, d[1] * 0.3]); } K.flat(-A + i, A - i, T0 + i, T1 - i, Y0 - 0.5, '#eceee8', -1); }
  else K.flat(-A + 0.02, A - 0.02, T0 + 0.02, T1 - 0.02, Y0 - 0.004, '#eeece4', -1);
  const y = under - 0.005, i0 = o.lip ? 1.2 : 0.1; for (let a = -A + i0 + 1; a < A - i0 - 0.4; a += 1.2) K.block('plain', a - 0.012, a + 0.012, T0 + i0, T1 - i0, y - 0.012, y, { col: '#b9bcb6', sides: 'lru' });
  for (const a of o.lamps) for (const b of [-2, 2.6]) { K.block('plain', a - 0.5, a + 0.5, b - 0.26, b + 0.26, y - 0.09, y, { col: '#c9cccb', sides: 'lrfb' }); K.block('lamp', a - 0.46, a + 0.46, b - 0.22, b + 0.22, y - 0.1, y - 0.085, { col: '#fdf6e2', sides: 'u' }); K.glow(a, b, y - 0.15, { halo: 1.1, pool: 1 }); }
  K.tube('plain', [[A - 0.25, T1 - 0.2, Y0], [A - 0.25, T1 - 0.1, 0.1]], 0.05, { col: '#d9dbd6', n: 7, size: () => 1 });
  // letters on the fascia (front and both ends), the board between the front columns
  const h = 0.86, l = h * 8 / 2; K.text([-l, T0 - 0.05], [l, T0 - 0.05], (Y0 + Y1) / 2 - h / 2 + 0.02, (Y0 + Y1) / 2 + h / 2 + 0.02, [0, -1], 0); for (const s of [-1, 1]) { const q = Math.min(l, (T1 - T0) / 2 - 0.3), c = (T0 + T1) / 2; K.text([s * (A + 0.05), c - q], [s * (A + 0.05), c + q], (Y0 + Y1) / 2 - q / 8 + 0.02, (Y0 + Y1) / 2 + q / 8 + 0.02, [s, 0], 0); }
  { const q = Math.min(C - 0.35, 3.7), y0 = under - 0.16 - q / 4; K.block('plain', -C + 0.27, C - 0.27, -0.1, 0.1, y0 - 0.04, under - 0.12, { col: band, sides: 'fbu' }); K.text([-q, -0.115], [q, -0.115], y0, y0 + q / 4, [0, -1], 1); K.text([-q, 0.115], [q, 0.115], y0, y0 + q / 4, [0, 1], 6); }
  // ---- the shop: front with door, windows and a look at the shelves, bands, flat roof
  const [a0, a1, b0, b1, H] = o.house, L = a1 - a0, door = [L * 0.44, L * 0.58], holes = [[0.5, door[0] - 0.7], [door[1] + 0.7, L - 0.5]].map(([s, e]) => [[s, 0.95], [e, 0.95], [e, 2.45], [s, 2.45]]); holes.push([[door[0], 0.06], [door[1], 0.06], [door[1], 2.45], [door[0], 2.45]]);
  K.panel('plaster', [a0, b0], [a1, b0], [0, -1], [[0, 0], [L, 0], [L, H], [0, H]], { holes, t: 0.22, col: o.wall }); K.block('plaster', a0, a1, b0 + 0.02, b1, 0, H, { col: o.wall, sides: 'lrb' }); K.block('stone', a0 - 0.25, a1 + 0.25, b0 - 0.35, b1 + 0.2, H, H + 0.16, { col: '#d8d4c6', sides: 'lrfbtu' }); K.block('plain', a0 - 0.06, a1 + 0.06, b0 - 0.06, b1 + 0.06, H + 0.16, H + 0.62, { col: o.lip ? '#1d3f86' : o.wall, topCol: '#9a9c98', sides: 'lrfbt' }); K.block('plaster', a0 - 0.02, a1 + 0.02, b0 - 0.03, b1 + 0.02, 0, 0.4, { col: o.lip ? '#33548f' : '#c9a765', sides: 'lrb' }); K.wall(a0, a1, b0, b1, 0, H);
  K.block('stone', a0 - 0.2, a1 + 0.2, b0 - 0.9, b0, 0, 0.12, { col: '#c4bfb0', sides: 'lrft' }); K.floor([[a0 - 0.2, b0 - 0.9], [a1 + 0.2, b0 - 0.9], [a1 + 0.2, b0], [a0 - 0.2, b0]], 0.12);
  for (const [i, r] of holes.entries()) {
    const s = r[0][0], e = r[1][0], lo = r[0][1], fr = { col: i === 2 ? '#7a4a30' : '#e9e9e4', sides: 'lrfbt' }; K.block('room', a0 + s - 0.05, a0 + e + 0.05, b0 + 0.95, b0 + 1, lo - 0.05, 2.5, { col: '#e6dcc2', sides: 'f' }); K.block('room', a0 + s, a0 + s + 0.02, b0 + 0.2, b0 + 1, lo, 2.5, { col: '#cfc4a8', sides: 'r' }); K.block('room', a0 + e - 0.02, a0 + e, b0 + 0.2, b0 + 1, lo, 2.5, { col: '#cfc4a8', sides: 'l' }); K.flat(a0 + s, a0 + e, b0 + 0.2, b0 + 1, lo, '#b8ab90');
    if (i < 2) { K.pat([a0 + s + 0.1, b0 + 0.9], [a0 + e - 0.1, b0 + 0.9], 1, 2.4, [0, -1], PAT.shelf, 1.6); const m = Math.max(2, Math.round((e - s) / 0.9)); for (let j = 0; j <= m; j++) { const x = a0 + s + (e - s) * j / m; K.block('plain', x - 0.03, x + 0.03, b0 + 0.05, b0 + 0.11, 0.95, 2.45, fr); } for (const q of [0.95, 2.0, 2.39]) K.block('plain', a0 + s, a0 + e, b0 + 0.05, b0 + 0.11, q, q + 0.06, fr); K.block('glass', a0 + s, a0 + e, b0 + 0.075, b0 + 0.085, 0.98, 2.42, { sides: 'f' }); K.block('stone', a0 + s - 0.08, a0 + e + 0.08, b0 - 0.08, b0 + 0.05, 0.87, 0.95, { col: '#d8d4c6', sides: 'lrfbtu' }); }
    else for (const [x0, x1] of [[s, (s + e) / 2], [(s + e) / 2, e]]) { for (const x of [x0 + 0.05, x1 - 0.05]) K.block('plain', a0 + x - 0.05, a0 + x + 0.05, b0 + 0.05, b0 + 0.12, 0.08, 2.42, fr); for (const [q, t] of [[0.08, 0.7], [1.5, 0.08], [2.34, 0.1]]) K.block('plain', a0 + x0, a0 + x1, b0 + 0.05, b0 + 0.12, q, q + t, fr); K.block('glass', a0 + x0, a0 + x1, b0 + 0.08, b0 + 0.09, 0.7, 2.4, { sides: 'f' }); }
  }
  K.text([a0 + 0.55, b0 - 0.03], [a0 + 2.55, b0 - 0.03], H - 0.62, H - 0.37, [0, -1], 11); K.text([a1 - 2.55, b0 - 0.03], [a1 - 0.55, b0 - 0.03], H - 0.62, H - 0.37, [0, -1], 5); K.near(() => { fireCorner(K, a1 - 1.3, b0 - 0.1); for (const s of [-1, 1]) extinguisher(K, s * (end - 0.55), 0, G, 0.9); });
  // ---- the green spot between the two drives, with the board of prices
  { const [g0, g1, h0, h1] = o.green; K.prism('stone', [[g0, h0], [g1, h0], [g1, h1], [g0, h1]], 0, 0.16, { col: '#cfcabd', topMat: 'pave' }); K.floor([[g0, h0], [g1, h0], [g1, h1], [g0, h1]], 0.16); K.block('brick', g0 + 0.5, g1 - 0.5, h1 - 1.5, h1 - 0.35, 0.16, 0.4, { col: '#ffffff', sides: 'lrfbt' }); K.flat(g0 + 0.6, g1 - 0.6, h1 - 1.4, h1 - 0.45, 0.405, '#5b4835'); K.hedge(g0 + 0.7, g1 - 0.7, h1 - 1.32, h1 - 0.55, 0.38, 0.78, '#6a9a43'); K.wall(g0 + 0.5, g1 - 0.5, h1 - 1.5, h1 - 0.35, 0, 1.1); K.bar(g0, g1, h0 + 0.1, h1 - 0.1, 0, 3);
    const [p, q] = o.board, S = K.sub(p, q, 0, 1), W = 1.02; for (const s of [-1, 1]) S.block('plain', s * W - 0.06, s * W + 0.06, -0.06, 0.06, 0.16, 5.5, { col: post[0][2], solid: 1 }); S.block('plain', -W, W, -0.09, 0.09, 4.15, 5.4, { col, sides: 'lrfbtu' });
    for (const s of [-1, 1]) { const m = K.ctx.plain, X = (x, yy) => S.X(x, s * 0.1, yy), N = S.dir(0, s), nn = [N[0], 0, N[1]]; m.grid((t, r) => { const a = t * Math.PI * 2; return X(Math.sin(a) * Math.abs(Math.sin(a / 2)) ** 1.7 * 0.42 * r, 4.62 + (Math.cos(a) * 0.5 + 0.13) * r); }, 24, 1, { face: nn, col: lin('#ffffff') }); }      // a drop
    [2, 3, 4].forEach((t, i) => { const y1 = 4.02 - i * 0.42; S.block('plain', -W, W, -0.05, 0.05, y1 - 0.32, y1, { col: '#ffffff', sides: 'lrfbtu' }); for (const s of [-1, 1]) S.text([-W + 0.03, s * 0.06], [W - 0.03, s * 0.06], y1 - 0.285, y1 - 0.035, [0, s], t); }); S.block('plain', -W, W, -0.05, 0.05, 2.36, 2.68, { col: '#d0201c', sides: 'lrfbtu' }); for (const s of [-1, 1]) S.text([-W + 0.03, s * 0.06], [W - 0.03, s * 0.06], 2.395, 2.645, [0, s], 6); K.glow(p, q - 0.6, 5.2, { halo: 0.8, pool: 0.4 });
  }
  // ---- lids of the tanks in the ground, breather pipes, somebody who fills up
  for (const a of o.lids) { K.flat(a - 0.7, a + 0.7, 3.2, 4.4, 0.05, '#6d7174'); K.flat(a - 0.62, a + 0.62, 3.28, 4.32, 0.052, '#7d8285'); } for (const i of [0, 1, 2]) K.tube('plain', [[a1 - 0.3 - i * 0.22, b1 + 0.18, 0], [a1 - 0.3 - i * 0.22, b1 + 0.18, 4.6]], 0.035, { col: '#c9cccd', n: 6, size: () => 1 });
  staff(K, o.man[0], o.man[1], o.man[0], o.man[1] - 4, G, { id, girl: o.girl, shirt: o.shirt, pants: 0x24344f, cap: o.cap, say: touchText('Chào em! Dừng xe cạnh trụ bơm, nhấn E để đổ xăng nhé.') });
  act(K, o.man[0], o.man[1] - 1, 0, 'Xem giá xăng', (ctx) => ctx.info('CÂY XĂNG PHỐ TÙNG THIỆN', 'Giá xăng hôm nay', `<table>${FUELS.map(([n, p]) => `<tr><td>${n}</td><td style="text-align:right"><b>${p.toLocaleString('vi-VN')}đ</b>/lít</td></tr>`).join('')}</table><p>${touchText('Muốn đổ xăng, bạn <b>lái xe vào sát trụ bơm, dừng hẳn</b> rồi nhấn <b>E</b>. Xe đạp không cần xăng.')}</p>`));
}

/** The red station, beside the hospital. */
export function red(k) {
  const K = face(k, FUELR);
  K.ground('cement', [[-8.8, -12.15], [12.3, -13.0], [12.3, 17], [-8.5, 17], [-10.4, -5.6], [-8.8, -7.6]], 0.0365, '#d9d6cc'); for (const b of [-6, 2.6, 9]) for (const s of [0]) K.flat(-8.8, 12.3, b - 0.015 + s, b + 0.015 + s, 0.0385, '#a39f94');
  station(K, { pumps: [-2.6, 0, 2.6], C: 5.2, over: 1.5, top: [-4.4, 6.6], col: RED, trim: '#e8a79b', band: '#c23b2c', post: [[0, 0.42, BRICK], [0.42, 0.6, '#f3ece2'], [0.6, 1, BRICK]], lamps: [-4, 0, 4], house: [-5.4, 5.4, 6.6, 12.4, 3.5], wall: CREAM, green: [-2.6, 4.2, -12.3, -7.4], board: [3.2, -10.4], lids: [-3, 3], man: [1.3, 0], girl: false, shirt: 0xd9503f, cap: 0xb8322a }, 'xangdo');
  K.flag(0, 3, 5.5, 3.2); K.tree(-0.9, -9.9, 0.62, 'sau', 0.38); K.wall(-1.15, -0.65, -10.15, -9.65, 0, 3);
  // walls of the yard: at the back and on the south side, where the yellow wall of the neighbours begins (it stood there as a lone slab)
  wall(K, [-8.8, 17], [12.6, 17], 2.1, '#e3c274', '#cfc6ae'); wall(K, [12.6, 17], [12.6, -6.7], 2.1, '#e3c274', '#cfc6ae'); wall(K, [12.6, -6.7], [36.6, -6.7], 2.1, '#e3c274', '#cfc6ae');      // (the neighbours' gate and the wall beyond it: tools/survey/pho-tung-thien.mjs)
  // tea stall under sunshades beside the wall of the hospital: right at the wall in front, the other tables beside the shop, so that a car can drive all the way round the pumps (4.4 m between the wall and the column)
  const tea = [[-9.3, -4.3, '#39424c'], [-7.2, 9.4, '#6f7f5c'], [-7.0, 12.8, '#3f4750']]; K.near(() => { for (const [a, b, c] of tea) { K.tube('plain', [[a, b, 0.04], [a, b, 2.35]], 0.022, { col: '#c9ccce', n: 6, size: () => 1 }); K.lathe('plain', a, b, 1.98, [[1.35, 0], [0.7, 0.26], [0, 0.42]], { col: c, n: 8, flat: true }); K.block('plain', a - 0.3, a + 0.3, b - 0.3, b + 0.3, 0.4, 0.45, { col: '#3f6fb5', sides: 'lrfbtu' }); for (const [x, y] of [[-0.24, -0.24], [0.24, -0.24], [0.24, 0.24], [-0.24, 0.24]]) K.box(a + x - 0.02, a + x + 0.02, b + y - 0.02, b + y + 0.02, 0.04, 0.4, '#3f6fb5'); for (const [x, y, q] of [[0.7, 0.1, '#c8322a'], [-0.1, 0.72, '#2f6fc0'], [0.1, -0.72, '#c8322a']]) { K.block('plain', a + x - 0.15, a + x + 0.15, b + y - 0.15, b + y + 0.15, 0.24, 0.28, { col: q, sides: 'lrfbtu' }); for (const s of [-1, 1]) K.block('plain', a + x + s * 0.11 - 0.02, a + x + s * 0.11 + 0.02, b + y - 0.13, b + y + 0.13, 0.04, 0.24, { col: q, sides: 'lrfb' }); } } });
  for (const [a, b] of tea) K.wall(a - 0.4, a + 0.4, b - 0.4, b + 0.4, 0, 1.4);
}
/** The blue station, on the west side: the canopy with the slanting skirt, a second small one for oil and tyres. */
export function blue(k) {
  const K = face(k, FUELB);
  K.ground('cement', [[-24.8, -13.25], [13, -13.25], [13, 7], [8, 14.2], [-24.8, 14.2]], 0.0365, '#d6d3ca'); for (const b of [-6.4, 2.8, 5.6]) K.flat(-24.8, 13, b - 0.015, b + 0.015, 0.0385, '#a29e93'); for (const a of [-14, 7]) K.flat(a - 0.015, a + 0.015, -13.2, 7, 0.0385, '#a29e93');
  station(K, { pumps: [-3.9, -1.3, 1.3, 3.9], C: 6.4, over: 1.7, top: [-4.6, 6.2], rear: 4.9, lip: true, col: BLUE, trim: '#4d77c4', band: '#ffffff', post: [[0, 0.2, BLUE], [0.2, 0.55, '#f2f2ee'], [0.55, 1, BLUE]], lamps: [-4.8, 0, 4.8], house: [-6.2, 6.2, 6.7, 13, 3.55], wall: '#ecd9a6', green: [-4.6, 4.6, -13.2, -8.8], board: [-3.4, -11.4], lids: [-4, 4], man: [2.6, 0], girl: true, shirt: 0x2a62b8, cap: 0xe07a2a }, 'xangxanh');
  for (let i = 0; i < 7; i++) { const a = -7.2 + i * 2.4, c = ['#6fb7d8', '#6d3f9a', '#4fae57', '#d8231c', '#e06a9a', '#e8c02a', '#e8862a'][i], H = i === 3 ? 2.6 : 1.5; K.box(a - 0.02, a + 0.02, -4.32, -4.28, 5.65, 5.65 + H, '#c9ccce'); K.box(a + 0.02, a + 0.62 + (i === 3 ? 0.3 : 0), -4.31, -4.29, 5.65 + H - 0.55 - (i === 3 ? 0.15 : 0), 5.65 + H - 0.03, c); if (i === 3) K.box(a + 0.34, a + 0.56, -4.32, -4.28, 5.65 + H - 0.48, 5.65 + H - 0.26, '#ffd21f'); }
  // the small canopy to the left: two brick-red columns, tyres, compressor, bench, a wall behind
  { const a0 = -24.4, a1 = -15.4, b0 = -2, b1 = 5.6; K.block('plain', a0, a1, b0, b1, 3.55, 4.25, { col: BLUE, topCol: '#7f8a92', sides: 'lrfbt' }); K.flat(a0, a1, b0, b1, 3.54, '#dfe1dc', -1); K.text([a0 + 1.5, b0 - 0.02], [a1 - 1.5, b0 - 0.02], 3.52, 4.27, [0, -1], 9); K.floor([[a0, b0], [a1, b0], [a1, b1], [a0, b1]], 4.25);
    for (const a of [a0 + 1, a1 - 1]) for (const b of [b0 + 0.6, b1 - 0.4]) { K.block('brick', a - 0.24, a + 0.24, b - 0.24, b + 0.24, 0, 3.55, { col: '#ffffff', sides: 'lrfb', solid: 1 }); } for (const b of [0.4, 3.4]) { K.block('lamp', -20.6, -19.2, b - 0.08, b + 0.08, 3.46, 3.52, { col: '#fdf6e2', sides: 'lrfbu' }); K.glow(-19.9, b, 3.4, { halo: 0.7, pool: 0.7 }); }
    K.near(() => { for (let i = 0; i < 5; i++) for (let j = 0; j < 3 - (i % 2); j++) K.lathe('plain', -23.4 + i * 0.72, 4.6, 0.05 + j * 0.21, [[0.18, 0.02], [0.3, 0], [0.33, 0.05], [0.33, 0.15], [0.3, 0.2], [0.18, 0.18]], { col: '#1d1f21', n: 14 }); K.lathe('plain', -17.4, 4.4, 0.35, [[0, 0], [0.24, 0.02], [0.24, 0.7], [0, 0.74]], { col: '#c8322a', n: 12 }); K.block('plain', -17.75, -17.05, 4.15, 4.65, 0.05, 0.35, { col: '#4a4f54' }); K.tube('plain', [[-17.2, 4.2, 0.8], [-16.8, 3.7, 0.2], [-17.6, 3.2, 0.07], [-18.6, 3.3, 0.07]], 0.02, { col: '#d8a02a', n: 5, size: () => 1 }); for (const [a, c] of [[-20.4, '#2f7a45'], [-19.8, '#c8322a'], [-19.2, '#2a62b8']]) K.lathe('plain', a, 4.7, 0.05, [[0.26, 0], [0.27, 0.28], [0.255, 0.3], [0.27, 0.32], [0.27, 0.6], [0.26, 0.86], [0, 0.86]], { col: c, n: 14 }); });
    K.wall(-23.8, -20.2, 4.25, 4.95, 0, 1.2); K.wall(-17.8, -17, 4.1, 4.7, 0, 1.2); K.wall(-20.7, -18.9, 4.4, 5, 0, 1.2); }
  // old store house at the right with a barred window, brick beds along the wall
  { const a0 = 8.4, a1 = 12.8, b0 = 6.8, b1 = 10.6; K.panel('plaster', [a0, b0], [a1, b0], [0, -1], [[0, 0], [4.4, 0], [4.4, 2.9], [0, 2.9]], { holes: [[[0.7, 0.05], [1.6, 0.05], [1.6, 2.1], [0.7, 2.1]], [[2.6, 1], [3.7, 1], [3.7, 2.1], [2.6, 2.1]]], t: 0.2, col: '#d8c594' }); K.block('plaster', a0, a1, b0 + 0.02, b1, 0, 2.9, { col: '#d2bf90', sides: 'lrb' }); K.block('stone', a0 - 0.3, a1 + 0.3, b0 - 0.4, b1 + 0.2, 2.9, 3.05, { col: '#a49c8a', sides: 'lrfbtu' }); K.block('plain', a0 + 0.7, a0 + 1.6, b0 + 0.08, b0 + 0.13, 0.05, 2.1, { col: '#5a6e62', sides: 'f' }); K.block('plain', a0 + 2.6, a0 + 3.7, b0 + 0.15, b0 + 0.18, 1, 2.1, { col: '#2b3236', sides: 'f' }); K.pat([a0 + 2.6, b0 + 0.06], [a0 + 3.7, b0 + 0.06], 1, 2.1, [0, -1], PAT.bars, 1.1, '#ffffff'); K.wall(a0, a1, b0, b1, 0, 2.9); }
  wall(K, [12.8, 7.4], [21.4, 7.4], 2.2, '#dcc692', '#b9ae94'); for (const [a, b] of [[13.4, 16.6], [17.2, 20.8]]) { K.block('brick', a, b, 6.1, 7.1, 0, 0.42, { col: '#ffffff', sides: 'lrfbt' }); K.hedge(a + 0.12, b - 0.12, 6.25, 6.95, 0.4, 0.95, '#6d9d45'); K.wall(a, b, 6.1, 7.1, 0, 1.1); }
  wall(K, [-24.8, 14.2], [8.4, 14.2], 2.3, '#dcd2b4', '#b9ae94'); wall(K, [8.4, 14.2], [8.4, 10.6], 2.3, '#dcd2b4', '#b9ae94'); wall(K, [-24.8, 14.2], [-24.8, 6.2], 2.3, '#dcd2b4', '#b9ae94');
  K.tree(10.8, 13, 0.95, 'xacu'); K.tree(17, 9.6, 1, 'phuong'); K.palm(14, 10.2, 7.2); void hash;
}
