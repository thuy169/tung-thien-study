// Ngõ 494 thôn Tam Sơn (dot-6/tim-x100.json), metres 10-165, both sides, noted by eye in Street View (Google car, May 2023; the mouth July 2024), a stop every 25 m, once backwards; no picture is copied.
// s runs south-west from Đường tỉnh 413, + = left (south-east), - = right. Carriageway 4 m. The village hall at left 26-38 already has its looks.
// EMPTY on purpose: left 45-100 (trees, a yard), 128-165 (garden); right 0-26 (bushes), 28-48 (pond), 50-72 (orchard), 134-155 (orchard). A last 1 = hidden, the look is a guess.
import { wall, gate, fence } from '../survey-kit.mjs';
const row = (e, d, list) => ({ e, d, list });
// a long wall is cut where the road bends (K: [s, tan of half the turn, + = to the left]) so that it follows the edge
const cut = (K, B) => B.flatMap(b => { const a = b[0] - b[2], z = b[0] + b[2], k = b[2] < 2 ? [] : K.filter(q => q[0] > a + 0.6 && q[0] < z - 0.6), P = [[a, 0], ...k, [z, 0]]; return k.length ? P.slice(1).flatMap((q, i) => { const s0 = P[i][0] + P[i][1] * b[1], s1 = q[0] - q[1] * b[1]; return s1 - s0 > 0.4 ? [[(s0 + s1) / 2, b[1], (s1 - s0) / 2, ...b.slice(3)]] : []; }) : [b]; });
export default {
  name: 'Ngõ 494 thôn Tam Sơn', len: 165, reach: 32,
  line: [[21.122514,105.456008],[21.122438,105.455887],[21.122324,105.455712],[21.122263,105.455574],[21.122179,105.455459],[21.122061,105.455345],[21.122039,105.455315],[21.122019,105.455295],[21.12197,105.455238],[21.121955,105.455195],[21.121932,105.455099],[21.121912,105.455007],[21.121907,105.454947],[21.121869,105.454857],[21.121827,105.454802],[21.121775,105.454772],[21.121695,105.454752]],
  zone: [[60, 164, 3, 30], [132, 164, -20, -3]],
  drop: [],
  rows: [
    // ---- left: long one-storey house with a dark tiled roof behind a pale blue wall, sheet shed
    row(10, 10, [[104.6, 121, 1, '#c9a79c', ['h', '#4a4f5c'], ['h', '#7a3a2c'], 'n', -1, 0]]),
    row(3.8, 5, [[121.6, 128.4, 1, '#b8bfc4', ['b', '#8a8a84'], 's', 'n', -1, 0]]),
    row(18.8, 8, [[94, 100.4, 1, '#a4583f', ['t', '#8a4a38'], 'n', 'n', -1, 0]]),
    // ---- right
    row(-6.4, 8, [[156.4, 161.8, 1, '#cfcabc', ['m', '#8a8f8c'], 'h', 'n', -1, 0, 1]]),
  ],
  known: [
    [79.8, -1, 1, '#8a3a2c', ['t', '#7a3f30'], ['w', '#7a2f22'], 'n', -1, 0], [96.1, -1, 1, '#b4afa4', ['t', '#b05238'], 'n', 'n', -1, 0], [113.9, -1, 1, '#b0aca2', ['t', '#a8523a'], 'n', 'n', -1, 0, 1], [116.7, -1, 2, '#d8d2c2', 't', 'd', 'b', -1, 0, 1],
  ],
  boxes: cut([[37.2,-0.084],[53.1,0.111],[68.2,0.087],[85.9,-0.086],[89.8,0.077],[92.9,-0.038],[100.9,-0.195],[105.6,-0.053],[125.7,-0.07],[132,0.169],[142.2,0.131],[149.6,0.198],[156.2,0.134]], [
    // left: iron fence of the hall with a red banner (no words), brick pillars, pale blue wall and gate with a tiled roof, brick wall
    ...fence('rail', 12, 44, 3.6, { h: 1.6, col: '#7a6a50' }), [31, 3.5, 5, 0.03, 0.7, 1.3, '#c0342c', 0], [76, 3.6, 0.35, 0.35, 0, 1.7, '#8a5a44', 1], [81, 3.6, 0.35, 0.35, 0, 1.7, '#8a5a44', 1], ...wall(103.6, 111.4, 3.4, 1.6, '#a4b8c8', '#6f8aa4'), ...gate(112, 116, 3.8, { post: '#a9b8c4', h: 2.8, w: 0.55, leaf: '#6a625c', lh: 2.4, open: false }), [114, 3.8, 3.2, 1.4, 3, 3.25, '#4a4f5a', 0], ...wall(116.6, 121, 3.4, 1.6, '#b4c4d0', '#6f8aa4'),
    ...fence('brick', 129, 152, 3.2, { h: 1.3 }), ...wall(159.6, 164, 3.4, 1.7, '#c9d4dc', '#a9b8c4'),
    // right: brick wall, stone gate of the communal house with two tiers of curved tiles, grey wall, brick wall, curved brick wall, round trough
    ...fence('brick', 57, 70.6, -3.2, { h: 1.5 }), ...[71.4, 73.2, 76.4, 78.2].map(s => [s, -3.6, 0.32, 0.32, 0, 3.3, '#a9a396', 1]), [74.8, -3.6, 1.4, 0.06, 0, 2.8, '#3a3634', 1], [74.8, -3.6, 4.4, 0.9, 3.3, 3.5, '#6f6a62', 0], [74.8, -3.6, 2, 0.5, 3.5, 4.2, '#a9a396', 0], [74.8, -3.6, 2.6, 0.9, 4.2, 4.5, '#6f6a62', 0], ...wall(78.6, 82.6, -3.2, 1.7, '#94907f', '#7f7b6e'), ...fence('brick', 83, 87, -3.2, { h: 1.6 }), ...fence('brick', 136, 154, -3.4, { h: 1.6 }),
    [62, 3.5, 0.18, 0.16, 0, 8.4, '#a9a69c', 1], [86, 3.5, 0.18, 0.16, 0, 8.4, '#a9a69c', 1],
  ]),
  plants: [[8, 5, 'keo', 1], [14, 5.6, 'cau', 1.2], [47, 4.4, 'mit', 1.2], [52, 4.6, 'mit', 1.2], [58, 4.8, 'mit', 1.2], [65, 4.6, 'nhan', 1.2], [71, 4.8, 'mit', 1.1], [84, 5, 'keo', 1], [88, 5.4, 'keo', 1], [92, 5, 'nhan', 1.2], [96, 6.4, 'keo', 1], [107, 4.6, 'bui', 0.8], [110, 5.2, 'keo', 0.8], [133, 4.4, 'xoai', 1.1], [139, 4.8, 'nhan', 1.1], [145, 4.6, 'xoai', 1], [150, 4.4, 'chuoi', 0.9],
    [18, -4.6, 'cauvua', 1], [23, -5, 'keo', 1.1], [48, -4.8, 'da', 1.2], [59, -4.8, 'mit', 1.1], [64, -5, 'nhan', 1.1], [69, -4.8, 'mit', 1], [82, -6.4, 'xoai', 1.6], [139, -5, 'nhan', 1.2], [145, -5.2, 'xoai', 1.2], [151, -5, 'nhan', 1.2]],
};
