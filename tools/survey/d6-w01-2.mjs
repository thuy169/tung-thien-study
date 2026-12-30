// Phố Vân Gia, metres 767-980 (dot-6/tim-w01.json): from the fork to the corner of Phố Cầu Trì, both sides, noted by eye in Street View (Google car, May 2026, a stop every 25 m, forwards and backwards); no picture is copied.
// 955-980 only from two visitor's pictures of August 2024 (their place is not exact, so the order there is right, the metres are not). s runs south-east, + = left (north-east), - = right (south-west); depths are guessed.
// The mapped outlines on both sides stand up to 4 m too near for the real width (8 m of carriageway and brick pavements): the front row is written anew at 7.2 m, the outlines behind stay.
// The mapped outline at the corner (986) reached 3 m from the middle and kept the whole street at 6 m: it is replaced by a guessed house at 980-985, in line with the row.
// EMPTY on purpose: left 768-805 (trees, a garden), 872-876; right 806-826 (open plot with a tent), 879-889 (not noted what stands there). A last 1 = the look is a guess.
import { wall, gate, fence } from '../survey-kit.mjs';
const row = (e, d, list) => ({ e, d, list });
export default {
  name: 'Phố Vân Gia', len: 980, reach: 30,
  line: [[21.139209,105.489862],[21.138718,105.490249],[21.138062,105.490766],[21.137351,105.491503],[21.137241,105.491615],[21.137129,105.491727],[21.136635,105.492213],[21.134755,105.494065],[21.134584,105.494166],[21.13427,105.494351],[21.133902,105.494569],[21.133819,105.494682],[21.133444,105.495197],[21.133179,105.495535],[21.132634,105.49618]],
  zone: [[770, 943, 4.6, 20], [948, 986, 4.6, 20], [787, 945, -21, -4.6], [949.4, 987, -21, -4.6]],
  drop: [[808, 943, 3, 21], [835, 844, 3, 24], [948, 982, 3, 21], [985.5, 986.5, 11, 12.7], [790, 945, -21.5, -3], [949, 984, -21.5, -3]],
  rows: [
    // ---- left
    row(8, 7, [[843.4, 851.4, 1, '#c9c4ba', ['m', '#5f8a78'], ['f', '#8a7a6c'], 'n', -1, 0]]),
    row(7.4, 12, [[851.8, 859.4, 2, '#cfcabd', ['h', '#9a4a3c'], 'o', ['w', '#5a5048'], -1, 0], [859.6, 863.6, 1, '#d8cfc0', ['m', '#b0453c'], ['f', '#4f9a80'], 'n', -1, 0], [864, 871.6, 2, '#dccfae', ['t', '#a8584a'], ['a', '#b8bcc0'], ['b', '#3a5a80'], -1, 0, { rail: 'bars', flank: ['n', '#bfb7a2'] }],
      [876.4, 884.4, 2, '#c9c4b8', 'f', ['f', '#8fa88a'], ['b', '#8a7a60'], -1, 0, { flank: ['n', '#b0aca2'] }], [884.8, 890.8, 2, '#c9c2b4', ['m', '#5f8a7a'], ['f', '#4f7f6a'], 'b', -1, 0], [891, 896.4, 1, '#cfc6b4', 'f', ['a', '#b0a08a'], 'n', -1, 0], [896.8, 902.6, 2, '#eceae6', ['t', '#b4483a'], 'd', 'b', -1, 0], [902.8, 907.8, 1, '#d0cabf', 'f', ['a', '#8f9aa0'], 'n', -1, 0], [908, 913, 1, '#d8d2c4', ['m', '#8a8f8c'], 'o', 'n', -1, '#d8d4c8', 1],
      [913.4, 920.4, 2, '#c3c7c9', ['m', '#8a4a3c'], ['f', '#3f7a60'], ['b', '#8a5a48'], -1, 0], ]), row(7.4, 8, [[920.6, 926.6, 2, '#cfd0d0', 'f', ['f', '#4f8a70'], 'b', -1, 0], [926.8, 931.4, 1, '#b04a3e', ['m', '#a8503e'], 'o', 'n', -1, 0], [932, 938.4, 2, '#e6e6e2', 'f', 'd', 'w', -1, 0]]),
    row(7.4, 12, [[948.2, 955.4, 2, '#d9d3c6', ['m', '#3f8a7a'], ['f', '#8f9a94'], ['b', '#b8b2a4'], -1, 0, { flank: ['n', '#cfc8bc'] }], [955.6, 962.8, 3, '#e6e6e4', 'f', ['x', '#8f8f8c'], ['b', '#2f3236'], -1, '#5a4a78'], [963, 968.8, 3, '#d9a898', 'f', ['x', '#a8a49c'], ['w', '#3f6a9a'], -1, 0], [969, 974.6, 1, '#dcc27a', 'f', ['x', '#d8c070'], 'n', -1, 0], [974.8, 979.6, 2, '#dfe2e4', 'f', 'x', 'w', -1, 0], [979.9, 985.2, 2, '#d8d2c6', 'f', 'x', 'b', -1, 0, 1]]),
    // ---- right: narrow house with creepers in the point of the fork, green doors, yellow house behind the open plot
    row(-7.4, 6, [[793.6, 799.4, 3, '#e9ecec', 'f', 'n', ['w', '#8a8f94'], -1, 0, { vine: 2, top: 'bars' }]]),
    row(-7.4, 6, [[799.8, 805.2, 1, '#d9d6cc', 'f', ['f', '#3f7a5c'], 'n', -1, 0]]),
    row(-13.8, 6, [[804, 810, 3, '#dcb98a', 'f', 'n', 'b', -1, 0]]),
    row(-7.2, 14, [[826.6, 835, 4, '#eceae6', 'f', ['x', '#9a9a96'], ['b', '#3f4246'], -1, 0, { flank: ['n', '#dedbd4'], rail: 'bars' }]]),
    row(-7.2, 9, [[835.8, 844.4, 1, '#d9bd6a', ['m', '#4a4642'], ['c', '#5a4a3a'], 'n', -1, 0], [844.8, 853, 1, '#5a5f4a', ['m', '#4f6a58'], 'o', 'n', -1, '#b8c8d0']]),
    row(-10.4, 11, [[854, 862.6, 2, '#ddd5c2', ['h', '#b4453a'], 'd', 'b', -1, 0]]),
    row(-7.2, 9, [[871.4, 879, 1, '#8fa596', ['m', '#4f7f68'], ['f', '#5f9a80'], 'n', -1, 0], [889.4, 897.4, 1, '#b9b2a6', ['t', '#a8503a'], 'n', 'n', -1, 0]]),
    row(-11.6, 13, [[903, 915.6, 2, '#dfdcd6', 'f', 'n', 'w', -1, 0]]),
    row(-7.3, 3.8, [[910.6, 918, 1, '#e4e0d8', ['m', '#4f7f70'], 'n', 'n', -1, 0], [918.2, 922.6, 1, '#cfc8be', ['m', '#4f7f70'], ['c', '#6a3a3a'], 'n', -1, 0], [922.8, 932.4, 1, '#e4e0d8', ['m', '#4f7f70'], 'x', 'n', -1, 0]]),
    row(-11.4, 12, [[922.6, 932.6, 3, '#d8c49a', 'f', 'd', ['b', '#8a5a44'], -1, 0, { rail: 'posts' }]]),
    row(-7.4, 3.6, [[949.6, 956.8, 1, '#b9aa98', 'f', 'n', 'n', -1, 0]]),
    row(-11.4, 12, [[950.4, 957.4, 3, '#c9c6be', 'f', 'n', ['b', '#8f8a80'], -1, 0]]),
    row(-7.4, 12, [[957.6, 965, 1, '#cfcabd', 'f', ['f', '#3f8a68'], 'n', -1, 0], [965.2, 971, 2, '#e6e4de', 'f', 'o', 'w', -1, 0], [971.2, 977.4, 4, '#e8c79a', 'f', 'o', ['b', '#d8a05a'], -1, 0]]),
  ],
  known: [[826.7, 1, 3, '#e6dfcb', ['t', '#4f8a7a'], 'd', 'b', -1, 0]],
  boxes: [
    ...fence('site', 806, 819.4, 8, { h: 2.4, col: '#4a4f50' }), ...gate(836, 842.4, 8, { post: '#d8d4c8', h: 2.7, leaf: '#26282c', lh: 2.4, open: false }),
    ...wall(805.6, 811, -7.4, 2.2, '#e6e4de', '#b8b4aa'), ...fence('blocks', 812, 826, -15, { h: 2.4, col: '#a9a59c' }), [816, -8.6, 2.4, 1.3, 0, 1.7, '#5a4a78', 2], [816, -8.6, 2.6, 1.5, 1.7, 2, '#b8b4c0', 0],
    ...gate(865.4, 870.8, -7.4, { post: '#4a4642', h: 2.9, w: 0.4, leaf: '#8f9498', lh: 2.5, open: false }),
    ...fence('site', 897.6, 905, -7.4, { h: 2.1, col: '#5f8a78' }), ...wall(905.2, 910.4, -7.4, 2.1, '#dcd8ce', '#b0aaa0'), [909.3, -11.5, 6.3, 0.05, 5.3, 6.7, '#8a3038', 0],
    ...fence('site', 933, 945, -7.4, { h: 2.2, col: '#7f8a90' }),
  ],
  plants: [[774, 7.4, 'muong', 1], [780, 7, 'xacu', 1], [787, 6.6, 'xacu', 1.15], [795, 6.6, 'xacu', 1.1], [803, 6.6, 'xacu', 1],
    ...[812, 823, 834, 856, 874, 888, 900, 911, 922, 934, 952, 962, 973].map(s => [s, 5.7, 'bang', 0.7]), [791.6, -6.4, 'giay', 0.9], ...[803, 812, 828, 841, 852, 864, 876, 887, 899, 913, 926, 941, 955, 967].map(s => [s, -5.7, 'bang', 0.7])],
};
