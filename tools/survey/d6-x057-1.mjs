// Concrete lane without a name past a pond (dot-6/tim-x057.json), metres 2-170, both sides, noted by eye in Street View (Google car, September 2023; the far end May 2023), a stop every 25 m; no picture is copied.
// s runs north-east, + = left (north-west), - = right. Carriageway 3.2 m. NO pictures on the lane between 175 and 270, only orchards and fields seen from its ends: nothing is written there.
// EMPTY on purpose: left 12-60 (garden), 66-118 (pond), 118-132 (garden), 148-296 (fields); right 45-56 (yard), 163-296 (orchard, maize). A last 1 = hidden, the look is a guess.
import { wall, gate, fence } from '../survey-kit.mjs';
const row = (e, d, list) => ({ e, d, list });
// a long wall is cut where the road bends (K: [s, tan of half the turn, + = to the left]) so that it follows the edge
const cut = (K, B) => B.flatMap(b => { const a = b[0] - b[2], z = b[0] + b[2], k = b[2] < 2 ? [] : K.filter(q => q[0] > a + 0.6 && q[0] < z - 0.6), P = [[a, 0], ...k, [z, 0]]; return k.length ? P.slice(1).flatMap((q, i) => { const s0 = P[i][0] + P[i][1] * b[1], s1 = q[0] - q[1] * b[1]; return s1 - s0 > 0.4 ? [[(s0 + s1) / 2, b[1], (s1 - s0) / 2, ...b.slice(3)]] : []; }) : [b]; });
export default {
  name: 'Ngõ x057', len: 296, reach: 30,
  line: [[21.11393,105.471817],[21.114052,105.471904],[21.114117,105.471962],[21.114169,105.472041],[21.114326,105.472239],[21.114352,105.472254],[21.114639,105.472367],[21.114936,105.472536],[21.114981,105.472568],[21.115174,105.472772],[21.115238,105.472817],[21.115355,105.472878],[21.115436,105.472902],[21.115518,105.472913],[21.115761,105.472922],[21.115859,105.472933],[21.116003,105.47297],[21.116233,105.473051]],
  zone: [[4, 172, 3, 26], [2, 172, -24, -3]],
  drop: [],
  rows: [
    row(3.6, 5, [[3, 9, 1, '#a9a498', ['m', '#8a8478'], 'e', 'n', -1, 0]]),
    row(3, 4.4, [[133.6, 147, 1, '#a4644c', ['b', '#a9a498'], 'n', 'n', -1, 0, { flank: ['b', '#a4644c'] }]]),
    row(-3, 3.4, [[79.4, 83.6, 1, '#94705a', ['b', '#8a8478'], 'n', 'n', -1, 0, { flank: ['b', '#94705a'] }]]),
    row(-17, 8, [[141.2, 154, 2, '#aaa8a2', 'f', 'n', ['w', '#4a4a4c'], -1, 0, { flank: ['w', '#aaa8a2'] }]]),
    row(-8, 6, [[143, 151, 1, '#8f9a90', ['m', '#2f6a55'], 'e', 'n', -1, 0]]),
    row(-8, 10, [[153, 163, 2, '#e4e2dc', 't', 'd', 'b', -1, 0, 1]]),
  ],
  known: [
    [4, -1, 1, '#a9a59c', ['t', '#8a4a3a'], 'n', 'n', -1, 0, { h: [4, 3] }], [11.3, -1, 1, '#9a8a78', ['m', '#4f6f5f'], ['c', '#3f4042'], 'n', -1, 0], [29.3, -1, 1, '#a8644a', ['b', '#7a6a5c'], ['n', '#8a7a5c'], 'n', -1, 0],
    [69.4, -1, 1, '#d8c8a4', 'f', 'n', 'n', -1, 0], [101.1, -1, 1, '#cfc6b2', ['t', '#b8583c'], 'h', 'n', -1, 0], [122, -1, 1, '#c9c0ac', 't', 'h', 'n', -1, 0, 1],
  ],
  boxes: cut([[16.3,-0.054],[25.6,-0.132],[35.7,0.045],[62.6,0.189],[65.9,0.071],[99.7,-0.068],[137,-0.049],[143,-0.097],[173.1,0.099],[181.6,0.064],[196,0.092],[205.3,0.073],[214.5,0.045],[241.4,-0.035],[252.3,-0.066],[268.7,-0.041]], [
    // left: block walls, brick wall with old sheets, bamboo fence and boat-shaped logs at the pond
    ...fence('blocks', 9.4, 33, 3, { h: 1.2 }), ...fence('blocks', 36, 45, 3, { h: 1.1 }), ...fence('brick', 45.4, 58, 3, { h: 1.1 }), [90, 3, 20, 0.06, 0.75, 0.83, '#6f5a42', 0], [90, 3, 20, 0.14, 0, 0.2, '#5f5a50', 2], ...[72, 81, 90, 99, 108].map(s => [s, 3, 0.05, 0.05, 0, 1.1, '#6a5640', 0]),
    [28, -2.95, 4.6, 0.05, 2.3, 3.4, '#2f6a58', 0],
    // right: brick wall, green sheet gate, blue canvas over the wall, white gate, brick wall, tiled gate, block wall, white balustrade
    ...fence('brick', 35.6, 44, -3, { h: 1.4 }), ...gate(56, 58.6, -3.4, { post: '#a4583f', leaf: '#3f7a5c', open: false }), ...fence('brick', 59, 66.6, -3, { h: 1.4 }), [62.8, -3.6, 3.4, 0.7, 1.45, 1.6, '#4a5fb0', 0], ...gate(84.2, 87.6, -3, { post: '#e2e4e2', h: 2.3, w: 0.4, leaf: '#d8d8d2', lh: 1.4, open: false }), ...fence('brick', 88, 98, -3, { h: 1.5 }),
    ...gate(106.4, 109.4, -3.6, { post: '#d8d6ce', h: 2.4, w: 0.4, leaf: '#6f9ab8', open: false }), [107.9, -3.6, 2.2, 0.8, 2.5, 2.7, '#a86a50', 0], [101.6, -3.2, 3.8, 0.3, 0, 0.5, '#a9a69c', 2], ...fence('blocks', 124, 142.6, -3, { h: 1.4 }), ...fence('brick', 145, 150.6, -3, { h: 1.2 }), ...wall(151.4, 163, -3, 0.9, '#cfcfcc', '#bdbdb8'), ...fence('rail', 151.4, 163, -3, { h: 1.9, col: '#f0f0ec' }),
  ]),
  plants: [[11, 4.4, 'xoai', 1.3], [15, 4.8, 'xoai', 1.3], [19, 5, 'chuoi', 1.1], [24, 4.4, 'dudu', 1.1], [28, 4.8, 'bui', 1.4], [33, 5, 'nhan', 1.1], [40, 4.6, 'keo', 1], [47, 4.4, 'chuoi', 1.1], [51, 4.6, 'mit', 1.2], [55, 4.8, 'mit', 1.2], [60, 4.6, 'chuoi', 1.1], [64, 4.4, 'bui', 1], [110, 4.4, 'cau', 1.1], [114, 5, 'cau', 1.2], [118, 4.6, 'cau', 1.1], [121, 5.2, 'bui', 1.2], [128, 4.4, 'bui', 1.1], [132, 4, 'chuoi', 1.1], [163.6, 4.6, 'da', 1.2],
    [48, -4.4, 'xoai', 1], [61, -5.4, 'mit', 1.1], [66, -5.4, 'nhan', 1.1], [90, -4.6, 'nhan', 1.3], [96, -4.8, 'sau', 1.3], [103, -4.4, 'bang', 1.1], [111.6, -4.2, 'cauvua', 1], [116, -4.4, 'nhan', 1.3], [130, -4.4, 'xoai', 1.1], [136, -4.6, 'chuoi', 0.9], [141, -4.4, 'dudu', 0.9], [156, -4.4, 'hoagiay', 1.1], [161, -4.8, 'xoai', 1.1], [170, -4.6, 'mit', 1.1]],
};
