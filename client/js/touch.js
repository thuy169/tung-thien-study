// Phones and tablets: thumb stick (left), swipe to look (anywhere else), action buttons (right) and a ☰ menu.
// The stick presses the same keys as a keyboard, so walking, cycling and boats all work unchanged.
export const isTouch = /[?&]touch\b/.test(location.search) || /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)
  || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  || (matchMedia('(pointer: coarse)').matches && !matchMedia('(any-pointer: fine)').matches);

// ---------------------------------------------------------------- keyboard hints → button hints
const HAND = 'nút ✋';
const WORDS = [
  [/W để đạp, Shift đạp nhanh, giữ (?:<b>)?R(?:<\/b>)? để bốc đầu, E để xuống xe/, 'Đẩy cần để đạp, đẩy hết cỡ để đạp nhanh, giữ nút 🚲 để bốc đầu, nút ✋ để xuống xe'],
  [/W để (chạy|đạp), Shift (tăng tốc|đạp nhanh), E xuống xe/, 'Đẩy cần để $1, đẩy hết cỡ để $2, nút ✋ để xuống xe'],
  [/W đi tới · S lùi · A\/D rẽ theo hướng nhìn · Shift tăng tốc · E xuống xe/, 'Đẩy cần để chạy, lùi và rẽ · đẩy hết cỡ để tăng tốc · nút ✋ để xuống xe'],
  [/(?:bấm )?(?:<b>)?Xe \(X\)(?:<\/b>)?/g, 'bấm nút 🚗'], [/ \(X\)/g, ' (nút 🚗)'], [/bấm X /g, 'bấm nút 🚗 '], [/ \(J\)/g, ' (nút 💼)'], [/ \(phím cách\)/g, ''],
  [/<b>W\/S<\/b>/g, 'Đẩy cần lên / xuống để'], [/<b>A\/D<\/b> bẻ lái/g, 'sang hai bên để bẻ lái'], [/Shift nhanh hơn/g, 'đẩy hết cỡ để nhanh hơn'],
  [/Nhìn quanh bằng chuột/g, 'Vuốt màn hình để nhìn quanh'],
  [/<b>Giữ chuột trái<\/b>/g, 'Giữ nút <b>😋</b>'], [/giữ chuột trái để ăn/g, 'giữ nút 😋 để ăn'], [/Giữ chuột trái/g, 'Giữ ngón tay'], [/giữ chuột/g, 'giữ ngón tay'], [/thả chuột/g, 'thả tay'],
  [/([Nn])hấn (?:<b>|<kbd>)?E(?:<\/b>|<\/kbd>)?(?![\p{L}\d])/gu, `$1hấn ${HAND}`], [/·\s*E (để|gần)/g, `· ${HAND} $1`], [/\(E\)/g, `(${HAND})`], [/giữ E /g, `giữ ${HAND} `],
  [/<b>C<\/b> ngồi/g, 'nút 🧘 ngồi'], [/([Nn])hấn F(?![\p{L}\d])/gu, '$1hấn nút ❄️'], [/([Nn])hấn Q(?![\p{L}\d])/gu, '$1hấn nút ⤵️'], [/\(Q\)/g, '(nút ⤵️)'],
  [/([Nn])hấn (?:<b>)?B(?:<\/b>)?(?![\p{L}\d])/gu, '$1hấn Micro trong menu ☰'], [/([Nn])hấn (?:<b>)?P(?:<\/b>)?(?![\p{L}\d])/gu, '$1hấn 📱 trong menu ☰'],
  [/([Nn])hấn V(?![\p{L}\d])/gu, '$1hấn Góc nhìn trong menu ☰'], [/([Nn])hấn (?:<kbd>)?Tab(?:<\/kbd>)?/g, '$1hấn nút 📚'], [/\(Tab\)/g, '(nút 📚)'],
];
/** Rewrites "nhấn E", "giữ chuột trái"… for touch screens; unchanged on computers. */
export function touchText(s) { if (!isTouch) return s; for (const [a, b] of WORDS) s = s.replace(a, b); return s; }

const DROP = /^(Q |C |E (đứng dậy|lên bến|xuống xe)|W\/S|A\/D|Shift|giữ R|đi để|S phanh)/;
/** The line under the crosshair: parts that only name another key are dropped, every action has its own button. */
export function touchPrompt(s) {
  return s.split(/\s+·\s+/).filter((p, i) => !i || !DROP.test(p)).map(p => touchText(p).replace(/^E /, '')).join(' · ')
    .replace('Giữ E hoặc chuột trái để lấy lực', `Giữ ${HAND} để lấy lực`).replace('Thả E / chuột để ném', 'Thả tay để ném').replace('Chuột trái: ăn tại chỗ', 'nút 😋 ăn tại chỗ').replace('thả R', 'thả tay').replace('Giữ để ', 'Giữ nút 😋 để ');
}
/** Windows built by other modules: translate the hints in their text as they appear. */
function watchModals() {
  const fix = (n) => {
    const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT);
    for (let t = n.nodeType === 3 ? n : w.nextNode(); t; t = w.nextNode()) { const v = touchText(t.data); if (v !== t.data) t.data = v; }
  };
  const inner = new MutationObserver((l) => { for (const m of l) for (const n of m.addedNodes) if (n.nodeType === 1 || n.nodeType === 3) fix(n); });
  const add = (el) => { if (el.nodeType !== 1 || !el.classList.contains('modal') || el.id === 'packModal') return; fix(el); inner.observe(el, { childList: true, subtree: true }); };
  document.querySelectorAll('.modal').forEach(add);
  new MutationObserver((l) => { for (const m of l) m.addedNodes.forEach(add); }).observe(document.body, { childList: true });
}

// ---------------------------------------------------------------- controls
/**
 * ctx: { player, canvas, open(): bool (a window is open), act: { down, up }, eat(on), drop, snow, sit, wheelie(on),
 *        study, chat, menu(): [[icon, label, fn]], emote(i), refresh() }
 */
export class TouchUI {
  constructor(ctx) {
    this.ctx = ctx; this.stick = null; this.look = null; this.last = '';
    document.body.classList.add('touch'); watchModals();
    const hud = document.getElementById('hud'), el = (html) => { const d = document.createElement('div'); d.innerHTML = html; return d.firstElementChild; };
    this.base = el('<div class="t-stick"><i></i></div>');
    this.top = el('<div class="t-top"><button data-a="jobs" class="t-x" aria-label="Việc làm">💼</button><button data-a="car" class="t-x" aria-label="Gara, gọi xe">🚗</button><button data-a="study" aria-label="Bảng học tập">📚</button><button data-a="chat" aria-label="Chat">💬</button><button data-a="menu" aria-label="Menu">☰</button></div>');
    this.pad = el(`<div class="t-pad"><div class="t-row"><button data-b="eat">😋<small>Ăn</small></button><button data-b="drop">⤵️<small>Cất</small></button><button data-b="wheelie">🚲<small>Bốc đầu</small></button><button data-b="snow">❄️<small>Ném</small></button><button data-b="sit">🧘<small>Ngồi</small></button></div>
      <div class="t-row"><button data-b="jump">⤒<small>Nhảy</small></button><button data-b="act" class="t-act">✋<small>Dùng</small></button></div></div>`);
    hud.append(this.base, this.top, this.pad);
    this.b = Object.fromEntries([...this.pad.querySelectorAll('[data-b]')].map(x => [x.dataset.b, x]));
    const keys = ctx.player.keys;
    this.hold(this.b.act, ctx.act.down, ctx.act.up);
    this.hold(this.b.jump, () => keys.add('Space'), () => keys.delete('Space'));
    this.hold(this.b.eat, () => ctx.eat(true), () => ctx.eat(false));
    this.hold(this.b.wheelie, () => ctx.wheelie(true), () => ctx.wheelie(false));
    this.hold(this.b.drop, ctx.drop); this.hold(this.b.snow, ctx.snow); this.hold(this.b.sit, ctx.sit);
    this.buildMenu();
    this.top.onclick = (e) => { const a = e.target.closest('[data-a]')?.dataset.a; if (a === 'study') ctx.study(); if (a === 'chat') ctx.chat(); if (a === 'jobs' || a === 'car') { if (!ctx.open()) ctx[a](); } if (a === 'menu') { this.drawMenu(); this.sheet.classList.remove('hidden'); ctx.refresh(); } };
    this.bindCanvas();
    addEventListener('blur', () => this.release());
  }
  /** A button that reacts the moment it is touched. No emulated click may follow: it would hit a window that just opened. */
  hold(b, down, up) {
    let id = null;
    const end = (e) => { if (id === null || e.pointerId !== id) return; id = null; b.classList.remove('on'); up?.(); };
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); if (id !== null) return; id = e.pointerId; try { b.setPointerCapture(id); } catch { /* released already */ } b.classList.add('on'); down(); });
    for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(t, end);
    b.addEventListener('touchend', (e) => e.preventDefault(), { passive: false }); b.addEventListener('contextmenu', (e) => e.preventDefault());
  }
  bindCanvas() {
    const c = this.ctx.canvas, P = this.ctx.player;
    c.addEventListener('pointerdown', (e) => {
      if (this.ctx.open()) return;
      if (!this.stick && e.clientX < innerWidth * 0.42 && e.clientY > innerHeight * 0.35) {
        this.stick = { id: e.pointerId, x: e.clientX, y: e.clientY }; this.base.classList.add('on');
        this.base.style.left = e.clientX + 'px'; this.base.style.top = e.clientY + 'px'; this.base.style.bottom = 'auto';
      } else if (!this.look) this.look = { id: e.pointerId, x: e.clientX, y: e.clientY };
      else return;
      try { c.setPointerCapture(e.pointerId); } catch { /* released already */ }
    });
    c.addEventListener('pointermove', (e) => {
      const s = this.stick, l = this.look;
      if (s && e.pointerId === s.id) this.move(e.clientX - s.x, e.clientY - s.y);
      else if (l && e.pointerId === l.id) {
        const k = 0.0062 * P.sensitivity; P.yaw -= (e.clientX - l.x) * k; P.pitch = Math.max(-1.45, Math.min(1.45, P.pitch - (e.clientY - l.y) * k)); l.x = e.clientX; l.y = e.clientY;
      }
    });
    const end = (e) => { if (this.stick?.id === e.pointerId) this.endStick(); if (this.look?.id === e.pointerId) this.look = null; };
    for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) c.addEventListener(t, end);
  }
  move(dx, dy) {
    const R = 52, d = Math.hypot(dx, dy), m = Math.min(1, d / R), k = this.ctx.player.keys, ux = d ? dx / d : 0, uy = d ? dy / d : 0;
    this.base.firstElementChild.style.transform = `translate(${ux * m * R}px, ${uy * m * R}px)`;
    const on = m > 0.18, set = (c, v) => (v ? k.add(c) : k.delete(c));
    set('KeyW', on && uy < -0.38); set('KeyS', on && uy > 0.38); set('KeyA', on && ux < -0.38); set('KeyD', on && ux > 0.38); set('ShiftLeft', m > 0.94);
    this.base.classList.toggle('run', m > 0.94);
    this.ctx.player.joy = on ? { x: ux, z: -uy, m: Math.min(1, m / 0.6) } : null;   // exact direction for walking; slow when pushed lightly
  }
  endStick() {
    this.stick = null; this.move(0, 0); this.base.classList.remove('on'); this.base.style.left = this.base.style.top = this.base.style.bottom = '';
  }
  release() { if (this.stick) this.endStick(); this.look = null; }

  buildMenu() {
    const s = this.sheet = document.createElement('div'); s.id = 'touchMenu'; s.className = 'modal hidden';
    s.innerHTML = '<div class="modal-card glass"><header class="panel-head"><h2>Menu</h2><button class="icon-btn" data-close aria-label="Đóng">✕</button></header><div class="t-emo"></div><div class="t-menu"></div></div>';
    document.body.appendChild(s);
    const close = () => { s.classList.add('hidden'); this.ctx.refresh(); };
    s.onclick = (e) => {
      if (e.target === s || e.target.closest('[data-close]')) return close();
      const m = e.target.closest('[data-m]'), em = e.target.closest('[data-e]');
      if (m) { close(); this.items[+m.dataset.m][2](); } else if (em) { close(); this.ctx.emote(+em.dataset.e); }
    };
  }
  drawMenu() {
    this.items = this.ctx.menu();
    this.sheet.querySelector('.t-emo').innerHTML = ['👋', '👍', '🤔', '🎉', '👏', '❓'].map((x, i) => `<button data-e="${i}">${x}</button>`).join('');
    this.sheet.querySelector('.t-menu').innerHTML = this.items.map(([ic, name], i) => `<button data-m="${i}"><span>${ic}</span>${name}</button>`).join('');
  }
  /** Called every frame. s: { act: label, ready, eat, hand, drop, wheelie, snow, sit, up (sitting now), jump } */
  update(s) {
    const open = this.ctx.open(); if (open) this.release();
    const key = JSON.stringify(s) + open; if (key === this.last) return; this.last = key;
    for (const n of ['eat', 'drop', 'wheelie', 'snow', 'sit', 'jump']) this.b[n].classList.toggle('gone', !s[n]);
    for (const x of [this.base, this.pad]) x.classList.toggle('hidden', open);
    this.b.act.classList.toggle('ready', s.ready);
    const label = (b, t) => { b.querySelector('small').textContent = t; };
    label(this.b.act, s.act); this.b.drop.innerHTML = s.off ? '🚶<small>Xuống xe</small>' : '⤵️<small>Cất</small>'; label(this.b.eat, s.hand ? 'Giữ ăn' : 'Ăn'); label(this.b.sit, s.up ? 'Đứng' : 'Ngồi');
  }
}
