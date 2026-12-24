// Inside the sports hall on the cultural square (vanhoa.js): four badminton courts, two and two, and a stand of five rows along each side wall. There is no picture of the inside; it is
// made as the user asked for it. Frame of the hall: a = to the right, b = into the house, (0, 0) = left corner of the front. Courts after the rules: 13.40 × 6.10 m, net 1.55 m at the posts.
import { circle } from './kit.js';
import { stage, seat, act } from '../nt/stage.js';

/** Words for the inside; vanhoa.js puts them behind its own (at = number of the first one). */
export const HALLWORDS = [['NHÀ THI ĐẤU THỂ THAO SƠN TÂY', '#1c4f9c', '#ffffff'], ['KHÁN ĐÀI A', '#b3261e', '#ffe45c'], ['KHÁN ĐÀI B', '#1f5fb0', '#ffffff'], ['LỐI RA', '#0e7c4a', '#ffffff'], ['SÂN 1', '#14532d', '#ffffff'], ['SÂN 2', '#14532d', '#ffffff'], ['SÂN 3', '#14532d', '#ffffff'], ['SÂN 4', '#14532d', '#ffffff'], ['KHỎE ĐỂ HỌC TẬP · VUI ĐỂ THI ĐẤU', '#b3261e', '#ffe45c']];

const A0 = 0.3, A1 = 28.1, B0 = 2.2, B1 = 40.8, M = 14.2, CE = 9.5, TOPD = 3.25, HALFD = 1.15;      // inner faces of the walls, middle, ceiling, doorways: height of their top, half their width
const ROWS = 5, RISE = 0.4, DEEP = 0.86, S0 = 6, S1 = 39.6, AISLES = [11.6, 22.8, 34], AW = 0.65;      // stands: rows, their ends, aisles and half their width
const rect = (a, b, c, d) => [[a, c], [b, c], [b, d], [a, d]], sq = (s0, s1, y0, y1) => [[s0, y0], [s1, y0], [s1, y1], [s0, y1]], range = (n) => Array.from({ length: n }, (_, i) => i);
const COURTS = [[M - 4.2, 13.3], [M + 4.2, 13.3], [M - 4.2, 29.7], [M + 4.2, 29.7]];

/** Holes for the doors in a wall that starts at a0: c3 = the middles of the three doorways, FY = the floor. */
export const doorHoles = (c3, a0, FY) => c3.map(c => sq(c - a0 - HALFD, c - a0 + HALFD, FY, TOPD));

export function hall(R, c3, FY, at) {
  // walls, floor and ceiling belong to the house itself, so that nobody looks through it from afar
  const wallCol = '#e9e6da', cuts = [A0, ...c3.flatMap(c => [c - HALFD, c + HALFD]), A1], room = R.m('room');
  R.flat(A0, A1, B0, B1, FY, '#b98a5a', 1, room); R.floor(rect(A0, A1, B0 - 0.32, B1), FY); R.flat(A0, A1, B0, B1, CE, '#dfe3e4', -1, room);
  R.panel('room', [A0, B0], [A1, B0], [0, 1], sq(0, A1 - A0, FY, CE), { holes: doorHoles(c3, A0, FY), t: 0.01, col: wallCol, both: false, rim: false });
  R.sheet(room, [A0, B1], [A1, B1], FY, CE, [0, -1], null, wallCol); for (const [a, n] of [[A0, 1], [A1, -1]]) R.sheet(room, [a, B0], [a, B1], FY, CE, [n, 0], null, wallCol);
  for (let i = 0; i < cuts.length; i += 2) R.wall(cuts[i], cuts[i + 1], 1.9, B0, 0, CE); for (const c of c3) { R.wall(c - HALFD, c + HALFD, 1.9, B0, TOPD, CE); R.bar(c - HALFD, c + HALFD, 1.95, B0 - 0.05, FY - 0.3, TOPD); }      // on foot only
  R.wall(0, 7.2, 0, 0.35, 0, 10); R.wall(21.2, 28.4, 0, 0.35, 0, 10); R.noRide(rect(0, 28.4, 0, 41.1));
  for (const c of c3) {      // white frame round each door
    for (const s of [-1, 1]) R.block('plain', c + s * HALFD - 0.07, c + s * HALFD + 0.07, 1.84, B0 + 0.04, FY, TOPD, { col: '#eef0ec', sides: 'lrfb' });
    R.block('plain', c - HALFD - 0.07, c + HALFD + 0.07, 1.84, B0 + 0.04, TOPD - 0.05, TOPD + 0.1, { col: '#eef0ec', sides: 'lrfbtu' });
  }
  stage(R, [A0, A1, B0, B1, FY, CE], (K) => { doors(K, c3, FY); COURTS.forEach(([a, b], i) => court(K, a, b, FY, i, at)); for (const s of [-1, 1]) stand(K, s, FY, at + (s < 0 ? 1 : 2)); if (K.draw) dress(K, c3, FY, at); }, { r: 45, up: 3 });
}
/** Two leaves of glass in each doorway, standing open. */
function doors(K, c3, FY) {
  for (const c of c3) for (const s of [-1, 1]) {
    const a = c + s * (HALFD - 0.05); K.wall(a - 0.03, a + 0.03, B0, B0 + 1.05, FY, TOPD); if (!K.draw) continue; K.sheet(K.m('glass'), [a, B0 + 0.05], [a, B0 + 1.1], FY + 0.05, TOPD - 0.08, [-s, 0], null, '#d3e3e8');
    for (const b of [B0 + 0.06, B0 + 1.08]) K.block('room', a - 0.03, a + 0.03, b - 0.035, b + 0.035, FY + 0.02, TOPD - 0.08, { col: '#e6e8e4' });
    for (const y of [FY + 0.02, FY + 1.05, TOPD - 0.15]) K.block('room', a - 0.028, a + 0.028, B0 + 0.06, B0 + 1.08, y, y + 0.07, { col: '#e6e8e4' });
  }
}
/** One court: green mat, white lines, posts, net, the umpire's chair on the side of the stand. */
function court(K, a, b, FY, i, at) {
  const out = a < M ? -1 : 1, W = 3.05, H = 6.7, ca = a + out * 4, y1 = FY + 1.45; K.wall(a - W - 0.04, a + W + 0.04, b - 0.05, b + 0.05, FY, FY + 1.6); K.wall(ca - 0.36, ca + 0.36, b - 0.36, b + 0.36, FY, FY + 2.1);
  if (!K.draw) { const [x, z] = K.p(a, b), [p, q] = K.p(a, b + 1), c = { i, x, z, bx: p - x, bz: q - z, y: FY }; for (const s of [-1, 1]) act(K, a, b + s * 2.4, FY, 'Chơi cầu lông – sân ' + (i + 1), (ctx) => ctx.badminton.open(c)); return; }      // (../badminton.js; the length of the court runs along b)
  const R = K.m('room'), box = (a0, a1, b0, b1, y0, y, col, sides = 'lrfbt') => K.block('room', a0, a1, b0, b1, y0, y, { col, sides });
  box(a - 4.05, a + 4.05, b - 7.85, b + 7.85, FY, FY + 0.015, '#2d7d50'); K.flat(a - W, a + W, b - H, b + H, FY + 0.022, '#25905a', 1, R);
  const line = (a0, a1, b0, b1) => K.flat(a + a0, a + a1, b + b0, b + b1, FY + 0.032, '#ffffff', 1, R), t = 0.05;      // (5 cm instead of 4: thinner ones break up at a distance)
  for (const s of [-1, 1]) {
    const L = (x) => [Math.min(s * x, s * (x - t)), Math.max(s * x, s * (x - t))]; line(...L(W), -H, H); line(...L(2.59), -H, H); for (const y of [H, 5.94, 1.98 + t]) line(-W, W, ...L(y)); line(-t / 2, t / 2, Math.min(s * 1.98, s * H), Math.max(s * 1.98, s * H));
    K.lathe('room', a + s * W, b, FY, [[0.17, 0], [0.17, 0.05], [0.03, 0.07], [0.026, 1.55], [0, 1.56]], { col: '#e9eef2', n: 10 });
  }
  box(a - W, a + W, b - 0.012, b + 0.012, FY + 1.48, FY + 1.55, '#ffffff', 'lrfbtu'); for (let j = 1; j <= 9; j++) box(a - W, a + W, b - 0.003, b + 0.003, FY + 1.48 - j * 0.078, FY + 1.486 - j * 0.078, '#4b3a30', 'fb');
  for (let j = 0; j <= 60; j++) { const u = a - W + j * W / 30; box(u - 0.003, u + 0.003, b - 0.003, b + 0.003, FY + 0.78, FY + 1.48, '#4b3a30', 'fb'); }
  // chair: four legs, steps, seat with a back; it looks at the net
  const T = K.turn(ca, b, out < 0 ? 1 : 3), P = (x, y, k) => [x * (0.34 - 0.1 * k), y * (0.34 - 0.1 * k), FY + 1.42 * k], pole = { col: '#f2f4f4', n: 6, size: () => 1 };
  for (const x of [-1, 1]) for (const y of [-1, 1]) T.tube('room', [P(x, y, 0), P(x, y, 1)], 0.022, pole); for (const k of [0.2, 0.4, 0.6, 0.8]) T.sweep('room', [P(-1, -1, k), P(1, -1, k)], 0.05, 0.03, { col: '#f2f4f4' });
  T.block('room', -0.27, 0.27, -0.24, 0.24, y1 - 0.05, y1, { col: '#1f5fb0', sides: 'lrfbtu' }); T.block('room', -0.27, 0.27, 0.2, 0.24, y1 + 0.08, y1 + 0.5, { col: '#1f5fb0' });
  for (const [q, n] of [[-0.31, -1], [0.29, 1]]) { T.block('room', -0.5, 0.5, q, q + 0.02, FY + 0.7, FY + 0.95, { col: '#14532d', sides: 'lrfbtu' }); T.text([-0.98, n < 0 ? q - 0.01 : q + 0.03], [0.98, n < 0 ? q - 0.01 : q + 0.03], FY + 0.71, FY + 0.94, [0, n], at + 4 + i); }
}
/** The stand along a side wall (s = −1 left, 1 right): five rows of plastic seats, three aisles with half steps. */
function stand(K, s, FY, word) {
  const wall = s < 0 ? A0 : A1, front = wall - s * ROWS * DEEP, X = (d) => front + s * d, box = (d0, d1, b0, b1, y0, y1, col, sides = 'lrfbt') => K.block('room', X(d0), X(d1), b0, b1, y0, y1, { col, sides });      // d = metres from the front edge towards the wall
  const F = (d0, d1, b0, b1, y) => K.floor(rect(Math.min(X(d0), X(d1)), Math.max(X(d0), X(d1)), b0, b1), y), pal = s < 0 ? ['#c8322b', '#d9a51f'] : ['#2566b8', '#d9a51f'];
  for (let i = 0; i < ROWS; i++) {
    const d0 = i * DEEP, d1 = d0 + DEEP, y = FY + (i + 1) * RISE; box(d0, d1, S0, S1, y - RISE, y, '#c3c8ca'); F(d0, d1, S0, S1, y); if (i) K.wall(X(d0 + 0.02), X(d1), S0, S1, FY, y - 0.42);      // (whoever stands lower than one step bumps into it)
    if (K.draw) box(d0 - 0.006, d0 + 0.05, S0, S1, y - 0.05, y + 0.004, i ? '#f0f1ee' : '#1c4f9c');
    for (const c of AISLES) { if (K.draw) { box(d0 - 0.36, d0, c - AW, c + AW, y - RISE, y - RISE / 2, '#aab0b3'); box(d0 - 0.366, d0 - 0.31, c - AW, c + AW, y - RISE / 2 - 0.03, y - RISE / 2 + 0.005, '#f2c230'); } F(d0 - 0.36, d0, c - AW, c + AW, y - RISE / 2); }
    const blocks = [S0 + 0.15, ...AISLES.flatMap(c => [c - AW - 0.05, c + AW + 0.05]), S1 - 0.15];
    for (let j = 0; j < blocks.length; j += 2) {
      const n = Math.floor((blocks[j + 1] - blocks[j]) / 0.56), st = (blocks[j + 1] - blocks[j]) / n; for (let q = 0; q < n; q++) {
        const b = blocks[j] + (q + 0.5) * st, d = d0 + 0.6; if (q % 3 === 1) seat(K, X(d - 0.02), b, X(d - 3), b, y, 0.42, 'Ngồi khán đài'); if (!K.draw) continue; const col = pal[(i + (j >> 1)) % 4 === 3 ? 1 : 0];
        box(d - 0.2, d + 0.2, b - 0.22, b + 0.22, y + 0.36, y + 0.42, col, 'lrfbtu'); box(d + 0.16, d + 0.22, b - 0.22, b + 0.22, y + 0.42, y + 0.78, col, 'lrfbt'); box(d - 0.03, d + 0.05, b - 0.03, b + 0.03, y, y + 0.36, '#565c60', 'lrfb');
      }
    }
  }
  if (!K.draw) return; const e = wall - s * 0.03; K.text([e, 17.8], [e, 27.8], FY + 3.05, FY + 4.3, [-s, 0], word);
  for (const b of [S0, S1]) {      // rail at both ends
    K.sweep('room', [[X(0.05), b, FY + 1.3], [X(ROWS * DEEP - 0.1), b, FY + 1.3 + (ROWS - 1) * RISE]], 0.05, 0.05, { col: '#d9dde0' }); for (let i = 0; i < ROWS; i++) K.lathe('room', X(i * DEEP + 0.25), b, FY + (i + 1) * RISE, [[0.02, 0], [0.02, 0.98]], { col: '#d9dde0', n: 6 });
  }
}
/** Everything that is only looked at: windows, trusses, lamps, flag, boards. */
function dress(K, c3, FY, at) {
  const box = (a0, a1, b0, b1, y0, y1, col, sides = 'lrfbtu', mat = 'room') => K.block(mat, a0, a1, b0, b1, y0, y1, { col, sides }), pad = '#6f9cc0', H = HALFD + 0.1;
  for (const [a, s] of [[A0, 1], [A1, -1]]) {
    const e = (o) => a + s * o, st = (41.1 - 0.6 - 10.2) / 6;
    for (let i = 0; i < 6; i++) { const b = 10.2 + (i + 0.5) * st, w = st / 2 - 0.45; for (const [y0, y1] of [[6, 8.3], [8.7, 9.4]]) { box(e(0), e(0.05), b - w - 0.08, b + w + 0.08, y0 - 0.08, y1 + 0.08, '#f4f4ef'); for (let j = 0; j < 4; j++) box(e(0.05), e(0.06), b - w + j * w / 2 + 0.05, b - w + (j + 1) * w / 2 - 0.05, y0 + 0.04, y1 - 0.04, '#9fc3d6', s > 0 ? 'r' : 'l'); } }
    box(e(0), e(0.02), B0, B1, FY, FY + 1.1, pad, s > 0 ? 'rt' : 'lt');
  }
  for (const [p, q] of [[A0, c3[0] - H], [c3[0] + H, c3[1] - H], [c3[1] + H, c3[2] - H], [c3[2] + H, A1]]) box(p, q, B0, B0 + 0.02, FY, FY + 1.1, pad, 'bt'); box(A0, A1, B1 - 0.02, B1, FY, FY + 1.1, pad, 'ft');
  // steel trusses and long lamps between them
  for (let i = 0; i < 7; i++) {
    const b = 5.2 + i * 5.4, w = (A1 - A0) / 14; for (const y of [CE - 0.14, CE - 0.95]) box(A0, A1, b - 0.06, b + 0.06, y, y + 0.1, '#b9c1c5');
    for (let j = 0; j < 14; j++) { const lo = CE - 0.9, hi = CE - 0.14; K.sweep('room', [[A0 + j * w, b, j & 1 ? hi : lo], [A0 + (j + 1) * w, b, j & 1 ? lo : hi]], 0.05, 0.05, { col: '#b9c1c5', caps: false }); }
  }
  for (let i = 0; i < 6; i++) for (const a of [M - 8.6, M, M + 8.6]) { const b = 7.9 + i * 5.4; box(a - 0.16, a + 0.16, b - 1.5, b + 1.5, CE - 1, CE - 0.92, '#d5dadc'); box(a - 0.12, a + 0.12, b - 1.45, b + 1.45, CE - 1.02, CE - 1, '#fff7e2', 'lrfbu', 'lamp'); for (const q of [-1.2, 1.2]) box(a - 0.012, a + 0.012, b + q - 0.012, b + q + 0.012, CE - 0.92, CE, '#8a9296', 'lrfb'); }
  // the end wall: flag, name, scoreboards; over the doors: the way out
  const E = B1 - 0.03, f = [0, -1], shape = (mat, a, b, pts, col) => K.panel(mat, [a, b], [a + 1, b], f, pts, { t: 0.01, col, both: false, rim: false });
  box(M - 2.4, M + 2.4, E - 0.03, E, 5.6, 8.4, '#d0211c', 'lrftu'); shape('room', M, E - 0.045, range(10).map(i => { const w = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.38 : 1; return [Math.cos(w) * r, 7 + Math.sin(w) * r]; }), '#ffd91f');
  K.text([M - 5, E - 0.03], [M + 5, E - 0.03], 4.1, 5.35, f, at); K.text([M - 5, B0 + 0.04], [M + 5, B0 + 0.04], 5.2, 6.45, [0, 1], at + 8); for (const c of c3) K.text([c - 0.95, B0 + 0.05], [c + 0.95, B0 + 0.05], TOPD + 0.22, TOPD + 0.46, [0, 1], at + 3);
  for (const s of [-1, 1]) { const a = M + s * 8.6; box(a - 1.7, a + 1.7, E - 0.12, E, 4.1, 6.3, '#15191c', 'lrftu'); for (const q of [-1, 1]) digit(K, a + q * 0.8, E - 0.14, 5.2, q === s ? 2 : 1); for (const y of [5, 5.4]) shape('lamp', a, E - 0.135, circle(0, y, 0.05, 8), '#ff5a3c'); }
}
/** A lit figure of seven bars, 0.9 m high: 1 or 2. */
function digit(K, a, b, y, n) {
  const w = 0.24, h = 0.42, c = { col: '#ff5a3c', sides: 'f' }, V = (x, y0) => K.block('lamp', a + x - 0.04, a + x + 0.04, b, b + 0.01, y0 + 0.05, y0 + h - 0.05, c), L = (y0) => K.block('lamp', a - w + 0.03, a + w - 0.03, b, b + 0.01, y0 - 0.04, y0 + 0.04, c);
  if (n === 1) { V(w, y); V(w, y - h); return; } L(y + h); V(w, y); L(y); V(-w, y - h); L(y - h);
}
