// Hand-painted (procedural) top-down food art: menu thumbnails, the 3D tray's textures and the chopsticks meal view.
// drawFood(g, id, x, y, R, left) paints dish `id` centred at (x,y) with radius R; `left` (0..1) is how much is left.

const rng = (seed) => { let s = seed % 2147483647; if (s <= 0) s += 2147483646; return () => (s = s * 16807 % 2147483647) / 2147483647; };
const hash = (str) => [...str].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7) >>> 0;
const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16); const f = (v) => Math.max(0, Math.min(255, Math.round(v * k))); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; };

function radial(g, x, y, r, c0, c1) { const gr = g.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r); gr.addColorStop(0, c0); gr.addColorStop(1, c1); return gr; }
function ell(g, x, y, rx, ry, rot, fill, stroke, lw = 1) { g.beginPath(); g.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, Math.PI * 2); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); } }
function shadow(g, x, y, r) { ell(g, x + r * 0.08, y + r * 0.12, r, r * 0.92, 0, 'rgba(0,0,0,.22)'); }
/** Mound of grains (rice etc.). */
function grains(g, x, y, R, base, grainCol, n, rnd, extra) {
  shadow(g, x, y, R); ell(g, x, y, R, R * 0.9, 0, radial(g, x, y, R, shade(base, 1.06), shade(base, 0.78)));
  for (let i = 0; i < n; i++) {
    const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * R * 0.92, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d * 0.9;
    const lit = 1.12 - (d / R) * 0.35 - (Math.sin(a) > 0 ? 0.08 : 0);
    ell(g, px, py, R * 0.055, R * 0.024, rnd() * 3.14, shade(grainCol, lit), 'rgba(0,0,0,.08)', 0.5);
  }
  extra?.();
}
function bowl(g, x, y, R, broth, rnd, fill) {
  shadow(g, x, y, R);
  ell(g, x, y, R, R, 0, radial(g, x, y, R, '#ffffff', '#d9dde2'));
  ell(g, x, y, R * 0.98, R * 0.98, 0, null, '#2f6db3', R * 0.03);           // blue rim line
  ell(g, x, y, R * 0.86, R * 0.86, 0, broth);
  const hl = g.createRadialGradient(x - R * 0.3, y - R * 0.35, 0, x - R * 0.3, y - R * 0.35, R * 0.5); hl.addColorStop(0, 'rgba(255,255,255,.35)'); hl.addColorStop(1, 'rgba(255,255,255,0)');
  g.save(); g.beginPath(); g.arc(x, y, R * 0.86, 0, Math.PI * 2); g.clip(); fill?.(); g.fillStyle = hl; g.fillRect(x - R, y - R, 2 * R, 2 * R);
  // fat droplets on the broth
  for (let i = 0; i < 14; i++) ell(g, x + (rnd() - 0.5) * R * 1.5, y + (rnd() - 0.5) * R * 1.5, R * (0.02 + rnd() * 0.03), R * (0.02 + rnd() * 0.03), 0, 'rgba(255,230,150,.35)');
  g.restore();
}
function glass(g, x, y, R, liquid, level, rnd, extra) {
  shadow(g, x, y, R);
  ell(g, x, y, R, R, 0, 'rgba(225,240,255,.35)', 'rgba(255,255,255,.8)', R * 0.06);
  if (level > 0.02) { ell(g, x, y, R * 0.86 * Math.sqrt(level), R * 0.86 * Math.sqrt(level), 0, liquid); extra?.(); }
  ell(g, x - R * 0.35, y - R * 0.4, R * 0.25, R * 0.12, -0.7, 'rgba(255,255,255,.55)');
}
function leaf(g, x, y, len, w, rot, col, vein) {
  g.save(); g.translate(x, y); g.rotate(rot); g.beginPath(); g.moveTo(-len / 2, 0); g.quadraticCurveTo(0, -w, len / 2, 0); g.quadraticCurveTo(0, w, -len / 2, 0); g.fillStyle = col; g.fill();
  if (vein) { g.strokeStyle = vein; g.lineWidth = Math.max(0.6, w * 0.12); g.beginPath(); g.moveTo(-len / 2, 0); g.lineTo(len / 2, 0); g.stroke(); }
  g.restore();
}
function egg(g, x, y, r, rot) {
  ell(g, x, y, r, r * 0.78, rot, radial(g, x, y, r, '#fffaf0', '#d8c7a0'), 'rgba(120,70,20,.5)', 0.8);
  ell(g, x, y, r * 0.48, r * 0.42, rot, radial(g, x, y, r * 0.5, '#ffd34d', '#e09a1c'));
}
function porkCube(g, x, y, s, rot, rnd) {
  g.save(); g.translate(x, y); g.rotate(rot);
  g.fillStyle = '#6a3414'; g.fillRect(-s / 2, -s / 2, s, s);
  g.fillStyle = '#f2d9a8'; g.fillRect(-s / 2, -s / 2, s, s * 0.32);                 // fat layer
  g.fillStyle = '#4a2208'; g.fillRect(-s / 2, -s / 2, s, s * 0.08);                 // rind
  g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(-s * 0.4, s * 0.05, s * 0.3, s * 0.12);
  g.restore();
}
function drumstick(g, x, y, s, rot) {
  g.save(); g.translate(x, y); g.rotate(rot);
  g.fillStyle = '#f3ead8'; g.fillRect(s * 0.4, -s * 0.07, s * 0.55, s * 0.14); ell(g, s * 0.98, -s * 0.08, s * 0.1, s * 0.08, 0, '#f3ead8'); ell(g, s * 0.98, s * 0.08, s * 0.1, s * 0.08, 0, '#f3ead8');
  ell(g, 0, 0, s * 0.55, s * 0.38, 0, radial(g, 0, 0, s * 0.55, '#e7a44a', '#8f4d17'));
  const r = rng(Math.round(s * 100 + rot * 10)); for (let i = 0; i < 18; i++) ell(g, (r() - 0.5) * s * 0.9, (r() - 0.5) * s * 0.6, s * 0.05, s * 0.035, r() * 3, 'rgba(255,210,120,.55)');
  g.restore();
}
function shrimp(g, x, y, s, rot) {
  g.save(); g.translate(x, y); g.rotate(rot); g.lineCap = 'round';
  for (let i = 0; i < 6; i++) { const a = Math.PI * 0.2 + i * 0.22; g.strokeStyle = i % 2 ? '#e8632c' : '#f28a52'; g.lineWidth = s * (0.36 - i * 0.04); g.beginPath(); g.arc(0, 0, s * 0.5, a, a + 0.26); g.stroke(); }
  g.strokeStyle = '#fbd3b5'; g.lineWidth = s * 0.06; g.beginPath(); g.arc(0, 0, s * 0.62, Math.PI * 0.25, Math.PI * 1.35); g.stroke();
  ell(g, Math.cos(Math.PI * 1.55) * s * 0.5, Math.sin(Math.PI * 1.55) * s * 0.5, s * 0.14, s * 0.2, 0.4, '#d0461f');
  g.restore();
}
const scatter = (n, left, fn) => { const k = Math.ceil(n * left); for (let i = 0; i < k; i++) fn(i); };

/** Paint a dish. left ∈ (0,1]: remaining portion. */
export function drawFood(g, id, x, y, R, left = 1) {
  if (left <= 0.001) return;
  const rnd = rng(hash(id) + 11), Rp = R * (0.45 + 0.55 * Math.sqrt(left));
  const ring = (n, rr, fn) => scatter(n, left, (i) => { const a = i / n * Math.PI * 2 + rnd() * 0.5, d = rr * (0.25 + 0.75 * Math.sqrt(rnd())); fn(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.9, i, a); });
  switch (id) {
    case 'rice': grains(g, x, y, Rp, '#efe9da', '#fffdf6', Math.round(260 * left), rnd); break;
    case 'friedrice': grains(g, x, y, Rp, '#d9b25c', '#f1cf7c', Math.round(220 * left), rnd, () => {
      ring(14, Rp * 0.8, (px, py, i) => (i % 2 ? leaf(g, px, py, R * 0.12, R * 0.05, rnd() * 3, '#3e8e2e') : ell(g, px, py, R * 0.08, R * 0.05, rnd() * 3, '#7a3d1d')));
      ring(10, Rp * 0.8, (px, py) => ell(g, px, py, R * 0.05, R * 0.03, rnd() * 3, '#cfdc5a'));
    }); break;
    case 'sticky': grains(g, x, y, Rp, '#e8c24a', '#f6d46a', Math.round(200 * left), rnd, () => {
      ell(g, x, y, Rp * 0.5, Rp * 0.35, 0.3, radial(g, x, y, Rp * 0.5, '#ffe28a', '#e2a93a'));
      ring(40, Rp * 0.45, (px, py) => ell(g, px, py, R * 0.03, R * 0.015, rnd() * 3, '#9a5416'));      // hành phi
    }); break;
    case 'pho': bowl(g, x, y, R, 'rgba(214,168,88,.95)', rnd, () => {
      for (let i = 0; i < 26 * left; i++) { g.strokeStyle = 'rgba(255,252,240,.95)'; g.lineWidth = R * 0.045; g.beginPath(); const yy = y - R * 0.7 + rnd() * R * 1.4; g.moveTo(x - R, yy); g.bezierCurveTo(x - R * 0.3, yy - R * 0.2, x + R * 0.2, yy + R * 0.25, x + R, yy - R * 0.05); g.stroke(); }
      ring(6, R * 0.55, (px, py, i, a) => { ell(g, px, py, R * 0.2, R * 0.12, a, '#f5e9d6', 'rgba(160,110,60,.5)'); });
      ring(16, R * 0.75, (px, py) => leaf(g, px, py, R * 0.12, R * 0.05, rnd() * 3, '#3f9b3a', '#2a6f27'));
      ring(10, R * 0.7, (px, py) => ell(g, px, py, R * 0.035, R * 0.035, 0, '#e8f0d0', '#4c8f3a', 1));
    }); break;
    case 'bun': {
      bowl(g, x - R * 0.05, y, R, 'rgba(232,170,110,.9)', rnd, () => {
        ring(7, R * 0.55, (px, py) => { ell(g, px, py, R * 0.2, R * 0.16, rnd() * 3, radial(g, px, py, R * 0.2, '#a5562a', '#5c2a10')); ell(g, px - R * 0.04, py - R * 0.04, R * 0.06, R * 0.03, 0.4, 'rgba(255,200,140,.5)'); });
        ring(8, R * 0.7, (px, py) => ell(g, px, py, R * 0.08, R * 0.05, rnd() * 3, '#f3a64a'));   // đu đủ
      });
      break;
    }
    case 'banhmi': {
      g.save(); g.translate(x, y); g.rotate(-0.35); const L = R * 1.9 * (0.4 + 0.6 * left);
      ell(g, R * 0.04, R * 0.08, L / 2, R * 0.42, 0, 'rgba(0,0,0,.22)');
      ell(g, 0, 0, L / 2, R * 0.38, 0, radial(g, 0, 0, L / 2, '#f0b763', '#a8601d'));
      g.strokeStyle = '#f8dca2'; g.lineWidth = R * 0.06; for (let i = -2; i <= 2; i++) { if (Math.abs(i * R * 0.32) > L / 2 - R * 0.2) continue; g.beginPath(); g.moveTo(i * R * 0.32 - R * 0.1, -R * 0.15); g.lineTo(i * R * 0.32 + R * 0.12, R * 0.12); g.stroke(); }
      ell(g, L / 2 - R * 0.05, 0, R * 0.12, R * 0.3, 0, '#fff4c8'); ell(g, L / 2 - R * 0.05, 0, R * 0.08, R * 0.18, 0, '#f2c230');
      g.restore(); break;
    }
    case 'porkegg':
      ell(g, x, y, Rp * 1.02, Rp * 0.9, 0, 'rgba(110,52,14,.85)');
      ring(5, Rp * 0.55, (px, py, i) => porkCube(g, px, py, R * 0.32, rnd() - 0.5, rnd));
      scatter(2, left, (i) => egg(g, x + (i ? R * 0.35 : -R * 0.3), y + (i ? -R * 0.3 : R * 0.32), R * 0.3, rnd()));
      ring(10, Rp * 0.8, (px, py) => ell(g, px, py, R * 0.05, R * 0.05, 0, 'rgba(255,210,120,.55)'));
      break;
    case 'chicken': scatter(3, left, (i) => drumstick(g, x - R * 0.35 + i * R * 0.1, y - R * 0.45 + i * R * 0.45, R * 0.55, -0.2 + i * 0.35)); break;
    case 'fish': {
      const s = R * (0.5 + 0.5 * left);
      ell(g, x, y, R * 1.02, R * 0.75, 0.1, 'rgba(196,52,30,.85)');
      ell(g, x, y, s * 0.85, s * 0.45, 0.1, radial(g, x, y, s, '#e0a050', '#8e4414'));
      for (let i = -3; i <= 3; i++) { g.strokeStyle = 'rgba(90,30,8,.6)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x + i * s * 0.2, y - s * 0.35); g.quadraticCurveTo(x + i * s * 0.2 + s * 0.08, y, x + i * s * 0.2, y + s * 0.35); g.stroke(); }
      ring(12, R * 0.7, (px, py) => ell(g, px, py, R * 0.08, R * 0.06, rnd() * 3, '#e23b22'));
      ring(10, R * 0.6, (px, py) => leaf(g, px, py, R * 0.13, R * 0.035, rnd() * 3, '#4fa03c'));
      break;
    }
    case 'tofu':
      ell(g, x, y, Rp, Rp * 0.9, 0, 'rgba(206,58,32,.9)');
      ring(6, Rp * 0.55, (px, py) => { g.save(); g.translate(px, py); g.rotate(rnd() - 0.5); g.fillStyle = radial(g, 0, 0, R * 0.25, '#ffe9a6', '#d9a640'); g.fillRect(-R * 0.17, -R * 0.17, R * 0.34, R * 0.34); g.fillStyle = 'rgba(200,40,20,.45)'; g.fillRect(-R * 0.17, R * 0.05, R * 0.34, R * 0.12); g.restore(); });
      ring(14, Rp * 0.75, (px, py) => ell(g, px, py, R * 0.035, R * 0.035, 0, '#e8f3c8', '#3f8f3a', 1));
      break;
    case 'beef':
      shadow(g, x, y, Rp);
      ring(14, Rp * 0.8, (px, py) => leaf(g, px, py, R * 0.4, R * 0.1, rnd() * 3, '#f1e6c4', '#d4c08a'));       // hành tây
      ring(12, Rp * 0.75, (px, py) => leaf(g, px, py, R * 0.32, R * 0.13, rnd() * 3, '#5a2a18', '#3d1a0c'));
      ring(8, Rp * 0.7, (px, py) => leaf(g, px, py, R * 0.25, R * 0.05, rnd() * 3, '#3d8f2c'));
      break;
    case 'shrimp': ring(6, Rp * 0.55, (px, py) => shrimp(g, px, py, R * 0.42, rnd() * 6)); break;
    case 'ribs':
      ell(g, x, y, Rp, Rp * 0.88, 0, 'rgba(150,50,20,.75)');
      ring(7, Rp * 0.55, (px, py) => { const r = rnd() * 3; ell(g, px, py, R * 0.24, R * 0.15, r, radial(g, px, py, R * 0.24, '#c8562a', '#6e2410')); ell(g, px + Math.cos(r) * R * 0.2, py + Math.sin(r) * R * 0.2, R * 0.05, R * 0.04, r, '#efe2c8'); ell(g, px - R * 0.06, py - R * 0.05, R * 0.08, R * 0.03, r, 'rgba(255,220,180,.55)'); });
      ring(30, Rp * 0.8, (px, py) => ell(g, px, py, R * 0.02, R * 0.012, rnd() * 3, '#fff7e0'));
      break;
    case 'omelet': {
      const s = R * (0.5 + 0.5 * left);
      shadow(g, x, y, s); ell(g, x, y, s, s * 0.85, 0.2, radial(g, x, y, s, '#ffe27a', '#d88b1e'));
      ring(16, s * 0.75, (px, py) => ell(g, px, py, R * 0.08, R * 0.05, rnd() * 3, 'rgba(160,80,10,.35)'));
      ring(8, s * 0.6, (px, py) => leaf(g, px, py, R * 0.1, R * 0.035, rnd() * 3, '#3f9b3a'));
      break;
    }
    case 'spinach':
      shadow(g, x, y, Rp);
      for (let i = 0; i < 34 * left; i++) { const a = rnd() * 6.28, d = rnd() * Rp * 0.7; const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d; g.strokeStyle = shade('#4f9a35', 0.8 + rnd() * 0.4); g.lineWidth = R * 0.07; g.lineCap = 'round'; g.beginPath(); g.moveTo(px - R * 0.25, py); g.quadraticCurveTo(px, py - R * 0.15 * (rnd() - 0.5), px + R * 0.25, py + R * 0.1 * (rnd() - 0.5)); g.stroke(); }
      ring(10, Rp * 0.7, (px, py) => leaf(g, px, py, R * 0.3, R * 0.12, rnd() * 3, '#2f6f22', '#1f4f17'));
      ring(16, Rp * 0.75, (px, py) => ell(g, px, py, R * 0.035, R * 0.025, rnd() * 3, '#f2e2b0'));       // tỏi phi
      break;
    case 'cabbage':
      shadow(g, x, y, Rp);
      ring(22, Rp * 0.8, (px, py) => leaf(g, px, py, R * 0.38, R * 0.11, rnd() * 3, shade('#c9df8f', 0.85 + rnd() * 0.3), '#eef6d6'));
      ring(10, Rp * 0.7, (px, py) => ell(g, px, py, R * 0.04, R * 0.012, rnd() * 3, '#e9772a'));
      break;
    case 'choy':
      shadow(g, x, y, Rp);
      ring(8, Rp * 0.6, (px, py, i, a) => { leaf(g, px, py, R * 0.6, R * 0.22, a, '#2e7a2c', '#86c46a'); leaf(g, px + Math.cos(a) * R * 0.2, py + Math.sin(a) * R * 0.2, R * 0.35, R * 0.07, a, '#cfe8b0'); });
      break;
    case 'chayote':
      shadow(g, x, y, Rp);
      ring(20, Rp * 0.8, (px, py) => leaf(g, px, py, R * 0.32, R * 0.06, rnd() * 3, '#b4d88a'));
      ring(14, Rp * 0.75, (px, py) => leaf(g, px, py, R * 0.3, R * 0.05, rnd() * 3, '#f08a24'));
      break;
    case 'cucumber':
      ring(8, Rp * 0.6, (px, py) => { ell(g, px, py, R * 0.24, R * 0.24, 0, '#3f7f2c'); ell(g, px, py, R * 0.21, R * 0.21, 0, '#dff0c0'); ell(g, px, py, R * 0.1, R * 0.1, 0, '#c4e09a'); for (let k = 0; k < 5; k++) ell(g, px + Math.cos(k * 1.26) * R * 0.06, py + Math.sin(k * 1.26) * R * 0.06, R * 0.02, R * 0.012, k * 1.26, '#f6fbe8'); });
      break;
    case 'pumpkin': bowl(g, x, y, R, `rgba(236,150,40,${0.55 + 0.4 * left})`, rnd, () => {
      ring(7, R * 0.55, (px, py) => { g.save(); g.translate(px, py); g.rotate(rnd()); g.fillStyle = '#f39c22'; g.fillRect(-R * 0.12, -R * 0.1, R * 0.24, R * 0.2); g.restore(); });
      ring(8, R * 0.7, (px, py) => leaf(g, px, py, R * 0.1, R * 0.03, rnd() * 3, '#3f9b3a'));
    }); break;
    case 'sweetleaf': bowl(g, x, y, R, `rgba(205,214,150,${0.5 + 0.4 * left})`, rnd, () => {
      ring(26, R * 0.75, (px, py) => leaf(g, px, py, R * 0.16, R * 0.08, rnd() * 3, '#3f8a2a', '#2a6a1c'));
      ring(14, R * 0.6, (px, py) => ell(g, px, py, R * 0.05, R * 0.04, rnd() * 3, '#c49a7a'));
    }); break;
    case 'sour': bowl(g, x, y, R, `rgba(236,120,60,${0.5 + 0.4 * left})`, rnd, () => {
      ring(5, R * 0.55, (px, py) => { ell(g, px, py, R * 0.15, R * 0.15, 0, '#e2412a'); ell(g, px, py, R * 0.1, R * 0.1, 0, '#f58a6c'); });
      ring(5, R * 0.6, (px, py) => { g.save(); g.translate(px, py); g.rotate(rnd()); g.fillStyle = '#f6e27a'; g.beginPath(); for (let k = 0; k < 5; k++) { const a = k / 5 * 6.28; g.lineTo(Math.cos(a) * R * 0.14, Math.sin(a) * R * 0.14); g.lineTo(Math.cos(a + 0.63) * R * 0.06, Math.sin(a + 0.63) * R * 0.06); } g.fill(); g.restore(); });  // dứa / khế
      ring(3, R * 0.4, (px, py) => ell(g, px, py, R * 0.22, R * 0.09, rnd() * 3, '#f2ece0', 'rgba(150,120,90,.6)'));   // cá
      ring(14, R * 0.75, (px, py) => leaf(g, px, py, R * 0.12, R * 0.05, rnd() * 3, '#3f9b3a'));
    }); break;
    case 'seaweed': bowl(g, x, y, R, `rgba(175,170,120,${0.45 + 0.4 * left})`, rnd, () => {
      ring(14, R * 0.7, (px, py) => leaf(g, px, py, R * 0.3, R * 0.12, rnd() * 3, 'rgba(30,60,30,.9)'));
      ring(8, R * 0.6, (px, py) => { g.fillStyle = '#f3efe0'; g.fillRect(px - R * 0.07, py - R * 0.07, R * 0.14, R * 0.14); });
    }); break;
    case 'banana': {
      const s = R * (0.45 + 0.55 * left);
      g.save(); g.translate(x, y); g.rotate(-0.5);
      g.strokeStyle = 'rgba(0,0,0,.2)'; g.lineWidth = s * 0.42; g.lineCap = 'round'; g.beginPath(); g.arc(s * 0.06, -s * 0.7, s * 1.1, 0.45, Math.PI - 0.45); g.stroke();
      const gr = g.createLinearGradient(0, s * 0.2, 0, s * 0.6); gr.addColorStop(0, '#fff07a'); gr.addColorStop(1, '#d7a91c');
      g.strokeStyle = gr; g.lineWidth = s * 0.38; g.beginPath(); g.arc(0, -s * 0.75, s * 1.1, 0.45, Math.PI - 0.45); g.stroke();
      g.strokeStyle = '#5a4214'; g.lineWidth = s * 0.12; g.beginPath(); g.arc(0, -s * 0.75, s * 1.1, Math.PI - 0.5, Math.PI - 0.43); g.stroke();
      for (let i = 0; i < 6; i++) ell(g, Math.cos(0.7 + i * 0.3) * s * 1.1, -s * 0.75 + Math.sin(0.7 + i * 0.3) * s * 1.1, s * 0.03, s * 0.02, 0, 'rgba(90,60,20,.6)');
      g.restore(); break;
    }
    case 'melon': scatter(2, left, (i) => {
      g.save(); g.translate(x + (i ? R * 0.25 : -R * 0.25), y + (i ? R * 0.15 : -R * 0.2)); g.rotate(i ? 0.5 : -0.4);
      g.beginPath(); g.moveTo(0, -R * 0.15); g.arc(0, -R * 0.15, R * 0.75, 0.35, Math.PI - 0.35); g.closePath(); g.fillStyle = '#2e7d32'; g.fill();
      g.beginPath(); g.moveTo(0, -R * 0.15); g.arc(0, -R * 0.15, R * 0.66, 0.38, Math.PI - 0.38); g.closePath(); g.fillStyle = '#eef6d8'; g.fill();
      g.beginPath(); g.moveTo(0, -R * 0.15); g.arc(0, -R * 0.15, R * 0.6, 0.4, Math.PI - 0.4); g.closePath(); g.fillStyle = radial(g, 0, R * 0.1, R * 0.6, '#ff6a5a', '#d82c2a'); g.fill();
      for (let k = 0; k < 7; k++) ell(g, -R * 0.3 + k * R * 0.1, R * 0.12 + (k % 2) * R * 0.08, R * 0.025, R * 0.04, 0.3, '#1d1d1d');
      g.restore();
    }); break;
    case 'orange': scatter(2, left, (i) => {
      const px = x + (i ? R * 0.35 : -R * 0.25), py = y + (i ? R * 0.2 : -R * 0.15), r = R * 0.5;
      shadow(g, px, py, r);
      if (i === 0 && left < 1) { ell(g, px, py, r, r, 0, '#f39221'); ell(g, px, py, r * 0.88, r * 0.88, 0, '#fff3d6'); for (let k = 0; k < 10; k++) { g.beginPath(); g.moveTo(px, py); g.arc(px, py, r * 0.82, k / 10 * 6.28 + 0.04, (k + 1) / 10 * 6.28 - 0.04); g.closePath(); g.fillStyle = '#ffa53a'; g.fill(); } }
      else { ell(g, px, py, r, r, 0, radial(g, px, py, r, '#ffc066', '#e2740c')); for (let k = 0; k < 40; k++) ell(g, px + (rnd() - 0.5) * r * 1.5, py + (rnd() - 0.5) * r * 1.5, r * 0.03, r * 0.03, 0, 'rgba(200,90,0,.35)'); ell(g, px, py - r * 0.05, r * 0.1, r * 0.08, 0, '#5a7a2a'); }
    }); break;
    case 'yogurt': {
      shadow(g, x, y, R * 0.7); ell(g, x, y, R * 0.7, R * 0.7, 0, '#f8f8f4', '#c7ccd2', 2);
      if (left >= 1) { ell(g, x, y, R * 0.62, R * 0.62, 0, radial(g, x, y, R * 0.62, '#ffffff', '#c9ddf5')); g.fillStyle = '#2f6db3'; g.font = `bold ${R * 0.24}px Arial`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SỮA CHUA', x, y); }
      else ell(g, x, y, R * 0.6 * Math.sqrt(left), R * 0.6 * Math.sqrt(left), 0, '#fdfcf5');
      break;
    }
    case 'che': glass(g, x, y, R * 0.75, '#d8d47a', left, rnd, () => { ring(30, R * 0.5, (px, py) => ell(g, px, py, R * 0.04, R * 0.04, 0, '#b8b24a')); ring(10, R * 0.45, (px, py) => { g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(px - R * 0.06, py - R * 0.06, R * 0.12, R * 0.12); }); ell(g, x, y, R * 0.3, R * 0.25, 0, 'rgba(255,255,255,.55)'); }); break;
    case 'milk': {
      g.save(); g.translate(x, y); g.rotate(0.15); const w = R * 0.7, h = R * 1.05;
      g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(-w / 2 + 4, -h / 2 + 5, w, h);
      g.fillStyle = '#ffffff'; g.fillRect(-w / 2, -h / 2, w, h); g.fillStyle = '#2f80ed'; g.fillRect(-w / 2, h * 0.05, w, h * 0.45);
      g.fillStyle = '#fff'; g.font = `bold ${R * 0.2}px Arial`; g.textAlign = 'center'; g.fillText('SỮA', 0, h * 0.3); g.fillStyle = '#2f80ed'; g.fillText('100%', 0, -h * 0.15);
      if (left < 1) { g.fillStyle = '#d23'; g.fillRect(w * 0.15, -h / 2 - R * 0.25, R * 0.06, R * 0.35); }
      g.restore(); break;
    }
    case 'oj': glass(g, x, y, R * 0.7, 'rgba(255,155,30,.92)', left, rnd, () => { ell(g, x + R * 0.3, y - R * 0.3, R * 0.25, R * 0.25, 0, '#ffd27a', '#e58a10', 2); }); break;
    case 'tea': glass(g, x, y, R * 0.7, 'rgba(170,100,30,.85)', left, rnd, () => { ring(5, R * 0.35, (px, py) => { g.fillStyle = 'rgba(240,250,255,.75)'; g.save(); g.translate(px, py); g.rotate(rnd()); g.fillRect(-R * 0.1, -R * 0.1, R * 0.2, R * 0.2); g.restore(); }); }); break;
    case 'water': glass(g, x, y, R * 0.7, 'rgba(190,225,255,.6)', left, rnd); break;
    case 'phobo': bowl(g, x, y, R, 'rgba(205,150,80,.95)', rnd, () => {
      for (let i = 0; i < 26 * left; i++) { g.strokeStyle = 'rgba(255,252,240,.95)'; g.lineWidth = R * 0.045; g.beginPath(); const yy = y - R * 0.7 + rnd() * R * 1.4; g.moveTo(x - R, yy); g.bezierCurveTo(x - R * 0.3, yy - R * 0.2, x + R * 0.2, yy + R * 0.25, x + R, yy - R * 0.05); g.stroke(); }
      ring(7, R * 0.55, (px, py, i, a) => ell(g, px, py, R * 0.22, R * 0.13, a, i % 2 ? '#9b5a3c' : '#c77a64', 'rgba(80,30,20,.5)'));   // thịt bò tái / chín
      ring(18, R * 0.75, (px, py) => ell(g, px, py, R * 0.05, R * 0.02, rnd() * 3, '#5fa83a'));
      ring(8, R * 0.7, (px, py) => ell(g, px, py, R * 0.045, R * 0.045, 0, '#f3f3e0', '#7fae4a', 1));
    }); break;
    case 'snack': {
      g.save(); g.translate(x, y); g.rotate(0.2);
      const w = R * 1.1, h = R * 1.5 * (0.5 + 0.5 * left);
      g.fillStyle = '#e53935'; g.fillRect(-w / 2, -h / 2, w, h); g.fillStyle = '#ffd54f'; g.fillRect(-w / 2, -h * 0.12, w, h * 0.24);
      g.fillStyle = '#b71c1c'; for (let i = 0; i < 8; i++) g.fillRect(-w / 2 + i * w / 8, -h / 2 - R * 0.05, w / 16, R * 0.1);
      g.fillStyle = '#c62828'; g.font = `bold ${R * 0.28}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SNACK', 0, 0);
      g.restore(); break;
    }
    case 'milktea': glass(g, x, y, R * 0.75, 'rgba(200,154,107,.95)', left, rnd, () => {
      ring(16, R * 0.45, (px, py) => ell(g, px, py, R * 0.07, R * 0.07, 0, '#2b1a12', 'rgba(255,255,255,.25)', 1));
      ell(g, x + R * 0.2, y - R * 0.15, R * 0.09, R * 0.09, 0, '#e91e63');   // ống hút
    }); break;
    case 'cocoa': glass(g, x, y, R * 0.8, 'rgba(92,56,34,.98)', left, rnd, () => {
      ring(6, R * 0.42, (px, py, i, a) => { g.save(); g.translate(px, py); g.rotate(a); g.fillStyle = '#fff6ee'; g.strokeStyle = 'rgba(120,80,60,.35)'; g.lineWidth = R * 0.02; g.beginPath(); g.roundRect(-R * 0.11, -R * 0.09, R * 0.22, R * 0.18, R * 0.05); g.fill(); g.stroke(); g.restore(); });
    }); break;
    case 'gingerbread': {
      const s = R * 0.95; g.save(); g.translate(x, y); g.rotate(-0.12); if (left < 1) { g.beginPath(); g.rect(-s * 1.2, -s * 1.2 + s * 2.4 * (1 - left), s * 2.4, s * 2.4); g.clip(); }
      const man = (grow, dy) => { g.lineCap = 'round'; g.lineWidth = s * 0.36 + grow; for (const [a, b, c, d] of [[-0.62, -0.12, 0.62, -0.12], [0, 0.2, -0.36, 0.82], [0, 0.2, 0.36, 0.82]]) { g.beginPath(); g.moveTo(a * s, b * s + dy); g.lineTo(c * s, d * s + dy); g.stroke(); } g.lineWidth = s * 0.5 + grow; g.beginPath(); g.moveTo(0, -0.1 * s + dy); g.lineTo(0, 0.28 * s + dy); g.stroke(); g.beginPath(); g.arc(0, -0.6 * s + dy, s * 0.33 + grow / 2, 0, 7); g.fill(); };
      g.strokeStyle = g.fillStyle = 'rgba(0,0,0,.22)'; man(0, s * 0.07); g.strokeStyle = g.fillStyle = '#8f5220'; man(s * 0.05, 0); g.strokeStyle = g.fillStyle = '#bf7a38'; man(-s * 0.03, -s * 0.01);
      g.fillStyle = '#fff8ef'; for (const [a, b, r] of [[-0.11, -0.65, 0.045], [0.11, -0.65, 0.045]]) { g.beginPath(); g.arc(a * s, b * s, r * s, 0, 7); g.fill(); }
      g.strokeStyle = '#fff8ef'; g.lineWidth = s * 0.045; g.beginPath(); g.arc(0, -0.58 * s, s * 0.14, 0.35, Math.PI - 0.35); g.stroke();
      for (const [a, b, c, d] of [[-0.62, -0.27, -0.62, 0.03], [0.62, -0.27, 0.62, 0.03], [-0.48, 0.72, -0.2, 0.88], [0.48, 0.72, 0.2, 0.88]]) { g.beginPath(); g.moveTo(a * s, b * s); g.lineTo(c * s, d * s); g.stroke(); }
      for (const [b, c] of [[-0.12, '#e53935'], [0.1, '#43a047'], [0.32, '#e53935']]) { g.fillStyle = c; g.beginPath(); g.arc(0, b * s, s * 0.065, 0, 7); g.fill(); }
      g.restore(); break;
    }
    case 'candycane': {
      const s = R * 0.95; g.save(); g.translate(x, y); g.rotate(0.45); g.beginPath(); g.rect(-s * 1.2, -s * 1.3, s * 2.4, s * (0.5 + 2.1 * left)); g.clip(); g.lineCap = 'round';
      const path = () => { g.beginPath(); g.moveTo(-0.28 * s, 0.95 * s); g.lineTo(-0.28 * s, -0.5 * s); g.arc(0.06 * s, -0.5 * s, 0.34 * s, Math.PI, 0); g.lineTo(0.4 * s, -0.32 * s); };
      g.strokeStyle = 'rgba(0,0,0,.22)'; g.lineWidth = s * 0.28; g.save(); g.translate(0.05 * s, 0.07 * s); path(); g.stroke(); g.restore(); g.strokeStyle = '#fffaf5'; path(); g.stroke();
      g.strokeStyle = '#d9252b'; g.lineCap = 'butt'; g.setLineDash([s * 0.15, s * 0.17]); g.lineWidth = s * 0.27; path(); g.stroke(); g.setLineDash([]); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = s * 0.05; g.translate(-0.06 * s, -0.02 * s); path(); g.stroke();
      g.restore(); break;
    }
    default: ell(g, x, y, Rp, Rp, 0, '#ccc');
  }
}

const thumbs = new Map();
/** Data-URL thumbnail for the menu. */
export function foodThumb(id, size = 96) {
  const k = id + size; if (thumbs.has(k)) return thumbs.get(k);
  const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d');
  drawFood(g, id, size / 2, size / 2, size * 0.4, 1);
  const url = c.toDataURL(); thumbs.set(k, url); return url;
}
/** Transparent square canvas of a dish (for 3D textures). */
export function foodCanvas(id, size = 256, left = 1) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  drawFood(c.getContext('2d'), id, size / 2, size / 2, size * 0.42, left); return c;
}
/** Bites needed to finish one item. */
export const BITES = { base: 6, main: 4, veg: 3, soup: 4, dessert: 2, drink: 3 };
