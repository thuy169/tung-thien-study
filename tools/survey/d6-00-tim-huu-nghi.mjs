// Đường Hữu Nghị, whole mapped way from the mouth of Đường Mỹ Trung to the junction with the green island: only the line of the street. line = the mapped middle (© OpenStreetMap contributors), shift = where the
// yellow line really runs (+ = left, north-east), measured with the places of the Street View cameras (Google car, May 2026), which drive 0.7 m right of it. From 900 on it is led back to the mapped junction, which belongs to
// the neighbouring survey (in truth the road still runs about 7 m left there). The houses are in d6-huu-nghi-*.mjs; they take their distances from the shifted middle (kit below).
import { fence, wall } from '../survey-kit.mjs';
export const LINE = [[21.1147135,105.4393394],[21.1144581,105.4395469],[21.1143024,105.4396803],[21.1136769,105.4402157],[21.1134211,105.4404376],[21.112893,105.4408957],[21.1124203,105.4413062],[21.1122886,105.4414615],[21.1122134,105.4416094],[21.1121387,105.4417566],[21.1120524,105.4419099],[21.1119615,105.4420802],[21.110867,105.4440792],[21.1095862,105.4464187]];
export const SHIFT = [[0,0],[10,0.5],[32,3.5],[115,3.2],[136,2.9],[156,2.1],[177,1.6],[217,1.7],[248,0.9],[270,-0.7],[290,-1],[311,-0.7],[341,1.1],[393,0.1],[449,0.4],[480,0.9],[511,2.1],[542,2.7],[583,3.1],[624,3.4],[664,4.5],[736,5.5],[776,7],[857,7.9],[900,7.6],[943.2,0]];
/** Helpers of the d6 surveys: distances counted from the real middle of the street instead of the mapped line. off(s); R(dist, depth, houses) rows; F fence and W wall in pieces of at most 14 m; B boxes; P plants; L a line of plants. */
export const kit = (sh) => {
  const off = (s) => { if (s <= sh[0][0]) return sh[0][1]; for (let i = 1; i < sh.length; i++) if (s <= sh[i][0]) return sh[i - 1][1] + (sh[i][1] - sh[i - 1][1]) * (s - sh[i - 1][0]) / (sh[i][0] - sh[i - 1][0]); return sh.at(-1)[1]; };
  const at = (s, d) => +(d + off(s)).toFixed(2), parts = (a, b, f) => { const n = Math.ceil((b - a) / 14), o = []; for (let i = 0; i < n; i++) { const x = a + (b - a) * i / n, y = a + (b - a) * (i + 1) / n; o.push(...f(x, y, (x + y) / 2)); } return o; };
  return {
    off, R: (e, d, list) => list.map(h => ({ e: at((h[0] + h[1]) / 2, e), d, list: [h] })), F: (k, a, b, e, o) => parts(a, b, (x, y, m) => fence(k, x, y, at(m, e), o)), W: (a, b, e, h, col, cope) => parts(a, b, (x, y, m) => wall(x, y, at(m, e), h, col, cope)),
    B: (l) => l.map(([s, e, ...r]) => [s, at(s, e), ...r]), P: (l) => l.map(([s, e, ...r]) => [s, at(s, e), ...r]), L: (a, b, d, e, kinds, z = 1) => { const k = [].concat(kinds), o = []; for (let s = a, i = 0; s <= b; s += d, i++) { const q = s + ((i * 7) % 5 - 2) * 0.12 * d / 3; o.push([+q.toFixed(1), at(q, e + ((i * 3) % 5 - 2) * 0.25), k[i % k.length], +(z * (0.92 + (i * 3 % 5) * 0.04)).toFixed(2)]); } return o; },
  };
};
export default {
  name: 'Đường Hữu Nghị', len: 943, reach: 0, line: LINE, shift: SHIFT,
  zone: [], pave: [], rows: [], known: [], boxes: [], fence: [], trees: { size: 1, rows: [], gaps: [] }, palms: [],
};
