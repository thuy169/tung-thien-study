// Lane off Ngõ 24 phố Thanh Vỵ (dot-6/tim-x094.json), metres 2-198, both sides, noted by eye in Street View (Google car, May 2023), a stop every 25 m; no picture is copied.
// s runs east, + = left (north), - = right. In the first 60 m the real lane lies 3-6 m right of the mapped line: walls stand at the mapped lane, houses on their outlines. Concrete 4.5 m with a tiled pavement on the right up to 120.
// EMPTY on purpose: left 28-42 and 52-150 (garden, fields); right 0-14 (grass), 95-155 (bananas, tall grass). The outlined house at left 92-102 is a field in the pictures. A last 1 = hidden, the look is a guess.
import { wall, gate, fence } from '../survey-kit.mjs';
const row = (e, d, list) => ({ e, d, list });
// a long wall is cut where the road bends (K: [s, tan of half the turn, + = to the left]) so that it follows the edge
const cut = (K, B) => B.flatMap(b => { const a = b[0] - b[2], z = b[0] + b[2], k = b[2] < 2 ? [] : K.filter(q => q[0] > a + 0.6 && q[0] < z - 0.6), P = [[a, 0], ...k, [z, 0]]; return k.length ? P.slice(1).flatMap((q, i) => { const s0 = P[i][0] + P[i][1] * b[1], s1 = q[0] - q[1] * b[1]; return s1 - s0 > 0.4 ? [[(s0 + s1) / 2, b[1], (s1 - s0) / 2, ...b.slice(3)]] : []; }) : [b]; });
export default {
  name: 'Ngõ x094', len: 200, reach: 32,
  line: [[21.116308,105.482748],[21.116437,105.482934],[21.116532,105.483125],[21.116585,105.483275],[21.11661,105.483445],[21.116616,105.483646],[21.116608,105.483839],[21.116565,105.483981],[21.11644,105.484214],[21.116272,105.484496]],
  zone: [[2, 198, 3, 24], [2, 94, -21, -3]],
  drop: [],
  rows: [
    // ---- left
    row(4.2, 5, [[8, 22, 1, '#a8604a', ['b', '#8a7f70'], 'e', 'n', -1, 0, { flank: ['b', '#a8604a'] }]]),
    row(12.4, 10, [[9, 27, 1, '#c9bfae', ['m', '#a84a48'], 'h', 'n', -1, 0]]),
    row(5, 4, [[43.6, 49.6, 1, '#8f7464', ['b', '#7a736a'], 'n', 'n', -1, 0]]),
    row(14, 7, [[150, 163, 1, '#2f6a50', ['m', '#2f6a50'], 'n', 'n', -1, 0]]),
    row(5.6, 6, [[164.6, 175, 1, '#a09c92', ['m', '#8a6a5c'], 'n', 'n', -1, 0]]),
    // ---- right: white hall with green sheet edges, brick shed, shed of raw bricks with blue windows
    row(-12.6, 9, [[14, 36, 1, '#dfe4e8', ['m', '#3f7a68'], 'n', 'n', -1, 0, { h: [4.6, 3] }]]),
    row(-9, 5, [[41, 55.6, 1, '#94705c', ['b', '#7a6a60'], 'n', 'n', -1, 0, { flank: ['b', '#94705c'] }]]),
    row(-6.2, 3.4, [[78.6, 84, 1, '#8a7060', ['b', '#7a6a60'], 'e', 'n', -1, 0]]),
    row(-6.2, 9, [[84.4, 90.4, 2, '#8a6654', ['m', '#8a7f74'], ['o', '#6a2f28'], ['w', '#3f7fa0'], -1, ['p', '#8f8a7c', 1.4], { h: [2.7, 1.8], flank: ['b', '#8a6654'] }]]),
  ],
  known: [[54.1, -1, 2, '#a9b0b8', 'f', 'n', 'n', -1, 0, { tank: 1, flank: ['n', '#a4acb4'] }], [178.5, -1, 1, '#dcc070', ['h', '#a8584a'], ['h', '#dcc070'], 'n', -1, 0]],
  boxes: cut([[24,-0.075],[46.5,-0.064],[63.1,-0.103],[81,-0.062],[101.9,-0.038],[121.9,-0.135],[137.4,-0.104],[165.3,-0.023]], [
    ...gate(2.6, 6.4, 3.8, { post: '#a9a498', h: 2, leaf: '#cfb8b4', open: false }), ...fence('brick', 7, 27.6, 3.6, { h: 1.6 }), ...fence('net', 52, 62, 3.6, { h: 1.1 }), [145, 3.8, 9.5, 0.06, 0, 0.9, '#5a564e', 1],
    ...wall(161, 177, 3.8, 1.9, '#a4a096', '#8f8b82'), ...fence('brick', 177.4, 192, 3.6, { h: 1.6 }), [165.6, 3.4, 2, 0.4, 0, 0.7, '#8a5a44', 2],
    ...gate(50.4, 54.6, -6.2, { post: '#a87058', h: 2.2, leaf: '#8a8f94', open: false }), ...fence('brick', 41, 50, -6.2, { h: 1.6 }), ...fence('brick', 55, 60, -5.6, { h: 1.6 }),
    [80.6, -5.2, 1.7, 0.03, 0.5, 1.6, '#b83438', 0], [98, -4.8, 3, 0.04, 0.6, 1.6, '#b8b4bc', 0], ...wall(154, 197, -5.6, 1.8, '#b4a888', '#9a8f74'),
  ]),
  plants: [[4, 5.4, 'keo', 1.1], [31, 4.6, 'bui', 0.9], [38, 5, 'bui', 0.9], [53, 5, 'mit', 1.1], [59, 5.2, 'mit', 1.2], [66, 5, 'chuoi', 0.9], [72, 4.8, 'bui', 1.1], [79, 4.6, 'bui', 1.1], [85, 4.6, 'bui', 0.7], [91, 4.6, 'bui', 1.1], [153, 4.8, 'xacu', 1.2], [158.4, 5, 'xacu', 1.2], [181, 5, 'nhan', 1.2], [187, 5, 'dudu', 1.1], [194, 5, 'nhan', 1.1],
    [20, -5.4, 'bui', 0.7], [30, -5.6, 'bui', 0.7], [44, -4.6, 'nhan', 1], [58, -7, 'xoai', 1], [75, -4.8, 'keo', 0.9], [83.6, -4.8, 'mit', 0.8], [104, -5, 'chuoi', 1.2], [109, -5.4, 'chuoi', 1.2], [114, -5, 'chuoi', 1.1], [121, -5.4, 'keo', 1], [127, -5, 'keo', 1.1], [133, -4.8, 'keo', 1.3], [139, -5.2, 'keo', 1.2], [145, -5, 'bui', 1.2], [156, -4.4, 'muong', 1.2], [164, -4.4, 'muong', 1.2], [173, -4.4, 'xacu', 1.1], [181, -4.4, 'muong', 1.1], [189, -4.4, 'xacu', 1.1]],
};
