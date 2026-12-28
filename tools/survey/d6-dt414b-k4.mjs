// Đường tỉnh 414B, metres 1255-1765 from the junction with ĐT413: the big works on the left, woods on the right. Noted by eye in Street View (Google car, May 2026; the corner at 1400 only May 2023), one place every 50-85 m; no picture is copied.
// line = the street as d6-dt414b-k0-tim.mjs lays it. All s here are metres from the junction; whole() turns them into metres of this file. e: + = left (south), - = right (north). The tall buildings were measured by sight lines, good to about 5 m.
// Left: blue-grey sheet fence and heaps of gravel 1255-1298, mouth of the works 1303, white sheet fence 1308-1365 with white halls behind, trees at the corner, white sheet fence 1434-1481, long hall of concrete panels 1483-1594, white picket fence 1606-1716 with palms, white furnace house 1636-1658, chimney tower 1678, tall tower 1689-1722.
// Right: woods to 1520, trees and fences to 1765. EMPTY on purpose: the whole right side; left everything but the works.
import { siteFence, netFence } from '../survey-kit.mjs';
const O = 1247.29, whole = (V) => { const m = (r, n) => r.map((v, i) => i < n ? +(v - O).toFixed(2) : v), t = (k, n) => (V[k] || []).map(r => m(r, n)); return { ...V, len: +(V.len - O).toFixed(2), zone: t('zone', 2), drop: t('drop', 2), pave: t('pave', 2), clear: t('clear', 2), known: t('known', 1), boxes: t('boxes', 1), plants: t('plants', 1), rows: V.rows.map(r => ({ ...r, list: r.list.map(h => m(h, 2)) })) }; };
const row = (a, b, step, e, kind, size) => { const o = []; for (let s = a; s <= b; s += step) o.push([s, e, kind, size]); return o; };
const W = '#e6e8e8', white = (a, b, e) => { const o = []; for (let s = a; s < b - 1; s += 20) { const t = Math.min(b, s + 20); o.push([(s + t) / 2, e, (t - s) / 2, 0.04, 0.35, 0.5, W, 1], [(s + t) / 2, e, (t - s) / 2, 0.04, 0.95, 1.08, W, 0]); } for (let s = a; s <= b; s += 1.2) o.push([+s.toFixed(1), e, 0.16, 0.03, 0.05, 1.3, W, 0]); return o; };
export default whole({
  name: 'Đường tỉnh 414B', len: 1769.04, reach: 60,
  line: [[21.1316347,105.429717],[21.1315533,105.4292434],[21.1315344,105.429109],[21.1316398,105.4287982],[21.1316541,105.4287746],[21.1317313,105.4286626],[21.1318218,105.4285311],[21.1318972,105.4284264],[21.1319282,105.4283607],[21.1318715,105.4282517],[21.1318519,105.4282235],[21.1317672,105.4281467],[21.1317617,105.4281444],[21.1316226,105.42798],[21.1316142,105.4279695],[21.1311507,105.4275586],[21.1308025,105.4272389],[21.1306196,105.4270495],[21.1305366,105.4269723],[21.1304036,105.4268506],[21.1301367,105.4266065],[21.1300715,105.4265476],[21.1298344,105.4263372],[21.1297308,105.4262454],[21.1296248,105.4261626],[21.1295319,105.4260908],[21.1294408,105.4260384]],
  zone: [[1255, 1765, 4, 60], [1255, 1765, -45, -4]],
  drop: [[1422, 1434, 0, 12], [1618, 1662, 10, 60], [1657, 1676, 28, 45], [1686, 1724, 26, 38]],
  pave: [[1299, 1307, 4, 12]],
  rows: [
    // outlines that come from the footprints of 2024, not from the map: written as rows
    { e: 28.0, d: 6.5, list: [[1725.9,1733.3,1,"#e6e8e8",["m","#c4c8ca"],"n","n",-1,0]] },
  ], known: [],
  boxes: [
    ...siteFence(1256, 1298, 12, { h: 2, col: '#7f9aa4' }), [1266, 19, 7, 5, 0, 2.6, '#8f9290', 2], [1284, 20, 8, 5, 0, 3, '#9a9c98', 2],
    ...siteFence(1309, 1366, 9, { h: 2, col: '#dfe2e2' }), ...siteFence(1434, 1481.5, 8.6, { h: 2.2, col: '#e2e4e4' }),
    // white halls behind the fences
    [1337, 34, 22, 12, 0, 8, '#e9ebeb', 1], [1350, 72, 45, 12, 0, 13, '#eceeee', 1],
    // long hall of grey-white panels with pillars, right behind the grass
    ...[1501, 1538, 1575].flatMap(s => [[s, 29.5, 18.5, 19.5, 0, 11.5, '#d3d6d6', 1], [s, 29.5, 18.6, 19.7, 11.5, 11.9, '#b9bdbe', 0]]), ...Array.from({ length: 15 }, (_, i) => [1484 + i * 7.8, 9.9, 0.5, 0.15, 0, 11.5, '#e2e4e4', 0]), ...[3.8, 7.6].map(y => [1538, 9.96, 55.5, 0.05, y, y + 0.08, '#aeb2b3', 0]),
    // furnace house with white ribs and windows below, chimney tower in white and brown, tall white tower with a lower part behind it
    [1647, 42, 11, 16, 0, 20, '#e9ebec', 1], [1647, 42, 11.2, 16.2, 20, 20.7, '#c4c8ca', 0], ...Array.from({ length: 6 }, (_, i) => [1637.5 + i * 3.8, 25.9, 0.7, 0.2, 5, 20, '#f6f7f7', 0]), ...Array.from({ length: 8 }, (_, i) => [1635.9, 27.5 + i * 4, 0.2, 0.7, 5, 20, '#f6f7f7', 0]), [1647, 25.95, 10.4, 0.06, 2.2, 4.2, '#4a5358', 0], [1635.95, 42, 0.06, 15.2, 2.2, 4.2, '#4a5358', 0],
    [1678, 33, 4.4, 4.4, 0, 48, '#ecebe8', 1], [1678, 28.55, 3.2, 0.1, 4, 46, '#b0745a', 0], [1673.55, 33, 0.1, 3.2, 4, 46, '#b0745a', 0], [1664, 42, 8, 9, 0, 11, '#dfe2e3', 1],
    [1700, 34, 11, 6, 0, 40, '#e6e9ea', 1], [1700, 34, 11.2, 6.2, 40, 40.8, '#c4c8ca', 0], [1716.5, 34, 5.5, 6, 0, 20, '#dfe3e4', 1], [1716.5, 27.95, 4.6, 0.06, 8, 9.6, '#59656c', 0], [1700, 27.95, 9.6, 0.06, 5, 6.6, '#59656c', 0], [1693, 21, 7, 4, 0, 4.4, '#eceeee', 1],
    ...white(1608, 1716, 9.6),
    // signs
    [1251, 5.4, 0.5, 0.04, 1.8, 2.7, '#dfe2e2', 0], [1251, 5.4, 0.05, 0.05, 0, 1.8, '#c2383a', 0], ...netFence(1650, 1700, -10),
  ],
  plants: [...row(1486, 1592, 5.2, 8.6, 'caynon', 0.8), [1532, 6.6, 'vantue'], [1626, 12, 'keo', 0.9], [1638, 13, 'nhan', 0.9], [1652, 13, 'nhan', 0.9], ...row(1665, 1713, 8, 8, 'cauvang', 1.1), ...row(1669, 1712, 14, 7.6, 'vantue', 1), [1680, 12, 'phuong', 0.9], [1696, 12, 'phuong', 0.9], [1536, -7.4, 'cauvua', 1.2], [1318, 11, 'keo'], [1328, 11, 'keo'], [1346, 11, 'keo', 1.1], [1358, 11, 'keo', 1.1], [1614, -7.4, 'nhan'], [1625, -7.6, 'nhan'], [1638, -8, 'keo'], [1656, -11.6, 'keo'], [1668, -12, 'keo'], [1682, -12, 'keo'], [1695, -11.6, 'keo'], [1712, -8, 'keo'], [1724, -8, 'keo'], [1735, 9, 'nhan'], [1748, 9, 'keo']],
  palms: [], clear: [],
});
