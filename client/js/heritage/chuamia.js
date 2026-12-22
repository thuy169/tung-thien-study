// Chùa Mía – Sùng Nghiêm Tự (Đường Lâm). From the street: a square, six brick steps, the timber bell tower that is also the gate, a straight tiled
// avenue between low parapets, a small arched gate, the brick yard with its two long side corridors, and the halls close behind one another.
// The nine-storeyed stupa stands to the right of the avenue. u: right, v: into the temple; (0, 0) is the middle of the front edge of the gate's platform.
import { hash, lin } from '../townkit.js';
import { C, ART, arch, circle } from './kit.js';

export const WORDS = [['崇 嚴 寺', null, '#6d1a12', 'SÙNG NGHIÊM TỰ'], ['CHÙA MÍA', '#6d1a12', '#e3bd63']];
const rect = (a, b, c, d) => [[a, c], [b, c], [b, d], [a, d]];
const DARK = '#80664f', WALL = '#cfc8b6', EDGE = '#a59e8c', GILT = '#b98f42', RED = '#7c2618', LEAF = '#4d6b34';
const YARD = [0.56, 1.2, 1.4], BROWN = [0.5, 0.55, 0.62], OCHRE = [1.3, 1.36, 1.2];      // tints: the lane's bricks to beige-brown, floor tiles to red-brown steps, laterite to ochre

// ================================================================ parts used more than once
/** The same kit with lighter columns (seven sides); back: no columns on the line v = back, they would stand inside the wall. */
function slim(K, back = null) {
  K.post = (u, v, y0, y1, r = 0.15, { col = DARK, solid = 1, base = C.stone } = {}) => {
    if (v === back) return; if (base) K.lathe('stone', u, v, y0, [[r * 1.75, 0], [r * 1.5, 0.11], [r * 0.9, 0.17]], { col: base, n: 7 });
    K.lathe('wood', u, v, y0, [[r * 0.94, base ? 0.12 : 0], [r * 1.04, (y1 - y0) * 0.36], [r * 0.84, y1 - y0]], { col, n: 7 }); if (solid) K.wall(u - r, u + r, v - r, v + r, y0, y1);
  };
  return K;
}
/** A tiled slope that leans on something: low edge (v0, y0), high edge (v1, y1), slightly hollow, with boards below. */
function lean(K, u0, u1, v0, y0, v1, y1, col = C.tileOld) {
  const at = (d) => (x, t) => K.X(u0 + (u1 - u0) * x, v0 + (v1 - v0) * t, y0 + (y1 - y0) * t ** 1.15 - d), c = lin(col), w = u1 - u0, L = Math.hypot(v1 - v0, y1 - y0), n = Math.max(2, Math.round(w));
  K.m('tiled').grid(at(0), n, 3, { face: [0, 1, 0], col: (x, t) => c.map(q => q * (0.88 + 0.14 * hash(Math.round(x * n), Math.round(t * 3), w))), uv: (x, t) => [x * w / 1.2, t * L / 1.2] });
  K.m('wood').grid(at(0.12), n, 2, { face: [0, -1, 0], col: lin(C.limDark), uv: (x, t) => [t * L, x * w] });
  K.sheet(K.m('plain'), [u0, v0], [u1, v0], y0 - 0.12, y0, [0, v1 > v0 ? -1 : 1], null, C.limeDark);
  for (const u of [u0 + 0.06, u1 - 0.06]) K.sweep('plaster', [0, 0.35, 0.7, 1].map(t => [u, v0 + (v1 - v0) * t, y0 + (y1 - y0) * t ** 1.15 - 0.12]), 0.12, 0.2, { col: C.limeDark });
}
/** Square pillar with mouldings, a lantern with dark openings and a curved cap. */
function lanternPillar(K, u, v, H, w, y0 = 0) {
  const r = w / Math.SQRT2, g = H - w * 1.9;
  K.lathe('plaster', u, v, y0, [[r * 1.45, 0], [r * 1.45, 0.24], [r * 1.2, 0.34], [r, 0.42], [r, g - 0.1], [r * 1.25, g], [r * 1.4, g + 0.07], [r * 1.4, g + 0.14], [r * 0.92, g + 0.2], [r * 0.92, g + w * 1.15], [r * 1.5, g + w * 1.28], [r * 1.5, g + w * 1.42], [r * 0.95, g + w * 1.62], [r * 0.5, g + w * 1.9], [r * 0.34, g + w * 2.05], [r * 0.5, g + w * 2.3], [0, g + w * 2.75]], { col: WALL, n: 4, flat: true, turn: Math.PI / 4 });
  for (const [a, b] of [[0, -1], [0, 1], [1, 0], [-1, 0]]) { const e = w * 0.46 + 0.012, k = w * 0.24; K.sheet(K.m('plain'), [u + a * e - b * k, v + b * e - a * k], [u + a * e + b * k, v + b * e + a * k], y0 + g + 0.3, y0 + g + w * 1.02, [a, b], null, '#2b2620'); }
  K.wall(u - w * 0.6, u + w * 0.6, v - w * 0.6, v + w * 0.6, y0, y0 + H);
}
/** Low one-storey house with plastered walls and a tiled roof: ridge along u, the front looks to −v. L × D is the outline of the roof. doors, windows: places along the front. */
function house(K, L, D, { H = 2.75, rise = 1.7, over = 0.5, col = C.tileOld, wall = WALL, doors = [0], windows = [], base = 0.24 } = {}) {
  const a = L / 2 - 0.35, b = D / 2 - over, y = H + 0.16 - rise * (over / (D / 2)) ** 1.12;
  K.block('stone', -a - 0.1, a + 0.1, -b - 0.1, b + 0.1, 0, base, { col: C.stoneDark, sides: 'lrfbt' }); K.block('plaster', -a, a, -b, b, base, H, { col: wall, sides: 'lrfb', solid: 1 });
  for (const s of [-1, 1]) K.block('wood', -a, a, s * b - 0.05, s * b + 0.05, H - 0.04, H + 0.12, { col: DARK, sides: s < 0 ? 'fu' : 'bu' });
  const r = K.roof4(-L / 2, L / 2, -D / 2, D / 2, y, rise, { type: 'gable', col, ends: 0, seg: 6, rw: 0.2, rh: 0.24, sag: 0.06, ridgeCol: C.limeDark });
  for (const s of [-1, 1]) K.panel('plaster', [s * a, -b], [s * a, b], [s, 0], [[0, H], [2 * b, H], ...[1, 0.5, 0, -0.5, -1].map(t => [b + t * b, r.at(0, t * b) - 0.14])], { t: 0.2, col: wall, both: false, rim: false });
  for (const u of doors) { K.art(ART.doors, [u - 0.85, -b - 0.03], [u + 0.85, -b - 0.03], base, 2.35, [0, -1]); frame(K, u - 0.85, u + 0.85, -b, base, 2.35); K.block('stone', u - 0.9, u + 0.9, -b - 0.42, -b - 0.1, 0, base / 2, { col: C.stoneDark, floor: 1 }); }
  for (const u of windows) { K.sheet(K.m('plain'), [u - 0.5, -b - 0.012], [u + 0.5, -b - 0.012], 1, 2.05, [0, -1], null, '#2a211a'); K.art(ART.lattice, [u - 0.5, -b - 0.03], [u + 0.5, -b - 0.03], 1, 2.05, [0, -1]); frame(K, u - 0.5, u + 0.5, -b, 1, 2.05); }
}
/** Timber frame round a door or window in a wall at v that looks to −v. */
function frame(K, a, b, v, y0, y1) { for (const u of [a - 0.05, b + 0.05]) K.block('wood', u - 0.06, u + 0.06, v - 0.08, v, y0, y1, { col: DARK, sides: 'lrf' }); K.block('wood', a - 0.16, b + 0.16, v - 0.1, v, y1, y1 + 0.12, { col: DARK, sides: 'lrftu' }); }
/** Row of upright square bars between A and B (axis-parallel). */
function bars(K, A, B, y0, y1, gap = 0.15, w = 0.026, col = DARK) { const L = Math.hypot(B[0] - A[0], B[1] - A[1]), n = Math.round(L / gap); for (let i = 1; i < n; i++) { const u = A[0] + (B[0] - A[0]) * i / n, v = A[1] + (B[1] - A[1]) * i / n; K.block('wood', u - w, u + w, v - w, v + w, y0, y1, { col, sides: 'lrfb' }); } }
/** A seated figure in a draped robe, s = height; it looks to −v. No face: only the outline of a statue. fine: with arms and a knot of hair. */
function seated(K, u, v, y, s, { robe = GILT, skin = GILT, shawl = robe, fine = true } = {}) {
  const n = fine ? 7 : 6; K.lathe('plain', u, v, y, [[0.38 * s, 0], [0.32 * s, 0.12 * s]], { col: '#6f4a22', n });
  K.blob('plain', u, v - 0.05 * s, y + 0.19 * s, [0.37 * s, 0.11 * s, 0.28 * s], { col: robe, n, k: 3 }); K.lathe('plain', u, v + 0.05 * s, y, [[0.27 * s, 0.16 * s], [0.2 * s, 0.42 * s], [0.19 * s, 0.56 * s], [0.06 * s, 0.7 * s]], { col: shawl, n }); K.blob('plain', u, v - 0.01 * s, y + 0.8 * s, [0.1 * s, 0.13 * s, 0.105 * s], { col: skin, n, k: 3 });
  if (fine) { for (const k of [-1, 1]) K.blob('plain', u + k * 0.2 * s, v, y + 0.41 * s, [0.075 * s, 0.2 * s, 0.1 * s], { col: robe, n: 5, k: 3 }); K.blob('plain', u, v + 0.02 * s, y + 0.93 * s, [0.05 * s, 0.06 * s, 0.05 * s], { col: shawl, n: 5, k: 2 }); }
}
/** Altar that rises in steps towards the back wall (at v), with a row of figures on every step. rows = [[how many, how tall], …] from the front. */
function tiers(K, u, v, y, w, rows, d = 0.62, h = 0.42) {
  const n = rows.length; rows.forEach(([m, s], i) => {
    const f = v - (n - i) * d, t = y + 0.72 + i * h; K.block('plain', u - w / 2, u + w / 2, f, f + d, y, t, { col: RED, topCol: '#8d2c1c', sides: 'lrft' }); K.art(ART.altar, [u - w / 2, f - 0.012], [u + w / 2, f - 0.012], i ? t - h : y + 0.08, t - 0.03, [0, -1], { count: Math.max(1, Math.round(w / (i ? 1.2 : 1.5))) }); K.block('plain', u - w / 2 - 0.02, u + w / 2 + 0.02, f - 0.04, f + 0.1, t - 0.03, t + 0.03, { col: '#a8742c' });
    for (let k = 0; k < m; k++) seated(K, u + (k - (m - 1) / 2) * w / m, f + d * 0.52, t, s, { robe: k % 2 ? '#8e3220' : GILT, shawl: GILT, fine: s > 1 });
  }); K.wall(u - w / 2, u + w / 2, v - n * d, v, y, y + 2.2);
}
/** Ferns or a flowering plant in a pot; foot = height of the earth. */
const fern = (K, u, v, foot, s = 0.2) => K.tree(u, v, s, 'chuoi', foot - s * 1.35);

// ================================================================ the gate: bell tower over an open passage
function gate(K) {
  const Y = 1, us = [-3.72, -1.45, 1.45, 3.72], vs = [0.8, 1.95, 4.05, 5.2];
  // ---- platform, six steps that get wider towards the bottom, steps down to the avenue
  K.block('brick', -4.7, 4.7, 0, 6, 0, Y - 0.1, { col: [1.6, 1.4, 1.25], sides: 'lrfb' }); K.block('stone', -4.74, 4.74, -0.04, 6.04, Y - 0.12, Y, { col: C.stoneDark, topMat: 'terra' }); K.floor(rect(-4.7, 4.7, 0, 6), Y); K.wall(-4.7, 4.7, 0, 6, -0.2, Y - 0.35);
  for (let i = 0; i < 6; i++) { const y = Y * (6 - i) / 7, v = -(i + 1) * 0.34, w = 4.62 + i * 0.17; K.block('terra', -w, w, v, 0, 0, y - 0.04, { col: BROWN, sides: 'lrf' }); K.block('terra', -w - 0.03, w + 0.03, v - 0.03, 0, y - 0.045, y, { col: [0.62, 0.66, 0.72], sides: 'lrftu' }); K.floor(rect(-w, w, v, 0), y); if (y > 0.46) K.wall(-w, w, v, 0, -0.2, y - 0.1); }
  K.turn(0, 6, 2).stairs(-1.55, 1.55, 0, Y, { mat: 'terra', cheek: 0.28, cheekCol: BROWN });
  // ---- lower roofs, only at the front and at the back, ending at the plaster walls
  const P = K.roof4(-3.98, 3.98, -0.3, 6.3, 3.4, 1.5, { type: 'gable', cut: 0.58, edges: false, col: '#8c5b42', ridgeCol: C.limeDark, sag: 0, seg: 12 });
  for (const s of [-1, 1]) { const at = (t) => 3 + s * (3.3 - t * 1.9); for (const u of [-3.9, 3.9]) K.sweep('plaster', [0, 0.25, 0.5, 0.75, 1].map(t => [u, at(t), P.at(0, at(t)) - 0.06]), 0.15, 0.2, { col: EDGE }); K.sweep('plaster', [[-3.95, 3 + s * 1.4, 4.14], [3.95, 3 + s * 1.4, 4.14]], 0.16, 0.16, { col: EDGE }); }
  for (const s of [-1, 1]) { const a = s * 3.1, b = s * 3.98; K.m('tiled').quad(K.X(a, 1.6, 4.3), K.X(a, 4.4, 4.3), K.X(b, 4.4, 4.12), K.X(b, 1.6, 4.12), [0, 0, 2.3, 0.7], lin('#8a5a42'), [0, 1, 0]); }
  // ---- plaster end walls with stepped tops, a blank framed panel on the outer side, slim lantern pillars at the front corners
  for (const s of [-1, 1]) {
    const u = s * 4.38, top = [[5, 4.05], [4.2, 4.05], [4.2, 4.35], [3.45, 4.35], [3.45, 4.6], [1.55, 4.6], [1.55, 4.35], [0.8, 4.35], [0.8, 4.05], [0, 4.05]];
    K.panel('plaster', [u, 0.5], [u, 5.5], [s, 0], [[0, Y - 0.02], [5, Y - 0.02], ...top], { t: 0.4, col: WALL }); K.wall(u - s * 0.4, u, 0.5, 5.5, Y, 4.6); K.block('plaster', s * 3.94, s * 4.44, 0.46, 5.54, Y, Y + 0.32, { col: EDGE, sides: 'lrfbt' });
    for (let i = 0; i < top.length - 1; i++) { const [a, y] = top[i + 1], [b, z] = top[i]; if (y === z) K.block('plaster', s * 3.92, s * 4.46, 0.5 + a - 0.06, 0.5 + b + 0.06, y, y + 0.1, { col: EDGE, sides: 'lrfbtu' }); }
    for (const [a, b, c, d] of [[1.35, 4.65, 1.75, 1.87], [1.35, 4.65, 3.48, 3.6], [1.35, 1.47, 1.87, 3.48], [4.53, 4.65, 1.87, 3.48]]) K.block('plaster', u, u + s * 0.05, a, b, c, d, { col: '#e4decd', sides: 'lrfbtu' });
    K.sheet(K.m('plaster'), [u + s * 0.013, 1.47], [u + s * 0.013, 4.53], 1.87, 3.48, [s, 0], [0, 0, 0.77, 0.4], '#aca592');
    lanternPillar(K, s * 4.4, 0.25, 3.35, 0.34, Y);
  }
  // ---- timber frame: columns, beams, windows of upright bars with a lattice above in the side bays, folded doors in the middle bay
  for (const v of vs) for (const u of us) { const inner = v > 1 && v < 5; K.post(u, v, Y, inner ? (Math.abs(u) < 2 ? 5.6 : 4.15) : P.at(u, v) - 0.14, inner ? 0.15 : 0.13); }
  for (const v of vs) { const high = v > 1 && v < 5; for (const [p, q] of [[-3.95, -1.45], [1.45, 3.95]]) K.block('wood', p, q, v - 0.07, v + 0.07, 3.24, 3.48, { col: DARK, sides: 'fbtu' }); K.block('wood', -1.45, 1.45, v - 0.07, v + 0.07, high ? 3.8 : 3.24, high ? 4.04 : 3.48, { col: DARK, sides: 'fbtu' }); }
  for (const u of us) K.block('wood', u - 0.07, u + 0.07, 0.8, 5.2, 3.46, 3.64, { col: DARK, sides: 'lrtu' });
  for (const [a, b] of [[-3.95, -1.45], [1.45, 3.95]]) {
    K.block('wood', a, b, 0.75, 0.85, Y, 1.52, { col: '#5a3f2e', sides: 'fbt' }); K.block('wood', a, b, 0.7, 0.9, 1.5, 1.6, { col: DARK, sides: 'fbtu' }); K.block('wood', a, b, 0.72, 0.88, 2.66, 2.74, { col: DARK, sides: 'fbtu' });
    bars(K, [a, 0.8], [b, 0.8], 1.6, 2.66, 0.14); K.art(ART.lattice, [a, 0.79], [b, 0.79], 2.74, 3.24, [0, -1], { count: 5, both: true, col: '#d8b79c' }); K.wall(a, b, 0.72, 0.88, Y, 3.5);
  }
  for (const s of [-1, 1]) { K.art(ART.doors, [s * 1.24, 0.95], [s * 1.24, 1.8], Y + 0.04, 3.2, [-s, 0]); K.block('wood', s * 1.25, s * 1.33, 0.95, 1.8, Y + 0.04, 3.2, { col: DARK, sides: 'lrfbt', solid: 1 }); }
  K.board([-1.05, 0.68], [1.05, 0.68], 3.12, 3.56, [0, -1], 1);
  // ---- upper storey: open, upright bars all round, a carved panel in the middle of the front; the bell hangs inside
  const [a, b, c, d] = [-3.1, 3.1, 1.66, 4.34], y0 = 4.3, y1 = 5.24;
  for (const [y, z, w] of [[4.02, y0, 0.09], [y1, 5.4, 0.08]]) { for (const v of [c, d]) K.block('wood', a - w, b + w, v - w, v + w, y, z, { col: DARK, sides: 'lrfbtu' }); for (const u of [a, b]) K.block('wood', u - w, u + w, c, d, y, z, { col: DARK, sides: 'lrtu' }); }
  for (const v of [c, d]) { for (const u of [a, -1.5, -0.48, 0.48, 1.5, b]) K.block('wood', u - 0.07, u + 0.07, v - 0.07, v + 0.07, y0, y1, { col: DARK, sides: 'lrfb' }); bars(K, [a, v], [-0.48, v], y0, y1, 0.2); bars(K, [0.48, v], [b, v], y0, y1, 0.2); }
  for (const u of [a, b]) bars(K, [u, c], [u, d], y0, y1, 0.2);
  for (const [v, s] of [[c, -1], [d, 1]]) { K.block('wood', -0.42, 0.42, v - 0.03, v + 0.03, y0, y1, { col: '#6a4a34', sides: 'fb' }); K.art(ART.gable, [-0.4, v + s * 0.045], [0.4, v + s * 0.045], y0 + 0.05, y1 - 0.05, [0, s]); }
  K.roof4(-4.02, 4.02, 0.72, 5.28, 4.98, 1.42, { type: 'dao', ridge: 5.2, tg: 0.58, lift: 0.72, out: 0.28, col: '#7d6a5c', ridgeCol: '#a39b89', rw: 0.2, rh: 0.26, ends: 0.72, curls: 1.05, curve: 1.2, sag: 0.1, seg: 20 });
  K.block('wood', a, b, c, d, 5.41, 5.43, { col: DARK, sides: 'u' }); K.block('wood', -1.45, 1.45, 2.93, 3.07, 5.2, 5.41, { col: DARK, sides: 'fbu' }); K.floor(rect(-4.4, 4.4, -0.2, 6.2), 5.1);
  K.near(() => {
    K.lathe('plain', 0, 3, 4.32, [[0, 0.16], [0.33, 0.16], [0.35, 0], [0.39, 0], [0.36, 0.1], [0.34, 0.14], [0.31, 0.45], [0.31, 0.5], [0.28, 0.72], [0.17, 0.84], [0, 0.87]], { col: '#55503c', n: 12 }); K.lathe('plain', 0, 3, 5.15, [[0.07, 0], [0.06, 0.2]], { col: '#45402f', n: 8 });
    K.art(ART.scroll, [-1.2, 3.92], [1.2, 3.92], 2.92, 4.02, [0, -1]); K.text([-0.92, 3.9], [0.92, 3.9], 3.31, 3.63, [0, -1], 0);      // scroll-shaped plaque over the passage
    for (const s of [-1, 1]) { const u = s * 3.55; K.lathe('stone', u, 0.25, Y, [[0.2, 0], [0.2, 0.06], [0.09, 0.14], [0.13, 0.22], [0.32, 0.42], [0.35, 0.58], [0.3, 0.66], [0.36, 0.72], [0.33, 0.74], [0.27, 0.68], [0, 0.68]], { col: '#efece2', n: 10 }); K.wall(u - 0.28, u + 0.28, -0.03, 0.53, Y, Y + 1.2); fern(K, u, 0.25, Y + 0.68, 0.36); }      // white urns with ferns
  });
}

// ================================================================ left and right of the gate
function street(K) {
  // ---- the square: brick paving from the steps to the lane, worn cement around it, the wide cement square to the front left
  K.ground('cement', [[-19.6, -5.95], [3, -10.6], [4.4, -11.3], [13.1, -16.3], [13.9, -7.6], [16.1, 0.6], [16.2, 3.6], [4.8, 3.4], [4.8, 1], [-4.8, 1], [-19.2, 0.9]], 0.0275, '#e6dfd0'); K.ground('lane', [[-5.6, -8.9], [3, -10.6], [4.4, -11.3], [6.2, -12.3], [6.2, 0], [-5.6, 0]], 0.031, YARD);
  K.ground('cement', [[-5224, -3206], [-5214, -3204], [-5210, -3197], [-5213, -3188], [-5218, -3180], [-5229, -3176], [-5237, -3187], [-5229, -3198]].map(p => K.uv(...p)), 0.027, '#e4e2da');
  // ---- left: wall of laterite blocks with a pierced top and flower pots, lantern pillar and flag pole at its far end
  const a = -18.2, b = -4.9, v = 0.75; K.fence([[a, v], [b, v]], 1.36, { mat: 'ong', col: OCHRE, cap: null }); K.block('ong', a, b, v - 0.24, v + 0.24, 0, 0.22, { col: OCHRE, sides: 'fbt' });
  for (const s of [-1, 1]) K.art(ART.vents, [a, v + s * 0.09], [b, v + s * 0.09], 1.36, 1.72, [0, s], { count: 24, col: '#e8d2b4' }); K.block('ong', a, b, v - 0.17, v + 0.17, 1.72, 1.82, { col: OCHRE, sides: 'fbtu' });
  for (let i = 0; i <= 4; i++) K.block('ong', a + (b - a) * i / 4 - 0.21, a + (b - a) * i / 4 + 0.21, v - 0.21, v + 0.21, 1.3, 1.86, { col: OCHRE, sides: 'lrfbt' });
  K.near(() => { for (let i = 0; i < 8; i++) { const u = a + 0.85 + i * 1.66; K.lathe('stone', u, v, 1.82, [[0.1, 0], [0.17, 0.24], [0.19, 0.26], [0.15, 0.26], [0, 0.22]], { col: i % 3 ? '#a8593e' : '#8f8a7c', n: 9 }); fern(K, u, v, 2.04, 0.12 + 0.04 * hash(i, 5)); } });
  lanternPillar(K, a - 0.45, v, 3.6, 0.62);
  K.lathe('plain', a + 0.6, v - 0.9, 0, [[0.2, 0], [0.2, 0.25], [0.055, 0.25], [0.025, 9], [0.07, 9.05], [0, 9.16]], { col: '#b9bcbc', n: 8 }); K.wall(a + 0.48, a + 0.72, v - 1.02, v - 0.78, 0, 3);
  // ---- right: red sheet-metal gate between two pillars
  for (const u of [5.3, 9.7]) { K.lathe('plaster', u, 0.8, 0, [[0.4, 0], [0.4, 0.3], [0.34, 0.36], [0.34, 2.3], [0.42, 2.38], [0.42, 2.5], [0.34, 2.56], [0, 2.82]], { col: WALL, n: 4, flat: true, turn: Math.PI / 4 }); K.wall(u - 0.26, u + 0.26, 0.54, 1.06, 0, 2.6); }
  for (const [p, q] of [[5.57, 7.48], [7.52, 9.43]]) { K.block('plain', p, q, 0.79, 0.83, 0.08, 2.16, { col: '#a3281d', sides: 'fblrt' }); for (const [e, f, g, h] of [[p, q, 0.06, 0.14], [p, q, 1.08, 1.16], [p, q, 2.12, 2.2], [p, p + 0.07, 0.06, 2.2], [q - 0.07, q, 0.06, 2.2]]) K.block('plain', e, f, 0.765, 0.855, g, h, { col: '#7f1d14', sides: 'lrfbtu' }); for (let u = p + 0.22; u < q - 0.1; u += 0.19) K.block('plain', u, u + 0.06, 0.774, 0.79, 0.14, 2.12, { col: '#b5342a', sides: 'lrf' }); }
  K.wall(5.5, 9.5, 0.76, 0.86, 0, 2.2);
  // ---- new side gate: curved tiled roof on four pillars clad in brown decorative brick, two wooden leaves, three lanterns
  K.fence([[9.98, 0.8], [11.3, 1.15]], 1.5, { mat: 'plaster', col: WALL, cap: 'slab' });
  for (const u of [11.62, 15.7]) for (const w of [1.25, 3.05]) { K.block('stone', u - 0.32, u + 0.32, w - 0.32, w + 0.32, 0, 0.3, { col: C.stoneDark }); K.block('brick', u - 0.24, u + 0.24, w - 0.24, w + 0.24, 0.3, 2.9, { col: [1.5, 1.35, 1.1], sides: 'lrfb' }); K.block('stone', u - 0.3, u + 0.3, w - 0.3, w + 0.3, 2.62, 2.74, { col: C.stoneDark, sides: 'lrfbtu' }); K.wall(u - 0.28, u + 0.28, w - 0.28, w + 0.28, 0, 2.9); }
  for (const w of [1.25, 3.05]) K.block('wood', 11.4, 15.92, w - 0.1, w + 0.1, 2.88, 3.12, { col: DARK, sides: 'lrfbtu' }); for (const u of [11.62, 15.7]) K.block('wood', u - 0.1, u + 0.1, 0.9, 3.4, 3.08, 3.28, { col: DARK, sides: 'lrfbu' });
  K.roof4(10.85, 16.45, 0.35, 3.95, 3.02, 1.3, { type: 'dao', ridge: 3.5, lift: 0.5, out: 0.2, col: C.tile, ridgeCol: C.limeDark, rw: 0.18, rh: 0.24, ends: 0.7, curls: 0.95, curve: 1.2, seg: 14 }); K.floor(rect(11, 16.3, 0.4, 3.9), 3.6);
  for (const [u, s] of [[11.92, 1], [15.4, -1]]) { K.block('wood', u - 0.035, u + 0.035, 3.3, 4.75, 0.08, 2.45, { col: '#7a4a2e', sides: 'lrfbtu', solid: 1 }); K.art(ART.planks, [u + s * 0.05, 3.3], [u + s * 0.05, 4.75], 0.08, 2.45, [s, 0], { col: '#ffe0c8' }); }
  K.near(() => { for (const u of [12.5, 13.66, 14.82]) { K.lathe('plain', u, 1.25, 2.28, [[0, 0], [0.08, 0], [0.09, 0.05], [0.17, 0.13], [0.19, 0.24], [0.17, 0.35], [0.09, 0.43], [0.08, 0.48], [0.012, 0.5], [0.012, 0.62]], { col: '#b23a24', n: 10 }); } });
  // ---- a shade tree across the lane
  K.tree(-10.5, -18.4, 1.35, 'xacu');
}

// ================================================================ the avenue, the arched gate and the gardens on both sides
function avenue(K) {
  K.ground('terra', rect(-1.52, 1.52, 7.4, 28.2), 0.036, [0.74, 0.8, 0.84]);
  for (const s of [-1, 1]) for (const [a, b] of [[7.9, 14.4], [16, 23.6], [25.2, 27.25]]) {
    K.block('plaster', s * 1.52, s * 1.82, a, b, 0, 0.4, { col: '#c0b9a7', sides: 'lrfb' }); K.block('plaster', s * 1.47, s * 1.87, a - 0.05, b + 0.05, 0.38, 0.46, { col: EDGE, sides: 'lrfbtu' }); K.wall(s * 1.52, s * 1.82, a, b, 0, 1.1);
    K.near(() => { for (let v = a + 0.55; v < b - 0.2; v += 2.35) { const k = hash(v, s), r = 0.15 + k * 0.05; K.lathe('stone', s * 1.67, v, 0.46, [[r * 0.65, 0], [r, r * 1.5], [r * 1.15, r * 1.6], [r * 0.95, r * 1.65], [0, r * 1.5]], { col: k < 0.4 ? '#a4583e' : k < 0.75 ? '#8d887b' : '#5c6f78', n: 9 }); if (k < 0.7) fern(K, s * 1.67, v, 0.46 + r * 1.5, 0.1 + k * 0.08); else {
      for (let i = 0; i < 3; i++) K.blob('plain', s * 1.67 + Math.cos(i * 2.1) * r * 0.5, v + Math.sin(i * 2.1) * r * 0.5, 0.46 + r * (2.4 + i * 0.35), [r * 0.95, r * 0.9, r * 0.95], { col: i === 1 ? '#5d7c3c' : LEAF, n: 6, k: 4 });
      for (let i = 0; i < 6; i++) K.blob('plain', s * 1.67 + Math.cos(i * 1.7 + k) * r * 1.25, v + Math.sin(i * 1.7 + k) * r * 1.25, 0.46 + r * (2.3 + (i % 3) * 0.5), [0.03, 0.03, 0.03], { col: k > 0.85 ? '#cf4a6a' : '#e2a52e', n: 4, k: 2 });
    } } });
  }
  // ---- small arched gate at the end of the avenue: old grey plaster, pilasters, scalloped pediment outside, a little tiled roof on the yard side
  const f = 27.3, G = '#b7b1a0', half = []; for (let i = 9; i >= 0; i--) half.push([Math.cos(i * Math.PI / 18) * 0.72, 3.42 + Math.sin(i * Math.PI / 18) * 0.62]);
  for (let i = 5; i >= 0; i--) half.push([1.02 + Math.cos(i * 0.44) * 0.3, 3.24 + Math.sin(i * 0.44) * 0.27]); for (let i = 5; i >= 0; i--) half.push([1.55 + Math.cos(i * 0.5) * 0.23, 3.08 + Math.sin(i * 0.5) * 0.2]);
  const w = 1.85, top = [[w, 3], ...half.slice().reverse(), ...half.slice(1).map(([x, y]) => [-x, y]), [-w, 3]].map(([x, y]) => [x + w, y]);
  K.panel('plaster', [-w, f], [w, f], [0, -1], [[0, 0], [2 * w, 0], [2 * w, 3], [0, 3]], { t: 0.55, col: G, holes: [arch(w - 0.8, w + 0.8, 0.02, 1.72, 'round', 14)] }); K.panel('plaster', [-w, f + 0.06], [w, f + 0.06], [0, -1], top, { t: 0.3, col: G });
  for (const s of [-1, 1]) {
    K.wall(s * 0.8, s * w, f, f + 0.55, 0, 3); for (const [p, q, x, y0, y1] of [[0.98, 1.78, 0.17, 0, 0.34], [1.04, 1.72, 0.13, 0.34, 0.46], [1.12, 1.64, 0.1, 0.46, 2.3], [1.06, 1.7, 0.14, 2.3, 2.4], [1, 1.76, 0.18, 2.4, 2.5]]) K.block('plaster', s * p, s * q, f - x, f, y0, y1, { col: y0 === 0.46 ? '#c5bfae' : EDGE, sides: 'lrftu' });
    K.sheet(K.m('plaster'), [s * 1.22, f - 0.115], [s * 1.54, f - 0.115], 0.75, 2.05, [0, -1], [0, 0, 0.1, 0.4], '#9f9887');      // sunk panel of the pilaster
    K.curl('plaster', [s * 0.62, f - 0.02, 3.2], [s, 0], 1.25, 26, 330, 0.12, 0.1, { col: '#cbc5b4', n: 12, tip: 0.5, bend: 1.5 }); K.curl('plaster', [s * 1.32, f - 0.02, 3.06], [s, 0], 0.62, 40, 320, 0.1, 0.08, { col: '#cbc5b4', n: 9, tip: 0.5, bend: 1.4 });
    K.block('plaster', s * 1.3, s * 1.62, f + 0.55, f + 0.85, 0, 2.62, { col: G, sides: 'lrfb', solid: 1 });
  }
  for (const [x, y0, y1, o] of [[0.1, 2.72, 2.82, 0.04], [0.18, 2.82, 2.92, 0.1], [0.24, 2.92, 3.02, 0.16]]) K.block('plaster', -w - o, w + o, f - x, f + 0.55, y0, y1, { col: EDGE, sides: 'lrftu' });
  K.sweep('plaster', Array.from({ length: 15 }, (_, i) => { const t = Math.PI * i / 14; return [-Math.cos(t) * 0.88, f - 0.03, 1.72 + Math.sin(t) * 0.88]; }), 0.1, 0.12, { col: '#cbc5b4' });      // moulding round the arch
  for (let i = 0; i <= 8; i++) { const t = Math.PI * (0.06 + 0.88 * i / 8); K.sweep('plaster', [[0, f + 0.03, 3.36], [Math.cos(t) * 0.56, f + 0.03, 3.36 + Math.sin(t) * 0.52]], 0.09, 0.07, { col: '#cbc5b4', size: (q) => 0.4 + 0.75 * q }); }      // scallop in the middle of the pediment
  K.lathe('plaster', 0, f + 0.2, 4.0, [[0.16, 0], [0.2, 0.08], [0.09, 0.18], [0.12, 0.26], [0, 0.42]], { col: EDGE, n: 10 });
  { const Q = K.turn(0, f + 0.36, 2); lean(Q, -1.95, 1.95, -1.2, 2.72, 0, 3.24); K.sweep('plaster', [[-1.97, f + 0.42, 3.02], [1.97, f + 0.42, 3.02]], 0.16, 0.32, { col: EDGE }); K.block('wood', -1.75, 1.75, f + 0.95, f + 1.07, 2.56, 2.68, { col: DARK, sides: 'lrfbtu' }); for (const s of [-1, 1]) K.block('wood', s * 1.4, s * 1.52, f + 0.8, f + 1.35, 2.48, 2.6, { col: DARK, sides: 'lrfbtu' }); }
  K.floor(rect(-w, w, f, f + 0.6), 3);
  const low = { mat: 'plaster', col: '#c6bfad', t: 0.3 }; K.fence([[-2.8, f + 0.3], [-w, f + 0.3]], 1.3, low); K.fence([[-12.4, f + 0.3], [-10.85, f + 0.3]], 1.3, low); K.fence([[w, f + 0.3], [18, f + 0.3]], 1.3, low);

  // ---- planted strips, path to the stupa, stone benches
  K.ground('terra', [[1.52, 23.75], [7.2, 23.5], [7.2, 25.4], [1.52, 25.05]], 0.034);
  for (const [u, v] of [[-4.6, 11.5], [5.4, 13.2], [5.2, 20.6]]) { K.block('stone', u - 0.75, u + 0.75, v - 0.2, v + 0.2, 0.36, 0.46, { sides: 'lrfbtu', col: C.stone }); for (const s of [-1, 1]) K.block('stone', u + s * 0.5 - 0.09, u + s * 0.5 + 0.09, v - 0.15, v + 0.15, 0, 0.36, { col: C.stoneDark, sides: 'lrfb' }); K.wall(u - 0.75, u + 0.75, v - 0.2, v + 0.2, 0, 0.46); }
  for (const [u, v, s, k] of [[-3.6, 9.3, 0.85, 'sau'], [-7.4, 6.2, 1.05, 'xacu'], [-9.4, 13.2, 0.95, 'sau'], [-14.8, 4.6, 0.9, 'bang'], [3.7, 10.2, 0.75, 'sau'], [4.2, 17.6, 0.9, 'sau'], [12.8, 18.8, 0.85, 'xacu'], [13.6, 24.4, 0.8, 'lim'], [-2.6, 15.6, 0.3, 'tung'], [2.9, 21.6, 0.3, 'tung']]) K.tree(u, v, s, k);
  K.tree(15.2, 8.2, 1.5, 'da'); K.wall(14.5, 15.9, 7.5, 8.9, 0, 3);      // the old banyan
  // ---- outer walls along the lanes (what they look like is not known: plain plaster)
  K.fence([[16.05, 3.4], [16.6, 6], [17.1, 11], [18.2, 19], [18.1, 27.6], [18.05, 35.4]], 1.5, { mat: 'plaster', col: WALL, cap: 'slab', t: 0.26 }); K.fence([[-18.7, 1.2], [-19, 7.9]], 1.5, { mat: 'plaster', col: WALL, cap: 'slab', t: 0.26 });
}

// ================================================================ stupa of nine storeys (Cửu Phẩm Liên Hoa) and the little burner
function stupa(K) {
  const u = 9, v = 25, n = 9, o = { n: 8, flat: true, turn: Math.PI / 8, col: '#b3ad9d' }, q = Math.cos(Math.PI / 8);
  K.lathe('plaster', u, v, 0, [[1.98, 0], [1.98, 0.22], [1.86, 0.22], [1.84, 0.4], [1.72, 0.5], [1.62, 0.52]], { ...o, col: '#989282' });
  let y = 0.5; for (let i = 0; i < n; i++) {
    const h = i ? 1.36 - i * 0.075 : 1.75, r = 1.55 - i * 0.137, e = r + 0.2 - i * 0.007;
    K.lathe('plaster', u, v, y, [[r + 0.06, 0], [r + 0.06, 0.09], [r, 0.13], [r, h - 0.36], [r + 0.05, h - 0.32], [r + 0.12, h - 0.2], [e, h - 0.17], [e, h - 0.09], [r - 0.09, h]], { ...o, col: i % 2 ? '#aea897' : '#b8b2a2' });
    K.near(() => { for (let k = 0; k < 8; k++) { const a = Math.PI / 8 + k * Math.PI / 4, d = [Math.cos(a), Math.sin(a)]; K.curl('plaster', [u + d[0] * (e - 0.14), v + d[1] * (e - 0.14), y + h - 0.16], d, 0.3 - i * 0.012, 12, 112, 0.1, 0.09, { col: '#a19b8a', n: 2, tip: 0.3 }); } });
    if (i) K.near(() => { for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, d = [Math.cos(a), Math.sin(a)], m = r * q + 0.014, s = r * 0.2; K.sheet(K.m('plaster'), [u + d[0] * m - d[1] * s, v + d[1] * m + d[0] * s], [u + d[0] * m + d[1] * s, v + d[1] * m - d[0] * s], y + 0.24, y + h - 0.46, d, [0, 0, 0.1, 0.1], '#8b8575'); } });      // shallow panels
    y += h;
  }
  K.lathe('plaster', u, v, y, [[0.42, 0], [0.5, 0.12], [0.3, 0.3], [0.16, 0.36], [0.27, 0.56], [0.24, 0.74], [0.1, 0.86], [0.14, 0.98], [0.04, 1.2], [0, 13 - y]], { col: '#aaa493', n: 10 }); K.wall(u - 1.55, u + 1.55, v - 1.55, v + 1.55, 0, 4);
  // small arched door in the base, on the side of the avenue
  const D = K.turn(u - 1.55 * q, v, 3); D.panel('plaster', [-0.52, -0.16], [0.52, -0.16], [0, -1], arch(0, 1.04, 0.5, 1.45, 'round', 8), { t: 0.2, col: '#c4beae', holes: [arch(0.17, 0.87, 0.52, 1.42, 'round', 8)] }); D.panel('plain', [-0.4, -0.02], [0.4, -0.02], [0, -1], arch(0, 0.8, 0.5, 1.42, 'round', 8), { t: 0.01, col: '#2c241c', both: false, rim: false });
  // burner tower beside it: about 2.5 m high
  const b = [12.2, 26]; K.lathe('plaster', ...b, 0, [[0.72, 0], [0.72, 0.3], [0.58, 0.4], [0.58, 1.35], [0.76, 1.46], [0.76, 1.54], [0.42, 1.72], [0.42, 2.02], [0.58, 2.1], [0.58, 2.16], [0.2, 2.34], [0.1, 2.38], [0.14, 2.46], [0, 2.62]], { col: '#aba594', n: 4, flat: true, turn: Math.PI / 4 }); K.wall(b[0] - 0.5, b[0] + 0.5, b[1] - 0.5, b[1] + 0.5, 0, 2.4);
  K.panel('plain', [b[0] - 0.2, b[1] - 0.425], [b[0] + 0.2, b[1] - 0.425], [0, -1], arch(0, 0.4, 0.52, 0.92, 'round', 8), { t: 0.01, col: '#26201a', both: false, rim: false });
  K.ground('terra', circle(u, v, 2.6, 16), 0.0375);
}

// ================================================================ the yard and the houses along its sides
/** Long corridor open to the yard: timber columns, along its back wall a white plinth with nine arhats. */
function corridor(K, L, D) {
  const c = D / 2 - 0.85, H = slim(K, c).hall({ u0: -L / 2 + 0.2, u1: L / 2 - 0.2, v0: -c, v1: c, base: 0.34, lip: 0.4, H: 2.45, bays: 7, rows: [0, 1], r: 0.13, wood: '#8a6248', front: 'open', back: 'plaster', left: 'plaster', right: 'plaster', wallCol: C.lime, altar: false, steps: [], roof: { type: 'gable', over: 0.85, overU: 0.02, h: 1.75, col: C.tileOld, ridgeCol: C.limeDark, ends: 0, seg: 6, rw: 0.22, rh: 0.26 } });
  K.block('plaster', -L / 2 + 0.4, L / 2 - 0.4, c - 1.15, c - 0.15, H.Y, H.Y + 0.78, { col: C.white, sides: 'lrft', solid: 1 }); K.block('plaster', -L / 2 + 0.36, L / 2 - 0.36, c - 1.2, c - 0.15, H.Y + 0.72, H.Y + 0.82, { col: C.lime, sides: 'lrftu' });
  K.near(() => { for (let i = 0; i < 9; i++) { const k = hash(i, L); seated(K, (i - 4) * (L - 2.4) / 8.4, c - 0.66, H.Y + 0.82, 1.12 + k * 0.08, { robe: ['#9a7a3a', '#8a3a26', '#a5853f'][i % 3], skin: '#b89a5c', shawl: ['#7d2c1c', '#a8863e', '#80331f'][i % 3] }); } });
}
function yard(K) {
  K.ground('lane', rect(-12.9, 11.7, 27.9, 50), 0.03, YARD);
  corridor(K.turn(14.6, 46.6, 3), 22, 6.8); corridor(K.turn(-15.85, 36.8, 1), 24, 6.9);
  // ---- houses in the strip along the left lane, one behind the other, low walls with little gates between them
  { const [a, b, c, d] = [-18.7, -13, 8.6, 12.4]; for (const u of [a, (a + b) / 2, b]) for (const v of [c, d]) K.post(u, v, 0, 2.75, 0.13); for (const v of [c, d]) K.block('wood', a - 0.3, b + 0.3, v - 0.07, v + 0.07, 2.55, 2.75, { col: DARK, sides: 'lrfbtu' }); K.roof4(-19.3, -12.4, 8, 13, 2.45, 1.5, { type: 'gable', col: C.tileOld, ridgeCol: C.limeDark, ends: 0, seg: 6, rw: 0.18, rh: 0.22 }); K.ground('cement', rect(a - 0.4, b + 0.4, c - 0.4, d + 0.4), 0.034); K.floor(rect(-19.3, -12.4, 8, 13), 3.2); }
  house(K.turn(-15.85, 19, 0), 6.9, 7.6, { H: 2.9, rise: 1.9, col: C.tileOrange, windows: [-1.9, 1.9] });
  house(K.turn(-15.95, 53.55, 0), 6.6, 8.5, { H: 2.8, rise: 1.9, col: C.tile, windows: [-1.9, 1.9] });
  for (const [a, b] of [[13, 15.4], [22.6, 24.9]]) { const m = (a + b) / 2; for (const [p, q] of [[a, m - 0.62], [m + 0.62, b]]) K.fence([[-18.9, p], [-18.9, q]], 1.5, { mat: 'plaster', col: WALL, cap: 'slab', t: 0.26 }); for (const v of [m - 0.62, m + 0.62]) K.block('plaster', -19.08, -18.72, v - 0.16, v + 0.16, 0, 2.2, { col: WALL, solid: 1 }); K.art(ART.planks, [-18.9, m - 0.48], [-18.9, m + 0.48], 0.05, 2.05, [-1, 0], { both: true }); K.wall(-18.96, -18.84, m - 0.5, m + 0.5, 0, 2.1); }
  // ---- red-roofed building left of the avenue, low tiled building in the yard (use of both unknown: plain)
  house(K.turn(-6.8, 23.25, 1), 12.5, 8, { H: 3, rise: 2.1, col: C.tileNew, doors: [-3.4, 3.4], windows: [-5, 0, 5] });
  house(K.turn(-7.2, 40.2, 1), 8.2, 7.4, { H: 2.45, rise: 1.75, col: C.tileOld, windows: [-2.4, 2.4] });
  // ---- garden bed with a curved wall of balusters, flag pole, glazed jars, bonsai
  const g = [-6.6, 32.9], R = 2.35; K.prism('stone', circle(...g, R, 20), 0, 0.2, { col: C.stoneDark, topMat: 'ong', topCol: '#6e6a50' }); K.wall(g[0] - R * 0.8, g[0] + R * 0.8, g[1] - R * 0.8, g[1] + R * 0.8, 0, 1.1);
  K.near(() => {
    for (let i = 0; i < 9; i++) { const p = (k) => { const a = -2.2 + k * 0.42; return [g[0] + Math.cos(a) * R * 0.95, g[1] + Math.sin(a) * R * 0.95]; }; K.rail(p(i), p(i + 1), 0.2, 0.55, { every: 9, postCol: C.lime, posts: i % 4 === 0 }); }
    for (const [u, v, s, k] of [[0, 0.1, 0.36, 'tung'], [-1.1, 0.9, 0.13, 'sau'], [1, 1, 0.12, 'bang'], [0.9, -0.9, 0.14, 'sau'], [-0.8, -1, 0.2, 'chuoi']]) K.tree(g[0] + u, g[1] + v, s, k, 0.2);
    for (const [u, v] of [[-4.9, 47.3], [5.2, 47.3], [9.6, 34.2]]) { K.lathe('plain', u, v, 0.03, [[0.24, 0], [0.42, 0.25], [0.5, 0.55], [0.42, 0.82], [0.3, 0.9], [0.36, 0.96], [0.32, 0.98], [0.27, 0.9], [0, 0.86]], { col: '#5d3420', n: 12 }); K.lathe('plain', u, v, 0.72, [[0.482, 0], [0.45, 0.07], [0.4, 0.12]], { col: '#a5672f', n: 12 }); K.wall(u - 0.42, u + 0.42, v - 0.42, v + 0.42, 0, 1.2); }
    for (const [u, v, k] of [[-3.1, 45.6, 'tung'], [3.4, 45.6, 'sau'], [3.1, 30.4, 'bang']]) K.pot(u, v, 0.03, 0.95, { plant: k, size: 0.15, col: hash(u, v) < 0.5 ? '#9a9484' : '#a8593e' });
  });
  K.lathe('plain', -3.1, 34.9, 0, [[0.22, 0], [0.22, 0.3], [0.06, 0.3], [0.03, 8], [0.08, 8.06], [0, 8.18]], { col: '#c0c2c0', n: 8 }); K.wall(-3.25, -2.95, 34.75, 35.05, 0, 3);
  for (const [u, v, s, k] of [[7.6, 31.6, 1.05, 'xacu'], [8.4, 43.2, 0.95, 'sau'], [-9.8, 47.2, 0.55, 'sau'], [14.6, 31.6, 1.1, 'xacu'], [-10.6, 34.8, 0.7, 'sau']]) K.tree(u, v, s, k);
}

// ================================================================ the halls: front hall, second hall, connecting hall, upper hall (thượng điện), back hall
function halls(K) {
  const U0 = -12.4, U1 = 11.4, R = { type: 'gable', overU: 0.02, ridgeCol: '#a39b89', rw: 0.26, rh: 0.32 }, W = { wallCol: '#ddd7c6', left: 'plaster', right: 'plaster', altar: false, steps: [], wood: DARK, lip: 0.35, baseMat: 'ong', baseCol: OCHRE };
  // ---- front hall: seven bays of dark panel doors and two narrow end bays of white plaster, on a platform with seven steps
  const A = K.hall({ ...W, u0: -12.05, u1: 11.05, v0: 50.95, v1: 56.85, base: 1.1, H: 2.75, bays: [1.5, 2.9, 2.9, 2.9, 2.9, 2.9, 2.9, 2.9, 1.5], rows: [0, 0.24, 0.68, 1], front: ['plaster', 'doors', 'doors', 'doors', null, 'doors', 'doors', 'doors', 'plaster'], back: ['plaster', 'plaster', 'plaster', null, null, null, 'plaster', 'plaster', 'plaster'], roof: { ...R, over: 1.15, h: 1.95, col: '#7d4837', ends: 0.62, seg: 12, sag: 0.16 } });
  K.block('ong', U0, U1, 50, 50.56, 0, 1, { col: OCHRE, sides: 'lrf' }); K.block('stone', U0 - 0.02, U1 + 0.02, 49.96, 50.56, 0.98, 1.1, { col: C.stoneDark, topMat: 'terra', sides: 'lrftu' }); K.floor(rect(U0, U1, 50, 50.6), 1.1); K.wall(U0, U1, 50, 50.6, -0.2, 0.75); K.stairs(A.us[3], A.us[6], 50, 1.1, { mat: 'stone', col: C.stoneDark, cheek: 0.36 });
  for (const s of [-1, 1]) { const u = (s < 0 ? A.us[0] + A.us[1] : A.us[8] + A.us[9]) / 2, e = s < 0 ? -12.05 - 0.152 : 11.05 + 0.152; K.art(ART.tho, [u - 0.52, 50.935], [u + 0.52, 50.935], 1.95, 2.99, [0, -1], { col: '#efe8da' }); K.art(ART.tho, [e, 53.3], [e, 54.5], 4.15, 5.35, [s, 0], { col: '#efe8da' }); }
  for (const s of [-1, 1]) { const u = (s < 0 ? A.us[4] + 0.3 : A.us[5] - 0.3); K.art(ART.doors, [u, 51.1], [u, 52.2], 1.2, 3.4, [-s, 0]); K.block('wood', u + s * 0.012, u + s * 0.09, 51.1, 52.2, 1.14, 3.42, { col: DARK, sides: 'lrfbt', solid: 1 }); }
  // ---- second hall, a step higher; between the two a covered gutter; its side bays hold altars, the middle is a passage
  K.block('stone', U0 + 0.2, U1 - 0.2, 57.24, 58.76, 0.9, 1.1, { col: C.stoneDark, sides: 't', topMat: 'terra' }); K.floor(rect(U0, U1, 57.1, 58.8), 1.1); K.floor(rect(U0, U1, 56.8, 59.2), 4.3); for (const [a, b] of [[U0 + 0.2, U0 + 0.5], [U1 - 0.5, U1 - 0.2]]) K.block('plaster', a, b, 57, 59, 0, 3.75, { col: WALL, solid: 1, sides: 'lrfb' });
  const B = K.hall({ ...W, u0: -12.05, u1: 11.05, v0: 59.1, v1: 64, base: 1.3, H: 2.75, bays: 5, rows: [0, 0.5, 1], front: ['plaster', null, null, null, 'plaster'], back: ['plaster', 'plaster', null, 'plaster', 'plaster'], roof: { ...R, over: 1.1, h: 2.25, col: C.tileOld, ends: 0, seg: 8 } });
  // ---- upper hall, the highest roof
  const T = K.hall({ ...W, u0: -6.4, u1: 3.8, v0: 71.2, v1: 76.1, base: 1.6, H: 3.2, bays: [3, 4.2, 3], rows: [0, 0.3, 1], r: 0.18, front: ['plaster', null, 'plaster'], back: 'plaster', roof: { ...R, over: 1, h: 2.6, col: C.tile, ends: 0, seg: 6 } });
  // ---- connecting hall: its roof runs into the slopes of the halls before and behind it; steps down to the light wells on both sides
  const c = -1, a = 3.1, w = 3.5, ye = 3.68, rise = 1.75, y = (t) => ye + rise * t ** 1.12, cut = (r, half, z) => half * Math.max(0, (z - r.y) / r.h) ** (1 / 1.12), va = (z) => 65.1 - cut(B.roof, 3.55, z), vb = (z) => 70.2 + cut(T.roof, 3.45, z), tc = lin(C.tile);
  for (const s of [-1, 1]) {
    const at = (d) => (x, t) => { const z = y(t); return K.X(c + s * w * (1 - t), va(z) + (vb(z) - va(z)) * x, z - d); }; K.m('tiled').grid(at(0), 6, 6, { face: [0, 1, 0], col: (x, t) => tc.map(q => q * (0.88 + 0.14 * hash(Math.round(x * 6), Math.round(t * 6), s))), uv: (x, t) => [x * 5, t * 3.3] }); K.m('wood').grid(at(0.13), 4, 3, { face: [0, -1, 0], col: lin(C.limDark), uv: (x, t) => [t * 4, x * 6] });
    K.sheet(K.m('plain'), [c + s * w, va(ye)], [c + s * w, vb(ye)], ye - 0.13, ye, [s, 0], null, C.limeDark);
    const u = c + s * a; for (const v of [64.6, 66.85, 68.35, 70.6]) K.post(u, v, 1.3, 3.7, 0.14); K.block('wood', u - 0.08, u + 0.08, 64, 71, 3.46, 3.66, { col: DARK, sides: 'lrtu' });
    for (const [p, q] of [[64.1, 66.85], [68.35, 71.1]]) { K.panel('plaster', [u + s * 0.1, p], [u + s * 0.1, q], [s, 0], [[0, 1.28], [q - p, 1.28], [q - p, 3.67], [0, 3.67]], { t: 0.2, col: WALL }); K.wall(u - 0.1, u + 0.1, p, q, 1.3, 3.8); }
    K.turn(u + s * 0.35, 67.6, s < 0 ? 3 : 1).stairs(-0.75, 0.75, 0, 1.3, { mat: 'brick', cheek: 0.2 });
    K.fence(s < 0 ? [[-12.3, 64.6], [-14.5, 83.4]] : [[11.2, 64.6], [11, 83.4]], 1.7, { mat: 'plaster', col: WALL, cap: 'slab', t: 0.26 });
  }
  K.sweep('plaster', [[c, va(ye + rise), ye + rise - 0.06], [c, vb(ye + rise), ye + rise - 0.06]], 0.22, 0.28, { col: '#a39b89' }); K.block('ong', c - a - 0.35, c + a + 0.35, 64.3, 70.95, 0, 1.2, { col: OCHRE, sides: 'lr' }); K.block('stone', c - a - 0.38, c + a + 0.38, 64.39, 70.81, 1.18, 1.3, { col: C.stoneDark, topMat: 'terra', sides: 'lrt' }); K.floor(rect(c - a - 0.35, c + a + 0.35, 64.3, 71), 1.3); K.wall(c - a - 0.35, c + a + 0.35, 64.3, 70.9, -0.2, 0.95); K.floor(rect(c - a, c + a, 64, 71.2), 4.4);
  // ---- little courts behind, back hall (closed; no picture)
  K.ground('lane', [[-12.3, 65], [11.3, 65], [11.1, 83.4], [-14.4, 83.4]], 0.03, YARD);
  house(K.turn(-1.8, 86.55, 0), 26, 7.3, { H: 3.3, rise: 2.2, over: 0.9, col: C.tileOld, doors: [-8, -4, 0, 4, 8], windows: [-10.6, 10.6], base: 0.4 });

  // ---- inside: altars that rise in steps, carved and gilt boards between the columns
  K.near(() => {
    const frieze = (u0, u1, v, y0, y1, n) => K.art(ART.dragon, [u0, v], [u1, v], y0, y1, [0, -1], { count: n, both: true });
    for (let i = 3; i < 6; i++) frieze(A.us[i] + 0.2, A.us[i + 1] - 0.2, A.vs[2] - 0.1, 3.25, 3.85, 4); for (const u of [A.us[3] + 0.2, A.us[6] - 0.55]) K.art(ART.altar, [u, A.vs[2] - 0.1], [u + 0.35, A.vs[2] - 0.1], 1.2, 3.25, [0, -1], { both: true });
    for (const s of [-1, 1]) { tiers(K, -0.5 + s * 7.25, 56.7, 1.1, 5, [[0, 0], [5, 0.62], [3, 0.95]], 0.48); tiers(K, -0.5 + s * 8.1, 63.85, 1.3, 4.6, [[0, 0], [3, 0.8]]); K.altar(-0.5 + s * 7.25, 54.1, 1.1, 2.2); }
    frieze(T.us[1] + 0.25, T.us[2] - 0.25, T.vs[1] - 0.1, 4.05, 4.65, 5); tiers(K, c - 0.3, 75.95, 1.6, 9.4, [[0, 0], [7, 0.62], [5, 0.8], [3, 1.2]], 0.66, 0.4); K.altar(c - 0.3, 72.3, 1.6, 2.6);
  });
}

export default function build(K) {
  slim(K); street(K); gate(K); avenue(K); stupa(K); yard(K); halls(K);
  K.info(6.6, -1.2, 1.2, 'Đọc về chùa Mía', 'Chùa Mía (Sùng Nghiêm tự)', 'chuamia');
}
