// What one sees of the old campus of THPT Tùng Thiện from the street (Street View, May 2026; only looked at, nothing copied): concrete forecourt, gate under its tiled roof, wall of brick and
// iron, guard house, the tall sports hall with round columns under a wide flat roof, flame trees. Called by oldSchool() of landmarks.js, which builds everything behind it.
// Frame: u = metres south along the street, v = metres west of its middle, as in landmarks.js. Read off three pictures taken 10 m apart: gate at v 20.7, wall at v 17.2, hall at v 22.4.
import * as THREE from 'three';
import { Old } from '../heritage/kit.js';
import { skins } from '../heritage/art.js';
import { Mesher, hash, lin } from '../townkit.js';
import { PAT } from '../landkit.js';

const CREAM = '#e2d6b6', WALL = '#d9cba9', STONE = '#b4b0a6', BRICK = '#9c4a34', DIRT = '#8e897a', WHITE = '#ecebe5', TILE = '#b4553c';

export function streetFront(K) {
  const ctx = K.ctx, own = { ...K.S, skin: {}, near: {}, close: false }, k = new Old(ctx, K.f, own).sub(0, 1, 1, 0);      // (one metre back: between the distance from the middle of the street and the one from the kerb)
  forecourt(k); gate(k); fence(k); guard(k); hall(k); green(k);
  const mats = { ...skins(), plain: ctx.SH.plain, cement: ctx.SH.yard }, close = new THREE.Group(); close.name = 'close-oldschool';
  for (const [L, to] of [[own.skin, ctx.root], [own.near, close]]) for (const [n, m] of Object.entries(L)) if (m instanceof Mesher && m.p.length) to.add(m.build(mats[n] || mats[n.replace(/\+/g, '')], { cast: to === ctx.root && !n.startsWith('cement') }));
  ctx.root.add(close); const [x, z] = k.p(282, 20); (ctx.town.close ||= []).push({ g: close, x, z, r: 95 });
}

/** One wide sheet of worn concrete from the kerb to the gate and on into the yard. */
function forecourt(k) {
  k.m('cement').poly([[281.2, 8.35], [299.6, 8.35], [299.2, 17], [296.8, 20.9], [296.8, 34], [285, 34], [285, 21], [282.3, 17.5], [281.4, 13]].map(q => k.p(...q)), 0.037, lin('#dfdbd0'), 6);
  k.near(() => { k.box(288.5, 289.3, 13.2, 13.9, 0.03, 0.055, '#94856f'); for (const [a, b, c, d] of [[283, 10, 297.5, 13.2], [284, 17.2, 298.6, 12.1]]) { const L = Math.hypot(c - a, d - b), n = [-(d - b) / L * 0.025, (c - a) / L * 0.025]; k.m('plain').quad(k.X(a + n[0], b + n[1], 0.055), k.X(c + n[0], d + n[1], 0.055), k.X(c - n[0], d - n[1], 0.055), k.X(a - n[0], b - n[1], 0.055), null, lin('#8b867a'), [0, 1, 0]); } });      // iron lid, two cracks
}

/** Two piers of grey stone, over them a pale beam with the blue board and a low tiled roof with small pennants; folding steel gate half open; side gate with a roof of its own on both sides. */
function gate(k) {
  const v0 = 20.3, v1 = 21.1;
  for (const u of [290, 295.3]) { k.block('stone', u - 0.42, u + 0.42, v0, v1, 0, 3.75, { col: STONE, solid: 1 }); k.block('stone', u - 0.5, u + 0.5, v0 - 0.08, v1 + 0.08, 0, 0.55, { col: '#a5a196' }); }
  k.block('plaster', 289.1, 296.2, v0 - 0.12, v1 + 0.12, 3.75, 4.78, { col: '#e8e2d2', sides: 'lrfbtu' }); k.text([290, v0 - 0.15], [295.4, v0 - 0.15], 3.86, 4.62, [0, -1], 0); k.text([290, v1 + 0.15], [295.4, v1 + 0.15], 3.86, 4.62, [0, 1], 1);
  k.roof(289.1, 296.2, v0 - 0.1, v1 + 0.1, 4.82, 0.6, { hip: 1, ov: 0.3, col: TILE });
  ['#7a4a9a', '#c8322c', '#8a5ab0', '#e0a82a'].forEach((c, i) => { const u = 289.9 + i * 1.8; k.box(u - 0.015, u + 0.015, 20.69, 20.71, 5.25, 6.15, '#b9bcb8'); const m = k.m('plain'), N = k.dir(0, -1); m.quad(k.X(u + 0.02, 20.66, 5.72), k.X(u + 0.3, 20.62, 5.66), k.X(u + 0.36, 20.62, 6.04), k.X(u + 0.02, 20.66, 6.12), null, lin(c), [N[0], 0, N[1]]); m.quad(k.X(u + 0.02, 20.68, 5.72), k.X(u + 0.3, 20.64, 5.66), k.X(u + 0.36, 20.64, 6.04), k.X(u + 0.02, 20.68, 6.12), null, lin(c), [-N[0], 0, -N[1]]); });
  for (let i = 0; i < 9; i++) k.box(294.75 - i * 0.2, 294.81 - i * 0.2, v0 + 0.2, v0 + 0.6, 0.08, 1.55, '#d3d5d2'); for (const y of [0.4, 1.3]) k.box(293.1, 294.85, v0 + 0.38, v0 + 0.42, y, y + 0.05, '#bfc2c0'); k.wall(293, 294.9, v0 + 0.15, v0 + 0.6, 0, 1.6); k.box(292.6, 293, v0 + 0.2, v0 + 0.62, 0.1, 1.5, '#4a4d50', { top: '#c8322c' });
  // side gate towards the guard house, wall and side roof towards the houses
  k.block('stone', 287.9, 288.35, v0 + 0.1, v1 - 0.1, 0, 2.75, { col: STONE, solid: 1 }); k.block('plaster', 287.8, 289.6, v0 + 0.05, v1 - 0.05, 2.75, 2.95, { col: '#e8e2d2', sides: 'lrfbtu' }); k.roof(287.8, 289.7, v0 + 0.1, v1 - 0.1, 2.95, 0.48, { hip: 1, ov: 0.3, col: TILE });
  k.pat([288.35, 20.7], [289.6, 20.7], 0.9, 2, [0, -1], PAT.bars, 1.3, '#c9ccc8'); k.box(288.35, 289.6, 20.68, 20.72, 0.08, 0.9, '#c4c6c0'); k.wall(288.3, 289.6, 20.6, 20.8, 0, 2);
  k.block('plaster', 295.75, 298.3, 20.5, 20.8, 0, 2.7, { col: '#bfb9ab', solid: 1 }); k.block('plaster', 295.7, 298.3, v0 + 0.05, v1 - 0.05, 2.7, 2.9, { col: '#e8e2d2', sides: 'lrfbtu' }); k.roof(295.8, 298.2, v0 + 0.1, v1 - 0.1, 2.9, 0.48, { hip: 1, ov: 0.3, col: TILE });
  k.box(288.9, 289.7, 28.4, 28.6, 0.5, 1.5, '#a8322c'); for (const u of [289, 289.6]) k.box(u - 0.03, u + 0.03, 28.47, 28.53, 0, 0.5, '#8f9496'); k.wall(288.9, 289.7, 28.4, 28.6, 0, 1.5);
}

/** Pale plinth, a band of bricks, iron spikes between pillars every 3.3 m; it bends back to the gate at its south end. */
function fence(k) {
  const run = (A, B, n) => { const L = Math.hypot(B[0] - A[0], B[1] - A[1]), W = k.sub(...A, (B[0] - A[0]) / L, (B[1] - A[1]) / L), s = L / n; W.block('plaster', 0, L, -0.12, 0.12, 0, 0.55, { col: '#d6cba8', sides: 'fb' }); W.block('brick', 0, L, -0.1, 0.1, 0.55, 1.05, { col: '#e2b4a0', sides: 'fb' }); W.block('plaster', 0, L, -0.14, 0.14, 1.05, 1.13, { col: '#d6cba8' }); W.box(0, L, -0.13, 0.13, 0, 0.12, DIRT);
    W.pat([0, 0], [L, 0], 1.13, 1.92, [0, -1], PAT.spikes, 1.5, '#8a8d86'); W.wall(0, L, -0.14, 0.14, 0, 2); for (let i = 0; i <= n; i++) { W.block('plaster', s * i - 0.17, s * i + 0.17, -0.2, 0.2, 0, 2.1, { col: CREAM, sides: 'lrfb' }); W.block('plaster', s * i - 0.21, s * i + 0.21, -0.24, 0.24, 2.1, 2.2, { col: '#d6cba8', sides: 'lrfbt' }); } };
  run([239.5, 17.2], [282, 17.2], 13); run([282, 17.2], [284.7, 20.8], 1); run([284.7, 20.8], [287.9, 20.7], 1); k.box(281.8, 282.2, 16.96, 16.99, 0.9, 1.75, '#c4382e');
}
function guard(k) {
  const a = 281.4, b = 284.6, c = 22.4, d = 26; k.block('stone', a - 0.2, b + 0.2, c - 0.2, d, 0, 0.3, { col: '#b9b2a4' }); k.block('plaster', a, b, c, d, 0.3, 3.1, { col: '#e8dfc6', sides: 'lrfb' }); k.wall(a, b, c, d, 0, 3.1);
  const win = (u, w, y0, y1, back = c) => { k.box(u - w / 2, u + w / 2, back - 0.05, back - 0.01, y0, y1, '#2c4f7c'); for (const t of [0, 0.5, 1]) k.box(u - w / 2 + w * t - 0.03, u - w / 2 + w * t + 0.03, back - 0.09, back - 0.05, y0, y1, WHITE); for (const y of [y0, (y0 + y1) / 2, y1]) k.box(u - w / 2, u + w / 2, back - 0.09, back - 0.05, y - 0.03, y + 0.03, WHITE); }; win(283, 1.15, 1.25, 2.45);
  k.box(b + 0.01, b + 0.05, 23.2, 24.1, 0.35, 2.4, '#3a5f86'); k.box(b + 0.01, b + 0.05, 24.6, 25.5, 1.2, 2.3, '#2c4f7c'); k.block('plaster', a - 0.3, b + 0.3, c - 0.3, d + 0.3, 3.1, 3.24, { col: '#efe8d4', sides: 'lrfbtu' }); k.roof(a - 0.1, b + 0.1, c - 0.1, d + 0.1, 3.24, 1.15, { hip: 1, ov: 0.35, col: TILE });
}

/** The sports hall: smooth cream wall, a recessed band of louvres high up, round columns to the very top and a flat roof that stands out far on all sides, an open porch at the south end. */
function hall(k) {
  const a = 247.3, b = 277.3, f = 22.4, g = 36, Y = 9.8, T = 11.05, L1 = 7.45, L2 = 9.35, n = 5, w = (b - a) / n;
  k.block('plaster', a, b, f, g, 0, L1, { col: WALL, sides: 'lrfb' }); k.block('plaster', a + 0.2, b - 0.2, f + 0.35, g - 0.35, L1, Y, { col: '#cbbd9c', sides: 'lrfb' }); k.wall(a, b, f, g, 0, T); k.block('stone', a - 0.12, b + 0.12, f - 0.12, g + 0.12, 0, 0.5, { col: '#a59f90', sides: 'lrfbt' });
  k.block('plaster', a - 0.05, b + 0.05, f - 0.14, f + 0.36, L1 - 0.12, L1 + 0.06, { col: '#c9bfa4', sides: 'lrftu' });
  // roof: deep slab with a dirty upper edge
  k.block('plaster', a - 2, b + 3.9, f - 1.85, g + 1.4, Y, T, { col: '#d3ccb9', sides: 'lrfbtu', topCol: '#8f8a7c' }); k.box(a - 2.03, b + 3.93, f - 1.88, g + 1.43, T - 0.3, T + 0.02, DIRT); k.near(() => { for (let i = 0; i < 40; i++) { const u = a - 1.8 + i * 0.9 + hash(i, 2) * 0.4, h = 0.12 + hash(i, 5) * 0.5; k.box(u, u + 0.12 + hash(i, 7) * 0.3, f - 1.87, f - 1.86, T - 0.3 - h, T - 0.3, '#aba491'); } });
  const col = (u, v, r = 0.29) => { k.lathe('plaster', u, v, 0, [[r + 0.1, 0], [r + 0.1, 0.5], [r, 0.52], [r, Y]], { col: '#e0d5b9', n: 12 }); k.wall(u - r, u + r, v - r, v + r, 0, Y); };
  for (let i = 0; i <= n; i++) { const u = a + w * i; col(u, f - 0.22); k.block('plaster', u - 0.16, u + 0.16, f - 1.75, f + 0.3, Y - 0.42, Y, { col: '#c4bca6', sides: 'lrfu' }); } for (const v of [f - 0.22, 26.9, 31.4, g]) { col(b + 2.5, v); k.block('plaster', b, b + 2.7, v - 0.15, v + 0.15, Y - 0.42, Y, { col: '#c4bca6', sides: 'lrfbu' }); }
  k.block('stone', b, b + 3.2, f - 0.4, g + 0.2, 0, 0.42, { col: '#b3ab9a', floor: 1 });
  // louvres: three to a bay between grey panels
  for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { const u = a + w * i + 0.45 + j * (w - 0.75) / 3; k.box(u, u + 1.42, f + 0.26, f + 0.33, L1 + 0.1, L2, '#3c3a35'); k.near(() => { for (let q = 0; q < 8; q++) k.box(u + 0.04, u + 1.38, f + 0.2, f + 0.26, L1 + 0.18 + q * 0.225, L1 + 0.27 + q * 0.225, '#6d6759'); }); k.box(u + 1.42, u + 1.42 + (w - 0.75) / 3 - 1.42, f + 0.28, f + 0.34, L1 + 0.1, L2, '#8f9391'); }
  // tall white windows in the lower wall, the side entrance under a small white gable
  const win = (u, ww = 2.1) => { const y0 = 2.35, y1 = 4.75; k.box(u - ww / 2 - 0.12, u + ww / 2 + 0.12, f - 0.07, f - 0.02, y0 - 0.12, y1 + 0.14, WHITE); for (let i = 0; i < 4; i++) { const x = u - ww / 2 + 0.05 + i * ww / 4; k.box(x, x + ww / 4 - 0.09, f - 0.1, f - 0.07, y0, y1 - 0.62, '#39566b'); k.box(x, x + ww / 4 - 0.09, f - 0.1, f - 0.07, y1 - 0.52, y1, '#5a7f96'); } };
  for (const u of [268.5, 262.2, 256.8, 251.2]) win(u, u === 251.2 ? 1.3 : 2.1);
  { const u = 264.3, e = f - 2.3, y = 5.55, m = k.m('plain'), N = k.dir(0, -1), S = [-1, 1]; for (const s of S) { m.quad(k.X(u + s * 2.5, e, y), k.X(u + s * 2.5, f, y), k.X(u, f, y + 1), k.X(u, e, y + 1), null, lin('#d8d4c8'), [0, 1, 0]); m.quad(k.X(u + s * 2.5, e, y - 0.12), k.X(u + s * 2.5, f, y - 0.12), k.X(u, f, y + 0.88), k.X(u, e, y + 0.88), null, lin('#a9a494'), [0, -1, 0]); m.quad(k.X(u + s * 2.5, e - 0.02, y - 0.14), k.X(u, e - 0.02, y + 0.86), k.X(u, e - 0.02, y + 1.06), k.X(u + s * 2.5, e - 0.02, y + 0.06), null, lin(WHITE), [N[0], 0, N[1]]); k.sweep('plain', [[u + s * 2.2, f, y - 0.9], [u + s * 2.2, e + 0.25, y - 0.1]], 0.08, 0.08, { col: WHITE }); } }
  for (const v of [24.6, 29.1, 33.6]) { k.box(b + 0.01, b + 0.06, v - 1.1, v + 1.1, 0.45, 3.1, WHITE); for (const s of [-0.95, 0.05]) k.box(b + 0.06, b + 0.09, v + s, v + s + 0.9, 0.55, 3, '#4a6a7c'); k.box(b - 0.18, b - 0.12, v - 1.5, v + 1.5, L1 + 0.1, L2, '#3c3a35'); }      // south wall behind the porch
  for (const [p, q, y0, y1] of [[a, b, 0.6, 3.4]]) for (let i = 0; i < 6; i++) { const u = p + (i + 0.5) * (q - p) / 6; k.box(u - 1, u + 1, g + 0.02, g + 0.06, y0 + (i === 2 ? 0 : 0.8), y1, i === 2 ? '#6a5a44' : '#4a6a7c'); }
}

/** Two flame trees at the corner of the wall, dark round trees and shrubs between wall and hall, the planter beside the first house. */
function green(k) {
  const T = (u, v, s, kind, foot) => { const w = k.p(u, v); k.ctx.trees.push(foot === undefined ? [w[0], w[1], s, 1, kind] : [w[0], w[1], s, 1, kind, foot]); };
  // in full bloom, as in the picture: red clusters lying on the wide flat crown
  const flame = (u, v, s) => { T(u, v, s, 'phuong'); k.near(() => { for (let i = 0; i < 150; i++) { const a = i * 2.39996, r = Math.sqrt((i + 0.6) / 150) * 3.5 * s, q = 0.06 + hash(i, u) * 0.11; k.blob('plain', u + Math.cos(a) * r, v + Math.sin(a) * r, (4.95 - (r / (3.5 * s)) ** 2 * 1.15 + hash(i, v) * 0.5) * s, [q * 1.6, q * 0.75, q * 1.4], { col: ['#d9482a', '#e0592f', '#c93a22', '#e56a35'][i % 4], n: 5, k: 2 }); } }); };
  flame(280.9, 20, 1.8); flame(286.4, 25.5, 1.3); for (const [u, s] of [[263, 0.62], [259.4, 0.7], [250.8, 0.78], [246.4, 0.7]]) T(u, 19.7, s, 'nhan'); for (const u of [274, 271.2, 266.6, 265.2, 255.6, 253.4, 248.6]) T(u, 19 + hash(u, 1) * 0.8, 0.9 + hash(u, 2) * 0.7, hash(u, 3) < 0.4 ? 'buihoa' : 'bui', 0.02);
  k.block('stone', 297.2, 301.4, 14.6, 16.6, 0, 0.55, { col: '#a89f8c', solid: 1 }); k.flat(297.35, 301.25, 14.75, 16.45, 0.56, '#5b4835'); T(298.2, 15.6, 1.5, 'bui', 0.5); T(300, 15.4, 1.7, 'buihoa', 0.5); T(297.9, 17.6, 0.62, 'cauvang', 0.02);
}
