// Unnamed road m01, metres 1470-1920 of the whole road, both sides, noted by eye in Street View (Google car, May 2026), a place every 25-35 m; no picture is copied. Good to about 3 m. A last 1 in a house = its look is a guess.
// Left: iron gate and low house 1478, fields to 1610, low shed, lane 1646, then a row: white house with a green canopy 1653, narrow houses 1687-1709, beer shop 1713, cream house 1721, white and brown villa 1731, gates under a sheet roof 1757, pink houses, cream house with a golden gate 1825,
// low shop 1843, two grey-white houses with shops 1895-1908. Right: yellow wall of the barracks to 1600, old brick wall, yellow wall 1660-1760 (only what is seen from the road), then fences and bamboo.
// EMPTY on purpose: left 1490-1610 (fields, hedge), 1668-1684, 1853-1892 (trees); right 1760-1920.
import { fence } from '../survey-kit.mjs';
import { stretch, along, line, gate, rails, wall } from './d6-m-0-tim.mjs';
export default stretch('m01', { a: 1470, b: 1920,
  houses: [
    [1478, 1488, 11, 14, 2, '#b89a7a', 't', 'd', 'w', -1, 0, 1], [1613, 1625, 8.6, 7, 1, '#a8a49a', ['m', '#3f8a90'], 's', 'n', -1, 0], [1653, 1661, 9, 18, 2, '#eeeeea', 'f', ['x', '#d8d4c8'], ['b', '#6a7a80'], -1, ['s', '#3f7a5a', 2]], [1661.2, 1666, 9, 20, 3, '#eeeeea', 'f', 'd', ['b', '#6a7a80'], -1, 0],
    [1687, 1691.4, 7, 13, 3, '#8a6248', 'f', ['a', '#d8c8a0'], ['b', '#5a4438'], -1, 0, { top: 'glass', flank: 'n' }], [1700, 1704.4, 7, 13, 1, '#d8d2c4', 'm', 'h', 'n', -1, 0, 1], [1706, 1710.6, 9, 12, 3, '#eeeeea', 'f', 'd', ['b', '#6a7a80'], -1, 0, { flank: 'n' }], [1713, 1718.4, 7, 16, 2, '#a8aaa6', 'f', ['x', '#d8c8a0'], 'w', [119, 1.2, '#e8c030', '#c8322c'], 0],
    [1721, 1729, 9, 14, 3, '#e6dab8', 'f', 'd', ['b', '#8a6a50'], -1, 0, { rail: 'posts' }], [1731, 1742.6, 11, 9, 3, '#ece6dc', ['g', '#a8443a'], 'd', ['b', '#8a5a40'], -1, 0], [1745.4, 1751.4, 7, 9, 2, '#9c9c96', 'f', 'n', 'w', -1, 0], [1758, 1773, 11, 8, 1, '#d6cfbe', ['m', '#8a9094'], 'h', 'n', -1, 0], [1775, 1779.6, 7, 8, 1, '#e4d8b4', ['m', '#a83c34'], 'h', 'n', -1, 0],
    [1790, 1797, 9, 11, 1, '#dcc8a8', ['m', '#a8443a'], 'h', 'n', -1, 0], [1799, 1805.4, 7.6, 9, 2, '#e4b8b4', 'f', 'd', ['b', '#8a5a58'], -1, 0, { rail: 'posts' }], [1807, 1813.6, 7.6, 12, 2, '#e8dcb8', ['h', '#a8443a'], 'd', ['b', '#8a6a50'], -1, 0], [1814.2, 1821, 7, 6, 1, '#dccaa4', 'f', ['x', '#6a4a38'], 'n', -1, 0], [1814.6, 1821, 13.4, 11, 2, '#e4b8b4', ['g', '#a8503e'], 'n', 'w', -1, 0],
    [1822, 1829.4, 9.6, 14, 4, '#e8dcb4', 'f', 'd', ['c', '#8a6a48'], -1, 0, { rail: 'posts' }], [1843, 1852, 7, 12, 1, '#d8d4c8', ['m', '#4f7a5a'], 'o', 'n', [0, 0.9, '#c8322c', '#ffffff'], '#3f7a5a'], [1895, 1901.2, 7.4, 16, 3, '#dfe1e0', 'f', 'o', ['b', '#6a7a80'], [49, 1.2, '#c8322c', '#ffffff'], 0], [1901.6, 1908, 9, 14, 3, '#d6d8d8', 'f', 'o', ['b', '#6a7a80'], -1, 0], [1913, 1920, 11, 14, 1, '#8fa0b0', 'm', 'h', 'n', -1, 0],
  ],
  boxes: [
    ...gate(1478.6, 1483.6, 7, { post: '#c8bca4', leaf: '#4a4a48' }), ...fence('brick', 1484.4, 1490, 7, { h: 1.2 }), ...fence('blocks', 1602, 1612.4, 7, { h: 1.6 }), ...fence('net', 1626, 1640, 7, { h: 1.7, col: '#3f7a5a' }),
    ...wall(1731, 1743, 7, 0.9, '#eeeeea'), ...fence('rail', 1731, 1743, 7, { h: 1.9, col: '#3f7a5a' }), ...gate(1743.4, 1745.2, 6.8, { post: '#6a4a38', leaf: '#6a4a38', h: 2.5 }), [1744.3, 6.9, 1.4, 0.6, 2.5, 2.8, '#a8503e', 0],
    ...gate(1758, 1764.6, 7, { post: '#eeeeea', leaf: '#8a8f92' }), ...gate(1765.4, 1772.6, 7, { post: '#eeeeea', leaf: '#8a8f92' }), [1765.4, 8, 8, 1.4, 2.6, 2.7, '#7f8a90', 0], ...fence('blocks', 1780.4, 1788.6, 7, { h: 1.8 }), ...gate(1790.4, 1795.6, 7, { post: '#b04a40', leaf: '#8a6a50' }), ...gate(1822.6, 1828.8, 7, { post: '#e8dcb4', leaf: '#c8a040', h: 2.8 }),
    ...wall(1831, 1842, 7, 1.2, '#d8d2c4'), ...wall(1910, 1920, 7.6, 1.1, '#a8b0b8'),
    // right
    ...along(1470, 1600, (x, y) => fence('camp', x, y, -8.6)), ...along(1604, 1642, (x, y) => fence('brick', x, y, -8.2, { h: 1.8 })), ...along(1660, 1760, (x, y) => fence('camp', x, y, -8.6)), ...along(1764, 1918, (x, y) => fence('rail', x, y, -7.4, { h: 1.3, col: '#d0cdbc' })),
  ],
  pave: [[1652, 1667, 3.2, 9], [1686, 1692, 3.2, 7], [1712, 1744, 3.2, 7], [1757, 1773, 3.2, 7], [1798, 1830, 3.2, 7], [1842, 1853, 3.2, 7], [1894, 1909, 3.2, 7.4]],
  trees: [[1474, 8, 'nhan'], [1489, 9, 'xoai'], ...line(1496, 1600, 8, 7.6, ['bui', 'bui', 'keo', 'bui']), [1632, 9, 'chuoi'], [1637, 10, 'nhan'], [1656, 5.6, 'phuong'], ...line(1670, 1683, 4, 8, 'chuoi'), [1695, 8, 'bui'], [1705, 6, 'dudu'], [1734, 8.6, 'cau'], [1784, 9, 'xoai'], [1832, 6, 'giay'], [1836, 8.6, 'hoagiay'], [1840, 6, 'hoagiay'], ...line(1856, 1892, 6, 8, ['nhan', 'bui', 'keo']), [1911, 6, 'nhan'],
    ...line(1474, 1598, 10, -6, 'xacu'), ...line(1478, 1596, 13, -12, ['xacu', 'bachtan', 'nhan']), ...line(1606, 1656, 8, -10.4, ['xacu', 'nhan']), ...line(1662, 1758, 9, -11.6, ['xacu', 'nhan']), ...line(1766, 1916, 7, -9.4, ['tre', 'nhan', 'bui', 'tre', 'keo'])],
});
