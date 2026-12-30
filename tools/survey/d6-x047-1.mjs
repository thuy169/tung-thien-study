// Ngõ 24 phố Thanh Vỵ (dot-6/tim-x047.json), metres 188-252 only, noted by eye in Street View (Google car, August 2023), three stops; no picture is copied.
// NO Street View between 0 and 180: nothing is written there; 252-279 belongs to the survey of Phố Thanh Vị. s runs south, + = left (east), - = right (west). Carriageway about 4 m.
// Right: one high yellow wall under trees, no house seen. A last 1 = hidden behind the walls, the look is a guess.
import { wall, gate, fence } from '../survey-kit.mjs';
const row = (e, d, list) => ({ e, d, list });
// a long wall is cut where the road bends (K: [s, tan of half the turn, + = to the left]) so that it follows the edge
const cut = (K, B) => B.flatMap(b => { const a = b[0] - b[2], z = b[0] + b[2], k = b[2] < 2 ? [] : K.filter(q => q[0] > a + 0.6 && q[0] < z - 0.6), P = [[a, 0], ...k, [z, 0]]; return k.length ? P.slice(1).flatMap((q, i) => { const s0 = P[i][0] + P[i][1] * b[1], s1 = q[0] - q[1] * b[1]; return s1 - s0 > 0.4 ? [[(s0 + s1) / 2, b[1], (s1 - s0) / 2, ...b.slice(3)]] : []; }) : [b]; });
export default {
  name: 'Ngõ x047', len: 279, reach: 26,
  line: [[21.115693,105.485329],[21.115594,105.485506],[21.11531,105.485995],[21.115156,105.486274],[21.11503,105.486528],[21.114951,105.486745],[21.114907,105.486793],[21.11485,105.486825],[21.114529,105.486858],[21.114197,105.486828],[21.113982,105.486816]],
  zone: [[189, 252, 3, 20], [186, 252, -9, -3]],
  drop: [],
  rows: [
    row(7.4, 9, [[193.6, 204, 1, '#a9a7a0', 'f', 'n', 'n', -1, 0, { flank: ['n', '#a4a29b'] }]]),
    row(6.8, 10, [[212.2, 217.4, 1, '#c4beb0', 'm', 'h', 'n', -1, 0, 1]]),
    row(4.8, 12, [[218, 230, 2, '#dddbd4', ['t', '#a8483c'], 'n', 'w', -1, 0, 1]]),
    row(7, 14, [[232.4, 239.4, 3, '#dfe1e2', 'f', 'd', ['b', '#6a6e74'], -1, 0, 1]]),
  ],
  known: [],
  boxes: cut([[114.7,0.023],[144.6,0.058],[168.8,-0.205],[175.7,-0.157],[182.9,-0.197],[218.6,-0.091]], [
    ...wall(190, 212, 3.4, 1.3, '#8a7868', '#7a6a5c'), ...wall(230.4, 233.4, 3.6, 2.4, '#d6d4cc', '#a85a44'), ...gate(233.8, 237.2, 3.6, { post: '#d6d4cc', h: 2.7, leaf: '#6f9a88', lh: 2.3, open: false }), ...wall(237.6, 241, 3.6, 2.5, '#c9c7c0', '#a85a44'), ...gate(241.4, 244.6, 3.6, { post: '#a4583f', h: 2.8, leaf: '#2f2c2c', lh: 2.4, open: false }), ...wall(245, 251.6, 3.6, 2.2, '#cbc9c2', '#a85a44'),
    ...wall(189, 251.6, -3.2, 3.4, '#cfa85a', '#b8904a'), ...[190, 205, 220, 235, 250].map(s => [s, -3.2, 0.35, 0.3, 0, 3.7, '#c49a4c', 0]),
  ]),
  plants: [[190, 5.4, 'bui', 1.1], [206, 5, 'nhan', 1], [210.6, 5.4, 'xacu', 0.9], [196, -5.6, 'sau', 1], [205, -5.4, 'xacu', 1], [215, -5.6, 'sau', 1], [226, -5.4, 'nhan', 1], [237, -5.6, 'sau', 1], [247, -5.4, 'xacu', 0.9]],
};
