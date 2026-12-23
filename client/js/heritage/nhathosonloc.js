// Nhà thờ chính tòa Sơn Lộc, the cathedral of the diocese of Hưng Hóa: grey cement render that imitates stone, a square bell tower before the
// front, a cross-shaped church with tiled gable roofs, low rooms between the arms, and a wide dome of small coffers over the crossing.
// u: right, v: into the church; (0, 0) is the middle of the tower's front. Outlines: map and satellite picture; heights: proportions in photographs.
import { C, ART, artUV, arch, circle } from './kit.js';
import { hash, lin } from '../townkit.js';

export const WORDS = [];

const RENDER = '#c9c5b4', TRIM = '#b1ad9c', SHADE = '#8b8778', CREAM = '#f1ebda', GLASS = '#46525a', TILES = '#c4623c', DOOR = '#8c3026', MARBLE = '#d0dae1', COLUMN = [0.98, 1.1, 1.22], CAPITAL = [1.06, 1.12, 1.17];
const FLOOR = 0.45, PAVE = 0.1;      // floor of the church, top of the paving round it
const X = 10.75, FRONT = 4.35, BACK = 44.1, EAVES = 9.85, RIDGE = 2.35, MID = 25;      // outer walls, eaves and rise of the high roofs, middle of the dome
const rect = (a, b, c, d) => [[a, c], [b, c], [b, d], [a, d]];

export default function build(K) {
  // ================================================================ tools for this building
  /** The kit turned so that A → B runs to the right and the outside lies in front (−v). Outlines go round anticlockwise. */
  const edge = (a, b) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); return [K.sub(a[0], a[1], (b[0] - a[0]) / L, (b[1] - a[1]) / L), L]; };
  /** The kit turned round (u, v) by the angle a (0: looking to −v), for round and eight-sided bodies. */
  const round = (u, v, a) => K.sub(u, v, Math.cos(a), Math.sin(a));
  /** Edges of an opening, from depth v0 to v1 behind the wall; edges on the floor are left out. */
  const reveal = (k, ring, v0, v1, col, mat) => {
    const m = k.m(mat), c = lin(col); let s = 0; ring.forEach((p, i) => { const q = ring[(i + 1) % ring.length]; s += p[0] * q[1] - q[0] * p[1]; });
    ring.forEach((p, i) => { const q = ring[(i + 1) % ring.length], ds = q[0] - p[0], dy = q[1] - p[1]; if (Math.hypot(ds, dy) < 1e-4) return; const N = k.dir(-dy * Math.sign(s), 0); m.quad(k.X(p[0], v0, p[1]), k.X(p[0], v1, p[1]), k.X(q[0], v1, q[1]), k.X(q[0], v0, q[1]), [0, p[1] / 4, (v1 - v0) / 4, q[1] / 4], c, [N[0], ds * Math.sign(s), N[1]]); });
  };
  /** Wall at depth v with openings, t thick; back: colour of the far side, clean paint (null: not drawn). */
  const wall = (k, v, out, holes, t, { col = RENDER, back = null, mat = 'plaster' } = {}) => { const o = { holes, both: false, rim: false }; k.panel(mat, [0, v], [1, v], [0, -1], out, { ...o, col }); if (back) k.panel('plain', [0, v + t], [1, v + t], [0, 1], out, { ...o, col: back }); for (const h of holes) reveal(k, h, v, v + t, col, mat); };
  const box = (s0, s1, y0, y1) => [[s0, y0], [s1, y0], [s1, y1], [s0, y1]];
  /** Plain pane or dark ground behind an opening. */
  const pane = (k, s0, s1, y0, y1, v, col = GLASS) => k.sheet(k.m('plain'), [s0, v], [s1, v], y0, y1, [0, -1], null, col);
  /** Window filled with pierced cement tiles, two in the width; seen from both sides. */
  const grille = (k, s0, s1, y0, y1, v) => { const [a, b, c, d] = artUV(ART.vents), q = (s1 - s0) * 2; for (let y = y0; y < y1 - 0.01; y += q) { const t = Math.min(1, (y1 - y) / q); k.sheet(k.m('art'), [s0, v], [s1, v], y, y + q * t, [0, -1], [a, b, a + (c - a) / 2, b + (d - b) * t], [0.66, 0.75, 0.92]); } };
  /** Moulding along a path: prof = [[how far out, height], …] from bottom to top, mitred at the corners. */
  const mould = (path, prof, { col = TRIM, closed = false, k = K } = {}) => {
    const n = path.length, m = k.m('plaster'), c = lin(col), E = path.map((p, i) => { const q = path[(i + 1) % n], L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[0] - p[0]) / L, (q[1] - p[1]) / L, L]; });
    const M = path.map((_, i) => { const a = E[closed || i ? (i + n - 1) % n : 0], b = E[closed || i < n - 1 ? i : n - 2], l = 1 + a[0] * b[0] + a[1] * b[1]; return [(a[1] + b[1]) / l, -(a[0] + b[0]) / l]; }), at = (i, [d, y]) => k.X(path[i][0] + M[i][0] * d, path[i][1] + M[i][1] * d, y);
    let s = 0; for (let i = 0; i < (closed ? n : n - 1); i++) { const e = E[i], j = (i + 1) % n, N = k.dir(e[1], -e[0]); let h = 0; for (let q = 0; q < prof.length - 1; q++) { const a = prof[q], b = prof[q + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), dy = b[1] - a[1]; m.quad(at(i, a), at(j, a), at(j, b), at(i, b), [s / 4, (a[1] + h) / 4, (s + e[2]) / 4, (a[1] + h + l) / 4], c, [N[0] * dy, a[0] - b[0], N[1] * dy]); h += l * 0.5; } s += e[2]; }
  };
  /** Frieze of little hanging arches under the line y1 (g: slope of that line). */
  const frieze = (k, s0, s1, y1, { h = 0.52, step = 0.6, d = 0.1, g = 0, n = 3, col = RENDER, dark = SHADE } = {}) => {
    const c = Math.max(1, Math.round((s1 - s0) / step)), w = (s1 - s0) / c, r = w * 0.35, Y = (s) => y1 + g * (s - s0), out = [[s0, Y(s0)], [s1, Y(s1)]];
    for (let i = c - 1; i >= 0; i--) { const a = s0 + i * w, m = a + w / 2, b = Y(m) - h; out.push([a + w, b], [m + r, b]); for (let j = 0; j <= n; j++) { const q = Math.PI * j / n; out.push([m + Math.cos(q) * r, b + h * 0.16 + Math.sin(q) * r]); } out.push([m - r, b], [a, b]); }
    k.panel('plaster', [0, -d], [1, -d], [0, -1], out.filter((p, i) => !i || Math.hypot(p[0] - out[i - 1][0], p[1] - out[i - 1][1]) > 1e-4), { t: d, both: false, col }); k.sheet(k.m('plain'), [s0, -0.014], [s1, -0.014], Y(s0) - h, Y(s0) - 0.05, [0, -1], null, dark, Y(s1) - h, Y(s1) - 0.05);
  };
  /** Raised band round the head of an arch. */
  const hood = (k, c, ys, r, w, d, v = 0, { kind = 'round', rise = null, col = TRIM, mat = 'plaster', n = 10 } = {}) => k.panel(mat, [0, v - d], [1, v - d], [0, -1], [...arch(c - r - w, c + r + w, ys, ys, kind, n, rise && rise + w).slice(2), ...arch(c - r, c + r, ys, ys, kind, n, rise).slice(2).reverse()], { t: d, both: false, col });
  /** Row of small blocks under a cornice. */
  const dentils = (k, s0, s1, y, h, v, d = 0.12, n = 12) => { const w = (s1 - s0) / n; for (let i = 0; i < n; i++) k.block('plaster', s0 + (i + 0.25) * w, s0 + (i + 0.75) * w, v - d, v, y, y + h, { col: RENDER, sides: 'lrfu' }); };
  /** Buttress with sloping shoulders, w wide, d deep at its foot. */
  const buttress = (k, s, w, d, H) => {
    const side = [[d, 0], [d, H * 0.42], [d * 0.62, H * 0.53], [d * 0.62, H * 0.78], [0, H * 0.93]]; k.panel('plaster', [s + w / 2, 0], [s + w / 2, -1], [1, 0], [[0, 0], ...side], { t: w, col: RENDER, rim: false }); mould([[s - w / 2, 0], [s + w / 2, 0]], side, { k, col: RENDER }); k.block('plaster', s - w / 2 - 0.05, s + w / 2 + 0.05, -d - 0.06, 0, 0, 0.9, { col: TRIM, sides: 'lrft' }); k.wall(s - w / 2, s + w / 2, -d, 0, 0, H);
  };
  /** Draws fn() and then pulls everything towards the upright axis at (u, v) by the factor f(height): slender shafts, bulging caps. */
  const taper = (u, v, f, fn) => {
    const M = [K.m('plaster'), K.m('plain')], from = M.map(m => m.p.length), [x, z] = K.p(u, v); fn();
    M.forEach((m, q) => { const p = m.p; for (let i = from[q]; i < p.length; i += 9) { for (let j = i; j < i + 9; j += 3) { const s = f(p[j + 1]); p[j] = x + (p[j] - x) * s; p[j + 2] = z + (p[j + 2] - z) * s; } const a = [p[i + 3] - p[i], p[i + 4] - p[i + 1], p[i + 5] - p[i + 2]], b = [p[i + 6] - p[i], p[i + 7] - p[i + 1], p[i + 8] - p[i + 2]], N = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], l = Math.hypot(...N) || 1; for (let j = 0; j < 9; j++) m.n[i + j] = N[j % 3] / l; } });
  };
  const both = (fn) => { fn(1); fn(-1); };

  // ================================================================ ground: drive of concrete, brick paving with a kerb round the church
  K.ground('cement', [[-17, -6], [14, -6], [14, 0.1], [-13.4, 0.1], [-13.4, 12.6], [-17, 12.6]], 0.037, '#d8d6d0');
  const strip = [[-13.3, 0], [14, 0], [14, 45.6], [6.6, 45.6], [5.2, 48], [-6, 48], [-7.4, 45.6], [-11.6, 45.6], [-13.3, 43.4]];
  K.prism('stone', strip, 0, PAVE, { col: C.stoneDark, topMat: 'lane', topCol: '#978c87', floor: 1 }); K.ground('cement', [[-13.2, 0.1], [-10.6, 0.1], [-10.6, 45.5], [-11.7, 45.5], [-13.2, 43.4]], PAVE + 0.004, '#cfccc4');
  K.sweep('stone', [...strip, strip[0]].map(p => [...p, 0]), 0.2, PAVE + 0.04, { col: C.stone, caps: false });

  // ================================================================ tower
  const TV = 2.95;      // middle of the shaft
  // ---- porch: steep gable, round portal in three steps with little columns, red door standing open
  const SP = 2.85, gable = [[-2.35, 0], [2.35, 0], [2.35, 3.3], [0, 6.2], [-2.35, 3.3]], slope = 2.9 / 2.35;
  [1.62, 1.43, 1.24].forEach((r, i) => {
    K.panel('plaster', [0, i * 0.185], [1, i * 0.185], [0, -1], gable, { holes: [arch(-r, r, FLOOR, SP, 'round', 16)], t: 0.185, both: false, col: i ? TRIM : RENDER });
    both((s) => { const u = s * (r - 0.1), v = i * 0.185 + 0.09; K.lathe('plaster', u, v, FLOOR, [[0.1, 0], [0.1, 0.14], [0.065, 0.2], [0.065, SP - FLOOR - 0.34], [0.1, SP - FLOOR - 0.2], [0.13, SP - FLOOR - 0.08], [0.13, SP - FLOOR]], { col: RENDER, n: 8 }); });
  });
  hood(K, 0, SP, 1.62, 0.14, 0.07, 0, { n: 14 });
  for (const s of [-1, 1]) { frieze(K, s < 0 ? -2.35 : 0, s < 0 ? 0 : 2.35, s < 0 ? 3.24 : 6.14, { g: -s * slope, h: 0.62, step: 0.39, d: 0.09 }); K.sweep('plaster', [[s * 2.5, 0.24, 3.06], [0, 0.24, 3.06 + 2.5 * slope]], 0.78, 0.17, { col: TRIM }); }
  for (let i = 0; i < 3; i++) K.block('stone', -1.75 - (2 - i) * 0.34, 1.75 + (2 - i) * 0.34, -0.36 * (3 - i), i > 1 ? 0.6 : 0, 0, (i + 1) * 0.15, { col: C.stone, sides: 'lrft', floor: 1 });
  // ---- base storey: blind arches at the sides, small arches under the cornice
  const base = [[-2.8, FRONT], [-2.8, 0.555], [2.8, 0.555], [2.8, FRONT]];
  wall(K, 0.555, box(-2.8, 2.8, 0, 6.3), [arch(-1.05, 1.05, FLOOR, SP, 'round', 16)], 0.3, { back: CREAM }); frieze(K.sub(0, 0.555, 1, 0), -2.8, 2.8, 6.1);
  for (const [a, b] of [[base[0], base[1]], [base[2], base[3]]]) { const [k, L] = edge(a, b), m = L / 2; wall(k, 0, box(0, L, 0, 6.3), [arch(m - 1.05, m + 1.05, 1.15, 3.7, 'round', 12)], 0.2); pane(k, m - 1.1, m + 1.1, 1.1, 4.8, 0.2, '#a5a191'); hood(k, m, 3.7, 1.05, 0.16, 0.07); frieze(k, 0, L, 6.1); }
  const foot = [[0, 0], [0.12, 0], [0.12, 0.72], [0.02, 0.86]]; mould([...base.slice(0, 2), [-2.35, 0.555]], foot); mould([[2.35, 0.555], ...base.slice(2)], foot);
  for (const p of [[[-2.35, 0.555], [-2.35, 0], [-1.78, 0]], [[1.78, 0], [2.35, 0], [2.35, 0.555]]]) mould(p, [[0, 0], [0.07, 0], [0.07, 0.62], [0, 0.7]]);
  mould(base, [[0.1, 6.08], [0.16, 6.14], [0.16, 6.26], [0.3, 6.38], [0.3, 6.5], [-0.75, 6.95]]);
  // ---- shaft: broad corner strips, three blind lancets on every side, tapering a little
  taper(0, TV, (y) => 1 - 0.0052 * Math.max(0, y - 6.5), () => { for (let i = 0; i < 4; i++) {
    const k = K.turn(0, TV, i), f = box(-1.42, 1.42, 7.35, 16.85); wall(k, -2.2, box(-2.2, 2.2, 6.4, 18), [f], 0.13); const L = [-0.92, 0, 0.92].map(c => arch(c - 0.29, c + 0.29, 7.8, 15.7, 'pointed', 8, 0.75)); wall(k, -2.07, f, L, 0.2, { col: TRIM }); pane(k, -1.3, 1.3, 7.7, 16.6, -1.87, SHADE);
    dentils(k, -1.42, 1.42, 16.62, 0.23, -2.07, 0.13, 9); dentils(k, -2.2, 2.2, 17.25, 0.24, -2.2, 0.13, 13);
  } });
  const square = (h) => [[-h, TV - h], [h, TV - h], [h, TV + h], [-h, TV + h]];
  mould(square(2.07), [[0, 17.5], [0.16, 17.52], [0.16, 17.68], [0.3, 17.82], [0.3, 17.98], [0, 18.08]], { closed: true });
  // ---- belfry: one round-arched opening on every side, balustrade, bell, strong cornice
  for (let i = 0; i < 4; i++) {
    const k = K.turn(0, TV, i); wall(k, -2.06, box(-2.06, 2.06, 18, 22), [arch(-1.1, 1.1, 18.42, 20.4, 'round', 14)], 0.4, { back: TRIM }); hood(k, 0, 20.4, 1.1, 0.17, 0.08, -2.06, { n: 14 }); both((s) => { k.block('plaster', s * 2.1, s * 1.8, -2.13, -2.06, 18.06, 21.6, { col: RENDER, sides: 'lrf' }); k.block('plaster', s * 1.08, s * 1.8, -2.12, -2.06, 20.24, 20.4, { col: TRIM, sides: 'lrftu' }); });
    k.art(ART.baluster, [-1.1, -1.96], [1.1, -1.96], 18.42, 19.2, [0, -1], { count: 1, both: true, col: '#d9d6c9' }); k.block('plaster', -1.1, 1.1, -2.04, -1.88, 19.18, 19.3, { col: TRIM, sides: 'fbtu' }); dentils(k, -2.06, 2.06, 21.62, 0.24, -2.06, 0.15, 13);
  }
  mould(square(2.06), [[0, 21.84], [0.2, 21.88], [0.2, 22.02], [0.4, 22.16], [0.4, 22.32], [-0.35, 22.5], [-0.35, 22.62], [-2.06, 22.62]], { closed: true });
  K.flat(-2, 2, TV - 2, TV + 2, 18.4, SHADE); K.flat(-2, 2, TV - 2, TV + 2, 21.8, SHADE, -1); K.block('wood', -1.8, 1.8, TV - 0.09, TV + 0.09, 21.1, 21.3, { col: C.limDark });
  K.lathe('plain', 0, TV, 19.65, [[0.62, 0], [0.6, 0.06], [0.45, 0.35], [0.38, 0.85], [0.28, 1.12], [0, 1.2], [0.05, 1.2], [0.05, 1.46]], { col: '#6b5a3a', n: 14 });
  // ---- lantern: eight-sided drum with tiny arches, bulging ribbed cap in three rings of arches, ball and cross
  for (let i = 0; i < 8; i++) { const k = round(0, TV, i * Math.PI / 4), h = 1.6 * Math.tan(Math.PI / 8); wall(k, -1.6, box(-h, h, 22.6, 23.45), [-0.33, 0.33].map(c => arch(c - 0.2, c + 0.2, 22.8, 23.08, 'round', 5)), 0.1); pane(k, -h, h, 22.62, 23.4, -1.5, SHADE); }
  K.lathe('plaster', 0, TV, 0, [[1.73, 23.36], [1.88, 23.44], [1.88, 23.54], [1.5, 23.62]], { col: TRIM, n: 8, flat: true, turn: Math.PI / 8 });
  const cone = [[23.58, 1.45], [24.1, 1.5], [24.7, 1.34], [25.3, 1.04], [25.9, 0.66], [26.4, 0.3], [26.8, 0.12]], bulge = (y) => { let i = 0; while (i < cone.length - 2 && y > cone[i + 1][0]) i++; const [a, b] = [cone[i], cone[i + 1]]; return (a[1] + (b[1] - a[1]) * Math.min(1, Math.max(0, (y - a[0]) / (b[0] - a[0])))) / 1.5; }, N = 14, hw = 1.5 * Math.tan(Math.PI / N);
  taper(0, TV, bulge, () => { [[23.58, 24.58], [24.58, 25.5], [25.5, 26.3]].forEach(([a, b], j) => { for (let i = 0; i < N; i++) {
    const k = round(0, TV, (i + j * 0.5) * 2 * Math.PI / N); wall(k, -1.5, box(-hw, hw, a, b), [arch(-0.22, 0.22, a + 0.12, a + 0.46, 'round', 4, 0.26)], 0.14); pane(k, -hw, hw, a, b, -1.36, SHADE); k.block('plaster', -hw - 0.045, -hw + 0.045, -1.58, -1.5, a, b, { col: TRIM, sides: 'lrf' });
  } K.lathe('plaster', 0, TV, 0, [[1.5, b - 0.07], [1.62, b - 0.03], [1.62, b + 0.03], [1.5, b + 0.07]], { col: TRIM, n: N, flat: true }); }); });
  K.lathe('plaster', 0, TV, 26.22, [[0.42, 0], [0.4, 0.12], [0.14, 0.26], [0.12, 0.34]], { col: TRIM, n: 10 }); K.blob('plaster', 0, TV, 26.66, [0.2, 0.2, 0.2], { col: RENDER, n: 10, k: 7 }); K.cross(0, TV, 26.8, 0.8, '#d5d1c2');

  // ================================================================ slender eight-sided turrets on both sides of the tower
  both((s) => {
    const u = s * 4.7, v = 4.2, R = 0.7, h = R * Math.tan(Math.PI / 8), ring = (p, col = TRIM) => K.lathe('plaster', u, v, 0, p.map(([d, y]) => [(R + d) / Math.cos(Math.PI / 8), y]), { col, n: 8, flat: true, turn: Math.PI / 8 });
    for (let i = 0; i < 8; i++) {
      const k = round(u, v, i * Math.PI / 4); wall(k, -R, box(-h, h, 0, 12.7), [[1.3, 6.9], [8.75, 11]].map(([a, b]) => arch(-0.15, 0.15, a, b, 'pointed', 4)).concat([arch(-0.17, 0.17, 11.85, 12.12, 'round', 5)]), 0.12); pane(k, -h, h, 1, 12.5, -R + 0.12, SHADE);
    }
    ring([[0, 0], [0.1, 0], [0.1, 0.8], [0, 0.9]]); ring([[0, 7.9], [0.1, 7.96], [0.1, 8.2], [0, 8.34]]); ring([[0, 11.5], [0.08, 11.56], [0.08, 11.68], [0, 11.74]]); ring([[0, 12.5], [0.14, 12.62], [0.14, 12.78], [-0.08, 12.86]]); ring([[-0.08, 12.84], [-0.05, 13.1], [-0.2, 13.55], [-0.44, 14.0], [-0.6, 14.3]], RENDER);
    K.blob('plaster', u, v, 14.4, [0.13, 0.15, 0.13], { col: TRIM, n: 8, k: 5 }); K.wall(u - 0.7, u + 0.7, v - 0.7, v + 0.3, 0, 12);
  });

  // ================================================================ low rooms between the arms: parapets, friezes, groups of three lancets, buttresses
  const lancets = (c, w, gap, y0, side, mid) => [-1, 0, 1].map(i => arch(c + i * gap - w / 2, c + i * gap + w / 2, y0, i ? side : mid, 'pointed', 6));
  const glaze = (k, holes, v) => { for (const h of holes) { const s = h.map(p => p[0]), y = h.map(p => p[1]); grille(k, Math.min(...s) - 0.02, Math.max(...s) + 0.02, Math.min(...y), Math.max(...y) + 0.02, v); } };
  const room = (path, bays, blind) => path.slice(1).forEach((b, i) => {
    const [k, L] = edge(path[i], b), n = bays[i], w = L / n, wide = blind === i;
    const groups = Array.from({ length: n }, (_, q) => lancets(wide ? L / 2 + (path[i][0] < 0 ? -0.25 : 0.25) : (q + 0.5) * w, 0.6, 0.9, 2.5, 4.5, 5.2)), all = groups.flat();
    if (wide) { const c = (all[1][0][0] + all[1][1][0]) / 2, big = arch(c - 1.6, c + 1.6, 1.7, 4.1, 'pointed', 14, 2.6); wall(k, 0, box(0, L, 0, 8.25), [big], 0.18); wall(k, 0.18, box(0, L, 0, 8.25), all, 0.25, { col: TRIM, back: CREAM }); hood(k, c, 4.1, 1.6, 0.16, 0.08, 0, { kind: 'pointed', rise: 2.6, n: 14 }); glaze(k, all, 0.3); }
    else { wall(k, 0, box(0, L, 0, 8.25), all, 0.4, { back: CREAM }); glaze(k, all, 0.2); for (const g of groups) k.block('plaster', g[0][0][0] - 0.12, g[2][1][0] + 0.12, -0.1, 0, 2.36, 2.5, { col: TRIM, sides: 'lrftu' }); }
    frieze(k, 0, L, 7.72); k.wall(0, L, 0, 0.42, 0, 8.3); for (let q = 1; q < n; q++) buttress(k, q * w, 0.6, 0.42, 7.1);
  });
  const rooms = [[[5.2, FRONT], [X, FRONT], [X, 20]], [[-X, 20], [-X, FRONT], [-5.2, FRONT]], [[X, 30], [X, BACK], [4.8, BACK]], [[-5.7, BACK], [-X, BACK], [-X, 30]]];
  rooms.forEach((p, i) => { room(p, i % 3 ? [3, 1] : [1, 3], [0, 1][i]); mould(p, [[0, 0], [0.12, 0], [0.12, 0.78], [0.02, 0.92]]); mould(p, [[0.1, 7.7], [0.15, 7.76], [0.15, 7.9], [0.26, 8.04], [0.26, 8.24], [-0.46, 8.34], [-0.46, 7]]); });
  both((s) => {
    // heavy buttresses at the outer corners
    buttress(K.sub(s * X, FRONT, 1, 0), -s * 0.5, 1, 0.75, 7.6); for (const [v, w] of [[FRONT + 0.5, 1], [BACK - 0.5, 1]]) buttress(s > 0 ? K.turn(X, v, 1) : K.turn(-X, v, 3), 0, w, 0.45, 7.6); buttress(K.turn(s * (X - 0.5), BACK, 2), 0, 1, 0.5, 7.6);
    // roofs of these rooms, sloping a little to the parapet, and their ceilings
    for (const [a, b] of [[FRONT + 0.3, 20.2], [29.8, BACK - 0.3]]) { const q = (mat, y0, y1, up, col) => K.m(mat).quad(K.X(s * 5, a, y0), K.X(s * (X - 0.3), a, y1), K.X(s * (X - 0.3), b, y1), K.X(s * 5, b, y0), [0, 0, 1.4, (b - a) / 4], lin(col), [0, up, 0]); q('plaster', 7.75, 7.3, 1, '#c3b1a6'); q('plain', 6.9, 6.9, -1, CREAM); }
  });

  // ================================================================ high parts: nave, transepts, choir
  // ---- upper walls with small round-arched windows above the low roofs
  for (const [a, b, n] of [[[5.2, FRONT], [5.2, 20], 6], [[-5.2, 20], [-5.2, FRONT], 6], [[5.2, 30], [5.2, BACK], 5], [[-5.2, BACK], [-5.2, 30], 5], [[X, 30], [5.2, 30], 0], [[5.2, 20], [X, 20], 0], [[-X, 20], [-5.2, 20], 0], [[-5.2, 30], [-X, 30], 0]]) {
    const [k, L] = edge(a, b), hs = Array.from({ length: n }, (_, i) => { const c = (i + 0.5) * L / n; return arch(c - 0.33, c + 0.33, 8.3, 8.95, 'round', 6); }); wall(k, 0, box(0, L, 7.2, EAVES), hs, 0.12); if (n) pane(k, 0.3, L - 0.3, 8.2, 9.4, 0.12); for (const h of hs) hood(k, (h[0][0] + h[1][0]) / 2, 8.95, 0.33, 0.1, 0.05, 0, { n: 6 });
    mould([a, b], [[0, EAVES - 0.3], [0.12, EAVES - 0.24], [0.12, EAVES - 0.16], [0.34, EAVES - 0.1], [0.34, EAVES]]);
  }
  // ---- gable walls: front of the nave behind the tower, ends of the transepts, back of the choir
  const line = (s, m, w) => EAVES + RIDGE * (1 - Math.abs(s - m) / w) - 0.08, gableOut = (m, w, y0) => [[m - w, y0], [m + w, y0], [m + w, line(m + w, m, 5.55)], [m, line(m, m, 5.55)], [m - w, line(m - w, m, 5.55)]], G = RIDGE / 5.55;
  wall(K, FRONT, gableOut(0, 5.2, 0), [arch(-1.5, 1.5, FLOOR, 3.1, 'round', 10)], 0.1); for (const s of [-1, 1]) frieze(K.sub(0, FRONT, 1, 0), s < 0 ? -5.2 : 0, s < 0 ? 0 : 5.2, line(s < 0 ? -5.2 : 0, 0, 5.55) - 0.1, { g: -s * G });
  wall(K.turn(0, BACK, 2), 0, [[-5.4, 7.2], [-4.25, 7.2], [-3.9, 8.2], [-2.6, 9], [0, 9.7], [2.6, 9], [3.9, 8.2], [4.25, 7.2], ...gableOut(0, 5.4, 7.2).slice(1)], [], 0.1);
  for (const s of [-1, 1]) frieze(K.turn(0, BACK, 2), s < 0 ? -5.2 : 0, s < 0 ? 0 : 5.2, line(s < 0 ? -5.2 : 0, 0, 5.55) - 0.1, { g: -s * G });
  for (const s of [1, -1]) {
    const [k, L] = s > 0 ? edge([X + 0.1, 20], [X + 0.1, 30]) : edge([-X - 0.1, 30], [-X - 0.1, 20]), m = L / 2, hs = lancets(m, 0.85, 1.35, 2.6, 5.9, 6.9), eye = circle(m, 9.15, 0.55, 12);
    wall(k, 0, gableOut(m, 5, 0), [...hs, eye], 0.5, { back: CREAM }); glaze(k, [...hs, eye], 0.25); hs.forEach((h, i) => hood(k, (h[0][0] + h[1][0]) / 2, i === 1 ? 6.9 : 5.9, 0.425, 0.13, 0.07, 0, { kind: 'pointed', rise: 0.736, n: 8 })); hood(k, m, 9.15, 0.55, 0.13, 0.07, 0, { n: 6 }); hood(k, m, 9.15, 0.55, 0.13, 0.07, 0, { n: 6, rise: -0.55 });
    k.block('plaster', hs[0][0][0] - 0.15, hs[2][1][0] + 0.15, -0.12, 0, 2.44, 2.6, { col: TRIM, sides: 'lrftu' });
    for (const q of [-1, 1]) { frieze(k, q < 0 ? 0 : m, q < 0 ? m : L, line(q < 0 ? 0 : m, m, 5.55) - 0.1, { g: -q * G, h: 0.6 }); buttress(k, m + q * 4.5, 1, 0.4, 9.2); }
    k.block('plaster', 0, 0.1, 0, 0.2, 0, EAVES, { col: RENDER, sides: 'l' }); k.block('plaster', L - 0.1, L, 0, 0.2, 0, EAVES, { col: RENDER, sides: 'r' }); k.wall(0, L, 0, 0.5, 0, 9); mould([[0, 0], [L, 0]], [[0, 0], [0.12, 0], [0.12, 0.78], [0.02, 0.92]], { k });
  }
  // ---- tiled gable roofs
  const tiles = { type: 'gable', col: TILES, ridgeCol: TRIM, under: SHADE, soffit: false, ends: 0, sag: 0, seg: 10, rw: 0.24, rh: 0.22, edges: false, curve: 1 };
  K.roof4(-5.55, 5.55, FRONT - 0.25, 20.08, EAVES, RIDGE, { ...tiles, along: 'v' }); K.roof4(-5.55, 5.55, 29.92, BACK + 0.25, EAVES, RIDGE, { ...tiles, along: 'v' }); both((s) => K.roof4(s * (X + 0.35), s * 4.92, 19.45, 30.55, EAVES, RIDGE, { ...tiles, along: 'u', seg: 6 }));
  const verge = (k, m) => both((s) => { k.sweep('plaster', [[m + s * 5.6, -0.13, EAVES - 0.2], [m, -0.13, EAVES + RIDGE - 0.18]], 0.28, 0.29, { col: TRIM }); k.block('plaster', m + s * 5.52, m + s * 5, -0.2, 0.25, EAVES - 0.32, EAVES - 0.01, { col: TRIM, sides: 'lrfbtu' }); });      // plaster borders down the outer gable edges and the blocks they stand on
  verge(K.sub(0, FRONT, 1, 0), 0); verge(K.turn(0, BACK, 2), 0); verge(K.turn(X + 0.1, MID, 1), 0); verge(K.turn(-X - 0.1, MID, 3), 0);

  // ================================================================ dome over the crossing
  // ---- low drum: ring of small round-arched windows between little pilasters
  const RD = 6.5, ND = 24, wd = RD * Math.tan(Math.PI / ND);
  for (let i = 0; i < ND; i++) {
    const k = round(0, MID, (i + 0.5) * 2 * Math.PI / ND), [f0, f1] = [i, i + 1].map(j => { const a = j * 2 * Math.PI / ND; return Math.min(11.6, EAVES + RIDGE * (1 - RD * Math.min(Math.abs(Math.sin(a)), Math.abs(Math.cos(a))) / 5.55) - 0.15); });      // the wall starts just below the tiles, above the vaults
    wall(k, -RD, [[-wd, f0], [wd, f1], [wd, 12.9], [-wd, 12.9]], [arch(-0.34, 0.34, 11.7, 12.15, 'round', 6)], 0.2); pane(k, -0.5, 0.5, 11.6, 12.6, -RD + 0.2); hood(k, 0, 12.15, 0.34, 0.1, 0.06, -RD, { n: 6 }); k.block('plaster', -wd - 0.13, -wd + 0.13, -RD - 0.1, -RD, f0, 12.75, { col: RENDER, sides: 'lrf' });
  }
  for (let i = 0; i < 4; i++) round(0, MID, (i + 0.5) * Math.PI / 2).block('plaster', -0.85, 0.85, -7.05, -6.3, 9.95, 10.5, { col: TRIM, sides: 'lrft' });      // flashing where two roofs meet the drum
  const hoop = (prof, col = TRIM, n = ND) => K.lathe('plaster', 0, MID, 0, prof.map(([r, y]) => [r / Math.cos(Math.PI / n), y]), { col, n, flat: true });
  hoop([[RD, 12.7], [RD + 0.18, 12.74], [RD + 0.18, 12.88], [RD + 0.36, 13], [RD + 0.36, 13.14], [RD - 0.2, 13.24]]);
  // ---- shell: seven rings of square glazed coffers
  const Y0 = 13.1, HD = 4.75, P = (a, q, d = 0) => { const r = (RD - 0.06) * Math.cos(q), y = HD * Math.sin(q), n = [Math.cos(q) / RD, Math.sin(q) / HD], l = Math.hypot(...n); return K.X(Math.sin(a) * (r - n[0] / l * d), MID - Math.cos(a) * (r - n[0] / l * d), Y0 + y - n[1] / l * d); }, top = Math.acos(0.95 / RD), at = (i) => top * (1 - (1 - i / 7) ** 1.06);
  [36, 36, 32, 28, 22, 16, 10].forEach((n, i) => {
    const q0 = at(i), q1 = at(i + 1), st = K.m('plaster'), pl = K.m('plain'), da = 2 * Math.PI / n, e = 0.13;
    for (let j = 0; j < n; j++) {
      const a = (j + (i % 2) / 2) * da, cr = (s, t, d) => P(a + s * da, q0 + (q1 - q0) * t, d), o = P(a + da / 2, (q0 + q1) / 2, -1), c = P(a + da / 2, (q0 + q1) / 2), N = o.map((x, w) => x - c[w]), S = [[0, 0], [1, 0], [1, 1], [0, 1]], I = [[e, e], [1 - e, e], [1 - e, 1 - e], [e, 1 - e]];
      for (let w = 0; w < 4; w++) { const z = (w + 1) % 4, a0 = cr(...I[w], 0), b0 = cr(...I[z], 0), a1 = cr(...I[w], 0.1), b1 = cr(...I[z], 0.1), mid = cr(0.5, 0.5, 0.05); st.quad(cr(...S[w], 0), cr(...S[z], 0), b0, a0, [0, w / 4, 0.3, w / 4 + 0.05], lin('#bdbbb0'), N); st.quad(a0, b0, b1, a1, [0, 0, 0.3, 0.03], lin(TRIM), mid.map((x, y) => x - (a0[y] + b1[y]) / 2)); }
      const g = 0.82 + hash(i, j, 61) * 0.36; pl.quad(cr(...I[0], 0.1), cr(...I[1], 0.1), cr(...I[2], 0.1), cr(...I[3], 0.1), null, lin('#78858a').map(x => x * g), N);
    }
    if (i) hoop([[-0.05, -0.08], [0.06, 0], [-0.05, 0.08]].map(([d, y]) => [(RD - 0.06) * Math.cos(q0) + d, Y0 + HD * Math.sin(q0) + y]), '#c3c1b6', 36);
  });
  hoop([[1.02, Y0 + HD * Math.sin(top) - 0.1], [1.06, Y0 + HD * Math.sin(top) + 0.12], [0.75, Y0 + HD * Math.sin(top) + 0.2], [0, Y0 + HD * Math.sin(top) + 0.22]], TRIM, 16);

  // ================================================================ apse outside: rounded wall with narrow windows, half-round roof
  const bow = Array.from({ length: 12 }, (_, i) => [-0.45 + Math.cos(i * Math.PI / 11) * 5.3, BACK + Math.sin(i * Math.PI / 11) * 2.9]);
  for (let i = 0; i < 11; i++) {
    const [k, L] = edge(bow[i], bow[i + 1]), g = i % 3 === 2 ? [-1, 0, 1].map(j => arch(L / 2 + j * L * 0.28 - L * 0.08, L / 2 + j * L * 0.28 + L * 0.08, 2.9, j ? 4.6 : 5.3, 'round', 6)) : []; wall(k, 0, box(0, L, 0, 7.9), g, 0.2); if (g.length) pane(k, L * 0.05, L * 0.95, 2.8, 5.6, 0.2, '#34797b');
    frieze(k, 0, L, 7.5); k.wall(0, L, 0, 0.3, 0, 7); const T = K.m('tiled'), o = (p) => [p[0] + (p[0] + 0.45) * 0.05, p[1] + (p[1] - BACK) * 0.09]; T.tri(K.X(...o(bow[i]), 7.86), K.X(...o(bow[i + 1]), 7.86), K.X(-0.45, BACK, 10.8), [0, 0], [L / 1.2, 0], [L / 2.4, 3], lin(TILES), [0, 1, 0]);
  }
  mould(bow, [[0, 0], [0.12, 0], [0.12, 0.78], [0.02, 0.92]]); mould(bow, [[0.1, 7.48], [0.14, 7.54], [0.14, 7.68], [0.28, 7.78], [0.28, 7.9]]);

  // ================================================================ inside
  const TOP = 8.6, RISE = 2.6, IN = 4.7, SPRING = 5.8, CHANCEL = 0.9, paint = { col: CREAM, mat: 'plain' }, cream = { ...paint, back: CREAM };      // vaults: springing line and rise; half width of nave, transepts, choir; springing of the crossing arches
  // ---- floors, ceilings nobody reaches (they keep rain and the camera out) and the walls you bump into
  K.floor([[-X, FRONT], [-2.8, FRONT], [-2.8, 0], [2.8, 0], [2.8, FRONT], [X, FRONT], [X, BACK], [4.4, BACK], [2.6, 46.7], [-2.6, 46.7], [-4.4, BACK], [-X, BACK]], FLOOR); K.floor(rect(-2.8, 2.8, 0.4, FRONT), 4.9); K.floor(rect(-X, X, FRONT, BACK), 9.4); K.floor(rect(-5, 5, BACK, 47), 7.5);
  both((s) => { for (const [a, b, c, d] of [[1.35, 2.35, 0, 0.6], [1.05, 1.55, 0.55, 0.86], [1.5, 2.8, 0.55, 4.4], [1.5, IN, FRONT, 5.25], [3.8, 5.3, 19.7, 20.35], [3.8, 5.3, 29.65, 30.3], [5.2, 6.3, 19.8, 20.3], [9.3, X, 19.8, 20.3], [IN, X, 29.7, 30.2], [IN, 5.2, 30, 42.2]]) K.wall(s * a, s * b, c, d, 0, 8); });
  // ---- red double door, both leaves standing open; its round head is fixed
  both((s) => {
    const a = 1.17, k = K.sub(s * 1.05, 0.82, -s * Math.cos(a), Math.sin(a)); k.block('wood', 0, 1.03, -0.035, 0.035, FLOOR + 0.02, SP - 0.04, { col: DOOR }); k.wall(0, 1.03, -0.04, 0.04, 0, 3);
    for (const [p, q] of [[0.1, 0.62], [0.74, 1.3], [1.42, 2.24]]) for (const d of [-1, 1]) k.block('wood', 0.13, 0.9, d * 0.035, d * 0.06, FLOOR + p, FLOOR + q, { col: '#a13d31', sides: d < 0 ? 'lrft' : 'lrbt' });
  });
  K.panel('wood', [0, 0.72], [1, 0.72], [0, -1], arch(-1.1, 1.1, SP, SP + 0.02, 'round', 14), { t: 0.08, col: DOOR, rim: false }); K.block('wood', -1.08, 1.08, 0.64, 0.86, SP - 0.06, SP + 0.08, { col: '#6e251d' }); for (const a of [-0.7, 0, 0.7]) K.sweep('wood', [[Math.sin(a) * 0.1, 0.7, SP + 0.08], [Math.sin(a) * 1.02, 0.7, SP + Math.cos(a) * 1.02]], 0.07, 0.07, { col: '#6e251d' });

  K.near(() => {
    const onCircle = (u, v, r, n, a0, a1) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [u + Math.cos(a) * r, v + Math.sin(a) * r]; }), section = Array.from({ length: 13 }, (_, i) => [Math.cos(i * Math.PI / 12) * IN, TOP + Math.sin(i * Math.PI / 12) * RISE]), room = [[-IN, 0], [IN, 0], ...section];
    const down = (fn, n, k = 1, col = CREAM) => K.m('plain').grid(fn, n, k, { col: lin(col), face: [0, -1, 0] });
    const lights = (k, cs) => { const hs = cs.map(c => arch(c - 0.33, c + 0.33, 7, 7.7, 'round', 6)); for (const h of hs) pane(k, h[0][0] - 0.05, h[1][0] + 0.05, 6.95, 8.1, 0.2, '#cfe2e4'); return hs; };
    // ---- floors: glossy yellow-brown tiles; three steps up to the chancel
    const tile = [1.12, 1.9, 1.05]; K.ground('terra', rect(-1.5, 1.5, 0.6, 5.3), FLOOR, tile); K.ground('terra', rect(-10.4, 10.4, 5.25, 30.8), FLOOR + 0.004, tile); both((s) => K.ground('terra', rect(s * IN, s * 10.4, 4.7, 5.3), FLOOR, tile));
    for (let i = 0; i < 3; i++) K.block('stone', -IN, IN, 30.7 + i * 0.36, 32, FLOOR, FLOOR + (i + 1) * 0.15, { col: '#e6dcc8', sides: 'ft', floor: 1 }); const apse = onCircle(0, 42.15, 4.5, 23, Math.PI, 0); K.ground('terra', [[-IN, 31.9], [IN, 31.9], [IN, 42.1], ...apse.slice().reverse(), [-IN, 42.1]], CHANCEL + 0.004, tile); K.floor([[-IN, 31.6], [IN, 31.6], [IN, 42.1], ...apse.slice().reverse(), [-IN, 42.1]], CHANCEL);
    // ---- entrance under the tower
    both((s) => wall(K.turn(s * 1.5, 3, s > 0 ? 3 : 1), 0, box(-2.3, 2.3, 0, 3.1), [], 0.1, paint)); down((a, t) => K.X(1.5 * Math.cos(a * Math.PI), 0.7 + t * 4.6, 3.1 + 1.5 * Math.sin(a * Math.PI)), 10); { const k = K.turn(0, 5.25, 2); wall(k, 0, room, [arch(-1.5, 1.5, FLOOR, 3.1, 'round', 10)], 0.1, paint); hood(k, 0, 3.1, 1.5, 0.2, 0.06, 0, { col: MARBLE }); }
    // ---- long walls of nave and choir: round arches to the low rooms, small windows above, moulding under the vault
    for (const [a, b, n, m] of [[[-IN, 4.7], [-IN, 19.7], 3, 6], [[IN, 19.7], [IN, 4.7], 3, 6], [[-IN, 30.3], [-IN, 42], 0, 5], [[IN, 42], [IN, 30.3], 0, 5]]) {
      const [k, L] = edge(a, b), o = n && a[1] < b[1] ? 0.55 : 0, l = n ? L - 0.55 : L, at = (q, z) => o + (q + 0.5) * l / z, cs = Array.from({ length: n }, (_, q) => at(q, n));
      wall(k, 0, box(0, L, 0, TOP), [...cs.map(c => arch(c - 1.75, c + 1.75, FLOOR, 3.5, 'round', 12)), ...lights(k, Array.from({ length: m }, (_, q) => at(q, m)))], 0.35, cream); mould([[0, 0], [L, 0]], [[0, TOP - 0.42], [0.08, TOP - 0.36], [0.08, TOP - 0.2], [0.2, TOP - 0.08], [0.2, TOP], [0, TOP + 0.02]], { k, col: MARBLE });
      for (const c of cs) hood(k, c, 3.5, 1.75, 0.2, 0.06, 0, { n: 12, col: '#e4dcc8', mat: 'plain' });
      for (let q = 0; q <= n && n; q++) { const c = o + q * l / n; if (q && q < n) { k.block('plaster', c - 0.72, c + 0.72, -0.07, 0.42, 3.3, 3.5, { col: MARBLE }); k.block('plain', c - 0.2, c + 0.2, -0.12, 0, FLOOR, TOP - 0.4, { col: '#e4dcc8', sides: 'lrf' }); } k.wall(Math.max(0, c - (l / n / 2 - 1.75)), Math.min(L, c + (l / n / 2 - 1.75)), 0, 0.5, 0, 8); }
    }
    // corner pieces between nave and transepts; above the ceiling of the low rooms they stay inside the outer wall
    both((s) => { for (const [w, y0, y1] of [[5.21, 0, 6.95], [5.1, 6.95, TOP]]) K.block('plain', s * 4.75, s * w, 19.65, 20.06, y0, y1, { col: CREAM, sides: 'lrfb' }); });
    // ---- transepts: an arch to the front rooms, a plain wall to the back
    for (const s of [-1, 1]) {
      const [k, L] = s > 0 ? edge([10.42, 20.3], [5.2, 20.3]) : edge([-5.2, 20.3], [-10.42, 20.3]), c = s > 0 ? L - 2.6 : 2.6;
      wall(k, 0, box(0, L, 0, TOP), [arch(c - 1.5, c + 1.5, FLOOR, 3.5, 'round', 10)], 0.25, cream); hood(k, c, 3.5, 1.5, 0.2, 0.06, 0, { col: '#e4dcc8', mat: 'plain' });
      const [q, M] = s > 0 ? edge([5.2, 29.7], [10.42, 29.7]) : edge([-10.42, 29.7], [-5.2, 29.7]); wall(q, 0, box(0, M, 0, TOP), [], 0.1, paint);
      for (const z of [k, q]) mould([[0, 0], [L, 0]], [[0, TOP - 0.42], [0.08, TOP - 0.36], [0.08, TOP - 0.2], [0.2, TOP - 0.08], [0.2, TOP], [0, TOP + 0.02]], { k: z, col: MARBLE });
    }
    // ---- vaults with bands
    const sec = (a) => [IN * Math.cos(a * Math.PI), TOP + RISE * Math.sin(a * Math.PI)];
    for (const [a, b] of [[5.2, 19.8], [30.2, 42.1]]) down((s, t) => { const [x, y] = sec(s); return K.X(x, a + (b - a) * t, y); }, 14);
    both((q) => down((s, t) => { const [x, y] = sec(s); return K.X(q * (5.2 + 5.2 * t), MID + x, y); }, 14));
    for (const v of [5.25 + 14.45 / 3, 5.25 + 28.9 / 3, 36.1]) K.sweep('plain', section.map(([u, y]) => [u * 0.975, v, TOP + (y - TOP) * 0.955]), 0.4, 0.16, { col: '#e4dcc8', caps: false });
    // ---- crossing: four big arches, spherical corners, ring of windows, dome
    for (let i = 0; i < 4; i++) { const k = K.turn(0, MID, i); wall(k, -5.3, room, [arch(-4.05, 4.05, FLOOR - 0.1, SPRING, 'round', 18)], 0.6, cream); for (const v of [4.7, -5.3]) hood(k, 0, SPRING, 4.05, 0.32, 0.08, v, { n: 18, col: '#e4dcc8', mat: 'plain' }); }
    both((a) => both((b) => down((s, t) => { const h = IN * (1 - t), r = Math.sqrt(2 * IN * IN - h * h), p0 = Math.acos(Math.min(1, IN / r)), p1 = Math.asin(Math.min(1, IN / r)), p = p0 + (p1 - p0) * s; return K.X(a * r * Math.cos(p), MID + b * r * Math.sin(p), SPRING + h); }, 8, 6)));
    const rim = onCircle(0, MID, IN / Math.cos(Math.PI / 24), 24, 0, -2 * Math.PI).slice(0, 24), RY = SPRING + IN;
    mould(rim, [[0, RY - 0.1], [0.1, RY - 0.04], [0.1, RY + 0.1], [0.26, RY + 0.24], [0.26, RY + 0.36], [0, RY + 0.42]], { closed: true, col: MARBLE });
    rim.forEach((p, i) => { const [k, L] = edge(p, rim[(i + 1) % 24]); wall(k, 0, box(0, L, RY, 13), [arch(L / 2 - 0.3, L / 2 + 0.3, 11.3, 12.15, 'round', 4)], 0.2, paint); pane(k, L / 2 - 0.35, L / 2 + 0.35, 11.2, 12.5, 0.2, '#e2f0f1'); });
    mould(rim, [[0, 12.8], [0.12, 12.88], [0.12, 13], [-0.05, 13.02]], { closed: true, col: MARBLE });
    down((s, t) => { const q = t * Math.PI / 2, a = s * 2 * Math.PI, r = IN * Math.cos(q); return K.X(Math.cos(a) * r, MID + Math.sin(a) * r, 13 + 4.2 * Math.sin(q)); }, 28, 7);
    // ---- clustered marble columns with stepped capitals under the big arches
    const shaft = (u, v, r) => K.lathe('stone', u, v, FLOOR, [[r * 1.35, 0], [r * 1.35, 0.16], [r, 0.3], [r * 0.95, SPRING - FLOOR - 0.6], [r * 1.2, SPRING - FLOOR - 0.56]], { col: COLUMN, n: 8 });
    both((a) => both((b) => {
      shaft(a * 4.4, MID + b * 4.4, 0.27); K.lathe('stone', a * 4.4, MID + b * 4.4, SPRING, [[0.33, -0.62], [0.33, -0.44], [0.42, -0.44], [0.42, -0.24], [0.54, -0.24], [0.54, 0.02], [0, 0.02]].map(([r, y]) => [r * 1.414, y]), { col: CAPITAL, n: 4, flat: true, turn: Math.PI / 4 }); K.wall(a * 4.1, a * 4.8, MID + b * 4.1, MID + b * 4.8, 0, 6);
      for (const q of [0, 1]) { const at = (x, y) => (q ? [a * x, MID + b * y] : [a * y, MID + b * x]); for (const y of [4.83, 5.17]) shaft(...at(3.95, y), 0.14); [[0.13, 0.62, 0.42], [0.2, 0.42, 0.21], [0.28, 0.21, -0.02]].forEach(([d, h0, h1]) => { const [p, r] = [at(4.05 - d, 4.67 - d * 0.4), at(4.4, 5.33 + d * 0.4)]; K.block('stone', p[0], r[0], p[1], r[1], SPRING - h0, SPRING - h1, { col: CAPITAL }); }); }
    }));
    // ---- apse: chancel arch, half round wall with groups of three narrow turquoise windows, frieze, half dome
    { const k = K.sub(0, 42, 1, 0); wall(k, 0, room, [arch(-4.5, 4.5, CHANCEL - 0.1, 6.6, 'round', 18, 3.1)], 0.16, paint); hood(k, 0, 6.6, 4.38, 0.32, 0.07, 0, { rise: 2.98, n: 16, col: MARBLE }); }
    apse.slice(1).forEach((p, i) => { const [k, L] = edge(apse[i], p), g = i > 3 && i < 19 && [4, 5, 0].includes(i % 6), h = g ? [arch(L / 2 - 0.15, L / 2 + 0.15, 2.9, i % 6 === 5 ? 5.3 : 4.5, 'round', 6)] : []; wall(k, 0, box(0, L, 0.5, 6.7), h, 0.16, paint); if (g) pane(k, 0.05, L - 0.05, 2.8, 5.6, 0.16, '#39b6b4'); frieze(k, 0, L, 6.4, { h: 0.46, step: 0.7, d: 0.07, col: '#fbf6e8', dark: '#cbbf9f' }); k.wall(0, L, 0, 0.3, 0, 7); });
    mould(apse, [[0, 6.4], [0.12, 6.44], [0.12, 6.6], [0, 6.66]], { col: MARBLE }); down((s, t) => { const a = s * Math.PI, q = t * Math.PI / 2, r = 4.5 * Math.cos(q); return K.X(Math.cos(a) * r, 42.15 + Math.sin(a) * r, 6.6 + 3.1 * Math.sin(q)); }, 18, 7);
    // ---- white altar table with cloth, candles and flowers; dark crucifix before the middle windows
    K.block('plaster', -1.35, 1.35, 37.75, 38.5, CHANCEL, CHANCEL + 0.12, { col: MARBLE });
    K.block('plaster', -1.1, 1.1, 37.85, 38.4, CHANCEL + 0.12, CHANCEL + 0.92, { col: '#ffffff', solid: 1 });
    for (const c of [-0.72, 0, 0.72]) K.panel('plaster', [c, 37.81], [c + 1, 37.81], [0, -1], [...arch(-0.27, 0.27, CHANCEL + 0.2, CHANCEL + 0.55, 'round', 8)], { t: 0.04, both: false, col: '#e6dcc4' });
    K.block('plain', -1.5, 1.5, 37.65, 38.6, CHANCEL + 0.92, CHANCEL + 1.02, { col: '#f7f6f1' });
    both((s) => {
      const y = CHANCEL + 1.02; K.lathe('plain', s * 0.95, 38.1, y, [[0.08, 0], [0.03, 0.05], [0.03, 0.22], [0.06, 0.24], [0.022, 0.24], [0.022, 0.44], [0, 0.46]], { col: '#d9c27c', n: 8 }); K.lathe('plain', s * 1.28, 38.1, y, [[0.06, 0], [0.1, 0.14], [0.06, 0.26]], { col: '#eef0ee', n: 8 });
      for (let i = 0; i < 3; i++) K.blob('plain', s * 1.28 + (i - 1) * 0.09, 38.1 + (i % 2) * 0.08, y + 0.36 + (i % 2) * 0.08, [0.11, 0.1, 0.11], { col: ['#f3f0e6', '#d9607a', '#5f8f3c'][i], n: 6, k: 4 });
    });
    K.block('wood', -0.45, 0.45, 44.9, 45.5, CHANCEL, CHANCEL + 0.5, { col: C.limDark, solid: 1 }); K.block('wood', -0.13, 0.13, 45.12, 45.28, CHANCEL + 0.5, 6.1, { col: C.limDark }); K.block('wood', -1.15, 1.15, 45.11, 45.27, 4.75, 5, { col: C.limDark });
    const cv = 45.02, body = { col: '#dcb98f' }; K.lathe('wood', 0, cv, 3.55, [[0.13, 0], [0.16, 0.16], [0.13, 0.4], [0.17, 0.72], [0.15, 0.95], [0.06, 1.05]], { ...body, n: 8 }); K.blob('wood', 0, cv - 0.05, 4.74, [0.11, 0.15, 0.12], { ...body, n: 8, k: 5 });
    both((s) => { K.sweep('wood', [[s * 0.14, cv, 4.38], [s * 0.55, cv, 4.66], [s * 1.0, cv + 0.03, 4.84]], 0.08, 0.08, body); K.sweep('wood', [[s * 0.08, cv, 3.6], [s * 0.07, cv - 0.1, 3.05], [s * 0.03, cv, 2.45]], 0.1, 0.1, body); });
    // ---- brown pews in two blocks with an aisle in the middle
    for (const [v0, n, w] of [[7.2, 12, 3.4], [21.6, 7, 3.3]]) for (let i = 0; i < n; i++) both((s) => {
      const v = v0 + i * 1.04, a = s * 0.85, b = s * w, o = { col: '#cfa06a' };
      K.block('wood', a, b, v, v + 0.4, FLOOR + 0.4, FLOOR + 0.45, { ...o, sides: 'fbt' }); K.block('wood', a, b, v - 0.05, v, FLOOR + 0.42, FLOOR + 0.92, { ...o, sides: 'fbt' });
      for (const u of [a, b]) K.block('wood', u - 0.035, u + 0.035, v - 0.07, v + 0.44, FLOOR, FLOOR + 0.66, { col: '#b98a58' }); K.wall(a, b, v - 0.06, v + 0.42, FLOOR, FLOOR + 0.95);
    });
  });

  // ================================================================ before and beside the church
  // ---- white statues of robed saints on tall pedestals (not identified)
  both((s) => {
    const u = s * 8, v = 2.2, y = PAVE + 4.2, w = '#efede5', o = { col: '#978a79', n: 4, flat: true, turn: Math.PI / 4 }; K.lathe('stone', u, v, PAVE, [[1.1, 0], [1.1, 0.35], [0.95, 0.42], [0.95, 0.8], [0.72, 0.98], [0.62, 1.1], [0.58, 3.45], [0.66, 3.55], [0.66, 3.7], [0.86, 3.88], [0.86, 4.05], [0.6, 4.2], [0, 4.2]], o); K.wall(u - 0.72, u + 0.72, v - 0.72, v + 0.72, 0, 5);
    K.lathe('plain', u, v, y, [[0.36, 0], [0.36, 0.07], [0.3, 0.1], [0.27, 0.6], [0.23, 1.02], [0.25, 1.28], [0.2, 1.46], [0.08, 1.54], [0.07, 1.62]], { col: w, n: 14, flat: true }); K.blob('plain', u, v - 0.01, y + 1.73, [0.11, 0.15, 0.12], { col: w, n: 9, k: 6 });
    both((t) => { K.sweep('plain', [[u + t * 0.22, v, y + 1.36], [u + t * 0.28, v - 0.08, y + 1.08], [u + t * 0.04, v - 0.25, y + 1.16]], 0.13, 0.13, { col: w }); K.sweep('plain', [[u + t * 0.2, v + 0.06, y + 1.4], [u + t * 0.27, v + 0.08, y + 0.8], [u + t * 0.31, v + 0.06, y + 0.1]], 0.16, 0.1, { col: '#e6e3d9' }); });
  });
  // ---- clipped cypresses along the sides and by the front, round shrubs between them
  for (const v of [6.5, 15, 28, 38]) { K.tree(13.35, v, 0.42, 'tung'); K.tree(-12.85, v, 0.42, 'tung'); }
  both((s) => { K.tree(s * 10, 1.3, 0.36, 'tung'); for (const v of [9, 21, 33]) K.tree(s > 0 ? 13.35 : -12.85, v, 0.2, 'xacu', -0.55); });      // round shrubs: small crowns, their trunks in the ground
  K.near(() => {
    both((s) => {
      // stone bench, bonsai in a basin on a stone table, lamp post with a white globe
      const b = s * 5.7; K.block('stone', b - 0.75, b + 0.75, 0.7, 1.15, PAVE + 0.4, PAVE + 0.5, { col: C.stone, sides: 'lrfbtu' }); for (const q of [-0.5, 0.5]) K.block('stone', b + q - 0.09, b + q + 0.09, 0.76, 1.09, PAVE, PAVE + 0.4, { col: C.stoneDark }); K.wall(b - 0.75, b + 0.75, 0.7, 1.15, 0, 0.9);
      const t = s * 3.75; K.wall(t - 0.4, t + 0.4, 0.55, 1.35, 0, 1.3); K.lathe('stone', t, 0.95, PAVE, [[0.3, 0], [0.3, 0.08], [0.16, 0.16], [0.16, 0.52], [0.42, 0.62], [0.42, 0.7], [0, 0.7]], { col: C.stone, n: 12 }); K.lathe('stone', t, 0.95, PAVE + 0.7, [[0.26, 0], [0.36, 0.13], [0.38, 0.17], [0.33, 0.17], [0, 0.13]], { col: '#8a7f70', n: 12 });
      K.sweep('wood', [[t, 0.95, PAVE + 0.82], [t + 0.1, 0.95, PAVE + 1], [t - 0.04, 0.95, PAVE + 1.2], [t + 0.05, 0.95, PAVE + 1.42]], 0.08, 0.08, { col: C.limDark, size: (q) => 1.2 - 0.6 * q });
      for (const [x, z, y, r] of [[0.2, 0, 1.12, 0.17], [-0.18, 0.05, 1.28, 0.2], [0.05, -0.03, 1.5, 0.22]]) K.blob('plain', t + x, 0.95 + z, PAVE + y, [r, r * 0.5, r], { col: '#4d7a35', n: 8, k: 5 });
      const l = s * 4.75; K.lathe('plain', l, -0.35, 0, [[0.17, 0], [0.17, 0.2], [0.09, 0.32], [0.08, 0.7], [0.045, 0.8], [0.04, 2.7], [0.09, 2.78], [0.05, 2.84], [0.1, 2.94]], { col: '#1f2224', n: 8 }); K.blob('plain', l, -0.35, 3.13, [0.2, 0.2, 0.2], { col: '#f7f7f2', n: 8, k: 6 }); K.glow(l, -0.35, 3.13, { halo: 1.3, g: PAVE }); K.lathe('plain', l, -0.35, 3.3, [[0.08, 0], [0.03, 0.06], [0, 0.14]], { col: '#1f2224', n: 8 }); K.wall(l - 0.12, l + 0.12, -0.47, -0.23, 0, 3);
    });
  });

  // ================================================================ long two-storey house on the left: cream walls, arcade of small pointed arches, tiled gable roof
  {
    const u0 = -32, u1 = -23.4, v0 = 0.3, v1 = 31.4, cr = '#e6d8b6', L = v1 - v0, n = 12, w = L / n, k = K.sub(u1, v0, 0, 1), at = Array.from({ length: n }, (_, i) => (i + 0.5) * w);
    K.ground('cement', rect(u0 - 0.9, u1 + 1.2, v0 - 1, v1 + 0.2), 0.03, '#d8d6d0'); K.block('stone', u1 - 2.4, u1 + 0.15, v0 - 0.02, v1 + 0.02, 0, 0.15, { col: C.stone, floor: 1 });
    wall(k, 0, box(0, L, 0, 6.8), [...at.map(c => arch(c - 0.88, c + 0.88, 0.16, 2.15, 'pointed', 8, 1)), ...at.map(c => [[c - 0.5, 4.5], [c + 0.5, 4.5], [c + 0.5, 6], [c - 0.5, 6]])], 0.3, { col: cr, back: cr });
    for (const c of at) { pane(k, c - 0.55, c + 0.55, 4.4, 6.1, 0.14, '#5c676b'); k.wall(c + 0.88, c + w - 0.88, 0, 0.3, 0, 3.4); } k.wall(-0.3, 0.42, 0, 0.3, 0, 3.4); for (const v of [v0, v1 - 0.3]) { K.wall(u1 - 0.6, u1, v, v + 0.3, 0, 3.4); K.wall(u1 - 2.3, u1 - 1.9, v, v + 0.3, 0, 3.4); }
    wall(K.sub(u1 - 2.2, v0, 0, 1), 0, box(0, L, 0, 3.6), [], 0.1, { col: cr }); K.flat(u1 - 2.2, u1 - 0.3, v0, v1, 3.55, '#efe7d2', -1); K.wall(u0, u1 - 2.2, v0, v1, 0, 6.8); K.floor(rect(u0, u1, v0, v1), 3.6);
    const W = u1 - u0, end = [[0, 0], [W, 0], [W, 6.8], [W / 2, 9.35], [0, 6.8]];
    for (const [q, c] of [[K.sub(u0, v0, 1, 0), W - 1.25], [K.sub(u1, v1, -1, 0), 1.25]]) wall(q, 0, end, [arch(c - 0.65, c + 0.65, 0.16, 2.15, 'pointed', 8, 0.9)], 0.3, { col: cr, back: cr });
    wall(K.sub(u0, v1, 0, -1), 0, box(0, L, 0, 6.8), [], 0.2, { col: cr });
    const walls = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]; mould(walls, [[0, 3.6], [0.1, 3.65], [0.1, 3.8], [0, 3.88]], { closed: true, col: '#efe6cd' }); mould(walls, [[0, 0], [0.06, 0], [0.06, 0.14], [0, 0.15]], { closed: true, col: SHADE });
    K.roof4(u0 - 0.6, u1 + 0.6, v0 - 0.35, v1 + 0.35, 6.55, 3, { ...tiles, along: 'v', edges: true, seg: 12, col: C.tileOrange, ridgeCol: C.limeGrey });
  }
  K.info(3.1, -0.4, 1.2, 'Đọc về nhà thờ Sơn Lộc', 'Nhà thờ chính tòa Sơn Lộc', 'nhathosonloc');
}
