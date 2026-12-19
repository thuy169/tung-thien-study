// Bộ "não" của giáo viên khi máy chủ chưa bật AI: trò chuyện, giải toán (phương trình bậc 1–2, biểu thức),
// tính khối lượng mol, tra kiến thức theo môn, tìm bài có lời giải trong bộ đề, ra bài cho học sinh.
import { EXTRA, fresh, unseen } from './npc-questions.js';
import { teacherCall } from './teachers-data.js';

export const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/\s+/g, ' ').trim();
const pick = (a) => a[Math.floor(Math.random() * a.length)];

// ---------------------------------------------------------------- numbers
function frac(v) {
  if (!isFinite(v)) return String(v);
  if (Math.abs(v - Math.round(v)) < 1e-9) return String(Math.round(v));
  for (let d = 2; d <= 60; d++) { const n = Math.round(v * d); if (Math.abs(v * d - n) < 1e-9) return (n < 0 ? '-' : '') + `\\dfrac{${Math.abs(n)}}{${d}}`; }
  return String(Math.round(v * 1e6) / 1e6).replace('.', '{,}');
}
const fmt = frac;
function sqrtText(n) {   // √n simplified: 12 → 2√3
  if (n < 0) return null;
  let a = 1, b = Math.round(n);
  if (Math.abs(n - b) > 1e-9) return null;
  for (let k = Math.floor(Math.sqrt(b)); k > 1; k--) if (b % (k * k) === 0) { a = k; b /= k * k; break; }
  return b === 1 ? String(a) : (a === 1 ? '' : a) + `\\sqrt{${b}}`;
}

// ---------------------------------------------------------------- 1. Toán: phương trình / biểu thức
function extractMath(text) {
  const t = String(text).replace(/[×·]/g, '*').replace(/÷|:/g, '/').replace(/−|–/g, '-').replace(/²/g, '^2').replace(/³/g, '^3').replace(/,(\d)/g, '.$1');
  const runs = t.match(/[0-9xX+\-*/^().=\s√]{3,}/g) || [];
  return runs.map(s => s.trim()).filter(s => /\d|x/i.test(s) && /[+\-*/^=]|\d\s*x|x\s*\^/.test(s)).sort((a, b) => b.length - a.length)[0] || null;
}
function toJs(expr) {
  let e = expr.replace(/X/g, 'x').replace(/\s+/g, '').replace(/√(\d+(\.\d+)?|x)/g, 'S($1)').replace(/√\(/g, 'S(');
  e = e.replace(/(\d)(x|\(|S)/g, '$1*$2').replace(/\)(\(|x|\d|S)/g, ')*$1').replace(/x(\(|\d|S)/g, 'x*$1').replace(/\^/g, '**');
  if (!/^[0-9x+\-*/().S]*$/.test(e) || !e) return null;
  return e;
}
export function solveMath(text) {
  const m = extractMath(text); if (!m) return null;
  try {
    if (m.includes('=')) {
      const [l, r] = m.split('=');
      if (!/x/i.test(m)) return null;
      const L = toJs(l), Rr = toJs(r); if (!L || !Rr) return null;
      const f = Function('S', 'x', `"use strict";return (${L})-(${Rr});`).bind(null, Math.sqrt);
      const f0 = f(0), f1 = f(1), f2 = f(2), f3 = f(3), fm = f(-1.5);
      const a = (f2 - 2 * f1 + f0) / 2, b = f1 - f0 - a, c = f0;
      const poly = (x) => a * x * x + b * x + c;
      const isPoly = [f3, fm].every((v, i) => Math.abs(v - poly(i ? -1.5 : 3)) < 1e-7 * (1 + Math.abs(v)));
      const eq = `$${m.replace(/\*/g, '\\cdot ').replace(/=/, ' = ')}$`;
      if (isPoly && Math.abs(a) < 1e-12) {
        if (Math.abs(b) < 1e-12) return Math.abs(c) < 1e-12 ? `Phương trình ${eq} đúng với **mọi** $x$.` : `Phương trình ${eq} **vô nghiệm** (rút gọn được $${fmt(c)} = 0$, vô lý).`;
        return `Đây là phương trình bậc nhất. Chuyển vế, đưa về dạng $ax + b = 0$:\n\n$${fmt(b)}x ${c < 0 ? '-' : '+'} ${fmt(Math.abs(c))} = 0$\n\n$\\Rightarrow x = ${fmt(-c / b)}$\n\nEm thay lại $x$ vào phương trình ban đầu để kiểm tra nhé.`;
      }
      if (isPoly) {
        const D = b * b - 4 * a * c;
        let s = `Đưa về dạng $ax^2 + bx + c = 0$ với $a = ${fmt(a)}$, $b = ${fmt(b)}$, $c = ${fmt(c)}$.\n\n$\\Delta = b^2 - 4ac = ${fmt(D)}$\n\n`;
        if (D < -1e-12) return s + '$\\Delta < 0$ nên phương trình **vô nghiệm** (trên tập số thực).';
        if (Math.abs(D) < 1e-12) return s + `$\\Delta = 0$ nên phương trình có nghiệm kép $x = -\\dfrac{b}{2a} = ${fmt(-b / (2 * a))}$.`;
        const x1 = (-b + Math.sqrt(D)) / (2 * a), x2 = (-b - Math.sqrt(D)) / (2 * a), sq = sqrtText(D);
        const exact = sq && sq.includes('sqrt') ? `$x = \\dfrac{${fmt(-b)} \\pm ${sq}}{${fmt(2 * a)}}$, tức là ` : '';
        return s + `$\\Delta > 0$ nên phương trình có hai nghiệm phân biệt:\n\n${exact}$x_1 = ${fmt(x1)}$, $x_2 = ${fmt(x2)}$\n\nKiểm tra nhanh bằng Vi-ét: $x_1 + x_2 = -\\dfrac{b}{a} = ${fmt(-b / a)}$, $x_1 x_2 = \\dfrac{c}{a} = ${fmt(c / a)}$.`;
      }
      // not a polynomial of degree ≤ 2: find roots numerically
      const roots = [];
      for (let x = -50; x < 50; x += 0.05) {
        let lo = x, hi = x + 0.05, flo = f(lo), fhi = f(hi);
        if (!isFinite(flo) || !isFinite(fhi) || flo * fhi > 0) continue;
        for (let k = 0; k < 60; k++) { const mid = (lo + hi) / 2, fm2 = f(mid); if (flo * fm2 <= 0) { hi = mid; } else { lo = mid; flo = fm2; } }
        const r = (lo + hi) / 2; if (Math.abs(f(r)) < 1e-6 && !roots.some(q => Math.abs(q - r) < 1e-4)) roots.push(r);
      }
      return roots.length ? `Phương trình ${eq} không phải bậc 1 hay bậc 2, cô dò nghiệm trên đoạn $[-50; 50]$ được: ${roots.slice(0, 6).map(r => `$x \\approx ${fmt(r)}$`).join(', ')}.\n\nEm thử tìm cách đặt ẩn phụ để giải chính xác nhé.` : `Cô dò trên đoạn $[-50; 50]$ không thấy nghiệm của ${eq}. Em kiểm tra lại đề xem.`;
    }
    if (/x/i.test(m)) return null;
    const js = toJs(m); if (!js) return null;
    const v = Function('S', `"use strict";return (${js});`)(Math.sqrt);
    if (!isFinite(v)) return null;
    return `$${m.replace(/\*/g, '\\cdot ').replace(/\//g, ':')} = ${fmt(v)}$\n\nNhớ thứ tự: trong ngoặc trước, rồi lũy thừa, nhân chia, cuối cùng cộng trừ.`;
  } catch { return null; }
}

// ---------------------------------------------------------------- 2. Hóa: khối lượng mol
const AM = { H: 1, He: 4, Li: 7, Be: 9, B: 11, C: 12, N: 14, O: 16, F: 19, Ne: 20, Na: 23, Mg: 24, Al: 27, Si: 28, P: 31, S: 32, Cl: 35.5, Ar: 40, K: 39, Ca: 40, Cr: 52, Mn: 55, Fe: 56, Co: 59, Ni: 59, Cu: 64, Zn: 65, Br: 80, Ag: 108, Sn: 119, I: 127, Ba: 137, Au: 197, Hg: 201, Pb: 207 };
function parseFormula(f) {
  let i = 0;
  const group = () => {
    const out = {};
    while (i < f.length && f[i] !== ')') {
      let part;
      if (f[i] === '(') { i++; part = group(); i++; }
      else { const m = f.slice(i).match(/^[A-Z][a-z]?/); if (!m || !(m[0] in AM)) throw 0; part = { [m[0]]: 1 }; i += m[0].length; }
      const n = f.slice(i).match(/^\d+/); const k = n ? Number(n[0]) : 1; if (n) i += n[0].length;
      for (const [e, c] of Object.entries(part)) out[e] = (out[e] || 0) + c * k;
    }
    return out;
  };
  return group();
}
export function molarMass(text) {
  const cands = String(text).match(/\b(?:\d?[A-Z][a-z]?\d*|\([A-Za-z0-9]+\)\d*)+(?:[.·]\d*(?:[A-Z][a-z]?\d*)+)?\b/g) || [];
  for (const c of cands.sort((a, b) => b.length - a.length)) {
    if (c.length < 2 && !(c in AM)) continue;
    try {
      const parts = c.split(/[.·]/); const tot = {};
      for (let p of parts) { const mul = p.match(/^\d+/); if (mul) p = p.slice(mul[0].length); const e = parseFormula(p); for (const [k, v] of Object.entries(e)) tot[k] = (tot[k] || 0) + v * (mul ? Number(mul[0]) : 1); }
      const els = Object.entries(tot); if (!els.length || (els.length === 1 && els[0][1] === 1 && c.length > 2)) continue;
      const M = els.reduce((s, [e, n]) => s + AM[e] * n, 0);
      const disp = parts.map(p => p.replace(/^(\d*)(.*)$/, (m0, k, r) => k + r.replace(/(\d+)/g, '_{$1}'))).join(' \\cdot ');
      return `Khối lượng mol của $\\mathrm{${disp}}$:\n\n$M = ${els.map(([e, n]) => `${n > 1 ? n + '\\cdot ' : ''}${AM[e]}`).join(' + ')} = ${String(M).replace('.', ',')}$ g/mol\n\n(${els.map(([e, n]) => `${n} nguyên tử ${e}`).join(', ')}). Từ đó $n = \\dfrac{m}{M}$ nhé em.`;
    } catch { /* not a formula */ }
  }
  return null;
}

// ---------------------------------------------------------------- 3. Kiến thức theo môn
const KB = {
  toan: [
    [['pytago', 'pitago', 'tam giac vuong', 'canh huyen'], 'Định lý Py-ta-go: trong tam giác vuông, bình phương cạnh huyền bằng tổng bình phương hai cạnh góc vuông: $a^2 = b^2 + c^2$. Ví dụ hai cạnh góc vuông 3 và 4 thì cạnh huyền là 5.'],
    [['dao ham'], 'Một số đạo hàm hay dùng: $(x^n)\' = n x^{n-1}$, $(\\sin x)\' = \\cos x$, $(\\cos x)\' = -\\sin x$, $(e^x)\' = e^x$, $(\\ln x)\' = \\dfrac{1}{x}$. Quy tắc: $(uv)\' = u\'v + uv\'$, $\\left(\\dfrac{u}{v}\\right)\' = \\dfrac{u\'v - uv\'}{v^2}$.'],
    [['tich phan', 'nguyen ham'], 'Nguyên hàm cơ bản: $\\int x^n dx = \\dfrac{x^{n+1}}{n+1} + C$ $(n \\ne -1)$, $\\int \\dfrac{1}{x}dx = \\ln|x| + C$, $\\int e^x dx = e^x + C$. Tích phân: $\\int_a^b f(x)dx = F(b) - F(a)$.'],
    [['logarit', 'log'], 'Logarit: $\\log_a b = c \\Leftrightarrow a^c = b$ (với $0 < a \\ne 1$, $b > 0$). Tính chất: $\\log_a(bc) = \\log_a b + \\log_a c$, $\\log_a b^n = n\\log_a b$, đổi cơ số $\\log_a b = \\dfrac{\\log_c b}{\\log_c a}$.'],
    [['luong giac', 'sin', 'cos', 'tan'], 'Công thức lượng giác cơ bản: $\\sin^2 x + \\cos^2 x = 1$, $\\tan x = \\dfrac{\\sin x}{\\cos x}$, $\\sin 2x = 2\\sin x\\cos x$, $\\cos 2x = \\cos^2 x - \\sin^2 x$. Mẹo nhớ giá trị đặc biệt: $\\sin 30° = \\dfrac12$, $\\sin 45° = \\dfrac{\\sqrt2}{2}$, $\\sin 60° = \\dfrac{\\sqrt3}{2}$.'],
    [['xac suat', 'to hop', 'chinh hop', 'hoan vi'], 'Hoán vị $P_n = n!$; chỉnh hợp $A_n^k = \\dfrac{n!}{(n-k)!}$ (có thứ tự); tổ hợp $C_n^k = \\dfrac{n!}{k!(n-k)!}$ (không thứ tự). Xác suất $P(A) = \\dfrac{n(A)}{n(\\Omega)}$.'],
    [['cap so cong', 'cap so nhan'], 'Cấp số cộng: $u_n = u_1 + (n-1)d$, $S_n = \\dfrac{n(u_1 + u_n)}{2}$. Cấp số nhân: $u_n = u_1 q^{n-1}$, $S_n = u_1\\dfrac{1 - q^n}{1 - q}$ $(q \\ne 1)$.'],
    [['phuong trinh bac hai', 'delta', 'vi et', 'viet'], 'Phương trình $ax^2 + bx + c = 0$: $\\Delta = b^2 - 4ac$. $\\Delta > 0$: hai nghiệm $x = \\dfrac{-b \\pm \\sqrt\\Delta}{2a}$; $\\Delta = 0$: nghiệm kép; $\\Delta < 0$: vô nghiệm. Vi-ét: $x_1 + x_2 = -\\dfrac ba$, $x_1x_2 = \\dfrac ca$. Em gõ thẳng phương trình (vd: x^2-5x+6=0) cô giải từng bước cho.'],
    [['the tich', 'khoi chop', 'lang tru', 'khoi cau'], 'Thể tích: khối chóp $V = \\dfrac13 Bh$, lăng trụ $V = Bh$, khối cầu $V = \\dfrac43\\pi R^3$, khối nón $V = \\dfrac13\\pi r^2h$, khối trụ $V = \\pi r^2 h$.'],
  ],
  van: [
    [['nghi luan xa hoi', 'nlxh'], 'Bài nghị luận xã hội (200 chữ): Mở – nêu vấn đề; Thân – giải thích, phân tích biểu hiện, nguyên nhân/ý nghĩa, dẫn chứng thực tế, phản đề; Kết – bài học nhận thức và hành động của bản thân. Nhớ có dẫn chứng cụ thể, gần gũi.'],
    [['nghi luan van hoc', 'phan tich', 'cam nhan'], 'Phân tích tác phẩm: giới thiệu tác giả – tác phẩm – vấn đề; phân tích theo luận điểm (nội dung + nghệ thuật đan xen, trích dẫn ngắn); đánh giá giá trị và nét riêng; liên hệ, mở rộng. Đừng kể lại tác phẩm nhé!'],
    [['truyen kieu', 'nguyen du'], '"Truyện Kiều" (Đoạn trường tân thanh) của Nguyễn Du gồm 3.254 câu lục bát. Giá trị hiện thực: phơi bày xã hội phong kiến bất công; giá trị nhân đạo: cảm thương số phận con người, trân trọng vẻ đẹp và khát vọng tình yêu, tự do.'],
    [['bien phap tu tu', 'so sanh', 'an du', 'hoan du', 'nhan hoa', 'dieu ngu'], 'Biện pháp tu từ hay gặp: so sánh, ẩn dụ (dựa trên nét tương đồng), hoán dụ (dựa trên quan hệ gần gũi), nhân hóa, điệp ngữ, liệt kê, nói quá, nói giảm. Khi phân tích: gọi tên → chỉ ra từ ngữ → nêu tác dụng (gợi hình, gợi cảm, nhấn mạnh…).'],
    [['tay tien', 'quang dung'], '"Tây Tiến" (Quang Dũng, 1948): nỗi nhớ về đoàn quân Tây Tiến và núi rừng Tây Bắc; hình tượng người lính hào hoa, bi tráng; bút pháp lãng mạn kết hợp hiện thực.'],
    [['vo chong a phu', 'to hoai', 'mi'], '"Vợ chồng A Phủ" (Tô Hoài): số phận Mị và A Phủ dưới ách thống trị của thống lý Pá Tra; sức sống tiềm tàng của Mị (đêm tình mùa xuân, cắt dây trói cứu A Phủ) – giá trị nhân đạo sâu sắc.'],
    [['ngu van', 'mo bai', 'ket bai'], 'Mở bài gián tiếp: dẫn từ vấn đề chung/ý thơ/câu nói nổi tiếng → giới thiệu tác giả, tác phẩm → nêu vấn đề nghị luận. Kết bài: khẳng định lại giá trị, cảm nghĩ, liên hệ bản thân. Viết 3–5 câu là vừa.'],
  ],
  anh: [
    [['hien tai hoan thanh', 'present perfect'], 'Present perfect: S + have/has + V3. Dùng cho hành động đã xảy ra, còn liên quan tới hiện tại; dấu hiệu: already, yet, just, ever, never, since, for. Ví dụ: I have lived here for 5 years.'],
    [['qua khu don', 'past simple'], 'Past simple: S + V2/V-ed. Dấu hiệu: yesterday, last…, …ago, in 2010. Ví dụ: She visited Son Tay Citadel last week.'],
    [['bi dong', 'passive'], 'Câu bị động: S + be (chia theo thì) + V3 (+ by O). Ví dụ: They built the citadel in 1822 → The citadel was built in 1822.'],
    [['cau dieu kien', 'conditional', 'if'], 'Câu điều kiện: Loại 1 – If + HTĐ, will + V (có thể xảy ra). Loại 2 – If + QKĐ, would + V (không có thật ở hiện tại; were cho mọi ngôi). Loại 3 – If + QKHT, would have + V3 (không có thật trong quá khứ).'],
    [['menh de quan he', 'relative', 'who', 'which', 'whose'], 'Mệnh đề quan hệ: who (người, chủ ngữ), whom (người, tân ngữ), which (vật), whose (sở hữu), that (thay who/which trong mệnh đề xác định). Không dùng that sau dấu phẩy.'],
    [['tu vung', 'vocabulary', 'hoc tu'], 'Học từ vựng hiệu quả: học theo chủ đề, mỗi từ kèm 1 câu ví dụ, ôn lại theo kiểu lặp lại ngắt quãng (1–3–7 ngày), và dùng ngay khi nói/viết.'],
    [['phat am', 'pronunciation', 'trong am', 'stress'], 'Trọng âm: đa số danh từ/tính từ 2 âm tiết nhấn âm 1 (TAble, HAPpy), động từ 2 âm tiết nhấn âm 2 (beGIN). Đuôi -tion, -sion, -ic nhấn ngay trước đuôi (inforMAtion, eCOnomic).'],
  ],
  ly: [
    [['dinh luat newton', 'niu ton', 'newton'], 'Ba định luật Niu-tơn: (1) không có lực tác dụng thì vật đứng yên hoặc chuyển động thẳng đều; (2) $\\vec a = \\dfrac{\\vec F}{m}$; (3) lực và phản lực trực đối, cùng độ lớn, khác điểm đặt.'],
    [['dao dong dieu hoa', 'con lac'], 'Dao động điều hòa: $x = A\\cos(\\omega t + \\varphi)$, $v_{max} = \\omega A$, $a_{max} = \\omega^2 A$. Con lắc lò xo $\\omega = \\sqrt{\\dfrac km}$; con lắc đơn $T = 2\\pi\\sqrt{\\dfrac{\\ell}{g}}$.'],
    [['dinh luat om', 'ohm', 'dien tro'], 'Định luật Ôm: $I = \\dfrac UR$. Nối tiếp: $R = R_1 + R_2$; song song: $\\dfrac1R = \\dfrac1{R_1} + \\dfrac1{R_2}$. Công suất $P = UI = I^2R$.'],
    [['song', 'buoc song', 'giao thoa'], 'Sóng: $\\lambda = vT = \\dfrac vf$. Giao thoa hai nguồn cùng pha: cực đại khi $d_2 - d_1 = k\\lambda$, cực tiểu khi $d_2 - d_1 = (k + \\tfrac12)\\lambda$.'],
    [['dong nang', 'the nang', 'co nang', 'nang luong'], 'Động năng $W_d = \\tfrac12 mv^2$, thế năng trọng trường $W_t = mgh$, cơ năng $W = W_d + W_t$ – bảo toàn khi chỉ có lực thế (bỏ qua ma sát).'],
    [['quang dien', 'photon', 'luong tu'], 'Năng lượng photon $\\varepsilon = hf = \\dfrac{hc}{\\lambda}$. Hiện tượng quang điện xảy ra khi $\\lambda \\le \\lambda_0$; công thức Anh-xtanh $hf = A + W_{d,max}$.'],
  ],
  hoa: [
    [['mol', 'so mol'], 'Số mol: $n = \\dfrac mM = \\dfrac{V}{22{,}4}$ (khí ở đktc) $= C_M \\cdot V$ (dung dịch). Em gõ công thức chất (vd: H2SO4, CuSO4.5H2O) cô tính khối lượng mol cho.'],
    [['ph', 'axit', 'bazo'], '$\\mathrm{pH} = -\\lg[\\mathrm{H^+}]$. pH < 7: axit, pH = 7: trung tính, pH > 7: bazơ. Quỳ tím hóa đỏ trong axit, hóa xanh trong bazơ.'],
    [['can bang', 'phuong trinh phan ung'], 'Cân bằng phương trình: đếm nguyên tử từng nguyên tố hai vế, cân bằng nguyên tố xuất hiện ít nhất trước, O và H để sau; với phản ứng oxi hóa – khử dùng phương pháp thăng bằng electron.'],
    [['oxi hoa', 'khu', 'electron'], 'Chất khử là chất nhường electron (số oxi hóa tăng), chất oxi hóa là chất nhận electron (số oxi hóa giảm). Mẹo nhớ: "Khử cho – O nhận".'],
    [['bang tuan hoan', 'nhom', 'chu ki'], 'Bảng tuần hoàn: số thứ tự ô = số proton; số chu kì = số lớp electron; nhóm A: số thứ tự nhóm = số electron lớp ngoài cùng. Trong chu kì, bán kính giảm và tính phi kim tăng từ trái sang phải.'],
    [['este', 'huu co', 'ancol'], 'Este: RCOOR\'. Thủy phân trong axit là thuận nghịch; trong kiềm (xà phòng hóa) là một chiều: $\\mathrm{RCOOR\' + NaOH \\to RCOONa + R\'OH}$.'],
  ],
  sinh: [
    [['adn', 'dna', 'gen'], 'ADN gồm 2 mạch xoắn kép, các nu liên kết bổ sung A–T (2 liên kết H), G–X (3 liên kết H). $N = 2A + 2G$, chiều dài $L = \\dfrac N2 \\cdot 3{,}4$ Å.'],
    [['nguyen phan', 'giam phan'], 'Nguyên phân: 1 tế bào (2n) → 2 tế bào con (2n), giúp cơ thể lớn lên. Giảm phân: 1 tế bào (2n) → 4 tế bào (n), tạo giao tử; có trao đổi chéo tạo biến dị tổ hợp.'],
    [['menden', 'mendel', 'lai', 'di truyen'], 'Menđen: lai một cặp tính trạng P thuần chủng khác nhau → F1 đồng tính trội, F2 phân li 3 trội : 1 lặn. Lai phân tích: lai với cá thể lặn để kiểm tra kiểu gen.'],
    [['quang hop'], 'Quang hợp: $6\\mathrm{CO_2} + 6\\mathrm{H_2O} \\xrightarrow{\\text{ánh sáng, diệp lục}} \\mathrm{C_6H_{12}O_6} + 6\\mathrm{O_2}$. Pha sáng ở tilacoit, pha tối (chu trình Canvin) ở chất nền lục lạp.'],
    [['ho hap', 'ti the'], 'Hô hấp tế bào ở ti thể: đường phân → chu trình Crep → chuỗi truyền electron, tạo khoảng 30–32 ATP từ 1 glucôzơ.'],
    [['dot bien'], 'Đột biến gen: mất, thêm, thay thế cặp nu. Đột biến NST: cấu trúc (mất đoạn, lặp đoạn, đảo đoạn, chuyển đoạn) và số lượng (lệch bội, đa bội).'],
  ],
  su: [
    [['dien bien phu'], 'Chiến dịch Điện Biên Phủ (13/3 – 7/5/1954) toàn thắng "lừng lẫy năm châu, chấn động địa cầu", buộc Pháp kí Hiệp định Giơ-ne-vơ (21/7/1954).'],
    [['30/4', '1975', 'ho chi minh', 'thong nhat'], 'Chiến dịch Hồ Chí Minh kết thúc thắng lợi ngày 30/4/1975, giải phóng hoàn toàn miền Nam, thống nhất đất nước.'],
    [['cach mang thang tam', '1945', 'doc lap'], 'Cách mạng tháng Tám 1945 thành công; ngày 2/9/1945 Chủ tịch Hồ Chí Minh đọc Tuyên ngôn độc lập tại Quảng trường Ba Đình, khai sinh nước Việt Nam Dân chủ Cộng hòa.'],
    [['son tay', 'thanh co', 'phung hung', 'ngo quyen'], 'Sơn Tây là "đất hai vua": quê hương Phùng Hưng (Bố Cái Đại vương) và Ngô Quyền – người đánh tan quân Nam Hán trên sông Bạch Đằng năm 938. Thành cổ Sơn Tây xây năm 1822 bằng đá ong.'],
    [['chien tranh the gioi', 'the chien'], 'Chiến tranh thế giới thứ hai (1939–1945) kết thúc với thắng lợi của phe Đồng minh; Liên hợp quốc ra đời năm 1945.'],
    [['doi moi', '1986'], 'Đại hội VI (12/1986) mở đầu công cuộc Đổi mới: chuyển sang kinh tế thị trường định hướng xã hội chủ nghĩa, mở cửa hội nhập.'],
  ],
  dia: [
    [['atlat', 'ban do'], 'Dùng Atlat: đọc kĩ trang cần dùng, chú giải, tỉ lệ; với câu hỏi so sánh hãy lấy số liệu cụ thể. Nhớ: Atlat được mang vào phòng thi.'],
    [['khi hau', 'gio mua'], 'Việt Nam có khí hậu nhiệt đới ẩm gió mùa: gió mùa Đông Bắc (mùa đông lạnh ở miền Bắc), gió mùa Tây Nam (mưa lớn mùa hạ). Dãy Bạch Mã là ranh giới khí hậu hai miền.'],
    [['song hong', 'dong bang'], 'Đồng bằng sông Hồng do sông Hồng và sông Thái Bình bồi đắp, có hệ thống đê; đồng bằng sông Cửu Long rộng nhất, không có đê, có nhiều kênh rạch.'],
    [['bieu do'], 'Chọn biểu đồ: tròn – cơ cấu (ít năm); miền – cơ cấu nhiều năm; đường – tốc độ tăng trưởng; cột – so sánh quy mô; kết hợp cột + đường – hai đại lượng khác đơn vị.'],
    [['dan so', 'dan cu'], 'Dân số Việt Nam khoảng 100 triệu người (2023), phân bố không đều: đông ở đồng bằng, thưa ở miền núi; tỉ lệ dân thành thị đang tăng.'],
  ],
  ktpl: [
    [['hien phap'], 'Hiến pháp là luật cơ bản của Nhà nước, có hiệu lực pháp lí cao nhất. Hiến pháp hiện hành của Việt Nam được thông qua năm 2013.'],
    [['quyen', 'nghia vu', 'cong dan'], 'Công dân bình đẳng trước pháp luật về quyền và nghĩa vụ, không bị phân biệt giới tính, dân tộc, tôn giáo… Ví dụ nghĩa vụ: bảo vệ Tổ quốc, đóng thuế, tuân theo Hiến pháp và pháp luật.'],
    [['thi truong', 'cung cau', 'gia ca'], 'Quy luật cung – cầu: cung > cầu thì giá giảm; cung < cầu thì giá tăng. Giá cả lại điều tiết sản xuất và tiêu dùng.'],
    [['thue'], 'Thuế là khoản nộp bắt buộc vào ngân sách nhà nước, dùng để xây trường, đường, bệnh viện… Có thuế trực thu (thu nhập cá nhân, thu nhập doanh nghiệp) và gián thu (giá trị gia tăng).'],
    [['vi pham', 'trach nhiem phap li'], 'Vi phạm pháp luật có 4 loại: hình sự, hành chính, dân sự, kỉ luật – tương ứng với trách nhiệm pháp lí. Từ đủ 16 tuổi phải chịu trách nhiệm hình sự về mọi tội phạm (trừ một số trường hợp luật định).'],
    [['tiet kiem', 'tai chinh ca nhan', 'chi tieu'], 'Quản lí tiền cá nhân: ghi chép thu – chi, chia tiền theo mục (thiết yếu, tiết kiệm, học tập, giải trí), mua sắm theo nhu cầu chứ không theo cảm hứng.'],
  ],
  tin: [
    [['python', 'vong lap', 'for', 'while'], 'Vòng lặp Python:\n`for i in range(1, 11): print(i)` in 1→10;\n`while n > 0: n -= 1` lặp đến khi điều kiện sai. Nhớ thụt lề 4 dấu cách.'],
    [['ham', 'def', 'function'], 'Hàm Python: `def tong(a, b):\n    return a + b` rồi gọi `tong(2, 3)`. Hàm giúp tái sử dụng code và chia nhỏ bài toán.'],
    [['danh sach', 'list', 'mang'], 'List: `a = [3, 1, 2]`, `a.append(5)`, `a.sort()`, `len(a)`, `sum(a)`, `max(a)`. Duyệt: `for x in a: ...`. Chỉ số bắt đầu từ 0.'],
    [['thuat toan', 'sap xep', 'tim kiem'], 'Tìm kiếm nhị phân trên dãy đã sắp xếp: so với phần tử giữa, bỏ một nửa → $O(\\log n)$. Sắp xếp nổi bọt $O(n^2)$, sắp xếp nhanh trung bình $O(n \\log n)$.'],
    [['he nhi phan', 'nhi phan', 'bit', 'byte'], 'Đổi thập phân → nhị phân: chia 2 lấy dư, đọc ngược. Ví dụ $13 = 1101_2$. 1 byte = 8 bit, biểu diễn 256 giá trị.'],
    [['mang may tinh', 'internet', 'ip', 'bao mat', 'mat khau'], 'An toàn trên mạng: mật khẩu dài, mỗi tài khoản một mật khẩu, bật xác thực 2 lớp, không bấm link lạ, không chia sẻ mã OTP cho bất kì ai.'],
  ],
  congnghe: [
    [['mach dien', 'dien tro', 'led'], 'Mắc LED: luôn có điện trở hạn dòng, $R = \\dfrac{U_{nguon} - U_{LED}}{I}$, ví dụ nguồn 5 V, LED 2 V, 20 mA → $R = 150\\ \\Omega$. Chân dài của LED là cực dương.'],
    [['arduino', 'robot', 'cam bien'], 'Robot cơ bản gồm: bộ điều khiển (Arduino), cảm biến (siêu âm, dò line), cơ cấu chấp hành (động cơ, servo) và nguồn. Chương trình chạy vòng `loop()` đọc cảm biến → quyết định → điều khiển động cơ.'],
    [['ban ve', 've ki thuat', 'hinh chieu'], 'Bản vẽ kĩ thuật: hình chiếu đứng (nhìn từ trước), hình chiếu bằng (nhìn từ trên, đặt dưới hình chiếu đứng), hình chiếu cạnh (nhìn từ trái, đặt bên phải).'],
    [['an toan dien'], 'An toàn điện: không chạm tay ướt vào thiết bị điện, ngắt cầu dao trước khi sửa, dùng dụng cụ cách điện; khi có người bị điện giật phải ngắt nguồn trước khi cứu.'],
    [['trong trot', 'chan nuoi', 'nong nghiep'], 'Công nghệ trồng trọt: chọn giống phù hợp, làm đất, bón phân cân đối N–P–K, tưới tiêu hợp lí, phòng trừ sâu bệnh tổng hợp (IPM) hạn chế thuốc hóa học.'],
  ],
  amnhac: [
    [['not nhac', 'khuong nhac', 'do re mi'], 'Bảy nốt nhạc: Đô – Rê – Mi – Fa – Son – La – Si, viết trên khuông 5 dòng. Hình nốt: tròn (4 phách), trắng (2), đen (1), móc đơn (1/2).'],
    [['nhip', 'phach'], 'Nhịp 2/4: mỗi ô nhịp 2 phách, phách 1 mạnh; nhịp 3/4 (kiểu valse): mạnh – nhẹ – nhẹ; nhịp 4/4: mạnh – nhẹ – mạnh vừa – nhẹ.'],
    [['dan tranh', 'nhac cu dan toc'], 'Nhạc cụ dân tộc Việt Nam: đàn tranh, đàn bầu (một dây), sáo trúc, đàn nguyệt, đàn nhị, trống cơm, đàn T\'rưng. Em vào phòng Âm nhạc nhấn E vào đàn để chơi thử nhé.'],
    [['quan ho', 'ca tru', 'dan ca'], 'Dân ca quan họ Bắc Ninh (2009) và ca trù (2009) được UNESCO ghi danh là di sản văn hóa phi vật thể; Nhã nhạc cung đình Huế được ghi danh năm 2003.'],
    [['hat', 'luyen giong', 'hat hay'], 'Hát hay: thở bằng bụng, mở khẩu hình, hát đúng cao độ trước rồi mới đến luyến láy; khởi động giọng bằng các âm "mi – mê – ma – mô – mu".'],
  ],
  mythuat: [
    [['mau sac', 'pha mau', 'mau co ban'], 'Ba màu cơ bản (hội họa): đỏ, vàng, lam. Pha: đỏ + vàng = cam, vàng + lam = lục, đỏ + lam = tím. Màu bổ túc đặt cạnh nhau làm nhau nổi bật (đỏ – lục, cam – lam).'],
    [['bo cuc'], 'Bố cục: quy tắc 1/3 – đặt chủ thể ở giao điểm các đường chia ba; có mảng chính – phụ, đậm – nhạt, tránh đặt mọi thứ dàn đều.'],
    [['phoi canh', 'xa gan'], 'Luật xa gần: vật ở xa nhỏ hơn, nhạt và ít chi tiết hơn; các đường song song hội tụ về điểm tụ trên đường chân trời.'],
    [['ve chan dung', 'khuon mat'], 'Tỉ lệ khuôn mặt: mắt nằm ở khoảng giữa chiều cao đầu; khoảng cách hai mắt bằng một con mắt; đáy mũi ở khoảng giữa mắt và cằm.'],
    [['tranh dong ho', 'dan gian'], 'Tranh Đông Hồ (Bắc Ninh) in trên giấy dó quét điệp, màu lấy từ thiên nhiên (than lá tre, sỏi son, hoa hòe…). Các bức nổi tiếng: Đám cưới chuột, Lợn ăn cây ráy.'],
  ],
  gdtc: [
    [['khoi dong'], 'Khởi động 5–10 phút trước khi tập: xoay các khớp cổ, vai, hông, gối, cổ chân; chạy nhẹ; ép dẻo. Giúp tránh chấn thương.'],
    [['bong ro', 'nem ro'], 'Ném rổ tại chỗ: chân rộng bằng vai, khuỵu gối, tay thuận đỡ bóng, tay kia giữ bên; duỗi gối – vươn tay – bật cổ tay theo một đường. Trong game: giữ E rồi thả khi thanh lực vào vùng xanh!'],
    [['chay ben', 'chay dai'], 'Chạy bền: hít vào bằng mũi, thở ra bằng miệng theo nhịp 2–2; giữ tốc độ đều; sau khi chạy đi bộ thả lỏng, không ngồi ngay.'],
    [['bong da', 'da bong'], 'Sút bóng bằng mu bàn chân: chân trụ đặt cạnh bóng, mũi chân trụ hướng về đích, khóa cổ chân, tiếp xúc giữa bóng.'],
    [['chan thuong', 'bong gan', 'chuot rut'], 'Bong gân: nguyên tắc chườm lạnh – nghỉ – băng ép – kê cao (RICE), không xoa bóp ngay. Chuột rút: kéo giãn nhẹ cơ, uống nước.'],
    [['bong chuyen'], 'Bóng chuyền: chuyền bước 1 bằng đệm bóng (hai tay khép, đánh bằng cẳng tay), chuyền bước 2 bằng chuyền cao tay, bước 3 đập bóng. Mỗi đội chạm tối đa 3 lần.'],
  ],
  gdqp: [
    [['diem danh', 'tap hop', 'doi ngu', 'nghiem'], 'Đội ngũ từng người: "Nghiêm" – hai gót chân sát nhau, hai bàn chân mở 45°, tay áp đùi, mắt nhìn thẳng; "Nghỉ" – chùng gối trái. Tập hợp hàng ngang: chỉ huy hô "…thành 1 hàng ngang – TẬP HỢP!".'],
    [['so cuu', 'cam mau', 'bang bo'], 'Sơ cứu vết thương chảy máu: ép trực tiếp lên vết thương bằng gạc sạch, băng ép, nâng cao chi; chảy máu động mạch thì ép phía trên vết thương và đưa ngay đến cơ sở y tế.'],
    [['ban dau', 'chu quyen', 'bien dao', 'hoang sa', 'truong sa'], 'Việt Nam có chủ quyền đối với hai quần đảo Hoàng Sa (Đà Nẵng) và Trường Sa (Khánh Hòa); bảo vệ chủ quyền biển đảo là trách nhiệm của mọi công dân.'],
    [['luat nghia vu quan su', 'nhap ngu', 'nghia vu quan su'], 'Luật Nghĩa vụ quân sự: công dân nam đủ 18 – 25 tuổi (đang học đại học được tạm hoãn, tối đa đến 27 tuổi) thực hiện nghĩa vụ quân sự, thời gian phục vụ 24 tháng.'],
    [['an ninh mang', 'lua dao'], 'An ninh mạng: không chia sẻ thông tin cá nhân, không tin các cuộc gọi tự xưng công an yêu cầu chuyển tiền, báo ngay cho người lớn hoặc công an khi bị đe dọa trên mạng.'],
    [['vu khi', 'sung', 'luu dan'], 'Trong giờ GDQP, các em học cấu tạo và tính năng súng AK, lựu đạn tập bằng mô hình – tuyệt đối tuân thủ hiệu lệnh, không chĩa súng tập vào người khác.'],
  ],
  hdtn: [
    [['nghe', 'huong nghiep', 'chon nganh', 'dai hoc'], 'Chọn nghề theo 3 câu hỏi: Em thích gì? Em giỏi gì? Xã hội cần gì? Giao điểm của ba điều đó là nghề phù hợp. Em có thể làm trắc nghiệm Holland (RIASEC) để tham khảo.'],
    [['ky nang song', 'giao tiep', 'thuyet trinh'], 'Thuyết trình tốt: mở đầu bằng câu hỏi/câu chuyện, mỗi slide một ý, nhìn vào người nghe, tập trước 3 lần và canh giờ.'],
    [['quan ly thoi gian', 'ke hoach', 'lich hoc'], 'Quản lí thời gian: chia việc theo ma trận "quan trọng – khẩn cấp", học theo khối 25 phút nghỉ 5 phút (Pomodoro), viết danh sách việc cần làm mỗi tối.'],
    [['ap luc', 'stress', 'cang thang', 'buon'], 'Khi thấy áp lực: nói chuyện với người em tin tưởng, ngủ đủ giấc, vận động nhẹ, chia mục tiêu thành bước nhỏ. Em không phải tự gánh một mình đâu.'],
    [['tinh nguyen', 'hoat dong xa hoi', 'clb', 'cau lac bo'], 'Tham gia câu lạc bộ, hoạt động tình nguyện giúp em rèn kĩ năng làm việc nhóm, mở rộng bạn bè và có thêm trải nghiệm cho hồ sơ học bổng.'],
  ],
};
const TIPS = {
  toan: ['Làm lại bài sai ít nhất 2 lần, mỗi lần cách nhau vài ngày.', 'Đọc kĩ điều kiện xác định trước khi giải phương trình.', 'Với trắc nghiệm, thử thay đáp án và dùng máy tính cầm tay kiểm tra.'],
  van: ['Đọc tác phẩm gốc chứ đừng chỉ đọc bài mẫu.', 'Mỗi ngày ghi lại một câu văn hay và vì sao em thích nó.', 'Viết đoạn văn 200 chữ mỗi tuần theo một vấn đề thời sự.'],
  anh: ['Nghe tiếng Anh 15 phút mỗi ngày, chép lại câu em nghe được.', 'Học từ theo cụm (collocation): make a decision, do homework.', 'Tự nói một phút mỗi ngày về chủ đề bất kì.'],
  ly: ['Vẽ hình và đổi đơn vị về hệ SI trước khi tính.', 'Hiểu bản chất hiện tượng thì công thức tự nhớ.', 'Kiểm tra thứ nguyên của đáp số.'],
  hoa: ['Học thuộc hóa trị và dãy hoạt động hóa học.', 'Bảo toàn khối lượng và bảo toàn electron giải được rất nhiều bài.', 'Viết phương trình xong luôn kiểm tra cân bằng.'],
  sinh: ['Vẽ sơ đồ tư duy cho từng chương.', 'Bài tập di truyền: viết sơ đồ lai rõ ràng từng bước.', 'Liên hệ kiến thức với cơ thể mình để nhớ lâu.'],
  su: ['Học theo trục thời gian, mỗi mốc gắn với nguyên nhân – kết quả.', 'Kể lại sự kiện bằng lời của em như kể chuyện.', 'Lập bảng so sánh các giai đoạn.'],
  dia: ['Luyện kĩ năng đọc Atlat mỗi ngày một trang.', 'Nhận xét bảng số liệu: tổng quát trước, chi tiết sau, có số liệu dẫn chứng.', 'Liên hệ địa phương Sơn Tây, Hà Nội để nhớ bài.'],
  ktpl: ['Đọc tin thời sự và tìm luật liên quan.', 'Học qua tình huống: ai đúng, ai sai, vì sao.', 'Ghi nhớ từ khóa của từng quyền, nghĩa vụ.'],
  tin: ['Gõ code thật, đừng chỉ đọc.', 'Lỗi là bạn: đọc kĩ thông báo lỗi trước khi hỏi.', 'Chia bài toán lớn thành hàm nhỏ và thử từng phần.'],
  congnghe: ['Vẽ sơ đồ mạch trước khi lắp.', 'Kiểm tra cực tính linh kiện.', 'Ghi lại từng bước làm sản phẩm để làm báo cáo.'],
  amnhac: ['Nghe nhiều thể loại, nhận ra nhịp phách.', 'Tập đàn chậm và đều trước, nhanh sau.', 'Hát theo bản thu và ghi âm lại giọng mình.'],
  mythuat: ['Kí họa 10 phút mỗi ngày.', 'Quan sát ánh sáng – bóng đổ trên đồ vật quanh em.', 'Đừng sợ sai, cứ vẽ nhiều.'],
  gdtc: ['Ngủ đủ 8 tiếng, ăn sáng đầy đủ trước giờ thể dục.', 'Tập 30 phút mỗi ngày, đều đặn quan trọng hơn cường độ.', 'Uống nước từng ngụm nhỏ khi tập.'],
  gdqp: ['Nghe hiệu lệnh, làm đồng loạt và dứt khoát.', 'Học thuộc các động tác theo nhịp đếm.', 'Giữ kỉ luật – đó là sức mạnh của tập thể.'],
  hdtn: ['Mỗi tháng thử một hoạt động mới.', 'Hỏi người lớn về nghề của họ – em sẽ học được nhiều.', 'Ghi nhật kí trải nghiệm.'],
};
const PACK_SUBJECTS = { toan: ['math', 'toan'], van: ['literature', 'van', 'ngu van'], anh: ['english', 'tieng anh'], ly: ['physics', 'vat ly'], hoa: ['chemistry', 'hoa'], sinh: ['biology', 'sinh'], su: ['history', 'lich su'], dia: ['geography', 'dia'], tin: ['informatics', 'tin', 'computer'], ktpl: ['civics', 'ktpl', 'giao duc kinh te'] };

export function subjectQuestions(questions, tid) {
  const keys = PACK_SUBJECTS[tid] || [];
  return (questions || []).filter(q => keys.some(k => norm(q.subject).includes(k) || norm(q.subjectName || '').includes(k)));
}
export function kbSearch(tid, text) {
  const n = norm(text); let best = null, bs = 0;
  for (const [ks, a] of KB[tid] || []) { const s = ks.reduce((t, k) => t + (n.includes(k) ? k.length : 0), 0); if (s > bs) { bs = s; best = a; } }
  if (best) return best;
  // other subjects too (a question asked to the wrong teacher)
  for (const [id, list] of Object.entries(KB)) for (const [ks, a] of list) { const s = ks.reduce((t, k) => t + (n.includes(k) && k.length > 3 ? k.length : 0), 0); if (s > bs + 3) { bs = s; best = { a, id }; } }
  return best;
}
const STOP = new Set(['cho', 'em', 'hoi', 'bai', 'nay', 'the', 'nao', 'lam', 'sao', 'cach', 'giai', 'thay', 'co', 'gi', 'la', 'cua', 'voi', 'mot', 'cac', 'nhung', 'duoc', 'khong', 'tinh', 've', 'va', 'trong']);
function packSearch(questions, tid, text) {
  const words = norm(text).split(/[^a-z0-9]+/).filter(w => w.length >= 3 && !STOP.has(w));
  if (words.length < 2) return null;
  let best = null, bs = 0;
  for (const q of subjectQuestions(questions, tid)) {
    const hay = norm(q.prompt + ' ' + (q.topic || ''));
    const s = words.reduce((t, w) => t + (hay.includes(w) ? 1 : 0), 0);
    if (s > bs) { bs = s; best = q; }
  }
  return bs >= Math.max(2, Math.ceil(words.length * 0.5)) ? best : null;
}
export function solutionText(q) {
  const steps = (q.solution?.steps || []).map((s, i) => `**Bước ${i + 1}.** ${s}`).join('\n\n');
  return `${q.prompt}\n\n${steps}${q.solution?.final ? `\n\n**Kết quả:** ${q.solution.final}` : ''}`;
}

/** Local reply. Returns { text, quiz? }. */
export function localReply(t, text, { questions = [], teacherName } = {}) {
  const n = norm(text), me = teacherCall(t);
  const say = (s) => ({ text: s });
  if (/^(chao|xin chao|hello|hi|alo|em chao)\b/.test(n) && n.length < 40) return say(t.greet);
  if (/cam on|thank/.test(n)) return say(pick([`Không có gì em. Cố gắng lên nhé!`, `Ừ, có gì chưa hiểu cứ hỏi ${me} nhé.`, 'Giỏi lắm! Nhớ ôn lại bài hôm nay nhé.']));
  if (/tam biet|bye|em di day|em ve/.test(n)) return say(pick(['Ừ, em về học bài nhé!', 'Tạm biệt em, mai gặp lại!']));
  if (/khoe (khong|ko)|co khoe/.test(n)) return say(`${me[0].toUpperCase() + me.slice(1)} khỏe, cảm ơn em. Còn em học hành thế nào rồi?`);
  if (/ten (gi|la gi)|ten cua/.test(n)) return say(teacherName ? `${me[0].toUpperCase() + me.slice(1)} là ${t.title.toLowerCase()} ${teacherName}, dạy môn ${t.subject}.` : `${me[0].toUpperCase() + me.slice(1)} dạy môn ${t.subject} ở trường mình. Tên của ${me} sẽ sớm được cập nhật trên bảng tên nhé!`);
  if (/met|chan|ap luc|buon|lo lang|so thi|cang thang/.test(n)) return say(`${me[0].toUpperCase() + me.slice(1)} hiểu mà. Em thử chia việc học thành phần nhỏ, học 25 phút nghỉ 5 phút, ngủ đủ giấc. Có gì khó cứ mang lên hỏi ${me}, mình gỡ từng chút một.`);
  if (/kiem tra|thi (cuoi|giua)|de cuong/.test(n) && n.length < 60) return say(`Bài kiểm tra ${t.subject} sẽ bám sát phần đã học. ${pick(TIPS[t.id] || [''])} Em muốn ${me} ra thử một câu không? Bấm "Ra bài cho em" nhé.`);
  if (/meo|bi quyet|hoc the nao|cach hoc/.test(n)) return say(`Mẹo học ${t.subject}: ` + (TIPS[t.id] || []).join(' '));
  // solvers
  if (['toan', 'ly', 'hoa', 'tin', 'congnghe'].includes(t.id) || /giai|tinh|phuong trinh|=/.test(n)) { const s = solveMath(text); if (s) return say(s); }
  if (t.id === 'hoa' || /mol|khoi luong|phan tu khoi|nguyen tu khoi/.test(n)) { const s = molarMass(text); if (s) return say(s); }
  const q = packSearch(questions, t.id, text);
  if (q) return say(`${me[0].toUpperCase() + me.slice(1)} tìm được một bài giống câu em hỏi, cùng xem lời giải nhé:\n\n${solutionText(q)}`);
  const k = kbSearch(t.id, text);
  if (k) return typeof k === 'string' ? say(k) : say(`Câu này thuộc môn khác, nhưng ${me} trả lời được: ${k.a}`);
  const topics = (KB[t.id] || []).slice(0, 5).map(([, a]) => a.split(/[:(.;]/)[0].replace(/\$[^$]*\$/g, '').trim().slice(0, 38)).join(' · ');
  return say(`Câu này ${me} chưa trả lời ngay được. Em hỏi cụ thể hơn nhé, ví dụ về: ${topics}.${t.id === 'toan' ? ' Hoặc gõ thẳng phép tính / phương trình như "2x+3=7", "x^2-5x+6=0".' : t.id === 'hoa' ? ' Hoặc gõ công thức chất như "H2SO4" để tính khối lượng mol.' : ''}`);
}

/** A practice question for "Ra bài cho em": from the question pack if it has this subject, else a built-in one. */
const QUIZ = {
  toan: [{ prompt: 'Giải phương trình $2x - 6 = 0$.', choices: ['$x = 3$', '$x = -3$', '$x = 6$', '$x = 12$'], answer: 0, why: '$2x = 6 \\Rightarrow x = 3$.' }, { prompt: 'Đạo hàm của $f(x) = x^2 + 3x$ là', choices: ['$2x + 3$', '$x + 3$', '$2x$', '$x^2 + 3$'], answer: 0, why: '$(x^2)\' = 2x$, $(3x)\' = 3$.' }],
  van: [{ prompt: '"Truyện Kiều" được viết theo thể thơ nào?', choices: ['Lục bát', 'Song thất lục bát', 'Thất ngôn bát cú', 'Tự do'], answer: 0, why: 'Truyện Kiều gồm 3.254 câu thơ lục bát.' }],
  anh: [{ prompt: 'I ___ in Son Tay since 2015.', choices: ['have lived', 'lived', 'live', 'am living'], answer: 0, why: '"since" → thì hiện tại hoàn thành.' }, { prompt: 'If I ___ you, I would study harder.', choices: ['were', 'am', 'will be', 'had'], answer: 0, why: 'Điều kiện loại 2 dùng "were" cho mọi ngôi.' }],
  ly: [{ prompt: 'Đơn vị của lực trong hệ SI là', choices: ['Niutơn (N)', 'Jun (J)', 'Oát (W)', 'Pascal (Pa)'], answer: 0, why: 'Lực đo bằng niutơn: $1\\,N = 1\\,kg\\cdot m/s^2$.' }],
  hoa: [{ prompt: 'Khối lượng mol của $\\mathrm{H_2O}$ là', choices: ['18 g/mol', '16 g/mol', '20 g/mol', '10 g/mol'], answer: 0, why: '$2 \\cdot 1 + 16 = 18$.' }],
  sinh: [{ prompt: 'Trong ADN, A liên kết bổ sung với', choices: ['T', 'G', 'X', 'U'], answer: 0, why: 'A – T (2 liên kết hiđrô), G – X (3 liên kết hiđrô).' }],
  su: [{ prompt: 'Chiến thắng Điện Biên Phủ diễn ra năm nào?', choices: ['1954', '1945', '1975', '1968'], answer: 0, why: 'Kết thúc ngày 7/5/1954.' }],
  dia: [{ prompt: 'Biểu đồ thích hợp nhất để thể hiện cơ cấu trong 1–2 năm là', choices: ['Biểu đồ tròn', 'Biểu đồ đường', 'Biểu đồ cột', 'Biểu đồ miền'], answer: 0, why: 'Cơ cấu, ít năm → biểu đồ tròn.' }],
  ktpl: [{ prompt: 'Văn bản có hiệu lực pháp lí cao nhất ở Việt Nam là', choices: ['Hiến pháp', 'Luật', 'Nghị định', 'Thông tư'], answer: 0, why: 'Hiến pháp là luật cơ bản của Nhà nước.' }],
  tin: [{ prompt: 'Số 13 trong hệ nhị phân là', choices: ['1101', '1011', '1110', '1001'], answer: 0, why: '13 = 8 + 4 + 1 → 1101.' }],
  congnghe: [{ prompt: 'Chân dài của đèn LED là cực', choices: ['Dương (+)', 'Âm (−)', 'Không phân biệt', 'Nối đất'], answer: 0, why: 'Chân dài là anốt (cực dương).' }],
  amnhac: [{ prompt: 'Nhịp 3/4 có mấy phách trong một ô nhịp?', choices: ['3', '4', '2', '6'], answer: 0, why: 'Số trên cho biết số phách: 3.' }],
  mythuat: [{ prompt: 'Vàng pha với lam được màu', choices: ['Lục (xanh lá)', 'Cam', 'Tím', 'Nâu'], answer: 0, why: 'Vàng + lam = lục.' }],
  gdtc: [{ prompt: 'Trước khi tập luyện cần làm gì?', choices: ['Khởi động kĩ', 'Ăn thật no', 'Uống nước có ga', 'Ngồi nghỉ'], answer: 0, why: 'Khởi động giúp tránh chấn thương.' }],
  gdqp: [{ prompt: 'Khi sơ cứu vết thương chảy máu, việc đầu tiên là', choices: ['Ép trực tiếp lên vết thương để cầm máu', 'Rửa bằng xà phòng', 'Bôi thuốc mỡ', 'Để yên cho máu tự cầm'], answer: 0, why: 'Cầm máu bằng ép trực tiếp, băng ép, rồi chuyển đến cơ sở y tế.' }],
  hdtn: [{ prompt: 'Phương pháp Pomodoro là học', choices: ['25 phút, nghỉ 5 phút', '2 tiếng liền', 'Chỉ học buổi tối', 'Học khi nào thích'], answer: 0, why: 'Chia khối 25 phút giúp tập trung tốt hơn.' }],
};
export const quizFor = (t, questions) => npcQuestion([QUIZ[t.id] ? t.id : 'toan'], questions);
/** A question that nobody has asked yet about one of these subjects: from the exam pack or the character's own list. */
export function npcQuestion(topics, questions) {
  const own = topics.flatMap(id => [...(QUIZ[id] || []), ...(EXTRA[id] || []).map(([prompt, a, b, c, d, why]) => ({ prompt, choices: [a, b, c, d], answer: 0, why }))]), ownId = (q) => 'b:' + q.prompt;
  const pack = topics.flatMap(id => subjectQuestions(questions, id)).filter(q => q.type === 'single' && q.choices?.length), packId = (q) => 'p:' + q.id;
  if (pack.length && (!own.length || !unseen(own, ownId) || (unseen(pack, packId) && Math.random() < 0.65))) {
    const q = fresh(pack, packId), ai = q.choices.findIndex(c => (c.id ?? '') === q.answer);
    return { prompt: q.prompt, choices: q.choices.map(c => c.text ?? c), answer: ai, why: solutionText({ ...q, prompt: '' }).trim(), difficulty: q.difficulty, type: q.type };
  }
  const q = fresh(own, ownId);
  // shuffle choices
  const order = q.choices.map((_, i) => i).sort(() => Math.random() - 0.5);
  return { prompt: q.prompt, choices: order.map(i => q.choices[i]), answer: order.indexOf(q.answer), why: q.why, difficulty: 1, type: 'single' };
}
export const tipFor = (t) => pick(TIPS[t.id] || TIPS.toan);
