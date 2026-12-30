// Đường Tản Lĩnh - Yên Bài, metres 2620-3129 (the end of the name on the map; dot-6/tim-r01.json). Noted by eye in Street View (Google car, May 2026), one place every 30-45 m, 3100-3129 only seen from 3096; no picture is copied.
// Places from the footprints of 2024 and sight lines, good to about 3 m. All s are metres of the WHOLE road (whole() turns them into metres of this file); + = left (east), - = right (west).
// Left: iron fence with cream pillars, gate with a red banner, cream gatehouse 2659; old brick fence under a row of tall pines to 2765, long low yellow building behind; old grey gatehouse 2770; low old wall and gardens; sheds and red counters 2886-2901, concrete shop with a green shutter 2904, awning with plants 2913, orange-red shops; bare concrete wall 2962; one-storey concrete shop 3010, low houses with blue and red doors 3061-3098, shops to the end.
// Right: hall with a green roof 2623, open steel shelter 2646, red shop 2663; green metal fence 2693, hedges; white side road 2788; eatery 2817 under a purple and blue awning, big tree; green awning on posts 2855; open car shelter with a billboard frame 2918, shop 2946, stall 2962 under big trees; low long houses 3000, house of four storeys 3069, green pillars, kiosk 3088, red shop front 3101.
// EMPTY on purpose: left 2620-2656, 2675-2723, 2784-2885, 2988-3009, 3032-3044; right 2640-2645, 2733-2763, 2792-2816, 2836-2843, 2868-2875, 3052-3062. A last 1 = mostly hidden, the look is a guess.
import { wall, fence, ironGate, canopy, parasol } from '../survey-kit.mjs';
const O = 2611.5, whole = (V) => { const m = (r, n) => r.map((v, i) => i < n ? +(v - O).toFixed(2) : v), t = (k, n) => (V[k] || []).map(r => m(r, n)); return { ...V, len: +(V.len - O).toFixed(2), zone: t('zone', 2), drop: t('drop', 2), pave: t('pave', 2), clear: t('clear', 2), known: t('known', 1), boxes: t('boxes', 1), rows: V.rows.map(r => ({ ...r, list: r.list.map(h => m(h, 2)) })), trees: { ...V.trees, rows: V.trees.rows.map(([e, st, a, b, k]) => [e, st, +(a - O).toFixed(2), +(b - O).toFixed(2), k]) } }; };
// L / R(s0, s1, near, far, house…) = one house left / right, near and far = metres of its front and back from the middle of the road; one = one tree
const L = (a, b, n, f, ...h) => ({ e: n, d: +(f - n).toFixed(1), list: [[a, b, ...h]] }), R = (a, b, n, f, ...h) => ({ e: -n, d: +(f - n).toFixed(1), list: [[a, b, ...h]] }), one = (s, e, kind) => [e, 1, s + 1.25, s + 1.25, kind], AW = (c, d = 2.6) => ['p', c, d], board = (s, e, l, y0, y1, c) => [[s, e, l, 0.05, y0, y1, c, 0], [s - l + 0.1, e, 0.05, 0.05, 0, y0, '#8f9498', 0], [s + l - 0.1, e, 0.05, 0.05, 0, y0, '#8f9498', 0]];
export default whole({
  name: 'Tản Lĩnh - Yên Bài', len: 3129, reach: 50,
  line: [[21.088745,105.436026],[21.088217,105.435954],[21.088041,105.43593],[21.087052,105.435771],[21.085741,105.435507],[21.085561,105.435471],[21.084356,105.435265],[21.084136,105.435223]],
  zone: [[2620, 3129, 4, 42], [2620, 3129, -48, -4]],
  drop: [],
  pave: [[2656, 2666, 4.6, 7], [2768, 2784, 4.6, 8.6], [2884, 2936, 4.6, 7.8], [2960, 2972, 4.6, 7.6], [2990, 3032, 4.6, 7], [3044, 3129, 4.6, 7.6], [2621, 2640, -8, -4.6], [2645, 2676, -8, -4.6], [2815, 2836, -9, -4.6], [2854, 2868, -8, -4.6], [2895, 2956, -8, -4.6], [2960, 2970, -7.4, -4.6], [2998, 3052, -6.8, -4.6], [3062, 3129, -7, -4.6]],
  rows: [
    L(2626, 2651, 28, 36, 1, '#d8cda8', ['t', '#97503f'], 'h', 'n', -1, 0, 1), L(2659, 2664, 7.6, 12, 1, '#e2d2a2', 'f', 'g', 'n', ['CÔNG TY', 0.7, '#2f5fb0', '#ffffff'], 0), L(2665.6, 2673.6, 15, 28, 1, '#d2c69e', ['t', '#97503f'], 'h', 'n', -1, 0, 1),
    // long low yellow building behind the pines
    L(2724.6, 2737, 18, 34, 1, '#d8c078', ['t', '#8f4f3e'], 'h', 'n', -1, 0), L(2739.4, 2749.6, 13, 22, 1, '#d8c078', ['t', '#8f4f3e'], 'h', 'n', -1, 0),
    L(2759.6, 2769, 10.6, 21, 1, '#c6bda8', ['t', '#97503f'], 'h', 'n', -1, 0, 1), L(2770.4, 2782.6, 9.6, 20, 1, '#a4a298', 'f', ['a', '#7f8486'], 'n', -1, AW('#8f9492', 3)),
    L(2887, 2894.6, 8.6, 30, 1, '#a89c8a', ['m', '#8a8f8c'], 'e', 'n', -1, AW('#8f9492', 2)), L(2895.4, 2900.8, 9, 17, 1, '#c8bca6', 'm', 'o', 'n', ['TRÁI CÂY TƯƠI', 0.8, '#c8302a', '#ffeb60'], AW('#a84a3c', 2)), L(2904.4, 2909.8, 8.8, 16, 1, '#b4b2aa', 'f', ['x', '#3f8a5c'], 'n', -1, 0),
    L(2913.6, 2922, 9.4, 26, 1, '#b8a894', 'm', 'e', 'n', -1, AW('#7f8a74', 2.4), 0, { room: 'flowers' }), L(2922.6, 2928.4, 9.4, 26, 1, '#d2643c', 'f', 'o', 'n', ['HÀNG TIÊU DÙNG', 1, '#c8402c', '#ffeb60'], AW('#a84a3c', 1.8)), L(2929, 2934.6, 9.4, 26, 1, '#d2643c', 'f', 'g', 'n', ['ĐIỆN THOẠI · PHỤ KIỆN', 1, '#d8502c', '#ffffff'], 0), L(2936.8, 2943, 17, 26, 1, '#c9c0ae', 't', 'h', 'n', -1, 0, 1), L(2944.4, 2949.8, 11, 17.4, 1, '#c6bda8', 'm', 'h', 'n', -1, 0, 1),
    L(2962.4, 2967.8, 8.8, 23, 1, '#a8a69e', 'f', 'o', 'n', -1, AW('#8f9492', 2.2), 0, { flank: 'n' }), L(2978, 2986.6, 13, 27, 1, '#cbc2b0', ['t', '#9c5140'], 'h', 'n', -1, 0, 1),
    L(3010.6, 3020.4, 7.6, 30, 1, '#b8b6ae', 'f', ['x', '#8f9698'], 'n', ['CƠ KHÍ · HÀN XÌ', 0.8, '#3f6fb0', '#ffffff'], 0), L(3020.8, 3030.6, 7.6, 30, 1, '#b8b6ae', 'f', ['x', '#8f9698'], 'n', -1, 0), L(3046, 3056.4, 13, 32, 3, '#eceae4', 'f', 'd', ['b', '#c4c8c8'], -1, 0),
    L(3061.4, 3067.8, 8.6, 14.6, 1, '#cbc2b0', 'm', ['a', '#4a74a8'], 'n', -1, AW('#8f9492', 1.8)), L(3061, 3067, 18, 33, 1, '#c9c0ae', 't', 'h', 'n', -1, 0, 1), L(3071.6, 3077.4, 9.6, 21, 3, '#a9aba8', 'f', ['x', '#8f9698'], ['b', '#8f9698'], -1, 0), L(3077.8, 3083.6, 9.6, 21, 1, '#cfc6b4', 'm', ['a', '#a8403a'], 'n', -1, AW('#8f9492', 2)), L(3088.6, 3097.6, 10.4, 19.6, 1, '#d2c8b4', ['m', '#8f9492'], ['a', '#a8403a'], 'n', ['PHỤ TÙNG MÁY', 0.8, '#c8302a', '#ffeb60'], AW('#8f9492', 2.4)),
    // seen from 3096: low shop with yellow and red boards behind a brick kerb, then a house with a roofed terrace
    L(3102.6, 3112.8, 11.6, 24, 1, '#cdc6b4', ['m', '#8f9492'], 'o', 'n', [['XE MÁY', 1.4, '#e2b430', '#c8302a']], AW('#8f9492', 2.4)), L(3114.4, 3121.6, 9.6, 24, 2, '#c4b4a4', ['r', '#a8443a'], ['a', '#8f9492'], ['b', '#a88a74'], -1, 0, 0, { top: 'bars' }), L(3124.2, 3128.8, 7.8, 17, 1, '#c9c0ae', 'm', ['a', '#8a8f8c'], 'n', -1, 0),
    // right
    R(2623.4, 2638.8, 9, 22, 1, '#a9aca8', ['m', '#4f8a68'], 'o', 'n', ['VẬT TƯ NÔNG NGHIỆP', 1.1, '#c8302a', '#ffffff'], 0, 0, { flank: 's' }), R(2647, 2652, 18, 40, 1, '#c6bda8', 'm', 'h', 'n', -1, 0, 1), R(2660.6, 2666, 9.4, 15, 1, '#b83a34', ['g', '#a8403a'], 'o', 'n', ['ĐỒ GIA DỤNG', 0.9, '#c8302a', '#ffeb60'], 0), R(2666.6, 2674, 11, 28, 1, '#cfc6b4', ['t', '#a1503f'], 'h', 'n', -1, 0), R(2679.6, 2685, 13, 34, 1, '#cbc2b0', ['t', '#9c5140'], 'h', 'n', -1, 0, 1),
    R(2694, 2714.6, 16, 40, 1, '#c4c8c4', ['m', '#8f9698'], ['x', '#a4aaa8'], 'n', -1, 0, 0, { flank: 's' }), R(2727.4, 2732, 14, 34, 1, '#c6bda8', 't', 'h', 'n', -1, 0, 1), R(2764.4, 2770, 20, 34, 1, '#c9c0ae', 't', 'h', 'n', -1, 0, 1), R(2771.6, 2781.6, 10.4, 18.6, 1, '#cbc2b0', ['t', '#9c5140'], 'h', 'n', -1, 0, 1),
    R(2817.4, 2823, 18, 36, 1, '#cfc4ae', 'm', 'h', 'n', -1, 0, 1), R(2817, 2826.4, 11.4, 16.4, 1, '#c8bca6', ['m', '#8f9492'], 'o', 'n', ['CƠM BÌNH DÂN', 1.1, '#c8302a', '#ffeb60'], AW('#6f5a9a', 3), 0, { room: 'eatery' }), R(2827, 2833, 11.4, 16.4, 1, '#c4b8a2', ['m', '#8f9492'], 'o', 'n', ['QUÁN NƯỚC', 1, '#c8302a', '#ffffff'], AW('#4f7ab0', 3)),
    R(2844.6, 2855, 15, 45, 1, '#a4a9a6', ['m', '#8f9698'], 's', 'n', -1, 0, 0, { flank: 's' }), R(2861.4, 2866.6, 14, 36, 1, '#c9c0ae', 'm', 'd', 'n', -1, 0, 1), R(2876.4, 2881, 22.6, 34, 1, '#a4a9a6', 'm', 's', 'n', -1, 0, 1), R(2882, 2892.6, 10.6, 32, 1, '#9fa4a2', ['m', '#8a8f8c'], 's', 'n', -1, 0, 0, { flank: 's' }),
    R(2898, 2906.6, 11, 25, 1, '#cbc2b0', ['m', '#9a5044'], 'o', 'n', ['ĐẠI LÝ GẠO', 0.9, '#e2b430', '#a8281f'], AW('#8f9492', 2.4), 1), R(2907.4, 2912, 7.8, 11.6, 1, '#c4b8a2', 'm', 'd', 'n', -1, 0, 1),
    // open shelter for cars with the frame of a billboard above it
    R(2918.6, 2933.6, 14, 38, 1, '#a8aca8', ['m', '#8f9698'], 'e', 'n', -1, 0, 0, { room: 'garage' }), R(2935, 2945.6, 19, 28, 1, '#c9c0ae', 't', 'h', 'n', -1, 0, 1), R(2946.6, 2953.6, 8.4, 27, 1, '#d6cdbc', 'f', 'o', 'n', ['HÀNG TIÊU DÙNG', 1.1, '#c8302a', '#ffffff'], AW('#8f9492', 1.8)),
    R(2962.4, 2968.6, 9, 26, 1, '#8f9290', ['m', '#8a8f8c'], 'o', 'n', -1, AW('#8f9492', 2.4), 0, { room: 'eatery' }), R(2974, 2988, 24, 35, 1, '#c9c0ae', ['t', '#97503f'], 'h', 'n', -1, 0, 1), R(2991.6, 3001.4, 26, 35, 1, '#c6bda8', 't', 'h', 'n', -1, 0, 1),
    R(3002, 3012.4, 7.8, 14, 1, '#b8aa90', ['b', '#9a9c98'], ['a', '#7f8a86'], 'n', -1, 0), R(3013, 3020, 7.4, 19, 1, '#c4b698', ['b', '#9a9c98'], ['a', '#7a6a58'], 'n', ['SỬA XE MÁY', 0.8, '#3f6fb0', '#ffffff'], 0), R(3024.6, 3030, 22, 33, 1, '#c9c0ae', 't', 'h', 'n', -1, 0, 1), R(3041.6, 3050.6, 7.4, 17.6, 2, '#d8d0be', ['t', '#a8463a'], ['a', '#8f9492'], ['w', '#8a8f90'], -1, 0),
    R(3063.6, 3068.4, 9.6, 23, 2, '#dcd2be', ['g', '#a8463a'], 'd', ['b', '#b88a68'], -1, 0), R(3070, 3084.4, 9.6, 30, 4, '#dfe2e2', 'f', 'g', ['g', '#7f98a8'], -1, 0),
    // long brown row under a sheet awning seen from 3096, red tiled roof before the end
    R(3101.4, 3111.8, 8.6, 14.6, 1, '#a8604a', ['m', '#8f7a68'], ['a', '#7a5444'], 'n', ['SIÊU THỊ MINI', 0.9, '#c8302a', '#ffffff'], AW('#8f9492', 2)), R(3112.4, 3118, 12, 17, 1, '#c9beaa', 'm', 'd', 'n', -1, 0, 1), R(3119.4, 3125, 10.6, 22, 3, '#d8ccb8', ['g', '#a8463a'], 'd', ['b', '#b0806a'], -1, 0),
  ],
  known: [],
  boxes: [
    // left: iron fence with cream pillars, gate with a red banner
    ...fence('rail', 2620, 2646, 8, { h: 1.8, col: '#dccfa4' }), ...[2620, 2626.4, 2633, 2639.6, 2646].map(s => [s, 8, 0.28, 0.28, 0, 2.3, '#e0d0a0', 1]), [2647.4, 8.4, 0.5, 0.5, 0, 3.6, '#e0d0a0', 1], [2656.4, 8.4, 0.5, 0.5, 0, 3.6, '#e0d0a0', 1], ...ironGate(2648, 2655.8, 8.4, { col: '#6a6e6a', h: 2.3 }), [2651.9, 8.3, 4.2, 0.04, 3, 3.6, '#c8302a', 0],
    ...fence('brick', 2666, 2768, 8, { h: 1.5 }),
    // right: open steel shelter; green metal fence with gates before the hall
    ...canopy(2645.6, 2658, -17, -8.6, '#8f9698', 4), ...wall(2674, 2690, -8.4, 1.5, '#cbbf9f', '#b4a88c'), ...fence('site', 2692, 2700, -8.6, { h: 2, col: '#4f8a68' }), ...ironGate(2700, 2706, -8.6, { col: '#4f8a68', h: 2.2 }), ...fence('site', 2706, 2717, -8.6, { h: 2, col: '#4f8a68' }),
    // thin frame of a gate and a fence before the white side road
    [2780, -8.4, 0.08, 0.08, 0, 4, '#8f9498', 1], [2785.4, -8.4, 0.08, 0.08, 0, 4, '#8f9498', 1], [2782.7, -8.4, 2.8, 0.08, 3.9, 4, '#8f9498', 0], ...fence('net', 2766, 2779.6, -8.4, { h: 1.4 }),
    ...fence('bricks', 2784.6, 2880, 8, { h: 1.2, col: '#a09482' }), ...ironGate(2783, 2784.6, 8, { col: '#6a6e6a', h: 1.8 }),
    // blue barrels, counters
    ...[2828.6, 2829.8, 2831].map(s => [s, -8.4, 0.32, 0.32, 0, 0.9, '#3a68b0', 1]), [2821, -8.4, 1.6, 0.4, 0, 0.9, '#c83a34', 1], ...[2888, 2892, 2898].map(s => [s, 7.4, 1, 0.4, 0, 0.95, '#c83a34', 1]), ...[2923.6, 2926.6].map(s => [s, 7.6, 0.9, 0.4, 0, 0.95, '#c83a34', 1]),
    ...canopy(2855.4, 2867, -13, -8, '#3f8a5a', 3), [2872, -7.6, 0.45, 0.06, 0.8, 3.2, '#3f8a5a', 0], [2872, -7.6, 0.05, 0.05, 0, 0.8, '#8f9498', 0], ...parasol(2884, -7.8, '#c8604a'),
    // firewood and pots
    [2915.6, 7.8, 1.3, 0.5, 0, 0.9, '#8a6444', 1], ...[2918.4, 2919.6, 2920.8].map(s => [s, 7.6, 0.28, 0.28, 0, 0.45, '#a8604a', 1]),
    ...[2919.4, 2926, 2932.8].map(s => [s, -12.6, 0.12, 0.12, 0, 7.6, '#8f9498', 1]), [2926, -12.6, 7, 0.1, 5, 7.6, '#c4c8c8', 0],
    // bunting and curtain of the stall, red-brown fence
    [2965.4, -7.2, 3.2, 0.02, 2.6, 2.75, '#c8302a', 0], ...fence('bricks', 2970, 2996, -8, { h: 1.7, col: '#8a5444' }), ...fence('blocks', 2970, 2988, 8, { h: 1.5, col: '#a8a498' }),
    ...board(3000, -5.8, 0.7, 2, 3, '#2f5fb0'), ...fence('blocks', 3032, 3045, 7.8, { h: 1.6, col: '#a6a59c' }),
    // green pillars with a fence of green sheet; white and orange kiosk
    ...fence('site', 3052, 3063, -8, { h: 1.9, col: '#4f8a68' }), ...[3052, 3057.5, 3063].map(s => [s, -8, 0.25, 0.25, 0, 2.3, '#3f7a56', 1]), [3089, -8.4, 1.6, 1.2, 0, 2.5, '#eceae4', 1], [3089, -8.4, 1.8, 1.4, 2.5, 2.8, '#e0803a', 0],
    ...fence('bricks', 3100, 3113.4, 7.8, { h: 0.5, col: '#a8604a' }), [3101, 8.4, 0.5, 0.05, 0.6, 3, '#e2b430', 0],
  ],
  trees: { size: 1, gaps: [], rows: [[10.6, 6, 2622, 2645, 'nhan'], [17, 7, 2622, 2645, 'keo'], one(2641.6, -9.6, 'nhan'), one(2656.6, -7.6, 'bang'), one(2677, -10, 'nhan'), one(2689, -10.6, 'xoai'), [10, 5.6, 2676, 2757, 'tung'], [14.6, 8, 2678, 2722, 'nhan'], [-10.6, 7, 2695, 2716, 'nhan'], [-8.6, 3, 2719, 2763, 'bui'], [-11, 7, 2734, 2762, 'keo'], one(2774, -7, 'nhan'), [10.4, 7, 2787, 2882, 'nhan'], [15, 9, 2789, 2882, 'xoai'], one(2806, 10, 'chuoi'), one(2820, 10, 'dudu'), [-9.6, 6, 2794, 2813, 'nhan'], one(2836, -8.2, 'xacu'), one(2841, -10.6, 'nhan'), one(2870, -9.6, 'nhan'), one(2894.6, -9, 'xoai'), one(2914.6, -9.6, 'nhan'), one(2902.4, 9.6, 'nhan'), [9.6, 6, 2938, 2957, 'nhan'], one(2957.6, -8.4, 'xacu'), one(2971.6, -10.2, 'xacu'), [-10.4, 6, 2977, 2997, 'nhan'], one(2973, 10.6, 'xoai'), one(2994, 7.6, 'xacu'), [10.6, 6, 2990, 3007, 'nhan'], [9.8, 4, 3034, 3043, 'bui'], one(3037, 13, 'nhan'), one(3034, -9, 'nhan'), [-9.8, 3.4, 3053, 3062, 'cau'], one(3093.6, -8.4, 'bang'), one(3098, -8.4, 'sau')] },
  palms: [],
});
