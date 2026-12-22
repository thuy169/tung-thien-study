// Two-wheelers as a few light meshes: the bicycle under a rider, the motorbike of the police officer and those of his colleagues at the kerb.
// makeBicycle (avatars.js) and makePoliceBike (traffic.js) build the models in full detail; here they are sewn together (oneMesh in
// bodylod.js), in small steps while the menu is shown.
import * as THREE from 'three';
import { made, wantPart } from './body.js';
import { DIST, EMPTY, bodyMaterial, castLighter, lighterOf, oneMesh, reach, within } from './bodylod.js';

const PAINT = bodyMaterial(), COPIES = bodyMaterial();      // (instances have a material of their own: whenever one material goes from a single mesh to instances, three.js looks for its shader again)
const soon = (job) => { const p = made(job); wantPart(p); return p; }, light = (g) => (g.userData.light ||= lighterOf(g));
/** A mesh whose lighter version throws the shadow. */
function solid(g) { const m = castLighter(new THREE.Mesh(g, PAINT)); m.castShadow = m.receiveShadow = true; return m; }

// ------------------------------------------------------------------ bicycle
const PINK = 0xff00ff, isPink = (a, i) => a[i] === 65535 && !a[i + 1] && a[i + 2] === 65535;
/** make: makeBicycle. Returns the same for riders: color => { g, wheels, crank }. One mesh for all that stands still on it, one for everything that turns; one light mesh from 22 m on. */
export function lightBicycle(make) {
  const shape = soon(function* () {      // (the shape is made once with a pink frame)
    const d = make(PINK), turns = [...d.wheels, d.crank], body = yield* oneMesh({ root: d.g, skip: (o) => turns.includes(o) }, { root: d.g, eps: (o) => (o.geometry.parameters?.radius < 0.004 ? 0.0025 : 0.006) });      // (the wires of the basket are thinner than that)
    return { body, wheel: yield* oneMesh({ root: d.wheels[0] }), crank: yield* oneMesh({ root: d.crank }), at: turns.map(o => o.position) };
  }), frames = new Map();
  const framed = (hex) => {
    let g = frames.get(hex); if (g) return g; const s = shape().body, c = new THREE.Color(hex), to = [c.r, c.g, c.b].map(v => Math.round(v * 65535)), a = s.attributes.color.array.slice(); for (let i = 0; i < a.length; i += 4) if (isPink(a, i)) a.set(to, i);
    g = new THREE.BufferGeometry(); for (const k in s.attributes) g.setAttribute(k, k === 'color' ? new THREE.BufferAttribute(a, 4, true) : s.attributes[k]); g.setIndex(s.index); g.boundingSphere = s.boundingSphere; g.setDrawRange(...s.userData.draw); g.userData = { ...s.userData }; frames.set(hex, g); return g;
  };
  return (color) => {
    const { wheel, crank, at } = shape(), body = framed(new THREE.Color(color).getHex()), g = new THREE.LOD(), near = new THREE.Group(), far = new THREE.Mesh(light(body), PAINT);
    const part = (q, i) => { const o = new THREE.Mesh(q, PAINT); o.position.copy(at[i]); o.receiveShadow = true; near.add(o); return o; };
    near.add(solid(body)); far.visible = false; g.addLevel(near, 0); g.addLevel(far, reach(22), 0.1); g.addLevel(new THREE.Object3D(), reach(DIST.far * 1.65), 0.09);      // (goes out of sight, and comes back, together with its rider: Figure.update)
    [22, DIST.far * 1.65].forEach((r, i) => Object.defineProperty(g.levels[i + 1], 'distance', { get: () => reach(r) }));      // (the quality setting may change while somebody rides)
    return { g, wheels: [part(wheel, 0), part(wheel, 1)], crank: part(crank, 2) };
  };
}

// ------------------------------------------------------------------ police motorbikes
const NEAR = 32, FAR = 110, _o = new THREE.Object3D();
/** own: the officer's motorbike { g, wheels, r, rider, lamp }; around it the colleagues at the kerb: the nearest two in full, the others as copies of two light versions. */
export class PoliceBikes {
  /** make: makePoliceBike, n: how many stand at the kerb at most */
  constructor(scene, make, n) {
    const own = this.own = make(); scene.add(own.g); this.near = null; this.key = -1; this.p = own.g.position; this.close = true;
    if (own.g.isLOD) { this.whole = Array.from({ length: n }, () => { const { g } = make(); g.visible = false; scene.add(g); return g; }); return; }      // (a model that changes to light versions by itself needs no help)
    const model = made(function* () { return make(); }), man = (o) => o === model().rider, lamp = (o) => o.material === model().lamp, turns = (o) => model().wheels.includes(o);      // (only to copy from: parts of the officer's own one are hidden at times)
    const sewn = (near, far) => soon(() => oneMesh({ root: model().g, skip: near, eps: 0.0025 }, { root: model().g, skip: far, eps: 0.011 }));
    this.parked = sewn((o) => man(o) || lamp(o), man); this.ridden = sewn((o) => turns(o) || lamp(o), lamp); this.post = sewn(); this.dot = soon(() => oneMesh({ root: model().g, eps: 0.03 }));
    this.body = solid(EMPTY); own.g.add(this.body); const plate = own.g.children.find(o => o.material?.map);
    this.full = [0, 1].map(() => { const m = solid(EMPTY); if (plate) m.add(plate.clone()); m.visible = false; scene.add(m); return m; });
    this.crowd = [0, 1].map(() => { const m = new THREE.InstancedMesh(EMPTY, COPIES, n); m.count = 0; m.visible = false; scene.add(m); return m; });
  }
  /** What is drawn of the officer's own one: the sewn mesh in place of the model's parts; what turns or flashes stays by itself. */
  dress(riding) {
    const get = riding ? this.ridden : this.parked; if (!get?.ready) return; const { g, wheels, lamp } = this.own, near = this.close = within(Math.hypot(g.position.x - this.p.x, g.position.z - this.p.z), NEAR, this.close);
    this.body.geometry = near ? get() : light(get()); for (const o of g.children) if (o !== this.body) o.visible = o.material === lamp ? near || riding : near && (!!o.material?.map || (riding && wheels.includes(o)));
  }
  /** near: the officers at the kerb, [[x, z, yaw], …], the nearest first (a new list when they change); p: the player */
  stand(near, p) {
    const fresh = near !== this.near; this.near = near; this.p = p;
    if (this.whole) { if (fresh) this.whole.forEach((g, i) => { const q = near[i]; g.visible = !!q; if (q) { g.position.set(q[0], 0, q[1]); g.rotation.y = q[2]; } }); return; }
    if (!this.post.ready || !this.dot.ready) return; let key = 0, n = 0; for (const q of near) { const d = Math.hypot(q[0] - p.x, q[1] - p.z); q[4] = within(d, NEAR, q[4] === 0) ? 0 : within(d, FAR, q[4] === 1) ? 1 : 2; key = key * 3 + q[4]; }
    if (key === this.key && !fresh) return; this.key = key; const [a, b] = this.crowd, full = this.post(); a.geometry = light(full); b.geometry = this.dot(); a.count = b.count = 0;
    for (const q of near) {
      const o = q[4] === 0 && n < 2 ? this.full[n++] : _o; o.position.set(q[0], 0, q[1]); o.rotation.y = q[2]; if (o !== _o) { o.geometry = full; continue; }
      const c = q[4] === 2 ? b : a; _o.updateMatrix(); c.setMatrixAt(c.count++, _o.matrix);
    }
    this.full.forEach((o, i) => { o.visible = i < n; }); for (const c of this.crowd) { c.visible = c.count > 0; c.instanceMatrix.needsUpdate = true; if (c.count) c.computeBoundingSphere(); }
  }
}
