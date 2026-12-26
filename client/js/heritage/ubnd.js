// Trụ sở HĐND – UBND phường Sơn Tây và cả phía bắc phố Phó Đức Chính, from the corner of Phố Lê Lợi (left) to the long concrete building (right).
// u: right (east), v: into the plots; (0, 0) = middle of the main vehicle gate. Footprints: OpenStreetMap; heights, bays and colours: read off street pictures;
// the backs and the houses far behind (6, 7, 8 below) are kept plain because no picture shows them.
import { C, ART, arch } from './kit.js';
import { artSub, TILE_M } from './art.js';
import { hash, lin, Mesher } from '../townkit.js';
import { PAT, patUV } from '../landkit.js';
import { treeGeometry } from '../nature.js';

/** Words on boards: [text, background or null, colour]. */
export const WORDS = [['HĐND – UBND PHƯỜNG SƠN TÂY', '#c01f1a', '#ffd93a']];

const WALL = '#ecdca8', DEEP = '#dfc588', TRIM = '#f3efe2', OCHRE = '#cda56a', EAVE = '#efece2', TILE = '#a84f38', RIDGE = '#8d4433', CAP = '#7d3a2c', STAIN = '#a29c8b', PINK = '#cf9a8a', BARK = '#7b6d5c', WET = '#cfc7ae';
const both = [-1, 1], range = (n) => Array.from({ length: n }, (_, i) => i), rect = (a, b, c, d) => [[a, c], [b, c], [b, d], [a, d]], box = (s0, s1, y0, y1) => [[s0, y0], [s1, y0], [s1, y1], [s0, y1]];

export default function* build(K) {      // (step by step: Town.steps)
  K.info(-3.9, -0.9, 1.2, 'Đọc về trụ sở UBND phường', 'Trụ sở UBND phường Sơn Tây', 'ubnd');
  const L = new Mesher(); K.S.leaf = L;      // leaves of hedges and shrubs: cards of the leaf sheet all town trees share
  for (const part of [ground, fences, gateA, portal, mainHouse, longHouse, behind, yardB, gabledHouse, shedHouse, gallery, plants]) { part(K); yield; }
  if (L.p.length) { const o = L.build(K.ctx.SH.tree, { cast: false }); o.name = 'ubnd-leaves'; K.ctx.root.add(o); }
}

// ------------------------------------------------------------------ small tools
/** Moulding along a path (its outer side is on the right hand of the way); prof = [[how far out, height], …] from bottom to top, mitred at the corners. */
function band(K, mat, path, prof, { col = TRIM, closed = false } = {}) {
  const n = path.length, e = closed ? n : n - 1, m = K.m(mat), k = TILE_M[mat] || 1, c = lin(col);
  const N = range(e).map(i => { const a = path[i], b = path[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[1] - a[1]) / l, (a[0] - b[0]) / l]; });
  const at = (i, o) => { const q = N[closed ? (i + e - 1) % e : Math.max(0, i - 1)], r = N[closed ? i % e : Math.min(e - 1, i)], s = o / (1 + q[0] * r[0] + q[1] * r[1]), p = path[i % n]; return [p[0] + (q[0] + r[0]) * s, p[1] + (q[1] + r[1]) * s]; };
  for (let i = 0, along = 0; i < e; i++) {
    const L = Math.hypot(path[(i + 1) % n][0] - path[i][0], path[(i + 1) % n][1] - path[i][1]), d = K.dir(...N[i]);
    for (let j = 0; j < prof.length - 1; j++) { const [o0, y0] = prof[j], [o1, y1] = prof[j + 1]; m.quad(K.X(...at(i, o0), y0), K.X(...at(i + 1, o0), y0), K.X(...at(i + 1, o1), y1), K.X(...at(i, o1), y1), [along / k, y0 / k, (along + L) / k, y1 / k], c, [d[0] * (y1 - y0), o0 - o1, d[1] * (y1 - y0)]); }
    along += L;
  }
}
const ledge = (y0, y1, p) => [[0, y0], [p * 0.5, y0 + 0.03], [p, y0 + (y1 - y0) * 0.45], [p, y1], [0, y1 + 0.02]];
/** The frame that runs along a wall from A to B (left to right for someone who stands outside): a along the wall, −b outside. */
const along = (K, A, B) => { const l = Math.hypot(B[0] - A[0], B[1] - A[1]); return [K.sub(...A, (B[0] - A[0]) / l, (B[1] - A[1]) / l), l]; };

/** What fills an opening: a flat picture at depth b (frame of the wall). */
const GREEN = [1.5, 1.75, 1.6], BROWN = [0.95, 0.5, 0.4];
function pane(G, kind, s0, s1, y0, y1, b) {
  const n = [0, -1], A = [s0, b], B = [s1, b], lou = artSub(ART.louvre, 0.13, 0.5, 0.87, 0.98);
  if (kind === 'lou') G.sheet(G.S.pat, A, B, y0, y1, n, patUV(PAT.louvre), GREEN);
  else if (kind === 'brown') G.sheet(G.m('art'), A, B, y0, y1, n, lou, BROWN);
  else if (kind === 'white') G.sheet(G.m('art'), A, B, y0, y1, n, lou, [2.4, 2.4, 2.3]);
  else if (kind === 'door') G.art(ART.doors, A, B, y0, y1, n, { col: [1.1, 0.95, 0.85] });
  else if (kind === 'dark') G.sheet(G.m('plain'), A, B, y0, y1, n, null, '#23211e');
  else { const [a, c, d, e] = patUV(PAT.curtain), w = (d - a) / 4, h = (e - c) / 4; G.sheet(G.S.pat, A, B, y0, y1, n, [a, c, a + w * Math.max(2, Math.min(4, Math.round((s1 - s0) / 0.55))) + 0.002, c + h * Math.max(2, Math.min(4, Math.round((y1 - y0) / 0.7))) + 0.004], kind === 'green' ? [0.22, 0.42, 0.36] : kind === 'smoke' ? [0.19, 0.15, 0.11] : kind === 'pale' ? [0.95, 0.98, 0.92] : [0.3, 0.31, 0.28]); }
}
/** Wall from A to B (left → right from outside), y0 … y1, with real openings: [middle, width, foot, head, kind, how] — how: 'open' = louvred leaves folded back beside dark glass, 'bare' = no frame, 'ac' = air conditioner under it. */
function wall(K, A, B, y0, y1, ops = [], { col = WALL, mat = 'plaster', t = 0.2, frame = OCHRE, solid = 1, sill = TRIM, fw = 0.13 } = {}) {
  const [G, L] = along(K, A, B), n = [0, -1], H = ops.map(([s, w, a, b]) => [s - w / 2, s + w / 2, a, b]);
  G.panel(mat, [0, 0], [L, 0], n, box(0, L, y0, y1), { t, col, both: false, rim: true, holes: H.map(h => box(...h)) });
  if (solid) G.wall(0, L, 0, 0.3, y0, y1);
  ops.forEach(([, w, , , kind, how], i) => {
    const [a, b, lo, hi] = H[i], door = lo < y0 + 0.5; pane(G, how === 'open' ? 'glass' : kind, a, b, lo, hi, t - 0.03);
    if (how === 'open') for (const [p, q] of [[a - w * 0.48, a], [b, b + w * 0.48]]) { G.block('plain', p, q, -0.075, -0.02, lo, hi, { col: '#1f3f36', sides: 'lrtu' }); pane(G, kind, p, q, lo, hi, -0.077); }
    if (how !== 'bare') { const f = fw, o = door ? 0 : f, p = 0.05; if (how !== 'open') G.panel('plaster', [0, -p], [L, -p], n, door ? [[a - f, lo], [a, lo], [a, hi], [b, hi], [b, lo], [b + f, lo], [b + f, hi + f], [a - f, hi + f]] : box(a - f, b + f, lo - o, hi + f), { t: p, col: frame, both: false, holes: door ? [] : [box(a, b, lo, hi)] });
      if (!door && sill) G.block('plaster', a - f - 0.08, b + f + 0.08, -0.16, 0, lo - o - 0.09, lo - o + 0.02, { col: sill, sides: 'lrftu' }); }
    if (how === 'ac') ac(G, (a + b) / 2 + 0.1, 0, lo - 0.75);
  });
  return [G, L];
}
/** Outdoor part of an air conditioner on a wall that stands on b. */
function ac(G, s, b, y) { G.near(() => { G.block('plain', s - 0.4, s + 0.4, b - 0.38, b - 0.06, y, y + 0.55, { col: '#dcdcd6' }); G.panel('plain', [s - 0.4, b - 0.385], [s + 0.4, b - 0.385], [0, -1], range(10).map(i => [0.3 + Math.cos(i * 0.628) * 0.2, y + 0.275 + Math.sin(i * 0.628) * 0.2]), { t: 0, col: '#4b4f50', both: false, rim: false }); }); }
/** Walls round a closed outline; the points go to the right along the front, then back. ops(i) = openings of side i. */
const ring = (K, pts, y0, y1, ops, o) => pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; wall(K, p, q, y0, y1, ops ? ops(i, Math.hypot(q[0] - p[0], q[1] - p[1])) : [], o); });
/** n windows evenly along L metres. */
const row = (L, n, w, lo, hi, kind, how, a = 0) => range(n).map(i => [a + (i + 0.5) * (L - a) / n, w, lo, hi, kind, how]);
/** Horizontal joints cut into the plaster of a ground floor, leaving the openings out. */
function grooves(G, L, y0, y1, ops, col = '#c2a873') { G.near(() => { for (let y = y0; y < y1; y += 0.42) { let s = 0; const cut = ops.filter(o => o[2] - 0.15 < y && o[3] + 0.16 > y).map(o => [o[0] - o[1] / 2 - 0.15, o[0] + o[1] / 2 + 0.15]).sort((a, b) => a[0] - b[0]); for (const [a, b] of [...cut, [L, L]]) { if (a > s + 0.05) G.sheet(G.m('plain'), [s, -0.006], [a, -0.006], y, y + 0.035, [0, -1], null, col); s = b; } } }); }
/** Flat white eaves: a slab with a lower lip, a dirty edge and the ceiling under it. */
function eaves(F, a0, a1, b0, b1, y, h = 0.34, col = EAVE) { F.block('plaster', a0, a1, b0, b1, y, y + h, { col, sides: 'lrfbu' }); F.block('plaster', a0 - 0.07, a1 + 0.07, b0 - 0.07, b1 + 0.07, y + h - 0.1, y + h, { col: '#d8d2c0', sides: 'lrfbtu' }); }
const HIP = { type: 'dao', lift: 0, out: 0, curve: 1, curls: 0, ends: 0, sag: 0, tg: 0.8, seg: 6, soffit: false, col: TILE, ridgeCol: RIDGE, gable: 'plaster', rw: 0.24, rh: 0.2 };
/** Square column with foot and head. */
function column(F, a, b, y0, y1, w = 0.42, col = WALL, solid = 1) { const h = w / 2; F.block('plaster', a - h, a + h, b - h, b + h, y0, y1, { col, sides: 'lrfb', solid }); for (const [p, q, g] of [[y0, y0 + 0.22, 0.05], [y1 - 0.2, y1 - 0.08, 0.05]]) F.block('plaster', a - h - g, a + h + g, b - h - g, b + h + g, p, q, { col: TRIM, sides: 'lrfbtu' }); }

/** Leaf cards over a surface: P = middle, N = the way it looks (world), s = size. */
function card(K, u, v, y, n, s, k, sheet = [0, 0.5]) {
  const c = K.X(u, v, y), d = K.dir(n[0], n[1]), a = hash(c[0], c[2], y) * 6.28, l = Math.hypot(d[0], d[1], n[2]) || 1, N = [d[0] / l, n[2] / l, d[1] / l], T = Math.abs(N[1]) > 0.9 ? [1, 0, 0] : [N[2], 0, -N[0]], tl = Math.hypot(...T), t = T.map(x => x / tl), w = [N[1] * t[2] - N[2] * t[1], N[2] * t[0] - N[0] * t[2], N[0] * t[1] - N[1] * t[0]], q = 0.35 * (hash(a, 3) - 0.5), V = (e, f) => { const x = (Math.cos(a) * e - Math.sin(a) * f) * s / 2, z = (Math.sin(a) * e + Math.cos(a) * f) * s / 2; return c.map((o, i) => o + t[i] * x + w[i] * z + N[i] * (0.05 + q * x)); };
  const g = k * (0.8 + hash(a, 7) * 0.4), col = [0.62 * g, 0.86 * g, 0.44 * g], [e, f] = sheet, U = [[e + 0.006, f + 0.006], [e + 0.494, f + 0.006], [e + 0.494, f + 0.494], [e + 0.006, f + 0.494]], P = [V(-1, -1), V(1, -1), V(1, 1), V(-1, 1)], up = [N[0], N[1] + 0.35, N[2]];
  for (const i of [0, 1, 2, 0, 2, 3]) K.S.leaf.vert(P[i], up, U[i], col);
}
/** Clipped hedge along a path of [u, v] points, w thick, up to height h; ragged: how loose it is. */
function hedge(K, path, w, h, { y0 = 0.05, k = 0.8, solid = 1, size = 0.62 } = {}) {
  for (let i = 0; i < path.length - 1; i++) {
    const [G, L] = along(K, path[i], path[i + 1]), o = w / 2 - 0.1, c = lin('#24401c'), m = K.m('plain'), up = h - 0.1; if (L < 0.3) continue;
    m.quad(G.X(0, -o, y0), G.X(L, -o, y0), G.X(L, -o * 0.8, up), G.X(0, -o * 0.8, up), null, c, [...G.dir(0, -1).slice(0, 1), 0, G.dir(0, -1)[1]]); m.quad(G.X(0, o, y0), G.X(L, o, y0), G.X(L, o * 0.8, up), G.X(0, o * 0.8, up), null, c, [G.dir(0, 1)[0], 0, G.dir(0, 1)[1]]); G.flat(0, L, -o * 0.8, o * 0.8, up, '#2f5223');
    for (const s of both) m.quad(G.X(s < 0 ? 0 : L, -o, y0), G.X(s < 0 ? 0 : L, o, y0), G.X(s < 0 ? 0 : L, o * 0.8, up), G.X(s < 0 ? 0 : L, -o * 0.8, up), null, c, [G.dir(s, 0)[0], 0, G.dir(s, 0)[1]]);
    const n = Math.max(2, Math.round(L / (size * 0.7))), rows = Math.max(1, Math.round((h - y0) / (size * 0.72)));
    for (let j = 0; j < n; j++) { const s = (j + 0.5) * L / n; for (let r = 0; r < rows; r++) { const y = y0 + (r + 0.5) * (h - y0) / rows + (hash(j, r, 5) - 0.5) * 0.12; card(G, s + (r % 2) * 0.2, -w / 2 + 0.04, y, [0, -1, 0.25], size, k * (0.62 + 0.42 * (r + 1) / rows)); if ((j + r) % 2) card(G, s, w / 2 - 0.04, y, [0, 1, 0.25], size * 1.25, k * (0.62 + 0.42 * (r + 1) / rows)); } card(G, s, (hash(j, 9) - 0.5) * w * 0.5, h - 0.06, [0, 0, 1], size * 1.15, k * 1.12); }
    for (const g of both) for (let r = 0; r < rows * 2; r++) card(G, g < 0 ? 0.02 : L - 0.02, (hash(r, i, 4) - 0.5) * w * 0.6, y0 + (r + 0.5) * (h - y0) / rows / 2, [g, 0, 0.25], size, k * (0.7 + 0.35 * r / rows / 2));
    if (solid) G.wall(0, L, -w / 2 + 0.12, w / 2 - 0.12, 0, Math.max(1, h));
  }
}
/** Round clipped shrub. */
function ball(K, u, v, r, { y = 0.12, k = 0.95, solid = 1 } = {}) { K.near(() => K.blob('plain', u, v, y + r * 0.82, [r * 0.72, r * 0.7, r * 0.72], { col: '#27471d', n: 6, k: 3 })); const n = Math.round(14 + r * 12); for (let i = 0; i < n; i++) { const t = 1 - 1.75 * (i + 0.5) / n, a = i * 2.4, q = Math.sqrt(1 - t * t); card(K, u + Math.cos(a) * q * r * 0.86, v + Math.sin(a) * q * r * 0.86, y + r * 0.82 + t * r * 0.8, [Math.cos(a) * q, Math.sin(a) * q, t], r * 0.95, k * (0.8 + t * 0.25)); } if (solid) K.wall(u - r * 0.6, u + r * 0.6, v - r * 0.6, v + r * 0.6, 0, r * 1.7); }
/** Bed with a stone kerb; grass on top. */
function bed(K, pts, h = 0.13, top = 'lawn', col = [0.92, 0.95, 0.85]) { K.prism('stone', pts, 0, h, { col: '#b9b5a9', topMat: top, topCol: col, floor: 1 }); }

/** Royal palm: a stout pale trunk with a green shaft under the crown. The crown is the town's palm (the royal one if this copy knows it). H = height of the foot of the fronds. */
let ROYAL; const royal = () => { if (ROYAL === undefined) try { const g = treeGeometry('cauvua'); g.computeBoundingBox(); ROYAL = g.boundingBox.max.y; } catch { ROYAL = 0; } return ROYAL; };
function palm(K, u, v, H, r = 0.3) {
  if (royal()) { K.tree(u, v, (H + 1.4) / ROYAL, 'cauvua'); return; }
  const top = H, e = [u + (hash(u, 1) - 0.5) * 0.5, v + (hash(v, 2) - 0.5) * 0.4], at = (t) => [u + (e[0] - u) * t, v + (e[1] - v) * t, top * t];
  crown(K, e[0], e[1], top);
  K.tube('stone', [[u, v, -0.05], at(0.03), at(0.12), at(0.35), at(0.6), at(0.86)], r, { col: '#c9c2b2', n: 9, size: (t) => [1.45, 1.12, 0.95, 1.04, 0.95, 0.72][Math.round(t * 5)] }); K.tube('plain', [at(0.855), at(0.93), at(1.005)], r * 0.8, { col: '#6f9448', n: 8, size: (t) => 1 - 0.45 * t });
  K.wall(u - r, u + r, v - r, v + r, 0, 3);
}
/** Crown of a royal palm: long arching fronds, each with two rows of hanging leaflets. */
function crown(K, u, v, y, len = 4.5, n = 17) {
  const P = [0.506, 0.506], m = 6, put = (p, N, U, c) => K.S.leaf.vert(p, N, U, c);
  for (let i = 0; i < n; i++) {
    const a = i * 2.39996 + u, up = [1.15, 0.72, 0.3][i % 3] - hash(i, u) * 0.18, L = len * (0.86 + hash(i, v) * 0.24), c = Math.cos(a), s = Math.sin(a), pt = []; let q = up, r = 0.12, h = y - 0.12;
    for (let j = 0; j <= m; j++) { pt.push([r, h, q]); r += Math.cos(q) * L / m; h += Math.sin(q) * L / m; q -= 0.17 + j * 0.075; }
    for (let j = 0; j < m; j++) for (const g of both) {
      const W = (k) => 0.3 + 0.62 * Math.sin(Math.PI * Math.min(1, 0.12 + k / m * 0.92)), X = (k, o) => { const [r0, h0] = pt[k], w = o * W(k), dr = w * 0.35; return K.X(u + c * (r0 + dr) - s * g * w * 0.86, v + s * (r0 + dr) + c * g * w * 0.86, h0 - w * 0.62); }, U = (k, o) => [P[0] + 0.488 * (0.06 + 0.88 * ((k + i * 0.37) % 3) / 3), P[1] + 0.488 * (0.5 + o * 0.46)], kk = 0.8 + 0.35 * hash(i, j) - (i % 3 === 2 ? 0.12 : 0), col = [0.4 * kk, 0.6 * kk, 0.31 * kk], k0 = j, k1 = j + 1, d = K.dir(c * 0.25 - s * g * 0.3, s * 0.25 + c * g * 0.3), N = [d[0], 0.86, d[1]];
      const u0 = U(k0, 0)[0], u1 = u0 + 0.14, Q = [[X(k0, 0), [u0, P[1] + 0.25]], [X(k1, 0), [u1, P[1] + 0.25]], [X(k1, 1), [u1, P[1] + 0.02]], [X(k0, 1), [u0, P[1] + 0.02]]]; for (const t of [0, 1, 2, 0, 2, 3]) put(Q[t][0], N, Q[t][1], col);
    }
  }
}
/** Red flag hanging from a thin staff that leans over the pavement. */
function droop(K, u, v, y, h = 1.5, lean = -0.35) { K.near(() => { K.tube('plain', [[u, v - lean * 0.6, y - 1.6], [u, v + lean, y + h]], 0.018, { col: '#d8d4c8', n: 4, size: () => 1 }); const c = lin('#c9211c'), N = K.dir(0.3, -1), P = (s, t) => K.X(u + 0.03 + s * (0.1 + 0.3 * Math.sin(t * 2.3)) + 0.04 * Math.sin(t * 7 + u), v + lean * (1 - t * 0.4) - 0.02 - 0.075 * Math.sin(s * 8 + t * 2) * (0.3 + t), y + h - 0.04 - t * (1.18 - s * 0.42) - s * 0.12); for (const g of both) K.m('plain').grid(P, 5, 3, { col: (s) => c.map(x => x * (0.62 + 0.45 * Math.abs(Math.sin(s * 8 + 0.6)))), face: [N[0] * g, 0, N[1] * g] }); }); }
/** Lamp post with globes. */
function lamp(K, u, v, H = 5.1, n = 5) {
  const c = '#2f4a46'; K.lathe('plain', u, v, 0, [[0.2, 0], [0.2, 0.12], [0.12, 0.2], [0.13, 0.7], [0.07, 0.85], [0.05, H - 0.5], [0.09, H - 0.42], [0.04, H - 0.3], [0.03, H]], { col: c, n: 7 }); K.wall(u - 0.12, u + 0.12, v - 0.12, v + 0.12, 0, 3);
  const globe = (a, b, y) => { K.blob('plain', a, b, y, [0.2, 0.2, 0.2], { col: '#f1efe6', n: 8, k: 5 }); K.glow(a, b, y, { halo: 1.2, pool: y > H ? 1 : 0 }); }; globe(u, v, H + 0.18); for (let i = 0; i < n; i++) { const a = i * 6.283 / n + 0.4, e = [u + Math.cos(a) * 0.62, v + Math.sin(a) * 0.62]; globe(...e, H - 0.18); K.near(() => K.sweep('plain', [[u, v, H - 0.7], [(u + e[0]) / 2, (v + e[1]) / 2, H - 0.68], [...e, H - 0.4]], 0.035, 0.035, { col: c, caps: false })); }
}

// ------------------------------------------------------------------ ground: grey slabs before the fence, yards, beds
const CORNER = [[-43.4, 5.4], [-45.7, 6.4], [-47.4, 8.6], [-49, 12], [-50.6, 15.6]], PORT = [[-50.1, 19.6], [-52, 27.2]], SIDE = [[-52.7, 28.9], [-54.1, 33], [-54.5, 38.6], [-53.3, 41.4], [-50.8, 43.9], [-47, 45.6], [-24.1, 64.6]];      // (Street View, May 2026, and satellite)
function ground(K) {
  K.ground('stone', [[-59.1, 4.6], [-39.8, 0.5], [-16.2, -4.3], [8.2, -3.8], [41.2, -3.2], [78.2, -3.5], [123.4, -4.2], [123.5, 0.1], [73, 0.6], [41, 0.8], [7, 0.1], [-17, -0.3], [-29.2, 2.5], ...CORNER, ...PORT, ...SIDE, [-24.1, 66.6], [-53, 49], [-61, 41.2], [-67.4, 34.6]], 0.022, '#c3c2bf');
  // yard of the ward offices, the yard behind the second gate, the yard before the long building
  K.ground('cement', [[-10, -0.2], [7, 0.1], [40.9, 0.8], [40.9, 46], [41.2, 46.2], [38.5, 68.6], [37, 71.7], [35, 72.4], [10.5, 71.9], ...SIDE.slice().reverse(), ...PORT.slice().reverse(), ...CORNER.slice().reverse(), [-29.2, 2.5], [-17, -0.3]], 0.024, '#d2cfc6');
  K.ground('cement', [[40.9, 0.8], [77.6, 0.5], [77.6, 62], [41, 46]], 0.024, '#dad5c9'); K.ground('cement', [[77.6, 0.5], [124, -0.1], [125, 14.4], [117.5, 43], [94.9, 48.8], [77.6, 62]], 0.024, '#c9b9ac');
  // closed walls at the back and between the plots
  K.fence([[-24.1, 64.6], [10.5, 71.9], [35.4, 72.7], [37, 71.6]], 2.1, { mat: 'plaster', col: WALL, cap: 'slab', t: 0.2 });
  K.fence([[40.9, 1], [40.9, 46]], 2.3, { mat: 'plaster', col: '#efdfae', cap: 'slab', t: 0.2 }); K.fence([[77.7, 0.6], [78.2, 18.2]], 1.9, { mat: 'plaster', col: '#e9e5da', cap: 'slab', t: 0.18 }); K.fence([[76.4, 58.6], [75.4, 64]], 1.9, { mat: 'plaster', col: '#e0dccf', cap: 'slab', t: 0.18 }); K.fence([[86, 58.6], [95, 48.9], [115.3, 43.6]], 1.9, { mat: 'plaster', col: '#cfcabb', cap: 'slab', t: 0.18 });
  // marked places for cars
  for (let i = 0; i < 6; i++) K.ground('plain', rect(16 + i * 2.6, 16.09 + i * 2.6, 9.2 + i * 0.1, 13.4 + i * 0.1), 0.05, '#dcdad2'); for (let i = 0; i < 7; i++) K.ground('plain', rect(41.6, 46, 18.4 + i * 2.7, 18.49 + i * 2.7), 0.05, '#dcdad2');
}

// ------------------------------------------------------------------ fences
/** Cream pillar with a small brown roof between two white curled ends, white frame and hooks on the side to the street. a = place along the fence, b = 0 its middle line. */
function pillar(G, a, H = 2.15, w = 0.42, { col = '#ecd694', trim = TRIM, cap = CAP, deco = 1, back = 0 } = {}) {
  const e = w / 2, k = H - 0.44, m = G.m('tiled'), c = lin(cap); G.block('plaster', a - e, a + e, -e, e, 0, H - 0.04, { col }); G.block('plaster', a - e - 0.05, a + e + 0.05, -e - 0.05, e + 0.05, 0, 0.16, { col, sides: 'lrfbt' }); G.wall(a - e, a + e, -e, e, 0, H);
  for (const s of both) {
    m.quad(G.X(a + s * (e + 0.15), -e - 0.02, k), G.X(a + s * (e + 0.15), e + 0.02, k), G.X(a + s * (e - 0.06), e + 0.02, H - 0.02), G.X(a + s * (e - 0.06), -e - 0.02, H - 0.02), [0, 0, 0.35, 0.3], c, [...G.dir(s, 0).slice(0, 1), 0.5, G.dir(s, 0)[1]]); G.flat(a + s * e, a + s * (e + 0.15), -e, e, k, trim, -1);
    for (const f of both) { const q = f * (e + 0.055), o = [[e - 0.09, k - 0.05], [e + 0.17, k - 0.05], [e + 0.17, k + 0.03], [e + 0.05, k + 0.2], [e + 0.03, H], [e - 0.09, H]].map(([x, y]) => [e + 0.2 + s * x, y]); G.panel('plaster', f < 0 ? [a - e - 0.2, q] : [a - e - 0.2, q], [a + e + 0.2, q], [0, f], o, { t: 0.05, col: trim, both: false, rim: f < 0 }); }
  }
  G.near(() => { const s = (x0, x1, y0, y1, f) => G.sheet(G.m('plain'), [a + x0, f * (e + 0.012)], [a + x1, f * (e + 0.012)], y0, y1, [0, f], null, trim); for (const f of back ? both : [-1]) if (deco) { const t = k - 0.14; for (const g of both) { s(g * (e - 0.06), g * e, 0.74, t, f); s(g * 0.07, g * (e - 0.05), t - 0.05, t, f); s(g * 0.07, g * 0.12, t - 0.22, t - 0.05, f); s(g * 0.1, g * (e - 0.09), t - 0.27, t - 0.22, f); } s(-e, e, 0.72, 0.8, f); s(-e + 0.08, e - 0.08, 0.28, 0.52, f); } });
}
/** Iron panel between two pillars, from a0 to a1 along the fence: spears, a rail, a row of rings at the foot. */
function grille(G, a0, a1, y0, y1, col = [8, 8.4, 8.4], rings = 1, b = 0) {
  const L = a1 - a0, n = Math.max(1, Math.round(L / 2.1)), P = patUV(PAT.spikes), Q = patUV(PAT.scroll), h = Q[3] - Q[1], r = rings ? 0.24 : 0, c = col.map(x => x * 0.26);
  for (let i = 0; i < n; i++) { G.sheet(G.S.pat, [a0 + i * L / n, b], [a0 + (i + 1) * L / n, b], y0 + r, y1, [0, -1], [P[0], P[1] + (P[3] - P[1]) * 0.06, P[2], P[3]], col); if (r) for (const f of [0, 1]) G.sheet(G.S.pat, [a0 + (i + f / 2) * L / n, b], [a0 + (i + f / 2 + 0.5) * L / n, b], y0, y0 + r + 0.02, [0, -1], [Q[0], Q[1] + h * 0.015, Q[2], Q[1] + h * 0.385], c); }
  if (r) for (let i = 0; i < n; i++) G.sheet(G.S.pat, [a0 + i * L / n, b - 0.004], [a0 + (i + 1) * L / n, b - 0.004], y1 - 0.42, y1 - 0.22, [0, -1], [Q[0], Q[1] + h * 0.015, Q[2], Q[1] + h * 0.385], c);
  G.near(() => { for (const y of [y0 + r + 0.01, ...(r ? [y1 - 0.45] : []), y1 - 0.2]) G.block('plain', a0, a1, b - 0.018, b + 0.018, y, y + 0.035, { col: '#9aa0a0', sides: 'fbt' }); });
}
/** Plinth of small grey stone blocks, both faces (the stone skin at two fifths of its size). */
function blocks(G, a0, a1, h) { const m = G.m('stone'), c = lin('#9b9fa3'), k = 0.42; for (const f of both) { const d = G.dir(0, f); m.quad(G.X(a0, f * 0.12, 0), G.X(a1, f * 0.12, 0), G.X(a1, f * 0.12, h), G.X(a0, f * 0.12, h), [a0 / k, 0.03, a1 / k, 0.03 + h / k], f < 0 ? c.map(x => x * 0.5) : c, [d[0], 0, d[1]]); }
  G.near(() => { const M = G.m('stone'), o = G.X(0, 0, 0), g = lin('#a3a7ab'), H = h / 3; for (let r = 0; r < 3; r++) for (let s = a0, i = 0; s < a1 - 0.05; i++) { const l = 0.26 + 0.42 * hash(o[0] + i, o[2], r), e = a1 - s - l < 0.2 ? a1 : s + l, q = 0.55 + 0.75 * hash(o[2] + i, o[0], r + 5); G.sheet(M, [s + 0.008, -0.133], [e - 0.008, -0.133], r * H + 0.01, (r + 1) * H - 0.006, [0, -1], [s, r * H, e, (r + 1) * H], g.map(x => x * q)); s = e; } }); }
/** Whole run of fence along a path: pillars every `step` metres, plinth of grey stone blocks, grilles. */
function run(K, path, { step = 2.55, ends = [1, 1], ...o } = {}) {
  const d = [0]; for (let i = 1; i < path.length; i++) d.push(d[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1])); const L = d.at(-1), n = Math.max(1, Math.round(L / step)), at = (s) => { let i = 1; while (i < d.length - 1 && d[i] < s) i++; const t = (s - d[i - 1]) / (d[i] - d[i - 1]); return [0, 1].map(k => path[i - 1][k] + (path[i][k] - path[i - 1][k]) * t); }, P = range(n + 1).map(i => at(L * i / n));
  for (let i = 0; i <= n; i++) {
    const [G, l] = along(K, P[Math.min(i, n - 1)], P[Math.min(i, n - 1) + 1]), a = i === n ? l : 0; if ((i || ends[0]) && (i < n || ends[1])) pillar(G, a, 2.15, 0.42, o); if (i === n) break;
    blocks(G, 0.2, l - 0.2, 0.55); G.block('plaster', 0.2, l - 0.2, -0.16, 0.16, 0.55, 0.6, { col: o.col || '#e2cf98', sides: 'fbt' }); grille(G, 0.2, l - 0.2, 0.62, 1.86); G.wall(0, l, -0.12, 0.12, 0, 1.9);
  }
  return P;
}
const PALE = { col: '#cdc2a2', trim: '#dcd6c4', cap: '#9b3f30' };
function fences(K) {
  const L = run(K, [...CORNER.slice().reverse(), [-29.2, 2.5], [-17, -0.3], [-10, -0.2], [-7.45, -0.1]], { ends: [1, 0] }), R = run(K, [[3.5, 0], [18, 0.3], [28, 0.5], [40.4, 0.8]], { ends: [0, 1] }); run(K, [[42.2, 0.8], [47.9, 0.8]], { ...PALE, ends: [1, 0] }); run(K, [[57.1, 0.8], [77.4, 0.5]], { ...PALE, ends: [0, 1] }); run(K, SIDE.slice().reverse(), { col: '#ece3cb', cap: '#e4dcc8', ends: [0, 1] }); hedge(K, SIDE.slice(0, 6).map(([u, v], i) => [u + [1.2, 1.2, 1.2, 0.8, 0.5, 0.4][i], v - [0, 0, 0.2, 0.9, 1.1, 1.2][i]]).reverse(), 0.8, 1.35, { k: 0.85 }); run(K, [[-50.6, 17.7], CORNER.at(-1)], { col: '#ece3cb', cap: '#e4dcc8', ends: [0, 0] });
  hedge(K, [[-48.7, 13.5], [-48.15, 12.1], [-46.6, 9], [-45.2, 7.25], [-43.2, 6.25], [-29, 3.25], [-16.9, 0.55], [-13.3, 0.55]], 0.85, 1.7, { size: 0.7 }); hedge(K, [[4.2, 1.1], [18, 1.35], [28, 1.55], [40.2, 1.85]], 0.8, 1.35, { k: 0.85 }); hedge(K, [[58.4, 1.9], [77, 1.6]], 0.6, 0.95, { k: 0.8 });
  for (const i of [3, 8, 12, 15, 18]) if (L[i]) droop(K, L[i][0], L[i][1] + 0.25, 2.1); for (const i of [6, 10, 14]) if (R[i]) droop(K, R[i][0], R[i][1] + 0.25, 2.1);
  // rails of the long building on a low stained plinth
  for (const [a, b] of [[78, 93.2], [98.9, 123.2]]) {
    const [G, l] = along(K, [a, 0.4 - (a - 78) * 0.012], [b, 0.4 - (b - 78) * 0.012]), n = Math.round(l / 2.4); G.block('plaster', 0, l, -0.16, 0.16, 0, 0.5, { col: STAIN, mat: 'wash' }); G.block('plaster', 0, l, -0.2, 0.2, 0.5, 0.58, { col: '#bdb7a6' }); grille(G, 0, l, 0.6, 1.72, [6.6, 6.8, 6.8], 0); G.wall(0, l, -0.16, 0.16, 0, 1.8);
    for (let i = 0; i <= n; i++) G.block('plain', i * l / n - 0.035, i * l / n + 0.035, -0.035, 0.035, 0.58, 1.8, { col: '#8b9091' });
  }
  for (const u of [80.4, 87, 100.5, 105, 109.6, 114, 119]) droop(K, u, 0.3, 1.8);
  // side of the last plot: a low wall with the same rails
  K.fence([[123.4, -0.1], [124.3, 14.2], [122.6, 20.5], [116.4, 43.2]], 1.7, { mat: 'plaster', col: '#cfcabb', cap: 'slab', t: 0.18 });
}
/** Iron leaf hinged at (u, v), closed it would run in the direction (du, dv); sheet below, spears above. */
function leaf(K, u, v, du, dv, L, h, { low = 0.72, y = 0.08, col = '#34383a', bar = [1.6, 1.7, 1.7] } = {}) {
  const l = Math.hypot(du, dv), G = K.sub(u, v, du / l, dv / l), o = { col }; for (const [a, b] of [[0, 0.07], [L - 0.07, L]]) G.block('plain', a, b, -0.03, 0.03, y, h, { ...o, sides: 'lrfbt' }); for (const [a, b] of [[y, y + 0.06], [low - 0.05, low], [h - 0.28, h - 0.24]]) G.block('plain', 0, L, -0.025, 0.025, a, b, { ...o, sides: 'fbtu' });
  G.block('plain', 0.07, L - 0.07, -0.01, 0.01, y + 0.06, low, { ...o, sides: 'fb' }); const P = patUV(PAT.spikes), n = Math.max(1, Math.round(L / 1.8)); for (let i = 0; i < n; i++) G.sheet(G.S.pat, [i * L / n, 0], [(i + 1) * L / n, 0], low, h + 0.08, [0, -1], [P[0], P[1] + (P[3] - P[1]) * 0.13, P[2], P[3]], bar);
  G.wall(0, L, -0.05, 0.05, 0, h);
}
/** Main gate: high pillars, a double iron gate (the right leaf stands open), the small gate beside it, guard house, red board. */
function gateA(K) {
  const big = { back: 1 }; for (const u of [-7.45, -5, -3.2, 3.2]) { pillar(K, u, u === -7.45 ? 2.2 : 2.62, 0.52, big); if (u > -7) { K.block('plaster', u - 0.17, u + 0.17, -0.17, 0.17, 2.58, 2.86, { col: '#b9b4a4' }); K.block('plaster', u - 0.24, u + 0.24, -0.24, 0.24, 2.86, 2.93, { col: '#a29c8c' }); } }
  blocks(K, -7.2, -5.25, 0.55); K.block('plaster', -7.2, -5.25, -0.16, 0.16, 0.55, 0.6, { col: '#e2cf98', sides: 'fbt' }); grille(K, -7.2, -5.25, 0.62, 1.86); K.wall(-7.4, -5, -0.12, 0.12, 0, 1.9);
  leaf(K, -2.92, 0.05, 1, 0, 2.9, 1.9); leaf(K, 2.92, 0.1, -0.3, 1, 2.9, 1.9); leaf(K, -4.72, 0.1, 0.12, 1, 1.42, 1.95);
  K.near(() => { for (const [x, c] of [[0, '#c4201b'], [0.09, '#e8c23a'], [0.36, '#e8c23a']]) K.block('plain', -7.15, -5.3, -0.2 - (x ? 0.004 : 0), -0.19, 0.95 + x, x ? 0.99 + x : 1.45, { col: c, sides: 'f' }); });
  // the red board with yellow letters on two posts behind the fence
  for (const u of [4.5, 7.7]) K.block('plain', u - 0.03, u + 0.03, -0.24, -0.18, 0.6, 3.1, { col: '#8d9294', sides: 'lrfb' }); K.block('plain', 3.95, 8.25, -0.3, -0.24, 2.12, 3.12, { col: '#c01f1a' }); K.block('plain', 3.95, 8.25, -0.304, -0.3, 2.12, 2.28, { col: '#24357e', sides: 'f' }); K.text([4.05, -0.306], [8.15, -0.306], 2.42, 2.98, [0, -1], 0);
  // guard house: white, broad flat slab, small red hipped roof on it
  wall(K, [-9.8, 3], [-5.9, 3], 0, 3, [], { col: '#f1eee4' }); wall(K, [-5.9, 3], [-5.9, 6.6], 0, 3, [[0.95, 0.9, 0.06, 2.25, 'dark', 'bare'], [2.5, 1.2, 1, 2.2, 'glass']], { col: '#f1eee4', frame: TRIM }); wall(K, [-5.9, 6.6], [-9.8, 6.6], 0, 3, [], { col: '#f1eee4' }); wall(K, [-9.8, 6.6], [-9.8, 3], 0, 3, [[1.8, 1.2, 1, 2.2, 'glass']], { col: '#f1eee4', frame: TRIM });
  K.block('plain', -5.99, -5.94, 3.5, 4.4, 0.2, 2.25, { col: '#46568a', sides: 'r' }); K.near(() => { for (const [a, b, c, d] of [[3.42, 3.5, 0.3, 2.33], [4.4, 4.48, 0.3, 2.33], [3.42, 4.48, 2.25, 2.33]]) K.block('plain', -5.95, -5.86, a, b, c, d, { col: '#dcd9cf', sides: 'lrfbtu' }); for (const [c, d] of [[0.45, 1.05], [1.2, 2.1]]) K.block('plain', -5.95, -5.925, 3.62, 4.28, c, d, { col: '#54659c', sides: 'rfbtu' }); K.block('plain', -5.94, -5.88, 4.27, 4.31, 1.08, 1.2, { col: '#c9c9c4', sides: 'lrfbtu' }); }); K.block('plaster', -10.9, -4.75, 1.9, 7.5, 2.95, 3.27, { col: '#f4f2ea' }); K.floor(rect(-10.9, -4.75, 1.9, 7.5), 3.27); K.block('stone', -9.85, -5.85, 2.95, 6.65, 0, 0.3, { col: '#a5a39b', sides: 'lrfb' });
  K.roof4(-10.3, -5.35, 2.5, 6.9, 3.27, 1.45, { ...HIP, type: 'hip', ridge: 0.6, col: '#8f3f33', seg: 6 });
}
/** Cream portal to Phố Lê Lợi with a small tiled roof; it stands open. A square pillar with a grey pointed cap on either side, and left of it, behind the fence, a big switched-off display in a gold frame on one round brown column, a gold crown on top. */
function portal(K) {
  const [G, L] = along(K, PORT[1], PORT[0]), W = L, wall = '#e9dcb6';      // from outside (Lê Lợi) the far end is on the left
  for (const a of [0.55, W - 0.55]) { G.block('plaster', a - 0.5, a + 0.5, -0.5, 0.5, 0, 5.6, { col: wall, solid: 1, sides: 'lrfb' }); G.block('stone', a - 0.56, a + 0.56, -0.56, 0.56, 0, 0.7, { col: '#9c9d9b' }); for (const f of both) G.block('plaster', a - 0.28, a + 0.28, f * 0.5, f * 0.55, 1.1, 4.3, { col: TRIM, sides: f < 0 ? 'lrftu' : 'lrbtu' }); }
  for (const a of [2.05, W - 2.05]) G.block('plaster', a - 0.24, a + 0.24, -0.3, 0.3, 0, 4, { col: '#c9a184', solid: 1, sides: 'lrfb' });
  G.block('plaster', 1, W - 1, -0.34, 0.34, 4, 4.35, { col: TRIM }); G.block('wash', 1, W - 1, -0.2, 0.2, 4.35, 5.25, { col: '#a77b62', sides: 'fb' }); G.block('plaster', -0.1, W + 0.1, -0.7, 0.7, 5.25, 5.6, { col: TRIM }); for (const f of both) G.panel('plaster', [1.6, f * 0.22], [W - 1.6, f * 0.22], [0, f], box(0, W - 3.2, 4.48, 5.12), { t: 0.02, col: '#c7a68f', both: false });
  G.roof4(-0.75, W + 0.75, -1.5, 1.5, 5.6, 1.65, { ...HIP, type: 'hip', tg: 1, col: '#b0523a' }); G.floor(rect(0, W, -0.6, 0.6), 5.6);
  for (const a of [-0.75, W + 0.75]) { G.block('plaster', a - 0.62, a + 0.62, 0.7, 1.94, 0, 2.95, { col: '#ece3c8', solid: 1, sides: 'lrfb' }); G.block('stone', a - 0.67, a + 0.67, 0.65, 1.99, 0, 0.5, { col: '#9c9d9b' }); G.block('plaster', a - 0.8, a + 0.8, 0.52, 2.12, 2.95, 3.12, { col: '#b8b4a6' }); G.lathe('stone', a, 1.32, 3.12, [[1.13, 0], [0.12, 0.62], [0, 0.7]], { col: '#8f8d84', n: 4, flat: true, turn: Math.PI / 4 }); G.sheet(G.m('plain'), [a - 0.09, 0.692], [a + 0.09, 0.692], 1.3, 2.4, [0, -1], null, '#57493f'); }
  const S = K.sub(-53.3, 41.5, 0.27, -0.963), w = 8.6, y0 = 4.3, y1 = 10.1, gold = '#c9a95e', o = { col: gold, sides: 'lrfbtu' };
  S.lathe('plain', 4.3, 0.35, 0, [[0.95, 0], [0.95, 0.5], [0.68, 0.5], [0.68, y0]], { col: '#9a5f34', n: 18 }); S.lathe('plain', 4.3, 0.35, y0 - 0.35, [[0.72, 0], [0.72, 0.3]], { col: gold, n: 18 }); S.wall(3.6, 5, -0.35, 1.05, 0, y0);
  S.block('plain', 0, w, 0, 0.75, y0, y1, o); S.block('plain', 0.2, w - 0.2, -0.03, 0, y0 + 0.28, y1 - 0.28, { col: '#77787a', sides: 'lrftu' });
  S.near(() => { for (let i = 1; i < 6; i++) { const a = 0.2 + (w - 0.4) * i / 6; S.sheet(S.m('plain'), [a - 0.012, -0.04], [a + 0.012, -0.04], y0 + 0.28, y1 - 0.28, [0, -1], null, '#6b6c6e'); } });
  // crown: a shallow boat between two feet, a small bar on it, scrolls at both ends of the frame
  const c = w / 2, B = (pts, col = gold) => S.panel('plain', [0, 0.3], [w, 0.3], [0, -1], pts.map(([a, y]) => [c + a, y1 + y]), { t: 0.12, col, both: true });
  for (const s of both) { B([[s * 1.5 - 0.3, 0], [s * 1.5 + 0.3, 0], [s * 1.5 + 0.2, 0.4], [s * 1.5 - 0.2, 0.4]]); B([[s * 3.55 - 0.5, 0], [s * 3.55 + 0.5, 0], [s * 3.55 + 0.35, 0.3], [s * 3.55 - 0.1, 0.42]]); }
  B([[-2, 0.38], [2, 0.38], [2.35, 0.85], [1.3, 0.62], [-1.3, 0.62], [-2.35, 0.85]]); B([[-1.1, 0.75], [1.1, 0.75], [1.1, 1], [0.8, 1], [0.8, 1.15], [-0.8, 1.15], [-0.8, 1], [-1.1, 1]]);
}

// ------------------------------------------------------------------ the main building (outline 4): 27.5 × 19.7 m, front wing on the left, two-storey gallery at the right end, portico to the west yard
function mainHouse(K) {
  const F = K.sub(-30.3, 4.9, 0.9743, 0.2254), W = 27.5, D = 19.7, B = 2, E = 7.55, y1 = 3.95, up = (s, k = 'lou', how, w = 1.2) => [s, w, 5.05, 6.85, k, how], down = (s, k = 'lou', w = 1.25) => [s, w, 1.15, 3, k];
  F.block('stone', -0.06, 24.66, -0.06, D + 0.06, 0, 0.5, { col: '#a7a59b', sides: 'l' }); F.floor(rect(0, W, 0, D), E);      // under the roof: keeps rain and camera out
  // left wing, three windows wide, ground floor with joints
  const lo = [1.6, 4.5, 7.4].map(s => down(s)), hi = [up(1.6), up(4.5, 'green', 'ac'), up(7.4)]; const [G, L] = wall(F, [0, 0], [9, 0], 0, E, [...lo, ...hi]); grooves(G, L, 0.7, 3.7, lo);
  G.block('plaster', -0.1, L + 0.1, -0.5, 0, y1, y1 + 0.16, { col: TRIM, sides: 'lrftu' }); G.block('stone', 0, L, -0.06, 0, 0, 0.5, { col: '#a7a59b', sides: 'lrft' }); for (const a of [0.02, L - 0.62]) G.block('plaster', a, a + 0.6, -0.12, 0, 0, E, { col: TRIM, sides: 'lrf' });
  wall(F, [9, 0], [9, B], 0, E);
  // middle, two metres back under the deep flat eaves
  const m = [2, 5, 8, 11, 14], a0 = m.map((s, i) => (i === 2 ? [s, 1.7, 0.32, 2.75, 'door'] : down(s))), [M, l] = wall(F, [9, B], [24.6, B], 0, E, [...a0, up(m[0], 'brown', 'ac'), up(m[1], 'brown', undefined, 0.85), up(m[2], 'lou'), up(m[3], 'lou', 'ac'), up(m[4], 'lou', 'open')]);
  grooves(M, l, 0.7, 3.7, a0); band(M, 'plaster', [[0, 0], [l, 0]], ledge(y1, y1 + 0.2, 0.16)); M.block('stone', 0, l, -0.06, 0, 0, 0.5, { col: '#a7a59b', sides: 'ft' }); for (const s of [3.5, 6.5, 9.5, 12.5]) M.block('plaster', s - 0.2, s + 0.2, -0.1, 0, 0.5, E, { col: DEEP, sides: 'lrf' }); M.block('stone', 6.9, 9.1, -1.1, 0, 0, 0.16, { col: '#b5b2a8', floor: 1 }); M.block('stone', 6.9, 9.1, -0.65, 0, 0.16, 0.32, { col: '#b5b2a8', floor: 1 });
  // gallery at the right end
  const c = 27.05; F.block('plaster', 24.5, W, B - 0.05, D, 0, 0.3, { col: '#c9c4b4', topMat: 'terra', floor: 1 }); F.block('plaster', 24.6, W, B, D, 3.7, 4, { col: TRIM, sides: 'lrfbu' }); F.block('terra', 24.6, W, B, D, 3.99, 4.01, { sides: 't' });
  for (const b of [B + 0.25, 5.8, 9.3, 12.8, 16.2, D - 0.25]) column(F, c, b, 0.3, E, 0.5, '#e8d49a'); column(F, 24.85, B + 0.02, 0.3, E, 0.5, '#e8d49a');
  wall(F, [24.6, B], [24.6, D], 0, E, [[2, 1.2, 0.32, 2.7, 'lou'], [5.5, 1.3, 1.15, 2.9, 'lou'], [9, 1.2, 0.32, 2.7, 'lou'], [12.5, 1.3, 1.15, 2.9, 'lou'], [15.8, 1.2, 0.32, 2.7, 'lou'], [2, 1.2, 4.05, 6.6, 'lou'], [5.5, 1.3, 5.05, 6.6, 'green'], [9, 1.2, 4.05, 6.6, 'lou'], [12.5, 1.3, 5.05, 6.6, 'green'], [15.8, 1.2, 4.05, 6.6, 'lou']], { col: '#ecc873' });
  for (const [p, q] of [[[c, B + 0.5], [c, D - 0.5]], [[25.1, B + 0.1], [c - 0.25, B + 0.1]]]) { const [Q, len] = along(F, p, q); Q.block('plaster', 0, len, -0.09, 0.09, 4, 4.72, { col: WALL, sides: 'fb' }); Q.block('plaster', 0, len, -0.14, 0.14, 4.72, 4.84, { col: TRIM, sides: 'fbtu' }); }
  // west side: bay with broad windows, then the portico of the main entrance, two storeys high
  const wd = (s, w, k, how) => [[s, w, 1.1, 3, k], [s, w, 5, 6.9, k, how]];
  const [V] = wall(F, [0, D], [0, 0], 0, E, [...wd(3.3, 1.8, 'lou'), [9.6, 2.2, 0.62, 3.1, 'door'], [7.6, 0.9, 1.2, 3, 'lou'], [11.6, 0.9, 1.2, 3, 'lou'], [9.6, 2.4, 4.9, 6.9, 'green'], ...wd(16.4, 2.6, 'green', 'ac')]);
  band(V, 'plaster', [[13.2, 0], [D, 0]], ledge(y1, y1 + 0.2, 0.45)); band(V, 'plaster', [[0, 0], [6, 0]], ledge(y1, y1 + 0.2, 0.3)); for (const [a, w] of [[D - 1, 1], [12.9, 0.8], [5.8, 0.7], [0, 0.6]]) V.block('plaster', a, a + w, -0.16, 0, 0, E, { col: TRIM, sides: 'lrf' });
  { const p0 = 6.6, p1 = 12.8, o = -3; V.block('stone', p0 - 0.2, p1 + 0.2, o - 0.35, 0, 0, 0.5, { col: '#a5a399', topMat: 'terra' }); V.block('stone', p0 - 0.24, p1 + 0.24, o - 0.39, 0, 0.5, 0.6, { col: '#c3c0b5', topMat: 'terra', floor: 1 }); V.wall(p0, p1, o - 0.2, 0, -0.2, 0.24); V.stairs(p0 + 0.6, p1 - 0.6, o - 0.39, 0.6, { col: '#b9b6ab' });
    for (const a of [p0 + 0.3, 8.5, 10.9, p1 - 0.3]) column(V, a, o, 0.6, E, 0.56, '#f1ecdd'); for (const [a, b] of [[p0 + 0.6, 8.2], [11.2, p1 - 0.6]]) V.block('plain', a, b, o - 0.12, o + 0.12, 3.5, 4.6, { col: '#5d3a2e' }); V.block('plaster', 8.8, 10.6, o - 0.1, o + 0.1, 3.7, 4.1, { col: TRIM }); V.block('plaster', p0, p1, o - 0.1, 0, 3.72, 4, { col: TRIM, sides: 'lru' }); }
  // back: plain, a few windows
  wall(F, [W - 2.9, D], [0, D], 0, E, [...row(24, 7, 1.2, 1.2, 2.9, 'lou', 'bare'), ...row(24, 7, 1.2, 5, 6.7, 'lou', 'bare')]);
  // eaves and roofs: a hipped roof over the whole house, a cross wing over the left front, a flat slab over the portico
  eaves(F, -0.95, 9.95, -1, D + 0.8, E); eaves(F, 9.9, W + 0.9, 0.7, D + 0.8, E - 0.001); eaves(F, -4.2, -0.8, 6.2, 13.8, E - 0.002);
  F.roof4(-0.9, W + 0.85, 0.75, D + 0.75, E + 0.34, 5.3, HIP); F.roof4(-0.9, 9.9, -0.95, 11, E + 0.342, 3, { ...HIP, along: 'v', ridge: 7 });
}

// ------------------------------------------------------------------ the L-shaped building (outline 5): arcade on the ground floor, end pavilion towards the street
function longHouse(K) {
  const F = K.sub(-3, 15, 0.9798, 0.2001), a0 = 2.6, a1 = 29, n = 9, D = 10.8, E = 7.5, w = (a1 - a0) / n, up = (s) => [s, 1.15, 5, 6.75];
  F.floor(rect(a0, 39.9, 0, D), E); F.floor(rect(a1, 39.9, -7, 16), E);
  // arcade: flat arches on square pillars; behind it doors and windows
  F.panel('plaster', [a0, 0], [a1, 0], [0, -1], box(0, a1 - a0, 0.3, E), { t: 0.36, col: WALL, back: DEEP, holes: [...range(n).map(i => arch(i * w + 0.28, (i + 1) * w - 0.28, 0.32, 2.75, 'low', 6, 0.5)), ...range(n).map(i => box((i + 0.5) * w - 0.6, (i + 0.5) * w + 0.6, 5, 6.75))] });
  const [G] = along(F, [a0, 0], [a1, 0]); range(n).forEach(i => { const s = (i + 0.5) * w; pane(G, i % 4 === 2 ? 'green' : 'lou', s - 0.6, s + 0.6, 5, 6.75, 0.2); G.panel('plaster', [0, -0.05], [w * n, -0.05], [0, -1], box(s - 0.74, s + 0.74, 4.86, 6.89), { t: 0.05, col: OCHRE, both: false, holes: [box(s - 0.6, s + 0.6, 5, 6.75)] }); G.block('plaster', s - 0.82, s + 0.82, -0.16, 0, 4.77, 4.88, { col: TRIM, sides: 'lrftu' }); });
  for (let i = 0; i <= n; i++) { G.wall(Math.max(0, i * w - 0.28), Math.min(n * w, i * w + 0.28), 0, 0.36, 0, 4); G.block('plaster', Math.max(0, i * w - 0.33), Math.min(n * w, i * w + 0.33), -0.05, 0, 2.62, 2.78, { col: TRIM, sides: 'lrftu' }); G.block('plaster', Math.max(0, i * w - 0.18), Math.min(n * w, i * w + 0.18), -0.07, 0, 4.1, E, { col: DEEP, sides: 'lrf' }); } band(G, 'plaster', [[0, 0], [n * w, 0]], ledge(3.85, 4.1, 0.2));
  F.block('stone', a0 - 0.1, a1, -0.35, 2.7, 0, 0.3, { col: '#aeaba0', topMat: 'terra', floor: 1 }); F.block('plaster', a0, a1, 0.3, 2.6, 3.7, 3.95, { col: TRIM, sides: 'u' });
  wall(F, [a0, 2.5], [a1, 2.5], 0.3, 3.8, range(n).flatMap(i => (i % 3 === 1 ? [[(i + 0.5) * w, 1.5, 0.32, 2.7, 'door']] : [[(i + 0.5) * w, 1.5, 1.15, 2.8, 'lou']])), { col: DEEP });
  wall(F, [a0, D], [a0, 2.5], 0, E, [[2, 1.2, 1.2, 2.9, 'lou'], [6, 1.2, 1.2, 2.9, 'lou'], [2, 1.2, 5, 6.7, 'lou'], [6, 1.2, 5, 6.7, 'lou']]); wall(F, [a0, 2.5], [a0, 0], 3.7, E); wall(F, [a1, D], [a0, D], 0, E, [...row(a1 - a0, 8, 1.2, 1.2, 2.9, 'lou', 'bare'), ...row(a1 - a0, 8, 1.2, 5, 6.7, 'lou', 'bare')]);
  // light porch before the middle
  F.block('plaster', 7.4, 15.2, -4.4, 0, 3.35, 3.75, { col: '#f0ecdc', topCol: '#cfcab8' }); for (const a of [7.9, 14.7]) for (const b of [-3.9]) column(F, a, b, 0, 3.36, 0.42, '#f3eedd'); F.block('stone', 9.4, 13.2, -0.75, -0.35, 0, 0.15, { col: '#b9b6ab', floor: 1 });
  // pavilion: 10.9 m wide, its front is 7 m before the wing
  const p0 = 29, p1 = 39.9, f0 = -7, f1 = 16.1, two = (s, k = 'lou', x = 1.3) => [[s, x, 1.2, 3, k], [s, x, 5, 6.8, k]], [P, l] = wall(F, [p0, f0], [p1, f0], 0, E, [...two(2.9), ...two(8)]); band(P, 'plaster', [[0, 0], [l, 0]], ledge(3.9, 4.15, 0.3)); for (const a of [0, l / 2 - 0.35, l - 0.7]) P.block('plaster', a, a + 0.7, -0.14, 0, 0, E, { col: '#e9e2cb', sides: 'lrf' });
  const [Q, q] = wall(F, [p1, f0], [p1, f1], 0, E, [...two(3.5, 'green'), ...two(9), ...two(14.5), ...two(20)]); band(Q, 'plaster', [[0, 0], [q, 0]], ledge(3.9, 4.15, 0.2)); wall(F, [p1, f1], [p0, f1], 0, E, [...two(3), ...two(8)].map(o => [...o, 'bare']));
  const [S, s] = wall(F, [p0, 0.2], [p0, f0], 0, E, [[2, 1.4, 0.32, 2.7, 'door'], [5.1, 1.3, 1.2, 3, 'lou'], [2, 1.4, 5, 6.8, 'green'], [5.1, 1.4, 5, 6.8, 'lou']]); band(S, 'plaster', [[0, 0], [s, 0]], ledge(3.9, 4.15, 0.2)); S.block('stone', 1, 3, -0.6, 0, 0, 0.16, { col: '#b5b2a8', floor: 1 }); wall(F, [p0, f1], [p0, D], 0, E);
  for (const R of [P, Q, S]) R.block('stone', 0, R === P ? l : R === Q ? q : s, -0.05, 0, 0, 0.45, { col: '#a9a79c', sides: 'ft' });
  eaves(F, a0 - 0.5, a1, -0.7, D + 0.7, E, 0.3); eaves(F, p0 - 0.9, p1 + 0.9, f0 - 0.95, f1 + 0.8, E + 0.001, 0.32);
  F.roof4(a0 - 0.45, a1 + 8, -0.65, D + 0.65, E + 0.3, 3.3, { ...HIP, type: 'hip', tg: 1 }); F.roof4(p0 - 0.85, p1 + 0.85, f0 - 0.9, f1 + 0.75, E + 0.322, 4.1, { ...HIP, along: 'v' });
}

// ------------------------------------------------------------------ houses far behind: right size, right roof, plain walls
function behind(K) {
  // 6: with a rounded end; its front, seen between the two buildings, is white with thin columns
  const P = [[-20.4, 41.1], [-16, 42.8], [-13.5, 33.2], [-3.1, 32.9], [2.6, 39.2], [5.2, 43.7], [3.6, 47.6], [0.2, 51.1], [1.5, 57.7], [-5.4, 61.7], [-24, 56.7]], E = 7.1, pale = { col: '#eee8d8', frame: TRIM };
  ring(K, P, 0, E, (i, L) => (i === 2 || i === 3 || i === 4 ? [...row(L, Math.max(1, Math.round(L / 2.6)), 1.4, i === 2 ? 0.1 : 1.1, 2.7, i === 2 ? 'brown' : 'glass', 'bare'), ...row(L, Math.max(1, Math.round(L / 2.6)), 1.4, 4.4, 6.2, 'glass', 'bare')] : [1.1, 4.6].flatMap(y => row(L, Math.max(1, Math.round(L / 4)), 1.2, y, y + 1.6, 'lou', 'bare'))), pale);
  const [G, L] = along(K, P[2], P[3]); for (let i = 0; i <= 4; i++) column(G, 0.2 + i * (L - 0.4) / 4, -0.9, 0, E, 0.3, '#f4f1e6'); G.block('plaster', 0, L, -1.1, 0, 3.55, 3.85, { col: '#f4f1e6' }); G.block('plaster', 0, L, -1.1, 0, 0, 0.16, { col: '#c9c6ba', floor: 1 }); G.block('plaster', 0, L, -1.05, -0.97, 3.85, 4.7, { col: '#e9e4d4', sides: 'fbt' }); G.block('plaster', 0, L, -1.2, 0, E - 0.02, E + 0.3, { col: EAVE });
  K.prism('plaster', P, E, E + 0.32, { col: '#e3ddcb', topCol: '#a9a69a' }); band(K, 'plaster', P, [[0.02, E - 0.05], [0.4, E], [0.4, E + 0.34], [0.1, E + 0.36]], { closed: true, col: EAVE });
  const R = K.sub(-24, 56.7, 0.9658, 0.2596); R.roof4(0.2, 18.9, -12.4, 0.2, E + 0.3, 3.3, { ...HIP, type: 'hip', tg: 1 });
  // 7: hipped orange roof
  const F = K.sub(15.8, 50.1, 0.9719, 0.2354); ring(F, rect(0.6, 16, 0.6, 14.8), 0, 6.6, (i, l) => (i === 0 ? [[l / 2, 1.8, 0.1, 2.6, 'door'], [2.4, 1.3, 1.1, 2.7, 'lou'], [l - 2.4, 1.3, 1.1, 2.7, 'lou'], ...row(l, 4, 1.3, 4.4, 6, 'lou')] : [...row(l, 3, 1.3, 1.1, 2.7, 'lou', 'bare'), ...row(l, 3, 1.3, 4.4, 6, 'lou', 'bare')])); eaves(F, -0.1, 16.7, -0.1, 15.5, 6.6, 0.28); F.roof4(-0.05, 16.65, -0.05, 15.45, 6.88, 4, { ...HIP, type: 'hip', tg: 1, ridge: 3, col: C.tileOrange });
  // 8: long yellow house with galleries on two floors at the end of the second yard
  const H = K.sub(41.1, 46, 0.9933, 0.1158), W = 34.4, D = 22.6, E8 = 7.3, e = 4.2, n = 7, w = (W - e) / n, Y = '#ecd795';
  wall(H, [0, 0], [e, 0], 0, E8, [1.2, 4.85].map(y => [2.4, 1, y, y + 1.35, 'brown', 'bare']), { col: Y }); wall(H, [e, 0], [e, 2.4], 0, E8, [], { col: Y });
  wall(H, [e, 2.4], [W, 2.4], 0, E8, range(n).flatMap(i => { const s = (i + 0.5) * w; return [[s, 1.9, 0.32, 2.6, 'pale', 'bare'], [s, 3.1, 4.55, 6.5, 'brown', 'bare']]; }), { col: Y });
  H.block('stone', e, W, 0, 2.6, 0, 0.3, { col: '#b3afa2', topMat: 'terra', floor: 1 }); H.block('plaster', e, W, -0.1, 2.5, 3.4, 3.7, { col: TRIM }); H.block('plaster', e, W, -0.05, 0.1, 3.7, 4.55, { col: Y, sides: 'fbt' }); H.block('plaster', e, W, -0.11, 0.16, 4.55, 4.68, { col: TRIM, sides: 'fbtu' });
  for (let i = 0; i <= n; i++) column(H, Math.min(W - 0.2, e + i * w), 0.12, 0.3, E8, 0.34, '#f0dea0'); H.block('plaster', 0, W, -0.6, 2.5, E8, E8 + 0.25, { col: TRIM });
  wall(H, [W, 0], [W, D], 0, E8, row(D, 4, 1.3, 4.6, 6.2, 'lou', 'bare', 3), { col: Y }); wall(H, [W, D], [0, D], 0, E8, row(W, 8, 1.3, 4.6, 6.2, 'lou', 'bare'), { col: Y }); wall(H, [0, D], [0, 0], 0, E8, row(D - 3, 4, 1.3, 4.6, 6.2, 'lou', 'bare'), { col: Y }); H.floor(rect(0, W, 0, D), E8);
  H.roof4(-0.5, W + 0.5, -0.8, D + 0.6, E8 + 0.2, 4.1, { ...HIP, type: 'gable', tg: 1, col: '#9a3f35', edges: false }); for (const [a, s] of [[0, -1], [W, 1]]) H.gableWall(a, 0, D, E8 - 0.05, E8 + 0.45, 3.75, s, { mat: 'plaster', col: Y, up: -0.12, step: 0, cap: null, solid: 0, t: 0.25 });
}

// ------------------------------------------------------------------ the second gate and the gabled house beside it (outline 1)
function yardB(K) {
  for (const u of [48.55, 56.4]) { const g = '#d9d0b8'; K.block('wash', u - 0.55, u + 0.55, 0.4, 1.25, 0, 3.05, { col: g, solid: 1 }); K.block('plaster', u - 0.6, u + 0.6, 0.35, 1.3, 0, 0.25, { col: '#b5ad98' }); K.block('plaster', u - 0.63, u + 0.63, 0.32, 1.33, 3.05, 3.2, { col: '#8d8676' }); K.panel('stone', [u - 0.7, 0.27], [u + 0.7, 0.27], [0, -1], [[0, 3.2], [1.4, 3.2], [1.3, 3.3], [0.95, 3.42], [0.4, 3.42], [0.06, 3.3]], { t: 1.12, col: '#5f594c' }); for (const x of [-0.42, 0.1]) K.sheet(K.m('plain'), [u + x + 0.12, 0.392], [u + x + 0.2, 0.392], 0.5, 2.7, [0, -1], null, '#7a725f'); K.sheet(K.m('plain'), [u - 0.55, 0.393], [u + 0.55, 0.393], 1.75, 1.77, [0, -1], null, '#9b927c'); }
  const o = { low: 0.7, col: '#5b6660', bar: [3, 3.6, 3.2] }; leaf(K, 49.2, 1.2, 0.12, 1, 3.3, 2.5, o); leaf(K, 55.75, 1.2, 0.06, 1, 3.3, 2.5, o);
  K.near(() => { for (const [x, c] of [[0, '#c4201b'], [0.14, '#e8c23a'], [0.4, '#e8c23a']]) K.block('plain', 45.3, 47.7, 0.62 - (x ? 0.004 : 0), 0.64, 0.85 + x, x ? 0.92 + x : 1.62, { col: c, sides: 'f' }); });
}
function gabledHouse(K) {
  const F = K.sub(58.2, 8.6, 0.9986, 0.0532), E = 7.3, white = { col: '#f1ede2', mat: 'plaster', frame: '#e6e1d2', sill: '#e6e1d2' }, peach = { col: '#ecd9b4', mat: 'plaster', frame: '#e8dfc6', sill: '#e8dfc6' }, br = 'brown', hood = (G, s, y, w) => G.block('plaster', s - w / 2 - 0.2, s + w / 2 + 0.2, -0.55, 0, y, y + 0.1, { col: '#ddd5c0' }), D1 = 11.2;
  // left part: its gable looks to the yard
  const g = wall(F, [0, D1], [0, 0], 0, E, [[2.6, 1.3, 1.1, 2.9, br], [7.4, 1.3, 1.1, 2.9, br], [2.6, 1.3, 4.7, 6.4, br], [7.4, 1.3, 4.7, 6.4, br]], white)[0]; for (const s of [2.6, 7.4]) for (const y of [3.05, 6.55]) hood(g, s, y, 1.3);
  const f = wall(F, [0, 0], [7.6, 0], 0, E, [[1.3, 1.1, 4.9, 6.4, br], [4.1, 1.1, 3.85, 6.2, br], [6.1, 1.2, 4.7, 6.2, br], [3.4, 1.1, 0.32, 2.7, br], [6, 1.3, 0.32, 2.7, br]], peach)[0]; hood(f, 1.3, 6.5, 1.1); f.block('stone', 2.4, 7.6, -1.5, 0, 0, 0.16, { col: '#b5b2a8', floor: 1 }); f.block('stone', 2.4, 7.6, -1.1, 0, 0.16, 0.32, { col: '#b5b2a8', floor: 1 });
  // porch with the balcony on it, a plain green board on the balcony
  f.block('wash', 2.3, 7.65, -1.7, 0, 3.35, 3.75, { col: '#e9e3d2' }); f.block('wash', 2.3, 7.65, -1.7, -1.58, 3.75, 4.6, { col: '#ece6d6' }); for (const a of [2.3, 7.53]) f.block('wash', a, a + 0.12, -1.6, 0, 3.75, 4.6, { col: '#ece6d6' }); column(f, 7.3, -1.45, 0.16, 3.36, 0.4, '#e9d9b4'); column(f, 2.65, -1.45, 0.16, 3.36, 0.4, '#e9d9b4');
  f.block('plain', 2.9, 6.9, -1.78, -1.7, 3.95, 4.72, { col: '#e9eee6' }); f.block('plain', 2.98, 6.82, -1.79, -1.78, 4.02, 4.65, { col: '#3f7d55', sides: 'f' }); f.block('plain', 3.2, 6.6, -1.795, -1.79, 4.16, 4.2, { col: '#dfe8dc', sides: 'f' });
  wall(F, [7.6, D1], [0, D1], 0, E, row(7.6, 2, 1.2, 4.7, 6.3, br, 'bare'), white);
  // right part, 2 m back
  const r = wall(F, [7.6, 2], [15, 2], 0, E, [[2, 1.4, 1, 2.8, 'white'], [5.4, 1.3, 1, 2.8, br], [2, 1.3, 4.7, 6.3, br], [5.4, 1.3, 4.7, 6.3, br]], peach)[0]; for (const s of [2, 5.4]) { hood(r, s, 2.95, 1.3); hood(r, s, 6.45, 1.3); } wall(F, [7.6, 0], [7.6, 2], 0, E, [], white); wall(F, [15, 2], [15, 14.4], 0, E, row(12.4, 3, 1.2, 4.7, 6.3, br, 'bare'), white); wall(F, [15, 14.4], [7.6, 14.4], 0, E, row(7.4, 2, 1.2, 4.7, 6.3, br, 'bare'), white); wall(F, [7.6, 14.4], [7.6, D1], 0, E, [], white);
  F.floor(rect(0, 15, 0, 14.4), E); const T = { ...HIP, type: 'gable', tg: 1, col: '#93705e', ridgeCol: '#8b7a6b', seg: 6, edges: false, soffit: true, under: '#6b5a4b' }, h = 2.9;
  F.roof4(-0.55, 7.7, -0.7, D1 + 0.6, E - 0.1, h, T); F.roof4(7.4, 15.5, 1.3, 15, E - 0.1, h + 0.35, T); for (const [a, b0, b1, s, k] of [[0, 0, D1, -1, h], [7.6, 0, D1, 1, h], [7.6, 2, 14.4, -1, h + 0.3], [15, 2, 14.4, 1, h + 0.3]]) F.gableWall(a, b0, b1, E - 0.05, E + 0.22, k - 0.4, s, { mat: 'wash', col: '#f1ede2', up: -0.12, step: 0, cap: null, solid: 0, t: 0.2 });
}
/** Low white house with the blue-green metal roof (outline 2). */
function shedHouse(K) {
  const F = K.sub(79.4, 18.4, 0.9919, 0.1274), W = 10.9, D = 39.4, E = 3.7, h = 1.7, m = K.m('plain'), w = { col: '#ece9df', frame: '#dcd8cb' }; ring(F, rect(0.3, W - 0.3, 0.3, D - 0.3), 0, E + 0.1, (i, L) => (i % 2 ? row(L, 9, 1.4, 1, 2.5, 'glass', 'bare') : [[L / 2, 2, 0.1, 2.6, 'brown']]), w);
  for (const s of both) { const c = lin('#4c8a85'), x = (t) => W / 2 + s * (W / 2 + 0.4) * (1 - t); for (let i = 0; i < 40; i++) { const b = -0.5 + i * (D + 1) / 40, k = 0.86 + hash(i, s, 3) * 0.2; m.quad(F.X(x(0), b, E), F.X(x(0), b + (D + 1) / 40 - 0.09, E), F.X(x(1), b + (D + 1) / 40 - 0.09, E + h), F.X(x(1), b, E + h), null, c.map(v => v * k), [0, 1, 0]); m.quad(F.X(x(0), b + (D + 1) / 40 - 0.09, E), F.X(x(0), b + (D + 1) / 40, E), F.X(x(1), b + (D + 1) / 40, E + h), F.X(x(1), b + (D + 1) / 40 - 0.09, E + h), null, c.map(v => v * 0.55), [0, 1, 0]); } }
  for (const [b, n] of [[0.3, -1], [D - 0.3, 1]]) F.panel('plaster', [0.3, b], [W - 0.3, b], [0, n], [[0, E], [W - 0.6, E], [W / 2 - 0.3, E + h - 0.08]], { t: 0.1, col: '#ece9df', both: false, rim: false }); F.floor(rect(0, W, 0, D), E);
}

// ------------------------------------------------------------------ long concrete building with the gallery (outline 3)
function gallery(K) {
  const F = K.sub(80.2, 7.9, 0.9998, 0.0199), W = 35.2, D = 9, S = [0, 3, 7.4, 11.8, 16.2, 20.6, 25, 29.4, 32.3, 35.2], n = S.length - 1, Y1 = 4.02, T = 7.75, back = 2.2, o = { mat: 'plaster', col: '#f4e4b9', frame: '#d6ccb0', sill: null, fw: 0.08 };
  F.block('stone', -0.1, W, -0.1, back + 0.2, 0, 0.42, { col: '#a8a496', topMat: 'cement', floor: 1 }); for (const a of [2.6, 8.4, 16.6, 28.4]) F.block('stone', a, a + 2.6, -0.55, -0.1, 0, 0.21, { col: '#b7a79c', floor: 1 });
  // back wall: below a few dark closed doors in a plain wall, above a window and a door in every bay
  const up = S.slice(0, n).map((c, i) => (S[i + 1] - c > 4 ? [c + 1.15, c + (i % 3 === 2 ? 3 : 2.3)] : [c + 0.85, c + 2.1])), ops = [[1.3, 1.1, 1.25, 2.7, 'brown'], ...[3.9, 8.6, 17.9, 29.8].map(s => [s, 1.05, 0.45, 2.75, 'door']), [22.4, 1.3, 1.25, 2.7, 'brown'], [25.8, 2.6, 0.95, 2.7, 'brown'], [33.4, 1.2, 1.25, 2.7, 'brown'], ...up.flatMap(([a, b]) => [[a, 0.95, 4.75, 6.55, 'smoke'], [b, 1.15, Y1 + 0.02, 6.55, 'smoke']])];
  const [G] = wall(F, [0, back], [W, back], 0, T, ops, o); G.near(() => { for (const [, s] of up) for (const x of [-0.29, 0.29]) for (const [a, b] of [[0.12, 1.05], [1.2, 2.4]]) G.block('wood', s + x - 0.23, s + x + 0.23, 0.13, 0.16, Y1 + a, Y1 + b, { col: '#4a3026', sides: 'lrftu' }); });
  // floor slab of the gallery with its stained edge, parapet panels, triple columns, high beam, flat roof
  F.block('wash', 0, W, -0.15, back, 3.72, Y1, { col: '#bdb7a7' }); F.block('wash', 11, 22.4, -0.75, -0.15, 3.78, 4, { col: '#8b8677' }); F.floor(rect(0, W, 0, back), Y1);
  for (let i = 0; i <= n; i++) {
    const c = S[i], w = S[i + 1] - c, e = (x) => Math.min(W - 0.1, Math.max(0.1, x)); for (const x of i === 0 ? [c + 0.1, c + 0.65] : i === n ? [c - 0.65, c - 0.1] : [c - 0.62, c + 0.62]) F.block('wash', e(x) - 0.075, e(x) + 0.075, -0.13, 0.12, 3.9, T, { col: '#ded9ca', sides: 'lrfb' }); F.block('wash', e(c) - 0.13, e(c) + 0.13, 0.02, 0.3, 0.42, 3.72, { col: '#dfdacb', sides: 'lrfb', solid: 1 }); if (i && i < n) F.block('wash', c - 0.15, c + 0.15, 0.1, 0.4, Y1, T, { col: '#d9d4c4', sides: 'lrfb' });
    if (i && i < n) { F.block('plain', c - 0.55, c + 0.55, -0.42, -0.14, 4.66, 4.92, { col: '#a24a35' }); if (i % 4 !== 3) for (let k = 0; k < 6; k++) card(F, c - 0.42 + k * 0.17, -0.3 - (k % 2) * 0.06, 5.03 + hash(i, k) * 0.2, [(k - 2.5) * 0.12, -1, 0.15 + (k % 3) * 0.2], 0.46, 1.05); }
    if (i === n) break; const p = c + (i ? 0.7 : 0.75), q = c + w - (i === n - 1 ? 0.75 : 0.7); F.block('wash', p, q, -0.06, 0.04, 4.2, 4.86, { col: [PINK, PINK, '#c78f7e', PINK, '#d8d3c6', PINK][i % 6] }); F.block('wash', p, q, -0.09, 0.07, Y1, 4.22, { col: '#d3cdbc', sides: 'fbt' }); F.tube('plain', [[p, 0, 5.02], [q, 0, 5.02]], 0.03, { col: '#93877b', n: 5, size: () => 1 }); F.block('wash', p, q, -0.06, 0.06, 6.72, 6.9, { col: '#e2ddcf', sides: 'fbtu' });
  }
  F.block('wash', -0.5, W + 0.1, -0.7, D + 0.2, T, T + 0.62, { col: '#bcb6a5', topCol: '#8f8b7e' }); F.block('plaster', -0.56, W + 0.16, -0.76, D + 0.26, T + 0.56, T + 0.68, { col: '#77725f' }); F.floor(rect(0, W, 0, D), T);
  wall(F, [0, D], [0, 0], 0, T, [[3.4, 1.2, 1.2, 2.7, 'brown'], [3.4, 1.2, 5, 6.5, 'brown']], o); wall(F, [W - 4, D], [0, D], 0, T, [...row(W - 4, 8, 1.3, 1.2, 2.7, 'glass', 'bare'), ...row(W - 4, 8, 1.3, 5, 6.5, 'glass', 'bare')], o);
  // the wing going back at the right end: only its size is known
  const P = [[115.4, 9.6], [121.9, 13.6], [115.5, 42.2], [106.4, 39.8], [110.6, 17.6]]; P.slice(0, 4).forEach((p, i) => { const q = P[i + 1], l = Math.hypot(q[0] - p[0], q[1] - p[1]), c = Math.max(1, Math.round(l / 3.6)); wall(K, p, q, 0, T, i === 0 ? [[l / 2, 1.3, 5, 6.5, 'glass']] : [...row(l, c, 1.3, 1.2, 2.7, 'glass', 'bare'), ...row(l, c, 1.3, 5, 6.5, 'glass', 'bare')], o); }); wall(K, [115.38, 8.4], [115.42, 9.8], 0, T, [], o); K.prism('wash', P, T, T + 0.6, { col: '#bcb6a5', topCol: '#8f8b7e' }); K.floor(P, T);
  // gate: two pillars clad in stone, grey leaves folded back
  for (const [u, w2] of [[93.6, 0.42], [98.6, 0.34]]) { K.block('wash', u - w2, u + w2, -0.15, 0.6, 0, 2.55, { col: '#b3ab98', solid: 1 }); K.block('stone', u - w2 - 0.03, u + w2 + 0.03, -0.18, 0.63, 0, 0.9, { col: '#8e8877' }); K.block('stone', u - w2 - 0.05, u + w2 + 0.05, -0.2, 0.65, 2.55, 2.66, { col: '#6f6a5c' }); }
  const g = { low: 0.72, col: '#a9adab', bar: [7, 7.2, 7.2] }; leaf(K, 94.1, 0.5, 0.25, 1, 2.3, 2.15, g); leaf(K, 98.2, 0.5, 0.05, 1, 2.3, 2.15, g);
  // the red iron frame that stands in the yard behind the gate
  K.near(() => { const u = 94.6, v = 6, bar = (a, b, r = 0.03) => K.tube('plain', [a, b], r, { col: '#a93a32', n: 5, size: () => 1 }), L = both.flatMap(a => both.map(b => [u + a * 0.8, v + b * 0.55 * a])); for (const [a, b] of L) bar([a, b, 0], [u, v, 1.75]); for (const k of [0.3, 0.62]) L.forEach(([a, b], i) => { const [c, d] = L[(i + 1) % 4], m = (p, q) => q + (p - q) * (1 - k); bar([m(a, u), m(b, v), 1.75 * k], [m(c, u), m(d, v), 1.75 * k], 0.022); }); bar([u, v, 1.7], [u, v, 2.3], 0.045); K.wall(u - 0.6, u + 0.6, v - 0.4, v + 0.4, 0, 1.5); });
  // roof of green metal for parked cars at the right end, read off the edge of one picture
  for (const u of [116.4, 122.6]) for (const v of [2.2, 7.2]) K.post(u, v, 0, 2.9, 0.06, { mat: 'plain', col: '#7f8a86', base: null, n: 6 }); K.m('plain').quad(K.X(115.8, 1.7, 2.75), K.X(123.2, 1.7, 2.75), K.X(123.2, 7.7, 3.2), K.X(115.8, 7.7, 3.2), null, lin('#4f7f63'), [0, 1, 0]); K.m('plain').quad(K.X(115.8, 1.7, 2.7), K.X(123.2, 1.7, 2.7), K.X(123.2, 7.7, 3.15), K.X(115.8, 7.7, 3.15), null, lin('#5a6f64'), [0, -1, 0]); K.block('plain', 115.8, 123.2, 1.66, 1.74, 2.62, 2.8, { col: '#456f57' });
}

// ------------------------------------------------------------------ beds, trees, lamps, flag, benches
function plants(K) {
  bed(K, [[-36.5, 6.1], [-43.3, 7.2], [-45, 8.6], [-46.7, 11.6], [-48.1, 14.9], [-47.2, 17.6], [-42.4, 17.6], [-38.4, 9.4]]); bed(K, [[-28.2, 3.5], [-17, 0.95], [-11.4, 0.95], [-11.4, 6.9], [-13.6, 6.5], [-21, 4.8]]); bed(K, [[4.1, 1.3], [18, 1.6], [38.4, 2.1], [38.4, 8.3], [36.4, 9.2], [26, 8], [11, 6.2], [4.1, 5.8]]); bed(K, [[-34.5, 1.9 + 24], [-9, 32], [-15.2, 32.4], [-17.4, 40], [-21.6, 39.6], [-34, 33]]);
  { const a = range(16).map(i => [-43.5 + Math.cos(i * Math.PI / 8) * 3.2, 25 + Math.sin(i * Math.PI / 8) * 3.2]); bed(K, a, 0.25); K.block('stone', -44.1, -42.9, 24.4, 25.6, 0.2, 0.7, { col: C.stone, solid: 1 }); K.flag(-43.5, 25, 0.7, 9.6); for (let i = 0; i < 8; i++) ball(K, -43.5 + Math.cos(i * 0.785) * 2.5, 25 + Math.sin(i * 0.785) * 2.5, 0.36, { y: 0.25 }); }
  for (const [u, v, r] of [[0.4, 12.2, 1.5], [44, 6.8, 1.1], [44.3, 13, 1.1]]) bed(K, range(8).map(i => [u + Math.cos(i * 0.785 + 0.39) * r, v + Math.sin(i * 0.785 + 0.39) * r]), 0.22);
  // flat roof for bicycles along the wall to the second plot, red boxes of plants on the other side of that wall
  K.block('plain', 38.7, 40.85, 2.6, 9.4, 2.5, 2.6, { col: '#5b4a40', topCol: '#7d7468', sides: 'lrfbtu' }); for (const v of [2.8, 6, 9.2]) K.post(38.85, v, 0, 2.5, 0.05, { mat: 'plain', col: '#6b6a64', base: null, n: 6 }); K.near(() => { for (let v = 3.6; v < 17; v += 2.3) { K.block('plaster', 41.05, 41.4, v, v + 1.9, 0, 0.42, { col: '#9c4538', solid: 1 }); for (let k = 0; k < 4; k++) card(K, 41.25, v + 0.25 + k * 0.45, 0.55, [0.8, -0.3, 0.6], 0.5, 1); } });
  // the old tree beside the guard house: thick trunk with roots, broad crown over fence and pavement
  for (const [u, v, y, s, k] of [[-12.7, 3.5, 5, 1.15, 'xacu'], [-16.4, 1.8, 4.6, 0.95, 'sau'], [-13, 7, 5, 0.95, 'sau'], [-12.2, -0.9, 5, 0.85, 'xacu'], [-9.2, 2.3, 5.3, 0.85, 'sau']]) { K.tree(u, v, s, k, y + 0.4); const at = (q, h) => [-12.4 + (u + 12.4) * q, 3.1 + (v - 3.1) * q, h]; K.tube('stone', [at(0, 2.9), at(0.42, 2.9 + (y - 2.9) * 0.55), at(0.84, y - 0.2), at(1, y + 0.25), at(1, y + 1.3)], 0.38, { col: BARK, n: 7, size: (t) => 1 - 0.36 * t }); } K.tube('stone', [[-12.4, 3.1, 0], [-12.4, 3.1, 0.35], [-12.38, 3.1, 1], [-12.3, 3.1, 2.3], [-12.4, 3.1, 3.5]], 0.62, { col: BARK, n: 10, size: (t) => [1.5, 1.12, 0.95, 0.88, 0.8][Math.round(t * 4)] }); K.wall(-13, -11.8, 2.5, 3.7, 0, 3); for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.3; K.tube('stone', [[-12.4 + Math.cos(a) * 0.4, 3.1 + Math.sin(a) * 0.4, 0.55], [-12.4 + Math.cos(a) * 0.95, 3.1 + Math.sin(a) * 0.95, 0.15], [-12.4 + Math.cos(a + 0.15) * 1.5, 3.1 + Math.sin(a + 0.15) * 1.5, 0]], 0.2, { col: BARK, n: 6 }); }
  for (const [u, v, s] of [[5.3, 4, 0.8], [7.3, 3.4, 0.72], [6.6, 5.2, 0.86], [9, 4.3, 0.66]]) K.tree(u, v, s, 'tre');
  K.tree(0.4, 12.2, 1.35, 'sau');
  for (const [u, v, H] of [[8.6, 6, 13.2], [13, 5.2, 13.6], [18, 5.2, 13.3], [23, 5.6, 13.9], [41.7, 1.75, 12.6], [43.9, 2.4, 13], [86.6, 3.6, 12.6], [100.2, 3.7, 13.4]]) palm(K, u, v, H);
  for (const [u, v, s, k] of [[-24.6, 3.3, 0.95, 'xacu'], [-35.4, 7.4, 1.02, 'sau'], [-19, 3.2, 0.72, 'sau'], [-45.6, 13.4, 0.7, 'sau'], [-48.4, 43.3, 1.75, 'xacu'], [-41.5, 47, 1.1, 'sau'], [-36, 52.5, 1.15, 'xacu'], [-30, 57, 1.1, 'sau'], [-38, 36, 1.15, 'xacu'], [-29, 29.5, 0.9, 'sau'], [-31, 45, 1.05, 'sau'], [-12, 65, 1, 'xacu'], [16.4, 6, 0.55, 'sau'], [21, 6.4, 0.6, 'sau'], [28, 6.4, 0.62, 'sau'], [34, 7.6, 0.7, 'xacu'], [10, 40, 1.05, 'xacu'], [36.8, 42.6, 1.25, 'sau'],
    [44, 6.8, 0.95, 'phuong'], [44.3, 13, 1.05, 'phuong'], [59.3, 3.9, 0.98, 'xacu'], [68.6, 4.6, 0.78, 'sau'], [74.6, 5, 0.9, 'xacu'], [84.4, 3.8, 0.92, 'sau'], [87, 2.6, 0.72, 'xacu'], [104.6, 4.6, 0.95, 'sau'], [108.6, 3.4, 1, 'xacu'], [113, 4.4, 1.05, 'sau'], [97.5, 44.5, 1, 'xacu'], [103, 28, 1, 'sau'], [76.2, 34, 0.7, 'sau']]) K.tree(u, v, s, k);
  // young trees on the pavement, one with a frame of poles
  K.tree(65.2, -1.4, 0.5, 'sau'); K.tree(102, -1.6, 0.62, 'sau'); K.near(() => { for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.785; K.tube('plain', [[65.2 + Math.cos(a) * 0.62, -1.4 + Math.sin(a) * 0.62, 0], [65.2 + Math.cos(a) * 0.12, -1.4 + Math.sin(a) * 0.12, 1.7]], 0.035, { col: '#a08a66', n: 5, size: () => 1 }); } });
  for (const [u, v, r] of [[-41, 9.4, 0.7], [-43.6, 10.8, 0.8], [-45.4, 15.7, 0.65], [-42.4, 14, 0.6], [12, 3.6, 0.6], [15.5, 3.6, 0.7], [20.5, 3.7, 0.65], [26, 4, 0.7], [30.5, 4.2, 0.65], [35.5, 4.4, 0.7], [-15.6, 4.6, 0.6], [-21.6, 3.6, 0.5], [59.6, 6.4, 0.5], [66.4, 8.2, 0.55], [72.2, 7.6, 0.6], [82, 5.8, 0.55], [107, 6.2, 0.5]]) ball(K, u, v, r);
  hedge(K, [[11, 5.6], [26, 7.4], [36.2, 8.7]], 0.5, 0.6, { y0: 0.1, size: 0.42, k: 0.95 }); hedge(K, [[-42.6, 17.2], [-47, 17.2]], 0.5, 0.6, { y0: 0.1, size: 0.42, k: 0.95 });
  for (const [u, v] of [[-44.2, 9], [-37.4, 6.9], [-23.2, 2.2], [-41, 19.6], [-52, 30.5], [29.8, 3]]) lamp(K, u, v);
  // small guard house with a tiled roof behind the fence, benches, flower pots
  { const u = -49.6, v = 33.6, r = 1.75, A = [[u - r, v + r], [u - r, v - r], [u + r, v - r], [u + r, v + r]], g = [[1.75, 1.9, 1.05, 2.15, 'glass']]; ring(K, A, 0, 2.65, (i) => (i === 1 ? [[1.75, 0.9, 0.06, 2.1, 'dark', 'bare']] : g), { col: '#efe9d8', frame: TRIM }); K.block('plaster', u - 2.2, u + 2.2, v - 2.2, v + 2.2, 2.65, 2.85, { col: TRIM }); K.roof4(u - 2.3, u + 2.3, v - 2.3, v + 2.3, 2.85, 1.15, { ...HIP, type: 'hip', tg: 1, ridge: 0, col: '#b0523a', seg: 8, rw: 0.14, rh: 0.12 }); K.floor(rect(u - 1.9, u + 1.9, v - 1.9, v + 1.9), 2.87); }
  K.near(() => {
    for (const [u, v] of [[-39.5, 21.5], [-39.5, 28.5], [-4.6, 9.2]]) { K.block('stone', u - 0.75, u + 0.75, v - 0.2, v + 0.2, 0.4, 0.48, { col: '#c9c5b8', solid: 1 }); for (const s of both) K.block('stone', u + s * 0.5 - 0.08, u + s * 0.5 + 0.08, v - 0.17, v + 0.17, 0, 0.4, { col: '#a9a598' }); }
    for (const [u, v] of [[-3.3, 6.8], [-2, 7.2], [8.9, 16], [13, 16.8], [59.2, 6.7], [62.4, 6.6], [92.6, 6.6], [98.8, 6.7], [102.6, 6.8]]) { K.pot(u, v, 0, 0.8, { plant: null, col: WET }); ball(K, u, v, 0.3, { y: 0.38, solid: 0, k: 1.05 }); }
  });
}
