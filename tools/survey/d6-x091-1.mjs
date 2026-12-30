// Lane without a name (dot-6/tim-x091.json, 226 m), metres 24-170, both sides, noted by eye in Street View (Google car, Aug 2023, a stop every 30 m); no picture is copied. s = metres along the line (it runs south-west), e = to the side, + = left, - = right.
// 0-22 belongs to the survey of the street it leaves. NO picture for 170-226: nothing written there. Left the fence and gate house of a kindergarten (no name written), then single houses.
// EMPTY on purpose: right 24-170 (trees, scrub, a garden wall), left 66-83 and 101-125 (garden wall, trees).
import { lane, wall, gate, rails, along, line } from './d6-x00-yb-tim.mjs';
import { fence } from '../survey-kit.mjs';
export default lane('x091', {
zone: [[24, 47, 3, 13], [47, 62, 3, 9], [62, 128, 3, 14], [140, 172, 3, 26], [24, 172, -18, -3]],
  houses: [
    [6.8, 6, 37.4, 45.4, 1, '#ece0c0', ['h', '#a8503c'], ['x', '#ece0c0'], 'n', -1, 0], [9.2, 9, 51, 60, 3, '#d8a05a', ['t', '#a83c34'], ['a', '#8a4a34'], ['b', '#e0b070'], -1, 0, { rail: 'posts' }],
    [4.8, 14, 89, 101, 1, '#efe8d4', ['m', '#a8443a'], 'd', 'n', -1, ['p', '#a8443a', 1.6]], [7.6, 12, 126.6, 140, 1, '#e4d2a4', ['m', '#b0a48a'], ['e', '#4f7a5c'], 'n', -1, ['p', '#b0a48a', 1.4]],
    [7.2, 13, 146, 153.4, 2, '#9c9a94', ['t', '#7a7872'], 'n', ['b', '#8a8882'], -1, 0, { flank: ['n', '#9c9a94'] }], [13, 8, 162.4, 171, 1, '#8a6a54', ['c', '#a9aaa6'], ['a', '#4a3f38'], 'n', -1, 0, { flank: 'n' }],
  ],
  known: [[31, 1, 3, '#6ab04a', ['h', '#a8443a'], 'd', ['k', '#4f86c8'], -1, 0]],
  boxes: [
    ...gate(27.6, 33.6, 5, { post: '#8a3a2c', h: 3, w: 0.45, leaf: '#4f78a8' }), [30.6, 5.4, 4, 1.4, 3.1, 3.5, '#a8503c', 0], ...rails(34.4, 49.6, 4.8, { post: '#4f78b8', plinth: '#4f78b8', bar: '#dfe2e6', step: 5 }), [38.4, 4.7, 2.2, 0.03, 0.9, 1.8, '#a8322e', 0],
    ...along(50.4, 61, (a, b) => rails(a, b, 4.4, { post: '#a5442f', plinth: '#a5583f', bar: '#6a5a50', h: 2.4, step: 5 })), ...gate(101.4, 103.6, 4.8, { post: '#efe8d4', leaf: '#e4e6e8' }), ...along(104, 124, (a, b) => wall(a, b, 5, 1.6, '#8f7a68', '#7a6a5c')),
    ...along(88, 116, (a, b) => wall(a, b, -5.6, 1.7, '#a9a69c', '#8f8c84')), ...[-5, -6.4].map(e => [100, e, 0.16, 0.16, 0, 8.4, '#a5a49e', 1]), [100, -5.7, 0.9, 1, 3.6, 5, '#8f9698', 0], [100, -5.7, 0.4, 0.5, 0, 1.7, '#a9b0b2', 1],
    // open shed of poles with a fibro roof, stacked firewood in the yard
    ...[[163, 7], [163, 10], [167, 7], [167, 10]].map(([s, e]) => [s, e, 0.1, 0.1, 0, 2.3, '#6a5a4a', 0]), [165, 8.5, 2.4, 2.1, 2.3, 2.4, '#a9aaa6', 0], [154, 6.4, 1.6, 1, 0, 0.7, '#a8663f', 1], [169.6, 5.6, 1.6, 0.9, 0, 0.8, '#8a5a3f', 1],
  ],
  cut: [74, 77.5, 153],
  plants: [[48, 7, 'xacu', 1.2], [54, 6, 'buihoa', 1], [59, 6, 'bui', 1], ...line(63, 82, 5, 5.2, ['bui', 'nhan', 'bui'], 0.95), ...line(26, 86, 6, -5.8, ['nhan', 'xacu', 'bui', 'keo'], 1.2), ...line(30, 86, 9, -10.4, ['keo', 'nhan', 'tre'], 1.25), [103, 6.4, 'xoai', 1.2], ...line(108, 123, 5, 6.6, ['nhan', 'mit'], 1.1), ...line(90, 120, 7, -8, ['nhan', 'xoai', 'keo'], 1.2), [94, -4.6, 'buihoa', 0.8], ...line(122, 142, 4.5, -5, ['nhan', 'chuoi', 'chuoi', 'bui'], 1), ...line(146, 170, 6, -5.6, ['nhan', 'xacu', 'bui'], 1.1), [143, 5.4, 'bui', 0.9], [153, 9.4, 'vai', 1.3], [170, 7, 'xacu', 1.3]],
});
