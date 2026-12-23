// Tài khoản trong game: ví tiền, trang phục, quà và điện thoại được lưu trên máy chủ theo tên đăng nhập,
// nên đổi máy hay xóa dữ liệu trình duyệt vẫn còn. Không đăng nhập thì mọi thứ chỉ nằm trên máy này như trước.
import { modal, show } from './rooms.js';

const KEY = 'tts.account.v1';
/** What belongs to the account (everything else in the settings belongs to the device). Petrol goes down with every metre driven, so it travels alone (op 'fuel'):
 *  a drive must never send this device's wallet over what was earned on another one in the meantime. */
const SYNC = ['money', 'look', 'gifts', 'phone', 'owned', 'goods', 'fuel'];
const START = { money: 100000 };
const esc = (s) => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export class Account {
  /** ctx: { settings, save(), wsUrl(): string, box: element in the start menu, onApply() } */
  constructor(ctx) {
    this.ctx = ctx; this.timer = 0; this.muted = false; this.note = '';
    try { const a = JSON.parse(localStorage.getItem(KEY) || 'null'); this.s = a && a.user && a.token ? a : null; } catch { this.s = null; }
    this.last = this.core(); this.lastFuel = this.gas(); this.fuelDirty = false;
    this.ready = this.s ? this.pull() : Promise.resolve();
    const flush = () => this.push(true);
    addEventListener('pagehide', flush); document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });
    this.render();
  }
  get user() { return this.s?.user || ''; }
  write() { try { if (this.s) localStorage.setItem(KEY, JSON.stringify(this.s)); else localStorage.removeItem(KEY); } catch { /* private window */ } }
  pick() { const d = {}; for (const k of SYNC) if (this.ctx.settings[k] !== undefined) d[k] = this.ctx.settings[k]; return d; }
  core() { const d = this.pick(); delete d.fuel; return JSON.stringify(d); }
  gas() { return JSON.stringify(this.ctx.settings.fuel || {}); }
  apply(d) {
    const s = this.ctx.settings;
    for (const k of SYNC) { if (d && d[k] !== undefined && d[k] !== null) s[k] = d[k]; else delete s[k]; }
    if (!Number.isFinite(s.money)) s.money = START.money;
    this.last = this.core(); this.lastFuel = this.gas(); this.fuelDirty = false;
    this.muted = true; this.ctx.save(); this.muted = false;
    this.ctx.onApply?.();
  }
  async call(op, extra = {}, keepalive = false) {
    let url; try { url = this.ctx.wsUrl().replace(/^ws/, 'http').replace(/\/ws\/?$/, '') + '/api/account'; } catch { throw new Error('Địa chỉ máy chủ không hợp lệ.'); }
    let r; try { r = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ op, user: this.s?.user, token: this.s?.token, ...extra }), keepalive }); }
    catch { throw new Error('Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại nhé.'); }
    const j = await r.json().catch(() => null);
    if (!j) throw new Error(r.status === 404 ? 'Máy chủ này chưa hỗ trợ tài khoản.' : 'Máy chủ đang bận, thử lại sau nhé.');
    if (!j.ok) { const e = new Error(j.msg || 'Có lỗi, thử lại nhé.'); e.status = r.status; throw e; }
    return j;
  }
  /** At start-up: what the server has wins, unless this device still holds changes it could not send. */
  async pull() {
    try {
      if (this.s.dirty) return await this.push();
      this.apply((await this.call('load')).data);
    } catch (e) { this.failed(e); }
    this.render();
  }
  failed(e) {
    if (e.status === 401) { this.s = null; this.write(); this.note = 'Phiên đăng nhập đã hết, hãy đăng nhập lại.'; }
    else if (this.s) this.note = 'Chưa lưu được lên máy chủ, sẽ thử lại.';
    this.render();
  }
  /** Called after every settings save: sends the account's part a few seconds after it last changed. */
  changed() {
    if (!this.s || this.muted) return;
    const more = this.core() !== this.last; if (this.gas() !== this.lastFuel) this.fuelDirty = true; if (!more && !this.fuelDirty) return;
    if (more && !this.s.dirty) { this.s.dirty = true; this.write(); }
    clearTimeout(this.timer); this.timer = setTimeout(() => this.push(), 4000);
  }
  async push(keepalive = false) {
    if (!this.s || !(this.s.dirty || this.fuelDirty) || this.busy) return;
    clearTimeout(this.timer); this.busy = true;
    const whole = !!this.s.dirty, snap = this.core(), gas = this.gas();
    try {
      if (whole) await this.call('save', { data: this.pick() }, keepalive); else await this.call('fuel', { fuel: JSON.parse(gas) }, keepalive);
      if (whole) this.last = snap; this.lastFuel = gas; this.note = ''; this.fuelDirty = this.gas() !== gas;
      if (this.s && whole && this.core() === snap) { this.s.dirty = false; this.write(); }
      if (this.s && (this.s.dirty || this.fuelDirty)) this.timer = setTimeout(() => this.push(), 4000);
    } catch (e) { this.failed(e); if (this.s) this.timer = setTimeout(() => this.push(), 20000); }
    this.busy = false; this.render();
  }
  async sign(op, user, pass) {
    const guest = op === 'login' ? this.pick() : { ...START };   // what this device gets back after signing out
    const j = await this.call(op, { user, pass, token: undefined, data: op === 'register' ? this.pick() : undefined });
    this.s = { user: j.user, token: j.token, guest }; this.note = ''; this.write();
    this.apply(j.data); this.render();
  }
  async signOut() {
    await this.push();
    await this.call('logout').catch(() => {});
    const g = this.s?.guest; this.s = null; this.note = ''; this.write();
    this.apply(g || START); this.render();
  }

  render() {
    const b = this.ctx.box; if (!b) return;
    b.innerHTML = this.s
      ? `<span>👤 <b>${esc(this.s.user)}</b> · ví tiền và trang phục được lưu theo tài khoản${this.note ? ` · <em>${esc(this.note)}</em>` : ''}</span><button type="button" class="btn small" data-a="out">Đăng xuất</button>`
      : `<span>👤 ${esc(this.note || 'Chưa đăng nhập: ví tiền và trang phục chỉ lưu trên máy này.')}</span><span class="acc-acts"><button type="button" class="btn small" data-a="login">Đăng nhập</button><button type="button" class="btn small primary" data-a="register">Tạo tài khoản</button></span>`;
    for (const x of b.querySelectorAll('[data-a]')) x.onclick = () => (x.dataset.a === 'out' ? this.signOut() : this.form(x.dataset.a));
  }
  form(op) {
    const reg = op === 'register', el = modal('accountModal', 'TÀI KHOẢN', reg ? 'Tạo tài khoản' : 'Đăng nhập'), body = el.querySelector('.act-body');
    body.innerHTML = `<form class="acc-form" autocomplete="on">
      <label class="field">Tên đăng nhập<input name="user" maxlength="20" autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="vd: minhanh12a1"></label>
      <label class="field">Mật khẩu<input name="pass" type="password" maxlength="72" autocomplete="${reg ? 'new-password' : 'current-password'}"></label>
      ${reg ? '<label class="field">Nhập lại mật khẩu<input name="pass2" type="password" maxlength="72" autocomplete="new-password"></label>' : ''}
      <p class="muted small">${reg
    ? 'Tên đăng nhập gồm 3–20 ký tự: chữ không dấu, số, dấu _ hoặc dấu chấm. Mật khẩu từ 6 ký tự. <b>Hãy đặt mật khẩu riêng cho game này</b>, đừng dùng lại mật khẩu Facebook, Gmail hay Zalo. Game không lưu email nên <b>quên mật khẩu sẽ không lấy lại được</b>. Ví tiền và trang phục hiện có trên máy này sẽ được chuyển vào tài khoản mới.'
    : 'Sau khi đăng nhập, ví tiền và trang phục của tài khoản sẽ thay cho những gì đang có trên máy này. Khi đăng xuất, máy này trở lại như trước lúc đăng nhập.'}</p>
      <div class="error"></div>
      <button class="btn primary" type="submit">${reg ? 'Tạo tài khoản' : 'Đăng nhập'}</button></form>`;
    const f = body.querySelector('form'), err = body.querySelector('.error'), btn = f.querySelector('[type=submit]');
    for (const i of f.querySelectorAll('input')) i.addEventListener('keydown', (e) => e.stopPropagation());
    f.onsubmit = async (e) => {
      e.preventDefault();
      const user = f.user.value.trim().toLowerCase(), pass = f.pass.value;
      if (!/^[a-z0-9_.]{3,20}$/.test(user)) { err.textContent = 'Tên đăng nhập gồm 3–20 ký tự: chữ không dấu, số, dấu _ hoặc dấu chấm.'; return; }
      if (pass.length < 6) { err.textContent = 'Mật khẩu cần ít nhất 6 ký tự.'; return; }
      if (reg && pass !== f.pass2.value) { err.textContent = 'Hai lần nhập mật khẩu chưa giống nhau.'; return; }
      btn.disabled = true; err.textContent = 'Đang gửi…';
      try { await this.sign(op, user, pass); el.classList.add('hidden'); }
      catch (x) { err.textContent = x.message; }
      btn.disabled = false;
    };
    show(el, {}); f.user.focus();
  }
}
