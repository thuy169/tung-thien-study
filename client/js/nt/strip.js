// The planted strip in the middle of Phố Tùng Thiện, from the crossroads at the hospital to ĐT416: one straight line of the same width all the way, open only where a street
// comes in. Satellite picture: dead straight, about 2 m wide; kerb painted red and white, low clipped shrubs and globe lamps: as on ĐT87A close by (Street View, May 2026; nothing copied).
import { STRIP } from './plan.js';
import { STRIP2 } from './acadplan.js';
import { hash, lin } from '../townkit.js';

export const WORDS = [];
const RED = '#c0322b', PALE = '#ece9e0', SOIL = '#5d4a37';

export default function strip(k) { const { u, half, parts } = STRIP; lay(k, [u, 0], [0, 1], half, parts); }
/** The same on Phố Thanh Vị, along the wall of the academy. */
export function strip2(k) { const { at, d, half, parts } = STRIP2; lay(k, at, d, half, parts); }
/** Strips along the line that starts at `at` and runs in the direction d; parts = [from, to] in metres along it. */
function lay(k, at, d, h, parts) {
  const Q = k.sub(at[0], at[1], d[0], d[1]); for (const [v0, v1] of [[parts[0][0] - 1, parts.at(-1)[1] + 1]]) Q.ground('asphalt', [[v0, -h - 0.15], [v1, -h - 0.15], [v1, h + 0.15], [v0, h + 0.15]], 0.031);      // where it is open one drives across asphalt
  for (const [v0, v1] of parts) {
    const K = Q.sub(v0, 0, 1, 0), L = v1 - v0, r = h;      // a = metres along the strip, b = across
    // kerb stones, 1.2 m each, red and white in turn; round ends
    const n = Math.round((L - 2 * r) / 1.2), w = (L - 2 * r) / n; for (let i = 0; i < n; i++) for (const s of [-1, 1]) K.block('stone', r + i * w, r + (i + 1) * w, s * h, s * (h - 0.2), 0, 0.26, { col: i % 2 ? RED : PALE, sides: s < 0 ? 'ftb' : 'btf' });
    for (const [c, a0] of [[r, Math.PI / 2], [L - r, -Math.PI / 2]]) for (let i = 0; i < 6; i++) { const a = a0 + i * Math.PI / 6, b = a0 + (i + 1) * Math.PI / 6, P = (t, q) => [c + Math.cos(t) * q, Math.sin(t) * q]; K.prism('stone', [P(a, h), P(b, h), P(b, h - 0.2), P(a, h - 0.2)], 0, 0.26, { col: i % 2 ? RED : PALE }); }
    K.flat(r * 0.4, L - r * 0.4, -h + 0.2, h - 0.2, 0.2, SOIL);
    // two clipped edges, looser shrubs between them, now and then a round bush
    for (const s of [-1, 1]) for (let a = r * 0.7; a < L - r * 0.7 - 0.4; a += 7.2) K.hedge(a, Math.min(L - r * 0.7, a + 7.2), Math.min(s * (h - 0.22), s * (h - 0.54)), Math.max(s * (h - 0.22), s * (h - 0.54)), 0.18, 0.5, '#5f8f3c');
    for (let a = r; a < L - r - 1; a += 1.7) { const q = hash(a, v0, 3), g = hash(a, v0, 7), t = h - 0.6; K.hedge(a + q * 0.2, a + 1.55, -t + g * 0.08, t - q * 0.08, 0.18, 0.5 + q * 0.2, g > 0.5 ? '#6f9c40' : '#578638'); }
    for (let a = 5; a < L - 4; a += 13) K.ball(a, 0, 0.62, 0.56, 0.44, '#5b8a3a', true);
    // globe lamps on dark green posts
    for (let a = 11; a < L - 6; a += 32) {
      K.lathe('plain', a, 0, 0.18, [[0.2, 0], [0.2, 0.12], [0.13, 0.2], [0.11, 0.75], [0.15, 0.82], [0.06, 0.95], [0.05, 3.5], [0.09, 3.56], [0.045, 3.66], [0.04, 4.25]], { col: '#1f3a30', n: 10 });
      for (let i = 0; i < 4; i++) { const t = i * Math.PI / 2 + Math.PI / 4, x = Math.cos(t), y = Math.sin(t); K.tube('plain', [[a, 0, 3.55], [a + x * 0.3, y * 0.3, 3.42], [a + x * 0.56, y * 0.56, 3.55], [a + x * 0.58, y * 0.58, 3.74]], 0.024, { col: '#1f3a30', n: 5, size: () => 1 }); K.blob('lamp', a + x * 0.58, y * 0.58, 3.92, [0.18, 0.18, 0.18], { col: '#f3efe2', n: 7, k: 4 }); }
      K.blob('lamp', a, 0, 4.42, [0.2, 0.2, 0.2], { col: '#f3efe2', n: 7, k: 4 }); K.glow(a, 0, 4, { halo: 1.3 });
    }
    // red and white posts at both ends: keep to the right
    for (const [a, d] of [[r + 0.35, -1], [L - r - 0.35, 1]]) {
      for (let i = 0; i < 6; i++) K.lathe('plain', a, 0, 0.2 + i * 0.3, [[0.045, 0], [0.045, 0.3]], { col: i % 2 ? RED : '#f2f1ec', n: 8 });
      const m = k.ctx.plain, f = a + d * 0.05, X = (b, y) => K.X(f + d * 0.012, b, y), N = K.dir(d, 0), nn = [N[0], 0, N[1]], W = lin('#ffffff'); K.box(f - 0.01, f + 0.01, -0.3, 0.3, 1.72, 2.32, '#1d5fc0', { under: 1 });
      const s = -d; m.quad(X(-0.2 * s, 2.2), X(-0.12 * s, 2.26), X(0.1 * s, 2.0), X(0.02 * s, 1.94), null, W, nn); m.tri(X(0.2 * s, 1.8), X(0.2 * s, 2.06), X(-0.04 * s, 1.8), [0, 0], [1, 0], [0, 1], W, nn);
    }
    K.wall(0.1, L - 0.1, -h + 0.05, h - 0.05, 0, 1.25); K.bar(0, L, -h + 0.05, h - 0.05, 0, 3);
  }
}
