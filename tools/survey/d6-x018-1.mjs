// Phố Cầu Hang (dot-6/tim-x018.json), metres 24-272, both sides, noted by eye in Street View (Google car, May 2023; the corner with Đường Xuân Khanh May 2026), a stop every 25 m forwards and backwards; no picture is copied.
// s runs south from Đường Xuân Khanh, e = metres to the side, + = left (east), - = right. Between 75 and 125 the car drove up to 3 m right of the mapped line: distances are counted from the middle of the carriageway. Widths from the mapped outlines, depths partly guessed.
// EMPTY on purpose: left 24-52 (garden behind a wall), 66-76 (drive), 204-272 (orchard, field); right 70-77 and 90-113 (gardens), 121-135 (garden), 206-272 (field). The corner houses 0-60 belong to the older survey. A last 1 = hidden, the look is a guess.
import { wall, gate, rails, fence } from '../survey-kit.mjs';
const row = (e, d, list) => ({ e, d, list });
// a long wall is cut where the road bends (K: [s, tan of half the turn, + = to the left]) so that it follows the edge
const cut = (K, B) => B.flatMap(b => { const a = b[0] - b[2], z = b[0] + b[2], k = b[2] < 2 ? [] : K.filter(q => q[0] > a + 0.6 && q[0] < z - 0.6), P = [[a, 0], ...k, [z, 0]]; return k.length ? P.slice(1).flatMap((q, i) => { const s0 = P[i][0] + P[i][1] * b[1], s1 = q[0] - q[1] * b[1]; return s1 - s0 > 0.4 ? [[(s0 + s1) / 2, b[1], (s1 - s0) / 2, ...b.slice(3)]] : []; }) : [b]; });
export default {
  name: 'Phố Cầu Hang', len: 272, reach: 30,
  line: [[21.110512,105.461882],[21.110415,105.461899],[21.110364,105.461905],[21.110312,105.461879],[21.110201,105.461794],[21.109948,105.461655],[21.109924,105.461642],[21.109502,105.461416],[21.109277,105.4613],[21.109236,105.461292],[21.109204,105.461301],[21.10915,105.461324],[21.108992,105.46143],[21.108773,105.461593],[21.108679,105.461673],[21.108428,105.46197]],
  zone: [[44, 204, 3.4, 22], [204, 268, 3.4, 26], [76, 122, -22, -3.4], [128, 160, -24, -3.4], [166, 206, -26, -3.4], [206, 268, -26, -3.4]],
  drop: [[52, 68, 3, 22], [76, 90, -24, -3], [113, 121, -24, -3], [136, 158, -26, -3], [166, 206, -30, -3]],
  rows: [
    // ---- left
    row(9.8, 9, [[53.4, 66.4, 1, '#ddd2b4', ['f', '#7a4a3c'], ['f', '#7fa890'], 'n', -1, 0]]),
    row(10.3, 10, [[77.6, 88, 1, '#d8cba8', 'm', 'h', 'n', -1, 0, 1]]),
    row(7.6, 14, [[90, 102.6, 3, '#bfd3d6', 'f', 'd', ['w', '#c98a4a'], -1, 0, { rail: 'flat', flank: ['w', '#bfd3d6'] }]]),
    row(5.6, 4.6, [[105.6, 113.6, 1, '#b8c8c4', ['m', '#a8383a'], ['c', '#8fb0a4'], 'n', -1, 0]]),
    row(11, 12, [[105.6, 114, 2, '#c9dcdc', 'f', 'd', 'b', -1, 0, { top: 'posts', rail: 'posts' }]]),
    row(10, 9, [[119.8, 126.4, 2, '#9fc0c8', ['t', '#a8483a'], 'd', 'b', -1, 0]]),
    row(8.2, 8, [[135, 144.8, 1, '#b8c8cc', ['m', '#8a5a4a'], 'h', 'n', -1, 0]]),
    row(6, 8, [[145.6, 152, 2, '#e2e0d6', ['a', '#9a4a38'], ['c', '#e6e4dc'], ['b', '#8a5a34'], -1, 0, { rail: 'posts' }]]),
    row(8, 6, [[155, 165.8, 1, '#d8c890', 'm', 'h', 'n', -1, 0, 1]]),
    row(6.4, 4, [[166.4, 171.8, 1, '#cbb98c', ['m', '#6a6e70'], ['f', '#2f7a62'], 'n', -1, 0]]),
    row(7.2, 7.6, [[172.3, 177.3, 2, '#dfc474', 'f', 'd', ['w', '#3f6f9a'], -1, 0, { flank: ['w', '#dfc474'] }]]),
    row(11.2, 12, [[181, 190.4, 2, '#dfe3e6', ['t', '#b4583c'], 'd', ['b', '#7a3a34'], -1, 0, { rail: 'posts' }]]),
    row(5.8, 5, [[181.6, 186.8, 1, '#cdb58c', 'm', 'n', 'n', -1, 0], [187, 195.8, 1, '#e4e0d4', 'm', ['d', '#5a4438'], 'n', -1, ['p', '#6f6a62', 2]], [196.2, 201.6, 1, '#9f9c94', ['m', '#3a7a62'], ['f', '#7f9a8a'], 'n', -1, 0]]),
    // ---- right
    row(-7, 13, [[77.8, 88, 2, '#dcb4ae', ['h', '#a8443a'], ['v', '#2f5a8a'], ['b', '#8a4a44'], -1, 0, { flank: ['w', '#dcb4ae'] }]]),
    row(-7.2, 14, [[114.4, 120.4, 3, '#cdd8de', ['m', '#a8483a'], ['v', '#5f8fae'], 'b', -1, 0, { bal: ['r', 1.2], rail: 'posts', flank: ['n', '#a9a59c'] }]]),
    row(-6.8, 14, [[136.6, 143, 3, '#dcc88e', 'f', ['c', '#8a6a34'], ['b', '#6a5a3a'], -1, ['p', '#3a3a38', 1.4], { top: 'bars', flank: ['n', '#dedad0'] }]]),
    row(-7.4, 9, [[143.4, 156.6, 2, '#cfccc4', ['t', '#a8443a'], ['c', '#3f6f9a'], ['w', '#6a6e74'], -1, ['p', '#a83a38', 2.4]]]),
    row(-5.4, 6, [[166.6, 176, 1, '#a8604a', 'f', 'e', 'n', -1, 0, { flank: ['b', '#a8604a'] }]]),
    row(-12.4, 7, [[168.4, 175, 3, '#dce4e8', ['t', '#7a4038'], 'd', ['b', '#7fc0a4'], -1, 0, { rail: ['art', '#7fc0a4'], flank: ['w', '#dce4e8'] }]]),
    row(-6.2, 9, [[179.8, 183.6, 1, '#e2e2de', 'f', 'n', 'n', -1, 0], [184, 190.2, 2, '#a83a3c', ['m', '#8a3034'], ['f', '#5f9a88'], ['m', '#9a3438'], -1, 0], [190.6, 196.2, 2, '#a4583f', 'f', ['f', '#a9adae'], 'k', -1, ['p', '#5f6466', 1.6]], [196.6, 205.4, 2, '#e2e4e6', 'f', 'n', ['w', '#6a4030'], -1, 0, { rail: 'posts', top: 'posts', flank: ['w', '#e2e4e6'] }]]),
  ],
  known: [],
  boxes: cut([[10.9,-0.027],[16.6,-0.281],[22.9,-0.092],[38.1,0.074],[152.5,0.135],[157.2,0.223],[160.8,0.061],[167.3,0.091],[187.9,0.024],[217.5,0.032],[230.8,0.082]], [
    // left: white wall between brown pillars, green sheet gate, pale walls and gates
    ...rails(26, 50, 5.4, { step: 4.8, gap: 24, post: '#5a3a30', plinth: '#e6e6e2', bar: '#3a3230', ph: 1.1, h: 2.3 }),
    ...gate(57, 63.4, 6, { post: '#dccf9e', h: 2.6, leaf: '#6f9f86', lh: 2.3, open: false }), ...wall(73, 77, 6, 1.6, '#e6e4dc', '#cfcabd'), ...wall(77, 89, 6, 1.7, '#d8bf86', '#c0a870'), ...gate(91, 95, 6, { post: '#8fa0a0', leaf: '#8f9498', open: false }),
    ...gate(115, 118.6, 5.8, { post: '#5f6a68', h: 2.4, leaf: '#4a2f2c', open: false }), ...gate(120.6, 125.4, 5.8, { post: '#b8b0a0', leaf: '#dfe1e2', open: false }), ...wall(127, 144.6, 5.8, 1.7, '#a9b6ba', '#9a5a44'), ...wall(153, 165, 6, 1.8, '#c9b98c', '#8a7a5a'), ...fence('blocks', 202, 212, 5, { h: 0.8 }), ...fence('net', 214, 262, 4.4, { h: 1.3 }),
    // right: green sheet gate, rusty sheets and a yellow hut, garden railing, blue gate
    ...fence('site', 71.6, 77, -6, { h: 2, col: '#7fa88c' }), ...fence('site', 100, 107, -6.4, { h: 1.1, col: '#8a4f38' }), [109.4, -7.4, 1.6, 1, 0, 2, '#d0a850', 1], [109.4, -7.4, 2, 1.3, 2, 2.1, '#8a8f90', 0],
    ...fence('rail', 121.4, 123, -6.2, { h: 1.3, col: '#6f6a60' }), ...fence('rail', 127.6, 135.6, -6.2, { h: 1.3, col: '#6f6a60' }), [132.6, -5.6, 0.6, 0.05, 0.9, 2.2, '#e6e2dc', 0],
    [170, -4.8, 2, 0.7, 0, 0.7, '#a85a48', 2],
  ]),
  plants: [[29, 4.6, 'keo', 0.8], [37, 4.6, 'bui', 1], [47, 4.4, 'nhan', 0.9], [66, 4.8, 'mit', 0.8], [80, 5, 'mit', 0.8], [87, 5, 'buicat', 1], [97, 4.8, 'bui', 1.2], [104, 4.8, 'mit', 0.8], [114.4, 4.8, 'xacu', 0.8], [127, 4.8, 'sau', 0.9], [138, 4.8, 'bui', 1.2], [150, 4.8, 'mit', 0.8], [158, 4.8, 'xacu', 0.7], [180, 4.8, 'mit', 0.8], [66, -5, 'cau', 1], [72, -5.2, 'chuoi', 0.9], [79, -5, 'mit', 0.7], [92, -5.2, 'xoai', 0.8], [97, -7, 'dudu', 1], [104, -8.4, 'chuoi', 1], [122, -7.4, 'bui', 1.2], [130, -5, 'mit', 0.8], [134.4, -8, 'chuoi', 0.8], [146, -5, 'cau', 0.6], [178, -4.8, 'mit', 0.7], [193, -4.8, 'mit', 0.7],
    [214, 6, 'keo', 0.9], [222, 6.4, 'keo', 1], [230, 6, 'nhan', 0.9], [238, 6.4, 'nhan', 1], [246, 6, 'keo', 1], [254, 6.6, 'xacu', 0.9], [215, -5, 'keo', 0.8], [240, -4.8, 'keo', 0.8], [250, -5, 'bui', 1]],
};
