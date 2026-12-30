// Phố Vân Gia, eastern part (dot-6/tim-x019.json, 427 m), metres 1-415, both sides, noted by eye in Street View (Google car, May 2026, a stop every 30-40 m; metres 0-60 only backwards from 62 and in visitors' pictures of Aug 2024); no picture is copied. s = metres along the line (it runs south-east), e = to the side, + = left, - = right.
// Built-up at the start; then a big building site on the right (curved white block behind hoardings), public compounds behind fences on both sides, houses at 242-345, thicket to the end.
// EMPTY on purpose: left 63-92 (front), 112-132, 182-282 (hedges, fences), 322-342, 355-415; right 22-76 (hoarding round open ground), 142-198 (trees in a fenced ground), 218-240, 337-415. A last 1 = seen only from far or in part, the look is a guess.
import { lane, wall, gate, rails, along, line } from './d6-x00-yb-tim.mjs';
import { fence, parasol } from '../survey-kit.mjs';
export default lane('x019', {
  name: 'Phố Vân Gia', reach: 34,
  zone: [[1, 48, 4, 26], [48, 66, 4, 34], [66, 114, 4, 40], [114, 160, 4, 36], [160, 184, 4, 28], [184, 240, 4, 14], [240, 282, 4, 9], [282, 322, 4, 22], [322, 356, 4, 14], [356, 415, 4, 7], [1, 76, -38, -4], [76, 142, -34, -4], [142, 184, -16, -4], [184, 226, -34, -4], [226, 240, -16, -4], [240, 337, -24, -4], [337, 415, -14, -4]],
  drop: [[1, 48, 3, 28], [0.5, 36, -38, -4]],
  houses: [
    // left
    [5.6, 7, 3, 9.8, 1, '#8f8678', ['t', '#5f5048'], 'n', 'n', -1, 0], [5.4, 12, 10.2, 16.6, 1, '#e4e0d8', ['m', '#8a5a50'], ['o', '#b8322c'], 'n', [4, 1, '#c0302c', '#f0f0ec'], 0], [5.4, 14, 17, 22.2, 3, '#b9b4aa', 'f', 'e', ['k', '#a59f94'], -1, 0], [5.4, 14, 22.5, 26.3, 2, '#d8c9a8', ['t', '#8a4a3c'], 'o', 'b', -1, ['p', '#a83c38', 2], 1], [5.4, 14, 26.6, 33.4, 3, '#e6dfcf', ['t', '#8a4a3c'], ['a', '#6a6460'], 'b', -1, 0, 1],
    [5.6, 13, 37.6, 43.4, 3, '#b8b6b8', 'f', ['a', '#4a4648'], ['b', '#6a4048'], -1, ['p', '#5a4a48', 2], { rail: 'glass' }], [11, 22, 51.3, 61.8, 3, '#e4cf86', 'f', 'd', ['w', '#8a8f92'], -1, 0, { flank: ['w', '#e4cf86'] }],
    [14, 14, 69, 86, 2, '#eee9dd', ['h', '#a8443a'], 'd', ['w', '#7f8a94'], -1, 0], [12.4, 20, 93.6, 107, 1, '#e2cb8c', ['m', '#7a5a4c'], 'd', 'n', -1, 0, { h: [4.8, 3] }],
    [9.6, 7, 120, 129.6, 1, '#e4d3a0', 'f', 'h', 'n', -1, 0], [13, 17, 143.6, 154, 2, '#eeeeea', 'f', 'n', 'n', -1, 0, { flank: ['n', '#e9e9e4'] }],
    [8, 5, 165, 172, 1, '#dcc48a', ['h', '#5f8a78'], 'h', 'n', -1, 0], [13, 11, 184, 203, 1, '#4f8a70', ['m', '#3f7a62'], 'e', 'n', -1, 0],
    [9.6, 8, 284.2, 290.8, 1, '#c9c2b4', ['m', '#a8443a'], ['c', '#c9ccce'], 'n', -1, 0], [12, 16, 291.4, 298.4, 2, '#c5c8cc', 'f', 'd', 'b', -1, 0], [13, 16, 303.2, 310.8, 3, '#ecece8', ['t', '#a8443a'], ['g', '#6a7078'], ['b', '#4a5058'], -1, 0, { ad: [[7.4, 1.2, '#e0b83a', 1.5, 5.5]] }], [12.8, 14, 311.2, 320, 3, '#c9ccd2', ['t', '#a83c34'], 'd', 'b', -1, 0], [6, 14, 343.4, 348.2, 1, '#a59f92', ['m', '#8a8f8c'], 'n', 'n', -1, 0], [9.4, 5, 348.6, 352, 1, '#9f998c', ['m', '#8a8a86'], 'd', 'n', -1, 0],
    // right
    [-11.7, 14, 1, 11.8, 1, '#d8d4c8', ['m', '#8a8f92'], ['o', '#6a5a4c'], 'n', [12, 1.4, '#b8322c', '#f4f0e8'], 0, { h: [4.4, 3] }], [-11.7, 22, 12.4, 20.8, 4, '#ecdcae', 'f', ['w', '#8a3a30'], ['c', '#e6d8b0'], -1, 0, { flank: ['n', '#b9b7b2'] }],
    [-15, 16, 77, 96, 4, '#eceeee', 'f', 'e', ['w', '#5f6a74'], -1, 0, { flank: ['w', '#e6e8e8'] }], [-16, 16, 96.2, 116, 4, '#eceeee', 'f', 'e', ['b', '#dfe2e4'], -1, 0, { flank: ['w', '#e6e8e8'] }],
    [-10.6, 8, 127, 141.4, 1, '#d9c49a', 'f', ['a', '#8a6a50'], 'n', -1, 0, { h: [3.9, 3] }], [-20, 11, 200, 216, 2, '#ead9a0', ['h', '#a8443a'], 'd', ['b', '#e4d8b4'], -1, 0, { rail: 'posts' }],
    [-19, 14, 230.4, 239.6, 2, '#e4dccb', ['t', '#7a5a4c'], 'd', ['w', '#4f5a62'], -1, 0], [-8, 13, 242.2, 247.8, 2, '#e9e8e4', ['t', '#a8504a'], 'd', ['b', '#dcdcd8'], -1, 0, { flank: ['n', '#b5b2ab'] }], [-6.6, 9, 254.6, 261, 3, '#d8c0a8', 'f', ['a', '#6a7f8a'], ['b', '#8a5a4c'], -1, 0, { rail: 'bars', hut: 1 }],
    [-11, 13, 276, 282.4, 3, '#e6dcd0', 'f', ['c', '#dcdcda'], ['b', '#c9a8a8'], -1, 0, { flank: ['n', '#d6cbb6'], rail: 'bars' }], [-10.9, 11, 285.6, 291.2, 3, '#d9b9a8', ['m', '#a83c34'], ['x', '#cfc6b0'], ['b', '#e4e0d8'], -1, 0, { rail: 'posts' }], [-10.9, 14, 293.8, 302.6, 2, '#c5b4bc', ['t', '#a8443a'], ['a', '#7a2f30'], 'w', -1, ['p', '#5f7f70', 2]],
    [-10, 10, 303.4, 320, 1, '#c9a888', ['l', '#9a5040'], ['c', '#a84a38'], 'n', -1, 0, { h: [4, 3] }], [-10, 10, 320.4, 336, 1, '#c2a48a', ['l', '#8a5a4c'], ['e', '#5a4a44'], 'n', -1, 0, { h: [3.8, 3] }],
  ],
  boxes: [
    ...parasol(13, 4.6, '#b8322c'), ...parasol(20, 4.6, '#b8322c'),
    // left: yellow fence of the three-storey block, hoardings, blue portal, walls, white fence, garden walls with gates
    ...rails(48.2, 62, 6.4, { post: '#d8b860', plinth: '#d8b860', bar: '#c9b070', step: 5 }), ...along(62.4, 90, (a, b) => wall(a, b, 6.6, 2.1, '#e2d9c2')), ...along(90.4, 118, (a, b) => fence('site', a, b, 6.4, { h: 2, col: '#9a5a50' })),
    ...[132.6, 137].map(s => [s, 8, 0.35, 0.35, 0, 4.2, '#4f78b0', 1]), [134.8, 8, 2.6, 0.4, 4.2, 4.7, '#4f78b0', 0], ...wall(118.4, 132, 7.4, 1.4, '#e0cc94'), ...wall(137.6, 158, 8, 1.6, '#dcc890'),
    ...rails(158.4, 172, 6.6, { post: '#cdb884', plinth: '#cdb884', bar: '#d8d4c4', step: 4.5 }), ...gate(173, 180, 6.8, { post: '#b5633c', h: 3, w: 0.4, leaf: '#6a7078' }), [176.5, 6.8, 3, 0.1, 3, 3.7, '#b8322c', 0], ...along(181, 210, (a, b) => rails(a, b, 6.8, { post: '#e6e4dc', plinth: '#dcd8cc', bar: '#dfe2e2', step: 5 })),
    ...along(228, 282.6, (a, b) => rails(a, b, 6.4, { post: '#d2bc92', plinth: '#cdb68a', bar: '#d6d2c6', step: 6.8 }), [[264, 268.8]]), ...gate(284.6, 290.6, 6.4, { post: '#d9d6cc', h: 2.7, leaf: '#e4e6e8', lh: 2.4 }), ...wall(291, 303, 6.4, 1.8, '#d9cfa8'), ...wall(303.4, 315.4, 6.4, 1.7, '#e2d49c'), ...gate(316, 320, 6.4, { post: '#d9cc9a', h: 2.6, leaf: '#6a5648' }), ...along(320.6, 342, (a, b) => wall(a, b, 6.2, 1.8, '#d2ccbc')), ...gate(349, 351.6, 6, { post: '#a59f92', leaf: '#b8302c' }), ...wall(352, 358, 6, 2, '#8f8b82', '#7a766c'), ...along(361, 386, (a, b) => fence('net', a, b, 6.4, { h: 1.6 })),
    // right: hoardings, stacked bricks, cream fence with a gate, dark railing, block wall
    ...along(24, 72, (a, b) => fence('site', a, b, -7, { h: 2, col: '#3f7a62' })), ...along(72.4, 120, (a, b) => fence('site', a, b, -7, { h: 2, col: '#9a4238' })), [112, -6, 1.4, 0.5, 0, 1.2, '#a9a8a2', 1], [138.6, -5.8, 0.6, 0.6, 0, 0.6, '#a8443a', 1], [138.6, -5.8, 0.5, 0.5, 0.6, 2.2, '#e6e6e2', 1],
    ...along(146, 198, (a, b) => rails(a, b, -7.4, { post: '#d2b070', plinth: '#cda868', bar: '#b8a88a', h: 1.5, step: 6.5 })), ...gate(199, 206, -7.6, { post: '#e6d6a8', h: 2.9, w: 0.4, leaf: '#8f9498' }), ...along(206.6, 226, (a, b) => rails(a, b, -7.6, { post: '#e6d6a8', plinth: '#dcc890', bar: '#7f8a90', step: 6.4 })), [212, -7.45, 5, 0.03, 0.7, 1.5, '#2f4f9a', 0],
    ...along(227, 241.6, (a, b) => rails(a, b, -6.8, { post: '#4a4644', plinth: '#8a857a', bar: '#4a4644', step: 7 })), [231, -6, 0.6, 0.04, 1.4, 5.4, '#c0282a', 0], ...wall(248.4, 254.2, -7, 2.4, '#a9a69e', '#8a877e'), ...wall(261.4, 275.6, -7, 2, '#c4bda9'),
    // guard rails at the culvert
    ...[-5, 5].flatMap(e => [[398, e, 8, 0.05, 0.45, 0.76, '#b9bec0', 1]]),
  ],
  cut: [42, 257, 348, 360.8],
  plants: [...line(28, 112, 14, 5, ['bang', 'nhan', 'xacu'], 0.9), [70, 8, 'xacu', 1.1], [78, 8, 'nhan', 1.1], [86, 8, 'phuong', 1.1], [96, 8.4, 'nhan', 0.8], [104, 8.2, 'nhan', 0.8], [116, 5.4, 'phuong', 1.1], ...line(130, 182, 11, 5.4, 'xacu', 1.2), ...line(206, 240, 7, 8.4, ['nhan', 'bui', 'xoai'], 0.9), ...line(208, 340, 13, 5.2, ['nhan', 'bang', 'xoai'], 0.8), [288, 5.2, 'xoai', 0.9],
    ...line(82, 124, 13, -5.4, ['bang', 'nhan'], 0.8), [143, -6, 'da', 1.2], [149, -9, 'da', 1.2], ...line(158, 196, 9, -9.6, ['da', 'xacu'], 1.1), ...line(204, 226, 9, -5.4, 'nhan', 0.9), ...line(229, 240, 4, -8.4, ['chuoi', 'bui'], 1), ...line(246, 336, 11, -5.4, ['xoai', 'nhan', 'nhan'], 0.95), ...line(342, 414, 6, -7.6, ['tre', 'bui', 'nhan', 'keo', 'bui'], 1), ...line(388, 414, 5, 7.6, ['keo', 'bui', 'nhan'], 1), ...line(362, 386, 6, 8.6, ['chuoi', 'bui', 'nhan'], 0.9)],
});
