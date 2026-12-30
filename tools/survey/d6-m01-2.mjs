// Unnamed road m01, metres 560-970 of the whole road, both sides, noted by eye in Street View (Google car, May 2026), a place every 30 m; no picture is copied. Good to about 3 m. A last 1 in a house = its look is a guess.
// Left: hedge and pale fences to 610, two lane mouths, long whitish block wall with bananas behind to 765, long warehouse with a dark red sheet front 771-813, green sheet fence, red sheet front with a cream house behind 850-861,
// red and white house 862-876, low eatery with wooden doors 902-916, gate with blue tiles and white villa 943-959. Right: trees and sheet fences to 640, pale blue house 670-690, gates and shutters to 722, low houses to 760, garden, houses 797-842, billiard board 915, low house 952-965.
// EMPTY on purpose: left 560-610, 640-765, 888-896 (rubble), 917-930; right 555-640 (garden), 762-795, 845-935 (bamboo, scrub).
// Between about 750 and 1460 the car drove 3-7 m to the right of the mapped middle; the mapped line is kept, the houses stand on their mapped outlines.
import { fence } from '../survey-kit.mjs';
import { stretch, along, line, gate, rails, wall } from './d6-m-0-tim.mjs';
export default stretch('m01', { a: 560, b: 970,
  known: [
    // mapped outlines behind the front, look guessed
    [728.49, -26.6, 2, '#e0dccf', 'f', 'd', 'w', -1, 0, 1], [832.75, -16.1, 1, '#e0dccf', 'm', 'h', 'n', -1, 0, 1], [903.74, 22.4, 2, '#dcd6c8', 'f', 'd', 'w', -1, 0, 1],
    [777.37, 8.6, 1, '#e4e2dc', ['m', '#8a3a34'], ['s', '#7a2c2a'], 'n', -1, ['s', '#7a2c2a', 1], { h: [5] }], [891.58, 22.3, 1, '#d6cdb8', 't', 'h', 'n', -1, 0], [909.14, 11.0, 1, '#8a6a4a', ['t', '#6a4a38'], 'w', 'n', [46, 0.9, '#5a3a28', '#ffe9a0'], ['p', '#3a7a5a', 2]], [953.47, 16.0, 3, '#f0eee8', ['h', '#b0483c'], 'd', ['b', '#8a7a68'], -1, 0, { rail: 'posts' }], [679.34, -25.0, 2, '#b4c6d4', 'f', 'd', ['b', '#7a8a98'], -1, 0, { flank: 'n', rail: 'posts' }], [685.56, -21.0, 2, '#c4ccd0', 'f', 'd', 'w', -1, 0, 1], [694.50, -22.0, 3, '#8a6248', ['m', '#7a4a38'], 'd', ['w', '#5a4a40'], -1, 0], [709.13, -9.0, 1, '#d8d4c8', 'f', ['x', '#3f7a5a'], 'n', -1, '#a83c34'], [740.37, -19.0, 1, '#e4dfd2', 'm', 'h', 'n', -1, ['s', '#8a9094', 2]], [754.43, -18.0, 1, '#ecebe6', ['g', '#7f868a'], 'h', 'n', -1, 0], [805.76, -16.5, 1, '#e0d6ba', 'm', 'h', 'n', -1, 0], [836.25, -13.6, 1, '#d8d2c4', 'm', 'o', 'n', [0, 0.9, '#2a62b0', '#ffffff'], 0],
  ],
  houses: [
    [669.6, 676.4, -12, 18, 2, '#b4c6d4', 'f', 'd', ['b', '#7a8a98'], -1, 0, { flank: 'n', rail: 'posts' }], [713.6, 722, -13, 10, 1, '#cfcabb', ['m', '#a0443a'], 's', 'n', -1, 0],
    [610, 616, 12, 10, 1, '#e4e4e0', 'm', 's', 'n', -1, 0], [645, 655, 13.5, 6, 2, '#e0dccf', 'f', 'd', 'w', -1, 0, 1],
    [794, 813, 6.6, 20, 1, '#e4e2dc', ['m', '#8a3a34'], ['s', '#7a2c2a'], 'n', -1, 0, { h: [5] }],
    [850, 861, 7, 4, 1, '#7a2c2a', ['m', '#7a2c2a'], 's', 'n', -1, 0], [855, 861, 11.4, 8, 3, '#e6dcc0', 'f', 'd', ['b', '#6a5a48'], -1, 0, { rail: 'posts' }], [862.4, 876, 8.4, 16, 2, '#e8e2dc', ['m', '#a83c34'], 'd', ['b', '#b04a40'], -1, ['s', '#8a9094', 2]], 
    [930, 938, 8, 7, 1, '#8a8a80', ['m', '#7a7a74'], 's', 'n', -1, 0], 
    // right
    [653, 668, -12, 10, 1, '#cfc6b2', 'm', 'h', 'n', -1, 0, 1], [682, 687, -7, 4, 1, '#3a5a9a', ['m', '#c8642c'], 's', 'n', -1, 0], 
    
    [822.4, 830.6, -9.4, 9, 3, '#e2dccf', 'f', 'd', ['wb', '#a8503e'], -1, 0], [952, 965, -8.6, 8, 1, '#9fb0bc', 'f', 'h', 'n', -1, ['s', '#7f8a90', 2]],
  ],
  boxes: [
    ...along(560, 609, (x, y) => fence('rail', x, y, 6.6, { h: 1.6, col: '#dcdcd6' })), ...wall(624, 633.4, 6.8, 1.8, '#d8d6cc'), ...along(642, 766, (x, y) => fence('blocks', x, y, 6.6, { h: 1.9, col: '#d4d2c8' })),
    ...fence('site', 814, 825, 6.8, { h: 2, col: '#3f7a58' }), [819, 6.66, 1.2, 0.03, 0.8, 1.7, '#e0c030', 0], ...gate(826.4, 832, 6.9, { leaf: '#8a8f92' }), ...wall(840, 849.6, 6.8, 1.7, '#cfcabc'), ...gate(877, 882, 7.4, { post: '#c8c0b0', leaf: '#3a62a0' }),
    ...gate(941, 945.6, 7, { post: '#e0d8c4', leaf: '#6a5040', h: 2.6 }), [943.3, 7, 2.8, 0.7, 2.6, 2.9, '#3a5a8a', 0], ...rails(946.4, 962, 7, { post: '#ece8dc', plinth: '#e0dccf', bar: '#8a8a86', h: 1.7 }),
    // right
    ...fence('brick', 562, 578, -7.2, { h: 1.7 }), ...along(580, 634, (x, y) => fence('site', x, y, -7.2, { h: 2, col: '#6a7f70' })), ...wall(668, 681, -8, 1.8, '#c4ccd0'), ...gate(693, 699.6, -7.6, { post: '#d8c8a8', leaf: '#b8bcc0' }), ...fence('site', 710.4, 721.6, -7.4, { h: 2.4, col: '#24503c' }),
    ...rails(731, 744.6, -7, { post: '#e6dfc8', plinth: '#f0ede4', bar: '#d8cca8', h: 1.7 }), ...wall(751.4, 755, -7, 1.8, '#eceae4'), ...gate(755.4, 760, -7, { post: '#eceae4', leaf: '#6a4a38' }), ...wall(797, 806, -7.4, 2, '#e2d8bc'), ...gate(806.6, 814, -7.4, { post: '#e2d8bc', leaf: '#3a3a3c' }), [810.3, -8, 4, 1, 2.6, 2.7, '#7f8a90', 0],
    [915, -7, 0.06, 0.06, 0, 2.2, '#8a8a86', 1], [915, -7, 1.3, 0.05, 1.3, 2.3, '#2f7a4a', 0], ...fence('brick', 937, 943, -7.4, { h: 1.7 }), ...gate(943.6, 949, -7.4, { post: '#a86a50', leaf: '#8a8f92' }),
  ],
  pave: [[771, 814, 3.2, 6.6], [850, 878, 3.2, 8.4], [902, 917, 3.2, 6.8], [700, 722, -7.4, -3.2], [831, 842, -10, -3.2]],
  skip: [[962, 9]],
  trees: [...line(564, 606, 7, 8, ['bui', 'nhan', 'bui']), ...line(642, 764, 8, 9, ['chuoi', 'nhan', 'chuoi', 'keo', 'bui']), [828, 9.5, 'nhan'], [846, 9, 'xoai'], [880, 6, 'xoai'], [889, 7, 'chuoi'], [893, 8, 'chuoi'], [900, 6.4, 'cau'], [920, 7, 'nhan'], [926, 8, 'bui'], [941, 10, 'xoai'], [962, 9, 'cauvang'],
    ...line(556, 638, 8, -9.6, ['xacu', 'nhan', 'keo', 'bui']), [644, -7, 'nhan'], [651, -8, 'bui'], [664, -7.6, 'xoai'], [726, -8, 'nhan'], [766, -8, 'bui'], [773, -9, 'nhan'], [780, -7.4, 'bui'], [787, -9, 'chuoi'], [793, -8, 'nhan'], [818, -5.8, 'xoai'], ...line(848, 934, 7, -8, ['tre', 'bui', 'keo', 'bui']), [968, -7, 'bui']],
});
