// First-person view of what you are carrying: a glass / fruit in the hand, or the tray in front of the chest.
import * as THREE from 'three';
import { buildTray, buildHeld, setHeldLevel } from './food.js';
import { armsPart, bindInverses } from './body.js';

const geos = new Map();
/** Right / left forearm of the real body model in elbow space, with the fingers closed around GRIP. */
export const GRIP = [0.043, -0.29, 0];   // x towards the palm side
function gripGeometry(girl, side) {
  const key = girl + '/' + side; if (geos.has(key)) return geos.get(key);
  const src = armsPart(girl)[0](), P = src.attributes.position, inv = bindInverses(girl)[side > 0 ? 5 : 3], v = new THREE.Vector3(), ix = src.index, n = ix ? ix.count : P.count;
  const pts = [], map = new Map(), index = [], R = 0.043, K = -0.285, RT = 0.066, KT = -0.236;
  const bend = (p) => {   // x: distance from the arm axis towards the palm
    const u = -side * p.x, arc = (k, r) => { const t = k - p.y; if (t <= 0) return [u, p.y]; const th = Math.min(2.5, t / r); return [r - (r - u) * Math.cos(th), k - (r - u) * Math.sin(th)]; };
    const w = THREE.MathUtils.smoothstep(-p.z, 0.034, 0.043), f = arc(K, R), th = arc(KT, RT);
    return [-side * (f[0] + (th[0] - f[0]) * w), f[1] + (th[1] - f[1]) * w, p.z];
  };
  const at = (i) => { v.fromBufferAttribute(P, i).applyMatrix4(inv); return v; };
  for (let i = 0; i < n; i += 3) {
    const tri = [0, 1, 2].map(k => (ix ? ix.getX(i + k) : i + k));
    if (tri.some(j => P.getX(j) * side < 0.02 || at(j).y > 0.03)) continue;
    for (const j of tri) { if (!map.has(j)) { map.set(j, pts.length / 3); pts.push(...bend(at(j))); } index.push(map.get(j)); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); g.setIndex(index); g.computeVertexNormals();
  geos.set(key, g); return g;
}
/** A hand wrapped around something that stands at the origin. side: 1 = right, -1 = left. */
function hand(side, girl, mat) {
  const g = new THREE.Group(), m = new THREE.Mesh(gripGeometry(girl, side), mat);
  m.position.set(side * GRIP[0], -GRIP[1], 0); g.add(m); g.rotation.set(1.8, 0, 0); const turn = new THREE.Group(); turn.rotation.y = side * 0.4; turn.add(g); return turn;
}

export class FoodView {
  constructor(scene) { this.root = new THREE.Group(); this.root.visible = false; scene.add(this.root); this.items = []; this.k = 0; this.t = 0; this.isHand = false; }
  /** look: { girl, skinHex } of the own avatar */
  set(items, isHand = false, look = {}) {
    const skin = this.skin ||= new THREE.MeshStandardMaterial({ roughness: 0.58 }); skin.color.set(look.skinHex ?? 0xe6b18c);
    this.root.clear(); this.items = []; this.isHand = isHand; this.has = !!items; if (!items) { this.k = 0; return; }
    if (isHand) items.forEach((id, i) => { const s = i ? -1 : 1, g = new THREE.Group(), held = buildHeld(id); g.add(held, hand(s, !!look.girl, skin)); g.userData = { held, s }; this.root.add(g); this.items.push(g); });
    else { const t = buildTray(items); this.root.add(t); this.items.push(t); }
  }
  level(l) { if (this.isHand && this.items[0]) setHeldLevel(this.items[0].userData.held, l); }
  update(dt, cam, player, eating, show) {
    this.root.visible = show && !!this.has; if (!this.root.visible) return;
    this.t += dt; this.k += ((eating ? 1 : 0) - this.k) * Math.min(1, dt * 7);
    this.root.position.copy(cam.position);
    if (!this.isHand) {   // the tray hangs in front of the chest; look down to see it
      this.root.rotation.set(0, player.yaw, 0); this.items[0].position.set(0, (player.ground || player.seat >= 0 ? -0.46 : -0.4) + Math.sin(player.bob || 0) * 0.006, -0.46); return;
    }
    this.root.quaternion.copy(cam.quaternion); const k = this.k, sip = Math.sin(this.t * 7.8) * 0.006 * k, bob = player.moving ? Math.sin(player.bob) * 0.008 : 0;
    this.items.forEach((g, i) => {
      const e = i ? 0 : k, s = g.userData.s * Math.min(1, 0.25 + cam.aspect);
      g.position.set(s * (0.2 - 0.17 * e), -0.185 + 0.075 * e + bob + (i ? 0 : sip), -0.4 + 0.16 * e); g.rotation.set(0.12 + e * 0.75, s * 0.15 * (1 - e), 0);
    });
  }
}
