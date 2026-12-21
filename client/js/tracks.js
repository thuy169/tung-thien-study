// Marks left in the snow: footprints, bicycle tyres, rolling balls and the dents of thrown snowballs.
// Each kind is one instanced mesh used as a ring: when it is full, the oldest mark disappears (as if snowed over).
import { eastNear } from './roads.js';
import * as THREE from 'three';

const V3 = THREE.Vector3, UP = new V3(0, 1, 0);
function texture(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
/** Pressed-in shape: bright rim pushed up around it, blue shade inside. */
function dent(g, path, deep = 0.5) {
  g.save(); g.shadowColor = 'rgba(255,255,255,.95)'; g.shadowBlur = 9; g.fillStyle = 'rgba(255,255,255,.9)'; path(); g.fill(); g.restore();
  g.save(); g.globalCompositeOperation = 'destination-out'; path(); g.fill(); g.restore();
  g.fillStyle = `rgba(124,142,172,${deep})`; path(); g.fill();
  g.save(); path(); g.clip(); g.strokeStyle = 'rgba(84,100,132,.6)'; g.lineWidth = 9; g.filter = 'blur(3px)'; g.translate(3, 3); path(); g.stroke(); g.restore();
}
const shoe = () => texture(96, 192, (g) => {
  const sole = () => { g.beginPath(); g.ellipse(48, 66, 25, 48, 0, 0, 7); }, heel = () => { g.beginPath(); g.ellipse(48, 148, 20, 26, 0, 0, 7); };
  dent(g, sole); dent(g, heel);
  g.strokeStyle = 'rgba(222,230,243,.5)'; g.lineWidth = 4; for (let y = 34; y < 104; y += 13) { g.beginPath(); g.moveTo(31, y + 4); g.lineTo(48, y - 3); g.lineTo(65, y + 4); g.stroke(); } for (let y = 138; y < 164; y += 11) { g.beginPath(); g.moveTo(34, y); g.lineTo(62, y); g.stroke(); }
});
const groove = () => texture(64, 64, (g) => {
  const l = g.createLinearGradient(0, 0, 64, 0); for (const [p, c] of [[0, 'rgba(255,255,255,0)'], [0.14, 'rgba(255,255,255,.85)'], [0.27, 'rgba(150,168,196,.45)'], [0.5, 'rgba(128,146,176,.55)'], [0.73, 'rgba(150,168,196,.45)'], [0.86, 'rgba(255,255,255,.85)'], [1, 'rgba(255,255,255,0)']]) l.addColorStop(p, c);
  g.fillStyle = l; g.fillRect(0, 0, 64, 64);
});
const crater = () => texture(128, 128, (g) => {
  for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 34 + (i * 37 % 24); g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(64 + Math.cos(a) * r, 64 + Math.sin(a) * r, 2 + (i % 4), 0, 7); g.fill(); }
  dent(g, () => { g.beginPath(); for (let i = 0; i <= 20; i++) { const a = (i / 20) * Math.PI * 2, r = 28 + 1.2 * Math.sin(a * 5) + 1.5 * Math.sin(a * 3 + 1); g.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } g.closePath(); }, 0.6);
});

export class SnowTracks {
  constructor(scene, noel) {
    const make = (map, n, order) => {
      const m = new THREE.MeshStandardMaterial({ map, transparent: true, depthWrite: false, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
      // the height map of the campus tells which spots lie under the open sky: no marks under a roof
      m.onBeforeCompile = (sh) => {
        sh.uniforms.uSky = noel.sky; sh.uniforms.uSkyBox = noel.skyBox;
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vTr;').replace('#include <project_vertex>', '#include <project_vertex>\nvTr = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vTr; uniform sampler2D uSky; uniform vec4 uSkyBox;').replace('#include <map_fragment>', `#include <map_fragment>
          vec2 uvT = vec2(vTr.x - uSkyBox.x, uSkyBox.y - vTr.z) / uSkyBox.z;
          if (uvT.x > 0.0 && uvT.x < 1.0 && uvT.y > 0.0 && uvT.y < 1.0 && texture2D(uSky, uvT).r > vTr.y + 0.3) discard;`);
      };
      const i = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), m, n); i.count = 0; i.frustumCulled = false; i.receiveShadow = true; i.renderOrder = order; i.userData.next = 0; scene.add(i); return i;
    };
    this.shoes = make(shoe(), 1800, 1); this.grooves = make(groove(), 2400, 1); this.craters = make(crater(), 160, 1);
    this.noel = noel; this.who = new Map(); this.m = new THREE.Matrix4(); this.q = new THREE.Quaternion(); this.p = new V3(); this.s = new V3(); this.lift = 0;
  }
  /** Is there snow on the ground here? (roads and the swept sports grounds have none) */
  snowy(x, y, z) {
    if (y > 0.6 || y < -0.2 || this.noel.roofed(x, z)) return false;
    if ((Math.abs(x) < 300 && Math.abs(z) < 300 && eastNear(x, z).d < 6.2) || Math.abs(z + 78) < 6.2) return false;
    return !((Math.abs(x + 72) < 34.8 && Math.abs(z) < 24.8) || (Math.abs(x + 80) < 15.8 && Math.abs(z + 46) < 9.3) || (Math.abs(x + 50) < 12.3 && Math.abs(z + 57) < 7.8));
  }
  stamp(mesh, x, y, z, yaw, w, l) {
    if (!this.snowy(x, y, z)) return;
    const u = mesh.userData, i = u.next; u.next = (i + 1) % mesh.instanceMatrix.count; this.lift = (this.lift + 1) % 8;
    this.m.compose(this.p.set(x, y + 0.052 + this.lift * 0.0005, z), this.q.setFromAxisAngle(UP, yaw), this.s.set(w, 1, l)); mesh.setMatrixAt(i, this.m);
    mesh.count = Math.max(mesh.count, i + 1); mesh.instanceMatrix.needsUpdate = true;
  }
  memory(key, pos) { let w = this.who.get(key); if (!w) this.who.set(key, w = { x: pos.x, z: pos.z, side: 1 }); return w; }
  /** Someone on foot (or riding a bicycle) is now at pos. */
  walk(key, pos, { air = false, bike = false, still = false } = {}) {
    const w = this.memory(key, pos), dx = pos.x - w.x, dz = pos.z - w.z, d = Math.hypot(dx, dz);
    if (still || air || d > 3) { w.x = pos.x; w.z = pos.z; if (w.air && !air && !still) for (const s of [-1, 1]) this.foot(pos.x, pos.y, pos.z, w.yaw || 0, s); w.air = air; return; }
    if (w.air) { w.air = false; for (const s of [-1, 1]) this.foot(pos.x, pos.y, pos.z, w.yaw || 0, s); }   // landing from a jump: both feet
    const step = bike ? 0.3 : 0.62; if (d < step) return;
    const yaw = w.yaw = Math.atan2(-dx, -dz);
    if (bike) this.stamp(this.grooves, (pos.x + w.x) / 2, pos.y, (pos.z + w.z) / 2, yaw, 0.11, d * 1.01);
    else { this.foot(pos.x, pos.y, pos.z, yaw, w.side); w.side = -w.side; }
    w.x = pos.x; w.z = pos.z;
  }
  foot(x, y, z, yaw, side) { this.stamp(this.shoes, x + Math.cos(yaw) * side * 0.095, y, z - Math.sin(yaw) * side * 0.095, yaw - side * 0.1, 0.17, 0.33); }
  roll(key, pos, r, ground) {
    const w = this.memory(key, pos);
    if (pos.y - r - ground > 0.04) { w.up = true; w.x = pos.x; w.z = pos.z; return; }
    if (w.up) { w.up = false; this.stamp(this.craters, pos.x, ground, pos.z, pos.x * 7, r * 4, r * 4); }
    const dx = pos.x - w.x, dz = pos.z - w.z, d = Math.hypot(dx, dz); if (d < 0.1) return;
    if (d < 2) this.stamp(this.grooves, (pos.x + w.x) / 2, ground, (pos.z + w.z) / 2, Math.atan2(-dx, -dz), r * 1.9, d * 1.01);
    w.x = pos.x; w.z = pos.z;
  }
  splat(pos, ground) { if (pos.y - ground < 0.25) this.stamp(this.craters, pos.x, ground, pos.z, pos.x * 9, 0.42, 0.42); }
  forget(key) { this.who.delete(key); }
}
