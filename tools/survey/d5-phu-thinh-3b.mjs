// Đường Phú Thịnh, metres 745 to 985 (from Đường Phú Nhi past the petrol station and the old fig tree to the pond), both sides, a stop every 10 to 13 m (Street View, Google car, January and May 2026).
// Only what was seen is written down; no picture is copied. s = metres from the junction with Đường La Thành, e = metres to the side, + = left (south-west), - = right (north-east).
// Fronts and corners come from bearings out of two camera places each. EMPTY in reality: left s 864-868 (lane), 868-887 (forecourt of the petrol station), 919-985 (drive of a restaurant, old fig tree, low fence, pond);
// right s 807-811.5 (yard under orange sheets), 826-833 (grass, rubble), 845-851 (lane), 867-928 (track, bananas, bushes), 950-985 (bushes).
// The petrol station is only scenery (the game has none here, nothing can be bought): canopy and pumps from boxes, no name. A last 1 = look guessed (hidden by trees).
import { fence, cabinet, transformer } from '../survey-kit.mjs';
const post = (s, e, h, c = '#a9a69c', w = 0.13) => [s, e, w, w, 0, h, c, 1], bikes = (a, b, e) => (b - a > 2 ? [a + 0.4, b - 0.4] : [(a + b) / 2]).map((s, i) => [s, e, 0.18, 0.8, 0.25, 0.95, ['#2a2c30', '#8a2a2a'][i], 1]);
const pots = (a, b, e, step = 2) => Array.from({ length: Math.floor((b - a) / step) + 1 }, (_, i) => [a + i * step, e, 0.2, 0.2, 0, 0.45, ['#e6e4dc', '#8f5f4a', '#d8d4c8'][i % 3], 0]), signpost = (s, e, c) => [post(s, e, 2.5, '#d8d4cc', 0.04), [s, e, 0.32, 0.03, 2, 2.6, c, 0]];
const gate = (a, b, e, { post: p = '#e6d6a8', leaf = '#2a2c30', h = 2.7, w = 0.3 } = {}) => [...fence('gate', a + w, b - w, e, { h: Math.min(2.2, h - 0.3), col: leaf }), ...[a, b].map(s => [s, e, w, w, 0, h, p, 1])], rails = (a, b, e, { post: p = '#e6d6a8', h = 2 } = {}) => fence('rail', a, b, e, { h, col: p });
const V = {
  name: 'Đường Phú Thịnh', len: 990, reach: 40,
  line: [[21.1462096, 105.4976565], [21.1463607, 105.4974167], [21.1465352, 105.4971967], [21.1467318, 105.4969987], [21.1469294, 105.4968011], [21.1471279, 105.4966046], [21.1473291, 105.4964112], [21.1475316, 105.4962194], [21.1477342, 105.4960261], [21.1479308, 105.4958283], [21.1481231, 105.4956247], [21.1483153, 105.4954212], [21.1485075, 105.4952177], [21.1486998, 105.4950143], [21.1488871, 105.4948056], [21.1490743, 105.4945968], [21.1492614, 105.4943879], [21.1494486, 105.4941791], [21.1496381, 105.4939728], [21.1498295, 105.4937683], [21.1500209, 105.4935639], [21.1502123, 105.4933595], [21.1504038, 105.4931551], [21.1505952, 105.4929507], [21.1507866, 105.4927463], [21.150978, 105.4925419], [21.1511684, 105.4923365], [21.1513585, 105.4921308], [21.1515457, 105.491922], [21.1517293, 105.4917095], [21.1519052, 105.4914903], [21.1520753, 105.4912655], [21.1522455, 105.4910408], [21.1524173, 105.4908183], [21.1525756, 105.4905839], [21.152734, 105.4903496], [21.1528924, 105.4901152], [21.1530497, 105.4898801], [21.1532066, 105.4896446], [21.1533639, 105.4894094]],
  drop: [[750, 868, 5, 28], [868, 896, 5, 40], [896, 985, 5, 24], [736, 985, -34, -6]],
  zone: [[745, 985, 6, 28], [747, 985, -34, -10]],
  clear: [[868, 887, 12, 30], [919, 985, 13, 30], [868, 927, -34, -15]],
  pave: [],
  rows: [
    // ---------------- left (south-west)
    { e: 12.6, d: 10, list: [
      // big house of three storeys behind a garden with trees, red and yellow top
      [756.6, 760, 2, '#cf9f58', ['h', '#a8483a'], ['a', '#6a5a4c'], 'b', -1, 0, { rail: 'posts' }],
      [760.2, 764.2, 3, '#e8e6de', ['r', '#d8d2c4'], ['x', '#8f9296'], 'b', -1, 0, { top: ['bars', '#d8d4c8'], rail: 'bars' }],
      [764.9, 769, 3, '#b4c4d2', ['g', '#5a5c60'], 'o', 'b', ['SỬA XE MÁY', 1, '#24503f', '#ffffff', 2.8], 0, { room: 'garage' }],
      [769.2, 772.4, 1, '#d2c8b0', 'f', 'o', 'n', -1, ['p', '#e0b83a', 1.8], { room: 'goods' }],
      [772.6, 776, 1, '#b9b4a6', 'f', ['a', '#6a6c6a'], 'n', -1, 0],
      [776.2, 779.5, 1, '#dcdad2', 'f', ['a', '#d8dad8'], 'n', -1, 0],
      [779.8, 783.2, 2, '#a4b2be', ['r', '#3f4146'], ['a', '#5f6460'], 'b', -1, 0, { rail: ['wall', '#3a6ab0'], top: 'bars', pots: 6 }],
      [783.5, 786.6, 2, '#e8e6de', ['g', '#b8483c'], ['x', '#a8d0b0'], 'f', -1, 0, { rail: 'posts' }],
      [787, 792.5, 3, '#d8bc7c', 'f', ['x', '#4f8a68'], 'b', ['PHÒNG TẬP GYM', 1.1, '#2458b8', '#ffffff', 2.8], 0, { rail: 'posts', flank: ['n', '#6a665c'] }],
      [793, 798, 1, '#b4a890', ['m', '#a8403a'], ['a', '#5f5a54'], 'n', -1, 0, { pots: 4 }],
      [798.3, 802, 1, '#b9b09a', ['m', '#4f8068'], ['a', '#6a5444'], 'n', -1, 0],
      [802.2, 806.2, 2, '#e2c868', 'f', ['a', '#c8a83a'], 'w', -1, 0, { top: ['bars', '#8a4a38'] }],
      [806.4, 809.9, 1, '#a89a84', 'f', ['a', '#6a5444'], 'n', -1, 0, { top: 'bars' }],
      [810.1, 813.6, 3, '#d0d2d0', 'f', ['a', '#4f8a68'], 'g', -1, 0, { rail: 'glass' }],
      [813.9, 817.9, 3, '#e6e6e0', ['g', '#b8483c'], ['a', '#c4c8c8'], 'b', -1, 0, { rail: 'posts' }],
      [818.1, 821.9, 3, '#cf9f58', ['g', '#c08a44'], ['x', '#4a4c50'], 'b', ['PHỞ BÒ GIA TRUYỀN', 1, '#c8302c', '#f0d43a', 2.8], 0, { rail: 'posts' }],
      [822.1, 825.4, 3, '#dcd0b8', 'f', ['w', '#3a302a'], 'b', -1, 0, { rail: ['wall', '#d89a9a'], pots: 3 }],
      [825.6, 828.7, 3, '#d4d6d4', 'f', ['g', '#4a4c50'], 'b', ['XE MÁY', 1, '#1c1c1e', '#ffffff', 2.8], 0, { rail: 'glass', top: 'bars', room: 'garage' }],
      [829, 833.4, 3, '#cf9a4c', ['g', '#5a4438'], ['a', '#d8dad6'], 'f', -1, 0, { rail: 'posts' }],
      [833.6, 837.6, 1, '#a8a898', 'f', ['a', '#4a8060'], 'n', -1, 0],
    ] },
    { e: 12.6, d: 2.8, list: [
      [837.9, 845, 1, '#b0aca0', ['m', '#8f9698'], 'o', 'n', [['BÚN CHẢ · NEM RÁN', 1.3, '#c83a48', '#ffffff', 2.8], ['BÚN CHẢ · NEM RÁN', 2.2, '#c8302c', '#f4e4d0', 0.3, 0, 0.1], ['BÚN CHẢ · NEM RÁN', 2.2, '#c8302c', '#f4e4d0', 0.3, 0.9, 1]], 0, { room: 'eatery', h: [4.4, 3] }],
    ] },
    { e: 15.6, d: 7, list: [[841.6, 844.9, 2, '#cfc8b4', 'f', 'n', 'w', -1, 0]] },
    { e: 12.6, d: 10, list: [
      [845.2, 849.8, 2, '#dcc470', ['g', '#a8705a'], ['a', '#6a5a4c'], 'w', -1, 0],
      // old dark house of two storeys beside the lane, long flank running back
    ] },
    { e: 13.2, d: 21, list: [[853.8, 862, 2, '#8a8478', 'f', ['a', '#4a4c4a'], 'w', -1, 0, 1, { flank: ['w', '#6a665c'] }]] },
    { e: 12.6, d: 10, list: [
      // narrow grey-blue house of three storeys with a gable and balusters; white shop with a glass front; shops with grids
      [894.7, 898.9, 3, '#a9b8bc', ['g', '#5f7a80'], 'o', 'b', ['ĐẠI LÝ GẠO', 1, '#2a5a9a', '#f4f0e0', 2.8], 0, { rail: 'posts' }],
      [899.1, 902.9, 1, '#e4e4de', 'f', ['g', '#c4d4cc'], 'n', -1, 0, { h: [3.8, 3] }],
      [903.1, 908.2, 1, '#b9b4a4', ['c', '#7a7c78'], ['a', '#5f6460'], 'n', ['CƠ KHÍ · HÀN XÌ', 0.9, '#e4e0d8', '#c8602a', 2.8], 0],
      [908.4, 912.6, 1, '#b4ae9e', ['c', '#7a7c78'], ['a', '#6a6c68'], 'n', -1, 0],
    ] },
    { e: 21, d: 11, list: [[748.8, 754, 3, '#e2d49c', ['h', '#b8483c'], 'n', 'b', -1, 0, { rail: 'posts' }]] },
    // left: low blue office of the petrol station behind its canopy
    { e: 23, d: 6, list: [[876, 887, 1, '#4a78b0', 'f', ['g', '#d8dce0'], 'n', -1, 0]] },
    { e: 24, d: 9, list: [[904.6, 911.6, 2, '#b4b4ae', ['r', '#5a4a48'], 'n', 'w', -1, 0, { top: 'bars' }]] },

    // ---------------- right (north-east)
    // the white house of three storeys behind the corner (motorcycle shop, front to Đường Phú Nhi) stands in d5-q-phu-nhi-5.mjs, not here
    { e: -16.2, d: 6.6, list: [[753.2, 760.8, 1, '#dcd0ac', 'f', ['a', '#3a3c3e'], 'n', ['ĐIỆN NƯỚC DÂN DỤNG', 1, '#e8c42a', '#c8302c', 2.7], 0], [761, 767, 1, '#a89e8c', ['m', '#7a7c78'], 'o', 'n', -1, ['p', '#6a6e6c', 1.8], { room: 'garage' }]] },
    { e: -16.2, d: 11, list: [
      // narrow brown and cream house, arched window, hood
      [767.6, 771.6, 3, '#d3b98c', ['h', '#7a4a38'], ['x', '#4f8a68'], 'f', -1, 0, { rail: ['posts', '#8a5a3c'], flank: ['n', '#a09c92'] }],
      [772, 779, 1, '#c4bcaa', 'f', 'o', 'n', -1, ['p', '#8a2f30', 2.8], { room: 'goods' }],
      [779.2, 785.4, 1, '#b4aa94', ['c', '#8a5a4a'], ['a', '#5f6460'], 'n', -1, 0],
      [790, 795.2, 1, '#b4b4ae', ['c', '#8a8c88'], ['a', '#d8dad8'], 'n', -1, 0],
      // two wide dark grids under a brown strip and a big red and white board
      [795.4, 806.7, 1, '#7a5a48', 'f', ['a', '#3a3632'], 'n', ['THIẾT BỊ VỆ SINH', 2.2, '#e8e4dc', '#c8302c', 3, 0.3, 0.98], 0],
      [811.6, 815.5, 1, '#a8a8a4', 'f', ['x', '#8f9296'], 'n', -1, 0],
      [815.7, 819.2, 1, '#a49c8a', ['m', '#4f8068'], ['a', '#5f6460'], 'n', -1, ['p', '#4f8a6a', 1.6]],
      // tower of three storeys, dark red bands on a grey front, grey flank, cage of mesh on top, black ornate gate
      [820, 825.8, 3, '#9a948c', ['r', '#8a8f92'], ['a', '#1f2022'], 'b', -1, 0, { top: ['bars', '#6a6c6a'], flank: ['n', '#a8a59c'], rail: ['wall', '#7a2f30'], low: '#7a2f30' }],
      [833.5, 836.8, 3, '#e2dac4', 'f', 'o', 'b', -1, ['p', '#b8382e', 2], { rail: 'wall', room: 'goods' }],
      [837, 840.9, 3, '#d3a458', ['h', '#b0443a'], ['x', '#c89a50'], 'b', -1, 0, { rail: 'posts' }],
      [841.1, 844.5, 3, '#dcdcd6', 'f', ['a', '#e4e6e4'], 'b', -1, 0, { rail: 'bars' }],
      [851.8, 855, 3, '#ebe9e2', 'f', ['a', '#6a6c6a'], 'b', -1, 0, { rail: 'posts', top: 'posts' }],
      [855.2, 858.4, 3, '#d8cdb8', 'f', ['a', '#e4e6e4'], 'b', -1, 0, { rail: ['bars', '#6a4a38'] }],
      [858.8, 862.1, 1, '#a89e8c', 'f', ['a', '#33353a'], 'n', -1, 0],
      [862.4, 867.4, 1, '#b8382e', 'f', 'o', 'n', ['QUÁN ĂN', 1.1, '#c8302c', '#f0d43a', 2.7], 0, { room: 'eatery' }],
    ] },
    // right, second row
    { e: -21, d: 9, list: [[773.6, 778.4, 3, '#e6e6e0', ['h', '#b0443a'], 'n', 'b', -1, 0, { rail: 'posts' }]] },
    { e: -23, d: 10, list: [[790.4, 794.4, 2, '#d8d0bc', ['g', '#a8483a'], 'n', 'w', -1, 0], [796.4, 805.4, 3, '#a4c4dc', 'f', 'n', 'w', -1, 0, { flank: ['w', '#a4c4dc'] }]] },
    // grey-blue house of three storeys with a gable, long grey flank towards the bananas
    { e: -21, d: 14, list: [[862.8, 867.4, 3, '#a9b8bc', ['g', '#8a5a50'], 'n', 'b', -1, 0, { flank: ['w', '#b4b4ae'], rail: 'posts' }]] },
    // long low shed of boards and sheets with an old sign
    { e: -17.6, d: 7, list: [
      [928.3, 936.6, 1, '#5f5a52', ['b', '#7a7c76'], 'n', 'n', -1, 0],
      [936.8, 949, 1, '#80705f', ['b', '#7a7c76'], 'n', 'n', ['QUÁN ĂN VẶT', 1.7, '#e4ded8', '#c8302c', 0.7, 0.02, 0.24], 0],
    ] },
  ],
  known: [],
  boxes: [
    // left: gate under brown tiles, cream baluster wall of a garden, green iron gate
    ...gate(744.8, 748.4, 12.6, { post: '#c9b98c', leaf: '#5a4a3a', open: false, h: 2.7 }), [746.6, 12.6, 2.2, 0.7, 2.8, 3, '#8a5a44', 0], ...rails(748.6, 752.4, 12.6, { post: '#e2d6b0', plinth: '#e2d6b0', bar: '#e8e0c4', step: 1.9, gap: 0.25 }), ...gate(752.6, 756.2, 12.6, { post: '#e2d6b0', leaf: '#3f7a58', open: false }),
    // left: grey yard gate, then the petrol station: canopy with a blue and orange edge on four posts, pumps, tall blue price board, blue sheet wall
    ...gate(850, 853.4, 12.6, { post: '#b4b0a4', leaf: '#8f9296', open: false }),
    [880, 19.4, 6.6, 3.6, 5, 5.6, '#2458a8', 0], [880, 15.78, 6.6, 0.04, 5.02, 5.2, '#e8862a', 0], [880, 19.4, 6.4, 3.4, 4.9, 5, '#e8e8e4', 0], ...[875.6, 884.4].flatMap(s => [17.6, 21.4].map(e => [s, e, 0.22, 0.22, 0, 5, '#e4e6e8', 1])), ...[877, 880, 883].flatMap(s => [[s, 19.4, 1, 0.5, 0, 0.18, '#b8b4a8', 1], [s, 19.4, 0.45, 0.28, 0.18, 1.75, '#d8dce0', 1]]),
    [877.4, 16.4, 9.4, 5.6, 0, 0.03, '#8f8b82', 0], [863, 11.4, 1.2, 0.4, 0, 0.45, '#e0c23a', 1], [863, 11.4, 1, 0.2, 0.45, 5.6, '#2458a8', 1], [863, 11.18, 0.55, 0.02, 4.2, 5.2, '#c83a2c', 0], ...[1.9, 2.6, 3.3].map(y => [863, 11.18, 0.7, 0.02, y, y + 0.4, '#e8ecf0', 0]), ...fence('site', 887.2, 894.4, 13.4, { h: 2.4, col: '#4a78b8' }), [896.6, 11.6, 0.5, 0.05, 0.2, 1.4, '#2a5a9a', 1],
    // left: beer board over a corrugated fence, lattice gate, drive between two pillars with a long board, iron fence
    ...fence('site', 912.8, 917.8, 12.8, { h: 2.2, col: '#8f9698' }), [915.3, 12.6, 2.3, 0.05, 2.3, 3.5, '#e8c42a', 0], [915.3, 12.53, 1.9, 0.01, 2.6, 3.2, '#c8302c', 0], ...gate(918, 919.7, 13, { post: '#c9c4b4', leaf: '#8f9296', open: false, w: 0.2 }),
    ...[920, 924.3].map(s => [s, 13.6, 0.35, 0.35, 0, 3.2, '#c9b99a', 1]), [922.2, 13.6, 3.2, 0.1, 3.6, 4.6, '#c8302c', 0], [922.2, 13.48, 2.6, 0.01, 3.9, 4.3, '#f0ece0', 0], ...rails(924.8, 928.6, 13.4, { post: '#c9c4b4', plinth: '#b4ae9e', bar: '#4a4c4a', step: 1.9 }), ...cabinet(936.6, 9.6, '#6a4a38'),
    ...fence('rail', 938.6, 963, 13.4, { h: 1.15, col: '#b4ae9e' }), [956.4, 12.6, 1.4, 0.05, 0.8, 2, '#b8302c', 0], ...[955.2, 957.6].map(s => [s, 12.64, 0.04, 0.04, 0, 2, '#8a8f92', 0]),
    [929.4, -16.9, 1.15, 0.05, 0.3, 2.9, '#dfe3e8', 0], ...[940.6, 943.6, 946.8].map(s => [s, -17.55, 0.04, 0.02, 0.1, 2.3, '#4a4038', 0]),
    // right: yard under orange and purple sheets; grass with rubble; brown hut far behind; transformer
    [809.3, -18.4, 2, 2.2, 2.2, 2.3, '#e0803a', 0], [808.6, -20, 1.2, 1.6, 2.35, 2.42, '#8a5aa0', 0], ...[807.6, 811].map(s => [s, -16.4, 0.05, 0.05, 0, 2.2, '#8f9498', 0]), [809.6, -18.6, 1.2, 0.8, 0, 0.9, '#8a8578', 1], [829.6, -18.4, 1.7, 1, 0, 0.6, '#a49c8c', 2],
    [915.6, -28, 2, 1.8, 0, 2.6, '#7a5a40', 1], [915.6, -28, 2.3, 2.1, 2.6, 2.75, '#6a5040', 0], ...transformer(981.4, -19.7),
    ...bikes(765.6, 768, 11.4), ...bikes(773, 777.8, -14.8), ...bikes(863, 866, -14.8), [765.4, -15, 0.5, 0.4, 0, 0.9, '#c8302c', 1], ...bikes(826, 828, 11.4), ...signpost(856.8, -13.4, '#e0b83a'),
  ],
  fence: [],
  poles: [
    [[[753, 10.4], [784, 10.6], [806, 10.6], [828.9, 10.4], [860, 10.8], [889.9, 14.4], [925.4, 11.8], [969.6, 11.4]], { h: 8.4, k: 1 }],
    [[[767.6, -14.4], [790, -14.4], [812.1, -14.4], [834.6, -14.2], [857, -14.2], [896, -17.6], [936, -15.8], [974.3, -15.4], [1005.8, -14.6]], { h: 8.4, k: 1 }],
  ],
  trees: { size: 1.3, rows: [], gaps: [] },
  plants: [
    [750.4, 15.6, 'xoai', 1.4], [753, 16.4, 'nhan', 1.2], [768, 9.8, 'sau', 1.35], [775.8, 9.8, 'sau', 1.3], [783, 9.8, 'sau', 1.4], [808, 9.8, 'sau', 0.9], [812, 9.8, 'sau', 1.4], [835.8, 9.8, 'xoai', 1.5], [852.6, 10, 'sau', 1.6], [856.4, 10, 'xacu', 1.7], [860.4, 10.2, 'sau', 1.5], [894, 10.6, 'sau', 1.6], [906.8, 14.4, 'xoai', 1.4], [910, 10, 'sau', 1.1],
    // the old fig tree with its many trunks, big trees behind the fence, the bank of the pond
    [932.6, 11.8, 'xacu', 2.4], [936, 12.6, 'xacu', 2.1], [927, 17, 'xacu', 1.7], [941.4, 17.4, 'nhan', 1.5], [947.6, 18.4, 'keo', 1.3], [953, 11.4, 'keo', 1.4], [959.4, 15.6, 'bui', 1], [971.6, 14.6, 'bui', 1.7], [975, 14.2, 'bui', 1.5], [978.6, 15, 'chuoi', 1.3], [981.6, 15.6, 'chuoi', 1.4], [984.6, 14.8, 'chuoi', 1.3], [977, 19, 'chuoi', 1.3], [983, 19.6, 'chuoi', 1.3],
    [757, -13.6, 'sau', 1.4], [762.4, -13.6, 'xoai', 1.7], [765.8, -13.8, 'xoai', 1.6], [780, -13.8, 'banglang', 1.3], [786.6, -14, 'xoai', 1.6], [789.6, -14.2, 'xoai', 1.4], [828, -19, 'bui', 1.2], [831.6, -18, 'bui', 1], [845.8, -13.8, 'sau', 1.3], [857.2, -13.4, 'sau', 1.7], [861.6, -13.4, 'sau', 1.8],
    // right: bananas and bushes beside the track, trees, shed, bushes again
    [871.8, -18, 'chuoi', 1.2], ...[876, 879.4, 882.6, 885.6, 888.8, 892].map((s, i) => [s, -17.6 - (i % 2) * 2.6, 'chuoi', 1.3 + (i % 3) * 0.1]), [881, -23, 'xoai', 1.3], [889, -23, 'nhan', 1.4], [895, -19, 'bui', 1.7], [899.4, -18.4, 'xoai', 1.5], [903.6, -17.6, 'nhan', 1.5], [908, -18.6, 'xoai', 1.6], [912.8, -18, 'nhan', 1.4], [917.4, -18.6, 'xoai', 1.6], [921.6, -18, 'nhan', 1.5], [925.6, -19, 'xoai', 1.5], [933.4, -15.4, 'nhan', 1.5], [937.6, -15.2, 'xoai', 1.55], [951, -16, 'nhan', 1.6], ...[873, 877.6, 884.2, 890.4].map((s, i) => [s, -16.4 - (i % 2), 'bui', 1.2 + (i % 3) * 0.15]), [886.6, -20.6, 'nhan', 1.2], [905, -24, 'xoai', 1.5], [914, -24, 'chuoi', 1.4],
    [951.6, -17.8, 'bui', 1.6], [955.4, -18.8, 'bui', 1.8], [959.6, -17.8, 'nhan', 1.2], [963.4, -18.8, 'bui', 1.8], [967.4, -17.8, 'bui', 1.7], [971.4, -18.6, 'chuoi', 1.3], [975, -18.6, 'bui', 1.7], [979, -23, 'xoai', 1.3], [984, -18.4, 'chuoi', 1.3], [966, -24, 'xoai', 1.4],
  ],
  palms: [770, 786, 802, 822, 838].map(s => [s, -2.6]).concat([[858, -2.9], [872, -3.4], [896, -3.4], [910.6, -2.9], [927, -2.65], [941, -2.1], [956, -1.75], [971, -0.85]]),
};
for (const r of V.rows) for (const [i, h] of r.list.entries()) { const k = [].concat(h[4])[0], g = [].concat(h[5])[0]; if (k !== 'k' && g !== 's' && !(h[10] && h[10].flank)) { while (h.length < 10) h.push(0); h[10] = { flank: h[2] > 1 && i % 3 ? 'w' : 'n', ...h[10] }; } }      // painted flanks: no bare brick was seen here
export default V;
