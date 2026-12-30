// Estate road without a name (dot-6/tim-x083.json, 314 m), metres 0-300, both sides, noted by eye in Street View (Google car, May 2023, a stop every 30-45 m, none between 5 and 90); no picture is copied. s = metres along the line (it runs east, from 65 on south, at the end west), e = to the side, + = left, - = right.
// Building land that was never filled: villas in raw concrete on the right to 152, a long garden wall to 185, then grass on both sides.
// EMPTY on purpose: left 24-300 (grass), right 186-300 (grass), right 60-96 (front).
// The large mapped outline right 32-113 stands for a row of villas of which only the gables show; it keeps its place with their look. Left 14-23: seen from 30 m.
import { lane, wall, gate, rails, along, line } from './d6-x00-yb-tim.mjs';
import { fence } from '../survey-kit.mjs';
export default lane('x083', {
zone: [[24, 300, 3, 26], [60, 112, -19, -3], [152, 300, -26, -3]], drop: [[114, 152, -26, -3]],
  houses: [
    [4.8, 10, 14.2, 23, 1, '#8fb0c8', ['m', '#4f7a9a'], ['c', '#5a6a78'], 'n', -1, ['p', '#3f78b0', 1.6]], [8.8, 6, 1, 9.6, 1, '#a5a89c', ['m', '#8a8f8c'], ['c', '#8a8c88'], 'n', -1, 0],
    [-7.4, 13, 115, 126.6, 3, '#a9a59c', ['g', '#a8503c'], ['a', '#6a665f'], ['b', '#9a968c'], -1, 0, { rail: 'posts' }], [-7.4, 13, 128.6, 139.6, 3, '#d8d4c8', ['g', '#6a6c70'], ['a', '#8a8478'], ['b', '#cfcabc'], -1, 0, { rail: 'posts' }], [-7.4, 13, 141.6, 151, 2, '#dcdcd8', ['h', '#7a7f86'], 'd', ['b', '#cfd0cc'], -1, 0, { rail: 'posts' }], [-9, 6, 162.6, 168.6, 1, '#cfc0aa', ['h', '#5f6468'], 'n', 'n', -1, 0],
  ],
  known: [[89.5, -1, 3, '#a9a69e', ['g', '#6a6460'], ['a', '#7a766e'], ['b', '#9a968e'], -1, 0]],
  boxes: [
    ...along(26, 56, (a, b) => rails(a, b, -5.4, { post: '#e6e6e2', plinth: '#4a4c50', bar: '#dfe0dc', h: 1.7, step: 5 })), ...gate(99, 104, -4.4, { post: '#c4c6c4', h: 2.6, w: 0.4, leaf: '#3a3e44' }), ...wall(104.6, 114, -4.4, 2.1, '#e2e2de', '#a9a9a4'),
    ...along(114.6, 121, (a, b) => rails(a, b, -4.4, { post: '#c9c2b2', plinth: '#bdb6a6', bar: '#a5823a', step: 6.4 })), ...gate(121.6, 125.6, -4.4, { post: '#9a9c9e', h: 2.7, w: 0.4, leaf: '#a87a34' }), ...along(126.4, 152, (a, b) => rails(a, b, -4.4, { post: '#a9a79f', plinth: '#a9a79f', bar: '#a5823a', step: 6.4 })),
    ...along(153, 185, (a, b) => wall(a, b, -5.4, 2.4, '#c4b0a0', '#5f5a58')), ...along(153, 185, (a, b) => fence('net', a, b, -5.4, { h: 3.3 })), [104, 6, 1.1, 0.7, 0, 1.1, '#a9a8a0', 1], ...along(258, 296, (a, b) => wall(a, b, 10, 1.7, '#a9a69e', '#8a5a48')),
  ],
  cut: [95.8],
  plants: [...line(28, 58, 7, -4.6, ['nhan', 'buihoa', 'xacu'], 0.8), ...line(76, 104, 9, 4.8, ['bangdo', 'banglang', 'nhan'], 0.9), [94, -6.4, 'banglang', 1], [101, -3.4, 'banglang', 0.9], ...line(112, 150, 8, 4.6, ['muong', 'phuong', 'nhan'], 1.1), ...line(118, 184, 11, -3.5, ['xacu', 'nhan', 'bang'], 1), ...line(160, 250, 13, 4.8, ['bang', 'phuong', 'phuong'], 0.95), ...line(194, 250, 11, -4.8, ['xacu', 'nhan', 'phuong'], 1.05), [272, 4.6, 'cauvua', 1], [277, 4.8, 'nhan', 1], [284, 4.8, 'phuong', 1.1], ...line(252, 296, 7, 12.4, ['nhan', 'xacu'], 1.15)],
});
