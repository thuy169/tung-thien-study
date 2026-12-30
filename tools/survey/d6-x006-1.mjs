// Village lane without a name (dot-6/tim-x006.json, 175 m), metres 24-175, both sides, noted by eye in Street View (Google car, Aug 2023, a stop every 20 m); no picture is copied. s = metres along the line, e = to the side, + = left (west, after the bend at 90 south).
// Walls painted with landscapes, a new community house at the bend. Metres 0-24 belong to the survey of the main street. Depths come from the mapped outlines.
// EMPTY on purpose: left 38-41 and 157-162 (walls); right 47-53, 55-66 (garden with a railing), 107-113 (forecourt), 143-150 (garden behind a white wall).
import { lane, wall, gate, rails, mural } from './d6-x00-yb-tim.mjs';
import { canopy } from '../survey-kit.mjs';
export default lane('x006', {
  zone: [[24, 88, 3, 18], [100, 175, 3, 16], [28, 72, -18, -3], [72, 84, -20, -3], [96, 175, -16, -3]],
  drop: [],
  houses: [
    // left (west, then south)
    [4.4, 9, 26.4, 37.6, 2, '#e6dccc', 'f', 'h', ['b', '#3f8a66'], -1, 0, { rail: 'bars' }],
    [6.4, 10, 42, 54, 1, '#b5ada0', ['m', '#7f8488'], 'e', 'n', -1, 0],
    [5.2, 8, 55.6, 59.8, 1, '#c9b48c', ['m', '#8a8478'], ['f', '#4f6a58'], 'n', -1, 0],
    [4.6, 8, 60.2, 65.8, 1, '#e2e4e2', 'f', 'h', 'n', -1, 0, { low: '#7fb4d8' }],
    [6.4, 10, 72.6, 80, 3, '#eeefec', 'f', 'h', ['b', '#5a5458'], -1, 0, { rail: 'bars', pots: 4, vine: 1 }],
    [6, 8, 84.8, 91, 1, '#a59e92', ['t', '#8a7f74'], 'd', 'n', -1, 0],
    [4.2, 11, 111.4, 124.2, 3, '#aaa498', 'f', 'n', ['w', '#4a4640'], -1, 0, { flank: ['n', '#a39d90'] }],
    [4, 7, 124.6, 131.4, 1, '#a59e90', 'f', 'n', 'n', -1, 0, { h: [3.6, 3], tank: 1 }],
    [4, 8, 138.4, 144, 1, '#9f988a', 'f', 'n', 'n', -1, 0, { h: [3.6, 3], tank: 1 }],
    [4.2, 12, 144.3, 150.6, 3, '#d9d9d6', 'f', 'n', 'w', -1, 0, { ac: 1, top: 'bars' }],
    [4, 7, 151, 156.6, 1, '#bcb8ae', 'f', 'n', 'n', -1, 0],
    [6, 10, 163, 175, 2, '#dcdcd8', 'f', 'n', 'w', -1, 0, { top: 'wall' }],
    // right (east, then north)
    [-4.6, 8, 38.6, 46.8, 1, '#e6dcc0', 'f', 'n', 'n', -1, 0],
    [-10, 12, 53, 63, 3, '#d98f4c', 'f', 'd', ['b', '#3f5f98'], -1, ['p', '#4f9ab8', 2], { rail: 'bars' }],
    [-9, 10, 65, 73, 1, '#c9b8a4', ['m', '#8a3f3a'], 'd', 'n', -1, 0],
    [-5, 9, 68.4, 74.4, 1, '#c2bcae', ['m', '#a8a49a'], ['a', '#8a7a68'], 'n', -1, 0],
    [-5, 6, 74.6, 77.6, 1, '#8f5a48', ['m', '#8a857a'], 'e', 'n', -1, 0],
    // community house: two storeys, dark panels, folding doors, red banner
    [-5.4, 11, 97.6, 106.6, 2, '#e9e9e6', 'f', ['a', '#7a6a5c'], ['o', '#4a4448'], -1, 0, { flank: ['n', '#d8d8d4'], top: 'wall' }],
    [-6.6, 9, 113.8, 120.4, 3, '#e0b45c', 'f', 'd', ['b', '#8a5a34'], -1, 0, { rail: 'posts' }],
    [-4.6, 14, 124.2, 129.2, 4, '#c3c8d0', 'f', 'd', ['b', '#e6e8ea'], -1, 0, { rail: 'bars', pots: 5, flank: ['n', '#b9bec6'] }],
    [-5, 9, 129.6, 133, 1, '#e4e4e0', 'f', ['f', '#7f8488'], 'n', -1, ['p', '#8f8a84', 1.2]],
    [-5, 9, 133.3, 137, 2, '#a9d4d0', 'f', 'd', 'w', -1, 0, 1],
    [-8, 11, 137.4, 143, 3, '#e4e2da', 'f', 'd', 'b', -1, 0, { pots: 6 }],
    [-4.8, 9, 154, 159.6, 2, '#ded6c8', 'f', ['c', '#33363a'], ['b', '#b0705a'], -1, 0, { rail: 'posts' }],
    [-4.6, 9, 160, 165.8, 1, '#a9c6dc', 'f', ['w', '#7a9ab0'], 'n', -1, 0],
    [-4.4, 9, 166.3, 171.5, 3, '#d9cdb4', 'f', 'd', ['b', '#e4dcc8'], -1, 0, { rail: 'posts', flank: ['n', '#cfc9bb'] }],
  ],
  boxes: [
    // left: painted walls, green gate, painted railing with flower pots, grey gate under a sheet roof
    ...mural(38, 54.6, 3.8, 1.7), [46.3, 3.8, 8.2, 0.03, 1.7, 2.7, '#3a3a3c', 0], ...gate(55.6, 59.6, 4, { post: '#c9b48c', leaf: '#4f7a5c' }), ...mural(72, 80.4, 4, 1.6), ...[74.8, 78.2].map(s => [s, 3.98, 0.9, 0.16, 0.3, 1.75, '#5a4a40', 0]),
    ...gate(81, 84.6, 4.2, { post: '#c2c0b8', h: 2.6, leaf: '#4f4a4a', lh: 2.4 }), ...canopy(81.2, 84.4, 4.8, 8, '#a8583c', 3), ...mural(101, 110.8, 3.9, 2.2, '#7fb08c', '#5f8a4a'), ...wall(131.8, 138, 3.6, 1.9, '#a5583f', '#8a4a36'), ...wall(157, 162.6, 3.7, 2.8, '#b3aea2', '#9a958a'),
    // right: stone gate with an orange tiled roof, garden railing, yellow gate, white gate, gate under a round sheet roof
    ...gate(33, 38, -4.2, { post: '#9a7a62', h: 3, w: 0.4, leaf: '#5f6468', lh: 2.6 }), [35.5, -4.2, 3.1, 0.9, 3.05, 3.3, '#c96a3a', 0], [42.8, -4.55, 4, 0.05, 0.2, 2.1, '#8fc4e6', 0],
    ...wall(47.2, 50.4, -4.2, 1.9, '#d9cfb8'), ...gate(50.8, 54.4, -4.2, { post: '#8a7f78', h: 2.9, w: 0.4, leaf: '#d9b45c' }), ...rails(55, 68, -4.2, { post: '#d9ccb0', plinth: '#d8c8a4', bar: '#3a3a3c', step: 6.5 }), ...gate(78.8, 82.4, -4.4, { post: '#c9c6bc', leaf: '#d9d9d6' }), ...wall(82.6, 85.2, -4.4, 2, '#e2e2de'),
    ...gate(85.6, 89.4, -5, { post: '#b5633c', h: 3, w: 0.35, leaf: '#2f3032', lh: 2.7 }), [87.5, -6, 2.3, 1.6, 3.5, 3.7, '#8fa8a4', 0], [102.1, -5.25, 4.2, 0.06, 3.1, 3.7, '#c0302c', 0],
    // right: heap of bricks, low wall, wall of the garden
    [115, -5.2, 1.6, 0.8, 0, 0.6, '#a5583f', 2], ...wall(119, 123.8, -4.2, 1.5, '#d8bf8c', '#b8a070'), ...gate(137.6, 142.6, -4.2, { post: '#c9a878', h: 2.7, leaf: '#8f979c', lh: 2.4 }), ...wall(143, 153.6, -4.1, 2, '#e2ded4', '#c4beb0'),
  ],
  cut: [43, 173.4],
  plants: [[41, 5.4, 'nhan', 1.1], [49, 5.6, 'xoai', 1.1], [61, -6.4, 'nhan', 1.2], [66, -5.4, 'xacu', 0.9], [57.5, -5.6, 'buitron', 0.9], [43, -11, 'xacu', 1.2], [49, -7, 'nhan', 1.2], [77.8, -4, 'xoai', 0.8], [91.5, -4.6, 'cau', 1], [110, -5.4, 'bang', 0.8], [144.4, -5.4, 'buitron', 1], [147.6, -6, 'nhan', 1], [151.6, -6, 'nhan', 0.9], [161.6, -3.9, 'buitron', 0.6], [173.4, -5, 'nhan', 0.8]],
});
