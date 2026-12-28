// Đường Xuân Khanh, metres 652 to 1026 of the whole street (0 = end of Phố Thanh Vị; d1-xuan-khanh.mjs ends at 652), noted by eye in Street View every 20 to 30 m; no picture is copied. Google car, May 2026.
// Every number is a metre of the WHOLE street, the helpers take off O. e: + = left = south, - = right = north. Good to about 2 m. The road was being widened in 2026: built is the finished street.
// EMPTY plots, seen: south 652-677 (trees), 687-694 (Phố Cầu Hang), 710-718 (garden), 747-767 (old wall, trees), 797-810 (bushes), 816-826 (bushes, bananas), 857-866 (lane), 1011-1016; north 901-906, 911-934 (old wall, trees, two lanes), 1022-1026.5 (lane).
// Guarded place north 652-901: only wall, gate and trees. "đoán" = guessed (last figure 1): none in the front row.
// The earth strip north 652-900 (e -8.2 to -16.6) is there because the map has farmland here and maize grew between road and wall: what covers it is a guess.
import { fence, wall, parasol } from '../survey-kit.mjs';
const O = 640, H = (l) => l.map(([a, b, ...r]) => [+(a - O).toFixed(2), +(b - O).toFixed(2), ...r]), S = (l) => l.map(([s, ...r]) => [+(s - O).toFixed(2), ...r]), F = (k, a, b, e, o = {}) => fence(k, a - O, b - O, e, { ...o, gates: (o.gates || []).map(g => g.map(v => v - O)), gaps: (o.gaps || []).map(g => g.map(v => v - O)) });
const T = (s, e, k = 'xacu', z = 1.3) => [s, e, k, z], TILE = '#a8452f', FOLD = '#8f9296';
export default {
  name: 'Đường Xuân Khanh', len: 395, reach: 45,
  line: [[21.110593,105.462324],[21.1105603,105.4621446],[21.1105326,105.4619951],[21.1105119,105.4618825],[21.1104973,105.4617972],[21.1104795,105.4616931],[21.109969,105.4586671],[21.109955,105.458581]],
  drop: H([[653, 1026, 7, 36], [653, 1026, -36, -7]]),
  zone: H([[652.5, 1026, 5.4, 40], [652.5, 1026, -40, -5.4]]),
  pave: H([[652.5, 900, -16.6, -8.2], [866.5, 873, 9, 20]]),
  rows: [
    // ---------------- south (left)
    { e: 15, d: 10, list: H([
      [677.6, 684, 1, '#d0c4a8', ['c', '#7a6a60'], ['a', '#7a6a5c'], 'n', -1, '#6a7274'], [694, 699.8, 1, '#e4e2da', 'f', 'w', 'n', -1, 0], [718, 724.8, 2, '#dcd2b4', ['g', TILE], ['c', '#4a4c50'], ['b', '#c9b48a'], -1, 0],
      [725.4, 739.6, 1, '#b8bcbc', ['c', '#5a7a9a'], 'e', 'n', ['TÔN · SẮT THÉP', 1.4, '#1f5aa8', '#ffffff', 3.6], 0, { h: [4.8, 3], room: 'garage' }], [777, 786, 1, '#cfcabc', 'c', ['s', '#7f8f98'], 'n', ['GARA Ô TÔ', 1, '#d8d4c8', '#2a5aa0', 3], 0],
    ]) },
    { e: 20, d: 12, list: H([
      [700.2, 709.8, 3, '#e8e6de', ['g', TILE, 2], 'v', 'b', -1, 0, { gab: ['#b0483a', 2], rail: 'art' }], [740.4, 747, 2, '#dfe0da', 'f', 'w', 'w', -1, 0], [767, 773, 2, '#e4e2da', 'f', ['x', FOLD], 'b', -1, 0], [773.4, 776.6, 2, '#d8d4c8', ['h', '#5a6a94'], 'w', 'w', -1, 0],
      [792, 797, 2, '#e4e4de', 'f', 'w', 'b', -1, 0],
    ]) },
    { e: 17, d: 13, list: H([
      [810.6, 816.2, 2, '#dcc0ae', ['g', TILE], ['a', '#7a6a5c'], 'b', -1, 0], [832, 839.3, 4, '#e2dcb8', 'f', ['x', '#5f8a6c'], ['b', '#5f8a6c'], ['NHÀ NGHỈ', 1.1, '#8f9296', '#ffffff', 3], 0, { flank: 'p' }], [839.5, 843.4, 4, '#6f9ec4', 'f', ['a', FOLD], 'b', -1, 0],
      [843.6, 847, 3, '#d8dad6', 'f', ['a', FOLD], 'w', -1, 0], [847.2, 851, 3, '#d8a848', ['r', '#3a6aa8'], ['a', '#7a5a40'], 'b', -1, 0], [1003, 1010.6, 1, '#d0ccb8', ['g', TILE], ['w', '#7a5a40'], 'n', -1, 0],
      [1016.8, 1021.4, 3, '#c87a3c', ['g', TILE], ['d', '#6a4630'], ['b', '#7a5234'], -1, 0, { rail: ['bars', '#6a4630'] }],
    ]) },
    { e: 14, d: 7, list: H([[826.6, 831.8, 1, '#3f5a48', ['c', '#4a5a50'], ['s', '#3f5a48'], 'n', -1, 0], [983.4, 999.2, 1, '#dcd4b8', 'f', 'o', 'n', -1, ['s', '#3a6ab0', 1.6], { rail: 'art', room: 'eatery' }], [970.4, 975.2, 1, '#b8b4a8', ['c', '#6a7274'], ['c', '#5a6a6c'], 'n', -1, 0]]) },
    { e: 21, d: 12, list: H([[975.6, 979.6, 4, '#e6e6e0', 'f', 'g', 'b', -1, 0, { rail: 'glass' }], [979.8, 988, 3, '#e6e6e0', 'f', 'g', 'b', -1, 0, { rail: 'glass' }], [866.4, 872.8, 1, '#a9d0b8', 'f', 'e', 'n', -1, 0, { h: [4.6, 3] }]].slice(0, 2)) },
    { e: 19, d: 5, list: H([[873.4, 877.4, 1, '#4f8a5c', 'f', 'w', 'n', -1, 0], [1008.5, 1012.6, 1, '#cfc9b8', 'c', ['f', '#4f8a5c'], 'n', -1, 0]].slice(0, 1)) },
    // ---------------- north (right)
    { e: -18.5, d: 12, list: H([
      [934.8, 940.8, 2, '#a4a098', 'f', 'e', 'k', -1, '#4a6a94', { flank: 'b' }], [941, 944.8, 2, '#7f9ab4', 'f', ['x', '#4f8a5c'], ['g', '#3a6a94'], -1, 0], [945, 948.8, 2, '#d8d0b8', ['g', TILE], ['a', '#7a6a5c'], 'w', -1, 0], [949, 954, 3, '#c4d4b4', 'f', ['x', FOLD], 'w', -1, 0, { flank: 'p' }],
      [956, 959.4, 2, '#d08a4c', ['g', TILE], ['a', '#6a5a4c'], 'b', -1, 0], [959.6, 963, 3, '#e4e4de', 'f', ['a', FOLD], 'b', -1, 0], [963.6, 968, 3, '#c4c4be', 'f', ['a', FOLD], 'w', -1, 0, { flank: 'c' }], [972, 976.4, 1, '#e0d6b4', 'f', ['x', '#d8cfae'], 'n', -1, 0],
      [976.6, 982, 4, '#e8e8e2', ['k', '#4a4c50'], ['f', '#d8b43c'], 'c', -1, 0, { rail: 'art', flank: 'p' }], [982.2, 991.4, 1, '#3a78b4', 'c', ['f', '#3a78b4'], 'n', ['NỘI THẤT Ô TÔ', 1.1, '#1f5aa8', '#ffffff', 2.9], 0],
      [996, 1000.8, 2, '#d8ccb0', ['c', '#7a2f2a'], ['a', '#7a6a5c'], 'b', -1, '#c87a3a'], [1001.6, 1007.4, 3, '#dcaaa4', ['g', '#b0382c'], ['a', '#6a5a4c'], 'b', -1, '#d8762c'], [1011, 1015, 2, '#d4d0c4', 'f', ['x', '#4f8a5c'], 'w', -1, 0], [1018.6, 1022, 3, '#b4b8b8', 'f', ['a', FOLD], 'b', -1, 0, { flank: 'p' }],
    ]) },
    { e: -32, d: 12, list: H([[914, 924, 2, '#e4e4de', 'f', 'w', 'w', -1, 0]]) },
  ],
  boxes: [
    // south: old walls and gates, the mint gate with its flat roof, long yellow-cream fence on the bank, brick wall before the white shed
    ...F('camp', 749, 766.6, 15, { h: 1.9, col: '#a89c88', gates: [[753, 756.6]] }), ...F('rail', 767, 776.6, 15.5, { h: 1.9, gates: [[769, 772]] }), ...F('rail', 710, 717.6, 15, { h: 1.9 }), ...S([[867.2, 17, 0.4, 0.4, 0, 4.6, '#a9d0b8', 1], [872.6, 17, 0.4, 0.4, 0, 4.6, '#a9d0b8', 1], [869.9, 17.4, 3.9, 1.6, 4.6, 5, '#e2dcc0', 0], [869.9, 15.7, 2.6, 0.05, 4.65, 4.95, '#c02a28', 0]]),
    ...F('gate', 867.8, 872, 17, { h: 2, col: '#8f9a96' }), ...F('camp', 877.8, 970, 16, { h: 2.4, col: '#e2cf94' }), ...F('gate', 999.6, 1002.8, 14, { h: 2, col: '#6a5a4c' }), ...F('blocks', 851.2, 856.6, 17, { h: 1.6 }), ...S([[854, 14.6, 2.6, 2.4, 2.7, 2.8, '#5a7a9a', 0]]),
    ...parasol(990 - O, 12, '#2a5aa0', '#ece8e0', 1.3, 2.2),
    // north: orange-yellow wall with pillars, its gate, the old wall with the double gate
    ...F('camp', 652.4, 901.4, -14.6, { h: 2.6, col: '#dca850', gates: [[859.6, 866.4]], gateCol: '#7a8a84' }), ...S([[859.4, -14.6, 0.35, 0.35, 0, 3.4, '#e2c078', 1], [866.6, -14.6, 0.35, 0.35, 0, 3.4, '#e2c078', 1]]), ...F('camp', 908.8, 924.6, -15, { h: 2, col: '#c4b89c', gates: [[909, 912.4]], gateCol: '#8f9296' }),
    ...F('gate', 968.2, 971.8, -17, { h: 2.1, col: '#d8b43c' }), ...F('gate', 1007.6, 1010.8, -17, { h: 2.1, col: '#7a8a84' }),
  ],
  trees: { size: 1, rows: [], gaps: [] },
  plants: S([
    ...[655, 676.5].map(s => T(s, 11, 'xacu', 1.4)), T(692, 13, 'xacu', 1.2), T(713, 18, 'nhan', 1), T(727, 11, 'xacu', 1.5), T(736, 11, 'xacu', 1.4), T(751, 19, 'xacu', 1.3), T(758, 21, 'nhan', 1), T(763, 19, 'xacu', 1.2), T(776, 17, 'nhan', 0.8),
    ...[799, 803, 807].map((s, i) => T(s, 15 + (i % 2) * 3, 'bui', 1.3)), T(805, 22, 'keo', 1.1), ...[818, 822, 825].map((s, i) => T(s, 15.5 + (i % 2) * 3, i === 1 ? 'chuoi' : 'bui', 1.1)), ...[884, 898, 911, 924, 940, 954, 966].map((s, i) => T(s, i === 2 ? 26 : i === 3 ? 30 : i === 4 ? 27.5 : 20 + (i % 2) * 4, i % 3 ? 'xacu' : 'keo', 1.3)), T(1013.6, 16, 'bui', 1.1),
    ...[660, 676, 692, 708, 724, 740, 756, 772, 788, 804, 820, 836, 850, 876, 890].map((s, i) => T(s, -19 - (i % 3) * 3, i % 3 === 1 ? 'xacu' : 'keo', i % 3 === 1 ? 1.3 : 1.2)), T(915, -19, 'xacu', 1.3), T(921, -22, 'nhan', 1), T(907, -17, 'bui', 1.2),
  ]),
  palms: [],
};
