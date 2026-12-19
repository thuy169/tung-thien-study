// Santa's presents: earned with a right answer, kept in the gift bag (saved on this computer) and really usable:
// worn (friends see them), eaten at a table, or switched on for an effect.
import { modal, show } from './rooms.js';
import { foodThumb } from './foodart.js';
import { renderRich } from './mathtext.js';
import { isCorrect, answerKey, describeAnswer } from '../shared/questionSchema.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const GIFTS = {
  scarfRed: { ic: '🧣', name: 'Khăn len đỏ', kind: 'scarf', value: '#c62828', text: 'Quàng vào cổ, bạn bè trong trường đều nhìn thấy.' },
  scarfGreen: { ic: '🧣', name: 'Khăn len xanh thông', kind: 'scarf', value: '#1b6b3a', text: 'Màu của cây thông Noel.' },
  scarfBlue: { ic: '🧣', name: 'Khăn len xanh biển', kind: 'scarf', value: '#2460a7', text: 'Hợp với áo trắng đồng phục.' },
  hatGreen: { ic: '🎩', name: 'Mũ yêu tinh xanh', kind: 'hat', value: '#1f7a43', text: 'Đội vào là thành phụ tá của ông già Noel.' },
  hatBlue: { ic: '🎩', name: 'Mũ len xanh tuyết', kind: 'hat', value: '#2f74c0', text: 'Chiếc mũ xanh hiếm, không phải ai cũng có.' },
  antlers: { ic: '🦌', name: 'Sừng tuần lộc', kind: 'hat', value: 'antlers', text: 'Đeo lên đầu và chạy như Rudolph.' },
  gloves: { ic: '🧤', name: 'Găng tay len', kind: 'power', text: 'Ném bóng tuyết xa hơn và nhanh hơn.' },
  boots: { ic: '🥾', name: 'Giày đi tuyết', kind: 'power', text: 'Đi bộ và chạy nhanh hơn 20%.' },
  bell: { ic: '🔔', name: 'Chuông xe đạp', kind: 'power', text: 'Gắn vào xe đạp, đạp nhanh hơn 20%.' },
  gingerbread: { ic: '🍪', name: 'Bánh quy gừng', kind: 'food', n: 3, text: '3 chiếc. Cầm trên tay, giữ chuột trái để ăn.' },
  cocoa: { ic: '☕', name: 'Ca cao nóng', kind: 'food', n: 3, text: '3 cốc. Uống cho ấm rồi học tiếp.' },
  candycane: { ic: '🍭', name: 'Kẹo gậy Noel', kind: 'food', n: 3, text: '3 chiếc, vị bạc hà.' },
};
const RIDDLES = [
  ['Bông tuyết thường có mấy cánh?', ['5 cánh', '6 cánh', '8 cánh'], 1, 'Phân tử nước đóng băng theo mạng tinh thể lục giác nên bông tuyết có đối xứng 6 cánh.'],
  ['Vì sao người ta rắc muối lên đường có tuyết?', ['Muối làm nóng tuyết', 'Muối hạ nhiệt độ đông đặc của nước', 'Muối làm đường nhám hơn'], 1, 'Nước muối đông đặc ở nhiệt độ thấp hơn 0 °C nên băng tan ra.'],
  ['Ở Úc, lễ Giáng sinh rơi vào mùa nào?', ['Mùa đông', 'Mùa thu', 'Mùa hè'], 2, 'Nam bán cầu có mùa ngược với Bắc bán cầu: tháng 12 là mùa hè.'],
  ['Băng nổi trên mặt nước vì…', ['khối lượng riêng của băng nhỏ hơn nước', 'băng lạnh hơn nước', 'băng cứng hơn nước'], 0, 'Nước nở ra khi đông đặc, nên khối lượng riêng của băng nhỏ hơn (khoảng 0,92 g/cm³).'],
  ['“Merry Christmas”: từ “merry” gần nghĩa nhất với từ nào?', ['marry', 'joyful', 'quiet'], 1, 'merry = joyful = vui vẻ; còn “marry” là kết hôn.'],
  ['Có 12 bạn, mỗi bạn tặng mỗi bạn khác đúng một món quà. Có tất cả bao nhiêu món quà?', ['66', '132', '144'], 1, 'Mỗi người tặng 11 món: 12 × 11 = 132 (chỉnh hợp chập 2 của 12).'],
  ['Cây thông thuộc nhóm thực vật nào?', ['Hạt trần', 'Hạt kín', 'Dương xỉ'], 0, 'Hạt thông nằm lộ trên các vảy của nón, không có quả bao bọc: đó là cây Hạt trần.'],
  ['Ở Hà Nội, ngày nào có thời gian ban ngày ngắn nhất trong năm?', ['Khoảng 22/6', 'Khoảng 23/9', 'Khoảng 22/12'], 2, 'Đó là ngày Đông chí của Bắc bán cầu, khi Mặt Trời chiếu thẳng góc ở chí tuyến Nam.'],
  ['Tung một đồng xu cân đối 3 lần. Xác suất để cả 3 lần đều ngửa là bao nhiêu?', ['1/3', '1/6', '1/8'], 2, 'Các lần tung độc lập: (1/2)³ = 1/8.'],
  ['Bỏ vỏ trứng vào giấm thấy sủi bọt. Khí thoát ra là gì?', ['O₂', 'CO₂', 'H₂'], 1, 'Vỏ trứng chủ yếu là CaCO₃, tác dụng với axit axetic tạo ra khí CO₂.'],
  ['Trong tế bào nhân thực, bào quan nào tạo ra phần lớn ATP?', ['Ti thể', 'Ribôxôm', 'Bộ máy Gôngi'], 0, 'Phần lớn ATP của hô hấp hiếu khí được tạo ra ở màng trong ti thể.'],
  ['Chọn câu đúng ngữ pháp:', ['If it snows, we will build a snowman.', 'If it will snow, we build a snowman.', 'If it snowed, we will build a snowman.'], 0, 'Câu điều kiện loại 1: If + hiện tại đơn, will + động từ nguyên mẫu.'],
  ['Một xe trượt đi 120 km trong 1,5 giờ. Tốc độ trung bình là…', ['80 km/h', '90 km/h', '180 km/h'], 0, 'v = s : t = 120 : 1,5 = 80 km/h.'],
  ['Ai là tác giả của “Truyện Kiều”?', ['Nguyễn Trãi', 'Nguyễn Du', 'Hồ Xuân Hương'], 1, 'Nguyễn Du viết “Truyện Kiều” (Đoạn trường tân thanh) gồm 3254 câu thơ lục bát.'],
  ['Chiến dịch “Hà Nội – Điện Biên Phủ trên không” diễn ra vào tháng 12 năm nào?', ['1954', '1968', '1972'], 2, 'Chiến dịch kéo dài 12 ngày đêm, từ 18 đến 29/12/1972.'],
  ['Số nào là số nguyên tố?', ['51', '53', '57'], 1, '51 = 3 × 17 và 57 = 3 × 19, còn 53 chỉ chia hết cho 1 và chính nó.'],
  ['Bạn kéo một hộp quà chuyển động thẳng đều trên sàn. Hợp lực tác dụng lên hộp…', ['bằng 0', 'cùng hướng chuyển động', 'ngược hướng chuyển động'], 0, 'Chuyển động thẳng đều thì gia tốc bằng 0, nên theo định luật II Newton hợp lực bằng 0.'],
  ['Trong Excel hoặc Google Trang tính, hàm nào tính trung bình cộng?', ['SUM', 'AVERAGE', 'COUNT'], 1, 'AVERAGE tính trung bình cộng; SUM tính tổng; COUNT đếm số ô chứa số.'],
];

// ------------------------------------------------------------------ what the player owns
export const bagOf = (settings) => { const b = (settings.gifts ||= {}); b.own ||= {}; b.on ||= {}; return b; };
export function giveGift(settings) {
  const b = bagOf(settings), all = Object.keys(GIFTS), fresh = all.filter(id => !b.own[id]), from = fresh.length && Math.random() < 0.75 ? fresh : all.filter(id => GIFTS[id].kind === 'food');
  const id = from[Math.floor(Math.random() * from.length)];
  b.own[id] = (b.own[id] || 0) + (GIFTS[id].n || 1);
  return id;
}

// ------------------------------------------------------------------ windows
let order = [];
function nextQuestion(ctx) {
  const list = Math.random() < 0.4 ? (ctx.questions?.() || []).filter(q => q.type === 'single' && q.choices?.length) : [];
  if (list.length) {
    const q = list[Math.floor(Math.random() * list.length)];
    return { q, html: renderRich(q.prompt), opts: q.choices.map(c => renderRich(c.text)), right: (i) => isCorrect(q, answerKey(q, q.choices[i].id)), answer: renderRich(describeAnswer(q)), why: (q.solution?.steps || []).map(renderRich).join('<br>') };
  }
  if (!order.length) order = RIDDLES.map((_, i) => i).sort(() => Math.random() - 0.5);
  const [q, opts, ok, why] = RIDDLES[order.pop()];
  return { html: `<h3>${esc(q)}</h3>`, opts: opts.map(esc), right: (i) => i === ok, answer: esc(opts[ok]), why: esc(why) };
}
const picture = (id) => (GIFTS[id].kind === 'food' ? `<img src="${foodThumb(id)}" alt="">` : GIFTS[id].ic);

export function openSanta(ctx) {
  const el = modal('santaModal', 'Sự kiện Giáng sinh', '🎅 Ông già Noel'), body = el.querySelector('.act-body');
  const home = (html = '<p>Ho ho ho! Trả lời đúng một câu hỏi là ông tặng em một món quà dùng được thật trong trường.</p>') => {
    body.innerHTML = `<div class="santa-box">${html}</div><div class="santa-acts"><button class="btn primary" data-q>🧠 Trả lời để nhận quà</button><button class="btn" data-bag>🎁 Túi quà của em</button></div>`;
    body.querySelector('[data-q]').onclick = quiz;
    body.querySelector('[data-bag]').onclick = () => { el.classList.add('hidden'); ctx.bag(); };
  };
  const quiz = () => {
    const q = nextQuestion(ctx);
    body.innerHTML = `<div class="santa-box">${q.html}</div><div class="santa-opts">${q.opts.map((o, i) => `<button class="btn" data-i="${i}">${o}</button>`).join('')}</div>`;
    for (const b of body.querySelectorAll('[data-i]')) b.onclick = () => {
      if (!q.right(+b.dataset.i)) { ctx.onWrong(); home(`<div class="santa-ic">🤔</div><h3>Chưa đúng, nên chưa có quà</h3><p>Đáp án: <b>${q.answer}</b></p><p>${q.why}</p><p>Thử câu khác nhé!</p>`); return; }
      const id = ctx.onRight(), g = GIFTS[id]; ctx.reward?.(q.q || { difficulty: 1, type: 'boolean' });
      body.innerHTML = `<div class="santa-box"><div class="santa-ic">${picture(id)}</div><h3>Đúng rồi! Em được tặng: ${g.name}</h3><p>${g.text}</p><p class="muted">${q.why}</p></div><div class="santa-acts"><button class="btn primary" data-use>${label(id, ctx)}</button><button class="btn" data-q>🧠 Câu tiếp theo</button><button class="btn" data-bag>🎁 Túi quà</button></div>`;
      body.querySelector('[data-use]').onclick = () => { ctx.use(id); if (g.kind === 'food') { el.classList.add('hidden'); ctx.onClose?.(); } else body.querySelector('[data-use]').textContent = label(id, ctx); };
      body.querySelector('[data-q]').onclick = quiz;
      body.querySelector('[data-bag]').onclick = () => { el.classList.add('hidden'); ctx.bag(); };
    };
  };
  home(); show(el, ctx);
}
const label = (id, ctx) => { const g = GIFTS[id], on = ctx.isOn(id); return g.kind === 'food' ? '🍽️ Lấy ra ăn' : g.kind === 'power' ? (on ? 'Cất đi' : 'Dùng') : on ? 'Cởi ra' : 'Mặc vào'; };

export function openBag(ctx) {
  const el = modal('bagModal', 'Quà Noel của bạn', '🎁 Túi quà'), body = el.querySelector('.act-body');
  const draw = () => {
    const own = ctx.bagData().own, ids = Object.keys(GIFTS);
    body.innerHTML = `<div class="bag">${ids.map(id => { const g = GIFTS[id], n = own[id] || 0; return `<div class="bag-it${n ? '' : ' none'}${n && ctx.isOn(id) ? ' on' : ''}"><div class="bag-ic">${n ? picture(id) : '❔'}</div><b>${n ? g.name : 'Chưa có'}</b><small>${n ? g.text : 'Trả lời đúng câu hỏi của ông già Noel'}</small>${n ? `<button class="btn" data-id="${id}">${label(id, ctx)}${g.kind === 'food' ? ` (còn ${n})` : ''}</button>` : ''}</div>`; }).join('')}</div>`;
    for (const b of body.querySelectorAll('[data-id]')) b.onclick = () => { const id = b.dataset.id; ctx.use(id); if (GIFTS[id].kind === 'food') { el.classList.add('hidden'); ctx.onClose?.(); } else draw(); };
  };
  draw(); show(el, ctx);
}
