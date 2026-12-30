// Unnamed road m04, metres 330-745 of the whole road, both sides, noted by eye in Street View (Google car, May 2023), a place every 25 m in the row, 60 m in the open; no picture is copied.
// Places from the mapped outlines and sight lines, good to about 4 m along the road. A last 1 in a house = its look is a guess.
// Left: earth yard and old figs 330-350, bamboo 385-410, open grass, rubble and trees to 530, dense trees, gardens behind wire, shrubs and fields: no house at the road except a small shed 625.
// Right: ditch and figs, long brick wall on a block base 366-505, cream villa behind a wall with rails 517, bare grey house 558, yellow house with a green sheet front 568, garage 576, white houses 583-599, pale blue wall 606, iron gate 642, brick and mossy walls, gardens to the end.
// EMPTY on purpose: left all but the shed; right 330-515 and 656-745.
import { fence } from '../survey-kit.mjs';
import { stretch, along, line, gate, rails, wall } from './d6-m-0-tim.mjs';
export default stretch('m04', { a: 330, b: 745, deep: 10,
  known: [
    // mapped outlines behind the front, look guessed
    [623.40, -20.0, 3, '#d8d0bc', 'f', 'd', 'w', -1, 0, 1], [678.20, -8.6, 1, '#cfc8b8', 'm', 'h', 'n', -1, 0, 1], [678.73, -20.0, 1, '#dcd6c8', 't', 'h', 'n', -1, 0, 1],
  ],
  houses: [
    [625, 629.4, 5, 4, 1, '#8a6a58', ['m', '#8a3a34'], 's', 'n', -1, 0],
    // right
    [481, 489, -9, 8, 1, '#b8a48c', 'm', 'h', 'n', -1, 0, 1], [517, 532.6, -8, 16, 2, '#ece4d0', ['h', '#7a7672'], 'd', ['b', '#7a3a30'], -1, 0, { rail: 'glass' }], [557, 564.6, -5, 11, 3, '#b8b6ae', 'f', 'd', ['w', '#7a4a3c'], -1, 0], [567.6, 574, -5, 11, 2, '#ecdc9c', 'f', 'd', ['b', '#4a4a48'], -1, 0], [576, 583, -4.6, 18, 1, '#dfe3e6', 'f', ['x', '#8a8f92'], 'n', -1, 0], [583.4, 588, -8, 7, 3, '#eceeee', 'f', 'd', 'w', -1, 0, 1], [593, 599, -8, 16, 2, '#eceeee', 'f', 'd', ['w', '#4a7ab0'], -1, 0, { flank: 'n' }], [600, 605.6, -9, 12, 1, '#cfd4d8', 'm', 'h', 'n', -1, 0, 1], [606, 614, -8, 14, 1, '#a8c8d8', ['m', '#8a4a40'], 'h', 'n', -1, 0], [619, 626, -7, 9, 1, '#c8c0b0', ['m', '#8a5a48'], 'h', 'n', -1, 0], [646, 655, -9, 13, 1, '#b8a48c', ['b', '#8a8680'], 'h', 'n', -1, 0, 1],
  ],
  boxes: [
    ...along(364.6, 440, (x, y) => [...wall(x, y, -3.9, 0.8, '#9c9a94'), ...fence('brick', x, y, -3.9, { h: 1.9 })], [[392.6, 397.4]]), ...along(440, 505, (x, y) => fence('brick', x, y, -3.9, { h: 1.7 })),
    ...along(507, 526, (x, y) => rails(x, y, -4, { post: '#ece0c0', plinth: '#ece0c0', bar: '#3a3a3c', ph: 0.9, h: 1.7 })), ...gate(527, 532, -4, { post: '#ece0c0', leaf: '#3a3a3c' }), ...along(533, 543.6, (x, y) => rails(x, y, -4, { post: '#ece0c0', plinth: '#ece0c0', bar: '#3a3a3c', ph: 0.9, h: 1.7 })), [538, -5.4, 5, 1.6, 2.6, 2.72, '#d8c860', 0], ...[533.6, 542.6].map(s => [s, -4.6, 0.06, 0.06, 0, 2.6, '#8a8a86', 0]),
    ...wall(557, 565, -3.9, 1.9, '#a8a69c'), ...gate(567.8, 573.8, -3.8, { post: '#a8c0d0', leaf: '#6a4a3c' }), ...fence('site', 567.8, 573.8, -4.4, { h: 3.2, col: '#3f7a5a' }), ...along(584, 591, (x, y) => rails(x, y, -4, { post: '#eceeee', plinth: '#dfe3e4', bar: '#8a9094', ph: 0.6 })), ...gate(591.6, 595, -4, { post: '#eceeee', leaf: '#8a9aa4' }), ...along(595.6, 604, (x, y) => wall(x, y, -4, 1.5, '#eceeee')),
    ...wall(606, 611.6, -4, 2.2, '#9cc4d8'), [608.8, -3.86, 1.8, 0.03, 1.2, 2, '#5a6468', 0], ...gate(612.4, 616.4, -4, { post: '#9cc4d8', leaf: '#8a8f92', open: true }), ...gate(617, 620.4, -4, { post: '#9cc4d8', leaf: '#b88a78' }), [623, -3.6, 1.4, 0.22, 0.38, 0.46, '#8a6a58', 0], [627, -3.6, 1.4, 0.22, 0.38, 0.46, '#8a6a58', 0], ...[621.9, 624.1, 625.9, 628.1].map(s => [s, -3.6, 0.06, 0.18, 0, 0.38, '#9a9a94', 0]), ...along(621, 640, (x, y) => wall(x, y, -4.2, 1.5, '#a8a69c')),
    ...gate(641.6, 647.6, -4, { post: '#a8a29a', leaf: '#4a3630', h: 2.4 }), ...along(648.4, 660, (x, y) => fence('brick', x, y, -4, { h: 1.5 })), ...along(660.4, 692, (x, y) => wall(x, y, -4, 1.4, '#7a766a')),
    ...along(500, 514, (x, y) => fence('net', x, y, 4.4, { h: 1.3 })), ...along(552, 576, (x, y) => fence('net', x, y, 4, { h: 1.2 })), ...along(604, 624, (x, y) => fence('net', x, y, 4, { h: 1.5 })),
    [478, 7, 3, 1.6, 0, 0.7, '#a8644c', 0], [522, 9, 3.4, 2, 0, 1, '#a88a68', 0],
    // tree stumps lying at the left verge
    [713, 4.4, 1.6, 0.6, 0, 0.8, '#8a7258', 0], [717, 4.8, 1.2, 0.8, 0, 1, '#7a6450', 0],
  ],
  skip: [[398, -5.8], [676, -5.8], [680, -6.7]],
  trees: [[333, 4.4, 'da'], [339, 4.6, 'sau'], [345, 4.4, 'sau'], [350, 5, 'da'], [335, -5, 'da'], [342, -4.4, 'da'], [349, -5, 'nhan'], ...line(384, 410, 3.6, 5, 'tre'), ...line(416, 456, 10, 6, ['bui', 'keo', 'bui']), [464, 4.8, 'xacu'], [470, 6, 'nhan'], ...line(484, 498, 5, 5.6, ['nhan', 'bui']), [505, 5.6, 'keo'], [510, 5.4, 'keo'], ...line(528, 550, 4, 5, ['nhan', 'keo', 'sau', 'bui']), ...line(556, 576, 6, 6, ['bui', 'cau', 'nhan']), ...line(580, 602, 4, 4.8, ['nhan', 'bui', 'xoai']), [607, 5.4, 'xoai'], [614, 5.6, 'nhan'], [621, 5.6, 'giay'], ...line(634, 656, 5, 5.4, ['bui', 'nhan', 'bui']), ...line(664, 698, 8, 6.4, ['bui', 'chuoi', 'bui']), ...line(702, 742, 5, 5.4, ['xacu', 'keo', 'nhan']),
    [354, -5.4, 'bui'], ...line(368, 390, 7, -3.3, 'keo'), ...line(400, 436, 8, -5.8, ['xoai', 'nhan']), ...line(446, 500, 8, -5.8, ['nhan', 'xoai', 'bui']), [514, -5.4, 'cau'], [535, -5.6, 'giay'], [597, -5.6, 'xacu'], [604.6, -5.8, 'nhan'], [623, -5.4, 'nhan'], [629, -5.8, 'xoai'], [636, -5.8, 'nhan'], ...line(651, 690, 6, -5.8, ['xoai', 'nhan', 'bui', 'cau']), ...line(696, 742, 5, -5, ['xacu', 'nhan', 'mit', 'keo'])],
});
