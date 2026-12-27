// Quốc lộ 32 - Đường Hồ Chí Minh, metres 3480-3900 (shops on both sides, then houses only on the left to s 310, rice on the right, big school of four storeys right at s 396), both sides, one place every 20 m, noted by eye in Street View; no picture is copied.
// Pictures: Google car, summer (after 2022, no date shown) for s 60-120 and 160-340 left, the rest a drive of March 2023 uploaded by a user. Order and looks from the pictures, places and widths from the satellite outlines, good to about 3 m.
// line = middle of the road (s 0 = metre 3480 of the whole road), s runs to the north-west, e = metres to the side, + = left (south-west), - = right (north-east).
// Left: old shops, garages, gate and pink wall s 67-78, white house of four storeys, gable house s 107, shop with a wide blue board s 134, alley s 144, villa of four storeys behind a grey wall s 147-167, milk shops s 189-216, lane s 252, shops to s 310, trees, field with maize.
// Right: turquoise house with a roof garden s 2, shutters, long wall with a gate under a white board s 56-86, fig trees, phone shop s 113, garages to s 152, ruins, garden, rice; yard and gate of the school s 373-420.
// EMPTY on purpose: left s 312-420 (thicket, field); right s 166-372 (garden, rice).
// A last 1 = mostly hidden by trees or by the row in front, the look is a guess.
const board = (s0, s1, e, y0, y1, col, band = null) => [[(s0 + s1) / 2, e, (s1 - s0) / 2, 0.06, y0, y1, col, 0], ...(band ? [[(s0 + s1) / 2, e - Math.sign(e) * 0.07, (s1 - s0) / 2 - 0.2, 0.02, y0 + (y1 - y0) * 0.35, y0 + (y1 - y0) * 0.7, band, 0]] : []), ...[s0 + 0.1, s1 - 0.1].map(s => [s, e + Math.sign(e) * 0.1, 0.05, 0.05, 0, y1, '#7d8082', 1])];
export default {
  name: 'Quốc lộ 32 - Đường Hồ Chí Minh', len: 420, reach: 40,
  line: [[21.1750411,105.4517932],[21.1758617,105.4510641],[21.176058,105.4508663],[21.1777637,105.4489845]],
  drop: [[0.5, 419.5, 4, 46], [0.5, 168, -46, -3], [385, 419.5, -64, -20]],
  zone: [[0, 420, 4.5, 46], [0, 420, -44, -4.5], [380, 420, -66, -44]],
  pave: [],
  rows: [
    // ---- left. Old low shops, tyre and washing shop with an orange board, garages with dark doors
    { e: 14, d: 8, list: [[4.8, 11.4, 1, '#a08a78', ['m', '#8a4a40'], ['a', '#6a4a2c'], 'n', -1, 0]] },
    { e: 9.4, d: 12, list: [[12.4, 17.6, 1, '#b9bcc0', 'f', ['f', '#dfe2e4'], 'n', -1, 0], [17.8, 24.6, 1, '#7a6a58', ['a', '#6f655a'], 'o', 'n', -1, 0], [25, 30.4, 1, '#6a5a50', 'm', 'e', 'n', ['RỬA XE', 1.6, '#d86a2e', '#fff'], 0], [30.8, 34.4, 1, '#3f7ab0', 'm', 'o', 'n', -1, 0], [34.6, 38.8, 1, '#7fa8c8', 'm', 'e', 'n', -1, 0], [39, 46, 1, '#9aa08f', 'm', ['a', '#4a3228'], 'n', -1, 0], [47, 53, 1, '#c9ccc4', 'f', ['a', '#2f5a48'], 'n', -1, 0], [53.4, 58.4, 1, '#8a8478', 'm', ['x', '#6a5a4a'], 'n', -1, 0, 1]] },
    { e: 23, d: 11, list: [[28.6, 33, 3, '#8fa8c4', ['h', '#a83a34'], 'd', ['b', '#c8544a'], -1, 0], [33.4, 40, 3, '#9aa0ac', ['g', '#4a5060'], 'd', 'w', -1, 0], [40.4, 46.6, 3, '#dcc88a', 'f', 'd', ['b', '#8a9a90'], -1, 0], [47, 52.4, 3, '#4fb0b0', ['h', '#3f7a80'], 'd', ['b', '#c9dcdc'], -1, 0], [52.8, 58.6, 4, '#6f9ad4', 'f', 'd', ['b', '#dfe6ee'], -1, 0]] },
    // houses behind the hedge, the gate and the pink wall
    { e: 24, d: 11, list: [[59, 65.6, 3, '#a9a090', 'f', 'd', ['b', '#8a6a5a'], -1, 0, 1], [66.6, 73.4, 3, '#e4dcd0', ['g', '#a84a40'], 'd', ['b', '#a84a40'], -1, 0, { gab: [0, 2] }]] },
    { e: 17, d: 12, list: [[76.8, 88.4, 3, '#e8e2d6', 'f', 'd', ['w', '#a8604a'], -1, 0, { flank: ['w', '#e8e2d6'] }]] },
    { e: 9, d: 7, list: [[78.6, 84.6, 1, '#e0c890', ['b', '#8a8070'], ['x', '#d8c08a'], 'n', -1, 0], [85.4, 91.6, 1, '#d8cbb8', ['c', '#a8443c'], ['x', '#c0b4a0'], 'n', -1, 0], [91.8, 93.8, 1, '#c9b8a4', ['c', '#a8443c'], 'd', 'n', -1, 0], [94, 98.8, 1, '#2f6a50', ['c', '#a8443c'], ['s', '#2f6a50'], 'n', -1, 0], [99, 100.8, 1, '#dfe0da', 'f', ['x', '#b9b9b0'], 'n', -1, 0]] },
    { e: 23, d: 13, list: [[95.4, 100.6, 2, '#c4c8cc', ['g', '#5a6068'], 'd', 'w', -1, 0]] },
    // dark shutter under orange, gable house over a green shutter, open garage; tall house and a bare frame behind
    { e: 10.6, d: 11, list: [[101, 106.6, 1, '#d8904a', 'f', ['x', '#4a3a34'], 'n', -1, 0], [107, 113, 2, '#e4e8ee', ['g', '#8a7058'], ['a', '#5f8a68'], ['b', '#b8403a'], -1, ['s', '#a8584a', 1.4], { gab: [0, 1] }], [113.4, 119, 1, '#d6d0a0', 'f', 'e', 'n', ['CẮT TÓC NAM NỮ', 0.7, '#b83a30', '#dfe6ee'], 0]] },
    { e: 23, d: 11, list: [[112.6, 118, 5, '#e6d9b8', 'f', 'd', ['b', '#b98a5a'], -1, 0, { flank: 'n' }]] },
    { e: 17.4, d: 10, list: [[119.8, 127, 2, '#dcd0b4', ['h', '#a8705a'], 'e', ['k', '#c9b89a'], -1, 0, { top: 'posts' }]] },
    // wide blue board of the electric shop; villa of four storeys with glass doors behind its wall
    { e: 15, d: 13, list: [[128, 141.4, 1, '#8a8478', 'f', 'o', 'n', ['ĐIỆN LẠNH · MÁY GIẶT', 2.4, '#1f4aa8', '#eef2fa'], '#d8b84a']] },
    { e: 31, d: 9, list: [[130, 137, 3, '#a9a8a4', 'f', 'd', 'w', -1, 0, { hut: 1 }]] },
    { e: 22, d: 13, list: [[146.6, 164.6, 3, '#c9dcec', 'f', 'g', ['b', '#4a5a66'], -1, 0, { top: 'posts' }]] },
    // low house up some steps behind trees, shop in yellow, milk shop under a long white board
    { e: 14, d: 8, list: [[168, 172, 1, '#8f8a7c', ['b', '#8a8a80'], ['a', '#2f5a48'], 'n', -1, 0], [172.2, 178.6, 1, '#a89c84', ['b', '#8a8a80'], ['x', '#7a7060'], 'n', -1, 0]] },
    { e: 24, d: 11, list: [[168.4, 179, 3, '#d9c0a0', ['h', '#a8503f'], 'd', ['b', '#b86a4a'], -1, 0], [180, 187.4, 3, '#cfc4ae', 'f', 'd', 'w', -1, 0, 1]] },
    { e: 10.4, d: 11, list: [[179.4, 184.4, 1, '#d8c890', 'm', 'o', 'n', ['TẠP HÓA THANH HÀ', 1.1, '#e0c23a', '#c23a2c'], 0], [184.6, 188.4, 1, '#c9cac6', 'f', ['c', '#a9acae'], 'n', -1, 0], [188.6, 198.6, 1, '#8f9390', 'f', 'o', 'n', ['SỮA BỘT · BỈM', 1.7, '#e6e6e4', '#2f8a5a'], '#8a8d90'], [198.8, 205, 2, '#c9a080', ['m', '#9a4438'], 'o', ['b', '#c9b49a'], ['PHÒNG KHÁM', 'v', '#c23a4a', '#fff'], '#a83a34']] },
    { e: 22, d: 12, list: [[194, 204, 4, '#ead9b0', 'f', 'd', ['w', '#b98a5a'], -1, 0, { flank: ['p', '#a9a69c'] }]] },
    { e: 10.4, d: 13, list: [[205.4, 213.6, 1, '#7f7a70', 'm', 'o', 'n', ['HÀNG TIÊU DÙNG', 0.8, '#e6e6e2', '#2f6a9a'], '#8f938f'], [213.8, 218.4, 1, '#cfc8b4', 'm', ['x', '#a8a48c'], 'n', -1, 0], [218.6, 222, 1, '#dcc0b4', 'f', 'w', 'n', -1, 0]] },
    { e: 24, d: 9, list: [[205.6, 213.4, 2, '#e2d8c4', ['g', '#a89a80'], 'd', ['b', '#c9b49a'], -1, 0], [214.6, 222.4, 3, '#d8b0a0', ['h', '#a83a34'], 'd', ['b', '#e6cfc0'], -1, 0]] },
    // two bays (green door, glass), little house behind a low fence, green front, grille shop under a blue board
    { e: 11, d: 11, list: [[222.4, 225.6, 1, '#d6cdb8', 'f', ['f', '#4f9a7a'], 'n', -1, 0], [225.8, 230.4, 1, '#d6cdb8', 'f', 'g', 'n', -1, 0], [231, 236.6, 1, '#cfd2cc', ['m', '#7a7f7c'], 'w', 'n', -1, 0], [236.8, 243, 1, '#8fb09a', ['m', '#a83a34'], 'n', 'n', -1, 0]] },
    { e: 12.6, d: 9, list: [[243.4, 249.2, 1, '#c9c2b0', 'f', ['f', '#a8a89a'], 'n', ['VẬT LIỆU XÂY DỰNG', 0.8, '#dfe6f0', '#2f5fa8'], 0]] },
    { e: 23, d: 12, list: [[238.6, 249, 3, '#dccba0', ['g', '#a83a30'], 'd', ['b', '#c9b080'], -1, 0, { gab: [0, 2], pots: 1 }], [226, 231.6, 3, '#c9584a', ['h', '#9a2f28'], 'd', ['b', '#e6d0c0'], -1, 0]] },
    // after the lane: open workshop under tiles, corner grocery with a blue board, shutters, cream house
    { e: 11, d: 11, list: [[255.4, 262, 1, '#a89a80', ['b', '#6f6a60'], 'o', 'n', -1, 0], [262.2, 267, 1, '#b9a884', 'm', 'o', 'n', ['TẠP HÓA THANH HÀ', 1.3, '#3f7ac8', '#ffe04a'], 0], [267.2, 271.6, 1, '#d6cdb4', 'f', ['f', '#6f6a5a'], 'n', -1, 0], [271.8, 276, 1, '#d6cdb4', 'f', ['x', '#cfc6a4'], 'n', -1, 0], [276.2, 279.6, 1, '#e2ddd0', 'f', 'd', 'n', -1, 0], [279.8, 283.8, 1, '#8a4a40', 'm', 'o', 'n', -1, '#a8443a']] },
    { e: 24, d: 11, list: [[255.4, 262, 3, '#e0cfa4', ['g', '#a8604a'], 'd', ['b', '#c9a878'], -1, 0], [262.4, 269.6, 3, '#dcdcd6', ['g', '#5a6a90'], 'd', ['b', '#4f7ab0'], -1, 0], [270, 275.6, 3, '#a9bcd0', 'f', 'd', ['b', '#dfe6ee'], -1, 0], [276, 283, 4, '#cfdcea', 'f', 'd', ['b', '#4f8ac0'], -1, 0]] },
    { e: 11, d: 10, list: [[284.2, 287.8, 1, '#c9beb0', 'f', ['x', '#b9b09a'], 'n', -1, 0], [288, 291.4, 1, '#c9beb0', 'f', ['x', '#b9b09a'], 'n', -1, 0], [291.8, 298, 1, '#e6d49c', ['m', '#5f7f6a'], ['d', '#6a4a30'], 'n', -1, 0]] },
    { e: 25, d: 12, list: [[298.6, 306, 3, '#e4d0b0', 'f', 'd', ['b', '#c8683a'], -1, 0]] },
    { e: 14, d: 6, list: [[305.8, 309.6, 2, '#c9a464', ['g', '#7a5a40'], ['f', '#6a5a4a'], 'w', -1, 0]] },

    // ---- right. Turquoise house, two bays under a roof garden; shutters under yellow and white boards
    { e: -7.4, d: 10, list: [[-1, 6.4, 2, '#4fb8a4', 'f', 'o', ['b', '#5f7a3a'], -1, 0, { pots: 1 }]] },
    { e: -6, d: 9, list: [[6.8, 9.8, 1, '#a8443a', 'm', 'o', 'n', ['ĐIỆN NƯỚC DÂN DỤNG', 1.5, '#c23a34', '#ffe9b0'], 0], [10.2, 15, 1, '#c9b49a', 'f', ['x', '#c0aa8c'], 'n', -1, 0], [15.2, 20, 1, '#dcd8d0', 'f', ['a', '#6a5030'], 'n', ['NHA KHOA', 2, '#ece8e4', '#c23a4a'], 0], [20.2, 24.8, 1, '#a89a80', 'f', 'o', 'n', ['HÀNG TIÊU DÙNG', 1.6, '#e2cc3a', '#6a4a10'], 0]] },
    { e: -20, d: 12, list: [[9.6, 14.6, 3, '#d8c0a4', ['g', '#6a4a40'], 'd', 'b', -1, 0], [15, 20, 3, '#a9b0b4', ['g', '#4f6a80'], 'd', 'w', -1, 0], [27, 33.6, 3, '#d4c8b4', 'f', 'd', ['b', '#8a7a68'], -1, 0, 1]] },
    { e: -7, d: 11, list: [[25, 28.6, 1, '#e0cc9a', 'f', ['x', '#d8c088'], 'n', -1, 0], [28.8, 33.8, 1, '#8a8478', 'f', ['a', '#4a484c'], 'n', ['VẬT TƯ NÔNG NGHIỆP', 1.4, '#d8d08a', '#3f7a4a'], 0], [34, 41, 1, '#b0a48c', 'f', ['x', '#b9ac94'], 'n', -1, 0], [41.4, 46.4, 2, '#c4b08c', 'f', ['w', '#8a7a60'], ['b', '#a8987c'], -1, 0]] },
    { e: -22.4, d: 14, list: [[44.4, 50, 3, '#cbb49a', ['h', '#a34a3c'], 'd', 'w', -1, 0, 1], [53.6, 59.6, 3, '#8fa0d0', ['g', '#6a5a80'], 'd', ['b', '#dfe2ee'], -1, 0], [60, 65.4, 4, '#a9b8d8', 'f', 'd', ['b', '#dfe2ee'], -1, 0], [66.4, 82.6, 1, '#b9b09a', ['h', '#8a4a3a'], 'h', 'n', -1, 0, 1]] },
    // garage past the fig trees, grey garage with a little window, phone shop in blue
    { e: -8, d: 8, list: [[85.4, 92.6, 1, '#dcdcd4', ['m', '#6a8a70'], ['a', '#8a8a78'], 'n', -1, 0]] },
    { e: -6, d: 10, list: [[102, 107.4, 1, '#a9a59c', 'f', ['x', '#5a4a44'], 'n', -1, 0]] },
    { e: -9.6, d: 8, list: [[108, 112.8, 1, '#dcdcd8', 'f', ['a', '#6a6a58'], 'n', ['ĐIỆN THOẠI · PHỤ KIỆN', 2.4, '#2f7ac8', '#eef4fa'], 0], [113, 117.6, 1, '#dcdcd8', 'f', ['a', '#5f7a62'], 'n', ['TRÀ SỮA · NƯỚC ÉP', 2.4, '#2f7ac8', '#ffe04a'], 0]] },
    // grey tin shed behind pallets, open garage with a green door, low green sheet garages, orange house behind
    { e: -13, d: 17, list: [[122, 133.6, 1, '#8f9494', ['m', '#7f8688'], 'e', 'n', -1, 0]] },
    { e: -9, d: 8, list: [[135.4, 138.4, 1, '#d8b070', 'm', ['d', '#2f7a50'], 'n', -1, 0], [138.6, 143.8, 1, '#d8b070', 'm', 'e', 'n', -1, 0], [144.2, 152.4, 1, '#4f6a58', 'm', ['a', '#2f8a54'], 'n', -1, 0]] },
    { e: -19, d: 11, list: [[136.4, 143.6, 3, '#e6a868', ['g', '#8a4a30'], 'd', ['b', '#c87a3a'], -1, 0]] },
    // school of four storeys, white with brown and orange frames
    { e: -31, d: 30, list: [[397, 415.4, 4, '#eceae4', ['f', '#b9bcbe'], 'w', ['w', '#a8502e'], -1, 0, { h: [3.9, 3.7], top: 'posts', flank: ['w', '#eceae4'] }]] },
  ],
  known: [],
  boxes: [
    // left: poles with posters, gate and pink wall, green sheets
    [31.6, 8.6, 0.6, 0.05, 0.4, 2.2, '#c23a34', 0], [28, 8.8, 0.6, 0.05, 0.6, 2.2, '#3f7ac0', 0], [67.4, 9, 0.35, 0.35, 0, 2.9, '#d8c8b8', 1], [71, 9, 0.35, 0.35, 0, 2.9, '#d8c8b8', 1], [68.4, 10.4, 0.05, 1.4, 0, 2.4, '#4f8a72', 1], [69.6, 14, 1.5, 0.06, 0, 2.2, '#4f8a72', 1], [74.4, 9, 3.4, 0.14, 0, 2.6, '#cdb0a0', 1], [62.6, 9.4, 4.2, 0.14, 0, 1.6, '#a89a88', 1],
    [105, 9.6, 1.5, 0.05, 0, 1.2, '#a8664a', 1], [118.8, 10, 0.25, 0.25, 0, 3, '#d6d0a0', 1], [115.8, 10.2, 2, 0.1, 0.5, 0.7, '#8a4a3c', 0],
    ...[129.6, 131, 133].map((s, i) => [s, 13.8, 0.4, 0.4, 0, 1 + i * 0.2, ['#3f7ac0', '#dfe2e4', '#c9ccd0'][i], 1]),
    // grey wall of the villa with dark stripes, gate leaf in the alley
    [157, 10.6, 9.6, 0.14, 0, 2.7, '#dcdad6', 1], ...[149.6, 153.6, 157.6, 161.6, 165].map(s => [s, 10.44, 0.5, 0.03, 0, 2.7, '#a8a19c', 0]), [147.4, 12.6, 0.14, 2, 0, 3.4, '#e6e8ea', 1], [147.3, 10.6, 0.3, 0.3, 0, 3.8, '#e6e8ea', 1], [157, 9.9, 9, 0.3, 0, 0.3, '#8a8a80', 0], [144, 13, 2.2, 0.08, 3, 3.7, '#c23a30', 0],
    [170, 12.4, 1.6, 0.6, 0, 0.5, '#8f8a7c', 1],
    // milk boards standing before the shops
    ...[[185, '#c23a4a'], [186.6, '#7fa8c8'], [188.6, '#2f8a4a']].map(([s, c]) => [s, 9, 0.75, 0.05, 0.2, 2.3, c, 1]), [198.8, 8.8, 0.45, 0.1, 1.6, 4.6, '#c23a4a', 0], [198.8, 8.8, 0.05, 0.05, 0, 4.6, '#7d8082', 1], ...[[202, 8, '#5f9ad0'], [204, 9, '#c23a3a'], [207, 9.6, '#2f4f9a'], [216.6, 9, '#7f9ac0']].map(([s, e, c]) => [s, e, 0.9, 0.05, 0.1, 2.3, c, 1, (s % 3) * 12]),
    // low fence of the little house, posts of the lane, green hoarding at the lane, board of the grocery
    [233.4, 9.6, 2.6, 0.08, 0.3, 1.5, '#cfd2d0', 1], [238.6, 9.6, 1.6, 0.05, 0.1, 1.7, '#a9b0b0', 1], [238.8, 9.6, 0.3, 0.3, 0, 2.4, '#8f5a44', 1], ...[230.8, 236.2].map(s => [s, 9.6, 0.2, 0.2, 0, 1.8, '#c9c2a8', 1]), [254.8, 13, 0.06, 2.4, 0.4, 3, '#4f9a7a', 1], ...board(260.6, 262, 8.6, 0.3, 2.3, '#d8c23a', '#c23a2c'), [260, 7.8, 0.6, 0.06, 4, 6.6, '#c23a44', 0], [264.6, 10.4, 1.4, 0.4, 0, 1, '#c22a44', 1],
    // cream wall and the blue gate under tiles
    [302.2, 11, 3.6, 0.12, 0, 1.9, '#d8c48c', 1], [299.4, 10.6, 0.35, 0.35, 0, 2.6, '#6f9ac8', 1], [304.6, 10.6, 0.35, 0.35, 0, 2.6, '#6f9ac8', 1], [302, 10.6, 3.4, 0.7, 2.7, 3, '#8a4a3a', 0], [302, 10.5, 2.3, 0.05, 0.2, 2.3, '#c9bc9a', 1],
    // right: name boards on the wall, gate under a white board, long walls, green tin fence
    [17.6, -5.8, 0.2, 0.06, 0.3, 2.4, '#c23a4a', 0], [64, -9, 7.6, 0.12, 0, 2.1, '#cbbda8', 1], [80.8, -9, 4, 0.12, 0, 2.1, '#e2ded4', 1], ...[72, 76.8].map(s => [s, -9, 0.4, 0.4, 0, 2.7, '#e2d8cc', 1]), [74.4, -9, 2, 0.05, 0.1, 2.2, '#8a5a50', 1], [74.4, -9, 2.7, 0.1, 2.9, 4.8, '#e4e4e0', 0], [74.4, -8.88, 2.4, 0.02, 3, 3.3, '#3f7ab0', 0], [51.4, -9, 4.8, 0.12, 0, 2.2, '#8a7058', 1],
    [98, -9, 4, 0.06, 0, 1.9, '#7fa890', 1], [98.4, -9.4, 1.4, 0.03, 0, 1.7, '#8a4a3a', 0],
    // pallets of bricks, heaps of the ruins
    ...[127.4, 129.6, 131.8].map((s, i) => [s, -7.6 - (i % 2) * 0.6, 0.9, 0.7, 0, 2, '#b98a5a', 1]), ...[[157, -11, 2.4, 1.1, '#a8705a'], [161, -13, 2, 0.8, '#8f8a80'], [164.6, -10.6, 1.6, 0.6, '#b9a898']].map(([s, e, w, h, c]) => [s, e, w, 1.4, 0, h, c, 1]),
    // school: brown frames on the front, gate with tiled roofs, wall, concrete yard before it
    ...[398.4, 403.4, 409, 414].map(s => [s, -30.8, 0.45, 0.2, 0, 15, '#a8502e', 0]), ...[4, 7.7, 11.4].map(y => [406.2, -30.8, 7.4, 0.16, y - 0.3, y + 0.15, '#c8783a', 0]), [388, -20, 7, 11, 0.01, 0.06, '#b9b4a8', 0], ...[381.6, 385.4, 391, 394.6].map(s => [s, -29, 0.45, 0.45, 0, 4, '#e0c89a', 1]), [388.2, -29, 3.6, 0.9, 4.4, 4.9, '#a8443a', 0], ...[383.5, 392.8].map(s => [s, -29, 2.6, 0.8, 3.4, 3.8, '#a8443a', 0]), [388.2, -29, 2.6, 0.05, 0.1, 2.2, '#4a4a4c', 1], ...board(378.4, 380.6, -14, 1.2, 3.8, '#3f7ac8', '#d8b04a'),
  ],
  fence: [],
  trees: { size: 1, rows: [
    [11, 4, 59, 67, 'xoai'], [15, 4.4, 59, 67, 'keo'], [12, 5, 311, 330, 'chuoi'], [16, 5, 310, 344, 'xoai'], [21, 6, 311, 345, 'keo'], [13, 5, 330, 346, 'nhan'], [13, 16, 372, 416, 'bui'],
    [-12, 5, 47, 66, 'nhan'], [-17, 6, 47, 72, 'xoai'], [-13, 5, 77, 85, 'xoai'], [-12, 4.6, 93, 101, 'da'], [-17, 6, 93, 102, 'nhan'], [-12, 6, 168, 200, 'xoai'], [-17, 7, 166, 200, 'nhan'], [-10, 5, 166, 208, 'bui'], [-9.6, 6, 206, 268, 'chuoi'], [-9, 14, 270, 366, 'bui'],
  ], gaps: [] },
  plants: [
    [22.4, 8.4, 'bang', 0.8], [37.6, 8, 'xoai', 0.7], [44.4, 11, 'xoai', 0.8], [73.6, 7.6, 'xoai', 1.4], [84, 7.8, 'troila', 1.3], [104.2, 9, 'nhan', 0.6], [126, 12.4, 'xoai', 1.6], [123, 12, 'xoai', 1.4], [148.6, 13.6, 'cauvua', 0.8], [152, 14, 'chuoi', 1.1], [156, 13.4, 'chuoi', 1.2], [160.4, 14, 'nhan', 1.3], [164.4, 13.4, 'xoai', 1.3], [172.6, 11, 'xacu', 1.1], [177.4, 10.4, 'sau', 1.2], [180.8, 11, 'xoai', 1.2], [186, 13, 'xoai', 1.4],
    [233.4, 8, 'da', 1.6], [252, 9, 'xoai', 1.9], [251.4, 13, 'xoai', 1.5], [273.6, 8, 'sau', 1.5], [280, 8.2, 'sau', 1.6], [286, 8.6, 'xoai', 1.3], [298.6, 8.8, 'sau', 1.7], [303.4, 8.4, 'xoai', 1.7], [310, 9.6, 'cauvua', 1], [308, 9, 'cauvang', 1.4], [346, 9, 'keo', 1.9], [341, 11, 'keo', 1.2],
    [6.6, -5.6, 'xoai', 0.7], [38.4, -5.4, 'bang', 1.3], [48.4, -8, 'xoai', 1.3], [61, -8, 'xoai', 1.3], [71, -12, 'cau', 0.9], [78, -8, 'cau', 0.9], [95.6, -8.6, 'da', 1.7], [101.4, -10, 'xoai', 1.2], [125.4, -7.4, 'xoai', 1.4], [134.6, -7.4, 'xoai', 1.3], [145.4, -8, 'xoai', 1], [155.4, -8, 'xoai', 1.5], [159, -8.4, 'xoai', 1.2], [175, -8.6, 'nhan', 1.7], [198, -8.6, 'nhan', 1.8], [208, -9, 'chuoi', 1.5],
    [377, -11, 'chuoi', 0.9], [374, -13, 'chuoi', 0.9], [371, -10, 'chuoi', 0.8], [412, -9.6, 'xoai', 1.8], [418, -12, 'xoai', 1.3], [396, -26, 'xoai', 0.9],
  ],
  palms: [],
};
