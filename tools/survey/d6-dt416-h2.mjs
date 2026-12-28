// Đường tỉnh 416 west of Đồng Mô lake, metres 5800-6550 of dot-6/tim-dt416.json (500-1250 here, measured on the real middle of d6-00-tim-dt416-h.mjs), noted by eye in Street View (Google car, May 2026), one place every 35-60 m; no picture is copied.
// e = metres to the side, + = left (south), - = right (north). Good to about 2 m, in the bend 540-640 to about 3 m; house outlines measured from the air. Open country: hedges on both sides, tall trees behind, garden walls and gates of villas that stand far from the road.
// EMPTY on purpose: left 500-904, 1000-1058, 1125-1152, 1182-1200; right 500-785, 860-954, 960-1250 (hedge, ochre walls, wild bushes, open ground). The big striped building at 1203 has no outline from the air: place read in two pictures, good to about 4 m.
// A last 1 = the look is a guess (roof behind trees, not seen from the road).
import { wall, rails, fence, brickWall, blockWall, tintWall, flowerWall, siteFence, ironGate, netFence, creeper, transformer, cabinet, parasol, canopy } from '../survey-kit.mjs';
const O = 460.32;
const post = (s, e, H, col = '#d9d4c6', w = 0.24) => [[s, e, w, w, 0, H, col, 1], [s, e, w + 0.06, w + 0.06, H, H + 0.1, col, 0]];
const board = (a, b, e, y0, y1, col) => [[(a + b) / 2, e, (b - a) / 2, 0.05, y0, y1, col, 0]];
/** Iron gate shut between two pillars. */
const G = (a, b, e, leaf, pillar = '#d9d4c6', h = 2.2) => [...ironGate(a, b, e, { h, col: leaf }), ...post(a + 0.2, e, h + 0.3, pillar, 0.3), ...post(b - 0.2, e, h + 0.3, pillar, 0.3)];
/** Numbers of the whole stretch -> metres along `line` of this file. */
const from = (V) => { const two = (l) => l.map(([a, b, ...r]) => [+(a - O).toFixed(2), +(b - O).toFixed(2), ...r]), one = (l) => l.map(([a, ...r]) => [+(a - O).toFixed(2), ...r]); return { ...V, drop: two(V.drop), clear: two(V.clear), zone: two(V.zone), pave: two(V.pave), rows: V.rows.map(r => ({ ...r, list: two(r.list) })), boxes: one(V.boxes), plants: one(V.plants), poles: V.poles.map(([l, o]) => [one(l), o]), trees: { ...V.trees, rows: V.trees.rows.map(([e, st, a, b, k]) => [e, st, +(a - O).toFixed(2), +(b - O).toFixed(2), k]) } }; };
/** [s0, s1, front e, depth, storeys, wall, roof, ground, upper, sign, awning, guessed?, more]; e + = left, - = right. */
const SEEN = [
    // left: villa behind the red tiled gate, white villa behind the bushes, big building with dark upright stripes
    [905.2, 915.4, 19.4, 5.4, 1, '#d6cdb8', ['t', '#8f5a48'], 'h', 'n', -1, 0, 1], [955, 958.6, 18.4, 4, 1, '#d6cdb8', ['t', '#8f5a48'], 'h', 'n', -1, 0, 1], [962, 986, 26, 16, 2, '#e6dfcc', ['h', '#a8443a'], 'd', ['b', '#e6e0d0'], -1, 0, 1], [988, 992, 16.4, 4, 1, '#d6cdb8', ['t', '#8f5a48'], 'h', 'n', -1, 0, 1],
    [1060, 1071.4, 20, 11, 3, '#eceae6', ['h', '#b0453a'], 'd', ['b', '#e6e4dc'], -1, 0], [1077, 1082.2, 23, 15, 1, '#d6cdb8', ['t', '#8f5a48'], 'h', 'n', -1, 0, 1], [1083, 1089.2, 23, 15, 1, '#d6cdb8', ['m', '#8f959a'], 'h', 'n', -1, 0, 1], [1097.2, 1105.6, 22.2, 9, 1, '#d6cdb8', ['t', '#8f5a48'], 'h', 'n', -1, 0, 1], [1113, 1123, 22, 6.6, 1, '#d6cdb8', ['m', '#8f959a'], 'h', 'n', -1, 0, 1],
    [1154.2, 1161.4, 16.6, 6, 1, '#d6cdb8', ['t', '#8f5a48'], 'h', 'n', -1, 0, 1], [1166, 1173.4, 24.8, 7, 1, '#d6cdb8', ['t', '#8f5a48'], 'h', 'n', -1, 0, 1], [1174, 1181.4, 24.6, 7, 1, '#d6cdb8', ['m', '#8f959a'], 'h', 'n', -1, 0, 1], [1203, 1239, 30, 15, 3, '#e6e8ea', 'f', 'g', 'n', -1, 0],
    [1170.6, 1175.4, 6.8, 5, 1, '#8f948c', ['c', '#8f959a'], 'n', 'n', -1, 0], [1177, 1187, 7.6, 4, 1, '#9a8f7a', ['c', '#8f8a7c'], 'e', 'n', -1, ['p', '#2f5fae', 2]],
    // right: houses behind the hedge
    [785.8, 795.6, -24.2, 9, 1, '#d6cdb8', ['t', '#8f5a48'], 'h', 'n', -1, 0, 1], [810.4, 836, -15.6, 11, 1, '#d6cdb8', ['t', '#8f5a48'], 'h', 'n', -1, 0, 1], [843.8, 849.8, -18.8, 6, 1, '#d6cdb8', ['m', '#8f959a'], 'h', 'n', -1, 0, 1], [955.2, 959.4, -10.6, 4, 1, '#d6cdb8', ['t', '#8f5a48'], 'h', 'n', -1, 0, 1],
];
export default from({
  name: 'Đường tỉnh 416, đoạn hàng rào cây phía tây Đồng Mô', len: 750, reach: 48,
  line: [[21.0808411,105.4554886],[21.0805919,105.4552233],[21.0803415,105.4549321],[21.0802389,105.4548102],[21.0801307,105.454707],[21.0801173,105.454648],[21.0799849,105.4543729],[21.0799334,105.4541286],[21.0798736,105.4536991],[21.0797873,105.4531969],[21.0797176,105.4528048],[21.0797114,105.4527712],[21.0796257,105.4522589],[21.0795349,105.4518069],[21.0794217,105.4512912],[21.0793286,105.4509159],[21.0792531,105.4506212],[21.0792055,105.4504603],[21.0791389,105.4502355],[21.0790102,105.449855],[21.0788916,105.4495012],[21.0788361,105.4493396],[21.0787611,105.4491213],[21.0785461,105.4484669],[21.0784293,105.4481122],[21.0782771,105.4476384]],
  clear: [[500,1250, -13, 13]],
  drop: [], zone: [[500, 1195, 3.2, 40], [1195, 1250, 3.2, 47], [500, 1250, -36, -3.2]],
  pave: [[501, 507, -24, -3.2], [790, 810, 3.2, 9], [832, 865, 3.2, 10], [797, 803, -9, -3.2], [945, 958, 3.2, 9.6], [988, 997, 3.2, 10], [1086, 1092, 3.2, 10], [1096, 1102, -11, -3.2], [1174, 1190, 3.2, 7.4], [1206, 1212, 3.2, 30], [1262, 1250.01, 3.2, 3.3]].filter(p => p[1] > p[0]),
  rows: SEEN.map(([a, b, e, d, ...h]) => ({ e, d, list: [[a, b, ...h]] })),
  boxes: [
    // right: cream wall at the lane, old ochre wall behind the hedge, red gate, wall with spear rails on a bank
    ...wall(508, 520, -7.6, 1.8, '#e2d6b4', '#c9b98f'), ...post(540, -5.4, 2.6, '#c9ccd0', 0.05), ...board(539.6, 540.4, -5.3, 1.9, 2.6, '#e0b83a'), ...fence('camp', 530, 560, -12.6, { h: 1.9, col: '#a8875a' }), ...fence('camp', 680, 700, -12.6, { h: 1.9, col: '#a8875a' }), ...fence('camp', 745, 775, -12.6, { h: 1.9, col: '#a8875a' }), ...G(797.4, 802.6, -9, '#a83a34', '#d6c090'), ...fence('rail', 803, 812, -9, { h: 1.8, col: '#b85a48' }),
    ...fence('rail', 918, 1000, -9.4, { h: 2, col: '#cda866' }), ...tintWall(1050, 1070, -9, { h: 1.8, col: '#8f4a38' }), ...fence('camp', 1093, 1095, -11, { h: 1.8, col: '#c9a25f' }), ...G(1096.4, 1101.6, -11, '#3a3a40', '#cda866'), ...fence('camp', 1102.4, 1107, -11, { h: 1.8, col: '#c9a25f' }), [1225, -34, 2.6, 2.6, 2.6, 3.4, '#7f4f40', 0], ...[[1223, -32], [1227, -32], [1223, -36], [1227, -36]].map(([s, e]) => [s, e, 0.1, 0.1, 0, 2.6, '#8a6a50', 1]),
    // left: mesh fences, bluish fence, tan wall with brick pillars, gate with a red tiled roof, white fence, cream gate, dark wood fence
    ...G(698, 702, 7.4, '#6f757a'), ...netFence(735, 745, 8, { h: 1.7, col: '#4f7a5a' }), ...brickWall(770, 785, 7, { h: 0.9 }), ...netFence(834, 862, 11, { h: 1.7, col: '#8fa4b4' }), ...netFence(870, 900, 7.4, { h: 1.6, col: '#5f6a64' }), ...wall(936, 946.6, 10, 2, '#d8bf94', '#a8583f'), ...[936, 941.4].flatMap(s => post(s, 9.9, 2.3, '#a8583f')),
    ...G(948, 954, 10, '#4a4a50', '#a8583f', 2.4), [951, 10, 4.2, 1.3, 3, 3.18, '#a8443a', 0], [951, 10, 4, 0.7, 3.18, 3.5, '#a8443a', 0], ...[947.7, 954.3].flatMap(s => [[s, 10, 0.2, 0.2, 2.5, 3, '#a8583f', 0]]), ...fence('rail', 978, 985, 9, { h: 1.6, col: '#eceae4' }), ...wall(985, 989, 9.4, 1.8, '#e2d6b4', '#c9b98f'), ...G(990, 996, 10, '#e6dcbc', '#e2d6b4'),
    ...siteFence(1093, 1096, 9, { h: 1.8, col: '#4a3a30' }), ...transformer(1145, 6.6), ...G(1147.6, 1151, 9, '#d8803a'), ...board(1181, 1186, 5.4, 0.4, 1.6, '#e0803a'),
    // left: grey pierced wall, dark gate and low orange-brown wall at the entrance of the big building, its dark stripes
    ...wall(1190, 1205, 17, 1.7, '#b4b4ae', '#a8a8a2'), ...G(1206, 1211.6, 17, '#4f5a64', '#d6d8d8', 1.8), [1217, 17, 4.2, 0.2, 0, 1.6, '#a85a3a', 1], ...wall(1221.4, 1250, 16.6, 1.6, '#c9cac6', '#b4b4ae'), ...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => [1205.6 + i * 3.6, 29.94, 0.85, 0.08, 3.6, 10.2, '#33373c', 0]),
  ],
  poles: [[[[520, 6], [560, 6, 12], [600, 6], [640, 6, 12], [680, 6], [720, 6, 12], [760, 6], [788, 6, 12], [826, 6], [868, 6, 12], [908, 6], [934, 6, 12], [975, 6], [1015, 6, 12], [1055, 6], [1096, 6, 12], [1137, 6, 12], [1168, 6], [1195, 6.6, 12], [1236, 6]], { h: 8.6, k: 2, lamp: 1 }], [[[530, -9], [570, -9], [610, -9], [650, -9], [690, -9], [730, -9], [770, -9], [810, -8.4], [850, -8.4], [890, -8.4]], { h: 8, k: 1 }]],
  trees: { size: 1, rows: [
    [5.4, 2.6, 510, 696, 'bui'], [5.6, 2.6, 706, 788, 'bui'], [6, 2.6, 868, 934, 'bui'], [-5.2, 2.6, 510, 794, 'bui'], [-5.4, 2.6, 806, 915, 'bui'], [-6.4, 3, 918, 1048, 'bui'], [-5.6, 3, 1052, 1092, 'bui'], [-5.6, 2.6, 1106, 1248, 'bui'], [5.8, 3, 1000, 1084, 'bui'], [8.6, 5, 1000, 1082, 'bui'], [6, 3, 1100, 1128, 'bui'], [8.4, 4, 1152, 1168, 'bui'],
    [9, 8, 512, 690, 'keo'], [10, 9, 708, 786, 'keo'], [-10.6, 8, 562, 678, 'keo'], [-10.4, 9, 702, 742, 'keo'], [-8.6, 6, 820, 912, 'bui'], [12, 9, 1002, 1054, 'keo'], [-11, 9, 1004, 1046, 'keo'], [-10, 8, 1112, 1200, 'keo'], [11.4, 7, 836, 862, 'nhan'], [15, 6, 512, 692, 'xacu'], [16, 7, 706, 830, 'nhan'], [15, 6, 866, 898, 'xacu'], [-16, 7, 524, 780, 'xacu'], [-13.4, 6, 862, 914, 'nhan'], [15.6, 6, 1002, 1054, 'xacu'], [14, 5, 1062, 1096, 'nhan'], [10.6, 4, 1100, 1130, 'nhan'], [16, 5, 1102, 1150, 'xoai'], [12.4, 4, 1152, 1168, 'nhan'], [19, 5, 1156, 1184, 'nhan'], [-14.4, 7, 1002, 1048, 'xacu'], [-15, 7, 1112, 1212, 'nhan'],
  ], gaps: [] },
  plants: [
    [774, 9, 'cau', 1.4], [778, 10.4, 'cau', 1.3], [781, 8.6, 'cau', 1.4], [901, 9.6, 'cauvua', 1.3], [904.6, 11.4, 'cauvua', 1.4], [908, 9.4, 'cauvua', 1.4], [911.4, 12, 'cauvua', 1.3], [925, -12.6, 'cauvua', 1.3], [940, -12.6, 'cauvua', 1.2], [956, -16.6, 'cauvua', 1.3], [972, -12.6, 'cauvua', 1.3], [988, -12.6, 'cauvua', 1.2],
    [1097.6, 5.8, 'keo', 1.2], [1074, 12, 'xoai', 1.5], [1062, 13, 'nhan', 1.6], [1056, 14, 'keo', 1.2], [1094, -13.4, 'bachtan', 1], [1105, -13.4, 'bachtan', 1.1], [1110, -13, 'vantue', 1.2], [1134, 11, 'nhan', 1.3], [1141, 12, 'keo', 1], [1158, 10.6, 'nhan', 1.4], [1164, 13, 'xoai', 1.4], [1168, 17, 'nhan', 1.3], [946, 14, 'xoai', 1.4], [972, 14, 'nhan', 1.3], [982, 13, 'cau', 1.2], [1110, 14, 'nhan', 1.4], [1118, 13, 'xoai', 1.4], [1130, -9.6, 'xacu', 1.2], [1148, -10, 'xacu', 1.2],
    [1200, 9.4, 'sau', 0.5], [1194, 13, 'sau', 0.5], [1217, 10, 'sau', 0.5], [1228, 10, 'sau', 0.5], [1239, 10, 'sau', 0.5], [1247, 10, 'sau', 0.5],
  ],
  palms: [],
});
