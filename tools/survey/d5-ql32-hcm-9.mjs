// Quốc lộ 32 - Đường Hồ Chí Minh, metres 3900-4600 (workshops and yards on the right, a wood and one group of shops on the left), both sides, one place every 20 m where there are houses, every 40-60 m between; noted by eye in Street View, no picture is copied.
// Pictures: Google car, summer (after 2022, no date shown) and a drive of March 2023 uploaded by a user. Order and looks from the pictures, places and widths from the satellite outlines, good to about 4 m.
// line = middle of the road (s 0 = metre 3900 of the whole road), s runs to the north-west, e = metres to the side, + = left (south-west), - = right (north-east).
// Right: shops round a dirt yard s 1-35, wall and gate under trees, narrow house and car workshops s 110-152, wood s 215-270, walls of concrete blocks s 324-360, narrow tower of a guest house s 388, stone carver s 398-440, orange tower s 438-450, two furniture halls under red boards s 458-515, café, long yellow building s 572-600, villa with a pointed gable s 596, village lane s 635, filling station s 652-670 (not one of the game's two: canopy and pumps only), eating places s 670-698.
// Left: field and garden, wood right to the road s 215-385, lane s 407, ten shops s 410-490, blue-white kindergarten s 510-546, green sheet fence s 560-630.
// EMPTY on purpose: left s 0-215 (field), 468-476, 632-700; right s 62-108, 152-324 (thicket, wood, field; a few low roofs far behind the trees are not written), 600-620.
// A last 1 = mostly hidden by trees or by the row in front, the look is a guess.
const board = (s0, s1, e, y0, y1, col, band = null) => [[(s0 + s1) / 2, e, (s1 - s0) / 2, 0.06, y0, y1, col, 0], ...(band ? [[(s0 + s1) / 2, e - Math.sign(e) * 0.07, (s1 - s0) / 2 - 0.2, 0.02, y0 + (y1 - y0) * 0.35, y0 + (y1 - y0) * 0.7, band, 0]] : []), ...[s0 + 0.1, s1 - 0.1].map(s => [s, e + Math.sign(e) * 0.1, 0.05, 0.05, 0, y1, '#7d8082', 1])];
const canopy = (a, b, e0, e1, col, h = 2.7) => [[(a + b) / 2, (e0 + e1) / 2, (b - a) / 2, Math.abs(e1 - e0) / 2, h, h + 0.12, col, 0], ...[a + 0.1, b - 0.1].flatMap(s => [e0, e1].map(e => [s, e, 0.05, 0.05, 0, h, '#8f9498', 1]))];
const post = (s, e) => [[s, e, 0.06, 0.06, 0, 0.9, '#e9e6e0', 0], [s, e, 0.065, 0.065, 0.55, 0.8, '#c22f2a', 0]];
export default {
  name: 'Quốc lộ 32 - Đường Hồ Chí Minh', len: 700, reach: 40,
  line: [[21.1777637,105.4489845],[21.1783174,105.448374],[21.178505,105.4481656],[21.1814881,105.4448127],[21.1816747,105.4446032],[21.1818601,105.4443926],[21.1821153,105.4440961]],
  drop: [[0.5, 699.5, -48, -3], [400, 560, 4, 50]],
  zone: [[0, 400, 4.5, 40], [400, 560, 4.5, 50], [560, 700, 4.5, 50], [0, 700, -48, -4.5]],
  pave: [],
  rows: [
    // ---- right. Shutter at the school drive, white house with green windows, stalls at the back of a dirt yard
    { e: -8.4, d: 10, list: [[1, 7.4, 1, '#8f8a80', ['c', '#7f8488'], ['x', '#6f7070'], 'n', -1, 0]] },
    { e: -17.4, d: 11, list: [[7.8, 18.4, 2, '#e2e6e4', 'f', 'd', ['b', '#3f9a7a'], -1, 0, { top: ['bars', '#c9ccc8'], pots: 1 }]] },
    { e: -14, d: 9, list: [[20.6, 27.6, 1, '#a8a27c', ['c', '#a8a23c'], 'o', 'n', ['QUÁN NƯỚC', 0.9, '#2f8a4a', '#fff'], 0], [28, 35.4, 1, '#8a8478', ['c', '#9aa09c'], 'o', 'n', ['BÚN · PHỞ · CHÁO', 0.9, '#d8b83a', '#7a2a10'], 0]] },
    { e: -30, d: 9, list: [[18.6, 28.4, 2, '#dedcd4', ['f', '#5a6068'], 'd', 'w', -1, 0]] },
    // yellow house and cream gate under dark trees, white house in the thicket
    { e: -13, d: 12, list: [[48.6, 58.4, 1, '#d8bc7a', ['m', '#7a5a4a'], 'w', 'n', -1, 0]] },
    { e: -32, d: 12, list: [[56, 69, 2, '#d8d4c8', 'f', 'w', 'w', -1, 0, 1]] },
    // lone narrow house, grey sides and orange balconies; shed with a green roof, car workshop, eating place with a yellow board
    { e: -19, d: 13, list: [[110.6, 116.2, 4, '#5a9a80', ['l', '#a8583a'], 'd', ['b', '#e08a4a'], -1, 0, { flank: ['p', '#6f7a90'] }]] },
    { e: -14, d: 12, list: [[120.4, 131, 1, '#6a7a68', ['m', '#4f8a68'], 'e', 'n', -1, 0]] },
    { e: -9, d: 13, list: [[131.6, 138.8, 1, '#7a6a5a', 'm', 'e', 'n', ['GARA Ô TÔ', 1.7, '#e2cc4a', '#c23a2c'], 0, { h: [4, 3] }], [139.2, 150.8, 1, '#c9beb0', ['b', '#a8443a'], ['x', '#a89a90'], 'n', ['NHÀ HÀNG', 1.6, '#e0cc3a', '#8a6a1a'], 0]] },
    // grey house with a gable among trees at the block yard, shuttered shop with brick piers, two narrow towers
    { e: -18, d: 11, list: [[373.6, 378.4, 3, '#8f9094', ['g', '#5a5a5e'], 'e', ['b', '#6a6a6c'], -1, 0, { flank: 'n' }]] },
    { e: -23, d: 11, list: [[355, 360.6, 3, '#e0c8b0', ['h', '#b0503a'], 'd', 'w', -1, 0]] },
    { e: -9, d: 9, list: [[391.6, 398.6, 1, '#a8604a', 'f', ['f', '#9a9ca0'], 'n', ['ĐIỆN NƯỚC DÂN DỤNG', 1.3, '#4f7ab8', '#eef2fa'], 0]] },
    { e: -23, d: 15, list: [[387.6, 393.8, 5, '#e0964a', 'f', 'd', ['w', '#5fa0b0'], -1, 0, { flank: ['p', '#dcc89a'] }]] },
    { e: -20, d: 13, list: [[420.6, 428, 1, '#4f8a78', ['m', '#5f9a88'], 'n', 'n', -1, 0]] },
    { e: -21, d: 13, list: [[439, 449.6, 5, '#e2a450', 'f', 'd', 'w', ['NHÀ NGHỈ', 'v', '#8f4a34', '#ffe9b0'], 0, { flank: ['p', '#8f9ab0'] }]] },
    // furniture halls: glass front under a red board, then the longer one with white lattice doors; houses with little temples behind
    { e: -10, d: 12, list: [[458.6, 474.6, 1, '#6fa08a', 'f', 'g', 'n', ['ĐỒ GỖ · NỘI THẤT', 1.8, '#a82f34', '#e8c87a'], 0], [475, 486.6, 1, '#c9643a', 'f', 'o', 'n', ['ĐỒ GỖ · NỘI THẤT', 1.8, '#d8582e', '#ffe04a'], 0]] },
    { e: -14, d: 18, list: [[487, 500.6, 1, '#d8cdb8', 'f', 'g', 'n', ['ĐỒ GỖ · NỘI THẤT', 2, '#d02428', '#ffd23a'], 0], [500.6, 514.8, 1, '#d8cdb8', 'f', 'g', 'n', ['CỬA THÉP · CỬA CUỐN', 2, '#d02428', '#ffe9b0'], 0]] },
    { e: -30, d: 13, list: [[460, 469.6, 3, '#c9b48a', ['g', '#6a5a44'], 'd', ['b', '#a8905a'], -1, 0], [471, 479, 2, '#6a6a66', ['g', '#4a4e50'], 'n', 'w', -1, 0], [494.4, 503.4, 3, '#d0b494', ['h', '#8a4a3a'], 'd', ['b', '#c89a6a'], -1, 0], [506, 516, 3, '#a8bccc', ['h', '#a8443a'], 'd', ['b', '#dfe6ee'], -1, 0]] },
    // garden wall with a blue board, brown gate, yard with a pink-edged shop, car wash with a yellow band
    { e: -23, d: 14, list: [[526, 536.6, 1, '#a89aa0', ['m', '#c86a80'], 'o', 'n', ['ĐẠI LÝ GẠO', 0.9, '#c84a5a', '#fff'], 0]] },
    { e: -12, d: 12, list: [[544.6, 552.6, 1, '#6a6a62', 'm', 'e', 'n', ['RỬA XE', 1.3, '#d8c23a', '#6a5a1a'], 0]] },
    { e: -26, d: 11, list: [[537.4, 544.4, 3, '#a9b0b4', ['h', '#5a5a60'], 'd', 'b', -1, 0, 1]] },
    { e: -11.4, d: 5, list: [[553.4, 558.4, 1, '#e0b048', 'f', ['c', '#e0b048'], 'n', -1, 0]] },
    { e: -20, d: 14, list: [[555.4, 565.4, 2, '#d8a868', ['h', '#a8543a'], 'd', 'w', -1, 0]] },
    // long low yellow building with a shutter, end of bare brick; blue-grey villa behind it, villa with a pointed gable
    { e: -8, d: 6.4, list: [[572, 584, 1, '#a8705a', ['c', '#cfc0a0'], 'n', 'k', -1, 0, { flank: 'b' }], [584.2, 592, 1, '#dca85a', ['c', '#cfc0a0'], ['x', '#a89c88'], 'n', -1, 0], [592.2, 600.6, 1, '#d8a868', ['c', '#cfc0a0'], 'n', 'n', -1, 0]] },
    { e: -26, d: 11, list: [[582.6, 592, 3, '#a9b0c0', ['h', '#b04a3c'], 'd', ['b', '#8f9ab0'], -1, 0], [597, 609.6, 3, '#9a948c', ['g', '#b0503e'], 'd', ['b', '#8f8a84'], -1, 0, { gab: [0, 1] }]] },
    { e: -16.4, d: 7, list: [[619.6, 626.4, 2, '#a8603a', 'f', 'd', ['k', '#a8603a'], -1, 0, { flank: 'b' }]] },
    { e: -20, d: 11, list: [[643.4, 650, 4, '#dfe0de', ['g', '#a84a3a'], 'd', ['b', '#4f5f80'], -1, 0, { gab: [0, 1] }]] },
    { e: -25, d: 8, list: [[653, 669.4, 1, '#dcdad0', ['m', '#8f9a94'], 'g', 'n', -1, 0]] },
    // eating place in green with a wide dark red board, beer garden under vines
    { e: -15, d: 13, list: [[670.8, 686.8, 1, '#3f8a4a', ['m', '#8a3a34'], 'o', 'n', ['NHÀ HÀNG', 2, '#8f2a30', '#f2eee6'], 0]] },
    { e: -20, d: 7, list: [[688, 697, 1, '#8a7a5a', 'm', 'o', 'n', -1, 0, 1]] },

    // ---- left. Red tin hut with ivy, furniture maker with a blue board, shutters with gable houses behind
    { e: 14.6, d: 7, list: [[411, 417.2, 1, '#8f3a34', ['c', '#a8443a'], ['s', '#8f3a34'], 'n', ['CƠ KHÍ · HÀN XÌ', 0.8, '#c23a34', '#ffe9b0', 1.7], 0]] },
    { e: 14.4, d: 9, list: [[417.6, 425, 1, '#d0c4a4', 'm', ['f', '#8a7f6a'], 'n', ['ĐỒ GỖ · NỘI THẤT', 1.8, '#2f6ac0', '#eef4fa'], 0]] },
    { e: 13, d: 9, list: [[430, 433.6, 1, '#cfc4b0', ['m', '#8a4a40'], ['a', '#6a5040'], 'n', -1, 0], [433.8, 439.4, 1, '#cfc4b0', ['m', '#8a4a40'], ['a', '#5a5a54'], 'n', -1, 0], [439.6, 444, 1, '#cfc4b0', 'f', ['a', '#c8923a'], 'n', ['CƠM BÌNH DÂN', 1.7, '#2f8a4a', '#ffe04a'], 0], [444.2, 448.4, 1, '#cfc4b0', 'f', ['x', '#8f9698'], 'n', -1, 0], [448.6, 454.6, 1, '#c4b49c', ['m', '#8a4a40'], ['x', '#a08f78'], 'n', -1, 0], [454.8, 457.2, 1, '#b9a890', 'f', ['d', '#8a4a40'], 'n', -1, 0], [457.4, 461.8, 1, '#cfccc0', 'f', ['f', '#5f8a5a'], 'n', ['SỮA BỘT · BỈM', 1.5, '#cfe4ee', '#2f5fb0'], 0], [462, 466, 1, '#cfccc0', 'f', 'o', 'n', ['MÁY TÍNH · CAMERA', 1.9, '#6a4a2a', '#ffd23a'], 0], [466.2, 469.4, 1, '#a9a498', 'f', ['f', '#7a6a58'], 'n', -1, 0]] },
    { e: 23, d: 14, list: [[417.8, 425.4, 2, '#cfd0ca', 'f', 'n', 'm', -1, 0], [428, 434.6, 3, '#a9b0b8', ['h', '#a8443a'], 'd', ['b', '#dfe2e6'], -1, 0], [437.4, 443.4, 3, '#d8c09a', ['g', '#a8604a'], 'd', ['b', '#c9905a'], -1, 0], [444.4, 453, 3, '#a89a88', ['g', '#6a5a50'], 'd', ['b', '#8a6a50'], -1, 0], [454.6, 460.6, 3, '#dfe2e0', 'f', 'd', ['b', '#8a9094'], -1, 0], [462.4, 467.2, 3, '#c9b89a', 'f', 'd', 'w', -1, 0]] },
    { e: 25, d: 14, list: [[469, 474.4, 3, '#e0c670', 'f', 'd', ['b', '#8a9a6a'], -1, 0, { flank: ['n', '#6a7a88'] }]] },
    { e: 14, d: 12, list: [[477.4, 484, 1, '#e4d29a', 'f', ['x', '#d8c88a'], 'n', ['PHÒNG KHÁM', 1.8, '#e6ecf0', '#c23a4a'], 0], [484.2, 490.6, 1, '#e4d29a', 'f', ['x', '#d8c88a'], 'n', ['TỔ CHỨC TIỆC CƯỚI', 1.8, '#e6ecf0', '#c23a4a'], 0], [494.8, 503.2, 1, '#8a8478', 'm', 'g', 'n', ['TRÀ SỮA · NƯỚC ÉP', 0.9, '#7a5a3a', '#cfe4ee'], 0], [503.6, 507.6, 1, '#7a6a5a', 'm', 'o', 'n', -1, '#4a463e']] },
    { e: 27.6, d: 14, list: [[477.6, 483, 4, '#e0c8a0', ['g', '#a87a4a'], 'd', ['w', '#b98a5a'], -1, 0], [496, 501.4, 4, '#cfb088', 'f', 'd', ['b', '#a8804a'], -1, 0, { tank: 1 }], [503.4, 507.8, 2, '#d8c49a', 'f', 'd', 'w', -1, 0, 1]] },
    // kindergarten: blue and white, pavilion with a pointed roof and a long house of two storeys
    { e: 23.4, d: 17, list: [[509.2, 518.4, 2, '#dfe9f4', ['h', '#5f9ad8'], 'g', ['b', '#3f6fd0'], -1, 0]] },
    { e: 31, d: 10, list: [[519, 545, 2, '#dfe9f4', ['f', '#5f9ad8'], 'g', ['b', '#4f8ad8'], -1, 0]] },
    { e: 37, d: 6.4, list: [[603.4, 630, 1, '#a89a80', ['b', '#8a8478'], 'h', 'n', -1, 0, 1]] },
  ],
  known: [],
  boxes: [
    // right: gate and pillars at the school drive, tarpaulins, boards, low wall with pictures
    [10.4, -9, 0.45, 0.45, 0, 3, '#b9a890', 1], [14, -9, 0.45, 0.45, 0, 3, '#b9a890', 1], [12.2, -9.4, 1.4, 0.05, 0, 2.2, '#5a4a40', 1], [17, -9, 2, 0.06, 0.3, 1.7, '#e0c8c8', 1], ...canopy(18.6, 21, -11, -13.6, '#b9b4a8', 2.2), [37.4, -11.4, 1.6, 1.4, 2, 2.15, '#c9a890', 0], [22.6, -13.2, 1.2, 0.6, 0, 0.8, '#6a5a4a', 1], [31.6, -13, 1.6, 0.6, 0, 0.8, '#6a5a4a', 1],
    [39, -9.6, 5.4, 0.12, 0, 1.7, '#7a5444', 1], ...[44.8, 49].map(s => [s, -9.6, 0.4, 0.4, 0, 2.6, '#a8644a', 1]), [46.9, -9.6, 1.7, 0.05, 0.1, 2.1, '#cfc49a', 1], ...board(51.4, 52.6, -8.6, 2, 3.8, '#2f4fa0', '#d8842e'),
    // yard before the narrow house: old iron, blocks; board of the workshop, tyres
    ...[[113, -12, 1.8, 0.7, '#6a625a'], [118.4, -14, 1.4, 0.9, '#3f5f9a'], [122, -11.6, 1.6, 0.6, '#7a7268'], [126, -11, 1.8, 0.7, '#5a5450'], [107.4, -11, 2, 0.8, '#8a8478']].map(([s, e, w, h, c]) => [s, e, w, 0.8, 0, h, c, 1]), [130.9, -9, 0.4, 1.4, 0, 2.6, '#a8644a', 1], [152, -10, 0.1, 6, 0, 2.6, '#a9a69c', 1],
    // walls of stacked concrete cubes
    ...Array.from({ length: 7 }, (_, i) => [326 + i * 2.3, -14 - (i % 3) * 1.6, 1, 1, 0, i % 2 ? 2 : 1, '#8a8c7c', 1]), [352.6, -10.6, 7.6, 1, 0, 1.1, '#6a705f', 1], [352.6, -10.6, 7.5, 0.95, 1.14, 2.2, '#70766a', 0], ...Array.from({ length: 7 }, (_, i) => [345.4 + i * 2.3, -9.58, 0.04, 0.02, 0, 2.2, '#4a4e44', 0]),
    ...board(380, 384, -10, 0.3, 4.4, '#e2e4e6', '#4f6ab0'), [386, -10.4, 1, 0.05, 0.4, 4.6, '#4f9a72', 0], [364.8, -10, 0.6, 0.06, 0.3, 2.4, '#c8643a', 0],
    // balustrades and figures of the stone carver, orange carving, red-roofed shrine
    ...Array.from({ length: 15 }, (_, i) => { const s = 401 + (i * 6.1) % 34, e = -10 - (i % 4) * 1.8, t = 0.9 + (i * 7 % 5) * 0.22, c = i % 4 === 1 ? '#5f656c' : '#a9adb0'; return [[s, e, 0.45, 0.35, 0, 0.4, c, 1], [s, e, 0.24, 0.22, 0.4, t, c, 0], ...(i % 3 ? [] : [[s, e, 0.42, 0.38, t, t + 0.15, '#8f9498', 0]])]; }).flat(),
    ...Array.from({ length: 3 }, (_, i) => [414 + i * 0.1, -8.4 - i * 7, 14 - i, 0.08, 0.2, 1, '#9a9ea2', i ? 0 : 1]), [421, -9, 0.4, 0.4, 0, 1.9, '#d8903a', 1], [423.6, -16, 1.6, 1.2, 0, 2.2, '#8f959a', 1], [423.6, -16, 2, 1.6, 2.2, 2.6, '#a8443a', 0],
    // gate of the guest house, yellow wall
    ...[444.6, 450.4].map(s => [s, -9.6, 0.5, 0.5, 0, 3.4, '#b07a60', 1]), [444.4, -19.6, 3.6, 1.2, 2.9, 3.4, '#a83a30', 0], [454, -9.6, 3.2, 0.12, 0, 1.9, '#d8c078', 1], [437.4, -9.4, 0.4, 0.8, 0, 1.6, '#3a3e42', 1],
    // garden wall, trades board, brown gate, pots at the café
    [519, -11, 3.6, 0.3, 0, 0.7, '#c9a080', 1], [521.6, -10.4, 1.9, 0.12, 0, 2.2, '#cfc4b4', 1], [521.4, -10.25, 1.4, 0.02, 1, 2.1, '#3f8ac0', 0], [525.4, -10.4, 0.5, 0.5, 0, 2.7, '#c8804a', 1], [541.8, -10.4, 1.9, 0.12, 0, 2.6, '#6a6a68', 1], [541.8, -10.25, 1.6, 0.02, 0.8, 2.4, '#2f4f9a', 0], [541.8, -10.23, 1.3, 0.01, 1.3, 1.9, '#d8c83a', 0],
    ...board(564.4, 574.6, -9.4, 3.1, 4.9, '#e0c82e', '#2f8a4a'), [569.4, -9.2, 5, 0.05, 2.3, 2.95, '#3a45b0', 0], ...[565, 574].map(s => [s, -9.2, 0.3, 0.3, 0, 2.9, '#7a6ac0', 1]), [561.2, -10.6, 1.6, 0.06, 0, 2.2, '#b9c4c8', 1], [562.4, -10.5, 0.5, 0.05, 0, 2.2, '#4f8a72', 0],
    [587, -7.88, 1.1, 0.02, 1.2, 2.5, '#c23a34', 0], [596.6, -7.88, 1.6, 0.02, 0.8, 2.6, '#c22a2c', 0], [595.4, -7.86, 0.9, 0.02, 1.2, 2.2, '#e6c23a', 0],
    // stone gate of the villa, old yellow walls, low wall of the brick house
    ...[606.4, 612].map(s => [s, -9.8, 0.5, 0.5, 0, 3, '#6f6a62', 1]), [604.6, -9.8, 1.6, 0.14, 0, 2.3, '#c9a04a', 1], [615.6, -9.8, 3.2, 0.14, 0, 2.2, '#c0a060', 1], [625.8, -10, 4.6, 0.12, 0, 1.4, '#8a5a44', 1],
    // village lane of concrete to the north-east
    [634.6, -16, 2, 12, 0.01, 0.055, '#b9b2a4', 0],
    // filling station: canopy blue over red with two columns, pumps, bamboo fence with trees at the road
    [661, -17, 9, 4.6, 5, 6, '#23306a', 0], [661, -17, 9.02, 4.62, 4.75, 5, '#b83a44', 0], [661, -12.36, 7.4, 0.02, 5.25, 5.8, '#e6e9f0', 0], ...[655.4, 666.6].map(s => [s, -17, 0.3, 0.3, 0, 4.75, '#d8b87a', 1]), ...[656.8, 659.6, 662.4, 665.2].flatMap(s => [[s, -17, 0.32, 0.5, 0.15, 1.75, '#dfe2e6', 1], [s, -17, 0.33, 0.51, 1.75, 2.1, '#b83a44', 0]]), [661, -17, 6, 0.9, 0, 0.15, '#a9a89f', 0],
    ...Array.from({ length: 7 }, (_, i) => [645 + i * 2, -9, 0.06, 0.06, 0, 1.1, '#8a7a5a', i % 2 ? 0 : 1]), [651, -9, 6, 0.04, 0.9, 1, '#8a7a5a', 1],
    // restaurants: green panels and tables, beer board over a vine roof
    ...canopy(671, 687, -10.4, -15, '#5a5a58', 3), ...[674, 679, 684].map(s => [s, -14, 1, 0.5, 0, 0.75, '#2f9a4a', 1]), ...board(684.4, 687.6, -9.6, 3.2, 5.6, '#5fa04a', '#e6d23a'), ...board(687.4, 697.6, -10, 3.2, 4.9, '#dcb878', '#c23a2c'), ...canopy(687.8, 697, -11, -18, '#6a7a4a', 2.7), ...[690, 694].flatMap(s => [-13, -16].map(e => [s, e, 0.8, 0.5, 0, 0.75, '#a8482e', 1])),
    // left: stone shrines and a blue tarpaulin at the lane, boards, wall of the clinic
    [408.8, 11, 0.5, 0.5, 0, 1.9, '#8f938f', 1], [408.8, 11, 0.8, 0.8, 1.9, 2.15, '#7a7e7c', 0], [411.4, 11.6, 1.5, 0.9, 0, 1.5, '#2f6ab8', 1], [414.6, 11.8, 1.6, 0.7, 0, 0.8, '#a8604a', 1], [434.8, 12.2, 0.8, 0.5, 0, 0.6, '#a89a90', 1], [464, 10.4, 1, 0.7, 0, 0.8, '#3f8a5a', 1], [470.6, 11.4, 0.05, 1.2, 0, 2.2, '#dcdee0', 1], ...board(471.4, 472.8, 10.4, 0.2, 2.2, '#c23a34'), [477, 11.4, 0.3, 1.6, 0, 1.4, '#a9a59a', 1], [492.6, 13, 0.05, 1.6, 0, 2.6, '#a83a44', 1], ...board(506.4, 508.6, 9.6, 0.3, 2.3, '#e6e0e0', '#c23a34'),
    // fence of the kindergarten in white rails, its gate house, purple flowers, green sheet fence
    [527, 12.4, 19, 0.12, 0, 0.5, '#e6ecf2', 1], ...Array.from({ length: 13 }, (_, i) => [508.6 + i * 3.1, 12.4, 0.12, 0.12, 0, 1.8, '#e6ecf2', 0]), [527, 12.4, 19, 0.03, 1.3, 1.45, '#dfe6f0', 0], [550.6, 13, 4, 2, 0, 3.2, '#dfe9f4', 1], [550.6, 13, 4.3, 2.3, 3.2, 3.5, '#4f8ad8', 0], [550.6, 10.94, 1.8, 0.04, 0.2, 2.4, '#7f9ab8', 0],
    [594, 12, 35, 0.06, 0, 2.4, '#1f5a4c', 1], [558.4, 13.6, 0.06, 1.6, 0, 2.4, '#1f5a4c', 1],
    // ruined wall in the field, posts of the garden, dirt track, guide posts
    [76, 11, 9, 0.12, 0, 0.9, '#8a6a58', 1], ...Array.from({ length: 9 }, (_, i) => [124 + i * 3.2, 9.4, 0.08, 0.08, 0, 1.3, '#cfccc4', i % 3 ? 0 : 1]), [168, 20, 1.5, 14, 0.01, 0.05, '#a89072', 0], ...[90, 190, 300, 400].flatMap(s => post(s, 5.6)), ...[70, 160, 300].flatMap(s => post(s, -5.6)),
  ],
  fence: [],
  trees: { size: 1, rows: [
    [-11, 5, 34, 46, 'da'], [-15, 6, 34, 47, 'xoai'], [-10, 5, 56, 70, 'nhan'], [-15, 5, 58, 72, 'bui'], [-14, 5, 100, 109, 'xoai'], [-12, 5, 160, 214, 'xoai'], [-10, 4, 170, 214, 'chuoi'], [-14, 6, 172, 214, 'bui'],
    [-10, 5, 216, 268, 'keo'], [-15, 5, 214, 270, 'keo'], [-21, 6, 216, 270, 'keo'], [-10, 5.4, 270, 312, 'xoai'], [-15, 6, 268, 300, 'keo'], [-11, 5, 366, 390, 'keo'], [-17, 5, 380, 390, 'xoai'], [-26, 7, 400, 436, 'xoai'],
    [9, 11, 8, 140, 'bui'], [11, 9, 126, 160, 'chuoi'], [7.6, 6, 216, 382, 'bui'], [9.6, 4.6, 214, 384, 'keo'], [14, 5, 212, 386, 'keo'], [20, 5.4, 214, 384, 'keo'], [28, 6.4, 216, 380, 'keo'], [16, 6, 396, 406, 'keo'], [22, 7, 392, 407, 'nhan'], [15, 5, 469, 476, 'bui'], [11, 6, 512, 546, 'cauvang'], [17, 5, 560, 626, 'xoai'], [23, 6, 562, 630, 'nhan'], [10, 6, 562, 600, 'buitron'],
  ], gaps: [] },
  plants: [
    [4.4, -6.8, 'xoai', 1.5], [9, -7.4, 'xoai', 1.8], [40.4, -7.6, 'da', 1.5], [46, -7.8, 'da', 1.4], [52.4, -10, 'da', 1.4], [57, -9, 'xoai', 1.5], [104, -10, 'nhan', 1.6], [152.8, -8, 'xoai', 1.4], [155.6, -11, 'xoai', 1.6], [165, -9.4, 'da', 1.6], [178, -8.4, 'keo', 1.2],
    [370.4, -10.6, 'nhan', 1.5], [367, -13, 'nhan', 1.4], [379.4, -12, 'da', 1.5], [383, -14, 'xoai', 1.6], [388, -9, 'sau', 1.5], [400, -9.4, 'bang', 1.6], [396.6, -12, 'xoai', 1.1], [452.6, -12, 'da', 1.6], [456.6, -12.4, 'xoai', 1.5], [448, -12.6, 'buitron', 1.2],
    [518.4, -11, 'xoai', 1.3], [523.4, -12.6, 'da', 1.5], [530, -13, 'sau', 1.3], [539.6, -9.4, 'da', 1.7], [561.6, -13, 'xoai', 1.6], [566.6, -11.6, 'xoai', 1.1], [577, -11, 'chuoi', 0.9], [603.4, -8.8, 'buihoa', 1], [605, -12.6, 'cauvua', 1.4], [601.8, -12, 'cauvua', 1.4], [611, -14, 'xoai', 1.4], [614, -15, 'nhan', 1.4], [617, -8.8, 'buihoa', 0.9], [628.6, -13, 'xoai', 1.3], [640.4, -11, 'nhan', 1.3], [642.6, -14, 'xoai', 1.4], [647, -10.4, 'sau', 1.5], [652, -9.8, 'sau', 1.5], [657, -10, 'xoai', 1.4], [686, -12.8, 'da', 1.6], [698.6, -12, 'xoai', 1.4],
    [90, 13, 'xoai', 1.8], [94, 14, 'xoai', 1.6], [66, 12, 'keo', 1.2], [163, 10.4, 'keo', 1.4], [427.4, 12.4, 'buitron', 1.6], [429, 14, 'chuoi', 1], [418, 12, 'cauvang', 0.7], [425.6, 11.6, 'cauvang', 0.9], [475.6, 13, 'xoai', 1.2], [492, 12, 'xoai', 1.3], [503.4, 11, 'xoai', 1.6], [506, 11.4, 'xoai', 1.3], [510.6, 14, 'xoai', 1.1], [540, 14, 'xoai', 1.2], [556.6, 11.6, 'hoagiay', 1.4], [570, 10.6, 'xoai', 1.7], [571.4, 11.4, 'keo', 1.6], [588, 10.6, 'da', 1.5],
  ],
  palms: [],
};
