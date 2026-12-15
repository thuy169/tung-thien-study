// Study Board panel: session setup, shared question card with live votes, reveal/explanation, final summary.
import { renderRich } from './mathtext.js';
import { answerKey, isCorrect } from '../shared/questionSchema.js';

const DIFF = ['Mọi mức độ', 'Dễ', 'Trung bình', 'Khó'];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export class StudyPanel {
  constructor(body, titleEl, eyebrowEl, act) {
    this.body = body; this.titleEl = titleEl; this.eyebrowEl = eyebrowEl; this.act = act;
    this.setup = { mode: 'study', subjects: [], difficulty: 0, count: 10, questionTime: 0, sprintSeconds: 180 };
    this.key = null; this.multi = new Set(); this.st = null;
    body.addEventListener('click', (e) => this.onClick(e));
    body.addEventListener('change', (e) => this.onChange(e));
    body.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && e.target.id === 'qInput') { e.preventDefault(); this.submitInput(); }
    });
  }

  subjectInfo(id) {
    const s = this.st?.pack?.subjects?.find(x => x.id === id);
    return s || { id, name: id, color: '#7aa2ff' };
  }

  render(st) {
    this.st = st;
    const s = st.session;
    const view = !s ? 'setup' : s.status;
    const key = `${view}:${s?.index ?? ''}:${s?.question?.id ?? ''}:${st.isHost}`;
    if (key !== this.key) {
      this.key = key;
      if (view === 'question') this.multi = new Set();
      if (view === 'setup') this.renderSetup();
      else if (view === 'question') this.renderQuestion();
      else if (view === 'reveal') this.renderReveal();
      else this.renderFinished();
    } else if (view === 'question') this.updateQuestion();
    else if (view === 'setup') this.renderSetup();
  }

  // ------------------------------------------------------------------ setup
  renderSetup() {
    const st = this.st, p = st.pack, o = this.setup;
    this.eyebrowEl.textContent = 'BẢNG HỌC TẬP';
    this.titleEl.textContent = 'Thiết lập phiên học nhóm';
    const subjects = p?.subjects || [];
    const pool = (p ? subjects.filter(s => !o.subjects.length || o.subjects.includes(s.id)).reduce((n, s) => n + (p.bySubject?.[s.id] || 0), 0) : 0);
    const dis = st.isHost ? '' : 'disabled';
    this.body.innerHTML = `
      <div class="grid2">
        <div class="card">
          <h3>BỘ CÂU HỎI</h3>
          ${p ? `<div style="font-size:17px;font-weight:700">${esc(p.title)}</div>
                 <div class="muted small">${p.count} câu · ${esc(p.author || 'Không rõ tác giả')}</div>
                 <div class="small" style="margin:8px 0 12px">${esc(p.description || '')}</div>`
              : '<div class="muted" style="margin-bottom:12px">Phòng chưa có bộ câu hỏi.</div>'}
          <button class="btn ghost small" data-act="pack">📚 Nạp / sửa bộ câu hỏi</button>
        </div>
        <div class="card">
          <h3>CHẾ ĐỘ</h3>
          <div class="seg">
            <button data-mode="study" class="${o.mode === 'study' ? 'active' : ''}" ${dis}>Team Study<small>Cùng thảo luận, xem lời giải từng câu</small></button>
            <button data-mode="sprint" class="${o.mode === 'sprint' ? 'active' : ''}" ${dis}>Co-op Sprint<small>Giải nhanh cả bộ trong thời gian giới hạn</small></button>
          </div>
        </div>
      </div>
      <div class="card" style="margin-top:14px">
        <h3>MÔN HỌC</h3>
        <div class="pills">
          <button class="pill ${o.subjects.length ? '' : 'active'}" data-subject="" ${dis}>Tất cả</button>
          ${subjects.map(s => `<button class="pill ${o.subjects.includes(s.id) ? 'active' : ''}" style="--c:${esc(s.color)}" data-subject="${esc(s.id)}" ${dis}><i></i>${esc(s.name)} <small>${p.bySubject?.[s.id] || 0}</small></button>`).join('')}
        </div>
      </div>
      <div class="grid3" style="margin-top:14px">
        <label class="field">Mức độ
          <select data-opt="difficulty" ${dis}>${DIFF.map((d, i) => `<option value="${i}" ${o.difficulty == i ? 'selected' : ''}>${d}</option>`).join('')}</select></label>
        <label class="field">Số câu (tối đa ${pool})
          <input data-opt="count" type="number" min="1" max="${Math.max(1, pool)}" value="${Math.min(o.count, Math.max(1, pool))}" ${dis}></label>
        ${o.mode === 'study'
          ? `<label class="field">Thời gian mỗi câu
               <select data-opt="questionTime" ${dis}>${[[0, 'Không giới hạn'], [30, '30 giây'], [60, '60 giây'], [90, '90 giây'], [180, '3 phút']].map(([v, l]) => `<option value="${v}" ${o.questionTime == v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>`
          : `<label class="field">Tổng thời gian
               <select data-opt="sprintSeconds" ${dis}>${[[120, '2 phút'], [180, '3 phút'], [300, '5 phút'], [600, '10 phút']].map(([v, l]) => `<option value="${v}" ${o.sprintSeconds == v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>`}
      </div>
      <div class="setup-actions">
        <span class="waiting">${st.isHost ? `Cả phòng (${st.players.size} người) sẽ cùng xem câu hỏi. Đáp án đội = lựa chọn nhiều phiếu nhất.` : '⏳ Đang chờ chủ phòng bắt đầu phiên học…'}</span>
        ${st.isHost ? `<button class="btn primary" data-act="start" ${p && pool ? '' : 'disabled'}>Bắt đầu ▶</button>` : ''}
      </div>`;
  }

  // ------------------------------------------------------------------ question
  renderQuestion() {
    const s = this.st.session, q = s.question, sub = this.subjectInfo(q.subject);
    this.eyebrowEl.textContent = s.mode === 'sprint' ? 'CO-OP SPRINT' : 'TEAM STUDY';
    this.titleEl.textContent = `Câu ${s.index + 1} / ${s.total}`;
    let answer = '';
    if (q.choices) {
      answer = `<div class="choices">${q.choices.map((c, i) => `
        <button class="choice" data-choice="${esc(c.id)}"><span class="letter">${String.fromCharCode(65 + i)}</span><span>${renderRich(c.text)}</span><span class="voters"></span></button>`).join('')}</div>`;
      if (q.type === 'multiple') answer += `<div class="row gap" style="margin-top:10px"><span class="muted small">Chọn nhiều đáp án rồi bấm gửi.</span><button class="btn primary small" data-act="sendMulti">Gửi lựa chọn</button></div>`;
    } else {
      answer = `<div class="answer-row"><input id="qInput" ${q.type === 'numeric' ? 'inputmode="decimal" placeholder="Nhập số (vd 0,25 hoặc 1/4)"' : 'placeholder="Nhập câu trả lời"'} autocomplete="off">
        ${q.unit ? `<span class="chip muted" style="align-self:center">${esc(q.unit)}</span>` : ''}<button class="btn primary" data-act="sendInput">Gửi</button></div>`;
    }
    this.body.innerHTML = `
      <div class="q-meta">
        <span class="subject-tag" style="--c:${esc(sub.color)}">${esc(sub.name)}</span>
        <span class="muted">${esc(q.topic || '')}${q.grade ? ' · Lớp ' + esc(q.grade) : ''}</span>
        <span class="dots" title="Mức độ">${'●'.repeat(q.difficulty)}${'○'.repeat(3 - q.difficulty)}</span>
        <span class="muted small" style="margin-left:auto">${{ single: 'Một đáp án', multiple: 'Nhiều đáp án', numeric: 'Điền số', text: 'Điền từ', boolean: 'Đúng / Sai' }[q.type]}</span>
      </div>
      <div class="q-prompt">${renderRich(q.prompt)}</div>
      ${answer}
      <div class="hints" id="qHints"></div>
      <div class="votes-row" id="qVotes"></div>
      <div class="q-footer">
        <span class="waiting" id="qStatus"></span>
        <div class="row gap">
          <button class="btn ghost small" data-act="hint" id="hintBtn">💡 Gợi ý</button>
          ${this.st.isHost ? `<button class="btn ghost small" data-act="lock">🔒 Chốt đáp án ngay</button><button class="btn ghost small danger" data-act="end">Kết thúc</button>` : ''}
        </div>
      </div>`;
    this.updateQuestion();
    if (q.type === 'numeric' || q.type === 'text') setTimeout(() => this.body.querySelector('#qInput')?.focus(), 50);
  }

  updateQuestion() {
    const st = this.st, s = st.session, q = s.question;
    const votes = s.votes || {};
    const mine = votes[st.me];
    if (q.choices) {
      this.body.querySelectorAll('.choice').forEach(btn => {
        const id = btn.dataset.choice;
        const chosen = (v) => Array.isArray(v) ? v.includes(id) : v === id;
        const isMine = q.type === 'multiple' ? (this.multi.size ? this.multi.has(id) : chosen(mine)) : chosen(mine);
        btn.classList.toggle('mine', !!isMine);
        btn.querySelector('.voters').innerHTML = [...st.players.values()]
          .filter(p => chosen(votes[p.id])).map(p => `<i style="background:${p.color}" title="${esc(p.name)}"></i>`).join('');
      });
    }
    const hints = s.hints || [];
    this.body.querySelector('#qHints').innerHTML = hints.map((h, i) => `<div class="hint"><b>Gợi ý ${i + 1}</b>${renderRich(h)}</div>`).join('');
    const hb = this.body.querySelector('#hintBtn');
    const left = q.hintCount - hints.length;
    hb.textContent = left > 0 ? `💡 Gợi ý (còn ${left}, −25 điểm)` : '💡 Hết gợi ý';
    hb.disabled = left <= 0;
    const label = (v) => {
      if (v === undefined) return '<span class="muted">đang suy nghĩ…</span>';
      if (q.choices) {
        const arr = Array.isArray(v) ? v : [v];
        return arr.map(id => String.fromCharCode(65 + q.choices.findIndex(c => c.id === id))).join(', ');
      }
      return esc(v);
    };
    this.body.querySelector('#qVotes').innerHTML = [...st.players.values()].map(p =>
      `<span class="vote-chip"><i style="background:${p.color}"></i>${esc(p.name)}: <b>${label(votes[p.id])}</b></span>`).join('');
    const n = Object.keys(votes).length, total = st.players.size;
    this.body.querySelector('#qStatus').textContent = `Đã chọn ${n}/${total} · tự chốt khi cả đội đã chọn${s.questionEndsAt ? ' hoặc hết giờ' : ''}`;
  }

  submitInput() {
    const v = this.body.querySelector('#qInput')?.value?.trim();
    if (v) this.act('vote', v);
  }

  // ------------------------------------------------------------------ reveal
  renderReveal() {
    const st = this.st, s = st.session, q = s.question, r = s.revealed;
    this.eyebrowEl.textContent = 'GIẢI THÍCH';
    this.titleEl.textContent = `Câu ${s.index + 1} / ${s.total}`;
    const full = { ...q, answer: r.answer };
    const fmt = (v) => {
      if (v === null || v === undefined) return '<span class="muted">(không có)</span>';
      if (q.choices) {
        const arr = Array.isArray(v) ? v : [v];
        return arr.map(id => { const i = q.choices.findIndex(c => c.id === id); return `${String.fromCharCode(65 + i)}. ${renderRich(q.choices[i]?.text ?? id)}`; }).join(' ; ');
      }
      return renderRich(String(v));
    };
    const correctIds = q.choices ? (Array.isArray(r.answer) ? r.answer : [String(r.answer)]) : [];
    const teamIds = q.choices ? (Array.isArray(r.teamAnswer) ? r.teamAnswer : [r.teamAnswer]) : [];
    const choices = q.choices ? `<div class="choices" style="margin-bottom:14px">${q.choices.map((c, i) => {
      const ok = correctIds.includes(c.id), team = teamIds.includes(c.id);
      return `<div class="choice ${ok ? 'correct' : team ? 'wrong' : ''}" style="cursor:default"><span class="letter">${String.fromCharCode(65 + i)}</span><span>${renderRich(c.text)}</span>${ok ? '<span class="voters">✔</span>' : ''}</div>`;
    }).join('')}</div>` : '';
    const rows = [...st.players.values()].map(p => {
      const v = s.votes[p.id];
      const good = v !== undefined && isCorrect(full, answerKey(full, v));
      return `<tr><td><i style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${p.color};margin-right:6px"></i>${esc(p.name)}</td><td>${fmt(v)}</td><td>${v === undefined ? '–' : good ? '<span style="color:var(--ok)">✔</span>' : '<span style="color:var(--bad)">✘</span>'}</td></tr>`;
    }).join('');
    const sol = r.solution || {};
    const last = s.index + 1 >= s.total;
    this.body.innerHTML = `
      <div class="verdict ${r.correct ? 'ok' : 'bad'}">
        <div class="big">${r.correct ? '🎉' : '📘'}</div>
        <div><h3>${r.correct ? `Chính xác! +${r.gained} điểm` : 'Chưa đúng – cùng xem lời giải nhé'}</h3>
        <div class="small muted">${r.reason === 'time' ? 'Hết giờ · ' : ''}Đáp án của đội: ${fmt(r.teamAnswer)}</div></div>
      </div>
      <div class="q-prompt" style="font-size:17px">${renderRich(q.prompt)}</div>
      ${choices}
      ${!q.choices ? `<div class="card" style="margin-bottom:14px">Đáp án đúng: <b>${renderRich(r.answerText)}</b></div>` : ''}
      <div class="card solution"><h3>LỜI GIẢI TỪNG BƯỚC</h3>
        ${sol.steps?.length ? `<ol>${sol.steps.map(x => `<li>${renderRich(x)}</li>`).join('')}</ol>` : '<div class="muted">Bộ câu hỏi chưa có lời giải cho câu này.</div>'}
        ${sol.final ? `<div class="final"><b>Kết luận:</b> ${renderRich(sol.final)}</div>` : ''}
        ${r.source ? `<div class="small muted" style="margin-top:8px">Nguồn: ${esc(r.source)}</div>` : ''}
      </div>
      <div class="card" style="margin-top:14px"><h3>PHIẾU CỦA TỪNG NGƯỜI</h3><table class="tbl"><tr><th>Người chơi</th><th>Trả lời</th><th></th></tr>${rows}</table></div>
      <div class="q-footer">
        <span class="waiting">${s.mode === 'sprint' ? '⏩ Tự chuyển sang câu tiếp…' : st.isHost ? 'Thảo luận xong thì sang câu tiếp.' : '⏳ Chờ chủ phòng chuyển câu…'}</span>
        <div class="row gap">${st.isHost ? `<button class="btn ghost small danger" data-act="end">Kết thúc</button>${s.mode === 'study' ? `<button class="btn primary" data-act="next">${last ? 'Xem tổng kết' : 'Câu tiếp theo →'}</button>` : ''}` : ''}</div>
      </div>`;
  }

  // ------------------------------------------------------------------ finished
  renderFinished() {
    const st = this.st, s = st.session, t = s.stats;
    this.eyebrowEl.textContent = 'TỔNG KẾT';
    this.titleEl.textContent = s.mode === 'sprint' ? 'Kết thúc Co-op Sprint' : 'Kết thúc phiên Team Study';
    const acc = t.answered ? Math.round((t.correct / t.answered) * 100) : 0;
    const dur = Math.round(((s.endsAt && s.mode === 'sprint' ? Math.min(s.endsAt, s.serverNow) : s.serverNow) - s.startedAt) / 1000);
    const rows = Object.entries(s.playerStats || {}).map(([id, ps]) => {
      const p = st.players.get(Number(id));
      return `<tr><td><i style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${p?.color || '#888'};margin-right:6px"></i>${esc(ps.name)}</td><td>${ps.correct}/${ps.votes}</td><td>${ps.votes ? Math.round(ps.correct / ps.votes * 100) : 0}%</td></tr>`;
    }).join('');
    this.body.innerHTML = `
      <div class="summary-stats">
        <div class="card"><b>${t.correct}/${t.answered}</b><small>Câu đúng</small></div>
        <div class="card"><b>${acc}%</b><small>Chính xác</small></div>
        <div class="card"><b>${t.score}</b><small>Điểm đội</small></div>
        <div class="card"><b>${t.bestStreak}</b><small>Chuỗi tốt nhất</small></div>
      </div>
      <div class="grid2">
        <div class="card"><h3>CÁ NHÂN</h3><table class="tbl"><tr><th>Người chơi</th><th>Đúng</th><th>%</th></tr>${rows || '<tr><td colspan="3" class="muted">Chưa có phiếu nào</td></tr>'}</table></div>
        <div class="card"><h3>TỪNG CÂU</h3><div class="history">${(s.history || []).map((h, i) => `<span class="${h.correct ? 'y' : 'n'}" title="${esc(h.topic || h.id)}">${i + 1}</span>`).join('')}</div>
          <div class="small muted" style="margin-top:10px">Thời gian: ${Math.floor(dur / 60)} phút ${dur % 60} giây · Gợi ý đã dùng: ${t.hintsUsed}</div></div>
      </div>
      <div class="setup-actions">
        <span class="waiting">${acc >= 80 ? '🌟 Xuất sắc! Cả nhóm phối hợp rất tốt.' : acc >= 50 ? '👍 Khá tốt – xem lại các câu sai nhé.' : '📚 Cần ôn thêm – thử chế độ Team Study với gợi ý.'}</span>
        ${st.isHost ? '<button class="btn primary" data-act="reset">Phiên học mới</button>' : ''}
      </div>`;
  }

  // ------------------------------------------------------------------ events
  onClick(e) {
    const el = e.target.closest('[data-act],[data-mode],[data-subject],[data-choice]');
    if (!el || el.disabled) return;
    const s = this.st?.session;
    if (el.dataset.mode) { this.setup.mode = el.dataset.mode; this.renderSetup(); return; }
    if (el.dataset.subject !== undefined) {
      const id = el.dataset.subject;
      if (!id) this.setup.subjects = [];
      else this.setup.subjects = this.setup.subjects.includes(id) ? this.setup.subjects.filter(x => x !== id) : [...this.setup.subjects, id];
      this.renderSetup(); return;
    }
    if (el.dataset.choice && s?.status === 'question') {
      const id = el.dataset.choice, q = s.question;
      if (q.type === 'multiple') {
        if (!this.multi.size) { const cur = s.votes[this.st.me]; if (Array.isArray(cur)) cur.forEach(x => this.multi.add(x)); }
        this.multi.has(id) ? this.multi.delete(id) : this.multi.add(id);
        this.updateQuestion();
      } else {
        this.act('vote', s.votes[this.st.me] === id ? null : (q.type === 'boolean' ? id === 'true' : id));
      }
      return;
    }
    const a = el.dataset.act;
    if (a === 'sendMulti') { if (this.multi.size) this.act('vote', [...this.multi]); return; }
    if (a === 'sendInput') { this.submitInput(); return; }
    if (a === 'start') {
      const o = this.setup;
      this.act('start', { mode: o.mode, subjects: o.subjects, difficulty: Number(o.difficulty), count: Number(o.count), questionTime: Number(o.questionTime), sprintSeconds: Number(o.sprintSeconds) });
      return;
    }
    this.act(a);
  }

  onChange(e) {
    const k = e.target.dataset.opt;
    if (!k) return;
    this.setup[k] = Number(e.target.value);
    if (k === 'difficulty') this.renderSetup();
  }
}
