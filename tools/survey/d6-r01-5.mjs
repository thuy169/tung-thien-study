// Đường Tản Lĩnh - Yên Bài, metres 2130-2620 of the whole road (dot-6/tim-r01.json): trees and single houses on the left, fields on the right to 2430, then a thin hamlet. Noted by eye in Street View (Google car, May 2026), one place every 30-45 m; no picture is copied.
// Places from the footprints of 2024 and sight lines, good to about 3 m. All s are metres of the WHOLE road (whole() turns them into metres of this file); + = left (east), - = right (west).
// Left: dark wooden shed 2193, garden wall; long hall behind a grey sheet wall 2272-2290 with stones; white house behind trees 2343, low houses with green shutters 2380-2405; lane 2411; grey flat house 2415 behind green sheet; tall corrugated hall 2473, car workshop 2486; earth plot; shop with a purple board 2528, orange stand 2546, shed 2551, white wall with creepers, high white gate 2586-2596.
// Right: cane and reeds; brick wall 2435, cream pillars, white hall; steel canopy with a dark board 2465; twin steel poles, food stalls 2500; meat stand 2518; red counters 2557-2604 under trees.
// EMPTY on purpose: left 2130-2178, 2263-2271, 2290-2342 at the road, 2352-2381, 2427-2442, 2503-2527, 2583-2620; right 2130-2434 (fields), 2487-2499, 2527-2543, 2605-2620. A last 1 = mostly hidden, the look is a guess.
import { wall, fence, ironGate, canopy, parasol } from '../survey-kit.mjs';
const O = 2051.1, whole = (V) => { const m = (r, n) => r.map((v, i) => i < n ? +(v - O).toFixed(2) : v), t = (k, n) => (V[k] || []).map(r => m(r, n)); return { ...V, len: +(V.len - O).toFixed(2), zone: t('zone', 2), drop: t('drop', 2), pave: t('pave', 2), clear: t('clear', 2), known: t('known', 1), boxes: t('boxes', 1), rows: V.rows.map(r => ({ ...r, list: r.list.map(h => m(h, 2)) })), trees: { ...V.trees, rows: V.trees.rows.map(([e, st, a, b, k]) => [e, st, +(a - O).toFixed(2), +(b - O).toFixed(2), k]) } }; };
// L / R(s0, s1, near, far, house…) = one house left / right, near and far = metres of its front and back from the middle of the road; one = one tree
const L = (a, b, n, f, ...h) => ({ e: n, d: +(f - n).toFixed(1), list: [[a, b, ...h]] }), R = (a, b, n, f, ...h) => ({ e: -n, d: +(f - n).toFixed(1), list: [[a, b, ...h]] }), one = (s, e, kind) => [e, 1, s + 1.25, s + 1.25, kind], AW = (c, d = 2.6) => ['p', c, d], board = (s, e, l, y0, y1, c) => [[s, e, l, 0.05, y0, y1, c, 0], [s - l + 0.1, e, 0.05, 0.05, 0, y0, '#8f9498', 0], [s + l - 0.1, e, 0.05, 0.05, 0, y0, '#8f9498', 0]];
export default whole({
  name: 'Tản Lĩnh - Yên Bài', len: 2620, reach: 50,
  line: [[21.093781,105.435952],[21.092722,105.436074],[21.092087,105.436145],[21.090585,105.436223],[21.090343,105.436232],[21.090291,105.436228],[21.088745,105.436026],[21.088217,105.435954]],
  zone: [[2130, 2620, 4, 45], [2130, 2620, -48, -4]],
  drop: [],
  pave: [[2379, 2406, 4.6, 6.6], [2413.6, 2428, 4.6, 7.8], [2471, 2503, 4.6, 7], [2526, 2552, 4.6, 6.8], [2583, 2600, 4.6, 7.6], [2442, 2487, -21, -4.6], [2499, 2528, -7.4, -4.6], [2556, 2605, -7.6, -4.6]],
  rows: [
    L(2179.6, 2188, 14, 27, 1, '#c9c0ae', ['t', '#97503f'], 'h', 'n', -1, 0, 1), L(2193.4, 2200.6, 7.4, 16, 1, '#5f4c3c', ['m', '#5f5a52'], 's', 'n', -1, 0), L(2203.4, 2210, 16, 27, 1, '#cbc2b0', ['t', '#9c5140'], 'h', 'n', -1, 0, 1), L(2214.6, 2223.6, 14, 38, 1, '#c6bda8', 't', 'h', 'n', -1, 0, 1),
    L(2241, 2248.6, 11, 22, 1, '#c9c0ae', ['t', '#97503f'], 'h', 'n', -1, 0, 1), L(2252.6, 2261.6, 13.6, 22, 1, '#c6bda8', 'm', 'h', 'n', -1, 0, 1),
    // long hall behind a wall of grey sheet
    L(2273, 2290, 11, 18, 1, '#a4a9a8', ['m', '#8f9698'], ['x', '#969c9c'], 'n', -1, 0, 0, { flank: 's' }), L(2304.4, 2311, 12, 17, 1, '#c4bba8', 'm', 'h', 'n', -1, 0, 1), L(2301, 2315, 19, 31, 1, '#c9c0ae', ['t', '#97503f'], 'h', 'n', -1, 0, 1), L(2320.4, 2326, 10.4, 17.6, 1, '#c6bda8', 'm', 'h', 'n', -1, 0, 1),
    L(2343.6, 2350.8, 12, 23, 2, '#eceae2', ['t', '#a1503f'], 'd', ['w', '#7f8a90'], -1, 0),
    // low houses with green roller shutters
    L(2382.4, 2388.8, 11.4, 19.6, 1, '#d6cdb8', ['m', '#8f5a4a'], ['x', '#4f8a68'], 'n', -1, AW('#8f9492', 3)), L(2390, 2396.4, 9.6, 16, 1, '#cfc6b2', ['m', '#8f9492'], ['x', '#4f8a68'], 'n', -1, AW('#8f9492', 2.4)), L(2397.4, 2404.8, 7.6, 14.6, 1, '#d2c8b4', ['m', '#8f9492'], ['x', '#5a9070'], 'n', -1, 0),
    L(2416, 2425.6, 8.8, 15.8, 1, '#dcdedc', 'f', ['a', '#8a9094'], 'n', -1, 0), L(2444, 2453.4, 16, 40, 1, '#c9c0ae', ['t', '#97503f'], 'h', 'n', -1, 0, 1),
    L(2473.6, 2480.6, 7.4, 27, 2, '#b4b09a', ['g', '#8f9492'], ['x', '#9fa49c'], ['m', '#b8b49c'], -1, 0, 0, { flank: 's' }), L(2486.6, 2501.6, 8, 24, 1, '#8f9894', ['m', '#8a8f8c'], 'e', 'n', ['GARA Ô TÔ', 1, '#2f5f9a', '#ffffff'], AW('#8f9492', 1.8), 0, { room: 'garage' }),
    L(2529, 2539.4, 7.6, 20, 1, '#d2ccc0', ['m', '#8f9492'], 'o', 'n', ['TRANG ĐIỂM CÔ DÂU', 1.2, '#7a4a94', '#ffffff'], 0), L(2551.6, 2565.4, 10.4, 19.4, 1, '#9fa69f', ['m', '#8a8f8c'], 's', 'n', -1, 0, 0, { flank: 's' }), L(2567, 2581, 12, 24, 1, '#dcd8cc', ['t', '#a1503f'], 'h', 'n', -1, 0, 1),
    // right
    R(2443, 2461, 23, 34, 1, '#e8eae8', ['m', '#b8bcbc'], ['x', '#c4c8c8'], 'n', -1, 0, 0, { flank: 's' }), R(2469, 2485.6, 22, 37, 1, '#dcdedc', ['m', '#a8acac'], 'e', 'n', -1, 0),
    R(2500.4, 2508.6, 9.6, 14.6, 1, '#c4b8a2', ['m', '#8f9492'], 'o', 'n', ['BÚN · PHỞ · CHÁO', 0.9, '#c8302a', '#ffeb60'], AW('#a84a3c', 2.4), 0, { room: 'eatery' }), R(2508, 2519.4, 27, 45, 1, '#c9c0ae', 't', 'h', 'n', -1, 0, 1), R(2518.6, 2525.6, 9.4, 17, 1, '#c8bca6', ['m', '#8f9492'], 'o', 'n', ['THỰC PHẨM SẠCH', 0.8, '#c8302a', '#ffffff'], ['s', '#c83a34', 2.4], 0, { room: 'market' }),
    R(2544.6, 2550.6, 15, 31, 1, '#cbc2b0', ['t', '#9c5140'], 'h', 'n', -1, 0, 1), R(2551.2, 2556.6, 20.6, 35, 1, '#c6bda8', 'm', 'h', 'n', -1, 0, 1), R(2557.6, 2563, 13.6, 30, 1, '#cfc6b4', 'm', 'o', 'n', ['TRÁI CÂY TƯƠI', 0.9, '#c8302a', '#ffeb60'], AW('#8f9492', 3)), R(2567.4, 2572.8, 8.4, 27, 1, '#d2c8b6', 'f', 'o', 'n', ['TẠP HÓA THANH HÀ', 0.9, '#c8302a', '#ffffff'], AW('#8f9492', 2.4)),
    R(2577.6, 2586.6, 10, 18.6, 1, '#cbc0ac', ['m', '#9a5044'], 'o', 'n', ['BÁNH TẺ SƠN TÂY', 0.9, '#c8302a', '#ffeb60'], AW('#8f9492', 2.6)), R(2588, 2592, 14.4, 20, 1, '#c6bca8', 'm', 'd', 'n', -1, 0, 1), R(2593.6, 2603.6, 9.4, 22, 1, '#cfc4ae', ['t', '#a1503f'], 'o', 'n', ['CHÈ LAM · KẸO LẠC', 0.9, '#c8302a', '#ffeb60'], AW('#8f9492', 2.6)),
  ],
  known: [],
  boxes: [
    // left: garden wall with a fence, stones before the grey sheet wall
    ...fence('blocks', 2203, 2210, 7.8, { h: 1.3, col: '#a6a194' }), ...fence('net', 2210, 2236, 7.8, { h: 1.4 }), ...fence('site', 2270, 2292, 8.4, { h: 2.4, col: '#9aa09f' }), ...[[2273, 1.2, 0.8], [2277, 0.9, 1.1], [2282, 1.4, 0.7], [2287, 1, 1]].map(([s, l, h]) => [s, 7, l, 0.5, 0, h, '#a6a7a2', 1]),
    ...fence('rail', 2338, 2356, 7.8, { h: 1.6, col: '#c4c0b2' }), ...fence('bricks', 2356, 2378, 7.8, { h: 1.6, col: '#a89a84' }),
    [2407, 6.8, 0.03, 0.03, 0, 4, '#a89a80', 0], [2407.6, 6.8, 0.6, 0.02, 3.1, 3.9, '#c8302a', 0],
    // green sheet fence of the grey house
    ...fence('site', 2414.6, 2420, 8, { h: 1.9, col: '#4f8a68' }), ...ironGate(2420, 2424, 8, { col: '#4f8a68', h: 2 }), ...fence('site', 2424, 2430, 8, { h: 1.9, col: '#4f8a68' }),
    // right: brick wall with a green upright sign, gate, cream pillars with a white fence
    ...fence('brick', 2435, 2442, -8.4, { h: 1.9 }), [2436.6, -8, 0.5, 0.06, 0.8, 3.4, '#3f8a5a', 0], ...ironGate(2442, 2446.4, -8.4, { col: '#6a6e6a', h: 2.3 }), ...fence('rail', 2446.4, 2463, -8.4, { h: 1.8, col: '#e6e4da' }), ...[2446.4, 2452, 2457.6, 2463].map(s => [s, -8.4, 0.28, 0.28, 0, 2.3, '#dfd0a4', 1]),
    // canopy on a steel frame with a long dark board, red goods behind it
    ...canopy(2465, 2486, -19.6, -10, '#8f9698', 4.4), [2475.5, -9.9, 10.4, 0.1, 4.5, 5.7, '#33373c', 0], [2475.5, -9.78, 7, 0.02, 4.85, 5.35, '#e0c890', 0], [2472, -17, 2.4, 1, 0, 1.3, '#b83a34', 1], [2480, -17, 2.4, 1, 0, 1.1, '#c85a3a', 1],
    ...ironGate(2481.4, 2485.8, 7.8, { col: '#4f8a68', h: 2.4 }),
    // twin steel poles of the power line
    ...[-1, 1].map(k => [2497 + k, -8, 0.22, 0.22, 0, 14, '#a9aeb0', 1]), [2497, -8, 1.6, 0.1, 12.6, 12.8, '#8f9498', 0], [2497, -8, 1.6, 0.1, 10.8, 11, '#8f9498', 0],
    ...parasol(2510.6, -7.6, '#c83a34'), ...parasol(2514, -7.6, '#c83a34'), [2512.4, -8.4, 1.8, 0.5, 0, 0.9, '#c8483c', 1],
    // earth plot with heaps before a grey wall
    ...fence('blocks', 2505, 2527, 13, { h: 1.9, col: '#a09f98' }), [2509, 9.6, 2.6, 2, 0, 1.1, '#9a7a5c', 2], [2516, 9.4, 2.2, 1.7, 0, 0.8, '#a8917a', 2], [2521.6, 9.8, 2, 1.7, 0, 1, '#8f8478', 2],
    // orange stand
    [2546, 7.6, 1.5, 1, 0, 2.4, '#e0803a', 1], [2546, 7.6, 1.8, 1.3, 2.4, 2.55, '#c86a2c', 0], [2546, 6.56, 1.2, 0.02, 1, 1.9, '#4a4a46', 0],
    ...fence('site', 2551, 2566, 8, { h: 2, col: '#4f8a68' }), ...wall(2566, 2584.6, 8, 1.9, '#e2e0d8', '#b4a88c'), ...fence('vine', 2572, 2584, 8, { h: 2 }),
    // high white gate with leaning pillars and a red banner
    [2586, 8.6, 0.7, 0.6, 0, 5.4, '#eceae4', 1], [2596, 8.6, 0.7, 0.6, 0, 5.4, '#eceae4', 1], [2586.6, 8.6, 0.5, 0.5, 5.4, 6.2, '#eceae4', 0], [2595.4, 8.6, 0.5, 0.5, 5.4, 6.2, '#eceae4', 0], [2591, 8.6, 5.6, 0.4, 5, 5.7, '#e4e2da', 0], [2591, 8.1, 4.2, 0.04, 4.2, 4.9, '#c8302a', 0], ...ironGate(2587, 2595, 9, { col: '#8a9094', h: 2.3 }),
    ...fence('bricks', 2597, 2620, 8, { h: 1.6, col: '#b0a48c' }),
    // red counters under the trees; red boards on trees
    ...[2558.6, 2561.6, 2569, 2580, 2584, 2596, 2600].map(s => [s, -7.8, 1, 0.4, 0, 0.95, '#c83a34', 1]), ...board(2574.6, -7.4, 0.8, 0.8, 2, '#c8302a'), ...board(2533, -7.6, 0.8, 1, 2.2, '#c8302a'), ...board(2540, -7.6, 0.8, 1, 2.2, '#c8302a'), [2565, -8, 0.12, 0.12, 0, 3.4, '#3f8a5a', 1],
  ],
  trees: { size: 1, gaps: [], rows: [[10, 5, 2132, 2177, 'keo'], [15, 6, 2133, 2177, 'xacu'], [21, 7, 2134, 2177, 'nhan'], one(2190, 9.6, 'nhan'), [10.4, 5, 2203, 2236, 'nhan'], [10.6, 5, 2264, 2269, 'keo'], [6.6, 8, 2294, 2336, 'xacu'], [9.4, 5, 2292, 2302, 'keo'], [9.4, 5, 2313, 2318, 'keo'], [14.6, 6, 2293, 2300, 'nhan'], [9.4, 5, 2328, 2340, 'keo'], [15, 6, 2328, 2340, 'nhan'], one(2341, 10, 'nhan'), one(2347, 9.6, 'nhan'), [9.6, 3.4, 2354, 2368, 'chuoi'], [13, 6, 2355, 2378, 'xacu'], one(2374, 9.8, 'nhan'), [10.6, 6, 2429, 2441, 'nhan'], [9.4, 3.4, 2444, 2470, 'chuoi'], [13.4, 6, 2456, 2470, 'nhan'], one(2504, 10, 'nhan'), [-9.4, 6, 2432, 2433, 'nhan'], one(2489, -9.6, 'nhan'), one(2492.6, -11, 'xoai'), [-9.8, 5.4, 2529, 2543, 'nhan'], [-9, 4, 2546, 2555, 'nhan'], one(2575, -9.4, 'xacu'), one(2587.6, -9.8, 'xacu'), one(2590.8, -7, 'bang'), one(2606, -8.6, 'xacu'), one(2613, -9, 'nhan'), one(2583.4, 10.6, 'nhan'), [10.4, 5.4, 2599, 2619, 'tung'], [16, 6, 2600, 2619, 'nhan']] },
  palms: [],
});
