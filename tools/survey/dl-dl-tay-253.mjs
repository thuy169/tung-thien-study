// The lane west of Đường Đường Lâm (it leaves the street at its metre 420), 112 m to the lane that runs north there (dl-dl-tay-253-bac.mjs), noted by eye in Street View (Sep 2023; the corner shed May 2026, both sides).
// Only what was seen is written down; no picture is copied. The lane has no name on the map: `name` is only a label. s = metres from the street, e = metres to the side, + = left = south, - = right = north.
// line = its middle as measured (dl-dl-tay-253-0-ngo.mjs moves the mapped lane there, © OpenStreetMap contributors). Positions good to about 2 m.
import { fence, creeper } from '../survey-kit.mjs';
const OLD = '#96644a', TL = '#a8443c', FB = '#9a9a92', BK = '#a5583f', GS = '#5fa58f';
const leaves = (a, b, e, h, col) => [[(a + b) / 2, e, (b - a) / 2, 0.04, 0.08, h, col, 1], [(a + b) / 2, e + 0.05 * -Math.sign(e), 0.04, 0.03, 0.08, h, '#5a5a58', 0]];      // shut sheet-metal gate or door
const posts = (list, e, w, h, col, cap) => list.flatMap(s => [[s, e, w, w, 0, h, col, 1], [s, e, w + 0.07, w + 0.07, h, h + 0.12, cap || col, 0]]);
export default {
  name: 'Ngõ tây Đường Lâm', len: 112, reach: 20,
  line: [[21.1577096, 105.4666117], [21.1577434, 105.4665435], [21.1577965, 105.4664664], [21.1579321, 105.4663278], [21.1579599, 105.4662882], [21.1579821, 105.4662398], [21.1580058, 105.4661775], [21.1580188, 105.4661314], [21.1580313, 105.4660752], [21.1580606, 105.4659342], [21.1580714, 105.4657905], [21.158061, 105.465646]],
  drop: [[10, 19, -3.5, 3], [49, 64, -3.5, 3]],
  zone: [[4.9, 109, 0.5, 9], [4.9, 109, -9, -0.5]],
  known: [
    [24.4, 1, 1, '#d8cdb0', ['g', OLD], 'n', 'n', -1, 0, { gab: ['#6a4a34', 1] }], [43.7, 1, 1, '#b4b0a6', ['h', OLD], 'n', 'n', -1, 0],      // (the three-storey house at 106 left is in dl-dl-tay-253-bac.mjs)
    [55.5, -1, 1, '#a9a69c', ['a', OLD], 'n', 'n', -1, 0, { tank: 1 }], [67, -1, 2, '#eceae2', 'f', 'n', 'w', -1, 0, 1], [80.6, -1, 1, '#eceae2', ['c', '#4a86c0'], 'n', 'n', -1, 0, 1], [92.4, -1, 2, '#f0f0ec', 'f', 'd', 'b', -1, ['s', '#8a3a48', 1], { rail: ['bars', '#c9ccce'] }],
  ],
  rows: [
    // LEFT: corner shed, gable to the street, with its new green sheet roof; long grey sheds; shed of pale blocks and old bricks under old tiles
    { e: 2, d: 3.3, list: [[5, 16.6, 1, '#e4e2d8', ['m', GS], 'n', 'n', 0, 0, { old: ['wash', { h: 2.5, porch: 0, win: 0 }] }]] },
    { e: 2.2, d: 4, list: [[28.6, 36.7, 1, '#a9a69c', ['b', FB], 'n', 'n', -1, 0, { h: [2.8, 3] }]] },
    { e: 2.1, d: 4, list: [[58.2, 62.4, 1, '#8a5a48', ['t', OLD], 'n', 'n', 0, 0, { old: ['gach', { h: 2.3, porch: 0, win: 0 }] }], [62.5, 72, 1, '#c9bca4', ['t', '#a8583f'], 'n', 'n', 0, 0, { old: ['wash', { h: 2.2, porch: 0, door: '#4a3a34', win: 0 }] }], [72.1, 80, 1, '#7a5444', ['t', OLD], 'n', 'n', 0, 0, { old: ['gach', { h: 2.3, porch: 0, win: 0 }] }]] },
    // RIGHT: tall grey gable house with small white windows, cream shed with a green sheet roof
    { e: -2.1, d: 5.5, list: [[12.2, 18.7, 2, '#a9a69c', ['a', OLD], 'n', 'w', -1, 0, { h: [2.7, 2.4] }], [18.7, 28.4, 2, '#a9a69c', ['a', OLD], 'n', 'w', -1, 0, { h: [2.7, 2.4], ac: 1 }]] },
    { e: -2.3, d: 4.5, list: [[35.6, 41, 1, '#e6dcc0', ['c', GS], ['f', '#eeeeea'], 'n', -1, 0]] },
  ],
  lanewalls: [
    [23.2, 28.4, 2.1, 'wash', 2, { col: '#d8cfb8', cope: -1 }], [37.4, 43, 2.1, 'wash', 3.1, { col: '#8a8880', cope: -1 }], [43.1, 57, 2, 'gach', 1.7, { cope: 0 }], [80.2, 87, 2, 'wash', 1.75, { col: '#eeeeea', cope: 0 }], [92.2, 93.8, 4.6, 'wash', 1.8, { col: '#eeeeea', cope: 0, e1: 2.2 }], [94, 99.4, 2.1, 'wash', 1.8, { col: '#d8ceb4', cope: 0 }],
    [41.2, 46.8, -2.1, 'gach', 2.2, { cope: 0 }], [62.8, 84.4, -2.2, 'ong', 1.5, { cope: BK }], [84.6, 87.8, -2.3, 'gach', 1.9, { cope: 0 }], [92.4, 105, -2.2, 'gach', 2.4, { cope: FB }], [105.2, 109, -2.2, 'gach', 1.8, { cope: 0 }],
  ],
  yardgates: [
    [20.8, 3.4, { skin: 'wash', col: '#b4b0a6', w: 2.6, h: 2.7, leaf: '#4a342c', shut: 1, tile: TL }], [90, 5, { skin: 'wash', col: '#b59a7a', w: 2.4, h: 2.7, leaf: '#3a2a24', shut: 1, tile: '#8a4a3a' }],
    [90, -3.2, { skin: 'wash', col: '#3f8ac0', w: 2.3, h: 2.7, leaf: '#4a2f22', shut: 1, tile: OLD }],
  ],
  boxes: [
    // LEFT: doors of the corner shed, side walls of the two gate yards, brick apron
    ...leaves(5.5, 8, 1.93, 2.1, '#8a8f92'), ...leaves(10.6, 12.8, 1.93, 2, '#4f8a5a'), ...leaves(14.6, 16.4, 1.93, 2, '#4f8a5a'), [17, 2.7, 0.1, 0.8, 0, 2, '#e4e2d8', 1], [23.1, 2.8, 0.1, 0.8, 0, 2, '#d8cfb8', 1], ...leaves(36.8, 37.3, 2.1, 2.1, '#e6dcc0'), [40, 3.4, 0.5, 0.5, 2.9, 4, '#b9bcc0', 0],
    [87.1, 3.6, 0.1, 1.6, 0, 1.75, '#eeeeea', 1], [89.6, 3.4, 2.5, 1.5, 0, 0.03, '#a5604a', 0], ...posts([99.7, 102.8], 2.5, 0.22, 2.2, '#d8ceb4'), ...leaves(100, 102.5, 2.55, 2, '#8a5a4a'), ...creeper(94, 99.4, 2.05, { h: 2.4, col: '#8fbf6a' }),
    // RIGHT: brick base with sheet siding, straw in the alley and its gate, brown doors, turquoise folding gate under sheet, corner of the passage
    [9, -2.05, 3, 0.09, 0, 1, BK, 1], [9, -2.05, 3, 0.04, 1, 2.6, '#8f9498', 1], [9, -3.1, 3.1, 1.2, 2.6, 2.7, '#8f9498', 0], [32, -7.4, 2.4, 0.1, 0, 2.1, '#b4b0a6', 1], [32, -7.3, 0.9, 0.05, 0, 2, '#6a4636', 0], [31, -5.8, 1.1, 0.7, 0, 0.9, '#c9ae6a', 1],
    ...leaves(47, 48, -2.1, 2.1, '#6a4636'), ...leaves(48.2, 50.9, -2.1, 2.2, '#4f9a94'), [49, -2.7, 2, 0.9, 2.5, 2.6, '#8f9498', 0], [61.4, -5, 1.2, 2.6, 0, 0.03, '#a5604a', 0], [91.4, -2.8, 0.1, 0.5, 0, 1.9, BK, 1],
  ],
  plants: [
    [25.4, 3.2, 'mit', 0.9], [48, 4, 'nhan', 0.7], [79, 4.2, 'da', 1], [84, 4.2, 'sau', 1], [96.6, 4, 'xoai', 0.9], [44, -4, 'nhan', 1], [46.2, -4.6, 'xoai', 0.9], [64.4, -3.6, 'mit', 0.8], [66.4, -4.4, 'cau', 1], [69.6, -3.8, 'nhan', 0.9], [75, -3.8, 'xoai', 0.9], [82.6, -4, 'nhan', 0.8], [86, -3.6, 'xacu', 0.7], [93.4, -3.8, 'xacu', 0.7], [97, -4, 'nhan', 0.9], [101, -4, 'mit', 0.9],
  ],
  poles: [[[[12, -2], [37, -2], [57.4, 2.1], [83, 2.3], [104, 2.4]], { h: 7.2, k: 2 }]],
};
void fence;
