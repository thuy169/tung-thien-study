// Lane off a crossing at 21.10547, 105.41275 (west of Đồng Mô), 55 m, noted by eye in Street View (Google car, May and September 2023, seen from s 8 and s 31); no picture is copied.
// line = the lane (© OpenStreetMap contributors), s runs to the east, e = metres to the side, + = left (north), - = right (south). Walls and fences good to about 1.5 m; the houses stand where the satellite outlines have them.
// Left: a one-storey villa with dark tiled gables DOES stand behind the white fence, 8 m from it (seen clearly from s 31). Between the crossing and that villa there is only its yard of red tiles, which the outlines take for a house.
import { rails, wall } from '../survey-kit.mjs';
// a tree by itself (from = to): apply-survey.mjs plants the first of a row 1.25 m before its place
const ONE = (r) => (r[2] === r[3] ? [r[0], 1, +(r[2] + 1.25).toFixed(2), +(r[2] + 1.25).toFixed(2), r[4]] : r);
export default {
  name: 'Ngõ Việt Long', len: 90, reach: 0,
  line: [[21.1054639,105.4127416],[21.1052655,105.4135986]],
  drop: [],
  zone: [[3, 58, 3, 24], [3, 26, -24, -2.6], [26, 43, -28, -2.6]],
  pave: [],
  rows: [
    { e: 11.4, d: 11, list: [[31.4, 39.4, 1, '#dcbba8', ['h', '#3d4046'], ['h', '#7a5a50'], 'n', -1, 0], [39.6, 48.6, 1, '#d9b5a2', ['g', '#3d4046'], ['h', '#7a5a50'], 'n', -1, 0]] },
    // right: large one-storey villa behind the wall, only its roofs are seen
    { e: -9.6, d: 14, list: [[27, 42, 1, '#e4e0d6', ['h', '#55585c'], 'h', 'n', -1, 0, 1]] },
  ],
  known: [],
  boxes: [
    // left: grey posts and plinth, white balusters; white wall and the small tiled gate at the corner
    ...rails(4.6, 54.6, 3.4, { post: '#4a565b', plinth: '#d6d2c6', bar: '#e2dfd5', ph: 0.75, h: 1.95, step: 3, gap: 0.3, w: 0.19 }), [29.6, 3.4, 25, 0.16, 0.72, 0.84, '#4a565b', 0], [29.6, 3.4, 25, 0.15, 0, 0.12, '#4a565b', 0], [21, 12.2, 9.6, 7.6, 0, 0.04, '#85594a', 0],
    [4.5, 6, 0.12, 2.5, 0, 1.9, '#e2ded2', 1], [4.3, 8.8, 0.32, 0.32, 0, 3, '#6d7376', 1], [4.3, 11.6, 0.32, 0.32, 0, 3, '#6d7376', 1], [4.3, 10.2, 0.06, 1.1, 0.1, 2.5, '#3a3d40', 1], [4.3, 10.2, 1.1, 2.1, 3, 3.45, '#3d4046', 0], [4.3, 10.2, 0.6, 1.7, 3.45, 3.85, '#3d4046', 0], [4.34, 6, 0.03, 1.2, 0.9, 1.9, '#c8a83a', 0],
    // right: white plastered wall with gilded spikes, rock and clipped trees behind it
    ...wall(5, 56, -2.9, 1.7, '#e6e3da', '#cfcabc'), ...Array.from({ length: 64 }, (_, i) => [5.4 + i * 0.8, -2.9, 0.05, 0.02, 1.82, 2.12, '#b3913f', 0]), [12.5, -5.6, 0.8, 0.6, 0, 3.6, '#8f8d86', 1], [13.8, -5.9, 0.6, 0.5, 0, 3.1, '#97958e', 1],
    // steel arch over the mouth of the lane with its red board; pole and the red and white post of the name board at the right corner
    [13.4, 2.7, 0.07, 0.07, 0, 4.4, '#8a9094', 1], [13.4, -2.4, 0.07, 0.07, 0, 4.4, '#8a9094', 1], [13.4, 0.15, 0.06, 2.6, 3.75, 4.4, '#7a2f32', 0], ...['#c23a30', '#d8b53a', '#c86a80', '#c23a30', '#b8306a', '#8fb03a', '#d0583a'].map((c, i) => [13.4, 2.4 - i * 0.75, 0.02, 0.16, 4.55, 5.35, c, 0]),
    [6, -2.62, 0.14, 0.14, 0, 8.2, '#a39d90', 1], [6, -2.62, 0.2, 0.18, 2.9, 3.6, '#c9c9c4', 0], ...Array.from({ length: 5 }, (_, i) => [4.6, -2.5, 0.05, 0.05, i * 0.5, i * 0.5 + 0.5, i % 2 ? '#e8e4da' : '#c8362e', i ? 0 : 1]), [4.6, -2.5, 0.04, 0.5, 1.95, 2.45, '#2c56a8', 0],
  ],
  fence: [],
  trees: { size: 1, rows: [[7, 1, 12.6, 12.6, 'sau'], [6.4, 1, 18.6, 18.6, 'banglang'], [6.2, 1, 24.6, 24.6, 'nhan'], [5.4, 1, 29.6, 29.6, 'cauvang'], [5.2, 4.2, 34, 52, 'cauvang'], [7, 1, 51, 51, 'nhan'], [-5.4, 1, 16.6, 16.6, 'tung'], [-5.6, 1, 20.4, 20.4, 'tung'], [-6.4, 1, 24, 24, 'nhan'], [-5.4, 5, 45, 56, 'nhan']].map(ONE), gaps: [] },
  palms: [],
};
