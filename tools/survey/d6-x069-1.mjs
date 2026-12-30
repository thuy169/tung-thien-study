// Street without a name west of Đường Đá Bạc (dot-6/tim-x069.json), metres 5-200, both sides, noted by eye in Street View (Google car, May 2026), a stop every 25 m, partly backwards; no picture is copied.
// s runs east-south-east, + = left (north), - = right. The car drove about 4 m left of the mapped line: distances are counted from the middle of the carriageway. Widths from the mapped outlines, depths partly guessed.
// EMPTY on purpose: left 0-26, 138-178 and 188-200 (gardens behind walls); right 38-106 and 114-129 (orchard behind grey walls), 178-200 (garden). The houses at the corner of Đường Đá Bạc belong to the survey of that road. A last 1 = hidden, the look is a guess.
import { wall, gate, fence } from '../survey-kit.mjs';
const row = (e, d, list) => ({ e, d, list });
// a long wall is cut where the road bends (K: [s, tan of half the turn, + = to the left]) so that it follows the edge
const cut = (K, B) => B.flatMap(b => { const a = b[0] - b[2], z = b[0] + b[2], k = b[2] < 2 ? [] : K.filter(q => q[0] > a + 0.6 && q[0] < z - 0.6), P = [[a, 0], ...k, [z, 0]]; return k.length ? P.slice(1).flatMap((q, i) => { const s0 = P[i][0] + P[i][1] * b[1], s1 = q[0] - q[1] * b[1]; return s1 - s0 > 0.4 ? [[(s0 + s1) / 2, b[1], (s1 - s0) / 2, ...b.slice(3)]] : []; }) : [b]; });
export default {
  name: 'Đường làng x069', len: 225, reach: 32,
  line: [[21.108937,105.435303],[21.108193,105.436936],[21.108164,105.43699],[21.108007,105.437116],[21.107937,105.437149]],
  zone: [[26, 190, 3.4, 26], [36, 157, -26, -3.4], [157, 180, -12, -3.4]],
  drop: [[39, 45, 3, 20]],
  rows: [
    // ---- left: low green shed, folding gate shed, white hall, wall of the villa, brick shed
    row(5, 5, [[33, 38.6, 1, '#cdbf98', ['m', '#8a4a3c'], ['f', '#5f8f78'], 'n', -1, 0]]),
    row(6.4, 6, [[39.4, 43.4, 1, '#a85a44', ['m', '#a8483c'], 'd', 'n', -1, 0]]),
    row(4.4, 3, [[55.6, 60.6, 1, '#b8b09c', ['m', '#4f6f5c'], ['a', '#8f9a7c'], 'n', -1, ['s', '#4f7f68', 1]]]),
    row(13.2, 7, [[179.6, 187, 1, '#d2cdbf', ['r', '#8a3038'], 'd', 'n', -1, 0]]),
    // ---- right: house behind the orchard, row of low sheds with sheet roofs at the road
    row(-9.6, 8, [[107, 113, 1, '#d8cfba', 'm', 'h', 'n', -1, 0]]),
    row(-4.4, 5, [[131, 139, 1, '#dcdad2', ['m', '#6f8a7c'], ['f', '#4f7f66'], 'n', -1, 0]]),
    row(-15.7, 9, [[136.6, 145.4, 3, '#a9a5a0', 'f', 'n', ['w', '#5a5a60'], -1, 0, { flank: ['w', '#a9a5a0'] }]]),
    row(-4, 4.4, [[139.6, 147.6, 1, '#cfccc2', ['m', '#8a8f8c'], ['f', '#3f7a60'], 'n', -1, 0], [148, 156.6, 1, '#b8b4aa', ['m', '#8a8f8c'], 'n', 'n', -1, 0], [157, 164.6, 1, '#dfe1e0', ['m', '#5f6a6a'], ['p', '#2f6a58'], 'n', -1, 0], [165, 170.6, 1, '#d8d0ba', ['m', '#7a6a60'], ['a', '#6a5a4c'], 'n', -1, 0], [171, 177.4, 1, '#9a9284', ['m', '#8a8f8c'], ['x', '#cdb87a'], 'n', -1, 0]]),
    row(-13.2, 7, [[148, 156, 2, '#b0644c', ['m', '#a8483c'], 'n', ['w', '#4a4a4c'], -1, 0, 1]]),
  ],
  known: [
    [46.3, 1, 2, '#e0c9a0', 'f', 'd', ['b', '#c8743c'], -1, 0, { flank: ['w', '#e0c9a0'] }], [61.5, 1, 1, '#cfc6b0', 'f', 'h', 'n', -1, 0, 1], [75.9, 1, 1, '#d8a090', 'f', ['h', '#dfe3e6'], 'n', -1, 0], [83.4, 1, 1, '#dfe6e8', ['m', '#7f9fb8'], 'h', 'n', -1, 0], [92.3, 1, 1, '#d6d2c6', 'm', 'h', 'n', -1, 0, 1],
    [106, 1, 1, '#e4e4e2', 'f', 'n', 'n', -1, 0], [113.4, 1, 1, '#e4e4e2', 'f', ['d', '#6a4a3a'], 'n', -1, 0], [120.1, 1, 1, '#cfc9bc', 'm', 'h', 'n', -1, 0, 1], [124.6, 1, 2, '#d8d2c2', 't', 'd', 'b', -1, 0, 1], [129.2, 1, 1, '#c9c2b2', 'm', 'h', 'n', -1, 0, 1],
    [26.9, -1, 2, '#e2cfa4', ['g', '#a8483c'], 'd', ['b', '#8a5a3a'], -1, 0, { flank: ['w', '#e2cfa4'] }],
  ],
  boxes: cut([[188.5,-0.034],[195,-0.206],[216.7,-0.115]], [
    // left: cream wall, brown pillar, brick planters, pink gate, cream gate, grey wall, white balusters and tiled gate, grey gate, brick wall with green sheets, white door, curved block wall, brick walls, block wall, plastered wall with brick panels
    ...wall(18, 31, 4.4, 1.7, '#e0cfa0', '#c9b888'), [32, 4.4, 0.4, 0.4, 0, 2.4, '#b8703c', 1], ...fence('net', 44, 54, 4.6, { h: 1.6 }), ...fence('brick', 61, 71, 4.6, { h: 1.2 }), ...gate(72, 75.4, 4.6, { post: '#cf8a80', leaf: '#a85a50', open: false }), ...wall(75.8, 79.6, 4.6, 2, '#dcc89a', '#c0a870'), ...gate(80, 84, 4.6, { post: '#8a8a88', h: 2.4, leaf: '#5a5a58', open: false }), ...wall(84.4, 103.4, 4.6, 1.4, '#9a968c', '#86827a'),
    ...fence('rail', 103.8, 108, 4.6, { h: 1.9, col: '#d8dade' }), ...gate(108.4, 112.4, 4.6, { post: '#d2bf90', h: 2.6, w: 0.5, leaf: '#dfe1e2', open: false }), [110.4, 4.6, 2.8, 1.2, 2.7, 2.95, '#4a4f55', 0], ...wall(112.8, 118, 4.6, 2, '#c4c0b6', '#a9a59a'), ...wall(118.4, 125, 4.6, 1.7, '#8a7060', '#7a6254'),
    ...fence('brick', 125.4, 134.4, 4.4, { h: 1.2 }), [129.9, 4.4, 4.5, 0.04, 1.2, 2.3, '#3f6a5c', 0], ...gate(135, 138, 5, { post: '#dcdcd6', leaf: '#e4e4e0', open: false }), ...wall(138.4, 142, 4.4, 1.7, '#d8d4c6', '#c4bfb0'), ...fence('brick', 142.4, 155.6, 4.4, { h: 1.2 }), ...fence('blocks', 156, 178, 4.4, { h: 1.3 }), ...wall(178.6, 188, 4.4, 1.6, '#b8b2a6', '#c9c4b8'), [183.3, 4.28, 3.4, 0.03, 0.3, 1.3, '#a8604a', 0], ...fence('brick', 188.6, 202, 4.6, { h: 1.6 }),
    // right: red tiled gate and wall, grey wall with dark slats, dark gate under a porch, brick wall, grey wall, curved painted corner, creepers on brick
    ...gate(26.4, 31.6, -4.2, { post: '#8a2f2a', h: 2.9, w: 0.6, leaf: '#d8cfa8', lh: 2.4, open: false }), [29, -4.2, 3.4, 1.1, 3, 3.25, '#a8443a', 0], ...wall(32.4, 37, -4.2, 1.5, '#8a2f2a', '#a04038'), ...wall(37.4, 62, -4, 1.2, '#a4a4a6', '#8f8f92'), [49.7, -4, 12.2, 0.05, 1.25, 1.8, '#2f3032', 0], ...gate(63, 66.6, -4.4, { post: '#c4b49a', h: 2.7, w: 0.5, leaf: '#2f2f31', open: false }), [64.8, -5, 3, 1.4, 2.8, 2.95, '#6a5a50', 0],
    ...fence('brick', 78, 88, -4.2, { h: 1.1 }), ...wall(88.4, 129, -4, 1.4, '#8f8a7e', '#7a766c'), ...fence('vine', 178, 202, -3.7, { h: 1.7, col: '#6a7a4a' }),
  ]),
  plants: [[28, 5.4, 'cau', 1], [31, 5.6, 'cau', 1], [36.6, 4.4, 'bui', 1], [50, 5.4, 'xoai', 1.2], [64, 5.4, 'bui', 0.9], [68, 5.4, 'buicat', 1], [78, 5.6, 'hoagiay', 1], [87, 5.4, 'bui', 1.1], [92, 5.6, 'chuoi', 1], [97, 5.8, 'xoai', 0.9], [101, 5.6, 'chuoi', 0.9], [119.6, 5.6, 'xoai', 1.1], [145, 5.8, 'xoai', 1.3], [151, 6, 'xacu', 1.2], [160, 5.6, 'nhan', 1.1], [167, 5.8, 'xoai', 1.2], [174, 5.6, 'nhan', 1.1], [191, 6, 'xoai', 1.3], [198, 6, 'nhan', 1.1],
    [41, -5.4, 'nhan', 1], [47, -5.6, 'hoagiay', 1.1], [54, -5.4, 'nhan', 1.1], [60, -5.8, 'xoai', 1.2], [71, -5.6, 'xoai', 1.2], [77, -5.8, 'xoai', 1.2], [84, -5.6, 'bui', 1.4], [90, -5.8, 'xoai', 1.2], [97, -5.6, 'xoai', 1.1], [104, -6, 'mit', 1.2], [111, -5.6, 'xoai', 1.2], [118, -5.8, 'xoai', 1.1], [125, -5.8, 'xoai', 1.1], [184, -5.4, 'dudu', 1.1], [190, -5.8, 'chuoi', 1], [197, -5.8, 'bui', 1.1]],
};
