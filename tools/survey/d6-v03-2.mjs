// The new road along the dyke east of Phố Lê Lợi, its southern half (dot-6/tim-v03.json), metres 1862-2850 of the whole road: open road, guard rail on the right, gardens and wet fields below it. Noted by eye in Street View (Google car, January 2026),
// one place every 100 to 200 m; no picture is copied. All s here are metres of the WHOLE road, M() turns them into metres of this file. e = metres to the side, + = left (river side), - = right (town side).
// No rail between 1292 and 1862: there the lane below the road lies on the map as close as the rail would. The houses at 1970-2020 and 2240-2280 stand below the road behind trees, too hidden to be described: they stay as the map has them.
const O = 1811.8, M = (r, n = 1) => r.map((v, i) => i < n ? +(v - O).toFixed(2) : v), all = (l, n) => l.map(r => M(r, n));
/** Guard rail in pieces of 10 m: one steel band and one post each, so that it follows the bends. */
const rail = (a, b, e = -3.95) => { const n = Math.max(1, Math.round((b - a) / 10)), l = (b - a) / n; return Array.from({ length: n }, (_, i) => [[a + l * (i + 0.5), e, +(l / 2 + 0.06).toFixed(2), 0.05, 0.42, 0.74, '#b0b4b4', 1], [a + l * i + 0.1, e - 0.08, 0.06, 0.06, 0, 0.72, '#8f9498', 0]]).flat(); };
export default {
  name: 'Đường đê mới', len: 1060.34, reach: 30,
  line: [[21.151327,105.522032],[21.151296,105.522414],[21.151279,105.522697],[21.151278,105.522972],[21.151306,105.523136],[21.151363,105.523464],[21.15139,105.523615],[21.151418,105.523768],[21.151451,105.524084],[21.151454,105.524232],[21.151443,105.524374],[21.151442,105.524447],[21.151428,105.52452],[21.151393,105.524659],[21.151056,105.525495],[21.150691,105.526266],[21.150611,105.526385],[21.150343,105.526821],[21.149632,105.527829],[21.149094,105.528577],[21.147548,105.530722],[21.147439,105.530894]],
  zone: [],
  drop: [],
  pave: [],
  rows: [],
  known: [],
  boxes: all([...rail(1862, 1978), ...rail(2016, 2264), ...rail(2280, 2850)]),
  trees: { size: 1, gaps: [], rows: [] },
  plants: all([
    [1870, -10.6, 'nhan', 0.9], [1888, -11, 'keo', 0.9], [1906, -10.6, 'nhan', 0.9], [1926, -10.6, 'keo', 0.9], [1946, -10.6, 'xacu', 0.9], [1964, -10, 'nhan', 0.9], [2046, -13, 'nhan', 0.9], [2100, -12, 'nhan', 0.9], [2150, -11, 'xoai', 0.9], [2196, -10.4, 'xacu', 1], [2206, -10.4, 'nhan', 1], [2216, -10.4, 'xacu', 1],
    [2292, -8, 'bui', 1], [2320, -8, 'chuoi', 1], [2350, -8, 'bui', 1], [2380, -8, 'chuoi', 0.9], [2410, -8, 'bui', 1], [2440, -8, 'nhan', 0.8], [2480, -8, 'bui', 1], [2620, -8, 'chuoi', 0.9], [2690, -8, 'bui', 1], [2760, -8, 'keo', 0.8], [2806, -8, 'keo', 1], [2818, -9, 'troila', 1], [2830, -8, 'keo', 1], [2842, -8, 'nhan', 0.9], [2852, -8, 'nhan', 0.8],
  ]),
  palms: [],
  clear: [],
};
