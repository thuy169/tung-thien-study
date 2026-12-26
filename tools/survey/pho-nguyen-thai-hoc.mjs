// Phố Nguyễn Thái Học, south side of the old citadel, both sides, noted by eye in Street View (Google car, May 2026; second survey, December 2026).
// Only what was seen is written down; no picture is copied. s = metres from the corner with Phố Phạm Ngũ Lão, e = metres to the side, + = left (outer side), - = the moat.
// line = middle of the street on the map (© OpenStreetMap contributors); the real carriageway runs beside it: MID, from the kerbs measured at 9 places.
// The camera of 2026 stands up to 4 m beside the map: SV() turns its metres into those of the map (steps measured on house fronts that are on both).
// est (last figure 1): s 26-37 were seen only from the side. The long yellow house with open galleries (s 274-297), the steel gate over the street and the tower of flowers stand in zz-sites.mjs.
import { cabinet, globeLamp, wall } from '../survey-kit.mjs';
const at = (T, s) => { for (let i = 1; i < T.length; i++) if (s <= T[i][0]) return T[i - 1][1] + (T[i][1] - T[i - 1][1]) * (s - T[i - 1][0]) / (T[i][0] - T[i - 1][0]); return T.at(-1)[1]; }, r2 = (v) => +v.toFixed(2);
const MID = [[0, 0], [26, 0], [46, -1.5], [187, -1.5], [215, -0.7], [240, -0.7], [262, -1.4], [282, -1.7], [300, -1], [331, 0.3], [343, 0.8], [365, 1.8], [385, 1.2], [402, 0]];
// the moat balustrade of the game, metres north of the line
const RAIL = [[0, 20.2], [20, 13.2], [40, 13.3], [60, 13.6], [80, 13.8], [100, 14], [120, 14.3], [140, 14.5], [160, 14.8], [180, 14], [200, 12.8], [220, 14.3], [240, 16.1], [260, 15], [280, 13.9], [300, 12.8], [320, 11.7], [340, 10.1], [360, 8.6], [380, 7.6]];
const DS = [[0, -3], [195, -3], [215, 0], [240, 0], [273, -4], [290, -4], [310, -3], [343, 0], [402, 0]], DE = [[0, 3], [200, 3], [221, 2.7], [241, 2.4], [262, 1], [282, 0], [402, 0]];
const SV = (s, e, ...r) => [r2(s + at(DS, s)), r2(e + at(DE, s)), ...r];
const HALF = 4.1, moat = (s, d) => r2(at(MID, s) - HALF - d), house = (s, d) => r2(at(MID, s) + HALF + d), bank = (s, d) => r2(-at(RAIL, s) + d);      // d metres behind the moat kerb / the house kerb / before the balustrade
const run = (a, b, step) => Array.from({ length: Math.floor((b - a) / step) + 1 }, (_, i) => a + i * step);
const bench = (s) => [[s, bank(s, 0.9), 0.75, 0.2, 0.38, 0.47, '#c9c8c2', 1], [s - 0.5, bank(s, 0.9), 0.07, 0.17, 0, 0.38, '#b2b1ab', 0], [s + 0.5, bank(s, 0.9), 0.07, 0.17, 0, 0.38, '#b2b1ab', 0]];
const CREAM = '#e9dcbc', WHITE = '#ecebe6', IRON = '#3a3a3c';
export default {
  name: 'Phố Nguyễn Thái Học', len: 402, width: 8.2, shift: MID, reach: 13,
  line: [[21.13661,105.5051554],[21.1366799,105.5049684],[21.1371175,105.5037914],[21.1372632,105.5033988],[21.1379328,105.5024151],[21.1383668,105.5018112]],
  pavement: 'stone',
  // grey stone slabs on both pavements: up to the house fronts, and from the moat kerb to the balustrade
  slabs: [...run(22, 172, 10).map(s => [s, Math.min(s + 10, 187), house(s + 5, 0.2), 6.6]), ...run(204, 264, 10).map(s => [s, Math.min(s + 10, 273), house(s + 5, 0.2), 6.6]), ...run(4, 174, 10).map(s => [s, s + 10, bank(s + 5, 0.3), moat(s + 5, 0.2)]), [184, 200, -12.6, -6.1], ...run(200, 370, 10).map(s => [s, s + 10, bank(s + 5, 0.3), moat(s + 5, 0.2)])],
  drop: [[93, 96, 12, 18], [160, 164, 10, 14], [167, 171, 10, 14], [174, 185, 8, 12], [241, 272, 12, 20]],
  zone: [[-2, 402, 5, 24]],
  pave: [],
  rows: [
    // blue-grey block with open galleries, narrow shutter house, phone shop with steps and red letters on its roof, old house with an arch, pink clothes shop
    { e: 6.6, d: 13, list: [
      [26.2, 32.9, 4, '#aebccb', 'm', 'x', 'b', -1, 0, 1, { rail: ['bars', '#5a6a7c'], flank: ['n', '#e8e6e0'], h: [3.8, 3.5] }], [33.3, 36.5, 2, '#cfcac0', 'f', 'x', 'w', -1, 0, 1],
      [36.7, 43.6, 2, '#d9d6cf', 'f', 'g', 'n', [[5, 1.2, '#c8302b', '#ffffff'], [5, 0.9, '#c8302b', '#ffffff', 6.8]], 0, 0, { h: [4.2, 3.6] }], [43.7, 46.7, 2, '#2b2829', 'f', 'g', 'n', [5, 2.6, '#8f2c3a'], 0, 0, { h: [4, 4.2] }],
      [46.9, 50.5, 2, '#c69a5c', 'f', 'o', 'f', [35, 1.2, '#e8c832', '#b3231c'], ['s', '#3a63b0', 1.7], 0, { room: 'clothes', h: [4, 4] }], [50.7, 52.9, 1, '#c9536a', 'f', 'o', 'n', [6, 2.6, '#b8475e'], '#6a7486', 0, { room: 'goods', h: [4.4, 3.4] }],
    ] },
    // white new house; two boards full of fruit; green and red narrow house; phone shop, red all over; blocked passage
    { e: 6.3, d: 15, list: [
      [84.4, 90, 4, '#efefec', 'f', 'u', 'b', [[125, 1.1, '#e4e4e0', '#3a3a3c', 3.0, 0, 0.5], [60, 1.1, '#3f9a48', '#ffffff', 3.0, 0.5, 1]], 0, 0, { rail: ['posts', '#f2f2ee'], top: 'posts', room: 'clothes' }],
      [90.2, 94.5, 2, '#3f8f46', 'm', 'o', 'n', [56, 3, '#2f8a3f'], 0, 0, { room: 'market', h: [3.4, 3.2] }], [94.6, 97.4, 5, '#4f7a58', 'g', 'o', 'b', [113, 1.1, '#1d1c1c'], 0, 0, { rail: ['posts', '#eeeeea'], gab: ['#8a2a26', 1], room: 'clothes', h: [3.6, 3.3] }],
      [97.5, 99.7, 2, '#c8281f', 'f', 'g', 'n', [5, 2.6, '#c8281f'], 0, 0, { room: 'gadgets', h: [3.4, 3.2] }],
    ] },
    { e: 6.6, d: 13, list: [[123.8, 127.2, 4, '#eeeeea', 'f', 'o', ['w', '#1f2326'], [106, 1.1, '#1d1c1c'], 0, 0, { room: 'salon' }]] },
    // low tea house, white house for baby clothes, orange coffee house, white house with glass balconies, black board, cream house, gold shop, phone shop, round corner house
    { e: 6.3, d: 10, list: [
      [154.2, 159.3, 1, '#7c3a34', 'm', ['f', '#6a4a3a'], 'n', [42, 1.4, '#2f8f7c'], 0, 0, { pots: 4 }], [159.4, 164.3, 4, '#efeeea', 'f', 'g', 'b', [113, 1.3, '#f2f2ee', '#8a2a2a'], 0, 0, { rail: ['bars', IRON], hut: 1, room: 'clothes' }],
      [164.4, 168.4, 1, '#d9823a', 'f', 'g', 'n', [2, 1.5, '#d9762a'], ['s', '#8a4a2a', 1.4], 0, { room: 'cafe' }],
    ] },
    { e: 6.3, d: 7.3, list: [
      [168.5, 171.1, 3, '#efeeea', 'f', ['x', '#6a4a3a'], 'b', -1, 0, 0, { rail: 'glass', top: 'bars', pots: 5 }], [171.2, 174.5, 3, '#e6e2d6', 'f', 'g', 'b', [[31, 5, '#1d1c1c', '#ffffff', 3.2, 0, 0.32]], ['s', '#3f68b4', 1.6], 0, { rail: 'posts', bal: ['r', 0.9], pots: 6 }],
      [174.6, 178.1, 4, CREAM, 'f', 'a', 'g', -1, '#8a8f92', 0, { hut: 1 }], [178.2, 180.3, 3, '#b8653c', 'f', 'x', 'w', [19, 1.6, '#8a1f22', '#e8c04a'], '#3f68b4'], [180.4, 182.9, 3, '#eeeeea', 'f', 'o', 'w', [[5, 1.1, '#2a5cae'], [124, 1, '#c8302b', '#ffffff', 4.2]], 0, 0, { room: 'gadgets' }],
      [183, 187.4, 4, '#e6ebf0', 'f', 'g', ['w', '#3f68b4'], [[18, 1.3, '#d8b23a', '#c8281f'], [70, 1.5, '#d23a56', '#ffffff', 4.4]], 0, 0, { flank: ['w', '#e6ebf0'], room: 'desk' }],
    ] },
    // corner with Phố Quang Trung: grey-blue house of three storeys, white strips, folding doors of red-brown wood
    { e: 6.6, d: 13, list: [[202.4, 213.4, 3, '#a9b6c4', 'f', ['w', '#7a2f2a'], 'w', [45, 0.9, '#b8302a', '#ffffff', 3.0, 0.38, 0.62], 0, 0, { rail: ['posts', '#e8ebee'], flank: ['w', '#a9b6c4'], h: [3.9, 3.5] }]] },
    // row up to the lane before the yellow house
    { e: 6.4, d: 12, list: [
      [239.6, 243.2, 3, '#d6a650', 'f', 'x', 'b', -1, ['s', '#3f68b4', 1.6], 0, { pots: 5 }], [243.3, 247.2, 2, '#ddd2b8', 'm', 'o', 'w', [11, 0.9, '#e8c832', '#b3231c'], ['s', '#3f68b4', 1.8], 0, { room: 'eatery' }],
      [247.3, 251.1, 3, '#e6d9b6', 'f', 'o', 'b', [2, 1.6, '#f2f2ee', '#5a3a2a'], 0, 0, { low: '#5a7ab0', room: 'cafe' }], [251.2, 255, 4, '#e6c45a', 'f', 'g', ['w', '#6a4028'], [70, 1.4, '#c8302b'], 0, 0, { room: 'desk' }],
      [255.1, 259.9, 4, '#ebe0c2', 'f', ['p', '#eeeeea'], 'b', -1, 0, 0, { rail: ['bars', '#a8463c'] }], [260, 264.2, 4, '#e6dcc0', 'f', 'x', ['g', '#4f7a68'], [127, 0.7, '#1d1c1c'], 0], [264.3, 267.5, 2, '#d9c594', 'f', 'g', 'f', [51, 1.2, '#e8c832', '#b3231c'], 0, 0, { rail: 'posts', top: 'posts', room: 'garage' }],
      [267.6, 272.5, 2, '#eef0f0', 'f', 'g', 'w', [3, 1.4, '#eef2f6', '#2a5cae'], 0, 0, { room: 'market' }],
    ] },
  ],
  known: [
    [55.5, 1, 2, '#d3924c', 't', 'g', 'b', [17, 1.3, '#cfe0c0', '#2f6a44'], 0, 0, { rail: ['posts', '#e6c65a'], room: 'flowers', h: [3.7, 3.4] }], [56, 1, 4, '#ece6d6', 't', 'd', 'b', -1, 0], [60.4, 1, 2, '#bccad6', 'f', 'g', 'w', [101, 1.3, '#2f62b0', '#ffffff'], '#b8302a', 0, { ac: 2, top: 'bars', pots: 6 }],
    [64.1, 1, 4, '#eee9da', 'f', ['u', '#8a5a3a'], 'b', [19, 1.2, '#c9a03a', '#8a1f22'], 0, 0, { rail: 'posts', vine: 3, pots: 4 }], [67.9, 1, 4, '#dcdcd8', 'g', 'g', 'b', [89, 1.4, '#c8302b', '#ffffff'], 0, 0, { low: '#b8302a', gab: ['#dcdcd8', 1], rail: 'bars' }],
    [72.1, 1, 3, '#e6cf7c', 'f', 'g', ['w', '#2a2a2c'], [37, 1.2, '#d8d83a', '#2f7a3a'], '#8f4436', 0, { top: ['bars', '#3f9a94'], hut: 1 }], [76.5, 1, 4, '#cfc9b8', 'f', 'u', 'b', [10, 1.4, '#24503a', '#ffffff'], 0, 0, { pots: 8, low: '#2c3a32' }],
    [81.8, 1, 4, '#e2c26a', 't', 'g', ['f', '#6a4028'], [102, 4.2, '#1f4a34', '#e8c04a', 3.6], 0],
    [102.4, 1, 4, '#efeeea', 'm', 'o', 'b', [41, 1.3, '#e8c832', '#b3231c'], 0, 0, { rail: 'posts', room: 'eatery' }], [106.1, 1, 5, '#d9dad8', 'g', ['a', '#2f7a4a'], ['w', '#2a2a2c'], [82, 1.2, '#2f8a3f'], ['s', '#9a9da0', 1.4], 0, { gab: ['#d9dad8', 1] }],
    [109.9, 1, 4, CREAM, 'm', 'g', ['b', '#6a4028'], -1, 0, 0, { bal: ['r', 1] }], [114.1, 1, 4, CREAM, 'm', 'a', ['b', '#6a4028'], -1, '#a35a40', 0, { bal: ['r', 1] }], [119.8, 1, 4, CREAM, 'm', 'o', ['b', '#6a4028'], [[99, 1.2, '#2f8a3f'], [10, 1, '#eef0ee', '#2f7a3a', 4.3]], 0, 0, { bal: ['r', 1], room: 'goods' }],
    [128.8, 1, 3, '#f0efea', 'f', ['x', '#d8c88a'], 'b', -1, 0, 0, { rail: ['art', '#26282a'], vine: 2, pots: 5 }], [133.7, 1, 3, '#eeece6', 'g', 'o', 'w', [68, 2.8, '#24408a'], ['s', '#3a3a3c', 1.8], 0, { gab: ['#eeece6', 1], room: 'goods' }],
    [140.7, 1, 3, '#cfd0cc', 'g', 'o', 'b', [35, 1.3, '#c23a4e', '#ffffff'], 0, 0, { rail: 'posts', gab: ['#cfd0cc', 1], room: 'clothes' }], [145, 1, 3, '#d8d6ce', 'r', 'g', 'w', [10, 1.3, '#e8c02a', '#5a2a1c'], 0, 0, { room: 'cafe' }], [148.7, 1, 3, '#b9b9b6', 'k', 'a', 'w', [71, 1.4, '#e57fa4'], 0, 0, { low: '#e0a0b4' }],
    [152.1, 1, 4, '#d6a448', 'h', 'o', ['b', '#6a4028'], [99, 1.3, '#e6c93a'], ['s', '#3f68b4', 1.6], 0, { room: 'goods' }],
    [216.3, 1, 1, '#efeeea', 'f', 'a', 'n', [8, 1.8, '#c8302b', '#f0d23a'], 0, 0, { room: 'garage', h: [4.6, 3.4] }], [220.5, 1, 1, '#efeeea', 'f', ['a', '#3f8a56'], 'n', [8, 1.1, '#c8302b', '#f0d23a'], 0, 0, { h: [4.6, 3.4] }], [225.9, 1, 1, '#c9b48a', 'c', ['x', '#4f8a5a'], 'n', [120, 0.7, '#e8c832', '#b3231c'], ['s', '#3f68b4', 1.8], 0, { h: [3.6, 3.2] }],
    [230.7, 1, 5, '#e8dcb8', 'f', 'g', ['b', '#2a2a2c'], [113, 1.3, '#c8302b'], 0, 0, { rail: 'posts', room: 'clothes' }], [235, 1, 4, '#a9b8c6', 'f', 'g', 'w', [[120, 0.9, '#2f8a5a'], [125, 1.1, '#f0f0ec', '#3a3a3c', 4.2]], ['s', '#4f8f62', 1.6], 0, { room: 'eatery' }],
  ],
  boxes: [
    // cement and steel cabinets on the kerb, benches and classic lamps by the moat, hydrant, small brick kiosk with a tarpaulin
    ...[[104.9, 0], [166, 0.6], [222.4, 0.9], [238, 1.6], [239, 1.6], [278, 2.6]].flatMap(([s, e]) => cabinet(...SV(s, e), '#b9b6ac')), ...[60, 112, 142, 212, 248, 282].flatMap(bench), ...[46, 84, 126, 141, 232, 268].flatMap(s => globeLamp(s, bank(s, 1.5), 3.6, '#2c4a3f')),
    [...SV(237, -8.5), 0.12, 0.12, 0, 0.7, '#c8302b', 1], [...SV(268, -14.4), 1.6, 1.1, 0, 2.1, '#c9a86a', 1], [...SV(268, -14.4), 1.9, 1.4, 2.1, 2.22, '#8a8f92', 0],
    // painted cabinets and the notice board in the yard
    [308, 4.9, 0.5, 0.3, 0, 1.3, '#7fae9a', 1], [311, 5, 0.5, 0.3, 0, 1.3, '#c98a5a', 1], [341, 9.5, 1.2, 0.08, 0.8, 2.3, '#e6e8e6', 1], ...[339.9, 342.1].map(s => [s, 9.5, 0.05, 0.05, 0, 2.3, '#8f9498', 0]),
    // screens with landscapes round the works on the moat pavement (May 2026)
    ...[[336.4, -4.5], [339.4, -4.6], [342.4, -4.8], [345.4, -4.9], [348.4, -5], [351.4, -5.1]].flatMap(([s, e], i) => [[s + 0.1, e, 1.44, 0.05, 0.1, 1.05, ['#4f8a4a', '#5f9a62', '#3f7a52'][i % 3], 1], [s + 0.1, e, 1.44, 0.05, 1.05, 1.95, ['#8fc0dc', '#a8cfe0', '#d9c9a0'][i % 3], 0], [s - 1.4, e, 0.04, 0.08, 0, 2, '#8f9498', 0]]), [335, -5.4, 0.05, 0.9, 0.1, 1.95, '#7fb0a0', 1], [353, -6, 0.05, 0.9, 0.1, 1.95, '#7fb0a0', 1],
  ],
  fence: [],
  trees: { size: 0.95, rows: [], gaps: [] },
  // every tree as seen; the row nearest to the balustrade is drawn by the citadel (client/js/citadel.js)
  plants: [
    [10, 7.6, 'sau', 0.8], [17, 8.2, 'sau', 0.75], [43.5, 4.6, 'sau', 0.7], [112.4, 5.2, 'caynon', 1], SV(219, 1.1, 'hoagiay', 1), SV(243.6, 1.9, 'sau', 0.55), SV(263, 2.3, 'sau', 0.55), SV(303, 4, 'sau', 0.5), [200.6, 4.6, 'sau', 0.8], [203, 7.4, 'sau', 0.75],
    // moat side along the kerb
    [22, moat(22, 1.3), 'sau', 0.8], [34, moat(34, 1.3), 'xacu', 0.95], [48, moat(48, 1.3), 'sau', 0.85], SV(69.6, -9.9, 'xacu', 1.5), SV(95, -10.1, 'phuong', 0.9), SV(102, -10, 'xacu', 1.7), SV(117.7, -10.4, 'sau', 0.8), SV(131.3, -9.8, 'xacu', 1.6), SV(142.8, -10.6, 'sau', 0.8), SV(156.6, -10.8, 'sau', 0.85), SV(162, -11.2, 'xacu', 0.95), SV(181.4, -11.8, 'sau', 0.85),
    SV(219.4, -8.8, 'phuong', 1.4), SV(222.4, -11.5, 'caynon', 1), SV(232.1, -12.3, 'sau', 0.8), SV(243.7, -8.6, 'sau', 0.8), SV(257.8, -8, 'xacu', 1.8), SV(265.4, -7.5, 'xacu', 1.2), SV(279, -8, 'sau', 0.8), SV(288, -7.2, 'xacu', 1.7), SV(292.4, -7, 'xacu', 1.6), SV(311, -8.4, 'xacu', 1), SV(329, -9.4, 'sau', 0.8), SV(335.4, -5.6, 'sau', 0.75), [364.1, -4.5, 'sau', 0.85], [369.2, -4.2, 'sau', 0.8], [374.6, -4.4, 'xacu', 1.6],
    // the few trees of the yard
    [313, 5, 'xacu', 1.1], [325, 7.5, 'xacu', 1.1], [336.8, 8.8, 'phuong', 1],
  ],
  palms: [],
};
