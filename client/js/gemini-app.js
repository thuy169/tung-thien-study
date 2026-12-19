// "Gemini" app on the IT-room computers and on the phone: a chat with Gemini through the game server
// (server.js askAssistant, needs GEMINI_API_KEY on the host). Without it, a small offline helper answers.
// One conversation list shared by the computer and the phone, kept in localStorage.
import { renderRich } from './mathtext.js';
import { solveMath, molarMass, kbSearch } from './tutor.js';

const KEY = 'tt.gemini.v1';
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const SUGGEST = [
  ['📐', 'Giải giúp mình phương trình x² − 5x + 6 = 0 từng bước'],
  ['🧪', 'Cân bằng phương trình Fe + O₂ → Fe₃O₄ và giải thích cách làm'],
  ['📝', 'Lập dàn ý bài văn nghị luận về lòng biết ơn'],
  ['🌏', 'Tóm tắt nguyên nhân và ý nghĩa Cách mạng tháng Tám 1945'],
  ['💻', 'Viết chương trình Python kiểm tra số nguyên tố'],
  ['🇬🇧', 'Phân biệt thì hiện tại hoàn thành và quá khứ đơn, cho ví dụ'],
];

// ---------------------------------------------------------------- storage
function load() {
  try { const d = JSON.parse(localStorage.getItem(KEY)); if (d && Array.isArray(d.chats)) return d; } catch { /* reset */ }
  return { chats: [], cur: null };
}
const db = load();
function save() {
  db.chats = db.chats.slice(0, 30);
  for (const c of db.chats) c.msgs = c.msgs.slice(-40);
  try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { /* full */ }
}
let busy = false;                  // one question at a time, shared by every open view
const views = new Set();           // render functions of the mounted views
const redraw = () => views.forEach(r => r());
const current = () => db.chats.find(c => c.id === db.cur) || null;
function newChat() { const c = { id: Date.now().toString(36), title: 'Cuộc trò chuyện mới', msgs: [], t: Date.now() }; db.chats.unshift(c); db.cur = c.id; save(); return c; }

// ---------------------------------------------------------------- markdown (blocks) + KaTeX (inline via renderRich)
function inline(s) {
  const parts = String(s).split(/(`[^`\n]+`)/g);
  return parts.map(p => {
    if (/^`[^`]+`$/.test(p)) return `<code>${esc(p.slice(1, -1))}</code>`;
    const links = [];
    const t = p.replace(/\[([^\]\n]+)\]\((https?:\/\/[^)\s]+)\)/g, (_, a, u) => { links.push([a, u]); return `\u0001${links.length - 1}\u0001`; });
    return renderRich(t).replace(/\u0001(\d+)\u0001/g, (_, i) => `<a href="${esc(links[i][1])}" target="_blank" rel="noopener noreferrer">${esc(links[i][0])}</a>`);
  }).join('');
}
export function markdown(src) {
  const lines = String(src ?? '').replace(/\r/g, '').split('\n');
  let out = '', i = 0;
  const para = [];
  const flush = () => { if (para.length) { out += `<p>${inline(para.join('\n'))}</p>`; para.length = 0; } };
  while (i < lines.length) {
    const l = lines[i];
    let m;
    if ((m = l.match(/^\s*```\s*([\w+#-]*)/))) {           // code block
      flush(); const body = []; i++;
      while (i < lines.length && !/^\s*```/.test(lines[i])) body.push(lines[i++]);
      i++;
      out += `<div class="cl-code"><div class="cl-code-h"><span>${esc(m[1] || 'code')}</span><button data-copy>Sao chép</button></div><pre><code>${esc(body.join('\n'))}</code></pre></div>`;
      continue;
    }
    if (/^\s*\$\$\s*$/.test(l)) {                            // multi-line display math
      flush(); const body = []; i++;
      while (i < lines.length && !/^\s*\$\$\s*$/.test(lines[i])) body.push(lines[i++]);
      i++; out += `<div class="cl-math">${renderRich('$$' + body.join(' ') + '$$')}</div>`; continue;
    }
    if ((m = l.match(/^(#{1,4})\s+(.*)/))) { flush(); const h = Math.min(4, m[1].length + 2); out += `<h${h}>${inline(m[2])}</h${h}>`; i++; continue; }
    if (/^\s*(---|\*\*\*|___)\s*$/.test(l)) { flush(); out += '<hr>'; i++; continue; }
    if (/^\s*\|.*\|\s*$/.test(l) && i + 1 < lines.length && /^\s*\|?\s*:?-{2,}/.test(lines[i + 1])) {   // table
      flush();
      const row = (r) => r.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim());
      const head = row(l); i += 2; const body = [];
      while (i < lines.length && /^\s*\|.*\|\s*$/.test(lines[i])) body.push(row(lines[i++]));
      out += `<div class="cl-table"><table><thead><tr>${head.map(c => `<th>${inline(c)}</th>`).join('')}</tr></thead><tbody>${body.map(r => `<tr>${r.map(c => `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
      continue;
    }
    if (/^\s*>\s?/.test(l)) {
      flush(); const body = [];
      while (i < lines.length && /^\s*>\s?/.test(lines[i])) body.push(lines[i++].replace(/^\s*>\s?/, ''));
      out += `<blockquote>${inline(body.join('\n'))}</blockquote>`; continue;
    }
    if (/^\s*([-*+]|\d+[.)])\s+/.test(l)) {                  // list (one level, nested items indented)
      flush(); const ordered = /^\s*\d/.test(l), items = [];
      while (i < lines.length && (/^\s*([-*+]|\d+[.)])\s+/.test(lines[i]) || (/^\s{2,}\S/.test(lines[i]) && items.length))) {
        const x = lines[i++];
        const mm = x.match(/^(\s*)([-*+]|\d+[.)])\s+(.*)/);
        if (mm && mm[1].length < 2) items.push(mm[3]); else items[items.length - 1] += '\n' + x.trim();
      }
      const tag = ordered ? 'ol' : 'ul';
      out += `<${tag}>${items.map(x => `<li>${inline(x)}</li>`).join('')}</${tag}>`; continue;
    }
    if (!l.trim()) { flush(); i++; continue; }
    para.push(l); i++;
  }
  flush();
  return out;
}

// ---------------------------------------------------------------- offline helper (no API key on the server)
function offline(text) {
  const s = solveMath(text) || molarMass(text);
  const k = !s && kbSearch('toan', text);
  const body = s || (k ? (typeof k === 'string' ? k : k.a) : null);
  return (body ? body + '\n\n' : '') + '> ⚠️ **Gemini chưa được bật trên máy chủ**, nên đây là câu trả lời của trợ lý ngoại tuyến (chỉ giải phương trình, tính khối lượng mol và tra vài kiến thức cơ bản).\n>\n> Quản trị viên bật Gemini bằng cách đặt biến `GEMINI_API_KEY` trên Render (xem file GIAO-VIEN.md). Khi đó mọi câu hỏi đều được trả lời đầy đủ.';
}
const ERR = {
  busy: 'Bạn hỏi hơi nhanh hoặc hôm nay trường đã dùng hết lượt hỏi Gemini. Đợi một lát rồi thử lại nhé.',
  fail: 'Không kết nối được tới Gemini lúc này. Thử lại sau ít phút nhé.',
  timeout: 'Gemini trả lời quá lâu nên đã hết thời gian chờ. Bạn thử hỏi ngắn gọn hơn nhé.',
  empty: 'Gemini không đưa ra câu trả lời. Bạn thử hỏi lại theo cách khác nhé.',
  offline: 'Bạn đang chơi ngoại tuyến (chưa kết nối máy chủ).',
};

// ---------------------------------------------------------------- the app
/**
 * Mount the app into `host`. ctx: { ai(): bool, askGemini(hist) → Promise<{text,sources}|{err}>, compact?: bool, audio? }
 * Returns { focus(), dispose() }.
 */
export function mountGemini(host, ctx) {
  const compact = !!ctx.compact;
  let side = !compact;
  host.classList.add('cl-app'); host.classList.toggle('cl-compact', compact);

  const render = () => {
    const c = current();
    const on = ctx.ai?.();
    const msgs = c?.msgs || [];
    host.innerHTML = `
      ${side ? `<aside class="cl-side"><button class="cl-new" data-new>＋ Cuộc trò chuyện mới</button>
        <div class="cl-hist">${db.chats.map(x => `<div class="cl-hrow ${x.id === db.cur ? 'on' : ''}"><button data-open="${x.id}">${esc(x.title)}</button><button class="cl-del" data-del="${x.id}" title="Xóa">✕</button></div>`).join('') || '<div class="cl-muted">Chưa có cuộc trò chuyện nào</div>'}</div>
        <div class="cl-status ${on ? 'on' : ''}">${on ? '● Gemini đang hoạt động' : '○ Chế độ ngoại tuyến'}</div></aside>` : ''}
      <section class="cl-main">
        <header class="cl-top">${compact ? `<button class="cl-ico" data-side title="Lịch sử">☰</button>` : ''}<span class="cl-logo">✦</span><b>Gemini</b><span class="cl-model">${on ? 'AI' : 'ngoại tuyến'}</span><span class="cl-grow"></span>${compact ? '<button class="cl-ico" data-new title="Mới">＋</button>' : ''}</header>
        <div class="cl-log" id="clLog">${msgs.length ? msgs.map(m => m.role === 'user'
          ? `<div class="cl-msg user"><div class="cl-bub">${esc(m.content).replace(/\n/g, '<br>')}</div></div>`
          : `<div class="cl-msg bot"><span class="cl-av">✦</span><div class="cl-md">${markdown(m.content)}${(m.sources || []).length ? `<div class="cl-src"><b>Nguồn:</b> ${m.sources.map((s, k) => `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${k + 1}. ${esc(s.title)}</a>`).join('')}</div>` : ''}${m.err ? '' : `<div class="cl-act"><button data-copymsg title="Sao chép">⧉ Sao chép</button></div>`}</div></div>`).join('')
          : `<div class="cl-hello"><div class="cl-big">✦</div><h2>Chào ${esc(ctx.name?.() || 'bạn')}, hôm nay mình giúp gì nhé?</h2>
             <div class="cl-sug">${SUGGEST.map(([e, t]) => `<button data-sug="${esc(t)}"><span>${e}</span>${esc(t)}</button>`).join('')}</div></div>`}
          ${busy ? '<div class="cl-msg bot"><span class="cl-av spin">✦</span><div class="cl-think">Gemini đang suy nghĩ<span>.</span><span>.</span><span>.</span></div></div>' : ''}
        </div>
        <form class="cl-form" id="clForm"><textarea id="clIn" rows="1" placeholder="Hỏi Gemini bất cứ điều gì… (Enter để gửi, Shift+Enter xuống dòng)" ${busy ? 'disabled' : ''}></textarea><button class="cl-send" ${busy ? 'disabled' : ''} title="Gửi">↑</button></form>
        <div class="cl-foot">Đây là AI, không phải người thật, và có thể mắc lỗi. Đừng nhập thông tin cá nhân (họ tên, số điện thoại, địa chỉ, mật khẩu).</div>
      </section>`;
    const log = host.querySelector('#clLog'); log.scrollTop = log.scrollHeight;
    // copy buttons need the raw text
    host.querySelectorAll('[data-copymsg]').forEach((b, k) => { b.dataset.k = k; });
  };

  const send = async (text) => {
    text = String(text || '').trim(); if (!text || busy) return;
    const c = current() || newChat();
    if (!c.msgs.length) c.title = text.replace(/\s+/g, ' ').slice(0, 42);
    c.msgs.push({ role: 'user', content: text }); c.t = Date.now(); save();
    busy = true; redraw();
    let reply;
    if (!ctx.ai?.()) reply = { content: offline(text) };
    else {
      const hist = c.msgs.filter(m => !m.err).map(m => ({ role: m.role, content: m.content }));
      const r = await ctx.askGemini(hist);
      reply = r.text ? { content: r.text, sources: r.sources } : r.err === 'off' ? { content: offline(text) } : { content: '⚠️ ' + (ERR[r.err] || ERR.fail), err: true };
    }
    c.msgs.push({ role: 'assistant', ...reply }); save();
    busy = false; redraw(); host.querySelector('#clIn')?.focus();
  };

  const onClick = (e) => {
    const t = e.target.closest('button'); if (!t || !host.contains(t)) return;
    if (t.dataset.new !== undefined) { const c = current(); if (!c || c.msgs.length) newChat(); if (compact) side = false; render(); return; }
    if (t.dataset.side !== undefined) { side = !side; render(); return; }
    if (t.dataset.open) { db.cur = t.dataset.open; save(); if (compact) side = false; render(); return; }
    if (t.dataset.del) { db.chats = db.chats.filter(c => c.id !== t.dataset.del); if (db.cur === t.dataset.del) db.cur = db.chats[0]?.id || null; save(); render(); return; }
    if (t.dataset.sug) { send(t.dataset.sug); return; }
    if (t.dataset.copy !== undefined) { navigator.clipboard?.writeText(t.closest('.cl-code').querySelector('code').textContent); t.textContent = 'Đã chép ✓'; return; }
    if (t.dataset.copymsg !== undefined) {
      const bots = (current()?.msgs || []).filter(m => m.role === 'assistant' && !m.err);
      navigator.clipboard?.writeText(bots[+t.dataset.k]?.content || ''); t.textContent = 'Đã chép ✓'; return;
    }
  };
  const onSubmit = (e) => { if (e.target.id !== 'clForm') return; e.preventDefault(); send(host.querySelector('#clIn').value); };
  const onKey = (e) => {
    if (e.target.id !== 'clIn') return;
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(e.target.value); }
  };
  const onInput = (e) => { if (e.target.id === 'clIn') { e.target.style.height = 'auto'; e.target.style.height = Math.min(160, e.target.scrollHeight) + 'px'; e.target.style.overflowY = e.target.scrollHeight > 160 ? 'auto' : 'hidden'; } };
  host.addEventListener('click', onClick); host.addEventListener('submit', onSubmit);
  host.addEventListener('keydown', onKey); host.addEventListener('input', onInput);
  render(); views.add(render);
  return {
    focus: () => host.querySelector('#clIn')?.focus(),
    dispose: () => { views.delete(render); host.removeEventListener('click', onClick); host.removeEventListener('submit', onSubmit); host.removeEventListener('keydown', onKey); host.removeEventListener('input', onInput); host.classList.remove('cl-app', 'cl-compact'); },
  };
}
