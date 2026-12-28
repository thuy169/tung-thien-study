// Đường tỉnh 413, metres 905-1508 of the whole road (dot-6/tim-dt413.json): the new road of two carriageways through the fields, a few houses on the right. Noted by eye in Street View
// (Google car, May 2026), one place every 25-90 m; no picture is copied. Places from sight lines, good to about 3 m. How deep the houses are is guessed.
// The new road was finished here: right carriageway 8.4 to 1 m right of the line, bare earth 1 m right to 3 m left, left carriageway 3 to 8.5 m left; pavements of pink stones with young staked trees.
// All s here are metres of the WHOLE road; whole() turns them into metres of this file. e = metres to the side, + = left (south-west), - = right (north-east).
// EMPTY on purpose: the whole left side (maize, rice, bananas, the hill far behind); right 905-912, 972-1139 (fields), 1153-1188, 1197-1234 (bananas), 1247-1508.
import { wall, fence } from '../survey-kit.mjs';
// gates and railings with few boxes: two pillars and one leaf; the railing as one fence of the game
const gate = (a, b, e, { post = '#e6d6a8', h: H = 2.7, leaf = '#2a2c30', open = true } = {}) => [...[a, b].map(s => [s, e, 0.3, 0.3, 0, H, post, 1]), ...(open ? [] : [[(a + b) / 2, e, (b - a) / 2 - 0.3, 0.04, 0.12, 2.1, leaf, 1]])];
const rails = (a, b, e, { post, h: H } = {}) => fence('rail', a, b, e, { h: H, col: post });
const O = 904.69, whole = (V) => { const m = (r, n) => r.map((v, i) => i < n ? +(v - O).toFixed(2) : v), t = (k, n) => (V[k] || []).map(r => m(r, n)); return { ...V, len: +(V.len - O).toFixed(2), zone: t('zone', 2), drop: t('drop', 2), clear: t('clear', 2), shift: t('shift', 1), boxes: t('boxes', 1), rows: V.rows.map(r => ({ ...r, list: r.list.map(h => m(h, 2)) })), trees: { ...V.trees, rows: V.trees.rows.map(([e, st, a, b, k]) => [e, st, +(a - O).toFixed(2), +(b - O).toFixed(2), k]) } }; };
const R = (e, d, ...list) => ({ e, d, list }), one = (s, e, kind) => [e, 1, s + 1.25, s + 1.25, kind];
/** The strip of bare earth between the two carriageways: pale kerb with earth on it; a lamp with two arms every 35 m. Boxes, because V.med only knows clipped hedges on a road that is one piece in the map. */
const middle = (a, b, e, w, step = 12, lamps = 1) => { const n = Math.max(1, Math.round((b - a) / step)), l = (b - a) / n, out = []; for (let i = 0; i < n; i++) { const s = +(a + l * (i + 0.5)).toFixed(1), E = +(typeof e === 'function' ? e(s) : e).toFixed(2); out.push([s, E, +(l / 2 + 0.06).toFixed(2), w / 2, 0, 0.17, '#cfccc4', 0], [s, E, +(l / 2 + 0.06).toFixed(2), w / 2 - 0.2, 0.17, 0.22, i % 3 ? '#a07a58' : '#8f7a50', 0]); if (lamps && i % Math.round(36 / step) === 1) out.push([s, E, 0.09, 0.09, 0, 9, '#b8bcc0', 1], [s, E, 0.05, 2.1, 8.9, 9.02, '#b8bcc0', 0]); } return out; };
export default whole({
  name: 'Đường tỉnh 413', len: 1508.2, reach: 45, width: 17,
  shift: [[905, 0], [922, 2], [935, 2], [1158, 0], [1508, 0]],
  line: [[21.1175661,105.4610307],[21.1177088,105.4609577],[21.117795,105.460866],[21.1190981,105.4592316],[21.1194325,105.4589867],[21.1196004,105.4588649],[21.1197836,105.4587364],[21.1202206,105.4583904],[21.1209605,105.4578752],[21.1212078,105.457583],[21.1214105,105.4572392],[21.1215113,105.4571143],[21.1216119,105.4569881]],
  zone: [[905, 1508, 4, 42], [905, 1508, -40, -4]],
  drop: [[906, 1506, 4, 44], [906, 1506, -44, -4]],
  rows: [
    R(-28, 11, [915, 926, 2, '#eef0f0', ['h', '#7a8a98'], ['v', '#3f6ab0'], ['w', '#3f6ab0'], -1, 0, 0, { rail: 'posts' }], [933.6, 940.4, 2, '#e8e6e0', ['h', '#8a5a48'], 'd', ['b', '#8a8a88'], -1, 0], [943.4, 950, 2, '#ecece8', ['h', '#8a6a5a'], 'd', ['b', '#8a8a88'], -1, 0]),
    R(-15.6, 6, [935.9, 940, 1, '#ecebe8', 'f', ['x', '#b8bab8'], 'n', -1, 0, 0, { top: 'bars' }], [950.4, 953.4, 1, '#e8e8e4', 'f', ['x', '#dcdcd8'], 'n', -1, 0]),
    // twins of three storeys, ochre, with gables and balustrades
    R(-15.6, 14, [953.7, 957.6, 3, '#d8b068', ['g', '#a8583f'], ['v', '#8a5a34'], ['b', '#b88a48'], -1, 0, 0, { rail: 'posts', gab: [0, 1] }], [957.9, 961.8, 3, '#d8b068', ['g', '#a8583f'], ['v', '#8a5a34'], ['b', '#b88a48'], -1, 0, 0, { rail: 'posts', gab: [0, 1] }]),
    R(-15.6, 9, [962.1, 966.6, 1, '#cfd0c4', ['h', '#4f8a6c'], ['x', '#a8aca8'], 'n', -1, 0], [966.9, 971.6, 1, '#cfd0c4', ['h', '#4f8a6c'], ['x', '#a8aca8'], 'n', -1, 0]),
    R(-11.6, 4, [1148.2, 1152.6, 1, '#b8c0b4', 'f', ['x', '#4f8a64'], 'n', -1, 0]),
    R(-16.4, 11, [1142.2, 1147.4, 3, '#d8a860', ['g', '#a8583f'], 'd', ['b', '#a87a44'], -1, 0, 0, { rail: 'posts', gab: [0, 1] }], [1147.7, 1151.4, 3, '#9aa8b8', 'f', 'd', ['b', '#6a7a8a'], -1, 0]),
    R(-20, 11, [1189, 1196, 3, '#a4a6a8', ['r', '#a83a34'], 'd', ['w', '#5a6068'], -1, 0]),
    // car repair
    R(-10.4, 9, [1235.3, 1240.4, 1, '#cfcac0', 'f', 'o', 'n', [92, 1.4, '#a82a28', '#ffffff'], 0], [1240.8, 1246, 1, '#6a6a68', ['m', '#7a7c7c'], 'e', 'n', -1, 0]),
  ],
  boxes: [
    ...middle(904, 940, 2.8, 4, 6), ...middle(940, 1010, s => 2.8 - (s - 940) * 0.0085, 4), ...middle(1028, 1156, s => 2.1 - (s - 1028) * 0.0085, 4), ...middle(1156, 1216, 1, 4), ...middle(1258, 1504, 1, 4, 11),
    ...rails(913, 924, -14.8, { post: '#f0f0ee', plinth: '#ecebe8', bar: '#e8e8e6', h: 1.3, step: 2.2, gap: 0.5 }), ...gate(925, 929.8, -14.8, { post: '#f0f0ee', leaf: '#8a8e90', open: false }), ...gate(940.7, 944.7, -16.6, { post: '#d8cdb4', leaf: '#2a2c30', open: false, h: 2.9 }), [942.7, -16.6, 2.5, 0.8, 3, 3.3, '#a8483a', 0], ...wall(945, 950.2, -15.6, 1, '#d8d4c8', '#c8c2b2'),
    ...gate(1139.6, 1142, -11.4, { post: '#a8a8a4', leaf: '#5a5a58', open: false }), [1140.8, -11.4, 1.5, 0.5, 2.8, 3, '#b8302a', 0], ...wall(1142.2, 1148, -11.4, 1.9, '#a4a4a0', '#8a8a86'),
  ],
  trees: { size: 1, gaps: [], rows: [
    [12, 13, 908, 1150, 'caynon'], [10.4, 13, 1158, 1215, 'caynon'], [10.4, 13, 1236, 1500, 'caynon'], [-9.9, 13, 964, 1010, 'caynon'], [-9.9, 13, 1032, 1130, 'caynon'], [-9.9, 13, 1156, 1230, 'caynon'], [-9.9, 13, 1260, 1345, 'caynon'], [-9.9, 13, 1362, 1386, 'caynon'], [-9.9, 13, 1402, 1500, 'caynon'],
    one(918, -17, 'giay'), one(922, -17, 'giay'), one(947, -18, 'cau'), one(949, -20, 'nhan'), one(931, -22, 'nhan'), one(974, -18, 'nhan'), one(936, 20, 'nhan'), one(941, 22, 'xoai'), one(946, 20, 'nhan'), one(912, 21, 'nhan'),
    [-19, 6, 1216, 1232, 'chuoi'], [-23, 7, 1213, 1234, 'chuoi'], [23, 24, 1010, 1106, 'chuoi'], [-24, 29, 1060, 1130, 'chuoi'], one(1187, -21, 'nhan'), one(1199, -20, 'nhan'), one(1155, -18, 'nhan'), one(1136, -18, 'chuoi'), [25, 22, 1420, 1500, 'chuoi'],
  ] },
  clear: [[905, 1508, 4.2, 12], [905, 1508, -12, -4.2]],
});
