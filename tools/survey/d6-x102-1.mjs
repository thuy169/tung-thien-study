// Earth lane without a name (dot-6/tim-x102.json), metres 2-168, both sides, noted by eye in Street View (Google car, September 2023), a stop every 25 m; no picture is copied.
// s runs west, from 130 on south-west; + = left (south), - = right. A lane between high walls: few houses can be seen. Carriageway 3 m.
// EMPTY on purpose: left 30-47 (trees behind a wall), 58-78 (orchard); right 3-49 (wall with sheets), 50-61 (earth yard), 74-158 (trees behind walls). A last 1 = hidden, the look is a guess.
import { wall, gate, fence } from '../survey-kit.mjs';
const row = (e, d, list) => ({ e, d, list });
// a long wall is cut where the road bends (K: [s, tan of half the turn, + = to the left]) so that it follows the edge
const cut = (K, B) => B.flatMap(b => { const a = b[0] - b[2], z = b[0] + b[2], k = b[2] < 2 ? [] : K.filter(q => q[0] > a + 0.6 && q[0] < z - 0.6), P = [[a, 0], ...k, [z, 0]]; return k.length ? P.slice(1).flatMap((q, i) => { const s0 = P[i][0] + P[i][1] * b[1], s1 = q[0] - q[1] * b[1]; return s1 - s0 > 0.4 ? [[(s0 + s1) / 2, b[1], (s1 - s0) / 2, ...b.slice(3)]] : []; }) : [b]; });
export default {
  name: 'Ngõ x102', len: 172, reach: 30,
  line: [[21.114363,105.477702],[21.114355,105.477593],[21.114344,105.477482],[21.114308,105.477397],[21.114295,105.477325],[21.114289,105.477258],[21.114293,105.477194],[21.114312,105.477124],[21.114335,105.477058],[21.11435,105.47697],[21.11435,105.476893],[21.114343,105.476829],[21.114336,105.476771],[21.114321,105.476673],[21.114276,105.476563],[21.114225,105.476452],[21.114122,105.476391],[21.11407,105.47635],[21.11404,105.476334],[21.113979,105.476376],[21.113929,105.476396]],
  zone: [[4, 166, 3, 18], [4, 152, -14, -3]],
  drop: [],
  rows: [
    row(4.4, 5, [[13, 21, 2, '#a9a9a6', ['m', '#8a7a64'], 'n', 'n', -1, 0, { flank: ['n', '#a9a9a6'] }]]),
    row(7.4, 6, [[9, 12.8, 1, '#c9c4b6', ['m', '#8a9a94'], 'h', 'n', -1, 0]]),
    row(3.2, 5, [[47.6, 56.4, 1, '#a09a90', ['m', '#8a6a4a'], 'n', 'n', -1, 0]]),
    row(5, 8, [[100.4, 115, 1, '#b8a894', 't', 'h', 'n', -1, 0, 1]]),
    row(3.8, 4, [[124, 131.6, 1, '#c49a88', ['b', '#a89a84'], 'n', 'n', -1, 0, { flank: ['b', '#b48a78'] }]]),
    row(5.6, 9, [[141, 153, 2, '#d2c8b4', 'f', 'd', 'w', -1, 0, 1]]),
    row(-3.2, 4.4, [[62, 73, 1, '#a49a8c', ['b', '#a8a294'], 'n', 'n', -1, 0]]),
  ],
  known: [[85.4, 1, 2, '#6f6e6a', 'f', 'n', 'n', -1, 0, { flank: ['n', '#6f6e6a'] }]],
  boxes: cut([[22.9,0.161],[32.6,-0.118],[40.2,-0.048],[47.2,-0.081],[53.9,-0.108],[61.5,-0.037],[68.8,0.088],[78.1,0.09],[86,0.058],[109.1,0.125],[134.4,0.314],[147.5,-0.065],[154.6,0.087],[158.3,0.57],[166.4,-0.108]], [
    // left: plastered wall and iron gate of the corner house, block walls, brick wall with a mesh
    ...gate(5, 7.6, 3.6, { post: '#a9a498', h: 2.4, w: 0.5, leaf: '#2f2f31', open: false }), ...wall(8.2, 15, 3.4, 2.1, '#a89f90', '#94705c'), ...fence('blocks', 30, 47, 3, { h: 1.8 }), ...fence('blocks', 56.8, 74, 3, { h: 1.8 }), ...fence('blocks', 74.4, 91, 3, { h: 1.6 }), ...fence('brick', 97, 113, 3, { h: 1.1 }), ...fence('net', 97, 113, 3, { h: 1.9 }), ...fence('blocks', 113.4, 123.6, 3, { h: 1.6 }), ...fence('brick', 141, 153, 3.2, { h: 1.2 }),
    // right: block wall with yellow sheets, wall and creepers, transformer, high block wall, wall with a tiled lattice
    ...fence('blocks', 4, 48.6, -3, { h: 1.6 }), [30, -3, 16, 0.04, 1.6, 2.4, '#b8a070', 0], ...fence('blocks', 76, 82, -3, { h: 1.7 }), ...fence('vine', 82.4, 121, -3, { h: 1.9, col: '#6f8a4a' }), [108, -3.3, 0.2, 0.2, 0, 9, '#9a9a94', 1], [108, -3.3, 0.7, 0.4, 5, 6, '#7a7f80', 0], ...wall(122, 154, -3, 2.1, '#7a766c', '#6a665e'),
  ]),
  plants: [[33, 4.6, 'xacu', 1.3], [38, 4.8, 'sau', 1.3], [43, 4.6, 'nhan', 1.2], [59, 4.4, 'xacu', 1.3], [63, 4.8, 'nhan', 1.2], [69, 4.6, 'mit', 1.1], [75, 4.6, 'nhan', 1.2], [98.6, 4.6, 'bui', 1.2], [106, 4.4, 'bui', 1.1], [117, 4.6, 'sau', 1.2], [122, 5, 'xacu', 1.2], [139.6, 4.6, 'nhan', 1.1], [160, 4.6, 'xacu', 1],
    [47, -4.6, 'nhan', 1], [66, -8.6, 'xoai', 1.4], [75, -4.6, 'xoai', 1.4], [80, -4.8, 'nhan', 1.3], [86, -4.6, 'nhan', 1.3], [92, -5, 'xacu', 1.3], [98, -4.8, 'xoai', 1.2], [104, -5, 'nhan', 1.2], [112, -4.8, 'bui', 1.2], [118, -4.6, 'chuoi', 1], [123, -4.6, 'chuoi', 1.1], [131, -4.8, 'nhan', 0.9], [140, -4.8, 'xoai', 1.3], [147, -5, 'xoai', 1.3]],
};
