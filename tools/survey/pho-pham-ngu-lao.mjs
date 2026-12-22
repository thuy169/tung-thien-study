// Phố Phạm Ngũ Lão, east side of the old citadel, noted by eye in Street View (Google car, May 2026).
// Only what was seen is written down; no picture is copied. s = metres from the corner with Phố Nguyễn Thái Học, e = metres to the side, - = right (outer side).
// line = middle of the street (© OpenStreetMap contributors); on satellite pictures the carriageway lies about 1.5 m nearer to the moat north of Phố Phùng Khắc Khoan: shift.
// Chợ Nghệ (s 10-151) stands in zz-landmarks.mjs, telecom office and bank (s 176-263) in zz-sites.mjs. OpenStreetMap has fewer and wider houses than the street:
// two of the narrow fronts between s 278 and 285 and one beauty shop near s 313 are left out.
import { strip } from '../survey-kit.mjs';
const BLUE = '#5f86bf';
export default {
  name: 'Phố Phạm Ngũ Lão', len: 364, width: 10, shift: [[172, 0], [196, 1.5], [318, 1.5], [342, 0]], reach: 20,
  line: [[21.1370076,105.5054655],[21.1371845,105.5056043],[21.1382493,105.5064339],[21.1396966,105.506956],[21.1399034,105.5070303]],
  pavement: 'stone', slabs: [[4, 164, -7.5, -5.3], [176, 264, -12.4, -3.8]], clear: [[199, 217, -16, -1]],
  drop: [],
  zone: [[4, 364, -26, -6]],
  pave: [[2, 164, -16.6, -6.4], [264, 290, -10.6, -4.6], [290, 304.6, -11.2, -4.6], [304.6, 364, -14.6, -4.6],
    ...strip([[200, 12.9], [220, 17.7], [240, 16.5], [260, 14.9], [280, 13.4], [300, 11.8], [320, 10.2]], 1, 8, 1.5)],
  rows: [
    { e: -10.6, d: 12, list: [[290.2, 297, 1, '#8f9a86', 'm', 'o', 'n', [70, 1, '#e6c93a'], '#6f96c8'], [297.3, 304.5, 3, '#e79ab4', 'f', 'g', 'w', [111, 1.6, '#e57fa4'], 0]] },
    { e: -13.6, d: 10, list: [[310.7, 313.4, 5, '#b08848', 'f', 'x', 'b', [106, 1.3, '#f2f2ee'], 0], [313.6, 316.6, 4, '#cfdde6', 'f', 'x', 'b', [58, 1.8, '#f2f4f4'], 0], [316.8, 319.2, 1, '#e0d8c2', 'm', 'x', 'n', [85, 1.1, '#f2f2ee'], 0]] },
    // kiosk with a dark green roof in front of the houses
    { e: -9.4, d: 2.6, list: [[344.4, 347, 1, '#2f5a48', 'm', 'o', 'n', [20, 0.8, '#e6c93a'], 0]] },
  ],
  known: [
    [266.3, -1, 3, '#d9b84a', 'f', 'g', 'b', [19, 1.4, '#f0cf3a'], BLUE], [270.9, -1, 5, '#9c4a38', 'f', 'x', 'b', [19, 1.3, '#c02a26'], 0], [275.7, -1, 4, '#f0efea', 'f', 'x', 'b', [32, 1.3, '#f4f2ec'], 0], [281.3, -1, 4, '#cfdde6', 'f', 'g', 'b', [68, 1.2, '#f2f2ee'], BLUE], [285.6, -1, 3, '#ddd6c4', 'f', 'x', 'b', [3, 1.8, '#e8a12a'], 0], [288.2, -1, 3, '#ddd6c4', 'f', 'd', 'b', -1, 0],
    [307.6, -1, 5, '#f0efec', 'f', 'x', 'b', [6, 1.3, '#e2502c'], 0], [322.1, -1, 3, '#2f7f7c', 'f', 'g', 'w', [105, 1.8, '#2f7f7c'], 0], [326.8, -1, 5, '#c9cbcc', 'f', 'x', 'b', [107, 1.6, '#b8281f'], '#c23a2a'], [331.4, -1, 3, '#d8d4c8', 'f', 'x', 'w', [39, 1.3, '#2a55a0'], 0], [336.4, -1, 3, '#e6e4dc', 'f', 'o', 'b', [8, 1.3, '#d9c83a'], BLUE],
    [343.7, -1, 2, '#e3d6b4', 'f', 'x', 'b', -1, BLUE], [348.7, -1, 4, '#dfe3e4', 'f', 'x', 'b', [91, 1.3, '#f0efec'], 0], [353.1, -1, 3, '#ece3c8', 'f', 'o', 'b', [104, 0.9, '#e6c93a'], BLUE], [357.7, -1, 4, '#e2e2de', 'f', 'o', 'b', [104, 1, '#e8a12a'], 0], [362.7, -1, 2, '#e6d7b0', 't', 'x', 'b', -1, 0],
  ],
  boxes: [
    // grey cabinet and concrete pole beside the watch stall, big potted palms in front of the wedding planner
    [291, -9.6, 0.5, 0.28, 0, 1.5, '#a9adab', 1], ...[320.4, 324].flatMap(s => [[s, -13, 0.3, 0.3, 0, 0.55, '#e9e9e6', 1], [s, -13, 0.42, 0.42, 1, 1.9, '#3f7a35', 0], [s, -13, 0.05, 0.05, 0.55, 1.1, '#6a5a40', 0]]),
  ],
  fence: [],
  trees: { size: 1, rows: [[-6.3, 9, 266, 360], [-7.6, 10, 12, 50], [-7.6, 10, 100, 160]], gaps: [] },
  palms: [],
};
