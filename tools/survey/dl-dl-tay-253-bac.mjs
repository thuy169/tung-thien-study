// The lane that runs north from the road behind the school at Đường Lâm (dl-sau-truong) past the end of the lane west (dl-dl-tay-253.mjs, at metre 107) to an old portal, metres 3 to 143, noted by eye in Street View (Sep 2023, both sides).
// Only what was seen is written down; no picture is copied. The lane has no name on the map: `name` is only a label. line = as mapped (© OpenStreetMap contributors); s = metres from the road behind the school, e = metres to the side, + = left = west, - = right = east.
// `shift`: the real lane lies up to 1.5 m beside the mapped line. Positions good to about 2 m.
import { fence, creeper } from '../survey-kit.mjs';
const OLD = '#96644a', FB = '#9a9a92', BK = '#a5583f', GR = '#8f9498';
const leaves = (a, b, e, h, col) => [[(a + b) / 2, e, (b - a) / 2, 0.04, 0.08, h, col, 1], [(a + b) / 2, e + 0.05 * -Math.sign(e), 0.04, 0.03, 0.08, h, '#5a5a58', 0]];      // shut sheet-metal gate
export default {
  name: 'Ngõ bắc sau trường Đường Lâm', len: 148, reach: 22,
  line: [[21.1572639, 105.4651505], [21.1574942, 105.4652111], [21.1575444, 105.4652285], [21.157595, 105.4652582], [21.1577177, 105.4653581], [21.1579395, 105.4656204], [21.1580139, 105.465663], [21.1581321, 105.4656196], [21.1581833, 105.4656177], [21.1582297, 105.4656253], [21.1582661, 105.4656169], [21.1583055, 105.4655999], [21.1583588, 105.4655998], [21.1584152, 105.4656283]],
  shift: [[0, 0], [22, 0.1], [29, 0.2], [38, 1.4], [56, 1.5], [92, 0.9], [102, 0], [146, 0]],
  zone: [[5, 143, 0.5, 9], [5, 143, -9, -0.5]],
  known: [
    [24.6, 1, 1, '#e6dcb8', ['c', GR], ['p', '#9a9ea2'], 'n', -1, 0, { flank: ['p', '#e6dcb8'] }], [47, 1, 1, '#a9a69c', ['c', '#4f8a66'], ['w', '#8a8f92'], 'n', -1, 0], [64.7, 1, 2, '#eeeeea', ['h', '#4a4a50'], ['d', '#5a3424'], 'b', -1, 0, { rail: ['posts', '#f4f4f0'] }],
    [53.9, -1, 2, '#a9a8a2', 'f', 'n', 'n', -1, 0], [58.8, -1, 1, '#b9d4e2', ['c', GR], ['d', '#7a5a44'], 'n', -1, 0], [90.5, -1, 1, '#a9684c', ['c', GR], 'n', 'n', -1, 0, { flank: ['b', BK] }], [97.6, -1, 3, '#eceae2', ['r', '#8a3a38'], 'n', 'w', -1, 0, { flank: ['w', '#eceae2'], rail: ['posts', '#f0f0ea'] }],
  ],
  rows: [
    { e: -2, d: 4, list: [[74.8, 86.8, 1, '#a0644c', ['m', GR], 'n', 'n', 0, 0, { old: ['gach', { h: 2.8, porch: 0, win: 0 }] }]] },
    { e: -2.6, d: 5, list: [[111, 116.8, 1, '#a0644c', ['m', FB], 'n', 'n', 0, 0, { old: ['gach', { h: 2.6, porch: 0, win: 0 }] }]] },
    { e: -2.6, d: 5, list: [[118, 126.6, 1, '#a0644c', ['m', '#5a5e60'], 'n', 'n', 0, 0, { old: ['ong', { h: 3.1, porch: 0, win: 0 }] }], [126.8, 134.6, 1, '#96604a', ['m', FB], 'n', 'n', 0, 0, { old: ['gach', { h: 3.4, porch: 0, win: 2 }] }]] },
    { e: -2.7, d: 5, list: [[135.4, 141.2, 1, '#96604a', ['m', FB], 'n', 'n', 0, 0, { old: ['gach', { h: 3.4, porch: 0, win: 1 }] }]] },
  ],
  lanewalls: [
    [5, 18.6, 5, 'gach', 2.3, { cope: FB }], [28.8, 38.8, 3.7, 'gach', 1.8, { cope: 0 }], [82, 102, 3.2, 'wash', 1.7, { col: '#c4b08a', cope: -1, e1: 2.6 }], [112.8, 126.6, 2.9, 'wash', 1.9, { col: '#a9a294', cope: -1 }], [135.6, 141.4, 2, 'ong', 0.9, { cope: FB }],
    [72.4, 74.6, -2, 'gach', 1.9, { cope: 0 }],
  ],
  yardgates: [[20.3, 5, { skin: 'wash', col: '#d0cdc4', w: 1.2, h: 2.6, leaf: GR, shut: 1, tile: 0 }], [70.8, 7.6, { skin: 'wash', col: '#8ab0d0', w: 2.6, h: 2.8, leaf: '#5a3a2c', shut: 1, tile: 0 }]],
  boxes: [
    // sheet porch of the cream house over the whole lane
    [25.1, -0.1, 3, 2.3, 2.75, 2.83, GR, 0], ...[22.4, 27.8].flatMap(s => [[s, -2.3, 0.05, 0.05, 0, 2.75, '#8f9498', 1]]), [43.4, 6, 0.12, 2, 0, 1.9, BK, 1],
    // grey gate with its sheet roof; pier with the electricity boxes; blue tarpaulins on the block wall
    ...leaves(67.6, 71.6, -2.3, 2.1, GR), [67.4, -2.3, 0.18, 0.18, 0, 2.5, '#c9ccc4', 1], [71.8, -2.3, 0.18, 0.18, 0, 2.5, '#c9ccc4', 1], [69.6, -2.6, 2.4, 0.6, 2.5, 2.6, GR, 0],
    [102.3, 2.6, 0.3, 0.3, 0, 2.1, '#a9a294', 1], [102.4, 2.2, 0.25, 0.12, 1.5, 2.2, '#b8bcb6', 0], [116, 2.75, 1.5, 0.03, 1, 1.95, '#3a6fae', 0], [122.4, 2.75, 1.3, 0.03, 0.9, 1.95, '#3a6fae', 0],
    ...[131, 132.6].map(s => [s, 3, 0.5, 0.5, 0, 0.55, '#a9a69c', 1]),
    // old portal over the lane, its wooden leaf open, white bougainvillea
    ...[2, -2].flatMap(e => [[142.1, e, 0.35, 0.28, 0, 2.9, '#a09a8a', 1], [142.1, e, 0.42, 0.34, 2.9, 3.05, '#8a8474', 0]]), [142.1, 0, 0.3, 1.8, 2.5, 3, '#a09a8a', 0], [142.1, 0, 0.45, 2.3, 3.05, 3.15, '#8a5a48', 0], [142.9, 1.72, 0.7, 0.04, 0.05, 2.4, '#5a4032', 0], ...creeper(139.6, 141.7, 2, { h: 3 }),
  ],
  plants: [
    ...[[8, 7, 'xacu', 1], [13, 7.4, 'nhan', 1.1], [17.6, 7, 'xoai', 1], [30.4, 5.6, 'nhan', 1], [33.4, 6.4, 'xoai', 1], [36.6, 5.6, 'nhan', 0.9], [50, 6, 'bui', 0.9], [54, 5.6, 'xoai', 0.8]],
    ...[9, 15, 22, 30, 37, 43].map((s, i) => [s, -4 - i % 3 * 1.6, i % 2 ? 'bui' : 'buicat', 0.8]),
    ...[84, 88, 92.6, 96.4, 100].map((s, i) => [s, 5 + i % 2, ['nhan', 'xoai', 'mit'][i % 3], 1]), [115, 4.6, 'nhan', 0.9], [120, 5, 'xoai', 0.9], [133.8, 3.6, 'xacu', 1.1], [137, 4.4, 'buicat', 0.8], [139.4, 5, 'bui', 0.8],
  ],
  poles: [[[[4, 3], [43.4, 3.9], [78.6, -1.6], [102.6, 3.1], [127.4, 2.4]], { h: 7.2, k: 2 }]],
};
void fence;
