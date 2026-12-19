// Google app for the IT-room computers and the phone. Google does not allow its results page inside another page,
// so results open in a new browser tab (SafeSearch on); short Wikipedia summaries are shown inside the game.
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const G = 'https://www.google.com/search?safe=active&hl=vi&q=';
const KINDS = [
  ['all', '🔎', 'Tất cả', (q) => G + q], ['img', '🖼️', 'Hình ảnh', (q) => G + q + '&udm=2'], ['vid', '▶️', 'Video', (q) => G + q + '&udm=7'],
  ['news', '📰', 'Tin tức', (q) => G + q + '&tbm=nws'], ['map', '🗺️', 'Bản đồ', (q) => 'https://www.google.com/maps/search/?api=1&query=' + q],
  ['scholar', '🎓', 'Học thuật', (q) => 'https://scholar.google.com/scholar?hl=vi&q=' + q], ['tr', '🌐', 'Dịch', (q) => 'https://translate.google.com/?sl=auto&tl=vi&op=translate&text=' + q],
];
const LOGO = [...'Google'].map((c, i) => `<i style="color:${['#4285f4', '#ea4335', '#fbbc05', '#4285f4', '#34a853', '#ea4335'][i]}">${c}</i>`).join('');
const SUGGEST = ['Định luật Ôm', 'Chiến thắng Điện Biên Phủ', 'Làng cổ Đường Lâm', 'Quang hợp'];
const st = { q: '', kind: 'all', state: 'home', items: [] };   // kept while the page is open

export function googleUrl(q, kind = 'all') {
  return (KINDS.find(k => k[0] === kind) || KINDS[0])[3](encodeURIComponent(q));
}
async function wiki(q) {
  const p = new URLSearchParams({ action: 'query', generator: 'search', gsrsearch: q, gsrlimit: '5', prop: 'extracts|info', inprop: 'url', exintro: '1', explaintext: '1', exsentences: '3', exlimit: 'max', format: 'json', origin: '*' });
  const r = await fetch('https://vi.wikipedia.org/w/api.php?' + p, { signal: AbortSignal.timeout(12000) });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return Object.values((await r.json()).query?.pages || {}).sort((a, b) => a.index - b.index)
    .map(x => ({ title: x.title, text: x.extract || '', url: String(x.fullurl || '') })).filter(x => x.url.startsWith('https://vi.wikipedia.org/'));
}

/** Returns { focus(), dispose() }. */
export function mountGoogle(host, ctx = {}) {
  let dead = false, run = 0;
  host.classList.add('gg-app'); host.classList.toggle('gg-compact', !!ctx.compact);
  const results = () => {
    if (st.state === 'home') return `<div class="gg-sug">${SUGGEST.map(s => `<button type="button" data-sug="${esc(s)}">${esc(s)}</button>`).join('')}</div>`;
    const link = `<a class="gg-open" href="${esc(googleUrl(st.q, st.kind))}" target="_blank" rel="noopener noreferrer">Mở kết quả Google cho “${esc(st.q)}” ↗</a>`;
    const body = st.state === 'load' ? '<p class="gg-note">Đang tìm trên Wikipedia…</p>'
      : st.state === 'err' ? '<p class="gg-note">Không tải được Wikipedia. Bấm nút trên để xem kết quả Google.</p>'
      : st.items.length ? `<p class="gg-note">Xem nhanh từ Wikipedia tiếng Việt (CC BY-SA)</p>` + st.items.map(x => `<article><a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${esc(x.title)}</a><p>${esc(x.text.length > 420 ? x.text.slice(0, 420) + '…' : x.text)}</p></article>`).join('')
      : '<p class="gg-note">Wikipedia không có bài phù hợp. Bấm nút trên để xem kết quả Google.</p>';
    return link + body;
  };
  const draw = () => {
    if (dead) return;
    host.querySelector('.gg-kinds').innerHTML = KINDS.map(([id, i, n]) => `<button type="button" data-kind="${id}" class="${st.kind === id ? 'on' : ''}">${i} ${n}</button>`).join('');
    host.querySelector('.gg-res').innerHTML = results();
    host.classList.toggle('gg-home', st.state === 'home');
  };
  host.innerHTML = `<div class="gg-logo" aria-label="Google">${LOGO}</div>
    <form class="gg-form"><input class="gg-in" type="search" maxlength="300" placeholder="Tìm trên Google…" aria-label="Từ khóa" autocomplete="off" value="${esc(st.q)}"><button class="gg-go">Tìm Google ↗</button><button type="button" class="gg-quick" data-quick>Xem nhanh</button></form>
    <div class="gg-kinds"></div><div class="gg-res"></div><div class="gg-foot">Google mở ở thẻ mới – quay lại thẻ này để chơi tiếp. Đừng tìm hay nhập mật khẩu, thông tin cá nhân.</div>`;
  const input = host.querySelector('.gg-in');
  const search = async (open) => {
    const q = input.value.trim(); if (!q) { input.focus(); return; }
    if (open) window.open(googleUrl(q, st.kind), '_blank', 'noopener,noreferrer');
    if (q === st.q && st.state === 'done') return;
    const my = ++run; st.q = q; st.state = 'load'; draw();
    let items = [], state = 'done';
    try { items = await wiki(q); } catch { state = 'err'; }
    if (my !== run) return;
    st.items = items; st.state = state; draw();
  };
  host.onsubmit = (e) => { e.preventDefault(); search(true); };
  host.onclick = (e) => {
    const t = e.target.closest('button'); if (!t) return;
    ctx.audio?.click?.();
    if (t.dataset.quick !== undefined) search(false);
    if (t.dataset.sug) { input.value = t.dataset.sug; search(false); }
    if (t.dataset.kind) { st.kind = t.dataset.kind; draw(); if (input.value.trim()) search(true); }
  };
  host.onkeydown = (e) => { if (e.key !== 'Escape') e.stopPropagation(); };
  if (st.state === 'load') st.state = 'home';
  draw();
  return { focus: () => input.focus(), dispose: () => { dead = true; run++; host.onsubmit = host.onclick = host.onkeydown = null; } };
}