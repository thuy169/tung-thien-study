// Lane without a name behind Đường tỉnh 416 (dot-6/tim-x075.json), metres 28-153, both sides, noted by eye in Street View (Google car, May 2023), a stop every 25 m, partly backwards; no picture is copied.
// s runs west, from 68 on north; + = left (south, then west), - = right. The first 28 m belong to the survey of the main road; the long school block on the right (54-153) already has its looks.
// EMPTY on purpose: left 65-70 (corner), 107-134 (garden behind a block wall). A last 1 = half hidden, the look is a guess.
import { wall, gate, fence } from '../survey-kit.mjs';
const row = (e, d, list) => ({ e, d, list });
// a long wall is cut where the road bends (K: [s, tan of half the turn, + = to the left]) so that it follows the edge
const cut = (K, B) => B.flatMap(b => { const a = b[0] - b[2], z = b[0] + b[2], k = b[2] < 2 ? [] : K.filter(q => q[0] > a + 0.6 && q[0] < z - 0.6), P = [[a, 0], ...k, [z, 0]]; return k.length ? P.slice(1).flatMap((q, i) => { const s0 = P[i][0] + P[i][1] * b[1], s1 = q[0] - q[1] * b[1]; return s1 - s0 > 0.4 ? [[(s0 + s1) / 2, b[1], (s1 - s0) / 2, ...b.slice(3)]] : []; }) : [b]; });
export default {
  name: 'Ngõ x075', len: 153, reach: 30,
  line: [[21.094127,105.472202],[21.094194,105.471916],[21.094265,105.471543],[21.094298,105.471549],[21.094379,105.471556],[21.094996,105.471732]],
  zone: [[34, 152, 3.2, 20], [29, 53, -14, -3.2]],
  drop: [[70, 103, 3, 26]],
  rows: [
    row(8.4, 8, [[42, 56.4, 1, '#cfcabc', ['m', '#8f8a80'], 'h', 'n', -1, 0]]),
    row(7.4, 6, [[57.6, 63.2, 1, '#8fb4cc', ['m', '#6f8fa4'], 'd', 'n', -1, 0]]),
    row(13.8, 8, [[56, 65, 2, '#d6d2c6', 'f', 'd', 'w', -1, 0, 1]]),
    row(9.6, 9, [[72, 81, 1, '#d2b8a8', ['t', '#a8483c'], 'h', 'n', -1, 0]]),
    row(9.4, 10, [[84.4, 92, 3, '#dcb45e', ['g', '#c07a3a'], 'd', ['b', '#8a5a34'], -1, 0]]),
    row(5.4, 7, [[93, 101, 1, '#b8604a', ['m', '#8a3034'], ['c', '#2f4a40'], 'n', -1, 0]]),
    row(4.6, 5, [[102, 106.6, 1, '#b8b4aa', 'f', ['f', '#8f9a92'], 'n', -1, 0]]),
    row(13.6, 9, [[135.4, 152.4, 1, '#c9b49a', ['t', '#a8504a'], 'h', 'n', -1, 0]]),
  ],
  known: [[38.8, -1, 3, '#e2d8b4', 'f', 'n', ['w', '#3f4a4c'], -1, 0, { flank: ['w', '#e2d8b4'] }], [62.6, -1, 2, '#e6dcb8', 'f', 'n', ['b', '#5a6a70'], -1, 0, { flank: ['w', '#e6dcb8'] }]],
  boxes: cut([[70.1,-0.969],[73.8,0.044],[82.8,-0.09]], [
    // left: yellow pillars with white balusters and a tiled gate, white steel gate and grey wall, pink gate, old gate, block wall with creepers, dark wooden fence
    ...fence('rail', 34.4, 40, 5.4, { h: 1.7, col: '#d8bc6a' }), ...gate(46, 49.6, 5.4, { post: '#d6ccb0', leaf: '#dfe1e0', open: false }), ...wall(50, 64, 5.4, 1.4, '#a9a69c', '#8f8c84'),
    ...gate(72.4, 75.6, 5, { post: '#d89aa0', h: 2.4, leaf: '#d8c890', open: false }), [74, 5, 2, 0.7, 2.5, 2.65, '#a8404a', 0], ...wall(76, 78.6, 5, 1.8, '#c9c6bc'), ...gate(79, 82.4, 5, { post: '#a08a5a', h: 2.3, leaf: '#4a3a34', open: false }),
    ...fence('blocks', 107, 120, 3.8, { h: 1.6 }), ...fence('vine', 107, 114, 3.7, { h: 1.7, col: '#6f8a5a' }), ...fence('brick', 120.4, 152, 3.8, { h: 0.9 }), [136.2, 3.8, 15.6, 0.04, 1.1, 1.2, '#3f2f2a', 0], [136.2, 3.8, 15.6, 0.04, 1.6, 1.7, '#3f2f2a', 0],
    // right: high beige wall, red roof of the bicycle stand behind it, white weathered wall with barbed wire
    ...wall(29.4, 50, -3.6, 2.2, '#d2bf96', '#b8a47c'), [39, -5.6, 9, 1.3, 2.3, 2.42, '#a8403c', 0], ...wall(54, 67, -3.5, 1.9, '#dccfa6', '#b8a47c'), ...wall(71, 150, -3.4, 2, '#cfccc2', '#a9a59a'),
  ]),
  plants: [[36, 4.4, 'nhan', 0.7], [44, 4.6, 'bui', 0.9], [55, 4.5, 'xoai', 0.9], [61, 4.5, 'xoai', 0.8], [84, 4.6, 'nhan', 0.9], [88, 4.6, 'bui', 1.2], [91.4, 4.6, 'nhan', 0.7], [110, 5.4, 'sau', 1.1], [117, 5.6, 'xacu', 1.1], [125, 5.6, 'sau', 1], [132, 5.4, 'nhan', 0.9], [143, 5.6, 'bui', 1.1], [148, 6, 'xoai', 0.9]],
};
