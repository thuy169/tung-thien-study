// Đường Thuần Nghệ, metres 20 to 306 of 326 (from Phố Phùng Khắc Khoan to Đường La Thành), both sides, noted by eye in Street View (Google car, May 2026), twelve places 10 to 31 m apart, seen forwards and backwards; no picture is copied.
// s = metres from Phố Phùng Khắc Khoan, e = metres to the side, + = left (north-west), - = right (south-east). line = the street as mapped (© OpenStreetMap contributors). Letters and signs: see tools/apply-survey.mjs.
// Places from sight lines and the building outlines, good to about 3 m. The corners with Phố Phùng Khắc Khoan and Đường La Thành belong to pho-phung-khac-khoan.mjs and d5-la-thanh-*.mjs.
// EMPTY on purpose: left 84-87 (lane), 98-100, 226-228.4 (lane, not on the map), 253-268 (mouth of the side street); right 147-150.8 (alley), 151-157.6 (overgrown plot behind netting), 259-263.6 (lane, see d6-o03-0-ngo.mjs).
// A last 1 = hidden, the look is a guess.
import { wall, gate, fence, blockWall, netFence, tintWall } from '../survey-kit.mjs';
const W = '#ffffff', RD = '#c8282f';
// little roof of red tiles over a yard gate
const tiled = (a, b, e, h = 2.7) => { const m = (a + b) / 2, l = (b - a) / 2; return [[m, e, l + 0.3, 0.75, h, h + 0.12, '#9a4632', 0], [m, e, l + 0.15, 0.45, h + 0.12, h + 0.34, '#b5573f', 0], [m, e, l, 0.16, h + 0.34, h + 0.54, '#a84c38', 0]]; };
// gate of the pagoda: a piece with a dark door and a curved roof of tiles in one or two storeys
const temple = (a, b, e, h, two) => { const m = (a + b) / 2, l = (b - a) / 2, C = '#ecd9a6', T = '#b0533c', out = [[m, e, l, 0.7, 0.45, h, C, 1], [m, e + 0.72, l * 0.62, 0.04, 0.45, h * 0.74, '#8f4c2e', 0], [m, e + 0.1, l + 0.5, 1.15, h, h + 0.16, T, 0], [m, e + 0.1, l + 0.1, 0.7, h + 0.16, h + 0.42, T, 0]]; if (two) out.push([m, e, l * 0.72, 0.5, h + 0.42, h + 1.5, C, 0], [m, e + 0.1, l * 0.95, 0.95, h + 1.5, h + 1.66, T, 0], [m, e + 0.1, l * 0.72, 0.55, h + 1.66, h + 1.95, T, 0], [m, e, l * 0.6, 0.12, h + 1.95, h + 2.15, '#c98a4a', 0]); for (const s of [a - 0.45, b + 0.45]) out.push([s, e + 0.1, 0.12, 0.5, h + 0.12, h + 0.42, '#c98a4a', 0]); return out; };
const column = (s, e, h, c, top) => [[s, e, 0.36, 0.36, 0, h, c, 1], [s, e, 0.5, 0.5, h, h + 0.16, top, 0], [s, e, 0.26, 0.26, h + 0.16, h + 0.75, top, 0]];
export default {
  name: 'Đường Thuần Nghệ', len: 326.2, reach: 24,
  line: [[21.135658, 105.50824], [21.135765, 105.508452], [21.136369, 105.509619], [21.136842, 105.510519], [21.137078, 105.510992]],
  drop: [[36, 170, -19.2, -4], [198, 218, -26, -4], [243, 256, -14, -4]],
  zone: [[20, 83, 3.2, 17], [87.6, 254, 3.2, 17], [260, 302, 3.2, 14], [24, 40, -27, -3.2], [40, 259, -17, -3.2], [264, 293, -13.6, -3.2]],
  pave: [[226, 228.4, 4.6, 14], [260.4, 267.8, 4.6, 9], [147, 150.8, -16, -4.8]],
  rows: [
    // ---- LEFT
    { e: 4.8, d: 8, list: [[20.2, 30.4, 1, '#d8cba8', ['m', '#8a8f92'], ['a', '#2f6a58'], 'n', -1, 0]] },
    { e: 4.6, d: 12, list: [
      [32.6, 38.4, 4, '#dedad0', 'f', ['x', '#d8d0b4'], 'b', -1, 0],
      [38.6, 44.6, 3, '#b4bfcc', ['r', '#6f7a84'], ['x', '#d8c890'], 'w', -1, 0, { flank: ['w', '#b4bfcc'], low: '#c4ccd4' }],
      // paper and printing works: brown bars over the whole second storey
      [46, 55.8, 2, '#b9bdc0', ['m', '#8f9498'], ['u', '#d8c890'], ['l', '#6a4636'], ['IN ẤN · QUẢNG CÁO', 1.5, '#e8eaec', '#3a4a7a'], 0, { flank: ['s', '#9a9088'] }],
    ] },
    { e: 9.4, d: 9, list: [[57, 64.4, 3, '#cfc4ae', ['m', '#7a5a4a'], 'd', 'b', -1, 0, { rail: ['bars', '#5a5450'] }]] },
    { e: 11, d: 8, list: [[66.4, 74.6, 1, '#e3d2a2', ['g', '#a8553f'], 'h', 'n', -1, 0], [76, 82.6, 2, '#ddcf9c', 'f', 'd', 'w', -1, ['p', '#7f8f8a', 1.4], { low: '#8fb8b0' }]] },
    { e: 4.4, d: 12, list: [
      [87.7, 91.8, 3, '#e4e2da', 'f', ['a', '#c9c6bc'], 'b', -1, 0, { flank: ['w', '#dcdad2'], rail: ['bars', '#8f9498'] }],
      [92, 98, 2, '#d8d2c4', ['r', '#a8483c'], ['a', '#a9adb0'], 'b', -1, 0, { rail: ['bars', '#a9adb0'] }],
      [100.4, 108.2, 3, '#e8dcbc', 'f', ['a', '#ddd6c4'], ['b', '#5f86b8'], -1, 0, { rail: ['bars', '#b9bec0'], pots: 6 }],
      [108.4, 113.2, 3, '#e9dcc0', ['g', '#b0584a'], 'd', 'w', -1, 0, { back: 1.8, fence: ['b', '#4f5a7a', 1.7] }],
    ] },
    { e: 4.5, d: 6, list: [[113.4, 116.2, 1, '#d8d6cf', 'f', ['c', '#8f8a84'], 'n', -1, 0]] },
    { e: 4.5, d: 12, list: [[116.4, 120.8, 3, '#e6e0d0', 'f', ['x', '#d0c8b0'], 'b', -1, 0, { rail: ['bars', '#a9adb0'] }]] },
    // the wide modern house: round tower, lattice over the upper storeys, green iron fence before the yard
    { e: 4.6, d: 12, list: [[121, 126.9, 3, '#e8dcb8', 'f', ['x', '#c4c0b4'], ['w', '#8f9aa4'], -1, 0, { top: ['flat', '#a9adb0'] }]] },
    { e: 8.4, d: 8.4, list: [[127.1, 138, 3, '#e4e0d4', 'f', 'd', ['l', '#ecebe6'], -1, 0]] },
    { e: 4.5, d: 12, list: [[138.2, 142.2, 4, '#e2d2a4', 'f', ['a', '#6f6a66'], 'b', -1, 0, { rail: ['bars', '#6a5f54'] }], [142.4, 147.4, 3, '#c6cad4', ['r', '#7a4a42'], 'g', 'G', ['NHÀ HÀNG', 0.9, '#6a3a24', '#f0dc9a'], 0]] },
    { e: 7.2, d: 9, list: [[147.6, 153.8, 3, '#e2dfd6', ['l', '#8a8782'], 'd', 'b', -1, 0, { flank: ['n', '#e2dfd6'], rail: ['bars', '#a9a69c'] }]] },
    { e: 4.5, d: 5, list: [[155.6, 160, 1, '#9a968c', ['m', '#5f5a54'], ['c', '#8f8478'], 'n', -1, 0]] },
    { e: 4.5, d: 12, list: [
      [160.2, 166, 2, '#ecebe4', 'f', ['x', '#d8cc9a'], ['b', '#a8553f'], ['QUÁN NƯỚC', 0.9, '#eef2ec', '#3a8a4a'], 0, { rail: ['art', '#5a5450'] }],
      [166.2, 171.4, 4, '#cfd4c2', 'f', ['a', '#5f5a58'], 'b', -1, 0, { flank: ['w', '#a8a59a'], rail: ['bars', '#6a6f72'] }],
    ] },
    { e: 7, d: 10, list: [[174.4, 181.4, 3, '#e0bd68', 'f', 'd', ['c', '#f0e4c0'], -1, 0, { rail: ['bars', '#5a4a3a'], pots: 6 }]] },
    { e: 6.4, d: 10, list: [[181.6, 187, 3, '#cbcac6', 'f', 'd', 'b', -1, 0, { rail: ['posts', '#e4e2dc'] }]] },
    { e: 9.2, d: 8, list: [[188.2, 198.6, 2, '#e8e8e6', ['h', '#7a7470'], 'd', 'b', -1, 0, { rail: ['art', '#8f9498'] }]] },
    { e: 4.6, d: 4.2, list: [[193.6, 198.8, 1, '#8f4a38', ['m', '#a8483a'], ['c', '#5a3028'], 'n', -1, 0]] },
    { e: 4.5, d: 5, list: [[199, 205.6, 1, '#d9ba62', ['m', '#6a5a4a'], ['c', '#8f9498'], 'n', -1, 0]] },
    { e: 9.8, d: 9, list: [[199, 205.4, 3, '#e8c48c', 'f', 'd', ['b', '#4f8f94'], -1, 0, { rail: ['posts', '#f0e0c0'] }]] },
    { e: 4.5, d: 12, list: [[205.8, 211.2, 3, '#ecebe6', 'f', ['c', '#eeeeec'], 'b', -1, 0, { rail: ['bars', '#eeeeec'], top: ['bars', '#eeeeec'], vine: 2 }]] },
    { e: 4.5, d: 7, list: [[211.4, 215.6, 1, '#c9a24e', ['m', '#7a6a58'], ['f', '#d8c06a'], 'n', -1, 0], [215.8, 218, 1, '#bdb6a8', 'f', ['a', '#3a3a3c'], 'n', -1, 0]] },
    { e: 4.5, d: 12, list: [
      [218.2, 222.2, 3, '#e2e4e6', ['l', '#7f8488'], ['a', '#8f8a84'], ['b', '#5f86b8'], -1, 0, { flank: ['w', '#e8e7e2'], rail: ['bars', '#a9adb0'] }],
      [222.4, 225.8, 3, '#e6dac0', 'f', ['a', '#ecebe4'], ['w', '#4f8fc0'], -1, 0, { flank: ['w', '#ddd0b4'], low: '#d8bf86' }],
      // beyond the lane: blue trimmed house with plants on its balconies
      [228.6, 232.4, 4, '#cdcdb8', 'f', ['a', '#5f5a5c'], ['b', '#5f82bc'], -1, 0, { flank: ['n', '#c4c0ae'], rail: ['art', '#7f9ccc'], vine: 2, pots: 10 }],
    ] },
    { e: 7, d: 8, list: [[232.6, 235, 1, '#a9a49a', 'f', 'd', 'n', -1, 0, 1]] },
    { e: 4.5, d: 12, list: [[235.2, 240.2, 2, '#cbb48a', ['m', '#6f6a64'], ['x', '#8f8a82'], ['b', '#6a5a48'], -1, 0, { rail: ['bars', '#5f5a54'] }]] },
    { e: 4.6, d: 11, list: [[240.4, 247.6, 1, '#6a645e', ['m', '#8a8f92'], 'o', 'n', ['HÀNG TIÊU DÙNG', 1.4, '#2f86c8', '#ffe14a'], 0, { room: 'goods' }]] },
    { e: 4.5, d: 12, list: [[247.8, 252.8, 3, '#bcc6d2', 'f', ['a', '#b9a888'], ['w', '#e8eaec'], -1, 0, { flank: ['n', '#aeb8c4'] }]] },
    // corner of the side street: tall white house, balconies on two sides
    { e: 4.6, d: 10, list: [[268, 273, 3, '#eeeeec', 'f', ['x', '#c8b89c'], ['b', '#4a4e54'], -1, 0, { flank: ['w', '#eeeeec'], rail: ['bars', '#5a5f64'], top: ['bars', '#5a5f64'] }]] },
    { e: 4.6, d: 9, list: [[273.2, 279.6, 1, '#d8c79a', 'f', ['c', '#8a4a34'], 'n', -1, ['p', '#8a3f38', 1.1], { top: ['posts', '#dcb84a'] }], [279.8, 286.6, 2, '#a8553f', ['m', '#6a5a4c'], ['a', '#8f8a84'], ['l', '#7a5a48'], ['IN ẤN · QUẢNG CÁO', 2.6, '#3f8fc8', W], 0], [286.8, 294.4, 3, '#b8ab96', ['g', '#7a6a5a'], ['a', '#5f7a68'], 'b', -1, 0, { rail: ['posts', '#cfc6b4'] }], [294.6, 301.8, 1, '#3f78ae', ['m', '#5a6a78'], ['s', '#3f78ae'], 'n', -1, 0]] },
    // ---- RIGHT: hall of the pagoda behind its gate (the hall of the communal house, s 23-32, is already in pho-phung-khac-khoan.mjs)
    { e: -11, d: 9, list: [[58.6, 72, 1, '#e4d3a0', ['h', '#a8553f'], 'v', 'n', -1, 0, 1]] },
    { e: -5.4, d: 11, list: [
      [82, 92, 2, '#d3d1c9', 'f', ['a', '#c4c2ba'], ['w', '#7a4a42'], -1, 0, { flank: ['n', '#b4b2aa'], h: [4, 3.2] }],
      [92.2, 95.2, 1, '#e4e4e0', 'f', ['c', '#6a6a68'], 'n', -1, 0],
      [95.4, 100.6, 3, '#eceae4', ['g', '#c04a44'], ['a', '#5a3f36'], ['b', '#6a6f7a'], -1, 0, { rail: ['bars', '#a9adb0'], flank: ['n', '#d8d6cf'] }],
    ] },
    { e: -5.2, d: 5.6, list: [[100.8, 108, 1, '#a8a49a', ['m', '#4a4744'], ['a', '#cdb890'], 'n', -1, 0], [108.2, 115.8, 1, '#8f8f8c', ['m', '#4a4744'], ['c', '#3a3a3c'], 'n', -1, 0]] },
    { e: -11, d: 6, list: [[103.4, 109.8, 2, '#c9cac6', ['g', '#b04a48'], 'd', ['w', '#4a4a50'], -1, 0], [110, 115.8, 2, '#cfcabd', 'f', 'd', 'w', -1, 0, 1]] },
    { e: -5.2, d: 11, list: [
      [116, 121.8, 2, '#cdbfa4', 'f', ['a', '#6a4636'], 'b', -1, ['p', '#b8443c', 1], { rail: ['posts', '#d8c8a0'] }],
      [122, 126.2, 1, '#c9c6bc', ['m', '#8f9498'], ['f', '#a9b0ae'], 'n', -1, 0],
      [126.4, 133.4, 3, '#dfd8c2', 'f', 'g', 'b', ['CHÁO DINH DƯỠNG', 1.2, '#d0202c', W], 0, { rail: ['posts', '#d8e0d4'] }],
      [133.6, 140.2, 3, '#e6e2d4', ['r', '#6f7478'], ['x', '#bba988'], ['b', '#5a4438'], -1, 0, { low: '#6fc0c8', rail: ['bars', '#e4d08a'] }],
      [140.4, 146.8, 3, '#e8cb8e', ['r', '#a8443c'], ['a', '#6a625c'], ['b', '#6a5238'], -1, 0, { flank: ['n', '#8a857a'], rail: ['posts', '#e0b86a'], top: ['posts', '#e0b86a'], pots: 4 }],
    ] },
    { e: -6.4, d: 10, list: [[158.2, 164.2, 4, '#d6d6d4', 'f', ['a', '#4a4a4c'], 'b', -1, 0, { flank: ['w', '#c9c9c8'], rail: ['bars', '#a9adb0'] }]] },
    { e: -5.2, d: 5, list: [[164.4, 169.8, 1, '#d8cfc0', ['m', '#8a5a4a'], ['f', '#d8d2b0'], 'n', -1, 0]] },
    { e: -10.4, d: 6.4, list: [[178.6, 186.4, 2, '#e09a48', 'f', 'd', ['b', '#6a4a30'], -1, ['p', '#3f6f60', 2.4], { rail: ['bars', '#e8e4d8'] }]] },
    { e: -5.4, d: 5, list: [[187.8, 191.4, 1, '#d8d6d0', ['m', '#a9aaa4'], ['c', '#a9a69c'], 'n', -1, 0], [193.4, 197.8, 1, '#a89a86', ['m', '#7a4a38'], ['a', '#8a4636'], 'n', -1, 0]] },
    { e: -5.2, d: 11, list: [
      [198, 210.2, 3, '#f0f0ee', 'f', ['x', '#d8cc9a'], ['w', '#a9b4c0'], ['RÈM CỬA', 2, '#eeeeec', RD], 0, { flank: ['n', '#e4e4e2'], low: '#4a4a50' }],
      [216.2, 222.4, 2, '#c6c8c4', ['m', '#8f9498'], ['f', '#d8bf6a'], ['w', '#3f6fae'], -1, 0, { flank: ['n', '#b9b6ac'] }],
      [222.6, 231.2, 2, '#d8b884', 'f', 'o', ['b', '#6a4a34'], -1, ['s', '#3a62b0', 1.5], { room: 'garage', rail: ['bars', '#7a4a34'] }],
    ] },
    { e: -4.8, d: 5, list: [[210.4, 216, 1, '#8f7f6a', ['m', '#7a5a4a'], ['a', '#8a6a5a'], 'n', -1, 0]] },
    { e: -10.4, d: 6.4, list: [[210.6, 215.8, 2, '#c9bfa2', ['g', '#a8483c'], 'd', ['w', '#6fa8b0'], -1, 0]] },
    { e: -4.8, d: 4.6, list: [[231.4, 238.6, 1, '#dcc796', ['m', '#5f5650'], ['a', '#b8902c'], 'n', -1, 0], [238.8, 246.4, 1, '#a9a498', 'f', ['a', '#6a4034'], 'n', -1, ['p', '#b5533f', 1]]] },
    { e: -9.8, d: 7, list: [[238.8, 246.2, 3, '#e4e4ea', ['g', '#b0483c'], 'd', ['w', '#7a4a3a'], -1, 0]] },
    { e: -5, d: 11, list: [
      [246.8, 254.6, 3, '#b4ccd8', 'f', ['a', '#8a7a70'], ['b', '#7a4a34'], -1, 0, { rail: ['bars', '#e8eaec'], flank: ['n', '#d8dadc'] }],
      [265.3, 272.5, 3, '#b9cadb', ['r', '#6f7a84'], ['a', '#7a5a44'], 'b', -1, 0, { flank: ['w', '#dcd8cc'], rail: ['bars', '#dfe2e4'], low: '#a8604a' }],
    ] },
    { e: -5.4, d: 8, list: [[272.8, 279.6, 1, '#dcdcd8', ['m', '#8f9498'], ['x', '#5f7f60'], 'n', -1, 0], [279.8, 287.2, 3, '#dadedf', 'f', ['x', '#b8a888'], ['w', '#7f8f98'], -1, '#2f4fa0', { low: '#9aa0a0', flank: ['n', '#d8d6cc'] }]] },
  ],
  known: [],
  boxes: [
    // left: blue-grey yard wall with its gate under tiles, small green gate, wall of bare bricks before the lane
    ...wall(56, 61.6, 4.8, 2.1, '#a9b2c0', '#8f98a6'), ...gate(62, 68.2, 4.8, { post: '#9aa6b4', leaf: '#6a4634', h: 2.6, open: false }), ...tiled(61.6, 68.6, 4.8), ...wall(68.6, 73.6, 4.8, 2.1, '#a9b2c0', '#8f98a6'),
    ...gate(74, 76.6, 4.8, { post: '#a89a80', leaf: '#3f5f4c', h: 2.4, open: false }), ...tiled(73.8, 76.8, 4.8, 2.5), ...tintWall(77, 82.8, 4.8, { h: 1.9 }),
    // green iron fence of the wide house; gates under tiles at 150 and 172; iron gate with a yellow plinth before the yellow house
    ...fence('rail', 127.2, 138, 4.8, { h: 2.4, col: '#e0dac8' }), ...gate(149.6, 154, 4.8, { post: '#8a8a88', leaf: '#4a4440', h: 2.6, open: false }), ...tiled(149.4, 154.2, 4.8, 2.7),
    ...gate(171.8, 176, 4.7, { post: '#e4d6a8', leaf: '#6a625a', h: 2.6, open: false }), ...tiled(171.6, 176.4, 4.7, 2.7), ...fence('rail', 176.4, 181.6, 4.7, { h: 2.2, col: '#d8b45a' }),
    ...wall(181.8, 184.4, 4.7, 1.9, '#d6d4cc', '#b9b6ac'), ...gate(184.6, 187.4, 4.7, { post: '#d6d4cc', leaf: '#5f86b0', h: 2.3, open: false }), ...wall(187.6, 193.4, 4.7, 2, '#e2e0d8', '#b9b6ac'),
    ...gate(232.7, 235, 4.7, { post: '#b0a898', leaf: '#8a7a5a', h: 2.4, open: false }), ...tiled(232.6, 235, 4.7, 2.5),
    // right: gate of the communal house: grey columns, red doors, side walls with red panels
    ...[31.8, 33.4, 37, 38.6].flatMap((s, i) => column(s, -5.4, i % 3 ? 4.3 : 3.4, '#a8a69c', '#8f8d84')), [35.2, -5.5, 1.5, 0.05, 0.2, 3.1, '#8a2f28', 1], [35.2, -5.4, 1.7, 0.35, 3.3, 4, '#a8a69c', 0], [35.2, -5.4, 2, 0.7, 4, 4.18, '#6a6862', 0], [35.2, -5.4, 1.6, 0.4, 4.18, 4.5, '#6a6862', 0], [32.6, -5.4, 0.45, 0.1, 0, 2.6, '#a83a30', 1], [37.8, -5.4, 0.45, 0.1, 0, 2.6, '#a83a30', 1], [35.2, -4.7, 1.9, 0.5, 0, 0.18, '#a8443c', 1],
    ...wall(39.2, 47, -5.3, 2.1, '#cfc4a6', '#a89a78'),
    // yellow wall and gate of the pagoda, red steps along its whole front
    ...wall(47, 56.4, -5.3, 2.2, '#e2cd8c', '#b9a468'), ...column(57, -5.8, 5, '#ecd9a6', '#c98a4a'), ...temple(58.6, 60.4, -6, 2.9, false), ...temple(61.6, 66.4, -6.1, 3.9, true), ...temple(67.6, 69.4, -6, 2.9, false), ...column(71.6, -5.8, 5, '#ecd9a6', '#c98a4a'),
    [64, -5, 6.2, 0.35, 0, 0.16, '#a8443c', 1], [64, -5.3, 5.8, 0.3, 0, 0.32, '#a8443c', 1], [61, -6, 0.5, 0.1, 0, 2.4, '#e4cf96', 1], [67, -6, 0.5, 0.1, 0, 2.4, '#e4cf96', 1], [70.4, -6, 0.9, 0.1, 0, 2.4, '#e4cf96', 1], [57.9, -6, 0.6, 0.1, 0, 2.4, '#e4cf96', 1],
    ...wall(72.2, 74.6, -5.5, 2.2, '#ead9aa', '#b9a468'), ...fence('site', 74.8, 81.8, -5, { h: 2.6, col: '#a4b0ba' }),
    // netting before the overgrown plot, gate and stained wall of the orange house, wall before the garage
    ...netFence(151, 157.8, -4.9, { h: 2 }), ...wall(170, 173.8, -5.2, 1.9, '#d6d2c6', '#8a857a'), ...gate(174, 177.2, -5.2, { post: '#e0ddd2', leaf: '#35584a', h: 2.4, open: false }), ...wall(177.4, 187.6, -5.2, 1.5, '#d8d4c6', '#a39c8a'), ...blockWall(191.5, 193.2, -5.4, { h: 1.7 }),
    // white wall with pink lattice panels, brick wall before Đường La Thành
    ...wall(254.8, 258.4, -5, 1.9, '#e8e6e0', '#d8d5cc'), ...[255.7, 257.5].map(s => [s, -4.85, 0.75, 0.02, 0.5, 1.6, '#c99a90', 0]), ...tintWall(288.4, 293, -5.2, { h: 1.9 }),
  ],
  plants: [
    [29, 14, 'cau', 0.9], [59.5, 7.6, 'xoai', 0.9], [66.8, 9.4, 'cau', 1], [70.5, 7.2, 'cauvua', 1.1], [72.6, 9.4, 'cau', 1], [75.2, 9.8, 'cau', 1], [80, 6.8, 'sau', 1.15], [111, 5.4, 'bui', 0.6], [152, 6.2, 'xoai', 0.8], [182.8, 5.6, 'cau', 0.9], [185.6, 5.7, 'cau', 0.9], [190.4, 6.6, 'xoai', 0.9],
    [33, -9.2, 'sau', 1.1], [38.4, -8.4, 'nhan', 0.9], [43.6, -7.6, 'bangdo', 0.8], [49, -8.4, 'cauvua', 0.8], [53.4, -8.6, 'sau', 1.1], [76.4, -7.8, 'sau', 1.2], [80, -7.6, 'sau', 1], [152.6, -7, 'bui', 1], [155.6, -8.4, 'chuoi', 0.9], [156.2, -6.6, 'bui', 0.9], [172, -8, 'nhan', 1], [175.6, -9, 'xoai', 0.9], [192.4, -7.2, 'giay', 0.9], [255.6, -7.2, 'nhan', 0.7], [257.4, -7.8, 'xoai', 0.7], [289.6, -7, 'bui', 0.9], [292, -7.4, 'xoai', 0.8],
  ],
};
