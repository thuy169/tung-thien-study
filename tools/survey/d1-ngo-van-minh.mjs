// Village lane at 21.15077, 105.44262 (west of Xuân Khanh), 45 m, noted by eye in Street View (Google car, May 2023, seen from s 15 and s 35); no picture is copied.
// line = the lane (© OpenStreetMap contributors and the places of the cameras), s runs to the west, e = metres to the side, + = left (south), - = right (north). Positions good to about 1.5 m, depths from the satellite outlines.
import { rails, brickWall, tintWall, ironGate, wall } from '../survey-kit.mjs';
const pickets = (a, b, e, y0, y1) => Array.from({ length: Math.round((b - a) / 0.3) }, (_, i) => [+(a + i * 0.3).toFixed(2), e, 0.06, 0.02, y0, y1, '#cfcabd', 0]);
// a tree by itself (from = to): apply-survey.mjs plants the first of a row 1.25 m before its place
const ONE = (r) => (r[2] === r[3] ? [r[0], 1, +(r[2] + 1.25).toFixed(2), +(r[2] + 1.25).toFixed(2), r[4]] : r);
export default {
  name: 'Ngõ làng Văn Minh', len: 45, reach: 0,
  line: [[21.1507743,105.4427639],[21.1507680,105.4426196],[21.1507690,105.4424278],[21.1507589,105.4423103]],
  drop: [],
  zone: [[-4, 47, 2, 14], [2, 45, -18, -2]],
  pave: [],
  rows: [
    // left: long low house, grey plaster, red tiles, its side with one brown shutter to the lane
    { e: 5.8, d: 7, list: [[32.8, 46.4, 1, '#a3a7a4', ['a', '#9c5144'], 'n', 'n', -1, 0]] },
    // right: cream house of two storeys with carved canopies behind a tin porch
    { e: -6.8, d: 9.5, list: [[11.2, 20.4, 2, '#e3d1a4', ['h', '#8a5a48'], 'h', ['w', '#8a4438'], -1, ['p', '#98938a', 2.7]]] },
    // low sheds of brick and brown plaster, then the white gable of the next house
    { e: -4, d: 8, list: [[24.9, 31.6, 1, '#957c62', ['c', '#7d736a'], 'n', 'n', -1, 0]] }, { e: -4.6, d: 12, list: [[31.9, 40.8, 1, '#ddd7c9', ['g', '#7d4138'], 'n', 'n', -1, 0]] },
  ],
  known: [],
  boxes: [
    // left: wall of concrete blocks, a gap with the way into the garden, the wall again; a kitchen roof of old fibro-cement behind it
    ...wall(15.6, 21.1, 2.4, 1.45, '#807c76', '#77736c'), ...wall(23.6, 34.9, 2.4, 1.3, '#7d756e', '#726b64'), ...wall(35.1, 45.5, 2.4, 1.3, '#7d756e', '#726b64'), ...[25.6, 28.4, 31.2, 34, 36.8, 39.6, 42.4].map(s => [s, 2.4, 0.16, 0.2, 0, 1.5, '#7d756e', 0]), [15.4, 2.4, 0.2, 0.25, 0, 1.6, '#8b8782', 1], [21.2, 2.4, 0.2, 0.25, 0, 1.6, '#8b8782', 1], [32.4, 3.9, 1.7, 1.1, 1.35, 1.7, '#7f8078', 1],
    [40.5, 5.76, 0.55, 0.03, 1.2, 2.6, '#5a382c', 0],
    // right: red brick wall with white pickets, grey sheet gate
    ...tintWall(6.4, 20.8, -3.6, { h: 1.3, col: '#a1614e' }), ...pickets(6.5, 20.7, -3.6, 1.3, 1.95), [13.6, -3.6, 7.1, 0.03, 1.55, 1.62, '#cfcabd', 0], [20.9, -3.7, 0.22, 0.22, 0, 2.2, '#8f8b84', 1], ...ironGate(21.2, 24.4, -3.8, { h: 2.1, col: '#8f918c' }), [24.6, -3.7, 0.22, 0.22, 0, 2.2, '#8f8b84', 1],
    // red shutter on the brown wall, blue-grey fence with stone balls in front of the white house
    [29.6, -3.97, 0.7, 0.05, 1.7, 2.9, '#8f2f30', 0], ...rails(32, 40.6, -2.9, { post: '#a0adb8', plinth: '#d8c9a8', bar: '#8f979c', ph: 0.75, h: 1.9, step: 2.8, gap: 0.2, w: 0.16 }),
    // wall and gates across the bend at the end
    ...brickWall(46.5, 47, 3, { h: 1.4 }), [33, -2.6, 0.1, 0.1, 0, 6.6, '#a39d90', 1],
    // four-part red window of the white house, small hood over it
    [36.9, -4.56, 1.35, 0.04, 0.95, 2.75, '#8f3e2c', 0], ...[-0.98, -0.33, 0.33, 0.98].flatMap(x => [[36.9 + x, -4.53, 0.27, 0.03, 1.05, 2.05, '#2d4448', 0], [36.9 + x, -4.53, 0.27, 0.03, 2.13, 2.66, '#2d4448', 0]]), [36.9, -4.35, 1.75, 0.22, 3.05, 3.2, '#aaa598', 0],
  ],
  fence: [],
  trees: { size: 1, rows: [[5, 1, 17.6, 17.6, 'nhan'], [4.4, 1, 20.4, 20.4, 'xacu'], [4.2, 1, 19, 19, 'chuoi'], [4.4, 1, 27.6, 27.6, 'nhan'], [4.6, 1, 30.6, 30.6, 'nhan'], [4.1, 1, 36.4, 36.4, 'nhan'], [4, 1, 41, 41, 'nhan'], [8, 1, 24, 24, 'chuoi'], [9, 1, 20, 20, 'nhan'], [-4.6, 1, 8.6, 8.6, 'bui'], [-4.6, 1, 11, 11, 'bui']].map(ONE), gaps: [] },
  palms: [],
};
