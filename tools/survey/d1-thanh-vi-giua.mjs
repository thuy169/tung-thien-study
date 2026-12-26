// Phố Thanh Vị, middle part (PDF 6A-05): both sides round the white hotel, noted by eye in Street View. Only what was seen is written down; no picture is copied.
// s = metres along the line from west to east, e = metres to the side, + = left (north). Google car May 2026, places 10-20 m apart from s 45 to 147; the yard at 152-163 also in a visitor's picture of December 2023.
// The photograph in the PDF belongs to that visitor's drive, whose places are about 82 m off: the picture shown at s 48 was taken at s 130, just east of the hotel. The strip in the middle, dug up in it, is planted now: two clipped hedges and small bushes.
// The mapped outlines lean with the satellite picture (north side 3 m too close to the road, south side 3 m too far): the houses stand here where the car pictures put them (front 17 m north, 19.3 m south of the middle). Widths good to about 0.5 m, at 80-106 south to 1 m.
// Last 1 = look guessed (behind crowns). Round 2 added s 0-24 (south), 0-31 (north) and 160-275 on both sides from the same car pictures; the line ends at s 275, where d2-thanh-vi-dong.mjs begins.
import { rails, gate, wall, fence, globeLamp } from '../survey-kit.mjs';
const T = (s, e, k = 'sau', z = 1) => [s, e, k, z], W = '#ece8de';
export default {
  name: 'Phố Thanh Vị', len: 275,
  line: [[21.113030,105.4756],[21.113025,105.47585],[21.113065,105.4765],[21.113118,105.4768],[21.113176,105.47709],[21.113230,105.47738],[21.113295,105.47765],[21.113508,105.478175]],
  drop: [[1, 30, 11, 34], [30, 162, 11, 45], [162, 275, 11, 31], [234, 251, 30, 48], [1, 180, -46, -11], [180, 262, -44, -11]],
  lanes: [[1, 0, 222, 6, 9.2], [-1, 0, 222, -7, 11.2], [1, 222, 275, 7.6, 10.2], [-1, 222, 275, -5.6, 10.6]],
  med: [[0, 72, 0, 2.6], [74, 222, 0, 2.6], [222, 274, 1, 2.6]],
  zone: [[0, 162, 9.6, 46], [162, 275, 9.6, 32], [0, 262, -46, -9.6]],
  pave: [[0, 100, 10.7, 17], [117, 186, 10.7, 15.4], [191, 237, 11.4, 16.2], [242, 275, 12.8, 16.2], [0, 200, -19.3, -12.7], [200, 262, -17.2, -11.2]],
  rows: [
    // north side, west of the hotel: small houses, the old ochre row with arched doors, sheds
    { e: 17, d: 15, list: [
      [31, 39.6, 2, '#a9abaa', ['c', '#6f757a'], ['x', '#c4c6c4'], 'w', -1, 0], [40, 46.4, 2, '#cfc3a6', ['r', '#7a2426'], ['a', '#2c2f32'], 'b', -1, 0], [46.7, 50.9, 3, '#dbe6ec', 'f', ['x', '#c6c8c6'], 'w', ['SƠN NƯỚC', 1.7, '#d3202a', '#fff'], 0, { flank: 'p' }],
      [56.2, 61.5, 2, '#b39a72', 'f', ['a', '#33507e'], 'b', -1, 0], [61.6, 67.4, 2, '#b8a07a', 'f', ['v', '#26282a'], ['f', '#8a6a4a'], -1, 0], [67.5, 73.6, 2, '#bda684', 'f', ['v', '#dcd8cc'], 'b', -1, 0], [73.9, 78.9, 1, '#8c6c58', ['c', '#7a5c4c'], ['a', '#64362e'], 'n', -1, 0], [79.1, 84.2, 2, '#c6c4bc', 'f', ['a', '#2a2c2e'], 'n', -1, 0, 1],
    ] },
    { e: 24, d: 11, list: [[84.6, 90.2, 2, '#8f9192', 'f', 'n', 'n', -1, 0, { flank: 'c' }]] },
    // round 2: the old house west of the row; from the lane at 188 on: stone front with a brown gate, garage, white shop, modern house of glass, tin shed, glass house, villas
    { e: 16.4, d: 12, list: [[16.4, 20.4, 2, '#d2c096', ['r', '#7a2a30'], 'g', ['b', '#5f8a74'], ['THỜI TRANG MAI', 1.2, '#dfe0de', '#2a2a30'], 0, { flank: 'c', rail: ['posts', '#e4dcc4'], top: ['posts', '#e4dcc4'] }]] },
    { e: 15.6, d: 11, list: [
      [160.4, 162.9, 1, '#9a7a62', 'f', 'n', 'n', -1, 0], [163.1, 167.5, 1, '#b8b2a8', 'f', ['a', '#6a5a50'], 'n', -1, '#8fa098'], [167.7, 174.3, 1, '#cfcac0', 'f', ['x', '#d2ccb0'], 'n', -1, '#8fa098'], [174.5, 180.1, 1, '#b4aea6', 'f', ['a', '#a8a49a'], 'n', [['MỸ PHẨM', 1.5, '#e4ece4', '#2f8a5a', 3.6], ['MỸ PHẨM', 0.6, '#4a9a50', '#fff', 2.9]], 0], [180.3, 185.6, 3, '#e4e4e0', ['f', '#8a9aa0'], ['a', '#4a4038'], ['bw', '#2f3a44'], -1, 0, { flank: 'p', rail: ['posts', '#d8dcdc'] }],
    ] },
    { e: 24, d: 10, list: [[165, 171, 3, '#dfe4e4', 'f', 'd', ['b', '#6a4a40'], -1, 0, { ac: 1 }], [171.6, 175.6, 2, '#c4d2da', ['h', '#7a4a4c'], 'n', 'n', -1, 0], [175.8, 181.4, 2, '#e4e4e2', ['g', '#dcdcd8'], 'n', ['w', '#3a4a58'], -1, 0], [200.4, 205.6, 3, '#d2ccc0', ['r', '#b8604a'], 'n', ['b', '#dfe0dc'], -1, 0, { flank: 'c' }]] },
    { e: 16.4, d: 11, list: [
      [204.6, 210.6, 1, '#a89a80', ['c', '#c8584a'], ['a', '#8a7f70'], 'n', -1, 0], [210.6, 214.3, 1, '#8a5a50', ['c', '#8a3a34'], ['a', '#6a4038'], 'n', -1, 0], [214.6, 219.5, 3, '#e4e6e4', 'f', ['x', '#d8d0c0'], ['g', '#2f6a78'], -1, 0, { flank: 'p' }], [219.7, 224.5, 2, '#cfccc4', 'f', 'g', ['b', '#8f9a8a'], ['THỜI TRANG MAI', 1.7, '#e4e8ec', '#2a4a7a', 3.4], '#b8c0bc'], [224.7, 228.9, 1, '#dcd8ce', 'f', ['a', '#6a6660'], 'n', -1, 0],
      [229.2, 232.2, 1, '#a85a40', 'f', ['a', '#2f2a28'], 'n', -1, 0], [232.4, 234.6, 1, '#d8d4ca', 'f', ['a', '#5a5650'], 'n', -1, 0], [234.8, 237, 1, '#c8c0b0', 'f', ['a', '#7a2a30'], 'n', -1, 0], [242.5, 248.8, 1, '#e8e6e0', 'f', ['x', '#dcd4b8'], 'n', -1, 0],
    ] },
    { e: 23, d: 23, list: [[242.8, 249.6, 4, '#e6e4de', 'f', 'd', ['b', '#8a5a48'], -1, 0, { flank: 'p' }]] }, { e: 33.5, d: 10, list: [[251.6, 259, 2, '#e8e0d4', ['h', '#c0603c'], 'd', ['w', '#7a4a38'], -1, 0]] },
    // hotel: nine storeys, white and richly moulded, a glass strip up the middle, porch on pillars
    { e: 21.6, d: 16, list: [[100.6, 119.4, 9, W, 'f', ['v', '#5a4a40'], 'c', -1, 0, { flank: 'p' }]] },
    // twin villa: cream, steep brown-red gables to the street, dark red shutters
    { e: 23.4, d: 15.5, list: [[130.4, 137.8, 2, '#ecdcb6', ['g', '#a8432c'], ['w', '#6a2c24'], ['s', '#8a3430'], -1, 0], [143.9, 151.2, 2, '#ecdcb6', ['g', '#a8432c'], ['w', '#6a2c24'], ['s', '#7a5a70'], -1, 0]] },
    { e: 23, d: 12, list: [[153.4, 158, 2, '#e8e2d4', ['t', '#a83a2c'], 'd', 'w', -1, 0, 1]] },
    // south side, from west to east
    { e: -19.3, d: 16, list: [
      [5.2, 10.4, 1, '#a07458', ['b', '#8f8a7c'], 'w', 'n', -1, 0], [11, 17.6, 1, '#e4e4e0', 'f', ['x', '#b8bcb4'], 'n', -1, 0, { flank: 'p' }], [17.8, 23.8, 2, '#c89a5a', 'f', ['v', '#5a4a3c'], 'b', -1, 0],
      [24.6, 29.3, 2, '#d8d2c4', 'f', ['a', '#4f6f60'], 'b', -1, '#4a7a62'], [29.5, 36.1, 2, '#e6e8e8', 'f', ['x', '#b9b4a6'], ['g', '#3a4a58'], -1, 0], [36.3, 41.8, 2, '#d9d2c0', ['g', '#b0a894'], ['a', '#9a8468'], ['b', '#8a3a30'], -1, '#3f7a6a', { rail: ['posts', '#cfc6b4'] }],
      [42, 47.5, 2, '#eceae4', ['g', '#8a5a4a'], ['x', '#cdbf94'], ['b', '#5a4a44'], -1, 0, { rail: ['posts', '#e4e2da'] }], [47.7, 53.1, 3, '#d8d2d0', 'f', ['x', '#a8b0a2'], ['w', '#8a4a30'], -1, 0], [53.3, 58.3, 3, '#d9cdb0', ['g', '#9a8a70'], ['x', '#9fb0a4'], ['w', '#1f6a50'], -1, '#6fa49a'],
      [58.5, 63.9, 1, '#b4c8d8', 'f', 'd', 'n', -1, 0], [64.1, 69.5, 3, '#a9cbe4', 'f', ['x', '#d8c0a0'], 'b', -1, 0, { flank: 'p', rail: ['bars', '#8fa0ac'] }], [69.7, 73.8, 1, '#eceae2', ['f', '#5a5048'], ['a', '#8a7462'], 'n', -1, 0], [74, 79.7, 2, '#dcd8ce', ['g', '#8a4a44'], ['a', '#a49684'], 'f', -1, 0],
      [79.9, 83.9, 2, '#eadfdc', 'f', ['a', '#7a5a48'], ['w', '#7a2f34'], -1, ['p', '#8a4038', 1.6]], [84.1, 89.5, 3, '#8f9a90', ['r', '#5f9aa8'], ['g', '#2f3432'], ['w', '#2f9a4a'], -1, ['s', '#2f7a58', 1.6], { top: ['bars', '#2f7a4a'], pots: 4 }], [89.7, 94.6, 2, '#e4b070', ['g', '#c9b08a'], ['c', '#2f6a50'], 'b', -1, 0],
      [94.8, 100.7, 2, '#d8bd92', ['a', '#7a4a44'], ['x', '#a9a294'], ['b', '#8a4a34'], -1, ['p', '#6fa0b8', 1.8], { rail: ['posts', '#d8c49a'] }], [100.9, 105.9, 3, '#dfb6a4', ['g', '#c9a48e'], 'g', 'bw', ['TRÀ SỮA', 0.8, '#2f7a58', '#f2e6d0'], 0, { rail: ['wall', '#dfae98'] }],
      [113.6, 117.5, 2, '#dcb45e', ['g', '#c08a4a'], ['f', '#8f9498'], 'f', -1, 0], [117.7, 122.7, 3, '#e8e4d8', ['h', '#2f6258'], ['x', '#d8d4ca'], 'b', -1, ['p', '#2f6fb0', 1.4], { rail: ['posts', '#dcd8cc'] }], [122.9, 128.6, 1, '#b2b4b2', 'f', ['a', '#b8ae9c'], 'n', -1, 0], [128.8, 133.6, 1, '#bcd0be', 'f', ['c', '#3f7a58'], 'n', -1, 0],
      [133.9, 139.8, 2, '#dcbf7c', ['g', '#c9a868'], 'o', ['s', '#6a8a86'], ['GIẶT LÀ', 0.9, '#1f4a3a', '#f0e8c8'], 0], [140, 144.5, 3, '#c2cbd2', 'f', ['c', '#6f9478'], ['b', '#b4785a'], -1, 0, { flank: 'p' }], [144.7, 148.8, 1, '#dcb49e', 'f', 'h', 'n', -1, 0],
      [163.6, 178.6, 1, '#d9cba6', 'f', ['g', '#9a5a34'], 'n', -1, 0],
    ] },
    // round 2, from the clump of trees to the yellow factory gate and on to the end of the line
    { e: -18.4, d: 14, list: [[184.8, 189.9, 1, '#e2e0da', 'f', ['a', '#3a3432'], 'n', -1, 0], [190.1, 195.1, 1, '#d8d4c8', ['h', '#8a8a80'], ['a', '#dfe2e4'], 'n', -1, '#6fa088'], [195.3, 199.8, 1, '#d8c89c', 'f', ['a', '#c8c0a8'], 'n', -1, 0], [200, 203.8, 1, '#5a4238', 'f', ['a', '#a89c80'], 'b', -1, 0]] }, { e: -27, d: 11, list: [[192.6, 198.2, 3, '#d8c89c', 'f', 'd', ['s', '#2f5f8e'], -1, 0, { flank: 'p' }]] },
    { e: -17, d: 14, list: [
      [206, 210, 2, '#d2bf94', 'f', ['a', '#6f6a64'], ['b', '#b89a6c'], -1, 0], [210.2, 214.3, 3, '#dcb87c', ['g', '#a8684a'], ['a', '#b8b4a8'], ['c', '#b8784a'], -1, 0], [214.5, 218.7, 1, '#cfcdc6', 'f', ['a', '#6f9a80'], 'n', -1, 0], [218.9, 223.4, 1, '#d8bc80', ['l', '#5a7a6a'], ['a', '#2f5a4a'], 'n', ['CÔNG TY', 0.9, '#d8b83a', '#b8402c'], 0], [223.6, 227.8, 1, '#d2ae68', 'f', ['a', '#7a7e84'], 'n', -1, 0], [228, 233.6, 2, '#d8cba8', 'f', ['a', '#6a4a3e'], 'w', -1, '#6fa088'],
      [243.8, 249.8, 1, '#5a3a34', 'f', ['x', '#b8b098'], 'n', ['CÔNG TY', 0.8, '#5a3a34', '#8fc8c0'], 0], [250, 254.3, 3, '#d8bcb0', ['g', '#8a5a50'], ['a', '#5f9a80'], ['b', '#d8c8bc'], -1, 0, { ac: 1 }], [254.5, 258.2, 1, '#8a7a60', 'f', ['a', '#c8bc94'], 'n', -1, 0],
    ] }, { e: -20, d: 13, list: [[244, 249.4, 5, '#e6e8ea', 'f', 'd', ['g', '#5a7a88'], -1, 0, { flank: 'p' }]] }, { e: -25, d: 18, list: [[230.4, 243.4, 1, '#c8c4b4', ['l', '#8a968c'], 'n', 'n', -1, 0]] },
    // narrow upper parts that stand back behind their one-storey fronts
    { e: -19.3, d: 3.9, list: [[106.1, 111.4, 1, '#b8b0a0', 'f', ['a', '#c0ad8a'], 'n', -1, 0]] },
    { e: -23.4, d: 12, list: [[106.6, 110.2, 4, '#dfe4e4', 'f', 'd', 'w', -1, 0, { flank: 'p' }], [123, 126.6, 3, '#b4b0a8', ['g', '#8a5a44'], 'd', ['c', '#9a9488'], -1, 0]] },
  ],
  known: [],
  boxes: [
    // hotel: porch, glass strip, steps; west of it a garden with a low kerb
    ...[104.4, 113.8].map(s => [s, 17.1, 0.55, 0.55, 0, 5.4, '#dcd4c6', 1]), [109.1, 19.2, 5.4, 2.6, 5.4, 6.9, W, 0], [109.1, 19.2, 5.7, 2.9, 6.9, 7.1, '#dcd6c8', 0], [109.1, 20.6, 3.6, 0.9, 0, 1.1, '#b8a48e', 1], [110, 21.3, 1.5, 0.3, 13.5, 27.6, '#33505e', 0], ...[-0.75, 0.75].map(d => [110 + d, 20.98, 0.05, 0.03, 13.5, 27.6, '#1f3038', 0]), [110, 21.2, 2, 0.45, 27.6, 28.3, W, 0], [110, 21.2, 4.6, 0.5, 9.9, 10.6, W, 0], ...wall(85, 99.8, 16.8, 0.45, '#b8b2a4', '#c4beb0'),
    // villas: white pillars with little tiled caps, low wall with rails, golden gate
    ...rails(118.6, 138.8, 17.2, { post: W, plinth: '#e4dfd2', bar: '#d6d0c0', ph: 0.75, h: 2.1, step: 4.4, gap: 0.4, w: 0.28 }), ...[118.6, 122.6, 126.7, 130.7, 134.8, 138.8].map(s => [s, 17.2, 0.42, 0.42, 2.18, 2.45, '#b4482c', 0]), ...gate(139.2, 143.9, 17.2, { post: W, h: 2.5, w: 0.4, leaf: '#c8a44a', lh: 2.2, open: false, cap: '#b4482c' }),
    ...rails(144.4, 152.8, 17.2, { post: W, plinth: '#e4dfd2', bar: '#5a5a56', ph: 0.75, h: 2.1, step: 4.2, gap: 0.4, w: 0.28 }), ...wall(153, 161.6, 17.2, 1.8, '#e6e2d8', '#cfcabc'),
    // sign of the paint shop on the pavement, golden gate beside the pinkish old house, low walls of the yard under the trees, pots on the pavement
    [52.6, 16.8, 0.6, 0.05, 0.2, 2, '#e0c03a', 0], ...gate(149, 151.6, -19.3, { post: '#d8b46a', h: 2.3, w: 0.18, leaf: '#c8a24a', lh: 2, open: false }), ...wall(152, 163.4, -26, 1.5, '#dccb9e', '#c8b88c'), [112.5, -19.4, 1, 0.12, 0, 2.2, '#9a8a72', 1],
    ...[27, 44, 62, 72.5, 77, 87, 96.8, 98, 109, 125, 131, 143].flatMap(s => [[s, -17.6, 0.28, 0.28, 0, 0.42, '#a8603c', 1], [s, -17.6, 0.42, 0.42, 0.42, 1.25, '#4f7f3a', 0]]),
    // round 2: green shed and picket fence before the banana garden, white wall and gate at 194, stone fence with a rusty red gate, tin shed under fibro sheets, green sheets, yellow gates of the works yard
    [14, 18.4, 1.7, 1.6, 0, 2.6, '#2f6a50', 1], ...fence('site', 20.8, 28.4, 16.6, { h: 1.5, col: '#8a7f6c' }), ...fence('site', 1.7, 5, -19.2, { h: 2, col: '#5f8a72' }), ...gate(193, 196.4, 15.6, { post: '#e4e2da', h: 2.7, w: 0.35, leaf: '#e0dcd0', lh: 2.3, open: false }), ...wall(196.8, 204.2, 15.6, 1.7, '#e4e2da', '#a89c80'), [191.6, 15.6, 1, 0.05, 0.05, 2.3, '#a89880', 1],
    [237.3, 23, 0.1, 6, 0, 2.6, '#dcdad4', 1], ...gate(249.8, 253.6, 16.4, { post: '#a8927c', h: 2.5, w: 0.3, leaf: '#a8583c', lh: 2.2, open: false }), ...rails(253.9, 257.8, 16.4, { post: '#a8927c', plinth: '#8a8478', bar: '#c8a060', ph: 0.9, h: 2.1, step: 2, gap: 0.3, w: 0.25 }), [262.8, 21, 4.8, 4.6, 2.9, 3.05, '#8f928c', 0], ...[258.4, 262.8, 267.2].map(s => [s, 16.7, 0.08, 0.08, 0, 2.9, '#6a6a66', 1]), [262.8, 25.4, 4.8, 0.08, 0, 2.9, '#7a766c', 1], ...wall(268, 270.6, 16.6, 2.6, '#a8a49a', '#98948a'), ...fence('site', 270.8, 274.6, 16.6, { h: 2.4, col: '#2f5a48' }),
    ...rails(234, 238.6, -16.8, { post: '#e0a82a', plinth: '#dcd8cc', bar: '#dca02a', ph: 0.7, h: 2.7, step: 2.3, gap: 0.2, w: 0.14 }), ...gate(238.8, 243.4, -16.8, { post: '#e0a82a', h: 2.9, w: 0.2, leaf: '#dca02a', lh: 2.6, open: false }), ...fence('rail', 204, 205.8, -17.2, { h: 1.5, col: '#cfc49c' }), ...wall(258.4, 260.8, -17, 1.9, '#b8b0a4', '#a0988c'),
    ...[8, 38, 68, 98, 128, 158, 188].flatMap(s => globeLamp(s, 0, undefined, undefined, { round: true })), ...globeLamp(218, 0.4, undefined, undefined, { round: true }), ...globeLamp(247, 1.4, undefined, undefined, { round: true }),
  ],
  fence: [],
  trees: { size: 1, rows: [], gaps: [] },
  // single trees where they were seen: the tall ones in the north (12-14 m), the clump in the yard at 152-163 (10-12 m)
  plants: [
    T(33, 12.6, 'sau', 1.1), T(47, 12.6, 'sau', 1.15), T(61.9, 12.6, 'sau', 1.95), T(69.6, 12.6, 'sau', 2), T(82.7, 12.6, 'sau', 1.7), T(88.8, 12.6, 'sau', 1.4), T(96.5, 14.5, 'nhan', 0.6), T(150.4, 13, 'sau', 1.6), T(159, 13, 'sau', 1.6), T(172.7, 12.8, 'sau', 1.35), T(191.4, 13, 'banglang', 1.1), T(202.2, 13, 'sau', 0.95), T(226.2, 13.6, 'sau', 1.25), T(247.8, 13.6, 'nhan', 0.9), T(260.5, 13.6, 'sau', 1.3), T(12.6, 13, 'sau', 0.9), T(28.8, 13, 'sau', 1.2), ...[3, 6.5, 9.5].map((s, i) => T(s, 17.5 + i, 'bui', 1.5)), ...[4, 8, 11].map(s => T(s, 23, 'nhan', 1)), ...[22.4, 25, 27.6].map(s => T(s, 19.4, 'chuoi', 1.1)), ...[197.6, 200, 202.6].map(s => T(s, 21, 'nhan', 1.3)), T(212.4, 26, 'nhan', 1.2),
    ...[87.5, 90.5, 93.5, 97].map((s, i) => T(s, 19.5 + (i % 2) * 2.5, 'bui', 1.1)), ...[121, 124.5, 128, 133, 146.5].map(s => T(s, 16.2, 'bui', 0.7)),
    T(29.3, -15.4, 'sau', 1.1), T(42, -15.4, 'sau', 1.05), T(53.2, -15.4, 'sau', 1.6), T(64.4, -15.4, 'nhan', 0.8), T(79.4, -15.4, 'sau', 1.4), T(91.9, -15.4, 'sau', 1.4), T(100.4, -15.4, 'sau', 1.65), T(113.6, -15.4, 'sau', 1.65), T(129, -15.4, 'sau', 1.1), T(145.6, -15.4, 'sau', 1.2),
    T(153.6, -20.5, 'xacu', 1.7), T(157, -17.2, 'xacu', 1.9), T(161, -21, 'xacu', 1.8), T(155.5, -24, 'xacu', 1.5), T(170, -15.2, 'sau', 1.4), T(186.9, -15, 'xacu', 1.8), T(192.4, -16, 'xacu', 1.1), ...[[201.2, 1.35], [202.8, 1.5], [215.4, 1.35], [228.3, 1.6], [237.9, 1.35], [261.4, 1.3], [267.4, 1.4]].map(([s, z]) => T(s, -14, 'sau', z)), T(250, -13.8, 'nhan', 1.05),
  ],
  palms: [],
};
