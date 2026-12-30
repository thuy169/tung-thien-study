// Street without a name from the bridge to Đường tỉnh 416 (dot-6/tim-x015.json), metres 0-268, both sides, noted by eye in Street View (Google car, May 2026; the last house and the command post also May 2023), a stop every 25 m, from 120 on forwards and backwards; no picture is copied.
// s runs north-east, + = left. The real road lies about 3 m left of the mapped line: distances are counted from the middle of the carriageway. Widths from the mapped outlines, depths partly guessed.
// EMPTY on purpose: left 32-134 (block wall, thicket), 210-236 (yard, waste ground), 257-268; right 0-130 (bananas, meadow), 257-268 (parking roof, trees). Military ground at left 236-258: only gate, wall and the block seen from the road. A last 1 = hidden, the look is a guess.
import { wall, gate, fence, canopy } from '../survey-kit.mjs';
const row = (e, d, list) => ({ e, d, list });
// a long wall is cut where the road bends (K: [s, tan of half the turn, + = to the left]) so that it follows the edge
const cut = (K, B) => B.flatMap(b => { const a = b[0] - b[2], z = b[0] + b[2], k = b[2] < 2 ? [] : K.filter(q => q[0] > a + 0.6 && q[0] < z - 0.6), P = [[a, 0], ...k, [z, 0]]; return k.length ? P.slice(1).flatMap((q, i) => { const s0 = P[i][0] + P[i][1] * b[1], s1 = q[0] - q[1] * b[1]; return s1 - s0 > 0.4 ? [[(s0 + s1) / 2, b[1], (s1 - s0) / 2, ...b.slice(3)]] : []; }) : [b]; });
export default {
  name: 'Đường x015', len: 291, reach: 30,
  line: [[21.095154,105.46971],[21.095171,105.469812],[21.095217,105.469994],[21.095376,105.470338],[21.095592,105.470778],[21.095882,105.47139],[21.096007,105.471684],[21.096202,105.47207],[21.096271,105.472246]],
  zone: [[0, 184, 3.4, 22], [190, 268, 3.4, 24], [0, 178, -22, -3.4], [186, 268, -22, -3.4]],
  drop: [[134, 180, 3, 26], [134, 152, -30, -3], [198, 252, -36, -3]],
  rows: [
    // ---- left
    row(4.6, 5, [[24, 31, 1, '#c9b9a0', ['m', '#5a5a5c'], ['x', '#8a6a54'], 'n', -1, 0]]),
    row(11.4, 9, [[150.6, 162, 2, '#d6d0c2', ['t', '#a8403a'], 'd', ['b', '#6a4a3a'], -1, 0, { rail: 'posts' }]]),
    row(4.8, 6, [[161, 166.2, 1, '#d8d6cc', 'f', ['p', '#a83c38'], 'n', -1, 0], [166.4, 172.6, 1, '#b8ac98', 'b', ['a', '#6a4a38'], 'n', -1, 0], [174.6, 181.4, 1, '#dcc9a0', ['m', '#8a8a84'], ['f', '#4f7f68'], 'n', -1, 0]]),
    row(5, 6, [[190.2, 196, 1, '#a4523c', ['m', '#8a5a48'], 'd', 'n', -1, 0, { room: 'cafe' }], [196.2, 198.6, 1, '#6fb0a0', 'm', 'd', 'n', -1, 0], [199, 207, 2, '#a85a42', 'f', 'd', 'w', -1, ['p', '#8f4a40', 2.4], { low: '#dcdad2', flank: ['b', '#a85a42'] }]]),
    row(14.6, 7, [[203.8, 210.2, 2, '#dcdcd6', 'f', 'd', 'w', -1, 0, 1]]),
    row(15, 6, [[225.2, 232.4, 2, '#7f9fc0', 'f', 'd', 'w', -1, 0]]),
    row(10, 12, [[243.4, 256.4, 2, '#dcae88', ['h', '#a8583c'], 'd', ['b', '#8a4a34'], -1, 0, { rail: 'wall', flank: ['w', '#e0b890'] }]]),
    // ---- right
    row(-10.4, 14, [[135, 150.6, 2, '#e4e2dc', ['h', '#9a4a3c'], 'd', ['b', '#8a8f94'], -1, 0, { flank: ['w', '#e4e2dc'] }]]),
    row(-13.4, 10, [[151.4, 160, 2, '#cfc9bc', 't', 'd', 'w', -1, 0, 1]]),
    row(-6.4, 5, [[160.4, 166, 1, '#7a7468', ['m', '#8f8a80'], 'e', 'n', -1, 0], [166.4, 171.4, 1, '#8f9092', ['m', '#5f6468'], ['f', '#a4a6a4'], 'n', -1, 0], [173.2, 177.2, 1, '#e4e4de', 'f', ['f', '#4f8a78'], 'n', -1, 0]]),
    row(-7.4, 12, [[186.8, 196.8, 1, '#a9a6a0', ['r', '#7f8486'], ['a', '#5a4438'], 'n', -1, 0, { top: 'bars' }]]),
    row(-9.4, 12, [[198.8, 207.8, 2, '#d4d8dc', 'f', 'd', ['b', '#4a6a9a'], -1, ['p', '#5f80b0', 2], { top: 'bars' }]]),
    row(-6.2, 13, [[208.6, 218.4, 1, '#b8aa98', ['r', '#3f8078'], ['a', '#c9b68c'], 'n', -1, 0, { top: 'bars' }], [218.8, 226, 2, '#e2e2e0', 'f', ['a', '#2f4a44'], ['b', '#5a5f64'], -1, 0, { low: '#2f5a50' }], [227.2, 232.8, 3, '#dadcda', 'f', 'd', ['b', '#8a8f92'], -1, 0, { rail: 'bars' }], [233.3, 241, 2, '#dfe3e6', 'f', ['a', '#dfe3e8'], ['b', '#5a5f66'], -1, 0, { top: 'bars', rail: 'bars' }]]),
    row(-9.6, 10, [[242.4, 249.6, 2, '#d8cdb4', 'f', 'd', 'b', -1, 0, 1]]),
    row(-6, 8, [[250.6, 257, 2, '#d9c7a4', 'f', 'g', ['b', '#8a5a3a'], -1, ['p', '#a8483a', 1.6], { ad: [[1, 2, '#c0302c', 250.8, 252]] }]]),
  ],
  known: [],
  boxes: cut([[10.8,0.044],[30.3,0.098],[226.4,0.034],[272,-0.049]], [
    // left: white steel door and block wall; bridge with brown concrete rails on both sides; pink wall with pillars; camouflage net over a gate
    ...gate(31.2, 34.6, 4.6, { post: '#b8a48c', leaf: '#e2e2de', open: false }), ...fence('blocks', 35, 46, 4.6, { h: 1.7 }), ...[3.7, -3.7].flatMap(e => [[73, e, 16, 0.08, 0.45, 0.6, '#8a5a44', 1], [73, e, 16, 0.08, 0.85, 1, '#8a5a44', 0], ...[57.2, 65, 73, 81, 88.8].map(s => [s, e, 0.16, 0.16, 0, 1.15, '#a4583f', 0])]),
    ...fence('rail', 134.4, 156, 4.8, { h: 1.9, col: '#b4604c' }), [158.6, 6.4, 2.2, 1.7, 2.5, 2.62, '#5f7058', 0], ...gate(156.6, 160.6, 4.8, { post: '#a8503c', leaf: '#6f7a72', open: false }),
    // white wall and gate before the waste ground; gate, wall and picture boards of the command post
    ...fence('rail', 207.6, 213, 5, { h: 1.6, col: '#d8d8d2' }), ...gate(213.4, 217.4, 5, { post: '#8f8c86', leaf: '#4a4c50', open: false }), ...wall(217.8, 226, 5, 2, '#d2d0c8', '#b8b4a8'), ...wall(230, 236, 5, 1.9, '#a8a49a', '#8f8a80'),
    [237, 5, 0.6, 0.6, 0, 3.2, '#4a4644', 1], [242, 5, 0.6, 0.6, 0, 3.2, '#4a4644', 1], [239.5, 5, 3, 0.1, 3.2, 4.2, '#c0302c', 0], ...wall(242.8, 253, 5, 1.8, '#e0cf9a', '#c9b070'), [256, 5.4, 2, 0.1, 0.5, 1.9, '#c0403a', 0], [256, 5.4, 2.4, 0.7, 2.1, 2.3, '#8f3f34', 0], [254.2, 5.4, 0.08, 0.08, 0, 2.1, '#8f8c84', 1], [257.8, 5.4, 0.08, 0.08, 0, 2.1, '#8f8c84', 1], ...gate(260.6, 265.4, 6.4, { post: '#a9a7a0', leaf: '#b4b6b4', open: false }),
    // right: white balustrade of the villa, grey sheets, blue-white gate, cream wall with a tiled gate roof, parking roof
    ...fence('rail', 131.6, 150.4, -4.9, { h: 1.9, col: '#eceae4' }), ...fence('site', 153, 159.6, -5, { h: 1.9, col: '#b4b6b4' }), ...gate(199.6, 206.4, -5.4, { post: '#e4e8ec', h: 2.6, w: 0.4, leaf: '#2f3236', open: false, cap: '#2f4f8a' }),
    ...wall(241.6, 245, -5.4, 1.8, '#dcc48e', '#c0a870'), ...gate(245.4, 248.8, -5.4, { post: '#c0a078', h: 2.5, leaf: '#4a4c50', open: false }), [247.1, -5.4, 2.3, 0.8, 2.65, 2.85, '#a85440', 0], ...canopy(258.4, 267, -9, -5.4, '#8f8a84', 2.9),
  ]),
  plants: [[36, 5.6, 'sau', 0.8], [50, 5.6, 'bui', 1.1], [92, 5, 'keo', 0.8], [97, 6, 'bui', 1.4], [102, 5.4, 'keo', 0.9], [108, 6, 'bui', 1.4], [114, 5.4, 'keo', 0.9], [121, 5.6, 'bui', 1.3], [127, 6, 'chuoi', 1], [131, 5.8, 'chuoi', 1], [145, 7, 'nhan', 0.7], [195, 4.4, 'bang', 1], [214, 7.4, 'nhan', 1.1], [219, 7.6, 'xacu', 1], [234, 7, 'nhan', 0.7], [262, 9, 'xoai', 1], [22, -5, 'keo', 1], [28, -5.4, 'chuoi', 1], [33, -5.8, 'chuoi', 1], [38, -5.4, 'chuoi', 1], [46, -5.2, 'bui', 1.1], [60, -6, 'chuoi', 1], [70, -6.2, 'chuoi', 1], [139, -7, 'xoai', 0.9], [146, -7.4, 'nhan', 0.9], [163, -4.7, 'nhan', 0.9], [172, -5.4, 'xoai', 0.9], [197.8, -5.8, 'xoai', 0.7], [240.8, -4.6, 'bui', 1], [243.6, -6.8, 'cau', 1], [249, -6.8, 'hoagiay', 1], [267, -8, 'sau', 1.1]],
};
