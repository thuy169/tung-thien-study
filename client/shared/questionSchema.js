// Question pack schema — shared by client (validation/editor) and server (authoritative answer checking).
// Plain ES module, no dependencies, so it runs in the browser, Electron and Node.

export const SCHEMA_VERSION = 1;
export const QUESTION_TYPES = ['single', 'multiple', 'numeric', 'text', 'boolean'];

/**
 * Validate and normalise a question pack.
 * @returns {{ok:boolean, errors:string[], warnings:string[], pack:object|null}}
 */
export function validatePack(input) {
  const errors = [];
  const warnings = [];
  let data = input;
  if (typeof data === 'string') {
    try { data = JSON.parse(data); } catch (e) { return { ok: false, errors: ['JSON không hợp lệ: ' + e.message], warnings, pack: null }; }
  }
  if (!data || typeof data !== 'object') return { ok: false, errors: ['Pack phải là một object JSON.'], warnings, pack: null };

  const meta = data.pack || {};
  if (!meta.title) warnings.push('pack.title trống — dùng "Bộ câu hỏi không tên".');
  if (data.schemaVersion !== undefined && data.schemaVersion !== SCHEMA_VERSION) warnings.push(`schemaVersion ${data.schemaVersion} khác ${SCHEMA_VERSION}.`);

  const subjects = Array.isArray(data.subjects) ? data.subjects : [];
  const subjectIds = new Set(subjects.map(s => s && s.id));
  if (!Array.isArray(data.questions) || data.questions.length === 0) errors.push('"questions" phải là mảng có ít nhất 1 câu.');

  const seen = new Set();
  const questions = [];
  (data.questions || []).forEach((q, i) => {
    const where = `questions[${i}]${q && q.id ? ' (' + q.id + ')' : ''}`;
    if (!q || typeof q !== 'object') { errors.push(`${where}: không phải object.`); return; }
    const id = String(q.id || `q${i + 1}`);
    if (seen.has(id)) errors.push(`${where}: id trùng "${id}".`);
    seen.add(id);
    const type = q.type || 'single';
    if (!QUESTION_TYPES.includes(type)) { errors.push(`${where}: type "${type}" không hỗ trợ (${QUESTION_TYPES.join(', ')}).`); return; }
    if (!q.prompt || typeof q.prompt !== 'string') errors.push(`${where}: thiếu "prompt".`);
    if (q.subject && subjects.length && !subjectIds.has(q.subject)) warnings.push(`${where}: subject "${q.subject}" chưa khai báo trong "subjects".`);
    const difficulty = clampInt(q.difficulty ?? 1, 1, 3);

    let choices = null;
    if (type === 'single' || type === 'multiple') {
      if (!Array.isArray(q.choices) || q.choices.length < 2) { errors.push(`${where}: cần ít nhất 2 "choices".`); return; }
      choices = q.choices.map((c, j) => typeof c === 'string'
        ? { id: String.fromCharCode(97 + j), text: c }
        : { id: String(c.id ?? String.fromCharCode(97 + j)), text: String(c.text ?? '') });
      const ids = new Set(choices.map(c => c.id));
      const ans = type === 'single' ? [q.answer] : q.answer;
      if (!Array.isArray(ans) || ans.length === 0) errors.push(`${where}: "answer" phải là ${type === 'single' ? 'id một lựa chọn' : 'mảng id'}.`);
      else ans.forEach(a => { if (!ids.has(String(a))) errors.push(`${where}: answer "${a}" không có trong choices.`); });
    }
    if (type === 'boolean') {
      choices = [{ id: 'true', text: 'Đúng' }, { id: 'false', text: 'Sai' }];
      if (typeof q.answer !== 'boolean') errors.push(`${where}: answer phải là true/false.`);
    }
    if (type === 'numeric') {
      const v = typeof q.answer === 'object' && q.answer ? q.answer.value : q.answer;
      if (typeof v !== 'number' || !isFinite(v)) errors.push(`${where}: answer phải là số hoặc {"value": số, "tolerance": số}.`);
    }
    if (type === 'text') {
      const a = Array.isArray(q.answer) ? q.answer : [q.answer];
      if (!a.length || a.some(x => typeof x !== 'string' || !x.trim())) errors.push(`${where}: answer phải là chuỗi hoặc mảng các đáp án chấp nhận.`);
    }
    if (q.hints !== undefined && !Array.isArray(q.hints)) warnings.push(`${where}: "hints" nên là mảng.`);

    questions.push({
      id, type, difficulty, choices,
      subject: q.subject || 'general',
      topic: q.topic || '',
      grade: q.grade ?? null,
      prompt: String(q.prompt || ''),
      image: q.image || null,
      answer: type === 'single' ? String(q.answer)
        : type === 'multiple' ? (Array.isArray(q.answer) ? q.answer.map(String) : [])
        : type === 'numeric' ? (typeof q.answer === 'object' && q.answer ? { value: Number(q.answer.value), tolerance: Number(q.answer.tolerance ?? 0) } : { value: Number(q.answer), tolerance: 0 })
        : type === 'text' ? (Array.isArray(q.answer) ? q.answer : [q.answer]).map(String)
        : !!q.answer,
      unit: q.unit || '',
      hints: Array.isArray(q.hints) ? q.hints.map(String) : [],
      solution: {
        steps: Array.isArray(q.solution?.steps) ? q.solution.steps.map(String) : (typeof q.solution === 'string' ? [q.solution] : []),
        final: q.solution?.final ? String(q.solution.final) : '',
      },
      timeLimit: q.timeLimit ? clampInt(q.timeLimit, 5, 3600) : null,
      tags: Array.isArray(q.tags) ? q.tags.map(String) : [],
      source: q.source || '',
    });
  });

  const pack = {
    schemaVersion: SCHEMA_VERSION,
    pack: {
      id: String(meta.id || 'custom-pack'),
      title: String(meta.title || 'Bộ câu hỏi không tên'),
      author: String(meta.author || ''),
      description: String(meta.description || ''),
      language: String(meta.language || 'vi'),
      version: String(meta.version || '1.0.0'),
    },
    subjects: subjects.filter(s => s && s.id).map(s => ({ id: String(s.id), name: String(s.name || s.id), color: s.color || '#7aa2ff' })),
    questions,
  };
  // Auto-declare subjects that questions use but the pack forgot to list.
  for (const q of questions) {
    if (!pack.subjects.find(s => s.id === q.subject)) pack.subjects.push({ id: q.subject, name: q.subject, color: '#7aa2ff' });
  }
  return { ok: errors.length === 0, errors, warnings, pack: errors.length ? null : pack };
}

/** Question as sent to players while it is being answered — no answer, no solution, hints revealed separately. */
export function publicQuestion(q) {
  return {
    id: q.id, type: q.type, subject: q.subject, topic: q.topic, grade: q.grade,
    difficulty: q.difficulty, prompt: q.prompt, image: q.image, unit: q.unit,
    choices: q.choices, hintCount: q.hints.length, timeLimit: q.timeLimit,
  };
}

/** Normalise a submitted answer into a comparable key (so votes can be tallied). */
export function answerKey(q, value) {
  if (value === null || value === undefined) return null;
  switch (q.type) {
    case 'single': return String(value);
    case 'boolean': return String(value === true || value === 'true');
    case 'multiple': return (Array.isArray(value) ? value : [value]).map(String).sort().join(',');
    case 'numeric': {
      const n = parseNumber(value);
      return n === null ? null : String(n);
    }
    case 'text': return normaliseText(value);
    default: return String(value);
  }
}

export function isCorrect(q, key) {
  if (key === null || key === undefined) return false;
  switch (q.type) {
    case 'single': return key === q.answer;
    case 'boolean': return key === String(q.answer);
    case 'multiple': return key === [...q.answer].sort().join(',');
    case 'numeric': {
      const n = Number(key);
      const tol = Math.max(q.answer.tolerance, 1e-9 * Math.max(1, Math.abs(q.answer.value)));
      return isFinite(n) && Math.abs(n - q.answer.value) <= tol;
    }
    case 'text': return q.answer.some(a => normaliseText(a) === key);
    default: return false;
  }
}

/** Human readable correct answer (used in the explanation modal). */
export function describeAnswer(q) {
  switch (q.type) {
    case 'single': return q.choices.find(c => c.id === q.answer)?.text ?? q.answer;
    case 'multiple': return q.answer.map(a => q.choices.find(c => c.id === a)?.text ?? a).join(' ; ');
    case 'boolean': return q.answer ? 'Đúng' : 'Sai';
    case 'numeric': return `${q.answer.value}${q.unit ? ' ' + q.unit : ''}${q.answer.tolerance ? ` (sai số ±${q.answer.tolerance})` : ''}`;
    case 'text': return q.answer[0];
    default: return '';
  }
}

export function parseNumber(v) {
  if (typeof v === 'number') return isFinite(v) ? v : null;
  const s = String(v).trim().replace(/\s+/g, '').replace(',', '.');
  if (!s) return null;
  const frac = s.match(/^(-?\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/);
  if (frac) { const d = Number(frac[2]); return d === 0 ? null : Number(frac[1]) / d; }
  const n = Number(s);
  return isFinite(n) ? n : null;
}

function normaliseText(v) {
  return String(v).trim().toLowerCase().normalize('NFC').replace(/\s+/g, ' ').replace(/[.。!]+$/, '');
}

function clampInt(v, lo, hi) {
  const n = Math.round(Number(v));
  return isFinite(n) ? Math.min(hi, Math.max(lo, n)) : lo;
}
