// Ngõ 18 Chùa Thông (dot-6/tim-x021.json, 157 m), metres 49-157, both sides, noted by eye in Street View (Google car, May 2023, a stop every 20 m); no picture is copied. s = metres along the line (it runs east), e = to the side, + = left (north), - = right (south).
// Left: plots of 4-5 m, each with a low front of folding gates under sheet roofs and the house behind it; right: shops and houses to 105, a recess with a green gate, then the yellow wall of a compound under trees to the end.
// Widths of the plots come from the mapped plots. The first 43 m (right 49 m) belong to the survey of the main street. Right 67-78: mouth of a mapped lane, left open. A 1 = the house behind the front is hidden by trees, its look is a guess.
import { lane, gate } from './d6-x00-yb-tim.mjs';
import { fence, parasol } from '../survey-kit.mjs';
const front = (a, b, roof, col, wall = '#b8b0a2', aw = 0) => [4.6, 4, a, b, 1, wall, ['l', roof], ['a', col], 'n', -1, aw], back = (a, b, lv, wall, up, ...m) => [9, 12, a, b, lv, wall, 'f', 'd', up, -1, 0, ...m];
export default lane('x021', {
  name: 'Ngõ 18 Chùa thông', reach: 30,
  zone: [[49.4, 157, 3, 24], [42, 157, -26, -3]], drop: [[49.4, 157, 3, 36], [42, 110, -32, -3]],
  houses: [
    // left: stalls under a green sheet roof, then the plots
    [5, 6, 49.6, 57.4, 1, '#a89a86', ['m', '#5f7a68'], ['o', '#6a5a4c'], 'n', 'QUÁN NƯỚC', 0, { room: 'cafe' }], [5, 7, 57.8, 67, 1, '#b5a28c', ['m', '#9a5a44'], 'o', 'n', -1, ['s', '#d8d6cc', 2], { room: 'garage' }],
    [4.8, 14, 67.4, 73, 2, '#d8d4c8', 'f', ['a', '#8a8f92'], 'b', -1, 0, 1], [4.8, 14, 73.4, 79, 2, '#cfcad6', 'f', ['a', '#8f9498'], ['b', '#d8d4dc'], -1, ['p', '#8a5a4c', 1.4]], [4.8, 14, 79.3, 83.6, 2, '#dfc076', 'f', ['a', '#a5633c'], ['b', '#3f9a7c'], -1, ['p', '#9a7a62', 1.4], { rail: 'posts' }],
    [4.8, 14, 83.9, 88, 3, '#e2e0d8', 'f', ['c', '#c9ccce'], ['b', '#d8dade'], -1, 0, { rail: 'posts', top: 'bars', vine: 1 }], front(88.3, 92, '#9a5a4c', '#9aa0a4', '#c9b48c'), back(88.3, 92, 2, '#d9c9a4', 'b', 1), front(92.3, 96.4, '#8a5a48', '#e2e2de', '#b59a78'), back(92.3, 96.4, 2, '#e0dccf', 'b', 1),
    front(96.7, 100.6, '#5f9a7c', '#2f7a5c', '#b0563c'), back(96.7, 100.6, 2, '#cfc8b8', 'b', 1), front(100.9, 104.8, '#a8544a', '#8f9498', '#c9a878'), back(100.9, 104.8, 2, '#e2d8bc', 'b', 1), front(105.1, 108.2, '#a8544a', '#b8b2a4'), back(105.1, 108.2, 3, '#d9d2c4', 'w', 1), [4.8, 4, 108.5, 112, 1, '#e2e0da', ['l', '#a8544a'], ['x', '#dcdcd8'], 'n', -1, 0], back(108.5, 112, 2, '#e4d49c', 'b', 1),
    front(112.3, 115.4, '#9a5a4c', '#6f7a76', '#c2baa8'), front(115.7, 119.4, '#a83c3a', '#8a7460', '#b8a894'), back(115.7, 119.4, 3, '#d8c0b0', 'b', 1), front(119.7, 122.8, '#8a8f88', '#8a6a54', '#9a8f80'), back(119.7, 122.8, 2, '#cfc9bd', 'w', 1), [4.8, 4, 123, 126.8, 1, '#cfcabe', ['l', '#4f8ab0'], ['f', '#8aa89a'], 'n', -1, 0], [11, 12, 122.4, 129, 2, '#c9c6bc', ['t', '#7a6a60'], 'd', ['w', '#8a4a3c'], -1, 0],
    [4.8, 4, 127, 131.2, 1, '#d8d0c0', ['l', '#9a8a7c'], ['f', '#8aa89a'], 'n', -1, 0, 1], [4.6, 5, 131.5, 136.6, 1, '#d9a45c', 'f', ['f', '#8aa090'], 'n', -1, 0], [10, 6, 130.6, 136.6, 2, '#aaa69c', 'f', 'n', ['b', '#a83c3a'], -1, 0], [4.8, 5, 137, 140, 1, '#dcdad2', ['l', '#a89a8c'], 'h', 'n', -1, 0],
    [6.6, 18, 140.3, 145, 3, '#e6c878', ['t', '#a8503c'], ['a', '#5a5a5c'], ['b', '#e2d2a0'], [84, 0.9, '#3f3a34', '#e0b84a'], ['p', '#a8544a', 1.8], { flank: ['n', '#a9a79f'] }], [5, 9, 145.3, 151.2, 1, '#b8b0a4', ['l', '#a8544a'], ['a', '#6a6058'], 'n', -1, ['p', '#a8544a', 1.6]], [6.2, 18, 151.5, 156.6, 3, '#d9bfc4', ['t', '#8a4a48'], 'd', ['b', '#ece6e0'], -1, 0, { rail: 'posts' }],
    // right
    [-5, 6, 49.2, 53, 1, '#6a4a38', ['m', '#8a8478'], ['w', '#4a342a'], 'n', -1, 0], [-5.6, 11, 53.6, 60, 2, '#d8d6ce', 'f', ['a', '#8a8f92'], 'b', -1, 0], [-5.6, 11, 60.3, 66.6, 3, '#b9cfe2', 'f', 'd', ['b', '#e6ebf0'], -1, 0, { rail: 'posts' }], 
    [-6, 14, 79, 83, 2, '#d9d4c4', 'f', 'o', ['b', '#e4e2dc'], -1, ['s', '#6f9ab8', 2], { room: 'market', rail: 'posts' }], [-6, 14, 83.3, 87.8, 2, '#dcd2b0', 'f', ['a', '#5a4a44'], ['b', '#d8dcd8'], [5, 0.9, '#b8322c', '#f0e6d0'], ['p', '#8a5a4c', 1.4], { rail: 'posts' }], [-6, 14, 88.1, 93, 3, '#d8b870', 'f', ['x', '#e4dcb8'], ['b', '#c98a5c'], [4, 1.4, '#2f3a5c', '#e8e8ec'], 0, { rail: 'posts' }], [-6, 14, 93.3, 99.4, 3, '#d9cba4', 'f', ['c', '#8a8a88'], ['b', '#cbb888'], -1, 0, { rail: 'posts' }], [-6, 14, 99.7, 104.8, 2, '#cfc4ac', 'f', ['e', '#3a3a3c'], 'b', [42, 0.8, '#e6b428', '#a8282c'], ['p', '#6a6058', 1.6]],
  ],
  boxes: [
    // right: recess with the green gate, then the yellow wall
    ...fence('camp', 105.4, 109, -10, { h: 2.4 }), ...gate(109.4, 114, -10, { post: '#d8b45c', h: 2.8, w: 0.3, leaf: '#3f7a5c', lh: 2.4 }), ...fence('camp', 119, 128, -6, { h: 2.6 }), ...fence('camp', 128, 142, -6, { h: 2.6 }), ...fence('camp', 142, 157, -6, { h: 2.6 }), [119, -8, 0.13, 2, 0, 2.5, '#dcbd78', 1],
    ...parasol(51.4, 4, '#8a7f8a'), ...parasol(55.4, 4, '#d8d6d0'),
  ],
  cut: [70],
  plants: [[56, 4.2, 'xacu', 1], [64, 4.2, 'bang', 1], [86, 4, 'nhan', 0.8], [91, 4, 'bang', 1], [97.6, 4, 'xoai', 1], [105, 4, 'nhan', 0.9], [118, 4, 'xacu', 1], [123, 4, 'xacu', 1.1], [148, 4, 'bang', 0.9],
    [46, -4.2, 'xacu', 1], [51, -4.2, 'xacu', 1], [70, -4.4, 'bang', 0.9], [80, -4.4, 'bang', 1], [100.6, -4.4, 'xoai', 0.9], [111, -7.2, 'bang', 0.9], [118, -4.6, 'xacu', 1.1], [125, -4.4, 'bang', 1], [134, -4.4, 'xacu', 1], [140, -4.4, 'xacu', 1.1], [146, -4.4, 'xacu', 1.1], [152, -4.4, 'bang', 1]],
});
