// Eating at the canteen table: a first-person view of the tray; the mouse drives a pair of chopsticks
// (spoon for soup, hand for drinks/fruit). Hold the left button over a dish to pick a bite, carry it up to
// the mouth and release to eat. Moving too fast may drop the bite. Drinks only need the button held down:
// the glass goes to the mouth by itself and is sipped until it is empty or the button is released.
import { FOOD } from './food.js';
import { drawFood, BITES } from './foodart.js';
import { modal, show } from './rooms.js';

const W = 900, H = 560;
const SLOTS = { base: [[190, 300, 100]], soup: [[190, 470, 68]], main: [[400, 265, 72], [565, 265, 72]], veg: [[400, 440, 66], [565, 440, 66]], dessert: [[735, 275, 62]], drink: [[735, 445, 56]] };
const MOUTH = { x: 450, y: 58, r: 70 };
const SIP = 0.8, GLASS = { x: 450, y: 104 };   // seconds per sip; where the glass rests while drinking
const st = { tray: null, left: new Map(), tip: { x: 450, y: 300 }, closed: false, hold: null, fall: [], chew: 0, eaten: 0, msg: '', msgT: 0, v: 0 };
let raf = 0;

const toolFor = (id) => { const f = FOOD[id]; if (!f) return 'chop'; if (f.cat === 'soup') return 'spoon'; return ['cup', 'box', 'fruit'].includes(f.shape) || id === 'banhmi' ? 'hand' : 'chop'; };

function layout() {
  const used = {}, out = [];
  st.tray.forEach((id, i) => {
    const f = FOOD[id]; if (!f) return; const k = used[f.cat] = (used[f.cat] || 0);
    used[f.cat]++; const [x, y, R] = SLOTS[f.cat][Math.min(k, SLOTS[f.cat].length - 1)];
    out.push({ id, i, x, y, R, cat: f.cat });
  });
  return out;
}
const totalOf = (id) => BITES[FOOD[id].cat] || 3;
const leftOf = (id) => st.left.has(id) ? st.left.get(id) : totalOf(id);

/** ctx: { tray (live array of ids), audio, onBite(id, kcal), onFinish(id), onAllDone(), onOpen, onClose } */
export function openMeal(ctx) {
  if (st.tray !== ctx.tray) { st.tray = ctx.tray; st.left = new Map(); st.eaten = 0; }
  st.ctx = ctx; st.hold = null; st.closed = false; st.fall = [];
  const el = modal('mealModal', 'BỮA ĂN', '🥢 Ăn uống', 'meal-modal');
  el.querySelector('.act-body').innerHTML = `<canvas id="mealCv" width="${W}" height="${H}"></canvas>
    <div class="inst-tools"><span class="muted small">🖱️ <b>Giữ chuột trái</b> trên món để gắp (đũa) / múc (thìa canh) / cầm (hoa quả) → đưa lên <b>miệng</b> rồi <b>thả chuột</b> để ăn. Đồ uống: chỉ cần <b>giữ chuột</b> vào cốc là tự uống, thả ra là dừng.</span><span class="grow"></span><span id="mealKcal" class="tag"></span><button class="btn" data-x2>Cất lại, ăn sau</button></div>`;
  const cv = el.querySelector('#mealCv'), g = cv.getContext('2d');
  const pos = (e) => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; };
  let lastMove = performance.now();
  cv.onpointermove = (e) => { const p = pos(e), now = performance.now(), dt = Math.max(1, now - lastMove); st.v = Math.hypot(p.x - st.tip.x, p.y - st.tip.y) / dt * 1000; lastMove = now; st.tip = p; };
  cv.onpointerdown = (e) => {
    cv.setPointerCapture(e.pointerId); st.tip = pos(e); st.closed = true;
    const it = layout().find(o => Math.hypot(o.x - st.tip.x, o.y - st.tip.y) < o.R * 0.9 && leftOf(o.id) > 0);
    if (it) { st.hold = { id: it.id, tool: toolFor(it.id) }; if (it.cat === 'drink') Object.assign(st.hold, { drink: true, x: it.x, y: it.y, sip: 0 }); ctx.audio?.click(); }
    else say('Trượt rồi – hãy giữ chuột ngay trên món ăn.');
  };
  cv.onpointerup = cv.onpointercancel = () => {
    st.closed = false; if (!st.hold) return;
    const h = st.hold; st.hold = null;
    if (h.drink) { say('Đặt cốc xuống khay.'); return; }
    if (Math.hypot(st.tip.x - MOUTH.x, st.tip.y - MOUTH.y) < MOUTH.r + 20) eat(h.id);
    else { st.fall.push({ id: h.id, x: st.tip.x, y: st.tip.y, vy: 0, t: 0 }); say(h.tool === 'hand' ? 'Đặt lại xuống khay.' : 'Ối, rơi về khay rồi!'); }
  };
  el.querySelector('[data-x2]').onclick = () => { el.classList.add('hidden'); ctx.onClose?.(); };
  cancelAnimationFrame(raf);
  let last = performance.now();
  const loop = (now) => {
    if (el.classList.contains('hidden') || !cv.isConnected) { ctx.onEnd?.(); return; }
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    // fast movement can drop a chopstick bite
    if (st.hold && st.hold.tool === 'chop' && st.v > 2600 && Math.random() < 0.08) { st.fall.push({ id: st.hold.id, x: st.tip.x, y: st.tip.y, vy: 0, t: 0 }); st.hold = null; say('Rơi mất miếng rồi! Đưa đũa chậm thôi 😅'); ctx.audio?.wrong?.(); }
    const h = st.hold;
    if (h?.drink) {
      const k = 1 - Math.exp(-dt * 9); h.x += (GLASS.x - h.x) * k; h.y += (GLASS.y - h.y) * k;
      if (Math.hypot(GLASS.x - h.x, GLASS.y - h.y) < 12 && (h.sip += dt / SIP) >= 1) { h.sip = 0; if (leftOf(h.id) <= 1) st.hold = null; eat(h.id); }
    }
    st.v *= 0.85; st.chew = Math.max(0, st.chew - dt); st.msgT = Math.max(0, st.msgT - dt);
    draw(g, now / 1000, dt);
    el.querySelector('#mealKcal').textContent = `Đã ăn: ${Math.round(st.eaten)} kcal`;
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  show(el, ctx);
}
function say(t) { st.msg = t; st.msgT = 2.2; }
function eat(id) {
  const n = leftOf(id) - 1, f = FOOD[id]; st.left.set(id, n);
  const kcal = f.kcal / totalOf(id); st.eaten += kcal; st.chew = 1.2;
  st.ctx.audio?.pop?.(); if (f.cat === 'drink' || f.cat === 'soup') st.ctx.audio?.click?.();
  say(n > 0 ? `Ngon quá! (${f.name})` : `Hết ${f.name.toLowerCase()} rồi.`);
  st.ctx.onBite?.(id, kcal);
  if (n <= 0) {
    const i = st.tray.indexOf(id); if (i >= 0) st.tray.splice(i, 1); st.left.delete(id);
    st.ctx.onFinish?.(id);
    if (!st.tray.length) { say('Ăn hết sạch! 👏'); setTimeout(() => { const el = document.getElementById('mealModal'); if (el && !el.classList.contains('hidden')) { el.classList.add('hidden'); st.ctx.onAllDone?.(Math.round(st.eaten)); } }, 900); }
  }
}

function chopsticks(g, x, y, closed, tool, holdId, level = 1) {
  const ang = -2.25, L = 420;
  if (tool === 'hand') {
    if (holdId) { g.save(); g.translate(x, y); drawFood(g, holdId, 0, 0, 38, level); g.restore(); }
    g.fillStyle = '#f1c7a0'; g.strokeStyle = '#c99a72'; g.lineWidth = 2;
    g.beginPath(); g.ellipse(x + 40, y + 40, 46, 34, -0.6, 0, 7); g.fill(); g.stroke();
    for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(x + 8 + i * 13 - (closed ? 6 : 0), y + 6 - i * 4 + (closed ? 6 : 0), 9, 20, -0.5, 0, 7); g.fill(); g.stroke(); }
    g.beginPath(); g.ellipse(x + 50, y + 4, 9, 22, 0.6, 0, 7); g.fill(); g.stroke(); return;
  }
  if (tool === 'spoon') {
    const ex = x - Math.cos(ang) * L, ey = y - Math.sin(ang) * L;
    g.strokeStyle = '#e8e8e2'; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + 22, y + 20); g.lineTo(ex, ey); g.stroke();
    g.fillStyle = '#f4f4ef'; g.strokeStyle = '#b9bcc4'; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, 30, 22, -0.7, 0, 7); g.fill(); g.stroke();
    if (holdId) { g.fillStyle = 'rgba(230,160,70,.8)'; g.beginPath(); g.ellipse(x, y, 24, 16, -0.7, 0, 7); g.fill(); g.save(); g.beginPath(); g.ellipse(x, y, 22, 15, -0.7, 0, 7); g.clip(); drawFood(g, holdId, x, y, 40, 1); g.restore(); }
    return;
  }
  const gap = closed ? 5 : 22;
  for (const s of [-1, 1]) {
    const tx = x + s * gap * 0.5, ty = y + s * gap * 0.25, bx = tx - Math.cos(ang) * L + s * (closed ? 30 : 46), by = ty - Math.sin(ang) * L;
    const gr = g.createLinearGradient(tx, ty, bx, by); gr.addColorStop(0, '#c99a5a'); gr.addColorStop(0.7, '#e2c08a'); gr.addColorStop(1, '#7a3d18');
    g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(tx + 6, ty + 10); g.lineTo(bx + 6, by + 10); g.stroke();
    g.strokeStyle = gr; g.lineWidth = 4; g.beginPath(); g.moveTo(tx, ty); g.lineTo((tx + bx) / 2, (ty + by) / 2); g.stroke(); g.lineWidth = 8; g.beginPath(); g.moveTo((tx + bx) / 2, (ty + by) / 2); g.lineTo(bx, by); g.stroke();
  }
  if (holdId) { g.save(); g.beginPath(); g.ellipse(x, y + 2, 15, 11, 0.3, 0, 7); g.clip(); drawFood(g, holdId, x, y, 34, 1); g.restore(); }
  // hand holding the chopsticks
  const hx = x - Math.cos(ang) * 230, hy = y - Math.sin(ang) * 230;
  g.fillStyle = '#f1c7a0'; g.strokeStyle = '#c99a72'; g.lineWidth = 2; g.beginPath(); g.ellipse(hx + 30, hy + 10, 50, 36, -0.9, 0, 7); g.fill(); g.stroke();
  g.beginPath(); g.ellipse(hx + 2, hy - 18, 12, 26, -0.3, 0, 7); g.fill(); g.stroke();
}

function draw(g, t, dt) {
  // table + tray
  g.fillStyle = '#7c5a3a'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 18; i++) { g.strokeStyle = `rgba(60,35,15,${0.12 + (i % 3) * 0.05})`; g.lineWidth = 2; g.beginPath(); g.moveTo(0, i * 34 + Math.sin(i) * 8); g.bezierCurveTo(300, i * 34 + 10, 600, i * 34 - 10, W, i * 34 + Math.cos(i) * 8); g.stroke(); }
  const tg = g.createLinearGradient(0, 150, 0, H); tg.addColorStop(0, '#e6eaef'); tg.addColorStop(1, '#a9b0b9');
  g.fillStyle = 'rgba(0,0,0,.3)'; roundRect(g, 64, 178, 790, 390, 26); g.fill();
  g.fillStyle = tg; roundRect(g, 50, 160, 800, 395, 26); g.fill();
  g.fillStyle = 'rgba(120,130,140,.35)';
  for (const [x, y, w, h] of [[66, 176, 250, 250], [66, 432, 250, 112], [326, 176, 320, 180], [326, 366, 320, 178], [656, 176, 180, 190], [656, 376, 180, 168]]) { roundRect(g, x, y, w, h, 16); g.fill(); }
  // mouth zone
  const drinking = st.hold?.drink, near = drinking || st.hold && Math.hypot(st.tip.x - MOUTH.x, st.tip.y - MOUTH.y) < MOUTH.r + 20;
  g.fillStyle = near ? 'rgba(255,170,120,.55)' : 'rgba(255,255,255,.14)'; g.beginPath(); g.arc(MOUTH.x, MOUTH.y - 40, MOUTH.r + 30, 0, Math.PI); g.fill();
  const open = st.hold ? (near ? 18 : 8) : st.chew > 0 ? 6 + Math.abs(Math.sin(t * 14)) * 10 : 3;
  g.fillStyle = '#b5404a'; g.beginPath(); g.ellipse(MOUTH.x, MOUTH.y, 44, open, 0, 0, 7); g.fill();
  g.strokeStyle = '#d9707a'; g.lineWidth = 6; g.beginPath(); g.ellipse(MOUTH.x, MOUTH.y, 46, open + 3, 0, 0, 7); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.85)'; g.font = 'bold 15px "Segoe UI", Arial'; g.textAlign = 'center';
  g.fillText(drinking ? 'Ực… ực… 😋' : st.chew > 0 ? 'Nhai… nhai… 😋' : st.hold ? 'Đưa lên đây rồi thả chuột' : 'MIỆNG', MOUTH.x, MOUTH.y + 50);
  // dishes
  const items = layout();
  for (const o of items) {
    const l = leftOf(o.id) / totalOf(o.id);
    if (!(drinking && st.hold.id === o.id)) drawFood(g, o.id, o.x, o.y, o.R, l);   // the glass is in the hand
    const hov = !st.hold && Math.hypot(o.x - st.tip.x, o.y - st.tip.y) < o.R * 0.9;
    if (hov) { g.strokeStyle = 'rgba(255,220,120,.9)'; g.lineWidth = 3; g.setLineDash([6, 6]); g.beginPath(); g.arc(o.x, o.y, o.R + 6, 0, 7); g.stroke(); g.setLineDash([]); }
    g.fillStyle = 'rgba(20,25,35,.75)'; const label = `${FOOD[o.id].name} ${'●'.repeat(leftOf(o.id))}${'○'.repeat(totalOf(o.id) - leftOf(o.id))}`;
    g.font = '13px "Segoe UI", Arial'; const w = g.measureText(label).width + 14; roundRect(g, o.x - w / 2, o.y + o.R * 0.82, w, 20, 10); g.fill(); g.fillStyle = '#fff'; g.fillText(label, o.x, o.y + o.R * 0.82 + 15);
  }
  if (!items.length) { g.fillStyle = '#334'; g.font = 'bold 26px "Segoe UI", Arial'; g.fillText('Khay đã sạch! Mang khay đi trả nhé.', 450, 360); }
  // falling bites
  st.fall = st.fall.filter(f => { f.vy += 1400 * dt; f.y += f.vy * dt; f.t += dt; g.save(); g.beginPath(); g.ellipse(f.x, f.y, 13, 10, 0, 0, 7); g.clip(); drawFood(g, f.id, f.x, f.y, 30, 1); g.restore(); return f.t < 0.35; });
  // tool
  const hoverId = items.find(o => Math.hypot(o.x - st.tip.x, o.y - st.tip.y) < o.R * 0.9)?.id;
  const tool = st.hold ? st.hold.tool : toolFor(hoverId);
  if (drinking) { const h = st.hold; chopsticks(g, h.x, h.y, true, 'hand', h.id, Math.max(0.05, (leftOf(h.id) - h.sip) / totalOf(h.id))); }
  else chopsticks(g, st.tip.x, st.tip.y, st.closed, tool, st.hold?.id);
  if (st.msgT > 0) { g.globalAlpha = Math.min(1, st.msgT * 2); g.fillStyle = 'rgba(15,20,30,.8)'; g.font = 'bold 16px "Segoe UI", Arial'; const w = g.measureText(st.msg).width + 30; roundRect(g, W - w - 20, 18, w, 34, 17); g.fill(); g.fillStyle = '#ffe3a3'; g.textAlign = 'center'; g.fillText(st.msg, W - w / 2 - 20, 41); g.globalAlpha = 1; }
}
function roundRect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
