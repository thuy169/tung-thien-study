// Phố Đinh Tiên Hoàng, from Phố Lê Lợi to Phố Phùng Hưng, both sides, noted by eye in Street View (Google car, May 2026, a stop every 10 m; survey of December 2026).
// Only what was seen is written down; no picture is copied. s = metres from the corner with Phố Lê Lợi, e = metres to the side, + = left (south), - = right (north).
// line = the street as mapped (© OpenStreetMap contributors). Street View and satellite pictures agree that the real street lies 2 m to the right of it as far as s 120,
// 1.3 m to the left between s 150 and 230 and 1.8 m to the right again after Đường Phú Hà: MID. All fronts are measured from pairs of pictures, the mapped outlines go.
// The corner houses of Phố Lê Lợi (s 6-18) and of Phố Phùng Hưng (s 312-322, and the back of the yellow one at s 301-311) stand in the files of those streets.
import { cabinet, gate, rails, globeLamp, wall } from '../survey-kit.mjs';
const MID = [[0, 0], [5, 0], [14, -2.1], [112, -2.1], [140, -0.4], [156, 0.9], [185, 1.3], [226, 1.2], [241, -0.6], [256, -1.9], [304, -1.8], [317, 0], [321, 0]];
const BLUE = ['s', '#3f68b4', 1.5], IRON = '#2a2a2c', CREAM = '#e6dcc0', WHITE = '#eceae6', GOLD = '#a98a52';
const bars = (a, b, e, h, col, y0 = 0.35, step = 0.2) => { const m = (a + b) / 2, l = (b - a) / 2, n = Math.round((b - a) / step); return [[m, e, l, 0.03, y0, y0 + 0.08, col, 1], [m, e, l, 0.03, h - 0.1, h, col, 1], ...Array.from({ length: n + 1 }, (_, i) => [+(a + (b - a) * i / n).toFixed(2), e, 0.03, 0.02, y0, h, col, 0])]; };
const TURN = -24;
const lantern = (s, e, y) => [[s, e, 0.24, 0.24, y, y + 0.42, '#c8202a', 4]];
export default {
  name: 'Phố Đinh Tiên Hoàng', len: 320, width: 7.2, shift: MID, reach: 13,
  line: [[21.143273,105.5055403],[21.1432995,105.5051508],[21.143326,105.5047613],[21.1432123,105.5041041],[21.1430403,105.5032489],[21.142723,105.5027902],[21.1426172,105.5026369]],
  pavement: 'terrazzo', slabs: [], clear: [],
  drop: [[17.5, 57, 4, 24], [57, 226, 4, 22], [159, 162, 32, 34], [186, 196, 22, 30], [226, 236, 9, 26], [250, 313, 5, 19], [13.5, 26, -14, -4], [23, 126, -24, -2], [126, 228, -21, -2], [242.5, 262, -17, -4], [262, 270, -22, -8], [270, 314, -18, -4]],
  zone: [[13, 320, 3, 24], [13, 229, -24, -3], [243, 320, -24, -3]],
  // lanes and yards: beside the lottery office, Ngõ 2, the lane with the red banner, the lane at the clinic; right the yard at 66 and the lane at 87
  pave: [[38.5, 44.2, 4.6, 24], [46.5, 48.9, 1.6, 22], [137, 138.8, 3.2, 24], [147.3, 150.2, 4.6, 26], [213.7, 215.3, 5, 24], [86.2, 88.2, -24, -5.7], [300.9, 304.8, -13, -5.6], [237, 252.4, 3, 9.6], [213.2, 219.8, -9, -3], [253.8, 268.4, -14, -9.4], [150.5, 172, 8.8, 14.4], [109.9, 115.5, -11.4, -8.9]],
  rows: [
    // LEFT, south ---------------------------------------------------------------------------------------
    // long old house: low part with one door under a roofed terrace, then two storeys with a concrete balcony; bakery in one mint green storey
    { e: 4.9, d: 13, list: [
      [18.6, 22, 1, '#d9d6ca', ['r', '#6a6460'], 'd', 'n', -1, 0, 0, { top: ['posts', '#dcd9d0'], h: [3.7, 3] }], [22.1, 30.3, 2, '#dedacf', 'f', 'd', ['s', '#4a3a30'], -1, 0, 0, { rail: ['posts', '#dcd9d0'], bal: ['r', 0.9, 0, 1], h: [3.7, 3.3], ac: 1, flank: ['n', '#dedacf'] }],
      [30.4, 38.3, 1, '#9fd0a4', 'f', ['a', '#6a5546'], 'n', [7, 1.7, '#e4e2d8', '#7a3a24', 2.9, 0.4, 1], 0, 0, { h: [4.6, 3], ad: [[0.2, 2.5, '#d8c83a', 0.62, 0.72], [0.2, 2.5, '#3f9a6a', 0.12, 0.2]], flank: ['n', '#9fd0a4'] }],
    ] },
    // old yellow house at the lane; three storeys with columns and arched windows, one owner over three bays; old house with a loggia; white modern one; clinic; pale green one
    { e: 5, d: 12, list: [
      [44.5, 46.4, 2, '#c9a24e', ['g', '#6a4a3e'], 'n', 'n', -1, 0, 0, { flank: ['w', '#c9a24e'], gab: ['#c9a24e', 1] }],
      [49, 52.4, 3, '#e6dfca', 'f', ['u', '#cfc9b8'], 'f', -1, 0, 0, { rail: ['bars', IRON], low: '#1f1f22', bal: ['r', 1, 0, 1], room: 'cafe', flank: ['n', '#e2dcc8'] }], [52.45, 59.5, 3, '#e6dfca', 'f', ['g', '#8a5a34'], 'f', -1, 0, 0, { rail: ['bars', IRON], bal: ['r', 1, 0, 1], pots: 4, room: 'desk' }],
      [59.6, 64, 2, '#c3cbbd', 'f', ['a', '#6a4a3a'], ['w', '#6a5a4a'], -1, 0, 0, { rail: ['posts', '#c99a4a'], bal: ['r', 0.6, 0, 1] }], [64.05, 67.7, 2, WHITE, 'f', ['x', '#a9aaa6'], 'b', -1, 0, 0, { rail: ['bars', IRON], ac: 2, low: '#2a2a2c' }],
      [67.75, 72.6, 3, '#e2d3a4', 'f', ['c', '#2a2a2a'], ['s', '#6a3a28'], [21, 1.4, '#eef0ea', '#c8202a', 3, 0.05, 0.7], 0, 0, { rail: ['posts', '#e6dab0'], bal: ['r', 0.7, 0.55, 1] }],
      [72.8, 78, 3, '#b9c8b0', 'f', ['a', '#dfe2dd'], 'b', -1, BLUE, 0, { rail: ['bars', '#a9b0aa'], pots: 3 }],
      // house under repair behind dark nets; low shop under sheets; narrow yellow one; low white one; grey-blue one; doorway in ochre; children's clothes
      [78.1, 82, 4, '#7a7670', 'm', ['a', '#5f8a66'], ['m', '#75716a'], [125, 0.7, '#f0b92e', '#24408a', 2.5], ['s', '#3f68b4', 0.9], 0], [82.1, 85.9, 1, '#b9b4a8', ['c', '#a9aba8'], ['a', '#b9a57a'], 'n', -1, ['p', '#8f9190', 1.3], 0, { h: [3.6, 3] }],
      [86.3, 89.5, 2, '#d6bf62', 'f', ['a', '#6a5548'], ['w', '#7a5546'], -1, ['s', '#3f7ac0', 1.7], 0, { rail: ['wall', '#c9b860'], bal: ['r', 0.7, 0, 1] }], [89.6, 93.3, 1, WHITE, 'f', ['h', '#2f7a5a'], 'n', -1, 0, 0, { h: [3.8, 3], ac: 1, flank: ['n', '#e6e6e2'] }],
      [93.4, 97.1, 4, '#aebcc8', 'f', ['a', '#2f3033'], 'b', -1, 0, 0, { low: '#7a5f44', rail: ['bars', '#3a3d42'] }], [97.15, 100.2, 4, '#d9d4c6', 'f', ['e', '#c98a2e'], 'b', -1, ['s', '#3a4a6a', 1.2], 0, { low: '#d09a3a', rail: 'posts' }],
      [100.25, 103.8, 4, '#dcdedc', 'f', 'g', 'b', [113, 1.5, '#1b1b1d', '#f0f0ec'], 0, 0, { rail: ['bars', '#c9cbc6'], room: 'clothes', ac: 1 }],
      // old houses of one storey: tiles, food stall and a folding door; yellow walls, rusty sheet, green shutters; hair washing under a jutting storey
      [104.1, 106.8, 1, '#c9b89c', ['a', '#8a4a34'], 'o', 'n', [41, 0.7, '#a8302a', '#f2e6c0', 2.5], 0, 0, { room: 'eatery', h: [3.1, 3] }], [106.8, 109.5, 1, '#c9b89c', ['a', '#8a4a34'], ['a', '#8f9498'], 'n', -1, 0, 0, { h: [3.1, 3] }],
      [109.7, 114.9, 1, '#d0b26a', ['c', '#8a5a44'], ['h', '#4f6a5a'], 'n', -1, 0, 0, { h: [3.7, 3], flank: ['n', '#c4a65e'] }], [115, 119.2, 2, '#ecd0b0', ['a', '#a8553a'], ['g', '#3a3a3c'], ['b', '#5a7a9a'], [32, 1.1, '#eceae4', '#b3202a', 2.9], 0, 0, { rail: ['bars', '#7a5a4a'], room: 'salon', bal: ['r', 0.7, 0.25, 0.8], flank: ['n', '#dcc4a4'], ad: [[0.4, 2.3, '#e9e4dc', 0, 0.12], [0.4, 2.3, '#e9e4dc', 0.88, 1]] }],
    ] },
    { e: 5.6, d: 12, list: [[120.5, 125, 2, '#e4e4e0', 'f', ['x', '#e0d8bc'], 'b', -1, 0, 0, { rail: ['bars', IRON], low: '#2a2a2e', ac: 1, bal: ['r', 1, 0, 1] }], [125.1, 129.5, 1, '#e8e6de', 'f', 'g', 'n', [17, 2.6, '#1f7a3a', '#f0f0e8', 2.9], 0, 0, { room: 'flowers', h: [4.4, 3], ad: [[0.3, 2.5, '#d8c83a', 0, 0.12], [0.3, 2.5, '#d8c83a', 0.88, 1]] }]] },
    // twin house with two gables; pink-brown house and hairdresser beyond the lane
    { e: 6.6, d: 12, list: [[129.9, 133.4, 2, '#e2d6a8', 'g', ['a', '#e6e2d2'], ['s', '#6a5a4a'], -1, 0, 0, { rail: ['posts', '#e8deb8'], gab: ['#e2d6a8', 1], h: [3.7, 3.4], bal: ['r', 0.8, 0, 1] }], [133.45, 136.9, 2, '#e2d6a8', 'g', ['a', '#e6e2d2'], ['s', '#6a5a4a'], -1, 0, 0, { rail: ['posts', '#e8deb8'], gab: ['#e2d6a8', 1], h: [3.7, 3.4], bal: ['r', 0.8, 0, 1] }]] },
    { e: 7.6, d: 12, list: [[138.9, 141.7, 3, '#d8a88a', 'f', ['d', '#5a2a20'], ['f', '#7a3a2a'], -1, 0, 0, { rail: ['posts', '#b8735a'], bal: ['r', 1, 0, 1], flank: ['n', '#cfa084'], pots: 1 }], [141.75, 146.9, 3, '#aab4ba', ['a', '#8a3a2a'], 'g', ['g', '#5a5f64'], [4, 1.9, '#161618', '#f0f0ee', 3], 0, 0, { rail: ['bars', '#8f9498'], low: '#161618', room: 'salon', pots: 5, flank: ['n', '#e4e4e0'], ad: [[0.2, 2.6, '#2a2a2c', 0, 0.1], [0.2, 2.6, '#2a2a2c', 0.9, 1]] }]] },
    // court house: cream, two high storeys, red hipped roof, hall with two columns in the middle
    { e: 14.6, d: 14, list: [[150.8, 156.9, 2, '#e9dcc0', ['h', '#a03c34'], ['w', '#3a4a4a'], ['w', '#3a4a4a'], -1, 0, 0, { h: [4, 3.7], flank: ['w', '#e9dcc0'] }], [157, 165.6, 2, '#e9dcc0', ['h', '#a03c34'], ['g', '#4a3a34'], ['g', '#3a4a4a'], -1, 0, 0, { h: [4, 3.7], room: 'desk' }], [165.7, 171.8, 2, '#e9dcc0', ['h', '#a03c34'], ['w', '#3a4a4a'], ['w', '#3a4a4a'], -1, 0, 0, { h: [4, 3.7], flank: ['w', '#e9dcc0'] }]] },
    // salmon red bar, grill house, beefsteak house, wholesaler, low front of a tall house, yellow house with a half-round balcony, drinks in a passage under a blue awning
    { e: 8.4, d: 12, list: [
      [174.9, 179.1, 1, '#cf7a62', ['c', '#a8463c'], ['a', '#3f6f96'], 'n', -1, 0, 0, { h: [3.5, 3], flank: ['n', '#c4705a'] }],
      [180, 184.4, 2, '#e8cf7a', ['m', '#6a5a50'], ['x', '#e0cf98'], ['w', IRON], [[46, 1.5, '#c8202a', '#ffffff', 4.1], [46, 0.9, '#c8202a', '#ffffff', 2.8, 0.15, 0.95]], 0, 0, { flank: ['n', '#8f8a82'], h: [4.4, 3.4], ad: [[0.4, 3, '#c8302a', 0, 0.1]] }],
      [184.5, 189.2, 2, '#b06a3a', 'm', 'o', ['w', '#2f6a4a'], [41, 1.5, '#c8202a', '#ffffff', 4.1], 0, 0, { room: 'eatery', h: [4.4, 3.2], ad: [[0.3, 3, '#e6e2da', 0, 0.16]] }],
      [189.3, 193.3, 1, '#e9e8e2', 'f', ['a', '#4f7a52'], 'n', [[127, 1.8, '#e9e9e4', '#1f6a3a', 3.7], [127, 0.8, '#f0b92e', '#c8302b', 2.1]], ['s', '#2f55a8', 1.3], 0, { h: [5.4, 3] }],
      [193.4, 197.8, 3, '#e8e2cc', 'm', ['a', '#5f5a48'], 'w', -1, ['p', '#8a8674', 1], 0, { flank: ['w', '#e8e2cc'] }], [197.9, 202.8, 3, '#ecd68c', 'f', ['d', '#6a2a20'], ['b', '#6a3a28'], -1, 0, 0, { rail: ['posts', '#ecdca0'], bal: ['r', 1.1, 0, 1], ad: [[0.3, 2.9, '#8f9498', 0.08, 0.2], [0.3, 2.9, '#8f9498', 0.8, 0.92]], flank: ['n', '#c9c4b4'] }],
      [203, 206.5, 1, '#9a978e', 'm', 'o', 'n', -1, ['s', '#2f55a8', 1.8], 0, { room: 'goods', h: [3, 3] }],
      [206.6, 210.1, 4, '#dcc48c', 'f', ['a', '#7a7068'], ['b', '#6a5a4a'], -1, 0, 0, { rail: ['art', IRON], pots: 5, bal: ['r', 1, 0, 1], flank: ['w', '#cfc8b4'] }], [210.15, 213.5, 4, '#dcc48c', 'f', ['a', '#7a7068'], ['b', '#3f8a78'], -1, ['s', '#3a3d44', 1], 0, { rail: ['posts', '#c08a5a'], bal: ['r', 1, 0, 1], ad: [[1, 1.3, '#e8e4d8', 0.12, 0.42]], flank: ['w', '#b9b4a4'] }],
    ] },
    // white house with a hair wash, surveyors under a big red board, music coffee house of four storeys
    { e: 8.8, d: 12, list: [
      [215.4, 220.2, 2, '#f0ede2', 'f', 'd', 'b', -1, 0, 0, { rail: ['bars', '#9a9fa2'], pots: 3, bal: ['r', 1, 0, 0.95], flank: ['n', '#e4e0d4'] }], [220.25, 222.9, 2, '#f0ede2', 'f', 'g', 'w', [32, 1.2, '#eeeeea', '#1f1f22', 3], 0, 0, { room: 'salon', ad: [[0.3, 2.5, '#1f1f22', 0, 0.16], [0.3, 2.5, '#1f1f22', 0.84, 1]] }],
      [223, 226.2, 2, '#dccfae', 'm', ['x', '#5f9a7a'], 'b', [45, 2.1, '#b8202a', '#f2dc3a', 3.9], 0, 0, { rail: ['wall', '#dccfae'], h: [4, 3.4] }], [226.25, 230.3, 2, '#cfc4a4', 'm', ['a', '#6a5f54'], 'w', [[45, 2.1, '#b8202a', '#f2dc3a', 3.9], [65, 0.9, '#2f8a4a', '#f2f2e8', 2.7]], 0, 0, { h: [4, 3.4] }],
      [230.4, 236.4, 4, '#2e2e32', 'f', 'g', ['g', '#c9cdd0'], [[2, 1.1, '#161618', '#f2f2f0', 3], [2, 0.7, '#2a2a2e', '#e8c04a', 4.5]], 0, 0, { room: 'cafe', pots: 5, ad: [[3.6, 8, '#8a4a7a', 0, 0.14]], flank: ['n', '#dcd8cc'] }],
    ] },
    // communal house of the old quarter: five bays of brown wooden doors under one tiled roof
    { e: 11.1, d: 7, at: 237, list: [[237.9, 247.3, 1, '#7a2f20', ['a', '#9a5a40'], ['w', '#7a2f1c'], 'n', -1, 0, 0, { h: [3.3, 3], tank: 0, solar: 0, flank: ['n', '#8a5a48'] }]] },
    // after Đường Phú Hà
    { e: 5.2, d: 11, list: [
      [252.5, 257.6, 2, '#ece8da', ['l', '#6a6258'], 'd', 'w', -1, 0, 0, { rail: ['posts', '#3f4a5a'], bal: ['r', 1.1, 0, 1], flank: ['w', '#d9d5c8'], ac: 1 }], [257.7, 261.4, 1, CREAM, 'f', ['a', '#c9a030'], 'n', [32, 0.9, '#b8202a', '#f0d86a', 2.9], 0, 0, { top: ['bars', '#3a3230'], pots: 4, h: [4, 3], ad: [[0.2, 2.7, '#b8202a', 0, 0.17], [0.2, 2.7, '#b8202a', 0.83, 1]] }],
      [261.5, 265.2, 1, CREAM, 'f', ['a', '#a8861f'], 'n', -1, 0, 0, { top: ['bars', '#4a3a34'], h: [4, 3] }], [265.3, 271.3, 3, '#d9d6cc', 'f', ['x', '#b3a98e'], ['g', '#d9dcdc'], -1, 0, 0, { rail: ['art', IRON], low: '#8a6a42', bal: ['r', 0.9, 0, 1] }],
    ] },
    // massage shop in two houses with dark red arches; white one; brick tiles; sandwiches; balconies; yellow house with a roofed terrace; low old one
    { e: 6, d: 11, list: [
      [271.4, 274.7, 4, '#e2d6b8', ['r', '#8a3a34'], 'o', 'b', -1, BLUE, 0, { rail: ['posts', '#d8c8a8'], room: 'salon', bal: ['r', 1, 0, 1], ad: [[0.4, 1.5, '#e9e4d8', 0.55, 0.95]] }], [274.75, 278.9, 2, '#dcd0b0', ['a', '#5a3a34'], 'e', ['s', '#5a4038'], -1, BLUE, 0, { rail: ['posts', '#b88a74'], bal: ['r', 1.1, 0, 1], h: [4.4, 3.4], pots: 2 }],
      [279, 283.5, 3, '#e6e2d4', ['l', '#b9b4a4'], ['a', '#6a5a54'], ['b', '#4a5058'], -1, 0, 0, { rail: ['posts', '#cfc8b4'], low: '#7a5a4a', bal: ['r', 1.1, 0, 1] }],
      [283.6, 286.6, 2, '#b5583a', 'f', ['a', '#5a4a44'], ['b', '#4f7a68'], [1, 0.9, '#c8202a', '#ffffff', 2.8], 0, 0, { ad: [[0.2, 2.6, '#c8202a', 0, 0.14], [0.2, 2.6, '#c8202a', 0.86, 1]] }], [286.65, 289.7, 2, '#b5583a', 'f', ['x', '#ddd2a8'], ['b', '#4f7a68'], -1, 0, 0],
      [289.8, 293.3, 2, '#cfc8b8', 'f', 'o', 'n', [7, 1.9, '#1f3f8f', '#f0d23a', 2.9], 0, 0, { room: 'bakery', low: '#1f3f8f' }], [293.4, 296.5, 4, '#d8ccb4', ['a', '#7a5a4a'], ['a', '#4a3a34'], 'b', -1, 0, 0, { rail: ['bars', '#8a8f92'], bal: ['r', 1.1, 0, 1] }],
      [296.6, 301.8, 3, '#e6d08a', ['r', '#6a3a34'], ['a', '#3a3433'], ['w', '#d8d4c4'], -1, ['s', '#3f68b4', 1.5], 0, { rail: ['posts', '#e0c87c'], bal: ['r', 1, 0, 1], ad: [[0.4, 2.4, '#8fc07a', 0, 0.16]], h: [3.6, 3.2] }], [301.9, 305.4, 1, '#e0cf98', 'f', ['a', '#6a625a'], 'n', -1, 0, 0, { h: [3.6, 3], top: ['wall', '#d8c88f'] }],
    ] },
    // yellow corner house, its back stands in pho-phung-hung.mjs
    { e: 6, d: 3.4, list: [[305.5, 311, 3, '#e6c35c', 'f', ['a', '#8a5a40'], ['s', '#6a3a2a'], [14, 0.6, '#e8b83a', '#24408a', 3.1], ['s', '#2f45a0', 0.9], 0, { rail: ['posts', '#b98a6a'], bal: ['r', 1.1, 0, 1], h: [3.4, 3.1], ad: [[0.3, 2.6, '#cfe0d0', 0.82, 0.98]] }]] },

    // RIGHT, north --------------------------------------------------------------------------------------
    // rest of the old brick guard house, its tiled roof goes on to s 20
    { e: -8.6, d: 5, list: [[14, 20, 1, '#a85a40', ['a', '#a8604a'], ['a', '#5a4034'], 'n', -1, 0, 0, { flank: ['b', '#a85a40'], h: [2.7, 2.6], tank: 0, solar: 0 }]] },
    { e: -8.8, d: 13, list: [
      // eyebrow studio, repair shop with half a shutter, tailor, household goods, breakfast, red shop, shoes
      [20.1, 24, 4, '#c4c4c0', 'f', ['g', '#2a2f3a'], ['g', '#9ab4c4'], [106, 1.1, '#dcdad2', '#2a2a2c', 3], 0, 0, { low: '#2a2f3a', room: 'salon', flank: ['n', '#b4b2ac'] }], [24, 27.9, 4, '#c4c4c0', 'f', ['x', '#a9aaa6'], 'b', -1, 0, 0, { low: '#2a2f3a', rail: ['bars', '#8f9498'], ac: 1 }], [28, 32, 3, '#cfdccc', 'f', 'u', 'b', -1, 0, 0, { rail: ['bars', '#8a8f8a'], pots: 6, ac: 1 }],
      [32.1, 38.3, 3, '#dedacb', 'm', ['x', '#e0d8b4'], 'b', [78, 1.5, '#3f7ac0', '#ffffff', 3.6], ['s', '#3a4f7a', 1.2], 0, { rail: ['bars', '#8f9498'], pots: 4, ac: 2, h: [3.8, 3.4] }], [38.4, 41.9, 3, '#7a2a30', 'f', 'o', 'b', [59, 1.1, '#ecebe6', '#8a2a30', 3], 0, 0, { rail: ['wall', '#7a2a30'], room: 'goods', low: '#7a2a30', ac: 1 }],
      [42, 44.8, 4, '#d8d2c2', 'f', 'g', 'b', -1, 0, 0, { rail: ['bars', IRON], room: 'eatery', ad: [[0.4, 2, '#e8e4dc', 0, 0.14]] }], [44.9, 48.2, 3, '#d8d0c4', 'f', ['x', '#9a8a80'], 'b', [82, 1.1, '#c8303a', '#ffffff', 3], ['p', '#b8303a', 0.8], 0, { low: '#c8405a', rail: ['bars', '#8f9498'] }],
      [48.3, 52.2, 3, '#6f6a66', 'f', 'g', ['g', '#4a4644'], [35, 1.5, '#f0e04a', '#1f1f22', 3], 0, 0, { low: '#8a6a4a', room: 'clothes' }], [52.3, 56.4, 1, '#cfcac0', ['c', '#8a8c8a'], ['a', '#6a6f74'], 'n', -1, ['s', '#3f68b4', 1.2], 0, { h: [3, 3] }],
      [56.5, 59.9, 3, '#dcdcd6', 'f', ['a', '#c9b060'], ['g', '#6a8a8a'], [105, 1.7, '#ecebe4', '#b8923a', 3], 0, 0], [60, 65.1, 1, '#ece4cc', ['c', '#7fa08a'], ['a', '#d0b050'], 'n', [[120, 2.7, '#d8402f', '#ffffff', 0.4, 0, 0.17], [120, 2.7, '#d8402f', '#ffffff', 0.4, 0.83, 1]], 0, 0, { h: [3.7, 3] }],
      [65.2, 67.3, 1, '#4a4844', 'm', 'e', 'n', [120, 0.6, '#f0d23a', '#24408a', 2.7], 0, 0, { h: [3.6, 3] }],
      // cream house with green glass, sticky rice under a green board, low doors, white house at the lane
      [67.4, 69.4, 3, '#ead9a4', 'f', ['w', '#5a2a20'], ['w', '#5a2a20'], -1, 0, 0], [69.4, 71.8, 3, '#ead9a4', 'f', ['a', '#e6e2d4'], ['g', '#3f8a7a'], -1, 0, 0, { rail: ['bars', '#b9bcb6'] }], [71.9, 76.7, 2, '#dcdcd4', 'f', 'o', 'n', [7, 2.3, '#1f8a4a', '#ffffff', 3.3], 0, 0, { room: 'eatery', low: '#c9ccc0', flank: ['n', '#cfcfc8'] }],
      [76.8, 79, 1, '#d8cdb8', 'f', ['c', '#e6e4de'], 'n', -1, 0, 0, { h: [3.4, 3] }], [79.1, 81.2, 1, '#d9cdb0', 'f', ['x', '#d0c4a0'], 'n', -1, 0, 0, { h: [3.5, 3], ad: [[2.9, 0.5, '#e0b03a', 0, 1]] }],
      [81.4, 86, 4, '#eeeeea', 'f', ['c', '#3a3230'], 'b', -1, 0, 0, { rail: ['bars', '#1f1f22'], bal: ['r', 1.1, 0, 1], flank: ['w', '#dcdcd8'], h: [3.9, 3.3] }],
      // low shed with yellow pillars, white house, plants and a nail studio on one balcony, cream front with dark slats
      [89.5, 92.6, 1, '#d9b34a', ['c', '#3f5a5a'], ['a', '#5a3f34'], 'n', -1, 0, 0, { h: [3, 3], flank: ['n', '#d0ad50'] }], [92.7, 97.2, 2, '#e9e9e6', 'f', ['c', '#2a2a2e'], 'b', -1, 0, 0, { rail: ['bars', '#9aa0a4'], ac: 1, flank: ['n', '#dcdcd8'], bal: ['r', 1, 0, 1] }],
      [97.3, 100.6, 3, '#dfe4e6', 'f', ['a', '#6a5a50'], 'b', -1, 0, 0, { rail: ['bars', '#b9bec0'], pots: 7, ac: 1, bal: ['r', 1, 0, 1] }], [100.65, 104.3, 3, '#dfe4e6', 'f', 'g', 'b', [106, 1.3, '#eeeae2', '#6a3a2c', 2.8], 0, 0, { rail: ['bars', '#b9bec0'], room: 'salon', bal: ['r', 1, 0, 1] }],
      [104.4, 109.8, 1, '#e6e4da', 'f', ['p', '#3a2f2a'], 'n', -1, 0, 0, { top: ['posts', '#cfcab8'], pots: 6, h: [4.2, 3] }], [115.6, 120, 3, '#efeeea', 'f', ['g', '#6a4a2a'], 'b', -1, 0, 0, { low: '#8a4f38', rail: ['bars', IRON], bal: ['r', 1, 0, 1], room: 'desk', flank: ['n', '#e4e2da'] }],
    ] },
    // grey stone house behind a fence with plants
    { e: -11.6, d: 11, list: [[109.9, 115.5, 2, '#c4c4c2', ['l', '#5a4438'], ['d', '#3a2f2a'], 'b', -1, 0, 0, { rail: ['bars', IRON], bal: ['r', 1, 0, 1], ac: 1 }]] },
    { e: -8.4, d: 12, list: [
      [120.1, 123.5, 3, '#e4d6b8', 'f', ['a', '#9a9c98'], 'b', -1, ['s', '#3a4a5a', 0.7], 0, { rail: ['bars', '#5a5f64'], low: '#d08a4a', ad: [[3.1, 1.6, '#e8d8a0', 0.1, 0.9]] }], [123.6, 127.6, 3, '#d8c48c', 'f', ['a', '#4a3a34'], ['b', '#5a4a40'], [81, 1.5, '#e8c83a', '#3a2a24', 2.9], 0, 0, { rail: ['posts', '#d8c088'], bal: ['r', 1, 0, 1], low: '#5a2f28' }],
      [127.7, 132.6, 3, '#e6d3a4', 'f', ['g', '#8a7a5a'], ['b', '#3f7a68'], -1, 0, 0, { rail: ['bars', '#9aa8a8'], bal: ['r', 1, 0, 1], low: '#b88a5a', pots: 4, room: 'desk', flank: ['n', '#c9c6c0'] }], [132.7, 134, 1, '#e2cc8a', 'f', ['d', '#6a625a'], 'n', -1, 0, 0, { h: [2.9, 3] }],
    ] },
    // cream house in classical taste, blue awnings, glazed brick front
    { e: -7.8, d: 12, list: [[134.1, 137.9, 3, '#e6cf98', ['a', '#6a4a3a'], ['a', '#8f9498'], ['s', '#7a5a3a'], -1, ['s', '#3f68b4', 0.6], 0, { rail: ['posts', '#ecdca8'], bal: ['r', 1.1, 0, 1], low: '#d8b46a' }], [138.3, 142.5, 3, '#ecd48c', 'f', ['a', '#4a4644'], ['b', '#7a7080'], -1, ['s', '#3f68b4', 2.1], 0, { rail: ['posts', '#ecd48c'], bal: ['r', 1.1, 0, 1] }]] },
    { e: -7.2, d: 12, list: [
      [142.6, 146.7, 3, '#c9d2da', 'f', ['a', '#6a6460'], 'b', -1, ['s', '#3f68b4', 1.7], 0, { rail: ['bars', '#8f9498'], pots: 6, ac: 1, bal: ['r', 1.1, 0, 1], low: '#b9b4a4' }], [146.75, 151.4, 3, '#e0c678', 'f', ['a', '#8f9498'], ['w', '#5a4034'], -1, 0, 0, { rail: ['wall', '#d8c49a'], bal: ['r', 1, 0, 1], low: '#5a3a2e', pots: 4 }],
      // long low yellow house, green coffee garden, rice shops with green folding doors
      [151.5, 158.4, 1, '#d9bd88', ['c', '#6a8a7a'], ['x', '#8a6f5c'], 'n', -1, 0, 0, { h: [3.3, 3] }], [158.5, 165.6, 2, '#dfe4e2', ['c', '#3f6a5a'], 'o', 'w', [2, 1.5, '#2f7a4f', '#f2f2ec', 2.9], ['p', '#2f7a4f', 1.2], 0, { room: 'cafe', rail: ['posts', '#c9cec8'], pots: 6, vine: 1, low: '#4a3a30', back: 0 }],
    ] },
    { e: -6.3, d: 12, list: [
      [165.7, 169.1, 2, '#e6dc9a', 'f', ['a', '#5a7a5a'], ['s', '#2f7a5a'], -1, 0, 0, { rail: ['bars', IRON], bal: ['r', 0.7, 0, 1], low: '#e6e2d8' }], [169.2, 174.4, 2, '#e4e2d8', 'f', 'o', 'b', [120, 0.7, '#b9b4ac', '#c8302b', 3], 0, 0, { room: 'eatery', rail: ['bars', '#8f9498'], ad: [[0.2, 2.6, '#ece4e0', 0, 0.12], [0.2, 2.6, '#ece4e0', 0.88, 1]] }],
      [174.5, 176.8, 2, '#d8b48c', ['c', '#a8644a'], ['a', '#e0ded6'], 'b', [119, 2.4, '#3f9a5a', '#ffffff', 0.4, 0.72, 1], 0, 0, { rail: ['posts', '#c9b49a'] }], [176.9, 180.1, 1, '#e0b870', 'f', ['a', '#5a5048'], 'n', [48, 1, '#e9eaf2', '#24408a', 0.5, 0.62, 0.9], 0, 0, { h: [3.6, 3] }],
    ] },
    // white house behind a gate of grey steel doors
    { e: -10.4, d: 11, list: [[180.3, 184.3, 4, '#dfe2e4', ['a', '#8a4a3a'], 'g', ['f', '#6a7078'], -1, 0, 0, { rail: ['posts', '#e6e8ea'], bal: ['r', 1.1, 0, 1], flank: ['w', '#d4d6d8'], ad: [[4, 0.8, '#4f8ab8', 0.25, 0.7]] }]] },
    { e: -6.2, d: 12, list: [
      [184.9, 190, 4, '#e4e6e6', 'f', ['x', '#b98a68'], ['g', '#7a8f94'], -1, 0, 0, { rail: ['glass', '#8fa4a4'], low: '#2a2a2c', flank: ['n', '#dcdcd8'], bal: ['r', 1, 0, 1] }], [191.2, 194.5, 4, '#e4b48c', 'f', ['u', '#c9b89a'], 'b', -1, 0, 0, { rail: ['posts', '#e0a878'], bal: ['r', 1.1, 0, 1], room: 'goods', flank: ['n', '#c4beb4'], ac: 1, ad: [[1.3, 1.1, '#d8303a', 0.55, 0.85]] }],
      [194.6, 198.3, 4, '#5fb0a8', 'f', ['a', '#6a5038'], 'b', [80, 2.7, '#2a1f1c', '#a8b85a', 3], 0, 0, { rail: ['posts', '#e0a878'], bal: ['r', 1.1, 0, 1], low: '#6a3a24', flank: ['n', '#c4c4bc'], ad: [[1.3, 1.6, '#e8e4dc', 0, 0.12], [1.3, 1.6, '#e8e4dc', 0.88, 1]] }],
      [198.5, 202.8, 1, '#cfc6b0', 'm', ['a', '#5f7a4a'], 'n', [120, 1, '#e6e2dc', '#c8202a', 2.9], 0, 0, { h: [4, 3], ad: [[0.4, 2.3, '#d8403a', 0.72, 0.98]] }],
      [205.8, 209.3, 4, '#8fbce0', ['g', '#c4bcae'], ['v', '#7a5a40'], ['f', '#4a7ab0'], -1, 0, 0, { rail: ['posts', '#a8cdea'], bal: ['r', 1.1, 0, 1], flank: ['n', '#b4b8b8'], gab: ['#8fbce0', 1] }], [209.4, 212.5, 1, '#d8d2c4', ['g', '#8a8478'], 'g', 'n', [96, 1.4, '#ecebe6', '#1f1f22', 2.8], 0, 0, { room: 'clothes', gab: ['#c9c0ac', 1], h: [3.7, 3] }],
    ] },
    // electricity office behind its forecourt, cream house at the corner of Đường Phú Hà
    { e: -9.2, d: 10, list: [[213.4, 219.9, 2, '#ece4cc', 'f', 'g', ['w', '#2a2f34'], [12, 1.2, '#2a2f86', '#ffffff', 2.9, 0, 0.42], 0, 0, { flank: ['w', '#e6dec6'], h: [3.7, 3.4], pots: 0 }]] },
    { e: -7.4, d: 12, list: [[222.4, 228.6, 2, '#e9e0c8', 'f', ['w', '#7a3420'], 'b', -1, 0, 0, { rail: ['bars', IRON], bal: ['r', 1.3, 0, 1], flank: ['w', '#e4dac0'], h: [3.7, 3.4], top: ['wall', '#e2d8be'] }]] },
    // west of Đường Phú Hà: pale green house, house with a red side door; behind a steel fence a villa with a red porch roof, behind the green fence a white one with a gable
    { e: -9.8, d: 12, list: [[243.6, 247, 4, '#c4dcc8', 'g', ['a', '#c9d4c8'], ['f', '#6a3a34'], -1, 0, 0, { rail: ['posts', '#cfe6d4'], bal: ['r', 1.1, 0, 1], flank: ['w', '#e6e2cc'], gab: ['#c4dcc8', 1] }], [247.4, 253.6, 3, '#dcdce0', ['r', '#4a4a4c'], ['a', '#8a8f90'], ['f', '#6a5a5a'], -1, ['p', '#dcdce0', 0.8], 0, { rail: ['posts', '#e0e0e4'], bal: ['r', 1.1, 0, 1], low: '#a8303a' }]] },
    { e: -14, d: 8, list: [[254.6, 260, 3, '#e6e4dc', ['h', '#a8503c'], ['g', '#5a4a40'], 'b', -1, ['p', '#a8443a', 1.8], 0, { rail: ['bars', '#5a5f64'], bal: ['r', 1.2, 0, 1], flank: ['n', '#c9c6be'] }]] },
    { e: -19, d: 9, list: [[261, 268, 3, '#eceae4', ['g', '#a8443a'], ['g', '#4a5a5a'], 'b', -1, ['s', '#4f8ac0', 3.4], 0, { rail: ['bars', '#6a6f74'], gab: ['#eceae4', 1], pots: 5 }]] },
    { e: -9.4, d: 12, list: [
      // small supermarket, dark red house, hairdresser, cosmetics
      [268.6, 276, 1, '#c8202a', 'f', 'g', 'n', [[52, 1.9, '#c8202a', '#ffffff', 3], [52, 0.5, '#e8c83a', '#24408a', 2.6]], 0, 0, { room: 'market', h: [4.9, 3], flank: ['n', '#c4c0b8'] }], [276.1, 280, 3, '#7f3a3c', 'f', ['a', '#d8c48c'], ['b', '#4a3a38'], -1, ['s', '#3f58a0', 1.9], 0, { rail: ['wall', '#e0dcd8'], bal: ['r', 1.1, 0, 1], ac: 1, ad: [[2.5, 0.5, '#e8c03a', 0, 1]] }],
      [280.1, 283.3, 1, '#e4e2dc', 'f', ['g', '#3a2f2c'], 'n', [4, 2.1, '#d8d8d2', '#1f1f22', 3.2], 0, 0, { room: 'salon', h: [5.2, 3], flank: ['n', '#dcdad4'] }], [285.5, 289.2, 3, '#ecd8ac', ['a', '#5a5f68'], 'g', 'w', [[31, 2.6, '#ecebe6', '#c8202a', 0.3, 0, 0.13], [31, 2.6, '#ecebe6', '#c8202a', 0.3, 0.87, 1]], ['p', '#8f8f8a', 1.1], 0, { room: 'goods', ad: [[3.9, 1.3, '#7a2a30', 0.05, 0.95]], flank: ['n', '#e4dcc8'] }],
    ] },
    { e: -9, d: 12, list: [
      // grey house with three arches, buns, gift shop with toys, house of brick and white with plants
      [289.3, 294.6, 3, '#a9aeac', 'f', 'g', ['f', '#4a4a4c'], -1, 0, 0, { rail: ['art', IRON], bal: ['r', 1.2, 0, 1], pots: 5, room: 'desk' }], [294.7, 297.6, 3, '#a8aaa4', 'f', ['u', '#8a8a5a'], 'b', [72, 1.1, '#e4e6e4', '#3a5a9a', 3.6], ['s', '#3f68b4', 1], 0, { rail: ['art', '#5a5f64'], room: 'eatery', ad: [[2.5, 0.6, '#e8c03a', 0, 1]] }],
      [297.7, 300.7, 4, '#ecebea', 'f', 'o', ['gb', '#b9c4c4'], [111, 1.5, '#e8c4c8', '#c8304a', 3.7], ['s', '#2f55a8', 1], 0, { room: 'goods', rail: ['bars', '#b9bcb8'], ad: [[2.6, 0.6, '#e8b83a', 0, 1]], flank: ['n', '#dcdad8'], h: [3.7, 3.4] }],
      [304.9, 309.4, 3, '#dcd8d0', 'f', ['a', '#c9c8c0'], ['f', '#8a4a3a'], -1, ['s', '#5a7a94', 0.7], 0, { rail: ['bars', '#5a5a5c'], bal: ['r', 1.2, 0, 1], pots: 9, ac: 1, flank: ['b', '#a8583e'] }],
    ] },
    // villa behind a gate under a tiled roof; bare brick shed with a green door at the corner
    { e: -13.4, d: 9, list: [[300.9, 304.8, 3, '#dcdad8', ['g', '#7a7a7c'], ['w', '#6a5a4a'], ['f', '#7a4a3a'], -1, 0, 0, { rail: ['posts', '#c4989a'], bal: ['r', 1, 0, 1], gab: ['#dcdad8', 1] }]] },
    { e: -9.2, d: 3.6, list: [[309.9, 313.2, 1, '#b08a5a', ['c', '#3f6f8a'], ['a', '#4f9a4a'], 'n', -1, 0, 0, { h: [3.3, 3], flank: ['b', '#a8583e'] }]] },
  ],
  known: [],
  boxes: [
    // lottery office: gate of green steel, yellow and blue banner over it, red boards on both sides
    ...gate(38.5, 44.2, 5, { post: '#c8302b', leaf: '#2f4a3a', open: false, h: 2.7, lh: 2.2 }), [41.3, 4.8, 2.9, 0.06, 3, 3.75, '#e0c83a', 0], [41.3, 4.72, 2.5, 0.02, 3.1, 3.65, '#3a5aa8', 0], ...[38.5, 44.2].map(s => [s, 4.6, 0.32, 0.05, 0.4, 2.6, '#c8302b', 1]),
    // white wall of the lane at 46.5; blue lane sign on a red and white post
    [48.8, 13, 0.12, 8, 0, 2.4, '#e4e2dc', 1], [45.9, 2.4, 0.05, 0.05, 0, 2.6, '#c8302b', 1], [45.9, 2.4, 0.4, 0.03, 2.2, 2.55, '#24509a', 0],
    // red banner over the lane at 138
    [137.9, 7.6, 0.95, 0.04, 2.8, 3.6, '#c8202a', 0], ...[137.3, 137.9, 138.5].flatMap(s => lantern(s, 8.4, 2.4)),
    // court house: gate, low wall with railings, side gate, planter; hall on two columns, red steps, red board
    ...gate(147.4, 150.2, 8.6, { post: '#7a2a2c', leaf: '#2f4a44', open: false, h: 2.6 }), ...rails(150.6, 161.7, 8.6, { post: '#e4d8ba', plinth: '#d8ccae', bar: '#26262a', step: 2.75, h: 1.9, ph: 0.65 }), ...gate(162, 164.8, 8.6, { post: '#6a2426', leaf: '#26262a', open: false, h: 2.4 }), ...rails(165.1, 172.6, 8.6, { post: '#e4d8ba', plinth: '#d8ccae', bar: '#26262a', step: 2.4, h: 1.9, ph: 0.65 }),
    [161.3, 13, 4.4, 1.6, 7.3, 7.8, '#e4d6b8', 0], ...[158.4, 164.2].flatMap(s => [[s, 11.8, 0.28, 0.28, 0, 7.3, '#a88a92', 1], [s, 11.8, 0.4, 0.4, 0, 0.35, '#d8ccae', 1]]), ...[0, 1, 2].map(i => [161.3, 13.2 - i * 0.02, 3.4 - i * 0.3, 1.2 - i * 0.35, i * 0.16, (i + 1) * 0.16, '#8f3a30', i ? 0 : 1]), [161.3, 11.6, 1.9, 0.05, 4.1, 4.9, '#c8202a', 0], [161.3, 11.54, 1.6, 0.02, 4.3, 4.7, '#e8c83a', 0],
    ...[152, 153.9].map(s => [s, 8.45, 0.8, 0.03, 0.9, 1.6, '#c8302b', 0]), [173.6, 7.6, 1, 0.5, 0, 0.6, '#b9b4a4', 1],
    // communal house: five wooden doors under a tiled roof on red steps, two stone pillars with a mythical beast on top, flags, lanterns
    ...[[8.9, 0, 0.16, 1.35], [9.2, 0.16, 0.32, 1.05], [9.5, 0.32, 0.48, 0.75]].map(([e, y0, y1, d], k) => [246.7, e, 4.7, d, y0, y1, '#9a4434', k ? 0 : 1, TURN]),
    ...[[237.4, 9.2], [252.2, 8]].flatMap(([s, e]) => [[s, e, 0.45, 0.45, 0, 0.7, '#a9aeb2', 1], [s, e, 0.3, 0.3, 0.7, 3, '#b4b8ba', 1], [s, e, 0.42, 0.42, 3, 3.2, '#a4a8aa', 0], [s, e, 0.34, 0.34, 3.2, 3.9, '#b4b8ba', 0], [s, e, 0.42, 0.42, 3.9, 4.05, '#a4a8aa', 0], [s, e, 0.16, 0.26, 4.05, 4.6, '#8f9498', 0], [s, e, 0.1, 0.14, 4.6, 5, '#8f9498', 0]]),
    ...[[236.9, 7.4, 6.4], [252.9, 7.2, 7]].flatMap(([s, e, h]) => [[s, e, 0.04, 0.04, 0, h, '#b9bcc0', 1]]), [237.7, 7.4, 0.75, 0.02, 5.2, 6.2, '#d0202a', 0], [237.7, 7.4, 0.16, 0.03, 5.55, 5.85, '#f0d23a', 0], ...[['#c8202a', 0.5, 4.6, 6.6], ['#e8c83a', 0.38, 4.85, 6.35], ['#2f6ab0', 0.27, 5.1, 6.1], ['#2f8a4a', 0.16, 5.35, 5.85]].map(([c, w, a, b], k) => [252.4, 7.2, w, 0.02 + k * 0.006, a, b, c, 0]),
    ...[[240.4, 10.5], [250.2, 8.2]].flatMap(([s, e]) => lantern(s, e, 2.3)), [238.4, 8.9, 0.4, 0.4, 0, 0.5, '#8a8f8a', 1], [251.3, 7.6, 0.4, 0.4, 0, 0.5, '#8a8f8a', 1],
    // trees in planters, pale stone kerbs
    ...[[255.9, 4], [266.2, 3.4], [312, 3.9]].map(([s, e]) => [s, e, 1, 0.65, 0, 0.45, '#b9b4a6', 1]), [288.9, 2.8, 0.6, 0.6, 0, 0.25, '#b9b4a6', 1],
    // right side: fence of the grey stone house with its gate; end of the yellow wall at the lane; wall and board of the closed yard at 204
    [109.95, -8.9, 0.35, 0.25, 0, 2, '#b4b4b2', 1], [112.2, -8.9, 0.4, 0.25, 0, 2, '#b4b4b2', 1], ...bars(110.3, 111.8, -8.9, 2, '#3a3a3c', 0.1), [114, -8.9, 1.5, 0.12, 0, 0.75, '#a9a9a6', 1], ...bars(112.6, 115.4, -8.9, 1.8, '#2a2a2c', 0.75), [114, -9.4, 1.3, 0.35, 0, 1.5, '#4f7f35', 2],
    [88.8, -14, 0.4, 5.2, 0, 2.6, '#cfa64a', 1], [204.3, -7, 1.4, 0.12, 0, 1.9, '#c4beb0', 1], [203.4, -6.5, 0.45, 0.3, 0, 2.6, '#cfc6b0', 1], [203.4, -6.18, 0.4, 0.02, 0.5, 2.3, '#d8403a', 0],
    ...gate(180.4, 184.3, -6.4, { post: '#cfb98a', leaf: '#8f9490', open: false, h: 2.8, lh: 2.7 }), [182.3, -6.4, 2.1, 0.5, 2.8, 2.95, '#7a7468', 0], [190.6, -6.4, 0.55, 0.05, 0.1, 2.3, '#e4e4e0', 1],
    // fence of upright steel slats, then the green fence with globe lamps and a gate, blue canopy behind
    ...[253.9, 255.9, 260.1].map(s => [s, -9.6, 0.12, 0.12, 0, 2.7, '#6a6664', 1]), [257, -9.6, 3.1, 0.2, 0, 0.3, '#7a4a40', 1], ...bars(254, 260, -9.6, 2.55, '#8a8684', 0.3, 0.16), [262.9, -9.7, 2.8, 0.15, 0, 0.4, '#cfc6ae', 1], [262.9, -9.7, 2.8, 0.05, 0.4, 2, '#3a6a58', 1], ...[260.4, 262.2, 264, 265.8].map(s => [s, -9.6, 0.09, 0.12, 0, 2.3, '#2f5a4a', 1]),
    ...gate(266, 268.4, -9.7, { post: '#2f4a42', leaf: '#3a6a58', open: false, h: 2.5, lh: 2.1 }), ...[262.2, 266, 268.4].map(s => [s, -9.7, 0.2, 0.2, 2.5, 2.9, '#ece8d8', 4]), [264, -12.5, 3.6, 1.8, 2.9, 2.98, '#3f8ac4', 0],
    // tiled hood with a green door at 284; gate of the villa at 303 under a tiled roof
    [284.4, -9.6, 0.95, 0.4, 0, 2.5, '#8f8f8c', 1], [284.4, -9.18, 0.5, 0.03, 0, 2.1, '#2f6a4a', 0], [284.4, -9.5, 1.15, 0.75, 2.5, 2.75, '#4a5058', 0], ...gate(301, 304.7, -11, { post: '#d8d6d2', leaf: '#8a8478', open: false, h: 2.6, lh: 2.4 }), ...[[1.35, 2.5, 2.7], [1.05, 2.7, 2.95], [0.75, 2.95, 3.2], [0.45, 3.2, 3.45], [0.16, 3.45, 3.65]].map(([k, y0, y1], i) => [302.85, -11.1, 2.15, k, y0, y1, i % 2 ? '#8a3a34' : '#7a302c', 0]),
    // cabinets, transformer cabinet of the electricity office, pay parasol of the food stall
    ...cabinet(247.5, -6.2, '#c9ccc4'), ...cabinet(315, -6.9, '#d4d4ce'), ...cabinet(283.4, -7, '#b9b6ac'), [220.9, -4.8, 0.7, 0.45, 0, 1.7, '#a9b4a4', 1], [105.5, 3.6, 0.03, 0.03, 0, 2.2, '#8f9498', 0], [105.5, 3.6, 1.1, 1.1, 2, 2.12, '#c4d0c4', 0], [105.5, 3.6, 0.6, 0.6, 2.12, 2.3, '#c4d0c4', 0],
    // name board and stone panel at the foot of the green stall 73-76
    [75.4, -8.1, 0.9, 0.4, 0, 0.9, '#2f8a5a', 1], [75.4, -8.1, 0.9, 0.4, 0.9, 1.6, '#c4d4d4', 0],
    // golden lamps with globes, on both pavements
    ...[[38.3, 2], [86, 1.8], [114.7, 2.4], [155.8, 5.2], [206.3, 6], [252.6, 3], [292.8, 2.6]].flatMap(([s, e]) => globeLamp(s, e, 4.4, GOLD)), ...[[38.2, -6.5], [81.4, -6.6], [119.4, -6.2], [165.6, -3.6], [209.4, -3.1], [268.7, -6.6], [310, -6.4]].flatMap(([s, e]) => globeLamp(s, e, 4.4, GOLD)),
  ],
  fence: [], trees: { size: 0.95, rows: [], gaps: [] },
  plants: [
    [15, 2.2, 'sau', 0.8], [22.6, 2.2, 'sau', 0.85], [29.5, 2.6, 'phuong', 0.95], [44.9, 2.8, 'phuong', 1.1], [52.4, 2, 'sau', 0.8], [60.4, 2.1, 'sau', 0.75], [67.7, 2, 'sau', 0.95], [72.6, 2, 'xacu', 0.95], [77.3, 2.1, 'xacu', 0.95], [89.4, 2, 'sau', 0.8], [96.7, 2.2, 'sau', 0.85], [104.3, 2.5, 'sau', 0.9], [109.7, 2.5, 'sau', 0.95], [119.2, 2.8, 'xacu', 0.85],
    [125.4, 3.4, 'sau', 0.9], [129.6, 3.6, 'xacu', 0.95], [136.5, 4.3, 'muong', 1], [158, 5.4, 'bang', 1.05], [166.5, 5.7, 'sau', 0.75], [170, 11, 'sau', 0.8], [176.5, 5.6, 'sau', 0.95], [185, 5.7, 'xacu', 0.95], [193.1, 5.8, 'sau', 1], [197.4, 5.8, 'sau', 0.8], [201.6, 5.9, 'sau', 0.85], [207.4, 6.4, 'xacu', 0.95], [212.9, 6.1, 'xacu', 1.1], [223.5, 6.6, 'banglang', 0.5], [236.6, 6.6, 'banglang', 0.5],
    [255.9, 3.8, 'xacu', 0.95], [255.4, 4, 'buihoa', 0.7], [266.2, 3.2, 'xoai', 0.95], [283.2, 2.6, 'sau', 0.95], [288.9, 2.8, 'phuong', 0.8], [297.2, 3, 'sau', 0.6], [302, 3.1, 'cauvang', 1.2], [305.9, 3.4, 'xacu', 0.8], [312, 3.8, 'xacu', 1.15],
    [20.1, -6.6, 'sau', 0.8], [32.2, -6.7, 'phuong', 0.75], [45.6, -6.9, 'xacu', 0.9], [52.3, -7, 'phuong', 0.8], [60.1, -6.9, 'xacu', 0.95], [71.9, -6.8, 'sau', 0.85], [79.6, -6.8, 'bang', 0.45], [89.6, -6.8, 'phuong', 0.7], [93.1, -6.8, 'sau', 0.75], [104.8, -6.6, 'xacu', 0.9], [115.2, -6.3, 'sau', 0.85], [126.4, -5.5, 'da', 0.75], [133.9, -5.1, 'sau', 0.8], [157.5, -4.2, 'phuong', 0.7],
    [169.6, -3.5, 'xacu', 0.9], [184.4, -3.4, 'xacu', 0.95], [205, -3.4, 'sau', 0.75], [214.6, -3.8, 'xacu', 1], [222.6, -5.4, 'sau', 0.75], [228.6, -6.2, 'cau', 0.8], [224.5, -6, 'bui', 0.9], [254, -7, 'xacu', 0.95], [261, -7, 'sau', 0.95], [275.2, -6.9, 'xacu', 0.95], [289.4, -6.3, 'banglang', 0.45], [295.2, -6.9, 'xacu', 0.8], [301, -6.4, 'sau', 0.4], [238.4, 8.9, 'bui', 0.7], [251.3, 7.6, 'bui', 0.7], [301.4, -9.6, 'bui', 0.7], [304.6, -9.8, 'buitron', 0.7], [262, -12, 'bui', 1], [255, -11.4, 'bui', 0.9],
  ],
  palms: [],
  // concrete poles with cables: right side, two on the left
  poles: [[[[46.3, 2.4], [82, 2.2]], { h: 8.4, k: 1 }], [[[56.4, -7.4], [88.4, -7], [95.7, -7], [138.2, -5], [176.5, -3.6], [220.2, -4.1], [247.5, -6], [283, -6.8], [310.6, -7.2, 7.4]], { h: 8.4, k: 2 }], [[[213.5, 6.9], [220.2, -4.1, 8, 0]], { h: 8, k: 1 }]],
};
