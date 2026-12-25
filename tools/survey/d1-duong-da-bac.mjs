// Đường Đá Bạc in front of the ward office, north side only, 85 m, noted by eye in Street View (Google car, May 2026, seen from s 0 and s 21); no picture is copied. The street was being widened: the first 11 m are rubble.
// line = the places of the cameras (street © OpenStreetMap contributors), s runs to the east, e = metres to the side, + = left (north). The houses of the map stand right (checked from both cameras within 2 m), so they are only described.
import { rails } from '../survey-kit.mjs';
// a tree by itself (from = to): apply-survey.mjs plants the first of a row 1.25 m before its place
const ONE = (r) => (r[2] === r[3] ? [r[0], 1, +(r[2] + 1.25).toFixed(2), +(r[2] + 1.25).toFixed(2), r[4]] : r);
export default {
  name: 'Đường Đá Bạc, trước trụ sở phường', len: 83, reach: 45,
  line: [[21.1095137,105.4453185],[21.1095369,105.445516],[21.1095458,105.4457117],[21.1095846,105.4461175]],
  drop: [],
  // pulled down (heaps of roofing sheets in 2026)
  zone: [[-14, 11, 7.5, 20.5]],
  pave: [],
  rows: [],
  // yellow house of two storeys, orange and white house with dark glass behind the yard, white house with arcades under red tiles
  known: [[16.4, 1, 2, '#e0c98c', ['h', '#9a5a44'], 'd', ['w', '#3f4a54'], -1, 0], [31.4, 1, 2, '#c99a72', 'f', 'g', ['g', '#d8d4cc'], -1, 0], [55.6, 1, 2, '#e6e2d8', ['t', '#b5573f'], ['v', '#d8d2c4'], ['f', '#dcd6c8'], -1, 0]],
  boxes: [
    // rubble with broken roofing sheets, old wall behind it, earth
    [-3, 7.4, 3.4, 1.7, 0, 0.9, '#b9b5ab', 2], [3.4, 7.8, 2.6, 1.4, 0, 0.6, '#a39a8c', 2], [-2.4, 7, 1.2, 0.7, 0.5, 0.75, '#c9c8c2', 3], [-9, 7.6, 3, 1.4, 0, 0.7, '#ab9a84', 2], [2, 12.6, 9, 0.13, 0, 1.6, '#a59c8a', 1], [26, 7.4, 5, 1.6, 0, 0.35, '#b07a55', 2], [37, 7.6, 4, 1.4, 0, 0.3, '#b07a55', 2],
    // office: white pillars with railings, notice board, flag poles, guard house
    ...rails(22.6, 45, 13.2, { post: '#e2dfd6', plinth: '#cfcabc', bar: '#4a4d4c', ph: 0.4, h: 2, step: 3.2, gap: 0.24, w: 0.2 }), [20.8, 13.8, 0.9, 0.12, 0, 2.6, '#5f8a3a', 1], [20.8, 13.65, 0.75, 0.02, 0.6, 2, '#e0c23a', 0],
    [51.8, 13.2, 2.3, 1.5, 0, 2.6, '#dcdad4', 1], [51.8, 13.2, 2.5, 1.7, 2.6, 2.85, '#eceae4', 0], [51.8, 11.67, 1.9, 0.03, 1, 2.1, '#5a6a70', 0],
    ...[41, 42.6].flatMap(s => [[s, 21, 0.05, 0.05, 0, 11, '#b9bcbc', 1], [s + 0.7, 21, 0.7, 0.02, 9.7, 10.8, '#c22a26', 0]]), [43, 20.6, 1.6, 0.1, 1.6, 3.4, '#b8322c', 0],
    [35.6, 9.8, 0.14, 0.14, 0, 8.4, '#a39d90', 1], [57.6, 11.4, 0.16, 0.16, 0, 10, '#a39d90', 1], ...[31, 41.4].flatMap(s => [[s, 11.6, 0.05, 0.05, 0, 3.4, '#2f3334', 1], [s, 11.6, 0.2, 0.2, 3.4, 3.8, '#dcd9cc', 0]]),
  ],
  fence: [],
  trees: { size: 1.05, rows: [[13.6, 1, -8, -8, 'sau'], [14.4, 1, -3.4, -3.4, 'xacu'], [13.8, 1, 1.6, 1.6, 'xacu'], [15, 1, 5.4, 5.4, 'nhan'], [12.4, 1, 9.4, 9.4, 'sau'], [13, 1, 60.4, 60.4, 'sau'], [10.4, 1, 36, 36, 'bui']].map(ONE), gaps: [] },
  palms: [],
};
