// Phố Trưng Vương, metres 0 to 324 (from Phố Lê Lợi to Phố Phó Đức Chính), noted by eye in Street View (Google car, May 2026, both sides, a stop every 10 m).
// Only what was seen is written down; no picture is copied. s = metres from the north end, e = metres to the side, + = left (south-east), - = right (towards the citadel).
// line = the street as mapped (© OpenStreetMap contributors). In the pictures the carriageway lies up to 3 m beside the mapped line, first to the left, then to the right: `MID`, used as V.shift; e is always counted from the mapped line.
// The mouth of Phố Đốc Ngữ and of Ngõ 1 lies 3-4 m farther on the map than in the pictures: the houses beside it are moved that much (`far`), fading out to s 139.
// Positions are good to about 2 m (beside those two mouths 4 m), widths to about 0.5 m. A last 1 = not seen, the look is a guess.
import { rails, cabinet, parasol, canopy, wall, globeLamp, gate, fence } from '../survey-kit.mjs';
const MID = [[0, 0], [12, 1.4], [30, 2.6], [72, 2.4], [102, 2.3], [130, 3], [142, 3.4], [154, 2.7], [164, 1], [174, -0.2], [184, -1.2], [194, -2.1], [215, -2.7], [235, -2.2], [256, -1], [276, 0.4], [306, 1.6], [316, 0.8], [324, 0]];
const mid = (s) => { let i = 1; while (i < MID.length - 1 && s > MID[i][0]) i++; const [a, u] = MID[i - 1], [b, v] = MID[i]; return u + (v - u) * (s - a) / (b - a); };
const far = (list) => list.map(([a, b, ...r]) => [...[a, b].map(s => s >= 139 ? s : +(s + 3.8 * (139 - s) / 39).toFixed(1)), ...r]);
// paving between the edge of the pavement and the fronts, `to` = distance of the front from the mapped line
const pv = (a, b, to) => { const o = Math.sign(to), out = []; for (let s = a; s < b - 0.1; s += 6) { const t = Math.min(b, s + 6), k = mid((s + t) / 2) + o * 5.6; if ((to - k) * o > 0.4) out.push([s, t, ...(o > 0 ? [k, to] : [to, k])].map(v => +v.toFixed(2))); } return out; };
const bars = (a, b, e, h, col) => { const m = (a + b) / 2, l = (b - a) / 2, n = Math.round((b - a) / 0.25); return [[m, e, l, 0.03, 0.12, 0.24, col, 1], [m, e, l, 0.03, h - 0.12, h, col, 1], ...Array.from({ length: n + 1 }, (_, i) => [+(a + (b - a) * i / n).toFixed(2), e, 0.02, 0.02, 0.12, h, col, 0])]; };
const post = (s, e, h, col, w = 0.3) => [[s, e, w, w, 0, h, col, 1], [s, e, w + 0.08, w + 0.08, h, h + 0.12, col, 0]];
const W = '#ffffff', RED = '#a8442e', WHITE = { post: '#e8e2d0', plinth: '#e2dccb', bar: '#4a4540', ph: 0.55, h: 1.9, step: 2.7, gap: 0.34, w: 0.18 }, ROUND = { round: true };
export default {
  name: 'Phố Trưng Vương', len: 324,
  line: [[21.1422863, 105.5087603], [21.1422442, 105.5086947], [21.1421502, 105.5085934], [21.1420183, 105.5084548], [21.1416591, 105.5080751], [21.1414649, 105.5078747], [21.1413491, 105.5077547], [21.1409803, 105.5075742], [21.1400633, 105.5071238], [21.1399033, 105.5070303]],
  shift: MID, reach: 40,
  drop: [[24, 78, 8, 24.5], [78, 100, 8, 40], [103, 141, 8, 30], [150, 214, 8, 30], [211, 240, 5, 20], [248, 270, 20, 34], [264, 297, 7, 34], [13, 60, -20, -5], [98, 113, -30, -4], [142, 159.5, -56, -6], [181, 192, -18, -10], [232, 258, -36, -6], [160, 219, -50, -28], [310, 322, 14, 50]],
  zone: [[12, 311, 5, 40], [12, 306, -30, -5]],
  pave: [...pv(24, 78, 8.9), ...pv(78, 97, 16), ...pv(103, 121, 10.1), ...pv(121, 147, 11.1), ...pv(148, 163, 10.2), ...pv(163, 185, 6), ...pv(185, 212, 5), ...pv(212, 236, 6.4), ...pv(236, 247, 5.5), ...pv(247, 268, 5.9), ...pv(268, 300, 7.8), ...pv(304, 323, 10.6),
    ...pv(14, 61, -6.8), ...pv(66, 90, -6), ...pv(101.6, 115, -7.6), ...pv(115, 147, -5.4), ...pv(147, 165, -4.7), ...pv(165, 186, -8), ...pv(186, 222, -10.3), ...pv(222, 233, -12), ...pv(233, 257, -11.4), ...pv(257, 268, -9), ...pv(268, 303, -7.6), ...pv(303, 309, -6)],
  rows: [
    // LEFT, from Phố Lê Lợi to the bank
    { e: 9.4, d: 9, list: [
      [24.9, 30.8, 1, '#c9b98a', 'f', ['a', '#6a645a'], 'n', -1, 0, { top: ['wall', '#a9a59a'], flank: ['p', '#c9b98a'] }],
      [31, 35.1, 2, '#d6d3c8', ['c', '#7a4a3c'], ['a', '#5a5a5e'], 'b', ['ĐIỆN THOẠI · PHỤ KIỆN', 1.7, '#3a78c8', W, 2.9], 0, { rail: ['bars', '#e6e4dc'], bal: ['s', 1] }],
    ] },
    { e: 9.1, d: 10, list: [
      [35.2, 40.1, 2, '#ddd2b8', ['g', '#9aa0a6'], ['a', '#3f8a6a'], 'b', ['SỬA XE MÁY', 1, '#2a4fa8', W, 2.9], 0, { rail: ['posts', '#b9b2a0'], bal: ['r', 1.1] }],
      [40.2, 46.9, 3, '#e6dfd0', 'f', ['a', '#6a6660'], ['b', '#8a4a42'], ['QUÁN ĂN', 'v', '#2f6fb8', '#ffe14a'], ['s', '#6a5a4c', 0.9], { rail: ['bars', '#efece2'], bal: ['s', 1.1], pots: 4 }],
      [47, 51, 4, '#e3bd88', 'f', ['g', '#7a4a2a'], ['gcc', '#ecd2a4'], -1, 0, { low: '#c98a50' }],
      [51.1, 54.6, 2, '#dcd8cc', ['a', '#6a5a4c'], ['a', '#4a3a34'], 'g', -1, 0],
      [54.8, 56.8, 1, '#e6e3da', 'm', 'd', 'n', -1, 0],
    ] },
    // low yellow house, on its terrace a room of blue corrugated sheet, three shops
    { e: 8.8, d: 9, list: [
      [56.9, 63.2, 2, '#d8a85a', ['m', '#6a4a3c'], ['a', '#7d7b78'], ['m', '#3a68b0'], -1, ['s', '#7a4a3a', 0.8], { rail: ['bars', '#b9bcbe'], bal: ['r', 0.8] }],
      [63.3, 66.1, 2, '#d8a85a', ['m', '#6a4a3c'], ['a', '#5a5a5c'], ['m', '#3a68b0'], ['ĐIỆN THOẠI · PHỤ KIỆN', 1.9, '#1a1a1c', W, 2.9], 0],
      [66.2, 69.6, 2, '#8f8578', ['m', '#6a4a3c'], 'o', ['m', '#3a68b0'], ['TRÀ SỮA · NƯỚC ÉP', 2.3, '#e8b420', '#c8282f', 2.7], 0, { room: 'cafe' }],
    ] },
    { e: 8.2, d: 13, list: [[69.8, 77.6, 1, '#efece2', 'f', ['g', '#e6e0d2'], 'n', ['MẸ VÀ BÉ', 2.1, '#f2f0ea', '#cfc2a0', 3.1], 0, { room: 'clothes', h: [3.3, 3], flank: ['p', '#e9e6dc'] }]] },
    // the tall glass house of two banks, set back behind a stone forecourt and a wide stair
    { e: 17, d: 18, list: [[78.2, 95.2, 4, '#7f97a4', 'f', ['g', '#4a5a66'], 'g', [['NGÂN HÀNG', 0.9, '#c8282f', W, 4.3, 0, 0.62], ['NGÂN HÀNG', 0.9, '#23309a', W, 4.3, 0.62, 1], ['LỚP HỌC THÊM', 2.4, '#e4707a', '#d3202a', 11, 0.2, 0.98]], 0, { h: [5.2, 3.1], flank: ['p', '#8aa0ac'] }]] },
    // noodle shop at Ngõ 1 and the narrow houses behind it
    { e: 10.2, d: 13, list: far([
      [100, 103.2, 3, '#efece4', ['r', '#3f7a6a'], 'o', 'b', ['BÚN · PHỞ · CHÁO', 1.3, '#e0532c', W, 3.4], ['s', '#2a2826', 0.9], { flank: ['w', '#efece4'], ac: 2, rail: ['bars', '#c9ccce'], room: 'eatery' }],
      [103.3, 106.2, 3, '#e6dfcf', 'f', ['x', '#cfc3a0'], 'b', -1, ['s', '#3a3a3c', 1], { rail: ['posts', '#d9cfb4'], pots: 3 }],
      [106.3, 109.7, 3, '#e6c79c', 'f', ['x', '#c9bfa0'], 'b', ['SIÊU THỊ MINI', 1.8, '#2a5ab4', W, 3.2], 0, { rail: ['posts', '#e3c79a'], low: '#2f55b0' }],
      [109.8, 113.1, 4, '#ecc98c', 'f', ['a', '#8a8a88'], 'b', -1, 0, { rail: ['posts', '#f0d8a8'], bal: ['r', 1], pots: 5 }],
      [113.2, 116.5, 4, '#5a9fc4', 'f', ['a', '#6f8a90'], 'b', -1, 0, { rail: ['posts', '#a9c9d0'], bal: ['r', 1] }],
      [116.6, 120.4, 4, '#cfd2d4', 'f', ['a', '#8a8a8c'], 'b', -1, ['s', '#8f9498', 0.9], { rail: ['posts', '#bfc8cc'], bal: ['r', 1], flank: ['p', '#e4e4e2'] }],
    ]) },
    { e: 11.2, d: 13, list: far([
      [120.6, 124.1, 1, '#a8a090', 'b', ['a', '#5a4a42'], 'n', ['QUÁN ĂN', 'v', '#c8282f', W], 0], [124.2, 127.4, 1, '#e4e2dc', 'f', ['a', '#a49c90'], 'n', -1, ['s', '#3a5a9c', 1]],
      [127.6, 131.5, 3, '#9aa0a2', 'f', ['a', '#c4c8cc'], ['b', '#6a6f72'], ['PHOTOCOPY · IN ẤN', 'vl', '#c9ccca', '#c8282f'], 0, { rail: ['posts', '#c9ced2'], bal: ['r', 1] }],
      [131.6, 135, 3, '#cdd4d2', 'f', ['x', '#d8d4c8'], 'w', -1, ['s', '#7fae98', 0.9], { rail: ['posts', '#d5dad6'] }],
      [135.1, 138.8, 3, '#e0cf9c', 'f', ['v', '#3f5a48'], 'b', -1, 0, { rail: ['posts', '#e6d8b0'], bal: ['r', 1], pots: 4 }],
    ]) },
    { e: 11.4, d: 11, at: 141, list: [[138.9, 143.4, 3, '#a9a59c', 'f', 'o', ['bs', '#3f6a5a'], ['CẮT TÓC NAM NỮ', 0.9, '#e6d23a', '#2a3f8a', 2.7], ['s', '#3a4a5a', 1.3], { ac: 2, room: 'salon' }]] },
    // behind the bend: teal shop for air conditioners, a low shop, the tall narrow white house
    { e: 10.6, d: 12, at: 152, list: [
      [147.8, 152, 2, '#1f9aa0', 'f', ['g', '#dfe6e6'], ['m', '#1f97a0'], [['ĐIỆN LẠNH · MÁY GIẶT', 0.7, '#17868e', W, 3.3], ['ĐIỆN MÁY', 1.9, '#1f9aa0', W, 4.4]], 0, { h: [4, 3.8], flank: ['p', '#c9ccca'] }],
      [152.1, 156, 1, '#dcd4bc', 'f', ['x', '#cbb483'], 'n', -1, ['s', '#a9a49a', 0.9]],
    ] },
    { e: 10.3, d: 21, list: [[156.1, 160.2, 4, '#e9eaea', 'f', ['p', '#4f9a7c'], 'g', ['CÔNG TY', 1.1, '#2460b8', '#2460b8', 3.4], 0, { flank: ['w', '#e4e5e4'] }]] },
    // political school: long house of two storeys, open gallery between two projecting ends (the boxes below)
    { e: 13.2, d: 16, list: [[165.7, 211.1, 2, '#f1ebdc', ['h', RED], ['w', '#b07a48'], 'b', -1, 0, { h: [4.6, 4.2], rail: ['posts', '#f2eee2'], flank: ['w', '#ecdcc4'] }]] },
    { e: 8.4, d: 4.4, list: [[207.3, 211.2, 1, '#ece6d6', ['h', RED], 'h', 'n', -1, 0]] },
    // red café with rooms for singing, three storeys
    { e: 7.2, d: 13, list: [[216.7, 235.3, 3, '#d98a4c', 'f', ['g', '#c8242a'], 'g', ['CAFÉ GÓC PHỐ', 0.9, '#b81f26', W, 3.3, 0.3, 0.62], 0, { room: 'cafe', flank: ['p', '#d98a4c'], h: [4, 3.1] }]] },
    { e: 5.6, d: 8, list: [
      [235.8, 238.6, 1, '#3a3634', 'f', ['g', '#8a8f92'], 'n', ['THẨM MỸ · SPA', 1, '#1f1d1a', '#d9b45a', 2.8], 0], [238.7, 241.8, 1, '#3a3634', 'f', ['f', '#cdb88a'], 'n', ['THẨM MỸ · SPA', 1.1, '#1f1d1a', '#d9b45a', 2.8], 0], [241.9, 244.7, 1, '#3a3634', 'f', 'g', 'n', ['THẨM MỸ · SPA', 1.1, '#1f1d1a', '#d9b45a', 2.8], ['s', '#3a5a9c', 1.2], { room: 'salon' }],
    ] },
    { e: 14.5, d: 8, list: [[236, 244.6, 3, '#e2dfd6', 'f', 'n', 'w', -1, 0]] },
    // public office: guard house, three storeys in the yard, its middle stepping forward
    { e: 8.4, d: 4.2, list: [[248, 252, 1, '#e3d9bd', ['h', RED], 'h', 'n', -1, 0]] },
    { e: 22.5, d: 10, list: [[248.3, 255.6, 3, '#f0ece2', ['h', '#a8543c'], ['h', '#f0ece2'], ['s', '#7a8a4a'], -1, 0], [262, 268.9, 3, '#f0ece2', ['h', '#a8543c'], ['h', '#f0ece2'], ['s', '#7a8a4a'], -1, 0]] },
    { e: 21.4, d: 11, list: [[255.7, 261.9, 3, '#f0ece2', ['g', '#a8543c'], ['g', '#5a4a3c'], 'b', [['CÔNG TY', 1.4, '#c8282f', '#ffe14a', 6.6, 0.1, 0.9], ['CÔNG TY', 0.7, '#2a62c0', W, 10.2, 0.1, 0.9]], 0]] },
    // nursery school: guard house, a block of three storeys beside the yard, another one at its end
    { e: 10, d: 4.2, list: [[278.6, 283.3, 1, '#ece2c4', ['h', RED], 'h', 'n', -1, 0]] },
    { e: 14.8, d: 24, list: [[268, 282.8, 3, '#e8c684', ['h', '#8a3f30'], ['g', '#d8a24a'], 'b', -1, 0, { flank: ['w', '#e8c684'], rail: ['posts', '#efe6d0'], pots: 8, h: [3.6, 3.3] }]] },
    { e: 25.5, d: 12, list: [[283.2, 295.7, 3, '#efe6d0', ['h', '#8a3f30'], ['g', '#4f8ad0'], 'b', -1, 0, { rail: ['posts', '#e6c890'], pots: 8, h: [3.6, 3.3] }]] },
    // old blackened house at Ngõ 1 phố Phạm Ngũ Lão and its grey neighbour
    { e: 10.4, d: 20, list: [[304.8, 307.9, 4, '#9a8a66', 'f', ['x', '#8f8a86'], 'b', ['QUÁN ĂN', 2.5, '#d3402c', W, 3.5], ['s', '#3a4a5c', 1.1], { flank: ['w', '#a8956a'] }]] },
    { e: 10.4, d: 8, list: [[308, 310.6, 3, '#9fa09a', 'f', ['x', '#9a9a94'], ['m', '#9aa39e'], -1, 0]] },

    // bank on brown stone, a stair of nine steps, and a low shop
    { e: 10.9, d: 15, list: [[310.9, 319, 5, '#e4e0d8', 'f', ['g', '#8a6a4a'], 'w', [['NGÂN HÀNG', 1.9, '#f2f0ea', '#c8282f', 5.4], ['NGÂN HÀNG', 2, '#8fb84a', '#d3302a', 7.6, 0.05, 0.95]], 0, { h: [5.2, 3.4], low: '#a8805a', flank: ['p', '#dcd8ce'] }]] }, { e: 11.2, d: 9, list: [[319.2, 321.8, 1, '#d8d4c8', 'm', ['a', '#d8d8d4'], 'n', -1, ['s', '#3a3a3c', 1]]] },

    // RIGHT, from Phố Lê Lợi to Ngõ 19
    { e: -6.9, d: 5.6, list: [[14.8, 17.6, 1, '#d8342c', 'f', ['g', '#d3302a'], 'n', ['ĐIỆN THOẠI · PHỤ KIỆN', 1.5, '#d8342c', W, 2.7], 0, { flank: ['p', '#d8342c'] }]] }, { e: -6.9, d: 11, list: [
      [17.7, 25.2, 1, '#d8d2c0', 'm', ['a', '#5a5652'], 'n', ['CƠ KHÍ · HÀN XÌ', 1, '#f0f0ec', '#2a2a2c', 2.8], 0],
      [25.3, 28.7, 2, '#cfa858', ['a', '#7a4a34'], ['a', '#8f8a80'], 'w', -1, ['s', '#6a4a34', 0.9]], [28.8, 32.4, 2, '#d3b45c', 'f', ['d', '#4a2f22'], ['w', '#4a3a2c'], -1, ['s', '#6a4a34', 0.8]],
      [32.5, 36.7, 2, '#d0b884', ['a', '#7a3f30'], 'o', 'w', ['PHÒNG KHÁM', 1, '#1f7a5a', W, 2.8], ['s', '#5f7f74', 1], { room: 'clinic' }],
      [36.8, 41.5, 4, '#d8cdb4', ['r', '#5f7f9a'], 'o', 'b', ['QUÀ TẶNG', 1.2, '#2a3f9a', '#ffd93b', 2.9], 0, { rail: ['posts', '#d9cba6'], bal: ['r', 1], pots: 6, room: 'goods', flank: ['p', '#cfc8b8'] }],
      [41.6, 47.2, 1, '#e6dccb', 'f', ['g', '#8aa0b0'], 'n', ['CẮT TÓC NAM NỮ', 0.9, '#3a72b4', W, 2.9], 0, { top: ['posts', '#c9b890'], room: 'salon' }],
      [47.3, 51.3, 3, '#c9a04a', ['r', '#5a6a6e'], ['a', '#4a4644'], ['g', '#1f2a3a'], -1, 0],
      [51.4, 54.4, 3, '#ecebe6', 'f', 'g', 'b', ['THỜI TRANG', 1.8, '#e4dccb', '#3a3a3a', 2.9], 0, { room: 'clothes' }],
      [54.5, 57.3, 2, '#d8d6d0', ['k', '#9aa0a4'], ['x', '#8f8f8c'], 'n', [['THỜI TRANG', 0.7, '#7a2028', W, 2.7], ['THỜI TRANG', 1.9, '#8a2430', W, 3.7]], 0, { flank: ['p', '#d8d6d0'] }],
    ] },
    { e: -6.9, d: 4, list: [[57.4, 60, 1, '#9a8f80', ['c', '#8a8478'], 'e', 'n', -1, 0, { flank: 'b' }]] },
    // electric goods, chemists, narrow houses, the corner of Phố Đốc Ngữ
    { e: -5.9, d: 11, list: [
      [66.5, 69.8, 3, '#dfe2e4', ['k', '#9aa0a4'], 'o', 'w', [['ĐIỆN MÁY', 0.8, '#2f8a4a', W, 2.8], ['ĐIỆN MÁY', 1.9, '#eceef0', '#d3202a', 3.9], ['ĐIỆN MÁY', 1.4, '#c8282f', W, 6], ['ĐIỆN MÁY', 1.8, '#2f6fd0', W, 7.6]], 0, { flank: ['w', '#d8d4c8'], room: 'goods' }],
      [69.9, 72.6, 3, '#6a5048', ['k', '#9aa0a4'], 'g', 'w', ['NHÀ THUỐC TÂM AN', 2.3, '#1f8a4a', W, 3.2], 0],
      [72.7, 75.6, 4, '#d8c49a', 'f', ['a', '#8a6a4a'], 'b', -1, 0, { rail: ['posts', '#e8c880'], bal: ['r', 1], vine: 2 }],
      [75.7, 78.8, 4, '#b8bcc0', 'f', ['a', '#6a6a6c'], 'b', -1, 0, { ac: 1, rail: ['bars', '#8f9498'] }],
      [78.9, 87.6, 3, '#efeeea', 'f', ['x', '#9a9488'], 'b', ['NHÀ THUỐC TÂM AN', 2.1, '#1f7a4a', W, 3.2, 0, 0.75], ['s', '#d89a3a', 0.8], { flank: ['w', '#efeeea'], vine: 3, rail: ['bars', '#5a5a5c'] }],
    ] },
    { e: -6, d: 14, list: [[101.8, 105.2, 4, '#8f9498', 'f', 'g', 'b', [['CẮT TÓC NAM NỮ', 2.5, '#2a2420', '#d8b86a', 3.2], ['THẨM MỸ · SPA', 1.4, '#6a5a7a', W, 6]], 0, { rail: ['bars', '#c9b27a'], flank: ['w', '#9d9a90'], room: 'salon' }]] },
    // old hall: a wide window grid over a deep porch
    { e: -7.6, d: 26, list: [[106.6, 114, 3, '#d6c49a', 'f', 'n', 'o', -1, 0, { h: [5.2, 3.7] }]] }, { e: -6, d: 27.6, list: [[105.3, 106.5, 3, '#c4beb0', 'f', 'n', 'n', -1, 0, { h: [5.2, 3.7] }], [114.1, 115.3, 3, '#c4beb0', 'f', 'n', 'n', -1, 0, { h: [5.2, 3.7] }]] },
    // guard houses of the public offices
    { e: -7.2, d: 5, list: [[143.2, 146.6, 1, '#dcc48c', ['h', '#9a5040'], 'h', 'n', -1, 0]] },
    { e: -11.6, d: 6, list: [[179.2, 185.4, 1, '#e6dcc0', ['h', RED], 'h', 'n', -1, 0]] },
    // the white town hall behind its garden, two wings and a middle, arched windows
    { e: -34, d: 12, list: [[171.2, 208.8, 2, '#f1efe8', ['h', '#a8482e'], ['v', '#e4e6e2'], ['c', '#f6f4ee'], -1, 0, { h: [4.6, 4] }]] },
    { e: -30.5, d: 17, list: [[162.6, 171, 2, '#f1efe8', ['h', '#a8482e'], ['v', '#e4e6e2'], ['c', '#f6f4ee'], -1, 0, { h: [4.6, 4], flank: ['w', '#f1efe8'] }], [209, 217.4, 2, '#f1efe8', ['h', '#a8482e'], ['v', '#e4e6e2'], ['c', '#f6f4ee'], -1, 0, { h: [4.6, 4], flank: ['w', '#f1efe8'] }]] },
    // fire brigade: low office beside the engine shed
    { e: -12.2, d: 12, list: [[224.3, 232.9, 2, '#e0d2a4', 'f', ['d', '#8a4a34'], 'w', ['CÔNG TY', 1.1, '#c8282f', '#ffe14a', 3.9], 0]] },
    // empty grey block behind the sheet fence, its stair tower (a front of 2 m before the long house that stands there already)
    { e: -8.8, d: 2.2, list: [[267.9, 287.8, 2, '#c4c6c2', 'f', 'n', ['b', '#5a6a74'], -1, 0, { rail: ['posts', '#c9c4b4'] }], [287.9, 290.4, 3, '#a9aca8', 'f', 'n', 'n', -1, 0], [290.5, 301.5, 2, '#c4c6c2', 'f', 'n', ['b', '#5a6a74'], -1, 0, { rail: ['posts', '#c9c4b4'] }]] },
  ],
  known: [],
  boxes: [
    // LEFT: stair of the bank, slats over the top storey, the two cash boxes, its parasols
    ...Array.from({ length: 7 }, (_, i) => [86.7, 13.4 + i * 0.26 + 0.9, 8.2 - i * 0.1, 1.9 - i * 0.26, i * 0.18, (i + 1) * 0.18, i % 2 ? '#5a5250' : '#6a625e', i ? 0 : 1]),
    [86.7, 17.4, 8.5, 0.5, 14.6, 16.6, '#4a4240', 0], ...Array.from({ length: 6 }, (_, i) => [86.7, 16.86, 8.5, 0.04, 14.8 + i * 0.3, 14.92 + i * 0.3, '#7a6e66', 0]), [86.7, 16.2, 8.4, 0.8, 4.95, 5.05, '#5a7a80', 0],
    [79, 10.9, 1, 0.8, 0, 2.7, '#c8282f', 1], [79, 10.05, 0.6, 0.03, 0.3, 2.1, '#6a2a2a', 0], [95, 9.8, 1.3, 1, 0, 2.6, '#1f3f9a', 1], [94.6, 8.77, 0.75, 0.03, 0.3, 2, '#cfe0ec', 0],
    ...parasol(82.3, 12.2, '#b06a44', '#d8b89a', 1.5), ...parasol(85, 12.2, '#cbb8a0', null, 1.5), ...parasol(88, 12.2, '#3a5fc0', '#e4e6ea', 1.5),
    // steps before the narrow houses
    ...far([[100.2, 103, '#2a2826'], [103.4, 106.1, '#3a3634'], [106.4, 113, '#a8553a'], [113.3, 120.2, '#4a4a4c']]).map(([a, b, c]) => [(a + b) / 2, 9.7, (b - a) / 2, 0.45, 0, 0.3, c, 1]),
    // stair of the bank
    ...Array.from({ length: 6 }, (_, i) => [315.6, 10.3 - (5 - i) * 0.28, 2.6, 0.16, 0, (i + 1) * 0.17, i % 2 ? '#5a5450' : '#6a645e', i ? 0 : 1]),
    // political school: fence on a low wall, posters on it, gate with red-brown pillars
    ...rails(163.3, 168, 6.5, WHITE), ...rails(168, 175, 6.2, WHITE), ...rails(175, 181, 5.9, WHITE), ...rails(181, 184.6, 5.6, WHITE), ...rails(189.9, 196, 5.3, WHITE), ...rails(196, 204.9, 4.9, WHITE), ...rails(206.8, 212, 4.5, WHITE),
    ...gate(185.1, 189.4, 5.45, { post: '#7a2f2a', h: 2.5, w: 0.38, leaf: '#3a3633' }),
    ...[[168.4, 6.3, 0.5, '#c8282f'], [177.4, 5.7, 0.9, '#d3302a'], [181.9, 5.45, 0.6, '#2f8a5a'], [193.3, 5.15, 0.8, '#e6d8cc'], [198, 4.75, 0.85, '#c8282f'], [202.4, 4.75, 0.95, '#2a4fb0']].map(([s, e, l, c]) => [s, e, l, 0.03, 0.5, 1.9, c, 0]), [177.4, 5.66, 0.5, 0.02, 1.2, 1.6, '#f0d84a', 0], [198, 4.71, 0.5, 0.02, 1.1, 1.6, '#f0d84a', 0], [193.3, 5.11, 0.35, 0.02, 1, 1.5, '#c8282f', 0],
    [212.2, 16, 0.12, 11.4, 0, 1.7, '#e6e2d6', 1],
    // its peach pilasters, the two projecting ends, the round porch in the middle with a red cloth
    ...Array.from({ length: 11 }, (_, i) => 171.7 + i * 3.4).filter(s => s < 185.5 || s > 192.5).map(s => [s, 13.1, 0.28, 0.2, 0, 8.6, '#e6a676', 0]), ...[[165.7, 171.4], [205.3, 211.1]].flatMap(([a, b]) => [[(a + b) / 2, 12.9, (b - a) / 2, 0.4, 0, 8.7, '#f1ebdc', 1], ...[a + 0.35, b - 0.35].map(s => [s, 12.5, 0.35, 0.06, 0, 8.7, '#e6a676', 0]), ...[1.1, 5.6].map(y => [(a + b) / 2, 12.47, 0.75, 0.04, y, y + 2, '#5a6a72', 0])]),
    ...[186, 188, 190, 192].map(s => [s, 10.9, 0.24, 0.24, 0, 7.6, '#f4efe2', 1]), [189, 11.9, 3.6, 1.3, 4.3, 4.6, '#ece4d2', 0], [189, 11.9, 3.7, 1.4, 7.6, 8.2, '#ece4d2', 0], [189, 10.7, 3.1, 0.04, 6.5, 7.5, '#c8282f', 0],
    // café: terrace, glass storeys between orange piers, red roof far over the front, red band
    [226, 5.9, 9.3, 1.3, 0, 0.25, '#5a5048', 1], ...[216.95, 220.6, 224.2, 227.8, 231.4, 235.05].map(s => [s, 7.1, 0.5, 0.12, 4, 10.1, '#e08a4a', 0]), [226, 12.6, 10.4, 7.2, 10.3, 10.6, '#c8282f', 0], [226, 7, 9.3, 0.3, 3.1, 3.4, '#a81c24', 0], [226, 7.1, 9.3, 0.1, 6.9, 7.3, '#ece6dc', 0],
    // public office: fence, shut and open gates, carport
    [247.4, 14, 0.12, 8.5, 0, 1.7, '#ddd6c4', 1], ...rails(247.4, 251.8, 5.4, { ...WHITE, post: '#a8a294', plinth: '#d8d0bc', step: 2.2 }), ...gate(252.4, 256, 5.6, { post: '#a8a294', h: 2.4, w: 0.32, leaf: '#4a5a4a' }), ...rails(256.6, 262, 6, { ...WHITE, post: '#a8a294', plinth: '#d8d0bc' }), ...rails(262, 267.8, 6.5, { ...WHITE, post: '#a8a294', plinth: '#d8d0bc' }), ...canopy(262.4, 267.4, 10, 15, '#8a3a34', 2.4),
    // nursery school: fence with painted boards, gates, wall with the name
    ...rails(268.4, 278, 7.4, { ...WHITE, post: '#efe6cc', plinth: '#efe6cc', bar: '#b9bcb8', step: 2.4 }), ...rails(278, 283.7, 7.6, { ...WHITE, post: '#efe6cc', plinth: '#efe6cc', bar: '#b9bcb8', step: 2.4 }), ...[271.7, 278.3].flatMap(s => [[s, 7.3, 1.1, 0.04, 0.5, 1.8, '#cfe0ea', 0], ...[[-0.7, '#e0703a'], [-0.2, '#5fa84a'], [0.4, '#d3a83a'], [0.8, '#4f7fc0']].map(([d, c], i) => [s + d, 7.24, 0.18, 0.02, 0.8 + i % 2 * 0.3, 1.2 + i % 2 * 0.3, c, 0])]),
    ...[284, 286.1, 290.4].flatMap(s => post(s, 7.8, 2.3, '#efe6cc', 0.28)), ...bars(284.3, 285.8, 7.8, 1.9, '#dfe2e4'), ...bars(286.4, 290.1, 7.8, 1.9, '#dfe2e4'), [292.3, 7.9, 1.7, 0.15, 0, 1.9, '#7a2a26', 1], [292.3, 7.72, 1.1, 0.02, 1.1, 1.4, '#d8b45a', 0], [290.9, 7.68, 0.22, 0.03, 1.3, 1.75, '#e8c23a', 0],
    ...rails(294.1, 299.4, 8.2, { ...WHITE, post: '#efe6cc', plinth: '#efe6cc', bar: '#5a8a6a', step: 1.8 }), ...[295, 296.8, 298.6].map(s => [s, 8.25, 0.7, 0.05, 0.4, 1.7, '#3f8a6a', 0]), [299.6, 18, 0.12, 10, 0, 1.9, '#8a7a9a', 1],
    // RIGHT: the shed still being built at Ngõ 19: brick, posts, blue cloth
    [58.8, -9, 1.4, 2, 3.5, 4.3, '#2a55a8', 0], [57.6, -6.6, 0.2, 0.2, 0, 2.6, '#a8705a', 1], [60.2, -6.6, 0.2, 0.2, 0, 2.6, '#a8705a', 1],
    // porch of the old hall: steps, two green doors, the slab over them
    ...Array.from({ length: 5 }, (_, i) => [110.3, -5.2 - i * 0.28, 3.7, 0.9, i * 0.17, (i + 1) * 0.17, i % 2 ? '#b0a48e' : '#c4b79e', i ? 0 : 1]), ...[108.4, 112.2].flatMap(s => [[s, -7.5, 1.3, 0.05, 0.85, 3.7, '#3a4438', 0], [s, -7.44, 0.03, 0.02, 0.85, 3.7, '#23281f', 0]]), [110.3, -6.4, 3.75, 1.3, 4.5, 5, '#d8d2c2', 0], [110.3, -7.5, 0.35, 0.05, 1.6, 3.4, '#cfc8b4', 0],
    // public offices up to the main gate: fence, wall with the name, three gates
    ...rails(115.6, 134.2, -5.6, { post: '#8a8574', plinth: '#b9ad8c', bar: '#5a5648', ph: 0.45, h: 1.7, step: 2.6, gap: 0.3, w: 0.12 }), [135.7, -5.7, 1.3, 0.15, 0, 1.9, '#c9b48a', 1], [135.7, -5.52, 0.9, 0.02, 0.9, 1.5, '#8a5a34', 0],
    ...gate(137.4, 141.4, -5.6, { post: '#8a3a32', h: 2.3, w: 0.33, leaf: '#4a4a48', cap: '#8a3a32' }), ...post(143.2, -5.4, 2.3, '#8a3a32', 0.33), ...bars(141.8, 142.8, -5.5, 1.8, '#4a4a48'), ...rails(147, 154, -4.9, { ...WHITE, post: '#ece8da' }),
    ...gate(154.8, 158.4, -5.3, { post: '#8f8d86', h: 2.6, w: 0.42, leaf: '#2f2d2b', open: false }), [161, -4, 1.15, 0.7, 0, 0.55, '#9a4a34', 1], [161, -4, 1, 0.6, 0.55, 2.9, '#c4cec0', 1], [161, -4, 0.5, 0.5, 2.9, 3.8, '#3a3c3e', 0], [161, -4, 1.05, 0.65, 3.8, 4.1, '#dcdcd2', 0], [161, -3.38, 0.7, 0.02, 0.9, 1.9, '#7aa87a', 0],
    ...rails(162.6, 168, -6.4, WHITE), ...rails(168, 174, -7.6, WHITE), ...rails(174, 180, -8.5, WHITE), ...rails(180, 185.4, -9.2, WHITE), ...rails(196.7, 205, -10.2, WHITE), ...rails(205, 220.8, -10.5, WHITE),
    ...[185.9, 188.4, 194, 196.2].flatMap(s => post(s, -9.7, 2.6, '#8f8d86', 0.42)), ...bars(186.3, 188, -9.7, 2.1, '#3a3836'), ...bars(194.4, 195.8, -9.7, 2.1, '#3a3836'), ...[188.8, 193.6].map(s => [s, -11.2, 0.04, 1.4, 0.15, 2.2, '#3a3836', 1]),
    // town hall: porch with white columns and its raised roof, fountain
    ...[186.4, 188.4, 191.6, 193.6].map(s => [s, -31, 0.35, 0.35, 0, 8, '#f6f4ee', 1]), [190, -32.3, 4.6, 1.7, 8, 8.7, '#ecebe2', 0], [190, -35, 4.4, 3, 8.7, 10.8, '#f1efe8', 0], [190, -35, 5, 3.6, 10.8, 11.1, '#a8482e', 0], [190, -35, 3.6, 2.4, 11.1, 11.7, '#a8482e', 0], [190, -35, 2, 1.2, 11.7, 12.3, '#a8482e', 0], [190, -20, 1.6, 1.6, 0, 0.5, '#c9c7bc', 1], [190, -20, 0.6, 0.6, 0.5, 1.2, '#d8d6cc', 0],
    ...bars(221.2, 222.6, -10.8, 1.8, '#9aa4a0'), ...post(220.9, -10.7, 2, '#ddd2b4', 0.25), ...wall(222.8, 225.4, -11, 1.7, '#e0d2a4', '#cbbd92'), [228.6, -11.4, 4, 0.8, 0, 0.35, '#a08a78', 1],
    // engine shed: open front on green posts, folding leaves, red sheet
    [245, -19, 12, 8.3, 5.25, 5.4, '#9a3a34', 0], [245, -10.8, 12, 0.07, 4.8, 5.6, '#8f322e', 0], [243.4, -10.68, 3.2, 0.03, 5, 5.5, '#d88a78', 0], [245, -27.2, 12, 0.1, 0, 5.25, '#8a9490', 1], [233.2, -19, 0.1, 8.2, 0, 5.25, '#7a8480', 1], [256.8, -22, 0.1, 5, 0, 5.25, '#7a8480', 1], [245, -19, 11.8, 8.2, 0, 0.04, '#8f8d86', 0],
    ...[233.4, 237.6, 242.5, 247.9, 253.4, 256.7].map(s => [s, -10.9, 0.12, 0.12, 0, 5.2, '#5f7a52', 1]), ...[236.4, 243.5, 248.9, 252.4, 234.6].map((s, i) => [s, -10.8, i === 4 ? 1.1 : 0.9, 0.05, 0.1, 2.7, i % 2 ? '#55704a' : '#647f56', 1]),
    // guard box and gate of the fire brigade, wall, green sheet round the empty block with a low red roof behind it
    [258, -8.6, 0.75, 0.75, 0, 2.4, '#dfe2e0', 1], [258, -7.83, 0.55, 0.02, 1.1, 2, '#6a8a98', 0], [258, -8.6, 0.95, 0.95, 2.4, 2.55, '#c4c8c6', 0], ...[259.4, 261.2, 266.4].flatMap(s => post(s, -8.4, 2.4, '#a8946c', 0.4)), ...bars(259.8, 260.8, -8.4, 1.9, '#3f6b52'), [261.7, -9.6, 0.04, 1.1, 0.1, 1.9, '#3f6b52', 1], [265.9, -9.6, 0.04, 1.1, 0.1, 1.9, '#3f6b52', 1], [263.9, -8.5, 2.2, 0.03, 3.3, 4.2, '#d3302a', 0], [263.9, -8.45, 1.6, 0.02, 3.6, 3.9, '#f0d84a', 0], [261.4, -8.5, 0.04, 0.04, 2.4, 4.3, '#8f9498', 0], [266.3, -8.5, 0.04, 0.04, 2.4, 4.3, '#8f9498', 0],
    ...wall(266.9, 269.2, -8.3, 1.5, '#d8d4c8', '#c4c0b4'), ...fence('site', 269.2, 280, -8.1, { h: 2.3, col: '#2f5a48' }), ...fence('site', 280, 287, -7.6, { h: 2.3, col: '#2f5a48' }), ...fence('site', 287, 302.3, -6.5, { h: 2.3, col: '#2f5a48' }), [277.5, -8.3, 8.2, 0.5, 2.35, 2.42, '#9a4a44', 0], [294, -7.7, 8, 1.1, 2.35, 2.42, '#9a4a44', 0], ...wall(302.4, 306, -6.4, 1.5, '#d8d4c8', '#c4c0b4'), [305.2, -5.9, 1.3, 0.05, 0.5, 2.4, '#c8302c', 0], [305.2, -5.84, 0.9, 0.02, 1.2, 1.7, '#f0d84a', 0],
    // transformer and cabinets on brick feet before the sheet
    [294.6, -5.4, 1.7, 0.5, 0, 0.5, '#a05a3e', 1], [295.4, -5.4, 0.45, 0.4, 0.5, 2, '#b9beb8', 1], [294.4, -5.4, 0.5, 0.4, 0.5, 2.3, '#c4c8c0', 0], [293.4, -5.4, 0.7, 0.4, 0.5, 2, '#b9beb8', 1], [294.5, -5.4, 0.55, 0.5, 2.6, 3.5, '#4a4f50', 0], [294.5, -5.4, 0.8, 0.6, 3.5, 3.8, '#c9cbc4', 0], [292, -5.5, 1, 0.45, 0.3, 1.9, '#d8dad6', 1], [292, -5.5, 1.1, 0.5, 0, 0.3, '#9a4a34', 1],
    // cabinets, lamps with globes
    ...[34, 127.3, 164.4, 249, 296.6, 298.6].flatMap(s => cabinet(s, +(mid(s) + 5.6).toFixed(1))), ...cabinet(210.7, 3.4), ...[47, 109.6, 143.6, 222.6, 271].flatMap(s => cabinet(s, +(mid(s) - 5.2).toFixed(1))),
    ...[117, 149, 185, 198, 224, 270, 290.5].flatMap(s => globeLamp(s, +(mid(s) - 5.3).toFixed(1), 3.8, '#23302a', ROUND)),
  ],
  fence: [],
  trees: { size: 1, rows: [], gaps: [] },
  // every tree where it stands; e = beside the kerb
  plants: [
    ...[[24.7, 'xacu', 1.05], [29.8, 'xacu', 1.1], [43, 'xacu', 1.1], [52, 'xacu', 1], [63.8, 'xacu', 1], [77.6, 'sau', 0.95], [104.8, 'sau', 0.95], [110.8, 'xacu', 1.05], [118, 'xacu', 1.05], [125, 'sau', 0.9], [132, 'xacu', 1.1], [139.5, 'xacu', 0.95], [145.6, 'xoai', 0.95], [152.8, 'xoai', 1.1], [166, 'xacu', 1.1], [170.3, 'banglang', 1.05], [174.1, 'banglang', 1], [178.9, 'banglang', 1.1], [182.5, 'banglang', 1.1], [192, 'banglang', 1.1], [196.1, 'xacu', 1.1], [200.8, 'banglang', 1.05], [209.3, 'banglang', 0.8], [221.4, 'xacu', 1.1], [226.5, 'sau', 1.1], [230.7, 'sau', 1.05], [235.3, 'banglang', 1], [240.3, 'xacu', 1.1], [250, 'banglang', 1.1], [259.8, 'banglang', 1.1], [265.2, 'banglang', 0.9], [269.5, 'banglang', 1.15], [275.1, 'banglang', 1], [281, 'banglang', 1], [294.8, 'xacu', 1.05], [299.2, 'xacu', 1.1], [305.9, 'xacu', 1.15], [310.5, 'xacu', 1.05]].map(([s, k, z]) => [s, +(mid(s) + 5.1).toFixed(1), k, z]),
    ...[[25.7, 'banglang', 1.05], [33.6, 'sau', 1.1], [54.2, 'xacu', 1.1], [60.2, 'sau', 0.95], [73.1, 'banglang', 0.8], [79.3, 'xacu', 1.1], [85.5, 'xacu', 1.1], [111, 'xacu', 1.1], [114.6, 'xacu', 1.05], [122.2, 'xacu', 1.1], [128, 'xacu', 1.1], [134.7, 'phuong', 0.75], [144.5, 'xacu', 1.25], [153.6, 'xacu', 1.1], [166.2, 'xacu', 0.95], [173.6, 'banglang', 1], [182.5, 'xacu', 1.05], [200, 'banglang', 1.1], [206.4, 'banglang', 0.8], [211.9, 'xacu', 1.05], [219.5, 'xacu', 1.1], [225.3, 'banglang', 1], [231.2, 'banglang', 0.9], [273.4, 'xacu', 1.15], [279.4, 'xacu', 1.05], [283.4, 'xacu', 1.2], [297.8, 'xacu', 1], [303.8, 'banglang', 1.1], [307.7, 'sau', 1.05]].map(([s, k, z]) => [s, +(mid(s) - 5.2).toFixed(1), k, z]),
    // in the yards: hedge behind the fence, bushes, garden trees
    ...Array.from({ length: 10 }, (_, i) => [116.8 + i * 1.75, -6.7, 'bui', 0.95]), [120, -14, 'nhan', 0.9], [126, -16, 'nhan', 1], [133, -13, 'nhan', 0.9], [149.6, -9, 'xacu', 1.1], [152, -14, 'nhan', 0.9],
    ...[[166, -11], [170, -13], [174, -12.5], [200, -14], [204, -15], [208, -14], [212, -15], [216, -14.5]].map(([s, e]) => [s, e, 'bui', 0.9]), [172.6, -20, 'nhan', 1.15], [208.5, -20, 'nhan', 1], [213.8, -18, 'nhan', 1.15], [218, -20, 'xacu', 1], [184.6, -24, 'cauvua', 0.55], [195.8, -24, 'cauvua', 0.55],
    ...[274, 275.6, 277].map(s => [s, 8.6, 'bui', 1]), ...[218.6, 219.6, 220.6, 230.8, 232, 233.4].map(s => [s, 5.4, 'bui', 0.5]), [264, -52, 'cauvua', 1], [268.5, -52, 'cauvua', 1], [310, -9, 'phuong', 1],
  ],
  palms: [],
  slabs: [[78, 97, 8, 16], [88, 97.2, -21, -1.8], [165, 211, 6.6, 12.8], [248, 268, 8, 21], [284, 299, 9, 25], [138, 141, -38, -6], [187.5, 194.5, -30, -10], [305, 318, -13, -3.5], [260, 266, -30, -9]],
  clear: [[78, 97, 8, 17], [98, 107, -30, -4], [185, 190, 4, 12], [252, 256, 4, 12], [284, 291, 6, 14], [137, 142, -14, -4], [154, 159, -14, -4], [186, 196, -28, -8], [224, 268, -28, -7]],
};
