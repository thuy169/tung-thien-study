// Đường Xuân Khanh, metres 0 to 531 (0 = end of Phố Thanh Vị, 531 = the older survey d1-xuan-khanh.mjs begins), noted by eye in Street View every 20 to 30 m where houses stand; no picture is copied.
// Google car, May 2026; south 430-478 also September 2024. s = metres of the street from east to west, e: + = left = south, - = right = north. Good to about 1.5 m. The road was being widened in 2026: built is the finished street.
// EMPTY plots, seen: south 57-63 (lane), 97-110 (old wooden shack, rubble); north 0-60 (junction, big trees), 135-147 (trees, blue sheet), 164-171, 268-440 (wall only), 440-530 (old brick wall, dense bushes).
// Guarded places south 110-250 and north 268-440: only wall, gate, trees and the roofs seen over the wall. "đoán" = guessed (last figure 1): the look of the houses south 490-530 (seen along the street only).
import { fence, wall, parasol } from '../survey-kit.mjs';
const T = (s, e, k = 'xacu', z = 1.3) => [s, e, k, z], TILE = '#a8452f', FOLD = '#8f9296';
const post = (s, e, w, h, c) => [s, e, w, w, 0, h, c, 1], board = (s, e, y0, y1, h, c) => [s, e, h, 0.05, y0, y1, c, 0];
const SURVEY = {
  name: 'Đường Xuân Khanh', len: 545, reach: 45,
  line: [[21.112952,105.467908],[21.1129264,105.4678566],[21.1128115,105.4676276],[21.1127833,105.4674727],[21.1127658,105.467385],[21.1127079,105.4669925],[21.1125906,105.4666789],[21.1118785,105.4653166],[21.1115462,105.464644],[21.1114665,105.4644821],[21.1111716,105.4638859],[21.1109345,105.4633453],[21.110864,105.463186]],
  drop: [[12, 110, 7, 34], [110, 430, 7, 20], [430, 531, 7, 34], [58, 135, -36, -7], [135, 270, -36, -7], [270, 545, -34, -7]],
  zone: [[12, 531, 5.4, 40], [56, 545, -42, -5.4]],
  rows: [
    // ---------------- south (left): market-like hall, pharmacy corner, houses, skeleton
    { e: 15, d: 14, list: [
      [18, 28, 1, '#d99a3c', ['m', '#7a6a5c'], ['f', '#4f8a5c'], 'n', -1, '#7f8a8c'], [28.1, 38, 1, '#d99a3c', ['m', '#7a6a5c'], ['f', '#d8b43c'], 'n', -1, '#4a7a9a'], [38.1, 47.5, 1, '#dba650', ['m', '#7a6a5c'], ['f', '#4f8a5c'], 'n', -1, '#8a5a4c'], [47.6, 57, 1, '#e0b060', 'f', ['v', '#8a6a44'], 'n', -1, 0, { rail: 'art' }],
    ] },
    { e: 13.8, d: 13, list: [
      [63.6, 70, 4, '#e6dcb8', 'f', ['x', FOLD], 'G', ['NHÀ THUỐC TÂM AN', 1.8, '#1f5aa8', '#ffffff', 2.9], 0, { flank: 'p', rail: 'art' }], [70.1, 73, 3, '#e4e4de', 'f', ['d', '#6a2428'], 'b', [32, 0.9, '#2f7a4c', '#ffffff']], [73.1, 78, 3, '#e8e6de', ['g', TILE], ['x', FOLD], 'w', -1, 0],
      [78.1, 84, 3, '#dcd4c0', ['g', TILE], ['x', FOLD], 'w', ['ĐIỆN NƯỚC DÂN DỤNG', 1, '#c0282a', '#ffffff', 2.9], 0], [84.1, 89.4, 3, '#e6e8e2', 'f', ['x', '#a4aaa8'], 'b', -1, 0, { hut: 1, low: '#5a8a6c' }], [89.6, 96.6, 3, '#a8674a', 'f', 'e', 'k', -1, 0, { flank: 'b' }],
    ] },
    // big yellow buildings behind the wall, green roof of the bicycle shed
    { e: 34, d: 11, list: [[126, 152, 2, '#dcbc70', ['a', TILE], 'n', 'w', -1, 0], [200, 226, 2, '#dcbc70', ['a', TILE], 'n', 'w', -1, 0], [300, 324, 1, '#dcc48a', ['a', TILE], 'n', 'n', -1, 0]] },
    { e: 19, d: 5, list: [[245.4, 247.6, 1, '#e0cfa0', ['h', TILE], 'w', 'n', -1, 0], [256, 268, 1, '#c9c4b4', ['c', '#4f8a5c'], 'e', 'n', -1, 0]] },
    // the first houses after the old wall, lane at 463.7-468, then the closed row of two storeys
    { e: 17, d: 14, list: [
      [433, 440.8, 3, '#a2a29c', 'f', 'n', ['w', '#8a8c88'], -1, 0, { flank: 'c' }], [441, 449, 3, '#a2a29c', 'f', ['a', FOLD], ['w', '#8a8c88'], -1, 0, { flank: 'c' }], [449.2, 453.8, 2, '#d8d0b8', 'f', ['x', FOLD], 'b', -1, '#7a6a5c'], [454, 458.6, 2, '#d4ccb0', 'f', ['x', FOLD], 'w', -1, '#7a6a5c'],
      [458.8, 463, 2, '#dcd8cc', 'f', 'o', 'w', [['BÚN · PHỞ · CHÁO', 1.1, '#2a5aa0', '#ffffff', 2.8]], 0, { room: 'eatery' }],
      [469.4, 473.6, 2, '#e4d4a4', 'f', ['a', '#6a5a4c'], 'c', -1, 0, { rail: 'art' }], [473.8, 477.9, 2, '#c9a884', ['g', TILE], ['a', '#6a4a3a'], 'b', -1, 0, { pots: 4 }], [478.1, 481.4, 2, '#dfe6ea', 'f', ['x', '#a4aaa8'], ['b', '#a8322a'], -1, 0], [481.6, 485.6, 2, '#e2dcc8', 'f', ['a', FOLD], 'b', -1, 0], [485.8, 490, 2, '#dcd2b4', ['g', TILE], ['a', '#6a5a4c'], 'w', -1, 0],
      [490.2, 495.8, 2, '#e4e2da', 'f', ['x', FOLD], 'b', [[2, 0.9, '#c0282a', '#ffffff']], 0, 1], [496, 501, 2, '#d8c89c', ['g', TILE], ['a', '#7a6a5c'], 'b', -1, 0, 1], [501.2, 506, 2, '#e2dece', 'f', ['a', FOLD], 'w', -1, '#7a5a4c', 1], [506.2, 511, 2, '#dcd8cc', 'f', ['x', '#a4aaa8'], 'b', [32, 0.9, '#2f7a4c', '#ffffff'], 0, 1],
      [511.2, 515.4, 2, '#d8c08c', ['g', TILE], ['a', '#6a5a4c'], 'b', -1, 0, 1], [515.6, 520.6, 2, '#e0dccf', 'f', ['a', FOLD], 'w', -1, 0, 1], [520.8, 527.4, 2, '#d4ccb8', 'f', ['a', '#7a6a5c'], 'b', -1, '#6a7274', 1], [527.6, 531, 2, '#e2e0d8', 'f', ['x', FOLD], 'w', -1, 0, 1],
    ] },
    // ---------------- north (right)
    { e: -19, d: 11, list: [
      [61.5, 70, 1, '#d8ccb0', ['a', TILE], ['a', '#6a5a4c'], 'n', -1, 0], [71, 85, 4, '#e6e4de', 'f', ['g', '#5a4a40'], 'b', -1, 0, { pots: 8, flank: 'p' }],
      [86, 92.4, 2, '#e4e6e2', 'f', ['f', '#4f8a5c'], 'w', -1, 0], [93.5, 99.4, 2, '#c9a45c', ['g', TILE], ['a', '#4f7a5c'], 'b', -1, 0], [99.6, 102.4, 2, '#a8a49a', 'f', 'e', 'k', -1, 0, { flank: 'b' }], [102.6, 106.6, 2, '#e4e2da', 'f', ['d', '#8a4a38'], 'b', -1, 0, { pots: 5 }],
    ] },
    // glass showroom in orange and black; the long hall of the car workshop with its blue-grey band, office block at its west end, small kiosk; low sheds of the filling station
    { e: -17, d: 14, list: [
      [108, 121.2, 1, '#26262a', ['c', '#4a4c4e'], 'g', 'n', ['ĐỒ GỖ · NỘI THẤT', 1.6, '#e0701c', '#ffffff', 3.4], 0, { h: [4.8, 3] }], [121.4, 134.6, 1, '#26262a', ['c', '#4a4c4e'], 'g', 'n', ['THIẾT BỊ VỆ SINH', 1.6, '#e0701c', '#ffffff', 3.4], 0, { h: [4.8, 3] }],
      [171, 182.8, 1, '#c4c4bc', ['c', '#6a7a7c'], 'e', 'n', [['RỬA XE', 1.1, '#c0282a', '#ffffff', 3.2, 0, 0.48], ['GARA Ô TÔ', 1.1, '#eeeae0', '#c0282a', 3.2, 0.52, 1]], 0, { h: [4.6, 3], room: 'garage' }],
      ...[183, 193.4, 203.8, 214.2, 224.6, 235].map((s, i) => [s, s + 10.3, 1, '#d4d6d2', ['c', '#4f8a5c'], 'e', 'n', i % 2 ? -1 : [['GARA Ô TÔ', 'RỬA XE', 'NỘI THẤT Ô TÔ'][i / 2], 1.2, '#7f94a8', '#c0282a', 3.9], 0, { h: [5.4, 3], room: 'garage', ...(i % 2 ? { ad: [[3.9, 1.2, '#7f94a8', 0, 1]] } : {}) }]),
      [245.5, 265, 2, '#e4d8b4', 'f', 'g', 'o', -1, 0, { ac: 1 }], [266.6, 269.6, 1, '#4f86b8', ['c', '#5a7a9a'], 'o', 'n', -1, 0],
    ] },
    { e: -24, d: 9, list: [[148, 152, 1, '#d8d8d0', 'f', 'g', 'n', -1, 0], [152.4, 163, 1, '#c4c8c4', ['c', '#3f6a54'], 'n', 'n', -1, 0]] },
    // long green roofs behind the pink-cream wall, hall behind the bushes
    { e: -30, d: 13, list: [[284, 318, 1, '#d8c8a8', ['c', '#4f8a5c'], 'n', 'n', -1, 0, { h: [5, 3] }], [330, 364, 1, '#d8c8a8', ['c', '#4f8a5c'], 'n', 'n', -1, 0, { h: [5, 3] }], [452, 492, 1, '#dcd4b8', ['c', '#4f8a5c'], 'n', 'n', -1, 0, { h: [5.6, 3] }]] },
  ],
  boxes: [
    ...[22, 33, 43].flatMap((s, i) => parasol(s, 12.4, ['#c8302c', '#2a5aa0', '#d8a83c'][i], '#ece8e0', 1.3, 2.2)),
    // south: cream wall of the guarded place, its small and its large gate (tile roofs, red banner without words), old block wall farther on
    ...fence('camp', 110, 235.6, 15, { h: 2.3, col: '#e0cc94', gates: [[171.4, 174], [191.4, 195.6]], gateCol: '#d8b43c' }), ...[236.2, 244.6].flatMap(s => [post(s, 15, 0.7, 5, '#e2cf9c'), [s, 15, 1.1, 1.1, 5, 5.35, TILE, 0]]), [240.4, 15, 4, 0.5, 4.3, 5, '#e2cf9c', 0], [240.4, 15, 4.6, 1, 5.35, 5.7, TILE, 0], board(240.4, 14.45, 4.35, 4.95, 3.2, '#c02a28'),
    ...fence('gate', 237, 243.8, 15.2, { h: 2.1, col: '#8f9a96' }), [248.6, 14.8, 1.5, 0.08, 0.8, 2.6, '#c02a28', 0], ...fence('blocks', 250, 432.6, 15, { h: 2, col: '#9a8a78' }), [103, 18, 3.2, 1.8, 0, 2.3, '#6a5a4a', 1], [103, 18, 3.6, 2.2, 2.3, 2.45, '#7a7672', 0],
    ...[464, 467.8].map(s => post(s, 14.6, 0.16, 4, '#8f9498')), [465.9, 14.6, 2, 0.06, 3.5, 4.3, '#c02a28', 0],
    // north: pink-cream wall, old brick wall, wall beside the filling station
    ...fence('camp', 270, 440, -15, { h: 2.3, col: '#e4c6a4' }), ...fence('brick', 440, 549, -15, { h: 1.9 }), ...fence('site', 135, 147, -17, { h: 2.2, col: '#4a7aa8' }), ...wall(164, 170.8, -19, 1.8, '#c9c4b4', '#a8a498'),
  ],
  trees: { size: 1, rows: [], gaps: [] },
  plants: [
    T(33, -13, 'sau', 1.5), T(51, -13, 'xacu', 1.6), T(60, -14, 'xacu', 1.5), ...[118, 134, 150, 166, 184, 202, 220, 232].map((s, i) => T(s, 21 + (i % 3) * 3, i % 2 ? 'xacu' : 'sau', 1.4)), ...[262, 284, 306, 330, 352, 374, 396, 418].map((s, i) => T(s, 19 + (i % 3) * 3, i % 3 ? 'nhan' : 'xacu', 1.2)),
    T(452, 11, 'xacu', 1.4), ...[474, 484, 495, 505, 516, 526].map(s => T(s, 11, 'xacu', 1.2)), T(138, -20, 'xacu', 1.2), T(144, -23, 'nhan', 1), ...[276, 296, 322, 346, 370, 412, 430].map((s, i) => T(s, -21 - (i % 2) * 3, i % 2 ? 'keo' : 'xacu', 1.2)),
    ...[443, 449, 456, 463, 471, 478, 486, 494, 502, 510, 518, 526].map((s, i) => T(s, -17.5 - (i % 2) * 2, i % 4 === 2 ? 'nhan' : 'bui', i % 4 === 2 ? 0.8 : 1.2)), T(500, -24, 'keo', 1.3),
  ],
  palms: [[310, -20], [358, -21], [378, -20]],
};
// LANES6: the map has a lane through these walls or gates; an opening of 4.4 m keeps the lane passable.
for (const [s, e] of [[298.1,-15],[295.6,15.1]]) SURVEY.boxes = SURVEY.boxes.flatMap(b => { if (b[4] >= 1.7 || Math.abs(b[1] - e) > b[3] + 1 || Math.abs(b[0] - s) > b[2] + 2.2) return [b]; const o = []; for (const [p, q] of [[b[0] - b[2], s - 2.2], [s + 2.2, b[0] + b[2]]]) if (q - p > 0.3) o.push([(p + q) / 2, b[1], (q - p) / 2, ...b.slice(3)]); return o; });
export default SURVEY;
