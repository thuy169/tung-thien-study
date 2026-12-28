// Đường tỉnh 416 beyond the school, metres 1240-1965 of the whole road (dot-6/tim-dt416.json): last houses of the lake street, thicket, a hamlet at 1610-1870, bridge at 1884-1962. Both sides, noted by eye in Street View
// (Google car, May 2026), one place every 80 m in the thicket, every 25 m in the hamlet; no picture is copied. Places from the mapped outlines and sight lines, good to about 3 m.
// All s here are metres of the WHOLE road; whole() at the end turns them into metres of this file. e = metres to the side, + = left (south, then south-east), - = right.
// Left: shed with a red roof 1250, bare concrete house 1261, low lean-to; thicket with a steel guard rail at 1480-1560; hamlet from 1616: sheet gate, white villa and its long wall, blue houses at the bend, a row of low garages 1788-1843 with houses behind.
// Right: trees above the water, one tin shed 1415-1424, thicket; tin hut 1688; cream wall on a green verge 1704-1742, red gate of the hamlet 1751-1760 over its lane, café fence; thicket with palms to the bridge.
// EMPTY on purpose: left 1284-1612 and 1870-1965; right 1240-1412, 1426-1685, 1776-1965. A last 1 = mostly hidden by trees, the look is a guess.
import { wall, gate, rails } from '../survey-kit.mjs';
const O = 1211.9, whole = (V) => { const m = (r, n) => r.map((v, i) => i < n ? +(v - O).toFixed(2) : v), t = (k, n) => (V[k] || []).map(r => m(r, n)); return { ...V, len: +(V.len - O).toFixed(2), zone: t('zone', 2), drop: t('drop', 2), pave: t('pave', 2), clear: t('clear', 2), known: t('known', 1), boxes: t('boxes', 1), rows: V.rows.map(r => ({ ...r, list: r.list.map(h => m(h, 2)) })), trees: { ...V.trees, rows: V.trees.rows.map(([e, st, a, b, k]) => [e, st, +(a - O).toFixed(2), +(b - O).toFixed(2), k]) } }; };
const one = (s, e, kind) => [e, 1, s + 1.25, s + 1.25, kind];
export default whole({
  name: 'Đường tỉnh 416', len: 1965, reach: 45,
  line: [[21.1078226,105.4849044],[21.1077813,105.4847099],[21.1077675,105.4846451],[21.1076468,105.4839263],[21.107606,105.4836804],[21.1075888,105.4835646],[21.1075523,105.4833236],[21.1075344,105.4831257],[21.1075286,105.4829456],[21.1075286,105.4827592],[21.1075251,105.4826329],[21.1075157,105.4825607],[21.1074927,105.4824929],[21.1074388,105.4824136],[21.1073399,105.4823389],[21.1071359,105.4822177],[21.1068454,105.4820485],[21.1064822,105.4818035],[21.1063006,105.4816817],[21.1061979,105.4815828],[21.1061258,105.4814694],[21.1060632,105.4813432],[21.1060363,105.4811758],[21.1060314,105.4808496],[21.1060293,105.4806861],[21.1060207,105.4805789],[21.1060006,105.4805025],[21.1059602,105.4804285],[21.1059084,105.480362],[21.1058265,105.4802969],[21.1056738,105.4801875],[21.1054129,105.4800559],[21.1050883,105.479955],[21.1049225,105.4798923],[21.1045914,105.4797649],[21.1044262,105.4797014],[21.1036585,105.4793972]],
  zone: [[1240, 1612, 4, 45], [1240, 1700, -45, -4], [1612, 1880, 4, 30], [1700, 1752, -30, -4], [1764, 1965, -40, -4], [1880, 1965, 4, 45]],
  drop: [],
  pave: [[1616, 1652, 4.6, 8.6], [1696, 1746, 4.6, 8.8], [1776, 1846, 4.6, 11.4], [1738, 1768, -10, -4.6]],
  rows: [
    // left: lean-to of sheet along the concrete house
    { e: 7, d: 4.5, list: [[1270.8, 1277, 1, '#c4bcae', ['m', '#a83c38'], ['f', '#a9aaa4'], 'n', -1, 0], [1277.4, 1283, 1, '#bdb6a8', ['m', '#8f8a80'], 'n', 'n', -1, 0, 1]] },
    // row of low garages before the houses of the hamlet
    { e: 12.4, d: 3.4, list: [[1777, 1784.6, 1, '#d8d4c8', 'f', ['a', '#8d9296'], 'n', -1, 0]] },
    { e: 12.2, d: 5, list: [[1787.6, 1792, 1, '#c9c2b0', 'm', ['a', '#4f7a5c'], 'n', -1, 0], [1803, 1809.4, 1, '#c4bca8', 'm', ['a', '#56745e'], 'n', -1, 0], [1809.8, 1814.2, 1, '#cfc8b8', 'f', ['a', '#7f8486'], 'n', -1, ['p', '#6f8fc0', 1.6]], [1814.5, 1819, 1, '#c6bda8', 'f', ['a', '#8a7f6c'], 'n', -1, 0], [1819.3, 1824, 1, '#cdc6b6', 'f', ['x', '#8f8a7c'], 'n', -1, 0], [1824.4, 1831.8, 1, '#d8b45e', 'f', ['a', '#8a8474'], 'n', -1, 0], [1832.2, 1838.6, 1, '#bdb8a8', ['m', '#d8d6cc'], ['a', '#8f8c82'], 'n', -1, 0], [1839, 1843.4, 1, '#e2e0d8', 'f', ['d', '#6f7a72'], 'n', -1, 0]] },
    // right: tin shed with sacks and boards beside it; old tin hut
    { e: -8.6, d: 6, list: [[1415, 1424.4, 1, '#c9c8c0', ['m', '#8a8f8c'], 's', 'n', -1, 0]] },
    { e: -9, d: 4.4, list: [[1688, 1694.6, 1, '#8f8778', ['m', '#8d857a'], 'e', 'n', -1, 0]] },
    // café and little shops along the lane behind the red gate
    { e: -13.4, d: 5, list: [[1761.4, 1769.6, 1, '#8f8468', ['m', '#5f6a4c'], 'o', 'n', [2, 0.7, '#e0b23a', '#6a3a24'], 0]] },
    // outlines that come from the footprints of 2024, not from the map: written as rows
    { e: 4.9, d: 7.4, list: [[1249.6, 1258, 1, '#c4b09c', ['m', '#b0403c'], ['a', '#3f3a3c'], 'n', -1, 0]] },
    { e: 4.9, d: 13.2, list: [[1261.1, 1270, 2, '#c6c0b4', 'f', ['f', '#8a8c88'], 'n', -1, 0, {flank: 'n'}]] },
    { e: 6, d: 8.5, list: [[1616.6, 1623.7, 1, '#c4bcae', 'm', 'd', 'n', -1, 0, 1]] },
    { e: 12.5, d: 16, list: [[1636.3, 1642.2, 2, '#d6d2c8', 'f', 'd', 'w', -1, 0, 1]] },
    { e: 11.9, d: 8.6, list: [[1653.3, 1661.6, 3, '#e4e7ec', 'f', 'd', ['w', '#4f6288'], -1, 0, {top: 'bars', flank: ['w', '#d9dde2']}]] },
    { e: 11.2, d: 5, list: [[1687.3, 1692.3, 1, '#c9bfa8', 't', 'h', 'n', -1, 0, 1]] },
    { e: 14.9, d: 6.9, list: [[1692.5, 1699.3, 3, '#e6dab2', ['g', '#b0483c'], 'd', ['b', '#a8582f'], -1, 0]] },
    { e: 12.5, d: 11.4, list: [[1698.6, 1706.1, 1, '#cfc8ba', ['t', '#b04a3e'], 'h', 'n', -1, 0]] },
    { e: 12.9, d: 7.5, list: [[1703.7, 1708.8, 3, '#e6e8ea', 'f', 'd', ['w', '#4a6a9a'], -1, 0, {top: 'bars'}]] },
    { e: 24, d: 3.9, list: [[1709.3, 1713.7, 2, '#d8ccb8', 't', 'd', 'w', -1, 0, 1]] },
    { e: 14.2, d: 11.5, list: [[1724.8, 1731.4, 2, '#c4dce6', 'f', ['w', '#6a5038'], ['b', '#5f5a58'], -1, 0]] },
    { e: 11, d: 9.6, list: [[1736.3, 1748.3, 3, '#62b2d6', ['h', '#a83c34'], 'o', ['b', '#e2eaf0'], -1, ['p', '#a8503e', 2], {rail: 'bars'}]] },
    { e: 19.9, d: 6.3, list: [[1747.9, 1760.8, 2, '#cbb894', 'f', 'd', ['b', '#8a5f3a'], -1, 0, {rail: 'posts'}]] },
    { e: 22.5, d: 7.7, list: [[1751.4, 1766.2, 3, '#dcd8cc', 'g', 'd', 'w', -1, 0, 1]] },
    { e: 22.3, d: 12.8, list: [[1792.7, 1799.6, 2, '#a9c4d8', 'f', 'd', ['b', '#e6eaec'], -1, 0]] },
    { e: 13, d: 5.4, list: [[1795.9, 1801.8, 1, '#c9c0aa', ['m', '#a85a44'], ['a', '#5a7a60'], 'n', -1, 0]] },
    { e: 23.9, d: 11.9, list: [[1799.4, 1808.7, 2, '#d2cabc', 'f', 'd', 'b', -1, 0, 1]] },
    { e: 21.1, d: 16, list: [[1810.2, 1814.8, 3, '#c9c6c0', 'f', 'd', ['b', '#8a8f92'], -1, 0, {rail: 'bars'}]] },
    { e: 17.8, d: 16, list: [[1814.7, 1820.5, 3, '#cfcac0', 'f', 'd', ['b', '#a8a49a'], -1, 0, {top: 'bars'}]] },
    { e: 27.2, d: 9, list: [[1819.9, 1827.7, 2, '#a8705a', 'f', 'd', 'w', -1, 0, 1]] },
    { e: 17.9, d: 9.3, list: [[1820.9, 1832.7, 3, '#b8cbd6', 'f', 'd', 'b', -1, 0]] },
    { e: 21.1, d: 14.9, list: [[1834.1, 1842.3, 3, '#dde2e4', 'f', 'd', ['b', '#5f86a8'], -1, 0, {top: 'bars'}]] },
    { e: 20.7, d: 9.9, list: [[1842.8, 1849.1, 2, '#ded8c8', 't', 'd', 'w', -1, 0, 1]] },
    { e: 20.9, d: 12.9, list: [[1854.6, 1860.3, 1, '#d8cfb8', ['t', '#a8503e'], 'h', 'n', -1, 0]] },
    { e: 12.7, d: 7.6, list: [[1861.5, 1869.2, 1, '#c9c2b0', ['m', '#a86a58'], 'h', 'n', -1, 0]] },
  ],
  known: [],
  boxes: [
    // guard rail of steel on the bend
    ...[1482, 1492, 1502, 1512, 1522, 1532, 1542, 1552].map(s => [s, 5.3, 5.1, 0.05, 0.42, 0.74, '#b9bec0', 1]),
    // sheet gate and pillars, brick piece, white wall of the villa with its gate
    ...gate(1613.6, 1622.6, 8.6, { post: '#8f8c84', h: 2.4, leaf: '#8a3a38', lh: 2, open: false }), ...wall(1623.4, 1631, 8.8, 1.7, '#a9a59a', '#8a857a'), ...gate(1632, 1637, 9, { post: '#8a8a84', leaf: '#a83c38', open: false }),
    ...wall(1638.4, 1664, 9.4, 2.3, '#e6e8ea', '#cfd2d4'), ...gate(1664.6, 1669, 9.4, { post: '#d8dadc', h: 2.8, leaf: '#e6e8ea', open: false }),
    // block walls with a vegetable strip, iron gate of the tall white house
    ...wall(1683, 1696.4, 9, 1.8, '#8f8c84', '#7a776f'), ...wall(1697, 1702.4, 9.2, 1.9, '#a8a296', '#8a857a'), ...gate(1703, 1709.6, 9.2, { post: '#e6e8ea', h: 2.6, leaf: '#2f3032', open: false }),
    // hedge pots of the garden at the bend, arched gate
    [1747.6, 6.6, 3.4, 0.35, 0, 0.35, '#d8d4ca', 1], ...gate(1757, 1760.6, 11, { post: '#c9a878', h: 2.6, leaf: '#4a4c50', open: false }), ...rails(1761, 1768, 11, { step: 4.4, gap: 1.1, post: '#c9a878', plinth: '#c9b48c', h: 1.8 }),
    ...wall(1845, 1854, 12, 1.9, '#e2ded2', '#a85a44'), ...wall(1857, 1868, 12, 1.8, '#d8d0bc', '#a85a44'),
    // right: rubbish beside the tin shed; cream wall, red gate of the hamlet with its long board, white café fence
    [1411, -7.6, 1.8, 1.2, 0, 0.7, '#a9a89c', 2], [1408, -8, 1, 0.9, 0, 0.5, '#7f9a94', 2],
    ...wall(1704, 1742, -14, 2.2, '#dcc48e', '#c9b078'),
    [1751, -11.4, 0.35, 0.35, 0, 5, '#c0302c', 1], [1759.8, -11.4, 0.35, 0.35, 0, 5, '#c0302c', 1], [1755.4, -11.4, 4.8, 0.14, 4.4, 5.3, '#c8322c', 0], [1755.4, -11.2, 3.9, 0.02, 4.65, 5.05, '#f0dc9a', 0], [1761.4, -11, 1, 0.08, 1.2, 3.6, '#2f5aa0', 0],
    ...rails(1762.6, 1770, -11, { step: 4.4, gap: 1.1, post: '#e0c040', plinth: '#d8d4c8', bar: '#e6e8ea', h: 2, ph: 0.3 }), [1766.3, -11, 3.6, 0.06, 2.2, 2.7, '#e8c23a', 0],
    // bridge: striped kerb with a red and white pipe rail on both sides
    ...[5.2, -5.2].flatMap(e => [[1923, e, 39, 0.18, 0, 0.7, '#c99a4a', 1], ...Array.from({ length: 10 }, (_, i) => [1887.9 + i * 7.8, e, 1.95, 0.2, 0.02, 0.72, '#3a3632', 0]), [1923, e, 39, 0.05, 0.98, 1.08, '#e6e4de', 0], [1923, e, 39, 0.06, 1.28, 1.4, '#c2383a', 1], ...Array.from({ length: 9 }, (_, i) => [1886 + i * 9.25, e, 0.06, 0.06, 0.7, 1.36, '#c2383a', 0])]),
    // brown sign boards before the bridge
    [1874, 7, 1.3, 0.05, 1.5, 2.6, '#8a5a3c', 0], [1873, 7, 0.05, 0.05, 0, 1.5, '#8f9498', 0], [1875, 7, 0.05, 0.05, 0, 1.5, '#8f9498', 0], [1880, -7, 1, 0.05, 1.7, 2.6, '#2f5aa8', 0], [1880, -7, 0.05, 0.05, 0, 1.7, '#8f9498', 0],
  ],
  trees: { size: 1, gaps: [], rows: [one(1628, 7.6, 'xacu'), one(1634, 7.8, 'nhan'), one(1645, 7.4, 'nhan'), one(1682, 7.4, 'xoai'), one(1711, 7.8, 'xoai'), one(1722, 8, 'bang'), one(1745, 7.6, 'xoai'), one(1764, 8, 'nhan'), one(1772, 8.4, 'nhan'), one(1787, 8, 'xoai'), one(1811, 7.8, 'bang'), one(1821, 7.8, 'nhan'), one(1829, 8, 'xoai'), one(1849, 8, 'xoai'), one(1712, -9, 'bang'), one(1762, -9.4, 'nhan'), one(1790, -11, 'xacu'), one(1802, -10, 'xoai'), one(1816, -10.4, 'xacu'), one(1832, -9.6, 'xacu'), one(1846, -10, 'xoai'), one(1868, -9.4, 'chuoi')] },
  palms: [],
  clear: [[1700, 1762, -13, -4.6]],
});
