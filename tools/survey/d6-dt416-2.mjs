// Đường tỉnh 416, metres 1965-2612 of the whole road (dot-6/tim-dt416.json): open fields, then the first houses of the village from 2262. Both sides, noted by eye in Street View
// (Google car, May 2026; the place at 2488 only May 2023), one place every 80 m in the fields, every 25 m between the houses; no picture is copied. Places from the mapped outlines and sight lines, good to about 3 m.
// All s here are metres of the WHOLE road; whole() at the end turns them into metres of this file. e = metres to the side, + = left (south-east), - = right (north-west).
// Left: shrubs and rice; sheds with red roofs 2264-2284, dark shops 2286-2310, gate with blue posts 2316, blue house 2329, red sheet shed 2354, trees, cream house 2388, gates and gardens, porch house 2449, tarpaulin shed 2476, brown doors 2495-2506, cream, pale green and white low shops 2522-2577, lane 2586.
// Right: hedge and rice; building yard 2280-2312 (the mapped house is gone), white gate and yellow house 2318-2334, garages 2345-2352, green shutter 2352-2364, brick wall 2369-2386, big trees, green workshop 2415-2436, gate house with tiles 2470, white villas 2476-2516, red porch 2521-2533, then trees and an empty green.
// EMPTY on purpose: both sides 1965-2262; right 2264-2316 and 2535-2612. A last 1 = mostly hidden by trees, the look is a guess.
import { wall, gate, rails } from '../survey-kit.mjs';
const O = 1952.3, whole = (V) => { const m = (r, n) => r.map((v, i) => i < n ? +(v - O).toFixed(2) : v), t = (k, n) => (V[k] || []).map(r => m(r, n)); return { ...V, len: +(V.len - O).toFixed(2), zone: t('zone', 2), drop: t('drop', 2), pave: t('pave', 2), clear: t('clear', 2), known: t('known', 1), boxes: t('boxes', 1), rows: V.rows.map(r => ({ ...r, list: r.list.map(h => m(h, 2)) })), trees: { ...V.trees, rows: V.trees.rows.map(([e, st, a, b, k]) => [e, st, +(a - O).toFixed(2), +(b - O).toFixed(2), k]) } }; };
const one = (s, e, kind) => [e, 1, s + 1.25, s + 1.25, kind], stone = (s, e) => [[s, e, 0.13, 0.1, 0, 0.55, '#eceae4', 1], [s, e, 0.13, 0.1, 0.55, 0.75, '#c2383a', 0]];
export default whole({
  name: 'Đường tỉnh 416', len: 2612, reach: 45,
  line: [[21.1044262,105.4797014],[21.1036585,105.4793972],[21.1021427,105.4786783],[21.1019239,105.4785075],[21.1017544,105.4783157],[21.1016527,105.4781647],[21.101413,105.4778785],[21.1009286,105.4772758],[21.1006005,105.4768301],[21.1000263,105.4763963],[21.0997823,105.4762113],[21.0993257,105.475852]],
  zone: [[1965, 2262, -45, -4], [1965, 2262, 4, 45], [2262, 2612, 4, 30], [2262, 2535, -30, -4], [2535, 2612, -45, -4]],
  drop: [[2278, 2300, -36, -4]],
  pave: [[2264, 2316, 4.6, 9.6], [2318, 2330, -7, -4.6], [2344, 2364, -8, -4.6], [2412, 2440, 4.6, 8], [2413, 2437, -6.4, -4.6], [2468, 2532, -7.8, -4.6], [2494, 2578, 4.6, 7]],
  rows: [
    // left: dark little shops under one roof; porch house, shed with a green tarpaulin, low house with brown folding doors
    { e: 10.8, d: 5, list: [[2285.8, 2291.8, 1, '#8f7f6c', ['m', '#8a4a3c'], 'o', 'n', [8, 0.7, '#3a3632', '#e8d8a0'], 0]] },
    { e: 6.8, d: 6, list: [[2354.6, 2363.4, 1, '#8f3230', ['m', '#8a3a34'], ['s', '#8f3230'], 'n', -1, 0]] },
    { e: 10, d: 5, list: [[2449.6, 2457.4, 1, '#a9a08c', ['t', '#6f6258'], ['a', '#7a7466'], 'n', -1, ['p', '#8a8478', 2]]] },
    { e: 10, d: 5.4, list: [[2475.6, 2483.6, 1, '#9a8f7c', ['m', '#8a5a48'], 'e', 'n', -1, ['p', '#3f8a5a', 2]], [2495, 2501, 1, '#dccfa8', ['m', '#8a6a58'], ['a', '#5a4030'], 'n', -1, 0], [2501.4, 2506, 1, '#c9bc9c', ['m', '#8a6a58'], ['a', '#6a5040'], 'n', -1, 0]] },
    // outlines that come from the footprints of 2024, not from the map: written as rows
    { e: 20.3, d: 15.2, list: [[2263, 2269.3, 2, '#ddd6c8', 'f', 'd', 'w', -1, 0, 1]] },
    { e: 19.4, d: 16, list: [[2286.1, 2291.8, 2, '#e0d2b4', ['t', '#a8483c'], 'd', ['b', '#a86a4a'], -1, 0]] },
    { e: 17.9, d: 14.1, list: [[2325.6, 2336.5, 3, '#b4b8ba', 'f', 'd', ['b', '#8a9094'], -1, 0]] },
    { e: 8.1, d: 4.5, list: [[2329.8, 2337.7, 1, '#a9bcc6', 'm', ['w', '#4f86b4'], 'n', -1, ['p', '#7f8a90', 1.6]]] },
    { e: 9, d: 8.6, list: [[2381.2, 2391.4, 1, '#b0a48c', ['t', '#7a5a4a'], 'h', 'n', -1, 0]] },
    { e: 20.1, d: 6.3, list: [[2379.7, 2390, 2, '#d8cdb6', 't', 'd', 'w', -1, 0, 1]] },
    { e: 20.3, d: 5.5, list: [[2390.7, 2395.7, 1, '#e0cf9a', ['m', '#7a6a5a'], ['w', '#5a5048'], 'n', -1, 0]] },
    { e: 35.4, d: 7.1, list: [[2456.2, 2462.1, 2, '#d8d0bc', 't', 'd', 'w', -1, 0, 1]] },
    { e: 6, d: 6.8, list: [[2586.8, 2592.1, 1, '#6f7a7c', ['m', '#5f6a6c'], 'e', 'n', -1, 0]] },
    { e: 16.6, d: 7.1, list: [[2585.1, 2592.2, 2, '#d8d0be', 'f', 'd', 'w', -1, 0, 1]] },
    { e: 11.9, d: 5.8, list: [[2596.5, 2603, 1, '#c9b48c', ['m', '#b86a3c'], 'o', 'n', [41, 0.7, '#d8922f', '#fff2d0'], 0]] },
    { e: -9.1, d: 8.3, list: [[2347, 2351.5, 1, '#d2d0c8', ['m', '#7f8486'], ['f', '#dcdcd6'], 'n', -1, 0]] },
    { e: -7.8, d: 7.5, list: [[2406.5, 2412.3, 1, '#9a8f80', ['m', '#8a8f8c'], 'e', 'n', -1, 0]] },
    { e: -12.9, d: 11.4, list: [[2436.2, 2441.6, 2, '#d8d4ca', 'f', 'd', 'w', -1, 0, 1]] },
    { e: -5.1, d: 4.7, list: [[2464.5, 2472.2, 1, '#e0b8a2', ['t', '#b0463a'], ['w', '#8a5a3c'], 'n', -1, 0]] },
  ],
  known: [
    // left
    [2274, 1, 1, '#a8443c', ['m', '#b03c38'], ['o', '#a8443c'], 'n', -1, ['p', '#b04038', 3]], [2276, 1, 3, '#e4d6d2', 'f', 'd', ['b', '#b8605a'], -1, 0, { hut: 1 }],
    [2297, 1, 1, '#a89a88', ['m', '#6f6a62'], 'o', 'n', [119, 0.6, '#c23a34', '#f0e0b0'], 0], [2302, 1, 1, '#8f9a98', ['m', '#6f6a62'], ['g', '#4a4f52'], 'n', -1, 0], [2307.5, 1, 2, '#d8cfc0', 'f', ['a', '#6f6a62'], 'w', -1, 0, 1],
    [2312.5, 1, 2, '#cfcac0', 't', 'd', 'w', -1, 0, 1], [2319.5, 1, 2, '#d6d2c8', 'f', 'd', 'w', -1, 0, 1],
    [2363, 1, 2, '#d2c8b4', 't', 'd', 'w', -1, 0, 1],
    [2408.5, 1, 1, '#d8ccaa', ['t', '#a0543f'], 'h', 'n', -1, 0], [2440, 1, 2, '#e0dccf', 'f', 'd', 'w', -1, 0, 1], [2447.5, 1, 1, '#dfe6df', ['m', '#4f9a84'], 'o', 'n', [119, 0.8, '#c8322c', '#f4e6b0'], 0], [2466, 1, 2, '#cfc8ba', 'f', 'd', 'w', -1, 0, 1], [2472, 1, 2, '#dcd4c2', 't', 'd', 'w', -1, 0, 1],
    [2497, 1, 2, '#d8d0c0', 'f', 'd', 'w', -1, 0, 1], [2501, 1, 2, '#ded8ca', 'f', 'd', 'w', -1, 0, 1], [2511, 1, 1, '#d8caa2', ['m', '#7a4a3c'], ['a', '#6a4a38'], 'n', -1, 0], [2525, 1, 2, '#ddd6c6', 'f', 'd', 'w', -1, 0, 1], [2527.5, 1, 1, '#dcd2bc', ['m', '#4f7f9a'], ['a', '#6a7a78'], 'n', -1, 0], [2538.5, 1, 1, '#d8ccaa', ['m', '#7f8a88'], ['d', '#3f7ab0'], 'n', -1, 0],
    [2552, 1, 1, '#b6dcd0', ['m', '#a8443a'], ['x', '#a8927a'], 'n', -1, 0], [2562.5, 1, 1, '#b6dcd0', ['m', '#a8443a'], ['a', '#7a5a48'], 'n', -1, 0], [2560, 1, 2, '#dcd4c4', 'f', 'd', 'w', -1, 0, 1],
    [2573.5, 1, 2, '#dfe0dc', 'f', ['f', '#e4e4e0'], ['b', '#8a8478'], [117, 1.4, '#e6e8ea', '#3a4a5a'], 0],
    // right
    [2322, -1, 2, '#ead9a4', 'f', 'd', ['w', '#8a5a48'], -1, 0, { flank: ['w', '#ead9a4'] }], [2325.5, -1, 2, '#e4d6ac', 'f', 'd', 'w', -1, 0, 1], [2331, -1, 2, '#dfe0dc', 'f', 'd', ['b', '#a8a49a'], -1, 0], [2336.5, -1, 1, '#c9beae', ['m', '#a8403a'], ['d', '#6a5a4a'], 'n', -1, 0],
    [2343, -1, 1, '#d6d4cc', ['m', '#8a8f90'], ['f', '#e2e2dc'], 'n', -1, 0], [2359, -1, 1, '#7f8a84', ['m', '#5a5f60'], ['x', '#4a8a78'], 'n', -1, ['p', '#6a5a50', 1.6]], [2365, -1, 1, '#6f6a60', ['m', '#5a5650'], 'e', 'n', -1, 0],
    [2392, -1, 2, '#d8d2c4', 'f', 'd', 'w', -1, 0, 1], [2397.5, -1, 2, '#cfc8ba', 't', 'd', 'w', -1, 0, 1], [2414.5, -1, 3, '#e6cfc4', 'f', ['f', '#dcdcd8'], ['b', '#c9b0a4'], [117, 2.2, '#2456a8', '#f4f0d0'], 0],
    [2428, -1, 1, '#5f8f78', ['m', '#3f8a68'], 'e', 'n', -1, 0, { h: [4.8, 3.2] }], [2447, -1, 1, '#d2c8b0', ['m', '#6a4a3a'], 'd', 'n', -1, ['p', '#6a4438', 1.4]], [2456, -1, 3, '#e8e8e4', 'f', 'd', ['b', '#c06a50'], -1, 0],
    [2476, -1, 3, '#ece8e0', ['g', '#b0463c'], 'd', ['b', '#b8a894'], -1, 0], [2493.5, -1, 3, '#eceae4', ['g', '#b0463c'], ['a', '#8a8f8c'], ['b', '#c9b8a4'], -1, 0, { flank: ['w', '#eceae4'] }], [2497.5, -1, 3, '#e8e2d6', ['g', '#a8483c'], 'o', ['b', '#a8987f'], [41, 1.1, '#e6e0d0', '#c8302a'], 0], [2501, -1, 3, '#ece6dc', ['g', '#b0463c'], 'd', ['b', '#c9b8a4'], -1, 0],
    [2510, -1, 2, '#d8d0be', 'f', ['a', '#7a7a70'], ['b', '#8a8478'], -1, 0], [2521, -1, 2, '#d2bfa0', 'f', ['w', '#7a4a34'], ['b', '#a8604a'], -1, ['p', '#b0463c', 2]], [2525.5, -1, 1, '#a87458', ['m', '#b0483c'], ['w', '#7a4a34'], 'n', -1, ['p', '#b0463c', 2]], [2530.5, -1, 1, '#a89478', ['m', '#8a5a48'], ['a', '#7a5a44'], 'n', -1, 0],
  ],
  boxes: [
    // red and white stones along the fields
    ...[1998, 2050, 2082, 2120, 2166, 2236].flatMap(s => stone(s, -5.2)), ...[1976, 2030, 2076, 2160, 2215].flatMap(s => stone(s, 5.2)),
    [1994, 5.8, 0.05, 0.05, 0, 2.2, '#8f9498', 0], [1994, 5.8, 0.42, 0.04, 1.7, 2.5, '#2f62b0', 0],
    // left: gate with pale blue posts and brown leaves; blue plate; garden walls, white balusters, gate pillars
    [2316, 8.4, 0.3, 0.3, 0, 2.7, '#7fa4d6', 1], [2322.4, 8.4, 0.3, 0.3, 0, 2.7, '#7fa4d6', 1], [2319.2, 8.4, 2.9, 0.04, 0.1, 2.2, '#7a5f4a', 1], [2351, 6.8, 0.5, 0.05, 1.5, 2.1, '#2f5fb8', 0], [2351, 6.8, 0.04, 0.04, 0, 1.5, '#8f9498', 0],
    ...wall(2366, 2379, 7.6, 1.3, '#8f8778', '#7a7064'), [2401, 8.6, 0.3, 0.3, 0, 2.5, '#cbbf9f', 1], [2406.4, 8.6, 0.3, 0.3, 0, 2.5, '#cbbf9f', 1], [2403.7, 8.6, 2.4, 0.04, 0.1, 2.1, '#5a5048', 1], ...rails(2407, 2413.4, 8.6, { step: 4.4, gap: 1.1, post: '#d8d2c2', plinth: '#cfc8b4', h: 1.6 }), ...rails(2416, 2438, 9.4, { step: 4.4, gap: 1.1, post: '#e4e2da', plinth: '#d8d6cc', bar: '#eceae4', h: 1.4, ph: 0.4 }),
    // right: dark earth and concrete kerb of the building yard, pink wall, white gate between ochre pillars, brick wall
    [2295, -12, 4.4, 3.4, 0, 0.8, '#5a5048', 2], [2285, -14, 3.4, 2.4, 0, 0.6, '#6a5c50', 2], [2288, -6.6, 7, 0.14, 0, 0.35, '#c9c4b8', 1], ...wall(2312.6, 2317.4, -7.2, 1.7, '#dcb8a8', '#b08a78'), ...gate(2317.8, 2323.4, -7.2, { post: '#d8b468', h: 2.6, leaf: '#eceae6', open: false }),
    ...wall(2369.4, 2387, -7, 1.8, '#a5583f', '#8a4a38'), ...wall(2400, 2405.4, -7, 1.7, '#a8948a', '#7a6a60'), ...wall(2440.4, 2444, -6.6, 1.6, '#ded8c6', '#b0a894'), ...wall(2453.4, 2463.4, -6.8, 1.3, '#e2ddcc', '#b8b09c'), ...rails(2483, 2490.6, -8, { step: 4.4, gap: 1.1, post: '#e0d2ba', plinth: '#d8ccb4', h: 1.7 }),
    // eatery board on legs, white kerb and two boards at the empty green
    [2494, -6.4, 1.5, 0.06, 0.9, 2.9, '#e8e0cc', 0], [2494, -6.33, 1.3, 0.02, 1.4, 2.4, '#c8322c', 0], [2492.8, -6.4, 0.05, 0.05, 0, 0.9, '#8f9498', 0], [2495.2, -6.4, 0.05, 0.05, 0, 0.9, '#8f9498', 0],
    [2574, -5.8, 7, 0.2, 0, 0.45, '#e4e2da', 1], [2569, -7.4, 2.2, 0.06, 1.2, 2.9, '#2f5aa8', 0], [2567, -7.4, 0.05, 0.05, 0, 1.2, '#8f9498', 0], [2571, -7.4, 0.05, 0.05, 0, 1.2, '#8f9498', 0],
  ],
  trees: { size: 1, gaps: [], rows: [
    // young trees and shrubs before the village, both sides
    [6.6, 4.6, 2206, 2262, 'keo'], [-6.6, 4.2, 2206, 2280, 'keo'], [7.6, 9, 1970, 2180, 'bui'], [-6.4, 7, 1968, 2202, 'buihoa'], [9, 21, 1990, 2150, 'keo'],
    one(2264, 7, 'xacu'), one(2268, 9, 'xoai'), one(2292, 7.2, 'xacu'), one(2300, 7.4, 'xacu'), one(2311, 7.4, 'bang'), one(2325, 7, 'xacu'), one(2339, 7, 'xacu'), one(2347, 10, 'nhan'), one(2366, 6.6, 'nhan'), one(2372, 7, 'xacu'), one(2379, 7, 'xacu'), one(2396, 7, 'xacu'), one(2400, 8, 'nhan'), one(2413, 7.2, 'xacu'), one(2422, 7.4, 'xacu'), one(2432, 7.6, 'sau'), one(2446, 7.4, 'xacu'), one(2460, 7, 'nhan'), one(2468, 7.2, 'xacu'), one(2474, 7.4, 'nhan'), one(2486, 7, 'xacu'), one(2492, 7.2, 'xoai'), one(2509, 7, 'nhan'), one(2519, 6.8, 'xacu'), one(2532, 6.4, 'nhan'), one(2541, 6.2, 'xoai'), one(2549, 5.6, 'bang'), one(2563, 5.8, 'xoai'), one(2571, 6, 'nhan'), one(2579, 5.8, 'xacu'), one(2597, 8, 'nhan'),
    one(2328, -6, 'nhan'), one(2334, -5.8, 'bui'), one(2340, -6.6, 'xoai'), one(2347, -5.6, 'xacu'), one(2371, -6, 'nhan'), one(2377, -5.8, 'xoai'), one(2384, -6, 'xacu'), one(2390, -6.6, 'xacu'), one(2399, -5.8, 'xoai'), one(2404, -5.8, 'xacu'), one(2437, -5.8, 'nhan'), one(2443, -5.8, 'xacu'), one(2453, -5.8, 'xacu'), one(2458, -5.8, 'xoai'), one(2465, -5.8, 'phuong'), one(2484, -6.6, 'nhan'), one(2488, -6.8, 'chuoi'), one(2504, -6.4, 'bang'), one(2516, -6.6, 'nhan'),
    one(2536, -8, 'xacu'), one(2544, -12, 'keo'), one(2547, -9, 'xacu'), one(2553, -11, 'xacu'), one(2560, -9, 'keo'), one(2582, -8, 'nhan'), one(2590, -9, 'xoai'), one(2607, -11, 'chuoi'), one(2608, -8, 'nhan'), [-9.4, 6, 2564, 2594, 'bui'],
  ] },
  palms: [],
  clear: [[2264, 2612, 4.4, 10], [2310, 2536, -8, -4.4]],
});
