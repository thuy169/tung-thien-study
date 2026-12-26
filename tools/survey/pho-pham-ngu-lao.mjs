// Phố Phạm Ngũ Lão, east side of the old citadel, both sides, noted by eye in Street View (Google car, May 2026; second survey, December 2026).
// Only what was seen is written down; no picture is copied. s = metres from the corner with Phố Nguyễn Thái Học, e = metres to the side, + = left (the moat), - = right (houses).
// line = middle of the street (© OpenStreetMap contributors); on satellite pictures the carriageway lies about 1.5 m nearer to the moat north of Phố Phùng Khắc Khoan: MID.
// Chợ Nghệ (s 10-151) stands in zz-landmarks.mjs, telecom office and bank (s 176-263) in zz-sites.mjs. OpenStreetMap has fewer and wider houses than the street:
// all fronts from s 263 on are written here, measured from pairs of pictures 10 m apart, and the mapped outlines go.
import { cabinet, globeLamp, transformer } from '../survey-kit.mjs';
const at = (T, s) => { for (let i = 1; i < T.length; i++) if (s <= T[i][0]) return T[i - 1][1] + (T[i][1] - T[i - 1][1]) * (s - T[i - 1][0]) / (T[i][0] - T[i - 1][0]); return T.at(-1)[1]; }, r2 = (v) => +v.toFixed(2);
const MID = [[0, 0], [172, 0], [196, 1.5], [260, 1.5], [280, 1], [318, 1], [342, 0.2], [364, 0]];
// the moat balustrade of the game, metres left of the line; KERB = where the kerb of the moat side stands in the pictures
const RAIL = [[0, 7], [20, 8], [40, 8.9], [60, 9.9], [80, 10.8], [100, 11.7], [120, 12.7], [140, 11.5], [160, 9.8], [180, 10], [200, 13.9], [220, 17.7], [240, 16.6], [260, 15], [280, 13.4], [300, 11.8], [320, 10.2], [340, 8.7], [352, 8.7]];
const KERB = [[0, 3.4], [140, 3.4], [178, 6.7], [197, 6.5], [218, 7.9], [259, 6.9], [280, 5.2], [300, 4.3], [320, 4], [340, 2.5], [364, 2.5]];
const HALF = 5, moat = (s, d) => r2(at(MID, s) + HALF + d), house = (s, d) => r2(at(MID, s) - HALF - d), bank = (s, d) => r2(at(RAIL, s) - d);      // d metres behind the moat kerb / behind the house kerb / before the balustrade
const run = (a, b, step) => Array.from({ length: Math.floor((b - a) / step) + 1 }, (_, i) => a + i * step);
// what the pictures show on the moat side, from their frame to that of the map: same distance from the kerb, never past the balustrade
const M = (s, e, ...r) => [s, Math.min(moat(s, Math.max(0.6, e - at(KERB, s))), bank(s, 0.7)), ...r];
const bench = (s) => [[s, bank(s, 0.9), 0.75, 0.2, 0.38, 0.47, '#c9c8c2', 1], [s - 0.5, bank(s, 0.9), 0.07, 0.17, 0, 0.38, '#b2b1ab', 0], [s + 0.5, bank(s, 0.9), 0.07, 0.17, 0, 0.38, '#b2b1ab', 0]];
const BLUE = ['s', '#4f78b8', 1.5], CREAM = '#e6d9b4', WHITE = '#eceae4', IRON = '#3a3a3c', CAGE = ['bars', '#8d9496'];
export default {
  name: 'Phố Phạm Ngũ Lão', len: 364, width: 10, shift: MID, reach: 20,
  line: [[21.1370076,105.5054655],[21.1371845,105.5056043],[21.1382493,105.5064339],[21.1396966,105.506956],[21.1399034,105.5070303]],
  pavement: 'stone',
  // grey stone slabs over the whole width: before the market, before the bank, before the houses, and from the moat kerb to the balustrade
  slabs: [[4, 150, -14, -5.2], [150, 162, -12, -5.2], [176, 264, -12.4, -3.8], ...run(264, 354, 10).map(s => [s, Math.min(s + 10, 363), -9.6, house(s + 5, 0.2)]),
    ...run(6, 156, 10).map(s => [s, s + 10, moat(s + 5, 0.2), bank(s + 5, 0.2)]), ...run(186, 346, 10).map(s => [s, Math.min(s + 10, 352), moat(s + 5, 0.2), bank(s + 5, 0.2)])],
  clear: [[199, 217, -16, -1]],
  drop: [[263, 364.5, -26, -8], [324, 330, -28, -25.9]],
  zone: [[4, 364, -26, -6]],
  pave: [],
  // narrow strip with a red and white kerb in the middle, only beside the bank; a gap for the crossing
  med: [[198, 216, 1.6, 1.4, { shut: 1, head: [0, 0] }], [219.8, 235, 1.6, 1.4, { shut: 1, head: [0, 0] }]],
  rows: [
    // yellow corner house with cages on its balconies; gold shop; brick red gold shop; spa under a white board; shop with blue grilles; mattresses; pharmacy; old house with a loggia
    { e: -8.6, d: 13, list: [
      [263.8, 267.9, 3, '#e2c46a', 'f', 'x', 'b', [19, 1.1, '#c8302b', '#f0d23a'], 0, 0, { rail: CAGE, flank: ['w', '#e2c46a'], pots: 5, vine: 2, top: 'bars' }],
      [268, 272.3, 4, '#c9b48c', 'm', 'g', 'b', [[19, 0.9, '#e8c832', '#24408a'], [19, 2.2, '#e8c832', '#c8302b', 0.6, 0.72, 0.92]], BLUE, 0, { rail: CAGE, room: 'desk' }],
      [272.4, 276, 4, '#a8452f', 't', ['u', '#9a9d9c'], 'n', [19, 1.3, '#c8203a', '#f0d23a'], 0, 0, { rail: ['bars', '#8a5a34'], h: [3.7, 3.3] }],
      [276.1, 278.4, 3, '#e4e2da', 'f', ['a', '#e8dcb8'], 'n', [[32, 1.1, '#e8e0cc', '#c9a03a'], [32, 3.6, '#f2f2ee', '#3a3a3c', 4.6]], 0, 0, { top: CAGE, hut: 1 }],
      [278.5, 280.7, 4, '#dfe6e6', 'f', 'o', 'b', -1, BLUE, 0, { rail: ['bars', '#7fa6b8'], pots: 4, room: 'goods' }], [280.8, 283.1, 3, '#cfc6b0', 't', 'o', 'b', [68, 0.9, '#e4dccc', '#c8302b'], 0, 0, { rail: 'posts', vine: 2, room: 'goods' }],
      [283.2, 289.2, 3, '#e4cf98', 'f', ['a', '#b9b2a0'], 'w', [[3, 1.6, '#e8921f', '#5a2a1c'], [3, 1.1, '#e9e4d6', '#c86a1f', 3]], 0, 0, { h: [4.4, 3.4] }], [289.3, 292.2, 3, '#c4b393', ['m', '#8a3a34'], 'd', 'b', [85, 0.8, '#e8d832', '#b3231c'], 0, 0, { rail: 'posts', vine: 1, flank: ['n', '#99968d'] }],
    ] },
    // stall with a green sheet roof and a blue curtain; pink toy shop, glass between pink bands
    { e: -8.8, d: 12, list: [
      [292.4, 298.3, 1, '#b9b4a4', 'l', 'o', 'n', [70, 0.8, '#e8d832', '#24408a', 2.2], ['s', '#3f68b4', 1.2], 0, { room: 'goods', h: [3.2, 3] }],
      [298.5, 303.4, 3, '#e79ab4', 'f', 'g', 'g', [[111, 1.7, '#e57fa4', '#ffffff'], [111, 0.9, '#e57fa4', '#ffffff', 7.6], [111, 0.9, '#e57fa4', '#ffffff', 10.45]], 0, 0, { h: [4.2, 3.6], room: 'goods' }],
      [303.5, 306, 4, WHITE, 'm', 'g', 'b', [32, 1.3, '#e2502c', '#ffffff'], 0, 0, { rail: 'posts', room: 'salon' }], [306.1, 308.4, 4, '#d8a468', 'm', ['a', '#c9c6bc'], 'b', [106, 1, '#2a2a2c', '#ffffff'], 0, 0, { rail: 'posts' }],
      [308.5, 313, 5, '#d3d7da', 'm', ['x', '#d9d0bc'], 'b', [[106, 1.7, '#1d1c1c', '#ffffff', 3.1, 0, 0.32], [51, 2, '#f2f4f4', '#c8302b', 3.1, 0.34, 1]], 0, 0, { rail: ['bars', '#8d9496'] }],
      [313.1, 316.2, 3, '#a9b4bc', 'm', 'e', 'b', [85, 0.9, '#e8d832', '#24408a'], 0, 0, { rail: ['posts', '#a8452f'], ad: [[4.4, 4, '#a596b8', 0.12, 0.85]], pots: 8 }],
    ] },
    // herbs behind a striped curtain, fruit wholesaler with a loggia, low green flower shop, fried chicken, motorcycle parts twice
    { e: -9.2, d: 12, list: [
      [316.3, 319.6, 2, '#c9d4d6', 'f', 'o', ['w', '#2e3e48'], [[85, 0.9, '#e8d832', '#b3231c'], [85, 1.3, '#f2f2ee', '#b3231c', 4.6, 0.3, 0.85]], ['s', '#6f86a8', 1.3], 0, { h: [3.8, 3.9], ad: [[7.1, 0.5, '#e6d23a', 0, 1]] }],
      [319.7, 322.6, 2, '#d9cdb0', 'f', ['x', '#b9b4a6'], 'b', [56, 1, '#eceae4', '#c8302b'], 0, 0, { top: 'posts', h: [3.8, 3.7] }],
      [322.7, 327.9, 1, '#2f8f86', 'f', 'g', 'n', [[17, 2.6, '#2f8f86', '#dfeee8', 3.4], [105, 0.6, '#1f6f68', '#ffffff', 2.8]], 0, 0, { room: 'flowers', h: [5.2, 3], pots: 2 }],
      [328, 333.2, 5, '#dcdcd8', 'f', ['x', '#b3a48e'], 'b', [[41, 1.8, '#1d1c1c', '#f0d23a', 3.9], [41, 0.7, '#c8203a', '#ffffff', 3.1]], 0, 0, { rail: 'wall', pots: 9 }],
      [333.3, 335.7, 3, '#cfcdc4', 'f', 'u', 'n', [[8, 1.7, '#24509a', '#ffffff', 4], [8, 0.7, '#c8302b', '#ffffff', 3.2]], 0, 0, { ad: [[6, 4.4, '#3f6a4c', 0, 1]], room: 'garage' }],
      [335.8, 338.3, 3, '#cbc3b0', 'm', 'o', ['w', '#4a4038'], [[8, 0.8, '#eceae4', '#c8302b', 3.4], [8, 0.8, '#e8d832', '#24408a', 2.3]], BLUE, 0, { room: 'garage' }],
    ] },
    // terracotta house with columns and flowers, dental lab under a lean-to, motor oil, helmets, white corner house with stone balusters
    { e: -9.6, d: 12, list: [
      [338.4, 343, 3, '#c98a5c', 'f', ['a', '#7a4a32'], 'b', -1, ['s', '#4f78b8', 1.8], 0, { rail: ['posts', '#d9a878'], bal: ['r', 1.1], pots: 10, vine: 3, h: [3.9, 3.5] }], [343.1, 345.2, 1, '#b9a88a', 'l', 'd', 'n', [20, 0.9, '#e8d832', '#24408a'], 0, 0, { low: '#5a3428', h: [3, 2.6] }],
      [345.3, 348.2, 3, WHITE, 'f', 'o', 'w', [[8, 1.4, '#e4e2dc', '#c8302b', 4], [47, 1.1, '#c8281f', '#f0d23a', 5.5, 0.25, 0.95]], BLUE, 0, { room: 'garage' }], [348.3, 351, 4, '#dfe0dc', 'f', 'o', 'l', [47, 1.7, '#eceae4', '#c8302b', 3.9], BLUE, 0, { room: 'garage' }],
      [351.1, 353.6, 4, '#d9d2bc', 'f', 'o', 'b', [104, 0.8, '#e8d832', '#b3231c'], ['s', '#3f68b4', 1.6], 0, { rail: ['bars', IRON], pots: 4, room: 'goods' }], [353.7, 354.9, 5, '#c9d0cc', 'f', 'd', 'w', -1, 0],
      [355, 358.7, 4, CREAM, 'f', 'o', 'b', [47, 1.5, '#e8a12a', '#c8302b'], BLUE, 0, { rail: ['bars', '#e6e4dc'], bal: ['r', 1.2], room: 'goods' }],
    ] },
    { e: -9.6, d: 9, list: [[358.8, 363.4, 4, CREAM, 'm', ['a', '#b9ae96'], 'b', -1, 0, 0, { rail: 'posts', pots: 5, ad: [[5.4, 2, '#c8203a', 0.3, 0.7]], flank: ['w', CREAM] }]] },
  ],
  known: [],
  boxes: [
    // transformer on two poles and the big cabinet on its brick foot beside the market
    ...transformer(130, -7.9), [133.4, -8, 1.9, 0.8, 0, 0.4, '#a5583f', 1], [133.4, -8, 1.85, 0.75, 0.4, 2.1, '#d3d5d0', 1], [133.4, -8, 1.95, 0.85, 2.1, 2.25, '#b9bcb8', 0],
    // teal cash kiosk and blue parasol at the side of the corner house, wooden bench, grey cabinets
    [263.1, -11.6, 0.9, 1.7, 0, 2.7, '#dfe9ec', 1], [263.05, -11.6, 0.97, 1.76, 2.7, 3.7, '#1f7f86', 0], [263.05, -11.6, 0.97, 1.76, 0, 0.35, '#1f7f86', 0], [262.3, -17.2, 0.04, 0.04, 0, 2.3, '#8f9498', 0], [262.3, -17.2, 1.2, 1.2, 2.2, 2.35, '#2f4f8a', 0], [262.3, -17.2, 0.7, 0.7, 2.35, 2.6, '#2f4f8a', 0],
    [266.6, -7.7, 0.9, 0.2, 0.4, 0.47, '#a8763f', 1], [266.6, -8, 0.9, 0.04, 0.62, 0.85, '#a8763f', 0], ...[265.9, 267.3].map(s => [s, -7.8, 0.05, 0.2, 0, 0.42, '#8a5f34', 0]),
    ...[[265.2, 0.7], [298.4, 0.8], [333, 0.7]].flatMap(([s, d]) => cabinet(s, house(s, d), '#c4c2ba')), ...cabinet(200.6, bank(200.6, 1), '#b9b6ac'),
    // big pots before the flower shop
    ...[323.2, 327.3].flatMap(s => [[s, -8.7, 0.3, 0.3, 0, 0.5, '#5a7a8a', 1]]),
    // benches and classic lamps by the balustrade
    ...[73.3, 108.6, 268, 324].flatMap(bench), ...[60, 96, 129, 155.7, 197.5, 232, 263.3, 294, 325.8, 350].flatMap(s => globeLamp(s, bank(s, 1.3), 3.6, '#2c4a3f')),
  ],
  fence: [],
  trees: { size: 0.95, rows: [], gaps: [] },
  // every tree as seen; the row nearest to the balustrade is drawn by the citadel (client/js/citadel.js)
  plants: [
    // before the market: royal palms and round trees by turns
    ...[[30, 'bang', 0.7], [38, 'bang', 0.7], [44, 'cauvua', 0.95], [49.5, 'bang', 0.7], [55.7, 'bang', 0.7], [62.4, 'bang', 0.75], [75.5, 'cauvua', 1], [84.9, 'sau', 0.6], [91.9, 'sau', 0.65], [99.5, 'cauvua', 1], [105.4, 'sau', 0.75], [113.7, 'sau', 0.7], [120.4, 'cauvua', 1]].map(([s, k, z]) => [s, house(s, 1.9), k, z]),
    [136.3, house(136, 1.3), 'sau', 1.1], [145.7, -9, 'sau', 0.75], [148.2, -7, 'sau', 0.95], [153.7, -6.9, 'sau', 0.75], [148.4, -15, 'sau', 0.75], [159, -13, 'sau', 0.75], [160, -16, 'sau', 0.75], [222, -9.4, 'sau', 0.6],
    // before the houses
    [274.4, house(274, 0.6), 'xoai', 0.6], [283.1, house(283, 0.6), 'bang', 0.75], [286.7, house(287, 0.6), 'bang', 0.7], [323.3, house(323, 1.6), 'phuong', 1.15], [335.6, house(335, 0.8), 'xacu', 0.9], [347.8, house(348, 1.2), 'bang', 0.95], [354.2, house(354, 1), 'sau', 0.9], [358.6, house(358, 1), 'xoai', 0.65], [362.7, house(362, 1), 'xoai', 0.65],
    [323.2, -8.7, 'cauvang', 0.45], [327.3, -8.7, 'cauvang', 0.45],
    // moat side: palms and big trees along the kerb, willows and bushes near the balustrade
    ...[[18, 3.8, 'cauvua', 0.95], [27, 3.8, 'xacu', 1], [38.1, 4.9, 'xacu', 1], [49.5, 4.2, 'cauvua', 1], [59.8, 4.2, 'phuong', 1.2], [63.5, 4, 'cauvua', 1.05], [70, 4, 'cauvua', 1], [90.2, 4.4, 'cauvua', 1], [110.9, 4.7, 'sau', 0.55], [130.7, 4.5, 'sau', 1.1], [134.8, 4.6, 'sau', 1.1], [139.7, 5.3, 'xacu', 1.5], [149.8, 5.3, 'sau', 1.1], [154.7, 4.7, 'sau', 1],
      [178.7, 8, 'xacu', 1.2], [185, 7.7, 'sau', 1], [194, 7.7, 'sau', 1], [203.6, 9.4, 'sau', 1], [210.4, 10, 'xacu', 1.1], [222.7, 9.6, 'sau', 1], [231, 8.8, 'sau', 0.6], [240.6, 17, 'xacu', 1.1], [247.3, 14, 'xacu', 1.1], [255.4, 10.6, 'bang', 1.2], [259.2, 14, 'sau', 0.95], [263.4, 10.3, 'sau', 0.65], [268.5, 7.9, 'banglang', 1.15], [272.4, 11.1, 'xacu', 1.1],
      [278.1, 6.5, 'sau', 0.95], [282.2, 6.4, 'sau', 1], [287.8, 8.9, 'xacu', 1.1], [292, 6.2, 'xacu', 1.1], [296.1, 8.6, 'sau', 1], [305.1, 7.5, 'sau', 0.95], [315.6, 6.8, 'xacu', 1.1], [318.3, 6.5, 'phuong', 1.05], [336.1, 4.8, 'da', 1.15], [346.2, 4.5, 'sau', 0.75], [354.6, 5.6, 'sau', 0.9]].map(r => M(...r)),
    ...[60, 75.9, 81, 87.3, 92.6, 98.5, 109.6, 116, 265, 273, 289, 327].map((s, i) => [s, bank(s, 0.9), i % 3 ? 'tre' : 'bui', i % 3 ? 0.4 : 0.8]), [207.9, 13.2, 'xacu', 1], [219.5, 16.5, 'xacu', 1], [236.4, 16, 'xacu', 1],
  ],
  palms: [],
};
