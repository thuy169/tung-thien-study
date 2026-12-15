// Thin WebSocket client with typed message handlers, latency and server-clock estimation.
export class Net {
  constructor() {
    this.ws = null; this.handlers = new Map(); this.rtt = 0; this.clockOffset = 0; this.pingTimer = null;
  }

  on(type, fn) { if (!this.handlers.has(type)) this.handlers.set(type, []); this.handlers.get(type).push(fn); }
  emit(type, msg) { for (const fn of this.handlers.get(type) || []) fn(msg); }

  connect(url) {
    return new Promise((resolve, reject) => {
      let ws;
      try { ws = new WebSocket(url); } catch (e) { return reject(new Error('Địa chỉ máy chủ không hợp lệ.')); }
      this.ws = ws;
      const timer = setTimeout(() => { ws.close(); reject(new Error('Hết thời gian kết nối tới máy chủ.')); }, 8000);
      ws.onopen = () => {
        clearTimeout(timer);
        this.pingTimer = setInterval(() => this.send('ping', { c: performance.now() }), 3000);
        resolve();
      };
      ws.onerror = () => { clearTimeout(timer); reject(new Error('Không kết nối được tới máy chủ ' + url)); };
      ws.onclose = () => { clearInterval(this.pingTimer); this.emit('close', {}); };
      ws.onmessage = (ev) => {
        let m; try { m = JSON.parse(ev.data); } catch { return; }
        if (m.t === 'pong') {
          this.rtt = performance.now() - m.c;
          this.clockOffset = m.s + this.rtt / 2 - Date.now();
          this.emit('latency', { rtt: this.rtt });
          return;
        }
        if (m.t === 'session' && m.session?.serverNow) this.clockOffset = m.session.serverNow - Date.now();
        this.emit(m.t, m);
      };
    });
  }

  get open() { return this.ws && this.ws.readyState === 1; }
  serverNow() { return Date.now() + this.clockOffset; }
  send(t, data = {}) { if (this.open) this.ws.send(JSON.stringify({ t, ...data })); }
  close() { if (this.ws) this.ws.close(); }
}

/** Accepts "host", "host:port", "http(s)://host", "ws(s)://host/ws" and returns a ws(s)://.../ws URL. */
export function normaliseServerUrl(input) {
  let s = String(input || '').trim();
  if (!s) return '';
  if (/^https?:\/\//i.test(s)) s = s.replace(/^http/i, 'ws');
  if (!/^wss?:\/\//i.test(s)) s = (/^(localhost|127\.|192\.168\.|10\.|\[?::1)/.test(s) ? 'ws://' : 'wss://') + s;
  const u = new URL(s);
  if (u.pathname === '/' || u.pathname === '') u.pathname = '/ws';
  return u.toString().replace(/\/$/, '');
}
