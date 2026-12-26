// Phố Hoàng Diệu, metres 0 to 500 (from Phố Phùng Khắc Khoan to Phố Lê Quý Đôn), noted by eye in Street View (May 2026, both sides; behind s 378 pictures of a passenger, December 2023).
// Only what was seen is written down; no picture is copied. s = metres from the south-east end, e = metres to the side, + = left (south-west).
// line = the street as mapped (© OpenStreetMap contributors). Letters and signs: see tools/apply-survey.mjs.
// The pictures run ahead of the map: 1.5 m at s 50, 2.8 m at 100, 4.6 m from 250 on (measured on the lanes, the market lane and Phố Phạm Hồng Thái); at 164-186, the place in the list of the owner, they are followed to 0.8 m. `sv` turns metres of the pictures into metres of the map.
// Positions are good to about 3 m, widths to about 0.7 m; behind s 378 to about 4 m. A last 1 = not seen or hidden by trees, the look is a guess.
import { rails, cabinet, parasol, canopy, wall, globeLamp } from '../survey-kit.mjs';
const OFF = [[45, 1], [50, 1.5], [100, 2.8], [164, 0.8], [186, 0.8], [248, 4.6], [372, 4.5]];
const M = (s) => { let i = 1; while (i < OFF.length - 1 && s > OFF[i][0]) i++; const [a, u] = OFF[i - 1], [b, v] = OFF[i], t = Math.max(0, Math.min(1, (s - a) / (b - a))); return +(s - u - (v - u) * t).toFixed(1); };
const sv = (list) => list.map(([a, b, ...r]) => [M(a), M(b), ...r]);
// shut gate of upright bars
const bars = (a, b, e, h, col) => { const m = (a + b) / 2, l = (b - a) / 2, n = Math.round((b - a) / 0.22); return [[m, e, l, 0.03, 0.12, 0.24, col, 1], [m, e, l, 0.03, h - 0.12, h, col, 1], [m, e, l, 0.025, h * 0.45, h * 0.45 + 0.08, col, 0], ...Array.from({ length: n + 1 }, (_, i) => [+(a + (b - a) * i / n).toFixed(2), e, 0.02, 0.02, 0.12, h, col, 0])]; };
const W = '#ffffff', BL = ['s', '#3a5fae', 1.6], GR = ['s', '#5f7f9a', 1.6];
export default {
  name: 'Phố Hoàng Diệu', len: 500,
  line: [[21.134271, 105.5092807], [21.1344146, 105.5090295], [21.1345206, 105.5088437], [21.1347328, 105.5084734], [21.1353079, 105.5074583], [21.135415, 105.5072697], [21.1355822, 105.5069746], [21.1359629, 105.5063016], [21.135977, 105.5062767], [21.1366099, 105.5051554]],
  // the carriageway lies a little nearer to the left row than on the map
  shift: [[34, 0], [52, 1], [205, 1], [250, 0.2], [290, 0]],
  drop: [[-1.5, 471, 4, 34], [410, 446, 34, 62], [96, 440, -36, -4]],
  zone: [[-3, 471, 5, 34], [45, 463, -36, -5]],
  pave: [[2, 47, 6, 10.6], [47, 96.4, 5, 9.4], [100, 126, 5, 9.2], [126, 160, 5, 8.7], [160, 205, 5, 8.6], [205, 243, 4.4, 8.6], [246.5, 300, 4, 7.7], [300, 362, 4, 7], [368, 456, 4, 7.8], [48, 97, -6.2, -3.4], [97, 212, -6.4, -3.2], [212, 250, -7.1, -3.8], [250, 290, -7.8, -4], [290, 356, -7.4, -4], [369, 462, -7.4, -4]],
  rows: [
    // LEFT, at the crossing with Phố Phùng Khắc Khoan (fronts far back from the carriageway)
    { e: 10.4, d: 11, list: [
      [-2.4, 1, 3, '#e6d9b4', 'f', 'a', 'b', ['SỬA XE MÁY', 0.9, '#e8c02c', '#b5202a'], ['s', '#4a6fb0', 1.8], { rail: ['bars', '#eceae4'] }],
      [1.2, 4.5, 4, '#d9cba6', 'm', ['x', '#5f8a6a'], 'b', -1, ['s', '#2f5fae', 2], { rail: ['posts', '#b5683a'] }],
      [4.7, 8.5, 3, '#dfe0d2', 'f', ['a', '#8a2f2a'], 'b', -1, 0, { rail: ['bars', '#eeeeea'], pots: 8, vine: 2 }],
      [8.7, 11.2, 4, '#3f62a0', 'm', ['a', '#4a4f5a'], 'b', -1, 0], [11.4, 13.7, 3, '#a9cbe0', 'f', 'g', 'b', ['NAIL · MI', 1.1, '#f2f2ee', '#1c1c1c'], 0],
      [13.9, 17.1, 3, '#eceae6', ['g', '#b9bcbe'], ['x', '#3a3632'], 'g', -1, 0], [17.3, 20.8, 3, '#d6dcc0', 'f', ['x', '#6a4a38'], 'b', ['CÔNG TY', 1.2, '#c8282f', W], 0],
      [21, 24.9, 3, '#d8c6a4', 'f', 'g', 'w', [['GIÀY THỂ THAO', 0.9, '#4a4d52', '#f08a2c', 3], ['GIÀY THỂ THAO', 2, '#2f62b8', W, 4]], 0], [25.1, 29.5, 3, '#e6dcbe', 'f', ['x', '#7a7a4a'], ['w', '#3f6fae'], ['THỜI TRANG', 1, '#eeeeea', '#2a4f9a'], 0],
      [29.7, 34.2, 3, '#ecebe6', 'f', 'g', 'b', ['THỜI TRANG', 1.2, '#f0efea', '#c8282f'], 0, { rail: ['bars', '#eeeeec'], room: 'clothes' }], [34.4, 40.2, 4, '#a9b9c9', ['g', '#8a5a4a'], ['x', '#6a4a38'], 'w', -1, 0], [40.4, 44.8, 4, '#c98a4a', 'f', 'g', 'b', ['HÀNG TIÊU DÙNG', 1.3, '#c8282f', W], 0],
    ] },
    { e: 9.4, d: 11, list: sv([
      [46.2, 50.7, 3, '#e6dcc0', 'f', 'o', 'b', ['THỜI TRANG', 0.8, '#eeeae0', '#8a2f2a'], ['s', '#3f62a8', 1.8], { room: 'clothes' }],
      // tools: a yellow and red board over the whole second storey
      [50.9, 55.4, 3, '#dca03c', 'f', 'o', 'n', [['PHỤ TÙNG MÁY', 0.9, '#d3302a', '#ffe14a', 3], ['ĐIỆN NƯỚC DÂN DỤNG', 2.3, '#f0c42c', '#b5202a', 4]], ['s', '#4f9a7a', 1.7], { room: 'goods' }],
      [55.6, 58.9, 2, '#cfdcc4', ['a', '#7a3a34'], ['a', '#3f6f56'], 'b', -1, ['s', '#8f9498', 1.5], { rail: ['posts', '#d8b84a'] }],
      // number 96: arched windows, black wrought iron
      [59.1, 62.5, 3, '#ebe6d6', 'f', ['v', '#5a4a3a'], 'f', -1, 0, { rail: ['art', '#23221f'], bal: ['r', 0.9] }],
      [62.7, 66.1, 3, '#b9c9d6', 'f', ['a', '#7a7f84'], 'b', -1, 0, { rail: ['bars', '#f0f0ec'] }],
      [66.3, 71.2, 3, '#e0d3b4', 'f', ['a', '#6a6460'], 'b', -1, ['s', '#4f9a7a', 1.7], { rail: ['art', '#c9ccce'] }],
    ]) },
    // two low shops, the white villa with its grey roof behind them
    { e: 9.4, d: 7, list: sv([[71.4, 76.6, 1, '#8f8a80', ['c', '#9a4438'], 'o', 'n', [['THỜI TRANG', 0.8, '#1c1c1e', '#f0f0ee', 2.8], ['THỜI TRANG', 0.8, '#a9c6d8', '#2a4f8a', 3.6]], '#5f6a4a', { room: 'clothes' }], [76.8, 80.5, 1, '#8f8a80', ['c', '#9a4438'], ['f', '#8a8f92'], 'n', -1, 0]]) },
    { e: 25.5, d: 9, list: sv([[74.6, 82.2, 4, '#efeee8', ['k', '#5a5f66'], 'd', 'c', -1, 0]]) },
    // the milk shop: blue sheet over the whole front
    { e: 9.4, d: 11, list: sv([
      [86.5, 92.2, 3, '#23479a', 'f', ['g', '#23479a'], ['m', '#23479a'], ['SỮA BỘT · BỈM', 2.4, '#23479a', W, 3.2], 0, { flank: ['p', '#d9ccaa'] }],
      [92.4, 95.8, 3, '#dcd2b8', 'f', 'o', ['w', '#6a6f72'], ['TRÁI CÂY TƯƠI', 2, '#d3202a', '#ffe14a'], 0, { room: 'market' }],
      [96, 99.2, 3, '#6f8496', 'f', ['x', '#d8d2bc'], ['gl', '#4a3a30'], -1, 0],
    ]) },
    // (beside the lane: less deep than in reality)
    { e: 9.2, d: 6, list: sv([[103.8, 108.9, 2, '#e3b95a', 'm', ['a', '#5a5650'], 'w', -1, 0, { low: '#e6dcc0', rail: ['posts', '#b5653f'] }]]) },
    { e: 9.2, d: 11, list: sv([
      [115.5, 121.4, 3, '#cfd2d0', 'f', ['a', '#3f7a5a'], 'b', -1, 0, { rail: ['wall', '#c0564a'] }],
      [124.1, 126.7, 3, '#4fa9a4', 'f', ['a', '#cbbf9e'], 'b', -1, 0, { rail: ['posts', '#d8a8a0'] }],
      [126.9, 129.8, 3, '#e3cf94', 'f', ['g', '#b98a4a'], 'b', ['XUẤT KHẨU LAO ĐỘNG', 1, '#eef0ee', '#e0662c'], 0, { rail: ['posts', '#c9bfa0'], vine: 2 }],
    ]) },
    { e: 8.8, d: 11, list: sv([
      [130, 135.4, 2, '#5a3a36', ['c', '#6a5a4c'], ['a', '#4a4644'], 'b', ['VĂN PHÒNG PHẨM', 1.2, '#e8c23a', '#c8282f'], 0, { rail: ['bars', '#3a3634'] }],
      [135.6, 139.9, 3, '#e6cf98', 'f', ['x', '#7f8a90'], 'w', [['ĐIỆN LẠNH · MÁY GIẶT', 0.5, '#e8c23a', '#1f3f9a', 2.9], ['ĐIỆN LẠNH · MÁY GIẶT', 2, '#2f6fc0', W, 3.4]], 0],
      [140.1, 146.3, 3, '#dfd0ae', 'f', ['a', '#5a5046'], 'b', ['ĐẠI LÝ TẠP HÓA', 0.6, '#e8c23a', '#1f2f6a', 2.8], ['s', '#23407f', 2], { rail: ['posts', '#e0d2ae'] }],
    ]) },
    // a row of three one-storey houses with the same roof terrace, a white house behind it
    { e: 8.7, d: 6.6, list: sv([
      [147.5, 150.7, 1, '#e9e4d4', 'f', ['a', '#7f827f'], 'n', -1, 0, { top: ['bars', '#eceae4'], pots: 6 }], [150.9, 154, 1, '#e9e4d4', 'f', ['a', '#7f827f'], 'n', -1, 0, { top: ['bars', '#eceae4'], pots: 6 }], [154.2, 157.2, 1, '#e3d9b8', 'f', ['a', '#c9b26a'], 'n', -1, 0, { top: ['bars', '#eceae4'] }],
    ]) },
    { e: 15.5, d: 6, list: sv([[148, 156.8, 2, '#eeeeea', 'f', 'd', 'b', -1, 0]]) },
    { e: 8.6, d: 10, list: sv([
      [157.4, 161.1, 3, '#eceae6', ['g', '#8a8f92'], 'g', 'b', ['CẮT TÓC NAM NỮ', 1.7, '#1a1a1c', '#e8c86a'], 0, { room: 'salon' }],
      [161.3, 166, 1, '#7a5a8a', 'f', ['a', '#5f6468'], 'n', [['BÁNH MÌ · XÔI NÓNG', 0.9, '#3f9a4a', '#ffe14a', 3, 0, 0.5], ['ĐỒ GIA DỤNG', 0.9, '#e8c23a', '#c8282f', 3, 0.5, 1]], ['s', '#6f8aa4', 1.8]],
      [167.1, 170.1, 2, '#c9a452', 'f', 'o', 'w', -1, '#8a8f92', { room: 'eatery' }],
      [170.3, 175.7, 2, '#d8d4c4', 'f', ['a', '#5a5a56'], 'b', -1, 0, { rail: ['bars', '#6a6a66'] }],
      [175.9, 179.5, 3, '#e3d8bc', 'f', ['x', '#d8d2bc'], 'w', ['BÚN · PHỞ · CHÁO', 1.1, '#241c2c', '#d88af0'], 0],
      [182.2, 185.8, 4, '#eceae6', 'f', ['x', '#6a4a38'], 'b', [['ĐIỆN MÁY', 0.8, '#e8c23a', '#7a2a8a', 3], ['ĐIỆN MÁY', 1.4, '#f0f0ec', '#d3202a', 3.9]], BL],
      [186, 188.6, 4, '#ecebe8', 'f', ['x', '#8f9498'], ['g', '#3f6fae'], ['ĐIỆN MÁY', 1, '#f0f0ee', '#2a4fa0'], 0],
      [188.8, 191.5, 4, '#e0b95a', 'f', 'o', 'b', -1, ['s', '#8f949a', 1.7], { rail: ['posts', '#ecdcae'], bal: ['r', 0.9], room: 'clothes' }],
      // low old houses under one brown tiled roof
      [191.8, 195.6, 1, '#e6e2d6', ['a', '#6a4638'], ['f', '#8a8f92'], 'n', -1, 0], [195.8, 200.3, 1, '#cfae5a', ['a', '#6a4638'], ['a', '#d0a83a'], 'n', -1, 0],
      // red supermarket, sheet three storeys high
      [200.6, 206.9, 3, '#d3202a', 'f', ['g', '#d3202a'], ['m', '#d3202a'], ['SIÊU THỊ MINI', 1.6, '#d3202a', W, 3.2], '#c8282f'],
      [207.1, 210, 3, '#c9ccca', 'f', ['u', '#8a8f92'], 'b', ['TRÀ SỮA', 1, '#d3202a', '#ffe9a8'], 0, { rail: ['bars', '#23221f'] }],
      [210.2, 213.9, 3, '#e6dcc0', 'f', ['a', '#5a5650'], 'b', -1, ['s', '#2f7a9a', 1.8], { ac: 2 }],
      [215.8, 218.6, 4, '#e3d8b8', 'f', ['a', '#6a6460'], 'b', -1, ['s', '#2a4fae', 1.8]],
      // a house being rebuilt, all in dark cloth
      [218.9, 226, 4, '#1f2636', 'f', 'n', ['m', '#222a3c'], -1, 0],
      [226.6, 229.6, 2, '#e6dcc0', 'f', ['a', '#6a5a50'], 'l', ['CAFÉ GÓC PHỐ', 0.9, '#e0b83a', '#5a2a1c'], 0], [229.8, 233, 1, '#efeeea', 'f', 'g', 'n', ['TIỆM BÁNH NGỌT', 1.4, '#1c1b1a', '#f0c83a'], 0],
      [233.2, 236.8, 4, '#6a4a3c', 'f', ['a', '#5a5a5a'], 'b', -1, ['s', '#2f5fae', 1.7], { rail: ['art', '#2a2826'], bal: ['r', 0.9] }],
    ]) },
    { e: 15, d: 7, list: sv([[229.8, 233, 3, '#eeeeec', 'f', 'n', 'w', -1, 0]]) },
    { e: 8.4, d: 10, list: sv([
      [237, 240.5, 3, '#e2c28a', ['r', '#7f8a90'], ['g', '#8a5a34'], 'b', -1, 0, { rail: ['bars', '#d8d2c0'] }],
      [240.7, 244.4, 2, '#cfc7b0', 'f', 'o', 'b', ['SỬA XE MÁY', 0.9, '#e8c23a', '#c8282f'], BL, { room: 'garage' }],
      [244.6, 247.4, 3, '#8fb98a', 'f', 'o', ['w', '#8a4a34'], ['IN ẤN · QUẢNG CÁO', 1.2, '#e8782c', '#c8282f'], BL, { rail: ['bars', '#eeeeea'], room: 'desk' }],
    ]) },
    { e: 7.7, d: 6, list: sv([[251.5, 255.2, 4, '#e8d9a8', 'f', ['a', '#55524e'], ['c', '#d9c48a'], ['CÔNG TY', 1.9, '#c9a84a', '#7a1f26'], ['s', '#3a6fc8', 1.8]]]) },
    { e: 7.7, d: 11, list: sv([
      [255.4, 259.3, 4, '#6a463c', 'f', ['a', '#6a6460'], 'g', -1, '#9a9f9c', { rail: ['wall', '#e9e6de'] }],
      [259.5, 263.5, 3, '#c9483f', 'f', ['g', '#c8282f'], 'w', ['SỮA BỘT · BỈM', 1.5, '#1f7a4a', W], 0],
      [263.7, 267, 3, '#c98a5a', 'f', 'o', 'b', ['QUÀ TẶNG', 0.8, '#e06a9a', W], 0, { room: 'goods', rail: ['posts', '#8a5a3c'] }],
      // twins with scalloped tops
      [267.2, 270.4, 3, '#e6dcc4', 'f', ['x', '#b9b4a4'], 'b', ['NAIL · MI', 1.3, '#d9c9a8', '#5a3a2a'], 0], [270.6, 273.9, 3, '#e6dcc4', 'f', ['g', '#e0762c'], 'b', [['CẮT TÓC NAM NỮ', 0.9, '#8a8d90', W, 3], ['THẨM MỸ · SPA', 0.9, '#e58ab0', W, 3.9]], 0],
      [274.1, 276.9, 3, '#b56a3a', 'f', ['w', '#5a3524'], 'b', -1, 0, { rail: ['art', '#23221f'] }],
      [277.1, 280.1, 1, '#e59ab4', 'f', ['x', '#e6c23a'], 'n', ['QUÀ TẶNG', 1.1, '#f0a8c4', '#6a2a8a'], 0],
      [281.7, 287, 1, '#e6dcb8', ['c', '#4f8a66'], 'h', 'n', -1, 0], [287.2, 289.8, 1, '#b9b2a0', 'm', 'o', 'n', -1, BL, { room: 'market' }], [290, 294.4, 1, '#c9bc98', ['a', '#7a4a3a'], ['a', '#6a6a62'], 'n', -1, 0],
      [294.6, 301, 2, '#ecebe6', 'f', ['a', '#c9cccd'], ['w', '#3f7a5a'], -1, '#e0bc3a', { rail: ['bars', '#8f9498'] }],
      [301.2, 304.7, 4, '#c9964a', 'f', ['a', '#6a5a3a'], 'b', ['NHÀ THUỐC TÂM AN', 0.8, '#2f8f9a', W], 0, { rail: ['posts', '#e0b56a'], bal: ['r', 0.9] }],
      [304.9, 308.4, 3, '#a9503f', 'f', ['g', '#2f8a5a'], 'w', [['NHÀ THUỐC TÂM AN', 0.9, '#1f8a4a', W, 3], ['NHÀ THUỐC TÂM AN', 2.2, '#7f9a94', W, 4.4]], 0],
    ]) },
    { e: 7.2, d: 11, list: sv([
      [309.9, 314.3, 2, '#e9e4d6', ['g', '#8a5a48'], 'o', 'b', -1, ['s', '#5f7fa4', 1.9], { rail: ['posts', '#eae4d2'], bal: ['r', 1], room: 'goods' }], [314.5, 318.5, 2, '#c3d6b8', ['g', '#8a5a48'], 'o', 'b', ['HÀNG TIÊU DÙNG', 0.8, '#e8c23a', '#c8282f'], BL, { room: 'goods' }],
      [318.7, 323, 5, '#8a8078', 'f', ['x', '#7f7a4a'], ['b', '#a97a4a'], ['BÁNH SINH NHẬT', 1.3, '#3a2a22', '#e8c86a'], 0, { rail: 'glass', low: '#c9a84a' }],
      [323.2, 325.6, 3, '#d9d4c6', 'f', 'd', 'w', -1, 0, { back: 1.5 }], [325.8, 329.4, 3, '#dfe4e8', 'f', 'g', 'n', [['NHÀ THUỐC TÂM AN', 0.8, '#2a5fc0', W, 3], ['NHÀ THUỐC TÂM AN', 2, '#eef1f4', '#1f4fb0', 3.9]], 0],
      [329.6, 333, 3, '#dba04a', 'f', ['a', '#5a5046'], 'b', -1, BL, { rail: ['posts', '#ecc98a'] }],
      // the big pharmacy: a blue front over three storeys, a pink stripe
      [333.2, 340.6, 3, '#1f4fae', 'f', ['g', '#1f3f8a'], ['m', '#1f4fae'], [['NHÀ THUỐC TÂM AN', 0.8, '#e8527a', '#ffe9c8', 3], ['NHÀ THUỐC TÂM AN', 2.4, '#1f4fae', W, 4]], 0],
      [342, 347.4, 3, '#b9cad6', 'f', ['g', '#c8282f'], 'w', ['SIÊU THỊ MINI', 1.4, '#d3202a', W], 0],
      [347.6, 354, 5, '#8fa4b4', 'f', ['x', '#6a4a38'], 'g', ['ĐẠI LÝ TẠP HÓA', 1.5, '#e8c23a', '#c8282f'], ['s', '#4a7fc8', 1.8]],
      [354.2, 357.5, 1, '#a89c84', ['a', '#6a4a3c'], 'o', 'n', -1, '#3f62a8', { room: 'clothes' }], [357.7, 361.5, 4, '#e58aa8', 'f', ['g', '#e0608a'], 'g', ['BÁNH SINH NHẬT', 1.4, '#e0588a', W], 0, { flank: ['p', '#e58aa8'] }],
    ]) },
    // behind the market gate: what the passenger's pictures show, in metres of the map
    { e: 7.8, d: 11, list: [
      [385.9, 388.3, 1, '#c9bf9e', 'm', ['s', '#c9bf9e'], 'n', -1, 0], [388.5, 393.9, 2, '#cfc6b4', 'f', 'o', 'b', ['QUẦN ÁO TRẺ EM', 0.8, '#e8c23a', '#1f3f8a', 2.7], ['s', '#7f93a8', 2.2], { room: 'goods' }],
      [394.1, 396.8, 4, '#a9a89f', 'f', 'o', 'n', [['ĐỒ GIA DỤNG', 0.8, '#e8c23a', '#1f3f8a', 2.7], ['ĐỒ GIA DỤNG', 1.9, '#2f8a5a', W, 4.3], ['ĐỒ GIA DỤNG', 1.9, '#2f8a5a', W, 7.2]], ['s', '#7f93a8', 2.2], { room: 'goods' }],
      [397, 404.3, 4, '#dc9a4a', 'f', 'o', ['c', '#ecb878'], [['CÔNG TY', 2, '#3f7fc8', W, 7.4, 0.1, 0.75]], '#cfc8ba', { rail: ['posts', '#ecb878'], room: 'eatery' }],
      [404.5, 408.4, 3, '#dccbb0', 'f', 'g', 'b', ['LOA · ÂM THANH', 0.8, '#e8c23a', '#1f3f8a', 2.7], ['s', '#7f93a8', 2.2], { rail: ['bars', '#23221f'] }], [408.6, 412.7, 2, '#e8b48a', 'f', 'g', 'w', ['QUÁN ĂN VẶT', 0.8, '#e8c23a', '#c8282f', 2.7], ['s', '#7f93a8', 2.2], { ac: 2 }],
      // fruit shop under a tower with battlements and an onion dome (boxes below)
      [413, 418.7, 3, '#e3d6ac', 'f', 'g', 'c', ['TRÁI CÂY TƯƠI', 1.8, '#1f6a4a', W], ['s', '#5f7fa4', 1.7]],
      // stone and blue glass, a showroom below
      [439.6, 447.4, 5, '#c9b48c', 'f', ['g', '#8a7a64'], ['g', '#2f62b8'], -1, '#a8503a'],
      [448, 452.7, 3, '#d8a498', ['g', '#c99088'], 'g', 'b', [['NHÀ THUỐC TÂM AN', 0.7, '#8fb0c8', W, 3], ['NHÀ THUỐC TÂM AN', 1.4, '#eef2f4', '#1f5fb0', 3.8]], 0, { rail: ['posts', '#ead4cc'] }],
      [454.2, 460.8, 4, '#d9d8d0', 'f', 'g', 'b', ['QUẦN ÁO TRẺ EM', 1.8, '#f2f0ea', '#e0a52a'], 0, { room: 'clothes', rail: ['wall', '#cfcdc4'] }],
      [461, 465.2, 1, '#8a9a7a', 'f', 'o', 'n', ['TRÁI CÂY TƯƠI', 1.4, '#2f9a4a', W], '#4a6a8a', { room: 'market' }],
      [465.4, 470.6, 3, '#e3d3a0', 'f', 'g', 'b', ['HÀNG TIÊU DÙNG', 1.2, '#c8282f', W], 0, 1],
    ] },
    // in the yard behind the wide gate: long house of three storeys under red tiles
    { e: 44, d: 10, list: [[416, 440, 3, '#e3c98a', ['h', '#a8443c'], 'w', 'w', -1, 0]] },

    // RIGHT
    { e: -6.3, d: 9, list: sv([
      // white corner house, windows to the park, a showroom below
      [97.6, 103.9, 5, '#efeeea', 'f', ['g', '#5a4030'], 'c', ['ĐỒ GỖ · NỘI THẤT', 0.9, '#4a3428', '#ecdcb8'], 0, { flank: ['w', '#efeeea'] }],
      [104.1, 107, 3, '#cfd2d0', ['g', '#8a4a3c'], 'o', 'b', ['TRÁI CÂY TƯƠI', 1.3, '#2f9a4a', W], 0, { rail: ['bars', '#e0762c'], room: 'market' }],
      [107.2, 110, 5, '#e8b896', 'f', 'g', ['s', '#6a4030'], -1, '#8f9498'],
      [110.2, 115, 4, '#efeeec', 'f', ['x', '#3a3a3c'], 'b', -1, GR, { rail: ['bars', '#23221f'], bal: ['s', 1.1] }],
      [115.2, 119.5, 3, '#e2d6b4', ['c', '#4f8a66'], ['a', '#5a5a56'], 'b', -1, 0, { rail: ['art', '#3f7a56'], bal: ['r', 0.9], low: '#a8503f' }],
      [119.7, 124, 4, '#eeeeec', 'f', ['u', '#8a8f92'], 'g', ['RÈM CỬA', 1.4, '#6f8a9c', W], 0],
      [124.2, 127.6, 3, '#e6d8b2', 'f', 'o', 'b', ['VẢI · MAY ĐO', 1.1, '#e8c23a', '#c8282f'], GR, { rail: ['bars', '#c9a03a'], room: 'clothes' }],
      [128, 133.5, 3, '#ddd0b0', 'f', 'g', 'b', ['CAFÉ GÓC PHỐ', 1, '#d8c49a', '#5a3524'], '#cdb98a', { rail: 'glass', pots: 8, room: 'cafe' }],
      [133.7, 137.9, 3, '#d9cfb8', 'f', ['a', '#5a5a56'], 'b', ['LỚP HỌC THÊM', 1, '#f0f0ec', '#2a4f9a'], 0],
      [138.1, 141.5, 4, '#3f7fb8', 'f', 'g', 'w', [['GAS · MÁY LỌC NƯỚC', 1.9, '#eef2f4', '#1f62b8']], 0],
      [141.7, 144.2, 4, '#8a6248', 'f', ['a', '#5a4a40'], 'b', -1, 0, { rail: ['bars', '#6a6a66'], vine: 3 }],
      [144.4, 148.3, 2, '#e5a4a4', 'f', ['a', '#6a5a50'], 'b', ['BÁNH TẺ SƠN TÂY', 1, '#e8c23a', '#c8282f'], 0, { rail: ['posts', '#e0cfa8'] }],
      [148.5, 151.2, 4, '#cfcabc', 'f', 'g', 'b', [['SÂM · YẾN SÀO', 0.8, '#c8282f', '#ffe14a', 3], ['SÂM · YẾN SÀO', 1.2, '#d3302a', W, 4]], 0, { rail: ['bars', '#8f9498'] }],
      [151.4, 154.2, 3, '#e6dcc0', ['g', '#a83a34'], ['a', '#6a6460'], 'b', ['NAIL · MI', 1, '#ddd0b0', '#5a3524'], 0, { rail: ['posts', '#ecdfbe'] }],
      [154.4, 157.7, 2, '#7a3a34', ['c', '#8a3a34'], ['x', '#d8cdb0'], 'b', -1, 0, { rail: ['art', '#b9bcbe'], bal: ['r', 1] }],
      [157.9, 160.8, 2, '#bcd4ae', 'm', ['a', '#5f6a62'], 'b', -1, 0, { rail: ['art', '#6a7a6a'], bal: ['r', 0.9] }],
      // old yellow concrete house, a laundry in its side part
      [161, 164.9, 2, '#d3b05a', 'f', ['a', '#5a5a56'], 'q', -1, ['s', '#4a6fb8', 1.8]], [165.1, 168, 2, '#d3b05a', 'f', ['a', '#5a5a56'], 'q', ['GIẶT LÀ', 0.8, '#f0f0ec', '#2a4f9a'], 0],
    ]) },
    // point 17 of the owner's list: mother and baby shop, one orange-red board over its whole width, on thin posts
    { e: -6.1, d: 11, list: sv([[168.2, 182.3, 1, '#e8521f', 'f', 'o', 'n', ['MẸ VÀ BÉ', 2.7, '#ec5420', W, 3.05, 0, 1], 0, { room: 'goods', h: [3.1, 3] }]]) },
    { e: -19, d: 8, list: sv([[170.5, 181, 2, '#cbb898', ['a', '#7a3a30'], 'n', 'w', -1, 0]]) },
    { e: -6.3, d: 10, list: sv([
      [184.5, 189.4, 3, '#a9cbe0', ['g', '#a83a34'], 'o', 'b', [['XE ĐẠP THỂ THAO', 0.8, '#e8c23a', '#c8282f', 3], ['XE ĐẠP THỂ THAO', 1.2, '#f0f0ec', '#1c1c1e', 3.9]], '#3a6fc0', { room: 'goods' }],
      [189.8, 193.2, 2, '#8fa4b4', 'f', ['x', '#d8cdb0'], 'b', ['CẮT TÓC NAM NỮ', 1.2, '#1c1c1e', W], 0, { rail: 'glass' }],
      [193.4, 196.4, 2, '#e0c47a', 'f', 'o', 'b', ['TRÀ SỮA · NƯỚC ÉP', 1, '#e8c23a', '#8a2a1c'], 0, { rail: ['posts', '#d8b04a'], room: 'cafe' }],
      [196.6, 199.5, 3, '#b59a7a', ['g', '#7a4a38'], ['a', '#5a5046'], ['w', '#5a3524'], -1, 0],
      [199.7, 203.7, 4, '#a9a79f', 'f', 'g', 'w', [['ĐIỆN MÁY', 1.2, '#1f5fc0', W, 3], ['ĐIỆN MÁY', 1.4, '#eeeeec', '#eeeeec', 4.3]], 0],
      [203.9, 206.1, 2, '#e3d5ac', 'f', ['x', '#6a4a38'], 'b', -1, ['s', '#b9bcbe', 1.8], { rail: ['posts', '#d8b04a'] }], [206.3, 208.5, 3, '#e3d5ac', ['g', '#8a5a48'], ['a', '#6a6460'], 'b', -1, ['s', '#b9bcbe', 1.8], { rail: ['posts', '#d8b04a'] }],
      [208.7, 211.5, 3, '#ddc9a4', 'f', 'o', 'b', ['GIẶT LÀ', 1.2, '#d3302a', W], ['s', '#3f8f94', 1.8], { room: 'laundry' }],
      [211.7, 214.5, 4, '#bcd4b4', 'f', ['c', '#e0d2a8'], 'b', -1, 0, { rail: ['posts', '#dfe8d4'] }],
    ]) },
    { e: -7, d: 10, list: sv([
      [214.8, 217.3, 1, '#9a5a44', 'm', ['s', '#8a7a6a'], 'n', -1, 0],
      [218.5, 222.4, 2, '#eceae6', 'f', ['a', '#5a5a56'], 'b', ['BÚN · PHỞ · CHÁO', 0.8, '#e8a82c', '#c8282f'], ['s', '#5f7f9a', 1.7], { rail: ['bars', '#23221f'] }],
      [222.6, 228, 4, '#b9bccc', 'f', 'o', 'b', [['TRÁI CÂY TƯƠI', 0.7, '#1f9a4a', W, 2.7], ['TRÁI CÂY TƯƠI', 1.2, '#1f9a4a', W, 4.3]], ['s', '#3f5fae', 1.6], { room: 'market', pots: 6, flank: ['w', '#d8dce0'] }],
      [230.5, 234.6, 3, '#d3e0da', ['r', '#a9b0b4'], ['x', '#b9b8ae'], 'g', ['NHÀ THUỐC TÂM AN', 0.9, '#e6e9f0', '#2a3a8a'], 0, { flank: ['p', '#c4ccc8'] }],
      [234.8, 238.8, 1, '#8a9a94', ['c', '#8f9a94'], ['w', '#9a3a28'], 'n', -1, 0],
      [239, 242.6, 5, '#c9a8a0', ['g', '#c0a098'], ['a', '#8a6a4a'], 'b', -1, 0, { rail: ['posts', '#d9c4bc'] }],
      [242.8, 246.4, 3, '#a9c4a4', ['g', '#5f8f78'], ['a', '#7f9a88'], 'b', -1, 0, { rail: ['posts', '#c4d4b8'] }],
      [247.8, 253.4, 2, '#cbb282', 'f', 'o', 'b', [['ĐIỆN NƯỚC DÂN DỤNG', 0.5, '#e8b52c', '#23204a', 3], ['ĐIỆN NƯỚC DÂN DỤNG', 2, '#d3202a', W, 3.7, 0.05, 0.62]], 0, { room: 'goods' }],
    ]) },
    { e: -7.8, d: 10, list: sv([
      // two bays, two white gables over the balcony
      [253.6, 257.2, 2, '#e9e3cf', 'f', 'o', 'b', -1, ['s', '#3f62b8', 2.2], { rail: ['bars', '#6a4630'], low: '#d98a3a', room: 'garage' }], [257.2, 260.9, 2, '#e9e3cf', 'f', 'o', 'b', -1, ['s', '#3f62b8', 2.2], { rail: ['bars', '#6a4630'], low: '#d98a3a', room: 'garage' }],
      [261.7, 266.4, 4, '#cfcac4', 'f', 'o', ['gb', '#d9a690'], ['HÀNG TIÊU DÙNG', 0.6, '#e8b52c', '#c8282f', 2.6], ['s', '#3a6fc8', 2.2], { room: 'goods' }],
      [266.6, 271.5, 5, '#ecebe8', 'f', 'o', ['b', '#262c40'], ['ĐẠI LÝ TẠP HÓA', 0.6, '#e8b52c', '#1f2f7a', 2.6], ['s', '#2f55b0', 2.2], { rail: ['art', '#3a4250'], room: 'goods' }],
      [271.7, 273.9, 4, '#b9d6c0', 'f', ['a', '#8a6a5a'], ['b', '#8a3f30'], -1, ['s', '#2f55c0', 1.6], { rail: ['art', '#cfe0d0'], bal: ['r', 1] }],
      [274.1, 277.4, 1, '#c4c2b8', ['c', '#4f7a66'], 'o', 'n', ['QUÁN ĂN', 1.4, '#e8b01c', '#c8282f'], 0],
      [277.6, 282, 4, '#b5763f', 'f', 'o', 'b', [['PHỤ TÙNG MÁY', 1.2, '#b9ccca', '#c8282f', 3.4], ['PHỤ TÙNG MÁY', 1, '#2a2a2c', '#e8483a', 4.6, 0, 0.5]], '#7f8488', { rail: ['posts', '#d99a5a'], room: 'goods' }],
      [292.9, 296, 1, '#dba84a', 'f', 'n', 'n', -1, 0],
    ]) },
    // primary school behind its gate: seen only through the gate
    { e: -27, d: 9, list: sv([[281, 295, 2, '#e6cf8a', ['h', '#a8543c'], 'w', 'w', -1, 0, 1]]) },
    // public office of three storeys: two wings, a middle with open galleries
    { e: -18.8, d: 14, list: sv([[295.6, 304, 3, '#efe5c6', 'f', 'n', ['s', '#5a2a24'], -1, 0, { flank: ['p', '#efe5c6'] }], [320.4, 330.4, 3, '#efe5c6', 'f', 'n', ['s', '#5a2a24'], -1, 0, { flank: ['p', '#efe5c6'] }]]) },
    { e: -22.5, d: 10, list: sv([[304.2, 320.2, 3, '#eadfbe', 'f', ['g', '#6a4030'], 'b', -1, 0, { rail: ['wall', '#efe8d0'], top: ['wall', '#efe8d0'] }]]) },
    { e: -9.8, d: 4, list: sv([[332.6, 336, 1, '#e0a94a', 'f', 'g', 'n', -1, 0]]) },
    { e: -7.3, d: 10, list: sv([
      [338.4, 340.6, 1, '#4a4644', ['c', '#3f6a5a'], ['f', '#d9d6cc'], 'n', -1, ['s', '#6a7a8a', 1.2]],
      [340.8, 344.9, 4, '#5a5452', 'f', ['x', '#d3c69a'], 'b', ['ĐẠI LÝ TẠP HÓA', 1.1, '#d3202a', '#ffd93b'], ['s', '#5a6a80', 1.9], { rail: ['bars', '#a9adb0'], bal: ['s', 1.1] }],
      [345.1, 348.9, 3, '#cfc8b4', 'f', 'g', 'b', ['THỰC PHẨM SẠCH', 1.2, '#eceae4', '#d3303a'], ['s', '#3a5fc0', 1.7], { ac: 2, rail: ['wall', '#bdb7a4'] }],
      [349.1, 353.7, 4, '#c4dccb', ['r', '#7f8488'], ['a', '#6a5a50'], 'b', -1, ['s', '#4f6aa8', 2], { rail: ['art', '#6a7a70'] }],
      // old corner house, grey balusters and green shutters
      [353.9, 359, 2, '#bdb39c', 'f', ['a', '#8a9a5a'], ['s', '#4f7a72'], -1, 0, { rail: ['posts', '#a89f8c'], top: ['posts', '#a89f8c'], low: '#a08a6c', flank: ['w', '#b3a78e'] }],
    ]) },
    { e: -7, d: 10, list: [
      [369, 373.8, 3, '#e8c264', 'f', 'o', ['s', '#7a2430'], ['THỰC PHẨM SẠCH', 0.8, '#f0dc3a', '#d3202a', 2.8], ['s', '#3f5f9a', 2.2], { rail: ['posts', '#ecd48a'], top: ['posts', '#ecd48a'], room: 'market', flank: ['w', '#e8c264'] }],
      [374, 379.8, 1, '#8f877a', ['a', '#5a4a42'], 'o', 'n', ['ĐẠI LÝ TẠP HÓA', 0.6, '#e8c23a', '#c8282f', 2.6], ['s', '#6a7f98', 2.2], { room: 'market' }], [380, 385.8, 1, '#8f877a', 'f', 'o', 'n', ['HÀNG TIÊU DÙNG', 0.6, '#e8c23a', '#c8282f', 2.6], ['s', '#6a7f98', 2.2], { room: 'goods' }],
      [386.2, 392, 2, '#c4a04a', 'f', 'o', 'b', ['TRÁI CÂY TƯƠI', 0.6, '#e8c23a', '#c8282f', 2.6], ['s', '#6a7f98', 2.2], { rail: ['bars', '#3a3634'], room: 'market' }],
    ] },
    // market halls: four cream gables with a blue edge, open halls under grey sheet between them
    { e: -9, d: 26, list: [[394, 402, 1, '#e8d6b0', ['g', '#4a6f9a'], 'n', 'n', -1, 0, { h: [4.2, 3], gab: ['#e8d6b0', 1] }], [406, 414, 1, '#e8d6b0', ['g', '#4a6f9a'], 'n', 'n', ['THỰC PHẨM SẠCH', 1.5, '#2f8f5a', '#ffe9a8', 3.6, 0.3, 1], 0, { h: [4.2, 3], gab: ['#e8d6b0', 1] }], [417.3, 425.3, 1, '#e8d6b0', ['g', '#4a6f9a'], 'n', 'n', -1, 0, { h: [4.2, 3], gab: ['#e8d6b0', 1] }], [430, 438, 1, '#e8d6b0', ['g', '#4a6f9a'], 'n', 'n', -1, 0, { h: [4.2, 3], gab: ['#e8d6b0', 1] }]] },
    // low shops with blue cloth between the kindergarten and the ward police
    { e: -6.4, d: 9, list: [[459.4, 462.8, 1, '#b9aa8a', 'f', 'o', 'n', -1, '#4a7fb8', { room: 'eatery' }]] },
  ],
  known: [
    [450.3, -1, 2, '#ead7a8', ['h', '#b5463a'], 'w', ['w', '#b5463a'], -1, 0],
    [481.5, -1, 3, '#cfc3a4', 'f', 'g', 'b', ['HÀNG TIÊU DÙNG', 1.1, '#2f7fc0', W], 0, 1],
    [474.6, 1, 2, '#d8cba8', 'f', 'g', 'b', ['THỜI TRANG', 1.2, '#d3302a', W], 0, 1], [478.7, 1, 3, '#dfe0d8', 'f', 'g', 'b', ['ĐIỆN THOẠI · PHỤ KIỆN', 1.2, '#2a5fc0', W], 0, 1], [483, 1, 3, '#e3cf98', 'f', ['a', '#5a5a56'], 'b', -1, ['s', '#3a5fae', 1.6], 1], [490.8, 1, 3, '#d9b98a', 'f', 'o', 'b', ['QUÁN ĂN', 1.1, '#e0762c', W], 0, 1],
    [496.2, 1, 4, '#a9b4bc', 'f', 'g', 'w', ['HÀNG TIÊU DÙNG', 1.1, '#3f7fc0', W], '#4a7fb8', { flank: ['w', '#a9b4bc'] }],
  ],
  boxes: [
    // left: two gates to the villa, bronze between brown stone pillars
    ...[[79.3, 80.7, 2.6], [81.1, 84.7, 3.4]].flatMap(([a, b, h]) => [[a, 9.3, 0.22, 0.22, 0, h, '#7a5a44', 1], [b, 9.3, 0.22, 0.22, 0, h, '#7a5a44', 1], [(a + b) / 2, 9.35, (b - a) / 2 - 0.2, 0.05, 0.1, h - 0.3, '#8a6f34', 1], [(a + b) / 2, 9.28, (b - a) / 2 - 0.5, 0.03, 0.6, h - 0.8, '#b0924a', 0]]),
    // the plot behind a red and a green sheet, the garden gap beside number 84
    [108.7, 9.1, 1.6, 0.06, 0, 2.3, '#b5403a', 1], [111.8, 9.1, 1.6, 0.06, 0, 2.3, '#3f8a5a', 1], ...wall(119.9, 122, 9.1, 2.1, '#b9b8b0', '#8a8a84'),
    // red cloths over the mouth of Ngõ 6
    [98.2, 9, 1.9, 0.04, 4.3, 5, '#c8282f', 0],
    // low sheet fence before the house in dark cloth
    [219.6, 7.3, 3.4, 0.06, 0, 1.5, '#c9b98a', 1],
    // posts under the board of the mother and baby shop, its white steps, the orange board at its side, red pennants
    ...[167.5,172.1,176.9,181.5].map(s => [s, -6.02, 0.06, 0.06, 0, 3.1, '#a9adb0', 1]), [174.5, -5.95, 7, 0.02, 2.82, 3.05, '#d3202a', 0], [181.9, -6.2, 0.1, 0.5, 0, 3, '#ec7a2c', 0],
    // the gate of the primary school: two openings under one flat beam
    ...[[278.2, 0.9], [284.8, 0.45], [287.5, 0.6]].map(([s, h]) => [s, -8, h, 0.5, 0, 6.1, '#e6e6e2', 1]), [282.9, -8.1, 5.4, 0.9, 6.1, 6.6, '#cfcfca', 0], [281.3, -7.5, 2.7, 0.06, 5.2, 6.05, '#23408f', 0], ...bars(279.2, 284.3, -8, 3, '#aab2b6'), [281, -7.92, 0.5, 0.03, 1.5, 2.1, '#d3303a', 0], [283, -7.92, 0.45, 0.03, 1.1, 2.3, '#2a62c0', 0], [283, -17, 5, 6, 4.4, 4.5, '#3fa898', 0],
    ...wall(288.3, 291.5, -7.6, 1.9, '#e4e2da', '#c9c6bc'), [289.9, -7.42, 1.3, 0.03, 0.5, 1.9, '#4f9a4a', 0],
    // public office: porch on white columns, blue board
    [307.8, -20.6, 5, 2, 4, 4.9, '#f2efe4', 0], [307.8, -18.56, 4.9, 0.04, 4.05, 4.85, '#1f3f9a', 0], ...[303.4, 306.3, 309.3, 312.2].map(s => [s, -18.9, 0.17, 0.17, 0, 4, '#f2f0e8', 1]), [307.8, -22.45, 0.55, 0.05, 11, 12, '#c8282f', 0],
    ...rails(291.5, 321.4, -7.6, { post: '#8a7a40', plinth: '#a05a3e', bar: '#6f6636', ph: 0.5, h: 2.4, step: 4.3, gap: 0.42, w: 0.13 }), ...rails(328.6, 333.6, -7.6, { post: '#8a7a40', plinth: '#a05a3e', bar: '#4a4632', ph: 0.5, h: 2.2, step: 2.5, gap: 0.4, w: 0.12 }),
    ...[322, 327.6].flatMap(s => [[s, -7.7, 0.38, 0.38, 0, 3.3, '#dcc48a', 1], [s, -7.7, 0.48, 0.48, 3.3, 3.5, '#b9a26a', 0], [s, -7.3, 0.2, 0.03, 2.5, 2.9, '#3f7f9a', 0]]), [326.2, -8.4, 1.4, 0.05, 0.2, 1.9, '#4a4a3a', 1], [325.9, -8.32, 1, 0.03, 0.9, 1.7, '#23308f', 0], [324.8, -7.7, 2.6, 0.04, 4.1, 4.2, '#7a3a30', 0],
    // the market lane on the left: gate with a red board between stone pillars, blue cloths on the fence, low stalls under green sheet
    ...[364.3, 369.6].map(s => [s, 7.2, 0.35, 0.35, 0, 3.4, '#8f8a80', 1]), [366.9, 7.2, 2.9, 0.08, 4.1, 5.1, '#c8282f', 0], ...[364.6, 369.3].map(s => [s, 7.2, 0.05, 0.05, 3.4, 4.2, '#6a6d70', 0]),
    [360.5, 7.4, 3.2, 0.05, 0, 2, '#7f8a90', 1], [360.5, 7.32, 3, 0.03, 0.7, 1.8, '#2f62c0', 0], ...wall(370.1, 377.6, 7.4, 1, '#d9c894', '#c4b27a'), ...canopy(371, 385.4, 8.4, 12.5, '#4f8a66', 2.8), [378.2, 9.8, 6.8, 0.6, 0, 0.8, '#8a7a64', 1], [381.6, 9.4, 3.4, 0.5, 0.8, 1.2, '#b5703a', 0],
    ...parasol(373.5, 6, '#3f62a8', '#d8d4c8', 1.3), ...parasol(382, 6, '#4a4f5a', null, 1.3),
    // battlements and onion dome of the house with the fruit shop
    [416.6, 11.5, 1.1, 1.1, 10.4, 15.6, '#e3d6ac', 1], [416.6, 11.5, 1.25, 1.25, 15.6, 16, '#d9ca9c', 0], ...[[-0.95, -0.95], [0, -0.95], [0.95, -0.95], [-0.95, 0.95], [0, 0.95], [0.95, 0.95], [-0.95, 0], [0.95, 0]].map(([a, b]) => [416.6 + a, 11.5 + b, 0.24, 0.24, 16, 16.6, '#e3d6ac', 0]),
    [418, 14, 1, 1, 10.4, 13, '#e3d6ac', 1], [418, 14, 1.15, 1.15, 13, 13.4, '#7a5a78', 0], [418, 14, 1.35, 1.35, 13.4, 14.6, '#8a6a88', 0], [418, 14, 1.05, 1.05, 14.6, 15.2, '#8a6a88', 0], [418, 14, 0.5, 0.5, 15.2, 15.7, '#8a6a88', 0], [418, 14, 0.06, 0.06, 15.7, 16.6, '#4a4a48', 0],
    // transformer house, gate of the yard: grey pillars with globe lamps, dark stone wall with gold letters, red paving
    [420.8, 6.4, 1.3, 1, 0, 0.5, '#7a3a34', 1], [420.8, 6.4, 1.15, 0.85, 0.5, 3.4, '#a9a89c', 1], [420.8, 6.4, 1.35, 1.05, 3.4, 3.6, '#8f8e84', 0], [420.8, 6.4, 0.8, 0.6, 3.6, 4.6, '#a9a89c', 0], [420.8, 5.52, 0.45, 0.03, 1.8, 2.3, '#d3482e', 0],
    ...[425.3, 430.4].flatMap(s => [[s, 7.6, 0.42, 0.42, 0, 2.3, '#77756e', 1], [s, 7.6, 0.5, 0.5, 2.3, 2.45, '#8f8d85', 0], [s, 7.6, 0.2, 0.2, 2.45, 2.85, '#f2f0ea', 4]]), [433, 7.6, 2.1, 0.2, 0, 2, '#4a4844', 1], [433, 7.38, 1.4, 0.02, 1.1, 1.5, '#c9a84a', 0], [429, 24, 9, 15, 0, 0.06, '#b5604a', 0],
    // market halls on the right: grey sheet between the gables, white fence, corrugated sheet round a plot
    ...[[402.2, 405.8, -8.2], [414.2, 417.1, -8.2], [425.5, 429.8, -8.2]].flatMap(([a, b, e]) => [[(a + b) / 2, e - 11, (b - a) / 2, 11, 3.9, 4.05, '#6f7274', 0], [(a + b) / 2, e - 7, (b - a) / 2 - 0.2, 0.1, 0, 3.8, '#3a3632', 0], [(a + b) / 2, e + 0.1, (b - a) / 2, 0.06, 3.5, 4.15, '#5f6466', 0], [(a + b) / 2, e - 3, (b - a) / 2 - 0.4, 0.7, 0, 0.8, '#8a7a5e', 1], [(a + b) / 2, e - 3, (b - a) / 2 - 0.5, 0.55, 0.8, 1.15, '#6f9a4a', 0]]),
    [418.7, -7.6, 1.4, 0.05, 0.1, 1.6, '#e07a34', 0], [421.5, -7.6, 1.2, 0.05, 0.1, 1.6, '#3f6fb8', 0], [424.2, -7.6, 1.2, 0.05, 0.1, 1.5, '#e4e2da', 0], [438.9, -7.6, 1.6, 0.05, 0, 2, '#b9aa88', 1],
    ...parasol(396.5, -6.2, '#d8cdb8', '#b9aa90', 1.4), ...parasol(400.5, -6, '#6a7a94', null, 1.4), ...parasol(405, -6.1, '#3a62b8', '#4f76c8', 1.5), ...parasol(410, -6.2, '#cfc4ac', '#a89c84', 1.5), ...parasol(415.5, -6.1, '#b9ad98', null, 1.4), ...parasol(423, -6.2, '#8a8478', '#6f6a60', 1.4), ...parasol(428, -6.1, '#c9b8a0', null, 1.4), ...parasol(376.5, -5.7, '#b9a48c', null, 1.3), ...parasol(383, -5.7, '#cfc4ae', null, 1.3), ...parasol(389, -5.7, '#7a3a5a', null, 1.4),
    // kindergarten: painted wall, white gate, blue board
    [453.4, -6.1, 5, 0.12, 0, 1.8, '#d9cfb0', 1], [454.4, -5.96, 2, 0.02, 0.4, 1.6, '#8fb88a', 0], ...bars(443.7, 447.2, -6.1, 2.1, '#e4e0d0'), [443.3, -6.1, 0.3, 0.3, 0, 2.8, '#ecebe4', 1], [447.6, -6.1, 0.3, 0.3, 0, 2.8, '#ecebe4', 1], [445.4, -6.1, 2.4, 0.08, 2.8, 3.5, '#2f5fae', 0],
    // little park between the two streets: grey balustrade with openings, lamps, transformer house
    ...[[49, 59], [62.5, 78.5], [80.6, 85]].flatMap(([a, b]) => [[(a + b) / 2, -6.5, (b - a) / 2, 0.13, 0, 0.25, '#a9a79f', 1], [(a + b) / 2, -6.5, (b - a) / 2, 0.15, 0.85, 1.02, '#b9b7ae', 1], ...Array.from({ length: Math.round((b - a) / 0.8) + 1 }, (_, i) => [a + (b - a) * i / Math.round((b - a) / 0.8), -6.5, 0.09, 0.09, 0.25, 0.85, '#b4b2a9', 0])]),
    ...globeLamp(58, -9, 3.6, '#2f4a40'), ...globeLamp(72, -12, 3.6, '#2f4a40'), ...globeLamp(86, -16, 3.6, '#2f4a40'),
    [87.6, -7.4, 1.5, 1.1, 0, 2.8, '#a4a69f', 1], [87.6, -7.4, 1.65, 1.25, 2.8, 3, '#8a8c86', 0], ...cabinet(91.2, -6.4), ...cabinet(92.6, -6.4),
    ...[88.4,98.9,145.5,181.4,191.5,216.9,231.8,271.4,292.4].flatMap(s => cabinet(s, s < 160 ? 7.4 : 6.6)), ...[166.8,203.2,268.6,356.4].flatMap(s => cabinet(s, -5.4, '#c9c6ba')), ...cabinet(448.6, 5.6),
    // the two old gables of the pair with one awning
    ...[251, 254.6].map(s => [s, -7.75, 1.7, 0.12, 6.7, 7.2, '#f0ede0', 0]),
  ],
  fence: [],
  trees: { size: 1, rows: [], gaps: [] },
  // every tree where it stands: [s, e, kind, size]
  plants: [
    ...[[86, 8, 'xoai', 1], [110.1, 6.6, 'xacu', 1.25], [124, 6.6, 'sau', 0.9], [171.4, 6.4, 'xacu', 1.25], [173.7, 6.4, 'sau', 1.15], [193.1, 6.4, 'sau', 1], [203.7, 6.2, 'sau', 1.05], [210.6, 6.2, 'sau', 1.05], [211.7, 6.8, 'hoagiay', 1.3], [220.7, 6.2, 'xacu', 1], [238.6, 6.2, 'sau', 0.8], [239.6, 6.2, 'sau', 0.75], [261.4, 5.8, 'sau', 1.05], [264.4, 5.6, 'sau', 0.6], [288.4, 5.6, 'xacu', 1.3], [310.5, 5.2, 'sau', 1.1], [319, 5.2, 'bang', 0.9], [323.4, 5.2, 'sau', 1.05], [329.4, 5.2, 'xacu', 1.2], [339, 5.2, 'sau', 1.1], [345, 5.2, 'sau', 1.05], [375.5, 6, 'banglang', 1], [386, 5.8, 'sau', 0.95], [391.5, 5.8, 'sau', 0.9]],
    [417.5, 24, 'xacu', 1.2], [423.4, 15, 'xacu', 1.3], [434, 9.6, 'phuong', 1.2], [438.4, 9.4, 'phuong', 1.1], [447, 5.6, 'sau', 1], [456.5, 5.6, 'sau', 1],
    // hedges of the yard
    ...[422.8, 424, 435.6, 436.8, 438].map(s => [s, 7.6, 'bui', 1.1]),
    // right
    ...[[51, -5.4, 'xacu', 1.25], [59.6, -5.4, 'sau', 1.2], [66.4, -5.2, 'xacu', 1.3], [73, -5.4, 'sau', 1.25], [81.4, -5.4, 'xacu', 1.2], [96.6, -5.4, 'xacu', 1.25], [106.4, -5, 'sau', 1.05], [125.7, -5, 'xacu', 1.15], [134.6, -5, 'sau', 1.05], [141, -5, 'sau', 0.6], [167.6, -4.9, 'sau', 0.6], [176.7, -4.9, 'sau', 0.7], [188.5, -4.9, 'sau', 0.95], [213.3, -5.2, 'sau', 0.55], [221, -5.2, 'sau', 0.6], [235.4, -5.4, 'sau', 0.75], [243.4, -5.6, 'sau', 1.05], [250.6, -5.8, 'xacu', 1.2], [257, -5.8, 'sau', 1.1], [261.2, -5.8, 'sau', 0.95], [278.6, -5.6, 'xacu', 1.1], [288.8, -5.8, 'phuong', 1.1], [293.8, -6, 'sau', 1.1], [294.8, -9.5, 'bui', 1.8], [334.6, -5.4, 'xacu', 1.25], [343.2, -5.4, 'sau', 1.15], [346.2, -5.4, 'sau', 1], [356, -5.6, 'sau', 1], [368.6, -5.4, 'sau', 1.15], [375.4, -5.4, 'sau', 0.95], [381.6, -5.4, 'xacu', 1.25], [393.4, -5.8, 'xoai', 1.15], [431.8, -6, 'xoai', 0.95], [448.4, -5, 'phuong', 0.85], [457.4, -5, 'xacu', 1.3], [466, -5, 'sau', 1.1], [473, -5, 'sau', 1.05]],
    // in the park
    [57, -10.5, 'xacu', 1.2], [68, -12.5, 'sau', 1.1], [77, -15, 'xacu', 1.2], [84.6, -11, 'sau', 1], ...[[54, -9.4], [64, -11.4], [70.4, -9], [75, -9], [81, -12.4], [89.4, -14.6]].map(([s, e]) => [s, e, 'bui', 0.8]),
    // royal palms and round bushes in the yard of the office
    ...[[296.4, -10], [299.6, -10.4], [303.6, -10.2], [314.2, -10.2], [317.4, -10.6], [325, -17.4], [331.2, -17]].map(([s, e]) => [s, e, 'cauvua', 1.15]),
    ...[[298, -14], [312.6, -15], [317.6, -14.6], [324.4, -16.4], [303, -13]].map(([s, e]) => [s, e, 'bui', 1]),
  ],
  palms: [],
  slabs: [[50, 60, -11, -6.7], [60, 70, -13.6, -6.7], [70, 80, -16.6, -6.7], [80, 95, -19.4, -6.7]],
  clear: [[46, 97, -20, -5], [322, 328, -12, -4], [364, 370, 4, 12], [425, 431, 4, 12]],
};
