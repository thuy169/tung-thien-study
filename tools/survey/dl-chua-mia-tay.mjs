// The road without a name that goes on from Đường Chùa Mía to the west: from the junction west of the pagoda (0 m) to the next junction (279 m), noted by eye in Street View (Google car, May 2026), a stop every 10 m, both sides.
// Only what was seen is written down; no picture is copied. s = metres from the junction, e = metres to the side, + = left (south). Positions good to about 1.5 m, widths to about 0.7 m; a last 1 = guessed.
// line = the road as mapped (© OpenStreetMap contributors). Letters and signs: see tools/apply-survey.mjs. A concrete road about 4.5 m wide, without lines or kerb, walls 1 m beside it.
// `shift`: the real road lies 1 to 3 m south of the mapped line from s 80 on. `mouths`: lanes that the map puts 1.5 to 5.5 m away from where they end (same width as in the street looks).
import { rails, gate, wall, fence, parasol, creeper, tintWall, siteFence, brickWall } from '../survey-kit.mjs';
const W = '#ffffff', K = '#1c1c1e', RD = '#c8282f', YL = '#e8c23a', GN = '#2e7d42', BL = '#2a5fb0', RT = '#a8503a', OLD = '#8a5a44', FB = '#9a9a92', XB = '#8a6a50', XG = '#6f8f72', BE = '#d4c6a4';
const mid = (a, b) => [+((a + b) / 2).toFixed(2), +((b - a) / 2).toFixed(2)];
/** Shut leaves of sheet or iron. */
const leaves = (a, b, e, h, col) => { const [m, l] = mid(a, b); return [[m, e, l, 0.04, 0.08, h, col, 1], [m, e, 0.04, 0.07, 0.08, h, '#4a4844', 0]]; };
const post = (s, e, w, h, col, cap) => [[s, e, w, w, 0, h, col, 1], [s, e, w + 0.07, w + 0.07, h, h + 0.12, cap || col, 0]];
/** Tiled roof over a gate, in three steps. */
const roof = (a, b, e, y, col, d = 0.8) => { const [m, l] = mid(a, b); return [[m, e, l, d, y, y + 0.14, col, 0], [m, e, l - 0.1, d * 0.55, y + 0.14, y + 0.34, col, 0], [m, e, l - 0.2, 0.12, y + 0.34, y + 0.46, col, 0]]; };
/** Two pillars, shut leaves, a tiled roof: the usual gate of this road. */
const hut = (a, b, e, { pil = '#d8d0c0', leaf = '#5a4238', tile = RT, h = 2.6, w = 0.24, lh = 2.25 } = {}) => [...post(a + w, e, w, h, pil), ...post(b - w, e, w, h, pil), ...leaves(a + 2 * w, b - 2 * w, e, lh, leaf), ...(tile ? roof(a - 0.3, b + 0.3, e, h, tile) : [])];
const plain = (a, b, e, h, col, cope) => [[mid(a, b)[0], e, mid(a, b)[1], 0.12, 0, h, col, 1], ...(cope ? [[mid(a, b)[0], e, mid(a, b)[1], 0.2, h, h + 0.09, cope, 0]] : [])];
export default {
  name: 'Đường Chùa Mía tây', len: 279,
  line: [[21.1611728, 105.4665732], [21.1611536, 105.4665243], [21.161001, 105.4663279], [21.1609488, 105.4662703], [21.1608784, 105.4661646], [21.1607751, 105.4659834], [21.1606646, 105.4658063], [21.1604921, 105.4654767], [21.1604921, 105.4654767], [21.1604803, 105.4654529], [21.1601927, 105.4648742], [21.1601606, 105.4647752], [21.1601501, 105.4646491], [21.1601683, 105.4645202], [21.1602071, 105.464393], [21.160258, 105.464276], [21.1602203, 105.4642341]],
  shift: [[0, 0], [15, -0.3], [52, -0.3], [75, 0.5], [85, 1.2], [125, 1.3], [155, 1.5], [185, 2.8], [208, 2.8], [232, 3], [246, 3], [258, 2.2], [272, 0.4], [279, 0]],
  mouths: [[1, 29.2, 1.8, 27.4], [1, 50.6, 2.4, 48.9], [-1, 40.3, 2.4, 46], [-1, 94.9, 2.8, 101.2], [-1, 156.7, 2, 161.2]],
  drop: [[4, 279, 2, 22], [128, 140, 20, 34], [4, 279, -16, -1]],
  zone: [[4, 274, 1.2, 14], [14, 272, -14, 0.4]],
  rows: [
    // ==== LEFT (south). Dirty plaster, low cream house with an open bay and an appliance shop, sheet shed of the repairer
    { e: 4.8, d: 6, list: [[4.7, 7.3, 1, '#b8a488', 'f', 'h', 'n', -1, 0]] },
    { e: 3.4, d: 7, list: [[10.8, 14.8, 1, '#e8dcbc', ['c', '#8f9498'], 'e', 'n', ['QUÁN NƯỚC', 'v', BL, W], ['s', '#8f9498', 1], { room: 'cafe' }], [14.9, 18.4, 1, '#e8dcbc', ['c', '#8f9498'], 'o', 'n', ['ĐIỆN LẠNH · MÁY GIẶT', 0.8, BL, W], ['s', '#8f9498', 1], { room: 'gadgets' }], [18.6, 25.7, 1, '#8a9a92', ['c', '#8f9498'], 'e', 'n', ['GIẶT LÀ', 0.7, YL, BL], ['s', FB, 1], { room: 'garage', flank: ['s', '#4f9a8a'] }]] },
    { e: 3.2, d: 5.5, list: [[30.1, 35.3, 1, '#d9c084', 'f', 'o', 'n', ['HÀNG TIÊU DÙNG', 1.1, '#e08a3a', BL], ['s', '#7a2f30', 1.2], { room: 'goods', top: ['bars', '#4a9ab0'], pots: 1 }]] },
    { e: 3.2, d: 8, list: [[37.7, 47.6, 3, '#e8d4c8', 'f', ['x', '#8a8a86'], ['b', '#6a4632'], -1, ['p', '#8f9498', 1.2], { rail: ['bars', '#5a5a58'], pots: 1, low: '#5a5654', flank: ['w', '#e8d8c4'] }],
      [51.7, 55.9, 1, '#e4dcc4', ['c', '#8f9498'], ['f', '#5f9a78'], 'n', ['QUẦN ÁO TRẺ EM', 1.2, '#eceae6', '#b8902f'], 0, { room: 'clothes' }], [56.1, 61, 1, '#e6e0d0', 'f', ['x', BE], 'n', -1, 0], [61.1, 64.9, 1, '#cfc9ba', ['c', '#8f9498'], 'e', 'n', -1, 0, { ad: [[2.3, 0.7, '#7a2f30']], room: 'goods' }], [65, 69.7, 1, '#e4dcc4', 'f', ['a', XG], 'n', ['NƯỚC MÍA', 0.6, GN, W], 0]] },
    { e: 12, d: 8, list: [[52.4, 56.4, 2, '#e8dcc0', ['g', RT], 'n', 'w', -1, 0, { flank: 'p' }], [57, 61.4, 3, '#dfa864', ['g', RT], 'n', 'b', -1, 0, { flank: 'p' }], [82.4, 86.4, 3, '#e4e0d4', 'f', 'n', 'b', -1, 0, { flank: 'p' }], [94, 98, 3, '#dcdcd6', 'f', 'n', 'c', -1, 0, { flank: 'p' }], [100, 103, 3, '#b4a894', 'f', 'n', 'b', -1, 0, { flank: 'p' }]] },
    { e: 4.2, d: 7, list: [[69.9, 75.7, 1, '#b4b4ae', 'f', ['f', '#5f9a78'], 'n', ['CẮT TÓC NAM NỮ', 1, '#2a2628', '#ff5a4a'], 0, { room: 'salon', ac: 1 }]] },
    { e: 4.8, d: 8, list: [
      [75.9, 81, 1, '#6a645c', ['c', '#5a5c5e'], 'e', 'n', ['BÁNH MÌ · XÔI NÓNG', 0.8, YL, RD], ['s', '#4a4a4a', 1.4], { room: 'bakery' }], [81.2, 83.2, 1, '#e6dcc4', 'f', ['d', '#8f9498'], 'n', -1, 0], [83.3, 88.1, 1, '#e6dcc4', 'f', ['x', BE], 'n', -1, 0], [88.2, 93.3, 1, '#e6dcc4', 'f', ['x', BE], 'n', -1, 0, { top: ['bars', '#6a6a66'] }],
      [93.4, 97.3, 1, '#e6dcc4', 'f', 'e', 'n', ['THUỐC THÚ Y', 'v', '#1f5a34', '#ffe14a'], 0, { room: 'goods' }], [97.5, 102, 1, '#e6dcc4', 'f', ['x', BE], 'n', -1, 0], [102.2, 104.6, 1, '#d8d4c4', ['c', '#8f9498'], ['f', '#5f9a78'], 'n', -1, 0], [110.2, 113.7, 1, '#c8c4b8', ['c', '#8f9498'], 'e', 'n', ['SỬA XE MÁY', 0.9, RD, W], 0, { room: 'garage' }],
    ] },
    { e: 14, d: 8, list: [[106, 110, 2, '#eceae4', ['g', RT], 'n', 'w', -1, 0, { flank: 'p' }], [115.6, 118, 3, '#e8e4d8', ['g', RT], 'n', 'w', -1, 0, { flank: 'p' }], [118.4, 122.4, 2, '#e4cfa8', ['g', RT], 'n', 'b', -1, 0, { flank: 'p' }], [132, 135, 3, '#eceae4', 'f', 'n', 'w', -1, 0, { flank: 'p' }]] },
    { e: 5.2, d: 13, list: [[125.2, 131.2, 1, '#3f8a84', ['m', '#3f8a84'], ['a', BE], 'n', -1, 0, { h: [5, 3], flank: ['s', '#3f8a84'] }]] },
    { e: 6.3, d: 7, list: [[182.3, 188.6, 1, '#d8d4c8', ['c', '#7a2f30'], ['f', '#5f9a78'], 'n', ['TRANG ĐIỂM CÔ DÂU', 0.9, '#1f4f9a', W], ['p', FB, 1.2], { room: 'salon' }], [188.8, 193, 1, '#d8c8b8', ['c', '#b8584a'], ['a', XB], 'n', ['THẨM MỸ · SPA', 1.3, '#1f4f9a', '#ff8a80'], 0, { room: 'salon' }], [193.1, 199.8, 1, '#c8c0b0', ['c', '#b8584a'], ['a', XB], 'n', -1, 0],
      [200.3, 203.1, 1, '#c8c0b0', ['c', '#a8302c'], ['f', '#7a2f30'], 'n', -1, 0], [203.2, 206.7, 1, '#eceae4', ['c', '#8f9498'], 'g', 'n', ['NHÀ THUỐC TÂM AN', 0.9, '#f0f0ee', BL], ['s', '#4a4a4a', 1.1], { room: 'clinic' }], [209.1, 212.6, 1, '#a89c88', ['c', '#3f7a5a'], ['a', '#8a5a44'], 'n', -1, 0]] },
    { e: 7, d: 8, list: [[222, 226.6, 1, '#b89a70', ['g', '#8a4a38'], ['d', '#8a3a2a'], 'n', -1, 0, { h: [2.7, 3], flank: ['w', '#b89a70'] }]] },
    { e: 11, d: 7, list: [[227.6, 230.6, 2, '#a09a8c', ['g', '#8a5a48'], 'n', 'n', -1, 0, { flank: ['w', '#a09a8c'], h: [2.6, 2.4] }]] },
    { e: 9.5, d: 6, list: [[231.6, 237, 1, '#e0d4b8', ['c', '#a8302c'], 'e', 'n', -1, 0]] },
    { e: 8.4, d: 7, list: [[237.4, 242.6, 1, '#eceae4', ['c', '#8f9498'], ['x', '#7f9a78'], 'n', ['CẮT TÓC NAM NỮ', 'v', BL, W], ['s', '#8f9498', 1.3]], [242.8, 247, 1, '#e8d8b0', ['c', '#6a6c6c'], ['u', '#8f9a7c'], 'n', -1, ['s', '#8f9498', 1.3], { room: 'clothes' }]] },
    { e: 8.4, d: 2.2, list: [[247.1, 252.6, 1, '#e8d8b0', 'f', ['x', '#a8a08c'], 'n', -1, ['p', '#a4a8ac', 1.1], { flank: ['w', '#b4b0a8'] }]] },
    { e: 10.7, d: 8, list: [[247.1, 252.8, 3, '#ece2c4', ['g', '#a89c88'], 'n', 'b', -1, 0, { flank: ['p', '#a9aaa6'], bal: ['r', 1] }]] },
    { e: 6.6, d: 9, list: [[264, 270.6, 1, '#f0efea', 'f', ['x', '#dccb94'], 'n', -1, 0, { top: ['posts', '#eceae6'] }]] },
    { e: 5.2, d: 8, list: [[275.4, 278.6, 1, '#cfc6b0', ['a', '#94503c'], ['s', '#8a3a30'], 'n', -1, 0, { h: [2.7, 3] }]] },

    // ==== RIGHT (north). Long white low house with folding doors, wall with white pickets, brick gate, pharmacy at the lane
    { e: -3.7, d: 6, list: [[16.4, 19.6, 1, '#e8e6de', ['c', '#8f9498'], ['a', XG], 'n', -1, ['s', '#8f9498', 1]], [19.7, 23.4, 1, '#e8e6de', ['c', '#8f9498'], ['a', '#b4aa94'], 'n', -1, ['s', '#8f9498', 1]], [23.6, 30.3, 1, '#c4c4be', ['c', '#8a8a84'], ['a', XG], 'n', -1, 0]] },
    { e: -10.5, d: 8, list: [[17, 22, 2, '#eceae6', ['h', RT], 'n', 'b', -1, 0, { flank: 'p' }], [23, 26, 2, '#eceae6', ['m', '#a8402f'], 'n', 'b', -1, 0, { flank: 'p' }], [26.1, 30, 2, '#dfe6ec', ['g', RT], 'n', 'b', -1, 0, { flank: 'p' }], [31, 36, 3, '#eceae6', ['g', '#c0583c'], 'n', 'b', -1, 0, { flank: ['p', '#a8603f'] }]] },
    { e: -3.7, d: 4.5, list: [[40.9, 43.1, 1, '#eeeeea', 'f', 'g', 'n', ['NHÀ THUỐC TÂM AN', 0.9, '#f0f0ee', BL], 0, { room: 'clinic' }]] },
    { e: -3.6, d: 8, list: [[47.8, 56, 1, '#eeece4', 'f', 'u', 'n', ['TẠP HÓA THANH HÀ', 1.1, YL, RD], 0, { room: 'goods', flank: ['w', '#b8b0a4'] }], [56.1, 59.6, 1, '#d8c8a4', 'f', 'g', 'n', ['TÚI · VÍ · THẮT LƯNG', 1, '#e8803a', '#ffe14a'], 0, { room: 'gadgets' }], [59.8, 66.3, 1, '#d8c8a4', 'f', ['g', '#6a8f72'], 'n', ['GIÀY THỂ THAO', 1.4, '#f2f2ee', RD], 0, { room: 'clothes' }]] },
    { e: -3.2, d: 8, list: [[66.5, 73.1, 1, '#d8c8a4', ['c', '#8f9498'], ['a', XB], 'n', ['ĐẠI LÝ GẠO', 1, '#2e8a4a', W], ['s', '#8f9498', 1], { room: 'goods' }]] }, { e: -2.8, d: 7, list: [[73.4, 77.9, 1, '#b8b0a4', ['c', '#8f9498'], 'o', 'n', -1, ['s', '#6a92c8', 1], { room: 'market' }]] },
    { e: -11.6, d: 8, list: [[66, 72, 3, '#d8c8a4', 'f', 'n', 'w', -1, 0, { flank: 'p' }], [78, 82, 3, '#d8c8a8', 'f', 'n', 'b', -1, 0, { flank: 'p' }], [85.6, 90.4, 2, '#e4dcd0', ['h', '#8a3a30'], 'n', 'b', -1, 0, { flank: 'p' }], [123, 127.4, 3, '#eceeee', 'f', 'n', 'w', -1, 0, { flank: 'p' }], [148, 152, 2, '#e8a864', ['g', '#5a7a9a'], 'n', 'w', -1, 0, { flank: 'p' }]] },
    // old house with green shutters and its gable to the street; hairdressers
    { e: -2.4, d: 7, list: [[95, 98.7, 1, '#b8a284', ['g', '#4a4240'], ['s', '#5f8a58'], 'n', -1, 0, { h: [2.7, 3], flank: ['w', '#b8a284'] }]] },
    { e: -2.3, d: 7, list: [[102.9, 107, 1, '#e8e4dc', 'f', 'g', 'n', ['NAIL · MI', 1.3, '#f0f0ee', K], ['s', '#8f9498', 0.8], { room: 'salon' }], [109, 112, 1, '#e8dcbc', 'f', 'g', 'n', ['CẮT TÓC NAM NỮ', 1.3, '#f0f0ee', K], 0, { room: 'salon', flank: ['w', '#dcd8d0'] }], [137.2, 145.6, 1, '#eceeee', ['c', '#8a4a38'], ['a', XG], 'n', ['GAS · MÁY LỌC NƯỚC', 'v', '#d8d83a', GN], ['s', '#8a4a38', 1], { room: 'goods', flank: ['w', '#eceeee'] }]] },
    { e: -9, d: 8, list: [[139, 144, 3, '#b4b4ae', 'f', 'n', 'w', -1, 0, { flank: 'p' }]] },
    { e: -1.7, d: 7, list: [[165.7, 173.2, 1, '#c8bca8', ['c', '#b04a40'], ['a', XB], 'n', ['THỨC ĂN CHĂN NUÔI', 'v', '#e88a2a', W], ['s', '#b04a40', 0.9]], [173.3, 180.6, 1, '#c8bca8', ['c', '#b04a40'], ['a', XB], 'n', ['THUỐC THÚ Y', 'v', '#e84a2a', '#ffe14a'], ['s', '#b04a40', 0.9]]] },
    { e: -11, d: 8, list: [[166, 170, 2, '#e4cfa0', ['g', '#5a6a7a'], 'n', 'w', -1, 0, { flank: 'p' }], [176, 181, 2, '#eceae6', ['g', '#c0583c'], 'n', 'w', -1, 0, { flank: 'p' }], [184, 189, 2, '#eceae6', ['g', '#c0583c'], 'n', 'w', -1, 0, { flank: 'p' }], [197, 203, 2, '#e4e2da', ['g', '#c0583c'], 'n', 'b', -1, 0, { flank: 'p' }]] },
    { e: -0.9, d: 7, list: [[183.2, 187.6, 1, '#e4dac0', ['c', '#8f9498'], ['a', XG], 'n', -1, ['s', '#8f9498', 0.9]], [205.2, 208, 1, '#e4dac0', 'f', ['f', '#a8c4be'], 'n', -1, ['p', '#c4beb0', 0.9], { ac: 1 }]] },
    { e: -3.6, d: 6, list: [[219.8, 224.9, 1, '#e8e0d0', 'f', 'n', 'n', -1, 0, { flank: ['w', '#e8e0d0'] }]] },
    { e: -10.5, d: 8, list: [[215, 221, 2, '#e8e2d4', ['g', '#c0583c'], 'n', 'b', -1, 0, { flank: 'p' }], [229, 235.6, 3, '#e8d49c', 'f', 'n', 'b', -1, 0, { flank: 'p', rail: ['posts', '#f0e6c8'] }]] },
    // kindergarten with coloured boards, green roller, shed beside the garden, white corner house with brown doors
    { e: -2.8, d: 7, list: [[225.2, 228.6, 1, '#d4d88a', ['c', '#8f9498'], 'e', 'n', ['LỚP HỌC THÊM', 0.8, YL, '#e84a6a'], ['s', FB, 1.7]], [228.7, 232.6, 1, '#d4d88a', ['c', '#8f9498'], ['x', '#a8a49a'], 'n', ['LỚP HỌC THÊM', 0.8, YL, '#e84a6a'], ['s', FB, 1.7]], [232.7, 237.2, 1, '#d4d88a', ['c', '#8f9498'], ['x', '#a8a49a'], 'n', ['LỚP HỌC THÊM', 0.8, '#b8d8a0', '#3a62a8'], ['s', FB, 1.7]], [237.3, 241.4, 1, '#d4d88a', ['c', '#8f9498'], ['x', '#a8a49a'], 'n', -1, ['s', FB, 1.2]]] },
    { e: -2.6, d: 6, list: [[241.8, 245.8, 1, '#d8d0b8', ['c', '#8f9498'], ['x', '#7fae9a'], 'n', -1, 0], [246, 249.4, 1, '#8a857a', ['c', '#9aa0a2'], 'e', 'n', -1, 0]] },
    { e: -3.6, d: 7, list: [[262.4, 270, 1, '#eeeeea', ['c', '#4f8a78'], ['d', '#6a3a28'], 'n', -1, 0, { h: [2.9, 3], flank: ['w', '#eeeeea'] }]] },
  ],
  boxes: [
    // LEFT: black iron gate with a round ornament under a grey tiled roof; parasols
    ...hut(7.6, 10.5, 4.2, { pil: '#e6dcc0', leaf: '#2c2a2a', tile: '#6a6c6e' }), [9.05, 4.12, 0.5, 0.03, 0.8, 1.7, '#8a8a86', 0], ...parasol(12.6, 2.9, '#b83030', '#2a2a2c', 0.9),
    // brick gate with an arch and a creeper (35.5-37.4)
    ...post(35.8, 3.2, 0.28, 2.7, '#a5583f'), ...post(37.2, 3.2, 0.28, 2.7, '#a5583f'), [36.5, 3.2, 0.5, 0.24, 2.1, 2.7, '#a5583f', 0], ...leaves(36.05, 36.95, 3.3, 2.05, '#4a4442'), ...roof(35.4, 37.6, 3.2, 2.8, '#8a5a44', 0.6), ...creeper(35.4, 37.5, 2.9, { h: 2.9, col: '#a8d08a' }), ...post(47.4, 3.05, 0.2, 3.2, '#a5583f'),
    // gate with gold discs under dark tiles, cream wall; low wall with bars and the tiled gate of number 97
    ...hut(105, 108.5, 5, { pil: '#eceae4', leaf: '#3a3638', tile: '#55585c' }), [105.9, 4.93, 0.38, 0.03, 0.8, 1.6, '#c8a24a', 0], [107.6, 4.93, 0.38, 0.03, 0.8, 1.6, '#c8a24a', 0], ...plain(108.6, 110, 5, 2, '#e6dcc4'), ...rails(113.9, 115.7, 5, { post: '#e6dcc4', plinth: '#e6dcc4', bar: '#a8aaaa', ph: 1.35, h: 2, step: 1.8, w: 0.12 }),
    ...hut(116, 120.8, 5, { pil: '#8f8f90', leaf: '#a4a8aa', tile: '#a5583f', w: 0.34 }), ...rails(121, 125, 5, { post: '#e4c880', plinth: '#e4c880', bar: '#a8aaaa', ph: 1.2, h: 1.9, step: 2, w: 0.14 }), [123, 4.85, 1, 0.03, 0.4, 1.1, '#eceae6', 0],
    // white gate with a round grille under a flat orange lintel; grey stone piers under a creeper; brick wall of the banana garden
    ...post(131.7, 5, 0.26, 2.5, '#8f8b84'), ...post(134.9, 5, 0.26, 2.5, '#8f8b84'), ...leaves(132, 134.6, 5.05, 2.3, '#c4c6c4'), [133.3, 4.98, 0.55, 0.03, 0.7, 1.6, '#4a4a4a', 0], [133.3, 5, 2.1, 0.5, 2.5, 2.72, '#d98a4a', 0], ...plain(135.2, 136, 5, 2, '#eceae4', '#d98a4a'),
    ...gate(136.2, 138.9, 5, { post: '#8a8884', h: 2.4, leaf: '#a4a09a', lh: 2, open: true }), ...plain(139, 140.3, 5, 1.7, '#e6dcc4'), ...creeper(136, 140.4, 4.9, { h: 2.5, col: '#a8d08a' }), ...brickWall(140.4, 153, 5.1, { h: 1.6 }), ...brickWall(153, 166, 5.35, { h: 1.6 }),
    // corrugated sheet along the garden: brown, then green
    ...siteFence(166, 176, 6, { h: 2, col: '#7a4a3a' }), ...siteFence(176, 180.8, 6.3, { h: 2, col: '#3f7a62' }), ...tintWall(180.9, 182.1, 6.3, { h: 1.8 }), ...plain(206.9, 209, 6.5, 2.1, '#8a5a40'),
    // yards at s 210-232: brick and grey plaster, grey sheet gate, low brick wall beside the lane, blue tarp
    ...plain(212.8, 214, 6.6, 2.4, '#a5684c'), ...plain(214, 218.2, 6.9, 2.8, '#a8a294', '#8a8478'), ...post(218.5, 7.6, 0.16, 2, '#d4d0c4'), ...post(221.7, 7.6, 0.16, 2, '#d4d0c4'), ...leaves(218.7, 221.5, 7.65, 1.8, '#a4a8aa'), ...tintWall(226.7, 229, 7.4, { h: 1.3 }), [227.8, 8.4, 1.1, 0.9, 1.5, 1.58, '#3a62b0', 0],
    ...tintWall(230.4, 232, 7.8, { h: 1.1 }), ...plain(232.4, 236.6, 8, 0.8, '#d8ccb0'),
    // open corner of rubble and grass before a sheet fence; shed under a blue tarp
    ...siteFence(253, 262, 13.6, { h: 2.1, col: '#5f8a82' }), [261.6, 10.6, 1.2, 1.4, 2.1, 2.18, '#3a72c8', 0], [260.5, 9.3, 0.04, 0.04, 0, 2.1, '#8a3a30', 0], [262.7, 9.3, 0.04, 0.04, 0, 2.1, '#8a3a30', 0], [261.8, 12, 1, 0.1, 0, 2.1, '#5a4438', 1], ...tintWall(271.4, 275.2, 5, { h: 2.1 }),

    // RIGHT: wall with white pickets, brick gate under brown tiles, white pier at the lane
    ...plain(30.5, 36.6, -3.7, 1.35, '#b4b0a6', '#c8c4ba'), ...rails(30.5, 36.6, -3.7, { post: '#eceeee', plinth: '#b4b0a6', bar: '#eceeee', ph: 1.3, h: 2.25, step: 3, gap: 0.24, w: 0.06 }), ...hut(36.8, 40.5, -3.7, { pil: '#a5583f', leaf: '#5a3a2c', tile: '#8a5a44', w: 0.3 }), ...post(40.7, -3.7, 0.16, 2.9, '#eceeee'),
    // low wall, gate with a flat lintel, curved wall, long plaster wall of the garden with a hut in it
    ...plain(78.2, 80.8, -2.6, 1.6, '#a89c8c'), ...post(81.1, -2.6, 0.22, 2.4, '#e6dcc0'), ...post(82.7, -2.6, 0.22, 2.4, '#e6dcc0'), ...leaves(81.3, 82.5, -2.65, 2.1, '#3f7a5a'), [81.9, -2.6, 1.2, 0.4, 2.4, 2.6, '#e6dcc0', 0], ...plain(83, 84.4, -2.4, 1.3, '#b4a48c'), ...plain(84.4, 94.9, -2.3, 1.2, '#b09c82', '#8a8070'), ...plain(90.4, 94.9, -2.9, 2.3, '#a89880'),
    // brown gate and stone pier; old brick wall; rusty gate; new white gate; wall with bars, drive, brick wall end, red paved path
    ...post(107.5, -2.2, 0.22, 2.5, '#eceae4'), ...leaves(107.7, 108.8, -2.25, 2.1, '#6a4638'), ...tintWall(112.2, 118.8, -2.2, { h: 1.7, col: '#8a6a54' }), ...post(119, -2.2, 0.2, 2.1, '#a8a090'), ...leaves(119.2, 120.4, -2.25, 2, '#8a5a40'), ...post(120.6, -2.2, 0.2, 2.1, '#a8a090'), ...plain(120.8, 122.6, -2.2, 1.6, '#a89c8c'),
    ...post(123, -2.2, 0.28, 2.6, '#e4e6e6'), ...post(127.6, -2.2, 0.28, 2.6, '#e4e6e6'), ...leaves(125, 127.3, -2.25, 2.3, '#a4a8ac'), [124.1, -2.2, 0.85, 0.12, 0, 2.4, '#e4e6e6', 1], [125.3, -2.2, 2.6, 0.3, 2.6, 2.85, '#8fa0ac', 0], [125.3, -2.4, 2.7, 0.7, 2.85, 2.93, '#3f8a66', 0],
    ...rails(128, 131.2, -2.2, { post: '#c4beb0', plinth: '#c4beb0', bar: '#d8dada', ph: 1.4, h: 2.1, step: 3.2, w: 0.16 }), ...post(133.1, -2.2, 0.17, 2.6, '#c4beb0'), ...tintWall(133.3, 134, -2.3, { h: 2.4 }), ...post(134.3, -2.2, 0.16, 2, '#c8d4dc'), ...post(136.9, -2.2, 0.16, 2, '#c8d4dc'), [135.6, -4.8, 1.2, 2.5, 0, 0.07, '#b0604a', 3],
    ...post(146, -2.1, 0.2, 2.4, '#eceeee'), ...tintWall(146.3, 150, -2.1, { h: 1.7 }), ...siteFence(146.4, 150, -2.5, { h: 2.6, col: '#4f8a66' }), ...plain(150.1, 151.3, -2.1, 1.9, '#b8ccd4'), ...hut(151.4, 154.5, -2, { pil: '#b4c4cc', leaf: '#e0d8bc', tile: '#b04a38' }), ...plain(154.7, 159.8, -1.9, 2.5, '#aca698', '#8f9498'),
    // gate 15 with green leaves; gate of ribbed iron; gate with brown-red leaves; brick wall under a creeper; red sheet door; grey tiled gate; white bars
    ...hut(162.6, 165.5, -1.7, { pil: '#b89a80', leaf: '#5f8a7c', tile: '#9a5a40', w: 0.32 }), ...hut(180.8, 183, -1, { pil: '#c4b8a4', leaf: '#4a4240', tile: '#b04a38' }), ...hut(188, 191.3, -0.9, { pil: '#a89a84', leaf: '#8a3a30', tile: '#8a5a44', w: 0.32 }), ...brickWall(191.5, 203.3, -0.9, { h: 1.9 }), ...creeper(191.5, 203.3, -0.7, { h: 2, col: '#9acb84' }),
    ...plain(203.5, 204.9, -0.9, 2, '#a8302c'), ...hut(208.2, 210, -0.9, { pil: '#d8d0c0', leaf: '#6a5a50', tile: '#6a7a86', w: 0.18 }), ...plain(210, 211.3, -1.1, 1.9, '#e4dac0'), ...hut(211.4, 214.7, -1.4, { pil: '#7a746c', leaf: '#4a3a34', tile: '#7a7d80' }), ...creeper(212.4, 218.6, -1.3, { h: 2.6, col: '#b4d890' }), ...rails(215, 219.6, -1.6, { post: '#c4beb0', plinth: '#e4e6e6', bar: '#eceeee', ph: 0.4, h: 2.1, step: 4.6, gap: 0.22, w: 0.12 }),
    [233, -2.1, 8, 0.4, 0, 0.18, '#a5583f', 0], ...[263.6, 268.4].map(s => [s, -3.56, 0.5, 0.04, 0.9, 2, '#6a3a28', 0]), [266.2, -3.2, 3.9, 0.35, 0, 0.16, '#a5583f', 0],
  ],
  plants: [
    [15.4, -5.4, 'sau', 0.8], [36.4, 2.7, 'buihoa', 0.6], [46.8, 2.6, 'hoagiay', 0.7],
    // garden trees over the walls
    [86, -4.4, 'xoai', 1.1], [89.4, -5, 'nhan', 1], [83.4, -4.6, 'sau', 0.8], [115, 5.6, 'mit', 0.8], [122.4, 6, 'buihoa', 1], [124.4, 6.2, 'mit', 0.8], [114.4, -4.6, 'mit', 0.8], [118.6, -4.8, 'nhan', 0.9], [140, 7.4, 'bui', 1],
    [142, 7, 'chuoi', 1], [145.4, 7.4, 'chuoi', 1.1], [148.6, 7, 'xoai', 0.9], [151.8, 7.2, 'chuoi', 1], [155.4, 7.6, 'nhan', 1.1], [159, 7.2, 'mit', 1], [163.4, 7.4, 'tre', 1], [166.2, 8, 'tre', 1.1], [169.6, 8, 'nhan', 1.1], [173.6, 8, 'chuoi', 1.1], [176.6, 7.8, 'chuoi', 1], [180, 8, 'mit', 1], [180.4, 7.3, 'cau', 1], [181.8, 7.4, 'cau', 1.1],
    [147.8, -5.4, 'sau', 1.1], [142.6, -19, 'cau', 1], [149.6, -6.6, 'nhan', 1], [171.6, -10, 'nhan', 0.9], [175, -12, 'cau', 1], [181.8, -10, 'cau', 1], [193, -2.8, 'bui', 0.8], [199.4, -3, 'bui', 0.9], [213.4, -3, 'mit', 0.9], [217, -4, 'bui', 0.8],
    [220.2, 11, 'mit', 0.8], [230.8, 8.8, 'nhan', 0.9], [229.6, 8, 'buihoa', 0.8], [225, -1.6, 'hoagiay', 1.2], [244.4, -1.2, 'bui', 0.8], [250.2, -2.4, 'mit', 1], [252.6, -3.4, 'hoagiay', 1.2], [255.6, -3.6, 'hoagiay', 1.1], [255.2, -6.2, 'nhan', 0.9], [256.4, 11.8, 'mit', 0.9], [257.6, 8.4, 'bui', 0.7],
  ],
  poles: [[[[8.6, -3.3], [23.9, -3], [47, -3.1], [78.1, -2.2], [98.9, -1.7], [121.6, -1.6], [159.9, 4.4], [200, 5.9], [224.7, 6.4], [236.6, 7.3], [261.2, 7.7]], { h: 8.4, k: 3 }], [[[14.4, 3.2], [45, 2.8], [71, 3.8], [115.6, 4.5], [193.4, -0.3], [229.4, 6.7], [252.8, 7]], { h: 7, k: 1, lamp: 1 }]],
};
