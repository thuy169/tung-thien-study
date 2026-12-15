// Virtual practicals at the lab benches. Every tool on the bench is usable:
//  Hóa: test tubes + reagent bottles (mix → colour change / precipitate / gas), spirit lamp + tripod (heating),
//       burette on a retort stand (acid–base titration with phenolphthalein).
//  Lý : power supply + meters + rheostat (circuit), pendulum + stopwatch (measure g), optical bench (lens images).
//  Sinh: microscope with prepared slides, objective lenses and focus knob.
import { modal, show, openCircuit } from './rooms.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let raf = 0;
const stopAnim = () => { cancelAnimationFrame(raf); raf = 0; };
function tabs(el, list, cur, onPick) {
  const body = el.querySelector('.act-body');
  body.innerHTML = `<div class="lab-tabs">${list.map(([id, name]) => `<button class="chip ${id === cur ? 'on' : ''}" data-tab="${id}">${name}</button>`).join('')}</div><div class="lab-pane"></div>`;
  body.querySelector('.lab-tabs').onclick = (e) => { const b = e.target.closest('[data-tab]'); if (b) onPick(b.dataset.tab); };
  return body.querySelector('.lab-pane');
}
const hidden = (el) => el.classList.contains('hidden');

// ================================================================ CHEMISTRY
const REAGENTS = {
  HCl: { name: 'Axit clohiđric', f: 'HCl', col: [225, 240, 255, 0.35] },
  H2SO4: { name: 'Axit sunfuric loãng', f: 'H₂SO₄', col: [225, 240, 255, 0.35] },
  NaOH: { name: 'Natri hiđroxit', f: 'NaOH', col: [230, 240, 250, 0.35] },
  CuSO4: { name: 'Đồng(II) sunfat', f: 'CuSO₄', col: [40, 120, 235, 0.75] },
  FeCl3: { name: 'Sắt(III) clorua', f: 'FeCl₃', col: [230, 170, 40, 0.75] },
  AgNO3: { name: 'Bạc nitrat', f: 'AgNO₃', col: [235, 240, 245, 0.35] },
  NaCl: { name: 'Natri clorua', f: 'NaCl', col: [235, 240, 245, 0.3] },
  BaCl2: { name: 'Bari clorua', f: 'BaCl₂', col: [235, 240, 245, 0.3] },
  Na2CO3: { name: 'Natri cacbonat', f: 'Na₂CO₃', col: [235, 240, 245, 0.3] },
  Zn: { name: 'Kẽm viên', f: 'Zn', solid: '#9aa4b2' },
  Fe: { name: 'Đinh sắt', f: 'Fe', solid: '#5b5f66' },
  PP: { name: 'Phenolphtalein', f: 'phenolphtalein', col: [240, 240, 240, 0.2], ind: true },
  QT: { name: 'Quỳ tím', f: 'quỳ tím', col: [150, 90, 200, 0.5], ind: true },
};
// rules: when all `need` are present → effect
const RULES = [
  { need: ['CuSO4', 'NaOH'], eq: 'CuSO₄ + 2NaOH → Cu(OH)₂↓ + Na₂SO₄', obs: 'Xuất hiện kết tủa xanh lam Cu(OH)₂.', ppt: [60, 140, 240] },
  { need: ['FeCl3', 'NaOH'], eq: 'FeCl₃ + 3NaOH → Fe(OH)₃↓ + 3NaCl', obs: 'Xuất hiện kết tủa nâu đỏ Fe(OH)₃.', ppt: [150, 60, 25] },
  { need: ['AgNO3', 'NaCl'], eq: 'AgNO₃ + NaCl → AgCl↓ + NaNO₃', obs: 'Xuất hiện kết tủa trắng AgCl (hóa đen dần ngoài ánh sáng).', ppt: [245, 245, 245] },
  { need: ['AgNO3', 'HCl'], eq: 'AgNO₃ + HCl → AgCl↓ + HNO₃', obs: 'Xuất hiện kết tủa trắng AgCl.', ppt: [245, 245, 245] },
  { need: ['BaCl2', 'H2SO4'], eq: 'BaCl₂ + H₂SO₄ → BaSO₄↓ + 2HCl', obs: 'Xuất hiện kết tủa trắng BaSO₄, không tan trong axit.', ppt: [250, 250, 250] },
  { need: ['BaCl2', 'Na2CO3'], eq: 'BaCl₂ + Na₂CO₃ → BaCO₃↓ + 2NaCl', obs: 'Xuất hiện kết tủa trắng BaCO₃.', ppt: [245, 245, 240] },
  { need: ['Na2CO3', 'HCl'], eq: 'Na₂CO₃ + 2HCl → 2NaCl + H₂O + CO₂↑', obs: 'Sủi bọt khí không màu (CO₂) mạnh.', gas: 1 },
  { need: ['Na2CO3', 'H2SO4'], eq: 'Na₂CO₃ + H₂SO₄ → Na₂SO₄ + H₂O + CO₂↑', obs: 'Sủi bọt khí CO₂.', gas: 1 },
  { need: ['Zn', 'HCl'], eq: 'Zn + 2HCl → ZnCl₂ + H₂↑', obs: 'Viên kẽm tan dần, sủi bọt khí H₂ (đưa que đóm: cháy với tiếng nổ nhỏ).', gas: 0.6 },
  { need: ['Zn', 'H2SO4'], eq: 'Zn + H₂SO₄ → ZnSO₄ + H₂↑', obs: 'Kẽm tan, sủi bọt khí H₂.', gas: 0.6 },
  { need: ['Fe', 'CuSO4'], eq: 'Fe + CuSO₄ → FeSO₄ + Cu', obs: 'Đinh sắt phủ lớp đồng màu đỏ, dung dịch nhạt màu xanh dần.', fade: [150, 200, 170], coat: '#b5502a' },
  { need: ['Fe', 'HCl'], eq: 'Fe + 2HCl → FeCl₂ + H₂↑', obs: 'Đinh sắt sủi bọt khí H₂, dung dịch có màu lục nhạt.', gas: 0.4, fade: [190, 230, 190] },
  { need: ['HCl', 'NaOH'], eq: 'HCl + NaOH → NaCl + H₂O', obs: 'Phản ứng trung hòa: không thấy hiện tượng, ống nghiệm hơi ấm lên.', warm: 1 },
  { need: ['H2SO4', 'NaOH'], eq: 'H₂SO₄ + 2NaOH → Na₂SO₄ + 2H₂O', obs: 'Phản ứng trung hòa, tỏa nhiệt nhẹ.', warm: 1 },
];
const ACID = ['HCl', 'H2SO4'], BASE = ['NaOH', 'Na2CO3'];
const chem = { tab: 'mix', tube: [], parts: [], bubbles: [], heat: { sample: 'water', T: 25, on: false }, tit: null };

export function openChemLab(ctx) {
  const el = modal('chemModal', 'PHÒNG HÓA HỌC · THỰC HÀNH', '⚗️ Bàn thí nghiệm Hóa học', 'lab-modal');
  chem.ctx = ctx; renderChem(el); show(el, ctx);
}
function renderChem(el) {
  stopAnim();
  const pane = tabs(el, [['mix', '🧪 Ống nghiệm – pha trộn'], ['heat', '🔥 Đèn cồn – đun nóng'], ['tit', '💧 Buret – chuẩn độ']], chem.tab, (t) => { chem.tab = t; renderChem(el); });
  if (chem.tab === 'mix') mixPane(el, pane);
  if (chem.tab === 'heat') heatPane(el, pane);
  if (chem.tab === 'tit') titPane(el, pane);
}

function mixState() {
  const has = (k) => chem.tube.includes(k);
  const rule = RULES.find(r => r.need.every(has));
  const acid = chem.tube.some(k => ACID.includes(k)) && !chem.tube.some(k => BASE.includes(k)) || (ACID.some(has) && BASE.some(has) && chem.tube.filter(k => ACID.includes(k)).length > chem.tube.filter(k => BASE.includes(k)).length);
  const base = chem.tube.some(k => BASE.includes(k)) && !chem.tube.some(k => ACID.includes(k));
  let col = [235, 242, 250, 0.25];
  const liquids = chem.tube.filter(k => REAGENTS[k].col && !REAGENTS[k].ind);
  if (liquids.length) { col = [0, 0, 0, 0]; for (const k of liquids) REAGENTS[k].col.forEach((v, i) => col[i] += v / liquids.length); }
  let ind = '';
  if (has('PP')) { if (base) { col = [255, 70, 160, 0.8]; ind = 'Phenolphtalein chuyển hồng (môi trường bazơ).'; } else ind = 'Phenolphtalein không đổi màu (môi trường không phải bazơ).'; }
  if (has('QT')) { if (acid) { col = [235, 60, 60, 0.75]; ind = 'Quỳ tím hóa đỏ (axit).'; } else if (base) { col = [60, 90, 230, 0.75]; ind = 'Quỳ tím hóa xanh (bazơ).'; } else { col = [150, 90, 200, 0.5]; ind = 'Quỳ tím không đổi màu (trung tính).'; } }
  if (rule?.fade) col = [...rule.fade, 0.6];
  return { rule, col, ind };
}
function mixPane(el, pane) {
  const st = mixState();
  pane.innerHTML = `<div class="lab-grid">
    <div><canvas id="mixCv" width="300" height="340"></canvas></div>
    <div><div class="food-sub">Kệ hóa chất – bấm để nhỏ vào ống nghiệm (tối đa 3 chất)</div>
      <div class="reag">${Object.entries(REAGENTS).map(([k, r]) => `<button class="reag-b ${chem.tube.includes(k) ? 'on' : ''}" data-r="${k}"><i style="background:${r.solid || `rgba(${r.col.slice(0, 3).join(',')},${Math.max(0.5, r.col[3])})`}"></i><b>${r.f}</b><small>${esc(r.name)}</small></button>`).join('')}</div>
      <div class="row gap" style="margin-top:8px"><button class="btn" data-empty>🚿 Đổ bỏ – rửa ống nghiệm</button><button class="btn" data-shake>🫨 Lắc đều</button></div>
      <div class="lab-obs">${chem.tube.length ? `<b>Trong ống:</b> ${chem.tube.map(k => REAGENTS[k].f).join(' + ')}<br>` : 'Ống nghiệm sạch, chưa có hóa chất.'}
      ${st.rule ? `<div class="eq">${st.rule.eq}</div><div>👁 ${st.rule.obs}</div>` : chem.tube.length > 1 && !st.ind ? '<div>Không có phản ứng quan sát được.</div>' : ''}${st.ind ? `<div>🎨 ${st.ind}</div>` : ''}</div>
      <div class="muted small">An toàn: dùng ống nhỏ giọt, không đổ trực tiếp lượng lớn; axit đặc luôn rót vào nước.</div></div></div>`;
  pane.onclick = (e) => {
    const b = e.target.closest('button'); if (!b) return; chem.ctx.audio?.click();
    if (b.dataset.r) {
      const k = b.dataset.r;
      if (chem.tube.includes(k) || chem.tube.length >= 3) return;
      chem.tube.push(k); chem.pour = 1;
      const r = mixState().rule;
      if (r?.ppt) for (let i = 0; i < 90; i++) chem.parts.push({ x: 120 + Math.random() * 60, y: 170 + Math.random() * 100, v: 8 + Math.random() * 20 });
      if (r?.need.includes(k) || r) chem.ctx.audio?.pop();
      mixPane(el, pane);
    }
    if (b.dataset.empty !== undefined) { chem.tube = []; chem.parts = []; chem.bubbles = []; mixPane(el, pane); }
    if (b.dataset.shake !== undefined) { chem.shake = 1; for (const p of chem.parts) p.y -= 60 * Math.random(); }
  };
  const cv = pane.querySelector('#mixCv'), g = cv.getContext('2d'); let last = performance.now();
  const loop = (now) => {
    if (hidden(el) || chem.tab !== 'mix' || !cv.isConnected) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const s = mixState(), level = 290 - Math.min(3, chem.tube.filter(k => !REAGENTS[k].solid).length) * 45;
    const shake = (chem.shake = Math.max(0, (chem.shake || 0) - dt * 2)) * Math.sin(now / 30) * 6;
    g.clearRect(0, 0, 300, 340); g.save(); g.translate(shake, 0);
    // tube
    g.strokeStyle = 'rgba(220,235,255,.9)'; g.lineWidth = 3; g.beginPath(); g.moveTo(110, 30); g.lineTo(110, 290); g.arc(150, 290, 40, Math.PI, 0, true); g.lineTo(190, 30); g.stroke();
    if (chem.tube.length) {
      g.fillStyle = `rgba(${s.col.slice(0, 3).map(Math.round).join(',')},${s.col[3]})`;
      g.beginPath(); g.moveTo(112, level); g.lineTo(112, 290); g.arc(150, 290, 38, Math.PI, 0, true); g.lineTo(188, level); g.fill();
      if (s.rule?.warm) { g.fillStyle = 'rgba(255,120,60,.15)'; g.fillRect(100, level - 20, 100, 340 - level); }
    }
    // solids
    chem.tube.filter(k => REAGENTS[k].solid).forEach((k, i) => {
      g.fillStyle = s.rule?.coat && k === 'Fe' ? s.rule.coat : REAGENTS[k].solid;
      if (k === 'Fe') { g.fillRect(146, 120, 8, 190); g.fillRect(138, 116, 24, 6); } else { g.beginPath(); g.arc(140 + i * 18, 312, 12, 0, 7); g.fill(); }
    });
    // precipitate particles settle
    if (s.rule?.ppt) { g.fillStyle = `rgb(${s.rule.ppt.join(',')})`; for (const p of chem.parts) { p.y = Math.min(318 - Math.random() * 6, p.y + p.v * dt); if (p.y > level) { g.beginPath(); g.arc(p.x + (Math.random() - 0.5), p.y, 2.6, 0, 7); g.fill(); } } }
    // gas bubbles
    if (s.rule?.gas) { if (Math.random() < s.rule.gas) chem.bubbles.push({ x: 125 + Math.random() * 50, y: 315, r: 2 + Math.random() * 4 }); }
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 1.2;
    chem.bubbles = chem.bubbles.filter(b => (b.y -= 70 * dt) > level - 4);
    for (const b of chem.bubbles) { g.beginPath(); g.arc(b.x + Math.sin(b.y / 9) * 2, b.y, b.r, 0, 7); g.stroke(); }
    // dropper
    if (chem.pour > 0) { chem.pour -= dt * 1.5; g.fillStyle = '#ddd'; g.fillRect(143, 0, 14, 40 * chem.pour + 10); g.fillStyle = 'rgba(180,210,255,.9)'; g.beginPath(); g.arc(150, 60 + (1 - chem.pour) * (level - 60), 4, 0, 7); g.fill(); }
    g.restore(); raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
}

const SAMPLES = {
  water: { name: 'Nước cất (cốc thủy tinh)', at: 100, done: 'Nước sôi ở 100 °C, hơi nước bốc lên.' },
  cuso4: { name: 'Tinh thể CuSO₄·5H₂O (xanh)', at: 150, done: 'Tinh thể xanh chuyển trắng: CuSO₄·5H₂O → CuSO₄ + 5H₂O (mất nước kết tinh).' },
  kmno4: { name: 'Thuốc tím KMnO₄ rắn', at: 220, done: '2KMnO₄ → K₂MnO₄ + MnO₂ + O₂↑ — que đóm còn tàn đỏ bùng cháy.' },
  sugar: { name: 'Đường saccarozơ', at: 190, done: 'Đường nóng chảy, chuyển vàng rồi đen (hóa than) — có mùi caramen.' },
};
function heatPane(el, pane) {
  const H = chem.heat;
  pane.innerHTML = `<div class="lab-grid"><div><canvas id="heatCv" width="300" height="340"></canvas></div><div>
    <div class="food-sub">Mẫu đặt trên kiềng ba chân + lưới tản nhiệt</div>
    <div class="rb-cmds">${Object.entries(SAMPLES).map(([k, s]) => `<button class="chip ${H.sample === k ? 'on' : ''}" data-s="${k}">${esc(s.name)}</button>`).join('')}</div>
    <div class="row gap" style="margin-top:10px"><button class="btn primary" data-lamp>${H.on ? '🧯 Đậy nắp – tắt đèn cồn' : '🔥 Châm đèn cồn'}</button><button class="btn" data-reset>↺ Thay mẫu mới</button></div>
    <div class="lab-obs" id="heatObs"></div>
    <div class="muted small">Tắt đèn cồn bằng nắp, không thổi. Nhiệt kế đo nhiệt độ mẫu.</div></div></div>`;
  pane.onclick = (e) => {
    const b = e.target.closest('button'); if (!b) return; chem.ctx.audio?.click();
    if (b.dataset.s) { H.sample = b.dataset.s; H.T = 25; H.on = false; heatPane(el, pane); }
    if (b.dataset.lamp !== undefined) { H.on = !H.on; heatPane(el, pane); }
    if (b.dataset.reset !== undefined) { H.T = 25; heatPane(el, pane); }
  };
  const cv = pane.querySelector('#heatCv'), g = cv.getContext('2d'), obs = pane.querySelector('#heatObs'); let last = performance.now();
  const loop = (now) => {
    if (hidden(el) || chem.tab !== 'heat' || !cv.isConnected) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const S = SAMPLES[H.sample];
    H.T = H.on ? Math.min(H.sample === 'water' ? 100 : 260, H.T + dt * 14) : Math.max(25, H.T - dt * 4);
    const k = Math.min(1, Math.max(0, (H.T - S.at + 15) / 30));
    g.clearRect(0, 0, 300, 340);
    // lamp + flame
    g.fillStyle = 'rgba(210,230,255,.5)'; g.beginPath(); g.ellipse(150, 300, 40, 30, 0, 0, 7); g.fill(); g.fillStyle = '#333'; g.fillRect(146, 262, 8, 12);
    if (H.on) { const fl = 1 + Math.sin(now / 60) * 0.08; g.fillStyle = 'rgba(255,170,40,.85)'; g.beginPath(); g.ellipse(150, 240, 10 * fl, 24 * fl, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(90,140,255,.8)'; g.beginPath(); g.ellipse(150, 252, 5, 10, 0, 0, 7); g.fill(); }
    // tripod + gauze
    g.strokeStyle = '#777'; g.lineWidth = 4; g.beginPath(); g.moveTo(90, 330); g.lineTo(110, 200); g.moveTo(210, 330); g.lineTo(190, 200); g.stroke(); g.fillStyle = '#999'; g.fillRect(80, 196, 140, 6);
    // vessel + content
    g.strokeStyle = 'rgba(220,235,255,.9)'; g.lineWidth = 3; g.strokeRect(105, 110, 90, 86);
    if (H.sample === 'water') { g.fillStyle = 'rgba(160,200,255,.45)'; g.fillRect(107, 140, 86, 54); if (H.T > 85) { g.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 8; i++) { g.beginPath(); g.arc(115 + Math.random() * 70, 150 + Math.random() * 40, 2 + Math.random() * 3, 0, 7); g.fill(); } } if (H.T >= 99) { g.fillStyle = 'rgba(255,255,255,.25)'; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(130 + Math.random() * 40, 100 - Math.random() * 60, 10 + Math.random() * 10, 0, 7); g.fill(); } } }
    else {
      const from = { cuso4: [40, 110, 230], kmno4: [90, 20, 110], sugar: [250, 250, 250] }[H.sample], to = { cuso4: [240, 240, 235], kmno4: [40, 35, 30], sugar: [40, 20, 10] }[H.sample];
      const c = from.map((v, i) => Math.round(v + (to[i] - v) * k));
      g.fillStyle = `rgb(${c.join(',')})`; g.beginPath(); g.moveTo(110, 194); g.quadraticCurveTo(150, 150, 190, 194); g.fill();
      if (H.sample === 'kmno4' && k > 0.5) { g.strokeStyle = '#a0522d'; g.lineWidth = 3; g.beginPath(); g.moveTo(230, 40); g.lineTo(170, 105); g.stroke(); g.fillStyle = 'rgba(255,170,40,.9)'; g.beginPath(); g.arc(170, 105, 6 + Math.sin(now / 50) * 2, 0, 7); g.fill(); }
    }
    // thermometer
    g.fillStyle = '#eee'; g.fillRect(250, 60, 12, 220); g.fillStyle = '#e53935'; const th = Math.min(210, (H.T / 260) * 210); g.fillRect(253, 275 - th, 6, th); g.beginPath(); g.arc(256, 282, 9, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.font = 'bold 16px Arial'; g.fillText(Math.round(H.T) + ' °C', 232, 50);
    obs.innerHTML = `Nhiệt độ: <b>${Math.round(H.T)} °C</b><br>${k >= 1 ? '👁 ' + S.done : H.on ? 'Đang đun… quan sát mẫu.' : 'Châm đèn cồn để bắt đầu đun.'}`;
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
}

function titPane(el, pane) {
  if (!chem.tit) chem.tit = { C: +(0.08 + Math.random() * 0.07).toFixed(3), V: 0, open: false, answer: '' };
  const T = chem.tit, Veq = T.C * 10 / 0.1;
  pane.innerHTML = `<div class="lab-grid"><div><canvas id="titCv" width="300" height="360"></canvas></div><div>
    <div class="lab-obs">Bình tam giác: <b>10,00 mL HCl</b> (chưa biết nồng độ) + 2 giọt phenolphtalein.<br>Buret: <b>NaOH 0,100 M</b>.<br>Nhỏ từ từ đến khi dung dịch <b>chuyển hồng nhạt bền 30 giây</b> thì dừng.</div>
    <div class="row gap wrap"><button class="btn" data-add="1">+1 mL</button><button class="btn" data-add="0.1">+0,1 mL</button><button class="btn" data-add="0.05">1 giọt</button><button class="btn primary" data-open>${T.open ? '⏸ Khóa buret' : '▶ Mở khóa (chảy liên tục)'}</button></div>
    <div class="lab-obs" id="titObs"></div>
    <label class="field small">Nồng độ HCl em tính được (M)<input id="titAns" placeholder="vd: 0,105" value="${esc(T.answer)}"></label>
    <div class="row gap"><button class="btn" data-check>Kiểm tra kết quả</button><button class="btn" data-new>↺ Làm lại với mẫu mới</button></div>
    <div id="titRes" class="lab-obs"></div><div class="muted small">C(HCl) = C(NaOH) · V(NaOH) / V(HCl)</div></div></div>`;
  const obs = pane.querySelector('#titObs');
  pane.onclick = (e) => {
    const b = e.target.closest('button'); if (!b) return; chem.ctx.audio?.click();
    if (b.dataset.add) T.V = Math.min(50, +(T.V + +b.dataset.add).toFixed(2));
    if (b.dataset.open !== undefined) { T.open = !T.open; b.textContent = T.open ? '⏸ Khóa buret' : '▶ Mở khóa (chảy liên tục)'; }
    if (b.dataset.new !== undefined) { chem.tit = null; titPane(el, pane); return; }
    if (b.dataset.check !== undefined) {
      const v = parseFloat(String(pane.querySelector('#titAns').value).replace(',', '.')); T.answer = pane.querySelector('#titAns').value;
      const ok = Math.abs(v - T.C) / T.C < 0.04;
      pane.querySelector('#titRes').innerHTML = ok ? `<span class="ok">✔ Chính xác! C(HCl) = ${T.C.toFixed(3)} M.</span>` : `<span class="no">✘ Chưa đúng. ${T.V < Veq - 0.15 ? 'Em chưa nhỏ đủ tới điểm tương đương.' : T.V > Veq + 0.3 ? 'Em đã nhỏ quá điểm tương đương (màu hồng đậm).' : 'Kiểm tra lại phép tính.'}</span>`;
      chem.ctx.audio?.[ok ? 'correct' : 'wrong']?.();
    }
  };
  const cv = pane.querySelector('#titCv'), g = cv.getContext('2d'); let last = performance.now(), drip = 0;
  const loop = (now) => {
    if (hidden(el) || chem.tab !== 'tit' || !cv.isConnected) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (T.open) { T.V = Math.min(50, T.V + dt * 0.6); drip += dt * 6; }
    const over = T.V - Veq, pink = over < -0.06 ? 0 : Math.min(1, 0.25 + over * 0.5);
    g.clearRect(0, 0, 300, 360);
    // stand + burette
    g.fillStyle = '#555'; g.fillRect(60, 340, 140, 10); g.fillRect(70, 10, 8, 330); g.fillRect(70, 60, 80, 6);
    g.strokeStyle = 'rgba(220,235,255,.9)'; g.lineWidth = 2; g.strokeRect(142, 20, 16, 210);
    const lvl = 30 + (T.V / 50) * 190; g.fillStyle = 'rgba(200,225,255,.6)'; g.fillRect(143, lvl, 14, 230 - lvl);
    g.fillStyle = '#ccc'; for (let i = 0; i <= 10; i++) g.fillRect(158, 30 + i * 19, i % 5 ? 4 : 8, 1);
    g.fillStyle = '#333'; g.fillRect(140, 232, 20, 8); g.fillRect(148, 240, 4, 18);
    if (T.open && Math.sin(drip * 3) > 0.6) { g.fillStyle = 'rgba(200,225,255,.9)'; g.beginPath(); g.arc(150, 262 + (drip * 40) % 30, 3, 0, 7); g.fill(); }
    // flask
    g.strokeStyle = 'rgba(220,235,255,.9)'; g.lineWidth = 3; g.beginPath(); g.moveTo(140, 270); g.lineTo(140, 290); g.lineTo(105, 338); g.lineTo(195, 338); g.lineTo(160, 290); g.lineTo(160, 270); g.stroke();
    g.fillStyle = `rgba(${235 + 20 * pink},${240 - 150 * pink},${245 - 60 * pink},${0.3 + 0.5 * pink})`; g.beginPath(); g.moveTo(125, 312); g.lineTo(106, 337); g.lineTo(194, 337); g.lineTo(175, 312); g.fill();
    obs.innerHTML = `Đã nhỏ: <b>${T.V.toFixed(2)} mL</b> NaOH · màu: <b>${pink === 0 ? 'không màu' : pink < 0.45 ? 'hồng nhạt' : 'hồng đậm'}</b>${pink > 0 && pink < 0.45 ? ' ← điểm cuối chuẩn độ!' : ''}`;
    if (T.open && pink >= 0.25 && over > 0.5) { T.open = false; }
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
}

// ================================================================ PHYSICS
const phys = { tab: 'circ', L: 0.8, run: false, t0: 0, sw: { on: false, t: 0, start: 0 }, f: 10, d: 25 };
export function openPhysLab(ctx) {
  const el = modal('physModal', 'PHÒNG VẬT LÝ · THỰC HÀNH', '🔭 Bàn thí nghiệm Vật lý', 'lab-modal');
  phys.ctx = ctx; renderPhys(el); show(el, ctx);
}
function renderPhys(el) {
  stopAnim();
  const pane = tabs(el, [['circ', '🔌 Nguồn – đồng hồ đo – biến trở'], ['pend', '🕰️ Con lắc đơn – đồng hồ bấm giây'], ['lens', '🔍 Băng quang học – thấu kính']], phys.tab, (t) => { phys.tab = t; renderPhys(el); });
  if (phys.tab === 'circ') { pane.innerHTML = '<p>Bàn lắp mạch: nguồn điện một chiều, khóa K, biến trở, bóng đèn, ampe kế và vôn kế.</p><button class="btn primary" data-c>Mở bàn lắp mạch</button>'; pane.onclick = (e) => { if (e.target.closest('[data-c]')) { el.classList.add('hidden'); openCircuit(phys.ctx); } }; }
  if (phys.tab === 'pend') pendPane(el, pane);
  if (phys.tab === 'lens') lensPane(el, pane);
}
function pendPane(el, pane) {
  const P = phys;
  pane.innerHTML = `<div class="lab-grid"><div><canvas id="pdCv" width="300" height="360"></canvas></div><div>
    <label class="field small">Chiều dài dây ℓ = <b id="pdL">${P.L.toFixed(2)}</b> m<input type="range" id="pdLr" min="0.2" max="1.5" step="0.05" value="${P.L}"></label>
    <div class="row gap"><button class="btn primary" data-go>${P.run ? '✋ Giữ con lắc lại' : '↗ Kéo lệch 8° rồi thả'}</button></div>
    <div class="sw"><div class="sw-t" id="swT">0,00 s</div><div class="row gap"><button class="btn" data-sw>${P.sw.on ? '⏹ Dừng' : '⏱ Bấm giờ'}</button><button class="btn" data-swr>↺ Đặt lại</button></div></div>
    <div class="lab-obs" id="pdObs">Mẹo: bấm giờ khi quả nặng qua vị trí thấp nhất, đếm 10 dao động rồi dừng.</div>
    <div class="muted small">T = 2π√(ℓ/g)  ⇒  g = 4π²ℓ / T²</div></div></div>`;
  pane.querySelector('#pdLr').oninput = (e) => { P.L = +e.target.value; pane.querySelector('#pdL').textContent = P.L.toFixed(2); };
  pane.onclick = (e) => {
    const b = e.target.closest('button'); if (!b) return; phys.ctx.audio?.click();
    if (b.dataset.go !== undefined) { P.run = !P.run; P.t0 = performance.now(); b.textContent = P.run ? '✋ Giữ con lắc lại' : '↗ Kéo lệch 8° rồi thả'; }
    if (b.dataset.sw !== undefined) {
      if (!P.sw.on) { P.sw.on = true; P.sw.start = performance.now() - P.sw.t * 1000; } else { P.sw.on = false; const n = 10, T = P.sw.t / n, g = 4 * Math.PI * Math.PI * P.L / (T * T); pane.querySelector('#pdObs').innerHTML = `Thời gian đo: <b>${P.sw.t.toFixed(2)} s</b>. Nếu là 10 dao động ⇒ T = ${T.toFixed(3)} s ⇒ <b>g ≈ ${g.toFixed(2)} m/s²</b> (giá trị chuẩn 9,81).`; }
      b.textContent = P.sw.on ? '⏹ Dừng' : '⏱ Bấm giờ';
    }
    if (b.dataset.swr !== undefined) { P.sw = { on: false, t: 0, start: 0 }; pane.querySelector('#swT').textContent = '0,00 s'; }
  };
  const cv = pane.querySelector('#pdCv'), g = cv.getContext('2d');
  const loop = (now) => {
    if (hidden(el) || phys.tab !== 'pend' || !cv.isConnected) return;
    const w = Math.sqrt(9.81 / P.L), th = P.run ? 0.14 * Math.cos(w * (now - P.t0) / 1000) : 0.14;
    if (P.sw.on) { P.sw.t = (now - P.sw.start) / 1000; pane.querySelector('#swT').textContent = P.sw.t.toFixed(2).replace('.', ',') + ' s'; }
    g.clearRect(0, 0, 300, 360);
    g.fillStyle = '#666'; g.fillRect(40, 20, 220, 8); g.fillRect(40, 20, 8, 330); g.fillRect(30, 345, 120, 8);
    const len = 40 + P.L * 190, x = 150 + Math.sin(th) * len, y = 28 + Math.cos(th) * len;
    g.strokeStyle = '#eee'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(150, 28); g.lineTo(x, y); g.stroke();
    g.fillStyle = '#c0c6cf'; g.beginPath(); g.arc(x, y, 12, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,.2)'; g.setLineDash([4, 4]); g.beginPath(); g.moveTo(150, 28); g.lineTo(150, 28 + len + 20); g.stroke(); g.setLineDash([]);
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
}
function lensPane(el, pane) {
  const P = phys;
  pane.innerHTML = `<div><canvas id="lsCv" width="760" height="300"></canvas></div>
    <div class="row gap wrap" style="margin-top:8px"><label class="field small" style="flex:1">Khoảng cách vật d = <b id="lsD">${P.d}</b> cm<input type="range" id="lsDr" min="3" max="60" step="1" value="${P.d}"></label>
    <div>Tiêu cự: ${[5, 10, 15].map(f => `<button class="chip ${P.f === f ? 'on' : ''}" data-f="${f}">f = ${f} cm</button>`).join(' ')}</div></div>
    <div class="lab-obs" id="lsObs"></div><div class="muted small">Thấu kính hội tụ: 1/f = 1/d + 1/d' · độ phóng đại k = −d'/d</div>`;
  const draw = () => {
    const d = P.d, f = P.f, cv = pane.querySelector('#lsCv'), g = cv.getContext('2d'), S = 6, cx = 400, ay = 170, h = 40;
    g.clearRect(0, 0, 760, 300); g.strokeStyle = '#7a8699'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, ay); g.lineTo(760, ay); g.stroke();
    g.strokeStyle = '#7fb3ff'; g.lineWidth = 3; g.beginPath(); g.moveTo(cx, 40); g.lineTo(cx, 300); g.stroke();
    g.fillStyle = '#fff'; for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * f * S, ay, 3, 0, 7); g.fill(); g.fillText(s < 0 ? 'F' : "F'", cx + s * f * S - 4, ay + 16); }
    const ox = cx - d * S; g.strokeStyle = '#ffb347'; g.lineWidth = 3; g.beginPath(); g.moveTo(ox, ay); g.lineTo(ox, ay - h); g.stroke(); g.fillStyle = '#ffb347'; g.beginPath(); g.moveTo(ox - 6, ay - h + 8); g.lineTo(ox, ay - h); g.lineTo(ox + 6, ay - h + 8); g.fill(); g.fillText('AB (vật)', ox - 20, ay + 18);
    let txt;
    if (Math.abs(d - f) < 0.01) txt = 'Vật đặt tại tiêu điểm: chùm tia ló song song — <b>không tạo ảnh</b> (ảnh ở vô cực).';
    const dp = d * f / (d - f), k = -dp / d, ix = cx + dp * S, ih = h * k;
    g.strokeStyle = 'rgba(255,230,120,.8)'; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(ox, ay - h); g.lineTo(cx, ay - h); g.lineTo(cx + 800, ay - h + (h / (f * S)) * 800); g.stroke();
    g.beginPath(); g.moveTo(ox, ay - h); g.lineTo(cx + (cx - ox) * 3, ay + h * 3); g.stroke();
    if (!txt) {
      if (dp > 0) { g.strokeStyle = '#2ed3a0'; g.lineWidth = 3; g.beginPath(); g.moveTo(ix, ay); g.lineTo(ix, ay - ih); g.stroke(); g.fillStyle = '#2ed3a0'; g.fillText("A'B' (ảnh thật)", ix - 30, ay + 18); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(ix - 2, 50, 4, 240); }
      else { g.setLineDash([5, 5]); g.strokeStyle = '#c77dff'; g.lineWidth = 2; g.beginPath(); g.moveTo(ox, ay - h); g.lineTo(ix, ay - ih); g.moveTo(cx, ay - h); g.lineTo(ix, ay - ih); g.stroke(); g.lineWidth = 3; g.beginPath(); g.moveTo(ix, ay); g.lineTo(ix, ay - ih); g.stroke(); g.setLineDash([]); g.fillStyle = '#c77dff'; g.fillText("A'B' (ảnh ảo)", ix - 30, ay + 18); }
      txt = `d = ${d} cm, f = ${f} cm ⇒ d' = <b>${dp.toFixed(1)} cm</b>, k = <b>${k.toFixed(2)}</b>. ${dp > 0 ? `Ảnh <b>thật, ngược chiều</b>, ${Math.abs(k) > 1 ? 'lớn hơn' : Math.abs(k) < 1 ? 'nhỏ hơn' : 'bằng'} vật — hứng được trên màn chắn.` : 'Ảnh <b>ảo, cùng chiều, lớn hơn vật</b> — không hứng được trên màn (nguyên lí kính lúp).'}`;
    }
    pane.querySelector('#lsObs').innerHTML = txt;
  };
  pane.querySelector('#lsDr').oninput = (e) => { P.d = +e.target.value; pane.querySelector('#lsD').textContent = P.d; draw(); };
  pane.onclick = (e) => { const b = e.target.closest('[data-f]'); if (b) { P.f = +b.dataset.f; lensPane(el, pane); } };
  draw();
}

// ================================================================ BIOLOGY: microscope
const SLIDES = {
  onion: { name: 'Biểu bì vảy hành', note: 'Tế bào hình chữ nhật xếp sát nhau, có thành tế bào rõ, nhân nằm sát thành.' },
  leaf: { name: 'Tế bào lá rêu (lục lạp)', note: 'Nhiều hạt lục lạp màu xanh – nơi diễn ra quang hợp; lục lạp chuyển động theo dòng tế bào chất.' },
  blood: { name: 'Máu người (nhuộm)', note: 'Hồng cầu hình đĩa lõm hai mặt, không nhân; bạch cầu lớn hơn, có nhân bắt màu tím.' },
  cheek: { name: 'Tế bào niêm mạc miệng', note: 'Tế bào động vật: hình dạng không đều, không có thành tế bào, nhân bắt màu xanh methylen.' },
  para: { name: 'Trùng giày (nước ao)', note: 'Sinh vật đơn bào hình chiếc giày, di chuyển nhờ lông bơi, có không bào co bóp.' },
};
const bio = { slide: 'onion', obj: 10, focus: 0.5, seed: 1 };
export function openBioLab(ctx) {
  const el = modal('bioModal', 'PHÒNG SINH HỌC · THỰC HÀNH', '🔬 Kính hiển vi quang học', 'lab-modal');
  bio.ctx = ctx; stopAnim();
  const pane = el.querySelector('.act-body');
  pane.innerHTML = `<div class="lab-grid"><div><canvas id="mcCv" width="340" height="340"></canvas></div><div>
    <div class="food-sub">Tiêu bản (lam kính)</div><div class="rb-cmds">${Object.entries(SLIDES).map(([k, s]) => `<button class="chip ${bio.slide === k ? 'on' : ''}" data-sl="${k}">${esc(s.name)}</button>`).join('')}</div>
    <div class="food-sub">Vật kính (thị kính 10×)</div><div class="rb-cmds">${[4, 10, 40].map(o => `<button class="chip ${bio.obj === o ? 'on' : ''}" data-ob="${o}">${o}× → ${o * 10}×</button>`).join('')}</div>
    <label class="field small">Ốc vi cấp (lấy nét)<input type="range" id="mcF" min="0" max="1" step="0.01" value="${bio.focus}"></label>
    <div class="lab-obs" id="mcObs"></div><div class="muted small">Quy trình: đặt tiêu bản → dùng vật kính 4× tìm mẫu → chuyển 10×, 40× → chỉnh ốc vi cấp cho rõ nét.</div></div></div>`;
  pane.onclick = (e) => {
    const b = e.target.closest('button'); if (!b) return; ctx.audio?.click();
    if (b.dataset.sl) { bio.slide = b.dataset.sl; bio.focus = Math.random(); openBioLab(ctx); }
    if (b.dataset.ob) { bio.obj = +b.dataset.ob; bio.focus = Math.min(1, Math.max(0, bio.focus + (Math.random() - 0.5) * 0.4)); openBioLab(ctx); }
  };
  pane.querySelector('#mcF').oninput = (e) => { bio.focus = +e.target.value; };
  const cv = pane.querySelector('#mcCv'), g = cv.getContext('2d');
  const target = { onion: 0.62, leaf: 0.38, blood: 0.55, cheek: 0.47, para: 0.7 }[bio.slide];
  const loop = (now) => {
    if (hidden(el) || !cv.isConnected) return;
    const blur = Math.abs(bio.focus - target) * 14, z = bio.obj / 10, t = now / 1000;
    g.save(); g.clearRect(0, 0, 340, 340); g.beginPath(); g.arc(170, 170, 165, 0, 7); g.clip();
    g.fillStyle = '#f4f1e4'; g.fillRect(0, 0, 340, 340); g.filter = `blur(${blur.toFixed(1)}px)`;
    g.translate(170, 170); g.scale(z, z);
    let r = 7; const rnd = () => ((r = (r * 16807) % 2147483647) / 2147483647);
    if (bio.slide === 'onion') { for (let y = -360; y < 360; y += 34) for (let x = -400 + ((y / 34) % 2) * 40; x < 400; x += 80) { g.strokeStyle = '#a88b5a'; g.lineWidth = 2.5; g.strokeRect(x, y, 78, 32); g.fillStyle = 'rgba(230,210,160,.35)'; g.fillRect(x, y, 78, 32); g.fillStyle = '#8a5a2b'; g.beginPath(); g.ellipse(x + 15 + rnd() * 45, y + 16, 7, 5, 0, 0, 7); g.fill(); } }
    if (bio.slide === 'leaf') { for (let y = -360; y < 360; y += 46) for (let x = -400; x < 400; x += 62) { g.strokeStyle = '#6d8f3a'; g.lineWidth = 2; g.strokeRect(x, y, 60, 44); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28 + t * 0.4; g.fillStyle = '#2f8a2f'; g.beginPath(); g.ellipse(x + 30 + Math.cos(a) * 22, y + 22 + Math.sin(a) * 15, 4.5, 3, a, 0, 7); g.fill(); } } }
    if (bio.slide === 'blood') { for (let i = 0; i < 260; i++) { const x = (rnd() - 0.5) * 800, y = (rnd() - 0.5) * 800; g.fillStyle = '#d6454a'; g.beginPath(); g.arc(x, y, 11, 0, 7); g.fill(); g.fillStyle = 'rgba(255,190,190,.6)'; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); } for (let i = 0; i < 6; i++) { const x = (rnd() - 0.5) * 600, y = (rnd() - 0.5) * 600; g.fillStyle = '#e9dff5'; g.beginPath(); g.arc(x, y, 17, 0, 7); g.fill(); g.fillStyle = '#6b3fa0'; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(x - 6 + k * 6, y + (k % 2) * 4, 5, 0, 7); g.fill(); } } }
    if (bio.slide === 'cheek') { for (let i = 0; i < 24; i++) { const x = (rnd() - 0.5) * 700, y = (rnd() - 0.5) * 700, rr = 34 + rnd() * 14; g.fillStyle = 'rgba(150,190,230,.45)'; g.strokeStyle = '#5a86b8'; g.beginPath(); for (let k = 0; k < 9; k++) { const a = k / 9 * 6.28, q = rr * (0.8 + rnd() * 0.35); g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#2b4f8a'; g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); } }
    if (bio.slide === 'para') { for (let i = 0; i < 5; i++) { const ph = t * 0.5 + i * 1.3, x = Math.sin(ph) * 160 + (i - 2) * 50, y = Math.cos(ph * 0.7 + i) * 120, a = ph + Math.PI / 2; g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = 'rgba(200,215,170,.7)'; g.strokeStyle = '#7d8f5a'; g.beginPath(); g.ellipse(0, 0, 42, 16, 0, 0, 7); g.fill(); g.stroke(); g.strokeStyle = 'rgba(120,140,90,.8)'; for (let k = 0; k < 40; k++) { const b = k / 40 * 6.28, w = Math.sin(t * 20 + k) * 3; g.beginPath(); g.moveTo(Math.cos(b) * 42, Math.sin(b) * 16); g.lineTo(Math.cos(b) * (47 + w), Math.sin(b) * (21 + w)); g.stroke(); } g.fillStyle = '#8a6d3b'; g.beginPath(); g.arc(-5, 0, 6, 0, 7); g.fill(); g.fillStyle = 'rgba(180,220,255,.8)'; g.beginPath(); g.arc(22, 0, 4 + Math.sin(t * 4) * 2, 0, 7); g.fill(); g.restore(); } }
    g.restore();
    g.strokeStyle = '#111'; g.lineWidth = 10; g.beginPath(); g.arc(170, 170, 166, 0, 7); g.stroke();
    pane.querySelector('#mcObs').innerHTML = `Độ phóng đại: <b>${bio.obj * 10}×</b> · ${blur < 1.2 ? '<span class="ok">Ảnh rõ nét</span>' : 'Ảnh mờ – vặn ốc vi cấp'}<br>${blur < 1.2 ? '👁 ' + SLIDES[bio.slide].note : ''}`;
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  show(el, ctx);
}
