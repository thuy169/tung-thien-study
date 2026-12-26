// Đường Chùa Mía, the market street of Đông Sàng: from the junction west of the pagoda (0 m) to Quốc lộ 32 (619 m), noted by eye in Street View (Google car, May 2026), a stop every 10 m, both sides.
// Only what was seen is written down; no picture is copied. s = metres from the west, e = metres to the side, + = left (north). Positions good to about 1.5 m, widths to about 0.7 m; a last 1 = guessed.
// line = the street as mapped (© OpenStreetMap contributors). Letters and signs: see tools/apply-survey.mjs. The pagoda (s 84-121, left) and the communal house (s 172-204, left) are drawn by client/js/heritage; the corner houses of Đường Đường Lâm are in dl-duong-duong-lam-1.mjs.
// `shift`: at the parking place (s 0-90) the carriageway lies up to 4 m right of the mapped line. `mouths`: side lanes that the map puts 2 to 8 m away from where they end (same width as in the street looks).
import { rails, gate, wall, fence, parasol, canopy, creeper, cabinet, tintWall, lateriteWall, transformer } from '../survey-kit.mjs';
const W = '#ffffff', K = '#1c1c1e', RD = '#c8282f', YL = '#e8c23a', GN = '#2e7d42', BL = '#2a5fb0', OLD = '#8a5a44', RT = '#a8503a', CR = '#e6dcc0', FB = '#9a9a92', XB = '#8a6a50', XG = '#8f9f84', BR = '#9c5a44', GY = '#b4b0a6';
const mid = (a, b) => [+((a + b) / 2).toFixed(2), +((b - a) / 2).toFixed(2)];
/** Shut leaves of sheet or iron. */
const leaves = (a, b, e, h, col) => { const [m, l] = mid(a, b); return [[m, e, l, 0.04, 0.08, h, col, 1], [m, e, 0.04, 0.07, 0.08, h, '#4a4844', 0]]; };
const post = (s, e, w, h, col, cap) => [[s, e, w, w, 0, h, col, 1], [s, e, w + 0.07, w + 0.07, h, h + 0.12, cap || col, 0]];
/** Tiled or sheet roof over a gate, in two steps. */
const roof = (a, b, e, y, col, d = 0.8) => { const [m, l] = mid(a, b); return [[m, e, l, d, y, y + 0.14, col, 0], [m, e, l - 0.1, d * 0.55, y + 0.14, y + 0.34, col, 0], [m, e, l - 0.2, 0.12, y + 0.34, y + 0.46, col, 0]]; };
/** Sunk plank door with a round top, painted on a wall whose street face is at e. */
const door = (s, e, w, h, col = '#5a3422', arch = true) => [[s, e, w / 2, 0.05, 0.1, h, col, 0], ...(arch ? [[s, e, w * 0.36, 0.05, h, h + w * 0.16, col, 0]] : []), [s, e, 0.03, 0.07, 0.1, h, '#3a2218', 0]];
const bench = (s, e, col = '#b8b4aa') => [[s, e, 0.75, 0.22, 0.38, 0.48, col, 1], [s - 0.5, e, 0.1, 0.18, 0, 0.38, col, 0], [s + 0.5, e, 0.1, 0.18, 0, 0.38, col, 0]];
const board = (s, e, l, y0, y1, col) => [[s, e, l, 0.05, y0, y1, col, 0]];
/** Low fence between the street and the fields: grey concrete pillars every 3 m, two iron rails. */
const field = (a, b, e) => { const n = Math.round((b - a) / 3), c = '#a9a69c', k = Math.ceil(n / 3), w = (b - a) / k; return [...Array.from({ length: k }, (_, i) => +(a + w * (i + 0.5)).toFixed(2)).flatMap(m => [[m, e, +(w / 2).toFixed(2), 0.025, 0.42, 0.48, '#6a6a66', 0], [m, e, +(w / 2).toFixed(2), 0.03, 0.8, 0.87, '#6a6a66', 1]]), ...Array.from({ length: n + 1 }, (_, i) => [+(a + (b - a) * i / n).toFixed(2), e, 0.13, 0.13, 0, 1.05, c, 0])]; };
/** Paved ground as thin plates of at most 8 m (V.pave is not drawn inside the old village). */
const court = (a, b, e0, e1, col = '#a19d94') => { const n = Math.ceil((b - a) / 8), w = (b - a) / n; return Array.from({ length: n }, (_, i) => [+(a + w * (i + 0.5)).toFixed(2), +((e0 + e1) / 2).toFixed(2), +(w / 2 + 0.05).toFixed(2), +(Math.abs(e1 - e0) / 2).toFixed(2), 0, 0.045, col, 0]); };
/** Houses of two storeys and more have plastered side walls unless something else is written: no bare brick was seen there. */
const plastered = (rows) => rows.map(r => ({ ...r, list: r.list.map(h => { if (h[2] < 2) return h; const i = h.findIndex((v, k) => k > 8 && v && typeof v === 'object' && !Array.isArray(v)); return i < 0 ? [...h, { flank: 'p' }] : h.map((v, k) => k === i ? { flank: 'p', ...v } : v); }) }));
export default {
  name: 'Đường Chùa Mía', len: 619, width: 5.4,
  line: [[21.1611535, 105.4665243], [21.1612111, 105.466671], [21.1613421, 105.4673098], [21.1613717, 105.4675522], [21.1613482, 105.4676728], [21.1613105, 105.467817], [21.1612929, 105.4681129], [21.1613139, 105.4681482], [21.1613115, 105.468267], [21.1613499, 105.4685145], [21.1613706, 105.4686703], [21.1613913, 105.4688275], [21.1614148, 105.4691166], [21.1614161, 105.4691349], [21.1614496, 105.4693351], [21.1614791, 105.4695885], [21.1615236, 105.4697203], [21.1615693, 105.4698519], [21.1616586, 105.4700133], [21.1621595, 105.4705894], [21.1627014, 105.4712757], [21.1628171, 105.4714251], [21.1630496, 105.4717224], [21.1631178, 105.4718041]],
  shift: [[0, 0], [5, -1.6], [13, -2.5], [33, -3.9], [55, -3.9], [63, -3.3], [73, -2.3], [85, -1], [100, 0], [138, 0], [150, 1.3], [165, 1.4], [175, 0.4], [200, 0.5], [240, 0.6], [330, 0.6], [560, 0.6], [575, -0.3], [590, 0], [619, 0]],
  mouths: [[1, 0, 5.5, -8], [1, 5.3, 2.2, 0.4], [1, 173.3, 2.6, 180], [1, 276.5, 1.6], [1, 297.7, 2.4], [1, 353.3, 1.9, 354.5], [1, 122.6, 2.4], [1, 84.4, 2.6], [1, 244.5, 4], [-1, 169, 2.6], [1, 454.4, 2.4, 457.6], [1, 547.5, 2.2, 550.2], [1, 211.7, 2.4, 209.4], [-1, 185.6, 4.5, 190.2]],
  drop: [[36, 83, 1, 22], [121, 172, 5, 17], [240, 278, 3, 16], [277, 420, 3, 20], [418, 600, 3, 20], [0, 84, -40, -5], [84, 121.9, -40, -8], [148, 296, -24, -2]],
  zone: [[1, 83, 1, 15], [121, 172, 0.6, 15], [206, 610, 1.5, 15], [1, 118, -26, -1], [118, 146, -9.5, -1], [146, 296, -14, -1], [189, 200, -22, -13], [296, 612, -12, -1]],
  rows: plastered([
    // ==== LEFT. Workshop under a blue tarp, 3-storey house with stone steps, hair salon, rice shop, folding doors under a turquoise awning, white-framed glass doors
    { e: 3.3, d: 4, list: [[-4.6, -1.4, 1, '#e3dccb', ['c', '#8f9498'], ['a', '#2c2c2e'], 'n', -1, 0], ] }, { e: 3.3, d: 2.2, list: [[4.9, 6.8, 1, '#cfc8b8', ['c', '#8f9498'], 'e', 'n', -1, ['s', '#8a4a38', 1.2], { room: 'garage' }]] },
    { e: 3.3, d: 6, list: [[7, 10.7, 3, '#e6d9b8', 'f', ['d', '#6a4028'], 'b', -1, 0, { rail: ['wall', '#b0644a'], flank: ['p', '#d9d4c6'], bal: ['r', 1] }]] },
    { e: 3.3, d: 10, list: [
      [10.9, 14.7, 1, '#d8d2c6', ['c', '#5a5c5e'], 'g', 'n', ['CẮT TÓC NAM NỮ', 0.6, '#2c2c30', W], ['s', '#6a92c8', 1.4], { room: 'salon' }],
      [15, 20.8, 2, '#eeeee8', ['g', RT], 'o', ['w', '#6a86a4'], ['ĐẠI LÝ GẠO', 0.6, BL, W], ['s', '#7ba0cc', 1.5], { rail: ['posts', '#f4f4f0'], room: 'goods', flank: 'p' }],
      [21, 27.8, 2, '#ddd6c0', ['c', '#6a6c6c'], ['a', '#cdbb7c'], ['b', '#5a5a58'], -1, ['s', '#3f9a94', 1.5], { rail: ['bars', '#5a5a58'], flank: 'p' }],
      [28, 32.1, 1, '#e8dfc4', ['c', '#8f9498'], ['g', '#f0f0ec'], 'n', ['QUÀ TẶNG', 0.5, '#2f5a44', CR], 0], [32.2, 33.7, 1, '#a5583f', 'f', 'n', 'n', ['CÂY CẢNH', 0.8, '#f2f2ee', GN], 0],
      [33.9, 38.7, 1, '#d8ccb0', ['a', '#6f4a3a'], ['a', '#3a3230'], 'n', -1, 0, { h: [2.7, 3] }],
      [38.9, 49.6, 1, '#d8a878', ['f', '#c4c0b4'], 'g', 'n', ['NHA KHOA', 1.1, BL, '#ffe14a'], 0, { room: 'clinic', low: '#7a7a4c' }],
      [49.7, 51.5, 1, '#e6dcc4', 'f', ['a', '#dccfa8'], 'n', -1, 0], [51.6, 54.5, 3, '#d4d6d8', 'f', 'o', 'b', ['HÀNG TIÊU DÙNG', 0.6, RD, W], 0, { room: 'goods', ac: 1, rail: ['bars', '#e0e0dc'], flank: 'p' }],
      [54.7, 59.3, 2, '#d8c4c0', 'f', ['x', '#d9cba8'], ['w', '#6a5a50'], -1, 0, { flank: 'p' }], [59.4, 63.1, 1, '#d8d0c4', 'f', 'g', 'n', ['VĂN PHÒNG PHẨM', 1, RD, W], 0, { low: '#b8302c' }],
      [63.2, 70.3, 2, '#f0f0ec', 'f', ['a', XB], 'b', ['PHỞ BÒ GIA TRUYỀN', 0.8, YL, '#b71c1c'], 0, { rail: ['posts', '#f4f4f0'], room: 'eatery', flank: 'p' }],
    ] },
    { e: 5.9, d: 7, list: [[70.6, 75.4, 1, '#cfc0a4', ['a', '#94503c'], ['a', '#5f8a68'], 'n', -1, ['p', FB, 1.7], { h: [2.8, 3] }], [75.5, 80.9, 1, '#cfc0a4', ['a', '#94503c'], ['a', XB], 'n', ['BÚN CHẢ · NEM RÁN', 0.7, YL, '#c62828'], ['p', FB, 1.7], { h: [2.8, 3], room: 'eatery' }]] },
    // what looks over the low fronts from behind
    { e: 14, d: 8, list: [[34.6, 38.8, 3, '#bcbab4', ['g', '#7a5a4c'], 'n', 'w', -1, 0, { flank: 'p' }], [71, 75.6, 3, '#e6cf8a', ['g', RT], 'n', 'w', -1, 0, { flank: 'p' }], ] }, { e: 13.5, d: 4, list: [[76, 80.6, 2, '#d9975c', ['h', RT], 'n', 'w', -1, 0, { flank: 'p' }]] },
    // corner of the lane: cream house with two gables; the old grey concrete house with four shops; bedding, electrical goods, pharmacy at the lane beside the communal house
    { e: 8.4, d: 7, list: [[124.6, 128.9, 2, '#e8dcb8', ['g', RT], 'o', ['w', '#4f78a0'], -1, ['s', '#5a4fa0', 1.8], { room: 'goods', rail: ['bars', '#7fb09a'], bal: ['r', 0.9], gab: ['#ecdfb8', 1], flank: ['w', '#e8dcb8'] }], [129, 133.3, 2, '#e8dcb8', ['g', RT], ['a', '#b0aa92'], ['w', '#4f78a0'], ['QUÁN ĂN', 'v', RD, '#ffe14a'], 0, { rail: ['bars', '#7fb09a'], bal: ['r', 0.9], gab: ['#ecdfb8', 1] }]] },
    { e: 7.9, d: 8, list: [[133.5, 138, 2, '#bdb8a8', 'f', 'o', 'f', ['PHỞ BÒ GIA TRUYỀN', 0.9, YL, '#c62828'], 0, { room: 'eatery', rail: ['posts', '#c4bfae'], bal: ['r', 1.1] }], [138.1, 145.1, 2, '#bdb8a8', 'f', 'f', 'f', ['HOA TƯƠI', 0.9, YL, RD], 0, { room: 'flowers', rail: ['posts', '#c4bfae'], bal: ['r', 1.1] }]] },
    { e: 7.2, d: 8, list: [[145.2, 148.8, 2, '#bdb8a8', 'f', 'o', 'f', ['RÈM CỬA', 0.9, YL, '#c8282f'], 0, { room: 'clothes', rail: ['bars', '#6a6a66'], bal: ['r', 1.1] }], [148.9, 151.8, 2, '#f0efea', 'f', 'o', ['s', '#9aa2a8'], ['CHĂN GA GỐI ĐỆM', 0.9, YL, '#c8282f'], 0, { room: 'clothes' }],
      [152.4, 157, 2, '#dfd3b4', 'f', 'u', ['b', '#6a4632'], ['ĐIỆN NƯỚC DÂN DỤNG', 0.9, BL, W], 0, { room: 'goods' }], [157, 161.9, 2, '#dfd3b4', 'f', 'u', ['b', '#6a4632'], ['ĐIỆN LẠNH · MÁY GIẶT', 0.9, BL, W], 0, { room: 'goods', flank: 'p' }]] },
    { e: 7, d: 3, list: [[162.3, 169.3, 2, '#e4dcc8', 'f', 'g', 'w', ['NHÀ THUỐC TÂM AN', 0.9, '#1f3f9a', W], ['p', '#d98a3a', 0.8], { room: 'clinic', flank: ['w', '#e4dcc8'] }]] },
    // after the market: stall under a yellow board, rice shop with orange pillars, very old house under sheet, phone shop, folding doors, the house clad in green sheet
    { e: 5.4, d: 7, list: [[255.2, 259.1, 1, '#8a8478', ['c', '#8f9498'], 'e', 'n', ['HẢI SẢN TƯƠI SỐNG', 1, YL, RD], 0, { room: 'market' }], [259.2, 264.4, 1, '#c97a4c', ['a', '#8a4a3a'], 'o', 'n', ['ĐẠI LÝ GẠO', 0.9, RD, W], ['s', '#3a72b8', 1.4], { room: 'goods' }], [264.5, 268.2, 1, '#c97a4c', ['a', '#8a4a3a'], ['x', '#d4c6a4'], 'n', -1, 0]] },
    { e: 6.4, d: 6, list: [[268.6, 274.1, 1, '#cfc4a6', ['c', '#7d8286'], ['d', '#6a4c38'], 'n', -1, ['p', FB, 1.6], { h: [2.6, 3] }], [277.6, 281.9, 2, '#d4d2cc', 'f', 'g', ['b', '#5a5a58'], ['ĐIỆN THOẠI · PHỤ KIỆN', 1, '#1a1a1c', W], 0, { room: 'gadgets', rail: ['bars', '#5a5a58'], ad: [[4, 1.1, RD]], flank: 'p' }]] },
    { e: 5.5, d: 7, list: [[282, 287.4, 1, '#cfcac0', 'f', ['a', '#5f7f66'], 'n', -1, 0], [287.5, 290.1, 1, '#cfcac0', 'f', ['a', '#5f7f66'], 'n', -1, 0]] },
    { e: 5.2, d: 9, list: [[290.2, 295.9, 2, '#a8a69c', 'f', ['a', XB], ['m', '#2f5f4c'], ['NHÀ THUỐC TÂM AN', 0.9, '#2e8a4a', W], ['p', '#b4b0a6', 1.2], { room: 'clinic', flank: ['p', '#9a978c'] }]] },
    { e: 6.2, d: 7, list: [[299.8, 307.4, 1, '#e6e0cc', ['c', '#8f9498'], 'g', 'n', ['CHUYỂN PHÁT NHANH', 0.9, '#e8c23a', '#1f56ad'], ['s', '#8f9498', 1.3]]] },
    { e: 5.2, d: 8, list: [
      [307.6, 311.1, 1, '#2e2c2c', ['c', '#8f9498'], 'g', 'n', [['CẮT TÓC NAM NỮ', 'v', K, W], ['CẮT TÓC NAM NỮ', 'vl', K, W]], ['s', FB, 1.1], { room: 'salon' }], [311.2, 314.4, 1, '#d9b36a', ['c', '#8f9498'], ['f', '#6a5a4c'], 'n', -1, ['s', FB, 1.1], { room: 'eatery' }],
      [314.5, 319.4, 1, '#e2dac4', ['c', '#8f9498'], ['a', '#8a8f92'], 'n', ['CHÈ LAM · KẸO LẠC', 'v', RD, W], 0], [319.6, 324.6, 1, '#e4d6d0', ['c', '#8f9498'], ['a', XB], 'n', ['QUÀ TẶNG', 1, W, RD], ['s', '#7d8286', 1.1], { low: '#d88aa0' }],
      [325.1, 329, 1, '#a04f3c', ['c', '#8f9498'], ['a', '#a8b07c'], 'n', -1, 0], [333.4, 337.3, 1, '#c4b698', ['c', '#8f9498'], ['a', '#a0a4a4'], 'n', ['ĐIỆN THOẠI · PHỤ KIỆN', 0.9, '#2a9a9a', '#fff176'], 0], [337.4, 342.3, 1, '#cfc4a8', ['a', '#94503c'], ['a', '#8a4a34'], 'n', -1, ['s', '#7d8286', 1.1], { h: [2.9, 3] }],
      [346.1, 350.9, 1, '#ecebe6', ['c', '#8f9498'], ['a', '#cdbfa4'], 'n', -1, 0], [351.1, 353.7, 1, '#8f9f9a', ['c', '#8f9498'], ['f', '#6a8f7c'], 'n', -1, 0],
      [359.5, 362.6, 1, '#8a8a86', ['c', '#a04438'], 'g', 'n', ['TRANG ĐIỂM CÔ DÂU', 0.8, '#d8c0a0', '#5a2a2a'], 0, { room: 'salon' }], [362.7, 365.5, 1, '#8a8a86', ['c', '#a04438'], 'g', 'n', ['THẨM MỸ · SPA', 0.9, '#5a1c22', '#ff6a5a'], 0, { room: 'salon' }],
      [365.8, 370, 1, '#f0f0ee', ['c', '#8f9498'], ['a', '#c4b88a'], 'n', ['CẮT TÓC NAM NỮ', 1.2, '#eceae6', K], 0], [372.9, 376.2, 1, '#cfd6c4', ['c', '#8f9498'], ['a', '#8a9a70'], 'n', ['THỰC PHẨM SẠCH', 1, '#2e7d42', '#ffe14a'], 0, { low: '#4f9a5a' }],
      [376.3, 379.7, 1, '#d8dcc8', ['c', '#8f9498'], 'o', 'n', ['TRÀ SỮA · NƯỚC ÉP', 1, '#2e8a4a', W], 0, { room: 'cafe' }], [379.8, 382.9, 1, '#e4e2dc', ['c', '#8f9498'], ['a', '#7f8f68'], 'n', ['CẮT TÓC NAM NỮ', 0.9, '#eceae6', RD], 0],
      [383, 386.4, 1, '#d8d8cc', ['c', '#8f9498'], ['a', '#7f8f68'], 'n', ['BÚN CHẢ · NEM RÁN', 1, '#1f6a5a', '#f4f0d8'], 0, { room: 'eatery' }],
      [391.3, 395, 1, '#dcd8cc', 'f', ['a', XG], 'n', -1, 0], [399.9, 402.8, 1, '#e0d6bc', ['c', '#8f9498'], ['a', '#4a4440'], 'n', -1, 0],
    ] },
    { e: 5.2, d: 2.2, list: [[357.9, 359.4, 1, '#c8c4b8', ['c', '#a04438'], ['a', '#2f6a50'], 'n', ['CAFÉ GÓC PHỐ', 0.8, YL, '#7a2a1c'], 0]] },
    { e: 6.6, d: 5, list: [[386.6, 391, 1, '#e8e6de', 'f', 'n', 'n', -1, ['p', '#c8c4b8', 1.4]]] },
    { e: 11, d: 8, list: [[326, 329.3, 3, '#eeeae2', ['g', '#7a4a3c'], 'n', 'b', -1, 0, { flank: 'p' }], [329.4, 333.4, 3, '#eeeae2', ['g', '#c0583c'], 'n', 'b', -1, 0, { flank: 'p' }], [319.6, 324.6, 2, '#e4cf94', 'f', 'n', 'b', -1, 0, { flank: 'p' }], [338.6, 343, 3, '#eeeae2', ['g', '#c0583c'], 'n', 'b', -1, 0, { flank: 'p' }], [378, 386.5, 2, '#7a2f30', ['c', '#7a2f30'], 'n', ['w', '#eceae6'], -1, 0, { flank: ['s', '#7a2f30'] }]] },
    { e: 7.5, d: 9, list: [[395.6, 399.6, 2, '#a9a8a2', 'f', 'e', 'n', -1, 0, { flank: 'p' }]] },
    // yards from Số 30 on
    { e: 5.2, d: 6, list: [[403.2, 404.2, 1, '#c4bca4', ['c', '#5f8a68'], 'n', 'n', ['RỬA XE', 0.9, BL, W], 0], [420.2, 423.2, 1, '#b8ad98', 'f', 'e', 'n', -1, 0], [423.4, 427.4, 1, '#c4bcac', ['c', '#8f9498'], ['a', '#7f9a78'], 'n', -1, ['s', '#8f9498', 1.2]]] },
    { e: 12, d: 8, list: [[409, 413.5, 3, '#eceae4', 'f', 'n', 'b', -1, 0, { flank: 'p' }], [417.6, 420, 3, '#d9dcdc', 'f', 'n', 'b', -1, 0, { flank: 'p' }], [421, 425, 3, '#dcd6cc', ['g', RT], 'n', 'b', -1, 0, { flank: 'p' }], [426.8, 430.3, 3, '#e6ddd0', ['g', '#a83f34'], 'n', 'b', -1, 0, { flank: 'p' }], [434.6, 440, 2, '#e2d8c4', ['h', RT], 'n', 'b', -1, 0, { flank: 'p' }]] },
    { e: 5.2, d: 8, list: [[442.4, 445.7, 1, '#d8d2c4', 'f', ['u', '#7f9a78'], 'n', -1, ['p', '#8a7a68', 1.3], { room: 'goods' }], [445.8, 447.9, 1, '#d8d2c4', 'f', ['u', '#d4c6a4'], 'n', -1, ['p', '#8a7a68', 1.3], { room: 'goods' }], [448, 452, 1, '#a9a69e', ['f', '#8f9498'], ['f', '#c9a23c'], 'n', ['PHOTOCOPY · IN ẤN', 'vl', '#d8e07a', '#c8282f'], 0, { top: ['posts', '#a9a69e'] }], [452, 456.2, 1, '#a9a69e', ['f', '#8f9498'], 'g', 'n', -1, 0]] },
    { e: 9, d: 7, list: [[450, 456, 3, '#a8bccc', 'f', 'n', 'b', -1, 0, { flank: 'p' }]] },
    { e: 5.2, d: 8, list: [[485.4, 488, 1, '#3a3638', ['c', '#8f9498'], 'g', 'n', ['NAIL · MI', 1, '#2a2628', '#f0e0d0'], 0, { room: 'salon' }], [488.2, 491.9, 1, '#e2e4dc', 'f', 'o', 'n', [['NHÀ THUỐC TÂM AN', 1.1, '#2e8a4a', W], ['NHÀ THUỐC TÂM AN', 'v', '#2e8a4a', W]], 0, { room: 'clinic' }], [492.1, 494.9, 1, '#e2d8c0', 'f', ['x', '#d4c6a4'], 'n', -1, 0], [495.1, 499.6, 1, '#2c2a2c', ['c', '#5a5c5e'], 'g', 'n', ['THỜI TRANG', 1.1, K, W], ['s', '#3a3a3c', 1.1], { room: 'clothes' }]] },
    { e: 7, d: 7, list: [[504.6, 509.9, 1, '#e4d6ac', 'f', ['d', '#5a3a28'], 'n', -1, ['p', '#d8cba6', 1.7], { h: [3.1, 3] }]] },
    { e: 5.3, d: 7, list: [
      [514.4, 517.9, 1, '#c8ccc8', ['c', '#9a9c98'], 'g', 'n', ['CẮT TÓC NAM NỮ', 1, '#1f3f7a', W], ['p', '#4f8a66', 0.7], { room: 'salon', flank: ['s', '#7a5a4a'] }], [518.1, 521.4, 1, '#d8d2c0', ['c', '#9a9c98'], ['a', '#d2c49c'], 'n', -1, ['p', '#4f8a66', 0.7]],
      [523, 525.6, 1, '#d8cfc0', ['c', '#9a9c98'], ['a', '#a89878'], 'n', ['NAIL · MI', 1, RD, W], 0], [525.7, 529.6, 1, '#d8d2c0', ['c', '#9a9c98'], ['a', XB], 'n', ['SỬA XE MÁY', 0.9, BL, '#ffe14a'], 0, { room: 'garage' }],
    ] },
    { e: 13, d: 7, list: [[516.6, 519.4, 3, '#dcdcd6', 'f', 'n', 'b', -1, 0, { flank: 'p' }], [555.6, 560, 3, '#ecebe6', ['m', '#7a3a34'], 'n', 'b', -1, 0, { flank: 'p' }]] },
    { e: 6.6, d: 6, list: [[535.8, 542, 1, '#cbb896', ['c', '#b8584a'], ['a', '#8a6a5a'], 'n', ['SỬA XE MÁY', 0.8, '#2f9a5a', W], ['p', FB, 2.2]]] },
    { e: 5.4, d: 3, list: [[552.9, 554.6, 1, '#e4e0d4', ['a', '#8f4a3a'], 'h', 'n', -1, ['s', FB, 1.3], { h: [2.8, 3] }]] },
    { e: 5.4, d: 7, list: [[554.7, 560.7, 1, '#e4e0d4', ['a', '#8f4a3a'], ['a', '#a09a88'], 'n', -1, ['s', FB, 1.3], { h: [2.8, 3], room: 'goods' }], [561.4, 563.8, 1, '#d4d2c8', ['c', '#8a9a88'], ['a', '#6a9a70'], 'n', -1, 0], [563.9, 567.4, 1, '#dcd8cc', 'f', 'h', 'n', -1, 0]] },
    { e: 6.4, d: 9, list: [[577.4, 583.2, 1, '#d8b8b4', 'f', 'g', 'n', ['SIÊU THỊ MINI', 1.2, RD, W], 0, { room: 'goods', low: '#b8302c' }], [583.3, 589.2, 1, '#c4c8b8', 'f', 'g', 'n', ['SIÊU THỊ MINI', 1.2, RD, W], 0, { room: 'goods', low: '#b8302c' }]] },
    { e: 8, d: 7, list: [[596.5, 602.5, 1, '#d8cdb0', ['a', RT], 'o', 'n', ['QUÁN NƯỚC', 0.9, YL, RD], ['s', '#7d8286', 2], { room: 'cafe' }]] },

    // ==== RIGHT. Round the parking place, west to east
    { e: -7, d: 7, list: [[0.8, 4.5, 1, '#c6ccbc', ['c', '#8f9498'], 'h', 'n', -1, ['s', '#8f9498', 1.2]], [4.6, 9.2, 1, '#c8c4ba', ['c', '#7d8286'], 'e', 'n', ['SỬA TIVI · ĐIỆN TỬ', 1.2, '#1f56b0', W], 0, { room: 'garage' }]] },
    { e: -8.6, d: 8, list: [[9.4, 11.1, 2, '#eeece6', ['g', RT], ['d', '#8f9498'], 'b', -1, ['s', '#8fb0d0', 0.9]], [11.2, 15.1, 2, '#d8c4a0', ['g', RT], ['a', '#8a6a50'], 'b', -1, ['p', '#3a72b8', 1], { rail: ['bars', '#7a4a34'], hut: 1 }]] },
    { e: -9.4, d: 9, list: [[15.2, 19, 2, '#d2d4d2', ['g', '#7d8286'], 'g', 'b', -1, 0, { rail: ['wall', '#c08a78'] }], [19.2, 27, 2, '#ecd89a', ['g', '#a8402f'], ['a', '#7a5038'], ['b', '#8a5a3c'], -1, 0, { rail: ['posts', '#f4ecd0'], gab: ['#ecd89a', 2] }]] },
    { e: -13.5, d: 9, list: [[27.2, 34.6, 3, '#bcd8d0', 'f', ['d', '#7a5038'], 'b', -1, 0, { rail: ['posts', '#eef4f0'] }]] },
    { e: -12.5, d: 10, list: [[37, 41, 3, '#d8b4a4', 'f', 'e', 'b', -1, 0, { rail: ['bars', '#8a5a4a'], pots: 1, flank: ['p', '#eceae4'] }]] },
    { e: -15, d: 9, list: [[41.2, 44.6, 1, '#eeeeea', 'f', ['x', '#d4c6a4'], 'n', -1, 0], [44.7, 49.2, 1, '#e8a8b8', 'f', 'g', 'n', ['QUẦN ÁO TRẺ EM', 1, '#e87aa0', W], 0, { room: 'clothes' }]] },
    { e: -16.6, d: 9, list: [
      [49.4, 55, 2, '#bcbcb6', ['m', '#8f9498'], ['a', '#3a3836'], 'b', -1, 0, { flank: 'p' }], [55.1, 58.5, 1, '#e4dcc8', 'f', ['x', '#d4c6a4'], 'n', -1, 0, { low: '#4f7fb0' }], [58.6, 61.9, 1, '#e4dcc8', 'f', ['x', '#d4c6a4'], 'n', -1, 0, { low: '#4f7fb0' }],
      [62, 65.8, 1, '#ddd2b8', 'f', ['a', XB], 'n', -1, 0], [66, 69.5, 3, '#d9c8a4', ['g', '#7a4a34'], ['x', '#a0a4a4'], 'b', -1, 0, { flank: 'p' }], [69.7, 73.6, 1, '#e6dcc0', ['a', RT], 'h', 'n', -1, 0, { h: [2.6, 3] }],
    ] },
    { e: -22, d: 8, list: [[57, 62, 3, '#8fb4cc', ['m', '#8f9498'], 'n', 'b', -1, 0, { flank: 'p' }]] },
    { e: -14, d: 11, list: [[86, 92, 2, '#8a2c2c', ['g', RT], 'o', ['l', '#eceae4'], ['VẢI · MAY ĐO', 0.9, RD, '#ffe14a'], 0, { room: 'clothes', gab: ['#8a2c2c', 1] }], [92.1, 98.2, 2, '#8a2c2c', ['g', RT], 'o', ['l', '#eceae4'], ['VẢI · MAY ĐO', 0.9, RD, '#ffe14a'], 0, { room: 'clothes', gab: ['#8a2c2c', 1] }]] },
    { e: -15, d: 8, list: [[98.4, 101.4, 1, '#4f8a66', ['c', '#4f8a66'], ['s', '#4f8a66'], 'n', -1, 0]] },
    { e: -15.4, d: 7, list: [[101.8, 110.8, 1, '#cfc09a', ['a', '#6f4a3a'], ['w', '#9a3a24'], 'n', -1, 0, { h: [2.9, 3] }]] },
    // green sheet annex and the part of the corner house that faces this street
    { e: -13.4, d: 7, list: [[111.1, 113.7, 1, '#d8d0bc', ['c', '#4f8a7a'], ['x', '#a8a49a'], 'n', -1, 0]] },
    { e: -12.6, d: 8, list: [[113.9, 121.9, 2, '#e8dcbc', 'f', 'g', 'b', -1, 0, { rail: ['posts', '#efe6cc'], bal: ['r', 1.1], room: 'gadgets', low: '#d8ccb0' }]] },
    // hardware, pipes; stalls of the corner; the street of shops
    { e: -2.9, d: 6.5, list: [[145, 156.2, 1, '#d8d2c0', 'f', 'o', 'n', ['ĐỒ GIA DỤNG', 1.5, '#2e8a4a', W], ['p', '#b8b4aa', 1], { room: 'goods', ad: [[2.8, 0.5, '#b8b4aa']], pots: 1 }]] },
    { e: -4.4, d: 6, list: [[162.2, 167, 1, '#a8a48c', ['c', '#6a7a5c'], 'o', 'n', ['ĐIỆN NƯỚC DÂN DỤNG', 0.9, '#5a7a4c', W], ['s', '#7a6a4c', 1.1], { room: 'goods' }]] },
    { e: -11, d: 5, list: [[159.6, 164, 2, '#8f8b82', ['g', RT], 'n', 'w', -1, 0, { flank: 'p' }]] },
    { e: -5, d: 6.5, list: [[173, 177.8, 1, '#cfc9ba', 'f', 'o', 'n', ['TẠP HÓA THANH HÀ', 0.6, BL, W], ['s', '#3f8a5a', 1.8], { room: 'market', pots: 1 }], [177.9, 182, 1, '#cfc9ba', 'f', 'o', 'n', -1, ['s', '#7ba0cc', 1.8], { room: 'market', vine: 1 }], [182.1, 185, 1, '#c9b48c', ['a', '#6f4a3a'], 'o', 'n', -1, ['s', '#4f8a66', 1.4], { h: [2.6, 3], room: 'market' }]] },
    { e: -12.2, d: 7, list: [[181, 187.2, 2, '#e8d49a', 'f', 'g', 'w', ['LỚP HỌC THÊM', 0.8, '#2a72b8', W], 0, { rail: ['bars', '#8f9498'], top: ['bars', '#8f9498'] }]] },
    { e: -5.2, d: 9, list: [
      [199.8, 204.5, 3, '#a8a598', 'f', 'g', 'f', ['ĐIỆN MÁY', 0.8, BL, W], ['s', '#7ba0cc', 1.4], { rail: ['posts', '#b8b4a6'], flank: ['w', '#a8a598'] }], [204.7, 211.9, 2, '#e4e2d8', 'f', 'g', 'b', ['NHÀ THUỐC TÂM AN', 0.9, '#1f5fb0', W], ['s', '#6a92c8', 1.4], { rail: ['posts', '#f0eee6'], room: 'clinic', flank: 'p' }],
      [213, 216.8, 1, '#a8a498', 'f', 'e', 'n', -1, ['s', '#3a72b8', 1.5], { room: 'market' }], [217, 220.4, 1, '#d8d0c4', 'f', 'o', 'n', ['TIỆM BÁNH NGỌT', 1, RD, W], 0, { room: 'bakery' }],
      [220.7, 224.8, 1, '#e8d08a', 'f', 'g', 'n', ['NHÀ THUỐC TÂM AN', 0.9, '#1f5fb0', W], 0, { room: 'clinic' }], [224.9, 227.2, 1, '#e8d08a', 'f', ['d', '#6a4028'], 'n', -1, 0], [227.3, 230, 1, '#e8d08a', 'f', ['a', XB], 'n', ['TẠP HÓA THANH HÀ', 0.9, RD, W], 0],
      [234.8, 239.9, 3, '#d4cbb8', 'f', ['f', '#b8c46a'], 'b', ['PHOTOCOPY · IN ẤN', 0.9, '#f0ece4', '#2e7d42'], 0, { rail: ['posts', '#e4dece'], ac: 1, flank: ['s', '#8a8278'] }], [240.1, 245.4, 2, '#ecebe6', 'f', ['u', '#b8bcbc'], ['b', '#4f78a0'], -1, ['s', '#8f9498', 1.3], { room: 'goods', bal: ['r', 0.8], flank: 'p' }],
      [245.6, 250.6, 2, '#d4d2cc', 'f', 'g', 'w', [['GIÀY THỂ THAO', 0.8, '#d3202a', '#ffe14a'], ['GIÀY THỂ THAO', 'v', '#8a2420', W]], 0, { ad: [[3.9, 1, '#d3202a']], low: '#5a4038', flank: 'p' }], [250.8, 255.6, 2, '#d9cba4', 'f', ['x', '#c8ba9c'], 'b', ['TẠP HÓA THANH HÀ', 0.9, RD, W], 0, { rail: ['posts', '#c8b88a'], flank: 'p' }],
      [255.8, 260.8, 2, '#e2cc8c', 'f', ['u', '#9a9a94'], 'b', ['THỜI TRANG MAI', 0.9, '#e8505a', W], ['s', '#6f9ad0', 1.4], { room: 'clothes', ac: 1, flank: ['p', '#a8a49a'] }], [260.9, 265.7, 3, '#c4ac88', 'f', ['u', '#9a9a94'], 'b', ['QUẦN ÁO TRẺ EM', 0.9, '#2e8a4a', W], ['s', '#6f9ad0', 1.4], { room: 'clothes', rail: ['posts', '#d8c8a8'], flank: 'p' }],
      [265.9, 270.9, 1, '#efeeea', 'f', ['a', XB], 'n', -1, ['p', '#c8c4b8', 0.9]],
      [273.2, 276.7, 1, '#e4e0d4', ['c', '#9a4a3a'], ['a', '#8a8f92'], 'n', -1, ['s', '#9a4a3a', 1]], [276.9, 280.8, 1, '#e4dcc4', ['c', '#8f9498'], ['a', '#a8a08c'], 'n', ['THẢO DƯỢC', 1, RD, '#ffe14a'], 0, { ac: 1, room: 'clinic' }],
      [281, 285, 1, '#f0f0ec', ['a', '#6f5a4a'], ['a', '#4a4644'], 'n', -1, ['s', '#6a6c6c', 0.9], { h: [2.8, 3] }], [285.2, 289.3, 1, '#f0f0ec', ['b', '#8a857a'], ['x', '#b4b8b8'], 'n', -1, ['s', FB, 1.1], { h: [2.8, 3] }], [289.4, 294.4, 1, '#d8d6cc', ['b', '#8a857a'], ['a', '#9a8f80'], 'n', -1, ['s', FB, 1.3], { h: [2.8, 3] }],
    ] },
    // upper parts set back behind low fronts
    { e: -12, d: 9, list: [[221.6, 229.6, 2, '#e8d08a', ['h', '#a8402f'], 'n', 'b', -1, 0, { rail: ['posts', '#f4ecd0'], flank: 'p' }], [266, 271, 3, '#f0f0ec', 'f', 'n', 'c', -1, 0, { rail: ['posts', '#f4f4f0'], flank: 'p' }], [274, 279, 2, '#cfe0ea', ['g', '#3a62a8'], 'n', 'b', -1, 0, { flank: 'p' }], [281.4, 285, 2, '#4f9aa0', ['g', '#c0583c'], 'n', 'b', -1, 0, { rail: ['posts', '#2f6a70'], flank: ['p', '#a8603f'] }], [286, 293.6, 2, '#ecebe6', ['f', '#8f9498'], 'n', 'b', -1, 0, { flank: ['s', '#3a4a6a'] }]] },
    { e: -4.2, d: 6, list: [
      [424, 427.5, 1, '#eceae4', 'f', ['f', '#a9adad'], 'n', ['IN ẤN · QUẢNG CÁO', 1.3, '#1f4f3f', '#ff5a4a'], 0], [427.6, 431.5, 1, '#e4e8dc', 'f', ['f', '#2f5f44'], 'n', ['THỰC PHẨM SẠCH', 1.1, '#f0f2ea', '#2e8a4a'], 0, { room: 'goods' }],
      [433.5, 436.7, 1, '#e4d4c4', 'f', ['g', '#d88aa0'], 'n', ['MỸ PHẨM', 0.7, '#f0d8dc', RD], 0, { room: 'gadgets' }], [436.8, 439.8, 1, '#e2dac8', 'f', 'o', 'n', ['THỜI TRANG', 1.3, '#f2f2f0', K], 0, { room: 'clothes' }], [443.3, 447, 1, '#e0d8c4', 'f', 'u', 'n', [['TẠP HÓA THANH HÀ', 0.8, '#2e8a4a', W], ['TẠP HÓA THANH HÀ', 'v', RD, W]], 0, { room: 'goods' }],
      [447.6, 453.6, 1, '#eceae4', ['c', '#8f9498'], 'e', 'n', -1, ['s', '#8f9498', 1.6], { room: 'eatery' }],
    ] },
    { e: -13, d: 8, list: [[446, 454, 2, '#eceae4', ['h', '#b84a34'], 'n', 'b', -1, 0, { flank: 'p' }]] },
  ]),
  boxes: [
    // LEFT: tarp over the workshop; small gate of brown slats under tiles at the lane; compact transformer on its column at the pagoda's corner
    [5.1, 2.2, 1.6, 1.3, 2.35, 2.42, '#3a72b8', 0], ...post(81.15, 5.5, 0.14, 2.4, '#e0a85c'), ...post(82.9, 5.5, 0.14, 2.4, '#e0a85c'), ...leaves(81.3, 82.75, 5.55, 2.2, '#6a4a3e'), ...roof(80.8, 83.2, 5.6, 2.5, '#b8583f', 0.8),
    [86.1, 3.7, 0.34, 0.34, 0, 3.4, '#c8cac8', 1], [86.1, 3.7, 0.55, 0.45, 3.4, 4.5, '#9aa2ac', 0], [86.1, 3.7, 0.6, 0.5, 4.5, 4.9, '#d4d6d4', 0], [86.1, 3.32, 0.24, 0.05, 2.9, 3.2, '#2a5fb0', 0], [86.9, 3.6, 0.4, 0.28, 0.2, 1.5, '#c4c6bc', 1],
    ...post(124.2, 8.6, 0.14, 2.6, '#7fb09a'),
    // market gate of laterite with three arches and red tiled roofs, white pillars; wall of laterite, blue machine kiosk
    ...lateriteWall(207.4, 219.2, 11.6, { h: 1.9 }), ...lateriteWall(228.6, 237.4, 11.6, { h: 1.9 }), ...roof(207.4, 219.2, 11.6, 1.9, RT, 0.35), ...roof(228.6, 237.4, 11.6, 1.9, RT, 0.35),
    ...[[219.8, 0.45], [222, 0.4], [225.8, 0.4], [228, 0.45]].map(([s, w]) => [s, 11.6, w, 0.7, 0, 3.3, '#a0633f', 1]), [220.9, 11.6, 0.9, 0.7, 2.4, 3.3, '#a0633f', 0], [226.9, 11.6, 0.9, 0.7, 2.4, 3.3, '#a0633f', 0], [223.9, 11.6, 2.2, 0.7, 3.1, 4.3, '#a0633f', 0],
    ...roof(219.2, 222.1, 11.6, 3.3, RT, 1), ...roof(225.7, 228.6, 11.6, 3.3, RT, 1), ...roof(221.3, 226.5, 11.6, 4.3, RT, 1.2), [223.9, 10.86, 1.3, 0.04, 3.45, 3.95, '#c8282f', 0], ...[219.5, 228.3].flatMap(s => post(s, 10.7, 0.2, 3.2, '#eceae4')), [223.9, 10.4, 4.6, 0.5, 0, 0.14, '#b8b4aa', 0],
    [213, 9.6, 1.5, 0.8, 0, 2.6, '#2a5fb0', 1], [213, 8.78, 0.6, 0.03, 0.2, 2, '#a8c4d8', 0], [213, 9.6, 1.6, 0.95, 2.6, 2.75, '#dfe3e6', 0],
    // transformer in a brick planter, brick wall of the corner garden with a creeper, its old gate
    ...transformer(239.4, 6), ...tintWall(237.8, 241.4, 4.9, { h: 0.6 }), ...tintWall(246.8, 252, 5.2, { h: 1.8 }), ...creeper(248.6, 252, 5, { h: 1.9 }), ...post(252.1, 5.2, 0.18, 2.3, '#b8b0a0'), ...leaves(252.3, 253.5, 5.25, 2.1, '#a8a294'), ...post(253.7, 5.2, 0.18, 2.3, '#b8b0a0'), [254.4, 5.2, 0.6, 0.13, 0, 2.2, '#c4bca8', 1],
    ...tintWall(268.2, 268.8, 5.4, { h: 1.5 }), ...board(283.2, 5.35, 0.12, 0.4, 2.4, K),
    // yard wall beside the lane at s 298, cream fence before the post office
    ...[300, 301.8, 305.6, 307.2].flatMap(s => post(s, 4.8, 0.16, 1.9, '#e8dfc4')), ...rails(300, 301.8, 4.8, { post: '#e8dfc4', plinth: '#d8cda8', ph: 0.4, h: 1.7 }), ...rails(305.6, 307.2, 4.8, { post: '#e8dfc4', plinth: '#d8cda8', ph: 0.4, h: 1.7 }),
    // cream gate pillars with a slatted iron gate under a tiled roof (s 329-333), brick gate with rusty leaves and creeper (s 342-346)
    ...gate(329.4, 333, 5.2, { post: '#e4dcc4', h: 2.6, leaf: '#3a3836', lh: 2.2, open: false }), ...leaves(329.8, 332.6, 5.25, 2.1, '#55504c'), ...roof(329, 333.4, 5.2, 2.75, '#b8583f', 0.9),
    ...gate(342.7, 344.9, 5.2, { post: '#a5583f', h: 2.4, leaf: '#8a5a44', lh: 2.1, open: false }), ...leaves(343, 344.6, 5.25, 2, '#8a5a44'), [345.5, 5.2, 0.45, 0.13, 0, 2.3, '#a8a294', 1], ...creeper(342.4, 346, 5, { h: 2.4, col: '#a8d08a' }),
    // brown plate gate (370-373); building site behind a raised roller and red boards; brick bits
    ...leaves(370.2, 371.6, 5.3, 2.3, '#5a4238'), [372.1, 5.6, 0.4, 0.13, 0, 2.2, '#b8ccb0', 1], [370.9, 5.3, 0.8, 0.06, 2.4, 2.9, '#6a6a66', 0], ...board(395.8, 5.2, 0.35, 0.2, 2.6, RD), ...board(399.4, 5.2, 0.35, 0.2, 2.6, RD), [397.6, 5.2, 1.5, 0.12, 2.5, 2.9, '#d4c6a4', 0], [397.6, 7.4, 1.4, 0.6, 0, 0.45, '#a8988a', 2],
    ...post(391.2, 5.1, 0.18, 2.7, '#eceae4'),
    // gate of number 30, stained wall, pale iron gate, drive with an arched roof, low wall with rails and a banner
    ...gate(404.4, 406.4, 5, { post: '#d8d0c0', h: 2.6, leaf: '#6a4a38', lh: 2.2, open: false }), ...leaves(404.8, 406, 5.05, 2.1, '#6a4a38'), ...tintWall(406.6, 408.8, 5, { h: 1.9, col: '#a8907c' }), ...gate(409, 410.4, 5, { post: '#c8c0b0', h: 2.3, leaf: '#c4bcae', lh: 2, open: false }),
    ...gate(410.8, 414.6, 5, { post: '#b8b0a4', h: 2.3, leaf: '#a8988c', lh: 2, open: true }), [412.8, 8.4, 1.9, 3.4, 2.7, 2.78, '#4a4644', 0], [412.8, 8.4, 1.2, 3.4, 2.78, 3.05, '#4a4644', 0], ...rails(415, 420, 5, { post: '#a5583f', plinth: '#a8907c', ph: 0.85, h: 1.9, step: 5, bar: '#4a4844' }), [417.4, 4.9, 1.6, 0.03, 0.95, 1.6, RD, 0],
    ...creeper(419.6, 423.4, 4.9, { h: 2.6 }), ...post(423.3, 5.1, 0.14, 2.6, '#a89c8c'),
    // cream wall with dark bars and a mesh cage on it; ornate gate under a hipped tiled roof; garden with a hedge; white gate standing open
    ...rails(427.6, 430.4, 5, { post: '#e4dcc4', plinth: '#e4dcc4', bar: '#3a3836', ph: 1.1, h: 2.2, step: 1.4 }), [429, 5, 1.4, 0.05, 2.3, 2.36, '#6a6a66', 0], [429, 5, 1.4, 0.05, 3.7, 3.76, '#6a6a66', 0], ...[427.6, 428.3, 429, 429.7, 430.4].map(s => [s, 5, 0.025, 0.025, 2.3, 3.7, '#6a6a66', 0]),
    ...post(430.9, 5.2, 0.3, 2.8, '#8a6a54'), ...post(433.6, 5.2, 0.3, 2.8, '#8a6a54'), ...leaves(431.2, 433.3, 5.25, 2.4, '#4a3a34'), [432.25, 5.18, 0.8, 0.03, 0.5, 1.8, '#c4a868', 0], ...roof(430.2, 434.3, 5.2, 2.95, '#b04a34', 1.2),
    [437.4, 5, 2.7, 0.14, 0, 0.7, '#b8b0a0', 1], [437.4, 5, 2.7, 0.3, 0.7, 1.25, '#4f7a3f', 0], ...gate(440.3, 442.1, 5, { post: '#eceae4', h: 2.4, leaf: '#e4e4e0', lh: 2.1, open: true }), ...creeper(438.6, 441.8, 4.9, { h: 2.3 }), [452.2, 6.6, 3.8, 1.5, 5.5, 5.6, '#2f2e2e', 0],
    // red arch over the lane at s 457; long yellow wall with brick pillars and red coping
    ...[456.7, 459.1].map(s => [s, 5, 0.1, 0.1, 0, 3.3, RD, 1]), [457.9, 5, 1.3, 0.08, 3.1, 3.7, RD, 0],
    ...wall(459.7, 468.8, 5.2, 1.6, '#e8c878', RT), ...[459.7, 462.7, 465.7, 468.7].flatMap(s => post(s, 5.2, 0.24, 1.95, '#a5583f', '#8a4a3a')), ...[461.2, 464.2, 467.2].map(s => [s, 5.05, 0.4, 0.03, 0.55, 1.3, '#c8a050', 0]),
    // gate house in two storeys with curved red roofs: big brown door between two small ones, round windows above; no writing copied
    [473.5, 6.2, 4.3, 0.9, 0, 3.3, '#efe2b8', 1], ...door(473.5, 5.28, 2.9, 2.4), ...door(470.6, 5.28, 1, 2), ...door(476.6, 5.28, 1, 2), ...[471.6, 475.5].flatMap(s => board(s, 5.26, 0.18, 0.5, 2.5, RD)), [473.5, 5.26, 1.3, 0.04, 2.78, 3.12, '#8a2a20', 0], [473.5, 4.9, 4.4, 0.45, 0, 0.16, '#b8604a', 0], ...roof(468.8, 478.2, 6.2, 3.3, '#b8402f', 1.7),
    [473.5, 6.4, 3.3, 0.8, 3.5, 5, '#efe2b8', 0], [473.5, 5.58, 1.3, 0.04, 3.9, 4.8, '#4a2a1e', 0], ...[471.1, 475.9].map(s => [s, 5.58, 0.4, 0.04, 4, 4.75, '#6a5a48', 0]), ...roof(469.6, 477.4, 6.4, 5, '#b8402f', 1.5), ...[469.7, 477.3].map(s => [s, 6.4, 0.12, 0.4, 5.3, 5.75, '#6a5a50', 0]),
    ...wall(478.4, 484, 5.2, 1.75, '#e8c878', RT), ...[478.4, 482, 484].flatMap(s => post(s, 5.2, 0.24, 2, '#a5583f', '#8a4a3a')), [480.2, 5.05, 1.45, 0.03, 0.35, 1.5, '#8fb08a', 0], [483, 5.05, 0.75, 0.03, 0.35, 1.5, '#4f7a8a', 0], [484.8, 5.2, 0.5, 0.16, 0, 2.3, '#c8c8c0', 1],
    // open black and gold gate, porch columns and steps of the old house, lane number 10 with its brick wall and pole; walls of the last yards
    ...gate(499.9, 502.8, 5.2, { post: '#8f8f8a', h: 2.8, leaf: '#2c2a28', lh: 2.3, open: true, w: 0.25 }), ...[503.6, 504.7, 506.5, 508.2, 509.8].map(s => [s, 5.35, 0.13, 0.13, 0.3, 3.1, '#d8cba6', 1]), [507.2, 6.1, 2.8, 0.95, 0, 0.3, '#a8a294', 0], [503.5, 5.2, 0.6, 0.2, 0, 2.6, '#3a3a3c', 1],
    ...tintWall(513, 514.2, 5.2, { h: 1.7, col: '#8f6a58' }), [513, 8.7, 0.12, 3.4, 0, 1.9, '#76685a', 1], [518, 5.1, 0.25, 0.1, 0.3, 2.4, '#f0f0ec', 1], [522.2, 5.2, 0.7, 0.13, 0, 1.6, '#e0d6bc', 1], ...board(522.2, 5.05, 0.5, 0.8, 1.4, YL),
    [530.1, 5.2, 0.4, 0.13, 0, 1.6, '#a8a69e', 1], ...gate(530.7, 533.8, 5.2, { post: '#b0aca0', h: 2.4, leaf: '#c8ccc8', lh: 2, open: false }), [534.8, 5.2, 0.8, 0.13, 0, 1.9, '#a8a69e', 1],
    ...tintWall(542.2, 549, 5.1, { h: 1.35, col: '#9a7a62' }), ...[549.9, 552.4].map(s => [s, 5.2, 0.1, 0.1, 0, 3.3, RD, 1]), [551.1, 5.2, 1.3, 0.08, 3.1, 3.7, RD, 0], ...post(561, 5.3, 0.22, 2.4, '#c8c4b8'), [565, 5.32, 0.8, 0.04, 1, 2, '#7a8a98', 0],
    ...[577.5, 583.2, 589.1].map(s => [s, 6.2, 0.25, 0.15, 0, 3.2, RD, 0]), [583.2, 6.25, 5.9, 0.08, 3.1, 3.25, YL, 0], [583.2, 5, 5.6, 0.25, 0, 0.3, '#b8b4aa', 1],

    // ==== the village gate across the street: laterite body with grey piers, two square pillars with lantern tops on each face, tiled roof in two tiers over a row of grilles
    ...[[-3.75, 0.95, -3.2], [2.65, 0.85, 2.15]].flatMap(([e, w, m]) => [[571.6, e, 3.8, w, 0, 4, '#96604a', 1], [575.43, m, 0.04, 0.4, 1.4, 2.5, '#eceae4', 0], [567.77, m, 0.04, 0.4, 1.4, 2.5, '#eceae4', 0]]),
    ...[576.5, 566.7].flatMap(s => [-4.35, 3.05].flatMap(e => [[s, e, 0.36, 0.36, 0, 4.7, '#d4d2ca', 1], [s, e, 0.5, 0.5, 0, 0.6, '#c4c2ba', 1], [s, e, 0.48, 0.48, 4.7, 4.85, '#e0ded6', 0], [s, e, 0.3, 0.3, 4.85, 5.4, '#d4d2ca', 0], [s, e, 0.42, 0.42, 5.4, 5.5, '#e0ded6', 0], [s, e, 0.18, 0.18, 5.5, 5.95, '#c4c2ba', 0]])),
    [571.6, -0.5, 4, 2.4, 3.9, 4.1, '#6a4430', 0], [571.6, -0.6, 4.6, 4.4, 4.1, 4.25, '#a5583f', 0], [571.6, -0.6, 3.6, 4.3, 4.25, 4.5, '#a5583f', 0], [571.6, -0.6, 2.7, 4.1, 4.5, 4.75, '#a5583f', 0], [571.6, -0.6, 2.2, 3.5, 4.75, 5.25, '#7a5a46', 0], ...[573.82, 569.38].flatMap(s => [[s, -0.6, 0.04, 1.2, 4.8, 5.2, '#4a3a2c', 0], [s, -2.8, 0.04, 0.8, 4.82, 5.18, '#4a3a2c', 0], [s, 1.6, 0.04, 0.8, 4.82, 5.18, '#4a3a2c', 0]]),
    [571.6, -0.6, 3.3, 4, 5.25, 5.4, '#a5583f', 0], [571.6, -0.6, 2.4, 3.8, 5.4, 5.65, '#a5583f', 0], [571.6, -0.6, 1.3, 3.6, 5.65, 5.95, '#a5583f', 0], [571.6, -0.6, 0.2, 3.5, 5.95, 6.2, '#6a5a50', 0], ...[-2.85, 1.85].flatMap(e => [575.6, 567.6].map(s => [s, e, 0.16, 0.16, 0, 3.95, '#c8c2ac', 1])),

    // ==== RIGHT: green iron gate between grey pillars, planter wall of the light green house; brown wall under the trees; ticket kiosk; parasols
    ...gate(34.7, 36.9, -12, { post: '#a8a69e', h: 2.4, leaf: '#3f7a5a', lh: 2.1, open: false }), ...leaves(35.1, 36.5, -12.05, 2, '#3f7a5a'), [31, -11.8, 3.4, 0.16, 0, 0.6, '#c8d0c4', 1], [31, -11.8, 3.4, 0.35, 0.6, 1.1, '#4f7a3f', 0],
    [79.8, -14.4, 5.8, 0.13, 0, 1.9, '#7a5a4c', 1], [84, -9, 0.7, 0.7, 0, 2.2, RD, 1], [84, -9, 0.95, 0.95, 2.2, 2.4, '#8a1c1c', 0], ...parasol(88, -11.6, '#3f8a5a', null, 1.2), ...parasol(93, -11.4, '#3f8a5a', null, 1.2), ...parasol(97, -11.4, '#3f8a5a', null, 1.2), ...parasol(6.8, -5.6, '#a83030', '#2a2a2c'),
    // round planters: bàng tree, banyan
    ...[[95, -9.2, 1], [118.6, -4.9, 1.9]].flatMap(([s, e, r]) => [[s, e, r, r * 0.72, 0, 0.5, '#b8b0a0', 1], [s, e, r * 0.72, r, 0, 0.5, '#b8b0a0', 1]]), [106.3, -14.6, 3.4, 0.7, 0, 0.22, '#a8a294', 0], [106.3, -15, 3.4, 0.35, 0.22, 0.42, '#a8a294', 0], [106.3, -18.9, 4.2, 0.16, 5.3, 5.6, '#8a7a68', 0], ...[102, 110.6].map(s => [s, -18.9, 0.25, 0.2, 5.6, 6, '#5a6a6a', 0]), ...[114.1, 118].map(s => [s, -12.5, 0.2, 0.05, 0.3, 2.8, RD, 0]),
    // paved ground round the parking place, before the communal house and the market
    ...court(2, 14, -6.6, -4.5), ...court(12, 27, -9.4, -6), ...court(27, 36, -13.4, -8.6), ...court(36, 41, -12.4, -8.6), ...court(41, 49, -14.9, -8.6), ...court(49, 74, -16.5, -8.4), ...court(74, 86, -14.3, -6.4), ...court(85.8, 87.3, 5, 14), ...court(86, 98, -13.9, -5), ...court(98, 113.8, -15.3, -4.6), ...court(113.8, 122, -12.5, -4.6), ...court(122, 129, -11, -4.6), ...court(185.2, 188.4, -9, -4.4), ...court(194, 199.7, -13, -4.4), ...court(175.4, 206, 4.9, 6.1, '#a8a49a'), ...court(210.8, 237.4, 4.9, 11, '#98938a'),
    // cream wall of the communal house with pierced panels, its gate standing open under a red banner
    ...[[175.6, 187.5], [191, 205]].flatMap(([a, b]) => { const [m, l] = mid(a, b), n = Math.round((b - a) / 2.4); return [[m, 6.2, l, 0.12, 0, 1.2, '#dedaca', 1], [m, 6.2, l + 0.05, 0.2, 1.2, 1.32, '#e8e4d6', 0], ...Array.from({ length: n }, (_, i) => [+(a + (b - a) * (i + 0.5) / n).toFixed(2), 6.07, 0.72, 0.03, 0.36, 1.02, '#4a5a4a', 0]), ...Array.from({ length: Math.floor(n / 2) + 1 }, (_, i) => post(+(a + (b - a) * Math.min(1, 2 * i / n)).toFixed(2), 6.2, 0.2, 1.45, '#dedaca')).flat()]; }), ...post(187.6, 6.2, 0.24, 2.8, '#dedaca'), ...post(190.9, 6.2, 0.24, 2.8, '#dedaca'), [189.25, 6.2, 1.5, 0.04, 2.9, 3.5, RD, 0],
    // buckets and pots before the hardware shop; parasols of the vegetable stalls; tables with vegetables
    ...[146.4, 148, 149.6, 151.2, 153, 154.8].map((s, i) => [s, -2.5, 0.35, 0.22, 0, 0.45 + (i % 3) * 0.12, ['#3a72b8', '#c8282f', '#d8a83a'][i % 3], 0]), ...parasol(183.4, -4.1, '#3a72b8', '#c8c4d0', 1.1), ...[173.6, 175.6, 178.8, 181, 183.6].map((s, i) => [s, -4.2, 0.7, 0.35, 0.45, 0.6, ['#6f9a4a', '#c8703a', '#8fae5a'][i % 3], 0]),
    // side street number 30: old carved stone gate, dark passage
    [230.6, -5.3, 0.55, 0.13, 0, 2.3, '#a8a498', 1], ...post(231.5, -5.3, 0.22, 2.6, '#8f897a'), ...post(233.1, -5.3, 0.22, 2.6, '#8f897a'), ...leaves(231.7, 232.9, -5.35, 2.1, '#5a4434'), [232.3, -5.3, 1.05, 0.3, 2.6, 3, '#8f897a', 0], [232.3, -5.3, 0.6, 0.28, 3, 3.3, '#8f897a', 0], ...leaves(233.4, 234.7, -5.4, 2.4, '#3a3836'),
    // white pillars of the open passage
    ...post(271.1, -5.3, 0.14, 2.6, '#f0f0ec'), ...post(273, -5.3, 0.14, 2.6, '#f0f0ec'), [272, -5.3, 1, 0.14, 2.6, 2.75, '#f0f0ec', 0], ...tintWall(295, 296.4, -4.6, { h: 0.8 }), [294.47, -6.5, 0.05, 1.4, 0.1, 2.1, '#7a8086', 0],
    // maroon sheet shed in the garden, fence along the fields, benches of stone, information board
    [297.4, -10.5, 1.6, 2, 0, 2.6, '#7a2f30', 1], [297.4, -10.5, 1.8, 2.2, 2.6, 2.75, '#8f9498', 0], ...field(296.5, 411.5, -4.1), ...field(454.6, 552.6, -4.1),
    ...[349.6, 352.4, 355, 357.6, 484.4, 487.4, 496.1].flatMap(s => bench(s, -4.9)), ...[472.1, 476.1].flatMap(s => bench(s, -7.4)), [486, -6.4, 0.7, 0.7, 0.65, 0.75, '#a8a49a', 1], [486, -6.4, 0.2, 0.2, 0, 0.65, '#a8a49a', 0], ...parasol(456.8, -5, '#c8703a', '#eceae4', 1.1), ...[463.4, 465].map(s => [s, -4.8, 0.05, 0.05, 0, 2, '#8f9498', 0]), [464.2, -4.8, 0.95, 0.05, 0.9, 2, '#2a5fb0', 0],
    // yard entrance and stone table; old wall with a plank door; grey stone piers with a dark door
    [420.6, -6.4, 0.6, 0.6, 0.6, 0.72, '#b8b4aa', 1], [420.6, -6.4, 0.18, 0.18, 0, 0.6, '#a8a49a', 0], [432.5, -4.3, 0.95, 0.13, 0, 2.1, '#a8987c', 1], ...door(432.5, -4.13, 1.3, 1.85, '#5a4030', false), ...post(440.2, -4.4, 0.25, 2.7, '#8f8b84'), ...post(442.9, -4.4, 0.25, 2.7, '#8f8b84'), ...leaves(440.5, 442.6, -4.45, 2.4, '#4a342a'),
    // platform with benches round the big banyan at the end of the street
    [581.4, -8.4, 2.4, 2, 0, 0.35, '#b0aca2', 1], ...bench(580.6, -6),
  ],
  plants: [
    [50.4, 1.9, 'sau', 0.8], [58.6, 1.9, 'sau', 0.8], [62.8, 1.9, 'sau', 0.8], [40.4, 1.7, 'sau', 0.8], [29.6, -10.6, 'buihoa', 0.8], [32.4, -10.8, 'phuong', 0.7],
    [134.4, 5.9, 'sau', 0.85], [137, 5.6, 'sau', 0.85], [143.8, 5.6, 'phuong', 0.9], [153.2, 5.4, 'sau', 1.1],
    [210, 7, 'sau', 0.9], [217, 7, 'sau', 0.9], [231.8, 7, 'sau', 0.9], [234.2, 6.6, 'xacu', 1.1], [250.6, 4.5, 'nhan', 0.7], [252, 7.4, 'dudu', 0.9], [249, 8, 'xoai', 0.8], [179, 9.4, 'sau', 0.9], [184.4, 9.2, 'nhan', 0.9], [195, 9.4, 'sau', 0.9], [201, 9.2, 'nhan', 0.8],
    [283.6, 4.2, 'bang', 0.7], [287.8, 4.2, 'bang', 0.9], [315.7, 4.1, 'sau', 0.9], [329.2, 4.3, 'bui', 0.8], [407.3, 7, 'sau', 1.3], [421, 6.6, 'hoagiay', 0.8], [436.2, 7, 'mit', 0.9], [461, 9.5, 'xoai', 1], [465, 9, 'nhan', 0.9], [485.2, 4.1, 'sau', 0.7], [493.6, 4.1, 'sau', 1], [507.6, 4.2, 'xoai', 1.3], [544.5, 8, 'nhan', 1], [548, 8.5, 'mit', 0.9], [532, 9, 'xoai', 0.9], [590.4, 6, 'sau', 1],
    [474.8, 4.4, 'buihoa', 0.7],
    // right: round the parking place
    [2.6, -5.9, 'sau', 0.7], [18.2, -7.4, 'sau', 0.75], [48.8, -11.6, 'sau', 0.8], [55, -12.6, 'bang', 1.1], [61.6, -12.2, 'bang', 0.9], [66.6, -12.4, 'sau', 1], [76.5, -17.5, 'nhan', 1.1], [81, -17.8, 'xoai', 1.1], [84.6, -17.5, 'nhan', 1], [95, -9.2, 'bang', 1.3], [118.6, -4.9, 'da', 1],
    [195.4, -4.6, 'phuong', 0.8], [219.8, -3.6, 'sau', 0.8], [248.8, -3.6, 'phuong', 0.9], [283.6, -3.9, 'bang', 1.1],
    // right: the row between the street and the fields
    [297.4, -6, 'xoai', 0.9], [301.6, -5.6, 'phuong', 1.1], [306.4, -6, 'nhan', 1], [311.8, -5.6, 'sau', 1], [317.4, -5.8, 'xacu', 0.9], [321.4, -6.4, 'da', 0.8], [327, -5.8, 'sau', 1.1], [334.4, -5.6, 'xacu', 0.9], [340.4, -5.7, 'sau', 0.9], [346.4, -6, 'nhan', 0.9], [351.2, -6.4, 'da', 0.8], [354.8, -6.8, 'da', 1], [362, -5.8, 'sau', 0.9], [369, -5.8, 'nhan', 0.9], [377, -5.6, 'sau', 0.9], [384, -6, 'xoai', 0.9], [391, -5.6, 'phuong', 1],
    [397.8, -5.6, 'vai', 0.9], [402.6, -5.8, 'nhan', 0.9], [406, -6.6, 'tre', 0.9], [408.6, -6.8, 'tre', 0.9], [419.6, -5.8, 'phuong', 1.2], [415, -7.4, 'xoai', 0.9], [422, -9, 'nhan', 1], [429, -12.4, 'nhan', 1.1], [438, -12.6, 'xoai', 1.1],
    [453.9, -6, 'mit', 1], [459.8, -6.2, 'sau', 0.8], [461.8, -7, 'chuoi', 1], [464.4, -7, 'chuoi', 0.9], [470.2, -5.2, 'da', 1.1], [477.2, -4.6, 'nhan', 0.9], [484.7, -5.2, 'da', 1], [489, -7, 'chuoi', 1], [492.8, -5.7, 'sau', 0.9], [499.4, -5.8, 'nhan', 0.9], [505, -6.6, 'chuoi', 1], [511, -5.8, 'sau', 0.9], [517, -5.8, 'xacu', 0.9], [521.4, -6.8, 'chuoi', 1], [526, -5.8, 'phuong', 1], [534, -5.8, 'sau', 0.9], [541, -6.8, 'chuoi', 1], [548.7, -5.8, 'nhan', 0.9], [554, -5.8, 'sau', 0.9], [560.6, -8, 'chuoi', 1], [581.4, -8.4, 'da', 1.1], [588.4, -7, 'sau', 0.9],
    // hedge and plants in the fields behind the fence
    ...[304.6, 309, 313.8, 319.6, 330.6, 337.4, 349, 358.6, 373, 380.6, 394.4, 400.2, 457, 467.4, 474, 480.6, 496.6, 502.4, 508.2, 514, 523.6, 530, 537.6, 544.8].map((s, i) => [s, -7.6 - (i % 3) * 0.7, i % 2 ? 'bui' : 'buitron', 0.9]), [300, -9.4, 'bui', 1], [323.4, -9, 'buitron', 0.9], [343.6, -8.6, 'bui', 1], [365.6, -8.6, 'buitron', 0.9], [387.4, -8.8, 'bui', 1],
  ],
  poles: [
    [[[-1.5, 2.6], [14.5, 2.4], [34, 2.2], [71.2, 4.4], [118.9, 7], [152, 6], [176.4, 6], [204.2, 7], [237.6, 4.2], [248, 4.2], [299.4, 4.1], [325.4, 4.1], [352, 4.1], [386, 4], [421.4, 4], [434.4, 4], [460.9, 4.1], [484.4, 4.1], [513.9, 4.1], [547, 4.1], [568, 4.6]], { h: 8.6, k: 3 }],
    [[[69, 3.4], [121.6, -3.4], [151.8, -2.2], [184.7, -3], [206, -3], [246, -3], [280, -3.2], [320.9, -3.2], [362, -3.2], [409.2, -3.2], [455, -3.2], [503, -3.2], [549, -3.2], [590, -4.6]], { h: 7.6, k: 1, lamp: 1 }],
  ],
};
