// Phố Vân Gia, metres 0-767 (dot-6/tim-w01.json): open fields and the cemetery to 560, then the houses up to the fork, both sides, noted by eye in Street View (Google car, May 2026; every 80 m in the fields, every 25 m in the houses); no picture is copied.
// s runs south-east towards the town, e = metres to the side, + = left (north-east), - = right (south-west), counted from the middle of the carriageway. Depths are guessed.
// EMPTY on purpose: left 0-565 (grass, scrub, a ditch; two outlines of 2024 at 236 and 249 are not there), 745-752 only the low old house; right 0-62 (grass with old trees; seen only in a visitor's picture of December 2023), 246-623 (rice), 657-719 (orchard behind a long brick wall), 744-762 (trees behind a brick wall).
// The inside of the cemetery is only hinted at. A last 1 = half hidden, the look is a guess.
import { wall, gate, fence } from '../survey-kit.mjs';
const row = (e, d, list) => ({ e, d, list }), km = (s, e) => [[s, e, 0.11, 0.11, 0, 0.6, '#eceae4', 1], [s, e, 0.12, 0.12, 0.6, 0.8, '#c0302c', 0]];
const grave = (s, e) => [[s, e, 1, 0.5, 0, 0.6, '#cfccc4', 1]];
export default {
  name: 'Phố Vân Gia', len: 767, reach: 30,
  line: [[21.139209,105.489862],[21.138718,105.490249],[21.138062,105.490766],[21.137351,105.491503],[21.137241,105.491615],[21.137129,105.491727],[21.136635,105.492213],[21.134755,105.494065],[21.134584,105.494166],[21.13427,105.494351],[21.133902,105.494569],[21.133819,105.494682],[21.133444,105.495197],[21.133179,105.495535],[21.132634,105.49618]],
  zone: [[0, 565, 3.8, 40], [565, 651, 3.8, 20], [656, 762, 3.8, 16], [0, 170, -40, -3.8], [174, 299, -40, -3.8], [305, 622, -40, -3.8], [628, 763, -16, -3.8]],
  drop: [[565, 652, 3, 16.5], [655, 727, 3, 17], [660, 684, 3, 24], [733, 752, 3, 15], [628, 663, -21, -3]],
  rows: [
    // ---- left
    row(6.2, 11, [[566.2, 571, 3, '#e9edf0', 'f', 'd', 'b', -1, 0], [571.2, 576.4, 2, '#8fd0c4', 'f', ['c', '#a9acae'], ['w', '#6a4a38'], -1, 0], [576.6, 581.4, 2, '#d8a860', 'f', 'd', 'b', -1, 0]]),
    row(10, 12, [[588.6, 597, 3, '#eceae4', ['g', '#b4503c'], 'd', 'b', -1, 0, { flank: ['n', '#c9c0b6'] }]]),
    row(5, 3.6, [[589.4, 598.8, 1, '#9fa3a0', ['m', '#8a5a4a'], 's', 'n', -1, 0]]),
    row(11, 9, [[611, 619, 2, '#ecebe6', ['t', '#b4503c'], 'd', ['b', '#7a5a40'], -1, 0]]),
    row(6.4, 13, [[623.6, 630.4, 2, '#ddd6c8', 'f', 'w', 'b', -1, 0, { top: 'bars' }]]),
    row(7.2, 8, [[633, 640.6, 1, '#d9cfc0', ['t', '#b0452f'], 'h', 'n', -1, 0], [641, 647.6, 2, '#ece6da', ['t', '#b4452f'], 'd', 'b', -1, 0]]),
    row(6, 7, [[657, 662.8, 1, '#e6e8e6', 'f', 'n', 'n', -1, 0]]),
    row(5, 6, [[666, 676, 1, '#e4e6e6', 'f', ['x', '#b8b0a0'], 'n', -1, ['p', '#2f6a5a', 1.2]]]),
    row(5.6, 12, [[682, 688.6, 2, '#e6dccb', 'f', 'o', ['b', '#c9705a'], -1, 0, { top: 'bars' }]]),
    row(4.6, 2.2, [[689.6, 694, 1, '#cfc4a0', ['m', '#b8b09a'], 's', 'n', -1, 0], [694.3, 700, 1, '#8f9498', ['m', '#8a5a48'], ['c', '#9a9fa2'], 'n', -1, 0], [700.2, 703.4, 1, '#5f9a78', ['m', '#8a5a48'], ['a', '#4f8a6a'], 'n', -1, 0], [703.6, 709, 1, '#b05a48', ['m', '#8a4a40'], ['a', '#8a3a32'], 'n', -1, 0]]),
    row(7, 14, [[697.2, 703.6, 3, '#a39c94', ['m', '#b0453c'], 'd', ['b', '#6a9ac0'], -1, 0, { flank: ['n', '#9a938a'] }], [704, 711.6, 2, '#dcc8b0', 'f', 'd', ['b', '#c0604a'], -1, 0]]),
    row(4.8, 5, [[716, 725.8, 1, '#b3a692', ['m', '#a8503e'], ['a', '#a8743c'], 'n', -1, 0]]),
    row(7.4, 7, [[738, 751.4, 1, '#b39f88', ['t', '#b4503a'], 'h', 'n', -1, 0, { flank: ['n', '#b09c86'] }]]),
    row(5, 4.4, [[752, 757.2, 1, '#9a9084', ['m', '#8f8a82'], 'e', 'n', -1, 0], [757.4, 760.4, 1, '#d8d2c6', ['c', '#b03a34'], 'o', 'n', -1, 0]]),
    // ---- right: hall of the cemetery, corner house with a teal roof, blue house behind it, shops before the orchard, garages before the fork
    row(-14, 8, [[181, 188.4, 1, '#d8b06a', ['h', '#b4452f'], ['v', '#8a3a2a'], 'n', -1, 0, { h: [4, 3] }]]),
    row(-5, 8, [[630.4, 638.8, 1, '#cfc8b8', ['h', '#4f9a88'], ['x', '#d8c48a'], 'n', -1, 0]]),
    row(-14.6, 11, [[637, 646.4, 3, '#bcd8e2', ['t', '#b8a07a'], 'd', ['w', '#5a7a9a'], -1, 0]]),
    row(-6, 6.4, [[643.6, 649.8, 1, '#c9b8a0', ['m', '#8a8a84'], 'o', 'n', -1, 0]]),
    row(-5.2, 5, [[726.8, 733, 1, '#e2dccd', ['m', '#cfc8b4'], 'e', 'n', -1, 0], [733.2, 743.4, 1, '#e4e0d6', ['m', '#cfc8b4'], ['x', '#c9b078'], 'n', -1, 0]]),
  ],
  known: [[692.1, 1, 2, '#cfc4b4', ['t', '#a84a3a'], 'd', 'w', -1, 0, 1]],
  boxes: [
    // the cemetery wall with a small and a large gate, some graves behind it
    ...wall(62, 113.6, -7, 1.7, '#d9c49a', '#c9b48a'), ...gate(114, 117.4, -7, { post: '#e0cda2', h: 2.3, leaf: '#8a6a3a', open: false }), ...wall(117.8, 169, -7, 1.7, '#d9c49a', '#c9b48a'), ...wall(175, 180, -7, 1.7, '#d9c49a', '#c9b48a'), ...gate(180.6, 187.6, -7, { post: '#c98a4a', h: 3, leaf: '#8a3a2a' }), ...wall(188, 246, -7, 1.7, '#d9c49a', '#c9b48a'),
    ...[[84, -11, '#e6e4e0'], [90, -13, '#5f7fb0'], [97, -11, '#e6e4e0'], [104, -14, '#b03a34'], [111, -11, '#e6e4e0'], [124, -12, '#5f7fb0'], [131, -11, '#b03a34'], [138, -14, '#e6e4e0'], [146, -11, '#b03a34'], [153, -12, '#e6e4e0'], [160, -14, '#b03a34'], [198, -12, '#e6e4e0'], [207, -13, '#b03a34'], [216, -12, '#5f7fb0'], [226, -13, '#e6e4e0']].flatMap(g => grave(...g)),
    // red and white marker stones, rim of the concrete ditch along the rice
    ...[[160, 4.4], [250, 4.4], [320, 4.4], [246, -4.2], [333, -4.2], [400, -4.2]].flatMap(k => km(...k)),
    [272, -4.7, 26, 0.12, 0, 0.16, '#b5ae9e', 0], [272, -5.6, 26, 0.12, 0, 0.16, '#b5ae9e', 0], [463, -4.7, 157, 0.12, 0, 0.16, '#b5ae9e', 0], [463, -5.6, 157, 0.12, 0, 0.16, '#b5ae9e', 0],
    // pylon in the rice
    [375, -10.6, 0.16, 0.16, 0, 10, '#8f8f8a', 1], [375, -8.8, 0.16, 0.16, 0, 10, '#8f8f8a', 1], [375, -9.7, 1.5, 0.08, 8.6, 8.8, '#6a6d70', 0],
    // left: white iron fences, tin sheds, cream wall with white rails, blue sheets, white and brick walls
    ...fence('site', 565.6, 582, 4.8, { h: 2.4, col: '#c9ced0' }), ...wall(582.2, 589, 4.8, 2.2, '#a8a298', '#8a857a'), ...fence('site', 601, 605, 4.8, { h: 2.2, col: '#3f8a80' }), ...fence('rail', 605.4, 623, 4.6, { h: 2.5, col: '#dccba4' }), ...fence('site', 632, 647.6, 4.8, { h: 1.9, col: '#2f5f9a' }),
    ...wall(676.4, 681.6, 4.8, 2, '#e4e2dc', '#b8b4aa'), ...gate(727.8, 731.6, 4.6, { post: '#a9b0c0', h: 2.5, leaf: '#8f9498', open: false }), ...wall(732, 737, 4.6, 2.2, '#e0ded8', '#b8b4aa'), ...fence('brick', 737.4, 746, 5.2, { h: 1.7 }),
    // right: brown brick pillars with a gate, orchard wall, ornate black gate under a tiled roof, brick wall to the fork
    ...gate(639.4, 643, -5.4, { post: '#7a5a48', h: 2.6, leaf: '#6a5a50', open: false }), ...fence('brick', 657, 719, -4.8, { h: 2 }),
    ...gate(719.6, 726, -5, { post: '#e6e6e4', h: 2.8, w: 0.45, leaf: '#26282c', lh: 2.5, open: false }), [722.8, -5.2, 3.7, 0.8, 3, 3.25, '#3a3d42', 0], ...fence('brick', 743.8, 762, -5.4, { h: 1.9 }),
  ],
  plants: [[22, -7, 'xacu', 1.2], [44, -7.5, 'xacu', 1.1], [154.6, -5.4, 'bang', 1], [164.6, -5.4, 'bang', 1.1], [190, -5.5, 'bang', 1], [200, -5.5, 'bang', 1], [212, -5.5, 'bang', 1], [225, -5.5, 'bang', 0.9], [243, -5.5, 'xoai', 0.9],
    [600, 5.9, 'bang', 0.9], [637, 6, 'nhan', 0.9], [643, 6, 'nhan', 1], [648, 6.2, 'xacu', 0.9], [679, 6.4, 'nhan', 0.9], [727, 7, 'xoai', 1.1], [731, 8, 'nhan', 1.1],
    ...[659, 666, 673, 680, 687, 694, 701, 708, 715].map((s, i) => [s, -6.8 - (i % 3) * 0.8, ['vai', 'xoai', 'vai'][i % 3], 1.05]), ...[747, 753, 759].map(s => [s, -7.4, 'nhan', 1])],
};
