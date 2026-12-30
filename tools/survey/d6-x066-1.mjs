// Lane without a name off Chùa Thông (dot-6/tim-x066.json, 219 m), metres 8-130, both sides, noted by eye in Street View (Google car, Aug 2023, a stop every 30 m); no picture is copied. s = metres along the line (it runs south-west, then west), e = to the side, + = left, - = right.
// NO picture for 130-219: nothing written there, the mapped houses stay as they are. Narrow lane between old brick walls.
// EMPTY on purpose: right 8-96 (gardens behind the wall), left 97-141 (longan garden).
import { lane, wall, gate, rails, along, line } from './d6-x00-yb-tim.mjs';
import { fence } from '../survey-kit.mjs';
export default lane('x066', {
zone: [[8, 97, 3, 9], [97, 140, 3, 7], [8, 96, -16, -3], [96, 131, -12, -3]],
  houses: [
    [4, 6, 18.6, 27.6, 1, '#9a6a54', ['m', '#8a4a3a'], 'n', 'n', -1, 0, { h: [3.6, 3] }], [3.7, 7, 49.6, 61, 2, '#a5a096', ['t', '#7a6a5c'], 'n', 'n', -1, 0, { flank: ['n', '#a5a096'] }],
    [4.6, 9, 84.4, 95.4, 2, '#dcd9cf', ['m', '#8f9498'], 'n', ['l', '#c9c6bc'], -1, 0, { rail: 'bars', flank: ['n', '#a5583f'] }],
    [-4.8, 6, 97, 105.6, 1, '#d8d6ce', ['c', '#8a8a86'], 'n', 'n', -1, 0], [-6.2, 7, 106.4, 114, 1, '#cfd4d6', ['m', '#4f8a7a'], 'h', 'n', -1, 0],
    [-5, 10, 119.4, 130, 2, '#e6e6e2', ['g', '#8a4438'], ['x', '#d8d6cf'], ['w', '#7a5a48'], -1, 0, { flank: ['w', '#a9aaa8'] }],
  ],
  boxes: [
    ...wall(8, 18.4, 3.3, 2.2, '#8f7568', '#7a6458'), ...wall(28, 38, 3.3, 2.1, '#a86a54', '#8a5a48'), [25.4, 3.75, 2, 0.05, 1.2, 3.4, '#2f4f9f', 0], ...along(62, 84, (a, b) => wall(a, b, 3.4, 2, '#a86a54', '#8a5a48')), ...along(96, 113, (a, b) => wall(a, b, 3.4, 1.7, '#a86a54', '#8a5a48')),
    ...along(8, 25, (a, b) => wall(a, b, -3.3, 2, '#b56a4c', '#96583f')), ...gate(25.6, 28.4, -3.3, { post: '#b56a4c', leaf: '#c9ccce' }), ...along(29, 96, (a, b) => wall(a, b, -3.3, 2, '#b56a4c', '#96583f')), ...wall(118.6, 124, -3.4, 1.5, '#a9a6a0', '#8f8c86'), ...wall(124.4, 130, -3.4, 1.4, '#a86a54', '#8a5a48'), [124, -4.2, 3.4, 0.7, 2.5, 2.6, '#a8322e', 0],
  ],
  plants: [...line(14, 48, 8, -5.4, ['nhan', 'dudu', 'mit', 'bui'], 0.9), [54, -5.4, 'xoai', 1.1], [59, -5, 'cauvang', 0.8], [64, -5.6, 'mit', 1], [72, -6, 'nhan', 1], [90, -6.4, 'nhan', 1.2], [42, 5.6, 'nhan', 0.9], [70, 5.4, 'bui', 1], [78, 5.4, 'nhan', 0.9], ...line(100, 140, 7, 5.2, ['nhan', 'nhan', 'mit'], 1.15)],
});
