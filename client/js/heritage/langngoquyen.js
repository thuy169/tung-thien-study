// Lăng và đền thờ Ngô Quyền (Đường Lâm). The tomb: a square terrace of laterite with a pierced stone parapet, broad steps between two slim pillars, and on it an
// open pavilion with a four-sided roof over the tomb. 70 m behind it the temple: four gate pillars, a tiled yard with two side halls, front hall and sanctuary.
// u: right, v: in; (0, 0) is the middle of the front of the temple's front hall. The tomb stands at (5.8, −68). Seen on photographs; outlines from the map.
import { C, ART, arch, artUV, circle } from './kit.js';
import { hash, lin } from '../townkit.js';
import { edging, gableBoards, saddle, slopeAt } from './dinhdongsang.js';

export const WORDS = [['ĐỀN VÀ LĂNG NGÔ QUYỀN', '#1c3f8c', '#ffffff', 'NGO QUYEN TEMPLE & IMPERIAL TOMB']];
const rect = (a, b, c, d) => [[a, c], [b, c], [b, d], [a, d]], SIDES = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const PALE = '#cbc7ba', GREY = '#b3aea0', OLD = '#d3cab2', TRIM = '#b5ac97', GILT = '#c9a24a';      // weathered stone, darker stone, old lime plaster, its mouldings, gilding

// ------------------------------------------------------------------ parts used more than once
/** Square turned body: prof = [[half width, height], …] – bases, cornices, capitals. */
const square = (K, mat, u, v, y, prof, col) => K.lathe(mat, u, v, y, prof.map(([a, h]) => [a * Math.SQRT2, h]), { col, n: 4, flat: true, turn: Math.PI / 4 });
/** Four phoenixes back to back: heads at the corners of the foot, tails rising and closing like a bud. s = height. */
function bud(K, u, v, y, s, col) {
  K.lathe('plaster', u, v, y, [[0.17, 0], [0.27, 0.1], [0.29, 0.28], [0.23, 0.52], [0.13, 0.74], [0.05, 0.92], [0, 0.98]].map(([r, h]) => [r * s, h * s]), { col, n: 10 });
  for (let i = 0; i < 4; i++) {
    const a = Math.PI / 4 + i * Math.PI / 2, d = [Math.cos(a), Math.sin(a)], at = (r, h) => [u + d[0] * r * s, v + d[1] * r * s, y + h * s];
    K.sweep('plaster', [[0.2, 0.02], [0.31, 0.14], [0.34, 0.34], [0.27, 0.58], [0.16, 0.78], [0.12, 0.94], [0.17, 1.06]].map(q => at(...q)), 0.17 * s, 0.07 * s, { col, size: (t) => 1.1 - 0.6 * t });
    K.curl('plaster', at(0.24, 0.1), d, 0.42 * s, -25, 175, 0.1 * s, 0.13 * s, { col, n: 6, tip: 0.35 });
  }
}
/** Slim free-standing pillar: moulded foot, shaft with raised edges round a sunk field, lantern box with arched openings, cornices, bud. H without the bud. */
function column(K, u, v, H, w, { y0 = 0, box = 0.62, top = 1, core = false } = {}) {
  const h = w / 2, b = h * 1.02, L = H - box - 0.4;
  square(K, 'plaster', u, v, y0, [[h * 1.42, 0], [h * 1.42, 0.24], [h * 1.3, 0.3], [h * 1.3, 0.42], [h * 1.12, 0.52], [h - 0.045, 0.54], [h - 0.045, L], [h * 1.12, L], [h * 1.36, L + 0.1], [h * 1.36, L + 0.16], [h * 1.05, L + 0.2]], OLD);
  for (const [n, e] of SIDES) {      // raised edges, the four sides of the lantern
    const s = [-e, n], P = (t, q) => [u + n * q + s[0] * t, v + e * q + s[1] * t], strip = (a, c, y, z) => K.panel('plaster', P(a, h), P(c, h), [n, e], rect(0, c - a, y, z), { t: 0.045, col: OLD, both: false });
    strip(-h, -h * 0.72, y0 + 0.5, y0 + L); strip(h * 0.72, h, y0 + 0.5, y0 + L); strip(-h * 0.72, h * 0.72, y0 + 0.5, y0 + 0.68); strip(-h * 0.72, h * 0.72, y0 + L - 0.16, y0 + L);
    K.panel('plaster', P(-b, b), P(b, b), [n, e], rect(0, 2 * b, y0 + L + 0.2, y0 + L + 0.2 + box), { t: 0.07, col: OLD, holes: [arch(b * 0.38, b * 1.62, y0 + L + 0.3, y0 + L + 0.1 + box * 0.72, 'low', 6)] });
  }
  if (core) K.block('plaster', u - b * 0.72, u + b * 0.72, v - b * 0.72, v + b * 0.72, y0 + L + 0.2, y0 + L + 0.2 + box, { col: C.limeDark, sides: 'lrfb' });
  square(K, 'plaster', u, v, y0 + L + 0.2 + box, [[h * 1.02, 0], [h * 1.2, 0.05], [h * 1.45, 0.1], [h * 1.45, 0.16], [h * 1.1, 0.2], [0, 0.2]], TRIM); bud(K, u, v, y0 + H - 0.01, top, TRIM); K.wall(u - h * 1.2, u + h * 1.2, v - h * 1.2, v + h * 1.2, y0, y0 + H);
}
/** Spiral in relief on an upright face: middle [u, v, y], radius r, s = direction along the face. */
const spiral = (K, [u, v, y], r, s, col, turns = 1.6, dir = 1) => K.sweep('stone', Array.from({ length: 15 }, (_, i) => { const a = i / 14 * turns * 2 * Math.PI, q = r * (1 - i / 16); return [u + s[0] * Math.cos(a) * q * dir, v + s[1] * Math.cos(a) * q * dir, y + Math.sin(a) * q]; }), 0.05, r * 0.22, { col, caps: false });
/** Clipped shrub: the crown of a small tree standing on the ground. */
const shrub = (K, u, v, s) => { K.tree(u, v, s, 'sau', -2.85 * s); K.wall(u - s, u + s, v - s, v + s, 0, 1.2); };
/** Cordyline: a thin stem with a tuft of long dark red leaves. */
function cordyline(K, u, v, y, s) {
  const m = K.m('plain'); K.lathe('plain', u, v, y, [[0.035 * s, 0], [0.03 * s, 0.75 * s]], { col: '#5a4a38', n: 5 });
  for (let i = 0; i < 16; i++) {
    const a = i * 2.4, up = 0.25 + 0.75 * (i / 16), d = [Math.cos(a), Math.sin(a)], y0 = y + (0.45 + i * 0.02) * s, L = (0.42 + 0.1 * hash(i, 3)) * s, w = 0.05 * s, c = lin(['#5e2430', '#4b2a2c', '#6d2c34', '#3f3b28'][i % 4]);
    const p = (t, k) => K.X(u + d[0] * L * t - d[1] * w * k, v + d[1] * L * t + d[0] * w * k, y0 + (up * t * 1.5 - t * t * 0.9) * s * 0.6), A = [p(0, -0.5), p(0, 0.5), p(0.5, 1), p(0.5, -1), p(1, 0)];
    for (const f of [1, -1]) { m.quad(A[0], A[1], A[2], A[3], null, c, [0, f, 0]); m.tri(A[3], A[2], A[4], [0, 0], [1, 0], [0, 1], c, [0, f, 0]); }
  }
}
/** Table of carved stone looking to −v: top slab, waist, apron, short feet, scrolls on the front. */
function stoneTable(K, u, v, y, w, d, h) {
  const a = w / 2, b = d / 2, o = { col: PALE, sides: 'lrfbtu' };
  K.block('stone', u - a, u + a, v - b, v + b, y + h - 0.12, y + h, o); K.block('stone', u - a + 0.1, u + a - 0.1, v - b + 0.1, v + b - 0.1, y + h - 0.22, y + h - 0.12, { col: GREY }); K.block('stone', u - a + 0.05, u + a - 0.05, v - b + 0.05, v + b - 0.05, y + 0.2, y + h - 0.22, o);
  for (const s of [-1, 1]) for (const t of [-1, 1]) K.block('stone', u + s * (a - 0.02), u + s * (a - 0.3), v + t * (b - 0.02), v + t * (b - 0.3), y, y + 0.22, { col: PALE }); K.wall(u - a, u + a, v - b, v + b, y, y + h);
  K.near(() => { const f = v - b + 0.03, m = y + h / 2; for (const s of [-1, 1]) { spiral(K, [u + s * a * 0.62, f, m], 0.13, [1, 0], GREY, 1.6, s); spiral(K, [u + s * a * 0.28, f, m], 0.1, [1, 0], GREY, 1.4, -s); } K.lathe('stone', u, f + 0.02, m - 0.1, [[0, 0], [0.09, 0.03], [0.1, 0.12], [0, 0.22]], { col: GREY, n: 8 }); });
}
/** Bowl with incense sticks, and a vase of flowers. */
function bowl(K, u, v, y, s, col) {
  K.lathe('stone', u, v, y, [[0.12, 0], [0.12, 0.03], [0.2, 0.13], [0.18, 0.24], [0.21, 0.27], [0.17, 0.27], [0.15, 0.22], [0, 0.22]].map(([r, h]) => [r * s, h * s]), { col, n: 12 });
  for (let i = 0; i < 7; i++) { const a = i * 0.9, r = 0.03 + 0.05 * hash(i, 5), p = (k, h) => [u + Math.cos(a) * r * k, v + Math.sin(a) * r * k, y + h * s]; K.sweep('plain', [p(1, 0.2), p(1.6, 0.52)], 0.008, 0.008, { col: '#8f3324', caps: false }); }
}
function vase(K, u, v, y, s, col) {
  K.lathe('plain', u, v, y, [[0.06, 0], [0.11, 0.12], [0.1, 0.2], [0.045, 0.3], [0.07, 0.36]].map(([r, h]) => [r * s, h * s]), { col: '#dfe4e6', n: 9 });
  for (let i = 0; i < 6; i++) { const a = i * 1.05, p = [u + Math.cos(a) * 0.1 * s, v + Math.sin(a) * 0.1 * s, y + (0.5 + 0.09 * (i % 3)) * s]; K.blob('plain', ...p, [0.055 * s, 0.05 * s, 0.055 * s], { col, n: 6, k: 4 }); K.sweep('plain', [[u, v, y + 0.34 * s], p], 0.012, 0.012, { col: '#4f6b35', caps: false }); }
}

// ------------------------------------------------------------------ the tomb
function tomb(K) {
  const U = 5.8, V = -68, a0 = -0.5, a1 = 12.1, b0 = -73.5, b1 = -62.5, Y = 1;
  // ---- terrace: laterite blocks on a footing, stone edge, square tiles
  K.prism('laterite', rect(a0 - 0.12, a1 + 0.12, b0 - 0.12, b1 + 0.12), 0, 0.2, { col: [1.15, 1.05, 0.95] }); K.prism('laterite', rect(a0, a1, b0, b1), 0.2, Y - 0.1, { col: [1.3, 1.12, 1], topMat: 'plain' });
  K.block('stone', a0 - 0.06, a1 + 0.06, b0 - 0.06, b1 + 0.06, Y - 0.1, Y, { col: GREY, topMat: 'terra', topCol: [0.72, 0.68, 0.66] }); K.floor(rect(a0, a1, b0, b1), Y); K.wall(a0, a1, b0, b1, -0.2, Y - 0.35);

  // ---- six broad steps between sloping cheeks that end in a scroll
  K.stairs(U - 2.75, U + 2.75, b0, Y, { col: PALE, cheek: 0 }); K.block('stone', U - 2.75, U + 2.75, b0 - 0.05, b0, Y - 0.2, Y - 0.1, { col: PALE, sides: 'f' });
  for (const s of [-1, 1]) {
    const u = U + s * 2.9, f = b0 - 1.72; K.panel('stone', [u + 0.15, f], [u + 0.15, b0], [1, 0], [[0, 0], [1.72, 0], [1.72, Y + 0.2], [1.5, Y + 0.2], [0.12, 0.42], [0, 0.42]], { t: 0.3, col: PALE });
    K.panel('stone', [u + 0.18, f - 0.3], [u + 0.18, f + 0.4], [1, 0], circle(0.32, 0.33, 0.33, 14), { t: 0.36, col: PALE }); K.wall(u - 0.17, u + 0.17, f - 0.28, b0, -0.2, Y + 0.3);
    K.near(() => { for (const e of [-1, 1]) spiral(K, [u + e * 0.18, f + 0.02, 0.33], 0.26, [0, 1], GREY, 1.8, -1); });
  }

  // ---- two tall slim pillars at the head of the steps
  for (const s of [-1, 1]) column(K, U + s * 3.14, b0 + 0.42, 3.62, 0.5, { y0: Y, box: 0.5, top: 0.95 });

  // ---- parapet: posts with caps, panels pierced by a field of interlaced work
  const [x0, x1, y1, z0, z1] = [a0 + 0.12, a1 - 0.12, Y + 0.72, b0 + 0.14, b1 - 0.14], vents = artUV(ART.vents), half = [vents[0], vents[1], vents[2], (vents[1] + vents[3]) / 2];
  const post = (P, s) => square(P, 'stone', s, 0, Y, [[0.13, 0], [0.13, 0.1], [0.11, 0.12], [0.11, 0.84], [0.15, 0.88], [0.15, 0.93], [0, 1.03]], PALE);
  for (const [A, B, n, last] of [[[U - 3.45, z0], [x0, z0], 2], [[x0, z0], [x0, z1], 6], [[x0, z1], [x1, z1], 7], [[x1, z1], [x1, z0], 6, 1], [[U + 3.45, z0], [x1, z0], 2]]) {
    const L = Math.hypot(B[0] - A[0], B[1] - A[1]), P = K.sub(...A, (B[0] - A[0]) / L, (B[1] - A[1]) / L), w = L / n, e = 0.24; P.wall(0, L, -0.08, 0.08, Y - 0.2, Y + 1.1);
    for (let i = 0; i < n; i++) {
      const s = i * w; P.panel('stone', [s, -0.05], [s + w, -0.05], [0, -1], rect(0, w, Y, y1 - 0.06), { t: 0.1, col: PALE, holes: [rect(e, w - e, Y + 0.18, y1 - 0.2)] });
      for (const k of [0, 1]) P.sheet(P.m('art'), [s + e + (w - 2 * e) * k / 2, 0], [s + e + (w - 2 * e) * (k + 1) / 2, 0], Y + 0.17, y1 - 0.19, [0, -1], half, [1.05, 1.25, 1.62]);
      P.block('stone', s, s + w, -0.1, 0.1, y1 - 0.06, y1 + 0.04, { col: PALE, sides: 'fbtu' }); if (i || n > 2) post(P, s);
    }
    if (last) post(P, L);
  }

  // ---- pavilion: stepped base, four stout pillars leaning in a little, beams, hollow roof with sharp corners, a gourd on top
  square(K, 'plaster', U, V, Y, [[2.06, 0], [2.06, 0.1], [2, 0.14], [2, 0.46], [2.05, 0.5], [2.05, 0.55], [1.84, 0.57], [1.8, 0.62], [1.8, 0.88], [1.86, 0.93], [1.86, 1]], GREY); K.ground('terra', rect(U - 1.86, U + 1.86, V - 1.86, V + 1.86), Y + 1, [0.8, 0.76, 0.74]);
  for (const [r, y] of [[2, 0.55], [1.8, 1]]) { K.floor(rect(U - r, U + r, V - r, V + r), Y + y); K.wall(U - r, U + r, V - r, V + r, Y, Y + y - 0.35); }
  const B = Y + 1, T = B + 2, foot = [[1.47, 0.33, B], [1.47, 0.33, B + 0.16], [1.468, 0.29, B + 0.2], [1.4, 0.255, T - 0.3], [1.4, 0.3, T - 0.24], [1.4, 0.3, T - 0.18], [1.4, 0.35, T - 0.1], [1.4, 0.35, T]];      // middle, half width, height
  const lobes = [[0.31, 0.1, 0.11], [0.19, 0.25, 0.11], [0.07, 0.41, 0.12]], cloud = [[0, B], [0.36, B], ...lobes.flatMap(([a, y, r]) => [-0.7, 0, 0.7, 1.35].map(q => [a + Math.cos(q) * r, B + y + Math.sin(q) * r])), [0, B + 0.6]];      // three rolls, one above the other
  for (const s of [-1, 1]) for (const t of [-1, 1]) {
    const m = K.m('plaster'), c = lin(OLD), body = foot.map(([o, w, y]) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([p, q]) => K.X(U + s * o + p * w, V + t * o + q * w, y)));
    for (let j = 0; j < body.length - 1; j++) for (let i = 0; i < 4; i++) { const k = (i + 1) % 4, N = K.dir(...SIDES[i]); m.quad(body[j][i], body[j][k], body[j + 1][k], body[j + 1][i], [i * 0.15, foot[j][2] / 4, i * 0.15 + 0.14, foot[j + 1][2] / 4], c, [N[0], 0, N[1]]); }
    K.wall(U + s * 1.72, U + s * 1.14, V + t * 1.72, V + t * 1.14, B - 0.2, T);
    K.near(() => { for (const [e, g] of [[-s, 0], [0, -t]]) {      // clouds at the inner feet
      const A = e ? [U + s * 1.15, V + t * 1.46 - 0.09] : [U + s * 1.46 + 0.09, V + t * 1.15]; K.panel('plaster', A, [A[0] + e * 0.36, A[1] + g * 0.36], e ? [0, -1] : [1, 0], cloud, { t: 0.18, col: OLD });
      for (const k of [0, 0.18]) for (const [a, y, r] of lobes) spiral(K, [A[0] + e * a - (e ? 0 : k), A[1] + g * a + (e ? k : 0), B + y], r * 0.8, [e, g], TRIM, 1.3);
    } });
  }
  for (const [n, e] of SIDES) { const M = K.sub(U + n * 1.4, V + e * 1.4, -e, n); M.block('plaster', -1.62, 1.62, -0.2, 0.2, T - 0.02, T + 0.2, { col: OLD, sides: 'lrfbtu' }); M.block('plaster', -1.3, 1.3, -0.14, 0.14, T - 0.26, T - 0.02, { col: OLD, sides: 'fbu' }); }
  K.roof4(U - 2.3, U + 2.3, V - 2.3, V + 2.3, T + 0.08, 1.62, { type: 'hip', ridge: 0.7, lift: 0.62, out: 0.26, curve: 1.36, col: C.tileDark, ridgeCol: C.limeDark, rw: 0.17, rh: 0.2, ends: 0, curls: 0.55, sag: 0, seg: 16 }); K.floor(rect(U - 1.8, U + 1.8, V - 1.8, V + 1.8), T + 0.7);
  K.lathe('plaster', U, V, T + 1.78, [[0.2, 0], [0.22, 0.05], [0.12, 0.09], [0.19, 0.2], [0.17, 0.32], [0.08, 0.4], [0.11, 0.48], [0.07, 0.58], [0, 0.72]], { col: TRIM, n: 10 });

  // ---- inside: the tomb, a stone chest; at its head the upright tablet with a dragon among clouds
  const tomb = '#aaa598', deep = '#7f7b70', one = (a, b, c, d, y, z, col) => K.block('plaster', U + a, U + b, V + c, V + d, B + y, B + z, { col, sides: 'lrfbtu' });
  one(-0.72, 0.72, -0.8, 1.05, 0, 0.12, tomb); one(-0.64, 0.64, -0.72, 0.76, 0.12, 0.2, tomb); one(-0.58, 0.58, -0.66, 0.7, 0.2, 0.44, '#9c978a'); one(-0.64, 0.64, -0.72, 0.76, 0.44, 0.54, tomb); one(-0.6, 0.6, -0.68, 0.72, 0.54, 0.6, tomb); K.wall(U - 0.72, U + 0.72, V - 0.8, V + 1.05, B, B + 1.5);
  const wavy = [[0, 0.1], [1.5, 0.1], [1.5, 0.95], [1.47, 1.07], [1.38, 1.14], [1.27, 1.16], [1.22, 1.27], [1.12, 1.34], [0.97, 1.36], [0.88, 1.47], [0.75, 1.53], [0.62, 1.47], [0.53, 1.36], [0.38, 1.34], [0.28, 1.27], [0.23, 1.16], [0.12, 1.14], [0.03, 1.07], [0, 0.95]], tab = (k, lift) => wavy.map(([s, y]) => [0.75 + (s - 0.75) * k, B + lift + 0.8 + (y - 0.8) * k]);
  K.panel('plaster', [U - 0.75, V + 0.84], [U + 0.75, V + 0.84], [0, -1], tab(1, 0), { t: 0.19, col: tomb, holes: [tab(0.9, 0).reverse()] }); K.panel('plaster', [U - 0.75, V + 0.875], [U + 0.75, V + 0.875], [0, -1], tab(0.95, 0), { t: 0.12, col: '#a09b8e', rim: false });
  K.near(() => {
    const f = V + 0.875, wave = (t) => [U - 0.55 + t * 0.94, f, B + 0.93 + Math.sin(t * 11) * 0.12 * (1 - t * 0.35)], [hu, , hy] = wave(1); K.sweep('stone', Array.from({ length: 30 }, (_, i) => wave(i / 29)), 0.09, 0.1, { col: deep, size: (t) => 0.35 + 0.75 * Math.sin(Math.min(1, t * 1.1 + 0.05) * 2.7) });
    K.blob('stone', hu + 0.05, f, hy + 0.02, [0.1, 0.085, 0.06], { col: deep, n: 8, k: 6 }); K.blob('stone', hu + 0.15, f, hy, [0.06, 0.04, 0.045], { col: deep, n: 7, k: 5 }); for (const [a, y] of [[-0.1, 0.17], [-0.15, 0.1], [-0.02, 0.2]]) K.sweep('stone', [[hu, f, hy + 0.03], [hu + a * 0.6, f, hy + y * 0.75], [hu + a, f, hy + y]], 0.05, 0.03, { col: deep, size: (t) => 1 - 0.7 * t });
    for (const t of [0.2, 0.47, 0.74]) { const [a, , y] = wave(t); for (const d of [-0.05, 0, 0.05]) K.sweep('stone', [[a, f, y], [a + d * 0.6, f, y - 0.09], [a + d * 1.6, f, y - 0.15]], 0.05, 0.022, { col: deep }); }
    for (const [s, y, r, d] of [[-0.52, 1.14, 0.065, 1], [-0.26, 1.26, 0.08, -1], [0, 1.37, 0.085, 1], [0.27, 1.26, 0.08, 1], [0.52, 1.14, 0.065, -1]]) spiral(K, [U + s, f, B + y], r, [1, 0], deep, 1.6, d);
    bowl(K, U, V - 0.42, B + 0.6, 0.8, C.stoneDark); vase(K, U - 0.42, V - 0.36, B + 0.6, 0.75, '#e0a83a'); vase(K, U + 0.42, V - 0.36, B + 0.6, 0.75, '#e0a83a');
    // ---- on the altar table bowl and vases; pots with plants beside it; dark-leaved cordylines at the feet of the pillars
    const t = V - 3.35; bowl(K, U, t, Y + 0.9, 1.1, '#8f9ba0'); for (const s of [-1, 1]) { vase(K, U + s * 0.62, t, Y + 0.9, 1, s < 0 ? '#d86a8a' : '#e0a83a'); K.pot(U + s * 1.45, t, Y, 0.62, { plant: 'sau', size: 0.17 }); }
    for (const s of [-1, 1]) for (const [u, v, z] of [[3.55, 0.55, 1.5], [4.05, 0.6, 1.15], [3.75, 0.95, 0.9]]) cordyline(K, U + s * u, b0 - v, 0, z);
  });
  stoneTable(K, U, V - 3.35, Y, 1.8, 0.8, 0.9);

  // ---- paths of old bricks: from the fields to the steps, round the terrace, up to the temple
  const old = [0.6, 0.6, 0.6]; K.ground('lane', rect(U - 1.5, U + 1.5, -96, -77.6), 0.034, old); K.ground('lane', rect(-2.6, 14.2, -77.6, -60.4), 0.034, old, [rect(a0 + 0.3, a1 - 0.3, b0 + 0.3, b1 - 0.3)]);
  const way = [[4, -60.4], [3.4, -52], [2.2, -44], [0.9, -36], [0, -29], [0, -23.4]]; K.ground('lane', [...way.map(([u, v]) => [u - 1.25, v]), ...way.map(([u, v]) => [u + 1.25, v]).reverse()], 0.034, old);
  for (const [u, v, s] of [[-4, -75.6, 0.28], [-3.8, -70.5, 0.24], [-3.9, -64.6, 0.27], [15.6, -75.4, 0.27], [15.4, -69.2, 0.25], [15.7, -63.8, 0.28], [1, -58.8, 0.25], [7, -58.9, 0.26]]) shrub(K, u, v, s);
  K.info(U - 4.3, -76.4, 1.2, 'Đọc về lăng Ngô Quyền', 'Lăng và đền thờ Ngô Quyền', 'langngoquyen');
}

// ------------------------------------------------------------------ the temple
/** Stone lantern, 1.7 m. */
function lantern(K, u, v, y) {
  square(K, 'stone', u, v, y, [[0.27, 0], [0.27, 0.12], [0.2, 0.18], [0.1, 0.26], [0.09, 0.8], [0.12, 0.86], [0.22, 0.94], [0.22, 1], [0, 1]], PALE); for (const s of [-1, 1]) for (const t of [-1, 1]) K.block('stone', u + s * 0.17, u + s * 0.11, v + t * 0.17, v + t * 0.11, y + 1, y + 1.32, { col: PALE }); K.block('stone', u - 0.07, u + 0.07, v - 0.07, v + 0.07, y + 1, y + 1.32, { col: C.stoneDark });
  square(K, 'stone', u, v, y + 1.32, [[0.1, 0], [0.31, 0], [0.31, 0.05], [0.18, 0.13], [0.08, 0.22]], GREY); K.lathe('stone', u, v, y + 1.52, [[0.05, 0], [0.09, 0.07], [0.05, 0.13], [0, 0.2]], { col: GREY, n: 8 }); K.wall(u - 0.22, u + 0.22, v - 0.22, v + 0.22, y, y + 1.6);
}
function temple(K) {
  const G = 0.15, wood = C.limDark, ochre = '#dab06a', edge = '#c39a5a';
  // ---- gate of four pillars, low walls to the side halls, one step up into the tiled yard
  for (const s of [-1, 1]) { column(K, s * 3.2, -24, 5, 0.66, { box: 0.86, top: 1.15, core: true }); column(K, s * 7.5, -24, 4.1, 0.58, { box: 0.74, top: 0.98, core: true }); K.fence([[s * 7.9, -24], [s * 13.5, -24], [s * 13.5, -19.4]], 1.05, { mat: 'plaster', col: OLD, cap: 'slab', t: 0.28 }); }
  K.prism('stone', rect(-13.7, 13.7, -23.4, 0.5), 0, G, { col: GREY, topMat: 'terra', topCol: [0.68, 0.66, 0.66], floor: 1 }); K.ground('stone', rect(-4, 4, -24.6, -23.4), 0.038, C.stoneDark);

  // ---- side halls (tả mạc, hữu mạc): three bays, open to the yard
  for (const s of [-1, 1]) {
    const T = K.turn(s * 11.5, -13.5, s < 0 ? 1 : 3), a = 5.15, b = 1.35; T.hall({ u0: -a, u1: a, v0: -b, v1: b, y0: G, base: 0.25, lip: 0.4, H: 2.35, bays: 3, rows: [0, 1], r: 0.13, wood, front: 'open', back: 'plaster', left: 'plaster', right: 'plaster', wallCol: OLD, altar: false, steps: [], roof: { type: 'gable', over: 0.75, overU: 0.03, h: 1.45, col: C.tileOld, ridgeCol: C.limeDark, ends: 0, rh: 0.26, seg: 14 } });
    edging(T, [-a, b], [a, b], [0, 1], G + 0.25, G + 2.55, TRIM); for (const e of [-1, 1]) edging(T, [e * (a + 0.14), -b], [e * (a + 0.14), b], [e, 0], G + 0.25, G + 2.55, TRIM);
  }

  // ---- front hall: long low roof; dark panel doors in the middle, ochre walls with a white lattice window at both ends
  const H = K.hall({ u0: -7.8, u1: 7.8, v0: 1.2, v1: 7.2, base: 0.5, lip: 0.75, H: 2.75, bays: [3, 3.1, 3.5, 3.1, 3], r: 0.16, wood, front: [null, 'doors', 'open', 'doors', null], back: ['plaster', 'plaster', 'open', 'plaster', 'plaster'], left: 'plaster', right: 'plaster', wallCol: ochre, altar: false, steps: [], roof: { over: 1.2, h: 2.3, ridge: 13.2, lift: 0.5, out: 0.2, sag: 0.2, col: C.tileOld, ridgeCol: C.limeDark, rw: 0.28, rh: 0.38, ends: 0.95, curls: 0.75 } });
  const Y = H.Y, [, e1, u0, u1, e2] = H.us; gableBoards(K, H.roof, 0, 13.2, 0, 8.4); K.stairs(e1 + 0.1, e2 - 0.1, 0.45, Y, { y0: G, col: PALE });
  for (const [a, b] of [[-7.8, e1], [e2, 7.8]]) {
    const w = b - a, m = w / 2, k = 0.62, y = Y + 1.05; K.panel('plaster', [a, 1.2], [b, 1.2], [0, -1], rect(0, w, Y - 0.02, H.top), { col: ochre, back: C.lime, t: 0.26, holes: [rect(m - k, m + k, y, y + 2 * k)] }); K.wall(a, b, 1.2, 1.46, Y, H.top); edging(K, [a, 1.2], [b, 1.2], [0, -1], Y, H.top, edge);
    K.art(ART.lattice, [a + m - k, 1.3], [a + m + k, 1.3], y, y + 2 * k, [0, -1], { col: [5, 10, 19], both: true });
    for (const [p, q, r, t] of [[-k - 0.1, k + 0.1, -0.1, 0], [-k - 0.1, k + 0.1, 2 * k, 2 * k + 0.1], [-k - 0.1, -k, 0, 2 * k], [k, k + 0.1, 0, 2 * k]]) K.block('plaster', a + m + p, a + m + q, 1.14, 1.24, y + r, y + t, { col: '#ece8dc', sides: 'lrfbtu' });
  }
  edging(K, [-7.8, 7.2], [u0, 7.2], [0, 1], Y, H.top, edge); edging(K, [u1, 7.2], [7.8, 7.2], [0, 1], Y, H.top, edge); for (const s of [-1, 1]) edging(K, [s * 7.8, 1.2], [s * 7.8, 7.2], [s, 0], Y, H.top, edge);
  K.near(() => { for (const s of [-1, 1]) {      // the leaves of the middle door stand open
    const u = s < 0 ? u0 + 0.22 : u1 - 0.22; K.block('wood', u - 0.03, u + 0.03, 1.3, 2.25, Y + 0.1, Y + 2.2, { col: wood, solid: 1, sides: 'lrfbtu' });
    for (const v of [1.34, 1.81]) for (const [a, b] of [[0.2, 0.95], [1.05, 2.1]]) K.block('wood', u - s * 0.05, u - s * 0.025, v, v + 0.4, Y + a, Y + b, { col: C.lim, sides: 'lrfbtu' });
  } });

  // ---- sanctuary (hậu cung): long narrow room behind the middle bay, its roof runs into the back slope of the front hall
  K.prism('brick', rect(-2.75, 2.85, 7.96, 20.3), 0, Y, { topMat: 'terra', floor: 1 }); K.wall(-2.75, 2.85, 7.96, 20.3, -0.2, Y - 0.35);
  for (const s of [-1, 1]) { const u = 0.05 + s * 2.4; K.panel('plaster', [u, 7.2], [u, 19.9], [s, 0], [[0, Y], [12.7, Y], [12.7, 2.8], [1.25, 2.8], [1.2, 2.7], [0, 3.25]], { t: 0.26, col: ochre, back: C.lime }); K.wall(u, u - s * 0.26, 7.2, 19.9, Y, 3); edging(K, [u, 8], [u, 19.9], [s, 0], Y, 2.76, edge); }
  saddle(K, -2.9, 3, 2.75, 1.85, slopeAt(H.roof, 8.4, -4.2), () => 20.2, { col: C.tileOld, ridgeCol: C.limeDark }); K.floor(rect(-2.3, 2.4, 7.2, 19.9), 3.7);
  const E = K.turn(0.05, 20.15, 1); E.gableWall(0, -2.4, 2.4, Y - 0.02, 2.75, 1.85, 1, { mat: 'plaster', col: ochre, back: C.lime, t: 0.28, up: 0.22, step: 0.5, cap: C.limeDark }); edging(E, [0, -2.4], [0, 2.4], [1, 0], Y, 2.76, edge);
  K.block('wood', -2.1, 2.2, 8.2, 8.5, 2.46, 2.66, { col: wood, sides: 'fbu' }); sanctuary(K, Y, u0, u1);

  // ---- yard: altar table under a square umbrella with a burner before it, lanterns, planters with bonsai
  K.near(() => {
    stoneTable(K, 0, -4.2, G, 1.6, 0.75, 0.9); K.burner(0, -5.3, G, 0.85, GREY); bowl(K, 0, -4.2, G + 0.9, 0.9, '#8f9ba0'); for (const s of [-1, 1]) vase(K, s * 0.55, -4.2, G + 0.9, 0.9, '#d86a8a');
    const top = G + 2.75, v0 = -4.35; K.lathe('plain', 0, -3.55, G, [[0.3, 0], [0.3, 0.08], [0.03, 0.09], [0.03, 2.75]], { col: '#8b8f90', n: 8 }); K.sweep('plain', [[0, -3.55, top - 0.03], [0, v0, top + 0.08]], 0.05, 0.05, { col: '#8b8f90' }); K.wall(-0.15, 0.15, -3.7, -3.4, G, 2.8);
    square(K, 'plain', 0, v0, top, [[1.25, -0.42], [1.25, -0.24], [0.04, 0.16]], '#a8a08c'); square(K, 'plain', 0, v0, top, [[0.04, 0.12], [1.24, -0.26], [1.24, -0.42]], '#7d7766'); for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) K.sweep('plain', [[0, v0, top + 0.08], [x * 1.2, v0 + z * 1.2, top - 0.3]], 0.03, 0.03, { col: '#6d6f70', caps: false });
    for (const s of [-1, 1]) {
      lantern(K, s * 2.7, -4.6, G);
      for (const [c, v] of [[8.7, -3], [7.7, -9.4]]) { const u = s * c; K.block('stone', u - 0.45, u + 0.45, v - 0.3, v + 0.3, G + 0.1, G + 0.4, { col: PALE, topMat: 'plain', topCol: C.earth, sides: 'lrfbtu' }); for (const e of [-0.33, 0.33]) K.block('stone', u + e - 0.08, u + e + 0.08, v - 0.25, v + 0.25, G, G + 0.12, { col: GREY }); K.wall(u - 0.45, u + 0.45, v - 0.3, v + 0.3, G, 1.2); K.tree(u, v, 0.105, 'da', G + 0.38); }
    }
  });
  // two crooked frangipanis in stone rings, pomelo bushes
  for (const [u, v] of [[-5.6, -14.6], [5.4, -15.2]]) { K.tree(u, v, 0.5, 'phuong'); K.prism('stone', circle(u, v, 0.75, 10), G, G + 0.22, { col: GREY, topMat: 'plain', topCol: C.earth }); K.wall(u - 0.55, u + 0.55, v - 0.55, v + 0.55, G, 1); }
  for (const [u, v] of [[-8, -21], [8.1, -20.8]]) K.tree(u, v, 0.36, 'sau');
}
/** Red and gilt furniture of the sanctuary: carved panels over the entrance, offering table, throne of the king. */
function sanctuary(K, Y, u0, u1) {
  K.near(() => {
    const c = 0.05, a = u0 + 0.2, b = u1 - 0.2; K.art(ART.dragon, [a, 7.06], [b, 7.06], 2.72, 3.2, [0, -1], { count: 5, both: true }); for (const s of [a, b - 0.26]) K.art(ART.altar, [s, 7.06], [s + 0.26, 7.06], 1.7, 2.72, [0, -1], { both: true });
    K.block('plain', c - 1.05, c + 1.05, 13, 13.8, Y, Y + 1.05, { col: '#6f1c13', solid: 1 }); K.art(ART.altar, [c - 1.05, 12.985], [c + 1.05, 12.985], Y, Y + 1.05, [0, -1], { count: 2 }); K.block('plain', c - 1.13, c + 1.13, 12.93, 13.87, Y + 1.05, Y + 1.11, { col: '#a8742c', sides: 'lrfbtu' });
    bowl(K, c, 13.35, Y + 1.11, 1.2, GILT); for (const s of [-1, 1]) { vase(K, c + s * 0.86, 13.4, Y + 1.11, 1.1, s < 0 ? '#d86a8a' : '#e0a83a'); K.lathe('plain', c + s * 0.5, 13.35, Y + 1.11, [[0.08, 0], [0.03, 0.05], [0.03, 0.22], [0.07, 0.25], [0.025, 0.25], [0.025, 0.42], [0, 0.45]], { col: '#c79a45', n: 8 }); }
    K.block('plain', c - 1.25, c + 1.25, 16.3, 18.9, Y, Y + 0.75, { col: '#6f1c13', topCol: '#8f2a1b', solid: 1 }); K.art(ART.altar, [c - 1.25, 16.28], [c + 1.25, 16.28], Y, Y + 0.75, [0, -1], { count: 2 });
    for (const s of [-1, 1]) { K.post(c + s * 1.75, 15.6, Y, 3.5, 0.15, { col: C.lacquer }); K.art(ART.dragon, [c + s * 2.12, 9.4], [c + s * 2.12, 12.2], 1.3, 2.3, [-s, 0], { count: 3 }); } K.art(ART.dragon, [c - 1.6, 15.6], [c + 1.6, 15.6], 2.7, 3.15, [0, -1], { count: 6, both: true });
    // the throne: seat on curved feet, cushion with a dragon, arms, high back
    const y = Y + 0.75, v = 17.9; for (const s of [-1, 1]) for (const t of [-1, 1]) K.lathe('plain', c + s * 0.42, v + t * 0.3, y, [[0.09, 0], [0.06, 0.12], [0.08, 0.34]], { col: GILT, n: 6 }); K.box(c - 0.55, c + 0.55, v - 0.42, v + 0.42, y + 0.34, y + 0.5, GILT); K.art(ART.dragon, [c - 0.5, v - 0.435], [c + 0.5, v - 0.435], y + 0.35, y + 0.49, [0, -1], { count: 5 }); K.box(c - 0.45, c + 0.45, v - 0.36, v + 0.3, y + 0.5, y + 0.6, '#8f2a1b');
    K.panel('plain', [c - 0.5, v + 0.36], [c + 0.5, v + 0.36], [0, -1], arch(0, 1, y + 0.5, y + 1.3, 'low', 8, 0.3), { t: 0.07, col: GILT }); K.art(ART.dragon, [c - 0.4, v + 0.34], [c + 0.4, v + 0.34], y + 0.62, y + 1.38, [0, -1]);
    for (const s of [-1, 1]) { K.sweep('plain', [[c + s * 0.5, v + 0.34, y + 1.08], [c + s * 0.54, v + 0.05, y + 0.95], [c + s * 0.54, v - 0.32, y + 0.9], [c + s * 0.54, v - 0.5, y + 1.02]], 0.07, 0.08, { col: GILT }); K.blob('plain', c + s * 0.54, v - 0.52, y + 1.1, [0.06, 0.07, 0.09], { col: GILT, n: 7, k: 5 }); K.lathe('plain', c + s * 0.54, v - 0.34, y + 0.5, [[0.05, 0], [0.035, 0.42]], { col: GILT, n: 6 }); vase(K, c + s * 0.95, 16.9, y, 1.2, s < 0 ? '#e8e2d0' : '#e0a83a'); }
  });
}

// ------------------------------------------------------------------ surroundings
/** Blue road sign beside the arrival path, its arrow points to the path. */
function sign(K, u, v) {
  const w = 1.3, y = 1.75, h = 0.56, f = v - 0.09, m = y + h / 2, N = K.dir(0, -1), white = '#f4f4f0'; for (const s of [-1, 1]) K.block('plain', u + s * 0.9 - 0.04, u + s * 0.9 + 0.04, v - 0.04, v + 0.04, 0, y + h, { col: '#8b8f90' });
  K.block('plain', u - w, u + w, v - 0.075, v - 0.04, y, y + h, { col: '#1c3f8c', sides: 'lrfbtu' }); K.wall(u - 1, u + 1, v - 0.1, v + 0.06, 0, y);
  for (const [a, b, c, d] of [[-w + 0.02, w - 0.02, y + 0.02, y + 0.04], [-w + 0.02, w - 0.02, y + h - 0.04, y + h - 0.02], [w - 0.36, w - 0.2, m - 0.025, m + 0.025]]) K.sheet(K.m('plain'), [u + a, f], [u + b, f], c, d, [0, -1], null, white);
  K.m('plain').tri(K.X(u + w - 0.22, f, m - 0.09), K.X(u + w - 0.06, f, m), K.X(u + w - 0.22, f, m + 0.09), [0, 0], [1, 0], [0, 1], lin(white), [N[0], 0, N[1]]); K.text([u - w + 0.06, f], [u + w - 0.42, f], m - 0.17, m + 0.17, [0, -1], 0);
}
/** The wooded hill, the axis to the steps stays free; a few trees round the temple. [u, v, size, kind] */
const TREES = [[-10.5, -89, 1.45, 'xacu'], [-3.4, -84.5, 1.3, 'sau'], [-9, -79.5, 1.5, 'xacu'], [-12.5, -71, 1.35, 'sau'], [-7.4, -68, 1.55, 'xacu'], [-11.5, -60.5, 1.4, 'bang'], [-5.6, -57.5, 1.5, 'xacu'], [15.6, -85, 1.35, 'sau'], [21.8, -89.5, 1.4, 'xacu'], [20.5, -79, 1.55, 'xacu'], [25, -71.5, 1.3, 'bang'], [19.4, -66.5, 1.5, 'sau'], [17.4, -57.2, 1.6, 'xacu'], [10.4, -54.6, 1.5, 'xacu'], [24.6, -60, 1.35, 'sau'], [-1.6, -51, 1.4, 'sau'],
  [-10.6, -47, 1.5, 'da'], [7.6, -46.4, 1.35, 'bang'], [14.8, -45, 1.45, 'xacu'], [23, -48.4, 1.5, 'xacu'], [-3.4, -40.6, 1.3, 'sau'], [-10.8, -36, 1.4, 'xacu'], [7.6, -36.6, 1.45, 'xacu'], [15.4, -34, 1.3, 'sau'], [22.8, -38, 1.4, 'bang'], [-18.5, -10, 1.2, 'sau'], [18.6, -15, 1.3, 'xacu'], [-13.6, 9.5, 1.15, 'sau'], [14, 11, 1.25, 'bang'], [-8.5, 19.6, 1.2, 'xacu'], [8.8, 23, 1.3, 'xacu']];

export default function build(K) {
  tomb(K); temple(K); sign(K, 1.2, -78.6);
  for (const t of TREES) K.tree(...t);
}
