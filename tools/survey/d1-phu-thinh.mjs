// Đường Phú Thịnh, metres 0 to 168 of this line (about no. 346 to no. 296; the spot 6A-08 of the player's list is s 75), noted by eye in Street View from ten standpoints (Google car, January 2026;
// s 110-122 also in a picture of July 2017). Only what was seen is written down; no picture is copied. s = metres from the west end, e = metres to the side, + = left (north-east), - = right (south-west).
// line = middle between the two mapped halves (© OpenStreetMap contributors). Fronts and corners come from bearings out of two or three standpoints and fit the satellite picture: good to about 1 m along the street, 1.5 m across.
// The real street lies about 1.6 m north-east of the mapped one: lanes and strips put its two halves and the planted strip where they are. The mapped houses of the north side stand 6-8 m too far back
// (seen on the satellite picture), so they are taken out (drop) and set down again at the building line.
// est (last figure 1): hidden behind trees or awnings, look guessed. "đoán" = guessed: storeys and upper floors of the houses at left s 22.6-27.9, 69.2-77.4 and 116.2-125.4; everything behind the front row; s 168 to 320 holds only the planted strip and its palms (24/12 guessed trees are gone): houses and trees there are in d5-phu-thinh-3c.mjs.
// Round 5 (d5-c, pictures of January and May 2026): s = 1290.4 - metre from the junction with Đường La Thành; opening of the strip, palms and lamps where they were seen, new orange shop at the lane (left s 135.2), stone tablet in the strip (s 65.8); storeys corrected at left s 22.6, 47.6, 77.6-87.2 and right s 11.2 (all one storey).
import { gate, cabinet } from '../survey-kit.mjs';
const POT = ['#e6e4dc', '#d8d4c8', '#dcdad2', '#8f5f4a'], pots = (a, b, e, step = 0.75) => Array.from({ length: Math.round((b - a) / step) + 1 }, (_, i) => [a + i * step, e, 0.17, 0.17, 0, 0.42, POT[i % 4], 0]);
const shrubs = (a, b, e, step = 0.75) => Array.from({ length: Math.round((b - a) / step) + 1 }, (_, i) => [a + i * step, e, 0.34, 0.3, 0.42, 1.05 + (i * 7 % 4) * 0.16, i % 3 ? '#4f7a35' : '#5f8a3c', 0]);
const cage = (s, e, h = 0.9, c = '#8f9088') => [s, e, 0.42, 0.42, 0, h, c, 1], post = (s, e, h, c = '#a9a69c', w = 0.13) => [s, e, w, w, 0, h, c, 1], bikes = (a, b, e) => Array.from({ length: Math.round((b - a) / 0.8) + 1 }, (_, i) => [a + i * 0.8, e, 0.18, 0.8, 0.25, 0.95, ['#2a2c30', '#8a2a2a', '#2a4a8a'][i % 3], 1]);
export default {
  name: 'Đường Phú Thịnh', len: 321, reach: 40,
  line: [[21.153986, 105.488458], [21.153286, 105.489498], [21.153124, 105.489751], [21.152302, 105.490962]],
  lanes: [[1, 0, 321, 7.3, 9], [-1, 0, 321, -4.1, 9.2]],
  nomed: [-1, 1e4], strips: [[7.4, 122.9, 1.7, 2.7, { shut: 1 }], [122.9, 143.4, 1.7, 2.7, { open: 1 }], [143.4, 302, 1.7, 2.7, { shut: 1, head: [1, 0] }]],      // open at s 122.9-143.4 (red and white kerbs, round signs at both ends)
  drop: [[0.5, 171, 16.5, 34]],
  zone: [[0, 172, 12, 34], [11, 172, -30, -8.8]],
  widths: { 'Ngõ 291 Yên Thịnh Đường Phú Thịnh': 3 },
  clear: [[59.5, 65.5, 8, 16], [128, 137, 8, 16]],
  pave: [],
  rows: [
    // ---------------- left, north-east side, from the corner with its stacked bricks to the shed before no. 296
    { e: 16.4, d: 13.8, list: [
      [4.1, 10, 2, '#cfcabc', 'f', ['a', '#9a9790'], 'b', -1, '#6a4038'],
      [10.3, 17.4, 1, '#e4dec8', ['c', '#5f8a72'], ['a', '#8f8c86'], 'n', ['CƠ KHÍ · HÀN XÌ', 1.2, '#2450a8', '#e8462e', 3.35], '#7a8f80'],
      [17.6, 22.3, 1, '#d6d0c0', 'b', ['x', '#6a5644'], 'n', ['ĐIỆN NƯỚC DÂN DỤNG', 0.8, '#c8322c', '#ffffff', 2.5, 0.05, 0.86], 0],
      [22.6, 27.9, 1, '#c4b89c', ['t', '#8a4a3a'], ['w', '#5a4a3c'], 'n', -1, ['p', '#4c4a46', 2.4], 1],
      [28.6, 34.3, 1, '#c9c6bc', ['c', '#4a4c50'], 'o', 'n', ['ĐẠI LÝ TẠP HÓA', 0.95, '#f2b81e', '#c8281e', 2.6], 0],
      [34.6, 38.4, 2, '#e8e4d4', ['g', '#cfc6b0'], ['a', '#d8b84a'], 'w', -1, 0],
      [38.6, 42.4, 3, '#d4cec0', ['g', '#a8432e'], ['x', '#b8b09a'], 'b', -1, 0],
      [42.6, 47.2, 1, '#d8c894', ['g', '#4f7f68'], ['a', '#7f958a'], 'n', ['ĐIỆN NƯỚC DÂN DỤNG', 0.8, '#1f6a44', '#e8402c', 2.75], 0],
      // open terrace with plants under a red sheet roof
      [47.6, 53.4, 1, '#c89a6c', ['r', '#8a2a26'], ['x', '#b8ae94'], 'n', -1, '#8a5a44', { top: ['bars', '#5a4a44'], pots: 6 }],
      [53.6, 56.9, 1, '#cfcabc', ['b', '#8a9080'], ['x', '#b8b09c'], 'n', -1, 0],
      [57, 59.9, 1, '#c9c2b0', ['c', '#8a2a26'], ['x', '#b4ac98'], 'n', -1, '#7a2622'],
      [65.1, 69.1, 3, '#ebe8de', ['g', '#a8aaa8'], ['a', '#8a857c'], 'b', -1, 0, { rail: 'posts', flank: ['w', '#f0eee8'] }],
      [69.3, 74.2, 3, '#d8d4c2', 'f', ['x', '#5f5348'], 'b', -1, '#5f5a54', 1],
      [74.5, 77.4, 3, '#d9d6cc', ['m', '#5f9a90'], 'd', 'b', -1, 0, 1],
      // old low houses
      [77.6, 81.2, 1, '#b8aa8c', ['c', '#6f6e68'], ['w', '#5f5540'], 'n', -1, ['p', '#5a5c5c', 2.2]],
      [81.3, 87.2, 1, '#b8aa8c', ['c', '#66655f'], ['w', '#5f5540'], 'n', -1, ['p', '#5a5c5c', 2.2]],
      [92.2, 98.1, 2, '#c9bd98', 'f', 'o', 'f', [['ĐIỆN NƯỚC DÂN DỤNG', 0.85, '#f0c22a', '#1f3f9a', 2.75, 0.18, 1], ['ĐIỆN NƯỚC DÂN DỤNG', 0.85, '#2f6fb0', '#ffffff', 2.75, 0, 0.17]], ['p', '#5f6a64', 1.6]],
      [98.6, 103.8, 3, '#dcc07a', 'f', ['x', '#5f8a68'], ['f', '#3f7a68'], -1, ['p', '#4a4a48', 1.8]],
      [104.8, 110.5, 3, '#eeece6', 'f', ['x', '#8a93a4'], ['w', '#d8b890'], -1, '#8f8f8a'],
      [110.9, 115.6, 3, '#c98d82', ['g', '#7a3a2c'], 'o', 'b', -1, '#8a6a5a'],
      [116.2, 121.8, 1, '#8f7f6c', 'c', 'o', 'n', -1, ['p', '#4f5254', 2], 1],
      [122, 125.4, 1, '#a08870', 'm', 'o', 'n', -1, '#b0603a', 1],
      [135.2, 140, 1, '#e08a2a', ['c', '#8a857a'], ['a', '#8f8578'], 'n', ['BÚN · PHỞ · CHÁO', 0.7, '#f0a82a', '#c8281e', 2.7], 0],
      [140.2, 145.8, 1, '#a39a8c', ['c', '#7a5a50'], 'o', 'n', -1, ['p', '#8a6a60', 1.2]],
      [146.9, 151.2, 1, '#b8ac94', ['b', '#8a887c'], 'o', 'n', -1, ['p', '#6f8494', 1.6]],
      [151.4, 158.4, 1, '#b0aca0', ['c', '#5a6a64'], 'o', 'n', ['RỬA XE', 1.6, '#24262a', '#e8e0c8', 2.7], 0],
      [158.6, 162.1, 1, '#a89e8c', ['c', '#8a4a48'], 'n', 'n', -1, 0],
      [162.3, 167.4, 1, '#dcd6c6', ['k', '#8f887c'], ['a', '#6a5f54'], 'n', -1, ['p', '#9ab8ac', 2.4]],
    ] },
    { e: 16.4, d: 7.6, list: [[125.6, 129.8, 2, '#bdb8aa', ['r', '#7a3428'], 'g', 'b', [['ĐỒ CHO THÚ CƯNG', 0.9, '#cf2430', '#ffffff', 2.75], ['ĐỒ CHO THÚ CƯNG', 2.5, '#d83038', '#ffffff', 0.35, 0.82, 1]], '#a86a5a']] },
    // left: yellow house of three storeys with balusters and a many-sided hood, 3 m behind the others
    { e: 19.4, d: 12, list: [[87.4, 91.9, 3, '#e2cf96', ['g', '#d8c48e'], ['a', '#8f9088'], ['f', '#d9c690'], -1, ['p', '#6a6c6c', 2.6]]] },
    // ---------------- right, south-west side; from s 81.2 on there is no house: old trees over vacant ground beside a pond
    { e: -11.6, d: 9.6, list: [
      [11.2, 15.8, 1, '#3a3a3c', 'f', ['a', '#6f7f78'], 'n', ['CẮT TÓC NAM NỮ', 1.5, '#24262a', '#ffffff', 3], ['p', '#4a5a6a', 1], 0, { h: [4.7, 3], flank: ['n', '#b8b0a0'] }],
      [16.2, 18.8, 1, '#c4c0b4', 'c', ['a', '#5f5a54'], 'n', -1, '#6a6c6a'],
      [18.9, 22.6, 1, '#c4c0b4', 'c', ['a', '#5f5a54'], 'n', -1, '#6a6c6a'],
      [22.8, 28.6, 3, '#ddd0a4', ['g', '#c9b88a'], ['a', '#7a6654'], 'f', -1, 0],
      [33.6, 38, 1, '#dedcd2', ['c', '#7a6a5c'], ['a', '#6f5a48'], 'n', -1, 0],
      [38.2, 44.6, 2, '#6fb4a8', ['g', '#54483f'], ['a', '#9a8a70'], ['b', '#dfe8e0'], -1, ['p', '#8a7a66', 1.4]],
      [45, 48.8, 1, '#cfc8b4', ['c', '#7f9080'], ['x', '#5f8f74'], 'n', [['IN ẤN · QUẢNG CÁO', 2.4, '#f0d020', '#c8281e', 0.7, 0.02, 0.26], ['IN ẤN · QUẢNG CÁO', 2.4, '#f0d020', '#c8281e', 0.7, 0.74, 0.98]], '#7f8a80'],
      [49.1, 52.8, 1, '#c9c4b4', ['c', '#8a5a54'], ['c', '#cfcabb'], 'n', -1, 0],
      [53.8, 57.6, 2, '#e2d6a8', 'f', ['x', '#5f8a74'], 'w', -1, ['p', '#8a8c88', 1.6]],
      [57.7, 62.6, 3, '#dcd2b2', ['g', '#c4b890'], ['x', '#5f8a74'], 'f', -1, ['p', '#6f7270', 1.8]],
      [62.8, 65.9, 1, '#b8b0a0', 'c', 'o', 'n', ['QUÁN ĂN', 1, '#2a5a94', '#f4ecd0', 2.7], ['p', '#5f7f98', 1.8]],
      [66, 69.4, 1, '#b8b4a8', 'c', ['a', '#6a625a'], 'n', -1, ['p', '#7f94a4', 2.4]],
      [69.6, 74, 1, '#c4c0b4', 'c', 'g', 'n', [['CẮT TÓC NAM NỮ', 1.5, '#dc3c50', '#f4e04a', 3.1], ['CẮT TÓC NAM NỮ', 0.42, '#24262a', '#ffffff', 2.62]], ['p', '#c9bf98', 1.9]],
      [74.2, 81.1, 2, '#a9bccc', ['g', '#a8483a'], ['a', '#a8a59c'], 'w', -1, '#8a4a40'],
    ] },
    // the turquoise house's neighbours in the second row are not known
  ],
  known: [],
  boxes: [
    // left: stacks of bricks behind the traffic sign at the corner, two sign posts
    ...[[1.7, 0.5], [2.9, 0.5]].map(([s, h]) => [s, 15.4, h, 0.5, 0, 1.55, '#9a5a44', 1]), post(0.9, 13.4, 2.6, '#d8d4cc', 0.04), [0.9, 13.36, 0.3, 0.02, 2, 2.6, '#c8282c', 0], post(2.4, 13.6, 1.9, '#8a5a44', 0.04), [2.4, 13.55, 0.5, 0.02, 1.4, 1.9, '#3a5a8a', 0],
    // left: small stalls under an umbrella and pots
    [24.4, 13.8, 1.15, 1.15, 2, 2.14, '#8a7a6c', 0], [24.4, 13.8, 0.03, 0.03, 0, 2, '#8f9498', 0], [23.2, 13.9, 0.5, 0.35, 0.3, 0.9, '#d8c060', 1], [29.6, 15.9, 0.35, 0.35, 0, 1, '#d83a30', 1], [31.2, 15.8, 0.5, 0.3, 0, 1.2, '#c8c4b0', 1], [32.6, 15.8, 0.7, 0.3, 0, 1.1, '#a8b8b4', 1], cabinet(34.2, 15.6, '#a8b0b0'),
    // left: red tiles of the forecourt, tubs with palms and shrubs before the house with the red roof
    [31.4, 13.9, 3, 1.9, 0, 0.045, '#a8503c', 0], [36.6, 13.9, 2.1, 1.9, 0, 0.046, '#9a4434', 0], ...pots(47.8, 53, 15.6, 0.65), ...shrubs(49.6, 53, 15.6, 0.65),
    // left: gate of the communal house over the lane: lattice posts, red board, flags
    ...[60.7, 64.2].flatMap(s => [[s, 14.8, 0.42, 0.42, 0, 0.5, '#b8b4aa', 1], [s, 14.8, 0.22, 0.16, 0.5, 3.9, '#c4c2ba', 1]]), [62.4, 14.8, 2.5, 0.07, 3.75, 4.7, '#c02a34', 0], [62.4, 14.72, 1.7, 0.01, 4.05, 4.4, '#e8c24a', 0], ...['#e8c02a', '#d8302c', '#e8c02a', '#d8302c', '#e8c02a', '#7a3a7a'].flatMap((c, i) => [[60.7 + i * 0.7, 14.8, 0.015, 0.015, 4.7, 6, '#b8a040', 0], [60.85 + i * 0.7, 14.8, 0.15, 0.01, 5.1, 6, c, 0]]), post(58.4, 13, 0.95, '#d8322c', 0.05), post(60.2, 14.2, 8.2, '#7f7c74', 0.14),
    // left: rows of white tubs with shrubs before the old low houses
    ...pots(77.6, 87.6, 14.6), ...shrubs(77.9, 87.6, 14.6), ...pots(87.8, 91.6, 14.8), ...shrubs(88, 91.4, 14.8),
    // left: glass case and upright boards of the hardware shop, lanterns, bamboo baskets, cages, barrels
    [93.2, 15.2, 0.9, 0.35, 0, 1.15, '#b8d0dc', 1], [91.9, 15.4, 0.35, 0.03, 1.5, 2.8, '#eeeae0', 0], ...[99.6, 101.6, 103.2].map(s => [s, 14.7, 0.22, 0.22, 2.1, 2.55, '#b0563a', 0]), cage(103.6, 14.8, 1.7, '#5a4a40'), cage(104.6, 15, 1.4, '#4a4640'), ...[105.6, 106.6, 107.7].map(s => cage(s, 15.2, 0.9)), ...[111.4, 112.4, 113.6, 114.6].map((s, i) => cage(s, 14.9, 0.8 + i % 2 * 0.6, '#a8947a')), ...[112, 113.2, 114.4].map(s => [s, 15.4, 0.4, 0.3, 2.3, 2.7, '#b89a6a', 0]),
    ...[117.4, 118, 118.6].map(s => cage(s, 15, 1.1, '#3f9a4a')), ...[119.6, 120.4, 121.2, 122.4].map(s => cage(s, 14.9, 1, '#7f827c')), [124.6, 15, 0.7, 0.5, 0, 0.6, '#7a5aa0', 1], cage(127.4, 14.8, 1.2, '#6f726c'), cage(128, 14.6, 1.1, '#5f625c'), post(130.6, 14.9, 2.6, '#c83030', 0.05), post(134.4, 13.4, 0.55, '#d84038', 0.1),
    // left: old wall beside the lane, pole with loudspeakers
    post(134.7, 14.6, 8.4, '#5f5c54', 0.13), [134.2, 14.6, 0.35, 0.22, 7.8, 8.25, '#c4c6c4', 0], [135.3, 14.6, 0.35, 0.22, 7.8, 8.25, '#c4c6c4', 0], [134.7, 14.45, 0.25, 0.14, 2.6, 3.3, '#c4c4bc', 0],
    // left: tables of the eating house, upright board at the tree, steel gate of the car wash, stacked bags, pole
    [143.2, 14.6, 0.7, 0.4, 0, 0.6, '#5a6a8a', 1], ...bikes(144.4, 146, 14.4), [147.4, 13.9, 0.05, 0.35, 0.3, 2.3, '#e8c83a', 0], ...bikes(149, 150.6, 14.6), [157.2, 16.1, 1.1, 0.04, 0.15, 2.5, '#d0d2d0', 1], [160.6, 15.4, 1, 0.45, 0, 0.75, '#6a5a50', 1], [163, 14.9, 1.1, 0.6, 0, 0.5, '#a8a8a4', 2], post(166.4, 14.2, 8.4, '#6a675f', 0.13),
    // stone tablet on a red-brown foot in the planted strip, seen along the street
    [65.8, 1.7, 1.1, 1, 0, 0.45, '#9a5a48', 1], [65.8, 1.7, 0.75, 0.8, 0.45, 0.95, '#a8644f', 1], [65.8, 1.7, 0.08, 0.72, 0.95, 2.3, '#b9b8b0', 1], [65.8, 1.7, 0.08, 0.5, 2.3, 2.5, '#b9b8b0', 0],
    // right: blue board whose words could not be read
    [35.8, -11.45, 2.2, 0.05, 2.75, 3.9, '#2a68b4', 0], [35.8, -11.39, 1.8, 0.01, 3.1, 3.5, '#dfe6ee', 0],
    // right: things on the pavement
    ...bikes(55.4, 58, -10.4), ...bikes(63.2, 68.6, -10.2), [71.9, -10, 0.5, 0.4, 0, 0.5, '#2a5ab0', 1], [79.4, -10.6, 0.9, 0.12, 0.45, 0.85, '#d86a4a', 1],
    // right: pole with a small blue sign where the trees begin, rubble at their foot, power poles
    post(85.9, -9.8, 7.8, '#a4a196', 0.14), [86.3, -9.75, 0.35, 0.02, 1.9, 2.4, '#2a56b0', 0], ...[[93, 2.6], [101, 2.2], [109, 2.4], [117, 1.8]].map(([s, l], i) => [s, -11.4, l, 0.8, 0, 0.55, ['#8f8a80', '#7f7a70', '#9a968c', '#a49e92'][i], 2]), post(142.2, -10.4, 7.8, '#a4a196', 0.14),
    // right: lean-to of black, white and grey sheets under the big trees with a heap of stones before it, dirt track beside it
    [120.9, -11.6, 0.9, 0.06, 0, 2.1, '#4c4a42', 1], [124.3, -11.6, 2.4, 0.06, 0, 2, '#54555a', 1], [128.6, -11.6, 1.9, 0.06, 0, 2.05, '#d4d4d0', 1], [131.8, -11.6, 1.3, 0.06, 0, 2.1, '#3a3c40', 1], [133.6, -12.4, 0.8, 0.05, 0.2, 2.2, '#a8aaa4', 1], [127.6, -13.8, 6.6, 2.2, 2.25, 2.35, '#7a5a4a', 0], [133, -12.6, 1.8, 1.2, 2.5, 2.62, '#a89a7c', 0], [124.4, -10.2, 2.1, 0.8, 0, 0.75, '#b0a896', 2], [120.2, -10.4, 0.9, 0.2, 0, 0.3, '#7a6450', 1],
    ...[88.6, 95, 101.6].map(s => [s, -9.2, 0.5, 0.3, 0, 0.2, '#8a857a', 0]),
  ].flatMap(b => Array.isArray(b[0]) ? b : [b]),
  fence: [],
  // left: old "sấu" with closed crowns and one feathery tree; right: sấu before the shops, then very big old trees; from s 168 on guessed after the satellite picture ("đoán")
  trees: { size: 1.42, rows: [
    ...[6.8, 11.8, 21.4, 30.7].map(s => [13.4, 9, s, s, 'sau']), [13.3, 9, 38.4, 38.4, 'muong'], [14.2, 9, 65.4, 65.4, 'nhan'], ...[71, 80.6, 92.3, 98.3, 104.2, 111.2].map(s => [13.5, 9, s, s, 'sau']), ...[120, 126.9, 140.2, 148.7].map(s => [13.4, 9, s, s, 'sau']),
    ...[13.4, 21.6, 51.6, 61.6].map(s => [-10, 9, s, s, 'sau']), [-13, 9, 90, 118, 'xacu'], [-18, 10, 86, 134, 'xacu'], [-13.6, 9, 126.6, 133, 'xacu'], [-13, 8.5, 146, 167, 'xacu'], [-19, 10, 144, 167, 'xacu'], [-12.2, 6, 90, 116, 'bui'], [-11.6, 6, 146, 167, 'bui'], [-12, 9, 144.9, 144.9, 'cau'],
  ], gaps: [] },
  palms: [14.9, 27.4, 37, 49.2, 60, 71.8, 84.4, 94.6, 105.5, 115.5, 146.6, 159.7, 172.7, 183.9, 192.4, 203.8, 217, 229.1, 239.2, 248.6, 262, 274, 285.7, 294, 306].map(s => [s, 1.7]),
};
void gate;
