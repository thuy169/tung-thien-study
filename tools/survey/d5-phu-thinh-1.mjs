// Đường Phú Thịnh, metres 20 to 258 (from the junction with Đường La Thành to the zebra crossing where the planted strip begins), noted by eye in Street View, both sides, a stop every 7 to 15 m
// (Google car, January 2026; s 0-30 also May 2026). Only what was seen is written down; no picture is copied.
// s = metres from the junction, e = metres to the side, + = left (south-west), - = right (north-east). line = middle of the mapped street (© OpenStreetMap contributors); the real middle lies 3 m to the right of it (d5-phu-thinh-00-tim.mjs).
// Fronts and corners come from bearings out of two camera places each: good to about 1 m. A last 1 = hidden by trees or awnings, look guessed.
// EMPTY in reality: left s 32-53 (mouth of Đường Đền Và), 211-226 (lane to a gate); right s 20-85 (long fence of grey sheets, market sheds far behind), 85-113 (dirt track, bushes).
import { fence, cabinet, barriers } from '../survey-kit.mjs';
const post = (s, e, h, c = '#a9a69c', w = 0.13) => [s, e, w, w, 0, h, c, 1], bikes = (a, b, e) => (b - a > 2 ? [a + 0.4, b - 0.4] : [(a + b) / 2]).map((s, i) => [s, e, 0.18, 0.8, 0.25, 0.95, ['#2a2c30', '#8a2a2a'][i], 1]);
const signpost = (s, e, c) => [post(s, e, 2.5, '#d8d4cc', 0.04), [s, e, 0.32, 0.03, 2, 2.6, c, 0]], parasol = (s, e, c) => [[s, e, 0.03, 0.03, 0, 2.3, '#8f9498', 0], [s, e, 1.2, 1.2, 2.1, 2.22, c, 0], [s, e, 0.7, 0.7, 2.22, 2.4, c, 0]];
// Distances across the street were first read with a wrong picture angle (4/3 too far from the camera): near() brings them to the true ones, checked on the satellite picture (kerbs and fronts, 1-3 m).
const CAM = { 1: [[0, -2], [40, -2], [65, -9.2], [105, -7.3], [157, -6], [200, -5], [262, -5.2]], '-1': [[0, -0.6], [112, -0.1], [172, 0.3], [212, 1.1], [262, 1.6]] };
const near = (s, e) => { if (Math.abs(e) < 8) return e; const k = Math.sign(e), L = CAM[k], i = Math.max(1, L.findIndex(p => p[0] >= s)), [a, p] = L[i - 1], [b, q] = L[i], c = p + (q - p) * (s - a) / (b - a); return +(c + (e - c) * (k > 0 ? 0.77 : 0.8)).toFixed(2); };
const V = {
  name: 'Đường Phú Thịnh', len: 268, reach: 40,
  line: [[21.1462096, 105.4976565], [21.1463607, 105.4974167], [21.1465352, 105.4971967], [21.1467318, 105.4969987], [21.1469294, 105.4968011], [21.1471279, 105.4966046], [21.1473291, 105.4964112], [21.1475316, 105.4962194], [21.1477342, 105.4960261], [21.1479308, 105.4958283]],
  mouths: [[1, 154.75, 1.6], [1, 213.1, 8, 217.5]],
  drop: [[19, 45, 4, 30], [45, 65, 4, 28.5], [65, 258, 4, 36], [240, 262, 22, 60], [149, 163, 39, 47], [19, 258, -50, -6], [258, 268, -30, -6]],
  zone: [[20, 258, 8, 28], [20, 258, -36, -10], [84, 112, -52, -36]],
  clear: [[84, 108, -30, -14]],
  pave: [],
  rows: [
    // ---------------- left (south-west)
    // beer shop with a red board; old low house with a long roof of tiles at the corner of Đường Đền Và
    { e: 16, d: 8, list: [[19.8, 22.9, 1, '#c9bfa8', ['c', '#a8463c'], ['a', '#8f9296'], 'n', ['QUÁN ĂN', 1.1, '#c8402f', '#ffffff', 2.6], 0]] },
    { e: 13, d: 11, list: [[25.6, 30.6, 1, '#d9d0b8', ['a', '#8a4a38'], ['d', '#6a5546'], 'n', -1, 0, { flank: ['n', '#cfc4a6'], h: [2.9, 3] }]] },
    // eating house under climbing plants, motorbike repair with two big boards, shut shop
    { e: 15, d: 9, list: [
      [54.2, 60.2, 1, '#8a7d66', ['m', '#6f5a4c'], 'o', 'n', ['NHÀ HÀNG', 1.3, '#1f3f8f', '#f0c23a', 2.7, 0.1, 0.6], ['p', '#6a5a4e', 2.2], { room: 'eatery' }],
      [60.6, 65.5, 1, '#b9b09a', ['m', '#6a6e6e'], 'o', 'n', [['SỬA XE MÁY', 0.9, '#f0d43a', '#c8282f', 2.6], ['SỬA XE MÁY', 2, '#e9e4d6', '#a88a3a', 3.55], ['SỬA XE MÁY', 1.2, '#c8602f', '#f0ece0', 5.6]], 0, { room: 'garage' }],
      [65.8, 69, 1, '#cfc6ac', ['m', '#6a6e6e'], ['x', '#b9c0a8'], 'n', -1, 0],
    ] },
    // paint shop on steps under a wide roof, two storeys with brick-red parapets over it, set back; low shop
    { e: 18, d: 11, list: [[69.4, 77.5, 3, '#c4beae', 'f', 'o', 'b', ['SƠN NƯỚC', 1, '#7f98b0', '#e8ece8', 4.2, 0.1, 0.9], ['p', '#6a625a', 3.2], { rail: ['wall', '#a85a3c'], top: ['wall', '#a85a3c'], room: 'goods', ac: 0 }]] },
    { e: 16, d: 9, list: [
      [77.8, 81.1, 1, '#8f9a90', ['m', '#5f6f66'], 'o', 'n', -1, '#4f7f68'],
      [81.3, 85.8, 1, '#ded4b6', 'f', 'e', 'n', -1, 0, { top: ['bars', '#6a4030'] }],
      [86, 88.9, 1, '#dcd8cc', 'f', ['x', '#8f8a80'], 'n', -1, 0],
      [89.1, 95.4, 1, '#b9bcbc', 'f', ['g', '#6a2a2a'], 'n', ['HÀNG TIÊU DÙNG', 0.8, '#8f2430', '#e8d0d0', 2.7], 0, { room: 'goods', ad: [[3.6, 1.5, '#9aa0a2', 0, 1]] }],
      [95.6, 99.9, 1, '#6f8a78', ['m', '#3f6a54'], ['x', '#3f6a4a'], 'n', -1, 0],
      [100.1, 105.8, 1, '#c98a3a', 'f', 'o', 'n', ['LOA · ÂM THANH', 1.8, '#e0782a', '#c8202a', 2.9], 0, { room: 'gadgets' }],
      [106, 111.9, 1, '#e4dccb', 'f', ['g', '#8a5a4a'], 'n', ['VÀNG BẠC', 1.8, '#c8283a', '#f4ece0', 2.9], 0],
      [112.1, 115.4, 1, '#d9cdbb', 'f', ['g', '#6a5a4a'], 'n', ['VÀNG BẠC', 1.2, '#b8283a', '#f0d46a', 2.8], ['s', '#7fb0a8', 1.2]],
      // painted garden on a low wall under a light roof
      [115.6, 118.8, 1, '#c2b98c', ['l', '#8fb0a4'], 'n', 'n', -1, 0, { ad: [[0.4, 1.8, '#8fae7a', 0.05, 0.66], [0.5, 2, '#2a2a28', 0.72, 0.97]] }],
    ] },
    { e: 15.2, d: 9, list: [
      [119, 122.5, 1, '#c4beb2', ['c', '#6f7472'], ['x', '#a8a49a'], 'n', -1, 0],
      [122.7, 128.1, 1, '#cdb8a0', ['c', '#7a8a80'], 'o', 'n', [['XE MÁY', 0.8, '#d8a294', '#8a2a2a', 3, 0.12, 0.92], ['XE MÁY', 2, '#1f4a38', '#e8ece0', 0.5, 0, 0.13], ['XE MÁY', 2, '#1f4a38', '#e8ece0', 0.5, 0.87, 1]], ['p', '#5f7468', 1.8], { room: 'garage' }],
      [129.6, 134.2, 1, '#d4d0c4', ['c', '#8a8f88'], ['p', '#e6e4da'], 'n', [['VẢI · MAY ĐO', 2.2, '#24343a', '#e8e4d0', 0.4, 0, 0.13], ['VẢI · MAY ĐO', 2.2, '#24343a', '#e8e4d0', 0.4, 0.87, 1]], '#5a6a8a'],
      [134.4, 138.6, 1, '#b9a58c', ['c', '#7f8a80'], ['a', '#8f9090'], 'n', [['QUÁN ĂN', 2.4, '#c8442c', '#f4d84a', 0.3, 0, 0.15], ['QUÁN ĂN', 2.4, '#c8442c', '#f4d84a', 0.3, 0.85, 1]], '#6f8074'],
      [138.8, 143.3, 2, '#c9a85e', 'f', ['a', '#2a3a34'], 'w', [['CẮT TÓC NAM NỮ', 2.3, '#24343a', '#d8c23a', 0.3, 0, 0.16], ['CẮT TÓC NAM NỮ', 2.3, '#24343a', '#d8c23a', 0.3, 0.84, 1]], ['s', '#cbbd9e', 2.4]],
    ] },
    // folding grids under the big "sấu", red and white beer boards over them; the light blue house of two storeys behind
    { e: 14.4, d: 5.4, list: [
      [143.5, 146.7, 1, '#8a7a62', ['c', '#6a6f6c'], ['w', '#a8794a'], 'n', -1, 0],
      [146.9, 152.8, 1, '#9a9284', ['c', '#6f7472'], ['a', '#5f5c56'], 'n', [['QUÁN ĂN', 1.7, '#b8382e', '#f0e0c8', 2.9, 0.08, 0.42], ['QUÁN ĂN', 1.7, '#e8e4da', '#2a4a9a', 2.9, 0.44, 0.94]], 0],
    ] },
    { e: 20.4, d: 8, list: [[148, 152.8, 2, '#93a9bc', ['c', '#5f7f74'], 'n', 'w', -1, 0, { flank: ['w', '#93a9bc'] }]] },
    // repair shop at the end of a forecourt of red tiles, its blue board as wide as the yard
    { e: 20.8, d: 7, list: [[156.4, 161.4, 1, '#c9ccc8', 'f', ['g', '#5a4a40'], 'n', ['ĐIỆN LẠNH · MÁY GIẶT', 2.7, '#1f4fae', '#ffffff', 2.9], 0]] },
    { e: 16, d: 8, list: [
      [161.6, 165.6, 1, '#c4bcaa', ['c', '#7a7468'], ['a', '#6a5a4c'], 'n', -1, ['p', '#6a6e6c', 1.4], 1],
      [165.8, 171.8, 1, '#d8d0be', 'f', ['a', '#6f6458'], 'n', -1, 0],
      [172, 175.6, 1, '#cfcac0', 'f', ['g', '#2a2a2c'], 'n', ['THẨM MỸ · SPA', 1.4, '#1c1a1c', '#d8303a', 3], ['s', '#8a9298', 1.3]],
    ] },
    { e: 24.6, d: 10, list: [[164.8, 168.8, 4, '#ece9e2', 'f', 'n', 'b', -1, 0, { rail: 'bars' }]] },
    { e: 18, d: 12, list: [
      [175.8, 180.7, 3, '#cfc6b0', ['g', '#9a4632'], ['a', '#8a7f6c'], 'b', -1, ['s', '#5f7a68', 2], { rail: 'posts', flank: ['n', '#b9b2a0'] }],
      [181.2, 185.5, 2, '#dcb45c', 'f', ['a', '#6a6f6a'], 'b', -1, ['p', '#6f7a74', 1.8]],
      [185.7, 189.2, 3, '#b3c2d2', ['g', '#c4beb2'], ['a', '#4a5058'], 'b', -1, 0, { rail: ['wall', '#b8584a'] }],
      [189.4, 193, 1, '#e4dccb', ['c', '#6a7a70'], ['a', '#d8b03a'], 'n', -1, 0],
      // house that disappears behind climbing plants
      [193.2, 199, 2, '#7f7a68', 'f', ['a', '#4f8f6c'], 'b', -1, ['p', '#7a5a48', 1.4], { pots: 14, vine: 1, rail: 'bars' }],
    ] },
    // bank of five storeys, glass in the middle, wide flat roof on short pillars (boxes)
    { e: 23.8, d: 13, list: [[199.4, 210.8, 5, '#ddd5c6', 'f', ['g', '#8a8f90'], 'o', [['NGÂN HÀNG', 2.3, '#a8243a', '#ffffff', 5.2], ['NGÂN HÀNG', 0.9, '#c8283a', '#ffffff', 2.9, 0, 0.5]], 0, { ac: 0, flank: ['w', '#ddd5c6'] }]] },
    // the row behind the lane: white, orange, green, turquoise, white, dark open storeys
    { e: 20.4, d: 13, list: [
      [226.6, 230.1, 3, '#d9d6ca', ['g', '#8f8a7c'], ['a', '#6a5444'], 'b', -1, ['p', '#9a5a44', 3], { rail: 'posts', flank: ['w', '#d3d3cc'] }],
      [230.3, 234.1, 3, '#cf9248', 'f', ['w', '#7a3a2a'], 'w', -1, ['p', '#8a7a68', 2.6], { top: ['bars', '#7a4a30'], hut: 1 }],
      [234.3, 238, 3, '#b9b548', ['g', '#9a4a38'], ['a', '#6a3a30'], 'b', [['NHÀ ĐẤT', 2.7, '#9a2a44', '#f0d04a', 8.2], ['NHÀ ĐẤT', 1.6, '#b02a34', '#f0d04a', 2.9]], ['p', '#8a7a68', 2.6]],
      [238.2, 241.3, 3, '#4fa8a0', ['c', '#6a5a50'], ['a', '#3f7f78'], 'b', -1, ['p', '#7f8a86', 2.4]],
      [241.5, 246, 3, '#d2cfc4', ['g', '#9a9488'], ['a', '#6a6a64'], 'b', -1, ['p', '#7f8a86', 2.4], { rail: 'posts' }],
      [246.2, 249.5, 3, '#a89a94', ['c', '#4a3a36'], ['x', '#b9b4a8'], 'b', -1, ['p', '#a8443c', 2.8], { rail: ['bars', '#5a3a50'], flank: ['n', '#8f8a80'] }],
    ] },
    { e: 17, d: 7, list: [
      [249.7, 253.3, 1, '#c9c0a4', ['c', '#8a8f88'], ['a', '#b08a5a'], 'n', [['CẮT TÓC NAM NỮ', 0.8, '#24342c', '#d8d0b0', 2.8], ['CẮT TÓC NAM NỮ', 2.2, '#24342c', '#e8e4d8', 0.3, 0, 0.14], ['CẮT TÓC NAM NỮ', 2.2, '#24342c', '#e8e4d8', 0.3, 0.86, 1]], 0],
      [253.5, 257.5, 1, '#9aa8a0', ['c', '#8a8f88'], ['a', '#2f7a68'], 'n', ['HOA TƯƠI', 1.5, '#e0683a', '#f0d84a', 2.8], 0],
    ] },
    // left, second row: seen over the low shops
    { e: 28.6, d: 9, list: [[79.4, 84.6, 3, '#e6dcc2', ['g', '#8a3a30'], 'n', 'b', -1, 0, { rail: 'posts' }]] },
    { e: 28.6, d: 10, list: [[88.4, 101.6, 1, '#4f7f6c', ['m', '#3f7a66'], 'n', 'n', -1, 0, { h: [6.2, 3.3] }]] },
    { e: 25.6, d: 9, list: [[110.6, 117, 2, '#ece6da', 'f', 'n', 'n', ['VÀNG BẠC', 1.1, '#c8283a', '#ffffff', 5.6], 0], [123.6, 130.2, 2, '#7a8a80', ['m', '#4a6a5c'], 'n', 'n', -1, 0], [131, 136.2, 2, '#d8bc7a', 'f', 'n', 'w', -1, 0]] },

    // ---------------- right (north-east), first houses after the dirt track
    { e: -21.4, d: 11, list: [
      [116.6, 121.3, 1, '#a83038', ['c', '#8f7f5a'], ['a', '#8a8580'], 'n', [['CÔNG TY', 0.9, '#c82838', '#f4e0c8', 2.7], ['CÔNG TY', 2.2, '#c82838', '#f4e8d8', 0.3, 0, 0.2], ['CÔNG TY', 2.2, '#c82838', '#f4e8d8', 0.3, 0.8, 1]], 0, { flank: ['n', '#cbb27a'] }],
      [121.5, 125.9, 1, '#b03a3c', ['g', '#6a5a50'], ['a', '#7a6048'], 'n', ['CÔNG TY', 0.7, '#8fae90', '#e8ece0', 2.7], '#4f8a6a'],
      [126.1, 130.8, 4, '#d8ccb0', 'f', ['w', '#7a5a44'], 'b', -1, ['s', '#8a7a68', 1.8], { rail: 'posts', flank: ['w', '#a8a294'], hut: 1 }],
      [131, 136.3, 1, '#b9b4a6', ['c', '#6f7470'], 'o', 'n', ['THUỐC THÚ Y', 1, '#e8ece4', '#1f7a4a', 2.7], 0, { room: 'garage' }],
      [136.7, 143, 1, '#8f8f88', ['b', '#6a6c68'], ['a', '#5a5f58'], 'n', ['CƠ KHÍ · HÀN XÌ', 0.7, '#3f5a48', '#b9c0a8', 2.6, 0.05, 0.98], 0],
    ] },
    { e: -21, d: 5, list: [
      [143.4, 147.4, 1, '#b9b4a4', ['c', '#6f6a60'], 'o', 'n', -1, ['p', '#c8602f', 2], { room: 'goods' }],
      [147.6, 151, 1, '#b9b09a', ['c', '#6f6a60'], 'o', 'n', ['THỨC ĂN CHĂN NUÔI', 1.9, '#d8c83a', '#c84a2a', 0.4, 0.82, 1], ['p', '#8a9088', 1.6], { room: 'goods' }],
      [151.2, 155, 1, '#b9a98a', ['c', '#6f6a60'], ['x', '#5a5048'], 'n', -1, ['s', '#c8743a', 2.4]],
      [155.2, 159, 1, '#b9a98a', ['c', '#6f6a60'], ['a', '#5a5048'], 'n', -1, ['s', '#c8743a', 2.4]],
      [159.2, 163.6, 1, '#d2c39a', 'f', ['a', '#6a6258'], 'n', -1, ['s', '#b8b09a', 1.6]],
    ] },
    { e: -26.6, d: 11, list: [
      [143.8, 147.6, 2, '#dfe2e0', 'l', 'n', 'b', -1, 0, { rail: 'bars', flank: ['n', '#b9b4a8'] }],
      [147.8, 150.8, 1, '#ddd0a4', 'f', 'n', 'n', -1, 0, { h: [4.6, 3] }],
      [151, 158.9, 2, '#dfd2a6', ['g', '#a8483a'], 'n', 'b', -1, 0, { gab: ['#dfd2a6', 2], rail: 'glass' }],
      [159.1, 163.7, 3, '#d8caa0', ['h', '#7a4a3c'], 'n', 'b', -1, 0, { rail: 'posts', ad: [[7.6, 1.6, '#2f8a4a', 0.12, 0.9], [4.2, 1.8, '#3a3c40', 0.05, 0.95]] }],
    ] },
    { e: -21.6, d: 12, list: [
      // old white house of three storeys behind the tree: car mats below; grid door beside it
      [163.9, 168.2, 3, '#aab4b8', 'f', 'o', 'b', ['NỘI THẤT Ô TÔ', 0.9, '#c8402f', '#f0ece0', 2.7], ['s', '#a89c88', 1.4], { rail: 'posts', room: 'garage', top: 'bars' }],
      [168.4, 172, 3, '#b4b8b6', 'f', ['a', '#5a4a40'], 'b', -1, ['s', '#a89c88', 1.4], { rail: 'posts' }],
      // beauty shop: white board two storeys high before a dark glass front, open terrace on top
      [172.2, 176.2, 4, '#dfe0de', 'f', ['g', '#c8a84a'], 'gG', [['TRANG ĐIỂM CÔ DÂU', 0.9, '#e8c83a', '#c8402f', 2.9], ['TRANG ĐIỂM CÔ DÂU', 3.6, '#eceae4', '#7a5a3a', 3.9]], 0, { top: 'bars', ac: 0 }],
      [176.4, 180.7, 2, '#e2cf9a', 'f', ['a', '#2a2c30'], 'b', -1, '#6fa07a', { rail: 'posts', top: ['posts', '#c9a878'] }],
      [180.9, 185.4, 1, '#e4d6a4', 'f', ['a', '#6a6a66'], 'n', -1, 0],
    ] },
    // showroom with a grey fascia, blue pillars, wide steps; before it a little tiled gate in a garden wall (boxes)
    { e: -22.2, d: 11, list: [
      [191.6, 200.6, 1, '#8f8a80', 'f', ['x', '#c9b06a'], 'n', ['ĐỒ GỖ · NỘI THẤT', 1.6, '#c4c4c0', '#c83a30', 3.4], 0, { h: [5, 3.2], low: '#a8603c', ad: [[0.9, 2.2, '#5a8fb0', 0.27, 0.33], [0.9, 2.2, '#5a8fb0', 0.78, 0.84], [0.9, 2.1, '#3a4248', 0.03, 0.25], [0.9, 2.1, '#3a4248', 0.86, 0.98]] }],
      [200.8, 205.3, 2, '#c9b08a', 'f', ['a', '#4a4038'], 'b', [['QUÁN ĂN', 1.2, '#a82a2a', '#f0c83a', 2.8, 0, 0.26], ['QUÁN ĂN', 1.2, '#e8e0d8', '#b8302a', 2.8, 0.27, 0.72], ['QUÁN ĂN', 1.2, '#a82a2a', '#f0c83a', 2.8, 0.73, 1]], ['p', '#b9b4a4', 1.3], { rail: 'posts', ad: [[4.5, 2.3, '#8a5a3c', 0.04, 0.96]] }],
      [205.5, 209.6, 1, '#e2dcc8', 'f', ['c', '#2a4a40'], 'n', -1, 0],
      [209.8, 212.8, 1, '#a8302c', 'f', 'o', 'n', [['QUÁN ĂN', 2.1, '#b8302c', '#f0b83a', 2.8]], 0, { room: 'eatery' }],
      [213, 217.4, 1, '#ddd5c0', 'f', ['x', '#d4cdb8'], 'n', -1, 0],
      [217.6, 221.6, 1, '#8a8070', ['c', '#5f5a50'], 'o', 'n', ['CÔNG TY', 1.2, '#2a4a8a', '#c8d0d8', 2.8], 0, 1, { room: 'garage' }],
      [221.8, 226.8, 2, '#8a4a3c', 'f', ['a', '#3a3632'], 'b', [['QUÁN ĂN', 2.2, '#b8302c', '#f0e0d0', 0.4, 0, 0.14], ['QUÁN ĂN', 2.2, '#b8302c', '#f0e0d0', 0.4, 0.86, 1]], 0, 1],
      // narrow house with a steep hood of tiles, cream shutter
      [227, 231.9, 3, '#c8a890', ['h', '#6a3a30'], ['x', '#d8cc98'], 'b', -1, '#7a5a50', { rail: ['bars', '#3a3432'], low: '#e2d4a0' }],
      [232.1, 236.6, 3, '#e0e0da', 'f', ['g', '#c9b98a'], 'b', -1, 0, { rail: ['wall', '#d8cba0'], low: '#ddd0a0', room: 'goods' }],
      [236.8, 240.4, 2, '#a8a298', ['c', '#7a7a74'], ['a', '#6a5a50'], 'b', -1, 0, { rail: 'bars' }],
      [240.6, 245.2, 2, '#4a4644', 'f', ['a', '#7a5a4a'], 'n', -1, 0, { ad: [[3.4, 3, '#3a3a3c', 0, 1]], top: 'bars' }],
      [245.4, 249.3, 1, '#9a968c', 'f', ['a', '#6a5448'], 'n', -1, 0, { pots: 5 }],
      // hall painted dark pink with two tall shutters
      [249.5, 257.5, 1, '#b8485c', 'f', 'o', 'n', ['VẬT LIỆU XÂY DỰNG', 2, '#a8404e', '#d8a08a', 4.2, 0, 1], 0, { h: [6.2, 3], ad: [[0.1, 3.9, '#b9ab7c', 0.08, 0.37], [0.1, 3.9, '#b9ab7c', 0.66, 0.92]], room: 'garage' }],
    ] },
    { e: -30, d: 9, list: [[212.9, 217.6, 2, '#cfcac0', ['g', '#5a5c5a'], 'n', 'b', -1, 0, { rail: 'posts' }], [181.4, 185.6, 2, '#c4beb0', ['g', '#4a4c50'], 'n', 'b', -1, 0]] },
  ],
  known: [],
  boxes: [
    // the middle: concrete blocks, first bare, then painted red and white; signs at their ends
    ...fence('blocks', 62, 100, -3.4, { h: 0.8, col: '#a39c8c' }), ...fence('blocks', 100, 136, -3.5, { h: 0.8, col: '#a39c8c' }), ...barriers(136, 170, -3.5), ...barriers(170, 205, -3.1), ...barriers(205, 245, -2.3),
    ...signpost(61.4, -3.4, '#c8282c'), ...signpost(245.6, -2.2, '#c8282c'),
    // right: long fence of grey sheets round the market ground, white cabinet on a red foot, notice boards before it
    ...fence('site', 20, 84.4, -21.6, { h: 2.4, col: '#a9aaa6' }), [31.5, -19.8, 1, 0.6, 0, 0.35, '#9a3a34', 1], [31.5, -19.8, 0.85, 0.5, 0.35, 2.7, '#c9cabc', 1], ...signpost(63, -18.6, '#c8502a'), post(51.6, -21, 8.6, '#8a867a', 0.14),
    [66.4, -19.6, 0.7, 0.05, 0.3, 1.9, '#b8402c', 1],
    // left: cabinets and gas pipes at the first corner, plants and a parasol
    ...cabinet(23.6, 13.4, '#b4b8b0'), ...signpost(62.8, 11.2, '#2a5ab0'),
    ...bikes(62, 65, 13.4), ...[72.4, 74.6].map((s, i) => [s, 15.6, 0.8, 0.3, 0, 0.9 + i * 0.3, ['#d8d4c8', '#8fa0b8'][i], 1]), ...parasol(103.4, 12, '#c8443c'), ...bikes(96.4, 98, 12.8),
    ...bikes(123, 127.8, 12), [128.9, 15.4, 0.6, 0.1, 0, 2.6, '#c9c4b8', 1], ...bikes(200.6, 206.4, 18), [209.4, 13.6, 1.2, 0.6, 0, 0.45, '#c88a5a', 1],
    // left: forecourt of red tiles, white wall with a grey iron gate and the upright board beside it
    [159.3, 15.2, 2.1, 5.4, 0, 0.06, '#9a4f3c', 0], [154.2, 13.4, 0.6, 0.12, 0, 2.6, '#dcd8cc', 1], [155.1, 13.4, 0.35, 0.05, 0.1, 2.2, '#8f8f88', 1], [155.7, 14, 0.04, 0.6, 0.7, 2.3, '#2a4aa8', 0],
    // left: roof of the bank on short pillars
    [205.1, 30, 6.2, 6.6, 18.3, 18.7, '#a8a298', 0], ...[199.8, 203.6, 207, 210.4].map(s => [s, 24.4, 0.3, 0.3, 17, 18.3, '#d3cbbc', 0]), [205.1, 23.55, 2.6, 0.05, 6, 16.4, '#a9c4bc', 0], ...[8.6, 11.9, 15.2].map(y => [205.1, 23.48, 2.6, 0.03, y, y + 0.35, '#d8d4c8', 0]),
    // left: old stone post at the lane, gate of the yard at its end
    [225.4, 13.2, 0.75, 0.75, 0, 0.5, '#8f8a7c', 1], [225.4, 13.2, 0.45, 0.45, 0.5, 2.2, '#a09a8a', 1], [225.4, 13.2, 0.7, 0.7, 2.2, 2.45, '#8f8a7c', 0],
    // right: garden wall with a little gate under tiles
    [186.6, -21.8, 1.4, 0.12, 0, 1.5, '#a89a86', 1], [190.1, -21.8, 0.9, 0.06, 0.1, 2.1, '#5a6a58', 1], ...[189, 191.2].map(s => [s, -21.8, 0.2, 0.2, 0, 2.5, '#9a8a74', 1]), [190.1, -21.8, 1.5, 0.7, 2.5, 2.7, '#8a4a38', 0],
    [196.1, -21.2, 2.6, 0.8, 0, 0.45, '#a85a40', 1], [196.1, -20.2, 2.8, 0.35, 0, 0.2, '#a85a40', 1],
    // right: stall with a parasol, sacks and heaps of fruit under a red sheet; tyres and mats
    ...parasol(149.2, -18.6, '#c9c4bc'), [148.6, -19.2, 1.2, 0.5, 0, 0.5, '#c8a83a', 1], [145.4, -19.8, 1.6, 0.4, 0, 1.2, '#d8d4c8', 1],
    [165.4, -20.2, 1.3, 0.3, 0, 1, '#2f3034', 1], ...bikes(218, 221, -20), ...signpost(206.8, 9.6, '#2a5ab0'), [259.9, -20.4, 0.14, 0.14, 0, 8.4, '#8f8a80', 1],
  ],
  fence: [],
  poles: [
    [[[72.4, 14.2], [112.4, 14.1], [160.9, 12.7], [192.6, 14.6], [226.4, 15], [264.2, 15.1]], { h: 8.4, k: 1, lamp: 1 }],
    [[[87.6, -20.6], [100, -21.2], [136.4, -20.3], [172.4, -20.4], [210, -19], [240.3, -19.4]], { h: 8.4, k: 1 }],
  ],
  trees: { size: 1.3, rows: [], gaps: [] },
  plants: [
    // left: old "sấu" at the first corner, then one tree before every second house; two big ones over the grids
    [21.6, 10.8, 'sau', 1.7], [28, 10.6, 'sau', 1.75], [32.4, 17, 'muong', 1.4], [54.4, 13.2, 'bui', 1.3], [57, 12.8, 'bui', 1.2], [58.6, 12.8, 'vantue', 1], [62.2, 12.2, 'sau', 1.75], [69.4, 12.2, 'sau', 1.25], [88.3, 12.8, 'sau', 1.1], [100.6, 12, 'sau', 1.6], [117.8, 12.6, 'sau', 1.35],
    [146, 11.6, 'sau', 2.1], [152.6, 11.6, 'sau', 1.7], [163.6, 12, 'sau', 1.35], [166.9, 13.2, 'sau', 1.7], [180.4, 14.4, 'sau', 1.6], [189.6, 15.6, 'cauvang', 0.9], [194, 14.6, 'bui', 1.2], [196.4, 15.2, 'bui', 1.5], [199, 15.4, 'cauvang', 1.3], [209.8, 13.9, 'sau', 1.6], [225, 15.6, 'bui', 1.7], [231.4, 13, 'sau', 1.15], [235, 13.2, 'sau', 1.35], [240.8, 13.6, 'sau', 1.45], [244.6, 13.4, 'sau', 1.25], [239, 16.8, 'bui', 1], [248.2, 14.6, 'bui', 0.8],
    // right: mango-like crowns behind the fence, bushes at the track; then the trees on the pavement
    ...[24, 29, 37, 44.6, 50.6, 57, 63.4, 69.6, 75.6, 80].map((s, i) => [s, -24 - (i % 3), 'xoai', 1.25 + (i * 3 % 4) * 0.08]), [83.2, -22.6, 'bui', 1.8], [84, -25, 'xoai', 1.3], [108.6, -20.4, 'bui', 1.7], [111.4, -20, 'bui', 1.5], [114, -19.8, 'bui', 1.2],
    [130.8, -18.6, 'sau', 1.55], [135, -18.6, 'sau', 1.75], [153.8, -18.6, 'bui', 0.7], [162, -18.6, 'troila', 1.1], [170.4, -17.4, 'sau', 1.95], [184.8, -19, 'sau', 1.35], [189, -19.2, 'troila', 1.1], [208.8, -19.6, 'sau', 1.6], [218.4, -19.4, 'sau', 1.55], [221, -19.4, 'sau', 1.4], [227.2, -19.4, 'sau', 1.7], [235.4, -19, 'banglang', 1.7], [243.6, -19, 'xacu', 1.6], [249.4, -19, 'sau', 1.35],
  ],
  palms: [],
};
for (const r of V.rows) r.e = near((r.list[0][0] + r.list.at(-1)[1]) / 2, r.e);
V.boxes = V.boxes.map(b => [b[0], near(b[0], b[1]), b[2], b[3] > 2 ? b[3] * 0.77 : b[3], ...b.slice(4)]);
// trunks never on the drawn carriageway (its kerbs lie at +7.9 and -14.1)
V.plants = V.plants.map(([s, e, ...q]) => { const n = near(s, e); return [s, n > 0 && n < 12 ? Math.max(n, s < 45 ? 9.8 : 8.55) : n < 0 && n > -14.5 ? -14.5 : n, ...q]; });
for (const p of V.poles) p[0] = p[0].map(([s, e, ...q]) => [s, near(s, e), ...q]);
for (const r of V.rows) for (const [i, h] of r.list.entries()) { const k = [].concat(h[4])[0], g = [].concat(h[5])[0]; if (k !== 'k' && g !== 's' && !(h[10] && h[10].flank)) { while (h.length < 10) h.push(0); h[10] = { flank: h[2] > 1 && i % 3 ? 'w' : 'n', ...h[10] }; } }      // painted flanks: no bare brick was seen here
export default V;
