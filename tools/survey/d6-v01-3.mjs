// The old road 2C north of the river (dot-6/tim-v01.json), metres 1530-1850 of the whole road: the second village, both sides. Noted by eye in Street View (Google car, April 2026), one place every 25 m; no picture is copied.
// Places from sight lines and mapped outlines, good to about 3 m. All s here are metres of the WHOLE road, M() turns them into metres of this file. e = metres to the side, + = left (east), - = right (west).
// Google has no picture between 1850 and 2020: nothing is written there. Real lanes that are not on the map are left open: left 1597.4-1601.4, 1673-1677, 1738-1741.4, right 1745-1753.
// EMPTY on purpose: left 1722.6-1725 (yard for lorries), 1775-1850; right 1601-1640 (trees of the school), 1766-1850 (paved strip with young trees, resting place for lorries). A last 1 = seen only in part, the look is a guess.
import { wall, fence, parasol } from '../survey-kit.mjs';
const O = 1499.2, M = (r, n = 1) => r.map((v, i) => i < n ? +(v - O).toFixed(2) : v), all = (l, n) => l.map(r => M(r, n));
const gate = (a, b, e, { post, h = 2.4, leaf }) => [...[a, b].map(s => [s, e, 0.28, 0.28, 0, h, post, 1]), ...fence('gate', a + 0.28, b - 0.28, e, { h: 2.1, col: leaf })], rails = (a, b, e, { plinth, h = 2 }) => fence('rail', a, b, e, { h, col: plinth });
export default {
  name: 'Đường 2C cũ', len: 531.23, reach: 50,
  line: [[21.176055,105.488633],[21.175868,105.488602],[21.175576,105.488552],[21.174465,105.488357],[21.17387,105.488252],[21.171316,105.487843]],
  zone: all([[1532, 1776, 4.4, 24], [1536, 1768, -46, -4.4]], 2),
  drop: [],
  pave: all([[1563, 1597, 4.2, 8], [1601.6, 1633, 4.2, 6.2], [1657, 1673, 4.2, 7], [1677.4, 1737.6, 4.2, 6.2], [1742, 1775, 4.2, 7.8], [1755, 1782, -10, -4.2]], 2),
  rows: [
    // left (east)
    { e: 14.4, d: 7, list: all([[1534.4, 1539.6, 1, '#c9c2b0', ['m', '#8f8a84'], 'h', 'n', -1, 0, 1]], 2) },
    { e: 11.8, d: 8, list: all([[1546.4, 1554.4, 1, '#cfc8b4', ['m', '#5f86b0'], 'h', 'n', -1, 0]], 2) },
    { e: 9.8, d: 10, list: all([[1556.4, 1562.8, 3, '#eceae4', 'f', 'd', 'w', -1, 0]], 2) },
    { e: 8.4, d: 11, list: all([[1563.2, 1571.8, 1, '#5f5c58', ['m', '#8a8f8c'], 'e', 'n', ['RỬA XE', 0.8], 0, { room: 'garage' }]], 2) },
    { e: 12, d: 9, list: all([[1575, 1584.6, 1, '#d2cab6', ['t', '#a05a48'], 'h', 'n', -1, 0]], 2) },
    { e: 8.4, d: 5, list: all([[1585, 1590, 1, '#a8a08c', ['m', '#7f8a86'], 'o', 'n', ['LỐP XE · ẮC QUY', 0.7], ['p', '#8a8f8c', 1.8], { room: 'garage' }], [1590.4, 1597, 1, '#4f8a64', ['m', '#5f8a6c'], ['s', '#4f8a64'], 'n', -1, 0]], 2) },
    { e: 14.6, d: 9, list: all([[1588.6, 1597, 3, '#eceae4', 'f', 'd', 'w', -1, 0]], 2) },
    { e: 9.6, d: 14, list: all([[1602.6, 1613, 3, '#e6dcc0', ['g', '#8a5a3c'], 'd', 'b', -1, 0, { gab: [0, 2], rail: 'art' }]], 2) },
    { e: 6.4, d: 5, list: all([[1621, 1625.8, 1, '#ecebe6', 'f', 'o', 'n', -1, ['p', '#4f9a94', 1.4]], [1626.1, 1631, 1, '#ecebe6', 'f', 'o', 'n', -1, ['p', '#4f9a94', 1.4]]], 2) },
    { e: 9.9, d: 10, list: all([[1637, 1641.4, 2, '#d8d2c4', ['r', '#a8403c'], 'd', ['b', '#4f8a64'], -1, 0]], 2) },
    { e: 6.4, d: 5, list: all([[1642, 1650, 1, '#a89f8c', ['m', '#7f8a86'], 's', 'n', -1, ['p', '#5f7fa0', 1.6]]], 2) },
    { e: 7.4, d: 8, list: all([[1657, 1666.8, 1, '#d2cab6', ['b', '#8f8a80'], ['w', '#7a5a40'], 'n', -1, ['p', '#4f7fb0', 1.8]]], 2) },
    { e: 13.6, d: 10, list: all([[1667, 1672.6, 3, '#d4e0ea', 'f', 'd', ['b', '#5f86b0'], -1, 0]], 2) },
    { e: 6.6, d: 13, list: all([
      [1678, 1683.6, 2, '#d0dfe8', 'f', 'o', 'b', ['TẠP HÓA THANH HÀ', 0.9, '#2a5ab0', '#fff'], 0],
      [1684, 1689.8, 3, '#d4d6d4', 'f', ['a', '#7f8488'], ['b', '#4f8a64'], -1, 0, { rail: 'glass' }],
      [1691.4, 1696.4, 1, '#d2ccbe', ['m', '#8f8a84'], 'o', 'n', ['BÚN · PHỞ · CHÁO', 0.8], 0, { room: 'eatery' }],
    ], 2) },
    { e: 6.4, d: 6, list: all([[1696.8, 1701.8, 1, '#cfcdc6', 'f', ['x', '#8d9296'], 'n', ['CẮT TÓC NAM NỮ', 0.8, '#1c1c1c', '#f2f2f2'], 0], [1702.2, 1709, 1, '#8f8a80', ['m', '#4f7fb0'], 'o', 'n', -1, ['p', '#3f4448', 1.8]]], 2) },
    { e: 14, d: 9, list: all([[1696.4, 1701.8, 3, '#c4d0bc', 'f', 'd', 'b', -1, 0], [1715.4, 1722, 3, '#b2aea6', ['g', '#8f8a84'], 'n', 'w', -1, 0, { gab: [0, 2], flank: 'n' }]], 2) },
    { e: 6.9, d: 10, list: all([[1725.4, 1731.2, 1, '#cfc4b0', ['m', '#8a7a70'], 'o', 'n', ['HÀNG TIÊU DÙNG', 0.9], 0], [1731.5, 1737.4, 1, '#cfc4b0', ['m', '#8a7a70'], 'o', 'n', ['VẬT LIỆU XÂY DỰNG', 0.9, '#e8862a', '#fff'], 0]], 2) },
    { e: 7.9, d: 8.6, list: all([
      [1743, 1748.8, 1, '#ecebe6', 'f', 'g', 'n', ['ĐIỆN THOẠI · PHỤ KIỆN', 0.9, '#2a5ab0', '#fff'], ['p', '#4f9a94', 1.4]],
      [1749.2, 1755.6, 1, '#d8d2c4', 'f', ['x', '#d8b04a'], 'n', ['SƠN NƯỚC', 0.9], 0],
      [1756, 1762, 1, '#d8d2c4', 'f', 'o', 'n', ['SIÊU THỊ MINI', 1, '#6a4a9a', '#fff'], 0],
    ], 2) },
    { e: 8.3, d: 15, list: all([[1768.2, 1773.6, 3, '#dfe6da', ['g', '#b0483c'], 'g', ['b', '#4f8a64'], ['ĐIỆN MÁY', 0.9, '#2a5ab0', '#fff'], 0]], 2) },
    // right (west): white house, school behind trees, house being built
    { e: -12.4, d: 14, list: all([[1540, 1552, 2, '#ecebe6', ['h', '#a8503e'], 'd', 'b', -1, 0]], 2) },
    { e: -31, d: 11, list: all([[1555, 1588, 2, '#e6d8ac', ['t', '#a8483c'], 'd', 'w', -1, 0, { flank: 'n' }]], 2) },
    { e: -13, d: 14, list: all([[1642, 1652, 2, '#ecebe6', ['h', '#a8503e'], 'd', 'w', -1, 0]], 2) },
    { e: -14, d: 26, list: all([[1669.6, 1684.4, 2, '#e6d8ac', ['h', '#a8483c'], 'd', 'w', -1, 0, 1]], 2) },
    { e: -11, d: 11, list: all([[1702, 1712, 2, '#a9a69e', 'f', 'e', 'n', -1, 0], [1712, 1722, 2, '#a9a69e', 'f', 'e', 'n', -1, 0], [1722, 1733, 2, '#a9a69e', 'f', 'e', 'n', -1, 0]], 2) },
  ],
  known: [],
  boxes: all([
    // left: fences and gates of the gardens, red sheet fence
    ...rails(1602.8, 1613, 7, { plinth: '#e2d6b4', h: 1.8 }), ...rails(1631.4, 1636.6, 6.6, { plinth: '#cfc8b8', h: 1.8 }), ...wall(1651, 1656, 6.6, 1.4, '#c9c2b2', '#a8a296'), ...wall(1667.4, 1669, 7.4, 1.9, '#d8dfe4', '#b0b4b8'), ...gate(1669.4, 1672.6, 7.4, { post: '#d8dfe4', leaf: '#5f86b0' }),
    ...fence('site', 1709.4, 1715, 6.6, { h: 2.2, col: '#a8403c' }),
    // right: fence of the white house, heap of tyres, gate of the school with its winged board, fences of the school
    ...rails(1537, 1553, -7, { plinth: '#7fb0a8', h: 1.8 }), [1560, -6.2, 5, 0.6, 0, 1.1, '#2c2c2e', 2],
    ...rails(1566, 1590.6, -8, { plinth: '#8a4a3c', h: 1.9 }), ...[1591.6, 1600.4].map(s => [s, -8, 0.5, 0.5, 0, 4.2, '#8a3f34', 1]), ...fence('gate', 1592.2, 1599.8, -8, { h: 2.1, col: '#a85a4c' }), [1596, -8, 6, 0.4, 4.2, 4.9, '#b8403a', 0], [1596, -7.56, 4.4, 0.03, 4.3, 4.8, '#f0ece4', 0], ...[1589.4, 1602.6].map(s => [s, -8, 1.4, 0.35, 4.6, 5.3, '#b8403a', 0]),
    ...rails(1601.4, 1639, -8, { plinth: '#8a4a3c', h: 1.9 }), ...rails(1640, 1654, -7.6, { plinth: '#c9c4b8', h: 1.9 }), ...rails(1655, 1698, -8, { plinth: '#cfc4a4', h: 1.9 }),
    ...parasol(1757, -8, '#c0403a', '#e8e4da'), ...parasol(1761.6, -8.4, '#3f7fb0', '#e8e4da'),
    // right: low white balustrade
    ...fence('rail', 1806, 1846, -10.4, { h: 0.9, col: '#ecebe6' }),
  ]),
  trees: { size: 1, gaps: [], rows: [] },
  plants: all([
    [1534, 9, 'chuoi', 1], [1541, 8.6, 'nhan', 0.9], [1549, 8.6, 'xoai', 0.8], [1574, 7.2, 'xacu', 0.8], [1580, 8.4, 'nhan', 0.9], [1615.4, 7, 'xacu', 0.9], [1618.8, 9, 'nhan', 0.9], [1634, 9, 'xoai', 0.7], [1653.6, 9, 'nhan', 0.8], [1693, 5.6, 'bang', 0.6], [1723.8, 9, 'xoai', 0.8], [1765, 10, 'nhan', 0.7], [1780, 8, 'chuoi', 1], [1792, 9, 'chuoi', 1.1], [1804, 8, 'chuoi', 1], [1818, 8, 'nhan', 0.8],
    [1538, -9.4, 'nhan', 0.9], [1546, -9.4, 'xoai', 0.8], [1556, -8.8, 'xacu', 0.8], [1564, -9, 'nhan', 0.9], [1574, -10, 'xacu', 0.9], [1584, -10, 'bang', 0.9], [1606, -10, 'xacu', 0.9], [1616, -10, 'nhan', 0.9], [1626, -10, 'xacu', 0.9], [1636, -10, 'bang', 0.9], [1656, -10, 'xacu', 0.8], [1664, -10, 'nhan', 0.9], [1674, -10, 'xacu', 0.8], [1686, -10, 'nhan', 0.9], [1696, -10, 'xacu', 0.9], [1711, -8, 'nhan', 0.7], [1725, -8, 'xoai', 0.7], [1740, -8, 'nhan', 0.8],
    [1772, -8.6, 'nhan', 0.8], [1786, -9.4, 'xacu', 0.8], [1800, -9.4, 'nhan', 0.8], [1814, -8, 'caynon', 0.9], [1824, -8, 'caynon', 0.9], [1834, -8, 'caynon', 0.9], [1844, -8, 'caynon', 0.9],
  ]),
  palms: [],
  clear: [],
};
