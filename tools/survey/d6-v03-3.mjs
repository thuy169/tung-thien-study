// The new road along the dyke east of Phố Lê Lợi, its southern half (dot-6/tim-v03.json), metres 2850-3352 of the whole road: a village on the right behind a guard rail and a concrete lane that is not on the map (paved here).
// Noted by eye in Street View (Google car, January 2026), one place every 35 m; no picture is copied. Places from sight lines and mapped outlines, good to about 3 m.
// All s here are metres of the WHOLE road, M() turns them into metres of this file. e = metres to the side, + = left (river side: low retaining wall, the other half of the road), - = right (town side).
// Lane to the south left open at 3136-3140.6. EMPTY on purpose: right 2885-2898 (bare plot), 2971-2996 (bananas, trees), 3036-3050 (garden), 3118-3136 (garden), 3238-3259 (concrete foundations, garden); 3300-3330 a festival tent stood there, no house front was seen.
// A last 1 = seen only in part, the look is a guess.
import { wall, fence } from '../survey-kit.mjs';
const O = 2850.58, M = (r, n = 1) => r.map((v, i) => i < n ? +(v - O).toFixed(2) : v), all = (l, n) => l.map(r => M(r, n));
const gate = (a, b, e, { post, h = 2.4, leaf }) => [...[a, b].map(s => [s, e, 0.28, 0.28, 0, h, post, 1]), ...fence('gate', a + 0.28, b - 0.28, e, { h: 2.1, col: leaf })], rails = (a, b, e, { plinth, h = 2 }) => fence('rail', a, b, e, { h, col: plinth });
const rail = (a, b, e = -3.95) => { const n = Math.max(1, Math.round((b - a) / 16)), l = (b - a) / n; return Array.from({ length: n }, (_, i) => [[a + l * (i + 0.5), e, +(l / 2 + 0.06).toFixed(2), 0.05, 0.42, 0.74, '#b0b4b4', 1], [a + l * i + 0.1, e - 0.08, 0.06, 0.06, 0, 0.72, '#8f9498', 0]]).flat(); };
export default {
  name: 'Đường đê mới', len: 505.38, reach: 45,
  line: [[21.147548,105.530722],[21.147439,105.530894],[21.14711,105.531409],[21.146563,105.532216],[21.14646,105.532363],[21.146306,105.532613],[21.146185,105.532875],[21.146093,105.533093],[21.146032,105.533213],[21.145872,105.533349],[21.145529,105.533562],[21.144497,105.534151]],
  zone: all([[2862, 3352, -27, -4]], 2),
  drop: [],
  pave: all([[2862, 3300, -8.2, -4.3], [3300, 3345, -11, -4.3]], 2),
  rows: [
    { e: -13, d: 9, list: all([[2867, 2877.4, 2, '#9fb2cc', ['g', '#7a5a50'], 'd', ['b', '#8a4a3c'], -1, ['p', '#2f4f9a', 2.6], { rail: 'bars' }]], 2) },
    { e: -14.6, d: 11, list: all([[2908.6, 2919.4, 2, '#b9b8b4', ['g', '#a85a44'], 'd', ['w', '#6a4a3c'], -1, 0]], 2) },
    { e: -10.8, d: 6, list: all([[2920.4, 2925.6, 1, '#b4aca0', 'f', ['x', '#d8c878'], 'n', -1, 0], [2925.9, 2929.6, 1, '#9a5f4a', 'f', 'e', 'n', -1, 0, { flank: 'b' }]], 2) },
    { e: -11.4, d: 12, list: all([[2930, 2936, 2, '#e2dcc4', ['g', '#a8503e'], 'n', ['w', '#4f6fb0'], -1, 0, { flank: 'n' }], [2936.4, 2945.4, 2, '#c4bfb4', ['g', '#a8503e'], 'a', 'w', -1, 0]], 2) },
    { e: -14, d: 12, list: all([[2962.6, 2970, 2, '#e6e6e2', ['m', '#5f6468'], 'd', ['b', '#a8a8a4'], -1, 0, { flank: ['n', '#a9a9a6'], rail: 'glass' }]], 2) },
    { e: -11.8, d: 5, list: all([[2999.8, 3004.4, 1, '#cfc4a8', ['t', '#a85a44'], 'h', 'n', -1, 0]], 2) },
    { e: -14.4, d: 11, list: all([[3012.4, 3023, 3, '#d8d6ce', 'f', 'd', ['b', '#7a5a48'], -1, 0, { flank: 'w' }]], 2) },
    { e: -17.6, d: 10, list: all([[3023.8, 3033.6, 2, '#e2d8bc', ['a', '#a8503e'], 'd', 'b', -1, 0]], 2) },
    { e: -11, d: 5, list: all([[3051, 3054.4, 1, '#8f8a84', ['m', '#8a8f8c'], 'a', 'n', -1, 0]], 2) },
    { e: -13.4, d: 9, list: all([[3055, 3063.4, 2, '#9fb2cc', ['g', '#b0483c'], 'd', 'w', -1, 0]], 2) },
    { e: -10.6, d: 7, list: all([[3070, 3074.8, 1, '#ecebe6', ['g', '#8a5a48'], ['x', '#d8c06a'], 'n', -1, 0]], 2) },
    { e: -13.6, d: 10, list: all([[3075.4, 3088.4, 2, '#a9bcd4', ['g', '#a8503e'], 'd', ['b', '#6a4a3c'], -1, 0, { gab: [0, 2], rail: 'bars' }]], 2) },
    { e: -14.4, d: 8, list: all([[3090.6, 3095.6, 2, '#c4bcb0', ['a', '#8a5a48'], 'd', 'w', -1, 0]], 2) },
    { e: -10.4, d: 6, list: all([[3096, 3101, 1, '#b0aca4', 'f', ['d', '#8a8f94'], 'n', -1, 0]], 2) },
    { e: -10.4, d: 6, list: all([[3107.4, 3114.6, 1, '#b4cadc', ['b', '#8f7a68'], 'o', 'n', -1, ['s', '#c9c0b0', 1]]], 2) },
    { e: -16.2, d: 9, list: all([[3116.4, 3124.4, 3, '#c4d0d8', 'f', 'd', ['b', '#a85a4c'], -1, 0, { flank: 'n', rail: ['bars', '#5f8fb8'] }]], 2) },
    { e: -14, d: 9, list: all([[3144.6, 3153.4, 1, '#c9bfa8', ['h', '#a04438'], 'h', 'n', -1, 0]], 2) },
    { e: -12.6, d: 5, list: all([[3181.4, 3185, 1, '#a9a49a', ['m', '#8f8a84'], 'n', 'n', -1, 0]], 2) },
    { e: -20, d: 7, list: all([[3189.4, 3196, 2, '#ecebe6', ['g', '#7a4a3c'], 'n', 'w', -1, 0]], 2) },
    { e: -11, d: 6.4, list: all([[3208.6, 3218, 1, '#a8a294', ['b', '#8f8474'], 'n', 'n', -1, 0]], 2) },
    { e: -18, d: 6, list: all([[3209.4, 3218.6, 2, '#cfc6b2', ['a', '#b0483c'], 'n', 'w', -1, 0]], 2) },
    { e: -11.8, d: 9, list: all([[3220.6, 3226.4, 2, '#e2e0da', ['g', '#a8503e'], ['d', '#7a3a34'], ['w', '#7a3a34'], -1, 0, { flank: 'n' }], [3226.7, 3232, 2, '#e2e0da', ['a', '#a8503e'], ['d', '#7a3a34'], ['w', '#7a3a34'], -1, 0]], 2) },
    { e: -20.6, d: 9, list: all([[3236, 3242, 2, '#b5b0a6', ['g', '#a8503e'], 'n', 'w', -1, 0]], 2) },
    { e: -14.4, d: 11, list: all([[3273.4, 3284.6, 3, '#eef0f0', 'f', 'g', ['b', '#3f4448'], -1, 0, { rail: 'glass', flank: 'n' }]], 2) },
    { e: -15.6, d: 12, list: all([[3290, 3301.6, 2, '#b08a6c', ['g', '#a8503e'], 'd', ['b', '#7a4a38'], -1, 0, { gab: [0, 2] }]], 2) },
    { e: -14, d: 11, list: all([[3317, 3325, 2, '#d8d2c4', 'f', 'd', 'w', -1, 0, 1]], 2) },
    { e: -17.4, d: 10, list: all([[3330.4, 3342, 3, '#dadee2', ['m', '#8f9498'], 'd', ['b', '#6a7078'], -1, 0, { flank: 'n' }]], 2) },
  ],
  known: [],
  boxes: all([
    ...rail(2850, 3134), ...rail(3142, 3336),
    // blue house: wall with a painted scene and its gate; white wall and tiled gate; small walls and gates of the gardens
    ...wall(2862.6, 2877.4, -9, 1.6, '#c4d0dc', '#8fa4c0'), [2867, -8.84, 3, 0.03, 0.4, 1.4, '#6f9a6c', 0], ...gate(2878, 2882, -9, { post: '#8fa4c0', h: 2.6, leaf: '#8f9ab0' }), ...wall(2882.4, 2884.4, -9, 1.5, '#8a8f94', '#6f7478'),
    ...wall(2898.4, 2903, -9.4, 1.8, '#e2e0da', '#b0aca4'), ...gate(2903.4, 2907.4, -9.4, { post: '#b0948a', h: 2.8, leaf: '#a89a80' }), [2905.4, -9.4, 2.6, 0.8, 2.8, 3.1, '#8a5a48', 0], ...rails(2908, 2919.8, -9.6, { plinth: '#b4aea2', h: 1.8 }),
    ...rails(2946, 2960, -10, { plinth: '#a9a49a', h: 1.7 }), ...rails(2960.6, 2970, -10, { plinth: '#ecebe6', h: 1.6 }),
    // yellow wall with a painted scene, yellow arched gate (no words: temple or hamlet), brick wall, white wall with a painted scene, tiled gate
    ...wall(2985, 2998, -9.6, 1.9, '#dcae4c', '#b88a3c'), [2991, -9.44, 3.6, 0.03, 0.4, 1.6, '#4a4a48', 0], ...[3005.2, 3008.8].map(s => [s, -10.4, 0.45, 0.45, 0, 3.2, '#d8b45c', 1]), [3007, -10.4, 2.6, 0.4, 3.2, 4, '#e2c67c', 0], [3007, -10.4, 2.9, 0.7, 4, 4.2, '#a85a3c', 0], ...rails(3010, 3022, -10, { plinth: '#d8d4c8', h: 1.8 }),
    ...wall(3024, 3042, -9.8, 1.2, '#a5684c', '#7a5a44'), ...wall(3064, 3069.6, -10, 1.9, '#ecebe6', '#7a6a5c'), [3066.8, -9.84, 2.4, 0.03, 0.4, 1.6, '#4f9ab0', 0],
    ...gate(3075.4, 3078.8, -10, { post: '#d8b88c', h: 2.6, leaf: '#8a6a50' }), [3077.1, -10, 2.3, 0.8, 2.6, 2.9, '#a85a44', 0], ...rails(3079.2, 3089.4, -9.6, { plinth: '#cdb98a', h: 1.6 }), [3084.4, -10.6, 4.6, 1, 2.4, 2.5, '#a8403c', 0],
    // brown gate, tiled gate of the blue house, wall with painted scenes, curved low wall at the lane, bare wall
    ...gate(3102, 3106.6, -9.8, { post: '#8a8078', leaf: '#6a3a30' }), ...gate(3115, 3118, -10, { post: '#c9a878', h: 2.6, leaf: '#8a7a5c' }), [3116.5, -10, 2.1, 0.8, 2.6, 2.9, '#b0584a', 0], ...wall(3118.4, 3127, -10, 1.7, '#c4d0d8', '#8fa4b0'), [3123, -9.84, 3.4, 0.03, 0.4, 1.3, '#5f9a8c', 0],
    ...wall(3127.6, 3135, -9.8, 1.8, '#9a958a', '#7a766c'), ...wall(3141.4, 3157, -9.4, 1, '#b4aea2', '#9a958a'),
    ...wall(3162, 3188, -9.6, 1.5, '#a5684c', '#7a5a44'), ...gate(3189, 3193, -9.6, { post: '#d8b45c', h: 2.8, leaf: '#6a5a4c' }), ...wall(3194, 3207.6, -9.6, 1.4, '#a8a294', '#8a857a'),
    // red sheet fence and gate, brown sheet fence
    ...fence('site', 3233, 3237.4, -10, { h: 2, col: '#a8403c' }), ...fence('site', 3260, 3269, -10, { h: 2.2, col: '#7a4a3c' }),
    // foundations of a house
    ...[3241, 3245.6, 3250.2, 3254.8].map(s => [s, -14, 2, 4, 0, 0.18, '#b0aca4', 1]),
    // black panel gates under a long board of the club, white wall with creepers, tiled gate
    ...[3272.4, 3278, 3283.6].map(s => [s, -10, 0.3, 0.3, 0, 2.9, '#d8dadc', 1]), ...fence('gate', 3272.8, 3277.6, -10, { h: 2.6, col: '#2a2c30' }), [3278, -10, 5.8, 0.14, 2.9, 4.1, '#1f2a5a', 0], [3278, -9.84, 4.4, 0.02, 3.2, 3.8, '#e8c23a', 0],
    ...wall(3284.2, 3292, -10, 1.6, '#e6e4dc', '#b0aca4'), ...fence('vine', 3284.4, 3291.8, -9.8, { h: 2.2, col: '#8fb070' }), ...gate(3292.6, 3296.4, -10, { post: '#8a5a48', h: 2.6, leaf: '#8a5a48' }), [3294.5, -10, 2.4, 0.8, 2.6, 2.9, '#7a4a3c', 0],
  ]),
  trees: { size: 1, gaps: [], rows: [] },
  plants: all([
    [2901, -11, 'nhan', 1], [2904.4, -12.4, 'xoai', 0.9], [2947, -12, 'nhan', 0.9], [2954, -12, 'xoai', 0.9], [2959, -12, 'nhan', 0.8], [2972, -10.6, 'chuoi', 1], [2975, -11.6, 'chuoi', 1.1], [2978, -10.6, 'chuoi', 1], [2982, -12, 'nhan', 0.9], [2987, -12, 'xoai', 1], [2992, -12, 'nhan', 1], [2997, -12, 'nhan', 0.9], [3000, -9.4, 'cau', 0.8],
    [3026, -12, 'nhan', 0.8], [3036, -12, 'nhan', 0.9], [3041, -11.6, 'xoai', 0.9], [3046, -11, 'nhan', 0.9], [3049, -10.4, 'bui', 1], [3065, -13, 'xoai', 0.9], [3104.6, -13, 'xoai', 0.9], [3110.6, -18, 'nhan', 1], [3127, -13, 'nhan', 0.9], [3131, -12, 'bui', 1], [3133.6, -13, 'xoai', 0.8], [3142, -10.8, 'bachtan', 0.9], [3155, -12, 'nhan', 0.9], [3160, -11, 'xoai', 0.9],
    [3168, -12, 'nhan', 1], [3174, -12, 'xoai', 1], [3179, -11.6, 'nhan', 0.9], [3187, -12, 'xoai', 0.9], [3198, -12, 'nhan', 1], [3203, -12.6, 'xoai', 1], [3207, -14, 'nhan', 0.9], [3258, -13, 'dudu', 0.9], [3288, -12, 'nhan', 0.7], [3297.6, -12, 'cauvua', 0.9], [3304, -12.4, 'nhan', 0.9], [3310, -12.4, 'xoai', 0.9],
  ]),
  palms: [],
  clear: [],
};
