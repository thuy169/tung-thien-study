// Bicycles left standing where their rider got off: anyone can take them for about a minute, then they go back
// to the bike shed. Every client works this out from the riders' network state, so nothing extra is sent.
import * as THREE from 'three';
import { makeBicycle } from './avatars.js';

export const PARK_TIME = 60;   // seconds

export class ParkedBikes {
  constructor(scene) { this.scene = scene; this.list = []; }
  park(pos, yaw, color) {
    const { g } = makeBicycle(color), b = { g, x: pos.x, y: pos.y, z: pos.z, yaw, t: PARK_TIME };
    g.rotation.order = 'YXZ'; g.position.set(pos.x, pos.y, pos.z); g.rotation.set(0, yaw, 0.13);   // leaning on its stand
    this.scene.add(g); this.list.push(b); return b;
  }
  remove(b) { this.scene.remove(b.g); this.list = this.list.filter(x => x !== b); }
  take(b) { if (!this.list.includes(b)) return false; this.remove(b); return true; }
  /** Another player got on a bike here: it was the one standing closest (if any). */
  takeNear(x, z) { const b = this.closest(x, z, 2.6); if (b) this.remove(b); }
  closest(x, z, r) { let best = null; for (const b of this.list) { const d = Math.hypot(b.x - x, b.z - z); if (d < r) { r = d; best = b; } } return best; }
  near(pos, fwd) {
    const b = this.closest(pos.x, pos.z, 2); if (!b || Math.abs(b.y - pos.y) > 1) return null;
    const dx = b.x - pos.x, dz = b.z - pos.z, d = Math.hypot(dx, dz); if (d > 0.9 && (dx * fwd.x + dz * fwd.z) / d < 0.1) return null;
    return { type: 'bike', parked: b, pos: new THREE.Vector3(b.x, b.y, b.z), label: `Lên xe đạp (xe tự về nhà xe sau ${Math.ceil(b.t)} giây)` };
  }
  update(dt) { for (const b of this.list.slice()) { b.t -= dt; if (b.t < 4) b.g.visible = Math.sin(b.t * 12) > -0.3; if (b.t <= 0) this.remove(b); } }
  clear() { for (const b of this.list.slice()) this.remove(b); }
}
