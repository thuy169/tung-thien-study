// Đường Phú Thịnh, metres 985 to 1123 (between the pond and the houses of d1-phu-thinh.mjs, whose s 167 = 1123 here), both sides (Street View, Google car: left January 2026, right May 2026).
// Only what was seen is written down; no picture is copied. s = metres from the junction with Đường La Thành, e = metres to the side, + = left (south-west), - = right (north-east).
// Left: no house at all: clipped hedge, gate and drive of a flower garden, big trees over wet ground and a pond. Right: bananas, a dirt track at s 1003, then houses from s 1007.
// EMPTY in reality on the right: s 985-1007, 1048.7-1055.5 (bushes), 1086.8-1092.8 (Ngõ 284). A last 1 = look guessed (hidden by trees): right s 1020.8-1024.4, 1031-1043.
import { fence, cabinet } from '../survey-kit.mjs';
const post = (s, e, h, c = '#a9a69c', w = 0.13) => [s, e, w, w, 0, h, c, 1], bikes = (a, b, e) => (b - a > 2 ? [a + 0.4, b - 0.4] : [(a + b) / 2]).map((s, i) => [s, e, 0.18, 0.8, 0.25, 0.95, ['#2a2c30', '#8a2a2a'][i], 1]);
const pots = (a, b, e, step = 2) => Array.from({ length: Math.floor((b - a) / step) + 1 }, (_, i) => [a + i * step, e, 0.2, 0.2, 0, 0.45, ['#e6e4dc', '#8f5f4a', '#d8d4c8'][i % 3], 0]), signpost = (s, e, c) => [post(s, e, 2.5, '#d8d4cc', 0.04), [s, e, 0.32, 0.03, 2, 2.6, c, 0]];
const gate = (a, b, e, { post: p = '#e6d6a8', leaf = '#2a2c30', h = 2.7, w = 0.3 } = {}) => [...fence('gate', a + w, b - w, e, { h: Math.min(2.2, h - 0.3), col: leaf }), ...[a, b].map(s => [s, e, w, w, 0, h, p, 1])], rails = (a, b, e, { post: p = '#e6d6a8', h = 2 } = {}) => fence('rail', a, b, e, { h, col: p });
const V = {
  name: 'Đường Phú Thịnh', len: 1123, reach: 0,
  line: [[21.1462096, 105.4976565], [21.1463607, 105.4974167], [21.1465352, 105.4971967], [21.1467318, 105.4969987], [21.1469294, 105.4968011], [21.1471279, 105.4966046], [21.1473291, 105.4964112], [21.1475316, 105.4962194], [21.1477342, 105.4960261], [21.1479308, 105.4958283], [21.1481231, 105.4956247], [21.1483153, 105.4954212], [21.1485075, 105.4952177], [21.1486998, 105.4950143], [21.1488871, 105.4948056], [21.1490743, 105.4945968], [21.1492614, 105.4943879], [21.1494486, 105.4941791], [21.1496381, 105.4939728], [21.1498295, 105.4937683], [21.1500209, 105.4935639], [21.1502123, 105.4933595], [21.1504038, 105.4931551], [21.1505952, 105.4929507], [21.1507866, 105.4927463], [21.150978, 105.4925419], [21.1511684, 105.4923365], [21.1513585, 105.4921308], [21.1515457, 105.491922], [21.1517293, 105.4917095], [21.1519052, 105.4914903], [21.1520753, 105.4912655], [21.1522455, 105.4910408], [21.1524173, 105.4908183], [21.1525756, 105.4905839], [21.152734, 105.4903496], [21.1528924, 105.4901152], [21.1530497, 105.4898801], [21.1532066, 105.4896446], [21.1533639, 105.4894094]],
  drop: [[985, 1123, 5, 26], [985, 1123, -36, -5]],
  zone: [[985, 1123, 6, 30], [985, 1123, -34, -9]],
  clear: [[985, 1123, 9, 28], [985, 1006, -30, -13]],
  pave: [],
  rows: [
    // ---------------- right (north-east)
    { e: -15.4, d: 9, list: [
      // billiard hall: black board as wide as the house over grids, white side board
      [1007.6, 1017.8, 1, '#3a3836', 'f', ['a', '#7a6a58'], 'n', [['CÂU LẠC BỘ', 1.8, '#1c1c1e', '#ffffff', 2.9, 0, 0.7], ['CÂU LẠC BỘ', 1.8, '#1c1c1e', '#e8b83a', 2.9, 0.7, 1]], 0, { h: [4.8, 3], flank: ['n', '#dcdad2'] }],
      [1018, 1020.6, 1, '#d8b860', 'f', ['a', '#d8dad8'], 'n', -1, 0],
      [1020.8, 1024.6, 1, '#b9b4a6', ['b', '#7f817c'], ['a', '#e0e2e0'], 'n', -1, 0, 1],
      // garage door of the narrow yellow house that stands behind it
      [1043.4, 1048.6, 1, '#cfc6ac', 'f', ['x', '#8f9296'], 'n', -1, 0],
      // two double gates of grey sheet under a light roof, black and gold ornate gate
      [1060.8, 1064.5, 1, '#b4b0a4', ['m', '#7f817c'], ['a', '#a4acb0'], 'n', -1, 0],
      [1064.7, 1068.5, 1, '#b4b0a4', ['m', '#7f817c'], ['a', '#a4acb0'], 'n', -1, 0],
      // corner of Ngõ 284: dark open shop under a slab with a small storey of concrete; gate with a gable; blue striped curtain; old house of two storeys with a big roof over its terrace
      [1093, 1098.6, 1, '#8f8c82', 'f', ['x', '#4a4c4a'], 'n', -1, ['p', '#7a7c78', 1.6]],
      [1098.8, 1102, 1, '#b4b0a2', ['g', '#a8a498'], ['a', '#a4a8a4'], 'n', -1, 0],
      [1102.3, 1105.6, 1, '#c4bca8', 'f', ['x', '#5a8ac8'], 'n', -1, ['s', '#4a78b8', 1.4]],
      [1105.8, 1110, 2, '#d8bc6c', ['r', '#6a2f30'], ['a', '#7a7468'], 'b', -1, 0, { rail: 'posts', top: 'posts' }],
      [1110.2, 1115.6, 1, '#cfc8b4', 'f', ['x', '#e4e4ea'], 'n', ['VẬT TƯ NÔNG NGHIỆP', 1.4, '#3f9a80', '#ffffff', 2.8], 0, { pots: 4 }],
      [1115.9, 1121.6, 1, '#a8483a', 'f', ['a', '#7a7468'], 'n', [['VẬT TƯ NÔNG NGHIỆP', 1.3, '#c8382e', '#f0e8d0', 2.9, 0, 0.55], ['VẬT TƯ NÔNG NGHIỆP', 1.3, '#2458b8', '#ffffff', 2.9, 0.55, 1], ['VẬT TƯ NÔNG NGHIỆP', 2.5, '#2f9a5a', '#ffffff', 0.2, 0.25, 0.48], ['VẬT TƯ NÔNG NGHIỆP', 2.5, '#2f9a5a', '#ffffff', 0.2, 0.52, 0.75]], 0],
    ] },
    { e: -18, d: 8, list: [[1101.6, 1105.4, 2, '#a8b2bc', ['m', '#5a4a48'], 'n', 'w', -1, 0], [1093.4, 1098, 2, '#9a978c', 'f', 'n', 'n', -1, 0], [1111, 1115, 2, '#dcd2b4', 'f', 'n', 'b', -1, 0, { rail: 'posts', top: ['posts', '#c8b070'] }]] },
    // set back behind trees: cream house with a red gable and grey flanks; narrow yellow house; narrow house with loggias under a hood; cream house with a brown gable; teal house with a blue hood
    { e: -21.4, d: 13, list: [
      [1011.4, 1021, 3, '#e0d8bc', ['g', '#b8483c'], 'n', 'b', -1, 0, { flank: ['w', '#b4b2ac'], tank: 1, rail: 'posts' }],
      [1043.6, 1048.2, 3, '#e2d090', ['g', '#d8c07c'], 'n', 'b', -1, 0, { rail: 'posts', flank: ['n', '#b4b2ac'] }],
      [1056.4, 1060.2, 3, '#ddd2b4', ['h', '#8a5a48'], ['a', '#33353a'], 'b', -1, 0, { rail: 'posts', flank: ['n', '#b0aea6'] }],
      [1062.5, 1067.5, 3, '#e4dcc4', ['g', '#a8583f'], 'n', 'b', -1, 0, { rail: 'posts', flank: ['n', '#b4b2ac'] }],
      [1069, 1073.6, 3, '#8fc0c0', ['h', '#3f7ab0'], ['a', '#33353a'], 'b', -1, 0, { rail: 'posts', flank: ['w', '#b9b4a4'], tank: 1 }],
    ] },
  ],
  known: [],
  boxes: [
    // left: clipped hedge, white lattice gate of the flower garden, drive, its open leaf, sheet roofs behind, boards
    
    ...gate(1018.8, 1025.8, 13, { post: '#c9c8c0', leaf: '#dcdedc', open: false, h: 2.4, w: 0.12, lh: 2 }), [1029.4, 13.8, 0.7, 0.05, 0.1, 2, '#dcdedc', 1], ...[1026.2, 1028.8, 1032].map(s => post(s, 13, 4.2, '#8f9498', 0.05)), [1027.5, 20, 1.6, 7, 0, 0.03, '#a49a86', 0],
    [1035.8, 13.8, 0.55, 0.04, 1.6, 3.7, '#e8e8e0', 0], ...[1035.3, 1036.3].map(s => [s, 13.82, 0.04, 0.04, 0, 3.7, '#8a8f92', 0]), [1038.4, 18, 2.4, 2.2, 2.6, 2.75, '#2f5a48', 0], ...[1036.2, 1040.6].map(s => [s, 16.2, 0.06, 0.06, 0, 2.6, '#8a8f92', 0]),
    [998.8, 13.8, 0.7, 0.05, 1.6, 3.2, '#c8d8c0', 0], [996.6, 14, 1, 0.05, 1.3, 2.7, '#2f7a4a', 0], ...[998.2, 999.4].map(s => [s, 13.84, 0.05, 0.05, 0, 3.3, '#8a8f92', 0]),
    // left: bamboo fence with a green and yellow board
    [1121.4, 12.6, 2.4, 0.05, 0.2, 1.1, '#7a6a4a', 1], [1121.2, 12.5, 1.3, 0.02, 0.5, 1.3, '#2f8a4a', 0], ...signpost(1115, 7.8, '#c8a83a'),
    // right: gate posts of the yards between the houses, wall under bushes, black and gold gate
    [1033, -15.6, 1.6, 0.1, 0, 1.6, '#a49e90', 1], ...gate(1035.6, 1039.4, -15.6, { post: '#c9b468', leaf: '#8f8a7c', open: false, h: 2.5 }), [1041.4, -15.6, 1.7, 0.1, 0, 1.6, '#a49e90', 1], [1052.6, -15.6, 3.6, 0.1, 0, 1.7, '#b4aea0', 1],
    ...gate(1069, 1073.6, -15.6, { post: '#c4b48c', leaf: '#1f2022', open: false, h: 2.7 }), [1071.3, -15.5, 1.7, 0.02, 1.2, 1.7, '#c8a030', 0], ...gate(1056.6, 1060, -15.6, { post: '#b9b4a6', leaf: '#33353a', open: false, h: 2.4 }),
    [1076.4, -13.6, 0.8, 0.25, 0.35, 0.45, '#c8c4b8', 1], [1083.6, -14.6, 1.6, 0.9, 0, 0.45, '#a8a49a', 2], ...cabinet(1092, -13.8), ...bikes(1094, 1097, -13.6), ...signpost(1031.6, 6.6, '#c8302c'), ...['#d8302c', '#e8c83a', '#d8302c', '#e8c83a'].map((c, i) => [1087.6 + i * 1.3, -15.2, 0.2, 0.01, 4.4, 4.8, c, 0]),
    ...[1010.6, 1012.4, 1014.2].map(s => [s, -14.2, 0.2, 0.7, 0.3, 1, '#2a2c30', 1]),
  ],
  fence: [],
  poles: [
    [[[969.6, 11.4], [998.2, 11.4], [1029.6, 11.6], [1055.4, 11.4], [1083, 11.6], [1104.6, 11.6], [1122.8, 12.4]], { h: 8.4, k: 1 }],
    [[[1005.8, -14.6], [1034.6, -14.2], [1057.4, -14.2], [1092.2, -14.4], [1118.4, -14.6]], { h: 8.4, k: 1 }],
  ],
  trees: { size: 1.3, rows: [], gaps: [] },
  plants: [
    // left: clipped hedge along the garden, then the trees
    ...[[987, 996], [998.6, 1018.2], [1031, 1042]].flatMap(([a, b]) => Array.from({ length: Math.round((b - a) / 1.7) + 1 }, (_, i, n = Math.round((b - a) / 1.7)) => [+(a + i * (b - a) / n).toFixed(1), 12.6, 'bui', 0.8])),
    [987.6, 15, 'chuoi', 1.4], [990.2, 16, 'chuoi', 1.5], [992.6, 14.8, 'chuoi', 1.3], [995, 19, 'cau', 1.2], [1000, 21, 'cau', 1.2], [1004, 18, 'sau', 1.6], [1010.6, 16.4, 'xacu', 1.9], [1014.6, 16, 'xacu', 1.9], [1021, 21, 'xoai', 1.5], [1033.6, 17, 'xoai', 1.4], [1041, 13.8, 'sau', 1.6], [1045.4, 13.4, 'nhan', 1.4], [1048.6, 14, 'xoai', 1.4], [1052, 13.6, 'nhan', 1.5], [1055, 14.4, 'xoai', 1.5], [1058.6, 13.4, 'sau', 1.65],
    [1067, 12, 'xacu', 1.7], [1071, 13, 'bui', 1.6], [1074.4, 13.4, 'chuoi', 1.2], [1080.6, 13, 'keo', 1.6], [1084.4, 12.4, 'nhan', 1.5], [1088, 13, 'xoai', 1.5], [1093.6, 14, 'bui', 1.3], [1102.4, 12.6, 'xacu', 1.6], [1106, 13.2, 'bui', 1.8], [1108.4, 14, 'keo', 1.5], [1113.4, 12.2, 'sau', 1.75], [1118, 12.4, 'sau', 1.8], [1098, 17, 'bui', 1.6], [1077, 18, 'nhan', 1.4], [1062, 17, 'bui', 1.7], [1090.6, 18, 'keo', 1.4],
    // right
    [987.4, -16, 'bui', 1.7], [990.6, -17, 'chuoi', 1.4], [993.6, -16, 'chuoi', 1.3], [997.9, -15.6, 'bang', 1.6], [999.2, -18.6, 'chuoi', 1.3], [994, -21, 'xoai', 1.3], [1010, -12.8, 'sau', 0.75], [1021.4, -13, 'sau', 1.75], [1025.6, -13.6, 'sau', 1.4], [1029.4, -13.6, 'sau', 1.5], [1032.8, -14, 'nhan', 1.5], [1040.6, -17, 'bui', 1.6], [1049, -12.8, 'sau', 1.2], [1052.8, -16.6, 'chuoi', 1.2], [1059, -13.4, 'cauvang', 1.1], [1062, -13, 'troila', 1.05], [1069.2, -12.9, 'sau', 1.75], [1075.4, -13, 'sau', 1.75], [1080.6, -13.6, 'nhan', 1.35], [1084.6, -13.6, 'nhan', 1.3], [1103.8, -13.4, 'banglang', 0.8], [1112.4, -13.8, 'buihoa', 1], [1117.4, -13.8, 'buihoa', 1.1],
  ],
  palms: [],
};
for (const r of V.rows) for (const [i, h] of r.list.entries()) { const k = [].concat(h[4])[0], g = [].concat(h[5])[0]; if (k !== 'k' && g !== 's' && !(h[10] && h[10].flank)) { while (h.length < 10) h.push(0); h[10] = { flank: h[2] > 1 && i % 3 ? 'w' : 'n', ...h[10] }; } }      // painted flanks: no bare brick was seen here
export default V;
