// Quốc lộ 32 - Đường Hồ Chí Minh, metres 2130-3000 (open country between the last sheds of the first village and the milk shops), one place every 60-80 m, every 20 m along the row of shops s 330-420; noted by eye in Street View, no picture is copied.
// Pictures: Google car, summer (after 2022, no date shown). Places and widths of the houses from the satellite outlines, good to about 3 m.
// line = middle of the road (s 0 = metre 2130 of the whole road), s runs to the north-west, e = metres to the side, + = left (south-west), - = right (north-east).
// Left: rice and lotus all the way, nothing built. Right: hall behind a fence with palms, furniture store of three storeys s 66-95, flooded field, row of shops with a narrow yellow guest house s 332-400, filling station s 401-416 (not one of the game's two: canopy and pumps only), stone and grave yard s 555-620, factory halls behind trees and fences s 636-830.
// EMPTY on purpose: left all; right s 98-150, 200-322, 418-500, 512-550, 850-870 (rice, marsh, weeds).
// The halls more than 35 m from the road are the mapped ones; a last 1 = look is a guess.
const board = (s0, s1, e, y0, y1, col, band = null) => [[(s0 + s1) / 2, e, (s1 - s0) / 2, 0.06, y0, y1, col, 0], ...(band ? [[(s0 + s1) / 2, e - Math.sign(e) * 0.07, (s1 - s0) / 2 - 0.2, 0.02, y0 + (y1 - y0) * 0.35, y0 + (y1 - y0) * 0.7, band, 0]] : []), ...[s0 + 0.1, s1 - 0.1].map(s => [s, e + Math.sign(e) * 0.1, 0.05, 0.05, 0, y1, '#7d8082', 1])];
/** Fence of a factory: low wall, posts and rails. */
const fence = (a, b, e, col = '#d8c79a') => { const n = Math.max(1, Math.round((b - a) / 6)), w = (b - a) / n; return [[(a + b) / 2, e, (b - a) / 2, 0.1, 0, 0.6, col, 1], [(a + b) / 2, e, (b - a) / 2, 0.03, 0.9, 1.7, '#4a5a55', 0], ...Array.from({ length: n + 1 }, (_, i) => [a + i * w, e, 0.18, 0.18, 0, 2, col, 0])]; };
/** Yellow warning plate and red-white guide post of the road. */
const post = (s, e) => [[s, e, 0.06, 0.06, 0, 0.9, '#e9e6e0', 0], [s, e, 0.065, 0.065, 0.55, 0.8, '#c22f2a', 0]];
export default {
  name: 'Quốc lộ 32 - Đường Hồ Chí Minh', len: 870, reach: 40,
  line: [[21.1683611,105.4625298],[21.1710423,105.4575259],[21.1713115,105.4570245],[21.1715861,105.4565265],[21.1718542,105.4560244],[21.1722619,105.4552583]],
  drop: [[322, 420, -46, -4], [58, 98, -56, -15]],
  zone: [[0, 866, 4.5, 40], [0, 326, -30, -4.5], [326, 420, -48, -4.5], [420, 866, -34, -4.5]],
  mouths: [[-1, 503, 3.6], [1, 661, 3], [-1, 654, 3.4]],
  pave: [],
  rows: [
    // furniture store: beige, wide glass, red band over the ground floor
    { e: -22, d: 28, list: [[66.8, 94.6, 3, '#d9c9a8', 'f', 'g', ['g', '#7f9aa8'], ['ĐỒ GỖ · NỘI THẤT', 'full', '#b8302a', '#ffe9b0', 3.4], 0, { h: [4.2, 3.6], flank: ['w', '#d9c9a8'] }]] },
    // shops from the lane: low house under a red roof, repair shop with a high board, open shed, guest house shop with a blue grille, narrow tower
    { e: -13, d: 9, list: [[331.8, 342, 1, '#8a5a4a', ['m', '#8f3f34'], 'o', 'n', -1, '#8a5a4a']] },
    { e: -12, d: 10, list: [[344, 349.4, 1, '#cfccc2', ['m', '#8f3f34'], ['a', '#a9aaa4'], 'n', ['CƠ KHÍ · HÀN XÌ', 2.4, '#e6e2e0', '#b8302a'], 0], [353.6, 362, 1, '#8a8478', ['m', '#8f4a3c'], 'e', 'n', -1, 0]] },
    { e: -26, d: 10, list: [[341.4, 347, 3, '#d3bf98', ['g', '#7a5a4a'], 'd', 'w', -1, 0]] },
    { e: -8, d: 11, list: [[363.4, 368.6, 1, '#8a8478', ['m', '#8f3f34'], 'o', 'n', ['QUÁN ĂN', 0.8, '#a8483c', '#ffe9b0'], '#a8483c'], [368.9, 373.5, 1, '#b9b8b0', 'f', ['a', '#5f7f98'], 'n', ['NHÀ NGHỈ', 1.9, '#e6e4d2', '#c89a2e'], 0], [373.8, 379, 1, '#7f7a70', 'm', 'o', 'n', -1, '#d9d6cc']] },
    { e: -20, d: 20, list: [[368.4, 373.4, 6, '#e0a02e', 'f', 'd', 'w', -1, 0, { flank: ['n', '#e6d2a8'] }]] },
    { e: -11.4, d: 8, list: [[379.4, 384, 1, '#8f8c84', 'm', ['x', '#7d8084'], 'n', -1, 0], [384.2, 389.4, 1, '#c9c6c0', 'f', ['x', '#c9c4b4'], 'n', ['ĐIỆN THOẠI · PHỤ KIỆN', 1.5, '#c8262e', '#fff'], 0], [389.6, 394.6, 1, '#8f8c84', 'm', ['x', '#6f7276'], 'n', -1, 0], [395, 400.2, 1, '#7f7c74', 'm', ['x', '#6f7276'], 'n', -1, 0, 1]] },
    { e: -20.4, d: 14, list: [[374, 379, 3, '#a9b0b6', ['g', '#5a606a'], 'd', ['b', '#8a9098'], -1, 0], [379.2, 383.8, 3, '#8f9aa6', ['g', '#5a606a'], 'd', 'b', -1, 0], [384, 389, 3, '#d3b05a', ['h', '#b08a3a'], 'd', ['b', '#c9a04a'], -1, 0], [389.2, 394.4, 3, '#9fb6c4', ['g', '#4f6f8f'], 'd', 'b', -1, 0], [394.6, 399.6, 3, '#b4b8b8', ['g', '#5a606a'], 'd', ['b', '#8a9098'], -1, 0]] },
    { e: -33, d: 9, list: [[399.4, 415, 1, '#dfe2e0', 'f', 'g', 'n', -1, 0]] },
    // sheds of the stone yard
    { e: -36, d: 6, list: [[566, 583, 1, '#6a7f78', ['m', '#5f7a70'], 'e', 'n', -1, 0, 1]] },
  ],
  known: [],
  boxes: [
    // fence with pillars before the hall and the store, transformer pole of the flooded field
    ...fence(18, 62, -14), ...fence(66, 80, -16, '#d8c9a8'), ...fence(86, 96, -16, '#d8c9a8'), [83, -16, 0.3, 0.3, 0, 2.8, '#c9a878', 1], [79.8, -16, 0.3, 0.3, 0, 2.8, '#c9a878', 1],
    [302, -8, 0.16, 0.16, 0, 9, '#9a9a94', 1], [302, -8, 0.8, 0.4, 5, 6.2, '#8a9094', 0], ...board(94, 100, 11, 3, 6.4, '#c9ccd0', '#3f7ab0'),
    // boards and tarpaulin before the shops
    ...board(343, 344.6, -10.4, 0.2, 2.4, '#e6e4e0', '#b8302a'), [351, -14, 1.6, 0.05, 0, 2.3, '#c9b48a', 1], ...board(385.4, 386.6, -9.4, 0.3, 2.2, '#c8262e'),
    // filling station: canopy blue over red, two columns, pumps, gate wall of the house beside
    [408, -25, 7, 4, 4.8, 5.8, '#2a4aa0', 0], [408, -25, 7.02, 4.02, 4.6, 4.8, '#c23a30', 0], ...[403, 413].map(s => [s, -25, 0.25, 0.25, 0, 4.6, '#d8d2c4', 1]), ...[405, 407, 409, 411].flatMap(s => [[s, -25, 0.32, 0.5, 0.15, 1.75, '#dfe2e6', 1], [s, -25, 0.33, 0.51, 1.75, 2.1, '#2a4aa0', 0]]), [408, -25, 5, 0.9, 0, 0.15, '#a9a89f', 0], [399.8, -17, 0.12, 5, 0, 2.6, '#dfe2e4', 1], [399.8, -11.9, 0.3, 0.3, 0, 3, '#5f7fb0', 1],
    // big picture board on a steel frame, drive to the village
    [512, -13, 5, 0.3, 4.6, 9.6, '#c8402e', 0], [510.4, -12.68, 3, 0.02, 5.6, 9, '#e0b04a', 0], [514.6, -12.68, 2, 0.02, 5.4, 8.4, '#6fa8d0', 0], ...[509, 515].flatMap(s => [[s, -13.6, 0.12, 0.12, 0, 9.4, '#6a6f72', 1], [s + 0.7, -13.6, 0.08, 0.08, 0, 4.6, '#6a6f72', 0]]),
    // stone yard: rows of cut stone and small grave houses
    ...Array.from({ length: 34 }, (_, i) => { const s = 562 + (i * 7.7) % 50, e = -15 - (i * 3) % 5 * 3, big = i % 6 === 0; return [s, e, big ? 0.9 : 1.1, big ? 0.7 : 0.6, 0, big ? 1.7 : 0.5 + (i % 3) * 0.2, big ? '#a8543f' : i % 2 ? '#b9b8b2' : '#8f938f', 1]; }), ...[566, 578, 596].flatMap(s => [[s, -21, 1.1, 0.9, 0, 1.6, '#a8543f', 1], [s, -21, 1.4, 1.2, 1.6, 1.85, '#7a3a30', 0]]),
    // factory fence with pillars, gates; blue hut
    ...fence(637, 652.4, -26, '#d8c79a'), ...fence(656.8, 672, -26, '#d8c79a'), ...fence(680, 722, -26, '#d8b86a'), ...fence(730, 768, -26, '#d8b86a'), [676, -26, 3.6, 0.06, 0, 1.6, '#c9ccd0', 1], [691, -33, 6, 3.4, 0, 3.2, '#4f7f9a', 1], [691, -33, 6.3, 3.7, 3.2, 3.45, '#3f6a84', 0],
    ...board(719.6, 721.6, -12, 1.8, 4.4, '#3f9a6a', '#e6efe8'), ...fence(776, 808, -28, '#d8b06a'), ...fence(814, 832, -28, '#d8b06a'), [811, -28, 2.6, 0.06, 0, 1.9, '#a9b0b2', 1],
    ...[548, 612, 730, 760, 790, 846].flatMap(s => [...post(s, 6), ...post(s + 8, -6)]),
  ],
  fence: [],
  trees: { size: 1, rows: [
    [-11, 6, 4, 60, 'cau'], [-17, 7, 2, 62, 'bang'], [-12, 9, 66, 96, 'cau'], [-10, 6, 156, 184, 'chuoi'], [-14, 6, 160, 186, 'chuoi'], [-14, 5, 312, 328, 'xoai'], [-11, 5, 416, 424, 'xoai'],
    [-12, 5, 488, 508, 'bang'], [-22, 5, 638, 670, 'sau'], [-29, 6, 640, 672, 'keo'], [-20, 5, 704, 724, 'keo'], [-24, 5, 702, 726, 'sau'], [-20, 5, 734, 768, 'keo'], [-24, 5, 732, 766, 'sau'], [-30, 5, 776, 808, 'keo'], [-25, 6, 814, 834, 'sau'], [-29, 5, 816, 836, 'sau'],
    [9, 7, 386, 400, 'chuoi'], [8.6, 3, 409, 412, 'xoai'], [12, 14, 520, 560, 'bui'],
  ], gaps: [] },
  plants: [
    [383, -9.6, 'bang', 1.7], [391.4, -9.4, 'xoai', 1.4], [397.6, -10, 'xoai', 1.4], [401, -13, 'xoai', 1.3], [351.6, -11.4, 'chuoi', 1], [352.6, -13, 'chuoi', 1.1], [417.6, -20, 'xoai', 1.4], [342.6, -10.6, 'xoai', 1.1], [330.4, -11, 'xoai', 1.5],
    [494, -9, 'troila', 1], [517, -9, 'bui', 1], [631, -11, 'keo', 1.1], [848, 17, 'nhan', 1.6], [853, 18, 'nhan', 1.5], [858, 15.6, 'nhan', 1.6], [864, 14, 'nhan', 1.7], [845, 21, 'chuoi', 1], [868, 12, 'xoai', 1.3], [656, 10, 'cau', 0.8],
    ...Array.from({ length: 12 }, (_, i) => [20 + i * 26, 8 + (i % 3) * 2, i % 2 ? 'co2' : 'bui', 0.8]), ...Array.from({ length: 14 }, (_, i) => [430 + i * 28, 7.6 + (i % 3) * 1.6, i % 2 ? 'co2' : 'bui', 0.8]), ...Array.from({ length: 10 }, (_, i) => [200 + i * 11, -8.4 - (i % 3), i % 2 ? 'co2' : 'bui', 0.8]),
  ],
  palms: [[402.6, 7.4], [405.6, 7.8]],
};
