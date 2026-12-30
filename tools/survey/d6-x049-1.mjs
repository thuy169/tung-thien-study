// Lane without a name off Phố Cầu Trì (dot-6/tim-x049.json, 180 m), metres 18-179, both sides, noted by eye in Street View (Google car, Aug 2023, a stop every 25-35 m); no picture is copied. s = metres along the line (it runs south-west), e = to the side, + = left, - = right.
// Right: bamboo and trees over a grass verge from 40 to 150. Left: corner house, thicket, then garden walls with a tiled gate at 107-113; the houses behind the walls stay as the footprints give them (only roofs seen).
// EMPTY on purpose: left 30-76 and 116-158 (front row), right 30-150. The first 18 m belong to Phố Cầu Trì.
import { lane, wall, gate, along, line } from './d6-x00-yb-tim.mjs';
import { fence } from '../survey-kit.mjs';
export default lane('x049', {
  zone: [[17, 88, 3, 11], [88, 158, 3, 9.6], [158, 179, 3, 16], [18, 152, -24, -3], [152, 179, -14, -3]],
  houses: [
    [5, 11, 18, 29, 2, '#d6d2c6', 'f', 'o', ['b', '#4f7fa8'], -1, ['p', '#e0bc4a', 2], { room: 'eatery', flank: ['n', '#c9c5b8'] }],
    [5.4, 5, 76.6, 80.6, 1, '#c9c4b6', 'f', ['c', '#a9aeb2'], 'n', -1, 0],
    [12.4, 9, 88.4, 97, 2, '#b9cfe0', 'f', 'd', ['w', '#eef0f2'], -1, 0, { top: 'posts' }],
    [4, 11, 159.4, 169, 1, '#a59f92', ['m', '#8a8a86'], 'h', 'n', -1, 0, { flank: ['n', '#9f998c'] }],
    [4.2, 10, 171.6, 178.6, 2, '#aaa598', 'f', 'd', 'w', -1, 0, { flank: ['n', '#a39e92'] }],
    // right: old house with a tiled roof behind the red gate, plastered shed at the bend
    [-6, 8, 155, 164.6, 1, '#b08a6a', ['t', '#8a4f3a'], 'h', 'n', -1, 0], [-4.4, 8, 166, 173.6, 1, '#a59c8c', ['t', '#8a4f3a'], 'n', 'n', -1, 0, { flank: 'n' }],
  ],
  boxes: [
    ...along(66.6, 76.2, (a, b) => wall(a, b, 4.8, 1.9, '#98938a', '#7f7a70')), ...wall(81, 88, 4.6, 1.8, '#a5583f', '#8a4a36'), ...along(88.4, 106.6, (a, b) => wall(a, b, 4, 2.2, '#cfb98e')), ...along(113.8, 131, (a, b) => wall(a, b, 4, 2.3, '#cfb98e')), ...wall(131.4, 141, 4, 2, '#7f7a70', '#6a655c'),
    // gate with a hipped tiled roof
    ...gate(107.6, 112.8, 4.2, { post: '#a87a60', h: 2.9, w: 0.4, leaf: '#3a3234' }), [110.2, 4.6, 3.8, 1.8, 2.95, 3.15, '#a85038', 0], [110.2, 4.6, 2.9, 1, 3.15, 3.7, '#a85038', 0],
    // fence of concrete slats under climbing plants, gate pillar
    ...along(141.4, 156, (a, b) => fence('rail', a, b, 3.8, { h: 1.9, col: '#c9c4b4' })), ...along(142, 156, (a, b) => fence('vine', a, b, 3.75, { h: 1.8, col: '#6a9a4a' })), ...gate(169.2, 171.4, 3.8, { post: '#c4bfb2', leaf: '#4a4a4c' }),
    // right: big advertising cloth without words, red iron gate, low brick wall at the end
    [35, -5.4, 3.4, 0.04, 0.5, 3, '#e6c832', 0], [35, -5.36, 2.6, 0.02, 1.4, 2.3, '#c0302c', 0], ...gate(150.6, 154.4, -4.6, { post: '#a89a88', h: 2.4, leaf: '#8a2f2c' }), ...wall(173.8, 176.8, -3.6, 0.8, '#a5583f', '#8a4a36'),
  ],
  cut: [60.8, 79.6, 157.6],
  plants: [...line(32, 74, 6, 5.2, ['tre', 'xacu', 'tre', 'nhan'], 1), ...line(40, 148, 6.5, -5.4, ['xacu', 'tre', 'bui', 'tre', 'xoan'], 1), ...line(43, 146, 9, -10, ['tre', 'tre', 'keo'], 1.15), ...line(62, 88, 8, 7, ['mit', 'nhan'], 1.1), [102, 6.6, 'nhan', 0.9], [146, 6, 'mit', 1.3], [152, 6.2, 'nhan', 1], [157.6, 4.6, 'buitron', 1], [158, -5, 'xacu', 0.8]].map(p => p[2] === 'xoan' ? [p[0], p[1], 'keo', p[3]] : p),
});
