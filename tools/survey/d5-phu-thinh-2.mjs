// Đường Phú Thịnh, metres 258 to 526 (from the zebra crossing where the planted strip begins to the lanes Ngõ Phú Mai and Ngõ 136), both sides (Street View, Google car, January and May 2026).
// Only what was seen is written down; no picture is copied. s = metres from the junction with Đường La Thành, e = metres to the side, + = left (south-west), - = right (north-east).
// "đoán" = guessed: s 333 to 476 on BOTH sides. Google has no picture there of any year; places and sizes of the roofs come from the satellite picture, storeys, colours and shops are guessed like the neighbours (last figure 1),
// after what is seen from s 309 and s 510 looking along the street (rows of big "sấu" before low shops).
// EMPTY in reality: left s 257.5-269 (plot with a bare tree, lane into a yard), 355-362, 432-471 (big trees); right s 301-305 (drive), 351-359.5 (yard with trees), 441-489 (trees, bare drive at 467-475), 505-519 (corner garden).
import { fence, cabinet } from '../survey-kit.mjs';
const post = (s, e, h, c = '#a9a69c', w = 0.13) => [s, e, w, w, 0, h, c, 1], bikes = (a, b, e) => (b - a > 2 ? [a + 0.4, b - 0.4] : [(a + b) / 2]).map((s, i) => [s, e, 0.18, 0.8, 0.25, 0.95, ['#2a2c30', '#8a2a2a'][i], 1]);
const pots = (a, b, e, step = 2) => Array.from({ length: Math.floor((b - a) / step) + 1 }, (_, i) => [a + i * step, e, 0.2, 0.2, 0, 0.45, ['#e6e4dc', '#8f5f4a', '#d8d4c8'][i % 3], 0]), signpost = (s, e, c) => [post(s, e, 2.5, '#d8d4cc', 0.04), [s, e, 0.32, 0.03, 2, 2.6, c, 0]];
const gate = (a, b, e, { post: p = '#e6d6a8', leaf = '#2a2c30', h = 2.7, w = 0.3 } = {}) => [...fence('gate', a + w, b - w, e, { h: Math.min(2.2, h - 0.3), col: leaf }), ...[a, b].map(s => [s, e, w, w, 0, h, p, 1])], rails = (a, b, e, { post: p = '#e6d6a8', h = 2 } = {}) => fence('rail', a, b, e, { h, col: p });
const V = {
  name: 'Đường Phú Thịnh', len: 530, reach: 40,
  line: [[21.1462096, 105.4976565], [21.1463607, 105.4974167], [21.1465352, 105.4971967], [21.1467318, 105.4969987], [21.1469294, 105.4968011], [21.1471279, 105.4966046], [21.1473291, 105.4964112], [21.1475316, 105.4962194], [21.1477342, 105.4960261], [21.1479308, 105.4958283], [21.1481231, 105.4956247], [21.1483153, 105.4954212], [21.1485075, 105.4952177], [21.1486998, 105.4950143], [21.1488871, 105.4948056], [21.1490743, 105.4945968], [21.1492614, 105.4943879], [21.1494486, 105.4941791], [21.1496381, 105.4939728], [21.1498295, 105.4937683], [21.1500209, 105.4935639], [21.1502123, 105.4933595], [21.1504038, 105.4931551], [21.1505952, 105.4929507], [21.1507866, 105.4927463], [21.150978, 105.4925419], [21.1511684, 105.4923365], [21.1513585, 105.4921308], [21.1515457, 105.491922], [21.1517293, 105.4917095], [21.1519052, 105.4914903], [21.1520753, 105.4912655], [21.1522455, 105.4910408], [21.1524173, 105.4908183], [21.1525756, 105.4905839], [21.152734, 105.4903496], [21.1528924, 105.4901152], [21.1530497, 105.4898801], [21.1532066, 105.4896446], [21.1533639, 105.4894094]],
  drop: [[258, 334, 5, 56], [334, 440, 5, 28], [440, 527, 5, 24], [258, 527, -41, -6], [486, 516, -62, -36]],
  zone: [[258, 526, 6, 30], [258, 526, -40, -10]],
  clear: [[304, 324, 14, 34], [484, 507, 13, 40]],
  pave: [],
  rows: [
    // ---------------- left (south-west)
    { e: 14.6, d: 9, list: [
      [269.3, 273.7, 1, '#cfc8b6', 'f', ['x', '#9a9c9c'], 'n', -1, 0],
      [273.9, 278.5, 1, '#d6ccb4', 'f', ['a', '#3a3c3e'], 'n', -1, 0],
      [278.7, 282, 1, '#4f9a94', 'f', ['g', '#4f9a94'], 'n', ['CÔNG TY', 1, '#2a5ab0', '#e8eef4', 2.8], 0, { low: '#a8603c' }],
      // narrow blue-grey house with a gable, dark gate, plants; cream-yellow house with baluster balconies and a dark green roof over its terrace (boxes)
      [282.2, 286.7, 3, '#a3afbb', ['g', '#8a5a4a'], ['a', '#2f3236'], 'b', -1, 0, { pots: 5, rail: 'posts' }],
      [286.9, 292.3, 3, '#e2d29a', 'f', ['a', '#34383a'], 'b', -1, 0, { rail: 'posts', top: 'posts' }],
    ] },
    { e: 18.8, d: 8, list: [[270, 278.4, 2, '#b4b4ae', 'f', 'n', 'b', -1, 0, { top: 'bars' }]] },
    { e: 15.4, d: 9, list: [[298.8, 304, 1, '#e6e4dc', 'f', ['x', '#9a9c9c'], 'n', -1, 0, { ad: [[2.8, 0.9, '#f0eee8', 0, 1]] }]] },
    // cream office of two storeys with a gable, at the back of its yard
    { e: 33, d: 9, list: [[305.4, 323, 2, '#e2d3a8', ['g', '#8a4a3c'], 'd', 'w', -1, 0]] },
    // house of three storeys with a grey plaster flank towards the yard, red sheet porch, hairdresser with plants
    { e: 14.6, d: 9.4, list: [
      [326, 333.2, 3, '#cfcab8', ['g', '#8a5a4a'], 'o', 'w', ['CẮT TÓC NAM NỮ', 0.9, '#2a2c30', '#e8e0c8', 2.7], ['p', '#8a3a34', 2.4], { flank: ['n', '#a39e92'], room: 'salon', pots: 4 }],
      // from here on guessed from the roofs in the satellite picture
      [333.8, 339, 2, '#c9c4b4', ['m', '#8a8c88'], ['x', '#8f9296'], 'w', -1, ['p', '#6a6e6c', 1.6], 1],
      [339.2, 344, 2, '#b9c4c0', ['m', '#3f7f78'], ['a', '#5f6460'], 'b', -1, 0, 1],
      [344.2, 349.2, 1, '#d2c8ae', ['c', '#a8483a'], 'o', 'n', ['QUÁN ĂN', 1, '#b8382e', '#f0e0c8', 2.7], ['p', '#7a6a5e', 1.6], 1],
      [349.4, 354.8, 1, '#d8ceb4', ['g', '#a8483a'], ['a', '#7a6654'], 'n', ['ĐỒ GỖ · NỘI THẤT', 1, '#8a5a3c', '#f0e4c8', 2.8], 0, 1],
      [362.4, 366.6, 2, '#dccfa8', ['g', '#a8483a'], ['a', '#6a6f6a'], 'b', -1, 0, 1],
      [366.8, 371, 2, '#d8d4c4', ['g', '#a8483a'], ['x', '#8f8f88'], 'w', -1, '#7f8a80', 1],
      [372.8, 377.6, 2, '#d8c8a0', ['g', '#a89070'], ['a', '#5f5a54'], 'b', -1, ['p', '#6f7470', 1.6], 1],
    ] },
    { e: 14, d: 9, list: [
      [387.6, 396.4, 1, '#cfc4ae', ['a', '#a8483a'], 'o', 'n', ['ĐẠI LÝ TẠP HÓA', 1, '#2a5ab0', '#f4f0e0', 2.7], ['p', '#8a5a4a', 1.8], 1],
      [406.8, 414.8, 1, '#d2c6aa', ['c', '#a8483a'], ['a', '#7a6654'], 'n', -1, 0, 1],
      [415, 423, 1, '#c9c2b0', ['c', '#a8483a'], ['x', '#8f8f88'], 'n', -1, ['p', '#7f8a80', 1.6], 1],
      [423.2, 431, 1, '#d6cbb0', ['c', '#9a5a48'], ['a', '#6a5a4c'], 'n', -1, 0, 1],
    ] },
    { e: 18, d: 10, list: [[397, 405.2, 2, '#d8b890', ['g', '#b8805a'], ['a', '#6a6a66'], 'b', -1, 0, 1]] },
    // low open shelter with tables under fibro sheets just before the wall of the school
    { e: 13, d: 5, list: [[477, 483, 1, '#7a7266', ['b', '#7f817c'], 'o', 'n', -1, 0, { room: 'eatery', h: [2.5, 3] }]] },
    // corner of Ngõ Phú Mai: old house of three storeys, dark red middle storey, the top set back
    { e: 11.8, d: 4.2, list: [
      [516.6, 523, 2, '#8a3a38', 'f', ['a', '#5a5f58'], 'b', -1, ['s', '#4f8a6a', 2], { flank: ['n', '#8f8f8a'], rail: 'bars', low: '#b4aea0' }],
      [523.2, 527, 1, '#cfc4a8', ['a', '#8a5a44'], 'o', 'n', ['QUÁN ĂN', 1, '#e8c83a', '#c8282c', 2.7], 0, { room: 'eatery' }],
    ] },
    { e: 13, d: 3, list: [[517, 522.8, 1, '#8fa0b0', ['h', '#8a4a38'], 'n', 'n', -1, 0, { h: [9.6, 3] }]] },

    // ---------------- right (north-east)
    { e: -17.2, d: 11, list: [
      [258.2, 263.2, 1, '#d9c070', 'f', ['g', '#2f8a84'], 'n', -1, 0],
      [263.5, 268.8, 1, '#cfc8b0', ['c', '#8a8f88'], 'o', 'n', ['SỬA XE MÁY', 1.2, '#e8c83a', '#2450a8', 2.8], 0, { room: 'garage' }],
      [269, 273.8, 1, '#d8ccc0', ['c', '#8f8a80'], 'o', 'n', ['THỜI TRANG', 1.1, '#e0a8b8', '#ffffff', 2.8], 0, { room: 'clothes' }],
      [274, 280, 1, '#ddd3b4', 'f', ['d', '#8f9296'], 'n', -1, 0, { top: ['bars', '#4f7a5f'] }],
      [280.2, 283.6, 1, '#9a948a', ['b', '#8a8c86'], 'o', 'n', -1, 0, { room: 'garage' }],
      // three storeys: grey flank, brown loggias under a rounded hood
      [285, 289, 3, '#c9b99a', ['h', '#7a4a3a'], ['a', '#2f3236'], 'b', -1, 0, { rail: ['posts', '#8a5a3c'], flank: ['n', '#8f8f8a'] }],
      [289.2, 292.7, 1, '#e0b060', 'f', 'o', 'n', ['THỜI TRANG MAI', 0.7, '#d8863a', '#fff4e0', 2.7], 0, { room: 'clothes' }],
      [292.9, 295, 1, '#e0b060', 'f', ['a', '#3f7a58'], 'n', -1, 0],
      [295.2, 300.6, 1, '#d8d8d0', 'f', 'o', 'n', -1, ['p', '#e4e4de', 2], { room: 'goods' }],
      [305.2, 309.7, 1, '#c4a890', ['m', '#a8403a'], 'o', 'n', ['ĐẠI LÝ TẠP HÓA', 1, '#ece8e0', '#2450a8', 2.9], ['p', '#a8483a', 1.4], { room: 'goods' }],
      [309.9, 313.9, 1, '#c9c2b0', 'f', ['a', '#7a7c7a'], 'n', -1, 0],
      [314.1, 318.3, 3, '#e0d5b4', ['g', '#c9b88a'], ['a', '#5f6460'], 'b', -1, ['p', '#3f7a5f', 1.4], { rail: 'posts' }],
      [318.5, 320.3, 1, '#b9b0a0', 'f', ['d', '#6a5a4c'], 'n', -1, 0],
      [320.6, 324.9, 1, '#d0cabc', 'f', 'o', 'n', ['PHOTOCOPY · IN ẤN', 0.9, '#24343a', '#e8f0f4', 2.6], 0, { room: 'desk' }],
      [325.1, 328, 1, '#ddd4bd', 'f', ['x', '#d8d0b8'], 'n', -1, 0],
      [328.2, 331.4, 1, '#a8a294', 'f', ['a', '#2f3032'], 'n', -1, 0],
      // guessed from the roofs in the satellite picture, behind a row of big "sấu"
      [331.8, 335.4, 2, '#d8ccac', ['g', '#a8483a'], ['a', '#5f5a54'], 'b', -1, 0, 1],
      [335.6, 341, 2, '#cfc6b0', ['g', '#a8483a'], 'o', 'b', ['TẠP HÓA THANH HÀ', 0.9, '#c8302c', '#f4e8c0', 2.7], 0, 1],
      [341.2, 346.8, 2, '#dcd2b8', ['g', '#a8483a'], ['a', '#6a6f6a'], 'b', -1, 0, 1],
      [347, 350.8, 1, '#b4aea0', ['c', '#8a8f8c'], ['x', '#7f8a86'], 'n', -1, 0, 1],
      [360, 364, 2, '#d6ceb8', ['g', '#a8483a'], ['a', '#5f5a54'], 'w', -1, 0, 1],
      [364.2, 368.2, 2, '#cfc29c', ['g', '#a8483a'], ['x', '#a8a294'], 'b', -1, 0, 1],
      [368.4, 371.8, 2, '#d8d2c0', ['g', '#a8483a'], ['a', '#6a5a4c'], 'b', -1, 0, 1],
      [372, 379.2, 1, '#b9bcb6', ['m', '#3f7f78'], ['x', '#8f9698'], 'n', -1, 0, 1, { h: [4.8, 3] }],
      [379.6, 388.2, 1, '#d6cab0', ['g', '#a8483a'], 'g', 'n', ['ĐỒ CHO THÚ CƯNG', 1, '#d8883a', '#ffffff', 2.8], 0, 1],
      [388.6, 395.6, 2, '#c4bcaa', 'f', ['a', '#5a5f58'], 'b', -1, 0, 1],
      [396.4, 404, 2, '#e0cf9a', ['h', '#a8483a'], 'd', 'w', -1, 0, 1],
      [404.2, 412.6, 2, '#e0cf9a', ['h', '#a8483a'], 'n', 'w', -1, 0, 1],
      [413.4, 420.4, 1, '#c4b49a', ['b', '#8a7a68'], 'o', 'n', ['ĐỒ GỖ · NỘI THẤT', 1.1, '#8a4a2c', '#f0dca0', 2.8], 0, 1],
      [420.6, 427.8, 1, '#b9b0a0', ['c', '#7a7268'], ['a', '#6a6a66'], 'n', -1, 0, 1],
      [428.2, 434, 2, '#d8cdb0', ['h', '#a8483a'], 'o', 'b', ['CHĂN GA GỐI ĐỆM', 1, '#2a5ab0', '#f4f0e0', 2.8], 0, 1],
      [434.2, 440, 1, '#c9c0ac', ['c', '#a8483a'], ['x', '#8f8f88'], 'n', ['SƠN NƯỚC', 1, '#e8b83a', '#2450a8', 2.7], 0, 1],
    ] },
    // second row: seen over the low shops
    { e: -20, d: 9, list: [[309.9, 313.9, 2, '#c4bca8', ['g', '#8a8f88'], 'n', 'w', -1, 0, { flank: ['w', '#c4bca8'] }]] },
    { e: -22, d: 10, list: [
      [279.6, 283.8, 2, '#8a5a44', ['h', '#6a3a30'], 'n', 'b', -1, 0],
      [295.4, 300.4, 3, '#dfe4e2', ['h', '#3f8a84'], 'n', 'b', -1, 0, { rail: 'posts' }],
      [320.8, 326.8, 4, '#e4dccb', ['m', '#4a7a5c'], 'n', 'b', -1, 0, { flank: ['n', '#dcd6c8'], rail: 'bars' }],
    ] },
    // office compound: beige building of three storeys far back; gate house of one storey under brown tiles, red board, brick steps
    { e: -40, d: 11, list: [[486, 508, 3, '#dccba0', ['h', '#9a4a38'], 'd', 'w', -1, 0]] },
    { e: -17.4, d: 6, list: [[496.6, 502.6, 1, '#e8dfc8', ['h', '#8a4a38'], ['x', '#b8a890'], 'n', ['CÔNG TY', 0.7, '#c8402f', '#f0d04a', 2.8], 0, { low: '#a8603c' }]] },
    { e: -26, d: 14, list: [[472.6, 484, 1, '#a8483f', ['m', '#a84a40'], 'n', 'n', -1, 0, { h: [5, 3] }]] },
  ],
  known: [],
  boxes: [
    // left: roof over the terrace of the cream-yellow house; dark green gates of a yard; wall and gate of the office yard
    [289.6, 19.2, 2.9, 4.8, 12.2, 12.4, '#2f5a48', 0], ...[287.2, 292].map(s => [s, 14.9, 0.07, 0.07, 9.9, 12.2, '#3a4a42', 0]),
    ...gate(292.7, 298.5, 14.6, { post: '#d8cfb8', leaf: '#2f5a44', open: false }), ...rails(304.3, 309.8, 14.6, { post: '#eceae2', plinth: '#a8573f', bar: '#2f3a34', step: 2.75 }), ...gate(310, 314.2, 14.6, { post: '#eceae2', leaf: '#3a4a42', open: false }), [312.1, 14.5, 1.7, 0.05, 2.3, 2.9, '#2f7a4a', 0], ...rails(314.4, 325.4, 14.6, { post: '#eceae2', plinth: '#a8573f', bar: '#2f3a34', step: 2.75 }),
    ...bikes(328, 331.2, 12.6), ...cabinet(277.4, 13, '#a8b0b0'),
    // white advertising box in the planted strip
    [318, -2.9, 0.7, 0.25, 0.4, 2.9, '#d8d6cc', 1], [318, -2.9, 0.75, 0.3, 0, 0.4, '#8a8578', 1],
    // left: school: cream wall with red banners, two brown piers, folding gate, red arch
    ...[[483.6, 491.4], [497, 507.4]].flatMap(([a, b]) => [[(a + b) / 2, 12.6, (b - a) / 2, 0.12, 0, 1.9, '#ddd2b4', 1], [(a + b) / 2, 12.6, (b - a) / 2, 0.2, 1.9, 2, '#b8a888', 0]]),
    [487.4, 12.46, 3.4, 0.02, 1.15, 1.85, '#c8302c', 0], [502.2, 12.46, 4.2, 0.02, 0.5, 1.6, '#4a8ab0', 0], ...[491.7, 496.6].map(s => [s, 12.6, 0.38, 0.38, 0, 3.3, '#7a3a2c', 1]), [494.2, 12.6, 2.1, 0.14, 0.05, 1.45, '#a8a8a4', 1], [494.2, 12.5, 3.2, 0.06, 4, 4.9, '#c8302c', 0], ...[491.4, 497].map(s => [s, 12.6, 0.06, 0.06, 0, 4.9, '#8a8f92', 0]),
    ...[488, 491, 494, 497].map((s, i) => [s, 12.6, 0.3, 0.01, 5.2, 5.9, i % 2 ? '#e8c83a' : '#d8302c', 0]),
    ...signpost(486.4, 7, '#2a5ab0'),
    // right: drive into a yard, pole; iron fence of the compound, low grey block wall round the corner garden with its boards
    ...rails(484.4, 496.2, -16.6, { post: '#d8cba8', plinth: '#c9b98f', bar: '#3a3a3c', step: 3 }), ...fence('blocks', 503, 519, -16.8, { h: 1, col: '#9a968c' }), [507.6, -16.5, 1.7, 0.05, 1.1, 2.5, '#e8862a', 0], [513, -16.5, 2, 0.05, 1.1, 2.6, '#dfe8d8', 0], [513, -16.44, 1.7, 0.01, 1.8, 2.3, '#3f8a4a', 0], ...cabinet(504.6, -13.6, '#d8d8d2'),
    ...bikes(264.4, 267.6, -16), [271.4, -16.2, 1.6, 0.4, 0, 1.3, '#c89ab0', 1], ...bikes(321.6, 324, -15.8),
  ],
  fence: [],
  poles: [
    [[[301.4, 11.6], [332, 11.4], [364, 11.4], [398, 11.2], [432, 10.8], [464, 10.6], [500.6, 10.6]], { h: 8.4, k: 1 }],
    [[[294.6, -15.6], [320, -15.4], [352, -15.4], [386, -15.2], [420, -15], [452, -15], [485.6, -15.2], [519.6, -15.4]], { h: 8.4, k: 1 }],
  ],
  trees: { size: 1.3, rows: [], gaps: [] },
  plants: [
    [260.6, 13, 'keo', 1.1], [262.4, 15.6, 'bui', 1.3], [265.6, 17.4, 'bui', 1.2], [283.2, 11.4, 'xoai', 1.45], [291.8, 11.6, 'keo', 1.05], [294.4, 11.4, 'sau', 1.75], [308, 11, 'phuong', 1.35], [320.8, 11, 'sau', 1.55],
    // left, guessed from the satellite picture: crowns before the shops, wood at s 433-470
    ...[[334.4, 'sau', 1.6], [343.2, 'sau', 1.7], [352, 'sau', 1.4], [359, 'sau', 1.6], [370, 'xoai', 1.4], [377.4, 'sau', 1.6], [408, 'muong', 1.3], [418.6, 'sau', 1.4], [429.6, 'sau', 1.5], [436.4, 'xacu', 1.6], [443.6, 'muong', 1.6], [451, 'xacu', 1.5], [458.6, 'xacu', 1.7], [466.4, 'muong', 1.6], [473.4, 'sau', 1.5]].map(([s, k, z]) => [s, 10.8, k, z]),
    [440, 17, 'nhan', 1.5], [448, 18, 'xoai', 1.6], [456, 17, 'nhan', 1.5], [464, 18, 'xoai', 1.5], [357.4, 17, 'xoai', 1.4],
    [488, 10, 'phuong', 1.5], [505.6, 9.6, 'phuong', 1.5],
    // right
    [276, -14.6, 'sau', 1.2], [298, -14.8, 'sau', 1.35], [307, -14.6, 'sau', 1.4], [322.4, -14.4, 'sau', 1.85], [326.4, -14.6, 'sau', 1.3], ...[333, 340.4, 347.6, 355, 362, 369, 376.6, 383, 391, 398.6, 407].map((s, i) => [s, -14.4, 'sau', 1.7 + (i * 3 % 4) * 0.08]), [414.6, -14.6, 'sau', 1.3], [441.6, -15, 'sau', 1.7], [447.6, -16, 'xoai', 1.6], [454, -15.6, 'sau', 1.7], [461, -16.4, 'nhan', 1.5], [477, -17, 'xoai', 1.4],
    [353.6, -21, 'xoai', 1.5], [357.4, -24, 'nhan', 1.4], [446, -22, 'nhan', 1.5], [456, -23, 'xoai', 1.5], [463, -22, 'bui', 1.8],
    [487.4, -18.6, 'sau', 1.75], [491.6, -19.4, 'sau', 1.8], [494.6, -18.4, 'bui', 1.4], [506, -19, 'nhan', 1.4], [509.6, -20.4, 'xoai', 1.5], [514, -20, 'nhan', 1.4], [517, -22.4, 'bui', 1.7], [511.4, -15, 'bui', 0.9],
  ],
  // clumps of three palms and big clipped bushes in the planted strip
  palms: [262, 276, 290, 304, 325, 340, 356, 372, 399, 414, 430, 446, 462, 478, 494, 512, 527].map(s => [s, -2.9]),
};
for (const r of V.rows) for (const [i, h] of r.list.entries()) { const k = [].concat(h[4])[0], g = [].concat(h[5])[0]; if (k !== 'k' && g !== 's' && !(h[10] && h[10].flank)) { while (h.length < 10) h.push(0); h[10] = { flank: h[2] > 1 && i % 3 ? 'w' : 'n', ...h[10] }; } }      // painted flanks: no bare brick was seen here
export default V;
