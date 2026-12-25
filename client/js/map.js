// Top-down map with live player dots and quick travel. Three views of the one continuous world: the campus, the streets around you
// (built from the map cells that are loaded) and the whole Sơn Tây area. TRUE NORTH IS ALWAYS UP: the game's axes follow the school's
// plot and are turned from it (geo.js), so every point goes through toScreen(). Wheel / buttons zoom, dragging moves the map.
import { EAST, EAST_W } from './roads.js';
import { NORTH } from './geo.js';
import { pumpIcon } from './minimap.js';
import { WALKIN, plotOf } from './schoolshops.js';
const GROUND = { c: '#cfcabd', e: '#cdb48c' };      // concrete yards, bare earth
const NC = Math.cos(NORTH), NS = Math.sin(NORTH);
const COLORS = { water: '#2f6f78', building: '#f3f1ea', paving: '#cfd3d8', pitch: '#4bab4a', court: '#3aa65a', garden: '#8cc66f', shed: '#3f7fd0', gate: '#e9782b' };
/** The school's plot as surveyed (digitised from the Thanh Bình plan, a few metres of error), world x/z in metres. */
export const PLOT = [[-42.8, -68.6], [102.2, -68.0], [105.4, -62.2], [76.0, 60.2], [73.8, 68.1], [70.0, 77.5], [55.5, 98.2], [17.3, 94.2], [11.0, 129.8], [3.3, 129.7], [-2.9, 138.9], [-26.3, 131.4], [-46.4, 136.1], [-62.7, 142.1], [-74.5, 133.2], [-79.7, 120.6], [-74.8, 105.5], [-83.6, 94.4], [-92.5, 90.2], [-111.9, 95.8], [-120.2, 93.2], [-122.4, 86.1], [-123.9, 52.3], [-125.9, 23.2], [-119.7, 7.9], [-103.3, -6.7], [-60.4, -41.2], [-43.2, -56.8]];
const PLAN_CELL = [[-42.8, -68.6], [102.2, -68.0], [106.5, -67.2], [109.5, -63.4], [79.9, 63.3], [76.8, 73.6], [70.2, 77.7], [-28.3, 70.2], [-62.3, 66.4], [-87.1, 58.1], [-106.3, 45.4], [-120.0, 31.0], [-139.3, 4.5], [-139.1, -2.4], [-65.0, -57.7], [-51.3, -65.2]];
const FONT = '"Segoe UI", Arial', plain = (s) => s.toLowerCase().replace(/\s*[(–].*$/, '').trim();
/** Names that do not belong on a school map: private lodgings, and army premises (kept blank on purpose); filling stations under a company's name (the two with pumps have pins of their own). */
const hidden = (l) => ['hotel', 'motel', 'attraction', 'information', 'fuel'].includes(l.k) || /quân y|hậu cần|nhà của|nha nghi|nhà thiếu nhi/i.test(l.n);

/** Keeps words from lying on top of each other: a label is drawn only where its box is still free. */
class Labels {
  constructor(ctx, w, h) { this.ctx = ctx; this.w = w; this.h = h; this.b = []; }
  free(b) { return b[0] >= 3 && b[1] >= 3 && b[2] <= this.w - 3 && b[3] <= this.h - 3 && !this.b.some(u => u[0] < b[2] && u[2] > b[0] && u[1] < b[3] && u[3] > b[1]); }
  block(x, y, rx, ry = rx) { this.b.push([x - rx, y - ry, x + rx, y + ry]); }
  /** lines: [[text, size, weight]…] centred on (x, y); tries the offsets one after the other. */
  put(lines, x, y, { fill = '#1d2a44', halo = 'rgba(255,255,255,.9)', at = [[0, 0]], pad = 3 } = {}) {
    const { ctx } = this; let W = 0, H = 0; for (const l of lines) { ctx.font = `${l[2] || 700} ${l[1]}px ${FONT}`; l[3] = ctx.measureText(l[0]).width; W = Math.max(W, l[3]); H += l[1] * 1.22; }
    for (const [ax, ay] of at) {
      const cx = x + ax * (W / 2 + 9), cy = y + ay * (H / 2 + 9), b = [cx - W / 2 - pad, cy - H / 2 - pad + 1, cx + W / 2 + pad, cy + H / 2 + pad - 1]; if (!this.free(b)) continue;
      this.b.push(b); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; let yy = cy - H / 2;
      for (const l of lines) { ctx.font = `${l[2] || 700} ${l[1]}px ${FONT}`; const h = l[1] * 1.22; if (halo) { ctx.lineWidth = 3.5; ctx.strokeStyle = halo; ctx.strokeText(l[0], cx, yy + h / 2); } ctx.fillStyle = fill; ctx.fillText(l[0], cx, yy + h / 2); yy += h; }
      return true;
    }
    return false;
  }
  /** One line written along a street. */
  along(text, x, y, ang, size, fill) {
    const { ctx } = this; ctx.font = `600 ${size}px ${FONT}`; const w = ctx.measureText(text).width, n = Math.max(1, Math.ceil(w / 26)), bs = [], c = Math.cos(ang), s = Math.sin(ang);
    for (let i = 0; i < n; i++) { const t = ((i + 0.5) / n - 0.5) * w, k = w / n / 2; bs.push([x + c * t - k - 1, y + s * t - 9, x + c * t + k + 1, y + s * t + 9]); }
    if (!bs.every(b => this.free(b))) return false; this.b.push(...bs);
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,.88)'; ctx.strokeText(text, 0, 0); ctx.fillStyle = fill; ctx.fillText(text, 0, 0); ctx.restore(); return true;
  }
}
const AROUND = [[0, -1], [0, 1], [1, 0], [-1, 0], [1, -1], [-1, -1], [1, 1], [-1, 1]];

export class CampusMap {
  constructor(canvas, placesEl, world, onTravel, region = null) {
    this.canvas = canvas; this.ctx = canvas.getContext('2d'); this.world = world; this.onTravel = onTravel; this.region = region; this.mode = 'auto'; this.shown = 'campus'; this.placesEl = placesEl;
    this.zoom = 1; this.pan = [0, 0]; this.view = { cx: 0, cy: 0, s: 1 };
    const mk = (label, fn, mode) => { const b = document.createElement('button'); b.className = 'btn small'; b.textContent = label; if (mode) b.dataset.mode = mode; b.onclick = () => { fn(); this.redraw?.(); }; return b; };
    const bar = document.createElement('div'); bar.className = 'map-modes'; bar.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;margin:0 0 8px';
    for (const [m, label] of [['auto', '🧭 Tự chọn'], ['campus', '🏫 Sân trường'], ['near', '📍 Quanh tôi'], ['all', '🗺️ Toàn vùng Sơn Tây']]) bar.appendChild(mk(label, () => { this.mode = m; this.reset(); }, m));
    bar.append(mk('➕', () => this.zoomBy(1.5)), mk('➖', () => this.zoomBy(1 / 1.5)), mk('⌖ Về giữa', () => this.reset()));
    placesEl.parentNode.insertBefore(bar, placesEl); this.bar = bar;
    // what the short codes of the school's plan stand for
    const codes = [['S', 'Sân trường'], ['T', 'Sân bóng'], ['H', 'Vườn – hồ'], ['7·B', 'Bơm, bể nước'], ['8', 'Nhà xe học sinh'], ['9', 'Nhà xe giáo viên'], ['1', 'Cổng chính'], ['C', 'Cổng phụ']];
    const key = this.legend = document.createElement('div'); key.className = 'map-legend'; key.innerHTML = codes.map(([a, b]) => `<span><b>${a}</b> ${b}</span>`).join(''); placesEl.parentNode.insertBefore(key, placesEl);
    // drag to move, wheel to zoom, a click without moving travels
    const pos = (e) => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) * canvas.width / r.width, (e.clientY - r.top) * canvas.height / r.height]; };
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
      let best = null, bd = 18; for (const p of this.pins()) { const [a, b] = this.toScreen(p.x, p.z), k = Math.hypot(a - q[0], b - q[1]); if (k < bd) { bd = k; best = p; } }
      if (best) onTravel(best);
    });
    canvas.addEventListener('wheel', (e) => { e.preventDefault(); this.zoomBy(e.deltaY < 0 ? 1.2 : 1 / 1.2, pos(e)); this.redraw?.(); }, { passive: false });
  }
  reset() { this.zoom = 1; this.pan = [0, 0]; }
  zoomBy(k, q = null) {
    const z = Math.max(1, Math.min(this.shown === 'all' ? 14 : 6, this.zoom * k)), r = z / this.zoom; if (r === 1) return;
    if (q) { const dx = (q[0] - this.canvas.width / 2) / this.view.s, dy = (q[1] - this.canvas.height / 2) / this.view.s; this.pan[0] += dx * (1 - 1 / r); this.pan[1] += dy * (1 - 1 / r); this.view.s *= r; }
    this.zoom = z; if (z === 1) this.pan = [0, 0];
  }
  pins() { return [...(this.shown === 'all' && this.zoom < 5 ? [] : this.world.places), ...(this.shown === 'campus' ? [] : this.region?.places || [])]; }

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
      for (const [p, d] of rg.places.map(p => [p, Math.hypot(p.x - me.x, p.z - me.z)]).sort((a, b) => a[1] - b[1])) button(p.fuel ? '⛽' : /Thành cổ/.test(p.group) ? '🏯' : /Đường Lâm/.test(p.group) ? '🏘️' : /[Nn]hà thờ/.test(p.name) ? '⛪' : /[Cc]hùa|[Đđ]ền|[Đđ]ình|[Ll]ăng/.test(p.name) ? '🛕' : /^(Hồ|Đập) /.test(p.name) ? '🏞️' : '🛣️', p, d);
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
  toScreen(x, z) { const v = this.view; return [(NC * x - NS * z - v.cx) * v.s + this.canvas.width / 2, (NS * x + NC * z - v.cy) * v.s + this.canvas.height / 2]; }
  toWorld(px, py) { const v = this.view, mx = (px - this.canvas.width / 2) / v.s + v.cx, my = (py - this.canvas.height / 2) / v.s + v.cy; return [NC * mx + NS * my, -NS * mx + NC * my]; }
  /** Fits the points, then applies the player's own zoom and shift. */
  fit(pts, margin = 1.06) {
    const q = pts.map(p => this.mxy(p[0], p[1])), x0 = Math.min(...q.map(p => p[0])), x1 = Math.max(...q.map(p => p[0])), y0 = Math.min(...q.map(p => p[1])), y1 = Math.max(...q.map(p => p[1])), { width: W, height: H } = this.canvas;
    this.view = { cx: (x0 + x1) / 2 + this.pan[0], cy: (y0 + y1) / 2 + this.pan[1], s: Math.min(W / (x1 - x0), H / (y1 - y0)) / margin * this.zoom };
  }
  poly(pts) { const { ctx } = this; ctx.beginPath(); pts.forEach(([x, z], i) => { const [a, b] = this.toScreen(x, z); i ? ctx.lineTo(a, b) : ctx.moveTo(a, b); }); ctx.closePath(); }
  line(pts) { const { ctx } = this; ctx.beginPath(); pts.forEach(([x, z], k) => { const [a, b] = this.toScreen(x, z); k ? ctx.lineTo(a, b) : ctx.moveTo(a, b); }); ctx.stroke(); }
  pin(p, r = 5, col = '#d7261e') { const { ctx } = this, [x, y] = this.toScreen(p.x, p.z); if (p.fuel) { ctx.fillStyle = p.fuel; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#fff'; pumpIcon(ctx, x, y, 5.6); return [x, y]; } ctx.fillStyle = col; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); return [x, y]; }

  draw(players, me) {
    const mine = players.find(p => p.id === me), rg = this.region, out = !!(rg?.ready && mine && rg.has(mine.x, mine.z));
    const shown = this.mode === 'auto' ? (out ? 'near' : 'campus') : (this.mode !== 'campus' && !rg?.ready ? 'campus' : this.mode);
    if (shown !== this.shown) { this.shown = shown; this.reset(); }
    this.legend.style.display = shown === 'campus' ? '' : 'none';
    for (const b of this.bar.children) if (b.dataset.mode) b.style.outline = b.dataset.mode === this.mode ? '2px solid #ffd54a' : '';
    const card = this.canvas.closest('.modal-card'), title = card?.querySelector('h2'), eyebrow = card?.querySelector('.eyebrow');
    if (title) title.textContent = shown === 'campus' ? 'Bản đồ Trường THPT Tùng Thiện' : shown === 'near' ? 'Bản đồ phố xá quanh bạn' : 'Bản đồ toàn vùng Sơn Tây';
    if (eyebrow) eyebrow.textContent = shown === 'campus' ? 'TỔNG MẶT BẰNG' : 'DỮ LIỆU © OPENSTREETMAP CONTRIBUTORS · NHÀ: GOOGLE OPEN BUILDINGS';
    const { ctx, canvas } = this, L = this.L = new Labels(ctx, canvas.width, canvas.height);
    L.block(canvas.width - 32, 44, 34, 46); L.block(90, canvas.height - 28, 100, 34);      // north arrow and the notes in the corner
    if (shown === 'campus') this.drawCampus(players, me); else if (shown === 'near') this.drawNear(players, me, mine); else this.drawAll(players, me);
    this.north();
  }
  /** Dots first (so that no other label covers them), names after. */
  dots(players, me, floors = true) {
    const { ctx, L } = this;
    for (const p of [...players].sort((a, b) => (a.id === me) - (b.id === me))) {
      const [x, y] = this.toScreen(p.x, p.z), r = p.id === me ? 8 : 6;
      ctx.fillStyle = p.color; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      if (p.id === me) { const [a, b] = this.mxy(-Math.sin(p.yaw), -Math.cos(p.yaw)); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + a * 20, y + b * 20); ctx.stroke(); }
      L.block(x, y, r + 1); L.put([[p.name + (floors && p.floor ? ` (T${p.floor + 1})` : ''), 12, 700]], x, y, { fill: '#fff', halo: 'rgba(0,0,0,.65)', at: AROUND });
    }
  }
  north() {      // true north: straight up on every map
    const { ctx, canvas } = this, x = canvas.width - 32, y = 40;
    ctx.fillStyle = 'rgba(255,255,255,.88)'; ctx.beginPath(); ctx.arc(x, y + 4, 27, 0, 7); ctx.fill();
    ctx.fillStyle = '#c62828'; ctx.beginPath(); ctx.moveTo(x, y - 19); ctx.lineTo(x + 8, y + 5); ctx.lineTo(x, y); ctx.lineTo(x - 8, y + 5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#222'; ctx.font = `bold 13px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('Bắc', x, y + 18);
  }
  note(lines, col = '#333') { const { ctx, canvas } = this; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.font = `600 12px ${FONT}`; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,.75)'; lines.forEach((t, i) => { const y = canvas.height - 14 - (lines.length - 1 - i) * 18; ctx.strokeText(t, 12, y); ctx.fillStyle = col; ctx.fillText(t, 12, y); }); }

  drawCampus(players, me) {
    this.fit(PLOT, 1.13);
    const { ctx, canvas, L } = this, s = this.scale;
    ctx.fillStyle = '#7fae5e'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#5b5e63'; ctx.lineCap = 'butt'; ctx.lineJoin = 'round'; ctx.lineWidth = EAST_W * s; this.line(EAST);
    if (this.region?.ready) {      // the lanes and houses round the school
      const cells = [...this.region.cells.values()].filter(c => Math.max(Math.abs(c.cfg.rect[0] + 150), Math.abs(c.cfg.rect[2] + 150)) < 200);
      for (const c of cells) for (const g of c.green) if (GROUND[g.k] && g.r.length > 2) { this.poly(g.r); ctx.fillStyle = GROUND[g.k]; ctx.fill(); }
      ctx.fillStyle = COLORS.water; for (const c of cells) for (const w of c.water) { this.poly(w); ctx.fill(); }
      for (const c of cells) for (const r of c.lines || c.roads) { ctx.lineWidth = r.w * s; this.line(r.p); }
      ctx.fillStyle = '#c9c1b0'; for (const c of cells) for (const h of c.houses) { this.poly(h.r); ctx.fill(); } for (const h of WALKIN) { this.poly(plotOf(h)); ctx.fill(); }
    }
    const order = ['water', 'paving', 'garden', 'pitch', 'court', 'shed', 'building', 'gate'], shapes = this.world.mapShapes.filter(q => q.kind !== 'fence').sort((p, q) => order.indexOf(p.kind) - order.indexOf(q.kind));
    for (const sh of shapes) {
      this.poly(sh.pts); ctx.fillStyle = sh.color && sh.kind === 'building' ? sh.color : COLORS[sh.kind] || '#ccc'; ctx.globalAlpha = 0.95; ctx.fill(); ctx.globalAlpha = 1;
      if (sh.kind === 'building') { ctx.strokeStyle = '#e9782b'; ctx.lineWidth = 2; ctx.stroke(); }
    }
    const fence = this.world.mapShapes.find(q => q.kind === 'fence');
    if (fence) { ctx.strokeStyle = 'rgba(40,40,40,0.7)'; ctx.setLineDash([6, 4]); ctx.lineWidth = 1.5; this.poly(fence.pts); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.setLineDash([2, 5]); ctx.lineWidth = 1.5; this.poly(PLAN_CELL); ctx.stroke();
    ctx.strokeStyle = '#ffd54a'; ctx.setLineDash([10, 5]); ctx.lineWidth = 2.5; this.poly(PLOT); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fillRect(6, canvas.height - 48, 250, 42);
    const key = (y, col, dash, text) => { ctx.strokeStyle = col; ctx.setLineDash(dash); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(14, y); ctx.lineTo(46, y); ctx.stroke(); ctx.setLineDash([]); ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.font = `600 12px ${FONT}`; ctx.fillStyle = '#222'; ctx.fillText(text, 54, y); };
    key(canvas.height - 36, '#c99a00', [10, 5], 'Ranh giới đất (sai số vài mét)'); key(canvas.height - 18, '#666', [2, 5], 'Ô quy hoạch'); L.block(131, canvas.height - 27, 127, 22);
    this.dots(players, me);
    for (const p of this.world.places) this.pin(p, 3.5, '#ff9d3c');
    // big things first; a label that finds no free place waits until you zoom in
    const area = (q) => { let a = 0; for (let i = 0; i < q.length; i++) { const p = q[i], r = q[(i + 1) % q.length]; a += p[0] * r[1] - r[0] * p[1]; } return Math.abs(a / 2); }, rank = { building: 0, gate: 1 };
    for (const sh of shapes.filter(q => q.label).sort((p, q) => (rank[p.kind] ?? 2) - (rank[q.kind] ?? 2) || area(q.pts) - area(p.pts))) {
      const [x, y] = this.toScreen(...(sh.at || [0, 1].map(i => sh.pts.reduce((t, p) => t + p[i], 0) / sh.pts.length))), k = Math.min(1.35, 0.94 + this.zoom * 0.06), light = sh.kind !== 'building';
      const one = [[sh.label, 14 * k, 700]], two = sh.sub ? [...one, [sh.sub, 11.5 * k, 500]] : one, opt = { fill: light ? '#fff' : '#1d2a44', halo: light ? 'rgba(0,0,0,.55)' : 'rgba(255,255,255,.85)', at: [[0, 0], ...AROUND] };
      if (sh.sub && this.zoom >= 1.2 && L.put(two, x, y, opt)) continue; L.put(one, x, y, opt);
    }
    const st = (name, p, a, b) => { const A = this.toScreen(...a), B = this.toScreen(...b); let an = Math.atan2(B[1] - A[1], B[0] - A[0]); if (Math.abs(an) > Math.PI / 2) an += Math.PI; L.along(name, ...this.toScreen(...p), an, 13, '#333'); };
    st('Phố Trung Sơn Trầm (ĐT 416)', [101, -12], EAST[4], EAST[5]); st('Ngõ 183 Phố Trung Sơn Trầm', [40, -83.8], [0, -84], [100, -84]);
    if (this.zoom >= 1.7) for (const p of this.world.places) { const [x, y] = this.toScreen(p.x, p.z); L.put([[p.name, 11, 600]], x, y, { fill: '#6b3200', at: AROUND }); }
  }
  campusBlock() {      // the school's own ground, drawn small on the wider maps
    const { ctx } = this;
    ctx.fillStyle = '#8fbf73'; this.poly(PLOT); ctx.fill();
    for (const sh of this.world.mapShapes) { if (sh.kind === 'fence') continue; this.poly(sh.pts); ctx.fillStyle = sh.kind === 'water' ? '#4f8f99' : sh.kind === 'building' ? '#f3f1ea' : COLORS[sh.kind] || '#ccc'; ctx.fill(); }
    ctx.strokeStyle = '#e9782b'; ctx.lineWidth = 2; this.poly(PLOT); ctx.stroke();
  }

  /** The streets around the player, from the map cells that are built right now. */
  drawNear(players, me, mine) {
    const rg = this.region, { ctx, canvas, L } = this, R = 430, cx = mine?.x ?? 0, cz = mine?.z ?? 0, [mx, my] = this.mxy(cx, cz);
    this.view = { cx: mx + this.pan[0], cy: my + this.pan[1], s: canvas.height / (2 * R) * this.zoom };
    const s = this.scale, cells = [...rg.cells.values()];
    ctx.fillStyle = '#e4dccb'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#d9d0bd'; for (const c of cells) { const r = c.cfg.rect; this.poly([[r[0], r[2]], [r[1], r[2]], [r[1], r[3]], [r[0], r[3]]]); ctx.fill(); }
    for (const c of cells) for (const g of c.green) { if (g.r.length < 3) continue; this.poly(g.r); ctx.fillStyle = GROUND[g.k] || (g.k === 'p' ? '#69b85f' : g.k === 'w' ? '#7fae6a' : g.k === 'f' ? '#d3d08c' : '#9ccc80'); ctx.fill(); if (c.data.vic) { ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = 0.9; ctx.stroke(); } }      // (the ground round the school comes in many pieces: no seams between them)
    ctx.fillStyle = '#4f8f99'; for (const c of cells) for (const w of c.water) { this.poly(w); ctx.fill(); }
    ctx.strokeStyle = '#4f8f99'; ctx.lineCap = ctx.lineJoin = 'round'; for (const c of cells) for (const r of c.rivers) { ctx.lineWidth = Math.max(1, r.w * s); this.line(r.p); }
    const st = rg.site, cit = st?.citadel;
    if (cit) {
      const T = (pts) => pts.map(p => st.T(p));
      this.poly(T(cit.moatOuter)); ctx.fillStyle = '#4f8f99'; ctx.fill();
      this.poly(T(cit.bank)); ctx.fillStyle = '#9ccc80'; ctx.fill(); ctx.strokeStyle = '#8a5433'; ctx.lineWidth = Math.max(2, 3.2 * s); ctx.stroke();
      ctx.fillStyle = '#4f8f99'; for (const w of cit.water) if (!w.holes) { this.poly(T(w.pts)); ctx.fill(); }
      ctx.fillStyle = '#d8c9a8'; for (const p of cit.paved) { this.poly(T(p)); ctx.fill(); }
    }
    if (Math.hypot(cx, cz) < 1100) this.campusBlock();
    ctx.lineCap = ctx.lineJoin = 'round';
    for (const pass of [0, 1]) for (const c of cells) for (const r of c.lines || c.roads) { if ((r.k === 'r') !== (pass === 1)) continue; ctx.strokeStyle = r.k === 'r' ? '#ffffff' : '#efe6d2'; ctx.lineWidth = Math.max(1.2, r.w * s); this.line(r.p); }
    ctx.fillStyle = '#c9b79a'; ctx.strokeStyle = '#a8957a'; ctx.lineWidth = 0.6;
    for (const c of cells) for (const h of c.houses) { this.poly(h.r); ctx.fill(); ctx.stroke(); } if (Math.hypot(cx, cz) < 1100) for (const h of WALKIN) { this.poly(plotOf(h)); ctx.fill(); ctx.stroke(); }
    ctx.fillStyle = '#d98d5f'; for (const c of [...cells, ...(st?.marks ? [st] : [])]) for (const r of c.marks || []) { this.poly(r); ctx.fill(); ctx.stroke(); }
    this.dots(players, me, false);
    const near = rg.places.filter(p => { const [x, y] = this.toScreen(p.x, p.z); return x > -20 && y > -20 && x < canvas.width + 20 && y < canvas.height + 20; }), named = new Set();
    for (const p of near) { const q = this.pin(p); L.block(...q, 6); }
    for (const p of near) { const n = p.name.replace(/\s*\(.*$/, ''); if (L.put([[n, 12.5, 700]], ...this.toScreen(p.x, p.z), { fill: '#b01c15', at: AROUND })) for (const part of p.name.split(' – ')) named.add(plain(part)); }
    if (Math.hypot(cx, cz) < 1100) L.put([['Trường THPT Tùng Thiện', 13, 800]], ...this.toScreen(-20, 20), { fill: '#14532d', at: [[0, 0], ...AROUND] });
    for (const c of cells) for (const l of c.labels) { if (hidden(l) || named.has(plain(l.n))) continue; const [x, y] = this.toScreen(l.p[0], l.p[1]); if (L.put([[l.n, 11.5, 700]], x, y, { fill: l.k === 'castle' ? '#7a2e12' : '#1d3a5f', at: [[0, 0], ...AROUND] })) named.add(plain(l.n)); }
    const seen = new Map();
    for (const c of cells) for (const r of [...c.lines || c.roads].sort((a, b) => b.w - a.w)) {
      if (!r.n || r.k !== 'r' || r.p.length < 2 || (seen.get(r.n) || 0) >= Math.ceil(this.zoom)) continue; if (/^Ngõ|^Nhánh|^Ngách/.test(r.n) && this.zoom < 1.8) continue;
      const k = Math.floor((r.p.length - 1) / 2), a = this.toScreen(...r.p[k]), b = this.toScreen(...r.p[k + 1]); let ang = Math.atan2(b[1] - a[1], b[0] - a[0]); if (ang > Math.PI / 2 || ang < -Math.PI / 2) ang += Math.PI;
      if (L.along(r.n, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, ang, 11.5, '#4a4f57')) seen.set(r.n, (seen.get(r.n) || 0) + 1);
    }
    this.note([`Thước: ${Math.round(100 / s)} m = 100 điểm ảnh`]);
  }

  /** The whole area: main roads, rivers and lakes, villages, and every place you can jump to. */
  drawAll(players, me) {
    const rg = this.region, ix = rg.index, { ctx, canvas, L } = this;
    this.box ||= ix.roads.flatMap(r => r.p); this.fit(this.box, 1.03);
    const s = this.scale;
    ctx.fillStyle = '#e6dfcf'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#5b9aa5'; for (const p of ix.water) { this.poly(p); ctx.fill(); }
    ctx.strokeStyle = '#5b9aa5'; ctx.lineCap = ctx.lineJoin = 'round'; for (const r of ix.rivers) { ctx.lineWidth = Math.max(1.5, r.w * s); this.line(r.p); }
    const zf = Math.min(2.4, 0.8 + this.zoom * 0.2);
    for (const m of [4, 3, 2, 1]) for (const r of ix.roads) { if (r.m !== m) continue; ctx.strokeStyle = m === 1 ? '#e8963a' : m === 2 ? '#f1c35a' : '#ffffff'; ctx.lineWidth = zf * (m === 1 ? 3.2 : m === 2 ? 2.4 : m === 3 ? 1.8 : 1); this.line(r.p); }
    ctx.fillStyle = '#3f8f4a'; this.poly(PLOT); ctx.fill(); ctx.strokeStyle = '#14532d'; ctx.lineWidth = 2; ctx.stroke();
    const c = ix.citadel, k = 190, [ax, az] = [NC, NS]; ctx.fillStyle = '#8a3d2b'; this.poly([[-k, -k], [k, -k], [k, k], [-k, k]].map(([a, b]) => [c.x + a * ax + b * az, c.z - a * az + b * ax])); ctx.fill();
    this.dots(players, me, false);
    L.put([['Trường THPT Tùng Thiện', 13, 800]], ...this.toScreen(0, 0), { fill: '#14532d', at: AROUND }); L.put([['Thành cổ Sơn Tây', 13, 800]], ...this.toScreen(c.x, c.z), { fill: '#7a2e12', at: AROUND });
    const out = rg.places.filter(p => this.zoom > 2.5 || !/Thành cổ/.test(p.group)), named = new Set(['thành cổ sơn tây', 'sơn tây']);
    for (const p of out) L.block(...this.pin(p, 4.5), 5);
    for (const p of out) if (L.put([[p.name.split(' – ')[0].replace(/\s*\(.*$/, ''), 11.5, 700]], ...this.toScreen(p.x, p.z), { fill: '#b01c15', at: AROUND })) named.add(plain(p.name.split(' – ')[0]));
    for (const kind of ['town', 'lake', 'suburb', 'village', 'quarter', 'neighbourhood', 'hamlet', ...(this.zoom > 3 ? ['university', 'college', 'hospital', 'place_of_worship', 'marketplace', 'townhall'] : [])]) for (const l of ix.labels) if (l.k === kind && !hidden(l) && !named.has(plain(l.n)) && L.put([[l.n, 11, 600]], ...this.toScreen(...l.p), { fill: kind === 'lake' ? '#0f4a5c' : '#1d3a5f' })) named.add(plain(l.n));
    const seen = new Set();
    for (const r of ix.roads) {
      if (r.m > (this.zoom > 2.5 ? 4 : 2) || !r.n || seen.has(r.n) || r.p.length < 2) continue; const i = Math.floor((r.p.length - 1) / 2), a = this.toScreen(...r.p[i]), b = this.toScreen(...r.p[i + 1]); let ang = Math.atan2(b[1] - a[1], b[0] - a[0]); if (Math.abs(ang) > Math.PI / 2) ang += Math.PI;
      if (L.along(r.n, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, ang, 11, '#7a4a12')) seen.add(r.n);
    }
    this.note([`Thước: ${Math.round(100 / s)} m = 100 điểm ảnh`, 'Chấm đỏ: bấm để dịch chuyển']);
  }
}
