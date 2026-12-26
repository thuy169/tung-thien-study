// ĐT416 near Đồng Mô, no. 723 to 743, 155 m, noted by eye in Street View (Google car, May 2026), one place every 20 m, both sides; no picture is copied.
// line = the yellow line in the middle (d1-00-tim-dt416.mjs moves the mapped street onto it); s runs to the south-west, s 61 = the place of the photograph in the owner's list; e = metres to the side, + = left (south-east), - = right (north-west).
// Garden houses behind walls and gates under big trees, no pavement. Walls, gates and fronts at the road are good to about 1.5 m; what stands further back is partly hidden by trees: its place comes from the satellite outlines, a last 1 = the look is a guess.
import { rails, ironGate, brickWall, tintWall, wall } from '../survey-kit.mjs';
const h = (i, k) => { const s = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return s - Math.floor(s); };
const post = (s, e, H, col = '#d9d4c6', w = 0.22) => [[s, e, w, w, 0, H, col, 1], [s, e, w + 0.06, w + 0.06, H, H + 0.1, col, 0]];
const pole = (s, e, H = 8.6, w = 0.12) => [[s, e, w, w, 0, H * 0.55, '#aaa498', 1], [s, e, w * 0.78, w * 0.78, H * 0.55, H, '#a59f93', 0]];
/** Upright iron bars: a gate or a fence one looks through. */
const bars = (a, b, e, y0, y1, col, gap = 0.16) => [[(a + b) / 2, e, (b - a) / 2, 0.03, y0, y0 + 0.07, col, 1], [(a + b) / 2, e, (b - a) / 2, 0.03, y1 - 0.25, y1 - 0.18, col, 1], ...Array.from({ length: Math.floor((b - a) / gap) + 1 }, (_, i) => [+(a + i * gap).toFixed(2), e, 0.022, 0.022, y0, y1, col, 0])];
const GATE = '#e2ddd0';
// a tree by itself (from = to): apply-survey.mjs plants the first of a row 1.25 m before its place
const ONE = (r) => (r[2] === r[3] ? [r[0], 1, +(r[2] + 1.25).toFixed(2), +(r[2] + 1.25).toFixed(2), r[4]] : r);
export default {
  name: 'Đường tỉnh 416, số 733', len: 143, reach: 0,
  line: [[21.0842212,105.4628462],[21.0841072,105.4626922],[21.0839905,105.4625389],[21.0838712,105.4623893],[21.0837496,105.4622422],[21.08363,105.462091],[21.0835175,105.461934],[21.0834211,105.4617659]],
  drop: [],
  zone: [[-14, 160, 3.2, 17], [14, 21, 14, 21], [32, 44, 17, 33], [54, 68, 16, 27], [82.6, 97, 11, 32], [96, 112, 17, 29], [106, 120, 16, 33], [146, 155, 16, 32],
    [-14, 160, -17.5, -3.2], [4, 13, -30, -17], [29, 43, -26, -8], [43, 53.5, -31, -17], [75, 89, -46, -22], [129, 148, -29, -12]],
  pave: [],
  rows: [
    // ---- left (south-east). Red folding gate under a tin front, blue gable behind it; low old house with a green tin edge; white house of three storeys far back
    { e: 9, d: 5, list: [[14.4, 19.5, 1, '#cbc4b4', 'f', ['c', '#94302a'], 'n', -1, 0]] },
    { e: 14.4, d: 6, list: [[15.4, 20.2, 2, '#5f8fce', 'g', 'n', 'w', -1, 0]] },
    { e: 12.4, d: 7, list: [[20.4, 27.4, 1, '#a9836c', ['m', '#6a5a50'], 'h', 'n', -1, '#3f6a5a']] },
    { e: 24, d: 9, list: [[33, 40.5, 3, '#dcdcd6', 'f', 'd', 'w', -1, 0]] },
    // grey door at the end of a drive
    { e: 20.4, d: 8, list: [[38, 43.6, 1, '#cbcac4', ['c', '#8a8a86'], ['a', '#4f5356'], 'n', -1, 0]] },
    // no. 733: wide modern house, glass and a deep dark roof
    { e: 18, d: 9, list: [[55, 66.5, 2, '#c3c8cc', 'f', 'g', ['g', '#dcdcd8'], -1, 0]] },
    // long low building end-on to the road, red corrugated sheet along its north-east side, red tin roof (its front is good to 3 m only: hedges hide the foot of its walls)
    { e: 8.4, d: 21, list: [[89, 94.6, 1, '#9c969c', ['m', '#8f4a44'], 'n', 'n', -1, 0]] },
    // low shop front with steel folding doors under a striped tin edge, the narrow tower with a railing and a white house behind it
    { e: 10.5, d: 7, list: [[97, 105.8, 1, '#6f8494', 'm', ['a', '#cdccc6'], 'n', -1, ['s', '#d8c24a', 2.2]]] },
    { e: 19, d: 8, list: [[99, 104, 3, '#cfc4b0', 'f', 'd', ['b', '#8a6a54'], -1, 0], [106.2, 111, 2, '#d8d6ce', 'f', 'd', 'w', -1, 0]] },
    // two-storey villa with arches and two gables behind a mossy wall
    { e: 20.4, d: 11, list: [[107.6, 119, 2, '#d6cca8', ['g', '#50625a'], ['v', '#b7a988'], ['b', '#8a5a44'], -1, 0]] },
    // old house under brown tiles, shed with a fibro-cement roof, grey house behind
    { e: 8.4, d: 5, list: [[130.8, 140, 1, '#b7aa94', ['a', '#5f4c42'], ['w', '#5a4334'], 'n', -1, 0]] }, { e: 8, d: 4, list: [[140.6, 145, 1, '#8f7d6a', 'b', ['w', '#6a5a4a'], 'n', -1, 0]] }, { e: 17, d: 8, list: [[147, 153.6, 1, '#92908a', 'm', 's', 'n', -1, 0]] },
    // ---- right (north-west). Sheet garage, house of a service company behind a tiled porch with a red banner
    { e: -6.4, d: 8, list: [[-8, -2, 1, '#5f6a6e', 'c', ['s', '#566268'], 'n', -1, 0]] },
    { e: -10.7, d: 8, list: [[-1.6, 5.5, 1, '#d6d0c0', 'f', ['a', '#8a8f92'], 'n', -1, ['p', '#c9c4b8', 4.2], { tank: 1 }]] },
    { e: -9, d: 8, list: [[6.4, 13.4, 1, '#6f6e66', ['m', '#8f948c'], ['c', '#c9d2c8'], 'n', -1, 0]] }, { e: -19.5, d: 9, list: [[4.8, 12, 2, '#ccd2d6', ['g', '#5a7f9a'], 'd', 'w', -1, 0]] },
    // low house under a red tin roof behind two white gates, carport beside it, white house of three storeys behind
    { e: -12, d: 9, list: [[30.6, 41.6, 1, '#77695e', ['m', '#8f3f3a'], 'h', 'n', -1, 0]] }, { e: -7, d: 7, list: [[43.4, 47.6, 1, '#b5ab98', ['c', '#8f3f3a'], ['s', '#6a5f54'], 'n', -1, 0]] }, { e: -21, d: 9, list: [[43.8, 52.6, 3, '#dfddd5', 'f', 'd', ['b', '#dcdad2'], -1, 0]] },
    // behind the garden gates: low house with a red edge, slate-blue house of two storeys
    { e: -14.6, d: 8, list: [[72, 81.5, 1, '#cfcac0', ['a', '#9a4a40'], ['h', '#6a5244'], 'n', -1, 0, 1]] }, { e: -25, d: 11, list: [[76.6, 88, 2, '#bcc4cc', 'f', 'd', ['w', '#7a5a44'], -1, 0]] },
    // stall with green folding doors under a banyan, pink old house, cream villa with arches and a red tin roof on posts over its terrace, shed of red and green sheets
    { e: -7.9, d: 5, list: [[121.4, 126, 1, '#d3c296', ['b', '#6f6a5e'], ['a', '#3f7a56'], 'n', ['TẠP HÓA THANH HÀ', 0.5, '#dcbf3e', '#a8302a'], ['s', '#3f7f96', 0.9]]] },
    { e: -14, d: 9, list: [[129.6, 136.6, 1, '#e0c4b4', ['t', '#8f5a4a'], 'h', 'n', -1, 0]] }, { e: -18.6, d: 10, list: [[137.2, 146.4, 2, '#dfcfa6', ['r', '#8a3330'], ['v', '#e4dcc4'], ['c', '#8a6a4a'], -1, 0]] }, { e: -14.5, d: 9, list: [[149, 157.5, 1, '#c6c1b6', 'm', ['s', '#8a3a34'], 'n', -1, 0]] },
  ],
  known: [],
  boxes: [
    // ---- left. Sand yard with its open shed, pallets, low mossy brick wall
    [-9, 11, 5, 3.4, 0, 2, '#b3a58c', 2], [-4.6, 15, 3, 2.4, 0, 1.4, '#b3a58c', 2], [-0.4, 14, 3.2, 3, 2.9, 3.05, '#b8ae98', 0], ...[-3.4, 2.6].flatMap(s => [[s, 11.2, 0.09, 0.09, 0, 2.9, '#8a7a62', 1], [s, 16.8, 0.09, 0.09, 0, 2.5, '#8a7a62', 1]]),
    [2.3, 5.6, 0.62, 0.6, 0, 1.8, '#a08f76', 3], [4.9, 5.5, 0.62, 0.6, 0, 1.85, '#96826a', 3], [0.9, 5.2, 0.7, 0.6, 0, 0.3, '#96826a', 3], ...tintWall(-0.2, 8.3, 7.4, { h: 1.3, col: '#8a6a58' }),
    ...pole(-0.6, 5.3, 9), ...post(8.8, 8.4, 2.7, '#cfc3a8', 0.3), ...bars(9.2, 12.6, 8.6, 0.15, 2.2, GATE), ...post(13, 8.4, 2.7, '#cfc3a8', 0.3), [11, 9.4, 2.7, 1, 2.75, 2.9, '#a59a86', 0],
    ...brickWall(13.1, 14.3, 8.8, { h: 1.2 }),
    // green tin edge, low railing and planted strip of the old house, picket gate of the next yard, meter pole, wire fence
    ...rails(20, 24.4, 8.9, { post: '#8a8578', plinth: '#7f7a6e', bar: '#8a4a3e', ph: 0.45, h: 1.25, step: 2.2, gap: 0.2, w: 0.12 }), ...post(23.4, 5.7, 1.9, '#8f897c', 0.26), ...bars(23.8, 27.7, 5.7, 0.15, 1.85, '#8d8578', 0.17), ...post(28.1, 5.5, 2.1, '#8f897c', 0.3), ...pole(28.9, 5.2, 7.6, 0.2), [28.9, 4.95, 0.28, 0.12, 2.2, 2.9, '#c9c9c4', 0],
    ...[0.4, 0.8, 1.2, 1.6, 1.95].map((y, i) => [32, 4.7, 3, 0.012, y, y + 0.025, '#7d827d', i === 2 ? 1 : 0]), ...[30.6, 32, 33.6].map(s => [s, 4.7, 0.025, 0.025, 0, 2, '#7d827d', 0]), [29.2, 4.7, 0.05, 0.05, 0, 2.1, '#6f7470', 0], [35, 4.7, 0.05, 0.05, 0, 2.1, '#6f7470', 0], [31.6, 12.5, 4.4, 3.4, 2.7, 2.85, '#4c4d48', 0], ...[27.6, 31.6, 35.6].map(s => [s, 9.4, 0.08, 0.08, 0, 2.7, '#8a7a62', 1]),
    // drive with a low grey wall and pots
    [38, 13.6, 0.1, 6, 0, 1.4, '#a9a7a0', 1], [39.8, 13.4, 1.6, 6.4, 0, 0.05, '#8b857a', 0], ...[38.6, 38.8, 41.5].map((s, i) => [s, 10 + i * 3, 0.24, 0.24, 0, 0.4, '#7a5a4a', 1]), [39, 5, 0.6, 0.6, 0, 0.45, '#8f8474', 1],
    // block wall with a dark steel gate under the jackfruit trees
    [45.3, 6.9, 1.9, 0.14, 0, 1.6, '#75706a', 1], [48.5, 6.6, 1.35, 0.05, 0.1, 1.95, '#34423f', 1], [51, 6.9, 1.1, 0.14, 0, 1.6, '#75706a', 1], [44.3, 5.2, 1.2, 0.18, 0, 0.3, '#8f8a80', 0],
    // no. 731: white baluster wall swinging into its yard, blue-grey gate leaf and pillars; no. 733: walls clad with yellow rubble on both sides of the open drive
    ...rails(50.4, 52.2, 8.6, { post: '#8f9fae', plinth: '#e0dcd0', bar: '#e6e2d8', ph: 0.65, h: 1.75, step: 1.8, gap: 0.2, w: 0.16 }), [52.4, 10.2, 0.05, 1.5, 0.15, 2.2, '#8fa0b0', 1], ...post(57, 9.6, 2.3, '#8f9fae', 0.26), ...rails(57.3, 59.7, 9.6, { post: '#8f9fae', plinth: '#e0dcd0', bar: '#e6e2d8', ph: 0.65, h: 1.75, step: 2.4, gap: 0.2, w: 0.14 }),
    [60.4, 10, 0.65, 0.22, 0, 2.2, '#cbb68c', 1], [68.4, 10, 2.5, 0.22, 0, 2.2, '#cbb68c', 1], ...Array.from({ length: 44 }, (_, i) => [66.1 + (i % 11) * 0.45 + h(i, 1) * 0.12, 9.77, 0.13 + h(i, 2) * 0.07, 0.01, 0.12 + Math.floor(i / 11) * 0.5 + h(i, 3) * 0.12, 0.42 + Math.floor(i / 11) * 0.5 + h(i, 4) * 0.12, i % 3 ? '#b3965c' : '#dccba6', 0]), [55.6, 15.4, 3.4, 2.6, 3.35, 3.55, '#4c5a62', 0],
    // concrete forecourt from no. 723 to 735
    [62, 6, 14, 2.8, 0, 0.04, '#8c8577', 0], [78, 5.4, 3.4, 2.2, 0, 0.04, '#8c8577', 0], [17, 5.6, 3.6, 2.6, 0, 0.04, '#918a7c', 0],
    [70.3, 7.2, 0.95, 0.5, 0, 0.25, '#8a8578', 1], [71.4, 6.9, 0.3, 0.3, 0, 0.75, '#a2584f', 1], ...pole(70.3, 5.9, 8, 0.14), [70.3, 5.9, 0.155, 0.155, 0.2, 1.5, '#d8a32a', 0], [70.3, 5.65, 0.42, 0.14, 2.4, 3.1, '#c9c9c4', 0],
    // no. 735: brick stump, white wall with a picket top, white pillars and white iron gate, brick wall with creepers
    ...tintWall(71.3, 72.4, 8.4, { h: 2, col: '#7a4e42' }), ...rails(72.5, 75.4, 8.3, { post: GATE, plinth: '#ded9cc', bar: '#e6e2d8', ph: 0.85, h: 2, step: 2.9, gap: 0.2, w: 0.2 }), [76.1, 8.3, 0.36, 0.3, 0, 2.6, '#e4dfd2', 1], ...bars(76.5, 79.1, 8.6, 0.1, 2.3, GATE, 0.17), [77.8, 8.6, 1.3, 0.02, 0.1, 0.9, GATE, 0], [79.4, 8.3, 0.24, 0.24, 0, 2.6, '#e4dfd2', 1],
    ...tintWall(79.7, 81.8, 6.9, { h: 1.3, col: '#96685a' }),
    // red corrugated sheet along the long building
    [88.92, 18.6, 0.05, 10.2, 0, 2.3, '#8a3c36', 1],
    // front of no. 737: green posts of the trellis, twin concrete poles
    [97.4, 6.8, 0.15, 0.15, 0, 8.4, '#aaa498', 1], [98, 6.9, 0.13, 0.13, 0, 7, '#aaa498', 1], [97.4, 6.5, 0.3, 0.14, 2.3, 3, '#c9c9c4', 0], ...[98.4, 102, 105.4].map(s => [s, 7.4, 0.04, 0.04, 0, 2.7, '#6f8a6a', 1]), [101.9, 7.4, 3.7, 0.06, 2.65, 2.72, '#6f8a6a', 0], [101.6, 6, 4.6, 2.4, 0, 0.04, '#968f80', 0],
    // mossy wall and the open red iron gate of no. 743 with stone balls on its pillars, dry vines over it
    ...wall(110.5, 125.2, 6.9, 1.5, '#6a6156', '#57523f'), ...post(125.6, 6.9, 2.1, '#8a857a', 0.28), [125.6, 6.9, 0.2, 0.2, 2.2, 2.55, '#c9c5ba', 0], ...post(129.6, 6.6, 2.1, '#8a857a', 0.28), [129.6, 6.6, 0.2, 0.2, 2.2, 2.55, '#c9c5ba', 0], ...[125.95, 129.2].flatMap(s => Array.from({ length: 9 }, (_, i) => [s, 7.1 + i * 0.17, 0.02, 0.02, 0.1, 2.2, '#8a4438', 0])), [125.95, 7.8, 0.03, 0.75, 0.9, 1, '#8a4438', 1], [129.2, 7.8, 0.03, 0.75, 0.9, 1, '#8a4438', 1], [127.6, 8, 2.6, 0.9, 2.95, 3.12, '#8f8468', 0], ...pole(124.6, 7.9, 7), ...pole(130.2, 7.2, 7), [127.6, 6, 1.8, 2.8, 0, 0.04, '#aaa294', 0],
    [146.7, 5.5, 0.14, 0.14, 0, 1.1, '#aaa498', 1], [147.5, 5.5, 0.14, 0.14, 0, 1.1, '#aaa498', 1], [151.6, 6.4, 0.14, 0.14, 0, 1.1, '#aaa498', 1],
    // ---- right. Porch: stone pillars, red cloth banner
    [-1.4, -6.5, 0.2, 0.25, 0, 3, '#cfc9ba', 1], [5.3, -6.5, 0.2, 0.25, 0, 3, '#cfc9ba', 1], [1.95, -6.2, 3.9, 0.05, 3, 4.8, '#c0302a', 0], [1.6, -6.13, 2.3, 0.02, 4.2, 4.55, '#ecd27a', 0], [0.9, -6.13, 1.6, 0.02, 3.4, 3.95, '#ecdcd0', 0], [1.95, -8.5, 3.4, 2.1, 0, 0.05, '#8f9a92', 0],
    ...pole(16.7, -8.4, 9.4, 0.18), ...pole(-9.6, -6.2, 8.6),
    // white gravel yard with a heap of sand, block wall at its end, old boards; blue tarpaulin along its south edge
    [21.6, -16.5, 6.6, 11, 0, 0.035, '#b5afa2', 0], [18.6, -12.6, 2.5, 2, 0, 1.75, '#c9c4ba', 2], [21.5, -27.6, 7, 0.14, 0, 1.7, '#a9a49a', 1], [17.6, -17.5, 1.7, 1.4, 2.2, 2.32, '#8a8070', 0], [28.9, -10.6, 0.06, 3.4, 0, 1.75, '#3560a4', 1], [28.7, -17.6, 0.14, 3.4, 0, 1.2, '#8f7f6c', 1],
    // mossy walls and two white picket gates in front of the red tin roof
    ...wall(29.6, 33, -7.4, 1.7, '#8f897c', '#77736a'), ...bars(33.4, 35.6, -8, 0.15, 2, GATE), ...wall(35.8, 38.2, -7.8, 2, '#5d5b54', '#4d4b46'), ...bars(38.5, 41, -7.7, 0.15, 2.25, GATE), ...wall(41.2, 43.2, -7.6, 1.6, '#6a675e', '#55534c'), [37.2, -5.8, 5, 1.9, 0, 0.04, '#8b8477', 0], [46.8, -6.6, 0.75, 0.18, 0, 2.5, '#c3b9a4', 1],
    // open tin-roofed stall directly at the road, white cloth under its edge, things under it; parasol further north
    ...[[57.9, -4.7], [63.1, -4.8], [57.9, -9.6], [63.1, -9.6]].map(([s, e]) => [s, e, 0.05, 0.05, 0, 3.05, '#7a6a5e', 1]), [60.5, -7, 3.2, 3.1, 3.05, 3.16, '#9a8f80', 0], [59.7, -4.65, 1.45, 0.02, 1.75, 3, '#e2ddd0', 0], [60.5, -7, 3, 3, 0, 0.05, '#8a8174', 0], [60.5, -9.9, 2.8, 0.1, 0, 2.6, '#4a463f', 1], [58.9, -6.4, 0.75, 0.5, 0.2, 0.5, '#7a6a55', 1], [60.4, -7.4, 0.8, 0.45, 0, 0.75, '#6a5a48', 1], [62, -8.2, 0.3, 0.3, 0, 0.6, '#3f8a5a', 1], [63.7, -5.9, 0.7, 0.35, 0.1, 0.5, '#8a6a42', 1], [57.2, -5.4, 1.1, 0.5, 0, 0.35, '#8a7a64', 1],
    [55.2, -5.8, 1.15, 1.15, 2, 2.2, '#8f5f58', 0], [55.2, -5.8, 0.03, 0.03, 0, 2.2, '#c9c5ba', 0],
    ...pole(67.8, -7.6, 9, 0.16),
    // garden gates: grey iron gate, wall with a picket top, dark gate between slate pillars, wall with pebbles under bougainvillea
    ...rails(70.6, 72.8, -7.4, { post: '#a9977e', plinth: '#a59c8c', bar: '#b9bcbc', ph: 0.9, h: 1.8, step: 2.2, gap: 0.18, w: 0.14 }), [73.4, -7.5, 0.34, 0.34, 0, 2.05, '#a08f78', 1], [73.4, -7.5, 0.42, 0.42, 2.05, 2.2, '#8f7f6a', 0], ...bars(73.9, 76.3, -7.8, 0.12, 2, '#a9adb0', 0.16), ...rails(76.5, 80.8, -7.7, { post: '#b0a593', plinth: '#aea18c', bar: '#d6d6d0', ph: 0.95, h: 1.75, step: 2.1, gap: 0.2, w: 0.14 }),
    ...post(81.1, -7.7, 2.3, '#8f8b82', 0.24), ...bars(81.5, 84, -8.2, 0.1, 2.1, '#34383a', 0.13), [82.75, -8.25, 1.25, 0.02, 0.4, 1.7, '#8a7f5a', 0], ...post(84.4, -8.4, 2.3, '#8f8b82', 0.24), ...wall(84.7, 89, -8.8, 1.45, '#b9b2a0', '#8f897c'), ...pole(86.2, -9.4, 8), [77, -5.4, 7.2, 2.1, 0, 0.04, '#90897b', 0], [80, -6.2, 1, 0.6, 0, 0.22, '#9a8f7c', 1],
    // steel gates of the blue house, green leaves standing open; dry fence of sticks
    ...bars(89.4, 91.3, -8.3, 0.12, 2.3, '#a5a59e', 0.15), [91.9, -8.4, 0.42, 0.3, 0, 2.2, '#7f9cc4', 1], ...bars(92.4, 93.9, -9, 0.12, 2.2, '#4f7f62', 0.15), ...bars(94.6, 95.4, -9.4, 0.12, 2.2, '#4f7f62', 0.15), [95.8, -8.6, 0.24, 0.24, 0, 1.9, '#7f9cc4', 1], [96.6, -7.2, 0.42, 0.42, 0, 0.45, '#6f6456', 1], [92.6, -6, 3.8, 2.6, 0, 0.04, '#94886f', 0], [99, -8, 2.4, 0.06, 0, 1.3, '#8a7a64', 1],
    [111, -13.5, 4.4, 3, 2.1, 2.22, '#9a978c', 0], ...[107, 111, 115].map(s => [s, -10.8, 0.08, 0.08, 0, 2.1, '#7a6a55', 1]),
    // drive of the stall; low white wall of the pink house
    [123.6, -5.2, 2, 2.4, 0, 0.04, '#a39c8e', 0], ...wall(126.8, 134.8, -8.8, 1.05, '#d3cfc4', '#a9a498'), [130.4, -7.6, 1.1, 0.7, 0, 0.4, '#7f7a6e', 2],
    // stone pillars and grey iron gate of the villa, wire fence round the overgrown strip, blue tarpaulin
    ...post(135.4, -8, 2.2, '#8a857a', 0.3), ...bars(135.8, 138.6, -8.3, 0.12, 2.3, '#8f9496', 0.15), ...post(139, -8, 2.2, '#8a857a', 0.3), [137.2, -5.6, 1.9, 2.4, 0, 0.04, '#aaa294', 0], ...pole(147.6, -8.6, 9, 0.17), ...[0.4, 0.8, 1.2].map((y, i) => [146, -6.4, 3.4, 0.012, y, y + 0.025, '#7d827d', i === 1 ? 1 : 0]), ...[142.6, 144.8, 147, 149.4].map(s => [s, -6.4, 0.03, 0.03, 0, 1.3, '#8a857a', 0]), [152.4, -11.5, 2.2, 1.6, 0, 1.4, '#2f58a0', 2],
  ],
  fence: [],
  // no lamps, poles or trees of the game's own between the walls
  clear: [[-16, 62, -13, 13], [72, 82, -13, 13], [125.6, 139, -13, 3.4], [97, 106, 3, 13]],
  trees: { size: 1.18, rows: [
    // left
    ...[[10.2, 1.4], [11.4, 5], [10.8, 8.2]].map(([e, s]) => [e, 1, s, s, 'nhan']), [12, 1, -8, -8, 'bui'], [10.4, 1, 24.4, 24.4, 'sau'], [10.8, 1, 26.6, 26.6, 'sau'], [5.2, 1, 37.2, 37.2, 'tre'],
    ...[[9.6, 44.6], [10.4, 47.2], [8.8, 50], [10.6, 53.4]].map(([e, s]) => [e, 1, s, s, 'nhan']), [5.4, 1, 45, 45, 'dudu'], [9.4, 1, 58.4, 58.4, 'sau'], [7.6, 1, 69.6, 69.6, 'sau'], [9.4, 1, 72.6, 72.6, 'sau'], [10.6, 1, 75.6, 75.6, 'nhan'], [8, 1, 79.8, 79.8, 'xacu'], [6.6, 1, 82.4, 82.4, 'xacu'], [8.6, 1, 86, 86, 'nhan'], [10.4, 1, 83, 83, 'xacu'],
    [7.4, 1, 96.2, 96.2, 'chuoi'], [5.4, 1.7, 84, 95, 'bui'], [7.4, 2.1, 83.6, 88.4, 'bui'], [5.2, 2.4, 107, 124, 'bui'], [5, 2.6, 131, 152, 'bui'], [-5.4, 2.2, 140.4, 151, 'bui'], [-7.6, 2.4, 141, 150, 'bui'], [-9.8, 2.6, 142, 148, 'bui'], [-7.6, 2.3, 101.6, 118, 'bui'], [-10.4, 2.7, 101, 116, 'bui'], ...[[8.2, 107.8], [10, 111], [8, 113.8], [11, 117.4], [9, 120.6]].map(([e, s]) => [e, 1, s, s, 'xacu']), [11.6, 1, 115.6, 115.6, 'cau'], [10.4, 1, 131.6, 131.6, 'xacu'], [15, 1, 136, 136, 'xacu'], [15.6, 1, 142, 142, 'xacu'], [6, 1, 142, 142, 'dudu'], [7.2, 1, 149.8, 149.8, 'bang'], [9, 1, 154, 154, 'xacu'],
    // right: the closed bank of bushes and papaya after the stall
    [-6.8, 1, -10.5, -10.5, 'sau'], [-8.4, 1, 14.4, 14.4, 'bui'], [-14, 1, 27, 27, 'nhan'], [-8.6, 1, 30.4, 30.4, 'sau'], [-9.6, 1, 37.4, 37.4, 'banglang'], [-7.6, 1, 42.4, 42.4, 'nhan'], [-7.2, 1, 49.4, 49.4, 'sau'], [-7.4, 1, 52.2, 52.2, 'nhan'], [-7.8, 1, 56.6, 56.6, 'nhan'],
    ...[[-5, 64.8], [-5.6, 67], [-6.4, 69.4]].map(([e, s]) => [e, 1, s, s, 'dudu']), [-4.9, 1.5, 63.8, 71.2, 'bui'], [-6.6, 1.7, 64, 71, 'bui'], [-9.4, 1, 66.6, 66.6, 'nhan'], [-10.4, 1, 70.8, 70.8, 'xacu'], [-11, 1, 74.6, 74.6, 'nhan'], [-7.6, 1, 65.2, 65.2, 'chuoi'], [-6.6, 1, 79.4, 79.4, 'nhan'], [-8.8, 1, 85.6, 85.6, 'hoagiay'], [-8.6, 1, 87.6, 87.6, 'hoagiay'], [-9.4, 1, 91.6, 91.6, 'hoagiay'], [-10.6, 1, 78, 78, 'nhan'],
    ...[[-10.6, 98.6], [-10, 102], [-9.4, 105.8], [-9, 109], [-8.6, 113.4], [-9.4, 117]].map(([e, s]) => [e, 1, s, s, s % 2 > 1 ? 'nhan' : 'keo']), [-7.5, 1, 119.6, 119.6, 'da'], [-7.7, 1, 127.6, 127.6, 'da'], [-11, 1, 141.6, 141.6, 'bui'], [-8.4, 1, 133.4, 133.4, 'nhan'],
  ].map(ONE), gaps: [] },
  palms: [],
};
