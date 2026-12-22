// The mountains on the horizon (Ba Vì to the south-west, Tam Đảo to the north-east) as they are seen from Sơn Tây: a ring whose upper
// edge is the real skyline, worked out from elevation data for four spots (tools/fetch-dem.mjs) and blended by distance.
import * as THREE from 'three';
import { headingToYaw } from './geo.js';
const R = 900, N = 360;

export class Horizon {
  constructor(scene, lighting) {
    this.lighting = lighting; this.at = null; this.views = null;
    const g = this.geo = new THREE.BufferGeometry(), pos = new Float32Array((N + 1) * 6), col = new Float32Array((N + 1) * 6), idx = [];
    for (let i = 0; i < N; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(idx);
    this.mesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, side: THREE.DoubleSide })); this.mesh.frustumCulled = false; this.mesh.renderOrder = -5; this.mesh.visible = false; scene.add(this.mesh);
    fetch('data/relief.json').then(r => r.json()).then(d => { this.views = d.views; this.relief = d; }).catch(() => {});
  }
  /** Height of the real ground above the sea (metres). */
  height(x, z) { const d = this.relief; if (!d) return null; const i = Math.round((x - d.x0) / d.step), j = Math.round((z - d.z0) / d.step); return i < 0 || j < 0 || i >= d.n || j >= d.n ? null : d.grid[j * d.n + i]; }
  update(p) {
    if (!this.views) return; const L = this.lighting; this.mesh.position.set(p.x, p.y, p.z);
    const dull = !L.sky.visible; this.mesh.visible = !dull; if (dull) return;      // nothing to see in mist and drizzle
    if (this.at && Math.hypot(p.x - this.at[0], p.z - this.at[1]) < 150 && this.tone === L.haze.version) return;
    this.at = [p.x, p.z]; this.tone = L.haze.version;
    const w = this.views.map(v => 1 / (200 + Math.hypot(v.at[0] - p.x, v.at[1] - p.z)) ** 2), sum = w.reduce((a, b) => a + b, 0), pos = this.geo.attributes.position.array, col = this.geo.attributes.color.array;
    const low = new THREE.Color(), high = new THREE.Color(), far = new THREE.Color(L.preset.lamps ? 0x0b101d : 0x53708c);
    for (let i = 0; i <= N; i++) {
      const h = i % N, yaw = headingToYaw(h), a = this.views.reduce((s, v, k) => s + v.a[h] * w[k], 0) / sum * Math.PI / 180, x = -Math.sin(yaw) * R, z = -Math.cos(yaw) * R, k = i * 6;
      pos[k] = pos[k + 3] = x; pos[k + 2] = pos[k + 5] = z; pos[k + 1] = -40; pos[k + 4] = Math.tan(Math.max(a, 0)) * R;
      L.haze.at(x / R, 0, z / R, low); high.copy(low).lerp(far, 0.6 * THREE.MathUtils.smoothstep(a, 0.002, 0.018)); low.toArray(col, k); high.toArray(col, k + 3);      // low hills are lost in the haze
    }
    this.geo.attributes.position.needsUpdate = this.geo.attributes.color.needsUpdate = true;
  }
}
