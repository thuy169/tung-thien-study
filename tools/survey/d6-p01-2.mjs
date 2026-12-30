// The village lane of Phú Nhi from the communal house to the dyke (dot-6/tim-p01.json), metres 346-695, both sides. Noted by eye in Street View (Google car, May 2026), one place every 25 m, dense parts also square to the front;
// no picture is copied. Places from sight lines, good to about 3 m. s here = metres of the WHOLE road minus 346.4: the function M turns the metres of the whole road into metres of this file. e = metres to the side, + = left (west).
// Left: lanes 383, 401.7, 426.7, 471 and one at 509 the map does not have (left open); trees 452-458; behind the steel arch with the red board a hedge, red stalls 546-553, yellow office 560-574, then scrub to the dyke. Right: walls, a white
// villa, yellow house, lanes 413.4 and 471, garden 424-435 and 446-468, tall white house 517-524, yellow house 530-536, green sports hall 547-572, then EMPTY: grass of the dyke 575-695. A last 1 = hidden by trees or walls, look guessed.
import { wall, fence } from '../survey-kit.mjs';
/** Two pillars and one textured leaf, one textured piece of railing: a box for every bar would be too many. */
const gate = (a, b, e, { post, h = 2.4, leaf }) => [...[a, b].map(s => [s, e, 0.28, 0.28, 0, h, post, 1]), ...fence('gate', a + 0.28, b - 0.28, e, { h: 2.1, col: leaf })], rails = (a, b, e, { plinth, h = 2 }) => fence('rail', a, b, e, { h, col: plinth });
const O = 346.4, M = (r, n = 1) => r.map((v, i) => i < n ? +(v - O).toFixed(2) : v), all = (l, n) => l.map(r => M(r, n)), YARD = (c, h = 2) => ({ fence: ['w', c, h], gate: '#8f9498' });
export default {
  name: 'Ngõ 136 Đường Phú Thịnh', len: 348.7, reach: 27,
  line: [[21.152126,105.495838],[21.15262,105.495917],[21.153125,105.496058],[21.153803,105.496345],[21.154196,105.496542],[21.154251,105.496564],[21.154326,105.496597],[21.154453,105.496632],[21.154528,105.496606],[21.154602,105.496552],[21.154716,105.496382],[21.154878,105.496078]],
  zone: all([[347, 460, 4, 20], [460, 546, 4, 20], [546, 690, 4, 30], [347, 540, -20, -4], [540, 600, -34, -4], [600, 690, -20, -4]], 2),
  drop: all([[349, 351.2, 4, 12], [355, 382.4, 4, 21], [384, 401, 4, 21], [402.4, 425.6, 4, 23], [428, 446, 4, 13], [447, 470, 4, 13], [473, 503, 4, 17], [503.8, 532, 4, 17], [354, 383, -24.5, -4], [383, 412, -20, -4], [415, 446, -12, -4], [447, 460, -22, -10], [490, 516, -16, -4], [516, 537, -24, -4]], 2),
  pave: [],      // bare concrete before the houses: tools/road-looks-d6-p.json
  rows: [
    { e: 5.2, d: 5, list: all([[352.8, 358.2, 1, '#e4e4e0', ['m', '#8a8f94'], ['x', '#dfe2e4'], 'n', -1, 0], [358.8, 364, 1, '#eceae4', ['b', '#8f8a80'], ['e', '#5a5048'], 'n', -1, 0]], 2) },
    { e: 7, d: 10, list: all([[364.4, 373, 2, '#c2c4b8', ['m', '#5f7a74'], 'd', ['b', '#7a7a70'], -1, 0, { rail: 'bars', flank: ['s', '#4f7f78'] }]], 2) },
    { e: 8.2, d: 8, list: all([[373.8, 381, 1, '#e4c878', ['m', '#a8524a'], 'h', 'n', -1, 0]], 2) },
    { e: 7.4, d: 12, list: all([[387.5, 391.7, 3, '#e6e2da', 'f', 'd', ['b', '#6a5a50'], -1, 0, { rail: 'posts', flank: ['w', '#d8d2c4'] }]], 2) },
    { e: 5.2, d: 14, list: all([[392, 400, 2, '#cfcabc', ['r', '#8a8f92'], 'n', ['b', '#7a5a44'], -1, 0, { rail: 'bars', flank: 'n' }]], 2) },
    { e: 6.6, d: 13, list: all([[405.2, 410.7, 2, '#d8d6ce', 'f', 'd', 'w', -1, ['p', '#5f9a94', 1.4], 1], [411, 419.4, 3, '#eceae6', 'f', 'd', ['b', '#5f6a70'], -1, ['p', '#8a3a38', 1.4], { rail: 'glass' }]], 2) },
    { e: 5.2, d: 13, list: all([[419.8, 423.8, 2, '#c2b8a4', ['m', '#8a8f94'], 'n', ['b', '#8a8f94'], -1, 0, { rail: 'bars', flank: 'n' }], [430.7, 435.7, 1, '#d8cdb4', 't', 'h', 'n', -1, 0, 1]], 2) },
    { e: 5.4, d: 12, list: all([[436, 445.2, 3, '#e4e4e2', 'f', ['w', '#3f5f94'], ['b', '#4a5058'], -1, '#8a3634', { rail: 'bars', flank: 'n' }]], 2) },
    { e: 10, d: 9, list: all([[446, 452, 2, '#e6e2d8', 'g', 'd', 'w', -1, 0, 1]], 2) },
    { e: 7.4, d: 10, list: all([[458.8, 466, 3, '#dca8a0', ['g', '#a85a50'], 'd', ['w', '#4f5a70'], -1, 0, { rail: 'art' }]], 2) },
    { e: 9.6, d: 12, list: all([[473.4, 478, 4, '#b98a7c', ['g', '#a8583c'], 'd', ['b', '#8a4a40'], -1, 0, { rail: 'art', flank: 'n' }]], 2) },
    { e: 11, d: 11, list: all([[479.6, 489.4, 2, '#e4e4e0', ['t', '#8a4a3c'], 'd', ['w', '#4a4c50'], -1, 0]], 2) },
    { e: 8.8, d: 7, list: all([[492.6, 499.8, 1, '#ddb85e', ['b', '#9a8a78'], 'h', 'n', -1, 0]], 2) },
    { e: 5, d: 13, list: all([[500.5, 507.4, 3, '#eceef0', 'f', ['p', '#3a3a3c'], ['b', '#3f5f94'], -1, 0, { rail: 'bars', flank: 'n' }]], 2) },
    { e: 5.2, d: 7, list: all([[511.8, 517.8, 1, '#e8ddc0', ['g', '#7f8a80'], ['x', '#dccf98'], 'n', -1, 0, { pots: 2, flank: ['n', '#d8b87a'] }], [518.2, 523.4, 1, '#d8c8a0', ['g', '#8f8a80'], ['c', '#6f5a48'], 'n', -1, 0], [523.8, 530, 1, '#e0c680', 'f', ['p', '#b9b4a4'], 'n', -1, 0]], 2) },
    { e: 12.8, d: 9, list: all([[512, 520.6, 3, '#e6e8ea', 'f', 'd', ['b', '#6f7a84'], -1, 0, { top: 'bars' }]], 2) },
    { e: 7.5, d: 5, list: all([[546.4, 553, 1, '#b8483c', ['m', '#a8584c'], 'e', 'n', -1, 0]], 2) },
    // right
    { e: -4.6, d: 6, list: all([[352.6, 360.6, 1, '#9a6a54', ['c', '#a39f94'], 'n', 'n', -1, 0]], 2) },
    { e: -11, d: 8, list: all([[352.6, 360.6, 1, '#a8755c', ['g', '#6a4a40'], 'n', 'n', -1, 0]], 2) },
    { e: -6.8, d: 13, list: all([[362.6, 371.4, 3, '#eceef0', ['r', '#8a98a4'], 'd', ['w', '#3f4a5c'], -1, 0, { flank: ['w', '#eceef0'], top: 'posts' }]], 2) },
    { e: -7, d: 9, list: all([[383, 391.2, 1, '#ddc06a', ['g', '#9a8a70'], 'h', 'n', -1, ['p', '#a39f94', 2.2]]], 2) },
    { e: -4.4, d: 9, list: all([[395.6, 401, 1, '#e0c694', ['b', '#8a7a68'], ['p', '#cfc8b4'], 'n', -1, 0], [401.4, 411.2, 2, '#e0d8c4', ['r', '#8a5a4c'], ['a', '#4a4c50'], ['b', '#6a6a64'], -1, ['p', '#3f6f5c', 1.2], { rail: 'bars', pots: 4 }]], 2) },
    { e: -5.4, d: 10, list: all([[418.8, 425.2, 2, '#a8a192', ['m', '#8a5a4c'], ['w', '#5a3428'], ['w', '#6a3a2e'], -1, 0, { flank: 'n' }]], 2) },
    { e: -6, d: 10, list: all([[435.8, 444.8, 1, '#dcc88c', ['m', '#8fa89c'], 'h', 'n', -1, 0]], 2) },
    { e: -9, d: 7, list: all([[459.4, 466.6, 1, '#b9a48c', ['t', '#9a5040'], 'h', 'n', -1, 0, 1]], 2) },
    { e: -9.4, d: 8, list: all([[476.8, 482.4, 2, '#b9886c', 't', 'd', 'w', -1, 0, 1]], 2) },
    { e: -8, d: 10, list: all([[490.8, 498, 2, '#eae8e4', ['g', '#a8483c'], 'd', ['b', '#e4e4e4'], -1, 0, { rail: ['art', '#e4e4e4'], ac: 1 }]], 2) },
    { e: -4.9, d: 7, list: all([[498.6, 507, 1, '#e4e2dc', 'f', ['f', '#4f8a94'], 'n', -1, 0, 1], [508.8, 514.2, 1, '#a9aaa4', ['m', '#c9b878'], ['f', '#8a8e90'], 'n', -1, 0]], 2) },
    { e: -7.4, d: 14, list: all([[516.6, 524.4, 4, '#e6e8ec', 'f', 'd', ['b', '#b8443c'], -1, 0, { flank: ['w', '#e6e8ec'], rail: 'bars' }]], 2) },
    { e: -6.6, d: 9, list: all([[529.8, 536.2, 2, '#d8b45e', ['h', '#a8503e'], 'd', ['w', '#7a4a34'], -1, 0]], 2) },
    // sports hall of sheet under one roof
    { e: -9.6, d: 24, list: all([[547, 572, 1, '#b9c0c4', ['m', '#2f6f5c'], 'n', 'n', -1, 0, { h: [7, 3.2] }]], 2) },
  ],
  known: [M([352.4, 15.6, 3, '#dfe6ee', ['g', '#6f86a0'], 'd', ['b', '#7a4038'], -1, 0, { rail: 'posts' }]), M([567, 15, 2, '#e0b45a', ['h', '#7f9a88'], 'd', ['b', '#3f4a5c'], -1, 0, { rail: ['posts', '#e6dcc4'] }])],
  boxes: all([
    // left: walls and gates in front of the houses
    ...wall(348.6, 352.4, 5.2, 1.7, '#b0aa9e', '#8f8a80'), ...wall(364.4, 368.6, 5.2, 1.8, '#dccba0', '#5f8f74'), ...gate(369, 372.8, 5.2, { post: '#dccba0', h: 2.5, leaf: '#8f9498', open: false }),
    ...rails(373.4, 379.4, 5.2, { step: 6, gap: 0.42, post: '#dcc890', plinth: '#d8d2c4', bar: '#d8dadc', ph: 0.9, h: 2 }), ...gate(379.8, 381.8, 5.2, { post: '#dcc890', h: 2.4, leaf: '#d8dadc', w: 0.22, open: false }),
    ...wall(385, 388, 5.2, 1.9, '#e6cf9a', '#a89878'), ...gate(388.4, 391.4, 5.2, { post: '#e6cf9a', h: 2.6, leaf: '#8f9498', open: false }),
    ...gate(446, 450.4, 5.2, { post: '#e6e4de', h: 3, leaf: '#3a3a3c', open: false }), ...wall(451, 458, 5.2, 1.2, '#a5785c', '#8a6a50'),
    ...rails(458.6, 463.4, 5.2, { step: 4.8, gap: 0.5, post: '#d8d4c8', plinth: '#d8d4c8', h: 2.3 }), ...gate(463.8, 466.8, 5.2, { post: '#d8d4c8', h: 2.2, leaf: '#d8c46a', open: false }), ...wall(467, 469.2, 5.2, 1.7, '#8f877a', '#7a746a'),
    ...wall(473.2, 474.8, 5.2, 1.8, '#d8c48a', '#a8483c'), ...gate(475, 478.6, 5.2, { post: '#d8c48a', h: 2.3, leaf: '#cfd2d4', open: false }), ...wall(479, 487.4, 5.2, 1.7, '#8f887c', '#7a746a'),
    ...gate(487.8, 491.4, 5.2, { post: '#a5684c', h: 2.3, w: 0.36, leaf: '#5f86a0', open: false }), ...wall(491.8, 500, 5.2, 1.6, '#a5684c', '#8a5a44'),
    // right: brick walls, villa garden, brick gate of the yellow house, garden walls
    ...wall(361.4, 381.6, -4.4, 1.5, '#a07058', '#8f877a'), ...wall(382.2, 385.6, -4.6, 2, '#a8705a', '#8f877a'), ...gate(386, 389.4, -4.6, { post: '#d8d4cc', h: 2.3, leaf: '#8f9498', open: false }), ...wall(389.8, 395, -4.6, 1.1, '#a8705a', '#8a5a44'),
    ...wall(425.6, 434.6, -4.8, 1.3, '#a08a74', '#8a7a68'), ...rails(435.4, 440.8, -4.6, { step: 5.4, gap: 0.6, post: '#a9a498', plinth: '#a9a498', bar: '#cfd2d4', ph: 0.8, h: 1.9 }), ...gate(441.4, 444.4, -4.6, { post: '#a9a498', h: 2.2, leaf: '#8f9498', open: false }),
    ...wall(445, 468.8, -4.6, 1.3, '#a07860', '#8a7a68'), ...wall(473.4, 489.6, -4.6, 1.1, '#a5684c', '#8a5a44'),
    ...wall(490, 492.6, -4.6, 2.1, '#e6dcc8', '#a8604c'), ...gate(493, 497.4, -4.6, { post: '#e6dcc8', h: 2.5, leaf: '#4f6f5c', open: false }),
    ...rails(517, 524.4, -4.8, { step: 3.7, gap: 0.3, post: '#d8d4c8', plinth: '#c9c4b8', bar: '#6a5a48', ph: 0.9, h: 2.4 }), ...rails(529.8, 536, -4.8, { step: 3.1, gap: 0.4, post: '#d8d8d4', plinth: '#d8d4c8', bar: '#d8d8d4', ph: 0.7, h: 2.6 }),
    // steel arch of the hamlet with a red board (the words on it are left out), railing of the ditch on both sides
    ...[4.1, -4.1].flatMap(e => [[537.6, e, 0.22, 0.22, 0, 4.9, '#8a4038', 1]]), [537.6, 0, 0.07, 4.1, 4.1, 4.95, '#c8302c', 0], [537.52, 0, 0.02, 3.2, 4.32, 4.72, '#ecd98a', 0], ...rails(532, 537, 4.6, { step: 5, gap: 0.8, post: '#7f8488', plinth: '#8f8a80', bar: '#7f8488', ph: 0.3, h: 1.3 }),
    // yard of the yellow office
    ...gate(560.6, 567.2, 7.2, { post: '#b9ac94', h: 2.9, w: 0.4, leaf: '#3f6b56', lh: 2.3, open: false }), ...wall(567.8, 574, 7.2, 1.8, '#dcc890', '#c9b078'),
    // sports hall: green lower half, white band, sliding gate
    [559.5, -9.5, 12.5, 0.06, 0, 2, '#2f7a5c', 0], [561.5, -9.4, 10.4, 0.03, 2, 3, '#eceeea', 0], [551.4, -9.36, 3, 0.05, 0.1, 3.4, '#5f9a84', 0],
  ]),
  trees: { size: 1, gaps: [], rows: [] },
  plants: all([
    [349.6, 6.2, 'hoagiay', 0.8], [376, -6.4, 'nhan', 0.8], [380.6, -6.6, 'mit', 0.8], [393, -5.8, 'hoagiay', 0.8], [426.6, -6.6, 'xoai', 0.9], [431, -7, 'xoai', 0.9], [448, -6.4, 'cau', 0.9], [450.4, -6.8, 'cau', 1], [453, -6.4, 'nhan', 0.8], [457, -6.4, 'nhan', 0.8], [462, -6.2, 'buitron', 0.9], [466, -6.2, 'nhan', 0.8], [477, -6.4, 'nhan', 0.7], [483, -6.8, 'nhan', 0.9], [487, -6.4, 'nhan', 0.7],
    [453.6, 7, 'xacu', 0.7], [456.4, 6.8, 'nhan', 0.9], [468, 6.8, 'sau', 0.7], [494, 6.8, 'mit', 0.8], [498, 6.8, 'xacu', 0.6], [518, 4.4, 'buitron', 0.5], [528, -5.8, 'xacu', 0.7],
    [533, 8, 'bui', 1], [537, 7, 'xoai', 0.8], [540, 8, 'nhan', 0.9], [543, 6.4, 'sau', 0.7], [556, 7, 'nhan', 0.8], [573, 10, 'bang', 0.8], [578, 7, 'nhan', 0.9], [581, 9, 'tre', 0.8], [581.6, 5.6, 'phuong', 0.9], [593, 7, 'tre', 0.8], [598, 8, 'nhan', 0.9], [604, 7, 'bui', 1.2], [610, 7.4, 'bui', 1.2], [617, 8, 'nhan', 0.9], [624, 8, 'bui', 1.2], [632, 9, 'nhan', 0.9],
    [540.6, -6, 'xacu', 0.7], [545, -6.4, 'sau', 0.6], [555, -6.6, 'sau', 0.6], [563, -6.4, 'sau', 0.6], [570, -6, 'phuong', 0.7], [577, -6, 'phuong', 0.8], [584, -7, 'phuong', 0.8], [587.6, -8, 'phuong', 0.7],
  ]),
  palms: [],
};
