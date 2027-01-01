// The land beyond the fully built cells of the map (region.js), drawn a second time as lightly as possible: one mesh per cell for ground, streets, water, fields
// and houses, one for the trees. A light cell shows exactly while its full cell does not, out to just behind the end of the haze (REACH in haze.js).
// It is made from the same map data with the same rules as the full cell, so that a house keeps its height, roof and colour when the full one takes over:
// housebits.js plans the houses, trees.js knows the trees. Left out is what nobody can see from 340 m: things smaller than about half a metre, and whatever
// stands inside or under something else. No shadows, no floors, nothing to bump into.
import * as THREE from 'three';
import { pointInPoly } from './kit.js';
import { hash, lerp2, polyArea, centroid, lin, SIGNS } from './townkit.js';
import { Town } from './town.js';
import { NG, buildTownHouses, rowHouses, blockOutlines, wall, roofShape, yardTrees } from './housebits.js';
import { STRIP } from './housetiles.js';
import { isOldHouse } from './village.js';
import { isConcrete, isEarth, looks, streetTrees, palmTrees, kindHere, lands, landTrees, urban } from './streetbits.js';
import { STREET_KINDS, LOW_KINDS, DYE, TAR, LAND } from './nature.js';
import { plan as landPlan, courtShapes, openTrees, tone, PLAINLAND, ROUGH } from './openland.js';
import { gardens, woodKind, gardenKind, crownTree, farOne, COLS, ROWS as LINES } from './trees.js';
import { onLake } from './schoollake.js';
import { LAKE_CELLS } from './lakeside.js';
import { HUE, waterMap, floodLand } from './water.js';
import { harvest } from './fields.js';
import { month } from './season.js';
import { turned, boxOf, meet, clip, along, wrap, noise, triangles, area } from './cuts.js';
import { loadSettings } from './config.js';
import { FLATS, H, HTOWER, HOTHERS, SHOPROWS } from './nt/plan.js';
import { toWorld } from './nt/lights.js';
import { ROWS } from './nt/shops.js';

// Heights of the flat layers (m). They lie farther apart than in the full cells: at 900 m the depth buffer cannot tell less than about a metre along the line of sight.
const Y = { field: 0.05, grass: 0.09, yard: 0.12, water: 0.15, pave: 0.18, lane: 0.21, road: 0.24, mark: 0.28 };
// The mean colours of the pictures that the full cells are laid with (linear), measured on the finished textures.
const GRASS = LAND.map((v, i) => v * PLAINLAND[i]), LAWN = [0.077, 0.112, 0.036], CEMENT = [0.3, 0.292, 0.246], BARE = [0.3, 0.21, 0.12], ASPHALT = TAR, DUST = [0.42, 0.37, 0.27], CONCRETE = [0.32, 0.312, 0.285], PAVE = [0.29, 0.25, 0.215], BRICK = [0.24, 0.122, 0.075], BUND = [0.1, 0.19, 0.05];
const CROP = { stubble: [0.258, 0.188, 0.092], greens: [0.111, 0.105, 0.04], green: [0.15, 0.25, 0.045], gold: [0.4, 0.28, 0.07], wet: [0.13, 0.2, 0.045], bare: [0.15, 0.108, 0.058], maize: [0.1, 0.16, 0.045] };
const LATERITE = [0.32, 0.165, 0.092], OLDBRICK = [0.31, 0.12, 0.07], SAND = [0.53, 0.375, 0.225], WETSAND = [0.23, 0.15, 0.095], MUD = [0.3, 0.215, 0.13];
const pal = (t) => t.split(' ').flatMap(e => { const [c, n = 1] = e.split('*'), q = lin('#' + c); return Array.from({ length: +n }, () => q); }), pick = (l, t) => l[Math.min(l.length - 1, Math.floor(t * l.length))], mul = (c, k) => [c[0] * k, c[1] * k, c[2] * k], mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
// as in housebits.js and village.js
const ROOFS = pal('a4472f 8f3b28 b5563a 7c4a3a 9c5a40').map(c => mul(c, 0.66)), SHEET = pal('2f5f96*4 3c78a8*2 2f6f57*3 8e3a2c*4 a5513a*2 8b9196*3 b4b8ba*2'), DECK = mul(lin('#a39f94'), 0.94), TERRA = mul(lin('#9a5a48'), 0.92), RAW = [[0.37, 0.205, 0.145], [0.32, 0.303, 0.262]], CHURCH = mul(lin('#8f3b28'), 0.66);
const TILES = ['#705040', '#5f463b', '#805c4a', '#694b3d', '#8a6048', '#96644a', '#7a5444'].map(c => mul(lin(c), 0.66)), WASH = ['#d3c3a0', '#c9bfa8', '#cfa968', '#cfc6b4', '#c4b083', '#b9b2a0'].map(c => mul(lin(c), 0.84)), OLDSHEET = ['#7f8a88', '#5d7f86', '#8d8378'].map(lin);
const HOLLOW = mul(lin('#5a554d'), 0.4), BAY = 4.4, FLOOR = 3.3, WHITE_U = 0.5, WATER_U = 5.5, PLAIN_V = 7.5;      // width of a window bay and height of a storey in the small picture; the spots of it without any windows

// ------------------------------------------------------------------ geometry
/** Collects four-cornered faces (a triangle when c is d). One set of buffers serves every light cell, only one is made at a time. */
class Faces {
  constructor(n) { this.n = this.cap = 0; this.grow(n); }
  grow(n) { const P = new Float32Array(n * 12), N = new Int8Array(n * 16), U = new Uint16Array(n * 8), C = new Uint8Array(n * 16); if (this.cap) { P.set(this.P); N.set(this.N); U.set(this.U); C.set(this.C); } this.P = P; this.N = N; this.U = U; this.C = C; this.cap = n; }
  /** a, b = foot left and right, c, d = head right and left, seen from the front; c0, c1 = colour at the foot and at the head; u, v = bays and storeys of the small picture. */
  q(ax, ay, az, bx, by, bz, cx, cy, cz, dx, dy, dz, nx, ny, nz, c0, c1 = c0, u0 = WHITE_U, v0 = PLAIN_V, u1 = u0, v1 = v0) {
    if (this.n === this.cap) this.grow(this.cap * 2); const k = this.n++, P = this.P, N = this.N, U = this.U, C = this.C; let i = k * 12;
    P[i] = ax; P[i + 1] = ay; P[i + 2] = az; P[i + 3] = bx; P[i + 4] = by; P[i + 5] = bz; P[i + 6] = cx; P[i + 7] = cy; P[i + 8] = cz; P[i + 9] = dx; P[i + 10] = dy; P[i + 11] = dz;
    i = k * 16; const X = nx * 127, Yy = ny * 127, Z = nz * 127, B = (v) => v >= 1 ? 255 : v * 255 + 0.5, r0 = B(c0[0]), g0 = B(c0[1]), b0 = B(c0[2]), r1 = B(c1[0]), g1 = B(c1[1]), b1 = B(c1[2]);
    for (let j = i; j < i + 16; j += 4) { const up = j - i >= 8; N[j] = X; N[j + 1] = Yy; N[j + 2] = Z; C[j] = up ? r1 : r0; C[j + 1] = up ? g1 : g0; C[j + 2] = up ? b1 : b0; C[j + 3] = 255; }
    i = k * 8; const a = u0 * 511.99, b = u1 * 511.99, c = v0 * 4095.9, d = v1 * 4095.9; U[i] = a; U[i + 1] = c; U[i + 2] = b; U[i + 3] = c; U[i + 4] = b; U[i + 5] = d; U[i + 6] = a; U[i + 7] = d;      // 65535 stands for 128 bays or 16 storeys (skin())
  }
  /** Upright, on a wall W (housebits.js), from s0 to s1 metres. */
  face(W, s0, s1, y0, y1, c0, c1 = c0, u0, v0, u1, v1) { const ax = W.x + W.dx * s0, az = W.z + W.dz * s0, bx = W.x + W.dx * s1, bz = W.z + W.dz * s1; this.q(ax, y0, az, bx, y0, bz, bx, y1, bz, ax, y1, az, W.nx, 0, W.nz, c0, c1, u0, v0, u1, v1); }
  /** Any four points in space. */
  quad(a, b, c, d, c0, c1 = c0) { const ux = c[0] - a[0], uy = c[1] - a[1], uz = c[2] - a[2], vx = d[0] - b[0], vy = d[1] - b[1], vz = d[2] - b[2]; let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; const l = Math.hypot(x, y, z) || 1; this.q(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2], d[0], d[1], d[2], x / l, y / l, z / l, c0, c1); }
  /** Flat pieces with a positive area (cuts.js): convex outlines, fan by fan. */
  flat(p, y, c, u = WHITE_U) { for (let i = 1; i + 1 < p.length; i += 2) { const a = p[0], b = p[i], e = p[i + 1], f = p[i + 2]; if (f) this.q(a[0], y, a[1], f[0], y, f[1], e[0], y, e[1], b[0], y, b[1], 0, 1, 0, c, c, u, PLAIN_V); else this.q(a[0], y, a[1], e[0], y, e[1], b[0], y, b[1], b[0], y, b[1], 0, 1, 0, c, c, u, PLAIN_V); } }
  /** Colours of the four corners of the last face. */
  corners(...c) { for (let j = 0, o = (this.n - 1) * 16; j < 4; j++, o += 4) for (let k = 0; k < 3; k++) this.C[o + k] = Math.min(255, c[j][k] * 255 + 0.5); }
  /** A street: its line p, w metres wide, its corners mitred. */
  ribbon(p, w, y, c, u = WHITE_U) {
    const n = p.length, h = w / 2; let px = 0, pz = 0; for (let i = 0; i < n; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], e = p[Math.min(n - 1, i + 1)]; let ux = b[0] - a[0], uz = b[1] - a[1], vx = e[0] - b[0], vz = e[1] - b[1]; const l = Math.hypot(ux, uz), m = Math.hypot(vx, vz); if (l > 1e-6) { ux /= l; uz /= l; } if (m > 1e-6) { vx /= m; vz /= m; } if (l <= 1e-6) { ux = vx; uz = vz; } if (m <= 1e-6) { vx = ux; vz = uz; }
      let nx = -(uz + vz), nz = ux + vx; const k = Math.hypot(nx, nz); if (k < 0.2) { nx = -uz; nz = ux; } else { const s = Math.min(1.6, 2 / k) / k; nx *= s; nz *= s; }
      if (i) { const o = p[i - 1]; if (Math.hypot(b[0] - o[0], b[1] - o[1]) > 0.05) this.q(o[0] + px * h, y, o[1] + pz * h, b[0] + nx * h, y, b[1] + nz * h, b[0] - nx * h, y, b[1] - nz * h, o[0] - px * h, y, o[1] - pz * h, 0, 1, 0, c, c, u, PLAIN_V); } px = nx; pz = nz;
    }
  }
  /** Upright box round (x, z): half lengths hu along (dx, dz) and hv across. */
  box(x, z, dx, dz, hu, hv, y0, y1, c, top = c) { const K = [[-hu, hv], [hu, hv], [hu, -hv], [-hu, -hv]].map(([u, v]) => [x + dx * u - dz * v, z + dz * u + dx * v]); for (let i = 0; i < 4; i++) { const a = K[i], b = K[(i + 1) % 4], s = i % 2 ? hv : hu; if (s > 0.12) this.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], c); } if (Math.min(hu, hv) > 0.3) this.quad([K[0][0], y1, K[0][1]], [K[1][0], y1, K[1][1]], [K[2][0], y1, K[2][1]], [K[3][0], y1, K[3][1]], top); }
  mesh(mat) {
    const n = this.n, P = this.P; this.n = 0; if (!n) return null; let t = 0; const flat = new Uint8Array(n); for (let k = 0, i = 0; k < n; k++, i += 12) if (P[i + 6] === P[i + 9] && P[i + 7] === P[i + 10] && P[i + 8] === P[i + 11]) flat[k] = 1; else t++;
    const g = new THREE.BufferGeometry(), I = n > 16383 ? new Uint32Array((n + t) * 3) : new Uint16Array((n + t) * 3); for (let k = 0, j = 0, v = 0; k < n; k++, v += 4) { I[j++] = v; I[j++] = v + 1; I[j++] = v + 2; if (!flat[k]) { I[j++] = v; I[j++] = v + 2; I[j++] = v + 3; } }
    g.setAttribute('position', new THREE.BufferAttribute(P.slice(0, n * 12), 3)); g.setAttribute('normal', new THREE.BufferAttribute(this.N.slice(0, n * 16), 4, true)); g.setAttribute('uv', new THREE.BufferAttribute(this.U.slice(0, n * 8), 2, true)); g.setAttribute('color', new THREE.BufferAttribute(this.C.slice(0, n * 16), 4, true)); g.setIndex(new THREE.BufferAttribute(I, 1)); return still(g, mat);
  }
}
/** A mesh that never moves, with its bounding sphere (the middle of its box is good enough). */
function still(g, mat) {
  const P = g.attributes.position.array; let a = 1e9, b = 1e9, c = 1e9, A = -1e9, B = -1e9, D = -1e9, r = 0; for (let i = 0; i < P.length; i += 3) { const x = P[i], y = P[i + 1], z = P[i + 2]; if (x < a) a = x; if (x > A) A = x; if (y < b) b = y; if (y > B) B = y; if (z < c) c = z; if (z > D) D = z; }
  const x0 = (a + A) / 2, y0 = (b + B) / 2, z0 = (c + D) / 2; for (let i = 0; i < P.length; i += 3) { const x = P[i] - x0, y = P[i + 1] - y0, z = P[i + 2] - z0, d = x * x + y * y + z * z; if (d > r) r = d; } g.boundingSphere = new THREE.Sphere(new THREE.Vector3(x0, y0, z0), Math.sqrt(r)); g.boundingBox = new THREE.Box3(new THREE.Vector3(a, b, c), new THREE.Vector3(A, B, D));
  const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = m.matrixAutoUpdate = false; return m;
}
const F = new Faces(6000);

// ------------------------------------------------------------------ the one material of all light cells
let SKIN = null;
/** A picture of 8 bays by 16 storeys, 16 × 16 pixels each, painted here. Row 0: ground floors, four shops and four homes; 1 to 6: storeys of fronts; 7 stays white; 8 to 14:
 *  side walls with a small window here and there. What it shows is multiplied with the colour of the wall. By night a second one with the lit windows is hung in; by day it costs nothing. */
function skin() {
  if (SKIN) return SKIN; const n = 128, m = 256, day = new Uint8Array(n * m * 4).fill(255), lit = new Uint8Array(n * m * 4).map((_, i) => (i & 3) === 3 ? 255 : 0), tex = (d) => { const t = new THREE.DataTexture(d, n, m); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.repeat.x = 16; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; };
  const put = (A, b, s, x0, x1, y0, y1, c) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const o = ((s * 16 + y) * n + b * 16 + x) * 4; A[o] = c[0]; A[o + 1] = c[1]; A[o + 2] = c[2]; } }, GLASS = [96, 108, 116], SHUT = [128, 116, 100], LAMP = [[255, 206, 138], [255, 188, 112], [255, 222, 170], [232, 240, 255], [214, 138, 82]];
  // upper storeys: [from, to, sill, head, shutters?] of the openings of every bay; storeys with doors have a balcony
  const OPEN = [[[2, 6, 1, 11], [9, 13, 4, 11]], [[2, 6, 4, 11, 1], [9, 13, 4, 11, 1]], [[2, 6, 4, 11], [9, 13, 4, 11]], [[2, 13, 1, 11]], [[1, 14, 1, 12]], [[1, 14, 4, 11]], [[1, 4, 4, 11], [6, 9, 4, 11], [11, 14, 4, 11]], [[2, 6, 1, 12], [9, 13, 1, 12]]];
  for (let s = 1; s < 7; s++) for (let b = 0; b < 8; b++) {
    const door = OPEN[b].some(o => o[2] < 2), on = hash(b, s, 17) < 0.42, L = LAMP[Math.floor(hash(b, s, 18) * LAMP.length)]; put(day, b, s, 0, 15, 15, 15, door ? [176, 172, 166] : [222, 220, 216]); if (door) put(day, b, s, 1, 14, 1, 4, [206, 203, 198]);
    for (const [x0, x1, y0, y1, w] of OPEN[b]) { const k = 0.86 + hash(b, s, x0) * 0.32; put(day, b, s, x0, x1, y0, y1, (w ? SHUT : GLASS).map(v => v * k)); if (x1 - x0 > 7) for (let x = x0 + 3; x < x1; x += 4) put(day, b, s, x, x, y0, y1, [168, 166, 160]); if (door && y0 < 2) put(day, b, s, x0, x1, 1, 4, [132, 132, 130]); if (on && (hash(b, s, x0 + 40) < 0.75)) put(lit, b, s, x0, x1, Math.max(y0, door ? 5 : 4), y1, L.map(v => v * (0.72 + hash(b, x0, s) * 0.28))); }
  }
  for (let b = 0; b < 8; b++) {
    if (b < 4) { const shut = b === 3; put(day, b, 0, 1, 14, 0, 12, shut ? [150, 154, 158] : [92, 82, 76]); if (!shut) { for (let i = 0; i < 12; i++) { const x = 1 + Math.floor(hash(b, i, 5) * 12), y = Math.floor(hash(b, i, 6) * 9), c = [[176, 84, 62], [196, 172, 96], [104, 140, 172], [188, 184, 176], [96, 138, 92]][Math.floor(hash(b, i, 7) * 5)]; put(day, b, 0, x, x + 2, y, y + 1, c); } put(day, b, 0, 1, 14, 12, 12, [140, 142, 144]); put(lit, b, 0, 1, 14, 0, 11, b === 1 ? [226, 236, 250] : [255, 226, 180]); } }
    else if (b === 5) { put(day, b, 0, 2, 7, 0, 10, [116, 98, 84]); put(day, b, 0, 10, 13, 4, 10, GLASS); put(lit, b, 0, 10, 13, 4, 10, LAMP[0]); } else { put(day, b, 0, 2, 13, 0, 11, b === 4 ? [156, 160, 160] : b === 6 ? [120, 106, 92] : [142, 140, 134]); for (let x = 5; x < 13; x += 4) put(day, b, 0, x, x, 0, 11, [122, 120, 116]); }
  }
  for (let s = 8; s < 15; s++) for (let b = 0; b < 8; b++) { put(day, b, s, 0, 15, 15, 15, [226, 224, 220]); if (hash(b, s, 31) > 0.7) continue; const x = 5 + Math.floor(hash(b, s, 32) * 3); put(day, b, s, x, x + 3, 6, 10, mul([104, 110, 114], 0.85 + hash(b, s, 33) * 0.3)); if (hash(b, s, 34) < 0.3) put(lit, b, s, x, x + 3, 6, 10, mul(LAMP[Math.floor(hash(b, s, 35) * LAMP.length)], 0.7)); }
  const r = new Uint8Array(8 * 16 * 4).fill(255); for (let i = 0; i < 128; i++) r[i * 4 + 1] = i >> 3 === 7 && (i & 7) > 3 ? 112 : 244; const rough = new THREE.DataTexture(r, 8, 16); rough.wrapS = THREE.RepeatWrapping; rough.repeat.x = 16; rough.needsUpdate = true;      // only water is smooth
  return SKIN = { lit: tex(lit), mat: new THREE.MeshStandardMaterial({ map: tex(day), vertexColors: true, roughness: 1, roughnessMap: rough, name: 'townFar' }) };
}

// ------------------------------------------------------------------ houses
const bays = (L) => Math.max(1, Math.round(L / BAY)), storey = (s, y) => Math.min(6.98, 1 + (y - s.ys[1]) / (s.fl || FLOOR) * (s.lv > 6 ? 5.7 / (s.lv - 0.8) : 1));
/** The street side (f = 2) or the side with the door (3) up to the height top: ground floor, board of the shop, storeys with windows. */
function front(s, W, f, top) {
  const L = W.L, n = bays(L), k = Math.floor(hash(W.x, W.z, 91) * 8), y1 = s.ys[1], col = s.col, foot = mul(col, 0.74), own = s.a && s.clad || col, shop = f === 2 && s.sells && L > (s.a ? 1.8 : 2.6) && !(s.a?.bk === 'top' && !s.a.sg); let y = y1;
  if (shop) { const c = lin(s.a?.bc || SIGNS[s.si][1]), big = s.a?.b || s.big, h = big || (s.a ? 0.8 : 0.68 + s.K(63) * 0.3); y = y1 - 0.62; F.face(W, 0, L, 0, y, s.clad || col, s.clad || col, k % 4, 0, k % 4 + n, 0.92); const b = mix(c, [0.62, 0.58, 0.5], 0.24), e = Math.min(top, y + h); F.face(W, 0, L, y, e, b, b); y = e; }
  else if (f === 2 && s.a && s.ground === NG.empty) F.face(W, 0, L, 0, Math.min(y, top), mul(HOLLOW, 0.8), HOLLOW);
  else F.face(W, 0, L, 0, Math.min(y, top), own === col ? foot : mul(own, 0.74), own, 4 + k % 4, 0, 4 + k % 4 + n, 0.98);
  if (top > y + 0.3) F.face(W, 0, L, y, top, col, mul(col, 0.94), k, storey(s, y), k + n, storey(s, top));
  if (f === 2) for (const [y, H, c0, u0 = 0, u1 = 1] of s.a?.o?.ad || []) if (H > 1.2) { const c = lin(c0), V = { ...W, x: W.x + W.nx * 0.45, z: W.z + W.nz * 0.45 }; F.face(V, L * u0, L * u1, y, y + H, c, c); }
}
/** A bare side or back wall: raw brick, blocks or old paint, darker at the foot and where the rain runs down; win: with small windows. */
function plain(s, W, a, b, y0, y1, win) { const c = RAW[s.skin - STRIP.brick] || s.side, c0 = mul(c, y0 < 0.1 ? 0.82 : 1.04), c1 = mul(c, s.par ? 0.94 : 1.1); if (!win) return F.face(W, a, b, y0, y1, c0, c1); const v = (y) => 8 + (y < s.ys[1] ? y / s.ys[1] : storey(s, y)), k = Math.floor(hash(W.x, W.z, 92) * 8); F.face(W, a, b, y0, y1, c0, c1, k, v(y0), k + bays(b - a), v(y1)); }
const lid = (P, y, c) => { const [a, b, e, d] = P; F.q(a[0], y, a[1], b[0], y, b[1], e[0], y, e[1], d[0], y, d[1], 0, 1, 0, c); };
/** A sheet roof on posts: its upper side and, dark, its underside. P = front left, front right, back right, back left. */
function cover(P, y0, y1, c) { const [a, b, e, d] = P, A = [a[0], y0, a[1]], B = [b[0], y0, b[1]], E = [e[0], y1, e[1]], D = [d[0], y1, d[1]]; F.quad(A, B, E, D, c); F.quad(B, A, D, E, mul(c, 0.38)); }
/** The room over the stairs. */
function hut(s, P, y, h) { const c = mul(s.K(65) < 0.4 ? s.side : s.col, 0.9); for (let i = 0; i < 4; i++) { const W = wall(P[(i + 1) % 4], P[i]), e = i % 2 && s.skin === STRIP.brick ? mul(RAW[0], 0.92) : c; F.face(W, 0, W.L, y, y + h, mul(e, 0.86), e); } const m = centroid(P), g = P.map(p => { const x = p[0] - m[0], z = p[1] - m[1], l = Math.hypot(x, z) || 1; return [p[0] + x / l * 0.36, y + h + 0.2, p[1] + z / l * 0.36]; }); F.quad(g[0], g[1], g[2], g[3], s.sheet); }
/** Two slopes along the longer side, with the gables. */
function pitched(r, H, rh, ov, c, gable, i0) {
  const e0 = Math.hypot(r[1][0] - r[0][0], r[1][1] - r[0][1]), e1 = Math.hypot(r[2][0] - r[1][0], r[2][1] - r[1][1]), K = e0 >= e1 ? r : [r[1], r[2], r[3], r[0]], Wd = Math.min(e0, e1), m0 = lerp2(K[0], K[3], 0.5), m1 = lerp2(K[1], K[2], 0.5), l = Math.hypot(m1[0] - m0[0], m1[1] - m0[1]) || 1, ax = (m1[0] - m0[0]) / l * 0.22, az = (m1[1] - m0[1]) / l * 0.22, low = H - ov * rh / (Wd / 2);
  const out = (a, m, k) => { const x = a[0] - m[0], z = a[1] - m[1], d = Math.hypot(x, z) || 1; return [a[0] + x / d * ov + ax * k, low, a[1] + z / d * ov + az * k]; }, R0 = [m0[0] - ax, H + rh, m0[1] - az], R1 = [m1[0] + ax, H + rh, m1[1] + az];
  for (const P of [[out(K[1], m1, 1), out(K[0], m0, -1), R0, R1], [out(K[3], m0, -1), out(K[2], m1, 1), R1, R0]]) { const up = (P[1][0] - P[0][0]) * (P[2][2] - P[0][2]) - (P[1][2] - P[0][2]) * (P[2][0] - P[0][0]) < 0; if (up) F.quad(P[0], P[1], P[2], P[3], c); else F.quad(P[1], P[0], P[3], P[2], c); }
  for (const [p, q, m] of [[K[3], K[0], m0], [K[1], K[2], m1]]) { const W = wall(p, q), g = [m[0], H + rh, m[1]], b = gable(p === r[i0] && q === r[(i0 + 1) % 4]); F.quad([W.x, H, W.z], [W.x + W.dx * W.L, H, W.z + W.dz * W.L], g, g, b); }
}
/** A roof with a shape of its own (housebits.js, roofShape). */
function shaped(h, s) {
  const { up, wall: ends } = roofShape(h, s), c = s.roof === 'tile' ? s.rc ? mul(s.rc, 0.7) : pick(ROOFS, s.k2) : s.rc || s.sheet, gab = s.gab?.[0] && lin(s.gab[0]); for (const [a, b, e, d = e] of up) if ((b[0] - a[0]) * (e[2] - a[2]) - (b[2] - a[2]) * (e[0] - a[0]) < 0) F.quad(a, b, e, d, c); else if (d === e) F.quad(b, a, e, e, c); else F.quad(b, a, d, e, c);
  for (const [a, b, e, i, d = e] of ends) F.quad(a, b, e, d, mul(i ? s.side : gab || s.col, 0.9));
}
const heightAt = (s, t) => { for (const [e, y] of s.prof) if (t < e) return y; return s.top; };
/** Any house of the town, planned by housebits.js (h.q). */
function house(h) {
  const s = h.q, r = h.r, n = r.length, { lv, H, top } = s, deck = h.rt ? h.rt === 'f' && s.rc ? mix(s.rc, DECK, 0.4) : DECK : s.k4 < 0.22 ? TERRA : DECK, roof = () => { if (s.rk) return shaped(h, s); const e0 = Math.hypot(r[1][0] - r[0][0], r[1][1] - r[0][1]), e1 = Math.hypot(r[2][0] - r[1][0], r[2][1] - r[1][1]), Wd = Math.min(e0, e1), sheet = s.roof === 'sheet'; pitched(r, H, Math.min(sheet ? 1.1 : 2.6, Wd * (sheet ? 0.24 : 0.34)), 0.4, sheet ? (s.a && !s.rc ? pick(SHEET, s.k2) : s.sheet) : s.rc ? mul(s.rc, 0.7) : pick(ROOFS, s.k2), (street) => mul(street ? s.col : s.side, 0.9), s.i0); };
  if (s.quad && (s.sa || s.sb || h.row)) {      // a tube house: storeys may stand back, and of the long sides only what rises above the neighbour is seen
    const i0 = s.i0, p = r[i0], q = r[(i0 + 1) % 4], b1 = r[(i0 + 2) % 4], b0 = r[(i0 + 3) % 4], WL = wall(q, b1), WR = wall(b0, p), D = s.D, Q = (u, t) => lerp2(lerp2(q, b1, Math.min(1, t / WL.L)), lerp2(p, b0, Math.min(1, t / WR.L)), u);
    front(s, wall(p, q), +h.f[i0], s.sa ? s.ys[lv - 1] + 0.9 : top);
    if (s.sa) { const W = wall(Q(1, s.sa), Q(0, s.sa)), y = s.ys[lv - 1], k = Math.floor(s.k1 * 8); F.face(W, 0, W.L, y, top, mul(s.col, 0.9), s.col, k, storey(s, y), k + bays(W.L), storey(s, top)); lid([Q(0, 0), Q(1, 0), Q(1, s.sa), Q(0, s.sa)], y + 0.3, TERRA); }
    for (const [W, nb, left] of [[WL, h.nx, 1], [WR, h.pv, 0]]) {
      const ns = nb?.q && nb.on ? nb.q : null, nD = ns ? ns.D || 1e-3 : 0, cuts = [0, W.L, ...s.prof.map(e => e[0]), ...(ns ? [nD, ...ns.prof.map(e => e[0])] : [])].filter(t => t <= W.L).sort((a, b) => a - b), win = !ns && s.K(67 + left) < 0.6; let t0 = 0, was = null;
      const lay = (t1, v) => { if (was && t1 - t0 > 0.3 && was[0] - was[1] > 0.4) plain(s, W, left ? W.L - t1 : t0, left ? W.L - t0 : t1, was[1], was[0], win); t0 = t1; was = v; };      // pieces of the same height become one
      for (let j = 0; j + 1 < cuts.length; j++) { if (cuts[j + 1] - cuts[j] < 0.05) continue; const m = (cuts[j] + cuts[j + 1]) / 2, y = heightAt(s, m), y0 = ns && m < nD ? heightAt(ns, m) : 0; if (!was || was[0] !== y || was[1] !== y0) lay(cuts[j], [y, y0]); } lay(W.L, null);
    }
    const back = s.sb ? s.ys[s.m] + 0.5 : top, WB = wall(b1, b0); plain(s, WB, 0, WB.L, 0, back, s.K(69) < 0.75);
    if (s.sb) { const y = s.ys[s.m], W = wall(Q(0, s.sb), Q(1, s.sb)); plain(s, W, 0, W.L, y, top, true); if (s.K(70) < 0.6) { const P = [Q(0, s.sb), Q(1, s.sb), Q(1, D + 0.3), Q(0, D + 0.3)]; F.quad([P[0][0], y + 1, P[0][1]], [P[1][0], y + 1, P[1][1]], [P[2][0], y + 0.52, P[2][1]], [P[3][0], y + 0.52, P[3][1]], s.sheet); } else lid([Q(0, s.sb), Q(1, s.sb), Q(1, 1e3), Q(0, 1e3)], back, DECK); }
    if (s.roof !== 'flat') return roof();
    const a = s.sa || 0, b = s.sb || 1e3, e = s.sb || D, room = e - a, m = 0.24 / s.L; lid([Q(0, a), Q(1, a), Q(1, b), Q(0, b)], top, deck);      // as high as the parapets: from below nobody sees the difference
    if (s.cover) { const c0 = a + (s.K(71) < 0.5 ? 0.1 : 2.2); cover([Q(0, c0), Q(1, c0), Q(1, e - 0.1), Q(0, e - 0.1)], H + 2.75, H + 2.45, s.sheet); }
    const hd = Math.min(room - 1.4, 2.5 + s.K(72) * 2), hw = Math.min(1 - 2 * m, (2.1 + s.K(73) * 2.4) / s.L), h0 = a + (room - hd) * (0.45 + s.K(74) * 0.5); if (s.hut && hd > 1.8) { const u0 = s.K(75) < 0.5 ? m : 1 - m - hw, u1 = u0 + hw; hut(s, [Q(u0, h0), Q(u1, h0), Q(u1, h0 + hd), Q(u0, h0 + hd)], H, 2.3 + s.K(76) * 0.35); }
    return;
  }
  for (let i = 0; i < n; i++) {
    const W = wall(r[i], r[(i + 1) % n]), f = +h.f[i] || 0; if (W.L < 0.8) continue;
    if (s.pub || s.church) { if (f === 0 || s.church) { const c = mul(s.col, 0.86); F.face(W, 0, W.L, 0, top, mul(c, 0.8), c); } else F.face(W, 0, W.L, 0, top, mul(s.col, 0.86), s.col, 2, 1, 2 + bays(W.L), Math.min(6.98, 1 + top / (s.ys[1] > 4 ? 3.45 : FLOOR))); }
    else if (f >= 2 && !s.old) front(s, W, f, top); else plain(s, W, 0, W.L, 0, top, s.fw >= 0 ? s.fw > 0 : f === 1 && s.K(80 + i) < 0.7);
  }
  if (s.church) return church(r, H, s.col); if (s.roof !== 'flat') return roof();
  if (n === 4) F.flat(turned(r), top, deck); else for (const t of triangles(r)) F.flat(t, top, deck);
  if (s.cover || s.hut) {      // as in housebits.js: measured from the middle of the house
    const i0 = Math.max(0, s.i0), p = r[i0], q = r[(i0 + 1) % n], el = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, ux = (q[0] - p[0]) / el, uz = (q[1] - p[1]) / el, c = s.c, sg = (c[0] - p[0]) * -uz + (c[1] - p[1]) * ux < 0 ? -1 : 1, vx = -uz * sg, vz = ux * sg, order = (P) => polyArea(P) < 0 ? P : [P[1], P[0], P[3], P[2]];
    if (s.cover) { const D = h.rt ? s.A / el : Math.min(9, s.A / el), up = s.pub ? 1.3 : 2.75, x = (p[0] + q[0]) / 2 + vx * (D / 2 - 0.5), z = (p[1] + q[1]) / 2 + vz * (D / 2 - 0.5), g = (u, v) => [x + ux * u + vx * v, z + uz * u + vz * v]; cover(order([g(-el / 2 - 0.1, -D / 2 - 0.4), g(el / 2 + 0.1, -D / 2 - 0.4), g(el / 2 + 0.1, D / 2 + 0.2), g(-el / 2 - 0.1, D / 2 + 0.2)]), H + up, H + up - 0.3, s.sheet); }
    const w = 1.15 + s.K(72) * 0.5, d = 1.3 + s.K(73) * 0.6, P = [[-w, -d], [w, -d], [w, d], [-w, d]].map(([u, v]) => [c[0] + ux * u + vx * v, c[1] + uz * u + vz * v]); if (s.hut && P.every(e => pointInPoly(e[0], e[1], r))) hut(s, order(P), H, 2.4);
  }
}
/** The parish church as town.js draws it: a steep roof over the nave, the tower with its red cap at the west end. */
function church(r, H, col) {
  const [x0, z0, x1, z1] = boxOf(r), cz = (z0 + z1) / 2, up = H + 4.2, tx = x0 + 2.4, T = 21, R = 2.33; F.quad([x1, H - 0.2, z0 - 0.4], [x0, H - 0.2, z0 - 0.4], [x0, up, cz], [x1, up, cz], CHURCH); F.quad([x0, H - 0.2, z1 + 0.4], [x1, H - 0.2, z1 + 0.4], [x1, up, cz], [x0, up, cz], CHURCH);
  F.quad([x0, H, z0], [x0, H, z1], [x0, up, cz], [x0, up, cz], col); F.quad([x1, H, z1], [x1, H, z0], [x1, up, cz], [x1, up, cz], col); F.box(tx, cz, 1, 0, 2.4, 2.4, 0, T, col, DECK); for (const y of [9, 14.5]) F.box(tx, cz, 1, 0, 2.46, 2.46, y, y + 2.6, mix(col, [0.04, 0.03, 0.025], 0.62));
  const K = [[-R, R], [R, R], [R, -R], [-R, -R]], c = [0.42, 0.045, 0.035]; for (let i = 0; i < 4; i++) { const a = K[i], b = K[(i + 1) % 4], t = [tx, T + 5.5, cz]; F.quad([tx + a[0], T, cz + a[1]], [tx + b[0], T, cz + b[1]], t, t, c); }
}
/** A house of the old village (village.js): bare walls of laterite, brick or limewash under old tiles. Plans with inner corners become the rectangle round them. */
function oldHouse(h) {
  const c = centroid(h.r), k = (i) => hash(c[0], c[1], i), g = 0.86 + k(3) * 0.22, A = Math.abs(polyArea(h.r)), small = A < 28, col = h.ov ? h.ov.s === 'ong' ? mul(LATERITE, g) : h.ov.s === 'gach' ? mul(OLDBRICK, g) : mul(lin(h.ov.c || '#cfc6b4'), 0.84) : k(2) < 0.36 ? mul(LATERITE, g) : k(2) < 0.68 ? mul(OLDBRICK, g) : WASH[Math.floor(k(4) * WASH.length)], v = h.ov, H = v?.h || (small ? 2.1 : 2.5) + k(5) * 0.3, tile = v?.t ? mul(lin(v.t), v.m ? 1 : 0.66) : v ? v.m ? OLDSHEET[0] : TILES[Math.floor(k(7) ** 1.3 * TILES.length)] : small && k(15) < 0.25 ? OLDSHEET[Math.floor(k(16) * OLDSHEET.length)] : TILES[Math.floor(k(7) ** 1.3 * TILES.length)];
  let r = h.r; if (r.length !== 4) { r = wrap(r)?.p; if (!r) return; const q = Math.sqrt(A / (area(r) || 1)), m = centroid(r); if (q < 0.97) r = r.map(p => lerp2(m, p, Math.max(0.6, q))); } if (polyArea(r) < 0) r = [r[3], r[2], r[1], r[0]];
  const W = Math.min(Math.hypot(r[1][0] - r[0][0], r[1][1] - r[0][1]), Math.hypot(r[2][0] - r[1][0], r[2][1] - r[1][1])); for (let i = 0; i < 4; i++) { const w = wall(r[i], r[(i + 1) % 4]); F.face(w, 0, w.L, 0, H, mul(col, 0.8), col); }
  pitched(r, H, Math.min(3.1, W / 2 * (h.ov?.slope || 0.62 + k(6) * 0.12)), 0.45, tile, () => col, -1);
}

// ------------------------------------------------------------------ the map cell
const m10 = (p) => [p[0] / 10, p[1] / 10];
/** The data of a cell unpacked as town.js does it: enough of a Town to ask it where houses and streets are. */
function read(d, rect, id) {
  const roads = d.roads.map(r => ({ ...r, p: r.p.map(m10) })); let houses = d.buildings.map(b => ({ ...b, r: b.r.map(m10) })); const blocks = blockOutlines(houses); if (blocks.length) houses = houses.filter(h => !blocks.includes(h));
  for (const w of d.fill || []) rowHouses(w, houses); for (const h of houses) h.vil = isOldHouse(h);
  const spans = roads.filter(r => r.k === 'r' && /^Cầu /.test(r.n || '') && !/Trì|Cầu Hang/.test(r.n)); if (spans.length) { const near = (q) => spans.some(r => r.p.some((a, i) => { const c = r.p[i + 1]; if (!c) return false; const dx = c[0] - a[0], dz = c[1] - a[1], t = Math.max(0, Math.min(1, ((q[0] - a[0]) * dx + (q[1] - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(q[0] - a[0] - dx * t, q[1] - a[1] - dz * t) < r.w / 2 + 16; })); houses = houses.filter(h => !h.row || !near(h.r[0])); }
  const t = Object.assign(Object.create(Town.prototype), { cfg: { rect, id }, data: d, T: (p) => p, inB: (x, z, pad = 0) => x >= rect[0] - pad && x <= rect[1] + pad && z >= rect[2] - pad && z <= rect[3] + pad, roads, streets: roads.concat((d.nr || []).map(([w, o, ...q]) => ({ k: 'r', w: w / 10, w0: q[4] / 10 || undefined, o, p: [m10(q), m10(q.slice(2))] }))), houses, blocks, spans, clear: [...(d.clear || []), ...(d.nc || [])].map(q => q.map(m10)), green: d.green.map(g => ({ ...g, r: g.r.map(m10) })), water: [...d.water, ...(d.pond || [])].map(r => r.map(m10)), rivers: d.rivers.map(r => ({ w: r.w, p: r.p.map(m10) })), bGrid: new Map() });
  houses.forEach((h, i) => { const b = boxOf(h.r); for (let x = Math.floor(b[0] / 16); x <= Math.floor(b[2] / 16); x++) for (let z = Math.floor(b[1] / 16); z <= Math.floor(b[3] / 16); z++) { const k = x + ',' + z; if (!t.bGrid.has(k)) t.bGrid.set(k, []); t.bGrid.get(k).push(i); } }); return t;
}
/** Storeys, colours and roofs come from housebits.js itself: it plans the houses of this list and finds nothing to draw. */
const plan = (t, list) => buildTownHouses({ roads: t.roads, houses: { [Symbol.iterator]: () => list[Symbol.iterator](), forEach() {}, filter: () => [] } }, { root: { add() {} }, SH: {} });
/** The earth under a cell in the tints of openland.js, and the yards round the houses. */
function ground(t) {
  const rc = t.cfg.rect, n = 6, S = (rc[1] - rc[0]) / n, old = t.houses.filter(h => h.vil).length > 20 ? [0.125, 0.107, 0.038] : null, C = []; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const x = rc[0] + i * S, z = rc[2] + j * S; let c; if (old) c = mul(old, 0.84 + noise(x / 70, z / 70, 21) * 0.32); else c = tone(t, x, z).map((v, k) => v * LAND[k]); C.push(c); }
  const at = (i, j) => { const x = rc[0] + i * S, z = rc[2] + j * S; return [i === 0 ? x - 0.3 : i === n ? x + 0.3 : x, j === 0 ? z - 0.3 : j === n ? z + 0.3 : z]; }, col = (i, j) => C[j * (n + 1) + i];      // (a little over the edge: no gaps between neighbours)
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = at(i, j + 1), b = at(i + 1, j + 1), c = at(i + 1, j), d = at(i, j); F.q(a[0], 0, a[1], b[0], 0, b[1], c[0], 0, c[1], d[0], 0, d[1], 0, 1, 0, GRASS); F.corners(col(i, j + 1), col(i + 1, j + 1), col(i + 1, j), col(i, j)); }
}
const yards = (t) => { for (const r of courtShapes(landPlan(t))) if (r.length === 4) F.flat(turned(r), Y.yard - 0.002, CEMENT); for (const h of [...t.houses, ...t.blocks]) { if (h.vil) continue; const c = centroid(h.r), o = h.v ? 2.9 : h.rt ? 1.6 : t.data.us && (h.o || h.g) && !h.a && !h.sv && !h.row && !urban(...c) ? 1 : 4.4, r = turned(h.r.map(p => { const x = p[0] - c[0], z = p[1] - c[1], l = Math.hypot(x, z) || 1; return [p[0] + x / l * o, p[1] + z / l * o]; })), k = h.v ? [0.32, 0.256, 0.184] : CEMENT; if (r.length === 4) F.flat(r, Y.yard, k); else for (const q of triangles(r)) F.flat(q, Y.yard, k); } for (const [kind, q] of landPlan(t)?.yards || []) if (kind !== 'way') F.flat(turned(q), Y.yard, kind === 'pav' ? PAVE : kind === 'earth' ? BARE : CEMENT); };
/** What kind of water a piece of the map belongs to, as water.js judges it. */
function hue(r, tr) { const big = tr.slice().sort((a, b) => area(b) - area(a)).slice(0, 3).map(centroid), M = waterMap(), body = M?.bodies.find(b => big.filter(c => c[0] >= b.box[0] && c[0] <= b.box[2] && c[1] >= b.box[1] && c[1] <= b.box[3] && pointInPoly(c[0], c[1], b.r)).length * 2 > big.length), A = Math.abs(area(r)), k = body ? body.kind : A > 3e5 ? 'lake' : A > 25000 ? 'mere' : 'pond'; return k === 'red' && !M?.course ? 'lake' : k; }
/** Water, parks and woods from above, squares, sandbars. */
function flats(t) {
  const d = t.data, rc = t.cfg.rect;
  for (const g of t.green) if (g.k !== 'f' && g.r.length > 2) { const c = g.k === 'p' ? [LAWN[0] * 0.62, LAWN[1] * 1.12, LAWN[2] * 0.62] : g.k === 'c' ? CEMENT : g.k === 'e' ? BARE : LAND.map((v, i) => v * (ROUGH[g.k] || ROUGH.g)[i]); for (const q of triangles(g.r)) F.flat(q, Y.grass, c); }
  for (const p of d.plaza) for (const q of triangles(p.map(m10))) F.flat(q, Y.pave, PAVE); for (const p of d.pave || []) for (const q of triangles(p.map(m10))) F.flat(q, Y.pave, PAVE);
  let red = false; for (const r of t.water) { const tr = triangles(r); if (!tr.length) continue; const k = hue(r, tr), c = k === 'red' ? mul(HUE.red, 0.67) : HUE[k]; red ||= k === 'red'; for (const q of tr) F.flat(q, Y.water, c, WATER_U); if (k === 'red') shore(turned(r), rc); }
  for (const r of t.rivers) if (r.w > 1.5) F.ribbon(r.p, r.w, Y.water, r.w > 10 ? HUE.river : HUE.ditch, WATER_U); if (red) sandbars(rc);
}
/** The muddy edge of the great river. */
function shore(r, rc) { for (let i = 0; i < r.length; i++) { const a = r[i], b = r[(i + 1) % r.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 1 || [0, 1].some(j => Math.abs(a[j] - b[j]) < 0.1 && rc.slice(j * 2, j * 2 + 2).some(e => Math.abs(a[j] - e) < 0.1))) continue; const nx = (b[1] - a[1]) / L, nz = -(b[0] - a[0]) / L; F.flat(turned([[a[0] - nx * 3, a[1] - nz * 3], [b[0] - nx * 3, b[1] - nz * 3], [b[0] + nx * 4.2, b[1] + nz * 4.2], [a[0] + nx * 4.2, a[1] + nz * 4.2]]), Y.water + 0.02, MUD); } }
/** Sandbars in the bends (water.js decides where): pale sand with a wet rim and grass on its back. */
function sandbars(rc) {
  const M = waterMap(), C = M?.course; if (!C) return; const at = (b, q, t) => { const f = b.i + q * b.l, i = Math.min(C.p.length - 2, Math.floor(f)), k = f - i, bank = b.s > 0 ? C.L : C.R, w = bank[i] + (bank[i + 1] - bank[i]) * k, end = Math.sin(Math.PI * Math.min(1, Math.max(0, q))) ** 0.55, dx = C.d[i][0] + (C.d[i + 1][0] - C.d[i][0]) * k, dz = C.d[i][1] + (C.d[i + 1][1] - C.d[i][1]) * k, o = w - b.off - (1 - end) * b.wide * 0.4 - b.wide * end * (0.86 + 0.28 * noise(q * 9, b.id, 7)) * t; return [C.p[i][0] + (C.p[i + 1][0] - C.p[i][0]) * k - dz * o * b.s, C.p[i][1] + (C.p[i + 1][1] - C.p[i][1]) * k + dx * o * b.s]; };
  for (const b of M.bars) { if (!meet(boxOf([0, 0.25, 0.5, 0.75, 1].flatMap(q => [at(b, q, 0), at(b, q, 1)])), [rc[0], rc[2], rc[1], rc[3]], 30)) continue; for (let i = 0; i < b.l; i++) for (const [t0, t1, y, c] of [[0, 1, 0.02, WETSAND], [0.1, 0.9, 0.3, SAND], [0.26, 0.74, 0.55, [0.2, 0.22, 0.075]]]) { const q0 = i / b.l, q1 = (i + 1) / b.l, m = at(b, (q0 + q1) / 2, 0.5); if (m[0] < rc[0] || m[0] >= rc[1] || m[1] < rc[2] || m[1] >= rc[3]) continue; F.flat(turned([at(b, q0, t0), at(b, q1, t0), at(b, q1, t1), at(b, q0, t1)]), Y.water + y, c); } }
}
function streets(t) {
  const d = t.data, old = t.houses.filter(h => h.v).length > t.houses.length * 0.4;
  for (const r of t.roads) {
    if (r.k !== 'r') { F.ribbon(r.p, r.w, Y.pave, PAVE); continue; } const c = isConcrete(r), alley = old && (r.w0 || r.w) <= 5.5; if (r.w >= 5 && !r.nv) { const l = looks(t, r), k = l.pv[1]; if (k !== 'grass' && k !== 'none' && k !== 0) F.ribbon(r.p, r.w + (old ? 3.4 : r.w >= 7 ? l.vw[1] * 2 : 3.6), Y.pave, k === 'earth' ? DUST : k === 'asphalt' ? ASPHALT : r.w >= 7 && k !== 'concrete' ? PAVE : CEMENT); }
    F.ribbon(r.p, alley ? r.w * 0.76 + 0.56 : r.w, c || alley ? Y.lane : Y.road, alley ? BRICK : c ? isEarth(r) ? BARE : CONCRETE : ASPHALT);
  }
  for (const r of d.med || []) F.ribbon(r.p.map(m10), Math.min(r.w, 6), Y.mark, r.x ? ASPHALT : BUND);
  for (const r of t.spans) for (let i = 0; i + 1 < r.p.length; i++) { const a = r.p[i], b = r.p[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 1) continue; const dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L; for (const s of [-1, 1]) { const o = (r.w / 2 + 0.35) * s; F.box((a[0] + b[0]) / 2 - dz * o, (a[1] + b[1]) / 2 + dx * o, dx, dz, L / 2, 0.14, 0, 0.95, [0.5, 0.5, 0.48]); } }
  for (const [x, z, dx, dz, hu, hv, y0, y1, col, solid] of d.box || []) if (y1 > 1.1 && solid !== 22 && solid !== 23 && (hu > 1 || y1 > 3) && y0 < 6) F.box(x / 10, z / 10, dx, dz, hu, hv, y0, y1, lin(col));      // walls, gates and canopies of the surveyed streets (22, 23: wire net and creeper, one looks through them)
}
/** What a field must not lie on, as taken() in fields.js lists it, only the boxes: how many of them touch a plot decides there about its vegetables, how many houses stand in it whether it is laid at all. */
function crowd(t) {
  const L = [], add = (o, house = 0) => { if (o) L.push([...o.box, house]); }, any = (r) => { if (r.length > 2) for (const p of triangles(r)) L.push([...boxOf(p), 0]); }, d = t.data;
  for (const r of t.streets) for (const q of along(r.p, r.w + (r.k !== 'r' ? 1 : r.w >= 5 ? 6 : r.w0 >= 5 ? 4.4 : 2))) add(q); for (const h of t.houses) add(wrap(h.r, h.vil ? 2 : h.v ? 3 : 4.4), 1); for (const g of t.green) if (g.k !== 'f') any(g.r);
  for (const r of [...d.plaza, ...(d.pave || []), ...(d.bare || []), ...(d.lm || []).flatMap(l => l[7])]) any(r.map(m10)); for (const r of t.water) { any(r); for (const q of along([...r, r[0], r[1]], 7)) add(q); } for (const r of t.rivers) for (const q of along(r.p, r.w + 4)) add(q);
  return (b) => { let n = 0, homes = 0; for (const o of L) if (meet(o, b)) { n++; if (o[4] && o[0] + o[2] > b[0] * 2 && o[0] + o[2] < b[2] * 2 && o[1] + o[3] > b[1] * 2 && o[1] + o[3] < b[3] * 2) homes++; } return [n, homes]; };
}
/** The plots of the fields, where and in the colours in which fields.js lays them; maize stands as a low block where no street or yard crosses it. */
function fields(t) {
  const rc = t.cfg.rect, L = t.green.filter(g => g.k === 'f' && g.r.length > 2).map(g => ({ r: turned(g.r), box: boxOf(g.r) })), land = landPlan(t); if (!L.length && !(t.data.us || '').includes('f')) return; const S = harvest(), warm = month() < 7 || month() > 10, id = hash(rc[0], rc[2], 3) * 997, H = (i, j, k) => hash(i, j + id, k);
  let sx = 0, sz = 0; for (const r of t.roads) if (r.k === 'r' && r.w >= 3.5) for (let i = 0; i + 1 < r.p.length; i++) { const dx = r.p[i + 1][0] - r.p[i][0], dz = r.p[i + 1][1] - r.p[i][1], l = Math.hypot(dx, dz), a = Math.atan2(dz, dx) * 4; sx += Math.cos(a) * l; sz += Math.sin(a) * l; }
  const turn = Math.hypot(sx, sz) > 60 ? Math.atan2(sz, sx) / 4 : (hash(Math.floor(rc[0] / 900), Math.floor(rc[2] / 900), 4) - 0.5) * 0.9, c = Math.cos(turn), s = Math.sin(turn), at = (u, v) => [u * c - v * s, u * s + v * c], kb = boxOf([[rc[0], rc[2]], [rc[1], rc[2]], [rc[1], rc[3]], [rc[0], rc[3]]].map(([x, z]) => [x * c + z * s, z * c - x * s]));
  const U = (i) => i * 31 + (H(i, 0, 1) - 0.5) * 9, V = (i, j) => j * 23 + (H(Math.floor(i / 2), j, 2) - 0.5) * 8, wide = (i) => (((i % 4) + 4) % 4 ? 0.4 : 1.7), near = crowd(t);
  for (let i = Math.floor(kb[0] / 31) - 1, i1 = Math.ceil(kb[2] / 31) + 1; i <= i1; i++) { const u0 = U(i) + wide(i), u1 = U(i + 1) - wide(i + 1); for (let j = Math.floor(kb[1] / 23) - 1, j1 = Math.ceil(kb[3] / 23) + 1; j <= j1; j++) {
    const v0 = V(i, j) + (j % 3 ? 0.4 : 0.75), v1 = V(i, j + 1) - ((j + 1) % 3 ? 0.4 : 0.75), Q = turned([at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)]), mid = at((u0 + u1) / 2, (v0 + v1) / 2); if (!t.inB(mid[0], mid[1], 14)) continue;
    const b = boxOf(Q), pieces = []; for (const f of L) { if (!meet(b, f.box)) continue; const k = [...Q, mid].filter(p => pointInPoly(p[0], p[1], f.r)).length; if (k === 5) { pieces.push(Q); break; } if (k) { const q = clip(f.r, Q); if (q.length > 2) pieces.push(...(q.length === 4 ? [q] : triangles(q))); } } if (pieces.length && land?.square(...mid) === 'g') continue; if (!pieces.length) { if (!land || [mid, ...Q].filter(p => t.inB(p[0], p[1]) ? land.square(p[0], p[1]) === 'f' : land.square(...mid) === 'f').length < 4) continue; const q = clip([[rc[0], rc[2]], [rc[1], rc[2]], [rc[1], rc[3]], [rc[0], rc[3]]], Q); if (q.length < 3) continue; pieces.push(area(q) > area(Q) * 0.999 ? Q : turned(q)); } const [holes, homes] = near(b); if (homes > 3) continue;
    const low = floodLand(mid[0], mid[1]), k = H(Math.floor(i / 2), Math.floor(j / 2), 5) * 0.6 + H(i, j, 6) * 0.4, veg = S.greens * (holes > 1 ? 1.5 : 1); let kind = low ? (warm ? (k < 0.45 ? 'maize' : k < 0.72 ? 'greens' : null) : k < 0.3 ? 'greens' : null) : k < 0.2 + veg * 0.55 && k > 0.2 - veg * 0.55 ? 'greens' : k > 0.62 - S.maize * 0.6 && k < 0.62 + S.maize * 0.6 ? 'maize' : S.main; if (!kind) continue; if (kind === 'wet' && H(Math.floor(i / 2), Math.floor(j / 2), 15) * 0.7 + H(i, j, 16) * 0.3 < S.bare) kind = 'bare';
    const f = 0.88 + H(i, j, 9) * 0.24, w = (H(i, j, 10) - 0.5) * 0.14, col = CROP[kind].map((q, z) => q * f * (1 + w * (1 - z)) * (kind === S.main ? S.tint[z] : 1)), y = kind === 'maize' && !holes ? 1.2 + H(i, j, 13) * 0.4 : Y.field; for (const p of pieces) F.flat(p, y, col, kind === 'bare' ? WATER_U : WHITE_U);
    if (y > 1 && pieces[0] === Q) for (let e = 0; e < 4; e++) { const a = Q[(e + 1) % 4], g = Q[e], W = wall(g, a); F.face(W, 0, W.L, 0, y, mul(col, 0.5), col); }
  } }
}

// ------------------------------------------------------------------ trees
const PIC = new Map(), LOTS = new WeakSet(), MET = new Set(); let LEAF = null;
/** Half the width and the height of each kind of tree at size 1, as trees.js makes them. */
const SIZE = { sau: [3.9, 7.8], xacu: [4.5, 8.9], bang: [3.4, 6.9], phuong: [4.2, 8.4], muong: [3.6, 7.3], lim: [5.4, 10.8], da: [5.8, 11.6], tre: [3.8, 7.7], nhan: [3.6, 7.1], vai: [3.5, 7], mit: [3.4, 6.8], xoai: [3.7, 7.3], keo: [4.4, 8.8], hoangyen: [3.6, 7.3], bangdo: [3.4, 6.9], bachtan: [4.2, 8.4], co: [2.3, 4.6], co2: [2.3, 4.6], giay: [2.4, 4.8] };
/** Which kinds the full cells have planted so far. */
function met(world) { for (const l of world.grove?.lots || []) if (!LOTS.has(l)) { LOTS.add(l); for (const k of l.kind) MET.add(k); } }
/** Where the picture of a kind of tree is and how large it is. To paint a new one takes trees.js about a tenth of a second, which nobody shall notice in the middle of a walk: a kind
 *  that no full cell has met yet borrows the picture of another one, in its own size; palms, papayas and bananas are left out until then. */
function picture(kind) {
  let p = PIC.get(kind); if (p) return p; if (!MET.has(kind)) { if (!SIZE[kind]) return null; const o = Object.keys(SIZE).find(k => MET.has(k)); if (o) return { ...picture(o), w: SIZE[kind][0], h: SIZE[kind][1] }; kind = 'sau'; MET.add(kind); }
  const m = farOne(kind), P = m.geometry.attributes.position.array, U = m.geometry.attributes.uv.array; LEAF = m.material; LEAF.color.setRGB(1, 1, 1); PIC.set(kind, p = { u: Math.min(U[0], U[2]), v: U[1], w: Math.hypot(P[0], P[2]), h: P[7] }); m.geometry.dispose(); return p;      // (farOne brightens the shared material for a portrait; here all trees keep theirs)
}
/** All trees that the full cell plants, at the same places: along the streets, surveyed ones, woods, gardens. [x, z, size, 1 | 2, kind, foot] */
function* plant(t, bare, blocked) {
  const d = t.data, T = [], own = new Set(d.nt || []);
  for (const r of t.roads) {
    for (const e of streetTrees(t, r, own)) T.push(e.slice(0, 5));
  }
  yield; for (const [kind, q] of lands(t)) for (const e of landTrees(t, kind, q)) if (!LOW_KINDS.has(e[4])) T.push(e);
  for (const [x, z, k, kind] of d.tree || []) if (!t.onRoad(x / 10, z / 10, 0.4) && !t.insideHouse(x / 10, z / 10)) T.push([x / 10, z / 10, k, 1, kind || kindHere(t, x / 10, z / 10)]); for (const [x, z, s, kind] of d.vt || []) if (!t.insideHouse(x / 10, z / 10)) T.push([x / 10, z / 10, s, 1, kind]); T.push(...palmTrees(d.palm)); for (const [x, z, kind, k, y] of d.pl || []) if (!LOW_KINDS.has(kind)) T.push([x / 10, z / 10, k || 1, 1, kind, y || 0]);
  for (const h of t.houses) if (h.sb || h.a?.o?.back) for (const e of yardTrees(h)) if (!t.onRoad(e[0], e[1], 0.4)) T.push(e); 
  yield; let n = 0;
  for (const [x, z, r, kind] of d.tr || []) if (!t.insideHouse(x / 10, z / 10) && !t.onRoad(x / 10, z / 10, 0.4)) T.push(crownTree(x / 10, z / 10, r, kind));
  for (const g of t.green) { if (g.k !== 'w' && g.k !== 'g' && g.k !== 'o') continue; const [x0, z0, x1, z1] = boxOf(g.r), step = g.s || (g.k === 'o' ? 7 : g.k === 'w' ? 11 : 20); for (let x = x0; x < x1; x += step) for (let z = z0; z < z1; z += step) { const px = x + hash(x, z) * step, pz = z + hash(z, x) * step; if (pointInPoly(px, pz, g.r) && !t.insideHouse(px, pz) && !t.onRoad(px, pz, 1.5) && !blocked(px, pz) && !bare.some(r => pointInPoly(px, pz, r))) T.push(g.k === 'o' ? [px, pz, 0.75 + hash(px, pz, 3) * 0.4, 1, g.t || gardenKind(px, pz)] : [px, pz, 0.9 + hash(px, pz, 3) * 0.7, 1, woodKind(px, pz)]); if (++n % 400 === 0) yield; } }
  yield; const ctx = { trees: T }; if (d.us) { for (const e of openTrees(t, blocked)) if (!LOW_KINDS.has(e[4])) T.push(e); yield; } else if (!d.vic) gardens(t, ctx, (x, z) => blocked(x, z) || bare.some(r => pointInPoly(x, z, r)) || t.water.some(r => pointInPoly(x, z, r))); const wet = t.water.map(r => ({ r, b: boxOf(r) })); return T.filter(e => !onLake(e[0], e[1]) && !wet.some(w => e[0] >= w.b[0] && e[0] <= w.b[2] && e[1] >= w.b[1] && e[1] <= w.b[3] && pointInPoly(e[0], e[1], w.r)));
}
const kindOf = (t) => { const x = Math.floor(t[0] / 70), z = Math.floor(t[1] / 70); return DYE[t[4]]?.[0] || t[4] || (t[3] === 2 ? 'lim' : hash(x, z, 9) < 0.16 ? 'muong' : STREET_KINDS[Math.floor(hash(x, z, 8) * STREET_KINDS.length)]); };      // as in trees.js
/** Two crossed pictures per tree, in the size, colour and direction in which trees.js draws the same tree far away (it takes three). */
function grove(T) {
  const Q = new Map(); T = T.filter(t => { const k = t[4]; if (!Q.has(k)) Q.set(k, picture(k)); return Q.get(k); }); const n = T.length; if (!n) return null; const P = new Float32Array(n * 24), N = new Int8Array(n * 32), U = new Uint16Array(n * 16), C = new Uint8Array(n * 24), I = n > 8191 ? new Uint32Array(n * 12) : new Uint16Array(n * 12); let v = 0, k = 0;
  T.forEach((t, i) => {
    const [x, z] = t, q = Q.get(t[4]), y0 = t[5] || 0, a = t[2] * (0.94 + hash(x, z, 6) * 0.12), b = a * (0.95 + hash(z, x) * 0.16), yaw = hash(x, z) * 6.28, g = 0.82 + hash(x, z, 7) * 0.3, dye = t[6] || [1, 1, 1], r = Math.min(255, g * (0.92 + hash(z, 3) * 0.18) * 190 * dye[0]), gg = Math.min(255, g * 190 * dye[1]), bl = Math.min(255, g * 0.94 * 190 * dye[2]);
    for (let s = 0; s < 2; s++) { const e = yaw + s * Math.PI / 2, ux = Math.cos(e), uz = -Math.sin(e), flip = (s + i) % 2 ? -1 : 1, w = q.w * a, o = v; for (const [X, Yy] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { P[v * 3] = x + ux * w * X; P[v * 3 + 1] = y0 + q.h * b * Yy; P[v * 3 + 2] = z + uz * w * X; const l = Math.hypot(0.75, 0.25 + Yy * 0.6); N[v * 4] = ux * X * 0.75 / l * 127; N[v * 4 + 1] = (0.25 + Yy * 0.6) / l * 127; N[v * 4 + 2] = uz * X * 0.75 / l * 127; U[v * 2] = (q.u + (X * flip * 0.5 + 0.5) / COLS) * 65535; U[v * 2 + 1] = Math.min(1, q.v + Yy / LINES) * 65535; C[v * 3] = r; C[v * 3 + 1] = gg; C[v * 3 + 2] = bl; v++; } I[k++] = o; I[k++] = o + 1; I[k++] = o + 2; I[k++] = o; I[k++] = o + 2; I[k++] = o + 3; }
  });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 4, true)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2, true)); g.setAttribute('color', new THREE.BufferAttribute(C, 3, true)); g.setIndex(new THREE.BufferAttribute(I, 1)); return still(g, LEAF);      // (three numbers per colour, as in trees.js: with four, three would change the program of the shared material from mesh to mesh)
}

// ------------------------------------------------------------------ hand-made places
let MARKS = null, asked = null;
/** The outlines of the hand-made buildings (farmarks.js, a file of its own because low qualities never need it). */
const marks = () => { asked ||= import('./farmarks.js').then(m => { MARKS = m; }).catch((e) => { console.warn(e); MARKS = { mark: () => null }; }); return MARKS; };
function stand(k) { for (const e of k) F.quad(e[0], e[1], e[2], e[2], e[3]); }
/** The houses round the crossroads at the hospital, as long as farmarks.js does not hold them: blocks in their real outline and height with the windows of the small picture (n = storeys of them), so that a tower of 40 m does not spring up out of nothing. */
const NTFAR = {
  nthospital(B) { const R = (a, b) => [[a[0], b[0]], [a[1], b[0]], [a[1], b[1]], [a[0], b[1]]].map(p => H.P(...p)); B(R([0, H.A], [0, 24]), 0, 18.2, '#dcdad0', 5); B(R([0, H.A], [24, H.B]), 0, 17.6, '#dcdad0', 5); B(R(HTOWER.a, HTOWER.b), 17.6, 41, '#dcdad0', 6); for (const o of HOTHERS) B(o.pts, o.id === 'shed' ? 2.6 : 0, { A5: 18.9, canteen: 5.8, shed: 4, E1: 9.4 }[o.id], o.col, o.storeys > 1 ? o.storeys : 0, o.roof === 'tiles' ? '#8a4a38' : o.roof === 'blue' ? '#3c78a8' : null); },
  ntflats(B) { const R = ([a, b, c, d]) => [[a, c], [b, c], [b, d], [a, d]].map(p => FLATS.P(...p)); B(R(FLATS.E), 0, 25.4, '#f0eee6', 6, '#b5563a'); B(R(FLATS.W), 0, 25.4, '#f0eee6', 6, '#b5563a'); B(Array.from({ length: 12 }, (_, i) => FLATS.P(Math.cos(i * Math.PI / 6) * FLATS.r, Math.sin(i * Math.PI / 6) * FLATS.r)), 0, 26.8, '#f0eee6', 6); },
  ntshops(B) { for (const r of SHOPROWS) { let a = r.id === 'W2' ? 2.4 : 0; for (const h of ROWS[r.id]) { B([[a, 0], [a + h.w, 0], [a + h.w, r.deep], [a, r.deep]].map(p => r.P(...p)), 0, h.g + (h.lv - 1) * h.th + 0.5, h.paint, h.lv - 1, h.roofCol); a += h.w; } } },
};
function block(pts, y0, y1, c, n, roof) {
  const r = turned(pts.map(p => toWorld(...p))), col = mul(lin(c), 0.95); r.forEach((p, i) => { const W = wall(p, r[(i + 1) % r.length]), k = Math.floor(hash(W.x, W.z, 93) * 8); if (n) F.face(W, 0, W.L, y0, y1, mul(col, 0.86), col, k, 1, k + bays(W.L), Math.min(6.98, 1 + n)); else F.face(W, 0, W.L, y0, y1, mul(col, 0.86), col); });
  const top = roof ? mul(lin(roof), 0.8) : DECK; for (const t of r.length === 4 ? [r] : triangles(r)) F.flat(turned(t), y1, top);
}

/** Makes one light cell in small steps; returns { town, trees } (meshes). w = { data, rect, id, bare ground?, blocked, mark } */
export function* make(w) {
  const { data: d, rect } = w; F.n = 0; const t = read(d, rect, w.id), old = t.houses.filter(h => h.vil), rest = t.houses.filter(h => !h.vil); yield;
  for (let i = 0; i < rest.length; i += 150) { plan(t, rest.slice(i, i + 150)); yield; }
  if (!w.noGround) ground(t); yards(t); flats(t); streets(t); yield; fields(t); yield;
  for (let i = 0; i < rest.length; i++) { house(rest[i]); if (i % 100 === 99) yield; } for (const h of old) oldHouse(h); if (w.mark) stand(w.mark.faces); else for (const l of d.lm || []) NTFAR[l[0]]?.(block); yield;
  const T = yield* plant(t, (d.bare || []).map(r => r.map(m10)), w.blocked); for (const e of w.mark?.trees || []) T.push(e); yield;
  for (const e of T) { e[6] = DYE[e[4]]?.[1]; e[4] = kindOf(e); }
  const town = F.mesh(skin().mat); yield; return { town, trees: grove(T) };
}

// ------------------------------------------------------------------ the ring
const MORE = 60, LEAD = 2.5, KEEP = 280;      // light cells are made so many metres before anybody can see them, counted from where the player will be in so many seconds, and kept so far beyond
export class Ring {
  constructor(region) {
    this.region = region; this.world = region.world; this.cells = new Map(); this.job = null; this.lamps = false; this.wait = null; this.eye = null; this.way = [0, 0]; this.run = [0, 0]; this.at = 0; this.rest = 0; this.gaps = false; this.stat = { made: 0, ms: 0, slow: 0 };
    this.root = new THREE.Group(); this.root.name = 'far'; this.root.matrixAutoUpdate = false; if (loadSettings().quality !== 'low') this.warm();
  }
  /** The material goes into the scene unseen, so that it is compiled together with all others before the game starts. */
  warm() { if (this.root.children.length) return; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(12), 4, true)); g.setAttribute('uv', new THREE.BufferAttribute(new Uint16Array(6), 2, true)); g.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(12), 4, true)); const m = new THREE.Mesh(g, skin().mat); m.visible = false; this.root.add(m); this.world.root.add(this.root); marks(); }
  /** How far the ring reaches: a little farther than the haze lets anybody see. 0 = there is none (low quality, drizzle, thick mist: then the full cells are enough). */
  get R() { const f = this.world.scene?.fog, d = f ? f.far * (1 + (f.rise || 0)) : 0; return d > 345 ? d + 15 : 0; }
  has(k) { return this.cells.has(k); }
  /** The site of the citadel and the cells that share its ground (region.js finds them when it builds the site, which may be much later). */
  cit() {
    if (this.moat || !MARKS?.moat) return this.moat; const r = this.moat = MARKS.moat, b = boxOf(r), C = this.region.C, x0 = Math.floor((b[0] - 4) / C), x1 = Math.floor((b[2] + 4) / C), z0 = Math.floor((b[1] - 4) / C), z1 = Math.floor((b[3] + 4) / C); this.citCells = new Set(); for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) this.citCells.add(x + ',' + z);
    this.citRect = [x0 * C, (x1 + 1) * C, z0 * C, (z1 + 1) * C]; return r;
  }
  gapSite(x, z) { const r = this.citRect; return Math.hypot(Math.max(r[0] - x, 0, x - r[1]), Math.max(r[2] - z, 0, z - r[3])); }
  /** The next light cell to make: holes first, the nearest first, what the player looks at before what lies behind; the light twins of cells that stand there in full come last. */
  next(x, z) {
    if (!marks()) return null; const g = this.region, R = this.R + MORE, now = performance.now(), [X, Z] = this.soon(x, z), list = g.wanted(x, z, R).filter(w => !this.cells.has(w.k)); if (Math.hypot(X - x, Z - z) > 20) for (const w of g.wanted(X, Z, R)) if (!this.cells.has(w.k) && !list.some(e => e.k === w.k)) list.push({ ...w, d: g.gap(w, x, z) });
    if (this.cit() && !this.cells.has('site')) { const d = this.gapSite(x, z); if (d < R) list.push({ d, k: 'site', cx: g.index.citadel.x / g.C - 0.5, cz: g.index.citadel.z / g.C - 0.5 }); }
    for (const w of list) { const dx = (w.cx + 0.5) * g.C - x, dz = (w.cz + 0.5) * g.C - z, l = Math.hypot(dx, dz) || 1, t = w.k === 'site' ? g.site?.root : g.cells.get(w.k)?.root; w.s = w.d * (1 - 0.4 * (dx * this.way[0] + dz * this.way[1]) / l) + (t ? 3000 : 0); } list.sort((a, b) => a.s - b.s); this.gaps = list.some(w => w.s < 3000 && w.d < R - 20);
    if (this.wait && (this.wait.data || !this.wait.promise)) this.wait = null;
    for (const w of list) {
      if (w.k === 'site') return { k: w.k, site: true };
      const T = g.index.tile, key = Math.floor(w.cx / T) + '_' + Math.floor(w.cz / T), t = g.tiles.get(key); if (!t?.data) { if (this.wait || t?.promise || t?.retry > now) continue; const e = g.tile(w.cx, w.cz); if (!e.data) { this.wait = e; continue; } }      // one file at a time is fetched for the ring
      const data = g.tiles.get(key).data[w.k], C = g.C, cit = this.citCells?.has(w.k), moat = this.moat; return { k: w.k, id: 'c' + w.k, cx: w.cx, cz: w.cz, data: data || NOTHING, rect: [w.cx * C, (w.cx + 1) * C, w.cz * C, (w.cz + 1) * C], noGround: cit || LAKE_CELLS.has(w.k), blocked: cit ? (a, b) => pointInPoly(a, b, moat) : () => false, mark: data?.lm && MARKS.mark(w.k) };
    }
    if (!this.wait) for (const w of g.wanted(X, Z, R + 350)) { const t = g.tiles.get(Math.floor(w.cx / g.index.tile) + '_' + Math.floor(w.cz / g.index.tile)); if (!t || (!t.data && !t.promise && !(t.retry > now))) { this.wait = g.tile(w.cx, w.cz); break; } }      // nothing to do: have the next map file ready
    return null;
  }
  /** Works for a few milliseconds, longer while there are holes in the view (after a jump); called in every picture in which no full cell was built. */
  step(x, z) {
    const t0 = performance.now(); if (!this.R || (!this.job && t0 < this.rest)) return; if (!this.root.parent) this.warm();
    do {
      if (!this.job) { const w = this.next(x, z); if (!w) { this.rest = t0 + 100; return; } met(this.world); this.job = { w, it: w.site ? siteOf(this.citRect) : make(w), ms: 0 }; }
      const a = performance.now(); let r; try { r = this.job.it.next(); } catch (e) { console.warn('far.js', this.job.w.k, e); r = { done: true, value: {} }; } const used = performance.now() - a;      // (a cell that cannot be drawn stays empty: the game goes on)
      this.job.ms += used; this.stat.slow = Math.max(this.stat.slow, used); if (!r.done) continue;
      const { w } = this.job, c = { cx: w.cx, cz: w.cz, k: w.k, site: w.site, root: new THREE.Group(), ms: this.job.ms }; c.root.name = 'far-' + w.k; c.root.matrixAutoUpdate = false; for (const m of [r.value.town, r.value.trees]) if (m) c.root.add(m);
      this.stat.made++; this.stat.ms += this.job.ms; this.job = null; this.cells.set(c.k, c); this.root.add(c.root); this.region.show(x, z);
    } while (performance.now() - t0 < (this.gaps ? 8 : 3));
  }
  /** Light cells show where the full one does not. */
  show(x, z) { const R = this.R, g = this.region; for (const c of this.cells.values()) { const full = c.site ? g.site?.root : g.cells.get(c.k)?.root; c.root.visible = (c.site ? this.gapSite(x, z) : g.gap(c, x, z)) < R && !full?.visible; } }
  /** Where the player will be soon if he goes on like this. */
  soon(x, z) { const k = Math.min(LEAD, 500 / (Math.hypot(...this.run) || 1)); return [x + this.run[0] * k, z + this.run[1] * k]; }
  /** Once per tick: the way ahead, the lamps, and what is left far behind. */
  tick(x, z, look) {
    const now = performance.now(), dt = (now - this.at) / 1000; if (this.eye && dt > 0.05) { const dx = (x - this.eye[0]) / dt, dz = (z - this.eye[1]) / dt; this.run = Math.hypot(dx, dz) < 500 ? [(this.run[0] + dx) / 2, (this.run[1] + dz) / 2] : [0, 0]; } this.eye = [x, z]; this.at = now; if (look) { const l = Math.hypot(look[0], look[1]) || 1; this.way = [look[0] / l, look[1] / l]; }
    const glow = Math.min(1, (this.world.lampMaterial?.emissiveIntensity || 0) / 6), on = glow > 0; if (SKIN) { SKIN.mat.emissive.setScalar(0.85 * glow); if (on !== this.lamps) { this.lamps = on; const m = SKIN.mat; m.emissiveMap = on ? SKIN.lit : null; m.needsUpdate = true; } }
    const R = this.R, [X, Z] = this.soon(x, z), d = (c, x, z) => c.site ? this.gapSite(x, z) : this.region.gap(c, x, z); for (const [k, c] of this.cells) if (!R || (d(c, x, z) > R + KEEP && d(c, X, Z) > R + KEEP)) { this.drop(k); if (R) break; } if (!R) this.job = null;
  }
  /** After a jump: everything out of reach at once. */
  trim(x, z) { for (const [k, c] of this.cells) if ((c.site ? this.gapSite(x, z) : this.region.gap(c, x, z)) > this.R + KEEP) this.drop(k); this.eye = null; this.run = [0, 0]; this.rest = 0; }
  drop(k) { const c = this.cells.get(k); if (!c) return; c.root.traverse(o => o.geometry?.dispose()); c.root.removeFromParent(); this.cells.delete(k); }
}
const NOTHING = { roads: [], buildings: [], green: [], water: [], plaza: [], rivers: [], labels: [] };
/** The old citadel from afar: walls, gates, flag tower and halls as they were cut down in farmarks.js, its trees, the moat, and the ground of the cells round it. */
function* siteOf(rect) {
  const w = MARKS.citadel(); yield; F.n = 0; const moat = turned(w.moat), rc = [[rect[0] - 0.3, rect[2] - 0.3], [rect[1] + 0.3, rect[2] - 0.3], [rect[1] + 0.3, rect[3] + 0.3], [rect[0] - 0.3, rect[3] + 0.3]], V = (r) => r.map(p => new THREE.Vector2(p[0], p[1])), all = [...rc, ...moat]; for (const t of THREE.ShapeUtils.triangulateShape(V(rc), [V(moat)])) F.flat(turned(t.map(i => all[i])), 0, GRASS); for (const t of triangles(moat)) F.flat(t, -0.7, HUE.moat, WATER_U);
  for (const t of triangles(w.bank)) F.flat(t, 0, LAWN); yield; stand(w.faces); yield; const town = F.mesh(skin().mat); yield; return { town, trees: grove(w.trees) };
}
