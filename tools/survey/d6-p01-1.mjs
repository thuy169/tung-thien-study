// Ngõ 136 Đường Phú Thịnh and its way on past the communal house of Phú Nhi (dot-6/tim-p01.json), metres 20-346, both sides. Noted by eye in Street View (Google car, May 2026), one place every 25 m, dense parts also square to the
// front; no picture is copied. Places from sight lines, good to about 3 m. The corner houses at 0-20 and at the crossing with Đường Phú Nhi (150-240) belong to the older surveys and stay.
// s = metres along the line, e = metres to the side, + = left. Left: lanes at 48.4, 72.6 and 112.5 the map does not have (left open), green sheet fence round a garden 114-131, sheds to 149; past Đường Phú Nhi two houses, then the
// communal house behind its three-door gate. Right: bonsai yard to 46, blank side of a tall house, houses to 104, then EMPTY: wire fence, trees and bananas 106-190; past the crossing houses, yard with the year in letters 256-265, lane 273,
// yard under a red sheet roof 284-292, houses round the bend, lane at 333 (not on the map, left open). A last 1 = hidden or seen only from far, the look is a guess.
import { wall, fence } from '../survey-kit.mjs';
/** Two pillars and one textured leaf, one textured piece of railing: a box for every bar would be too many. */
const gate = (a, b, e, { post, h = 2.4, leaf }) => [...[a, b].map(s => [s, e, 0.28, 0.28, 0, h, post, 1]), ...fence('gate', a + 0.28, b - 0.28, e, { h: 2.1, col: leaf })], rails = (a, b, e, { plinth, h = 2 }) => fence('rail', a, b, e, { h, col: plinth });
const YARD = (c, h = 2) => ({ fence: ['w', c, h], gate: '#8f9498' });
export default {
  name: 'Ngõ 136 Đường Phú Thịnh', len: 346.4, reach: 24,
  line: [[21.149588,105.494138],[21.15,105.494601],[21.150454,105.495043],[21.150674,105.495224],[21.150912,105.495392],[21.151478,105.495815],[21.151807,105.495892],[21.152126,105.495838],[21.15262,105.495917]],
  zone: [[21, 150, 4.8, 22], [46, 190, -20, -1], [250, 346, 4, 22], [241, 346, -20, -3]],
  drop: [[21, 144, 3, 17.5], [47, 107, -21, -2], [246, 260, -24, -5], [260, 275, -20, -5], [250, 262, 4, 22], [299, 334, -26, -5], [331, 340, -14, -5], [334, 346, -26, -5], [332, 346, 4, 24]],
  pave: [],      // bare concrete before the houses: tools/road-looks-d6-p.json
  rows: [
    { e: 5.5, d: 12, list: [
      [23.5, 33, 2, '#a9dcc8', 'f', 'd', ['w', '#5f8f86'], -1, 0, { back: 2.6, ...YARD('#b99a8c', 1.8) }],
      [33.6, 38.9, 3, '#b9b2a6', ['g', '#a8503e'], ['a', '#8f8a80'], ['b', '#7a5a48'], -1, 0, { rail: 'art', flank: 'n' }],
      [39.3, 42.7, 3, '#d8a890', ['g', '#a8483c'], 'd', 'b', -1, 0, 1],
      [43.1, 46.3, 3, '#86aac4', 'f', 'd', ['b', '#4f6f86'], -1, 0, { flank: ['n', '#a39a8c'], rail: ['posts', '#7fb8a4'] }],
      // lane 46.6-50
      [50.3, 59.4, 2, '#e8d48c', 'f', ['a', '#b89a5c'], ['b', '#8a5a4c'], -1, '#a8604c', { pots: 6, rail: 'bars', flank: 'n' }],
      [59.8, 66.5, 3, '#e6d3a0', 'f', 'd', ['b', '#7a4a34'], -1, 0, { back: 1.8, ...YARD('#e6d3a0', 2.3), rail: 'art', pots: 4 }],
      [66.9, 71.3, 3, '#e6e8ea', 'f', ['a', '#8f9298'], ['w', '#4f7fa8'], -1, 0, { flank: 'n' }],
      // lane 71.6-73.7
      [74, 80.8, 1, '#e6c98a', ['t', '#9a5040'], 'h', 'n', -1, ['p', '#a8383a', 1.4], { back: 1.6, ...YARD('#e6d3a8', 1.5) }],
      [81.4, 85.8, 1, '#dfe0dc', 'f', ['a', '#8f9498'], 'n', ['CẮT TÓC NAM NỮ', 1.2, '#2f3032'], 0, { top: ['bars', '#5f86b0'] }],
      [86.2, 90.3, 1, '#e0dccf', 'f', ['f', '#4f6f5c'], 'n', -1, 0, { top: ['posts', '#d8b45e'] }],
      [90.7, 98.2, 2, '#e6ded6', ['g', '#a8605a'], 'd', 'w', -1, 0, { back: 3, ...YARD('#e6dcc4', 2.1) }],
      [101.8, 110.4, 2, '#a9b0b4', 'f', 'o', ['w', '#5f86a8'], ['QUÁN NƯỚC', 1.1, '#d8b42e', '#b8322c'], ['s', '#5f8f6c', 1.4], { flank: ['n', '#8f918e'] }],
    ] },
    { e: 5.4, d: 5, list: [[131.4, 141.6, 1, '#6a4a42', ['b', '#8f8c84'], ['f', '#5a3a34'], 'n', -1, 0], [142, 148.6, 1, '#7f8a94', 'm', ['f', '#4f6fa0'], 'n', -1, 0, 1]] },
    { e: 11, d: 8, list: [[131.4, 144, 1, '#d8dcde', 'm', 'n', 'n', -1, 0, { h: [4.6, 3.2] }]] },
    { e: 5.6, d: 11, list: [
      [254, 261.4, 2, '#e4e6e8', 'f', ['a', '#8a6a4c'], ['b', '#4a4c50'], -1, 0, { flank: ['n', '#b9b7b0'], rail: 'art' }],
      [261.8, 268.6, 1, '#e6cf98', ['m', '#4f7a64'], ['p', '#b9bcc4'], 'n', -1, 0],
    ] },
    // right, up to Đường Phú Nhi
    { e: -4, d: 14, list: [[49.6, 64.4, 3, '#dcc49c', 'f', 'n', 'n', -1, 0, { flank: ['w', '#dcc49c'], hut: 1 }]] },
    { e: -9, d: 9, list: [[65.4, 74.4, 2, '#e6d3b4', ['g', '#a8583c'], 'd', 'w', -1, 0]] },
    { e: -3, d: 11, list: [[76, 83, 2, '#c9bfa8', ['g', '#8f7a68'], ['a', '#6f6a60'], 'n', -1, ['p', '#a8a59c', 1.8], { flank: 'n' }]] },
    { e: -4.4, d: 12, list: [[88.6, 96.9, 3, '#e4e4e6', ['g', '#7a4a3c'], 'd', ['b', '#8a5a40'], -1, 0, { back: 0, flank: ['n', '#a9a8a2'], rail: 'bars' }]] },
    { e: -2.6, d: 11, list: [[97.3, 100.6, 2, '#e6e6e6', 'f', ['a', '#a9aca8'], ['w', '#c0603c'], -1, 0], [101, 104.4, 1, '#bdb6a4', ['b', '#8a8478'], ['f', '#8a8c78'], 'n', -1, 0]] },
    // right, beyond Đường Phú Nhi
    { e: -4.6, d: 11, list: [[242.4, 246.8, 3, '#e4dcc8', ['g', '#c0683c'], ['a', '#6a5a50'], ['w', '#6a4030'], -1, '#a85a44', { rail: 'art', flank: 'n' }], [247.2, 252.6, 2, '#b06a58', ['t', '#a8483c'], ['a', '#8a4038'], ['b', '#6a4038'], -1, 0]] },
    { e: -7.4, d: 10, list: [[255.8, 268.2, 2, '#bdb8ae', ['r', '#a83c38'], 'n', ['b', '#6f6a60'], -1, 0, { vine: 2, flank: 'n', rail: 'wall' }]] },
    { e: -9.4, d: 9, list: [[294, 300.6, 3, '#eceef0', 'f', 'd', 'w', -1, 0, 1], [301.2, 307.2, 2, '#e6e4de', ['g', '#c04a38'], 'd', 'b', -1, 0, 1]] },
    { e: -7.2, d: 11, list: [[310.2, 317, 3, '#eceef0', 'f', 'd', ['b', '#8f8a84'], -1, 0, { flank: 'n', rail: 'glass', back: 0 }]] },
    { e: -6, d: 11, list: [[317.5, 322.4, 3, '#ddc8a4', ['g', '#a85a44'], ['v', '#5a7a3c'], ['b', '#7a4a34'], -1, ['p', '#a8483c', 1.2], { rail: 'posts', pots: 5 }]] },
    { e: -7, d: 6, list: [[323, 330.4, 1, '#a9a89e', ['m', '#8a8f8c'], 'n', 'n', -1, 0, 1]] },
    { e: -5.8, d: 8.5, list: [[335.8, 345.8, 3, '#6f86a0', ['m', '#8a94a0'], 'n', ['w', '#4f6f94'], -1, 0, { flank: ['s', '#6f86a0'] }]] },
    { e: 5.2, d: 4.4, list: [[339.4, 342.8, 1, '#d8d2c4', 'f', ['p', '#cfc8ba'], 'n', -1, 0]] },
  ],
  // the hall of the communal house: one long house under old tiles
  known: [[311, 12, 1, '#e2ddd2', ['t', '#7a4a3c'], 'n', 'n', -1, 0]],
  boxes: [
    // garden wall, white gate, green sheet fence and gate
    ...wall(98.6, 101.4, 5.6, 1.7, '#a39f96', '#8a867c'), ...fence('site', 114.4, 122.6, 5.6, { h: 1.7, col: '#3f6b56' }), ...fence('site', 123.2, 130.8, 5.6, { h: 2.3, col: '#5f6f68' }),
    // right: gate and hedge wall of the house behind the garden, stepped gate of the white house, wire fence of the gardens
    ...wall(50, 64.6, -1.9, 0.9, '#a39c90', '#8a857a'), ...wall(69.8, 75.4, -1.8, 1.3, '#a08c78', '#8a857a'), ...gate(83.3, 87.8, -2.2, { post: '#d8d4c8', h: 2.4, leaf: '#7f8488', open: false }), ...rails(88.6, 96.8, -2.2, { step: 4, gap: 0.5, post: '#d8d8d4', plinth: '#cfccc4', h: 2.4 }),
    ...fence('net', 106, 186, -2.2, { h: 1.3 }),
    // left past the crossing: red and white kerb of the garden with the banyan
    ...Array.from({ length: 5 }, (_, i) => [232 + i * 4.4, 4, 1.05, 0.14, 0, 0.32, i % 2 ? '#d8d4c8' : '#b83c38', 0]),
    // brick wall with a tarpaulin, planter with the letters of the year, low wall with blue tarpaulins and red sheet roof, brown gate
    ...wall(236.4, 241.8, -4.6, 1.8, '#a5684c', '#8a5a44'), [239, -4.42, 2.2, 0.04, 0.7, 1.9, '#e4e2de', 0],
    [260.4, -4.4, 4.6, 0.5, 0, 0.75, '#e6e6e2', 1], [260.4, -3.88, 4.4, 0.02, 0.12, 0.62, '#c8322c', 0], ...[257.4, 259.4, 261.4, 263.4].map(s => [s, -4.4, 0.62, 0.1, 0.8, 2, '#e0b02e', 0]),
    ...wall(277, 291.4, -4.6, 1.6, '#d8d2c4', '#a9a498'), [284.6, -4.42, 6, 0.03, 0.5, 1.5, '#2f7fae', 0], [284.4, -8.2, 7, 3.5, 2.7, 2.8, '#a8403c', 0], ...[278, 284.4, 290.8].flatMap(s => [-5.2, -11].map(e => [s, e, 0.06, 0.06, 0, 2.7, '#7f8488', 1])),
    ...gate(292, 296, -5, { post: '#cfc8ba', h: 2.6, leaf: '#8a4a34', open: false }), ...wall(296.6, 307, -5, 2, '#dcd8d0', '#b9b5ac'),
    // white fence and louvred gate of the modern house, brick wall under creepers, brick wall of the steel house
    ...rails(307.4, 311.8, -4.6, { step: 4.4, gap: 0.55, post: '#e6e8ea', plinth: '#e6e8ea', bar: '#e6e8ea', h: 2.3 }), ...gate(312, 316.8, -4.6, { post: '#3f4044', h: 2.6, leaf: '#a8583c', open: false }),
    ...wall(322.8, 330.6, -5, 1.8, '#a5684c', '#7a5a44'), ...fence('vine', 322.8, 330.6, -4.8, { h: 2.6, col: '#8fb070' }), ...wall(335.4, 341.4, -4.6, 1.8, '#a86a50', '#8f8a80'), ...gate(341.8, 344.4, -4.6, { post: '#a39f96', h: 2.3, leaf: '#8a9094', open: false }),
    // communal house: gate of three doors with double roofs, end pillars, low wall with green coping
    ...[286, 292].map(s => [s, 4.9, 0.45, 0.45, 0, 3.7, '#dcd8cc', 1]), [289, 4.9, 2.6, 0.12, 0, 3, '#a8583c', 1], [289, 4.9, 3.4, 0.4, 3.3, 4.2, '#dcd8cc', 0], [289, 4.9, 3.9, 0.95, 4.2, 4.42, '#8a5a48', 0], [289, 4.9, 2.3, 0.45, 4.42, 5.7, '#d4d0c4', 0], [289, 4.42, 1, 0.03, 4.7, 5.4, '#6a625a', 0], [289, 4.9, 3, 0.9, 5.7, 5.95, '#8a5a48', 0], [289, 4.9, 2.7, 0.14, 5.95, 6.3, '#b9b4a8', 0],
    ...[284.2, 293.8].flatMap(s => [[s, 4.9, 1, 0.1, 0, 2.3, '#a8583c', 1], [s, 4.9, 1.35, 0.35, 2.3, 3, '#dcd8cc', 0], [s, 4.9, 1.6, 0.75, 3, 3.2, '#8a5a48', 0], [s, 4.9, 0.9, 0.35, 3.2, 4, '#d4d0c4', 0], [s, 4.9, 1.3, 0.65, 4, 4.2, '#8a5a48', 0]]), ...[282.8, 295.2].map(s => [s, 4.9, 0.35, 0.4, 0, 3.2, '#dcd8cc', 1]),
    ...wall(271.4, 282.3, 4.9, 1.5, '#cfcbc0', '#8fb09c'), ...wall(295.7, 302, 4.9, 1.2, '#cfcbc0', '#8fb09c'), ...[302.6, 328.4].flatMap(s => [[s, 4.7, 0.4, 0.4, 0, 2.6, '#dcd8cc', 1], [s, 4.7, 0.6, 0.6, 2.6, 2.8, '#9ab4a4', 0]]), ...wall(303.2, 328, 4.6, 1.25, '#c9c4c4', '#8fb09c'), ...Array.from({ length: 7 }, (_, i) => [305.4 + i * 3.4, 4.44, 0.9, 0.02, 0.5, 0.95, '#5f7a68', 0]),
    // gate and sheet front of the white house with a gable
    ...gate(343.4, 346.6, 5.2, { post: '#cfcabc', h: 2.4, leaf: '#d8d8d4', open: false }),
  ],
  trees: { size: 1, gaps: [], rows: [] },
  plants: [
    [54, -2.9, 'buitron', 0.8], [58, -2.9, 'xoai', 0.55], [62, -2.9, 'buitron', 0.8], [72, -4, 'nhan', 0.6], [100, 8, 'nhan', 0.75], [117, 9, 'nhan', 0.9], [121, 11, 'xoai', 0.9], [127, 9.5, 'nhan', 1], [146, 11, 'xoai', 0.8], [149, 7.4, 'xoai', 0.7],
    [109, -5, 'mit', 1], [113, -6.5, 'mit', 1.1], [118, -5, 'nhan', 0.9], [123, -8, 'nhan', 0.9], [130, -12, 'chuoi', 1], [135, -13, 'chuoi', 1], [140, -13, 'chuoi', 1.1], [145, -12, 'chuoi', 1], [150, -11, 'chuoi', 1], [155, -9, 'chuoi', 1], [160, -7, 'xoai', 0.9], [167, -6, 'nhan', 0.9], [174, -7, 'xacu', 0.7],
    [236, 7, 'da', 0.9], [243, 6.4, 'cau', 0.8], [246, 7.4, 'xacu', 0.7], [251.6, 6.6, 'xacu', 0.7], [270, 6, 'xacu', 0.7], [299, 6.6, 'nhan', 0.6], [306, 7, 'dudu', 0.8], [315, 6.4, 'buitron', 0.8], [322, 7.4, 'da', 0.8], [327, 7, 'da', 0.7],
    [345.6, 6.6, 'hoagiay', 0.8],
  ],
  palms: [],
  clear: [[256, 266, -5.4, -3], [282, 330, 2.4, 6], [200, 214, 2.4, 6]],
};
