// Phố trước cổng trường: 12 cửa hàng, mỗi cửa hàng một chức năng riêng (không trùng lặp).
import { modal, show } from './rooms.js';
import { FOOD } from './food.js';
import { foodThumb } from './foodart.js';

/** Sign text + colour + one-line description, in street order. */
export const SHOPS = [
  { id: 'taphoa', sign: 'TẠP HÓA', color: '#c62828', desc: 'Bim bim, sữa, nước ngọt, hoa quả' },
  { id: 'photo', sign: 'PHOTO COPY', color: '#1565c0', desc: 'In tài liệu ôn tập, ghi chú, làm thẻ học sinh' },
  { id: 'com', sign: 'CƠM BÌNH DÂN', color: '#ef6c00', desc: 'Tự chọn món như ở nhà' },
  { id: 'trasua', sign: 'TRÀ SỮA', color: '#6a1b9a', desc: 'Pha trà sữa theo ý bạn' },
  { id: 'suaxe', sign: 'SỬA XE ĐẠP', color: '#37474f', desc: 'Bơm lốp, tra dầu xích – xe đạp chạy nhanh hơn' },
  { id: 'thuoc', sign: 'NHÀ THUỐC', color: '#2e7d32', desc: 'Sơ cứu & tủ thuốc gia đình' },
  { id: 'vpp', sign: 'VĂN PHÒNG PHẨM', color: '#00838f', desc: 'Balo mới, giấy note' },
  { id: 'banhmi', sign: 'BÁNH MÌ', color: '#d84315', desc: 'Bánh mì kẹp nóng giòn' },
  { id: 'cattoc', sign: 'CẮT TÓC', color: '#283593', desc: 'Đổi kiểu tóc, màu tóc' },
  { id: 'pho', sign: 'PHỞ BÒ', color: '#b71c1c', desc: 'Phở bò Nam Định' },
  { id: 'dienthoai', sign: 'ĐIỆN THOẠI', color: '#0277bd', desc: 'Máy tính, máy ảnh, đồng hồ' },
  { id: 'nhasach', sign: 'NHÀ SÁCH', color: '#4e342e', desc: 'Sách tham khảo, sổ tay kiến thức' },
];

const esc = (s) => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const vnd = (n) => n.toLocaleString('vi-VN') + 'đ';

let C = null, body = null, el = null;
/**
 * ctx: { eat(items, title), setLook(look), look(), print(title, html), notes(), wall(), questions(),
 *        snapshot(): dataURL, openBook(), openWall(), me: {name, color}, bikeService(), toast, audio, onOpen, onClose }
 */
export function openShop(id, ctx) {
  const s = SHOPS.find(x => x.id === id); if (!s) return;
  C = ctx;
  el = modal('shopModal', 'CỬA HÀNG · ' + s.desc, s.sign.charAt(0) + s.sign.slice(1).toLowerCase(), 'shop-modal');
  body = el.querySelector('.act-body');
  body.className = 'act-body shop-body';
  body.style.setProperty('--shop', s.color);
  stopTimers();
  ({ taphoa, photo, com, trasua, suaxe, thuoc, vpp, banhmi, cattoc, pho, dienthoai, nhasach })[id]();
  show(el, { ...ctx, onClose: () => { stopTimers(); ctx.onClose?.(); } });
}
function close() { el.classList.add('hidden'); stopTimers(); C.onClose?.(); }
let timers = [];
function stopTimers() { timers.forEach(t => { clearInterval(t); cancelAnimationFrame(t); }); timers = []; }
const opts = (name, list, on = 0) => `<div class="sh-opts" data-g="${name}">${list.map((o, i) => `<button class="${i === on ? 'on' : ''}" data-v="${i}">${o}</button>`).join('')}</div>`;
function pick(name) { const b = body.querySelector(`[data-g="${name}"] .on`); return b ? Number(b.dataset.v) : 0; }
function wireOpts(onChange) {
  body.querySelectorAll('.sh-opts').forEach(g => {
    const multi = g.hasAttribute('data-multi');
    g.querySelectorAll('button').forEach(b => b.onclick = () => {
      if (multi) b.classList.toggle('on'); else g.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
      onChange?.(); C.audio?.click?.();
    });
  });
}
const picks = (name) => [...body.querySelectorAll(`[data-g="${name}"] .on`)].map(b => Number(b.dataset.v));
function eatNow(items, title) { close(); C.eat(items, title); }

// ---------------------------------------------------------------- 1. Tạp hóa
function taphoa() {
  const GOODS = [['snack', 6000], ['milk', 8000], ['oj', 12000], ['yogurt', 7000], ['banana', 5000], ['orange', 8000], ['water', 5000], ['tea', 3000]];
  body.innerHTML = `<p class="muted small">Chọn tối đa 3 món, rồi ra ghế nhựa trước cửa ngồi ăn (E).</p>
    <div class="sh-grid">${GOODS.map(([id, p]) => `<button class="sh-item" data-id="${id}"><img src="${foodThumb(id)}" alt=""><b>${esc(FOOD[id].name)}</b><span>${vnd(p)}</span></button>`).join('')}</div>
    <div class="sh-foot"><span class="sh-total">Chưa chọn món</span><button class="btn primary" data-buy disabled>Mua</button></div>`;
  const sel = [];
  const upd = () => {
    body.querySelectorAll('.sh-item').forEach(b => b.classList.toggle('on', sel.includes(b.dataset.id)));
    const t = sel.reduce((a, id) => a + GOODS.find(g => g[0] === id)[1], 0);
    body.querySelector('.sh-total').textContent = sel.length ? `${sel.map(id => FOOD[id].name).join(', ')} – ${vnd(t)}` : 'Chưa chọn món';
    body.querySelector('[data-buy]').disabled = !sel.length;
  };
  body.querySelectorAll('.sh-item').forEach(b => b.onclick = () => {
    const i = sel.indexOf(b.dataset.id); if (i >= 0) sel.splice(i, 1); else if (sel.length < 3) sel.push(b.dataset.id); upd();
  });
  body.querySelector('[data-buy]').onclick = () => eatNow(sel.slice(), 'Đồ tạp hóa');
}

// ---------------------------------------------------------------- 2. Photo copy
function photo() {
  const me = C.me;
  body.innerHTML = `<div class="sh-cols">
    <div><h4>🖨️ In tài liệu</h4>
      <button class="btn grow" data-p="quiz">In đề ôn tập (bộ câu hỏi hiện tại)</button>
      <button class="btn grow" data-p="notes">In ghi chú chung của trường</button>
      <button class="btn grow" data-p="wall">In bảng lưu bút</button>
      <p class="muted small">Máy in sẽ mở hộp thoại in của trình duyệt – có thể chọn “Lưu thành PDF”.</p></div>
    <div><h4>🪪 Làm thẻ học sinh</h4>
      <label class="sh-lab">Họ tên <input data-n value="${esc(me.name || '')}" maxlength="24"></label>
      <label class="sh-lab">Lớp <input data-c value="12A1" maxlength="8"></label>
      <canvas class="sh-card" width="640" height="400"></canvas>
      <button class="btn primary" data-dl>Tải thẻ (PNG)</button></div></div>`;
  body.querySelectorAll('[data-p]').forEach(b => b.onclick = () => {
    const k = b.dataset.p;
    if (k === 'quiz') {
      const qs = C.questions();
      if (!qs.length) return C.toast('Chưa có bộ câu hỏi để in.');
      C.print('Đề ôn tập', qs.map((q, i) => `<div class="q"><b>Câu ${i + 1}.</b> ${esc(q.prompt)}${(q.choices || []).length ? '<ol type="A">' + q.choices.map(c => `<li>${esc(c)}</li>`).join('') + '</ol>' : ''}</div>`).join(''));
    } else if (k === 'notes') {
      const ns = C.notes();
      C.print('Ghi chú chung', ns.length ? ns.map(n => `<p><b>${esc(n.name)}:</b> ${esc(n.text)}</p>`).join('') : '<p>(chưa có ghi chú)</p>');
    } else {
      const ws = C.wall();
      C.print('Bảng lưu bút Tùng Thiện', ws.length ? ws.map(n => `<div class="q">“${esc(n.text)}”<br><i>— ${esc(n.name)}, ${new Date(n.ts).toLocaleString('vi-VN')}</i></div>`).join('') : '<p>(bảng còn trống)</p>');
    }
  });
  const cv = body.querySelector('.sh-card'), g = cv.getContext('2d');
  const draw = () => {
    const name = body.querySelector('[data-n]').value || 'Học sinh', cls = body.querySelector('[data-c]').value;
    const grd = g.createLinearGradient(0, 0, 640, 400); grd.addColorStop(0, '#e3f0ff'); grd.addColorStop(1, '#ffffff');
    g.fillStyle = grd; g.fillRect(0, 0, 640, 400);
    g.fillStyle = '#1d4fbf'; g.fillRect(0, 0, 640, 84);
    g.fillStyle = '#fff'; g.font = 'bold 26px "Segoe UI", Arial'; g.textAlign = 'center';
    g.fillText('TRƯỜNG THPT TÙNG THIỆN', 320, 38); g.font = '18px "Segoe UI", Arial'; g.fillText('THẺ HỌC SINH · Sơn Tây – Hà Nội', 320, 66);
    g.fillStyle = '#cfd8e3'; g.fillRect(36, 110, 150, 190);
    g.fillStyle = me.color || '#4f8cff'; g.beginPath(); g.arc(111, 175, 42, 0, Math.PI * 2); g.fill(); g.fillRect(56, 225, 110, 75);
    g.textAlign = 'left'; g.fillStyle = '#1b2430'; g.font = 'bold 30px "Segoe UI", Arial'; g.fillText(name.toUpperCase(), 214, 150, 400);
    g.font = '22px "Segoe UI", Arial'; g.fillText('Lớp: ' + cls, 214, 196); g.fillText('Niên khóa: 2026 – 2027', 214, 232);
    g.fillText('Mã HS: TT' + String(Math.abs([...name].reduce((h, c) => h * 31 + c.charCodeAt(0) | 0, 7)) % 1000000).padStart(6, '0'), 214, 268);
    g.fillStyle = '#111'; for (let i = 0; i < 46; i++) g.fillRect(214 + i * 8, 320, (i * 7) % 3 + 2, 50);
  };
  body.querySelectorAll('[data-n],[data-c]').forEach(i => { i.oninput = draw; i.onkeydown = e => e.stopPropagation(); });
  draw();
  body.querySelector('[data-dl]').onclick = () => { const a = document.createElement('a'); a.href = cv.toDataURL('image/png'); a.download = 'the-hoc-sinh.png'; a.click(); C.toast('🪪 Đã làm xong thẻ học sinh!', 'ok'); };
}

// ---------------------------------------------------------------- 3. Cơm bình dân
function com() {
  const cats = [['main', 'Món mặn (tối đa 2)', 2], ['veg', 'Rau (tối đa 1)', 1], ['soup', 'Canh (tối đa 1)', 1]];
  body.innerHTML = `<p class="muted small">Cơm trắng có sẵn. Chọn thêm món – 25.000đ/suất, thêm món mặn +10.000đ.</p>` +
    cats.map(([c, t]) => `<h4>${t}</h4><div class="sh-grid sm" data-cat="${c}">${Object.entries(FOOD).filter(([, f]) => f.cat === c && !f.shop).map(([id, f]) => `<button class="sh-item" data-id="${id}"><img src="${foodThumb(id)}" alt=""><b>${esc(f.name)}</b></button>`).join('')}</div>`).join('') +
    `<div class="sh-foot"><span class="sh-total"></span><button class="btn primary" data-buy>Lấy cơm</button></div>`;
  const sel = { main: [], veg: [], soup: [] };
  const upd = () => {
    body.querySelectorAll('.sh-item').forEach(b => b.classList.toggle('on', sel[b.closest('[data-cat]').dataset.cat].includes(b.dataset.id)));
    body.querySelector('.sh-total').textContent = 'Tổng: ' + vnd(25000 + Math.max(0, sel.main.length - 1) * 10000);
  };
  body.querySelectorAll('[data-cat]').forEach(g => g.querySelectorAll('.sh-item').forEach(b => b.onclick = () => {
    const c = g.dataset.cat, max = cats.find(x => x[0] === c)[2], arr = sel[c], i = arr.indexOf(b.dataset.id);
    if (i >= 0) arr.splice(i, 1); else { if (arr.length >= max) arr.shift(); arr.push(b.dataset.id); }
    upd();
  }));
  upd();
  body.querySelector('[data-buy]').onclick = () => eatNow(['rice', ...sel.main, ...sel.veg, ...sel.soup, 'tea'], 'Cơm bình dân');
}

// ---------------------------------------------------------------- 4. Trà sữa
function trasua() {
  const TOP = ['Trân châu đen', 'Thạch dừa', 'Pudding trứng', 'Kem cheese', 'Trân châu trắng'];
  body.innerHTML = `<div class="sh-cols"><div>
      <h4>Loại</h4>${opts('kind', ['Trà sữa truyền thống', 'Trà sữa matcha', 'Trà sữa socola', 'Hồng trà sữa'])}
      <h4>Cỡ</h4>${opts('size', ['M – 25.000đ', 'L – 32.000đ'])}
      <h4>Đường</h4>${opts('sugar', ['0%', '30%', '50%', '70%', '100%'], 2)}
      <h4>Đá</h4>${opts('ice', ['Không đá', 'Ít đá', 'Bình thường'], 2)}
      <h4>Topping (+5.000đ/loại)</h4><div class="sh-opts" data-g="top" data-multi>${TOP.map((t, i) => `<button data-v="${i}">${t}</button>`).join('')}</div>
    </div><div class="sh-center"><canvas class="sh-cup" width="220" height="300"></canvas><div class="sh-total"></div><button class="btn primary" data-buy>Đặt món</button></div></div>`;
  const cv = body.querySelector('.sh-cup'), g = cv.getContext('2d');
  const COL = ['#c89a6b', '#9cc27a', '#7a4a2e', '#b7764e'];
  const draw = () => {
    const k = pick('kind'), L = pick('size'), ice = pick('ice'), tops = picks('top');
    g.clearRect(0, 0, 220, 300);
    const top = L ? 40 : 70, w1 = 150, w2 = 110;
    g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.moveTo(110 - w1 / 2, top); g.lineTo(110 + w1 / 2, top); g.lineTo(110 + w2 / 2, 290); g.lineTo(110 - w2 / 2, 290); g.closePath(); g.fill();
    g.save(); g.clip();
    g.fillStyle = COL[k]; g.fillRect(0, top + 18, 220, 300);
    for (let i = 0; i < ice * 4; i++) { g.fillStyle = 'rgba(235,248,255,.55)'; g.fillRect(50 + (i * 37) % 110, top + 30 + (i * 23) % 80, 26, 22); }
    tops.forEach((t, j) => {
      const c = ['#2b1a12', '#f7f3e8', '#f5c542', '#fff7d6', '#e9e9e9'][t];
      for (let i = 0; i < 18; i++) { g.fillStyle = c; g.beginPath(); g.arc(60 + (i * 41 + j * 13) % 100, 280 - j * 16 - (i % 3) * 6, t === 3 ? 0 : 7, 0, Math.PI * 2); g.fill(); }
      if (t === 3) { g.fillStyle = '#fff7d6'; g.fillRect(0, top + 18, 220, 20); }
    });
    g.restore();
    g.fillStyle = '#e91e63'; g.fillRect(118, top - 50, 10, 200);   // straw
    g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 3; g.beginPath(); g.moveTo(110 - w1 / 2, top); g.lineTo(110 + w1 / 2, top); g.stroke();
    body.querySelector('.sh-total').textContent = 'Tổng: ' + vnd((L ? 32000 : 25000) + tops.length * 5000);
  };
  wireOpts(draw); draw();
  body.querySelector('[data-buy]').onclick = () => {
    const name = ['Trà sữa truyền thống', 'Trà sữa matcha', 'Trà sữa socola', 'Hồng trà sữa'][pick('kind')];
    eatNow(['milktea'], `${name} size ${pick('size') ? 'L' : 'M'}, ${['0%', '30%', '50%', '70%', '100%'][pick('sugar')]} đường`);
  };
}

// ---------------------------------------------------------------- 5. Sửa xe đạp
function suaxe() {
  body.innerHTML = `<p class="muted small">Bảo dưỡng xe đạp: bơm lốp đúng áp suất (2,0 – 2,4 bar) và tra dầu đủ 8 mắt xích. Xong thì xe đạp của bạn sẽ chạy nhanh hơn 15%.</p>
    <div class="sh-cols"><div class="sh-center"><h4>1. Bơm lốp</h4><canvas class="sh-gauge" width="240" height="160"></canvas><div class="sh-bar"></div>
      <button class="btn" data-pump>Giữ để bơm 💨</button><div class="sh-st" data-s1>Lốp đang non</div></div>
    <div class="sh-center"><h4>2. Tra dầu xích</h4><div class="sh-chain">${Array.from({ length: 8 }, (_, i) => `<button data-l="${i}"></button>`).join('')}</div><div class="sh-st" data-s2>Bấm vào từng mắt xích khô</div></div></div>
    <div class="sh-foot"><span class="sh-total"></span><button class="btn primary" data-done disabled>Hoàn tất – 20.000đ</button></div>`;
  let p = 0.8, pumping = false;
  const oiled = new Set();
  const gauge = body.querySelector('.sh-gauge'), g = gauge.getContext('2d');
  const btn = body.querySelector('[data-pump]');
  btn.onpointerdown = () => { pumping = true; }; btn.onpointerup = btn.onpointerleave = () => { pumping = false; };
  body.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { oiled.add(b.dataset.l); b.classList.add('on'); C.audio?.click?.(); upd(); });
  const ok1 = () => p >= 2.0 && p <= 2.4;
  const upd = () => {
    body.querySelector('[data-s1]').textContent = p > 2.4 ? '⚠️ Quá căng – nhả bớt hơi (chờ chút)' : ok1() ? '✅ Áp suất chuẩn' : 'Lốp còn non';
    body.querySelector('[data-s2]').textContent = oiled.size === 8 ? '✅ Xích đã trơn' : `Đã tra ${oiled.size}/8 mắt xích`;
    body.querySelector('[data-done]').disabled = !(ok1() && oiled.size === 8);
  };
  const loop = () => {
    p += pumping ? 0.012 : (p > 2.4 ? -0.01 : -0.0006);
    p = Math.max(0.5, Math.min(3.2, p));
    g.clearRect(0, 0, 240, 160);
    g.lineWidth = 16; g.strokeStyle = '#ddd'; g.beginPath(); g.arc(120, 140, 100, Math.PI, 0); g.stroke();
    const a = (v) => Math.PI + (v / 3.2) * Math.PI;
    g.strokeStyle = '#43a047'; g.beginPath(); g.arc(120, 140, 100, a(2.0), a(2.4)); g.stroke();
    g.strokeStyle = '#e53935'; g.lineWidth = 4; g.beginPath(); g.moveTo(120, 140); g.lineTo(120 + Math.cos(a(p)) * 90, 140 + Math.sin(a(p)) * 90); g.stroke();
    g.fillStyle = '#fff'; g.font = 'bold 22px "Segoe UI"'; g.textAlign = 'center'; g.fillText(p.toFixed(2) + ' bar', 120, 125);
    upd();
    timers.push(requestAnimationFrame(loop));
  };
  loop();
  body.querySelector('[data-done]').onclick = () => { C.bikeService(); close(); C.toast('🚲 Xe đạp đã được bảo dưỡng: đạp nhanh hơn 15%!', 'ok', 5000); };
}

// ---------------------------------------------------------------- 6. Nhà thuốc
const AID = [
  ['🤒 Sốt', ['Nằm nghỉ nơi thoáng mát, nới lỏng quần áo.', 'Uống nhiều nước, có thể chườm khăn ấm lên trán, nách.', 'Theo dõi nhiệt độ; chỉ dùng thuốc hạ sốt khi có hướng dẫn của dược sĩ/bác sĩ.'], 'Sốt trên 39 °C, sốt kéo dài quá 2 ngày, co giật, khó thở, phát ban.'],
  ['🤕 Đau đầu', ['Nghỉ ngơi ở nơi yên tĩnh, ít ánh sáng.', 'Uống nước, ăn nhẹ nếu đang đói.', 'Giảm thời gian nhìn màn hình, ngủ đủ giấc.'], 'Đau đầu dữ dội đột ngột, sau va đập, kèm nôn, sốt cao hoặc cứng cổ.'],
  ['🩹 Trầy xước, đứt tay', ['Rửa tay sạch rồi rửa vết thương dưới vòi nước sạch.', 'Ấn nhẹ bằng gạc sạch để cầm máu.', 'Sát khuẩn, băng lại bằng băng cá nhân/gạc.'], 'Vết cắt sâu, chảy máu không cầm sau 10 phút, vết thương bẩn hoặc do vật gỉ sét.'],
  ['☀️ Say nắng', ['Đưa vào chỗ râm mát, thoáng gió.', 'Cởi bớt áo, lau người bằng khăn mát.', 'Cho uống từng ngụm nước mát hoặc oresol.'], 'Lơ mơ, ngất, co giật, da nóng khô, không ra mồ hôi.'],
  ['🔥 Bỏng nhẹ', ['Ngâm/xả vùng bỏng dưới nước mát (không dùng đá) 10–20 phút.', 'Tháo nhẫn, đồng hồ quanh vùng bỏng.', 'Che bằng gạc sạch; không bôi kem đánh răng, nước mắm.'], 'Bỏng rộng, bỏng ở mặt/tay/chân, phồng rộp lớn, bỏng do hóa chất hoặc điện.'],
  ['🐝 Côn trùng đốt', ['Rời khỏi khu vực có côn trùng.', 'Lấy ngòi ra (nếu có) bằng cách gạt nhẹ, rửa xà phòng.', 'Chườm lạnh để giảm sưng đau.'], 'Khó thở, sưng môi/mặt, nổi mề đay toàn thân – gọi 115 ngay.'],
  ['🤢 Đau bụng', ['Nghỉ ngơi, ăn nhẹ dễ tiêu, tránh đồ cay, dầu mỡ.', 'Uống nước ấm từng ngụm nhỏ.', 'Để ý xem có liên quan tới món vừa ăn không.'], 'Đau dữ dội, đau vùng hố chậu phải, nôn ra máu, đi ngoài phân đen.'],
];
function thuoc() {
  body.innerHTML = `<div class="sh-cols"><div class="sh-list">${AID.map((a, i) => `<button data-i="${i}" class="${i ? '' : 'on'}">${a[0]}</button>`).join('')}
      <button data-i="kit">🧰 Tủ thuốc gia đình</button></div><div class="sh-aid"></div></div>
    <p class="muted small">Thông tin sơ cứu để tham khảo. Khi dùng thuốc luôn hỏi ý kiến dược sĩ hoặc bác sĩ. Cấp cứu: <b>115</b>.</p>`;
  const KIT = ['Nhiệt kế', 'Bông, gạc, băng cá nhân', 'Nước muối sinh lý', 'Dung dịch sát khuẩn', 'Oresol (bù nước)', 'Kéo, nhíp nhỏ', 'Túi chườm', 'Khẩu trang, găng tay'];
  const showI = (i) => {
    body.querySelectorAll('.sh-list button').forEach(b => b.classList.toggle('on', b.dataset.i === String(i)));
    const box = body.querySelector('.sh-aid');
    if (i === 'kit') { box.innerHTML = `<h4>🧰 Tủ thuốc gia đình nên có</h4><div class="sh-kit">${KIT.map(k => `<label><input type="checkbox"> ${k}</label>`).join('')}</div><p class="muted small">Đánh dấu những thứ nhà bạn đã có.</p>`; return; }
    const [t, steps, warn] = AID[i];
    box.innerHTML = `<h4>${t}</h4><ol>${steps.map(s => `<li>${s}</li>`).join('')}</ol><div class="sh-warn">🚑 Cần đi khám ngay khi: ${warn}</div>`;
  };
  body.querySelectorAll('.sh-list button').forEach(b => b.onclick = () => showI(b.dataset.i === 'kit' ? 'kit' : Number(b.dataset.i)));
  showI(0);
}

// ---------------------------------------------------------------- 7. Văn phòng phẩm
function vpp() {
  const PACKS = ['#4f8cff', '#ff7a59', '#2ed3a0', '#c77dff', '#ffc145', '#ff5d8f', '#38c6e8', '#9be15d', '#222831', '#8d6e63', '#e53935', '#f5f5f5'];
  const cur = C.look().pack;
  body.innerHTML = `<div class="sh-cols"><div><h4>🎒 Balo mới – 180.000đ</h4>
      <div class="sh-swatch">${PACKS.map(c => `<button data-c="${c}" style="background:${c}" class="${c === cur ? 'on' : ''}"></button>`).join('')}</div>
      <p class="muted small">Chọn màu rồi bấm Mua – mọi người sẽ thấy balo mới của bạn.</p><button class="btn primary" data-buy>Mua balo</button></div>
    <div><h4>🗒️ Giấy note dán – 10.000đ</h4><p class="muted small">Mua một tập giấy note rồi ra Bảng lưu bút ở sân trường để dán lời nhắn.</p><button class="btn" data-note>Mua & dán ngay</button>
    <h4>✏️ Đồ dùng học tập</h4><ul class="muted small"><li>Bút bi Thiên Long – 4.000đ</li><li>Vở kẻ ngang 200 trang – 18.000đ</li><li>Thước, ê-ke, compa – 25.000đ</li><li>Máy tính cầm tay – xem ở cửa hàng Điện thoại</li></ul></div></div>`;
  let pickC = cur;
  body.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { pickC = b.dataset.c; body.querySelectorAll('[data-c]').forEach(x => x.classList.toggle('on', x === b)); });
  body.querySelector('[data-buy]').onclick = () => { C.setLook({ pack: pickC }); C.toast('🎒 Đã đổi balo mới!', 'ok'); close(); };
  body.querySelector('[data-note]').onclick = () => { close(); C.openWall(); };
}

// ---------------------------------------------------------------- 8. Bánh mì
function banhmi() {
  const FILL = [['Trứng ốp', 15000], ['Pate – chả', 20000], ['Thịt nướng', 25000], ['Xíu mại', 25000]];
  body.innerHTML = `<h4>Nhân</h4>${opts('fill', FILL.map(([n, p]) => `${n} – ${vnd(p)}`))}
    <h4>Thêm</h4><div class="sh-opts" data-g="add" data-multi>${['Dưa chuột', 'Rau mùi', 'Đồ chua', 'Tương ớt', 'Pate thêm (+3.000đ)'].map((t, i) => `<button class="${i < 3 ? 'on' : ''}" data-v="${i}">${t}</button>`).join('')}</div>
    <h4>Đồ uống kèm</h4>${opts('drink', ['Không', 'Trà đá', 'Sữa tươi'])}
    <div class="sh-foot"><span class="sh-total"></span><button class="btn primary" data-buy>Mua bánh mì</button></div>`;
  const upd = () => { body.querySelector('.sh-total').textContent = 'Tổng: ' + vnd(FILL[pick('fill')][1] + (picks('add').includes(4) ? 3000 : 0) + [0, 3000, 8000][pick('drink')]); };
  wireOpts(upd); upd();
  body.querySelector('[data-buy]').onclick = () => eatNow(['banhmi', ...[[], ['tea'], ['milk']][pick('drink')]], 'Bánh mì ' + FILL[pick('fill')][0].toLowerCase());
}

// ---------------------------------------------------------------- 9. Cắt tóc
function cattoc() {
  const HAIRS = [['short', 'Ngắn học sinh'], ['buzz', 'Đầu đinh'], ['spiky', 'Vuốt dựng'], ['pony', 'Buộc đuôi ngựa'], ['bun', 'Búi tó'], ['bob', 'Bob ngang vai'], ['long', 'Xõa dài']];
  const COLS = [['#16110e', 'Đen'], ['#3b2416', 'Nâu đen'], ['#6b4226', 'Nâu hạt dẻ'], ['#a0522d', 'Nâu đỏ'], ['#c9a063', 'Vàng nâu'], ['#5a5f6b', 'Khói xám']];
  const L = C.look();
  body.innerHTML = `<h4>✂️ Kiểu tóc – 40.000đ</h4>${opts('hair', HAIRS.map(h => h[1]), Math.max(0, HAIRS.findIndex(h => h[0] === L.hair)))}
    <h4>🎨 Màu tóc (nhuộm +60.000đ)</h4><div class="sh-swatch">${COLS.map(([c, n]) => `<button data-c="${c}" title="${n}" style="background:${c}" class="${c === L.hairColor ? 'on' : ''}"></button>`).join('')}</div>
    <p class="muted small">Xem thử trực tiếp trên nhân vật (nhấn V để đổi góc nhìn sau khi cắt). Nội quy trường: tóc gọn gàng, màu tự nhiên 😉</p>
    <div class="sh-foot"><button class="btn" data-undo>Giữ kiểu cũ</button><button class="btn primary" data-buy>Cắt luôn!</button></div>`;
  let col = L.hairColor;
  const preview = () => C.setLook({ hair: HAIRS[pick('hair')][0], hairColor: col }, true);
  wireOpts(preview);
  body.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { col = b.dataset.c; body.querySelectorAll('[data-c]').forEach(x => x.classList.toggle('on', x === b)); preview(); });
  body.querySelector('[data-undo]').onclick = () => { C.setLook({ hair: L.hair, hairColor: L.hairColor }, true); close(); };
  body.querySelector('[data-buy]').onclick = () => { C.setLook({ hair: HAIRS[pick('hair')][0], hairColor: col }); C.toast('💇 Kiểu tóc mới đẹp lắm!', 'ok'); close(); };
}

// ---------------------------------------------------------------- 10. Phở bò
function pho() {
  const KIND = [['Phở tái', 40000], ['Phở chín', 40000], ['Phở tái nạm', 45000], ['Phở tái gầu', 45000], ['Phở đặc biệt', 55000]];
  body.innerHTML = `<h4>Món</h4>${opts('kind', KIND.map(([n, p]) => `${n} – ${vnd(p)}`))}
    <h4>Thêm</h4><div class="sh-opts" data-g="add" data-multi>${['Quẩy (+5.000đ)', 'Trứng chần (+5.000đ)', 'Hành trần', 'Chanh ớt'].map((t, i) => `<button class="${i > 1 ? 'on' : ''}" data-v="${i}">${t}</button>`).join('')}</div>
    <h4>Đồ uống</h4>${opts('drink', ['Trà đá', 'Nước cam', 'Không'])}
    <div class="sh-foot"><span class="sh-total"></span><button class="btn primary" data-buy>Gọi phở</button></div>`;
  const upd = () => { const a = picks('add'); body.querySelector('.sh-total').textContent = 'Tổng: ' + vnd(KIND[pick('kind')][1] + (a.includes(0) ? 5000 : 0) + (a.includes(1) ? 5000 : 0) + [3000, 15000, 0][pick('drink')]); };
  wireOpts(upd); upd();
  body.querySelector('[data-buy]').onclick = () => eatNow(['phobo', ...[['tea'], ['oj'], []][pick('drink')]], KIND[pick('kind')][0]);
}

// ---------------------------------------------------------------- 11. Điện thoại
function dienthoai() {
  body.innerHTML = `<div class="sh-phone"><div class="ph-tabs">${opts('app', ['🧮 Máy tính', '📷 Máy ảnh', '⏰ Đồng hồ'])}</div><div class="ph-screen"></div></div>`;
  const screen = body.querySelector('.ph-screen');
  const apps = [calc, camera, clock];
  wireOpts(() => { stopTimers(); apps[pick('app')](); });
  calc();
  function calc() {
    const K = ['C', '(', ')', '÷', '7', '8', '9', '×', '4', '5', '6', '−', '1', '2', '3', '+', '0', '.', '√', '='];
    screen.innerHTML = `<div class="ph-disp"><small></small><b>0</b></div><div class="ph-keys">${K.map(k => `<button data-k="${k}">${k}</button>`).join('')}</div>`;
    let expr = '';
    const disp = screen.querySelector('.ph-disp b'), hist = screen.querySelector('.ph-disp small');
    const evalExpr = (s) => {
      const js = s.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/√\(/g, 'Math.sqrt(').replace(/√(\d+(\.\d+)?)/g, 'Math.sqrt($1)');
      if (!/^[\d+\-*/().\sMathsqrt]*$/.test(js)) throw new Error('bad');
      const v = Function('"use strict";return (' + js + ')')();
      if (!isFinite(v)) throw new Error('bad');
      return Math.round(v * 1e10) / 1e10;
    };
    screen.querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
      const k = b.dataset.k;
      if (k === 'C') expr = '';
      else if (k === '=') { try { const v = evalExpr(expr); hist.textContent = expr + ' ='; expr = String(v); } catch { hist.textContent = 'Lỗi biểu thức'; expr = ''; } }
      else expr += k;
      disp.textContent = expr || '0'; C.audio?.click?.();
    });
  }
  function camera() {
    screen.innerHTML = `<img class="ph-shot" alt=""><div class="row gap"><button class="btn primary" data-snap>📸 Chụp</button><a class="btn" data-dl download="tung-thien.png">Lưu ảnh</a></div><p class="muted small">Chụp lại khung cảnh hiện tại của bạn trong trường.</p>`;
    const img = screen.querySelector('.ph-shot'), dl = screen.querySelector('[data-dl]');
    const snap = () => { const u = C.snapshot(); if (u) { img.src = u; dl.href = u; } };
    screen.querySelector('[data-snap]').onclick = () => { snap(); C.audio?.pop?.(); };
    snap();
  }
  function clock() {
    screen.innerHTML = `<div class="ph-clock"></div><div class="ph-date"></div><div class="ph-sw">00:00.0</div><div class="row gap"><button class="btn" data-sw>Bấm giờ</button><button class="btn" data-rs>Đặt lại</button></div>`;
    let t0 = 0, acc = 0, run = false;
    const tick = () => {
      const d = new Date();
      screen.querySelector('.ph-clock').textContent = d.toLocaleTimeString('vi-VN');
      screen.querySelector('.ph-date').textContent = d.toLocaleDateString('vi-VN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
      const ms = acc + (run ? performance.now() - t0 : 0);
      screen.querySelector('.ph-sw').textContent = `${String(Math.floor(ms / 60000)).padStart(2, '0')}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}.${Math.floor(ms / 100) % 10}`;
    };
    screen.querySelector('[data-sw]').onclick = (e) => { if (run) { acc += performance.now() - t0; run = false; e.target.textContent = 'Tiếp tục'; } else { t0 = performance.now(); run = true; e.target.textContent = 'Dừng'; } };
    screen.querySelector('[data-rs]').onclick = () => { acc = 0; t0 = performance.now(); };
    tick(); timers.push(setInterval(tick, 100));
  }
}

// ---------------------------------------------------------------- 12. Nhà sách
const FACTS = [
  ['Lịch sử', 'Thành cổ Sơn Tây được xây năm 1822 dưới thời vua Minh Mạng, bằng đá ong – vật liệu đặc trưng của xứ Đoài.'],
  ['Địa lý', 'Sông Hồng dài khoảng 1.150 km, trong đó đoạn chảy qua Việt Nam dài khoảng 556 km.'],
  ['Vật lý', 'Ánh sáng đi từ Mặt Trời đến Trái Đất mất khoảng 8 phút 20 giây.'],
  ['Hóa học', 'Nước có khối lượng riêng lớn nhất ở khoảng 4 °C – vì vậy mặt hồ đóng băng trước, đáy hồ vẫn còn nước.'],
  ['Sinh học', 'Cơ thể người có khoảng 37 nghìn tỉ tế bào, và số vi khuẩn sống trong ruột còn nhiều tương đương.'],
  ['Toán học', 'Số π đã được tính tới hàng trăm nghìn tỉ chữ số, nhưng 39 chữ số là đủ để tính chu vi vũ trụ quan sát được với sai số cỡ nguyên tử hiđrô.'],
  ['Văn học', '“Truyện Kiều” của Nguyễn Du gồm 3.254 câu thơ lục bát.'],
  ['Tin học', 'Một byte gồm 8 bit, biểu diễn được 256 giá trị khác nhau (0 – 255).'],
];
function nhasach() {
  body.innerHTML = `<div class="sh-cols"><div><h4>📚 Kệ sách tham khảo</h4><p class="muted small">Mở một cuốn ví dụ có lời giải lấy từ bộ đề ôn tập của khối bạn.</p><button class="btn primary" data-book>Lấy một cuốn</button>
      <h4>🔖 Sổ tay “Bạn có biết?”</h4><div class="sh-fact"></div><button class="btn" data-next>Trang khác ›</button></div>
    <div><h4>Sách mới về</h4><ul class="muted small"><li>Sách giáo khoa lớp 10, 11, 12 (bộ Kết nối tri thức)</li><li>Tuyển tập đề thi tốt nghiệp THPT</li><li>Từ điển Anh – Việt</li><li>Atlat Địa lí Việt Nam</li><li>Truyện tranh, tiểu thuyết thiếu nhi</li></ul></div></div>`;
  let i = Math.floor(Math.random() * FACTS.length);
  const showF = () => { const [s, t] = FACTS[i % FACTS.length]; body.querySelector('.sh-fact').innerHTML = `<b>${s}</b><p>${t}</p>`; };
  body.querySelector('[data-next]').onclick = () => { i++; showF(); };
  body.querySelector('[data-book]').onclick = () => { close(); C.openBook(); };
  showF();
}
