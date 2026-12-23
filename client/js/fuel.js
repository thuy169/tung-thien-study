// Petrol for everything a player drives except bicycles. How much is left in each vehicle lies in settings.fuel ({ id of the vehicle: litres }), so it is kept
// exactly like the vehicles themselves and the wallet: on this device, and with an account also on the server (account.js, cleanData in server/server.js).
// A vehicle that is not listed there has never been driven since petrol exists: its tank is full. All numbers: fuelcfg.js.
import { VEHICLES } from './traffic.js';
import { modal, show } from './rooms.js';
import { PRICE, TANKS, SPECIAL, BOOST, LOW, EMPTY, FLOW, REACH, SLOW, HELP } from './fuelcfg.js';

/** { tank: litres, rate: litres per metre at normal speed } of a vehicle, null for a bicycle. */
export function specOf(id) {
  const V = VEHICLES[id]; if (!V) return null;
  const kind = V.car ? (TANKS[V.car] ? V.car : 'sedan') : V.sport ? 'sport' : 'scooter', q = { ...TANKS[kind], ...(SPECIAL[id] || {}) };
  return { tank: q.tank, rate: q.tank / (V.speed[0] * 60 * q.minutes) };
}
const dec = (n, k = 1) => n.toLocaleString('vi-VN', { minimumFractionDigits: k, maximumFractionDigits: k });

export class Fuel {
  /** c: { settings, save(), player, region(), audio(), toast, vnd, free(): money that can be spent, charge(n), onOpen, onClose, open(): is a window open } */
  constructor(c) {
    this.c = c; this.id = ''; this.dirty = 0; this.at = null; this.told = 1; this.pumping = null; this.spot = null; this.lookT = 0;
    const h = this.hud = document.createElement('div'); h.id = 'fuelHud'; h.className = 'glass hidden';
    h.innerHTML = '<svg viewBox="0 0 120 74" aria-hidden="true"><path class="f-bg" d="M14 64 A46 46 0 0 1 106 64"/><path class="f-low" d="M14 64 A46 46 0 0 1 22.8 37"/><path class="f-on" d="M14 64 A46 46 0 0 1 106 64" pathLength="100"/><g class="f-ticks"></g><g class="f-needle"><path d="M60 67 L57.6 62 L60 27 L62.4 62 Z"/></g><circle cx="60" cy="64" r="5"/><text x="9" y="73">E</text><text x="107" y="73">F</text><text class="f-ic" x="60" y="50">⛽</text></svg><b></b><small></small>';
    h.querySelector('.f-ticks').innerHTML = [0, 1, 2, 3, 4].map(i => { const a = Math.PI * (1 - i / 4), p = (r) => `${(60 + Math.cos(a) * r).toFixed(1)} ${(64 - Math.sin(a) * r).toFixed(1)}`; return `<path d="M${p(39)} L${p(34)}"/>`; }).join('');
    (document.getElementById('hud') || document.body).appendChild(h); this.el = { on: h.querySelector('.f-on'), needle: h.querySelector('.f-needle'), b: h.querySelector('b'), s: h.querySelector('small') };
    const keep = () => this.flush(); addEventListener('pagehide', keep, { capture: true }); document.addEventListener('visibilitychange', () => { if (document.hidden) keep(); }, { capture: true });      // (before the account sends its last word)
  }
  get list() { const s = this.c.settings; return s.fuel && typeof s.fuel === 'object' && !Array.isArray(s.fuel) ? s.fuel : (s.fuel = {}); }
  /** Litres in this vehicle. */
  litres(id) { const q = specOf(id), v = this.list[id]; return !q ? 0 : Number.isFinite(v) ? Math.max(0, Math.min(q.tank, v)) : q.tank; }
  share(id) { const q = specOf(id); return q ? this.litres(id) / q.tank : 1; }
  set(id, litres) { const q = specOf(id); if (!q) return; this.list[id] = Math.round(Math.max(0, Math.min(q.tank, litres)) * 1e4) / 1e4; this.dirty ||= performance.now(); }
  /** A vehicle just bought comes with a full tank. */
  fresh(id) { delete this.list[id]; }
  flush() { if (!this.dirty) return; this.dirty = 0; this.c.save(); }

  /** Every frame, before the player moves. */
  update(dt) {
    const { player: p } = this.c, id = p.bike && !p.ride ? p.vehicle || '' : '', q = specOf(id);
    if (id !== this.id) { this.flush(); this.id = id; this.at = null; this.told = q ? this.share(id) + 1e-6 : 1; if (!q) this.stop(); }
    if (!q) { p.noFuel = false; this.spot = null; this.hud.classList.add('hidden'); return; }
    // used up by the metres driven; a jump over the map costs nothing
    const x = p.pos.x, z = p.pos.z, d = this.at ? Math.hypot(x - this.at[0], z - this.at[1]) : 0; this.at = [x, z];
    if (d > 0.002 && d < 6 && !p.noFuel) { const fast = p.keys.has('ShiftLeft') || p.keys.has('ShiftRight'); this.set(id, this.litres(id) - d * q.rate * (fast ? BOOST : 1)); }
    const left = this.litres(id), f = left / q.tank, was = p.noFuel; p.noFuel = left <= 0;
    if (p.noFuel && !was) { this.flush(); this.c.audio()?.wrong?.(); this.c.toast('⛽ <b>Hết xăng!</b> Xe đang trôi chậm lại, bạn vẫn lái và phanh được. Dừng hẳn rồi nhấn <b>E</b> để gọi cứu hộ.', 'bad', 9000); }
    else if (!p.noFuel) for (const [lim, text] of [[EMPTY, '⛽ Xăng <b>gần cạn</b>! Tìm cây xăng ngay.'], [LOW, '⛽ Xăng còn dưới <b>20%</b>. Nhớ ghé cây xăng nhé.']]) if (f < lim && this.told >= lim) { const n = this.nearest(); this.c.audio()?.wrong?.(); this.c.toast(text + (n ? ` Gần nhất: <b>${n.name}</b>, cách ${this.far(n.d)}. Biểu tượng ⛽ có trên bản đồ.` : ''), 'bad', 7000); this.told = f; break; }
    if (f > LOW) this.told = 1; else if (f > EMPTY && this.told < EMPTY) this.told = f;
    if (this.dirty && performance.now() - this.dirty > 15000 && !this.pumping) this.flush();
    this.pump();
    // is there a pump beside the vehicle?
    if ((this.lookT -= dt) <= 0) { this.lookT = 0.15; this.spot = null; let best = REACH; for (const t of this.c.region()?.cells?.values() || []) if (t.root) for (const s of t.pumps || []) { const e = Math.hypot(s.x - x, s.z - z); if (e < best) { best = e; this.spot = s; } } }
    this.slow = Math.hypot(p.vel.x, p.vel.z) < SLOW; this.draw(f, left);
  }
  /** What E does while sitting on this vehicle: 'pump' = fill up, 'help' = call for help, '' = get off as usual. */
  action() { const q = specOf(this.id); if (!q || !this.slow) return ''; if (this.spot && this.litres(this.id) < q.tank * 0.985) return 'pump'; return this.c.player.noFuel ? 'help' : ''; }
  prompt() { const a = this.action(); return a === 'pump' ? 'Đổ xăng ⛽  ·  Q xuống xe' : a === 'help' ? 'Hết xăng! Gọi cứu hộ 🛟  ·  Q xuống xe' : this.c.player.noFuel ? 'Hết xăng, xe đang trôi…  ·  S phanh' : ''; }
  use() { const a = this.action(); if (a === 'pump') this.openPump(); else if (a === 'help') this.openHelp(); return !!a; }

  draw(f, left) {
    const h = this.hud, e = this.el, a = f <= 0 ? 'out' : f < EMPTY ? 'empty' : f < LOW ? 'low' : 'ok'; h.classList.remove('hidden'); if (h.dataset.s !== a) h.dataset.s = a;
    const k = Math.round(f * 400); if (k === this.shown && this.shownId === this.id) return; this.shown = k; this.shownId = this.id;
    e.on.style.strokeDasharray = `${(f * 100).toFixed(1)} 200`; e.needle.style.transform = `rotate(${(-90 + f * 180).toFixed(1)}deg)`; e.b.textContent = `${Math.round(f * 100)}%`; e.s.textContent = `${dec(left)} lít`;
  }
  far(d) { return d < 1000 ? `${Math.round(d / 10) * 10} m` : `${dec(d / 1000)} km`; }
  /** The petrol station nearest to the player: { name, x, z, d }. */
  nearest() { const p = this.c.player.pos; let best = null; for (const q of this.c.region()?.places || []) if (q.fuel) { const d = Math.hypot(q.x - p.x, q.z - p.z); if (!best || d < best.d) best = { name: q.name.split(' – ')[0], x: q.x, z: q.z, d }; } return best; }

  // ---------------------------------------------------------------- at the pump
  openPump() {
    const id = this.id, q = specOf(id), V = VEHICLES[id], { c } = this, el = modal('fuelModal', '', '⛽ Đổ xăng'), body = el.querySelector('.act-body'), quick = V.car ? [100000, 200000, 500000] : [20000, 50000, 80000];
    const st = this.sheet = { el, id, sum: 0, all: true }, room = () => q.tank - this.litres(id), full = () => Math.ceil(room() * PRICE - 1e-6), head = () => { el.querySelector('.eyebrow').textContent = `CÂY XĂNG · 💰 Ví: ${c.vnd(c.settings.money)}`; };
    body.innerHTML = `<div class="fu-top"><span class="fu-ic">${V.icon}</span><div><b>${V.name}</b><small>Bình ${q.tank} lít · RON 95-III ${c.vnd(PRICE)}/lít</small></div></div>
      <div class="fu-bar"><i></i><b></b></div>
      <div class="fu-pick"><button class="btn" data-all>Đổ đầy bình<small></small></button>${quick.map(n => `<button class="btn" data-sum="${n}">${c.vnd(n)}<small></small></button>`).join('')}<label class="fu-own">Số khác<input type="text" inputmode="numeric" maxlength="13" placeholder="vd: 150000"><span>đ</span></label></div>
      <div class="fu-count"><div><small>SỐ LÍT</small><b data-l>0,00</b></div><div><small>THÀNH TIỀN</small><b data-m>0đ</b></div></div>
      <p class="fu-note"></p><div class="sh-foot"><span class="sh-total"></span><button class="btn primary" data-go>Bắt đầu bơm</button></div>`;
    const $ = (s) => body.querySelector(s), own = $('.fu-own input'), note = $('.fu-note');
    st.show = () => {
      const l = this.litres(id), run = this.pumping, left = room(), money = Math.max(0, c.free()), fu = full(); head(); $('.fu-bar i').style.width = `${(l / q.tank * 100).toFixed(1)}%`; $('.fu-bar b').textContent = `${dec(l)} / ${q.tank} lít`;
      $('[data-all]').querySelector('small').textContent = `${dec(left, 2)} lít · ${c.vnd(fu)}`; for (const b of body.querySelectorAll('[data-sum]')) { const n = +b.dataset.sum; b.querySelector('small').textContent = `${dec(Math.min(left, n / PRICE), 2)} lít`; b.disabled = !!run; }
      $('[data-all]').disabled = own.disabled = !!run; body.querySelectorAll('.fu-pick .btn').forEach(b => b.classList.toggle('on', b.dataset.sum ? !st.all && !st.typed && +b.dataset.sum === st.sum : st.all)); $('.fu-own').classList.toggle('on', !!st.typed);
      const want = st.all ? fu : Math.min(st.sum, fu), can = Math.min(want, money), go = $('[data-go]'); go.textContent = run ? '⏹ Dừng bơm' : left < 0.01 ? 'Bình đã đầy' : 'Bắt đầu bơm'; go.disabled = !run && (left < 0.01 || can < 1); $('.sh-total').textContent = run ? 'Đang bơm…' : left < 0.01 ? '' : `Sẽ đổ ${dec(can / PRICE, 2)} lít · ${c.vnd(can)}`;
      note.textContent = run ? 'Bấm Dừng bơm lúc nào cũng được, chỉ trả tiền phần đã đổ.' : left >= 0.01 && money < want ? (money < 1 ? 'Ví của bạn hết tiền rồi. Trả lời đúng câu hỏi (Tab) để kiếm thêm nhé!' : 'Ví không đủ, chỉ đổ được phần đủ trả.') : 'Đã tắt máy. Không dùng lửa và điện thoại cạnh trụ bơm.';
      if (run) { $('[data-l]').textContent = dec(run.litres, 2); $('[data-m]').textContent = c.vnd(run.paid); }
    };
    for (const b of body.querySelectorAll('.fu-pick .btn')) b.onclick = () => { st.typed = false; own.value = ''; st.all = !b.dataset.sum; st.sum = +b.dataset.sum || 0; c.audio()?.click(); st.show(); };
    own.addEventListener('keydown', (e) => e.stopPropagation()); own.oninput = () => { const n = Math.min(1e12, Number(own.value.replace(/\D/g, '')) || 0); own.value = n ? n.toLocaleString('vi-VN') : ''; st.typed = true; st.all = false; st.sum = n; st.show(); };
    $('[data-go]').onclick = () => { if (this.pumping) { this.stop(); return; } const fu = full(), pay = Math.floor(Math.min(st.all ? fu : Math.min(st.sum, fu), Math.max(0, c.free()))); if (pay < 1) return; this.pumping = { id, litres: 0, paid: 0, from: this.litres(id), goal: Math.min(room(), pay / PRICE), pay, flow: V.car ? FLOW.car : FLOW.bike, t: performance.now(), beat: 0 }; $('[data-l]').textContent = '0,00'; $('[data-m]').textContent = '0đ'; st.show(); };
    show(el, { onOpen: c.onOpen, onClose: () => { this.stop(); this.sheet = null; c.onClose(); } }); st.show();
  }
  /** Runs while the window is open; petrol and money move together, so whatever happens nobody pays for more than what is in the tank. */
  pump() {
    const r = this.pumping; if (!r) return; if (!this.sheet || this.sheet.el.classList.contains('hidden') || this.id !== r.id) { this.stop(); return; }
    const now = performance.now(), dt = Math.min(0.25, (now - r.t) / 1000); r.t = now; r.litres = Math.min(r.goal, r.litres + r.flow * dt); const done = r.litres >= r.goal - 1e-9, paid = done ? r.pay : Math.min(r.pay, Math.round(r.litres * PRICE)), more = Math.min(paid - r.paid, Math.max(0, this.c.free()));
    if (more > 0) this.c.charge(more); r.paid += more; this.set(r.id, r.from + r.litres); if (now > r.beat) { r.beat = now + 260; this.c.audio()?.pump?.(); }
    this.sheet.show(); if (done) this.stop();
  }
  stop() {
    const r = this.pumping; if (!r) return; this.pumping = null; this.dirty ||= 1; this.flush(); if (r.litres > 0) { const f = this.share(r.id); this.c.audio()?.correct?.(); this.c.toast(`⛽ Đã đổ <b>${dec(r.litres, 2)} lít</b>, hết <b>${this.c.vnd(r.paid)}</b>. Bình còn ${Math.round(f * 100)}%. Lên đường nhé!`, 'ok', 6000); }
    if (this.sheet) { this.sheet.show(); this.sheet.el.querySelector('[data-l]').textContent = dec(r.litres, 2); this.sheet.el.querySelector('[data-m]').textContent = this.c.vnd(r.paid); }
  }

  // ---------------------------------------------------------------- help on the road
  /** Litres that surely reach the nearest petrol station. */
  helpLitres(id = this.id) { const q = specOf(id), n = this.nearest(); return Math.min(q.tank, Math.max(HELP.metres, (n ? n.d : 0) * 1.4) * HELP.reserve * q.rate); }
  openHelp() {
    const { c } = this, id = this.id, q = specOf(id), n = this.nearest(), l = this.helpLitres(id), poor = c.free() < HELP.price, el = modal('fuelHelpModal', 'CỨU HỘ GIAO THÔNG', '🛟 Xe hết xăng'), body = el.querySelector('.act-body');
    body.innerHTML = `<p><b>${VEHICLES[id].name}</b> đã cạn bình. Đội cứu hộ mang tới <b>${dec(l, 2)} lít</b> xăng, đủ chạy tới cây xăng gần nhất${n ? `: <b>${n.name}</b>, cách ${this.far(n.d)}` : ''}.</p>
      <p>${poor ? 'Ví của bạn không đủ phí cứu hộ, nên lần này đội cứu hộ <b>giúp miễn phí</b>.' : `Phí cứu hộ: <b>${c.vnd(HELP.price)}</b>. Ví của bạn: ${c.vnd(c.settings.money)}.`}</p>
      <div class="sh-foot"><button class="btn" data-no>Để sau</button><button class="btn primary" data-yes>${poor ? 'Nhận giúp đỡ miễn phí' : `Gọi cứu hộ · ${c.vnd(HELP.price)}`}</button></div>`;
    const close = () => { el.classList.add('hidden'); c.onClose(); }; body.querySelector('[data-no]').onclick = close;
    body.querySelector('[data-yes]').onclick = () => { if (this.id !== id || this.litres(id) > 0) { close(); return; } if (c.free() >= HELP.price) c.charge(HELP.price); this.set(id, l); this.told = 0; c.player.noFuel = false; this.dirty ||= 1; this.flush(); close(); c.audio()?.correct?.(); c.toast(`🛟 Đội cứu hộ đã đổ giúp <b>${dec(l, 2)} lít</b>. ${n ? `Chạy tới <b>${n.name}</b> đổ thêm nhé, xem ⛽ trên bản đồ.` : ''}`, 'ok', 8000); };
    show(el, { onOpen: c.onOpen, onClose: c.onClose });
  }
}
