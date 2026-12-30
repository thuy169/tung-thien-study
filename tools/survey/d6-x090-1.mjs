// Đường khu đô thị Á Châu and the unnamed track south of it (dot-6/tim-x090.json, 722 m), metres 436-712, both sides, noted by eye in Street View (Google car, May and Aug 2023, a stop every 45-60 m); no picture is copied. s = metres along the line (it runs north), e = to the side, + = left, - = right.
// NO picture for 0-430: nothing written there. Wide road through building land; the villa with the black and gold fence at right 449-478 is a neighbour's survey or footprint and stays.
// EMPTY on purpose: left 436-503 and 540-700, right 482-552 and 630-652 (grass). Shop names left out.
// A last 1 = a guess: of the mapped houses right 597-628 only the white wall in front is seen.
import { lane, wall, gate, rails, along, line } from './d6-x00-yb-tim.mjs';
import { fence, parasol } from '../survey-kit.mjs';
export default lane('x090', {
name: 'Đường khu đô thị Á Châu', reach: 32,
  zone: [[436, 700, 4, 26], [480, 552, -26, -4], [584, 596, -26, -4], [628, 652, -26, -4], [664, 694, -26, -4], [584, 664, -13, -4]],
  houses: [[6.4, 14, 504, 519, 1, '#3f3a3a', ['m', '#6a6c6c'], ['a', '#5a4a3a'], 'n', -1, ['p', '#6a6258', 1.6]], [6.4, 14, 519.2, 530, 1, '#e6e6e2', ['m', '#a9adae'], 'n', 'n', -1, 0], [-7, 6, 629, 642, 1, '#7a5a4c', ['m', '#8a8f92'], ['a', '#4a3f3a'], 'n', -1, 0], [-7, 5, 643, 651, 1, '#a8443a', ['m', '#a83c34'], ['o', '#5a3a34'], 'n', -1, ['p', '#b8443a', 1.6], { room: 'eatery' }]],
  known: [[568, -1, 2, '#e4e6e6', ['m', '#8a9094'], ['a', '#3f3c40'], ['w', '#7f94a8'], 2, 0], [605, -1, 1, '#e4e2dc', ['m', '#8a8f92'], 'd', 'n', -1, 0, 1], [623, -1, 1, '#e4e2dc', ['m', '#8a8f92'], 'd', 'n', -1, 0, 1]],
  boxes: [
    // lifted barrier, guard box
    [441, 5, 0.3, 0.3, 0, 1.2, '#c4302c', 1], [441, -4.6, 0.25, 0.25, 0, 1.5, '#e8e8e4', 1], [445, -5.6, 1.1, 0.9, 0, 2.5, '#dfe6ea', 1], [445, -5.6, 1.3, 1.1, 2.5, 2.65, '#8a9094', 0],
    ...wall(531, 541, 6.6, 1.9, '#9a5a48', '#8a4a3a'), [566, -7.4, 2.4, 0.3, 0, 3.4, '#d8743a', 0], ...along(586, 627, (a, b) => wall(a, b, -6.4, 2, '#e4e2dc', '#c4c2ba')), ...along(600, 690, (a, b) => wall(a, b, 24, 1.7, '#b4b1a8', '#a09d94'), [[621, 628]]), ...parasol(638, -5.6, '#c9c2ae'), ...parasol(633, -5.6, '#c9c2ae'), ...along(660, 685, (a, b) => rails(a, b, -9, { post: '#e6e6e2', plinth: '#dcdcd6', bar: '#a9adae', step: 5 })),
    [480, 16, 5, 3, 0, 1.4, '#a8583a', 0],
  ],
  cut: [627.1, 688.6],
  plants: [...line(449, 484, 7, -5.2, ['xacu', 'buihoa', 'nhan'], 1.1), ...line(500, 548, 16, -5.4, ['xacu', 'nhan'], 1.1), ...line(534, 549, 7, 5.4, ['xacu', 'nhan'], 1), ...line(556, 640, 9, 5.2, ['bang', 'nhan'], 0.8), ...line(556, 626, 9, -5, ['nhan', 'xacu'], 1.05), ...line(646, 694, 11, 5.2, ['bang', 'nhan'], 0.85), ...line(664, 690, 6, -7, ['buihoa', 'nhan', 'bui'], 0.9)],
});
