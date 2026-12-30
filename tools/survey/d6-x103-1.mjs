// Lane off Đường Thủ Trung (dot-6/tim-x103.json), metres 4-124, both sides, noted by eye in Street View (Google car, September 2023), a stop every 25 m, once backwards; no picture is copied.
// s runs north-east, then north, then north-west; + = left, - = right. Carriageway 3.2 m. Beyond 125 the pictures follow another path: nothing is written there.
// EMPTY on purpose: left 28-124 (garden, bananas, orchard behind low walls); right 30-46 (garden), 60-124 (orchard). A last 1 = hidden, the look is a guess.
import { wall, gate, fence } from '../survey-kit.mjs';
const row = (e, d, list) => ({ e, d, list });
// a long wall is cut where the road bends (K: [s, tan of half the turn, + = to the left]) so that it follows the edge
const cut = (K, B) => B.flatMap(b => { const a = b[0] - b[2], z = b[0] + b[2], k = b[2] < 2 ? [] : K.filter(q => q[0] > a + 0.6 && q[0] < z - 0.6), P = [[a, 0], ...k, [z, 0]]; return k.length ? P.slice(1).flatMap((q, i) => { const s0 = P[i][0] + P[i][1] * b[1], s1 = q[0] - q[1] * b[1]; return s1 - s0 > 0.4 ? [[(s0 + s1) / 2, b[1], (s1 - s0) / 2, ...b.slice(3)]] : []; }) : [b]; });
export default {
  name: 'Ngõ x103', len: 159, reach: 28,
  line: [[21.114722,105.478267],[21.114867,105.478502],[21.115036,105.478713],[21.115113,105.478785],[21.115214,105.478795],[21.115384,105.478774],[21.115437,105.478726],[21.115555,105.478551],[21.11571,105.478317]],
  zone: [[3, 60, 3, 24], [3, 60, -24, -3]],
  drop: [],
  rows: [
    row(4.8, 9, [[12.8, 26.6, 2, '#c4ccd8', ['r', '#3f4a50'], ['h', '#c4ccd8'], ['b', '#5a6a80'], -1, ['p', '#a8503c', 1.4], { rail: 'posts', top: 'bars', flank: ['w', '#c4ccd8'] }]]),
    row(-4.6, 8, [[6.8, 20.4, 2, '#8f8e8a', ['m', '#8a8f8c'], 'n', 'n', -1, 0, { h: [3.6, 3.6], flank: ['n', '#8a8985'] }]]),
  ],
  known: [[33.8, 1, 2, '#cfcabc', 't', 'd', 'w', -1, 0, 1], [51.9, -1, 1, '#b8b4aa', ['m', '#8a5a48'], 'h', 'n', -1, 0], [52.7, -1, 2, '#cfc8b8', 'f', 'd', 'w', -1, 0, 1]],
  boxes: cut([[29.2,0.063],[58,0.072],[69.4,0.324],[80.6,0.104],[99.6,0.303],[107.3,0.122]], [
    // left: iron fence on a wall with an old net, black shade net, block wall with wire posts, brick wall with a mesh
    ...wall(4, 24, 3, 0.7, '#8a8478', '#7a746a'), ...fence('rail', 4, 24, 3, { h: 1.6, col: '#8f8a80' }), [38, 3.2, 11, 0.05, 0, 1.2, '#2f2f31', 1], ...fence('blocks', 50, 98, 3, { h: 1.1 }), ...fence('net', 50, 98, 3, { h: 1.7 }), ...fence('brick', 104, 123, 3, { h: 0.9 }), ...fence('net', 104, 123, 3, { h: 1.6 }),
    // right: brick wall with pillars, grey wall, gate pillars, block wall, block wall after the bend
    ...fence('brick', 27, 46, -3, { h: 1.2 }), ...wall(46.4, 57, -3, 2.1, '#a9a7a0', '#96948c'), [58.4, -3.2, 0.35, 0.35, 0, 2.3, '#a9a498', 1], [32, -2.95, 0.17, 0.17, 0, 8.4, '#a9a69c', 1], ...fence('blocks', 72, 90, -3, { h: 1.2 }), ...fence('blocks', 109, 123, -3, { h: 1.7 }),
  ]),
  plants: [[28, 4.6, 'nhan', 1.1], [33, 4.8, 'dudu', 1.1], [38, 4.6, 'nhan', 1], [43, 4.8, 'xacu', 1.2], [47, 4.6, 'chuoi', 1.1], [53, 4.4, 'chuoi', 1.2], [58, 4.6, 'chuoi', 1.2], [63, 4.8, 'chuoi', 1.1], [69, 4.4, 'keo', 0.8], [76, 4.4, 'chuoi', 1.3], [81, 4.6, 'chuoi', 1.3], [86, 4.8, 'chuoi', 1.2], [93, 4.4, 'nhan', 1.1], [105, 4.8, 'nhan', 1.2], [111, 4.6, 'nhan', 1.2], [117, 4.8, 'nhan', 1.2], [122, 4.6, 'nhan', 1.1],
    [24, -4.6, 'bui', 0.9], [31, -5, 'xoai', 1.2], [36, -4.8, 'xoai', 1.3], [42, -4.8, 'nhan', 1.2], [59.6, -5.4, 'bui', 1.1], [75, -5, 'bui', 1.1], [93, -4.6, 'nhan', 1.4], [98, -5.2, 'nhan', 1.4], [104, -4.8, 'nhan', 1.3]],
};
