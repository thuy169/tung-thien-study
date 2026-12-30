// Village lane without a name (dot-6/tim-x002.json, 173 m), metres 66-173, both sides, noted by eye in Street View (Google car, Aug 2023); no picture is copied. s = metres along the line, e = to the side, + = left (first north, from 125 on west).
// The car drove about 3-4 m beside the mapped line; distances here are counted from the middle of the real lane. Depths come from the mapped outlines. NO picture for 0-66: nothing written there.
// EMPTY on purpose: left 66-79 (white wall, end of the lane), 156-173 (concrete wall with creepers, garden behind). Right 66-124 belongs to the houses of the neighbouring survey; here only the garden wall between them.
import { lane, wall, gate } from './d6-x00-yb-tim.mjs';
export default lane('x002', {
  zone: [[74, 110, 3, 9.6], [110, 145, 3, 9.8], [145, 173, 3, 10], [125, 158, -9.6, -3], [158, 172, -11, -3]],
  houses: [
    // left: yard gate, house with a folding door between blue tiles, two low fronts, two shops, house with a wide folding door, long low building, house with a green lattice balcony
    [4.6, 5, 84.9, 89.1, 2, '#b9c6d8', 'f', ['a', '#6a6058'], ['b', '#d8dde2'], -1, 0, { rail: 'flat', pots: 3 }],
    [4.6, 5, 89.4, 92.8, 1, '#ece8de', ['l', '#7a5a4c'], ['a', '#6b5a50'], 'n', -1, 0],
    [4.6, 5, 93, 97, 2, '#e8dcb4', ['l', '#7a5a4c'], ['a', '#4a4a4c'], ['b', '#c9b070'], -1, 0, { rail: 'posts' }],
    [4.8, 5, 97.4, 103.4, 2, '#d8a65c', 'f', ['o', '#8a5a3c'], ['w', '#6f7f98'], 'QUÁN NƯỚC', 0],
    [4.7, 6, 103.8, 109, 1, '#e2ddd0', 'f', ['a', '#5a4238'], 'n', -1, 0, { h: [3.9, 3] }],
    [4.6, 8, 113, 120.4, 1, '#b3aea4', 'f', 'n', 'n', -1, 0, { h: [3.6, 3], flank: ['n', '#a9a49a'] }],
    [4.2, 6, 141, 154.6, 2, '#a8a59c', 'f', ['d', '#2f4a3c'], ['b', '#2f8a5c'], -1, 0, { rail: 'bars' }],
    // right: grey block house on a brick base, house with a grey net over its front
    [-4.2, 5.4, 144, 151.4, 1, '#a9a59b', ['m', '#8a8a86'], 'n', 'n', -1, 0, { flank: 'n', h: [3.8, 3] }],
    [-4.2, 9.6, 158.6, 169.4, 2, '#c2bcae', 'f', ['d', '#8a8f92'], 'w', -1, 0],
  ],
  boxes: [
    ...wall(66, 78.6, 3.6, 1.9, '#d9d6cc', '#8a8478'), ...gate(79, 84.4, 4.4, { post: '#c9b088', h: 2.9, leaf: '#8f9498', lh: 2.6 }), ...gate(109.4, 112.6, 4.2, { post: '#9a968c', leaf: '#4a4e54' }),
    ...wall(155.4, 170, 3.6, 2, '#9f9a8e', '#8a857a'), ...wall(87.6, 97.4, -3.6, 1.4, '#8f7a6c', '#6f6458'), ...wall(127, 143.6, -3.5, 1.5, '#a5583f', '#8a4a36'), ...wall(151.8, 158.2, -3.6, 2, '#b5b0a4', '#8a857a'),
    // creepers over the wall, brown net over the front of the house
    [163, 3.6, 5, 0.3, 1.5, 2.3, '#5f8a3c', 0], [164, -4.05, 4.4, 0.05, 0.2, 5.6, '#4a4c50', 0],
  ],
  cut: [88],
  plants: [[69, 5.4, 'chuoi', 1], [72, 5.2, 'nhan', 0.9], [88, -5, 'xoai', 0.9], [94, -5, 'nhan', 0.9], [140, -4.8, 'nhan', 1], [134, -4.8, 'buitron', 0.9], [161, 6, 'nhan', 1], [168, 6.4, 'nhan', 1.1], [99.6, 3.9, 'buitron', 0.5]],
});
