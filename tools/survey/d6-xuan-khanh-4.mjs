// Đường Xuân Khanh, metres 1440 to 1810 of the whole street (0 = end of Phố Thanh Vị), noted by eye in Street View every 30 m; no picture is copied. Google car, May 2026.
// Every number is a metre of the WHOLE street, the helpers take off O. e: + = left = south, - = right = north. Good to about 1.5 m. The road was being widened in 2026: built is the finished street.
// EMPTY plots, seen: south 1766-1773 (garden with stone posts, transformer in front); north 1455-1464 (lane), 1731-1810 (old wall, bushes, behind it nothing seen).
// Guarded places south 1441-1464 and north 1464-1731: only wall, gate, trees and the roofs seen over the wall. "đoán" = guessed (last figure 1): none.
import { fence, parasol, transformer } from '../survey-kit.mjs';
const O = 1430, H = (l) => l.map(([a, b, ...r]) => [+(a - O).toFixed(2), +(b - O).toFixed(2), ...r]), S = (l) => l.map(([s, ...r]) => [+(s - O).toFixed(2), ...r]), F = (k, a, b, e, o = {}) => fence(k, a - O, b - O, e, { ...o, gates: (o.gates || []).map(g => g.map(v => v - O)), gaps: (o.gaps || []).map(g => g.map(v => v - O)) });
const T = (s, e, k = 'xacu', z = 1.3) => [s, e, k, z], TILE = '#a8452f', FOLD = '#8f9296', BR = '#6a5444';
export default {
  name: 'Đường Xuân Khanh', len: 385, reach: 45,
  line: [[21.109561,105.454812],[21.1095617,105.454583],[21.1095637,105.4542368],[21.1095773,105.4512218],[21.109578,105.451105]],
  drop: H([[1440, 1812, 7, 34], [1440, 1800, -36, -7]]),
  zone: H([[1440, 1812, 5.4, 48], [1440, 1812, -45, -5.4]]),
  rows: [
    { e: 40, d: 11, list: H([[1600, 1636, 2, '#dcbc70', ['a', TILE], 'n', 'w', -1, 0]]) },
    // ---------------- south: the closed row, most houses with a low front of one storey, gables and balconies of the 1990s above
    { e: 17, d: 14, list: H([
      [1638.6, 1643.8, 1, '#d4d4cc', 'f', ['x', '#c9c0a4'], 'n', -1, 0], [1644, 1648.3, 2, '#dcb4a4', ['g', TILE], ['a', '#8f9aa8'], 'b', -1, TILE, { rail: 'art' }], [1648.5, 1653.7, 2, '#d4bca8', ['g', '#8a94a4'], ['a', BR], 'b', -1, TILE, { rail: 'bars' }], [1653.9, 1657.8, 2, '#d08a54', ['g', TILE], ['a', BR], 'b', -1, TILE, { rail: 'art' }],
      [1658, 1661.4, 2, '#d8a468', ['a', TILE], ['a', BR], 'b', -1, 0], [1661.6, 1666, 3, '#c8784c', ['g', TILE], ['a', BR], 'b', -1, 0, { rail: 'art', pots: 4 }], [1666.2, 1669.8, 2, '#c49468', ['g', TILE], ['x', '#4f8a5c'], 'b', -1, 0], [1670, 1675, 2, '#dcb4a4', ['g', TILE], ['a', FOLD], 'b', -1, 0, { rail: 'bars' }],
      [1675.2, 1679.7, 2, '#dcb488', ['a', TILE], ['a', BR], 'b', -1, 0, { rail: 'bars' }], [1679.9, 1684.3, 2, '#dcae5c', ['g', TILE], ['a', BR], 'b', -1, 0, { rail: 'art' }], [1684.5, 1689.2, 3, '#a9c0d8', 'f', ['x', '#5f9a74'], 'b', -1, 0, { flank: 'p', pots: 2 }],
      [1689.4, 1693.8, 2, '#c89a90', ['g', TILE], ['a', '#a49a8c'], 'b', -1, 0], [1694, 1698.6, 2, '#c4ccd0', ['g', '#d8dcdc'], ['a', '#5f8a6c'], 'f', -1, '#b0483a'], [1698.8, 1703.5, 3, '#dca484', ['g', TILE], 'o', 'b', -1, 0, { rail: 'art', room: 'eatery', pots: 3 }], [1703.7, 1708, 3, '#dca06c', ['g', TILE], ['g', '#c87a3c'], 'b', -1, 0, { rail: 'art' }],
      [1708.2, 1714, 2, '#c9c2b0', 'f', ['a', '#5f8a6c'], 'b', -1, '#8a4a40', { rail: ['art', '#d8c06c'] }], [1714.2, 1717.6, 2, '#d4d0bc', ['l', '#4a7aa8'], ['a', '#5f8a6c'], 'b', -1, 0], [1717.8, 1722.8, 2, '#b8b4a8', ['h', '#4a4c50'], ['a', '#c87a3c'], 'b', -1, '#b0483a', { pots: 3 }], [1723, 1727.9, 3, '#e2e0da', 'f', ['x', '#a4aaa8'], ['p', '#6a4438'], -1, 0],
      [1728.1, 1732.5, 2, '#c9a47c', ['a', TILE], ['a', '#a49a8c'], 'b', -1, 0, { rail: 'art' }], [1732.7, 1737.2, 2, '#dcc07c', 'f', 'o', 'f', ['ĐIỆN THOẠI · PHỤ KIỆN', 1.1, '#c0382a', '#ffffff', 2.9], 0, { room: 'gadgets' }], [1737.4, 1741.7, 3, '#c49c78', ['h', '#4a6a94'], ['v', '#5f8a6c'], 'b', -1, 0, { rail: 'art', pots: 3 }], [1741.9, 1746, 3, '#d8925c', ['g', TILE], ['v', '#5f8a6c'], 'b', -1, 0, { rail: 'art', pots: 3 }],
      [1746.2, 1751, 2, '#d89864', ['g', TILE], ['a', '#7a5a40'], 'b', -1, '#b0483a', { rail: 'art' }], [1751.2, 1756.4, 1, '#b8a890', 'c', 'o', 'n', ['TẠP HÓA THANH HÀ', 1, '#c8dce4', '#c0282a', 2.8], ['p', '#6a7274', 2.4], { room: 'market' }], [1757, 1762.6, 4, '#a9cce0', ['c', '#3f6a70'], ['w', '#a88a5c'], 'b', -1, 0, { flank: 'p' }],
      [1773.6, 1778, 3, '#b4b0a4', ['g', TILE], ['a', '#8a6a4c'], 'b', -1, '#4f7a5c', { flank: 'c', rail: 'art', pots: 3 }], [1778.2, 1782.6, 3, '#c8845c', ['g', TILE], ['v', '#7a5a40'], 'b', -1, 0, { rail: 'art' }],
      [1782.8, 1788, 2, '#e6dcc4', ['g', TILE], ['x', '#7f9a6c'], 'f', ['ĐIỆN THOẠI · PHỤ KIỆN', 1.2, '#c0282a', '#ffffff', 2.9], 0], [1788.2, 1792.9, 2, '#b89a80', ['a', TILE], ['x', '#b4b4ae'], 'b', -1, 0, { low: '#8a4a40' }], [1793.1, 1798.2, 2, '#dcc07c', ['a', TILE], ['a', BR], 'b', -1, 0, { rail: 'art' }],
      [1798.4, 1803, 2, '#dce4ea', ['g', '#8fa8c0'], ['a', FOLD], 'b', -1, 0, { rail: 'art' }], [1803.2, 1807, 2, '#8fa8c4', ['g', '#5a7a9a'], ['a', '#5f8a6c'], 'b', -1, 0], [1807.2, 1811, 3, '#d4d4ce', 'f', ['a', BR], 'b', -1, '#a8584a', { flank: 'c' }],
    ]) },
    { e: 31, d: 10, list: H([[1764.6, 1771.4, 2, '#a4a8a8', ['g', '#4a7aa8'], 'n', 'b', -1, 0]]) },
    { e: 18, d: 9, list: H([[1441, 1446.8, 1, '#b8a48c', ['c', '#8a5a4c'], 'o', 'n', ['NHÀ HÀNG', 1.3, '#c0282a', '#f4d82a', 2.7], 0, { room: 'eatery' }]]) },
    // ---------------- north: roofs and buildings seen over the wall
    { e: -30, d: 13, list: H([[1478, 1500, 1, '#8f9f98', ['c', '#6a8a7c'], 'n', 'n', -1, 0, { h: [5.6, 3] }], [1503, 1510.6, 2, '#dcd4b8', 'f', 'n', 'w', -1, 0], [1511, 1524, 1, '#4a6a74', ['k', '#5a7a80'], 'n', 'n', -1, 0, { h: [6, 3] }], [1530, 1562, 1, '#a9b8ac', ['c', '#4f8a78'], 'n', 'n', -1, 0, { h: [4.6, 3] }], [1576, 1604, 1, '#9fb0a4', ['c', '#4f8a78'], 'n', 'n', -1, 0, { h: [5.4, 3] }], [1634, 1658, 1, '#b8c4b4', ['c', '#7f9a88'], 'n', 'n', -1, 0, { h: [5.4, 3] }]]) },
    { e: -34, d: 11, list: H([[1671, 1681, 3, '#dcd4b8', 'f', 'n', 'w', -1, 0], [1683, 1701, 4, '#e2d8a8', 'f', 'n', 'o', -1, 0, { flank: 'w' }]]) },
  ],
  boxes: [
    // south: gate of the guarded place, two grey piers under a curved white canopy, red banner without words, sentry house; brown wall with pillars up to the houses
    ...S([[1452.6, 17, 1.5, 1.1, 0, 4.4, '#b4b8b4', 1], [1462, 17, 1.5, 1.1, 0, 4.4, '#b4b8b4', 1], [1457.3, 17, 7.6, 1.6, 4.9, 5.35, '#dcd8cc', 0], [1457.3, 17, 5.2, 1.3, 4.4, 4.9, '#dcd8cc', 0], [1457.3, 15.6, 3.6, 0.05, 4.05, 4.75, '#c02a28', 0], [1457.3, 18.4, 1, 1, 0, 2.6, '#e4e4de', 1], [1457.3, 18.4, 1.3, 1.3, 2.6, 2.75, '#c02a28', 0], [1466.8, 16, 2.4, 0.06, 1, 2.5, '#c8522a', 0]]),
    ...F('camp', 1447, 1451, 16, { h: 1.8, col: '#c9b08c' }), ...F('bricks', 1463.8, 1638.4, 15.6, { h: 2, col: '#a08466' }),
    ...S(transformer(1764.4, 11.6)), ...[1767, 1769.4, 1771.8].map(s => [s - O, 14, 0.16, 0.16, 0, 1.3, '#a8a294', 1]), ...parasol(1660 - O, 13.6, '#c8302c', null, 1.4, 2.2),
    // north: long orange-brown wall with pillars, green gate under a red board, second gate overgrown
    ...F('bricks', 1464, 1800, -16, { h: 2, col: '#b4805a', gates: [[1662, 1668.4], [1732, 1735.6]] }), ...S([[1661.7, -16, 0.4, 0.4, 0, 3.6, '#d4cfc0', 1], [1668.7, -16, 0.4, 0.4, 0, 3.6, '#d4cfc0', 1], [1665.2, -16, 4, 0.12, 3.4, 4.1, '#a8302a', 0]]),
  ],
  trees: { size: 1, rows: [], gaps: [] },
  plants: S([
    T(1438, 19, 'xacu', 1.5), T(1448.6, 19, 'xacu', 1.3), T(1470, 20, 'xacu', 1.3), T(1478, 22, 'nhan', 1), ...[1492, 1508, 1524, 1540, 1556, 1572, 1588, 1628].map((s, i) => T(s, 20 + (i % 2) * 4, i % 3 === 1 ? 'nhan' : 'xacu', 1.2)),
    ...[1466, 1471, 1477, 1484, 1492].map((s, i) => T(s, -18.6 - (i % 2) * 2, i % 2 ? 'xacu' : 'nhan', 1.1)), ...[1498, 1504, 1514].map(s => T(s, -18, 'chuoi', 0.9)), T(1520, -20, 'xacu', 1.3), T(1536, -21, 'xacu', 1.4), T(1545, -20, 'nhan', 1), ...[1568, 1608, 1618, 1628].map((s, i) => T(s, -20 - (i % 2) * 3, 'xacu', 1.3)),
    T(1652, -20, 'xacu', 1.3), T(1673, -20, 'xacu', 1.3), T(1679, -22, 'xacu', 1.3), ...[1688, 1692].map(s => T(s, -20, 'nhan', 1)), ...[1706, 1712, 1718, 1724, 1733.6].map((s, i) => T(s, -19 - (i % 2) * 3, i % 2 ? 'xacu' : 'nhan', 1.1)),
    T(1738, -23, 'xacu', 1.5), ...[1742, 1747, 1753, 1759, 1765, 1771, 1777, 1783, 1789, 1795].map((s, i) => T(s, -18.6 - (i % 3) * 2.4, i % 4 === 2 ? 'nhan' : 'bui', i % 4 === 2 ? 0.8 : 1.2)), T(1798.6, -19.5, 'xacu', 1.2),
    T(1766.4, 17, 'bui', 1.2), T(1770, 19, 'bui', 1.2), T(1768, 23, 'nhan', 0.9),
    ...[1470, 1482, 1494, 1506, 1518, 1530, 1542, 1554, 1566, 1578, 1590, 1602, 1614, 1626, 1638, 1650, 1674, 1686, 1698, 1710, 1722].map(s => T(s, -12.4, 'sau', 0.6)),
  ]),
  palms: [],
};
