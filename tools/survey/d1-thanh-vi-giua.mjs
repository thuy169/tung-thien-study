// Phố Thanh Vị, middle part (PDF 6A-05): both sides round the white hotel, noted by eye in Street View. Only what was seen is written down; no picture is copied.
// s = metres along the line from west to east, e = metres to the side, + = left (north). Google car May 2026, places 10-20 m apart from s 45 to 147; the yard at 152-163 also in a visitor's picture of December 2023.
// The photograph in the PDF belongs to that visitor's drive, whose places are about 82 m off: the picture shown at s 48 was taken at s 130, just east of the hotel. The strip in the middle, dug up in it, is planted now: two clipped hedges and small bushes.
// The mapped outlines lean with the satellite picture (north side 3 m too close to the road, south side 3 m too far): the houses stand here where the car pictures put them (front 17 m north, 19.3 m south of the middle). Widths good to about 0.5 m, at 80-106 south to 1 m.
// Last 1 = look guessed (behind crowns). West of s 24 (south) and 31 (north) and east of 180: not surveyed.
import { rails, gate, wall, globeLamp } from '../survey-kit.mjs';
const T = (s, e, k = 'sau', z = 1) => [s, e, k, z], W = '#ece8de';
export default {
  name: 'Phố Thanh Vị', len: 262,
  line: [[21.113030,105.4756],[21.113025,105.47585],[21.113065,105.4765],[21.113118,105.4768],[21.113176,105.47709],[21.113230,105.47738],[21.113295,105.47765],[21.113508,105.478175]],
  drop: [[30, 162, 11, 45], [24, 180, -46, -11]],
  lanes: [[1, 0, 222, 6, 9.2], [-1, 0, 222, -7, 11.2]],
  med: [[0, 72, 0, 2.6], [74, 222, 0, 2.6]],
  zone: [[30.5, 162, 9.6, 46], [24, 180, -46, -9.6]],
  pave: [[30, 100, 10.7, 17], [117, 162, 10.7, 17], [24, 180, -19.3, -12.7]],
  rows: [
    // north side, west of the hotel: small houses, the old ochre row with arched doors, sheds
    { e: 17, d: 15, list: [
      [31, 39.6, 2, '#a9abaa', ['c', '#6f757a'], ['x', '#c4c6c4'], 'w', -1, 0], [40, 46.4, 2, '#cfc3a6', ['r', '#7a2426'], ['a', '#2c2f32'], 'b', -1, 0], [46.7, 50.9, 3, '#dbe6ec', 'f', ['x', '#c6c8c6'], 'w', ['SƠN NƯỚC', 1.7, '#d3202a', '#fff'], 0, { flank: 'p' }],
      [56.2, 61.5, 2, '#b39a72', 'f', ['a', '#33507e'], 'b', -1, 0], [61.6, 67.4, 2, '#b8a07a', 'f', ['v', '#26282a'], ['f', '#8a6a4a'], -1, 0], [67.5, 73.6, 2, '#bda684', 'f', ['v', '#dcd8cc'], 'b', -1, 0], [73.9, 78.9, 1, '#8c6c58', ['c', '#7a5c4c'], ['a', '#64362e'], 'n', -1, 0], [79.1, 84.2, 2, '#c6c4bc', 'f', ['a', '#2a2c2e'], 'n', -1, 0, 1],
    ] },
    { e: 24, d: 11, list: [[84.6, 90.2, 2, '#8f9192', 'f', 'n', 'n', -1, 0, { flank: 'c' }]] },
    // hotel: nine storeys, white and richly moulded, a glass strip up the middle, porch on pillars
    { e: 21.6, d: 16, list: [[100.6, 119.4, 9, W, 'f', ['v', '#5a4a40'], 'c', -1, 0, { flank: 'p' }]] },
    // twin villa: cream, steep brown-red gables to the street, dark red shutters
    { e: 23.4, d: 15.5, list: [[130.4, 137.8, 2, '#ecdcb6', ['g', '#a8432c'], ['w', '#6a2c24'], ['s', '#8a3430'], -1, 0], [143.9, 151.2, 2, '#ecdcb6', ['g', '#a8432c'], ['w', '#6a2c24'], ['s', '#7a5a70'], -1, 0]] },
    { e: 23, d: 12, list: [[153.4, 158, 2, '#e8e2d4', ['t', '#a83a2c'], 'd', 'w', -1, 0, 1]] },
    // south side, from west to east
    { e: -19.3, d: 16, list: [
      [24.6, 29.3, 2, '#d8d2c4', 'f', ['a', '#4f6f60'], 'b', -1, '#4a7a62'], [29.5, 36.1, 2, '#e6e8e8', 'f', ['x', '#b9b4a6'], ['g', '#3a4a58'], -1, 0], [36.3, 41.8, 2, '#d9d2c0', ['g', '#b0a894'], ['a', '#9a8468'], ['b', '#8a3a30'], -1, '#3f7a6a'],
      [42, 47.5, 2, '#eceae4', ['g', '#8a5a4a'], ['x', '#cdbf94'], 'w', -1, 0], [47.7, 53.1, 3, '#d8d2d0', 'f', ['x', '#a8b0a2'], ['w', '#8a4a30'], -1, 0], [53.3, 58.3, 3, '#d9cdb0', ['g', '#9a8a70'], ['x', '#9fb0a4'], ['w', '#1f6a50'], -1, '#6fa49a'],
      [58.5, 63.9, 1, '#b4c8d8', 'f', 'd', 'n', -1, 0], [64.1, 69.5, 3, '#a9cbe4', 'f', ['x', '#d8c0a0'], 'b', -1, 0, { flank: 'p' }], [69.7, 73.8, 1, '#eceae2', ['f', '#5a5048'], ['a', '#8a7462'], 'n', -1, 0], [74, 79.7, 2, '#dcd8ce', ['g', '#8a4a44'], ['a', '#a49684'], 'f', -1, 0],
      [79.9, 83.9, 2, '#eadfdc', 'f', ['a', '#7a5a48'], ['w', '#7a2f34'], -1, ['p', '#8a4038', 1.6]], [84.1, 89.5, 3, '#8f9a90', ['r', '#5f9aa8'], ['g', '#2f3432'], ['w', '#2f9a4a'], -1, ['s', '#2f7a58', 1.6]], [89.7, 94.6, 2, '#e4b070', ['g', '#c9b08a'], ['c', '#2f6a50'], 'b', -1, 0],
      [94.8, 100.7, 2, '#d8bd92', ['a', '#7a4a44'], ['x', '#a9a294'], ['b', '#8a4a34'], -1, ['p', '#6fa0b8', 1.8]], [100.9, 105.9, 3, '#dfb6a4', ['g', '#c9a48e'], 'g', 'bw', ['TRÀ SỮA', 0.8, '#2f7a58', '#f2e6d0'], 0],
      [113.6, 117.5, 2, '#dcb45e', ['g', '#c08a4a'], ['a', '#8f9498'], 'f', -1, 0], [117.7, 122.7, 3, '#e8e4d8', ['h', '#2f6258'], ['x', '#d8d4ca'], 'b', -1, ['p', '#2f6fb0', 1.4]], [122.9, 128.6, 1, '#b2b4b2', 'f', ['a', '#b8ae9c'], 'n', -1, 0], [128.8, 133.6, 1, '#bcd0be', 'f', ['c', '#3f7a58'], 'n', -1, 0],
      [133.9, 139.8, 2, '#dcbf7c', ['g', '#c9a868'], 'o', ['s', '#6a8a86'], ['GIẶT LÀ', 0.9, '#1f4a3a', '#f0e8c8'], 0], [140, 144.5, 3, '#c2cbd2', 'f', ['c', '#6f9478'], ['b', '#b4785a'], -1, 0, { flank: 'p' }], [144.7, 148.8, 1, '#dcb49e', 'f', 'h', 'n', -1, 0],
      [163.6, 178.6, 1, '#d9cba6', 'f', ['a', '#5f2f2a'], 'n', -1, 0],
    ] },
    // narrow upper parts that stand back behind their one-storey fronts
    { e: -19.3, d: 3.9, list: [[106.1, 111.4, 1, '#b8b0a0', 'f', ['a', '#c0ad8a'], 'n', -1, 0]] },
    { e: -23.4, d: 12, list: [[106.6, 110.2, 4, '#dfe4e4', 'f', 'd', 'w', -1, 0, { flank: 'p' }]] },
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
    ...[8, 38, 68, 98, 128, 158, 188].flatMap(s => globeLamp(s, 0)),
  ],
  fence: [],
  trees: { size: 1, rows: [], gaps: [] },
  // single trees where they were seen: the tall ones in the north (12-14 m), the clump in the yard at 152-163 (10-12 m)
  plants: [
    T(33, 12.6, 'sau', 1.1), T(47, 12.6, 'sau', 1.15), T(61.9, 12.6, 'sau', 1.95), T(69.6, 12.6, 'sau', 2), T(82.7, 12.6, 'sau', 1.7), T(88.8, 12.6, 'sau', 1.4), T(96.5, 14.5, 'nhan', 0.6), T(150.4, 13, 'sau', 1.6), T(159, 13, 'sau', 1.6), T(166.5, 13, 'sau', 1.6), T(174, 13, 'sau', 1.5),
    ...[87.5, 90.5, 93.5, 97].map((s, i) => T(s, 19.5 + (i % 2) * 2.5, 'bui', 1.1)), ...[121, 124.5, 128, 133, 146.5].map(s => T(s, 16.2, 'bui', 0.7)),
    T(29.3, -15.4, 'sau', 1.1), T(42, -15.4, 'sau', 1.05), T(53.2, -15.4, 'sau', 1.6), T(64.4, -15.4, 'nhan', 0.8), T(79.4, -15.4, 'sau', 1.4), T(91.9, -15.4, 'sau', 1.4), T(100.4, -15.4, 'sau', 1.65), T(113.6, -15.4, 'sau', 1.65), T(129, -15.4, 'sau', 1.1), T(145.6, -15.4, 'sau', 1.2),
    T(153.6, -20.5, 'xacu', 1.7), T(157, -17.2, 'xacu', 1.9), T(161, -21, 'xacu', 1.8), T(155.5, -24, 'xacu', 1.5), T(170, -15.2, 'sau', 1.4), T(178.5, -15.2, 'xacu', 1.6), T(186, -15.2, 'xacu', 1.6),
  ],
  palms: [],
};
