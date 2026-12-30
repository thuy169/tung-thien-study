// Nameless road from north to south that ends at the market of the village (dot-6/tim-v02.json), metres 1828-1938 of 1959, both sides. Google has no picture of the road itself before 1840: only two places on side lanes, looked at in Street View
// (April and February 2026); no picture is copied. All s here are metres of the WHOLE road, M() turns them into metres of this file. e = metres to the side, + = left (east), - = right (west).
// Lanes that are not on the map are left open: left 1837.6-1842, right 1834.6-1839.6. Not seen: 1862-1905 (nothing is written there). A last 1 = seen from far, the look is a guess.
import { wall, fence } from '../survey-kit.mjs';
const O = 1799.42, M = (r, n = 1) => r.map((v, i) => i < n ? +(v - O).toFixed(2) : v), all = (l, n) => l.map(r => M(r, n));
const gate = (a, b, e, { post, h = 2.4, leaf }) => [...[a, b].map(s => [s, e, 0.28, 0.28, 0, h, post, 1]), ...fence('gate', a + 0.28, b - 0.28, e, { h: 2.1, col: leaf })];
export default {
  name: 'Đường ra chợ Vĩnh Phú', len: 160.08, reach: 30,
  line: [[21.165707,105.499925],[21.165334,105.499904],[21.164268,105.499784]],
  zone: all([[1826, 1862, 3.4, 20], [1839, 1862, -20, -3.4], [1906, 1940, 3.4, 17], [1910, 1952, -20, -3.4]], 2),
  drop: [],
  pave: [],
  rows: [
    // left (east): sheet shed at the mouth of the lane, old house with a brown tile roof, lean-to shops
    { e: 5.4, d: 7, list: all([[1829, 1836.8, 1, '#8fa396', ['g', '#4f8a64'], ['a', '#8a3f5a'], 'n', -1, 0]], 2) },
    { e: 5.2, d: 13, list: all([[1845.6, 1850.4, 1, '#a8a49a', ['t', '#7a5444'], 'h', 'n', -1, 0, { flank: 'w' }], [1850.8, 1855, 1, '#7a9a84', ['m', '#5f8a6c'], 'o', 'n', -1, ['p', '#5f8a6c', 1.4]], [1855.3, 1859, 1, '#7a9a84', ['m', '#5f8a6c'], 'o', 'n', -1, ['p', '#5f8a6c', 1.4]]], 2) },
    { e: 5, d: 10, list: all([[1908.6, 1916, 1, '#7a9a84', ['m', '#4f8a64'], 's', 'n', -1, 0, 1], [1916.6, 1924, 1, '#cfc8b8', ['m', '#8f8a84'], 'o', 'n', -1, ['p', '#7a4a8a', 1.6]], [1924.4, 1930, 1, '#cfc8b8', ['m', '#8f8a84'], 'o', 'n', ['QUÁN ĂN', 0.8, '#e8862a', '#fff'], 0], [1930.4, 1938.6, 3, '#dcd4c0', 'f', 'g', 'b', -1, 0, { rail: 'posts' }]], 2) },
    // right (west): tall house with a red tile roof behind sheet lean-to; at the end a house behind trees
    { e: -5, d: 5, list: all([[1846.4, 1857.6, 1, '#7a9a84', ['m', '#4f8a64'], 'o', 'n', -1, 0]], 2) },
    { e: -10.4, d: 9, list: all([[1846.6, 1857.4, 3, '#e8e6de', ['a', '#a8503e'], 'n', ['b', '#7a4a38'], -1, 0]], 2) },
    { e: -10, d: 9, list: all([[1938, 1950, 2, '#dcd6c8', ['h', '#a8503e'], 'd', 'w', -1, 0, 1]], 2) },
    { e: -6, d: 8, list: all([[1912, 1920, 1, '#c4bca8', ['m', '#8a8f8c'], 's', 'n', -1, 0, 1]], 2) },
  ],
  known: [],
  boxes: all([
    ...gate(1840, 1843.4, -5, { post: '#a8a49a', h: 2.5, leaf: '#5a5f64' }), [1841.7, -5, 2.2, 0.7, 2.5, 2.7, '#8f8a80', 0], ...wall(1843.8, 1846, -5, 2, '#a8a49a', '#8a857a'),
    ...wall(1926, 1944, -5.2, 1.8, '#e2d6b4', '#ecebe6'), ...gate(1944.6, 1948, -5.2, { post: '#d8ccb0', h: 2.6, leaf: '#5a5f64' }), [1946.3, -5.2, 2.4, 0.8, 2.6, 2.9, '#a8483c', 0],
  ]),
  trees: { size: 1, gaps: [], rows: [] },
  plants: all([[1844.6, 4.4, 'buitron', 0.7], [1860.6, 5, 'nhan', 0.7], [1928, -7.4, 'nhan', 0.8], [1934, -7.6, 'xoai', 0.8], [1941, -7.4, 'nhan', 0.7]]),
  palms: [],
  clear: [],
};
