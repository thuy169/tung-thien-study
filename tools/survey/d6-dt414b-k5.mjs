// Đường tỉnh 414B, metres 1765-2490 from the junction with ĐT413: open country. Noted by eye in Street View (Google car, May 2026 to the fork at 2117, July 2024 behind it), one place every 85 m; no picture is copied.
// line = the street as d6-dt414b-k0-tim.mjs lays it. All s here are metres from the junction; whole() turns them into metres of this file. e: + = left (south), - = right (north).
// Left: white picket fence with young trees to 1782, shrubs, big trees with a brick wall 1932-1950, thicket to 2350, then fields; guard rail 2455-2486.
// Right: old white wall with iron rails 1768-1806 and solar panels behind it, shrubs, concrete forecourt with a white gate and low houses with red roofs 1956-1990, sandy yard with a hut under blue sheet 2042-2056, woods to 2425, open ground.
// EMPTY on purpose: left everything but the walls; right 1765-1955 and 2090-2490. A last 1 = the look is a guess (behind trees).
import { wall, gate, rails, brickWall } from '../survey-kit.mjs';
const O = 1757.58, whole = (V) => { const m = (r, n) => r.map((v, i) => i < n ? +(v - O).toFixed(2) : v), t = (k, n) => (V[k] || []).map(r => m(r, n)); return { ...V, len: +(V.len - O).toFixed(2), zone: t('zone', 2), drop: t('drop', 2), pave: t('pave', 2), clear: t('clear', 2), known: t('known', 1), boxes: t('boxes', 1), plants: t('plants', 1), rows: V.rows.map(r => ({ ...r, list: r.list.map(h => m(h, 2)) })) }; };
const row = (a, b, step, e, kind, size) => { const o = []; for (let s = a; s <= b; s += step) o.push([s, e, kind, size]); return o; };
const W = '#e6e8e8', white = (a, b, e) => [[(a + b) / 2, e, (b - a) / 2, 0.04, 0.35, 0.5, W, 1], [(a + b) / 2, e, (b - a) / 2, 0.04, 0.95, 1.08, W, 0], ...Array.from({ length: Math.floor((b - a) / 1.2) + 1 }, (_, i) => [+(a + i * 1.2).toFixed(1), e, 0.16, 0.03, 0.05, 1.3, W, 0])];
export default whole({
  name: 'Đường tỉnh 414B', len: 2631.03, reach: 60,
  line: [[21.1295319,105.4260908],[21.1294408,105.4260384],[21.1294111,105.4260224],[21.1288534,105.4256933],[21.1287092,105.4256255],[21.1281358,105.4253152],[21.1280156,105.4252595],[21.1279401,105.4252225],[21.1273554,105.4249213],[21.1271822,105.4248316],[21.1269811,105.4247282],[21.1267949,105.4246483],[21.1266821,105.4245938],[21.1266228,105.4245671],[21.1266206,105.4244564],[21.1265888,105.4243139],[21.1265625,105.424176],[21.1265315,105.4238706],[21.1265286,105.4237629],[21.1265231,105.4235867],[21.1265387,105.4232276],[21.126559,105.4229857],[21.1265917,105.4225472],[21.1266241,105.4221896],[21.1266864,105.4213639],[21.1266969,105.4212856],[21.1265406,105.421086],[21.1256757,105.4200407]],
  zone: [[1765, 2490, 4, 45], [1765, 2490, -60, -4]],
  drop: [],
  pave: [[1956, 1990, -14, -4], [2036, 2062, -12, -4]],
  rows: [
    // outlines that come from the footprints of 2024, not from the map: written as rows
    { e: -32.2, d: 4.9, list: [[1961.7,1965.1,1,"#dcd6c8",["m","#a5463a"],"h","n",-1,0]] },
    { e: -43.5, d: 5.8, list: [[1978.3,1984.2,1,"#dcd6c8",["m","#8f938f"],"n","n",-1,0,1]] },
    { e: -46.7, d: 9.8, list: [[2014.4,2022.5,1,"#d8d4c8",["m","#8f938f"],"n","n",-1,0,1]] },
    { e: -38.0, d: 10.6, list: [[2024.9,2036.4,1,"#d8d0be","m","h","n",-1,0,1]] },
    { e: -34.8, d: 11.0, list: [[2042.1,2053.9,1,"#d8d0be","t","h","n",-1,0,1]] },
    { e: -23.7, d: 7.5, list: [[2048.2,2054.6,1,"#d8d0be","m","h","n",-1,0,1]] },
    { e: -23.0, d: 8.6, list: [[2059.6,2067.8,1,"#d8d0be","m","h","n",-1,0,1]] },
    { e: -17.8, d: 5.6, list: [[2080.9,2086.6,1,"#d8d0be","m","h","n",-1,0,1]] },
    { e: 19.9, d: 10.9, list: [[2006.1,2016,1,"#d8d0be","t","h","n",-1,0,1]] },{ e: -13, d: 5, list: [[2043, 2050, 1, '#3f5f9a', ['m', '#3f6aa8'], 'e', 'n', -1, 0], [2050.4, 2055.6, 1, '#b8a88c', ['m', '#8a8478'], 'o', 'n', -1, 0]] }, { e: -21, d: 7, list: [[1968, 1978, 1, '#e4dfd0', ['h', '#a5463a'], 'h', 'n', -1, 0]] }],
  known: [[2003.6,-1,1,"#d8d4c8",["m","#8f938f"],"n","n",-1,0,1]],
  boxes: [
    ...white(1766, 1782, 11),
    ...wall(1768, 1806, -6.6, 1.3, '#dcd8cc', '#b8b2a4'), ...Array.from({ length: 13 }, (_, i) => [1769 + i * 3, -6.6, 0.05, 0.05, 1.3, 2.5, '#7f8a6c', 0]), [1787, -6.6, 19, 0.02, 1.75, 1.8, '#7f8a6c', 0], [1787, -6.6, 19, 0.02, 2.35, 2.4, '#7f8a6c', 0],
    // dark solar panels in rows on the slope behind the wall
    ...[-24, -31, -38].flatMap((e, i) => [1775, 1797, 1819, 1841].map(s => [s, e, 10, 2, 1.5 + i * 0.7, 1.65 + i * 0.7, '#2f3a48', 0])),
    // concrete poles on their own, billboard at the fork
    ...brickWall(1932, 1950, 9.6, { h: 1.5 }), ...gate(1966, 1973, -14.6, { post: '#e4e2da', h: 2.8, leaf: '#c8ccce', open: true }), ...wall(1957, 1965.4, -14.6, 1.4, '#e4e2da', '#cfccc4'), ...wall(1973.6, 1980, -14.6, 1.4, '#e4e2da', '#cfccc4'), ...gate(1982, 1990, -14.6, { post: '#e4e2da', h: 1.8, leaf: '#d8dadb', lh: 1.2, open: false }),
    ...[2040, 2042].map(s => [s, -9, 0.7, 0.05, 0.1, 1.5, '#2f4f9a', 0]),
    [2375, -5.4, 0.45, 0.04, 1.7, 2.5, '#e07a2a', 0], [2375, -5.4, 0.05, 0.05, 0, 1.7, '#c2383a', 0], ...[2474, 2479, 2484].map(s => [s, 4.7, 2.6, 0.05, 0.42, 0.74, '#b9bec0', 1]),
  ],
  plants: [[1770, 9, 'phuong', 0.9], [1777, 9, 'phuong', 0.9], [1784, 9, 'phuong', 0.8], [1793, 9, 'nhan'], [1801, 8.6, 'nhan'], [1790, -9.4, 'troila'], [1801, -9, 'keo'], [1810, -8, 'xoai'], [1868, 7.4, 'xacu', 1.1], [1876, 8, 'muong'], [1886, 7.8, 'muong'], [1896, 8, 'muong'], [1875, -9, 'nhan'], [1884, -9.6, 'nhan'], ...row(1932, 1996, 8, 7.4, 'xacu', 1.1), [1993, -9, 'xoai'], [1999, -9.4, 'bang'], [2004, -9, 'nhan'], [1964, -17, 'xoai'], [1981, -18, 'xoai'], [2034, -10, 'xacu', 1.1], [2039, -14, 'xacu', 1.1], [2058, -8.6, 'nhan'], [2061, -9, 'xoai'], [2470, 9, 'keo'], [2478, 8, 'xacu']],
  palms: [], clear: [[1956, 1990, -14, -4], [2036, 2062, -12, -4]],
});
