// Đường tránh Sơn Tây (QL21A) between the lane to the fields and the yard of a garage, 185 m, noted by eye in Street View (Google car, September 2024, from s 80, 109, 140 and 160; the yard at s 45-65 also from a
// visitor's picture of March 2023); no picture is copied. s 80 = the place of the photograph in the owner's list, s runs to the south-east; e = metres to the side, + = left (north-east), - = right (south-west).
// line = the mapped middle (© OpenStreetMap contributors); the real one lies up to 2 m further left at s 160.
// NO house stands beside this stretch. Left: one row of acacias, a pond, rice. Right: an open yard, a thick hedge in front of a second yard with parked lorries, its gate, a pond with lotus. The large halls 35 m and more off the road (s 44-113) are
// left as the satellite outlines have them, their look is guessed.
const keo = Array.from({ length: 36 }, (_, i) => [5.4 + ((i * 7) % 5) * 0.22, 49 + i * 3.75 + ((i * 11) % 7) * 0.18]);
// a tree by itself (from = to): apply-survey.mjs plants the first of a row 1.25 m before its place
const ONE = (r) => (r[2] === r[3] ? [r[0], 1, +(r[2] + 1.25).toFixed(2), +(r[2] + 1.25).toFixed(2), r[4]] : r);
export default {
  name: 'Đường tránh Sơn Tây', len: 185, reach: 0,
  line: [[21.1323035,105.4846588],[21.1319545,105.4848554],[21.1308495,105.4855424]],
  drop: [],
  // the parked lorries and a tree that the outlines take for houses
  zone: [[0, 185, 4.5, 60], [36, 185, -33, -4.5]],
  pave: [],
  rows: [],
  known: [],
  boxes: [
    // first yard: blue cloth banner with a red end along its back, sheet gate and tall board at the corner, its big blue board across the side road
    [57, -26, 11, 0.06, 0.6, 2.3, '#2c4a86', 1], [45.2, -26, 1.2, 0.08, 0.4, 2.4, '#c0503a', 0], [68.4, -9.2, 0.09, 1.3, 0, 4, '#4a4e50', 1], [68.4, -7.7, 0.12, 0.12, 0, 5.4, '#c9c7c0', 1], [67.6, -11.6, 1.3, 0.25, 0, 7.4, '#b9b4ac', 1], [67.6, -11.3, 1.3, 0.05, 4.4, 7.2, '#b8432f', 0],
    [37, -13, 0.1, 0.1, 0, 5.2, '#8a8c8c', 1], [39.4, -13, 0.1, 0.1, 0, 5.2, '#8a8c8c', 1], [38.2, -13, 2.1, 0.12, 4, 6.4, '#2f5fae', 0],
    // wire fence behind the hedge, with thin concrete posts
    ...[0.35, 0.75, 1.15, 1.5].map((y, i) => [95, -7.6, 24, 0.012, y, y + 0.025, '#7d807a', i === 2 ? 1 : 0]), ...Array.from({ length: 13 }, (_, i) => [71.5 + i * 3.9, -7.6, 0.06, 0.06, 0, 1.7, '#b5b0a4', 0]),
    // lorries under grey tarpaulins in the second yard
    [101, -12.4, 5, 1.2, 1, 2.6, '#7f8078', 1], [101, -12.4, 4.6, 0.7, 2.6, 2.95, '#8a8b83', 0], [101, -12.4, 5, 1, 0.3, 1, '#4a4038', 0], [103, -16.2, 5.2, 1.2, 1, 2.6, '#86877f', 1], [103, -16.2, 4.8, 0.7, 2.6, 2.95, '#90918a', 0], [103, -16.2, 5.2, 1, 0.3, 1, '#4a4038', 0], [117.6, -13.4, 4.2, 1.2, 1, 2.7, '#83847c', 1], [117.6, -13.4, 3.8, 0.7, 2.7, 3, '#8d8e86', 0], [117.6, -13.4, 4.2, 1, 0.3, 1, '#5a4636', 0], [136, -26, 6.5, 1.2, 1, 2.5, '#83847c', 1], [136, -26, 6, 0.7, 2.5, 2.8, '#8d8e86', 0], [136, -26, 6.5, 1, 0.3, 1, '#4a4038', 0],
    // gate of the second yard: white iron leaf under a green and white board, orange tyre board, green board and blue pylon on the other side
    [124, -7.2, 1.9, 0.05, 0.25, 1.75, '#d8d8d2', 1], [122, -7.2, 0.07, 0.07, 0, 3.9, '#c9c9c4', 1], [126, -7.2, 0.07, 0.07, 0, 3.9, '#c9c9c4', 1], [124, -7.2, 2, 0.06, 1.9, 3.8, '#2f8a5c', 0], [124, -7.12, 1.6, 0.03, 2.3, 3.1, '#e6eae4', 0], [121.3, -7.6, 0.5, 0.05, 3.2, 4.2, '#d8683a', 0],
    [141.4, -9.2, 0.55, 0.14, 0, 4.6, '#2f55a8', 1], [143.4, -13, 2.6, 0.12, 2.6, 4.6, '#1f4a38', 0], [142.4, -13, 0.12, 0.12, 0, 2.6, '#3a5a4a', 1], [144.6, -13, 0.12, 0.12, 0, 2.6, '#3a5a4a', 1], [146.6, -11.5, 2.2, 0.03, 0.2, 1.1, '#d0d0ca', 1],
    // thin concrete poles with one wire on the right, marker posts on the left
    ...[41, 81.9, 113.4, 146, 178].map(s => [s, s < 60 ? -7.2 : -6.2, 0.1, 0.1, 0, 7.2, '#a8a294', 1]), [76.8, -9.6, 0.05, 0.05, 0, 6, '#8f9290', 0],
    ...[52, 80.6, 110, 140.5, 170].flatMap(s => [[s, 4.45, 0.09, 0.09, 0, 0.55, '#e4e0d4', 1], [s, 4.45, 0.09, 0.09, 0.55, 0.78, '#c05a48', 0]]),
  ],
  fence: [],
  trees: { size: 1.15, rows: [
    ...keo.map(([e, s]) => [e, 1, s, s, 'keo']),
    // right: closed row of dense trees behind the hedge, higher ones inside the yards
    [-9.4, 4.2, 71, 118, 'nhan'], [-10.8, 5.4, 73, 116, 'sau'], [-13.6, 7, 76, 112, 'xacu'], [-8.6, 5.2, 148, 184, 'nhan'], [-13.5, 1, 62.5, 62.5, 'xacu'], [-16, 1, 58, 58, 'xacu'], [-12, 1, 111.5, 111.5, 'keo'], [-19.5, 8, 88, 130, 'xacu'], [-29, 7, 118, 160, 'xacu'], [9, 1, 27, 27, 'xacu'],
  ].map(ONE), gaps: [] },
  // round 5: the hedge as bushes and small trees (it was two long green boxes)
  plants: [[71.6, 118.4], [148, 184]].flatMap(([a, b]) => Array.from({ length: Math.round((b - a) / 1.7) }, (_, i) => [[a + i * 1.7, -6.5 - (i % 3) * 0.35, 'bui', 1.25 + (i % 4) * 0.14], ...(i % 2 ? [] : [[a + i * 1.7 + 0.6, -7.9 - (i % 3) * 0.3, i % 4 ? 'nhan' : 'sau', 0.62 + (i % 5) * 0.07]])]).flat()),
  palms: [],
};
