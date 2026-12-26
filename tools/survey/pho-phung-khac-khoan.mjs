// Phố Phùng Khắc Khoan, metres 0 to 796 (from the corner of Phố Chùa Thông / Đường La Thành to Phố Phạm Ngũ Lão at the citadel), noted by eye in Street View (May 2026, both sides).
// Only what was seen is written down; no picture is copied. s = metres from the south-east end, e = metres to the side, + = left (south-west).
// line = the street as mapped (© OpenStreetMap contributors). Letters and signs: see tools/apply-survey.mjs.
// The real street lies about 3 m to the right (north-east) of the mapped line: fronts measured from two camera places each, left about e 2.4, right about e -9.8; `shift` moves the carriageway there.
// Positions are good to about 2 m, widths to about 0.7 m. A last 1 = not seen or hidden by trees, the look is a guess. The left row stops at s 251.5: from there Phố Hoàng Diệu (pho-hoang-dieu.mjs) goes on, with the little park.
import { wall, gate, cabinet, parasol, canopy } from '../survey-kit.mjs';
const W = '#ffffff', K = '#1c1c1e', RD = '#c8282f', YL = '#e8c23a', BL = ['s', '#3a5fae', 1.6], BG = ['s', '#5f7f9a', 1.6], GN = ['s', '#4f8a66', 1.6];
// shut gate of upright bars
const bars = (a, b, e, h, col, y0 = 0.12) => { const m = (a + b) / 2, l = (b - a) / 2, n = Math.max(2, Math.round((b - a) / 0.22)); return [[m, e, l, 0.03, y0, y0 + 0.12, col, 1], [m, e, l, 0.03, h - 0.12, h, col, 1], ...Array.from({ length: n + 1 }, (_, i) => [+(a + (b - a) * i / n).toFixed(2), e, 0.02, 0.02, y0, h, col, 0])]; };
const posts = (list, e, w, h, col, cap) => list.flatMap(s => [[s, e, w, w, 0, h, col, 1], ...(cap ? [[s, e, w + 0.08, w + 0.08, h, h + 0.14, cap, 0]] : [])]);
export default {
  name: 'Phố Phùng Khắc Khoan', len: 795.9, width: 7.8,
  line: [[21.1326284, 105.5110236], [21.1327042, 105.5109427], [21.1341431, 105.509417], [21.134271, 105.5092807], [21.1343689, 105.5091842], [21.1344783, 105.5090802], [21.1345501, 105.5090108], [21.1347095, 105.5088571], [21.1350296, 105.5085481], [21.1356455, 105.5082119], [21.1361031, 105.5079723], [21.1365533, 105.5077364], [21.1371608, 105.5074176], [21.1373313, 105.5073277], [21.1378602, 105.5070195], [21.1382492, 105.5064339]],
  shift: [[0, 0], [11, -3], [280, -3.2], [298, -2.4], [325, -1.8], [362, -1.8], [380, -3.2], [690, -3.2], [706, -2.4], [724, -1.5], [795, 0]],
  // lanes without a name that open a few metres beside their place on the map
  mouths: [[1, 11.9, 3.5, 16.8], [-1, 298.4, 3, 296.4], [-1, 549.1, 3, 550.2], [-1, 654.7, 6, 662]],
  drop: [[-15, 249.5, 4, 23], [350, 716, 4, 23], [-2, 716, -23, -4], [500, 530, -32, -22], [730, 755, -26, -12]],
  zone: [[-13, 251, 2, 22], [352, 716, 2, 22], [1, 720, -23, -8], [722, 757, -30, -7]],
  pave: [[-13, 14.4, 2.6, 7.2], [19, 36, 2.6, 7.7], [36, 46, 2.6, 4], [231.5, 238, 2.6, 5.4], [238, 251.5, 2.6, 8.6], [354, 384, 2.6, 5.2], [14, 40, -11.2, -9.6], [429, 443, -13.7, -9.6], [702, 717, 2, 9], [731.5, 751.2, -18.3, -5.8], [751.2, 757.4, -40, -5.8], [221.6, 228, -19, -10]],
  rows: [
    // LEFT ------------------------------------------------------------------------------------------------
    { e: 7.2, d: 12, list: [
      [-12.4, -8.8, 1, '#5f9a5a', 'm', 'g', 'n', ['BẢO HIỂM', 1, '#2f8a4a', '#ffe14a'], 0],
      [-8.6, 2.4, 2, '#4a4e54', 'f', 'g', 'p', [['XE ĐẠP ĐIỆN', 2.4, '#2a56a8', W, 3.4, 0, 0.3], ['XE ĐẠP ĐIỆN', 1.6, '#4a4e54', '#f0f0ee', 3.9, 0.34, 0.98]], 0],
      [2.6, 14.4, 2, '#eeeeec', 'f', 'g', 'w', ['XE MÁY', 1.2, '#f2f2f0', RD], 0],
    ] },
    { e: 7.7, d: 13, list: [[19, 36, 1, '#e8782c', 'f', ['g', '#e8782c'], 'n', [['ĐIỆN THOẠI · PHỤ KIỆN', 1.5, '#17181c', '#f2f2f0', 4.4], ['ĐIỆN THOẠI · PHỤ KIỆN', 3, '#17386e', W, 6.1, 0.06, 0.94]], 0, { h: [5.9, 3] }]] },
    { e: 4, d: 13, list: [
      [36.2, 39.3, 4, '#a9aaa8', 'f', ['u', '#8a8f92'], 'b', -1, 0],
      [39.5, 45.8, 2, '#e2dccb', 'f', 'g', 'b', ['THỜI TRANG', 0.9, '#e9e6de', K], ['p', '#8f9498', 1.6], { rail: ['posts', '#e6e0d0'], room: 'clothes' }],
    ] },
    { e: 3, d: 13, list: [
      [46.1, 49.8, 3, '#c9a97c', 'f', ['a', '#5a5652'], 'b', [['ĐIỆN NƯỚC DÂN DỤNG', 0.9, '#2a5fae', W, 3], ['ĐIỆN NƯỚC DÂN DỤNG', 0.9, YL, RD, 3.9]], 0],
      [50, 54.8, 1, '#d9cba8', ['a', '#7a4636'], ['w', '#6a4a36'], 'n', ['PHOTOCOPY · IN ẤN', 0.8, '#e9e6de', '#2a4f9a'], 0],
      [57.2, 59.7, 3, '#e6e2da', 'f', 'g', 'w', ['THẨM MỸ · SPA', 2.2, K, '#e8d9b0'], ['s', '#d8b84a', 1.2]],
      [59.9, 62.5, 3, '#a9b47a', 'f', ['a', '#5a5a52'], 'b', -1, BL, { rail: ['posts', '#e0cb84'], vine: 2, pots: 5 }],
      [62.7, 67.4, 3, '#eadfc2', ['g', '#d8c79c'], ['a', '#6a625a'], 'c', ['GAS · MÁY LỌC NƯỚC', 0.9, '#2f62b0', '#ffe14a'], 0],
      [67.6, 72.7, 1, '#3a3a3c', 'm', 'g', 'n', ['CẮT TÓC NAM NỮ', 1.7, '#1d1d20', W, 2.9], 0, { room: 'salon' }],
      [72.9, 78.5, 3, '#efeeea', 'f', ['x', '#a9adb0'], 'b', -1, 0, { rail: ['posts', '#f0efea'], bal: ['r', 1.1] }],
      // two storeys in yellow, neo-classical with a gable; the household shop with its round tower
      [97.3, 100.6, 2, '#e3bf62', 'f', ['a', '#6a5f4a'], 'c', -1, 0, { rail: ['posts', '#ecd58c'], gab: ['#e3bf62', 1] }],
      [100.9, 104.7, 4, '#efeeea', 'f', 'o', 'b', [['ĐỒ GIA DỤNG', 0.8, YL, RD, 2.8], ['ĐỒ GIA DỤNG', 1.1, RD, W, 3.7]], 0, { bal: ['r', 1.1], rail: ['posts', '#f0efea'], room: 'goods' }],
      [104.9, 107.9, 3, '#d8c6a0', 'f', ['a', '#5f5a52'], 'b', -1, BL], [108.1, 110.8, 3, '#eceae6', 'f', ['x', '#9a9ea2'], 'b', -1, 0],
      [113, 115.7, 4, '#c9ccce', 'f', 'd', 'w', -1, 0, { back: 3 }],
      // one house, two bays
      [115.9, 119, 3, '#ead9a0', 'f', ['a', '#6a625a'], 'b', ['ĐẠI LÝ TẠP HÓA', 0.7, YL, RD, 2.8], BL, { rail: ['posts', '#f0e6c4'] }], [119, 121.1, 3, '#ead9a0', 'f', ['a', '#eceae4'], 'b', -1, 0, { rail: ['posts', '#f0e6c4'] }],
      [121.3, 125.4, 2, '#ece6d4', ['r', '#8f9498'], 'o', 'b', ['QUÁN ĂN', 0.8, '#eeeae0', RD], BL, { rail: ['bars', '#e8e4d8'], room: 'eatery' }],
      [125.6, 130.2, 2, '#e8c55c', ['r', '#7a4a8a'], 'o', 'b', ['BÚN CHẢ · NEM RÁN', 1, RD, '#ffe14a'], BL, { rail: ['posts', '#f0dc94'], room: 'eatery' }],
      [130.4, 134.8, 1, '#4a4648', 'f', 'g', 'n', ['NAIL · MI', 1.1, '#26222a', '#f0d8e0'], 0, { room: 'salon' }],
      [135, 138, 3, '#efefee', ['r', '#8f9498'], ['a', '#8a8f92'], 'g', -1, 0],
      [139.4, 144.1, 3, '#ece2c4', 'f', ['x', '#9a9ea2'], 'b', [['THUỐC THÚ Y', 0.6, YL, '#1f7a3a', 2.7], ['THUỐC THÚ Y', 1, '#f0cf3a', RD, 3.4]], BL, { rail: ['posts', '#f2ead2'] }],
      [144.3, 149.4, 3, '#e6dabc', 'f', 'g', 'b', ['ĐIỆN NƯỚC DÂN DỤNG', 1.3, '#e8762c', K], 0, { rail: ['posts', '#f2ead2'], room: 'goods' }],
    ] },
    { e: 2.5, d: 13, list: [
      [149.6, 154.5, 3, '#efece2', 'f', ['a', '#6a6a68'], 'c', ['NHÀ THUỐC TÂM AN', 1.1, '#f2f2f0', '#2a56a8'], 0],
      [154.7, 159.5, 1, '#d8d6d2', 'f', 'g', 'n', [['TRANG ĐIỂM CÔ DÂU', 1, '#f0f0ee', '#8a6a4a', 2.9], ['TRANG ĐIỂM CÔ DÂU', 2.4, '#b9bcc0', '#f0f0ee', 4]], 0, { room: 'clothes' }],
      [161, 164.9, 1, '#a9a296', 'm', 'o', 'n', ['RÈM CỬA', 1.1, '#e6e8ea', '#2a4f9a'], ['s', '#2f5fae', 1.8]],
      [165.1, 170.3, 1, '#d8d6d0', 'm', ['a', '#6a6a68'], 'n', ['CÔNG TY', 2, '#f2f2f0', RD, 2.9], 0],
      [170.5, 177.8, 4, '#eeeeea', 'f', 'o', 'b', [['TRANH · KHUNG ẢNH', 0.5, RD, W, 2.7], ['TRANH · KHUNG ẢNH', 1.2, '#4a2f22', '#ffd94a', 3.3]], 0, { rail: ['bars', '#c9ccce'], pots: 8, room: 'goods', low: '#d8a838' }],
      [178, 184.7, 1, '#c9b08a', 'f', 'o', 'n', ['GỐM SỨ PHONG THỦY', 2.2, '#7a2a30', '#ffe9a8'], ['s', '#3a5fae', 2], { room: 'goods' }],
      [184.9, 190.1, 1, '#a9aeb0', 'm', 'g', 'n', -1, '#8f9498'],
      [190.3, 196.3, 3, '#9fb0bf', 'f', 'o', 'b', ['ĐIỆN MÁY', 1.2, RD, W], 0, { room: 'goods', rail: ['bars', '#d8dcde'] }],
      [196.5, 201.2, 4, '#8a6248', 'f', ['x', '#d8cdb0'], ['w', '#3f6fae'], -1, 0],
      [201.4, 206.3, 4, '#a9cbe0', 'f', 'g', 'b', [['HOA TƯƠI', 0.7, '#7a1f2a', '#ffd94a', 2.8], ['GỐM SỨ PHONG THỦY', 1.1, '#c9a43a', '#7a1f2a', 3.6]], 0, { bal: ['r', 1.2], rail: ['posts', '#d8e8f0'], room: 'flowers' }],
      [207, 212.3, 3, '#eadfc4', ['g', '#c9a07a'], 'e', 'b', -1, 0, { rail: ['posts', '#f0e8d4'] }],
      [212.5, 215.2, 4, '#e6e4de', 'f', ['x', '#d0d2d2'], ['x', '#eeeeea'], ['TRANG ĐIỂM CÔ DÂU', 1.1, '#f2f0f0', '#b0406a'], 0],
      [215.4, 220.5, 3, '#d9d2bc', 'f', ['a', '#5a5a58'], 'w', [['LỐP XE · ẮC QUY', 0.9, '#f0f0ee', RD, 2.9], ['LỐP XE · ẮC QUY', 2.3, '#1f56a8', W, 3.9]], BL],
      [220.8, 226.2, 3, '#a9503f', ['g', '#e8dcc0'], ['x', '#a9adb0'], 'b', [['CÔNG TY', 0.9, '#2f8f8a', W, 2.9, 0, 0.5], ['CÔNG TY', 0.9, '#6f8aa4', W, 2.9, 0.5, 1]], BL, { rail: ['posts', '#ece0c4'] }],
    ] },
    { e: 3.2, d: 12, list: [
      [226.4, 229, 2, '#d8d2c4', 'f', ['a', '#6a6660'], 'w', ['VẢI · MAY ĐO', 1.1, '#c9a43a', '#5a2a1c'], 0], [229.2, 231.3, 2, '#cfcabc', 'f', ['x', '#9a9ea2'], 'b', -1, 0, { pots: 5 }],
    ] },
    { e: 5.4, d: 11, list: [[231.6, 234.7, 2, '#d8d6d2', 'f', ['a', '#4a4a4c'], 'n', ['RÈM CỬA', 2, '#2a5fb0', W, 3], 0], [234.8, 237.9, 2, '#d8d6d2', 'f', ['a', '#4a4a4c'], 'n', ['CÔNG TY', 2, '#eef0f0', RD, 3], 0]] },
    { e: 7.6, d: 9, list: [[238.2, 244.5, 4, '#a9c98a', 'f', 'g', 'b', [['XE ĐẠP THỂ THAO', 0.6, YL, RD, 2.8], ['XE ĐẠP THỂ THAO', 1.3, '#2f8a4a', W, 3.5]], 0, { rail: ['bars', '#e6ead8'] }]] },
    { e: 8.3, d: 6, list: [[244.7, 248.5, 3, '#d8cfb8', 'f', 'g', 'b', ['HOA TƯƠI', 1.2, '#2f8a4a', W], 0, { room: 'flowers', pots: 6 }], [248.7, 251.5, 3, '#eeecea', 'f', 'g', 'w', ['THỜI TRANG', 1.2, '#f4f2f2', '#d8508a'], 0, { room: 'clothes' }]] },
    // behind the park
    { e: 5.1, d: 10, list: [
      [354.2, 360, 1, '#e6e4dc', 'm', ['a', '#eceae4'], 'n', ['ĐIỆN THOẠI · PHỤ KIỆN', 1.9, K, W, 2.8], 0], [360.2, 361.8, 1, '#d8c9a4', 'm', 'n', 'n', -1, 0],
      [362, 365.4, 2, '#a9a29a', 'f', 'o', 'b', ['GAS · MÁY LỌC NƯỚC', 0.9, '#2f62b0', W], BL, { room: 'goods' }],
      [365.6, 369.3, 3, '#cfccc4', 'f', 'g', 'b', ['ĐỒ GIA DỤNG', 1.3, '#f2f0ec', RD], BL, { room: 'goods' }],
      [369.5, 372.6, 3, '#efeeea', 'f', 'o', 'x', [['HÀNG TIÊU DÙNG', 0.7, YL, '#1f7a3a', 2.8], ['HÀNG TIÊU DÙNG', 0.9, '#2f8a4a', YL, 3.5]], 0, { vine: 3, room: 'goods' }],
      [372.8, 375.6, 5, '#d3d5d6', 'f', 'o', 'b', ['XE ĐẠP THỂ THAO', 1.3, YL, RD], 0, { room: 'goods' }],
    ] },
    { e: 3.4, d: 12, list: [
      [375.8, 380.3, 3, '#cfcac0', 'f', 'g', 'b', [['CẮT TÓC NAM NỮ', 1, K, W, 2.9], ['CẮT TÓC NAM NỮ', 1, K, '#e8c86a', 4]], 0, { room: 'salon' }],
      [380.5, 383.5, 1, '#a9583f', 'f', ['w', '#5a3a2a'], 'n', ['TÚI · VÍ · THẮT LƯNG', 0.9, YL, '#2a4f9a'], 0, { top: ['wall', '#a9583f'] }],
    ] },
    { e: 2.4, d: 12, list: [
      [383.7, 387.2, 2, '#e6c464', ['c', '#a8483a'], ['a', '#5f5a52'], 'w', -1, BL],
      [387.4, 392, 3, '#e8dcc0', 'f', ['a', '#6a625a'], 'b', -1, ['s', '#2f5fae', 2], { rail: ['posts', '#f0e6d0'] }],
      // old house of two storeys: three framed windows with arches, orange balusters, a garden on the roof
      [392.2, 398.1, 2, '#8a9aa4', 'f', ['a', '#5a5a58'], 'q', ['ĐỒ GỖ · NỘI THẤT', 0.9, '#eadfc4', RD], 0, { top: ['posts', '#d0803f'], pots: 8, low: '#8f8f8a' }],
      [398.3, 406.3, 1, '#cbb890', ['a', '#7a4636'], 'g', 'n', ['HÀNG TIÊU DÙNG', 1, K, '#e8c86a', 2.8], BL, { room: 'goods' }],
      [406.5, 411.3, 4, '#eadfb8', 'f', ['a', '#6a625a'], 'b', -1, BL, { rail: ['posts', '#f2e8c8'] }],
      // white, one long balcony over three shops
      [411.5, 414, 2, '#efeeea', 'f', ['x', '#d8b84a'], 'b', ['CÔNG TY', 0.9, '#f0f0ee', RD], 0, { rail: ['bars', '#c9ccce'] }], [414, 416.5, 2, '#efeeea', 'f', ['a', '#5a5a58'], 'b', -1, '#6a4a3a', { rail: ['bars', '#c9ccce'] }], [416.5, 418.9, 2, '#efeeea', 'f', 'g', 'b', -1, '#6a4a3a', { rail: ['bars', '#c9ccce'] }],
      [419.1, 425.1, 3, '#eeeeea', 'f', 'o', 'b', ['QUÀ TẶNG', 1.1, '#f4f2f0', RD], 0, { vine: 2, pots: 6, rail: ['posts', '#f0f0ec'], room: 'goods' }],
      [425.3, 429.6, 3, '#8f9fae', 'f', 'o', 'f', ['ĐỒ GIA DỤNG', 1, '#eef0f0', '#2a4f9a'], '#2f5fae', { low: '#b5643f', room: 'goods' }],
      [429.8, 437, 3, '#e8dcbc', 'f', 'o', 'b', -1, ['p', '#a8483a', 1.6], { room: 'market', rail: ['posts', '#f0e6cc'] }],
      [437.2, 440, 1, '#dcd6c6', ['r', '#8f9498'], ['a', '#6a6a68'], 'n', ['ĐIỆN MÁY', 1, '#f0f2f4', '#2a5fb0'], 0, { top: ['bars', '#d8d4c8'] }],
      [440.2, 445.3, 2, '#e6ded0', 'f', ['a', '#6a625a'], ['w', '#8f9498'], ['ĐIỆN MÁY', 1.9, '#f4f2f0', RD], 0, { top: ['bars', '#5a5f66'], low: RD }],
      [445.6, 452.6, 3, '#eeddaa', 'f', 'g', 'b', [['NHA KHOA', 0.9, '#3a2450', W, 2.9], ['NHA KHOA', 0.9, '#3a2450', '#f0d8f0', 6.1]], 0, { rail: ['bars', '#f0f0ec'], room: 'clinic' }],
      [452.8, 456, 2, '#ece4c4', 'f', 'g', 'b', ['ĐỒ GỖ · NỘI THẤT', 1.1, RD, '#ffe14a'], 0, { rail: ['posts', '#e8c86a'] }],
      [456.2, 461.2, 3, '#e8dcbc', ['g', '#7a5236'], ['x', '#8f9498'], 'b', ['HÀNG TIÊU DÙNG', 1.1, '#d8452a', W], 0, { rail: ['bars', '#8a6a4a'], gab: ['#8a5f3c', 1] }],
      [461.4, 466.2, 2, '#a9a596', 'f', 'o', 'q', ['ĐIỆN LẠNH · MÁY GIẶT', 0.9, YL, RD], BL, { room: 'garage' }],
      [466.4, 471.2, 2, '#d3a89c', ['r', '#8f9498'], ['a', '#5a5652'], 'b', -1, 0, { rail: ['posts', '#e4c8be'] }],
      [471.4, 475.7, 4, '#f0efea', 'f', 'g', 'c', ['VÀNG BẠC', 1.2, '#c9a43a', '#7a1f26'], 0, { rail: ['art', '#23221f'], low: '#8a7a68' }],
      [475.9, 479.2, 2, '#c9c4b4', 'f', 'o', 'q', ['ĐIỆN NƯỚC DÂN DỤNG', 1.3, '#2a5fb0', W], '#8f9498', { room: 'goods' }],
      [479.4, 482.7, 2, '#dddfde', 'f', ['a', '#eceae6'], 'b', -1, 0, { rail: ['bars', '#a9adb0'] }],
      [482.9, 485.8, 2, '#8fa88a', 'f', ['a', '#5f5a52'], 'w', -1, 0, { top: ['wall', '#7a5a44'] }],
    ] },
    { e: 2.7, d: 12, list: [
      [486.6, 490.2, 3, '#ece2c8', 'f', ['a', '#6a625a'], 'b', -1, '#2f5fae', { rail: ['posts', '#f2ead6'] }],
      [490.4, 494, 2, '#eeeeec', 'f', 'g', 'w', ['VÀNG BẠC', 1.2, '#f2f0e6', '#c9921f'], 0], [494.2, 497.4, 2, '#e8dcbc', 'f', ['a', '#6a625a'], 'b', -1, 0, { rail: ['posts', '#f0e6cc'], top: ['posts', '#f0e6cc'] }],
      [497.6, 501, 3, '#e3c26a', ['g', '#8f9498'], 'g', 'b', ['CHĂN GA GỐI ĐỆM', 1.4, '#2a6fa8', '#d8f04a'], 0, { rail: ['bars', '#ecd89a'] }],
      [501.2, 504.8, 3, '#e4e6e8', 'f', 'g', ['l', '#2f62b0'], ['ĐỒ GỖ · NỘI THẤT', 1.1, '#e8762c', W], 0],
      [505, 508.4, 2, '#b9b09c', ['c', '#7a5a4a'], 'o', 'w', ['QUÁN ĂN', 0.6, '#6a3a8a', W, 2.8], BL, { room: 'eatery' }],
      [508.6, 512, 3, '#f2f2f0', 'f', 'g', 'g', ['VÀNG BẠC', 1.3, RD, '#ffe14a'], 0],
      [512.2, 515.8, 3, '#e6e2da', ['r', '#8f9498'], 'g', 'w', ['THỰC PHẨM SẠCH', 1.2, '#6a2a7a', W], 0, { room: 'market' }],
      // culture house of the quarter
      [516.2, 519.4, 1, '#e6c25a', ['a', '#8a4a38'], ['c', '#5a5a58'], 'n', -1, 0],
      [519.6, 524.5, 3, '#f0f0ee', 'f', ['x', '#e2d8bc'], 'b', -1, 0, { rail: ['bars', '#23221f'], low: '#6a4634' }],
      // old dark house smothered in creepers, then a white ruin with two iron doors
      [524.7, 528.9, 2, '#5f6452', 'f', ['a', '#5a3f30'], 'q', -1, 0, { vine: 2, pots: 10 }],
      [529.2, 537, 1, '#d9d8d0', 'f', ['a', '#7a7a76'], 'n', -1, 0, { vine: 1, top: ['bars', '#8f9498'], pots: 10 }],
      [537.2, 544.6, 1, '#a9c4a0', ['c', '#4f8a66'], ['a', '#6a6a68'], 'n', ['BÚN · PHỞ · CHÁO', 0.7, YL, RD, 2.7, 0.35, 0.7], ['s', '#6a4a38', 1.5]],
      [544.8, 547.9, 2, '#cfc6b4', ['r', '#5a7f8a'], 'g', 'x', ['KHÓA CỬA ĐIỆN TỬ', 2.3, '#c8702c', '#e8d84a'], 0, { low: '#c8282f' }],
    ] },
    { e: 2, d: 12, list: [
      [548.1, 551.8, 3, '#d8bf98', 'f', 'g', 'wb', ['VÀNG BẠC', 0.9, '#c9a878', '#8a5a1f'], 0, { rail: ['art', '#2a2826'], gab: ['#d8bf98', 1] }],
      [552, 555.9, 2, '#b9cdda', ['r', '#6a7076'], ['a', '#eceae6'], ['b', '#c9a050'], -1, 0, { rail: ['bars', '#f0f0ec'], top: ['posts', '#e0d4b0'] }],
      [556.2, 560, 1, '#e8e0d2', ['g', '#b9ad9a'], 'o', 'n', -1, 0, { gab: ['#e8e0d2', 1], room: 'eatery' }],
      [560.2, 566.7, 5, '#9a9da0', 'f', ['x', '#d8cdb0'], 'g', ['CÔNG TY', 1.2, '#2a5fb0', W], 0, { pots: 8, top: ['bars', '#8f9498'] }],
      [566.9, 569.8, 3, '#d8d0c0', 'f', 'g', 'w', [['ÁO DÀI', 0.9, '#d8508a', W, 2.9], ['VẢI · MAY ĐO', 0.9, YL, RD, 3.9]], 0, { room: 'clothes' }],
      [570, 572.9, 5, '#e8e4dc', 'f', 'g', 'b', ['THỜI TRANG', 1.2, '#f2f2f0', RD], 0, { bal: ['r', 1.1], rail: ['bars', '#5a5a5a'], room: 'clothes' }],
      [575.6, 577.9, 3, '#f0f0ee', 'f', ['x', '#e2d8bc'], 'b', -1, 0],
      [578.1, 581.9, 3, '#b9bcbe', 'f', 'g', 'b', ['QUẦN ÁO TRẺ EM', 1.2, '#f4f2f4', '#d8508a'], 0, { room: 'clothes', vine: 2 }],
    ] },
    { e: 2.6, d: 13, list: [
      [582.1, 587.1, 4, '#f2f2f0', 'f', ['g', '#5a3a2a'], 'G', ['VÀNG BẠC', 1.2, '#5a3a2a', W], 0, { low: '#5a3a2a' }],
      // big fashion store: orange front with a gable, picture board, blue band
      [587.4, 599.9, 3, '#e8762c', ['g', '#e8762c'], 'g', ['m', '#e8762c'], [['THỜI TRANG', 1.1, '#2a5fb0', W, 3], ['THỜI TRANG', 2.6, '#a9cbe0', '#2a4f9a', 4.6, 0.12, 0.55]], 0, { room: 'clothes', gab: ['#e8762c', 1] }],
      [600.1, 605.9, 5, '#e3c4b4', 'f', 'g', 'w', [['ĐIỆN MÁY', 0.9, K, W, 2.9], ['ĐIỆN MÁY', 1.2, '#2a5fb0', W, 3.9]], 0],
      [606.1, 610.8, 1, '#cfc8b8', 'f', 'o', 'n', ['CƠ KHÍ · HÀN XÌ', 1, '#eadfc4', RD], 0, { top: ['bars', '#8f9498'], pots: 9, room: 'goods' }],
      [611, 615.8, 3, '#dcc282', 'f', 'o', 'b', ['PHỤ TÙNG MÁY', 0.8, RD, '#ffe14a'], BL, { rail: ['posts', '#ecdcae'], room: 'garage' }],
      [616, 623.2, 2, '#d8cdb0', ['r', '#4a4c4e'], ['a', '#6a625a'], 'b', ['GỐM SỨ PHONG THỦY', 0.6, YL, RD, 2.8], BL, { rail: ['posts', '#eeeae0'] }],
      [623.4, 629.4, 2, '#e3d6b0', 'f', ['a', '#6a625a'], ['s', '#4f7a5a'], -1, 0, { rail: ['wall', '#9a4638'], top: ['wall', '#9a4638'], pots: 10, low: '#9a5a48' }],
      [629.6, 635.2, 2, '#e3d3a0', ['c', '#8f9498'], ['x', '#b9b8ae'], ['s', '#6a4a38'], ['HOA TƯƠI', 0.6, YL, RD, 2.8], BL, { rail: ['bars', '#8f9498'], pots: 6 }],
      [635.4, 641.2, 3, '#eeeeec', 'f', 'o', 'g', -1, BL, { room: 'garage' }],
      [643.6, 645.6, 5, '#2f5f62', 'f', ['a', '#5a5a58'], 'g', ['CÔNG TY', 0.8, '#eef0f0', '#2a4f9a'], 0],
      [645.8, 649.5, 3, '#eeeeec', 'f', 'g', 'b', [['VĂN PHÒNG PHẨM', 0.7, '#5a2a7a', W, 2.8], ['VĂN PHÒNG PHẨM', 1.1, '#2a5fb0', W, 3.6]], BL],
      [649.7, 654, 3, '#eeeeea', 'f', 'g', 'b', [['VĂN PHÒNG PHẨM', 0.5, YL, RD, 2.7], ['VĂN PHÒNG PHẨM', 1.5, '#e8762c', W, 3.3]], 0, { low: '#3f8a56' }],
      [654.2, 661.5, 2, '#8a3f34', 'f', 'o', ['g', '#3f6fae'], [['TRANH · KHUNG ẢNH', 0.8, '#3f8a56', '#ffe14a', 2.8]], 0, { top: ['posts', '#a9a8a0'], room: 'goods' }],
      [661.8, 667, 3, '#bcd4ae', 'f', 'o', ['b', '#6a4a38'], ['TÚI · VÍ · THẮT LƯNG', 0.7, YL, RD, 2.8], 0, { rail: ['posts', '#d8e4cc'], room: 'goods' }],
      [667.2, 670.1, 3, '#c4d8b8', ['g', '#8f9498'], 'g', ['g', '#8a8f92'], ['GIÀY THỂ THAO', 0.7, YL, RD, 2.8], 0],
      [670.3, 676.2, 4, '#eceae4', 'f', 'g', ['l', '#7a5236'], ['ĐỒ GỖ · NỘI THẤT', 1, '#f4f2f0', RD, 3.3], ['s', '#2f8f8a', 1.6]],
      [676.4, 681.2, 2, '#e3d6b4', 'f', ['a', '#6a625a'], 'q', -1, 0, { top: ['bars', '#b9b4a4'], pots: 6 }],
      [681.4, 686.4, 3, '#b9d3e4', 'f', ['a', '#6a6a68'], 'g', -1, BL],
      [686.7, 692.7, 2, '#dfe0dc', ['r', '#8f9498'], 'g', ['g', '#3f8a5a'], ['XE ĐẠP THỂ THAO', 1.4, '#e8762c', W], 0],
      [692.9, 697.3, 3, '#f0f0ee', 'f', ['f', '#7a5236'], ['b', '#6a4630'], -1, ['s', '#e0bc3a', 1.6], { rail: ['bars', '#6a4630'], pots: 7 }],
      [697.5, 701.2, 2, '#dcdcd8', 'f', 'g', 'w', [['ĐIỆN THOẠI · PHỤ KIỆN', 0.5, YL, RD, 2.7], ['ĐIỆN THOẠI · PHỤ KIỆN', 1, '#5a2a8a', W, 3.3], ['ĐIỆN THOẠI · PHỤ KIỆN', 1.6, '#2a5fc0', W, 5.4]], 0, { flank: ['p', '#2a5fc0'] }],
    ] },
    // RIGHT -----------------------------------------------------------------------------------------------
    { e: -11.2, d: 8, list: [
      [14.4, 22.7, 2, '#e2e2de', ['r', '#7a4a3a'], 'g', 'w', ['MẮT KÍNH', 1.5, '#f4f4f2', K], 0, { flank: ['w', '#e2e2de'], ad: [[0.3, 2.5, RD, 0, 0.1], [0.3, 2.5, RD, 0.46, 0.55], [0.3, 2.5, RD, 0.88, 1]] }],
      [22.9, 26.5, 3, '#c4d8e4', 'f', ['c', '#8f8470'], 'b', -1, '#3f8a5a', { rail: ['bars', '#f0f0ee'] }],
      [26.8, 31, 4, '#5a5f66', 'f', 'g', 'g', ['ÁO DÀI', 1.3, '#c4c8cc', '#4a3a5a'], 0, { room: 'clothes' }],
      [31.3, 36.7, 4, '#d8dad8', 'f', ['u', '#8f9498'], 'b', [['ĐIỆN NƯỚC DÂN DỤNG', 0.6, YL, RD, 2.8], ['ĐIỆN NƯỚC DÂN DỤNG', 1.3, '#2a5fb0', W, 3.5]], 0],
    ] },
    { e: -10.2, d: 11, list: [[36.9, 39.8, 2, '#c4d8e4', ['g', '#7a4636'], ['a', '#5f5a52'], 'b', -1, 0, { pots: 6, rail: ['bars', '#eeeeea'] }]] },
    { e: -14.5, d: 9, list: [[40.6, 48, 4, '#f0efea', 'f', 'd', 'c', -1, 0]] },
    { e: -9.6, d: 11, list: [
      [48.6, 55.1, 2, '#e6dab8', 'f', ['x', '#6a4636'], ['s', '#7a4a38'], -1, 0, { rail: ['posts', '#f0e6cc'] }],
      [55.4, 60.7, 2, '#c9a97c', 'f', 'g', 'b', -1, '#2f5fae', { rail: ['bars', '#eae4d2'] }],
      [60.9, 63.1, 3, '#e8dcbc', 'f', ['a', '#4f8a66'], 'g', -1, 0],
      [63.3, 65.9, 3, '#e6dcc8', ['g', '#c8282f'], 'g', 'b', ['TRÀ SỮA', 1.4, '#d3202a', W], '#d3202a', { room: 'cafe' }],
      [66.1, 68.2, 4, '#f0f0ee', 'f', ['x', '#e2d8bc'], 'b', -1, 0, { rail: ['bars', '#c9ccce'] }],
      [68.4, 72.6, 3, '#cfc8b4', 'f', 'o', 'b', ['TRÁI CÂY TƯƠI', 1.1, '#2a2c30', '#8fe04a'], BL, { room: 'market' }],
      [72.8, 77.1, 3, '#e8dcbc', 'f', ['a', '#6a625a'], 'b', -1, BL, { rail: ['posts', '#f0e6cc'] }],
      [77.3, 80.9, 3, '#b5423a', 'f', ['x', '#6a4a38'], ['x', '#d8d4cc'], -1, BL, { vine: 2 }],
      [81.1, 84, 3, '#d3cbb4', 'f', ['a', '#5f5a52'], 'b', ['CẮT TÓC NAM NỮ', 1, '#eef2f0', '#1f8a8a'], 0, { bal: ['r', 1.1], rail: ['posts', '#e0d8c4'] }],
      [84.2, 88.5, 2, '#9a968c', 'f', 'o', 'q', -1, '#7f8488', { room: 'garage' }],
      [88.7, 93.1, 4, '#f0f0ee', 'f', 'g', 'w', ['LỚP HỌC THÊM', 1.5, '#e8762c', W], 0],
      [93.3, 96.9, 1, '#b9b09c', 'm', ['a', '#5f5a52'], 'n', -1, '#8f9498'],
      [97.1, 101.2, 3, '#e3dccb', 'f', ['a', '#5f5a52'], 'b', [['TÚI · VÍ · THẮT LƯNG', 0.9, '#7a1f2a', '#ffe9a8', 2.9], ['TÚI · VÍ · THẮT LƯNG', 2, '#f2f2f0', '#7a1f2a', 3.9]], 0],
      [101.5, 106.4, 2, '#e6d6b0', ['r', '#8a8292'], ['a', '#5f5a52'], 'b', -1, BL, { rail: ['posts', '#cfc2a0'], top: ['posts', '#cfc2a0'] }],
      [106.6, 109.7, 2, '#d8d4c8', 'f', 'g', 'n', ['THỜI TRANG', 2.2, '#2a5fb0', W], BL, { room: 'clothes' }],
      [109.9, 113.3, 4, '#d3d0c4', 'f', ['a', '#5f5a52'], 'b', -1, BL, { rail: ['bars', '#eeeeea'] }],
      [113.5, 116.4, 5, '#b9d3e4', 'f', 'g', 'b', ['BÁNH SINH NHẬT', 1.2, '#f4f2ec', '#e0a52a'], YL, { rail: ['posts', '#eee6cc'], room: 'bakery' }],
      [116.7, 120.7, 3, '#e8dcbc', 'f', ['a', '#5f5a52'], 'b', -1, 0, { rail: ['posts', '#f0e6cc'] }],
    ] },
    { e: -9.9, d: 11, list: [
      [121, 124.7, 4, '#8fb4d3', 'f', 'g', 'b', ['CHĂN GA GỐI ĐỆM', 1, YL, RD], GN, { rail: ['posts', '#d8e4ec'] }],
      [124.9, 127.9, 1, '#d8d4c8', 'f', ['a', '#5f5a52'], 'n', ['THẨM MỸ · SPA', 1.2, '#f4f2f2', '#b0406a'], 0],
      [128.2, 132.6, 4, '#7a4a36', 'f', ['a', '#5f5a52'], 'G', -1, 0, { low: '#b5683a' }],
      [134, 137.4, 2, '#e3bf62', ['r', '#8f9498'], ['a', '#5f5a52'], 'b', -1, 0, { low: '#9aa0a2', bal: ['r', 1.1], rail: ['posts', '#f0dc9c'] }],
      [143.8, 148.3, 2, '#e3c26a', ['g', '#8a8f92'], ['a', '#5f5a52'], 'b', -1, 0, { rail: ['posts', '#f0dc9c'] }],
      [148.6, 152, 3, '#e6d9b8', 'f', ['a', '#5f5a52'], 'b', -1, 0, { bal: ['r', 1.1], rail: ['posts', '#7a4a36'] }],
      [152.2, 155, 3, '#2f8f8a', 'f', ['a', '#5f5a52'], ['l', '#e6e8e4'], ['HÀNG TIÊU DÙNG', 1, '#f4f2f0', RD], 0],
      [155.2, 158.9, 3, '#c4d8b8', 'f', 'g', 'b', ['TRANG ĐIỂM CÔ DÂU', 1.5, K, '#e8d9b0'], 0, { room: 'clothes', low: K }],
      [159.4, 162.5, 3, '#bcd8b4', 'f', 'g', 'b', -1, 0, { low: '#b08a5c', rail: ['bars', '#5f9a6a'] }],
      [162.7, 166, 2, '#b9ae94', 'f', 'g', 'q', -1, '#3f8a5a', { room: 'clothes' }],
      [166.2, 173.4, 1, '#dcb95a', ['a', '#7a4636'], 'o', 'n', -1, BL, { room: 'garage' }],
      [175.8, 179.9, 5, '#d8b4a0', 'f', 'o', 'b', ['ĐIỆN MÁY', 1.2, '#2a5fb0', W], '#2f5fae', { rail: ['posts', '#7a4a36'], room: 'goods' }],
      [180.2, 183.6, 3, '#cfcabc', 'f', 'o', 'x', ['ĐIỆN NƯỚC DÂN DỤNG', 1.2, '#d3202a', W], '#2f5fae', { room: 'goods' }],
      [184, 188.8, 1, '#d8d6d0', 'f', 'o', 'n', ['LOA · ÂM THANH', 1.2, '#f4f2f0', RD], '#8f9498', { room: 'gadgets' }],
      [189.2, 192.7, 3, '#f0f0ee', 'f', 'g', ['g', '#3f6fae'], -1, '#eceae6', { tank: 1 }],
      [192.9, 195.4, 3, '#a9adb0', 'f', 'g', 'g', ['ĐẠI LÝ TẠP HÓA', 0.6, YL, RD, 2.8], ['s', '#8f9498', 1.6]],
      [195.6, 197.9, 3, '#b9bcbe', 'f', 'o', 'b', ['ĐẠI LÝ TẠP HÓA', 0.5, YL, RD, 2.8], ['s', '#8f9498', 1.6], { room: 'goods' }],
      // one grey house of two storeys, two shops
      [198.1, 202.4, 2, '#b9bcbe', 'f', 'g', 'b', ['SÂM · YẾN SÀO', 1.1, '#f4f2ec', '#c9921f'], 0, { rail: ['bars', '#5a5f66'] }], [202.4, 206.5, 2, '#b9bcbe', 'f', 'g', 'b', ['ĐIỆN THOẠI · PHỤ KIỆN', 1.1, '#f0cf3a', K], 0, { rail: ['bars', '#5a5f66'], room: 'gadgets' }],
      [206.7, 209.5, 1, '#2a2c30', 'f', ['d', '#6a4636'], 'n', ['CẮT TÓC NAM NỮ', 1.2, '#1f2024', W], 0], [209.7, 213.4, 2, '#eeeeec', 'm', ['f', '#a9adb0'], ['g', '#3f6fae'], ['LOA · ÂM THANH', 1, '#f2f2f0', '#2a4f9a'], 0],
      [216.2, 221, 1, '#4a4c50', 'm', 'g', 'n', ['ĐIỆN THOẠI · PHỤ KIỆN', 1.4, K, W], 0, { room: 'gadgets' }],
      [228.1, 230.6, 1, '#eceae6', 'f', 'g', 'n', ['CẮT TÓC NAM NỮ', 0.9, '#f4f2f0', '#2a4f9a'], '#8f9498', { d: undefined }],
    ].map(h => h.map(o => o && typeof o === 'object' && !Array.isArray(o) ? Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined)) : o)) },
    // behind: the beige tower over the low electronics shop, the white house of the culture house
    { e: -15.5, d: 9, list: [[184, 188.8, 4, '#dccbaa', 'f', 'n', 'w', -1, 0, { rail: ['posts', '#7a4a36'] }]] },
    { e: -19, d: 8, list: [[221.4, 227.6, 2, '#eeeeea', ['h', '#8a4a38'], 'd', 'b', -1, 0], [228, 230.8, 2, '#eeeeea', 'f', 'n', 'w', -1, 0]] },
    { e: -10, d: 11, list: [
      [231, 235.4, 2, '#cba35c', 'f', ['a', '#4f8a66'], 'q', ['PHỤ TÙNG MÁY', 1, '#f2f0e6', '#c9921f'], GN], [235.6, 240, 2, '#cba35c', 'f', ['a', '#4f8a66'], 'q', ['PHỤ TÙNG MÁY', 1.2, '#f2f0e6', '#c9921f'], BG],
      [240.3, 243.7, 3, '#e8d08a', 'f', 'o', 'b', ['QUÀ TẶNG', 0.8, YL, RD], BL, { rail: ['posts', '#3f6fae'], room: 'goods' }],
      [243.9, 248.5, 3, '#e6c464', 'f', 'o', ['g', '#8a8f92'], ['ĐẠI LÝ TẠP HÓA', 0.8, YL, RD], BL, { room: 'market' }],
      [248.7, 252, 4, '#ece2c8', 'f', ['x', '#b9b8ae'], 'b', -1, 0, { rail: 'glass' }],
      [252.2, 254.9, 4, '#b9b8b0', 'f', ['x', '#8f9498'], 'b', ['LỚP HỌC THÊM', 1.1, K, '#e8c86a'], 0, { rail: ['posts', '#cfcdc4'] }],
      [255.1, 258.1, 4, '#dddfe0', 'f', 'g', 'b', [['CẮT TÓC NAM NỮ', 0.9, K, W, 2.9], ['CẮT TÓC NAM NỮ', 1.1, K, W, 4]], 0, { room: 'salon', low: K }],
      [263.8, 267.7, 4, '#f0f0ee', ['g', '#8a4a38'], ['a', '#5f5a52'], 'b', -1, BL, { rail: ['bars', '#c9ccce'] }],
      [267.9, 271.3, 1, '#a9c48a', 'm', ['f', '#3f8a56'], 'n', ['TRÁI CÂY TƯƠI', 1.1, '#2f8a4a', W], 0],
      [273.6, 277.3, 3, '#c4dcb4', 'f', 'g', ['c', '#4f8a66'], ['QUÁN ĂN', 1.6, '#e8762c', W], ['s', '#8a5a3c', 1.6], { low: '#c8653a' }],
      [277.5, 281.5, 2, '#2f8f8a', 'f', 'g', 'n', [['BÁNH SINH NHẬT', 1, K, W, 2.8], ['BÁNH SINH NHẬT', 1.6, '#2f8f8a', W, 3.9]], 0, { room: 'bakery', low: '#3a5a5c' }],
      [281.7, 285.6, 4, '#ddd3bc', 'f', 'o', 'b', ['ĐẠI LÝ TẠP HÓA', 0.8, YL, RD], '#2f5fae', { rail: ['posts', '#7a4a36'], room: 'market' }],
      [298.2, 302, 1, '#e3e2da', 'f', ['x', '#a9adb0'], 'n', -1, 0],
    ] },
    { e: -10, d: 5.5, list: [[285.8, 293, 3, '#d3d5d6', ['g', '#7a4636'], 'g', 'g', [['GIÀY THỂ THAO', 0.9, '#f2f2f0', K, 3], ['GIÀY THỂ THAO', 2.2, '#d3202a', W, 4.2]], 0, { room: 'goods' }]] },
    { e: -9.8, d: 5, list: [[417.7, 423.6, 1, '#b9b3a4', ['c', '#8f9498'], ['w', '#6a4636'], 'n', -1, 0]] },
    { e: -9.6, d: 11, list: [
      [302.3, 306.6, 4, '#d8dada', 'f', ['x', '#8f9498'], ['l', '#eceeee'], -1, ['p', '#8f9498', 1.2], { low: '#7a4a36' }],
      [306.8, 309.2, 1, '#4a4c50', 'f', 'g', 'n', ['CẮT TÓC NAM NỮ', 1.3, '#e2e4e6', K], 0, { room: 'salon' }],
      [309.4, 312.4, 3, '#c9764a', 'f', 'g', 'b', ['NAIL · MI', 1.6, '#f0a8c4', '#7a1f4a'], '#e6dcc0', { rail: ['bars', '#eee6d4'] }],
      [312.6, 317.6, 3, '#c8282f', 'f', 'o', ['g', '#c8282f'], ['ĐIỆN MÁY', 0.6, YL, RD, 2.8], BL, { room: 'goods' }],
    ] },
    { e: -8.7, d: 11, list: [
      [320.6, 323.1, 2, '#6a6c6e', ['g', '#5a5f66'], ['a', '#5f5a52'], 'b', ['SỬA XE MÁY', 0.9, YL, RD], 0, { rail: ['bars', '#a9adb0'] }],
      [323.3, 329.5, 3, '#e3cb8e', ['g', '#8a4a38'], 'e', 'b', [['CƠ KHÍ · HÀN XÌ', 0.4, '#2a5fb0', W, 2.7], ['CƠ KHÍ · HÀN XÌ', 1.1, '#d3302a', W, 3.1]], 0, { rail: ['posts', '#f0e2b0'], bal: ['r', 1.1], pots: 6 }],
      [329.8, 333.7, 2, '#e6e4dc', 'f', ['f', '#8f8a80'], ['s', '#cfcdc4'], -1, 0, { rail: ['bars', '#3a3c40'] }],
      [333.9, 342, 3, '#e6bf86', ['g', '#8a4a38'], 'o', 'f', -1, ['s', '#6a4030', 2], { gab: ['#a9583f', 2], room: 'goods' }],
      [342.3, 346.6, 3, '#f0f0ee', 'f', ['x', '#b9bcbe'], 'b', -1, 0, { top: ['wall', '#f4f4f2'], rail: ['wall', '#f4f4f2'], ad: [[3.05, 0.22, '#2a5fc0', 0, 1]] }],
      [348.4, 353.1, 4, '#d3d5d4', 'f', 'o', 'b', -1, '#8a4a30', { rail: ['wall', '#e0e1df'], bal: ['r', 1.1], room: 'goods' }],
      [353.3, 356.6, 4, '#ddd9cc', 'f', 'o', 'b', -1, BL, { bal: ['r', 1.1], rail: ['posts', '#e8e4d8'], room: 'goods' }],
    ] },
    { e: -8.4, d: 11, list: [
      [356.8, 363, 4, '#e8c55c', 'f', 'o', 'b', -1, ['s', '#23305a', 2], { rail: ['wall', '#4a4c50'], bal: ['s', 1.2], low: '#5a3a2a', room: 'goods' }],
      [363.3, 372.1, 3, '#f4f2ec', 'f', 'g', ['b', '#d8c48a'], ['VẢI · MAY ĐO', 1.3, '#f4f2ec', '#4a3428'], 0, { room: 'clothes', rail: ['bars', '#7a5236'], low: '#7a5236' }],
    ] },
    { e: -9.2, d: 11, list: [
      [372.4, 375.3, 4, '#f0f0ee', 'f', 'g', 'b', ['VẢI · MAY ĐO', 1, '#f4f4f2', RD], 0, { pots: 4, room: 'clothes' }], [375.5, 380, 4, '#f0f0ee', 'f', 'g', 'b', ['VẢI · MAY ĐO', 1.2, '#f4f4f2', RD], 0, { low: '#7a5a44', pots: 6, room: 'clothes' }],
    ] },
    { e: -9.8, d: 11, list: [
      [380.2, 382.7, 1, '#b9ae94', 'm', ['a', '#5f5a52'], 'n', -1, 0], [382.9, 386.8, 1, '#c9bc9c', 'f', ['a', '#5f5a52'], 'n', ['HÀNG TIÊU DÙNG', 0.9, '#2a5fb0', W], BL],
      [387, 390.6, 5, '#b0a9b4', 'f', ['x', '#d8cdb0'], 'b', -1, 0, { rail: 'glass' }],
      [390.8, 395.2, 1, '#eeeeec', ['r', '#8f9498'], 'g', 'n', ['CẮT TÓC NAM NỮ', 1.3, K, W], 0, { room: 'salon', top: ['bars', '#a9adb0'] }],
      [395.4, 398.9, 1, '#d8d0bc', ['r', '#8f9498'], ['x', '#bcd4ae'], 'n', -1, BG, { top: ['wall', '#7a4a36'] }],
      [399.2, 402.6, 1, '#d8d6d0', 'f', ['a', '#5f5a52'], 'n', [['CẮT TÓC NAM NỮ', 0.5, YL, RD, 2.7], ['CẮT TÓC NAM NỮ', 1.1, K, W, 3.2]], 0],
      [402.8, 406.4, 1, '#e3ddcc', 'f', ['x', '#ece2b8'], 'n', ['VẢI · MAY ĐO', 1.2, '#f4f4f2', K], 0],
      [406.6, 410.1, 3, '#b5643f', 'f', ['a', '#5f5a52'], 'g', -1, 0, { pots: 6 }],
      [410.3, 413.7, 4, '#bcd8b4', 'f', 'g', 'b', ['THỜI TRANG', 1.2, '#f8e8f0', '#d8508a'], 0, { room: 'clothes' }],
      [413.9, 417.5, 5, '#f0f0ee', 'f', 'g', ['l', '#d3d5d6'], ['CẮT TÓC NAM NỮ', 1.2, '#f4f4f2', K], 0, { room: 'salon' }],
      // corner of Đường Thuần Nghệ
      [450.1, 456.9, 5, '#e8d9c0', 'f', 'g', 'b', ['SỮA BỘT · BỈM', 2, '#e0522a', W], 0, { flank: ['w', '#e8d9c0'], low: '#d8562a', rail: ['posts', '#8a4030'] }],
      [457.1, 460.7, 3, '#cfc4b4', ['r', '#7a4a8a'], ['x', '#8f9498'], 'b', ['PHỤ TÙNG MÁY', 1.2, '#2a5fb0', W], '#2f5fae', { low: '#8a4636', pots: 6 }],
      [460.9, 464.2, 4, '#f0f0ee', 'f', ['x', '#b9bcbe'], 'w', [['VĂN PHÒNG PHẨM', 0.8, '#6a4636', W, 2.9], ['VĂN PHÒNG PHẨM', 1.1, '#2f8a4a', W, 3.8]], 0, { low: '#8f9498' }],
      [464.4, 468.2, 4, '#c96a3f', 'f', 'g', 'g', [['PHỤ TÙNG MÁY', 0.5, YL, RD, 2.7], ['PHỤ TÙNG MÁY', 1.2, '#2a5fb0', W, 3.3]], '#2f5fae'],
      // a house being built behind scaffolding and green sheet
      
    ] },
    { e: -11.2, d: 9, list: [[469.2, 475.8, 3, '#7a6458', 'f', 'e', 'k', -1, 0]] },
    { e: -10.6, d: 11, list: [
      [476.7, 481.5, 4, '#a9adae', 'f', ['x', '#d8cdb0'], 'b', -1, 0, { rail: ['posts', '#c4c6c4'], vine: 2 }],
      [481.7, 485.6, 5, '#d8dcd4', 'f', ['a', '#eceae6'], ['b', '#4f8a66'], [['TRANH · KHUNG ẢNH', 0.9, '#2a4f9a', '#ffe14a', 2.9], ['TRANH · KHUNG ẢNH', 0.9, '#2a4f9a', '#ffe14a', 6.4]], 0],
      [487, 490.8, 5, '#e6dcc8', 'f', 'g', 'g', ['CHĂN GA GỐI ĐỆM', 1.7, '#2f9a56', W], 0], [491, 494.9, 4, '#f0e8dc', 'f', 'g', 'b', ['QUÀ TẶNG', 2.9, '#d8408a', W], 0, { room: 'clothes', low: '#d8408a' }],
      [495.1, 498.3, 2, '#dcb95a', 'f', 'o', 'q', ['ĐỒ GỖ · NỘI THẤT', 1.1, '#e8762c', W], 0, { room: 'goods' }],
      [498.5, 501.3, 3, '#e9e6dc', 'f', ['a', '#8f9498'], ['s', '#6a4636'], -1, '#2f5fae'],
      [501.5, 504.9, 5, '#e3e4e4', 'f', 'g', 'b', ['THẨM MỸ · SPA', 1.4, K, '#e8c86a'], 0, { rail: 'glass' }],
      [505.1, 510, 2, '#c9bfae', ['r', '#8a4a30'], ['u', '#8f9498'], ['x', '#8a4a30'], ['HÀNG TIÊU DÙNG', 0.6, '#6a3a8a', W, 2.8], BL],
      [510.2, 513.3, 3, '#c4d8e4', 'f', ['a', '#c9a97c'], 'b', -1, 0, { pots: 7, rail: ['bars', '#eeeeea'] }],
      [513.5, 522.4, 5, '#5f86b0', 'f', 'g', 'g', [['XE ĐẠP THỂ THAO', 1.9, '#c4c8cc', W, 3.2]], 0, { room: 'goods', low: '#c4c8cc' }],
      [522.6, 527.2, 1, '#d8b860', 'f', ['a', '#6a625a'], 'n', -1, BG, { pots: 7, top: ['bars', '#a9a290'] }],
      [527.4, 531.6, 4, '#f0f0ee', 'f', ['a', '#5f5a52'], ['b', '#6a4636'], -1, ['s', '#3a3a44', 1.6], { rail: ['bars', '#6a4636'] }],
      [531.8, 534.9, 2, '#8a5a3c', 'f', 'g', 'b', ['TRÀ SỮA', 1.3, '#2f8a4a', W], 0, { room: 'cafe', rail: ['bars', '#d8d2c0'] }],
      [535.1, 538.7, 2, '#8fb0d3', 'f', ['a', '#6a6a68'], 'n', [['IN ẤN · QUẢNG CÁO', 0.6, '#2a4f9a', W, 2.8], ['IN ẤN · QUẢNG CÁO', 2.5, '#2a56b0', W, 3.7]], 0, { low: '#2a56b0', top: ['bars', '#4f7a4a'], pots: 6 }],
    ] },
    { e: -10, d: 12, list: [
      // point 14 of the owner's list
      [538.9, 542.6, 4, '#dcb8ac', 'f', ['u', '#8f9498'], 'b', -1, 0, { rail: ['bars', '#e8dcd4'], pots: 9, vine: 2 }],
      [542.8, 546.4, 5, '#8a4634', 'f', ['x', '#d8dada'], 'b', -1, 0, { rail: ['bars', '#c9ccce'], flank: ['p', '#eeeeea'] }],
    ] },
    { e: -9.6, d: 7, list: [[546.6, 549.2, 1, '#eadfae', ['c', '#4a4c50'], 'g', 'n', -1, ['s', '#4f6f9a', 1], { flank: ['p', '#cfc4a4'] }]] },
    { e: -9.6, d: 10.4, list: [[553.7, 559, 3, '#8fa096', 'f', 'g', ['b', '#5a3a28'], ['THỰC PHẨM SẠCH', 2.2, '#1f9a4a', W, 3], 0, { flank: ['p', '#ecc988'], rail: ['posts', '#c9b9a0'], top: ['posts', '#b9b4a4'], low: '#2f8a4a', h: [3.5, 3.1] }]] },
    { e: -9.7, d: 11, list: [
      [559.2, 562.9, 3, '#d8707a', ['r', '#7a4a44'], 'g', 'b', ['THỜI TRANG', 0.8, YL, RD, 2.8], 0, { rail: ['posts', '#d8606a'], room: 'clothes', low: '#c8282f' }],
      [572.7, 576.5, 4, '#bcd8d4', 'f', 'g', 'b', [['GIÀY THỂ THAO', 0.9, '#f4f2f0', '#2a4f9a', 2.9], ['GIÀY THỂ THAO', 1.1, '#e8762c', W, 3.9]], 0, { room: 'goods' }],
      [576.7, 579.2, 4, '#eceeee', 'f', ['x', '#a9adb0'], 'b', [['VÀNG BẠC', 0.5, '#8a1f2a', '#ffe14a', 2.8], ['VÀNG BẠC', 1.1, '#2a5fb0', W, 3.4]], 0],
      [579.4, 581.9, 1, '#e3ddcc', 'f', 'g', 'n', ['THỜI TRANG', 1.2, '#f4f4f2', K], 0, { room: 'clothes' }], [582.1, 583.5, 2, '#dcd6c4', 'f', ['x', '#ece2c0'], 'n', ['TRANG ĐIỂM CÔ DÂU', 1.2, '#f4f4f2', '#b0406a'], 0],
      [583.7, 586.5, 3, '#c4d8e4', ['r', '#b5423a'], 'g', 'b', ['ĐIỆN MÁY', 1.2, '#2a5fc0', W], 0, { room: 'gadgets' }],
      [586.7, 589.3, 2, '#cfcdc4', 'f', ['a', '#b9bcbe'], 'q', -1, 0, { pots: 8 }],
      [589.5, 594.4, 2, '#e6dccb', 'f', 'g', 'x', ['VÀNG BẠC', 1.3, '#e8c23a', '#2a4f9a'], 0, { low: '#7a4a36' }],
      [594.6, 597.9, 1, '#dcb95a', ['a', '#7a4636'], ['w', '#6a4030'], 'n', -1, BL],
      [598.1, 601.9, 3, '#a9adb0', ['m', '#7a5236'], 'g', 'w', ['THẨM MỸ · SPA', 1.1, '#e3e4e4', '#c9921f'], BL, { room: 'salon' }],
      [602.1, 607.6, 4, '#d3e2ea', 'f', ['x', '#ece2c0'], 'b', -1, 0, { low: '#5a3a2a', pots: 9, rail: ['bars', '#f0f0ee'] }],
      [607.9, 611.9, 4, '#dcdcda', 'f', ['x', '#a9adb0'], ['p', '#c98a7a'], -1, 0], [612.1, 615.9, 2, '#e6dcc0', 'f', 'g', 'q', ['THỜI TRANG', 1.1, '#f4f4f2', K], 0, { room: 'clothes' }],
      [616.1, 620.2, 4, '#efeade', 'f', ['x', '#b9bcbe'], 'b', -1, 0, { rail: ['bars', '#8f9498'] }],
      [620.4, 624.7, 3, '#c49a8c', 'f', 'g', 'w', [['TRANH · KHUNG ẢNH', 0.9, '#b9d03a', '#1f6a3a', 2.9], ['TRANH · KHUNG ẢNH', 1.8, '#f4f4f2', RD, 3.9]], 0, { low: '#eceae6' }],
      [627.7, 631.3, 2, '#a4b0ba', 'f', ['a', '#5f5a52'], 'b', ['CƠ KHÍ · HÀN XÌ', 0.6, YL, RD, 2.8], BL, { rail: ['wall', '#b9c2c8'] }],
      [631.5, 635.6, 2, '#d3ccba', 'f', ['a', '#c4c8ca'], 'b', ['CÔNG TY', 1.1, '#2a5fc0', W], '#23305a', { rail: ['posts', '#8a4636'] }],
      [635.9, 640.3, 2, '#2a2826', 'f', 'g', 'n', ['QUẦN ÁO TRẺ EM', 1.8, '#a85a34', W, 3], 0, { room: 'clothes' }],
      [640.5, 644, 2, '#e3e2da', 'f', ['a', '#5f5a52'], 'b', -1, '#e0bc3a', { rail: ['bars', '#c9ccce'] }],
      [644.2, 648.4, 1, '#cfd2d4', 'f', 'o', 'n', [['ĐIỆN LẠNH · MÁY GIẶT', 1, RD, W, 2.8, 0, 0.5], ['ĐIỆN LẠNH · MÁY GIẶT', 1, '#2a5fc0', W, 2.8, 0.5, 1]], BG, { room: 'garage' }],
      [648.6, 651.1, 1, '#d8d4c8', 'f', 'o', 'n', ['TRÁI CÂY TƯƠI', 1.3, '#e87aa4', W], 0, { room: 'market' }],
      [651.3, 655.4, 4, '#a9c98a', 'f', ['x', '#ece2c0'], 'b', ['SỮA BỘT · BỈM', 1.3, '#2f8a4a', W], 0, { flank: ['w', '#a9b4ac'] }],
      [665.7, 671, 4, '#a9c0d8', 'f', ['x', '#6a4636'], 'b', ['PHỤ TÙNG MÁY', 1.2, '#f0cf3a', '#2a4f9a'], 0, { flank: ['p', '#c4ccd0'], rail: ['bars', '#f0f0ee'] }],
      [671.3, 675.2, 3, '#cfd2c4', 'f', 'g', 'g', ['KHÓA CỬA ĐIỆN TỬ', 1.2, '#1f5a3a', W], '#3f8a5a'], [675.4, 679.6, 3, '#e8b07a', 'f', ['a', '#5f5a52'], 'b', ['ĐẠI LÝ TẠP HÓA', 0.6, YL, RD, 2.8], '#3f8a5a', { rail: ['bars', '#eee6d4'] }],
      [679.9, 684.4, 4, '#f0f0ee', 'f', 'g', 'b', ['THẨM MỸ · SPA', 1.2, '#f4f4f2', '#b0406a'], 0, { room: 'salon' }],
      [684.7, 687.8, 2, '#e6dcd4', ['g', '#eceae6'], ['a', '#5f5a52'], 'b', ['BÚN · PHỞ · CHÁO', 1.1, '#8a1f2a', W], 0],
      [688.1, 693.4, 3, '#dfe0de', 'f', 'g', ['g', '#3f6fae'], ['QUÀ TẶNG', 0.9, RD, '#ffe14a', 2.9], 0, { pots: 9 }],
      [693.6, 697.7, 4, '#9a9da0', 'f', 'g', ['l', '#b9bcbe'], ['VÀNG BẠC', 0.6, YL, RD, 2.8], ['s', '#7a5236', 1.6]],
      [697.9, 702.6, 3, '#8a5f42', 'f', 'g', 'b', ['TÚI · VÍ · THẮT LƯNG', 1, '#e6d9b8', '#5a2a1c'], BL, { rail: ['bars', '#c9ccce'], pots: 8 }],
      [702.8, 705.8, 1, '#b9b8b0', 'm', 'o', 'n', [['THỜI TRANG', 0.6, YL, RD, 2.7], ['THỜI TRANG', 1.1, '#3f9a5a', W, 3.3]], BL, { room: 'clothes' }],
      [707.8, 710.9, 2, '#c4cfd6', 'f', 'g', 'b', ['TRANG ĐIỂM CÔ DÂU', 2.3, '#c4c8c6', '#4a5a50', 3], BL, { room: 'clothes' }], [710.9, 714.2, 2, '#c4cfd6', 'f', ['a', '#6a5a4a'], 'b', ['ĐIỆN NƯỚC DÂN DỤNG', 2.3, '#2a4f8a', W, 3], BG],
    ] },
    // corner of Pho Pham Hong Thai
    { e: -10.4, d: 8, list: [[714.4, 719.6, 1, '#d8d2c4', 'f', ['a', '#8a8a80'], 'n', -1, ['s', '#8f9fae', 1.4], { flank: ['p', '#c9c2b2'], low: '#d8562f' }]] },
    // stall row of the upper market: low, green sheet roof, striped awnings, passage in the middle
    { e: -18.5, d: 8, list: [
      [732.2, 736, 1, '#d8c9a0', ['m', '#3f5f52'], 'o', 'n', -1, ['s', '#2f56b0', 2], { room: 'market' }], [736.2, 740.9, 1, '#9aa58a', ['m', '#3f5f52'], ['a', '#8f9498'], 'n', -1, ['s', '#2f56b0', 1.6]],
      [744.3, 747.6, 1, '#c8653a', ['m', '#3f5f52'], 'g', 'n', ['HOA TƯƠI', 1, RD, YL], ['s', '#2f56b0', 1.4], { room: 'flowers' }], [747.7, 751, 1, '#c8653a', ['m', '#3f5f52'], 'g', 'n', ['HOA TƯƠI', 1, '#e03a2a', W], ['s', '#2f56b0', 1.4], { room: 'flowers' }],
    ] },
    // seen over the low houses: villa behind its slats, white house behind the children's clothes
    { e: -15.5, d: 9, list: [[563.4, 572.2, 4, '#f4f4f2', 'f', 'd', 'b', -1, 0, { bal: ['r', 1.4], rail: ['posts', '#f4f4f2'] }]] },
  ],
  known: [],
  boxes: [
    // LEFT: garden wall with arched grilles between pillars, iron gate
    ...wall(78.7, 85.1, 3, 1, '#e8dfc4', '#d8caa4'), ...bars(78.9, 85, 3, 2.1, '#4a4c4a', 1.1), ...posts([78.8, 80.9, 83, 85.1, 88.1, 90.3, 92.5, 94.7, 96.9], 3, 0.2, 2.4, '#e8dfc4', '#d8caa4'), ...bars(85.4, 87.9, 3, 2.3, '#3a3c3e'), ...wall(88.1, 97, 3, 1, '#e8dfc4', '#d8caa4'), ...bars(88.2, 96.9, 3, 2.1, '#4a4c4a', 1.1),
    // yard with white bollards, brick gap, covered passage under green sheet
    ...[111.3, 112, 112.7].map(s => [s, 2.9, 0.09, 0.09, 0, 0.8, '#eceae6', 1]), ...wall(159.6, 160.9, 2.8, 2.2, '#a9583f', '#8a4a38'), [574.3, 3.2, 1.3, 1.1, 3, 3.12, '#4f8a66', 0], [574.3, 2.05, 1.3, 0.05, 3.1, 4, '#f2f2f0', 0],
    // red steps of the phone supermarket, lamps over its board
    [27.5, 6.9, 8.4, 0.8, 0, 0.16, '#a9503f', 1], [27.5, 7.3, 8.4, 0.4, 0.16, 0.32, '#a9503f', 1], ...[22, 25.7, 29.4, 33].flatMap(s => [[s, 7.2, 0.03, 0.4, 9.2, 9.26, '#5a5f66', 0], [s, 6.85, 0.16, 0.08, 9.1, 9.24, '#e8e8e4', 0]]),
    // green cage round the balcony of the grey house
    [563.5, 1.5, 3.1, 0.6, 3.5, 3.95, '#d8dadc', 0], ...bars(560.5, 566.5, 0.95, 6.5, '#3a4a42', 3.95),
    // RIGHT: picture board of the ward on white posts
    [6.9, -9.4, 2.6, 0.06, 2.6, 7, '#2a5fb0', 1], [6.9, -9.33, 2.45, 0.02, 2.75, 6.85, '#c8452f', 0], [6.9, -9.31, 1.5, 0.02, 3.6, 5.2, '#e8c23a', 0], [6.9, -9.5, 2.6, 0.04, 2.6, 7, '#8a5a3c', 0], ...[4.6, 6.9, 9.2].map(s => [s, -9.42, 0.08, 0.08, 0, 2.6, '#eeeeea', 1]),
    // bronze gate between brown stone
    ...wall(47, 48.3, -10.2, 2.8, '#7a5a48', '#5f4638'), ...posts([40.6, 46.6], -10.2, 0.42, 5.1, '#7a5a48'), [43.6, -10.2, 3.8, 0.5, 5.1, 5.6, '#7a5a48', 0], [43.6, -10.2, 4, 0.62, 5.6, 5.85, '#5f4638', 0], [43.6, -10.2, 2.6, 0.05, 0.08, 4.3, '#7a5f34', 1], ...[41.7, 43, 44.2, 45.5].flatMap(s => [[s, -10.13, 0.52, 0.03, 0.3, 1.7, '#a5803f', 0], [s, -10.13, 0.52, 0.03, 1.9, 4.1, '#a5803f', 0], [s, -10.09, 0.36, 0.02, 2.2, 3.8, '#c09a52', 0]]), [43.6, -10.2, 2.6, 0.04, 4.35, 5.1, '#5a4526', 0], ...[41.6, 42.6, 43.6, 44.6, 45.6].map(s => [s, -10.14, 0.36, 0.02, 4.5, 4.95, '#8a6a38', 0]),
    // small shrine: cream gate with an arch under a green tiled roof, red doors, flags; white wall beside it
    ...posts([138, 140.4], -9.9, 0.24, 3.2, '#ead9a8', '#c8452f'), [139.2, -9.9, 1.4, 0.22, 2.5, 3.3, '#ead9a8', 0], [139.2, -9.9, 1.75, 0.6, 3.3, 3.5, '#3f7a56', 0], [139.2, -9.9, 1.35, 0.35, 3.5, 3.85, '#3f7a56', 0], [139.2, -9.9, 0.8, 0.12, 3.85, 4.15, '#c8452f', 0], [139.2, -9.95, 0.95, 0.04, 0.05, 2.5, '#a8322a', 1], [139.2, -9.66, 0.8, 0.02, 2.7, 3.1, '#c8282f', 0],
    [139.2, -14.5, 1.6, 2.2, 0, 2.8, '#ead9a8', 1], [139.2, -14.5, 1.9, 2.5, 2.8, 3.1, '#8a4a38', 0], ...[137.8, 140.7].flatMap(s => [[s, -9.4, 0.03, 0.03, 0, 4.4, '#d8d4c8', 0], [s + 0.35, -9.4, 0.33, 0.02, 3.7, 4.3, '#c8282f', 0]]),
    ...wall(140.8, 143.6, -9.9, 2.3, '#eeeeea', '#c9c6bc'), [142.2, -14, 1.6, 3, 3, 3.12, '#8f9498', 0],
    // culture house: gate under a red banner, flags
    ...posts([221.7, 227.4], -9.9, 0.26, 3, '#e3d8c8', '#c9bfae'), [224.5, -9.9, 2.9, 0.05, 3.1, 3.9, '#c8282f', 0], [224.5, -9.86, 2.1, 0.02, 3.35, 3.65, '#ffe14a', 0], ...[222.4, 223.6, 224.8, 226, 227.2].map((s, i) => [s, -9.9, 0.3, 0.02, 3.95, 4.5, ['#c8282f', '#e8c23a', '#2f8a4a', '#e8c23a', '#c8282f'][i], 0]), [224.5, -13, 3, 3, 2.95, 3.07, '#8f9498', 0], ...[221.4, 227.8].flatMap(s => [[s, -9.6, 0.03, 0.03, 0, 4.6, '#d8d4c8', 0], [s + 0.4, -9.6, 0.38, 0.02, 3.8, 4.5, '#d3202a', 0]]),
    // empty plot behind striped cloth
    ...Array.from({ length: 10 }, (_, i) => [258.6 + i * 0.5, -10, 0.25, 0.04, 0, 1.9, i % 2 ? '#e6e8ea' : '#3a62b0', 1]), [261, -20, 2.4, 0.12, 0, 2.6, '#a9583f', 1],
    // slot with an iron gate, grey
    ...bars(271.6, 273.3, -10.4, 2.3, '#5a5f66'), ...bars(485.75, 486.9, -10.6, 2.3, '#6a4636'),
    // round table and shade before the bakery
    ...parasol(279.4, -8.6, '#c8282f', '#a9adb0', 1.1), [308, -9.1, 1.3, 0.35, 0, 0.18, '#a8322a', 1], [300, -9.5, 1.9, 0.3, 0, 0.18, '#a8443c', 1], [298.9, -9.93, 0.42, 0.03, 0.18, 2.3, '#4f8a66', 0],
    // communal house: wall with stone pictures, gate of white leaves between grey stone columns, four red-brown steps; tiled roofs behind the big tree
    ...wall(430.2, 433, -13.7, 1.9, '#b9b6ac', '#8f8c82'), ...wall(439, 443.2, -13.7, 1.9, '#b9b6ac', '#8f8c82'), ...[430.9, 440.2, 442].map(s => [s, -13.54, 0.7, 0.03, 0.5, 1.5, '#8a877c', 0]),
    ...[433.3, 438.7].flatMap(s => [[s, -13.7, 0.42, 0.42, 0, 0.8, '#8a877e', 1], [s, -13.7, 0.3, 0.3, 0.8, 5, '#a3a096', 1], [s, -13.38, 0.15, 0.02, 1.2, 4.6, '#f0eee6', 0], [s, -13.7, 0.42, 0.42, 5, 5.2, '#8a877e', 0], [s, -13.7, 0.26, 0.26, 5.2, 5.8, '#a3a096', 0]]),
    ...posts([430.2, 443.1], -13.7, 0.24, 2.7, '#a3a096', '#8a877e'), ...bars(433.7, 435.95, -13.7, 2.8, '#b9bcbe', 0.65), ...bars(436.05, 438.3, -13.7, 2.8, '#b9bcbe', 0.65), [436, -13.72, 2.3, 0.03, 0.65, 1.35, '#a9adb0', 1], ...[0, 1, 2, 3].map(i => [436, -12 - i * 0.35, 2.6, 0.35, i * 0.15, i * 0.15 + 0.15, '#8a4a38', 1]),
    [443.3, -21.5, 0.13, 7.2, 0, 1.9, '#f0eee8', 1], [443.3, -21.5, 0.2, 7.3, 1.9, 2.02, '#8f8c82', 0], ...['#7fae6a', '#6a9ac4', '#d8a45a', '#7fae6a', '#c87a6a', '#6a9ac4'].map((c, i) => [443.45, -16 - i * 2.2, 0.02, 0.95, 0.45, 1.6, c, 0]), [436, -31, 7.5, 4, 0.5, 3, '#c9b48a', 1], [436, -31, 8.3, 4.8, 3, 3.9, '#8a4a38', 0], [436, -31, 7, 2.9, 3.9, 4.8, '#8a4a38', 0], [436, -31, 5.8, 1.1, 4.8, 5.6, '#7a4030', 0],
    // building site: green sheet, scaffolding
    [472.4, -10.7, 3.4, 0.05, 0, 2.3, '#3f7a56', 1], ...[-9.7, -10.5].flatMap(e => [469, 469.9, 470.7, 471.6, 472.4, 473.3, 474.1, 475, 475.8].map(s => [s, e, 0.03, 0.03, 0, 9.4, '#9a958a', 0])), ...[1.7, 3.4, 5.1, 6.8, 8.5].flatMap(y => [-9.7, -10.5].map(e => [472.4, e, 3.7, 0.03, y, y + 0.06, '#a89a80', 0])), ...[3.45, 6.85, 8.55].map(y => [472.4, -10.1, 3.6, 0.36, y, y + 0.05, '#8f7a56', 0]),
    // red steps of the kiosk
    [547.9, -9.1, 1.35, 0.5, 0, 0.3, '#a8443c', 1], [548.3, -8.4, 0.6, 0.2, 0, 0.16, '#a8443c', 1], [544.6, -9.6, 1.8, 0.4, 0, 0.3, '#b9483c', 1], [556.3, -9.2, 2.6, 0.35, 0, 0.18, '#a8322a', 1],
    // point 14: ochre side of the corner house along the lane: two rows of brown windows with arches and hoods, louvres at the front corner, cornices; big pot before the kiosk, flag at the tree, lane sign, cabinet
    ...[4.25, 7.35].flatMap(y => [[553.62, -10.5, 0.05, 0.42, y - 0.5, y + 2, '#7a5a3a', 0], ...[0, 1, 2, 3, 4, 5, 6].map(i => [553.56, -10.5, 0.03, 0.44, y - 0.4 + i * 0.35, y - 0.3 + i * 0.35, '#9a7a52', 0]),
      ...[-12.4, -14.7, -17, -19].flatMap(e => [[553.64, e, 0.05, 0.72, y - 0.12, y + 1.62, '#eed9a4', 0], [553.6, e, 0.05, 0.6, y, y + 1.35, '#5a3a28', 0], [553.6, e, 0.05, 0.42, y + 1.35, y + 1.52, '#5a3a28', 0], ...[-0.3, 0, 0.3].map(k => [553.55, e + k, 0.02, 0.03, y, y + 1.4, '#a88a62', 0]), [553.55, e, 0.02, 0.6, y + 0.65, y + 0.71, '#a88a62', 0], [553.6, e, 0.14, 0.85, y + 1.66, y + 1.78, '#e8c88a', 0], [553.6, e, 0.1, 0.8, y - 0.2, y - 0.12, '#e8c88a', 0]])]),
    ...[3.5, 6.65, 9.7].map(y => [553.58, -14.8, 0.14, 5.2, y, y + 0.14, '#e8c88a', 0]),
    [547.1, -8.9, 0.22, 0.22, 0.3, 0.8, '#b98a5a', 1], [550.2, -8.3, 0.62, 0.02, 2.15, 2.85, '#d3202a', 0], [550.2, -8.3, 0.12, 0.03, 2.4, 2.62, '#ffe14a', 0], [549.9, -8.3, 0.9, 0.015, 2.86, 2.89, '#d8d4c8', 0], [552.8, -7.9, 0.025, 0.025, 0, 2.7, '#7a7f84', 0], [552.8, -7.9, 0.4, 0.02, 2.3, 2.68, '#2a4f9a', 0], ...cabinet(552.2, -8.1),
    // bare bang tree (there is no such tree kind): trunk and branches of thin pieces, orange band
    
    // white portal of the villa with golden leaves, slats beside it
    ...posts([563.4, 567.6], -9.7, 0.32, 3.6, '#f4f4f2', '#e0ddd0'), [565.5, -9.7, 2.5, 0.35, 3.6, 4.1, '#f4f4f2', 0], [565.5, -9.7, 1.2, 0.3, 4.1, 4.5, '#f4f4f2', 0], [565.5, -9.75, 1.78, 0.04, 0.08, 2.9, '#b08a3a', 1], ...[564.6, 566.4].map(s => [s, -9.69, 0.65, 0.03, 0.5, 2.5, '#d3b05a', 0]), [565.5, -9.72, 1.7, 0.05, 2.95, 3.5, '#c9a43a', 0],
    ...wall(567.9, 572.4, -9.7, 0.7, '#eeeeea', '#d8d6cc'), ...Array.from({ length: 13 }, (_, i) => [568.1 + i * 0.35, -9.7, 0.07, 0.07, 0.8, 2.9, '#f4f4f2', 0]),
    // corner shop: rusty sheet above the roof, blue covers over the front; stall row: red board over the passage, yellow edge, wall and old gate pillars of the lane beside the post office (its lattice mast stands with the site in zz-sites.mjs)
    [717, -10.45, 2.6, 0.05, 3.5, 5.4, '#98999a', 0], [719.65, -14.2, 0.05, 3.8, 3.5, 5.4, '#98999a', 0], [718.6, -10.39, 0.9, 0.02, 4.7, 5.4, '#9a5a40', 0], [719.71, -12, 0.02, 1.2, 4.6, 5.4, '#9a5a40', 0], [716.6, -10.2, 1.9, 0.05, 0.1, 1.7, '#2a3a86', 0], ...posts([714.6, 719.4], -10.3, 0.16, 3.3, '#d8562f'),
    [742.6, -18.4, 1.7, 0.05, 3.9, 5, '#c8282f', 0], [742.6, -18.33, 1.2, 0.02, 4.2, 4.7, '#f4f4f2', 0], [742.6, -22.5, 1.6, 4, 3.2, 3.3, '#5a5f5a', 0], [734.1, -16.45, 1.9, 0.02, 2.35, 2.75, '#e8b83a', 0], [751.3, -31, 0.13, 4.5, 0, 2, '#d8caa4', 1], ...posts([752.3, 757], -20.5, 0.28, 2.2, '#a89a86', '#8a7d6a'),
    ...[61.6, 102.2, 152.8, 216.6, 233.5, 275.6, 297.4, 363.6, 400.4, 430.8, 444.4, 594.8, 636.5, 666.4].flatMap(s => cabinet(s, s > 298 && s < 366 ? -6.6 : -8)), ...[80, 138.8, 176.4, 220.6, 377.2, 404.3, 445.4, 482.6, 524.4, 565.3].flatMap(s => cabinet(s, s < 100 || s === 377.2 ? 1.6 : 1.3)),
  ],
  fence: [],
  trees: { size: 1, rows: [], gaps: [] },
  plants: [[548.7, -8.2, 'troila', 1], 
    // LEFT
    [34.1, 3.4, 'sau', 0.95], [51, 1.7, 'sau', 0.55], [95.3, 1.6, 'sau', 1.2], [82, 7, 'xoai', 1.1], [89.5, 7.5, 'xoai', 1.2], ...[79.8, 82.4, 84.4, 89.4, 92, 94].map(s => [s, 2.2, 'bui', 0.6]), [154.6, 1.3, 'sau', 1], [364.4, 3, 'sau', 1.05], [372.9, 3, 'da', 0.8], [494, 1.4, 'sau', 0.9],
    // RIGHT
    ...[[22.6, 1], [26.8, 0.8], [49.2, 1], [55.1, 1], [63.6, 1.05], [72.9, 1], [81.2, 0.9], [84.2, 1], [93.1, 1.05], [120.8, 1], [125, 1.05], [132.6, 1], [137.2, 1.1], [166, 1.1], [182.4, 1], [197.6, 1.05], [205.5, 1], [213.8, 0.9], [223, 1], [227.5, 1], [243.5, 1], [247.1, 1.05], [267.4, 1], [394, 1], [398.5, 1], [410.5, 1.05], [419.5, 0.6], [423.1, 1.1], [527.6, 0.95], [587.2, 0.9], [590.8, 0.95]].map(([s, z]) => [s, -7.9, 'sau', z]),
    ...[[322.5, 1.1], [333.1, 0.6], [341.6, 1], [353.4, 1]].map(([s, z]) => [s, -6.6, 'sau', z]), [364.6, -7, 'sau', 1], [379.4, -7.8, 'sau', 1], [382.6, -7.9, 'sau', 1.05],
    [30.5, -7.9, 'bang', 0.9], [547.1, -8.9, 'buicat', 0.9], [747.7, -14.7, 'sau', 0.85], [740.7, -13.8, 'sau', 1.1], [550.3, -10.9, 'bui', 1], [551, -12.5, 'bui', 0.8],
    // the big tree of the communal house
    [434.2, -19.5, 'da', 1.5], [441, -20, 'da', 1],
  ],
  // power poles where they stand
  poles: [[[[60.8, -7.6], [102.6, -7.6], [152, -7.6], [187.8, -7.6], [215.7, -7.6], [232.7, -7.6], [274.8, -7.6], [296.6, -7.4], [319.8, -6.2], [348.1, -6.2], [361.2, -6.4], [399.6, -7.6], [430, -7.6], [462.9, -7.6], [513.1, -7.6], [553.2, -7.6], [593.9, -7.6], [635.8, -7.6], [675.5, -7.6]], { h: 8.4, k: 1, lamp: 1 }]],
  palms: [],
  slabs: [],
  clear: [[722, 757, -30, -6], [137, 141, -10, -7], [14.6, 19, 0, 8], [429, 444, -14, -8]],
  reach: 0,
};
