// Estate road without a name (dot-6/tim-x116.json, 240 m), metres 8-236, both sides, noted by eye in Street View (Google car, May 2023, a stop every 40-60 m); no picture is copied. s = metres along the line (it runs east, from 60 on north), e = to the side, + = left, - = right.
// A high stone retaining wall under yellow public buildings on the right to 56, building land with grass, one tall blank house at 103-113.
// EMPTY on purpose: left 8-73 and 82-236, right 58-102 and 114-236 (grass, young trees; a walled plot at 68-83).
import { lane, wall, gate, rails, along, line } from './d6-x00-yb-tim.mjs';
import { fence } from '../survey-kit.mjs';
export default lane('x116', {
zone: [[8, 74, 3, 26], [82, 236, 3, 26], [56, 102, -26, -3], [102, 113, -16, -3], [114, 236, -26, -3], [8, 58, -7, -3]],
  houses: [
    [6.4, 18, 74.4, 80.4, 1, '#a9aaa8', ['m', '#a8443a'], ['x', '#a9aaa8'], 'n', -1, 0, { h: [4, 3], flank: ['n', '#a9aaa8'] }], [-6, 15, 102.8, 112.8, 4, '#dcdad4', ['m', '#8a4a40'], ['a', '#8a867e'], 'n', -1, 0, { flank: ['n', '#dcdad4'] }],
  ],
  known: [[25.5, -1, 2, '#e4cf8a', ['h', '#8a5a48'], 'd', ['w', '#7a6a50'], -1, 0], [44.6, -1, 3, '#e4cf8a', ['h', '#8a5a48'], 'd', ['w', '#7a6a50'], -1, 0]],
  boxes: [
    ...along(8, 56, (a, b) => [...wall(a, b, -3.7, 2.8, '#8f8676', '#7a7264'), [(a + b) / 2, -3.9, (b - a) / 2, 0.1, 2.9, 4.2, '#b9b6ac', 0]]), ...fence('vine', 22, 40, -3.55, { h: 3 }),
    ...along(68, 83, (a, b) => wall(a, b, -12, 1.6, '#b4b1a8', '#a09d94')), ...gate(80.6, 83.4, 6.6, { post: '#a83c38', leaf: '#8a8f92' }), [106, -4.6, 2.6, 0.9, 0, 1.5, '#b4b6b4', 1], ...along(198, 212, (a, b) => fence('site', a, b, -4.6, { h: 1.9, col: '#a9b4be' })),
  ],
  plants: [[104.6, -5.2, 'hoagiay', 1.5], [109.6, -5.2, 'hoagiay', 1.3], [44, -5.6, 'xacu', 1.1], [84, 5, 'nhan', 1.2], [91, 5, 'xacu', 1.3], [99, 5, 'nhan', 1.2], [98, -5, 'buihoa', 1], [101, -5.4, 'xacu', 0.9], [116, -5, 'nhan', 1], ...line(122, 196, 11, 4.8, ['nhan', 'bangdo', 'phuong'], 0.95), ...line(127, 194, 12, -4.8, ['banglang', 'nhan', 'xacu'], 1), ...line(204, 234, 8, 5, ['nhan', 'nhan', 'bangdo'], 1), ...line(216, 236, 8, -4.8, 'banglang', 1.05)],
});
