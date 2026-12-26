// Short lane on the south bank of the pond at Đường Lâm, from Đường Đường Lâm (s 0) east to its end at s 60, noted by eye in Street View (imagery Sep 2023, start May 2026, a stop every 10-15 m, both sides)
// and measured in the view; no picture is copied. The lane has no name on the map: `name` is only a label.
// line = the middle of the lane as mapped (© OpenStreetMap contributors); s = metres along it, e = metres to the side, + = left = north-east (pond), - = right = south-west. A last 1 = hidden behind trees, a guess.
import { wall, rails, fence, canopy } from '../survey-kit.mjs';
const T = (e0, e1, a, b) => -Math.atan2(e1 - e0, b - a) * 180 / Math.PI;
const seg = (a, e0, b, e1, y0, y1, col, solid = 1, th = 0.12) => [[(a + b) / 2, (e0 + e1) / 2, Math.hypot(b - a, e1 - e0) / 2, th, y0, y1, col, solid, +T(e0, e1, a, b).toFixed(1) || 0.01]];
/** terracotta balustrade on posts, along the lane (e fixed) or across it (s fixed) */
const TERRA = '#b0603c';
const bal = (a, b, e) => rails(a, b, e, { post: TERRA, plinth: '#a5583a', bar: TERRA, ph: 0.3, h: 1.1, step: 3, gap: 0.36, w: 0.12 });
const balX = (s, e0, e1) => [[s, (e0 + e1) / 2, 0.12, (e1 - e0) / 2, 0, 0.3, '#a5583a', 1], [s, (e0 + e1) / 2, 0.12, (e1 - e0) / 2, 0.98, 1.1, TERRA, 0], ...Array.from({ length: Math.round((e1 - e0) / 0.9) + 1 }, (_, i) => [s, e0 + i * (e1 - e0) / Math.round((e1 - e0) / 0.9), 0.1, i % 3 ? 0.07 : 0.17, 0.3, i % 3 ? 0.98 : 1.2, TERRA, 0])];
const bench = (s, e) => [[s, e, 0.75, 0.2, 0.36, 0.45, '#b8b5ac', 1], [s, e + 0.2, 0.75, 0.04, 0.5, 0.9, '#55524e', 0], [s - 0.55, e, 0.05, 0.2, 0, 0.85, '#c9c6bd', 0], [s + 0.55, e, 0.05, 0.2, 0, 0.85, '#c9c6bd', 0]];
const lamp = (s, e) => [[s, e, 0.14, 0.14, 0, 0.5, '#26282a', 1], [s, e, 0.045, 0.045, 0.5, 3.6, '#26282a', 0], ...[[0, 0, 3.7], [-0.4, 0, 3.3], [0.4, 0, 3.3]].map(([a, b, y]) => [s + a, e + b, 0.12, 0.12, y, y + 0.36, '#dfe3e0', 0]), [s, e, 0.45, 0.03, 3.25, 3.3, '#26282a', 0]];
export default {
  name: 'dl-256', len: 60, reach: 20,
  line: [[21.1570634, 105.4662025], [21.156924, 105.4663839], [21.1568065, 105.4666496], [21.1567823, 105.4666972]],
  zone: [[11, 60, 0.8, 33], [15, 58, -24, -2.8]],
  drop: [[20.5, 24.5, -16, -9]],
  known: [[34.9, -1, 2, '#c9d6e6', ['g', '#a8503c'], ['p', '#3f6a78'], ['b', '#4a6aa0'], -1, 0, { h: [3.7, 3.4], rail: ['posts', '#dfe6ee'], flank: ['w', '#c9d6e6'] }], [47.2, -1, 1, '#d8ccb0', 't', 'd', 'n', -1, 0, 1]],
  rows: [{ e: -12.6, d: 7, list: [[20.4, 25.6, 2, '#ecd9a4', ['g', '#a8483a'], ['d', '#6a3a28'], ['b', '#6a3a28'], -1, 0, { h: [3.9, 3.6], rail: ['posts', '#f0ead8'], flank: ['w', '#ecd9a4'] }]] }],
  boxes: [
    [33, -3.3, 24.6, 1.3, 0, 0.06, '#a3a096', 0],
    // LEFT. pond with a terracotta balustrade all round (the far banks as seen across the water), steps down to it
    [34.5, 18, 23.6, 13.4, 0, 0.07, '#7d8a68', 0],
    ...bal(12, 49.6, 3.7), ...bal(54, 57.6, 4.2), ...balX(58.6, 4.4, 31), ...bal(11.4, 46, 31.6), ...bal(54, 58, 31.6), ...[0, 1, 2, 3].map(i => [50, 31.2 - i * 0.45, 3.8, 0.24, 0, 0.75 - i * 0.18, '#a9a69c', 1]), [51.8, 3.9, 2, 0.2, 0, 0.1, '#b5b1a6', 0],
    ...bench(39.4, 2.5), ...bench(43, 2.4), ...bench(46.4, 2.4), ...bench(52.4, 2.6), ...bench(55, 2.6), [36.6, 2.6, 0.55, 0.55, 0.62, 0.72, '#8f959c', 1], [36.6, 2.6, 0.16, 0.16, 0, 0.62, '#b8b5ac', 0],
    [13.6, 2.7, 0.45, 0.45, 0, 0.62, '#8a3a34', 1], ...[12.7, 14.4].map(s => [s, 2.5, 0.17, 0.17, 0, 0.42, '#a5a298', 0]), ...[11.8, 12.4].map(s => [s, 3, 0.35, 0.3, 0, 0.55, '#7f776c', 0]), ...lamp(11.6, 2.9), ...lamp(46.9, 3), ...lamp(33, 3),
    [21, 2.6, 1.8, 0.4, 0, 0.4, '#a9afb3', 0], [26.2, 2.7, 0.55, 0.5, 0, 0.3, '#2c2e30', 0],
    // RIGHT. grey-white wall of the cream villa, sheet roof over its yard, gate with two pillars, white wall, brick wall with pale joints
    ...wall(8.4, 20, -4.6, 2.7, '#cfd1d2', '#b5b7b8'), [14.2, -4.44, 5.7, 0.05, 1.45, 1.55, '#a9acae', 0], ...canopy(8.6, 15.4, -12.4, -5, '#7a3a34', 4.2), ...seg(20, -4.6, 21.6, -7.6, 0, 2.7, '#cfd1d2'),
    [22, -7.5, 0.35, 0.35, 0, 2.6, '#9fa3a6', 1], [26.6, -5.2, 0.35, 0.35, 0, 2.6, '#9fa3a6', 1], ...seg(22, -7.7, 21.4, -10, 0.1, 2.3, '#8f959a', 1, 0.03), ...seg(26.6, -5.5, 25.8, -8, 0.1, 2.3, '#8f959a', 1, 0.03),
    ...wall(27, 37, -4.9, 2.1, '#dfe1e2', '#c5c8ca'), [28.9, -4.6, 0.28, 0.14, 1.5, 2.5, '#d5d8d8', 0], ...fence('bricks', 37.2, 53.2, -5, { h: 2, col: '#a5704a' }), [45.2, -4.94, 8, 0.17, 1.98, 2.1, '#8a5a40', 0],
    // gate of brick pillars under a tiled roof, dark red leaves
    [53.7, -5, 0.4, 0.3, 0, 2.5, '#b0764a', 1], [58, -5, 0.4, 0.3, 0, 2.5, '#b0764a', 1], [55.85, -5, 1.75, 0.05, 0.05, 2.35, '#5a2a2c', 1], ...[54.7, 55.3, 55.9, 56.5, 57.1].map(s => [s, -4.94, 0.02, 0.02, 0.05, 2.35, '#3f1e20', 0]), [55.85, -5, 2.5, 0.12, 2.45, 2.65, '#5a2f2a', 0], [55.85, -4.6, 2.7, 0.5, 2.65, 2.78, '#7a5040', 0], [55.85, -5, 2.6, 0.5, 2.78, 2.95, '#7a5040', 0], [55.85, -5.3, 2.5, 0.35, 2.95, 3.12, '#6a4436', 0],
    // end of the lane: brick hut under grey sheets, pale wall with blue caps
    [61.8, -1.8, 1.2, 5.1, 0, 2.3, '#9a7a62', 1], [61.8, 1.5, 1.22, 1.6, 0, 2.3, '#a5a29a', 0], [61.7, -1.8, 1.5, 5.3, 2.3, 2.45, '#77736a', 0], [62.2, -1.8, 0.8, 5.3, 2.45, 2.75, '#77736a', 0], [60.7, 5.9, 0.1, 2.5, 0, 2.2, '#dfe1e6', 1], ...[3.5, 5.9, 8.4].flatMap(e => [[60.7, e, 0.18, 0.18, 0, 2.5, '#dfe1e6', 1], [60.7, e, 0.24, 0.24, 2.5, 2.65, '#6f86b0', 0]]),
  ],
  pave: [[11, 49.6, 0.9, 3.6], [49.6, 58, 0.9, 4]],
  plants: [
    [7, -2.7, 'da', 1.25], [16.4, 2.6, 'keo', 0.7], [22.7, 2.6, 'keo', 0.85], [28.4, 2.6, 'keo', 0.8], [34, 2.5, 'keo', 0.8], [40.8, 3, 'keo', 0.7], [44.6, 2.7, 'keo', 0.9], [49.6, 2.6, 'keo', 0.95], [57, 3, 'keo', 0.85], ...[16.4, 28.4, 40.8, 49.6].map((s, i) => [s + 0.9, 2.6, i % 2 ? 'buihoa' : 'bui', 0.45]), [15, 3, 'buido', 0.45],
    [18.2, -4, 'buicat', 0.6], [20.4, -4.2, 'bui', 0.6], [21.2, -5.6, 'cauvua', 0.5], [27.6, -4.4, 'bui', 0.5], [27.4, -9, 'nhan', 0.7], [30, -6.4, 'nhan', 0.8], [33.4, -6.4, 'buido', 0.8], [36.2, -6.2, 'bui', 0.9], [39, -6.6, 'cauvua', 0.75], [42.4, -7, 'cauvua', 0.7], [45.6, -7.4, 'nhan', 0.75], [49.4, -7.6, 'nhan', 0.8], [53, -8, 'xoai', 0.8], [58, -8.6, 'nhan', 0.85],
    [63.6, -5, 'nhan', 0.9], [63.6, 7, 'chuoi', 0.9],
  ],
  palms: [[25.8, -9.4], [30.8, -7.4], [32.6, -9], [57, -9.5]],
  poles: [[[[8.6, -4.2], [28.4, -4.5], [59.2, -3.4]], { h: 7.6, k: 1 }]],
};
