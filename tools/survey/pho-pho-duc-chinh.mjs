// Phố Phó Đức Chính, both sides, noted by eye in Street View (Google car, May 2026; second survey, December 2026).
// Only what was seen is written down; no picture is copied. s = metres from the corner with Phố Phan Chu Trinh, e = metres to the side, + = left (outer side), - = the moat.
// line = middle of the street on the map (© OpenStreetMap contributors); the real carriageway runs up to 6 m north of it: MID, from the kerbs measured at 11 places.
// No. 11 (s 54-83), the flower garden with the steel gate and the eating house on the moat side (s 112-200) and the ward offices (s 209-396) stand in zz-sites.mjs.
import { rails, gate, transformer, cabinet, globeLamp, parasol, wall } from '../survey-kit.mjs';
const MID = [[0, 0], [16, 0.4], [31, 0.7], [52, 1.2], [73, 1.9], [93, 2.8], [108, 3.4], [123, 5], [135, 5.8], [155, 5.9], [174, 5.3], [190, 4], [205, 2.5], [230, 1.05], [260, 2.2], [282, 2.7], [302, 2.9], [323, 3.3], [352, 4], [372, 3.6], [390, 2], [406, 0]];
// the moat balustrade of the game, metres south of the line
const MOAT = [[0, 23.2], [20, 14.4], [40, 12.5], [60, 11.9], [80, 11.3], [100, 10.7], [120, 10.2], [140, 9.6], [160, 9.6], [180, 8.7], [200, 9.2], [220, 9.4], [240, 10.3], [260, 11.8], [280, 11.4], [300, 10.8], [320, 10.2], [340, 9], [360, 7.7], [400, 7]];
const at = (T, s) => { for (let i = 1; i < T.length; i++) if (s <= T[i][0]) return T[i - 1][1] + (T[i][1] - T[i - 1][1]) * (s - T[i - 1][0]) / (T[i][0] - T[i - 1][0]); return T.at(-1)[1]; }, r2 = (v) => +v.toFixed(2);
const HALF = 4.4, north = (s, d) => r2(at(MID, s) + HALF + d), south = (s, d) => r2(at(MID, s) - HALF - d), bank = (s, d) => r2(-at(MOAT, s) + d);      // d metres behind the north kerb / the south kerb / before the balustrade
const run = (a, b, step) => Array.from({ length: Math.floor((b - a) / step) + 1 }, (_, i) => a + i * step);
const bench = (s) => [[s, bank(s, 0.9), 0.75, 0.2, 0.38, 0.47, '#c9c8c2', 1], [s - 0.5, bank(s, 0.9), 0.07, 0.17, 0, 0.38, '#b2b1ab', 0], [s + 0.5, bank(s, 0.9), 0.07, 0.17, 0, 0.38, '#b2b1ab', 0]];
const banner = (s, e, col, h = 2) => [[s, e, 0.03, 0.03, 0, h + 0.7, '#9a9d9c', 0], [s + 0.36, e, 0.33, 0.015, 0.6, h + 0.6, col, 0]];
export default {
  name: 'Phố Phó Đức Chính', len: 406, width: 8.8, shift: MID, reach: 24,
  line: [[21.1416193,105.5036559],[21.1415273,105.5038599],[21.1410686,105.5048771],[21.1410399,105.5050833],[21.1409832,105.5054975],[21.1406664,105.5058253],[21.1403492,105.5063476],[21.1399034,105.5070303]],
  pavement: 'stone',
  // grey stone all over both pavements: north up to the fences, south from the kerb to the balustrade
  slabs: [...run(2, 104, 10).map(s => [s, Math.min(s + 10, 112), north(s + 5, 0.2), s < 14 ? 12.2 : s < 46 ? 12 : s < 54 ? 13.4 : s < 84 ? 10.4 : 14.2]), ...run(206, 386, 10).map(s => [s, s + 10, north(s + 5, 0.2), s < 226 ? 9 : 10.4]),
    ...run(6, 186, 10).map(s => [s, s + 10, bank(s + 5, 0.3), south(s + 5, 0.2)]), ...run(216, 386, 10).map(s => [s, s + 10, bank(s + 5, 0.3), south(s + 5, 0.2)])],
  clear: [[198, 216, -9, -1], [204, 256, 1, 14], [262, 284, 1, 12], [316, 332, 1, 12], [362, 374, 1, 12]],
  drop: [[14, 50, 6, 45], [84, 112, 6, 40]],
  zone: [[2, 118, 6, 45]],
  pave: [[2, 112, 6.2, 11.6], [25.6, 46, 12.4, 31], [46.4, 53, 13, 34], [83, 90, 14.4, 24]],
  rows: [
    // tax office: a U open to the street; its west wing turns a blank wall with stains to the pavement, galleries look into the yard
    { e: 12.4, d: 26, list: [[17.3, 25.2, 4, '#d8d1be', 'f', 'n', 'n', -1, 0, 0, { flank: ['w', '#d8d1be'], h: [4, 3.95] }]] },
    { e: 31, d: 9, list: [[25.4, 46.3, 4, '#dcd5c2', 'f', 'd', 'b', -1, 0, 0, { rail: ['posts', '#cfc8b6'], h: [4.2, 4.2], flank: ['w', '#dcd5c2'] }]] },
    // social insurance office at the back of its yard, white with a blue board
    { e: 24, d: 11, list: [[82.4, 90, 3, '#e9ebe8', 'f', 'd', 'w', -1, 0, 0, { flank: ['w', '#e9ebe8'] }]] },
    // narrow yellow house with balconies, tile canopy and iron folding gate; old house with arched brown shutters behind an iron grille
    { e: 14.6, d: 14, list: [
      [90.4, 98.2, 3, '#e2cf96', 'r', ['a', '#6b5a48'], 'b', -1, '#9a4a35', 0, { rail: ['art', '#a8763c'], h: [4.2, 3.7] }],
      [98.4, 106.3, 3, '#dfd2ab', 'f', ['a', '#3f332e'], ['f', '#c4b283'], -1, '#a23c36', 0, { h: [4.3, 3.4], vine: 3 }],
    ] },
  ],
  known: [],
  boxes: [
    // corner: yellow garden wall with a gate, transformer, turquoise cabin of the tourist office, a block of red granite, an electric box
    ...gate(1.6, 5, 12.8, { post: '#e6d6a8', h: 2.8, w: 0.35, leaf: '#4a6a8a', open: false }), ...wall(5.4, 17.2, 12.6, 2, '#e0d2a4', '#cdbd8c'), ...transformer(6, 9.6),
    [18.1, 8.8, 0.95, 0.6, 0, 0.5, '#a4543f', 1], [18.1, 8.8, 0.9, 0.55, 0.5, 2.6, '#5fb3b0', 1], [18.1, 8.8, 0.6, 0.57, 0.9, 1.7, '#d8c48a', 0], [18.1, 8.8, 0.8, 0.45, 2.6, 3.3, '#dad8cc', 0], [18.1, 8.8, 1.05, 0.7, 3.3, 3.5, '#efeee6', 0], [20.5, 9.2, 0.85, 0.35, 0, 1.15, '#8c3f34', 1], ...cabinet(17.4, 6.3, '#a9a59a'),
    // tax office: blue banner on the low wall, dark red granite pillars with globes, brass folding gate pushed aside, painted panels
    [27.6, 12.2, 2, 0.12, 0, 0.5, '#a8a294', 1], [27.6, 12.1, 1.95, 0.04, 0.5, 1.95, '#2d56b0', 1], ...[30, 34.5, 36.2].flatMap(s => [[s, 11.4, 0.36, 0.36, 0, 2.7, '#6e2a22', 1], [s, 11.4, 0.42, 0.42, 2.7, 2.82, '#7d3a30', 0]]), ...[30, 34.5].map(s => [s, 11.4, 0.2, 0.2, 2.84, 3.24, '#f2f0ea', 4]),
    ...[30.5, 30.75, 31, 31.25, 31.5].map(s => [s, 11.5, 0.03, 0.3, 0.05, 1.6, '#b0873a', 1]), [41.2, 12.2, 4.7, 0.13, 0, 0.5, '#a8a294', 1], [38.1, 12.15, 1.4, 0.05, 0.5, 2.05, '#d9a08e', 1], [41.4, 12.15, 1.5, 0.05, 0.5, 2.05, '#cdb0a4', 1], [44.5, 12.15, 1.3, 0.05, 0.5, 2.05, '#c3cdcc', 1], ...[36.6, 39.7, 43.1, 46].map(s => [s, 12.2, 0.17, 0.2, 0, 2.2, '#c9c2b0', 1]),
    [27.6, 21, 2, 5.5, 2.9, 3, '#7d4a3e', 0], ...[25.8, 29.4].flatMap(s => [16, 21, 26].map(e => [s, e, 0.05, 0.05, 0, 2.9, '#8f9498', 0])), [40, 17.5, 2.6, 2.6, 2.7, 2.82, '#4d7a68', 0], ...[37.6, 42.4].flatMap(s => [15.2, 19.8].map(e => [s, e, 0.05, 0.05, 0, 2.7, '#8f9498', 0])),
    [37.4, 13.4, 0.03, 0.03, 0, 6, '#d8dadc', 0], [38, 13.4, 0.55, 0.01, 5.1, 5.85, '#d3222a', 0],
    // the galleries of the west wing towards the yard, storey over storey
    ...[4.1, 8.05, 12].flatMap(y => [[25.26, 25.4, 0.05, 12.2, y + 0.9, y + 3.1, '#4b4640', 0], [25.6, 25.4, 0.42, 12.6, y - 0.25, y, '#cfc8b6', 0], [25.95, 25.4, 0.07, 12.6, y, y + 0.9, '#d8d1be', 0]]), ...[13, 17.1, 21.2, 25.4, 29.5, 33.6, 37.8].map(e => [25.95, e, 0.17, 0.17, 0, 15.7, '#d8d1be', 0]), [25.6, 25.4, 0.45, 12.8, 15.5, 15.85, '#cfc8b6', 0],
    // open lane and, beside No. 11, a grey iron gate between stone pillars
    [46.2, 13.2, 0.2, 0.2, 0, 2.3, '#b9b2a2', 1], ...gate(48.8, 53, 13.2, { post: '#c2bcae', h: 2.3, w: 0.25, leaf: '#8d9296', lh: 2, open: false }), [46.2, 20, 0.12, 6.6, 0, 1.8, '#b5ae9e', 1], [48.7, 20, 0.12, 6.6, 0, 1.8, '#b5ae9e', 1],
    // insurance office: low wall with blue panels left and right of the open drive, shed with a green roof
    ...[[82.6, 85.6], [87.6, 90.2]].flatMap(([a, b]) => [[(a + b) / 2, 14.2, (b - a) / 2, 0.14, 0, 0.45, '#96503f', 1], [(a + b) / 2, 14.2, (b - a) / 2 - 0.1, 0.05, 0.45, 2.05, '#2f66b4', 1], [(a + b) / 2, 14.14, 0.5, 0.03, 0.8, 1.6, '#dfe6ec', 0]]), ...[85.8, 87.4].map(s => [s, 14.2, 0.22, 0.22, 0, 2.3, '#d6d0c2', 1]), [84.2, 17.5, 1.9, 2.8, 2.5, 2.6, '#54806c', 0], ...[82.5, 85.9].flatMap(s => [14.9, 20].map(e => [s, e, 0.05, 0.05, 0, 2.5, '#8f9498', 0])), [87.4, 23.6, 1.8, 0.08, 3.6, 4.7, '#2a5cae', 0],
    // gate with a blue board, stained white wall to the garden, two cement cabinets on the kerb
    ...gate(106.7, 110.2, 14.4, { post: '#ddd6c4', h: 2.5, w: 0.25, leaf: '#7a5a50', open: false, cap: '#a86a50' }), [108.5, 14.3, 2, 0.06, 2.75, 3.75, '#2a62b4', 0], [108.5, 14.2, 1.6, 0.04, 3.1, 3.4, '#e4ecf2', 0], [111.6, 14.6, 1.2, 0.12, 0, 1.7, '#cfcbc0', 1], ...cabinet(104.9, 9.4, '#c4c0b6'), ...cabinet(105.9, 9.4, '#c4c0b6'),
    // moat side: benches, classic lamps, board with a map, banners, parasols beside the eating house
    ...[36, 60, 84, 102, 226, 244, 268, 292, 316, 340].flatMap(bench), ...[24, 48, 92, 114, 222, 252, 282, 312, 342].flatMap(s => globeLamp(s, bank(s, 1.4), 3.6, '#2c4a3f')),
    [185, bank(185, 1.6), 1.1, 0.08, 0.9, 2.3, '#8fae9a', 1], [185, bank(185, 1.6), 1.15, 0.1, 2.3, 2.5, '#a83a30', 0], ...[184, 186].map(s => [s, bank(s, 1.6), 0.06, 0.06, 0, 2.3, '#4a4a48', 1]),
    ...banner(163.6, 13.7, '#c8372c'), ...banner(177, south(177, 1.2), '#2f8a55'), ...banner(181.5, north(181, 1.2), '#e0c23a'), ...parasol(155.6, -4, '#a34a3a', '#b0574a', 1.5), ...parasol(159.4, -4.2, '#a34a3a', '#b0574a', 1.5),
  ],
  fence: [],
  trees: { size: 0.95, rows: [], gaps: [] },
  // every tree as seen; the row nearest to the balustrade is drawn by the citadel (client/js/citadel.js)
  plants: [
    [22.2, 9.4, 'phuong', 0.75], [27.8, 9.7, 'sau', 0.62], [41.4, 10.6, 'xacu', 1.25], [36.6, 15.5, 'tung', 0.9], [44.4, 14.6, 'tung', 1.05], [57.4, 8.3, 'sau', 0.72], [66, 8.4, 'sau', 0.72], [75, 8.6, 'sau', 0.75], [87.6, 9.2, 'sau', 0.85], [97.9, 9.5, 'sau', 0.8], [83, 20, 'sau', 0.6],
    [129, 12.7, 'sau', 0.75], [142, 12.8, 'bang', 0.7], [153.1, 13.2, 'bang', 0.62], [163.6, 13.6, 'sau', 0.7], [175, 11.4, 'sau', 0.72], [186, 10.2, 'sau', 0.7],
    [234.2, 6.9, 'caynon', 1], [240.7, 8.4, 'sau', 0.8], [250, 8.4, 'sau', 0.85], [258.5, 8.7, 'sau', 0.8], [285, 8.6, 'sau', 0.72], [294, 9, 'sau', 0.8], [303, 9, 'sau', 0.85], [312, 9.3, 'xacu', 0.95], [334, 9.6, 'sau', 0.8], [341.4, 9.9, 'sau', 0.8], [350.2, 10.1, 'sau', 0.75], [361, 10.1, 'xacu', 1.1], [376, 9.6, 'sau', 0.8], [385, 9, 'sau', 0.85],
    // moat side along the kerb
    [22, south(22, 1.2), 'sau', 0.8], [31, south(31, 1.2), 'sau', 0.8], [40, south(40, 1.2), 'sau', 0.85], [57.6, -4.9, 'phuong', 0.55], [67.6, -4.6, 'xacu', 1.75], [72.7, -4.6, 'xacu', 1.75], [84, south(84, 1.2), 'sau', 0.85], [94, south(94, 1.2), 'sau', 0.8], [104, south(104, 1.2), 'sau', 0.85], [125, -4, 'sau', 0.75], [133.8, -1.6, 'sau', 0.6],
    [164, south(164, 1.3), 'xacu', 0.95], [172.5, south(172, 1.3), 'sau', 0.8], [181, south(181, 1.3), 'sau', 0.8], [190, south(190, 1.3), 'sau', 0.85], [221, south(221, 1.3), 'sau', 0.8], [225, bank(225, 2.4), 'phuong', 0.9], [234, south(234, 1.3), 'sau', 0.8], [243, south(243, 1.3), 'sau', 0.85], [252, south(252, 1.3), 'sau', 0.8], [261, south(261, 1.3), 'xacu', 0.95], [271, south(271, 1.3), 'sau', 0.8], [281, south(281, 1.3), 'sau', 0.85],
    [290, south(290, 1.3), 'sau', 0.8], [300, south(300, 1.3), 'sau', 0.85], [309, south(309, 1.3), 'caynon', 1], [317, south(317, 1.3), 'sau', 0.85], [327, south(327, 1.3), 'sau', 0.8], [335, south(335, 1.6), 'xacu', 1.7], [345, south(345, 1.3), 'sau', 0.8], [354, south(354, 1.3), 'sau', 0.85], [363, south(363, 1.3), 'caynon', 1], [371, south(371, 1.3), 'sau', 0.8], [385, bank(385, 2.6), 'phuong', 0.95],
    // slim palms beside the balustrade
    ...[30, 41, 53.2, 62.8, 74.8, 79.8, 90, 99, 110].map((s, i) => [s, bank(s, 1.7), 'cau', 1.15 + (i % 3) * 0.12]),
    // shrubs in tubs at the tax office
    [32.6, 14.4, 'buitron', 0.6], [44, 27, 'buihoa', 0.7],
  ],
  palms: [],
};
