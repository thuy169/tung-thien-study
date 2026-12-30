// Lane without a name (dot-6/tim-x095.json, 157 m), metres 10-157, both sides, noted by eye in Street View (Google car, Aug 2023, a stop every 25-35 m); no picture is copied. s = metres along the line (it runs west), e = to the side, + = left, - = right.
// Close walls to 60, a paved forecourt at 60-74, then the lane climbs through planted wood without houses.
// EMPTY on purpose: left 20-157, right 75-157.
import { lane, wall, gate, rails, along, line } from './d6-x00-yb-tim.mjs';
import { fence } from '../survey-kit.mjs';
export default lane('x095', {
zone: [[10, 60, 3, 13], [60, 157, 3, 26], [10, 46, -10.5, -3], [55, 75, -20, -3], [75, 157, -26, -3]],
  drop: [[12, 24, -10.5, -3], [29, 39, -10.5, -3]],
  houses: [
    [4.2, 8, 13, 19.4, 2, '#a5a39c', 'f', 'n', 'n', -1, 0, { flank: ['n', '#a5a39c'] }], [-3.7, 6, 11, 24, 1, '#a98a78', ['m', '#8a5a48'], 'n', 'n', -1, 0, { h: [3.9, 3] }], [-3.7, 6, 29.6, 38.4, 1, '#4f8a78', ['m', '#3f7a68'], 'n', 'n', -1, 0],
    [-9.4, 9, 64.6, 72.6, 3, '#dfe6ec', 'f', 'd', ['b', '#7fa8c8'], -1, 0, { hut: '#3f7ab0', rail: 'glass' }],
  ],
  known: [[21, -1, 3, '#a9a69c', 'f', 'd', ['w', '#4a4c4e'], -1, 0], [51.5, -1, 2, '#e2e6e8', 'f', 'd', 'b', -1, 0]],
  pave: [[59, 73, -9, -3]],
  boxes: [
    // green sheet on top of the wall of the first shed
    [17.5, -3.6, 6.5, 0.05, 1.9, 3.6, '#3f7a68', 0], ...along(20, 37, (a, b) => wall(a, b, 3.4, 1.8, '#a89e90', '#8a8278')), ...wall(37.6, 46, 3.4, 2, '#a5644c', '#8a5340'), ...along(48, 60, (a, b) => fence('site', a, b, 3.5, { h: 2, col: '#b4bcc2' })), ...along(60.4, 76, (a, b) => fence('site', a, b, 3.5, { h: 2, col: '#5f8a7a' })),
    ...along(39, 46.4, (a, b) => wall(a, b, -3.4, 1.7, '#8f7468', '#7a655a')), ...gate(47, 50.4, -3.4, { post: '#a54a34', h: 2.6, w: 0.35, leaf: '#4a5a4c' }), [47, -2.95, 0.5, 0.02, 2, 2.6, '#d2221e', 0], ...wall(51, 58.4, -3.4, 1.7, '#8f7468', '#7a655a'), ...gate(60, 71, -9, { post: '#a9adb0', leaf: '#c4c8cc' }), ...wall(73.6, 77.2, -5, 1.5, '#a5583f', '#5f5048'),
  ],
  cut: [38, 79],
  plants: [...line(22, 46, 6, 5.4, ['nhan', 'vai', 'nhan'], 1.2), ...line(50, 78, 5, 5.6, ['nhan', 'xacu'], 1.2), ...line(39, 58, 5, -5.8, ['nhan', 'xoai', 'vai'], 1.2), [75, -7.4, 'nhan', 1.2], [79, -8, 'xoai', 1.2], ...line(84, 155, 5.5, 5.4, ['keo', 'xacu', 'keo', 'bui'], 1.15), ...line(87, 155, 6, 9.6, 'keo', 1.25), ...line(84, 116, 5, -4.8, ['bui', 'nhan', 'bui', 'xoai'], 1), ...line(120, 142, 4.4, -5, ['chuoi', 'chuoi', 'vai'], 1.05), ...line(146, 156, 5, -5.4, ['nhan', 'bui'], 1), ...line(90, 155, 9, -10, ['nhan', 'keo', 'xoai'], 1.2)],
});
