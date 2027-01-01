// All trees of the town and the countryside (nature.js makes the shapes): where garden trees grow, and how much of a tree is drawn. Within NEAR metres of
// the camera a tree is drawn leaf card by leaf card, up to MID with a third of the cards, beyond that it is three crossed pictures of itself (6 triangles).
// Every tree is chosen by its own distance; the near ones of all map cells share one instanced mesh per kind, the far ones of a cell are one mesh.
import { onLake } from './schoollake.js';
import * as THREE from 'three';
import { pointInPoly } from './kit.js';
import { hash } from './townkit.js';
import { treeGeometry, treeMaterial, crossedLight, STREET_KINDS, LOW_KINDS, DYE } from './nature.js';
import { smaller, pictureTexture, leafSheet } from './leaves.js';

const NEAR = 25, MID = 70, SLACK = 1.12;      // SLACK: a tree changes back only when it is so much farther, so that nothing flickers on the border
const LOW = 34;                               // bushes and the like: one version, up to here
const LONE = 6, LONER = 38;                  // up to so many trees of one kind, all farther than this: not worth a mesh of their own, they are drawn like the far ones
const FEW = 6, KIN = { vai: 'nhan', xoai: 'nhan', mit: 'nhan', muong: 'xacu', lim: 'xacu', keo: 'xacu', giay: 'xacu', phuong: 'xacu', banglang: 'sau', caynon: 'sau', bang: 'sau' };      // a few trees of one kind, beyond NEAR, borrow the shape of a kind like them, at their own height and width: every kind costs a draw call of its own, and one more for its shadow
const BOX = new Map(), box = (k) => { if (!BOX.has(k)) { const g = treeGeometry(k, false); g.computeBoundingBox(); const b = g.boundingBox; BOX.set(k, [(b.max.x - b.min.x + b.max.z - b.min.z) / 2, b.max.y]); } return BOX.get(k); };
const CAST = 46;                              // trees beyond this never reach the sun's shadow map (64 m wide, lighting.js)

// ------------------------------------------------------------------ pictures of far trees
/** The sheet of these pictures: so many side by side and one above the other (far.js reads it, too). */
export const COLS = 8, ROWS = 5; const TILE = 128, PIC = new Map(); let SHEET = null, FAR = null;
const S2L = Float32Array.from({ length: 256 }, (_, i) => { const c = i / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }), L2S = (v) => 255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.min(1, v) ** (1 / 2.4) - 0.055);
/** The tree as it looks from the side, without sun: painted from its own triangles, twice as large and then halved, so that the edge is soft. → { u, v, w (half width), h, y } */
function picture(kind) {
  if (PIC.has(kind)) return PIC.get(kind); if (PIC.size === COLS * ROWS) return PIC.values().next().value;      // (the sheet has room for 40 kinds)
  if (!SHEET) SHEET = new Uint8Array(TILE * COLS * TILE * ROWS * 4).map((_, i) => [70, 92, 48, 0][i & 3]);
  const n = PIC.size, col = n % COLS, row = Math.floor(n / COLS), g = treeGeometry(kind), P = g.attributes.position.array, U = g.attributes.uv.array, C = g.attributes.color.array, N = g.attributes.normal.array, I = g.index.array, T = leafSheet().mipmaps[2], W = TILE * 2, B = g.boundingBox, H = B.max.y - Math.min(0, B.min.y), R = Math.max(-B.min.x, B.max.x, -B.min.z, B.max.z), size = Math.max(R * 2, H) * 1.03, k = W / size;
  const Z = new Float32Array(W * W).fill(-1e9), D = new Float32Array(W * W * 4);
  for (let t = 0; t < I.length; t += 3) {
    const [a, b, c] = [I[t], I[t + 1], I[t + 2]], X = (i) => W / 2 + P[i * 3] * k, Y = (i) => (P[i * 3 + 1]) * k, ax = X(a), ay = Y(a), bx = X(b) - ax, by = Y(b) - ay, cx = X(c) - ax, cy = Y(c) - ay, det = bx * cy - cx * by; if (Math.abs(det) < 1e-6) continue;
    const x0 = Math.max(0, Math.floor(ax + Math.min(0, bx, cx))), x1 = Math.min(W - 1, Math.ceil(ax + Math.max(0, bx, cx))), y0 = Math.max(0, Math.floor(ay + Math.min(0, by, cy))), y1 = Math.min(W - 1, Math.ceil(ay + Math.max(0, by, cy)));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const dx = x + 0.5 - ax, dy = y + 0.5 - ay, u = (dx * cy - cx * dy) / det, v = (bx * dy - dx * by) / det; if (u < 0 || v < 0 || u + v > 1) continue; const w = 1 - u - v, z = P[a * 3 + 2] * w + P[b * 3 + 2] * u + P[c * 3 + 2] * v, o = y * W + x; if (z <= Z[o]) continue;
      const q = (Math.min(T.height - 1, Math.floor((U[a * 2 + 1] * w + U[b * 2 + 1] * u + U[c * 2 + 1] * v) * T.height)) * T.width + Math.min(T.width - 1, Math.floor((U[a * 2] * w + U[b * 2] * u + U[c * 2] * v) * T.width))) * 4; if (T.data[q + 3] < 107) continue;
      Z[o] = z; const up = 0.82 + 0.18 * (N[a * 3 + 1] * w + N[b * 3 + 1] * u + N[c * 3 + 1] * v); for (let j = 0; j < 3; j++) D[o * 4 + j] = S2L[T.data[q + j]] * (C[a * 3 + j] * w + C[b * 3 + j] * u + C[c * 3 + j] * v) * up; D[o * 4 + 3] = 1;
    }
  }
  const at = (x, y) => ((row * TILE + y) * TILE * COLS + col * TILE + x) * 4;
  for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) { const s = [0, 0, 0, 0]; for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const o = ((y * 2 + j) * W + x * 2 + i) * 4; for (let m = 0; m < 4; m++) s[m] += D[o + m]; } const o = at(x, y); if (s[3]) for (let m = 0; m < 3; m++) SHEET[o + m] = L2S(s[m] / s[3]); SHEET[o + 3] = s[3] * 63.75; }
  // the empty places take the colour of the nearest leaves
  for (let pass = 0; pass < 6; pass++) { const was = SHEET.slice(at(0, 0), at(TILE - 1, TILE - 1) + 4), A = (x, y) => (y * TILE * COLS + x) * 4; for (let y = 1; y < TILE - 1; y++) for (let x = 1; x < TILE - 1; x++) { const o = at(x, y); if (SHEET[o + 3] || was[A(x, y) + 3]) continue; let r = 0, gg = 0, b = 0, c = 0; for (const [i, j] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) { const q = A(x + i, y + j); if (was[q + 3] || (pass && (was[q] !== 70 || was[q + 1] !== 92))) { r += was[q]; gg += was[q + 1]; b += was[q + 2]; c++; } } if (c) { SHEET[o] = r / c; SHEET[o + 1] = gg / c; SHEET[o + 2] = b / c; } } }
  const p = { u: col / COLS, v: row / ROWS, w: size / 2, h: size }; PIC.set(kind, p); if (FAR) FAR.stale = true; return p;
}
/** The material of all far trees; its picture is made anew when kinds have been added. */
function farMaterial() {
  if (!FAR) { FAR = { m: new THREE.MeshStandardMaterial({ vertexColors: true, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.95, name: 'townTreeFar' }), stale: true }; FAR.m.onBeforeCompile = crossedLight; }
  if (FAR.stale) { const boxes = [...PIC.values()].map(p => [p.u, p.v, 1 / COLS, 1 / ROWS]), t = pictureTexture(smaller(SHEET, TILE * COLS, TILE * ROWS, boxes, 0.4), 'farTrees'); FAR.m.map?.dispose(); if (!FAR.m.map) FAR.m.needsUpdate = true; FAR.m.map = t; FAR.stale = false; }
  return FAR.m;
}
/** Three upright pictures of a tree, crossed; the normals bulge like a crown. T = { x, y, z, a (width), b (height), yaw, r, g, b } */
function crossed(list) {
  const n = list.length, p = new Float32Array(n * 36), nn = new Int8Array(n * 36), uv = new Float32Array(n * 24), c = new Uint8Array(n * 36), at = Uint32Array.from({ length: n * 18 }, (_, i) => Math.floor(i / 6) * 4 + [0, 1, 2, 0, 2, 3][i % 6]);
  list.forEach((t, i) => {
    const q = picture(t.kind); for (let s = 0; s < 3; s++) { const a = t.yaw + s * Math.PI / 3, ux = Math.cos(a), uz = -Math.sin(a), flip = (s + i) % 2 ? -1 : 1; [[-1, 0], [1, 0], [1, 1], [-1, 1]].forEach(([x, y], k) => { const v = (i * 12 + s * 4 + k), w = q.w * t.a * x; p.set([t.x + ux * w, t.y + q.h * t.b * y, t.z + uz * w], v * 3); const l = Math.hypot(0.75, 0.25 + y * 0.6); nn.set([ux * x * 0.75 / l * 127, (0.25 + y * 0.6) / l * 127, uz * x * 0.75 / l * 127], v * 3); uv.set([q.u + (x * flip * 0.5 + 0.5) / COLS, q.v + y / ROWS], v * 2); c.set([Math.min(255, t.r * 190), Math.min(255, t.g * 190), Math.min(255, t.bl * 190)], v * 3); }); }
  });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nn, 3, true)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.BufferAttribute(c, 3, true)); g.setIndex(new THREE.BufferAttribute(at, 1)); g.computeBoundingSphere(); return g;
}
/** For looking at one kind alone. */
export function farOne(kind) { const g = crossed([{ kind, x: 0, y: 0, z: 0, a: 1, b: 1, yaw: 0.7, r: 1, g: 1, bl: 1 }]), m = farMaterial(); m.color.setScalar(255 / 190); g.userData.cast = 0; return new THREE.Mesh(g, m); }

// ------------------------------------------------------------------ what is drawn
/** The trees near the camera, of all map cells together: one instanced mesh per kind and version, filled again whenever the camera has moved a few steps.
 *  The renderer calls update(camera) before each picture because isLOD is set. Until it has done so once, every tree is drawn in its plainer version. */
class Grove extends THREE.Object3D {
  constructor() { super(); this.name = 'trees'; this.isLOD = true; this.autoUpdate = true; this.lots = new Set(); this.pools = new Map(); this.eye = null; this.stale = false; }
  update(camera) {
    if (!camera.isPerspectiveCamera) return;      // the rain map (weather.js) looks down from 200 m: it needs the trees as they stand round the player
    const e = camera.matrixWorld.elements; for (const l of this.lots) if (!l.root.parent) { this.lots.delete(l); this.stale = true; }
    if (this.stale || !this.eye || (e[12] - this.eye[0]) ** 2 + (e[14] - this.eye[1]) ** 2 > 6) this.look(e[12], e[14]);
  }
  /** Choose the version of every tree for somebody standing at (x, z). */
  look(x, z) {
    const all = x === undefined; this.eye = all ? null : [x, z]; this.stale = false; for (const p of this.pools.values()) { p.first.length = p.rest.length = 0; }
    for (const l of this.lots) {
      if (!all && Math.hypot(x - l.cx, z - l.cz) - l.r > MID * SLACK) { if (l.near) { l.L.fill(2); l.near = false; this.far(l); } continue; }
      let other = !l.near; l.near = true;
      for (let i = 0; i < l.n; i++) {
        const was = l.L[i], d = all ? 60 : Math.hypot(x - l.M[i * 16 + 12], z - l.M[i * 16 + 14]), v = LOW_KINDS.has(l.kind[i]) ? d < LOW * (was === 0 ? SLACK : 1) || all ? 0 : 2 : d < NEAR * (was === 0 ? SLACK : 1) ? 0 : d < MID * (was < 2 ? SLACK : 1) ? 1 : 2; if ((was === 2) !== (v === 2)) other = true; l.L[i] = v;
        if (v < 2) { const kd = v && l.kind[i] === 'co2' ? 'co' : l.kind[i], key = kd + v; let p = this.pools.get(key); if (!p) this.pools.set(key, p = { kind: kd, v, first: [], rest: [], mesh: null }); (d < CAST ? p.first : p.rest).push(l, i, d); }
      }
      if (other) this.far(l);
    }
    if (!all) { const redo = new Set(); for (const p of this.pools.values()) if (p.v && p.first.length + p.rest.length <= LONE * 3) { let near = 1e9; for (const L of [p.first, p.rest]) for (let i = 2; i < L.length; i += 3) near = Math.min(near, L[i]); if (near > LONER) { for (const L of [p.first, p.rest]) { for (let i = 0; i < L.length; i += 3) { L[i].L[L[i + 1]] = 2; redo.add(L[i]); } L.length = 0; } } } for (const l of redo) this.far(l);
      for (const p of [...this.pools.values()]) { const k = KIN[p.kind]; if (!k || !p.v || !(p.first.length + p.rest.length) || p.first.length + p.rest.length > FEW * 3) continue; let q = this.pools.get(k + 1); if (!q) this.pools.set(k + 1, q = { kind: k, v: 1, first: [], rest: [], mesh: null }); q.first.push(...p.first); q.rest.push(...p.rest); p.first.length = p.rest.length = 0; } }
    for (const p of this.pools.values()) { for (const k of ['first', 'rest']) if (p[k].length > 3 && !all) { const L = p[k], o = []; for (let i = 0; i < L.length; i += 3) o.push([L[i], L[i + 1], L[i + 2]]); o.sort((a, b) => a[2] - b[2]); L.length = 0; for (const e of o) L.push(...e); } this.fill(p); }      // the nearest first: they hide the others
  }
  fill(p) {
    const n = (p.first.length + p.rest.length) / 3; let m = p.mesh; if (!n) { if (m) m.visible = false; return; }
    if (!m || m.instanceMatrix.count < n) {
      if (m) { m.removeFromParent(); m.dispose(); } const cap = Math.ceil(n * 1.4 + 6), g = treeGeometry(p.kind, p.v === 0); m = p.mesh = new THREE.InstancedMesh(g, treeMaterial(), cap); m.name = 'tree-' + p.kind + (p.v ? '-plain' : ''); m.userData.sharedGeo = true; m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.instanceColor.setUsage(THREE.DynamicDrawUsage); m.receiveShadow = true; m.castShadow = !LOW_KINDS.has(p.kind); m.matrixAutoUpdate = false;
      let count = 0; m.onBeforeShadow = () => { count = m.count; m.count = m.userData.cast; g.setDrawRange(0, g.userData.cast); }; m.onAfterShadow = () => { m.count = count; g.setDrawRange(0, Infinity); };      // the shadow is thrown by part of the leaves, and only by trees it can come from
      this.add(m);
    }
    let k = 0; const M = m.instanceMatrix.array, C = m.instanceColor.array; for (const L of [p.first, p.rest]) for (let j = 0; j < L.length; j += 3, k++) { const l = L[j], i = L[j + 1]; for (let q = 0; q < 16; q++) M[k * 16 + q] = l.M[i * 16 + q]; if (l.kind[i] !== p.kind && KIN[l.kind[i]] === p.kind) { const A = box(l.kind[i]), B = box(p.kind), w = A[0] / B[0], h = A[1] / B[1]; for (const q of [0, 1, 2, 8, 9, 10]) M[k * 16 + q] *= w; for (const q of [4, 5, 6]) M[k * 16 + q] *= h; } for (let q = 0; q < 3; q++) C[k * 3 + q] = l.C[i * 3 + q]; }
    m.count = n; m.userData.cast = p.first.length / 3; m.castShadow = !!m.userData.cast && !LOW_KINDS.has(p.kind); m.visible = true; { const g = m.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); let x = 0, y = 0, z = 0, r = 0; for (let i = 0; i < n; i++) { x += M[i * 16 + 12]; y += M[i * 16 + 13]; z += M[i * 16 + 14]; } x /= n; y /= n; z /= n; const R = g.boundingSphere.radius + g.boundingSphere.center.length(); for (let i = 0; i < n; i++) r = Math.max(r, Math.hypot(M[i * 16 + 12] - x, M[i * 16 + 13] - y, M[i * 16 + 14] - z) + R * Math.max(Math.hypot(M[i * 16], M[i * 16 + 1], M[i * 16 + 2]), Math.hypot(M[i * 16 + 4], M[i * 16 + 5], M[i * 16 + 6]))); (m.boundingSphere ||= new THREE.Sphere()).center.set(x, y, z); m.boundingSphere.radius = r; }      // kinds that stand behind the camera are left out
    for (const a of [m.instanceMatrix, m.instanceColor]) { a.clearUpdateRanges(); a.addUpdateRange(0, n * a.itemSize); a.needsUpdate = true; }
  }
  /** The far mesh of a cell leaves out the trees that are drawn better. */
  far(l) { const I = l.far.geometry.index, a = I.array; let k = 0; for (let i = 0; i < l.n; i++) if (l.L[i] === 2) for (let s = 0; s < 3; s++) { const b = i * 12 + s * 4; a[k++] = b; a[k++] = b + 1; a[k++] = b + 2; a[k++] = b; a[k++] = b + 2; a[k++] = b + 3; } l.far.geometry.setDrawRange(0, k); l.far.visible = k > 0; I.needsUpdate = true; }
}
/** For whoever sets a player down somewhere before the next picture is drawn. */
export const lookTrees = (world, x, z) => world.grove?.look(x, z);

/** The kinds of tree nobody has met yet get their shapes and their picture one by one: together they would take a noticeable moment. */
export function* readyTrees(ctx) { for (const k of new Set(ctx.trees.map(kindOf))) if (!PIC.has(k)) { treeGeometry(k); treeGeometry(k, false); picture(k); yield; } }
/** Which kind a tree is; without a word about it: along one stretch of street stand trees of one kind. */
const kindOf = (t) => { const x = Math.floor(t[0] / 70), z = Math.floor(t[1] / 70); return DYE[t[4]]?.[0] || t[4] || (t[3] === 2 ? 'lim' : hash(x, z, 9) < 0.16 ? 'muong' : STREET_KINDS[Math.floor(hash(x, z, 8) * STREET_KINDS.length)]); };
/** Take over all trees that the parts of a map cell have asked for: ctx.trees = [x, z, size, 1 | 2 (dark), kind, height of the foot (then nobody can bump into it)]. */
export function growTrees(ctx) {
  const wet = ctx.town.water, lake = !!ctx.town.cfg.rect, T = ctx.trees.filter(t => !wet.some(r => pointInPoly(t[0], t[1], r)) && !(lake && onLake(t[0], t[1])) && !(lake && !t[5] && ctx.town.onWay(t[0], t[1])) && (t[5] || !ctx.town.insideHouse?.(t[0], t[1]))), n = T.length; ctx.planted = T; ctx.trees = []; if (!n) return;      // no tree stands in the water, nor on the bridge above it, nor on a carriageway
  const root = ctx.root, W = ctx.world, M = new Float32Array(n * 16), C = new Float32Array(n * 3), kind = [], mx = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), s = new THREE.Vector3(), list = []; let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  T.forEach((t, i) => {
    const [x, z] = t, k = kindOf(t);
    const a = t[2] * (0.94 + hash(x, z, 6) * 0.12), b = a * (0.95 + hash(z, x) * 0.16), yaw = hash(x, z) * 6.28, g = 0.82 + hash(x, z, 7) * 0.3, col = [g * (0.92 + hash(z, 3) * 0.18), g, g * 0.94]; if (DYE[t[4]]) DYE[t[4]][1].forEach((v, j) => { col[j] *= v; });
    mx.compose(v.set(x, t[5] || 0, z), q.setFromEuler(e.set(0, yaw, 0)), s.set(a, b, a)).premultiply(root.matrix); M.set(mx.elements, i * 16); C.set(col, i * 3); kind.push(k); list.push({ kind: k, x, y: t[5] || 0, z, a, b, yaw, r: col[0], g: col[1], bl: col[2] }); const X = mx.elements[12], Z = mx.elements[14]; x0 = Math.min(x0, X); x1 = Math.max(x1, X); z0 = Math.min(z0, Z); z1 = Math.max(z1, Z);
    if (!t[5]) ctx.coll.post(x, z, 0.3, 3);
  });
  const far = new THREE.Mesh(crossed(list), farMaterial()); far.name = 'trees-far'; far.castShadow = far.receiveShadow = false; root.add(far); let G = W.grove; if (!G) { G = W.grove = new Grove(); W.root.add(G); }
  G.lots.add({ root, n, M, C, kind, far, L: new Uint8Array(n).fill(2), near: false, cx: (x0 + x1) / 2, cz: (z0 + z1) / 2, r: Math.hypot(x1 - x0, z1 - z0) / 2 }); if (G.eye) G.stale = true; else G.look();
}

// ------------------------------------------------------------------ where they stand
const WOOD = ['sau', 'xacu', 'lim', 'muong', 'nhan', 'vai', 'lim', 'xacu'], pick = (k, list) => list[Math.floor(k * list.length)];
/** Trees that were read off a picture from above come with the radius of their crown: which kind that may be, and at which size it has this crown. */
const CROWN = new Map(), crown = (k) => { if (!CROWN.has(k)) { const g = treeGeometry(k); g.computeBoundingBox(); const b = g.boundingBox; CROWN.set(k, (b.max.x - b.min.x + b.max.z - b.min.z) / 4); } return CROWN.get(k); };
export function crownTree(x, z, r, kind) { const k = kind || pick(hash(x, z, 84), r < 1.5 ? ['cau', 'dudu', 'chuoi'] : r < 2.8 ? ['nhan', 'vai', 'nhan'] : ['sau', 'xacu', 'lim', 'nhan', 'muong', 'xacu']); return [x, z, Math.max(0.45, Math.min(1.75, r * 1.08 / crown(k))), 1, k]; }
/** What grows in a garden: bananas, fruit trees, areca palms, papayas. */
export const gardenKind = (x, z) => pick(hash(x, z, 85), ['chuoi', 'chuoi', 'nhan', 'vai', 'cau', 'dudu', 'chuoi']);
/** The kind of a tree in a wood or a green: mixed, with whole stands of bamboo and fruit trees here and there. */
export const woodKind = (x, z) => { const k = hash(Math.floor(x / 48), Math.floor(z / 48), 81); return k < 0.12 ? 'tre' : k < 0.3 ? pick(hash(x, z, 82), ['nhan', 'vai']) : pick(hash(x, z, 83), WOOD); };
/** Fruit trees, areca palms, papayas and bananas behind and beside the houses. No map shows single garden trees: this is only the usual mix, where there is room for it. */
export function gardens(town, ctx, blocked) {
  const taken = [], limit = town.houses.length > 160 ? 40 : 90, share = town.houses.length > 160 ? 0.16 : 0.42;
  const room = (x, z, r) => { if (town.insideHouse(x, z) || !town.inB(x, z) || blocked(x, z) || town.onRoad(x, z, 1.5, true)) return false; for (let i = 0; i < 8; i++) if (town.insideHouse(x + Math.cos(i * 0.785) * r, z + Math.sin(i * 0.785) * r)) return false; return !taken.some(t => Math.hypot(t[0] - x, t[1] - z) < t[2] + r); };
  const set = (x, z, r, size, kind) => { if (!room(x, z, r)) return false; taken.push([x, z, r]); ctx.trees.push([x, z, size, 1, kind]); return true; };
  for (const h of town.houses) {
    if (taken.length >= limit) break; if (h.vil || h.a) continue; const [a0, b0] = h.r[0], k = hash(a0, b0, 71); if (k > share) continue;
    const back = h.row ? [2] : [...h.f].map((c, i) => c === '1' ? i : -1).filter(i => i >= 0); if (!back.length) continue; const i = back[Math.floor(hash(b0, a0, 72) * back.length)], p = h.r[i], q = h.r[(i + 1) % h.r.length], dx = q[0] - p[0], dz = q[1] - p[1], L = Math.hypot(dx, dz); if (L < 2.5) continue;
    const kk = hash(a0, b0, 73), kind = kk < 0.27 ? 'nhan' : kk < 0.44 ? 'vai' : kk < 0.66 ? 'cau' : kk < 0.8 ? 'chuoi' : 'dudu', wide = kk < 0.44, off = wide ? 3.3 + hash(a0, 74) * 1.6 : 1.9 + hash(a0, 74) * 1.6, t = 0.2 + hash(b0, 75) * 0.6, x = p[0] + dx * t + dz / L * off, z = p[1] + dz * t - dx / L * off, size = (wide ? 0.72 : 0.82) + hash(a0, b0, 76) * 0.3;
    if (!set(x, z, wide ? 2.1 : 1.2, size, kind)) continue; if (kind === 'cau' || kind === 'dudu') for (let j = 1; j < 3; j++) set(x + dx / L * 1.9 * j + (hash(a0, j) - 0.5) * 0.7, z + dz / L * 1.9 * j + (hash(b0, j) - 0.5) * 0.7, 0.85, size * (0.8 + hash(a0, j, 77) * 0.3), hash(b0, j, 78) < 0.7 ? kind : 'chuoi');
  }
}
