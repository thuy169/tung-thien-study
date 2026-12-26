// Lane beside the pond at Đường Lâm, from Đường Đường Lâm north-west to s 215, noted by eye in Street View (imagery May 2023, start May 2026, a stop every 20-25 m, both sides)
// and measured in the view; no picture is copied. The lane has no name on the map: `name` is only a label.
// line = the middle of the lane as mapped (© OpenStreetMap contributors); its first 20 m run on Đường Đường Lâm. s = metres along it, e = metres to the side, + = left = south-west, - = right = north-east (pond side).
// From s 110 the road has two carriageways: the mapped line is the left one, the right one lies at e -7, a planted strip between them.
import { wall, rails, fence, canopy, transformer } from '../survey-kit.mjs';
const GREY = '#8f9498', BRICK = '#9c5a42';
const door = (a, b, e, h, col, post = '#eeeeea', solid = 0.62) => [[(a + b) / 2, e, (b - a) / 2 - 0.1, 0.03, 0.08, h * solid, col, 1], [(a + b) / 2, e, (b - a) / 2 - 0.1, 0.02, h - 0.1, h - 0.04, col, 0], ...(solid < 0.95 ? Array.from({ length: Math.round((b - a) / 0.22) }, (_, i) => [a + 0.15 + i * (b - a - 0.3) / Math.max(1, Math.round((b - a) / 0.22) - 1), e, 0.013, 0.013, h * solid, h, col, 0]) : []), ...(post ? [a, b].flatMap(s => [[s, e, 0.2, 0.2, 0, h + 0.2, post, 1], [s, e, 0.26, 0.26, h + 0.2, h + 0.3, post, 0]]) : [])];
/** concrete block beside the pond, white with slanting red stripes */
const block = (s, e) => [[s, e, 0.46, 0.2, 0, 0.62, '#dcd6cc', 1], [s - 0.22, e, 0.1, 0.21, 0.04, 0.6, '#b8503f', 0], [s + 0.2, e, 0.1, 0.21, 0.04, 0.6, '#b8503f', 0]];
export default {
  name: 'dl-223', len: 215, reach: 20,
  line: [[21.1549448, 105.4641281], [21.1551118, 105.4642113], [21.1554122, 105.4634957], [21.1554532, 105.4634381], [21.1554535, 105.4633668], [21.1557551, 105.4626763], [21.1558529, 105.4624654]],
  zone: [[30, 112, 2.6, 16], [112, 212, 2, 16], [30, 76, -33, -2.4], [76, 106, -15, -2.4], [114, 212, -15, -9]],
  drop: [[52, 58, 8, 17], [160, 184, 14, 28]],
  known: [
    [124.3, 1, 2, '#a59a8a', ['m', '#8a5a4a'], ['c', '#c8ccca'], ['b', '#6a4a38'], -1, ['p', '#a8382c', 1.8], { flank: ['n', '#9a9890'], rail: ['posts', '#c8a83a'], h: [3.4, 3.4] }],
    [148.2, 1, 1, '#8a857a', ['m', '#8a5a4a'], ['e', '#3a3632'], 'n', -1, 0, { room: 'garage' }],
    [146.4, -1, 2, '#e9e7e0', 'f', ['a', '#3a3a3e'], ['b', '#4a5058'], -1, 0, { h: [3.9, 3.5], flank: ['n', '#c9ccd0'], rail: ['bars', '#2e3238'], top: ['bars', '#2e3238'] }],
    [178.1, -1, 2, '#c2b48e', ['m', '#a8382c'], ['c', '#6a6e70'], ['b', '#8a5a3a'], -1, ['p', '#8f4a3a', 2], { h: [3.5, 3], flank: ['w', '#b9bcbc'], rail: ['bars', '#5a5e60'] }],
  ],
  rows: [
    // eatery under a sheet roof, the two wings of the tall cream villa with brown tiled roofs
    { e: 9, d: 5, list: [[47.8, 51.7, 1, '#a5684e', ['m', '#8a5a4a'], 'o', 'n', ['CƠM BÌNH DÂN', 1, '#e8a03a', '#c8281e'], 0, { h: [3.2, 3], room: 'eatery' }]] },
    { e: 9, d: 12, list: [[52.2, 58.2, 3, '#e8d6a4', ['h', '#7f4632'], 'd', ['f', '#6a3428'], -1, 0, { h: [3.6, 3.3], flank: ['w', '#e8d6a4'] }]] },
    { e: 7.6, d: 13, list: [[58.3, 64.6, 3, '#e6cf98', ['h', '#7f4632'], 'd', ['f', '#6a3428'], -1, 0, { h: [3.6, 3.3], flank: ['n', '#a9abaa'], rail: ['posts', '#d8b86a'] }]] },
    { e: 7.8, d: 12, list: [[150.7, 155.4, 4, '#e4e4de', ['g', '#8a4a3a'], 'd', 'b', -1, ['p', '#a8382c', 1.2], { h: [3.6, 3.2], rail: ['posts', '#dfe3e0'], flank: ['n', '#dcdcd6'] }]] },
    { e: 7.9, d: 10, list: [[73.4, 78.7, 1, '#c9c8c2', ['m', GREY], ['s', '#9aa0a4'], 'n', -1, 0, { h: [3.3, 3], flank: ['w', '#c9c8c2'] }]] }, { e: 12.6, d: 5, list: [[139.6, 145.6, 1, '#a5a49c', ['m', GREY], 's', 'n', -1, 0]] },
    { e: -4.5, d: 8, list: [[91.5, 96.8, 1, BRICK, ['b', '#a5a095'], 'n', 'n', -1, 0, { h: [2.3, 3], flank: ['n', BRICK] }]] },
    { e: 27, d: 8, list: [[114, 126, 1, '#8f3a34', ['m', '#8f3a34'], 's', 'n', -1, 0, { h: [3.4, 3] }]] },
  ],
  clear: [[96, 112, -12, 12]],
  boxes: [
    // pond with concrete blocks along the lane, stone bank on the far side
    [50.5, -17.4, 22, 14, 0, 0.07, '#4f6248', 0], [50.5, -31.6, 23, 0.25, 0, 0.9, '#8f8a7e', 1], [40, -31.9, 11, 0.12, 0.9, 1.9, '#a5684e', 1], ...Array.from({ length: 28 }, (_, i) => block(34 + i * 1.5, -2.85)).flat(),
    // LEFT. terrace of the villa: dark sheet roof on posts, white low wall, red steps
    ...canopy(52.4, 64.4, 5.4, 8.8, '#5a6a60', 3.2), [58.4, 5.36, 6, 0.05, 2.8, 3.2, '#5a6a60', 0], ...wall(57, 64.4, 5.4, 1, '#e4e2dc', '#c9c6bc'), [61, 5.35, 3.2, 0.03, 1, 2.6, '#8a8f8c', 0], [58, 5.3, 1.4, 0.05, 2.35, 2.95, '#e8c23a', 0], [54.4, 7.6, 1.3, 0.8, 0, 0.45, '#a8382c', 1], [54.4, 6.7, 1.3, 0.4, 0, 0.22, '#a8382c', 1],
    ...fence('bricks', 65.2, 72, 8, { h: 1, col: BRICK }), [68.6, 7.9, 3.4, 0.02, 1, 1.5, '#a59a80', 0],
    // waste land with rubble, hydrant
    [88, 6.8, 2.4, 0.8, 0, 0.35, '#8a7d6c', 0], [96, 4.2, 0.14, 0.14, 0, 0.7, '#c8281e', 1], [96, 4.2, 0.2, 0.2, 0.7, 0.85, '#e8a03a', 0], [105, 9, 3.4, 0.12, 0, 2.6, '#a09d94', 1], [134, 6.4, 3, 1.2, 0, 0.5, '#8f8474', 0], [137, 7, 1.2, 0.7, 0, 0.8, '#77736c', 0],
    // black net over a parking place, transformer on two posts
    ...canopy(136.6, 144.6, 1.8, 6, '#2c2e30', 2.9), [136.6, 3.9, 0.03, 2.1, 0.9, 2.9, '#35383a', 0], [138.6, 1.7, 0.5, 0.04, 1.6, 2.7, '#4a9a5a', 0], ...transformer(141.6, 7.5),
    [156.8, 7, 1.8, 0.7, 0, 0.7, '#7a6248', 1], ...rails(150.6, 156, 5, { post: '#e4e2dc', plinth: '#e4e2dc', bar: '#c8ccce', ph: 0.6, h: 1.1, step: 2.6, gap: 0.3, w: 0.04 }),
    // brick yard wall with openwork, green gate
    ...fence('bricks', 159, 175.4, 4.6, { h: 1.9, col: BRICK }), ...door(175.6, 178.3, 4.6, 2.2, '#2f6a5a', BRICK, 0.97), [177, 4.6, 1.8, 0.4, 2.55, 2.7, '#4f7f6a', 0], ...fence('bricks', 178.5, 182.4, 4.6, { h: 1.9, col: BRICK }),
    // RIGHT. brick wall with openwork, rusty door, mesh gate, brick hut
    ...fence('bricks', 73.4, 83.8, -4.2, { h: 1.75, col: BRICK }), [84.4, -4.2, 0.5, 0.04, 0, 1.7, '#8a6a58', 1], ...rails(85, 86, -4.2, { post: GREY, bar: GREY, ph: 0, h: 1.7, step: 1, gap: 0.12, w: 0.03 }), ...fence('bricks', 86.1, 91.4, -4.2, { h: 1.8, col: BRICK }), ...fence('vine', 88.6, 91, -4.1, { h: 1.9, col: '#ffffff' }),
    // planted strip between the carriageways with a kerb, brick bin, little stall
    [164, -3.5, 50, 0.95, 0, 0.16, '#a8a498', 1], [164, -3.5, 49.8, 0.75, 0.16, 0.2, '#6f6a48', 0], ...[[147, 151.2, -4.3], [147, 151.2, -2.9]].flatMap(([a, b, e]) => [[(a + b) / 2, e, (b - a) / 2, 0.1, 0.2, 1, BRICK, 1]]), [147, -3.6, 0.1, 0.7, 0.2, 1, BRICK, 1], [148.6, -3.6, 1.4, 0.8, 1, 1.1, '#8a7a64', 0],
    [153, -3.6, 0.9, 0.7, 0.2, 0.9, '#6a5a48', 1], [153, -3.6, 1.2, 0.95, 1.5, 1.6, '#7a5a4a', 0], ...[[152.2, -4.2], [153.8, -4.2], [152.2, -3], [153.8, -3]].map(([s, e]) => [s, e, 0.04, 0.04, 0.2, 1.5, '#4a4038', 0]),
    // red yard and steps of the narrow house, low brick wall in the grass
    [146.4, -11.4, 1.7, 1.9, 0, 0.07, '#b5604a', 0], [146.4, -13.2, 1.6, 0.3, 0, 0.3, '#9a9890', 1], ...fence('bricks', 150, 160, -13.8, { h: 0.7, col: BRICK }), ...canopy(175.8, 180.2, -11.8, -9.8, '#8f5a48', 2.7), ...rails(175.8, 180.2, -9.8, { post: '#c8ccca', bar: '#c8ccca', ph: 0.05, h: 2.4, step: 2.2, gap: 0.16, w: 0.03 }),
  ],
  plants: [
    [34, 7.4, 'xacu', 0.7], [37, 7.6, 'nhan', 0.9], [40, 8, 'xacu', 0.75], [43.6, 6.4, 'xacu', 0.95], [45.4, 7, 'nhan', 1], [43.6, 5.8, 'bui', 0.7], [59.4, 4.4, 'sau', 0.75], [68.8, 5.8, 'xacu', 0.8], [68.8, 5.4, 'bui', 0.7], [75.8, 5, 'sau', 0.8], [83.6, 5.3, 'sau', 0.75], [93.4, 6.4, 'xacu', 0.75], [101, 5.4, 'sau', 0.7],
    [82, 8, 'bui', 1], [86, 9, 'buitron', 0.9], [90, 8, 'bui', 1], [94, 10, 'bui', 1], [98, 8, 'bui', 0.9], [102, 7, 'bui', 0.9], [108, 9, 'bui', 1], [112, 8, 'bui', 0.9], [116, 6, 'sau', 0.7], [130.6, 4, 'sau', 0.75], [128.6, 8, 'bui', 0.8], [133, 11, 'bui', 1], [137.4, 8, 'nhan', 0.7],
    [148.4, 2.9, 'sau', 0.85], [146.8, 4, 'nhan', 0.7], [162.6, 3, 'sau', 0.75], [171, 3, 'sau', 0.75], [178.6, 2.6, 'sau', 0.7], [186, 3, 'sau', 0.65], [194, 3, 'sau', 0.65], [203, 3.2, 'sau', 0.7], [210, 3.2, 'sau', 0.7], [164, 8, 'nhan', 0.7], [167.5, 9, 'xoai', 0.7], [173, 6.2, 'bui', 1],
    [74.4, -6.4, 'bui', 0.9], [73.6, -9, 'nhan', 0.7], [77, -8, 'xoai', 0.8], [80, -7, 'nhan', 0.75], [83, -9, 'xoai', 0.8], [88, -9, 'nhan', 0.7], [98.6, -10, 'nhan', 0.95], [99.3, -9.5, 'bui', 1], [99.3, -6.4, 'bui', 0.7], [76, -14, 'chuoi', 0.7],
    [116, -10.6, 'sau', 0.8], [122, -10.8, 'sau', 0.8], [130, -10.6, 'sau', 0.9], [138, -10.6, 'sau', 0.75], [150.6, -11, 'nhan', 0.7], [142, -10.4, 'sau', 0.9], [154.4, -10.4, 'sau', 0.85], [160, -10.5, 'sau', 0.6], [170, -10.6, 'sau', 0.75], [188, -10.6, 'sau', 0.75], [199, -10.8, 'sau', 0.8], [155, -14.6, 'bui', 0.8], [158, -14.8, 'bui', 0.8],
    ...[116, 122, 128, 134, 141, 157, 163, 169, 175, 182, 189, 196, 203, 210].map((s, i) => [s, -3.5, i % 3 ? 'bui' : 'bui', 0.45]),
  ],
  palms: [],
  poles: [[[[51.6, 4.9], [79.2, 4.8], [143, 2.2], [174.6, 2.3]], { h: 7.6, k: 1 }], [[[109.3, -5.6], [141, -9.8], [174, -10.2], [208.8, -10]], { h: 7.6, k: 1 }], [[[126, -3.5], [176, -3.6]], { h: 9.6, k: 2 }]],
};
