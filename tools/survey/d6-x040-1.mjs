// Village lane without a name (dot-6/tim-x040.json, 306 m), metres 70-290, both sides, noted by eye in Street View (Google car, Aug 2023, a stop every 25-35 m); no picture is copied. s = metres along the line (it runs south, from 200 on north-east), e = to the side, + = left, - = right.
// NO picture for 25-70 (nothing written); 0-25 and the end at 290-306 belong to the surveys of the neighbouring streets. Right 70-200: long brick wall, wire fence, open field behind. Left: gardens behind walls and hedges, few houses at the front.
// EMPTY on purpose: left 72-88 (paved yard), 124-162 (vegetable garden, wall), 170-216 (gardens; the mapped houses stand further back); right 70-200 (field). One mapped outline (left 128-135) reaches the lane where a garden is seen: taken out, a house further back takes its place.
import { lane, wall, gate, rails, along, line } from './d6-x00-yb-tim.mjs';
import { fence, canopy } from '../survey-kit.mjs';
export default lane('x040', {
  zone: [[70, 88, 3, 12], [88, 112, 3, 11], [112, 164, 3, 11], [170, 216, 3, 5.4], [222, 230, 3, 18], [236, 262, 3, 5.6], [70, 200, -40, -3], [200, 216, -14, -3], [216, 238, -16, -3], [238, 266, -9, -3]],
  drop: [[112, 137, 3, 24]],
  houses: [
    [4.4, 9, 106.4, 112.4, 1, '#e4decf', ['l', '#8a8a84'], ['p', '#b0605a'], 'n', -1, 0], [4.4, 11, 112.8, 122.6, 2, '#a9c6e2', ['t', '#a8543e'], ['f', '#b9bec2'], 'w', -1, ['p', '#3f7a5c', 1.6]],
    [16, 9, 127, 136, 2, '#e2e2de', 'f', 'd', 'b', -1, 0, 1], [10.5, 4, 90, 96, 1, '#4f74a8', ['c', '#4f74a8'], 's', 'n', -1, 0],
    [3.8, 3, 163.8, 168.4, 1, '#c9c4b8', ['t', '#8a5a48'], ['c', '#3f4f68'], 'n', -1, 0],
    [8.7, 8.7, 223.2, 228.4, 1, '#dfe2e6', ['m', '#7f8488'], 'd', 'n', -1, 0],
    // right: old plastered building at the pole, raised terrace under a sheet roof
    [-4.8, 9, 216.4, 222.6, 1, '#918c7c', 'f', 'n', 'n', -1, 0, { flank: 'n', h: [3.6, 3] }],
  ],
  known: [[104.2, 1, 2, '#c9b08a', ['t', '#a8503c'], 'd', ['b', '#b0403c'], -1, 0]],
  pave: [[73, 86, 3, 11]],
  boxes: [
    // right: brick wall, wire fence of the garden, cream walls with a grey gate at the bend, terrace, mossy brick wall
    ...along(70, 139, (a, b) => wall(a, b, -3.2, 1.9, '#b06a50', '#8f5a44')), ...along(139.6, 186, (a, b) => fence('net', a, b, -3.4, { h: 1.6 })), ...along(190, 202.4, (a, b) => wall(a, b, -4.2, 2, '#d8c496')), ...gate(203, 206.6, -4.4, { post: '#cdb884', h: 2.5, w: 0.3, leaf: '#a9aeb2' }), ...along(207.2, 216, (a, b) => wall(a, b, -4.2, 2, '#b5b0a2')),
    ...wall(223, 234, -3.6, 1.8, '#b8a088'), ...canopy(224, 233, -4, -8, '#a8584a', 3.6), ...rails(224, 233, -4, { post: '#4f7fb0', plinth: '#b8a088', bar: '#4f6a9a', h: 2.6, ph: 1.8, step: 9 }), ...along(240, 267, (a, b) => wall(a, b, -3.2, 1.9, '#a89272', '#8a7a62')),
    // left: hedge, garden walls, white wall with slats, open gate, wall with a green railing, light blue gate
    [99, 3.3, 12.6, 0.5, 0, 1.5, '#4f7a38', 1], ...wall(123.4, 137, 3.4, 1.2, '#a5583f', '#8a4a36'), ...wall(137.4, 146.4, 3.4, 1.9, '#a86a54', '#8a4a36'), ...along(146.8, 160, (a, b) => rails(a, b, 3.5, { post: '#e4e2da', plinth: '#d9d6cc', bar: '#c4bfae', ph: 0.9, h: 2.2, step: 4.4 })), ...gate(160.2, 163.2, 3.6, { post: '#e4e2da', h: 2.6, leaf: '#dfe2e4' }),
    ...along(172, 188, (a, b) => wall(a, b, 3.6, 1.6, '#a39e92')), ...along(208, 222.6, (a, b) => [...wall(a, b, 3.4, 1.6, '#d2cfc6'), ...fence('rail', a, b, 3.4, { h: 2.7, col: '#5f8a72' })]), ...along(236, 248, (a, b) => wall(a, b, 3.6, 1.7, '#8f8a80', '#7a756c')), ...gate(248.4, 251, 3.8, { post: '#9ec4dc', h: 2.7, w: 0.35, leaf: '#6a4636' }), ...rails(251.4, 258.6, 3.8, { post: '#9ec4dc', plinth: '#9ec4dc', bar: '#6a4636', h: 1.9, step: 7.2 }), ...wall(279, 281.4, 3, 1.5, '#a86a54', '#a9a498'), ...wall(286, 290.6, 3, 1.5, '#a86a54', '#a9a498'),
  ],
  cut: [108.5, 284],
  plants: [...line(88, 111, 5, 5.4, ['nhan', 'mit', 'nhan', 'xoai'], 1.1), [76, 5, 'buitron', 1], [84, 4.6, 'buihoa', 0.9], [117, -4.6, 'xacu', 1.2], [126, 6, 'chuoi', 1], [131, 6.6, 'nhan', 0.9], [141, 5.4, 'nhan', 1.2], [152, 5.6, 'xoai', 1.3], [158, 6, 'nhan', 1], ...line(144, 186, 6, -5, ['bui', 'nhan', 'buihoa', 'cau', 'bui'], 0.9), [171, 5, 'nhan', 1.1], [178, 5.2, 'mit', 1.2], [184, 5.6, 'nhan', 1.2],
    [192, 5, 'dudu', 1], [196, 5.4, 'buido', 1], [200, 6, 'buihoa', 1], [203, 7, 'buido', 1], [201, -6.6, 'nhan', 1.2], [208, -6.6, 'nhan', 1.3], [214, -6, 'nhan', 1.1], [213, 5.4, 'xoai', 1.2], [219, 5.2, 'nhan', 1.2], [237, -5, 'xacu', 1.1], [244, 5.4, 'mit', 1.2], [254, 5.6, 'nhan', 1.2], [260, 5.2, 'nhan', 1.1], [248, -5, 'xacu', 1.1], [258, -5, 'nhan', 1], [284, 5, 'nhan', 1.2], [288, 5, 'xacu', 1.1]],
});
