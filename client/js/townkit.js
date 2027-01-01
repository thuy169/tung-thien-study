// Building blocks for the town outside the school (town.js, citadel.js):
//  - Mesher: one merged mesh with per-vertex colour (and atlas uv)   - canvas textures: house fronts, shop signs,
//    laterite, brick, roof tiles                                     - templeRoof: curved Vietnamese hip roof
import * as THREE from 'three';
import { TILE, COLS, ROWS, paintHouses } from './housetiles.js';

export const hash = (a, b = 0, c = 0) => { const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return s - Math.floor(s); };
export const lerp2 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
export const polyArea = (r) => { let a = 0; for (let i = 0; i < r.length; i++) { const p = r[i], n = r[(i + 1) % r.length]; a += p[0] * n[1] - n[0] * p[1]; } return a / 2; };
export const centroid = (r) => r.reduce((s, p) => [s[0] + p[0] / r.length, s[1] + p[1] / r.length], [0, 0]);
const _c = new THREE.Color(), LIN = new Map();      // LIN: colours worked out before (a place asks for the same few some ten thousand times)
/** '#rrggbb' → linear factors for the vertex colours; [r, g, b] passes through (values above 1 make a skin lighter than it is). */
export const lin = (hex) => { if (Array.isArray(hex)) return hex; let v = LIN.get(hex); if (!v) { _c.set(hex); LIN.set(hex, v = [_c.r, _c.g, _c.b]); } return [v[0], v[1], v[2]]; };

/** Flat areas that may overlap: a number 0 … n-1 for each of them, so that two that touch hardly ever have the same one (drawn a millimetre apart they do not flicker). pad: how far they reach beyond the outline. */
export function shelvesOf(rings, n, pad = 0) {
  const G = new Map(), out = []; for (const r of rings) { const X = r.map(p => p[0]), Z = r.map(p => p[1]), b = [Math.min(...X) - pad, Math.max(...X) + pad, Math.min(...Z) - pad, Math.max(...Z) + pad], used = new Array(n).fill(0), seen = new Set(), i = out.length, K = []; for (let x = Math.floor(b[0] / 20); x <= Math.floor(b[1] / 20); x++) for (let z = Math.floor(b[2] / 20); z <= Math.floor(b[3] / 20); z++) { const k = x + ',' + z; K.push(k); for (const e of G.get(k) || []) if (!seen.has(e)) { seen.add(e); if (e.b[0] < b[1] && e.b[1] > b[0] && e.b[2] < b[3] && e.b[3] > b[2]) used[out[e.i]]++; } } out.push(used.indexOf(Math.min(...used))); const e = { b, i }; for (const k of K) G.has(k) ? G.get(k).push(e) : G.set(k, [e]); }
  return out;
}
export class Mesher {
  constructor() { this.p = []; this.n = []; this.u = []; this.c = []; }
  get count() { return this.p.length / 9; }
  /** Triangle; `face` (a direction) flips it so that it looks that way. */
  tri(a, b, c, ua, ub, uc, col, face) {
    let nx = (b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), ny = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]), nz = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    const L = Math.hypot(nx, ny, nz) || 1; nx /= L; ny /= L; nz /= L;
    if (face && nx * face[0] + ny * face[1] + nz * face[2] < 0) { [b, c] = [c, b]; [ub, uc] = [uc, ub]; nx = -nx; ny = -ny; nz = -nz; }
    this.p.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
    for (let i = 0; i < 3; i++) { this.n.push(nx, ny, nz); this.c.push(col[0], col[1], col[2]); }
    this.u.push(ua[0], ua[1], ub[0], ub[1], uc[0], uc[1]);
  }
  /** Quad a,b = bottom left/right, c,d = top right/left (counter-clockwise seen from the front). uv = [u0,v0,u1,v1]. */
  quad(a, b, c, d, uv, col, face) {
    const [u0, v0, u1, v1] = uv || [0, 0, 1, 1];
    this.tri(a, b, c, [u0, v0], [u1, v0], [u1, v1], col, face); this.tri(a, c, d, [u0, v0], [u1, v1], [u0, v1], col, face);
  }
  /** Flat polygon (xz points) at height y, looking up; uv in metres / tile. */
  poly(pts, y, col, tile = 1, holes = []) {
    const tris = THREE.ShapeUtils.triangulateShape(pts.map(p => new THREE.Vector2(p[0], p[1])), holes.map(h => h.map(p => new THREE.Vector2(p[0], p[1]))));
    const all = [...pts, ...holes.flat()], V = (i) => [all[i][0], y, all[i][1]], U = (i) => [all[i][0] / tile, all[i][1] / tile];
    for (const t of tris) this.tri(V(t[0]), V(t[1]), V(t[2]), U(t[0]), U(t[1]), U(t[2]), col, [0, 1, 0]);
  }
  /** One corner with its own normal, uv and colour (three of them make a triangle, counter-clockwise seen from the front). */
  vert(p, n, u, c) { this.p.push(p[0], p[1], p[2]); this.n.push(n[0], n[1], n[2]); this.u.push(u[0], u[1]); this.c.push(c[0], c[1], c[2]); }
  /** Curved surface fn(s, t) → [x, y, z], s and t from 0 to 1, with smooth normals. It looks towards `face`, or away from the point `from`.
   *  uv(s, t) and col may be functions of s, t as well. */
  grid(fn, nu, nv, { col = [1, 1, 1], uv = (s, t) => [s, t], face = null, from = null } = {}) {
    const W = nu + 1, P = [], U = [], C = [], sub = (a, b) => [b[0] - a[0], b[1] - a[1], b[2] - a[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { P.push(fn(i / nu, j / nv)); U.push(uv(i / nu, j / nv)); C.push(typeof col === 'function' ? col(i / nu, j / nv) : col); }
    let sum = 0;
    const N = P.map((p, k) => {
      const i = k % W, j = (k - i) / W, row = (q) => sub(P[q * W + Math.max(0, i - 1)], P[q * W + Math.min(nu, i + 1)]), b = sub(P[Math.max(0, j - 1) * W + i], P[Math.min(nv, j + 1) * W + i]);
      let n = cross(row(j), b), l = Math.hypot(...n); if (l < 1e-7) { n = cross(row(j ? j - 1 : 1), b); l = Math.hypot(...n); } if (l < 1e-9) return [0, 1, 0];
      n = n.map(v => v / l); const w = face || (from ? sub(from, p) : null); if (w) sum += n[0] * w[0] + n[1] * w[1] + n[2] * w[2]; return n;
    });
    const back = sum < 0; if (back) for (const n of N) { n[0] = -n[0]; n[1] = -n[1]; n[2] = -n[2]; }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * W + i, b = a + 1, c = b + W, d = a + W; for (const k of back ? [a, c, b, a, d, c] : [a, b, c, a, c, d]) this.vert(P[k], N[k], U[k], C[k]); }
  }
  /** Ribbon along a polyline (roads, paths) with round joints. */
  ribbon(line, w, y, col, tile = 6) {
    const U = (p) => [p[0] / tile, p[2] / tile], up = [0, 1, 0];
    for (let i = 0; i < line.length - 1; i++) {
      const a = line[i], b = line[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz); if (L < 0.01) continue;
      const ox = -dz / L * w / 2, oz = dx / L * w / 2, P = [[a[0] + ox, y, a[1] + oz], [b[0] + ox, y, b[1] + oz], [b[0] - ox, y, b[1] - oz], [a[0] - ox, y, a[1] - oz]];
      this.tri(P[0], P[1], P[2], U(P[0]), U(P[1]), U(P[2]), col, up); this.tri(P[0], P[2], P[3], U(P[0]), U(P[2]), U(P[3]), col, up);
    }
    for (const r of line) for (let k = 0; k < 8; k++) {
      const a0 = k * Math.PI / 4, a1 = a0 + Math.PI / 4, A = [r[0], y, r[1]], B = [r[0] + Math.cos(a0) * w / 2, y, r[1] + Math.sin(a0) * w / 2], C = [r[0] + Math.cos(a1) * w / 2, y, r[1] + Math.sin(a1) * w / 2];
      this.tri(A, B, C, U(A), U(B), U(C), col, up);
    }
  }
  /** Upright box on the ground plan: centre, axis (dx,dz), half sizes along / across it, from y0 to y1. Five faces (no bottom). */
  box(cx, cz, dx, dz, hu, hv, y0, y1, col, top = col) {
    const L = Math.hypot(dx, dz) || 1; dx /= L; dz /= L; const nx = -dz, nz = dx;
    const K = [[-hu, -hv], [hu, -hv], [hu, hv], [-hu, hv]].map(([u, v]) => [cx + dx * u + nx * v, cz + dz * u + nz * v]);
    for (let i = 0; i < 4; i++) { const a = K[i], b = K[(i + 1) % 4], m = [(a[0] + b[0]) / 2 - cx, 0, (a[1] + b[1]) / 2 - cz]; this.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], null, col, m); }
    this.quad([K[0][0], y1, K[0][1]], [K[1][0], y1, K[1][1]], [K[2][0], y1, K[2][1]], [K[3][0], y1, K[3][1]], null, top, [0, 1, 0]);
  }
  build(mat, { cast = true, receive = true } = {}) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.computeBoundingSphere();
    const m = new THREE.Mesh(g, mat); m.castShadow = cast; m.receiveShadow = receive; m.matrixAutoUpdate = false; m.updateMatrix();
    this.p = this.n = this.u = this.c = null;
    return m;
  }
}

/** A big mesh in squares of 90 m, so that what lies behind the viewer, or outside the shadow map, is not drawn; the thin rest stays together. */
export function tiles(m, size = 90, most = 24000, least = 2400) {
  const { p, n, u, c } = m, N = p.length / 3; if (N <= most) return [m]; const M = new Map();
  for (let i = 0; i < N; i += 3) {
    const a = i * 3, k = Math.floor((p[a] + p[a + 3] + p[a + 6]) / 3 / size) * 4099 + Math.floor((p[a + 2] + p[a + 5] + p[a + 8]) / 3 / size); let q = M.get(k); if (!q) M.set(k, q = new Mesher());
    for (let j = a; j < a + 9; j++) { q.p.push(p[j]); q.n.push(n[j]); q.c.push(c[j]); } for (let j = i * 2; j < i * 2 + 6; j++) q.u.push(u[j]);
  }
  const big = [], few = []; for (const q of M.values()) (q.p.length / 3 < least ? few : big).push(q); if (few.length) { const r = few.shift(); for (const q of few) for (const k of ['p', 'n', 'u', 'c']) for (const v of q[k]) r[k].push(v); big.push(r); }
  return big.length < 2 ? [m] : big;
}
/** The same material for things drawn many times at once (InstancedMesh): whenever one material goes from single meshes to these and back, three.js looks for its program again, in every picture. All its values are those of the first. */
const MANY = new WeakMap(); export const many = (m) => { let t = MANY.get(m); if (!t) { t = Object.create(m, { id: { value: new THREE.Material().id }, version: { get: () => m.version, set: (v) => { m.version = v; } } }); MANY.set(m, t); } return t; };
export const MANYSHADE = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });      // their shadows (only for materials without holes)

// ------------------------------------------------------------------ canvas textures
export function canvasTex(w, h, draw, { repeat = false, srgb = true } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
/** uv rectangle of a house-front tile (see FRONT below; the larger pictures of the same texture: housetiles.js). */
export function tileUV(i) { const c = i % COLS, r = Math.floor(i / COLS), e = 0.003, f = 0.0024; return [c / COLS + e, 1 - (r + 1) / ROWS + f, (c + 1) / COLS - e, 1 - r / ROWS - f]; }
export const FRONT = { blank: 0, glass: 1, shutter: 2, balconyDoor: 3, shopOpen: 4, shopGlass: 5, shopShut: 6, door: 7, small: 8, aircon: 9, office: 10, entrance: 11, market: 12, breeze: 13, stained: 14, flowers: 15, eatery: 16, garage: 17, clothes: 18, salon: 19, clinic: 20, desk: 21, bakery: 22, gadgets: 23 };
/** What is seen inside an open or glazed shop, by its sign (index into SIGNS); shops not listed show shelves of goods. */
export const INSIDE = { 1: 16, 2: 16, 11: 16, 10: 16, 37: 16, 41: 16, 46: 16, 8: 17, 39: 17, 47: 17, 48: 17, 51: 17, 58: 17, 60: 16, 55: 21, 57: 21, 61: 21, 65: 21, 66: 21, 67: 21, 6: 18, 35: 18, 40: 18, 4: 19, 32: 19, 3: 20, 20: 20, 21: 20, 22: 20, 13: 21, 23: 21, 26: 21, 27: 21, 30: 21, 44: 21, 45: 21, 7: 22, 14: 22, 15: 22, 19: 22, 34: 22, 53: 22, 5: 23, 18: 23, 28: 23, 31: 23, 38: 23, 70: 23, 71: 21, 72: 16, 73: 23, 78: 18, 80: 23, 82: 18, 85: 20, 86: 20, 87: 21, 90: 17, 91: 17, 92: 17, 94: 21, 96: 19, 98: 21, 99: 23, 100: 16, 101: 22, 102: 20, 104: 17, 105: 19, 106: 19, 107: 16, 108: 18, 110: 16, 111: 22, 113: 18 };

/**
 * One texture with every kind of bay of a Vietnamese town house (one bay ≈ 2.4 m wide, one storey high).
 * Where the texture is transparent the wall shows its own paint colour (see frontMaterial).
 */
export function frontAtlas(paint = (draw) => canvasTex(TILE * COLS, TILE * ROWS, draw)) {      // paint: night.js lets the same painters paint where it shines at night
  return paint((g) => {
    const S = TILE, R = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    const slab = () => { R('rgba(196,190,178,0.016)', 0, 0, S, S); R('rgba(0,0,0,0.16)', 0, 0, S, 5); R('rgba(255,255,255,0.16)', 0, 5, S, 4); R('rgba(0,0,0,0.07)', 0, 9, S, 3); };
    const glass = (x, y, w, h, dark = 0) => { const gr = g.createLinearGradient(0, y, 0, y + h); (dark ? ['#5d6f79', '#36434b', '#1c2429'] : ['#93a8b3', '#5f737e', '#2f3b43']).forEach((c, i) => gr.addColorStop(i / 2, c)); g.fillStyle = gr; g.fillRect(x, y, w, h); if (w > 60) for (let i = 0; i < 4; i++) R(`rgba(222,210,184,${0.16 + (i % 2) * 0.1})`, x + w * (0.02 + i * 0.07), y, w * 0.07, h); g.fillStyle = 'rgba(255,255,255,0.10)'; g.beginPath(); g.moveTo(x + w * 0.5, y); g.lineTo(x + w * 0.72, y); g.lineTo(x + w * 0.4, y + h); g.lineTo(x + w * 0.18, y + h); g.fill(); R('rgba(0,0,0,0.34)', x, y, w, 3); R('rgba(0,0,0,0.2)', x, y, 3, h); };
    const frame = (c, x, y, w, h, t = 5) => { g.strokeStyle = c; g.lineWidth = t; g.strokeRect(x + t / 2, y + t / 2, w - t, h - t); };
    const sill = (x, y, w) => { R('#d3cec2', x - 8, y, w + 16, 8); R('rgba(255,255,255,0.35)', x - 8, y, w + 16, 2); R('rgba(0,0,0,0.26)', x - 8, y + 8, w + 16, 4); for (let i = 0; i < 6; i++) { const X = x + hash(i, x, 5) * w, l = 16 + hash(i, w, 6) * 40, gr = g.createLinearGradient(0, y + 12, 0, y + 12 + l); gr.addColorStop(0, 'rgba(60,52,42,0.22)'); gr.addColorStop(1, 'rgba(60,52,42,0)'); g.fillStyle = gr; g.fillRect(X, y + 12, 3 + hash(i, 7) * 5, l); } };
    const lintel = (x, y, w) => { R('rgba(0,0,0,0.20)', x - 4, y - 7, w + 8, 7); };
    const stains = (n, seed) => { for (let i = 0; i < n; i++) { const x = hash(i, seed) * S, w = 4 + hash(i, seed, 2) * 14, h = 30 + hash(i, seed, 3) * 120; const gr = g.createLinearGradient(0, 10, 0, 10 + h); gr.addColorStop(0, 'rgba(70,60,45,0.13)'); gr.addColorStop(1, 'rgba(70,60,45,0)'); g.fillStyle = gr; g.fillRect(x, 10, w, h); } };
    const room = (a, b) => { R('#8f9499', 8, 10, 240, 26); for (let y = 13; y < 34; y += 5) R('rgba(0,0,0,0.25)', 8, y, 240, 2); const gr = g.createLinearGradient(0, 36, 0, 256); gr.addColorStop(0, a); gr.addColorStop(1, b); g.fillStyle = gr; g.fillRect(14, 36, 228, 220); R('rgba(255,248,214,0.75)', 70, 42, 116, 6); };
    const glassDoor = () => { let q = g.createLinearGradient(0, 36, 0, 256); for (const [k, c] of [[0, 'rgba(10,10,12,0.42)'], [0.22, 'rgba(10,10,12,0.06)'], [0.8, 'rgba(10,10,12,0)'], [1, 'rgba(10,10,12,0.30)']]) q.addColorStop(k, c); g.fillStyle = q; g.fillRect(14, 36, 228, 220); R('rgba(200,225,240,0.07)', 14, 36, 228, 220); R('rgba(210,216,220,0.85)', 126, 36, 4, 220); R('rgba(255,255,255,0.14)', 34, 36, 16, 220); };
    const tiles = [
      () => { slab(); },
      () => { slab(); lintel(58, 62, 140); R('#f4f2ec', 58, 62, 140, 136); glass(66, 70, 124, 120); R('#f4f2ec', 125, 70, 6, 120); R('#f4f2ec', 66, 106, 124, 5); sill(58, 198, 140); },
      () => { slab(); lintel(56, 52, 144); R('#efe6cf', 56, 52, 144, 156); for (const x of [62, 130]) { R('#2f6b4f', x, 58, 64, 144); for (let y = 62; y < 200; y += 9) R('rgba(0,0,0,0.28)', x + 4, y, 56, 3); frame('#24553e', x, 58, 64, 144, 4); } sill(56, 208, 144); },
      () => { slab(); lintel(46, 40, 164); R('#efece4', 46, 40, 164, 216); glass(54, 48, 148, 44, 1); for (const x of [54, 130]) { glass(x, 98, 72, 158, 1); frame('#5a4636', x, 98, 72, 158, 6); R('#c9b27a', x === 54 ? 116 : 134, 176, 6, 22); } },
      () => { R('#8f9499', 8, 10, 240, 26); for (let y = 13; y < 34; y += 5) R('rgba(0,0,0,0.25)', 8, y, 240, 2); const gr = g.createLinearGradient(0, 36, 0, 256); gr.addColorStop(0, '#1d1a18'); gr.addColorStop(1, '#4a4038'); g.fillStyle = gr; g.fillRect(14, 36, 228, 220); const C = ['#e53935', '#fdd835', '#43a047', '#1e88e5', '#fb8c00', '#8e24aa', '#f5f5f5', '#00acc1']; R('rgba(255,236,170,0.55)', 60, 42, 136, 5); for (let r = 0; r < 4; r++) { R('#8d8272', 84, 82 + r * 26, 150, 3); for (let i = 0; i < 18; i++) { const h = 8 + hash(i, r) * 11, w = 5 + hash(i, r, 2) * 3; g.globalAlpha = 0.72; R(C[Math.floor(hash(i, r, 3) * 8)], 86 + i * 8.2, 82 + r * 26 - h, w, h); g.globalAlpha = 1; } } for (let i = 0; i < 5; i++) for (let k = 0; k < 7; k++) { g.globalAlpha = 0.85; R(C[(i * 3 + Math.floor(k / 3)) % 8], 20 + i * 11, 46 + k * 15, 9, 12); g.globalAlpha = 1; } R('#7b5b3f', 14, 196, 120, 60); R('#a07a55', 14, 192, 124, 6); for (let i = 0; i < 6; i++) { g.fillStyle = ['#e9dfc8', '#d9c7a0', '#f3efe6'][i % 3]; g.beginPath(); g.ellipse(154 + i * 15, 236 - (i % 2) * 5, 11, 17, 0, 0, 7); g.fill(); } R('#1e88e5', 148, 176, 40, 26); R('#e53935', 194, 178, 40, 24); R('rgba(255,255,255,0.4)', 150, 184, 36, 5); },
      () => { R('#c9ced3', 10, 16, 236, 240); glass(18, 24, 106, 60); glass(132, 24, 106, 60); glass(18, 92, 106, 164); glass(132, 92, 106, 164); R('#aeb4ba', 124, 16, 8, 240); R('#e6e9ec', 112, 170, 6, 30); R('#e6e9ec', 138, 170, 6, 30); R('#d32f2f', 30, 110, 60, 34); R('#fff', 36, 120, 48, 5); R('#fff', 36, 131, 34, 5); R('#fbc02d', 150, 36, 70, 30); },
      () => { R('#8a9298', 10, 14, 236, 242); for (let y = 16; y < 256; y += 8) { R('rgba(255,255,255,0.18)', 10, y, 236, 2); R('rgba(0,0,0,0.13)', 10, y + 4, 236, 2); R('rgba(0,0,0,0.32)', 10, y + 6, 236, 2); } R('#5f6870', 10, 14, 236, 14); const gr = g.createLinearGradient(0, 180, 0, 256); gr.addColorStop(0, 'rgba(84,70,50,0)'); gr.addColorStop(1, 'rgba(84,70,50,0.42)'); g.fillStyle = gr; g.fillRect(10, 180, 236, 76); stains(8, 9); R('#3c4248', 118, 232, 20, 12); R('#b9bec1', 125, 236, 6, 5); },
      () => { slab(); lintel(66, 50, 124); R('#e8dfc8', 66, 50, 124, 206); glass(74, 58, 108, 34, 1); for (const x of [74, 130]) { R('#7a4a28', x, 98, 52, 158); frame('#5b3418', x, 98, 52, 158, 4); R('rgba(0,0,0,0.2)', x + 8, 108, 36, 60); R('rgba(0,0,0,0.2)', x + 8, 178, 36, 66); } R('#d9b65a', 124, 176, 8, 10); },
      () => { slab(); lintel(88, 92, 80); R('#efede6', 88, 92, 80, 72); glass(94, 98, 68, 60, 1); for (let x = 104; x < 160; x += 12) R('#3a3d42', x, 98, 3, 60); sill(88, 164, 80); },
      () => { slab(); lintel(40, 70, 80); R('#efede6', 40, 70, 80, 80); glass(46, 76, 68, 68, 1); R('#efede6', 78, 76, 4, 68); sill(40, 150, 80); R('#eef0f1', 150, 168, 76, 50); R('rgba(0,0,0,0.25)', 150, 218, 76, 5); g.fillStyle = '#8f979d'; g.beginPath(); g.arc(188, 193, 18, 0, 7); g.fill(); g.fillStyle = '#d5dade'; g.beginPath(); g.arc(188, 193, 5, 0, 7); g.fill(); R('#9aa1a6', 226, 150, 4, 106); },
      () => { slab(); R('rgba(0,0,0,0.12)', 0, 214, S, 5); lintel(26, 56, 204); R('#dcdcd6', 26, 56, 204, 150); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) glass(33 + i * 65, 63 + j * 70, 59, 64, 1); R('#c7c7c0', 20, 206, 216, 10); },
      () => { slab(); R('#b8bcc0', 16, 44, 224, 14); R('rgba(0,0,0,0.3)', 16, 58, 224, 6); R('#cfd3d6', 40, 64, 176, 192); glass(48, 72, 78, 184, 1); glass(130, 72, 78, 184, 1); R('#e8eaec', 118, 150, 5, 36); R('#e8eaec', 133, 150, 5, 36); },
      // market stall: sloping crates of fruit and greens, bags on hooks, a scale
      () => { room('#3a342c', '#6f6656'); for (let i = 0; i < 9; i++) { const x = 24 + i * 24, h = 22 + hash(i, 641) * 26; R('#8d8474', x + 6, 48, 1.5, 12); g.globalAlpha = 0.8; R(['#d9d3c4', '#c9a24a', '#a8c08a', '#c86a5a', '#dfe6e8'][i % 5], x, 58, 15, h); g.globalAlpha = 1; } const C = [['#d8611f', '#e98a3a'], ['#5f8f3a', '#86ad55'], ['#c7392f', '#e06050'], ['#e2b32a', '#f0cf60'], ['#efe8d8', '#cfc4a8'], ['#6b3f7a', '#8f62a0'], ['#4a7a34', '#6f9f4a']]; for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) { const x = 16 + i * 45, y = 122 + r * 44, c = C[Math.floor(hash(i, r, 642) * 7)]; R('#5d4630', x, y + 24, 43, 17); R('#8f6d48', x, y + 24, 43, 4); for (let k = 0; k < 26; k++) { g.fillStyle = c[k % 2]; g.beginPath(); g.ellipse(x + 4 + hash(k, i * 9 + r, 643) * 35, y + 7 + hash(k, i * 9 + r, 644) * 17, 5.5, 4.6, 0, 0, 7); g.fill(); } } R('#b9bec1', 176, 96, 34, 6); R('#2c3a44', 184, 102, 18, 16); },
      // screen of breeze blocks, 24 cm each; the blocks are the vertex colour
      () => { slab(); const w = S / 10, h = S / 14; for (let r = 0; r < 14; r++) for (let c = 0; c < 10; c++) { const x = c * w, y = r * h; R('#24272a', x + 4, y + 3, w - 8, h - 6); R('rgba(255,255,255,0.16)', x + 1, y + h - 2.5, w - 2, 1.5); R('rgba(0,0,0,0.30)', x, y, w, 1.2); R('rgba(0,0,0,0.30)', x, y, 1.2, h); g.strokeStyle = '#a7a297'; g.lineWidth = 3.4; g.beginPath(); g.moveTo(x + 4, y + 3); g.lineTo(x + w - 4, y + h - 3); g.moveTo(x + w - 4, y + 3); g.lineTo(x + 4, y + h - 3); g.stroke(); } stains(8, 645); },
      () => { slab(); stains(9, 3); const gr = g.createLinearGradient(0, 200, 0, 256); gr.addColorStop(0, 'rgba(70,84,48,0)'); gr.addColorStop(1, 'rgba(70,84,48,0.30)'); g.fillStyle = gr; g.fillRect(0, 200, S, 56); },
      () => { slab(); lintel(58, 62, 140); R('#f4f2ec', 58, 62, 140, 120); glass(66, 70, 124, 104); R('#f4f2ec', 125, 70, 6, 104); R('#8a5a3c', 52, 182, 152, 22); for (let i = 0; i < 16; i++) { g.fillStyle = i % 3 ? '#3f8a3a' : '#2f6e2c'; g.beginPath(); g.arc(58 + i * 9.5, 180 - (i % 4) * 4, 9, 0, 7); g.fill(); } for (let i = 0; i < 7; i++) { g.fillStyle = i % 2 ? '#e53935' : '#fdd835'; g.beginPath(); g.arc(64 + i * 21, 172 - (i % 3) * 5, 4, 0, 7); g.fill(); } R('rgba(0,0,0,0.2)', 52, 204, 152, 4); },
      // eating place: menu board, steel tables with plastic stools
      () => { room('#5a4a38', '#a08a68'); R('#f4e9c8', 28, 60, 86, 44); for (let i = 0; i < 4; i++) R('#9a2a1a', 34, 66 + i * 9, 40 + (i * 17) % 34, 4); R('#c62828', 138, 60, 84, 30); R('#fff3c0', 146, 70, 66, 8); for (const [x, y] of [[26, 178], [138, 178], [80, 206]]) { R('#d7dde0', x, y, 92, 7); R('#8f979c', x + 8, y + 7, 5, 40); R('#8f979c', x + 79, y + 7, 5, 40); for (const k of [-8, 26, 60]) { const X = x + k + 10; R(k === 26 ? '#1e88e5' : '#e53935', X, y + 22, 22, 6); R('rgba(0,0,0,0.35)', X + 2, y + 28, 3, 16); R('rgba(0,0,0,0.35)', X + 17, y + 28, 3, 16); } R('#fff', x + 18, y - 8, 14, 8); R('#c62828', x + 50, y - 14, 6, 14); } glassDoor(); },
      // motorbikes: two in the shop, tyres on the wall
      () => { room('#4c5256', '#8a9094'); g.lineWidth = 7; for (let i = 0; i < 4; i++) { g.strokeStyle = '#17191b'; g.beginPath(); g.arc(50 + i * 50, 84, 18, 0, 7); g.stroke(); } for (const [x, c] of [[62, '#c62828'], [166, '#1565c0']]) { g.strokeStyle = '#141516'; g.lineWidth = 8; for (const k of [-32, 32]) { g.beginPath(); g.arc(x + k, 222, 17, 0, 7); g.stroke(); } g.fillStyle = c; g.beginPath(); g.moveTo(x - 38, 196); g.lineTo(x - 8, 190); g.lineTo(x + 10, 204); g.lineTo(x + 24, 172); g.lineTo(x + 38, 206); g.lineTo(x + 6, 222); g.lineTo(x - 32, 214); g.fill(); R('#1c1c1c', x - 36, 184, 38, 8); R('#cfd4d8', x + 14, 166, 22, 5); } glassDoor(); },
      // clothes: rails and two dummies
      () => { room('#d9d4cc', '#f4f1ea'); const C = ['#c2185b', '#37474f', '#f5f5f5', '#fbc02d', '#1976d2', '#8d6e63', '#e57373', '#26a69a']; for (const y of [66, 144]) { R('#777', 24, y, 208, 3); for (let i = 0; i < 14; i++) R(C[(i * 3 + y) % 8], 26 + i * 15, y + 4, 12, 48 + (i % 3) * 5); } for (const [x, c] of [[78, '#c62828'], [178, '#263238']]) { g.fillStyle = '#e9d8c4'; g.beginPath(); g.arc(x, 128, 9, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.moveTo(x - 18, 142); g.lineTo(x + 18, 142); g.lineTo(x + 24, 216); g.lineTo(x - 24, 216); g.fill(); R('#e9d8c4', x - 9, 216, 6, 30); R('#e9d8c4', x + 3, 216, 6, 30); } glassDoor(); },
      // hair and beauty: mirrors with lamps, swivel chairs
      () => { room('#e6ddd2', '#f7f2ea'); for (const x of [36, 104, 172]) { R('#fff6d0', x - 4, 66, 56, 92); R('#9fb6c2', x, 70, 48, 84); R('rgba(255,255,255,0.4)', x + 8, 70, 8, 84); R('#6d4c41', x - 4, 160, 56, 7); R('#23262a', x + 8, 176, 32, 36); R('#23262a', x + 2, 206, 44, 12); R('#9aa1a6', x + 21, 218, 6, 24); } glassDoor(); },
      // pharmacy, surgery: white shelves with boxes, counter with a green cross
      () => { room('#dfe9ea', '#f6fbfb'); for (let r = 0; r < 4; r++) { R('#fff', 22, 86 + r * 28, 212, 4); for (let i = 0; i < 17; i++) R(['#fff', '#8ecae6', '#a5d6a7', '#ffcc80', '#ef9a9a'][(i * 3 + r) % 5], 24 + i * 12.3, 68 + r * 28 + (i % 2) * 3, 9, 18 - (i % 2) * 3); } R('#f8fbfb', 22, 196, 212, 60); R('#b7c9cb', 22, 196, 212, 5); R('#1b8a4b', 118, 208, 20, 40); R('#1b8a4b', 108, 218, 40, 20); glassDoor(); },
      // office, bank, print shop: counter, screens, seats
      () => { room('#cfd6db', '#eef2f4'); R('#0d47a1', 40, 62, 176, 26); R('#fff', 60, 71, 136, 7); R('#7a5a3c', 24, 172, 208, 60); R('#5c4028', 24, 172, 208, 6); for (const x of [44, 108, 172]) { R('#20262b', x, 142, 40, 27); R('#7fb4d8', x + 3, 145, 34, 20); R('#c9a88a', x + 12, 118, 14, 16); R('#37474f', x + 6, 134, 26, 8); } glassDoor(); },
      // cakes, sweets, gold: lit show cases
      () => { room('#6a4a32', '#c9a070'); for (let r = 0; r < 3; r++) { R('#fff4cf', 26, 62 + r * 34, 204, 28); for (let i = 0; i < 9; i++) { R(['#e8a24a', '#f7e3b0', '#d96b7c', '#8d5a34'][(i + r) % 4], 32 + i * 22, 74 + r * 34, 16, 14); R('#fff', 32 + i * 22, 71 + r * 34, 16, 4); } } R('#e9edef', 22, 180, 212, 66); R('#fff1bf', 28, 186, 200, 34); for (let i = 0; i < 8; i++) R(['#c98a3a', '#f4d9a0', '#f0a0b0'][i % 3], 34 + i * 24, 200, 18, 18); glassDoor(); },
      // phones, computers, glasses, cosmetics: lit wall panels and glass counters
      () => { room('#dfe5ea', '#ffffff'); for (const x of [26, 98, 170]) { R('#1565c0', x, 62, 60, 16); R('#fff', x + 8, 68, 44, 4); for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) { R('#1b1f24', x + 3 + i * 15, 86 + r * 28, 10, 20); R(['#64b5f6', '#ffb74d', '#ba68c8', '#81c784'][(i + r) % 4], x + 5 + i * 15, 89 + r * 28, 6, 13); } } R('#cfe0ea', 22, 186, 212, 34); R('#f4f7f9', 22, 220, 212, 30); for (let i = 0; i < 11; i++) R('#2a2f35', 30 + i * 18, 196, 11, 16); glassDoor(); },
    ];
    g.clearRect(0, 0, S * COLS, S * ROWS);
    paintHouses(g, hash);
    tiles.forEach((fn, i) => { g.save(); g.translate((i % COLS) * S, Math.floor(i / COLS) * S); g.beginPath(); g.rect(0, 0, S, S); g.clip(); fn(); g.restore(); });
  });
}
/** Wall paint comes from the vertex colour; the atlas is laid over it where it is opaque. */
export function frontMaterial(map) {
  const m = new THREE.MeshStandardMaterial({ map, vertexColors: true, roughness: 0.88, name: 'townFront' });
  m.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <map_fragment>', '#ifdef USE_MAP\n vec4 townTex = texture2D( map, vMapUv );\n#endif')
      .replace('#include <color_fragment>', '#include <color_fragment>\n#ifdef USE_MAP\n diffuseColor.rgb = mix( diffuseColor.rgb, townTex.rgb, townTex.a );\n#endif');
  };
  m.customProgramCacheKey = () => 'townFront';
  return m;
}
export const SIGNS = [['TẠP HÓA THANH HÀ', '#c62828', '#fff'], ['PHỞ BÒ GIA TRUYỀN', '#f9a825', '#7a1010'], ['CAFÉ GÓC PHỐ', '#3e2723', '#ffe0b2'], ['NHÀ THUỐC TÂM AN', '#1b8a4b', '#fff'], ['CẮT TÓC NAM NỮ', '#1565c0', '#fff'], ['ĐIỆN THOẠI · PHỤ KIỆN', '#111827', '#fdd835'], ['THỜI TRANG MAI', '#ad1457', '#fff'], ['BÁNH MÌ · XÔI NÓNG', '#ef6c00', '#fff'], ['SỬA XE MÁY', '#263238', '#ffeb3b'], ['VĂN PHÒNG PHẨM', '#00838f', '#fff'], ['TRÀ SỮA · NƯỚC ÉP', '#f06292', '#fff'], ['BÚN CHẢ · NEM RÁN', '#b71c1c', '#ffeb3b'], ['ĐIỆN NƯỚC DÂN DỤNG', '#0d47a1', '#fff'], ['PHOTOCOPY · IN ẤN', '#4527a0', '#fff'], ['BÁNH TẺ SƠN TÂY', '#2e7d32', '#fff9c4'], ['CHÈ LAM · KẸO LẠC', '#6d4c41', '#fff3e0'], ['GIẶT LÀ', '#0288d1', '#fff'], ['HOA TƯƠI', '#e91e63', '#fff'], ['MẮT KÍNH', '#37474f', '#fff'], ['VÀNG BẠC', '#ffd54f', '#b71c1c'],
  // from here on only for surveyed streets (tools/survey), so that every shop shows its real trade
  ['NHA KHOA', '#4a3528', '#fff'], ['PHÒNG KHÁM', '#0d62b8', '#fff'], ['TIÊM CHỦNG VẮC XIN', '#143f94', '#fff'], ['NGÂN HÀNG', '#eceff1', '#c62828'], ['PHÒNG TẬP GYM', '#c4202f', '#fff'], ['SỮA BỘT · BỈM', '#f4511e', '#fff'], ['XUẤT KHẨU LAO ĐỘNG', '#eef0f2', '#0d47a1'], ['IN ẤN · QUẢNG CÁO', '#12397a', '#ffd54f'], ['MÁY TÍNH · CAMERA', '#c62828', '#fff'], ['HẢI SẢN TƯƠI SỐNG', '#1565c0', '#ffeb3b'], ['CHUYỂN PHÁT NHANH', '#e01b2f', '#fff'], ['MỸ PHẨM', '#f3efe6', '#7a5a2a'], ['THẨM MỸ · SPA', '#3f4d57', '#f3dca6'], ['THIẾT BỊ VỆ SINH', '#5b5450', '#fff'], ['TIỆM BÁNH NGỌT', '#22a04a', '#fff'], ['GIÀY THỂ THAO', '#cfd3d6', '#22262a'], ['ĐỒ GỖ · NỘI THẤT', '#efece4', '#6d4c41'], ['QUÁN ĂN VẶT', '#e9b52c', '#7a1010'], ['KHÓA CỬA ĐIỆN TỬ', '#e8e4d8', '#33302c'], ['PHỤ TÙNG MÁY', '#d81f3a', '#ffeb3b'], ['MẸ VÀ BÉ', '#ef5b2a', '#fff'], ['QUÁN ĂN', '#2f7d3a', '#ffeb3b'], ['TRÀ · CHÈ KHÔ', '#1f8f3f', '#ffeb3b'], ['DAO KÉO', '#efe9d6', '#b71c1c'], ['KHÁCH SẠN', '#8e1f26', '#ffe9a8'], ['CÔNG TY', '#2c2a28', '#e8cf8a'], ['NHÀ HÀNG', '#7a2a1c', '#ffe9a8'], ['XE MÁY', '#d32f2f', '#fff'], ['RỬA XE', '#1976d2', '#fff'], ['ĐẠI LÝ TẠP HÓA', '#d3202a', '#ffeb3b'], ['CÂU LẠC BỘ', '#f2f2ef', '#1c1c1c'], ['XE ĐẠP ĐIỆN', '#2e9a4a', '#fff'], ['SIÊU THỊ MINI', '#d5202f', '#fff'], ['BÁNH SINH NHẬT', '#d3262c', '#ffeb3b'], ['SƠN NƯỚC', '#1f5fb0', '#fff'], ['VÉ XE KHÁCH', '#e8e4d6', '#1d7a3e'], ['TRÁI CÂY TƯƠI', '#1f8a4c', '#ffeb3b'], ['LỚP HỌC THÊM', '#2aa7a0', '#fff'], ['XE ĐẠP THỂ THAO', '#c9302c', '#fff'], ['ĐỒ GIA DỤNG', '#d2392f', '#fff'], ['CHÁO DINH DƯỠNG', '#c8322c', '#ffeb3b'], ['INTERNET · GAME', '#c0392b', '#fff'], ['GAS · MÁY LỌC NƯỚC', '#e8c42a', '#b71c1c'], ['CỬA THÉP · CỬA CUỐN', '#f2f0ea', '#b3261e'], ['TÔN · SẮT THÉP', '#1f56ad', '#ffeb3b'], ['NHÀ ĐẤT', '#c8201f', '#ffeb3b'], ['VĂN PHÒNG LUẬT', '#1f3f9a', '#fff'], ['LUYỆN VIẾT CHỮ ĐẸP', '#b5302a', '#ffe9a8'], ['CHĂN GA GỐI ĐỆM', '#2c4f9e', '#fff'], ['GẠCH ỐP LÁT', '#d3202a', '#ffe9a8'], ['ĐỒNG HỒ', '#c8282f', '#ffeb3b'], ['CHỤP ẢNH THẺ', '#2a55b0', '#ffeb3b'], ['BÁNH BAO', '#eceae4', '#b71c1c'], ['SỬA TIVI · ĐIỆN TỬ', '#2a55b0', '#ff8a80'], ['HIỆU SÁCH', '#c8282f', '#ffeb3b'], ['GHẾ MASSAGE · TẬP GYM', '#d3202a', '#fff'], ['ĐỒ CÂU CÁ', '#2a55b0', '#fff'], ['ĐÈN TRANG TRÍ', '#d3202a', '#fff'], ['VẢI · MAY ĐO', '#7a1f2a', '#ffe9a8'], ['GỐM SỨ PHONG THỦY', '#c8282f', '#ffe082'], ['LOA · ÂM THANH', '#1f1d1c', '#f2f2f2'], ['GIỎ QUÀ TẾT', '#c8282f', '#ffeb3b'], ['TÚI · VÍ · THẮT LƯNG', '#e8e6e0', '#b71c1c'], ['ĐIỆN LẠNH · MÁY GIẶT', '#2a62b0', '#fff'], ['ĐẠI LÝ GẠO', '#3a7fa0', '#fff'], ['THẢO DƯỢC', '#2a55b0', '#fff'], ['TRẠM Y TẾ', '#e4edf4', '#c62828'], ['DỊCH THUẬT', '#e08a2a', '#7a1010'], ['RÈM CỬA', '#c8282f', '#fff'], ['THUỐC THÚ Y', '#1f5a44', '#fff'], ['NỘI THẤT Ô TÔ', '#d3202a', '#ffeb3b'], ['LỐP XE · ẮC QUY', '#1f4fa8', '#fff'], ['GARA Ô TÔ', '#2f3236', '#fff'], ['VẬT LIỆU XÂY DỰNG', '#5a2f22', '#fff'], ['BẢO HIỂM', '#1f3f9a', '#fff'], ['DÂY CÁP ĐIỆN', '#d3202a', '#ffeb3b'], ['TRANG ĐIỂM CÔ DÂU', '#1f3a44', '#fff'], ['VẬT TƯ NÔNG NGHIỆP', '#1f56ad', '#ffeb3b'], ['DIỆT MỐI TẬN GỐC', '#f0ede4', '#c62828'], ['ĐIỆN MÁY', '#2a62b8', '#ffa726'], ['CƠM CHAY', '#e3b82c', '#1f6a34'],
  // streets round the old citadel
  ['KEM TƯƠI', '#2f62b0', '#fff'], ['SÂM · YẾN SÀO', '#24402f', '#e8cf8a'], ['ĐỒ CHO THÚ CƯNG', '#e88aa8', '#fff'], ['MŨ BẢO HIỂM', '#e8b52c', '#b71c1c'], ['TỔ CHỨC TIỆC CƯỚI', '#2f7f7c', '#fff'], ['NAIL · MI', '#f2f2ee', '#1c1c1c'], ['GÀ RÁN', '#b8281f', '#ffe082'], ['ÁO DÀI', '#1d1c1c', '#ffe9a8'], ['THỰC PHẨM SẠCH', '#eef2ea', '#2e7d32'], ['NƯỚC MÍA', '#e6c83c', '#2e7d32'], ['QUÀ TẶNG', '#e57fa4', '#fff'], ['HÀNG THÁI', '#1d1a18', '#e8cf8a'], ['QUẦN ÁO TRẺ EM', '#f0cf2e', '#c62828'],
  // 114 to 127: seen along the streets in 2026 (the list is full now: SIGN_ROWS)
  ['THẢM · GIẤY DÁN TƯỜNG', '#c8202a', '#fff'], ['TRÀ SỮA', '#f4f2ec', '#1c1c1c'], ['CƠM BÌNH DÂN', '#2e7048', '#ffeb3b'], ['NHÔM KÍNH', '#1f5fb0', '#fff'], ['CƠ KHÍ · HÀN XÌ', '#27466b', '#ffd93b'], ['QUÁN NƯỚC', '#2f6f3a', '#ffeeb0'], ['BÚN · PHỞ · CHÁO', '#b3301f', '#ffeb3b'], ['CÂY CẢNH', '#3a7a34', '#fff'], ['THỨC ĂN CHĂN NUÔI', '#e8c42a', '#1d5a2c'], ['NHÀ NGHỈ', '#23407c', '#ffe082'], ['SỬA ĐIỆN THOẠI', '#e8e4d8', '#c62828'], ['THỜI TRANG', '#2b2624', '#f0dcc0'], ['TRANH · KHUNG ẢNH', '#6d3a24', '#ffe9c0'], ['HÀNG TIÊU DÙNG', '#d5202f', '#ffeb3b']];
/** Trades of that list without a stock of their own: whose goods they sell (streetshops.js). */
export const STOCK = Object.fromEntries(Object.entries({ 'THẢM · GIẤY DÁN TƯỜNG': 'RÈM CỬA', 'TRÀ SỮA': 'TRÀ SỮA · NƯỚC ÉP', 'CƠM BÌNH DÂN': 'QUÁN ĂN', 'NHÔM KÍNH': 'CỬA THÉP · CỬA CUỐN', 'CƠ KHÍ · HÀN XÌ': 'TÔN · SẮT THÉP', 'QUÁN NƯỚC': 'NƯỚC MÍA', 'BÚN · PHỞ · CHÁO': 'PHỞ BÒ GIA TRUYỀN', 'CÂY CẢNH': 'HOA TƯƠI', 'THỨC ĂN CHĂN NUÔI': 'VẬT TƯ NÔNG NGHIỆP', 'NHÀ NGHỈ': 'KHÁCH SẠN', 'SỬA ĐIỆN THOẠI': 'ĐIỆN THOẠI · PHỤ KIỆN', 'THỜI TRANG': 'THỜI TRANG MAI', 'TRANH · KHUNG ẢNH': 'QUÀ TẶNG', 'HÀNG TIÊU DÙNG': 'TẠP HÓA THANH HÀ' }).map(e => e.map(n => SIGNS.findIndex(s => s[0] === n))));
export const COMMON_SIGNS = 20;      // the first ones also stand on houses nobody has looked at yet
const SIGN_ROWS = 64, SIGN_V = 0.128 / SIGN_ROWS;
export function signUV(i) { const c = i % 2, r = Math.floor(i / 2) % SIGN_ROWS; return [c / 2 + 0.004, 1 - (r + 1) / SIGN_ROWS + SIGN_V, (c + 1) / 2 - 0.004, 1 - r / SIGN_ROWS - SIGN_V]; }
export function signAtlas(list = SIGNS) {
  return canvasTex(1024, 64 * SIGN_ROWS, (g) => {
    const w = 512, h = 64;
    list.forEach(([text, bg, fg], i) => {
      const x = (i % 2) * w, y = Math.floor(i / 2) * h;
      g.clearRect(x, y, w, h); g.globalAlpha = 0.5; g.fillStyle = bg; g.fillRect(x, y, w, h); g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 4; g.strokeRect(x + 4, y + 4, w - 8, h - 8); g.globalAlpha = 1;      // (half clear ground, full letters: signLetters() below tells them apart; as such the boards are drawn without holes)
      g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
      let px = 45; do { g.font = `800 ${px}px "Segoe UI", Arial, sans-serif`; px -= 2; } while (g.measureText(text).width > w - 44 && px > 20);
      g.fillText(text, x + w / 2, y + h / 2 + 5);
    });
  });
}
/** Boards with the real name of a shop (a.nm of a house: one name for every board, 0 = only the trade; "NAME|small line" = two lines): letters only, drawn the same way as signAtlas(), one picture for every piece of the map. */
export const nameRows = (n) => Math.max(4, Math.ceil(n / 2));
export function nameUV(i, n) { const R = nameRows(n), c = i % 2, r = Math.floor(i / 2), e = 0.128 / R; return [c / 2 + 0.004, 1 - (r + 1) / R + e, (c + 1) / 2 - 0.004, 1 - r / R - e]; }
export function nameAtlas(list) {
  return canvasTex(1024, 64 * nameRows(list.length), (g) => list.forEach((s, i) => {
    const x = (i % 2) * 512, y = Math.floor(i / 2) * 64, [a, b] = s.split('|'), put = (t, px, at, wt) => { do { g.font = `${wt} ${px}px "Segoe UI", Arial, sans-serif`; px -= 1; } while (g.measureText(t).width > 484 && px > 15); g.fillText(t, x + 256, y + at); };
    g.globalAlpha = 0.5; g.fillStyle = '#fff'; g.fillRect(x, y, 512, 64); g.globalAlpha = 1; g.textAlign = 'center'; g.textBaseline = 'middle'; if (b) { put(a, 30, 27, 800); put(b, 16, 47, 700); } else put(a, 46, 36, 800);
  }));
}
/** Vertex colour of a board with its own two colours (linear): the ground and, in 16 steps, the letters, packed into one number each. */
export const ink = (bg, fg) => [0, 1, 2].map(i => 2 + 2 * Math.round(Math.sqrt(Math.min(1, fg[i])) * 15) + 0.01 + Math.min(1, bg[i]) * 0.97);
/** The material of the boards learns to read ink(); boards of an ordinary vertex colour stay exactly as painted. */
export function signLetters(m) {
  if (!m || m.userData.ink) return; m.userData.ink = true; m.customProgramCacheKey = () => 'townSigns';
  m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '').replace('#include <color_fragment>', '#ifdef USE_MAP\n vec4 signTex = texture2D( map, vMapUv );\n if ( vColor.r > 1.5 ) { if ( vColor.r > 60.0 && signTex.a < 0.58 ) discard; vec3 q = vColor - vec3( vColor.r > 60.0 ? 66.0 : 2.0, 2.0, 2.0 ), k = floor( q * 0.5 ); diffuseColor.rgb = mix( clamp( ( q - 2.0 * k - 0.01 ) / 0.97, 0.0, 1.0 ), k * k / 225.0, clamp( signTex.a * 2.0 - 1.0, 0.0, 1.0 ) ); } else diffuseColor.rgb *= signTex.rgb * vColor;\n#endif').replace('#include <emissivemap_fragment>', '#ifdef USE_EMISSIVEMAP\n totalEmissiveRadiance *= diffuseColor.rgb;\n#endif'); };
}
/** Blue street-name plates, 2 columns × 16 rows. */
export function streetUV(i) { const c = i % 2, r = Math.floor(i / 2) % 16; return [c / 2 + 0.004, 1 - (r + 1) / 16 + 0.004, (c + 1) / 2 - 0.004, 1 - r / 16 - 0.004]; }
export function streetAtlas(names) {
  return canvasTex(1024, 1024, (g) => {
    names.slice(0, 32).forEach((n, i) => {
      const x = (i % 2) * 512, y = Math.floor(i / 2) * 64;
      g.fillStyle = '#0d47a1'; g.fillRect(x, y, 512, 64); g.strokeStyle = '#fff'; g.lineWidth = 3; g.strokeRect(x + 5, y + 5, 502, 54);
      g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
      let px = 36; const t = n.toUpperCase(); do { g.font = `700 ${px}px "Segoe UI", Arial, sans-serif`; px -= 2; } while (g.measureText(t).width > 480 && px > 14);
      g.fillText(t, x + 256, y + 34);
    });
  });
}
const speckle = (g, w, h, n, colors, r0, r1, seed) => { for (let i = 0; i < n; i++) { g.fillStyle = colors[Math.floor(hash(i, seed) * colors.length)]; const r = r0 + hash(i, seed, 2) * (r1 - r0); g.beginPath(); g.ellipse(hash(i, seed, 3) * w, hash(i, seed, 4) * h, r, r * (0.6 + hash(i, seed, 5) * 0.6), hash(i, seed, 6) * 3, 0, 7); g.fill(); } };
/** Laterite (đá ong): big rust-brown blocks, pitted like a honeycomb. One tile = 1.6 m. */
export function lateriteTexture({ joint = '#2f2018', cols = ['#6b402a', '#5f3824', '#754a31', '#57331f', '#694330', '#7c5138'], gap = 3, pale = 0.36 } = {}) {
  return canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = joint; g.fillRect(0, 0, w, h); if (gap > 3) speckle(g, w, h, 1500, ['rgba(120,104,80,0.3)', 'rgba(240,226,196,0.25)'], 1, 4, 19);
    const bh = 64;
    for (let r = 0; r < h / bh; r++) {      // four or five blocks in a course, none like the next; the last one runs over the edge of the tile
      const cut = [0, 0.27, 0.5, 0.74].map((t, i) => (t + (hash(r, i, 7) - 0.5) * 0.12 + (r % 2) * 0.12) * w);
      for (let i = 0; i < 4; i++) { const x0 = cut[i], x1 = i < 3 ? cut[i + 1] : cut[0] + w, k = hash(r, i, 9), e = hash(r, i, 8) * 3; g.fillStyle = cols[Math.floor(k * cols.length)]; for (const o of [0, -w]) { const X = x0 + gap / 2 + o, Y = r * bh + gap / 2 + e * 0.4, W = x1 - x0 - gap, H = bh - gap - e * 0.5; if (gap > 3) { g.beginPath(); g.roundRect(X, Y, W, H, 7); g.fill(); } else g.fillRect(X, Y, W, H); } }
    }
    speckle(g, w, h, gap > 3 ? 2600 : 3600, ['rgba(28,15,9,0.6)', 'rgba(40,21,12,0.5)', 'rgba(24,12,7,0.55)'].map(c => gap > 3 ? c.replace(/0\.\d+\)/, pale + ')') : c), 1, 3.3, 11);
    speckle(g, w, h, 700, ['rgba(176,118,76,0.38)', 'rgba(150,96,62,0.34)'], 0.8, 2.6, 13);
    speckle(g, w, h, 70, ['rgba(52,60,38,0.26)', 'rgba(36,38,30,0.24)'], 8, 26, 17);
  }, { repeat: true });
}
/** Damp: moss and black mould at the foot and along the top of old walls (heights in metres). */
export function mossy(m, top = 5.6) {
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWet;').replace('#include <project_vertex>', '#include <project_vertex>\nvWet = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWet;\nfloat wetH( vec2 p ) { return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5453 ); }\nfloat wetN( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( wetH( i ), wetH( i + vec2( 1, 0 ) ), f.x ), mix( wetH( i + vec2( 0, 1 ) ), wetH( i + vec2( 1, 1 ) ), f.x ), f.y ); }')
      .replace('#include <color_fragment>', '#include <color_fragment>\n{ vec2 q = vec2( vWet.x + vWet.z, vWet.y ); float n = wetN( q * 1.3 ) * 0.6 + wetN( q * 4.1 ) * 0.4, run = wetN( vec2( q.x * 2.2, q.y * 0.35 ) );\n float wet = clamp( ( 1.1 - vWet.y ) * 0.55 + n - 0.45, 0.0, 0.75 ) + clamp( ( vWet.y - ' + (top - 1.6).toFixed(2) + ' ) * 0.5 + run - 0.55, 0.0, 0.8 );\n diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.045, 0.062, 0.03 ), clamp( wet, 0.0, 0.82 ) ); }');
  };
  m.customProgramCacheKey = () => 'mossy' + top; return m;
}
/** Old red brick. One tile = 1.2 m. */
export function brickTexture(base = '#9a3f30', mortar = '#d2c2ae') {
  return canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = mortar; g.fillRect(0, 0, w, h);
    const bw = 64, bh = 32; const b = new THREE.Color(base);
    for (let r = 0; r < h / bh; r++) for (let c = -1; c < w / bw + 1; c++) {
      const k = 0.82 + hash(r, c, 3) * 0.36; g.fillStyle = `rgb(${Math.min(255, b.r * 255 * k) | 0},${Math.min(255, b.g * 255 * k) | 0},${Math.min(255, b.b * 255 * k) | 0})`;
      g.fillRect(c * bw + (r % 2 ? bw / 2 : 0) + 2, r * bh + 2, bw - 4, bh - 4);
    }
    speckle(g, w, h, 900, ['rgba(40,15,10,0.25)', 'rgba(230,200,180,0.16)'], 1, 3, 23);
  }, { repeat: true });
}
/** Roof tiles in rows (white = multiply with the vertex colour). One tile = 1.2 m; rows run along u. */
export function roofTileTexture() {
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
    const rw = 32, rh = 32;
    for (let r = 0; r < h / rh; r++) for (let c = -1; c < w / rw + 1; c++) {
      const x = c * rw + (r % 2 ? rw / 2 : 0), y = r * rh, k = 200 + Math.floor(hash(r, c, 5) * 55);
      g.fillStyle = `rgb(${k},${k},${k})`; g.beginPath(); g.moveTo(x, y); g.lineTo(x + rw, y); g.lineTo(x + rw, y + rh * 0.55); g.quadraticCurveTo(x + rw / 2, y + rh * 1.15, x, y + rh * 0.55); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(0,0,0,0.45)'; g.lineWidth = 2; g.stroke();
    }
    const gr = g.createLinearGradient(0, 0, 0, rh); gr.addColorStop(0, 'rgba(0,0,0,0.35)'); gr.addColorStop(0.4, 'rgba(0,0,0,0)');
    for (let r = 0; r < h / rh; r++) { g.save(); g.translate(0, r * rh); g.fillStyle = gr; g.fillRect(0, 0, w, rh); g.restore(); }
  }, { repeat: true });
}
/** Pale carved stone (balustrades, platforms). One tile = 1 m. */
export function stoneTexture(base = '#d9d6cc') {
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    speckle(g, w, h, 700, ['rgba(90,90,80,0.10)', 'rgba(255,255,255,0.12)', 'rgba(60,70,55,0.08)'], 2, 9, 31);
    g.strokeStyle = 'rgba(70,70,60,0.35)'; g.lineWidth = 2; g.strokeRect(1, 1, w - 2, h - 2);
  }, { repeat: true });
}

// ------------------------------------------------------------------ curved temple roof
/**
 * Hipped roof with the eaves sweeping up at the corners (mái đao). Local axes: x along the ridge, z across, y up,
 * eaves at y = 0. w, d: plan of the eaves; h: ridge height; ridge: ridge length; lift: how far the corners rise.
 */
export function templeRoof(w, d, h, { ridge = Math.max(0.5, w - d * 0.9), lift = 0.9, curve = 1.7, segs = 14, rows = 6, tile = 1.2 } = {}) {
  const W = w / 2, D = d / 2, R = ridge / 2, pos = [], uv = [], idx = [];
  const up = (s) => lift * Math.abs(s) ** 3;
  const face = (fn) => {
    const base = pos.length / 3;
    for (let j = 0; j <= rows; j++) for (let i = 0; i <= segs; i++) {
      const s = -1 + 2 * i / segs, t = j / rows, [x, z] = fn(s, t), y = h * t ** curve + up(s) * (1 - t) ** 2;
      pos.push(x, y, z); uv.push((s * (W + D) / 2) / tile, (t * Math.hypot(D, h)) / tile);
    }
    for (let j = 0; j < rows; j++) for (let i = 0; i < segs; i++) { const a = base + j * (segs + 1) + i, b = a + 1, c = a + segs + 1, e = c + 1; idx.push(a, b, c, b, e, c); }
  };
  const mix = (a, b, t) => a + (b - a) * t;
  face((s, t) => [mix(s * W, s * R, t), D * (1 - t)]);       // front (+z)
  face((s, t) => [mix(-s * W, -s * R, t), -D * (1 - t)]);    // back
  face((s, t) => [mix(W, R, t), -s * D * (1 - t)]);          // right end
  face((s, t) => [mix(-W, -R, t), s * D * (1 - t)]);         // left end
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
/** Scale the uv of a geometry (ExtrudeGeometry and friends give uv in metres). */
export function uvScale(g, k) { const a = g.attributes.uv; for (let i = 0; i < a.count; i++) a.setXY(i, a.getX(i) * k, a.getY(i) * k); return g; }
