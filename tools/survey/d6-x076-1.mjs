// Lane without a name (dot-6/tim-x076.json, 195 m), metres 2-148, both sides, noted by eye in Street View (Google car, Aug 2023, a stop every 30 m); no picture is copied. s = metres along the line (it runs north-west), e = to the side, + = left, - = right.
// NO picture for 148-195: behind the tiled gate at 146 the line runs inside a private garden; nothing written there. Low walls with gardens behind, few houses at the front.
// EMPTY on purpose: left 28-42 and 86-135, right 43-70, 77-135 (gardens with fruit trees).
import { lane, wall, gate, rails, along, line } from './d6-x00-yb-tim.mjs';
import { fence } from '../survey-kit.mjs';
export default lane('x076', {
zone: [[2, 28, 3, 7], [28, 44, 3, 14], [52, 76, 3, 14], [86, 135, 3, 12], [2, 20, -10, -3], [45, 70, -10, -3], [76, 120, -12, -3], [120, 146, -9, -3]],
  houses: [
    [7.6, 12, 6, 24.6, 2, '#ecdcb0', ['h', '#a8442f'], ['a', '#e6cfa0'], ['b', '#f0e8d4'], -1, 0, { rail: 'posts', flank: ['w', '#e2c98f'] }], [8.8, 13, 44.4, 51, 1, '#d8d2c4', ['t', '#8a5a48'], 'h', 'n', -1, 0],
    [7.8, 10, 77, 84.8, 1, '#e4e4e0', 'f', 'd', 'n', -1, 0, { tank: 1 }], [-4.8, 8, 35.8, 43.4, 1, '#e8e8e4', ['t', '#a8503c'], ['x', '#cfd0cc'], 'n', -1, 0],
  ],
  boxes: [
    ...along(2, 27, (a, b) => wall(a, b, 3.3, 1.5, '#a5583f', '#7a5a4a')), ...along(28, 45, (a, b) => wall(a, b, 3.3, 1.8, '#dcd9d2')), ...gate(45.6, 49.6, 3.4, { post: '#d89a78', h: 2.5, w: 0.35, leaf: '#a83438' }), ...wall(50.2, 56, 3.3, 1.8, '#dcd9d2'), ...along(62, 83, (a, b) => wall(a, b, 3.3, 1.8, '#dedbe0', '#c4c2c6')), ...along(84, 112, (a, b) => wall(a, b, 3.4, 1.6, '#a59a90', '#8a8078'), [[97.2, 103.4]]),
    ...gate(115.4, 120.4, 3.6, { post: '#e6e6e2', h: 2.5, leaf: '#4f7a66' }), ...wall(121, 132, 3.4, 1.6, '#9a5f4a', '#8a5040'), ...gate(132.6, 135.6, 3.6, { post: '#d9c9a4', h: 2.8, w: 0.4, leaf: '#8a8f92' }), ...along(142.4, 146, (a, b) => wall(a, b, 3.6, 1.7, '#d2cfc6', '#8f8b82')),
    ...along(2, 20, (a, b) => wall(a, b, -3.3, 1.5, '#7f7c76', '#6a6762')), ...gate(20.6, 23.6, -3.4, { post: '#e4e4e0', h: 2.5, leaf: '#7f9ab0' }), [22.1, -4.6, 2.6, 1.4, 2.7, 2.8, '#9a4a3a', 0], ...along(24.2, 35, (a, b) => wall(a, b, -3.4, 1.9, '#e6e6e4')), ...along(45, 66, (a, b) => wall(a, b, -3.3, 1.5, '#e0dfda', '#8f8c86')), ...gate(66.4, 69.4, -3.4, { post: '#d2a878', leaf: '#6a5a4c' }),
    ...gate(70.6, 79.6, -3.9, { post: '#a9a59c', h: 2.6, leaf: '#d2d4d6' }), [75.1, -4.3, 5, 1.4, 2.7, 2.85, '#a8503c', 0], ...along(80.4, 92, (a, b) => wall(a, b, -3.4, 1.9, '#d8b86a', '#a99a80')), ...along(92.6, 110, (a, b) => wall(a, b, -3.4, 1.6, '#a59a90', '#8a8078')), ...along(111, 134, (a, b) => wall(a, b, -3.4, 1.4, '#a5583f', '#8a4a36')), ...wall(136, 144, -3.6, 1.9, '#ecece8', '#5a6a78'),
    // tiled gate over the mapped line: two pillars, high roof, leaves open
    ...[-3.7, 3.7].map(e => [146, e, 0.3, 0.3, 0, 3.7, '#ecece8', 1]), [146, 0, 0.9, 4.3, 3.8, 4.1, '#5a6068', 0],
  ],
  cut: [101.2, 142],
  plants: [[5, -5, 'dudu', 0.8], [9, -5, 'nhan', 0.7], [16, -5.4, 'nhan', 0.8], ...line(29, 43, 5, 5.4, ['nhan', 'mit', 'xoai'], 1.2), [47, 6.4, 'vantue', 0.9], [54, 5.4, 'vantue', 0.9], ...line(46, 68, 5, -5.4, ['vai', 'nhan', 'xoai'], 1.25), [62, 5.4, 'dudu', 1], [70, 5.6, 'dudu', 0.9], ...line(82, 134, 6, -5.6, ['nhan', 'buihoa', 'mit', 'nhan', 'xoai'], 1.1), ...line(88, 113, 6, 5.6, ['nhan', 'vai', 'bui'], 1.15), ...line(122, 133, 5, 6, 'nhan', 1.2), [140, -6, 'cau', 1], [143, -7, 'cau', 0.9], [142, 6, 'xoai', 1.3]],
});
