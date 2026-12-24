// Places with a building of their own, modelled by hand from Street View and satellite pictures (May 2026; only looked at, nothing copied):
//   oldschool – the old campus of THPT Tùng Thiện on Phố Tùng Thiện (QL21A)     market – Chợ Nghệ     coach – Bến xe Sơn Tây
//   xkbus     – the bus terminus in front of the field at Xuân Khanh
// Each works in its own frame: u along the street front, v into the plot, metres (see `land` in tools/survey/*.mjs).
import * as THREE from 'three';
import { Frame } from './kit.js';
import { Mesher, hash, lin, tileUV, FRONT } from './townkit.js';
import { IRON, CREAM, WHITE, TILE, PAT, patUV, patterns, Kit, words, canvas } from './landkit.js';
import { SITES, heritageSteps } from './heritage/index.js';
import { Old } from './heritage/kit.js';
import { skins } from './heritage/art.js';

// ------------------------------------------------------------------ school wing: classrooms behind an open gallery on every storey, stairs you can climb
/** Frame: a along the front, b = depth (0 = edge of the gallery). stairs: where each 3.6 m wide stair bay starts. */
function wing(k, L, D, n, { col, trim, rail = 'iron', railCol = '#8fb4d6', stairs = [], hole = null, base = 0.45 }) {
  const FH = 3.6, g = 2.3, H = base + n * FH, open = stairs.map(a => [a, a + 3.6]);
  const solid = []; let c0 = 0; for (const [a0, a1] of [...open].sort((p, q) => p[0] - q[0])) { if (a0 > c0 + 0.1) solid.push([c0, a0]); c0 = a1; } if (c0 < L - 0.1) solid.push([c0, L]);
  k.box(0, L, 0, D, 0, base, '#a5543f', { floor: 1 }); k.box(0, L, -0.35, 0, 0, base / 2, '#a5543f', { floor: 1 });
  for (const [a0, a1] of solid) {
    k.wall(a0, a1, g, D, 0, H);
    for (let s = 0; s < n; s++) {
      const y = base + s * FH, rooms = Math.max(1, Math.round((a1 - a0) / 9)), front = []; for (let r = 0; r < rooms; r++) front.push(FRONT.door, FRONT.glass, FRONT.glass, r === rooms - 1 ? FRONT.door : FRONT.blank);
      k.tiles([a0, g], [a1, g], y, y + FH, [0, -1], front, col); k.tiles([a0, D], [a1, D], y, y + FH, [0, 1], Array(Math.max(1, Math.round((a1 - a0) / 3))).fill(FRONT.glass), col);
    }
    for (const a of [a0, a1]) k.sheet(k.S.front, [a, g], [a, D], base, H, [a === a0 ? -1 : 1, 0], tileUV(FRONT.blank), col);
  }
  for (const a of [0.02, L - 0.02]) for (let s = 0; s < n; s++) k.tiles([a, g], [a, D], base + s * FH, base + (s + 1) * FH, [a < 1 ? -1 : 1, 0], [FRONT.blank, FRONT.small, FRONT.blank], col);
  for (let s = 1; s <= n; s++) k.box(-0.05, L + 0.05, -0.1, g, base + s * FH - 0.18, base + s * FH, s === n ? trim : col, { floor: s < n, under: 1 });
  const m = Math.round(L / 4.5); for (let i = 0; i <= m; i++) { const a = Math.min(L - 0.2, Math.max(0.2, L * i / m)); if (hole && a > hole[0] + 0.5 && a < hole[1] - 0.5) continue; k.box(a - 0.18, a + 0.18, 0, 0.36, base, H, trim, { solid: 1 }); }
  for (let s = 1; s < n; s++) {
    const y = base + s * FH; k.wall(0, L, -0.05, 0.12, y, y + 1.1);
    if (rail === 'iron') { k.pat([0, 0.1], [L, 0.1], y, y + 1.05, [0, -1], PAT.bars, 2.2); k.box(0, L, 0.05, 0.15, y + 1.02, y + 1.08, IRON); } else k.box(0, L, 0, 0.12, y, y + 1.02, railCol, { top: '#e7eef4' });
    for (const a of [0, L]) k.box(a - 0.06, a + 0.06, 0, g, y, y + 1.05, col, { solid: 1 });
  }
  for (const [a0, a1] of open) {
    const mid = (a0 + a1) / 2, d1 = g + 3.9; k.wall(a0 - 0.05, a1 + 0.05, D - 0.2, D, 0, H); k.box(a0, a1, D - 0.15, D, base, H, col); k.wall(mid - 0.05, mid + 0.05, g + 0.5, d1, base, H);
    for (let s = 0; s < n - 1; s++) {
      const y = base + s * FH; k.ramp(a0, mid, g, d1, y, y + FH / 2); k.ramp(mid, a1, g, d1, y + FH, y + FH / 2);
      for (let i = 0; i < 11; i++) { const v = g + 3.9 * i / 11, w = 3.9 / 11, r = FH / 22; k.box(a0, mid - 0.06, v, v + w, y + i * r, y + (i + 1) * r, '#b9b2a4', { under: 1 }); k.box(mid + 0.06, a1, v, v + w, y + FH - (i + 1) * r, y + FH - i * r, '#b9b2a4', { under: 1 }); }
      k.box(a0, a1, d1, D - 0.15, y + FH / 2 - 0.18, y + FH / 2, '#b9b2a4', { floor: 1, under: 1 });
    }
    k.box(a0, a1, g, D, H - 0.18, H, trim, { under: 1 });
  }
  k.box(-0.5, L + 0.5, -0.6, D + 0.4, H, H + 0.22, trim, { under: 1 }); k.box(-0.3, L + 0.3, -0.4, -0.2, H + 0.22, H + 0.95, col); k.roof(0, L, 0, D, H + 0.25, 2.1, { ov: 0.2, wall: col });
  return H;
}

// ------------------------------------------------------------------ the old Tùng Thiện school (u = metres south along Phố Tùng Thiện, v = metres west of its middle)
function oldSchool(K) {
  const S = K.S, Y = '#ecd28c', P = '#f3ead0', STONE = '#b9b5ab';
  // paving of the yard and the open apron before the gate
  K.poly([[234, 34], [285, 34], [285, 109.6], [234, 109.6]], 0.036, '#b3aba0', S.pave); K.poly([[285, 34], [297, 34], [297, 80], [285, 80]], 0.036, '#b3aba0', S.pave); K.poly([[287.4, 11], [296.3, 11], [296.3, 34], [281, 34], [281, 19], [287.4, 19]], 0.036, '#a99a90', S.pave);
  // gate: two thick stone posts under a tiled canopy with the blue board, folding steel gate half open, small side gate
  for (const u of [291.35, 295.95]) K.box(u - 0.38, u + 0.38, 18.2, 19, 0, 4.6, STONE, { solid: 1 });
  K.box(290.9, 296.4, 18.15, 19.05, 3.25, 4.64, '#8f2f28'); K.text([291.1, 18.12], [296.2, 18.12], 3.28, 4.16, [0, -1], 0); K.text([291.1, 19.08], [296.2, 19.08], 3.28, 4.16, [0, 1], 1);
  K.roof(290.8, 296.5, 17.95, 19.25, 4.64, 0.75, { hip: 1, ov: 0.35 });
  for (let i = 0; i < 5; i++) K.flag(291.4 + i * 1.1, 18.6, 5.04, 1.5, ['#2b63c9', '#d8261c', '#e8b923', '#2f9e57', '#d8261c'][i], 0);
  for (let i = 0; i < 6; i++) K.box(291.8 + i * 0.16, 291.86 + i * 0.16, 18.35, 18.85, 0.05, 1.6, '#c9ccce', { solid: i === 0 });
  K.box(288.35, 288.75, 18.3, 18.8, 0, 2.7, STONE, { solid: 1 }); K.box(288.3, 291, 18.2, 18.9, 2.55, 2.75, STONE); K.roof(288.4, 290.9, 18.15, 18.95, 2.75, 0.5, { hip: 1, ov: 0.25 }); K.pat([288.75, 18.55], [290.95, 18.55], 0.05, 1.9, [0, -1], PAT.bars, 2.2); K.wall(288.7, 291, 18.5, 18.6, 0, 2);
  K.box(287.45, 288.4, 17.2, 17.4, 0, 0.55, CREAM, { solid: 1 }); K.box(287.45, 287.65, 17, 18.5, 0, 1.9, CREAM, { solid: 1 });
  // guard house: cream, pyramid roof, blue windows
  K.box(282.2, 286.4, 21.6, 25.4, 0, 0.3, '#b9b2a4'); K.wall(282.3, 286.3, 21.7, 25.3, 0, 3.2);
  for (const [A, B, n, t] of [[[282.3, 21.7], [286.3, 21.7], [0, -1], [FRONT.glass, FRONT.glass]], [[286.3, 21.7], [286.3, 25.3], [1, 0], [FRONT.door, FRONT.glass]], [[282.3, 25.3], [286.3, 25.3], [0, 1], [FRONT.glass]], [[282.3, 21.7], [282.3, 25.3], [-1, 0], [FRONT.blank]]]) K.tiles(A, B, 0.3, 3.2, n, t, CREAM);
  K.box(282, 286.6, 21.4, 25.6, 3.1, 3.28, P); K.roof(282.1, 286.5, 21.5, 25.5, 3.28, 1.35, { hip: 1, ov: 0.35, col: '#9c3f2c' });
  // house beside the street: two storeys, pilasters, white and blue windows below, a dark band of louvres under a wide flat eave
  const eu0 = 245.5, eu1 = 280, ev0 = 21.8, ev1 = 33.4, EH = 8.4, nb = 9; K.wall(eu0, eu1, ev0, ev1, 0, EH);
  for (let i = 0; i < nb; i++) { const a = eu0 + (eu1 - eu0) * i / nb, b = eu0 + (eu1 - eu0) * (i + 1) / nb; K.tiles([a, ev0], [b, ev0], 0.4, 4.2, [0, -1], [i % 3 === 1 ? FRONT.entrance : FRONT.glass], CREAM); K.tiles([a, ev0], [b, ev0], 4.2, EH, [0, -1], [FRONT.blank], CREAM); K.pat([a + 0.5, ev0 - 0.02], [b - 0.5, ev0 - 0.02], 6, 7.7, [0, -1], PAT.louvre, 3, '#8a8f8c'); }
  for (let i = 0; i <= nb; i++) { const a = eu0 + (eu1 - eu0) * i / nb; K.box(a - 0.22, a + 0.22, ev0 - 0.45, ev0, 0, EH, P); }
  K.box(eu0, eu1, ev0 - 0.12, ev0, 4.05, 4.35, P); K.box(eu0 - 0.1, eu1 + 0.1, ev0 - 0.3, ev1, 0, 0.4, '#9b9488');
  for (const y of [0.4, 4.2]) { K.tiles([eu0, ev1], [eu1, ev1], y, y + (y < 1 ? 3.8 : 4.2), [0, 1], Array(10).fill(0).map((_, i) => y < 1 && i % 5 === 2 ? FRONT.door : FRONT.glass), CREAM); K.tiles([eu0, ev0], [eu0, ev1], y, y + (y < 1 ? 3.8 : 4.2), [-1, 0], [FRONT.small, FRONT.blank, FRONT.small], CREAM); K.tiles([eu1, ev0], [eu1, ev1], y, y + (y < 1 ? 3.8 : 4.2), [1, 0], [FRONT.small, FRONT.aircon, FRONT.small], CREAM); }
  K.box(eu0 - 1.1, eu1 + 1.1, ev0 - 1.5, ev1 + 0.6, EH, EH + 0.32, '#d8cfb2'); K.roof(eu0 + 0.5, eu1 - 0.5, ev0 + 0.5, ev1 - 0.4, EH + 0.32, 1.2, { ov: 0, col: '#b5614c' });
  for (const u of [247.5, 251, 256, 261.5, 266, 271.5, 277]) { K.box(u - 0.55, u + 0.55, 18.9, 20, 0.05, 1 + (u % 3) * 0.28, '#3f6a34', { top: '#5a8a45' }); K.box(u - 0.3, u + 0.3, 19.1, 19.8, 1, 1.5 + (u % 2) * 0.3, '#4a7a3c'); }
  K.text([268, 16.86], [271.4, 16.86], 1.1, 1.75, [0, -1], 2);
  // main building at the far end of the yard, looking back at the gate: three storeys, pale blue parapets, porch in the middle
  const M = K.sub(227.6, 110.2, 1, 0, false), H = wing(M, 57.8, 10.4, 3, { col: Y, trim: '#f0dfa4', rail: 'solid', stairs: [6, 48.2], hole: [23.5, 34.3], base: 0.6 });
  M.box(23.2, 34.6, -3.4, 0, 0, 0.6, '#b3aca0', { floor: 1 }); for (let i = 0; i < 3; i++) M.box(24.5 - i * 0.1, 33.3 + i * 0.1, -3.4 - (3 - i) * 0.35, -3.4, 0, 0.15 * (i + 1), '#b3aca0', { floor: 1 });
  for (const a of [23.8, 26.9, 30.9, 34]) M.box(a - 0.25, a + 0.25, -3.2, -2.7, 0.6, 4.05, '#f0dfa4', { solid: 1 });
  M.box(23.2, 34.6, -3.5, 0, 4.02, 4.32, '#f0dfa4', { floor: 1, under: 1 }); M.box(23.2, 34.6, -3.5, -3.35, 4.32, 5.3, '#8fb4d6', { solid: 1 }); for (const a of [23.2, 34.5]) M.box(a, a + 0.12, -3.5, 0, 4.32, 5.3, '#8fb4d6', { solid: 1 });
  M.box(26.2, 31.6, -0.35, -0.15, 7.9, H + 1.9, '#bcd3e8'); M.box(23.4, 34.4, -0.42, -0.2, H + 0.2, H + 1.2, Y); M.tiles([26.9, 2.28], [30.9, 2.28], 0.6, 4, [0, -1], [FRONT.entrance, FRONT.entrance], Y);
  for (const a of [21.5, 36.3]) M.palm(a, -1.6, 5.2);
  // the long wing on the north side, its red platform, the flagpole on a stepped red base
  const N = K.sub(232.9, 37.6, 0, 1, false); wing(N, 71.8, 11.6, 3, { col: Y, trim: '#efe6cc', rail: 'iron', stairs: [16, 54] });
  for (let i = 0; i < 3; i++) N.box(24 - i * 0.35, 48 + i * 0.35, -5.4 - i * 0.35, 0, 0, 0.45 - i * 0.15, '#a8493a', { floor: 1 });
  for (let i = 0; i < 3; i++) K.box(242.2 - 1.6 + i * 0.5, 242.2 + 1.6 - i * 0.5, 74 - 1.6 + i * 0.5, 74 + 1.6 - i * 0.5, i * 0.4, (i + 1) * 0.4, '#8e2f2a', { solid: 1 }); K.flag(242.2, 74, 1.2, 9);
  N.palm(50.5, -2.2, 6.2); N.roof(52.4, 59, -3.2, 0, 3.4, 0.9, { ov: 0.3 }); for (const a of [52.7, 58.7]) N.box(a - 0.15, a + 0.15, -3, -2.7, 0, 3.4, Y, { solid: 1 });
  K.box(220, 227.3, 110.2, 120.4, 0, 11.4, Y, { solid: 1 }); K.tiles([220, 120.42], [227.3, 120.42], 0.4, 4, [0, 1], [FRONT.glass, FRONT.glass], Y); K.roof(220, 227.3, 110.2, 120.4, 11.4, 1.8);
  // low tiled buildings along the south side (seen from above only)
  const low = (u0, u1, v0, v1, n) => { K.wall(u0, u1, v0, v1, 0, 3.4); const m = Math.round((v1 - v0) / 3.2); K.tiles([u0, v0], [u0, v1], 0, 3.4, [-1, 0], Array(m).fill(0).map((_, i) => i % n === 0 ? FRONT.door : FRONT.glass), CREAM); K.tiles([u1, v0], [u1, v1], 0, 3.4, [1, 0], Array(m).fill(FRONT.stained), CREAM); K.tiles([u0, v0], [u1, v0], 0, 3.4, [0, -1], [FRONT.blank, FRONT.small, FRONT.blank], CREAM); K.tiles([u0, v1], [u1, v1], 0, 3.4, [0, 1], [FRONT.blank], CREAM); K.roof(u0, u1, v0, v1, 3.4, 0, {}); };
  const lowRoof = (u0, u1, v0, v1) => K.sub(u0, v0, 0, 1, true).roof(0, v1 - v0, 0, u1 - u0, 3.4, 1.9, { ov: 0.6 });
  low(297.6, 306.4, 56.3, 80.8, 4); lowRoof(297.6, 306.4, 56.3, 80.8); low(286.2, 295.8, 81, 109.8, 5); lowRoof(286.2, 295.8, 81, 109.8);
  // the yard: rows of old shade trees in round brick rings, white court lines, lamp post, stone benches
  const court = (u0, u1, v0, v1) => { const R = (a, b) => S.paint.ribbon([K.p(...a), K.p(...b)], 0.07, 0.046, lin('#f2f2ec')); R([u0, v0], [u1, v0]); R([u1, v0], [u1, v1]); R([u1, v1], [u0, v1]); R([u0, v1], [u0, v0]); R([u0, (v0 + v1) / 2], [u1, (v0 + v1) / 2]); };
  court(252, 261, 52, 70); court(265, 271.1, 74, 87.4); court(265, 271.1, 55, 68.4);
  for (const [u, v, z] of [[247, 44, 2], [247.5, 56, 1.8], [248, 67, 2], [248.5, 84, 1.9], [247, 95, 1.8], [256.5, 45, 1.9], [263, 49, 2], [263, 72, 1.8], [256, 79, 2], [257, 92, 1.9], [266, 95, 2], [272.5, 45, 2], [274, 56, 1.9], [274.5, 70, 2], [274, 83, 1.9], [276, 96, 1.8], [283, 42, 1.9], [284, 60, 2], [284, 74, 1.9], [291, 48, 1.8], [292, 66, 1.8], [240, 48, 1.7], [240.5, 100, 1.7]]) {
    K.tree(u, v, z); for (let i = 0; i < 10; i++) { const a = i * 0.628, c = Math.cos(a), s = Math.sin(a), w = K.p(u + c * 1.15, v + s * 1.15), d = K.dir(-s, c); K.ctx.plain.box(w[0], w[1], d[0], d[1], 0.38, 0.12, 0, 0.36, lin('#a05a45')); } K.wall(u - 0.9, u + 0.9, v - 0.9, v + 0.9, 0, 0.36);
  }
  K.box(252.95, 253.05, 47.5, 47.6, 0, 6, '#8fa9b8', { solid: 1 }); K.box(252.9, 253.1, 47.4, 48.8, 5.9, 6.05, '#8fb4d6'); K.glow(253, 48.6, 5.85, { halo: 1.4 });
  for (const v of [24, 27.4, 30.8]) { K.box(295.2, 295.7, v, v + 1.8, 0.38, 0.5, '#b9b5ab', { solid: 1 }); for (const t of [0.2, 1.5]) K.box(295.25, 295.65, v + t, v + t + 0.15, 0, 0.38, '#9b978d'); }
  K.tree(289, 27.5, 2.1); K.tree(283.6, 29.6, 1.9);
}

// ------------------------------------------------------------------ Chợ Nghệ (u along Phùng Khắc Khoan towards the east, v away from it)
function market(K) {
  const S = K.S, N = [0, 0], E = [60.4, 0], SS = [84, 140], W = [-6, 135.4], WH = '#eceae2', BRK = '#c06a50', F = 2.3;
  const lu = (v) => -6 * v / 135.4, ru = (v) => 60.4 + 23.6 * v / 140;
  /** One side of the building: open parking level, gallery with a rail, folded louvres between slanting white fins, saw-tooth parapet. */
  const side = (A, B, n) => {
    const dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy), t = [dx / L, dy / L], o = [t[1], -t[0]], at = (s, e) => [A[0] + t[0] * s + o[0] * e, A[1] + t[1] * s + o[1] * e], w = L / n, k = K.sub(...A, ...t, true);      // b of this frame points outwards
    const T = (i) => i % 2 ? [0.95, 12] : [0.1, 11.1];
    for (let i = 0; i <= n; i++) k.box(i * w - 0.16, i * w + 0.16, T(i)[0] - 0.45, T(i)[0] + 0.12, 0, T(i)[1] + 1, WH, { solid: 0 });
    for (let i = 0; i <= n; i++) k.wall(i * w - 0.16, i * w + 0.16, T(i)[0] - 0.45, T(i)[0] + 0.12, 0, F);
    for (let i = 0; i < n; i++) {
      const [e0, y0] = T(i), [e1, y1] = T(i + 1), a = at(i * w, e0), b = at((i + 1) * w, e1);
      K.sheet(S.pat, a, b, 4.75, y0, o, patUV(PAT.louvre), '#ffffff', 4.75, y1); K.sheet(K.ctx.plain, a, b, y0, y0 + 1, o, null, WH, y1, y1 + 1);
      K.sheet(K.ctx.plain, at(i * w, e0 - 0.4), at((i + 1) * w, e1 - 0.4), y0 - 0.5, y0 + 1, [-o[0], -o[1]], null, WH, y1 - 0.5, y1 + 1);
    }
    k.box(0, L, -5, 1, 2, F, WH, { floor: 1, under: 1 }); k.box(0, L, -2.5, 1, 4.5, 4.78, WH, { under: 1 });
    k.pat([0, 0.8], [L, 0.8], F, F + 1.05, [0, 1], PAT.bars, 2.4, '#e8e8e4'); k.box(0, L, 0.76, 0.84, F + 1.02, F + 1.09, WH); k.wall(0, L, 0.7, 0.95, F, F + 1.2);
    const m = Math.max(1, Math.round(L / 3.4)); k.tiles([0, -2.5], [L, -2.5], F, 4.5, [0, 1], Array(m).fill(0).map((_, i) => i % 4 === 3 ? FRONT.shopShut : FRONT.office), '#d8d2c2'); k.wall(0, L, -2.75, -2.5, F, 11);
    k.tiles([0, -5], [L, -5], 0, 2, [0, 1], Array(m).fill(FRONT.stained), '#6a665e'); k.wall(0, L, -5.3, -5, 0, 2);
  };
  side(N, [18.6, 0], 4); side([41.8, 0], E, 4); side(E, SS, 26); side(SS, W, 16);
  marketWest(K, F);      // the main front, towards Phố Phạm Ngũ Lão
  // roof deck, two long brown roofs with a round window in each gable wall, blue glass roofs over the middle
  K.poly([[lu(0) + 0.3, 0.3], [ru(0) - 0.3, 0.3], [83.2, 139.4], [-5.6, 135]], 11.2, '#827d74');
  const hall = (v0, v1, h, col) => { const q = [[lu(v0) + 3, v0], [ru(v0) - 3, v0], [ru(v1) - 3, v1], [lu(v1) + 3, v1]], ns = [[0, -1], [1, -0.17], [0, 1], [-1, -0.04]]; for (let i = 0; i < 4; i++) K.sheet(K.ctx.plain, q[i], q[(i + 1) % 4], 11.2, h, ns[i], null, '#efece2'); K.poly(q, h, col); for (const [a, b, n] of [[q[0], q[3], -1], [q[1], q[2], 1]]) { const c = [(a[0] + b[0]) / 2 + n * 0.06, (a[1] + b[1]) / 2], r = 1.05; for (let i = 0; i < 12; i++) { const X = (j, R) => { const A = j * Math.PI / 6, w = K.p(c[0] + Math.sin(A) * R * (b[0] - a[0]) / (b[1] - a[1]), c[1] + Math.sin(A) * R); return [w[0], 13.4 + Math.cos(A) * R, w[1]]; }, d = K.dir(n, 0); K.ctx.plain.tri(X(0, 0), X(i, r), X(i + 1, r), [0, 0], [1, 0], [1, 1], lin('#43525c'), [d[0], 0, d[1]]); } } };
  hall(6, 46, 15.2, '#9b8068'); hall(93, 131, 15.2, '#9b8068');
  for (let i = 0; i < 5; i++) { const v = 52 + i * 7; K.box(16, 56, v, v + 6.6, 11.2, 11.9, WH); K.roof(16, 56, v, v + 6.6, 11.9, 1.5, { ov: 0.1, col: '#3f7f92', wall: '#7fb0bd' }); }
  // entrance: four brick-red columns, wide steps, red sign, letters on the roof
  for (const u of [20, 27, 34, 41]) K.box(u - 0.42, u + 0.42, -4.2, -3.4, 0, 12.6, BRK, { solid: 1 });
  K.steps(19, 41.6, -4.4, 13, 0, F / 13, 0.34, '#8f8b84'); K.box(18.6, 41.8, 0.02, 2.6, 0, F, '#8f8b84', { floor: 1 }); for (const u of [18.7, 41.7]) K.box(u - 0.15, u + 0.15, -4.4, 2.5, 0, F + 1, WH, { solid: 1 });
  K.box(18.6, 41.8, -4.3, 2.5, 4.1, 4.45, WH); K.box(19.2, 41.2, -4.75, -4.3, 4.45, 7.7, '#c3202c'); K.text([22, -4.79], [38.5, -4.79], 4.9, 7.2, [0, -1], 1);
  K.box(18.6, 41.8, -3.9, 2.5, 7.7, 8.1, WH); K.pat([19, -2.6], [41.4, -2.6], 8.1, 10.4, [0, -1], PAT.curtain, 3.2); K.box(18.6, 41.8, -4.6, 6, 10.4, 11.1, '#f0ede4'); K.box(20, 40.4, -2.4, 6, 11.1, 12.6, BRK); K.box(17.2, 43.2, -6.2, 7, 12.6, 13.2, '#f0ede4');
  K.text([23, -4.2], [37.4, -4.2], 13.25, 15.2, [0, -1], 0); K.box(23, 37.4, -4.14, -4.08, 13.2, 13.3, '#8f9599'); K.flag(30.2, -4, 13.2, 3.6);
  K.text([20.5, -4.35], [26.4, -4.35], 3.25, 4.1, [0, -1], 2); K.box(26.2, 34, -3.3, -3.2, 4.1, 4.2, '#2a2a2c');
  K.text([7, -1.02], [15.5, -1.02], 5, 7, [0, -1], 3); K.text([45, -1.02], [53.5, -1.02], 5, 7, [0, -1], 3);
  // inside, up the steps: the self-service hall
  const V0 = 2.6, V1 = 56, a0 = (v) => lu(v) + 2.8, a1 = (v) => ru(v) - 2.8, IN = '#eef0ee', q = [[a0(V0), V0], [a1(V0), V0], [a1(V1), V1], [a0(V1), V1]], D0 = 26.6, D1 = 34.4, C = 6.4;
  K.floor(q, F); { const P = q.map(p => K.p(...p)); K.ctx.plain.quad(...P.map(p => [p[0], F + 0.01, p[1]]), null, lin('#d9d3c6'), [0, 1, 0]); K.ctx.plain.quad(...P.map(p => [p[0], C, p[1]]), null, lin('#c9cdd0'), [0, -1, 0]); }
  K.sheet(K.ctx.plain, q[1], q[2], F, C, [-1, 0], null, IN); K.sheet(K.ctx.plain, q[3], q[0], F, C, [1, 0], null, IN); K.sheet(K.ctx.plain, q[2], q[3], F, C, [0, -1], null, IN); K.wall(q[3][0], q[2][0], V1, V1 + 0.3, F, C);
  for (const [a, b] of [[q[0][0], D0], [D1, q[1][0]]]) { K.sheet(K.ctx.plain, [a, V0], [b, V0], F, C, [0, 1], null, IN); K.wall(a, b, V0 - 0.15, V0 + 0.05, F, C); }
  for (const [a, b] of [[18.7, D0], [D1, 41.7]]) K.tiles([a, V0 - 0.16], [b, V0 - 0.16], F, 4.1, [0, -1], [FRONT.shopGlass, FRONT.shopGlass, FRONT.shopGlass], WH); K.box(D0, D1, V0 - 0.15, V0 + 0.05, 4.9, C, IN);
  for (let v = 8; v < 54; v += 7) for (const u of [10, 24, 38, 52]) K.ctx.b.geo(K.ctx.M.lamp, new THREE.BoxGeometry(5, 0.06, 0.22), (([x, z]) => [x, C - 0.12, z])(K.p(u, v)), [0, K.f.ry, 0]);
  for (let v = 8; v < 54; v += 7) for (const u of [10, 24, 38, 52]) K.glow(u, v, C - 0.2, { halo: 0 });
  const spots = []; for (let v = 15; v <= 39; v += 3.4) for (const [a, b] of [[7, 24], [36, 55]]) { K.box(a, b, v - 0.45, v + 0.45, F, F + 1.95, '#c62828', { solid: 1 }); for (const s of [-1, 1]) K.pat([a, v + s * 0.47], [b, v + s * 0.47], F + 0.1, F + 1.85, [0, s], PAT.shelf, 2.6); K.pat([a - 0.02, v - 0.45], [a - 0.02, v + 0.45], F + 0.1, F + 1.85, [-1, 0], PAT.shelf); K.pat([b + 0.02, v - 0.45], [b + 0.02, v + 0.45], F + 0.1, F + 1.85, [1, 0], PAT.shelf); spots.push([(a + b) / 2, v + 1.7]); }
  K.shop(52, spots, F, 'Mua hàng trong siêu thị'); K.shop(59, [[12, 43.6], [20, 43.6]], F, 'Quầy đồ gia dụng'); K.pat([8, 45.4], [23, 45.4], F, F + 2, [0, -1], PAT.shelf, 2.6); K.box(8, 23, 45.42, 46, F, F + 2.05, '#1565c0', { solid: 1 });
  for (let i = 0; i < 5; i++) { const u = 37.5 + i * 3.6; K.box(u, u + 0.9, 8, 10.6, F, F + 0.95, '#c62828', { solid: 1, top: '#e9e9e6' }); K.box(u + 0.2, u + 0.65, 8.4, 8.7, F + 0.95, F + 1.4, '#22262a'); }
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { const u = 6 + i * 5.2, v = 6.4 + j * 3.4, c = ['#e53935', '#fbc02d', '#1e88e5', '#43a047'][(i + j) % 4]; K.box(u, u + 1.6, v, v + 0.8, F + 0.68, F + 0.74, '#f1e4c8', { solid: 1, under: 1 }); K.box(u + 0.7, u + 0.9, v + 0.3, v + 0.5, F, F + 0.68, '#8f979c'); for (const [x, y] of [[0.1, -0.6], [1, -0.6], [0.1, 0.95], [1, 0.95]]) { K.box(u + x, u + x + 0.45, v + y, v + y + 0.45, F + 0.4, F + 0.46, c, { under: 1 }); K.box(u + x, u + x + 0.45, v + y + (y < 0 ? 0 : 0.4), v + y + (y < 0 ? 0.05 : 0.45), F + 0.46, F + 0.95, c); } }
  K.box(4.2, 5, 5, 12, F, F + 1, '#fb8c00', { solid: 1 }); K.text([4, 12.3], [4, 5], F + 2.2, F + 3.2, [1, 0], 5); K.shop(41, [[5.8, 7], [5.8, 10]], F, 'Quầy ăn uống trong siêu thị');
  K.flat(30, 42, 47, 54, F + 0.42, '#ffffff', 1, S.pat, patUV(PAT.balls)); for (const [a, b, c, d] of [[29.8, 42.2, 46.8, 47], [29.8, 42.2, 54, 54.2], [29.8, 30, 47, 54], [42, 42.2, 47, 54]]) K.box(a, b, c, d, F, F + 0.8, '#fbc02d', { solid: 1 }); for (const [u, v] of [[30, 47], [42, 47], [30, 54], [42, 54]]) K.box(u - 0.1, u + 0.1, v - 0.1, v + 0.1, F, F + 2.8, '#1e88e5'); K.text([31, 54.4], [41, 54.4], F + 2.4, F + 3.4, [0, -1], 6);
  // forecourt: paving, palms and trees along the kerb
  K.poly([[-3, -15.5], [57.5, -15.5], [60, -1.2], [-3, -1.2]], 0.034, '#b9b3aa', S.pave);
  for (const u of [16.6, 24, 30.6, 37.4, 44.6]) K.palm(u, -7.4, 8.2); for (const [u, z] of [[2, 1.5], [9.5, 1.7], [21, 1.5], [28, 1.6], [35, 1.5], [48.5, 1.7], [56, 1.6]]) K.tree(u, -13.2, z);
}

/** Glass that mirrors the sky, and the grey slabs of the forecourt: made once, shared by every building of the place. */
let WEST_MATS = null;
/** Square grey stone slabs, 60 cm, each a little lighter or darker than the next, worn and stained. One picture = 4.8 m. */
const slabMap = () => { const t = canvas(512, 512, (g, S) => { const r = (i, j = 0) => { const q = Math.sin(i * 12.9898 + j * 78.233) * 43758.5453; return q - Math.floor(q); }, q = S / 8; g.fillStyle = '#7f8184'; g.fillRect(0, 0, S, S); for (let i = 0; i < 64; i++) { const k = 158 + r(i) * 17, x = i % 8 * q, y = (i >> 3) * q; g.fillStyle = `rgb(${k | 0},${k + 2 | 0},${k + 6 | 0})`; g.fillRect(x + 1.5, y + 1.5, q - 3, q - 3); for (let j = 0; j < 26; j++) { g.fillStyle = r(i, j + 9) < 0.5 ? 'rgba(60,62,66,0.10)' : 'rgba(225,228,232,0.12)'; g.fillRect(x + 2 + r(i, j) * (q - 8), y + 2 + r(j, i) * (q - 8), 2 + r(i + j) * 5, 2 + r(j) * 4); } } for (let i = 0; i < 26; i++) { const d = 14 + r(i, 1) * 46, x = d + r(i, 2) * (S - 2 * d), y = d + r(i, 3) * (S - 2 * d); g.fillStyle = i % 3 ? 'rgba(58,58,60,0.07)' : 'rgba(236,234,228,0.09)'; g.beginPath(); g.ellipse(x, y, d, d * (0.5 + r(i, 4) * 0.5), r(i, 5) * 3, 0, 7); g.fill(); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
const westMats = () => WEST_MATS ||= { glass: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.14, metalness: 0.2, envMapIntensity: 1.1, name: 'marketGlass' }), slab: new THREE.MeshStandardMaterial({ map: slabMap(), vertexColors: true, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5, name: 'marketSlab' }) };
/**
 * The main front of Chợ Nghệ, towards Phố Phạm Ngũ Lão (Street View, May 2026 and December 2023; only looked at). Frame M: a = metres to the right when you look at the front, from the left edge
 * of the big windows (v = 65), b = metres into the building (the wall line is 0); 24 bays of 5.42 m: 12 left wing, five for the windows and the tower, eight right wing.
 */
function marketWest(K, F) {
  const ctx = K.ctx, SH = ctx.SH, own = { ...K.S, skin: {}, near: {}, close: false }, len = Math.hypot(6, 135.4), t = [-6 / len, 135.4 / len], w = len / 25, GL = new Mesher(), SL = new Mesher();
  const v0 = 12 * w * t[1], M = new Old(ctx, K.f, own).sub(v0 * -6 / 135.4, v0, t[0], t[1], true), A1 = 22.35, A2 = 5 * w, WH = [1.02, 1.01, 0.97], WD = '#dcd9d0', INK = '#262b2e', GREEN = '#1c332c', C = 5.7;
  const mix = (a, b, s) => a + (b - a) * s, rnd = (i, j = 0) => { const s = Math.sin(i * 12.9898 + j * 78.233) * 43758.5453; return s - Math.floor(s); };
  /** Flat face through [a, b, y] points, looking to [na, nb, ny]; the picture runs on in metres. */
  const face = (mat, P, n, col = WH) => { const m = M.m(mat), N = M.dir(n[0], n[1]), k = mat === 'plaster' ? 5.5 : 1, c = lin(col), X = P.map(p => M.X(...p)), uv = P.map(p => Math.abs(n[2] || 0) > 0.7 ? [p[0] / k, p[1] / k] : [(Math.abs(n[1]) > 0.5 ? p[0] : p[1]) / k, p[2] / k]); for (let i = 1; i < P.length - 1; i++) m.tri(X[0], X[i], X[i + 1], uv[0], uv[i], uv[i + 1], c, [N[0], n[2] || 0, N[1]]); };
  /** Leaning post from P to Q (middle of foot and head [a, b, y]), wa wide along the front, wb deep; s = size of the head. */
  const bar = (mat, P, Q, wa, wb, col = WH, s = 1, cap = 0) => { const e = (p, i, k) => [p[0] + (i === 0 || i === 3 ? -1 : 1) * wa * k / 2, p[1] + (i < 2 ? -1 : 1) * wb * k / 2, p[2]], a = [0, 1, 2, 3].map(i => e(P, i, 1)), b = [0, 1, 2, 3].map(i => e(Q, i, s)); [[0, 1, 0, -1], [1, 2, 1, 0], [2, 3, 0, 1], [3, 0, -1, 0]].forEach(([i, j, x, y]) => face(mat, [a[i], a[j], b[j], b[i]], [x, y], col)); if (cap) face(mat, b, [0, 0, 1], col); };
  /** Thin dark strip lying just in front of the glass, from [a, y] to [a, y]. */
  const strip = (p, q, b, h, col, m = 'plain') => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]), x = -(q[1] - p[1]) / L * h / 2, y = (q[0] - p[0]) / L * h / 2; face(m, [[p[0] - x, b, p[1] - y], [q[0] - x, b, q[1] - y], [q[0] + x, b, q[1] + y], [p[0] + x, b, p[1] + y]], [0, -1], col); };
  /** One pane; the sky in it is lighter towards the top, every pane hangs a little differently and so shows another piece of it. */
  const pane = (P, seed) => { const N = M.dir(0, -1), n = [N[0], 0, N[1]], c = P.map((p, i) => { const h = Math.max(0, Math.min(1, (p[2] - 3) / 13)), k = 0.86 + rnd(seed) * 0.24 + (i === 1 || i === 2 ? 0.1 : 0) * (rnd(seed, 3) - 0.3); return [mix(0.045, 0.27, h * h) * k, mix(0.075, 0.37, h * h) * k, mix(0.105, 0.44, h * h) * k]; }), X = P.map(p => M.X(...p)), U = [[0, 0], [1, 0], [1, 1], [0, 1]]; const u = [X[1][0] - X[0][0], X[1][1] - X[0][1], X[1][2] - X[0][2]], q = [X[2][0] - X[0][0], X[2][1] - X[0][1], X[2][2] - X[0][2]], out = (u[1] * q[2] - u[2] * q[1]) * N[0] + (u[0] * q[1] - u[1] * q[0]) * N[1] > 0; for (const i of out ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) GL.vert(X[i], n, U[i], c[i]); };

  // ---------------------------------------------------------------- the wings: louvres folded in and out between white fins, over an open gallery and the parking level
  const eave = [];      // [a, b of the wall, height of the soffit at the wall, height of the fascia's lower edge]
  const wing = (a0, d, n, turned) => {
    const at = (j) => { const out = (j + turned) % 2 === 1, near = d > 0 && j < 3; return { a: a0 + d * j * w, out, b: out ? -0.95 : -0.1, yb: out ? 5.85 : 6.15, yt: out ? 11.3 : 10, ys: near ? (j ? 12.5 : 13.5) : out ? 13.2 : 12.2 }; }, S = (x0, x1) => [Math.min(a0 + d * x0, a0 + d * x1), Math.max(a0 + d * x0, a0 + d * x1)], L = n * w;
    const nodes = Array.from({ length: n + 1 }, (_, j) => at(j)); eave.push(...nodes.map(p => [p.a, p.b, p.ys, p.ys - 0.25]));
    nodes.forEach((p, j) => {
      const { a, b } = p;
      if (p.out) { bar('plaster', [a + d * 0.12, b - 0.05, 0], [a, b - 0.02, p.yb], 0.62, 0.7, WH, 0.72); bar('plaster', [a, b - 0.14, p.yb - 0.1], [a - d * 0.32, b - 0.1, p.yt + 0.1], 0.36, 0.4, WH, 0.86, 1); M.wall(a - 0.3, a + 0.4, b - 0.4, b + 0.3, 0, F); }
      else { for (const s of [-1, 1]) bar('plaster', [a + s * 0.34, b - 0.3, 0], [a + s * 0.27, b - 0.12, p.ys], 0.4, 0.62, WH, 0.75); bar('plain', [a, b - 0.42, 0], [a, b - 0.3, p.ys], 0.12, 0.12, '#a9aaa6'); M.wall(a - 0.55, a + 0.55, b - 0.6, b + 0.02, 0, F); }
      if (j === n) return; const q = nodes[j + 1], i0 = 0.3 / w, P = (s, k, y, o = 0) => [mix(p.a, q.a, s), mix(p.b, q.b, s) - o, mix(p[k], q[k], s) + y], N = [(q.b - p.b) / (q.a - p.a), -1];
      // white wall over the louvres, folded slab under them
      face('plaster', [P(0, 'yt', 0), P(1, 'yt', 0), P(1, 'ys', 0), P(0, 'ys', 0)], N); face('plaster', [P(0, 'yb', -0.42, 0.14), P(1, 'yb', -0.42, 0.14), P(1, 'yb', 0, 0.14), P(0, 'yb', 0, 0.14)], N);
      face('plaster', [P(0, 'yb', 0, 0.14), P(1, 'yb', 0, 0.14), P(1, 'yb', 0), P(0, 'yb', 0)], [0, 0, 1], WD); face('plain', [P(0, 'yb', -0.42, 0.14), P(1, 'yb', -0.42, 0.14), [q.a, 2.55, C], [p.a, 2.55, C]], [0, 0, -1], '#c9c5ba');
      face('plain', [P(0, 'yb', -0.3, -0.14), P(1, 'yb', -0.3, -0.14), P(1, 'yt', 0.3, -0.14), P(0, 'yt', 0.3, -0.14)], N, '#0f1d19');      // no sky between louvre and leaning fin
      const e0 = P(i0, 'yb', 0), e1 = P(1 - i0, 'yb', 0), e2 = P(1 - i0, 'yt', 0), e3 = P(i0, 'yt', 0); M.sheet(K.S.pat, [e0[0], e0[1] - 0.03], [e1[0], e1[1] - 0.03], e0[2], e3[2], N, patUV(PAT.louvre), '#c4d2cc', e1[2], e2[2]);
      const fr = (x, y, h) => { const o = (r) => [r[0], r[1] - 0.12, r[2]], g = Math.hypot(y[0] - x[0], y[2] - x[2]), u = -(y[2] - x[2]) / g * h / 2, v = (y[0] - x[0]) / g * h / 2, [X, Y] = [o(x), o(y)]; face('plain', [[X[0] - u, X[1], X[2] - v], [Y[0] - u, Y[1], Y[2] - v], [Y[0] + u, Y[1], Y[2] + v], [X[0] + u, X[1], X[2] + v]], N, GREEN); }; fr(e0, e1, 0.13); fr(e3, e2, 0.13); fr(e0, e3, 0.13); fr(e1, e2, 0.13);
      M.near(() => { for (let i = 0; i < 18; i++) { const h0 = (i + 0.25) / 18, h1 = (i + 0.86) / 18, X = (s, h, o) => { const x = P(s, 'yb', 0, o), y = P(s, 'yt', 0, o); return [x[0], x[1], mix(x[2], y[2], h)]; }; face('plain', [X(i0, h0, 0.15), X(1 - i0, h0, 0.15), X(1 - i0, h1, 0.05), X(i0, h1, 0.05)], [N[0], N[1], 0.4], i % 3 ? '#40534c' : '#36473f'); } });
    });
    // gallery floor with the well of the outside stair, its rail, the rooms behind it, the parking under it
    const [g0, g1] = S(0, L), [h0, h1] = S(1.6, 5.5), slab = (x0, x1, b0, b1) => { M.block('plaster', x0, x1, b0, b1, 2, F, { col: WH, topMat: 'plain', topCol: '#b9b6ae', floor: 1, sides: 'fbtu' }); };
    slab(g0, g1, -1, 1.1); slab(g0, g1, 2.4, 5); if (h0 > g0) slab(g0, h0, 1.1, 2.4); if (h1 < g1) slab(h1, g1, 1.1, 2.4); for (const x of [h0, h1]) face('plaster', [[x, 1.1, 2], [x, 2.4, 2], [x, 2.4, F], [x, 1.1, F]], [x === h0 ? 1 : -1, 0], WD);
    const rail = (x0, x1, b) => { M.box(x0, x1, b - 0.03, b + 0.03, F + 1.02, F + 1.08, '#c4c8c8'); M.near(() => { for (const y of [0.24, 0.5, 0.76]) M.box(x0, x1, b - 0.02, b + 0.02, F + y, F + y + 0.035, '#b9bdbd'); for (let x = x0 + 0.05, m = Math.max(1, Math.round((x1 - x0) / 1.8)), i = 0; i <= m; i++) M.box(x + (x1 - x0 - 0.1) * i / m - 0.02, x + (x1 - x0 - 0.1) * i / m + 0.02, b - 0.02, b + 0.02, F, F + 1.03, '#b9bdbd'); }); M.wall(x0, x1, b - 0.08, b + 0.08, F, F + 1.2); };
    rail(g0, g1, -0.8); rail(h0, h1, 1.06); { const x = d > 0 ? h0 : h1; M.box(x - 0.03, x + 0.03, 1.06, 2.5, F + 1.02, F + 1.08, '#c4c8c8'); M.box(x - 0.02, x + 0.02, 1.06, 2.5, F + 0.5, F + 0.54, '#b9bdbd'); M.wall(x - 0.08, x + 0.08, 1.06, 2.5, F, F + 1.2); }
    const m = Math.round(L / 3.4); M.tiles([g0, 2.5], [g1, 2.5], F, C, [0, -1], Array(m).fill(0).map((_, i) => [FRONT.office, FRONT.blank, FRONT.shopShut, FRONT.office, FRONT.glass][i % 5]), '#e2ddcf'); M.wall(g0, g1, 2.5, 2.75, F, 11);
    M.tiles([g0, 5], [g1, 5], 0, 2, [0, -1], Array(m).fill(0).map((_, i) => i % 6 === 2 ? FRONT.garage : FRONT.stained), '#77736a'); M.wall(g0, g1, 5, 5.3, 0, 2);
    // the stair: one flight from the ground to the gallery, a second one (closed) on to the louvre storey
    M.near(() => {
      for (let i = 0; i < 13; i++) { const [x0, x1] = S(1.6 + i * 0.3, 1.9 + i * 0.3), y = F * (i + 1) / 13; M.box(x0, x1, 1.15, 2.35, Math.max(0, y - 0.42), y, i % 2 ? '#a9a59b' : '#b1ada3', { under: 1 }); }
      for (let i = 0; i < 17; i++) { const [x0, x1] = S(9 - i * 0.3, 8.7 - i * 0.3), y = F + (C + 0.2 - F) * (i + 1) / 17; M.box(x0, x1, 1.2, 2.45, Math.max(F, y - 0.42), y, i % 2 ? '#cbc7bc' : '#d4d0c5', { under: 1 }); }
      face('plain', [[a0 + d * 9, 1.17, F + 1], [a0 + d * 3.9, 1.17, C + 1.2], [a0 + d * 3.9, 1.17, C + 1.25], [a0 + d * 9, 1.17, F + 1.06]], [0, -1], '#8f9599');
    });
    for (let i = 0; i < 13; i++) { const [x0, x1] = S(1.6 + i * 0.3, 1.9 + i * 0.3); M.floor([[x0, 1.1], [x1, 1.1], [x1, 2.4], [x0, 2.4]], F * (i + 1) / 13); }
    { const [x0, x1] = S(1.9, 5.5), [y0, y1] = S(5.46, 5.56), [z0, z1] = S(6.4, 9.05); M.wall(x0, x1, 1.02, 1.12, 0, 2.1); M.wall(x0, x1, 2.38, 2.5, 0, 2.1); M.wall(y0, y1, 1.05, 2.45, 0, 1.6); M.wall(z0, z1, 1.15, 2.5, F, F + 2.2); }
  };
  wing(0, -1, 12, 1); eave.reverse();

  // ---------------------------------------------------------------- the middle: four window walls between leaning white fins, three of them closed by a peak
  const Y0 = 6.1, Y1 = 13.4, ROWS = [Y0, 7.93, 9.76, 11.58, Y1], GB = -0.75;
  const BAYS = [{ l: [0.2, 0.9], r: [4.8, 5.2], cols: [0.5], top: [[0, 14.2], [1, 13.55]] }, { l: [5.15, 5.6], r: [9.6, 10.3], cols: [0.35, 0.64], top: [[0, 13.55], [0.45, 14.35], [1, 13.55]] }, { l: [10, 10.7], r: [17.85, 17], cols: [0.2, 0.51, 0.83], top: [[0, 13.55], [0.51, 15.3], [1, 13.55]] }, { l: [18.25, 17.4], r: [22.3, 22.3], cols: [0.36, 0.68], top: [[0, 13.55], [0.64, 14.35], [1, 13.8]] }];
  BAYS.forEach((B, bi) => {
    const hi = (s) => { const T = B.top; for (let i = 1; i < T.length; i++) if (s <= T[i][0] + 1e-6) return mix(T[i - 1][1], T[i][1], (s - T[i - 1][0]) / (T[i][0] - T[i - 1][0])); return T[T.length - 1][1]; }, X = (s, y) => { const h = (y - Y0) / (Y1 - Y0); return mix(mix(B.l[0], B.l[1], h), mix(B.r[0], B.r[1], h), s); };
    const cut = [0, ...B.cols, 1], all = [...new Set([...cut, ...B.top.map(q => q[0])])].sort((p, q) => p - q), id = (s) => cut.findIndex((c, i) => i && s < c + 1e-6);
    for (let i = 0; i < all.length - 1; i++) { const s0 = all[i], s1 = all[i + 1], c = id((s0 + s1) / 2); for (let r = 0; r < 5; r++) { const y = ROWS[r], a = r < 4 ? ROWS[r + 1] : hi(s0), b = r < 4 ? a : hi(s1); pane([[X(s0, y), GB, y], [X(s1, y), GB, y], [X(s1, b), GB, b], [X(s0, a), GB, a]], bi * 31 + c * 7 + r); } }
    // what shines through the glass: the edge of the upper floor and white columns
    strip([X(0, 8.4), 8.4], [X(1, 8.4), 8.4], GB - 0.03, 0.42, '#aebbc3'); for (const s of [[0.3, 0.82], [0.12, 0.5], [0.08, 0.93], [0.14, 0.86]][bi]) strip([X(s, Y0), Y0], [X(s, 8.2), 8.2], GB - 0.02, 0.4, '#7f909c');
    for (const s of cut) { const g = s === 0 ? 0.05 : s === 1 ? -0.05 : 0; bar('plain', [X(s, Y0) + g, GB - 0.08, Y0], [X(s, hi(s)) + g, GB - 0.08, hi(s)], 0.075, 0.12, INK); }
    for (const y of ROWS) strip([X(0, y), y], [X(1, y), y], GB - 0.11, 0.08, INK); for (let i = 1; i < B.top.length; i++) { const [p, q] = [B.top[i - 1], B.top[i]]; strip([X(p[0], p[1]), p[1] - 0.04], [X(q[0], q[1]), q[1] - 0.04], GB - 0.12, 0.09, INK); }
  });
  for (const [a, b, y] of [[0, 0.7, 14.2], [4.98, 5.4, 13.6], [9.8, 10.5, 13.6], [18.05, 17.2, 13.6]]) bar('plaster', [a, -1.02, Y0 - 0.1], [b, -0.98, y], 0.4, 0.56, WH, 0.85); bar('plaster', [A1 + 0.1, -1.02, Y0 - 0.1], [A1 + 0.1, -1, 13.8], 0.36, 0.5);
  M.block('plaster', -0.2, A1, -1.15, 1, C, Y0, { col: WH, sides: 'lrfbu' });
  eave.push([0.6, GB, 14.25, 14], [5.4, GB, 13.6, 13.3], [7.75, GB, 14.4, 14.1], [10.5, GB, 13.6, 13.3], [13.85, GB, 15.35, 15.05], [17.2, GB, 13.6, 13.3], [20.4, GB, 14.4, 14.1], [A1 + 0.1, GB, 13.85, 13.5]);

  // ---------------------------------------------------------------- the stair tower beside them: bands of dark glass, two storeys higher than the eaves
  const storeys = [[2.85, 5.15], [5.75, 8], [8.55, 10.75], [11.3, 13]], up = [[14.35, 16.4], [17, 19.05]], win = (y0, y1, b, i) => {
    const x0 = 22.95, x1 = 26.35 - y0 * 0.012, m = (x0 + x1) / 2, y = (y0 + y1) / 2; pane([[x0, b + 0.26, y0], [m, b + 0.26, y0], [m, b + 0.26, y], [x0, b + 0.26, y]], i + 71); pane([[m, b + 0.26, y0], [x1, b + 0.26, y0], [x1, b + 0.26, y], [m, b + 0.26, y]], i + 72); pane([[x0, b + 0.26, y], [m, b + 0.26, y], [m, b + 0.26, y1], [x0, b + 0.26, y1]], i + 73); pane([[m, b + 0.26, y], [x1, b + 0.26, y], [x1, b + 0.26, y1], [m, b + 0.26, y1]], i + 74);
    strip([x0, y], [x1, y], b + 0.2, 0.06, INK); strip([m, y0], [m, y1], b + 0.2, 0.07, INK); for (const q of [y0 + 0.04, y1 - 0.04]) strip([x0, q], [x1, q], b + 0.2, 0.08, INK); M.near(() => { strip([x0, y0 + 0.85], [x1, y0 + 0.85], b + 0.22, 0.05, '#8d999f'); for (let k = 1; k < 16; k++) strip([mix(x0, x1, k / 16), y0], [mix(x0, x1, k / 16), y0 + 0.85], b + 0.23, 0.025, '#73818a'); });
    return [[x0 - A1 - 0.1, y0], [x1 - A1 - 0.1, y0], [x1 - A1 - 0.1, y1], [x0 - A1 - 0.1, y1]];
  };
  { const a0 = A1 + 0.1, T = A2 - a0; M.panel('plaster', [a0, -1.1], [A2, -1.1], [0, -1], [[0, 0], [T, 0], [T - 0.12, 13.3], [0, 13.3]], { t: 0.28, col: WH, both: false, holes: storeys.map((q, i) => win(q[0], q[1], -1.1, i * 5)) }); M.panel('plaster', [a0, -0.3], [A2, -0.3], [0, -1], [[0, 13], [T, 13], [T, 20], [0, 20]], { t: 0.28, col: WH, both: false, holes: up.map((q, i) => win(q[0], q[1], -0.3, 40 + i * 5)) });
    M.block('plaster', a0, A2, -1.08, 5, 0, 12.4, { col: WD, sides: 'lrb' }); M.block('plaster', a0, A2, -0.28, 5, 11, 20, { col: WH, sides: 'lrb' }); M.block('plaster', a0 - 0.12, A2 + 0.12, -0.45, 5.15, 20, 20.35, { col: WH, topMat: 'plain', topCol: '#8f8b82' }); M.wall(A1, A2, -1.1, 5, 0, 13); for (const y of [5.45, 8.27, 11.02]) M.block('plaster', a0, A2 - 0.05, -1.17, -1.09, y - 0.09, y + 0.09, { col: WH }); M.box(a0 + 0.05, A2 - 0.02, -1.13, -1.09, 0, 0.35, '#b7b2a6'); }

  // ---------------------------------------------------------------- the folded eaves of the whole front: soffit, double fascia, coping
  wing(A2, 1, 8, 0);
  { const e = eave, B = -2.2, ends = [[e[0][0] - 1, ...e[0].slice(1)], [e[e.length - 1][0] + 1, ...e[e.length - 1].slice(1)]]; e.unshift(ends[0]); e.push(ends[1]);
    for (let i = 0; i < e.length - 1; i++) { const [a, b, s, f] = e[i], [a2, b2, s2, f2] = e[i + 1]; if (a2 - a < 0.02) continue; const deep = a > -1 && a2 < A2 + 0.1 ? 1.6 : 0.6;
      face('plaster', [[a, b, s], [a2, b2, s2], [a2, B + 0.1, f2], [a, B + 0.1, f]], [0, 0, -1], '#dfe0de'); face('plain', [[a, B + 0.1, f], [a2, B + 0.1, f2], [a2, B + 0.1, f2 + 0.16], [a, B + 0.1, f + 0.16]], [0, -1], '#b4c1d3'); face('plain', [[a, B + 0.1, f + 0.16], [a2, B + 0.1, f2 + 0.16], [a2, B, f2 + 0.16], [a, B, f + 0.16]], [0, 0, -1], '#c9ccd0');
      face('plaster', [[a, B, f + 0.16], [a2, B, f2 + 0.16], [a2, B, f2 + 0.52], [a, B, f + 0.52]], [0, -1]); face('plaster', [[a, B, f + 0.52], [a2, B, f2 + 0.52], [a2, deep, f2 + 0.62], [a, deep, f + 0.62]], [0, 0, 1], '#d2cec3'); face('plaster', [[a, deep, 11.2], [a2, deep, 11.2], [a2, deep, f2 + 0.62], [a, deep, f + 0.62]], [0, 1], WD); }
    for (const [q, n] of [[e[0], -1], [e[e.length - 1], 1]]) face('plaster', [[q[0], -2.2, q[3]], [q[0], 0.6, q[3] - 1.4], [q[0], 0.6, q[3] + 0.62], [q[0], -2.2, q[3] + 0.52]], [n, 0]);
    for (const [a, y, n] of [[0, 14.6, -1], [A2, 14, 1]]) face('plaster', [[a, 0.5, 11.2], [a, 1.62, 11.2], [a, 1.62, y - 0.03], [a, 0.5, y - 0.4]], [n, 0], WD); }
  // the wall behind the peaks and on it, free on a frame, the letters
  M.block('plaster', 0.5, A1 + 0.1, 1.6, 1.95, 11.2, 15.7, { col: '#e9e4d6', sides: 'lrfbt' });
  for (const [b, c] of [[-0.48, '#6d7276'], [-0.54, '#8d9296'], [-0.6, '#ffffff']]) M.text([5.9, b], [21.8, b], 17.1, 19.15, [0, -1], 0); for (const y of [17.5, 18.65]) M.box(8.3, 19.4, -0.44, -0.38, y, y + 0.05, '#8a8f92'); for (let i = 0; i < 6; i++) M.box(8.4 + i * 2.18, 8.46 + i * 2.18, -0.44, -0.38, 14, 18.7, '#8a8f92');

  // ---------------------------------------------------------------- way in: steps between two leaning piers, landing with the shop front, low side galleries
  const S0 = 9.95, S1 = 18, STEP = ['#54565a', '#5d5f63'];
  for (let i = 0; i < 13; i++) { const wide = i < 3 ? 1.9 - i * 0.45 : 0, b = -1.42 + i * 0.34, y = F * i / 13; M.box(S0 - wide, S1 + wide * 0.55, b, i < 3 ? 1 : 3, y, y + F / 13, STEP[i % 2], { top: '#6a6d71' }); M.floor([[S0 - wide, b], [S1 + wide * 0.55, b], [S1 + wide * 0.55, i < 3 ? 1 : b + 0.34], [S0 - wide, i < 3 ? 1 : b + 0.34]], y + F / 13); }
  for (const [a, d] of [[9.6, 1], [18.35, -1]]) { bar('plaster', [a - d * 0.1, -0.75, 0], [a + d * 0.3, -0.85, C + 0.02], 0.95, 0.85, WH, 0.62); bar('plaster', [a - d * 0.05, -0.9, 0], [a + d * 0.12, -0.95, 3.5], 0.98, 1, WH, 0.78, 1); M.wall(a - 0.42, a + 0.42, -1.3, -0.35, 0, C); M.block('plaster', a - 0.17, a + 0.17, -0.4, 3, 0, F + 1.1, { col: WH, solid: 1 }); }
  M.box(S0 + 0.1, S1 - 0.1, -1, -0.72, 4.98, 5.62, '#191b1d', { under: 1 }); M.text([S0 + 0.9, -1.03], [S1 - 0.9, -1.03], 5, 5.6, [0, -1], 8);
  for (const [b, c] of [[-1.42, '#6d1612'], [-1.48, '#8f1d18'], [-1.54, '#ffffff']]) M.sheet(K.S.text, [3.9, b], [23.9, b], 5.42, 7.92, [0, -1], K.S.textUV(7), c); for (const y of [6.15, 6.95]) M.box(8.6, 19.2, -1.4, -1.36, y, y + 0.05, '#5a5e60');
  // landing, floors, closed walls under and beside it
  const TOP = '#c6c2b8'; for (const [x0, x1, b0, b1] of [[0, A1, 3, 6.3], [0, 9.8, 1, 3], [18.15, A1, 1, 3]]) { M.floor([[x0, b0], [x1, b0], [x1, b1], [x0, b1]], F); M.flat(x0, x1, b0, b1, F, TOP); } M.flat(0, A1, 1, 6.3, C, '#e8e7e2', -1);
  for (const [x0, x1] of [[0, 9.45], [18.5, A1]]) { M.block('plaster', x0, x1, 0.85, 1.05, 0, F + 1.05, { col: WH, sides: 'fbt' }); M.wall(x0, x1, 0.85, 1.05, 0, F + 1.2); }
  for (const [x0, x1, y0, y1, id] of [[0.75, 2.55, 0.02, 2.05, FRONT.garage], [4.6, 6.1, 0.3, 2.05, FRONT.stained], [6.75, 7.9, 0.45, 2.05, FRONT.door], [19.5, 20.7, 0.3, 2.05, FRONT.door]]) M.tiles([x0, 0.83], [x1, 0.83], y0, y1, [0, -1], [id], '#8b877d');
  for (const [x0, x1, n] of [[2.9, 7.95, 1], [6.45, 8.05, 3], [18.9, 22.3, 3]]) for (let i = 0; i < n; i++) M.box(x0, x1, -0.75 + i * 0.35, 0.85, i * 0.15, i * 0.15 + 0.15, n === 1 ? '#a5a198' : STEP[i % 2], { floor: 1, top: n === 1 ? '#b7b3a9' : '#6a6d71' }); M.block('plaster', 2.7, 6.3, -0.9, -0.72, 0, 0.8, { col: WH, solid: 1 }); M.block('plaster', 2.7, 2.9, -0.72, 0.85, 0, 0.8, { col: WH, solid: 1 });
  face('plaster', [[0, 2.5, F], [0, 6.3, F], [0, 6.3, C], [0, 2.5, C]], [1, 0], '#ebe8df'); face('plaster', [[0, 0.9, 0], [0, 5, 0], [0, 5, 2], [0, 0.9, 2]], [-1, 0], '#8f8b82'); M.wall(-0.1, 0.1, 2.5, 6.3, F, C); M.wall(-0.1, 0.1, 0.85, 5, 0, 2); face('plaster', [[A1, 0.9, 0], [A1, 6.3, 0], [A1, 6.3, C], [A1, 0.9, C]], [-1, 0], '#ebe8df'); M.wall(A1 - 0.05, A1 + 0.1, 0.9, 6.3, F, C);
  // supermarket front and the hall behind it (14 x 10 m; nothing is known of the inside: it follows the hall behind the other entrance)
  const X0 = 6.9, X1 = 20.9, Z0 = 6.3, Z1 = 16.3, D0 = 12.2, D1 = 15.6, IN = '#eef0ee', CE = 5.3; const list = (n, f) => Array(n).fill(0).map((_, i) => f(i));
  for (const [x0, x1, n] of [[0, X0, 2], [X0, D0, 2], [D1, X1, 2], [X1, A1, 1]]) { M.tiles([x0, Z0], [x1, Z0], F, 4.9, [0, -1], list(n, () => x0 === 0 || x1 === A1 ? FRONT.shopShut : FRONT.shopGlass), '#dcd8cc'); M.wall(x0, x1, Z0 - 0.05, Z0 + 0.12, F, C); } face('plaster', [[0, Z0, 4.9], [A1, Z0, 4.9], [A1, Z0, C], [0, Z0, C]], [0, -1], '#ebe8df'); M.box(D0, D1, Z0 - 0.06, Z0 + 0.1, 4.7, 4.95, '#c3202c', { under: 1 }); M.text([D0 - 0.4, Z0 - 0.1], [D1 + 0.4, Z0 - 0.1], 4.92, 5.45, [0, -1], 1); for (const x of [D0, D1]) M.box(x - 0.06, x + 0.06, Z0 - 0.08, Z0 + 0.14, F, 4.75, '#c9ced3');
  M.floor([[X0, Z0], [X1, Z0], [X1, Z1], [X0, Z1]], F); M.flat(X0, X1, Z0, Z1, F + 0.01, '#d9d3c6'); M.flat(X0, X1, Z0, Z1, CE, '#c9cdd0', -1); for (const [P, Q, n] of [[[X0, Z0], [X0, Z1], [1, 0]], [[X1, Z0], [X1, Z1], [-1, 0]], [[X0, Z1], [X1, Z1], [0, -1]]]) { M.sheet(ctx.plain, P, Q, F, CE, n, null, IN); M.sheet(ctx.plain, P.map((x, i) => x + n[i] * 0.03), Q.map((x, i) => x + n[i] * 0.03), F + 2.3, F + 2.62, n, null, '#c62828'); M.wall(Math.min(P[0], Q[0]) - 0.08, Math.max(P[0], Q[0]) + 0.08, Math.min(P[1], Q[1]) - 0.08, Math.max(P[1], Q[1]) + 0.08, F, C); }
  for (const [x0, x1] of [[X0, D0], [D1, X1]]) M.sheet(ctx.plain, [x0, Z0 + 0.13], [x1, Z0 + 0.13], F, CE, [0, 1], null, IN); M.sheet(ctx.plain, [D0, Z0 + 0.13], [D1, Z0 + 0.13], 4.95, CE, [0, 1], null, IN);
  for (const a of [10.4, 17.4]) for (const b of [8, 11, 14]) ctx.b.geo(ctx.M.lamp, new THREE.BoxGeometry(2.4, 0.05, 0.2), (([x, z]) => [x, CE - 0.08, z])(M.p(a, b)), [0, M.f.ry, 0]);
  for (const b of [9, 13.5]) M.glow(14, b, CE - 0.2, { halo: 0 });
  M.near(() => {
    M.pat([X0 + 0.5, Z1 - 0.42], [X1 - 0.5, Z1 - 0.42], F, F + 2, [0, -1], PAT.shelf, 2.6); M.box(X0 + 0.5, X1 - 0.5, Z1 - 0.4, Z1 - 0.05, F, F + 2.05, '#c62828');
    for (const b of [10.6, 13.2]) for (const [x0, x1] of [[X0 + 0.6, 12.6], [15.2, X1 - 0.6]]) { M.box(x0, x1, b - 0.36, b + 0.36, F, F + 1.65, '#c62828'); for (const s of [-1, 1]) M.pat([x0, b + s * 0.38], [x1, b + s * 0.38], F + 0.08, F + 1.55, [0, s], PAT.shelf, 2.6); for (const [x, s] of [[x0 - 0.02, -1], [x1 + 0.02, 1]]) M.pat([x, b - 0.36], [x, b + 0.36], F + 0.08, F + 1.55, [s, 0], PAT.shelf); }
    for (const a of [16.6, 18.6]) { M.box(a, a + 1.5, 7.6, 8.25, F, F + 0.95, '#c62828', { top: '#e9e9e6' }); M.box(a + 0.5, a + 0.95, 7.8, 8.05, F + 0.95, F + 1.35, '#22262a'); }
    for (const [a, h, c] of [[1.2, 0.5, '#d9a441'], [2, 0.8, '#c58b3a'], [2.9, 0.45, '#b98d5a'], [6.6, 0.55, '#d8a23f'], [7.5, 0.9, '#caa15e'], [19.4, 0.4, '#b98d5a'], [20.4, 0.55, '#c9a46a']]) M.box(a, a + 0.75, 1.2, 1.75, F, F + 0.75 + h * 0.6, c);      // cartons behind the parapet
  });
  M.wall(X0, X1, Z1 - 0.45, Z1, F, C); for (const b of [10.6, 13.2]) for (const [x0, x1] of [[X0 + 0.6, 12.6], [15.2, X1 - 0.6]]) M.wall(x0, x1, b - 0.36, b + 0.36, F, F + 1.65); for (const a of [16.6, 18.6]) M.wall(a, a + 1.5, 7.6, 8.25, F, F + 1); for (const [x0, x1] of [[1.2, 3.7], [6.6, 8.3], [19.4, 21.2]]) M.wall(x0, x1, 1.05, 1.8, F, F + 1);
  M.shop(52, [[13.9, 9.3], [13.9, 11.9], [10, 11.9], [18, 11.9], [10, 14.9], [18, 14.9], [17.3, 8.8], [19.3, 8.8]], F, 'Mua hàng trong siêu thị');

  // ---------------------------------------------------------------- forecourt: grey slabs up to the pavement of the street, royal palms, parked motorbikes, big plain sunshades
  { const mid = (v) => v < 119.5 ? -14 - 12.8 * (v + 25.9) / 145.4 : -26.8 - 2.2 * (v - 119.5) / 24.3, P = [[-3, -15.5], [mid(-15.5) + 7.15, -15.5], [mid(119.5) + 7.15, 119.5], [mid(136.2) + 7.15, 136.2], [-1.2, 136.2], [4.9, 0.2], [-3, 0.2]]; SL.poly(P.map(q => K.p(...q)), 0.034, lin('#d3d5da'), 4.8); }
  // the tree the street puts in front of the steps does not stand there in reality
  for (let i = ctx.trees.length - 1; i >= 0; i--) { const [x, z] = ctx.trees[i], f = M.f, a = (x - f.ox) * f.dx + (z - f.oz) * f.dz, b = (x - f.ox) * f.nx + (z - f.oz) * f.nz; if (a > -3 && a < 31 && b < -2 && b > -15) ctx.trees.splice(i, 1); }
  [[-58, 8.7], [-38, 9.1], [-17, 8.8], [3.6, 9.2], [26.2, 9.4], [46, 8.9], [64, 9.2]].forEach(([a, h]) => { { const [x, z] = M.p(a, -7.6), k = 1.7, foot = h - 7.05 * k * (0.94 + hash(x, z, 6) * 0.12) * (0.95 + hash(z, x) * 0.16); M.tree(a, -7.6, k, 'cau', foot); ctx.coll.post(x, z, 0.36, 3); }      // a broad crown of feathers (the thin stem of that tree stays inside the trunk, its foot under the ground)
    M.lathe('plain', a, -7.6, 0, [[0.52, 0], [0.4, 0.35], [0.33, 1.6], [0.36, 4], [0.29, 6.5], [0.23, h - 1.1]], { col: '#8a857a', n: 9 }); M.lathe('plain', a, -7.6, h - 1.2, [[0.24, 0], [0.27, 0.3], [0.2, 1.25]], { col: '#7f9a55', n: 9 }); });
  for (const [a, z] of [[-48, 1.1], [-27, 1], [36.5, 0.95], [55, 1.1]]) M.tree(a, -8.2, z, 'sau');
  const park = (a0, n, b) => { for (let i = 0; i < n; i++) { const [x, z] = M.p(a0 + i * 0.78, b + (i % 3) * 0.08), d = M.dir((i % 4) * 0.05 - 0.08, -1); ctx.bikes.push([x, z, Math.atan2(-d[1], d[0]), rnd(a0 + i, 5)]); } M.wall(a0 - 0.3, a0 + (n - 1) * 0.78 + 0.3, b - 0.85, b + 0.9, 0, 1); }; park(1, 7, -2.6); park(20.4, 3, -2.6);
  M.near(() => { for (const [a, b, c, h] of [[-3.4, -4.2, '#3f6f9a', 2.35], [6.7, -5.4, '#6b5a52', 2.3], [30.6, -4.6, '#4a7a6a', 2.4], [34.8, -4.8, '#8a4b3c', 2.3]]) { M.lathe('plain', a, b, 0, [[0.28, 0], [0.28, 0.1], [0.03, 0.12], [0.03, h + 0.24]], { col: '#9aa0a2', n: 7 }); M.lathe('plain', a, b, h - 0.35, [[1.55, 0], [1.5, 0.08], [0.75, 0.42], [0.04, 0.62]], { col: c, n: 8, flat: true }); M.lathe('plain', a, b, h - 0.35, [[0.04, 0.58], [1.5, 0.04]], { col: '#d8d6cf', n: 8, flat: true }); } });
  for (const [a, b] of [[-3.4, -4.2], [6.7, -5.4], [30.6, -4.6], [34.8, -4.8]]) M.wall(a - 0.12, a + 0.12, b - 0.12, b + 0.12, 0, 2);
  M.text([-21.05, -1.06], [-16.95, -1.06], 1.74, 2.25, [0, -1], 4);

  // meshes of this front: skins, glass, slabs; what is small is drawn only close by
  const mats = westMats(), SK = { ...skins(), plain: SH.plain }, close = new THREE.Group(); close.name = 'close-market'; for (const [L, to] of [[own.skin, ctx.root], [own.near, close]]) for (const [k, m] of Object.entries(L)) if (m.p.length) to.add(m.build(SK[k], { cast: to === ctx.root }));
  ctx.root.add(GL.build(mats.glass, { cast: false }), SL.build(mats.slab, { cast: false }), close); const [cx, cz] = M.p(10, 0); (ctx.town.close ||= []).push({ g: close, x: cx, z: cz, r: 150 });
}

// ------------------------------------------------------------------ Bến xe Sơn Tây (u along Phố Chùa Thông towards the junction, v away from it)
function bus(K, u, v, du, dv, y, c1, c2, c3 = c2, L = 10.2) {
  const k = K.sub(u, v, du, dv), h = L / 2, W = 1.22, D = '#1d272e'; k.y = y;
  k.box(-h, h, -W, W, y + 0.42, y + 1.45, c1); k.box(-h, h * 0.1, -W - 0.01, W + 0.01, y + 0.42, y + 1.2, c3); k.box(-h + 0.05, h - 0.05, -W + 0.03, W - 0.03, y + 1.45, y + 2.6, D); k.box(-h, h, -W, W, y + 2.6, y + 2.95, c2); k.box(-h * 0.5, h * 0.35, -0.8, 0.8, y + 2.95, y + 3.18, c2);
  for (let i = 0; i <= 6; i++) { const a = -h + 0.05 + (L - 0.2) * i / 6; for (const s of [-1, 1]) k.box(a - 0.05, a + 0.05, s * W - 0.02, s * W + 0.02, y + 1.45, y + 2.6, c1); }
  for (const a of [-h * 0.58, h * 0.55]) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const r = [0.5, 0.42, 0.24][i], w = [0.2, 0.42, 0.5][i]; k.box(a - r, a + r, s * W - 0.22 + (s > 0 ? 0.06 : 0), s * W + 0.22 - (s > 0 ? 0 : 0.06), y + 0.5 - w, y + 0.5 + w, '#141516'); }
  for (const a of [h * 0.86, -h * 0.05]) k.box(a - 0.42, a + 0.42, W - 0.01, W + 0.03, y + 0.45, y + 2.5, '#2c3a43');
  k.box(h - 0.02, h + 0.05, -0.75, 0.75, y + 2.62, y + 2.9, '#101214'); k.box(h + 0.05, h + 0.06, -0.5, 0.5, y + 2.68, y + 2.84, '#ffb300'); for (const s of [-1, 1]) { k.box(h - 0.02, h + 0.05, s * 0.85 - 0.18, s * 0.85 + 0.18, y + 0.62, y + 0.84, '#f6f3e2'); k.box(-h - 0.05, -h + 0.02, s * 0.95 - 0.12, s * 0.95 + 0.12, y + 0.7, y + 1, '#c62828'); }
  k.wall(-h, h, -W, W, y, y + 2.9);
}
function coach(K) {
  const S = K.S, Y = 1.5, U0 = -84, U1 = -6.4, F = 12.6, B = 45.4, ST = '#8e2a2a', PO = '#d8cfb6';
  // the yard lies higher than the street behind a wall of rubble stone with a red coping and a railing between cream posts
  const yard = [[U0, F + 0.5], [U1 - 0.4, F + 0.5], [U1 - 0.4, 27.5], [-14, 27.5], [-14, 39.5], [U1 - 0.4, 39.5], [U1 - 0.4, B], [U0, B]];
  K.floor([[U0, F + 0.5], [-14, F + 0.5], [-14, B], [U0, B]], Y); K.floor([[-14, F + 0.5], [U1, F + 0.5], [U1, 27.5], [-14, 27.5]], Y); K.floor([[-14, 39.5], [U1, 39.5], [U1, B], [-14, B]], Y); K.poly(yard, Y, '#b5b0a6');
  { const R = K.sub(-3.6, 27.5, 0, 1, false); R.ramp(0, 12, 0, 10.4, 0, Y); const a = K.p(-3.6, 27.5), b = K.p(-14, 27.5), c = K.p(-14, 39.5), d = K.p(-3.6, 39.5); K.ctx.plain.quad([a[0], 0.04, a[1]], [d[0], 0.04, d[1]], [c[0], Y, c[1]], [b[0], Y, b[1]], null, lin('#a9a49a'), [0, 1, 0]); }
  const wall = (A, B2, n, base = 0) => { const L = Math.hypot(B2[0] - A[0], B2[1] - A[1]), t = [(B2[0] - A[0]) / L, (B2[1] - A[1]) / L], k = K.sub(...A, ...t, false); k.box(0, L, -0.25, 0.25, 0, 1.55, '#857b6d'); K.pat([A[0] + n[0] * 0.27, A[1] + n[1] * 0.27], [B2[0] + n[0] * 0.27, B2[1] + n[1] * 0.27], 0, 1.55, n, PAT.stone, 2.2); k.box(0, L, -0.3, 0.3, 1.55, 1.92, ST); K.pat(A, B2, 1.92, 3.6, n, PAT.scroll, 3); const m = Math.round(L / 3.2); for (let i = 0; i <= m; i++) { const a = L * i / m; k.box(a - 0.17, a + 0.17, -0.17, 0.17, 1.92, 3.75, PO); k.box(a - 0.24, a + 0.24, -0.24, 0.24, 3.75, 3.88, PO); k.box(a - 0.13, a + 0.13, -0.13, 0.13, 3.88, 4.1, '#a5452f'); } k.wall(0, L, -0.3, 0.3, base, 4); };
  wall([U0, F], [U1, F], [0, -1]); wall([U1, F], [U1, 27.3], [1, 0]); wall([U1, 39.7], [U1, B], [1, 0]); wall([U0, B], [U0, F], [-1, 0]);
  for (const [v] of [[27.4], [39.6]]) { K.box(-14, U1 + 0.4, v - 0.12, v + 0.12, 0, Y + 0.9, '#a39a8a', { solid: 1 }); } for (const v of [27.4, 39.6]) K.box(U1 - 0.35, U1 + 0.35, v - 0.35, v + 0.35, 0, 4.4, PO, { solid: 1 });
  // corner post with a tiled cap and a round red sign, a striped barrier pole beside the lane
  K.box(U1 + 0.1, U1 + 0.9, F - 0.4, F + 0.4, 0, 3.7, '#a9a498', { solid: 1 }); K.box(U1, U1 + 1, F - 0.5, F + 0.5, 3.7, 3.95, '#a5452f'); K.box(U1 + 0.2, U1 + 0.8, F - 0.46, F - 0.4, 2.2, 2.8, '#c62828');
  for (let i = 0; i < 8; i++) K.box(U1 + 0.3, U1 + 0.42, 27.4 + i * 1.45, 27.4 + (i + 1) * 1.45, 3.5, 3.62, i % 2 ? '#f1f1ee' : '#c62828');
  // back of the yard: planted bank, white-railed steps up to the yellow office with its blue board
  K.box(-84, -46.5, B, B + 0.25, 0, Y + 2, '#d9cfae', { solid: 1 }); K.box(-9, U1, B, B + 0.25, 0, Y + 2, '#d9cfae', { solid: 1 });
  const T = 3.4; K.box(-46.5, -22, 48.9, 66, 0, T, '#8f8878', { floor: 1, solid: 0, top: '#a9a296' }); K.wall(-46.5, -36.8, 48.9, 49.2, 0, T - 0.45); K.wall(-31.2, -22, 48.9, 49.2, 0, T - 0.45); K.wall(-46.6, -46.4, 45.4, 66, 0, T + 1); K.wall(-22.1, -21.9, 48.9, 66, 0, T + 1); K.wall(-46.5, -22, 65.8, 66, 0, T + 2);
  for (const [a, b] of [[-46.5, -36.8], [-31.2, -22]]) for (let i = 0; i < 4; i++) K.box(a, b, B + i * 0.88, 48.9, Y + i * 0.45, Y + (i + 1) * 0.45, '#5b7a45', { top: '#6f9152' });
  K.wall(-46.5, -36.8, B, 48.9, Y, T); K.wall(-31.2, -22, B, 48.9, Y, T);
  K.steps(-36.6, -31.4, B, 11, Y, (T - Y) / 11, 0.32, '#c4beb2'); for (const u of [-36.7, -31.3]) { for (let i = 0; i <= 6; i++) { const t = i / 6; K.box(u - 0.05, u + 0.05, B + t * 3.5 - 0.05, B + t * 3.5 + 0.05, Y + t * (T - Y), Y + t * (T - Y) + 1.05, '#f0f0ec'); } K.wall(u - 0.06, u + 0.06, B, 48.9, Y, T + 1); }
  for (const [a, b] of [[-46.4, -36.7], [-31.3, -22.1]]) { K.pat([a, 49], [b, 49], T, T + 1, [0, -1], PAT.bars, 2.4, '#ffffff'); K.wall(a, b, 48.95, 49.1, T, T + 1); }
  for (const [u, z] of [[-45, 1.5], [-24, 1.5], [-42.3, 1.1]]) { const w = K.p(u, 50.4); K.ctx.trees.push([w[0], w[1], z * 1.3, 1]); }
  const o0 = -40.6, o1 = -27.6, ov = 53, OY = '#e9c063'; K.wall(o0, o1, ov, ov + 9, T, T + 5); K.tiles([o0, ov], [o1, ov], T, T + 3.6, [0, -1], [FRONT.glass, FRONT.desk, FRONT.entrance, FRONT.desk, FRONT.glass], OY); K.tiles([o0, ov + 9], [o1, ov + 9], T, T + 3.6, [0, 1], [FRONT.glass, FRONT.glass, FRONT.glass, FRONT.glass], OY); for (const u of [o0, o1]) K.tiles([u, ov], [u, ov + 9], T, T + 3.6, [u === o0 ? -1 : 1, 0], [FRONT.small, FRONT.blank, FRONT.small], OY);
  K.box(o0 - 0.5, o1 + 0.5, ov - 1.4, ov + 9.3, T + 3.6, T + 3.85, '#f0e2b8'); K.roof(o0, o1, ov + 0.3, ov + 9, T + 3.85, 2, { ov: 0.3, col: '#a4472f', wall: OY });
  K.box(o0 + 2.2, o1 - 2.2, ov - 1.5, ov - 1.35, T + 3.1, T + 3.75, '#c8322c'); K.box(o0 + 2.2, o1 - 2.2, ov - 1.5, ov - 1.3, T + 3.75, T + 5.2, '#2a62b8'); K.text([o0 + 2.3, ov - 1.53], [o1 - 2.3, ov - 1.53], T + 3.8, T + 5.15, [0, -1], 0); K.flag(-34, ov + 1, T + 5.4, 3);
  K.shop(55, [[-38, ov - 0.9], [-34.1, ov - 0.9], [-30.2, ov - 0.9]], T, 'Quầy bán vé – Bến xe Sơn Tây');
  // motorbike shelter to the left of the office
  K.box(-21, -8.6, 45.8, 52.4, 0, Y, '#b5b0a6', { floor: 1 }); K.wall(-21, -8.6, 52.3, 52.5, 0, Y + 2.2); K.wall(-8.7, -8.5, 45.4, 52.4, 0, Y + 2.2); K.wall(-21.2, -21, 46, 52.4, 0, Y + 2); K.box(-21.2, -8.4, 45.4, 52.6, Y + 2.7, Y + 2.86, '#5c5f62'); K.box(-21, -8.6, 52.4, 52.55, Y, Y + 2.7, '#b8ae98'); for (const u of [-21, -14.8, -8.6]) K.box(u - 0.08, u + 0.08, 45.6, 45.76, Y, Y + 2.7, '#6b7074', { solid: 1 });
  for (let i = 0; i < 12; i++) { const u = -20.2 + i * 0.95, c = ['#c62828', '#1b1d20', '#1565c0', '#dfe3e6', '#5d4037'][i % 5]; for (const v of [48.6, 49.9]) K.box(u - 0.06, u + 0.06, v - 0.3, v + 0.3, Y + 0.02, Y + 0.6, '#17191b'); K.box(u - 0.14, u + 0.14, 48.7, 49.9, Y + 0.4, Y + 0.75, c); K.box(u - 0.13, u + 0.13, 49.1, 50.1, Y + 0.75, Y + 0.85, '#111'); K.box(u - 0.33, u + 0.33, 48.62, 48.7, Y + 0.98, Y + 1.04, '#2a2d30'); } K.wall(-20.6, -9.4, 48.2, 50.3, Y, Y + 1);
  // coaches and buses standing in the yard
  const G = '#3fae49', BL = '#2f8fd0', W = '#f1f1ec';
  for (const [u, v, a, b, c] of [[-19.5, 20.5, BL, W, BL], [-24, 20.5, W, W, '#f0a020'], [-31, 20.8, W, BL, W], [-39, 21, W, W, '#d7352c']]) bus(K, u, v, 0, 1, Y, a, b, c);
  for (const [u, v, a, b, c] of [[-26, 38.4, G, G, '#d8e8d0'], [-52, 38, BL, BL, G], [-56.6, 38, G, G, W], [-61.2, 38, '#e9e2c8', '#e9e2c8', '#c9bd94'], [-66, 38, '#e07ab0', W, '#e07ab0'], [-71, 38, G, W, G]]) bus(K, u, v, 0, -1, Y, a, b, c);
  bus(K, -78.4, 24, 0, 1, Y, '#c0432f', '#c0432f', '#a53627', 11.4);
  // on the pavement: inspection-centre signpost, bus stop with two boards, information board, switch boxes
  const post = (u, v, h) => { for (let i = 0; i < Math.round(h / 0.4); i++) K.box(u - 0.045, u + 0.045, v - 0.045, v + 0.045, i * 0.4, (i + 1) * 0.4, i % 2 ? '#f1f1ee' : '#c62828'); };
  post(-23.6, 10, 2.4); post(-22.6, 10, 2.4); K.box(-24, -22.2, 9.96, 10.04, 1.7, 2.8, '#1f55a8'); K.text([-24, 9.94], [-22.2, 9.94], 1.9, 2.6, [0, -1], 1);
  for (const u of [-30.6, -29.9]) { post(u, 9.8, 2.8); K.box(u - 0.25, u + 0.25, 9.76, 9.84, 2, 3, '#8b9094'); K.text([u - 0.25, 9.74], [u + 0.25, 9.74], 2.5, 2.75, [0, -1], 2); }
  for (const u of [-12.4, -11.4]) K.box(u - 0.04, u + 0.04, 9.9, 9.98, 0, 2.1, '#9aa0a4'); K.box(-12.8, -11, 9.88, 9.98, 1.4, 2.6, '#1f55a8'); K.box(-78.6, -77.2, 9.8, 10.9, 0, 0.4, '#a9a498'); K.box(-78.5, -77.3, 10, 10.8, 0.4, 2, '#c4c6c0', { solid: 1 }); K.box(-76.4, -75, 10, 10.8, 0.4, 1.7, '#c9cbc5', { solid: 1 }); K.box(-76.5, -74.9, 9.8, 10.9, 0, 0.4, '#a9a498');
  for (const [u, z] of [[-82, 1.5], [-72, 1.7], [-64, 1.6], [-55, 1.8], [-46, 1.7], [-37, 1.9], [-27.5, 1.7], [-19, 2.1], [-9.6, 1.7]]) K.tree(u, 10.4, z);
}

// ------------------------------------------------------------------ bus terminus at Xuân Khanh: buses waiting along the kerb in front of the open field (u along Phố Hữu Nghị, v towards the field)
function xkbus(K) {
  const R = '#d0342c', Y = '#f2b61c';
  for (const u of [22, 34.5, 47]) bus(K, u, 3.1, 1, 0, 0, R, Y, Y);
  K.box(-6, 66, 9.4, 9.65, 0, 0.75, '#8c8577', { solid: 1, top: '#a39c8c' });
  for (const u of [16, 53]) { K.box(u - 0.05, u + 0.05, 5.95, 6.05, 0, 2.9, '#9aa0a4'); K.box(u - 0.45, u + 0.45, 5.94, 6.06, 1.9, 2.95, '#1f55a8'); K.text([u - 0.45, 5.92], [u + 0.45, 5.92], 2.25, 2.7, [0, -1], 0); K.text([u - 0.45, 6.08], [u + 0.45, 6.08], 2.25, 2.7, [0, 1], 0); }
  for (const [u, z] of [[-3, 1.6], [6, 1.9], [13, 1.6], [26, 1.8], [40, 1.7], [58, 1.7]]) K.tree(u, 7.4, z);
}

// ------------------------------------------------------------------ triangle park where Phố Chùa Thông meets Quốc lộ 32 (u = metres east, v = metres north of its middle point)
function park(K) {
  const S = K.S, T = [[-31, -10.5], [-22, 0], [14, 28.5], [24, 35], [31, 33], [89, -19], [86, -23.5], [62, -17.6], [35, -12.8], [10, -12.6], [-14, -14.4], [-27, -13.4]], C = [25.7, 13], G = '#5f8f3c';
  const cx = 22, cy = 3, shrink = (d) => T.map(([u, v]) => { const L = Math.hypot(u - cx, v - cy); return [u - (u - cx) / L * d, v - (v - cy) / L * d]; }), edge = shrink(3.6), lawn = shrink(4.1);
  const ring = (pts, w, y0, y1, col, solid) => pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); K.sub(...a, (b[0] - a[0]) / L, (b[1] - a[1]) / L).box(0, L, -w, w, y0, y1, col, { solid }); });
  K.poly(T, 0.06, '#b8afa2', S.pave); ring(T, 0.14, 0, 0.2, '#c9c6bc'); S.lawn.poly(lawn.map(q => K.p(...q)), 0.1, [1, 1, 1], 3); edge.forEach((a, i) => { const b = edge[(i + 1) % edge.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); K.sub(...a, (b[0] - a[0]) / L, (b[1] - a[1]) / L).hedge(-0.2, L + 0.2, -0.3, 0.3, 0.03, 0.48, '#7fa53a'); });
  // round planter: brown path, red and green borders, black plinth and the crossing arches of white metal lace
  const disc = (r, y, col) => K.poly(Array.from({ length: 28 }, (_, i) => [C[0] + Math.cos(i * 0.2244) * r, C[1] + Math.sin(i * 0.2244) * r]), y, col);
  disc(15, 0.13, '#a89a86'); disc(12.7, 0.2, '#5a4030'); S.lawn.poly(Array.from({ length: 28 }, (_, i) => K.p(C[0] + Math.cos(i * 0.2244) * 11.5, C[1] + Math.sin(i * 0.2244) * 11.5)), 0.4, [0.95, 1.05, 0.9], 3);
  for (let i = 0; i < 28; i++) for (const [r, h, w, c] of [[12.1, 0.62, 0.5, '#a8452f'], [11.35, 0.5, 0.24, '#7fa53a']]) { const a = i * 0.2244, b = a + 0.2244, x = C[0] + Math.cos(a) * r, y = C[1] + Math.sin(a) * r, dx = C[0] + Math.cos(b) * r - x, dy = C[1] + Math.sin(b) * r - y, L = Math.hypot(dx, dy); K.sub(x, y, dx / L, dy / L).hedge(-0.06, L + 0.06, -w, w, 0.13, h, c); }      // red-leaved plants round a low green hedge
  K.box(C[0] - 4.2, C[0] + 4.2, C[1] - 3.4, C[1] + 3.4, 0.4, 1.7, '#1d1e20', { solid: 1, top: '#2a2b2e' });
  const arch = (u, v, ang, R, w, y) => {
    const d = [Math.cos(ang), Math.sin(ang)], n = [-d[1], d[0]], X = (a, r, s) => { const q = K.p(u + d[0] * Math.cos(a) * r + n[0] * s, v + d[1] * Math.cos(a) * r + n[1] * s); return [q[0], y + Math.sin(a) * r, q[1]]; }, N = K.dir(...n), c = lin('#ece8d8'), c2 = lin('#cfcab6'), m = K.ctx.plain;
    for (let i = 0; i < 16; i++) { const a = Math.PI * i / 16, b = Math.PI * (i + 1) / 16, k = Math.PI * (i + 0.5) / 16, o = K.dir(d[0] * Math.cos(k), d[1] * Math.cos(k)), r = R - w, h = 0.3, cc = i % 2 ? c : c2;
      m.quad(X(a, r, h), X(b, r, h), X(b, R, h), X(a, R, h), null, cc, [N[0], 0, N[1]]); m.quad(X(a, r, -h), X(b, r, -h), X(b, R, -h), X(a, R, -h), null, cc, [-N[0], 0, -N[1]]);
      m.quad(X(a, R, -h), X(b, R, -h), X(b, R, h), X(a, R, h), null, c, [o[0], Math.sin(k), o[1]]); m.quad(X(a, r, -h), X(b, r, -h), X(b, r, h), X(a, r, h), null, c2, [-o[0], -Math.sin(k), -o[1]]); }
  };
  arch(C[0], C[1], 0.72, 3.7, 0.62, 1.7); arch(C[0] + 0.3, C[1] - 0.3, 2.3, 3.2, 0.5, 1.7); arch(C[0] + 0.8, C[1] + 0.5, 0.2, 2.5, 0.42, 1.7); arch(C[0] - 0.4, C[1] + 0.6, 1.4, 2.9, 0.42, 1.7);
  // royal palms in rows along the three sides, flagpoles, globe lamps, round bushes, small date palms
  const along = (a, b, step, f) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.floor(L / step); for (let i = 0; i <= n; i++) f(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, i); };
  const clear = (u, v) => Math.hypot(u - C[0], v - C[1]) > 13.4, SIDES = [[[-18, -4.4], [20, 26.6]], [[31, 27], [80, -16.4]], [[72, -15.4], [-14, -9.8]]], IN = [[[0, -1.6], [14, 9.6]], [[42, 7.6], [68, -11.4]], [[58, -8.6], [4, -5.4]]];
  SIDES.forEach(([a, b]) => { along(a, b, 7.4, (u, v, i) => K.palm(u, v, 9.6 + (i * 7 % 5) * 0.35)); along([a[0] * 0.97 + b[0] * 0.03, a[1] * 0.97 + b[1] * 0.03], b, 14.8, (u, v, i) => { if (i) K.flag(u + 2.6, v + (b[1] - a[1]) / Math.abs(b[0] - a[0]) * 2.6 * Math.sign(b[0] - a[0]), 0, 6.4, '#d8261c', 0); }); });
  IN.forEach(([a, b]) => along(a, b, 8.4, (u, v, i) => { if (clear(u, v)) K.palm(u, v, 9 + (i % 3) * 0.5); }));
  for (const [u, v] of [[-10, -6.5], [6, 8], [44, 16], [58, 0], [40, -8], [12, -8]]) { K.box(u - 0.07, u + 0.07, v - 0.07, v + 0.07, 0, 3.6, '#22483a', { solid: 1 }); for (const [a, b, y] of [[-0.45, 0, 3.4], [0.45, 0, 3.4], [0, 0, 3.7]]) { K.ball(u + a, v + b, y + 0.2, 0.2, 0.2, '#f4f4ee'); K.glow(u + a, v + b, y + 0.2, { halo: 1.2, pool: a ? 0 : 1 }); } K.box(u - 0.45, u + 0.45, v - 0.03, v + 0.03, 3.3, 3.38, '#22483a'); }
  for (const [u, v] of [[-4, -8], [2, 3], [48, 9], [63, -5], [50, -11], [24, -7], [70, -11]]) { K.ball(u, v, 0.66, 0.74, 0.7, '#4f8a38', true); K.wall(u - 0.6, u + 0.6, v - 0.6, v + 0.6, 0, 1.1); K.hedge(u + 1.1, u + 3.1, v - 0.4, v + 0.4, 0.1, 0.7, '#4f8a38'); }
  for (const [u, v] of [[8, 0], [43, 1], [45, 4], [33, -5], [6, 3]]) K.palm(u, v, 1.7);
  // double-sided board on a pale stone foot near the western point
  K.sub(-18, -8.4, 0.62, -0.78).box(-1.4, 1.4, -0.5, 0.5, 0, 0.9, '#c9ccc8', { solid: 1 }); K.sub(-18, -8.4, 0.62, -0.78).box(-0.9, 0.9, -0.16, 0.16, 0.9, 5.4, '#dfe2e2');
}

const BUILD = {
  park: [park, [['', '#d0342c', '#ffffff']]],
  oldschool: [oldSchool, [['TRƯỜNG TRUNG HỌC PHỔ THÔNG TÙNG THIỆN', '#2456a6', '#ffffff', 'SỞ GIÁO DỤC VÀ ĐÀO TẠO HÀ NỘI'], ['TRƯỜNG THPT TÙNG THIỆN', '#8f2f28', '#f4e3c0'], ['', '#d0342c', '#ffffff']]],
  market: [market, [['CHỢ NGHỆ', null, '#8f9599'], ['SIÊU THỊ', '#c3202c', '#ffffff'], ['BAN QUẢN LÝ CHỢ NGHỆ', '#c8202a', '#ffe14a'], ['PHÒNG MÁY GAMING', '#143a5c', '#8fe0ff'], ['LỐI VÀO GỬI XE', '#a8262a', '#ffffff'], ['QUẦY ĂN UỐNG', '#c62828', '#ffffff'], ['KHU VUI CHƠI TRẺ EM', '#1e88e5', '#ffffff'], ['SIÊU THỊ', null, '#d63a2e'], ['CHỢ NGHỆ · SIÊU THỊ', '#17191b', '#e2402f']]],
  coach: [coach, [['BẾN XE SƠN TÂY', '#2a62b8', '#ffe9a0'], ['TRUNG TÂM ĐĂNG KIỂM XE CƠ GIỚI', '#1f55a8', '#ffffff', 'đi lối này'], ['XE BUÝT', '#1f55a8', '#ffffff']]],
  xkbus: [xkbus, [['XE BUÝT', '#1f55a8', '#ffffff', 'Xuân Khanh']]],
};
const floors = new Set();      // floors stay in the world when a cell is taken out, so they are laid once only
/** Called for every piece of the map that holds one of these places: lm = [kind, x, z, ux, uz, vx, vz, footprints]. */
export function buildLandmark(ctx, lm) { for (const _ of landmarkSteps(ctx, lm)); }
export function* landmarkSteps(ctx, lm) {
  const [kind, x, z, ux, uz, vx, vz] = lm; if (SITES[kind]) { yield* heritageSteps(ctx, lm); return; }
  const def = BUILD[kind]; if (!def) return; const [fn, list] = def, T = words(list), SH = ctx.SH;
  const S = { front: new Mesher(), pat: new Mesher(), text: new Mesher(), pave: new Mesher(), paint: new Mesher(), lawn: new Mesher(), textUV: T.uv, first: !floors.has(kind) }; floors.add(kind);
  const f = new Frame(x, z, ux, uz, -uz * vx + ux * vz > 0 ? 1 : -1); fn(new Kit(ctx, f, S));
  ctx.town.own.push(T.mat);
  for (const [m, mat, opt] of [[S.front, SH.front], [S.pat, patterns()], [S.text, T.mat, { cast: false }], [S.pave, SH.paver, { cast: false }], [S.paint, SH.paint, { cast: false }], [S.lawn, SH.lawn, { cast: false }]]) if (m.p.length) ctx.root.add(m.build(mat, opt));
}
