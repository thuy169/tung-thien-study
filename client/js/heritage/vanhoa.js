// Trung tâm Văn hóa – Thể thao Sơn Tây (phố Phan Chu Trinh): the theatre with its portico of three tall arches, a house with three arches on the left,
// the sports hall on the right and the paved square before them. Footprints: OpenStreetMap; heights and openings: measured in street pictures.
// u: right, v: into the plot, (0, 0) = middle of the edge of the portico roof. Most walls are built in a frame of their own: a along the wall, b into the house.
import { C, arch, circle } from './kit.js';
import { TILE_M } from './art.js';
import { hash, lin } from '../townkit.js';
import { hall, doorHoles, HALLWORDS } from './nhathidau.js';

/** Words on boards: [text, background or null, colour]. The single letters stand in the fields of the pediment. */
export const WORDS = [['TRUNG TÂM VĂN HÓA THỂ THAO', null, '#6b6a66'], ['NHÀ THI ĐẤU THỂ THAO SƠN TÂY', null, '#8fa3b0'], ['', null, '#a8946a'], ...['S', 'Ơ', 'N', 'T', 'Â', 'Y'].map(t => [t, null, '#dfa777']), ...HALLWORDS];      // (2: free; the numbers of the others stay)

const CREAM = [1.5, 1.26, 0.9], CREAM2 = [1.42, 1.16, 0.76], TRIM = [1.32, 1.29, 1.2], WHITE = [1.42, 1.41, 1.36], SOFFIT = [1.9, 1.72, 1.36], SHADE = '#e0d2ab', GLASS = '#3b4644', RED = '#c3241c', GOLD = '#e8b63a', GRANITE = '#94433a', GRANITE2 = '#b26558', INNER = '#7c3a32', INNER2 = '#94503f', DOOR = '#46302a', SPANDREL = '#e9e7e0';
const rect = (a, b, c, d) => [[a, c], [b, c], [b, d], [a, d]], sq = (s0, s1, y0, y1) => [[s0, y0], [s1, y0], [s1, y1], [s0, y1]], lerp = (a, b, t) => a + (b - a) * t;
const FRONT = [0, -1];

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
/** The path moved to its right hand by o (inwards when o < 0), closed or open. */
function shift(path, o, closed = false) {
  const n = path.length, N = path.map((a, i) => { const b = path[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[1] - a[1]) / l, (a[0] - b[0]) / l]; });
  return path.map((p, i) => { const q = N[i ? i - 1 : closed ? n - 1 : 0], r = N[!closed && i === n - 1 ? i - 1 : i], s = o / (1 + q[0] * r[0] + q[1] * r[1]); return [p[0] + (q[0] + r[0]) * s, p[1] + (q[1] + r[1]) * s]; });
}
/** Plain moulded cornice from y0 to y1 that sticks out by p. */
const cornice = (y0, y1, p) => { const h = y1 - y0; return [[0, y0], [p * 0.2, y0], [p * 0.24, y0 + h * 0.22], [p * 0.5, y0 + h * 0.4], [p * 0.85, y0 + h * 0.5], [p * 0.85, y0 + h * 0.62], [p, y0 + h * 0.66], [p, y1], [-0.25, y1 + 0.03]]; };
/** The wall from P to Q as a frame of its own: a along it, b into the house (its outside is on the right hand of the way). */
const along = (K, P, Q) => { const L = Math.hypot(Q[0] - P[0], Q[1] - P[1]), k = K.sub(...P, (Q[0] - P[0]) / L, (Q[1] - P[1]) / L); k.L = L; return k; };
/** Flat strip in the plane b of a wall between two points [a, y]: glazing bars, stripes. */
function strip(k, [a0, y0], [a1, y1], w, b, col, mat = 'plain') { const l = Math.hypot(a1 - a0, y1 - y0) || 1, x = -(y1 - y0) / l * w / 2, y = (a1 - a0) / l * w / 2, d = k.dir(0, -1); k.m(mat).quad(k.X(a0 + x, b, y0 + y), k.X(a0 - x, b, y0 - y), k.X(a1 - x, b, y1 - y), k.X(a1 + x, b, y1 + y), null, lin(col), [d[0], 0, d[1]]); }
/** Smooth underside of a flight between two edges a0, a1 (heights y0, y1), from b0 to b1. */
const soffit = (k, a0, y0, a1, y1, b0, b1, col) => k.m('plaster').quad(k.X(a0, b0, y0), k.X(a1, b0, y1), k.X(a1, b1, y1), k.X(a0, b1, y0), [0, 0, 0.7, 0.4], lin(col), [0, -1, 0]);
/** Flat shape in the plane b of a wall. */
const shape = (k, pts, b, col, mat = 'plain') => k.panel(mat, [0, b], [1, b], FRONT, pts, { t: 0.01, col, both: false, rim: false });
/** Moulded ring round an arched opening: middle c, half width r, foot y0, springing line ys; w wide, p in front of the plane b. */
function archRing(k, c, r, y0, ys, w, p, { col = WHITE, seg = 16, b = 0, mat = 'plaster' } = {}) {
  const out = arch(c - r - w, c + r + w, y0, ys, 'round', seg), hole = arch(c - r, c + r, y0, ys, 'round', seg);
  k.panel(mat, [0, b - p], [1, b - p], FRONT, [...out.slice(1), out[0], hole[0], ...hole.slice(1).reverse()], { t: p, col, both: false });
}
/** Flat pilaster with a foot and a head. */
function pilaster(k, a, w, y0, y1, p = 0.16, col = WHITE) {
  k.block('plaster', a - w / 2, a + w / 2, -p, 0.02, y0, y1, { col, sides: 'lrf' });
  for (const [y, h] of [[y0, 0.28], [y1 - 0.22, 0.22]]) k.block('plaster', a - w / 2 - 0.06, a + w / 2 + 0.06, -p - 0.06, 0.02, y, y + h, { col, sides: 'lrftu' });
}
/** Glass with bars, b behind the wall: cols × rows panes. */
function glazing(k, a0, a1, y0, y1, b, { cols = 3, rows = 6, col = GLASS, bar = '#a9aeaa', w = 0.05, frame = 0.1, fcol = WHITE } = {}) {
  k.sheet(k.m('plain'), [a0, b], [a1, b], y0, y1, FRONT, null, col);
  for (let i = 1; i < cols; i++) strip(k, [lerp(a0, a1, i / cols), y0], [lerp(a0, a1, i / cols), y1], w, b - 0.03, bar); for (let j = 1; j < rows; j++) strip(k, [a0, lerp(y0, y1, j / rows)], [a1, lerp(y0, y1, j / rows)], w, b - 0.035, bar);
  if (frame) { for (const a of [a0 + frame / 2, a1 - frame / 2]) strip(k, [a, y0], [a, y1], frame, b - 0.05, fcol); for (const y of [y0 + frame / 2, y1 - frame / 2]) strip(k, [a0, y], [a1, y], frame, b - 0.055, fcol); }
}
/** The same for an opening closed by a round arch, with a fan of bars in the head. */
function fan(k, c, r, y0, ys, b, { col = GLASS, bar = WHITE, w = 0.07, rays = 6, cols = 4, rows = 2 } = {}) {
  shape(k, arch(c - r, c + r, y0, ys, 'round', 16), b, col); strip(k, [c - r, ys], [c + r, ys], w * 1.6, b - 0.05, bar);
  for (let i = 1; i < rays; i++) { const a = Math.PI * i / rays; strip(k, [c + Math.cos(a) * r * 0.3, ys + Math.sin(a) * r * 0.3], [c + Math.cos(a) * r, ys + Math.sin(a) * r], w, b - 0.03, bar); }
  for (const q of [0.3, 0.66]) for (let i = 0; i < 8; i++) { const a = Math.PI * i / 8, e = Math.PI * (i + 1) / 8; strip(k, [c + Math.cos(a) * r * q, ys + Math.sin(a) * r * q], [c + Math.cos(e) * r * q, ys + Math.sin(e) * r * q], w, b - 0.04, bar); }
  if (ys - y0 > 0.2) { for (let i = 1; i < cols; i++) strip(k, [c - r + 2 * r * i / cols, y0], [c - r + 2 * r * i / cols, ys], w, b - 0.03, bar); for (let j = 1; j < rows; j++) strip(k, [c - r, lerp(y0, ys, j / rows)], [c + r, lerp(y0, ys, j / rows)], w, b - 0.035, bar); }
}
/** Small window in a wall without a hole: raised frame, dark panes, sill. */
function pane(k, a0, a1, y0, y1, { cols = 2, rows = 1, col = GLASS, frame = TRIM, sill = true, b = 0 } = {}) {
  k.block('plaster', a0 - 0.12, a1 + 0.12, b - 0.09, b, y0 - 0.12, y1 + 0.12, { col: frame, sides: 'lrftu' }); glazing(k, a0, a1, y0, y1, b - 0.1, { cols, rows, col, bar: frame, w: 0.06, frame: 0 }); if (sill) k.block('plaster', a0 - 0.2, a1 + 0.2, b - 0.2, b, y0 - 0.22, y0 - 0.12, { col: frame, sides: 'lrftu' });
}
/** Closed double door of dark wood with a pale frame. */
function door(k, c, w, y0, y1, b, { col = DOOR, frame = TRIM } = {}) {
  k.block('plaster', c - w / 2 - 0.12, c + w / 2 + 0.12, b - 0.08, b, y0, y1 + 0.12, { col: frame, sides: 'lrft' }); k.block('wood', c - w / 2, c + w / 2, b - 0.1, b, y0, y1, { col, sides: 'f' });
  strip(k, [c, y0], [c, y1], 0.03, b - 0.11, '#1d1310'); for (const s of [-1, 1]) for (const [p, q] of [[0.08, 0.42], [0.5, 0.92]]) k.sheet(k.m('wood'), [c + s * w * 0.07, b - 0.112], [c + s * w * 0.43, b - 0.112], lerp(y0, y1, p), lerp(y0, y1, q), FRONT, [0, 0, 0.4, 1], '#5d4138');
}
const starPts = (a, y, r) => Array.from({ length: 10 }, (_, i) => { const w = Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.382 : r; return [a + Math.cos(w) * q, y + Math.sin(w) * q]; });
/** Red cloth hanging on a wall: a yellow star, or two golden stripes. */
function banner(k, a0, a1, y0, y1, star, seed) {
  const m = k.m('plain'), d = k.dir(0, -1), c = lin(RED), wave = (s, t) => -0.07 - 0.035 * Math.sin(s * 9 + seed * 2 + t * 5) * (1 - t * 0.6);
  m.grid((s, t) => k.X(lerp(a0, a1, s), wave(s, t), lerp(y0, y1, t)), 7, 6, { col: (s, t) => c.map(x => x * (0.84 + 0.2 * t + 0.06 * Math.sin(s * 9 + seed * 2 + t * 5))), face: [d[0], 0, d[1]] });
  const w = a1 - a0, mid = (a0 + a1) / 2; if (star) { shape(k, starPts(mid, y1 - w * 0.62, w * 0.34), -0.13, GOLD); for (let i = 0; i < 2; i++) strip(k, [a0 + w * 0.2, y0 + 0.9 + i * 0.3], [a1 - w * 0.2, y0 + 0.9 + i * 0.3], 0.1, -0.13, GOLD); } else for (const s of [0.1, 0.9]) strip(k, [lerp(a0, a1, s), y0 + 0.25], [lerp(a0, a1, s), y1 - 0.25], 0.09, -0.13, GOLD);
  for (const y of [y0, y1]) k.block('plain', a0 - 0.04, a1 + 0.04, -0.13, -0.01, y - 0.05, y + 0.05, { col: '#d9d6cc', sides: 'lrftu' });
}
/** Baluster parapet along a path with square posts, standing at the height y. */
function parapet(K, path, y, { h = 0.85, every = 5, col = WHITE, post = 0.24, closed = false, big = 1.35 } = {}) {
  const n = path.length; for (let i = 0; i < (closed ? n : n - 1); i++) {
    const A = path[i], B = path[(i + 1) % n], k = along(K, A, B), m = Math.max(1, Math.round(k.L / every)); k.rail([0, 0], [k.L, 0], y, h, { col, postCol: col, posts: false, every: 1.7, mat: 'plaster', solid: 0, t: 0.24 });
    for (let j = i && !closed ? 1 : 0; j <= m; j++) { if (closed && j === m) break; const e = j % m ? post : post * big, a = k.L * j / m; k.block('plaster', a - e, a + e, -e, e, y - 0.02, y + h + 0.14, { col }); k.block('plaster', a - e - 0.07, a + e + 0.07, -e - 0.07, e + 0.07, y + h + 0.14, y + h + 0.26, { col, sides: 'lrfbtu' }); }
  }
}
/** A strip of words bent round a circle in the plane b: middle [ca, cy], from the angle w0 to w1 (from the top, clockwise), the strip lies between the radii r0 and r1. */
function bentText(k, id, ca, cy, r0, r1, w0, w1, b, n, seg = 26) {
  const [u0, v0, u1, v1] = k.S.textUV(id), m = k.S.text, d = k.dir(...n), c = lin('#ffffff'), e = 0.019; const P = (r, w) => k.X(ca + Math.sin(w) * r, b, cy + Math.cos(w) * r);
  for (let i = 0; i < seg; i++) { const s = i / seg, t = (i + 1) / seg, a = lerp(w0, w1, s), z = lerp(w0, w1, t), U = (q) => lerp(u0, u1, lerp(e, 1 - e, q)); m.quad(P(r0, a), P(r0, z), P(r1, z), P(r1, a), [U(s), v0, U(t), v1], c, [d[0], 0, d[1]]); }
}

export default function* build(K) {      // (step by step: Town.steps)
  K.info(18.6, -5.5, 1.3, 'Đọc về Trung tâm Văn hóa – Thể thao', 'Trung tâm Văn hóa – Thể thao Sơn Tây', 'vanhoa');
  for (const part of [square, portico, lobby, wings, upper, archHouse, sportsHall]) { part(K); yield; } K.near(() => furniture(K));
}

// ------------------------------------------------------------------ the theatre
const FL = 1.44, COLS = [-12.2, -4.08, 4.08, 12.2], BAYS = [-8.1, 0, 8.1], WALL = 2.2, HALF = 13.4;      // floor of the portico, columns, arches between them, plane of the wall behind the columns, its half length
const LOW = 12.75, ROOF1 = 13.1, TOP = 18.5;      // top of the walls of the wings, their terrace, upper cornice
/** Outline of the wings: from the right side of the portico round the back to its left side. */
const PLAN = [[HALF, 7.7], [28.2, 7.7], [34.3, 13.2], [34.1, 57], [-32.5, 58.6], [-33.8, 12.9], [-28.2, 7.7], [-HALF, 7.7]];

function portico(K) {
  // nine steps of dark red granite, wider at the bottom, going round both ends
  for (let i = 0; i < 9; i++) {
    const y = (i + 1) * 0.16, hw = 16.9 - i * 0.27, f = -3.1 + i * 0.4, o = { col: GRANITE, topCol: GRANITE2 }; K.block('stone', -hw, hw, f, i < 8 ? f + 0.41 : WALL, y - 0.16, y, { ...o, sides: 'lrft' }); K.floor(rect(-hw, hw, f, 7.7), y);
    for (const s of [-1, 1]) K.block('stone', s * hw, s * (i < 8 ? hw - 0.28 : HALF), i < 8 ? f + 0.41 : WALL, 7.7, y - 0.16, y, { ...o, sides: s > 0 ? 'rt' : 'lt' });
    K.near(() => { for (const u of [-12.7, -4.3, 4.3, 12.7]) K.block('stone', u - 0.42, u + 0.42, f - 0.006, f + 0.4, y - 0.155, y + 0.006, { col: '#3c4a41', sides: 'ft' }); });
  }
  // the wall behind the columns: three arches in sunken grey fields, three openings of the loggia
  const A = [-HALF, WALL], B = [HALF, WALL], s0 = HALF, holes = BAYS.flatMap(c => [sq(s0 + c - 2.8, s0 + c + 2.8, FL + 0.01, 11.3), sq(s0 + c - 2.65, s0 + c + 2.65, 12.2, 15.6)]), k = K.sub(...A, 1, 0);
  K.panel('plaster', A, B, FRONT, sq(0, 2 * HALF, FL, 15.9), { t: 0.45, col: CREAM2, holes, back: SHADE });
  for (const c of BAYS) {
    const a = s0 + c; k.panel('plaster', [a - 2.8, 0.14], [a + 2.8, 0.14], FRONT, [[0, FL], [0.5, FL], ...arch(0.5, 5.1, FL, 7.7, 'round', 20).slice(2).reverse(), [5.1, FL], [5.6, FL], [5.6, 11.3], [0, 11.3]], { t: 0.6, col: SPANDREL, back: SHADE, rimCol: WHITE });
    archRing(k, a, 2.3, FL, 7.7, 0.44, 0.1, { b: 0.14, seg: 20 }); archRing(k, a, 2.38, FL, 7.7, 0.16, 0.06, { b: 0.04, seg: 20 });
    // surround and balcony of the loggia, golden half sun in the middle of the rail
    k.block('plaster', a - 2.9, a + 2.9, -0.14, 0.02, 11.98, 12.2, { col: WHITE, sides: 'lrftu' }); for (const e of [-2.65, 2.65]) k.block('plaster', a + e - 0.12, a + e + 0.12, -0.05, 0, 12.2, 15.6, { col: WHITE, sides: 'lrf' }); k.block('plaster', a - 2.77, a + 2.77, -0.05, 0, 15.6, 15.75, { col: WHITE, sides: 'lrftu' });
    k.rail([a - 2.65, 0.16], [a - 0.7, 0.16], 12.2, 0.72, { col: WHITE, postCol: WHITE, posts: false, every: 1, mat: 'plaster', solid: 0, t: 0.2 }); k.rail([a + 0.7, 0.16], [a + 2.65, 0.16], 12.2, 0.72, { col: WHITE, postCol: WHITE, posts: false, every: 1, mat: 'plaster', solid: 0, t: 0.2 });
    k.block('plaster', a - 0.72, a + 0.72, 0.02, 0.3, 12.2, 13.02, { col: WHITE, sides: 'lrfbt' }); shape(k, Array.from({ length: 19 }, (_, i) => { const w = Math.PI * i / 18, r = i % 2 ? 0.44 : 0.31; return [a + Math.cos(w) * r, 12.38 + Math.sin(w) * r]; }), 0.005, '#dba65a');
  }
  // the loggia: floor, back wall with small windows, beams
  K.block('plaster', -HALF + 0.3, HALF - 0.3, WALL + 0.4, 6.6, 11.6, 12.2, { col: SHADE, topMat: 'cement', sides: 'tu' }); { const b = K.sub(-HALF, 6.6, 1, 0); b.sheet(b.m('plaster'), [0, 0], [2 * HALF, 0], 12.2, 15.7, FRONT, [0, 0, 6.8, 0.9], '#c4b186'); K.flat(-HALF, HALF, WALL + 0.4, 6.6, 15.72, '#9a917b', -1, K.m('plaster'), [0, 0, 7, 1]); for (const u of [-10.2, -6, -2.1, 2.1, 6, 10.2]) K.block('plaster', u - 0.15, u + 0.15, WALL + 0.4, 6.6, 15.3, 15.72, { col: '#b5aa8c', sides: 'lru' }); }
  for (const s of [-1, 1]) { const w = s < 0 ? along(K, [-HALF, 7.7], [-HALF, WALL]) : along(K, [HALF, WALL], [HALF, 7.7]); w.panel('plaster', [0, 0], [w.L, 0], FRONT, sq(0, w.L, FL, 15.9), { t: 0.3, col: CREAM, back: SHADE }); w.block('plaster', -0.05, w.L, -0.1, 0, 11.98, 12.2, { col: WHITE, sides: 'lrftu' }); }
  // piers, rusticated pedestals, the four columns
  for (const u of COLS) {
    const q = K.sub(u, 0, 1, 0); for (let i = 0; i < 4; i++) { const y = FL + 0.35 + i * 0.6; q.block('plaster', -1, 1, 0.48, WALL, y, y + 0.54, { col: CREAM, sides: 'lrftu' }); }
    q.block('plaster', -0.91, 0.91, 0.57, WALL, FL, 4.2, { col: [0.86, 0.68, 0.42], sides: 'lrf' }); q.block('plaster', -1.05, 1.05, 0.43, WALL, FL, FL + 0.32, { col: CREAM, sides: 'lrft' }); q.block('plaster', -1.08, 1.08, 0.4, WALL, 4.17, 4.37, { col: WHITE, sides: 'lrftu' });
    q.lathe('plaster', 0, 1.42, 4.37, [[0.86, 0], [0.86, 0.12], [0.76, 0.2], [0.79, 0.32], [0.68, 0.42], [0.63, 0.55], [0.64, 4], [0.565, 9.7], [0.63, 9.75], [0.63, 9.85], [0.56, 9.9], [0.56, 10.3], [0.62, 10.36], [0.7, 10.6], [0.7, 10.8]], { col: WHITE, n: 22 });
    q.block('plaster', -0.8, 0.8, 0.62, WALL, 15.15, 15.45, { col: WHITE, sides: 'lrftu' }); q.block('plaster', -0.84, 0.84, 0.7, WALL, 15.4, 15.75, { col: CREAM, sides: 'lrf' });
    K.wall(u - 1.05, u + 1.05, 0.42, WALL + 0.7, 0, 15); const g = Math.sign(u); if (Math.abs(u) > 10) K.wall(u + g * 0.9, g * HALF, 1.9, WALL + 0.5, 0, 12);
  }
  for (const u of COLS) K.wall(u - 1.74, u + 1.74, WALL, WALL + 0.72, 0, 12); for (const s of [-1, 1]) K.wall(s * HALF, s * (HALF - 0.3), WALL, 14.2, 0, 12);
  // entablature and the deep flat cornice
  const P = [[-13.1, 7.7], [-13.1, 0.72], [13.1, 0.72], [13.1, 7.7]]; band(K, 'plaster', P, [[-1.5, 15.7], [0, 15.7], [0, 16.05], [0.1, 16.07], [0.1, 16.22], [0.22, 16.26], [0.78, 16.72], [1.32, 17.3], [1.46, 17.34], [1.46, 17.8], [-3, 17.86]], { col: SOFFIT }); band(K, 'plaster', P, [[1.475, 17.33], [1.475, 17.82], [1.2, 17.84]], { col: TRIM });
  K.flat(-HALF, HALF, 0.9, 11, 17.84, '#b9b7ae', 1, K.m('cement'), [0, 0, 7, 2.5]); K.flat(-13.1, 13.1, 0.72, WALL + 0.1, 15.7, '#d9cda9', -1, K.m('plaster'), [0, 0, 7, 0.4]); K.floor(rect(-14.5, 14.5, -0.7, 11), 17.84);
  // the pediment: part of a circle with seven fields between ribs
  const cy = 11, R = 12.6, cut = 17.82, half = Math.sqrt(R * R - (cut - cy) ** 2), wm = Math.asin(half / R), p = K.sub(0, 2.6, 1, 0), on = (r, w) => [Math.sin(w) * r, cy + Math.cos(w) * r], seg = 28, bow = Array.from({ length: seg + 1 }, (_, i) => on(R, wm - 2 * wm * i / seg));
  p.panel('plaster', [0, 0], [1, 0], FRONT, bow, { t: 0.9, col: CREAM2 }); const rim = Array.from({ length: seg + 1 }, (_, i) => { const [a, y] = on(R - 0.12, -wm + 2 * wm * i / seg); return [a, 0.42, y]; }); p.sweep('plaster', rim, 1.15, 0.3, { col: WHITE });
  const ringBand = (r0, r1, w0, w1, b, col, t = 0.14, mat = 'plaster', n = 28) => { const pts = []; for (let i = 0; i <= n; i++) pts.push(on(r1, lerp(w1, w0, i / n))); for (let i = 0; i <= n; i++) pts.push(on(r0, lerp(w0, w1, i / n))); p.panel(mat, [0, b], [1, b], FRONT, pts.filter(q => q[1] > cut - 0.6), { t, col, both: false }); };
  ringBand(12.05, 12.55, -0.88, 0.88, -0.12, WHITE); { const w2 = Math.acos((cut - cy) / 9.6); ringBand(9.25, 9.65, -w2, w2, -0.12, WHITE); ringBand(8.8, 8.95, -w2 * 0.9, w2 * 0.9, -0.05, TRIM, 0.07); }
  for (let i = -4; i <= 4; i++) { const w = i * 0.19; ringBand(9.95, 11.85, w - 0.078, w + 0.078, -0.03, WHITE, 0.05, 'plaster', 4); if (i < 4) p.sweep('plaster', [on(9.6, w + 0.095), on(12.1, w + 0.095)].map(([a, y]) => [a, -0.05, y]), 0.2, 0.12, { col: CREAM, caps: false }); }
  fields(K, p, on);
}
/** Seven fields of the pediment, their middles 0.19 rad apart, with the letters and the five rings; the free-standing words above the rim. */
function fields(K, p, on) {
  const step = 0.19, d3 = K.dir(0, -1), n = [d3[0], 0, d3[1]];
  [3, 4, 5, null, 6, 7, 8].forEach((id, j) => {
    const w = (j - 3) * step, a = [Math.cos(w), -Math.sin(w)], up = [Math.sin(w), Math.cos(w)], [x, y] = on(10.9, w), X = (s, t, b) => p.X(x + a[0] * s + up[0] * t, b, y + a[1] * s + up[1] * t);
    if (id !== null) { const [u0, v0, u1, v1] = K.S.textUV(id), c = (u0 + u1) / 2, e = (u1 - u0) / 16; K.S.text.quad(X(-1.25, -1.25, -0.1), X(1.25, -1.25, -0.1), X(1.25, 1.25, -0.1), X(-1.25, 1.25, -0.1), [c - e, v0, c + e, v1], lin('#ffffff'), n); return; }
    for (const [q, h, col] of [[-0.52, 21.6, '#5f8fb8'], [0, 21.6, '#5d5d5a'], [0.52, 21.6, '#c56a5c'], [-0.26, 21.34, '#d9b45a'], [0.26, 21.34, '#6f9f72']]) p.panel('plain', [0, -0.09], [1, -0.09], FRONT, circle(q, h, 0.25, 14), { t: 0.02, col, both: false, rim: false, holes: [circle(q, h, 0.185, 14)] });
    shape(p, Array.from({ length: 19 }, (_, i) => { const z = Math.PI * i / 18, r = i % 2 ? 0.62 : 0.4; return [Math.cos(z) * r, 22 + Math.sin(z) * r]; }), -0.08, '#dfa777');
  });
  bentText(p, 0, 0, 11, 12.6, 14.5, -0.62, 0.62, 0.1, [0, -1]);
}

/** The entrance hall behind the arches: a broad red flight up to the doors, a gallery above them, a narrow stair to the gallery on each side. */
function lobby(K) {
  const h = HALF - 0.3, Y2 = 3.04, V2 = 10.6, V3 = 14, G = 7.7, CE = 11.3, IN = '#aba184', S = 11.5;
  K.ground('stone', rect(-h, h, WALL, 7.7), FL + 0.002, '#b9b4a8'); K.floor(rect(-h, h, WALL, V2), FL);
  for (let i = 0; i < 10; i++) { const y = FL + (i + 1) * 0.16, f = 7.6 + i * 0.3; K.block('stone', -S, S, f, i < 9 ? f + 0.31 : V3, y - 0.16, y, { col: INNER, topCol: i < 9 ? INNER2 : '#b4ad9f', sides: 'ft' }); K.floor(rect(-h, h, f, i < 9 ? f + 0.31 : V3), y); }
  for (const s of [-1, 1]) K.block('stone', s * S, s * h, V2, V3, FL, Y2, { col: INNER, topCol: '#b4ad9f', sides: 'ft' });
  // back wall, side walls, ceiling, gallery
  const b = K.sub(-h, V3, 1, 0), m = 'plaster'; b.sheet(b.m(m), [0, 0], [2 * h, 0], Y2, CE, FRONT, [0, 0, 6.6, 2], IN); b.block(m, 0, 2 * h, -0.05, 0, Y2, Y2 + 0.16, { col: '#6d3a30', sides: 'ft' }); K.wall(-h, h, V3, V3 + 0.3, 0, CE);
  for (const s of [-1, 1]) K.sheet(K.m(m), [s * h, WALL + 0.4], [s * h, V3], FL, CE, [-s, 0], [0, 0, 2.8, 2.4], '#a2977a');
  K.flat(-h, h, WALL + 0.4, V3, CE, '#7c7665', -1, K.m(m), [0, 0, 6.6, 2.8]); for (const v of [5.3, 8, 10.7]) K.block(m, -h, h, v - 0.16, v + 0.16, CE - 0.45, CE, { col: '#8a8370', sides: 'fbu' });
  K.block(m, -h, h, V2, V3, G - 1.25, G, { col: '#beb393', topMat: 'cement', sides: 'ftu' }); K.block(m, -h, h, V2 - 0.06, V2, G - 1.3, G - 1.18, { col: '#7a6a52', sides: 'ftu' }); K.floor(rect(-h, h, V2, V3), G);
  K.wall(-S, S, V2 - 0.02, V2 + 0.1, G - 1.2, G + 1.1); K.near(() => { K.block('plain', -S, S, V2 + 0.02, V2 + 0.08, G + 0.92, G + 0.98, { col: '#3b2d27', sides: 'lrfbtu' }); K.block('plain', -S, S, V2 + 0.03, V2 + 0.07, G + 0.1, G + 0.14, { col: '#3b2d27', sides: 'fbtu' }); for (let i = 0; i <= 58; i++) { const u = lerp(-S, S, i / 58); K.block('plain', u - 0.014, u + 0.014, V2 + 0.036, V2 + 0.064, G, G + 0.92, { col: '#3b2d27', sides: 'lrf' }); } });
  for (const u of [-8.1, 0, 8.1]) door(b, h + u + (u ? Math.sign(u) * -0.9 : 0), 2, Y2, Y2 + 2.6, 0); for (const u of [-4.2, 4.2]) door(b, h + u, 1.2, Y2, Y2 + 2.3, 0); for (const u of [-9.6, -5, 5, 9.6]) door(b, h + u, 1.5, G, G + 2.3, 0);
  // the two side stairs, 28 steps each
  for (const s of [-1, 1]) {
    const n = 28, r = (G - FL) / n, V0 = 3.9, d = (V2 - V0) / n; for (let i = 0; i < n; i++) { const v = V0 + i * d, y = FL + (i + 1) * r; K.block('stone', s * (S + 0.04), s * h, v, v + d + 0.02, y - r - 0.12, y, { col: INNER, topCol: INNER2, sides: s > 0 ? 'lftu' : 'rftu' }); K.floor(rect(...(s > 0 ? [S, h] : [-h, -S]), v, v + d + 0.01), y); if (i % 4 === 2) K.wall(s * (S - 0.06), s * (S + 0.04), v, Math.min(V2, v + d * 4), FL, y + 1.6); }
    K.sweep('plaster', [[s * S, V0, FL - 0.1], [s * S, V2, G - 0.32]], 0.12, 0.5, { col: IN }); K.sweep('plain', [[s * S, V0, FL + 1.1], [s * S, V2, G + 0.95]], 0.07, 0.07, { col: '#3b2d27' }); K.near(() => { for (let i = 0; i <= 14; i++) { const t = i / 14; K.block('plain', s * S - 0.02, s * S + 0.02, lerp(V0, V2, t) - 0.02, lerp(V0, V2, t) + 0.02, lerp(FL, G, t), lerp(FL + 1.12, G + 0.95, t), { col: '#3b2d27', sides: 'lrfb' }); } });
    K.wall(s * S, s * h, V2 - 0.1, V2, Y2 - 0.5, G - 0.5);      // nobody walks under the stair
    K.block('plaster', s * (S + 0.05), s * h, V2 - 0.12, V2 - 0.02, Y2, G - 1.2, { col: '#a2977a', sides: 'fb' });
  }
  K.near(() => { for (const u of BAYS) { K.lathe('plain', u, 5.8, CE - 1.5, [[0, 0], [0.26, 0.12], [0.3, 0.3], [0.2, 0.46], [0.06, 0.52], [0.02, 0.56], [0.02, 1.5]], { col: '#efe9d2', n: 12 }); K.glow(u, 5.8, CE - 1.2, { halo: 1.7 }); } for (const u of [-6.3, 6.3]) K.pot(u, 13, Y2, 1.1); });
}

/** The lower storey: banners and tall windows on the front, a big arched door in each cut-off corner, plain sides and back; a terrace with balusters on top. */
function wings(K) {
  const base = '#cfc3a2', E = PLAN.slice(0, -1).map((p, i) => along(K, p, PLAN[i + 1]));
  E.forEach((k, i) => {
    const L = k.L, w = (holes) => k.panel('plaster', [0, 0], [L, 0], FRONT, sq(0, L, 0, LOW), { t: 0.4, col: i === 3 ? CREAM2 : CREAM, holes, both: false }); k.wall(0, L, 0, 0.5, 0, LOW);
    if (i === 0 || i === 6) {
      const W = 2.68, w5 = W * 5, g0 = i ? 0.5 : L - 0.5 - w5, y0 = 1.65, y1 = 11, win = [1, 3].map(j => [g0 + j * W + 0.32, g0 + (j + 1) * W - 0.32]); w(win.map(([a, b]) => sq(a, b, y0, y1)));
      for (const [a, b] of win) { k.block('plaster', a - 0.26, a, -0.12, 0.05, y0 - 0.12, y1 + 0.12, { col: WHITE, sides: 'lrf' }); k.block('plaster', b, b + 0.26, -0.12, 0.05, y0 - 0.12, y1 + 0.12, { col: WHITE, sides: 'lrf' }); glazing(k, a, b, y0, y1, 0.24, { cols: 3, rows: 8, w: 0.05, bar: '#8f9692' }); for (const y of [0.42, 0.74]) { strip(k, [a, lerp(y0, y1, y)], [b, lerp(y0, y1, y)], 0.26, 0.17, '#dfe2dc'); } strip(k, [a + 0.1, lerp(y0, y1, 0.68)], [b - 0.1, lerp(y0, y1, 0.68)], 0.7, 0.215, '#8f9a92'); }
      k.block('plaster', g0 - 0.12, g0 + w5 + 0.12, -0.12, 0.02, y1, y1 + 0.2, { col: WHITE, sides: 'lrftu' }); k.block('plaster', g0 - 0.12, g0 + w5 + 0.12, -0.16, 0.02, y0 - 0.2, y0, { col: WHITE, sides: 'lrftu' }); for (const a of [g0 - 0.06, g0 + w5 + 0.06]) k.block('plaster', a - 0.07, a + 0.07, -0.12, 0.02, y0, y1, { col: WHITE, sides: 'lrf' });
      for (const j of [0, 2, 4]) banner(k, g0 + j * W + 0.1, g0 + (j + 1) * W - 0.1, y0 + 0.05, y1 - 0.05, j === 2 ? 1 : 0, i + j);
    } else if (i === 1 || i === 5) {
      const c = L / 2, r = 2.85, ys = 4.75; w([arch(c - r, c + r, 0.45, ys, 'round', 18)]); archRing(k, c, r, 0.45, ys, 0.3, 0.1, { seg: 18 }); fan(k, c, r, ys, ys, 0.28, { col: '#6d7568', bar: '#8e948c', w: 0.06, rays: 8 }); shape(k, sq(c - r, c + r, 0.45, ys), 0.28, '#a89c76'); shape(k, sq(c - r * 0.35, c + r * 0.45, 0.45, 3.9), 0.262, '#978b67'); strip(k, [c - r, ys], [c + r, ys], 0.16, 0.22, WHITE); for (const [q, h] of [[-0.94, ys], [0.94, ys], [0, ys]]) strip(k, [c + r * q, 0.45], [c + r * q, h], 0.1, 0.225, WHITE); for (const q of [-0.05, 0.05]) strip(k, [c + r * q, 1.2], [c + r * q, 2.7], 0.05, 0.215, '#4a4a45'); strip(k, [c - r, 0.53], [c + r, 0.53], 0.16, 0.22, WHITE);      // one big pane on each side, the pale hall behind it, dark handles
      for (let j = 0; j < 3; j++) { const e = 0.3 + (2 - j) * 0.32; k.block('stone', c - 2.95 - e * 0.6, c + 2.95 + e * 0.6, -e, 0.4, j * 0.15, (j + 1) * 0.15, { col: '#6d5650', topCol: '#87706a', sides: 'lrft' }); k.floor(rect(c - 2.95 - e * 0.6, c + 2.95 + e * 0.6, -e, 0), (j + 1) * 0.15); }
      // small relief of a lotus above the door
      for (let j = -3; j <= 3; j++) { const z = j * 0.4, q = 0.92 - Math.abs(j) * 0.06; k.blob('plaster', c + Math.sin(z) * q, -0.03, 9.35 + Math.cos(z) * q, [0.25 + 0.08 * Math.abs(Math.sin(z)), 0.56 - Math.abs(j) * 0.07, 0.09], { col: WHITE, n: 7, k: 4 }); } k.blob('plaster', c, -0.03, 9.2, [1.05, 0.22, 0.1], { col: WHITE, n: 8, k: 4 }); k.blob('plaster', c, -0.05, 9.75, [0.3, 0.42, 0.1], { col: WHITE, n: 8, k: 4 });
    } else {
      const n = 8, st = L / n, holes = []; for (let j = 0; j < n; j++) { const a = (j + 0.5) * st; if (i === 3) { pane(k, a - 0.8, a + 0.8, 2, 3.6); pane(k, a - 0.8, a + 0.8, 8, 9.6); continue; } holes.push(sq(a - 1, a + 1, 1.6, 11)); glazing(k, a - 1, a + 1, 1.6, 11, 0.24, { cols: 2, rows: 7, bar: '#c9cdc6' }); archless(k, a, 1, 1.6, 11); } w(holes);
      if (i === 3) { door(k, L * 0.25, 1.6, 0, 2.4, 0, {}); door(k, L * 0.75, 1.6, 0, 2.4, 0, {}); }
    }
  });
  const foot = [[0.12, 0], [0.12, 0.34], [0.05, 0.42], [0, 0.42]], d1 = 0.5 * E[1].L - 3.1;
  const pt = (i, a) => { const [p, q] = [PLAN[i], PLAN[i + 1]], t = a / E[i].L; return [lerp(p[0], q[0], t), lerp(p[1], q[1], t)]; }, d5 = 0.5 * E[5].L - 3.1;      // the foot of the wall stops at the corner doors
  band(K, 'plaster', [[16.9, 7.7], PLAN[1], pt(1, d1)], foot, { col: base }); band(K, 'plaster', [pt(1, E[1].L - d1), ...PLAN.slice(2, 6), pt(5, d5)], foot, { col: base }); band(K, 'plaster', [pt(5, E[5].L - d5), PLAN[6], [-16.9, 7.7]], foot, { col: base });
  band(K, 'plaster', PLAN, [[0, 12.45], [0.14, 12.47], [0.2, 12.7], [0.5, 12.76], [0.5, ROOF1 - 0.04], [-0.3, ROOF1 - 0.02]], { col: TRIM });
  K.ground('cement', PLAN, ROOF1, '#b6b0a0'); K.floor(PLAN, ROOF1); parapet(K, shift(PLAN, 0.18), ROOF1, { every: 5.2 });
}
/** White edges of a tall side window. */
function archless(k, a, r, y0, y1) { for (const s of [-1, 1]) k.block('plaster', a + s * r - 0.12, a + s * r + 0.12, -0.08, 0.02, y0 - 0.12, y1 + 0.12, { col: WHITE, sides: 'lrf' }); for (const y of [y0 - 0.2, y1]) k.block('plaster', a - r - 0.12, a + r + 0.12, -0.1, 0.02, y, y + 0.2, { col: WHITE, sides: 'lrftu' }); }

/** The set-back upper storey, its broad cornice, the ring of tiles, the grey metal roof over the hall and the two glass tents. */
function upper(K) {
  const O = [[-28.2, 7.7], ...PLAN.slice(1, 6)], In = shift(O, -3.1, true), n = In.length;
  In.forEach((p, i) => {
    const q = In[(i + 1) % n], k = along(K, p, q); k.sheet(k.m('plaster'), [0, 0], [k.L, 0], ROOF1, 17.4, FRONT, [0, 0, k.L / 4, 1.1], i === 3 ? CREAM2 : CREAM); k.wall(0, k.L, 0, 0.3, ROOF1, TOP);
    if (i === 0) for (const a of [2.55, 4.85, 12.2, k.L - 12.2, k.L - 4.85, k.L - 2.55]) pane(k, a - 0.95, a + 0.95, 14, 15.5, { cols: 2, col: '#4a5d6b' });
    else { const m = Math.max(1, Math.round(k.L / 5)); for (let j = 0; j < m; j++) { const a = k.L * (j + 0.5) / m; pane(k, a - 0.8, a + 0.8, 14, 15.5, { cols: 2, col: '#4a5d6b' }); } }
  });
  band(K, 'plaster', In, [[0, 16.6], [0.12, 16.6], [0.14, 16.75], [0.3, 16.85], [0.75, 17.12], [1.2, 17.42], [1.28, 17.46], [1.28, 17.56], [1.5, 17.58], [1.5, TOP], [-0.3, TOP + 0.04]], { col: SOFFIT, closed: true }); band(K, 'plaster', In, [[1.515, 17.57], [1.515, TOP + 0.01], [1.1, TOP + 0.03]], { col: TRIM, closed: true });
  const a = shift(In, 1.1, true), b = shift(In, -3.4, true), T = K.m('tiled'), c = lin(C.tile); a.forEach((p, i) => { const j = (i + 1) % n, L = Math.hypot(a[j][0] - p[0], a[j][1] - p[1]) / 1.2; T.quad(K.X(...p, TOP + 0.03), K.X(...a[j], TOP + 0.03), K.X(...b[j], TOP + 1.05), K.X(...b[i], TOP + 1.05), [0, 0, L, 3.8], c, [0, 1, 0]); });
  K.ground('cement', b, TOP + 1.04, '#a8a294'); K.floor(a, TOP + 0.5); band(K, 'plaster', shift(In, -3.4, true), [[0.16, TOP + 0.9], [0.16, TOP + 1.35], [-0.16, TOP + 1.35], [-0.16, TOP + 1]], { col: '#d8d0ba', closed: true });
  // grey metal roof over the hall
  const u0 = -14.5, u1 = 16.5, v0 = 17, v1 = 45, y = 20.7, m = K.m('plain'), g = lin('#8b8f93'); K.block('plaster', u0 + 0.4, u1 - 0.4, v0 + 0.4, v1 - 0.4, TOP + 1, y, { col: CREAM2, sides: 'lrfb' }); K.box(u0, u1, v0, v1, y - 0.25, y, '#777b7f', { under: 1 });
  const um = (u0 + u1) / 2; for (const [e, s] of [[u0, 0], [u1, 1]]) m.quad(K.X(e, v0, y), K.X(e, v1, y), K.X(um, v1, y + 1.3), K.X(um, v0, y + 1.3), null, g.map(x => x * (s ? 1 : 0.92)), [0, 1, 0]); for (const [v, s] of [[v0, -1], [v1, 1]]) { const d = K.dir(0, s); m.tri(K.X(u0, v, y), K.X(u1, v, y), K.X(um, v, y + 1.3), [0, 0], [1, 0], [0.5, 1], lin('#9a9da0'), [d[0], 0, d[1]]); }
  for (const s of [-1, 1]) {
    // glass tent on a square, one corner towards the street, broad white ribs
    const u = s * 24.6, v = 14.4, Y = TOP + 0.7, prof = [[3.05, 0], [2.7, 0.75], [2.15, 1.6], [1.4, 2.5], [0.7, 3.1], [0, 3.45]]; K.lathe('plaster', u, v, TOP - 0.1, [[3.15, 0], [3.15, 0.75], [3.3, 0.8], [2.8, 0.82]], { col: TRIM, n: 4, flat: true }); K.lathe('plain', u, v, Y, prof, { col: '#b3c6be', n: 4, flat: true });
    for (let i = 0; i < 4; i++) { const w = i * Math.PI / 2; K.sweep('plain', prof.map(([r, h]) => [u + Math.cos(w) * (r - 0.04), v + Math.sin(w) * (r - 0.04), Y + h - 0.03]), 0.32, 0.12, { col: '#f1f3ee', caps: false }); K.near(() => { for (const q of [-0.5, 0, 0.5]) { const f = w + Math.PI / 4; K.sweep('plain', prof.slice(0, -1).map(([r, h]) => { const e = r * Math.SQRT1_2; return [u + Math.cos(f) * e - Math.sin(f) * q * e, v + Math.sin(f) * e + Math.cos(f) * q * e, Y + h - 0.01]; }), 0.05, 0.04, { col: '#8fa39b', caps: false }); } }); } K.lathe('plain', u, v, Y + 3.35, [[0.14, 0], [0.05, 0.3], [0.03, 5.7], [0, 5.8]], { col: '#7d8385', n: 6 });
  }
}

// ------------------------------------------------------------------ left: the house with three arches (no name on it: the user says the old one was wrong)
function archHouse(K) {
  const F = K.sub(-58.3, 3.8, 0.988, 0.154), L = 20.1, D = 34.7, H = 14.6, BAND = 10.75, PL = 1.2, GF = 0.1, LY = 4.8, MY = 3.6, PB = 5.7, B = 7.7, m = L / 2, W = [1.5, 1.23, 0.84], bays = [4.8, m, 15.3], R = 1.68, pil = [0.95, 2.35, 7.45, 12.65, 17.75, 19.15], IN = '#d9c79b', TREAD = '#bdbab2', RISER = '#8b8983';      // PL: top of the plinth, GF: ground floor, MY, LY: middle and side landings, PB…B: strip along the back wall with the landings
  // front: three round arches down to the ground (the stair comes out of the middle one), three half-round windows above
  F.panel('plaster', [0, 0], [L, 0], FRONT, sq(0, L, 0, H), { t: 0.5, col: W, back: IN, holes: [...bays.map(c => arch(c - R, c + R, GF, 6.4, 'round', 16)), ...bays.map(c => arch(c - 1.75, c + 1.75, 11.2, 11.95, 'round', 16))] });
  for (const c of bays) {
    archRing(F, c, R, PL - 0.1, 6.4, 0.42, 0.1); archRing(F, c, 1.75, 11.2, 11.95, 0.4, 0.1); fan(F, c, 1.75, 11.2, 11.95, 0.3, { col: '#4a5257', bar: '#8b9396', w: 0.05, rays: 8, cols: 8, rows: 1 });
    for (const s of [-1, 1]) F.block('plaster', c + s * 1.89 - 0.28, c + s * 1.89 + 0.28, -0.17, 0.02, 6.2, 6.5, { col: WHITE, sides: 'lrftu' });
  }
  for (const a of pil) { pilaster(F, a, 0.5, PL - 0.05, BAND, 0.17); pilaster(F, a, 0.46, BAND + 0.4, H - 0.1, 0.15); }
  const S = F.turn(L, 0, 1), Z = F.turn(0, D, 3);      // the side towards the theatre (a runs into the plot), the far side
  const corner = [[-3.8, D], [-3.8, 19], [0, 19], [0, 0], [L, 0], [L, D]], plinth = [1.22, 1.06, 0.76], foot = [[0.16, 0], [0.16, PL - 0.12], [0.08, PL], [0, PL]];
  band(F, 'plaster', corner, cornice(BAND, BAND + 0.38, 0.42), { col: WHITE, closed: true }); band(F, 'plaster', corner, cornice(H - 0.25, H + 0.35, 0.6), { col: TRIM, closed: true });
  // piers with their plinths, side walls and the rest of the shell
  const piers = [[0, bays[0] - R], [bays[0] + R, bays[1] - R], [bays[1] + R, bays[2] - R], [bays[2] + R, L]]; for (const [a, b] of piers) { F.wall(a, b, 0, 0.5, 0, 12); F.block('plaster', a - (a ? 0 : 0.16), b, -0.16, 0.5, 0, PL, { col: plinth, sides: 'lrft' }); } F.wall(L - 3.12, L, 0, 0.5, 0, 12);
  F.wall(0, 0.45, 0, D, 0, 12); F.wall(-3.8, 0, 19, D, 0, 12); F.wall(-3.8, L, D - 0.4, D, 0, 12);
  Z.panel('plaster', [0, 0], [15.7, 0], FRONT, sq(0, 15.7, 0, H), { t: 0.3, col: W, both: false, rim: false }); Z.sub(0, -3.8, 1, 0).sheet(F.m('plaster'), [0, 0], [15.7, 0], 0, H, FRONT, [0, 0, 4, 4], W); Z.sheet(F.m('plaster'), [15.7, 0], [D, 0], 0, H, FRONT, [0, 0, 4.8, 3.9], W);
  F.sheet(F.m('plaster'), [-3.8, 19], [0, 19], 0, H, FRONT, [0, 0, 1, 4], W); { const E = F.turn(L, D, 2); E.sheet(E.m('plaster'), [0, 0], [L + 3.8, 0], 0, H, FRONT, [0, 0, 6, 4], CREAM2); for (let i = 0; i < 5; i++) for (const y of [1.8, 6.6, 11.8]) pane(E, 2.6 + i * 4.6, 4.2 + i * 4.6, y, y + 1.6); }
  for (const a of [18.5, 21.5, 25, 28.5, 32]) for (const y of [1.8, 6.6, 11.8]) pane(Z, a - 0.75, a + 0.75, y, y + 1.6); for (const a of [2.5, 6, 9.5, 13]) for (const y of [1.8, 6.6, 11.8]) pane(Z.sub(0, -3.8, 1, 0), a - 0.75, a + 0.75, y, y + 1.6);
  // side towards the theatre, one rhythm of 3.6 m: a tall open arch, an arch over a doorway, an arch over a window, then low arched windows under the outside stair
  const nar = [1.85, 5.45, 9.1], low = [12.7, 16.3, 19.9, 23.5, 27.1, 30.7], q = 0.82, [n1, n2, n3] = nar;
  S.panel('plaster', [0, 0], [D, 0], FRONT, sq(0, D, 0, H), { t: 0.45, col: W, back: IN, holes: [arch(n1 - q, n1 + q, GF, 7.15, 'round', 10), sq(n2 - q, n2 + q, GF, 4.05), arch(n2 - q, n2 + q, 5.5, 7.15, 'round', 10), sq(n3 - q, n3 + q, 1.25, 4.05), arch(n3 - q, n3 + q, 5.5, 7.15, 'round', 10), ...nar.map(a => arch(a - q, a + q, 11.2, 12.95, 'round', 10)), ...low.map(a => arch(a - 0.8, a + 0.8, 1.25, 2.45, 'round', 10))] });
  for (const a of nar) { archRing(S, a, q, a === n1 ? PL : 5.5, 7.15, 0.24, 0.08, { seg: 10 }); archRing(S, a, q, 11.2, 12.95, 0.2, 0.07, { seg: 10 }); fan(S, a, q, 11.2, 12.95, 0.25, { rays: 3, cols: 3, rows: 3, w: 0.05 }); for (const s of [-1, 1]) { S.block('plaster', a + s * (q + 0.14) - 0.2, a + s * (q + 0.14) + 0.2, -0.13, 0.02, 6.98, 7.18, { col: WHITE, sides: 'lrftu' }); if (a === n2) S.block('plaster', a + s * (q + 0.12) - 0.12, a + s * (q + 0.12) + 0.12, -0.08, 0.02, PL, 4.05, { col: WHITE, sides: 'lrf' }); } }
  shape(S, arch(n3 - q, n3 + q, 5.5, 7.15, 'round', 10), 0.44, '#8f8260', 'plaster'); shape(S, sq(n3 - q, n3 + q, 1.25, 4.05), 0.44, '#a8966c', 'plaster'); glazing(S, n3 - q + 0.05, n3 + q - 0.05, 1.3, 2.95, 0.3, { cols: 4, rows: 3, col: '#33393a', bar: '#6d7371', frame: 0.06 });
  for (const a of low) { archRing(S, a, 0.8, 1.25, 2.45, 0.16, 0.08, { seg: 10 }); fan(S, a, 0.8, 1.25, 2.45, 0.25, { rays: 3, cols: 3, rows: 2, w: 0.05 }); }
  for (const a of [0.45, 3.65, 7.28, 11]) pilaster(S, a, 0.44, BAND + 0.4, H - 0.1, 0.13); pilaster(S, 0.45, 0.42, PL - 0.05, BAND, 0.14);
  for (const [a, b] of [[0, n1 - q], [n1 + q, n2 - q], [n2 + q, D]]) { S.wall(a, b, 0, 0.45, 0, 12); S.block('plaster', a || -0.16, b, -0.16, a > 7 ? 0.02 : 0.45, 0, PL, { col: plinth, sides: 'lrft' }); } S.wall(n2 - q, n2 + q, 0, 0.45, 3.9, 9);
  S.block('plaster', n3 + 1.6, D, -0.1, 0.02, 4.35, 4.5, { col: WHITE, sides: 'lrftu' }); for (const a of [25.3, 28.9, 32.5]) for (const y of [6.8, 11.6]) pane(S, a - 0.65, a + 0.65, y, y + 1.7); door(S, 11.75, 1.25, LY, 7, 0);
  // the outside stair: from a landing at the height of the inner ones up to a door
  { const n = 21, a0 = 12.4, d = 0.34, r = 3.6 / n, w = 1.5, T = LY + 3.6, o = { col: '#b9b2a0', sides: 'frlt' }, at = (i) => a0 + i * d; soffit(S, a0, LY - 0.22, a0 + n * d, T - 0.22, -w, 0, '#c4b998'); S.block('cement', 10.9, a0, -w, 0, LY - 0.25, LY, { ...o, col: W, sides: 'frltu' }); for (let i = 0; i < n; i++) S.block('cement', at(i), at(i + 1) + 0.02, -w, 0, LY + i * r - 0.2, LY + (i + 1) * r, o); const e = at(n); S.block('cement', e, e + 1.9, -w, 0, T - 0.25, T, { ...o, col: W, sides: 'frltu' });
    S.panel('plaster', [0, -w], [1, -w], FRONT, [[10.9, LY - 0.35], [a0, LY - 0.35], [e, T - 0.35], [e + 1.9, T - 0.35], [e + 1.9, T + 1], [e, T + 1], [a0, LY + 1], [10.9, LY + 1]], { t: 0.14, col: W }); S.sweep('plaster', [[10.85, -w + 0.07, LY + 0.98], [a0, -w + 0.07, LY + 0.98], [e, -w + 0.07, T + 0.98], [e + 1.95, -w + 0.07, T + 0.98]], 0.24, 0.1, { col: WHITE }); S.block('plaster', 10.9, 11.04, -w, 0, LY - 0.35, LY + 1, { col: W }); S.block('plaster', e + 1.76, e + 1.9, -w, 0, T - 0.35, T + 1, { col: W }); door(S, e + 0.95, 1.2, T, T + 2.1, 0);
    for (const [a, y] of [[11.4, LY], [e + 1, T]]) S.block('plaster', a - 0.12, a + 0.12, -w + 0.1, 0, y - 0.8, y - 0.25, { col: W, sides: 'lrfu' }); }
  // a teal bird painted high on that wall
  shape(S, [[13.4, 13.7], [14.3, 12.6], [15.1, 12.35], [15.9, 12.75], [16.9, 13.6], [16.6, 12.6], [16.1, 11.9], [15.5, 11.5], [14.7, 11.55], [13.9, 12.1]], -0.02, '#6fb5a0'); shape(S, [[14.9, 12.1], [15.6, 12.45], [16.1, 12.3], [15.6, 12.1], [15.4, 11.75]], -0.035, '#e6efe6');
  // top: low curved gable in the middle, balusters at the corners and along the side, flat green-grey roof
  F.panel('plaster', [0, -0.1], [1, -0.1], FRONT, [[2.9, H + 0.3], [17.2, H + 0.3], [17.2, H + 1.55], ...Array.from({ length: 13 }, (_, i) => { const t = 1 - i / 12, x = 2 * t - 1; return [lerp(2.9, 17.2, t), H + 1.55 + 0.95 * (1 - x * x)]; }).slice(1, -1), [2.9, H + 1.55]], { t: 0.35, col: [1.2, 1.08, 0.8] }); F.sweep('plaster', Array.from({ length: 13 }, (_, i) => { const x = i / 6 - 1; return [lerp(2.75, 17.35, i / 12), 0.08, H + 1.53 + 0.95 * (1 - x * x)]; }), 0.55, 0.12, { col: '#c9c4b2' });
  parapet(F, [[17.5, 0.12], [L - 0.12, 0.12], [L - 0.12, D - 0.12]], H + 0.35, { every: 3.6, post: 0.2, h: 0.8 }); parapet(F, [[0.12, 9], [0.12, 0.12], [2.6, 0.12]], H + 0.35, { every: 3.6, post: 0.2, h: 0.8 }); F.ground('cement', corner, H + 0.36, [0.42, 0.52, 0.44]); F.floor(corner, H + 0.36);
  // the open ground floor behind the arches: dark glazing at the back, doors above it at the side landings, a big plain picture over the middle landing
  const CE = 9.9, IX = L - 0.45; F.ground('stone', rect(0.4, IX, 0.02, B), GF, '#b0aba0'); F.floor(rect(0, L, 0, B), GF); F.flat(0.4, IX, 0.4, B, CE, '#c4b998', -1, F.m('plaster'), [0, 0, 5, 2]); const bw = F.sub(0, B, 1, 0); bw.sheet(bw.m('plaster'), [0.4, 0], [IX, 0], GF, CE, FRONT, [0, 0, 5, 2.4], IN); F.sheet(F.m('plaster'), [0.42, 0.4], [0.42, B], GF, CE, [1, 0], [0, 0, 1.8, 2.4], IN); F.wall(0, L, B, B + 0.3, 0, CE);
  bw.block('wood', m - 1.6, m + 1.6, -0.12, 0, 4.7, 8.9, { col: '#4d4338', sides: 'lrftu' }); shape(bw, sq(m - 1.45, m + 1.45, 4.85, 8.75), -0.13, '#8d8a78', 'plaster'); for (const a of [3.6, L - 3.6]) { door(bw, a, 2.4, LY, 7.2, 0); glazing(bw, a - 1.7, a + 1.7, 0.95, 3, -0.03, { cols: 4, rows: 1, col: '#2b2f2f', bar: '#5d625f', frame: 0.08, fcol: '#5d625f' }); }
  // the stair: spreads like a fan before the front, goes in through the middle arch to a landing at the back wall and turns to both sides
  const n = 21, r = MY / n, d = 0.47, b0 = PB - (n - 1) * d, half = (b) => (b < 0 ? 1.62 + -b * 0.86 : 1.7);
  for (let i = 0; i < n; i++) { const b = b0 + i * d, e = i === n - 1 ? B : b + d + (i % 2 ? 0 : 0.001), y = (i + 1) * r, [h0, h1] = [half(b), half(e)]; F.sheet(F.m('stone'), [m - h0, b], [m + h0, b], y - r, y, FRONT, [0, 0, h0 * 2, r], RISER); const T = [[m - h0, b], [m + h0, b], [m + h1, e], [m - h1, e]]; F.ground('stone', T, y, TREAD); F.floor(T, y); }
  for (const s of [-1, 1]) {
    // cheeks before the front, each ending in a rounded post
    const P0 = [m + s * 1.76, -0.02], P1 = [m + s * (half(b0) + 0.1), b0 - 0.1], k = s > 0 ? along(F, P0, P1) : along(F, P1, P0), hi = 2.15, lo = 0.72, l = k.L, o = s > 0 ? [[0, 0], [l, 0], [l, lo], [0, hi]] : [[0, 0], [l, 0], [l, hi], [0, lo]]; k.panel('plaster', [0, 0], [l, 0], FRONT, o, { t: 0.32, col: W }); k.sweep('plaster', s > 0 ? [[0, 0.16, hi - 0.02], [l, 0.16, lo - 0.02]] : [[0, 0.16, lo - 0.02], [l, 0.16, hi - 0.02]], 0.42, 0.1, { col: [1.3, 1.16, 0.88] });
    for (let i = 0; i < 4; i++) k.wall(l * i / 4, l * (i + 1) / 4, -0.02, 0.34, 0, 2.3); F.lathe('plaster', ...P1, 0, [[0.36, 0], [0.36, 0.74], [0.3, 0.86], [0.16, 0.95], [0, 0.98]], { col: W, n: 12 }); F.wall(P1[0] - 0.3, P1[0] + 0.3, P1[1] - 0.3, P1[1] + 0.3, 0, 1.3);
    // solid parapets of the inner flight, down to the ground
    const X = (x) => m + s * x, yb = (b) => (b - b0) / d * r + r, IW = 1.84, side = F.sub(X(1.7), 0, 0, 1), t = -s * 0.16; for (const [x, n0] of [[1.7, -s], [IW, s]]) F.panel('plaster', [X(x), 0.4], [X(x), PB], [n0, 0], [[0, GF], [PB - 0.4, GF], [PB - 0.4, MY + 1], [0, yb(0.4) + 1]], { t: 0.02, col: x > 1.8 ? W : IN, both: false, rim: false });
    F.sweep('plaster', [[X(1.77), 0.4, yb(0.4) + 0.98], [X(1.77), PB, MY + 0.98]], 0.24, 0.1, { col: WHITE }); F.sweep('stone', [[X(1.69), 0.4, yb(0.4) + 0.02], [X(1.69), PB, MY + 0.02]], 0.02, 0.3, { col: '#6d6459' }); for (let i = 0; i < 6; i++) { const [a, b] = [lerp(0.4, PB, i / 6), lerp(0.4, PB, (i + 1) / 6)]; F.wall(...[X(1.7), X(IW)].sort((x, y) => x - y), a, b, 0, yb(b) + 1); }
    F.sheet(F.m('plaster'), [X(IW), PB], [X(IW), B], GF, MY, [s, 0], [0, 0, 0.5, 0.9], W); F.wall(...[X(1.7), X(IW)].sort((x, y) => x - y), PB, B, 0, MY - 0.4);
    // side flight and landing
    const c = 7, g = (LY - MY) / c, w = 0.45, Q = 1.72, E = Q + (c - 1) * w, end = s > 0 ? IX : 0.4; for (let i = 0; i < c - 1; i++) { const a = Q + i * w, y = MY + (i + 1) * g; F.block('stone', X(a), X(a + w + 0.02), PB, B, y - g - 0.34, y, { col: RISER, topCol: TREAD, sides: s > 0 ? 'lft' : 'rft' }); F.floor(rect(...[X(a), X(a + w + 0.01)].sort((x, y) => x - y), PB, B), y); }
    soffit(F, X(Q), MY - 0.36, X(E), LY - 0.36, PB, B, '#c4b998'); F.block('plaster', X(E), end, PB, B, LY - 0.4, LY, { col: IN, topMat: 'cement', sides: 'lrftu' }); F.floor(rect(...[X(E), s > 0 ? L : 0].sort((x, y) => x - y), PB, B), LY);
    const f = Math.abs(end - m), out = [[Q + 0.06, MY - 0.55], [E, LY - 0.55], [f, LY - 0.55], [f, LY + 1], [E, LY + 1], [Q + 0.06, MY + 1]].map(([x, y]) => [X(x), y]); F.panel('plaster', [0, PB - 0.12], [1, PB - 0.12], FRONT, s > 0 ? out : out.reverse(), { t: 0.14, col: W }); F.sweep('plaster', [[X(Q), PB - 0.05, MY + 0.98], [X(E), PB - 0.05, LY + 0.98], [end, PB - 0.05, LY + 0.98]], 0.24, 0.1, { col: WHITE });
    for (let i = 0; i < 3; i++) F.wall(...[X(lerp(Q + 0.1, E, i / 3)), X(lerp(Q + 0.1, E, (i + 1) / 3))].sort((x, y) => x - y), PB - 0.14, PB + 0.02, lerp(MY, LY, i / 3) - 0.5, lerp(MY, LY, (i + 1) / 3) + 1); F.wall(...[X(E), end].sort((x, y) => x - y), PB - 0.14, PB + 0.02, LY - 0.5, LY + 1);
  }
  // boards on both sides of the arches
  K.near(() => { picture(F, 0.4, 2.8, 1.7, 5.2, 0, 1); picture(F, 17.3, 19.75, 1.7, 5.2, 0, 2); });
}
/** Board with a painted scene of soft shapes, no words: 0 sky, clouds and gliders over a meadow; 1 round pictures on yellow-green; 2 red sky with a sun over hills. */
function picture(k, a0, a1, y0, y1, kind, seed) {
  const w = a1 - a0, h = y1 - y0, X = (s) => a0 + w * s, Y = (t) => y0 + h * t, d = k.dir(0, -1), [low, top, hill, hill2] = [['#e9f1f2', '#3f8ec9', '#8dbd6a', '#5d9c57'], ['#c9cf4e', '#efe27a', '#7fae48', '#4f8d49'], ['#f3c64f', '#d2492f', '#8bb04a', '#3f7d46']][kind], A = lin(low), Z = lin(top);
  k.block('plain', a0 - 0.05, a1 + 0.05, -0.3, -0.2, y0 - 0.05, y1 + 0.05, { col: '#c9ccc9', sides: 'lrftu' }); k.m('plain').grid((s, t) => k.X(X(s), -0.31, Y(t)), 1, 10, { col: (s, t) => A.map((x, i) => lerp(x, Z[i], Math.max(0, Math.min(1, t * 1.3 - 0.2)))), face: [d[0], 0, d[1]] }); let z = 0.316; const put = (pts, col) => { shape(k, pts, -z, col); z += 0.007; };
  const wave = (t, amp, f, p) => [[X(0), Y(0)], [X(1), Y(0)], ...Array.from({ length: 13 }, (_, i) => { const s = 1 - i / 12; return [X(s), Y(t + amp * Math.sin(s * f + p))]; })], disc = (s, t, r, rr = r) => circle(X(s), Y(t), w * r, 20, w * rr);
  put(wave(0.24, 0.035, 5, seed), hill); put(wave(0.13, 0.03, 7, seed * 2.1), hill2);
  if (kind === 0) { for (let i = 0; i < 3; i++) { const s = 0.24 + 0.27 * i, t = 0.62 + 0.13 * hash(i, seed); put(disc(s, t, 0.17, 0.07), '#f7faf8'); put(disc(s + 0.07, t + 0.025, 0.1, 0.08), '#f7faf8'); } for (let i = 0; i < 3; i++) { const s = 0.2 + 0.3 * i, t = 0.42 + 0.07 * (i % 2), c = ['#e2623f', '#f0b93a', '#c94d7c'][i]; put([[X(s), Y(t)], [X(s + 0.1), Y(t + 0.05)], [X(s), Y(t + 0.1)], [X(s - 0.1), Y(t + 0.05)]], c); } for (let i = 0; i < 5; i++) { const s = 0.14 + 0.18 * i; put(disc(s, 0.17 + 0.02 * (i % 2), 0.045), ['#f0b93a', '#e2623f', '#f4efe0'][i % 3]); } }
  if (kind === 1) { [['#3565a8', 0.12], ['#f4f1e6', 0.06], ['#cf4a35', 0]].forEach(([c, o]) => put([[X(0), Y(0.93 - o)], [X(0.3), Y(0.86 - o)], [X(0.62), Y(0.92 - o)], [X(0.95), Y(0.985 - o * 0.6)], [X(0.95), Y(1)], [X(0), Y(1)]], c)); for (const [s, t] of [[0.24, 0.6], [0.3, 0.45], [0.62, 0.42], [0.72, 0.28], [0.56, 0.15]]) { put(disc(s, t, 0.17), '#f2f2e6'); put(disc(s, t, 0.15), '#7fb6cf'); put([...circle(X(s), Y(t), w * 0.15, 20).filter((_, i) => i >= 10 || i === 0)], '#3e7d4d'); } }
  if (kind === 2) { put(disc(0.5, 0.66, 0.24), '#f6dc7c'); put(disc(0.5, 0.66, 0.18), '#fbf0b8'); for (let i = 0; i < 6; i++) { const s = 0.1 + i * 0.16; put(disc(s, 0.2 + 0.03 * hash(i, 9), 0.075, 0.1), i % 2 ? '#c9d36a' : '#2f6b41'); } put([[X(0.05), Y(0.9)], [X(0.35), Y(0.83)], [X(0.7), Y(0.88)], [X(0.95), Y(0.8)], [X(0.95), Y(0.84)], [X(0.7), Y(0.92)], [X(0.35), Y(0.87)], [X(0.05), Y(0.94)]], '#f3c64f'); }
}

// ------------------------------------------------------------------ right: the sports hall
function sportsHall(K) {
  const R = K.sub(48, 5.1, 1, 0), L = 28.4, D = 41.1, m = L / 2, H = 10.1, FY = 0.64, PALE = [1.46, 1.32, 1.04], OR = [1.44, 1.0, 0.55], c3 = [m - 4.4, m, m + 4.4], G0 = m - 7, G1 = m + 7, DT = 4.9, G = 5.6;      // DT: top of the doorways, G: floor of the balconies
  // front: the middle field with three arches over three deep doorways
  R.panel('plaster', [0, 0], [L, 0], FRONT, sq(0, L, 0, H), { t: 0.4, col: PALE, back: '#e2dac4', holes: c3.flatMap(c => [sq(c - 1.5, c + 1.5, FY, DT), arch(c - 1.5, c + 1.5, G, 6.85, 'round', 14)]) });
  for (const c of c3) { archRing(R, c, 1.5, 6.7, 6.85, 0.2, 0.05, { seg: 14, col: TRIM }); R.rail([c - 1.5, 0.18], [c + 1.5, 0.18], G + 0.02, 0.7, { col: WHITE, postCol: '#e8c58e', posts: false, every: 1.5, mat: 'plaster', solid: 0, t: 0.24 }); R.block('plaster', c - 1.62, c + 1.62, -0.06, 0, G - 0.12, G + 0.02, { col: TRIM, sides: 'lrftu' }); }
  { const b = 1.9, w = R.sub(0, b, 1, 0), I = [1.1, 1.05, 0.92], CE = 8.8; R.ground('stone', rect(G0, G1, 0.1, b), FY, '#bdb8ac'); R.floor(rect(G0, G1, -0.2, b), FY); R.panel('plaster', [G0, b], [G1, b], FRONT, sq(0, G1 - G0, FY, CE), { holes: doorHoles(c3, G0, FY), t: 0.3, col: I, both: false }); R.block('plaster', G0, G1, 0.35, b, DT, G, { col: I, sides: 'tu' }); R.flat(G0, G1, 0.35, b, CE, '#b9b29f', -1, R.m('plaster'), [0, 0, 3.5, 0.7]); hall(R, c3, FY, 9);      // behind the open doors: nhathidau.js
    for (const c of [G0 + 0.02, m - 2.4, m - 2.05, m + 2.05, m + 2.4, G1 - 0.02]) { const s = c < m - 3 || (c > m - 2.2 && c < m) || (c > m + 2.2 && c < m + 3) ? 1 : -1; for (const [y0, y1] of [[FY, DT], [G, CE]]) R.sheet(R.m('plaster'), [c, 0.38], [c, b], y0, y1, [s, 0], [0, 0, 0.7, 1.1], '#ebe4d0'); } for (const c of [G0, m - 2.2, m + 2.2, G1]) R.wall(c - 0.7, c + 0.7, 0, b, 0, 10);
    for (const c of c3) { pane(w, c - 1.1, c + 0.4, 6, 7.75, { cols: 2, rows: 2, col: '#56625f' }); }
    R.stairs(G0 + 0.4, G1 - 0.4, -0.2, FY, { rise: 0.16, run: 0.34, col: '#aaa79f', cheek: 0.3, cheekCol: '#d8cdb0' }); }
  // orange piers, mouldings, sunken fields with big picture boards
  const pier = (k, a0, a1, y0 = 0, p = 0.28) => { k.block('plaster', a0, a1, -p, 0.02, y0, H, { col: OR, sides: 'lrf' }); k.block('plaster', a0 - 0.08, a1 + 0.08, -p - 0.08, 0.02, y0, 1.35, { col: [1.28, 0.92, 0.54], sides: 'lrft' }); };
  for (const s of [0, 1]) {
    const X = (a) => (s ? L - a : a), pr = (a, b, ...r) => pier(R, Math.min(X(a), X(b)), Math.max(X(a), X(b)), ...r), bl = (a, b, v0, v1, y0, y1, o) => R.block('plaster', X(a), X(b), v0, v1, y0, y1, o); pr(-0.02, 1.35); pr(5.55, 6.35); pr(6.3, 7.2, 0, 0.5);
    bl(1.35, 5.55, -0.12, 0, 1.15, 1.35, { col: OR, sides: 'lrftu' }); bl(1.35, 5.55, -0.34, 0, 7.8, 8.02, { col: OR, sides: 'lrftu' }); bl(1.35, 5.55, -0.06, 0, 8.2, 9.2, { col: '#a05a48', sides: 'lrftu' }); bl(1.35, 1.75, -0.1, 0, 1.35, 7.8, { col: TRIM, sides: 'lrf' }); bl(5.15, 5.55, -0.1, 0, 1.35, 7.8, { col: TRIM, sides: 'lrf' }); bl(1.35, 5.55, -0.1, 0, 9.35, 9.75, { col: TRIM, sides: 'lrftu' });
    K.near(() => picture(R, Math.min(X(1.95), X(4.95)), Math.max(X(1.95), X(4.95)), 1.6, 7.55, s ? 2 : 1, 5 + s));
  }
  R.block('plaster', G0 + 0.2, G1 - 0.2, -0.3, 0, 8.75, 9, { col: OR, sides: 'lrftu' }); R.block('plaster', G0 + 0.2, G1 - 0.2, -0.12, 0, 9.3, 9.75, { col: TRIM, sides: 'lrftu' }); for (const c of [m - 2.2, m + 2.2]) R.block('plaster', c - 0.72, c + 0.72, -0.1, 0.02, FY, 1.75, { col: OR, sides: 'lrft' }); for (const a of [0, G1]) R.block('plaster', a, a ? L : G0, -0.12, 0, 0, 0.5, { col: '#cdbd98', sides: 'lrft' });
  // sides: a blank field, a grey louvred field, then high windows between slim piers; the back is plain
  for (const [k, left] of [[R.turn(0, D, 3), 1], [R.turn(L, 0, 1), 0]]) {
    const X = (a) => (left ? D - a : a), bl = (a, b, v, y0, y1, o) => k.block('plaster', X(a), X(b), v, 0.02, y0, y1, o); k.sheet(k.m('plaster'), [0, 0], [D, 0], 0, H, FRONT, [0, 0, D / 4, H / 4], PALE); k.wall(0, D, 0, 0.3, 0, H); bl(0, D, -0.1, 0, 1.2, { col: '#e0cf9f', sides: 'lrft' }); const pr = (a, w = 0.7) => pier(k, X(a) - w / 2, X(a) + w / 2, 0, 0.26); pr(0.6, 1.25); pr(6.2); pr(10.2);
    bl(1.4, 5.8, -0.14, 8.45, 8.7, { col: OR, sides: 'lrftu' }); k.block('plaster', Math.min(X(6.7), X(9.7)), Math.max(X(6.7), X(9.7)), -0.08, 0, 1.4, 9.6, { col: '#c5cbcd', sides: 'lrft' }); K.near(() => { for (let i = 0; i < 20; i++) k.block('plain', Math.min(X(6.8), X(9.6)), Math.max(X(6.8), X(9.6)), -0.13, -0.08, 1.6 + i * 0.39, 1.75 + i * 0.39, { col: '#aab2b5', sides: 'ftu' }); });
    const n = 6, st = (D - 0.6 - 10.2) / n; for (let i = 0; i < n; i++) { const a = 10.2 + (i + 0.5) * st, q = [X(a - st / 2 + 0.45), X(a + st / 2 - 0.45)].sort((x, y) => x - y); if (i) pr(a - st / 2, 0.5); pane(k, ...q, 6, 8.3, { cols: 4, rows: 2, col: '#717c78' }); pane(k, ...q, 8.7, 9.6, { cols: 4, rows: 1, col: '#717c78', sill: false }); if (i === 4 && left) { door(k, X(a), 2.4, 0, 2.9, 0); k.block('plaster', X(a) - 1.8, X(a) + 1.8, -1.2, 0, 3.3, 3.5, { col: TRIM, sides: 'lrftu' }); } } pr(D - 0.35);
  }
  { const k = R.turn(L, D, 2); k.sheet(k.m('plaster'), [0, 0], [L, 0], 0, H, FRONT, [0, 0, L / 4, H / 4], PALE); k.wall(0, L, 0, 0.3, 0, H); for (let i = 0; i < 6; i++) { const a = (i + 0.5) * L / 6; pane(k, a - 1.4, a + 1.4, 6.3, 7.9, { cols: 3 }); if (i) pier(k, i * L / 6 - 0.25, i * L / 6 + 0.25); } door(k, L * 0.25, 2, 0, 2.5, 0); }
  // thin flat cornice sticking far out, stained by rain
  const P = [[0, D], [0, 0], [L, 0], [L, D]], V = [[0, 9.75], [0.16, 9.75], [0.2, 9.97], [0.5, 10.05], [1.75, 10.13], [1.75, 10.68], [-2.5, 10.78]]; band(R, 'plaster', P, V, { col: [1.6, 1.38, 1.04], closed: true }); band(R, 'cement', P, [[1.765, 10.24], [1.765, 10.7], [1.4, 10.73]], { col: [1.02, 0.98, 0.86], closed: true }); R.ground('cement', rect(-1, L + 1, -1, D + 1), 10.76, '#8d8b84'); R.floor(rect(-1.7, L + 1.7, -1.7, D + 1.7), 10.74);
  // stepped parapet with the name, low dark roof of the hall behind it
  R.panel('plaster', [0, -0.4], [1, -0.4], FRONT, [[m - 7.1, 10.65], [m + 7.1, 10.65], [m + 7.1, 13.1], ...Array.from({ length: 13 }, (_, i) => { const q = 1 - i / 6; return [m + q * 7.1, 13.1 + 0.65 * (1 - q * q)]; }).slice(1, -1), [m - 7.1, 13.1]], { t: 0.4, col: [1.25, 1.12, 0.84] }); R.sweep('plaster', Array.from({ length: 13 }, (_, i) => { const q = i / 6 - 1; return [m + q * 7.2, -0.2, 13.06 + 0.65 * (1 - q * q)]; }), 0.56, 0.1, { col: '#a8a290' }); R.text([m - 6.4, -0.43], [m + 6.4, -0.43], 11.4, 13, FRONT, 1);
  { const u0 = 2.5, u1 = L - 2.5, v0 = 3, v1 = D - 3, y = 11.5, h = 1.6, M = R.m('plain'), g = lin('#5f6362'); R.box(u0, u1, v0, v1, 10.74, y, '#8f8c82'); for (const [e, s] of [[u0 - 0.4, 0.92], [u1 + 0.4, 1]]) M.quad(R.X(e, v0 - 0.3, y - 0.02), R.X(e, v1 + 0.3, y - 0.02), R.X(m, v1 + 0.3, y + h), R.X(m, v0 - 0.3, y + h), null, g.map(x => x * s), [0, 1, 0]); for (const [v, s] of [[v0, -1], [v1, 1]]) { const d = R.dir(0, s); M.tri(R.X(u0, v, y), R.X(u1, v, y), R.X(m, v, y + h - 0.03), [0, 0], [1, 0], [0.5, 1], lin('#d8cfb4'), [d[0], 0, d[1]]); } }
}

// ------------------------------------------------------------------ the square
/** Inner edge of the pavement of the street at u (its ribbon ends 7.2 m from the middle line); the paving of the square begins there. */
const EDGE = (u) => -22.5 - 0.0305 * u;
const BEDS = [[-61, -43.5], [-34.5, -18], [17.5, 33.5], [46, 75.5]].map(([a, b]) => [a, b, -19.2, -13.4]);      // green beds between the pavement and the square
function square(K) {
  const out = [[-64.4, EDGE(-64.4)], [76.2, EDGE(76.2)], [77.2, -8.7], [80.8, -8.8], [81.2, 4.3], [81, 48.5], [48.1, 49.9], [36.8, 59.8], [-34.4, 60.1], [-44.6, 43.8], [-69.6, 38.6], [-65.5, 5.2], [-62.2, 3]]; K.ground('stone+', out, 0.034, '#d0cec7', BEDS.map(([a, b, c, d]) => rect(a, b, c, d)));
  // chequer of darker slabs, every slab a little different; the two drives stay plain
  const s = 4, m = K.m('stone+++'), c = lin('#a5a6a4'), busy = (u, v) => BEDS.some(([a, b, p, q]) => u + s > a - 0.3 && u < b + 0.3 && v + s > p - 0.3 && v < q + 0.3) || (v > -6.5 && v + s < 80 && u + s > -18.3 && u < 18.3 && v + s > -2.6) || (v + s > 4 && u + s > -36 && u < 36) || (u < -41 && u + s > -60 && v + s > 0) || (u + s > 46.5 && v + s > 3) || (u + s > 34 && u < 45.5) || (u + s > -43 && u < -35);
  for (let i = -16; i < 21; i++) for (let j = -5; j < 3; j++) { const u = i * s, v = j * s + 1; if ((i + j) & 1 || v < EDGE(u) + 0.1 || u < -62 || u > 72 || busy(u, v)) continue; for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) { const k = 0.86 + 0.26 * hash(i * 2 + a, j * 2 + b, 5), x = u + a * 2, y = v + b * 2; m.quad(K.X(x, y, 0.04), K.X(x + 2, y, 0.04), K.X(x + 2, y + 2, 0.04), K.X(x, y + 2, 0.04), [x, y, x + 2, y + 2], c.map(q => q * k), [0, 1, 0]); } }
  // beds: stone kerb, lawn, a clipped hedge along the back and the ends
  for (const [a, b, p, q] of BEDS) {
    for (const r of [rect(a, b, p, p + 0.18), rect(a, b, q - 0.18, q), rect(a, a + 0.18, p + 0.18, q - 0.18), rect(b - 0.18, b, p + 0.18, q - 0.18)]) K.block('stone', r[0][0], r[1][0], r[0][1], r[2][1], 0, 0.2, { col: '#c9c6bc' }); K.ground('lawn', rect(a + 0.15, b - 0.15, p + 0.15, q - 0.15), 0.15, [1, 1.05, 0.8]); K.floor(rect(a, b, p, q), 0.17);
    const hedge = (P, w, h) => K.sweep('lawn', P.map(([u, v]) => [u, v, 0.12]), w, h, { col: [0.78, 1.02, 0.4] }); hedge([[a + 0.5, q - 0.85], [b - 0.5, q - 0.85]], 0.6, 0.42); for (const u of [a + 0.55, b - 0.55]) hedge([[u, q - 1.15], [u, p + 2.6]], 0.5, 0.3); K.block('stone', a, b, q - 0.42, q - 0.02, 0, 0.5, { col: '#b9b5aa' }); K.wall(a, b, q - 1.1, q, 0, 0.8);      // a low hedge and a stone ledge behind it
  }
  // trees along the pavement, each in a round stone ring
  for (const [u, z, kind] of [[-57.5, 0.95, 'sau'], [-52, 0.9, 'sau'], [-31, 0.85, 'xacu'], [-20.8, 0.95, 'sau'], [28.7, 0.95, 'sau'], [50, 0.85, 'xacu'], [66.5, 0.9, 'sau']]) {
    const v = EDGE(u) + 1.35; K.tree(u, v, z, kind); K.near(() => treeRing(K, u, v, 1.05));
  }
  // two tall street lamps with two arms at the kerb, the floodlight mast at the left corner
  for (const u of [-12.3, 10.4, 30.6]) streetLamp(K, u, EDGE(u) - 0.6); mast(K, -62.6, EDGE(-62.6) + 1);
}
/** Round stone cover or tree ring lying flush in the paving. */
function treeRing(K, u, v, r, fill = '#7d6a4f') { K.lathe('stone', u, v, 0.03, [[r, 0], [r, 0.06], [r - 0.2, 0.06], [r - 0.2, 0.02]], { col: '#a9a59b', n: 18 }); K.ground('stone+++', circle(u, v, r - 0.19, 18), 0.055, fill); }
function streetLamp(K, u, v) {
  const o = { col: '#7d868a', n: 10 }; K.lathe('plain', u, v, 0, [[0.24, 0], [0.24, 0.25], [0.13, 0.3], [0.1, 5], [0.075, 9.6], [0, 9.65]], o); K.wall(u - 0.16, u + 0.16, v - 0.16, v + 0.16, 0, 6);
  for (const s of [-1, 1]) { K.tube('plain', Array.from({ length: 9 }, (_, i) => { const t = i / 8, w = t * 1.35; return [u + s * (0.05 + Math.sin(w) * 2.1), v, 7 + (1 - Math.cos(w)) * 0.4 + Math.sin(w) * 2.2]; }), 0.055, { col: '#7d868a', n: 6, size: () => 1 }); K.blob('plain', u + s * 2.35, v, 9.3, [0.42, 0.09, 0.15], { col: '#a7aeb0', n: 8, k: 5 }); K.glow(u + s * 2.35, v, 9.2, { halo: 1.7 }); K.tube('plain', Array.from({ length: 13 }, (_, i) => { const w = i * Math.PI / 12; return [u + s * Math.sin(w) * 0.42, v, 8.3 - Math.cos(w) * 0.7]; }), 0.035, { col: '#7d868a', n: 5, size: () => 1 }); }
}
function mast(K, u, v) {
  K.glow(u, v, 16.2, { halo: 5 });
  K.lathe('plain', u, v, 0, [[0.5, 0], [0.5, 0.35], [0.3, 0.38], [0.13, 17.6], [0, 17.8]], { col: '#a4abae', n: 12 }); K.wall(u - 0.35, u + 0.35, v - 0.35, v + 0.35, 0, 8); K.sweep('plain', circle(u, v, 1.2, 14).concat([[u + 1.2, v]]).map(p => [...p, 16.7]), 0.1, 0.1, { col: '#8d9598', caps: false });
  for (let i = 0; i < 6; i++) { const w = i * Math.PI / 3, k = K.sub(u, v, Math.cos(w), Math.sin(w)); k.sweep('plain', [[0.1, 0, 17.1], [1.2, 0, 16.75]], 0.07, 0.07, { col: '#8d9598', caps: false }); k.box(1.1, 1.45, -0.28, 0.28, 16.3, 16.7, '#6d757a', { under: 1 }); k.flat(1.12, 1.42, -0.25, 0.25, 16.28, '#f6f2dc', -1); }
}
/** Small things of the square, drawn only close by. */
function furniture(K) {
  // hedge balls, golden lamp posts, benches
  for (const [a, b, p, q] of BEDS) {
    const n = Math.max(3, Math.round((b - a) / 4.1)); for (let i = 0; i < n; i++) { const u = lerp(a + 2.2, b - 2.2, i / (n - 1)), v = p + 2.1; if (Math.abs(u - 20.4) < 2.6) continue; const r = 0.8 + 0.1 * hash(i, a, 3); K.blob('lawn', u, v, 0.82, [r, r * 0.7, r], { col: [0.7, 0.95, 0.36], n: 10, k: 6 }); K.lathe('wood', u, v, 0.1, [[0.07, 0], [0.06, 0.3]], { col: C.limDark, n: 6 }); K.wall(u - 0.45, u + 0.45, v - 0.45, v + 0.45, 0, 1.3); }
    const g = Math.max(2, Math.round((b - a) / 9)); for (let i = 0; i < g; i++) goldLamp(K, lerp(a + 3.6, b - 3.6, i / (g - 1)), q - 2.2, 0.15);
    for (let i = 0; i < n - 1; i++) { const u = lerp(a + 2.2, b - 2.2, (i + 0.5) / (n - 1)); if (i % 2 === 0) bench(K, u, p - 0.55); }
  }
  for (const [u, v] of [[-36.5, -6.6], [24, -8.4], [45, -8.4]]) goldLamp(K, u, v, 0.03);      // a second row nearer to the buildings
  // round flush covers in a row along the pavement
  for (const u of [-14.6, -9.6, -4.7, 0.3, 5.2, 10.1]) treeRing(K, u, EDGE(u) + 1.95, 0.9, '#a39d90');
  // rounded brown stone with a smoothed field; its words are not repeated here (plaster: the stone texture has slab joints)
  { const u = 20.4, v = -17.4, Q = 30; K.m('plaster').grid((s, t) => { const w = s * 2 * Math.PI, e = Math.sign(Math.cos(w)) * Math.abs(Math.cos(w)) ** 0.32, f = Math.sign(Math.sin(w)) * Math.abs(Math.sin(w)) ** 0.5, k = t < 0.9 ? Math.sqrt(1 - (t * 0.72) ** 3.2) : lerp(Math.sqrt(1 - 0.648 ** 3.2), 0, (t - 0.9) * 10), n = 1 + 0.035 * Math.sin(s * 25 + t * 4) * Math.sin(t * 7 + s * 12.6); return K.X(u + e * 1.65 * k * n, v + f * 0.52 * k * n, 0.12 + Math.min(t, 0.97) * 1.75 + 0.2 * Math.cos(w) * t * k); }, Q, 9, { col: (s, t) => { const k = 0.9 + 0.12 * t + 0.08 * Math.sin(s * 19 + t * 6); return lin('#c2a07c').map(x => x * k); }, uv: (s, t) => { const w = s * 2 * Math.PI; return [Math.sign(Math.cos(w)) * Math.abs(Math.cos(w)) ** 0.32 * 1.65 + Math.sin(w) * 0.5, t * 1.8]; }, from: K.X(u, v, 0.6) }); K.wall(u - 1.5, u + 1.5, v - 0.45, v + 0.45, 0, 1.7); }
  // yellow barriers at the two drives: a gap between them stays open for people and cars
  for (const [u, v, w, t] of [[35.8, -15.4, 4.4, 0.03], [44.1, -15.1, 3.6, -0.06], [-41.9, -15.3, 2.7, 0.05], [-36, -15.5, 2.8, -0.04]]) barrier(K.sub(u, v, Math.cos(t), Math.sin(t)), w);
}
function goldLamp(K, u, v, y) { K.glow(u, v, y + 3.72, { halo: 1.5 }); K.lathe('plain', u, v, y, [[0.24, 0], [0.24, 0.1], [0.17, 0.16], [0.19, 0.42], [0.11, 0.6], [0.09, 0.95], [0.12, 1], [0.07, 1.08], [0.06, 2.9], [0.1, 2.96], [0.06, 3.05], [0.07, 3.3], [0.15, 3.42], [0.1, 3.46]], { col: '#c79a35', n: 10 }); K.lathe('plain', u, v, y + 3.46, [[0.1, 0], [0.24, 0.12], [0.27, 0.34], [0.2, 0.52]], { col: '#f2e6c4', n: 10 }); K.lathe('plain', u, v, y + 3.98, [[0.25, 0], [0.22, 0.06], [0.1, 0.16], [0.04, 0.2], [0.05, 0.28], [0, 0.36]], { col: '#c79a35', n: 10 }); K.wall(u - 0.16, u + 0.16, v - 0.16, v + 0.16, 0, 3); }
function bench(K, u, v) { const o = { col: '#a8a69e' }; K.block('stone', u - 0.85, u + 0.85, v - 0.24, v + 0.24, 0.36, 0.48, { ...o, sides: 'lrfbtu', floor: 1 }); for (const s of [-1, 1]) K.block('stone', u + s * 0.62 - 0.12, u + s * 0.62 + 0.12, v - 0.2, v + 0.2, 0.02, 0.36, o); K.wall(u - 0.85, u + 0.85, v - 0.24, v + 0.24, 0, 0.4); }
/** Movable barrier of yellow tube, w long, its middle in the origin of the kit. */
function barrier(k, w) {
  const col = '#d9a92e', h = w / 2, t = (p, r = 0.028) => k.tube('plain', p, r, { col, n: 4, size: () => 1 }); for (const y of [0.18, 1.12]) t([[-h, 0, y], [h, 0, y]]); for (const s of [-1, 1]) { t([[s * h, 0, 0.1], [s * h, 0, 1.12]]); t([[s * (h - 0.05), -0.32, 0.08], [s * (h - 0.05), 0, 0.2], [s * (h - 0.05), 0.32, 0.08]]); for (const q of [-0.32, 0.32]) k.blob('plain', s * (h - 0.05), q, 0.07, [0.03, 0.06, 0.06], { col: '#3b3b3b', n: 7, k: 4 }); }
  const n = Math.round(w / 0.27); for (let i = 1; i < n; i++) k.block('plain', -h + w * i / n - 0.011, -h + w * i / n + 0.011, -0.011, 0.011, 0.18, 1.12, { col, sides: 'lrfb' }); k.wall(-h, h, -0.08, 0.08, 0, 1.1);
}
