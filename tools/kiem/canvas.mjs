// A small 2D canvas for node: enough of the API to draw the game's textures at a reduced size (longest side <= MAX), so that pictures can be made without a browser.
const MAX = 512;
const NAMED = { white: '#ffffff', black: '#000000', red: '#ff0000', green: '#008000', blue: '#0000ff', yellow: '#ffff00', orange: '#ffa500', gray: '#808080', grey: '#808080', silver: '#c0c0c0', gold: '#ffd700', brown: '#a52a2a', navy: '#000080', pink: '#ffc0cb', purple: '#800080', transparent: '#00000000', crimson: '#dc143c', tomato: '#ff6347' };
const cache = new Map();
function hue(h, s, l) { h = ((h % 360) + 360) % 360 / 360; const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q, f = (t) => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 0.5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; }; return [f(h + 1 / 3) * 255, f(h) * 255, f(h - 1 / 3) * 255]; }
export function parseColor(s) {
  if (typeof s !== 'string') return [0, 0, 0, 1]; const c = cache.get(s); if (c) return c; let t = s.trim().toLowerCase(), r = [0, 0, 0, 1]; if (NAMED[t]) t = NAMED[t];
  if (t[0] === '#') { let h = t.slice(1); if (h.length < 5) h = [...h].map(x => x + x).join(''); r = [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16), h.length > 6 ? parseInt(h.slice(6, 8), 16) / 255 : 1]; }
  else { const m = /^(rgba?|hsla?)\(([^)]*)\)/.exec(t); if (m) { const v = m[2].split(/[\s,\/]+/).filter(Boolean).map(x => x.endsWith('%') ? parseFloat(x) / 100 : parseFloat(x)); if (m[1][0] === 'r') r = [v[0], v[1], v[2], v[3] ?? 1]; else r = [...hue(v[0], v[1], v[2]), v[3] ?? 1]; } }
  if (cache.size < 5000) cache.set(s, r); return r;
}
// 5x7 capitals and digits (one byte per column, lowest bit on top)
const F = { ' ': '0000000000', '!': '00005F0000', '%': '2313086462', '&': '3649562050', "'": '0008070300', '(': '001C224100', ')': '0041221C00', '+': '08083E0808', ',': '0080703000', '-': '0808080808', '.': '0000606000', '/': '2010080402', 0: '3E5149453E', 1: '00427F4000', 2: '7249494946', 3: '2141494D33', 4: '1814127F10', 5: '2745454539', 6: '3C4A494931', 7: '4121110907', 8: '3649494936', 9: '464949291E', ':': '0000140000', '?': '0201590906', '=': '1414141414', '·': '0000181800', A: '7C1211127C', B: '7F49494936', C: '3E41414122', D: '7F4141413E', E: '7F49494941', F: '7F09090901', G: '3E41415173', H: '7F0808087F', I: '00417F4100', J: '2040413F01', K: '7F08142241', L: '7F40404040', M: '7F021C027F', N: '7F0408107F', O: '3E4141413E', P: '7F09090906', Q: '3E4151215E', R: '7F09192946', S: '2649494932', T: '03017F0103', U: '3F4040403F', V: '1F2040201F', W: '3F4038403F', X: '6314081463', Y: '0304780403', Z: '6159494D43' };
const glyph = (ch) => { let c = ch.toUpperCase(); if (c === 'Đ') c = 'D'; c = c.normalize('NFD')[0]; const h = F[c] ?? (c === '–' || c === '—' ? F['-'] : F['·']); return [0, 2, 4, 6, 8].map(i => parseInt(h.slice(i, i + 2), 16)); };

class Gradient { constructor(k, a) { this.k = k; this.a = a; this.s = []; } addColorStop(t, c) { this.s.push([t, parseColor(c)]); this.s.sort((p, q) => p[0] - q[0]); }
  at(t) { const s = this.s; if (!s.length) return [0, 0, 0, 0]; if (t <= s[0][0]) return s[0][1]; for (let i = 1; i < s.length; i++) if (t <= s[i][0]) { const a = s[i - 1], b = s[i], k = (t - a[0]) / (b[0] - a[0] || 1); return a[1].map((v, j) => v + (b[1][j] - v) * k); } return s.at(-1)[1]; } }
class Pattern { constructor(img) { this.img = img; let r = 0, g = 0, b = 0, n = 0; const p = img?.px; if (p) for (let i = 0; i < p.length; i += 64) { r += p[i]; g += p[i + 1]; b += p[i + 2]; n++; } this.c = n ? [r / n, g / n, b / n, 1] : [128, 128, 128, 1]; } }

class Ctx {
  constructor(c) { this.canvas = c; this.st = []; this.m = [1, 0, 0, 1, 0, 0]; this.fillStyle = '#000'; this.strokeStyle = '#000'; this.lineWidth = 1; this.globalAlpha = 1; this.globalCompositeOperation = 'source-over'; this.font = '10px sans'; this.textAlign = 'start'; this.textBaseline = 'alphabetic'; this.clipMask = null; this.path = []; this.lineCap = 'butt'; this.lineJoin = 'miter'; this.shadowBlur = 0; this.shadowColor = 'transparent'; this.filter = 'none'; this.imageSmoothingEnabled = true; }
  save() { this.st.push([this.m.slice(), this.fillStyle, this.strokeStyle, this.lineWidth, this.globalAlpha, this.globalCompositeOperation, this.font, this.textAlign, this.textBaseline, this.clipMask]); }
  restore() { const s = this.st.pop(); if (s) [this.m, this.fillStyle, this.strokeStyle, this.lineWidth, this.globalAlpha, this.globalCompositeOperation, this.font, this.textAlign, this.textBaseline, this.clipMask] = s; }
  transform(a, b, c, d, e, f) { const m = this.m; this.m = [m[0] * a + m[2] * b, m[1] * a + m[3] * b, m[0] * c + m[2] * d, m[1] * c + m[3] * d, m[0] * e + m[2] * f + m[4], m[1] * e + m[3] * f + m[5]]; }
  setTransform(a, b, c, d, e, f) { this.m = typeof a === 'object' || a === undefined ? [1, 0, 0, 1, 0, 0] : [a, b, c, d, e, f]; }
  resetTransform() { this.m = [1, 0, 0, 1, 0, 0]; }
  getTransform() { const [a, b, c, d, e, f] = this.m; return { a, b, c, d, e, f }; }
  translate(x, y) { this.transform(1, 0, 0, 1, x, y); } scale(x, y = x) { this.transform(x, 0, 0, y, 0, 0); } rotate(r) { const c = Math.cos(r), s = Math.sin(r); this.transform(c, s, -s, c, 0, 0); }
  P(x, y) { const m = this.m, q = this.canvas.q; return [(m[0] * x + m[2] * y + m[4]) * q, (m[1] * x + m[3] * y + m[5]) * q]; }
  get k() { const m = this.m; return Math.sqrt(Math.abs(m[0] * m[3] - m[1] * m[2])) * this.canvas.q; }
  beginPath() { this.path = []; } moveTo(x, y) { this.path.push([this.P(x, y)]); this.c = [x, y]; } lineTo(x, y) { if (!this.path.length) return this.moveTo(x, y); this.path.at(-1).push(this.P(x, y)); this.c = [x, y]; }
  closePath() { const p = this.path.at(-1); if (p?.length) { p.closed = true; const n = [p[0]]; n.fresh = true; this.path.push(n); } }
  rect(x, y, w, h) { this.path.push(Object.assign([this.P(x, y), this.P(x + w, y), this.P(x + w, y + h), this.P(x, y + h)], { closed: true })); this.path.push([this.P(x, y)]); this.c = [x, y]; }
  roundRect(x, y, w, h, r = 0) { r = Math.min(Array.isArray(r) ? r[0] : r, Math.abs(w) / 2, Math.abs(h) / 2); this.moveTo(x + r, y); this.arc(x + w - r, y + r, r, -Math.PI / 2, 0); this.arc(x + w - r, y + h - r, r, 0, Math.PI / 2); this.arc(x + r, y + h - r, r, Math.PI / 2, Math.PI); this.arc(x + r, y + r, r, Math.PI, Math.PI * 1.5); this.closePath(); }
  ellipse(x, y, rx, ry, rot, a0, a1, ccw = false) { const T = Math.PI * 2; if (!ccw) { while (a1 < a0) a1 += T; if (a1 - a0 > T) a1 = a0 + T; } else { while (a1 > a0) a1 -= T; if (a0 - a1 > T) a1 = a0 - T; } const n = Math.max(6, Math.min(40, Math.ceil(Math.abs(a1 - a0) * Math.sqrt(Math.max(rx, ry) * this.k + 1) * 0.9))), cs = Math.cos(rot || 0), sn = Math.sin(rot || 0); for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n, u = Math.cos(a) * rx, v = Math.sin(a) * ry; this.lineTo(x + u * cs - v * sn, y + u * sn + v * cs); } }
  arc(x, y, r, a0, a1, ccw) { this.ellipse(x, y, r, r, 0, a0, a1, ccw); } arcTo(x1, y1, x2, y2) { this.lineTo(x1, y1); this.lineTo(x2, y2); }
  quadraticCurveTo(a, b, x, y) { const [x0, y0] = this.c || [a, b]; for (let i = 1; i <= 8; i++) { const t = i / 8, s = 1 - t; this.lineTo(s * s * x0 + 2 * s * t * a + t * t * x, s * s * y0 + 2 * s * t * b + t * t * y); } }
  bezierCurveTo(a, b, c, d, x, y) { const [x0, y0] = this.c || [a, b]; for (let i = 1; i <= 10; i++) { const t = i / 10, s = 1 - t; this.lineTo(s * s * s * x0 + 3 * s * s * t * a + 3 * s * t * t * c + t * t * t * x, s * s * s * y0 + 3 * s * s * t * b + 3 * s * t * t * d + t * t * t * y); } }
  setLineDash() {} getLineDash() { return []; }
  createLinearGradient(...a) { return new Gradient('l', a); } createRadialGradient(...a) { return new Gradient('r', a); } createConicGradient(...a) { return new Gradient('l', [0, 0, 1, 1]); } createPattern(img) { return new Pattern(img); }
  measureText(t) { return { width: String(t).length * this.px * 0.6, actualBoundingBoxAscent: this.px * 0.72, actualBoundingBoxDescent: this.px * 0.2 }; }
  get px() { return parseFloat((/([\d.]+)px/.exec(this.font) || [0, 10])[1]); }
  paint(style) {
    if (style instanceof Pattern) return () => style.c; if (!(style instanceof Gradient)) { const c = parseColor(style); return () => c; }
    const a = style.a; if (style.k === 'l') { const p = this.P(a[0], a[1]), q = this.P(a[2], a[3]), dx = q[0] - p[0], dy = q[1] - p[1], L = dx * dx + dy * dy || 1; return (x, y) => style.at(((x - p[0]) * dx + (y - p[1]) * dy) / L); }
    const p = this.P(a[3], a[4]), r0 = a[2] * this.k, r1 = a[5] * this.k; return (x, y) => style.at((Math.hypot(x - p[0], y - p[1]) - r0) / (r1 - r0 || 1));
  }
  /** Fill closed polygons (raster coordinates), non-zero rule, coverage from three lines per row. */
  poly(list, style, target = null, evenodd = false) {
    const C = this.canvas; C.alloc(); const W = C.rw, H = C.rh, S = 3, edges = []; let y0 = 1e9, y1 = -1e9;
    for (const p of list) { if (p.length < 3) continue; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; if (a[1] === b[1]) continue; edges.push(a[1] < b[1] ? [a[1], b[1], a[0], (b[0] - a[0]) / (b[1] - a[1]), 1] : [b[1], a[1], b[0], (a[0] - b[0]) / (a[1] - b[1]), -1]); y0 = Math.min(y0, a[1], b[1]); y1 = Math.max(y1, a[1], b[1]); } }
    if (!edges.length || !isFinite(y0 + y1)) return; y0 = Math.max(0, Math.floor(y0)); y1 = Math.min(H - 1, Math.floor(y1)); const cov = new Float32Array(W + 1), f = target ? null : this.paint(style), flat = !target && !(style instanceof Gradient) ? f(0, 0) : null;
    edges.sort((a, b) => a[0] - b[0]);
    for (let y = y0; y <= y1; y++) {
      let lo = W, hi = -1; for (let s = 0; s < S; s++) {
        const yy = y + (s + 0.5) / S, X = []; for (const e of edges) { if (e[0] > yy) break; if (e[1] > yy) X.push([e[2] + (yy - e[0]) * e[3], e[4]]); } X.sort((a, b) => a[0] - b[0]);
        let w = 0; for (let i = 0; i < X.length - 1; i++) { w += X[i][1]; if (evenodd ? i % 2 : !w) continue; const a = Math.max(0, X[i][0]), b = Math.min(W, X[i + 1][0]); if (b <= a) continue; const ia = Math.floor(a), ib = Math.min(W - 1, Math.floor(b)); if (ia === ib) cov[ia] += (b - a) / S; else { cov[ia] += (ia + 1 - a) / S; for (let x = ia + 1; x < ib; x++) cov[x] += 1 / S; cov[ib] += (b - ib) / S; } if (ia < lo) lo = ia; if (ib > hi) hi = ib; }
      }
      for (let x = lo; x <= hi; x++) { const k = Math.min(1, cov[x]); cov[x] = 0; if (k <= 0) continue; if (target) target[y * W + x] = k * 255; else C.blend(x, y, flat || f(x + 0.5, y + 0.5), k * this.globalAlpha, this.clipMask, this.globalCompositeOperation); }
    }
  }
  fill(a) { this.poly(this.path, this.fillStyle, null, a === 'evenodd'); }
  clip() { const C = this.canvas; C.alloc(); const m = new Uint8Array(C.rw * C.rh); this.poly(this.path, null, m); if (this.clipMask) for (let i = 0; i < m.length; i++) m[i] = m[i] * this.clipMask[i] / 255; this.clipMask = m; }
  stroke() { const h = Math.max(0.35, this.lineWidth * this.k / 2); for (const p of this.path) { const n = p.closed ? p.length : p.length - 1; for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % p.length], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy); if (L < 1e-3) continue; const ux = dx / L * h, uy = dy / L * h, e = h > 0.8 && n > 1 ? 0.35 : 0; this.poly([[[a[0] - uy - ux * e, a[1] + ux - uy * e], [b[0] - uy + ux * e, b[1] + ux + uy * e], [b[0] + uy + ux * e, b[1] - ux + uy * e], [a[0] + uy - ux * e, a[1] - ux - uy * e]]], this.strokeStyle); } } }
  fillRect(x, y, w, h) { this.poly([[this.P(x, y), this.P(x + w, y), this.P(x + w, y + h), this.P(x, y + h)]], this.fillStyle); }
  strokeRect(x, y, w, h) { const p = this.path; this.path = [Object.assign([this.P(x, y), this.P(x + w, y), this.P(x + w, y + h), this.P(x, y + h)], { closed: true })]; this.stroke(); this.path = p; }
  clearRect(x, y, w, h) { const g = this.globalCompositeOperation; this.globalCompositeOperation = 'destination-out'; this.poly([[this.P(x, y), this.P(x + w, y), this.P(x + w, y + h), this.P(x, y + h)]], '#000'); this.globalCompositeOperation = g; }
  fillText(t, x, y, maxW) {
    t = String(t); const px = this.px; let cw = px * 0.6, W = t.length * cw; if (maxW && W > maxW) { cw *= maxW / W; W = maxW; } const ch = px * 0.72; if (this.textAlign === 'center') x -= W / 2; else if (this.textAlign === 'right' || this.textAlign === 'end') x -= W; y += this.textBaseline === 'middle' ? -ch / 2 : this.textBaseline === 'top' || this.textBaseline === 'hanging' ? 0 : this.textBaseline === 'bottom' ? -ch * 1.25 : -ch;
    if (ch * this.k < 3) { const a = this.globalAlpha; this.globalAlpha = a * 0.5; this.poly([[this.P(x, y), this.P(x + W, y), this.P(x + W, y + ch), this.P(x, y + ch)]], this.fillStyle); this.globalAlpha = a; return; }
    const d = ch / 7, e = cw / 6; [...t].forEach((c, i) => { const g = glyph(c), x0 = x + i * cw; g.forEach((col, j) => { for (let r = 0; r < 7; r++) { if (!(col >> r & 1)) continue; let q = r; while (q < 6 && col >> (q + 1) & 1) q++; this.poly([[this.P(x0 + j * e, y + r * d), this.P(x0 + (j + 1.15) * e, y + r * d), this.P(x0 + (j + 1.15) * e, y + (q + 1) * d), this.P(x0 + j * e, y + (q + 1) * d)]], this.fillStyle); r = q; } }); });
  }
  strokeText() {}
  drawImage(img, ...a) {
    let sx = 0, sy = 0, sw = img.width, sh = img.height, dx, dy, dw, dh; if (a.length <= 2) [dx, dy, dw, dh] = [a[0], a[1], sw, sh]; else if (a.length <= 4) [dx, dy, dw, dh] = a; else [sx, sy, sw, sh, dx, dy, dw, dh] = a; img.alloc?.(); if (!img.px) return; const C = this.canvas; C.alloc();
    const p = [this.P(dx, dy), this.P(dx + dw, dy), this.P(dx + dw, dy + dh), this.P(dx, dy + dh)], ux = p[1][0] - p[0][0], uy = p[1][1] - p[0][1], vx = p[3][0] - p[0][0], vy = p[3][1] - p[0][1], D = ux * vy - uy * vx; if (!D) return; const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    for (let y = Math.max(0, Math.floor(Math.min(...ys))); y < Math.min(C.rh, Math.ceil(Math.max(...ys))); y++) for (let x = Math.max(0, Math.floor(Math.min(...xs))); x < Math.min(C.rw, Math.ceil(Math.max(...xs))); x++) { const qx = x + 0.5 - p[0][0], qy = y + 0.5 - p[0][1], u = (qx * vy - qy * vx) / D, v = (qy * ux - qx * uy) / D; if (u < 0 || v < 0 || u >= 1 || v >= 1) continue; const i = (Math.min(img.rh - 1, Math.floor((sy + v * sh) * img.q)) * img.rw + Math.min(img.rw - 1, Math.floor((sx + u * sw) * img.q))) * 4; C.blend(x, y, [img.px[i], img.px[i + 1], img.px[i + 2], img.px[i + 3] / 255], this.globalAlpha, this.clipMask, this.globalCompositeOperation); }
  }
  createImageData(w, h) { if (typeof w === 'object') [w, h] = [w.width, w.height]; return { width: w, height: h, data: new Uint8ClampedArray(w * h * 4) }; }
  getImageData(x, y, w, h) { const C = this.canvas; C.alloc(); const o = this.createImageData(w, h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const a = (Math.min(C.rh - 1, Math.max(0, Math.floor((y + j) * C.q))) * C.rw + Math.min(C.rw - 1, Math.max(0, Math.floor((x + i) * C.q)))) * 4, b = (j * w + i) * 4; for (let k = 0; k < 4; k++) o.data[b + k] = C.px[a + k]; } return o; }
  putImageData(d, x, y) { const C = this.canvas; C.alloc(); if (C.q === 1) { for (let j = 0; j < d.height; j++) for (let i = 0; i < d.width; i++) { const X = x + i, Y = y + j; if (X < 0 || Y < 0 || X >= C.rw || Y >= C.rh) continue; const a = (Y * C.rw + X) * 4, b = (j * d.width + i) * 4; for (let k = 0; k < 4; k++) C.px[a + k] = d.data[b + k]; } return; }
    const n = Math.max(1, Math.round(1 / C.q)); for (let Y = Math.max(0, Math.floor(y * C.q)); Y < Math.min(C.rh, (y + d.height) * C.q); Y++) for (let X = Math.max(0, Math.floor(x * C.q)); X < Math.min(C.rw, (x + d.width) * C.q); X++) { const s = [0, 0, 0, 0]; let c = 0; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const u = Math.floor(X / C.q - x) + i, v = Math.floor(Y / C.q - y) + j; if (u < 0 || v < 0 || u >= d.width || v >= d.height) continue; const b = (v * d.width + u) * 4; for (let k = 0; k < 4; k++) s[k] += d.data[b + k]; c++; } if (c) for (let k = 0; k < 4; k++) C.px[(Y * C.rw + X) * 4 + k] = s[k] / c; } }
}
export class MiniCanvas {
  constructor() { this._w = 300; this._h = 150; this.px = null; this.style = {}; this.nodeName = 'CANVAS'; this.dataset = {}; }
  get width() { return this._w; } set width(v) { this._w = v | 0; this.px = null; } get height() { return this._h; } set height(v) { this._h = v | 0; this.px = null; }
  alloc() { if (this.px) return; this.q = Math.min(1, MAX / Math.max(this._w, this._h, 1)); this.rw = Math.max(1, Math.round(this._w * this.q)); this.rh = Math.max(1, Math.round(this._h * this.q)); this.px = new Uint8ClampedArray(this.rw * this.rh * 4); }
  blend(x, y, c, k, clip, op) {
    const i = y * this.rw + x, p = this.px, o = i * 4; let a = c[3] * k; if (clip) a *= clip[i] / 255; if (a <= 0) return; const A = p[o + 3] / 255;
    if (op === 'destination-out') { p[o + 3] = 255 * A * (1 - a); return; } if (op === 'source-atop') a *= A; if (op === 'destination-over') { const s = a * (1 - A), n = A + s; if (n <= 0) return; for (let j = 0; j < 3; j++) p[o + j] = (p[o + j] * A + c[j] * s) / n; p[o + 3] = n * 255; return; }
    if (op === 'lighter' || op === 'screen') { for (let j = 0; j < 3; j++) p[o + j] = Math.min(255, p[o + j] + c[j] * a); p[o + 3] = Math.max(p[o + 3], a * 255); return; } if (op === 'multiply') { for (let j = 0; j < 3; j++) p[o + j] = p[o + j] * (1 - a + a * c[j] / 255); return; }
    const n = a + A * (1 - a); for (let j = 0; j < 3; j++) p[o + j] = (c[j] * a + p[o + j] * A * (1 - a)) / n; p[o + 3] = n * 255;
  }
  getContext(k) { if (k !== '2d') return null; this.alloc(); return this._c ||= new Ctx(this); }
  toDataURL() { return 'data:,'; } toBlob(f) { f(null); } addEventListener() {} removeEventListener() {} getBoundingClientRect() { return { left: 0, top: 0, width: this._w, height: this._h, right: this._w, bottom: this._h }; } setAttribute() {}
}
