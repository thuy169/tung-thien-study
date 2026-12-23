import { PLOT } from './schoollake.js';
import { WALKIN, plotOf } from './schoolshops.js';
import { NORTH } from './geo.js';
import { CHOTS } from './nt/chotplan.js';
import { placeName } from './arrival.js';
// Bản đồ nhỏ ở góc màn hình: hướng Bắc thật luôn ở trên (giống bản đồ lớn), mũi tên xoay theo hướng nhìn, tự thu nhỏ khi chạy nhanh,
// hiện đường phố, nhà, mặt nước, công an, bạn bè, xe đang đỗ và điểm đến của việc đang nhận.
// Dữ liệu đường ngoài trường: © OpenStreetMap contributors (ghi trong bảng bản đồ lớn, phím M).
const SIZE = 190, PX = 2;      // CSS size and pixel density of the canvas
const C_BG = '#262b33', C_ROAD = '#8d949e', C_MAIN = '#c9ced6', C_LANE = '#5a616b', C_WATER = '#3c7d8c', C_HOUSE = '#3d444e', C_GREEN = '#2f4a37';

/** Small petrol pump, s = half its height. */
export function pumpIcon(g, x, y, s) { g.fillRect(x - s * 0.62, y - s * 0.86, s * 0.95, s * 1.72); g.fillRect(x - s * 0.8, y + s * 0.72, s * 1.3, s * 0.2); g.save(); g.globalCompositeOperation = 'destination-out'; g.restore(); g.lineWidth = s * 0.2; g.strokeStyle = g.fillStyle; g.beginPath(); g.moveTo(x + s * 0.33, y + s * 0.05); g.lineTo(x + s * 0.62, y + s * 0.05); g.lineTo(x + s * 0.62, y + s * 0.55); g.lineTo(x + s * 0.88, y + s * 0.55); g.lineTo(x + s * 0.88, y - s * 0.35); g.lineTo(x + s * 0.58, y - s * 0.72); g.stroke(); const c = g.fillStyle; g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(x - s * 0.44, y - s * 0.66, s * 0.59, s * 0.5); g.fillStyle = c; }

export class MiniMap {
  /** c: { world, region(), player, police(), jobs(), bikes(), others() → [{x, z, color}] } */
  constructor(c) {
    this.c = c; this.t = 0; this.R = 90; this.street = ''; this.nameT = 0;
    const touch = !!document.querySelector('.touch'), size = touch ? 118 : SIZE;
    const box = this.box = document.createElement('div'); box.id = 'miniMap';
    box.style.cssText = `position:fixed;${touch ? 'top:64px;right:10px' : 'right:16px;bottom:118px'};width:${size}px;pointer-events:none;z-index:4;text-align:center;font:600 11px "Segoe UI",Arial;color:#fff;text-shadow:0 1px 3px #000`;
    const cv = this.cv = document.createElement('canvas'); cv.width = cv.height = SIZE * PX;
    cv.style.cssText = `width:${size}px;height:${size}px;border-radius:50%;border:3px solid rgba(255,255,255,.85);box-shadow:0 4px 14px rgba(0,0,0,.45);box-sizing:border-box;display:block`;
    const name = this.label = document.createElement('div'); name.style.cssText = 'margin-top:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis';
    box.append(cv, name); (document.getElementById('hud') || document.body).appendChild(box);
    this.g = cv.getContext('2d');
  }
  show(on) { this.box.style.display = on ? '' : 'none'; }
  update(dt) {
    const now = performance.now(); if (now < this.t) return; const gone = Math.min(1, (now - (this.last || now)) / 1000); this.last = now; this.t = now + 85;
    const { g, c } = this, p = c.player, W = SIZE * PX, mid = W / 2, px = p.pos.x, pz = p.pos.z;
    const sp = Math.hypot(p.vel.x, p.vel.z), want = Math.min(330, 85 + sp * 4.5); this.R += (want - this.R) * 0.12;
    const R = this.R, s = mid / R, rg = c.region(), near = (x0, x1, z0, z1) => x1 > px - R && x0 < px + R && z1 > pz - R && z0 < pz + R;
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = C_BG; g.fillRect(0, 0, W, W);
    g.save(); g.beginPath(); g.arc(mid, mid, mid, 0, Math.PI * 2); g.clip();
    g.translate(mid, mid); g.rotate(NORTH); g.scale(s, s); g.translate(-px, -pz);
    const poly = (pts) => { g.beginPath(); for (let i = 0; i < pts.length; i++) i ? g.lineTo(pts[i][0], pts[i][1]) : g.moveTo(pts[i][0], pts[i][1]); g.closePath(); };
    const line = (pts) => { g.beginPath(); for (let i = 0; i < pts.length; i++) i ? g.lineTo(pts[i][0], pts[i][1]) : g.moveTo(pts[i][0], pts[i][1]); g.stroke(); };
    g.lineCap = g.lineJoin = 'round';
    // the big map: the cells that are built around the player
    const cells = rg?.ready ? [...rg.cells.values()].filter(k => { const r = k.cfg.rect; return near(r[0], r[1], r[2], r[3]); }) : [];
    for (const k of cells) for (const q of k.green) { if (q.r.length < 3 || q.k === 'f') continue; poly(q.r); g.fillStyle = q.k === 'c' ? '#454b54' : q.k === 'e' ? '#4b443a' : C_GREEN; g.fill(); }
    g.fillStyle = C_WATER; for (const k of cells) for (const w of k.water) { poly(w); g.fill(); }
    g.strokeStyle = C_WATER; for (const k of cells) for (const r of k.rivers) { g.lineWidth = r.w; line(r.p); }
    const st = rg?.site, cit = st?.citadel;
    if (cit && st.ready && rg.nearCitadel(px, pz, R + 500)) {
      const L = (pts) => pts.map(q => st.T(q));
      poly(L(cit.moatOuter)); g.fillStyle = C_WATER; g.fill(); poly(L(cit.bank)); g.fillStyle = C_GREEN; g.fill(); g.strokeStyle = '#a0623c'; g.lineWidth = 3.2; g.stroke();
    }
    // the school's own ground
    if (near(-300, 300, -300, 370)) {      // (370: the southern end of the lake)
      poly(PLOT); g.fillStyle = '#2e3a33'; g.fill();
      for (const sh of c.world.mapShapes) {
        if (sh.kind === 'fence') { g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 0.5; poly(sh.pts); g.stroke(); continue; }
        poly(sh.pts); g.fillStyle = sh.kind === 'water' ? C_WATER : sh.kind === 'building' ? '#6b7380' : sh.kind === 'pitch' || sh.kind === 'court' || sh.kind === 'garden' ? '#3a6b47' : sh.kind === 'gate' ? '#e9782b' : '#4a515c'; g.fill();
      }
    }
    for (const pass of [0, 1, 2]) for (const k of cells) for (const r of k.lines || k.roads) {
      const kind = r.k !== 'r' ? 0 : r.w >= 8 ? 2 : 1; if (kind !== pass) continue;
      g.strokeStyle = kind === 2 ? C_MAIN : kind === 1 ? C_ROAD : C_LANE; g.lineWidth = Math.max(r.w, 1.6 / s); line(r.p);
    }
    if (R < 200) { g.fillStyle = C_HOUSE; for (const h of WALKIN) if (Math.abs(h.at[0] - px) < R + 30 && Math.abs(h.at[1] - pz) < R + 30) { poly(plotOf(h)); g.fill(); } for (const k of cells) for (const h of k.houses) { const a = h.r[0]; if (Math.abs(a[0] - px) > R + 30 || Math.abs(a[1] - pz) > R + 30) continue; poly(h.r); g.fill(); } for (const k of cells) for (const r of k.marks || []) { poly(r); g.fill(); } }
    g.restore();
    // blips: drawn upright, kept on the rim when they are outside the circle
    const cos = Math.cos(NORTH), sin = Math.sin(NORTH), blink = Math.floor(performance.now() / 250) % 2;
    const at = (x, z, rim = false) => { let dx = (x - px) * s, dy = (z - pz) * s, a = dx * cos - dy * sin, b = dx * sin + dy * cos; const d = Math.hypot(a, b), lim = mid - 9 * PX; if (d > lim) { if (!rim) return null; a *= lim / d; b *= lim / d; } return [mid + a, mid + b]; };
    const dot = (q, r, fill, ring = '#fff') => { if (!q) return; g.beginPath(); g.arc(q[0], q[1], r * PX, 0, Math.PI * 2); g.fillStyle = fill; g.fill(); if (ring) { g.lineWidth = 1.2 * PX; g.strokeStyle = ring; g.stroke(); } };
    g.save(); g.beginPath(); g.arc(mid, mid, mid, 0, Math.PI * 2); g.clip();
    const pol = c.police();
    if (pol) {
      for (const q of pol.near || []) dot(at(q[0], q[1]), 2.6, '#3d8bff', '#0d2a66');
      for (const q of CHOTS) { const w = at(q.x, q.z); if (!w) continue; dot(w, 6, '#1d4f9c', '#ffd21f'); g.fillStyle = '#fff'; g.font = `bold ${7.5 * PX}px Arial`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('CA', w[0], w[1] + PX * 0.5); }
      if (pol.state === 'chase') dot(at(pol.x, pol.z, true), 4.2, blink ? '#ff3b30' : '#3d8bff');
    }
    for (const b of c.bikes()) dot(at(b.x, b.z, b.mine), b.mine ? 3.4 : 2, b.mine ? '#b06cff' : '#9aa3ad', b.mine ? '#fff' : null);
    for (const b of c.cars?.() || []) { const q = at(b.x, b.z, b.mine); dot(q, b.tow ? 5 : b.mine ? 3.6 : 2.2, b.tow ? '#e8730c' : b.bad ? '#e0342b' : b.mine ? '#b06cff' : '#9aa3ad', b.mine || b.tow ? '#fff' : null); }      // own vehicles (red: broken), those of the others, tow trucks
    if (rg?.ready) for (const q of rg.places) if (q.garage) { const w = at(q.x, q.z, c.needGarage?.()); if (w) { dot(w, 6, '#e8730c'); g.fillStyle = '#fff'; g.font = `bold ${7.5 * PX}px Arial`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('G', w[0], w[1] + PX * 0.5); } } else if (!q.fuel) dot(at(q.x, q.z), 2.4, '#d7261e');
    if (rg?.ready) { const low = c.lowFuel?.(); for (const q of rg.places) if (q.fuel) { const w = at(q.x, q.z, low); if (!w) continue; dot(w, 6.4, low && blink ? '#ffd21f' : q.fuel); g.fillStyle = low && blink ? '#1d1f22' : '#fff'; pumpIcon(g, w[0], w[1], 4 * PX); } }      // petrol stations; with little petrol left they stay on the rim
    for (const o of c.others()) dot(at(o.x, o.z, true), 3.4, o.color || '#4cd964');
    const j = c.jobs()?.job, to = j && (j.stage ? j.to : j.from);
    if (to) { const q = at(to.x, to.z, true); dot(q, 5, '#ffd21f', '#3b2f00'); if (q) { g.fillStyle = '#3b2f00'; g.font = `bold ${7 * PX}px Arial`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(j.type === 'ship' ? '▣' : '$', q[0], q[1] + PX * 0.5); } }
    // the player: an arrow that points where they look
    g.translate(mid, mid); g.rotate(NORTH - p.yaw); g.beginPath(); g.moveTo(0, -8 * PX); g.lineTo(6 * PX, 7 * PX); g.lineTo(0, 3.5 * PX); g.lineTo(-6 * PX, 7 * PX); g.closePath(); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 1.2 * PX; g.strokeStyle = '#111'; g.stroke();
    g.restore();
    // true north
    g.beginPath(); g.arc(mid, 12 * PX, 10 * PX, 0, Math.PI * 2); g.fillStyle = '#111'; g.fill(); g.fillStyle = '#fff'; g.font = `bold ${8.5 * PX}px Arial`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Bắc', mid, 12.5 * PX);
    // where you are: landmark, street or ward
    this.nameT -= gone; if (this.at && Math.hypot(px - this.at[0], pz - this.at[1]) > 30) this.nameT = 0; this.at = [px, pz];
    if (this.nameT <= 0) {
      this.nameT = 0.5; const time = c.clock?.(), best = (time ? time + ' · ' : '') + placeName(c.world, rg, px, pz);
      if (best !== this.street) this.label.textContent = this.street = best;
    }
  }
}
