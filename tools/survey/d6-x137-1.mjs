// Straight road under flowering trees to Đường Mỹ Trung (dot-6/tim-x137.json), metres 106-318, both sides, noted by eye in Street View (Google car, May 2023), three stops 15-130 m apart; no picture is copied.
// NO Street View between 0 and 104: nothing is written there. s runs west, + = left (south), - = right (north). Concrete 3.6 m between wide lawns.
// EMPTY on purpose, no house on either side: left meadow and young plantations, right a lawn with a ditch and a long yellow wall on a stone base (walled ground: only the wall seen from the road).
import { wall, fence } from '../survey-kit.mjs';
const both = [128, 141, 154, 167, 180, 193, 206, 219, 232, 245, 258, 271, 284, 297, 310];
// a long wall is cut where the road bends (K: [s, tan of half the turn, + = to the left]) so that it follows the edge
const cut = (K, B) => B.flatMap(b => { const a = b[0] - b[2], z = b[0] + b[2], k = b[2] < 2 ? [] : K.filter(q => q[0] > a + 0.6 && q[0] < z - 0.6), P = [[a, 0], ...k, [z, 0]]; return k.length ? P.slice(1).flatMap((q, i) => { const s0 = P[i][0] + P[i][1] * b[1], s1 = q[0] - q[1] * b[1]; return s1 - s0 > 0.4 ? [[(s0 + s1) / 2, b[1], (s1 - s0) / 2, ...b.slice(3)]] : []; }) : [b]; });
export default {
  name: 'Đường làng x137', len: 346, reach: 20,
  line: [[21.12083,105.445796],[21.120789,105.445232],[21.120728,105.444381],[21.120614,105.442794],[21.120607,105.44273],[21.120591,105.442673],[21.120494,105.442501]],
  zone: [], drop: [], rows: [], known: [],
  boxes: cut([[319.3,0.088],[325.5,0.126]], [
    ...wall(112, 214, -13, 2, '#d8a83e', '#c08f30'), ...wall(214.4, 310, -13, 2, '#d8a83e', '#c08f30'), [163, -12.85, 51, 0.2, 0, 0.5, '#8a8478', 0], [262, -12.85, 48, 0.2, 0, 0.5, '#8a8478', 0], ...[112, 132, 152, 172, 192, 212, 232, 252, 272, 292, 310].map(s => [s, -13, 0.35, 0.3, 0, 2.25, '#c9983a', 0]),
    // transformer on two poles, round sign, net fence of a playing field
    [114, -6.4, 0.2, 0.2, 0, 10, '#a9a69c', 1], [115.6, -8.6, 0.2, 0.2, 0, 10, '#a9a69c', 1], [114.8, -7.5, 0.9, 1.4, 5, 5.15, '#8a8f90', 0], [114.8, -7.5, 0.5, 0.5, 5.15, 6.4, '#7a7f80', 0], [131, 3.4, 0.03, 0.3, 1.5, 2.1, '#6a3430', 0], [131, 3.4, 0.04, 0.04, 0, 1.5, '#8a8f90', 0], ...fence('net', 262, 306, 17, { h: 3 }),
  ]),
  plants: [[116, 4.6, 'bang', 1], ...both.map((s, i) => [s, 4.2, i % 3 ? 'muong' : 'bang', 0.9 + (i % 2) * 0.1]), ...both.map((s, i) => [s + 3, -4.2, i % 3 === 1 ? 'bang' : 'muong', 0.85 + (i % 2) * 0.15])],
};
