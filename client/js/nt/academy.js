// Học viện Biên phòng as it is seen from ĐT87A (Phố Thanh Vị): the long yellow wall from the corner of the apartment house to the main gate and on to the west, palms, trees and
// white buildings behind it. Looks: Street View (May 2026, December 2023), photographs of the gate from the front and from above (only looked at, nothing copied); places: acadplan.js.
// It is a guarded compound: the inside is only a backdrop (guessed where no picture shows it), all gates are shut and nobody gets in.
import { hash, lin } from '../townkit.js';
import { staff } from './stage.js';
import { ALONG, GATE1, WALL1, WALL2, COURT1, BACK1, BACK2, BLOCKS1, GROUNDS1, PITCH1, ROWS1 } from './acadplan.js';
import { face, fieldWall, plainWall, block, bigPalm, accordion, banner, jitter } from './acad-kit.js';

const RED = '#c4211b', GOLD = '#ffe27a', GREEN = '#1f8a4d';
export const WORDS = [
  ['HỌC VIỆN BIÊN PHÒNG', GREEN, '#fff3c4'], ['BỘ TƯ LỆNH BỘ ĐỘI BIÊN PHÒNG', GREEN, '#fff3c4'], ['ĐẨY MẠNH', RED, GOLD], ['HỌC TẬP VÀ', RED, GOLD], ['LÀM THEO', RED, GOLD], ['TƯ TƯỞNG', RED, GOLD], ['ĐẠO ĐỨC', RED, GOLD], ['PHONG CÁCH', RED, GOLD], ['HỒ CHÍ MINH', RED, GOLD],
  ['QUYẾT TÂM', RED, GOLD], ['HUẤN LUYỆN', RED, GOLD], ['HỌC TẬP', RED, GOLD], ['XÂY DỰNG', RED, GOLD], ['NỀN NẾP', RED, GOLD], ['CHÍNH QUY', RED, GOLD], ['MẪU MỰC', RED, GOLD], ['BẢO VỆ BIÊN GIỚI LÀ NHIỆM VỤ CỦA TOÀN DÂN', '#eef6ee', '#c4211b'], ['BIÊN PHÒNG TOÀN DÂN', '#2f7d45', '#ffffff'], ['CỔNG GÁC · DỪNG LẠI', RED, '#ffffff'],
];

export default function academy(k) {
  const mid = (A, B) => [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
  // ---- the wall along the street
  WALL1.slice(1).forEach((B, i) => { const A = WALL1[i], m = mid(A, B), S = i < 3 ? [m[0] - 20, m[1] - 10] : i === 3 ? [m[0] - 20, m[1] - 26] : [m[0] - 20, m[1]]; fieldWall(k, A, B, S, { ends: [1, i === WALL1.length - 2 ? 1 : 0] }); });
  WALL2.slice(1).forEach((B, i) => { const A = WALL2[i], m = mid(A, B); fieldWall(k, A, B, [m[0] - 20, m[1] - 26], { ends: [1, i ? 1 : 0] }); });
  plainWall(k, BACK1); plainWall(k, BACK2.slice(0, 3));
  // ---- pavement between the wall and the corner of the crossroads, ground in front of the gate
  k.ground('pave', [[-84.6, 68.4], [-102, 81.9], [-124, 99], ALONG(164.5, 11), ALONG(164.5, 19.5), [-111, 95.4], [-100.1, 85.1], [-85.3, 71.8]], 0.028, '#f6f1ea'); k.ground('cement', COURT1, 0.0365, '#dcd7cb');
  gate(face(k, GATE1));
  for (const B of BLOCKS1) block(k, B);
  // ---- behind the wall: a belt of trees (every one of them costs: seen from the street they stand one behind the other); two groups of tall royal palms as in the pictures
  const KIND = ['xacu', 'sau', 'xacu', 'phuong', 'sau', 'bang']; for (let s = 170, i = 0; s < 482; s += 10.4, i++) for (const [j, e] of [[0, 23.8], [1, 33]]) { if ((s > 336 && s < 380 && j < 2) || (s < 250 && j === 1)) continue; const [u, v] = ALONG(s + jitter(i, j, 4), e + jitter(j, i, 3)); k.tree(u, v, 1 + hash(i, j, 9) * 0.35, KIND[(i * 3 + j) % 6]); }
  for (let i = 0; i < 34; i++) { const [u, v] = ALONG(166 + i * 2.5 + jitter(i, 7, 2), 22.6 + (i % 4) * 2.5); bigPalm(k, u, v, 10.4 + hash(i, 4) * 3.4); } for (let i = 0; i < 14; i++) { const [u, v] = ALONG(300 + i * 2.9 + jitter(i, 3, 2), 23 + (i % 3) * 3.2); bigPalm(k, u, v, 9.6 + hash(i, 6) * 3); }
  // the grounds inside as the satellite shows them: concrete yards and drives, the pitch of artificial grass, trees in straight lines
  for (const [kind, col, u0, u1, v0, v1] of GROUNDS1) k.ground(kind, [[u0, v0], [u1, v0], [u1, v1], [u0, v1]], kind === 'asphalt' ? 0.03 : 0.026, col);
  { const [u0, u1, v0, v1] = PITCH1, m = (u0 + u1) / 2, q = (v0 + v1) / 2, W = '#f2f4ee', line = (a, b, c, d) => k.block('plain', a, b, c, d, 0.03, 0.05, { col: W, sides: 't' }); k.block('plain', u0, u1, v0, v1, 0, 0.034, { col: '#2f7a4c', sides: 't' }); const l = 0.07; for (const u of [u0 + 1.5, u1 - 1.5]) line(u - l, u + l, v0 + 1.5, v1 - 1.5); for (const v of [v0 + 1.5, q, v1 - 1.5]) line(u0 + 1.5, u1 - 1.5, v - l, v + l); for (const [v, s] of [[v0 + 1.5, 1], [v1 - 1.5, -1]]) { line(m - 7, m + 7, v + s * 7 - l, v + s * 7 + l); for (const u of [m - 7, m + 7]) line(u - l, u + l, Math.min(v, v + s * 7), Math.max(v, v + s * 7)); for (const u of [m - 2.5, m + 2.5]) k.block('plain', u - 0.05, u + 0.05, v - 0.05, v + 0.05, 0, 2.1, { col: W }); k.block('plain', m - 2.5, m + 2.5, v - 0.05, v + 0.05, 2.05, 2.15, { col: W }); } }
  for (const [u, v, du, dv, n, size, kind] of ROWS1) for (let i = 0; i < n; i++) k.tree(u + du * i, v + dv * i, size * (0.92 + hash(i, u, 3) * 0.16), kind);
}

/** The main gate: the booth in the middle carries, with two thick pillars, a beam with the green board and above it a wide roof whose ends rise like wings. */
function gate(K) {
  const CREAM = '#ecc78f', LIGHT = '#f0dcb8', DARK = '#5d3a34', P = 8.4, o = (col) => ({ col, sides: 'lrfb' });
  // ---- pillars with dark foot and red cloths, narrow side gates
  for (const s of [-1, 1]) {
    K.block('plaster', s * P - 1.05, s * P + 1.05, -0.8, 0.8, 1.65, 5.75, o(CREAM)); K.block('stone', s * P - 1.13, s * P + 1.13, -0.88, 0.88, 0, 1.65, { col: DARK, sides: 'lrfbt' }); K.wall(s * P - 1.13, s * P + 1.13, -0.88, 0.88, 0, 5.7);
    banner(K, s * P, -0.82, 1.95, 5.25, 1.36, -1, s < 0 ? [2, 3, 4, 5, 6, 7, 8] : [9, 10, 11, 12, 13, 14, 15]);
    K.block('plaster', s * 11.35 - 0.32, s * 11.35 + 0.32, -0.32, 0.32, 0, 3.1, o(CREAM)); K.block('plaster', s * 11.35 - 0.42, s * 11.35 + 0.42, -0.42, 0.42, 3.1, 3.24, { col: LIGHT, sides: 'lrfbtu' }); K.block('stone', s * 11.35 - 0.36, s * 11.35 + 0.36, -0.36, 0.36, 0, 0.9, { col: DARK, sides: 'lrfbt' }); K.wall(s * 9.4, s * 11.7, -0.3, 0.3, 0, 3);
    const a0 = Math.min(s * 9.53, s * 11), a1 = Math.max(s * 9.53, s * 11); K.block('plaster', a0, a1, -0.24, 0.24, 2.6, 2.95, { col: LIGHT, sides: 'fbtu' }); for (const y of [0.12, 1.15, 2.35]) K.block('plain', a0, a1, -0.03, 0.03, y, y + 0.06, { col: '#3b4147' }); for (let a = a0 + 0.07; a < a1; a += 0.13) K.block('plain', a - 0.012, a + 0.012, -0.015, 0.015, 0.12, 2.5, { col: '#4a5157', sides: 'lrfb' });
  }
  // ---- the booth: glass on a low wall, three slim columns that go up to the roof, the name in two lines on the green board below
  K.block('stone', -1.45, 1.45, -0.95, 1.5, 0, 0.18, { col: '#bdb6a8', sides: 'lrft' }); K.block('plaster', -1.25, 1.25, -0.75, 1.35, 0.18, 1.1, o(DARK)); K.block('plain', -1.18, 1.18, -0.68, 1.28, 2.9, 3, { col: '#e9ebe8', sides: 'lrfbtu' }); K.block('glass', -1.16, 1.16, -0.66, 1.26, 1.1, 2.9, { sides: 'lrfb' }); for (const a of [-1.2, -0.4, 0.4, 1.2]) for (const b of [-0.7, 1.3]) K.block('plain', a - 0.04, a + 0.04, b - 0.04, b + 0.04, 1.1, 2.95, { col: '#f0f1ee', sides: 'lrfb' }); for (const y of [1.08, 2.0]) for (const b of [-0.7, 1.3]) K.block('plain', -1.2, 1.2, b - 0.035, b + 0.035, y, y + 0.07, { col: '#f0f1ee' });
  K.block('room', -1.1, 1.1, 1.12, 1.16, 1.1, 2.9, { col: '#d9d2be', sides: 'f' }); for (const a of [-1.02, 0, 1.02]) K.block('plaster', a - 0.2, a + 0.2, -0.32, 0.32, 3, 7.1, o(CREAM)); K.wall(-1.45, 1.45, -0.95, 1.5, 0, 4);
  { const y0 = 0.42, y1 = 1.02; K.block('plain', -1.32, 1.32, -0.86, -0.78, y0 - 0.04, 1.42, { col: GREEN, sides: 'lrfbtu' }); K.text([-1.28, -0.875], [1.28, -0.875], y0 + 0.24, y0 + 0.56, [0, -1], 0); K.text([-1.1, -0.875], [1.1, -0.875], y1 + 0.1, y1 + 0.33, [0, -1], 18); }
  // ---- the beam with the board
  K.block('plaster', -9.35, 9.35, -0.5, 0.5, 4.45, 5.8, { col: CREAM, sides: 'lrfbtu' }); for (const y of [4.42, 5.74]) K.block('plaster', -9.42, 9.42, -0.56, 0.56, y, y + 0.09, { col: LIGHT, sides: 'lrfbtu' });
  for (const s of [-1, 1]) { K.block('plain', -4.7, 4.7, Math.min(s * 0.5, s * 0.6), Math.max(s * 0.5, s * 0.6), 4.55, 5.72, { col: GREEN, sides: 'lrfbtu' }); K.text([-4.1, s * 0.615], [4.1, s * 0.615], 4.52, 5.5, [0, s], 0); K.text([-2, s * 0.615], [2, s * 0.615], 5.36, 5.68, [0, s], 1); }
  // ---- the roof like a pair of wings: thick in the middle, thin at the raised tips; posts between beam and roof; emblem; little flags
  const top = (a) => 8.15 + 0.75 * (Math.abs(a) / 11.6) ** 1.4, low = (a) => (Math.abs(a) < 1.7 ? 6.75 : 6.95 + 1.3 * ((Math.abs(a) - 1.7) / 9.9) ** 0.8), A = [-11.6, -9, -6.4, -4, -1.71, -1.7, 0, 1.7, 1.71, 4, 6.4, 9, 11.6], c = lin(LIGHT), cu = lin('#cfae7f'), m = K.m('plaster');
  for (let i = 0; i + 1 < A.length; i++) { const p = A[i], q = A[i + 1]; for (const s of [-1, 1]) { const N = K.dir(0, s); m.quad(K.X(p, s * 1.7, low(p)), K.X(q, s * 1.7, low(q)), K.X(q, s * 1.7, top(q)), K.X(p, s * 1.7, top(p)), [p / 4, low(p) / 4, q / 4, top(q) / 4], c, [N[0], 0, N[1]]); } m.quad(K.X(p, -1.7, top(p)), K.X(q, -1.7, top(q)), K.X(q, 1.7, top(q)), K.X(p, 1.7, top(p)), [p / 4, 0, q / 4, 0.85], c, [0, 1, 0]); m.quad(K.X(p, -1.7, low(p)), K.X(q, -1.7, low(q)), K.X(q, 1.7, low(q)), K.X(p, 1.7, low(p)), [p / 4, 0, q / 4, 0.85], cu, [0, -1, 0]); }
  for (const s of [-1, 1]) { const N = K.dir(s, 0); m.quad(K.X(s * 11.6, -1.7, low(11.6)), K.X(s * 11.6, 1.7, low(11.6)), K.X(s * 11.6, 1.7, top(11.6)), K.X(s * 11.6, -1.7, top(11.6)), [0, 0, 0.85, 0.2], c, [N[0], 0, N[1]]); for (const a of [7.7, 9.1]) K.block('plaster', s * a - 0.24, s * a + 0.24, -0.4, 0.4, 5.8, low(a) + 0.05, o(CREAM)); K.block('plain', -11.5, 11.5, s * 1.72 - 0.02, s * 1.72 + 0.02, 8.02, 8.1, { col: '#b98a4e', sides: 'fb' }); }
  K.block('plaster', -1.55, 1.55, -1.95, 1.95, 6.6, 8.45, { col: CREAM, sides: 'lrfbtu' }); for (const s of [-1, 1]) { const pm = K.m('plain'), N = K.dir(0, s), nn = [N[0], 0, N[1]], X = (a, y, e) => K.X(a, s * (1.96 + e), y), T = Math.PI * 2; for (const [r, e, col] of [[0.66, 0.01, '#d8a53a'], [0.56, 0.018, '#c4211b']]) pm.grid((t, q) => X(Math.cos(t * T) * r * q, 7.55 + Math.sin(t * T) * r * q, e), 20, 1, { face: nn, col: lin(col) }); for (let i = 0; i < 5; i++) { const p = (j, r) => { const a = Math.PI / 2 + j * Math.PI / 5; return X(Math.cos(a) * r, 7.55 + Math.sin(a) * r, 0.026); }; pm.tri(p(i * 2, 0.46), p(i * 2 + 1, 0.18), p(i * 2 - 1, 0.18), [0, 0], [1, 0], [0, 1], lin('#ffd84a'), nn); pm.tri(p(i * 2 + 1, 0.18), p(i * 2 - 1, 0.18), X(0, 7.55, 0.026), [0, 0], [1, 0], [0, 1], lin('#ffd84a'), nn); } }
  K.near(() => { for (let i = 0; i <= 10; i++) { const a = -10.5 + i * 2.1, y = top(a), q = ['#e8c02a', '#4fae57', '#3f7fd0', '#e0663a', '#8a4fb0'][i % 5], H = i === 5 ? 1.9 : 1.2; K.box(a - 0.016, a + 0.016, -0.016, 0.016, y, y + H, '#d9dcde'); K.box(a + 0.02, a + (i === 5 ? 0.95 : 0.6), -0.008, 0.008, y + H - (i === 5 ? 0.62 : 0.4), y + H - 0.02, i === 5 ? '#d8231c' : q); if (i === 5) K.box(a + 0.38, a + 0.56, -0.013, 0.013, y + H - 0.41, y + H - 0.23, '#ffd21f'); } });
  // ---- accordion gates (shut), barriers, stop boards, the soldier on guard
  for (const s of [-1, 1]) { accordion(K, s < 0 ? -7.2 : 1.55, s < 0 ? -1.55 : 7.2, 0.3); K.block('plain', s * 7 - 0.14, s * 7 + 0.14, -1.7, -1.42, 0, 1.05, { col: '#e8622a', solid: 1 }); for (let i = 0; i < 9; i++) K.block('plain', s * (1.7 + i * 0.58), s * (1.7 + (i + 1) * 0.58), -1.6, -1.52, 0.92, 1, { col: i % 2 ? '#f4f4f0' : RED, sides: 'lrfbtu' }); K.wall(Math.min(s * 1.6, s * 7), Math.max(s * 1.6, s * 7), -1.62, -1.5, 0, 1.6); }
  staff(K, -2.3, -1.15, -2.3, -8, 0.03, { id: 'linhgac-bp', girl: false, shirt: 0x4c6b3c, pants: 0x47633a, cap: 0x3c5a30, say: 'Đây là đơn vị quân đội, mời bạn ngắm cổng từ bên ngoài nhé!' });
  // ---- guard house with a hipped roof beside the gate (right), the big picture board (left)
  K.block('plaster', 12.6, 16.8, 1.6, 5.4, 0, 3, { col: '#edd9a6', sides: 'lrfb' }); K.block('plaster', 12.5, 16.9, 1.5, 5.5, 0, 0.5, { col: '#c9a765', sides: 'lrfbt' }); K.roof(12.6, 16.8, 1.6, 5.4, 3, 1.5, { ov: 0.6, hip: 1, col: '#e0c27c' }); K.block('plain', 13.4, 14.6, 1.56, 1.6, 1.1, 2.3, { col: '#3d4f58', sides: 'f' }); K.block('plain', 15.3, 16.2, 1.56, 1.6, 0.1, 2.2, { col: '#6b4a34', sides: 'f' }); K.wall(12.5, 16.9, 1.5, 5.5, 0, 3);
  { const Q = K.sub(-11.35, -4.4, 0, 1), w = Q.p(0, 1), z = K.p(-10.35, -4.4), B = Math.hypot(w[0] - z[0], w[1] - z[1]) < 0.2 ? Q : K.sub(-11.35, -4.4, 0, 1, true), W = 4.1, m2 = B.ctx.plain, N = B.dir(0, 1), nn = [N[0], 0, N[1]], X = (a, y, e = 0) => B.X(a, 0.1 + e, y), y0 = 1.15, y1 = 4.35;      // b = 0 … towards the open ground in front of the gate
    B.block('plain', -W - 0.08, W + 0.08, -0.06, 0.06, y0 - 0.08, y1 + 0.08, { col: '#c9ced0', sides: 'lrfbtu' }); for (const a of [-3.4, -1.1, 1.1, 3.4]) B.block('plain', a - 0.06, a + 0.06, -0.05, 0.05, 0, y0, { col: '#e8eaea', solid: 1 }); B.wall(-W, W, -0.1, 0.1, 0, 4);
    const fill = (a0, a1, b0, b1, col, e) => m2.quad(X(a0, b0, e), X(a1, b0, e), X(a1, b1, e), X(a0, b1, e), null, lin(col), nn), tri = (p, q, r, col, e) => m2.tri(X(...p, e), X(...q, e), X(...r, e), [0, 0], [1, 0], [0, 1], lin(col), nn);
    fill(-W, W, y0, y1, '#dceef2', 0); fill(-W, W, y0, y0 + 0.75, '#3f8f4a', 0.004); for (const [a, w2, h, col] of [[-2.9, 1.8, 1.5, '#6fae6a'], [-0.9, 2.2, 1.9, '#5a9c60'], [1.6, 2, 1.45, '#79b673'], [3.2, 1.3, 1.1, '#5f9f63']]) tri([Math.max(-W, a - w2), y0 + 0.7], [Math.min(W, a + w2), y0 + 0.7], [a, y0 + 0.7 + h], col, 0.006); fill(-0.05, 0.05, y0 + 0.7, y0 + 2.2, '#d9dcde', 0.012); fill(0.05, 0.75, y0 + 1.75, y0 + 2.2, '#d8231c', 0.012); fill(0.3, 0.48, y0 + 1.9, y0 + 2.06, '#ffd21f', 0.016);
    B.text([-3.9, 0.125], [3.9, 0.125], y1 - 0.98, y1 - 0.02, [0, 1], 16); B.text([-2.6, 0.125], [2.6, 0.125], y0 + 0.05, y0 + 0.68, [0, 1], 17); }
  for (const [a, b] of [[-9.4, -5], [9.6, -4.2]]) K.glow(a, b, 6.2, { halo: 0, pool: 0.6 }); K.glow(0, -1.4, 6.4, { halo: 0.6, pool: 0.9 });
}
