// Đường Hữu Nghị, metres 430-913 (from the gate with the red banner to 30 m before the junction with the green island), noted by eye in Street View (Google car May 2026, a stop every 20-24 m, in the open parts 30-40 m, both sides);
// no picture is copied. s, sides and distances as in d6-huu-nghi-1.mjs. Depths are guessed.
// EMPTY for certain: right 430-549 at the street (hedge, bananas; the blocks stand 25-30 m back), 630-637 (side road), 677-803 (walls, hedges, tea stalls, no houses), 803-808; left 430-825 at the street (fences, trees, university).
// A last 1 = half hidden, the look is a guess: right 830-841; left 845-864 (a lorry stood in front).
import { kit, LINE, SHIFT } from './d6-00-tim-huu-nghi.mjs';
import { parasol, canopy, transformer } from '../survey-kit.mjs';
const { R, F, W, B, P, L, off } = kit(SHIFT), RED = '#c42a26', YEL = '#e6cf2a', GRN = '#2f7a4c', OCH = '#dcb45a';
const ad = (col, y = 2.5, h = 0.7) => [[y, h, col, 0.06, 0.94]], stall = (s, e, c1, c2) => parasol(s, e + off(s), c1, c2, 1.3, 2.1);
const SURVEY = {
  name: 'Đường Hữu Nghị', len: 913, reach: 48, line: LINE,
  drop: [[430, 484, -45, -3], [676, 700, -20, -3], [760, 913, -24, -3], [825, 913, 5, 38]], mouths: [[1, 875.1, 3.4, 870.8]],
  zone: [[430, 825, 5.5, 45], [825, 913, 5.5, 33], [430, 800, -45, -5.5], [800, 913, -28, -5.5], [430, 800, 45, 85]],
  rows: [
    // ---- right: hall and white buildings behind the hedge, long hostel of four storeys, yellow house behind the red-brick posts
    ...R(-26, 11, [[436, 450, 1, '#e4e4e0', ['m', '#7a8a92'], 'n', 'n', -1, 0], [455, 478, 2, '#e6e6e2', ['t', '#a5503c'], 'v', 'w', -1, 0]]),
    ...R(-9.6, 4, [[549.4, 558.8, 1, '#4a8a6a', ['m', '#3f7a5a'], 's', 'n', -1, 0, 0, { h: [2.4, 3] }]]),
    ...R(-10, 4.6, [[614.8, 625.6, 1, '#3f8a68', ['m', '#3f7a5a'], 'o', 'n', ['CƠM BÌNH DÂN', 0.8], 0, 0, { room: 'eatery', h: [2.7, 3] }]]), ...R(-10, 7, [[651.7, 663, 1, '#b9ad94', ['a', '#7a5a4a'], ['h', '#3f7a5a'], 'n', -1, 0]]),
    ...R(-13, 5, [[664, 668, 1, '#e8e8e4', 'f', 'g', 'n', -1, 0, 0, { ad: ad('#2f62b0') }]]), ...R(-9.6, 4, [[671.8, 677, 1, '#4a8a6a', ['c', '#3f7a5a'], 'o', 'n', -1, 0, 0, { room: 'market', h: [2.3, 3] }]]),
    // right: long old roof behind the wall of the tea stalls, then small shops
    ...R(-10, 7, [[762, 767.3, 1, '#3f7a5a', ['m', '#3f7a5a'], 'e', 'n', -1, 0, 0, { h: [2.4, 3], room: 'market' }], [767.5, 771, 1, '#3a3c3a', 'f', 'g', 'n', -1, 0, 0, { ad: ad(GRN) }], [771, 776, 1, '#b9a894', ['m', '#8a8f92'], 'o', 'n', ['QUÁN ĂN', 0.8, RED, '#fff'], 0, 0, { room: 'eatery' }], [776, 780, 1, '#e4e4e0', 'f', 'd', 'n', -1, 0]]),
    ...R(-10, 8, [
      [810.5, 815.6, 1, '#a8d8c4', 'f', 'd', 'n', -1, 0], [815.6, 819.5, 1, '#c4c4be', 'f', 'g', 'n', -1, '#3a3c40'], [820, 824.7, 1, '#d0ccc0', 'f', 'x', 'n', ['MÁY TÍNH · CAMERA', 1], 0], [825, 829.6, 1, '#b9c0b4', 'f', ['f', '#6a8a78'], 'n', -1, 0], [830, 841, 1, '#e0ded6', 'f', 'd', 'n', -1, 0, 1], [841.8, 845.2, 1, '#dccba4', 'f', ['x', '#3f7a5a'], 'n', -1, 0], [845.2, 848.7, 1, '#dccba4', 'f', ['x', '#3f7a5a'], 'n', -1, 0],
    ]),
    ...R(-14, 9, [[850, 861.6, 2, '#eceae4', ['h', '#7a6a62'], 'g', 'b', -1, ['p', '#3a72b0', 2]], [862.6, 868.6, 2, '#eceae6', 'f', 'd', 'w', -1, 0], [880.6, 890, 2, '#e6d6d2', 'f', 'd', 'w', -1, 0, 0, { ac: 2 }]]),
    // ---- left: low houses of the garden, blank ochre shed, 2-storey white house, the tower of eleven storeys, university with arcades
    ...R(13, 4, [[446.5, 452.5, 1, '#e8e8e4', 'f', 'h', 'n', -1, 0]]), ...R(12, 2.6, [[455, 458, 1, '#3f7a5a', ['m', '#3f7a5a'], 'g', 'n', -1, 0, 0, { h: [2.3, 3] }]]), ...R(13.5, 7, [[513.8, 524.2, 1, '#cfa650', 'f', 'n', 'n', -1, 0]]),
    ...R(11.4, 5, [[723.6, 731.1, 1, '#ecebe6', 'f', 'g', 'n', [-1], 0, 0]]),
    ...R(11, 13, [
      [825, 831.7, 1, '#e6cf6a', ['m', '#d8cfae'], 'g', 'n', -1, 0], [831.7, 836.3, 1, '#d8b83a', 'f', 'g', 'n', -1, 0, 0, { ad: ad('#22242a') }], [836.3, 840.6, 1, '#c9b89a', ['a', '#a5483a'], 'o', 'n', -1, 0, 0, { room: 'goods' }], [840.6, 845, 1, '#c9b89a', ['a', '#a5483a'], 'o', 'n', -1, 0, 0, { room: 'market' }],
      [845.2, 854.4, 1, '#c4b498', ['a', '#a5503c'], 'x', 'n', -1, 0, 1], [854.6, 863.8, 1, '#c4b498', ['a', '#a5503c'], 'x', 'n', -1, 0, 1], [864, 868.9, 1, '#b9bab6', 'f', ['x', '#8f9498'], 'n', -1, 0], [873.9, 878, 1, '#c9bca4', ['a', '#a5483a'], 'e', 'n', ['SỬA XE MÁY', 0.9, GRN, '#fff'], 0, 0, { room: 'garage' }], [878, 881.8, 1, '#dccba4', 'f', 'd', 'n', -1, 0],
      [881.8, 885.7, 1, '#b9ad94', 'f', 'o', 'n', ['QUÁN ĂN', 0.8], 0, 0, { room: 'eatery' }], [886, 890.9, 1, '#dccba4', 'f', 'v', 'n', -1, 0], [891, 895.6, 1, '#a8aaa8', ['m', '#8a8f92'], 'e', 'n', -1, 0, 0, { room: 'garage' }], [895.6, 902.7, 5, '#eceeec', 'f', ['x', '#8f9498'], ['g', '#2a3440'], -1, 0, 0, { ad: [[3, 0.9, GRN, 0.05, 0.95]] }], [902.7, 906.8, 1, '#c9c0ae', 'f', 'g', 'n', -1, 0, 0, { ad: ad(RED) }], [906.8, 912.6, 1, '#dccba4', 'f', 'd', 'n', -1, 0, 0, { top: 'posts' }],
    ]),
    ...R(22, 7.4, [[837, 844.6, 3, '#a39f96', 'f', 'n', 'k', -1, 0], [851.6, 860.4, 3, '#aeb0ac', 'f', 'n', 'w', -1, 0, 1]]),
  ],
  known: [[524.6, -1, 4, '#dcdcd8', 'f', 'd', ['w', '#b0402f'], -1, 0], [602.5, -1, 1, '#e0c26a', ['t', '#a5503c'], 'h', 'n', -1, 0], [655.3, -1, 1, '#d8c8a4', ['t', '#a5483a'], 'h', 'n', -1, 0], [722.8, -1, 1, '#cfa65a', ['t', '#a5483a'], 'n', 'n', -1, 0], [809, -1, 1, '#b9ad94', ['t', '#8a5a48'], 'h', 'n', -1, 0, 1],
    [431, 1, 2, OCH, ['t', '#a5503c'], 'v', 's', -1, 0], [488, 1, 1, OCH, ['t', '#a5503c'], 'v', 'n', -1, 0, 1], [565, 1, 2, '#e8e8e4', 'f', 'd', 'w', -1, 0], [591.6, 1, 11, '#e6e4de', 'f', 'g', 'o', -1, 0], [696.7, 1, 4, OCH, 'f', 'v', 'b', -1, 0, 0, { rail: 'posts' }], [765.1, 1, 4, '#dfb95e', 'f', 'v', 'b', -1, 0, 0, { rail: 'posts' }]],
  boxes: [
    // right: fence with grey posts and hedge, green gate, red-brick posts, walls, tea stalls
    ...F('rail', 430, 549, -9.4, { h: 1.9, col: '#a8aaa8' }), ...F('gate', 560.4, 570.6, -9.6, { h: 2.3, col: '#3f7a5a' }), ...B([[565.5, -10, 5.4, 1.1, 2.9, 3, '#3f7a5a', 0]]), ...F('rail', 571, 612, -9.4, { h: 2, col: '#a5604c' }), ...F('rail', 637.4, 650.6, -10.4, { h: 1.8, col: '#d8c8a4' }), ...stall(669.8, -9.4, '#3f8a5a'),
    ...F('blocks', 680, 692.8, -9.6, { h: 2, col: '#9a978e' }), ...F('gate', 693, 697, -9.6, { h: 2, col: '#8a5a40' }), ...F('blocks', 697.2, 722, -9.6, { h: 2, col: '#9a978e' }), ...F('bricks', 722, 760, -10.4, { h: 2, col: '#b98a5a' }), ...[725, 730, 734.6, 739.4, 744, 748.8, 753.4, 757.6].flatMap((s, i) => stall(s, -8.4, [RED, '#2f6ab0', GRN, YEL][i % 4], i % 2 ? '#e8e4da' : null)),
    ...[727.4, 737, 746.4, 755.4].flatMap(s => B([[s, -9.2, 0.9, 0.3, 0, 0.75, '#8a6a4a', 1]])), ...stall(764.6, -8, '#e08aa8'), ...transformer(760.4, -9.8 + off(760.4)), ...F('blocks', 780.2, 803, -9.8, { h: 1.9, col: '#a8a69e' }), ...canopy(808.4, 810.4, -12.6 + off(809), -9.8 + off(809), '#8a8f92', 2.4),
    ...W(849, 861.8, -9.8, 1, '#e8e8e4', '#cfcfc8'), ...F('gate', 862.6, 867.4, -9.8, { h: 2, col: '#6a7074' }), ...W(867.6, 880, -9.8, 1, '#e8e8e4', '#cfcfc8'), ...F('rail', 880.6, 890.4, -9.8, { h: 1.9, col: '#cf9f50' }),
    // left: planters and low fence, ochre wall, fence with ochre posts, main gate with its boards, tea stalls, red-brick pillars
    ...F('net', 430, 458.6, 11, { h: 0.9, col: '#8a8f86' }), ...F('camp', 497, 513, 11.6, { h: 2, col: OCH }), ...F('rail', 530, 624.6, 11, { h: 2, col: OCH }), ...F('gate', 625, 631, 11, { h: 2.1, col: '#4a5a6a' }), ...F('rail', 631.4, 723, 11, { h: 2, col: OCH }), ...B([[727.3, 11.2, 3.2, 0.06, 3.4, 4.1, RED, 0], [731.8, 11, 0.5, 0.5, 0, 3.4, '#ecebe6', 1], [743.6, 11, 0.5, 0.5, 0, 3.4, '#ecebe6', 1], [740, 11, 3, 0.06, 0.3, 1.8, '#2f62b0', 1]]),
    ...F('rail', 744.4, 774.6, 11, { h: 2, col: OCH }), ...B([[747.6, 10.8, 2.2, 0.05, 1.2, 2.9, '#2f6ab8', 0], [753.6, 10.8, 2.2, 0.05, 1.2, 2.9, '#2f6ab8', 0]]), ...F('rail', 779.4, 801.8, 11, { h: 2, col: OCH }), ...[768.4, 783, 788.4, 794].flatMap((s, i) => stall(s, 9.6, ['#2f6ab0', RED, GRN, YEL][i])), ...B([[802.4, 11, 0.4, 0.4, 0, 2.6, '#a5503c', 1], [810, 11, 0.4, 0.4, 0, 2.6, '#a5503c', 1]]), ...F('rail', 810.6, 824.6, 11, { h: 1.9, col: OCH }), ...F('gate', 886, 890.8, 10.6, { h: 1.9, col: '#8a7a62' }),
    // the red-brown bands of the tower
    ...B([[584, 38.7, 1.3, 0.1, 4, 36, '#a4503c', 0], [592, 38.7, 1.5, 0.1, 4, 36, '#a4503c', 0], [600.4, 38.7, 1.3, 0.1, 4, 36, '#a4503c', 0]]),
  ],
  fence: [],
  trees: { size: 1, rows: [], gaps: [] },
  plants: [
    // right
    ...L(432, 546, 2.8, -10.8, 'bui', 1), ...L(434, 548, 9, -15, ['xacu', 'nhan', 'chuoi', 'sau'], 1), ...L(440, 486, 4.4, -13, ['chuoi', 'bui'], 1), ...L(500, 556, 12, -21, ['nhan', 'xacu'], 0.95), ...L(575, 610, 8, -13, ['nhan', 'sau'], 0.9), ...L(682, 720, 3, -11.4, ['bui', 'hoagiay', 'bui'], 1), ...L(684, 720, 9, -16, ['nhan', 'xacu', 'vai'], 1),
    ...L(784, 802, 6, -13, ['xacu', 'nhan'], 1.05), ...L(802, 808, 2.4, -11, 'bui', 1.1), ...P([[782, -12.4, 'phuong', 1.1], [806, -14, 'chuoi', 1], [873, -13, 'nhan', 0.9], [876, -15, 'cau', 1]]),
    // left
    ...L(432, 456, 6, 16, ['nhan', 'sau', 'xoai'], 0.9), ...L(472, 496, 2.6, 12.4, 'bui', 1.1), ...L(474, 510, 7, 17, ['xacu', 'sau', 'keo'], 1.1), ...L(516, 550, 9, 25, ['xacu', 'keo'], 1.1), ...L(528, 572, 7, 15, ['bachtan', 'xacu'], 1), ...L(532, 570, 10, 23, ['bachtan', 'keo'], 1.05), ...L(576, 624, 8, 16, ['bachtan', 'sau', 'keo'], 1), ...L(607, 632, 11, 27, ['xacu', 'keo'], 1),
    ...L(636, 720, 7, 15.5, ['bachtan', 'xacu', 'bachtan', 'sau'], 1.05), ...L(640, 722, 11, 24, ['cau', 'xacu'], 1), ...L(746, 764, 6, 15, ['bachtan', 'sau'], 1), ...P([[773, 14.6, 'phuong', 1.2]]), ...L(782, 800, 6, 15, ['xacu', 'sau'], 1), ...L(791, 822, 9, 24, ['xacu', 'nhan'], 1.05), ...L(812, 823, 3.6, 14.4, ['xacu', 'bui', 'nhan'], 1),
  ],
  palms: [],
};
// LANES6: the map has a lane through these walls or gates; an opening of 4.4 m keeps the lane passable.
for (const [s, e] of [[783.9,18.1]]) SURVEY.boxes = SURVEY.boxes.flatMap(b => { if (b[4] >= 1.7 || Math.abs(b[1] - e) > b[3] + 1 || Math.abs(b[0] - s) > b[2] + 2.2) return [b]; const o = []; for (const [p, q] of [[b[0] - b[2], s - 2.2], [s + 2.2, b[0] + b[2]]]) if (q - p > 0.3) o.push([(p + q) / 2, b[1], (q - p) / 2, ...b.slice(3)]); return o; });
export default SURVEY;
