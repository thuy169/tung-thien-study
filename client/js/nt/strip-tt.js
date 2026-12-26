// The planted strip in the middle of Phố Tùng Thiện (plan.js: STRIP), as it stands since the street was done up (Street View, May 2026; only looked at, nothing copied): a plain
// concrete kerb, painted red and white only at the two far ends, a low clipped hedge along both edges, round bushes between them, cycads two by two, tall grey lamp posts
// with two arms every 36 m, a kilometre stone. Shape, colliders and the opening at the lane are those of strip.js, so that nothing changes for the traffic.
import { STRIP } from './plan.js';
import { hash, lin } from '../townkit.js';

export const WORDS = [];
const KERB = '#aaa598', RED = '#b8392f', PALE = '#e9e6dc', SOIL = '#6b5743', STEEL = '#a4a9a6', HEAD = '#7d9aa6';
/** Metres south of the north end of the street (tools/survey/pho-tung-thien.mjs) → along the strip. */
const V = (s) => s + 88.6;
/** Lamp posts and pairs of cycads, read off the pictures (s). */
const LAMPS = [43, 70, 106, 141, 175.2, 210.8, 246, 282.7, 306, 344, 360.5, 394, 428.2, 458], CYCADS = [49, 52, 66, 80, 95.5, 98, 111, 114.5, 126.5, 128.5, 151, 154.5, 158, 176, 179.5, 187.5, 200, 202.5, 216, 219.5, 226.5, 230, 243.5, 257, 265.5, 268.5, 276, 280.5, 288, 291, 303, 330.5, 337, 340.5, 356.5, 360, 367, 372.5, 376, 391.5, 399.5, 405.5, 408, 424.5, 431, 444, 450, 456];

export default function strip(k) {
  const { u, half: h, parts } = STRIP, Q = k.sub(u, 0, 0, 1), end = [parts[0][0], parts.at(-1)[1]];
  Q.ground('asphalt', [[end[0] - 1, -h - 0.15], [end[1] + 1, -h - 0.15], [end[1] + 1, h + 0.15], [end[0] - 1, h + 0.15]], 0.031);      // where it is open one drives across asphalt
  for (const [v0, v1] of parts) {
    const K = Q.sub(v0, 0, 1, 0), L = v1 - v0, r = h, far = (a) => (v0 === end[0] && a < 7) || (v1 === end[1] && a > L - 7), at = (s) => V(s) - v0, own = (a, e = 1.2) => a > e && a < L - e;
    // kerb: long concrete pieces, the first seven metres at the crossroads and at ĐT416 red and white in turn; round ends
    for (let a = r; a < L - r - 0.01;) { const paint = far(a + 0.1), b = Math.min(L - r, a + (paint ? 1.2 : 3.6)), j = Math.round(a / 1.2); for (const s of [-1, 1]) K.block('stone', a, b, s * h, s * (h - 0.2), 0, 0.27, { col: paint ? (j % 2 ? RED : PALE) : KERB, sides: s < 0 ? 'ftb' : 'btf' }); a = b; }
    for (const [c, a0] of [[r, Math.PI / 2], [L - r, -Math.PI / 2]]) for (let i = 0; i < 6; i++) { const a = a0 + i * Math.PI / 6, b = a0 + (i + 1) * Math.PI / 6, P = (t, q) => [c + Math.cos(t) * q, Math.sin(t) * q]; K.prism('stone', [P(a, h), P(b, h), P(b, h - 0.2), P(a, h - 0.2)], 0, 0.27, { col: far(c) ? (i % 2 ? RED : PALE) : KERB }); }
    K.flat(r * 0.4, L - r * 0.4, -h + 0.2, h - 0.2, 0.21, SOIL);
    for (const s of [-1, 1]) for (let a = r * 0.7; a < L - r * 0.7 - 0.4; a += 7.2) K.hedge(a, Math.min(L - r * 0.7, a + 7.2), Math.min(s * (h - 0.2), s * (h - 0.5)), Math.max(s * (h - 0.2), s * (h - 0.5)), 0.18, 0.52 + hash(a, s, 2) * 0.05, '#64953f');
    // cycads and lamps where they stand, round bushes in the stretches between them
    const cy = CYCADS.map(at).filter(a => own(a)), la = LAMPS.map(at).filter(a => own(a)); for (const a of cy) K.tree(a, (hash(a, 1) - 0.5) * 0.2, 1.05 + hash(a, 2) * 0.4, 'vantue', 0.18 + hash(a, 3) * 0.22);
    for (let a = 1.6; a < L - 1.2; a += 1.35 + hash(a, v0, 4) * 0.45) if (![...cy.map(c => [c, 1.25]), ...la.map(c => [c, 0.75])].some(([c, d]) => Math.abs(c - a) < d) && hash(a, v0, 9) > 0.05) K.tree(a, (hash(a, 5) - 0.5) * 0.16, 1 + hash(a, 6) * 0.34, 'buitron', 0.12);
    for (const a of la) lamp(K, a);
    const stone = at(158.6); if (own(stone)) { K.box(stone - 0.18, stone + 0.18, 0.18, 0.42, 0.2, 0.72, '#ece9e0'); K.lathe('plain', stone, 0.3, 0.7, [[0.19, 0], [0.19, 0.08], [0.12, 0.18], [0, 0.22]], { col: '#c33a30', n: 10 }); }
    // red and white posts at both ends: keep to the right
    for (const [a, d] of [[r + 0.35, -1], [L - r - 0.35, 1]]) {
      for (let i = 0; i < 6; i++) K.lathe('plain', a, 0, 0.2 + i * 0.3, [[0.045, 0], [0.045, 0.3]], { col: i % 2 ? RED : '#f2f1ec', n: 8 });
      const m = k.ctx.plain, f = a + d * 0.05, X = (b, y) => K.X(f + d * 0.012, b, y), N = K.dir(d, 0), nn = [N[0], 0, N[1]], W = lin('#ffffff'); K.box(f - 0.01, f + 0.01, -0.3, 0.3, 1.72, 2.32, '#1d5fc0', { under: 1 });
      const s = -d; m.quad(X(-0.2 * s, 2.2), X(-0.12 * s, 2.26), X(0.1 * s, 2.0), X(0.02 * s, 1.94), null, W, nn); m.tri(X(0.2 * s, 1.8), X(0.2 * s, 2.06), X(-0.04 * s, 1.8), [0, 0], [1, 0], [0, 1], W, nn);
    }
    K.wall(0.1, L - 0.1, -h + 0.05, h - 0.05, 0, 1.25); K.bar(0, L, -h + 0.05, h - 0.05, 0, 3);
  }
}
/** Tall tapering post with one arm over each carriageway and a scroll of flat iron across it. */
function lamp(K, a) {
  K.block('stone', a - 0.24, a + 0.24, -0.24, 0.24, 0.18, 0.34, { col: '#8f8b80' }); K.lathe('plain', a, 0, 0.3, [[0.11, 0], [0.1, 1.2], [0.055, 9.4]], { col: STEEL, n: 8 });
  for (const s of [-1, 1]) {
    K.tube('plain', [[a, 0, 9.5], [a, s * 0.5, 10.05], [a, s * 1.3, 10.4], [a, s * 2.3, 10.5]], 0.045, { col: STEEL, n: 6, size: () => 1 }); K.block('plain', a - 0.13, a + 0.13, s * 2.15, s * 2.95, 10.42, 10.56, { col: HEAD, sides: 'lrfbtu' }); K.flat(a - 0.1, a + 0.1, Math.min(s * 2.3, s * 2.9), Math.max(s * 2.3, s * 2.9), 10.41, '#f3efe2', -1); K.glow(a, s * 2.6, 10.3, { halo: 1.5 });
    K.near(() => { K.box(a - 0.02, a + 0.02, Math.min(0, s * 1.5), Math.max(0, s * 1.5), 7.62, 7.66, STEEL, { under: 1 }); for (const [b0, b1, y0, y1] of [[0.25, 0.85, 7.4, 7.44], [0.25, 0.29, 7.4, 7.62], [0.81, 0.85, 7.4, 7.9], [0.45, 0.85, 7.86, 7.9], [0.45, 0.49, 7.62, 7.9]]) K.box(a - 0.015, a + 0.015, Math.min(s * b0, s * b1), Math.max(s * b0, s * b1), y0, y1, STEEL, { under: 1 }); });
  }
}
