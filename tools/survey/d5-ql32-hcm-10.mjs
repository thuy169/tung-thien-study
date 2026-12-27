// Quốc lộ 32 - Đường Hồ Chí Minh, metres 4600-5388 (rice and bananas, then a workshop yard at s 520-600 and the first shops before the junction at s 673-788, all on the right), one place every 60-120 m in the open, every 20 m along the houses; noted by eye in Street View, no picture is copied.
// Pictures: Google car, summer (after 2022, no date shown), a few of March 2023 uploaded by a user. Order and looks from the pictures, places and widths from the satellite outlines, good to about 4 m.
// line = middle of the road (s 0 = metre 4600 of the whole road), s runs to the north-west, e = metres to the side, + = left (south-west), - = right (north-east).
// Left: rice to the end of the line, street lamps, red banners, one bank with trees; nothing built. Right: bananas, ponds, one low house far back s 388; workshop with stacks of iron s 526-556, eating place with a blue board s 558, tiled houses, shop with a red roof s 578; thicket; from s 673 a closed row of low shops under big trees, orange gate of a garden restaurant s 717, gold shop with a pink front s 736.
// The road is level all the way: no bridge ramp in the pictures.
// EMPTY on purpose: left all; right s 0-380, 400-508, 600-672 (field, ponds, bananas, thicket).
// A last 1 = mostly hidden by trees or by the row in front, the look is a guess.
const board = (s0, s1, e, y0, y1, col, band = null) => [[(s0 + s1) / 2, e, (s1 - s0) / 2, 0.06, y0, y1, col, 0], ...(band ? [[(s0 + s1) / 2, e - Math.sign(e) * 0.07, (s1 - s0) / 2 - 0.2, 0.02, y0 + (y1 - y0) * 0.35, y0 + (y1 - y0) * 0.7, band, 0]] : []), ...[s0 + 0.1, s1 - 0.1].map(s => [s, e + Math.sign(e) * 0.1, 0.05, 0.05, 0, y1, '#7d8082', 1])];
const canopy = (a, b, e0, e1, col, h = 2.6) => [[(a + b) / 2, (e0 + e1) / 2, (b - a) / 2, Math.abs(e1 - e0) / 2, h, h + 0.12, col, 0], ...[a + 0.1, b - 0.1].flatMap(s => [e0, e1].map(e => [s, e, 0.05, 0.05, 0, h, '#8f9498', 1]))];
/** Braced pole of the power line: two legs leaning together. */
const brace = (s, e) => [[s, e, 0.09, 0.09, 0, 5, '#4a463e', 1], [s + 0.9, e, 0.08, 0.08, 0, 3.4, '#4a463e', 0]];
export default {
  name: 'Quốc lộ 32 - Đường Hồ Chí Minh', len: 788, reach: 40,
  line: [[21.1821153,105.4440961],[21.1849735,105.4407742],[21.1851562,105.4405609],[21.1853402,105.4403489],[21.1869464,105.438523]],
  drop: [[500, 787.5, -52, -4]],
  zone: [[0, 788, 4.5, 60], [0, 500, -26, -4.5], [500, 600, -54, -4.5], [600, 670, -30, -4.5], [670, 788, -46, -4.5]],
  pave: [],
  rows: [
    // workshop: green shop of two storeys behind trees, grey hall, eating place before a narrow house, tiled houses, shop with a red roof
    { e: -23, d: 15, list: [[522, 540, 2, '#6fa8a0', 'f', 'o', ['w', '#4f7a78'], -1, '#a9a69c']] },
    { e: -29, d: 18, list: [[544, 557, 1, '#8f9698', ['m', '#8a9294'], ['s', '#8f9698'], 'n', -1, 0, { h: [5, 3] }]] },
    { e: -16, d: 6, list: [[558.4, 565.4, 1, '#8a7a68', 'm', 'o', 'n', ['QUÁN ĂN', 1.6, '#2f8ac8', '#ffe9a0'], '#2f62b0']] },
    { e: -22.4, d: 11, list: [[558, 564, 3, '#c9b08a', ['h', '#5a4a44'], 'd', ['b', '#8a6a50'], -1, 0]] },
    { e: -27, d: 14, list: [[566, 573.6, 1, '#c9b8a0', ['h', '#b0482e'], 'h', 'n', -1, 0], [574, 582.6, 1, '#c9b8a0', ['h', '#b0482e'], 'h', 'n', -1, 0, 1]] },
    { e: -14.4, d: 9, list: [[576, 583.4, 1, '#6a5a50', ['m', '#a8443a'], 'o', 'n', ['CƠ KHÍ · HÀN XÌ', 1.4, '#2f7ac8', '#eef4fa'], 0]] },
    { e: -20, d: 7, list: [[592.8, 598.4, 1, '#d8a04a', ['h', '#c0583a'], ['x', '#a9a49a'], 'n', -1, 0]] },
    // row before the junction: open garage, eating place in yellow, blue shop, stall in green, dark garage under red and white boards
    { e: -14, d: 12, list: [[673.6, 681, 1, '#c4ba98', 'f', 'e', 'n', -1, '#5a6a5c'], [681.3, 687.4, 1, '#c9a85a', 'f', 'o', 'n', ['CƠM BÌNH DÂN', 1.6, '#d8cc5a', '#c23a2c'], 0]] },
    { e: -11, d: 9, list: [[688.2, 692, 1, '#d8b04a', 'f', ['x', '#3a4a8a'], 'n', -1, 0], [692.2, 695.8, 1, '#5f8ac0', 'f', 'o', 'n', ['TẠP HÓA THANH HÀ', 1.5, '#3f9a5a', '#eef4e8'], '#2f5fb0']] },
    { e: -14, d: 16, list: [[696.6, 704, 1, '#5a5450', 'f', 'e', 'n', [['SƠN NƯỚC', 1.5, '#c23a3a', '#ffe9b0', 3.7, 0, 0.5], ['GARA Ô TÔ', 1.5, '#d8d6d4', '#c23a3a', 3.7, 0.5, 1]], 0, { h: [3.9, 3] }], [704.4, 709.8, 1, '#c9c6bc', 'f', ['f', '#b0b3b4'], 'n', ['NHÔM KÍNH', 1.6, '#3f9a98', '#eef4f2'], 0], [710, 714.6, 1, '#b9b6ac', 'f', ['c', '#a9acae'], 'n', -1, 0]] },
    // garden restaurant far back, orange shop, gold shop with a pink front, grey gate house, white garage, yellow board
    { e: -31, d: 16, list: [[718, 726, 1, '#8a6a50', ['h', '#a8503a'], 'o', 'n', -1, 0, 1]] },
    { e: -12.6, d: 12, list: [[727.6, 732.8, 2, '#d8643a', 'f', 'g', 'n', ['TRANG ĐIỂM CÔ DÂU', 'full', '#e08a4a', '#fff2d8', 3.5], 0], [733, 738.6, 2, '#e08a9a', ['g', '#a84a4a'], 'g', 'n', ['VÀNG BẠC', 'full', '#d87a94', '#ffe9b0', 3.4], 0], [739, 743.4, 1, '#cfd0ce', 'f', ['f', '#9aa0a8'], 'n', ['PHÒNG KHÁM', 2.2, '#b83038', '#ffe9b0'], 0], [743.6, 748, 1, '#c4c0b4', 'f', ['x', '#8a8472'], 'n', -1, 0]] },
    { e: -13.4, d: 9, list: [[748.8, 758, 1, '#8a7a50', 'm', 'o', 'n', ['QUÁN ĂN', 1.6, '#e0b43a', '#c23a2c'], '#2f6ab8']] },
    // blue house over a green shutter, cream garage, glass shops with a blue board, stall under a blue and yellow cloth
    { e: -13, d: 11, list: [[758.6, 763.6, 3, '#8fb4d4', 'f', ['x', '#5f9a72'], ['w', '#dfe8f0'], ['SỬA ĐIỆN THOẠI', 1, '#e6eaec', '#3f3f42'], 0], [764.2, 771, 1, '#cfc49c', 'f', ['u', '#8fae88'], 'n', -1, 0], [771.4, 776, 1, '#6f8a80', 'f', 'g', 'n', ['ĐIỆN THOẠI · PHỤ KIỆN', 1.3, '#4f9ad0', '#fff'], 0], [776.2, 780.8, 1, '#6f8a80', 'f', 'g', 'n', -1, 0], [781.4, 787.6, 1, '#6a5a50', 'm', 'o', 'n', -1, '#2f7ac0']] },
    { e: -27, d: 11, list: [[704.8, 712, 3, '#d0c4ae', 'f', 'd', ['b', '#a89878'], -1, 0, 1], [746.6, 752, 3, '#c9b8a0', 'f', 'd', 'w', -1, 0, 1], [765.4, 772.6, 3, '#9fbcd8', 'f', 'd', ['b', '#dfe6ee'], -1, 0], [775, 781.4, 2, '#dfe2e2', ['g', '#6a7a88'], 'd', 'w', -1, 0]] },
  ],
  known: [],
  boxes: [
    // left: banners on the lamp posts, braced poles, field bank
    ...[60, 340, 540, 640].map(s => [s, 7, 0.45, 0.05, 2.6, 5, '#c8363a', 0]), ...[548, 652, 698, 738].flatMap(s => brace(s, 11)), ...[4, 420, 590, 646, 694, 746].map(s => [s, 9.6, 0.13, 0.13, 0, 9, '#b9b0a0', 1]), [586, 24, 0.5, 14, 0, 0.3, '#a9a69a', 0], [676, 8, 2, 0.06, 1.4, 3, '#a9b0b8', 0],
    // blue sheet fence at the pond
    [342, -14, 9, 0.05, 0.2, 1.9, '#4f8ac0', 1],
    // workshop yard: beams on frames, meter house, sacks, tarpaulins, boards
    [533, -10.6, 5, 0.9, 0, 0.9, '#7a7e80', 1], [533.4, -10.6, 4.4, 0.5, 1, 1.5, '#2f4fa0', 0], [526.4, -9.6, 1.7, 1, 0, 2.3, '#dfe0dc', 1], [526.4, -8.58, 0.4, 0.02, 0.8, 1.6, '#8f9498', 0], ...Array.from({ length: 7 }, (_, i) => [546 + i * 1.5, -13.4 - (i % 2), 0.7, 0.7, 0, 0.8 + (i % 3) * 0.2, i % 3 ? '#cfccc0' : '#7a7a74', 1]), [552.6, -10.4, 1.4, 0.06, 0.2, 1.3, '#d8c8c4', 1], [548.6, -17, 6, 0.08, 0, 2.3, '#3a4458', 1], [510, -11, 9, 0.12, 0, 1.2, '#a89a88', 1],
    ...board(560.6, 565.8, -12.4, 2.8, 4.7, '#2f8ac8', '#ffe9a0'), ...board(566, 568.6, -12.4, 2.4, 4.7, '#d8783a', '#ffe9b0'), [569, -14, 1.6, 0.7, 0, 0.8, '#5a5a58', 1],
    [586, -11.4, 2.8, 0.9, 0, 0.8, '#8a6a50', 1], [588.6, -13, 0.1, 3, 0, 2, '#7a8a90', 1], [599, -14, 0.3, 0.3, 0, 2.4, '#e0a83a', 1], [592, -14, 0.3, 0.3, 0, 2.4, '#e0a83a', 1],
    // row: blue pillar, orange gate with a wheel of leaves, white gate beside it, plants in white pots
    [687.8, -10.8, 0.35, 0.35, 0, 4.4, '#4f7ac0', 1], [697.4, -7.6, 0.14, 0.14, 0, 8, '#b9b4a8', 1], ...[717.8, 725.4].map(s => [s, -12, 0.45, 0.45, 0, 4.2, '#d86a3a', 1]), [721.6, -12, 4.4, 0.5, 3.9, 4.7, '#d8602e', 0], ...Array.from({ length: 9 }, (_, i) => { const a = Math.PI * i / 8; return [721.6 + Math.cos(a) * 1.7, -12, 0.2, 0.08, 4.8 + Math.sin(a) * 1.9, 5.1 + Math.sin(a) * 1.9, '#7a5a7a', 0]; }), [716.4, -12, 0.35, 0.35, 0, 3.9, '#d8a83a', 1], [715.4, -12, 1.6, 0.3, 3.5, 3.9, '#dfe0dc', 0],
    ...[733.4, 738.2].flatMap(s => [[s, -10.8, 0.35, 0.35, 0, 0.8, '#e6e6e2', 1]]), ...canopy(749, 757.6, -9, -13.2, '#2f6ab8', 2.6), [752, -10.4, 1.4, 0.6, 0, 1.1, '#c9a83a', 1], [755.6, -10.4, 0.8, 0.4, 0, 1.6, '#3f8ac0', 1], ...canopy(781.6, 787.8, -8.8, -12.8, '#2f7ac0', 2.7), [784.6, -8.75, 3, 0.04, 1.8, 2.7, '#b9cc4a', 0], [780.6, -9.6, 0.6, 0.06, 0.2, 2.2, '#5f9ad0', 1], [741, -10.6, 2, 0.6, 0, 0.7, '#8f8a80', 1],
  ],
  fence: [],
  trees: { size: 1, rows: [
    [-8.6, 7, 6, 180, 'chuoi'], [-9.4, 11, 60, 230, 'bui'], [-9, 6.4, 190, 330, 'chuoi'], [-8, 4.5, 270, 368, 'bui'], [-12, 7, 292, 328, 'xoai'], [-14, 9, 330, 372, 'xoai'], [-9.4, 8, 372, 500, 'chuoi'], [-20, 9, 440, 520, 'nhan'], [-13, 7, 476, 520, 'xoai'], [-10, 6, 602, 670, 'chuoi'], [-15, 6, 600, 670, 'keo'], [-22, 7, 602, 672, 'nhan'], [-11, 7, 610, 668, 'sau'],
    [8.6, 9, 150, 270, 'chuoi'], [8, 22, 10, 520, 'bui'], [9, 26, 520, 780, 'co2'],
  ], gaps: [] },
  plants: [
    [286, 12, 'nhan', 1.6], [289.6, 14, 'nhan', 1.5], [293, 11.6, 'xoai', 1.6], [297, 15, 'xoai', 1.3], [764, 18, 'bui', 1.2], [772, 17, 'nhan', 1.1],
    [523, -8, 'xacu', 1.3], [530, -8.6, 'sau', 1.6], [534.6, -13, 'sau', 1.6], [540, -12, 'xacu', 1.5], [543, -8.4, 'sau', 1.6], [553.6, -9, 'xoai', 1.7], [557, -8.6, 'troila', 1.2], [566.6, -10, 'xoai', 1.2], [571.4, -9.6, 'xoai', 1.4], [573.6, -12, 'xacu', 1.2], [575, -8.6, 'xoai', 1.4], [586.6, -9.4, 'xoai', 1.6], [590.4, -10, 'xoai', 1.4], [600.6, -9.4, 'xoai', 1.9],
    [676.4, -9, 'sau', 1.6], [683, -8.4, 'sau', 1.7], [690, -8, 'xacu', 1.6], [698.6, -8.6, 'xoai', 1.8], [694, -8.2, 'xoai', 1.7], [715.6, -9, 'xoai', 1.6], [726.6, -9.2, 'xoai', 1.4], [719, -15, 'nhan', 1.3], [724.4, -16, 'nhan', 1.3], [747.6, -8.4, 'sau', 1.7], [743, -8.4, 'keo', 1], [759, -8.6, 'sau', 1.6], [764.6, -8.4, 'sau', 1.8], [772.4, -8.4, 'sau', 1.7], [780.4, -8.6, 'sau', 1.6],
  ],
  palms: [],
};
