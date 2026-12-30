// The old road 2C north of the river (dot-6/tim-v01.json), metres 560-1530 of the whole road: open land with one hotel garden and three villas. Noted by eye in Street View (Google car, February and April 2026),
// one place every 75 to 100 m; no picture is copied. All s here are metres of the WHOLE road, M() turns them into metres of this file. e = metres to the side, + = left (east), - = right (west).
// EMPTY on purpose: left 560-735, 876-1064 and 1075-1530, right 560-945 and 1088-1530: hedges, maize, cane, bananas, pink-flowering trees, a school far behind at 1450. A last 1 = hidden by trees, the look is a guess.
import { wall, fence } from '../survey-kit.mjs';
const O = 540.11, M = (r, n = 1) => r.map((v, i) => i < n ? +(v - O).toFixed(2) : v), all = (l, n) => l.map(r => M(r, n));
const gate = (a, b, e, { post, h = 2.4, leaf }) => [...[a, b].map(s => [s, e, 0.28, 0.28, 0, h, post, 1]), ...fence('gate', a + 0.28, b - 0.28, e, { h: 2.1, col: leaf })], rails = (a, b, e, { plinth, h = 2 }) => fence('rail', a, b, e, { h, col: plinth });
export default {
  name: 'Đường 2C cũ', len: 1012.8, reach: 50,
  line: [[21.184605,105.490094],[21.184067,105.490014],[21.183637,105.489938],[21.18281,105.48979],[21.181811,105.489587],[21.181576,105.48956],[21.181138,105.489485],[21.180695,105.489411],[21.180589,105.489394],[21.177408,105.48886],[21.176055,105.488633],[21.175868,105.488602],[21.175576,105.488552]],
  zone: all([[735, 752, 20, 48], [798, 810, 8, 18], [1064, 1075, 18, 28], [1016, 1084, -28, -9]], 2),
  drop: [],
  pave: [],
  rows: [
    { e: 26, d: 18, list: all([[738, 749.4, 5, '#eeeeea', 'f', 'd', 'w', -1, 0, { flank: 'w' }]], 2) },
    { e: 20.8, d: 5.4, list: all([[1066, 1072.8, 1, '#c9c2b0', ['m', '#8a8f8c'], 'h', 'n', -1, 0]], 2) },
    { e: -11.4, d: 14, list: all([[1018.6, 1031.4, 2, '#ecebe6', ['h', '#a8503e'], 'd', 'b', -1, 0, 1], [1052.6, 1064.8, 3, '#ecebe6', ['h', '#a8503e'], 'd', 'b', -1, 0, 1], [1069.8, 1082.2, 1, '#e6e2d6', ['h', '#a8503e'], 'h', 'n', -1, 0, 1]], 2) },
  ],
  known: [],
  boxes: all([
    // garden of the hotel: white fence with gold bars, gate with white columns
    ...rails(752, 806, 7.6, { plinth: '#ecebe6', h: 1.7 }), ...rails(810, 857, 7.6, { plinth: '#ecebe6', h: 1.7 }), ...[858, 861.2, 864.4, 867.6].map(s => [s, 7.8, 0.24, 0.24, 0, 3.4, '#f0eee8', 1]), [862.8, 7.8, 5.3, 0.5, 3.4, 3.7, '#f0eee8', 0],
    [871, 9.8, 1.4, 1.4, 0, 2.5, '#ecebe6', 1], [871, 9.8, 1.7, 1.7, 2.5, 2.65, '#c9c8c2', 0], [871, 8.38, 0.6, 0.02, 1, 1.9, '#4a5a64', 0],
    // right: grey stone wall, white gate and wall of the villas
    ...wall(960, 1010, -8.6, 1.6, '#a8a59c', '#8a877e'), ...gate(1014.6, 1019.4, -8, { post: '#ecebe6', h: 2.7, leaf: '#dcdcd8' }), ...wall(1020, 1050, -8, 1.7, '#ecebe6', '#c9c8c2'),
  ]),
  trees: { size: 1, gaps: [], rows: [] },
  plants: all([
    [570, 8, 'nhan', 0.9], [584, 8, 'xacu', 0.8], [600, 9, 'nhan', 0.9], [618, 8, 'buitron', 0.9], [640, 8, 'buitron', 0.9], [662, 8, 'buitron', 0.9], [684, 8, 'buitron', 0.9], [706, 8, 'nhan', 0.8], [726, 8, 'xacu', 0.8], [574, -8, 'nhan', 0.9], [592, -8, 'xacu', 0.8], [612, -8, 'nhan', 0.8], [672, -8, 'xoai', 0.8],
    [756, 9.4, 'cauvua', 0.8], [772, 9.4, 'nhan', 0.8], [788, 9.4, 'cauvua', 0.8], [818, 9.4, 'nhan', 0.8], [834, 9.4, 'cauvua', 0.8], [850, 9.4, 'nhan', 0.8], [876, 8, 'xacu', 0.8], [898, 8, 'nhan', 0.9], [920, 8, 'nhan', 0.9], [942, 8, 'buitron', 0.9], [964, 8, 'nhan', 0.9], [986, 8, 'buitron', 0.9], [1008, 8, 'nhan', 0.8],
    [838, -9, 'cauvua', 1], [854, -9, 'cauvua', 1], [870, -9, 'cauvua', 1], [946, -9, 'cauvua', 0.9], [966, -10.4, 'co', 1], [984, -10.4, 'co', 1], [1002, -10.4, 'co', 1], [1024, -9.4, 'buicat', 0.9], [1032, -9.4, 'co', 0.9], [1042, -9.8, 'nhan', 0.9], [1054, -8.6, 'buicat', 0.9], [1061, -8.6, 'nhan', 0.8], [1070, -8.6, 'buicat', 0.9], [1079, -8.6, 'nhan', 0.8], [1086, -9, 'buicat', 0.9],
    [1100, 8, 'banglang', 0.9], [1118, 9, 'chuoi', 1], [1136, 8, 'banglang', 0.9], [1156, 9, 'chuoi', 1], [1178, 8, 'banglang', 0.9], [1202, 9, 'chuoi', 1], [1226, 8, 'banglang', 0.9], [1252, 9, 'chuoi', 1], [1280, 8, 'banglang', 0.9], [1310, 9, 'chuoi', 1], [1340, 8, 'banglang', 0.9],
    [1120, -7.6, 'caynon', 0.9], [1160, -7.6, 'caynon', 0.9], [1200, -7.6, 'caynon', 0.9], [1240, -7.6, 'caynon', 0.9], [1290, -7.6, 'caynon', 0.9], [1514, 8, 'xoai', 0.9], [1510, -8, 'nhan', 0.9],
  ]),
  palms: [],
  clear: [],
};
