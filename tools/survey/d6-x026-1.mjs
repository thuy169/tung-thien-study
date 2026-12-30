// Concrete lane without a name (dot-6/tim-x026.json), metres 145-306 only, both sides, noted by eye in Street View (Google car, May 2023), a stop every 25-50 m; no picture is copied.
// NO Street View between 0 and 138: nothing is written there. s runs north-east, + = left (north-west). Carriageway 3.6 m.
// EMPTY on purpose: left 178-256 (cassava, rice), 264-295 (garden); right 145-172 (trees behind a clipped hedge), 172-245 (fields), 245-285 (pond), 285-306 (garden).
import { wall, gate, fence } from '../survey-kit.mjs';
const row = (e, d, list) => ({ e, d, list });
// a long wall is cut where the road bends (K: [s, tan of half the turn, + = to the left]) so that it follows the edge
const cut = (K, B) => B.flatMap(b => { const a = b[0] - b[2], z = b[0] + b[2], k = b[2] < 2 ? [] : K.filter(q => q[0] > a + 0.6 && q[0] < z - 0.6), P = [[a, 0], ...k, [z, 0]]; return k.length ? P.slice(1).flatMap((q, i) => { const s0 = P[i][0] + P[i][1] * b[1], s1 = q[0] - q[1] * b[1]; return s1 - s0 > 0.4 ? [[(s0 + s1) / 2, b[1], (s1 - s0) / 2, ...b.slice(3)]] : []; }) : [b]; });
export default {
  name: 'Ngõ x026', len: 306, reach: 26,
  line: [[21.115047,105.48421],[21.115382,105.484279],[21.115705,105.484328],[21.116073,105.48443],[21.116272,105.484496],[21.116317,105.484533],[21.116386,105.484585],[21.116701,105.484825],[21.117076,105.485056],[21.117384,105.48528],[21.117514,105.485408]],
  zone: [[146, 304, 3, 24], [152, 304, -20, -3]],
  drop: [[299, 306, 3, 34]],
  rows: [
    // ---- left: long low building of grey cement on the edge of the lane, green sheets at its far end; dark red shed; white villa
    row(3.1, 5, [[147.4, 153, 1, '#a9a69e', ['m', '#8a7a6a'], 'e', 'n', -1, 0], [153.2, 163, 1, '#a4a19a', ['m', '#8a7a6a'], 'n', 'n', -1, 0], [163.2, 171.4, 1, '#c9c6bc', ['m', '#8a7a6a'], ['d', '#5a4a40'], 'n', -1, 0], [171.6, 177.4, 1, '#9a978f', ['m', '#2f7a68'], 'n', 'n', -1, 0]]),
    row(6.6, 5, [[257.2, 263, 1, '#8a3034', ['m', '#8a3034'], 's', 'n', -1, 0]]),
    row(10.4, 12, [[296.6, 305.4, 2, '#cfdce8', ['t', '#a8503e'], ['d', '#6a4a3a'], ['b', '#5a6a80'], -1, 0, { rail: 'posts' }]]),
  ],
  known: [],
  boxes: cut([[37.8,0.025],[73.9,-0.057],[116,-0.024],[139.1,-0.18],[197.6,0.048],[245.6,-0.037],[286.9,-0.074]], [
    ...fence('rail', 250, 256.6, 4, { h: 1.7, col: '#8f979c' }), ...fence('net', 264, 292, 3.6, { h: 1.2 }), ...fence('blocks', 295.6, 305.6, 5.4, { h: 1.2 }),
    // right: clipped hedge, steel lattice pole, brick wall, block walls of a plot, net fence of the pond on a low wall
    [162.6, -3.4, 5, 0.35, 0, 0.55, '#35402f', 2], [159, -4.4, 0.18, 0.18, 0, 8.6, '#9a9a94', 1], ...fence('brick', 173, 193, -4.2, { h: 1.3 }), ...fence('blocks', 221, 233, -4.6, { h: 1.1 }), [265, -3.4, 20, 0.12, 0, 0.4, '#9a978f', 1], ...fence('net', 245, 285, -3.6, { h: 1.3 }),
  ]),
  plants: [[166, -4.8, 'xacu', 1.3],  [174, -6.4, 'nhan', 1.1], [181, -6.8, 'xacu', 1.1], [189, -6, 'bui', 1.1], [184, 5.6, 'chuoi', 0.9], [190, 7.6, 'chuoi', 0.9], [251, -4.6, 'chuoi', 0.9], [255, -4.8, 'chuoi', 1], [259.6, -4.8, 'chuoi', 1], [266, -4.6, 'chuoi', 0.9], [268, 5, 'bui', 0.9], [276, 5, 'bui', 0.9], [294, 4.6, 'keo', 0.8], [300.6, 6.4, 'nhan', 0.6], [290, -4.4, 'xoai', 0.9], [297, -4.6, 'mit', 1], [304, -4.2, 'cau', 1]],
};
