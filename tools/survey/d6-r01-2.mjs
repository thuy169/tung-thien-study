// Đường Tản Lĩnh - Yên Bài, metres 560-1050 of the whole road (dot-6/tim-r01.json). Both sides, noted by eye in Street View (Google car, May 2026), one place every 25-40 m; no picture is copied.
// Places from the footprints of 2024 and sight lines, good to about 3 m. All s are metres of the WHOLE road (whole() turns them into metres of this file); + = left (north), - = right.
// Left: garden, white wall 627, low shop 641, houses under trees, row of gabled houses 657-691, dark sheds; long cream wall 703-830 with a brick pavement and flame trees, yellow building behind; low sheds like a market 836-865, white fence 870; vegetables, blue shed 938, small blue roof 968; shop with two shutters 1000, long concrete wall.
// Right: old brown walls 583, fence with creepers 622, low shops 643, white house with a tiled roof 672, tiled gate; sheet gate 721, stalls 742, low house 750; concrete wall 785; green shutter at the lane 804, long wall 812, brown doors 841, white house 851, low doors 861; paling fence 872, gates; low sheds 930, house 954, shop 967; cut stone 1000 before a long hall, white office with green shutters 1026.
// EMPTY on purpose: left 581-602, 703-712, 727-755, 776-835 (behind the wall), 866-890, 895-937, 945-967, 977-998, 1014-1037; right 560-568, 616-642, 700-720, 765-798, 823-840, 885-902, 988-1024. A last 1 = mostly hidden, the look is a guess.
import { wall, fence, ironGate } from '../survey-kit.mjs';
const O = 521.4, whole = (V) => { const m = (r, n) => r.map((v, i) => i < n ? +(v - O).toFixed(2) : v), t = (k, n) => (V[k] || []).map(r => m(r, n)); return { ...V, len: +(V.len - O).toFixed(2), zone: t('zone', 2), drop: t('drop', 2), pave: t('pave', 2), clear: t('clear', 2), known: t('known', 1), boxes: t('boxes', 1), rows: V.rows.map(r => ({ ...r, list: r.list.map(h => m(h, 2)) })), trees: { ...V.trees, rows: V.trees.rows.map(([e, st, a, b, k]) => [e, st, +(a - O).toFixed(2), +(b - O).toFixed(2), k]) } }; };
// L / R(s0, s1, near, far, house…) = one house left / right, near and far = metres of its front and back from the middle of the road; one = one tree
const L = (a, b, n, f, ...h) => ({ e: n, d: +(f - n).toFixed(1), list: [[a, b, ...h]] }), R = (a, b, n, f, ...h) => ({ e: -n, d: +(f - n).toFixed(1), list: [[a, b, ...h]] }), one = (s, e, kind) => [e, 1, s + 1.25, s + 1.25, kind], AW = (c, d = 2.6) => ['p', c, d], board = (s, e, l, y0, y1, c) => [[s, e, l, 0.05, y0, y1, c, 0], [s - l + 0.1, e, 0.05, 0.05, 0, y0, '#8f9498', 0], [s + l - 0.1, e, 0.05, 0.05, 0, y0, '#8f9498', 0]];
export default whole({
  name: 'Tản Lĩnh - Yên Bài', len: 1050, reach: 60,
  line: [[21.101764,105.426222],[21.101464,105.427316],[21.101011,105.428341],[21.100831,105.428747],[21.100735,105.429008],[21.100625,105.429266],[21.100499,105.429674],[21.100371,105.430265],[21.100298,105.430753],[21.100292,105.430878],[21.100235,105.431532]],
  zone: [[560, 1050, 4, 55], [560, 1050, -36, -4]],
  drop: [],
  pave: [[626, 649, 4.6, 7], [656, 692, 4.6, 7], [703, 709, 4.6, 8.2], [713.4, 829.8, 4.6, 8.2], [836, 861, 4.6, 8.4], [642, 667, -12, -4.6], [741, 764, -9.6, -4.6], [806.4, 822, -12, -4.6], [840, 861, -9.4, -4.6], [866, 871, -9.4, -4.6], [966, 987, -10, -4.6], [998, 1014, 4.6, 8.6], [1026, 1050, -8, -4.6]],
  rows: [
    L(558.6, 562.6, 15, 24, 1, '#cbc2b0', ['t', '#9c5140'], 'h', 'n', -1, 0, 1), L(563.2, 568, 9.6, 14.6, 1, '#c4baa6', 'm', 'h', 'n', -1, 0, 1), L(575.4, 580, 14, 19, 1, '#c8bfac', 'm', 'h', 'n', -1, 0, 1),
    L(603.6, 611.6, 10.4, 21, 1, '#cfc6b4', ['t', '#a0513f'], 'h', 'n', -1, 0, 1), L(613, 626, 15, 30, 1, '#c9c1b0', ['t', '#97503f'], 'h', 'n', -1, 0, 1), L(628, 636.6, 18, 34, 2, '#dcd8cc', 't', 'd', 'w', -1, 0, 1),
    L(637.4, 641, 10, 14, 1, '#d2ccc0', 'm', 'd', 'n', -1, 0), L(641.6, 648, 7.4, 14, 1, '#cfc8ba', 'm', ['x', '#8f9698'], 'n', ['TẠP HÓA THANH HÀ', 0.9, '#c8302a', '#ffffff'], 0),
    L(650.8, 656, 8.4, 15, 1, '#e4e2da', ['t', '#a14f3e'], 'h', 'n', -1, 0),
    // row of gabled houses
    L(657, 662.6, 8, 15.4, 2, '#dfe6ec', ['g', '#a8463a'], 'd', ['b', '#7f9fc4'], -1, 0, 0, { rail: 'posts' }), L(663, 668.4, 8.4, 16, 3, '#e2e4e2', ['g', '#a8463a'], 'd', ['b', '#8aa8c8'], -1, 0, 0, { rail: 'posts' }), L(669, 677, 15, 30, 3, '#dfe2e0', ['g', '#a24438'], 'd', ['b', '#8aa4c0'], -1, 0),
    L(678.4, 683.8, 7.6, 13, 1, '#dcd8cc', ['m', '#8a8f8c'], 'd', 'n', -1, AW('#a8564a', 2)), L(677.6, 682.4, 17, 29, 2, '#d6d2c6', 't', 'd', 'w', -1, 0, 1), L(683, 691, 16, 30, 2, '#dcd2be', ['g', '#a24438'], 'd', ['b', '#b08a70'], -1, 0),
    L(692.4, 701.6, 7.6, 12, 1, '#6f6a60', ['m', '#5f5f5a'], 's', 'n', -1, 0), L(692.4, 701.6, 15, 26, 1, '#c9c0ae', ['m', '#8a5a4c'], 'h', 'n', -1, 0, 1),
    L(714, 725.6, 12, 19.6, 1, '#e2cf98', ['t', '#a24a3a'], 'h', 'n', -1, 0),
    // long sheds like a market on a stepped plinth
    L(836, 845.4, 8.6, 15, 1, '#8f877a', ['m', '#7f8482'], ['w', '#5a4436'], 'n', ['HÀNG TIÊU DÙNG', 0.9, '#e2b430', '#a8281f'], AW('#8f9492', 2.2)), L(845.8, 853, 8.6, 15, 1, '#8a8276', ['m', '#7f8482'], ['w', '#4f3c30'], 'n', ['QUẦN ÁO TRẺ EM', 0.9, '#c8302a', '#fff0c0'], AW('#8f9492', 2.2)), L(853.4, 860.4, 8.6, 15, 1, '#8f877a', ['m', '#7f8482'], ['w', '#5a4436'], 'n', -1, AW('#8f9492', 2.2)),
    L(883.4, 890, 19, 27, 1, '#cbc2b0', ['t', '#9c5140'], 'h', 'n', -1, 0, 1), L(891, 898, 13, 26, 1, '#cfc6b4', ['t', '#a0513f'], 'h', 'n', -1, 0, 1),
    L(916.4, 920, 8.4, 12, 1, '#a8a294', 'm', ['s', '#8a9094'], 'n', -1, 0), L(923, 928.6, 12.6, 17.4, 1, '#c8bfac', 'm', 'h', 'n', -1, 0, 1), L(932, 937.6, 18, 28, 1, '#cdc4b2', ['t', '#9c5140'], 'h', 'n', -1, 0, 1),
    L(938.4, 944, 8.6, 20, 1, '#4f82b8', ['m', '#4a7ab0'], 's', 'n', -1, AW('#5f86a0', 2.4), 0, { flank: 's' }), L(957.4, 963, 23, 32, 1, '#c9c0ae', 't', 'h', 'n', -1, 0, 1),
    L(968.4, 976, 9, 16, 1, '#d6d2c6', ['m', '#3f74b0'], 'h', 'n', -1, 0),
    L(998, 1005, 16.6, 28, 1, '#c6bfb0', ['t', '#97503f'], 'h', 'n', -1, 0, 1), L(1001, 1013.4, 9, 16, 1, '#b4b4ae', ['m', '#8f9492'], ['x', '#a4a8a8'], 'n', -1, 0), L(1038, 1043, 10, 18, 1, '#a89c8c', ['t', '#6f4a40'], 'h', 'n', -1, 0), L(1043.6, 1050, 11.4, 17, 1, '#a49888', ['t', '#6f4a40'], 'h', 'n', -1, 0),
    // right
    R(570.4, 579, 11.6, 21, 1, '#9f9688', ['m', '#8a8f8c'], 'e', 'n', -1, 0), R(571, 582, 23, 35, 1, '#c9c0ae', ['t', '#97503f'], 'h', 'n', -1, 0, 1), R(583, 587, 19, 24, 1, '#c4b8a2', 'm', 'h', 'n', -1, 0, 1),
    R(600.4, 607.6, 12.4, 17, 1, '#b8a68c', ['t', '#8f4a3a'], 'h', 'n', -1, 0), R(601, 608, 18.6, 29, 3, '#e0d6c0', ['g', '#a8463a'], 'd', ['b', '#b89070'], -1, 0), R(608.6, 615, 28, 35, 1, '#c9c0ae', 't', 'h', 'n', -1, 0, 1),
    R(643.4, 650.6, 13, 24, 1, '#cbc0aa', ['m', '#9a5044'], 'o', 'n', ['TẠP HÓA THANH HÀ', 0.9, '#e2a82c', '#a8281f'], AW('#8f9492', 2.6)), R(651, 658, 13, 24, 1, '#d2c8b4', 'm', ['a', '#8f9698'], 'n', -1, 0), R(658.4, 665.6, 13.2, 24, 1, '#c8beaa', ['m', '#9a5044'], 'o', 'n', ['CẮT TÓC NAM NỮ', 0.9, '#c8302a', '#ffffff'], AW('#8f9492', 2.6)),
    R(673, 684.6, 14.6, 23, 1, '#eae9e2', ['t', '#a84a3a'], 'h', 'n', -1, 0), R(685.4, 691.6, 15, 28, 1, '#e2ded0', ['t', '#a84a3a'], 'h', 'n', -1, 0), R(692, 699, 20, 34, 1, '#c9c0ae', 't', 'h', 'n', -1, 0, 1),
    R(721.6, 730.6, 27.4, 34, 1, '#cbc2b0', ['t', '#9c5140'], 'h', 'n', -1, 0, 1), R(722, 734, 9.6, 15, 1, '#7f908a', ['m', '#8a9490'], 's', 'n', -1, 0, 0, { flank: 's' }),
    R(742, 749.4, 10.4, 17, 1, '#7f7468', ['m', '#6a625a'], 'o', 'n', -1, AW('#6f6a60', 2.4), 0, { room: 'market' }), R(748.6, 756, 21.4, 30, 1, '#c9c0ae', 't', 'h', 'n', -1, 0, 1), R(750, 763, 10, 19, 1, '#e4e2da', ['m', '#8f9492'], ['a', '#4a8060'], 'n', -1, 0),
    R(792.4, 799, 23.4, 35, 1, '#c9c0ae', ['t', '#97503f'], 'h', 'n', -1, 0, 1), R(799, 801.4, 14.4, 18.6, 1, '#b8b2a4', 'm', 'd', 'n', -1, 0, 1),
    R(807, 821.6, 12.6, 30, 1, '#b4b0a4', ['g', '#8a8f8e'], ['x', '#3f8a5c'], 'n', -1, 0),
    R(841.4, 849.6, 10.4, 20, 1, '#c8b89c', ['t', '#a14b3c'], ['a', '#6a4430'], 'n', ['THỜI TRANG', 0.8, '#c8302a', '#ffffff'], ['s', '#c23a34', 1.4]), R(846, 851, 25, 35, 1, '#c9c0ae', 't', 'h', 'n', -1, 0, 1), R(851.6, 860.4, 9.6, 15, 1, '#eceae4', 'f', ['a', '#e6e6e0'], 'n', -1, 0), R(852, 858, 16, 27.6, 2, '#dcd6c8', 'f', 'd', 'w', -1, 0, 1),
    R(870.4, 873.2, 9.6, 16, 1, '#cfd2c4', 'm', ['a', '#4f8a64'], 'n', -1, 0), R(873.4, 883.6, 16.6, 30, 2, '#e4d8b8', ['a', '#a8463a'], 'd', ['b', '#c8a878'], -1, 0, 0, { rail: 'posts' }), R(892.4, 902, 30, 36, 1, '#c9c0ae', 't', 'h', 'n', -1, 0, 1),
    R(903.4, 907.6, 16.4, 23, 1, '#d8c88e', 'm', 'h', 'n', -1, 0), R(914, 926, 14.6, 34, 1, '#ddcf98', ['t', '#a14b3c'], 'h', 'n', -1, 0),
    R(927, 937.6, 12.6, 23.6, 1, '#b8ac98', ['m', '#a8483c'], 's', 'n', -1, 0), R(939, 946, 25, 35, 3, '#dcd2bc', ['g', '#a8463a'], 'd', ['b', '#b89070'], -1, 0),
    R(955, 962.6, 9.6, 16.6, 1, '#c4baa4', ['m', '#a8483c'], ['a', '#7f7a6c'], 'n', -1, 0), R(956, 964.6, 18, 29, 2, '#d8d0be', ['t', '#a8463a'], 'd', 'w', -1, 0, 1),
    R(967.4, 977, 10.6, 16, 1, '#e0c878', 'f', 'o', 'n', ['ĐỒ GỖ · NỘI THẤT', 1.1, '#3a3430', '#f0dca0'], 0), R(977.4, 986, 10.8, 16, 1, '#dcc474', 'f', ['a', '#8a8478'], 'n', -1, 0), R(968, 985.6, 17, 31, 3, '#e8e6e0', ['a', '#a8463a'], 'd', ['b', '#d8d4c8'], -1, 0),
    // long hall set back behind the cut stone; white office with green shutters
    R(999, 1018, 24, 34, 1, '#d6d8d6', ['m', '#c4c8c8'], ['x', '#b4baba'], 'n', -1, 0, 0, { flank: 's' }),
    R(1027, 1049, 13, 21, 1, '#eef0ee', 'f', 'd', 'n', ['TRẠM Y TẾ', 0.9, '#eef0ee', '#1f4fa8'], 0),
  ],
  known: [[712, 1, 2, '#e6cf8c', ['t', '#a84a3a'], 'd', ['w', '#7f9a7c'], -1, 0], [766, 1, 2, '#e6cf8c', ['t', '#a84a3a'], 'd', ['b', '#e8dcb4'], -1, 0]],
  boxes: [
    ...fence('blocks', 560, 575, 7.6, { h: 1.5, col: '#a8a498' }), ...fence('net', 577, 603, 7.4, { h: 1.4 }),
    // right: old brown walls and gates
    ...fence('bricks', 583, 590, -8, { h: 1.5, col: '#8f7460' }), ...ironGate(590, 594, -8, { col: '#6a4a3a', h: 2.1 }), ...fence('bricks', 594, 601, -8, { h: 1.5, col: '#8f7460' }), ...ironGate(601, 604.6, -8, { col: '#5a4438', h: 2 }), ...fence('bricks', 604.6, 610, -8, { h: 1.5, col: '#8f7460' }),
    ...fence('net', 620, 641, -7.6, { h: 1.6 }), ...fence('vine', 620, 641, -7.6, { h: 1.7, col: '#9fc48a' }),
    // left: white wall with a dark gate; low porch, white pillars and iron gate of the row
    ...wall(626.6, 631, 7.6, 2, '#e8e6e0', '#b4a88c'), ...ironGate(631, 635.4, 7.6, { col: '#33363a', h: 2.2 }), ...wall(635.4, 640.6, 7.6, 2, '#e8e6e0', '#b4a88c'),
    ...ironGate(669.4, 673.4, 7.4, { col: '#4a4e54', h: 2.2 }), ...fence('rail', 673.4, 677.8, 7.4, { h: 1.8, col: '#e6e6e0' }), ...ironGate(684.4, 688.4, 7.4, { col: '#4a4e54', h: 2.2 }), ...fence('rail', 688.4, 691.8, 7.4, { h: 1.8, col: '#e6e6e0' }),
    // right: cream wall, white sheet gate, flag; tiled gate behind bushes
    ...wall(671, 679, -8.4, 1.6, '#ddcda2', '#b4a88c'), ...ironGate(679, 683.4, -8.4, { col: '#e6e8e8', h: 2.2 }), ...wall(683.4, 692, -8.4, 1.6, '#ddcda2', '#b4a88c'), [684.4, -8, 0.03, 0.03, 0, 4.2, '#a89a80', 0], [685, -8, 0.6, 0.02, 3.2, 4.1, '#c8302a', 0],
    [704, -9.6, 0.3, 0.3, 0, 2.8, '#d8c8a0', 1], [707.6, -9.6, 0.3, 0.3, 0, 2.8, '#d8c8a0', 1], [705.8, -9.6, 2.5, 0.8, 2.8, 3.1, '#a8463a', 0], [705.8, -9.6, 2, 0.4, 3.1, 3.4, '#9a3f34', 0],
    ...ironGate(735, 739.6, -9, { col: '#7a8a84', h: 2.3 }),
    // left: long cream wall with two gates
    ...fence('camp', 703, 707.2, 8.6, { h: 2.2, col: '#e6d49a' }), ...fence('camp', 714, 829.8, 8.6, { h: 2.2, col: '#e6d49a', gates: [[716, 721], [789, 795]] }),
    // right: concrete wall with two tall poles; green shutter house; long wall
    ...fence('blocks', 785, 795, -8, { h: 1.7, col: '#a9a89f' }), [787, -6.8, 0.16, 0.16, 0, 10.5, '#a4a49e', 1], [794, -6.8, 0.16, 0.16, 0, 10.5, '#a4a49e', 1],
    ...fence('blocks', 823, 839.6, -8.4, { h: 1.9, col: '#a6a59c' }),
    [848, 8, 12.4, 0.5, 0, 0.18, '#a8a59c', 1], ...board(867.4, 6.8, 1.1, 1.4, 2.8, '#c8302a'),
    ...fence('rail', 870, 895, 7.8, { h: 1.7, col: '#e6e6e0' }), ...fence('net', 896, 908, 7.4, { h: 1.3 }), ...ironGate(908, 912.6, 7.6, { col: '#9aa0a2', h: 2.2 }),
    // right: concrete paling fence with green pillars, gate; wall with a green iron gate
    ...fence('rail', 874, 883.4, -8, { h: 1.7, col: '#b4b4ac' }), ...ironGate(883.4, 887.6, -8, { col: '#3f7a56', h: 2.3 }), ...fence('rail', 887.6, 900, -8, { h: 1.7, col: '#b4b4ac' }), ...[874, 877.6, 893.6, 900].map(s => [s, -8, 0.2, 0.2, 0, 2, '#4a8a62', 1]),
    ...wall(903, 912, -8.2, 1.7, '#d4c69a', '#b4a88c'), ...ironGate(912, 916.4, -8.2, { col: '#3f7a56', h: 2.3 }), ...wall(916.4, 927, -8.2, 1.7, '#d4c69a', '#b4a88c'), ...fence('blocks', 930, 953, -8.4, { h: 1.7, col: '#a29e92' }), ...fence('vine', 930, 953, -8.4, { h: 1.7, col: '#9fc48a' }),
    ...ironGate(946, 949.6, 7.8, { col: '#e4e4de', h: 2.2 }), [961.8, 7.6, 0.3, 0.3, 0, 2.6, '#e6e6e0', 1], [966, 7.6, 0.3, 0.3, 0, 2.6, '#e6e6e0', 1], ...ironGate(962.2, 965.6, 7.6, { col: '#5f6a6a', h: 2.1 }),
    ...board(999, -7.2, 1, 1.2, 2.5, '#c8302a'),
    // cut stone in heaps
    ...[[1003, -9.4, 1.6, 1], [1007.4, -9.2, 1.3, 1.4], [1011.4, -9.6, 1.7, 0.9], [1016, -9.2, 1.4, 1.2]].map(([s, e, l, h]) => [s, e, l, 0.8, 0, h, '#a8a9a6', 1]),
    // left: metal fence and two upright banners of the shop
    ...fence('rail', 1001, 1005, 7.8, { h: 1.4, col: '#a8aaa8' }), [1000.4, 7.2, 0.35, 0.04, 0.6, 3, '#c8302a', 0], [1013.6, 7.2, 0.35, 0.04, 0.6, 3, '#3f6fb0', 0],
    ...fence('blocks', 1026, 1050, 7.8, { h: 1.9, col: '#a6a59c' }), ...fence('rail', 1025, 1050, -8.4, { h: 1.4, col: '#eceeea' }),
  ],
  trees: { size: 1, gaps: [], rows: [[9.8, 6, 571, 601, 'nhan'], [10.6, 7, 583, 600, 'xoai'], one(588, -10.6, 'mit'), one(596, -11, 'xoai'), [-10.6, 6, 620, 640, 'nhan'], one(653, 6.4, 'bang'), one(649.6, 6.6, 'nhan'), one(700, -9, 'xoai'), [-10.6, 3, 696, 703, 'bui'], [-9.6, 3, 710, 719, 'bui'], one(711, -11, 'cau'), one(715, -11, 'cau'), one(719, -10.6, 'nhan'), [6.4, 9, 726, 787, 'phuong'], [6.4, 9, 798, 829, 'phuong'], one(766, -9.4, 'cauvua'), [-10, 3.4, 768, 783, 'bui'], one(775, -10, 'cauvua'), one(781, -9.6, 'cau'), [-10.8, 6, 826, 838, 'nhan'], [10.6, 6, 868, 880, 'xoai'], [9.8, 3.4, 872, 894, 'bui'], one(889, -11, 'nhan'), one(898, -10.6, 'xoai'), one(910, -11, 'cauvua'), one(922, -10.8, 'cauvua'), one(929, -10, 'nhan'), one(941, -10.4, 'xoai'), one(950, -10.4, 'nhan'), [11, 6, 899, 913, 'nhan'], one(929, 9, 'dudu'), one(933, 9.4, 'chuoi'), [10, 5, 950, 960, 'nhan'], [10, 6, 980, 996, 'xoai'], one(990.4, -9, 'xacu'), [9.6, 3.6, 1016, 1036, 'bui'], one(1031, -10.2, 'buitron'), one(1044, -10.2, 'buitron'), one(1024, 11, 'nhan')] },
  palms: [],
});
