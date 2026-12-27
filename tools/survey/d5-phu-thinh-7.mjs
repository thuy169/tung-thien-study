// Đường Phú Thịnh, metres 2268 to 2477 of the whole street (0 = Chùa Thông end): from the roundabout to the fork where Quốc lộ 32 - Đường Hồ Chí Minh begins (d5-ql32-hcm-1.mjs goes on there).
// Noted by eye in Street View on both sides (Google car, July 2024; south side also May 2026); no picture is copied. Every number below is a metre of the WHOLE street; the helpers take off O.
// e: + = left = south, - = right = north. The fronts stand where the map has its outlines (© OpenStreetMap contributors); these long lots are taken out (drop) and set down again house by house.
// EMPTY, seen: the whole south side (bushes, grass, fields; road edge of bare earth); north 2268-2366 (dense acacias), 2446-2452 (yard with junk behind a concrete wall).
// "đoán" = guessed (last figure 1): north 2409-2412 and the place of the clinic at 2419-2427 (two pictures disagree by 7 m); everything behind the front row.
import { wall, fence, parasol, canopy } from '../survey-kit.mjs';
const O = 2238.2, H = (l) => l.map(([a, b, ...r]) => [+(a - O).toFixed(2), +(b - O).toFixed(2), ...r]), S = (l) => l.map(([s, ...r]) => [+(s - O).toFixed(2), ...r]), cong = (a, b, e, { post, leaf, h = 2.7, w = 0.3 }) => [...fence('gate', a + w, b - w, e, { h: Math.min(2.2, h - 0.3), col: leaf }), ...[a, b].map(s => [s, e, w, w, 0, h, post, 1])], g = (a, b, e, o) => S(cong(a, b, e, o)), f = (k, a, b, e, o) => S(fence(k, a, b, e, o)), cv = (a, b, e0, e1, c, h) => S(canopy(a, b, e0, e1, c, h));
const row = (a, b, st, es, kinds, z) => { const l = []; for (let s = a, i = 0; s <= b; s += st, i++) l.push([+(s + (i * 37 % 10 - 5) * 0.2).toFixed(1), es[i % es.length], kinds[i % kinds.length], +(z * (0.88 + (i * 53 % 10) * 0.03)).toFixed(2)]); return l; };
export default {
  name: 'Đường Phú Thịnh', len: 238.7, reach: 40,
  line: [[21.155059, 105.479717], [21.15512, 105.479442], [21.155135, 105.479153], [21.155172, 105.478869], [21.155259, 105.478597], [21.155395, 105.47835], [21.155576, 105.478136], [21.155769, 105.477934], [21.155978, 105.477751]],
  lanes: [],
  nomed: [2284 - O, 1e4], strips: [[2286 - O, 2369.3 - O, 0.6, 2.6, { shut: 1, head: [1, 0] }], [2369.9 - O, 2470 - O, 0.6, 2.6, { shut: 1, head: [0, 1] }], [2470 - O, 2476.9 - O, 0.3, 2.4, { open: 1 }]],
  drop: [...H([[2376, 2474, -34, -8]])],
  zone: [...H([[2262, 2474, -44, -13], [2262, 2476, 9, 40]])],
  clear: [...H([[2262, 2476, -22, -12.4], [2262, 2476, 9, 24]])],
  pave: [...H([[2384, 2406, -23.8, -13.6], [2406, 2430, -16.4, -11.6], [2430, 2470, -15, -9.6]])],
  rows: [
    { e: -24.2, d: 7, list: H([
      [2384.4, 2393.5, 1, '#c4b49c', ['c', '#7a4a38'], ['a', '#8f8c86'], 'n', ['QUÁN ĂN', 0.9, '#c8281e', '#ffffff', 2.5], '#a83a30'],
      [2393.8, 2405.6, 1, '#b8b0a0', ['c', '#8f8c86'], 'o', 'n', [['SỮA BỘT · BỈM', 1, '#c8281e', '#ffffff', 2.6, 0, 0.6], ['SỮA BỘT · BỈM', 2.2, '#f0c22a', '#c8281e', 0.4, 0.9, 1]], 0, { room: 'goods' }],
    ]) },
    { e: -16.8, d: 13, list: H([
      [2406, 2409, 1, '#b8b2a4', 'f', 'g', 'n', ['CẮT TÓC NAM NỮ', 1, '#24262a', '#ffffff', 2.6], 0, { room: 'salon' }],
      [2409.2, 2412.4, 1, '#d8d0b8', 'f', 'h', 'n', -1, 0, 1],
      [2416.2, 2419.2, 3, '#e8e8e4', ['r', '#a83a30'], ['a', '#8f9296'], 'g', -1, 0],
      [2419.6, 2426.8, 1, '#e4e4de', 'f', 'o', 'n', ['NHÀ THUỐC TÂM AN', 1.2, '#eef0ee', '#c8281e', 2.7], 0, { room: 'clinic' }, 1],
    ]) },
    { e: -30.4, d: 9, list: H([[2420.4, 2426.4, 4, '#dcd4bc', ['h', '#7a4a38'], 'n', 'w', -1, 0]]) },
    { e: -15.4, d: 5, list: H([[2432.8, 2438.8, 1, '#b8b0a0', 'c', 'o', 'n', [['SỮA BỘT · BỈM', 1, '#2a6ab8', '#ffffff', 2.6, 0.1, 0.9], ['SỮA BỘT · BỈM', 2.2, '#e8ecf0', '#2a5aa0', 0.4, 0, 0.08]], 0, { room: 'goods', vine: 1 }]]) },
    { e: -20.6, d: 12, list: H([[2433, 2438.8, 3, '#e2d4b0', ['g', '#7a5a44'], 'n', 'b', -1, 0, { rail: 'glass', pots: 5 }]]) },
    { e: -15.4, d: 10, list: H([
      [2439.4, 2445.6, 1, '#b8b2a4', ['c', '#3a4a6a'], 'o', 'n', ['HÀNG TIÊU DÙNG', 0.9, '#2a5aa0', '#ffffff', 2.6], 0, { room: 'goods' }],
      [2453.4, 2458.2, 1, '#c4bca8', 'c', 'o', 'n', ['ĐẠI LÝ TẠP HÓA', 1.1, '#eeeee8', '#c8281e', 2.7], '#b8bcbc', { room: 'goods' }],
      [2459, 2465, 1, '#c8ccd0', 'c', 'o', 'n', ['SƠN NƯỚC', 1.3, '#2a5ab0', '#ffffff', 2.8], 0, { room: 'goods' }],
      [2465.3, 2470.2, 1, '#c4bca8', ['c', '#8f8c86'], ['c', '#8f9296'], 'n', -1, 0],
    ]) },
    { e: -27, d: 9, list: H([[2439.6, 2445.4, 3, '#a4a49e', ['g', '#8a8a86'], 'n', 'w', -1, 0], [2459.2, 2464.8, 2, '#dcc478', 'f', 'n', 'w', -1, 0]]) },
  ],
  known: [],
  boxes: [
    ...S([[2473.6, 0.4, 3.2, 1.6, 0, 0.055, '#7f796f', 0]]),      // asphalt of the opening in the strip
    // north: dark sheet fence and the stall with two parasols, checked pillars, stalls under the big trees
    ...f('site', 2368, 2376, -20, { h: 2.2, col: '#5a605c' }), ...cv(2377, 2383.4, -24, -19.6, '#8f8c86', 2.5), ...S(parasol(2378.8, -17, '#c8322c')), ...S(parasol(2381.8, -17.2, '#3a6aa8')), ...S([[2380.4, -21.6, 2, 0.45, 0, 0.85, '#b8a888', 1]]),
    ...S([2384.5, 2388.9, 2393.4].flatMap(s => [0, 1, 2, 3, 4].map(k => [s, -23.95, 0.18, 0.18, k * 0.5, k * 0.5 + 0.5, k % 2 ? '#e8e6e0' : '#c8322c', 0]))), ...S(parasol(2397, -20.6, '#c8322c', '#f0c22a')), ...S(parasol(2402, -20.4, '#c8322c', '#f0c22a')), ...cv(2412.8, 2415.8, -19.6, -15.6, '#3a6aa8', 2.4),
    // north: yellow-green iron gate before a blue sheet roof, yard with a concrete wall, old iron things in front
    ...g(2427.3, 2431.9, -15.6, { post: '#d8cfae', open: false, leaf: '#a4a848', h: 2.5, w: 0.2 }), ...cv(2427.4, 2432, -25, -17.6, '#3a6aa8', 3), ...f('blocks', 2446, 2453, -25, { h: 2 }), ...S([[2447.4, -17.4, 0.8, 0.6, 0, 1, '#6a5a4c', 2], [2449.4, -18, 1, 0.7, 0, 1.3, '#7f8284', 2], [2451.2, -17, 0.6, 0.5, 0, 0.8, '#8a4a38', 2]]),
    // south: blue notice sign and a concrete box at the edge of the road
    ...S([[2399, 10.6, 0.05, 0.05, 0, 2.2, '#a8aaa8', 1], [2401, 10.6, 0.05, 0.05, 0, 2.2, '#a8aaa8', 1], [2400, 10.6, 1.2, 0.04, 1.1, 2.3, '#2a5ab0', 0], [2404.4, 10.8, 0.9, 0.5, 0, 0.9, '#a8a69e', 1]]),
  ],
  fence: [], trees: { size: 1, rows: [], gaps: [] },
  plants: S([
    ...row(2288, 2366, 3.4, [-20.9, -23.4, -26.4], ['keo'], 1.35), ...row(2262, 2366, 5.6, [-31, -34.6], ['keo'], 1.3).filter(([s, e]) => Math.hypot(s - 2261, e + 31) > 1.5),
    [2380.4, -15.2, 'xacu', 1.4], [2386.6, -15.8, 'xacu', 1.5], [2392.4, -15.3, 'sau', 1.3], [2398, -14.8, 'xacu', 1.5], [2404, -14, 'xacu', 1.4], [2414.2, -13.6, 'phuong', 1.3], [2431.6, -13, 'sau', 1.2], [2436, -13.8, 'giay', 1.2], [2451, -13, 'sau', 1.1], [2455, -12.8, 'sau', 1.1], [2460, -12.6, 'sau', 1.1], [2470, -12.4, 'sau', 1.1],
    ...row(2264, 2318, 6, [13.4, 15.6, 14.4], ['bui', 'buicat', 'co', 'buitron'], 1), ...row(2340, 2364, 6, [12.6, 14], ['bui', 'co'], 1), ...row(2446, 2474, 5, [12.6, 14.4, 13.4], ['bui', 'co', 'buicat'], 1),
  ]),
  palms: S([[2292, 0.6], [2318, 0.6], [2344, 0.6], [2370, 0.6], [2396, 0.6], [2422, 0.6], [2448, 0.6]]),
  poles: [[S([[2372, -18.4], [2408.6, -13.6], [2441, -12.8], [2475, -13.4]]), { h: 8.4 }]],
};
