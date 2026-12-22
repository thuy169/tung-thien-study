// The look of crops: one sheet with plants seen from the side (cut out, for cards and rows), and the ground of a field from above, one picture for every
// state of the year (fields.js decides which). All painted here stroke by stroke in plain memory, only when a field needs it.
import * as THREE from 'three';
import { hash } from './townkit.js';
import { painted, smaller, pictureTexture } from './leaves.js';
import { leafLight, trueGloss } from './nature.js';

/** Boxes of the plant sheet [u, v, width, height]. The first two go on for ever to the side: 4 m of a row. */
export const PLANT = {
  maize: [0, 0.5, 1, 0.5],              // 4 x 2 m
  rice: [0, 0.25, 1, 0.25],             // 4 x 1 m, pale: the field brings the green or the gold
  stubble: [0, 0, 0.25, 0.125],         // 1 x 0.5 m
  grass: [0, 0.125, 0.25, 0.125],       // 1 x 0.5 m
  cabbage: [0.25, 0, 0.25, 0.25],       // 0.5 x 0.5 m from the side
  rosette: [0.5, 0, 0.25, 0.25],        // 0.5 x 0.5 m from above
  bush: [0.75, 0, 0.125, 0.125],        // 0.6 x 0.6 m
  ears: [0.75, 0.125, 0.25, 0.125],     // 0.6 x 0.3 m: the top of one hill of ripe rice
  tuft: [0.875, 0, 0.125, 0.125],       // 0.5 x 0.5 m: one hill of green rice
};
const h = (i, j = 0) => hash(i, j, 91), TAU = Math.PI * 2;
let PLANTS = null, GROUND = new Map();
/** Upright plants: cards, rows and the sides of fields. */
export function plantMaterial() {
  if (PLANTS) return PLANTS;
  const data = painted([112, 118, 62], (leaf, line) => {
    // a stroke that bends: from (x, y) in direction a, turning by `bend` on its way, thickest at t = at
    const blade = (x, y, a, L, w, bend, col, k, at = 0.35, n = 12) => { let px = x, py = y; for (let i = 1; i <= n; i++) { const t = i / n, d = a + bend * t * t, nx = px + Math.cos(d) * L / n, ny = py + Math.sin(d) * L / n; const e = t < at ? 0.35 + 0.65 * t / at : 1 - ((t - at) / (1 - at)) ** 1.6; for (const o of [0, -1024, 1024]) if (px + o > -80 && px + o < 1104) line(px + o, py, nx + o, ny, Math.max(1, w * e), col, k * (0.86 + 0.2 * t)); px = nx; py = ny; } return [px, py]; };
    // maize: 14 plants to four metres, the leaves alternate and hang over
    for (let pass = 0; pass < 2; pass++) for (let i = 0; i < 14; i++) {
      const X = (i + 0.5 + (h(i, pass) - 0.5) * 0.5) * 1024 / 14, H = 384 + h(i, pass + 2) * 60, dim = pass ? 1 : 0.62; for (const o of [0, -1024, 1024]) line(X + o, 512, X + o + (h(i, 4) - 0.5) * 22, 512 + H, 6.5, [128, 142, 74], dim * 0.85);
      const m = 10; for (let j = 0; j < m; j++) { const t = 0.08 + j / m * 0.86, s = (j + i) % 2 ? 1 : -1, dry = j < 2, g = h(i * 17 + j, pass + 5); blade(X, 512 + H * t, Math.PI / 2 - s * (0.62 + g * 0.25), (0.5 + 0.5 * Math.sin(Math.PI * (t * 0.8 + 0.2))) * (150 + g * 50), 14, -s * (1.5 + g * 0.9), dry ? [168, 146, 92] : [92 + g * 34, 138 + g * 14, 58 + g * 14], dim * (0.76 + 0.36 * t), 0.3); }
      for (let j = 0; j < 6; j++) blade(X + (h(i, 4) - 0.5) * 22, 512 + H - 4, Math.PI / 2 + (j - 2.5) * 0.2, 46 + h(i, j + 20) * 16, 3, (j - 2.5) * 0.12, [196, 172, 112], dim, 0.6, 5);
      if (pass) for (const s of h(i, 9) < 0.6 ? [1] : [1, -1]) blade(X + s * 3, 512 + H * 0.42, Math.PI / 2 - s * 0.32, 52, 13, 0, [158, 168, 92], 0.95, 0.5, 6);
    }
    // rice from the side: hundreds of thin blades, the ears hang over at the top
    for (let i = 0; i < 560; i++) { const x = h(i, 30) * 1024, d = i / 560, H = 150 + h(i, 31) * 62, a = Math.PI / 2 + (h(i, 32) - 0.5) * 0.5; blade(x, 257, a, H, 4.4, (h(i, 33) - 0.5) * 1.1, [150 + h(i, 34) * 34, 160 + h(i, 34) * 16, 86], 0.36 + 0.55 * d, 0.3, 9); }
    for (let i = 0; i < 250; i++) { const x = h(i, 40) * 1024, y = 257 + 128 + h(i, 41) * 60, s = h(i, 42) < 0.5 ? 1 : -1, [ex, ey] = blade(x, y, Math.PI / 2 - s * 0.12, 34, 2.2, -s * 0.5, [186, 178, 110], 0.8, 0.5, 5); let px = ex, py = ey, d = Math.PI / 2 - s * 0.6; for (let j = 0; j < 11; j++) { d -= s * 0.2; px += Math.cos(d) * 4.6; py += Math.sin(d) * 4.6; if (py > 508) py = 508; for (const o of [0, -1024, 1024]) if (px + o > 4 && px + o < 1020) { leaf(px + o, py, d - 0.5, 9, 2.5, 0.8, [226, 206, 134], 0.86 + h(i, j) * 0.24); leaf(px + o, py, d + 0.5, 9, 2.5, 0.8, [214, 194, 122], 0.8 + h(j, i) * 0.2); } } }
    // the top of a hill of ripe rice: stems lean outwards, every one ends in an ear that hangs over; a few leaves stand above them
    for (let i = 0; i < 15; i++) { const s = h(i, 120) * 2 - 1, x = 896 + s * 34, d = i / 15; blade(x, 129, Math.PI / 2 - s * 0.7, 62 + h(i, 121) * 50, 3.2, -s * (0.3 + h(i, 122) * 0.7), h(i, 123) < 0.35 ? [150, 164, 78] : [206, 178, 96], 0.6 + 0.4 * d, 0.3, 8); }
    for (let i = 0; i < 13; i++) { const s = (i + 0.5) / 13 * 2 - 1 + (h(i, 124) - 0.5) * 0.3, t = s < 0 ? -1 : 1, H = 44 + (1 - s * s) * 34 + h(i, 125) * 14, a = Math.PI / 2 - s * 0.62, [ex, ey] = blade(896 + s * 26, 129, a, H, 2, -t * 0.35, [196, 176, 98], 0.86, 0.6, 7); let px = ex, py = ey, e = a - t * 0.35; for (let j = 0; j < 15; j++) { e -= t * 0.19; px += Math.cos(e) * 3.6; py += Math.sin(e) * 3.6; if (px < 772 || px > 1020 || py < 131 || py > 252) break; const k = (0.84 + h(i, j + 126) * 0.26) * (0.92 + 0.1 * (j % 2)); leaf(px, py, e - 0.45, 8.5, 2.3, 0.8, [230, 200, 112], k); leaf(px, py, e + 0.45, 8.5, 2.3, 0.8, [218, 186, 98], k * 0.94); } }
    // stubble: cut straw in bunches, a few new green leaves
    for (let c = 0; c < 5; c++) { const X = 26 + c * 51 + (h(c, 50) - 0.5) * 12; for (let i = 0; i < 34; i++) { const x = X + (h(i, c + 51) - 0.5) * 26, H = 26 + h(i, c + 56) * 24; line(x, 1, x + (h(i, c + 61) - 0.5) * 16, H, 2.4, [206, 184, 126], 0.42 + h(i, c + 66) * 0.55); } for (let i = 0; i < 5; i++) blade(X + (h(i, c + 71) - 0.5) * 16, 2, Math.PI / 2 + (h(i, c + 76) - 0.5) * 0.9, 44 + h(i, c + 81) * 34, 2.6, (h(i, c + 86) - 0.5) * 1.2, [116, 146, 62], 0.95, 0.3, 7); }
    // grass of the bunds
    for (let i = 0; i < 130; i++) { const x = 14 + h(i, 90) * 228, k = 1 - Math.abs(x - 128) / 170; blade(x, 129, Math.PI / 2 + (h(i, 91) - 0.5) * 1.1, (34 + h(i, 92) * 78) * k, 3.4, (h(i, 93) - 0.5) * 1.6, h(i, 94) < 0.2 ? [178, 162, 98] : [104 + h(i, 95) * 40, 140 + h(i, 95) * 14, 60], 0.5 + 0.55 * i / 130, 0.3, 7); }
    // cabbage from the side and from above, a leafy bush
    for (let i = 0; i < 26; i++) { const d = i / 26, a = Math.PI / 2 + (h(i, 100) - 0.5) * (2.7 - d * 1.5), L = 78 + h(i, 101) * 40; leaf(384, 6, a, L, 26, 1.5, [112 + h(i, 102) * 34, 146 + h(i, 102) * 12, 84], 0.5 + 0.52 * d); line(384, 6, 384 + Math.cos(a) * L * 0.8, 6 + Math.sin(a) * L * 0.8, 2.4, [186, 200, 150], 0.6 + 0.4 * d); }
    for (let i = 0; i < 24; i++) { const d = i / 24, a = i * 2.39996, L = 118 - d * 62; leaf(640, 128, a, L, 30 - d * 8, 1.5, [112 + h(i, 103) * 34, 146 + h(i, 103) * 12, 84], 0.5 + 0.56 * d); line(640, 128, 640 + Math.cos(a) * L * 0.82, 128 + Math.sin(a) * L * 0.82, 2.4, [186, 200, 150], 0.66 + 0.34 * d); }
    for (let i = 0; i < 150; i++) { const d = i / 150, a = h(i, 110) * Math.PI, r = Math.sqrt(h(i, 111)), x = 832 + Math.cos(a) * r * 47, y = 3 + Math.sin(a) * r * 100, e = h(i, 112) * TAU; for (let j = 0; j < 3; j++) leaf(x, y, e + (j - 1) * 0.95, 13 + h(i, j + 113) * 5, 4.4, 1.1, [104 + h(i, 117) * 40, 142 + h(i, 117) * 16, 66], 0.42 + 0.6 * d); }
    // a hill of green rice: narrow leaves fan out, the outer ones hang over
    for (let i = 0; i < 46; i++) { const d = i / 46, s = h(i, 130) * 2 - 1; blade(960 + s * 16, 1, Math.PI / 2 - s * 0.34, (64 + h(i, 131) * 58) * (1 - s * s * 0.2), 3.1, -s * (0.15 + h(i, 132) * 0.75), [104 + h(i, 133) * 44, 148 + h(i, 133) * 24, 58], 0.42 + 0.6 * d, 0.3, 8); }
  });
  const mips = smaller(data, 1024, 1024, Object.values(PLANT)), t = pictureTexture(mips, 'plantSheet'); t.wrapS = THREE.RepeatWrapping;
  PLANTS = new THREE.MeshStandardMaterial({ map: t, vertexColors: true, alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.92, name: 'townCrop' }); PLANTS.onBeforeCompile = leafLight; return PLANTS;
}

// ------------------------------------------------------------------ from above
const M = 512;      // a power of two: dot() counts on it
/** Random hills that fit together at the edges of a picture: n to its side. */
export function hills(n, seed) { const G = Float32Array.from({ length: n * n }, (_, i) => hash(i, seed, 29)), sm = (t) => t * t * (3 - 2 * t); return (u, v) => { const x = u * n, y = v * n, i = Math.floor(x), j = Math.floor(y), a = sm(x - i), b = sm(y - j), P = (p, q) => G[(q % n + n) % n * n + (p % n + n) % n]; return (P(i, j) * (1 - a) + P(i + 1, j) * a) * (1 - b) + (P(i, j + 1) * (1 - a) + P(i + 1, j + 1) * a) * b; }; }
/** A picture that repeats: fill(u, v) → colour, then strokes over it. */
function repeating(fill, draw) {
  const d = new Uint8Array(M * M * 4); for (let y = 0; y < M; y++) for (let x = 0; x < M; x++) { const c = fill(x / M, y / M), o = (y * M + x) * 4; d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255; }
  const dot = (x, y, r, col, k, a = 1) => { const m = Math.ceil(r); for (let j = -m; j <= m; j++) for (let i = -m; i <= m; i++) { const q = Math.min(1, r + 0.5 - Math.hypot(i, j)) * a; if (q <= 0) continue; const o = ((Math.round(y) + j & M - 1) * M + (Math.round(x) + i & M - 1)) * 4; for (let z = 0; z < 3; z++) d[o + z] += (Math.min(255, col[z] * k) - d[o + z]) * q; } };
  const stroke = (x, y, a, L, r, col, k, alpha = 1, bend = 0, from = 0.88) => { const n = Math.ceil(L / Math.max(1, r)); for (let i = 0; i <= n; i++) { const t = i / n, e = a + bend * t; dot(x, y, Math.max(0.5, r * (1 - t * 0.6)), col, k * (from + (1.12 - from) * t), alpha); x += Math.cos(e) * L / n; y += Math.sin(e) * L / n; } };
  draw?.(stroke, dot); const t = new THREE.DataTexture(d, M, M); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t;
}
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
/** How many metres one picture covers; rows run along u. */
export const TILE = { stubble: 4.4, wet: 4, green: 3, gold: 3, greens: 3.6 };
/** The height in the picture of the vegetables at which only earth lies. */
export const EARTH = 1 / 6;
/** The hills of a rice field from above, 15 x 15 to a picture: where hill i stands; the leaves that come out of them. */
const hill = (i) => { const c = i % 225; return [(c % 15 + 0.5 + (h(c, 61) - 0.5) * 0.5) * M / 15, (Math.floor(c / 15) + 0.5 + (h(c, 62) - 0.5) * 0.3) * M / 15]; };
const leaves = (stroke, n, col) => { for (let i = 0; i < n; i++) { const [x, y] = hill(i), e = h(i, 63) * TAU, q = 2 + h(i, 67) * 9; stroke(x + Math.cos(e) * q, y + Math.sin(e) * q, e + (h(i, 68) - 0.5) * 0.7, 11 + h(i, 64) * 15, 1.15, col(i), 0.7 + 0.4 * i / n, 0.9, (h(i, 66) - 0.5) * 1.1, 0.46); } };
const PAINT = {
  // after the harvest: grey-brown earth, rows of cut straw, loose straw, some green coming again
  stubble: () => { const a = hills(7, 1), b = hills(26, 2), c = hills(90, 3), R = 20, C = 22, s = M / R; return repeating((u, v) => { const k = 0.74 + a(u, v) * 0.3 + b(u, v) * 0.2 + (c(u, v) - 0.5) * 0.2, wet = Math.max(0, a(v, u) - 0.62) * 1.6; return mix([134, 112, 82], [96, 84, 66], wet).map(q => q * k); }, (stroke, dot) => {
    for (let i = 0; i < 520; i++) stroke(h(i, 1) * M, h(i, 2) * M, h(i, 3) * TAU, 10 + h(i, 4) * 22, 1, [204, 182, 128], 0.7 + h(i, 5) * 0.4, 0.75, (h(i, 6) - 0.5) * 0.8);
    for (let r = 0; r < R; r++) for (let q = 0; q < C; q++) { const i = r * C + q, x = (q + 0.5 + (h(i, 7) - 0.5) * 0.5) * M / C, y = (r + 0.5 + (h(i, 8) - 0.5) * 0.24) * s; if (h(i, 9) < 0.07) continue; dot(x + 2, y - 2, 6.5, [66, 54, 40], 1, 0.6); for (let j = 0; j < 9; j++) { const e = h(i, j + 10) * TAU; stroke(x + Math.cos(e) * 2, y + Math.sin(e) * 2, e, 4 + h(j, i) * 5, 1.2, [212, 190, 134], 0.72 + h(i, j + 20) * 0.42); } if (h(i, 30) < 0.4) for (let j = 0; j < 4; j++) stroke(x, y, h(i, j + 31) * TAU, 7 + h(i, j + 35) * 7, 1, [112, 140, 58], 0.9); }
  }); },
  // flooded, just planted: thin rows of seedlings in brown water
  wet: () => { const a = hills(4, 11), b = hills(17, 12), R = 16, C = 22; return repeating((u, v) => { const k = 0.86 + a(u, v) * 0.22 + (b(u, v) - 0.5) * 0.1; return [96 * k, 88 * k, 68 * k]; }, (stroke, dot) => { for (let r = 0; r < R; r++) for (let q = 0; q < C; q++) { const i = r * C + q, x = (q + 0.5 + (h(i, 40) - 0.5) * 0.3) * M / C, y = (r + 0.5 + (h(i, 41) - 0.5) * 0.14) * M / R; if (h(i, 42) < 0.04) continue; dot(x + 1, y - 1, 3.4, [54, 56, 38], 1, 0.6); for (let j = 0; j < 6; j++) stroke(x, y, h(i, j + 43) * TAU, 5 + h(i, j + 50) * 6, 1.1, [128, 168, 66], 0.82 + h(i, j + 56) * 0.36, 0.95, (h(i, j) - 0.5) * 0.9); } }); },
  // closed green rice: every leaf comes out of the dark of its hill and is lightest at the tip
  green: () => { const a = hills(5, 21), b = hills(40, 22); return repeating((u, v) => { const k = 0.7 + a(u, v) * 0.3 + b(u, v) * 0.3; return [56 * k, 84 * k, 31 * k]; }, (stroke) => leaves(stroke, 7600, (i) => [104 + h(i, 65) * 40, 146 + h(i, 65) * 22, 58])); },
  // ripe rice: yellow leaves, and ears that hang outwards, grain by grain
  gold: () => { const a = hills(5, 31), b = hills(40, 32); return repeating((u, v) => { const k = 0.7 + a(u, v) * 0.3 + b(u, v) * 0.3; return [118 * k, 94 * k, 37 * k]; }, (stroke) => { leaves(stroke, 5400, (i) => h(i, 74) < 0.18 ? [136, 152, 66] : [202, 171, 85]); for (let i = 0; i < 1500; i++) { let [x, y] = hill(i), d = h(i, 78) * TAU; const q = 5 + h(i, 76) * 13, k = 0.82 + h(i, 79) * 0.28, bend = (h(i, 77) - 0.5) * 0.2; x += Math.cos(d) * q; y += Math.sin(d) * q; for (let j = 0; j < 13; j++) { stroke(x, y, d + (j % 2 ? 0.55 : -0.55), 3.4, 0.95, [228, 193, 98], k * (0.74 + 0.34 * j / 13), 0.95); d += bend; x += Math.cos(d) * 2.1; y += Math.sin(d) * 2.1; } } }); },
  // winter vegetables: three raised beds, two rows of heads on each, wet furrows between them
  greens: () => { const a = hills(8, 41), b = hills(60, 42); return repeating((u, v) => { const w = v * 3 % 1, bed = Math.min(1, Math.max(0, (0.42 - Math.abs(w - 0.5)) / 0.07)), k = 0.74 + a(u, v) * 0.26 + (b(u, v) - 0.5) * 0.34; return mix([62, 52, 42], [126, 100, 72], bed).map(q => q * k); }, (stroke, dot) => { for (let r = 0; r < 6; r++) for (let q = 0; q < 9; q++) { const i = r * 9 + q, x = (q + 0.5 + (r % 2) * 0.5 + (h(i, 80) - 0.5) * 0.24) * M / 9, y = ((Math.floor(r / 2) + (r % 2 ? 0.71 : 0.29)) / 3 + (h(i, 81) - 0.5) * 0.012) * M; if (h(i, 82) < 0.06) continue; dot(x + 3, y - 3, 21, [38, 34, 26], 1, 0.45); for (let j = 0; j < 15; j++) { const e = j * 2.39996 + h(i, 83) * 6, L = 24 - j * 0.9 + h(i, j + 84) * 3; stroke(x + Math.cos(e) * 2, y + Math.sin(e) * 2, e, L * 0.62, 6 - j * 0.16, [92 + h(i, 85) * 26, 132 + h(i, 86) * 14, 70], 0.6 + j * 0.034, 0.96); } dot(x, y, 4, [168, 190, 118], 1, 0.8); } }); },
};
/** Seedlings stand out of the water: the flatter one looks, the more of it they hide, and a low sun lights them better than flat ground. */
const seedlings = (s) => {
  s.fragmentShader = s.fragmentShader.replace('#include <lights_physical_pars_fragment>', 'float rice = 0.0;\n' + trueGloss(THREE.ShaderChunk.lights_physical_pars_fragment).replace('float dotNL = saturate( dot( geometryNormal, directLight.direction ) );', 'float dotNL = saturate( mix( dot( geometryNormal, directLight.direction ), 1.0, 0.28 * rice ) );'))
    .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n\trice = 0.86 * smoothstep( 4.0, 15.0, length( vViewPosition ) ) * ( 1.0 - exp( -0.07 / max( inverseTransformDirection( normalize( vViewPosition ), viewMatrix ).y, 0.002 ) ) );\n\tdiffuseColor.rgb = mix( diffuseColor.rgb, vColor * vec3( 0.13, 0.21, 0.04 ), rice ); roughnessFactor = mix( roughnessFactor, 0.95, rice );');
};
/** The ground of a field; the vertex colour changes it a little from plot to plot. */
export function fieldMaterial(name) {
  let m = GROUND.get(name); if (m) return m; const map = PAINT[name](); map.name = 'field-' + name;
  m = new THREE.MeshStandardMaterial({ map, vertexColors: true, roughness: name === 'wet' ? 0.16 : 0.95, side: name === 'green' || name === 'gold' ? THREE.DoubleSide : THREE.FrontSide, polygonOffset: true, polygonOffsetFactor: -1.2, polygonOffsetUnits: -1.2, name: 'field-' + name }); m.onBeforeCompile = name === 'wet' ? seedlings : leafLight; /* upright plants: a low sun lights them better than flat ground */ GROUND.set(name, m); return m;
}

/** Rows of maize across a plot: upright strips 0.8 m apart, as wide as the plot. at(u, v) → place on the map; inside(a, b) → the parts of a line that lie on the plot. */
export function maizeRows(P, at, W, H, tall, tone, seed, inside, gap = 0.8) {
  const M = PLANT.maize, n = Math.max(1, Math.floor(H / gap)); for (let j = 0; j < n; j++) {
    const v = (j + 0.5) * H / n, a = at(0.3, v), b = at(W - 0.3, v), L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / L * 0.45, nz = (b[0] - a[0]) / L * 0.45, o = hash(j, seed, 5) * 4, t = tall * (0.92 + hash(j, seed, 6) * 0.16), k = tone * (0.9 + hash(j, seed, 7) * 0.2), low = [k * 0.5, k * 0.5, k * 0.5], top = [k, k, k];
    for (const [s, e] of inside ? inside(a, b) : [[0, 1]]) { if ((e - s) * L < 0.5) continue; const A = [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s], B = [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e], u0 = (o + s * L) / 4, u1 = (o + e * L) / 4, N = [nx, 0.9, nz], v0 = M[1] + 0.004, v1 = M[1] + M[3] - 0.004, c = [[[A[0], 0, A[1]], N, [u0, v0], low], [[B[0], 0, B[1]], N, [u1, v0], low], [[B[0], t, B[1]], N, [u1, v1], top], [[A[0], t, A[1]], N, [u0, v1], top]]; for (const i of [0, 1, 2, 0, 2, 3]) P.vert(...c[i]); }
  }
}
/** The parts of a → b inside convex pieces, as shares of the way. */
export const across = (pieces) => (a, b) => { const out = []; for (const p of pieces) { let s = 0, e = 1; for (let i = 0; i < p.length && s < e; i++) { const q = p[i], r = p[(i + 1) % p.length], ex = r[0] - q[0], ez = r[1] - q[1], f = ex * (a[1] - q[1]) - ez * (a[0] - q[0]), g = ex * (b[1] - q[1]) - ez * (b[0] - q[0]); if (f < 0 && g < 0) e = -1; else if (f < 0) s = Math.max(s, f / (f - g)); else if (g < 0) e = Math.min(e, f / (f - g)); } if (s < e) out.push([s, e]); } return out; };
