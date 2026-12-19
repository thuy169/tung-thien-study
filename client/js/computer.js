// IT room computers: a small desktop with working apps — exercise lookup (all grade packs, filters, hints,
// self-check, worked solutions), a scientific calculator and a formula notebook. Also the lab equipment catalogue.
import { validatePack, answerKey, isCorrect, describeAnswer } from '../shared/questionSchema.js';
import { renderRich } from './mathtext.js';
import { mountGemini } from './gemini-app.js';
import { mountGoogle } from './google-app.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const PACK_FILES = ['questions/khoi-10.json', 'questions/khoi-11.json', 'questions/khoi-12.json', 'questions/sample-pack.json'];

let el = null, ctx = null, bank = null, subjects = new Map();
let aiView = null;
const st = { app: 'gemini', grade: 0, subject: '', q: '', sel: null, hints: 0, picked: null, checked: false, showSol: false, calc: '', calcOut: '', calcHist: [], fsub: 'math' };

async function loadBank(extraTexts) {
  const qs = new Map();
  const add = (text) => {
    try {
      const r = validatePack(text); if (!r.ok) return;
      for (const s of r.pack.subjects) if (!subjects.has(s.id)) subjects.set(s.id, s);
      for (const q of r.pack.questions) if (!qs.has(q.id)) qs.set(q.id, q);
    } catch { /* skip */ }
  };
  for (const f of PACK_FILES) { try { const r = await fetch(f, { cache: 'no-store' }); if (r.ok) add(await r.text()); } catch { /* offline */ } }
  for (const t of extraTexts || []) if (t) add(t);
  return [...qs.values()];
}

function ensureEl() {
  if (el) return el;
  el = document.createElement('div');
  el.id = 'pcModal'; el.className = 'modal hidden pc-modal';
  el.innerHTML = `<div class="pc-screen">
    <div class="pc-bezel"><div class="pc-desktop" id="pcDesk"></div>
      <div class="pc-taskbar"><span class="pc-start">TT</span>
        <button data-app="gemini">✦ Gemini</button><button data-app="google">🌐 Google</button><button data-app="lookup">🔎 Tra cứu bài tập</button><button data-app="calc">🧮 Máy tính</button><button data-app="formula">📐 Sổ tay công thức</button>
        <span class="pc-grow"></span><span class="pc-clock" id="pcClock"></span><button class="pc-off" data-off title="Tắt máy (Esc)">⏻</button></div>
    </div><div class="pc-brand">TÙNG THIỆN · PHÒNG TIN HỌC</div></div>`;
  document.body.appendChild(el);
  el.addEventListener('click', onClick);
  el.addEventListener('input', onInput);
  el.addEventListener('keydown', (e) => {
    e.stopPropagation();
    if (e.key === 'Escape') { close(); return; }
    if (st.app === 'calc' && e.target.id === 'calcIn' && e.key === 'Enter') { calcEval(); render(); el.querySelector('#calcIn')?.focus(); }
  });
  return el;
}

export async function openComputer(c) {
  ctx = c; ensureEl();
  if (!st.grade && c.grade) st.grade = c.grade;
  el.classList.remove('hidden'); document.exitPointerLock?.();
  c.onOpen?.(); c.audio?.click();
  el.querySelector('#pcDesk').innerHTML = '<div class="pc-boot">Đang khởi động…</div>';
  if (!bank) bank = await loadBank(c.packs);
  render();
}
function close() { if (!el) return; el.classList.add('hidden'); aiView?.dispose(); aiView = null; ctx?.onClose?.(); }

// ---------------------------------------------------------------- render
function filtered() {
  const words = st.q.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/\s+/).filter(Boolean);
  const plain = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  return bank.filter(q => (!st.grade || q.grade === st.grade) && (!st.subject || q.subject === st.subject)
    && words.every(w => plain(q.prompt + ' ' + q.topic + ' ' + (subjects.get(q.subject)?.name || '')).includes(w)));
}
function render() {
  const d = el.querySelector('#pcDesk');
  el.querySelectorAll('.pc-taskbar [data-app]').forEach(b => b.classList.toggle('on', b.dataset.app === st.app));
  el.querySelector('#pcClock').textContent = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
  const win = (title, body) => `<div class="pc-win"><div class="pc-title"><span>${title}</span><span class="pc-dots"><i></i><i></i><i data-off></i></span></div><div class="pc-body">${body}</div></div>`;
  aiView?.dispose(); aiView = null;
  if (st.app === 'gemini') {
    d.innerHTML = win('✦ Gemini – Trợ lý AI tra cứu và làm bài', '<div id="clHost"></div>');
    d.querySelector('.pc-body').classList.add('pc-body-ai');
    aiView = mountGemini(d.querySelector('#clHost'), ctx);
    setTimeout(() => aiView?.focus(), 50);
  }
  if (st.app === 'google') {
    d.innerHTML = win('🌐 Google – Tìm kiếm', '<div id="ggHost"></div>');
    d.querySelector('.pc-body').classList.add('pc-body-ai');
    aiView = mountGoogle(d.querySelector('#ggHost'), ctx);
    setTimeout(() => aiView?.focus(), 50);
  }
  if (st.app === 'lookup') d.innerHTML = win('🔎 Tra cứu bài tập – Ngân hàng đề Tùng Thiện', lookupHtml());
  if (st.app === 'calc') d.innerHTML = win('🧮 Máy tính khoa học', calcHtml());
  if (st.app === 'formula') d.innerHTML = win('📐 Sổ tay công thức', formulaHtml());
}

function lookupHtml() {
  const list = filtered();
  if (st.sel && !list.find(q => q.id === st.sel)) st.sel = null;
  const sel = bank.find(q => q.id === st.sel) || null;
  const subs = [...subjects.values()].filter(s => bank.some(q => q.subject === s.id));
  return `<div class="lk">
    <div class="lk-filters">
      <input id="lkSearch" placeholder="Tìm theo từ khóa: đạo hàm, mol, thì hiện tại…" value="${esc(st.q)}" autocomplete="off">
      <div class="lk-row">Khối: ${[0, 10, 11, 12].map(g => `<button class="chip ${st.grade === g ? 'on' : ''}" data-grade="${g}">${g ? g : 'Tất cả'}</button>`).join('')}</div>
      <div class="lk-row">Môn: <button class="chip ${!st.subject ? 'on' : ''}" data-subject="">Tất cả</button>${subs.map(s => `<button class="chip ${st.subject === s.id ? 'on' : ''}" data-subject="${esc(s.id)}" style="--c:${esc(s.color)}">${esc(s.name)}</button>`).join('')}</div>
    </div>
    <div class="lk-main">
      <div class="lk-list">${list.length ? list.map(q => {
        const s = subjects.get(q.subject);
        return `<button class="lk-item ${q.id === st.sel ? 'on' : ''}" data-q="${esc(q.id)}"><span class="tag" style="--c:${esc(s?.color || '#7aa2ff')}">${esc(s?.name || q.subject)}${q.grade ? ' · ' + q.grade : ''}</span><b>${esc(q.topic || 'Bài tập')}</b><span class="snip">${esc(String(q.prompt).replace(/\$/g, '').slice(0, 90))}</span></button>`;
      }).join('') : '<div class="muted">Không tìm thấy bài nào. Thử từ khóa khác hoặc chọn “Tất cả”.</div>'}
      <div class="muted small">${list.length}/${bank.length} bài · thêm đề vào questions/khoi-10.json, khoi-11.json, khoi-12.json</div></div>
      <div class="lk-detail">${sel ? detailHtml(sel) : '<div class="lk-empty">⬅ Chọn một bài ở danh sách bên trái để xem đề, gợi ý và lời giải.</div>'}</div>
    </div></div>`;
}
function detailHtml(q) {
  const s = subjects.get(q.subject);
  const choices = q.type === 'single' || q.type === 'multi' ? (q.choices || []) : null;
  let res = '';
  if (st.checked) {
    let ok = false;
    try { ok = isCorrect(q, answerKey(q, st.picked)); } catch { ok = false; }
    res = `<div class="lk-res ${ok ? 'ok' : 'no'}">${ok ? '✔ Chính xác!' : '✘ Chưa đúng.'} ${ok ? '' : 'Đáp án: ' + renderRich(describeAnswer(q))}</div>`;
  }
  const hints = (q.hints || []).slice(0, st.hints).map((h, i) => `<div class="lk-hint">💡 Gợi ý ${i + 1}: ${renderRich(h)}</div>`).join('');
  const sol = st.showSol ? `<div class="lk-sol"><b>Lời giải</b>${(q.solution?.steps || []).map((x, i) => `<div><b>Bước ${i + 1}.</b> ${renderRich(x)}</div>`).join('')}${q.solution?.final ? `<div class="fin">⇒ ${renderRich(q.solution.final)}</div>` : ''}${!q.solution ? `<div>Đáp án: ${renderRich(describeAnswer(q))}</div>` : ''}</div>` : '';
  return `<div class="lk-head"><span class="tag" style="--c:${esc(s?.color || '#7aa2ff')}">${esc(s?.name || q.subject)}</span> ${esc(q.topic || '')} ${q.grade ? '· Lớp ' + q.grade : ''} · Độ khó ${'★'.repeat(q.difficulty || 1)}</div>
    <div class="lk-prompt">${renderRich(q.prompt)}</div>
    ${choices ? `<div class="lk-choices">${choices.map(c => `<button class="lk-ch ${st.picked === c.id ? 'on' : ''}" data-pick="${esc(c.id)}"><b>${esc(c.id.toUpperCase())}</b> ${renderRich(c.text)}</button>`).join('')}</div>`
      : `<input id="lkAnswer" class="lk-ans" placeholder="Nhập đáp án của bạn" value="${esc(st.picked ?? '')}" autocomplete="off">`}
    <div class="lk-actions"><button class="btn primary" data-check ${st.picked == null || st.picked === '' ? 'disabled' : ''}>Kiểm tra</button>
      <button class="btn" data-hint ${(q.hints || []).length > st.hints ? '' : 'disabled'}>Gợi ý (${st.hints}/${(q.hints || []).length})</button>
      <button class="btn" data-sol>${st.showSol ? 'Ẩn lời giải' : 'Xem lời giải'}</button></div>
    ${res}${hints}${sol}`;
}

function calcHtml() {
  const keys = ['sin(', 'cos(', 'tan(', '√(', 'ln(', 'log(', '(', ')', '^', 'π', '7', '8', '9', '÷', 'C', '4', '5', '6', '×', '⌫', '1', '2', '3', '−', 'Ans', '0', '.', 'e', '+', '='];
  return `<div class="calc"><div class="calc-screen"><input id="calcIn" value="${esc(st.calc)}" placeholder="vd: 3*sqrt(2)+sin(pi/6)" autocomplete="off"><div class="calc-out">${esc(st.calcOut)}</div></div>
    <div class="calc-keys">${keys.map(k => `<button data-key="${esc(k)}" class="${k === '=' ? 'eq' : /^[0-9.]$/.test(k) ? 'num' : ''}">${esc(k)}</button>`).join('')}</div>
    <div class="calc-hist">${st.calcHist.slice(-6).reverse().map(h => `<div>${esc(h)}</div>`).join('') || '<span class="muted small">Góc dùng radian. Hỗ trợ + − × ÷ ^ √ sin cos tan ln log π e.</span>'}</div></div>`;
}
let ans = 0;
function calcEval() {
  const src = st.calc.trim(); if (!src) return;
  let ex = src.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/π/g, 'pi').replace(/√/g, 'sqrt').replace(/\^/g, '**').replace(/,/g, '.').replace(/\bAns\b/g, '(' + ans + ')');
  if (!/^[0-9+\-*/().\s a-z]*$/i.test(ex)) { st.calcOut = 'Lỗi cú pháp'; return; }
  const ok = ex.replace(/\b(sin|cos|tan|asin|acos|atan|sqrt|ln|log|abs|pi|e|exp)\b/g, '').replace(/[0-9+\-*/().\s]/g, '');
  if (ok.length) { st.calcOut = 'Hàm không hỗ trợ'; return; }
  try {
    const f = new Function('sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'sqrt', 'ln', 'log', 'abs', 'pi', 'e', 'exp', '"use strict"; return (' + ex + ');');
    const v = f(Math.sin, Math.cos, Math.tan, Math.asin, Math.acos, Math.atan, Math.sqrt, Math.log, Math.log10, Math.abs, Math.PI, Math.E, Math.exp);
    if (typeof v !== 'number' || !isFinite(v)) throw new Error('nan');
    ans = v; st.calcOut = '= ' + (+v.toPrecision(12)).toString(); st.calcHist.push(src + ' = ' + (+v.toPrecision(12)));
  } catch { st.calcOut = 'Không tính được'; }
}

const FORMULAS = {
  math: { name: 'Toán', items: [
    ['Đạo hàm cơ bản', '$(x^n)\' = n x^{n-1}$, $(\\sin x)\' = \\cos x$, $(e^x)\' = e^x$, $(\\ln x)\' = \\dfrac{1}{x}$'],
    ['Quy tắc', '$(uv)\' = u\'v + uv\'$, $\\left(\\dfrac{u}{v}\\right)\' = \\dfrac{u\'v - uv\'}{v^2}$'],
    ['Nguyên hàm', '$\\int x^n dx = \\dfrac{x^{n+1}}{n+1} + C$, $\\int \\dfrac{1}{x} dx = \\ln|x| + C$'],
    ['Phương trình bậc hai', '$\\Delta = b^2 - 4ac$, $x_{1,2} = \\dfrac{-b \\pm \\sqrt{\\Delta}}{2a}$'],
    ['Lượng giác', '$\\sin^2 x + \\cos^2 x = 1$, $\\sin 2x = 2\\sin x\\cos x$, $\\cos 2x = \\cos^2 x - \\sin^2 x$'],
    ['Cấp số', 'CSC: $u_n = u_1 + (n-1)d$; CSN: $u_n = u_1 q^{n-1}$, $S_n = u_1\\dfrac{1-q^n}{1-q}$'],
    ['Logarit', '$\\log_a(xy) = \\log_a x + \\log_a y$, $\\log_a x^k = k\\log_a x$'],
    ['Tổ hợp', '$A_n^k = \\dfrac{n!}{(n-k)!}$, $C_n^k = \\dfrac{n!}{k!(n-k)!}$'],
    ['Thể tích', 'Chóp: $V = \\tfrac13 Bh$; Lăng trụ: $V = Bh$; Cầu: $V = \\tfrac43\\pi R^3$'],
  ] },
  physics: { name: 'Vật lý', items: [
    ['Chuyển động thẳng biến đổi đều', '$v = v_0 + at$, $s = v_0 t + \\tfrac12 a t^2$, $v^2 - v_0^2 = 2as$'],
    ['Định luật II Newton', '$\\vec F = m\\vec a$; trọng lực $P = mg$'],
    ['Công – công suất', '$A = Fs\\cos\\alpha$, $P = \\dfrac{A}{t}$'],
    ['Năng lượng', '$W_đ = \\tfrac12 mv^2$, $W_t = mgh$'],
    ['Dao động điều hòa', '$x = A\\cos(\\omega t + \\varphi)$, $T = \\dfrac{2\\pi}{\\omega}$, con lắc lò xo $\\omega = \\sqrt{k/m}$'],
    ['Sóng', '$\\lambda = vT = \\dfrac{v}{f}$'],
    ['Điện', 'Ôm: $I = \\dfrac{U}{R}$; $P = UI = I^2R$; Coulomb: $F = k\\dfrac{|q_1q_2|}{r^2}$'],
    ['Khí lí tưởng', '$pV = nRT$'],
  ] },
  chemistry: { name: 'Hóa học', items: [
    ['Số mol', '$n = \\dfrac{m}{M} = \\dfrac{V}{22{,}4}$ (đktc) $= C_M \\cdot V$'],
    ['Nồng độ', '$C\\% = \\dfrac{m_{ct}}{m_{dd}} \\cdot 100\\%$, $C_M = \\dfrac{n}{V}$'],
    ['pH', '$pH = -\\lg[H^+]$; $[H^+][OH^-] = 10^{-14}$'],
    ['Bảo toàn khối lượng', '$\\sum m_{trước} = \\sum m_{sau}$'],
    ['Hiệu suất', '$H = \\dfrac{\\text{lượng thực tế}}{\\text{lượng lý thuyết}} \\cdot 100\\%$'],
    ['Tỉ khối', '$d_{A/B} = \\dfrac{M_A}{M_B}$, $d_{A/kk} = \\dfrac{M_A}{29}$'],
  ] },
  english: { name: 'Tiếng Anh', items: [
    ['Hiện tại hoàn thành', 'S + have/has + V3 — since/for, already, yet'],
    ['Câu bị động', 'S + be + V3 (+ by O)'],
    ['Câu điều kiện loại 2', 'If + S + V2, S + would + V'],
    ['Câu tường thuật', 'Lùi thì: am/is → was, will → would, can → could'],
  ] },
};
function formulaHtml() {
  const f = FORMULAS[st.fsub];
  return `<div class="fm"><div class="lk-row">${Object.entries(FORMULAS).map(([id, x]) => `<button class="chip ${st.fsub === id ? 'on' : ''}" data-fsub="${id}">${x.name}</button>`).join('')}</div>
    <div class="fm-list">${f.items.map(([t, v]) => `<div class="fm-item"><b>${esc(t)}</b><div>${renderRich(v)}</div></div>`).join('')}</div></div>`;
}

// ---------------------------------------------------------------- events
function onInput(e) {
  if (e.target.id === 'lkSearch') { st.q = e.target.value; const pos = e.target.selectionStart; render(); const i = el.querySelector('#lkSearch'); i.focus(); i.setSelectionRange(pos, pos); }
  if (e.target.id === 'lkAnswer') { st.picked = e.target.value; st.checked = false; const b = el.querySelector('[data-check]'); if (b) b.disabled = !st.picked; }
  if (e.target.id === 'calcIn') st.calc = e.target.value;
}
function onClick(e) {
  const t = e.target.closest('button,[data-off]'); if (!t) return;
  if (t.closest('.cl-app, .gg-app')) return;   // the Gemini and Google apps handle their own buttons
  ctx?.audio?.click();
  if (t.dataset.off !== undefined) { close(); return; }
  if (t.dataset.app) { st.app = t.dataset.app; render(); return; }
  if (t.dataset.grade !== undefined) { st.grade = +t.dataset.grade; render(); return; }
  if (t.dataset.subject !== undefined) { st.subject = t.dataset.subject; render(); return; }
  if (t.dataset.q) { st.sel = t.dataset.q; st.hints = 0; st.picked = null; st.checked = false; st.showSol = false; render(); return; }
  if (t.dataset.pick) { st.picked = t.dataset.pick; st.checked = false; render(); return; }
  if (t.dataset.check !== undefined) { st.checked = true; render(); return; }
  if (t.dataset.hint !== undefined) { st.hints++; render(); return; }
  if (t.dataset.sol !== undefined) { st.showSol = !st.showSol; render(); return; }
  if (t.dataset.fsub) { st.fsub = t.dataset.fsub; render(); return; }
  if (t.dataset.key) {
    const k = t.dataset.key;
    if (k === '=') calcEval();
    else if (k === 'C') { st.calc = ''; st.calcOut = ''; }
    else if (k === '⌫') st.calc = st.calc.slice(0, -1);
    else st.calc += k;
    render(); el.querySelector('#calcIn')?.focus();
  }
}

// ---------------------------------------------------------------- lab equipment catalogue (E on the lab cabinet)
export const LAB_KITS = {
  chem: { title: 'Phòng Hóa học – Dụng cụ & hóa chất', items: [
    ['⚗️', 'Bình cầu, bình tam giác (erlen)', 'Đun nóng, chứa và lắc dung dịch phản ứng.'], ['🧪', 'Ống nghiệm + giá ống nghiệm', 'Làm phản ứng lượng nhỏ, quan sát kết tủa, đổi màu.'],
    ['🔥', 'Đèn cồn, kiềng ba chân, lưới amiăng', 'Đun nóng hóa chất an toàn.'], ['🥛', 'Cốc thủy tinh có chia vạch', 'Pha, chứa dung dịch.'],
    ['📏', 'Ống đong, pipet, buret', 'Đo thể tích chính xác; buret dùng chuẩn độ axit – bazơ.'], ['🫙', 'Lọ hóa chất có nhãn', 'HCl, NaOH, CuSO₄, AgNO₃, phenolphtalein, quỳ tím…'],
    ['⚖️', 'Cân điện tử', 'Cân khối lượng chất rắn.'], ['🌡️', 'Nhiệt kế', 'Theo dõi nhiệt độ phản ứng.'], ['🧯', 'Tủ hút khí độc, bình cứu hỏa, kính & găng tay', 'An toàn phòng thí nghiệm.'],
  ] },
  phys: { title: 'Phòng Vật lý – Thiết bị thí nghiệm', items: [
    ['🔌', 'Nguồn điện, ampe kế, vôn kế, biến trở', 'Khảo sát định luật Ôm, đo điện trở.'], ['🧲', 'Nam châm, la bàn, ống dây', 'Từ trường, cảm ứng điện từ.'],
    ['🔭', 'Băng quang học, thấu kính, gương', 'Đo tiêu cự, khảo sát ảnh qua thấu kính.'], ['🕰️', 'Con lắc đơn, đồng hồ bấm giây', 'Đo chu kì dao động, gia tốc trọng trường.'],
    ['🛤️', 'Máng nghiêng, xe lăn, cổng quang điện', 'Chuyển động thẳng biến đổi đều.'], ['⚖️', 'Lực kế, bộ quả nặng', 'Định luật II Newton, lực đàn hồi.'],
    ['🔊', 'Âm thoa, máy phát âm tần', 'Sóng âm, sóng dừng.'], ['📈', 'Dao động kí điện tử', 'Quan sát tín hiệu xoay chiều.'],
  ] },
  bio: { title: 'Phòng Sinh học – Dụng cụ thực hành', items: [
    ['🔬', 'Kính hiển vi quang học', 'Quan sát tế bào hành, tế bào máu, vi sinh vật.'], ['🪟', 'Lam kính, lamen, kim mũi mác, panh', 'Làm tiêu bản.'],
    ['💧', 'Ống nhỏ giọt, thuốc nhuộm xanh methylen', 'Nhuộm màu tế bào.'], ['🫀', 'Mô hình cơ thể người, bộ xương', 'Học giải phẫu.'],
    ['🧬', 'Mô hình ADN, NST', 'Di truyền học.'], ['🌱', 'Chậu cây, đèn chiếu sáng', 'Thí nghiệm quang hợp, hô hấp.'], ['🧫', 'Đĩa petri, tủ ấm', 'Nuôi cấy vi sinh vật.'],
  ] },
};
export function openLabKit(lab) {
  ensureEl();
  const k = LAB_KITS[lab] || LAB_KITS.chem;
  const body = `<div class="kit-grid">${k.items.map(([em, n, d]) => `<div class="kit-item"><span class="em">${em}</span><div><b>${esc(n)}</b><div class="muted small">${esc(d)}</div></div></div>`).join('')}</div>`;
  const info = document.getElementById('infoModal');
  document.getElementById('infoEyebrow').textContent = 'PHÒNG THÍ NGHIỆM';
  document.getElementById('infoTitle').textContent = k.title;
  document.getElementById('infoBody').innerHTML = body + '<p class="muted small">Ngồi vào ghế ở bàn thí nghiệm để làm việc nhóm; nhấn Tab để mở bảng học tập.</p>';
  info.classList.remove('hidden'); document.exitPointerLock?.();
}
