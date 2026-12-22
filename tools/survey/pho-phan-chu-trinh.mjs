// Phố Phan Chu Trinh, west side of the old citadel, noted by eye in Street View (Google car, May 2026).
// Only what was seen is written down; no picture is copied. s = metres from the corner with Phố Nguyễn Thái Học, e = metres to the side, + = left (outer side).
// line = middle of the street (© OpenStreetMap contributors). On satellite pictures the carriageway lies about 2 m nearer to the moat than the mapped line: shift.
// The culture centre with its square (s 200-345) stands in zz-sites.mjs. Order and widths of the houses are certain, positions good to 2-4 m.
import { wall, rails, gate, strip } from '../survey-kit.mjs';
const BLUE = '#5f86bf';
export default {
  name: 'Phố Phan Chu Trinh', len: 413, width: 9, shift: [[6, 0], [26, -2], [384, -2], [406, 0]], reach: 13,
  line: [[21.1383668,105.5018112],[21.1393208,105.5021599],[21.1396919,105.5023004],[21.140063,105.502441],[21.1416193,105.5036559]],
  pavement: 'worm', slabs: [[203, 346.4, 2.9, 7.3]], clear: [[207, 347, 1, 16]],
  drop: [[370.6, 371.4, 8.5, 10.2]],
  zone: [[-2, 413, 5, 24]],
  pave: [[14, 110, 3.9, 6.5], [114, 197, 3.9, 6.6], [2, 14.6, 5, 15.5], [31, 33.6, 6.4, 20], [41, 44, 6.4, 21], [94.5, 96, 6.4, 20], [346, 356.8, 4, 9.2], [357, 361, 5, 24], [361, 412, 4, 7],
    ...strip([[0, 13], [20, 11.7], [40, 13.9], [60, 16.1], [80, 18.3], [100, 20.4], [120, 22.5], [140, 24.5], [160, 20.8], [180, 15.3], [200, 14.9], [220, 13.8], [240, 17.4], [260, 21.2], [280, 20.6], [300, 19], [320, 17.4], [340, 15.8], [360, 14.2], [380, 12.6], [400, 12.6]], -1, 5.8, 1.5)],
  rows: [
    { e: 6.4, d: 13, list: [
      [31, 33.4, 1, '#e8e6e1', 'f', 'o', 'n', [6, 0.9, '#161515'], 0], [48.1, 52.7, 1, '#8f1f22', 'f', 'g', 'n', [2, 1.1, '#5b3423'], 0],
      [65.7, 68.4, 3, '#efe8d8', 'f', 'x', 'w', [106, 1.3, '#f3f4ef'], 0], [71.7, 74.5, 2, '#a9cbe2', 't', 'x', 's', [38, 0.9, '#c8302b'], '#3f6fae'], [79, 81.4, 3, '#b5683c', 'f', 'd', 'w', [62, 1.2, '#f2f2ee'], 0], [88.2, 90.6, 4, '#eceeee', 'f', 'g', 'b', -1, '#2a3d70'],
    ] },
    // old yellow one-storey house behind the railings
    { e: 12.4, d: 8, list: [[149, 172, 1, '#d8b35a', 't', 'd', 's', -1, 0]] },
  ],
  known: [
    [17.5, 1, 2, '#a9c94a', 'f', 'x', 'w', [109, 1.6, '#eef2ea'], 0], [21.9, 1, 4, '#ddd5c2', 'f', 'x', 'b', [78, 1, '#221f1c'], 0], [25.7, 1, 3, '#dccba4', 'f', 'x', 'b', [10, 1.2, '#f4f1ea'], '#e5c53a'], [29.1, 1, 4, '#8fa3b8', 'f', 'g', 'b', [70, 1.1, '#f2f2ee'], '#e0bd35'],
    [35.6, 1, 2, '#efe3c2', 'f', 'x', 'b', -1, 0], [39.1, 1, 2, '#efe3c2', 'f', 'g', 'w', -1, 0], [46, 1, 3, '#cf9d45', 'f', 'x', 'w', [112, 1.5, '#3fb3ab'], 0], [54.6, 1, 4, '#e8c33a', 'f', 'g', 'b', [113, 2, '#f0cf2e'], 0], [57.7, 1, 4, '#ecd9a0', 'f', 'x', 'b', -1, 0], [60.7, 1, 4, '#dfe5e8', 'f', 'd', 'b', -1, 0],
    [63.9, 1, 4, '#5b5049', 'f', 'o', 'b', -1, '#c9b89a'], [70.1, 1, 5, '#8e3a2c', 'f', 'g', 'b', [112, 1.4, '#1d1a18'], '#9a9a98'], [76.7, 1, 5, '#eceae5', 'f', 'g', 'b', [2, 1.1, '#f4f2ec'], BLUE], [83.4, 1, 3, '#f0c9a8', 'f', 'x', 'b', -1, BLUE], [86.6, 1, 3, '#9aaec0', 't', 'g', 'w', -1, '#e9dfc4'],
    [92.5, 1, 3, '#e6c64a', 'f', 'o', 'w', [9, 1.5, '#c9302c'], 0], [102.2, 1, 4, '#8b8881', 'f', 'x', 'w', -1, 0], [116.7, 1, 2, '#cfa24e', 't', 'd', 'w', -1, 0], [181.8, 1, 2, '#dfb44f', 't', 'd', 'w', -1, 0],
    [350.9, 1, 1, '#dcb95c', 'f', 'd', 'w', -1, 0], [366.7, 1, 1, '#d9b34e', 't', 'd', 's', -1, 0], [374.8, 1, 2, '#a79aa8', 'f', 'x', 'b', -1, BLUE], [378.6, 1, 4, '#e9dcb8', 'f', 'o', 'b', [110, 0.9, '#e6c83c'], '#4a78b8'], [382.2, 1, 3, '#e8dcc0', 'f', 'x', 'b', [58, 1.1, '#c9302c'], 0],
    [386.7, 1, 2, '#e3bd52', 't', 'g', 'b', -1, '#6aa27c'], [392, 1, 1, '#e9e9e4', 'f', 'x', 'n', -1, 0], [396.9, 1, 2, '#c99a4a', 'm', 'x', 'n', -1, 0], [405, 1, 2, '#c7423a', 'f', 'g', 'n', [101, 1.3, '#c8302b'], 0],
  ],
  boxes: [
    // orange wall with pillars and pale panels behind the trees south of the corner (runs at 18 degrees to this street)
    [-19.6, 24.4, 19.5, 0.14, 0, 2.6, '#d98a4a', 1, 18], [-19.6, 24.4, 19.6, 0.24, 2.6, 2.74, '#e6b27a', 0, 18], ...Array.from({ length: 12 }, (_, i) => { const k = -19 + i * 3.45; return [-19.6 + k * 0.951, 24.4 - k * 0.309, 0.28, 0.3, 0, 2.95, '#e0975a', 1, 18]; }),
    // notice board on a red-brick foot at the corner
    [11.6, 5.6, 1.5, 0.22, 0, 0.7, '#8f4034', 1], [11.6, 5.6, 1.45, 0.06, 0.7, 2.2, '#2f5fa8', 1], [11.6, 5.53, 1.3, 0.02, 0.82, 2.08, '#e9ecee', 0],
    // ochre wall with a tiled coping, then railings between ochre pillars, black gate with a blue board, long railings in front of the old yellow house, ochre wall again
    ...wall(114.4, 125.6, 6.5, 2.3, '#c9983f'), ...rails(126, 138, 6.6, { post: '#dcc27e', plinth: '#cdb078', step: 3 }), ...gate(138.4, 145.8, 6.6, { post: '#dcc27e', leaf: '#23242a', open: false, h: 2.6 }), [142.1, 6.6, 2.4, 0.06, 2.75, 3.35, '#2a55a0', 0], [139.8, 6.6, 0.05, 0.05, 2.1, 3.3, '#4a4c50', 0], [144.4, 6.6, 0.05, 0.05, 2.1, 3.3, '#4a4c50', 0],
    ...rails(146.2, 175.8, 6.6, { post: '#e6d6a8', plinth: '#cdb98a', step: 2.5 }), ...wall(187.4, 196.6, 6.5, 2.3, '#c9983f'),
    // planter wall beside the lane next to the old tiled house
    [356.3, 14, 0.18, 5, 0, 0.7, '#b9aa8a', 1], [355.9, 14, 0.25, 4.8, 0.7, 1.1, '#4f7f35', 0],
    // the year's gable on the yellow house of 1975
    [386.7, 6.7, 1.7, 0.12, 7, 7.9, '#e3bd52', 0], [386.7, 6.7, 1, 0.12, 7.9, 8.3, '#e3bd52', 0],
  ],
  fence: [],
  trees: { size: 0.95, rows: [[3.8, 8, 8, 196], [3.8, 9, 352, 404], [10.5, 9, 3, 12], [9.6, 7.5, 128, 176], [5.2, 34, 225, 330]], gaps: [[1, 30, 34], [1, 109, 115], [1, 138.6, 145.6], [1, 41, 44], [1, 356, 361.5]] },
  palms: [[158, 9.4]],
};
