// Bicycles left standing where their rider got off: anyone can take them for about a minute, then they go back
// to the bike shed. Every client works this out from the riders' network state, so nothing extra is sent.
// A motorbike or car that a player bought stays parked where they left it, for its owner only.
import * as THREE from 'three';
import { makeBicycle } from './avatars.js';
import { makeVehicle, VEHICLES } from './traffic.js';
import { bicycle } from './carlod.js';

export const PARK_TIME = 60;   // seconds

export class ParkedBikes {
  constructor(scene) { this.scene = scene; this.list = []; }
  park(pos, yaw, color, kind = '', owner = '') {
    if (kind && owner) this.removeOwned(owner);
    const { g } = kind ? makeVehicle(kind) : bicycle(makeBicycle, color), b = { g, x: pos.x, y: pos.y, z: pos.z, yaw, t: kind ? 1e9 : PARK_TIME, kind, owner };
    g.rotation.order = 'YXZ'; g.position.set(pos.x, pos.y, pos.z); g.rotation.set(0, yaw, kind ? (VEHICLES[kind].car ? 0 : 0.1) : 0.13);   // leaning on its stand
    this.scene.add(g); this.list.push(b); return b;
  }
  remove(b) { this.scene.remove(b.g); this.list = this.list.filter(x => x !== b); }
  removeOwned(owner) { for (const b of this.list.slice()) if (b.owner === owner) this.remove(b); }
  take(b) { if (!this.list.includes(b)) return false; this.remove(b); return true; }
  /** Another player got on a bike here: it was the one standing closest (if any). */
  takeNear(x, z) { const b = this.closest(x, z, 2.6, (q) => !q.kind); if (b) this.remove(b); }
  closest(x, z, r, ok = null) { let best = null; for (const b of this.list) { if (ok && !ok(b)) continue; const d = Math.hypot(b.x - x, b.z - z); if (d < r) { r = d; best = b; } } return best; }
  near(pos, fwd, me = '') {
    const b = this.closest(pos.x, pos.z, 2.6, (q) => !q.kind || q.owner === me); if (!b || Math.abs(b.y - pos.y) > 1) return null;
    const dx = b.x - pos.x, dz = b.z - pos.z, d = Math.hypot(dx, dz); if (d > (b.kind ? 1.6 : 0.9) && (dx * fwd.x + dz * fwd.z) / d < 0.1) return null;
    if (b.kind) return { type: 'bike', parked: b, pos: new THREE.Vector3(b.x, b.y, b.z), label: `Lên ${VEHICLES[b.kind].name.toLowerCase()} của bạn` };
    if (d > 2) return null;
    return { type: 'bike', parked: b, pos: new THREE.Vector3(b.x, b.y, b.z), label: `Lên xe đạp (xe tự về nhà xe sau ${Math.ceil(b.t)} giây)` };
  }
  update(dt) { for (const b of this.list.slice()) { b.t -= dt; if (b.t < 4) b.g.visible = Math.sin(b.t * 12) > -0.3; if (b.t <= 0) this.remove(b); } }
  clear() { for (const b of this.list.slice()) this.remove(b); }
}
