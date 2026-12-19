// Điện thoại: mua ở cửa hàng Điện thoại, mở bằng phím P (hoặc nút 📱).
// Ứng dụng: Gọi điện (bạn đang online – gọi thật bằng giọng nói qua micro; giáo viên – hỏi bài), Máy tính, Máy ảnh, Đồng hồ.
import { modal, show } from './rooms.js';
import { TEACHERS, teacherLabel } from './teachers-data.js';
import { mountGemini } from './gemini-app.js';
import { mountGoogle } from './google-app.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const PHONES = [
  { id: 'brick', name: 'Điện thoại "cục gạch"', price: 390000, color: '#3b4048', desc: 'Pin cả tuần, rơi không vỡ. Nghe gọi, máy tính, đồng hồ.' },
  { id: 'tphone', name: 'Smartphone T-Phone 12', price: 3490000, color: '#2e7dd7', desc: 'Màn hình 6,5", camera 50 MP – đủ mọi ứng dụng.' },
  { id: 'tpro', name: 'T-Phone Pro Max', price: 21990000, color: '#c9a86a', desc: 'Khung titan, camera 3 ống kính, màn hình 120 Hz.' },
  { id: 'pink', name: 'T-Phone Mini (hồng)', price: 2690000, color: '#f48fb1', desc: 'Nhỏ gọn vừa tay, nhiều màu.' },
];
const vnd = (n) => n.toLocaleString('vi-VN') + 'đ';
let timers = [], clView = null;
const stop = () => { timers.forEach(clearInterval); timers = []; clView?.dispose(); clView = null; };

/**
 * ctx: { phone: {id,…}, players(): [{id,name,color}], callPlayer(id), callTeacher(tid), snapshot(), toast, audio,
 *        voice: { mic, supported }, toggleMic(), onOpen, onClose }
 */
export function openPhone(ctx, app = 'home') {
  const ph = PHONES.find(p => p.id === ctx.phone?.id) || PHONES[1];
  const el = modal('phoneModal', 'ĐIỆN THOẠI CỦA BẠN', ph.name, 'phone-modal');
  const body = el.querySelector('.act-body'); body.className = 'act-body ph-body';
  body.innerHTML = `<div class="ph-device" style="--ph:${ph.color}"><div class="ph-notch"></div><div class="ph-status"><span class="ph-time"></span><span>📶 4G 🔋</span></div><div class="ph-scr"></div><button class="ph-homebtn" title="Màn hình chính"></button></div>`;
  const scr = body.querySelector('.ph-scr');
  const tick = () => { const t = body.querySelector('.ph-time'); if (t) t.textContent = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }); };
  stop(); tick(); timers.push(setInterval(tick, 5000));
  const go = (a) => { stop(); timers.push(setInterval(tick, 5000)); ctx.audio?.click?.(); scr.classList.toggle('ph-scr-gemini', a === 'gemini' || a === 'google'); ({ home, call, calc, camera, clock, gemini, google })[a](); };
  body.querySelector('.ph-homebtn').onclick = () => go('home');

  function home() {
    const apps = [['gemini', '✦', 'Gemini'], ['google', '🌐', 'Google'], ['call', '📞', 'Điện thoại'], ['calc', '🧮', 'Máy tính'], ['camera', '📷', 'Máy ảnh'], ['clock', '⏰', 'Đồng hồ']];
    scr.innerHTML = `<div class="ph-wall"><div class="ph-big">${new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}</div><div class="ph-date">${new Date().toLocaleDateString('vi-VN', { weekday: 'long', day: 'numeric', month: 'long' })}</div></div>
      <div class="ph-apps">${apps.map(([a, i, n]) => `<button data-a="${a}"><span>${i}</span>${n}</button>`).join('')}
      <button data-mic><span>${ctx.voice.mic ? '🎙️' : '🔇'}</span>Micro: ${ctx.voice.mic ? 'BẬT' : 'TẮT'}</button></div>`;
    scr.querySelectorAll('[data-a]').forEach(b => b.onclick = () => go(b.dataset.a));
    scr.querySelector('[data-mic]').onclick = async () => { await ctx.toggleMic(); home(); };
  }
  function call() {
    const ps = ctx.players();
    scr.innerHTML = `<h4>Bạn bè đang online</h4>
      ${ps.length ? `<ul class="ph-list">${ps.map(p => `<li><span class="dot" style="background:${p.color}"></span>${esc(p.name)}<button data-p="${p.id}">📞 Gọi</button></li>`).join('')}</ul>` : '<p class="muted small">Chưa có bạn nào khác đang online.</p>'}
      <h4>Giáo viên</h4><ul class="ph-list">${TEACHERS.map(t => `<li><span class="dot" style="background:#ffd54f"></span>${esc(teacherLabel(t))}<button data-t="${t.id}">📞 Gọi</button></li>`).join('')}</ul>
      ${ctx.voice.supported ? '' : '<p class="muted small">Trình duyệt này không hỗ trợ gọi bằng giọng nói.</p>'}`;
    scr.querySelectorAll('[data-p]').forEach(b => b.onclick = () => ctx.callPlayer(Number(b.dataset.p)));
    scr.querySelectorAll('[data-t]').forEach(b => b.onclick = () => ctx.callTeacher(b.dataset.t));
  }
  function gemini() {
    scr.innerHTML = '<div class="ph-gemini"></div>';
    clView = mountGemini(scr.querySelector('.ph-gemini'), { ...ctx, compact: true });
  }
  function google() {
    scr.innerHTML = '<div class="ph-gemini"></div>';
    clView = mountGoogle(scr.querySelector('.ph-gemini'), { ...ctx, compact: true });
  }
  function calc() {
    const K = ['C', '(', ')', '÷', '7', '8', '9', '×', '4', '5', '6', '−', '1', '2', '3', '+', '0', '.', '√', '='];
    scr.innerHTML = `<div class="ph-disp"><small></small><b>0</b></div><div class="ph-keys">${K.map(k => `<button data-k="${k}">${k}</button>`).join('')}</div>`;
    let expr = '';
    const disp = scr.querySelector('.ph-disp b'), hist = scr.querySelector('.ph-disp small');
    const ev = (s) => {
      const js = s.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/√\(/g, 'Math.sqrt(').replace(/√(\d+(\.\d+)?)/g, 'Math.sqrt($1)');
      if (!/^[\d+\-*/().\sMathsqrt]*$/.test(js)) throw new Error('bad');
      const v = Function('"use strict";return (' + js + ')')(); if (!isFinite(v)) throw new Error('bad');
      return Math.round(v * 1e10) / 1e10;
    };
    scr.querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
      const k = b.dataset.k;
      if (k === 'C') expr = '';
      else if (k === '=') { try { const v = ev(expr); hist.textContent = expr + ' ='; expr = String(v); } catch { hist.textContent = 'Lỗi biểu thức'; expr = ''; } }
      else expr += k;
      disp.textContent = expr || '0'; ctx.audio?.click?.();
    });
  }
  function camera() {
    scr.innerHTML = `<img class="ph-shot" alt=""><div class="row gap"><button class="btn primary" data-snap>📸 Chụp</button><a class="btn" data-dl download="tung-thien.jpg">Lưu ảnh</a></div>`;
    const img = scr.querySelector('.ph-shot'), dl = scr.querySelector('[data-dl]');
    const snap = () => { const u = ctx.snapshot(); if (u) { img.src = u; dl.href = u; } };
    scr.querySelector('[data-snap]').onclick = () => { snap(); ctx.audio?.pop?.(); };
    snap();
  }
  function clock() {
    scr.innerHTML = `<div class="ph-clock"></div><div class="ph-date"></div><div class="ph-sw">00:00.0</div><div class="row gap"><button class="btn" data-sw>Bấm giờ</button><button class="btn" data-rs>Đặt lại</button></div>`;
    let t0 = 0, acc = 0, run = false;
    const t = () => {
      if (!scr.querySelector('.ph-clock')) return;
      const d = new Date();
      scr.querySelector('.ph-clock').textContent = d.toLocaleTimeString('vi-VN');
      scr.querySelector('.ph-date').textContent = d.toLocaleDateString('vi-VN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
      const ms = acc + (run ? performance.now() - t0 : 0);
      scr.querySelector('.ph-sw').textContent = `${String(Math.floor(ms / 60000)).padStart(2, '0')}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}.${Math.floor(ms / 100) % 10}`;
    };
    scr.querySelector('[data-sw]').onclick = (e) => { if (run) { acc += performance.now() - t0; run = false; e.target.textContent = 'Tiếp tục'; } else { t0 = performance.now(); run = true; e.target.textContent = 'Dừng'; } };
    scr.querySelector('[data-rs]').onclick = () => { acc = 0; t0 = performance.now(); };
    t(); timers.push(setInterval(t, 100));
  }
  go(app);
  show(el, { ...ctx, onClose: () => { stop(); ctx.onClose?.(); } });
}

/** Phone shop page (in the Điện thoại shop modal). */
export function phoneShopHtml(owned) {
  return `<p class="muted small">Chọn một chiếc điện thoại. Mua xong nhấn <b>P</b> (hoặc nút 📱 trên màn hình) để mở máy, gọi cho bạn bè đang online hoặc gọi hỏi bài thầy cô.</p>
    <div class="ph-shop">${PHONES.map(p => `<div class="ph-card ${owned === p.id ? 'own' : ''}"><div class="ph-mini" style="--ph:${p.color}"><i></i></div><b>${esc(p.name)}</b><span class="muted small">${esc(p.desc)}</span><span class="ph-price">${vnd(p.price)}</span>
      <button class="btn ${owned === p.id ? '' : 'primary'}" data-buy="${p.id}">${owned === p.id ? '✓ Đang dùng – mở máy' : 'Mua máy này'}</button></div>`).join('')}</div>`;
}

// ---------------------------------------------------------------- calls between players
let actx = null, ringOsc = null;
function ring(on, outgoing) {
  if (ringOsc) { clearInterval(ringOsc); ringOsc = null; }
  if (!on) return;
  try { actx = actx || new AudioContext(); } catch { return; }
  const beep = () => {
    const t = actx.currentTime;
    for (const [dt, f] of outgoing ? [[0, 425]] : [[0, 880], [0.18, 660], [0.36, 880], [0.54, 660]]) {
      const o = actx.createOscillator(), g = actx.createGain(); o.frequency.value = f; o.type = 'sine';
      g.gain.setValueAtTime(0.0001, t + dt); g.gain.exponentialRampToValueAtTime(0.18, t + dt + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dt + (outgoing ? 1.0 : 0.16));
      o.connect(g).connect(actx.destination); o.start(t + dt); o.stop(t + dt + 1.1);
    }
  };
  beep(); ringOsc = setInterval(beep, outgoing ? 3000 : 1600);
}

export class Calls {
  /** opts: { voice, send(type,data), nameOf(id), toast(html,kind), onState() } */
  constructor(opts) {
    Object.assign(this, opts);
    this.state = 'idle'; this.peer = null; this.t0 = 0;
    this.chip = document.createElement('div'); this.chip.className = 'call-chip hidden'; document.body.appendChild(this.chip);
    this.timer = setInterval(() => this.render(), 500);
  }
  render() {
    const c = this.chip, n = esc(this.nameOf(this.peer) || 'bạn');
    if (this.state === 'idle') { c.classList.add('hidden'); return; }
    c.classList.remove('hidden');
    const s = Math.floor((performance.now() - this.t0) / 1000), tm = `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
    const html = this.state === 'calling' ? `<span>📞 Đang gọi <b>${n}</b>…</span><button data-end class="red">Hủy</button>`
      : this.state === 'ringing' ? `<span>📲 <b>${n}</b> đang gọi cho bạn</span><button data-ok class="green">Nghe</button><button data-end class="red">Từ chối</button>`
      : `<span>🟢 Đang nói chuyện với <b>${n}</b> · ${tm}</span><button data-end class="red">Kết thúc</button>`;
    if (c.dataset.h !== html) {
      c.dataset.h = html; c.innerHTML = html;
      c.querySelector('[data-end]').onclick = () => this.hangup();
      const ok = c.querySelector('[data-ok]'); if (ok) ok.onclick = () => this.accept();
    }
  }
  async call(id) {
    if (this.state !== 'idle') { this.toast('Bạn đang trong một cuộc gọi khác.'); return; }
    try { await this.voice.ensureStream(); } catch { this.toast('Không mở được micro – hãy cho phép trình duyệt dùng micro (biểu tượng 🔒 cạnh thanh địa chỉ).', 'bad'); this.voice.releaseIfIdle(); return; }
    this.state = 'calling'; this.peer = id; this.t0 = performance.now();
    this.send('sig', { to: id, k: 'ring' }); ring(true, true); this.render(); this.onState?.();
    clearTimeout(this.to); this.to = setTimeout(() => { if (this.state === 'calling') { this.toast(`${esc(this.nameOf(id))} không bắt máy.`); this.hangup(); } }, 30000);
  }
  async accept() {
    if (this.state !== 'ringing') return;
    try { await this.voice.startCall(this.peer); } catch { this.toast('Không mở được micro – hãy cho phép trình duyệt dùng micro.', 'bad'); this.hangup(); return; }
    ring(false); this.send('sig', { to: this.peer, k: 'accept' });
    this.state = 'talking'; this.t0 = performance.now(); this.render(); this.onState?.();
  }
  hangup(silent) {
    if (this.state === 'idle') return;
    if (!silent) this.send('sig', { to: this.peer, k: this.state === 'ringing' ? 'decline' : 'hangup' });
    ring(false); clearTimeout(this.to);
    if (this.state === 'talking') this.voice.endCall(); else this.voice.releaseIfIdle();
    this.state = 'idle'; this.peer = null; this.render(); this.onState?.();
  }
  /** Call signalling (ring / accept / decline / hangup / busy). */
  async onSig(from, k) {
    if (k === 'ring') {
      if (this.state !== 'idle') { this.send('sig', { to: from, k: 'busy' }); return; }
      this.state = 'ringing'; this.peer = from; this.t0 = performance.now(); ring(true, false); this.render();
      this.toast(`📲 <b>${esc(this.nameOf(from))}</b> đang gọi cho bạn – bấm <b>Nghe</b> ở góc màn hình.`, 'ok', 6000);
      clearTimeout(this.to); this.to = setTimeout(() => { if (this.state === 'ringing' && this.peer === from) this.hangup(); }, 30000);
      return;
    }
    if (from !== this.peer) return;
    if (k === 'accept' && this.state === 'calling') {
      ring(false); clearTimeout(this.to);
      try { await this.voice.startCall(from); } catch { this.hangup(); return; }
      this.state = 'talking'; this.t0 = performance.now(); this.render(); this.toast(`🟢 ${esc(this.nameOf(from))} đã nghe máy.`, 'ok');
    }
    if (k === 'decline' || k === 'busy') { this.toast(k === 'busy' ? `${esc(this.nameOf(from))} đang bận máy.` : `${esc(this.nameOf(from))} đã từ chối cuộc gọi.`); this.hangup(true); }
    if (k === 'hangup') { if (this.state === 'talking') this.toast('📴 Cuộc gọi đã kết thúc.'); this.hangup(true); }
  }
  left(id) { if (this.peer === id) { this.toast('📴 Người kia đã rời trường – cuộc gọi kết thúc.'); this.hangup(true); } }
}
