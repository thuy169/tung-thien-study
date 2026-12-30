// Ngõ 82 Đường tỉnh 413 (dot-6/tim-x054.json), metres 56-276, both sides, noted by eye in Street View (Google car, May 2023), a stop every 20-30 m forwards and mostly backwards; no picture is copied.
// s runs north, + = left (west), - = right (east). The first 56 m belong to the survey of Đường tỉnh 413. Carriageway about 4.4 m. Widths from the mapped outlines, depths partly guessed.
// EMPTY on purpose: left 107-119 (gate and yard), 139-155 (garden behind a wall), 164-268 (scrub, shade net on posts); right 56-122 (thicket, brick walls), 158-196 (garden behind a wall), 226-239. A last 1 = half hidden, the look is a guess.
import { wall, gate, fence, canopy } from '../survey-kit.mjs';
const row = (e, d, list) => ({ e, d, list });
// a long wall is cut where the road bends (K: [s, tan of half the turn, + = to the left]) so that it follows the edge
const cut = (K, B) => B.flatMap(b => { const a = b[0] - b[2], z = b[0] + b[2], k = b[2] < 2 ? [] : K.filter(q => q[0] > a + 0.6 && q[0] < z - 0.6), P = [[a, 0], ...k, [z, 0]]; return k.length ? P.slice(1).flatMap((q, i) => { const s0 = P[i][0] + P[i][1] * b[1], s1 = q[0] - q[1] * b[1]; return s1 - s0 > 0.4 ? [[(s0 + s1) / 2, b[1], (s1 - s0) / 2, ...b.slice(3)]] : []; }) : [b]; });
export default {
  name: 'Ngõ 82 Đường Tỉnh 413', len: 277, reach: 30,
  line: [[21.114994,105.464713],[21.115228,105.464656],[21.115495,105.464565],[21.115684,105.464529],[21.11579,105.464519],[21.115846,105.464522],[21.115899,105.46455],[21.116051,105.464651],[21.116271,105.464767],[21.116448,105.464846],[21.116758,105.464988],[21.117059,105.465103],[21.117342,105.465215]],
  zone: [[58, 274, 3.2, 22], [58, 190, -24, -3.2], [190, 274, -24, -3.2]],
  drop: [[113, 144, 3, 24], [128, 142, -30, -3], [150, 158, -24, -3], [196, 227, -56, -2], [238, 266, -28, -3]],
  rows: [
    // ---- left
    row(10.8, 9, [[66, 77, 2, '#dcdad2', 'f', 'd', 'w', -1, 0, 1]]),
    row(4.8, 9, [[95, 107, 1, '#a8644c', ['b', '#6f6a64'], ['d', '#5a4a40'], 'n', -1, 0, { flank: ['b', '#a8644c'] }]]),
    row(9, 8, [[120.6, 128.6, 1, '#a88a74', ['h', '#b8583c'], 'h', 'n', -1, 0]]),
    row(3.3, 5, [[125, 137.4, 1, '#a9a69c', ['m', '#9a5a4c'], 'n', 'n', -1, 0, { flank: ['n', '#a9a69c'] }]]),
    row(9.4, 9, [[129, 137.8, 2, '#c4c27a', ['t', '#b8583c'], 'd', 'b', -1, 0]]),
    row(12.9, 9, [[156.4, 163, 1, '#c9c2b0', 'm', 'h', 'n', -1, 0, 1]]),
    row(8.6, 5, [[270.8, 276, 1, '#d8c8a8', ['h', '#b8583c'], 'd', 'n', -1, 0]]),
    // ---- right
    row(-14.6, 9, [[123.4, 128.8, 1, '#a8584a', ['m', '#8f5a50'], 'h', 'n', -1, 0, 1]]),
    row(-17, 9, [[131, 141, 1, '#b8a894', ['m', '#a8403c'], 'h', 'n', -1, 0]]),
    row(-3.5, 3.4, [[141.2, 146, 1, '#8f8a80', 'b', 'e', 'n', -1, 0]]),
    row(-13, 9, [[149.8, 157.4, 1, '#c9cacb', ['h', '#b04438'], 'h', 'n', -1, ['p', '#b04438', 2]]]),
    row(-9, 22, [[197.6, 208.6, 1, '#6f7a84', ['c', '#7a858e'], 's', 'n', -1, 0, { h: [7, 3] }]]),
    row(-5.8, 22, [[209.4, 225, 1, '#e2ddd0', ['c', '#8f979c'], ['f', '#8f9ea6'], 'n', -1, 0, { h: [5, 3], flank: ['n', '#ddd8ca'] }]]),
    row(-3.4, 5, [[240, 249.6, 1, '#453d50', ['b', '#8f8a80'], 'n', 'n', -1, 0]]),
    row(-3.6, 5, [[250.2, 256.8, 1, '#a9a49a', ['b', '#8f8a80'], ['d', '#3f6a80'], 'n', -1, 0], [258, 271.6, 1, '#b4aea2', ['m', '#8a7a70'], 'n', 'n', -1, 0]]),
    row(-9.2, 9, [[253.8, 264.6, 1, '#c9bfa8', ['t', '#7a4838'], 'h', 'n', -1, 0]]),
    row(-15.8, 9, [[239.6, 250.6, 1, '#cfc4ae', ['h', '#b8604a'], 'h', 'n', -1, 0, 1]]),
  ],
  known: [],
  boxes: cut([[26.6,0.042],[57.6,-0.066],[78.9,-0.044],[90.7,-0.069],[96.9,-0.208],[103.4,-0.049],[123.3,0.049],[150.4,0.031],[209.1,0.031]], [
    // left: brick wall, green sheets, white net, brick wall; gate with a tiled roof on dark granite pillars; block walls; blue sheet gate; black shade net with a banner; block wall
    ...fence('brick', 57, 63, 3.6, { h: 1.4 }), ...fence('net', 63.4, 69, 3.6, { h: 1.6 }), ...fence('brick', 69.4, 80, 3.6, { h: 1.6 }), ...wall(107.4, 111.6, 3.6, 1.5, '#cfccc4', '#a85a44'),
    ...gate(112.2, 116, 3.9, { post: '#2f343a', h: 2.7, w: 0.35, leaf: '#6a6e72', open: false }), [114.1, 3.9, 2.7, 1.1, 2.85, 3.05, '#b8583c', 0], ...wall(116.6, 118.6, 3.5, 1.7, '#d6d3cb', '#a85a44'), ...fence('blocks', 119, 124.6, 3.5, { h: 1.6 }), ...fence('blocks', 138, 148.6, 3.6, { h: 1.6 }), ...gate(149, 152.6, 4.6, { post: '#a8a398', leaf: '#7f9fb0', open: false }),
    [212.6, 4.8, 15, 0.05, 0.1, 1.7, '#2f2f31', 1], [217, 4.7, 4.6, 0.02, 0.5, 1.6, '#5f9ac0', 0], ...fence('blocks', 244, 266, 3.6, { h: 1.4 }),
    // right: brick walls, white balustrade and gate with a thatched roof, block wall, green gate, brick wall with red flowers, yard gate of the hall, red step
    ...wall(100, 107, -3.6, 1.9, '#a9a49a', '#9a958a'), ...fence('brick', 107.4, 120.6, -3.6, { h: 1.5 }), ...fence('rail', 121.4, 125, -4.2, { h: 1.5, col: '#dcdad4' }), ...gate(125.4, 129.2, -5.4, { post: '#dfe0e0', h: 2.6, w: 0.4, leaf: '#8f9498', open: false, cap: '#2f343c' }), [127.3, -5.6, 2.6, 0.9, 2.8, 3, '#8a7458', 0], ...fence('rail', 129.6, 136.6, -4.2, { h: 1.5, col: '#dcdad4' }),
    ...fence('blocks', 137, 141, -3.5, { h: 1.6 }), ...gate(147, 150, -3.7, { post: '#8f8478', leaf: '#4f8a68', open: false }), ...fence('brick', 150.4, 187, -3.7, { h: 1.5 }), ...fence('brick', 187.4, 196.6, -3.9, { h: 1.7 }), ...canopy(198, 208.8, -9, -5.6, '#7a6f64', 3.4),
    ...[210, 217.4].map(s => [s, -5.6, 0.45, 0.3, 0, 3.8, '#a4583f', 1]),
    [167.6, -3.3, 0.18, 0.16, 0, 8.4, '#a9a69c', 1],
  ]),
  plants: [[60, 5, 'nhan', 1.1], [72, 5, 'tre', 1.1], [76, 5.2, 'tre', 1.2], [80.6, 5.4, 'tre', 1.1], [122, 5, 'chuoi', 0.7], [140, 5.4, 'xoai', 1], [146, 5.6, 'nhan', 1], [154.6, 5.2, 'mit', 1], [166, 5, 'keo', 1.1], [172, 6.4, 'bui', 1.2], [178, 5.4, 'keo', 1], [185, 6, 'bui', 1.2], [192, 6, 'keo', 0.9], [234, 5, 'keo', 1.2], [239, 5.4, 'keo', 1.1], [244, 6, 'keo', 1], [252, 5.4, 'keo', 1.1], [262, 5, 'chuoi', 1], [265, 5.8, 'chuoi', 1], [268.6, 5, 'dudu', 1],
    [59, -4.6, 'keo', 1.1], [64, -5, 'bui', 1.3], [69, -4.8, 'keo', 1.1], [75, -5.2, 'bui', 1.4], [81, -5, 'xacu', 1.1], [87, -5.4, 'bui', 1.4], [93, -5, 'keo', 1.1], [98.6, -5.4, 'xacu', 1], [110, -5.4, 'xoai', 1.1], [116, -6, 'xoai', 1.1], [134, -7, 'xoai', 1.1], [162, -5.2, 'xoai', 0.9], [171, -5.4, 'keo', 1.1], [180, -5.4, 'xacu', 1], [189, -5.6, 'xoai', 1], [194, -5.8, 'bui', 1.3], [233, -4.4, 'xoai', 0.9], [237, -4.6, 'nhan', 0.8], [239.4, -3.9, 'bui', 0.8], [252, -3.1, 'dudu', 0.9]],
};
