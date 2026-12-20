// Cửa hàng trang phục + tủ đồ: mua một lần là của mình, sau đó thay ra mặc vào bao nhiêu lần cũng được.
import { modal, show } from './rooms.js';
import { SHOES } from './avatars.js';

const vnd = (n) => n.toLocaleString('vi-VN') + 'đ';
const esc = (s) => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/** [value, name, price]; the first one of every group is what everybody starts with. */
export const SLOTS = [
  { id: 'shirt', name: '👕 Áo', items: [['#f6f7f9', 'Trắng đồng phục', 0], ['#cfe3ff', 'Xanh nhạt', 80000], ['#ffd1dc', 'Hồng phấn', 80000], ['#fff1b8', 'Vàng kem', 80000], ['#2b2f38', 'Đen', 120000], ['#7a1f24', 'Đỏ đô', 120000], ['#1b6b3a', 'Xanh rêu', 120000], ['#27408b', 'Xanh dương đậm', 150000], ['#6a1b9a', 'Tím', 150000], ['#ef6c00', 'Cam', 150000]] },
  { id: 'pants', name: '👖 Quần / váy', items: [['#1e2747', 'Xanh tím than đồng phục', 0], ['#17181b', 'Đen', 90000], ['#c8b68e', 'Kaki be', 90000], ['#5a5f6b', 'Xám', 90000], ['#3a5a8c', 'Xanh jean', 120000], ['#f4f2ec', 'Trắng', 120000], ['#7a1f24', 'Đỏ đô', 120000]] },
  { id: 'shoes', name: '👟 Giày', items: [['default', 'Giày đi học', 0], ['white', 'Trắng', 150000], ['black', 'Đen đế trắng', 150000], ['navy', 'Xanh navy', 150000], ['red', 'Đỏ', 200000], ['pink', 'Hồng', 200000], ['green', 'Xanh lá', 200000], ['yellow', 'Vàng', 200000], ['brown', 'Nâu da', 200000]] },
  { id: 'hat', name: '🧢 Mũ', items: [['none', 'Không đội', 0], ['cap:#c62828', 'Lưỡi trai đỏ', 100000], ['cap:#1d4fbf', 'Lưỡi trai xanh', 100000], ['cap:#17181b', 'Lưỡi trai đen', 100000], ['cap:#f4f2ec', 'Lưỡi trai trắng', 100000], ['beanie:#7a1f24', 'Mũ len đỏ đô', 80000], ['beanie:#5a5f6b', 'Mũ len xám', 80000], ['beanie:#f2b632', 'Mũ len vàng', 80000], ['nonla', 'Nón lá', 60000]] },
  { id: 'glasses', name: '👓 Kính', items: [['none', 'Không đeo', 0], ['round', 'Kính gọng tròn', 90000], ['sun', 'Kính râm', 150000]] },
];
const swatch = (slot, v) => (slot === 'shoes' ? (SHOES[v]?.[0] || '#d8dbe2') : v === 'nonla' ? '#e6d3a3' : (v.match(/#[0-9a-f]{6}/i) || [''])[0]);

/** ctx: actCtx + { look(), setLook(look, previewOnly), owned(): string[], addOwned(ids), shot(): dataURL } */
export function openWardrobe(ctx) {
  const el = modal('wardrobeModal', 'CỬA HÀNG TRANG PHỤC · TỦ ĐỒ', 'Trang phục', 'wd-modal'), body = el.querySelector('.act-body');
  const L = ctx.look(), orig = {}, on = {}; let done = false;
  for (const s of SLOTS) orig[s.id] = on[s.id] = L[s.id] ?? s.items[0][0];
  const has = (slot, v) => { const it = SLOTS.find(s => s.id === slot).items.find(i => i[0] === v); return !it || !it[2] || orig[slot] === v || ctx.owned().includes(slot + ':' + v); };
  const toBuy = () => SLOTS.flatMap(s => (has(s.id, on[s.id]) ? [] : [[s.id, s.items.find(i => i[0] === on[s.id])]]));
  const changed = () => SLOTS.filter(s => on[s.id] !== orig[s.id]).map(s => s.id);
  const shot = () => requestAnimationFrame(() => requestAnimationFrame(() => { const img = body.querySelector('.wd-shot'), u = ctx.shot(); if (img && u) img.src = u; }));
  const draw = () => {
    const buy = toBuy(), cost = buy.reduce((a, [, it]) => a + it[2], 0), ch = changed();
    body.innerHTML = `<div class="wd"><div class="wd-side"><img class="wd-shot" alt="Nhân vật của bạn"><div class="muted small">💰 Ví: <b>${vnd(ctx.money())}</b></div></div>
      <div class="wd-list">${SLOTS.map(s => `<h4>${s.name}</h4><div class="wd-items">${s.items.map(([v, n, p]) => `<button class="wd-item ${on[s.id] === v ? 'on' : ''}" data-s="${s.id}" data-v="${esc(v)}"><i style="background:${swatch(s.id, v) || 'transparent'}">${swatch(s.id, v) ? '' : '✕'}</i><span>${esc(n)}</span><small>${!p ? 'Có sẵn' : has(s.id, v) ? 'Đã có' : vnd(p)}</small></button>`).join('')}</div>`).join('')}</div></div>
      <div class="sh-foot"><span class="sh-total">${buy.length ? `Mua ${buy.map(([, it]) => esc(it[1].toLowerCase())).join(', ')}: <b>${vnd(cost)}</b>` : ch.length ? 'Đồ đã có sẵn trong tủ, mặc không mất tiền.' : 'Bấm vào món đồ để mặc thử.'}</span>
        <span><button class="btn" data-undo ${ch.length ? '' : 'disabled'}>Mặc lại như cũ</button> <button class="btn primary" data-buy ${ch.length ? '' : 'disabled'}>${buy.length ? 'Mua và mặc' : 'Mặc'}</button></span></div>`;
    for (const b of body.querySelectorAll('.wd-item')) b.onclick = () => { on[b.dataset.s] = b.dataset.v; ctx.setLook({ [b.dataset.s]: b.dataset.v }, true); ctx.audio?.click?.(); draw(); };
    body.querySelector('[data-undo]').onclick = () => { Object.assign(on, orig); ctx.setLook(orig, true); draw(); };
    body.querySelector('[data-buy]').onclick = () => {
      if (cost && !ctx.pay(cost, 'trang phục')) return;
      ctx.addOwned(buy.map(([slot, it]) => slot + ':' + it[0]));
      ctx.setLook(Object.fromEntries(ch.map(k => [k, on[k]])));
      done = true; ctx.toast(buy.length ? `🛍️ Đã mua và mặc đồ mới (${vnd(cost)}). Mọi người đều thấy bộ đồ của bạn.` : '👕 Đã thay đồ.', 'ok');
      el.classList.add('hidden'); ctx.onClose?.();
    };
    shot();
  };
  // however the window gets closed (✕, Esc…): what was only tried on comes off again
  new MutationObserver((_, o) => { if (!el.classList.contains('hidden')) return; o.disconnect(); if (!done) ctx.setLook(orig, true); }).observe(el, { attributes: true, attributeFilter: ['class'] });
  show(el, ctx); draw();
}
