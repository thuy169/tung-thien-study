// Where the vehicles of the players stand. Nothing appears out of nowhere: a vehicle stays where its owner got off and comes back only by being driven along the streets
// (bring.js). settings.cars = { [id]: { s: state, … } }, kept like petrol and wallet (this device, account);
//   s 'p' parked at x, z, a (yaw), y · 'g' bought, never placed yet · 'u' in use, x, z, a = last known place · 'r' on its way: r = run of bring.js
import { VEHICLES, VEHICLE_BY_CODE, makeVehicle } from './traffic.js';
import { body, local, shapeOf } from './bodies.js';
import { loadNet, ready, route, lane } from './roadnet.js';
import { DEALER, planOf, pose } from './bring.js';
import { BRING } from './carcfg.js';

const SEE = 170, num = (v, m = 2e4) => Number.isFinite(v) && Math.abs(v) <= m, cm = (v) => Math.round(v * 100) / 100;
const span = (s) => (s < 60 ? `${Math.max(1, Math.round(s))} giây` : `${Math.floor(s / 60)} phút ${String(Math.round(s % 60)).padStart(2, '0')}`), metres = (d) => (d < 1000 ? `${Math.round(d / 10) * 10} m` : `${(d / 1000).toFixed(1).replace('.', ',')} km`);
/** A run as it comes from storage or from another player, or null. */
export function cleanRun(r, id) { return r && r.k === 'bring' && [r.f, r.to].every(p => Array.isArray(p) && p.length === 3 && p.every(v => num(v))) && num(r.t, 1e14) ? { k: 'bring', id, f: r.f, to: r.to, t: r.t, h: num(r.h, 1e9) ? r.h : 0 } : null; }

export class CarPark {
  /** c: { scene, settings, save(), send(type, msg), player, world, toast, vnd, free(), charge(n), audio(), owned(): ids } */
  constructor(c) { this.c = c; this.models = new Map(); this.others = new Map(); this.dirty = 0; this.sentT = 0; this.last = ''; this.scan = 0; this.pace = new Map(); this.runs = new WeakMap(); this.told = new WeakSet(); const f = () => this.flush(); addEventListener('pagehide', f, { capture: true }); document.addEventListener('visibilitychange', () => { if (document.hidden) f(); }, { capture: true }); loadNet().catch(() => {}); }
  get all() { const s = this.c.settings; return s.cars && typeof s.cars === 'object' && !Array.isArray(s.cars) ? s.cars : (s.cars = {}); }
  rec(id) {
    const q = this.all, r = q[id]; if (!r || typeof r !== 'object') return (q[id] = { s: 'g' });
    if ('d' in r || 'rp' in r) { delete r.d; delete r.rp; } if (r.s === 'r' && r.r?.k === 'tow' && Array.isArray(r.r.f)) { [r.x, r.z, r.a] = r.r.f; r.y = 0; r.s = 'p'; delete r.r; }      // from the days when vehicles got dents and were towed (24 December 2026)
    if (r.s === 'r' && !cleanRun(r.r, id)) r.s = 'g'; if ((r.s === 'p' || r.s === 'u') && ![r.x, r.z, r.a].every(v => num(v))) r.s = 'g'; return r;
  }
  /** The run of a vehicle that is on its way, ready for pose(). (Kept beside the record: that one is saved.) */
  runOf(r, id) { if (r.run) return r.run; let q = this.runs.get(r.r); if (!q && r.r && (q = cleanRun(r.r, id))) this.runs.set(r.r, q); return q || null; }
  touch(now = false) { this.dirty ||= performance.now(); if (now) this.flush(); }
  flush() { const p = this.c.player; if (p.bike && VEHICLES[p.vehicle] && this.inUse) this.where(p.vehicle); if (!this.dirty) return; this.dirty = 0; this.c.save(); }

  // ---------------------------------------------------------------- getting on and off
  where(id) { const p = this.c.player, r = this.rec(id), k = [p.pos.x, p.pos.z, p.yaw].map(cm); if (r.x !== k[0] || r.z !== k[1] || r.a !== k[2]) { [r.x, r.z, r.a] = k; r.y = cm(p.pos.y); this.dirty ||= performance.now(); } }
  /** The owner gets on: from now on the vehicle moves with him. */
  take(id) { const r = this.rec(id); if (r.s === 'r') return null; const at = r.s === 'p' ? { x: r.x, y: r.y || 0, z: r.z, yaw: r.a } : null; r.s = 'u'; this.inUse = id; this.touch(true); return at; }
  /** The owner gets off here: here it stays. */
  leave(id, pos, yaw) { const r = this.rec(id); Object.assign(r, { s: 'p', x: cm(pos.x), z: cm(pos.z), y: cm(pos.y || 0), a: Math.round(yaw * 1000) / 1000 }); this.inUse = ''; this.touch(true); this.tell(); return r; }
  /** It is no longer his (the police took it away). */
  drop(id) { delete this.all[id]; if (this.inUse === id) this.inUse = ''; this.touch(true); }
  /** Own vehicle beside the player: something for the E key, or null. */
  near(pos, fwd) {
    let best = null, bd = 1e9; for (const id of this.c.owned()) { const r = this.all[id]; if (!r || r.s !== 'p' || Math.abs((r.y || 0) - pos.y) > 1) continue; const b = this.bodyOf(id, r), [a, l] = local(b, pos.x, pos.z), d = Math.hypot(Math.max(0, Math.abs(a) - b.hl), Math.max(0, Math.abs(l) - b.hw)), look = (b.x - pos.x) * fwd.x + (b.z - pos.z) * fwd.z; if (d < 1.5 && look > -0.4 && d < bd) { bd = d; best = { id, r }; } }
    return best && { type: 'car', car: best.id, pos: { x: best.r.x, y: best.r.y || 0, z: best.r.z }, label: `Lên ${VEHICLES[best.id].name.toLowerCase()} của bạn` };
  }

  // ---------------------------------------------------------------- somebody brings it
  /** Metres that a vehicle has to stop before the end of its way because others stand there already. */
  short(id, L) {
    const len = (k) => shapeOf(k).L, l = []; for (const [k, r] of [...this.c.owned().filter(o => o !== id).map(o => [o, this.all[o]]), ...[...this.others.values()].flat().map(r => [r.id, r])]) { if (r?.s === 'p') l.push([r.x, r.z, len(k)]); else if (r?.s === 'r') { const q = this.runOf(r, k), p = q && planOf(q), e = p && p.D.stand(p.D.L); if (e) l.push([e.x, e.z, len(k)]); } }
    const p = this.c.player; if (p.bike && VEHICLES[p.vehicle] && p.vehicle !== id) l.push([p.pos.x, p.pos.z, len(p.vehicle)]); let c = 0; const max = Math.min(80, L.length - 25), m = len(id); while (c < max) { const q = L[L.length - 1 - c]; if (!l.some(o => Math.hypot(o[0] - q[0], o[1] - q[1]) < (o[2] + m) / 2 + 1.2)) break; c++; } return Math.max(0, c);
  }
  /** Somebody drives the vehicle to where the player stands now. fresh: it has never stood anywhere (just bought): the dealer sets out not far away. */
  async bring(id, fresh = false) {
    const { c } = this, r = this.rec(id), pos = c.player.pos; try { await loadNet(); } catch { c.toast('Chưa gọi được tài xế, kiểm tra mạng rồi thử lại nhé.', 'bad'); return false; } if (r.s === 'r' || r.s === 'u') return false;
    if (r.s === 'p' && Math.hypot(r.x - pos.x, r.z - pos.z) < 45) { c.toast(`🚗 Xe đang đỗ ngay gần bạn, cách ${metres(Math.max(10, Math.hypot(r.x - pos.x, r.z - pos.z)))}. Xem chấm tím trên bản đồ nhỏ.`); return false; }
    let f = [r.x, r.z, r.a]; if (r.s !== 'p') { const w = route(DEALER, pos); if (!w) { c.toast('🛣️ Chỗ bạn đứng không có đường cho xe tới. Ra gần đường rồi gọi nhé.', 'bad', 5000); return false; } const L = lane(w), i = Math.max(0, L.length - 350), j = Math.min(L.length - 1, i + 2); f = [...L[i], Math.atan2(-(L[j][0] - L[i][0]), -(L[j][1] - L[i][1]))]; }
    const way = route({ x: f[0], z: f[1] }, pos), run = way && { k: 'bring', id, f: f.map(cm), to: [pos.x, pos.z, this.short(id, lane(way))].map(cm), t: Date.now(), h: 0 }, p = run && planOf(run); if (!p) { c.toast('🛣️ Không có đường cho xe chạy từ chỗ đỗ tới đây. Ra gần đường rồi gọi nhé.', 'bad', 5000); return false; }
    Object.assign(r, { s: 'r', r: { k: 'bring', f: run.f, to: run.to, t: run.t, h: 0 } }); this.touch(true);
    if (!fresh) c.charge(BRING.fee); c.audio()?.pop?.(); c.toast(`${VEHICLES[id].icon} ${fresh ? 'Đại lý' : 'Tài xế'} đang lái <b>${VEHICLES[id].name}</b> tới chỗ bạn: ${metres(p.L)}, khoảng <b>${span(p.T)}</b>.${fresh ? '' : ` Tiền công ${c.vnd(BRING.fee)}.`} Xe sẽ dừng ở mép đường gần bạn nhất.`, 'ok', 8000); return true;
  }

  // ---------------------------------------------------------------- every frame
  bodyOf(id, r, more = {}) { return body(id, r.x, r.z, r.a, { y: r.y || 0, key: 'own:' + id, own: id, who: 'car', ...more }); }
  model(key, id, tick) { let m = this.models.get(key); if (!m) { const q = makeVehicle(id); q.g.rotation.order = 'YXZ'; m = { ...q, id }; this.models.set(key, m); this.c.scene.add(q.g); } m.on = tick; return m; }
  put(m, q, y, roll) { const g = m.g; if (m.at) { const d = Math.hypot(q.x - m.at[0], q.z - m.at[1]); if (d < 4) for (const w of m.wheels || []) w.rotation.x -= d / (m.r || 0.32); } m.at = [q.x, q.z]; g.position.set(q.x, y, q.z); g.rotation.set(0, q.yaw, roll); }
  update(dt) {
    const { c } = this, me = c.player.pos, now = Date.now(), tick = ++this.scan, seen = (x, z) => Math.hypot(x - me.x, z - me.z) < SEE;
    if (!ready() && tick % 600 === 0) loadNet().catch(() => {}); if (this.inUse && (!c.player.bike || c.player.vehicle !== this.inUse)) this.inUse = c.player.bike && VEHICLES[c.player.vehicle] ? c.player.vehicle : ''; if (this.inUse && tick % 60 === 0) this.where(this.inUse);
    const one = (key, id, r, mine) => {
      let x = r.x, z = r.z, yaw = r.a, v = 0; if (r.s === 'r') {
        if (!ready()) return; const run = this.runOf(r, id), q = run && pose(run, now); if (!q) { if (mine) { if (r.r?.f) { [r.x, r.z, r.a] = r.r.f; r.s = 'p'; } else r.s = 'g'; delete r.r; this.touch(); } return; }
        ({ x, z, yaw, v } = q); if (q.done && mine) { if (!this.told.has(r.r)) this.arrived(id, r, q); r.x = cm(x); r.z = cm(z); r.a = yaw; r.y = c.world.heightAt(x, z, 3); r.s = 'p'; delete r.r; this.touch(true); this.tell(); }
      }
      if (!num(x) || !seen(x, z)) return; const m = this.model(key, id, tick), y = r.s === 'r' ? c.world.heightAt(x, z, 3) : r.y || 0; this.put(m, { x, z, yaw }, y, VEHICLES[id].car || v > 0.3 ? 0 : 0.1); m.pose = { x, z, yaw, y, vp: v, v: v * (this.pace.get(key) ?? 1), run: r.s === 'r', id, mine };
    };
    for (const id of c.owned()) { if (!this.all[id]) continue; const r = this.rec(id); if (r.s === 'u' && id !== this.inUse) { r.s = 'p'; this.rec(id); this.touch(); } if (r.s === 'p' || r.s === 'r') one('own:' + id, id, r, true); }
    for (const [pid, l] of this.others) for (const r of l) one('o' + pid + ':' + r.id, r.id, r, false);
    for (const [k, m] of this.models) if (m.on !== tick) { c.scene.remove(m.g); this.models.delete(k); }
    if (this.dirty && performance.now() - this.dirty > 15000) this.flush(); if ((this.sentT -= dt) <= 0) { this.sentT = 0.7; this.tell(); }
  }
  arrived(id, r, q) { this.told.add(r.r); const { c } = this, V = VEHICLES[id]; c.toast(`${V.icon} <b>${V.name}</b> đã tới, đang đỗ cách bạn ${metres(Math.max(10, Math.hypot(q.x - c.player.pos.x, q.z - c.player.pos.z)))}.`, 'ok', 6000); c.audio()?.pop?.(); }
  /** Bodies of everything that stands or drives here, except what traffic.js and jtraffic.js look after. (vp: the speed of the plan, vx / vz: what is left of it while it waits behind somebody) */
  bodies(out = []) { for (const [key, m] of this.models) { const p = m.pose; if (!p || m.on !== this.scan) continue; out.push(body(p.id, p.x, p.z, p.yaw, { y: p.y, vp: p.vp, key, who: 'car', own: p.mine ? p.id : '', run: p.run, pid: p.mine ? 0 : +key.slice(1).split(':')[0], vx: -Math.sin(p.yaw) * p.v, vz: -Math.cos(p.yaw) * p.v })); } return out; }
  /** A parked vehicle was hit and slides a little. */
  shove(id, dx, dz, da = 0) { const r = this.all[id]; if (!r || r.s !== 'p') return; const l = Math.hypot(dx, dz), e = shapeOf(id).L / 2; if (l > 0 && this.c.world.coll?.pointBlocked(r.x + dx + dx / l * e * 0.6, (r.y || 0) + 0.8, r.z + dz + dz / l * e * 0.6, 0.2)) return; r.x = cm(r.x + dx); r.z = cm(r.z + dz); r.a += da; this.touch(); }
  /** The driver waits behind somebody: everything of this run happens so much later. */
  delay(key, sec) { if (!(sec > 0) || !key.startsWith('own:')) return; const id = key.split(':')[1], r = this.all[id], q = r && r.s === 'r' && this.runOf(r, id); if (!q) return; q.h += sec * 1000; r.r.h = Math.round(q.h); this.dirty ||= performance.now(); }
  /** Points for the small map. */
  dots() { const out = []; for (const id of this.c.owned()) { const r = this.all[id]; if (r?.s === 'p') out.push({ x: r.x, z: r.z, mine: true }); else if (r?.s === 'r' && ready()) { const q = this.runOf(r, id), m = q && pose(q); if (m) out.push({ x: m.x, z: m.z, mine: true }); } } for (const l of this.others.values()) for (const r of l) if (r.s === 'p') out.push({ x: r.x, z: r.z, mine: false }); return out; }

  // ---------------------------------------------------------------- the others
  /** What the others have to know: every vehicle of mine that stands or is on its way: [code, x, z, yaw, 0, y, run?]. */
  tell(force = false) { const l = []; for (const id of this.c.owned()) { const r = this.all[id]; if (!r || l.length >= 60) continue; if (r.s === 'p') l.push([VEHICLES[id].code, r.x, r.z, r.a, 0, r.y || 0]); else if (r.s === 'r' && r.r) l.push([VEHICLES[id].code, 0, 0, 0, 0, 0, { ...r.r, h: Math.round((r.r.h || 0) / 500) * 500 }]); } const s = JSON.stringify(l); if (s !== this.last || force) { this.last = s; this.c.send('cars', { l }); } }
  hear(pid, l) {
    const was = new Map((this.others.get(pid) || []).map(r => [r.id, r])), list = []; for (const q of Array.isArray(l) ? l.slice(0, 60) : []) { const id = VEHICLE_BY_CODE[q?.[0]]; if (!id || !q.slice(1, 6).every(v => num(v))) continue; const run = q[6] ? cleanRun(q[6], id) : null, old = was.get(id); if (q[6] && !run) continue; if (run && old?.run && old.run.t === run.t) { old.run.h = run.h; list.push(old); } else list.push(run ? { id, s: 'r', r: run, run } : { id, s: 'p', x: q[1], z: q[2], a: q[3], y: q[5] }); }
    if (list.length) this.others.set(pid, list); else this.others.delete(pid);
  }
  gone(pid) { this.others.delete(pid); }
  clear() { for (const m of this.models.values()) this.c.scene.remove(m.g); this.models.clear(); this.others.clear(); this.pace.clear(); this.last = ''; this.flush(); }

  // ---------------------------------------------------------------- the list of vehicles (X)
  /** One line about where a vehicle is. */
  status(id) { const r = this.rec(id), p = this.c.player.pos; if (r.s === 'u') return 'bạn đang đi'; if (r.s === 'g') return 'chưa lấy xe'; if (r.s === 'r') { const run = this.runOf(r, id), q = ready() && run && pose(run); return '🧑‍✈️ tài xế đang lái tới' + (q ? `, còn ${span(q.left)}` : ''); } return `đỗ cách ${metres(Math.hypot(r.x - p.x, r.z - p.z))}`; }
  button(id) { const s = this.rec(id).s; return s === 'r' || s === 'u' ? '' : `<button class="btn small" data-veh="${id}">📣 Gọi tài xế lái tới</button>`; }
}
