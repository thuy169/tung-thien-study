// Unnamed road m01, metres 1920-2122 of the whole road (25 m before its end at the junction), both sides, noted by eye in Street View (Google car, May 2026), a place every 20-25 m; no picture is copied. Good to about 3 m. A last 1 in a house = its look is a guess.
// Left: pale paling fence, cream house with a shutter garage 1937, then a hedge and trees along fields. Right: white wall and house 1933, houses 1945-1975, long grey wall under trees, pair of villas with arches 2033-2050, three houses 2050-2065, three houses behind arched canopies 2070-2090, narrow brown house 2097, white house with a blue balcony 2109.
// EMPTY on purpose: left 1946-2122 (fields behind the hedge); right 1977-2012 (wall, trees).
import { fence } from '../survey-kit.mjs';
import { stretch, along, line, gate, rails, wall } from './d6-m-0-tim.mjs';
const can = (a, b, e, col, y = 2.6) => [[(a + b) / 2, e, (b - a) / 2, 1, y, y + 0.12, col, 0]];
export default stretch('m01', { a: 1920, b: 2122,
  houses: [
    [1937, 1944.4, 9, 17, 3, '#e8dcb8', 'f', ['x', '#d8c8a0'], ['b', '#7a4a38'], -1, 0, { rail: 'posts' }],
    // right
    [1933.4, 1940, -11, 16, 3, '#eeeeea', 'f', 'd', ['b', '#7a6a58'], -1, 0], [1945, 1953, -11, 18, 2, '#e2dccf', 'f', 'd', ['b', '#3f6aa0'], -1, 0], [1956.4, 1964, -9.4, 18, 3, '#f0f0ee', 'f', 'd', ['g', '#5a7a88'], -1, 0, { flank: 'n' }], [1968, 1974.4, -13, 16, 3, '#dcd4c4', 'f', 'd', ['b', '#8a7a68'], -1, 0],
    [2014.4, 2020.4, -8.6, 9, 1, '#eeeeea', 'f', ['x', '#7a4a38'], 'n', -1, 0], [2025, 2029.6, -17, 14, 3, '#dcd8cc', 'f', 'd', ['b', '#7a7a74'], -1, 0], [2033.4, 2041.4, -12, 17, 2, '#d8b468', ['h', '#a0503e'], 'v', ['b', '#8a5a38'], -1, 0], [2042, 2050, -13, 16, 2, '#e8dcb8', ['h', '#a0503e'], 'v', ['b', '#8a6a48'], -1, 0],
    [2050.6, 2056, -11, 14, 2, '#e4dac0', 'f', 'd', ['b', '#7a6a58'], -1, 0, { rail: 'posts' }], [2056.4, 2060.4, -10, 16, 3, '#e6e2d4', 'f', 'd', ['b', '#2f8a8a'], -1, 0], [2060.8, 2065, -10, 16, 3, '#dcd2b8', 'f', 'd', ['b', '#8a7a60'], -1, 0], [2073, 2078.8, -10, 18, 3, '#eeeeea', ['g', '#8a4a40'], 'd', ['b', '#7a6a58'], -1, 0, { flank: ['n', '#a8a8a2'] }], [2079.2, 2085, -10, 18, 3, '#e6dab8', 'f', 'd', ['b', '#8a6a48'], -1, 0], [2085.4, 2090, -10, 17, 3, '#d6d6d2', 'f', 'd', ['bw', '#7a7a76'], -1, 0],
    [2097.4, 2102, -12.4, 15, 3, '#8a6248', 'f', 'd', ['b', '#e0d0a8'], -1, 0, { flank: ['n', '#e2d6b4'] }], [2109, 2113.6, -9.6, 16, 2, '#eeeeea', 'f', 'd', ['b', '#3f6aa0'], -1, 0],
  ],
  boxes: [
    ...along(1921, 1935, (x, y) => fence('rail', x, y, 7, { h: 1.6, col: '#e0dccb' })), ...along(1960, 2068, (x, y) => fence('net', x, y, 6.8, { h: 1.3 })),
    // right
    ...fence('net', 1924, 1932, -7.6, { h: 1.6 }), ...wall(1932.6, 1935, -7.6, 2, '#eeeeea'), ...gate(1935.4, 1940, -7.6, { post: '#eeeeea', leaf: '#e4e6e6' }), ...gate(1945, 1950.4, -7.6, { post: '#d8cba4', leaf: '#3f7a5a', h: 2.6 }), ...can(1944.6, 1951, -8, '#7a4a38'), ...gate(1957, 1963, -7.2, { post: '#e6e6e2', leaf: '#3a3c40' }), ...rails(1967, 1975, -7.8, { post: '#e2dcc8', h: 1.6 }),
    ...along(1987, 2012.4, (x, y) => wall(x, y, -7.6, 2, '#a8a8a2')), ...wall(2022, 2032, -7.8, 1.5, '#cfcabb'), ...gate(2034, 2039.4, -7.6, { post: '#d8b468', leaf: '#6a4a38' }), ...can(2033.6, 2040, -8, '#3f7a5a'), ...gate(2042.6, 2047.4, -7.6, { post: '#e8dcb8', leaf: '#6a4a38' }), ...can(2042, 2048, -8, '#3f7a5a'),
    ...wall(2050.6, 2060, -7, 1.6, '#e4d8b8'), ...gate(2060.4, 2065, -7, { post: '#e4d8b8', leaf: '#8a8f92' }), ...[[2077, 2079, '#c8a040', 0], [2079.4, 2084.8, '#8a8f92', 1], [2085.4, 2090, '#e4e6e6', 2]].flatMap(([x, y, c]) => gate(x, y, -7, { post: '#dcd4c0', leaf: c })), ...can(2077, 2084.6, -7.6, '#8a9094', 2.7), ...can(2085, 2090.4, -7.6, '#7a8488', 2.7),
    ...gate(2095.4, 2099.6, -7, { post: '#d8c8a8', leaf: '#6a4a38' }), [2097.5, -7.2, 2.6, 0.8, 2.5, 2.8, '#a8503e', 0], ...gate(2109.4, 2113.4, -7, { post: '#e4e4de', leaf: '#5a6470' }),
  ],
  pave: [[1936, 1945, 3.2, 9], [1932, 1976, -7.4, -3.2], [2013, 2021, -8.6, -3.2], [2033, 2114, -7, -3.2]],
  skip: [[1986, -10.5], [2073, 8.4]],
  trees: [[1926, 9, 'nhan'], [1932, 9, 'cau'], ...line(1948, 2118, 7, 7.8, ['bui', 'nhan', 'bui', 'keo', 'xacu']), [1966, -8.8, 'cauvang'], [1971, -9.2, 'hoagiay'], ...line(1979, 2012, 7, -9.6, ['xacu', 'nhan']), [2023, -9.4, 'xoai'], [2030, -10, 'cauvang'], [2093, -8.4, 'cauvang'], [2103, -8.6, 'buitron'], [2106, -9, 'nhan'], [2118, -7.6, 'nhan']],
});
