// Small concrete lane of Mông Phụ (61 m) from stretch E (s about 407) south-east towards the road east.
// After Google Street View of 9/2023 and 5/2023, nothing newer there. Houses of the map: © OpenStreetMap contributors.
// + = left of the running direction.
import { gate, rails } from '../survey-kit.mjs';
const old = (skin, o = {}) => ({ old: [skin, { porch: 0, ...o }] }), T1 = '#6a5c52', T2 = '#7d5040', RED = '#a8452f';
const roofOver = (a, b, e0, e1, y, col) => [[(a + b) / 2, (e0 + e1) / 2, (b - a) / 2, Math.abs(e1 - e0) / 2, y, y + 0.08, col, 0]];
export default {
  name: 'Ngõ Mông Phụ 36', len: 57, reach: 18,
  line: [[21.1563959, 105.4694824], [21.1562663, 105.4695618], [21.1562037, 105.4696143], [21.1559441, 105.4697627], [21.1559299, 105.469737]],
  zone: [[1, 55, -12, 12]],
  drop: [[34.8, 44.6, -9.9, -2], [55.8, 56.6, 5.1, 5.9], [42.9, 43.6, -12.4, -11.6]],
  known: [
    [20.1, 1, 1, '#fff', ['t', T1], 'n', 'n', 0, 0, old('gach', { h: 2.8 })],
    [30.2, 1, 1, '#fff', ['t', T1], 'n', 'n', 0, 0, old('ong', { h: 3 })],
    [41.1, 1, 1, '#a8a296', ['b', '#7d756c'], 'n', 'n', 0, 0, old('wash', { h: 3.2, slope: 0.35 })],
    [51.2, 1, 1, '#b1afa9', ['t', T1], 'n', 'n', 0, 0, old('wash', { h: 3.6 })],
    [9.3, -1, 1, '#b5b4ae', ['t', T2], 'n', 'n', 0, 0, old('wash', { h: 3.8 })],
  ],
  rows: [
    // modern houses, each in the place of its outline on the map
    { e: 2.3, d: 3.2, list: [[54.9, 57.4, 1, '#c3c8cc', ['m', '#9c4a44'], 'e', 'n', -1, 0]] },
    { e: -10, d: 4.2, list: [[39.2, 47.4, 2, '#e8d49c', ['h', '#a04a3c'], 'd', 'w', -1, 0, { flank: ['w', '#e8d49c'] }]] },
    { e: 1.9, d: 4.5, list: [[9.6, 15.8, 1, '#fff', ['t', T1], 'n', 'n', 0, 0, old('gach', { h: 2.7 })]] },
    { e: -2.5, d: 5, list: [[21.6, 29, 1, '#fff', ['t', T2], 'n', 'n', 0, 0, old('ong', { h: 3 })]] },
    { e: -2.1, d: 7, list: [[35.2, 44, 2, '#a9a59d', 'f', 'n', 'n', -1, 0, { flank: ['n', '#a9a59d'], hut: 0, tank: 0 }]] },
  ],
  lanewalls: [
    [8, 9.6, 1.9, 'wash', 1.9, { col: '#d9d4c8', cope: 0 }], [15.8, 23.7, 1.9, 'gach', 2.1, { cope: T1 }], [33.2, 34.4, 1.9, 'wash', 2, { col: '#9a9184', cope: T1 }], [36.4, 36.8, 1.9, 'wash', 2, { col: '#9a9184', cope: 0 }], [45.6, 46.2, 1.9, 'wash', 2, { col: '#b1aca2', cope: 0 }], [54.4, 55, 1.9, 'wash', 1.9, { col: '#b9c0c4', cope: 0 }],
    [13.6, 21.4, -1.9, 'wash', 1.9, { col: '#b5b0a2', cope: -1 }], [32, 35, -1.9, 'gach', 2.1, { cope: -1 }], [44.2, 47, -1.9, 'wash', 1.9, { col: '#b1aca2', cope: 0 }], [50.2, 55, -1.9, 'gach', 1.6, { cope: -1 }],
  ],
  yardgates: [
    [35.4, 1.9, { skin: 'wash', col: '#b8a890', w: 0.8, h: 2.3, tile: T1, leaf: '#7a4a3a', shut: 1 }], [47, 1.9, { skin: 'wash', col: '#dcb45c', w: 0.9, h: 2.3, tile: 0, leaf: '#8a6a3a', shut: 1 }],
    [30.8, -1.9, { skin: 'gach', w: 1, h: 2.4, tile: '#7d7a74' }], [48.6, -1.9, { skin: 'wash', col: '#dcb45c', w: 1.8, h: 2.8, tile: RED, leaf: '#a08c74', shut: 1 }],
  ],
  boxes: [
    ...gate(4.4, 7.8, 2, { post: '#b8a276', h: 2.5, w: 0.5, leaf: '#c9c8c4', lh: 2.1 }), ...roofOver(4, 8.2, 1.9, 4.4, 2.8, '#8a4038'),
    ...roofOver(44.4, 47, -1.9, -3.4, 2.7, '#8f3a3c'),
  ],
  plants: [[15, -1.95, 'bui', 0.8], [18, -4.4, 'nhan', 1.3], [31.5, -4.2, 'nhan', 1.1], [51.6, -3.6, 'bui', 0.8], [54, -4, 'co', 0.8]],
  poles: [[[[17.6, 1.55], [40.6, 1.55]], { h: 7.2 }]],
};
