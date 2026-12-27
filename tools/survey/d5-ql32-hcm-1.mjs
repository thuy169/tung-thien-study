// Quốc lộ 32 - Đường Hồ Chí Minh, metres 0 to 465 (0 = the fork at the west end of Đường Phú Thịnh, runs north-west), noted by eye in Street View on both sides (Google car: north-east side July 2024, south-west side May 2026);
// between the Google pictures also user pictures of March 2023, which stand 17 m too far back and were corrected by that. No picture is copied. s = metres along the line, e: + = left = south-west, - = right = north-east.
// Line = middle between the two mapped halves (© OpenStreetMap contributors). Strip and kerbs from the satellite picture. The mapped lots of the first 66 m are taken out (drop) and set down again house by house.
// EMPTY, seen: south-west the whole way (rice fields behind a shoulder of red earth that was being dug up in May 2026); north-east 69-81 (yard with a board), 81-137 (trees, dirt entrance), 154-172 (mouth of the hamlet road),
// 215-240 (grass), 265-440 (field behind a row of banana plants).
// "đoán" = guessed (last figure 1): the shop at 56-60.5; storeys and roofs of the second row at 25-53; the back of the public building at 184-206.
import { fence, parasol, canopy } from '../survey-kit.mjs';
const row = (a, b, st, es, kinds, z) => { const l = []; for (let s = a, i = 0; s <= b; s += st, i++) l.push([+(s + (i * 37 % 10 - 5) * 0.2).toFixed(1), es[i % es.length], kinds[i % kinds.length], +(z * (0.88 + (i * 53 % 10) * 0.03)).toFixed(2)]); return l; };
const cong = (a, b, e, { post, leaf, h = 2.7, w = 0.3 }) => [...fence('gate', a + w, b - w, e, { h: Math.min(2.2, h - 0.3), col: leaf }), ...[a, b].map(s => [s, e, w, w, 0, h, post, 1])];
const board = (s, e, y0, y1, h, c) => [[s, e, h, 0.05, y0, y1, c, 0], [s - h + 0.08, e, 0.05, 0.05, 0, y0, '#8f9498', 1], [s + h - 0.08, e, 0.05, 0.05, 0, y0, '#8f9498', 1]], stool = (s, e, c = '#c8322c') => [s, e, 0.18, 0.18, 0, 0.42, c, 1];
export default {
  name: 'Quốc lộ 32 - Đường Hồ Chí Minh', len: 540, reach: 40,
  line: [[21.155979, 105.47775], [21.156192, 105.477571], [21.156404, 105.477392], [21.156617, 105.477213], [21.156829, 105.477034], [21.157042, 105.476854], [21.157254, 105.476675], [21.157467, 105.476496], [21.157679, 105.476317], [21.157892, 105.476138], [21.158104, 105.475959], [21.158317, 105.47578], [21.15853, 105.475601], [21.158742, 105.475422], [21.158955, 105.475243], [21.159167, 105.475063], [21.15938, 105.474884], [21.159588, 105.474699], [21.159798, 105.474517]],
  lanes: [[-1, -1, 520, -6, 7.4], [1, 60, 516, 5, 8.6]],
  nomed: [-3, 1e4], strips: [[0, 9, -0.6, 2.2, { open: 1 }], [9, 198.6, -0.8, 2.2, { shut: 1, head: [1, 0] }], [199, 260, -0.8, 2.2, { shut: 1, head: 0 }], [260, 504, -0.9, 2.2, { shut: 1, head: [0, 1] }], [504, 523, -1, 2, { open: 1 }]],
  drop: [[8, 66, -36, -8]],
  zone: [[4, 465, -36, -10], [2, 465, 9, 40]],
  clear: [[2, 465, -16, -9.6], [2, 465, 9.4, 18]],
  pave: [[10, 66, -12.6, -9.7]],
  rows: [
    { e: -13, d: 12, list: [
      [11.4, 23.9, 1, '#c4c8c8', 'c', 'e', 'n', [['XE MÁY', 1.5, '#c8281e', '#ffffff', 3.2, 0, 0.34], ['XE MÁY', 1.5, '#2f8a4a', '#ffffff', 3.2, 0.35, 0.66], ['XE MÁY', 1.5, '#1f4aa8', '#ffffff', 3.2, 0.67, 1]], 0, { h: [4.8, 3], room: 'garage' }],
      [24.2, 30.8, 1, '#c8c0ac', 'c', 'o', 'n', [['BÚN CHẢ · NEM RÁN', 1.1, '#f0c22a', '#c8281e', 2.7], ['BÚN CHẢ · NEM RÁN', 1.4, '#e8e4da', '#c8281e', 4]], ['s', '#3a6aa8', 2.2], { room: 'eatery' }],
    ] },
    { e: -12.4, d: 12, list: [
      [36.8, 38.8, 1, '#b4aea0', 'c', ['a', '#4a4a4c'], 'n', -1, 0],
      [39, 43.2, 1, '#c4c4bc', 'c', 'o', 'n', [['IN ẤN · QUẢNG CÁO', 1.1, '#1f8a7a', '#ffffff', 2.7], ['IN ẤN · QUẢNG CÁO', 2.2, '#f0c22a', '#c8281e', 0.4, 0, 0.16]], 0, { room: 'goods' }],
      [43.4, 48.5, 1, '#c4c4bc', 'c', 'o', 'n', [['SỮA BỘT · BỈM', 1, '#eef0f2', '#2a5aa0', 2.7], ['SỮA BỘT · BỈM', 1.1, '#2f8a4a', '#ffffff', 3.8]], 0, { room: 'goods' }],
      [51.2, 56, 1, '#b8a890', ['c', '#8a4a38'], ['a', '#8f9296'], 'n', -1, '#a89868'],
      [56.2, 60.5, 1, '#b8a890', ['c', '#8a4a38'], ['a', '#7f7a74'], 'n', -1, 0, 1],
      [65, 69, 1, '#a89c88', ['c', '#7a4a38'], 'e', 'n', -1, 0],
    ] },
    // second row, seen over the shops: tall gabled houses
    { e: -26, d: 9, list: [[36.6, 41.8, 3, '#d8d4c8', ['g', '#a05a44'], 'n', 'b', -1, 0], [42, 47.1, 3, '#e2d8b0', ['g', '#8a4a40'], 'n', 'b', -1, 0], [47.3, 52.5, 3, '#c8ccd0', ['g', '#a05a44'], 'n', 'w', -1, 0, 1]] },
    // public building of three storeys behind its railing (no name, no emblem in the game)
    { e: -31, d: 14, list: [[184, 206, 3, '#d8c49a', 'f', ['g', '#e8ece8'], 'w', -1, 0, { rail: 'flat', flank: ['w', '#d8c49a'] }, 1]] },
  ],
  known: [],
  boxes: [
    // asphalt of the two openings in the strip
    [513.6, -1, 9.2, 1.5, 0, 0.055, '#7f796f', 0], [4.4, -0.4, 4.4, 1.9, 0, 0.055, '#7f796f', 0],
    // north-east: yard with a grey fence, big white and green board on posts, stall in the trees
    ...fence('rail', 69.8, 81, -13.2, { h: 1.7, col: '#b0b2b0', gates: [[77, 80.4]] }), ...board(72.8, -14.4, 2.2, 5, 3.2, '#e8ece8'), [72.8, -14.32, 3.1, 0.02, 2.4, 3.2, '#2f8a4a', 0], ...canopy(139.6, 147, -13.8, -10.4, '#8a4a38', 2.5), [143, -12.6, 1.6, 0.4, 0, 0.85, '#b8a888', 1], stool(140.6, -11.4), stool(141.4, -11), stool(145, -11.2), stool(146, -11.6),
    ...parasol(28, -10.8, '#c8322c', '#e8e4da', 1.1), stool(26.4, -11), stool(29.6, -11.2, '#3a6aa8'),
    // north-east: wall with railing and gate of the public building, flag pole
    ...fence('rail', 172.4, 188.4, -14.2, { h: 2, col: '#c8c4b8' }), ...cong(189, 197, -14.2, { post: '#d8c49a', leaf: '#5a6a7a', h: 2.9 }), ...fence('rail', 197.6, 215, -14.2, { h: 2, col: '#c8c4b8' }), [195, -26, 0.05, 0.05, 0, 9, '#c4c8ca', 1], [194.4, -26, 0.55, 0.01, 8, 8.8, '#d8261e', 0],
    // north-east: café stalls under the trees 240-262
    ...canopy(242, 248, -16, -12.4, '#5f6a64', 2.5), ...canopy(253, 260, -16.4, -12.4, '#8a5a44', 2.5), stool(243, -13.4), stool(244.4, -13.8), stool(246.4, -13.4), stool(254.6, -13.4, '#3a6aa8'), stool(256.6, -13.8, '#3a6aa8'), stool(258.4, -13.4, '#3a6aa8'),
    // south-west: drain under construction in the shoulder: concrete boxes, heaps of red earth
    ...[34, 37, 40, 118, 121, 205, 208, 211, 296, 299, 388, 391].map((s, i) => [s, 11.4, 1.2, 0.7, 0, 0.9 + (i % 2) * 0.1, '#b0aca2', 1]), ...[46, 60, 104, 132, 178, 224, 310, 342, 372, 402].map((s, i) => [s, 11.8, 1.6 + (i % 3) * 0.5, 0.8, 0, 0.45 + (i % 2) * 0.2, '#a0603e', 2]), ...canopy(439, 443, 11, 13.4, '#8a7a5c', 2.2),
  ],
  fence: [], trees: { size: 1, rows: [], gaps: [] },
  plants: [
    [8.6, -11, 'bui', 1], [10.6, -11.6, 'buitron', 0.9], [33, -10.8, 'muong', 1], [48.9, -10.8, 'troila', 0.9], [63, -12, 'bui', 1], [76, -16, 'nhan', 1.1], [80, -18, 'xoai', 1.1], [86, -13, 'sau', 1.1], [90.4, -14, 'nhan', 1], [98.6, -12, 'sau', 1.2], [106, -12.4, 'bui', 1.1], [111, -13, 'buihoa', 1], [116, -12.6, 'bui', 1.1], [122, -13.4, 'nhan', 0.9], [138, -11.6, 'phuong', 1.2], [143.4, -15, 'phuong', 1.2], [149, -11.4, 'phuong', 1.1],
    [176, -17, 'sau', 1.1], [183, -17.4, 'cau', 1], [201, -17.4, 'cau', 1], [208, -17, 'sau', 1.1], [213.6, -19, 'xoai', 1.1], [240.4, -13, 'xacu', 1.3], [246, -18, 'sau', 1.2], [251, -12.8, 'xacu', 1.3], [258, -18.6, 'nhan', 1.2], [264.6, -13, 'xacu', 1.3], [268, -16, 'cau', 1], [271, -17.4, 'cau', 1.1],
    ...row(275, 438, 5, [-12.4, -13.4, -12], ['chuoi', 'chuoi', 'chuoi', 'bui'], 1.1), [443, -13, 'xacu', 1.2], [453, -14, 'nhan', 1.2], [460, -13, 'sau', 1.2], [464.6, -15, 'xoai', 1.1],
    [6, 12, 'xacu', 1.3], [12.4, 12.6, 'xacu', 1.4], [18.6, 12.4, 'sau', 1.3], [72, 13, 'bui', 1.3], [88.6, 13.4, 'chuoi', 1.1], [91.4, 14, 'chuoi', 1.2], ...[255.6, 261, 267, 273, 279].map(s => [s, 13, 'phuong', 1]), [350, 13.6, 'chuoi', 1.1], [353.4, 14.2, 'chuoi', 1.2], [356.8, 13.4, 'chuoi', 1.1], [421, 12.4, 'sau', 0.7], [430, 12.6, 'troila', 1], [436.4, 13, 'xacu', 1.4],
  ],
  palms: Array.from({ length: 34 }, (_, i) => [14 + i * 14.4 + (i * 7 % 4), -0.85]),
  poles: [[[[-4.5, 11.6], [40, 12.4], [84, 12.4], [128, 12.4], [172, 12.4], [216, 12.4], [260, 12.4], [304, 12.4], [348, 12.4], [392, 12.4], [438, 12.4]], { h: 8.4 }], [[[7, -10.4], [34.4, -10.4], [67.2, -10.6], [84, -10.8], [110, -10.8], [152.6, -11], [170, -11.4], [198, -11.4], [237, -11], [280, -10.8], [321, -10.8], [363, -10.8], [404, -10.8], [444.4, -11], [487.4, -11.4]], { h: 8.4 }]],
};
