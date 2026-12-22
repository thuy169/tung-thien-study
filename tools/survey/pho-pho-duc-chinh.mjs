// Phố Phó Đức Chính, north side of the old citadel, noted by eye in Street View (Google car, May 2026).
// Only what was seen is written down; no picture is copied. s = metres from the corner with Phố Phan Chu Trinh, e = metres to the side, + = left (outer side).
// line = middle of the street (© OpenStreetMap contributors). No. 11 (s 54-83), the flower garden (s 112-200) and the ward offices (s 209-396) stand in zz-sites.mjs.
import { rails, gate, transformer, cabinet, strip } from '../survey-kit.mjs';
export default {
  name: 'Phố Phó Đức Chính', len: 406, width: 9.5, reach: 24,
  line: [[21.1416193,105.5036559],[21.1415273,105.5038599],[21.1410686,105.5048771],[21.1410399,105.5050833],[21.1409832,105.5054975],[21.1406664,105.5058253],[21.1403492,105.5063476],[21.1399034,105.5070303]],
  pavement: 'stone', slabs: [[47, 84, 5.1, 7.6], [108, 204, 5.1, 9.8], [206, 396, 5.1, 7.8]], clear: [[198, 216, -9, -1], [204, 256, 1, 14], [262, 284, 1, 12], [316, 332, 1, 12], [362, 374, 1, 12]],
  drop: [],
  zone: [[2, 118, 6, 30]],
  pave: [[2, 112, 6.2, 11.6], [16, 54, 11.4, 14.2], [83, 95.4, 11.4, 23],
    ...strip([[0, 23.2], [20, 14.4], [40, 12.5], [60, 11.9], [80, 11.3], [100, 10.7], [120, 10.2], [140, 9.6], [160, 9.6], [180, 8.7], [200, 9.2], [220, 9.4], [240, 10.3], [260, 11.8], [280, 11.4], [300, 10.8], [320, 10.2], [340, 9], [360, 7.7]], -1, 6.2, 1)],
  rows: [],
  known: [
    [27.5, 1, 5, '#e6d9b8', 'f', 'd', 'w', -1, 0], [42.8, 1, 4, '#e6d9b8', 'f', 'd', 'w', -1, 0], [88.3, 1, 3, '#e4e0d2', 'f', 'd', 'w', -1, 0],
    [99.5, 1, 3, '#e2bd4f', 'r', 'x', 'b', -1, '#b0452f'], [106.4, 1, 1, '#c9b48a', 't', 'x', 'n', -1, 0],
  ],
  boxes: [
    // corner: painted wall, transformer, small turquoise cabin, gate between cream pillars with blue boards
    [8.2, 10.4, 5.2, 0.13, 0, 2.2, '#5f97c4', 1], [4.9, 10.25, 1.3, 0.02, 0.4, 1.9, '#d8564a', 0], [8, 10.25, 1.2, 0.02, 0.5, 2, '#f0efe8', 0], [11.3, 10.25, 1.4, 0.02, 0.4, 1.8, '#e3b73a', 0], ...transformer(6, 9), ...cabinet(10.4, 8.9, '#4fb0a8'),
    ...gate(14.4, 19.6, 10.6, { post: '#e6d6a8', h: 3, w: 0.35, leaf: '#4a6a8a', open: false }), ...[14.4, 19.6].flatMap(s => [[s, 10.6, 0.16, 0.16, 3.12, 3.45, '#f2f2ea', 0], [s, 10.22, 0.24, 0.02, 1, 2.2, '#2a55a0', 0]]),
    // tax office: railings and a gate with red-brown granite pillars, flags
    ...rails(20.4, 30, 10.8, { post: '#7a3a2c', plinth: '#8a4a3a', bar: '#c9ccd0', step: 3.2 }), ...gate(30.6, 38.6, 10.8, { post: '#7a3a2c', h: 2.6, w: 0.4, leaf: '#c9ccd0' }), ...rails(39.2, 46.6, 10.8, { post: '#7a3a2c', plinth: '#8a4a3a', bar: '#c9ccd0', step: 3.7 }),
    ...[24, 45].flatMap(s => [[s, 11.4, 0.03, 0.03, 0, 6, '#d8dadc', 0], [s + 0.6, 11.4, 0.55, 0.01, 5.1, 5.85, '#d3222a', 0]]),
    // social insurance office: cream pillars with blue panels, covered parking, office further back
    ...[84, 85.9, 87.8, 92, 94].map(s => [s, 11, 0.25, 0.25, 0, 2.3, '#e8ddbc', 1]), [85.9, 11, 1.9, 0.05, 0.35, 1.9, '#3468b0', 1], [93, 11, 0.9, 0.05, 0.35, 1.9, '#3468b0', 1], [85.9, 11, 1.9, 0.12, 0, 0.35, '#cfc4a2', 1], [93, 11, 0.9, 0.12, 0, 0.35, '#cfc4a2', 1],
    [86, 16.5, 1.9, 4, 2.5, 2.62, '#3f74b0', 0], ...[84.3, 87.7].flatMap(s => [12.8, 20.2].map(e => [s, e, 0.05, 0.05, 0, 2.5, '#8f9498', 1])),
    // gate with a blue board beside the low house with the red-brown roof
    ...gate(110, 113, 11.2, { post: '#cfc4a2', h: 2.4, w: 0.2, leaf: '#3f6a94', open: false }), [111.5, 11.2, 1.2, 0.05, 2.5, 3, '#2a55a0', 0],
  ],
  fence: [],
  trees: { size: 0.95, rows: [[5.9, 9, 6, 110]], gaps: [[1, 14, 20], [1, 30, 39], [1, 88, 92]] },
  palms: [],
};
