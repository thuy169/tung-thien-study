// Traffic police on the streets outside the school: cycling on the wrong side or walking in the roadway is
// whistled at first; whoever goes on is followed by motorbike, stopped, and has to answer a question on traffic rules.
// Each player has their own officer (nothing is sent over the network).
import { EAST_W, ROAD_X, eastAt, eastNear, eastSide, FRONT, front, frontLocal, GATE_Z } from './roads.js';
import { fresh, unseen } from './npc-questions.js';
import { Avatar } from './avatars.js';
import { makePoliceBike } from './traffic.js';
import { PoliceBikes } from './lightbikes.js';
import { modal, show } from './rooms.js';
import { redLight } from './nt/lights.js';
import { CHOTS } from './nt/chotplan.js';

// pedestrian crossings: [road axis, position along it ('z': in front coordinates, see roads.js)] – painted by world.js
export const CROSSINGS = [['z', GATE_Z], ['z', -50], ['z', 58]];
const FINE = 500000;   // game money, taken from the wallet at every arrest
const POST = { x: front(78.7, GATE_Z - 15)[0], z: front(78.7, GATE_Z - 15)[1], yaw: -Math.PI / 2 + FRONT.ry }, HOME = front(83.1, GATE_Z - 16.6);      // (the motorbike: between pavement and asphalt)
const LAW = [
  ['Xe đạp phải đi ở phía nào của đường hai chiều?', ['Bên phải theo chiều đi của mình', 'Bên trái theo chiều đi của mình', 'Giữa đường'], 0, 'Ở Việt Nam mọi xe đi bên phải theo chiều đi của mình, đúng làn và đúng phần đường quy định.'],
  ['Muốn sang đường, người đi bộ nên đi ở đâu?', ['Chỗ nào vắng xe thì chạy qua', 'Vạch kẻ cho người đi bộ, cầu vượt hoặc hầm', 'Đi chéo cho nhanh'], 1, 'Qua đường ở nơi có vạch kẻ, cầu vượt, hầm hoặc đèn tín hiệu, và luôn quan sát xe hai phía.'],
  ['Đường có vỉa hè thì người đi bộ đi ở đâu?', ['Dưới lòng đường', 'Trên vỉa hè', 'Trên vạch giữa đường'], 1, 'Người đi bộ đi trên hè phố, lề đường; không có thì đi sát mép đường bên phải.'],
  ['Biển hình tròn, viền đỏ, nền trắng thường là loại biển gì?', ['Biển báo cấm', 'Biển chỉ dẫn', 'Biển báo nguy hiểm'], 0, 'Biển tròn viền đỏ là biển báo cấm. Ví dụ: cấm xe đạp, cấm người đi bộ.'],
  ['Biển hình tam giác đều, viền đỏ, nền vàng dùng để làm gì?', ['Cấm dừng xe', 'Cảnh báo nguy hiểm phía trước', 'Chỉ đường đi'], 1, 'Đó là biển báo nguy hiểm và cảnh báo: cần giảm tốc độ, chú ý quan sát.'],
  ['Đi xe đạp điện, xe máy điện có phải đội mũ bảo hiểm không?', ['Không cần', 'Chỉ khi đi xa', 'Có, và phải cài quai đúng cách'], 2, 'Người lái và người ngồi sau đều phải đội mũ bảo hiểm và cài quai đúng quy cách.'],
  ['Học sinh đủ 16 tuổi, chưa đủ 18 tuổi được lái loại xe nào?', ['Xe máy 110 cm³', 'Xe gắn máy dưới 50 cm³ hoặc xe máy điện công suất nhỏ', 'Ô tô con'], 1, 'Đủ 16 tuổi được lái xe gắn máy; từ đủ 18 tuổi và có bằng lái mới được lái xe mô tô.'],
  ['Việc nào bị cấm khi đi xe đạp?', ['Buông cả hai tay', 'Bấm chuông', 'Đi chậm sát lề phải'], 0, 'Buông cả hai tay, kéo đẩy xe khác, dùng ô hay điện thoại khi đang đi đều rất nguy hiểm và bị cấm.'],
  ['Vì sao không được bốc đầu, đi xe bằng một bánh trên đường?', ['Vì tốn sức', 'Vì dễ ngã, không phanh và lái được, và luật cấm', 'Vì làm mòn lốp sau'], 1, 'Đi xe bằng một bánh rất dễ mất lái, gây tai nạn cho mình và người khác. Luật giao thông cấm và có xử phạt.'],
  ['Trong khu đông dân cư, đường hai chiều không có dải phân cách, xe máy và ô tô được chạy tối đa bao nhiêu?', ['50 km/h', '80 km/h', '120 km/h'], 0, 'Trong khu đông dân cư: tối đa 50 km/h trên đường hai chiều không có dải phân cách, 60 km/h trên đường đôi hoặc đường một chiều có từ hai làn xe.'],
  ['Gặp tai nạn có người bị thương, gọi cấp cứu số nào?', ['113', '114', '115'], 2, '115 là cấp cứu y tế, 113 là công an, 114 là cứu hỏa và cứu nạn.'],
  ['Đèn đỏ bật lên thì người đi xe phải dừng ở đâu?', ['Trước vạch dừng', 'Giữa ngã tư', 'Trên vạch sang đường của người đi bộ'], 0, 'Đèn đỏ: dừng trước vạch dừng. Đèn vàng cũng phải dừng trước vạch; đang trên vạch hoặc đã qua vạch thì được đi tiếp.'],
];

// ĐT416 follows its real, bent line (roads.js); the mouth of the lane beside the school is left out
const HALF = EAST_W / 2, onEast = (p) => Math.abs(p.z + 84) > 4 && Math.abs(p.x) < 300 && Math.abs(p.z) < 300 && eastNear(p.x, p.z).d < HALF - 0.1;
const crossing = (p) => CROSSINGS.some(([, c]) => onEast(p) && Math.abs(p.z) < 72 && Math.abs(frontLocal(p.x, p.z).z - c) < 3.6);
const inStreet = (p) => Math.abs(p.x) < 300 && Math.abs(p.z) < 300 && eastNear(p.x, p.z).d < HALF + 3.1;
const TOP = 150 / 3.6;   // the police motorbike's top speed
const SPEED = 25;      // m/s = 90 km/h: faster than this on a street is an offence
const NPOST = 5;       // officers on patrol at once, on the streets nearest to the player; the checkpoints (nt/chot.js) come on top
const APART = 120;     // metres between two of them, and from a checkpoint
// the street in front of the school: [x, z, yaw] (further posts come from the map cells)
const CAMPUS_POSTS = [[...front(ROAD_X + HALF + 0.8, 66), FRONT.ry], [...front(ROAD_X + HALF + 0.8, -45), FRONT.ry]];
/** Where officers stand in one cell of the map: at the kerb of every street, about every 110 m. */
function postsOf(c) {
  const out = [];
  for (const r of c.roads || []) {
    if (r.k !== 'r' || r.w < 3.5) continue;
    let acc = 0, next = 22;
    for (let i = 0; i < r.p.length - 1; i++) {
      const a = r.p[i], b = r.p[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.5) { acc += L; continue; }
      const dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L, e = r.w / 2 + 0.7;
      for (; next <= acc + L; next += 110) { const s = next - acc, x = a[0] + dx * s - dz * e, z = a[1] + dz * s + dx * e; if (!c.insideHouse?.(x, z)) out.push([x, z, Math.atan2(-dx, -dz)]); }
      acc += L;
    }
  }
  return out;
}

export class Police {
  constructor(scene) {
    this.man = new Avatar('CSGT', '#c9a55a', { adult: { girl: false, shirt: 0xc8a661, pants: 0xc8a661, cap: 0xc8a661, whistle: true, hair: 'short', lanyard: false } });
    this.man.root.position.set(POST.x, 0.18, POST.z); this.man.ry = POST.yaw; scene.add(this.man.root);
    this.bikes = new PoliceBikes(scene, makePoliceBike, NPOST); this.bike = this.bikes.own; this.near = []; this.scan = 0; this.region = null;
    this.x = this.home.x; this.z = this.home.z; this.yaw = FRONT.ry; this.v = 0;
    this.state = 'post'; this.bad = 0; this.level = 0; this.calm = 0; this.immune = 0; this.t = 0; this.place();
  }
  get home() { return { x: HOME[0], z: HOME[1] }; }
  place() {
    const riding = this.state === 'chase' || this.state === 'back', W = this.region?.world; this.y = riding && W ? W.heightAt(this.x, this.z, this.y || 0) : 0;      // over a humped bridge
    this.bike.g.position.set(this.x, this.y, this.z); this.bike.g.rotation.y = this.yaw; this.bike.rider.visible = riding; this.man.root.visible = this.state !== 'chase' && this.state !== 'back'; this.bikes.dress(riding);
  }
  /** On a street of the big map (outside the school's own ground)? */
  road(p, pad = 0) { const R = this.region; if (!R?.ready || !R.has(p.x, p.z)) return false; const c = R.cells.get(Math.floor(p.x / R.C) + ',' + Math.floor(p.z / R.C)); return !!c && c.onRoad(p.x, p.z, pad); }
  /** Officers on motorbikes at the kerb of the streets around the player. */
  patrol(dt, p) {
    this.bikes.stand(this.near, p); this.scan -= dt; if (this.scan > 0) return; this.scan = 0.8;
    const home = Math.abs(p.x) < 420 && Math.abs(p.z) < 420, pts = home ? [...CAMPUS_POSTS] : [], R = this.region;
    if (R?.ready) for (const c of R.cells.values()) { if (!c.ready) continue; for (const q of (c._posts ||= postsOf(c).filter(q => !R.world.coll.pointBlocked(q[0], 0.6, q[1], 0.3)))) pts.push(q); }      // (not in a garden wall, a gate post or a walk-in house)
    for (const q of pts) q[3] = (q[0] - p.x) ** 2 + (q[1] - p.z) ** 2;
    pts.sort((a, b) => a[0] - b[0]); const kept = [];      // well apart from each other: few officers for a whole district
    for (const q of pts) { let ok = CHOTS.every(c => Math.hypot(q[0] - c.x, q[1] - c.z) > APART); for (let i = kept.length - 1; ok && i >= 0 && q[0] - kept[i][0] < APART; i--) if (Math.hypot(q[0] - kept[i][0], q[1] - kept[i][1]) < APART) ok = false; if (ok) kept.push(q); }
    this.near = kept.sort((a, b) => a[3] - b[3]).slice(0, home ? NPOST - 1 : NPOST);      // (the one at the school gate counts, too)
  }
  /** What is the player doing wrong? null when everything is fine. */
  offence(player) {
    const p = player.pos, v = player.vel; if (player.ride || player.seat >= 0 || p.y > 0.6) return null;
    const e = onEast(p), out = !e && this.road(p, 1);      // first the street in front of the school, where the side of the road and the crossings count, too
    if (player.wheelie) return inStreet(p) || out ? 'wheelie' : null;
    if (player.bike && player.vehSpeed && Math.hypot(v.x, v.z) > SPEED && (out || e)) return 'speed';
    if (!e) return null;
    if (player.bike) {
      const E = eastNear(p.x, p.z), along = v.x * E.dx + v.z * E.dz, across = v.x * E.dz - v.z * E.dx, lat = E.lat;
      if (Math.abs(along) < 1.2 || Math.abs(across) > Math.abs(along)) return null;
      const right = -Math.sign(along);   // the side of the road you must keep to
      return lat * right < -0.7 ? 'bike' : null;
    }
    return crossing(p) ? null : 'walk';
  }
  stop() { if (this.state === 'chase' || this.state === 'caught') { this.state = 'back'; this.place(); } this.bad = this.level = 0; }
  /** Riding over a stop line at red (nt/lights.js) is an offence of its own: first a whistle, a second time within a minute the chase. */
  lights(dt, player, ctx) {
    const p = player.pos, was = this.was; this.was = { x: p.x, z: p.z }; this.redT = Math.max(0, (this.redT || 0) - dt); if (player.ride || player.seat >= 0 || p.y > 0.6 || !redLight(was, p, player) || this.immune > 0 || this.state === 'chase' || this.state === 'caught') return;
    if (this.redT > 0) { this.redT = 0; this.begin('light', p, ctx); ctx.toast('🚨 <b>Lại vượt đèn đỏ!</b> Công an giao thông đang đuổi theo bạn!', '', 6000); }
    else { this.redT = 60; ctx.audio.whistle(); ctx.toast('👮 <b>Tuýt!</b> Đèn đỏ phải dừng trước vạch.', '', 6000); }
  }
  update(dt, player, ctx) {
    const p = player.pos; this.t += dt; this.immune = Math.max(0, this.immune - dt); this.patrol(dt, p); this.lights(dt, player, ctx);
    this.man.animate(dt, 0); this.man.root.rotation.y = this.man.ry;
    const off = this.offence(player), what = this.immune > (off === 'wheelie' ? 10 : 0) ? null : off;
    if (what) { this.bad += dt; this.calm = 0; } else { this.calm += dt; if (this.calm > 2) this.bad = Math.max(0, this.bad - dt); if (this.calm > 8 && this.state !== 'chase') this.level = 0; }
    if (this.state !== 'chase' && this.state !== 'caught') {
      if (what === 'wheelie') {   // no warning for this one
        if (this.bad > 0.7) { this.begin(what, p, ctx); ctx.toast('🚨 <b>Bốc đầu xe ngoài đường à?</b> Công an giao thông đang đuổi theo bạn!', '', 6000); }
      } else if (this.level === 0 && this.bad > (what === 'speed' ? 1 : what === 'bike' ? 1.6 : 4)) {
        this.level = 1; this.bad = 0; ctx.audio.whistle(); if (Math.hypot(p.x - this.man.root.position.x, p.z - this.man.root.position.z) < 40) this.man.showChat(what === 'speed' ? 'Chạy chậm lại!' : what === 'bike' ? 'Này em, đi sai làn rồi!' : 'Em ơi, lên vỉa hè đi!');
        ctx.toast(what === 'speed' ? '👮 <b>Tuýt!</b> Bạn đang chạy <b>quá 90 km/h</b> trong phố. Giảm tốc độ ngay!' : what === 'bike' ? '👮 <b>Tuýt!</b> Bạn đang đạp xe <b>sai làn / ngược chiều</b>. Sang nửa đường <b>bên phải</b> ngay!' : '👮 <b>Tuýt!</b> Đừng đi dưới lòng đường. Lên <b>vỉa hè</b> hoặc sang đường ở <b>vạch kẻ</b>!', '', 6000);
      } else if (this.level === 1 && this.bad > (what === 'speed' ? 2.5 : 4)) {
        this.begin(what || 'walk', p, ctx);
        ctx.toast('🚨 <b>Công an giao thông đuổi theo bạn!</b> Dừng lại, hoặc về đúng phần đường… mà muộn rồi đấy.', '', 6000);
      }
    }
    if (this.state === 'chase') this.chase(dt, player, ctx);
    else if (this.state === 'back') {
      const h = this.home; if (Math.hypot(this.x - h.x, this.z - h.z) > 160) { this.x = h.x; this.z = h.z; } if (this.drive(dt, h.x, h.z, 8) < 0.8) { this.state = 'post'; this.x = h.x; this.z = h.z; this.yaw = FRONT.ry; this.man.root.position.set(POST.x, 0.18, POST.z); this.man.ry = POST.yaw; }
    } else if (this.state === 'caught' && this.box?.classList.contains('hidden')) this.release(ctx, '👮 Lần này chú nhắc nhở thôi. Nhớ đi đúng luật nhé!');
    const on = this.state === 'chase' && Math.sin(this.t * 14) > 0; this.bike.lamp.emissiveIntensity = on ? 3 : this.state === 'chase' ? 0.3 : 0.1;
    this.place();
  }
  begin(what, p, ctx) {
    this.level = 2; this.state = 'chase'; this.t = 0; this.v = 3; this.what = what; ctx.audio.whistle();
    const d = Math.hypot(p.x - this.x, p.z - this.z);
    if (d > 45) {   // the nearest officer at the kerb takes up the chase
      const all = [...this.near, ...CHOTS.map(c => [c.x - c.n[0] * 0.6, c.z - c.n[1] * 0.6, Math.atan2(-c.d[0], -c.d[1]), (c.x - p.x) ** 2 + (c.z - p.z) ** 2])].sort((a, b) => a[3] - b[3]), q = all.find(q => q[3] > 64) || all[0];      // (or one from a checkpoint)
      if (q && q[3] < 200 * 200) { this.x = q[0]; this.z = q[1]; this.yaw = q[2]; }
      else if (onEast(p)) { const q = eastAt(eastNear(p.x, p.z).s - Math.sign(p.z - POST.z || 1) * 60); this.x = q.x; this.z = q.z; }
      else { this.x = p.x + 40; this.z = p.z + 40; }
    }
  }
  /** Ride toward a point, round the street corner when needed. Returns the distance left. */
  drive(dt, tx, tz, max) {
    const left = Math.hypot(tx - this.x, tz - this.z); let gx = tx, gz = tz; if (this.state === 'back') {      // along the road, on its right-hand side, not across the school yard
      const E = eastNear(this.x, this.z), way = eastNear(tx, tz).s - E.s, sg = Math.sign(way);
      if (this.x < 110 && this.z < -70 && Math.abs(this.z + 84) < 12) { gx = 113; gz = -82; } else if (E.d < 30 && Math.abs(way) > 14) [gx, gz] = eastSide(E.s + sg * 10, -1.6 * sg);      // (out of the lane beside the school: round its corner)
    }
    const dx = gx - this.x, dz = gz - this.z, d = Math.hypot(dx, dz) || 1, want = Math.atan2(-dx, -dz), turn = Math.atan2(Math.sin(want - this.yaw), Math.cos(want - this.yaw));
    this.yaw += turn * Math.min(1, dt * 5); this.v += (max * (Math.abs(turn) > 1 ? 0.45 : 1) - this.v) * Math.min(1, dt * 1.6);
    const step = Math.min(d, this.v * dt); this.x += (dx / d) * step; this.z += (dz / d) * step;
    for (const w of this.bike.wheels) w.rotation.x -= step / this.bike.r;
    this.bike.g.rotation.z = turn * 0.25; return left;
  }
  chase(dt, player, ctx) {
    const p = player.pos;
    if (player.ride || this.t > 120) {   // no hiding place: the officer follows into the school yard, the lanes, the fields
      this.state = 'back'; this.level = 0; this.bad = 0; this.immune = 6;
      ctx.toast(player.ride ? '👮 Bạn đã lên xe, công an quay lại chốt.' : '👮 Công an quay lại chốt. Lần sau nhớ đi đúng luật!'); return;
    }
    const sp = Math.hypot(player.vel.x, player.vel.z), d = this.drive(dt, p.x, p.z, Math.min(TOP, Math.max(player.bike ? 10.8 : 7.5, sp * 1.12 + 3)));
    if (d > 350) { this.state = 'back'; this.level = 0; this.bad = 0; this.immune = 6; ctx.toast('💨 Bạn đã <b>cắt đuôi</b> được công an (xe công an chỉ chạy tối đa 150 km/h).', 'ok', 5000); return; }
    if (Math.floor(this.t / 5) !== Math.floor((this.t - dt) / 5)) ctx.audio.whistle();
    if (d < 2.6) this.arrest(player, ctx);
  }
  arrest(player, ctx) {
    this.state = 'caught'; player.vel.set(0, 0, 0); player.wheelieKey = player.wheelie = false; player.wheelieUntil = 0;
    const a = Math.atan2(player.pos.x - this.x, player.pos.z - this.z), m = this.man; m.root.position.set(this.x + Math.cos(a) * 0.8, this.y || 0, this.z - Math.sin(a) * 0.8); m.ry = Math.atan2(-(player.pos.x - m.root.position.x), -(player.pos.z - m.root.position.z));
    player.yaw = Math.atan2(-(m.root.position.x - player.pos.x), -(m.root.position.z - player.pos.z)); player.pitch = -0.05;
    const F = ctx.fine(FINE) || { sum: FINE, n: 1, seized: '' }, money = (v) => v.toLocaleString('vi-VN') + 'đ'; ctx.audio.whistle(); const el = this.box = modal('policeModal', 'Công an giao thông', '👮 Mời em dừng xe!'), body = el.querySelector('.act-body');
    if (!player.bike) el.querySelector('h2').textContent = '👮 Em đứng lại đã!';
    const id = (l) => 'l:' + l[0], about = [LAW[this.what === 'light' ? LAW.findIndex(l => l[0].includes('Đèn đỏ')) : this.what === 'speed' ? LAW.findIndex(l => l[0].includes('tối đa')) : this.what === 'wheelie' ? LAW.findIndex(l => l[0].includes('bốc đầu')) : this.what === 'bike' ? 0 : 1]];   // first time: about what just happened
    const ask = (intro) => {
      const [q, opts, ok, why] = fresh(unseen(about, id) ? about : LAW, id);
      body.innerHTML = `<div class="santa-box"><p>${intro}</p><p class="muted">Biên bản phạt lần thứ ${F.n}: −${money(F.sum)}. ${F.seized ? `<b>${F.seized} bị thu</b>, muốn đi lại phải mua lại ở mục Xe.` : F.n >= 5 ? 'Tái phạm nhiều lần: lần sau đi xe máy, ô tô sẽ bị thu xe.' : `Tái phạm trong vòng 1 giờ thì phạt nặng dần; từ lần thứ 5 sẽ bị <b>thu xe</b>.`}</p><h3>${q}</h3></div><div class="santa-opts">${opts.map((o, i) => `<button class="btn" data-i="${i}">${o}</button>`).join('')}</div>`;
      for (const b of body.querySelectorAll('[data-i]')) b.onclick = () => {
        const right = +b.dataset.i === ok; if (right) ctx.audio.correct(); else ctx.audio.wrong();
        body.innerHTML = `<div class="santa-box"><div class="santa-ic">${right ? '✅' : '📋'}</div><h3>${right ? 'Đúng rồi!' : 'Chưa đúng: ' + opts[ok]}</h3><p>${why}</p></div><div class="santa-acts"><button class="btn primary" data-n>${right ? 'Cảm ơn chú, cháu đi đúng ạ' : 'Trả lời câu khác'}</button></div>`;
        body.querySelector('[data-n]').onclick = () => { if (right) { el.classList.add('hidden'); ctx.onClose(); this.release(ctx, '👮 Được rồi, đi cẩn thận nhé! Nhớ: <b>đi bên phải</b>, sang đường ở <b>vạch kẻ</b>.'); } else ask('Câu này nữa nhé:'); };
      };
    };
    ask(this.what === 'light' ? 'Em vừa vượt đèn đỏ, rất dễ đâm vào xe đi ngang. Trả lời đúng một câu về luật giao thông thì chú cho đi.' : this.what === 'speed' ? 'Em vừa chạy quá tốc độ trong khu dân cư, rất dễ gây tai nạn. Trả lời đúng một câu về luật giao thông thì chú cho đi.' : this.what === 'wheelie' ? 'Em vừa bốc đầu xe giữa đường, ngã một cái là nguy hiểm tính mạng. Trả lời đúng một câu về luật giao thông thì chú cho đi.' : this.what === 'bike' ? 'Em vừa đạp xe sai làn, rất nguy hiểm. Trả lời đúng một câu về luật giao thông thì chú cho đi.' : 'Em vừa đi bộ giữa lòng đường, rất nguy hiểm. Trả lời đúng một câu về luật giao thông thì chú cho đi.');
    show(el, ctx);
  }
  release(ctx, text) { this.state = 'back'; this.level = 0; this.bad = 0; this.immune = 15; ctx.toast(text, 'ok', 5000); }
}
