// Who has driven into somebody pays only when he is caught. Two sides of it:
//   chase()  the player has hit a vehicle of the traffic: its driver gets out and runs after him. Caught (standing or slow) = he pays; far enough away = nothing.
//   add()    somebody has hit the player (or his parked vehicle): a driver of the traffic, who stands stunned for a moment and then drives off, or another player.
//            The player has to get out, run up to him and press E. Other players: the server looks whether he is really beside him ('catch').
import * as THREE from 'three';
import { Avatar } from './avatars.js';
import { body, local, pushOut } from './bodies.js';
import { CHASE, CLAIM } from './carcfg.js';

const LOOKS = [{ girl: false, shirt: 0x2f5d8a, pants: 0x2b2f38 }, { girl: false, shirt: 0x8a3b2f, pants: 0x3b3f4a }, { girl: true, shirt: 0xd9c7a0, pants: 0x2f3b52, hair: 'pony' }, { girl: false, shirt: 0x4d6b45, pants: 0x4a4038 }];
const SHOUT = ['Đứng lại! Đền xe cho tôi!', 'Ê, đâm xe rồi định chạy à?', 'Dừng lại nói chuyện đã!', 'Này, xuống xe đền đi!'], GAVEUP = ['Chạy nhanh thật… nhớ mặt đấy!', 'Lần sau tôi bắt được thì biết!', 'Thôi, coi như xui vậy.'], THANKS = ['Được rồi, lần sau đi cẩn thận nhé!', 'Thế còn được. Đi từ từ thôi!'];
const pick = (l) => l[Math.floor(Math.random() * l.length)];

export class Claims {
  /** c: what crash.js got; crash: { list, mine(), driving } */
  constructor(c, crash) { this.c = c; this.crash = crash; this.runners = []; this.list = []; this.pool = []; this.marks = []; this.no = 0; this.time = 0; }
  // ---------------------------------------------------------------- a driver runs after the player
  /** The player has hit the vehicle v of the traffic (who: c, b, m); its driver wants n. */
  chase(v, who, n) {
    const o = this.runners.find(r => r.v === v); if (o && o.st !== 'back') { o.n += n; return o.n; } if (o) this.end(o); const old = this.runners.length > 2 && this.runners.find(r => r.st === 'back'); if (old) this.end(old); if (this.runners.length > 2) return 0;
    this.runners.push({ v, who, n, st: 'out', t: 0, x: 0, y: 0, z: 0, yaw: 0, av: null, side: 0 }); return n;
  }
  /** Where he gets out: on the left of the vehicle, or on the right when a wall is there. */
  door(v) { const w = body(v.kind, v.x, v.z, v.yaw, { len: v.len }).hw + 0.5, at = (s) => [v.x + v.fz * w * s, v.z - v.fx * w * s], l = at(1); return this.c.world.coll?.pointBlocked(l[0], 0.9, l[1], 0.25) ? at(-1) : l; }
  figure() { const k = this.no++ % LOOKS.length; let i = this.pool.findIndex(a => a.look_ === k); if (i < 0) i = this.pool.length - 1; if (this.pool.length > 1 || (i >= 0 && this.pool[i].look_ === k)) return this.pool.splice(i, 1)[0]; const a = new Avatar('driver-' + k, '#ffffff', { showLabel: false, adult: { hair: 'short', lanyard: false, scale: 1.05, ...LOOKS[k] } }); a.look_ = k; return a; }
  end(r) { if (r.av) { r.av.root.removeFromParent(); r.av.chat.visible = false; this.pool.push(r.av); r.av = null; } this.runners.splice(this.runners.indexOf(r), 1); if (r.v.crash > 0.4) r.v.crash = 0.4; }
  /** How far he is from the player, and whether he can hold him. */
  reach(r) { const p = this.c.player; if (this.crash.driving) { const M = this.crash.mine(), [a, l] = local(M, r.x, r.z); return [Math.hypot(Math.max(0, Math.abs(a) - M.hl), Math.max(0, Math.abs(l) - M.hw)), 0.8, Math.hypot(p.vel.x, p.vel.z) < CHASE.fast]; } return [Math.hypot(p.pos.x - r.x, p.pos.z - r.z), p.ride ? 2 : p.pos.y > r.y + 0.5 ? 1.7 : 1, Math.abs(p.pos.y - r.y) < 1.8 && (!p.ride || this.pace < CHASE.fast)]; }      // (on a vehicle: he reaches up; a passenger: only when that vehicle is slow)
  /** The next point on the way from s to t ([x, z]) past all these vehicles: shortest way over their corners, or t itself when nothing is in between. */
  detour(all, s, t) {
    const inside = (b, [x, z], g) => { const [a, l] = local(b, x, z); return Math.abs(a) < b.hl + g && Math.abs(l) < b.hw + g; }, world = (b, a, l) => [b.x + b.fx * a - b.fz * l, b.z + b.fz * a + b.fx * l], len = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
    const free = (p, q) => all.every(b => { const P = local(b, ...p), Q = local(b, ...q); let lo = 0, hi = 1; for (const [k, e] of [[0, b.hl + 0.25], [1, b.hw + 0.25]]) { const d = Q[k] - P[k]; if (Math.abs(d) < 1e-9) { if (Math.abs(P[k]) >= e) return true; continue; } let u = (-e - P[k]) / d, v = (e - P[k]) / d; if (u > v) [u, v] = [v, u]; lo = Math.max(lo, u); hi = Math.min(hi, v); } return hi - lo < 1e-4; });
    for (const b of all) if (inside(b, t, 0.26)) { const [a, l] = local(b, ...t), ea = b.hl + 0.3 - Math.abs(a), el = b.hw + 0.3 - Math.abs(l); t = el < ea ? world(b, a, Math.sign(l || 1) * (b.hw + 0.3)) : world(b, Math.sign(a || 1) * (b.hl + 0.3), l); }      // (somebody on the bonnet: as near to him as possible)
    if (free(s, t)) return t; const N = all.flatMap(b => [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([x, y]) => world(b, x * (b.hl + 0.42), y * (b.hw + 0.42)))).filter(n => !all.some(b => inside(b, n, 0.26))), D = N.map(n => (len(s, n) > 0.1 && free(s, n) ? len(s, n) : 1e9)), first = N.map((_, k) => k), done = new Set();
    let best = null, c = 1e8; for (;;) { let k = -1; for (let x = 0; x < N.length; x++) if (!done.has(x) && D[x] < c && (k < 0 || D[x] < D[k])) k = x; if (k < 0) break; done.add(k); if (free(N[k], t) && D[k] + len(N[k], t) < c) { c = D[k] + len(N[k], t); best = N[first[k]]; } for (let x = 0; x < N.length; x++) if (!done.has(x) && D[k] + len(N[k], N[x]) < D[x] && free(N[k], N[x])) { D[x] = D[k] + len(N[k], N[x]); first[x] = first[k]; } }
    return best || t;
  }
  walk(r, tx, tz, dt) {
    const far = Math.hypot(tx - r.x, tz - r.z), x0 = r.x, z0 = r.z, all = [body(r.v.kind, r.v.x, r.v.z, r.v.yaw, { len: r.v.len }), ...this.crash.list.filter(b => b.npc !== r.v && Math.abs(b.x - r.x) < 9 && Math.abs(b.z - r.z) < 9).slice(0, 6)]; if (this.crash.driving) all.push(this.crash.mine());
    if (far < (r.near ?? 1e9) - 0.2 || far > r.near + 3) { r.near = far; r.idle = 0; } else if ((r.idle = (r.idle || 0) + dt) > 3) all.length = 0;      // no way round after all: straight on over the bonnet
    if (!r.way || (r.look -= dt) <= 0 || Math.hypot(r.way[0] - r.x, r.way[1] - r.z) < 0.12) { r.way = this.detour(all, [r.x, r.z], [tx, tz]); r.look = 0.15; }
    const dx = r.way[0] - r.x, dz = r.way[1] - r.z, d = Math.hypot(dx, dz) || 1, s = Math.min(d, CHASE.run * dt); r.x += dx / d * s; r.z += dz / d * s; for (const b of all) { const o = pushOut(b, r.x, r.z, r.y, 0.27); if (o) { r.x += o[0]; r.z += o[1]; } }
    const q = this.tmp ||= new THREE.Vector3(); q.set(r.x, r.y, r.z); this.c.world.coll?.resolve(q, 0.27, r.y + 0.36, r.y + 1.6); r.x = q.x; r.z = q.z; r.y = this.c.world.heightAt(r.x, r.z, r.y + 0.3); if (Math.hypot(r.x - x0, r.z - z0) > 0.2 * dt) r.yaw = Math.atan2(-(r.x - x0), -(r.z - z0)); return far;
  }
  run(r, dt) {
    const { c } = this, v = r.v, p = c.player; r.t += dt; if (v.route === null || Math.abs(v.x) > 1e8 || Math.hypot(v.x - p.pos.x, v.z - p.pos.z) > 260) { this.end(r); return; } v.crash = Math.max(v.crash || 0, 0.7);
    if (r.st === 'out') { if (r.t < CHASE.out) return; [r.x, r.z] = this.door(v); r.y = c.world.heightAt(r.x, r.z, 1.5); r.yaw = Math.atan2(-(p.pos.x - r.x), -(p.pos.z - r.z)); r.av = this.figure(); c.scene.add(r.av.root); r.av.jump = true; r.av.hasTarget = false; r.av.setState(r.x, r.y, r.z, r.yaw, -1, [], 0); r.av.root.position.set(r.x, r.y, r.z); r.av.showChat(pick(SHOUT)); r.st = 'run'; r.t = 0; }
    else if (r.st === 'run') {
      const [d, near, slow] = this.reach(r); if (d < near && slow) { c.addMoney(-r.n); c.audio()?.pop?.(); c.toast(`🧾 Bạn bị tài xế bắt lại và phải đền <b>${c.vnd(r.n)}</b>.`, 'bad', 7000); r.av.showChat(pick(THANKS)); r.st = 'back'; r.t = 0; }
      else if (d > CHASE.far || r.t > CHASE.give) { c.toast('🏃 Bạn đã chạy thoát, không phải đền!', '', 5000); r.av.showChat(pick(GAVEUP)); r.st = 'back'; r.t = 0; }
      else if (d > near * 0.7) this.walk(r, p.pos.x, p.pos.z, dt);
    } else { if (r.t < 1.6) r.yaw = Math.atan2(-(p.pos.x - r.x), -(p.pos.z - r.z)); else { const [x, z] = this.door(v); if (this.walk(r, x, z, dt) < 0.5 || r.t > 14) { this.end(r); return; } } }
    r.av.setState(r.x, r.y, r.z, r.yaw, -1, [], 0); r.av.updateRemote(dt);
  }

  // ---------------------------------------------------------------- somebody has hit the player
  /** q: { npc: vehicle of the traffic | pid: other player, n, what: 'Ô tô' …, stand: [from, to] seconds } */
  add(q) {
    const o = this.list.find(s => (q.pid ? s.pid === q.pid : s.npc === q.npc)); if (o) { o.n = Math.max(o.n, q.n); o.t = 0; return; }
    const [a, b] = q.stand || CLAIM.stand; this.list.push({ ...q, t: 0, hold: a + Math.random() * (b - a), last: q.pid ? CLAIM.player : CLAIM.last });
  }
  /** Body of whoever has to pay, or null when he is not there any more. */
  target(q) {
    if (q.npc) { const v = q.npc; return v.route === null || Math.abs(v.x) > 1e8 ? null : body(v.kind, v.x, v.z, v.yaw, { len: v.len, speed: v.v ?? v.now ?? 0 }); }
    const o = this.c.players().find(s => s.id === q.pid), r = o?.avatar?.root; if (!r) return null; if (o.riding && o.veh) { const b = this.crash.remote().find(s => s.pid === q.pid); return b ? { ...b, speed: Math.hypot(b.vx, b.vz) } : body(o.veh, r.position.x, r.position.z, r.rotation.y, { y: r.position.y, speed: 99 }); }      // (99: too far away to be looked after by crash.js)
    return { x: r.position.x, z: r.position.z, y: r.position.y, fx: 1, fz: 0, hl: 0.3, hw: 0.3, top: [[0, 1.6], [1, 1.6]], speed: 0 };
  }
  /** Whom the player on foot can take hold of just now, or null. */
  near() { const p = this.c.player; if (p.bike || p.ride || p.seat >= 0) return null; let best = null, bd = CLAIM.reach; for (const q of this.list) { const b = q.b; if (!b || b.speed > 3 || Math.abs((b.y || 0) - p.pos.y) > 2 || q.asked > 0) continue; const [a, l] = local(b, p.pos.x, p.pos.z), d = Math.hypot(Math.max(0, Math.abs(a) - b.hl), Math.max(0, Math.abs(l) - b.hw)); if (d < bd) { bd = d; best = q; } } return best; }
  prompt() { const q = this.near(); return q ? `Bắt đền ${this.c.vnd(q.n)} 💰` : ''; }
  /** While sitting on a vehicle: what to do. */
  hint() { return this.list.length && Math.hypot(this.c.player.vel.x, this.c.player.vel.z) < 4 ? 'Xuống xe, chạy lại bắt đền! 💥' : ''; }
  use() {
    const q = this.near(), { c } = this; if (!q) return false; if (q.pid) { q.asked = 2; c.send('catch', { from: q.pid }); return true; }
    this.drop(q); if (q.npc.crash > 1.5) q.npc.crash = 1.5; c.addMoney(q.n); c.audio()?.correct?.(); c.toast(`💰 Bắt được rồi! ${q.what} đền cho bạn <b>${c.vnd(q.n)}</b>.`, 'ok', 7000); return true;
  }
  drop(q) { const i = this.list.indexOf(q); if (i >= 0) this.list.splice(i, 1); }
  /** The server: the other player has been caught and pays n. */
  paid({ from, n }) { const q = this.list.find(s => s.pid === from), { c } = this; if (q) this.drop(q); if (n > 0) { c.addMoney(n); c.audio()?.correct?.(); c.toast(`💰 Bắt được rồi! <b>${this.crash.name(from)}</b> đền cho bạn <b>${c.vnd(n)}</b>.`, 'ok', 7000); } else c.toast(`💸 <b>${this.crash.name(from)}</b> không còn đồng nào để đền.`, '', 6000); }
  /** The server: another player has caught this one. */
  caught({ by, n }) { const { c } = this; n = Math.min(n, Math.max(0, Math.floor(c.free()))); if (n > 0) c.addMoney(-n); c.send('settle', { to: by, n }); c.audio()?.wrong?.(); c.toast(`🧾 <b>${this.crash.name(by)}</b> đã bắt được bạn, bạn phải đền <b>${c.vnd(n)}</b>.`, 'bad', 7000); }

  // ---------------------------------------------------------------- every frame
  mark(i) {
    if (this.marks[i]) return this.marks[i]; if (!Claims.tex) { const k = document.createElement('canvas'); k.width = 64; k.height = 96; const g = k.getContext('2d'); g.fillStyle = '#e0342b'; g.strokeStyle = '#fff'; g.lineWidth = 5; g.lineJoin = 'round'; g.beginPath(); g.moveTo(32, 92); g.lineTo(6, 52); g.lineTo(6, 6); g.lineTo(58, 6); g.lineTo(58, 52); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.font = 'bold 50px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('!', 32, 32); Claims.tex = new THREE.CanvasTexture(k); Claims.tex.colorSpace = THREE.SRGBColorSpace; }
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: Claims.tex, transparent: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false })); s.renderOrder = 20; s.visible = false; this.c.scene.add(s); return (this.marks[i] = s);
  }
  update(dt) {
    const at = this.c.player.pos, was = this.was ||= at.clone(); if (dt > 0) this.pace = Math.hypot(at.x - was.x, at.z - was.z) / dt; was.copy(at);      // how fast the player moves, also as a passenger
    this.time += dt; for (const r of [...this.runners]) this.run(r, dt); const p = this.c.player.pos;
    for (const q of [...this.list]) {
      q.t += dt; if (q.asked > 0) q.asked -= dt; const b = q.b = this.target(q), d = b ? Math.hypot(b.x - p.x, b.z - p.z) : 1e9; if (q.npc && (q.hold -= dt) > 0) q.npc.crash = Math.max(q.npc.crash || 0, 0.5);
      if (q.t > q.last || d > CLAIM.far * (q.pid ? 2 : 1)) { this.drop(q); this.c.toast(q.pid ? `💨 Không bắt kịp <b>${this.crash.name(q.pid)}</b>, thế là hết đòi được.` : `💨 ${q.what} đã chạy mất, không bắt đền được.`, '', 5000); }
    }
    for (let i = 0; i < Math.max(this.marks.length, this.list.length); i++) { const q = this.list[i], b = q?.b, s = b ? this.mark(i) : this.marks[i]; if (!s) continue; s.visible = !!b; if (!b) continue; const d = Math.max(4, Math.hypot(b.x - p.x, b.z - p.z)), k = Math.max(0.55, d * 0.045); s.scale.set(k, k * 1.5, 1); s.position.set(b.x, (b.y || 0) + Math.max(...b.top.map(t => t[1])) + k * 0.9 + 0.25 + Math.sin(this.time * 5) * 0.08, b.z); }
  }
  /** Points for the small map. */
  dots() { return [...this.list.filter(q => q.b).map(q => ({ x: q.b.x, z: q.b.z, col: '#e0342b' })), ...this.runners.filter(r => r.st === 'run').map(r => ({ x: r.x, z: r.z, col: '#ff8a1f' }))]; }
  clear() { for (const r of [...this.runners]) this.end(r); this.list.length = 0; for (const s of this.marks) s.visible = false; }
}
