// Foot of Cầu Vĩnh Thịnh, east side, 125 m, noted by eye in Street View from the bridge (Google car, September 2024, seen from s 78) and measured on the satellite outlines; no picture is copied.
// The bridge runs high above the fields: from the road one only looks down on the roofs of low farm sheds, no house stands beside it. The game has the bridge on the ground, so the sheds are drawn low (roofs just over the parapet), not as houses.
// line = the bridge (© OpenStreetMap contributors), s runs to the north-east, e = metres to the side, + = left, - = right. Sheds good to about 3 m; which of them are open is guessed.
/** Shed: s, e, half length, half width, turned by so many degrees, colour of its roof, height. */
const shed = (s, e, hs, he, turn, col, y = 1.7) => [[s, e, hs - 0.25, he - 0.25, 0, y - 0.25, '#7d7468', 1, turn], [s, e, hs, he, y - 0.25, y, col, 0, turn], [s, e, hs, he * 0.55, y, y + 0.3, col, 0, turn]];
// a tree by itself (from = to): apply-survey.mjs plants the first of a row 1.25 m before its place
const ONE = (r) => (r[2] === r[3] ? [r[0], 1, +(r[2] + 1.25).toFixed(2), +(r[2] + 1.25).toFixed(2), r[4]] : r);
export default {
  name: 'Chân cầu Vĩnh Thịnh', len: 160, reach: 0,
  line: [[21.1721109,105.4913572],[21.1744628,105.4928607]],
  drop: [],
  zone: [[28, 142, -42, -9]],
  pave: [], rows: [], known: [],
  boxes: [
    ...shed(43.1, -26.2, 9.8, 2.9, -17, '#8a6a58'), ...shed(74.4, -26.4, 5.6, 4.5, -23.8, '#8f5a44'), ...shed(87.7, -20.6, 8.5, 4.8, -23.5, '#8f4f3c'), ...shed(99.5, -29.3, 5.9, 3.2, -26.6, '#83776a'), ...shed(116.7, -30, 8.8, 5, -26.6, '#a39f94'), ...shed(130.3, -23.3, 6, 4.6, -26.7, '#6f8a84'),
    // the long shed with a dark grey roof behind the red ones
    ...shed(80, -34.5, 9.5, 3.2, -23.8, '#4f545a', 2.3),
  ],
  fence: [],
  trees: { size: 1, rows: [[-13, 9, 100, 140, 'nhan'], [-14.5, 8, 34, 66, 'chuoi'], [-17, 11, 38, 66, 'nhan']].map(ONE), gaps: [] },
  palms: [],
};
