// Đường La Thành, the corner with Phố Trưng Vương: the low grey shop with a dark tiled roof between the red corner shop (pho-trung-vuong.mjs) and the teal one (d5-la-thanh-3.mjs), noted by eye in
// Street View (Google car, January 2026); no picture is copied. Its left end is hidden by a tree: where it ends is a guess. It stands in a file of its own because `drop` of pho-trung-vuong.mjs would take it out again.
// line = the middle between the two carriageways of Đường La Thành (© OpenStreetMap contributors), s runs to the north, + = left (west).
const O = 1109.74;
export default {
  name: 'Đường La Thành', len: 60, reach: 24,
  line: [[21.1420637,105.5088286],[21.1423081,105.508704],[21.1425487,105.5085709]],
  rows: [{ e: 13, d: 3.7, list: [[1144.4 - O, 1149 - O, 1, '#b4c0c2', ['a', '#5a5650'], ['f', '#8a9094'], 'n', -1, ['s', '#a8b0b0', 1.4], 1, { flank: ['p', '#b4c0c2'] }]] }],
};
