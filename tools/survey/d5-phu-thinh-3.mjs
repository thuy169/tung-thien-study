// Đường Phú Thịnh, metres 526 to 745 (from the lanes Ngõ Phú Mai and Ngõ 136 to Đường Phú Nhi), both sides, a stop every 10 to 13 m (Street View, Google car, January and May 2026).
// Only what was seen is written down; no picture is copied. s = metres from the junction with Đường La Thành, e = metres to the side, + = left (south-west), - = right (north-east).
// Fronts and corners come from bearings out of two camera places each. A last 1 = hidden by trees or awnings, look guessed: left s 614.8-620, 643.3-647; right s 612.5-640 (what stands behind the yellow wall).
// EMPTY in reality: left s 568-572 (tree and low wall), 647-651.5 (yard with bricks), 722-727 (lane); right s 587-590 and 688-690 (lanes), 612.5-640 (compound behind a wall), 736-746 (mouth of Đường Phú Nhi).
import { fence, cabinet } from '../survey-kit.mjs';
const post = (s, e, h, c = '#a9a69c', w = 0.13) => [s, e, w, w, 0, h, c, 1], bikes = (a, b, e) => (b - a > 2 ? [a + 0.4, b - 0.4] : [(a + b) / 2]).map((s, i) => [s, e, 0.18, 0.8, 0.25, 0.95, ['#2a2c30', '#8a2a2a'][i], 1]);
const pots = (a, b, e, step = 2) => Array.from({ length: Math.floor((b - a) / step) + 1 }, (_, i) => [a + i * step, e, 0.2, 0.2, 0, 0.45, ['#e6e4dc', '#8f5f4a', '#d8d4c8'][i % 3], 0]), signpost = (s, e, c) => [post(s, e, 2.5, '#d8d4cc', 0.04), [s, e, 0.32, 0.03, 2, 2.6, c, 0]];
const gate = (a, b, e, { post: p = '#e6d6a8', leaf = '#2a2c30', h = 2.7, w = 0.3 } = {}) => [...fence('gate', a + w, b - w, e, { h: Math.min(2.2, h - 0.3), col: leaf }), ...[a, b].map(s => [s, e, w, w, 0, h, p, 1])], rails = (a, b, e, { post: p = '#e6d6a8', h = 2 } = {}) => fence('rail', a, b, e, { h, col: p });
const V = {
  name: 'Đường Phú Thịnh', len: 760, reach: 40,
  line: [[21.1462096, 105.4976565], [21.1463607, 105.4974167], [21.1465352, 105.4971967], [21.1467318, 105.4969987], [21.1469294, 105.4968011], [21.1471279, 105.4966046], [21.1473291, 105.4964112], [21.1475316, 105.4962194], [21.1477342, 105.4960261], [21.1479308, 105.4958283], [21.1481231, 105.4956247], [21.1483153, 105.4954212], [21.1485075, 105.4952177], [21.1486998, 105.4950143], [21.1488871, 105.4948056], [21.1490743, 105.4945968], [21.1492614, 105.4943879], [21.1494486, 105.4941791], [21.1496381, 105.4939728], [21.1498295, 105.4937683], [21.1500209, 105.4935639], [21.1502123, 105.4933595], [21.1504038, 105.4931551], [21.1505952, 105.4929507], [21.1507866, 105.4927463], [21.150978, 105.4925419], [21.1511684, 105.4923365], [21.1513585, 105.4921308], [21.1515457, 105.491922], [21.1517293, 105.4917095], [21.1519052, 105.4914903], [21.1520753, 105.4912655], [21.1522455, 105.4910408], [21.1524173, 105.4908183], [21.1525756, 105.4905839], [21.152734, 105.4903496], [21.1528924, 105.4901152], [21.1530497, 105.4898801], [21.1532066, 105.4896446], [21.1533639, 105.4894094]],
  drop: [[570, 600, 5, 36], [526, 750, 5, 27], [526, 736, -41, -6]],
  zone: [[526, 750, 6, 28], [526, 736, -40, -10]],
  clear: [[624, 639, -40, -20]],
  pave: [],
  rows: [
    // ---------------- left (south-west)
    { e: 12, d: 8, list: [
      [527.6, 531.4, 2, '#d9d2ba', 'f', ['a', '#7a7c7a'], 'b', [['ĐIỆN THOẠI · PHỤ KIỆN', 1.1, '#2458b8', '#ffffff', 2.8], ['ĐIỆN THOẠI · PHỤ KIỆN', 1.2, '#c8302c', '#ffffff', 2]], 0, { top: ['posts', '#cfc6ae'], room: 'gadgets' }],
      // two storeys, terraces under a dark red sheet roof
      [531.5, 535.4, 2, '#e0c878', ['r', '#8a2f34'], ['x', '#d8ccb0'], 'b', -1, 0, { top: ['bars', '#7a3a34'] }],
      [535.5, 539.5, 2, '#e0c878', ['r', '#8a2f34'], ['x', '#a8bccc'], 'b', -1, 0, { top: ['bars', '#7a3a34'] }],
      [539.7, 544.3, 2, '#e2cc80', ['r', '#8a2f34'], ['x', '#5f8a74'], 'w', -1, 0, { top: 'bars', pots: 3 }],
      [544.5, 548.7, 2, '#dfc878', ['r', '#4a6a68'], ['a', '#4a7f68'], 'b', -1, 0, { rail: ['wall', '#e2cc80'], top: ['wall', '#e2cc80'] }],
      // four storeys with red bands and planted balconies
      [549, 557.4, 4, '#e6dcc4', 'f', ['g', '#3a3c40'], 'b', -1, 0, { rail: ['wall', '#cfd8dc'], pots: 6, vine: 1, ad: [3.1, 6.5, 9.8, 12.9].map(y => [y, 0.34, '#c8483a', 0, 1]) }],
      [557.8, 565.3, 3, '#e6e6e0', 'f', ['a', '#9a9c9c'], 'b', -1, 0, { rail: 'bars' }],
      [565.6, 568, 1, '#a8a498', ['b', '#8a8c86'], ['a', '#8f9296'], 'n', -1, 0],
      // narrow ochre gable with balusters
      [572, 576.2, 3, '#cf9f58', ['g', '#b8864a'], ['w', '#6a4a34'], 'b', -1, 0, { rail: 'posts' }],
      [576.4, 580.9, 2, '#d3cdba', 'f', ['g', '#d8d4c8'], 'b', -1, 0, { low: '#c9c4b2' }],
      [581.1, 589.4, 3, '#b9b4a8', 'f', ['x', '#8f9296'], 'w', -1, 0, { low: '#b06a50', top: ['posts', '#c9c0ac'] }],
      [589.6, 593.6, 1, '#b4ac9a', 'f', ['a', '#33353a'], 'n', -1, 0],
      // narrow house with a pink gable tower, dark red slab over the door
      [594, 598.2, 3, '#e4dcca', ['g', '#c88a84'], ['a', '#3a3c40'], 'b', -1, ['s', '#a8403a', 1.3], { rail: 'posts' }],
      [598.4, 603.4, 3, '#a9bccc', 'f', ['a', '#c8a83a'], 'b', ['CƠ KHÍ · HÀN XÌ', 1.2, '#c8302c', '#f4e8c0', 2.9], 0, { ad: [[7.2, 2.2, '#b9ae86', 0.02, 0.98]] }],
      [603.9, 607, 1, '#8a8478', ['m', '#4f8068'], 'o', 'n', -1, ['p', '#4f8068', 1.8], { room: 'goods' }],
      [607.2, 611, 1, '#d8b860', 'f', ['a', '#5f5a50'], 'n', -1, 0, { ad: [[2.9, 0.8, '#2f5a44', 0, 1]] }],
      [611.2, 614.6, 1, '#b4bcc0', 'f', ['x', '#7f8f9c'], 'n', -1, 0],
      [614.8, 620, 2, '#cfc6ae', 'f', ['a', '#33353a'], 'b', [['LỚP HỌC THÊM', 2.4, '#2a5ab0', '#ffffff', 0.4, 0.88, 1]], 0, 1],
      // clinic: tall brown fascia with gold letters over dark grids
      [620.2, 628, 1, '#6a4634', 'f', ['a', '#33302e'], 'n', ['PHÒNG KHÁM', 1.6, '#6a4634', '#e8c23a', 3], 0, { h: [4.9, 3] }],
      [629.2, 633.6, 1, '#b9b2a2', 'f', ['a', '#33353a'], 'n', -1, 0],
      [633.8, 638.3, 1, '#9fb0a0', 'f', ['a', '#5a5f5c'], 'n', -1, 0],
      [638.5, 643.2, 2, '#e2d6b2', ['g', '#d8c89a'], ['a', '#8f9296'], 'b', -1, 0, { rail: 'posts' }],
      [643.4, 647, 1, '#a8a090', 'f', ['a', '#3a3c3e'], 'n', -1, 0, 1],
      // low open workshop under fibro sheets, white-grey folding doors, grid under a porch of brown tiles
      [651.9, 655.7, 1, '#7f776a', ['b', '#80827c'], 'o', 'n', -1, 0, { room: 'garage' }],
      [656, 660.2, 1, '#cfcfc8', 'f', ['a', '#c4c8c8'], 'n', -1, 0],
      [660.4, 663.6, 1, '#b8ab90', ['a', '#8a5a44'], ['a', '#5f6460'], 'n', -1, 0],
      // wide cream-yellow house with many windows and eaves of tiles, two doors
      [663.8, 672.5, 2, '#e4d08c', 'f', ['a', '#8a7a5c'], 'w', -1, 0, { h: [3.6, 3.2] }],
      [672.8, 682, 1, '#8f8a7e', 'f', 'o', 'n', ['HÀNG TIÊU DÙNG', 0.8, '#3a3c40', '#d8d4c8', 2.7], ['s', '#b0584a', 1.8], { room: 'goods' }],
      [682.2, 685.8, 1, '#d8ccac', 'f', ['x', '#ddd2ae'], 'n', -1, 0, { vine: 1 }],
      [686, 691, 1, '#c4c4bc', 'f', 'o', 'n', -1, ['s', '#4a78b8', 2], { room: 'goods' }],
      [691.2, 696, 1, '#a8563f', 'f', ['a', '#5a5f5c'], 'n', -1, 0],
      [697, 701.5, 1, '#c9a860', ['r', '#5a4a44'], ['w', '#4a3a30'], 'n', -1, 0, { top: ['posts', '#d8c088'] }],
      [702.3, 705.2, 1, '#bfb8a6', 'f', ['a', '#33353a'], 'n', -1, 0, { top: ['wall', '#3fa8a0'] }],
      // old ochre house of two storeys, blue door above, dark tiled gable
      [705.4, 709, 2, '#c99a50', ['g', '#5a4438'], ['a', '#6a5a4c'], 'b', -1, 0, { rail: 'posts' }],
      [709.2, 710, 1, '#e6e4dc', 'f', ['d', '#e8e8e4'], 'n', -1, 0],
      [710.2, 715.3, 1, '#a8a49a', 'f', ['a', '#7a7c7a'], 'n', ['ĐỒ GỖ · NỘI THẤT', 1.8, '#2458b8', '#ffffff', 2.8], 0, { top: 'bars' }],
      // cream-yellow house, ornate balcony, arched windows of wood, grey lattice gates with red lanterns, dark red roof over the terrace (boxes)
      [715.5, 720.9, 2, '#e2cc88', 'f', ['a', '#9a9c9c'], 'f', -1, 0, { rail: 'posts', top: 'posts' }],
      [735, 738.9, 1, '#d8d4c8', ['r', '#5a5c5e'], ['g', '#c9c4b4'], 'n', -1, ['p', '#e0b83a', 1.8], 0, { top: 'bars' }],
      [739.6, 744, 1, '#e4dabc', 'f', ['w', '#6a4a34'], 'n', -1, 0],
    ] },
    // left: white house set back, terrace under a red-brown sheet roof, plants over its edge, green shutters
    { e: 13.4, d: 11, list: [[727.8, 734.8, 1, '#e6e6de', ['r', '#8a4a38'], ['x', '#4f8a68'], 'n', -1, 0, { top: ['posts', '#e6e6de'], pots: 7 }]] },
    // left, second row
    { e: 21, d: 10, list: [[620.4, 627.8, 3, '#4a4c50', 'f', 'n', 'g', -1, 0], [633.9, 638.2, 3, '#e2d6b4', ['g', '#a8705a'], 'n', 'b', -1, 0], [638.8, 642.6, 3, '#d4ccb8', 'f', 'n', 'w', -1, 0], [661.8, 664.8, 3, '#d8c890', ['h', '#a8483a'], 'n', 'w', -1, 0], [672.9, 680, 3, '#cfd2d0', ['r', '#5a6a70'], 'n', 'b', -1, 0, { top: 'bars', rail: 'bars' }], [685.8, 690.8, 3, '#d8ccac', ['g', '#8a5a4a'], 'n', 'b', -1, 0, { rail: 'posts' }], [691.4, 696.2, 1, '#8f9a90', ['l', '#4f8a6a'], 'n', 'n', -1, 0, { h: [4.6, 3] }]] },

    // ---------------- right (north-east)
    { e: -17.8, d: 11, list: [
      // corner of Ngõ 136: white sheet in the gable, yellow board over two storeys, tarpaulin, blue and white awning
      [528.2, 531, 3, '#e4e2da', ['g', '#d8dadc'], 'o', 'b', ['QUẦN ÁO TRẺ EM', 2.2, '#e8c42a', '#c8302c', 4.2], ['s', '#4a78b8', 2.2], { rail: 'bars', room: 'clothes' }],
      [531.2, 535.2, 3, '#ddd2b0', ['g', '#b8483c'], ['a', '#6a6a66'], 'gb', -1, ['p', '#4f8a6a', 1.6], { rail: 'posts' }],
      [535.4, 539.6, 5, '#c9ae7c', ['g', '#b8945c'], ['a', '#4a4038'], 'b', -1, 0, { rail: ['bars', '#5a4a38'], ac: 0 }],
      [539.8, 545, 3, '#c4cfae', 'f', ['a', '#3a4a6a'], 'b', -1, 0, { rail: 'posts', top: ['posts', '#c4cfae'] }],
      [546, 550.5, 1, '#c98a4a', 'f', ['w', '#b8683a'], 'n', -1, 0],
      [550.7, 557, 1, '#a8382f', ['c', '#8a5a4a'], 'o', 'n', ['HOA TƯƠI', 1, '#2458b8', '#ffffff', 2.7], ['p', '#e4e4de', 1.8], { room: 'flowers', pots: 6 }],
      // green-teal double house, terrace under a dark red roof
      [558.7, 562.8, 2, '#7fb0a4', ['r', '#8a2f3a'], ['a', '#5f6460'], 'b', ['QUÁN ĂN', 1, '#c8302c', '#f4e8c0', 2.8], 0, { rail: 'posts', top: ['bars', '#8a3a34'] }],
      [562.9, 567, 2, '#7fb0a4', ['r', '#8a2f3a'], ['a', '#5f6460'], 'b', ['QUÁN ĂN', 1, '#c8302c', '#f4e8c0', 2.8], 0, { rail: 'posts', top: ['bars', '#8a3a34'] }],
      [567.2, 571.9, 3, '#e4e0d4', 'f', ['a', '#6a6c6a'], 'b', -1, 0, { rail: 'posts' }],
      [572.1, 576.9, 3, '#dccf9c', ['g', '#b04a3c'], ['a', '#34363a'], 'b', -1, 0, { rail: 'posts', low: '#a8604a' }],
      [577.1, 581.8, 3, '#e8e8e4', 'f', ['x', '#8f9296'], 'b', -1, 0, { rail: 'glass' }],
      [582, 586.4, 4, '#d3bd8c', ['h', '#8a5a44'], ['a', '#5a5048'], 'b', -1, 0, { rail: 'posts', low: '#a8483a' }],
      // grey plaster front with two small windows, blue and white board of a pharmacy
      [590.9, 596.7, 3, '#a8a6a0', 'f', ['a', '#5f6460'], 'nw', ['NHÀ THUỐC TÂM AN', 2.1, '#cfd8e4', '#2450a8', 2.9], 0, { room: 'clinic' }],
      [596.9, 602, 1, '#a89a84', 'f', ['a', '#6a5444'], 'n', -1, 0],
      [602.2, 607.2, 2, '#e4d8b4', 'f', ['g', '#d8c8a0'], 'f', ['NAIL · MI', 1, '#c8302c', '#ffffff', 2.8], 0, { rail: 'posts' }],
      [640.2, 645, 3, '#cfcdc4', ['g', '#8a5a50'], ['a', '#33353a'], 'b', -1, 0, { flank: ['n', '#c4c4bc'], vine: 1 }],
      [645.2, 651.7, 2, '#e2d8bc', 'f', ['a', '#33353a'], 'b', -1, 0, { top: 'posts' }],
      [651.9, 658.5, 2, '#d8cbb0', ['h', '#b0483a'], ['a', '#6a5444'], 'w', -1, 0],
      [659.7, 673.8, 1, '#cfd0c8', ['c', '#7f8a86'], ['x', '#4f8a6a'], 'n', ['TÔN · SẮT THÉP', 1.1, '#e8ece4', '#1f7a4a', 2.8], 0],
      [674, 682.9, 1, '#c4c4bc', 'f', ['a', '#6a6c6a'], 'n', [['SƠN NƯỚC', 1.5, '#2458b8', '#ffffff', 2.8, 0, 0.49], ['SƠN NƯỚC', 1.5, '#1f4a9a', '#f0d43a', 2.8, 0.51, 1]], 0],
      [683.3, 687.8, 2, '#e0d6bc', 'f', ['x', '#d8ccac'], 'o', -1, 0, { h: [3, 2.8] }],
      [691, 694.4, 2, '#c4a05c', ['h', '#6a5a4c'], ['a', '#33353a'], 'b', -1, 0, { vine: 1, rail: 'posts' }],
      [694.7, 698.2, 3, '#a8a8a4', 'f', ['a', '#33353a'], 'b', -1, 0, { top: ['bars', '#6a6c6a'] }],
      // white house of four storeys with twin gables: paint shop with a blue board, large white board over it
      [698.4, 705.2, 4, '#e8e8e2', ['g', '#d8d8d2'], ['g', '#2a3a5a'], 'b', [['SƠN NƯỚC', 1.5, '#1f3f8a', '#f0d43a', 2.9, 0, 0.62], ['SƠN NƯỚC', 1.8, '#eef0ee', '#1f7a4a', 5, 0.05, 0.6]], 0, { rail: 'posts', solar: 1, room: 'goods' }],
      [705.4, 708.5, 3, '#5a5c60', 'f', ['a', '#5f5a54'], 'b', -1, ['p', '#e0843a', 1.6], 0, { h: [4.2, 3.9], top: ['bars', '#3a5a8a'] }],
    ] },
    // from here to the corner less deep than in reality: right behind them stand the houses of Đường Phú Nhi (left s 1290-1306 in d5-q-phu-nhi-5.mjs)
    { e: -17.8, d: 7.4, list: [
      [708.7, 712.4, 3, '#a9d4b8', ['g', '#b0443a'], ['a', '#5f6460'], 'b', ['ĐIỆN NƯỚC DÂN DỤNG', 0.8, '#c4d4d8', '#c8302c', 3], 0, { rail: 'posts', h: [4.2, 3.9] }],
    ] },
    { e: -17.8, d: 4.2, list: [
      [712.6, 715.7, 1, '#9a7a5c', ['g', '#8a6a4c'], 'o', 'n', -1, ['p', '#3f6ab0', 1.6], { room: 'goods' }],
    ] },
    { e: -17.8, d: 1.3, list: [
      [715.9, 719.6, 1, '#d4d4ce', 'f', ['x', '#8f9296'], 'n', -1, 0, { hut: 0, top: ['posts', '#e8e8e4'] }],
    ] },
    { e: -17.8, d: 2, list: [[720, 724.6, 1, '#e2d8b8', 'f', ['a', '#4f8a68'], 'n', -1, 0, { hut: 0 }]] },
    // open eatery at the corner; the mapped Đường Phú Nhi reaches the street at a slant, so it is 3 m shorter than in reality
    { e: -16.6, d: 3.5, list: [[726.2, 730.6, 1, '#a89a80', ['m', '#7a7c78'], 'o', 'n', ['CƠM BÌNH DÂN', 1.1, '#e8c42a', '#c8302c', 2.8], ['p', '#6a6e6c', 1.8], { room: 'eatery' }]] },
    // right, second row; long cream building under red tiles and a low strip of fibro sheets behind the yellow wall
    { e: -20.6, d: 8, list: [[596.9, 601.8, 2, '#c9bfa8', 'f', 'n', 'w', -1, 0, 1]] },
    { e: -23, d: 9, list: [[547.8, 553, 3, '#dcc060', ['g', '#b8483c'], 'n', 'f', -1, 0, { rail: 'posts' }], [660, 673.6, 1, '#5f8a74', ['m', '#4f8068'], 'n', 'n', -1, 0, { h: [5.6, 3] }]] },
    { e: -36, d: 9, list: [[613, 638, 2, '#e0d4ac', ['h', '#a8483a'], 'n', 'w', -1, 0]] },
    { e: -20, d: 4, list: [[629.4, 639.6, 1, '#b9ab7c', ['b', '#8a8c86'], 'n', 'n', -1, 0]] },
  ],
  known: [],
  boxes: [
    // left: dark gate and low wall under a tree; yard with stacked bricks and blue sheets
    ...gate(568.2, 571.8, 12, { post: '#9a948a', leaf: '#2f3236', open: false, h: 2.2 }), [648.4, 16, 1.2, 1.4, 0, 1.1, '#a8583f', 1], [650.2, 15, 0.7, 1.6, 0, 0.8, '#3a6ab0', 1], [649.2, 12.4, 2.2, 0.08, 0, 1.2, '#9a9488', 1],
    // left: roofs over terraces
    [718.6, 15.6, 3.2, 4.4, 9, 9.18, '#7a3430', 0], ...[715.8, 718.6, 721.4].map(s => [s, 12.2, 0.08, 0.08, 6.6, 9, '#7a3a34', 0]), ...[716.6, 718.6, 720.6].map(s => [s, 11.5, 0.2, 0.2, 2.2, 2.6, '#c8302c', 0]),
    // left: attic storey set back over the wide house, eaves of tiles in front of it
    [668.15, 17.2, 3.7, 3.6, 6.8, 9.1, '#d8c494', 0], ...[664.9, 666.4, 669.6, 671.2].map(s => [s, 13.58, 0.35, 0.02, 7.8, 8.2, '#3a3c40', 0]), [668.15, 11.7, 4.5, 0.55, 6.55, 6.72, '#a85a44', 0],
    ...bikes(604.4, 606.4, 11), ...bikes(653, 655, 11), [620.6, 11.6, 0.3, 0.05, 0.3, 2.6, '#2a5ab0', 1], ...cabinet(601.6, 9.4), ...bikes(674, 679, 10.6),
    // right: red gate posts with a board across, steel gate; yellow wall with an old gate, bushes over it
    ...[607.9, 612].map(s => [s, -17.8, 0.35, 0.35, 0, 3.6, '#b03a30', 1]), [609.95, -17.8, 2.4, 0.12, 3.6, 4.5, '#c8302c', 0], [609.95, -17.8, 1.65, 0.04, 0.1, 2.2, '#8f9698', 1],
    ...[[612.6, 623], [627, 640]].flatMap(([a, b]) => [[(a + b) / 2, -17.8, (b - a) / 2, 0.12, 0, 1.9, '#d3ac55', 1], [(a + b) / 2, -17.8, (b - a) / 2, 0.2, 1.9, 2, '#b8945a', 0]]), ...gate(623, 627, -17.8, { post: '#c9a050', leaf: '#6a4a3a', open: false, h: 2.8 }),
    ...bikes(726.6, 730.4, -14.2), ...[727.6, 729.6].map(s => [s, -15, 0.6, 0.4, 0, 0.7, '#5a6a8a', 1]), ...bikes(713, 715.4, -16.4), ...signpost(746.4, -13, '#2a5ab0'),
  ],
  fence: [],
  poles: [
    [[[535, 10.6], [569, 10.4], [603.4, 10.7], [637, 10.4], [670, 10.4], [696.4, 10.4], [722, 10.6]], { h: 8.4, k: 1 }],
    [[[519.6, -15.4], [558.4, -15.4], [589.6, -15.4], [620.9, -15.6], [658.2, -15.6], [689.8, -15.8], [725.6, -15.6]], { h: 8.4, k: 1 }],
  ],
  trees: { size: 1.3, rows: [], gaps: [] },
  plants: [
    [558, 9.4, 'sau', 1.3], [570, 13.4, 'xoai', 1.4], [589, 9.4, 'sau', 1.35], [616.2, 9.3, 'xoai', 1.8], [628.4, 9.6, 'xoai', 1.55], [634, 9.4, 'sau', 1.35], [637.4, 9.4, 'sau', 1.3], [646.4, 9.5, 'xoai', 1.5], [655.4, 9.4, 'sau', 1.35], [690.4, 9.2, 'xoai', 1.5], [696.6, 9.3, 'xoai', 1.4], [736.4, 9.6, 'sau', 1.5], [745, 10, 'sau', 1.4],
    [541.6, -14.6, 'sau', 1.4], [544.6, -14.8, 'banglang', 1.2], [547.4, -14.4, 'sau', 1.35], [565, -14.6, 'xoai', 1.3], [577.4, -14.6, 'sau', 1.4], [582.6, -14.6, 'sau', 1.3], [597, -14.5, 'xoai', 1.55], [615, -16.4, 'bui', 1.3], [631, -16.8, 'bui', 1.4], [636, -16.6, 'bui', 1.2], [619, -22, 'nhan', 1.3], [648.2, -14.6, 'xoai', 1.45], [653.4, -14.6, 'sau', 1.45], [702.6, -14.6, 'sau', 1.55], [721, -14.8, 'xoai', 1.35], [728.6, -14.4, 'xacu', 1.7], [734.4, -15, 'xacu', 1.7],
  ],
  palms: [542, 555, 568, 581, 594, 607, 620, 633].map(s => [s, -2.9]).concat([646, 659, 680, 692, 705, 718, 728].map(s => [s, -2.2])),
};
for (const r of V.rows) for (const [i, h] of r.list.entries()) { const k = [].concat(h[4])[0], g = [].concat(h[5])[0]; if (k !== 'k' && g !== 's' && !(h[10] && h[10].flank)) { while (h.length < 10) h.push(0); h[10] = { flank: h[2] > 1 && i % 3 ? 'w' : 'n', ...h[10] }; } }      // painted flanks: no bare brick was seen here
export default V;
