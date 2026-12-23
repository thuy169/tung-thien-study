// Where the vehicles of the players stand. Nothing appears out of nowhere: a vehicle stays where its owner got off, keeps its dents, and comes back only by being
// driven or towed along the streets (tow.js). settings.cars = { [id]: { d: damage %, s: state, … } }, kept like petrol and wallet (this device, account);
//   s 'p' parked at x, z, a (yaw), y · 'g' in the garage, never placed yet · 'u' in use, x, z, a = last known place · 'r' on its way: r = run of tow.js · rp: the workshop is done at that time (ms)
import { VEHICLES, VEHICLE_BY_CODE, makeVehicle } from './traffic.js';
import { modal, show } from './rooms.js';
import { body, local, shapeOf } from './bodies.js';
import { loadNet, ready, route, lane } from './roadnet.js';
import { SLOTS, GARAGE, atGarage, planOf, pose, clock, makeTow, cabin } from './tow.js';
import { DEAD, repairCost, towCost, BRING, REPAIR_TIME } from './carcfg.js';

const SEE = 170, num = (v, m = 2e4) => Number.isFinite(v) && Math.abs(v) <= m;
const clock2 = (s) => (s < 60 ? `${Math.max(1, Math.round(s))} giây` : `${Math.floor(s / 60)} phút ${String(Math.round(s % 60)).padStart(2, '0')}`), metres = (d) => (d < 1000 ? `${Math.round(d / 10) * 10} m` : `${(d / 1000).toFixed(1).replace('.', ',')} km`);
/** A run as it comes from storage or from another player, or null. */
export function cleanRun(r, id) { return r && (r.k === 'tow' || r.k === 'bring') && [r.f, r.to].every(p => Array.isArray(p) && p.length === 3 && p.every(v => num(v))) && num(r.t, 1e14) ? { k: r.k, id, f: r.f, to: r.to, t: r.t, h: num(r.h, 1e9) ? r.h : 0 } : null; }

export class CarPark {
  /** c: { scene, settings, save(), send(type, msg), player, world, toast, vnd, free(), charge(n), audio(), owned(): ids, setVehicle(id), onOpen(), onClose(), out(): in the open air? } */
  constructor(c) { this.c = c; this.models = new Map(); this.others = new Map(); this.dirty = 0; this.sentT = 0; this.last = ''; this.trucks = []; this.riding = null; this.scan = 0; this.pace = new Map(); this.runs = new WeakMap(); this.told = new WeakSet(); const f = () => this.flush(); addEventListener('pagehide', f, { capture: true }); document.addEventListener('visibilitychange', () => { if (document.hidden) f(); }, { capture: true }); loadNet().catch(() => {}); }
  get all() { const s = this.c.settings; return s.cars && typeof s.cars === 'object' && !Array.isArray(s.cars) ? s.cars : (s.cars = {}); }
  rec(id) { const q = this.all; const r = q[id]; if (!r || typeof r !== 'object') return (q[id] = { d: 0, s: 'g' }); if (r.s === 'r' && !cleanRun(r.r, id)) r.s = 'g'; if ((r.s === 'p' || r.s === 'u') && ![r.x, r.z, r.a].every(v => num(v))) r.s = 'g'; r.d = num(r.d, 1e6) ? Math.max(0, Math.min(100, r.d)) : 0; return r; }
  /** The run of a vehicle that is on its way, ready for pose(). (Kept beside the record: that one is saved.) */
  runOf(r, id) { if (r.run) return r.run; let q = this.runs.get(r.r); if (!q && r.r && (q = cleanRun(r.r, id))) this.runs.set(r.r, q); return q || null; }
  damage(id) { return VEHICLES[id] ? this.rec(id).d : 0; }
  dead(id) { return this.damage(id) > DEAD; }
  touch(now = false) { this.dirty ||= performance.now(); if (now) this.flush(); }
  flush() { const p = this.c.player; if (p.bike && VEHICLES[p.vehicle] && this.inUse) this.where(p.vehicle); if (!this.dirty) return; this.dirty = 0; this.c.save(); }
  hurt(id, d) { if (!VEHICLES[id] || !(d > 0)) return 0; const r = this.rec(id), was = r.d; r.d = Math.round(Math.min(100, r.d + d) * 10) / 10; if (r.d !== was) this.touch(); return r.d - was; }

  // ---------------------------------------------------------------- getting on and off
  where(id) { const p = this.c.player, r = this.rec(id), k = [p.pos.x, p.pos.z, p.yaw].map(v => Math.round(v * 100) / 100); if (r.x !== k[0] || r.z !== k[1] || r.a !== k[2]) { [r.x, r.z, r.a] = k; r.y = Math.round(p.pos.y * 100) / 100; this.dirty ||= performance.now(); } }
  /** The owner gets on: from now on the vehicle moves with him. */
  take(id) { const r = this.rec(id); if (r.s === 'r' || r.rp) return null; const at = r.s === 'p' ? { x: r.x, y: r.y || 0, z: r.z, yaw: r.a } : null; r.s = 'u'; this.inUse = id; this.touch(true); return at; }
  /** The owner gets off here: here it stays. */
  leave(id, pos, yaw) { const r = this.rec(id); Object.assign(r, { s: 'p', x: Math.round(pos.x * 100) / 100, z: Math.round(pos.z * 100) / 100, y: Math.round((pos.y || 0) * 100) / 100, a: Math.round(yaw * 1000) / 1000 }); this.inUse = ''; this.touch(true); this.tell(); return r; }
  /** It is no longer his (the police took it away). */
  drop(id) { delete this.all[id]; if (this.inUse === id) this.inUse = ''; this.touch(true); }
  /** Own vehicle beside the player: something for the E key, or null. */
  near(pos, fwd) {
    let best = null, bd = 1e9; for (const id of this.c.owned()) { const r = this.all[id]; if (!r || r.s !== 'p' || Math.abs((r.y || 0) - pos.y) > 1) continue; const b = this.bodyOf(id, r), [a, l] = local(b, pos.x, pos.z), ea = Math.max(0, Math.abs(a) - b.hl), el = Math.max(0, Math.abs(l) - b.hw), d = Math.hypot(ea, el), look = ((b.x - pos.x) * fwd.x + (b.z - pos.z) * fwd.z); if (d < 1.5 && look > -0.4 && d < bd) { bd = d; best = { id, r }; } }
    if (!best) return null; const { id, r } = best, n = VEHICLES[id].name.toLowerCase(); return { type: 'car', car: id, pos: { x: r.x, y: r.y || 0, z: r.z }, label: r.rp ? `Thợ đang sửa ${n}…` : r.d > DEAD ? (atGarage(r.x, r.z) ? `Sửa ${n} (hỏng ${Math.round(r.d)}%)` : `${VEHICLES[id].name} hỏng ${Math.round(r.d)}% – gọi cứu hộ`) : r.d >= 1 && atGarage(r.x, r.z) ? `Sửa hoặc lấy ${n} (hỏng ${Math.round(r.d)}%)` : `Lên ${n} của bạn` };
  }

  // ---------------------------------------------------------------- runs
  /** A free place in the yard of the garage. */
  slot(id) {
    const at = (r) => (r?.s === 'p' ? [r.x, r.z] : r?.s === 'r' && r.r?.k === 'tow' ? r.r.to : null), own = this.c.owned().filter(o => o !== id).map(o => at(this.all[o])), all = [...own, ...[...this.others.values()].flat().map(at)], free = (l) => SLOTS.find(s => !l.some(p => p && Math.hypot(p[0] - s[0], p[1] - s[1]) < 2.2)); return free(all) || free(own) || null;      // (the others can never block the whole yard)
  }
  /** Metres that a vehicle has to stop before the end of its way because others stand there already. */
  short(id, L) {
    const len = (k) => shapeOf(k).L, l = []; for (const [k, r] of [...this.c.owned().filter(o => o !== id).map(o => [o, this.all[o]]), ...[...this.others.values()].flat().map(r => [r.id, r])]) { if (r?.s === 'p') l.push([r.x, r.z, len(k)]); else if (r?.s === 'r') { const q = this.runOf(r, k), p = q && planOf(q); if (p) { const e = q.k === 'tow' ? { x: q.to[0], z: q.to[1] } : p.D.stand(p.D.L); l.push([e.x, e.z, len(k)]); } } }
    const p = this.c.player; if (p.bike && VEHICLES[p.vehicle] && p.vehicle !== id) l.push([p.pos.x, p.pos.z, len(p.vehicle)]); let c = 0; const max = Math.min(80, L.length - 25), m = len(id); while (c < max) { const q = L[L.length - 1 - c]; if (!l.some(o => Math.hypot(o[0] - q[0], o[1] - q[1]) < (o[2] + m) / 2 + 1.2)) break; c++; } return Math.max(0, c);
  }
  start(id, k, f, to) { const r = this.rec(id), run = { k, id, f: f.map(v => Math.round(v * 100) / 100), to: to.map(v => Math.round(v * 100) / 100), t: Date.now(), h: 0 }, p = planOf(run); if (!p) return null; Object.assign(r, { s: 'r', r: { k, f: run.f, to: run.to, t: run.t, h: 0 } }); this.touch(true); return p; }
  async tow(id) {
    const { c } = this, r = this.rec(id); try { await loadNet(); } catch { c.toast('Chưa gọi được cứu hộ, kiểm tra mạng rồi thử lại nhé.', 'bad'); return false; }
    if (r.s !== 'p') return false; if (atGarage(r.x, r.z)) { c.toast('🔧 Xe đang ở ngay gara rồi, lại gần xe nhấn <b>E</b> để sửa.'); return false; } const s = this.slot(id); if (!s) { c.toast('🏚️ Sân gara đã kín xe của bạn. Lấy bớt xe đã sửa xong ra ngoài rồi gọi lại nhé.', 'bad', 6000); return false; }
    const p = this.start(id, 'tow', [r.x, r.z, r.a], s); if (!p) { c.toast('🛻 Xe cứu hộ không có đường tới chỗ này. Hãy đưa xe ra gần đường lớn hơn.', 'bad', 6000); return false; }
    const n = towCost(p.L); c.charge(n); c.audio()?.pop?.(); c.toast(`🛻 <b>Xe cứu hộ đang tới</b>, khoảng ${clock2(p.t1)} nữa. Xe sẽ được kéo ${metres(p.L)} về <b>${GARAGE.name}</b>, tới nơi sau khoảng ${clock2(p.t4)}. Phí kéo xe: ${c.vnd(n)}. Lại gần xe cứu hộ nhấn <b>E</b> để đi cùng.`, 'ok', 10000); return true;
  }
  /** Somebody drives the vehicle to where the player stands now. fresh: it has never stood anywhere (just bought): the dealer sets out not far away. */
  async bring(id, fresh = false) {
    const { c } = this, r = this.rec(id), pos = c.player.pos; try { await loadNet(); } catch { c.toast('Chưa gọi được tài xế, kiểm tra mạng rồi thử lại nhé.', 'bad'); return false; }
    if (r.s === 'r' || r.rp || r.s === 'u') return false; if (r.d > DEAD) { c.toast('🔧 Xe hỏng quá 50%, không chạy được: phải gọi cứu hộ kéo về gara.', 'bad', 6000); return false; }
    if (r.s === 'p' && Math.hypot(r.x - pos.x, r.z - pos.z) < 45) { c.toast(`🚗 Xe đang đỗ ngay gần bạn, cách ${metres(Math.max(10, Math.hypot(r.x - pos.x, r.z - pos.z)))}. Xem chấm tím trên bản đồ nhỏ.`); return false; }
    let f = [r.x, r.z, r.a]; if (r.s !== 'p') { const w = route({ x: SLOTS[0][0], z: SLOTS[0][1] }, pos); if (!w) { c.toast('🛣️ Chỗ bạn đứng không có đường cho xe tới. Ra gần đường rồi gọi nhé.', 'bad', 5000); return false; } const L = lane(w), i = Math.max(0, L.length - 350), j = Math.min(L.length - 1, i + 2); f = [...L[i], Math.atan2(-(L[j][0] - L[i][0]), -(L[j][1] - L[i][1]))]; }
    const way = route({ x: f[0], z: f[1] }, pos), p = way && this.start(id, 'bring', f, [pos.x, pos.z, this.short(id, lane(way))]); if (!p) { c.toast('🛣️ Không có đường cho xe chạy từ chỗ đỗ tới đây. Ra gần đường rồi gọi nhé.', 'bad', 5000); return false; }
    if (!fresh) c.charge(BRING.fee); c.audio()?.pop?.(); c.toast(`${VEHICLES[id].icon} ${fresh ? 'Đại lý' : 'Tài xế'} đang lái <b>${VEHICLES[id].name}</b> tới chỗ bạn: ${metres(p.L)}, khoảng <b>${clock2(p.T)}</b>.${fresh ? '' : ` Tiền công ${c.vnd(BRING.fee)}.`} Xe sẽ dừng ở mép đường gần bạn nhất.`, 'ok', 8000); return true;
  }
  repair(id) {
    const { c } = this, r = this.rec(id), n = repairCost(id, r.d); if (!(r.d > 0) || r.rp || !(r.s === 'p' || r.s === 'u') || !atGarage(r.s === 'u' ? c.player.pos.x : r.x, r.s === 'u' ? c.player.pos.z : r.z)) return false;
    if (c.free() < n) { c.audio()?.wrong?.(); c.toast(`💸 Sửa xe hết ${c.vnd(n)}, ví của bạn chưa đủ. Trả lời đúng câu hỏi (Tab) để kiếm thêm nhé!`, 'bad', 6000); return false; }
    c.charge(n); if (r.s === 'u') c.getOff(); r.rp = Date.now() + REPAIR_TIME * 1000; this.touch(true); c.audio()?.pump?.(); c.toast(`🔧 Thợ bắt đầu sửa <b>${VEHICLES[id].name}</b>, hết ${c.vnd(n)}. Đợi khoảng ${REPAIR_TIME} giây nhé.`, 'ok', 5000); return true;
  }

  // ---------------------------------------------------------------- every frame
  bodyOf(id, r, more = {}) { return body(id, r.x, r.z, r.a, { y: r.y || 0, key: 'own:' + id, own: id, who: 'car', ...more }); }
  model(key, id, list) { let m = this.models.get(key); if (!m) { const q = id === 'tow' ? makeTow() : makeVehicle(id); q.g.rotation.order = 'YXZ'; m = { ...q, id, s: null }; this.models.set(key, m); this.c.scene.add(q.g); } m.on = list; return m; }
  put(m, q, dt, y, tilt = 0, roll = 0) { const g = m.g; if (m.at) { const d = Math.hypot(q.x - m.at[0], q.z - m.at[1]); if (d < 4) for (const w of m.wheels || []) w.rotation.x -= d / (m.r || 0.32); } m.at = [q.x, q.z]; g.position.set(q.x, y, q.z); g.rotation.set(tilt, q.yaw, roll); }
  update(dt) {
    const { c } = this, me = c.player.pos, now = Date.now(), tick = ++this.scan; this.trucks.length = 0; const seen = (x, z) => Math.hypot(x - me.x, z - me.z) < SEE;
    if (!ready() && tick % 600 === 0) loadNet().catch(() => {}); if (this.inUse && (!c.player.bike || c.player.vehicle !== this.inUse)) this.inUse = c.player.bike && VEHICLES[c.player.vehicle] ? c.player.vehicle : ''; if (this.inUse && tick % 60 === 0) this.where(this.inUse);
    const one = (key, id, r, mine) => {
      let x = r.x, z = r.z, yaw = r.a, lift = 0, speed = 0; if (r.s === 'r') {
        if (!ready()) return; const run = this.runOf(r, id), q = run && pose(run, now); if (!q) { if (mine) { if (r.r?.f) { [r.x, r.z, r.a] = r.r.f; r.s = 'p'; } else r.s = 'g'; delete r.r; this.touch(); } return; }
        if (q.phase === 'done' || q.phase === 'leave') { if (mine && !this.told.has(r.r)) this.arrived(id, r, run, q); if (q.phase === 'done' && mine) { r.x = q.car.x; r.z = q.car.z; r.a = q.car.yaw; r.y = c.world.heightAt(r.x, r.z, 3); r.s = 'p'; delete r.r; this.touch(true); this.tell(); } }
        ({ x, z, yaw, lift } = q.car); speed = q.car.v || 0; if (q.truck && (seen(q.truck.x, q.truck.z) || this.riding === key + ':tow')) { const T = this.model(key + ':tow', 'tow', tick), y = c.world.heightAt(q.truck.x, q.truck.z, 3); this.put(T, q.truck, dt, y); T.beacon.visible = Math.floor(now / 260) % 2 === 0; this.trucks.push({ key: key + ':tow', mine, id, run, phase: q.phase, left: q.left, ...q.truck, vp: q.truck.v, v: q.truck.v * (this.pace.get(key + ':tow') ?? 1), y }); }
      }
      if (!num(x) || !seen(x, z)) return; const m = this.model(key, id, tick), y = r.s === 'r' ? c.world.heightAt(x, z, 3) : r.y || 0, car = VEHICLES[id].car, broken = r.d > DEAD; this.put(m, { x, z, yaw }, dt, y + (lift ? lift * 0.22 : 0), lift ? lift * 0.11 : 0, car ? (broken && !lift ? 0.035 : 0) : lift || speed > 0.3 ? 0 : 0.1); m.pose = { x, z, yaw, y, vp: speed, v: speed * (this.pace.get(key + ':tow') ?? this.pace.get(key) ?? 1), d: r.d, run: r.s === 'r', id, mine };
    };
    for (const id of c.owned()) { const r = this.all[id]; if (!r) continue; if (r.s === 'u' && id !== this.inUse) { r.s = 'p'; this.rec(id); this.touch(); } if (r.rp > now + REPAIR_TIME * 1000) r.rp = now + REPAIR_TIME * 1000; if (r.rp && now >= r.rp) { delete r.rp; r.d = 0; this.touch(true); c.audio()?.correct?.(); c.toast(`✨ <b>${VEHICLES[id].name}</b> đã sửa xong, như mới!`, 'ok', 5000); } if (r.s === 'p' || r.s === 'r') one('own:' + id, id, r, true); }
    for (const [pid, l] of this.others) for (const r of l) one('o' + pid + ':' + r.id, r.id, r, false);
    for (const [k, m] of this.models) if (m.on !== tick) { c.scene.remove(m.g); this.models.delete(k); }
    if (this.dirty && performance.now() - this.dirty > 15000) this.flush(); if ((this.sentT -= dt) <= 0) { this.sentT = 0.7; this.tell(); }
    if (this.riding && !this.trucks.some(t => t.key === this.riding && t.phase !== 'leave')) { if (c.player.ride) c.offTruck(); this.riding = null; }
  }
  arrived(id, r, run, q) { this.told.add(r.r); const { c } = this, V = VEHICLES[id]; if (run.k === 'tow') c.toast(`🛻 <b>${V.name}</b> đã được kéo về <b>${GARAGE.name}</b>. Tới đó, lại gần xe nhấn <b>E</b> để sửa: ${c.vnd(repairCost(id, r.d))}.`, 'ok', 9000); else c.toast(`${V.icon} <b>${V.name}</b> đã tới, đang đỗ cách bạn ${metres(Math.max(10, Math.hypot(q.car.x - c.player.pos.x, q.car.z - c.player.pos.z)))}.`, 'ok', 6000); c.audio()?.pop?.(); }
  /** Bodies of everything that stands or drives here, except what traffic.js and jtraffic.js look after. */
  bodies(out = []) {
    for (const [key, m] of this.models) { const p = m.pose; if (!p || m.on !== this.scan || m.id === 'tow') continue; const own = p.mine ? p.id : ''; out.push(body(p.id, p.x, p.z, p.yaw, { y: p.y, d: p.d, vp: p.vp, key, who: 'car', own, run: p.run, pid: own ? 0 : +key.slice(1).split(':')[0], vx: -Math.sin(p.yaw) * (p.v || 0), vz: -Math.cos(p.yaw) * (p.v || 0) })); }
    for (const t of this.trucks) out.push(body('tow', t.x, t.z, t.yaw, { y: t.y, key: t.key, who: 'tow', run: true, vp: t.vp, vx: -Math.sin(t.yaw) * t.v, vz: -Math.cos(t.yaw) * t.v })); return out;
  }
  /** A parked vehicle was hit and slides a little. */
  shove(id, dx, dz, da = 0) { const r = this.all[id]; if (!r || r.s !== 'p') return; const l = Math.hypot(dx, dz), e = shapeOf(id).L / 2; if (l > 0 && this.c.world.coll?.pointBlocked(r.x + dx + dx / l * e * 0.6, (r.y || 0) + 0.8, r.z + dz + dz / l * e * 0.6, 0.2)) return; r.x = Math.round((r.x + dx) * 100) / 100; r.z = Math.round((r.z + dz) * 100) / 100; r.a += da; this.touch(); }
  /** The truck stands behind somebody: everything of this run happens so much later. */
  delay(key, sec) { if (!(sec > 0)) return; const id = key.split(':')[1], r = key.startsWith('own:') && this.all[id]; const q = r && r.s === 'r' && this.runOf(r, id); if (!q) return; q.h += sec * 1000; r.r.h = Math.round(q.h); this.dirty ||= performance.now(); }

  /** Points for the small map. */
  dots() { const out = []; for (const id of this.c.owned()) { const r = this.all[id]; if (r?.s === 'p') out.push({ x: r.x, z: r.z, mine: true, bad: r.d > DEAD }); else if (r?.s === 'r' && ready()) { const q = this.runOf(r, id), m = q && pose(q); if (m) { out.push({ x: m.car.x, z: m.car.z, mine: true, bad: r.d > DEAD }); if (m.truck) out.push({ x: m.truck.x, z: m.truck.z, tow: true, mine: true }); } } } for (const l of this.others.values()) for (const r of l) if (r.s === 'p') out.push({ x: r.x, z: r.z, mine: false }); return out; }

  // ---------------------------------------------------------------- the truck gives a lift
  nearTruck(pos) { let best = null, bd = 3.4; for (const t of this.trucks) { if (t.phase === 'leave') continue; const d = Math.hypot(t.x - pos.x, t.z - pos.z); if (d < bd && Math.abs(t.v || 0) < 1.5) { bd = d; best = t; } } return best; }
  seat() { const t = this.trucks.find(q => q.key === this.riding); return t ? cabin(t) : null; }

  // ---------------------------------------------------------------- the others
  /** What the others have to know: every vehicle of mine that stands or is on its way. */
  tell(force = false) { const l = []; for (const id of this.c.owned()) { const r = this.all[id]; if (!r || l.length >= 60) continue; if (r.s === 'p') l.push([VEHICLES[id].code, r.x, r.z, r.a, Math.round(r.d), r.y || 0]); else if (r.s === 'r' && r.r) l.push([VEHICLES[id].code, 0, 0, 0, Math.round(r.d), 0, { ...r.r, h: Math.round((r.r.h || 0) / 500) * 500 }]); } const s = JSON.stringify(l); if (s !== this.last || force) { this.last = s; this.c.send('cars', { l }); } }
  hear(pid, l) {
    const was = new Map((this.others.get(pid) || []).map(r => [r.id, r])), list = []; for (const q of Array.isArray(l) ? l.slice(0, 60) : []) { const id = VEHICLE_BY_CODE[q?.[0]]; if (!id || !q.slice(1, 6).every(v => num(v))) continue; const run = q[6] ? cleanRun(q[6], id) : null, old = was.get(id); if (q[6] && !run) continue; if (run && old?.run && old.run.t === run.t) { old.run.h = run.h; old.d = q[4]; list.push(old); } else list.push(run ? { id, s: 'r', r: run, run, d: q[4] } : { id, s: 'p', x: q[1], z: q[2], a: q[3], d: q[4], y: q[5] }); }
    if (list.length) this.others.set(pid, list); else this.others.delete(pid);
  }
  gone(pid) { this.others.delete(pid); }
  clear() { for (const m of this.models.values()) this.c.scene.remove(m.g); this.models.clear(); this.others.clear(); this.trucks.length = 0; this.riding = null; this.last = ''; this.flush(); }

  // ---------------------------------------------------------------- windows
  /** One line about where a vehicle is, for the garage list. */
  status(id) {
    const r = this.rec(id), p = this.c.player.pos, dmg = r.d >= 1 ? ` · <span style="color:${r.d > DEAD ? '#ff6b81' : '#ffbe3c'}">🔧 hỏng ${Math.round(r.d)}%</span>` : ''; if (r.rp) return '🔧 thợ đang sửa'; if (r.s === 'u') return 'bạn đang đi' + dmg; if (r.s === 'g') return 'ở gara, chưa lấy ra' + dmg;
    if (r.s === 'r') { const run = this.runOf(r, id), q = ready() && run && pose(run); return (run?.k === 'tow' ? '🛻 đang được kéo về gara' : '🧑‍✈️ tài xế đang lái tới') + (q ? `, còn ${clock2(q.left)}` : '') + dmg; } return `đỗ cách ${metres(Math.hypot(r.x - p.x, r.z - p.z))}${atGarage(r.x, r.z) ? ' (tại gara)' : ''}` + dmg;
  }
  buttons(id) { const r = this.rec(id), b = (k, t, main) => `<button class="btn small${main ? ' primary' : ''}" data-${k}="${id}">${t}</button>`; if (r.rp || r.s === 'r' || r.s === 'u') return ''; return r.d > DEAD ? (atGarage(r.x, r.z) ? b('fix', '🔧 Sửa') : b('tow', '🛻 Gọi cứu hộ', 1)) : b('veh', '📣 Gọi tài xế lái tới'); }
  /** The vehicle in front of the player: tow it, repair it or get in. */
  open(id, drive) {
    const { c } = this, r = this.rec(id), V = VEHICLES[id], at = atGarage(r.s === 'u' ? c.player.pos.x : r.x, r.s === 'u' ? c.player.pos.z : r.z), dead = r.d > DEAD, el = modal('carModal', '', at ? '🔧 Gara cứu hộ' : '🛻 Gọi cứu hộ'), body = el.querySelector('.act-body'), n = repairCost(id, r.d); el.querySelector('.eyebrow').textContent = `${at ? 'SỬA XE' : 'CỨU HỘ GIAO THÔNG'} · 💰 Ví: ${c.vnd(c.settings.money)}`;
    const len = ready() && !at ? (() => { const w = route({ x: r.x ?? c.player.pos.x, z: r.z ?? c.player.pos.z }, { x: GARAGE.at[0], z: GARAGE.at[1] }); return w ? w.reduce((s, q, i) => s + (i ? Math.hypot(q[0] - w[i - 1][0], q[1] - w[i - 1][1]) : 0), 0) : null; })() : null;
    body.innerHTML = `<div class="fu-top"><span class="fu-ic">${V.icon}</span><div><b>${V.name}</b><small>Hỏng ${Math.round(r.d)}%${dead ? ' · không chạy được nữa' : ''}</small></div></div><div class="fu-bar car-bar${dead ? ' bad' : ''}"><i style="width:${r.d}%"></i><b>${Math.round(r.d)}%</b></div>
      ${at ? `<p>Thợ sửa lại như mới trong khoảng ${REPAIR_TIME} giây. Tiền sửa: <b>${c.vnd(n)}</b>.</p>` : `<p>Xe hỏng quá ${DEAD}% nên phải <b>kéo về ${GARAGE.name}</b> để sửa. Xe cứu hộ tới móc xe rồi kéo đi theo đường thật${len ? `, dài khoảng <b>${metres(len)}</b>` : ''}; bạn có thể ngồi cùng.</p><p>Phí kéo xe: <b>${len ? c.vnd(towCost(len)) : 'tính theo quãng đường'}</b>${c.free() < (len ? towCost(len) : 0) ? ' (ví không đủ thì ghi nợ)' : ''}. Tiền sửa ở gara: khoảng ${c.vnd(n)}.</p>`}
      <div class="sh-foot"><button class="btn" data-no>Để sau</button>${at ? `${dead ? '' : '<button class="btn" data-go>Lên xe</button>'}<button class="btn primary" data-yes${r.d > 0 ? '' : ' disabled'}>Sửa xe · ${c.vnd(n)}</button>` : '<button class="btn primary" data-yes>🛻 Gọi cứu hộ</button>'}</div>`;
    const close = () => { el.classList.add('hidden'); c.onClose(); }; body.querySelector('[data-no]').onclick = close; const go = body.querySelector('[data-go]'); if (go) go.onclick = () => { close(); drive?.(id); };
    body.querySelector('[data-yes]').onclick = () => { close(); if (at) this.repair(id); else { if (this.rec(id).s === 'u') c.getOff(); this.tow(id); } }; show(el, { onOpen: c.onOpen, onClose: c.onClose });
  }
}
export { clock, atGarage, GARAGE };
