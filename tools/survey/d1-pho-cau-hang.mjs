// Phố Cầu Hang from its mouth on Đường Xuân Khanh, 60 m, noted by eye in Street View (Google car, May 2023, seen from s 15 and s 44); no picture is copied.
// line = the street (© OpenStreetMap contributors), s runs to the south-west, e = metres to the side, + = left (south-east), - = right (north-west). Positions good to about 1.5 m.
// Behind the timber yard (right, s 26-38) the map has one more low house; trees hide it in the picture, so its look is a guess.
import { rails, brickWall } from '../survey-kit.mjs';
const TIM = ['#7d5a43', '#8f6a50', '#6f4d3a'];
/** Logs stacked along a wall. */
const logs = (a, b, e, y) => Array.from({ length: Math.round((b - a) / 1.9) }, (_, i) => [a + 0.95 + i * 1.9, e, 0.93, 0.42, 0, y * (0.8 + ((i * 7) % 5) * 0.09), TIM[i % 3], 3]);
// a tree by itself (from = to): apply-survey.mjs plants the first of a row 1.25 m before its place
const ONE = (r) => (r[2] === r[3] ? [r[0], 1, +(r[2] + 1.25).toFixed(2), +(r[2] + 1.25).toFixed(2), r[4]] : r);
export default {
  name: 'Phố Cầu Hang, đầu phố', len: 61, reach: 26,
  line: [[21.1104153,105.4618986],[21.1103640,105.4619054],[21.1103124,105.4618785],[21.1102015,105.4617936],[21.1099244,105.4616420]],
  // the two small mapped houses at s 47-57 stand in the pavement: the gate house below is where the picture has it
  drop: [[46, 53, -13, -5], [52, 57, -10, -5]],
  zone: [[1, 41, -11.8, -2.6], [7, 26, -24, -4], [5, 40, 3, 14]],
  pave: [],
  rows: [
    // grey-blue house of three storeys, brick-red wall under a white gable
    { e: -8.8, d: 9.4, list: [[10.4, 22.8, 3, '#b9c7d2', ['g', '#b3553f'], ['h', '#3f2f2a'], ['b', '#8f5a44'], -1, 0]] },
    // cream gate house with two small windows and a terrace on its roof, the tall shed of wine-red sheet behind it
    { e: -6.8, d: 4, list: [[45.1, 49.5, 1, '#dcc79c', 'f', 'n', 'n', -1, 0]] },
  ],
  known: [[32, -1, 1, '#b79a84', ['m', '#a86a58'], 'd', 'n', -1, 0, 1], [53.6, -1, 2, '#7f3547', ['k', '#7f3547'], ['s', '#7f3547'], 'm', -1, 0], [21.4, 1, 2, '#e6e2d6', ['t', '#a8553f'], 'd', ['b', '#e6e2d6'], -1, 0]],
  boxes: [
    // white-washed feet of the street trees
    ...[[-3.95, 23.4], [-3.95, 17.6], [-3.95, 14.7], [-4, 12.4], [-6.1, 39.2], [-5.7, 45.2], [-5.7, 47.4], [-6.2, 50.6]].map(([e, s], i) => [s, e, i < 5 ? 0.21 : 0.12, i < 5 ? 0.21 : 0.12, 0, 0.7, '#e4e2da', 0]),
    // right: concrete picket fence, timber in front of it
    ...[[1.5, 5.4], [6, 11.8], [12.2, 26]].flatMap(([a, b]) => rails(a, b, -4.7, { post: '#8f8a80', plinth: '#8c877b', bar: '#7f7a70', ph: 0.5, h: 1.6, step: 3.2, gap: 0.22, w: 0.14 })), ...logs(18.2, 22.8, -4.15, 0.75), ...logs(23.9, 25.8, -4.15, 0.75), [20.4, -4.15, 1.6, 0.35, 0.75, 1, '#a98a66', 3], [3.4, -6.6, 1.9, 1, 1, 2, '#8a6248', 3], [3.4, -6.6, 2, 1.1, 0, 1, '#97715e', 1],
    // block wall with logs and boards, old fibro-cement roof over it
    ...brickWall(26.2, 44.8, -7.6, { h: 1.9, col: '#8d8981' }), ...logs(33.6, 44.6, -6.9, 1.15), [35, -7.2, 1, 0.05, 0, 1.4, '#a89a78', 0], [42.6, -9, 2.3, 1.7, 2, 2.35, '#7d7a72', 1], [36, -8.6, 0.12, 1, 0, 2.2, '#b7a98c', 0],
    // small windows and the railing of the gate house, orange pillar, bonsai tubs, iron gate
    [46.2, -6.77, 0.5, 0.03, 2.5, 2.85, '#4a4540', 0], [48.3, -6.77, 0.5, 0.03, 2.5, 2.85, '#4a4540', 0], [47.3, -6.9, 2.1, 0.03, 4.4, 4.46, '#8a4a34', 0], [45.2, -6.72, 0.18, 0.08, 0, 3.7, '#c98a48', 0], [50.8, -5.6, 0.8, 0.45, 0, 0.42, '#8a7f74', 1], [52.4, -5.8, 0.45, 0.4, 0, 0.4, '#8a7f74', 1],
    ...rails(50.2, 53.4, -7.5, { post: '#c98a5c', plinth: '#c98a5c', bar: '#a9b0b2', ph: 0.12, h: 2.4, step: 3.2, gap: 0.16, w: 0.2 }),
    // left: rusty steel panels between white pillars, white film above them, the large plum-coloured board of a coffee house without its name
    ...[7, 9.6, 12.2, 14.8, 17.2, 19.6].flatMap((s, i) => [[s, 6.1 - Math.max(0, s - 12) * 0.12, 0.15, 0.15, 0, 1.55, '#d3cec1', 1], [s, 6.1 - Math.max(0, s - 12) * 0.12, 0.23, 0.23, 1.55, 1.75, '#7d7870', 0], ...(i < 5 ? [[s + 1.25, 6.1 - Math.max(0, s - 11) * 0.12, 1.1, 0.03, 0.25, 1.35, i % 2 ? '#8a5a3c' : '#5f6670', 1], [s + 1.25, 6.15 - Math.max(0, s - 11) * 0.12, 1.25, 0.1, 0, 0.25, '#8f8a80', 1], [s + 1.25, 6.3 - Math.max(0, s - 11) * 0.12, 1.2, 0.02, 1.45, 1.95, '#c9d2da', 0]] : [])]),
    [11.6, 6.9, 3.6, 0.07, 2.35, 4.4, '#3a2030', 0], [11.6, 6.8, 2.9, 0.02, 3.4, 3.8, '#e8e2dc', 0], [11.6, 6.8, 2.4, 0.02, 2.75, 3.15, '#c23a34', 0], ...[8.6, 11.6, 14.6].map(s => [s, 7, 0.05, 0.05, 0, 4.4, '#6a4a3a', 1]),
    ...Array.from({ length: 3 }, (_, i) => [22.6, 4.6, 0.05, 0.05, i * 0.4, i * 0.4 + 0.4, i % 2 ? '#e8e4da' : '#c8362e', i ? 0 : 1]),
    ...brickWall(24, 40, 6, { h: 1.3, col: '#b9b2a4' }),
  ],
  fence: [],
  trees: { size: 0.95, rows: [
    ...[[-3.95, 23.4], [-3.95, 17.6], [-3.95, 14.7], [-4, 12.4]].map(([e, s]) => [e, 1, s, s, 'sau']), [-5.6, 1, 1.6, 1.6, 'banglang'], [-4.1, 1, 28.4, 28.4, 'sau'], [-4.2, 1, 32.8, 32.8, 'sau'], [-6.1, 1, 39.2, 39.2, 'nhan'], [-9.6, 1, 38, 38, 'xacu'], [-9.8, 1, 34, 34, 'nhan'], [-9.4, 1, 43.6, 43.6, 'chuoi'],
    [-5.7, 1, 45.2, 45.2, 'cau'], [-5.7, 1, 47.4, 47.4, 'cau'], [-6.2, 1, 50.6, 50.6, 'cau'], [-5.4, 1, 55.6, 55.6, 'sau'],
    [8.2, 1, 14.4, 14.4, 'sau'], [7.4, 1, 18.6, 18.6, 'nhan'], [5.9, 1, 21.2, 21.2, 'banglang'], [7.6, 1, 26, 26, 'sau'], [6.6, 5.5, 31, 44, 'sau'], [8, 1, 9, 9, 'nhan'],
  ].map(ONE), gaps: [] },
  palms: [],
};
