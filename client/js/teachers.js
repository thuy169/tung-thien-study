// Giáo viên các môn: đứng trên bục giảng phòng bộ môn / ngoài sân, quay về phía học sinh đến gần,
// chào hỏi, và mở khung trò chuyện – hỏi bài (AI trên máy chủ nếu có, không thì "sổ tay" tutor.js), ra bài, mẹo học.
import * as THREE from 'three';
import { Avatar } from './avatars.js';
import { TEACHERS, teacherLabel, teacherCall, shortSubject } from './teachers-data.js';
import { localReply, quizFor, tipFor } from './tutor.js';
import { modal, show } from './rooms.js';
import { isTouch } from './touch.js';
import { renderRich } from './mathtext.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export class Teachers {
  constructor(scene, world) {
    this.list = [];
    const spots = (world.roomSpots || []).slice().sort((a, b) => a.floor - b.floor);
    const used = new Set();
    const take = (type, lab) => {
      const s = spots.find(r => !used.has(r) && r.type === type && (!lab || r.lab === lab));
      if (s) used.add(s);
      return s;
    };
    for (const t of TEACHERS) {
      let x, y, z, ry;
      if (t.room.startsWith('place:')) {
        const p = world.places.find(q => q.name === t.room.slice(6)) || world.places[0];
        const fx = -Math.sin(p.yaw), fz = -Math.cos(p.yaw);
        x = p.x + fx * 3.4 - fz * 2.6; z = p.z + fz * 3.4 + fx * 2.6;      // to one side: not in the way of the view
         y = world.heightAt ? world.heightAt(x, z, 0.5) : 0; ry = p.yaw + Math.PI;
      } else {
        const [type, lab] = t.room.split(':');
        const s = take(type, lab) || take('class') || take('teachers');
        if (!s) continue;
        [x, z] = s.f.p(1.9, 0.75);      // beside the board, never in front of it
         y = s.y; ry = s.f.yaw(1, 0);
        t.where = s.label;
      }
      const av = new Avatar(teacherLabel(t), '#ffd54f', { adult: t.look });
      av.setState(x, y, z, ry, -1, [], 0);
      scene.add(av.root);
      const e = { t, av, home: new THREE.Vector3(x, y, z), homeRy: ry, greetT: 0, hist: [], log: [] };
      this.list.push(e);
      world.addInteract({ type: 'teacher', tid: t.id, pos: new THREE.Vector3(x, y, z), label: `Trò chuyện, hỏi bài – ${teacherLabel(t)}` });
    }
  }
  get(id) { return this.list.find(e => e.t.id === id); }
  update(dt, me) {
    for (const e of this.list) {
      const h = e.home, d = me ? Math.hypot(me.x - h.x, me.z - h.z) + Math.abs(me.y - h.y) * 3 : 99;
      if (d > 70) continue;
      e.av.targetRy = d < 5 ? Math.atan2(-(me.x - h.x), -(me.z - h.z)) : e.homeRy;
      e.greetT -= dt;
      if (d < 3.3 && e.greetT <= 0) { e.av.showChat(e.t.greet); e.greetT = 90; }
      e.av.updateRemote(dt);
    }
  }
  say(id, text) { this.get(id)?.av.showChat(String(text).replace(/\$[^$]*\$/g, '…').slice(0, 140)); }
}

// ---------------------------------------------------------------- chat window
let speakOn = true, rec = null;
function speak(text, girl) {
  if (!speakOn || !window.speechSynthesis) return;
  const clean = String(text).replace(/\$\$?[^$]*\$\$?/g, ' (công thức) ').replace(/[*_`#>]/g, '').slice(0, 600);
  const u = new SpeechSynthesisUtterance(clean);
  const vs = speechSynthesis.getVoices().filter(v => /^vi/i.test(v.lang));
  if (vs.length) u.voice = vs.find(v => girl ? /female|nữ|hoaimy|an\b/i.test(v.name) : /male|nam/i.test(v.name)) || vs[0];
  u.lang = 'vi-VN'; u.rate = 1.05; u.pitch = girl ? 1.15 : 0.9;
  speechSynthesis.cancel(); speechSynthesis.speak(u);
}

/**
 * ctx: { ai: bool, ask(t, hist) → Promise<string|null>, questions(), audio, toast, onOpen, onClose, phone: bool, teachers }
 */
export function openTeacherChat(e, ctx) {
  const t = e.t, me = teacherCall(t), Me = me[0].toUpperCase() + me.slice(1);
  const el = modal('teacherModal', (ctx.phone ? '📞 ĐANG GỌI · ' : 'GIÁO VIÊN · ') + t.subject.toUpperCase(), teacherLabel(t), 'teacher-modal');
  const body = el.querySelector('.act-body'); body.className = 'act-body tc-body';
  const hasRec = !!(window.SpeechRecognition || window.webkitSpeechRecognition);
  body.innerHTML = `
    <div class="tc-log"></div>
    <div class="tc-quick">
      <button data-q="hello">👋 Chào ${esc(me)}</button><button data-q="quiz">📝 Ra bài cho em</button>
      <button data-q="tip">💡 Mẹo học ${esc(shortSubject(t))}</button><button data-q="ask">❓ Hỏi bài</button>
    </div>
    <form class="tc-input"><input maxlength="600" placeholder="Hỏi ${esc(me)} bất cứ điều gì về ${esc(t.subject)}… (vd: ${t.id === 'toan' ? 'x^2-5x+6=0' : t.id === 'hoa' ? 'khối lượng mol H2SO4' : 'giải thích giúp em…'})">
      ${hasRec ? '<button type="button" class="tc-mic" title="Nói bằng giọng (micro)">🎤</button>' : ''}<button class="btn primary">Gửi</button></form>
    <div class="tc-foot"><span>${ctx.ai ? '🤖 Câu trả lời do AI (Gemini) viết, không phải giáo viên thật, có thể sai. Đừng nhập thông tin cá nhân.' : '📚 Trả lời theo sổ tay của giáo viên (máy chủ chưa bật AI)'}</span>
      <label><input type="checkbox" class="tc-speak" ${speakOn ? 'checked' : ''}> 🔊 Đọc to câu trả lời</label></div>`;
  const log = body.querySelector('.tc-log'), inp = body.querySelector('input:not([type])');
  const add = (who, html, cls = '') => {
    const d = document.createElement('div'); d.className = `tc-msg ${who} ${cls}`;
    d.innerHTML = who === 'me' ? `<div class="tc-bub">${html}</div>` : `<div class="tc-av">${t.title === 'Cô' ? '👩‍🏫' : '👨‍🏫'}</div><div class="tc-bub">${html}</div>`;
    log.appendChild(d); log.scrollTop = log.scrollHeight; return d;
  };
  const teacherSays = (text, { keep = true } = {}) => {
    add('t', renderRich(text));
    if (keep) { e.hist.push({ role: 'assistant', content: text }); e.log.push(['t', text]); }
    ctx.teachers?.say(t.id, text); speak(text, t.look?.girl);
  };
  // restore the earlier conversation with this teacher
  for (const [w, txt] of e.log) add(w === 'me' ? 'me' : 't', w === 'me' ? esc(txt) : renderRich(txt));
  if (!e.log.length) teacherSays(ctx.phone ? `Alo, ${me} nghe đây. ${t.greet}` : t.greet);

  let busy = false;
  async function ask(text) {
    text = String(text || '').trim(); if (!text || busy) return;
    add('me', esc(text)); e.hist.push({ role: 'user', content: text }); e.log.push(['me', text]);
    if (e.hist.length > 24) e.hist.splice(0, e.hist.length - 24);
    busy = true; const wait = add('t', `<span class="tc-dots"><i></i><i></i><i></i></span> ${esc(Me)} đang trả lời…`, 'wait');
    let reply = null;
    if (ctx.ai) { try { reply = await ctx.ask(t, e.hist); } catch { reply = null; } }
    if (!reply) { await new Promise(r => setTimeout(r, 450)); reply = localReply(t, text, { questions: ctx.questions(), teacherName: t.name }).text; }
    wait.remove(); busy = false;
    if (!el.isConnected || el.classList.contains('hidden')) { e.hist.push({ role: 'assistant', content: reply }); e.log.push(['t', reply]); return; }
    teacherSays(reply); ctx.audio?.pop?.();
  }
  function quiz() {
    const q = quizFor(t, ctx.questions());
    const d = add('t', `<p>${esc(Me)} có câu này, em thử nhé:</p>${renderRich(q.prompt)}<div class="tc-choices">${q.choices.map((c, i) => `<button data-i="${i}">${String.fromCharCode(65 + i)}. ${renderRich(c)}</button>`).join('')}</div>`);
    speak(q.prompt, t.look?.girl);
    d.querySelectorAll('.tc-choices button').forEach(b => b.onclick = () => {
      if (d.dataset.done) return; d.dataset.done = 1;
      const i = Number(b.dataset.i), ok = i === q.answer;
      d.querySelectorAll('.tc-choices button').forEach((x, j) => x.classList.add(j === q.answer ? 'right' : j === i ? 'wrong' : 'dim'));
      if (ok) { ctx.audio?.correct?.(); ctx.reward?.(q); } else ctx.audio?.wrong?.();
      teacherSays((ok ? `Chính xác! Giỏi lắm em. ` : `Chưa đúng rồi, đáp án là ${String.fromCharCode(65 + q.answer)}. `) + (q.why ? '\n\n' + q.why : ''), { keep: false });
    });
  }
  body.querySelectorAll('.tc-quick button').forEach(b => b.onclick = () => {
    const q = b.dataset.q; ctx.audio?.click?.();
    if (q === 'hello') ask(`Em chào ${me} ạ!`);
    if (q === 'quiz') quiz();
    if (q === 'tip') { add('me', esc(`${Me} ơi, có mẹo nào học ${t.subject} tốt không ạ?`)); teacherSays(`Mẹo của ${me} nè: ${tipFor(t)}`); }
    if (q === 'ask') { inp.focus(); inp.placeholder = `Em gõ câu hỏi ${t.subject} vào đây rồi bấm Gửi…`; }
  });
  body.querySelector('form').onsubmit = (ev) => { ev.preventDefault(); const v = inp.value; inp.value = ''; ask(v); };
  inp.addEventListener('keydown', (ev) => ev.stopPropagation());
  body.querySelector('.tc-speak').onchange = (ev) => { speakOn = ev.target.checked; if (!speakOn) speechSynthesis?.cancel(); };
  const micBtn = body.querySelector('.tc-mic');
  if (micBtn) micBtn.onclick = () => {
    if (rec) { rec.stop(); return; }
    const R = window.SpeechRecognition || window.webkitSpeechRecognition;
    rec = new R(); rec.lang = t.id === 'anh' ? 'en-US' : 'vi-VN'; rec.interimResults = true;
    micBtn.classList.add('on'); inp.placeholder = 'Đang nghe… nói câu hỏi của em';
    rec.onresult = (ev) => { const r = [...ev.results].map(x => x[0].transcript).join(' '); inp.value = r; if (ev.results[ev.results.length - 1].isFinal) { rec.stop(); } };
    rec.onend = () => { micBtn.classList.remove('on'); rec = null; if (inp.value.trim()) { const v = inp.value; inp.value = ''; ask(v); } };
    rec.onerror = (ev) => { ctx.toast?.(ev.error === 'not-allowed' ? 'Trình duyệt chưa cho dùng micro.' : 'Không nghe rõ, em thử lại nhé.'); };
    rec.start();
  };
  show(el, { ...ctx, onClose: () => { speechSynthesis?.cancel(); rec?.abort?.(); ctx.onClose?.(); } });
  if (!isTouch) setTimeout(() => inp.focus(), 50);   // on a phone the keyboard would cover the conversation
}
export { TEACHERS };
