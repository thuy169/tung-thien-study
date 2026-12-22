// Đình Đông Sàng (Đường Lâm), near Chùa Mía. No photograph of it is known: the outlines come from OpenStreetMap, the orange-red tiled roofs and the
// light brick yard from a satellite picture. Everything else is the plain local type of a communal house, without ornaments of its own.
// u: right, v: into the yard; (0, 0) is the middle of the entrance.
import { C } from './kit.js';
import { lin } from '../townkit.js';

export const WORDS = [['ĐÌNH ĐÔNG SÀNG', '#7d2a1c', '#e3bd63']];
const rect = (a, b, c, d) => [[a, c], [b, c], [b, d], [a, d]];

/** Where a slope of a kit roof has the height Y: edge = v of its eaves, half = depth of the slope (with its sign), curve as given to the roof. */
export const slopeAt = (roof, edge, half, curve = 1.12) => (Y) => edge + half * Math.min(1, Math.max(0, (Y - roof.y) / roof.h) ** (1 / curve)) * 1.02;
/** Tiled roof with its ridge along v that runs into other roofs: v0(Y) and v1(Y) tell where it ends at the height Y. Eaves from u0 to u1 at y, ridge h higher. */
export function saddle(K, u0, u1, y, h, v0, v1, { col = C.tile, ridgeCol = C.limeGrey, rw = 0.24, rh = 0.32 } = {}) {
  const m = (u0 + u1) / 2, w = (u1 - u0) / 2, sl = Math.hypot(w, h), Y = (t) => y + h * t ** 1.08, c = lin(col), at = (g, down) => (s, t) => K.X(m + g * w * (1 - t), v0(Y(t)) + (v1(Y(t)) - v0(Y(t))) * s, Y(t) - down);
  for (const g of [-1, 1]) {
    K.m('tiled').grid(at(g, 0), 4, 6, { col: c, face: [0, 1, 0], uv: (s, t) => [(v0(Y(t)) + (v1(Y(t)) - v0(Y(t))) * s) / 1.2, t * sl / 1.2] });
    K.m('wood').grid(at(g, 0.13), 1, 3, { col: lin(C.limDark), face: [0, -1, 0], uv: (s, t) => [t * sl, s * 4] });
    K.sheet(K.m('plain'), [m + g * w, v0(y)], [m + g * w, v1(y)], y - 0.13, y, [g, 0], null, C.limeDark);
  }
  K.sweep('plaster', [[m, v0(y + h), y + h - 0.06], [m, v1(y + h), y + h - 0.06]], rw, rh, { col: ridgeCol });
}
/** The two small gables of a 'dao' roof with its ridge along u (eaves v0…v1, ridge R long round the middle u = m), closed with upright planks. The kit only
 *  draws the outer side; this adds the inner one and, with plain, an outer one without carving (for a roof with gable: null). */
export function gableBoards(K, roof, m, R, v0, v1, { plain = false, tg = 0.55, curve = 1.12, n = 4 } = {}) {
  const c = (v0 + v1) / 2, half = (v1 - v0) / 2, W = K.m('wood'), col = lin(C.limDark), Q = (i, s) => { const t = tg + (1 - tg) * i / n; return [s * (half * (1 - t) + (i ? 0 : 0.36)), roof.y + roof.h * t ** curve - (i ? 0.02 : 0.35)]; };
  const side = (u, e) => { const N = K.dir(e, 0), f = [N[0], 0, N[1]], X = (q) => K.X(u, c + q[0], q[1]); for (let i = 0; i < n; i++) { const [a, b, d, g] = [Q(i, -1), Q(i, 1), Q(i + 1, 1), Q(i + 1, -1)]; W.tri(X(a), X(b), X(d), a, b, d, col, f); if (i < n - 1) W.tri(X(a), X(d), X(g), a, d, g, col, f); } };
  for (const g of [-1, 1]) { side(m + g * (R / 2 - Math.min(0.3, R * 0.1) - 0.02), -g); if (plain) side(m + g * (R / 2 - 0.08), g); }
}
/** Foot and upper edge that stand out from a plastered wall between A and B which looks to n. */
export function edging(K, A, B, n, y0, y1, col = C.limeGrey) {
  const L = Math.hypot(B[0] - A[0], B[1] - A[1]), d = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], W = K.sub(...A, ...d), s = -d[1] * n[0] + d[0] * n[1];
  for (const [a, b, out] of [[y0, y0 + 0.38, 0.06], [y1 - 0.16, y1, 0.08], [y1 - 0.24, y1 - 0.16, 0.04]]) W.block('plaster', 0, L, -s * 0.02, s * out, a, b, { col, sides: 'lrfbtu' });
}

export default function build(K) {
  const wood = C.lim, wall = { left: 'plaster', right: 'plaster', wallCol: C.lime };
  // ---- yard of light brown bricks; the way in from the street, round the end of the town's grey wall
  const light = [1.02, 1.24, 1.3]; K.ground('lane', rect(-6.8, 11.8, 0.1, 37.2), 0.034, light); K.ground('lane', [[-2.2, 0.1], [2.2, 0.1], [1.8, -4.4], [-4.4, -8.2], [-9.4, -6.4], [-5.2, -2.6]], 0.027, light);

  // ---- entrance between two square pillars, low brick walls round the plot (its long house on the right belongs to the map of the town)
  for (const s of [-1, 1]) {
    const sq = (prof) => K.lathe('plaster', s * 2.3, 0, 0, prof.map(([a, y]) => [a * Math.SQRT2, y]), { col: C.lime, n: 4, flat: true, turn: Math.PI / 4 });
    sq([[0.31, 0], [0.31, 0.34], [0.25, 0.4], [0.25, 2.12], [0.29, 2.18], [0.33, 2.24], [0.33, 2.36], [0.27, 2.4], [0, 2.6]]); K.wall(s * 2.3 - 0.26, s * 2.3 + 0.26, -0.26, 0.26, 0, 2.6);
  }
  const low = { mat: 'brick', col: [1.7, 1.55, 1.4], cap: 'slab', t: 0.24 };
  K.fence([[-6.3, 0], [-2.56, 0]], 1.3, low); K.fence([[2.56, 0], [11.8, 0], [11.7, 15.7]], 1.3, low); K.fence([[12.3, 29.1], [12, 47], [11.4, 60.4], [-10.8, 60.4], [-12.6, 27.3]], 1.3, low);

  // ---- two low side halls on the left, looking into the yard; the front one newer
  const side = (v, len, dep, u, front, col, rows) => {
    const T = K.turn(u, v, 1), a = len / 2 - 0.35, b = dep / 2 - 0.85;
    T.hall({ u0: -a, u1: a, v0: -b, v1: b, base: 0.3, lip: 0.5, H: 2.5, bays: 5, rows, r: 0.13, wood, front, back: 'plaster', ...wall, altar: false, steps: [], roof: { type: 'gable', over: 0.85, overU: 0.03, h: 2, col, ends: 0, rh: 0.28, seg: 12 } });
    edging(T, [-a, b], [a, b], [0, 1], 0.3, 2.8); for (const s of [-1, 1]) edging(T, [s * (a + 0.14), -b], [s * (a + 0.14), b], [s, 0], 0.3, 2.8);
  };
  side(20.7, 12.8, 7, -9.85, 'open', C.tile, [0, 0.27, 0.73, 1]); side(6.75, 13.9, 7.7, -10.1, ['plaster', 'doors', 'open', 'doors', 'plaster'], C.tileOrange, [0, 1]);

  // ---- main hall: five bays, panel doors in the middle three (the middle one stands open), four slopes with curled corners
  const H = K.hall({ u0: -7, u1: 7.1, v0: 37.9, v1: 45.8, base: 0.5, H: 3.4, bays: [2.6, 2.85, 3.3, 2.85, 2.6], r: 0.18, wood, front: ['plaster', 'doors', 'open', 'doors', 'plaster'], back: ['plaster', 'plaster', 'open', 'plaster', 'plaster'], ...wall, altar: false, steps: [1, 2, 3], roof: { over: 1.5, h: 3.4, ridge: 10.6, gable: null, lift: 0.8, out: 0.3, col: C.tileOrange, rw: 0.3, rh: 0.42 } });
  gableBoards(K, H.roof, 0.05, 10.6, 36.4, 47.3, { plain: true }); const [, u1, u2, u3, u4] = H.us, top = H.top;
  for (const [a, b] of [[-7, u1], [u4, 7.1]]) edging(K, [a, 37.9], [b, 37.9], [0, -1], H.Y, top); for (const [a, b] of [[-7, u2], [u3, 7.1]]) edging(K, [a, 45.8], [b, 45.8], [0, 1], H.Y, top);
  edging(K, [-7, 37.9], [-7, 45.8], [-1, 0], H.Y, top); edging(K, [7.1, 37.9], [7.1, 45.8], [1, 0], H.Y, top);
  K.near(() => {
    K.board([u2 + 0.35, 37.7], [u3 - 0.35, 37.7], 2.72, 3.24, [0, -1], 0);
    for (const s of [-1, 1]) { const u = s < 0 ? u2 + 0.24 : u3 - 0.24, leaf = [u - s * 0.03, u + s * 0.03, 38.05, 38.95, 0.62, 2.85]; K.block('wood', ...leaf, { col: C.limDark, solid: 1, sides: 'lrfbtu' }); for (const t of [38.1, 38.53]) for (const [a, b] of [[0.75, 1.55], [1.65, 2.7]]) K.block('wood', u - s * 0.045, u - s * 0.02, t, t + 0.37, a, b, { col: wood, sides: 'lrfbtu' }); }
  });

  // ---- sanctuary behind it (three bays) and the narrow stem that joins the two
  const B = K.hall({ u0: -3.5, u1: 3.3, v0: 53, v1: 58.3, base: 0.5, lip: 0.75, H: 2.9, bays: [1.7, 3.4, 1.7], rows: [0, 0.7, 1], r: 0.15, wood, front: ['plaster', 'open', 'plaster'], back: 'plaster', ...wall, steps: [], roof: { over: 1.2, h: 2.4, ridge: 4.4, gable: null, lift: 0.6, out: 0.22, col: C.tile, rh: 0.32, curls: 0.9 } });
  gableBoards(K, B.roof, -0.1, 4.4, 51.8, 59.5, { plain: true }); edging(K, [-3.5, 58.3], [3.3, 58.3], [0, 1], B.Y, B.top); for (const [u, s] of [[-3.5, -1], [3.3, 1]]) edging(K, [u, 53], [u, 58.3], [s, 0], B.Y, B.top);
  K.prism('brick', rect(-2.2, 2.2, 46.62, 52.24), 0, H.Y, { topMat: 'terra', floor: 1 }); K.wall(-2.2, 2.2, 46.62, 52.24, -0.2, 0.15); K.floor(rect(-2, 2, 45.8, 53), 3.9);
  for (const s of [-1, 1]) { K.panel('plaster', [s * 1.96, 45.8], [s * 1.96, 53], [s, 0], [[0, H.Y], [7.2, H.Y], [7.2, 3.2], [6.1, 2.93], [1.45, 2.93], [1.45, 3.08], [0, 3.95]], { t: 0.24, col: C.lime }); K.wall(s * 1.72, s * 1.96, 45.8, 53, H.Y, 3); edging(K, [s * 1.96, 46.7], [s * 1.96, 52.2], [s, 0], H.Y, 2.9); }
  for (const [v, y] of [[47.26, 2.86], [51.86, 2.62]]) K.block('wood', -1.72, 1.72, v - 0.13, v + 0.13, y, y + 0.22, { col: wood, sides: 'fbu' });      // beams that carry the valleys between the roofs
  saddle(K, -2.35, 2.35, 2.86, 1.25, slopeAt(H.roof, 47.3, -5.45), slopeAt(B.roof, 51.8, 3.85), { col: C.tile });

  // ---- trees seen from above: dark crowns at the front right and at the back left
  for (const [u, v, z, k] of [[9, 6, 1.05, 'xacu'], [8.2, 11.6, 0.8, 'sau'], [-10.2, 32.4, 0.95, 'sau'], [-10.9, 41, 1.05, 'xacu']]) K.tree(u, v, z, k);
  K.info(2.9, 34.4, 1.2, 'Đọc về đình Đông Sàng', 'Đình Đông Sàng', 'dinhdongsang');
}
