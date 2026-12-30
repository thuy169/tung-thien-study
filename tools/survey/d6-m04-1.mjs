// Unnamed road m04, metres 3-330 of the whole road (LINES.m04 in d6-m-0-tim.mjs), both sides, noted by eye in Street View (Google car, May 2023), a place every 25-40 m, forward views; no picture is copied.
// Places from the mapped outlines and sight lines, good to about 4 m along the road; at the two sharp bends (37, 135) the corners are left free. A last 1 in a house = its look is a guess.
// Left: orchard behind white pillars and brown palings, lilac gate with a tiled roof 24, lamp shop with a violet gate 72, house 79, cream gate 112, long cream house with a verandah and green rails 139-166, old brick house 179, block wall, blue wall 243-262, block walls and gardens from 270.
// Right: white and blue house behind a wall 15, old plaster wall under trees, house with a shutter 76, houses 89-113, brick wall with trees, white wall under a tiled shed 140-160, gate with tiles 184, yellow house with balconies 213, brick walls under trees from 236.
// EMPTY on purpose: left 40-60, 192-216 (orchards), 292-330; right 114-133, 244-330.
import { fence } from '../survey-kit.mjs';
import { stretch, along, line, gate, rails, wall } from './d6-m-0-tim.mjs';
const pal = (x, y) => rails(x, y, 4, { post: '#e4e2da', plinth: '#c8c4b8', bar: '#7a5a48', ph: 0.6, h: 1.5 });
export default stretch('m04', { a: 3, b: 330, deep: 10,
  drop: [[205, 235, -16, -4]],      // one long mapped outline; two houses are seen there
  known: [
    // mapped outlines behind the front, look guessed
    [11.35, 21.3, 2, '#d8d0bc', 'f', 'd', 'w', -1, 0, 1], [31.93, 15.3, 2, '#cfc8b8', 'f', 'd', 'w', -1, 0, 1], [66.59, 21.2, 3, '#d4ccb4', 'f', 'd', 'w', -1, 0, 1], [117.17, 23.6, 2, '#d8d0bc', 'f', 'd', 'w', -1, 0, 1], [154.87, -26.5, 1, '#dcd6c8', 'm', 'h', 'n', -1, 0, 1], [143.01, 14.0, 2, '#d4ccb4', 'f', 'd', 'w', -1, 0, 1], [165.65, -26.6, 3, '#d8d0bc', 'f', 'd', 'w', -1, 0, 1], [184.53, -15.3, 2, '#d4ccb4', 'f', 'd', 'w', -1, 0, 1], [230.84, 24.7, 3, '#d8d0bc', 'f', 'd', 'w', -1, 0, 1], [267.49, -11.4, 1, '#dcd6c8', 'm', 'h', 'n', -1, 0, 1],
    [82.34, 18.6, 2, '#e4e0d4', 'f', ['a', '#c8ccce'], ['b', '#6a6a66'], -1, 0], [152.26, 5.6, 1, '#ecd898', ['m', '#a0503e'], 'h', 'n', -1, 0], [244.71, 11.8, 2, '#dfe3e6', 'f', 'd', ['b', '#6a7a88'], -1, 0], [165.84, -14.5, 3, '#c0c4c4', 'f', 'd', ['b', '#6a7a80'], -1, 0], [178.84, -8.8, 1, '#8f8a88', ['m', '#3f7a5a'], 'h', 'n', -1, 0], [198.47, -19.0, 2, '#cfc4b0', ['m', '#a8503e'], 'd', 'w', -1, 0, 1], 
  ],
  houses: [
    [17, 23.6, 9, 9, 2, '#d8d4c8', 'f', 'd', 'w', -1, 0, 1], [72, 78.6, 4.4, 9, 3, '#8a8f94', 'f', ['f', '#4a3a78'], ['x', '#a8acb0'], [77, 1.8, '#f0f0f0', '#2f9a50'], 0], [179, 189, 4.8, 12, 1, '#b0785c', ['t', '#7a5a4c'], 'n', 'n', -1, 0, { old: 'gach' }], [260, 267.6, 6, 9, 1, '#cfc8b4', 't', 'h', 'n', -1, 0, 1], [284, 289, 5, 11, 1, '#b8a48c', 'm', 'h', 'n', -1, 0, 1],
    // right
    [16, 33, -8.6, 11, 2, '#e0e8f0', 'f', 'd', ['b', '#4a7ab0'], -1, 0], [60.4, 65, -6.4, 14, 1, '#cfcabc', 't', 'h', 'n', -1, 0, 1], [70, 75.6, -6.4, 14, 1, '#cfc8b8', 'm', 'h', 'n', -1, 0, 1], [76.4, 84, -4.4, 20, 1, '#b0b0aa', 'f', ['x', '#8a8684'], 'n', -1, 0], [85, 94, -7, 18, 2, '#b8bab8', 'f', 'd', ['b', '#7a7a74'], -1, 0, { top: 'posts' }], [103, 112.6, -5, 14, 3, '#d8d6cc', 'f', 'd', 'w', -1, 0, 1],
    [205, 212.6, -4.6, 10, 1, '#ecdca0', ['m', '#a0443a'], ['w', '#5a4a40'], 'n', -1, 0], [213, 221, -5, 10, 3, '#ecd888', ['m', '#8a3a34'], 'd', ['b', '#a83c34'], -1, 0, { flank: ['n', '#a8acae'] }], [221.6, 229, -5.4, 9, 1, '#cfc8b4', 'm', 'h', 'n', -1, 0, 1],
    [153, 161.6, -5.2, 5, 1, '#8a8478', ['m', '#6a6a66'], 's', 'n', -1, 0], [236.4, 243.6, -5, 10, 1, '#a89c8a', 'm', 'h', 'n', -1, 0, 1],
  ],
  boxes: [
    ...along(4, 23, pal), ...gate(23.6, 29.6, 4.2, { post: '#a8a4c0', leaf: '#8a86a0' }), [26.6, 4.4, 3.6, 0.9, 2.4, 2.7, '#7a4a40', 0], ...along(42.4, 66, pal), ...gate(88, 93, 4, { post: '#d8d4c8', leaf: '#8a5a48' }), ...along(93.6, 110.6, (x, y) => wall(x, y, 4, 1.5, '#a89c8c')), ...gate(111.4, 117.4, 4, { post: '#e4cc90', leaf: '#4a3c34', h: 2.6 }), [119, 4, 0.12, 0.12, 0, 8, '#a8a8a2', 1], [119, 3.9, 0.7, 0.3, 7.4, 7.9, '#c8c8c4', 0],
    ...along(139.4, 165.6, (x, y) => fence('rail', x, y, 3.7, { h: 1.1, col: '#4f8a68' })), ...[140, 145, 150, 155, 160, 165].map(s => [s, 3.6, 0.16, 0.16, 0, 3, '#ecd898', 1]), [152.5, 4.2, 13.5, 0.9, 2.95, 3.1, '#c8b88a', 0], ...along(168, 178.4, (x, y) => fence('brick', x, y, 3.9, { h: 1.7 })), ...along(191, 215.6, (x, y) => fence('blocks', x, y, 4, { h: 1.6 })), ...wall(216.2, 219.4, 4, 1.8, '#ecdc98'), ...gate(219.8, 224, 4, { post: '#ecdc98', leaf: '#c8c4b4' }),
    [242.4, 4, 0.5, 0.3, 0, 2.2, '#8a6a58', 1], ...along(243, 262, (x, y) => rails(x, y, 4, { post: '#dfe6ec', plinth: '#3f86c0', bar: '#8a9aa8', ph: 0.7, h: 1.5 }), [[250.6, 254.6]]), ...along(270, 283, (x, y) => fence('blocks', x, y, 4, { h: 1.5 })), ...along(290, 326, (x, y) => fence('blocks', x, y, 4, { h: 1.5 })),
    // right
    ...along(4, 20, (x, y) => wall(x, y, -4, 1.7, '#dfe6ec')), ...along(20.4, 33, (x, y) => wall(x, y, -4, 1.9, '#a89c80', '#a0604c')), ...wall(86, 90, -4.2, 1.8, '#dcdcd6'), ...gate(90.4, 94.6, -4.2, { post: '#dcdcd6', leaf: '#4a4a48' }), ...along(95, 101, (x, y) => wall(x, y, -4.2, 1.8, '#dcdcd6')), ...along(113.4, 131.4, (x, y) => fence('brick', x, y, -4, { h: 1.7 })),
    ...along(141, 152.6, (x, y) => wall(x, y, -4, 2, '#e8e6de', '#8a5a4c')), ...wall(153, 161, -4, 1.6, '#e8e6de'), ...along(162, 174, (x, y) => wall(x, y, -4, 1.5, '#8a867c')), ...wall(176, 183, -4.2, 1.6, '#7a7674'), ...gate(184, 188.4, -4.2, { post: '#ecdca0', leaf: '#dcdcd6' }), [186.2, -4.4, 2.7, 0.8, 2.4, 2.75, '#b0603e', 0], ...along(189, 203, (x, y) => wall(x, y, -4.2, 1.5, '#b8b0a0')),
    ...along(244.4, 268, (x, y) => fence('brick', x, y, -4, { h: 1.4 })), ...along(268.4, 326, (x, y) => fence('blocks', x, y, -4, { h: 1.6 })),
  ],
  skip: [[268, -5.8]],
  trees: [...line(6, 22, 5, 6, ['nhan', 'xoai']), [31, 6, 'xacu'], ...line(44, 68, 5, 6, ['nhan', 'xoai', 'buoi'].map(k => k === 'buoi' ? 'mit' : k)), [90, 5.4, 'bui'], [97, 6, 'nhan'], [103, 6, 'cau'], [190.6, 6.6, 'nhan'], ...line(195, 214, 5, 6, ['mit', 'xoai']), [246, 5, 'bui'], [257, 5.4, 'bui'], [264, 4.6, 'xoai'], [273, 6, 'nhan'], [280, 6, 'xoai'], ...line(294, 326, 5, 6, ['chuoi', 'nhan', 'chuoi']),
    [10, -6, 'xoai'], [24, -6, 'xacu'], [29, -6, 'nhan'], [88, -5.4, 'buicat'], [99, -6, 'nhan'], ...line(115, 131, 4.6, -5.8, ['nhan', 'xoai']), [147, -6, 'xoai'], [165, -5.6, 'giay'], [170, -5.6, 'bui'], [174, -5.6, 'hoagiay'], [191, -5.6, 'nhan'], [194, -5.8, 'bui'], ...line(247, 268, 5, -5.8, ['nhan', 'xoai', 'sau']), ...line(273, 326, 6, -6, ['chuoi', 'nhan', 'bui', 'chuoi'])],
});
