// Phố Phan Chu Trinh, west side of the old citadel, both sides, noted by eye in Street View (Google car, May 2026; second survey, December 2026).
// Only what was seen is written down; no picture is copied. s = metres from the corner with Phố Nguyễn Thái Học, e = metres to the side, + = left (outer side), - = right (the moat).
// line = middle of the street (© OpenStreetMap contributors). On satellite pictures the carriageway lies 2-3 m nearer to the moat than the mapped line: MID.
// The culture centre with its square (s 200-345) stands in zz-sites.mjs. Order and widths of the houses are certain, positions good to 2-3 m (the car's own positions differ from the map by up to 3 m south of s 65).
import { cabinet, globeLamp, wall, rails, gate } from '../survey-kit.mjs';
const at = (T, s) => { for (let i = 1; i < T.length; i++) if (s <= T[i][0]) return T[i - 1][1] + (T[i][1] - T[i - 1][1]) * (s - T[i - 1][0]) / (T[i][0] - T[i - 1][0]); return T.at(-1)[1]; }, r2 = (v) => +v.toFixed(2);
const MID = [[0, 0], [6, 0], [26, -2.5], [384, -2.5], [406, 0], [413, 0]];
// the moat balustrade of the game; kerb and balustrade of the pictures (metres right of the line)
const RAIL = [[6, 12.6], [20, 11.8], [40, 14], [60, 16.2], [80, 18.4], [100, 20.6], [120, 22.6], [140, 24.6], [160, 21.6], [180, 15.7], [200, 15.5], [220, 13.8], [240, 17.9], [260, 21.5], [280, 20.6], [300, 19], [320, 17.4], [340, 15.9], [360, 14.3], [380, 12.7], [394, 12.7]];
const KERB = [[14, 5.1], [35, 4], [66, 5.1], [97, 6.4], [118, 7.1], [148, 7.8], [169, 7.6], [201, 8.2], [262, 7.8], [293, 6.8], [313, 6.3], [334, 5.6], [364, 4.5], [394, 4.5]];
const BANK = [[14, 9.5], [35, 9.3], [66, 11.4], [97, 15.2], [118, 17.9], [148, 19.2], [169, 11.8], [201, 12.5], [262, 17.3], [293, 15.3], [313, 13.2], [334, 11.4], [364, 8.8], [394, 8.6]];
const HALF = 4.4, moat = (s, d) => r2(at(MID, s) - HALF - d), bank = (s, d) => r2(-at(RAIL, s) + d);      // d metres behind the moat kerb / before the balustrade
const run = (a, b, step) => Array.from({ length: Math.floor((b - a) / step) + 1 }, (_, i) => a + i * step);
// moat side from the frame of the pictures to that of the map: along the kerb the same distance from it, farther in the same share of the way to the balustrade
const M = (s, e, ...r) => { const t = -e - at(KERB, s), w = at(BANK, s) - at(KERB, s), a = s < 60 ? s - 3 : s < 90 ? s - (90 - s) / 10 : s; return [r2(a), t < 2.6 ? moat(a, Math.max(0.6, t)) : r2(moat(a, 0) + (bank(a, 0.8) - moat(a, 0)) * Math.min(1, t / w)), ...r]; };
const bench = (s) => [[s, bank(s, 0.9), 0.75, 0.2, 0.38, 0.47, '#c9c8c2', 1], [s - 0.5, bank(s, 0.9), 0.07, 0.17, 0, 0.38, '#b2b1ab', 0], [s + 0.5, bank(s, 0.9), 0.07, 0.17, 0, 0.38, '#b2b1ab', 0]];
const BLUE = ['s', '#4f78b8', 1.5], IRON = '#2f3033', CREAM = '#e8dcbc';
export default {
  name: 'Phố Phan Chu Trinh', len: 413, width: 8.8, shift: MID, reach: 13,
  line: [[21.1383668,105.5018112],[21.1393208,105.5021599],[21.1396919,105.5023004],[21.140063,105.502441],[21.1416193,105.5036559]],
  pavement: 'stone',
  // grey stone slabs on both sides; the square of the culture centre as before; red brick setts only before the last houses
  slabs: [[203, 346.4, 2, 7.3], [14, 110, 2, 6.3], [114, 197, 2, 6.4], [2, 14.6, 5, 15.5], ...run(10, 380, 10).map(s => [s, s + 10, bank(s + 5, 0.3), moat(s + 5, 0.2)])], clear: [[207, 347, 1, 16]],
  drop: [[370.6, 371.4, 8.5, 10.2], [365, 368, 13, 15], [370, 409, 8.5, 15]],
  zone: [[-2, 413, 5, 24]],
  pave: [[31, 33.6, 6.4, 20], [41, 44, 6.4, 21], [94.5, 96, 6.4, 20], [346, 356.8, 2, 9.2], [357, 361, 5, 24], [361, 412, 2, 7]],
  rows: [
    // long yellow public building with a red roof beyond the square of Phố Nguyễn Thái Học, as in the picture of the owner's list (visitor's picture, December 2023; its place is only good to 10-15 m). In May 2026 a building site lies there behind the orange wall.
    { e: 32, d: 9, at: 1, list: [
      [-46, -40.1, 2, '#ecd08a', 'f', 'n', ['w', '#6a4028'], -1, 0], [-40, -21.1, 2, '#ecc878', ['h', '#a8443c'], ['d', '#8a5a34'], ['w', '#6a4028'], -1, 0, 0, { h: [3.7, 3.6], flank: ['w', '#ecc878'] }], [-21, -14.1, 3, '#f0d890', 'f', 'g', 'b', -1, 0, 0, { rail: 'wall', flank: ['w', '#f0d890'] }], [-14, -5, 2, '#ecc878', 'f', 'n', ['w', '#6a4028'], -1, 0, 0, { h: [3.7, 3.6] }],
    ] },
    { e: 6.4, d: 13, list: [
      // black clothes shop with dolls in front, dark red coffee house under a steel frame
      [31, 33.4, 1, '#e8e6e1', 'f', 'o', 'n', [[6, 2.2, '#161515', '#e8e0c0', 3.2], [6, 0.6, '#161515', '#e8c04a', 2.6]], 0, 0, { room: 'clothes', h: [5.2, 3] }], [48.1, 52.7, 1, '#8f1f22', 'f', 'g', 'n', [2, 1.4, '#4a2f22', '#f2f0ea'], 0, 0, { room: 'cafe', top: ['bars', IRON], h: [4.2, 3] }],
      [65.7, 68.4, 2, '#efe8d8', 'g', 'g', ['w', '#6a4028'], [106, 2, '#f3f4ef', '#c9a03a'], 0, 0, { gab: ['#efe8d8', 1], ac: 1, room: 'salon', h: [3.6, 3.6] }], [71.7, 74.5, 2, '#a9cbe2', 'g', 'o', ['w', '#6a4028'], [39, 0.9, '#d8405a', '#f0d23a', 2.4], BLUE, 0, { gab: ['#a9cbe2', 1], h: [4.4, 3.5] }],
      [79, 81.4, 3, '#a5643f', 'g', ['d', '#3f8a56'], ['b', '#4a3020'], [[62, 1.6, '#f2f2ee', '#24509a']], ['p', '#b8463a', 1], 0, { rail: ['bars', IRON], gab: ['#a5643f', 1] }], [88.2, 90.6, 4, '#eceeee', 'f', 'g', 'b', -1, BLUE, 0, { rail: ['bars', IRON] }],
    ] },
    // old one-storey house with a tiled roof and blue-green shutters, right at the pavement
    { e: 4.9, d: 6.5, list: [[363.7, 372, 1, '#d9b85e', ['t', '#8f5a42'], 'n', 'n', -1, 0, 0, { h: [3.1, 3] }]] },
    // the last houses before Phố Phùng Hưng, measured from three standpoints (the mapped outlines lie 2.5 to 3.5 m too far north): grey house, white and blue one, yellow one with green shutters and a loggia, white shed with two green folding doors, yellow house with grilles, drinks shop under two red boards
    { e: 7.8, d: 7, list: [
      [372.1, 375.3, 2, '#b3b0b4', 'f', 'g', ['b', '#6a4028'], -1, ['s', '#4f78b8', 1.7], 0, { rail: 'posts', room: 'goods', flank: ['n', '#a9a59a'] }], [375.4, 379, 2, '#e4d9ba', 'm', 'd', 'w', -1, ['s', '#3a4a78', 1.4], 0, { pots: 2 }], [379.1, 382.5, 3, '#dfe0da', 'f', ['d', '#b9bab4'], 'b', -1, 0, 0, { rail: ['bars', '#4f78b8'] }],
      [382.6, 387.2, 2, '#e3c36a', 'f', 'g', ['b', '#3f7a68'], -1, ['s', '#4f9a78', 1], 0, { rail: ['bars', '#6a5a3a'], room: 'desk', pots: 3, flank: ['n', '#d9d2c0'] }], [388.1, 392.7, 1, '#e9e9e4', ['c', '#6f9a86'], ['a', '#3f7a56'], 'n', -1, 0, 0, { flank: ['n', '#dfe0dc'] }],
      [392.8, 398.2, 2, '#dcbc6a', 'f', ['a', '#6f665a'], 'w', -1, 0, 0, { flank: ['n', '#d9c48c'] }],
    ] },
    { e: 7.9, d: 4, list: [[398.3, 402.5, 2, '#d9b848', 'f', 'g', 'b', [[101, 1.7, '#c8203a', '#ffffff', 3], [101, 1.4, '#c8203a', '#f0d23a', 4.8]], 0, 0, { low: '#c8203a', room: 'cafe', h: [3.4, 3.6] }]] },
    // old yellow one-storey house behind the railings, its tiled roof looks over them; long yellow office of two storeys at the back of the yard
    { e: 12.4, d: 8, list: [[146, 178, 1, '#cdb27a', 't', 'd', 's', -1, 0]] },
  ],
  known: [
    [17.5, 1, 2, '#a9cf3a', 'f', ['a', '#6f7274'], 'w', [109, 2, '#eef2ea', '#2f7a3a'], 0], [21.9, 1, 4, '#ddd2b8', 'm', 'x', 'b', [78, 2, '#221f1c', '#e8c04a'], 0, 0, { rail: 'posts' }], [25.7, 1, 3, '#dccba4', 'f', 'x', ['w', '#6a4028'], [[10, 1.3, '#f4f1ea', '#c8302b'], [10, 0.5, '#e8c02a', '#24408a', 2.3]], 0, 0, { ad: [[4.4, 1.8, IRON, 0, 1]] }],
    [29.1, 1, 4, '#c4ccd4', 'f', 'u', 'b', [[70, 2.4, '#eceae4', '#c8302b', 4], [70, 0.6, '#e8c02a', '#24408a', 2.6]], 0, 0, { rail: ['bars', '#e6e6e2'], room: 'desk' }],
    [35.6, 1, 2, '#e4d6b0', 'f', ['a', '#9a9c98'], 'b', -1, 0, 0, { rail: 'posts', bal: ['r', 1], pots: 4 }], [39.1, 1, 2, '#e4d6b0', 'f', 'g', ['b', '#4a3020'], [10, 1.3, '#4a4c4a', '#e6e0c8'], 0, 0, { rail: 'posts', top: 'posts', low: '#d9cdb0', room: 'cafe', flank: ['n', '#d9c89c'] }],
    [46, 1, 3, '#d9b04a', 'm', 'o', 'b', [32, 1.7, '#3fb39a', '#1d5a4a'], 0, 0, { low: '#2f7a4a', pots: 5, room: 'salon', flank: ['n', '#a9a79c'] }], [54.6, 1, 4, '#cfcabc', 'f', 'g', 'b', [113, 2, '#f0b92e', '#6a3a20'], 0, 0, { low: '#e8b82e', rail: 'posts', room: 'clothes' }],
    [57.7, 1, 4, '#e6cf8a', 'f', ['a', IRON], 'b', -1, 0, 0, { rail: 'posts', bal: ['r', 1], vine: 2, pots: 4 }], [60.7, 1, 4, '#dfe8ec', 'f', ['a', '#b9bdbc'], ['b', '#6a4028'], -1, 0, 0, { rail: 'posts', bal: ['r', 1], vine: 2, pots: 3 }],
    [63.9, 1, 4, '#6f665e', 'm', ['x', '#b3aca0'], ['b', '#cfae84'], -1, 0, 0, { rail: ['bars', '#b9bdbc'], pots: 2 }], [70.1, 1, 4, '#9a3f32', 'm', 'g', ['b', '#4a3020'], [112, 1.7, '#1d1a18', '#e8d23a'], ['s', '#8f9294', 1.6], 0, { rail: 'posts', hut: 1, ac: 1 }],
    [76.7, 1, 5, '#eceae5', 'm', 'g', ['b', IRON], [2, 1.1, '#f4f2ec', '#1d1c1c'], ['s', '#3f5f98', 1.6], 0, { rail: ['bars', IRON], room: 'cafe', flank: ['n', '#e4e2dc'] }], [83.4, 1, 4, '#e0b48c', 't', ['a', '#8f9294'], ['b', '#4a3020'], -1, BLUE, 0, { rail: 'posts', bal: ['r', 1], pots: 5 }],
    [86.6, 1, 3, '#a9b4bc', 'f', 'g', ['b', '#4a3020'], [2, 0.8, '#4a5c50'], 0, 0, { rail: 'posts', bal: ['r', 1] }], [92.5, 1, 3, '#dfc05a', 'f', 'o', ['b', '#4a3020'], [9, 1.5, '#e4e8e0', '#2f7a3a'], 0, 0, { rail: 'posts', low: '#6a2a24', room: 'goods' }],
    [102.2, 1, 4, '#a5a297', 'f', ['a', '#c4b48a'], 'w', -1, 0, 0, { rail: 'wall', flank: ['w', '#a5a297'] }], [116.7, 1, 2, '#cfa24e', 't', 'd', 'w', -1, 0], [181.8, 1, 2, '#b59a5c', 'f', 'd', 'w', -1, 0],
    [350.9, 1, 1, '#e2c46a', 'f', 'd', ['w', '#4a4c4a'], -1, 0], 
  ],
  boxes: [
    // orange wall with pillars and pale panels behind the trees south of the corner (runs at 18 degrees to this street)
    [-19.6, 24.4, 19.5, 0.14, 0, 2.6, '#d98a4a', 1, 18], [-19.6, 24.4, 19.6, 0.24, 2.6, 2.74, '#e6b27a', 0, 18], ...Array.from({ length: 12 }, (_, i) => { const k = -19 + i * 3.45; return [-19.6 + k * 0.951, 24.4 - k * 0.309, 0.28, 0.3, 0, 2.95, '#e0975a', 1, 18]; }),
    // notice board on a red-brick foot at the corner
    [10.4, 5.6, 1.5, 0.22, 0, 0.7, '#8f4034', 1], [10.4, 5.6, 1.45, 0.06, 0.7, 2.2, '#2f5fa8', 1], [10.4, 5.53, 1.3, 0.02, 0.82, 2.08, '#e9ecee', 0],
    // ochre wall with a tiled coping and pillars; low wall with railings between ochre pillars; gate of the parking yard under a blue board; dark red board on a foot
    ...wall(114.4, 125, 6.5, 2, '#c9a352', '#8f6a4a'), ...[114.6, 118, 121.5, 124.9].map(s => [s, 6.45, 0.2, 0.22, 0, 2.15, '#c4a05a', 1]), ...rails(125.2, 134.8, 6.6, { post: '#cdb27a', plinth: '#b9a06a', step: 3.2, h: 2 }),
    ...gate(135.2, 140.6, 6.6, { post: '#2f3033', leaf: '#23242a', open: false, h: 2.6 }), [137.9, 6.2, 2.9, 0.06, 3.0, 3.75, '#24408a', 0], [137.9, 6.13, 2.5, 0.02, 3.2, 3.55, '#e9ecee', 0], ...[135.2, 140.6].map(s => [s, 6.25, 0.06, 0.06, 0, 3.8, '#6a6c70', 1]), [142.6, 6.2, 1.25, 0.12, 0.3, 2, '#6f2a26', 1], [142.6, 6.2, 1.35, 0.2, 0, 0.3, '#8a8f92', 1],
    // railings with pale sheets behind them, then a plain ochre wall round the corner, a house right behind it
    ...rails(144.4, 175.8, 6.6, { post: '#cdb27a', plinth: '#b3a27a', bar: '#c9b27e', step: 2.6, h: 2.1 }), ...run(157, 175, 2.6).map(s => [s, 6.72, 1.2, 0.02, 0.6, 2, '#c4b083', 0]), ...wall(175.9, 196.6, 5.9, 2.2, '#bfa05c', '#8f8468'), ...run(176, 196, 3.4).map(s => [s, 5.85, 0.2, 0.2, 0, 2.3, '#b3955a', 1]),
    // old tiled house: window with two shutters, door of four boards, small shutter, all blue-green
    ...[[366.7, 367.3, 0.9, 2.2], [367.6, 368.2, 0.9, 2.2], [368.4, 369.05, 0.1, 2.25], [369.12, 369.8, 0.1, 2.25], [370.3, 371.1, 1, 2.2]].map(([a, b, y0, y1]) => [(a + b) / 2, 4.85, (b - a) / 2, 0.05, y0, y1, '#7fa694', 0]), [367.45, 4.85, 0.14, 0.05, 0.9, 2.2, '#2a2a28', 0],
    // planter wall beside the lane next to the old tiled house
    [356.3, 14, 0.18, 5, 0, 0.7, '#b9aa8a', 1], [355.9, 14, 0.25, 4.8, 0.7, 1.1, '#4f7f35', 0],
    // kerb planters round the two trees, grey cabinets, benches and classic lamps by the moat
    ...[379.6, 383.2].map(s => [s, 2.9, 0.6, 0.6, 0, 0.35, '#a9a59a', 1]), ...[16, 40.4, 78.6, 116, 357].flatMap(s => cabinet(s, 3, '#b9b6ac')), ...[92, 118, 151, 167, 239, 252, 266, 296, 336].flatMap(bench), ...[20, 44, 92, 141, 166.5, 192, 220, 245, 274, 305, 340, 372].flatMap(s => globeLamp(s, bank(s, 1.4), 3.6, '#2c4a3f')),
    // parasols of the drinks stall at the gate
    ...[[134, 4.6]].flatMap(([s, e]) => [[s, e, 0.03, 0.03, 0, 2.3, '#8f9498', 0], [s, e, 1.4, 1.4, 2.1, 2.22, '#8a7a8a', 0], [s, e, 0.8, 0.8, 2.22, 2.4, '#8a7a8a', 0]]),
  ],
  fence: [],
  trees: { size: 0.95, rows: [[5.2, 34, 225, 330]], gaps: [] },
  // every tree as seen; the row nearest to the balustrade is drawn by the citadel (client/js/citadel.js)
  plants: [
    // outer side
    [-37, 28, 'xacu', 0.8], [-31.5, 28.4, 'sau', 0.8], [-12, 28.6, 'phuong', 0.9], [-7, 27.8, 'xacu', 0.85],
    [10.6, 7.2, 'xacu', 0.95], [13, 9, 'xacu', 0.9], [33.6, 3.2, 'sau', 1], [40, 3.2, 'sau', 1], [52, 3.2, 'sau', 0.85], [99.6, 3.3, 'sau', 0.9], [104.7, 3, 'xacu', 1.1], [116.4, 5.4, 'sau', 0.9], [118.5, 9.5, 'xacu', 1], [122, 10, 'xacu', 1.1], [127.5, 3, 'xacu', 1.05], [132.3, 3.1, 'sau', 0.9], [128, 10, 'xacu', 1], [140, 11, 'xacu', 1], [145.9, 3, 'sau', 0.4], [150.6, 3, 'xoai', 0.75],
    [155.4, 3.1, 'phuong', 1.1], [161.3, 3, 'xacu', 0.9], [175.2, 3.4, 'xacu', 1.05], [180.6, 3.4, 'xacu', 0.95], [185.9, 3.8, 'xacu', 1], [193.2, 7.6, 'sau', 0.75], [196, 8, 'sau', 0.75], [190, 9, 'sau', 0.8], [160, 22, 'cauvua', 1.1], [168.5, 22, 'cauvua', 1.2],
    [342.5, 5, 'hoagiay', 1.6], [354.9, 4.4, 'banglang', 0.9], [379.6, 2.9, 'sau', 0.75], [383.2, 2.9, 'sau', 0.95], [398.5, 5.2, 'bang', 0.75], [404.6, 5.6, 'bang', 1.1],
    // moat side
    ...[[8.7, -10.2, 'xacu', 0.95], [13.5, -6.5, 'xacu', 1.2], [18.6, -6.3, 'xacu', 1.1], [24.7, -9.6, 'xacu', 1.1], [33.6, -6.9, 'sau', 0.85], [39.2, -5.8, 'xacu', 1.6], [50, -6, 'xacu', 1.2], [57.8, -9.2, 'xacu', 1], [63.5, -9.2, 'sau', 0.9], [68.5, -9.7, 'sau', 0.6], [73.6, -10, 'sau', 0.9], [82, -8, 'xacu', 1],
      [87.2, -12.1, 'xacu', 1.05], [93, -12.1, 'xacu', 1], [95.8, -8, 'sau', 0.9], [98.4, -12.4, 'sau', 0.95], [103.7, -13.2, 'xacu', 0.95], [115.8, -8.8, 'phuong', 1.35], [121.4, -9.3, 'phuong', 1.25], [118.1, -14.5, 'sau', 0.8], [107, -14.6, 'sau', 0.85], [128.5, -16, 'xacu', 0.95], [132.3, -15.8, 'xacu', 0.95],
      [140.6, -10, 'xacu', 1.1], [150.7, -8.8, 'xacu', 1.9], [147.4, -16.5, 'sau', 0.9], [152.2, -15.7, 'xacu', 0.95], [137.4, -16.5, 'sau', 0.85], [161.4, -11.2, 'xacu', 1.1], [166.4, -10.7, 'sau', 0.85], [171.1, -9.3, 'xacu', 1], [181, -10, 'xacu', 1.1],
      [190.8, -10, 'xacu', 1], [195.9, -10.2, 'xacu', 1.15], [203.8, -9.5, 'sau', 0.95], [212, -9.6, 'sau', 0.9], [222, -9.4, 'xacu', 1.1], [231, -11, 'sau', 0.9], [240, -9.6, 'xacu', 1.2], [251.8, -14.6, 'sau', 0.95], [260.1, -9.4, 'phuong', 1.35], [262.5, -14.8, 'sau', 0.75], [268, -14.6, 'sau', 0.95], [273.6, -14.6, 'xacu', 1],
      [283.6, -13, 'sau', 0.95], [289.2, -13.1, 'xacu', 1], [291.9, -8.2, 'sau', 0.75], [294.3, -12.9, 'sau', 0.9], [299.5, -12.6, 'xacu', 1], [309.1, -7.8, 'phuong', 1.5], [312.8, -11, 'sau', 0.95], [314.2, -7.5, 'sau', 0.6], [317.5, -11, 'sau', 0.95], [321.5, -8, 'phuong', 1.3], [327.2, -10, 'xacu', 0.95], [329.4, -7.1, 'phuong', 1.4], [332.1, -9.7, 'sau', 0.9], [334.5, -6.9, 'xacu', 1.1],
      [345, -7, 'xacu', 1], [356.5, -7.4, 'xacu', 1.1], [361.6, -7.1, 'sau', 0.95], [370, -6.8, 'xacu', 1], [384.6, -6.4, 'sau', 1], [391.5, -7.6, 'xacu', 1.1]].map(r => M(...r)),
  ],
  palms: [],
};
