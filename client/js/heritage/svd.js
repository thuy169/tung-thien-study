// Sân vận động Sơn Tây (the town stadium): a grass pitch in an oval of grey asphalt, the west stand with its wing-shaped roof over the middle part,
// the plain east stand opposite, a low yellow wall round both ends with two open gates, a two-storey house and a small artificial pitch.
// u: along the pitch (towards the south end), v: across it (+ east stand, − west stand); (0, 0) is the centre spot.
import { C } from './kit.js';
import { hash, lin } from '../townkit.js';

export const WORDS = [['SÂN VẬN ĐỘNG SƠN TÂY', null, '#8c2a1c']];

const YELLOW = '#efd795', TRIM = '#f1eee4', PALE_BLUE = '#a9c6d1', STEEL = '#e9ebea', RED = '#c4302b', WHITE = '#ecebe5', GREY_BLUE = '#7f97b0', GLASS = '#2b3a42';
const rect = (a, b, c, d) => [[a, c], [b, c], [b, d], [a, d]], lerp = (a, b, t) => a + (b - a) * t, clamp = (x) => Math.max(0, Math.min(1, x)), smooth = (x) => { const t = clamp(x); return t * t * (3 - 2 * t); };
/** Soft noise between 0 and 1, the same for all players. */
const noise = (x, y, k = 0) => { const i = Math.floor(x), j = Math.floor(y), f = smooth(x - i), g = smooth(y - j); return lerp(lerp(hash(i, j, k), hash(i + 1, j, k), f), lerp(hash(i, j + 1, k), hash(i + 1, j + 1, k), f), g); };
/** Distance from (u, v) to the line from a to b. */
const toLine = (u, v, [a, b]) => { const x = b[0] - a[0], y = b[1] - a[1], t = clamp(((u - a[0]) * x + (v - a[1]) * y) / (x * x + y * y || 1)); return Math.hypot(u - a[0] - x * t, v - a[1] - y * t); };

const GROUND = 0.034, LINE = 0.046;      // heights of the surfaces and of the white lines on them
// tints that turn the green picture of the lawn into mown grass, worn earth, artificial grass; EARTH and WEEDS tint the grey picture of the asphalt
const MOWN = [1.05, 1.0, 0.74], WORN = [2.6, 0.98, 1.6], TURF = [0.42, 0.62, 0.52], BRIGHT = [0.9, 1.5, 0.6], EARTH = [1.02, 0.7, 0.45], WEEDS = [1.05, 0.88, 0.45];

/** White line on the ground along a path; faded: how much of it has worn off, so that the ground (colour under) shows through. */
function stripe(K, path, w, col, faded = 0, under = col, step = 2.5) {
  const A = lin(col), B = lin(under);
  for (let i = 0; i < path.length - 1; i++) {
    const [a, b] = [path[i], path[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / step)), ou = -(b[1] - a[1]) / L * w / 2, ov = (b[0] - a[0]) / L * w / 2, at = (t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
    for (let j = 0; j < n; j++) { const p = at(j / n), q = at((j + 1) / n), k = Math.min(1, faded * (0.55 + 0.9 * noise(p[0] / 4, p[1] / 4, 5))); K.S.paint.quad(K.X(p[0] + ou, p[1] + ov, LINE), K.X(q[0] + ou, q[1] + ov, LINE), K.X(q[0] - ou, q[1] - ov, LINE), K.X(p[0] - ou, p[1] - ov, LINE), null, A.map((x, c) => lerp(x, B[c], k)), [0, 1, 0]); }
  }
}
const ring = (u, v, r, a = 0, b = 360, n = 32) => Array.from({ length: n + 1 }, (_, i) => { const w = (a + (b - a) * i / n) * Math.PI / 180; return [u + Math.cos(w) * r, v + Math.sin(w) * r]; });
const closed = (p) => [...p, p[0]];

/** Thin wire or cord along a path, seen from both sides; across: the direction [du, dv, dy] in which it has its width s. */
function wire(K, path, s, [du, dv, dy], col) {
  const m = K.m('plain'), c = lin(col), X = ([u, v, y], g) => K.X(u + du * g, v + dv * g, y + dy * g);
  for (let i = 0; i < path.length - 1; i++) { const a = X(path[i], -s / 2), b = X(path[i + 1], -s / 2), d = X(path[i + 1], s / 2), e = X(path[i], s / 2); m.quad(a, b, d, e, null, c); m.quad(b, a, e, d, null, c); }
}

/** Goal with a net: its line lies on b = 0 of the kit, the net behind it (+b). */
function goal(K, w, h, d, net) {
  const t = w > 5 ? 0.06 : 0.04, bar = (p, s, across) => (s > 0.03 ? K.sweep('plain', p, s, s, { col: STEEL, caps: false }) : wire(K, p, s, across, STEEL));
  for (const s of [-1, 1]) { K.lathe('plain', s * w / 2, 0, 0, [[t, 0], [t, h + t]], { col: '#f7f7f3', n: 8 }); K.wall(s * w / 2 - 0.06, s * w / 2 + 0.06, 0, 0.12, 0, h); K.wall(s * w / 2 - 0.06, s * w / 2 + 0.06, 0.1, d, 0, h * 0.8); }
  K.sweep('plain', [[-w / 2 - t, 0, h - t], [w / 2 + t, 0, h - t]], t * 2, t * 2, { col: '#f7f7f3' }); K.wall(-w / 2, w / 2, d - 0.08, d, 0, h * 0.6);
  const top = d * 0.42, side = (y) => lerp(d, top, y / h), n = Math.round(w / net), m = Math.round(h / net);
  for (let i = 0; i <= n; i++) { const a = lerp(-w / 2, w / 2, i / n); bar([[a, 0.05, h], [a, top, h], [a, d, 0.03]], i % n ? 0.016 : 0.035, [1, 0, 0]); }
  for (let j = 0; j <= m; j++) { const y = 0.03 + (h - 0.03) * j / m; bar([[-w / 2, side(y), y], [w / 2, side(y), y]], j % m ? 0.016 : 0.035, [0, 0, 1]); if (j < m) for (const s of [-1, 1]) bar([[s * w / 2, 0.05, y], [s * w / 2, side(y), y]], 0.016, [0, 0, 1]); }
}

/** Window or door on a wall that looks to −b: frame, sill, dark panes. */
function pane(K, a0, a1, b, y0, y1, { col = GLASS, frame = TRIM, bars = 1, sill = true } = {}) {
  K.box(a0 - 0.08, a1 + 0.08, b - 0.05, b + 0.02, y0 - 0.08, y1 + 0.08, frame); K.box(a0, a1, b - 0.062, b, y0, y1, col); for (let i = 1; i <= bars; i++) { const a = lerp(a0, a1, i / (bars + 1)); K.box(a - 0.03, a + 0.03, b - 0.075, b, y0, y1, frame); }
  if (sill) K.box(a0 - 0.15, a1 + 0.15, b - 0.16, b, y0 - 0.16, y0 - 0.08, frame);
}

/** Yellow wall with piers, plinth and a white coping along a path of points. */
function yellowWall(K, path, H = 2) {
  path.slice(1).forEach((q, i) => {
    const p = path[i], L = Math.hypot(q[0] - p[0], q[1] - p[1]), W = K.sub(...p, (q[0] - p[0]) / L, (q[1] - p[1]) / L), n = Math.max(1, Math.round(L / 4));
    W.block('plaster', 0, L, -0.1, 0.1, 0, H, { col: YELLOW, sides: 'fb' }); W.block('plaster', -0.05, L + 0.05, -0.2, 0.2, 0, 0.35, { col: C.limeGrey, sides: 'lrfbt' }); W.block('plaster', -0.08, L + 0.08, -0.17, 0.17, H, H + 0.1, { col: TRIM, sides: 'fbtu' });
    for (let j = i ? 1 : 0; j <= n; j++) { const a = L * j / n; W.block('plaster', a - 0.17, a + 0.17, -0.165, 0.165, 0.3, H + 0.16, { col: YELLOW }); }
    W.wall(0, L, -0.14, 0.14, 0, H);
  });
}

/** Open gate between two square pillars: its line is b = 0, inside is +b. w: clear width, beam: height of a beam across, or 0. */
function gate(K, w, H, beam) {
  for (const s of [-1, 1]) {
    const c = s * (w / 2 + 0.32), at = (r, y0, y1, col) => K.block('plaster', c - r, c + r, -r, r, y0, y1, { col, sides: 'lrfbtu' }); at(0.38, 0, 0.45, C.limeGrey); at(0.32, 0.45, H, YELLOW); at(0.38, H - 0.55, H - 0.45, TRIM); at(0.42, H, H + 0.14, TRIM); at(0.3, H + 0.14, H + 0.3, YELLOW); K.wall(c - 0.34, c + 0.34, -0.34, 0.34, 0, H);
    // a leaf of steel bars, turned inwards; it stands open
    const e = s * (w / 2 - 0.02), l = w / 2 - 0.1, y1 = 2.1; for (const y of [0.12, 1, y1 - 0.06]) K.box(e - 0.03, e + 0.03, 0.34, 0.34 + l, y, y + 0.06, '#5d6b73'); K.box(e - 0.025, e + 0.025, 0.36, 0.32 + l, 0.18, 0.72, '#6f7f88');
    const n = Math.round(l / 0.16); for (let i = 0; i <= n; i++) { const b = 0.36 + (l - 0.04) * i / n, r = i % n ? 0.012 : 0.03; K.box(e - r, e + r, b - r, b + r, 0.08, y1 + (i % n ? 0.12 : 0), '#5d6b73'); } K.wall(e - 0.05, e + 0.05, 0.34, 0.34 + l, 0, y1);
  }
  if (beam) { const a = w / 2 + 0.64; K.block('plaster', -a, a, -0.2, 0.2, H + 0.3, H + 0.3 + beam, { col: YELLOW, sides: 'lrfbtu' }); for (const y of [H + 0.24, H + 0.3 + beam]) K.block('plaster', -a - 0.1, a + 0.1, -0.3, 0.3, y, y + 0.12, { col: TRIM, sides: 'lrfbtu' }); }
}

/**
 * Tiers of a stand between a0 and a1; the front is b = 0, +b goes up and back. y: height of the walk along the front, B: its depth, then n tiers of `run` × `rise`, then the walk at the top up to b = top.
 * aisles: middles of the flights of steps; cheeks: with side walls; tones: [from, to, colour of the risers, tint of the treads]. Returns heights Y(i), front edges F(i) of the tiers, the parts of the front between the openings and the aisles.
 */
function stand(K, { a0, a1, y, B, n, run, rise, top, aisles, tones, cheeks }) {
  const Y = (i) => y + i * rise, F = (i) => (i ? B + (i - 1) * run : 0), E = (i) => (i > n ? top : B + i * run), m = Math.round(y / 0.21) - 1, deep = m * 0.3, T = 0.25;
  const slab = (u0, u1, b0, b1, i, col, tread, low) => { const k = 0.94 + 0.1 * hash(u0, i, 3), g = 0.9 + 0.18 * hash(i, u0, 4); K.block('plaster', u0, u1, b0, b1, low, Y(i), { col: lin(col).map(x => x * k), topMat: 'cement', topCol: tread.map(x => x * g), sides: 'ft' }); };
  const solid = (u0, u1, b0, b1, i) => { K.wall(u0, u1, b0, b1, 0, Y(i) - 0.12); K.floor(rect(u0, u1, b0, b1), Y(i)); };
  // walk along the front, cut by the openings with their steps
  const cuts = [a0 + T, ...aisles.flatMap(c => [c - 1, c + 1]), a1 - T], front = cuts.flatMap((c, i) => (i % 2 ? [] : [[c, cuts[i + 1]]]));
  for (const [p, q] of front) { K.block('cement', p, q, 0.1, deep, 0, y, { col: YELLOW, topCol: '#ffffff', sides: 'lrt' }); solid(p, q, 0.1, deep, 0); }
  K.block('cement', a0 + T, a1 - T, deep, B, 0, y, { sides: 't' }); solid(a0 + T, a1 - T, deep, B, 0);
  for (const c of aisles) for (let j = 0; j <= m; j++) { const h = y * (j + 1) / (m + 1), b = j * 0.3; K.block('cement', c - 1, c + 1, b, b + 0.3, h - y / (m + 1), h, { sides: j < m ? 'ft' : 'f' }); if (j < m) K.floor(rect(c - 1, c + 1, b, b + 0.3), h); }
  // the tiers
  for (let i = 1; i <= n + 1; i++) {
    solid(a0 + T, a1 - T, F(i), E(i), i);
    for (const [p, q, col, tread] of tones) { const k = Math.max(1, Math.round((q - p) / 7)); for (let j = 0; j < k; j++) slab(lerp(p, q, j / k), lerp(p, q, (j + 1) / k), F(i), E(i), i, col, tread, Y(i - 1)); }
    for (const c of aisles) { K.block('cement', c - 0.7, c + 0.7, F(i) - 0.6, F(i), Y(i - 1), Y(i - 1) + rise / 2, { col: '#fbf7ee', sides: 'lrft' }); K.floor(rect(c - 0.7, c + 0.7, F(i) - 0.6, F(i)), Y(i - 1) + rise / 2); }
    // yellow side walls of the steps; beside each tread they are only a low kerb, so that you can walk into the rows
    if (cheeks && i > 1) for (const c of aisles) for (const s of [-0.84, 0.7]) { const u = c + s, b = F(i) - 0.46; K.panel('plaster', [u, b], [u, F(i)], [-1, 0], [[0, Y(i - 1) - 0.02], [0.46, Y(i - 1) - 0.02], [0.46, Y(i) + 0.34], [0, Y(i - 1) + 0.5]], { t: 0.14, col: YELLOW }); K.block('plaster', u, u + 0.14, F(i - 1), b, Y(i - 1), Y(i - 1) + 0.2, { col: YELLOW, sides: 'lrt' }); K.wall(u, u + 0.14, b, F(i), Y(i - 1), Y(i) + 0.4); }
  }
  // end walls that climb with the tiers
  for (const [u, s] of [[a0, -1], [a1, 1]]) {
    const line = [[0, y + 0.25], [0.3, y + 0.25], [B - 0.4, y + 0.9], [F(n + 1), Y(n + 1) + 0.95], [top + 0.25, Y(n + 1) + 0.95]], out = [[0, 0], [top + 0.25, 0], ...line.slice().reverse()]; K.panel('plaster', [u, 0], [u, top + 0.25], [s, 0], out, { t: T, col: YELLOW });
    const c = u - s * T / 2; for (let i = 0; i < line.length - 1; i++) K.sweep('plaster', [[c, line[i][0] - (i ? 0 : 0.05), line[i][1] - 0.01], [c, line[i + 1][0], line[i + 1][1] - 0.01]], T + 0.12, 0.1, { col: TRIM });
    for (let i = 0; i <= n + 1; i++) K.wall(u, u - s * T, F(i), E(i), 0, Y(i) + 1);
    K.block('plaster', u, u + s * 0.14, 0, top + T, 0, 0.4, { col: C.limeGrey, sides: 'lrfbt' }); for (let i = 1; i <= n + 1; i += 3) K.block('plaster', u, u + s * 0.1, F(i) - 0.2, F(i) + 0.2, 0, Y(i) + 0.45, { col: YELLOW, sides: 'lrfbt' });
  }
  // parapet at the top
  K.block('plaster', a0 + T, a1 - T, top, top + T, 0, Y(n + 1) + 0.95, { col: YELLOW, sides: 'fb' }); K.block('plaster', a0, a1, top - 0.06, top + T + 0.06, Y(n + 1) + 0.95, Y(n + 1) + 1.05, { col: TRIM, sides: 'lrfbtu' }); K.wall(a0, a1, top, top + T, 0, Y(n + 1) + 1.1);
  return { Y, F, front, aisles };
}

/** A row of plastic seats from a to b on a tier: front edge of the next tier at f, tread at y. pick(i) gives the colour of a seat, or null for a missing one. */
function seats(K, a, b, f, y, pick) {
  const m = K.m('plain'), n = Math.floor((b - a) / 0.52), s = (b - a) / n, N = K.dir(0, -1), M = K.dir(0, 1), h = y + 0.42;
  for (let i = 0; i < n; i++) {
    const col = pick(i); if (!col) continue; const c = lin(col), d = c.map(x => x * 0.78), p = a + i * s + 0.035, q = p + s - 0.07, X = (u, v, z) => K.X(u, v, z);
    m.quad(X(p, f - 0.45, h), X(q, f - 0.45, h), X(q, f - 0.08, h - 0.03), X(p, f - 0.08, h - 0.03), null, c, [0, 1, 0]); m.quad(X(p, f - 0.45, h - 0.1), X(q, f - 0.45, h - 0.1), X(q, f - 0.45, h), X(p, f - 0.45, h), null, d, [N[0], 0, N[1]]);
    m.quad(X(p, f - 0.08, h - 0.03), X(q, f - 0.08, h - 0.03), X(q - 0.04, f + 0.05, h + 0.36), X(p + 0.04, f + 0.05, h + 0.36), null, c, [N[0], 0, N[1]]); m.quad(X(p, f - 0.05, h - 0.03), X(q, f - 0.05, h - 0.03), X(q - 0.04, f + 0.08, h + 0.36), X(p + 0.04, f + 0.08, h + 0.36), null, d, [M[0], 0, M[1]]);
  }
}

/** The wing over the west stand: rises from the back edge to the front and bends over. b: depth in the stand, l / r: ends of the front and of the back edge. */
function wing(K, { front, back, l, r, yBack, yFront, col, deck }) {
  const at = (t) => lerp(back, front, t), H = (t) => yBack + (yFront - yBack) * 1.035 * (1 - (1 - t) ** 2.3) - (yFront - yBack) * 0.035 * t ** 6, U = (s, t) => lerp(lerp(l[1], l[0], t), lerp(r[1], r[0], t), s), m = K.m('plain'), th = 0.09;
  const sheet = lin('#b8b2a3'), dark = lin('#7b8185'), steel = '#596066', nt = 16;
  m.grid((s, t) => K.X(U(s, t), at(t), H(t)), 24, nt, { face: [0, 1, 0], col: (s, t) => { const k = 0.94 + 0.09 * hash(Math.round(s * 24), Math.round(t * 5), 8); return sheet.map(x => x * k); } });
  m.grid((s, t) => K.X(U(s, t), at(t), H(t) - th), 24, nt, { face: [0, -1, 0], col: dark });
  const along = (s, n, dy) => Array.from({ length: n + 1 }, (_, i) => [U(s, i / n), at(i / n), H(i / n) + dy]);
  for (let i = 1; i < 8; i++) K.sweep('plain', along(i / 8, 12, -0.01), 0.14, 0.05, { col: '#8b877b' });      // the seams of the sheeting
  for (const s of [0, 1]) K.sweep('plain', along(s, 14, -0.24), 0.08, 0.27, { col: '#8c9195' });
  K.sweep('plain', [[l[0] - 0.05, front - 0.12, yFront - 0.24], [r[0] + 0.05, front - 0.12, yFront - 0.24]], 0.24, 0.24, { col: '#c5cacb' }); K.sweep('plain', [[l[1], back + 0.04, yBack - 0.22], [r[1], back + 0.04, yBack - 0.22]], 0.1, 0.24, { col: '#8c9195' });      // gutter in front, edge at the back
  for (let j = 1; j < 14; j++) { const t = j / 14; K.sweep('plain', [[U(0, t), at(t), H(t) - th - 0.13], [U(1, t), at(t), H(t) - th - 0.13]], 0.08, 0.13, { col: '#6b7176', caps: false }); }      // purlins
  // ten ribs that get thinner towards the front, each on a column with slanted struts
  const tc = (back - col) / (back - front), deep = (t) => lerp(0.32, 0.85, Math.exp(-(((t - tc) / 0.34) ** 2)));
  for (let i = 0; i < 10; i++) {
    const s = (i + 0.35) / 9.7, R = Array.from({ length: 15 }, (_, j) => { const t = 0.01 + 0.98 * j / 14, d = deep(t); return [U(s, t), at(t), H(t) - th - 0.12, d]; });
    for (let j = 0; j < 14; j++) { const [a, c] = [R[j], R[j + 1]], w = 0.11, X = (p, g, d) => K.X(p[0] + g, p[1], p[2] - d); for (const g of [-1, 1]) { const N = K.dir(g, 0); m.quad(X(a, g * w, a[3]), X(c, g * w, c[3]), X(c, g * w, 0), X(a, g * w, 0), null, lin(steel), [N[0], 0, N[1]]); } m.quad(X(a, -w, a[3]), X(c, -w, c[3]), X(c, w, c[3]), X(a, w, a[3]), null, lin('#7b8287'), [0, -1, 0]); }
    { const [a] = R.slice(-1), N = K.dir(0, -1); m.quad(K.X(a[0] - 0.11, a[1], a[2] - a[3]), K.X(a[0] + 0.11, a[1], a[2] - a[3]), K.X(a[0] + 0.11, a[1], a[2]), K.X(a[0] - 0.11, a[1], a[2]), null, lin(steel), [N[0], 0, N[1]]); }
    const u = U(s, tc), foot = H(tc) - th - 0.12 - deep(tc), strut = (t, y) => K.sweep('plain', [[u, col, y], [U(s, t), at(t), H(t) - th - 0.1 - deep(t)]], 0.15, 0.15, { col: '#7b8287' });
    K.lathe('plaster', u, col, deck, [[0.3, 0], [0.3, 0.35], [0.2, 0.42], [0.18, foot - deck + 0.12]], { col: '#d9d6cb', n: 12 }); K.wall(u - 0.22, u + 0.22, col - 0.22, col + 0.22, deck, foot); strut(tc + 0.3, deck + 2.3); strut(tc * 0.2, deck + 2.5);
  }
  for (let j = 0; j < 6; j++) { const t0 = j / 6, t1 = (j + 1) / 6; K.floor([[U(0, t0), at(t0)], [U(1, t0), at(t0)], [U(1, t1), at(t1)], [U(0, t1), at(t1)]], H((t0 + t1) / 2)); }      // keeps rain and snow off the stand
}

/** White steel handrail between two points on the same level. */
function handrail(K, a, b, d, y, h) { const n = Math.max(1, Math.round((b - a) / 2)); for (let i = 0; i <= n; i++) { const u = lerp(a + 0.04, b - 0.04, i / n); K.box(u - 0.025, u + 0.025, d - 0.025, d + 0.025, y, y + h, STEEL); } for (const k of [0.5, 1]) K.sweep('plain', [[a, d, y + h * k - 0.03], [b, d, y + h * k - 0.03]], 0.055, 0.055, { col: STEEL }); }

export default function build(K) {
  // ---- outlines of the ground: what is not grass, court or bare earth is the grey asphalt of the running track
  const pitch = [[-51, -35.6], [50.8, -35.6], [50.9, 35.7], [-51, 35.7]], court = [-72.8, -51.6, -21, 21];
  const earthEdge = (v) => 46 + 27.6 * Math.sqrt(Math.max(0, 1 - (v / 36.4) ** 2)), eN = 14, eV = 34.6, earth = [...Array.from({ length: eN + 1 }, (_, i) => { const v = lerp(-eV, eV, i / eN); return [Math.max(51.6, earthEdge(v)), v]; }), [51.5, eV], [51.5, -eV]];
  const oval = [[-51.7, -47.2], [48.3, -47.7], [64.7, -46.8], [63.9, -34.9], [72.5, -27.8], [78.4, -19.7], [82.2, -10.9], [83.7, -1], [82.3, 12], [76.9, 24.3], [71.8, 33.4], [61.7, 39.2], [52.5, 42.7], [-55.8, 43.3], [-67.8, 36.7], [-75.1, 30.6], [-80.8, 23.3], [-84.6, 14.9], [-86.6, 6.7], [-84.6, -13], [-80.6, -22.5], [-75, -29.2], [-67.9, -33.8], [-68.5, -39.7], [-60.2, -44.3]];
  K.ground('asphalt', oval, GROUND, [0.9, 0.9, 0.9], [pitch, rect(...court), earth]);

  // ---- pitch: mown grass with worn brown patches
  const patches = [[[-38, 20], [-18, 14], 2.5], [[-30, -25], [-4, -24], 2], [[-46.5, 0.5], [-44, -1], 1.8], [[45.5, -1.5], [47, 1.5], 1.9], [[-39, 3.5], [-38.5, 4], 1.1], [[39.5, -2], [40.5, -2.5], 1.2]];
  const grass = (u, v) => { let k = 0; for (const [a, b, w] of patches) k = Math.max(k, smooth((w + 1.3 - toLine(u, v, [a, b]) + (noise(u / 2.2, v / 2.2, 2) - 0.5) * 1.8) / 2)); k = Math.max(k, smooth((noise(u / 9, v / 9, 6) - 0.74) * 3) * 0.5); const g = 0.86 + 0.26 * noise(u / 6, v / 6, 1); return MOWN.map((x, i) => lerp(x * g, WORN[i], k * 0.92)); };
  const onPitch = (s, t) => [lerp(lerp(-51, 50.8, s), lerp(-51, 50.9, s), t), lerp(-35.6, 35.7, t)];
  K.m('lawn').grid((s, t) => K.X(...onPitch(s, t), GROUND), 54, 38, { face: [0, 1, 0], col: (s, t) => grass(...onPitch(s, t)), uv: (s, t) => onPitch(s, t).map(x => x / 3) });
  const chalk = '#dfe6d2', gu = 50, gv = 34.9, line = (p) => stripe(K, p, 0.13, chalk, 0.45, '#5f8a3c'); line(closed(rect(-gu, gu, -gv, gv))); line([[0, -gv], [0, gv]]); line(ring(0, 0, 9.15)); line(ring(0, 0, 0.12, 0, 360, 8));
  for (const s of [-1, 1]) { for (const [d, w] of [[16.5, 20.16], [5.5, 9.16]]) line([[s * gu, -w], [s * (gu - d), -w], [s * (gu - d), w], [s * gu, w]]); line(ring(s * (gu - 11), 0, 9.15, s > 0 ? 127 : -53, s > 0 ? 233 : 53, 10)); line(ring(s * (gu - 11), 0, 0.12, 0, 360, 6)); K.near(() => goal(K.turn(s * gu, 0, s > 0 ? 3 : 1), 7.32, 2.44, 1.9, 0.36)); }

  // ---- running track: a few faded lane lines
  for (let i = 0; i < 4; i++) { const w = 36.9 + 1.22 * i, end = (c, a, s) => Array.from({ length: 47 }, (_, j) => { const q = Math.PI * (j / 46 - 0.5); return [c + s * Math.cos(q) * a, s * Math.sin(q) * w]; }); stripe(K, closed([...end(46, 28.2 + 1.9 * i, 1), ...end(-46, 33 + 1.22 * i, -1)]), 0.07, '#d2d1cb', 0.75, '#8d8d8a'); }

  // ---- south end: bare earth with dry weeds
  K.m('asphalt').grid((s, t) => { const v = lerp(-eV, eV, t); return K.X(lerp(51.5, Math.max(51.6, earthEdge(v)), s), v, GROUND); }, 9, eN * 2, { face: [0, 1, 0], uv: (s, t) => { const v = lerp(-eV, eV, t); return [lerp(51.5, earthEdge(v), s) / 4, v / 4]; }, col: (s, t) => { const k = smooth((noise(s * 5, t * 14, 3) - 0.5) * 3), g = 0.86 + 0.26 * noise(s * 4, t * 11, 7); return EARTH.map((x, i) => lerp(x, WEEDS[i], k) * g); } });

  // ---- north end: court, half dark green artificial grass, half worn concrete
  const [cu0, cu1, cv0, cv1] = court; K.ground('lawn', rect(cu0, cu1, cv0, 0), GROUND, TURF); K.ground('cement', rect(cu0, cu1, 0, cv1), GROUND, [1.22, 1.2, 1.12]);
  { const w = (p) => stripe(K, p, 0.09, '#eef0ea', 0.2, '#4f7a55'), a = cu0 + 0.8, b = cu1 - 0.8, m = (a + b) / 2, c = -10.5; w(closed(rect(a, b, cv0 + 0.8, -0.8))); w([[m, cv0 + 0.8], [m, -0.8]]); w(ring(m, c, 2.6, 0, 360, 20)); for (const [e, s] of [[a, 1], [b, -1]]) { w(ring(e, c, 5, s > 0 ? -90 : 90, s > 0 ? 90 : 270, 14)); K.near(() => goal(K.turn(e, c, s > 0 ? 1 : 3), 3, 2, 1, 0.4)); } }

  // ---- west stand, seen along its own depth: b = 0 is its front wall, +b goes up the tiers
  const W = K.sub(0, -47.2, 1, 0, true), plainTread = [1.12, 1.08, 0.96], blueTread = [0.86, 1.1, 1.22];
  const w = stand(W, { a0: -51.7, a1: 48.3, y: 1.1, B: 2.7, n: 11, run: 1.45, rise: 0.44, top: 20.9, aisles: [-40.25, -28.05, -5.15, 14.35, 37.25], cheeks: true, tones: [[-51.45, -28.75, PALE_BLUE, blueTread], [-28.75, 37.95, YELLOW, plainTread], [37.95, 48.05, PALE_BLUE, blueTread]] });
  for (const [a, b] of w.front) { W.block('plaster', a, b, 0, 0.25, 0, 1.3, { col: YELLOW, sides: 'lrfb' }); W.block('plaster', a - 0.05, b + 0.05, -0.06, 0.31, 1.3, 1.4, { col: TRIM, sides: 'lrfbtu' }); W.block('plaster', a - 0.02, b + 0.02, -0.04, 0.1, 0, 0.22, { col: C.limeGrey, sides: 'lrft' }); W.wall(a, b, 0, 0.25, 0, 2.2); W.near(() => handrail(W, a, b, 0.12, 1.4, 0.75)); }
  for (const c of w.aisles) for (const s of [-1, 1]) { W.block('plaster', c + s, c + s * 1.16, 0.25, 1.2, 0, 1.5, { col: YELLOW, sides: 'lrbt' }); W.wall(c + s, c + s * 1.16, 0.1, 1.2, 0, 2); }
  // seats: red with some white in the middle, grey-blue and white on both sides, few on the uncovered ends
  W.near(() => { for (let i = 1; i <= 11; i++) for (const [a, b, kind] of [[-51.2, -41.15, 2], [-39.35, -28.95, 2], [-27.15, -6.05, 1], [-4.25, 13.45, 0], [15.25, 36.35, 1], [38.15, 47.8, 2]]) if (kind || i > 1) seats(W, a, b, w.F(i + 1), w.Y(i), (j) => { const h = hash(j, i, kind + a), g = noise(j / 5, i / 2, 9); return kind === 0 ? (h < 0.13 ? WHITE : RED) : kind === 1 ? (g + h * 0.4 < 0.86 ? GREY_BLUE : WHITE) : h < 0.07 ? '#9db7c4' : null; }); });
  for (let i = 1; i <= 11; i++) for (const [a, b] of [[-27.15, -6.05], [-4.25, 13.45], [15.25, 36.35]]) if (i > 1 || a !== -4.25) W.floor(rect(a, b, w.F(i + 1) - 0.45, w.F(i + 1)), w.Y(i) + 0.42);
  // the long low table for the guests of honour
  W.block('plaster', -3.8, 13, 2.76, 3.1, w.Y(1), w.Y(1) + 0.72, { col: '#f0e3bd', solid: 1 }); W.block('plain', -3.9, 13.1, 2.7, 3.22, w.Y(1) + 0.72, w.Y(1) + 0.79, { col: '#d9736f', sides: 'lrfbtu' });
  wing(W, { front: 2.8, back: 25.6, l: [-27.8, -23.3], r: [37, 32.5], yBack: 9.5, yFront: 14, col: 20.35, deck: w.Y(12) });

  // ---- rooms behind the west stand: a plain back wall of two storeys
  const back = 26.4; W.block('plaster', -51.7, 48.3, 21.15, back, 0, 6.2, { col: YELLOW, topMat: 'cement', sides: 'lrbt' }); W.wall(-51.7, 48.3, 21.15, back, 0, 7.4); W.block('plaster', -51.85, 48.45, back - 0.15, back + 0.12, 6.2, 6.75, { col: YELLOW, sides: 'lrfb' }); W.block('plaster', -51.95, 48.55, back - 0.22, back + 0.2, 6.75, 6.85, { col: TRIM, sides: 'lrfbtu' });
  { const R = W.turn(-1.7, back, 2); for (const [y0, y1, c] of [[0, 0.4, C.limeGrey], [3.15, 3.32, TRIM]]) R.block('plaster', -50.2, 50.2, -0.18, 0.02, y0, y1, { col: c, sides: 'lrftu' });
    for (let i = 0; i <= 12; i++) { const a = -50 + i * 100 / 12; R.block('plaster', a - 0.2, a + 0.2, -0.14, 0.02, 0, 6.2, { col: YELLOW, sides: 'lrf' }); if (i === 12) break; const c = a + 100 / 24; if (i % 3 === 1) pane(R, c - 0.75, c + 0.75, 0, 0.1, 2.35, { col: '#5a4636', sill: false }); else pane(R, c - 0.6, c + 0.6, 0, 1.2, 2.3); pane(R, c - 0.6, c + 0.6, 0, 4.2, 5.3); } }

  // ---- east stand: lower, without a roof
  const O = K.sub(0, 42.7, 1, 0), e = stand(O, { a0: -55.8, a1: 52.5, y: 0.42, B: 2.5, n: 8, run: 1.45, rise: 0.44, top: 16.5, aisles: [-41, -20, 16.7, 37], tones: [[-55.55, -20.7, PALE_BLUE, blueTread], [-20.7, 17.4, YELLOW, plainTread], [17.4, 52.25, PALE_BLUE, blueTread]] });
  for (const [a, b] of e.front) {      // white balustrade of short upright posts along the track
    O.block('plaster', a, b, 0, 0.2, 0, 0.5, { col: C.lime, sides: 'lrfbt' }); O.block('plaster', a, b, 0.01, 0.19, 0.8, 0.9, { col: TRIM, sides: 'lrfbtu' }); O.wall(a, b, 0, 0.2, 0, 1.4);
    const n = Math.round((b - a) / 0.45); for (let i = 0; i <= n; i++) { const u = lerp(a + 0.08, b - 0.08, i / n), r = i % 6 && i < n ? 0.045 : 0.08; O.box(u - r, u + r, 0.04, 0.16, 0.5, 0.8, TRIM); }
  }
  // two-storey box of the announcer in the middle, with a dark band of windows
  { const a = -3.4, b = 0.1, f = 1.1, g = 4.1; O.block('plaster', a, b, f, g, 0, 4.3, { col: '#f1e6c2', solid: 1 }); O.block('plaster', a - 0.06, b + 0.06, f - 0.06, g, 2.42, 2.58, { col: TRIM, sides: 'lrftu' }); O.block('plaster', a - 0.22, b + 0.22, f - 0.25, g + 0.2, 4.3, 4.5, { col: TRIM, sides: 'lrfbtu' });
    const band = (k, L) => { k.box(0.2, L - 0.2, -0.03, 0.02, 3.05, 3.95, GLASS); for (let i = 0; i <= 4; i++) { const s = 0.2 + (L - 0.4) * i / 4; k.box(s - 0.04, s + 0.04, -0.06, 0.02, 3, 4, TRIM); } k.box(0.12, L - 0.12, -0.12, 0.02, 2.95, 3.05, TRIM); k.box(0.12, L - 0.12, -0.06, 0.02, 3.95, 4.02, TRIM); }; band(O.sub(a, f, 1, 0), 3.5); band(O.turn(a, g, 3), 3); band(O.turn(b, f, 1), 3); pane(O.turn(a, f, 3), -1.75, -0.95, 0, 0.5, 2.3, { col: '#6b7f86', sill: false, bars: 0 }); }
  // weeds and dry grass between the tiers of the middle part, and on the bare earth
  K.near(() => {
    const m = K.m('plain'), tuft = (Q, u, b, y, s, k) => { for (let j = 0; j < 4; j++) { const a = hash(u, j, k) * 6.28, r = s * (0.5 + hash(j, b, k) * 0.6), x = Math.cos(a), z = Math.sin(a), c = lin(hash(j, k, 1) < 0.7 ? '#a8935c' : '#7f8a48'), P = [Q.X(u - z * 0.05, b + x * 0.05, y), Q.X(u + z * 0.05, b - x * 0.05, y), Q.X(u + x * r * 0.7, b + z * r * 0.7, y + r)]; for (const q of [P, [P[0], P[2], P[1]]]) for (const p of q) m.vert(p, [0, 1, 0], [0, 0], c); } };
    for (let i = 0; i < 90; i++) { const t = 1 + Math.floor(hash(i, 1, 11) * 9); tuft(O, lerp(-18.5, 15.2, hash(i, 2, 11)), e.F(t) - 0.05, e.Y(t - 1), 0.32, i); }
    for (let i = 0; i < 190; i++) { const v = lerp(-31, 31, hash(i, 3, 12)); tuft(K, lerp(52, earthEdge(v) - 0.5, hash(i, 4, 12)), v, GROUND, 0.28, i); }
  });
  { const R = O.turn(0, 16.75, 2); for (let i = 0; i <= 12; i++) { const a = -52.4 + i * 108 / 12; R.block('plaster', a - 0.2, a + 0.2, -0.12, 0.02, 0, 5.2, { col: YELLOW, sides: 'lrf' }); } R.block('plaster', -52.6, 55.9, -0.16, 0.02, 0, 0.4, { col: C.limeGrey, sides: 'ft' }); }

  // ---- walls round both ends; the main gate towards the square, a small one beside the west stand
  yellowWall(K, [[-51.8, -47.2], [-60.2, -44.3], [-68.5, -39.7], [-67.9, -33.8], [-75, -29.2], [-80.6, -22.5], [-84.6, -13], [-86.3, 4.4]]); yellowWall(K, [[-84.95, 11.3], [-80.8, 23.3], [-75.1, 30.6], [-67.8, 36.7], [-55.9, 43.1]]);
  yellowWall(K, [[48.4, -47.6], [57.9, -47.2]]); yellowWall(K, [[62.1, -47], [64.7, -46.8], [63.9, -34.9], [72.5, -27.8], [78.4, -19.7], [82.2, -10.9], [83.7, -1], [82.3, 12], [76.9, 24.3], [71.8, 33.4], [61.7, 39.2], [52.6, 42.8]]);
  const G = K.sub(-85.62, 7.85, -0.192, -0.981); gate(G, 6, 3.3, 0.85); G.text([-3, -0.215], [3, -0.215], 3.66, 4.41, [0, -1], 0); K.info(-82.4, 4.2, 1.3, 'Đọc về sân vận động', 'Sân vận động Sơn Tây', 'svd');
  gate(K.sub(60, -47.1, 1, 0.03), 3, 2.5, 0);

  // ---- the square in front of the main gate: light grey concrete, trees along the wall
  K.ground('asphalt', [[-89.3, -35.9], [-90.2, 29], [-69, 31.9], [-70.5, 34.4], [-74.8, 30.4], [-80.5, 23.1], [-84.3, 14.8], [-86.3, 6.7], [-84.3, -13], [-80.3, -22.3], [-74.8, -28.9], [-67.9, -33.5]], 0.027, [2.1, 2.06, 1.95]);
  for (const [u, v, s] of [[-83.8, -20.5, 0.95], [-86.7, -13.6, 1.05], [-88, -5, 0.9], [-87.6, 15.6, 0.95], [-84.8, 21.4, 1.05], [-80.2, 27.2, 0.9]]) K.tree(u, v, s, 'sau');
  for (let i = 0; i < 12; i++) K.tree(-50 + i * 8.5 + ((i * 7) % 5 - 2) * 0.7, -82 + ((i * 3) % 7 - 3) * 0.9, 1.25 + ((i * 37) % 10) * 0.04, i % 3 ? 'xacu' : 'sau');      // the big trees behind the west stand (satellite picture)

  // ---- two-storey house at the north end of the east stand: awnings, round corner column, open terrace under a metal roof
  { const a = -74, b = -62, f = 41, g = 48, mid = 44.2, Y = 3.55, top = 6.35, slope = (u0, u1, v0, y0, v1, y1, col) => { K.m('tiled').quad(K.X(u0, v0, y0), K.X(u1, v0, y0), K.X(u1, v1, y1), K.X(u0, v1, y1), [0, 0, (u1 - u0) / 1.2, 0.8], lin(col), [0, 1, 0]); };
    K.block('plaster', a, b, f, g, 0, Y - 0.15, { col: YELLOW, solid: 1, sides: 'lrfb' }); K.block('plaster', a - 0.05, b + 0.05, f - 0.05, g + 0.05, 0, 0.4, { col: C.limeGrey, sides: 'lrfbt' }); K.block('plaster', a - 0.3, b + 0.3, f - 0.3, g + 0.1, Y - 0.15, Y + 0.05, { col: TRIM, topMat: 'cement', sides: 'lrfbtu' });
    K.block('plaster', a, b, mid, g, Y + 0.05, top, { col: YELLOW, solid: 1, sides: 'lrfb' });
    for (const [c, w2, y0, y1, door] of [[-70.9, 0.8, 0.9, 2.2, 0], [-68, 0.7, 0.08, 2.35, 1], [-65.1, 0.8, 0.9, 2.2, 0]]) { pane(K, c - w2, c + w2, f, y0, y1, door ? { col: '#5a4636', sill: false } : { bars: 2 }); slope(c - w2 - 0.45, c + w2 + 0.45, f - 0.95, 2.45, f, 3.05, '#c06a3c'); for (const s of [-1, 1]) K.sweep('plain', [[c + s * (w2 + 0.3), f, 2.35], [c + s * (w2 + 0.3), f - 0.85, 2.44]], 0.06, 0.06, { col: '#6f5a48' }); K.box(c - w2 - 0.45, c + w2 + 0.45, f - 0.97, f - 0.92, 2.37, 2.47, '#7d4a30'); }
    pane(K, -71.6, -70.2, mid, Y + 0.95, Y + 2.2); pane(K, -66.1, -64.7, mid, Y + 0.95, Y + 2.2); pane(K, -68.5, -67.5, mid, Y + 0.08, Y + 2.2, { col: '#5a4636', bars: 0, sill: false });
    for (const [k, L] of [[K.turn(b, f, 1), g - f], [K.turn(a, g, 3), g - f], [K.turn(b, g, 2), b - a]]) for (const s of L > 8 ? [0.3, 0.68] : [0.75]) for (const y of [1, Y + 1]) pane(k, L * s - 0.55, L * s + 0.55, 0, y, y + 1.1);
    K.lathe('plaster', a + 0.35, f + 0.35, 0, [[0.95, 0], [0.95, 0.4], [0.85, 0.45], [0.85, Y - 0.15], [0.98, Y - 0.1], [0.98, Y + 0.1], [0.85, Y + 0.15], [0.85, 7.25], [1, 7.35], [1.04, 7.55], [0.8, 7.62], [0, 7.95]], { col: '#f1e2b0', n: 24 }); K.wall(a - 0.4, a + 1.1, f - 0.4, f + 1.1, 0, 7);
    for (const u of [-69.9, -65.9, b - 0.15]) K.lathe('plaster', u, f, Y, [[0.17, 0], [0.13, 0.15], [0.12, top - Y - 0.15], [0.2, top - Y]], { col: TRIM, n: 10 });
    const posts = (p, q) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.round(L / 0.28), k = K.sub(...p, (q[0] - p[0]) / L, (q[1] - p[1]) / L); k.box(0, L, -0.09, 0.09, Y + 0.9, Y + 1, TRIM, { under: 1 }); k.box(0, L, -0.08, 0.08, Y + 0.05, Y + 0.15, TRIM); K.near(() => { for (let i = 0; i < n; i++) k.lathe('plain', L * (i + 0.5) / n, 0, Y + 0.15, [[0.04, 0], [0.075, 0.25], [0.035, 0.5], [0.05, 0.75]], { col: TRIM, n: 6 }); }); }; posts([a + 1.1, f], [b, f]); posts([b, f], [b, mid]); posts([a, mid], [a, f + 1.1]);
    // low metal roof with standing seams
    const A = a - 0.7, B = b + 0.7, F = f - 0.8, E = g + 0.6, c = (F + E) / 2, r = 2.6, h = 1.05, col = '#2f5358', P = K.m('plain'), X = (u, v, y) => K.X(u, v, y), z = top + 0.12; K.box(A, B, F, E, top, z, '#4a6b70', { under: 1 });
    const face = (p, q, s, t, k) => P.quad(X(...p), X(...q), X(...s), X(...t), null, lin(col).map(x => x * k), [0, 1, 0]); face([A, F, z], [B, F, z], [B - r, c, z + h], [A + r, c, z + h], 1); face([B, E, z], [A, E, z], [A + r, c, z + h], [B - r, c, z + h], 0.94); face([A, E, z], [A, F, z], [A + r, c, z + h], [A + r, c, z + h], 0.9); face([B, F, z], [B, E, z], [B - r, c, z + h], [B - r, c, z + h], 0.97);
    K.near(() => { const n = 20; for (let i = 0; i <= n; i++) { const u = lerp(A, B, i / n), t = Math.min(1, (u - A) / r, (B - u) / r); if (t > 0.02) for (const v of [F, E]) K.sweep('plain', [[u, v, z - 0.01], [u, lerp(v, c, t), z + h * t - 0.01]], 0.05, 0.05, { col: '#3d666b', caps: false }); } }); K.sweep('plain', [[A + r, c, z + h - 0.03], [B - r, c, z + h - 0.03]], 0.22, 0.08, { col: '#3d666b' });
  }

  // ---- small artificial pitch behind the east stand, with a net fence on thin posts
  { const q = [[-83.7, 70.9], [-30, 70.6], [-31.1, 89.3], [-78.8, 83.5]], at = (s, t) => [lerp(lerp(q[0][0], q[1][0], s), lerp(q[3][0], q[2][0], s), t), lerp(lerp(q[0][1], q[1][1], s), lerp(q[3][1], q[2][1], s), t)], w3 = (p) => stripe(K, p, 0.1, '#f3f5ee'), i = 0.03, j = 0.07; K.ground('lawn', q, GROUND, BRIGHT);
    w3(closed([at(i, j), at(1 - i, j), at(1 - i, 1 - j), at(i, 1 - j)])); w3([at(0.5, j), at(0.5, 1 - j)]); w3(ring(...at(0.5, 0.5), 3, 0, 360, 20));
    for (const [s, x] of [[i, 1], [1 - i, -1]]) { const A = at(s, 0), B = at(s, 1), d = [(B[0] - A[0]) * x, (B[1] - A[1]) * x], g = Math.atan2(d[1], d[0]) * 180 / Math.PI; w3(ring(...at(s, 0.5), 5, g - 180, g, 14)); K.near(() => goal(K.sub(...at(s, 0.5), ...d), 3, 2, 1, 0.4)); }      // the ends are not quite square
    const fence = (p, r) => { const L = Math.hypot(r[0] - p[0], r[1] - p[1]), k = K.sub(...p, (r[0] - p[0]) / L, (r[1] - p[1]) / L), n = Math.max(1, Math.round(L / 4)), g = '#5f7d6b'; for (let x = 0; x <= n; x++) k.lathe('plain', L * x / n, 0, 0, [[0.045, 0], [0.035, 5.05]], { col: '#7d8a86', n: 6 }); k.wall(0, L, -0.06, 0.06, 0, 5); K.near(() => { for (const y of [0.05, 2.5, 5]) k.sweep('plain', [[0, 0, y - 0.02], [L, 0, y - 0.02]], 0.04, 0.04, { col: g, caps: false }); for (let y = 1; y < 12; y++) if (y !== 6) wire(k, [[0, 0, y * 0.417], [L, 0, y * 0.417]], 0.012, [0, 0, 1], g); for (let x = 1; x < L / 0.42; x++) wire(k, [[x * 0.42, 0, 0.04], [x * 0.42, 0, 5]], 0.012, [1, 0, 0], g); }); };
    fence(q[0], q[1]); fence(q[1], q[2]); fence(q[2], q[3]); fence(q[3], at(0, 0.88)); fence(at(0, 0.75), q[0]);      // the entrance is beside the goal
  }

  // ---- floodlight: one tall pole with a ring of lamps beyond the south end
  K.glow(70, 45, 14.8, { halo: 5 }); K.lathe('plain', 70, 45, 0, [[0.42, 0], [0.42, 0.3], [0.24, 0.32], [0.12, 15.6], [0.05, 16.1]], { col: '#a9b0b3', n: 12 }); K.wall(69.7, 70.3, 44.7, 45.3, 0, 8); K.sweep('plain', ring(70, 45, 1.1, 0, 360, 18).map(p => [...p, 15.2]), 0.09, 0.09, { col: '#8d9598', caps: false });
  for (let i = 0; i < 8; i++) { const a = i * 45, k = K.sub(70, 45, Math.cos(a * Math.PI / 180), Math.sin(a * Math.PI / 180)); k.sweep('plain', [[0.1, 0, 15.5], [1.1, 0, 15.24]], 0.06, 0.06, { col: '#8d9598', caps: false }); k.box(1.02, 1.36, -0.24, 0.24, 14.86, 15.2, '#6d757a', { under: 1 }); k.flat(1.04, 1.34, -0.21, 0.21, 14.85, '#f6f2dc', -1); }
}
