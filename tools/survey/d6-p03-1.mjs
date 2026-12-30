// The road from the dyke road to Đường Phú Thịnh (dot-6/tim-p03.json), metres 304-461, both sides. Noted by eye in Street View (Google car, May 2026), one place every 25 m; no picture is copied. Metres 0-304 of that line (hamlet
// beyond the dyke road) have no Google picture and are not touched. Places from sight lines and mapped outlines, good to about 3 m. s here = metres of the whole line minus 304.4 (function M). e = metres to the side, + = left (east), - = right.
// Left: verge with trees 308-388 (lane 360), pallets, green sheet shed, three houses, long old house of two storeys, lane at 461. Right: EMPTY 308-436, levelled land behind a hedge of bushes; then houses to the corner. A last 1 = the look is a guess.
import { wall, gate } from '../survey-kit.mjs';
const O = 304.4, M = (r, n = 1) => r.map((v, i) => i < n ? +(v - O).toFixed(2) : v), all = (l, n) => l.map(r => M(r, n));
export default {
  name: 'Đường ra đê Phú Thịnh', len: 157.1, reach: 24,
  line: [[21.155802,105.489156],[21.155334,105.488958],[21.154462,105.488663]],
  zone: all([[308, 457, 4, 22], [308, 457, -26, -4]], 2),
  drop: all([[409, 430, 4, 27], [434.6, 447, 4, 19.5], [436, 457, -16, -3]], 2),
  pave: [],      // bare concrete before the houses: tools/road-looks-d6-p.json
  rows: [
    { e: 6.2, d: 10, list: all([[399, 414.2, 1, '#2f7a5c', ['m', '#7f8a88'], ['s', '#2f7a5c'], 'n', -1, 0]], 2) },
    { e: 5.8, d: 13, list: all([[414.8, 419.4, 3, '#eceef0', 'f', ['a', '#5f7a74'], ['bw', '#4a5058'], -1, '#5f9a84', { top: 'wall', flank: 'n' }], [419.8, 424.8, 3, '#e4d8c0', ['g', '#a87a50'], 'o', 'b', [['TÔN · SẮT THÉP', 1.2, '#2f4f9a'], ['ĐIỆN MÁY', 1.1, '#2f4f9a', '#eceef0', 4.4]], 0, { rail: 'posts' }], [425.2, 429, 1, '#a89a88', ['m', '#8a7a70'], ['a', '#5a4a44'], 'n', -1, 0]], 2) },
    { e: 7.6, d: 9, list: all([[434.8, 446.4, 2, '#b7a48a', ['m', '#8a5040'], ['s', '#4f7a64'], ['w', '#5f86a8'], -1, '#a8584c', { flank: 'n' }]], 2) },
    { e: -5, d: 11, list: all([[437, 449.4, 2, '#e2d8bc', ['m', '#8f9490'], ['a', '#6f6a68'], ['w', '#4f6a9a'], -1, ['p', '#8f9a98', 1.4], { flank: ['n', '#dccfae'] }], [449.8, 455.4, 1, '#d8d4c8', ['m', '#7f8a94'], 'o', 'n', ['HÀNG TIÊU DÙNG', 1, '#2f4f94'], 0]], 2) },
  ],
  known: [M([378, 17, 1, '#a9a8a0', ['m', '#8a8f8c'], 'n', 'n', -1, 0, 1])],
  boxes: all([
    // stacks of pallets on the verge
    ...[[384, 5.4], [387.6, 5.6], [391, 5.8], [394.4, 6.6]].map(([s, e], i) => [s, e, 1.2, 0.9, 0, 0.9 + (i % 2) * 0.6, i % 2 ? '#b08a64' : '#c0a27c', 1]),
    // steel arch over the mouth of the lane beside the old house
    ...[449.6, 456.6].map(s => [s, 5.4, 0.12, 0.12, 0, 4.2, '#a8483c', 1]), [453.1, 5.4, 3.5, 0.06, 3.6, 4.2, '#c03a34', 0],
    // blue road sign before the dyke road
    [312, -5, 0.05, 0.05, 0, 1.9, '#8f9498', 0], [312, -5.6, 0.04, 0.9, 1.3, 2.1, '#2f5aa8', 0],
  ]),
  trees: { size: 1, gaps: [], rows: [] },
  plants: all([
    ...[316, 321, 326, 331, 337, 342, 348, 353].map((s, i) => [s, 6 + (i % 3) * 1.2, i % 3 ? 'nhan' : 'bui', 0.9 + (i % 2) * 0.2]), [354.6, 8.4, 'mit', 0.8], [365, 7.4, 'xacu', 0.9], [369, 8, 'xacu', 1], [374, 7, 'bui', 1.1], [379, 7, 'nhan', 1], [384, 8, 'nhan', 1], [389, 8, 'nhan', 1], [396, 8, 'nhan', 0.9], [433, 6.4, 'nhan', 0.8], [447.6, 6, 'xoai', 0.9],
    ...[334, 340, 346, 353, 360, 367, 373, 380, 387, 394, 400, 406, 411, 416, 421, 426, 431].map((s, i) => [s, -5.4 - (i % 3) * 0.7, ['bui', 'nhan', 'xoai'][i % 3], [1.1, 0.8, 0.7][i % 3]]), [435, -5.2, 'sau', 0.8],
  ]),
  palms: [],
};
