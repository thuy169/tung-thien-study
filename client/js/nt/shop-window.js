// A small shop window for trades that have no list of their own in streetshops.js (the fish noodle shop), and the talks at the counter of the bank.
import { modal, show } from '../rooms.js';
import { foodThumb } from '../foodart.js';
import { sanitizeTray } from '../food.js';

/** o = { id, sign, color, hello, goods: [{ icon, name, price, food: [food ids] | null }] }; things without food go into the bag. ctx: placeCtx of main.js. */
export function openCounter(o, ctx) {
  const el = modal('ntShopModal', `${o.place || 'NGÃ TƯ VIỆN 105'} · 💰 Ví: ${ctx.vnd(ctx.money())}`, o.sign, 'shop-modal'), body = el.querySelector('.act-body'), sel = new Set(), bag = ctx.goods(), esc = ctx.esc;
  body.className = 'act-body shop-body'; body.style.setProperty('--shop', o.color); const close = () => { el.classList.add('hidden'); ctx.onClose?.(); };
  body.innerHTML = `<p class="muted small">“${esc(o.hello)}”</p><div class="sh-grid">${o.goods.map((g, i) => `<button class="sh-item" data-i="${i}">${g.food ? `<img src="${foodThumb(g.food[0])}" alt="">` : `<span style="font-size:40px;line-height:64px;opacity:1">${g.icon}</span>`}<b>${esc(g.name)}</b><span>${ctx.vnd(g.price)}${bag[g.name] ? ` · đã có ${bag[g.name]}` : ''}</span></button>`).join('')}</div>
    <div class="sh-foot" style="position:sticky;bottom:-20px;background:#171c2b;padding:10px 0 20px"><span class="sh-total">Chưa chọn món</span><button class="btn primary" data-buy disabled>Mua</button></div>`;
  const got = () => [...sel].map(i => o.goods[i]), foods = (l) => l.flatMap(g => g.food || []), sum = () => got().reduce((n, g) => n + g.price, 0), buy = body.querySelector('[data-buy]');
  body.querySelectorAll('[data-i]').forEach(b => b.onclick = () => {
    const i = +b.dataset.i; if (sel.has(i)) sel.delete(i); else { const f = foods([...got(), o.goods[i]]); if (sanitizeTray(f).length < f.length) { ctx.toast('Khay chỉ để vừa một món chính, hai món mặn và một đồ uống. Em bỏ bớt món cùng loại nhé.'); return; } sel.add(i); }
    b.classList.toggle('on', sel.has(i)); ctx.audio?.click?.(); body.querySelector('.sh-total').textContent = sel.size ? `${got().map(g => g.name).join(', ')} – ${ctx.vnd(sum())}` : 'Chưa chọn món'; buy.disabled = !sel.size;
  });
  buy.onclick = () => { const l = got(), names = l.map(g => g.name).join(', '); if (!l.length || !ctx.pay(sum(), names)) return; const keep = l.filter(g => !g.food).map(g => g.name), f = foods(l); if (keep.length) { ctx.addGoods(keep); ctx.toast(`🛍️ Đã mua: <b>${esc(keep.join(', '))}</b>.`, 'ok', 5000); } close(); if (f.length) ctx.eat(f, names); };
  show(el, ctx);
}

export const BUN_CA = { sign: 'Bún cá', color: '#1f6a86', hello: 'Em ăn bún cá rán hay bún cá chấm? Cá rán giòn, vừa vớt ra đấy!', goods: [
  { icon: '🍜', name: 'Bún cá rán giòn', price: 35000, food: ['bun', 'fish'] }, { icon: '🐟', name: 'Đĩa cá rán thêm', price: 20000, food: ['fish'] }, { icon: '🍲', name: 'Canh cá chua', price: 25000, food: ['sour'] }, { icon: '🥬', name: 'Rau sống', price: 5000, food: ['cabbage'] }, { icon: '🥒', name: 'Dưa chuột', price: 5000, food: ['cucumber'] },
  { icon: '🧋', name: 'Trà đá', price: 3000, food: ['tea'] }, { icon: '🍹', name: 'Nước cam', price: 15000, food: ['oj'] }, { icon: '🫙', name: 'Chả cá mang về (hộp)', price: 60000, food: null },
] };

/** The bank only explains: no money moves here, nothing about real accounts is asked. */
export const BANK = {
  save: ['Tiết kiệm là gì?', '<p>Gửi tiết kiệm là cho ngân hàng giữ tiền trong một thời gian. Ngân hàng trả thêm cho mình một khoản gọi là <b>tiền lãi</b>.</p><p><b>Ví dụ:</b> gửi 1.000.000đ, lãi 5% một năm. Sau một năm nhận về 1.000.000 + 1.000.000 × 5% = <b>1.050.000đ</b>.</p><p>Muốn mua một món đồ lớn, em hãy chia nhỏ: để dành mỗi tuần một ít là tới đích.</p>'],
  card: ['Thẻ ngân hàng và mã PIN', '<p>Mã PIN là chìa khóa của thẻ. <b>Không nói cho ai</b>, không viết lên thẻ, che tay khi bấm mã.</p><p>Mất thẻ thì gọi ngay cho ngân hàng để khóa thẻ. Ở nước ta, bạn từ 15 tuổi có thể tự đứng tên mở thẻ, nhỏ hơn thì cần bố mẹ đi cùng.</p><p class="muted small">Phòng giao dịch trong trò chơi chỉ để tìm hiểu, không hỏi thông tin thật của em.</p>'],
  atm: ['Cây rút tiền tự động', '<ol><li>Nhìn quanh xem khe thẻ và bàn phím có gì lạ không.</li><li>Đưa thẻ vào, lấy tay che rồi mới bấm mã PIN.</li><li>Nhận tiền, <b>nhận lại thẻ</b>, rồi mới rời đi.</li></ol><p>Ai nhắn tin hoặc gọi điện xin mã PIN, mã OTP đều là lừa đảo. Hãy tắt máy và báo cho người lớn.</p><p class="muted small">Cây ATM này chỉ để xem, không rút được tiền trong trò chơi.</p>'],
};
