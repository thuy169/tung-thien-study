// ĐT413, metres 4200-4770 of the whole road (dot-6/tim-dt413.json): fields and a few houses, a hamlet round the lane at 4513 and the stone gate at 4620. Both sides, noted by eye in Street View
// (Google car, May 2026; the gate at 4620 in May 2023), one place every 20-25 m between houses; no picture is copied. Places from sight lines and footprints, good to about 3 m.
// All s here are metres of the WHOLE road; whole() at the end turns them into metres of this file. e = metres to the side of the MAPPED line, + = left (south-west), - = right.
// In May 2026 a building site: only the right carriageway is in use, left of it a kerb and dug earth.
// EMPTY on purpose: left 4200-4303, 4387-4435, 4449-4464, 4471-4595 (thicket), 4605-4626, 4737-4770; right 4200-4388 (field and a mound; the footprint at 4366-4377 is gone), 4427-4506, 4534-4571, 4667-4696, 4713-4770.
// A last 1 = mostly hidden, the look is a guess: 4305, 4313 left; 4520 right (behind).
import { wall, fence, canopy } from '../survey-kit.mjs';
// light gates and railings: the pieces the game draws itself, not a box for every bar
const gate = (a, b, e, { post = '#e6d6a8', h = 2.7, leaf = '#2a2c30', open = true } = {}) => [...[a, b].map(s => [s, e, 0.3, 0.3, 0, h, post, 1]), ...(open ? [] : fence('gate', a + 0.3, b - 0.3, e, { h: h - 0.5, col: leaf }))];
const rails = (a, b, e, { post = '#e6d6a8', h = 2.1 } = {}) => fence('rail', a, b, e, { h, col: post });
const O = 4191.43, whole = (V) => { const m = (r, n) => r.map((v, i) => i < n ? +(v - O).toFixed(2) : v), t = (k, n) => (V[k] || []).map(r => m(r, n)); return { ...V, len: +(V.len - O).toFixed(2), zone: t('zone', 2), pave: t('pave', 2), clear: t('clear', 2), boxes: t('boxes', 1), rows: V.rows.map(r => ({ ...r, list: r.list.map(q => m(q, 2)) })), trees: { ...V.trees, rows: V.trees.rows.map(([e, st, a, b, k]) => [e, st, +(a - O).toFixed(2), +(b - O).toFixed(2), k]) } }; };
const H = (e, d, ...r) => ({ e, d, list: [r] }), one = (s, e, kind) => [e, 1, s + 1.25, s + 1.25, kind];
// kerb between the carriageways, [from, to, e]
const kerb = (L) => L.flatMap(([a, b, e, f]) => { const n = Math.ceil((b - a) / 12), l = (b - a) / n; return Array.from({ length: n }, (_, i) => [a + l * (i + 0.5), +(e + (f - e) * (i + 0.5) / n).toFixed(2), l / 2, 0.14, 0, 0.32, '#c8c2b0', 1]); });
export default whole({
  name: 'Đường tỉnh 413', len: 4770, reach: 45,
  line: [[21.1375792,105.4391586],[21.1381373,105.4385374],[21.1382475,105.4384107],[21.1383816,105.4382476],[21.1389222,105.4375941],[21.1393978,105.4368147],[21.1394225,105.4367742],[21.1399607,105.4358422],[21.1399822,105.4357828],[21.1400959,105.4354173],[21.1401366,105.4352399],[21.1401597,105.4351645],[21.1403373,105.4345292],[21.1404272,105.4342062],[21.1405768,105.4338022]],
  zone: [[4205, 4768, 4, 36], [4205, 4768, -34, -4]],
  pave: [],
  rows: [
    // left
    H(12, 7, 4304, 4312.5, 1, '#8f8c82', ['m', '#6f7472'], 'e', 'n', -1, 0),
    H(23, 5, 4305, 4309, 1, '#c4bcae', 'm', 'd', 'n', -1, 0, 1), H(28, 8, 4308.5, 4314.8, 3, '#e8e9e6', 'f', 'd', 'b', -1, 0), H(21, 6, 4313, 4318, 1, '#c4bcae', 'm', 'd', 'n', -1, 0, 1),
    H(14, 12, 4363, 4370.5, 2, '#bcd3e2', 'f', ['d', '#5a4a3c'], 'b', -1, ['s', '#8a978f', 1.8]), H(14, 12, 4370.7, 4374.9, 2, '#d6d6d0', 'f', ['c', '#6a4632'], 'w', -1, 0),
    H(14, 12, 4375.1, 4381.4, 2, '#dcdad2', ['g', '#a8463a'], 'd', 'b', -1, 0), H(14, 12, 4381.6, 4386.6, 3, '#b8d0e4', ['h', '#b0483c'], 'd', ['b', '#e6eaec'], -1, 0, { rail: 'posts' }),
    H(15, 8, 4435.9, 4448, 1, '#a08a78', ['g', '#8a5a4a'], ['f', '#6a4a38'], 'n', -1, 0, { gab: [0, 2], tank: 1, flank: 'p' }),
    H(17, 14, 4465.5, 4470, 3, '#cfcac0', 'm', ['x', '#9a9d9c'], ['b', '#8a4a34'], -1, 0),
    H(12, 6, 4596, 4604, 1, '#a9a69c', 'm', ['d', '#3a62a0'], 'n', -1, 0),
    H(20, 12, 4627.6, 4637, 1, '#b4b0a6', 'f', 'd', 'n', -1, 0, { flank: 'p' }), H(21, 18, 4637.5, 4648, 2, '#e6e6e2', 'f', ['x', '#9fa2a2'], 'w', -1, 0, { top: 'bars' }),
    H(14, 18, 4661.5, 4666, 3, '#d8c8a4', ['g', '#8a4034'], ['x', '#7f9a8c'], ['s', '#6a4632'], -1, 0, { flank: 'p' }), H(13, 18, 4684.5, 4689.5, 3, '#d9caa8', ['g', '#a83c34'], 'd', 'b', -1, ['s', '#b0443a', 2], { flank: 'k' }),
    H(9, 5, 4714, 4718.8, 1, '#9a968c', 'm', 'e', 'n', -1, 0), H(8, 7, 4719, 4725.3, 2, '#e8e8e4', ['m', '#4f7a5c'], ['x', '#eceae4'], 'w', -1, 0), H(9, 7, 4725.5, 4729.8, 1, '#d8d4c8', 'm', ['a', '#8a8f8c'], 'n', -1, 0),
    H(9, 13, 4730, 4736, 3, '#dedfdc', 'f', 'd', ['c', '#e8e8e4'], -1, 0, { rail: 'posts', hut: 1 }),
    // right
    H(-12, 18, 4388.6, 4391.6, 1, '#e4dcc4', 'm', 'e', 'n', -1, 0), H(-12, 18, 4391.7, 4394.2, 1, '#e4dcc4', 'm', ['d', '#a8322c'], 'n', -1, 0),
    H(-10, 14, 4394.6, 4402, 3, '#ecece8', 'f', 'g', 'b', [0, 0.9, '#e8842c', '#fff'], 0), H(-10, 14, 4402.5, 4410.5, 3, '#ecece8', 'g', ['x', '#9fa2a4'], 'b', -1, 0),
    H(-11, 6, 4410.9, 4414.2, 1, '#d8d4c4', 'm', ['a', '#3f7a54'], 'n', -1, 0), H(-14, 12, 4414.6, 4419.5, 2, '#e2dfd2', 'f', 'd', 'w', -1, 0),
    H(-11, 9, 4420.1, 4426.5, 1, '#c9c2b2', ['m', '#8a4a3c'], ['a', '#4f8060'], 'n', -1, 0),
    H(-12, 9, 4507, 4517.8, 2, '#ecebe6', 'g', ['f', '#8a9a8c'], 'w', -1, 0), H(-12, 7, 4518.2, 4520, 1, '#a8a59c', 'f', 'e', 'n', -1, 0),
    H(-17, 6, 4520.5, 4526, 1, '#b8b2a4', 'm', 'd', 'n', -1, 0, 1), H(-9, 7, 4527, 4533, 2, '#ecdca8', ['m', '#7a4a3a'], ['x', '#a89a84'], 'b', -1, 0, { rail: 'posts' }),
    H(-13, 9, 4571.6, 4584, 1, '#ebebe6', ['m', '#8f9492'], ['d', '#4a3c34'], 'n', -1, 0), H(-13, 9, 4584.5, 4592.5, 1, '#c9b08e', ['g', '#8a5040'], 'h', 'n', -1, 0), H(-13, 9, 4592.9, 4600.6, 1, '#c9b08e', ['h', '#8a5040'], 'h', 'n', -1, 0),
    H(-10, 12, 4603, 4613.6, 1, '#d8c8a4', ['t', '#a04a38'], 'h', 'n', -1, 0, { old: 'wash' }),
    H(-14, 12, 4632, 4640, 2, '#dcdcd6', 'g', 'd', 'b', -1, 0), H(-13, 12, 4644, 4655, 3, '#e6dcc0', ['h', '#6f4a3a'], 'd', ['b', '#a83a32'], -1, 0, { rail: 'posts' }),
    H(-19, 5, 4658, 4666, 1, '#4f7fb4', ['m', '#5f8ab8'], 's', 'n', -1, 0),
    H(-13, 3.8, 4697.3, 4712.2, 1, '#ebebe6', 'f', ['x', '#cbb890'], 'n', -1, 0), H(-17, 15, 4700, 4711, 2, '#e8dcb8', 'g', 'd', 'b', -1, 0),
  ],
  known: [],
  boxes: [
    ...kerb([[4252, 4276, 3.8, 3], [4286, 4370, 2.2, -1.4], [4370, 4411, -1.2, 3.4], [4411, 4450, 4, 6.2], [4450, 4507, 6.2, 5.2], [4519, 4592, 5, 5.6], [4592, 4622, 5.4, 4.4], [4640, 4688, 3.2, -0.6], [4707, 4735, -0.9, -0.4], [4735, 4768, 0, 4]]),
    // heaps of dug earth left of the kerb
    ...[4262, 4302, 4334, 4352, 4402, 4418, 4446, 4478, 4496, 4540, 4562, 4584, 4610, 4656, 4674].map((s, i) => [s, 9 + (i % 3), 3 + (i % 4) * 0.8, 1, 0, 0.5 + (i % 3) * 0.2, '#8a644c', 2]),
    ...rails(4382, 4386.8, 10.4, { post: '#a8c4da', plinth: '#a8c4da', bar: '#dfe6ea', h: 1.8 }), ...gate(4371.2, 4374.6, 10.6, { post: '#d6d6d0', leaf: '#6a4632', open: false, h: 2.4 }),
    // green fence of the pale house, wall of the old tiled house
    ...rails(4414.6, 4419.4, -10.8, { post: '#4f8060', plinth: '#5f8a6c', bar: '#4f8060', h: 1.9 }), ...wall(4602.6, 4613.4, -8.6, 1.2, '#c4b490'),
    // stone gate of the village over its lane: four pillars, three openings, small tiled roof
    ...[[4616.3, -10.9, 0.45], [4622.9, -16.9, 0.45], [4614.9, -9.6, 0.35], [4624.3, -18.2, 0.35]].map(([s, e, w]) => [s, e, w, w, 0, 4.4, '#9a968c', 1]),
    [4619.6, -13.9, 4.9, 0.4, 4.4, 5.2, '#9a968c', 0, 42], [4619.6, -13.9, 3.4, 0.7, 5.2, 5.5, '#7a4a3c', 0, 42], [4619.6, -13.9, 2.4, 0.4, 5.5, 5.9, '#7a4a3c', 0, 42],
    // low white extension of the villa, tank tower behind the long white house
    [4636, -11.6, 3.6, 1.6, 2.6, 2.8, '#d8d8d2', 0], [4632.6, -10.2, 0.15, 0.15, 0, 2.6, '#e8e8e4', 1], [4639.4, -10.2, 0.15, 0.15, 0, 2.6, '#e8e8e4', 1],
    [4574, -24, 0.9, 0.9, 0, 6, '#a9a69c', 1],
  ],
  trees: { size: 1, rows: [one(4383, -11, 'xacu'), [13, 7, 4473, 4502, 'xoai'], [18, 6, 4476, 4505, 'keo'], [16, 6, 4524, 4590, 'keo'], [11.5, 9, 4530, 4588, 'bui'], one(4611, 14, 'chuoi'), one(4617, 17, 'nhan'), one(4627, -14, 'nhan'), one(4629, -19, 'xoai'),
    one(4656.5, -12, 'xoai'), one(4668, -14, 'nhan'), one(4537, -13, 'nhan'), one(4544, -15, 'xoai'), one(4676, 15, 'chuoi'), one(4397, 16, 'nhan'), one(4456, 17, 'xoai')], gaps: [] },
  palms: [],
});
