// The town houses of Sơn Tây: what each one looks like (plan), its walls and roof (one mesh per cell), the small things on it that are
// only built when somebody is near, and the small things of the street (tree pits, signs, wires, manholes, parked motorbikes).
// Streets surveyed by eye (h.a, see tools/survey) keep their storeys, colours and signs. Every other house is NOT a portrait of the real
// one: the map only gives its outline, or nothing at all; it is drawn as a typical tube house of a small town in the north, from where it stands
// (hash of the position), so that all players see the same street.
import * as THREE from 'three';
import { pointInPoly } from './kit.js';
import { hash, lerp2, polyArea, centroid, lin, tileUV, FRONT, INSIDE, SIGNS, COMMON_SIGNS, signUV, canvasTex, MANYSHADE, STOCK, ink, signLetters, nameUV, nameAtlas } from './townkit.js';
import { rowRings, unpackRow } from './rows.js';
import { BAY, WIDE, STRIP, SMALL, HANG, BIT, wideUV, stripUV, paintBits } from './housetiles.js';

const G0 = 3.6, FLOOR = 3.3, PAR = 0.75;
const pal = (t) => t.split(' ').flatMap(e => { const [c, n = 1] = e.split('*'), q = lin('#' + c); return Array.from({ length: +n }, () => q); }), pick = (l, t) => l[Math.min(l.length - 1, Math.floor(t * l.length))], mul = (c, k) => [c[0] * k, c[1] * k, c[2] * k], mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
// paint of the fronts by the age of the house: before 2000, the years after, "neo-classical", modern
const PAINT = [pal('efe2bf*4 f1dc92*5 e8c766*4 c2dbc8*4 a7ccb9*3 bfd5e3*3 e5b99a*3 d79a76*2 d39d45*2 92b083*2 e2e0d8*2 8fb3c9*2'), pal('f3ead2*4 f3f1ea*5 e6d39c*4 f1dc92*3 bfd5e3*4 9abbd2*2 e5b99a*3 e8c8c2*3 c2dbc8*3 e2e0d8*3 b16b4b c7c2da bdbcb6*2'), pal('f3ead2*4 efe2bf*4 f6f3ea*4 e6d39c*3 e8c766*2 d8cdb4*2'), pal('f3f1ea*5 e2e0d8*3 bdbcb6*3 8e9497*2 a58767*2 6f7678 d9d2c4*3 b16b4b*2')];
const MORTAR = pal('a9a59a*2 b3aea1 98948a*2 8d8a82 bcb8ac'), DOOR = pal('8b949b*4 6f8798*3 5f7f6d*2 b9b4a4*3 7a4a3a*2 a9b1b6*3 4f6f86 9a8a6a*2 d9d6cc*2'), SHEET = pal('2f5f96*4 3c78a8*2 2f6f57*3 8e3a2c*4 a5513a*2 8b9196*3 b4b8ba*2'), RAIL = pal('2a2c2e*4 e9e7e0*4 5d6a62 8a7444 6e7478'), CLAD = pal('6e5f52 4b4d50 8f8a80 b7aa94 5d4a40 9c9a94'), ROOFS = pal('a4472f 8f3b28 b5563a 7c4a3a 9c5a40'), LATERITE = pal('a8683f b47848 9c5f3c c08a58 8f5a3a'), PUBLIC = pal('f1e7c9 f5f0e2 e9dcae dfe6ea');
const CEMENT = lin('#b4b0a6'), DECK = lin('#a39f94'), TRIM = lin('#efece2'), DARK = lin('#26292b'), STEEL = lin('#7d8286'), TERRA = lin('#9a5a48'), WHITE = [1, 1, 1], ROOM = lin('#cfc8b8'), KERB = lin('#aaa79e'), FIBRO = lin('#8d8b83'), ALU = lin('#c6cbce');
// outskirts and villages (rows s: 3 and 4): limewash and faded paint, roller shutters and iron in the colours one sees there
const LIME = pal('e9dfc0*4 e3cf94*4 d8b96a*3 cfcabb*4 b9b4a6*3 c5d3c4*2 bcd0d8*2 dcb8a4*2 efece2*3 c7a56a'), IRON = pal('6f7a80*3 4f6f66*3 7d5a46*2 5b7f9a*2 8a8f8c*2 a48a52 7a3d32'), FENCE = pal('d9cfae*3 c9c3b2*3 b3ad9f*3 e3cf94*2 d6c6a8');
/** Codes of tools/apply-survey.mjs above the plain ones: ground floors and upper floors that are more than one picture per bay. */
export const NG = { xgate: 30, gate: 31, arch: 32, planks: 33, home: 34, shed: 35, empty: 36, fold: 37, panel: 38, half: 39 }, NU = { glass: 30, neo: 31, panel: 32, sheet: 33, brick: 34, french: 35, old: 36, arched: 37, louvre: 38, breeze: 39 };
const GPIC = { 31: WIDE.irongate, 30: WIDE.xgate, 32: WIDE.archdoors, 33: WIDE.planks, 34: WIDE.cap4, 38: WIDE.panel, 39: WIDE.half }, UPIC = { 30: WIDE.curtain, 31: WIDE.neo, 32: WIDE.alupanel, 34: WIDE.rawbrick, 35: WIDE.french, 36: WIDE.oldwall, 37: WIDE.curtain }, BOUT = { 3: 0.95, 31: 0.62, 35: 0.95 };      // BOUT: how far the balcony of such a storey stands out
/** Roof letters of the survey: [cover, shape: a = its slope looks at the street, g = its gable does, h = hipped, l = one slope that rises away from the street, height by the span, at most]. */
const ROOFKIND = { a: ['tile', 'a', 0.3, 2.7], g: ['tile', 'g', 0.36, 2.8], h: ['tile', 'h', 0.32, 3.1], b: ['fibro', 'a', 0.24, 2.2], c: ['sheet', 'a', 0.19, 1.9], k: ['sheet', 'g', 0.5, 3.8], l: ['sheet', 'l', 0.13, 1.7] };
export const FLAT = (() => { const [a, b, c, d] = SMALL.blank, u = (a + c) / 2, v = (b + d) / 2; return [u, v, u, v]; })();      // a spot of the picture where nothing is painted: the bare vertex colour
/** The part x0 … x1, y0 … y1 (pixels from the top left) of a bay picture. */
const crop = (i, x0, y0, x1, y1) => { const [a, b, c, d] = tileUV(i), U = (x) => a + (c - a) * x / 256, V = (y) => d + (b - d) * y / 256; return [U(x0), V(y1), U(x1), V(y0)]; };
const inside = (i) => i === FRONT.shopGlass ? crop(i, 12, 18, 244, 256) : i === FRONT.shopShut ? crop(i, 12, 30, 244, 256) : crop(i, 16, 38, 240, 256);      // what is seen through the opening of a shop, without the box of the shutter above it
Object.assign(INSIDE, { 2: BAY.cafe, 10: BAY.cafe, 16: BAY.laundry, 17: BAY.flowers, 115: BAY.cafe, 116: FRONT.eatery, 119: BAY.cafe, 120: FRONT.eatery, 121: BAY.flowers, 124: FRONT.gadgets, 125: FRONT.clothes });      // rooms of their own for the café, the milk tea shop, the laundry, the flower shop
const ROOMS = { market: FRONT.market, eatery: FRONT.eatery, garage: FRONT.garage, clothes: FRONT.clothes, salon: FRONT.salon, clinic: FRONT.clinic, desk: FRONT.desk, bakery: FRONT.bakery, gadgets: FRONT.gadgets, flowers: BAY.flowers, laundry: BAY.laundry, cafe: BAY.cafe, goods: FRONT.shopOpen };      // option room: what is seen in an open shop, whatever its sign says
const OPEN = new Set([FRONT.market, FRONT.shopOpen, FRONT.shopGlass, FRONT.shopShut, ...Object.values(INSIDE)]), GRILLE = crop(FRONT.small, 78, 88, 178, 178);
/** Little sign that hangs over the pavement, by trade (index into SIGNS → HANG). */
const HANGS = { 0: 0, 1: 1, 2: 2, 3: 3, 4: 4, 8: 5, 13: 6, 16: 7, 10: 8, 7: 9, 17: 10, 11: 11 };

// ------------------------------------------------------------------ geometry
/** Frame of a wall seen from outside (p → q as the outline runs): s metres from its left end to the right, o metres outwards. */
export const wall = (p, q) => { const x = p[0] - q[0], z = p[1] - q[1], L = Math.hypot(x, z) || 1e-6, dx = x / L, dz = z / L; return { x: q[0], z: q[1], dx, dz, nx: -dz, nz: dx, L }; };
const at = (W, s, o) => [W.x + W.dx * s + W.nx * o, W.z + W.dz * s + W.nz * o];

/** Collects four-cornered faces. The same few buffers serve every mesh, so that building a cell leaves little to clean up. */
class Quads {
  constructor(n) { this.n = this.cap = 0; this.grow(n); }
  grow(n) { const P = new Float32Array(n * 12), N = new Int8Array(n * 16), U = new Uint16Array(n * 8), C = new Float32Array(n * 12); if (this.cap) { P.set(this.P); N.set(this.N); U.set(this.U); C.set(this.C); } this.P = P; this.N = N; this.U = U; this.C = C; this.cap = n; }
  /** a, b = foot left and right, c, d = head right and left, seen from the front; t = [u0, v0, u1, v1]; c0, c1 = colour at the foot and at the head. */
  q(ax, ay, az, bx, by, bz, cx, cy, cz, dx, dy, dz, nx, ny, nz, t, c0, c1) {
    if (this.n === this.cap) this.grow(this.cap * 2);
    const k = this.n++, P = this.P, C = this.C, N = this.N, U = this.U; let i = k * 12;
    P[i] = ax; P[i + 1] = ay; P[i + 2] = az; P[i + 3] = bx; P[i + 4] = by; P[i + 5] = bz; P[i + 6] = cx; P[i + 7] = cy; P[i + 8] = cz; P[i + 9] = dx; P[i + 10] = dy; P[i + 11] = dz;
    C[i] = C[i + 3] = c0[0]; C[i + 1] = C[i + 4] = c0[1]; C[i + 2] = C[i + 5] = c0[2]; C[i + 6] = C[i + 9] = c1[0]; C[i + 7] = C[i + 10] = c1[1]; C[i + 8] = C[i + 11] = c1[2];
    i = k * 16; const X = nx * 127, Y = ny * 127, Z = nz * 127; for (let j = 0; j < 16; j += 4) { N[i + j] = X; N[i + j + 1] = Y; N[i + j + 2] = Z; }
    i = k * 8; const u0 = t[0] * 65535, v0 = t[1] * 65535, u1 = t[2] * 65535, v1 = t[3] * 65535; U[i] = u0; U[i + 1] = v0; U[i + 2] = u1; U[i + 3] = v0; U[i + 4] = u1; U[i + 5] = v1; U[i + 6] = u0; U[i + 7] = v1;
  }
  face(W, s0, s1, y0, y1, o, t, c0, c1 = c0) { const x = W.x + W.nx * o, z = W.z + W.nz * o, ax = x + W.dx * s0, az = z + W.dz * s0, bx = x + W.dx * s1, bz = z + W.dz * s1; this.q(ax, y0, az, bx, y0, bz, bx, y1, bz, ax, y1, az, W.nx, 0, W.nz, t, c0, c1); }
  back(W, s0, s1, y0, y1, o, t, c0, c1 = c0) { const x = W.x + W.nx * o, z = W.z + W.nz * o, ax = x + W.dx * s1, az = z + W.dz * s1, bx = x + W.dx * s0, bz = z + W.dz * s0; this.q(ax, y0, az, bx, y0, bz, bx, y1, bz, ax, y1, az, -W.nx, 0, -W.nz, t, c0, c1); }
  up(W, s0, s1, o0, o1, y, t, c) { const a = at(W, s0, o1), b = at(W, s1, o1), e = at(W, s1, o0), d = at(W, s0, o0); this.q(a[0], y, a[1], b[0], y, b[1], e[0], y, e[1], d[0], y, d[1], 0, 1, 0, t, c, c); }
  down(W, s0, s1, o0, o1, y, t, c) { const a = at(W, s0, o0), b = at(W, s1, o0), e = at(W, s1, o1), d = at(W, s0, o1); this.q(a[0], y, a[1], b[0], y, b[1], e[0], y, e[1], d[0], y, d[1], 0, -1, 0, t, c, c); }
  left(W, s, o0, o1, y0, y1, t, c0, c1 = c0) { const a = at(W, s, o0), b = at(W, s, o1); this.q(a[0], y0, a[1], b[0], y0, b[1], b[0], y1, b[1], a[0], y1, a[1], -W.dx, 0, -W.dz, t, c0, c1); }
  right(W, s, o0, o1, y0, y1, t, c0, c1 = c0) { const a = at(W, s, o1), b = at(W, s, o0); this.q(a[0], y0, a[1], b[0], y0, b[1], b[0], y1, b[1], a[0], y1, a[1], W.dx, 0, W.dz, t, c0, c1); }
  /** Box on a wall. m: which faces, 1 front · 2 left · 4 right · 8 top · 16 underside · 32 back. */
  box(W, s0, s1, y0, y1, o0, o1, t, c, top = c, m = 31) { if (m & 1) this.face(W, s0, s1, y0, y1, o1, t, c); if (m & 2) this.left(W, s0, o0, o1, y0, y1, FLAT, c); if (m & 4) this.right(W, s1, o0, o1, y0, y1, FLAT, c); if (m & 8) this.up(W, s0, s1, o0, o1, y1, FLAT, top); if (m & 16) this.down(W, s0, s1, o0, o1, y0, FLAT, mul(c, 0.7)); if (m & 32) this.back(W, s0, s1, y0, y1, o0, FLAT, c); }
  /** Own texture corners for the last face: [[u, v] × 4]. */
  corners(c) { for (let i = 0, k = (this.n - 1) * 8; i < 4; i++) { this.U[k++] = c[i][0] * 65535; this.U[k++] = c[i][1] * 65535; } }
  /** Sloping face from the edge (oa, ya) down to the edge (ob, yb) further out; its picture stands upright on the slope. under: seen from below. */
  slope(W, s0, s1, oa, ya, ob, yb, t, c, under = false) { const a = at(W, s0, ob), b = at(W, s1, ob), e = at(W, s1, oa), d = at(W, s0, oa), x = ya - yb, y = ob - oa, l = Math.hypot(x, y) || 1, nx = W.nx * x / l, ny = y / l, nz = W.nz * x / l; if (under) this.q(b[0], yb, b[1], a[0], yb, a[1], d[0], ya, d[1], e[0], ya, e[1], -nx, -ny, -nz, t, c, c); else this.q(a[0], yb, a[1], b[0], yb, b[1], e[0], ya, e[1], d[0], ya, d[1], nx, ny, nz, t, c, c); }
  /** Any four points in space (a triangle when c is d). */
  quad(a, b, c, d, t, c0, c1 = c0) { const ux = c[0] - a[0], uy = c[1] - a[1], uz = c[2] - a[2], vx = d[0] - b[0], vy = d[1] - b[1], vz = d[2] - b[2]; let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l; this.q(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2], d[0], d[1], d[2], x, y, z, t, c0, c1); }
  /** The mesh of everything collected; the collector is empty again afterwards. */
  mesh(mat, { cast = true, receive = true } = {}) {
    const n = this.n, P = this.P; this.n = 0; if (!n) return null;
    const g = new THREE.BufferGeometry(), I = n > 16383 ? new Uint32Array(n * 6) : new Uint16Array(n * 6); for (let i = 0, j = 0, v = 0; i < n; i++, v += 4) { I[j++] = v; I[j++] = v + 1; I[j++] = v + 2; I[j++] = v; I[j++] = v + 2; I[j++] = v + 3; }
    g.setAttribute('position', new THREE.BufferAttribute(P.slice(0, n * 12), 3)); g.setAttribute('normal', new THREE.BufferAttribute(this.N.slice(0, n * 16), 4, true)); g.setAttribute('uv', new THREE.BufferAttribute(this.U.slice(0, n * 8), 2, true)); g.setAttribute('color', new THREE.BufferAttribute(this.C.slice(0, n * 12), 3)); g.setIndex(new THREE.BufferAttribute(I, 1));
    let a = 1e9, b = 1e9, c = 1e9, A = -1e9, B = -1e9, D = -1e9, r = 0; for (let i = 0; i < n * 12; i += 3) { const x = P[i], y = P[i + 1], z = P[i + 2]; if (x < a) a = x; if (x > A) A = x; if (y < b) b = y; if (y > B) B = y; if (z < c) c = z; if (z > D) D = z; }
    const x0 = (a + A) / 2, y0 = (b + B) / 2, z0 = (c + D) / 2; for (let i = 0; i < n * 12; i += 3) { const x = P[i] - x0, y = P[i + 1] - y0, z = P[i + 2] - z0, d = x * x + y * y + z * z; if (d > r) r = d; } g.boundingSphere = new THREE.Sphere(new THREE.Vector3(x0, y0, z0), Math.sqrt(r));
    const m = new THREE.Mesh(g, mat); m.castShadow = cast; m.receiveShadow = receive; m.matrixAutoUpdate = false; m.updateMatrix(); return m;
  }
}
export const F = new Quads(20000), B = new Quads(4000), S = new Quads(600), N = new Quads(200);      // walls and everything solid · things with holes in them · sign boards · boards with the real name of a shop
/** Empty collectors: a new cell begins. */
export const clean = () => { F.n = B.n = S.n = N.n = 0; };
/** Small things made (near) while a cell is only half built (Town.steps): what lies in the collectors is put aside for them. */
const aside = (make) => { const had = [F, B, S, N].map(q => q.n && [q.n, q.P.slice(0, q.n * 12), q.N.slice(0, q.n * 16), q.U.slice(0, q.n * 8), q.C.slice(0, q.n * 12)]); clean(); const out = make(); [F, B, S, N].forEach((q, i) => { const h = had[i]; q.n = 0; if (!h) return; q.P.set(h[1]); q.N.set(h[2]); q.U.set(h[3]); q.C.set(h[4]); q.n = h[0]; }); return out; };

/** A group that is only built when it is switched on (region.js does that by distance) and thrown away when it is switched off. */
const PICTURES = typeof WebGL2RenderingContext === 'undefined' && typeof WebGLRenderingContext === 'undefined';      // no browser: a test picture is being made, show everything
class Near extends THREE.Group {
  constructor(make) { super(); this.make = make; this.on = null; }
  get visible() { if (this.on === null && PICTURES && this.make) this.visible = true; return !!this.on; }
  set visible(v) {
    if (!this.make || v === this.on) return; const was = this.on; this.on = !!v;      // (the base class sets it once before there is anything to build)
    if (v) { for (const m of this.make()) if (m) this.add(m); this.updateMatrixWorld(true); }
    else if (was) for (const m of [...this.children]) { if (!m.userData.sharedGeo) m.geometry.dispose(); if (m.isInstancedMesh) m.dispose(); this.remove(m); }
  }
}
/** Sort things into blocks of `size` metres; each block becomes one group near(list) that is there within r metres of its middle. */
function blocks(town, root, list, where, size, r, make) {
  const M = new Map(); for (const e of list) { const [x, z] = where(e), k = Math.floor(x / size) * 4099 + Math.floor(z / size); if (!M.has(k)) M.set(k, []); M.get(k).push(e); }
  for (const l of M.values()) { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const e of l) { const [x, z] = where(e); x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); } const g = new Near(() => make(l)), [X, Z] = town.T([(x0 + x1) / 2, (z0 + z1) / 2]); root.add(g); (town.close ||= []).push({ g, x: X, z: Z, r: r + Math.hypot(x1 - x0, z1 - z0) / 2 }); }
}
let SKIN = null;
/** The material for things with holes: blended, so that thin bars fade out with the distance instead of flickering. */
const skins = () => SKIN ||= { bits: new THREE.MeshStandardMaterial({ map: canvasTex(1024, 768, (g) => paintBits(g, hash)), vertexColors: true, transparent: true, alphaTest: 0.06, side: THREE.DoubleSide, forceSinglePass: true, roughness: 0.75, name: 'townBits' }) };

// ------------------------------------------------------------------ rows of the map file
/** Some blocks are mapped twice: every house, and one outline round all of them. Such outlines are not one more house (their walls would run through the shops): here they are. */
export function blockOutlines(houses) {
  const L = houses.map(h => ({ h, A: Math.abs(polyArea(h.r)), c: centroid(h.r) }));
  return L.filter(({ h, A, c }) => { if (A < 150 || h.a || h.k || h.v || h.lv || h.h) return false; const R = Math.max(...h.r.map(p => Math.hypot(p[0] - c[0], p[1] - c[1]))); let n = 0, a = 0; for (const s of L) if (s.A < A && Math.abs(s.c[0] - c[0]) < R && Math.abs(s.c[1] - c[1]) < R && pointInPoly(s.c[0], s.c[1], h.r)) { n++; a += s.A; } return n > 1 && a > A * 0.6; }).map(e => e.h);
}
/** The houses of a stored row (tools/fill-houses.mjs) with their neighbours. The plot is as deep as there is room for, the house on it often ends a little earlier. */
export function rowHouses(w, out) {
  if (w.s >= 3 && !w.v) return country(w, out); let last = null; rowRings(unpackRow(w.p), w.d, w.g).forEach((q, i, Q) => {
    const h = { r: q, f: (w.s || hash(q[0][0], q[0][1], 7) < 0.22 ? '2' : '3') + '000', row: 1, st: w.s || 0, pv: last }; if (!i && !(w.g & 1) || i === Q.length - 1 && !(w.g & 2)) h.end = 1; if (w.v) h.v = 1; if (last) last.nx = h; last = h; out.push(h);
    const k = w.d > 9 && !w.v ? 1 - hash(q[0][0], q[0][1], 21) ** 1.4 * 0.32 : 1; if (k < 1) { q[2] = lerp2(q[1], q[2], k); q[3] = lerp2(q[0], q[3], k); }
  });
}

/** Rows on the outskirts (s: 3) and in the commune of Đường Lâm (s: 4): two narrow plots are often one wide low house; about half of them (in the villages a third) stand back behind a
 *  garden wall (sb: how far, pl: the two corners of the plot at the street), with air on both sides where there is room. end: nobody beside it. */
function country(w, out) {
  const Q = rowRings(unpackRow(w.p), w.d, w.g), len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]); let last = null;
  for (let i = 0; i < Q.length; i++) {
    let q = Q[i]; const from = i, K = (n) => hash(q[0][0], q[0][1], n), n = Q[i + 1], k1 = K(11); if (n && k1 < (w.s === 3 ? 0.6 : 0.5) && len(q[0], n[1]) < 11.5) { q = [q[0], n[1], n[2], q[3]]; i++; }
    const L = len(q[0], q[1]), d = Math.min(len(q[1], q[2]), len(q[0], q[3])), room = d - 5.4, back = K(12) < (w.s === 3 ? 0.54 : 0.34) && room > 1.7 ? Math.min(room, 2.8 + K(13) * 4.4) : 0, deep = Math.min(d - back, 6.2 + K(14) * 3.6), g = back ? Math.min(L > 7 ? 0.8 + K(15) * 1 : 0.3, (L - 3.4) / 2) : 0;
    const at2 = (u, t) => lerp2(lerp2(q[0], q[1], u), lerp2(q[3], q[2], u), t / d), u = Math.max(0, g / L), r = [at2(u, back), at2(1 - u, back), at2(1 - u, back + deep), at2(u, back + deep)], h = { r, f: '2000', row: 1, st: w.s, pv: back || last?.sb ? null : last };
    if (back) { h.sb = back; h.pl = [q[0], q[1]]; } else if (last && !last.sb) last.nx = h; if (!from && !(w.g & 1) || i === Q.length - 1 && !(w.g & 2)) h.end = 1; last = h; out.push(h);
  }
}
const YARDTREE = ['nhan', 'vai', 'cau', 'dudu', 'chuoi', 'cau', 'nhan'];
/** The yard between the garden wall and the house: { p, q: its corners at the street, back } or null; surveyed houses have it from their options (back, side). */
function yardOf(h) {
  const o = h.a?.o, b = h.sb || o?.back; if (!b) return null; if (h.pl) return { p: h.pl[0], q: h.pl[1], b }; const i = Math.max(0, [...h.f].indexOf('2')), W = wall(h.r[i], h.r[(i + 1) % h.r.length]), g = o.side || 0; return { p: at(W, W.L + g, b), q: at(W, -g, b), b };
}
/** Trees in front of a house that stands back: [x, z, size, 1, kind], as town.js plants them (also for the light cells of far.js). */
export function yardTrees(h) {
  const y = yardOf(h); if (!y || y.b < 2.4) return []; const W = wall(y.p, y.q), K = (n) => hash(y.p[0], y.p[1], n), o = h.a?.o, own = Array.isArray(o?.trees) ? o.trees : null, n = own ? own.length : o ? o.trees ?? 1 : (K(31) < 0.75 ? 1 : 0) + (W.L > 8 && K(32) < 0.5 ? 1 : 0), T = []; if (h.st === undefined && !o) return T;
  for (let j = 0; j < n; j++) { const s = W.L * (n === 1 ? K(33) < 0.5 ? 0.22 : 0.78 : (j + 0.5 + (K(33 + j) - 0.5) * 0.4) / n), kind = own ? own[j] : YARDTREE[Math.floor(K(36 + j) * YARDTREE.length)], big = !/cau|dudu|chuoi/.test(kind), p = at(W, s, -Math.min(y.b - 0.9, big ? y.b * 0.5 : 1 + K(39 + j))); T.push([p[0], p[1], (big ? 0.42 + Math.min(0.4, y.b * 0.045) : 0.72) + K(42 + j) * 0.18, 1, kind]); }
  return T;
}

// ------------------------------------------------------------------ what a house looks like
const HALLS = ['theatre', 'courthouse', 'sports_hall', 'community_centre', 'police', 'bank', 'marketplace', 'school', 'kindergarten'];
/** Storeys when nobody has counted them: along the streets of the town 2–4 and seldom 5, on the roads of the communes (2) and in the alleys 1–3, on the outskirts (3) 1–2 and seldom 3, in Đường Lâm (4) 1–2. */
const storeys = (t, street) => street === 4 ? (t < 0.6 ? 1 : 2) : street === 3 ? (t < 0.5 ? 1 : t < 0.955 ? 2 : 3) : street === 2 ? (t < 0.3 ? 1 : t < 0.76 ? 2 : 3) : street ? (t < 0.2 ? 2 : t < 0.62 ? 3 : t < 0.955 ? 4 : 5) : t < 0.28 ? 1 : t < 0.74 ? 2 : 3;
const DOORS = new Set([WIDE.leaves, WIDE.alu, WIDE.doorWin, WIDE.arch, WIDE.alu2, WIDE.stone, WIDE.french]);      // storeys with a door need a balcony
const UPPER = [[WIDE.doorWin, WIDE.shut, WIDE.win2, WIDE.win3, WIDE.leaves, WIDE.band, WIDE.shut, WIDE.doorWin, WIDE.cage, WIDE.french, WIDE.oldwall], [WIDE.leaves, WIDE.win2, WIDE.band, WIDE.alu2, WIDE.doorWin, WIDE.win3, WIDE.alu2, WIDE.stone], [WIDE.arch, WIDE.arch, WIDE.leaves, WIDE.stone, WIDE.neo], [WIDE.alu, WIDE.slats, WIDE.alu, WIDE.stone, WIDE.alu2, WIDE.alupanel]], VILLAGE = [WIDE.win2, WIDE.oldwall, WIDE.shut, WIDE.doorWin, WIDE.win3, WIDE.oldwall, WIDE.french];
/** Ground floors of homes: the picture, where its door is, where its window is and how high (metres of 4.2). */
const HOMES = [[WIDE.home, 0.3, 2.22, 2.45, 3.85, 2.37, 3.9], [WIDE.home2, 2.12, 3.98, 0.3, 1.86, 2.4, 1.9], [WIDE.home3, 0.25, 3.95, 0, 0, 0, 0]];
function plan(town, h, wideStreet) {
  if (h.o && !h.a) { const N = h.r.length, l = h.r.map((p, i) => Math.hypot(h.r[(i + 1) % N][0] - p[0], h.r[(i + 1) % N][1] - p[1])), d = l.indexOf(Math.max(...l)), door = /[23]/.test(h.f); h.f = Array.from({ length: N }, (_, i) => +h.f[i] > 1 ? h.f[i] : !door && i === d ? Math.abs(polyArea(h.r)) > 300 || HALLS.includes(h.k) ? '2' : '3' : '1').join(''); }      // stands in the open: a door on its longest side, windows all round
  const r = h.r, n = r.length, c = centroid(r), A = Math.abs(polyArea(r)), K = (i) => hash(c[0], c[1], i), a = h.a, k1 = K(1), k2 = K(2), k3 = K(3), k4 = K(4);
  const pub = (a?.g === undefined || (h.rt && h.k === 'school')) && ((A > 300 && !h.rt) || HALLS.includes(h.k)), church = h.k === 'church', old = !!h.v && !a && !pub && !church, rural = h.st >= 3, low = rural || (h.o && !a);      // old: a house of the old village: laterite, one low storey, tiled roof
  let longest = 0, narrow = 99, i0 = -1; for (let i = 0; i < n; i++) { const p = r[i], q = r[(i + 1) % n], L = Math.hypot(q[0] - p[0], q[1] - p[1]); longest = Math.max(longest, L); if (+h.f[i] === 2) { narrow = Math.min(narrow, L); if (i0 < 0) i0 = i; } }
  if (i0 < 0) for (let i = 0; i < n && i0 < 0; i++) if (+h.f[i] === 3) i0 = i;
  const s = { c, A, a, pub, church, old, i0, K, k1, k2, k3, k4, pl: 0, L: 0, D: 0, ov: 0, bal: 0 };
  // --- storeys
  let lv, street = false;
  if (a) lv = a.lv; else if (church) lv = 3; else if (h.k === 'marketplace' || h.k === 'grandstand') lv = 1; else if (old) lv = k1 > 0.86 && A > 40 ? 2 : 1; else if (h.lv) lv = h.lv; else if (h.h) lv = Math.max(1, Math.round(h.h / 3.4));
  else if (A < 26 && !h.row) lv = 1; else if (A > 500 || longest > 30) lv = A > 500 ? 1 + Math.floor(k1 * 2.2) : A > 180 ? 2 + Math.floor(k1 * 2) : 2 + Math.floor(k1 * k1 * 2.9);
  else { const m = i0 >= 0 && lerp2(r[i0], r[(i0 + 1) % n], 0.5); street = h.row ? h.st : i0 >= 0 && +h.f[i0] === 2 && wideStreet(m[0], m[1]); const t = A < 26 ? street ? 0.94 : 0.8 : 1; lv = storeys(K(31) * t, street); if (h.pv?.q?.lv === lv) lv = storeys(K(32) * t, street); if (narrow > (rural ? 7 : 9) && narrow < 99) lv = Math.min(lv, rural ? 2 : 3); if (h.end && lv > (street === 1 ? 2 : 1)) lv--; s.guess = 1; }      // (the last house of a row is lower by a storey)
  s.lv = lv; s.street = street; const hh = a?.o?.h, fl = s.fl = hh?.[1] || FLOOR, g0 = hh?.[0] || h.rg || (pub ? h.rt ? 3.7 : 4.2 : old ? 3.0 : a?.g === NG.shed ? 4.6 : lv === 1 && (low || ROOFKIND[a?.t]) ? 3.15 : G0), town1 = !pub && !church && !old; if (town1 && !a) s.pl = 0.05 + Math.floor(K(33) * 6) * 0.05;
  s.ys = [0]; for (let k = 0; k < lv; k++) s.ys.push(s.pl + g0 + k * fl); s.H = s.ys[lv]; h.H = s.H; h.lv2 = lv;
  // --- a plain four-cornered plot with its front on the street: then the storeys may differ in depth
  let free = false; if (n === 4 && i0 >= 0) {
    const p = r[i0], q = r[(i0 + 1) % 4], b1 = r[(i0 + 2) % 4], b0 = r[(i0 + 3) % 4], L = Math.hypot(q[0] - p[0], q[1] - p[1]), Lb = Math.hypot(b1[0] - b0[0], b1[1] - b0[1]), Dl = Math.hypot(b1[0] - q[0], b1[1] - q[1]), Dr = Math.hypot(b0[0] - p[0], b0[1] - p[1]), cos = ((q[0] - p[0]) * (b1[0] - q[0]) + (q[1] - p[1]) * (b1[1] - q[1])) / (L * Dl || 1);
    if (Math.abs(cos) < 0.3 && Math.abs(L - Lb) < L * 0.4 && Math.abs(Dl - Dr) < 0.35 * Math.max(Dl, Dr)) { s.L = L; s.D = Math.min(Dl, Dr); free = [1, 2, 3].every(j => +h.f[(i0 + j) % 4] < 2); }
  }
  s.quad = s.L > 0;
  // --- colours
  const kind = s.kind = rural ? K(40) < 0.8 ? 0 : 1 : K(40) < (street ? 0.34 : 0.45) ? 0 : K(40) < (street ? 0.7 : 0.82) ? 1 : K(40) < (street ? 0.82 : 0.88) ? 2 : 3, age = s.age = [0.55, 0.3, 0.2, 0.06][kind] + K(34) * 0.4;
  s.col = a ? lin(a.c) : h.rw ? lin(h.rw) : old ? pick(LATERITE, k2) : church ? lin('#efe3c8') : pub ? pick(PUBLIC, k2) : rural ? mul(pick(LIME, k2), 1.03 - age * 0.22) : mul(pick(PAINT[kind], k2), 1.02 - age * 0.2); s.trim = kind === 0 ? mix(TRIM, s.col, 0.35) : TRIM;
  const t = h.end || low ? 0.1 + K(35) * 0.9 : K(35), fk = a?.o?.flank ? [].concat(a.o.flank) : [], own = { b: STRIP.brick, c: STRIP.block, p: STRIP.plaster, n: STRIP.plaster, w: STRIP.plaster, s: STRIP.sheet }[fk[0]]; s.fw = fk[0] === 'n' ? 0 : fk[0] === 'w' ? 1 : -1; s.skin = own ?? (a?.g === NG.shed || a?.t === 'k' && lv === 1 && a.u === NU.sheet ? STRIP.sheet : t < 0.035 ? STRIP.brick : t < 0.05 ? STRIP.block : STRIP.plaster);      // side walls: hardly ever bare; most are painted like the front, a little paler and dirtier
  s.side = s.skin === STRIP.sheet ? lin(a.gc || a.uc || a.c) : t < 0.72 ? mul(s.col, 0.98 - age * 0.12) : t < 0.9 ? mix(mul(s.col, 0.92 - age * 0.12), MORTAR[0], 0.3) : pick(MORTAR, K(36)); if (fk[1]) s.side = lin(fk[1]); if (pub && h.rt) { s.skin = STRIP.plaster; s.side = mul(s.col, 0.94); }      // (the gables of a school are painted like its walls)
  // --- ground floor
  s.open = (h.v && !h.a) || pub || church || h.rt ? 0 : K(11) < (rural ? h.sb ? 0 : h.st === 4 ? 0.12 : 0.17 : h.o ? 0.2 : 0.55); s.trade = Math.floor(K(9) * COMMON_SIGNS);      // not mapped as a shop: about every second house on a street sells something
  s.si = a ? Math.max(0, a.s) : s.trade; s.sells = a ? a.s >= 0 : s.open;
  if (a) { const g = a.g !== undefined ? (a.g === FRONT.shopOpen || a.g === FRONT.shopGlass) && (ROOMS[a.o?.room] || INSIDE[a.s]) || a.g : [FRONT.shopOpen, FRONT.shopGlass, FRONT.shopShut, FRONT.shopOpen, FRONT.shopGlass][Math.floor(k4 * 5)]; s.ground = g; } else s.ground = k4 < 0.72 ? INSIDE[s.trade] || FRONT.shopOpen : FRONT.shopGlass;
  s.gc = a?.gc ? lin(a.gc) : null; s.gk = !rural ? h.o && !a && lv === 1 && k4 < 0.6 ? WIDE.cap4 : 0 : pick(lv === 1 ? h.st === 4 ? [WIDE.planks, WIDE.cap4, WIDE.planks, WIDE.cap4, WIDE.xgate] : [WIDE.cap4, WIDE.cap4, WIDE.xgate, 0, WIDE.cap4, WIDE.planks] : h.st === 4 ? [WIDE.planks, WIDE.xgate, 0, WIDE.archdoors, 0] : [WIDE.xgate, 0, 0, WIDE.archdoors], K(84)); s.door = pick(rural ? IRON : DOOR, K(37)); s.shut = rural && !s.gk ? K(38) * 0.6 : K(38); s.home = K(83) < 0.42 ? 0 : K(83) < 0.8 ? 1 : 2; s.clad = town1 && !a && !rural && K(39) < 0.3 ? pick(CLAD, K(39) / 0.3) : a?.o?.low ? lin(a.o.low) : null;
  // --- upper floors
  const u = a?.u !== undefined ? a.u : pick([FRONT.balconyDoor, FRONT.balconyDoor, FRONT.shutter, FRONT.glass, FRONT.flowers], k1); s.upper = u; s.us = a?.us || [u]; s.t = []; const UP = rural ? VILLAGE : UPPER[kind], up = a && lv > 1 ? s.us[0] : 0; s.out = BOUT[up] || 0; s.fine = up === NU.neo || up === NU.french;      // fine: an old or neo-classical front has cornices and a balustrade on the roof
  if (town1 && !a) { const t1 = pick(UP, K(41)), t2 = K(42) < 0.45 ? pick(UP, K(43)) : t1; for (let k = 0; k <= lv; k++) s.t.push(k === lv - 1 && k > 1 ? t2 : t1); if (!DOORS.has(t1) && lv > 1 && !rural && (h.row || street) && K(44) < 0.5) s.ov = K(44) < 0.3 ? 0.7 : 0.35; }
  s.rail = pick([['bars', 'bars', 'art'], ['bars', 'art', 'posts', 'flat'], ['posts', 'posts', 'art'], ['glass', 'glass', 'flat']][kind], K(45)); s.iron = s.rail === 'posts' || s.rail === 'glass' ? WHITE : pick(RAIL, K(46)); s.bd = 0.75 + Math.floor(K(47) * 4) * 0.12; const R = (v) => { const [k, c] = [].concat(v); return [k, c ? lin(c) : k === 'wall' ? s.trim : k === 'posts' || k === 'glass' ? WHITE : RAIL[0]]; }; if (a?.o?.rail) { [s.rail, s.iron] = R(a.o.rail); s.rk0 = 1; } s.tr = a?.o?.top ? R(a.o.top) : null; s.bl = a?.o?.bal && up === FRONT.balconyDoor ? [a.o.bal[0], a.o.bal[1] || 0.95, a.o.bal[2] ?? 0.06, a.o.bal[3] ?? 0.94] : null; if (s.bl) s.out = s.bl[1]; s.cage = town1 && !a && !rural && kind < 2 && K(48) < 0.1; s.big = town1 && !a && street && !rural && lv > 2 && !DOORS.has(s.t[1]) && K(81) < 0.3 ? 1.5 + K(82) * 0.7 : 0;
  // --- roof: pitched (tiles or sheet), flat with parapets and a stair hut, or flat under a sheet roof on posts
  let rk = a ? ROOFKIND[a.t] && a.t : ''; if (!a && h.o && pub && !h.rt && n === 4 && A < 2600 && lv < 4) rk = A > 700 || k1 < 0.4 ? 'c' : 'h'; else if (!a && low && town1 && !h.rt && n === 4) { const e = K(49), own = h.st === 4 || h.sb; rk = lv === 1 ? (A > 260 ? e < 0.6 ? 'c' : 'k' : own ? e < 0.76 ? 'a' : e < 0.88 ? 'b' : 'c' : e < 0.5 ? 'a' : e < 0.72 ? 'b' : e < 0.94 ? 'c' : 'l') : e < (h.st === 4 ? 0.6 : h.sb || h.o ? 0.55 : 0.24) ? h.sb || h.o ? 'h' : 'a' : e > 0.86 && !h.o ? 'c' : ''; }
  if (n !== 4 || i0 < 0) rk = ''; const kindR = ROOFKIND[rk]; s.rk = kindR ? kindR[1] : ''; if (kindR) { const f = Math.hypot(r[(i0 + 1) % 4][0] - r[i0][0], r[(i0 + 1) % 4][1] - r[i0][1]), d = Math.hypot(r[(i0 + 2) % 4][0] - r[(i0 + 1) % 4][0], r[(i0 + 2) % 4][1] - r[(i0 + 1) % 4][1]); s.gn = s.rk === 'g' && a?.o?.gab?.[1] || 1; s.gab = s.rk === 'g' && a?.o?.gab || null; s.rh = Math.min(kindR[3], (s.rk === 'g' ? f / s.gn : s.rk === 'h' ? Math.min(f, d) : d) * kindR[2]); s.eave = s.rk === 'h' ? 0.6 : s.rk === 'l' ? 0.5 : 0.45; }
  const seen = h.rt;      // the roof as the satellite picture shows it: t tiles, m sheet, r sheet on posts over a flat roof, f flat (rc: its colour)
  const gable = kindR ? true : seen ? n === 4 && (seen === 't' || seen === 'm') : a ? n === 4 && (a.t === 't' || a.t === 'm') : !church && !pub && n === 4 && A < 260 && (old || (lv === 1 ? K(49) < 0.82 : lv === 2 && K(49) < (street ? 0.2 : 0.5)));
  s.par = gable || church ? 0 : PAR; s.roof = church ? 'church' : kindR ? kindR[0] : gable ? (seen ? seen === 'm' : a ? a.t === 'm' : !old && K(50) < 0.42) ? 'sheet' : 'tile' : 'flat'; s.top = s.H + s.par;
  const flat = s.roof === 'flat'; s.cover = flat && (seen ? seen === 'r' : a ? a.t === 'r' : town1 && lv > 1 && s.quad && K(51) < 0.24); s.hut = flat && !s.cover && !old && lv > 1 && A > 30 && k1 > (a || pub ? 0.3 : 0.36); s.tank = flat && !old && (a?.o?.tank !== undefined ? !!a.o.tank : lv > 1 && A > 30 && K(52) < 0.62); if (a?.o?.hut !== undefined) s.hut = flat && !!a.o.hut; s.solar = flat && (a ? !!a.o?.solar : town1 && !s.cover && lv > 1 && A > 40 && K(53) < 0.13); s.rc = h.rc ? mul(lin(h.rc), 1.3) : a?.rc ? lin(a.rc) : s.roof === 'fibro' ? mul(FIBRO, 0.85 + K(54) * 0.3) : null; s.sheet = s.rc && seen !== 't' && seen !== 'f' ? s.rc : a?.t === 'r' ? lin('#8e2f2a') : pick(SHEET, K(54));
  s.sa = 0; s.sb = 0; s.m = lv;      // sa: the top storey stands back by so many metres behind a terrace; sb: only the front part has all storeys, behind it m of them
  if (free && town1 && !a && !rural && flat && s.L < 7.5) { if (lv > 2 && !s.cover && K(55) < 0.34 && s.D > 9) s.sa = 2.1 + K(56) * 1.1; if (s.D > 9.5 && K(57) < 0.42) { s.sb = s.D * (0.6 + K(58) * 0.16); s.m = Math.max(1, lv - 1 - (lv > 3 && K(59) < 0.4 ? 1 : 0)); } if (s.sa && s.m > lv - 1) s.sb = 0; }
  // how high the side walls stand, from the front to the back: the neighbour's wall is only seen above that
  s.prof = []; if (s.sa) s.prof.push([s.sa, s.ys[lv - 1] + 0.9]); s.prof.push([s.sb || 1e3, s.top]); if (s.sb) s.prof.push([1e3, s.ys[s.m] + 0.5]);
  return s;
}
const heightAt = (s, t) => { for (const [e, y] of s.prof) if (t < e) return y; return s.top; };

// ------------------------------------------------------------------ walls
/** What stands in the two pictures of side walls with windows, metres from … to: the edge of a wall must not cut through it. */
const HOLES = { [STRIP.flank]: [[1.9, 3.35], [8.7, 10.25], [11.7, 12.9]], [STRIP.windows]: [[1, 2.4], [3.3, 4.3], [6.8, 8.05], [8.5, 9.6], [10.1, 11.55]] };
/** Where in such a picture a wall of length l begins. */
const begin = (k, x, z, l) => { let u = 0; const H = HOLES[k]; for (let i = 0; i < 9; i++) { u = hash(x, z, 5 + i * 11) * (14 - l); if (!H || !H.some(([a, b]) => (u > a && u < b) || (u + l > a && u + l < b))) break; } return u; };
/** A bare side or back wall, one picture per storey: raw brick, blocks, grey mortar or old paint; win: with small barred windows. */
function side(s, W, s0, s1, y0, y1, win) {
  const strip = win && s.skin === STRIP.plaster ? hash(W.z, W.x, 8) < 0.72 ? STRIP.flank : STRIP.windows : s.skin, top = s.ys.length - 1, dirt = mul(s.side, s.skin === STRIP.plaster ? 0.78 : 0.62), lit = mul(s.side, 0.94), head = s.par ? dirt : s.side;      // (under a pitched roof no rain runs down the wall)
  for (let a = s0; a < s1 - 0.02;) {
    const b = Math.min(s1, a + 13.9), l = b - a; let u0 = begin(strip, W.x + a, W.z, l), u1 = u0 + l;
    for (let k = 0; k < top; k++) { if (strip === STRIP.plaster) { u0 = hash(W.x + a, W.z, 5 + k) * (14 - l); u1 = u0 + l; if (hash(W.z, W.x + a, 5 + k) < 0.5) [u0, u1] = [u1, u0]; }      // nothing to line up on bare plaster: every storey another piece of the picture
      const f = s.ys[k], e = k === top - 1 ? Math.max(s.top, y1) : s.ys[k + 1], lo = Math.max(y0, f), hi = Math.min(y1, e); if (hi - lo < 0.04) continue; const m = k ? 0.42 : 0, v = (3.3 - m) / (e - f); F.face(W, a, b, lo, hi, 0, stripUV(strip, u0, u1, m + (lo - f) * v, m + (hi - f) * v), lo < 0.1 ? dirt : lit, hi > y1 - 0.1 ? head : s.side); }
    a = b;
  }
  if (win && strip !== STRIP.windows && strip !== STRIP.flank && strip !== STRIP.sheet) for (let k = 0; k < top; k++) for (let x = s0 + 1.6 + hash(W.x, W.z, 6) * 1.2; x < s1 - 1.4; x += 4.2) if (s.ys[k] + 2.4 < y1 && s.ys[k] >= y0 - 0.1 && hash(x, W.z, k) < 0.7) F.box(W, x, x + 0.9, s.ys[k] + 1.25, s.ys[k] + 2.3, 0, 0.06, GRILLE, s.side);
}
/** The inner face and the top of a parapet along a wall. */
function rim(W, s0, s1, y, h, col, trim) { if (h < 0.1) return; F.back(W, s0, s1, y, y + h, -0.18, FLAT, mul(col, 0.62), mul(col, 0.8)); F.up(W, s0, s1, -0.18, 0.02, y + h, FLAT, trim); }
/** A railing (picture with holes) along a wall at distance o. */
function rail(W, s0, s1, y0, y1, o, k, c) { if (k === 'wall') return F.box(W, s0 - 0.02, s1 + 0.02, y0 - 0.02, y1, o - 0.06, o + 0.05, FLAT, mul(c, 0.94), c, 41); const t = BIT[k], n = Math.max(1, Math.round((s1 - s0) / 2.4)); for (let i = 0; i < n; i++) B.face(W, s0 + (s1 - s0) * i / n, s0 + (s1 - s0) * (i + 1) / n, y0, y1, o, t, c); }
function railEnd(W, s, o0, o1, y0, y1, k, c) { if (k === 'wall') return F.box(W, s - 0.05, s + 0.05, y0 - 0.02, y1, o0, o1, FLAT, mul(c, 0.94), c, 14); const t = BIT[k], f = Math.min(1, (o1 - o0) / 2.4); B.left(W, s, o0, o1, y0, y1, [t[0], t[1], t[0] + (t[2] - t[0]) * f, t[3]], c); }
/** Balcony: a slab with its shadow side, railing on three sides. cage: the whole storey behind iron bars. */
function balcony(s, W, s0, s1, y, o, d) {
  const c = mul(s.trim, 0.96), e = o + d; F.face(W, s0, s1, y - 0.16, y + 0.03, e, FLAT, mul(c, 0.78), c); F.left(W, s0, o, e, y - 0.16, y + 0.03, FLAT, c); F.right(W, s1, o, e, y - 0.16, y + 0.03, FLAT, c); F.up(W, s0, s1, o, e, y + 0.03, FLAT, DECK); F.down(W, s0, s1, o, e, y - 0.16, FLAT, mul(s.col, 0.62));
  const k = s.cage ? 'grid' : s.rail, h = s.cage ? 2.75 : 0.98; rail(W, s0 + 0.03, s1 - 0.03, y, y + h, e - 0.05, k, s.iron); railEnd(W, s0 + 0.04, o, e - 0.05, y, y + h, k, s.iron); railEnd(W, s1 - 0.04, o, e - 0.05, y, y + h, k, s.iron);
  if (s.cage) { F.up(W, s0, s1, o, e, y + 2.8, FLAT, s.sheet); F.down(W, s0, s1, o, e, y + 2.77, FLAT, STEEL); }
}
/** The same with a bowed front: half an oval from s0 to s1, d metres deep. */
function bowed(s, W, s0, s1, y, d) {
  const c = mul(s.trim, 0.96), n = 8, m = (s0 + s1) / 2, r = (s1 - s0) / 2, X = (i) => m - Math.cos(Math.PI * i / n) * r, O = (i) => Math.sin(Math.PI * i / n) * d, mid = (h) => xyz(W, m, h, 0), t = BIT[s.rail]; let u = 0;
  for (let i = 0; i < n; i++) {
    const a = X(i), b = X(i + 1), p = O(i), q = O(i + 1), l = Math.hypot(b - a, q - p) / 2.4; F.quad(xyz(W, a, y - 0.16, p), xyz(W, b, y - 0.16, q), xyz(W, b, y + 0.03, q), xyz(W, a, y + 0.03, p), FLAT, mul(c, 0.78), c); F.quad(xyz(W, a, y + 0.03, p), xyz(W, b, y + 0.03, q), mid(y + 0.03), mid(y + 0.03), FLAT, DECK); F.quad(xyz(W, b, y - 0.16, q), xyz(W, a, y - 0.16, p), mid(y - 0.16), mid(y - 0.16), FLAT, mul(s.col, 0.62));
    if (t) { if (u + l > 1) u = 0; const f = t[2] - t[0]; B.quad(xyz(W, a, y, p), xyz(W, b, y, q), xyz(W, b, y + 0.98, q), xyz(W, a, y + 0.98, p), [t[0] + f * u, t[1], t[0] + f * (u + l), t[3]], s.iron); u += l; } else { F.quad(xyz(W, a, y, p), xyz(W, b, y, q), xyz(W, b, y + 0.95, q), xyz(W, a, y + 0.95, p), FLAT, mul(s.iron, 0.94), s.iron); F.quad(xyz(W, b, y, q), xyz(W, a, y, p), xyz(W, a, y + 0.95, p), xyz(W, b, y + 0.95, q), FLAT, mul(s.iron, 0.7)); }
  }
}
/** An opening in the ground floor between two pillars, d metres deep, with a door or the shop behind it. */
function opening(W, s0, s1, y0, y1, d, pics, c, wallC, roomC, floorC) {
  const n = pics.length, w = (s1 - s0) / n; for (let i = 0; i < n; i++) F.face(W, s0 + w * i, s0 + w * (i + 1), y0, y1, -d, pics[i], mul(c, 0.86), c);
  const p = pics[0], deep = d > 0.8, ta = deep ? [p[0], p[1], p[0] + (p[2] - p[0]) * 0.4, p[3]] : FLAT, tb = deep ? [p[0] + (p[2] - p[0]) * 0.6, p[1], p[2], p[3]] : FLAT; F.right(W, s0, -d, 0, y0, y1, ta, mul(roomC, 0.5), mul(roomC, 0.62)); F.left(W, s1, -d, 0, y0, y1, tb, mul(roomC, 0.5), mul(roomC, 0.62)); F.down(W, s0, s1, -d, 0, y1, FLAT, mul(roomC, 0.36));
  if (y0 > 0.01) { F.up(W, s0, s1, -d, 0, y0, FLAT, floorC); F.face(W, s0, s1, 0, y0, 0, FLAT, mul(CEMENT, 0.55), mul(CEMENT, 0.8)); }
}
/** What is seen of an empty garage or workshop. */
const HOLLOW = lin('#5a554d');
/** Ground floors that the survey names by the later letters: a (folding iron door), c (closed iron gate), x in a given colour, v (arched doors), w (folding wooden doors), h (home of one storey), s (sheet metal with a sliding door). */
function newGround(s, W, f, i) {
  const L = W.L, y1 = s.ys[1], g = s.ground, col = s.clad || s.col, foot = mul(col, 0.74), n = Math.max(1, Math.round(L / 4.4)), w = L / n, pc = s.gc || s.door;
  if (g === NG.shed) {
    const c = s.gc || col; for (let x = 0; x < L; x += 12) F.face(W, x, Math.min(L, x + 12), 0.35, y1, 0, stripUV(STRIP.sheet, 1, 1 + Math.min(12, L - x)), mul(c, 0.86), c); F.box(W, 0, L, 0, 0.36, 0, 0.05, FLAT, mul(CEMENT, 0.8), CEMENT, 9);
    if (f !== 2) return; const d = Math.min(5, L * 0.5), x0 = (L - d) / 2, h = Math.min(4, y1 - 0.6), c2 = mul(c, 0.72); F.box(W, x0, x0 + d, 0.04, h, 0, 0.12, stripUV(STRIP.sheet, 3, 3 + d), c2, c2); F.box(W, x0 - 0.5, x0 + d + 0.5, h, h + 0.16, 0, 0.2, FLAT, STEEL, STEEL); for (const x of [x0 + d / 2 - 0.02]) F.face(W, x, x + 0.04, 0.05, h, 0.14, FLAT, DARK); return;
  }
  if (g === NG.arch || g === NG.planks || g === NG.home) { for (let j = 0; j < n; j++) F.face(W, j * w, j * w + w, 0, y1, 0, w < 2.7 ? tileUV(FRONT.door) : wideUV(GPIC[g]), foot, col); return; }
  const gate = g === NG.gate; for (let j = 0; j < n; j++) {      // a door between two pillars under a beam
    const s0 = j * w, s1 = s0 + w, pw = Math.min(0.3, 0.1 + w * 0.035), yo = y1 - (s.lv === 1 && s.rk ? 0.42 : 0.62), b = Math.max(1, Math.round((w - 2 * pw) / 2.4)), P = (a, b, y0, ya, k) => { const o = hash(W.x + a, W.z, 7) * 9; F.face(W, a, b, y0, ya, 0, stripUV(STRIP.plaster, o, o + b - a, k, k + ya - y0), y0 ? k ? col : foot : foot, col); };
    P(s0, s0 + pw, 0, yo, 0); P(s1 - pw, s1, 0, yo, 0); P(s0, s1, yo, y1, 1); if (g === NG.empty) { const c = s.gc ? mul(s.gc, 0.5) : HOLLOW; opening(W, s0 + pw, s1 - pw, 0, yo, Math.max(1, Math.min(3, (s.D || 3.4) - 0.4)), [FLAT], c, col, mix(c, col, 0.3), CEMENT); } else opening(W, s0 + pw, s1 - pw, 0, yo, gate ? 0.1 : 0.2, GPIC[g] ? [wideUV(GPIC[g])] : g === NG.fold ? [stripUV(STRIP.sheet, 1, 1 + 2 * (w - 2 * pw), 0.45, 2.95)] : Array(b).fill(tileUV(BAY.roll)), pc, col, col, CEMENT);
  }
}
/** Upper floors by the later letters: g (glass wall), G (the same under one big arch), c (neo-classical), p (alu panels), m (sheet metal), k (bare brick), f (old French), q (old plaster with small windows). */
function newUpper(s, W, k, u, kT) {
  const L = W.L, ya = s.ys[k], yb = s.ys[k + 1], col = s.col, n = Math.max(1, Math.round(L / 4.4)), w = L / n, uc = s.a.uc ? lin(s.a.uc) : null, trim = uc || mul(s.trim, 0.97), glass = u === NU.glass || u === NU.arched, last = k === kT - 1, us = s.us, uk = (j) => us[Math.min(j, us.length) - 1], first = k === 1 || uk(k - 1) !== u;
  if (u === NU.sheet) { const c = uc || pick(SHEET, s.k2); for (let x = 0; x < L; x += 12) F.face(W, x, Math.min(L, x + 12), ya, yb, 0.04, stripUV(STRIP.sheet, 2, 2 + Math.min(12, L - x)), mul(c, 0.9), c); F.box(W, 0, L, ya - 0.05, ya + 0.1, 0, 0.09, FLAT, mul(c, 0.7), mul(c, 0.7), 25); return; }
  if (u === NU.louvre || u === NU.breeze) {      // slats across the front between thin posts; a screen of breeze blocks
    const c = uc || (u === NU.louvre ? ALU : CEMENT), m = Math.max(1, Math.round(L / 2.4)), b = L / m, t = u === NU.louvre ? crop(BAY.roll, 20, 46, 236, 170) : tileUV(FRONT.breeze); for (let j = 0; j < m; j++) F.face(W, b * j, b * (j + 1), ya, yb, 0, t, mul(c, 0.94), c);
    if (u === NU.louvre) for (let j = 0; j <= m; j++) { const x = Math.max(0, Math.min(L - 0.08, b * j - 0.04)); F.box(W, x, x + 0.08, ya, yb, 0, 0.08, FLAT, mul(c, 0.7), c, 7); } F.box(W, 0, L, ya - 0.06, ya + 0.08, 0, 0.12, FLAT, mul(trim, 0.9), trim, 25); return;
  }
  if (glass) {      // the panes stand between two pillars of the wall
    const pw = Math.min(0.32, L * 0.06), c = u === NU.arched ? ALU : uc || ALU, m = Math.max(1, Math.round((L - 2 * pw) / 4.2)), b = (L - 2 * pw) / m; for (let j = 0; j < m; j++) F.face(W, pw + b * j, pw + b * (j + 1), ya, yb, 0.02, wideUV(WIDE.curtain), mul(c, 0.92), c);
    for (const [x0, x1] of [[0, pw], [L - pw, L]]) F.box(W, x0, x1, ya, yb, 0, 0.16, FLAT, uc && u === NU.arched ? uc : col, col, 7); F.box(W, 0, L, ya - 0.1, ya + 0.08, 0, first ? 0.24 : 0.1, FLAT, first ? trim : c, first ? trim : c, 25);
    if (u === NU.arched && last) arch(W, pw, L - pw, yb - Math.min(1.5, (L - 2 * pw) * 0.3), yb, col, uc || trim); return;
  }
  for (let j = 0; j < n; j++) F.face(W, j * w, j * w + w, ya, yb, 0, w < 2.7 ? tileUV(u === NU.french ? FRONT.balconyDoor : FRONT.glass) : wideUV(UPIC[u]), u === NU.panel ? uc || col : col, u === NU.panel ? uc || col : col);
  if (u === NU.panel || u === NU.brick) { if (u === NU.panel) F.box(W, 0, L, ya - 0.06, ya + 0.04, 0, 0.05, FLAT, mul(uc || col, 0.6), mul(uc || col, 0.8), 25); return; } if (u === NU.old) return;
  // cornices of two steps, pilasters, balconies
  F.box(W, 0, L, ya - 0.14, ya + 0.06, 0, 0.16, FLAT, trim, trim, 31); F.box(W, 0, L, ya + 0.06, ya + 0.13, 0, 0.1, FLAT, mul(trim, 0.94), trim, 9); if (last) { F.box(W, 0, L, yb - 0.34, yb - 0.24, 0, 0.09, FLAT, trim, trim, 25); F.box(W, 0, L, yb - 0.1, yb + 0.055, 0, 0.212, FLAT, trim, trim, 31); }
  for (let j = 0; j <= n; j++) { const x = Math.max(0, Math.min(L - 0.26, j * w - 0.13)); F.box(W, x, x + 0.26, ya + 0.12, yb - 0.24, 0, 0.09, FLAT, mul(trim, 0.98), trim, 7); }
  if (u === NU.neo) for (let j = 0; j < n; j++) { const m = j * w + w / 2, h = Math.min(1.25, w * 0.33); shelf(s, W, m - h, m + h, ya, 0.58, trim); const [k, c] = s.rk0 ? [s.rail, s.iron] : ['art', [0.022, 0.022, 0.024]]; rail(W, m - h + 0.02, m + h - 0.02, ya + 0.04, ya + 0.96, 0.55, k, c); railEnd(W, m - h + 0.03, 0, 0.55, ya + 0.04, ya + 0.96, k, c); railEnd(W, m + h - 0.03, 0, 0.55, ya + 0.04, ya + 0.96, k, c); }
  else { const c = mul(trim, 0.95), [q, e] = s.rk0 ? [s.rail, s.iron] : ['posts', c]; shelf(s, W, 0.05, L - 0.05, ya, 0.92, trim); rail(W, 0.08, L - 0.08, ya + 0.04, ya + 0.94, 0.87, q, e); railEnd(W, 0.09, 0, 0.87, ya + 0.04, ya + 0.94, q, e); railEnd(W, L - 0.09, 0, 0.87, ya + 0.04, ya + 0.94, q, e); for (let j = 0; j <= n; j++) { const x = Math.max(0.05, Math.min(L - 0.29, j * w - 0.12)); F.box(W, x, x + 0.24, ya + 0.02, ya + 1.04, 0.76, 0.96, FLAT, c, trim, 47); } }
}
/** The slab of such a balcony on two brackets. */
function shelf(s, W, x0, x1, y, d, c) { F.box(W, x0, x1, y - 0.12, y + 0.04, 0, d, FLAT, c, DECK); for (const x of [x0 + 0.12, x1 - 0.3]) F.slope(W, x, x + 0.18, 0, y - 0.55, d * 0.8, y - 0.12, FLAT, mul(c, 0.7), true); }
/** A moulded arch over the head of a front: the corners above it are wall, the band has its own colour. */
function arch(W, x0, x1, y0, y1, col, c) {
  const n = 10, m = (x0 + x1) / 2, r = (x1 - x0) / 2, h = y1 - y0 - 0.16, X = (i) => m - Math.cos(Math.PI * i / n) * r, Y = (i) => y0 + Math.sin(Math.PI * i / n) * h; for (let i = 0; i < n; i++) {
    const a = X(i), b = X(i + 1), ya = Y(i), yb = Y(i + 1); F.quad(xyz(W, a, ya, 0.1), xyz(W, b, yb, 0.1), xyz(W, b, y1, 0.1), xyz(W, a, y1, 0.1), FLAT, col); const e = (i, k) => [m - Math.cos(Math.PI * i / n) * (r - k), y0 + Math.sin(Math.PI * i / n) * (h - k)], p = e(i, 0.24), q = e(i + 1, 0.24); F.quad(xyz(W, p[0], p[1], 0.2), xyz(W, q[0], q[1], 0.2), xyz(W, b, yb, 0.2), xyz(W, a, ya, 0.2), FLAT, mul(c, 0.9), c); F.quad(xyz(W, p[0], p[1], 0.02), xyz(W, q[0], q[1], 0.02), xyz(W, q[0], q[1], 0.2), xyz(W, p[0], p[1], 0.2), FLAT, mul(c, 0.5)); F.quad(xyz(W, a, ya, 0.2), xyz(W, b, yb, 0.2), xyz(W, b, yb, 0.1), xyz(W, a, ya, 0.1), FLAT, c);
  }
}
const HOMEGOODS = /THẢM|RÈM|NỘI THẤT|CHĂN|GẠCH|VẢI|GỖ|TRANH/;      // trades whose very large boards show pictures of what they sell
const TRADES = S, tradeUV = signUV;
/** All boards of a surveyed house whose own colours, place or number the survey gives: [trade, height | 'full' (hides the second storey) | 'v' / 'vl' (upright, standing out at the right / left end), ground, letters, lower edge in metres, from, to (0 … 1 of the front)]. */
function boards(s, W, kT) {
  const a = s.a, L = W.L, y1 = s.ys[1], eaves = s.rk && s.lv === 1, over = eaves ? 0.52 : s.out ? s.out + 0.06 : 0.03, list = [[a.s, a.bk || a.b || 0.8, a.bc, a.fc, ...(a.bx || [])], ...(a.sg || [])];
  for (const [j, [n, k, bc, fc, y, u0 = 0.02, u1 = 0.98]] of list.entries()) {
    if (!(n >= 0)) continue; const own = a.nm?.[j] && s.names?.get(a.nm[j]), S = own ? N : TRADES, signUV = own ? () => [...own] : tradeUV, bg = lin(bc || SIGNS[n][1]), fg = lin(fc || SIGNS[n][2]), c = ink(bg, fg), x0 = L * u0, x1 = L * u1, w = x1 - x0, up = k === 'v' || k === 'vl';
    if (k === 'top') { const H = Math.min(1.6, w * 0.24), y0 = y ?? s.top + 0.15; S.face(W, x0, x1, y0, y0 + H, -0.2, signUV(n), [c[0] + 64, c[1], c[2]]); for (const e of [0.12, 0.8]) F.box(W, x0, x1, y0 + H * e, y0 + H * e + 0.04, -0.3, -0.26, FLAT, STEEL, STEEL, 41); for (let j = 0, m = Math.max(1, Math.round(w / 2)); j <= m; j++) { const e = x0 + (w - 0.05) * j / m; F.box(W, e, e + 0.05, s.H, y0 + H * 0.84, -0.32, -0.27, FLAT, STEEL, STEEL, 39); } continue; }
    if (up) {      // upright: the word runs down both sides
      const y0 = y ?? y1 + 0.25, h = Math.min(3.1, Math.max(1.6, s.top + 0.7 - y0)), x = k === 'v' ? L - 0.24 : 0.1, o0 = Math.max(0.14, s.out ? s.out + 0.04 : 0), o1 = o0 + 0.62, t = signUV(n), turn = [[t[2], t[1]], [t[2], t[3]], [t[0], t[3]], [t[0], t[1]]];
      F.box(W, x, x + 0.13, y0, y0 + h, o0, o1, FLAT, mul(bg, 0.85), CEMENT, 57); S.left(W, x - 0.012, o0 + 0.03, o1 - 0.03, y0 + 0.05, y0 + h - 0.05, t, c); S.corners(turn); S.right(W, x + 0.142, o0 + 0.03, o1 - 0.03, y0 + 0.05, y0 + h - 0.05, t, c); S.corners(turn); F.left(W, x, o0, o1, y0, y0 + h, FLAT, bg); F.right(W, x + 0.13, o0, o1, y0, y0 + h, FLAT, bg); for (const e of [y0 + 0.3, y0 + h - 0.35]) F.box(W, x + 0.04, x + 0.09, e, e + 0.05, 0, o0, FLAT, STEEL, STEEL); continue;
    }
    const full = k === 'full', ya = y ?? y1 - (eaves ? 0.45 : 0.62), H = full ? Math.max(1.8, (kT > 1 ? s.ys[2] : y1 + 2.7) - ya - 0.04) : +k || 0.8, yb = ya + H, o = over + (H > 1.3 ? 0.24 : 0.16), high = yb > s.top + 0.1 || eaves || over > 0.1;
    const T = signUV(n), e = [T[0] + (T[2] - T[0]) * 0.03, (T[1] + T[3]) / 2]; F.box(W, x0, x1, ya, yb, high ? o - 0.14 : 0, o, FLAT, mul(bg, 0.92), CEMENT, 30); S.face(W, x0, x1, ya, yb, o, [...e, ...e], c);      // its ground belongs to the board, too, so that all of it is lit at night
    if (high) { F.back(W, x0, x1, ya, yb, o - 0.14, FLAT, STEEL); for (const x of [x0 + 0.15, x1 - 0.2]) { F.box(W, x, x + 0.05, ya + 0.1, ya + 0.15, 0, o - 0.14, FLAT, STEEL, STEEL); if (yb > s.top + 0.6) F.slope(W, x, x + 0.05, -1.2, s.top + 0.1, o - 0.14, yb - 0.3, FLAT, STEEL, true); } }
    if (H > 1.5) {      // word, pictures of goods, a small line
      const goods = HOMEGOODS.test(SIGNS[n][0]), sh = Math.min(H * (goods ? 0.46 : 0.56), w * 0.3), top = yb - H * 0.08, b = Math.min(top - sh - H * 0.03, ya + 0.12 + (goods ? Math.min(1.7, H * 0.42) : Math.min(0.8, H * 0.24))), pic = wideUV(WIDE.adverts); if (!goods) pic[3] = pic[1] + (pic[3] - pic[1]) * 0.44; const m = Math.max(1, Math.round(w / 4.4)); S.face(W, x0 + w * 0.03, x1 - w * 0.03, top - sh, top, o + 0.06, signUV(n), c); for (let j = 0; j < m; j++) F.face(W, x0 + 0.12 + (w - 0.24) * j / m, x0 + 0.12 + (w - 0.24) * (j + 1) / m, ya + 0.1, b, o + 0.055, pic, bg); for (const [p, q, r, t] of [[x0, x1, ya, ya + 0.06], [x0, x1, yb - 0.06, yb], [x0, x0 + 0.06, ya, yb], [x1 - 0.06, x1, ya, yb]]) F.face(W, p, q, r, t, o + 0.06, FLAT, mix(bg, fg, 0.7));
    } else { const sh = Math.min(H * 0.98, w * 0.2), ym = (ya + yb) / 2; S.face(W, x0 + 0.03, x1 - 0.03, ym - sh / 2, ym + sh / 2, o + 0.05, signUV(n), c); }
  }
}
/** A porch of corrugated sheet that reaches out over the pavement and stands on thin posts there. p = [colour, how far]. */
function porch(ctx, s, W, p) {
  const { town } = ctx, L = W.L, col = lin(p[0]), y = s.ys[1] - (s.lv === 1 && s.rk ? 0.45 : 0.5), free = (d) => [0.1, 0.5, 0.9].every(t => { const q = at(W, L * t, d); return !town.onRoad(q[0], q[1], 0.25) && !(d > 0.4 && town.insideHouse(...at(W, L * t, d - 0.13))); }); let D = p[1] || 2.6; while (D > 1.2 && !free(D)) D -= 0.3;
  const yo = y - 0.24 - D * 0.1, x0 = -0.05, x1 = L + 0.05, n = Math.max(1, Math.ceil(L / 3.6)), t = stripUV(STRIP.sheet, 1, 1 + Math.min(12.5, L)); F.slope(W, x0, x1, 0, y, D, yo, t, col); F.slope(W, x0, x1, 0, y - 0.03, D, yo - 0.03, FLAT, mul(col, 0.4), true); F.face(W, x0, x1, yo - 0.13, yo + 0.01, D, FLAT, mul(col, 0.72)); F.back(W, x0, x1, yo - 0.13, yo, D - 0.02, FLAT, mul(col, 0.4));
  F.box(W, x0, x1, yo - 0.1, yo - 0.03, D - 0.2, D - 0.13, FLAT, STEEL, STEEL, 49); for (let i = 0; i <= n; i++) { const x = Math.max(0.05, Math.min(L - 0.12, L * i / n)); F.box(W, x, x + 0.07, 0, yo - 0.03, D - 0.2, D - 0.13, FLAT, STEEL, STEEL, 39); const q = at(W, x + 0.035, D - 0.165); ctx.coll.post(q[0], q[1], 0.06, 2.4); F.slope(W, x, x + 0.05, 0.02, y - 0.06, D - 0.1, yo - 0.05, FLAT, mul(STEEL, 0.7), true); }
}
/** A canopy pulled out on its two arms: striped cloth with a scalloped edge. */
function canopy(W, L, y1, D, c) {
  const t = tileUV(BAY.cloth), y = y1 - 0.62, yo = y - 0.3 - D * 0.16, m = Math.max(1, Math.round(L / 2.6)); for (let j = 0; j < m; j++) { const a = L * (0.03 + 0.94 * j / m), b = L * (0.03 + 0.94 * (j + 1) / m), v = t[1] + (t[3] - t[1]) * 0.12; F.slope(W, a, b, 0.02, y, D, yo, [t[0], v, t[2], t[3]], c); F.face(W, a, b, yo - 0.24, yo, D, [t[0], t[1], t[2], v], mul(c, 0.86)); }
  const x0 = L * 0.03, x1 = L * 0.97; F.slope(W, x0, x1, 0.02, y - 0.01, D, yo - 0.01, FLAT, mul(c, 0.5), true); F.back(W, x0, x1, yo - 0.24, yo, D, FLAT, mul(c, 0.5)); F.box(W, x0, x1, yo - 0.05, yo, D - 0.06, D - 0.01, FLAT, WHITE, WHITE, 16); F.box(W, x0, x1, y - 0.03, y + 0.09, 0, 0.12, FLAT, mul(c, 0.7), STEEL); for (const x of [x0 + 0.1, x1 - 0.14]) F.slope(W, x, x + 0.04, 0.02, y - 0.75, D - 0.05, yo - 0.04, FLAT, WHITE, true);
}
/** A piece of garden wall from a to b (the street lies to the left when one looks from b to a, as with wall()): w plaster, b brick, r iron on a low plinth. */
function fence(ctx, a, b, kind, H, c) {
  const W = wall(a, b), L = W.L; if (L < 0.25) return; const h = kind === 'r' ? 0.55 : H, S0 = kind === 'b' ? STRIP.brick : STRIP.plaster, o = hash(W.x, W.z, 3) * Math.max(0, 14 - L), t = stripUV(S0, o, o + Math.min(14, L), 0.35, 0.35 + Math.min(2.6, h * 1.2)), foot = mul(c, 0.66); F.face(W, 0, L, 0, h, 0.08, t, foot, c); F.back(W, 0, L, 0, h, -0.08, t, foot, c); F.box(W, -0.05, L + 0.05, h, h + 0.08, -0.13, 0.13, FLAT, CEMENT, CEMENT, 41); ctx.coll.seg(a, b, 0.22, 0, Math.max(1.6, H));
  if (kind === 'r') { const n = Math.max(1, Math.round(L / 2.5)); for (let j = 0; j <= n; j++) { const x = Math.min(L - 0.13, Math.max(0.13, L * j / n)); F.box(W, x - 0.13, x + 0.13, h, H + 0.12, -0.13, 0.13, FLAT, c, CEMENT, 47); } rail(W, 0.1, L - 0.1, h + 0.06, H, 0, 'spear', [0.05, 0.055, 0.06]); }
}
/** Garden wall, gate and pillars of a house that stands back behind a yard. */
function garden(ctx, h, s) {
  const y = yardOf(h); if (!y) return; const o = s.a?.o || {}, W = wall(y.p, y.q), L = W.L, K = (n) => hash(y.p[0], y.p[1], n), f = o.fence ? [].concat(o.fence) : [], kind = f[0] || (h.st === 4 ? 'wwb'[Math.floor(K(21) * 3)] : 'wwrb'[Math.floor(K(21) * 4)]), H = f[2] || (kind === 'r' ? 1.75 : 1.25 + K(22) * 0.6), c = f[1] ? lin(f[1]) : kind === 'b' ? [0.8, 0.78, 0.74] : pick(FENCE, K(23)), gw = Math.min(L - 0.8, o.gate === 0 ? 0 : 1.7 + K(24) * 1.2), left = K(25) < 0.5, x0 = L < 5.5 ? (L - gw) / 2 : left ? 0.5 : L - gw - 0.5, P = (x) => at(W, x, 0);
  // the yard is laid with concrete as wide as the house and the gate; a strip of it lies before the wall
  { const u = stripUV(STRIP.deck, 1, 1 + Math.min(12, L)), a = L * 0.06, b = L * 0.94; F.up(W, a, b, -y.b + 0.02, -0.1, 0.045, u, mix(DECK, CEMENT, K(20))); let e = 2.6; while (e > 0.3 && [0.1, 0.5, 0.9].some(q => { const p = at(W, L * q, e); return ctx.town.onRoad(p[0], p[1], 0.2); })) e -= 0.4; if (e > 0.3) F.up(W, 0, L, 0, e, 0.02, u, CEMENT); }
  for (const T of yardTrees(h)) if (!ctx.town.onRoad(T[0], T[1], 0.4)) ctx.trees.push(T);
  if (gw > 0.9) { fence(ctx, P(x0 - 0.2), P(0), kind, H, c); fence(ctx, P(L), P(x0 + gw + 0.2), kind, H, c); } else return fence(ctx, y.p, y.q, kind, H, c);
  // pillars and gate: two leaves of iron, a small roof of tiles over it now and then
  const roof = o.gateRoof ?? (h.st >= 3 && K(26) < (h.st === 4 ? 0.45 : 0.2)), ph = Math.max(H + 0.45, roof ? 2.35 : 1.95), gc = o.gate ? lin(o.gate) : pick(IRON, K(27)), pc = kind === 'b' && !f[1] ? pick(FENCE, K(28)) : c; for (const x of [x0 - 0.36, x0 + gw]) { F.box(W, x, x + 0.36, 0, ph, -0.18, 0.18, FLAT, pc, CEMENT, 47); F.box(W, x - 0.05, x + 0.41, ph, ph + 0.09, -0.23, 0.23, FLAT, CEMENT, CEMENT, 63); }
  const gh = Math.min(ph - 0.12, 2.1), t = wideUV(WIDE.irongate), m = K(29) < 0.4; if (m) { rail(W, x0, x0 + gw, 0.75, gh, 0, 'spear', mul(gc, 0.5)); F.box(W, x0, x0 + gw, 0.06, 0.8, -0.03, 0.03, [t[0], t[1], t[2], t[1] + (t[3] - t[1]) * 0.36], gc, gc, 41); } else { F.face(W, x0, x0 + gw, 0.05, gh, 0.02, t, mul(gc, 0.86), gc); F.back(W, x0, x0 + gw, 0.05, gh, -0.02, t, mul(gc, 0.86), gc); } ctx.coll.seg(P(x0 + gw), P(x0), 0.2, 0, 2);
  if (roof) { const a = x0 - 0.5, b = x0 + gw + 0.5, y0 = ph + 0.05, q = pick(ROOFS, K(30)); for (const [o1, k] of [[0.55, 1], [-0.55, -1]]) { const A = xyz(W, k > 0 ? a : b, y0, o1), B = xyz(W, k > 0 ? b : a, y0, o1), C = xyz(W, k > 0 ? b : a, y0 + 0.42, 0), D = xyz(W, k > 0 ? a : b, y0 + 0.42, 0); ctx.tiled.quad(A, B, C, D, [0, 0, (b - a) / 1.2, 0.55], q, [0, 1, 0]); } F.box(W, a, b, y0 - 0.06, y0 + 0.04, -0.2, 0.2, FLAT, CEMENT, CEMENT, 63); }
  // low walls along the two sides, as far as the house
  const i0 = Math.max(0, s.i0), n = h.r.length, A = h.r[i0], B = h.r[(i0 + 1) % n]; fence(ctx, A, y.p, kind === 'r' ? 'w' : kind, Math.min(H, 1.35), c); fence(ctx, y.q, B, kind === 'r' ? 'w' : kind, Math.min(H, 1.35), c);
}
/** Only near the player: what the survey counted on a front (air conditioners), what stands in a yard. */
function extras(s, W, h) {
  const a = s.a, L = W.L, n = a?.o?.ac || 0; for (let j = 0; j < n; j++) { const k = s.lv > 1 ? 1 + j % (s.lv - 1) : 0, x = (Math.floor(j / Math.max(1, s.lv - 1)) + j) % 2 ? 0.3 : L - 1.15, y = k ? s.ys[k] + 0.55 : s.ys[1] - 0.95; F.box(W, x, x + 0.85, y, y + 0.56, 0.04, 0.36, SMALL.acFront, AC, AC); F.face(W, x + 0.89, x + 0.94, y - 0.9, y + 0.4, 0.05, FLAT, PVC); for (const e of [x + 0.08, x + 0.7]) F.box(W, e, e + 0.05, y - 0.06, y, 0, 0.34, FLAT, STEEL, STEEL); }
  const y = yardOf(h); if (!y) return; const m = Math.floor(s.K(301) * 5); for (let j = 0; j < m; j++) plant(W, 0.4 + (L - 0.8) * hash(W.x, j, 302), 0, 0.4 + hash(W.z, j, 303) * 0.3, 0.55 + hash(j, W.x, 304) * 0.55, hash(j, W.z, 305) < 0.3 ? BIT.palm : hash(j, W.z, 305) < 0.6 ? BIT.fern : BIT.pot);
  if (s.K(306) < 0.3 && y.b > 3) { const x = s.K(307) * Math.max(0.1, L - 2.6); B.face(W, x, x + 1.9, 1.0, 1.85, y.b * 0.55, BIT.wash, WHITE); for (const e of [x, x + 1.9]) F.box(W, e - 0.02, e + 0.02, 0, 1.9, y.b * 0.55 - 0.02, y.b * 0.55 + 0.02, FLAT, STEEL, STEEL, 39); }
}
/** The street side (f = 2) or the side with the door (f = 3): storeys 0 … kT-1 in this plane. */
function front(ctx, h, s, W, f, kT, main, i, hi) {
  const { town } = ctx, a = s.a, L = W.L, y1 = s.ys[1], ov = main ? s.ov : 0, col = s.col, foot = mul(col, 0.74), shop = f === 2 && (a ? OPEN.has(s.ground) && !(s.gc && s.ground === FRONT.shopShut) : s.open), low = s.clad || col, own = a && s.clad || col, n = Math.max(1, Math.round(L / 4.4)), w = L / n;
  const face = (s0, s1, ya, yb, c) => { const o = hash(W.x + s0, W.z, 7) * (13.9 - Math.min(9, s1 - s0)); F.face(W, s0, s1, ya, yb, 0, stripUV(STRIP.plaster, o, o + Math.min(9, s1 - s0), ya < 0.1 ? 0 : 1, ya < 0.1 ? 2.9 : 1.8), ya < 0.1 ? mul(c, 0.7) : c, c); };
  // --- ground floor
  if (a && !shop && (s.ground >= 30 || s.gc)) newGround(s, W, f, i); else if (a && !shop) { const b = Math.max(1, Math.round(L / 2.4)); for (let j = 0; j < b; j++) F.face(W, L * j / b, L * (j + 1) / b, 0, y1, 0, tileUV(f === 2 ? s.ground : j === Math.floor(hash(hi, i) * b) ? FRONT.door : hash(hi * 7 + i, 0, j) < 0.5 ? FRONT.shutter : FRONT.glass), mul(own, 0.74), own); }
  else for (let j = 0; j < n; j++) {
    const s0 = j * w, s1 = s0 + w, gk = shop ? 0 : s.gk, home = !shop && !gk && (f === 3 ? s.shut < 0.62 : s.shut < 0.16);
    if (home || (j && !shop && s.shut < 0.8)) { F.face(W, s0, s1, 0, y1, 0, j ? wideUV(s.shut < 0.4 ? WIDE.win2 : WIDE.band) : w < 3.1 ? tileUV(FRONT.door) : wideUV(HOMES[s.home][0]), foot, col); continue; }
    if (gk && gk !== WIDE.xgate) { F.face(W, s0, s1, 0, y1, 0, w < 2.8 ? tileUV(FRONT.door) : wideUV(gk), foot, col); continue; }
    const pw = Math.min(0.3, 0.1 + w * 0.035), yo = y1 - 0.74, b = Math.max(1, Math.round((w - 2 * pw) / 2.4)); face(s0, s0 + pw, 0, yo, low); face(s1 - pw, s1, 0, yo, low); face(s0, s1, yo, y1, low);
    if (shop) { const glass = s.ground === FRONT.shopGlass, shutter = s.ground === FRONT.shopShut, d = glass ? 0.28 : shutter ? 0.16 : 1; opening(W, s0 + pw, s1 - pw, s.pl, yo, d, glass && w > 3.1 ? [wideUV(WIDE.vitrine)] : Array(b).fill(inside(s.ground)), low, low, d > 0.8 ? ROOM : low, mul(ROOM, 0.55)); if (d > 0.8 && !a) F.face(W, s0 + pw, s1 - pw, yo - 0.22, yo, -0.06, crop(FRONT.shopShut, 12, 30, 244, 60), low); }      // the box of the rolled-up shutter
    else { const q = s.shut < 0.5 ? 0 : s.shut < 0.72 ? 1 : s.shut < 0.93 ? 2 : 3, pics = gk ? [wideUV(WIDE.xgate)] : q === 2 ? [wideUV(WIDE.panel)] : q === 3 && f === 2 ? [wideUV(WIDE.half)] : Array(b).fill(tileUV(q ? BAY.fold : BAY.roll)); opening(W, s0 + pw, s1 - pw, s.pl, yo, 0.17, pics, s.door, low, low, CEMENT); }
  }
  // --- upper floors
  const door1 = a ? s.upper === FRONT.balconyDoor : DOORS.has(s.t[1]);
  for (let k = 1; k < kT; k++) {
    const ya = s.ys[k], yb = s.ys[k + 1];
    if (a) { const u = s.us[Math.min(k, s.us.length) - 1]; if (u >= 30) { newUpper(s, W, k, u, kT); continue; } const b = Math.max(1, Math.round(L / 2.4)); for (let j = 0; j < b; j++) F.face(W, L * j / b, L * (j + 1) / b, ya, yb, 0, tileUV(u), col, col); if (u === FRONT.balconyDoor && L > 2.2) { const q = s.bl; if (!q) balcony(s, W, L * 0.06, L * 0.94, ya, 0, 0.95); else (q[0] === 'r' ? bowed : (...v) => balcony(...v.slice(0, 5), 0, v[5]))(s, W, L * q[2], L * q[3], ya, q[1]); } if (u === FRONT.shutter && a.uc) { const c = lin(a.uc), t = crop(BAY.roll, 20, 60, 120, 204), e = (yb - ya) / 256, X = L / b / 256; for (let j = 0; j < b; j++) for (const x of [62, 130]) F.face(W, L * j / b + x * X, L * j / b + (x + 64) * X, yb - 202 * e, yb - 58 * e, 0.06, t, c, c); } continue; }
    const t = s.t[k]; if (L < 3.1) F.face(W, 0, L, ya, yb, ov, tileUV(DOORS.has(t) ? FRONT.balconyDoor : FRONT.glass), col, col); else for (let j = 0; j < n; j++) F.face(W, j * w, j * w + w, ya, yb, ov, wideUV(t), col, k === kT - 1 ? mul(col, 0.92) : col);
    if (DOORS.has(t) && L > 2.2) balcony(s, W, 0.07, L - 0.07, ya, ov, main ? s.bd : 0.8);
  }
  const top = s.ys[kT];
  if (ov && kT > 1) { F.left(W, 0, 0, ov, y1, top, FLAT, mul(col, 0.8)); F.right(W, L, 0, ov, y1, top, FLAT, mul(col, 0.8)); F.down(W, 0, L, 0, ov, y1, FLAT, mul(col, 0.5)); }
  // --- the edge of the roof
  if (s.par) {
    const terrace = kT < s.lv, tr = main && s.tr, open = terrace || !!tr || (s.K(61) < 0.42 && !a && (s.hut || s.cover)), h1 = open ? 0.22 : s.par + (main && !a ? s.K(62) * 0.3 : 0), o = kT > 1 ? ov : 0; F.face(W, 0, L, top, top + h1, o, stripUV(STRIP.plaster, 2, 2 + Math.min(9, L), 2.2, 3.2), col, mul(col, 0.8)); F.back(W, 0, L, top, top + h1, o - 0.18, FLAT, mul(col, 0.62), mul(col, 0.8)); F.up(W, 0, L, o - 0.18, o + 0.05, top + h1, FLAT, s.trim);
    if ((!a && lvShows(s)) || s.fine) { F.face(W, 0, L, top - 0.1, top + 0.08, o + 0.2, FLAT, mul(s.trim, 0.8), s.trim); F.up(W, 0, L, o, o + 0.2, top + 0.08, FLAT, mul(s.trim, 0.8)); F.down(W, 0, L, o, o + 0.2, top - 0.1, FLAT, mul(s.trim, 0.5)); }      // cornice
    if (s.fine && main && !tr) { rail(W, 0.05, L - 0.05, top + h1, top + h1 + 0.62, o - 0.08, 'posts', mul(s.trim, 0.96)); for (const x of [0, L - 0.26]) F.box(W, x, x + 0.26, top + h1 - 0.02, top + h1 + 0.86, o - 0.24, o + 0.04, FLAT, s.trim, s.trim, 47); }
    if (open) rail(W, 0.05, L - 0.05, top + h1, top + h1 + 0.82, o - 0.08, tr ? tr[0] : s.rail, tr ? tr[1] : s.iron);
    else if (s.kind === 2 && !a && main && L < 7) { const m = L / 2, y = top + h1, g = 0.5 + L * 0.07; F.quad([...xyz(W, 0.3, y, o)], [...xyz(W, L - 0.3, y, o)], [...xyz(W, m, y + g, o)], [...xyz(W, m, y + g, o)], FLAT, col, col); F.quad(xyz(W, L - 0.3, y, o - 0.2), xyz(W, 0.3, y, o - 0.2), xyz(W, m, y + g, o - 0.2), xyz(W, m, y + g, o - 0.2), FLAT, mul(col, 0.8)); for (const [x0, x1] of [[0.1, m], [m, L - 0.1]]) F.quad(xyz(W, x0, x0 < m ? y - 0.02 : y + g + 0.04, o + 0.12), xyz(W, x1, x1 > m ? y - 0.02 : y + g + 0.04, o + 0.12), xyz(W, x1, x1 > m ? y - 0.02 : y + g + 0.04, o - 0.26), xyz(W, x0, x0 < m ? y - 0.02 : y + g + 0.04, o - 0.26), FLAT, s.trim); }      // a small gable, as "neo-classical" houses like it
  }
  // --- blank boards, tarpaulins, frames without words: [lower edge, height, colour, from, to]
  if (a?.o?.ad && f === 2) for (const [y, H, c0, u0 = 0, u1 = 1] of a.o.ad) { const c = lin(c0), o = (s.out && y + H > y1 ? s.out : 0) + 0.2, x0 = L * u0, x1 = L * u1, free = y + H > s.top + 0.1; F.box(W, x0, x1, y, y + H, o - 0.1, o, FLAT, mul(c, 0.96), CEMENT, free || s.out ? 63 : 31); if (free) for (const x of [x0 + 0.1, x1 - 0.16]) F.box(W, x, x + 0.06, Math.min(y, s.H) - 0.3, y + H - 0.1, o - 0.18, o - 0.12, FLAT, STEEL, STEEL, 39); }
  // --- sign and awning, a place to press E, parked motorbikes
  if (f !== 2 || L <= (a ? 1.8 : 2.6)) return;
  const si = s.si, V = (t, y, o = 0) => { const p = at(W, t * L, o); return [p[0], y, p[1]]; };
  if (s.sells) {
    if (hash(s.c[0], s.c[1], 12) < 0.36) { const e = V(0.5, 0, 1.8), tight = town.onRoad(e[0], e[2]), m = 1 + Math.floor(hash(hi, i, 13) * (tight ? Math.min(2, L / 2.4) : Math.min(3, L / 1.5))); for (let j = 0; j < m; j++) { const v = tight ? V(j ? 0.76 : 0.24, 0, 0.62) : V((j + 1) / (m + 1), 0, 1.35 + ov * 0.2); if (town.inB(v[0], v[2]) && !town.onRoad(v[0], v[2])) ctx.bikes.push([v[0], v[2], tight ? Math.atan2(-W.dz, W.dx) + (hash(hi, j) < 0.5 ? 0 : Math.PI) : Math.atan2(-W.nz, W.nx) + (hash(hi, j) - 0.5) * 0.5 + 0.25, hash(hi, j, 3)]); } }      // in a narrow lane they stand along the wall; beyond the edge of this piece nobody knows where the streets are
    town.shopDoor(h, STOCK[si] ?? si, L, V);
    const over = kT > 1 && door1 ? (a ? 0.95 : main ? s.bd : 0.8) + 0.05 : ov, ya = y1 - 0.62 + (ov && !a ? -0.1 : 0);
    if (a && (a.nm || a.fc || a.bk || a.sg || a.bx || s.out && s.out !== 0.95 || s.rk && s.lv === 1)) boards(s, W, kT); else if (a?.b || s.big) {      // a big board covering part of the storey above
      const top = Math.min(s.top + 0.6, ya + (a?.b || s.big)), c = lin(a?.bc || SIGNS[si][1]), g = a ? undefined : HANGS[si], sq = g === undefined ? 0 : Math.min(top - ya - 0.24, L * 0.24), sh = Math.min((top - ya) * 0.62, (L * 0.9 - sq) * 0.19), ym = (ya + top) / 2, o = a ? Math.max(1.02, over + 0.05) : ov + 0.2; F.box(W, L * 0.02, L * 0.98, ya, top, a ? 0 : ov, o, FLAT, c, CEMENT); if (sq) F.face(W, L * 0.05, L * 0.05 + sq, ym - sq / 2, ym + sq / 2, o + 0.06, SMALL['hang' + g], WHITE); S.face(W, L * 0.05 + sq, L * 0.95, ym - sh / 2, ym + sh / 2, o + 0.06, signUV(si), WHITE); if (!a) for (const y of [ya + 0.06, top - 0.12]) F.face(W, L * 0.05, L * 0.95, y, y + 0.05, o + 0.05, FLAT, mix(c, WHITE, 0.55));      // (less than 5 cm off the board they would flicker far away)
    } else { const o = over + 0.17, d = o - 0.14, sh = a ? 0.8 : 0.68 + s.K(63) * 0.3; S.face(W, L * 0.03, L * 0.97, ya, ya + sh, o, signUV(si), WHITE); F.box(W, L * 0.03, L * 0.97, ya, ya + sh, over ? d : 0, o, FLAT, mul(lin(SIGNS[si][1]), 0.6), CEMENT, 30); if (over) F.back(W, L * 0.03, L * 0.97, ya, ya + sh, d, FLAT, STEEL); }
  }
  if (a?.p) porch(ctx, s, W, a.p); if (a?.ws) return canopy(W, L, y1, a.ws, lin(a.w));
  if (a ? a.w : s.open && hash(hi, i, 6) < 0.5) {      // awning: sloping cloth that sags a little, with a hanging edge
    const c = a ? lin(a.w) : mix(lin(SIGNS[si][1]), WHITE, 0.08), t = a || s.K(64) < 0.4 ? FLAT : tileUV(BAY.cloth), y = y1 - 0.72, m = [t[0], (t[1] + t[3]) / 2, t[2], t[3]], b = [t[0], t[1], t[2], (t[1] + t[3]) / 2], x0 = L * 0.03, x1 = L * 0.97; F.slope(W, x0, x1, 0.02, y, 0.62, y - 0.3, m, c); F.slope(W, x0, x1, 0.62, y - 0.3, 1.25, y - 0.47, b, c); F.slope(W, x0, x1, 0.02, y, 0.62, y - 0.3, FLAT, mul(c, 0.5), true); F.slope(W, x0, x1, 0.62, y - 0.3, 1.25, y - 0.47, FLAT, mul(c, 0.55), true); F.face(W, x0, x1, y - 0.68, y - 0.47, 1.25, b, mul(c, 0.8)); F.back(W, x0, x1, y - 0.68, y - 0.47, 1.25, FLAT, mul(c, 0.45));
  }
}
export const xyz = (W, s, y, o) => { const p = at(W, s, o); return [p[0], y, p[1]]; }, lvShows = (s) => s.lv > 1;

// ------------------------------------------------------------------ roofs
/** Water tank of stainless steel lying on a small frame; six-sided, the shine is in the picture. */
function tank(x, z, ux, uz, y, len = 1.35, rad = 0.46) {
  const W = { x: x - ux * len / 2, z: z - uz * len / 2, dx: ux, dz: uz, nx: -uz, nz: ux, L: len }, yc = y + 0.55 + rad, P = Array.from({ length: 7 }, (_, i) => [Math.cos(i * Math.PI / 3) * rad, yc + Math.sin(i * Math.PI / 3) * rad]), t = SMALL.steel, v = (i) => [t[0], t[1] + (t[3] - t[1]) * (i / 6), t[2], t[1] + (t[3] - t[1]) * ((i + 1) / 6)];
  for (let i = 0; i < 6; i++) { const [o0, a] = P[i], [o1, b] = P[i + 1]; F.quad(xyz(W, 0, a, o0), xyz(W, len, a, o0), xyz(W, len, b, o1), xyz(W, 0, b, o1), v(i), WHITE); }
  for (const e of [0, 1]) { const s = e * len, Q = P.map(p => xyz(W, s, p[1], p[0])); if (e) { F.quad(Q[0], Q[5], Q[4], Q[3], SMALL.cap, WHITE); F.quad(Q[0], Q[3], Q[2], Q[1], SMALL.cap, WHITE); } else { F.quad(Q[3], Q[4], Q[5], Q[0], SMALL.cap, WHITE); F.quad(Q[1], Q[2], Q[3], Q[0], SMALL.cap, WHITE); } }
  for (const s of [0.2, len - 0.2]) F.box(W, s - 0.04, s + 0.04, y, y + 0.62, -0.36, 0.36, FLAT, STEEL, STEEL, 7);
}
/** Solar water heater: dark tubes leaning towards the south under a small tank. */
function solar(x, z, y) {
  const W = { x: x - 0.9, z, dx: 1, dz: 0, nx: 0, nz: 1, L: 1.8 }; F.slope(W, 0, 1.8, -0.7, y + 1.15, 0.75, y + 0.18, SMALL.solar, WHITE); F.slope(W, 0, 1.8, -0.7, y + 1.12, 0.75, y + 0.15, FLAT, STEEL, true); tank(x, z - 0.82, 1, 0, y + 0.25, 2, 0.24);
}
/** Corrugated sheet on posts over a rectangle of the roof: a, b, c, d = corners front left, front right, back right, back left. posts: how far inside the edges they stand (sides, front, back); ok: is there a roof under this spot? */
function cover(P, y, hf, hb, col, posts = [0.12, 0.35, 0.35], ok) {
  hf += hash(P[0][0], P[0][1], 61) * 0.06; hb += hash(P[0][0], P[0][1], 61) * 0.06;      // never in one plane with the neighbour's
  const [a, b, c, d] = P, L = Math.hypot(b[0] - a[0], b[1] - a[1]), t = stripUV(STRIP.sheet, 1, 1 + Math.min(12.5, L)), A = [a[0], y + hf, a[1]], Bq = [b[0], y + hf, b[1]], C = [c[0], y + hb, c[1]], D = [d[0], y + hb, d[1]]; F.quad(A, Bq, C, D, t, col); F.quad(Bq, A, D, C, FLAT, mul(col, 0.38));
  for (const [p, q] of [[A, Bq], [Bq, C], [C, D], [D, A]]) F.quad([p[0], p[1] - 0.14, p[2]], [q[0], q[1] - 0.14, q[2]], q, p, FLAT, mul(col, 0.7));
  if (!posts) return; const m = centroid(P), V = Math.hypot(d[0] - a[0], d[1] - a[1]) || 1, N = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([i, j]) => { const u = i ? 1 - posts[0] / L : posts[0] / L, v = j ? 1 - posts[2] / V : posts[1] / V; let p = lerp2(lerp2(a, b, u), lerp2(d, c, u), v); for (let k = 0; ok && k < 7 && !ok(p); k++) p = lerp2(p, m, 0.15); return [p, hf + (hb - hf) * v - 0.03]; });
  N.forEach(([p, h], k) => { for (const g of [0, 1]) { const e = N[(k + (g ? 1 : 3)) % 4][0], dx = e[0] - p[0], dz = e[1] - p[1], l = Math.hypot(dx, dz) || 1, x = [p[0] + dx / l * 0.09, p[1] + dz / l * 0.09], [s, t] = g ? [p, x] : [x, p]; F.quad([s[0], y, s[1]], [t[0], y, t[1]], [t[0], y + h, t[1]], [s[0], y + h, s[1]], FLAT, STEEL); } });
}
/** The room over the stairs ("tum") with a door to the roof and a sloping sheet on top. P as in cover(). */
function hut(s, P, y, h) {
  const [a, b, c, d] = P, walls = [wall(b, a), wall(a, d), wall(d, c), wall(c, b)], cl = mul(s.K(65) < 0.4 ? s.side : s.col, 0.92); walls.forEach((W, i) => { const o = hash(W.x, W.z, 9) * 8, u = W.L; F.face(W, 0, u, y, y + h, 0, i === 0 ? crop(FRONT.door, 30, 20, 226, 256) : i === 2 ? tileUV(FRONT.small) : stripUV(s.skin === STRIP.brick ? STRIP.brick : STRIP.plaster, o, o + u, 0.3, 2.9), mul(cl, 0.8), cl); });
  const m = centroid(P), g = P.map(p => { const x = p[0] - m[0], z = p[1] - m[1], l = Math.hypot(x, z) || 1; return [p[0] + x / l * 0.36, p[1] + z / l * 0.36]; }); cover(g, y, h + 0.42, h + 0.02, s.sheet, false);
}
/** Walls, storeys and roof of one house. */
function house(ctx, h, hi) {
  const s = h.q, { town } = ctx, r = h.r, n = r.length, { lv, H, par } = s;
  if (h.sb || s.a?.o?.back) garden(ctx, h, s);
  // what stands against a wall that the map calls shared: the lowest height found along it
  const beside = (W) => { let y = 1e9; for (const t of [0.12, 0.5, 0.88]) { const [x, z] = at(W, W.L * t, 0.4); let e = 0; for (const j of town.bGrid.get(Math.floor(x / 16) + ',' + Math.floor(z / 16)) || []) { const o = town.houses[j]; if (o !== h && o.q && pointInPoly(x, z, o.r)) { e = Math.min(...o.q.prof.map(p => p[1])); break; } } y = Math.min(y, e); if (!y) return 0; } return y; };
  const deckUV = stripUV(STRIP.deck, 0.2, 13.8), deckC = h.rt ? h.rt === 'f' && s.rc ? mix(s.rc, DECK, 0.4) : DECK : s.k4 < 0.22 ? TERRA : DECK;
  if (s.quad && (s.sa || s.sb || h.row)) {      // ---- a tube house: front, two long sides, back; storeys may stand back
    const i0 = s.i0, p = r[i0], q = r[(i0 + 1) % 4], b1 = r[(i0 + 2) % 4], b0 = r[(i0 + 3) % 4], WF = wall(p, q), WL = wall(q, b1), WB = wall(b1, b0), WR = wall(b0, p), D = s.D, Q = (u, t) => { const a = lerp2(q, b1, Math.min(1, t / WL.L)), b = lerp2(p, b0, Math.min(1, t / WR.L)); return lerp2(a, b, u); };
    for (const [W, no] of [[WF, 0], [WB, 2]]) ctx.coll.seg(...ends(W), 0.3, 0, H + 1);
    front(ctx, h, s, WF, +h.f[i0], s.sa ? lv - 1 : lv, true, i0, hi);
    if (s.sa) { const W = wall(Q(1, s.sa), Q(0, s.sa)), y = s.ys[lv - 1], c = s.col; F.face(W, 0, W.L, y, H, 0, wideUV(s.kind === 3 ? WIDE.alu : WIDE.doorWin), mul(c, 0.9), c); F.face(W, 0, W.L, H, H + par, 0, stripUV(STRIP.plaster, 4, 4 + Math.min(9, W.L), 2.2, 3.2), c, mul(c, 0.8)); rim(W, 0, W.L, H, par, c, s.trim); deck([Q(0, 0), Q(1, 0), Q(1, s.sa), Q(0, s.sa)], y, deckUV, TERRA); if (s.K(66) < 0.6) F.slope(W, 0, W.L, 0, y + 2.75, 1.3, y + 2.45, stripUV(STRIP.sheet, 0, W.L), s.sheet), F.slope(W, 0, W.L, 0, y + 2.73, 1.3, y + 2.43, FLAT, mul(s.sheet, 0.4), true); }
    for (const [W, nb, left] of [[WL, h.nx, 1], [WR, h.pv, 0]]) {
      const ns = nb?.q && nb.on ? nb.q : null, nD = ns ? ns.D || 1e-3 : 0, cuts = [0, W.L, ...s.prof.map(e => e[0]), ...(ns ? [nD, ...ns.prof.map(e => e[0])] : [])].filter(t => t <= W.L).sort((a, b) => a - b), code = +h.f[(i0 + (left ? 1 : 3)) % 4], win = !ns && s.K(67 + left) < 0.88; let bes = 0; if (!h.row && code === 0) bes = beside(W);
      for (let j = 0; j + 1 < cuts.length; j++) { const t0 = cuts[j], t1 = cuts[j + 1]; if (t1 - t0 < 0.03) continue; const m = (t0 + t1) / 2, y = heightAt(s, m), y0 = ns ? (m < nD ? heightAt(ns, m) : 0) : bes, a = left ? W.L - t1 : t0, b = left ? W.L - t0 : t1; if (y > y0 + 0.05) side(s, W, a, b, y0, y, win); const base = m < (s.sa || 0) ? s.ys[lv - 1] : s.sb && m > s.sb ? s.ys[s.m] : H; if (par) rim(W, a, b, base, y - base, s.side, CEMENT); }
      if (!ns || left) { const e = ns && nD > W.L ? nb.r[2] && at(W, W.L - nD, 0) : at(W, 0, 0), f = at(W, W.L, 0); ctx.coll.seg(e && left ? e : at(W, 0, 0), f, 0.3, 0, H + 1); }
    }
    side(s, WB, 0, WB.L, 0, s.sb ? s.ys[s.m] + 0.5 : s.top, s.K(69) < 0.75);
    if (s.sb) {      // the lower part behind: a sheet roof leaning on the high part, or a small flat roof
      const y = s.ys[s.m], W = wall(Q(0, s.sb), Q(1, s.sb)); side(s, W, 0, W.L, y, s.top, true); if (par) rim(W, 0, W.L, H, par, s.side, CEMENT); if (s.K(70) < 0.6) cover([Q(0.006, s.sb + 0.02), Q(0.994, s.sb + 0.02), at(WB, 0.03, 0.3), at(WB, WB.L - 0.03, 0.3)], y, 1.0, 0.52, s.sheet, false); else { deck([Q(0, s.sb), Q(1, s.sb), Q(1, 1e3), Q(0, 1e3)], y, deckUV, DECK); rim(WB, 0, WB.L, y, 0.5, s.side, CEMENT); }
    } else if (par) rim(WB, 0, WB.L, H, par, s.side, CEMENT);
    if (s.roof !== 'flat') return pitched(ctx, h, s);
    const t0 = s.sa || 0, t1 = s.sb || 1e3, e = s.sb || D, room = e - t0; deck([Q(0, t0), Q(1, t0), Q(1, t1), Q(0, t1)], H, deckUV, deckC);
    const m = 0.24 / s.L, axis = [WF.dx, WF.dz];
    if (s.cover) cover([Q(m * 0.4, t0 + (s.K(71) < 0.5 ? 0.1 : 2.2)), Q(1 - m * 0.4, t0 + (s.K(71) < 0.5 ? 0.1 : 2.2)), Q(1 - m * 0.4, e - 0.1), Q(m * 0.4, e - 0.1)], H, 2.75, 2.45, s.sheet);
    const hd = Math.min(room - 1.4, 2.5 + s.K(72) * 2), hw = Math.min(1 - 2 * m, (2.1 + s.K(73) * 2.4) / s.L), h0 = t0 + (room - hd) * (0.45 + s.K(74) * 0.5), left = s.K(75) < 0.5; let used = null;
    if (s.hut && hd > 1.8) { const u0 = left ? m : 1 - m - hw, u1 = u0 + hw; hut(s, [Q(u0, h0), Q(u1, h0), Q(u1, h0 + hd), Q(u0, h0 + hd)], H, 2.3 + s.K(76) * 0.35); used = [h0, h0 + hd]; }
    if (s.tank && !s.cover) { const t = used ? (used[0] - t0 > 2 ? used[0] - 1.0 : Math.min(e - 0.8, used[1] + 0.9)) : t0 + room * 0.7, [x, z] = Q(0.5, t); if (!used || t < used[0] - 0.6 || t > used[1] + 0.6) tank(x, z, ...axis, H); else { const [X, Z] = Q(left ? m + hw / 2 : 1 - m - hw / 2, h0 + hd / 2); tank(X, Z, ...axis, H + 2.75); } }
    if (s.solar && room > 5) { const [x, z] = Q(0.5, t0 + 1.6); if (!used || used[0] > t0 + 2.8) solar(x, z, H); }
    return;
  }
  // ---- any other outline
  for (let i = 0; i < n; i++) {
    const p = r[i], q = r[(i + 1) % n], W = wall(p, q); if (W.L < 0.3) continue; const f = s.old && +h.f[i] === 2 ? 3 : +h.f[i] || 0; ctx.coll.seg(p, q, 0.3, 0, H + 1);
    if (s.pub || s.church || s.old) { hall(s, W, f, i, hi); if (par) { if (f) F.face(W, 0, W.L, H, H + par, 0, tileUV(FRONT.blank), s.col); rim(W, 0, W.L, H, par, s.col, TRIM); } continue; }
    if (f >= 2) front(ctx, h, s, W, f, lv, i === s.i0, i, hi); else { const y0 = f ? 0 : beside(W); if (s.top > y0 + 0.05) side(s, W, 0, W.L, y0, s.top, s.fw >= 0 ? s.fw > 0 : h.o ? f === 1 : f === 1 ? s.K(80 + i) < 0.85 : !y0 && s.K(80 + i) < 0.85); if (par) rim(W, 0, W.L, H, par, s.side, CEMENT); }
  }
  if (s.church) return town.churchRoof(ctx, h, H, s.col); if (s.roof !== 'flat') return pitched(ctx, h, s);
  flatRoof(r, H, deckUV, deckC);
  if (s.cover || s.hut || s.tank || s.solar) {
    const p = r[Math.max(0, s.i0)], q = r[(Math.max(0, s.i0) + 1) % n], el = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, ux = (q[0] - p[0]) / el, uz = (q[1] - p[1]) / el, c = s.c, sg = (c[0] - p[0]) * -uz + (c[1] - p[1]) * ux < 0 ? -1 : 1, vx = -uz * sg, vz = ux * sg, X = (u, v) => [c[0] + ux * u + vx * v, c[1] + uz * u + vz * v], inn = (...P) => P.every(e => pointInPoly(e[0], e[1], r)), order = (P) => { let a = 0; for (let i = 0; i < 4; i++) { const e = P[i], g = P[(i + 1) % 4]; a += e[0] * g[1] - g[0] * e[1]; } return a < 0 ? P : [P[1], P[0], P[3], P[2]]; };
    if (s.cover) { const D = h.rt ? s.A / el : Math.min(9, s.A / el), up = s.pub ? 1.3 : 2.75, mx = (p[0] + q[0]) / 2 + vx * (D / 2 - 0.5), mz = (p[1] + q[1]) / 2 + vz * (D / 2 - 0.5), g = (u, v) => [mx + ux * u + vx * v, mz + uz * u + vz * v]; cover(order([g(-el / 2 - 0.1, -D / 2 - 0.4), g(el / 2 + 0.1, -D / 2 - 0.4), g(el / 2 + 0.1, D / 2 + 0.2), g(-el / 2 - 0.1, D / 2 + 0.2)]), H, up, up - 0.3, s.sheet, [0.4, 1.05, 0.8], inn); }
    const w = 1.15 + s.K(72) * 0.5, d = 1.3 + s.K(73) * 0.6, P = [X(-w, -d), X(w, -d), X(w, d), X(-w, d)]; let used = false; if (s.hut && inn(...P)) { hut(s, order(P), H, 2.4); used = true; }
    if (s.tank && !s.cover) { const T = [X(w + 1.2, 0), X(-w - 1.2, 0), X(0, d + 1), X(0, -d - 1)].find(e => inn(e, [e[0] + 0.7, e[1]], [e[0] - 0.7, e[1]], [e[0], e[1] + 0.7], [e[0], e[1] - 0.7])); if (T) tank(T[0], T[1], ux, uz, H); else if (used) tank(c[0], c[1], ux, uz, H + 2.75); }
    if (s.solar) { const T = X(0, -d - 1.9); if (inn(T, [T[0] + 1.2, T[1] + 1], [T[0] - 1.2, T[1] - 1])) solar(T[0], T[1], H); }
  }
}
const ends = (W) => [at(W, W.L, 0), at(W, 0, 0)];
/** A piece of flat roof; P = four corners, front left first. */
function deck(P, y, t, c) { const [a, b, e, d] = P; F.q(a[0], y, a[1], b[0], y, b[1], e[0], y, e[1], d[0], y, d[1], 0, 1, 0, t, c, c); }
function flatRoof(r, y, t, c) {
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const p of r) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); z0 = Math.min(z0, p[1]); z1 = Math.max(z1, p[1]); } const fan = r.length === 4 ? [[0, 1, 2], [0, 2, 3]] : THREE.ShapeUtils.triangulateShape(r.map(p => new THREE.Vector2(p[0], p[1])), []), U = (p) => [t[0] + (t[2] - t[0]) * (p[0] - x0) / (x1 - x0 || 1), t[1] + (t[3] - t[1]) * (p[1] - z0) / (z1 - z0 || 1)];
  for (const [i, j, k] of fan) { let a = r[i], b = r[j], e = r[k]; if ((b[0] - a[0]) * (e[1] - a[1]) - (b[1] - a[1]) * (e[0] - a[0]) > 0) [b, e] = [e, b]; F.q(a[0], y, a[1], b[0], y, b[1], e[0], y, e[1], e[0], y, e[1], 0, 1, 0, t, c, c); F.corners([U(a), U(b), U(e), U(e)]); }
}
/** Pitched roof along the longer side of a four-cornered house, tiles or sheet, with the gable walls. */
/** The pieces of a roof with a shape of its own (s.rk): up = planes seen from above [eaves left, eaves right, ridge right, ridge left | end of a hip: three points], wall = gables [foot left, foot right, top …] and which edge of the outline carries them. */
export function roofShape(h, s, side = 0) {
  if (s.gn > 1 && !side) {      // several gables beside each other: each over its part of the front, no eaves in the valleys
    const r = h.r, i0 = Math.max(0, s.i0), [p, q, b, d] = [0, 1, 2, 3].map(j => r[(i0 + j) % 4]), out = { up: [], wall: [], ridges: [] }; for (let j = 0; j < s.gn; j++) { const u = j / s.gn, v = (j + 1) / s.gn, R = roofShape({ r: [lerp2(p, q, u), lerp2(p, q, v), lerp2(d, b, v), lerp2(d, b, u)] }, { ...s, i0: 0 }, (j ? 0 : 1) | (j === s.gn - 1 ? 2 : 0) | 4); out.up.push(...R.up); out.wall.push(...R.wall); out.ridges.push(R.ridge); } return out;
  }
  const r = h.r, i0 = Math.max(0, s.i0), R = (i) => r[(i0 + i) % 4], K = s.rk === 'g' ? [R(1), R(2), R(3), R(0)] : [R(0), R(1), R(2), R(3)], H = s.H, rh = s.rh, ov = s.eave, m0 = lerp2(K[0], K[3], 0.5), m1 = lerp2(K[1], K[2], 0.5), span = Math.hypot(K[3][0] - K[0][0], K[3][1] - K[0][1]), run = Math.hypot(m1[0] - m0[0], m1[1] - m0[1]) || 1, ax = [(m1[0] - m0[0]) / run, (m1[1] - m0[1]) / run], hip = s.rk === 'h', low = H - ov * rh / (span / 2), P = (p, a, o, m, y) => { const x = p[0] - m[0], z = p[1] - m[1], l = Math.hypot(x, z) || 1; return [p[0] + x / l * o + ax[0] * a, y, p[1] + z / l * o + ax[1] * a]; };
  if (s.rk === 'l') { const f = P(K[0], -0.15, ov, m0, H - ov * rh / span), g = P(K[1], 0.15, ov, m1, H - ov * rh / span), b = P(K[2], 0.15, 0.25, m1, H + rh), c = P(K[3], -0.15, 0.25, m0, H + rh), X = (p, y) => [p[0], y, p[1]]; return { up: [[f, g, b, c]], wall: [[X(K[2], H), X(K[1], H), X(K[2], H + rh), 1], [X(K[0], H), X(K[3], H), X(K[3], H + rh), 3], [X(K[3], H), X(K[2], H), X(K[2], H + rh), 2, X(K[3], H + rh)]], span, run, K }; }
  const e = hip ? ov : s.gab ? 0.55 : 0.28, inn = hip ? Math.min(span / 2, run / 2 - 0.15) : -e, va = side && !(side & 2), vb = side && !(side & 1), oa = va ? 0 : ov, ob = vb ? 0 : ov, la = va ? H : low, lb = vb ? H : low, E = [P(K[0], -e, oa, m0, la), P(K[1], e, oa, m1, la), P(K[2], e, ob, m1, lb), P(K[3], -e, ob, m0, lb)], A = [m0[0] + ax[0] * inn, H + rh, m0[1] + ax[1] * inn], B = [m1[0] - ax[0] * inn, H + rh, m1[1] - ax[1] * inn];
  const g = s.rk === 'g' ? 1 : 0, X = (p) => [p[0], H, p[1]]; return { up: hip ? [[E[0], E[1], B, A], [E[2], E[3], A, B], [E[1], E[2], B], [E[3], E[0], A]] : [[E[0], E[1], B, A], [E[2], E[3], A, B]], wall: hip ? [] : [[X(K[0]), X(K[3]), [m0[0], H + rh, m0[1]], (3 + g) % 4], [X(K[2]), X(K[1]), [m1[0], H + rh, m1[1]], (1 + g) % 4]], ridge: [A, B], span, run, K };
}
/** Tiles, fibro-cement or sheet on a roof of its own shape: planes, gables, ridge and boards along the edges. */
function shaped(ctx, h, s) {
  const { up, wall: ends, ridge, ridges = [ridge] } = roofShape(h, s), tile = s.roof === 'tile', fibro = s.roof === 'fibro', c = tile ? s.rc || pick(ROOFS, s.k2) : fibro ? s.rc : s.rc || s.sheet, down = mul(c, tile ? 0.3 : 0.4), board = tile ? mul(s.trim, 0.9) : mul(c, 0.62);
  for (const p of up) {
    const [a, b, e, d = e] = p, l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, u = [(b[0] - a[0]) / l, (b[2] - a[2]) / l], U = (q) => (q[0] - a[0]) * u[0] + (q[2] - a[2]) * u[1], V = (q) => Math.hypot(Math.abs((q[0] - a[0]) * u[1] - (q[2] - a[2]) * u[0]), q[1] - a[1]), look = (b[0] - a[0]) * (e[2] - a[2]) - (b[2] - a[2]) * (e[0] - a[0]) < 0;      // look: seen from above the corners run against the clock
    if (tile) { const T = (q) => [U(q) / 1.2, V(q) / 1.2]; ctx.tiled.tri(a, b, e, T(a), T(b), T(e), c, [0, 1, 0]); if (p[3]) ctx.tiled.tri(a, e, d, T(a), T(e), T(d), c, [0, 1, 0]); }
    else { const t = stripUV(fibro ? STRIP.fibro : STRIP.sheet, 0.5, 0.5 + Math.min(13, l)); if (look) { F.quad(a, b, e, d, t, c); F.quad(b, a, d, e, FLAT, down); } else { F.quad(b, a, d, e, t, c); F.quad(a, b, e, d, FLAT, down); } }
    const q = (p, y) => [p[0], p[1] + y, p[2]]; if (look) F.quad(q(a, -0.13), q(b, -0.13), q(b, 0.01), q(a, 0.01), FLAT, board); else F.quad(q(b, -0.13), q(a, -0.13), q(a, 0.01), q(b, 0.01), FLAT, board);      // the board under the eaves
  }
  for (const [a, b, e, i, d] of ends) {
    const street = !i, W = wall([b[0], b[2]], [a[0], a[2]]), l = Math.hypot(b[0] - a[0], b[2] - a[2]), hh = e[1] - a[1], cl = street ? s.col : s.side, sk = street ? s.us[0] === NU.sheet || s.ground === NG.shed ? STRIP.sheet : STRIP.plaster : s.skin, C = sk === STRIP.sheet ? (s.ground === NG.shed && s.gc) || (s.a?.uc ? lin(s.a.uc) : s.us[0] === NU.sheet ? pick(SHEET, s.k2) : cl) : street && s.gab?.[0] ? lin(s.gab[0]) : cl, t = stripUV(sk, 4, 4 + Math.min(9, l), 0.3, 0.3 + Math.min(2.9, hh)), at1 = (q) => t[0] + (t[2] - t[0]) * (((q[0] - a[0]) * (b[0] - a[0]) + (q[2] - a[2]) * (b[2] - a[2])) / (l * l || 1));
    F.quad(a, b, e, d || e, t, C, mul(C, 0.88)); if (!d) F.corners([[t[0], t[1]], [t[2], t[1]], [at1(e), t[3]], [at1(e), t[3]]]); if (s.rk !== 'g' || !street) continue;
    // the gable that looks at the street: a moulded board along both slopes, a small round window
    const m = l / 2; for (const [x0, x1] of [[-0.45, m], [m, l + 0.45]]) { const y = (x) => a[1] + hh * (1 - Math.abs(x - m) / m), o = s.gab ? 0.57 : 0.3; F.quad(xyz2(a, b, l, x0, y(x0) - 0.24, o), xyz2(a, b, l, x1, y(x1) - 0.24, o), xyz2(a, b, l, x1, y(x1) + 0.02, o), xyz2(a, b, l, x0, y(x0) + 0.02, o), FLAT, tile ? s.trim : board); }
    if (s.gab && hh > 0.8) { const y = a[1] + hh * 0.1, H = Math.min(1.25, hh * 0.62), w = H * 0.2, T = wideUV(WIDE.arch), U = (x) => T[0] + (T[2] - T[0]) * x / 4.2, V = (v) => T[3] - (T[3] - T[1]) * v / 3.3; F.quad(xyz2(a, b, l, m - w, y, 0.06), xyz2(a, b, l, m + w, y, 0.06), xyz2(a, b, l, m + w, y + H, 0.06), xyz2(a, b, l, m - w, y + H, 0.06), [U(0.42), V(2.4), U(0.92), V(0.9)], C); }      // one of the narrow arched windows of WIDE.arch
    else if (hh > 1.1 && sk !== STRIP.sheet) { const y = a[1] + hh * 0.34; F.quad(xyz2(a, b, l, m - 0.28, y, 0.03), xyz2(a, b, l, m + 0.28, y, 0.03), xyz2(a, b, l, m + 0.28, y + 0.5, 0.03), xyz2(a, b, l, m - 0.28, y + 0.5, 0.03), GRILLE, C); }
  }
  for (const ridge of ridges) if (ridge && s.rk !== 'l') { const [A, B] = ridge, W = wall([A[0], A[2]], [B[0], B[2]]); if (W.L > 0.4) F.box(W, -0.05, W.L + 0.05, A[1] - 0.07, A[1] + 0.1, -0.11, 0.11, FLAT, mul(c, tile ? 0.72 : 0.8), mul(c, tile ? 0.9 : 1), 47); }
}
/** A point on the wall a → b (seen from outside, a on the left), x metres along, o metres out. */
const xyz2 = (a, b, l, x, y, o) => { const dx = (b[0] - a[0]) / l, dz = (b[2] - a[2]) / l; return [a[0] + dx * x - dz * o, y, a[2] + dz * x + dx * o]; };
function pitched(ctx, h, s) {
  if (s.rk) return shaped(ctx, h, { ...s, H: s.H + s.K(97) * 0.03 });
  const { tiled } = ctx, r = h.r, H = s.H + s.K(97) * 0.03, e0 = Math.hypot(r[1][0] - r[0][0], r[1][1] - r[0][1]), e1 = Math.hypot(r[2][0] - r[1][0], r[2][1] - r[1][1]), K = e0 >= e1 ? r : [r[1], r[2], r[3], r[0]], Wd = Math.min(e0, e1), Lr = Math.max(e0, e1), sheet = s.roof === 'sheet', rh = Math.min(sheet ? 1.1 : 2.6, Wd * (sheet ? 0.24 : 0.34)), m0 = lerp2(K[0], K[3], 0.5), m1 = lerp2(K[1], K[2], 0.5), ov = 0.4;
  const out = (a, mid, along) => { const vx = a[0] - mid[0], vz = a[1] - mid[1], l = Math.hypot(vx, vz) || 1; return [a[0] + vx / l * ov + along[0], H - ov * rh / (Wd / 2), a[1] + vz / l * ov + along[1]]; }, dl = Math.hypot(m1[0] - m0[0], m1[1] - m0[1]) || 1, ax = [(m1[0] - m0[0]) / dl * 0.22, (m1[1] - m0[1]) / dl * 0.22], bx = [-ax[0], -ax[1]], R0 = [m0[0] + bx[0], H + rh, m0[1] + bx[1]], R1 = [m1[0] + ax[0], H + rh, m1[1] + ax[1]];
  const A = [out(K[0], m0, bx), out(K[1], m1, ax), R1, R0], Bq = [out(K[2], m1, ax), out(K[3], m0, bx), R0, R1];
  if (sheet) { const c = s.a && !s.rc ? pick(SHEET, s.k2) : s.sheet, t = stripUV(STRIP.sheet, 0.5, 0.5 + Math.min(13, Lr)); for (const P of [A, Bq]) { slab([P[1], P[0], P[3], P[2]], t, c); slab(P, FLAT, mul(c, 0.4)); } }      // (A and Bq run the way that looks down)
  else { const c = s.rc || pick(ROOFS, s.k2); for (const P of [A, Bq]) tiled.quad(...P, [0, 0, Lr / 1.2, Wd / 2.2], c, [0, 1, 0]); }
  for (const [p, q] of [[K[3], K[0]], [K[1], K[2]]]) { const W = wall(p, q), g = xyz(W, W.L / 2, H + rh, 0), street = s.i0 >= 0 && ((p === r[s.i0] && q === r[(s.i0 + 1) % 4])), c = street ? s.col : s.side, t = stripUV(street ? STRIP.plaster : s.skin, 4, 4 + Math.min(9, W.L), 0.3, 0.3 + rh), m = (t[0] + t[2]) / 2; F.quad(xyz(W, 0, H, 0), xyz(W, W.L, H, 0), g, g, t, c, mul(c, 0.86)); F.corners([[t[0], t[1]], [t[2], t[1]], [m, t[3]], [m, t[3]]]); }
}
const slab = (P, t, c) => F.quad(P[0], P[1], P[2], P[3], t, c);
/** Public buildings, the church and houses of the old village: bays of about 3 m, as they always were. */
function hall(s, W, f, i, hi) {
  const { pub, church, lv } = s, L = W.L; if (f === 0) return F.face(W, 0, L, 0, s.top, 0, tileUV(FRONT.stained), mul(s.k3 < 0.55 ? CEMENT : s.col, 0.93));
  const bays = Math.max(1, Math.round(L / (f === 1 ? 3.1 : pub ? 3 : 2.4))), door = Math.floor(hash(hi, i) * bays), up = s.upper;
  for (let k = 0; k < lv; k++) for (let j = 0; j < bays; j++) {
    const kk = hash(hi * 7 + i, k, j); let t = FRONT.blank;
    if (church) t = k === 0 && j === door && f >= 2 ? FRONT.door : k < 2 && j % 2 === 0 ? FRONT.shutter : FRONT.blank;
    else if (pub) t = f === 1 ? (kk < 0.6 ? FRONT.office : FRONT.blank) : k === 0 && j === Math.floor(bays / 2) && f === 2 ? FRONT.entrance : FRONT.office;
    else if (f === 3) t = k === 0 ? (j === door ? FRONT.door : kk < 0.5 ? FRONT.shutter : FRONT.glass) : up; else t = kk < 0.22 ? FRONT.small : kk < 0.3 ? FRONT.aircon : kk < 0.62 ? FRONT.stained : FRONT.blank;
    F.face(W, L * j / bays, L * (j + 1) / bays, s.ys[k], s.ys[k + 1], 0, tileUV(t), k ? s.col : mul(s.col, 0.82), s.col);
  }
}

// ------------------------------------------------------------------ small things on and in front of the houses, only near the player
/** Where the windows of a storey picture are: [from, to, height of the lintel], metres of a unit 4.2 m wide. */
const HOOD = { [WIDE.win3]: [[0.3, 1.34, 2.74], [1.58, 2.62, 2.74], [2.86, 3.9, 2.74]], [WIDE.alu2]: [[0.3, 1.95, 2.9], [2.3, 3.9, 2.42]], [WIDE.win2]: [[0.41, 1.89, 2.69], [2.31, 3.79, 2.69]], [WIDE.band]: [[0.3, 3.9, 2.7]], [WIDE.doorWin]: [[0.42, 1.63, 2.76], [1.95, 3.75, 2.36]], [WIDE.shut]: [[0.42, 1.83, 2.58], [2.37, 3.78, 2.58]] };
const STOOLS = new Set([1, 2, 10, 11, 14]), CRATES = new Set([0, 15]), PLASTIC = pal('c8281f 1f5fae c8281f 2f8a4a'), AC = [0.72, 0.73, 0.71], PVC = [0.55, 0.56, 0.55], STEP = mul(CEMENT, 0.72);
const plant = (W, x, y, o, h, t) => { const w = h * (t === BIT.palm ? 0.62 : t === BIT.fern ? 1 : 0.8) / 2; B.face(W, x - w, x + w, y, y + h, o, t, WHITE); B.left(W, x, o - w, o + w, y, y + h, t, WHITE); };
function bits(h) {
  const s = h.q, r = h.r, n = r.length, a = s.a, K = s.K; if (s.pub || s.church || s.old) return;
  for (let i = 0; i < n; i++) {
    const f = +h.f[i]; if (f < 2) continue; const W = wall(r[i], r[(i + 1) % n]), L = W.L, main = i === s.i0, Z = i * 37; if (L < 2.2) continue;
    const kT = main && s.sa ? s.lv - 1 : s.lv, ov = main ? s.ov : 0, u = Math.max(1, Math.round(L / 4.4)), w = L / u, e = w / 4.2, y1 = s.ys[1], y0 = s.pl, trim = mul(s.trim, 0.94), door1 = a ? s.upper === FRONT.balconyDoor : DOORS.has(s.t[1]), shop = f === 2 && (a ? OPEN.has(s.ground) && !(s.gc && s.ground === FRONT.shopShut) : s.open), home = !a && !shop && !s.gk && (f === 3 ? s.shut < 0.62 : s.shut < 0.16), hid = s.big && shop && s.sells ? y1 - 0.6 + s.big : 0;      // hid: up to here a big board covers the wall
    if (main) extras(s, W, h);
    if (main && a?.o?.pots) { const on = []; if (door1) for (let k = 1; k < kT; k++) on.push([s.ys[k] + 0.03, s.out - 0.25]); if (s.roof === 'flat') on.push([s.H, s.tr ? -0.45 : -0.5]); for (let j = 0; j < a.o.pots && on.length; j++) { const [y, o] = on[j % on.length], q = hash(j, W.x, 311); plant(W, 0.4 + (L - 0.8) * hash(W.z, j, 312), y, o, q < 0.3 ? 1.3 : 0.75 + q * 0.4, q < 0.3 ? BIT.palm : q < 0.6 ? BIT.fern : BIT.pot); } }
    if (main && a?.o?.vine) { const y = s.ys[Math.min(a.o.vine, s.lv)] + (a.o.vine >= s.lv ? s.par : 0); B.face(W, 0.05, L - 0.05, y - 1.15, y + 0.3, (s.out && a.o.vine < s.lv ? s.out : 0) + 0.1, BIT.vine, WHITE); }
    // upper floors: ledges, hoods over the windows, air conditioners, what people keep on their balconies
    for (let k = 1; k < kT; k++) {
      const y = s.ys[k], t = a ? -1 : s.t[k], door = a ? door1 : DOORS.has(t); if (!door && !(a && s.us[Math.min(k, s.us.length) - 1] >= 30)) F.box(W, 0, L, y - 0.07, y + 0.05, ov, ov + 0.07, FLAT, trim, trim, 25); if (a || L < 3.1) continue;
      const z = K(100 + Z + k), d = main ? s.bd : 0.8, cage = !door && z > 0.86;
      for (let j = 0; j < u; j++) for (const [x0, x1, hy] of HOOD[t] || []) {
        if (y + hy < hid) continue; const xa = j * w + x0 * e, xb = j * w + x1 * e; F.box(W, xa, xb, y + hy, y + hy + 0.08, ov, ov + 0.36, FLAT, trim, mul(trim, 0.8)); if (!cage) continue;
        const yb = y + 0.72, yt = y + hy, o = ov + 0.42; B.face(W, xa, xb, yb, yt, o, BIT.grid, s.iron); railEnd(W, xa, ov, o, yb, yt, 'grid', s.iron); railEnd(W, xb, ov, o, yb, yt, 'grid', s.iron); F.up(W, xa, xb, ov, o, yb, FLAT, STEEL); F.down(W, xa, xb, ov, o, yb, FLAT, STEEL); for (let x = xa + 0.25; x < xb - 0.1; x += 0.42) if (hash(x, k, 3) < 0.7) plant(W, x, yb, ov + 0.22, 0.42, BIT.pot);
      }
      if (z < 0.4) { const x = door ? L - 1.05 : w * 0.5 - 0.41 + (HOOD[t]?.length === 2 && t !== WIDE.doorWin ? 0 : w * 0.32), b = y + (door ? 0.08 : 0.2); if (x > 0.1 && x + 0.82 < L && b > hid) { F.box(W, x, x + 0.82, b, b + 0.55, ov + 0.05, ov + 0.36, SMALL.acFront, AC, AC); F.face(W, x + 0.86, x + 0.91, b - 0.5, b + 0.4, ov + 0.03, FLAT, PVC); } }
      if (!door) continue; const v = K(140 + Z + k), o = ov + d - 0.25;
      if (v < 0.62) for (let j = 0, m = 1 + Math.floor(K(160 + Z + k) * 4); j < m; j++) { const t = pick([BIT.pot, BIT.pot, BIT.fern, BIT.palm, BIT.bush], hash(W.z, j, k)); if (t === BIT.bush) B.face(W, 0.3 + (L - 1.7) * hash(W.x, j, k), 1.4 + (L - 1.7) * hash(W.x, j, k), y + 0.05, y + 0.6, o, t, WHITE); else plant(W, 0.35 + (L - 0.7) * hash(W.x, j, k), y + 0.03, o, t === BIT.palm ? 1.05 : 0.6, t); }
      if (v > 0.45 && v < 0.63) { const x = 0.2 + K(170 + Z + k) * Math.max(0, L - 2.4); B.face(W, x, Math.min(L - 0.1, x + 1.9), y + 1.08, y + 1.92, ov + d * 0.5, BIT.wash, WHITE); }
      if (v > 0.93) B.face(W, 0.1, L * 0.62, y - 0.6, y + 1.05, ov + d + 0.03, BIT.vine, WHITE);
    }
    if (main && s.sa) { const y = s.ys[s.lv - 1]; for (let j = 0; j < 3; j++) if (K(180 + j) < 0.7) plant(W, 0.4 + (L - 0.8) * K(183 + j), y, -0.45, j ? 0.65 : 1.1, j ? BIT.pot : BIT.palm); if (K(187) < 0.4) B.face(W, 0.3, Math.min(L - 0.3, 2.3), y + 1.1, y + 1.95, -1.1, BIT.wash, WHITE); }
    if (main && !a && s.roof === 'flat' && s.lv > 1 && !s.cover) {      // on the roof: pots behind the parapet, a washing line
      const o = -(s.sa || 0) - 0.5; if (K(201) < 0.5) for (let j = 0, m = 2 + Math.floor(K(202) * 4); j < m; j++) plant(W, 0.5 + (L - 1) * hash(W.x, j, 203), s.H, o, 0.9 + hash(W.z, j, 204) * 0.7, hash(j, W.x, 205) < 0.45 ? BIT.palm : BIT.pot);
      if (K(206) < 0.4 && (s.sb || s.D) + o > 3) { const x = Math.min(L - 0.4, 2.8); B.face(W, 0.4, x, s.H + 1.05, s.H + 1.95, o - 1.3, BIT.wash, WHITE); for (const e of [0.4, x]) F.box(W, e - 0.02, e + 0.02, s.H, s.H + 1.98, o - 1.32, o - 1.28, FLAT, STEEL, STEEL, 39); }
    }
    // ground floor: cables along the wall, meter, drain pipe, steps, canopy
    const top = s.ys[kT] + 0.15; if (K(190 + Z) < 0.36) { const x = K(191) < 0.5 ? 0.05 : L - 0.15, c = K(192) < 0.6 ? PVC : mul(s.col, 0.9); F.box(W, x, x + 0.1, ov ? 0 : 0.05, ov && kT > 1 ? y1 : top, 0, 0.1, FLAT, c, c, 7); if (ov && kT > 1) F.box(W, x, x + 0.1, y1, top, ov, ov + 0.1, FLAT, c, c, 7); }
    if (K(193 + Z) < 0.72 && !(shop && s.sells)) { const l = Math.min(0.95, L / 7.2), u0 = K(194) * (1 - l), t = BIT.cables, x0 = t[0] + (t[2] - t[0]) * u0; B.face(W, -0.03, L + 0.03, y1 - 0.55, y1 - 0.14, 0.06, [x0, t[1], x0 + (t[2] - t[0]) * l, t[3]], WHITE); const x = home && L > 3.1 ? HOMES[s.home][6] * e : L - 0.32; if (x > 0) { F.box(W, x, x + 0.26, y0 + 1.72, y0 + 2.04, 0, 0.13, SMALL.meter, STEEL, STEEL); F.face(W, x + 0.11, x + 0.14, y0 + 2.04, y1 - 0.36, 0.05, FLAT, DARK); } }
    if (home && L > 3.1) { const [, d0, d1, w0, w1, hy] = HOMES[s.home], x0 = d0 * e, x1 = d1 * e; F.box(W, x0 - 0.05, x1 + 0.05, 0, 0.13, 0, 0.36, FLAT, STEP, STEP, 15); if (hy) F.box(W, w0 * e, w1 * e, hy, hy + 0.08, 0, 0.36, FLAT, trim, mul(trim, 0.8)); if (!(door1 && kT > 1) && !ov) { const t = stripUV(STRIP.sheet, 1, 1 + x1 - x0); F.slope(W, x0 - 0.15, x1 + 0.15, 0, 3.2, 0.9, 2.95, t, s.sheet); F.slope(W, x0 - 0.15, x1 + 0.15, 0, 3.18, 0.9, 2.93, FLAT, mul(s.sheet, 0.4), true); } }
    else if (!a && y0 > 0.09) { const x0 = 0.3, x1 = L - 0.3, m = L / 2; F.box(W, x0, x1, 0, y0 * 0.55, 0, 0.3, FLAT, STEP, STEP, 15); if (y0 > 0.12) F.slope(W, m - 0.45, m + 0.45, 0, y0 + 0.005, 0.66, 0.02, FLAT, mul(STEP, 0.92)); }
    if (a || !shop || !s.sells || L < 3) continue;
    // a trade: little light box over the pavement, and goods against the wall where no motorbikes stand
    const g = HANGS[s.si], over = kT > 1 && door1 ? s.bd + 0.05 : ov; if (g !== undefined && K(195 + Z) < 0.66 && !s.big) { const x = K(196) < 0.5 ? 0.22 : L - 0.32, t = SMALL['hang' + g], ya = y1 + 0.34, o = over + 0.08; F.left(W, x, o, o + 0.66, ya, ya + 0.66, t, WHITE); F.right(W, x + 0.1, o, o + 0.66, ya, ya + 0.66, t, WHITE); F.box(W, x, x + 0.1, ya, ya + 0.66, o, o + 0.66, FLAT, STEEL, STEEL, 25); F.box(W, x + 0.03, x + 0.07, ya + 0.28, ya + 0.34, 0, o, FLAT, STEEL, STEEL, 31); }
    if (hash(s.c[0], s.c[1], 12) < 0.36) continue; const c = pick(PLASTIC, K(197));
    if (STOOLS.has(s.si)) for (let x = 0.55; x < L - 0.7; x += 1.35) { if (hash(x, W.x, 5) < 0.25) continue; F.box(W, x + 0.02, x + 0.5, 0.42, 0.46, 0.18, 0.62, FLAT, AC, AC); B.face(W, x + 0.04, x + 0.48, 0, 0.44, 0.4, BIT.stool, STEEL); for (const q of [x - 0.2, x + 0.72]) { B.face(W, q - 0.14, q + 0.14, 0, 0.31, 0.42, BIT.stool, c); B.left(W, q, 0.28, 0.56, 0, 0.31, BIT.stool, c); F.up(W, q - 0.14, q + 0.14, 0.28, 0.56, 0.3, FLAT, c); } }
    else if (CRATES.has(s.si)) { const [u0, v0, u1, v1] = SMALL.crate, vm = v0 + (v1 - v0) * 0.42; for (let x = 0.4; x < L - 0.9; x += 0.56) { if (hash(x, W.z, 6) < 0.3) continue; const m = hash(x, W.x, 7) < 0.4 ? 2 : 1; F.box(W, x, x + 0.5, 0, 0.27 * m, 0.1, 0.52, [u0, v0, u1, vm], TERRA, TERRA, 7); F.up(W, x, x + 0.5, 0.1, 0.52, 0.27 * m, [u0, vm, u1, v1], WHITE); } }
    else if (s.si === 17) for (let x = 0.4; x < L - 0.3; x += 0.42) plant(W, x, 0, 0.3 + hash(x, 1) * 0.25, 0.5 + hash(x, 2) * 0.4, hash(x, W.x, 8) < 0.7 ? BIT.pot : BIT.fern);
    else if (s.si === 6) { const x = 0.5 + K(198) * (L - 2.6); F.box(W, x, x + 0.03, 0, 1.62, 0.38, 0.41, FLAT, STEEL, STEEL, 39); F.box(W, x + 1.6, x + 1.63, 0, 1.62, 0.38, 0.41, FLAT, STEEL, STEEL, 39); B.face(W, x, x + 1.63, 0.62, 1.62, 0.4, BIT.wash, WHITE); }
    else if (g !== undefined) { const x = 0.4 + K(199) * (L - 1.4), t = SMALL['hang' + g]; F.slope(W, x, x + 0.55, 0.3, 0.86, 0.56, 0, t, WHITE); F.slope(W, x, x + 0.55, 0.3, 0.85, 0.55, 0, FLAT, STEEL, true); F.box(W, x, x + 0.55, 0, 0.86, 0.24, 0.27, FLAT, STEEL, STEEL, 38); }
  }
}
/** The motorbikes in front of the shops (ctx.bikes: x, z, direction, paint), one instanced mesh per block. */
export function parkBikes(town, ctx, geo) {
  const PAINT = ['#b71c1c', '#1a237e', '#212121', '#e0e0e0', '#263238', '#0d47a1', '#5d4037'].map(c => new THREE.Color(c)), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), o = new THREE.Vector3(1, 1, 1), mx = new THREE.Matrix4();
  blocks(town, ctx.root, ctx.bikes, (t) => t, 100, 80, (l) => { const im = new THREE.InstancedMesh(geo, ctx.SH.bike, l.length); im.userData.sharedGeo = true; l.forEach((t, i) => { im.setMatrixAt(i, mx.compose(v.set(t[0], 0, t[1]), q.setFromEuler(e.set(0, t[2], 0)), o)); im.setColorAt(i, PAINT[Math.floor(t[3] * PAINT.length)]); }); im.computeBoundingSphere(); im.castShadow = im.receiveShadow = true; im.customDepthMaterial = MANYSHADE; im.matrixAutoUpdate = false; return [im]; });
}

/** All houses of a cell; step by step for Town.steps. */
export function buildTownHouses(town, ctx) { aside(() => { for (const _ of townHouses(town, ctx)); }); }
export function* townHouses(town, ctx) {
  const { root, SH } = ctx; signLetters(SH.signs); const wide = town.roads.filter(r => r.k === 'r' && (r.w >= 7 || r.o)), wideStreet = (x, z) => wide.some(r => r.p.some((a, i) => { const b = r.p[i + 1]; if (!b) return false; const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t) < r.w / 2 + 16; }));
  const all = new Set(); for (const h of town.houses) if (!h.vil) for (const n of h.a?.nm || []) if (n) all.add(n); const names = [...all], where = names.length ? new Map(names.map((n, i) => [n, nameUV(i, names.length)])) : null;
  for (const h of town.houses) if (!h.vil) { h.q = plan(town, h, wideStreet); h.q.names = where; h.on = 1; yield; }
  const list = []; town.houses.forEach((h, hi) => { if (h.q) list.push([h, hi]); }); for (const [h, hi] of list) { house(ctx, h, hi); yield; }
  for (const make of [() => F.mesh(SH.front), () => S.mesh(SH.signs, { cast: false }), () => { if (!N.n) return null; const m = new THREE.MeshStandardMaterial({ map: nameAtlas(names), roughness: 0.6, vertexColors: true, name: 'townNames' }); signLetters(m); town.own.push(m); return N.mesh(m, { cast: false }); }, () => B.mesh(skins().bits, { cast: false })]) { const m = make(); if (m) root.add(m); yield; }
  blocks(town, root, town.houses.filter(h => h.q && !h.q.pub && !h.q.church && !h.q.old && /[23]/.test(h.f)), (h) => h.q.c, 75, 60, (l) => aside(() => { for (const h of l) bits(h); return [F.mesh(SH.front), B.mesh(skins().bits, { cast: false })]; }));
}
