// The people who work in the hand-made buildings (shopkeepers, doctors, nurses, guards): placed by staff() in stage.js, they are made when the player
// comes near, turn round to whoever stands in front of them and greet once in a while. Each player has their own (nothing is sent over the network).
import { Avatar } from '../avatars.js';
import { NOEL } from '../noel-config.js';

const HAIR = ['long', 'bob', 'bun', 'pony'], MAKE = 26, SHOW = 34, MAX = 14;
export class People {
  constructor(scene, region) { this.scene = scene; this.region = region; this.live = []; this.t = 0; this.around = []; }
  make(p) {
    const n = [...(p.id || '')].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9973, 7), girl = p.girl ?? n % 2 === 0;
    p.av = new Avatar('staff-' + p.id, '#ffffff', { showLabel: false, adult: { girl, shirt: 0xdfe9f5, pants: 0x3b4a5c, hair: girl ? HAIR[n % 4] : 'short', lanyard: false, scale: girl ? 1 : 1.06, noel: NOEL && !p.cap ? { hat: n % 3 ? 0xc62828 : 0x1b6b3a } : null, ...p } });
    p.av.setState(p.x, p.y, p.z, p.yaw, p.sit ? 0 : -1, p.sit ? [{ seatY: p.y + p.sit }] : [], 0); this.scene.add(p.av.root); this.live.push(p);
  }
  drop(p) { p.av?.root.removeFromParent(); p.av?.dispose?.(); p.av = null; }
  /** Says something above the head of the person with this id (when made). */
  say(id, text) { this.live.find(p => p.id === id)?.av?.showChat(text); }
  update(dt, me) {
    if ((this.t -= dt) <= 0) {      // who is near? the nearest ones first, one new figure at a time
      this.t = 0.25; const list = []; for (const c of this.region?.cells?.values() || []) for (const p of c.people || []) { const d = Math.hypot(p.x - me.x, p.z - me.z), dy = Math.abs(p.y - me.y); if (d < SHOW && dy < 2.6) list.push([d + dy * 4, p]); }
      list.sort((a, b) => a[0] - b[0]); this.around = list.slice(0, MAX).map(q => q[1]); const near = new Set(this.around);
      this.live = this.live.filter(p => { if (!p.gone && near.has(p)) return true; this.drop(p); return false; });
      const next = list.slice(0, MAX).find(q => q[0] < MAKE && !q[1].av); if (next) this.make(next[1]);
    }
    for (const p of this.live) {
      const ax = me.x - p.x, az = me.z - p.z, d = Math.hypot(ax, az), here = Math.abs(me.y - p.y) < 1.5; p.av.targetRy = d < 4.5 && here && !p.sit ? Math.atan2(-ax, -az) : p.yaw;
      p.wait = (p.wait || 0) - dt; if (p.say && here && d < 3.6 && p.wait <= 0) { p.av.showChat(p.say); p.wait = 60; } p.av.updateRemote(dt);
    }
  }
}
