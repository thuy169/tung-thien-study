// ĐT413, metres 5560-6110 of the whole road (dot-6/tim-dt413.json): a hamlet left at 5598-5724 behind the new carriageway, maize fields, a few houses at 5986-6042 and the bamboo where the new street ends; right fields.
// Both sides, noted by eye in Street View (Google car, May 2026), one place every 25 m along the hamlet, every 80 m in the fields; no picture is copied. Places from sight lines and footprints, good to about 3 m.
// All s here are metres of the WHOLE road; whole() at the end turns them into metres of this file. e = metres to the side of the MAPPED line, + = left (south-west), - = right.
// The left carriageway has its black asphalt from 5620 on, but no traffic (May 2026).
// EMPTY on purpose: left 5562-5597, 5612-5640, 5725-5985 (maize; villas far behind), 6043-6110; right all of it (rice, vegetables, trees near 6070).
import { wall, fence, canopy } from '../survey-kit.mjs';
// light gates and railings: the pieces the game draws itself, not a box for every bar
const gate = (a, b, e, { post = '#e6d6a8', h = 2.7, leaf = '#2a2c30', open = true } = {}) => [...[a, b].map(s => [s, e, 0.3, 0.3, 0, h, post, 1]), ...(open ? [] : fence('gate', a + 0.3, b - 0.3, e, { h: h - 0.5, col: leaf }))];
const rails = (a, b, e, { post = '#e6d6a8', h = 2.1 } = {}) => fence('rail', a, b, e, { h, col: post });
const O = 5558.32, whole = (V) => { const m = (r, n) => r.map((v, i) => i < n ? +(v - O).toFixed(2) : v), t = (k, n) => (V[k] || []).map(r => m(r, n)); return { ...V, len: +(V.len - O).toFixed(2), zone: t('zone', 2), pave: t('pave', 2), clear: t('clear', 2), boxes: t('boxes', 1), rows: V.rows.map(r => ({ ...r, list: r.list.map(q => m(q, 2)) })), trees: { ...V.trees, rows: V.trees.rows.map(([e, st, a, b, k]) => [e, st, +(a - O).toFixed(2), +(b - O).toFixed(2), k]) } }; };
const H = (e, d, ...r) => ({ e, d, list: [r] }), one = (s, e, kind) => [e, 1, s + 1.25, s + 1.25, kind];
const kerb = (L) => L.flatMap(([a, b, e, f]) => { const n = Math.ceil((b - a) / 12), l = (b - a) / n; return Array.from({ length: n }, (_, i) => [a + l * (i + 0.5), +(e + (f - e) * (i + 0.5) / n).toFixed(2), l / 2, 0.14, 0, 0.32, '#c8c2b0', 1]); });
// the second carriageway as flat strips, [from, to, e a, e b, colour]
const base = (L) => L.flatMap(([a, b, e, f, c]) => { const n = Math.ceil((b - a) / 14), l = (b - a) / n; return Array.from({ length: n }, (_, i) => [a + l * (i + 0.5), (e + f) / 2, l / 2 + 0.1, (f - e) / 2, 0, 0.045, c, 0]); });
export default whole({
  name: 'Đường tỉnh 413', len: 6110, reach: 45,
  line: [[21.1447126,105.4287297],[21.144909,105.4285977],[21.1449602,105.4285464],[21.1452005,105.4281989],[21.1454698,105.427711],[21.1456477,105.4273694],[21.1463281,105.4263159],[21.1464405,105.4261417],[21.1464948,105.4260771],[21.1467802,105.4257681],[21.1470301,105.4256017],[21.1472334,105.4255236],[21.1475767,105.4254763],[21.1480769,105.425525],[21.1485472,105.425284],[21.1488624,105.4250523]],
  zone: [[5560, 6110, 4, 42], [5560, 6110, -40, -4]],
  pave: [],
  rows: [
    H(26, 8, 5598, 5604.5, 1, '#b8443a', 'm', 'o', 'n', -1, 0), H(26, 10, 5605, 5611, 3, '#e6dcc4', 'f', 'd', ['b', '#ecece8'], -1, 0, { rail: 'posts' }), H(25, 9, 5641.5, 5649, 1, '#a89c8c', 'm', 'd', 'n', -1, 0),
    H(27, 12, 5650, 5657.2, 2, '#ecece8', ['g', '#7f8486'], 'd', 'b', -1, 0), H(27, 12, 5658, 5664.5, 2, '#d6d6d2', ['g', '#8a4a3c'], 'd', 'b', -1, 0), H(27, 18, 5666, 5675, 2, '#ecece8', ['h', '#a8443a'], 'd', ['w', '#4a78b0'], -1, 0, { flank: ['p', '#8a6a54'] }),
    H(28, 12, 5685, 5695, 2, '#dccf98', ['g', '#8a8c8a'], 'h', 'w', -1, 0), H(27, 14, 5700, 5704.6, 3, '#ecece8', 'g', 'd', 'b', -1, 0), H(27, 18, 5707, 5714, 3, '#ecece8', 'f', 'd', 'b', -1, 0), H(27, 18, 5716.5, 5724, 3, '#dcd4c0', 'g', 'd', 'b', -1, 0),
    // raised white villa with three red gables; brown shop and the long white one; hipped house behind a hedge
    H(14, 14, 5999, 6009.4, 1, '#ecece8', ['g', '#a8443a'], ['h', '#a83a32'], 'n', -1, 0, { gab: [0, 3] }), H(18, 10, 6011, 6016.4, 1, '#8a6a50', 'm', 'o', 'n', -1, ['s', '#b0403a', 2.2]), H(18, 10, 6016.8, 6025.4, 1, '#ecece8', 'f', ['x', '#c9ccca'], 'n', -1, 0),
    H(26, 9, 6035, 6042, 1, '#b4b0a8', ['h', '#7f7c74'], 'h', 'n', -1, 0),
  ],
  known: [],
  boxes: [
    ...base([[5564, 5586, 6, 13], [5598, 5730, 5.2, 12.2], [5742, 5793, 5, 12], [5805, 5894, 5.6, 12.6], [5906, 5940, 4.4, 11.4], [5940, 5972, 2.4, 9.4], [5984, 6010, 1.6, 8.6]].map((q) => [...q, q[0] < 5590 ? '#9a9890' : '#55565a'])),
    ...kerb([[5564, 5587, 2.8, 3.4], [5597, 5628, 3.4, 2.7], [5628, 5731, 2.7, 2.6], [5741, 5794, 2.4, 2.5], [5804, 5866, 2.6, 4.1], [5866, 5895, 4.1, 2.9], [5905, 5948, 2.4, 0.6], [5948, 5973, 0.6, -0.4], [5983, 6006, -0.8, -0.6]]),
    // green canopy before the narrow white houses; straw roof on posts
    ...canopy(5700, 5706.8, 23.6, 27, '#4f8a64', 2.8),
    ...[5987, 5992.6].flatMap(s => [15.4, 20.6].map(e => [s, e, 0.12, 0.12, 0, 2.4, '#7a5a3c', 1])), [5989.8, 18, 3.6, 3.4, 2.4, 2.9, '#a88a58', 0], [5989.8, 18, 2.5, 2.3, 2.9, 3.5, '#a88a58', 0], [5989.8, 18, 1.2, 1, 3.5, 4, '#9a7c4c', 0],
    // wall before the lane, gates and pillar fence
    ...wall(5960, 5974, 15, 1.7, '#a9a59a', '#8a857a'), ...gate(6025.9, 6028.6, 16, { post: '#d8d4c8', leaf: '#a83a32', open: false, h: 2.4 }), ...gate(6033.5, 6037.6, 13, { post: '#ecece8', leaf: '#e6e8ea', open: false, h: 2.6 }),
    ...rails(6038.4, 6074, 13, { step: 5, gap: 1.2, post: '#d8d0bc', plinth: '#c4bca8', h: 1.8 }), [6031, 14, 2.2, 0.5, 0, 1.4, '#4f7030', 0],
  ],
  trees: { size: 1, rows: [one(5570, 24, 'nhan'), one(5582, 26, 'keo'), one(5616, 27, 'xoai'), one(5628, 28, 'nhan'), one(5636, 25, 'chuoi'), one(5680, 28, 'nhan'), one(5729, 27, 'xoai'), [22, 26, 5762, 5960, 'nhan'], one(5996, 16, 'nhan'), one(5993.6, 23, 'xoai'),
    [16.5, 6.5, 6043, 6075, 'xoai'], [12, 3.4, 6078, 6110, 'tre'], [15, 4.4, 6079, 6110, 'tre'], [-4.8, 3.6, 6080, 6110, 'tre'], [-8, 4.6, 6076, 6110, 'keo'], one(6062, -12, 'nhan'), one(6069, -10, 'xoai')], gaps: [] },
  palms: [[6002, 10.6, 5], [6008, 10.6, 5]].map(([s, e, h]) => [+(s - O).toFixed(2), e, h]),
});
