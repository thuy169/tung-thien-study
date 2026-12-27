// Quốc lộ 32 - Đường Hồ Chí Minh, metres 1513-2130 (from the narrow lane to the lane behind the last sheds, over it the big welcome gate of the district at s 500), both sides, one place every 20 m, noted by eye in Street View; no picture is copied.
// Pictures: Google car, summer (after 2022, no date shown); s 107-140 right and s 107-130 left from a drive of March 2023 uploaded by a user. Order and looks from the pictures, places and widths from them and the satellite outlines, good to about 3 m.
// line = middle of the road (s 0 = metre 1513 of the whole road), s runs to the north-west, e = metres to the side, + = left (south-west), - = right (north-east).
// Left: low shops, cream wall s 79-110, lane s 113, big fig tree, shut hall, filling station s 190-204 (not one of the game's two with pumps that work: only a small canopy), shops before three-storey houses, lane s 288, tower of a guest house s 331, ceramics shop, shops to s 490, then rice.
// Right: old low house, garden, shops from s 97, twin narrow gable houses s 139, houses of three and four storeys behind shutters, lane s 257, tile shop, then a wide marsh to s 566; row of narrow gable houses s 566-595, old house with wooden shutters s 594.
// EMPTY on purpose: left s 4-26 (green plot), 117-128, 343-352, 491-585 (rice); right s 16-46 (garden), 147-151 (dirt path), 274-566 (marsh).
// A last 1 = mostly hidden by trees or by the row in front, the look is a guess.
const board = (s0, s1, e, y0, y1, col, band = null) => [[(s0 + s1) / 2, e, (s1 - s0) / 2, 0.06, y0, y1, col, 0], ...(band ? [[(s0 + s1) / 2, e - Math.sign(e) * 0.07, (s1 - s0) / 2 - 0.2, 0.02, y0 + (y1 - y0) * 0.35, y0 + (y1 - y0) * 0.7, band, 0]] : []), ...[s0 + 0.1, s1 - 0.1].map(s => [s, e + Math.sign(e) * 0.1, 0.05, 0.05, 0, y1, '#7d8082', 1])];
/** Stall: sheet or cloth on four posts. */
const stall = (s0, s1, e0, e1, col, h = 2.4) => [[(s0 + s1) / 2, (e0 + e1) / 2, (s1 - s0) / 2, Math.abs(e1 - e0) / 2, h, h + 0.12, col, 0], ...[s0 + 0.1, s1 - 0.1].flatMap(s => [e0, e1].map(e => [s, e, 0.05, 0.05, 0, h, '#8f9498', 1]))];
/** Column of the welcome gate: red foot, round-looking shaft, green capital of three steps. */
const column = (s, e, w, H) => [[s, e, w + 0.45, w + 0.45, 0, 0.7, '#a8483c', 1], [s, e, w + 0.2, w + 0.2, 0.7, 1.1, '#d9dcd8', 0], [s, e, w, w * 0.7, 1.1, H - 1.5, '#d3d8d4', 1], [s, e, w * 0.7, w, 1.1, H - 1.5, '#d8dcd8', 0], [s, e, w + 0.2, w + 0.2, H - 1.5, H - 1.1, '#86a99a', 0], [s, e, w + 0.4, w + 0.4, H - 1.1, H - 0.6, '#9db8ab', 0], [s, e, w + 0.7, w + 0.7, H - 0.6, H, '#86a99a', 0]];
export default {
  name: 'Quốc lộ 32 - Đường Hồ Chí Minh', len: 617, reach: 40,
  line: [[21.1655958,105.4676872],[21.1658,105.4673068],[21.165939,105.4670589],[21.1660793,105.4668118],[21.1662133,105.4665608],[21.1667408,105.4655515],[21.1683611,105.4625298]],
  drop: [[0.5, 616.5, 4, 46], [0.5, 616.5, -40, -4]],
  zone: [[0, 617, 4.5, 38], [0, 290, -38, -4.5], [290, 617, -34, -4.5]],
  mouths: [[-1, 256, 3.4], [1, 291, 3.6], [1, 113, 4.2], [1, 611, 3.4], [-1, 611, 3.4]],
  pave: [],
  rows: [
    // ---- left. Open low house behind a yard, sheds at the road with grey and green sheet, doors in red and blue, villa behind
    { e: 17, d: 8, list: [[36.4, 47, 1, '#a89878', ['a', '#6a4a3a'], 'o', 'n', -1, '#7a3a34']] },
    { e: 11, d: 7, list: [[47.4, 54, 1, '#8d8f8c', 'b', ['s', '#8a8d8c'], 'n', -1, 0], [54.4, 64.6, 1, '#9aa09a', 'b', ['a', '#6f9078'], 'n', -1, 0]] },
    { e: 14, d: 7, list: [[67, 71.4, 1, '#a8605a', 'm', ['p', '#3f6fb0'], 'n', -1, '#8f4a40']] },
    { e: 24, d: 10, list: [[60, 70, 3, '#dcdbd5', 'f', 'd', ['b', '#7a7a76'], -1, 0, { top: 'posts' }]] },
    { e: 32, d: 5.5, list: [[90, 100, 3, '#dcc58e', ['h', '#9a5a3a'], 'd', ['b', '#b98a4a'], -1, 0, 1]] },
    { e: 28, d: 9, list: [[131, 139.6, 2, '#b9bdb8', ['h', '#5f7f7a'], 'd', 'b', -1, 0, 1]] },
    // car port under the fig tree, phone shop in green, shutters under a green edge, narrow tower
    { e: 14, d: 8, list: [[143, 149, 1, '#7f7a70', 'm', 'e', 'n', -1, 0], [149.4, 153.6, 1, '#3f8f80', 'm', 'o', 'n', ['ĐIỆN THOẠI · PHỤ KIỆN', 1.2, '#c2342e', '#fff'], 0], [154, 160.2, 1, '#9fa39c', ['c', '#3f6f58'], ['x', '#8f9498'], 'n', -1, 0]] },
    { e: 23.5, d: 10, list: [[153.4, 159.6, 4, '#b9bab4', 'f', 'd', ['b', '#6a6f70'], -1, 0, { hut: 1, flank: 'n' }]] },
    // shut hall, cream sheet under a green edge and a dark red gable
    { e: 19.4, d: 14, list: [[161, 183.4, 1, '#cfc8a4', ['g', '#8a4a44'], ['a', '#a9a88a'], 'n', -1, '#3f6a52', { h: [4.6, 3] }]] },
    // filling station: its little house; then the brown front with two shut bays, two blue gable houses behind
    { e: 25, d: 6, list: [[191, 203.6, 1, '#e6e4da', 'f', 'g', 'n', -1, 0]] },
    { e: 12.6, d: 5.5, list: [[209.4, 215.6, 1, '#7a5a4a', ['c', '#3f5a48'], ['x', '#8a6a58'], 'n', -1, '#4a6a50'], [215.8, 222.2, 1, '#8a4f3e', ['c', '#3f5a48'], ['x', '#5a5248'], 'n', -1, '#4a6a50']] },
    { e: 19, d: 11, list: [[209.6, 214.6, 4, '#a9c3e0', ['g', '#5a6a7a'], 'd', ['w', '#dfe8f0'], -1, 0], [214.8, 220, 3, '#9fbcdc', ['g', '#5a4a4a'], 'd', ['b', '#5f8fc8'], -1, 0]] },
    { e: 13, d: 10, list: [[225.8, 230.4, 1, '#4a463c', 'm', 'e', 'n', -1, 0]] },
    { e: 24, d: 10, list: [[227.6, 233.4, 2, '#d8d6cc', 'f', 'd', 'w', -1, 0]] },
    // eating place with a big board, shutters in green, cream and grey, red board, gable houses behind
    { e: 13, d: 9, list: [[240.4, 245.8, 1, '#6a6a5c', 'm', 'o', 'n', ['QUÁN ĂN', 2.2, '#2f7a4a', '#ffe04a'], 0], [246, 250.4, 1, '#cfc6b0', 'f', ['x', '#5f8f74'], 'n', -1, 0], [250.6, 256.6, 1, '#d6ccb4', 'f', ['x', '#d9cfb4'], 'n', -1, 0], [256.8, 260.4, 1, '#b08a80', 'f', ['x', '#9a7a74'], 'n', -1, 0], [260.6, 266.6, 1, '#d9cfc0', 'f', 'u', 'n', ['NHÀ HÀNG', 1.2, '#c03a34', '#ffe9d0'], '#c9ccc8'], [266.8, 270, 1, '#c9b8a8', 'f', ['x', '#6a5048'], 'n', -1, 0], [270.2, 278.4, 1, '#d8a8a0', 'f', 'o', 'n', ['QUÁN NƯỚC', 1, '#d8a83a', '#7a2a10'], 0]] },
    { e: 25, d: 13, list: [[249.6, 260, 3, '#c9cdd0', ['g', '#6a7078'], 'd', ['b', '#8a9094'], -1, 0], [261, 266.6, 3, '#cfd6d8', ['g', '#7a8f9a'], 'd', 'w', -1, 0], [268.4, 277.6, 3, '#b9aa98', ['g', '#6a5a50'], 'd', ['b', '#8a7a68'], -1, 0]] },
    // after the lane: plot behind white sheets, grey house under trees; pink pillars, white and blue gate with its gable house, hut
    { e: 18, d: 10, list: [[293.4, 299.4, 2, '#d8d8d4', 'f', 'd', 'w', -1, 0, 1]] },
    { e: 14, d: 4.6, list: [[299.8, 304.2, 1, '#d8a8a0', 'f', ['x', '#a9a598'], 'n', -1, 0], [304.4, 309, 1, '#e6ecf0', 'f', ['c', '#5a6068'], 'n', -1, 0]] },
    { e: 19, d: 9, list: [[303.4, 309, 3, '#bcd4e6', ['g', '#8a9aa8'], 'd', ['b', '#e8ecf0'], -1, 0]] },
    { e: 14.6, d: 6, list: [[311.6, 322, 1, '#8a7258', ['a', '#8a6a4a'], 'h', 'n', -1, 0]] },
    { e: 24.5, d: 14, list: [[331, 340.4, 6, '#dfe0da', 'f', 'd', ['b', '#b9bcb8'], ['NHÀ NGHỈ', 'v', '#e6e6e2', '#4a5a7a'], 0, { flank: 'w' }]] },
    { e: 17, d: 8, list: [[352, 357, 1, '#9a9284', 'm', 'h', 'n', -1, 0, 1], [357.4, 362.4, 1, '#8f8a7c', 'b', 'h', 'n', -1, 0, 1], [362.8, 367.4, 1, '#7f7a70', 'm', 'o', 'n', -1, 0, 1]] },
    // ceramics shop under a pale blue sheet, shop with a balcony, tall tower behind, gate with orange lattice
    { e: 17, d: 8, list: [[367.8, 376, 1, '#cfe0e4', ['c', '#a9c9d0'], 'o', 'n', -1, '#b9d0d6'], [376.2, 378.8, 1, '#d6d2c8', 'f', ['x', '#9aa0a0'], 'n', -1, 0], [379, 383.6, 2, '#e6dcb8', 'f', ['x', '#dcd6c4'], ['b', '#c98a4a'], -1, 0]] },
    { e: 27, d: 10, list: [[367.6, 374, 2, '#c98a5a', ['h', '#9a3f30'], 'd', ['b', '#8a5a3a'], -1, 0], [377, 384.6, 6, '#d9dcdc', 'f', 'd', ['b', '#b5b9ba'], -1, 0, { flank: 'n' }]] },
    // low pink house under tiles, white glass front, shutters, orange canopy
    { e: 14.6, d: 10, list: [[390.4, 400.4, 1, '#c98f7c', ['a', '#8a4a3a'], ['p', '#c9c9c4'], 'n', -1, 0], [400.6, 404.2, 1, '#d8dadb', 'f', 'g', 'n', -1, 0], [404.4, 409, 1, '#a9aaa4', 'm', ['x', '#8f9494'], 'n', -1, '#d9dcd8'], [409.2, 413.8, 1, '#9a8a78', ['c', '#c8782e'], 'o', 'n', -1, '#d8842f']] },
    { e: 13.6, d: 12, list: [[416, 422, 1, '#5a5248', 'm', 'o', 'n', -1, '#4a4640'], [422.6, 431.6, 1, '#d8cdb8', 'f', ['x', '#b5b2a8'], 'n', -1, '#c23a30'], [431.8, 435.6, 1, '#e6dedb', 'f', 'o', 'n', ['TẠP HÓA THANH HÀ', 0.9, '#c23a30', '#fff'], '#c23a30'], [435.8, 439.2, 1, '#dfe2dc', 'f', 'o', 'n', -1, '#3f8a5a']] },
    { e: 27.4, d: 8, list: [[427.6, 431.6, 3, '#d9c8b0', ['g', '#8a4a3a'], 'd', ['b', '#a8604a'], -1, 0], [440, 444.6, 3, '#cfd3d4', 'f', 'd', ['b', '#a34a3a'], -1, 0, { hut: 1 }]] },
    { e: 17.4, d: 10, list: [[443, 452.6, 1, '#b9b4a6', 'm', 'o', 'n', -1, 0, 1]] },
    { e: 14, d: 8, list: [[453, 457.6, 1, '#8f938f', 'f', ['c', '#9aa0a0'], 'n', -1, 0], [457.8, 461.4, 1, '#a8443a', 'f', ['x', '#a8443a'], 'n', -1, 0]] },
    { e: 27, d: 8, list: [[462, 467.4, 4, '#e0cfb4', ['g', '#a8553a'], 'd', ['b', '#b86a4a'], -1, 0]] },
    { e: 15.6, d: 14, list: [[468.6, 474.8, 1, '#8f8a80', 'f', 'e', 'n', -1, 0, { top: ['bars', '#3f8a5a'] }]] },
    { e: 17, d: 6, list: [[480.8, 486.4, 1, '#8a7a68', ['a', '#7a5040'], 'o', 'n', -1, 0], [486.6, 490.8, 1, '#7f7a68', 'b', 'o', 'n', -1, 0]] },
    // open store for old iron and a shed before the lane, white house behind
    { e: 14, d: 16, list: [[586, 596.6, 1, '#8f8a80', 'b', 'e', 'n', -1, 0, { h: [3.8, 3] }]] },
    { e: 12.4, d: 9, list: [[597, 605, 1, '#a39a8a', 'b', ['s', '#8f9490'], 'n', -1, 0]] },
    { e: 23.4, d: 9, list: [[598, 606, 3, '#e6e6e2', ['g', '#8a8f94'], 'd', 'w', -1, 0]] },

    // ---- right. Old low houses under tiles, grey shed, stall under trees before the garden houses
    { e: -15, d: 9, list: [[3.4, 8.4, 1, '#a8755a', ['a', '#9a5a44'], 'o', 'n', -1, 0], [8.6, 14.6, 1, '#b08a6a', ['a', '#9a5a44'], 'o', 'n', -1, 0]] },
    { e: -14, d: 8, list: [[46, 51, 1, '#a39c98', 'm', ['s', '#9a9692'], 'n', -1, 0, 1]] },
    { e: -12, d: 5, list: [[66.6, 74.4, 1, '#3f5a4c', ['c', '#3f6a58'], 'o', 'n', -1, 0]] },
    { e: -17, d: 6, list: [[70.8, 78.4, 1, '#8f8878', 'b', 'h', 'n', -1, 0, 1], [84, 90, 1, '#a8a49a', 'f', ['c', '#6a6f72'], 'n', -1, 0], [90.4, 96, 1, '#8f8878', 'm', 'h', 'n', -1, 0, 1]] },
    { e: -11, d: 10, list: [[96.4, 104.4, 1, '#2f5f4a', 'm', 'o', 'n', ['HÀNG TIÊU DÙNG', 1.4, '#2f8a55', '#fff'], 0]] },
    { e: -12, d: 8, list: [[108, 115.4, 1, '#8a4a3a', 'm', 'o', 'n', -1, 0, 1], [128.8, 133.2, 1, '#6a6258', 'b', 'o', 'n', -1, 0], [133.4, 138, 1, '#5f5a50', 'b', 'o', 'n', -1, 0]] },
    // red shutter in blue sheet, goods under one red and one blue board
    { e: -8, d: 8, list: [[115.8, 120, 1, '#3f5fa8', 'm', ['x', '#b8302a'], 'n', -1, 0], [120.2, 128, 1, '#3a62a8', 'm', 'o', 'n', [['ĐỒ GIA DỤNG', 1.3, '#d86a60', '#fff', 4.3], ['CHĂN GA GỐI ĐỆM', 1.5, '#3f86c8', '#fff', 2.7]], 0]] },
    // low front with a green door before the two narrow gable houses
    { e: -8, d: 6.4, list: [[138.8, 143.6, 1, '#d8cdb4', 'f', ['x', '#7f8488'], 'n', -1, 0], [143.8, 146.6, 1, '#d8cdb4', 'f', ['d', '#3f6f58'], 'n', -1, 0]] },
    { e: -15.4, d: 9, list: [[138.8, 142.9, 4, '#cf7a4a', ['g', '#8a4a3a'], 'd', ['b', '#e6dccc'], -1, 0], [143.1, 146.6, 3, '#9aa0a4', ['g', '#6a4a40'], 'd', ['b', '#6a4a44'], -1, 0]] },
    // wide shutter under a green edge, pale house behind it, cream garage, gate with lanterns, glass shop, houses of three and four storeys behind
    { e: -8, d: 4.4, list: [[151, 159.6, 1, '#dcd3c4', ['c', '#8fb09a'], ['x', '#9a9c98'], 'n', -1, 0]] },
    { e: -13, d: 12, list: [[151, 159.6, 2, '#d8b8a4', 'f', 'd', ['b', '#b5604a'], -1, 0]] },
    { e: -11, d: 8, list: [[160, 165.6, 1, '#e4dfc8', ['c', '#5f9070'], ['x', '#8a5a4a'], 'n', -1, 0], [166, 171.4, 1, '#8a8478', 'f', ['c', '#5a5450'], 'n', -1, 0], [171.6, 177.6, 1, '#4a3a34', ['a', '#5a6a58'], ['c', '#3a2c28'], 'n', -1, 0], [177.8, 182, 1, '#3f6f9a', 'f', 'g', 'n', ['MẮT KÍNH', 0.8, '#2f5a8a', '#fff'], 0]] },
    { e: -21, d: 10, list: [[165.4, 172, 3, '#e8e4de', 'f', 'd', ['b', '#b5503a'], -1, 0], [172.2, 176.6, 4, '#d9a83e', ['h', '#8a4a2a'], 'd', ['b', '#a8702a'], -1, 0], [176.8, 181.4, 3, '#e2e6ea', ['h', '#4a4e54'], 'd', ['b', '#8a8f94'], -1, 0]] },
    // shutters, ramp, bicycle shop, camera shop
    { e: -12, d: 10, list: [[182.4, 187, 1, '#b9a890', 'm', ['a', '#6a5a50'], 'n', -1, 0], [187.2, 191.8, 1, '#b9a890', 'm', ['a', '#6a5a50'], 'n', -1, 0], [192.2, 195.8, 1, '#e6e4de', 'f', ['x', '#6f7f98'], 'n', -1, 0], [196, 201.2, 1, '#e6e8ea', 'f', 'o', 'n', ['XE ĐẠP THỂ THAO', 1.5, '#2f5fb8', '#fff'], '#5f86c4'], [201.4, 207.4, 1, '#c9b8a8', 'm', ['x', '#8a8a86'], 'n', ['MÁY TÍNH · CAMERA', 1.5, '#c2303a', '#fff'], 0], [207.6, 211.4, 1, '#a9a498', 'm', ['x', '#7a756c'], 'n', -1, 0], [211.6, 215.4, 1, '#c9c6bc', 'm', ['x', '#7f7a72'], 'n', ['SỬA TIVI · ĐIỆN TỬ', 0.9, '#c9ccca', '#4a4e52'], 0]] },
    { e: -23, d: 9, list: [[184, 190.4, 3, '#dfe0dc', 'f', 'd', ['b', '#9a5a4a'], -1, 0, 1], [215.6, 221, 3, '#9fc0dc', 'f', 'd', ['b', '#5f8fc0'], -1, 0], [224.4, 233.6, 4, '#eceeee', ['h', '#3f4448'], 'd', ['b', '#c9d0d4'], -1, 0], [234, 241, 3, '#8f8a84', ['g', '#6a5a50'], 'e', ['b', '#7a746c'], -1, 0, { gab: [0, 2] }]] },
    { e: -9.4, d: 8, list: [[216.4, 220.8, 1, '#6a5f54', 'm', 'o', 'n', -1, 0, 1], [221.2, 227.2, 1, '#8a6a5a', ['a', '#7a4a3a'], ['a', '#7a6a5a'], 'n', -1, 0], [227.4, 233, 1, '#d0c0b0', 'f', ['a', '#9a948a'], 'n', ['SỮA BỘT · BỈM', 1, '#ecdcd6', '#c22f2a'], 0]] },
    { e: -11.6, d: 7.6, list: [[233.4, 239.2, 1, '#5f5850', 'm', 'o', 'n', -1, 0], [239.6, 243.8, 1, '#b9c4cc', 'f', ['x', '#3f5f50'], 'n', -1, 0]] },
    // wedding pictures under a black board, garage under blue boards, gable house over both; then the lane and the tile shop
    { e: -12, d: 7, list: [[245.6, 249.8, 1, '#d8d6d2', 'f', 'o', 'n', ['TRANG ĐIỂM CÔ DÂU', 3, '#1f1f21', '#f2f2f2'], 0], [250, 255.8, 1, '#4a6a9a', 'f', 'e', 'n', [['GARA Ô TÔ', 1.2, '#2f6fc0', '#ffe9b0', 2.8], ['NỘI THẤT Ô TÔ', 1.2, '#2f6fc0', '#fff', 4.1]], 0]] },
    { e: -19.4, d: 9, list: [[245.8, 253.6, 3, '#9a9a94', ['g', '#6a4a40'], 'd', ['b', '#7a8a7a'], -1, 0, { gab: [0, 2] }]] },
    { e: -12.6, d: 9, list: [[262.4, 272.6, 1, '#8f938f', ['c', '#8a8d90'], ['x', '#e6dcae'], 'n', ['GẠCH ỐP LÁT', 1.5, '#3f2f28', '#ffd9a0'], 0]] },
    { e: -23, d: 17, list: [[265.4, 274, 1, '#a9a8a2', ['g', '#8a4a40'], 'n', 'n', -1, 0, { h: [4.2, 3] }]] },
    // after the marsh: grey house, tower, five narrow gable houses behind garages, old house with wooden shutters
    { e: -13, d: 7.5, list: [[567.4, 573.6, 1, '#cfcfca', 'f', ['c', '#8a8f92'], 'n', -1, 0], [574, 577.6, 1, '#d6d2c6', 'f', ['x', '#a9aaa4'], 'n', -1, 0], [577.8, 583, 1, '#c9ccc4', 'f', ['x', '#8f9f94'], 'n', -1, 0], [583.4, 589.4, 1, '#dccfb4', ['a', '#8a4a3a'], ['x', '#7f8488'], 'n', -1, 0]] },
    { e: -22, d: 9, list: [[561.6, 568.4, 3, '#a9aaa8', ['g', '#6a6a6a'], 'd', 'b', -1, 0], [568.6, 575, 4, '#dfe2e4', 'f', 'd', ['b', '#a9b4c0'], -1, 0], [575.2, 579.8, 3, '#d9c88a', ['g', '#8a4a3a'], 'd', ['b', '#a8a06a'], -1, 0], [580, 583.4, 3, '#a9b9c4', ['g', '#6a4a40'], 'd', 'b', -1, 0], [583.6, 587, 3, '#a9b9c4', ['g', '#6a4a40'], 'd', 'b', -1, 0], [587.2, 591, 3, '#c4d2dc', ['g', '#5a6a80'], 'd', 'b', -1, 0], [591.2, 594.8, 3, '#dcc07a', ['g', '#8a4a3a'], 'd', 'w', -1, 0]] },
    { e: -9, d: 8, list: [[594.8, 603.6, 1, '#c9b896', ['a', '#6a5a48'], ['w', '#9a8f7a'], 'n', -1, 0]] },
  ],
  known: [],
  boxes: [
    // left: block wall and gate among trees, orange boards, gateway with a blue board, wall with pillars and lattice to the lane
    [36.4, 11.4, 3, 0.12, 0, 1.9, '#9a9790', 1], ...board(35.4, 38.4, 9.2, 0.5, 2.6, '#d8a83a', '#b3261e'), [72.2, 14, 0.4, 0.4, 0, 3.1, '#d6d3ca', 1], [78, 14, 0.4, 0.4, 0, 3.1, '#d6d3ca', 1], [75.1, 14, 3.2, 0.2, 2.9, 4.2, '#2f56a8', 0], [75.1, 13.78, 2.6, 0.02, 3.3, 3.8, '#e6e9f0', 0], [76.6, 10.6, 0.7, 0.06, 0.2, 2, '#5f6f86', 0, 14],
    ...Array.from({ length: 11 }, (_, i) => 79.6 + i * 3.1).flatMap((s, i) => [[s, 11.4, 0.22, 0.22, 0, 2.5, '#d8c9a0', 1], [s, 11.4, 0.28, 0.28, 2.5, 2.62, '#e4d8b4', 0], ...(i < 10 ? [[s + 1.55, 11.4, 1.35, 0.1, 0, 0.8, '#cdbc92', 1], [s + 1.55, 11.4, 1.35, 0.04, 0.8, 2.1, '#a8926a', 0]] : [])]),
    ...board(122.4, 125.4, 11, 0.6, 2.6, '#ece2e0', '#c22f3a'), [124, 13, 3.6, 1.2, 0, 0.35, '#a39a8a', 2], ...board(156.6, 163.6, 11, 0.7, 2.6, '#dfdce6', '#4a4f9a'), ...Array.from({ length: 6 }, (_, i) => [166 + i * 2.4, 11.4, 0.13, 0.13, 0, 1.7, '#8a5a38', 1]), [172, 11.4, 6, 0.05, 0.5, 0.75, '#7a4f34', 1], [172, 11.4, 6, 0.05, 1.05, 1.3, '#7a4f34', 0],
    // way between the hall and the filling station: cream wall; canopy with blue edge over a red band, pumps, fence of planks
    [184.4, 17, 0.12, 9, 0, 2.9, '#dcc894', 1], [197.4, 17.4, 7.2, 3.4, 4.6, 5.7, '#2a56a8', 0], [197.4, 13.94, 6, 0.03, 4.9, 5.4, '#e6ecf6', 0], [197.4, 17.4, 6.4, 3, 4.1, 4.6, '#d8602e', 0], ...[192, 202.8].flatMap(s => [15, 20].map(e => [s, e, 0.2, 0.2, 0, 4.4, '#e2e4e6', 1])), ...[194, 196.3, 198.6, 200.9].flatMap(s => [[s, 17.4, 0.32, 0.5, 0.15, 1.75, '#dfe2e6', 1], [s, 17.4, 0.33, 0.51, 1.75, 2.1, '#2a56a8', 0]]), [197.4, 17.4, 5, 0.8, 0, 0.15, '#a9a89f', 0],
    ...Array.from({ length: 9 }, (_, i) => [205.4 + i * 0.45, 14.6, 0.18, 0.04, 0, 1.7, '#cdb98a', i % 4 ? 0 : 1]), [205.6, 9.8, 0.09, 0.09, 0, 7.4, '#8a8f92', 1], [205.6, 9.8, 0.9, 0.12, 5.2, 7.4, '#e6e9ec', 0],
    // green sheet gate, hut with tiles and a tarpaulin, poster on posts
    [222.9, 12.6, 2.4, 0.06, 0, 2.6, '#4f7a62', 1], ...stall(231, 236.6, 9.4, 12.2, '#a8583a', 2.3), [232.4, 9.6, 1.1, 0.05, 0.3, 1.9, '#3f6fa8', 0], ...board(240.6, 245.8, 11.6, 0.6, 1.9, '#e0c23a', '#b3302a'),
    // white sheets round the plot after the lane
    [294.6, 12.4, 3.6, 0.05, 0, 2.7, '#eef0f2', 1, 6], [298.6, 12, 0.6, 0.06, 0, 2.6, '#b0483c', 1],
    // gate posts and pale wall before the guest house, jars of the ceramics shop
    [327.4, 12.6, 0.25, 0.25, 0, 2.6, '#cfcdc4', 1], [329, 12.6, 0.25, 0.25, 0, 2.6, '#cfcdc4', 1], [336, 12.4, 6.6, 0.12, 0, 2.1, '#cfcbc0', 1], ...Array.from({ length: 14 }, (_, i) => [361.6 + (i % 7) * 1.9, 12.2 + Math.floor(i / 7) * 1.3, 0.34, 0.34, 0, 0.8 + (i * 5 % 3) * 0.12, i % 4 ? '#e6e6e4' : '#b9806a', i % 3 ? 0 : 1]),
    ...Array.from({ length: 5 }, (_, i) => [385 + i * 0.9, 15, 0.06, 0.06, 0, 2, '#c8803a', i % 2 ? 0 : 1]), [386.8, 15, 2.2, 0.1, 2, 2.3, '#a8503a', 0],
    // white side wall, grey container
    [446, 12.8, 0.1, 3.4, 0, 3.2, '#dcdedf', 1], [464.6, 12.4, 2.9, 1.2, 0, 2.5, '#8f8f8c', 1], [464.6, 12.4, 3, 1.3, 2.5, 2.62, '#6a6a66', 0], [485.6, 11, 0.9, 0.7, 0, 0.8, '#9aa0a6', 2], [492.6, 9.4, 1.8, 1, 0, 0.35, '#5f6fae', 2],
    // the welcome gate over the road: four columns, beam with red letters, crest
    ...column(500, 8, 0.75, 8.9), ...column(500, -7.2, 0.75, 8.9), ...column(501.4, 11.6, 0.45, 6.6), ...column(501.4, -10.6, 0.45, 6.6),
    [500, 0.4, 0.55, 8.6, 8.3, 8.6, '#86a99a', 0], [500, 0.4, 0.42, 8.4, 8.6, 10, '#dfe3df', 0], [500, 0.4, 0.55, 8.8, 10, 10.25, '#86a99a', 0], ...[-1, 1].flatMap(k => Array.from({ length: 15 }, (_, i) => [500 + k * 0.45, -5.6 + i * 0.86, 0.03, 0.28, 9, 9.65, '#c22c2a', 0])),
    [500, 0.4, 0.3, 5, 10.25, 10.6, '#9db8ab', 0], [500, 0.4, 0.24, 1.9, 10.6, 11.5, '#dfe6e2', 0], [500, 0.4, 0.26, 1.1, 11.2, 12.5, '#e9c9cc', 0], [500, 0.4, 0.28, 0.5, 11.6, 12.9, '#5a9a7a', 0], ...[6, -5.2].flatMap(e => [[500, e, 0.35, 1.2, 7.7, 8.3, '#9db8ab', 0], [500, e * 1.12, 0.35, 0.6, 7.1, 7.7, '#86a99a', 0]]),
    // heaps of old iron, boards leaning
    [588, 11, 1.6, 0.9, 0, 0.9, '#8a6a54', 2], [592, 11.6, 1.4, 0.9, 0, 0.7, '#7a746a', 2], [598.6, 10.4, 1.6, 0.7, 0, 0.9, '#a9b0b4', 1],
    // right: low brick edge of the garden, yellow board, tarpaulins, banners, gates
    [33, -9, 13, 0.1, 0, 0.5, '#8f5a44', 1], ...board(52.6, 54.6, -10, 1.3, 3.4, '#d8b83a', '#4a4a2a'), [79.8, -9.8, 3.2, 0.06, 0.2, 1.9, '#d8dcdc', 0], [79.8, -9.9, 2.6, 0.05, 0.5, 1.5, '#c23a4a', 0], [72, -10.4, 1.4, 0.8, 0, 0.8, '#2f56a0', 2],
    ...Array.from({ length: 7 }, (_, i) => [119 + i * 1.25, -6.6 - (i % 2) * 0.5, 0.5, 0.4, 0, 1 + (i * 3 % 4) * 0.25, ['#c9a88a', '#b5553f', '#d8d0c0'][i % 3], 1]), [149.6, -16, 0.1, 6, 0, 2.6, '#4f7a62', 1], [140.6, -7, 0.6, 0.05, 0, 0.4, '#b9b7b0', 0], ...board(186, 188.6, -8.6, 0.4, 2.6, '#2f52a8', '#fff'),
    [225.2, -8.4, 0.6, 0.06, 0.3, 2.6, '#c23a34', 0], [240.6, -8.6, 2.2, 1, 0, 1.2, '#a8835a', 2], [244, -8.4, 1.2, 0.8, 0, 0.9, '#8f8a80', 2], [274.8, -11, 1.2, 0.6, 0, 1.1, '#b5553f', 1], [286.4, -8.6, 0.5, 0.05, 0.5, 2, '#d8602e', 0],
    [560.6, -11, 6, 0.1, 0, 1.2, '#b9b6ac', 1], [592.4, -9, 1.6, 0.06, 0.4, 2, '#d9d4cc', 0],
  ],
  fence: [],
  trees: { size: 1, rows: [
    [12, 4.6, 6, 22, 'bui'], [20, 4.4, 6, 32, 'xoai'], [16, 5, 26, 34, 'keo'], [15, 5, 80, 108, 'xoai'], [22, 6, 80, 110, 'nhan'], [12.4, 3, 117, 129, 'bui'], [18, 5, 117, 130, 'xoai'], [16, 4, 118, 128, 'chuoi'], [13, 3.6, 280, 287, 'bui'], [17, 5, 343, 366, 'xoai'], [22, 6, 342, 352, 'keo'], [13, 4, 477, 496, 'sau'], [18, 6, 478, 496, 'xoai'],
    [-14, 5, 18, 46, 'xoai'], [-20, 6, 16, 48, 'nhan'], [-26, 7, 16, 50, 'keo'], [-13, 5, 64, 82, 'xoai'], [-13.4, 5, 82, 96, 'xoai'], [-8.6, 5, 277, 344, 'bui'], [-9.4, 14, 282, 340, 'chuoi'], [-10, 16, 350, 540, 'bui'], [-15, 5, 540, 562, 'xoai'], [-10.4, 5, 604, 612, 'xoai'],
  ], gaps: [] },
  plants: [
    [5.6, 11.6, 'sau', 1.6], [30, 12.4, 'xoai', 1.4], [44, 14.4, 'bang', 1.1], [68.6, 11, 'bang', 1.3], [103, 13.6, 'bang', 1], [137, 13.6, 'da', 2], [143.4, 12, 'da', 1.5], [183.4, 13, 'xoai', 1.1], [227, 9.6, 'xoai', 1.5], [238.6, 11, 'xoai', 1.4], [246.6, 11.8, 'xoai', 0.8], [263.6, 11.6, 'xoai', 1.3], [273, 11.4, 'xoai', 1.4], [297.6, 13.4, 'bang', 1.2], [324.6, 13.6, 'da', 1.8], [331, 11.6, 'xoai', 1.2], [349.4, 12, 'xoai', 1.5], [361.6, 13.6, 'xoai', 1.3], [387, 13, 'xoai', 1.3], [394.6, 12.4, 'xoai', 1.2], [378.6, 13.6, 'keo', 0.9],
    [407.6, 12.4, 'xoai', 1.4], [415, 12.2, 'xoai', 1.5], [420.4, 11, 'keo', 1.5], [441.4, 12, 'xoai', 1.2], [449.6, 12.6, 'xoai', 1.2], [457, 11.8, 'xoai', 0.9], [476.6, 13, 'bang', 1.2], [583, 14, 'nhan', 0.9], [608.6, 13, 'bang', 1.5],
    [4, -12.6, 'xoai', 1], [12, -12, 'xoai', 1.1], [18.4, -11, 'nhan', 1.6], [100, -9, 'xoai', 1], [106.6, -9.4, 'xoai', 1.2], [112, -9, 'xoai', 1.1], [135, -9, 'bang', 1.2], [131, -9.2, 'xoai', 1.3], [149.8, -10, 'bang', 1.2], [166.6, -9.6, 'xoai', 0.9], [170.8, -9.4, 'xoai', 0.9], [182, -9.6, 'xoai', 1.4], [192, -9.6, 'xoai', 1], [204.6, -9.8, 'bang', 1.5], [210.4, -9.8, 'bang', 1.5], [216.4, -8, 'xoai', 1.4], [226.2, -7.6, 'xoai', 1.2], [230.8, -7.6, 'keo', 1.4], [242.4, -9.2, 'xoai', 1.4], [221.4, -7.8, 'xoai', 1.3], [585.6, -10.6, 'xoai', 1.2], [590.4, -10.6, 'bang', 1.1], [605.6, -9.6, 'bang', 1.2],
  ],
  palms: [],
};
