// The main building of the hospital from outside: podium of four storeys with window bands and brown fields, dark glass bay over a deep porch, the canopy of the
// emergency entrance, the tower with its white blocks and dark glass strips behind, roofs. Frame H of plan.js: a along the front, b into the building.
import { H, HY, HTOWER, HCOURTS, HWING, HROOMS } from './plan.js';
import { lin } from '../townkit.js';
import { WHITE, SOFT, BROWN, FRAME, STONE, INNER, range, rect, side, pane, win, bands, bays, parapet, cross, plate, board, cooler } from './hosp-kit.js';

/** Height of the ceiling of a storey; the main door and the door of the emergency room: from … to (a). */
export const CEIL = (s) => HY[s] + (s ? 3 : 3.5), DOOR = [41.4, 44.6], CCDOOR = [12.7, 15.3], BAY = [35, 51];
const TOP = HY[4], PAR = TOP + 1.15, A = H.A, B = H.B;
const cuts = (s, a0, a1) => [...new Set(HROOMS.filter(r => r[1] === s && r[4] === 'f').flatMap(r => [r[2], r[3]]))].filter(a => a > a0 + 0.6 && a < a1 - 0.6);
/** Do the windows at a (front wall) belong to a wash room? They get frosted glass. */
const milk = (s, a) => HROOMS.some(r => r[1] === s && r[5] === 'wc' && a > r[2] && a < r[3]);
const upper = (L, a0, open, step = 2.87) => [1, 2, 3].map(s => ({ lo: HY[s] + 0.85, hi: HY[s] + 2.65, bays: bays(L, step, open ? cuts(s, a0, a0 + L) : [], a0), open, milk: open ? (a) => milk(s, a0 + a) : null }));

export function shell(K) {
  front(K); glassBay(K); porch(K); emergency(K); ends(K); back(K); roof(K); tower(K);
  // what you bump into: the front with its two entrances, both ends, everything behind the front wing
  for (const [a, b] of [[0, CCDOOR[0]], [CCDOOR[1], DOOR[0]], [DOOR[1], A]]) K.wall(a, b, 0, 0.3, -0.2, PAR); for (const [a, b] of [CCDOOR, DOOR]) K.wall(a, b, 0, 0.3, 3.2, PAR);
  K.wall(0, 0.3, 0, HWING, -0.2, PAR); K.wall(A - 0.3, A, 0, HWING, -0.2, PAR); K.wall(0, A, 23.7, B, -0.2, TOP + 8); K.floor([[0, 0], [A, 0], [A, B], [0, B]], TOP);
}

function front(K) {
  for (const [a0, a1] of [[0, BAY[0]], [BAY[1], A]]) bands(K.sub(a0, 0, 1, 0), a1 - a0, 5, PAR, upper(a1 - a0, a0, true), { inner: true, top: 1 });
  for (const [a0, a1] of [[0, 12.2], [15.8, 33], [53, A]]) { const L = a1 - a0, G = K.sub(a0, 0, 1, 0); bands(G, L, 0, 5, [{ lo: 1.35, hi: 3.55, bays: bays(L, 2.87, cuts(0, a0, a1), a0), open: true, milk: (x) => milk(0, a0 + x) }], { inner: true, hy: 0.6 }); G.block('stone', 0, L, -0.07, 0, 0, 0.435, { col: STONE, sides: 'ftlr' }); }
  for (const [a0, a1, y] of [[12.2, 15.8, 3.2], [33, 53, 3.95]]) { K.block('plaster', a0, a1, 0, 0.3, y, 5, { col: WHITE, sides: 'fub' }); K.sheet(K.m('room'), [a0, 0.31], [a1, 0.31], y, 5, [0, 1], null, INNER); }
  // glass at the two corners runs on between the storeys
  for (const [a0, a1] of [[0.28, 2.6], [A - 2.6, A - 0.28]]) for (const [y0, y1] of [[3.66, HY[1] + 0.74], ...[1, 2].map(s => [HY[s] + 2.75, HY[s + 1] + 0.74]), [HY[3] + 2.75, TOP + 0.5]]) win(K, a0, a1, y0, y1, { b: -0.05, d: 0.04, va: [(a0 + a1) / 2] });
  K.near(() => { for (const a of [33.4, 52.6]) K.lathe('plain', a, -0.12, 5.75, [[0.06, 0], [0.06, 11.2]], { col: '#d9d9d2', n: 6 }); });      // down pipes beside the bay
}

/** The dark glass bay over the porch with the gilt name of the house. */
function glassBay(K) {
  const [a0, a1] = BAY, n = 10, w = (a1 - a0) / n, F = -0.55;
  for (const s of [1, 2, 3]) {
    const lo = HY[s] + 0.42, hi = CEIL(s), next = s < 3 ? HY[s + 1] + 0.42 : 16.95; K.sheet(K.m('glass'), [a0, F], [a1, F], lo, hi, [0, -1], null, '#7f9ba6');
    for (let i = 0; i < n; i++) pane(K, a0 + i * w, a0 + (i + 1) * w, F, hi, next, 0.8); for (const y of [lo, HY[s] + 1.5, hi]) K.block('plain', a0, a1, F - 0.05, F + 0.05, y - 0.035, y + 0.035, { col: FRAME, sides: 'ftub' });
    K.block('room', a0 + 0.06, a1 - 0.06, F + 0.06, 0.32, HY[s], lo, { col: '#cfd2cc', sides: 'bt' }); K.sheet(K.m('room'), [a0, F + 0.07], [a1, F + 0.07], hi, hi + 0.25, [0, 1], null, INNER);
  }
  for (let i = 0; i < n; i++) pane(K, a0 + i * w, a0 + (i + 1) * w, F, 5.6, HY[1] + 0.42, 0.7);
  for (let i = 0; i <= n; i++) K.block('plain', a0 + i * w - 0.045, a0 + i * w + 0.045, F - 0.2, F + 0.06, 5.6, 16.95, { col: '#c3c9ca', sides: 'lrfb' });
  for (const a of [a0, a1]) K.block('plaster', a - 0.16, a + 0.16, F - 0.24, 0.3, 5.6, 16.95, { col: WHITE, sides: 'lrfb' }); for (const a of [36, 50]) K.block('room', a - 0.08, a + 0.08, F + 0.1, 0.3, HY[3] + 0.4, CEIL(3), { col: INNER, sides: 'lrf' });
  K.block('plaster', a0 - 0.5, a1 + 0.5, F - 0.4, 0.3, 16.95, 19.5, { col: WHITE, topCol: SOFT, sides: 'lrfbtu' }); K.block('plain', a0 + 0.1, a1 - 0.1, F - 0.45, F - 0.4, 17.3, 19.15, { col: '#22303a', sides: 'flrtu' });
  plate(K, 'gilt', [36, F - 0.5], [47.6, F - 0.5], 18.22, [0, -1], 1.6); cross(K, [49.3, F - 0.45], [1, 0], 0, 18.22, 0.56, [0, -1]);
  K.near(() => { for (const y of [17.25, 19.2]) K.block('plain', a0 + 0.02, a1 - 0.02, F - 0.5, F - 0.4, y - 0.04, y + 0.04, { col: '#c9a24a', sides: 'ftu' }); }); for (const a of [38, 43, 48]) K.glow(a, -1.6, 18.4, { halo: 0.7, pool: 0 });
}

/** Slope for beds: T = kit whose second axis runs uphill; w wide (from 0), L long, up to h. Rails on both sides. */
function slope(T, w, L, h) {
  const m = T.m('stone'), c = lin('#b3afa4'), N = T.dir(0, -1); T.ramp(0, w, 0, L, 0, h); m.quad(T.X(0, 0, 0.02), T.X(w, 0, 0.02), T.X(w, L, h), T.X(0, L, h), [0, 0, w, L], c, [N[0] * h / L, 1, N[1] * h / L]);
  for (const [u, s] of [[0, -1], [w, 1]]) { const D = T.dir(s, 0); m.tri(T.X(u, 0, 0), T.X(u, L, 0), T.X(u, L, h), [0, 0], [L, 0], [L, h], lin('#a19c91'), [D[0], 0, D[1]]); T.wall(u - 0.05, u + 0.05, 0, L, -0.2, h + 1.1); T.sweep('plain', [[u, 0, 0.92], [u, L, h + 0.92]], 0.05, 0.05, { col: '#c4c9cb' }); T.sweep('plain', [[u, 0, 0.5], [u, L, h + 0.5]], 0.035, 0.035, { col: '#c4c9cb' }); for (let i = 0; i <= 3; i++) { const v = 0.04 + (L - 0.08) * i / 3; T.block('plain', u - 0.022, u + 0.022, v - 0.022, v + 0.022, h * v / L, h * v / L + 0.93, { col: '#c4c9cb', sides: 'lrfb' }); } }
}
const column = (K, a, b, y0, y1, r = 0.36) => { K.lathe('plaster', a, b, y0, [[r * 1.3, 0], [r * 1.3, 0.22], [r, 0.3], [r, y1 - y0 - 0.32], [r * 1.35, y1 - y0]], { col: WHITE, n: 14 }); K.wall(a - r * 0.85, a + r * 0.85, b - r * 0.85, b + r * 0.85, y0 - 0.2, y1); };

function porch(K) {
  const F = HY[0], top = 4.75; K.block('stone', 33.5, 52.5, -6.6, 0, 0, F, { col: '#a9a499', topCol: '#cfccc2', sides: 'lrft', floor: 1 }); K.floor([[33.5, -0.4], [52.5, -0.4], [52.5, 0.6], [33.5, 0.6]], F);
  for (const [i, b] of [[0, -7.3], [1, -6.95]]) K.block('stone', 33.5, 52.5, b, -6.6, i * 0.15, (i + 1) * 0.15, { col: i ? '#bdb8ac' : '#b1aca0', sides: 'lrft', floor: 1 });
  K.near(() => { for (let a = 34.5; a < 52; a += 1.2) K.flat(a, a + 0.015, -6.55, -0.02, F + 0.011, '#aaa79d'); for (let b = -5.6; b < 0; b += 1.2) K.flat(33.6, 52.4, b, b + 0.015, F + 0.011, '#aaa79d'); K.flat(33.6, 52.4, -6.5, -6.4, F + 0.012, '#e0b92e'); K.flat(41.2, 44.8, -1.7, -0.3, F + 0.014, '#5b6a62'); for (const y of [0.15, 0.3]) K.flat(33.6, 52.4, y < 0.2 ? -7.28 : -6.93, y < 0.2 ? -7.23 : -6.88, y + 0.011, '#e0b92e'); });
  slope(K.turn(28, -4, 3), 2.4, 5.5, F); slope(K.turn(58, -6.4, 1), 2.4, 5.5, F);
  for (const a of [34.6, 40.2, 45.8, 51.4]) { column(K, a, -5.9, F, top); column(K, a, -17.4, 0, top, 0.42); }
  // the roof: white slab with a brown band, metal soffit with lamps
  K.block('plaster', 31.8, 54.2, -18.4, 0, top, 5.65, { col: WHITE, sides: 'lrfb' }); K.ground('cement', rect(31.8, 54.2, -18.4, 0), 5.6, '#a9b3ac'); K.block('plain', 31.72, 54.28, -18.48, 0, top + 0.28, top + 0.5, { col: BROWN, sides: 'lrf' }); K.block('plaster', 31.7, 54.3, -18.5, 0, 5.6, 5.75, { col: SOFT, sides: 'lrftu' }); K.flat(31.8, 54.2, -18.4, 0, top, '#e4e5e0', -1, K.m('room'));
  for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) K.flat(33.8 + i * 3.64, 34.2 + i * 3.64, -16.9 + j * 3.7, -16.5 + j * 3.7, top - 0.014, '#fff6e0', -1, K.m('lamp')); for (const [a, b] of [[37.4, -11.6], [43, -11.6], [48.6, -11.6], [43, -3]]) K.glow(a, b, 4.6, { halo: 0.8 });
  K.near(() => { for (let b = -17.6; b < 0; b += 1.1) K.flat(31.9, 54.1, b, b + 0.03, top - 0.012, '#c3c6c1', -1, K.m('room')); }); cross(K, [43, -18.5], [1, 0], 0, 5.2, 0.36, [0, -1]);
  // glass front of the hall with the sliding doors open
  const y1 = 3.95; for (const [a, b] of [[33.2, 39.8], [46.2, 52.8]]) win(K, a, b, F, y1, { b: 0.08, va: [1, 2, 3].map(i => a + (b - a) * i / 4), hy: [F + 0.5, 3], open: true, w: 0.07 }); win(K, 39.8, 46.2, 3, y1, { b: 0.08, va: [41.4, 44.6], open: true, w: 0.08 });
  for (const [a, b, s] of [[39.8, DOOR[0], 1], [DOOR[1], 46.2, -1]]) { win(K, a, b, F, 3, { b: 0.08, open: true, w: 0.07 }); const o = s > 0 ? -0.04 : 0.04; win(K, a + o + 0.02, b + o - 0.02, F + 0.02, 2.9, { b: 0.2, d: 0.05, open: true, w: 0.07, col: '#8e989c' }); K.block('plain', s > 0 ? b - 0.32 : a + 0.26, s > 0 ? b - 0.26 : a + 0.32, 0.02, 0.32, F + 0.85, F + 1.45, { col: '#d9dddd' }); K.sheet(K.m('room'), [a, 0.05], [b, 0.05], F + 1.12, F + 1.22, [0, -1], null, '#1c8f72'); }
  K.block('plain', 39.8, 46.2, 0.05, 0.36, 2.92, 3.14, { col: '#b5bcbe', sides: 'fbu' }); K.block('plain', 42.85, 43.15, 0, 0.05, 2.96, 3.08, { col: '#20282c', sides: 'flru' }); K.block('stone', 33, 53, 0, 0.3, 0.3, F + 0.004, { col: '#9b978d', sides: 't' });
}

/** Emergency entrance: red-edged canopy on two posts, asphalt bay for the ambulance, slope to the wide door. */
function emergency(K) {
  const F = HY[0], [d0, d1] = CCDOOR, y = 3.5; K.block('stone', 11, 17, -1.2, 0, 0, F, { col: '#a9a499', topCol: '#cfccc2', sides: 'lrft', floor: 1 }); K.floor([[d0, -0.5], [d1, -0.5], [d1, 0.6], [d0, 0.6]], F); slope(K.sub(12.4, -4.8, 1, 0), 3.2, 3.6, F);
  K.block('plaster', 9, 21.4, -8.1, 0, y, y + 0.55, { col: WHITE, sides: 'lrfb' }); K.flat(9, 21.4, -8.1, 0, y + 0.45, '#b7bdb8'); K.block('plain', 8.94, 21.46, -8.16, 0, y + 0.1, y + 0.42, { col: '#c4231c', sides: 'lrf' }); K.flat(9, 21.4, -8.1, 0, y, '#e6e7e2', -1, K.m('room')); for (const [a, b] of [[9.4, -2.4], [21, -7.6]]) column(K, a, b, 0, y, 0.22);      // the way for cars to the west side stays free
  for (const a of [11.5, 15.2, 18.9]) for (const b of [-6, -2.4]) K.flat(a - 0.6, a + 0.6, b - 0.15, b + 0.15, y - 0.014, '#fff8e8', -1, K.m('lamp')); K.glow(15.2, -4, 3.3, { halo: 0.8 }); board(K, 'cc', [12.6, -7.9], [17.8, -7.9], y + 0.62, y + 1.8, [0, -1], { t: 0.16, frame: '#f3f3f0' }); for (const a of [13.4, 17]) K.box(a - 0.04, a + 0.04, -7.75, -7.0, y + 0.5, y + 1.2, '#9aa0a2'); cross(K, [11.5, -8.0], [1, 0], 0, y + 1.2, 0.42, [0, -1]);
  // door: two glass leaves pushed aside, red band over it
  K.block('plaster', 12.2, d0, 0, 0.3, 0, 3.2, { col: WHITE, sides: 'lrfb' }); K.block('plaster', d1, 15.8, 0, 0.3, 0, 3.2, { col: WHITE, sides: 'lrfb' }); K.block('plain', d0 - 0.06, d1 + 0.06, -0.05, 0.02, 2.95, 3.2, { col: '#c4231c', sides: 'flru' }); K.block('plain', d0, d1, 0.05, 0.25, 2.92, 3.2, { col: '#b5bcbe', sides: 'fbu' }); K.block('stone', d0, d1, 0, 0.3, 0.3, F + 0.004, { col: '#9b978d', sides: 't' });
  for (const [a, b] of [[d0 - 1.05, d0 - 0.02], [d1 + 0.02, d1 + 1.05]]) win(K, a, b, F + 0.01, 2.92, { b: 0.33, d: 0.05, open: true, w: 0.07, col: '#8e989c' });
}

function ends(K) {
  for (const [a, o] of [[0, -1], [A, 1]]) {
    const [G] = side(K, [a, 0], [a, HWING], [o, 0]), rows = [0, 1, 2, 3].map(s => ({ lo: s ? HY[s] + 0.85 : 1.35, hi: s ? HY[s] + 2.65 : 3.55, bays: [0, 2.87, 6.4, 10], open: true, milk: () => milk(s, a ? A - 1 : 1) })); bands(G, 10, 0, PAR, rows, { inner: true, top: 1 });
    // end of the corridors: one tall strip of glass, dark where the floors are
    const C = G.sub(10, 0, 1, 0), hole = rect(0.35, 3.25, 0.95, 16.2), S = G.sub(13.6, 0, 1, 0), big = rect(1.6, 8.6, 1.25, 16.2);
    for (const [W, L, h] of [[C, 3.6, hole], [S, 10.4, big]]) { W.panel('plaster', [0, 0], [L, 0], [0, -1], rect(0, L, 0, PAR), { holes: [h], t: 0.3, col: WHITE }); W.panel('room', [0, 0.31], [L, 0.31], [0, 1], rect(0, L, 0.3, TOP), { holes: [h], t: 0, col: INNER, both: false, rim: false }); }
    for (const s of [0, 1, 2, 3]) { const lo = HY[s] + 0.5, hi = CEIL(s) - 0.02; win(C, 0.35, 3.25, lo, hi, { va: [1.3, 2.3], hy: [HY[s] + 1.3], open: true }); if (s < 3) win(C, 0.35, 3.25, hi, HY[s + 1] + 0.5, { va: [1.3, 2.3] }); } win(C, 0.35, 3.25, CEIL(3) - 0.02, 16.2, { va: [1.3, 2.3] });
    win(S, 1.6, 8.6, 1.25, 16.2, { va: [1, 2, 3, 4].map(i => 1.6 + i * 1.4), hy: range(9).map(i => 1.25 + (i + 1) * 1.495), open: true, w: 0.07 });
    K.block('stone', a - 0.07, a + 0.07, 0, B, 0, 0.45, { col: STONE, sides: 'lrt' });
    for (const [g, h] of [[C, 3.6], [S, 10.4]]) for (const y of [0.92, 16.2]) g.block('plaster', 0.2, h - 0.2, -0.12, 0, y - 0.05, y + 0.06, { col: SOFT, sides: 'ftulr' });
  }
}

function back(K) {
  const rows = (L) => [{ lo: 1.35, hi: 3.4, bays: bays(L, 4.3) }, ...upper(L, 0, false, 4.3)], o = { mull: 1.4, pier: 0.7 };
  for (const [P, Q, n] of [[[0, HWING], [0, B], [-1, 0]], [[A, HWING], [A, B], [1, 0]], [[0, B], [A, B], [0, 1]]]) { const [G, L] = side(K, P, Q, n); bands(G, L, 0, PAR, rows(L), { ...o, top: 1 }); for (let i = 0; i < 7; i++) cooler(G, 3 + i * (L - 6) / 6 + (i % 2), HY[1 + i % 3] + 0.05); }
  for (const [a0, a1, b0, b1] of HCOURTS) {      // courts: seen from above only
    for (const [P, Q, n] of [[[a0, b0], [a1, b0], [0, 1]], [[a0, b1], [a1, b1], [0, -1]], [[a0, b0], [a0, b1], [1, 0]], [[a1, b0], [a1, b1], [-1, 0]]]) { const [G, L] = side(K, P, Q, n); G.block('plaster', 0, L, 0, 0.1, HY[1], TOP + 0.9, { col: SOFT, sides: 'f' }); for (const s of [1, 2, 3]) for (let i = 0; i < 4; i++) pane(G, L * i / 4 + 0.4, L * (i + 1) / 4 - 0.4, -0.04, HY[s] + 0.85, HY[s] + 2.65); }
    K.ground('cement', rect(a0, a1, b0, b1), HY[1], '#8d948e'); parapet(K, [[a0, b0], [a1, b0], [a1, b1], [a0, b1], [a0, b0]], TOP, TOP + 0.9);
  }
}

function roof(K) {
  const t = HTOWER, hole = ([a, b, c, d]) => rect(a, b, c, d); K.ground('cement', rect(0.1, A - 0.1, 0.1, B - 0.1), TOP, '#93ab9f', [...HCOURTS.map(hole), hole([...t.a, ...t.b])]);
  for (const [P, Q] of [[[0, 0], [BAY[0] - 0.5, 0]], [[BAY[1] + 0.5, 0], [A, 0]], [[A, 0], [A, B]], [[A, B], [0, B]], [[0, B], [0, 0]]]) { const L = Math.hypot(Q[0] - P[0], Q[1] - P[1]), G = K.sub(...P, (Q[0] - P[0]) / L, (Q[1] - P[1]) / L); G.block('plaster', -0.1, L + 0.1, -0.1, 0.4, PAR, PAR + 0.1, { col: '#c9c6ba', sides: 'fblrtu' }); }
  // head of the lifts and stairs, water tanks, cooling machines, solar panels in rows
  const box = (a0, a1, b0, b1, h, col = WHITE) => { K.block('plaster', a0, a1, b0, b1, TOP, TOP + h, { col, sides: 'lrfb' }); K.block('plaster', a0 - 0.25, a1 + 0.25, b0 - 0.25, b1 + 0.25, TOP + h, TOP + h + 0.2, { col: SOFT, topCol: '#a9b3ac', sides: 'lrfbtu' }); }; box(37.6, 48.4, 15, 24.4, 3.2); box(0.6, 8, 14, 23.6, 2.7); box(78, 85.4, 14, 23.6, 2.7); box(60, 70, 14, 24, 2.4, '#c59a82'); for (const a of [39.4, 42, 44.6]) pane(K, a, a + 1.6, 14.96, TOP + 1.2, TOP + 2.4);
  for (const [a, b] of [[14, 18], [17.4, 18], [20.8, 18]]) K.lathe('plain', a, b, TOP, [[1.3, 0.5], [1.35, 0.6], [1.35, 2.5], [0.3, 2.95], [0, 2.95]], { col: '#c7cdd0', n: 14 });
  K.near(() => { for (let i = 0; i < 8; i++) { const a = 26 + (i % 4) * 2.3, b = 16 + (i >> 2) * 3; K.block('plain', a, a + 1.7, b, b + 1, TOP + 0.15, TOP + 1.55, { col: '#d4d7d3' }); } });
  const m = K.m('plain'), N = K.dir(0, 1), M = K.dir(0, -1); for (const b of [66, 68.6, 71.2]) for (let a = 5; a < 80; a += 5) { m.quad(K.X(a, b + 1.7, TOP + 0.35), K.X(a + 4.7, b + 1.7, TOP + 0.35), K.X(a + 4.7, b, TOP + 0.95), K.X(a, b, TOP + 0.95), null, lin('#223a5c'), [N[0], 2.4, N[1]]); m.quad(K.X(a, b, TOP), K.X(a + 4.7, b, TOP), K.X(a + 4.7, b, TOP + 0.95), K.X(a, b, TOP + 0.95), null, lin('#8e979b'), [M[0], 0, M[1]]); }
}

function tower(K) {
  const { a: [a0, a1], b: [b0, b1], storeys, th } = HTOWER, n = storeys - 4, Y = TOP + n * th, ys = range(n).map(i => TOP + i * th), P = 0.7;
  const face = (G, segs) => { for (const [x0, x1, kind, up = 0] of segs) {
    const w = x1 - x0; if (kind === 'W') { const top = Y + 0.95 + up, g = G.sub(x0, -P, 1, 0); bands(g, w, TOP, top, ys.map(y => ({ lo: y + 0.95, hi: y + 2.8, bays: bays(w, 4.4) })), { pier: 0.6, mull: 1.7, hy: 0, ledge: 0, top: 1, ends: 0.55 }); G.block('plaster', x0, x1, -P + 0.01, 1.2, TOP, top, { col: WHITE, sides: 'lrb' }); G.block('plaster', x0 - 0.1, x1 + 0.1, -P - 0.1, 1.3, top, top + 0.14, { col: SOFT, sides: 'lrfbtu' }); for (const x of [x0 + 0.2, x1 - 0.2]) G.block('plaster', x - 0.2, x + 0.2, -P - 0.45, -P, TOP, top, { col: WHITE, sides: 'lrft' }); }
    else { for (const y of ys) win(G, x0, x1, y, y + th, { b: 0.05, va: range(Math.round(w / 1.5) - 1).map(i => x0 + w * (i + 1) / Math.round(w / 1.5)), hy: [y + 0.9], w: 0.09, col: '#7d898e' }); G.block('plaster', x0, x1, 0, 0.6, Y, Y + 0.7, { col: WHITE, sides: 'ftb' }); }
  } };
  const long = [[0, 13, 'W'], [13, 17, 'D'], [17, 30.5, 'W', 1.5], [30.5, 39.5, 'D'], [39.5, 53, 'W', 1.5], [53, 57, 'D'], [57, 70, 'W']], short = [[0, 6, 'W'], [6, 12, 'D'], [12, 18, 'W']];
  face(side(K, [a0, b0], [a1, b0], [0, -1])[0], long); face(side(K, [a0, b1], [a1, b1], [0, 1])[0], long); face(side(K, [a0, b0], [a0, b1], [-1, 0])[0], short); face(side(K, [a1, b0], [a1, b1], [1, 0])[0], short);
  K.ground('cement', rect(a0 + 0.1, a1 - 0.1, b0 + 0.1, b1 - 0.1), Y + 0.05, '#93ab9f'); K.block('plaster', 36, 50, 50, 60, Y, Y + 4.2, { col: WHITE, sides: 'lrfb' }); K.block('plaster', 35.6, 50.4, 49.6, 60.4, Y + 4.2, Y + 4.45, { col: SOFT, sides: 'lrfbtu' }); for (const a of [37.4, 41.2, 45]) pane(K, a, a + 3, 49.96, Y + 1.4, Y + 3); for (const a of [38, 48]) K.lathe('plain', a, 55, Y + 4.4, [[0.05, 0], [0.03, 5]], { col: '#b9bdbf', n: 5 });
}
