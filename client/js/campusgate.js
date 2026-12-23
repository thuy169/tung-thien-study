// Fence, gates and guard booth of the school: pillars with joints and plinths, steel sliding leaves on wheels, the lowered kerb.
// Called from World.buildGround / buildService / buildFence. The main gate stands in "front" coordinates (roads.js: x towards the
// street, z along it, gate line at x = 76). Only materials that these zones use anyway, so everything still merges.
import * as THREE from 'three';
import { front, FRONT, ROAD_X, EAST_W, GATE_Z as GZ } from './roads.js';
import { softBox, ringMould } from './campuskit.js';

const V3 = THREE.Vector3, DROP = 7.2, FLARE = 1.3;      // half width of the lowered kerb at the main gate, length of its slopes
export const APRON = 0.046;                             // the brick apron lies level with street and yard

/** Many thin upright rods in one geometry: four-sided, without ends. rings: [[half thickness, y], …] from below, 0 = a point. */
export function rods(list, rings, turn = 0) {
  const pos = [], nor = [], uv = [], idx = [], q = Math.PI / 2, C = [0, 1, 2, 3].map(k => [Math.cos(turn + (k + 0.5) * q) * Math.SQRT2, Math.sin(turn + (k + 0.5) * q) * Math.SQRT2]), N = [0, 1, 2, 3].map(k => [Math.cos(turn + k * q), Math.sin(turn + k * q)]);
  for (const [x, z] of list) for (let i = 1; i < rings.length; i++) {
    const [r0, y0] = rings[i - 1], [r1, y1] = rings[i], l = Math.hypot(y1 - y0, r1 - r0), ny = (r0 - r1) / l, nr = (y1 - y0) / l;
    for (let k = 0; k < 4; k++) {
      const p = C[(k + 3) % 4], s = C[k], b = pos.length / 3;
      for (const [c, r, y] of [[p, r0, y0], [s, r0, y0], [s, r1, y1], [p, r1, y1]]) { pos.push(x + c[0] * r, y, z + c[1] * r); nor.push(N[k][0] * nr, ny, N[k][1] * nr); uv.push(c === p ? 0 : 1, y); }
      if (r0) idx.push(b, b + 2, b + 1); if (r1) idx.push(b, b + 3, b + 2);
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g;
}

/** Fence from P to Q (low wall with coping, bars between two rails, posts with caps); gaps: [from, to] along it stay open. */
export function fenceRun(W, P, Q, gaps) {
  const M = W.M, b = W.b, L = Math.hypot(Q[0] - P[0], Q[1] - P[1]), ry = Math.atan2(-(Q[1] - P[1]), Q[0] - P[0]), at = (t) => [P[0] + (Q[0] - P[0]) * t / L, P[1] + (Q[1] - P[1]) * t / L], pieces = []; let a = 0;
  for (const [g0, g1] of gaps.sort((p, q) => p[0] - q[0])) { if (g0 > a) pieces.push([a, g0]); a = g1; } if (a < L) pieces.push([a, L]);
  for (const [a0, a1] of pieces) {
    const A = at(a0), B = at(a1), bars = [];
    b.span(M.ext, A, B, 0, 0.56, 0.25, { tile: 3 }); b.span(M.concrete, A, B, 0.56, 0.62, 0.31, { tile: 2 });
    for (const y of [0.74, 1.88]) b.span(M.metal, A, B, y, y + 0.045, 0.045);
    for (let t = a0 + 0.1; t < a1; t += 0.2) bars.push(at(t)); if (bars.length) b.add(M.metal, rods(bars, [[0.0125, 0.6], [0.0125, 1.9]], -ry));
    for (let t = a0; t <= a1 + 0.01; t += 3) { const p = at(Math.min(t, a1)); b.geo(M.ext, ringMould(0.175, 0.175, [[0, 0], [0, 2.02], [0.045, 2.03], [0.045, 2.09], [-0.175, 2.17]], 3), [p[0], 0, p[1]], [0, ry, 0]); }
    W.coll.seg(A, B, 0.35, 0, 2.2);
  }
}

/** One leaf of a steel sliding gate, standing along z with its middle at the origin: box frame, sheet-metal foot with pressed fields,
 *  bars with spearheads, wheels. put(material, geometry) takes the parts. */
function slidingLeaf(M, L, put) {
  const S = M.steel, n = Math.max(2, Math.round(L / 1.45)), bay = (L - 0.07) / n, posts = [], bars = [], add = (mat, g, y, z = 0) => put(mat, g.translate(0, y, z));
  add(S, softBox(0.1, 0.12, L, 0.015), 0.21); for (const y of [0.76, 1.42, 1.66]) add(S, new THREE.BoxGeometry(0.045, 0.045, L), y); add(S, new THREE.BoxGeometry(0.014, 0.5, L), 0.5);
  for (let i = 0; i <= n; i++) posts.push([0, -L / 2 + 0.035 + i * bay]);
  for (let i = 0; i < n; i++) { const z = posts[i][1] + bay / 2, k = Math.round(bay / 0.145); add(S, softBox(0.036, 0.32, bay - 0.22, 0.014), 0.51, z); for (let j = 1; j < k; j++) bars.push([0, posts[i][1] + bay * j / k]); }
  put(S, rods(posts, [[0.035, 0.2], [0.035, 1.8], [0.05, 1.83], [0.05, 1.87], [0, 1.95]])); put(S, rods(bars, [[0.011, 0.76], [0.011, 1.79], [0.025, 1.84], [0, 1.95]]));
  for (const z of [-L / 2 + 0.55, 0, L / 2 - 0.55]) add(M.metal, new THREE.CylinderGeometry(0.075, 0.075, 0.035, 14).rotateZ(Math.PI / 2), 0.135, z);
}

/** Shaft of a gate pillar with horizontal joints, half size h, from y0 to y1. */
const shaft = (h, y0, y1, step) => { const p = [[0, y0]], n = Math.round((y1 - y0) / step); for (let i = 1; i < n; i++) { const y = y0 + (y1 - y0) * i / n; p.push([0, y - 0.014], [-0.016, y - 0.007], [-0.016, y + 0.007], [0, y + 0.014]); } p.push([0, y1]); return ringMould(h, h, p, 3); };
const plinth = (h, top) => ringMould(h, h, [[0.09, 0], [0.09, top - 0.06], [0.06, top], [-0.01, top + 0.02]], 1.6);

/** Main gate (1) as on the board: to the left (seen from the street) a wall with the name, white in a brick frame; steel sliding leaves; a slim brick pillar, the wicket
 *  for people on foot; to the right a flat canopy with a brick edge over the booth. gz = middle of the 14 m opening. */
export function mainGate(W, sign) {
  const M = W.M, b = W.b, gx = 76, ry = FRONT.ry, gz = GZ, at = (mat, g, x, y, z, turn = 0) => { const [a, c] = front(x, gz + z); b.geo(mat, g, [a, y, c], [0, ry + turn, 0]); }, solid = (x, z, hx, hz, h) => W.coll.add(...front(x, gz + z), hz, hx, FRONT.dx, FRONT.dz, 0, h);
  // the wall with the name: 9.4 m long, a brick frame round a white field
  { const z0 = 7.6, L = 9.4, zc = z0 + L / 2, H = 3.3; for (const [w, h, y, z] of [[0.75, H, H / 2, z0 + 0.375], [0.45, H - 0.45, (H - 0.45) / 2, z0 + L - 0.225], [L, 0.5, H - 0.25, zc], [L, 0.5, 0.25, zc]]) at(M.brickWall, new THREE.BoxGeometry(0.62, h, w), gx, y, z); at(M.concrete, softBox(0.8, 0.12, L + 0.2, 0.03, 2), gx, H + 0.06, zc);
    at(M.white, new THREE.BoxGeometry(0.42, H - 1, L - 1.2), gx, H / 2, zc + 0.15); solid(gx, zc, 0.31, L / 2, H);
    for (const [dx, turn] of [[1, Math.PI / 2], [-1, -Math.PI / 2]]) { const s = new THREE.Mesh(new THREE.PlaneGeometry(L - 1.3, (L - 1.3) / 3.6), sign), [x, z] = front(gx + dx * 0.216, gz + zc + 0.15); s.position.set(x, H / 2, z); s.rotation.y = turn + ry; s.receiveShadow = true; s.name = 'gateSign'; W.root.add(s); }
    for (let i = 0; i < 9; i++) { const [x, z] = front(gx + 0.75, gz + z0 + 0.8 + i * 1.0); W.leafCards.push({ p: [x, 0.3, z], r: [i, i * 2.1, i * 0.7], s: 0.75, hue: [i % 3 ? 0.29 : 0.96, 0.5, 0.33] }, { p: [x, 0.2, z + 0.4], r: [i * 1.3, i, i], s: 0.6, hue: [0.27, 0.5, 0.36] }); } }
  // pillar between the drive and the wicket
  for (const z of [-3.1, 7.35]) { at(M.brickWall, new THREE.BoxGeometry(0.5, 2.9, 0.5), gx, 1.45, z); at(M.concrete, softBox(0.64, 0.12, 0.64, 0.03, 1), gx, 2.96, z); solid(gx, z, 0.27, 0.27, 3); }
  // sliding leaves: two for the drive, pushed behind the wall with the name; one for the wicket, in front of the booth
  const x = gx - 0.62, LEAF = 5.0; for (const [z, l, dx] of [[8.0 + LEAF / 2, LEAF, 0], [13.2 + LEAF / 2 - 0.4, LEAF, 0], [-6.75 - 1.45, 2.9, 0]]) { slidingLeaf(M, l, (mat, g) => at(mat, g, x + dx, 0, z)); W.coll.seg(front(x, gz + z - l / 2), front(x, gz + z + l / 2), 0.14, 0, 1.95); }
  at(M.steel, new THREE.BoxGeometry(0.05, 0.035, 29), x, APRON + 0.002, 3.4);      // the rail they run on
  // canopy over wicket and booth
  const c0 = -13.6, c1 = -2.7, cz = (c0 + c1) / 2, cw = 7.4, cx = 73.8, cy = 3.62; at(M.white, new THREE.BoxGeometry(cw - 0.1, 0.22, c1 - c0 - 0.1), cx, cy - 0.08, cz); at(M.brickWall, new THREE.BoxGeometry(cw, 0.42, 0.16), cx, cy + 0.12, c0); at(M.brickWall, new THREE.BoxGeometry(cw, 0.42, 0.16), cx, cy + 0.12, c1); for (const s of [-1, 1]) at(M.brickWall, new THREE.BoxGeometry(0.16, 0.42, c1 - c0 + 0.16), cx + s * cw / 2, cy + 0.12, cz); at(M.concrete, softBox(cw + 0.3, 0.09, c1 - c0 + 0.34, 0.03, 2), cx, cy + 0.38, cz);
  for (const [px, pz] of [[77.1, -13.2], [70.5, -13.2], [70.5, -3.1]]) { at(M.brickWall, new THREE.BoxGeometry(0.42, cy - 0.18, 0.42), px, (cy - 0.18) / 2, pz); solid(px, pz, 0.22, 0.22, cy); }
  at(M.brickWall, new THREE.BoxGeometry(0.3, 1.05, 3.3), 77.05, 0.525, -11.4); at(M.concrete, softBox(0.42, 0.08, 3.4, 0.02, 1), 77.05, 1.09, -11.4); solid(77.05, -11.4, 0.16, 1.65, 1.1);
  for (const [lx, z] of [[75.6, -5], [72, -5], [75.9, -12]]) { at(M.steel, new THREE.CylinderGeometry(0.13, 0.13, 0.05, 16), lx, cy - 0.2, z); at(M.lamp, new THREE.CylinderGeometry(0.1, 0.1, 0.02, 16), lx, cy - 0.23, z); } W.lampSpots.push(new V3(front(75.6, gz - 5)[0], 3.3, front(75.6, gz - 5)[1]), new V3(front(76.6, gz + 8)[0], 3.3, front(76.6, gz + 8)[1]));
}

/** Sloping slab from the edge P–Q (height y0) up to the edge S–R (height y1); R is the corner beside Q. Also a floor to walk on. */
function wedge(W, mat, P, Q, R, S, y0, y1) {
  const T = [[P[0], y0, P[1]], [Q[0], y0, Q[1]], [R[0], y1, R[1]], [S[0], y1, S[1]]], pos = [], uv = [], up = (Q[1] - P[1]) * (R[0] - P[0]) - (Q[0] - P[0]) * (R[1] - P[1]) > 0, quad = (q, turn) => { for (const i of turn ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) { pos.push(...q[i]); uv.push(q[i][0] / 2, (q[i][2] + q[i][1]) / 2); } };
  quad(T, up); const foot = (p) => [p[0], 0, p[2]]; quad([T[2], T[1], foot(T[1]), foot(T[2])], up); quad([T[0], T[3], foot(T[3]), foot(T[0])], up);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); W.b.add(mat, g);
  const unit = (A, B) => { const l = Math.hypot(B[0] - A[0], B[1] - A[1]); return [(B[0] - A[0]) / l, (B[1] - A[1]) / l, l]; }, u = unit(P, Q), v = unit(P, S), f = { ox: P[0], oz: P[1], dx: u[0], dz: u[1], nx: v[0], nz: v[1], p(a, c) { return [this.ox + a * this.dx + c * this.nx, this.oz + a * this.dz + c * this.nz]; } };
  W.fl.ramp(f, 0, u[2], 0, v[2], y0, y1);
}
/** The kerb is lowered in front of both gates (the pavements are cut there, see World.buildGround): brick apron, slopes at the sides. */
export function gateApron(W) {
  const M = W.M, plate = (mat, p, floor = true) => { W.b.prism(mat, p, 0, APRON, { tile: 1.2, bottom: false }); if (floor) W.fl.poly(p, APRON); }, R = (x0, x1, z0, z1) => [front(x0, GZ + z0), front(x1, GZ + z0), front(x1, GZ + z1), front(x0, GZ + z1)];
  plate(M.brick, R(74.6, 77.12, -13.6, 17.2)); plate(M.brick, R(77.1, ROAD_X - EAST_W / 2, -DROP, DROP));
  for (const s of [-1, 1]) wedge(W, M.concrete, front(77.1, GZ + s * DROP), front(82.1, GZ + s * DROP), front(82.1, GZ + s * (DROP + FLARE)), front(77.1, GZ + s * (DROP + FLARE)), APRON, 0.18);
  const [a, c] = [CUT_C[0] + FLARE, CUT_C[1] - FLARE]; plate(M.brick, [[a, -70.2], [c, -70.2], [c, -66.6], [a, -66.6]]); plate(M.concrete, [[a - 0.6, -82.3], [c + 0.6, -82.3], [c, -70.2], [a, -70.2]]); plate(M.concrete, [[a, -66.6], [c, -66.6], [c, -36], [a - 1, -36]], false);      // the drive of gate C, out to the lane
}
/** Where the pavements are cut: at the main gate as z in the world [from, to], at gate C as x. */
export const kerbCut = () => [front(78.6, GZ - DROP - FLARE)[1], front(78.6, GZ + DROP + FLARE)[1]], CUT_C = [47 - 4.05 - FLARE, 47 + 4.05 + FLARE];

/** North gate (C): the same family, smaller; its two leaves stand open in front of the fence. */
export function northGate(W, x0, z0) {
  const M = W.M, b = W.b, h = 0.4;
  for (const s of [-1, 1]) {
    const x = x0 + s * 4.5; b.geo(M.stone, plinth(h, 0.5), [x, 0, z0]); b.geo(M.ext, shaft(h, 0.48, 3.15, 0.53), [x, 0, z0]); b.geo(M.white, softBox(0.9, 0.7, 0.9, 0.03, 3), [x, 3.5, z0]); W.coll.aabb(x - 0.46, x + 0.46, z0 - 0.46, z0 + 0.46, 0, 3.6);
    slidingLeaf(M, 4.2, (mat, g) => b.geo(mat, g, [x0 + s * 7.15, 0, z0 - 0.45], [0, Math.PI / 2, 0])); W.coll.seg([x0 + s * 5.0, z0 - 0.45], [x0 + s * 9.3, z0 - 0.45], 0.14, 0, 1.95);
  }
  b.geo(M.white, softBox(8.2, 0.7, 0.7, 0.025, 3), [x0, 3.5, z0]); b.geo(M.orange, softBox(10.3, 0.12, 0.98, 0.04, 2), [x0, 3.91, z0]);
  b.box(M.steel, 18.6, 0.03, 0.05, x0, 0.05, z0 - 0.45);
  W.addLabel('Cổng phụ', 'Trường THPT Tùng Thiện', x0, 3.5, z0 - 0.36, Math.PI, 1.9, 0.6);
}

/** Guard booth beside the main gate (1): stone foot, flat roof with an orange edge, a sill board over the windows, desk and lamp inside. */
export function guardHouse(W, fx, fz) {
  const M = W.M, b = W.b, ry = FRONT.ry, G = (dx, dz) => front(fx + dx, fz + dz), at = (mat, g, dx, y, dz, turn = 0) => { const [x, z] = G(dx, dz); b.geo(mat, g, [x, y, z], [0, ry + turn, 0]); };
  W.wall(M.ext, G(-2, -1.5), G(2, -1.5), 0, 3, [{ a0: 1, a1: 3, y0: 1, y1: 2.3 }]);
  W.wall(M.ext, G(2, -1.5), G(2, 1.5), 0, 3, [{ a0: 0.6, a1: 2.4, y0: 1, y1: 2.3 }]);
  W.wall(M.ext, G(2, 1.5), G(-2, 1.5), 0, 3, [{ a0: 0.8, a1: 1.8, y0: 0, y1: 2.2 }, { a0: 2.3, a1: 3.6, y0: 1, y1: 2.3 }]);
  W.wall(M.ext, G(-2, 1.5), G(-2, -1.5), 0, 3, []);
  for (const [P, Q] of [[[-2.02, -1.5], [2.02, -1.5]], [[2, -1.5], [2, 1.5]], [[2.02, 1.5], [1.2, 1.5]], [[0.2, 1.5], [-2.02, 1.5]], [[-2, 1.5], [-2, -1.5]]]) b.span(M.stone, G(...P), G(...Q), 0, 0.42, 0.26, { tile: 1.6 });
  for (const [P, Q] of [[[-1.05, -1.5], [1.05, -1.5]], [[2, -0.95], [2, 0.95]], [[-0.25, 1.5], [-1.65, 1.5]]]) b.span(M.concrete, G(...P), G(...Q), 0.95, 1.0, 0.34, { tile: 1 });      // window sills
  at(M.white, softBox(5.1, 0.16, 4.1, 0.03, 3), 0, 3.08, 0); at(M.orange, softBox(5.2, 0.14, 4.2, 0.04, 2), 0, 3.22, 0); at(M.roof, new THREE.BoxGeometry(4.9, 0.02, 3.9), 0, 3.3, 0);
  at(M.white, softBox(4.2, 0.07, 0.75, 0.02, 2), 0, 2.45, 1.95); at(M.white, softBox(0.7, 0.07, 3.0, 0.02, 2), 2.4, 2.45, 0);      // canopies over door and window
  b.box(M.floor, 3.8, 0.05, 2.8, ...[G(0, 0)].flatMap(([x, z]) => [x, 0.025, z]), { ry, tile: 0.8 }); at(M.concrete, softBox(1.3, 0.05, 0.6, 0.015, 1), 0.7, 0.03, 1.9);
  at(M.white, softBox(0.05, 2.1, 0.96, 0.012, 2), 0.24, 1.1, 0.93); at(M.steel, new THREE.BoxGeometry(0.1, 0.03, 0.12), 0.28, 1.05, 0.55);      // the door stands open
  at(M.woodDark, softBox(0.52, 0.035, 1.7, 0.012, 1), 1.62, 0.76, 0); for (const z of [-0.8, 0.8]) at(M.woodDark, new THREE.BoxGeometry(0.46, 0.74, 0.03), 1.64, 0.4, z); at(M.white, new THREE.BoxGeometry(0.21, 0.015, 0.3), 1.62, 0.785, 0.35);
  W.coll.add(...G(1.65, 0), 0.24, 0.85, FRONT.dz, -FRONT.dx, 0, 0.78);
  at(M.white, new THREE.BoxGeometry(1.25, 0.04, 0.16), 0, 2.97, 0); at(M.tube, new THREE.BoxGeometry(1.2, 0.05, 0.05), 0, 2.93, 0); W.interiorLightSpots.push(new V3(G(0, 0)[0], 2.6, G(0, 0)[1]));
  { const [x, z] = G(1.02, 0); W.inst.place('chair', x, 0.05, z, -Math.PI / 2 + ry); W.seatAt(x, 0.05, z, -Math.PI / 2 + ry, 0.46); }
  { const [x, z] = G(0.7, 1.62); W.addLabel('Bảo vệ', 'Cổng chính', x, 2.72, z, ry); }
}
