// The trees of the campus: real kinds from nature.js, brick planters round the assembly yard and two short rows of royal palms
// between the main gate and the round hall. World.tree() only hands the places over; which kind stands where is decided here,
// unless the caller names one. Per kind there are two InstancedMeshes: the full tree near the player, a thinned one farther away.
import * as THREE from 'three';
import { treeGeometry, treeMaterial } from './nature.js';
import { hash } from './townkit.js';
import { ringMould } from './campuskit.js';

const KINDS = ['xacu', 'sau', 'bang', 'phuong', 'banglang', 'cauvua'];
const NEAR = { cauvua: 20 }, FAR = 36, STEP = 5;      // full trees up to so many metres, back to thin ones 6 m farther out, looked at again after a walk of 5 m
const START = [40, 6];                     // where new players stand (server.js)

/** xà cừ and sấu along the fence, the inner roads and the pitch, bằng lăng beside the class blocks, a mixture in the gardens. */
export function kindAt(x, z, old = 'green') {
  const h = hash(Math.round(x * 10), Math.round(z * 10), 17);
  if (x > -80 && x < 76 && z < -60) return Math.round(x / 10) % 2 ? 'sau' : 'xacu';      // north fence and gate C
  if (x > -80 && x < 0 && z > 62 && z < 68) return 'xacu';                               // road along the pitch
  if (x < -70 && x > -73 && z > 68) return 'sau';                                        // west side of the pitch
  if (x > 60 && z < -18 && z > -46) return h < 0.75 ? 'banglang' : 'phuong';             // head of the northern class block
  if (z > 44 && z < 52 && x > -5 && x < 68) return 'banglang';                           // behind the southern class block
  return old === 'autumn' ? (h < 0.6 ? 'bang' : 'banglang') : ['phuong', 'sau', 'xacu', 'sau', 'bang'][Math.floor(h * 5)];
}

/** The same tree for far away, made from the full one whatever it looks like: about 18 of its leaf cards, larger; its biggest cores, simpler; the trunk. A palm
 *  has no cores: it keeps its ribs (half as thick) and every seventh leaflet. */
function thin(full, palm) {
  const g = full.index ? full.toNonIndexed() : full, A = ['position', 'normal', 'uv', 'color'].map(k => g.attributes[k]), P = A[0], runs = [], out = [[], [], [], []];
  const key = (i) => P.getX(i).toFixed(3) + ',' + P.getY(i).toFixed(3) + ',' + P.getZ(i).toFixed(3); let run = null;
  for (let t = 0; t + 2 < P.count; t += 3) { const k = [key(t), key(t + 1), key(t + 2)]; if (!run || !k.some(q => run.keys.has(q))) runs.push(run = { keys: new Set(), at: [] }); for (const q of k) run.keys.add(q); run.at.push(t); }      // pieces = triangles that hang together
  const cards = runs.filter(r => r.at.length <= 2), step = palm ? 7 : Math.max(1, Math.round(cards.length / 18)), grow = Math.min(2.1, Math.sqrt(step) * 0.95), v = new THREE.Vector3(), c = new THREE.Vector3(), box = new THREE.Box3();
  const push = (i, q) => { out[0].push(q.x, q.y, q.z); for (let k = 1; k < 4; k++) for (let j = 0; j < A[k].itemSize; j++) out[k].push(A[k].getComponent(i, j)); };
  cards.forEach((r, n) => { if (n % step) return; const ids = r.at.flatMap(t => [t, t + 1, t + 2]); c.set(0, 0, 0); for (const i of ids) c.add(v.fromBufferAttribute(P, i)); c.divideScalar(ids.length); for (const i of ids) push(i, v.fromBufferAttribute(P, i).sub(c).multiplyScalar(grow).add(c)); });
  const size = new Map(runs.map(r => { box.makeEmpty(); for (const t of r.at) for (let i = t; i < t + 3; i++) box.expandByPoint(v.fromBufferAttribute(P, i)); const s = box.getSize(new THREE.Vector3()); return [r, s.x * s.y * s.z]; })), least = [...size.values()].sort((a, b) => b - a)[5] ?? 0;
  for (const r of runs) {
    if (r.at.length <= 2) continue; const ids = r.at.flatMap(t => [t, t + 1, t + 2]); box.makeEmpty(); for (const i of ids) box.expandByPoint(v.fromBufferAttribute(P, i)); const s = box.getSize(new THREE.Vector3()), m = box.getCenter(new THREE.Vector3());
    if (palm || Math.min(s.x, s.z) < 0.9) { if (palm || box.min.y < 0.3) ids.forEach((i, n) => { if (!palm || Math.max(s.x, s.z) < 1 || n % 6 < 3) push(i, v.fromBufferAttribute(P, i)); }); continue; }      // a limb: only the trunk is still seen
    if (size.get(r) < least) continue; let lo = ids[0], hi = ids[0]; for (const i of ids) { if (P.getY(i) < P.getY(lo)) lo = i; if (P.getY(i) > P.getY(hi)) hi = i; }
    const ico = new THREE.IcosahedronGeometry(1, 0), q = ico.attributes.position; for (let i = 0; i < q.count; i++) { const h = q.getY(i) * 0.5 + 0.5; out[0].push(m.x + q.getX(i) * s.x * 0.53, m.y + q.getY(i) * s.y * 0.53, m.z + q.getZ(i) * s.z * 0.53); out[1].push(q.getX(i), q.getY(i), q.getZ(i)); out[2].push(A[2].getX(lo), A[2].getY(lo)); for (let j = 0; j < 3; j++) out[3].push(A[3].getComponent(lo, j) * (1 - h) + A[3].getComponent(hi, j) * h); }
  }
  const o = new THREE.BufferGeometry(); ['position', 'normal', 'uv', 'color'].forEach((k, i) => o.setAttribute(k, new THREE.Float32BufferAttribute(out[i], i === 2 ? 2 : 3))); o.computeBoundingSphere(); return o;
}

export class CampusTrees {
  constructor() { this.list = new Map(KINDS.map(k => [k, []])); this.sets = []; this.at = null; }
  add(kind, x, y, z, s) { const warm = kind === 'autumn'; if (!this.list.has(kind)) kind = kindAt(x, z, kind); this.list.get(kind).push([x, y, z, s, warm]); }
  /** All trees go into one group (weather.js hides it while it measures what lies under the open sky). */
  build(group) {
    const q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), p = new THREE.Vector3(), v = new THREE.Vector3(), mat = treeMaterial();
    for (const [kind, list] of this.list) {
      if (!list.length) continue; const full = treeGeometry(kind);
      const all = list.map(([x, y, z, s, warm]) => {
        const a = s * (0.93 + hash(x, z, 6) * 0.14), g = 0.84 + hash(x, z, 7) * 0.26, m = new THREE.Matrix4().compose(p.set(x, y, z), q.setFromAxisAngle(up, hash(x, z) * 6.283), v.set(a, a * (kind === 'cauvua' ? 1 : 0.95 + hash(z, x) * 0.15), a));
        return { x, z, m, near: false, c: warm ? new THREE.Color(g * 1.32, g * 0.92, g * 0.8) : new THREE.Color(g * (0.94 + hash(z, 3) * 0.12), g, g * 0.94) };      // (warm = the leaves have begun to turn)
      });
      const mesh = (geo, name) => { const im = new THREE.InstancedMesh(geo, mat, all.length); im.name = 'tree-' + kind + name; im.castShadow = im.receiveShadow = true; im.setColorAt(0, all[0].c); group.add(im); return im; };
      this.sets.push({ all, reach: NEAR[kind] || FAR, near: mesh(full, ''), far: mesh(kind === 'cauvua' ? thin(full, true) : treeGeometry(kind, false), '-far') });
    }
    this.list.clear(); this.update(...START);
  }
  /** Called with the player's place: gives every tree its full or its thin shape. Cheap – nothing happens before he has walked a few metres. */
  update(x, z) {
    if (this.at && Math.hypot(x - this.at[0], z - this.at[1]) < STEP) return; const first = !this.at; this.at = [x, z];
    for (const s of this.sets) {
      let changed = first; for (const t of s.all) { const d = Math.hypot(t.x - x, t.z - z), n = d < s.reach + (t.near ? 6 : 0); if (n !== t.near) { t.near = n; changed = true; } } if (!changed) continue;
      for (const [im, want] of [[s.near, true], [s.far, false]]) { let k = 0; for (const t of s.all) if (t.near === want) { im.setMatrixAt(k, t.m); im.setColorAt(k++, t.c); } im.count = k; im.visible = k > 0; if (k) { im.computeBoundingSphere(); im.instanceMatrix.needsUpdate = im.instanceColor.needsUpdate = true; } }
    }
  }
}

/** Furniture prototypes: brick planter 3.2 × 3.2 m with a cement cap to sit on (0.5 m), and the small brick ring of the palms. */
export function definePlanters(I, M) {
  const make = (name, h, y, cap, soil) => I.define(name, b => { const [w, c] = planterRing(h, h, y, cap); b.geo(M.brickWall, w, [0, 0, 0]); b.geo(M.concrete, c, [0, 0, 0]); b.geo(M.soil, new THREE.PlaneGeometry(soil, soil), [0, y + 0.06, 0], [-Math.PI / 2, 0, 0]); });
  make('planter', 1.6, 0.4, 0.36, 2.5); make('palmRing', 0.62, 0.2, 0.17, 0.92);
}
/** Brick wall and cement cap round a bed with the half sizes hx, hz; the wall is y high, the cap 0.1 m more and `cap` wide. */
export const planterRing = (hx, hz, y, cap) => [ringMould(hx, hz, [[-0.03, 0], [-0.03, y]], 0.96), ringMould(hx, hz, [[-0.03, y - 0.005], [0, y], [0, y + 0.075], [-0.008, y + 0.09], [-0.03, y + 0.1], [-cap + 0.02, y + 0.1], [-cap, y + 0.085], [-cap, y + 0.02]], 0.9)];
/** Low plants in a planter: a clipped yellow-green edge, darker leaves inside, here and there a red-leaved one. They go to World.leafCards. */
export function plantBed(cards, x, z, y, hx, hz = hx, step = 0.36) {
  const put = (dx, dz, up, s, hue, i) => cards.push({ p: [x + dx, y + up, z + dz], r: [(hash(i, x) - 0.5) * 1.1, hash(i, z, 1) * 6.28, (hash(i, x, 2) - 0.5) * 1.1], s: s * (0.88 + hash(i, z, 3) * 0.3), hue });
  let i = 0; const round = 4 * (hx + hz), n = Math.max(4, Math.round(round / step));
  for (; i < n; i++) { let a = i / n * round; const w = 2 * hx, d = 2 * hz, q = a < w ? [a - hx, -hz] : a < w + d ? [hx, a - w - hz] : a < 2 * w + d ? [hx - (a - w - d), hz] : [-hx, hz - (a - 2 * w - d)]; put(q[0], q[1], 0.09, 0.36, [0.215, 0.55, 0.37], i); }
  for (let u = -hx + step * 0.9; u < hx - step * 0.4; u += step * 1.15) for (let w = -hz + step * 0.9; w < hz - step * 0.4; w += step * 1.15) { const h = hash(i, x, z); if (Math.hypot(u, w) < 0.26) continue; put(u + (h - 0.5) * 0.14, w + (hash(i, 5) - 0.5) * 0.14, 0.17 + h * 0.06, 0.5, h > 0.84 ? [0.96, 0.42, 0.27] : [0.29, 0.45, 0.3], i++); }
}
