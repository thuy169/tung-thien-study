// Việc làm thêm: điểm danh mỗi ngày, giao hàng (shipper), chở khách bằng xe của mình, nhặt ve chai quanh sân trường.
// Mọi thứ chạy trên máy người chơi như ví tiền: không có tin nhắn mạng nào thêm.
import * as THREE from 'three';
import { inWater } from './boats.js';
import { FENCE } from './world.js';
import { pointInPoly } from './kit.js';

const DAILY = [100000, 150000, 200000, 300000, 400000, 600000, 1000000];   // day 1 … day 7 of a streak
const CAMPUS = [{ name: 'Cổng chính trường', x: 81, z: 0 }, { name: 'Cổng phụ phía bắc', x: 30, z: -73 }, { name: 'Bến thuyền của trường', x: -58, z: 136 }];
const ARROWS = ['↑', '↗', '→', '↘', '↓', '↙', '←', '↖'];
const CANS = 16, km = (d) => d < 950 ? Math.round(d / 10) * 10 + ' m' : (d / 1000).toFixed(1).replace('.', ',') + ' km';
const day = (t = Date.now()) => new Date(t).toLocaleDateString('sv');
const esc = (s) => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export class Jobs {
  /** c: { world, player, region, settings, save(), addMoney(n), toast(html, kind, ms), audio, vnd(n), openInfo(eyebrow, title, html) } */
  constructor(c) {
    this.c = c; this.job = null; this.offers = null; this.cans = []; this.t = 0;
    // where to go: a beam of light and a ring on the ground
    const g = this.mark = new THREE.Group(); g.visible = false;
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 70, 20, 1, true), new THREE.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide, fog: false })); beam.position.y = 35;
    const ring = this.ring = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.14, 8, 40), new THREE.MeshBasicMaterial({ color: 0xffd23f, fog: false })); ring.rotation.x = Math.PI / 2; ring.position.y = 0.25;
    g.add(beam, ring); c.world.root.add(g);
    const h = this.hud = document.createElement('div'); h.id = 'jobHud'; h.className = 'hidden';
    h.style.cssText = 'position:fixed;top:88px;left:50%;transform:translateX(-50%);z-index:20;pointer-events:none;padding:8px 14px;border-radius:12px;background:rgba(16,22,34,.86);color:#fff;font-size:14px;max-width:92vw;text-align:center;box-shadow:0 4px 18px rgba(0,0,0,.35)';
    document.body.appendChild(h);
    // bottles and cans lying around the school yard
    const bottle = new THREE.CylinderGeometry(0.05, 0.06, 0.34, 12), can = new THREE.CylinderGeometry(0.055, 0.055, 0.2, 12);
    const mats = [0x2e9e4f, 0xd32f2f, 0xb9c2c9, 0x2f7fd6, 0xf2a900].map((col, i) => new THREE.MeshStandardMaterial({ color: col, roughness: 0.3, metalness: i === 2 ? 0.8 : 0.3, emissive: col, emissiveIntensity: 0.12 }));
    for (let i = 0; i < CANS; i++) {
      const m = new THREE.Mesh(i % 2 ? can : bottle, mats[i % mats.length]); m.castShadow = true; m.rotation.set(0, Math.random() * 6.3, Math.PI / 2);
      c.world.root.add(m); this.cans.push({ m, t: 0, on: false }); this.place(this.cans[i]);
    }
  }
  /** Put a can somewhere free in the yard (outdoors, on the ground, not in the lake). */
  place(k) {
    const w = this.c.world;
    for (let n = 0; n < 40; n++) {
      const x = -122 + Math.random() * 194, z = -64 + Math.random() * 202;
      if (!pointInPoly(x, z, FENCE) || inWater(x, z) || w.indoor(x, 0.5, z) || w.heightAt(x, z, 0.5) > 0.3 || w.coll.pointBlocked(x, 0.3, z, 0.5)) continue;
      k.x = x; k.z = z; k.on = true; k.m.visible = true; k.m.position.set(x, w.heightAt(x, z, 0.5) + 0.07, z); return;
    }
    k.on = false; k.m.visible = false; k.t = 10;
  }
  spots() {
    const r = this.c.region, list = CAMPUS.slice();
    if (r?.ready) for (const p of r.places) list.push({ name: p.name, x: p.x, z: p.z });
    return list;
  }
  makeOffers() {
    const p = this.c.player.pos, all = this.spots().map(s => ({ ...s, d: Math.hypot(s.x - p.x, s.z - p.z) })).filter(s => s.d > 120).sort((a, b) => a.d - b.d);
    const pick = (lo, hi) => all[Math.min(all.length - 1, lo + Math.floor(Math.random() * Math.max(1, hi - lo)))];
    const three = [...new Set([pick(0, 2), pick(2, 7), pick(7, all.length)].filter(Boolean))];
    const ship = three.map(to => ({ type: 'ship', to, dist: to.d, pay: Math.round((50000 + to.d * 400) / 1000) * 1000 }));
    const taxi = [];
    for (let i = 0; i < 3 && all.length > 1; i++) {
      const from = pick(0, Math.min(5, all.length)); let to = from; for (let n = 0; n < 12 && (to === from || Math.hypot(to.x - from.x, to.z - from.z) < 200); n++) to = all[Math.floor(Math.random() * all.length)];
      if (to === from || taxi.some(t => t.from === from && t.to === to)) continue;
      const dist = Math.hypot(to.x - from.x, to.z - from.z);
      taxi.push({ type: 'taxi', from, to, dist, near: from.d, pay: Math.round((80000 + dist * 700 + from.d * 250) / 1000) * 1000 });
    }
    this.offers = { ship, taxi, at: Date.now() };
  }
  daily() {
    const s = this.c.settings.daily || {}, today = day(), done = s.d === today;
    const n = done ? s.n : s.d === day(Date.now() - 864e5) ? (s.n % 7) + 1 : 1;
    return { done, n, pay: DAILY[n - 1] };
  }
  open() {
    const c = this.c, d = this.daily(), j = this.job;
    if (!this.offers || Date.now() - this.offers.at > 3e5) this.makeOffers();
    const row = (icon, name, note, btn) => `<tr><td style="font-size:26px">${icon}</td><td><b>${name}</b><br><small>${note}</small></td><td style="text-align:right">${btn || ''}</td></tr>`;
    const busy = j ? ' disabled title="Làm xong hoặc hủy việc đang nhận đã"' : '';
    c.openInfo('VIỆC LÀM THÊM', 'Kiếm thêm tiền',
      `<p>Ví của bạn: <b>${c.vnd(c.settings.money)}</b>. Trả lời đúng câu hỏi vẫn được cộng tiền như cũ; đây là các cách kiếm thêm.</p>
       <table>${j ? row(j.type === 'ship' ? '📦' : '🚕', 'Đang làm: ' + (j.type === 'ship' ? 'giao hàng' : 'chở khách') + ' tới ' + esc(j.to.name), `tiền công ${c.vnd(j.pay)} · đi theo cột sáng vàng`, '<button class="btn small" data-job="cancel">✖ Hủy việc</button>') : ''}
       ${row('📅', 'Điểm danh mỗi ngày', d.done ? `Hôm nay đã nhận. Mai vào lại để nhận ngày thứ ${(d.n % 7) + 1} của chuỗi.` : `Ngày thứ ${d.n} của chuỗi: <b>${c.vnd(d.pay)}</b>. Vào đủ 7 ngày liền, ngày thứ 7 được ${c.vnd(DAILY[6])}.`, d.done ? '✅' : '<button class="btn small" data-job="daily">🎁 Nhận</button>')}
       ${this.offers.ship.map((o, i) => row('📦', 'Giao hàng tới ' + esc(o.to.name), `cách ${km(o.dist)} · tiền công <b>${c.vnd(o.pay)}</b> · đi bộ hay đi xe đều được, giao nhanh thưởng thêm 20%`, `<button class="btn small" data-job="ship:${i}"${busy}>Nhận đơn</button>`)).join('')}
       ${this.offers.taxi.map((o, i) => row('🚕', 'Chở khách tới ' + esc(o.to.name), `đón khách ở ${esc(o.from.name)} (cách bạn ${km(o.near)}) · chặng ${km(o.dist)} · tiền công <b>${c.vnd(o.pay)}</b> · cần đi xe máy hoặc ô tô của bạn`, `<button class="btn small" data-job="taxi:${i}"${busy}>Nhận khách</button>`)).join('')}
       ${row('♻️', 'Nhặt ve chai', 'Chai, lon nằm rải rác trong sân trường: đi bộ ngang qua là nhặt, mỗi cái 5.000–20.000đ.', '')}</table>
       <p><small>Nhận việc xong hãy đi theo <b>cột sáng vàng</b>; dòng chữ phía trên màn hình cho biết hướng và quãng đường còn lại. Bấm <b>J</b> để mở lại bảng này.</small></p>`);
  }
  click(v) {
    const c = this.c;
    if (v === 'daily') {
      const d = this.daily(); if (d.done) return;
      c.settings.daily = { d: day(), n: d.n }; c.addMoney(d.pay); c.audio.correct();
      c.toast(`📅 Điểm danh ngày thứ ${d.n}: được cộng <b>${c.vnd(d.pay)}</b>.`, 'ok', 5000);
    } else if (v === 'cancel') { this.stop(); c.toast('Đã hủy việc đang nhận.'); }
    else {
      const [type, i] = v.split(':'), o = this.offers?.[type]?.[+i]; if (!o || this.job) return;
      this.job = { ...o, stage: type === 'taxi' ? 0 : 1, t0: performance.now() }; this.offers = null; c.audio.pop();
      c.toast(type === 'ship' ? `📦 Đã nhận hàng! Mang tới <b>${esc(o.to.name)}</b> (${km(o.dist)}).` : `🚕 Khách đang chờ ở <b>${esc(o.from.name)}</b>. Lái xe của bạn tới đón nhé.`, 'ok', 6000);
      return 'close';
    }
  }
  stop() { this.job = null; this.mark.visible = false; this.hud.classList.add('hidden'); }
  update(dt) {
    const c = this.c, p = c.player, pos = p.pos; this.t += dt;
    // ve chai
    const foot = !p.bike && !p.ride && p.seat < 0;
    for (const k of this.cans) {
      if (!k.on) { k.t -= dt; if (k.t <= 0) this.place(k); continue; }
      if (foot && Math.abs(k.x - pos.x) < 1.1 && Math.abs(k.z - pos.z) < 1.1 && pos.y < 1) {
        const n = 5000 * (1 + Math.floor(Math.random() * 4)); k.on = false; k.m.visible = false; k.t = 25 + Math.random() * 20;
        c.addMoney(n); c.audio.pop(); c.toast(`♻️ Nhặt được ve chai: +${c.vnd(n)}`, 'ok', 2500);
      }
    }
    const j = this.job; if (!j) return;
    const to = j.stage ? j.to : j.from, dx = to.x - pos.x, dz = to.z - pos.z, d = Math.hypot(dx, dz), motor = p.bike && !!p.vehicle;
    this.mark.visible = true; this.mark.position.set(to.x, c.world.heightAt(to.x, to.z, 3), to.z); this.ring.scale.setScalar(1 + 0.12 * Math.sin(this.t * 4));
    const f = p.forward(), a = Math.atan2(dx * -f.z + dz * f.x, dx * f.x + dz * f.z), arrow = ARROWS[((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8];
    const need = j.type === 'taxi' && !motor;
    this.hud.innerHTML = (j.type === 'ship' ? `📦 Giao hàng tới <b>${esc(to.name)}</b>` : j.stage ? `🚕 Chở khách tới <b>${esc(to.name)}</b>` : `🚕 Đón khách ở <b>${esc(to.name)}</b>`) + ` · còn ${km(d)} ${arrow} · công ${c.vnd(j.pay)}` + (need ? '<br><small>Cần ngồi trên xe máy hoặc ô tô của bạn (bấm X để gọi xe)</small>' : '');
    this.hud.classList.remove('hidden');
    if (d > 9 || need || p.ride) return;
    if (!j.stage) { j.stage = 1; j.t0 = performance.now(); c.audio.pop(); c.toast(`🚕 Khách đã lên xe! Chở tới <b>${esc(j.to.name)}</b> (${km(j.dist)}).`, 'ok', 6000); return; }
    const secs = (performance.now() - j.t0) / 1000, fast = secs < j.dist / 9 + 25, pay = Math.round(j.pay * (fast ? 1.2 : 1));
    this.stop(); c.addMoney(pay); c.audio.correct();
    c.toast(`${j.type === 'ship' ? '📦 Giao hàng xong' : '🚕 Khách đã tới nơi'}: được cộng <b>${c.vnd(pay)}</b>${fast ? ' (có thưởng nhanh 20%)' : ''}. Bấm <b>J</b> để nhận việc khác.`, 'ok', 7000);
  }
}
