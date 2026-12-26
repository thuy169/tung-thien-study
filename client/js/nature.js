// Trees, street surfaces and parked motorbikes of the town. Every tree of one kind is ONE geometry (trunk, branches and leaf
// cards that share one texture), drawn many times: trees.js decides how much of it is needed at which distance.
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { hash } from './townkit.js';
import { SHEET, CUT, leafSheet } from './leaves.js';
import { month } from './season.js';

// ------------------------------------------------------------------ textures
const canvas = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const tex = (c, repeat = true) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
/** Tileable value noise: a small random grid blown up smoothly. */
function noise(n, seed) { const g = Float32Array.from({ length: n * n }, (_, i) => hash(i, seed, 5)), s = (t) => t * t * (3 - 2 * t); return (u, v) => { const x = u * n, y = v * n, i = Math.floor(x), j = Math.floor(y), a = s(x - i), b = s(y - j), G = (p, q) => g[((q % n) + n) % n * n + ((p % n) + n) % n]; return (G(i, j) * (1 - a) + G(i + 1, j) * a) * (1 - b) + (G(i, j + 1) * (1 - a) + G(i + 1, j + 1) * a) * b; }; }
function pixels(size, fn) { const c = canvas(size), g = c.getContext('2d'), im = g.createImageData(size, size), d = im.data; for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const o = fn(x / size, y / size, x, y), i = (y * size + x) * 4; d[i] = o[0]; d[i + 1] = o[1]; d[i + 2] = o[2]; d[i + 3] = 255; } g.putImageData(im, 0, 0); return c; }

/** Old town asphalt (6 m): sun-bleached grey-brown (the sky adds the blue), dusty patches, faint cracks. Its mean colour is TAR (linear): whatever else is painted on this picture divides by it. */
export const TAR = [0.25, 0.223, 0.186];
export function asphaltMap() {
  const a = noise(5, 1), b = noise(17, 2), f = noise(128, 3), c = pixels(512, (u, v, x, y) => { const k = 128 + (a(u, v) - 0.5) * 20 + (b(u, v) - 0.5) * 12 + (f(u, v) - 0.5) * 20 + (hash(x, y) - 0.5) * 12; const d = Math.max(0, a(v, u) * 0.6 + b(v, u) * 0.4 - 0.5) * 34; return [k * 1.04 + 2 + d, k * 0.995 + 1 + d * 0.86, k * 0.925 + d * 0.64]; }), g = c.getContext('2d');
  g.strokeStyle = 'rgba(70,66,60,0.16)'; g.lineWidth = 1; for (let i = 0; i < 3; i++) { let x = 60 + hash(i, 1) * 390, y = 60 + hash(i, 2) * 390; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 9; k++) { x += (hash(i, k, 3) - 0.5) * 46; y += (hash(i, k, 4) - 0.35) * 34; g.lineTo(x, y); } g.stroke(); }
  g.fillStyle = 'rgba(70,66,60,0.10)'; g.fillRect(300, 90, 120, 80); return tex(c);
}
/** Pavement (3 m): cement tiles 37 cm, dirty joints. Old: a weathered grey, every fourth tile once was red. chequer: the red and white pattern still strong, only where a street really has it (pv 'checker'). */
export function pavementMap(chequer = false) {
  const a = noise(6, 4), f = noise(64, 5);
  return tex(pixels(512, (u, v, x, y) => { const N = 8, i = Math.floor(u * N), j = Math.floor(v * N), tu = u * N - i, tv = v * N - j, m = Math.min(tu, 1 - tu, tv, 1 - tv), red = (i + j) % 4 === 0, k = 0.9 + hash(i, j, 6) * 0.1 + (a(u, v) - 0.5) * 0.16 + (f(u, v) - 0.5) * 0.08 + (hash(x, y) - 0.5) * 0.06, base = chequer ? red ? [168, 118, 100] : [176, 173, 164] : red ? [159, 143, 129] : hash(i, j, 8) < 0.3 ? [158, 153, 141] : [167, 162, 150]; return m < 0.025 ? [112, 108, 98] : base.map(c => c * k * (m < 0.06 ? 0.94 : 1)); }));
}
/** Cement yard round the houses (4 m): slabs with joints, stains, moss. */
export function cementMap() {
  const a = noise(4, 7), b = noise(13, 8), f = noise(100, 9);
  return tex(pixels(512, (u, v, x, y) => { const m = Math.min(u * 2 % 1, 1 - u * 2 % 1, v * 2 % 1, 1 - v * 2 % 1), s = a(u, v), moss = Math.max(0, b(u, v) * 0.6 + s * 0.6 - 0.72) * 1.6, k = (0.92 + (s - 0.5) * 0.22 + (f(u, v) - 0.5) * 0.1 + (hash(x, y) - 0.5) * 0.04) * (m < 0.008 ? 0.72 : 1); return [(168 - 60 * moss) * k, (165 - 36 * moss) * k, (154 - 74 * moss) * k]; }));
}
/** Brick laid on edge in herringbone, as in the lanes of Đường Lâm (2 m). */
export function brickLaneMap() {
  const c = canvas(512), g = c.getContext('2d'), W = 16, L = 64; g.fillStyle = '#6d5a4b'; g.fillRect(0, 0, 512, 512);
  for (let i = -2; i < 34; i++) for (let j = -2; j < 34; j++) { const x = (i * W + j * W) % 512, y = (j * W - i * W); for (const [w, h, dx, dy] of [[L, W, 0, 0], [W, L, 0, W]]) { const X = i * W + j * L + dx, Y = i * W - j * L + dy, k = hash(i, j, w); g.fillStyle = `rgb(${138 + k * 46},${76 + k * 30},${54 + k * 22})`; for (const ox of [-512, 0, 512, 1024, -1024]) for (const oy of [-512, 0, 512, 1024, -1024]) if (X + ox > -L && X + ox < 512 && Y + oy > -L && Y + oy < 512) g.fillRect(X + ox + 1, Y + oy + 1, w - 2, h - 2); } }
  return tex(c);
}

/** Worn brick of the lanes of Đường Lâm (2 m): straight courses across the lane, grey-pink, moss in the joints. */
export function oldLaneMap() {
  const c = canvas(512), g = c.getContext('2d'), n = noise(6, 71), W = 64, H = 32; g.fillStyle = '#67665a'; g.fillRect(0, 0, 512, 512);
  for (let r = 0; r < 512 / H; r++) for (let i = -1; i < 512 / W + 1; i++) { const x = i * W + (r % 2) * W / 2, y = r * H, q = (i + 8) % 8, k = hash(q, r, 5), d = n(((x + 512) % 512) / 512, y / 512), red = hash(q, r, 6) > 0.86 ? 1 : 0, v = 0.84 + k * 0.2 + (d - 0.5) * 0.3; g.fillStyle = `rgb(${(158 + red * 12) * v | 0},${(140 - red * 22) * v | 0},${(126 - red * 26) * v | 0})`; g.fillRect(x + 2, y + 2, W - 4 - hash(q, r, 7) * 3, H - 4 - hash(q, r, 8) * 2); }
  for (let i = 0; i < 2600; i++) { const x = hash(i, 72) * 512, y = hash(i, 73) * 512; g.fillStyle = hash(i, 74) < 0.5 ? 'rgba(62,64,48,0.22)' : 'rgba(205,196,180,0.2)'; g.fillRect(x, y, 1 + hash(i, 75) * 4, 1 + hash(i, 76) * 3); }
  return tex(c);
}

/** Trodden earth of village yards (5 m): brown, with fallen leaves and thin grass. White vertex colour = as it is. */
export function earthMap() {
  const a = noise(5, 31), b = noise(19, 32), f = noise(110, 33), c = pixels(512, (u, v, x, y) => { const s = a(u, v) * 0.6 + b(u, v) * 0.4, gr = Math.max(0, s - 0.5) * 2.2, k = 0.86 + (f(u, v) - 0.5) * 0.26 + (hash(x, y) - 0.5) * 0.12; return [(142 - 52 * gr) * k, (120 - 12 * gr) * k, (88 - 32 * gr) * k]; }), g = c.getContext('2d');
  for (let i = 0; i < 1500; i++) { const x = hash(i, 34) * 512, y = hash(i, 35) * 512; if (a(x / 512, y / 512) * 0.6 + b(x / 512, y / 512) * 0.4 < 0.5) continue; g.strokeStyle = `rgba(${74 + hash(i, 36) * 40},${104 + hash(i, 37) * 34},46,0.5)`; g.lineWidth = 1.5; const d = hash(i, 38) * 6.28; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(d) * 7, y + Math.sin(d) * 7); g.stroke(); }
  for (let i = 0; i < 90; i++) { g.fillStyle = ['rgba(120,84,44,0.7)', 'rgba(158,122,62,0.65)', 'rgba(92,70,44,0.7)'][i % 3]; g.beginPath(); g.ellipse(hash(i, 39) * 512, hash(i, 40) * 512, 5, 2.4, hash(i, 41) * 3, 0, 7); g.fill(); }
  return tex(c);
}

/** Open ground (7 m) as it is in the plain: short grass, green and yellowish in patches, bare spots, bits of straw. openland.js gives it its tint from place to place; its mean colour is LAND (linear). */
export const LAND = [0.141, 0.137, 0.062]; let GROUND = null;
export function groundMap() {
  const a = noise(5, 41), b = noise(17, 42), d = noise(43, 44), f = noise(128, 43), clamp = (v) => Math.max(0, Math.min(1, v)), c = pixels(512, (u, v, x, y) => { const s = a(u, v) * 0.45 + b(u, v) * 0.35 + d(u, v) * 0.2, q = clamp((s - 0.34) * 3.1), e = clamp((b(v, u) * 0.6 + d(v, u) * 0.4 - 0.6) * 5) * 0.75, k = 0.8 + (f(u, v) - 0.5) * 0.34 + d(u, v) * 0.2 + (hash(x, y) - 0.5) * 0.2, o = [91 + 36 * q, 105 + 14 * q, 56 + 22 * q]; return [(o[0] + (142 - o[0]) * e) * k, (o[1] + (120 - o[1]) * e) * k, (o[2] + (90 - o[2]) * e) * k]; }), g = c.getContext('2d');
  for (let i = 0; i < 5200; i++) { const x = hash(i, 45) * 512, y = hash(i, 46) * 512, w = hash(i, 47) * 6.28, l = 3 + hash(i, 48) * 6, q = hash(i, 49); g.strokeStyle = q < 0.4 ? `rgba(58,74,34,${0.25 + q * 0.5})` : q < 0.78 ? `rgba(${120 + q * 40},${132 + q * 24},72,0.42)` : 'rgba(176,160,112,0.42)'; g.lineWidth = 1 + q; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(w) * l, y + Math.sin(w) * l); g.stroke(); }
  return tex(c);
}
/** One material for all the ground outside the school. */
export function groundMaterial() { return GROUND ||= new THREE.MeshStandardMaterial({ map: groundMap(), vertexColors: true, roughness: 1, polygonOffset: true, polygonOffsetFactor: 3, polygonOffsetUnits: 6, name: 'townGround' }); }

// ------------------------------------------------------------------ trees
let LEAF = null;
/** The gloss of the light formula needs the true angle to the sun: where light creeps round an edge it would otherwise divide by nothing and turn the leaf white. */
export const trueGloss = (t) => t.replace('reflectedLight.directSpecular += irradiance * BRDF_GGX(', 'reflectedLight.directSpecular += saturate( dot( geometryNormal, directLight.direction ) ) * directLight.color * BRDF_GGX(');
/** Light on leaves: the normals of the cards are those of the crown (both sides are lit alike), and light creeps a little round the crown as it does through real foliage. */
export const leafLight = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0; vec3 normal = normalize( vNormal ); vec3 nonPerturbedNormal = normal;').replace('#include <lights_physical_pars_fragment>', trueGloss(THREE.ShaderChunk.lights_physical_pars_fragment).replace('float dotNL = saturate( dot( geometryNormal, directLight.direction ) );', 'float dotNL = saturate( dot( geometryNormal, directLight.direction ) * 0.72 + 0.28 );')); };
const EDGE = 'float edge = abs( dot( normalize( cross( dFdx( vViewPosition ), dFdy( vViewPosition ) ) ), normalize( vViewPosition ) ) );\n\t';
/** The same for the cards of a crown, and seen from their edge, where they would be only streaks, they fade away (not bark, stems, fronds: the lower right of the sheet). */
const leafCards = (s) => { leafLight(s); /* both sides alike: faceDirection = 1.0 */ s.fragmentShader = s.fragmentShader.replace('#include <alphatest_fragment>', EDGE + 'if ( vMapUv.y > 0.5 || vMapUv.x < 0.5 || ( vMapUv.x < 0.75 && vMapUv.y > 0.25 ) ) diffuseColor.a *= smoothstep( 0.08, 0.28, edge );\n\t#include <alphatest_fragment>'); };
/** The same for whole crossed pictures (trees.js). */
export const crossedLight = (s) => { leafLight(s); /* both sides alike: faceDirection = 1.0 */ s.fragmentShader = s.fragmentShader.replace('#include <alphatest_fragment>', EDGE + 'diffuseColor.a *= smoothstep( 0.1, 0.3, edge );\n\t#include <alphatest_fragment>'); };
/** One material for whole trees (the sheet they are cut from is painted in leaves.js). */
export function treeMaterial() { if (!LEAF) { LEAF = new THREE.MeshStandardMaterial({ map: leafSheet(), vertexColors: true, alphaTest: CUT, side: THREE.DoubleSide, roughness: 0.9, name: 'townTree' }); LEAF.onBeforeCompile = leafCards; } return LEAF; }

let FINE = true;      // false while the plainer version of a tree for the middle distance is made
function paint(g, uvBox, k, fn) {      // squeeze the uv into one square of the sheet, colour every corner
  const u = g.attributes.uv, p = g.attributes.position, c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { u.setXY(i, uvBox[0] + u.getX(i) * k, uvBox[1] + u.getY(i) * k); fn(p.getX(i), p.getY(i), p.getZ(i)).forEach((v, j) => { c[i * 3 + j] = v; }); }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g.index ? g.toNonIndexed() : g;
}
/** Corners collected one by one, three to a triangle. */
class Leaves {
  constructor() { this.p = []; this.n = []; this.u = []; this.c = []; }
  v(p, n, u, v, c) { this.p.push(p[0], p[1], p[2]); this.n.push(n[0], n[1], n[2]); this.u.push(u, v); this.c.push(c[0], c[1], c[2]); }
  quad(q) { for (const k of [0, 1, 2, 0, 2, 3]) this.v(...q[k]); }
  build() { const g = new THREE.BufferGeometry(); for (const [k, a, n] of [['position', this.p, 3], ['normal', this.n, 3], ['uv', this.u, 2], ['color', this.c, 3]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); return g; }
}
const UP = new THREE.Vector3(0, 1, 0), BARK = [0.24, 0.19, 0.15], ASH = [0.3, 0.27, 0.23], unit = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], tri = (t) => 1 - Math.abs(1 - (t % 2));
/** Bark round a bent line of points with a radius at each; roots = into how many buttresses the foot spreads. */
function tube(pts, rad, col = BARK, seg = 6, roots = 0, box = SHEET.bark, k0 = 0.2) {
  const o = new Leaves(), n = pts.length, all = unit([0, 1, 2].map(k => pts[n - 1][k] - pts[0][k])), ref = Math.abs(all[1]) > 0.8 ? [1, 0, 0] : [0, 1, 0]; let along = 0;
  const R = pts.map((p, j) => { const A = pts[Math.max(0, j - 1)], B = pts[Math.min(n - 1, j + 1)], d = unit([B[0] - A[0], B[1] - A[1], B[2] - A[2]]), u = unit(cross(ref, d)), v = cross(d, u), low = roots ? Math.max(0, 1 - p[1] / 0.95) ** 2.4 : 0, k = roots ? 0.72 + 0.28 * Math.min(1, p[1] / 1.1) : 1; if (j) along += Math.hypot(p[0] - A[0], p[1] - A[1], p[2] - A[2]);
    return Array.from({ length: seg + 1 }, (_, i) => { const a = i / seg * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), N = [u[0] * c + v[0] * s, u[1] * c + v[1] * s, u[2] * c + v[2] * s], r = rad[j] * (1 + low * (0.42 + 0.75 * Math.max(0, Math.cos(a * roots)))); return [[p[0] + N[0] * r, p[1] + N[1] * r, p[2] + N[2] * r], N, box[0] + tri(i / seg * 2) * k0, box[1] + tri(along * 0.9 + 0.15 * Math.sin(a + 0.8)) * k0, [col[0] * k, col[1] * k * (1 + low * 0.12), col[2] * k]]; }); });
  for (let j = 0; j < n - 1; j++) for (let i = 0; i < seg; i++) o.quad([R[j][i], R[j][i + 1], R[j + 1][i + 1], R[j + 1][i]]); return o.build();
}
/** A trunk (when it stands on the ground: with a spreading foot) or a branch from a to b, a little bent; exactly upright pieces are straight, pale palm stems and green shoots smooth. */
function limb(a, b, r0, r1, col = BARK, seg = 6) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), foot = a[1] === 0 && r0 > 0.1, bend = a[0] === b[0] && a[2] === b[2] ? 0 : foot ? 0.018 : 0.05, smooth = col[0] > 0.5 || col[1] > col[0] * 1.2, w = hash(a[0] + b[0], b[2], b[1]) * 6.28, T = [0]; if (!FINE) seg = Math.max(3, seg - 2 - (r0 < 0.1 ? 1 : 0));
  if (foot) for (const h of FINE ? [0.14, 0.42, 0.95] : [0.5]) if (h < L * 0.7) T.push(h / L); if (FINE && L > 1.2) for (let k = foot ? 2 : 1, m = Math.max(2, Math.ceil(L / (foot ? 1.2 : 1.5))); k < m; k++) if (k / m > T.at(-1) + 0.08) T.push(k / m); T.push(1);
  return tube(T.map(t => { const s = Math.sin(Math.PI * t) * L * bend * (FINE ? 1 : 0); return [a[0] + (b[0] - a[0]) * t + Math.cos(w) * s, a[1] + (b[1] - a[1]) * t + (foot ? 0 : s), a[2] + (b[2] - a[2]) * t + Math.sin(w) * s]; }), T.map(t => r0 + (r1 - r0) * t), col, seg, foot && r0 > 0.12 && L > 0.6 ? 5 : 0, smooth ? SHEET.skin : SHEET.bark, smooth ? 0.15 : 0.2);
}
/** One leaf card round P that looks along d (a unit vector), turned by `roll`; the colour and the normal of a corner come from fn(corner). */
function card(o, P, d, roll, w, h, box, fn, flip = false) {
  const e = unit(cross(Math.abs(d[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0], d)), f = cross(d, e), c = Math.cos(roll), s = Math.sin(roll), X = [e[0] * c + f[0] * s, e[1] * c + f[1] * s, e[2] * c + f[2] * s], Y = [f[0] * c - e[0] * s, f[1] * c - e[1] * s, f[2] * c - e[2] * s], W = box[2] ?? 0.492, H = box[3] ?? 0.492;
  o.quad([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => { const p = [0, 1, 2].map(k => P[k] + X[k] * x * w / 2 + Y[k] * y * h / 2), q = fn(p); return [p, q[1], box[0] + ((flip ? -x : x) * 0.5 + 0.5) * W, box[1] + (y * 0.5 + 0.5) * H, q[0]]; }));
}
/** A leafy mass: dark leaves inside, lighter ones on its uneven surface, brightest on top. A third of the outer cards and all inner ones come first in the
 *  tree: that part alone throws the shadow. */
function mass(out, c, r, n, size, sheet, lo, hi, seed, core = 0.74) {
  const m = FINE ? Math.round(n * 1.3) : Math.max(4, Math.round(n * 0.42)), S = size * (FINE ? 0.86 : 1.36), inner = core ? Math.round(m * 0.3) : 0, A = new Leaves(), B = out.more ||= new Leaves(), H = (i, k) => hash(i, seed, k);
  for (let i = 0; i < inner + m; i++) {
    const deep = i < inner, k = deep ? i : i - inner, y = 1 - 2 * (k + 0.5) / (deep ? inner : m), a = k * 2.39996 + seed * (deep ? 2.3 : 1), w = Math.sqrt(1 - y * y), d = [Math.cos(a) * w, y, Math.sin(a) * w], lump = deep ? 1 : 0.92 + 0.2 * Math.sin(d[0] * 3.3 + seed * 1.3) * Math.cos(d[2] * 2.9 + d[1] * 2.2 + seed), at = (deep ? 0.3 + H(i, 11) * 0.2 : 0.64 + H(i, 12) * 0.3) * lump, P = [0, 1, 2].map(j => c[j] + d[j] * r[j] * at);
    const loose = !deep && i % 5 < 2 ? 1.5 : 0.62, dir = unit([d[0] / r[0] * r[1] + (H(i, 13) - 0.5) * 2 * loose, d[1] + (H(i, 14) - 0.5) * 2 * loose, d[2] / r[2] * r[1] + (H(i, 15) - 0.5) * 2 * loose]), s = S * (deep ? 1.2 : 0.8 + H(i, 16) * 0.42), tone = 0.88 + H(i, 17) * 0.24, hue = (H(i, 18) - 0.5) * 0.12;
    card(deep || i % 3 === 0 ? A : B, P, dir, H(i, 19) * 6.28, s, s, sheet, (p) => { const q = [(p[0] - c[0]) / r[0], (p[1] - c[1]) / r[1], (p[2] - c[2]) / r[2]], far = Math.min(1.15, Math.hypot(q[0], q[1], q[2])), t = Math.max(0, Math.min(1, q[1] * 0.5 + 0.5)), dim = (deep ? 0.5 : 1) * tone * Math.max(0.4, Math.min(1, 0.1 + far * 0.95)); return [[(lo[0] + (hi[0] - lo[0]) * t) * dim * (1 + hue), (lo[1] + (hi[1] - lo[1]) * t) * dim, (lo[2] + (hi[2] - lo[2]) * t) * dim * (1 - hue)], unit([q[0] / r[0], q[1] / r[1] + 0.4 / r[1], q[2] / r[2]])]; }, H(i, 20) < 0.5);
  }
  if (A.p.length) out.push(A.build());
}
/** A flat storey of leaves (bàng, phượng): cards lying in a disc of radius r round c, drooping towards the rim. */
function tier(out, c, r, n, size, sheet, lo, hi, seed, droop = 0.16) {
  const m = FINE ? Math.round(n * 1.5) : Math.max(4, Math.round(n * 0.5)), S = size * (FINE ? 0.9 : 1.32), A = new Leaves(), B = out.more ||= new Leaves(), H = (i, k) => hash(i, seed, k);
  for (let i = 0; i < m; i++) {
    const q = Math.sqrt((i + 0.35) / m), a = i * 2.39996 + seed, rr = r * q * (0.84 + 0.18 * Math.sin(a * 3 + seed)), P = [c[0] + Math.cos(a) * rr, c[1] - q * q * r * droop + (H(i, 1) - 0.5) * 0.4, c[2] + Math.sin(a) * rr], steep = i % 2 ? 0.7 : 2.6, dir = unit([Math.cos(a) * q * steep * 0.7 + (H(i, 2) - 0.5) * steep * 1.4, 1, Math.sin(a) * q * steep * 0.7 + (H(i, 3) - 0.5) * steep * 1.4]), s = S * (0.82 + H(i, 4) * 0.4), tone = (0.86 + H(i, 5) * 0.28) * (0.72 + 0.28 * q), hue = (H(i, 6) - 0.5) * 0.14, col = typeof hi === 'function' ? hi(H(i, 7)) : hi;
    card(i % 2 ? B : A, P, dir, H(i, 8) * 6.28, s, s, sheet, (p) => { const t = Math.max(0, Math.min(1, (p[1] - P[1]) / 0.7 + 0.62)); return [[(lo[0] + (col[0] - lo[0]) * t) * tone * (1 + hue), (lo[1] + (col[1] - lo[1]) * t) * tone, (lo[2] + (col[2] - lo[2]) * t) * tone], unit([(p[0] - c[0]) / r * 0.7, 1, (p[2] - c[2]) / r * 0.7])]; }, H(i, 9) < 0.5);
  }
  if (A.p.length) out.push(A.build());
}
/** A frond or a banana leaf: a strip from foot P towards the angle a, rising by `up`, arching over and folded along its middle; the light comes from above. */
function frond(o, P, a, len, w, up, sag, box, col, fold = 0.25, n = 5) {
  if (!FINE) n = Math.max(2, n - 3); const c = Math.cos(a), s = Math.sin(a), at = (t) => [up * t * len - sag * t * t * len, t * len * (1 - 0.12 * t * sag)], pt = (t, x) => { const [y, f] = at(t), wide = w / 2 * x; return [P[0] + c * f - s * wide, P[1] + y - Math.abs(x) * w * fold * (0.4 + t * 0.6), P[2] + s * f + c * wide]; }, k = (t, x) => { const q = 0.66 + 0.4 * t - Math.abs(x) * 0.08; return [col[0] * q, col[1] * q, col[2] * q]; };
  for (let j = 0; j < n; j++) for (const x of FINE ? [-1, 1] : [0]) { const t0 = j / n, t1 = (j + 1) / n, x0 = x || -1, x1 = x ? 0 : 1, nor = (t, q) => { const d = up - 2 * sag * t; return unit([-c * d - s * q * fold * 1.4, 1, -s * d + c * q * fold * 1.4]); }, V = (t, q) => [pt(t, q), nor(t, q || x * 0.4), box[0] + (q * 0.5 + 0.5) * box[2], box[1] + t * box[3], k(t, q)]; o.quad(x > 0 ? [V(t0, x1), V(t0, x0), V(t1, x0), V(t1, x1)] : [V(t0, x0), V(t0, x1), V(t1, x1), V(t1, x0)]); }
}
const HEART = [0.055, 0.125, 0.035];      // paint of a solid core: nearly black green
const G1 = [0.36, 0.45, 0.27], G2 = [0.86, 1, 0.68];
const around = (n, fn, turn = 0) => { for (let i = 0; i < n; i++) fn(i, i / n * Math.PI * 2 + turn); };
/** The heart of a crown: a lumpy dark ball. It is drawn before the leaves of its tree, so that the cards on the far side are hidden and cost nothing; it also closes the gaps through which one would see the sky. */
const heart = (c, r, lo, seed) => { const g = new THREE.SphereGeometry(1, FINE ? 10 : 7, FINE ? 7 : 5), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), q = 1 + 0.13 * Math.sin(x * 4.1 + seed) * Math.cos(z * 3.7 + y * 2.9 + seed * 1.7); p.setXYZ(i, x * q, y * q, z * q); } g.computeVertexNormals(); g.scale(...r); g.translate(...c); return paint(g, SHEET.skin, 0.15, (x, y) => lo.map((v, i) => v * [0.3, 0.42, 0.17][i] * (0.22 + Math.max(0, Math.min(1, (y - c[1]) / r[1] * 0.5 + 0.5)) * 1.05))); };
/** Several masses that make one billowing crown: one in the middle and n lobes round it. */
function crown(o, y, R, h, n, k, size, sheet, lo, hi, seed, core = 0) { o.push(heart([0, y + h * 0.1, 0], [R * 0.64, h * 0.47, R * 0.64], lo, seed)); mass(o, [0, y + h * 0.2, 0], [R * 0.76, h * 0.8, R * 0.76], k * 2, size, sheet, lo, hi, seed, core); around(n, (i, a) => { const q = R * (0.5 + hash(i, seed, 2) * 0.12), u = R * (0.46 + hash(i, seed, 3) * 0.1); mass(o, [Math.cos(a) * q, y + (hash(i, seed, 4) - 0.62) * h * 0.62, Math.sin(a) * q], [u, h * (0.44 + hash(i, seed, 5) * 0.1), u], k, size, sheet, lo, hi, seed + 3 + i, core); }, seed); }
/** A feathery frond of a palm: a thin rib and m pairs of narrow leaflets, one triangle each; it rises by `up`, arches over by `sag`. seg = pieces of the rib, wide = how much of the rib one leaflet takes (m). */
const plume = (L, P, a, len, up, sag, col, m, wide, seg) => {
  const c = Math.cos(a), s = Math.sin(a), at = (t) => [t * len * (1 - 0.12 * t * sag), up * t * len - sag * t * t * len], X = (r, y, w) => [P[0] + c * r - s * w, P[1] + y, P[2] + s * r + c * w], K = SHEET.skin, N = (w) => unit([-c * up * 0.3 - s * w, 1, -s * up * 0.3 + c * w]);
  for (let j = 0; j < seg; j++) { const t0 = j / seg, t1 = (j + 1) / seg, [r0, y0] = at(t0), [r1, y1] = at(t1), w0 = 0.026 * (1 - t0 * 0.8), w1 = 0.026 * (1 - t1 * 0.8), v = (p) => [p, N(0), K[0], K[1], col.map(q => q * 0.8)]; L.quad([v(X(r0, y0, -w0)), v(X(r0, y0, w0)), v(X(r1, y1, w1)), v(X(r1, y1, -w1))]); }
  for (let j = 0; j < m; j++) for (const w of [-1, 1]) { const t = 0.14 + 0.84 * (j + (w > 0 ? 0.5 : 0)) / m, [r0, y0] = at(t), [r1, y1] = at(Math.min(1, t + wide / len)), l = 0.64 * Math.sin(Math.PI * Math.min(0.93, 0.26 + t * 0.66)) ** 0.8, k = 0.62 + 0.42 * t, n = N(w * 0.45), f = col.map(q => q * k), g = col.map(q => q * k * 1.12); L.v(X(r0, y0, 0), n, K[0], K[1], f); L.v(X(r1, y1, 0), n, K[0], K[1], f); L.v(X((r0 + r1) / 2 + l * (0.42 + t * 0.5), (y0 + y1) / 2 - l * (0.34 + 0.2 * t), w * l * 0.82), n, K[0], K[1], g); }
};
/** Several short palms on one spot: [foot x, z, head x, z, height] each. */
const cluster = (o, stems, seed) => { const L = new Leaves(); stems.forEach(([x, z, X, Z, H], s) => { o.push(tube([[x, 0, z], [x + (X - x) * 0.1, 0.22, z + (Z - z) * 0.1], [x + (X - x) * 0.55, H * 0.6, z + (Z - z) * 0.55], [X, H, Z]], [0.15, 0.105, 0.085, 0.075], [0.29, 0.26, 0.2], FINE ? 7 : 4, 0, SHEET.skin, 0.15), tube([[X, H - 0.05, Z], [X, H + 0.42, Z]], [0.085, 0.05], [0.34, 0.44, 0.2], FINE ? 6 : 3, 0, SHEET.skin, 0.15)); const m = FINE ? 10 : 7; for (let i = 0; i < m; i++) { const a = i * 2.39996 + s * 1.1 + seed, t = i / (m - 1), c = 0.8 + hash(i, s, seed) * 0.36; plume(L, [X + Math.cos(a) * 0.05, H + 0.3 + t * 0.12, Z + Math.sin(a) * 0.05], a, 1.95 - t * 0.3 - s * 0.12, 0.35 + t * 0.95, 1.12 - t * 0.12, [0.17 * c, 0.29 * c, 0.055 * c], FINE ? 11 : 6, FINE ? 0.1 : 0.2, FINE ? 4 : 2); } }); o.push(L.build()); };
/** A clipped bush: a dark ball inside, leaves on its skin. x, z = half widths, y = its middle, h = half height. */
const ball = (o, x, y, z, h, lo, hi, n, size, seed) => { const g = new THREE.SphereGeometry(1, 8, 6); g.scale(x * 0.66, h * 0.72, z * 0.66); g.translate(0, y, 0); o.push(paint(g, SHEET.skin, 0.15, (X, Y) => lo.map((v, i) => v * [0.26, 0.38, 0.14][i] * (0.55 + Math.max(0, Y - y + h) / h * 0.75)))); mass(o, [0, y, 0], [x * 1.04, h * 1.04, z * 1.04], n, size, SHEET.broad, lo, hi, seed, 0); };
/** Papery flowers over a leafy mass, pink to crimson. */
const blossom = (o, c, r, n, size, seed) => { const L = o.more ||= new Leaves(), m = FINE ? n : Math.round(n * 0.55); for (let i = 0; i < m; i++) { const y = 1 - 1.45 * (i + 0.5) / m, a = i * 2.39996 + seed, w = Math.sqrt(Math.max(0, 1 - y * y)), d = [Math.cos(a) * w, y, Math.sin(a) * w], at = 0.84 + hash(i, seed) * 0.16, s = size * (FINE ? 1 : 1.4) * (0.75 + hash(i, seed, 2) * 0.5), k = 0.8 + hash(i, seed, 3) * 0.5; card(L, d.map((v, j) => c[j] + v * r[j] * at), unit([d[0], d[1] + 0.3, d[2]]), hash(i, seed, 4) * 6.28, s, s, SHEET.big, () => [[3.3 * k, 0.24 * k, 2.1 * k], unit([d[0], d[1] + 0.4, d[2]])]); } };
const winter = () => { const m = month(); return m >= 11 || m <= 1; };
const KINDS = {
  // xà cừ: tall trunk, full round crown
  xacu: (o) => { o.push(limb([0, 0, 0], [0.06, 3.7, 0.02], 0.26, 0.18, ASH, 8)); around(5, (i, a) => o.push(limb([0.05, 2.9 + i * 0.16, 0.02], [Math.cos(a) * 1.7, 5.2 + (i % 2) * 0.4, Math.sin(a) * 1.7], 0.11, 0.04, ASH, 5)), 0.4); crown(o, 5.95, 3.05, 2.2, 6, 16, 1.62, SHEET.broad, G1, G2, 1); },
  sau: (o) => { o.push(limb([0, 0, 0], [0.03, 3.1, 0], 0.22, 0.15, BARK, 8)); around(4, (i, a) => o.push(limb([0.03, 2.5 + i * 0.15, 0], [Math.cos(a) * 1.25, 4.4 + (i % 2) * 0.5, Math.sin(a) * 1.25], 0.1, 0.04, BARK, 5)), 0.5); crown(o, 5, 2.3, 2.45, 4, 19, 1.5, SHEET.broad, [0.28, 0.4, 0.24], [0.7, 0.92, 0.58], 4); },
  // bàng: flat storeys of branches, large leaves; green all year (bangdo: the one whose leaves turn red in winter, only where somebody saw it)
  bangdo: (o) => KINDS.bang(o, winter()),
  bang: (o, red = false) => {
    const hi = red ? (t) => t < 0.36 ? [1.75, 0.34, 0.26] : t < 0.62 ? [1.5, 0.72, 0.3] : [0.84, 0.94, 0.5] : [0.96, 1.08, 0.62], lo = red ? [0.6, 0.34, 0.2] : [0.36, 0.48, 0.25]; o.push(limb([0, 0, 0], [0.05, 6.3, 0], 0.2, 0.06, ASH, 8));
    [[2.9, 2.75], [4.4, 2.25], [5.8, 1.5]].forEach(([y, r], j) => { around(5, (i, a) => o.push(limb([0.03, y - 0.42, 0], [Math.cos(a) * r * 0.82, y - 0.12, Math.sin(a) * r * 0.82], 0.065, 0.02, ASH, 4)), j); tier(o, [0, y + 0.1, 0], r * 0.94, 34 - j * 8, 1.12, SHEET.big, lo, hi, 5 + j, 0.05); tier(o, [0, y - 0.02, 0], r * 0.8, 12 - j * 2, 1.1, SHEET.broad, lo.map(v => v * 0.8), red ? [0.9, 0.5, 0.28] : [0.72, 0.86, 0.46], 15 + j, 0.02); });
  },
  // phượng: forked low, wide feathery umbrella; red flowers from May to July
  phuong: (o) => { o.push(limb([0, 0, 0], [0.12, 2, 0.05], 0.23, 0.16, ASH, 8)); around(5, (i, a) => o.push(limb([0.12, 1.85, 0.05], [Math.cos(a) * 1.1, 3.3, Math.sin(a) * 1.1], 0.11, 0.07, ASH, 5), limb([Math.cos(a) * 1.1, 3.3, Math.sin(a) * 1.1], [Math.cos(a + 0.2) * 2.5, 4.4, Math.sin(a + 0.2) * 2.5], 0.07, 0.025, ASH, 4))); const lo = [0.42, 0.54, 0.32], hi = [0.98, 1.14, 0.7]; tier(o, [0, 5.15, 0], 2.1, 16, 1.9, SHEET.feather, lo, hi, 8, 0.2); tier(o, [0, 4.75, 0], 3.35, 30, 1.95, SHEET.feather, lo, hi, 9, 0.2); tier(o, [0, 4.3, 0], 3, 16, 1.7, SHEET.feather, [0.3, 0.4, 0.24], [0.6, 0.74, 0.44], 10, 0.14); const m = month(); if (m >= 5 && m <= 7) tier(o, [0, 5.3, 0], 3.1, m === 7 ? 14 : 30, 0.95, SHEET.broad, [2.2, 0.16, 0.14], [4.4, 0.3, 0.26], 12, 0.25); },
  // đa: many stems, hanging roots, a very wide heavy crown
  da: (o) => {
    const B = [0.29, 0.25, 0.21]; o.push(limb([0, 0, 0], [0.1, 3.3, 0], 0.52, 0.36, B, 9)); around(7, (i, a) => { const r = 0.62 + hash(i, 3) * 0.3; o.push(limb([Math.cos(a) * r, 0, Math.sin(a) * r], [Math.cos(a) * 0.34, 3.1, Math.sin(a) * 0.34], 0.17, 0.12, B, 5)); }); around(6, (i, a) => o.push(limb([Math.cos(a) * 0.2, 2.7 + (i % 3) * 0.2, Math.sin(a) * 0.2], [Math.cos(a) * 3, 5.1 + (i % 2) * 0.5, Math.sin(a) * 3], 0.21, 0.06, B, 5)), 0.3);
    if (FINE) around(9, (i, a) => { const r = 1.5 + hash(i, 5) * 1.3; o.push(tube([[Math.cos(a) * r, i % 3 ? 1.7 + hash(i, 6) * 1.2 : 0, Math.sin(a) * r], [Math.cos(a + 0.05) * r, 4.7, Math.sin(a + 0.05) * r]], [0.018, 0.03], [0.34, 0.29, 0.24], 3)); }); crown(o, 6.1, 4.5, 2.6, 6, 24, 1.95, SHEET.big, [0.28, 0.38, 0.23], [0.72, 0.9, 0.55], 11);
  },
  // lim, trẻ to vừa: dense dark crown on a straight trunk
  lim: (o) => { o.push(limb([0, 0, 0], [0.04, 6, 0], 0.26, 0.15, BARK, 8)); around(5, (i, a) => o.push(limb([0.03, 3.9 + i * 0.35, 0], [Math.cos(a) * 1.4, 5.7 + i * 0.4, Math.sin(a) * 1.4], 0.09, 0.03, BARK, 4))); crown(o, 7.3, 2.5, 3.3, 5, 19, 1.6, SHEET.broad, [0.2, 0.31, 0.19], [0.54, 0.74, 0.46], 12); },
  // a clump of bamboo: canes that lean out, feathery tips hanging over
  tre: (o) => {
    const L = o.more ||= new Leaves(), first = new Leaves(), lo = [0.46, 0.56, 0.32], hi = [1, 1.12, 0.66];
    for (let i = 0; i < 15; i++) {
      const a = i * 2.39996, r = 0.17 * Math.sqrt(i), b = 1.1 + hash(i, 3) * 1.5, H = 6.4 + hash(i, 4) * 2.2, c = Math.cos(a), s = Math.sin(a), at = (t) => { const q = r + b * t ** 2.4; return [c * q, H * (t - 0.16 * t ** 5), s * q]; }, G = [0.2 + hash(i, 6) * 0.16, 0.34 + hash(i, 7) * 0.08, 0.1];
      o.push(tube((FINE ? [0, 0.35, 0.62, 0.82, 1] : [0, 0.6, 1]).map(at), FINE ? [0.045, 0.043, 0.034, 0.022, 0.008] : [0.05, 0.042, 0.012], G, FINE ? 5 : 3, 0, SHEET.skin, 0.15));
      const m = FINE ? 10 : 3; for (let j = 0; j < m; j++) { const t = 0.4 + 0.6 * (j + 0.7) / m, P = at(t), k = hash(i, j, 9), size = (FINE ? 1.15 : 1.9) * (0.75 + k * 0.45) * (1.15 - t * 0.35), w = a + (hash(i, j, 10) - 0.5) * 3, d = unit([Math.cos(w), (hash(i, j, 11) - 0.35) * 0.7, Math.sin(w)]), out = (0.15 + hash(i, j, 12) * 0.45) * (1.3 - t); P[0] += Math.cos(w + 1.3) * out; P[2] += Math.sin(w + 1.3) * out; P[1] -= size * 0.2; const q = 0.8 + k * 0.32; card(j % 3 ? L : first, P, d, k * 6.28, size, size, SHEET.blade, (p) => { const u = Math.max(0, Math.min(1, (p[1] - 2.4) / 5.6)), e = Math.min(1, 0.52 + Math.hypot(p[0], p[2]) * 0.32) * q; return [lo.map((v, z) => (v + (hi[z] - v) * u) * e), unit([p[0] * 0.5, 0.75, p[2] * 0.5])]; }); }
    }
    o.push(first.build()); mass(o, [0, 4.4, 0], [1.25, 2.1, 1.25], FINE ? 14 : 12, 1.4, SHEET.blade, [0.36, 0.45, 0.25], [0.8, 0.92, 0.52], 14, 0);
  },
  // chuối: a clump of three stems of different age with large torn leaves
  chuoi: (o) => {
    const L = new Leaves(), C = [0.86, 0.98, 0.62];
    for (const [x, z, k, n, w] of [[0, 0, 1, 9, 0.3], [0.62, 0.36, 0.72, 7, 1.7], [-0.4, 0.62, 0.42, 5, 3.9]]) { const H = 2.05 * k; o.push(tube([[x, 0, z], [x, 0.2 * k, z], [x + 0.03, H * 0.6, z], [x + 0.05, H, z]], [0.15 * k, 0.12 * k, 0.095 * k, 0.065 * k], [0.36, 0.38, 0.2], FINE ? 7 : 4, 0, SHEET.skin, 0.15)); for (let i = 0; i < n; i++) { const a = i * 2.39996 + w, young = i / n, q = 0.84 + hash(i, w, 4) * 0.3; frond(L, [x + 0.05 + Math.cos(a) * 0.04, H - 0.08 + young * 0.1, z + Math.sin(a) * 0.04], a, (1.75 + hash(i, w) * 0.45) * k * (1 - young * 0.12), 0.56 * k * (1 - young * 0.2), 0.8 + young * 1.5, 1.15 - young * 0.35, SHEET.banana, C.map(v => v * q), 0.16, 5); } } o.push(L.build());
  },
  // nhãn: a low, broad, dense crown on a short crooked trunk
  nhan: (o) => { o.push(limb([0, 0, 0], [0.12, 1.25, 0.08], 0.2, 0.16, BARK, 8)); around(4, (i, a) => o.push(limb([0.12, 1.1, 0.08], [Math.cos(a) * 1.5, 2.7 + (i % 2) * 0.4, Math.sin(a) * 1.5], 0.11, 0.04, BARK, 5)), 0.7); crown(o, 3.15, 2.7, 1.75, 6, 17, 1.35, SHEET.broad, [0.26, 0.35, 0.18], [0.76, 0.86, 0.46], 31); },
  // vải: lower still, a dark dome with coppery young shoots
  vai: (o) => { o.push(limb([0, 0, 0], [-0.08, 0.85, 0.05], 0.19, 0.16, ASH, 8)); around(5, (i, a) => o.push(limb([-0.08, 0.75, 0.05], [Math.cos(a) * 1.6, 2 + (i % 2) * 0.4, Math.sin(a) * 1.6], 0.1, 0.035, ASH, 5))); crown(o, 2.4, 2.85, 1.5, 6, 17, 1.3, SHEET.broad, [0.2, 0.3, 0.17], [0.6, 0.76, 0.42], 41); mass(o, [0, 2.6, 0], [2.7, 1.55, 2.7], 7, 0.75, SHEET.broad, [0.6, 0.4, 0.26], [1.1, 0.72, 0.42], 52, 0); },
  // mít: a stout trunk, a dense dark oval crown, a few of the big fruits hanging at the trunk
  mit: (o) => { o.push(limb([0, 0, 0], [0.05, 2.1, 0.02], 0.19, 0.14, ASH, 8)); around(4, (i, a) => o.push(limb([0.05, 1.7 + i * 0.2, 0.02], [Math.cos(a) * 0.95, 3.4 + (i % 2) * 0.4, Math.sin(a) * 0.95], 0.08, 0.03, ASH, 4)), 0.3); crown(o, 4.1, 2.05, 2.35, 5, 16, 1.25, SHEET.broad, [0.19, 0.29, 0.15], [0.56, 0.74, 0.36], 151); if (FINE) for (const [a, y, s] of [[0.6, 1.5, 1], [2.9, 1.85, 0.8], [4.6, 1.2, 0.65]]) { const g = new THREE.IcosahedronGeometry(0.17 * s, 1); g.scale(0.85, 1.35, 0.85); g.translate(0.03 + Math.cos(a) * 0.28, y, Math.sin(a) * 0.28); o.push(paint(g, SHEET.bark, 0.1, () => [0.42, 0.44, 0.16])); } },
  // xoài: short trunk, wide even dome of long hanging leaves, the young ones pale and reddish
  xoai: (o) => { o.push(limb([0, 0, 0], [0.06, 1.7, 0.03], 0.22, 0.17, BARK, 8)); around(5, (i, a) => o.push(limb([0.06, 1.5, 0.03], [Math.cos(a) * 1.45, 3.2 + (i % 2) * 0.4, Math.sin(a) * 1.45], 0.11, 0.035, BARK, 4)), 0.2); crown(o, 3.95, 2.85, 2.05, 6, 16, 1.4, SHEET.blade, [0.2, 0.3, 0.16], [0.62, 0.8, 0.4], 161); mass(o, [0, 4.35, 0], [2.6, 1.95, 2.6], 7, 0.85, SHEET.blade, [0.5, 0.42, 0.22], [1.05, 0.86, 0.44], 163, 0); },
  // muồng: a street tree with a light, open crown of fine feathers
  muong: (o) => { o.push(limb([0, 0, 0], [0.06, 3, 0.04], 0.17, 0.12, ASH, 7)); around(5, (i, a) => o.push(limb([0.06, 2.5 + i * 0.12, 0.04], [Math.cos(a) * 1.6, 4.7 + (i % 2) * 0.5, Math.sin(a) * 1.6], 0.08, 0.025, ASH, 4)), 0.2); const lo = [0.5, 0.6, 0.34], hi = [1.12, 1.24, 0.72]; around(5, (i, a) => mass(o, [Math.cos(a) * 1.35, 4.7 + (i % 2) * 0.5, Math.sin(a) * 1.35], [1.15, 0.85, 1.15], 11, 1.45, SHEET.feather, lo, hi, 21 + i, 0), 0.2); mass(o, [0, 5.6, 0], [1.6, 0.95, 1.6], 18, 1.5, SHEET.feather, lo, hi, 27, 0); },
  // muồng hoàng yến: the same light crown, yellow bunches hanging from it; full in May to July, a few of them the whole year
  hoangyen: (o) => {
    KINDS.muong(o); const m = month(), n = m >= 5 && m <= 7 ? 46 : m === 4 || m === 8 ? 30 : 22, L = o.more; for (let i = 0; i < (FINE ? n : n >> 1); i++) { const a = i * 2.39996, q = Math.sqrt((i + 0.6) / n), r = 0.5 + q * 1.95, y = 5.5 - q * q * 1.35 + (hash(i, 63) - 0.5) * 0.5, w = 0.32 * (FINE ? 1 : 1.5), h = 0.5 + hash(i, 64) * 0.5, k = 0.85 + hash(i, 65) * 0.3; for (const t of FINE ? [0, 1.57] : [0]) card(L, [Math.cos(a) * r, y - h * 0.35, Math.sin(a) * r], [Math.cos(a + t), 0, Math.sin(a + t)], 0, w, h, [SHEET.frond[0], SHEET.frond[1] + 0.25, 0.125, -0.25], () => [[4.1 * k, 2.35 * k, 0.32], unit([Math.cos(a) * 0.5, 0.8, Math.sin(a) * 0.5])]); }
  },
  // keo: slender stems in rows beside country roads, a narrow open crown of sickle leaves
  keo: (o) => { const lean = 0.35; o.push(limb([0, 0, 0], [lean * 0.5, 3.3, 0.1], 0.125, 0.09, ASH, 7), limb([lean * 0.5, 3.3, 0.1], [lean, 7.4, 0.05], 0.09, 0.03, ASH, 5)); around(5, (i, a) => o.push(limb([lean * (0.4 + i * 0.08), 2.7 + i * 0.75, 0.08], [lean * 0.7 + Math.cos(a) * 0.95, 3.7 + i * 0.85, Math.sin(a) * 0.95], 0.045, 0.015, ASH, 4)), 0.6); const lo = [0.36, 0.43, 0.24], hi = [0.84, 0.95, 0.52]; [[3.7, 1.15, 0.9, 11], [5, 1.4, 1.1, 15], [6.4, 1.2, 1.15, 13], [7.6, 0.7, 0.9, 7]].forEach(([y, r, h, n], i) => mass(o, [lean * (0.5 + i * 0.17), y, (i % 2 - 0.5) * 0.4], [r, h, r], n, 1.15, SHEET.blade, lo, hi, 91 + i, i % 2 ? 0 : 0.7)); },
  // bách tán: a straight stem with storeys of level branches, narrower and narrower towards the top
  bachtan: (o) => { const L = new Leaves(), H = 8.2, C = [0.42, 0.56, 0.36]; o.push(limb([0, 0, 0], [0, H, 0], 0.15, 0.03, BARK, 7)); for (let j = 0; j < 11; j++) { const t = j / 10, y = 1.7 + t * (H - 1.9), r = 1.95 * (1 - t) ** 0.8 + 0.16, n = t > 0.8 ? 5 : 7; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + j * 0.5, q = (0.8 + hash(i, j, 66) * 0.35) * (0.8 + t * 0.35); frond(L, [0, y, 0], a, r * (0.92 + hash(j, i, 67) * 0.16), 0.52 * (1 - t * 0.35), 0.02, -0.22, SHEET.frond, C.map(v => v * q), 0.1, 4); } } o.push(L.build()); },
  // cọ / cau lùn of the medians: a cluster of short ringed stems, broad arching feather crowns that spread over each other
  co: (o) => cluster(o, [[0, 0, 0.12, 0.05, 2.95], [0.34, 0.26, 0.42, 0.3, 2.3], [-0.3, 0.3, -0.48, 0.34, 1.75]], 5), co2: (o) => cluster(o, [[-0.16, 0, -0.36, 0.06, 2.75], [0.2, 0.1, 0.5, 0.2, 2.15]], 9),
  // cau cảnh: a dense clump of thin yellow-green canes, as in front gardens
  cauvang: (o) => { const L = new Leaves(); for (let i = 0; i < 6; i++) { const a = i * 2.39996, r = 0.13 * Math.sqrt(i), H = 0.8 + hash(i, 68) * 0.9, b = 0.2 + r, P = [Math.cos(a) * b * 1.5, H, Math.sin(a) * b * 1.5]; o.push(tube([[Math.cos(a) * r, 0, Math.sin(a) * r], [Math.cos(a) * b * 1.1, H * 0.6, Math.sin(a) * b * 1.1], P], [0.045, 0.036, 0.03], [0.5, 0.52, 0.22], FINE ? 5 : 3, 0, SHEET.skin, 0.15)); for (let j = 0; j < 6; j++) { const e = j * 1.05 + a, k = 0.85 + hash(i, j, 69) * 0.3; frond(L, P, e, 1.05 + hash(j, i, 70) * 0.35, 0.5, 1.5, 1.0, SHEET.frond, [1.0 * k, 1.08 * k, 0.5 * k], 0.3, 4); } } o.push(L.build()); },
  // vạn tuế: a stout foot and a rosette of stiff dark fronds
  vantue: (o) => { const L = new Leaves(); o.push(tube([[0, 0, 0], [0, 0.2, 0], [0, 0.42, 0]], [0.16, 0.19, 0.12], [0.2, 0.16, 0.12], 7)); for (let i = 0; i < 26; i++) { const a = i * 2.39996, t = i / 26, k = 0.72 + hash(i, 72) * 0.4; frond(L, [Math.cos(a) * 0.05, 0.4 + t * 0.06, Math.sin(a) * 0.05], a, 1.02 - t * 0.2, 0.3, 0.35 + t * 1.7, 0.75 + t * 0.35, SHEET.frond, [0.5 * k, 0.72 * k, 0.4 * k], 0.3, 4); } o.push(L.build()); },
  // clipped round bush · flowering bush · wild scrub · bougainvillea hanging over a wall 2 m high
  buitron: (o) => ball(o, 0.5, 0.56, 0.5, 0.5, [0.2, 0.3, 0.13], [0.66, 0.88, 0.42], 46, 0.3, 101), buihoa: (o) => { ball(o, 0.46, 0.44, 0.46, 0.46, [0.24, 0.32, 0.15], [0.78, 0.92, 0.46], 17, 0.4, 111); blossom(o, [0, 0.5, 0], [0.5, 0.46, 0.5], 34, 0.17, 112); },
  // a bush clipped to a smooth ball: a dark core and a shell with the picture of the leaves, which turns round exactly at every corner
  buicat: (o) => { const lo = [0.2, 0.3, 0.13], hi = [0.72, 0.94, 0.46], f = (r, w, h) => { const g = new THREE.SphereGeometry(1, w, h); g.scale(r, r * 0.95, r); g.translate(0, 0.5, 0); return g; }, k = (y) => Math.max(0, Math.min(1, y)); o.push(paint(f(0.47, FINE ? 9 : 7, FINE ? 6 : 4), SHEET.skin, 0.15, (x, y) => lo.map((v, i) => v * [0.26, 0.38, 0.14][i] * (0.6 + k(y) * 0.7)))); const s = f(0.52, 12, 8), u = s.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, 0.12 + 0.76 * tri(u.getX(i) * 12), 0.12 + 0.76 * tri(u.getY(i) * 8)); o.push(paint(s, SHEET.broad, 0.492, (x, y) => lo.map((v, i) => v + (hi[i] - v) * k(y)))); },
  // an old bougainvillea grown into a small tree, dense with flowers (hoagiay is the one that hangs over a wall)
  giay: (o) => { o.push(limb([0, 0, 0], [0.1, 1.5, 0.05], 0.15, 0.11, ASH, 7)); around(4, (i, a) => o.push(limb([0.1, 1.3, 0.05], [Math.cos(a) * 1.05, 2.5 + (i % 2) * 0.35, Math.sin(a) * 1.05], 0.07, 0.025, ASH, 4)), 0.5); const lo = [0.24, 0.32, 0.15], hi = [0.74, 0.88, 0.44]; o.push(heart([0, 2.9, 0], [1.2, 0.9, 1.2], lo, 181)); mass(o, [0, 2.9, 0], [1.8, 1.3, 1.8], 26, 1, SHEET.broad, lo, hi, 182, 0); blossom(o, [0, 2.9, 0], [1.72, 1.24, 1.72], 120, 0.46, 183); around(4, (i, a) => blossom(o, [Math.cos(a) * 1.2, 2.45 + (i % 2) * 0.4, Math.sin(a) * 1.2], [0.7, 0.6, 0.7], 18, 0.42, 184 + i), 0.2); },
  bui: (o) => { mass(o, [0, 0.62, 0], [1.25, 0.85, 1.05], 20, 1.0, SHEET.broad, [0.26, 0.34, 0.17], [0.8, 0.92, 0.46], 121, 0.6); mass(o, [0.75, 0.72, 0.35], [0.75, 0.95, 0.7], 9, 0.95, SHEET.blade, [0.36, 0.42, 0.2], [0.98, 1.02, 0.54], 122, 0); mass(o, [-0.8, 0.45, -0.3], [0.7, 0.6, 0.7], 8, 0.8, SHEET.big, [0.26, 0.36, 0.18], [0.72, 0.86, 0.44], 123, 0); },
  hoagiay: (o) => { mass(o, [0, 1.75, 0], [1.35, 0.85, 0.62], 24, 0.86, SHEET.broad, [0.24, 0.32, 0.15], [0.78, 0.92, 0.46], 131, 0.6); mass(o, [0.2, 0.95, 0.34], [1.05, 0.62, 0.22], 8, 0.8, SHEET.broad, [0.24, 0.32, 0.15], [0.66, 0.8, 0.4], 132, 0); blossom(o, [0, 1.85, 0.05], [1.42, 0.85, 0.7], 84, 0.27, 133); },
  // a young tree just planted: thin stem, small crown, held by three wooden poles
  caynon: (o) => { const W = [0.62, 0.5, 0.34]; o.push(limb([0, 0, 0], [0.03, 2.5, 0], 0.045, 0.03, ASH, 5)); around(3, (i, a) => { o.push(limb([Math.cos(a) * 0.62, 0.001, Math.sin(a) * 0.62], [Math.cos(a) * 0.05, 1.75, Math.sin(a) * 0.05], 0.03, 0.026, W, 4)); const b = a + 2.0944; o.push(limb([Math.cos(a) * 0.42, 0.62, Math.sin(a) * 0.42], [Math.cos(b) * 0.42, 0.63, Math.sin(b) * 0.42], 0.02, 0.02, W, 4)); }, 0.3); around(3, (i, a) => o.push(limb([0.03, 2.2, 0], [Math.cos(a) * 0.4, 2.9, Math.sin(a) * 0.4], 0.02, 0.01, ASH, 3))); mass(o, [0.03, 3, 0], [0.62, 0.68, 0.62], 13, 0.68, SHEET.broad, [0.36, 0.46, 0.24], [0.94, 1.04, 0.54], 141, 0); },
  // đu đủ: one bare scarred stem, star-shaped leaves on long stalks, green fruit below them
  dudu: (o) => {
    const H = 2.9, L = new Leaves(), sk = SHEET.skin; o.push(tube([[0, 0, 0], [0.02, 0.2, 0], [0.08, H * 0.55, 0.03], [0.05, H, 0.05]], [0.12, 0.095, 0.075, 0.05], [0.4, 0.39, 0.3], FINE ? 7 : 4, 0, SHEET.skin, 0.15));
    for (let i = 0; i < (FINE ? 13 : 8); i++) {
      const a = i * 2.39996, young = i / 13, up = 0.1 + young * 0.95, l = 0.95 - young * 0.35, B = [0.05, H - 0.32 + young * 0.36, 0.05], T = [B[0] + Math.cos(a) * l, B[1] + up * l * 0.75, B[2] + Math.sin(a) * l], R = 0.46 - young * 0.12, g = 0.8 + hash(i, 61) * 0.35, dark = [0.15 * g, 0.3 * g, 0.08 * g], light = [0.27 * g, 0.46 * g, 0.12 * g]; if (FINE) o.push(tube([B, T], [0.016, 0.011], [0.5, 0.58, 0.32], 3));
      for (let j = 0; j < 7; j++) { const e = a + (j - 3) * 0.78, r = R * (1 - Math.abs(j - 3) * 0.09), tip = [T[0] + Math.cos(e) * r, T[1] - 0.12 - r * 0.22, T[2] + Math.sin(e) * r], side = (s) => [T[0] + Math.cos(e + s * 0.36) * r * 0.55, T[1] - 0.02, T[2] + Math.sin(e + s * 0.36) * r * 0.55], n = unit([Math.cos(e) * 0.35, 1, Math.sin(e) * 0.35]); for (const s of [-1, 1]) { L.v(T, n, sk[0], sk[1], light); L.v(side(s), n, sk[0] + 0.1, sk[1] + 0.05, dark); L.v(tip, n, sk[0] + 0.05, sk[1] + 0.14, light); } }
    }
    o.push(L.build()); if (FINE) for (let i = 0; i < 6; i++) { const a = i * 2.1, g = new THREE.IcosahedronGeometry(0.085, 1); g.scale(0.9, 1.35, 0.9); g.translate(0.06 + Math.cos(a) * 0.12, H - 0.62 - (i % 3) * 0.13, 0.05 + Math.sin(a) * 0.12); o.push(paint(g, sk, 0.15, () => [0.3, 0.44, 0.14])); }
  },
  // trụi lá: a leafless street tree with an orange band round its trunk, as on Phố Phùng Khắc Khoan; every fork ends in thin twigs
  troila: (o) => {
    const B = [0.36, 0.31, 0.26]; o.push(limb([0, 0, 0], [0.03, 1.3, 0], 0.25, 0.175, B, 9), limb([0.03, 1.3, 0], [0.03, 1.6, 0], 0.18, 0.176, [0.72, 0.27, 0.05], 9), limb([0.03, 1.6, 0], [0, 2.7, 0], 0.17, 0.145, B, 9));
    const grow = (p, a, up, l, r, d, seed) => { const q = [p[0] + Math.cos(a) * l * Math.cos(up), p[1] + l * Math.sin(up), p[2] + Math.sin(a) * l * Math.cos(up)]; o.push(limb(p, q, r, r * 0.66, B, d > 1 ? 6 : d ? 4 : 3)); if (!d) return; for (let i = 0; i < (d === 3 ? 3 : 2); i++) grow(q, a + (i - (d === 3 ? 1 : 0.5)) * (0.75 + hash(i, seed, d) * 0.7), Math.max(0.3, Math.min(1.3, up + (hash(seed, i, d + 4) - 0.42) * 0.7)), l * (0.62 + hash(i, d, seed) * 0.2), r * 0.62, d - 1, seed * 3 + i + 1); };
    around(4, (i, a) => grow([0, 2.45 + i * 0.13, 0], a, 0.72 + hash(i, 71) * 0.4, 1.75 + hash(i, 72) * 0.35, 0.095, FINE ? 3 : 1, i + 5), 0.5); grow([0, 2.65, 0], 1.1, 1.36, 1.6, 0.12, FINE ? 3 : 2, 11);
  },
  // cau: a thin ringed trunk with a tuft of arching fronds
  cau: (o) => { const L = new Leaves(); o.push(tube([[0, 0, 0], [0.01, 0.25, 0], [0.09, 3.6, 0.02], [0.12, 7.1, 0.05]], [0.13, 0.085, 0.07, 0.06], [0.42, 0.41, 0.34], FINE ? 7 : 4, 0, SHEET.skin, 0.15), tube([[0.12, 7.05, 0.05], [0.13, 7.3, 0.05], [0.13, 7.95, 0.05]], [0.07, 0.085, 0.045], [0.3, 0.48, 0.2], FINE ? 7 : 4, 0, SHEET.skin, 0.15)); for (let i = 0; i < 11; i++) { const a = i * 2.39996, y = i / 11, c = 0.82 + hash(i, 71) * 0.3; frond(L, [0.13, 7.75 + y * 0.15, 0.05], a, 2.05 - y * 0.3, 0.86, 0.3 + y * 1.7, 1.05, SHEET.frond, [0.86 * c, 1.02 * c, 0.58 * c], 0.42, 5); } o.push(L.build()); },
  // conifer (tùng, bách tán) as beside churches and temples
  tung: (o) => {
    o.push(limb([0, 0, 0], [0, 1.4, 0], 0.13, 0.1)); const lo = [0.2, 0.31, 0.19], hi = [0.62, 0.84, 0.48], many = FINE ? 200 : 84, R = (h) => 0.08 + 1.2 * (1 - h) ** 0.82 * Math.min(1, 0.55 + h * 5), core = new THREE.ConeGeometry(0.66, 6, 9, 1, true); core.translate(0, 3.85, 0); o.push(paint(core, SHEET.skin, 0.15, (x, y) => lo.map((v, i) => v * HEART[i] * (1.6 + y * 0.2))));
    for (let i = 0; i < many; i++) {      // sprays of the upper half of the feathery rosette: they stand on their foot and lean outwards
      const h = 1 - Math.sqrt(1 - (i + 0.5) / many), a = i * 2.39996, r = R(h) * (0.72 + hash(i, 31) * 0.22), s = (0.98 - 0.42 * h) * (0.8 + hash(i, 32) * 0.4) * (FINE ? 1 : 1.4), y = 0.95 + h * 6.4, g = new THREE.PlaneGeometry(s * 0.86, s), n = new THREE.Vector3(Math.cos(a), 0.42, Math.sin(a)).normalize(); g.rotateZ((hash(i, 33) - 0.5) * 0.9); g.rotateX(0.2 + hash(i, 34) * 0.4); g.rotateY(Math.PI / 2 - a + (hash(i, 35) - 0.5) * 1.3); for (let v = 0; v < 4; v++) g.attributes.normal.setXYZ(v, n.x, n.y, n.z);
      g.translate(Math.cos(a) * r, y, Math.sin(a) * r); const t = 0.2 + h * 0.4 + hash(i, 36) * 0.4, c = lo.map((v, j) => v + (hi[j] - v) * t); o.push(paint(g, [SHEET.feather[0] + 0.125, SHEET.feather[1] + 0.25], 0.248, (X, Y) => c.map(v => v * (Y > y ? 1.15 : 0.62))));
    }
  },
  // bằng lăng, beside the class blocks: slender pale trunk, rounded crown; a few mauve tufts and some copper leaves, as in winter
  banglang: (o) => {
    const B = [0.4, 0.33, 0.25]; o.push(limb([0, 0, 0], [0.05, 2.5, 0.02], 0.13, 0.095, B)); for (let i = 0; i < 4; i++) { const a = i * 1.6 + 0.4; o.push(limb([0.05, 2.3, 0.02], [Math.cos(a) * 0.95, 3.7, Math.sin(a) * 0.95], 0.065, 0.03, B, 4)); }
    mass(o, [0, 4.35, 0], [1.75, 1.6, 1.75], 42, 1.35, SHEET.broad, [0.32, 0.44, 0.22], [0.9, 1.02, 0.5], 21, 0.7); mass(o, [0, 4.4, 0], [1.72, 1.55, 1.72], 9, 0.95, SHEET.broad, [1.1, 0.4, 0.3], [2.1, 0.62, 0.42], 23, 0);
    for (let i = 0; i < 7; i++) { const a = i * 2.39996 + 0.6, up = 0.3 + hash(i, 51) * 0.6, q = Math.sqrt(1 - up * up), h = 0.5 + hash(i, 52) * 0.16; for (const r of [0, 1.57]) { const g = new THREE.PlaneGeometry(h * 0.62, h); for (let v = 0; v < 4; v++) g.attributes.normal.setXYZ(v, Math.cos(a) * q * 0.5, 0.85, Math.sin(a) * q * 0.5); g.rotateY(a + r); g.translate(Math.cos(a) * q * 1.72, 4.42 + up * 1.62, Math.sin(a) * q * 1.72); o.push(paint(g, SHEET.feather.map(v => v + 0.13), 0.24, () => [3.1, 0.62, 8.6])); } }      // (the leaf picture is green: its paint has to turn it)
  },
  // cau vua (royal palm): smooth pale trunk swollen in the middle, green crownshaft, long arching fronds of single leaflets
  cauvua: (o) => {
    const P = [0.6, 0.58, 0.53], C = [0.2, 0.36, 0.13]; [[0, 0.27], [0.4, 0.19], [2.5, 0.235], [3.9, 0.2], [5.7, 0.135]].reduce((a, b) => { o.push(limb([0, a[0], 0], [0, b[0], 0], a[1], b[1], P, 10)); return b; });
    o.push(limb([0, 5.66, 0], [0, 5.95, 0], 0.145, 0.165, C, 8), limb([0, 5.95, 0], [0, 7.1, 0], 0.165, 0.07, C, 8), limb([0, 7, 0], [0.08, 8.5, 0.05], 0.05, 0.012, [0.32, 0.46, 0.16], 4));
    for (let i = 0; i < 16; i++) {
      const a = i * 2.39996, k = i / 15, e = 1.35 - k * 1.4, L = 3.3 + hash(i, 61) * 0.5, ca = Math.cos(a), sa = Math.sin(a), at = (t) => [L * t * (Math.cos(e) + 0.28 * Math.sin(e) * t) + 0.05, 6.98 - k * 0.22 + L * (t * Math.sin(e) - (0.42 + 0.12 * k) * t * t - 0.22 * t * t * t)], pos = [], nor = [], c = 0.55 + hash(i, 62) * 0.3 - k * 0.1;
      const V = (r, y, s) => pos.push(r * ca - s * sa, y, r * sa + s * ca), N = (r, y, s) => nor.push(r * ca - s * sa, y, r * sa + s * ca);
      for (let j = 0; j < 4; j++) { const [r0, y0] = at(j / 4), [r1, y1] = at((j + 1) / 4), w0 = 0.035 * (1 - j / 4), w1 = 0.035 * (1 - (j + 1) / 4); V(r0, y0, -w0); V(r1, y1, w1); V(r0, y0, w0); V(r0, y0, -w0); V(r1, y1, -w1); V(r1, y1, w1); for (let v = 0; v < 6; v++) N(0.2, 0.95, 0); }
      for (let j = 0; j < 20; j++) for (const s of [-1, 1]) { const t = 0.1 + j * 0.0465, [r0, y0] = at(t), [r1, y1] = at(Math.min(1, t + 0.04 - t * 0.018)), l = (0.98 - 0.25 * k) * Math.sin(Math.PI * Math.min(0.88, 0.24 + t * 0.66)) * (0.8 + hash(i, j, s + 3) * 0.4), dn = [0.8, 0.12, 0.45][(j + i) % 3]; V(r0, y0, 0); V(r1, y1, 0); V((r0 + r1) / 2 + l * (0.3 + t * 0.4), (y0 + y1) / 2 - l * dn, s * l * (1.05 - dn * 0.5 - t * 0.25)); for (let v = 0; v < 3; v++) N(0.25, 0.9, s * 0.35); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); const lit = (x, y, z) => { const q = c * (0.62 + Math.min(1, Math.hypot(x, z) / 2.4) * 0.5); return [0.15 * q, 0.31 * q, 0.07 * q]; }; o.push(paint(g, SHEET.skin, 0.15, lit));
    }
  },
};
export const STREET_KINDS = ['sau', 'xacu', 'bang', 'phuong', 'sau', 'xacu'];
/** What stands beside country roads of which nothing is known; plants that need no plainer version of their own and throw no shadow worth drawing; every name data may use. */
export const LAND_KINDS = ['keo', 'xacu', 'keo', 'muong', 'sau', 'bang'], LOW_KINDS = new Set(['buitron', 'buihoa', 'vantue', 'bui', 'hoagiay', 'buicat', 'buido']);
/** Kinds that are another one in other colours: [that kind, what its colour is multiplied with]. They need no shape and no picture of their own. */
export const DYE = { buido: ['buicat', [1.7, 0.1, 1.07]] }, isKind = (k) => Object.hasOwn(KINDS, k) || Object.hasOwn(DYE, k);
const built = new Map();
/** The shape of one tree of a kind; fine = false: the plainer one for the middle distance (about a third of the triangles). userData.cast: how much of it, from the start, is enough for its shadow. */
export function treeGeometry(kind, fine = true) {
  const key = kind + (fine ? '' : '-'); if (built.has(key)) return built.get(key);
  const o = []; FINE = fine; KINDS[kind](o); FINE = true; const more = o.more?.p.length ? o.more.build() : null, first = o.reduce((s, g) => s + g.attributes.position.count, 0), all = mergeGeometries(more ? [...o, more] : o), g = mergeVertices(all); for (const p of o) p.dispose(); more?.dispose(); all.dispose(); g.userData.cast = first; g.computeBoundingSphere(); g.computeBoundingBox(); built.set(key, g); return g;
}

/** A parked motorbike, one merged shape; the paint is the instance colour (dark parts stay dark). */
let BIKE = null;
export function bikeGeometry() {
  if (BIKE) return BIKE; const o = [], add = (g, col, p, r = [0, 0, 0]) => { g.rotateX(r[0]); g.rotateY(r[1]); g.rotateZ(r[2]); g.translate(...p); const n = g.attributes.position.count, c = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.set(col, i * 3); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); o.push(g.index ? g.toNonIndexed() : g); };
  const K = [0.03, 0.03, 0.03], P = [1, 1, 1], S = [0.5, 0.5, 0.5]; for (const x of [-0.6, 0.62]) { add(new THREE.TorusGeometry(0.24, 0.045, 5, 14), K, [x, 0.285, 0]); add(new THREE.CylinderGeometry(0.17, 0.17, 0.02, 8), S, [x, 0.285, 0], [Math.PI / 2, 0, 0]); }
  add(new THREE.BoxGeometry(0.62, 0.2, 0.2), P, [-0.38, 0.6, 0], [0, 0, 0.12]); add(new THREE.BoxGeometry(0.7, 0.09, 0.24), K, [-0.28, 0.77, 0]); add(new THREE.BoxGeometry(0.5, 0.12, 0.2), P, [0.1, 0.42, 0]); add(new THREE.BoxGeometry(0.12, 0.62, 0.3), P, [0.42, 0.68, 0], [0, 0, 0.32]); add(new THREE.BoxGeometry(0.2, 0.16, 0.2), P, [0.36, 0.98, 0]); add(new THREE.BoxGeometry(0.05, 0.04, 0.62), K, [0.32, 1.06, 0]); add(new THREE.BoxGeometry(0.34, 0.05, 0.12), P, [0.62, 0.56, 0]); add(new THREE.BoxGeometry(0.5, 0.09, 0.09), S, [-0.35, 0.3, 0.14]); add(new THREE.BoxGeometry(0.04, 0.3, 0.04), S, [-0.05, 0.16, 0.12], [0.5, 0, 0]);
  BIKE = mergeGeometries(o); return BIKE;
}
