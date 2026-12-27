// Đường La Thành, the splayed corner at the junction with Quốc lộ 32 (left side, metres 31 to 44): the fronts there look south-east, askew to the street. Street View (Google car, May 2026),
// December 2026. Only what was seen is written down; no picture is copied. s runs from the west end of the front to its east end, the house line is at e 6; corners from bearings out of two standpoints.
// The tower with the red board behind belongs to the survey of the junction. EMPTY: the red forecourt in front of the shops.
const at = (s, e, h, col, w = 0.3) => [s, e, w, w, 0, h, col, 1];
export default {
  name: 'Đường La Thành', len: 30.1, reach: 14,
  line: [[21.1327168, 105.511013], [21.1328378, 105.5112723]],
  rows: [
    { e: 6, d: 7, list: [
      [14.2, 25.2, 1, '#8f9498', 'f', 'g', 'n', ['XE ĐẠP ĐIỆN', 2.4, '#3a3f45', '#f2f2ee', 4.2], 0, { h: [6.7, 3], room: 'goods' }],
      [25.4, 30, 1, '#c9c4b8', 'f', 'o', 'n', ['PHỤ TÙNG MÁY', 3.2, '#f0ece4', '#d8702c', 3.8], ['s', '#3f7a75', 1.4], { h: [7, 3], room: 'garage' }],
    ] },
  ],
  known: [],
  boxes: [
    // the wide board of the town on four posts, picture side to the south-east
    ...[[3.8, 2.5], [7.4, 3], [11, 3.6], [14.6, 4.1]].map(([s, e]) => at(s, e, 4.2, '#e4e8ea', 0.25)), [9.2, 3.3, 6, 0.2, 4.2, 10.5, '#2f62b0', 0, 8.7], [9.2, 3.05, 5.6, 0.04, 4.7, 10.1, '#e0803c', 0, 8.7], [11, 3.2, 2.2, 0.05, 5.4, 8, '#9cc4dc', 0, 8.7],
  ],
  fence: [], palms: [], trees: { size: 1, rows: [], gaps: [] }, plants: [[25, 4, 'bui', 0.8]], poles: [],
};
