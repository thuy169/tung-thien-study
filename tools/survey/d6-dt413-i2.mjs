// Đường tỉnh 413, metres 482-905 of the whole road (dot-6/tim-dt413.json): second half of the village Vị Thủy, both sides, then the first gardens. Noted by eye in Street View
// (Google car, May 2026), one place every 20-25 m, both sides seen straight on; no picture is copied. Places from sight lines, good to about 3 m. How deep the houses are is guessed.
// In May 2026 s 482-822 was still a BUILDING SITE (red earth between the houses, one lane of asphalt); from about 825 the new road was finished: there the look line (road-looks.json) makes the road 17 m wide.
// All s here are metres of the WHOLE road; whole() turns them into metres of this file. e = metres to the side, + = left (south), - = right (north). A last 1 = the look is a guess.
// EMPTY on purpose: left 550-553 (yard), 589.8-594, 603-609 (plots), 685-697 (trees, bricks), 725-736, 743-749 (lane 155), 789-803 (track), 897-905;
// right 482-487, 500-504, 526-541 (weeds), 556-566 (track), 586-601, 622-654 (yard, trees), 667-680 (mango trees), 687-702, 727-752, 760-775 (track), 800-813 (track), 836-905 (vegetables, bananas).
import { wall, canopy, fence } from '../survey-kit.mjs';
// gates and railings with few boxes: two pillars and one leaf; the railing as one fence of the game
const gate = (a, b, e, { post = '#e6d6a8', h: H = 2.7, leaf = '#2a2c30', open = true } = {}) => [...[a, b].map(s => [s, e, 0.3, 0.3, 0, H, post, 1]), ...(open ? [] : [[(a + b) / 2, e, (b - a) / 2 - 0.3, 0.04, 0.12, 2.1, leaf, 1]])];
const rails = (a, b, e, { post, h: H } = {}) => fence('rail', a, b, e, { h: H, col: post });
const O = 373.11, whole = (V) => { const m = (r, n) => r.map((v, i) => i < n ? +(v - O).toFixed(2) : v), t = (k, n) => (V[k] || []).map(r => m(r, n)); return { ...V, len: +(V.len - O).toFixed(2), zone: t('zone', 2), drop: t('drop', 2), pave: t('pave', 2), clear: t('clear', 2), boxes: t('boxes', 1), rows: V.rows.map(r => ({ ...r, list: r.list.map(h => m(h, 2)) })), trees: { ...V.trees, rows: V.trees.rows.map(([e, st, a, b, k]) => [e, st, +(a - O).toFixed(2), +(b - O).toFixed(2), k]) } }; };
const R = (e, d, ...list) => ({ e, d, list }), one = (s, e, kind) => [e, 1, s + 1.25, s + 1.25, kind], P = (c, d = 2.4) => ['p', c, d];
const TARP = '#2f5fb0', SOIL = '#a8785a', h = (i, k) => { const s = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return s - Math.floor(s); };
const heaps = (a, b, e, top = 0.9, step = 7) => Array.from({ length: Math.max(1, Math.round((b - a) / step)) }, (_, i) => [+(a + step * (i + 0.5)).toFixed(1), +(e + (h(i, a) - 0.5)).toFixed(2), +(step * (0.38 + h(i, 3) * 0.1)).toFixed(2), 1.2, 0, +(top * (0.55 + h(i, 7) * 0.6)).toFixed(2), SOIL, 2]);
const pipes = (a, n, e, l = 2.4) => Array.from({ length: n }, (_, i) => [a + i * 1.45, e, 0.62, l / 2, 0, 1.24, '#b4b0a6', 1]);
/** The strip of bare earth between the two carriageways: pale kerb with earth on it; a lamp with two arms every 35 m. Boxes, because V.med only knows clipped hedges on a road that is one piece in the map. */
const middle = (a, b, e, w, step = 12, lamps = 1) => { const n = Math.max(1, Math.round((b - a) / step)), l = (b - a) / n, out = []; for (let i = 0; i < n; i++) { const s = +(a + l * (i + 0.5)).toFixed(1), E = +(typeof e === 'function' ? e(s) : e).toFixed(2); out.push([s, E, +(l / 2 + 0.06).toFixed(2), w / 2, 0, 0.17, '#cfccc4', 0], [s, E, +(l / 2 + 0.06).toFixed(2), w / 2 - 0.2, 0.17, 0.22, i % 3 ? '#a07a58' : '#8f7a50', 0]); if (lamps && i % Math.round(36 / step) === 1) out.push([s, E, 0.09, 0.09, 0, 9, '#b8bcc0', 1], [s, E, 0.05, 2.1, 8.9, 9.02, '#b8bcc0', 0]); } return out; };
export default whole({
  name: 'Đường tỉnh 413', len: 904.6, reach: 45, width: 8,
  line: [[21.1149938,105.4647135],[21.1154667,105.4630459],[21.1155797,105.4626106],[21.1157069,105.4621703],[21.1158024,105.4618645],[21.1158621,105.461728],[21.1159473,105.461607],[21.1161604,105.4614449],[21.1163901,105.4613363],[21.1166705,105.4612341],[21.1174012,105.4610761],[21.1175661,105.4610307],[21.1177088,105.4609577]],
  zone: [[482, 905, 4, 42], [482, 905, -40, -4]],
  drop: [[484, 904, 4, 44], [480, 904, -44, -4]],
  rows: [
    // ---------------- left
    R(15, 7, [484.8, 489.3, 1, '#cfc8bc', ['m', '#7a8084'], ['x', TARP], 'n', -1, 0], [489.5, 492.8, 1, '#c8bca8', 'f', ['x', '#d8793a'], 'n', -1, 0], [493, 497.3, 1, '#8aa890', 'f', ['a', '#4f8a6a'], 'n', -1, 0]),
    R(17, 14, [497.5, 502, 2, '#e0d8c8', ['g', '#a8705a'], ['x', '#4f8a6c'], ['b', '#b88a68'], -1, 0, 0, { rail: 'posts', gab: [0, 1] }], [502.2, 506.6, 1, '#e8ebec', 'f', 'g', 'n', -1, 0], [510.2, 515, 1, '#e4e2de', ['r', '#a83a34'], ['x', '#dcdcd8'], 'n', -1, 0]),
    R(13.4, 13, [515.2, 518.2, 3, '#c8c4bc', 'f', ['x', TARP], ['w', '#4a5a6a'], -1, 0, 0, { flank: 'c' }]),
    R(16, 11, [518.5, 523.2, 1, '#c0bcb4', 'f', ['x', '#9a9a98'], 'n', -1, 0], [530.6, 534.7, 1, '#ecebe8', 'f', 'd', 'n', -1, 0], [535, 540.6, 2, '#d8cdbc', ['r', '#8a3a34'], ['x', '#a8a8a4'], ['b', '#8a6a5a'], -1, 0], [540.9, 545.4, 3, '#a8ccc4', 'f', 'd', ['b', '#d89aa0'], -1, 0, 0, { flank: 'n', top: 'posts' }], [545.7, 550, 3, '#e8dcc0', ['r', '#a8483c'], ['v', '#a86a4c'], ['b', '#b88a68'], -1, 0, 0, { rail: 'posts' }]),
    R(27, 9, [529.4, 535, 3, '#e6e6e2', 'f', 'd', 'w', -1, 0]),
    R(16.4, 12, [557.2, 562.2, 2, '#eceeee', 'f', ['a', '#6a4632'], ['b', '#2a2c30'], -1, 0, 0, { rail: 'bars' }], [562.6, 567.3, 2, '#5a5c60', 'f', ['x', '#e0e0dc'], ['w', '#3a3e44'], -1, 0], [567.6, 571.2, 1, '#5a544c', 'm', 'e', 'n', -1, 0], [571.5, 577.4, 1, '#d8ccb0', ['r', '#a83a34'], ['x', '#d8ceb4'], 'n', -1, 0], [579.4, 584.3, 2, '#b8703c', ['m', '#8a5a44'], ['x', '#4f8a64'], ['n', '#b8703c'], -1, 0, 0, { h: [3.6, 2.2] }], [585.9, 589.7, 1, '#eceae6', 'f', ['a', '#6a4632'], 'n', -1, 0, 0, { tank: 1 }]),
    // orange and pink houses of two storeys under gables
    R(17, 12, [594.2, 598.6, 2, '#d8803c', ['g', '#a8483a'], ['x', '#e4e4e2'], ['b', '#b8602c'], -1, 0, 0, { rail: 'posts', gab: [0, 1] }], [598.9, 603, 2, '#e4b0b0', 'f', ['x', '#4a4a4c'], ['b', '#a83a3a'], -1, 0]),
    R(16, 8, [610, 615.8, 1, '#7a3f34', ['m', '#8a4034'], 's', 'n', -1, 0]),
    R(17, 12, [616.2, 620, 2, '#ece8dc', ['g', '#a89a88'], ['x', '#b8b4ac'], ['b', '#c8b898'], -1, 0, 0, { rail: 'posts', gab: [0, 1] }], [620.3, 624.3, 2, '#e4dcc4', ['g', '#a89a88'], ['x', '#b8b4ac'], ['b', '#c8b898'], -1, 0, 0, { rail: 'posts', gab: [0, 1] }], [626.6, 631, 1, '#e8e8e6', 'f', ['x', '#c4c4c0'], 'n', -1, 0], [631.4, 636, 3, '#d89048', ['g', '#a8483a'], ['v', '#8a4a2c'], ['b', '#b8682c'], -1, 0, 0, { rail: 'posts', gab: [0, 1] }]),
    R(16.4, 11, [639.6, 643.6, 1, '#c8bfb0', ['r', '#a8403a'], ['x', TARP], 'n', -1, 0], [645, 648.7, 2, '#a8aaac', 'f', ['x', TARP], ['w', '#4a5058'], -1, 0], [649, 652.7, 2, '#e6e4de', ['g', '#a89a88'], ['x', TARP], ['b', '#a88a70'], -1, 0, 0, { gab: [0, 1] }], [653, 656, 1, '#d8864a', 'f', ['x', TARP], 'n', -1, 0]),
    R(29, 11, [659.6, 668.4, 2, '#a8b4c0', ['h', '#6a5a54'], 'd', ['b', '#8a929a'], -1, 0]),
    R(17, 11, [669.8, 674.6, 2, '#e8e8e4', 'f', ['a', '#6a6e70'], ['b', '#8a8a88'], -1, 0]),
    R(13.4, 12, [675, 684.8, 2, '#c8b49c', ['g', '#8a5a44'], 'e', ['b', '#6a4434'], -1, 0, 0, { low: '#a5583f', flank: 'b' }]),
    R(13.4, 6, [698, 707.8, 1, '#a8a8a4', 'f', ['x', '#8a8c8e'], 'n', -1, 0]),
    R(24, 11, [699, 706, 3, '#a4a6a8', 'f', 'n', ['w', '#5a6068'], -1, 0], [713.6, 724, 2, '#e8e8e6', ['h', '#7a5a50'], 'd', ['w', '#6a7480'], -1, 0]),
    R(13.6, 5, [708.2, 712.8, 1, '#7a7064', 'b', 's', 'n', -1, 0]),
    // big shop for tiles
    R(13.4, 12, [736.8, 743, 1, '#d8d8d4', 'f', ['x', '#3f8a5c'], 'n', [69, 1.6, '#2a5aa8', '#ffffff'], 0]),
    R(25, 12, [749.4, 758.8, 2, '#ecebe6', ['h', '#8a4a3c'], ['v', '#8a6a50'], ['w', '#7a6a5a'], -1, 0, 0, { rail: 'posts' }]),
    R(17.4, 7, [759.8, 770.8, 1, '#d88a4c', ['m', '#8a8c8c'], 'o', 'n', -1, 0]),
    R(33, 11, [769, 783.4, 2, '#e4d8b4', ['g', '#a8583f'], 'd', ['b', '#a88a60'], -1, 0, 0, { rail: 'posts' }]),
    R(19, 8, [803.6, 810.6, 1, '#7a3a34', ['m', '#8a3a30'], 's', 'n', -1, 0]),
    R(29, 9, [829, 835.6, 1, '#d8cdb4', ['t', '#b04a38'], 'h', 'n', -1, 0]),
    R(17.4, 12, [841, 851.8, 2, '#ecece8', ['h', '#8a8c8e'], 'd', ['w', '#6a6e74'], -1, 0], [852.1, 856.7, 2, '#dfe2e2', 'f', ['x', '#b8bcbc'], ['g', '#6a8a98'], -1, 0, 0, { rail: 'glass' }]),
    R(18, 10, [870.2, 877, 3, '#e6d8b0', ['g', '#a8583f'], ['x', '#3f7a54'], ['b', '#a88a60'], -1, 0, 0, { rail: 'posts', gab: [0, 1] }]),
    R(18.8, 10, [889.8, 896.8, 2, '#ecebe6', ['a', '#b04a38'], ['x', '#b8b8b4'], ['b', '#8a8a88'], -1, 0]),
    // ---------------- right
    R(-17.6, 9, [488, 493.8, 1, '#8a3a34', 'f', 'g', 'n', [93, 1.5, '#5a1f20', '#f0d8a0'], 0], [494, 499.8, 1, '#4f7a64', 'f', ['x', '#4f8a6c'], 'n', [33, 1.5, '#a82a28', '#ffffff'], 0]),
    R(-27, 10, [489.4, 498.8, 3, '#8a9096', 'f', 'g', ['b', '#7a98a4'], -1, 0, 0, { rail: 'glass' }]),
    R(-25, 12, [504.6, 508.6, 2, '#ecebe8', ['g', '#a89a90'], 'd', ['b', '#8a8a88'], -1, 0, 0, { flank: 'n' }]),
    R(-16.6, 8, [512.9, 518.2, 1, '#b8c4b0', 'f', ['x', '#4f8a64'], 'n', -1, ['s', '#e08a3c', 2]], [518.5, 524.9, 1, '#e0c48c', ['m', '#a86a44'], ['x', '#d8803c'], 'n', -1, 0]),
    R(-22, 9, [542.2, 551.8, 1, '#e8e8e6', ['m', '#b03a34'], 'n', 'n', -1, 0]),
    R(-18, 11, [567.8, 573.3, 3, '#b8cce0', 'f', 'd', ['b', '#e8ecf0'], -1, 0, 0, { flank: 'n' }]),
    R(-14.8, 8, [573.6, 578, 1, '#a8654a', ['m', '#8a4a34'], ['x', '#d8803c'], 'n', -1, 0], [578.4, 585.7, 1, '#6a6a68', ['m', '#7a7c7c'], 'e', 'n', -1, 0]),
    R(-26, 10, [577.4, 585.4, 1, '#9a9c9c', ['k', '#a8443a'], 'n', 'n', -1, 0]),
    R(-17, 7, [602.4, 609.8, 1, '#6a5a44', ['m', '#4f7a5c'], 's', 'n', -1, 0]),
    R(-24, 6, [614.2, 620.8, 1, '#3f7a5c', ['m', '#4a7a64'], 's', 'n', -1, 0]),
    R(-19, 14, [662.1, 666, 2, '#d8803c', ['g', '#b03f34'], ['v', '#8a4a2c'], ['b', '#b8602c'], -1, 0, 0, { rail: 'posts', gab: [0, 1], flank: 'p' }]),
    R(-17, 15, [680.8, 686.2, 2, '#b4b8bc', ['g', '#4f7a64'], 'x', ['b', '#7a8086'], -1, 0, 0, { flank: 'n', gab: [0, 1] }]),
    // three storeys of bare brick and grey plaster, not finished
    R(-29, 12, [704, 714, 3, '#a87860', 'f', 'e', 'k', -1, 0, 0, { flank: 'b' }], [714.4, 724, 3, '#a4a4a0', 'f', 'e', ['w', '#4a4c50'], -1, 0, 0, { flank: 'n' }]),
    R(-27, 8, [753, 760, 1, '#d8cbb0', ['t', '#b04a38'], 'h', 'n', -1, 0]),
    // open workshop with steel
    R(-17, 12, [784.5, 798.8, 1, '#a83a34', ['m', '#8a8c8c'], 'e', 'n', [118, 1.1, '#2a5aa8', '#ffffff'], 0, 0, { flank: ['s', '#a83a34'] }]),
    R(-25, 7, [826.6, 834.4, 1, '#3f7a5c', ['m', '#4a7a64'], 's', 'n', -1, 0]),
  ],
  boxes: [
    ...middle(829, 904, s => 1 + Math.max(0, s - 880) / 24, 4, 6),
    // left: gates, walls, terrace of steel
    ...gate(482, 484.6, 16, { post: '#b8b0a0', leaf: '#5a5a58', open: true }), ...gate(507, 509.8, 16.4, { post: '#cfc8b8', leaf: '#4a4a4a', open: false }), ...wall(523.6, 530.2, 15.4, 2.2, '#6a4a3a', '#4a342a'), ...gate(553.8, 556.8, 16.4, { post: '#cfc4b0', leaf: '#6a4a3a', open: false }),
    ...canopy(485, 489.2, 12.4, 15, '#7a8084', 3), ...wall(656.4, 666.6, 16, 2.5, '#c8ccd0', '#b0b4b8'), ...gate(666.9, 669.3, 16.2, { post: '#cfc8bc', leaf: '#5a4a40', open: false }), [668.1, 16.2, 1.8, 0.8, 2.8, 3.1, '#a8483a', 0],
    ...wall(708.6, 722, 10.4, 2.3, '#8a9094', '#8a9094'), [691.5, 14.4, 2.2, 0.8, 0, 1.3, '#a5583f', 1],
    // red frame over lane 155
    [743.6, 14, 0.2, 0.2, 0, 5, '#b8302a', 1], [749, 14, 0.2, 0.2, 0, 5, '#b8302a', 1], [746.3, 14, 2.9, 0.15, 4.5, 5.4, '#c42f2a', 0],
    ...wall(771.4, 783.6, 20, 1.9, '#ecebe6', '#dcd8cc'), ...gate(784.2, 788.8, 19.6, { post: '#dcd8cc', leaf: '#6a6e70', open: false, h: 2.9 }), [786.5, 19.6, 2.7, 0.9, 3, 3.3, '#7a7c80', 0],
    ...gate(811.6, 815.8, 18.6, { post: '#d8cdb4', leaf: '#6a4a3a', open: false }), [813.7, 18.6, 2.5, 0.8, 2.8, 3.1, '#a8483a', 0], ...gate(820.4, 824.8, 18, { post: '#d8d0bc', leaf: '#5a5a58', open: false }), [822.6, 18, 2.6, 0.8, 2.8, 3.1, '#a8483a', 0],
    ...wall(829, 836, 17.6, 1.1, '#f0f0ee', '#f0f0ee'), ...gate(837.2, 840.6, 17.4, { post: '#e4e2dc', leaf: '#8a8e90', open: false }), ...gate(857.6, 861.6, 17.6, { post: '#d8d8d0', leaf: '#3f8a5c', open: false }), ...gate(862, 865.4, 17.6, { post: '#d8d8d0', leaf: '#c4c8c8', open: false }), ...wall(865.8, 869.8, 17.6, 2.4, '#b8bab8', '#a8a49a'),
    ...gate(877.4, 880.8, 17.8, { post: '#e4dcc4', leaf: '#5a5a58', open: false }), ...wall(881, 889.4, 17.8, 2, '#ecebe6', '#cfcac0'),
    // right: old wall, sheet gate, yards, bricks and logs
    ...wall(594, 602, -20.6, 2, '#a49c8c', '#8a8272'), ...wall(655, 661.8, -18.8, 2.4, TARP, TARP), ...gate(775.9, 783.9, -17, { post: '#5a5c60', leaf: '#4a4e52', open: false }), ...canopy(645, 653.6, -24, -17.6, '#2a2c2c', 3),
    ...[814.8, 817.6, 820.4, 823.4].flatMap(s => [[s, -17, 1.1, 0.7, 0, 1.4, '#a5583f', 1]]), ...[827, 830, 833].map(s => [s, -18.4, 1.3, 1.5, 0, 0.9, '#8a5a3c', 2]), [844, -15, 1.6, 0.8, 0, 0.9, '#b8a8a0', 1],
    ...[626, 632, 638].map(s => [s, -20, 2, 0.6, 0, 0.5, '#8a5a44', 2]),
    ...pipes(706, 6, -17), ...pipes(716, 7, -17.4), [616, -16, 1.5, 3, 0, 2.6, '#d8a02c', 1],
    // earth of the site
    ...heaps(577, 594, 11, 1), ...heaps(600, 612, 10.6, 0.8), ...heaps(686, 697, 10, 0.8), ...heaps(522, 556, -10.6, 1.1), ...heaps(586, 602, -12, 1.2), ...heaps(727, 752, -12.6, 1.4, 8), ...heaps(640, 660, -10.4, 0.7),
  ],
  trees: { size: 1, gaps: [], rows: [
    one(526, 19, 'nhan'), one(551.6, 20, 'buihoa'), one(592, 20, 'chuoi'), one(605, 22, 'nhan'), one(687, 18, 'nhan'), one(691, 21, 'xoai'), one(695, 18, 'nhan'), one(728, 24, 'chuoi'), one(732, 21, 'nhan'), one(791, 24, 'nhan'), one(796, 27, 'keo'), one(800, 23, 'nhan'), one(812, 25, 'cau'), one(815, 26, 'cau'), one(818, 24, 'cau'), one(827, 22, 'nhan'), one(833, 21, 'nhan'), one(859, 25, 'nhan'), one(864, 25, 'mit'), one(884, 24, 'nhan'), one(899, 21, 'nhan'), one(903, 24, 'xoai'),
    one(485, -22, 'nhan'), one(502, -22, 'nhan'), one(510, -20, 'nhan'), one(528, -21, 'buicat'), one(531, -25, 'nhan'), one(536, -22, 'keo'), one(540, -26, 'nhan'), one(554, -24, 'nhan'), one(589, -22, 'sau'), one(592, -26, 'nhan'), one(599, -25, 'chuoi'), one(625, -26, 'nhan'), one(630, -25, 'xoai'), one(636, -27, 'nhan'), one(642, -24, 'nhan'), one(668, -20, 'xoai'), one(672, -24, 'xoai'), one(677, -20, 'xoai'), one(690, -23, 'nhan'), one(697, -24, 'nhan'), one(735, -25, 'nhan'), one(742, -28, 'keo'), one(749, -24, 'nhan'), one(763, -26, 'nhan'), one(773, -26, 'nhan'), one(804, -27, 'chuoi'), one(810, -26, 'nhan'), one(822, -26, 'nhan'), one(838, -24, 'nhan'),
    [-22, 11, 850, 900, 'chuoi'], [10.6, 13, 834, 902, 'caynon'], [-10, 13, 830, 902, 'caynon'],
  ] },
  clear: [[482, 905, 4.2, 20], [482, 905, -20, -4.2]],
});
