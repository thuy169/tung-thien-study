// Đường tỉnh 416, metres 2612-2872 of the whole road (dot-6/tim-dt416.json): row of shops on the left, verge and a long wall on the right. Both sides, noted by eye in Street View
// (Google car, May 2026), one place every 25 m, left also seen straight on; no picture is copied. Places from sight lines and the mapped outlines (tubes of 5 m), good to about 3 m.
// All s here are metres of the WHOLE road; whole() at the end turns them into metres of this file. e = metres to the side, + = left (south-east), - = right (north-west).
// The mapped tubes reach from the edge of the awnings to the back yard; really a row of one-storey shops stands in front and the house of two or three storeys behind it: so the tubes go and both rows are written.
// Left: phone repair 2616, windows and doors 2628, green glass balconies 2635, beauty shop, billiards club, eatery 2655, tiles 2676, tin shelter, garden café 2687-2703 behind palms and bougainvillea, folding gate, lane 2721, shutters, spa, green shop 2767, garage; lane 2802; garden with a gate and boards to 2834; canopies, tower house, electric shop 2862.
// Right: verge with shrubs, brick hut 2636, boards on the grass, long pale wall with trees behind; red earth lot at the lane 2800-2850, blue road signs.
// EMPTY on purpose: left 2803-2834; right 2612-2800 up to the wall and 2800-2872. A last 1 = mostly hidden by trees, the look is a guess.
import { wall, gate, rails, canopy } from '../survey-kit.mjs';
const O = 2595.7, whole = (V) => { const m = (r, n) => r.map((v, i) => i < n ? +(v - O).toFixed(2) : v), t = (k, n) => (V[k] || []).map(r => m(r, n)); return { ...V, len: +(V.len - O).toFixed(2), zone: t('zone', 2), drop: t('drop', 2), pave: t('pave', 2), clear: t('clear', 2), known: t('known', 1), boxes: t('boxes', 1), rows: V.rows.map(r => ({ ...r, list: r.list.map(h => m(h, 2)) })), trees: { ...V.trees, rows: V.trees.rows.map(([e, st, a, b, k]) => [e, st, +(a - O).toFixed(2), +(b - O).toFixed(2), k]) } }; };
const one = (s, e, kind) => [e, 1, s + 1.25, s + 1.25, kind], AW = (c, d = 3.4) => ['p', c, d];
export default whole({
  name: 'Đường tỉnh 416', len: 2872, reach: 45,
  line: [[21.0997823,105.4762113],[21.0993257,105.475852],[21.0990718,105.4756524],[21.098281,105.475031],[21.0979283,105.4745903],[21.0970839,105.473532]],
  zone: [[2612, 2872, 4, 34], [2612, 2872, -36, -4]],
  drop: [[2612, 2719.6, 5, 34], [2723, 2803, 5, 34], [2832, 2872, 5, 34]],
  pave: [[2613, 2719, 4.6, 13.8], [2727, 2800, 4.6, 13.8], [2836, 2872, 4.6, 13.8]],
  rows: [
    // ---- left, the row of shops
    { e: 13, d: 7, list: [
      [2613, 2615.6, 1, '#d8c8a8', ['m', '#c8683a'], 'o', 'n', [41, 0.7, '#d8702c', '#fff0d0'], ['s', '#e8e6de', 2]], [2616, 2624.4, 1, '#d8d6d0', 'f', ['a', '#8a8f90'], 'n', [124, 1.6, '#e6e6e2', '#2f4f9a'], 0], [2624.8, 2628.2, 1, '#c9c6be', 'f', ['x', '#9a958a'], 'n', -1, 0],
      [2628.6, 2635, 1, '#c8c4b8', 'f', 'e', 'n', [117, 2.6, '#e8eaec', '#1f3f7a'], 0], [2635.4, 2639.2, 2, '#d8dcd8', 'f', ['a', '#6a6f6c'], ['b', '#3f8a7c'], -1, AW('#8a8f8c', 2.4)],
      [2639.6, 2645.4, 1, '#d8d0c0', 'f', ['a', '#b0a894'], 'n', [32, 1.8, '#dfe4dc', '#3a6a4a'], AW('#8f8f86', 2.6)], [2645.6, 2647.2, 1, '#c9c2b2', 'f', 'd', 'n', -1, 0], [2647.5, 2654.6, 1, '#c4bcaa', 'f', 'o', 'n', [[50, 1.5, '#e6e4dc', '#5a4a2a'], [50, 0.8, '#c8302a', '#ffe04a', 2.3]], AW('#7f7f78', 2.6)],
      [2655, 2660.6, 1, '#b8a88c', ['m', '#a8403a'], 'o', 'n', -1, AW('#b0403a', 3)], [2661, 2666.8, 1, '#c8b48a', ['m', '#8a5a48'], 'o', 'n', [119, 0.6, '#d8b23a', '#7a2a20'], AW('#8a7a6a', 2.8)],
      [2667.2, 2672.2, 2, '#e0dccc', 'f', ['a', '#9a9c94'], ['b', '#a86a4a'], -1, 0], [2672.6, 2676, 1, '#b0a088', 'f', ['a', '#6a4f3a'], 'n', -1, 0], [2676.4, 2683, 2, '#dfe2e4', 'f', 'o', ['w', '#b8c4cc'], [69, 2.8, '#8a2430', '#f4e8d0'], ['s', '#4f8a5a', 1.4]],
      [2704.8, 2711.4, 1, '#cfc4a8', 'f', ['a', '#a89c80'], 'n', -1, 0], [2729.4, 2731.6, 1, '#cfcac0', 'f', ['x', '#c4c2ba'], 'n', -1, AW('#7f7a70', 2.4)], [2731.8, 2735, 1, '#c4b8a0', 'f', ['x', '#a89a80'], 'n', -1, AW('#7a6a5a', 2.4)],
      [2735.2, 2742.4, 1, '#7f786c', ['m', '#5a5a56'], 'e', 'n', -1, AW('#4f4f4c', 4.6)], [2745, 2750, 1, '#b8a860', 'f', 'o', 'n', [37, 0.9, '#c4b048', '#5a4a20'], AW('#8a8a7c', 2.4)], [2750.4, 2755.6, 1, '#8f8474', ['b', '#a8987c'], 'o', 'n', -1, AW('#a8987c', 2)],
      [2756, 2763, 1, '#c9b494', 'f', ['a', '#b0a48c'], 'n', [32, 1.6, '#e2d6b4', '#9a6a3a'], 0], [2763.4, 2767, 1, '#b8a890', 'f', 'e', 'n', [36, 0.8, '#3f8a5a', '#f0f0e0'], 0], [2767.4, 2773, 1, '#8fa898', 'f', ['a', '#5f7f6c'], 'n', [42, 1.1, '#2f7a4a', '#f4e8a0'], 0], [2773.3, 2777.2, 1, '#8fc4b8', 'f', 'o', 'n', -1, AW('#6f6a60', 2.4)],
      [2777.6, 2782.6, 1, '#b8b4a8', 'f', 'e', 'n', -1, AW('#7f7f78', 2.4)], [2783, 2787, 1, '#c0ac8c', 'f', 'o', 'n', -1, AW('#7a6a58', 2.4)], [2787.4, 2791.4, 1, '#a89c88', 'm', ['a', '#5a5048'], 'n', -1, AW('#6a645a', 2.4)], [2791.8, 2797.4, 1, '#b86a48', 'f', 'e', 'n', [118, 1.8, '#7f8486', '#e8e8e4'], AW('#c8683a', 2.4)],
      [2835.8, 2838, 1, '#c9c2b4', 'm', ['f', '#8a8f8c'], 'n', -1, 0], [2838.3, 2845.6, 1, '#7a5048', ['m', '#8a4a40'], 'o', 'n', [85, 0.8, '#a83230', '#f4e4b0'], AW('#8a4038', 3.4)], [2845.9, 2851, 1, '#b89c78', 'f', 'o', 'n', [41, 0.8, '#e0a83a', '#a8281f'], AW('#7f786a', 3)],
      [2851.4, 2855.4, 1, '#c9c4b8', 'f', ['x', '#b4b0a4'], 'n', -1, AW('#7f7a70', 2.6)], [2855.7, 2858.4, 1, '#c8a488', 'f', ['d', '#6a4a34'], 'n', -1, AW('#7f7a70', 2.6)], [2858.7, 2862.4, 1, '#a89a84', 'f', 'o', 'n', [59, 0.6, '#c8322c', '#f8e8b0'], AW('#8a5048', 3)], [2862.7, 2870.4, 1, '#8f8a80', 'f', 'o', 'n', [[73, 2.6, '#1f4aa8', '#f0f4fa'], [59, 0.8, '#2f8a4a', '#ffe85a', 2.4]], 0]] },
    // the houses behind it
    { e: 21, d: 11, list: [
      [2616, 2622, 2, '#e4dcc8', ['t', '#a8463a'], 'd', ['b', '#b86a4a'], -1, 0], [2622.4, 2628.4, 2, '#dcd2be', 'f', 'd', 'w', -1, 0, 1], [2640, 2645, 3, '#d8dce0', 'f', 'd', ['b', '#6f9ab8'], -1, 0, { rail: 'glass' }], [2645.4, 2650.6, 3, '#d4c4bc', ['g', '#a8463c'], 'd', ['b', '#b86a58'], -1, 0], [2651, 2656.6, 3, '#e4dcc8', ['g', '#a8463c'], 'd', ['b', '#b89a80'], -1, 0], [2657, 2662, 3, '#d8d0c0', 'f', 'd', 'b', -1, 0, 1], [2662.4, 2667.4, 3, '#d2cabc', 'f', 'd', 'b', -1, 0, 1],
      [2672.8, 2677.4, 2, '#cfc8ba', 'f', 'd', 'w', -1, 0, 1], [2677.8, 2683, 3, '#cfdce6', 'f', 'd', ['b', '#7fa4c4'], -1, 0, { top: 'posts' }], [2692, 2698, 2, '#cfc8b8', 't', 'd', 'w', -1, 0, 1], [2704.4, 2709, 3, '#b8bcbc', ['g', '#6a6f74'], 'd', ['b', '#9a9c98'], -1, 0], [2710, 2718, 1, '#d8cba4', ['t', '#a8503e'], 'h', 'n', -1, 0, 1],
      [2729.6, 2733.6, 3, '#dcc690', ['g', '#a89060'], 'd', ['b', '#c9a868'], -1, 0], [2733.8, 2737.6, 3, '#cbb494', 'f', 'd', ['b', '#a88c6c'], -1, 0], [2737.8, 2741.6, 3, '#d8d0c0', 'f', 'd', ['b', '#a8a090'], -1, 0], [2742, 2748, 3, '#d6dade', ['g', '#7a8088'], 'd', ['b', '#a8b0b8'], -1, 0, { gab: [0, 1], flank: 'n' }], [2754.6, 2759.4, 3, '#dcd4c0', ['g', '#a89a80'], 'd', ['b', '#b8a88c'], -1, 0, { gab: [0, 1], flank: 'n' }], [2760, 2765, 3, '#d8d2c6', 'f', 'd', 'b', -1, 0, 1],
      [2765.4, 2770.4, 2, '#e2e2de', 'f', 'd', ['w', '#8a9aa8'], -1, 0], [2771, 2776, 2, '#d8d8d2', 'f', 'd', 'w', -1, 0, 1], [2777, 2782, 3, '#d8d4c4', ['g', '#5f7a9a'], 'd', ['b', '#8a8478'], -1, 0], [2782.4, 2787, 3, '#d6c69a', ['g', '#a89464'], 'd', ['b', '#c0a870'], -1, 0], [2788, 2793, 2, '#c9c2b4', 'f', 'd', 'w', -1, 0, 1],
      [2834.8, 2839.4, 2, '#b0b0ac', 'f', 'd', 'w', -1, 0], [2839.8, 2844.8, 3, '#e0c4b4', ['g', '#a8463c'], 'd', ['b', '#6f94b8'], -1, 0, { rail: 'art' }], [2845.2, 2850, 3, '#d8bc98', ['g', '#a84a3c'], 'd', ['b', '#b07a50'], -1, 0, { rail: 'art' }], [2850.4, 2854.4, 5, '#8f7058', 'f', 'd', ['b', '#6a5040'], -1, 0, { flank: ['p', '#a08a74'] }], [2854.8, 2859, 3, '#c4c8ca', ['g', '#8a8f94'], 'd', 'w', -1, 0], [2859.4, 2863.6, 3, '#dfd2ae', ['g', '#a8684a'], 'd', ['b', '#c9b48c'], -1, 0], [2864, 2870, 2, '#b88a70', 't', 'd', ['k', '#b0785c'], -1, 0]] },
    // outlines that come from the footprints of 2024, not from the map: written as rows
    { e: 20.2, d: 7.5, list: [[2617.5, 2622, 2, '#dcd2be', 'f', 'd', 'w', -1, 0, 1]] },
    { e: -9.8, d: 4.4, list: [[2633.1, 2639.8, 1, '#a8705c', ['m', '#8a7468'], ['d', '#5a4a40'], 'n', -1, 0]] },
    { e: -39.8, d: 16, list: [[2686.7, 2715, 1, '#b8a48c', ['m', '#a85a48'], 'd', 'w', -1, 0, 1]] },
    { e: -40.6, d: 11.6, list: [[2721.5, 2729.3, 1, '#b8a48c', ['m', '#a85a48'], 'd', 'w', -1, 0, 1]] },
  ],
  known: [[2721, 1, 1, '#94705f', ['m', '#7a6a5c'], 'n', 'n', -1, 0, { flank: 'b' }], [2733, -1, 1, '#c0b09a', ['t', '#a8503e'], 'h', 'n', -1, 0]],
  boxes: [
    // left: tin shelter before the ochre wall with balusters, front of the garden café, gates between the palms, brick wall of the lane
    ...canopy(2684, 2691, 9, 13.4, '#6f6a62', 2.7), [2687.5, 13.6, 3.5, 0.1, 0, 2.2, '#8f7f6a', 1], ...rails(2691.4, 2694.6, 12, { step: 4.4, gap: 1.1, post: '#d8c088', plinth: '#cbb07a', bar: '#d8c088', h: 1.8 }),
    [2697.6, 13.6, 4.4, 0.12, 0, 2.6, '#3f3c36', 1], [2696.6, 13.4, 3, 0.04, 2.7, 3.5, '#2f3230', 0], [2696.6, 13.34, 2.3, 0.02, 2.9, 3.3, '#d8d4c4', 0], ...wall(2711.8, 2719, 12.4, 2, '#d8c8a0', '#b0a080'), [2718.8, 17, 0.14, 4.4, 0, 2, '#a5583f', 1],
    // garden at the lane: pillars, low wall, painted board
    ...gate(2808, 2812.6, 9.6, { post: '#a8806a', h: 1.9, leaf: '#6a6a60', open: false }), ...wall(2813, 2820, 9.6, 1.1, '#c4b8a0', '#a89a80'), [2824.6, 8.4, 2.4, 0.06, 0.8, 3.4, '#3f78b8', 0], [2824.6, 8.33, 2, 0.02, 0.9, 1.9, '#c84a38', 0], [2822.6, 8.5, 0.06, 0.06, 0, 0.9, '#8f9498', 0], [2826.6, 8.5, 0.06, 0.06, 0, 0.9, '#8f9498', 0], [2833, 7.6, 0.5, 0.05, 0.6, 2.8, '#c8322c', 0],
    // right: pale old wall far behind the verge, boards on the grass
    ...wall(2644, 2696, -17, 1.8, '#c4b48e', '#a8987a'), ...wall(2704, 2796, -16, 1.8, '#cfc6b0', '#a8a08c'), ...gate(2697, 2703, -16.6, { post: '#c4b48e', h: 2.4, leaf: '#4f7a68', open: false }),
    [2664, -12, 2, 0.06, 0.4, 2, '#2f5fc0', 0], [2677, -12.6, 2.2, 0.06, 0.5, 2, '#2f5a9a', 0], [2687, -13, 2.4, 0.06, 0.4, 1.9, '#dfe4e0', 0], [2687, -12.92, 0.7, 0.02, 0.6, 1.7, '#3f8a6a', 0], [2758, -15.8, 2, 0.05, 0.1, 2.2, '#4f7a68', 0],
    // red pillars and yellow wall at the far end of the earth lot, blue road signs
    ...wall(2812, 2836, -24, 1.8, '#d8b870', '#a85a40'), [2822, -23.8, 0.3, 0.3, 0, 2.5, '#a84a38', 1], [2827, -23.8, 0.3, 0.3, 0, 2.5, '#a84a38', 1], ...wall(2844, 2872, -20, 1.6, '#c9c0a8', '#a8a08c'),
    [2814, -7, 0.35, 0.05, 0.8, 2.8, '#c8322c', 0], ...[[2858, 1], [2877.4, 1.4]].flatMap(([s, h]) => [[s, -5.8, h, 0.05, 1.5, 2.7, '#2456b8', 0], [s - h + 0.2, -5.85, 0.05, 0.05, 0, 1.5, '#d8443c', 0], [s + h - 0.2, -5.85, 0.05, 0.05, 0, 1.5, '#d8443c', 0]]),
  ],
  trees: { size: 1, gaps: [], rows: [
    one(2611, 7.6, 'xacu'), one(2626, 7.4, 'xacu'), one(2638, 7.6, 'sau'), one(2658, 7.8, 'sau'), one(2663, 7.8, 'sau'), one(2669, 7.4, 'xoai'), one(2675, 7.6, 'xoai'), one(2686, 7.6, 'xacu'), one(2692, 8, 'xacu'), one(2700, 9.6, 'giay'), one(2704, 9.8, 'giay'), one(2714, 9, 'nhan'), one(2719, 7.4, 'xacu'), one(2731, 7.4, 'xacu'), one(2741, 7.6, 'nhan'), one(2747, 7.4, 'bui'), one(2759, 7.6, 'xoai'), one(2764, 7.4, 'xoai'), one(2774, 7.4, 'xoai'), one(2778, 7.6, 'nhan'), one(2788, 7.4, 'xoai'), one(2793, 7.6, 'sau'),
    one(2806, 9, 'xacu'), one(2811, 12, 'phuong'), one(2818, 12, 'nhan'), one(2822, 10.4, 'keo'), one(2829, 9, 'keo'), one(2832, 11, 'xacu'), one(2845, 7.6, 'nhan'), one(2849, 7.4, 'nhan'), one(2857, 7.4, 'nhan'), one(2866, 7.6, 'xoai'), one(2870, 7.4, 'sau'),
    one(2616, -9, 'bui'), one(2622, -10, 'bui'), [-7.6, 7, 2630, 2800, 'bui'], one(2646, -12, 'da'), one(2654, -13, 'xacu'), one(2691, -11, 'xacu'), one(2697, -9, 'xacu'), one(2712, -20, 'xacu'), one(2720, -20, 'xacu'), one(2729, -18.6, 'phuong'), one(2744, -18.6, 'keo'), one(2751, -18.4, 'xacu'), one(2759, -18.8, 'xacu'), one(2768, -18.4, 'keo'), one(2776, -18.4, 'xacu'), one(2785, -18.6, 'xacu'), one(2793, -12, 'bang'), one(2806, -13, 'xacu'), one(2824, -21, 'xacu'), one(2832, -21, 'sau'), one(2846, -14, 'bui'), one(2852, -13, 'bui'), one(2858, -12, 'bui'), one(2865, -13, 'bui'), one(2871, -14, 'chuoi'),
  ] },
  palms: [[2689.6, 9.4], [2694.4, 9.8], [2696.8, 9.6], [2713, 10.6], [2716.6, 10.4]],
  clear: [[2612, 2872, 4.4, 14], [2612, 2872, -10, -4.4]],
});
