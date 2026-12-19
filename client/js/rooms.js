// Music room + STEM room activities: playable instruments (synthesised, heard by everyone nearby),
// robot programming puzzle, 3D printer and an electric-circuit bench.

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const midiHz = (n) => 440 * Math.pow(2, (n - 69) / 12);

// ================================================================ synth
const ksCache = new Map();
/** Karplus–Strong plucked string (guitar / đàn tranh), cached per note. */
function pluckBuffer(ctx, n, bright, decay) {
  const key = n + ':' + bright + ':' + decay;
  if (ksCache.has(key)) return ksCache.get(key);
  const sr = ctx.sampleRate, f = midiHz(n), len = Math.floor(sr * 2.2), buf = ctx.createBuffer(1, len, sr), d = buf.getChannelData(0);
  const P = Math.max(2, Math.round(sr / f)), ring = new Float32Array(P);
  for (let i = 0; i < P; i++) ring[i] = (Math.random() * 2 - 1) * (bright ? 1 : 0.7);
  let idx = 0, last = 0;
  for (let i = 0; i < len; i++) {
    const cur = ring[idx], nxt = ring[(idx + 1) % P];
    const v = decay * (bright ? 0.5 * (cur + nxt) : 0.45 * cur + 0.45 * nxt + 0.1 * last);
    last = cur; ring[idx] = v; d[i] = cur; idx = (idx + 1) % P;
  }
  ksCache.set(key, buf); return buf;
}
function env(ctx, g, t, peak, attack, dur) {
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
}
/** Play one note of an instrument. vol 0..1 (already including distance falloff). */
export function playNote(audio, kind, n, vol = 0.8) {
  audio.init?.();
  const ctx = audio.ctx; if (!ctx || vol <= 0.01) return;
  const out = audio.master, t = ctx.currentTime + 0.005;
  const osc = (type, f, peak, attack, dur, detune = 0) => {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = f; o.detune.value = detune;
    env(ctx, g, t, peak * vol, attack, dur); o.connect(g).connect(out); o.start(t); o.stop(t + dur + 0.05);
  };
  if (kind === 'piano') {
    const f = midiHz(n), dur = 1.6 + (72 - n) * 0.02;
    osc('triangle', f, 0.16, 0.005, dur); osc('sine', f * 2, 0.06, 0.005, dur * 0.6); osc('sine', f * 3, 0.025, 0.004, dur * 0.3); osc('sine', f, 0.05, 0.005, 0.08, 1200);
  } else if (kind === 'organ') {
    const f = midiHz(n); for (const [m, a] of [[1, 0.09], [2, 0.05], [4, 0.025], [0.5, 0.04]]) osc('sine', f * m, a, 0.03, 0.9);
  } else if (kind === 'xylo') {
    const f = midiHz(n); osc('sine', f, 0.22, 0.002, 0.55); osc('sine', f * 3.93, 0.06, 0.002, 0.15); osc('sine', f * 9.5, 0.02, 0.001, 0.05);
  } else if (kind === 'guitar' || kind === 'tranh') {
    const src = ctx.createBufferSource(), g = ctx.createGain(), lp = ctx.createBiquadFilter();
    src.buffer = pluckBuffer(ctx, n, kind === 'tranh', kind === 'tranh' ? 0.9985 : 0.996);
    lp.type = 'lowpass'; lp.frequency.value = kind === 'tranh' ? 5200 : 3200;
    g.gain.value = (kind === 'tranh' ? 0.5 : 0.42) * vol;
    if (kind === 'tranh') { // characteristic bend (nhấn) of the zither
      src.playbackRate.setValueAtTime(1, t + 0.25); src.playbackRate.linearRampToValueAtTime(1.03, t + 0.45); src.playbackRate.linearRampToValueAtTime(1, t + 0.7);
    }
    src.connect(lp).connect(g).connect(out); src.start(t);
  } else if (kind === 'drums') {
    const noise = (dur, type, freq, q, peak) => {
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      s.buffer = audio.whiteBuf; f.type = type; f.frequency.value = freq; f.Q.value = q;
      env(ctx, g, t, peak * vol, 0.001, dur); s.connect(f).connect(g).connect(out); s.start(t, Math.random() * 0.5, dur + 0.05);
    };
    const thump = (f0, f1, dur, peak) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); env(ctx, g, t, peak * vol, 0.002, dur); o.connect(g).connect(out); o.start(t); o.stop(t + dur + 0.05); };
    if (n === 0) thump(150, 45, 0.45, 0.8);                                     // trống cái (kick)
    if (n === 1) { thump(220, 160, 0.12, 0.35); noise(0.2, 'highpass', 1500, 0.7, 0.35); }   // trống lẫy (snare)
    if (n === 2) noise(0.06, 'highpass', 7000, 0.8, 0.25);                       // hi-hat đóng
    if (n === 3) noise(0.4, 'highpass', 6500, 0.8, 0.2);                         // hi-hat mở
    if (n === 4) thump(260, 180, 0.3, 0.5);                                       // tom cao
    if (n === 5) thump(150, 95, 0.4, 0.55);                                       // tom trầm
    if (n === 6) { noise(1.4, 'bandpass', 5200, 0.4, 0.22); noise(0.3, 'highpass', 9000, 0.6, 0.12); }   // cymbal crash
    if (n === 7) { for (const d of [0, 0.012, 0.025]) { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = audio.whiteBuf; f.type = 'bandpass'; f.frequency.value = 1300; f.Q.value = 1.2; env(ctx, g, t + d, 0.3 * vol, 0.001, 0.12); s.connect(f).connect(g).connect(out); s.start(t + d, Math.random() * 0.5, 0.2); } } // vỗ tay
  }
}

// ================================================================ modal helper
export function modal(id, eyebrow, title, extraClass = '') {
  let el = document.getElementById(id);
  if (!el) {
    el = document.createElement('div'); el.id = id; el.className = 'modal hidden ' + extraClass;
    el.innerHTML = `<div class="modal-card glass act-card"><header class="panel-head"><div><div class="eyebrow"></div><h2></h2></div><button class="icon-btn" data-x>✕</button></header><div class="act-body"></div></div>`;
    document.body.appendChild(el);
  }
  el.querySelector('.eyebrow').textContent = eyebrow; el.querySelector('h2').textContent = title;
  return el;
}
export function show(el, ctx) {
  el.classList.remove('hidden'); document.exitPointerLock?.(); ctx.onOpen?.();
  el.querySelector('[data-x]').onclick = () => { el.classList.add('hidden'); ctx.onClose?.(); };
}

// ================================================================ instruments
export const INSTRUMENTS = {
  piano: { name: 'Đàn piano', ui: 'keys', base: 60 },
  organ: { name: 'Đàn organ điện tử', ui: 'keys', base: 60 },
  xylo: { name: 'Đàn mộc cầm (xylophone)', ui: 'keys', base: 72 },
  tranh: { name: 'Đàn tranh', ui: 'tranh', base: 62 },
  guitar: { name: 'Đàn guitar', ui: 'guitar', base: 40 },
  drums: { name: 'Bộ trống jazz', ui: 'drums', base: 0 },
};
const WHITE_KEYS = ['KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG', 'KeyH', 'KeyJ', 'KeyK', 'KeyL', 'Semicolon', 'Quote'];
const BLACK_KEYS = { KeyW: 1, KeyE: 3, KeyT: 6, KeyY: 8, KeyU: 10, KeyO: 13, KeyP: 15 };
const WHITE_STEPS = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17];
const NAMES = ['Đô', 'Đô#', 'Rê', 'Rê#', 'Mi', 'Fa', 'Fa#', 'Son', 'Son#', 'La', 'La#', 'Si'];
const CHORDS = { C: [48, 52, 55, 60, 64], G: [43, 47, 50, 55, 59, 67], Am: [45, 52, 57, 60, 64], F: [41, 48, 53, 57, 60, 65], Dm: [50, 57, 62, 65], Em: [40, 47, 52, 55, 59, 64], E: [40, 47, 52, 56, 59, 64], A: [45, 52, 57, 61, 64], D: [50, 57, 62, 66] };
const DRUMS = [['Trống cái', 'KeyA'], ['Trống lẫy', 'KeyS'], ['Hi-hat', 'KeyD'], ['Hi-hat mở', 'KeyF'], ['Tom cao', 'KeyJ'], ['Tom trầm', 'KeyK'], ['Chũm chọe', 'KeyL'], ['Vỗ tay', 'Semicolon']];
// "Kìa con bướm vàng" (Vietnamese folk song) as [semitones from base, beats]
const SONG = [[0, 1], [2, 1], [4, 1], [0, 1], [0, 1], [2, 1], [4, 1], [0, 1], [4, 1], [5, 1], [7, 2], [4, 1], [5, 1], [7, 2],
  [7, 0.5], [9, 0.5], [7, 0.5], [5, 0.5], [4, 1], [0, 1], [7, 0.5], [9, 0.5], [7, 0.5], [5, 0.5], [4, 1], [0, 1], [0, 1], [-5, 1], [0, 2], [0, 1], [-5, 1], [0, 2]];
const TRANH = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28, 31, 33, 36];   // pentatonic strings (Rê – Mi – Fa# – La – Si)

let inst = null, octave = 0, songTimer = null;
export function openInstrument(kind, ctx) {
  const I = INSTRUMENTS[kind] || INSTRUMENTS.piano;
  inst = { kind, I, ctx };
  const el = modal('instModal', 'PHÒNG ÂM NHẠC', '🎵 ' + I.name, 'inst-modal');
  const body = el.querySelector('.act-body');
  const play = (n, v = 0.85) => { playNote(ctx.audio, kind, n, v); ctx.send?.(kind, n, v); };
  inst.play = play;
  if (I.ui === 'keys') {
    let keys = '';
    for (let o = 0; o < 2; o++) for (let s = 0; s < 12; s++) {
      const n = I.base + o * 12 + s, black = [1, 3, 6, 8, 10].includes(s);
      keys += `<button class="pk ${black ? 'black' : 'white'}" data-n="${n}" style="${black ? `left:${(o * 7 + [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6][s]) * (100 / 15) + 100 / 15 * 0.68}%` : ''}"><small>${NAMES[s]}</small></button>`;
    }
    keys += `<button class="pk white" data-n="${I.base + 24}"><small>Đô</small></button>`;
    body.innerHTML = `<div class="piano">${keys}</div>
      <div class="inst-tools"><span class="muted small">Bàn phím: <kbd>A</kbd>…<kbd>'</kbd> phím trắng · <kbd>W</kbd><kbd>E</kbd><kbd>T</kbd><kbd>Y</kbd><kbd>U</kbd><kbd>O</kbd><kbd>P</kbd> phím đen · <kbd>Z</kbd>/<kbd>X</kbd> đổi quãng tám</span>
      <span class="grow"></span><span class="oct">Quãng: <b id="octV">0</b></span><button class="btn small" data-song>▶ Đàn mẫu “Kìa con bướm vàng”</button></div>`;
  } else if (I.ui === 'tranh') {
    body.innerHTML = `<div class="tranh">${TRANH.map((s, i) => `<button class="str" data-n="${I.base + s}" style="--i:${i}"><i></i><small>${NAMES[(I.base + s) % 12]}</small></button>`).join('')}</div>
      <div class="inst-tools"><span class="muted small">Gảy dây bằng chuột (kéo ngang để vuốt nhiều dây) hoặc phím <kbd>1</kbd>…<kbd>8</kbd>, <kbd>Q</kbd>…<kbd>I</kbd>. Âm giai ngũ cung, có luyến nhấn đặc trưng.</span></div>`;
  } else if (I.ui === 'guitar') {
    body.innerHTML = `<div class="chords">${Object.keys(CHORDS).map((c, i) => `<button class="chord" data-chord="${c}"><b>${c}</b><small>phím ${i + 1}</small></button>`).join('')}</div>
      <div class="gstrings">${[40, 45, 50, 55, 59, 64].map((n, i) => `<button class="gs" data-n="${n}" style="--w:${3.2 - i * 0.4}px"><span>${['E', 'A', 'D', 'G', 'B', 'e'][i]}</span></button>`).join('')}</div>
      <div class="inst-tools"><span class="muted small">Bấm hợp âm để quạt (phím <kbd>1</kbd>…<kbd>9</kbd>), hoặc gảy từng dây buông.</span></div>`;
  } else {
    body.innerHTML = `<div class="drums">${DRUMS.map(([n, k], i) => `<button class="pad p${i}" data-n="${i}"><b>${n}</b><small>${k.replace('Key', '').replace('Semicolon', ';')}</small></button>`).join('')}</div>
      <div class="inst-tools"><span class="muted small">Đánh bằng chuột hoặc phím <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> <kbd>F</kbd> · <kbd>J</kbd> <kbd>K</kbd> <kbd>L</kbd> <kbd>;</kbd></span><span class="grow"></span><button class="btn small" data-beat>▶ Nhịp mẫu</button></div>`;
  }
  octave = 0;
  const flash = (n) => { const b = body.querySelector(`[data-n="${n}"]`); if (b) { b.classList.add('hit'); setTimeout(() => b.classList.remove('hit'), 140); } };
  inst.flash = flash;
  body.onpointerdown = (e) => {
    const b = e.target.closest('[data-n],[data-chord],[data-song],[data-beat]'); if (!b) return;
    if (e.target.hasPointerCapture?.(e.pointerId)) e.target.releasePointerCapture(e.pointerId);   // a finger may slide over several strings
    if (b.dataset.song !== undefined) { playSong(); return; }
    if (b.dataset.beat !== undefined) { playBeat(); return; }
    if (b.dataset.chord) { strum(b.dataset.chord); b.classList.add('hit'); setTimeout(() => b.classList.remove('hit'), 160); return; }
    const n = +b.dataset.n + (I.ui === 'keys' ? octave * 12 : 0); play(n); flash(+b.dataset.n);
  };
  body.onpointerover = (e) => { if (e.buttons && I.ui === 'tranh') { const b = e.target.closest('[data-n]'); if (b) { play(+b.dataset.n, 0.6); flash(+b.dataset.n); } } };
  show(el, ctx);
}
function strum(c) { CHORDS[c].forEach((n, i) => setTimeout(() => inst.play(n, 0.55), i * 22)); }
function playSong() {
  clearTimeout(songTimer); let t = 0; const beat = 380;
  for (const [s, d] of SONG) { const n = inst.I.base + s + octave * 12; songTimer = setTimeout(() => { if (!document.getElementById('instModal').classList.contains('hidden')) { inst.play(n); inst.flash(inst.I.base + s); } }, t); t += d * beat; }
}
function playBeat() {
  const pat = [[0, 2], [2], [1, 2], [2], [0, 2], [0, 2], [1, 2], [3]];
  for (let bar = 0; bar < 2; bar++) pat.forEach((hits, i) => setTimeout(() => hits.forEach(n => { inst.play(n, 0.8); inst.flash(n); }), (bar * 8 + i) * 230));
  setTimeout(() => { inst.play(6); inst.flash(6); }, 16 * 230);
}
document.addEventListener('keydown', (e) => {
  const el = document.getElementById('instModal');
  if (!inst || !el || el.classList.contains('hidden') || e.repeat) return;
  const I = inst.I;
  if (I.ui === 'keys') {
    if (e.code === 'KeyZ') { octave = Math.max(-2, octave - 1); el.querySelector('#octV').textContent = octave; return; }
    if (e.code === 'KeyX') { octave = Math.min(2, octave + 1); el.querySelector('#octV').textContent = octave; return; }
    const wi = WHITE_KEYS.indexOf(e.code);
    const s = wi >= 0 ? WHITE_STEPS[wi] : BLACK_KEYS[e.code];
    if (s !== undefined) { inst.play(I.base + s + octave * 12); inst.flash(I.base + s); e.preventDefault(); }
  } else if (I.ui === 'drums') {
    const i = DRUMS.findIndex(d => d[1] === e.code); if (i >= 0) { inst.play(i); inst.flash(i); e.preventDefault(); }
  } else if (I.ui === 'guitar') {
    const i = Number(e.key) - 1; const c = Object.keys(CHORDS)[i]; if (c) { strum(c); e.preventDefault(); }
  } else if (I.ui === 'tranh') {
    const row = ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7', 'Digit8', 'KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyT', 'KeyY', 'KeyU', 'KeyI'];
    const i = row.indexOf(e.code); if (i >= 0) { inst.play(I.base + TRANH[i]); inst.flash(I.base + TRANH[i]); e.preventDefault(); }
  }
});

// ================================================================ STEM: robot programming puzzle
const LEVELS = [
  { name: 'Làm quen', grid: ['.......', '.......', '.R...*.', '.......', '.......'], tip: 'Đi thẳng tới ngôi sao.' },
  { name: 'Rẽ góc', grid: ['.......', '.R..#..', '...#...', '...#*..', '.......'], tip: 'Rẽ để tránh tường.' },
  { name: 'Ziczac', grid: ['R#.....', '.#.#.#.', '.#.#.#.', '...#...', '##...#*'], tip: 'Dùng “Lặp lại” cho gọn.' },
  { name: 'Mê cung', grid: ['R..#...', '##.#.#.', '...#.#.', '.###.#.', '.....#*'], tip: 'Tìm đường dài nhất!' },
];
const CMD = { F: '⬆ Tiến', L: '↶ Rẽ trái', R: '↷ Rẽ phải' };
const rob = { level: 0, prog: [], running: false };
export function openRobot(ctx) {
  const el = modal('robotModal', 'PHÒNG STEM', '🤖 Lập trình robot', 'robot-modal');
  rob.ctx = ctx; renderRobot(el); show(el, ctx);
}
function renderRobot(el, state) {
  const L = LEVELS[rob.level];
  el.querySelector('.act-body').innerHTML = `<div class="rb">
    <div><canvas id="rbCanvas" width="420" height="300"></canvas>
      <div class="muted small">Màn ${rob.level + 1}/${LEVELS.length}: <b>${esc(L.name)}</b> — ${esc(L.tip)}</div></div>
    <div class="rb-side">
      <div class="food-sub">Khối lệnh</div>
      <div class="rb-cmds">${Object.entries(CMD).map(([k, v]) => `<button class="btn" data-add="${k}">${v}</button>`).join('')}<button class="btn" data-add="X">🔁 Lặp ×2 lệnh trước</button></div>
      <div class="food-sub">Chương trình (bấm một lệnh để xóa)</div>
      <ol class="rb-prog">${rob.prog.map((c, i) => `<li><button data-del="${i}">${c === 'X' ? '🔁 Lặp lại lệnh trên' : CMD[c]}</button></li>`).join('') || '<li class="muted small">Chưa có lệnh</li>'}</ol>
      <div class="row gap"><button class="btn" data-clear>Xóa hết</button><button class="btn primary grow" data-run ${rob.running ? 'disabled' : ''}>▶ Chạy</button></div>
      <div id="rbMsg" class="rb-msg">${state || ''}</div>
      <div class="row gap"><button class="btn small" data-lv="-1" ${rob.level ? '' : 'disabled'}>◀ Màn trước</button><button class="btn small" data-lv="1" ${rob.level < LEVELS.length - 1 ? '' : 'disabled'}>Màn sau ▶</button></div>
    </div></div>`;
  drawRobot(el, parseLevel(L));
  el.querySelector('.act-body').onclick = (e) => {
    const b = e.target.closest('button'); if (!b || rob.running) return;
    rob.ctx.audio?.click();
    if (b.dataset.add) { if (rob.prog.length < 40) rob.prog.push(b.dataset.add); renderRobot(el); }
    else if (b.dataset.del !== undefined) { rob.prog.splice(+b.dataset.del, 1); renderRobot(el); }
    else if (b.dataset.clear !== undefined) { rob.prog = []; renderRobot(el); }
    else if (b.dataset.lv) { rob.level = Math.max(0, Math.min(LEVELS.length - 1, rob.level + +b.dataset.lv)); rob.prog = []; renderRobot(el); }
    else if (b.dataset.run !== undefined) runRobot(el);
  };
}
function parseLevel(L) {
  const s = { walls: new Set(), w: L.grid[0].length, h: L.grid.length, x: 0, y: 0, d: 0, gx: 0, gy: 0, trail: [] };
  L.grid.forEach((row, y) => [...row].forEach((c, x) => { if (c === '#') s.walls.add(x + ',' + y); if (c === 'R') { s.x = x; s.y = y; } if (c === '*') { s.gx = x; s.gy = y; } }));
  return s;
}
function drawRobot(el, s) {
  const cv = el.querySelector('#rbCanvas'); if (!cv) return; const g = cv.getContext('2d'), C = Math.min(420 / s.w, 300 / s.h);
  g.fillStyle = '#0f1b2d'; g.fillRect(0, 0, cv.width, cv.height);
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) {
    g.fillStyle = s.walls.has(x + ',' + y) ? '#5b6b82' : (x + y) % 2 ? '#1b2d47' : '#20365a'; g.fillRect(x * C + 1, y * C + 1, C - 2, C - 2);
  }
  g.fillStyle = 'rgba(255,200,80,.35)'; for (const [x, y] of s.trail) g.fillRect(x * C + C * 0.4, y * C + C * 0.4, C * 0.2, C * 0.2);
  g.font = `${C * 0.6}px serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('⭐', s.gx * C + C / 2, s.gy * C + C / 2);
  g.save(); g.translate(s.x * C + C / 2, s.y * C + C / 2); g.rotate(s.d * Math.PI / 2);
  g.fillStyle = '#3b82f6'; g.fillRect(-C * 0.32, -C * 0.3, C * 0.64, C * 0.6); g.fillStyle = '#ff9f43'; g.beginPath(); g.moveTo(C * 0.32, 0); g.lineTo(C * 0.12, -C * 0.18); g.lineTo(C * 0.12, C * 0.18); g.fill();
  g.fillStyle = '#111'; g.fillRect(-C * 0.28, -C * 0.38, C * 0.22, C * 0.1); g.fillRect(-C * 0.28, C * 0.28, C * 0.22, C * 0.1);
  g.restore();
}
function runRobot(el) {
  const s = parseLevel(LEVELS[rob.level]); const steps = [];
  rob.prog.forEach((c, i) => { if (c === 'X') { const p = rob.prog[i - 1]; if (p && p !== 'X') steps.push(p); } else steps.push(c); });
  if (!steps.length) return;
  rob.running = true; renderRobot(el, 'Đang chạy…'); let i = 0;
  const tick = () => {
    const c = steps[i++];
    if (c === 'L') s.d = (s.d + 3) % 4; if (c === 'R') s.d = (s.d + 1) % 4;
    if (c === 'F') {
      const nx = s.x + [1, 0, -1, 0][s.d], ny = s.y + [0, 1, 0, -1][s.d];
      if (nx < 0 || ny < 0 || nx >= s.w || ny >= s.h || s.walls.has(nx + ',' + ny)) { rob.running = false; drawRobot(el, s); el.querySelector('#rbMsg').innerHTML = '💥 Robot đâm vào tường! Sửa chương trình rồi chạy lại.'; el.querySelector('[data-run]').disabled = false; rob.ctx.audio?.wrong(); return; }
      s.trail.push([s.x, s.y]); s.x = nx; s.y = ny; rob.ctx.audio?.tick();
    }
    drawRobot(el, s);
    if (s.x === s.gx && s.y === s.gy) {
      rob.running = false; rob.ctx.audio?.correct();
      const last = rob.level === LEVELS.length - 1;
      el.querySelector('#rbMsg').innerHTML = `🎉 Hoàn thành với ${rob.prog.length} khối lệnh! ${last ? 'Bạn đã phá đảo tất cả các màn.' : 'Bấm “Màn sau” để tiếp tục.'}`;
      el.querySelector('[data-run]').disabled = false; return;
    }
    if (i < steps.length) setTimeout(tick, 320);
    else { rob.running = false; el.querySelector('#rbMsg').innerHTML = '🤔 Robot dừng lại nhưng chưa tới ngôi sao.'; el.querySelector('[data-run]').disabled = false; }
  };
  setTimeout(tick, 250);
}

// ================================================================ STEM: 3D printer
const MODELS = [['🔑', 'Móc khóa logo trường', 6], ['⚙️', 'Bánh răng', 8], ['🗼', 'Mô hình tháp', 12], ['🚀', 'Tên lửa mini', 10], ['🦖', 'Khủng long', 14]];
export function openPrinter(ctx) {
  const el = modal('printModal', 'PHÒNG STEM', '🖨️ Máy in 3D', 'print-modal');
  const body = el.querySelector('.act-body');
  body.innerHTML = `<div class="pr"><div class="pr-models">${MODELS.map(([e, n, t], i) => `<button class="food-item" data-m="${i}"><span class="em">${e}</span><span class="nm">${esc(n)}</span><span class="kc">~${t} giây · nhựa PLA</span></button>`).join('')}</div>
    <canvas id="prCanvas" width="360" height="240"></canvas><div class="pr-bar"><i id="prBar"></i></div><div id="prMsg" class="muted small">Chọn một mẫu để in. Máy in từng lớp nhựa nóng chảy (công nghệ FDM).</div></div>`;
  let busy = false;
  body.onclick = (e) => {
    const b = e.target.closest('[data-m]'); if (!b || busy) return;
    const [em, name, secs] = MODELS[+b.dataset.m]; busy = true; ctx.audio?.click();
    const cv = body.querySelector('#prCanvas'), g = cv.getContext('2d'); const t0 = performance.now();
    const frame = () => {
      if (el.classList.contains('hidden')) { busy = false; return; }
      const k = Math.min(1, (performance.now() - t0) / (secs * 1000));
      g.fillStyle = '#10151f'; g.fillRect(0, 0, 360, 240);
      g.fillStyle = '#39424f'; g.fillRect(40, 200, 280, 10);                          // bed
      g.save(); g.beginPath(); g.rect(0, 200 - 150 * k, 360, 150 * k); g.clip();     // reveal layer by layer
      g.font = '150px serif'; g.textAlign = 'center'; g.textBaseline = 'bottom'; g.fillText(em, 180, 210); g.restore();
      const hy = 200 - 150 * k, hx = 180 + Math.sin(performance.now() / 70) * 90;
      g.fillStyle = '#9aa4b2'; g.fillRect(20, hy - 32, 320, 6); g.fillStyle = '#ff9f43'; g.fillRect(hx - 14, hy - 30, 28, 24); g.fillStyle = '#ffd36b'; g.fillRect(hx - 3, hy - 6, 6, 6);
      body.querySelector('#prBar').style.width = (k * 100) + '%';
      body.querySelector('#prMsg').textContent = k < 1 ? `Đang in “${name}”… lớp ${Math.floor(k * 120)}/120 · đầu phun 210 °C · bàn nhiệt 60 °C` : `✅ In xong “${name}”! Hãy đợi nguội rồi gỡ khỏi bàn in.`;
      if (k < 1) requestAnimationFrame(frame); else { busy = false; ctx.audio?.correct(); ctx.toast?.(`🖨️ Máy in 3D đã in xong: ${em} ${name}`, 'ok'); }
    };
    frame();
  };
  show(el, ctx);
}

// ================================================================ STEM: circuit bench (Ohm's law)
export function openCircuit(ctx) {
  const el = modal('circModal', 'PHÒNG STEM', '💡 Bàn lắp mạch điện', 'circ-modal');
  const body = el.querySelector('.act-body');
  body.innerHTML = `<div class="ci"><canvas id="ciCanvas" width="460" height="260"></canvas>
    <div class="ci-ctl"><label>Nguồn U = <b id="ciU">6</b> V<input type="range" id="ciUr" min="1.5" max="12" step="0.5" value="6"></label>
    <label>Điện trở R = <b id="ciR">12</b> Ω<input type="range" id="ciRr" min="2" max="60" step="1" value="12"></label>
    <label class="row gap"><input type="checkbox" id="ciSw"> Đóng công tắc K</label>
    <div id="ciOut" class="ci-out"></div><div class="muted small">Định luật Ôm: I = U / (R + R<sub>đèn</sub>), đèn có R<sub>đèn</sub> = 12 Ω, công suất định mức 3 W.</div></div></div>`;
  const draw = () => {
    const U = +body.querySelector('#ciUr').value, R = +body.querySelector('#ciRr').value, on = body.querySelector('#ciSw').checked;
    body.querySelector('#ciU').textContent = U; body.querySelector('#ciR').textContent = R;
    const I = on ? U / (R + 12) : 0, Pd = I * I * 12, glow = Math.min(1, Pd / 3), burnt = Pd > 4.5;
    const g = body.querySelector('#ciCanvas').getContext('2d');
    g.fillStyle = '#0f1b2d'; g.fillRect(0, 0, 460, 260); g.strokeStyle = on ? '#ffb347' : '#7a8699'; g.lineWidth = 4;
    g.strokeRect(60, 50, 340, 160);
    g.fillStyle = '#0f1b2d'; g.fillRect(40, 100, 40, 60); g.fillStyle = '#e5e7eb'; g.fillRect(48, 112, 24, 6); g.fillRect(54, 140, 12, 6); g.font = '14px Arial'; g.fillText(U + ' V', 14, 134);
    g.fillStyle = '#0f1b2d'; g.fillRect(180, 40, 100, 20); g.strokeStyle = '#e5e7eb'; g.lineWidth = 2; g.strokeRect(190, 42, 80, 16); g.fillStyle = '#e5e7eb'; g.fillText('R = ' + R + ' Ω', 200, 82);
    g.fillStyle = '#0f1b2d'; g.fillRect(370, 100, 60, 60);
    g.beginPath(); g.arc(400, 130, 22, 0, Math.PI * 2); g.fillStyle = burnt ? '#3a3a3a' : `rgba(255,${200 + 55 * glow},${80 + 100 * glow},${0.15 + 0.85 * glow})`; g.fill(); g.strokeStyle = '#e5e7eb'; g.stroke();
    if (glow > 0.05 && !burnt) { g.beginPath(); g.arc(400, 130, 40 + 30 * glow, 0, Math.PI * 2); g.fillStyle = `rgba(255,220,120,${0.25 * glow})`; g.fill(); }
    g.fillStyle = '#0f1b2d'; g.fillRect(200, 200, 60, 20); g.strokeStyle = '#e5e7eb'; g.beginPath(); g.moveTo(200, 210); g.lineTo(on ? 260 : 250, on ? 210 : 190); g.stroke(); g.fillStyle = '#e5e7eb'; g.fillText('K', 224, 240);
    body.querySelector('#ciOut').innerHTML = on ? `I = <b>${I.toFixed(3)} A</b> · U<sub>đèn</sub> = ${(I * 12).toFixed(2)} V · P<sub>đèn</sub> = <b>${Pd.toFixed(2)} W</b> ${burnt ? '<span class="no">🔥 Đèn bị cháy! Giảm U hoặc tăng R.</span>' : glow > 0.85 ? '<span class="ok">Đèn sáng bình thường.</span>' : glow > 0.2 ? 'Đèn sáng yếu.' : 'Đèn gần như không sáng.'}` : 'Mạch hở – không có dòng điện.';
  };
  body.oninput = draw; draw(); show(el, ctx);
}
