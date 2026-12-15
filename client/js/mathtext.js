// Rich text for questions: $inline$ / $$display$$ LaTeX via KaTeX, plus **bold** and *italic*.
import katex from '../vendor/katex/katex.mjs';

const esc = (s) => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function md(s) {
  return esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*(.+?)\*/g, '<em>$1</em>').replace(/\n/g, '<br>');
}

export function renderRich(text) {
  const src = String(text ?? '');
  let out = '', i = 0;
  const re = /\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g;
  let m;
  while ((m = re.exec(src))) {
    out += md(src.slice(i, m.index));
    const display = m[1] !== undefined;
    try { out += katex.renderToString(display ? m[1] : m[2], { displayMode: display, throwOnError: false, strict: 'ignore' }); }
    catch { out += esc(m[0]); }
    i = m.index + m[0].length;
  }
  return out + md(src.slice(i));
}

export function setRich(el, text) { el.innerHTML = renderRich(text); return el; }
