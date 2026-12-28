// ĐT413, metres 5050-5560 of the whole road (dot-6/tim-dt413.json), after the stretch of d1-dt413-xuan-khanh.mjs (its houses stay): houses behind the new left carriageway, right a few sheds and then fields.
// Both sides, noted by eye in Street View (Google car, May 2026; one place at 5324 May 2023), one place every 20-30 m; no picture is copied. Places from sight lines and footprints, good to about 3 m.
// All s here are metres of the WHOLE road; whole() at the end turns them into metres of this file. e = metres to the side of the MAPPED line, + = left (south-west), - = right.
// In May 2026 a building site: right carriageway in use, left one with a bare base, a kerb between them.
// EMPTY on purpose: left 5152-5166, 5182-5196, 5303-5325, 5332-5349, 5362-5416 (fields), 5443-5476, 5484-5554 (red sheet fence; footprints at 5527-5545 could not be seen behind the road machines); right 5178-5195, 5205-5224, 5233-5434, 5448-5560 fields.
import { wall, fence, canopy } from '../survey-kit.mjs';
// light gates and railings: the pieces the game draws itself, not a box for every bar
const gate = (a, b, e, { post = '#e6d6a8', h = 2.7, leaf = '#2a2c30', open = true } = {}) => [...[a, b].map(s => [s, e, 0.3, 0.3, 0, h, post, 1]), ...(open ? [] : fence('gate', a + 0.3, b - 0.3, e, { h: h - 0.5, col: leaf }))];
const rails = (a, b, e, { post = '#e6d6a8', h = 2.1 } = {}) => fence('rail', a, b, e, { h, col: post });
const O = 5049.24, whole = (V) => { const m = (r, n) => r.map((v, i) => i < n ? +(v - O).toFixed(2) : v), t = (k, n) => (V[k] || []).map(r => m(r, n)); return { ...V, len: +(V.len - O).toFixed(2), zone: t('zone', 2), pave: t('pave', 2), clear: t('clear', 2), boxes: t('boxes', 1), rows: V.rows.map(r => ({ ...r, list: r.list.map(q => m(q, 2)) })), trees: { ...V.trees, rows: V.trees.rows.map(([e, st, a, b, k]) => [e, st, +(a - O).toFixed(2), +(b - O).toFixed(2), k]) } }; };
const H = (e, d, ...r) => ({ e, d, list: [r] }), one = (s, e, kind) => [e, 1, s + 1.25, s + 1.25, kind];
const kerb = (L) => L.flatMap(([a, b, e, f]) => { const n = Math.ceil((b - a) / 12), l = (b - a) / n; return Array.from({ length: n }, (_, i) => [a + l * (i + 0.5), +(e + (f - e) * (i + 0.5) / n).toFixed(2), l / 2, 0.14, 0, 0.32, '#c8c2b0', 1]); });
// the second carriageway as flat strips, [from, to, e a, e b, colour]
const base = (L) => L.flatMap(([a, b, e, f, c]) => { const n = Math.ceil((b - a) / 14), l = (b - a) / n; return Array.from({ length: n }, (_, i) => [a + l * (i + 0.5), (e + f) / 2, l / 2 + 0.1, (f - e) / 2, 0, 0.045, c, 0]); });
export default whole({
  name: 'Đường tỉnh 413', len: 5560, reach: 45,
  line: [[21.1417121,105.4323526],[21.1417951,105.4322792],[21.1418621,105.4322192],[21.1419414,105.4321475],[21.141959,105.4321256],[21.1421837,105.4318511],[21.1422121,105.4318211],[21.1424781,105.4315918],[21.142616,105.431342],[21.1428543,105.430883],[21.1431469,105.4303211],[21.1433039,105.4300197],[21.1442263,105.4291631],[21.1447126,105.4287297],[21.144909,105.4285977],[21.1449602,105.4285464]],
  zone: [[5052, 5560, 4, 40], [5077, 5560, -30, -4]],
  pave: [],
  rows: [
    // left
    H(15, 6, 5063, 5068.5, 1, '#ecece8', 'f', ['g', '#7fae8e'], 'n', -1, 0), H(22, 12, 5063.5, 5070.5, 3, '#e8e8e4', ['h', '#a8443a'], 'd', 'b', -1, 0),
    H(20, 12, 5079, 5093, 2, '#e8dcbc', ['h', '#6f675e'], 'h', 'w', -1, 0), H(17, 18, 5099, 5107, 3, '#dcdcd6', 'f', 'd', ['b', '#e6e6e2'], -1, 0, { rail: 'posts' }), H(22, 10, 5107.3, 5113, 3, '#d8d0c0', ['h', '#8a4a3a'], 'd', 'w', -1, 0),
    H(15, 15, 5113.6, 5121.5, 3, '#dadcda', ['g', '#a8483a'], 'h', ['b', '#e8e8e4'], -1, 0, { rail: 'posts' }), H(17, 12, 5129, 5140, 1, '#ecdfb0', 'f', 'd', 'n', -1, 0),
    H(16, 14, 5167, 5181, 3, '#a8604a', 'f', 'e', 'k', -1, 0, { flank: 'k' }),
    H(19, 12, 5197.8, 5209.2, 1, '#7fb0d4', ['h', '#5a4c46'], ['h', '#b0683a'], 'n', -1, 0), H(17, 6, 5210, 5214.5, 1, '#4f7fb8', ['m', '#4f7fc0'], 'e', 'n', -1, 0),
    H(20, 18, 5224.8, 5230, 2, '#ecdca4', ['h', '#a8443a'], 'd', ['g', '#5f7486'], -1, 0), H(21, 13, 5245.3, 5251.4, 2, '#e8dcb8', 'g', 'd', 'b', -1, ['s', '#4f8a64', 2]),
    H(18, 18, 5267.3, 5273.7, 2, '#d8d8d4', 'f', 'e', 'w', -1, 0), H(18, 18, 5276.5, 5282, 3, '#ecece8', ['g', '#a8403a'], 'd', 'b', -1, 0),
    H(12, 14, 5288, 5302, 1, '#a8684e', ['m', '#2f5a42'], ['x', '#8f9490'], 'n', -1, 0, { h: [4.6, 3], flank: 'k' }),
    H(17, 22, 5326, 5331, 3, '#8fb4d6', 'f', 'd', 'b', -1, 0, { flank: 'p' }), H(17, 5, 5349.8, 5355, 1, '#ddd8cc', 'f', ['x', '#b8b4a8'], 'n', -1, 0), H(24, 12, 5352, 5361, 2, '#ecece8', ['g', '#7f8486'], 'h', 'b', -1, 0),
    H(23, 10, 5416.7, 5426, 1, '#b8b4aa', ['h', '#a84a3c'], 'h', 'n', -1, 0), H(18, 16, 5431.5, 5442, 2, '#a9a69e', ['m', '#8a4450'], 'e', 'w', -1, 0, { flank: 'p' }), H(20, 12, 5477, 5483, 2, '#e4c4b8', ['g', '#8a5a48'], 'd', 'b', -1, 0),
    // right
    H(-10, 7, 5079.5, 5085.6, 1, '#4f8a64', ['m', '#4f8a64'], ['c', '#a8322c'], 'n', -1, 0), H(-12, 3.6, 5091, 5097.8, 1, '#e2dccc', 'f', ['x', '#cfc8b4'], 'n', -1, 0), H(-16, 8, 5091.2, 5098, 2, '#e8e8e4', ['m', '#b03c34'], 'd', 'w', -1, 0),
    H(-13.5, 5, 5126.4, 5132, 1, '#e6dab8', ['t', '#a84a38'], ['d', '#6a4632'], 'n', -1, 0), H(-14, 5, 5132.4, 5139.6, 1, '#9a978e', 'm', 's', 'n', -1, 0), H(-12, 5, 5141, 5144.6, 1, '#cfc8b8', 'm', ['x', '#9a9d9c'], 'n', -1, 0),
    H(-13, 10, 5144.8, 5148.6, 3, '#dc8a4c', 'f', 'd', 'b', -1, 0), H(-11, 4, 5149.5, 5153, 1, '#b4aea0', 'm', 'e', 'n', -1, ['s', '#7f9ab0', 1.8]), H(-12, 5, 5153.4, 5160, 1, '#e6e6e0', 'm', 'd', 'n', -1, 0),
    H(-9, 11, 5166, 5177, 1, '#c9c2b4', ['m', '#a8443a'], ['a', '#8f9496'], 'n', -1, ['s', '#4f7fc0', 2.4]), H(-9, 4, 5196.5, 5204, 1, '#7f8a7c', ['m', '#6f7f74'], 'e', 'n', -1, 0), H(-10, 5, 5225, 5232, 1, '#4a4c4a', ['m', '#3a3c3a'], 'e', 'n', -1, 0),
    H(-20, 7, 5435, 5442, 1, '#cfc8b4', 't', 'h', 'n', -1, 0, 1), H(-9, 8, 5442.2, 5447, 1, '#d8d2c2', 'm', 'o', 'n', [0, 0.8, '#e8c42a', '#b71c1c'], ['s', '#2b2b2c', 2.4]),
  ],
  known: [],
  boxes: [
    ...base([[5088, 5104, 7, 13], [5104, 5150, 3, 10], [5150, 5190, 6.4, 13.4], [5204, 5270, 6.4, 13.4], [5270, 5350, 4.2, 11.2], [5350, 5420, 6, 13], [5434, 5552, 5, 12]].map((q) => [...q, q[0] < 5400 ? '#a59a82' : '#9a9890'])),
    ...kerb([[5088, 5113, 4, -0.6], [5113, 5146, -0.4, 0.8], [5146, 5165, 1.2, 4.2], [5165, 5190, 4.2, 4.1], [5203, 5260, 4, 3.2], [5260, 5308, 3, 1.1], [5308, 5334, 1, 0.4], [5334, 5406, 0.5, 4], [5406, 5420, 4, 3.7], [5434, 5486, 3.2, 1.2], [5486, 5552, 1.4, 3]]),
    // left: small red gate with a tiled roof, blue tarps, red sheet fence, brick strip before the hall
    ...[5057, 5060.6].map(s => [s, 14, 0.3, 0.3, 0, 2.8, '#b0483c', 1]), [5058.8, 14, 2.4, 0.7, 2.8, 3.1, '#a84a38', 0], [5078, 14.4, 5.4, 1.6, 2.2, 2.3, '#3f6fb8', 0], ...[5073, 5083].flatMap(s => [[s, 13, 0.05, 0.05, 0, 2.2, '#8f9498', 1], [s, 15.8, 0.05, 0.05, 0, 2.2, '#8f9498', 1]]),
    ...fence('site', 5096, 5106, 13, { col: '#a83c38', h: 2 }), ...fence('site', 5505, 5525, 15, { col: '#a83c38', h: 2 }), ...gate(5477.6, 5482.6, 16, { post: '#d8c4b4', leaf: '#6a4632', open: false, h: 2.3 }),
    ...canopy(5222.4, 5226.6, 15, 17.5, '#a8443a', 2.8),
    // porch columns of the grey villa
    [5114.4, 13.4, 0.18, 0.18, 0, 3, '#e8e8e4', 1], [5120.6, 13.4, 0.18, 0.18, 0, 3, '#e8e8e4', 1], [5117.5, 14.1, 3.5, 0.95, 3, 3.2, '#a8483a', 0],
    // red gate posts with a banner over the lane at 5558
    ...[5554.6, 5561.4].map(s => [s, 15, 0.3, 0.3, 0, 4.6, '#b8302a', 1]), [5558, 15, 3.4, 0.08, 4, 4.7, '#c8322c', 0],
    // right: wall between the hut and the sheds, tank on the net shed, stone benches at the little shop
    ...wall(5133, 5140.8, -11.6, 1.7, '#b8785c', '#d8d4c8'), [5228.5, -12.6, 0.6, 0.6, 2.7, 3.9, '#b8bcc0', 0], ...[5443, 5446].flatMap(s => [[s, -6.9, 0.6, 0.2, 0.3, 0.42, '#b9b4a8', 0], [s, -6.9, 0.4, 0.14, 0, 0.3, '#b9b4a8', 1]]),
    ...wall(5160.4, 5165.6, -11.6, 1.6, '#a9a69c', '#8a857a'),
  ],
  trees: { size: 1, rows: [one(5124, -19, 'nhan'), one(5136, -20, 'xoai'), one(5141, -19, 'xoai'), one(5162, -15, 'nhan'), one(5186, -13, 'bui'), one(5192, -12, 'xoai'), one(5209, -13, 'nhan'), one(5434, -14, 'nhan'), one(5450, -15, 'nhan'), one(5432, -25, 'xoai'),
    one(5095, 26, 'xoai'), one(5125, 21, 'nhan'), one(5146, 22, 'xoai'), one(5156, 24, 'nhan'), one(5190, 22, 'chuoi'), one(5219, 21, 'nhan'), one(5237, 22, 'xoai'), one(5259, 22, 'chuoi'), one(5310, 19, 'nhan'), one(5318, 22, 'chuoi'), one(5341, 21, 'xoai'), one(5367, 26, 'nhan'), one(5452, 23, 'xoai'), one(5466, 24, 'nhan'), one(5490, 24, 'xoai'), one(5512, 22, 'keo'), one(5534, 22, 'keo'), one(5545, 24, 'keo')], gaps: [] },
  palms: [],
});
