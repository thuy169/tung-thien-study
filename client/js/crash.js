// Vehicles are solid: they bump into each other, into walls and people, and one can stand on them. Who drove into whom pays: the player with his wallet, the drivers of the
// traffic with theirs. Every page only decides about what its own player, his vehicles and the traffic around him do; what concerns another player goes to him over the network ('crash').
import * as THREE from 'three';
import { VEHICLES } from './traffic.js';
import { body, local, deckAt, overlap, pushOut } from './bodies.js';
import { extent } from './heed.js';
import { DEAD, SMOKE, SOFT, damageOf, repairCost, npcCost, personCost } from './carcfg.js';

const R = 30;
export class Crash {
  /** c: { scene, player, world, traffic, jtraffic, park (carpark.js), players(): the others, me(), settings, send(type, msg), toast, vnd, audio(), addMoney(n), fuelHud: element, solid(): is the player in the world? } */
  constructor(c) {
    this.c = c; this.list = []; this.cool = new Map(); this.on = null; this.past = new Map(); this.hitTimes = []; this.puffs = []; this.clouds = new Map(); this.note = ''; this.shake = 0;
    const h = document.createElement('div'); h.className = 'car-dmg hidden'; h.innerHTML = '🔧 <b></b>'; c.fuelHud?.appendChild(h); this.hud = h;
    c.player.onHit = (v) => this.wall(v); c.player.decks = (x, z, y) => this.deck(x, z, y);
  }
  get driving() { const p = this.c.player; return p.bike && !p.ride; }
  /** The player's own vehicle as a body. */
  mine() { const p = this.c.player, id = VEHICLES[p.vehicle] ? p.vehicle : 'moto'; return body(id, p.pos.x, p.pos.z, p.yaw, { y: p.pos.y, vx: p.vel.x, vz: p.vel.z, key: 'me', who: 'me' }); }

  // ---------------------------------------------------------------- what the drivers of the traffic have to look out for
  obstacles() {
    const { c } = this, p = c.player, l = []; if (c.solid() && !p.ride) { if (this.driving) l.push(this.mine()); else if (!this.on && p.pos.y < 1.2) l.push({ key: 'foot', who: 'foot', x: p.pos.x, z: p.pos.z, fx: 1, fz: 0, hl: 0.3, hw: 0.3, vx: p.vel.x, vz: p.vel.z }); }
    l.push(...c.park.bodies(), ...this.remote()); return l;
  }
  /** Vehicles which other players are driving; their speed is measured from where they were. */
  remote() {
    const out = [], now = performance.now(), p = this.c.player.pos; for (const q of this.c.players()) { if (!q.avatar || !q.riding || !q.veh) { this.past.delete(q.id); continue; } const r = q.avatar.root, x = r.position.x, z = r.position.z; if (Math.hypot(x - p.x, z - p.z) > 120) continue;
      const o = this.past.get(q.id) || { x, z, t: now, vx: 0, vz: 0 }, dt = (now - o.t) / 1000; if (dt > 0.05) { const k = Math.min(1, dt * 6); o.vx += ((x - o.x) / dt - o.vx) * k; o.vz += ((z - o.z) / dt - o.vz) * k; o.x = x; o.z = z; o.t = now; } this.past.set(q.id, o);
      out.push(body(q.veh, x, z, r.rotation.y, { y: r.position.y, key: 'o' + q.id, who: 'player', pid: q.id, vx: o.vx, vz: o.vz })); } return out;
  }
  /** Vehicles of the traffic close to a body. */
  beside(b, far = 9) { const l = [], { traffic: T, jtraffic: J } = this.c, add = (v, who, v0) => { if (Math.abs(v.x - b.x) < far && Math.abs(v.z - b.z) < far) l.push({ ...body(v.kind, v.x, v.z, v.yaw, { len: v.len, key: v.key ||= 't' + Math.random().toString(36).slice(2), who, npc: v }), vx: v.fx * v0, vz: v.fz * v0 }); }; for (const v of T?.vehicles || []) add(v, v.lane.kind === 'moto' ? 'm' : v.bus ? 'b' : 'c', v.now ?? v.speed); if (J?.on) for (const v of J.sim.list) if (v.route) add(v, v.who, v.v); return l; }
  gather() {
    const { c } = this, p = c.player.pos, l = this.list = [], add = (v, kind, who, v0) => { if (Math.hypot(v.x - p.x, v.z - p.z) < R) l.push({ ...body(kind, v.x, v.z, v.yaw, { len: v.len, key: v.key ||= 't' + Math.random().toString(36).slice(2), who, npc: v }), vx: v.fx * v0, vz: v.fz * v0 }); };
    for (const v of c.traffic?.vehicles || []) add(v, v.kind, v.lane.kind === 'moto' ? 'm' : v.bus ? 'b' : 'c', v.now ?? v.speed); if (c.jtraffic?.on) for (const v of c.jtraffic.sim.list) if (v.route) add(v, v.kind, v.who, v.v);
    for (const b of c.park.bodies()) if (Math.hypot(b.x - p.x, b.z - p.z) < R) l.push(b); for (const b of this.remote()) if (Math.hypot(b.x - p.x, b.z - p.z) < R) l.push(b);
  }

  // ---------------------------------------------------------------- standing on vehicles
  deck(x, z, y) { let best = -1e9; const p = this.c.player; if (p.bike || p.ride) return best; for (const b of this.list) { const h = deckAt(b, x, z); if (h !== null && y >= h - 0.27 && h > best) best = h; } return best; }
  /** Before the player moves: the ground under him may be a roof that drives away with him. */
  before() {
    if (!this.c.solid()) { this.list = []; this.on = null; return; } this.gather(); const p = this.c.player, o = this.on; if (!o || p.bike || p.ride || p.seat >= 0) { this.on = null; return; } const b = this.list.find(q => q.key === o.key); if (!b) { this.on = null; return; }
    const x = b.x + b.fx * o.a - b.fz * o.l, z = b.z + b.fz * o.a + b.fx * o.l, turn = Math.atan2(-b.fx, -b.fz) - o.yaw; if (Math.hypot(x - o.x, z - o.z) < 3) { p.pos.x += x - o.x; p.pos.z += z - o.z; p.yaw += Math.atan2(Math.sin(turn), Math.cos(turn)); }
  }
  stand() { const p = this.c.player; this.on = null; if (p.bike || p.ride || p.airborne) return; for (const b of this.list) { const h = deckAt(b, p.pos.x, p.pos.z); if (h !== null && h > b.y + 0.4 && Math.abs(p.pos.y - h) < 0.3) { const [a, l] = local(b, p.pos.x, p.pos.z); this.on = { key: b.key, a, l, x: p.pos.x, z: p.pos.z, yaw: Math.atan2(-b.fx, -b.fz) }; return; } } }

  // ---------------------------------------------------------------- every frame, after the player has moved
  after(dt) {
    const { c } = this, p = c.player, id = VEHICLES[p.vehicle] ? p.vehicle : ''; for (const [k, t] of this.cool) if ((this.cool.set(k, t - dt), t - dt <= 0)) this.cool.delete(k);
    const d = this.driving && id ? c.park.damage(id) : 0; p.broken = d > DEAD; this.show(d, !!id && this.driving); if (!c.solid()) { this.was = null; return; }
    if (!p.ride && p.pos.y < 40) { if (this.driving) this.drive(); else this.foot(); } this.stand(); this.parked(); this.queue(dt); this.smoke(dt); this.was = { x: p.pos.x, z: p.pos.z };
  }
  /** The player at the wheel against everything around. */
  drive() {
    const { c } = this, p = c.player, car = !!VEHICLES[p.vehicle]; const w = this.was, dx = w ? p.pos.x - w.x : 0, dz = w ? p.pos.z - w.z : 0, far = Math.hypot(dx, dz), n = far > 12 ? 1 : Math.max(1, Math.ceil(far / 0.9)), end = { x: p.pos.x, z: p.pos.z };
    for (let i = 1; i <= n; i++) {      // step by step: at 300 km/h a car would otherwise jump over a motorbike
      const M = this.mine(); M.x = end.x - dx * (n - i) / n; M.z = end.z - dz * (n - i) / n; let hit = false;
      for (const b of this.list) {
        if (b.key === 'own:' + p.vehicle || Math.abs((b.y || 0) - p.pos.y) > 1.6) continue; const o = overlap(M, b); if (!o) continue; const a = -(p.vel.x * o.nx + p.vel.z * o.nz), bv = b.vx * o.nx + b.vz * o.nz, v = a + bv;      // a: how fast I drive into it, bv: how fast it drives into me
        M.x += o.nx * (o.depth + 0.01); M.z += o.nz * (o.depth + 0.01); hit = true; if (v <= 0) continue; const heavy = b.who === 'm' || !car ? 0.75 : 1; p.vel.x += o.nx * v * heavy * 1.12; p.vel.z += o.nz * v * heavy * 1.12; this.bump(b, o, v, a >= bv, car);
      }
      if (hit) { p.pos.x = M.x; p.pos.z = M.z; p.collide(); this.shakeIt(); return; }
    }
  }
  bump(b, o, v, fault, car) {
    const { c } = this, p = c.player, now = this.cool.has(b.key); if (b.npc) { b.npc.crash = Math.max(b.npc.crash || 0, v > SOFT ? 3.5 : 0.8); } if (v < SOFT || now) return; this.cool.set(b.key, 1.4); const id = car ? p.vehicle : '', dmg = damageOf(v), soft = b.who === 'm' ? 0.45 : 1, own = id ? c.park.hurt(id, dmg * soft) : 0; c.audio()?.crash?.(v); this.sparks(p.pos.x - o.nx * 1.2, p.pos.y + 0.7, p.pos.z - o.nz * 1.2, v);
    const share = Math.min(dmg * (car ? 1 : 0.3), 100 - (b.d || 0)), worth = () => (b.npc || b.who === 'tow' ? npcCost(b.who === 'tow' ? 'c' : b.who, dmg * (car ? 1 : 0.3)) : repairCost(b.kind, share)), mineNow = id ? `Xe bạn hỏng <b>${Math.round(c.park.damage(id))}%</b>.` : '';
    if (b.own && (fault || !b.run)) { c.park.hurt(b.own, dmg); c.park.shove(b.own, -o.nx * Math.min(0.9, v * 0.05), -o.nz * Math.min(0.9, v * 0.05), (Math.random() - 0.5) * Math.min(0.3, v * 0.015)); c.toast(`💥 Bạn đâm vào chính xe của mình! <b>${VEHICLES[b.own].name}</b> hỏng ${Math.round(c.park.damage(b.own))}%. ${mineNow}`, 'bad', 6000); }
    else if (fault) {
      const n = worth(); if (b.pid) c.send('crash', { to: b.pid, k: VEHICLES[b.kind].code, d: Math.max(0, Math.round(share)), n, h: Math.max(0, c.free()), m: b.who === 'player' ? 1 : 0, v: [-o.nx * v, -o.nz * v].map(q => Math.round(q * 10) / 10) });      // the money goes when the server has passed it on (paid)
      else { c.addMoney(-n); c.toast(`💥 Bạn đâm vào ${b.who === 'tow' ? 'xe cứu hộ' : b.who === 'b' ? 'xe buýt' : b.who === 'm' ? 'người đi xe máy' : 'ô tô khác'}! Phải đền <b>${c.vnd(n)}</b>. ${mineNow}`, 'bad', 7000); }
    } else if (!b.pid && (!id || own > 0)) { const m = id ? repairCost(id, own) : this.fright(6); c.addMoney(m); c.toast(`💥 ${this.what(b)} đâm vào bạn và đền <b>${c.vnd(m)}</b>. ${mineNow}`, 'ok', 7000); }
    this.check(id);
  }
  what(b) { return b.who === 'tow' ? 'Xe cứu hộ' : b.run ? 'Tài xế lái xe tới' : b.who === 'b' ? 'Xe buýt' : b.who === 'm' ? 'Xe máy' : 'Ô tô'; }
  /** What somebody without a vehicle is paid, less and less within the hour. */
  fright(v) { const t = Date.now(); this.hitTimes = this.hitTimes.filter(q => t - q < 36e5); const n = personCost(v, this.hitTimes.length); this.hitTimes.push(t); return n; }
  /** The server has passed a crash on to the other player: now it is paid. */
  paid({ to, k, n, both }) { const { c } = this, w = `<b>${this.name(to)}</b>`; if (both) { c.toast(`💥 Hai xe đâm nhau! ${w} là người phải đền.`, '', 5000); return; } if (n > 0) c.addMoney(-n); c.toast(n > 0 ? `${k ? '💥 Bạn đâm vào xe của' : '🤕 Bạn đâm vào'} ${w}! Phải đền <b>${c.vnd(n)}</b>.` : `💥 Bạn đâm vào xe của ${w}, nhưng xe đó đã hỏng nát sẵn nên không phải đền.`, 'bad', 7000); }
  /** The player hits a wall, a tree, a kerb: v = the speed that was lost. */
  wall(v) {
    const { c } = this, p = c.player; if (!this.driving || v < SOFT + 0.6 || this.cool.has('wall')) return; this.cool.set('wall', 0.7); c.audio()?.crash?.(v); this.shakeIt(); const f = p.forward(); this.sparks(p.pos.x + f.x * 1.6, p.pos.y + 0.7, p.pos.z + f.z * 1.6, v); const id = VEHICLES[p.vehicle] ? p.vehicle : ''; if (!id) return;
    const d = c.park.hurt(id, damageOf(v)); if (d >= 1) c.toast(`💥 Tông rồi! <b>${VEHICLES[id].name}</b> hỏng thêm ${Math.round(d)}%, tổng <b>${Math.round(c.park.damage(id))}%</b>.`, 'bad', 4500); this.check(id);
  }
  check(id) { const { c } = this, p = c.player; if (!id || !c.park.dead(id) || p.broken) return; p.broken = true; c.audio()?.wrong?.(); c.toast(`🛑 <b>Xe hỏng ${Math.round(c.park.damage(id))}%, không chạy được nữa!</b> Dừng hẳn rồi nhấn <b>E</b> để gọi xe cứu hộ kéo về gara.`, 'bad', 10000); }
  /** On foot: nobody walks through a vehicle; whoever is hit by the traffic is paid. */
  foot() {
    const { c } = this, p = c.player; if (p.seat >= 0) return;
    for (const b of this.list) {
      const o = pushOut(b, p.pos.x, p.pos.z, p.pos.y); if (!o) continue; if (Math.hypot(...o) > 0.12 && !p.stepFree(o[0], o[1])) { this.squeeze(b); continue; } p.pos.x += o[0]; p.pos.z += o[1]; const l = Math.hypot(...o) || 1, v = (b.vx * o[0] + b.vz * o[1]) / l; if (v < 2.2 || this.cool.has(b.key)) continue; this.cool.set(b.key, 4); p.vel.x = b.vx * 0.9; p.vel.z = b.vz * 0.9; p.airborne = true; p.vy = Math.min(4.5, 1.5 + v * 0.3); c.audio()?.crash?.(v * 0.6); this.shakeIt();
      if (!b.pid) { if (b.npc) b.npc.crash = 4; const n = this.fright(v); c.addMoney(n); c.toast(`🤕 ${this.what(b)} đâm vào bạn! Tài xế xin lỗi và đền <b>${c.vnd(n)}</b>. Sang đường nhớ đi ở vạch kẻ nhé.`, 'ok', 7000); }
    }
  }
  /** Between a vehicle and a wall there is no way out to that side: out on another side, or up onto the vehicle. */
  squeeze(b) { const p = this.c.player, [a, l] = local(b, p.pos.x, p.pos.z), s = Math.sign(l || 1), at = (x, y) => [b.x + b.fx * x - b.fz * y - p.pos.x, b.z + b.fz * x + b.fx * y - p.pos.z]; for (const [x, y] of [[a, -s * (b.hw + 0.32)], [b.hl + 0.32, l], [-b.hl - 0.32, l], [a, s * (b.hw + 0.32)]]) { const d = at(x, y), e = [p.pos.x + d[0], p.pos.z + d[1]]; if (!this.c.world.coll.pointBlocked(e[0], p.pos.y + 0.9, e[1], 0.28)) { p.pos.x = e[0]; p.pos.z = e[1]; return; } } p.pos.y = deckAt(b, p.pos.x, p.pos.z, 0.4) ?? p.pos.y; p.footY = undefined; }
  /** The traffic against the parked vehicles of the player; the player's own vehicle against people on foot. */
  parked() {
    const { c } = this; for (const b of c.park.bodies()) {      // (also those further away than this.list looks)
      if (!b.own || b.run) continue; for (const v of this.beside(b)) { if (v.npc.skipT > 0 || Math.hypot(v.vx, v.vz) < 0.3) continue; const o = overlap(b, v); if (!o) continue; const s = Math.max(0, v.vx * o.nx + v.vz * o.nz), key = b.key + v.key; v.npc.crash = Math.max(v.npc.crash || 0, 3.5); const k = o.depth + 0.02 + Math.min(0.5, s * 0.05); c.park.shove(b.own, o.nx * k, o.nz * k, (Math.random() - 0.5) * s * 0.012); if (s < SOFT || this.cool.has(key)) continue; this.cool.set(key, 6);
        const d = c.park.hurt(b.own, damageOf(s)), n = repairCost(b.own, d); c.audio()?.crash?.(s); this.sparks(b.x - o.nx, b.y + 0.7, b.z - o.nz, s); if (!(d > 0)) continue; c.addMoney(n); c.toast(`💥 ${v.who === 'b' ? 'Xe buýt' : v.who === 'm' ? 'Một xe máy' : 'Một ô tô'} đâm vào <b>${VEHICLES[b.own].name}</b> đang đỗ của bạn (hỏng ${Math.round(c.park.damage(b.own))}%) và đền <b>${c.vnd(n)}</b>.`, 'ok', 8000); }
    }
    const p = c.player; if (!this.driving) return; const M = this.mine(), v = Math.hypot(p.vel.x, p.vel.z); if (v < 2.5) return;
    for (const q of c.players()) { const r = q.avatar?.root.position; if (!r || q.riding || q.pass || this.cool.has('p' + q.id) || Math.abs(r.y - p.pos.y) > 1) continue; const o = pushOut(M, r.x, r.z, r.y); if (!o) continue; const a = (p.vel.x * o[0] + p.vel.z * o[1]) / (Math.hypot(...o) || 1); if (a < 2) continue; this.cool.set('p' + q.id, 5); const t = Date.now(), H = (this.hitMen ||= new Map()), l = (H.get(q.id) || []).filter(s => t - s < 36e5), n = personCost(a, l.length); H.set(q.id, [...l, t]); c.send('crash', { to: q.id, k: 0, d: 0, n, h: Math.max(0, c.free()), v: [p.vel.x, p.vel.z].map(s => Math.round(s * 10) / 10) }); c.audio()?.crash?.(a * 0.6); }
  }
  /** Own tow truck and the car that is being brought: they slow down behind whoever is in front of them and stand as long as he stands (not for ever: two who wait for each other would never get away). */
  queue(dt) {
    const { c } = this, p = c.player, W = this.waits ||= new Map(), all = c.park.bodies().filter(b => b.run && b.key.startsWith('own:')); if (!all.length) { W.clear(); c.park.pace.clear(); return; } const me = c.solid() && !p.ride && p.pos.y < 40 ? [this.driving ? this.mine() : { key: 'foot', x: p.pos.x, z: p.pos.z, fx: 1, fz: 0, hl: 0.3, hw: 0.3, vx: 0, vz: 0 }] : [], P = c.park.pace;      // (vp: the speed of the plan, vx / vz: what is left of it while it waits)
    for (const b of all) {
      if (!(b.vp > 0.3)) { P.delete(b.key); continue; } if ((b.who !== 'tow' && all.some(q => q.key === b.key + ':tow'))) continue; const w = W.get(b.key) || { t: 0, free: 0 }; W.set(b.key, w); if (w.free > 0) { w.free -= dt; c.park.delay(b.key, dt * 0.8); P.set(b.key, 0.2); continue; }
      let k = 1; for (const o of [...me, ...this.beside(b, 17), ...all, ...this.list.filter(q => !q.npc)]) { if (o.key === b.key || b.key.startsWith(o.key + ':') || o.key.startsWith(b.key + ':')) continue; const e = extent(o, b.x, b.z, b.fx, b.fz); if (e.a1 < b.hl - 0.6 || e.a0 > b.hl + 10 || e.l0 > b.hw + 0.25 || e.l1 < -b.hw - 0.25) continue; const v = Math.max(0, o.vx * b.fx + o.vz * b.fz) / Math.max(1, b.vp), gap = e.a0 - b.hl; k = Math.min(k, Math.max(0, Math.min(1, v + (gap - 2.5) / 7))); }
      w.k = w.k === undefined ? k : w.k + (k - w.k) * Math.min(1, dt * 6); P.set(b.key, w.k); if (w.k > 0.995) { w.t = Math.max(0, w.t - dt); continue; }
      c.park.delay(b.key, dt * (1 - w.k)); if (w.k < 0.1 && (w.t += dt) > 10) { w.t = 0; w.free = 5; }
    }
  }
  name(id) { const q = this.c.players().find(o => o.id === id); return String(q?.name || 'một bạn').replace(/[&<>"']/g, ''); }
  /** Another player drove into me (or into my parked vehicle): his page has worked out what happened. */
  hear({ from, k, d, n, v }) {
    const { c } = this, p = c.player, id = Object.keys(VEHICLES).find(q => VEHICLES[q].code === k) || '', who = `<b>${this.name(from)}</b>`; this.shakeIt(); c.audio()?.crash?.(8); if (n > 0) c.addMoney(n);
    if (!id) { if (!p.bike && !p.ride) { p.vel.x = v[0] * 0.9; p.vel.z = v[1] * 0.9; p.airborne = true; p.vy = 3; } c.toast(`🤕 ${who} đâm xe vào bạn và đền <b>${c.vnd(n)}</b>.`, 'ok', 7000); return; }
    const mine = this.driving && p.vehicle === id, done = mine && this.cool.has('o' + from); if (mine) this.cool.set('o' + from, 1.4); if (!done) c.park.hurt(id, d); if (done) { /* this page has seen the same blow itself */ } else if (mine) { p.vel.x += v[0] * 0.7; p.vel.z += v[1] * 0.7; } else c.park.shove(id, Math.max(-0.8, Math.min(0.8, v[0] * 0.05)), Math.max(-0.8, Math.min(0.8, v[1] * 0.05)));
    c.toast(`💥 ${who} đâm vào <b>${VEHICLES[id].name}</b> của bạn (hỏng ${Math.round(c.park.damage(id))}%)${n > 0 ? ` và đền <b>${c.vnd(n)}</b>` : ' nhưng không còn tiền để đền'}.`, 'ok', 8000); if (mine) this.check(id);
  }

  // ---------------------------------------------------------------- what E does on a vehicle that is hurt: 'tow', 'fix' or ''
  action() { const p = this.c.player, id = this.driving && VEHICLES[p.vehicle] ? p.vehicle : ''; if (!id || Math.hypot(p.vel.x, p.vel.z) > 0.9) return ''; const d = this.c.park.damage(id), at = this.c.atGarage(p.pos.x, p.pos.z); if (d <= DEAD && this.c.fuelAct?.()) return ''; return at && d >= 1 ? 'fix' : d > DEAD ? 'tow' : ''; }
  prompt() { const a = this.action(); return a === 'fix' ? 'Sửa xe 🔧  ·  Q xuống xe' : a === 'tow' ? 'Xe hỏng nặng! Gọi cứu hộ 🛻  ·  Q xuống xe' : this.c.player.broken && this.driving ? 'Xe hỏng, đang trôi…  ·  S phanh' : ''; }
  use() { const a = this.action(); if (a) this.c.park.open(this.c.player.vehicle); return !!a; }

  // ---------------------------------------------------------------- pictures
  show(d, on) { const t = on && d >= 1 ? `Hỏng ${Math.round(d)}%` : ''; if (t === this.note) return; this.note = t; this.hud.classList.toggle('hidden', !t); this.hud.classList.toggle('bad', d > DEAD); this.hud.querySelector('b').textContent = t; }
  shakeIt() { this.c.player.jolt = 1; }
  puff(x, y, z, o) { let q = this.puffs.find(s => !s.visible); if (!q) { if (this.puffs.length >= 64) return; Crash.tex ||= (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 2, 32, 32, 31); r.addColorStop(0, 'rgba(255,255,255,.9)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })(); q = new THREE.Sprite(new THREE.SpriteMaterial({ map: Crash.tex, transparent: true, depthWrite: false })); this.c.scene.add(q); this.puffs.push(q); } q.visible = true; q.position.set(x, y, z); q.material.color.set(o.col); Object.assign(q.userData, { t: 0, vx: 0, vy: 1.1, vz: 0, g: 0, life: 2.6, s0: 0.45, s1: 2.3, a: 0.8, ...o }); }
  sparks(x, y, z, v) { const n = Math.min(9, 2 + Math.round(v / 3)); for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, s = 1 + Math.random() * v * 0.25; this.puff(x, y, z, { col: i % 2 ? 0xffc24a : 0xd8d8d8, vx: Math.cos(a) * s, vz: Math.sin(a) * s, vy: 1 + Math.random() * 3, g: 9, life: 0.45, s0: 0.1, s1: 0.06, a: 1 }); } }
  smoke(dt) {
    const { c } = this, p = c.player, at = (key, x, y, z, yaw, d, hl) => { if (d <= SMOKE) return; const t = (this.clouds.get(key) || 0) - dt; if (t > 0) { this.clouds.set(key, t); return; } this.clouds.set(key, d > DEAD ? 0.13 : 0.32); const f = hl * 0.72; this.puff(x - Math.sin(yaw) * f + (Math.random() - 0.5) * 0.5, y + 0.9, z - Math.cos(yaw) * f + (Math.random() - 0.5) * 0.5, { col: d > DEAD ? 0x3a3a3c : 0xb9bcc0, vx: (Math.random() - 0.5) * 0.4, vz: (Math.random() - 0.5) * 0.4 }); };
    if (this.driving && VEHICLES[p.vehicle]) at('me', p.pos.x, p.pos.y, p.pos.z, p.yaw, c.park.damage(p.vehicle), VEHICLES[p.vehicle].car ? 2.2 : 0.6); for (const [k, m] of c.park.models) if (m.pose && m.pose.d > SMOKE && Math.hypot(m.pose.x - p.pos.x, m.pose.z - p.pos.z) < 45) at(k, m.pose.x, m.pose.y, m.pose.z, m.pose.yaw, m.pose.d * 0.999, VEHICLES[m.pose.id].car ? 2.2 : 0.6);
    for (const q of this.puffs) { if (!q.visible) continue; const u = q.userData; u.t += dt; if (u.t >= u.life) { q.visible = false; continue; } u.vy -= u.g * dt; q.position.x += u.vx * dt; q.position.y = Math.max(0.05, q.position.y + u.vy * dt); q.position.z += u.vz * dt; const k = u.t / u.life; q.scale.setScalar(u.s0 + (u.s1 - u.s0) * k); q.material.opacity = u.a * (1 - k); }
  }
  clear() { this.on = null; this.list = []; this.was = null; this.past.clear(); this.show(0, false); }
}
