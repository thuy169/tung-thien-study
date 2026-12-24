// The apartment house CHUNG CƯ THANH VỊ at the little street Thanh Vị: a round core with the lobby, stairs and lifts, two wings with 36 flats to rent.
// Measured on satellite pictures (outline, roofs, curtain of fins on the north-west side); storey heights, balconies and everything inside are made up.
// This file: the shell. flat-rooms.js: lobby, corridors, common rooms. flat-home.js: one furnished flat. flat-rent.js: renting, doors. flat-yard.js: the forecourt. flat-kit.js: parts.
// Frame of plan.js (FLATS): a along the east wing, b away from the street; seen from the street the east wing (+a) lies on the left.
import { hash, lin } from '../townkit.js';
import { FLATS, FUNITS } from './plan.js';
import { stage, act, litPane } from './stage.js';
import { PAL, on, face, side, lid, wall, pane, pol, arc, annulus, belt, arcWall, arcText, drape, plant, shape, tube } from './flat-kit.js';
import { home, layout, styleOf, BALCONY, CEIL, DOOR } from './flat-home.js';
import { Doors } from './flat-rent.js';
import { rooms } from './flat-rooms.js';
import { yard } from './flat-yard.js';

export const WORDS = [
  ['CHUNG CƯ THANH VỊ', '', '#1f4468'], ['0123456789', '#1f4468', '#ffffff'], ['BẢNG GIÁ THUÊ CĂN HỘ', '#1f4468', '#ffffff', 'GIÁ CHO 30 NGÀY · TẦNG CÀNG THẤP CÀNG ĐẮT'],
  ['TẦNG 2     12.000.000đ', '#fbf8ef', '#1f4468'], ['TẦNG 3     10.000.000đ', '#fbf8ef', '#1f4468'], ['TẦNG 4       8.500.000đ', '#fbf8ef', '#1f4468'], ['TẦNG 5       7.000.000đ', '#fbf8ef', '#1f4468'], ['TẦNG 6       5.500.000đ', '#fbf8ef', '#1f4468'], ['TẦNG 7       4.000.000đ', '#fbf8ef', '#1f4468'],
  ['LỄ TÂN · QUẢN LÝ TÒA NHÀ', '', '#ffffff'], ['BẢNG TIN CƯ DÂN', '#a8643f', '#ffffff'], ['HÒM THƯ', '#4a5258', '#ffffff'], ['THANG MÁY', '', '#1f4468'], ['CẦU THANG BỘ', '#2c7d3a', '#ffffff'], ['LỐI RA SÂN SAU', '#2c7d3a', '#ffffff'],
  ['TẠP HÓA TẦNG MỘT', '#c4231c', '#ffe45c'], ['PHÒNG GIẶT LÀ', '#1c6f9c', '#ffffff'], ['PHÒNG KỸ THUẬT', '#4a5258', '#ffffff'], ['BẢO VỆ', '#1f4468', '#ffffff'], ['NƠI ĐỂ XE CƯ DÂN', '#1c5fb0', '#ffffff'], ['SÂN CHƠI THIẾU NHI', '#e58a2f', '#ffffff'],
  ['GÓC ĐỌC SÁCH', '', '#1f4468'], ['PHÒNG BÓNG BÀN', '', '#1f4468'], ['PHÒNG TẬP THỂ DỤC', '', '#1f4468'], ['VƯỜN TRONG NHÀ', '', '#1f4468'], ['GÓC VUI CHƠI CỦA BÉ', '', '#1f4468'], ['PHÒNG NGẮM CẢNH', '', '#1f4468'],
  ['GIỮ YÊN LẶNG SAU 22 GIỜ', '#fff6c9', '#7a4a12'], ['HỌP TỔ DÂN PHỐ TỐI THỨ BẢY', '#dff0e2', '#1f5b34'], ['PHÂN LOẠI RÁC TẠI NGUỒN', '#dcecf7', '#1d4f78'], ['CHO THUÊ CĂN HỘ · HỎI LỄ TÂN', '#1f4468', '#ffe08a'], ['NHÀ CÓ TRẺ EM · ĐI CHẬM', '#f2c12e', '#33291a'],
];
const Y = FLATS.y, R0 = FLATS.r, TOP = Y[7], REAR = 3.42, EAST = -0.86, WEST = 45.4;      // REAR / EAST: outer faces of the corridor walls; WEST … degrees where the round wall meets the east wing
/** Where the round wall is free: [from, to] in degrees; 0 looks to the street. */
const FREE = [[-148.3, WEST], [110.6, 186]], STRIP = 21, WINS = [[24, 42], [-42, -24], [-64, -46], [-86, -68], [-108, -90], [142, 154]];

export default function* build(k) {      // (step by step: Town.steps)
  let K = k.sub(FLATS.at[0], FLATS.at[1], FLATS.d[0], FLATS.d[1]); { const p = K.p(0, 1), q = k.p(...FLATS.P(0, 1)); if (Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.1) K = k.sub(FLATS.at[0], FLATS.at[1], FLATS.d[0], FLATS.d[1], true); }
  const units = flatsOf(K); core(K); yield; stairs(K); yield; wings(K, units); yield; for (const u of units) { front(u); yield; } fins(K); roofs(K);
  const doors = { of: null }; for (const u of units) { yield; const T = K.ctx.town, n = T.acts.length; stage(u.R, [0, u.Wd, 0, u.D + BALCONY, u.Y, u.Y + CEIL], (R) => home(R, u), { r: 9, up: 0.8, down: 0.6 }); u.stage = T.staged[T.staged.length - 1]; const q = layout(u.D, u.X1); u.more = act(u.R, DOOR[1] + 0.8, -0.35, u.Y, `Căn ${u.no}`, (ctx) => doors.of.open(ctx, u)); u.balc = act(u.R, (q.leafX + q.slide[1]) / 2, u.D - 0.12, u.Y, 'Cửa ban công', (ctx) => doors.of.press(ctx, u, 'slide')); u.acts = T.acts.slice(n); u.it = act(u.R, (0.95 + 2.05) / 2, -0.35, u.Y, `Căn ${u.no} – xem và thuê`, (ctx) => doors.of.press(ctx, u)); }
  yield; rooms(K, units, doors); yield; yard(K); doors.of = new Doors(K, units);
}
/** The 36 flats, each with a kit of its own: x along the front from the wall beside its door, z from the corridor to the balcony. */
function flatsOf(K) {
  const o = []; for (let s = 2; s <= 7; s++) FUNITS.forEach(([n, a0, a1, b0, b1, where, at], i) => {
    const S = where === 's', near = S ? Math.abs(a1 - at) < 2 : Math.abs(b1 - at) < 2, org = S ? [near ? a1 : a0, b1] : [a1, near ? b1 : b0], d = S ? [near ? -1 : 1, 0] : [0, near ? -1 : 1], z = S ? [0, -1] : [-1, 0], R = K.sub(...org, ...d, -d[1] * z[0] + d[0] * z[1] < 0), Wd = S ? a1 - a0 : b1 - b0;
    o.push({ no: s * 100 + n, storey: s, i, D: S ? b1 - b0 : a1 - a0, Wd, X1: Wd - (n === 1 ? 0.2 : n === 2 || n === 3 ? 0.1 : 0.22), Y: Y[s - 1], R, east: S, first: near });
  }); return o;
}

// ------------------------------------------------------------------ the round core
/** Upright bar on the round wall at angle deg. */
const rib = (K, r0, r1, deg, w, y0, y1, col, mat = 'plain') => { const t = deg * Math.PI / 180; K.sub(0, 0, Math.cos(t), Math.sin(t)).block(mat, -w / 2, w / 2, -r1, -r0, y0, y1, { col, sides: 'lrfbtu' }); };
const jamb = (K, r0, r1, deg, y0, y1, s, col) => { const t = deg * Math.PI / 180; side(K.sub(0, 0, Math.cos(t), Math.sin(t)), 'plaster', 0, -r1, -r0, y0, y1, s, col); };
/** Glass between two angles: dark from outside, clear from inside. */
function glazing(K, d0, d1, y0, y1, { bars = 6, trans = [], w = 0.05, col = PAL.glass } = {}) {
  arc(K, 'plain', R0 - 0.14, d0, d1, y0, y1, col, 3); arc(K, 'glass', R0 - 0.1, d0, d1, y0, y1, '#ffffff', 3); const n = Math.round((d1 - d0) / bars), at = (i) => d0 + (d1 - d0) * i / n, key = K.X(...pol(R0, d0), y0); for (let i = 0; i < n; i++) litPane(K, pol(R0 - 0.11, at(i)), pol(R0 - 0.11, at(i + 1)), y0, y1, pol(1, at(i + 0.5)), key); for (let i = 0; i <= n; i++) rib(K, R0 - 0.17, R0 - 0.05, d0 + (d1 - d0) * i / n, w, y0, y1, PAL.frame);
  for (const y of [y0, y1 - 0.05, ...trans]) belt(K, 'plain', R0 - 0.17, R0 - 0.05, d0, d1, y, y + 0.05, PAL.frame, 6);
}
function core(K) {
  const W = PAL.white, solid = (d0, d1, y0, y1) => arc(K, 'plaster', R0, d0, d1, y0, y1, W, 3);
  // solid parts from the ground to the roof, then the bays with windows
  for (const [a, b] of [[-148.3, -108], [-90, -86], [-68, -64], [-46, -42], [-24, -STRIP], [STRIP, 24], [42, WEST], [110.6, 142], [154, 186]]) solid(a, b, Math.abs(a) < 30 ? 3.4 : 0, TOP); for (const d of [140, 156]) rib(K, R0 - 0.02, R0 + 0.07, d, 0.34, 0.5, TOP - 0.45, PAL.warm, 'plaster');
  for (const [a, b] of WINS) { const m = (Y[0] + 1) * 1; let y = 0; const ys = Y.slice(0, 7).map((f, i) => (i ? [f + 0.9, f + 2.5] : [m, 3.3])); for (const [p, q] of ys) { solid(a, b, y, p); y = q; jamb(K, R0 - 0.14, R0, a, p, q, 1, W); jamb(K, R0 - 0.14, R0, b, p, q, -1, W); annulus(K, 'plaster', R0 - 0.14, R0, a, b, q, -1, W); belt(K, 'stone', R0 - 0.14, R0 + 0.07, a - 0.3, b + 0.3, p - 0.06, p, '#d8d5cb', 3); glazing(K, a, b, p, q, { trans: [q - 0.5] }); } solid(a, b, y, TOP); }
  // the glass strip above the entrance: one tall window through six storeys
  for (let i = 1; i < 7; i++) { glazing(K, -STRIP, STRIP, Y[i] - 0.02, Y[i] + CEIL - 0.02, { trans: [Y[i] + 0.95, Y[i] + 2.3], w: 0.06 }); arc(K, 'plaster', R0 - 0.03, -STRIP, STRIP, Y[i] - 0.26, Y[i], '#c9ccca', 3); } for (const s of [-1, 1]) { rib(K, R0 - 0.2, R0 + 0.28, s * (STRIP + 0.9), 0.24, 4.9, TOP + 0.5, PAL.warm, 'plaster'); }
  for (const d of [-13, -5, 5, 13]) rib(K, R0 - 0.05, R0 + 0.16, d, 0.1, 4.9, TOP, '#e9e7e0', 'plaster');
  // bands at the slabs, plinth, parapet with the big name
  for (let i = 1; i < 8; i++) for (const [a, b] of [[-148.3, -STRIP - 1.8], [STRIP + 1.8, WEST], [110.6, 186]]) belt(K, 'plaster', R0 - 0.02, R0 + 0.09, a, b, Y[i] - 0.27, Y[i] - 0.05, i === 7 ? '#c9ccca' : PAL.band, 4);
  for (const [a, b] of [[-148.3, -33], [33, WEST], [110.6, 186]]) belt(K, 'stone', R0 - 0.02, R0 + 0.07, a, b, 0, Y[0], '#b9b4a6', 4);
  for (const [a, b] of [[-148.3, -44], [44, 218]]) { belt(K, 'plaster', R0 - 0.16, R0 + 0.03, a, b, TOP - 0.05, TOP + 1.1, W, 5); belt(K, 'stone', R0 - 0.22, R0 + 0.09, a, b, TOP + 1.1, TOP + 1.18, '#d8d5cb', 5); arc(K, 'room', R0 - 0.17, a, b, TOP, TOP + 1.1, '#d9d6cc', 6); }
  belt(K, 'plaster', R0 - 0.1, R0 + 0.16, -44, 44, TOP - 0.05, TOP + 2.35, '#f7f5ef', 4); belt(K, 'stone', R0 - 0.2, R0 + 0.24, -44.6, 44.6, TOP + 2.35, TOP + 2.45, PAL.warm, 4); arc(K, 'room', R0 - 0.12, -44, 44, TOP, TOP + 2.35, '#d9d6cc', 6); arcText(K, R0 + 0.2, 40, TOP + 0.42, 0);
  // ground floor: glass front of the lobby, doors standing open in the middle
  const y0 = Y[0]; for (const [a, b] of [[-33, -9], [9, 33]]) glazing(K, a, b, y0, 3.35, { trans: [2.75], w: 0.07 }); glazing(K, -9, 9, 2.8, 3.35, { bars: 9 }); for (const s of [-1, 1]) { rib(K, R0 - 0.2, R0 - 0.02, s * 9, 0.12, y0, 3.35, '#8f979c'); for (const w of [[9.4, 14.8]]) { const a = s * w[0], b = s * w[1]; arc(K, 'glass', R0 - 0.26, Math.min(a, b), Math.max(a, b), y0 + 0.05, 2.76, '#dff2f4', 2); rib(K, R0 - 0.29, R0 - 0.23, a, 0.05, y0, 2.78, '#8f979c'); rib(K, R0 - 0.29, R0 - 0.23, b, 0.05, y0, 2.78, '#8f979c'); rib(K, R0 - 0.36, R0 - 0.33, a + s * 0.7, 0.03, 1.35, 1.75, '#8f979c'); } }
  solid(-33, -STRIP, 3.35, Y[1]); solid(STRIP, 33, 3.35, Y[1]); solid(-STRIP, STRIP, 3.35, Y[1] - 0.26); belt(K, 'plaster', R0 - 0.02, R0 + 0.12, -33, 33, 4.2, 4.6, PAL.band, 3); belt(K, 'stone', R0, R0 + 0.2, -33.2, 33.2, 4.6, 4.68, PAL.warm, 3);
  for (const s of [-1, 1]) { solid(s > 0 ? 33 : -42, s > 0 ? 42 : -33, 0, 0.45); }
  // colliders all round (the entrance stays open)
  for (const [a, b] of [[-148.3, -9], [9, WEST]]) arcWall(K, R0 - 0.02, a, b, y0 - 0.2, TOP); arcWall(K, R0 - 0.02, -9, 9, Y[1] - 0.2, TOP); arcWall(K, R0 - 0.02, 110.6, 186, 0, TOP);
  // slabs: what you walk on and the ceilings
  for (let i = 0; i < 7; i++) for (const pts of slab()) { K.floor(pts, Y[i]); const N = lin(i ? '#d5cfc2' : '#d9d2c2'); K.m('room').poly(pts.map(q => K.p(...q)), Y[i], N, 1); }
  for (let i = 1; i < 8; i++) for (const pts of slab()) K.m('room').poly(pts.map(q => K.p(...q)), Y[i] - 0.24, lin('#f4f2ec'), 1);
  // rain pipes, bracket lamps
  for (const d of [-147, -66, 112, 184]) { const p = pol(R0 + 0.09, d); K.lathe('plain', ...p, 0.1, [[0.05, 0], [0.05, TOP - 0.4]], { col: '#d3d1c9', n: 7 }); for (let i = 1; i < 7; i++) K.lathe('plain', ...p, Y[i] + 1.4, [[0.062, 0], [0.062, 0.05]], { col: '#a9aca9', n: 7 }); }
}
/** Floor of the core, the same on every storey: the round hall, the passage to the west wing, the strip in front of the stairs (the well itself stays open). */
export function slab() {
  const r = R0 - 0.1, A = 6.76, B = 4.56, d1 = Math.asin(A / r) * 180 / Math.PI, d0 = -(180 - Math.asin(Math.sqrt(1 - (B / r) ** 2)) * 180 / Math.PI), round = [[A, B]]; for (let j = 0; j <= 30; j++) round.push(pol(r, d1 + (d0 - d1) * j / 30));
  const o = [round, [[-2.95, B - 0.02], [-0.56, B - 0.02], [-0.56, 8.1], [-2.95, 8.1]], [[-0.6, B - 0.02], [1, B - 0.02], [1, 7.45], [-0.6, 7.45]], [[-8.3, B - 0.02], [-2.9, B - 0.02], [-2.9, 4.86], [-8.3, 4.86]]]; return o;
}

// ------------------------------------------------------------------ stairs: lane A (b 4.62 … 5.9) goes up from a = 1 to the landing at a = 4, lane B (6 … 7.4) comes back
export const STAIR = { a0: 1, a1: 4, a2: 5.3, A: [4.62, 5.9], B: [6.0, 7.4] };
function stairs(K) {
  const { a0, a1, a2, A, B } = STAIR, tread = '#c9c0ae', nose = '#8c7f6a', X = (a, b, y) => K.X(a, b, y), m = K.m('room');
  for (let i = 0; i < 6; i++) {
    const h = Y[i + 1] - Y[i], n = i ? 10 : 11, r = h / 2 / n, w = (a1 - a0) / (n - 1), mid = Y[i] + h / 2;
    for (const [L, y, s, d] of [[A, Y[i], a0, 1], [B, mid, a1, -1]]) {
      for (let j = 0; j < n - 1; j++) { const p = s + d * j * w, q = p + d * w, z = y + (j + 1) * r; lid(K, 'room', p, q, ...L, z, 1, tread); lid(K, 'room', p, p + d * 0.035, ...L, z + 0.006, 1, nose); side(K, 'room', p, ...L, z - r, z, -d, '#e4dccb'); K.floor([[p, L[0]], [q, L[0]], [q, L[1]], [p, L[1]]], z); }
      const e = s + d * (n - 1) * w; side(K, 'room', e, ...L, y + (n - 1) * r, y + n * r, -d, '#e4dccb');
      // underside and the stringers beside the well
      m.quad(X(s, L[0], y - 0.12), X(s, L[1], y - 0.12), X(e, L[1], y + (n - 1) * r - 0.12), X(e, L[0], y + (n - 1) * r - 0.12), null, lin('#eceae3'), [0, -1, 0]); const c = L === A ? L[1] : L[0], ns = L === A ? 1 : -1; for (let j = 0; j < n - 1; j++) { const p = s + d * j * w, z = y + (j + 1) * r; m.quad(X(p, c, z - r - 0.16), X(p + d * w, c, z - 0.16), X(p + d * w, c, z), X(p, c, z), null, lin('#d9d1c0'), [...K.dir(0, ns), 0].map((v, k2, q) => [q[0], 0, q[1]][k2])); }
      // rail at the well, handrail on the wall
      const c2 = L === A ? c - 0.05 : c + 0.05, o = L === A ? L[0] + 0.07 : L[1] - 0.07; K.sweep('room', [[s, c2, y + r + 0.9], [e, c2, y + n * r + 0.9]], 0.06, 0.05, { col: '#8a5f40' }); K.sweep('room', [[s, o, y + r + 0.86], [e, o, y + n * r + 0.86]], 0.045, 0.045, { col: '#8a5f40' }); for (let j = 0; j < n - 1; j += 1) { const p = s + d * (j + 0.5) * w, z = y + (j + 1) * r; for (const g of [-0.25, 0.25]) K.block('room', p + g * w - 0.009, p + g * w + 0.009, c2 - 0.009, c2 + 0.009, z, z + 0.9 + g * d * r, { col: '#50575c', sides: 'lrfb' }); }
    }
    K.floor([[a1, A[0] - 0.05], [a2, A[0] - 0.05], [a2, B[1] + 0.05], [a1, B[1] + 0.05]], mid); K.block('room', a1, a2, A[0], B[1], mid - 0.18, mid, { col: '#eceae3', topCol: '#cfc7b6', sides: 'ltu' }); K.block('lamp', a2 - 0.08, a2 - 0.03, 5.5, 6.5, mid + 2.1, mid + 2.18, { col: '#fff1d0', sides: 'lfbtu' }); K.wall(a0, a1, A[1] - 0.02, B[0] + 0.02, Y[i] - 0.2, Y[i + 1] + 1.2);
  }
  // walls of the stairwell, all storeys in one
  face(on(K, [-0.6, A[0]], [a2, A[0]], [0, 1]), 'room', 0, a2 + 0.6, 0, Y[0], TOP - 0.24, -1, '#f1eee6'); face(on(K, [-0.6, B[1]], [a2, B[1]], [0, -1]), 'room', 0, a2 + 0.6, 0, Y[0], TOP - 0.24, -1, '#f1eee6'); side(K, 'room', a2, A[0], B[1], Y[0], TOP - 0.24, -1, '#e2d3bf'); lid(K, 'room', 1, a2, A[0], B[1], TOP - 0.24, -1, '#f4f2ec');
  K.wall(-0.6, 6.85, 4.46, 4.62, Y[0] - 0.2, TOP); K.wall(-0.6, 5.6, 7.4, 7.55, Y[0] - 0.2, TOP); K.wall(a2, a2 + 0.15, 4.5, 7.5, Y[0] - 0.2, TOP);
  for (let i = 1; i < 7; i++) K.block('room', a0 - 0.02, a0 + 0.02, i === 6 ? A[0] : B[0], i === 6 ? A[1] : B[0] + 0.001, Y[i] - 0.24, Y[i], { col: '#eceae3', sides: 'lr' });
  // the end of the top lane, the cupboard under the first flight
  { const y = Y[6]; K.wall(a0 - 0.05, a0 + 0.05, A[0], A[1] + 0.1, y - 0.2, y + 1.4); K.block('room', a0 - 0.03, a0 + 0.03, A[0], A[1] + 0.08, y + 0.95, y + 1.01, { col: '#8a5f40', sides: 'lrfbtu' }); for (let b = A[0] + 0.06; b < A[1]; b += 0.12) K.block('room', a0 - 0.01, a0 + 0.01, b, b + 0.02, y, y + 0.95, { col: '#50575c', sides: 'lrfb' }); }
  { const y = Y[0]; lid(K, 'room', a0 - 0.02, a2, A[0], B[1], y - 0.004, 1, '#cfc7b8'); K.wall(a0 + 0.02, a0 + 0.12, B[0] - 0.1, B[1], y - 0.2, y + 2.4); K.block('room', a0 + 0.02, a0 + 0.1, B[0] - 0.05, B[1], y, Y[1] - 0.24, { col: '#e8e4d9', sides: 'l' }); K.block('room', a0 - 0.01, a0 + 0.02, B[0] + 0.2, B[1] - 0.2, y, y + 2.05, { col: '#a9836a', sides: 'lfbt' }); K.block('room', a0 - 0.04, a0 - 0.01, B[0] + 0.28, B[0] + 0.31, y + 0.95, y + 1.1, { col: '#c9ccce' }); }
}

// ------------------------------------------------------------------ the two wings
function wings(K, units) {
  const W = PAL.white, T0 = TOP - 0.24;
  // floors, colliders between the storeys are the walls below
  for (let i = 0; i < 7; i++) { K.floor([[6.7, -7.8], [38.6, -7.8], [38.6, REAR], [6.7, REAR]], Y[i]); K.floor([[-11.5, 8], [EAST, 8], [EAST, 25], [-11.5, 25]], Y[i]); }
  // corridor side of the east wing: a row of windows on every storey
  const rows = (L, step, w, from) => { const o = []; for (let s = from; s + w < L - 0.4; s += step) o.push(s); return o; }, E = rows(29.85, 2.66, 1.5, 0.9), V = rows(15.6, 2.66, 1.5, 0.8), ys = (i) => (i ? [Y[i] + 1.0, Y[i] + 2.35] : [Y[0] + 1.1, 3.3]);
  const long = (A, B, n, list, w, more = []) => { const holes = []; for (let i = 0; i < 7; i++) for (const s of list) { const q = [s, s + w, ...ys(i)]; if (!more.some(m => m[2] < q[3] && m[3] > q[2] && m[0] < q[1] + 0.2 && m[1] > q[0] - 0.2)) holes.push(q); } const k = wall(K, A, B, n, 0, T0, { holes: [...holes, ...more], out: W, coll: false }); for (const h of holes) pane(k, ...h, { n: 2, bar: h[3] - 0.42 }); return [k, holes]; };
  const back = [5.55, 6.85, Y[0], 2.85], [ke] = long([8.75, REAR], [38.6, REAR], [0, 1], E, 1.5, [back]); ke.wall(0, back[0], 0, 0.2, 0, TOP); ke.wall(back[1], ke.L, 0, 0.2, 0, TOP); ke.wall(back[0], back[1], 0, 0.2, 2.9, TOP);      // back = the door to the playground
  const [kw] = long([EAST, 9.34], [EAST, 25], [1, 0], V, 1.5); kw.wall(0, kw.L, 0, 0.2, 0, TOP); K.wall(-1.06, EAST, 8, 9.4, 0, TOP);
  for (const [q, y0] of [[5.62, 3.2], [13.6, 0.5], [21.58, 0.5]]) ke.block('plaster', q + 0.02, q + 0.34, -0.05, 0, y0, T0 - 0.4, { col: PAL.warm, sides: 'lrftu' }); for (const q of [5.36, 10.68]) kw.block('plaster', q - 0.16, q + 0.16, -0.05, 0, 0.5, T0 - 0.4, { col: PAL.warm, sides: 'lrftu' });
  // the two far ends: the corridor's window, a warm panel with grooves
  const end = (A, B, n, s0, s1, p0, p1) => { const holes = Y.slice(0, 7).map((_, i) => [s0, s1, ...ys(i)]), k = wall(K, A, B, n, 0, T0, { holes, out: W }); for (const h of holes) pane(k, ...h, { n: 2, bar: h[3] - 0.42 }); k.block('plaster', p0, p1, -0.07, 0, 0.9, T0 - 0.7, { col: PAL.warm, sides: 'lrftu' }); for (let y = 2; y < T0 - 1; y += 1.1) k.block('plaster', p0, p1, -0.085, -0.07, y, y + 0.05, { col: PAL.warmDark, sides: 'ftu' }); return k; };
  end([38.6, -7.8], [38.6, REAR], [1, 0], 9.55, 10.75, 2.2, 5.4); end([-11.5, 25], [EAST, 25], [0, 1], 9.0, 10.2, 2.4, 5.4);
  wall(K, [-11.5, 8], [-4.9, 8], [0, -1], 0, T0, { out: W }); wall(K, [6.7, -7.8], [6.7, -6.4], [-1, 0], 0, T0, { out: W, coll: false });
  // ground floor fronts: shop and laundry in the east wing, garage doors in the west wing
  { const y = Y[0], s = (a) => a - 6.7, holes = [[s(7.4), s(9.6), 1.15, 3.2], [s(10), s(11.4), y, 2.9], [s(11.8), s(14), 1.15, 3.2], ...[15.6, 19, 23.6, 26.9, 31.4, 34.8].map(a => [s(a), s(a + 2.4), 1.35, 3.2])], k = wall(K, [6.7, -7.8], [38.6, -7.8], [0, -1], 0, Y[1] - 0.24, { holes, out: W, coll: false }); holes.forEach((h, i) => { if (i !== 1) pane(k, ...h, { n: 3, bar: 2.7, curtain: i > 4 ? ['#cfd3d0', 0.5, 0.5] : null }); }); k.wall(0, holes[1][0], 0, 0.22, 0, Y[1]); k.wall(holes[1][1], k.L, 0, 0.22, 0, Y[1]); for (const q of [holes[1][0], holes[1][1]]) k.block('plain', q - 0.04, q + 0.04, 0.02, 0.2, y, 2.9, { col: '#8f979c', sides: 'lrfb' }); k.block('plaster', s(7.1), s(14.3), -0.9, 0, 3.3, 3.42, { col: '#e9e6dd', sides: 'lrftu' }); k.text([s(8.3), -0.92], [s(13.1), -0.92], 3.42, 4.02, [0, -1], 15); k.block('plain', s(8.2), s(13.2), -0.91, -0.84, 3.42, 4.04, { col: '#c4231c' }); }
  { const k = wall(K, [-11.5, 8], [-11.5, 25], [-1, 0], 0, Y[1] - 0.24, { holes: [0, 1, 2, 3].map(i => [0.8 + i * 4.15, 3.9 + i * 4.15, 0.12, 3]), out: W }); for (let i = 0; i < 4; i++) { const a = 0.8 + i * 4.15; face(k, 'plain', a, a + 3.1, 0.14, 0.12, 3, -1, '#a9b3b5'); for (let j = 0; j < 19; j++) k.block('plain', a, a + 3.1, 0.1, 0.14, 0.16 + j * 0.148, 0.24 + j * 0.148, { col: '#c3cbcc', sides: 'ftu' }); k.block('plain', a - 0.06, a, -0.02, 0.14, 0.1, 3.06, { col: '#7f888b', sides: 'lrf' }); k.block('plain', a + 3.1, a + 3.16, -0.02, 0.14, 0.1, 3.06, { col: '#7f888b', sides: 'lrf' }); k.block('plain', a - 0.06, a + 3.16, -0.1, 0.02, 3, 3.24, { col: '#8c9598', sides: 'lrftu' }); } }
  // plinth, bands at the slabs, cornice, rain pipes
  const ring = (y0, y1, out, col, mat, sides = 'lrfbtu') => { for (const [a0, a1, b0, b1] of [[6.7, 38.6 + out, -7.8 - out, -7.8], [38.6, 38.6 + out, -7.8, REAR + out], [8.9, 38.6, REAR, REAR + out], [-11.5 - out, -11.5, 8 - out, 25 + out], [-11.5, EAST + out, 25, 25 + out], [EAST, EAST + out, 9.5, 25], [-11.5, -5.1, 8 - out, 8]]) K.block(mat, a0, a1, b0, b1, y0, y1, { col, sides }); };
  for (const [a0, a1, b0, b1] of [[6.7, 9.9, -7.87, -7.8], [11.5, 38.67, -7.87, -7.8], [38.6, 38.67, -7.8, REAR + 0.07], [8.9, 14.2, REAR, REAR + 0.07], [15.7, 38.6, REAR, REAR + 0.07], [-11.5, EAST + 0.07, 25, 25.07], [EAST, EAST + 0.07, 9.5, 25], [-11.5, -5.1, 7.93, 8]]) K.block('stone', a0, a1, b0, b1, 0, 0.45, { col: '#b9b4a6', sides: 'lrfbt' });
  for (let i = 1; i < 7; i++) ring(Y[i] - 0.27, Y[i] - 0.05, 0.08, PAL.band, 'plaster'); ring(TOP - 0.4, TOP + 0.12, 0.32, '#e4e1d8', 'plaster'); ring(TOP - 0.62, TOP - 0.4, 0.14, PAL.band, 'plaster');
  const pipe = (a, b) => { K.lathe('plain', a, b, 0.1, [[0.05, 0], [0.05, TOP - 0.5]], { col: '#d9d7cf', n: 7 }); for (let i = 1; i < 7; i++) K.lathe('plain', a, b, Y[i] + 1.3, [[0.063, 0], [0.063, 0.05]], { col: '#a9aca9', n: 7 }); }; for (const a of [9.3, 20.05, 30.7, 38.2]) pipe(a, REAR + 0.13); for (const b of [12.4, 20.4]) pipe(EAST + 0.13, b); for (const a of [22.7, 38.45]) pipe(a, -7.93); pipe(6.9, -7.93); pipe(-11.63, 24.8); pipe(-11.63, 8.2);
}
/** The front of one flat: wall with sliding door and window, balcony, air conditioner, what hangs and stands outside. */
function front(u) {
  const { R, D, Wd, Y: y, X1 } = u, Q = layout(D, X1), st = styleOf(u.storey, u.i), h = (n) => hash(u.no, n), s1 = Q.leafX, w0 = Q.win[0], w1 = Q.win[1], [z0, z1] = Q.winY.map(v => v + y), k = wall(R, [0, D], [Wd, D], [0, 1], y - 0.24, y + CEIL, { holes: [[...Q.slide, y, y + Q.slideH], [w0, w1, z0, z1]], out: PAL.white, coll: false, rim: '#e9e6dd' }), G = BALCONY, B1 = 5.05;
  pane(k, Q.slide[0], s1 + 0.02, y + 0.01, y + Q.slideH, { n: 1, sill: false, w: 0.06, curtain: [st.curtain, 0.24, 0.12] }); k.block('plain', Q.slide[0], Q.slide[1], 0.02, 0.16, y + Q.slideH - 0.03, y + Q.slideH, { col: PAL.frame, sides: 'fbu' }); k.block('plain', Q.slide[1] - 0.04, Q.slide[1], 0.03, 0.17, y, y + Q.slideH, { col: PAL.frame, sides: 'lfb' }); pane(k, w0, w1, z0, z1, { n: 2, bar: z1 - 0.42, curtain: [st.curtain, 0.12 + h(21) * 0.3, 0.12 + h(22) * 0.25] });
  // a raised frame round the bedroom window, the warm stripe that runs up between balcony and window
  for (const [a, b, c, e] of [[w0 - 0.14, w0 - 0.06, z0 - 0.14, z1 + 0.14], [w1 + 0.06, w1 + 0.14, z0 - 0.14, z1 + 0.14], [w0 - 0.14, w1 + 0.14, z1 + 0.06, z1 + 0.14]]) k.block('plaster', a, b, -0.12, 0, c, e, { col: '#e2ded3', sides: 'lrftu' }); k.block('plaster', B1 + 0.03, w0 - 0.24, -0.04, 0, y - 0.05, y + CEIL - 0.03, { col: PAL.warm, sides: 'lrf' });
  // what one sees through an open door while the furniture is not there yet: plain dark walls
  { const c = '#8d877b', d = [0.95, 2.05]; for (const [a, b, p, q] of [[0, d[0], y, y + CEIL], [d[1], Wd, y, y + CEIL], [d[0], d[1], y + 2.3, y + CEIL]]) face(R, 'plain', a, b, 0.12, p, q, 1, c); side(R, 'plain', 0.04, 0.12, D - 0.2, y, y + CEIL, 1, c); side(R, 'plain', Wd - 0.03, 0.12, D - 0.2, y, y + CEIL, -1, c); lid(R, 'plain', 0, Wd, 0, D, y - 0.02, 1, '#7d7468'); lid(R, 'plain', 0, Wd, 0, D, y + CEIL + 0.03, -1, '#a5a196'); }
  // balcony: slab, tiles, rail with glass (east) or bars (west)
  R.block('plaster', 0.0, B1, D, D + G, y - 0.2, y - 0.03, { col: PAL.white, sides: 'lrbu' }); R.block('plaster', 0.0, B1 + 0.03, D + G - 0.12, D + G + 0.03, y - 0.26, y + 0.1, { col: PAL.band, sides: 'lrfbtu' }); lid(R, 'room', 0, B1, D - 0.22, D + G - 0.12, y + 0.002, 1, '#c9a78a'); for (let i = 1; i < 12; i++) R.block('room', i * 0.42, i * 0.42 + 0.012, D, D + G - 0.12, y + 0.002, y + 0.008, { col: '#a98a70', sides: 't' }); R.floor([[0, D - 0.1], [B1, D - 0.1], [B1, D + G], [0, D + G]], y);
  const rz = D + G - 0.05, top = y + 1.12, post = (x, z) => R.block('plain', x - 0.022, x + 0.022, z - 0.022, z + 0.022, y + 0.1, top, { col: '#8f979c', sides: 'lrfb' }), n = 4; for (let i = 0; i <= n; i++) post(0.1 + (B1 - 0.13) * i / n, rz); R.block('plain', 0.07, B1 + 0.03, rz - 0.035, rz + 0.035, top, top + 0.05, { col: '#5f676c', sides: 'lrfbtu' }); R.block('plain', B1 - 0.04, B1 + 0.03, D, rz, top, top + 0.05, { col: '#5f676c', sides: 'lrfbtu' });
  if (u.east) { for (let i = 0; i < n; i++) { const a = 0.1 + (B1 - 0.13) * i / n + 0.05, b = 0.1 + (B1 - 0.13) * (i + 1) / n - 0.05; face(R, 'glass', a, b, rz, y + 0.16, top - 0.04, 1, '#cfeae4'); } side(R, 'glass', B1 - 0.005, D + 0.04, rz - 0.05, y + 0.16, top - 0.04, 1, '#cfeae4'); }
  else { const m = 34; for (let i = 0; i < m; i++) { const x = 0.16 + (B1 - 0.25) * i / m; R.block('plain', x, x + 0.018, rz - 0.009, rz + 0.009, y + 0.1, top, { col: '#5f676c', sides: 'lrfb' }); } for (let i = 1; i < 9; i++) R.block('plain', B1 - 0.014, B1 + 0.004, D + i * 0.15, D + i * 0.15 + 0.018, y + 0.1, top, { col: '#5f676c', sides: 'lrfb' }); }
  R.wall(-0.05, B1 + 0.05, D + G - 0.08, D + G + 0.02, y - 0.2, y + 1.4); R.wall(B1 - 0.05, B1 + 0.05, D, D + G, y - 0.2, y + 1.4); R.wall(-0.07, 0.07, D, D + G, y - 0.2, y + 2.2); if (u.first) R.block('plaster', -0.07, 0.07, D, D + G + 0.03, y - 0.26, y + 2.3, { col: '#e9e6dd', sides: 'lrfbtu' });
  R.block('lamp', 2.4, 2.7, D + 0.02, D + 0.08, y + 2.62, y + 2.7, { col: '#ffedc4', sides: 'lrbu' });
  R.near(() => {
    // air conditioner on brackets under the bedroom window, with its pipe
    const a = w0 + 0.12 + h(3) * 0.3; for (const x of [a + 0.08, a + 0.64]) R.block('plain', x, x + 0.03, D, D + 0.42, y + 0.1, y + 0.13, { col: '#8a9094', sides: 'lrbtu' }); R.block('plain', a, a + 0.76, D + 0.08, D + 0.4, y + 0.13, y + 0.66, { col: '#eceeec', sides: 'lrfbtu' }); for (const [r, c] of [[0.215, '#9aa1a4'], [0.19, '#4b5256']]) { const N = R.dir(0, 1), m = R.m('plain'), o = r < 0.2 ? 0.008 : 0, C = R.X(a + 0.3, D + 0.405 + o, y + 0.395), P = (i) => R.X(a + 0.3 + Math.cos(i * Math.PI / 7) * r, D + 0.405 + o, y + 0.395 + Math.sin(i * Math.PI / 7) * r); for (let i = 0; i < 14; i++) m.tri(C, P(i), P(i + 1), [0, 0], [0, 0], [0, 0], lin(c), [N[0], 0, N[1]]); } for (let i = 0; i < 5; i++) R.block('plain', a + 0.57, a + 0.72, D + 0.4, D + 0.408, y + 0.2 + i * 0.08, y + 0.23 + i * 0.08, { col: '#b4babc', sides: 'b' }); R.block('plain', a - 0.09, a - 0.04, D, D + 0.05, y + 0.2, y + 2.7, { col: '#e3e1d9', sides: 'lrb' });
    // washing on the line, pots at the rail
    if (h(5) < 0.55) { const zl = D + 0.98, yl = y + 2.16; tube(R, [[0.12, zl, yl], [B1 - 0.06, zl, yl]], 0.012, '#b9bec1', 5, 'plain'); for (const x of [0.3, B1 - 0.3]) R.block('plain', x - 0.008, x + 0.008, zl - 0.008, zl + 0.008, yl, y + CEIL, { col: '#b9bec1', sides: 'lrfb' }); const C = ['#e9f0f4', '#5f8fb8', '#d9705f', '#f0d38a', '#7fa889', '#3f5570', '#f4f1e8']; let x = 2.3 + h(6) * 0.3; for (let i = 0; i < 3; i++) { const c = C[Math.floor(h(30 + i) * 7)], kind = h(40 + i), w = 0.42; if (kind < 0.6) for (const s of [-1, 1]) shape(R, zl + s * 0.012, [[x + 0.02, yl - 0.02], [x + 0.13, yl - 0.02], [x + 0.21, yl - 0.07], [x + 0.29, yl - 0.02], [x + 0.4, yl - 0.02], [x + 0.46, yl - 0.2], [x + 0.36, yl - 0.24], [x + 0.35, yl - 0.62], [x + 0.07, yl - 0.62], [x + 0.06, yl - 0.24], [x - 0.04, yl - 0.2]], c, s, 'room'); else drape(R, x, x + w, zl, yl - 0.75, yl, c, { deep: 0.015, waves: 2, mat: 'room' }); x += w + 0.16; } }
    if (h(7) < 0.75) for (let i = 0; i < 3; i++) if (h(50 + i) < 0.8) plant(R, 0.36 + i * 0.44, D + G - 0.34, y, 0.8 + h(60 + i) * 0.35, Math.floor(h(70 + i) * 3), ['#b8623f', '#e6e1d6', '#6f7a72'][Math.floor(h(80 + i) * 3)], u.no + i);
  });
}
/** The curtain of upright fins before the north-west side. */
function fins(K) {
  const path = []; for (let d = -84; d >= -92; d -= 4) path.push(pol(14.3, d)); for (let b = 1.4; b <= 25.2; b += 0.88) path.push([-14.3, b]); const y0 = 4.35, y1 = TOP + 0.9, c = '#e6e5df';
  path.forEach((p, i) => { const q = path[Math.min(path.length - 1, i + 1)], o = path[Math.max(0, i - 1)], L = Math.hypot(q[0] - o[0], q[1] - o[1]), F = K.sub(...p, (q[0] - o[0]) / L, (q[1] - o[1]) / L); F.block('plain', -0.045, 0.045, -0.2, 0.2, y0, y1, { col: i % 5 ? c : PAL.warm, sides: 'lrfbtu' }); if (i % 5 === 0) { F.block('plaster', -0.13, 0.13, -0.17, 0.17, 0, y0, { col: '#d9d7cf', sides: 'lrfb' }); F.wall(-0.15, 0.15, -0.18, 0.18, 0, 3); } });
  const a = path[0], z = path[path.length - 1]; for (let i = 1; i < 8; i++) for (let j = 0; j + 1 < path.length; j += 1) { if (j < 3) K.sweep('plain', [[...path[j], Y[i] - 0.2], [...path[j + 1], Y[i] - 0.2]], 0.16, 0.12, { col: '#d3d2cb', caps: false }); } for (let i = 1; i < 8; i++) { K.block('plain', -14.38, -14.22, path[3][1], z[1], Y[i] - 0.2, Y[i] - 0.08, { col: '#d3d2cb', sides: 'lrbtu' }); for (const b of [8.2, 16.5, 24.9]) K.block('plain', -14.22, -11.5, b - 0.06, b + 0.06, Y[i] - 0.18, Y[i] - 0.08, { col: '#d3d2cb', sides: 'fbtu' }); const p = pol(R0, -88); K.sweep('plain', [[...a, Y[i] - 0.18], [...p, Y[i] - 0.18]], 0.12, 0.1, { col: '#d3d2cb' }); }
}
function roofs(K) {
  const c = '#a8482f'; K.roof(6.9, 38.6, -7.8, REAR, TOP + 0.12, 2.5, { ov: 0.42, col: c, wall: PAL.white, hip: 1 }); K.sub(-11.5, 8, 0, 1).roof(0.2, 17, -10.64, 0, TOP + 0.12, 2.4, { ov: 0.42, col: c, wall: PAL.white, hip: 1 });
  for (const [a0, a1, b] of [[11.6, 33.4, (REAR - 7.8) / 2]]) K.sweep('plaster', [[a0, b, TOP + 2.56], [a1, b, TOP + 2.56]], 0.28, 0.16, { col: '#8a3a28' }); K.sweep('plaster', [[-6.18, 13.4, TOP + 2.46], [-6.18, 19.8, TOP + 2.46]], 0.28, 0.16, { col: '#8a3a28' });
  // flat roof of the core: cement, lift housing, tanks, aerial
  annulus(K, 'cement', 0, R0 - 0.15, -180, 180, TOP, 1, '#c9c2b2', 12); K.block('plaster', -6.6, -2.7, 3.6, 7.2, TOP, TOP + 3.1, { col: PAL.white, sides: 'lrfb' }); K.block('stone', -6.8, -2.5, 3.4, 7.4, TOP + 3.1, TOP + 3.28, { col: '#c9ccca', sides: 'lrfbtu' }); K.block('plain', -5.2, -4.2, 3.56, 3.6, TOP, TOP + 2.1, { col: '#7f888b', sides: 'lrft' }); for (let i = 0; i < 4; i++) K.block('plain', -3.9, -3, 3.57, 3.6, TOP + 1.7 + i * 0.18, TOP + 1.8 + i * 0.18, { col: '#8f979a', sides: 'ftu' });
  for (const [a, b] of [[1.2, 4.4], [3.5, 4.2]]) { for (const [x, z] of [[-0.6, -0.6], [0.6, -0.6], [-0.6, 0.6], [0.6, 0.6]]) K.block('plain', a + x - 0.05, a + x + 0.05, b + z - 0.05, b + z + 0.05, TOP, TOP + 1.2, { col: '#8a9094', sides: 'lrfb' }); K.block('plain', a - 0.8, a + 0.8, b - 0.8, b + 0.8, TOP + 1.2, TOP + 1.28, { col: '#8a9094' }); K.lathe('plain', a, b, TOP + 1.28, [[0.86, 0], [0.9, 0.05], [0.9, 1.35], [0.8, 1.5], [0.2, 1.72], [0.2, 1.8], [0, 1.8]], { col: '#cfd6da', n: 18 }); for (const y of [0.4, 0.8, 1.2]) K.lathe('plain', a, b, TOP + 1.28 + y, [[0.915, 0], [0.915, 0.04]], { col: '#aab3b8', n: 18 }); }
  K.lathe('plain', -4.6, 5.4, TOP + 3.28, [[0.03, 0], [0.02, 2.6]], { col: '#8a9094', n: 5 }); for (const y of [1.6, 2, 2.4]) K.block('plain', -5.1, -4.1, 5.39, 5.41, TOP + 3.28 + y, TOP + 3.3 + y, { col: '#8a9094', sides: 'fbtu' });
}
