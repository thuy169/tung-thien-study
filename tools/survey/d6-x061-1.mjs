// Ngõ 14 Chùa Thông (dot-6/tim-x061.json, 216 m), metres 0-205, both sides, noted by eye in Street View (Google car, May 2023, a stop every 30-40 m); no picture is copied. s = metres along the line (it runs south-west), e = to the side, + = left, - = right.
// 0-85 runs between wet fields and scrub without houses; from 88 garden walls, a group of houses round a forecourt at 158-172, close walls to the end.
// EMPTY on purpose: left 0-95 (field, bananas), right 0-155 (scrub, big trees, garden wall), left 142-158 (garden). The mapped houses left 105-122 and 201-216 are not seen clearly and stay as the footprints give them.
import { lane, wall, gate, rails, along, line } from './d6-x00-yb-tim.mjs';
import { fence } from '../survey-kit.mjs';
export default lane('x061', {
name: 'Ngõ 14 Chùa Thông',
  zone: [[0, 104, 3, 26], [124, 158, 3, 15], [190, 201, 3, 6], [0, 157, -26, -3], [170, 205, -24, -3]],
  drop: [[191, 202, 5, 26]],
  houses: [
    [3.9, 5, 97.4, 103.6, 1, '#9a5a44', ['m', '#8a8a86'], 'n', 'n', -1, 0], [6.6, 13, 191.6, 200.6, 3, '#e9eae8', 'f', 'd', ['w', '#6a7f8a'], -1, 0, { flank: ['w', '#e4e5e2'] }],
    
    [-4.2, 4, 191.6, 196, 1, '#8a6a4c', ['m', '#7a6a58'], 'n', 'n', -1, 0], [-7, 11, 196.4, 201, 2, '#8f8d84', ['t', '#6f6a62'], 'n', ['w', '#4a4c4e'], -1, 0, { flank: ['n', '#8a887f'] }], [-3.8, 6, 201.6, 205, 1, '#dfe3e6', ['m', '#9aa0a4'], ['c', '#c9d4dc'], 'n', -1, ['p', '#9aa0a4', 1]],
  ],
  known: [[162.4, -1, 3, '#dccf9a', ['t', '#a8503c'], 'd', ['b', '#e6d9b0'], -1, 0, { rail: 'posts' }], [166.5, -1, 3, '#9ec0d8', ['t', '#6a5a50'], 'd', ['b', '#e2e6e8'], -1, 0, { rail: 'posts' }]],
  pave: [[157, 172, -10, -3]],
  boxes: [
    ...along(90.4, 113, (a, b) => fence('site', a, b, -3.4, { h: 1.9, col: '#a39a94' })), ...gate(113.6, 117, -3.4, { post: '#a5583f', leaf: '#a83c34' }), ...along(105, 146, (a, b) => wall(a, b, a < 117 ? -3.7 : -3.3, 1.9, '#9a8f84', '#6f6a60')),
    ...wall(105, 116.6, 5, 1.9, '#8f8a80', '#7a766c'), ...fence('site', 117, 123.6, 3.4, { h: 1.7, col: '#d8683a' }), ...along(124.4, 141, (a, b) => wall(a, b, 3.3, 2.1, '#ddd0aa', '#c9bc96')), ...along(144, 156, (a, b) => wall(a, b, 3.2, 1.9, '#a5a39c', '#8a8880')), ...wall(166.8, 172, 4, 1, '#9a5a48', '#8a4a3a'),
    ...gate(165, 169.6, -10, { post: '#5a6f8a', leaf: '#c4c8ca' }), ...along(172, 183, (a, b) => wall(a, b, -3.6, 1.7, '#a9b4bc', '#8f9498')), ...along(183.4, 191, (a, b) => fence('brick', a, b, -3.2, { h: 1.9 })),
    ...along(186.2, 189, (a, b) => wall(a, b, 3.2, 1.9, '#7a4a42', '#6a4038')), ...wall(189.4, 200.6, 3.2, 1.7, '#c4c2b8', '#a9a79e'), ...fence('bougain', 191, 199, 3.4, { h: 2.1 }),
  ],
  cut: [86, 84.4],
  plants: [...line(4, 80, 9, 6, ['bui', 'keo', 'bui', 'buihoa'], 0.9), ...line(76, 92, 4, 5, ['chuoi', 'chuoi', 'bui'], 1), ...line(4, 32, 7, -6.5, ['bui', 'nhan', 'keo'], 0.9), [44, -6.4, 'xacu', 1.5], [54, -8, 'xacu', 1.3], ...line(62, 88, 5, -5, 'tre', 1.1), ...line(96, 146, 7, -5.4, ['nhan', 'vai', 'mit', 'xacu'], 1.15), [108, 7, 'nhan', 1.2], [128, 6, 'xacu', 1.2], [138, 6.4, 'nhan', 1.2], ...line(146, 156, 4, 5.4, 'chuoi', 1), [172, -6, 'nhan', 1.1], [180, -6, 'xacu', 1.1], [186, 5.4, 'buihoa', 1.1]],
});
