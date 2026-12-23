// Light steel roofs of the campus and what stands under them: the pupils' bike sheds (8), the teachers' car port (9), the stand beside the
// pitch. Places and sizes as on the plan; no photograph exists, so the forms are the plain ones that such roofs usually have.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { hash } from './townkit.js';
import { quads, softBox, turned } from './campuskit.js';
import { plate } from './campussheets.js';
import { pipe, stick } from './campussport.js';

const V3 = THREE.Vector3, UP = new V3(0, 1, 0), ONE = new V3(1, 1, 1), rng = (seed) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
/** Rectangle lying at height y. */
const flat = (x0, x1, z0, z1, y, t = 1) => [[[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], [0, 1, 0], t];
const area = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
/** Concrete ground slab, 4 cm high like the paths. */
const slab = (W, x0, x1, z0, z1) => { W.b.box(W.M.concrete, x1 - x0, 0.04, z1 - z0, (x0 + x1) / 2, 0.02, (z0 + z1) / 2, { tile: 2.4 }); W.fl.poly(area(x0, x1, z0, z1), 0.04); };

/** Ribbed sheet on purlins and rafters: x0…x1 by z ± half, its middle at height y; tilt > 0 = the edge at −z is the higher one. xs = places of the
 *  rafters, which reach from z + reach[0] to z + reach[1]; feet = where along them the posts stand. */
function leanRoof(W, { x0, x1, z, half, y, tilt, xs, feet, reach = [-half + 0.12, half - 0.12], purlins = 3, t = 0.09, post = 0.11, mat = W.M.blueRoof }) {
  const M = W.M, b = W.b, L = x1 - x0, cx = (x0 + x1) / 2, at = (o) => y - o * Math.tan(tilt), low = tilt < 0 ? -half : half;
  b.box(mat, L, 0.03, half * 2, cx, y, z, { rx: tilt, tile: 1 }); b.box(M.white, L, 0.1, 0.09, cx, at(low) - 0.05, z + low + Math.sign(low) * 0.03, { tile: 2 });      // (gutter)
  for (let i = 0; i < purlins; i++) { const o = (half - 0.3) * (i / (purlins - 1) * 2 - 1); b.box(M.steel, L - 0.06, 0.07, 0.05, cx, at(o) - 0.05, z + o); }
  for (const x of xs) {
    b.add(M.steel, stick([x, at(reach[0]) - 0.085 - t / 2, z + reach[0]], [x, at(reach[1]) - 0.085 - t / 2, z + reach[1]], t));
    for (const o of feet) { const h = at(o) - 0.085 - t / 2; b.box(M.steel, post, h, post, x, h / 2, z + o); W.coll.aabb(x - 0.08, x + 0.08, z + o - 0.08, z + o + 0.08, 0, h); }
  }
  return at;
}

// ---------------------------------------------------------------- bicycles
const COLOURS = [0xb52a2a, 0x2360a8, 0x23262b, 0x1f7a58, 0xb9bdc2, 0xd8842a];
/** One bicycle, wheels at z ± 0.5, front towards −z: [painted, black, bright] parts. */
function bikeParts() {
  const guard = (z, a, l, n) => new THREE.CylinderGeometry(0.365, 0.365, 0.05, n, 1, true, a, l).rotateZ(Math.PI / 2).translate(0, 0.345, z), wheel = (z) => new THREE.TorusGeometry(0.32, 0.022, 3, 12).rotateY(Math.PI / 2).translate(0, 0.345, z);
  const spokes = (z) => [0.3, 1.35, 2.4].map(a => pipe([0, 0.345 - Math.cos(a) * 0.31, z - Math.sin(a) * 0.31], [0, 0.345 + Math.cos(a) * 0.31, z + Math.sin(a) * 0.31], 0.0035));
  return [
    [pipe([0, 0.3, 0.08], [0, 0.74, 0.2], 0.018), pipe([0, 0.3, 0.08], [0, 0.64, -0.34], 0.021), pipe([0, 0.6, 0.16], [0, 0.78, -0.31], 0.018), pipe([0, 0.6, -0.36], [0, 0.88, -0.28], 0.022), pipe([-0.03, 0.64, -0.36], [-0.045, 0.345, -0.5], 0.012), pipe([0.03, 0.64, -0.36], [0.045, 0.345, -0.5], 0.012),
      pipe([0.045, 0.3, 0.08], [0.05, 0.345, 0.5], 0.012), pipe([0, 0.68, 0.18], [-0.045, 0.345, 0.5], 0.011), guard(0.5, 0.05, 2.1, 5), guard(-0.5, 1.0, 1.6, 4), quads([[[[0.066, 0.24, 0.1], [0.066, 0.29, 0.5], [0.066, 0.39, 0.5], [0.066, 0.38, 0.06]], [1, 0, 0]]])],
    [wheel(0.5), wheel(-0.5), new THREE.BoxGeometry(0.15, 0.05, 0.25).translate(0, 0.79, 0.2), pipe([-0.17, 0.22, 0.0], [-0.07, 0.22, 0.0], 0.03), pipe([0.07, 0.38, 0.16], [0.17, 0.38, 0.16], 0.03), pipe([-0.3, 0.98, -0.17], [-0.17, 0.98, -0.24], 0.02), pipe([0.3, 0.98, -0.17], [0.17, 0.98, -0.24], 0.02)],
    [...spokes(0.5), ...spokes(-0.5), pipe([-0.2, 0.98, -0.23], [0.2, 0.98, -0.23], 0.012), pipe([0, 0.86, -0.285], [0, 0.98, -0.235], 0.014), pipe([-0.08, 0.22, 0.0], [0.08, 0.38, 0.16], 0.01), new THREE.BoxGeometry(0.13, 0.012, 0.36).translate(0, 0.72, 0.5), pipe([-0.05, 0.3, 0.12], [-0.17, 0.02, 0.18], 0.009),
      quads([[[[-0.17, 0.95, -0.36], [0.17, 0.95, -0.36], [0.13, 0.74, -0.38], [-0.13, 0.74, -0.38]], [0, 0, 1]], [[[-0.17, 0.95, -0.62], [0.17, 0.95, -0.62], [0.13, 0.74, -0.58], [-0.13, 0.74, -0.58]], [0, 0, -1]], ...[-1, 1].map(s => [[[s * 0.17, 0.95, -0.36], [s * 0.17, 0.95, -0.62], [s * 0.13, 0.74, -0.58], [s * 0.13, 0.74, -0.38]], [s, 0, 0]]), flat(-0.15, 0.15, -0.6, -0.37, 0.86)])],      // (basket)
  ].map(list => mergeGeometries(list, false));
}
/** Many bicycles [x, z, yaw] on their side stands: one instanced mesh per material, the paint is the instance colour. They stand in the shade of a roof, so they cast none. */
function bikeRows(W, list) {
  const M = W.M, m = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color(), put = list.map(([x, z, yaw], i) => [x + (hash(i, 1) - 0.5) * 0.1, z + (hash(i, 2) - 0.5) * 0.14, yaw + (hash(i, 3) - 0.5) * 0.14, i]);
  bikeParts().forEach((g, k) => {
    const im = new THREE.InstancedMesh(g, [M.white, M.rubber, M.steel][k], put.length); for (const [x, z, yaw, i] of put) { im.setMatrixAt(i, m.compose(new V3(x, 0.04, z), q.setFromEuler(new THREE.Euler(0, yaw, 0.09, 'YXZ')), ONE)); if (!k) im.setColorAt(i, c.set(COLOURS[Math.floor(hash(i, 4) * COLOURS.length)])); }
    im.name = 'bikes'; im.receiveShadow = true; im.computeBoundingSphere(); W.root.add(im);
  });
  for (const [x, z, yaw] of put) W.coll.add(x, z, 0.08, 0.6, Math.cos(yaw), -Math.sin(yaw), 0, 1);
}
/** Three long roofs of light blue sheet along the north fence, 6.8 m wide, as on the board: the one nearest to the class blocks is shorter and shelters the teachers'
 *  cars (9), the two others the pupils' bicycles (8), two rows under each. */
export function bikeSheds(W) {
  const M = W.M, bikes = [], lines = [], X0 = -38, xs = (x1) => { const n = Math.round((x1 - X0) / 6.2); return Array.from({ length: n + 1 }, (_, i) => X0 + 0.4 + (x1 - X0 - 0.8) * i / n); };
  for (const [x1, z] of [[24, -44.4], [44, -52.6], [44, -60.8]]) leanRoof(W, { x0: X0, x1, z, half: 3.4, y: 2.85, tilt: 0.05, xs: xs(x1), feet: [-2.9, 2.9], purlins: 5, t: 0.12, post: 0.13, mat: M.shedRoof });
  for (const z of [-52.6, -60.8]) for (const s of [-1, 1]) { lines.push(flat(X0 + 0.4, 43.6, z + s * 0.55 - 0.03, z + s * 0.55 + 0.03, 0.045)); for (let x = X0 + 1; x < 43.2; x += 0.86) if (hash(x, z * s, 9) > 0.42 && xs(44).every(q => Math.abs(q - x) > 0.35)) bikes.push([x, z + s * 1.6, s < 0 ? 0 : Math.PI]); }
  W.b.add(M.white, quads(lines)); bikeRows(W, bikes);
}

// ---------------------------------------------------------------- cars
/** Smooth skin over open outlines of equal length, one behind the other along z; both ends closed. */
function skin(rings) {
  const n = rings[0].length, pos = rings.flat(2), idx = [];
  for (let r = 1; r < rings.length; r++) for (let i = 1; i < n; i++) { const a = (r - 1) * n + i - 1, c = a + n; idx.push(a, c, a + 1, a + 1, c, c + 1); }
  for (const [R, back] of [[rings[0], false], [rings.at(-1), true]]) { const b = pos.length / 3, m = R.reduce((s, p) => [s[0] + p[0] / n, s[1] + p[1] / n, s[2] + p[2] / n], [0, 0, 0]); pos.push(...m, ...R.flat()); for (let i = 0; i < n; i++) { const p = b + 1 + i, q = b + 1 + (i + 1) % n; idx.push(b, ...(back ? [q, p] : [p, q])); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
/** A plain white saloon car, 4.4 m, front towards −z: painted body, dark glass, wheels, lamps. */
export function defineCar(I, M) {
  I.define('car', b => {
    const ring = ([z, w, y0, y1]) => { const m = y0 + (y1 - y0) * 0.42, h = [[1, m], [0.985, y1 - 0.12], [0.93, y1 - 0.03], [0.5, y1 + 0.015]], half = [[0.92, y0], [1, y0 + 0.12], ...h]; return [...half.map(([k, y]) => [-w * k, y, z]), ...half.slice().reverse().map(([k, y]) => [w * k, y, z])]; };
    b.add(M.white, skin([[-2.2, 0.62, 0.36, 0.6], [-2.12, 0.79, 0.24, 0.7], [-1.85, 0.87, 0.2, 0.79], [-1.1, 0.9, 0.19, 0.9], [0, 0.9, 0.19, 0.94], [1.3, 0.9, 0.19, 0.97], [1.85, 0.88, 0.22, 0.96], [2.12, 0.81, 0.28, 0.9], [2.2, 0.7, 0.42, 0.8]].map(ring)));
    const F = [[-0.79, 0.9, -1.0], [-0.6, 1.4, -0.22]], R = [[-0.79, 0.93, 1.72], [-0.6, 1.4, 0.98]], mx = ([x, y, z]) => [-x, y, z], [A, B] = F, [C, D] = R;      // greenhouse: A, B = foot and top of the windscreen, C, D of the rear window
    b.add(M.black, quads([[[A, mx(A), mx(B), B], [0, 0.85, -0.53]], [[C, mx(C), mx(D), D], [0, 0.84, 0.54]], [[A, C, D, B], [-0.93, 0.36, 0]], [[A, C, D, B].map(mx), [0.93, 0.36, 0]]]));
    b.geo(M.white, softBox(1.26, 0.07, 1.36, 0.032), [0, 1.42, 0.38]); for (const s of [1, -1]) for (const [P, Q] of [[A, B], [C, D], [[-0.8, 0.94, 0.4], [-0.61, 1.4, 0.38]]]) b.add(M.white, stick(s > 0 ? P : mx(P), s > 0 ? Q : mx(Q), 0.055));
    for (const x of [-1, 1]) for (const z of [-1.36, 1.36]) {
      b.geo(M.black, new THREE.CircleGeometry(0.365, 14), [x * 0.903, 0.36, z], [0, x * Math.PI / 2, 0]); b.geo(M.rubber, new THREE.CylinderGeometry(0.32, 0.32, 0.2, 14), [x * 0.812, 0.32, z], [0, 0, Math.PI / 2]); b.geo(M.white, new THREE.CircleGeometry(0.2, 10), [x * 0.915, 0.32, z], [0, x * Math.PI / 2, 0]);
    }
    const side = []; for (const s of [-1, 1]) { const x = s * 0.905; for (const z of [-0.62, 0.38, 1.2]) side.push([[[x, 0.32, z], [x, 0.32, z + 0.012], [x, 0.85, z + 0.012], [x, 0.85, z]], [s, 0, 0]]); for (const z of [0.18, 1.0]) side.push([[[x, 0.79, z], [x, 0.79, z + 0.15], [x, 0.815, z + 0.15], [x, 0.815, z]], [s, 0, 0]]); }      // door joints and handles
    b.add(M.black, quads(side)); for (const [w, h, y, z] of [[0.95, 0.11, 0.53, -2.2], [1.05, 0.08, 0.33, -2.17], [0.62, 0.13, 0.66, 2.2]]) b.geo(M.black, softBox(w, h, 0.05, 0.02), [0, y, z]);
    for (const s of [-1, 1]) { b.geo(M.black, softBox(0.3, 0.09, 0.2, 0.04), [s * 0.6, 0.66, -2.08], [0, s * 0.35, 0]); b.geo(M.red, softBox(0.3, 0.12, 0.16, 0.04), [s * 0.62, 0.84, 2.1], [0, -s * 0.3, 0]); b.geo(M.white, softBox(0.2, 0.12, 0.1, 0.035), [s * 0.89, 0.965, -0.7]); }
  });
}
/** Places for the teachers' cars under the first roof, 2.9 m each. */
export function carPort(W) {
  const r = rng(5), xs = Array.from({ length: 22 }, (_, i) => -37.2 + i * 2.85); W.b.add(W.M.white, quads(xs.map(x => flat(x - 0.05, x + 0.05, -47, -41.8, 0.045))));
  for (let i = 0; i + 1 < xs.length; i++) if (r() < 0.55) { const x = (xs[i] + xs[i + 1]) / 2; W.inst.place('car', x, 0.03, -44.4, 0); W.coll.aabb(x - 0.9, x + 0.9, -46.6, -42.2, 0, 1.5); }
}

// ---------------------------------------------------------------- pump house (7) and water tank (B)
export function pumpHouse(W, x, z) {
  const M = W.M, b = W.b, C = [[x - 3, z - 2], [x + 3, z - 2], [x + 3, z + 2], [x - 3, z + 2]], cyl = (r, l, n = 12) => new THREE.CylinderGeometry(r, r, l, n), tube = (A, B, r) => b.add(M.steel, pipe(A, B, r, 8));
  C.forEach((P, i) => W.wall(M.ext, P, C[(i + 1) % 4], 0, 3, i === 1 ? [{ a0: 1.4, a1: 2.6, y0: 0, y1: 2.2 }] : [{ a0: 1, a1: 2.2, y0: 2.05, y1: 2.55 }]));      // (narrow air windows high up)
  for (const [P, Q] of [[C[0], C[1]], [C[1], [x + 3, z - 0.6]], [[x + 3, z + 0.6], C[2]], [C[2], C[3]], [C[3], C[0]]]) b.span(M.stone, P, Q, 0, 0.45, 0.27, { tile: 1.6 });
  slab(W, x - 2.9, x + 4.2, z - 1.9, z + 1.9); b.box(M.roof, 6.6, 0.16, 4.6, x, 3.1, z, { tile: 2 }); b.geo(M.white, softBox(6.72, 0.1, 4.72, 0.03, 2), [x, 3.02, z]);
  for (const s of [-1, 1]) { b.geo(M.steel, softBox(0.6, 2.15, 0.045, 0.012), [x + 3.23, 1.12, z + s * 0.9], [0, -s * 1.2, 0]); }      // both leaves of the steel door stand open
  for (const dz of [-1.0, 0.9]) {      // two pumps on their blocks, joined to one pipe
    b.box(M.concrete, 1.3, 0.25, 0.6, x - 1.2, 0.16, z + dz, { tile: 1 }); b.geo(M.blueRoof, cyl(0.17, 0.55), [x - 1.35, 0.52, z + dz], [0, 0, Math.PI / 2]); b.geo(M.metal, cyl(0.2, 0.14), [x - 0.95, 0.52, z + dz], [0, 0, Math.PI / 2]); b.geo(M.metal, cyl(0.05, 0.12), [x - 1.68, 0.52, z + dz], [0, 0, Math.PI / 2]);
    tube([x - 0.9, 0.7, z + dz], [x - 0.9, 1.5, z + dz], 0.05); W.coll.aabb(x - 1.85, x - 0.55, z + dz - 0.3, z + dz + 0.3, 0, 0.85);
  }
  tube([x - 0.9, 1.5, z - 1.9], [x - 0.9, 1.5, z + 0.9], 0.06); b.geo(M.sheets, plate('electric', 0.5, 0.7, 0.16), [x + 0.9, 1.6, z - 1.9]);
  // tank on four legs: bands, a low cone as its cover, ladder, feed pipe
  const tx = x + 8, s = 1.5; b.geo(M.steel, turned([[0.01, 2.5], [2.2, 2.5], [2.2, 2.55], [2.24, 2.57], [2.24, 2.65], [2.2, 2.67], [2.2, 4.4], [2.23, 4.42], [2.23, 4.5], [2.2, 4.52], [2.2, 6.4], [2.28, 6.42], [2.28, 6.5], [0.3, 7.05], [0.3, 7.15], [0.01, 7.15]], 24), [tx, 0, z]);
  for (const a of [-s, s]) for (const c of [-s, s]) { b.box(M.metal, 0.16, 2.5, 0.16, tx + a, 1.25, z + c); b.geo(M.concrete, softBox(0.5, 0.2, 0.5, 0.03, 1), [tx + a, 0.09, z + c]); W.coll.aabb(tx + a - 0.12, tx + a + 0.12, z + c - 0.12, z + c + 0.12, 0, 2.5); }
  for (const a of [-s, s]) { b.box(M.metal, 0.1, 0.16, 3.2, tx + a, 2.42, z); b.box(M.metal, 3.2, 0.16, 0.1, tx, 2.42, z + a); b.add(M.metal, stick([tx + a, 0.35, z - s], [tx + a, 2.3, z + s], 0.05)); b.add(M.metal, stick([tx + a, 0.35, z + s], [tx + a, 2.3, z - s], 0.05)); }
  for (const c of [-0.2, 0.2]) b.box(M.metal, 0.04, 4.2, 0.04, tx + c, 4.5, z + 2.36); for (let i = 0; i < 13; i++) b.box(M.metal, 0.4, 0.025, 0.025, tx, 2.6 + i * 0.32, z + 2.36);
  tube([tx - 0.6, 0.02, z], [tx - 0.6, 2.5, z], 0.06); W.coll.aabb(tx - 2.2, tx + 2.2, z - 2.2, z + 2.2, 2.3, 6.5);
}

// ---------------------------------------------------------------- stands
/** Chair of the assembly hall and the stands: a thin moulded shell on bent legs (sitter looks to −z, seat 0.46 m). */
export function defineHallChair(I, M) {
  const P = [[-0.25, 0.42], [-0.215, 0.462], [0.07, 0.447], [0.17, 0.48], [0.215, 0.58], [0.275, 0.98]], N = P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }), pos = [], nor = [], idx = [];      // outline [z, y] and its normals towards the sitter
  for (const s of [1, -1]) P.forEach(([z, y], i) => { const w = 0.24 - i * 0.006, k = pos.length / 3; for (const x of [-w, w]) { pos.push(x, y + N[i][1] * s * 0.004, z + N[i][0] * s * 0.004); nor.push(0, N[i][1] * s, N[i][0] * s); } if (i) idx.push(...(s > 0 ? [k - 2, k, k - 1, k - 1, k, k + 1] : [k - 2, k - 1, k, k - 1, k + 1, k])); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.setIndex(idx);
  I.define('hallChair', b => { b.add(M.seatRed, g); for (const x of [-0.2, 0.2]) for (const [A, B] of [[[x, 0, -0.2], [x, 0.45, -0.17]], [[x, 0, 0.2], [x, 0.46, 0.09]], [[x, 0.44, -0.2], [x, 0.44, 0.12]]]) b.add(M.metal, pipe(A, B, 0.018)); });
}
/** Open steel railing along the foot line A–B ([x, y, z] each), a post every `gap` metres. The collider is the caller's. */
export function standRail(W, A, B, gap = 2) {
  const at = (t, h) => A.map((v, i) => v + (B[i] - v) * t + (i === 1 ? h : 0)), n = Math.max(1, Math.round(Math.hypot(B[0] - A[0], B[2] - A[2]) / gap)), add = (P, Q, r) => W.b.add(W.M.steel, pipe(P, Q, r, 4));
  for (let i = 0; i <= n; i++) add(at(i / n, 0), at(i / n, 1.05), 0.03); for (const h of [0.38, 0.72, 1.07]) add(at(0, h), at(1, h), h > 1 ? 0.035 : 0.022);
}
/** Football stand, spectators look to −z: four concrete steps (0.45 × 0.9 m, 34 m long) from z0 backwards, plastic seats, an aisle with half steps in the
 *  middle, railings behind and on the flanks, a roof on five posts behind it. */
export function grandstand(W, cx, z0, label) {
  const M = W.M, b = W.b, H = 0.45, D = 0.9, X = 17, white = [], yellow = [], tint = [[], []], w = 0.215;
  for (let i = 0; i < 4; i++) {
    const h = H * (i + 1), z = z0 + i * D; b.box(M.concrete, X * 2, h, D, cx, h / 2, z + D / 2, { tile: 1.5 }); W.fl.poly(area(cx - X, cx + X, z, z + D), h); W.stepBlock(cx - X, cx + X, z, z + D, 0, h);
    white.push(flat(cx - X, cx + X, z - 0.002, z + 0.05, h + 0.003), [[[cx - X, h - 0.05, z - 0.003], [cx + X, h - 0.05, z - 0.003], [cx + X, h, z - 0.003], [cx - X, h, z - 0.003]], [0, 0, -1]]);
    b.box(M.concrete, 1.1, H / 2, 0.3, cx, h - H * 0.75, z - 0.15, { tile: 1.5 }); W.fl.poly(area(cx - 0.55, cx + 0.55, z - 0.3, z), h - H / 2); yellow.push(flat(cx - 0.55, cx + 0.55, z - 0.3, z - 0.24, h - H / 2 + 0.004), flat(cx - 0.55, cx + 0.55, z, z + 0.06, h + 0.006));
    for (let k = 0; k <= 40; k++) {
      const x = cx - 16 + k * 0.8; if (k === 20) continue; W.seatAt(x, h, z + 0.4, 0, 0.05, label);
      const p = (sx, y, dz) => [x + sx * w, h + y, z + dz], q = tint[i % 2];      // low bucket seat: pan, front, flanks, back on both sides
      q.push([[p(-1, 0.07, 0.19), p(1, 0.07, 0.19), p(1, 0.055, 0.58), p(-1, 0.055, 0.58)], [0, 1, 0]], [[p(-1, 0, 0.2), p(1, 0, 0.2), p(1, 0.07, 0.19), p(-1, 0.07, 0.19)], [0, 0, -1]], [[p(-1, 0.055, 0.58), p(1, 0.055, 0.58), p(0.9, 0.34, 0.66), p(-0.9, 0.34, 0.66)], [0, 0.27, -0.96]], [[p(-1, 0, 0.6), p(1, 0, 0.6), p(0.9, 0.34, 0.675), p(-0.9, 0.34, 0.675)], [0, -0.2, 0.98]]);
      for (const s of [-1, 1]) q.push([[p(s, 0, 0.2), p(s, 0, 0.6), p(s, 0.055, 0.58), p(s, 0.07, 0.19)], [s, 0, 0]]);
    }
  }
  b.add(M.white, quads(white)); b.add(M.yellow, quads([...yellow, ...tint[1]])); b.add(M.seatRed, quads(tint[0]));
  const back = z0 + 4 * D - 0.05, top = 4 * H, at = W.coll.autoTop; W.coll.autoTop = false; standRail(W, [cx - X + 0.05, top, back], [cx + X - 0.05, top, back], 2.1); W.coll.aabb(cx - X, cx + X, back - 0.04, back + 0.05, 0, top + 1.1);      // (the wide block that stood behind the stand let people fall into a gap)
  for (const s of [-1, 1]) { const x = cx + s * (X - 0.05); standRail(W, [x, 2 * H, z0 + 1.5 * D], [x, top, z0 + 3.5 * D], D); W.coll.aabb(x - 0.05, x + 0.05, z0 + D, back, 0, top + 1.05); }
  W.coll.autoTop = at;
  const h = leanRoof(W, { x0: cx - 18, x1: cx + 18, z: z0 + 1.9, half: 2.75, y: 5.6, tilt: -0.12, xs: [-16, -8, 0, 8, 16].map(o => cx + o), feet: [2.3], reach: [-2.55, 2.4], purlins: 5, t: 0.14, post: 0.18 });
  for (const o of [-16, -8, 0, 8, 16]) b.add(M.steel, stick([cx + o, h(2.3) - 1.75, z0 + 4.2], [cx + o, h(0.1) - 0.2, z0 + 2], 0.09));      // struts that carry the free end
}
