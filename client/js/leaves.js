// The leaf sheet: the one picture from which all trees are cut (nature.js), painted leaf by leaf into plain memory. It is not a canvas
// because it needs its own small versions (mip levels): in every one of them the gaps between the leaves are as wide as in the large
// one, otherwise crowns get thinner with the distance; and the empty places are leaf-green, so that no dark or white rims appear.
import * as THREE from 'three';
import { hash } from './townkit.js';

/** Squares of the sheet: [u, v, width, height]. The first three and bark / skin are also used as plain [u, v] corners. */
export const SHEET = {
  broad: [0, 0.5, 0.5, 0.5],            // twigs with leaflets in two rows: sấu, xà cừ, nhãn, vải
  feather: [0.5, 0.5, 0.5, 0.5],        // fine double feathers: phượng, muồng
  blade: [0, 0, 0.5, 0.5],              // fans of long narrow leaves: tre
  big: [0.5, 0.25, 0.25, 0.25],         // rosettes of large leaves: bàng, đa
  frond: [0.75, 0.25, 0.125, 0.25],     // one frond of a palm, its foot below
  banana: [0.875, 0.25, 0.125, 0.25],   // one leaf of a banana, torn by the wind, its foot below
  bark: [0.52, 0.02], skin: [0.8, 0.05],
};
export const CUT = 0.42;                // alphaTest of everything cut from the sheet

/** Small versions of an RGBA picture, halved again and again; boxes = areas whose share of solid pixels stays the same. */
export function smaller(data, W, H, boxes, cut = CUT, first = null) {
  const out = [{ data, width: W, height: H }], share = (d, w, h, b, s) => { let n = 0, a = 0; const x0 = Math.round(b[0] * w), x1 = Math.max(x0 + 1, Math.round((b[0] + b[2]) * w)), y0 = Math.round(b[1] * h), y1 = Math.max(y0 + 1, Math.round((b[1] + b[3]) * h)), lim = cut * 255 / s; for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { n++; if (d[(y * w + x) * 4 + 3] > lim) a++; } return a / n; };
  const want = first || boxes.map(b => share(data, W, H, b, 1)); let a = out[0];
  while (a.width > 1 || a.height > 1) {
    const w = Math.max(1, a.width >> 1), h = Math.max(1, a.height >> 1), d = new Uint8Array(w * h * 4), s = a.data, sx = a.width > 1 ? 1 : 0, sy = a.height > 1 ? a.width : 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = ((y << (sy ? 1 : 0)) * a.width + (x << sx)) * 4, o = (y * w + x) * 4; let A = 0, r = 0, g = 0, b = 0, k = 0; for (const j of [i, i + sx * 4, i + sy * 4, i + (sx + sy) * 4]) { const q = s[j + 3] + 6; r += s[j] * q; g += s[j + 1] * q; b += s[j + 2] * q; k += q; A += s[j + 3]; } d[o] = r / k; d[o + 1] = g / k; d[o + 2] = b / k; d[o + 3] = A / 4; }
    if (w >= 4 && h >= 4) boxes.forEach((b, i) => { if (want[i] <= 0 || want[i] >= 1) return; let lo = 0.5, hi = 4; for (let k = 0; k < 7; k++) { const m = (lo + hi) / 2; if (share(d, w, h, b, m) < want[i]) lo = m; else hi = m; } const f = (lo + hi) / 2, x0 = Math.round(b[0] * w), x1 = Math.round((b[0] + b[2]) * w), y0 = Math.round(b[1] * h), y1 = Math.round((b[1] + b[3]) * h); for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const o = (y * w + x) * 4 + 3; d[o] = Math.min(255, d[o] * f); } });
    out.push(a = { data: d, width: w, height: h });
  }
  return out;
}
export function pictureTexture(mips, name) { const t = new THREE.DataTexture(mips[0].data, mips[0].width, mips[0].height); t.mipmaps = mips; t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = false; t.anisotropy = 4; t.name = name; t.needsUpdate = true; return t; }

const N = 1024;
let D = null;
/** One leaf from (x, y) in direction a: L long, W half as wide as it gets; p < 1 widest near its foot, > 1 near its tip. */
function leaf(x, y, a, L, W, p, col, k, notch = 0) {
  const c = Math.cos(a), s = Math.sin(a), ex = x + c * L, ey = y + s * L, x0 = Math.max(0, Math.floor(Math.min(x, ex) - W - 1)), x1 = Math.min(N - 1, Math.ceil(Math.max(x, ex) + W + 1)), y0 = Math.max(0, Math.floor(Math.min(y, ey) - W - 1)), y1 = Math.min(N - 1, Math.ceil(Math.max(y, ey) + W + 1));
  for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
    const dx = i + 0.5 - x, dy = j + 0.5 - y, t = (dx * c + dy * s) / L; if (t <= 0 || t >= 1) continue; const v = dy * c - dx * s; if (v > W + 0.5 || v < -W - 0.5) continue; let w = W * Math.sin(Math.PI * t ** p); if (notch) w *= 0.62 + 0.38 * Math.cos(t * notch); const e = w - Math.abs(v) + 0.5; if (e <= 0) continue;
    const q = Math.min(1, e), o = (j * N + i) * 4, A = D[o + 3] / 255, n = q + A * (1 - q), m = k * (Math.abs(v) < 0.7 && W > 4 ? 1.16 : v > 0 ? 1.05 : 0.9) * (0.84 + 0.22 * t); for (let z = 0; z < 3; z++) D[o + z] = Math.min(255, (col[z] * m * q + D[o + z] * A * (1 - q)) / n); D[o + 3] = n * 255;
  }
}
function line(x, y, X, Y, w, col, k) { const L = Math.hypot(X - x, Y - y) || 1, n = Math.ceil(L), h = Math.ceil(w / 2); for (let i = 0; i <= n; i++) { const cx = x + (X - x) * i / n, cy = y + (Y - y) * i / n; for (let b = -h; b <= h; b++) for (let a = -h; a <= h; a++) { if (a * a + b * b > w * w / 4 + 0.3) continue; const px = Math.round(cx + a), py = Math.round(cy + b); if (px < 0 || py < 0 || px >= N || py >= N) continue; const o = (py * N + px) * 4; for (let z = 0; z < 3; z++) D[o + z] = Math.min(255, col[z] * k); D[o + 3] = 255; } } }
/** A new empty 1024 x 1024 picture in one colour, painted by draw(leaf, line, data): other plants are made with the same brushes (crops.js). */
export function painted(base, draw) { const was = D, d = D = new Uint8Array(N * N * 4); for (let i = 0; i < N * N; i++) { d[i * 4] = base[0]; d[i * 4 + 1] = base[1]; d[i * 4 + 2] = base[2]; } draw(leaf, line, d); D = was; return d; }
// a greyish leaf green: the kinds of trees bring their own tint
const GREEN = (h) => [122 + h * 34, 154 + h * 10, 88 + h * 8], TWIG = [96, 82, 62];

let SHEETTEX = null;
export function leafSheet() {
  if (SHEETTEX) return SHEETTEX;
  D = new Uint8Array(N * N * 4); for (let i = 0; i < N * N; i++) { D[i * 4] = 98; D[i * 4 + 1] = 122; D[i * 4 + 2] = 68; }
  const h = (i, j) => hash(i, j, 17), TAU = Math.PI * 2;
  // twigs with leaflets: from the middle outwards, the lower ones darker
  { const X = 256, Y = 768; for (let i = 0; i < 16; i++) { const a = i * 0.393 + h(i, 1) * 0.3, r = 90 + h(i, 2) * 90; line(X, Y, X + Math.cos(a) * r, Y + Math.sin(a) * r, 3, TWIG, 0.6); }
    for (let i = 0, n = 92; i < n; i++) { const a = h(i, 3) * TAU, L = 62 + h(i, 5) * 34, r = Math.min(h(i, 4) ** 0.62 * 168, 238 - L), d = a + (h(i, 6) - 0.5) * 2, x = X + Math.cos(a) * r, y = Y + Math.sin(a) * r, k = 0.5 + 0.52 * (i / n) + (h(i, 7) - 0.5) * 0.14, col = GREEN(h(i, 8)), m = 4 + Math.floor(h(i, 9) * 2); line(x, y, x + Math.cos(d) * L, y + Math.sin(d) * L, 1.6, GREEN(1), k * 0.8); for (let j = 0; j < m; j++) for (const s of [-1, 1]) { const t = (j + 0.6 + (s > 0 ? 0.3 : 0)) / (m + 0.4) * L; leaf(x + Math.cos(d) * t, y + Math.sin(d) * t, d + s * (1.02 - j * 0.05), 27 + h(i, j + 20) * 9, 6.2 + h(j, i + 9) * 1.6, 0.78, col, k * (0.93 + h(i, j + 40) * 0.14)); } leaf(x + Math.cos(d) * L * 0.94, y + Math.sin(d) * L * 0.94, d, 32, 7, 0.78, col, k * 1.04); } }
  // double feathers
  { const X = 768, Y = 768; for (let i = 0, n = 36; i < n; i++) { const a = i * 2.39996, out = i < 14, L = out ? 150 + h(i, 11) * 52 : i < 28 ? 104 + h(i, 11) * 40 : 74 + h(i, 11) * 20, r = out ? 26 : i < 28 ? Math.min(40 + h(i, 12) * 92, 232 - L) : 4, x = X + Math.cos(a) * r, y = Y + Math.sin(a) * r, k = 0.52 + 0.5 * (i / n) + (h(i, 13) - 0.5) * 0.1, col = GREEN(0.3 + h(i, 14) * 0.7), bend = (h(i, 15) - 0.5) * 0.9; let px = x, py = y; const m = Math.floor(L / 7.5);
      for (let j = 1; j <= m; j++) { const t = j / m, d = a + (h(i, 16) - 0.5) * 0.5 + bend * t, nx = px + Math.cos(d) * L / m, ny = py + Math.sin(d) * L / m; line(px, py, nx, ny, 1.6, TWIG, 0.9); px = nx; py = ny; const w = (30 * Math.sin(Math.PI * Math.min(1, t * 0.86 + 0.14)) ** 0.7 + 6); for (const s of [-1, 1]) leaf(px, py, d + s * 1.12, w, 3.9, 0.6, col, k * (0.92 + h(i * 31 + j, s + 5) * 0.16), 34); } } }
  // drooping twigs with long narrow leaves
  { const X = 256, Y = 256; for (let i = 0; i < 14; i++) { const a = i * 0.45, r = 110 + h(i, 21) * 60; line(X, Y, X + Math.cos(a) * r, Y + Math.sin(a) * r, 2, [150, 150, 90], 0.7); }
    for (let i = 0, n = 84; i < n; i++) { const a = h(i, 22) * TAU, T = 40 + h(i, 21) * 34, r = Math.min(h(i, 23) ** 0.6 * 160, 176 - T), d = a + (h(i, 24) - 0.5) * 1.3, c = Math.cos(d), s = Math.sin(d), x = X + Math.cos(a) * r, y = Y + Math.sin(a) * r, k = 0.52 + 0.5 * (i / n) + (h(i, 25) - 0.5) * 0.12, col = GREEN(0.2 + h(i, 26) * 0.8), m = 5 + Math.floor(h(i, 27) * 3); line(x, y, x + c * T, y + s * T, 1.3, [150, 150, 90], k); for (let j = 0; j < m; j++) { const t = (j + 0.4) / m * T, e = d + (j % 2 ? 1 : -1) * (0.62 - 0.36 * j / m) + (h(i, j + 70) - 0.5) * 0.3; leaf(x + c * t, y + s * t, e, 46 + h(i, j + 28) * 22, 3.1 + h(j, i) * 0.9, 0.62, col, k * (0.9 + h(i, j + 50) * 0.2)); } } }
  // rosettes of large leaves
  { const X = 640, Y = 384; for (let i = 0; i < 9; i++) { const a = i * 0.7, r = 56 + h(i, 31) * 30; line(X, Y, X + Math.cos(a) * r, Y + Math.sin(a) * r, 2.4, TWIG, 0.6); }
    for (let i = 0, n = 17; i < n; i++) { const a = i * 2.39996 + h(i, 30) * 1.1, r = Math.sqrt((n - i) / n) * 88 * (0.62 + h(i, 32) * 0.42), x = X + Math.cos(a) * r, y = Y + Math.sin(a) * r, k = 0.52 + 0.5 * (i / n), col = GREEN(0.1 + h(i, 33) * 0.9), m = 6 + Math.floor(h(i, 34) * 3); for (let j = 0; j < m; j++) { const e = j / m * TAU + h(i, 35) * 3, L = Math.min(32 + h(i, j + 36) * 13, 122 - r); if (L > 12) leaf(x, y, e, L, 8.4 + h(j, i + 3) * 2.2, 1.35, col, k * (0.88 + h(i, j + 60) * 0.24)); } } }
  // a palm frond and a banana leaf, both standing on their foot
  { const X = 832, Y = 260; line(X, 256, X, Y + 236, 3, [150, 150, 96], 0.9); for (let j = 0; j < 58; j++) { const t = j / 58, y = Y + 18 + t * 212, w = 62 * Math.min(1, 0.4 + t * 2.4) * (1 - t ** 3 * 0.72); for (const s of [-1, 1]) leaf(X, y, Math.PI / 2 - s * (1.12 - t * 0.62), w, 2.9, 0.62, GREEN(0.4 + h(j, 41) * 0.5), 0.78 + h(j, s + 42) * 0.3); } }
  { const X = 960, Y = 262, H = 244, tear = [0, 1].map(s => Array.from({ length: 9 }, (_, i) => [(i + 0.35 + h(i, s + 51) * 0.6) / 9.4, 0.25 + h(i, s + 53) * 0.7, 1.5 + h(i, s + 55) * 3]));
    for (let y = 0; y < H; y++) for (let x = -60; x <= 60; x++) { const t = y / H, w = 56 * Math.min(1, Math.sin(Math.PI * Math.min(1, t * 0.93 + 0.05)) ** 0.42) * (t < 0.05 ? t / 0.05 : 1), v = Math.abs(x), s = x < 0 ? 0 : 1; if (v > w && v > 1.6) continue; const along = t - v / H * 0.5; let gap = false; for (const [at, deep, wide] of tear[s]) if (v > w * deep && Math.abs(along - at) * H < wide * (v - w * deep) / (w * (1 - deep) + 1) + 0.4) gap = true; if (gap) continue; const o = ((Y + y) * N + X + x) * 4, rib = v < 2.2, vein = 0.93 + 0.07 * Math.sin(along * 330), dry = v > w - 3 && hash(Math.floor(y / 9), s, 57) < 0.4, k = (rib ? 1.35 : vein) * (0.86 + 0.14 * v / 56) * (0.94 + h(x, y) * 0.08), c = dry ? [150, 122, 76] : rib ? [148, 164, 104] : [128, 166, 82]; for (let z = 0; z < 3; z++) D[o + z] = Math.min(255, c[z] * k); D[o + 3] = 255; } }
  // bark: upright cracks, broken here and there, with plates between them; skin: plain with a little unevenness
  const g = (n, seed) => { const G = Float32Array.from({ length: n * n }, (_, i) => hash(i, seed, 23)), sm = (t) => t * t * (3 - 2 * t); return (u, v) => { const x = u * n, y = v * n, i = Math.floor(x), j = Math.floor(y), a = sm(x - i), b = sm(y - j), P = (p, q) => G[(q % n + n) % n * n + (p % n + n) % n]; return (P(i, j) * (1 - a) + P(i + 1, j) * a) * (1 - b) + (P(i, j + 1) * (1 - a) + P(i + 1, j + 1) * a) * b; }; }, n1 = g(14, 1), n2 = g(6, 2), n3 = g(44, 3), n4 = g(90, 4);
  for (let y = 0; y < 256; y++) for (let x = 512; x < N; x++) { const u = (x - 512) / 256 % 1, v = y / 256, o = (y * N + x) * 4; let k; if (x < 768) { const w = u * 17 + (n2(u, v * 0.7) - 0.5) * 1.3 + (n1(u, v) - 0.5) * 0.3, i = Math.floor(w), c = Math.abs(w - i - 0.5) * 2, z = v * (4 + hash(i, 3) * 3) + hash(i, 5) + (n3(u, v) - 0.5) * 0.3, cross = Math.abs(z - Math.floor(z) - 0.5) * 2, crack = Math.min(1, Math.max(0, (c - 0.62) / 0.3)) * (0.35 + n1(v, u) * 0.9), lid = Math.min(1, Math.max(0, (cross - 0.9) / 0.1)) * 0.5; k = (206 + hash(i, Math.floor(z), 7) * 34 + (n2(v, u) - 0.5) * 40) * (1 - 0.55 * Math.min(1, crack + lid)) + (n4(u, v) - 0.5) * 36; } else k = 206 + (n1(u, v) - 0.5) * 46 + (n3(u, v) - 0.5) * 24; D[o] = D[o + 1] = D[o + 2] = Math.max(60, Math.min(250, k)); D[o + 3] = 255; }
  const mips = smaller(D, N, N, [SHEET.broad, SHEET.feather, SHEET.blade, SHEET.big, SHEET.frond, SHEET.banana]); D = null;
  return SHEETTEX = pictureTexture(mips, 'leafSheet');
}
