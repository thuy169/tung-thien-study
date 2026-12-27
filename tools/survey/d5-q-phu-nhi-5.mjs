// Đường Phú Nhi, metres 1275 (left) and 1282 (right) to 1321, the last houses before Đường Phú Thịnh, every front noted in Street View (Google car, May 2026), December 2026. Only what was seen is written down; no picture is copied.
// s = metres from Phố Lê Lợi westwards, e = metres to the side, + = left (south), - = right (north). line = middle of the street as mapped (© OpenStreetMap contributors); every e is counted from the track of the car, about 2.3 m north of the mapped line.
// THE NAME OF THIS FILE MATTERS: it must be read after the surveys of Đường Phú Thịnh (d5-phu-thinh-*), whose cleared strip of 41 m would take these houses away again. The corner shops themselves (right from 1321.5, left from 1306.5) belong to Đường Phú Thịnh.
// EMPTY (nothing may be put there): left 1274.9-1278.4 garden with a big tree behind an old wall. Guessed: depths of all houses.
import { wall } from '../survey-kit.mjs';
const post = (s, e, h, col, w = 0.2) => [[s, e, w, w, 0, h, col, 1]];
const lamp = (s, e) => [[s, e, 0.13, 0.13, 0, 0.8, '#b8944a', 1], [s, e, 0.05, 0.05, 0.8, 3.5, '#b8944a', 0], [s - 0.4, e, 0.17, 0.17, 3.18, 3.55, '#f2eee2', 4], [s + 0.4, e, 0.17, 0.17, 3.18, 3.55, '#f2eee2', 4]];
export default {
  name: 'Đường Phú Nhi',
  len: 1338,
  line: [[21.1503667, 105.5053799], [21.1503873, 105.5050918], [21.1504074, 105.5048038], [21.1504219, 105.5045153], [21.150436, 105.5042268], [21.15045, 105.5039383], [21.1504637, 105.5036498], [21.1504786, 105.5033614], [21.1504946, 105.503073], [21.1505106, 105.5027846], [21.1505266, 105.5024962], [21.1505426, 105.5022079], [21.1505572, 105.5019194], [21.1505715, 105.5016309], [21.1505853, 105.5013424], [21.1505993, 105.501054], [21.1506133, 105.5007655], [21.1506271, 105.500477], [21.150641, 105.5001885], [21.150655, 105.4999], [21.150669, 105.4996115], [21.1506833, 105.499323], [21.1506997, 105.4990346], [21.150716, 105.4987463], [21.1507324, 105.498458], [21.1507458, 105.4981694], [21.1507612, 105.497881], [21.1507781, 105.4975927], [21.1507951, 105.4973044], [21.150812, 105.4970161], [21.1508294, 105.4967278], [21.1508458, 105.4964395], [21.1508618, 105.4961511], [21.1508778, 105.4958627], [21.1508938, 105.4955744], [21.1509149, 105.4952867], [21.1509339, 105.4949991], [21.1509613, 105.4947123], [21.1509723, 105.4944236], [21.1509834, 105.494135], [21.1509944, 105.4938464], [21.1510055, 105.4935577], [21.1510164, 105.4932691], [21.1510274, 105.4929804], [21.1510384, 105.4926918], [21.1510302, 105.4925154]],
  drop: [[1274.6, 1306, 1, 11], [1282, 1314, -36, -1], [1314, 1322, -17, -1]],
  zone: [[1274.6, 1306, 4, 18], [1282, 1321, -30, -4]],
  pave: [[1282, 1321, -11, -4]],
  clear: [[1274.8, 1278.4, 3, 16]],
  rows: [
    // RIGHT (north): grey house with balustrades and a sheet-covered terrace, grocer's, tall narrow white house, grey ones, shop between blue boards
    { e: -11, d: 16, list: [
      [1281.8, 1285.9, 2, '#b8b4ac', ['r', '#4a4644'], ['w', '#4a3a34'], 'b', -1, 0, { low: '#a87a5c', rail: ['posts', '#c8c8c4'], bal: ['s', 1.3], pots: 6, h: [4.5, 3.8], flank: ['n', '#c4c0b8'] }],
      [1286, 1290, 3, '#e2e0d8', ['g', '#8a5a50'], 'o', 'b', ['ĐẠI LÝ TẠP HÓA', 1, '#d8303a', '#ffffff', 3.5], 0, { rail: ['posts', '#dcdcd6'], bal: ['s', 1.2], h: [4.6, 3.8], room: 'goods' }],
      [1290.1, 1294, 5, '#e2e0dc', 'f', ['x', '#a8906c'], 'b', -1, 0, { rail: ['bars', '#c8b8b4'], bal: ['s', 1.2], h: [4.6, 3.9], ac: 1, flank: ['n', '#dcdad4'] }],
      [1294.1, 1297.9, 3, '#c8c4b8', 'f', ['v', '#8a4a3c'], ['b', '#7a4030'], -1, 0, { low: '#e4e0d8', rail: ['posts', '#c8c4b8'], bal: ['s', 1.2], h: [4.6, 3.8] }],
      [1298, 1302.1, 3, '#b8bab8', ['g', '#7a4a40'], ['a', '#7a7468'], ['b', '#6a4a3c'], -1, 0, { rail: ['bars', '#a8acac'], bal: ['s', 1.2], pots: 8, h: [4.6, 3.8] }],
      [1302.2, 1306.3, 3, '#c8d0dc', 'f', 'g', ['b', '#3a4a6a'], [['ĐIỆN NƯỚC DÂN DỤNG', 0.7, '#d8403a', '#ffffff', 4.1], ['ĐIỆN NƯỚC DÂN DỤNG', 'v', '#2a6ac0', '#ffffff', 0.4, 0, 0.17], ['ĐIỆN NƯỚC DÂN DỤNG', 'v', '#2a6ac0', '#ffffff', 0.4, 0.83, 1]], 0, { rail: ['flat', '#5a6a8a'], bal: ['s', 1.2], pots: 3, h: [5, 4.1], room: 'goods' }],
      [1306.4, 1310.5, 2, '#dce0e2', ['r', '#5a4a48'], ['a', '#b8b4ac'], 'g', -1, 0, { low: '#c8ccce', rail: ['wall', '#dce0e2'], bal: ['s', 1.1], top: ['posts', '#e4e6e6'], h: [4.8, 3.9], ad: [[4.7, 0.7, '#4a8a68', 0.2, 0.85]] }],
    ] },
    // west end: these run less deep than in reality, behind them stands the row of Đường Phú Thịnh
    { e: -11, d: 7, list: [[1310.6, 1314.4, 2, '#c8dcec', ['r', '#7a4a40'], 'o', ['b', '#6a4a3c'], -1, '#3a6ab0', { low: '#c87a4c', rail: ['wall', '#c88a60'], bal: ['s', 1.1], top: ['posts', '#c8dcec'], h: [4.6, 3.8], room: 'goods' }]] },
    { e: -11.2, d: 3.4, list: [[1314.6, 1318.2, 3, '#ecebe6', 'f', 'o', ['b', '#5a5a5c'], ['XE MÁY', 1.2, '#e0663a', '#ffffff', 3.6], 0, { rail: ['glass'], bal: ['s', 1.1], h: [4.7, 3.9], room: 'garage', flank: ['w', '#e4e4e0'] }]] },
    { e: -10.6, d: 2.2, list: [[1318.3, 1320.8, 1, '#a88a70', ['g', '#a87a58'], ['a', '#8a7a64'], 'n', -1, 0, { hut: 0, h: [3.2, 3] }]] },

    // LEFT (south): ochre house behind a black gate, blue-green house with white louvres, hairdresser's, white house with arches, beauty parlour, glass-fronted white house, low grey one, telephone shop
    { e: 5.4, d: 8.5, list: [
      [1278.6, 1281.4, 3, '#e4c490', ['m', '#5a5450'], ['c', '#3a3638'], ['b', '#4a3a30'], -1, '#4a8a78', { low: '#c8783c', rail: ['bars', '#2a2a2c'], bal: ['s', 1.1], h: [3.8, 3.3], flank: ['n', '#a8a49c'] }],
      [1281.6, 1285.7, 3, '#7ab4c8', 'f', ['a', '#b8a89c'], ['b', '#8a4a34'], -1, '#a8605a', { low: '#6aa8a4', ac: 1, h: [3.8, 3.4], flank: ['n', '#8a9498'], ad: [[4.2, 2.6, '#dce4e8', 0.08, 0.4], [7.7, 2.6, '#dce4e8', 0.08, 0.4]] }],
      [1285.9, 1289.7, 1, '#e4dcc4', ['c', '#a8a49a'], 'g', 'n', [['CẮT TÓC NAM NỮ', 1.2, '#e8e2cc', '#4a4a7a', 3], ['CẮT TÓC NAM NỮ', 'v', '#e8b8c0', '#4a4a7a', 0.4, 0, 0.09], ['CẮT TÓC NAM NỮ', 'v', '#e8b8c0', '#4a4a7a', 0.4, 0.91, 1]], 0, { hut: 0, h: [4.2, 3], room: 'salon' }],
      [1289.8, 1292.2, 3, '#ecece8', 'f', ['c', '#3a3638'], ['c', '#f0f0ec'], -1, 0, { rail: ['bars', '#5a5a5c'], bal: ['s', 0.9], pots: 7, h: [4, 3.6], flank: ['w', '#e4e4e0'] }],
      [1292.3, 1295.4, 4, '#e4d4c8', ['r', '#8a4a40'], 'g', 'b', [['THẨM MỸ · SPA', 0.6, '#e4dcc8', '#4a3a30', 3.1], ['THẨM MỸ · SPA', 2.4, '#c8d0c0', '#8a9a58', 3.9]], 0, { rail: ['flat', '#c8d0d8'], bal: ['s', 1, 0, 1], h: [3.8, 3.2], room: 'salon' }],
      [1295.5, 1299.3, 2, '#e8ebee', ['r', '#7a7c80'], ['a', '#c8bca8'], 'g', -1, '#8a8c8c', { ac: 1, h: [4.3, 3.4], flank: ['w', '#e8ebee'] }],
    ] },
    { e: 5.4, d: 1.8, list: [[1299.5, 1301.1, 1, '#a8a49c', ['c', '#7a7c7a'], 'n', 'n', -1, 0, { hut: 0, ac: 1, h: [4, 3], ad: [[1.5, 1.5, '#3a3c44', 0.45, 0.85]] }]] },
    { e: 5, d: 1.2, list: [[1301.2, 1306.2, 1, '#d8c8a8', ['c', '#8a8478'], 'o', 'n', [['ĐIỆN THOẠI · PHỤ KIỆN', 1.4, '#e0d4b8', '#b8842a', 3], ['SỬA ĐIỆN THOẠI', 1.3, '#2a2c34', '#e84a3a', 1.7, 0.86, 1]], 0, { hut: 0, h: [4.5, 3], room: 'gadgets', ad: [[0.3, 2.5, '#a8a090', 0, 0.16]] }]] },
  ],
  known: [],
  boxes: [
    ...wall(1274.9, 1278.4, 5.4, 1.6, '#a89c78', '#6a6450'), [1297.4, 4.9, 1.7, 0.5, 0, 0.45, '#8a8074', 1], [1293.8, 4.9, 1.5, 0.5, 0, 0.35, '#8a8a88', 1], [1303.2, 4.6, 1.2, 0.3, 0, 0.95, '#e8b83a', 1],
    [1283.9, -10.4, 1.4, 0.4, 0, 0.3, '#8a5a50', 1], [1304.3, -10.4, 1.5, 0.4, 0, 0.3, '#8a4a40', 1], [1319.3, -9.4, 1.1, 0.8, 0, 0.9, '#d8602e', 1],
    ...post(1282, -6.6, 2.2, '#d8d4cc', 0.05), [1282, -6.6, 0.35, 0.03, 2, 2.6, '#d83a34', 0], ...lamp(1314, -6),
  ],
  poles: [[[[1282, -6.6], [1302.3, -6.3]], { h: 6 }]],
  trees: { size: 1, rows: [], gaps: [] },
  plants: [[1286.3, -6.8, 'sau', 0.95], [1298.1, -6.4, 'xoai', 1.05], [1313, -6.6, 'vai', 0.55], [1276.6, 8, 'nhan', 1.15], [1286, 4.6, 'buicat', 0.4], [1308.4, 4.6, 'phuong', 0.95]],
  palms: [],
};
