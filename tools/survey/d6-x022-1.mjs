// Village lane without a name (dot-6/tim-x022.json, 185 m), metres 97-183, both sides, noted by eye in Street View (Google car, Aug 2023); no picture is copied. s = metres along the line (it runs west), e = to the side, + = left (south), - = right (north).
// The car drove 3 m right of the mapped line; distances here are counted from the middle of the real lane. NO picture for 0-91: nothing written there; 91-97 is the mouth of lane x002.
// EMPTY on purpose: left 101-148 (gardens and low sheds behind a long block wall), right 148-176 (garden behind a block wall).
import { lane, wall, gate, along } from './d6-x00-yb-tim.mjs';
export default lane('x022', {
  zone: [[98, 164, 3, 7.4], [97, 147, -8, -3], [147, 183, -4.2, -3]],
  houses: [
    // right: garage of green sheet, old lean-to, white house with a roof terrace, garage with a green shutter, narrow house with wooden doors
    [-4.4, 8, 98, 106.8, 1, '#3f7f98', ['c', '#8a8f8a'], ['a', '#3f8a66'], 'n', -1, 0, { h: [3.8, 3] }],
    [-4.4, 4, 107.2, 112, 1, '#c9c1b4', ['t', '#8a6a58'], 'n', 'n', -1, 0, { flank: 'n' }],
    [-4.6, 9, 112.4, 118.8, 3, '#eceeee', 'f', ['a', '#9aa0a4'], ['w', '#7a8a96'], -1, 0, { top: 'bars', pots: 3 }],
    [-4.4, 8, 121, 127, 1, '#e4e2da', 'f', ['x', '#5f9a86'], 'n', -1, 0, { h: [3.8, 3] }],
    [-5, 11, 131, 143, 3, '#d6cbb8', 'f', ['w', '#7a3f26'], ['w', '#5f6a78'], -1, 0, { flank: ['n', '#c9bfae'] }],
    [-8, 9, 160.6, 167.4, 3, '#b8b3aa', 'f', 'd', ['w', '#6a5f54'], -1, 0, { ac: 1, flank: ['n', '#aaa59b'] }],
    // left: two sheds behind the wall, plastered house at the end of the lane
    [8, 6, 108, 119, 1, '#a59b8c', ['m', '#7f8a84'], 's', 'n', -1, 0], [3.8, 4, 138.6, 147.6, 1, '#9a9488', ['b', '#8a8a84'], 'n', 'n', -1, 0, { flank: 'n' }],
    [4.3, 12, 165.6, 184, 2, '#b8aa8c', 'f', 'n', 'w', -1, 0, { flank: ['n', '#b8a274'] }],
  ],
  boxes: [
    ...gate(98.4, 104, 3.6, { post: '#7a7268', h: 2.3, leaf: '#8f9184' }), ...along(104.4, 138, (a, b) => wall(a, b, 3.5, 2, '#a39c90', '#8a8478'), [[131, 132.6]]), [131.8, 3.5, 0.8, 0.05, 0, 2, '#d9dcde', 1], [136.6, 3.35, 1, 0.05, 0, 2, '#5f7a7c', 0], ...along(148, 165, (a, b) => wall(a, b, 3.4, 1.9, '#b0a99c', '#8a8478')),
    ...wall(119, 120.6, -4.2, 2.1, '#aaa498'), ...wall(127.2, 128.6, -4.2, 2.1, '#aaa498'), ...gate(128.8, 130.6, -4.2, { post: '#aaa498', h: 2.5, leaf: '#b5633c' }), ...along(144, 176, (a, b) => wall(a, b, -3.4, 1.9, '#9a9488', '#7f796e'), [[150, 151.4]]), [150.7, -3.4, 0.7, 0.05, 0, 2, '#8a2f2c', 1],
    [122, 3.5, 5, 0.3, 1.6, 2.2, '#5f8a3c', 0], [157, -3.4, 4, 0.28, 1.5, 2.2, '#4f7f3a', 0],
  ],
  cut: [179],
  plants: [[103, 6, 'mit', 1.1], [122, 6.4, 'xoai', 1.4], [128, 6.2, 'nhan', 1.2], [148.6, 6.4, 'nhan', 1.1], [153, 6.2, 'xoai', 1.2], [159, 6, 'nhan', 1.2], [147, -5.4, 'buitron', 0.8], [154, -6, 'nhan', 0.9], [160, -6, 'nhan', 1], [174, -6, 'mit', 1.1], [179, -5.6, 'mit', 1.1]],
});
