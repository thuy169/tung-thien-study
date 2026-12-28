// Top-down map with live player dots and quick travel. Three views of the one continuous world: the campus, the streets around you
// (built from the map cells that are loaded) and the whole Sơn Tây area. TRUE NORTH IS ALWAYS UP: the game's axes follow the school's
// plot and are turned from it (geo.js), so every point goes through toScreen(). Wheel / buttons zoom, dragging moves the map.
import { EAST, EAST_W } from './roads.js';
import { NORTH } from './geo.js';
import { pumpIcon } from './minimap.js';
import { WALKIN, plotOf } from './schoolshops.js';
import { blockOutlines } from './housebits.js';
import { ON, RIVER, HONG, RIGHT, DAM } from './mapedge.js';
import { lonLatToWorld } from './geo.js';
import { OUTLINE } from './citadel.js';
const GROUND = { c: '#cfcabd', e: '#cdb48c' };      // concrete yards, bare earth
const NC = Math.cos(NORTH), NS = Math.sin(NORTH);
const COLORS = { water: '#2f6f78', building: '#f3f1ea', paving: '#cfd3d8', pitch: '#4bab4a', court: '#3aa65a', garden: '#8cc66f', shed: '#3f7fd0', gate: '#e9782b' };
/** The school's plot as surveyed (digitised from the Thanh Bình plan, a few metres of error), world x/z in metres. */
export const PLOT = [[-42.8, -68.6], [102.2, -68.0], [105.4, -62.2], [76.0, 60.2], [73.8, 68.1], [70.0, 77.5], [55.5, 98.2], [17.3, 94.2], [11.0, 129.8], [3.3, 129.7], [-2.9, 138.9], [-26.3, 131.4], [-46.4, 136.1], [-62.7, 142.1], [-74.5, 133.2], [-79.7, 120.6], [-74.8, 105.5], [-83.6, 94.4], [-92.5, 90.2], [-111.9, 95.8], [-120.2, 93.2], [-122.4, 86.1], [-123.9, 52.3], [-125.9, 23.2], [-119.7, 7.9], [-103.3, -6.7], [-60.4, -41.2], [-43.2, -56.8]];
const PLAN_CELL = [[-42.8, -68.6], [102.2, -68.0], [106.5, -67.2], [109.5, -63.4], [79.9, 63.3], [76.8, 73.6], [70.2, 77.7], [-28.3, 70.2], [-62.3, 66.4], [-87.1, 58.1], [-106.3, 45.4], [-120.0, 31.0], [-139.3, 4.5], [-139.1, -2.4], [-65.0, -57.7], [-51.3, -65.2]];
const FONT = '"Segoe UI", Arial', plain = (s) => s.normalize('NFC').toLowerCase().replace(/\s*[(–].*$/, '').replace(/trung học cơ sở/g, 'thcs').replace(/trung học phổ thông/g, 'thpt').replace(/(uỷ|ủy) ban nhân dân/g, 'ubnd').replace(/^((trụ sở|đảng uỷ|đảng ủy|hđnd)[\s-]*)+/, '').trim();
const short = (p) => p.short || p.name.replace(/\s*\(.*$/, ''), WATER = '#4f8f99', LAND = '#e2d9c7', DETAIL = 0.5, SHARP = 1.5;      // DETAIL: from so many pixels a metre on the wide map shows houses and lanes too; SHARP: the closest it goes
/** Names that do not belong on a school map: private lodgings and firms, and army premises (kept blank on purpose); filling stations under a company's name (the two with pumps have pins of their own). */
const hidden = (l) => ['hotel', 'motel', 'attraction', 'information', 'fuel', 'bank', 'resort'].includes(l.k) || /quân y|hậu cần|nhà của|nha nghi|nhà thiếu nhi/i.test(l.n);

/** Keeps words from lying on top of each other: a label is drawn only where its box is still free. */
class Labels {
  constructor(ctx, w, h) { this.ctx = ctx; this.w = w; this.h = h; this.b = []; }
  free(b) { return b[0] >= 3 && b[1] >= 3 && b[2] <= this.w - 3 && b[3] <= this.h - 3 && !this.b.some(u => u[0] < b[2] && u[2] > b[0] && u[1] < b[3] && u[3] > b[1]); }
  block(x, y, rx, ry = rx) { this.b.push([x - rx, y - ry, x + rx, y + ry]); }
  /** lines: [[text, size, weight]…] centred on (x, y); tries the offsets one after the other. */
  put(lines, x, y, { fill = '#1d2a44', halo = 'rgba(255,255,255,.9)', at = [[0, 0]], pad = 3, gap = 9, force = false } = {}) {
    const { ctx } = this; let W = 0, H = 0; for (const l of lines) { ctx.font = `${l[2] || 700} ${l[1]}px ${FONT}`; l[3] = ctx.measureText(l[0]).width; W = Math.max(W, l[3]); H += l[1] * 1.22; }
    for (const [ax, ay] of at) {
      const cx = x + ax * (W / 2 + gap), cy = y + ay * (H / 2 + gap), b = [cx - W / 2 - pad, cy - H / 2 - pad + 1, cx + W / 2 + pad, cy + H / 2 + pad - 1]; if (!this.free(b) && !(force && ax === at.at(-1)[0] && ay === at.at(-1)[1])) continue;
      this.b.push(b); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; let yy = cy - H / 2;
      for (const l of lines) { ctx.font = `${l[2] || 700} ${l[1]}px ${FONT}`; const h = l[1] * 1.22; if (halo) { ctx.lineWidth = 3.5; ctx.strokeStyle = halo; ctx.strokeText(l[0], cx, yy + h / 2); } ctx.fillStyle = fill; ctx.fillText(l[0], cx, yy + h / 2); yy += h; }
      return b;
    }
    return null;
  }
  /** One line written along a street. */
  along(text, x, y, ang, size, fill) {
    const { ctx } = this; ctx.font = `600 ${size}px ${FONT}`; const w = ctx.measureText(text).width, n = Math.max(1, Math.ceil(w / 26)), bs = [], c = Math.cos(ang), s = Math.sin(ang);
    for (let i = 0; i < n; i++) { const t = ((i + 0.5) / n - 0.5) * w, k = w / n / 2; bs.push([x + c * t - k - 1, y + s * t - 9, x + c * t + k + 1, y + s * t + 9]); }
    if (!bs.every(b => this.free(b))) return false; this.b.push(...bs);
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,.88)'; ctx.strokeText(text, 0, 0); ctx.fillStyle = fill; ctx.fillText(text, 0, 0); ctx.restore(); return true;
  }
}
const AROUND = [[0, -1], [0, 1], [1, 0], [-1, 0], [1, -1], [-1, -1], [1, 1], [-1, 1]], AWAY = [...AROUND, ...[1.9, 2.7, 3.6, 4.6, 5.8].flatMap(k => AROUND.map(([a, b]) => [a * k, b * k])), [0, -1.9]];

export class CampusMap {
  constructor(canvas, placesEl, world, onTravel, region = null) {
    this.canvas = canvas; this.ctx = canvas.getContext('2d'); this.world = world; this.onTravel = onTravel; this.region = region; this.mode = 'auto'; this.shown = 'campus'; this.placesEl = placesEl;
    this.zoom = 1; this.pan = [0, 0]; this.view = { cx: 0, cy: 0, s: 1 }; this.w = 1100; this.h = 760; this.base = 1; this.mid = [0, 0]; this.hits = []; this.taps = [];
    const mk = (label, fn, mode) => { const b = document.createElement('button'); b.className = 'btn small'; b.textContent = label; if (mode) b.dataset.mode = mode; b.onclick = () => { fn(); this.redraw?.(); }; return b; };
    const bar = document.createElement('div'); bar.className = 'map-modes'; bar.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;margin:0 0 8px';
    for (const [m, label] of [['auto', '🧭 Tự chọn'], ['campus', '🏫 Sân trường'], ['near', '📍 Quanh tôi'], ['all', '🗺️ Toàn vùng Sơn Tây']]) bar.appendChild(mk(label, () => { this.mode = m; this.reset(); }, m));
    bar.append(mk('➕', () => this.zoomBy(1.5)), mk('➖', () => this.zoomBy(1 / 1.5)), mk('⌖ Về giữa', () => this.reset()));
    placesEl.parentNode.insertBefore(bar, placesEl); this.bar = bar;
    // drag to move, wheel to zoom, a click without moving travels
    const pos = (e) => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) * this.w / r.width, (e.clientY - r.top) * this.h / r.height]; };
    canvas.style.touchAction = 'none'; let drag = null; const touches = new Map(); let pinch = 0;
    canvas.addEventListener('pointerdown', (e) => { touches.set(e.pointerId, pos(e)); drag = { p: pos(e), moved: false }; try { canvas.setPointerCapture(e.pointerId); } catch { /* gone */ } });
    canvas.addEventListener('pointermove', (e) => {
      if (!touches.has(e.pointerId)) return; const q = pos(e); touches.set(e.pointerId, q);
      if (touches.size === 2) { const [a, b] = [...touches.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) this.zoomBy(d / pinch); pinch = d; if (drag) drag.moved = true; this.redraw?.(); return; }
      if (!drag) return; const dx = q[0] - drag.p[0], dy = q[1] - drag.p[1]; if (!drag.moved && Math.hypot(dx, dy) < 7) return;
      drag.moved = true; drag.p = q; this.pan[0] -= dx / this.view.s; this.pan[1] -= dy / this.view.s; this.redraw?.();
    });
    const end = (e) => { touches.delete(e.pointerId); pinch = 0; };
    canvas.addEventListener('pointercancel', end);
    canvas.addEventListener('pointerup', (e) => {
      const d = drag, q = pos(e); end(e); drag = null; if (!d || d.moved) return;
      // only what is drawn can be hit: a dot right under the finger, then the names that belong to the dots, then the nearest dot
      const dot = (bd, best = null) => { for (const h of this.hits) { const k = Math.hypot(h.x - q[0], h.y - q[1]); if (k < bd) { bd = k; best = h; } } return best; };
      (dot(10) || this.taps.find(({ b }) => q[0] >= b[0] && q[0] <= b[2] && q[1] >= b[1] && q[1] <= b[3]) || dot(e.pointerType === 'touch' ? 26 : 18))?.act();
    });
    new ResizeObserver(() => this.redraw?.()).observe(canvas);
    canvas.addEventListener('wheel', (e) => { e.preventDefault(); this.zoomBy(e.deltaY < 0 ? 1.2 : 1 / 1.2, pos(e)); this.redraw?.(); }, { passive: false });
  }
  reset() { this.zoom = 1; this.pan = [0, 0]; }
  zoomBy(k, q = null) {
    const z = Math.max(1, Math.min(this.most(), this.zoom * k)), r = z / this.zoom; if (r === 1) return;
    if (q) { const dx = (q[0] - this.w / 2) / this.view.s, dy = (q[1] - this.h / 2) / this.view.s; this.pan[0] += dx * (1 - 1 / r); this.pan[1] += dy * (1 - 1 / r); this.view.s *= r; }
    this.zoom = z; if (z === 1) this.pan = [0, 0];
  }
  most() { return this.shown === 'all' ? Math.max(6, SHARP / this.base) : 6; }
  /** Goes so close that these places fill the picture; false when it is as close as it gets. */
  zoomTo(ps) {
    const q = ps.map(p => this.mxy(p.x, p.z)), x = q.map(p => p[0]), y = q.map(p => p[1]), x0 = Math.min(...x), x1 = Math.max(...x), y0 = Math.min(...y), y1 = Math.max(...y), top = this.base * this.most();
    const s = Math.min(top, Math.max(this.view.s * 1.6, Math.min(this.w * 0.62 / Math.max(1, x1 - x0), this.h * 0.62 / Math.max(1, y1 - y0)))); if (s < this.view.s * 1.05) return false;
    this.zoom = s / this.base; this.pan = [(x0 + x1) / 2 - this.mid[0], (y0 + y1) / 2 - this.mid[1]]; this.redraw?.(); return true;
  }

  // ---------------------------------------------------------------- list beside the map
  /** me: {x, z} – the places are listed the nearest first. */
  list(me) {
    const el = this.placesEl; el.innerHTML = '';
    this.search ||= (() => { const i = document.createElement('input'); i.type = 'search'; i.placeholder = '🔎 Tìm địa điểm…'; i.setAttribute('aria-label', 'Tìm địa điểm'); i.className = 'map-search'; i.oninput = () => this.filter(); el.parentNode.insertBefore(i, el); return i; })();
    this.search.value = '';
    const group = (t) => { const h = document.createElement('div'); h.className = 'map-group'; h.textContent = t; el.appendChild(h); };
    const button = (icon, p, d) => { const b = document.createElement('button'); b.className = 'btn small'; b.textContent = `${icon} ${p.name}${d === undefined ? '' : ` · ${d < 950 ? Math.round(d / 10) * 10 + ' m' : (d / 1000).toFixed(1).replace('.', ',') + ' km'}`}`; b.onclick = () => this.onTravel(p); el.appendChild(b); };
    group('Trong trường'); for (const p of this.world.places) button('📍', p);
    const rg = this.region;
    if (rg?.ready) {
      group('Sơn Tây (gần nhất trước)');
      for (const [p, d] of rg.places.map(p => [p, Math.hypot(p.x - me.x, p.z - me.z)]).sort((a, b) => a[1] - b[1])) button(p.fuel ? '⛽' : /Thành cổ/.test(p.group) ? '🏯' : /Đường Lâm/.test(p.group) ? '🏘️' : /[Nn]hà thờ/.test(p.name) ? '⛪' : /[Cc]hùa|[Đđ]ền|[Đđ]ình|[Ll]ăng/.test(p.name) ? '🛕' : /^(Hồ|Đê phía bắc) /.test(p.name) ? '🏞️' : '🛣️', p, d);
    }
    const rooms = (this.world.roomPlaces || []).slice().sort((a, b) => a.name.localeCompare(b.name, 'vi'));
    if (rooms.length) { group('Phòng chức năng trong trường'); for (const p of rooms) button('🚪', p); }
  }
  /** Search box: accents and capitals do not matter. */
  filter() {
    const bare = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase(), q = bare(this.search.value.trim()); let head = null, any = false;
    for (const e of this.placesEl.children) {
      if (e.className === 'map-group') { if (head) head.hidden = !any; head = e; any = false; continue; }
      e.hidden = !!q && !bare(e.textContent).includes(q); if (!e.hidden) any = true;
    }
    if (head) head.hidden = !any;
  }

  // ---------------------------------------------------------------- north-up projection
  get scale() { return this.view.s; }
  mxy(x, z) { return [NC * x - NS * z, NS * x + NC * z]; }
  toScreen(x, z) { const v = this.view; return [(NC * x - NS * z - v.cx) * v.s + this.w / 2, (NS * x + NC * z - v.cy) * v.s + this.h / 2]; }
  toWorld(px, py) { const v = this.view, mx = (px - this.w / 2) / v.s + v.cx, my = (py - this.h / 2) / v.s + v.cy; return [NC * mx + NS * my, -NS * mx + NC * my]; }
  /** Fits the points, then applies the player's own zoom and shift. */
  fit(pts, margin = 1.06) {
    const q = pts.map(p => this.mxy(p[0], p[1])), x0 = Math.min(...q.map(p => p[0])), x1 = Math.max(...q.map(p => p[0])), y0 = Math.min(...q.map(p => p[1])), y1 = Math.max(...q.map(p => p[1]));
    this.look((x0 + x1) / 2, (y0 + y1) / 2, Math.min(this.w / (x1 - x0), this.h / (y1 - y0)) / margin);
  }
  /** The middle and scale of the picture at zoom 1, then the player's own zoom and shift. hold: the shift never leaves that first picture. */
  look(cx, cy, s, hold = false) {
    this.base = s; this.mid = [cx, cy]; if (hold) { const k = (1 - 1 / this.zoom) / 2 / s; this.pan = [this.w, this.h].map((l, i) => Math.max(-l * k, Math.min(l * k, this.pan[i]))); }
    this.view = { cx: cx + this.pan[0], cy: cy + this.pan[1], s: s * this.zoom };
  }
  poly(pts) { const { ctx } = this; ctx.beginPath(); pts.forEach(([x, z], i) => { const [a, b] = this.toScreen(x, z); i ? ctx.lineTo(a, b) : ctx.moveTo(a, b); }); ctx.closePath(); }
  line(pts) { const { ctx } = this; ctx.beginPath(); pts.forEach(([x, z], k) => { const [a, b] = this.toScreen(x, z); k ? ctx.lineTo(a, b) : ctx.moveTo(a, b); }); ctx.stroke(); }
  pin(p, r = 5, col = '#d7261e') { const { ctx } = this, [x, y] = this.toScreen(p.x, p.z); if (p.fuel) { ctx.fillStyle = p.fuel; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#fff'; pumpIcon(ctx, x, y, 5.6); return [x, y]; } ctx.fillStyle = col; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); return [x, y]; }

  draw(players, me) {
    this.size(); const mine = players.find(p => p.id === me), rg = this.region, out = !!(rg?.ready && mine && rg.has(mine.x, mine.z));
    const shown = this.mode === 'auto' ? (out ? 'near' : 'campus') : (this.mode !== 'campus' && !rg?.ready ? 'campus' : this.mode);
    if (shown !== this.shown) { this.shown = shown; this.reset(); }
    for (const b of this.bar.children) if (b.dataset.mode) b.style.outline = b.dataset.mode === this.mode ? '2px solid #ffd54a' : '';
    const card = this.canvas.closest('.modal-card'), title = card?.querySelector('h2'), eyebrow = card?.querySelector('.eyebrow');
    if (title) title.textContent = shown === 'campus' ? 'Bản đồ Trường THPT Tùng Thiện' : shown === 'near' ? 'Bản đồ phố xá quanh bạn' : 'Bản đồ toàn vùng Sơn Tây';
    if (eyebrow) eyebrow.textContent = shown === 'campus' ? 'TỔNG MẶT BẰNG' : 'DỮ LIỆU © OPENSTREETMAP CONTRIBUTORS · NHÀ: GOOGLE OPEN BUILDINGS';
    const { ctx, w, h } = this, L = this.L = new Labels(ctx, w, h); this.hits = []; this.taps = [];
    L.block(w - 32, 44, 34, 46); if (shown !== 'campus') L.block(70, h - 20, 76, 24);      // north arrow and the ruler in the corner
    this.me = mine; this.owned = false; const free = () => { if (mine) L.block(...this.toScreen(mine.x, mine.z), 7); }; this.free = free;      // names that can stand elsewhere leave room for the player
    if (shown === 'campus') this.drawCampus(players, me); else if (shown === 'near') this.drawNear(players, me, mine); else this.drawAll(players, me);
    this.north();
  }
  /** The picture has as many points as the screen shows; everything is drawn in the units of the page, so that letters have the same size on every screen. */
  size() {
    const { canvas } = this, r = canvas.getBoundingClientRect(), d = this.dpr = Math.min(2.5, Math.max(1, window.devicePixelRatio || 1)); if (r.width > 40 && r.height > 40) { this.w = Math.round(r.width); this.h = Math.round(r.height); }
    const a = Math.round(this.w * d), b = Math.round(this.h * d); if (canvas.width !== a || canvas.height !== b) { canvas.width = a; canvas.height = b; } this.ctx.setTransform(d, 0, 0, d, 0, 0);
  }
  /** The players come last: their names give way to the names of places, their own dot is always seen. */
  dots(players, me, floors = true) {
    const { ctx, L } = this, l = [...players].sort((a, b) => (a.id === me) - (b.id === me)), at = l.map(p => this.toScreen(p.x, p.z));
    l.forEach((p, i) => {
      const [x, y] = at[i], r = p.id === me ? 8 : 6;
      ctx.fillStyle = p.color; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      if (p.id === me) { const [a, b] = this.mxy(-Math.sin(p.yaw), -Math.cos(p.yaw)); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + a * 20, y + b * 20); ctx.stroke(); }
    });
    if (!this.owned) this.own(this.me, floors);
    l.forEach((p, i) => { const [x, y] = at[i]; if (p.id === me || x < 0 || y < 0 || x > this.w || y > this.h) return; const b = L.put([[p.name + (floors && p.floor ? ` (T${p.floor + 1})` : ''), 13, 700]], x, y, { fill: '#fff', halo: 'rgba(0,0,0,.65)', at: AWAY.slice(0, 16), gap: 13 }); L.block(x, y, 7); if (b) this.lead(b, x, y); });
  }
  /** A thin line from a name that stands far off to its place. */
  lead(b, x, y, col = '#1d2a44') { const { ctx } = this, u = Math.max(b[0], Math.min(b[2], x)), v = Math.max(b[1], Math.min(b[3], y)); if (Math.hypot(u - x, v - y) > 16) { ctx.strokeStyle = col; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(u, v); ctx.stroke(); } }
  /** The player's own name: after the places one can jump to, before all other names, which have more room to give way. */
  own(p, floors = false) { if (!p) return; const [x, y] = this.toScreen(p.x, p.z); this.owned = true; if (x < 0 || y < 0 || x > this.w || y > this.h) return; const b = this.L.put([[p.name + (floors && p.floor ? ` (T${p.floor + 1})` : ''), 13, 700]], x, y, { fill: '#fff', halo: 'rgba(0,0,0,.65)', at: AWAY, gap: 13, force: true }); if (b) this.lead(b, x, y); }
  north() {      // true north: straight up on every map
    const { ctx } = this, x = this.w - 32, y = 40;
    ctx.fillStyle = 'rgba(255,255,255,.88)'; ctx.beginPath(); ctx.arc(x, y + 4, 27, 0, 7); ctx.fill();
    ctx.fillStyle = '#c62828'; ctx.beginPath(); ctx.moveTo(x, y - 19); ctx.lineTo(x + 8, y + 5); ctx.lineTo(x, y); ctx.lineTo(x - 8, y + 5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#222'; ctx.font = `bold 13px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('Bắc', x, y + 18);
  }
  /** A bar of a round length: right on every screen and at every zoom. */
  ruler(x = 14) {
    const { ctx, h } = this, s = this.scale, m = 110 / s, e = 10 ** Math.floor(Math.log10(m)), len = [5, 2, 1].find(k => k * e <= m) * e, px = len * s, y = h - 14, t = len < 1000 ? len + ' m' : len / 1000 + ' km';
    ctx.lineCap = 'butt'; ctx.lineJoin = 'miter'; for (const [w, c] of [[5, 'rgba(255,255,255,.9)'], [2, '#222']]) { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(x, y - 7); ctx.lineTo(x, y); ctx.lineTo(x + px, y); ctx.lineTo(x + px, y - 7); ctx.stroke(); }
    ctx.font = `700 12px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.strokeText(t, x + px / 2, y - 11); ctx.fillStyle = '#222'; ctx.fillText(t, x + px / 2, y - 11);
  }
  /** The school's plan, what lies on top last. */
  shapes() { const order = ['water', 'paving', 'garden', 'pitch', 'court', 'shed', 'building', 'gate']; return this.world.mapShapes.filter(q => q.kind !== 'fence').sort((p, q) => order.indexOf(p.kind) - order.indexOf(q.kind)); }

  drawCampus(players, me) {
    this.fit(PLOT, 1.13);
    const { ctx, L, w, h } = this, s = this.scale;
    ctx.fillStyle = '#7fae5e'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#5b5e63'; ctx.lineCap = 'butt'; ctx.lineJoin = 'round'; ctx.lineWidth = EAST_W * s; this.line(EAST);
    if (this.region?.ready) {      // the lanes and houses round the school
      const cells = [...this.region.cells.values()].filter(c => Math.max(Math.abs(c.cfg.rect[0] + 150), Math.abs(c.cfg.rect[2] + 150)) < 200);
      for (const c of cells) for (const g of c.green) if (GROUND[g.k] && g.r.length > 2) { this.poly(g.r); ctx.fillStyle = GROUND[g.k]; ctx.fill(); }
      ctx.fillStyle = COLORS.water; for (const c of cells) for (const w of c.water) { this.poly(w); ctx.fill(); }
      for (const c of cells) for (const r of c.lines || c.roads) { ctx.lineWidth = r.w * s; this.line(r.p); }
      ctx.fillStyle = '#c9c1b0'; for (const c of cells) for (const o of c.houses) { this.poly(o.r); ctx.fill(); } for (const o of WALKIN) { this.poly(plotOf(o)); ctx.fill(); }
    }
    const shapes = this.shapes();
    for (const sh of shapes) {
      this.poly(sh.pts); ctx.fillStyle = sh.color && sh.kind === 'building' ? sh.color : COLORS[sh.kind] || '#ccc'; ctx.globalAlpha = 0.95; ctx.fill(); ctx.globalAlpha = 1;
      if (sh.kind === 'building') { ctx.strokeStyle = '#e9782b'; ctx.lineWidth = 2; ctx.stroke(); }
    }
    const fence = this.world.mapShapes.find(q => q.kind === 'fence');
    if (fence) { ctx.strokeStyle = 'rgba(40,40,40,0.7)'; ctx.setLineDash([6, 4]); ctx.lineWidth = 1.5; this.poly(fence.pts); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.setLineDash([2, 5]); ctx.lineWidth = 1.5; this.poly(PLAN_CELL); ctx.stroke();
    ctx.strokeStyle = '#ffd54a'; ctx.setLineDash([10, 5]); ctx.lineWidth = 2.5; this.poly(PLOT); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fillRect(6, h - 48, 232, 42);
    const key = (y, col, dash, text) => { ctx.strokeStyle = col; ctx.setLineDash(dash); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(14, y); ctx.lineTo(46, y); ctx.stroke(); ctx.setLineDash([]); ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.font = `600 12px ${FONT}`; ctx.fillStyle = '#222'; ctx.fillText(text, 54, y); };
    key(h - 36, '#c99a00', [10, 5], 'Ranh giới đất (sai số vài mét)'); key(h - 18, '#666', [2, 5], 'Ô quy hoạch'); L.block(122, h - 27, 118, 22);
    for (const p of this.world.places) { const [x, y] = this.pin(p, 3.5, '#ff9d3c'); this.hits.push({ x, y, act: () => this.onTravel(p) }); }
    this.free();
    // big things first; a label that finds no free place waits until you zoom in
    const area = (q) => { let a = 0; for (let i = 0; i < q.length; i++) { const p = q[i], r = q[(i + 1) % q.length]; a += p[0] * r[1] - r[0] * p[1]; } return Math.abs(a / 2); }, rank = { building: 0, gate: 1 };
    for (const sh of shapes.filter(q => q.label).sort((p, q) => (rank[p.kind] ?? 2) - (rank[q.kind] ?? 2) || area(q.pts) - area(p.pts))) {
      const [x, y] = this.toScreen(...(sh.at || [0, 1].map(i => sh.pts.reduce((t, p) => t + p[i], 0) / sh.pts.length))), k = Math.min(1.35, 0.94 + this.zoom * 0.06), light = sh.kind !== 'building';
      const one = [[sh.label, 14 * k, 700]], two = sh.sub ? [...one, [sh.sub, 11.5 * k, 500]] : one, opt = { fill: light ? '#fff' : '#1d2a44', halo: light ? 'rgba(0,0,0,.55)' : 'rgba(255,255,255,.85)', at: [[0, 0], ...AROUND] };
      if (sh.sub && this.zoom >= 1.2 && L.put(two, x, y, opt)) continue; L.put(one, x, y, opt);
    }
    const st = (name, p, a, b) => { const A = this.toScreen(...a), B = this.toScreen(...b); let an = Math.atan2(B[1] - A[1], B[0] - A[0]); if (Math.abs(an) > Math.PI / 2) an += Math.PI; L.along(name, ...this.toScreen(...p), an, 13, '#333'); };
    st('Phố Trung Sơn Trầm (ĐT 416)', [101, -12], EAST[4], EAST[5]); st('Ngõ 183 Phố Trung Sơn Trầm', [40, -83.8], [0, -84], [100, -84]);
    if (this.zoom >= 1.7) for (const p of this.world.places) { const [x, y] = this.toScreen(p.x, p.z); L.put([[p.name, 12, 600]], x, y, { fill: '#6b3200', at: AROUND }); }
    this.dots(players, me); this.ruler(250);
  }
  campusBlock() {      // the school's own ground, drawn small on the wider maps
    const { ctx } = this;
    ctx.fillStyle = '#8fbf73'; this.poly(PLOT); ctx.fill();
    for (const sh of this.shapes()) { this.poly(sh.pts); ctx.fillStyle = sh.kind === 'water' ? WATER : sh.color && sh.kind === 'building' ? sh.color : COLORS[sh.kind] || '#ccc'; ctx.fill(); if (sh.kind === 'building') { ctx.strokeStyle = '#b9683a'; ctx.lineWidth = 0.8; ctx.stroke(); } }
    ctx.strokeStyle = '#e9782b'; ctx.lineWidth = 2; this.poly(PLOT); ctx.stroke();
  }

  // ---------------------------------------------------------------- the wide maps
  /** Every map cell that the picture touches: as it is built, else straight from its file (which is fetched when it is missing; the next picture has it). */
  cellsIn() {
    const rg = this.region, C = rg.C, q = [[0, 0], [this.w, 0], [this.w, this.h], [0, this.h]].map(p => this.toWorld(...p)), F = (v) => Math.floor(v / C), x = q.map(p => p[0]), z = q.map(p => p[1]), out = [], m = (p) => [p[0] / 10, p[1] / 10];
    this.raw ||= new WeakMap();
    for (let cx = F(Math.min(...x)); cx <= F(Math.max(...x)); cx++) for (let cz = F(Math.min(...z)); cz <= F(Math.max(...z)); cz++) {
      const mid = this.toScreen((cx + 0.5) * C, (cz + 0.5) * C), far = C * 0.71 * this.scale; if (mid[0] < -far || mid[1] < -far || mid[0] > this.w + far || mid[1] > this.h + far) continue;
      const k = cx + ',' + cz, c = rg.cells.get(k), rect = [cx * C, (cx + 1) * C, cz * C, (cz + 1) * C]; if (c?.houses && c.green) { out.push({ k: 'b' + k, rect, green: c.green, water: c.water, rivers: c.rivers, lines: c.lines || c.roads, houses: c.houses, marks: c.marks || [], labels: c.labels }); continue; }
      const d = rg.tile(cx, cz).data?.[k]; if (!d) continue; let r = this.raw.get(d);
      if (!r) { let h = (d.buildings || []).map(b => ({ ...b, r: b.r.map(m) })); try { const y = blockOutlines(h); if (y.length) h = h.filter(o => !y.includes(o)); } catch { /* drawn as it is */ }
        this.raw.set(d, r = { k: 'r' + k, rect, green: (d.green || []).map(g => ({ k: g.k, r: g.r.map(m) })), water: [...d.water || [], ...d.pond || []].map(w => w.map(m)), rivers: (d.rivers || []).map(v => ({ w: v.w, p: v.p.map(m) })), lines: (d.roads || []).map(v => ({ ...v, p: v.p.map(m) })), houses: h, marks: (d.lm || []).flatMap(l => (l[7] || []).map(v => v.map(m))), labels: (d.labels || []).map(l => ({ ...l, p: m(l.p) })) }); }
      out.push(r);
    }
    return out;
  }
  /** The ground under the names. It is painted once and kept until the view or the loaded cells change: the open map is drawn four times a second. */
  ground(cells) {
    const v = this.view, cit = this.region.site?.citadel, key = [this.shown, this.w, this.h, this.dpr, v.cx.toFixed(2), v.cy.toFixed(2), v.s.toFixed(6), !!cit, ...cells.map(c => c.k)].join(), on = this.ctx;
    if (this.kept !== key) {
      const l = this.layer ||= document.createElement('canvas'); l.width = this.canvas.width; l.height = this.canvas.height; const ctx = this.ctx = l.getContext('2d'); ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      try { this.wide(!cells.length); if (cells.length) this.close(cells, cit); } finally { this.ctx = on; } this.kept = key;
    }
    on.drawImage(this.layer, 0, 0, this.w, this.h);
  }
  /** Water and main roads of the whole area, on to the edge of the picture. */
  wide(marks) {
    const ix = this.region.index, { ctx } = this, s = this.scale;
    ctx.fillStyle = LAND; ctx.fillRect(0, 0, this.w, this.h); ctx.lineCap = ctx.lineJoin = 'round';
    ctx.fillStyle = WATER; for (const p of [...RIVER, ...ix.water]) { this.poly(p); ctx.fill(); }
    ctx.strokeStyle = WATER; for (const r of ix.rivers) { if (r.w > 6 && r.p.some(p => Math.hypot(...p) > 19000)) continue; ctx.lineWidth = Math.max(1.3, r.w * s); this.line(r.p); }      // (the line in the middle of Sông Hồng runs on for 100 km: its banks are drawn)
    const zf = Math.min(2.4, 0.8 + this.zoom * 0.2), W = [, 12, 8, 6.5, 5], P = [, 3.2, 2.4, 1.8, 1], col = marks ? [, '#e8963a', '#f1c35a', '#ffffff', '#ffffff'] : [, '#ffffff', '#ffffff', '#ffffff', '#ffffff'], roads = this.roads();
    for (const m of [4, 3, 2, 1]) for (const r of roads) { if (r.m !== m) continue; ctx.strokeStyle = col[m]; ctx.lineWidth = marks ? Math.max(zf * P[m], W[m] * s) : Math.max(1.2, W[m] * s); this.line(r.p); }
    if (!marks) return; ctx.fillStyle = '#3f8f4a'; this.poly(PLOT); ctx.fill(); ctx.strokeStyle = '#14532d'; ctx.lineWidth = 2; ctx.stroke(); this.castle();
  }
  castle() { const c = this.region.index.citadel, k = 190; this.ctx.fillStyle = '#8a3d2b'; this.poly([[-k, -k], [k, -k], [k, k], [-k, k]].map(([a, b]) => [c.x + a * NC + b * NS, c.z - a * NS + b * NC])); this.ctx.fill(); }
  /** All roads of the overview, the highways led on beyond the data. */
  roads() {
    return this.allRoads ||= [...this.region.index.roads.map(r => ({ ...r, ql: (ON.find(o => o.from.test(r.n || '')) || {}).ql })), ...ON.map(o => {
      let best = o.p[0], bd = 1e9; for (const r of this.region.index.roads) if (o.from.test(r.n || '')) for (const q of [r.p[0], r.p.at(-1)]) { const d = Math.hypot(q[0] - o.p[0][0], q[1] - o.p[0][1]); if (d < bd) { bd = d; best = q; } }
      return { n: '', m: 1, ql: o.ql, p: [best, ...o.p] };
    })];
  }
  /** Fields, ponds, streets and houses of these cells, laid over the overview. */
  close(cells, cit) {
    const { ctx } = this, s = this.scale, st = this.region.site, shut = (c) => { ctx.strokeStyle = c; ctx.lineWidth = 0.9; ctx.stroke(); };      // shut: no seams between the pieces
    ctx.lineCap = ctx.lineJoin = 'round';
    for (const { rect: r } of cells) { ctx.fillStyle = LAND; this.poly([[r[0], r[2]], [r[1], r[2]], [r[1], r[3]], [r[0], r[3]]]); ctx.fill(); shut(LAND); }
    for (const c of cells) for (const g of c.green) { if (g.r.length < 3) continue; const f = ctx.fillStyle = GROUND[g.k] || (g.k === 'p' ? '#69b85f' : g.k === 'w' ? '#7fae6a' : g.k === 'f' ? '#d3d08c' : '#9ccc80'); this.poly(g.r); ctx.fill(); shut(f); }
    for (const c of cells) for (const w of c.water) { ctx.fillStyle = WATER; this.poly(w); ctx.fill(); shut(WATER); }
    ctx.strokeStyle = WATER; for (const c of cells) for (const r of c.rivers) { ctx.lineWidth = Math.max(1, r.w * s); this.line(r.p); }
    if (cit) {
      const T = (pts) => pts.map(p => st.T(p));
      this.poly(T(cit.moatOuter)); ctx.fillStyle = WATER; ctx.fill();
      this.poly(T(cit.bank)); ctx.fillStyle = '#9ccc80'; ctx.fill(); ctx.strokeStyle = '#8a5433'; ctx.lineWidth = Math.max(2, 3.2 * s); ctx.stroke();
      ctx.fillStyle = WATER; for (const w of cit.water) if (!w.holes) { this.poly(T(w.pts)); ctx.fill(); }
      ctx.fillStyle = '#d8c9a8'; for (const p of cit.paved) { this.poly(T(p)); ctx.fill(); }
    } else { const T = (l) => l.map(p => st.T(p)); this.poly(T(OUTLINE.moat)); ctx.fillStyle = WATER; ctx.fill(); this.poly(T(OUTLINE.bank)); ctx.fillStyle = '#9ccc80'; ctx.fill(); ctx.strokeStyle = '#8a5433'; ctx.lineWidth = Math.max(2, 3.2 * s); ctx.stroke(); }      // (not built yet: only moat and wall)
    this.campusBlock(); ctx.lineCap = ctx.lineJoin = 'round';
    for (const pass of [0, 1]) for (const c of cells) for (const r of c.lines) { if ((r.k === 'r') !== (pass === 1)) continue; ctx.strokeStyle = r.k === 'r' ? '#ffffff' : '#efe6d2'; ctx.lineWidth = Math.max(1.2, r.w * s); this.line(r.p); }
    ctx.fillStyle = '#c9b79a'; ctx.strokeStyle = '#a8957a'; ctx.lineWidth = 0.6;
    for (const c of cells) for (const h of c.houses) { this.poly(h.r); ctx.fill(); ctx.stroke(); } for (const h of WALKIN) { this.poly(plotOf(h)); ctx.fill(); ctx.stroke(); }
    ctx.fillStyle = '#d98d5f'; for (const c of [...cells, ...(st?.marks ? [st] : [])]) for (const r of c.marks || []) { this.poly(r); ctx.fill(); ctx.stroke(); }
  }
  /** Dots that would touch each other become one with their number; a click on it goes closer. Returns the names that are written. */
  spots(list, quiet = null) {
    const { ctx, L } = this, D = 24, heaps = [], named = new Set();
    for (const p of [...list].sort((a, b) => !!b.lead - !!a.lead || !!a.fuel - !!b.fuel)) {
      const [x, y] = this.toScreen(p.x, p.z); let best = null, bd = D; for (const h of heaps) { const d = Math.hypot(h.x - x, h.y - y); if (d < bd) { bd = d; best = h; } }
      if (best) { best.l.push(p); const n = best.l.length; best.x += (x - best.x) / n; best.y += (y - best.y) / n; } else heaps.push({ x, y, l: [p] });
    }
    for (let i = 0; i < heaps.length; i++) for (let j = heaps.length - 1; j > i; j--) { const a = heaps[i], b = heaps[j]; if (Math.hypot(a.x - b.x, a.y - b.y) >= D * 0.85) continue; const n = a.l.length, k = b.l.length; a.x = (a.x * n + b.x * k) / (n + k); a.y = (a.y * n + b.y * k) / (n + k); a.l.push(...b.l); heaps.splice(j, 1); j = heaps.length; }
    const seen = heaps.filter(h => h.x > -10 && h.y > -10 && h.x < this.w + 10 && h.y < this.h + 10);
    for (const h of seen) {
      h.act = h.l.length > 1 ? () => this.zoomTo(h.l) || this.onTravel(h.l[0]) : () => this.onTravel(h.l[0]); this.hits.push(h);
      if (h.l.length < 2) { this.pin(h.l[0]); L.block(h.x, h.y, h.l[0].fuel ? 9 : 6); continue; }
      ctx.fillStyle = '#b01c15'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(h.x, h.y, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.font = `700 12.5px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(h.l.length, h.x, h.y + 0.5); L.block(h.x, h.y, 12);
    }
    return () => {
      for (const h of seen.sort((a, b) => b.l.length - a.l.length)) {
        const p = h.l.find(q => this.me && Math.hypot(q.x - this.me.x, q.z - this.me.z) < 30) || h.l.find(q => q.lead) || h.l[0], n = h.l.length, box = !quiet?.(h) && L.put([[short(p) + (n > 1 ? ` +${n - 1}` : ''), 12.5, 700]], h.x, h.y, { fill: '#b01c15', at: AROUND, gap: n > 1 ? 14 : 11 });
        if (box) { this.taps.push({ b: box, act: h.act }); named.add(plain(p.name)); named.add(plain(short(p))); if (n === 1) for (const part of p.name.split(' – ')) named.add(plain(part)); }
      }
      return named;
    };
  }
  /** School and citadel: their names come before all others. */
  fixed(school, castle) {
    const L = this.L, c = this.region.index.citadel, put = (n, x, z, fill, act, at) => { const p = this.toScreen(x, z); if (p[0] < 0 || p[1] < 0 || p[0] > this.w || p[1] > this.h) return; const k = n.lastIndexOf(' ', n.length * 0.6), two = [[n.slice(0, k), 13.5, 800], [n.slice(k + 1), 13.5, 800]], b = L.put([[n, 13.5, 800]], ...p, { fill, at, gap: 13 }) || L.put(two, ...p, { fill, at, gap: 13 }) || L.put(two, ...p, { fill, at: AWAY.slice(8), gap: 13 }); if (b) { this.taps.push({ b, act }); this.lead(b, ...p, fill); } };
    if (school) put('Trường THPT Tùng Thiện', 0, 20, '#14532d', () => { this.mode = 'campus'; this.reset(); this.redraw?.(); }, this.scale < DETAIL ? AROUND : [[0, 0], ...AROUND]);
    if (castle) put('Thành cổ Sơn Tây', c.x, c.z, '#7a2e12', () => this.zoomTo(this.region.places.filter(p => p.town)) || this.redraw?.(), this.scale < DETAIL ? AROUND : [[0, 0], ...AROUND]);
  }
  /** Names in the cells and along the streets. */
  names(cells, named) {
    const { L } = this;
    for (const c of cells) for (const l of c.labels) { if (hidden(l) || named.has(plain(l.n))) continue; const [x, y] = this.toScreen(l.p[0], l.p[1]); if (L.put([[l.n, 12, 700]], x, y, { fill: l.k === 'castle' ? '#7a2e12' : '#1d3a5f', at: [[0, 0], ...AROUND] })) named.add(plain(l.n)); }
  }
  streets(cells) {
    const seen = new Map(), k0 = this.shown === 'all' ? this.scale / 0.9 : this.zoom;
    for (const c of cells) for (const r of [...c.lines].sort((a, b) => b.w - a.w)) {
      if (!r.n || r.k !== 'r' || r.p.length < 2 || (seen.get(r.n) || 0) >= Math.ceil(k0)) continue; if (/^Ngõ|^Nhánh|^Ngách/.test(r.n) && k0 < 1.8) continue;
      const k = Math.floor((r.p.length - 1) / 2), a = this.toScreen(...r.p[k]), b = this.toScreen(...r.p[k + 1]); let ang = Math.atan2(b[1] - a[1], b[0] - a[0]); if (ang > Math.PI / 2 || ang < -Math.PI / 2) ang += Math.PI;
      if (this.L.along(r.n, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, ang, 12, '#4a4f57')) seen.set(r.n, (seen.get(r.n) || 0) + 1);
    }
  }
  /** The number signs of the highways and the name of the river, again and again along the way. */
  signs() {
    const { ctx, L } = this, near = {};
    for (const r of this.roads()) if (r.ql) for (let i = 1; i < r.p.length; i++) {
      const a = this.toScreen(...r.p[i - 1]), b = this.toScreen(...r.p[i]), n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 40)); if (n > 400) continue;
      for (let k = 0; k <= n; k++) {
        const x = a[0] + (b[0] - a[0]) * k / n, y = a[1] + (b[1] - a[1]) * k / n; if (x < 24 || y < 14 || x > this.w - 24 || y > this.h - 14 || (near[r.ql] || []).some(q => Math.hypot(q[0] - x, q[1] - y) < 230)) continue;
        ctx.font = `700 11.5px ${FONT}`; const w = ctx.measureText(r.ql).width / 2 + 5, box = [x - w, y - 9, x + w, y + 9]; if (!L.free(box)) continue; L.b.push(box); (near[r.ql] ||= []).push([x, y]);
        ctx.fillStyle = '#fff'; ctx.strokeStyle = '#b3261e'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.roundRect(x - w, y - 8.5, w * 2, 17, 4); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#b3261e'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(r.ql, x, y + 0.5);
      }
    }
  }
  river() {
    const done = [], q = HONG.map(p => this.toScreen(...p));
    for (let i = 1; i < q.length; i++) for (const f of [0.5, 0.3, 0.7, 0.1, 0.9]) {
      const a = q[i - 1], b = q[i], x = a[0] + (b[0] - a[0]) * f, y = a[1] + (b[1] - a[1]) * f; if (done.some(d => Math.hypot(d[0] - x, d[1] - y) < 330)) continue;
      let ang = Math.atan2(b[1] - a[1], b[0] - a[0]); if (Math.abs(ang) > Math.PI / 2) ang += Math.PI; if (this.L.along('Sông Hồng', x, y, ang, 13, '#0f4a5c')) done.push([x, y]);
    }
  }

  /** The streets around the player. */
  drawNear(players, me, mine) {
    this.look(...this.mxy(mine?.x ?? 0, mine?.z ?? 0), Math.max(this.h, this.w * 0.62) / 860);
    const rg = this.region, cells = this.cellsIn(); this.ground(cells);
    const write = this.spots([...rg.places, ...(this.scale >= 1.6 ? this.world.places : [])]); this.free(); this.fixed(true, false); this.river(); const named = write(); named.add('trường thpt tùng thiện'); this.own(mine);
    this.names(cells, named); this.signs(); this.dots(players, me, false); this.streets(cells); this.ruler();
  }

  /** The whole area: main roads, rivers and lakes, villages, and every place you can jump to. Close up it shows houses and lanes like the map around the player. */
  drawAll(players, me) {
    // the frame holds all places, Hồ Suối Hai and the whole of Hồ Đồng Mô; metres east and south of the school
    const [x0, x1, y0, y1] = [-13300, 8000, -8300, 9000]; this.look((x0 + x1) / 2, (y0 + y1) / 2, Math.min(this.w / (x1 - x0), this.h / (y1 - y0)) / 1.02, true);
    const rg = this.region, ix = rg.index, { L } = this, s = this.scale, near = s >= DETAIL, cells = near ? this.cellsIn() : []; this.ground(cells);
    const write = this.spots([...rg.places, ...(s >= SHARP * 0.9 ? this.world.places : [])], near ? null : (h) => h.l.length > 1 && h.l.filter(p => p.town || /Thành cổ/.test(p.group)).length * 2 > h.l.length);      // (the heap in the middle of the town has the name of the citadel)
    this.free(); this.fixed(true, true); this.river(); const named = write(); for (const n of ['thành cổ sơn tây', 'sơn tây', 'trường thpt tùng thiện']) named.add(n); this.own(this.me);
    this.signs(); if (near) this.names(cells, named);
    this.villages ||= [...ix.labels.filter(l => !RIGHT[l.n]), ...Object.entries(RIGHT).map(([n, p]) => ({ n, k: 'village', p: lonLatToWorld(...p) })), { n: 'Đập Đồng Mô', k: 'dam', p: DAM }];
    for (const kind of ['town', 'lake', 'dam', 'suburb', 'village', 'quarter', 'neighbourhood', 'hamlet', ...(this.zoom > 3 && !near ? ['university', 'college', 'hospital', 'place_of_worship', 'marketplace', 'townhall'] : [])]) for (const l of this.villages) if (l.k === kind && !hidden(l) && !named.has(plain(l.n)) && L.put([[l.n, 12, 600]], ...this.toScreen(...l.p), { fill: kind === 'lake' ? '#0f4a5c' : '#1d3a5f', at: kind === 'dam' ? AROUND : RIGHT[l.n] ? [[0, 0], ...AWAY.slice(0, s > 0.22 ? 24 : s > 0.1 ? 8 : 0)] : [[0, 0]] })) named.add(plain(l.n));
    this.dots(players, me, false);
    if (near) this.streets(cells); else { const seen = new Set();
      for (const r of ix.roads) {
        if (r.m > (this.zoom > 2.5 ? 4 : 2) || !r.n || /^Quốc lộ/.test(r.n) || seen.has(r.n) || r.p.length < 2) continue; const i = Math.floor((r.p.length - 1) / 2), a = this.toScreen(...r.p[i]), b = this.toScreen(...r.p[i + 1]); let ang = Math.atan2(b[1] - a[1], b[0] - a[0]); if (Math.abs(ang) > Math.PI / 2) ang += Math.PI;
        if (L.along(r.n, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, ang, 12, '#7a4a12')) seen.add(r.n);
      } }
    this.ruler();
  }
}
