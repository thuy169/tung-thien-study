// Phố Cổng Ô, metres 140 to 320 of this line (round no. 26; the spot 6A-01 of the player's list is s 230), noted by eye in Street View from six standpoints (Google car, January 2026).
// Only what was seen is written down; no picture is copied. s = metres from the west end (Quốc lộ 32), e = metres to the side, + = left (north: building site of a primary school, vegetable beds), - = right (south: gardens).
// line = middle of the street (© OpenStreetMap contributors); the real street lies 3.6 m north of it here (satellite picture and Street View agree): shift. Positions from bearings out of two standpoints, good to about 2 m.
// Fences, beds, bushes and single plants: tools/road-looks-a.json. "đoán" = guessed: roofs and depth of the factory halls (left s 95-145), the far side of the two new houses (right s 142-155), what stands behind the villas (right s 285-310).
import { siteFence } from '../survey-kit.mjs';
const post = (s, e, h, c = '#a9a69c', w = 0.15) => [s, e, w, w, 0, h, c, 1], arm = (s, e, y, w = 0.9) => [s, e, 0.05, w, y, y + 0.1, '#7a7d80', 0], wires = (a, b, e, ys) => ys.map(y => [(a + b) / 2, e, (b - a) / 2, 0.018, y, y + 0.05, '#2c2e30', 0]);
const twin = (s, e, h) => [post(s - 0.24, e, h, '#b4b1a8', 0.17), post(s + 0.24, e, h, '#b4b1a8', 0.17), ...[h - 0.6, h - 2, h - 3.4].map(y => [s, e, 0.95, 0.06, y, y + 0.12, '#6f7274', 0]), [s, e, 0.42, 0.2, h * 0.5, h * 0.5 + 0.12, '#8a4a3a', 0]];
const BRICKS = ['#8f6a56', '#86604e', '#987258', '#8c6450'], stack = (s, e, h, i = 0, a = 0.85, b = 0.8) => [s, e, a, b, 0, h, BRICKS[i % 4], 1], WALL = '#d9b65c', CAP = '#c8a24a';
const pillar = (s, e, h = 2.3) => [[s, e, 0.24, 0.24, 0, h, WALL, 1], [s, e, 0.32, 0.32, h, h + 0.14, CAP, 0]], beam = (a, b, e) => [[(a + b) / 2, e, (b - a) / 2, 0.12, 0, 0.6, WALL, 1], ...Array.from({ length: Math.max(1, Math.round((b - a) / 0.3)) }, (_, i) => [a + 0.15 + i * 0.3, e, 0.05, 0.04, 0.6, 1.5, WALL, 0]), [(a + b) / 2, e, (b - a) / 2, 0.1, 1.5, 1.62, CAP, 1]];
export default {
  name: 'Phố Cổng Ô', len: 418, reach: 60, width: 5,
  line: [[21.142114, 105.509827], [21.141891, 105.511179], [21.141863, 105.511348], [21.141854, 105.511417], [21.141764, 105.511966], [21.141713, 105.512278], [21.141621, 105.512846], [21.141468, 105.513792]],
  shift: [[0, 0], [100, 0.5], [140, 2.4], [168, 3.6], [318, 3.6], [370, 1.8], [416, 0]],
  drop: [],
  zone: [[140, 322, 5, 62], [140, 322, -50, -3.2]],
  clear: [[150, 322, -14, 1], [268, 275, 5, 16]],
  pave: [],
  rows: [
    // left: furniture stall between the two ways in; behind the fence the green tin sheds of the building site
    { e: 8.4, d: 5, list: [[158.2, 162.5, 1, '#c9c2b0', ['c', '#8f969a'], 'o', 'n', ['ĐỒ GỖ · NỘI THẤT', 1.25, '#7a1f24', '#f0c050', 2.7], ['s', '#d8b84a', 0.8]]] },
    { e: 18.2, d: 6, list: [[198.4, 203.8, 1, '#2f6a4c', ['c', '#3f7f5c'], 'n', 'n', -1, 0]] },
    { e: 20.6, d: 7, list: [[204.4, 217.4, 1, '#2f6a4c', ['c', '#3f7f5c'], 'n', 'n', -1, 0]] },
    { e: 22, d: 7, list: [[245.4, 254.6, 1, '#2f6a4c', ['c', '#3f7f5c'], 'n', 'n', -1, 0]] },
    // left: low sheds of the vegetable gardeners
    { e: 34, d: 5, list: [[270.4, 276, 1, '#8f8474', ['c', '#6f6a62'], 'n', 'n', -1, 0], [292.4, 297, 1, '#8a6a58', ['b', '#7f7a70'], 'n', 'n', -1, 0], [299, 304.6, 1, '#8f7a68', ['c', '#8a4a40'], 'n', 'n', -1, 0]] },
    // right: a new house of three storeys with a red tiled roof, its sides still grey; the brick skeleton of another one with its scaffolding
    { e: -35.6, d: 10, list: [[147.2, 151.8, 3, '#9a9da0', ['g', '#b04a30'], 'n', 'w', -1, 0, { flank: 'c' }]] },
    { e: -17.4, d: 9, list: [[142.2, 152.4, 3, '#a0604a', 'f', 'o', 'k', -1, 0, { flank: 'b', tank: 0, hut: 0 }]] },
  ],
  known: [
    // left: the green halls of the factory behind the mossy wall (depth and the two western ones guessed)
    [144.9, 1, 1, '#2f6a4c', ['k', '#3a7a58'], ['s', '#2f6a4c'], 'm', -1, 0], [135.4, 1, 1, '#2f6a4c', ['k', '#3a7a58'], ['s', '#2f6a4c'], 'm', -1, 0], [133.9, 1, 1, '#2f6a4c', ['c', '#3a7a58'], 'n', 'm', -1, 0, 1], [124.6, 1, 1, '#b0a48c', ['c', '#8a4a40'], 'n', 'n', -1, 0, 1], [124.5, 1, 1, '#a89c84', ['c', '#7a7a70'], 'n', 'n', -1, 0, 1],
    // right: villa in cream and pale blue behind its wall, the yellow house beside it
    [295.8, -1, 2, '#ece2c0', ['h', '#a8543c'], 'd', 'c', -1, 0], [305.4, -1, 2, '#e2c87a', ['t', '#a8432e'], 'd', 'b', -1, 0, 1],
  ],
  boxes: [
    // left: the green fence of the building site, its board with the picture of the school (words left out), red reflector strips
    ...siteFence(216.6, 269, 7.2, { h: 1.8, col: '#2f6b50' }), [225.2, 7.02, 1.3, 0.04, 0.7, 2.5, '#e8eaec', 0], [225.2, 6.96, 1.3, 0.02, 2.14, 2.5, '#2a4a9a', 0], [224.75, 6.96, 0.78, 0.02, 0.95, 2, '#97a07c', 0], [224.75, 6.93, 0.5, 0.02, 1.3, 1.75, '#dfe2de', 0], [226.15, 6.96, 0.28, 0.02, 1, 1.9, '#c4c8cc', 0], ...[219, 221.6, 233.2, 239.8, 247.4, 256].map(s => [s, 7.12, 0.5, 0.02, 1.14, 1.2, '#e03a30', 0]), [218.6, 7.1, 0.5, 0.02, 1.4, 1.75, '#c83a30', 0],
    [243.4, 6.6, 0.05, 0.05, 0, 2.3, '#e8e4d8', 1], ...[0.3, 0.9, 1.5].map(y => [243.4, 6.6, 0.055, 0.055, y, y + 0.3, '#e07a2a', 0]),
    // the yellow bars across the road (five before the board, seven before the way in) are paint: 'sp' of this street in tools/road-looks.json
    // left: heaps of earth, timber and pipes behind it
    [231, 13, 4.5, 2, 0, 1.6, '#7a5f44', 2], [240, 15, 5, 2.6, 0, 2.3, '#8f6a48', 2], [226, 17, 4, 2.4, 0, 1.2, '#8a7a64', 3], [220.8, 20, 3, 2.4, 0, 1.4, '#7a6a58', 3], [238, 24, 7, 2, 0, 1.1, '#9a8a70', 3], [237, 13.4, 3, 0.35, 2, 2.6, '#5a4436', 0],
    // left: hut of the ticket seller with its pale board, red and green sheets beside it, two poles side by side before it
    [185.4, 13, 1.5, 1.8, 2.5, 2.62, '#6f6a62', 0], [185.4, 14.6, 1.5, 0.06, 0, 2.5, '#2a2c2a', 1], [184, 13, 0.05, 1.7, 0, 2.5, '#4a5a4c', 1], [186.9, 13, 0.05, 1.7, 0, 2.5, '#2f6a4c', 1], [185.4, 11.1, 1.45, 0.05, 2.5, 3.55, '#ece4dc', 0], [185.4, 11.04, 1.2, 0.01, 2.95, 3.25, '#d8443a', 0], [185.4, 11.04, 1.2, 0.01, 2.56, 2.86, '#e8d23a', 0], [183.4, 11.2, 0.55, 0.04, 0, 1.75, '#b03038', 1], [188.6, 11.4, 1.6, 0.04, 0, 1.75, '#2f6a50', 1],
    ...twin(186.6, 9.6, 14.5), ...[[8.8, 13.95], [9.6, 14], [10.4, 13.95], [8.8, 12.6], [10.4, 12.6], [8.9, 11.2], [10.3, 11.2]].flatMap(([e, y]) => wires(186.6, 242.4, e, [y])), ...[[9, 12.6], [10.2, 12.6]].flatMap(([e, y]) => wires(242.4, 247.6, e, [y])),
    // left: rubbish and a grey sheet roof where the site fence begins
    [192.6, 13.4, 1.7, 1.6, 2.2, 2.3, '#6a665e', 0], [192.4, 12.6, 1.2, 0.9, 0, 1.1, '#8a7a68', 2], [191, 11, 1.4, 0.7, 0, 0.6, '#9a8a74', 2],
    // left: old wall of concrete planks under the bamboo, dry palm leaves before it
    [175.6, 10.9, 6, 0.1, 0, 1.7, '#8f8674', 1], ...Array.from({ length: 6 }, (_, i) => [170.2 + i * 2.2, 10.9, 0.14, 0.16, 0, 1.9, '#9a9284', 1]), [178, 8.2, 3, 1.1, 0, 0.45, '#a08c68', 2], [172.4, 8.6, 2.6, 0.9, 0, 0.35, '#94825f', 2], [173.4, 9.9, 0.9, 0.08, 0.2, 1.3, '#3a78b0', 0],
    // left: white gate pillars with balls and the green leaf of the way to the factory, mossy wall, transformer on two poles, pole
    ...[[153.2, 10.3], [157.4, 11.6]].flatMap(([s, e]) => [[s, e, 0.36, 0.36, 0, 2.9, '#e4dfd2', 1], [s, e, 0.46, 0.46, 2.9, 3.05, '#d8d2c4', 0], [s, e, 0.22, 0.22, 3.05, 3.45, '#eae6dc', 0]]), [153.8, 12, 0.04, 1.5, 0.1, 1.9, '#2f6a44', 1], [148, 11.2, 4.6, 0.13, 0, 2, '#8a7f64', 1], [141, 10.4, 2.4, 0.13, 0, 1.9, '#8f8468', 1],
    post(145.4, 13.2, 8.6, '#7a6a5c', 0.14), post(148.2, 13.4, 8.6, '#7a6a5c', 0.14), [146.8, 13.3, 1.7, 0.08, 8.2, 8.36, '#6a5a50', 0], [146.8, 13.3, 1.6, 0.4, 2.7, 2.82, '#6a6a64', 0], [146.4, 13.3, 0.7, 0.45, 2.82, 4.1, '#8f9a90', 0], [148.5, 13, 0.4, 0.2, 3.6, 5, '#c4a898', 0], post(147.6, 8.2, 6.6, '#a4a196', 0.13),
    // left: pairs of tall poles with cross arms inside the fence, transformer, single pole at its end
    ...twin(242.4, 8.6, 15), ...twin(247.6, 9.6, 15), ...[256.6, 259.4].map(s => post(s, 9.4, 10.5, '#b0ada4', 0.16)), [258, 9.4, 1.8, 0.08, 10, 10.2, '#6a6d70', 0], [258, 9.4, 1.7, 0.5, 4, 4.14, '#7a7d80', 0], [258, 9.4, 0.8, 0.5, 4.14, 5.5, '#8a9094', 0], post(267.6, 7.9, 9.4, '#b0ada4', 0.17),
    // left: east side of the site (green, then red sheets), the grey wall behind it, washing under the shed's eaves
    [269.3, 10.4, 3, 0.13, 0, 1.8, '#2f6b50', 14, 90], [269.6, 16.6, 3.1, 0.13, 0, 1.8, '#a8343c', 14, 90], [270.2, 32, 12, 0.12, 0, 2.2, '#c9c0ac', 1, 90],
    // left: steel pole and wooden pole with meters at the path, bamboo fence with black netting, bicycle spot, pole
    post(276.4, 9.2, 7.4, '#6a3f34', 0.06), post(275.8, 12.8, 7, '#6a5a48', 0.13), [275.8, 12.6, 0.22, 0.14, 1.9, 3.7, '#c8c4b0', 0], ...[0.4, 0.8, 1.2].map(y => [287.4, 9.4, 4.4, 0.03, y, y + 0.05, '#a8925f', 0]), ...Array.from({ length: 9 }, (_, i) => [283.2 + i * 1.05, 9.4, 0.03, 0.03, 0, 1.35, '#9a8454', 0]), [287, 14, 4.2, 4.2, 1.3, 1.34, '#26282a', 0], [283, 13.6, 0.03, 4, 0, 1.3, '#2e3032', 0], [291.6, 14, 0.03, 4.4, 0.3, 1.2, '#2e3032', 0], post(294.8, 8.9, 8.4, '#a9a69c'), [281.6, 7.6, 0.18, 0.18, 0, 0.75, '#d8d4c8', 1], [281.6, 7.6, 0.185, 0.185, 0.45, 0.62, '#d0483c', 0],
    // right: poles with their wires, loudspeakers, lamp
    ...[[175, -1.6, 8.6], [180.4, -1, 9.4], [200, -1, 9.4], [233.1, 0.3, 9.4], [262.6, 0.4, 9], [295.2, 0.9, 8.4]].flatMap(([s, e, h]) => [post(s, e, h), arm(s, e, h - 0.5)]), [180.4, -0.6, 0.4, 0.4, 9.2, 9.8, '#c4c4be', 0], [222.6, -8.2, 0.14, 0.14, 0, 9.4, '#a9a69c', 1], ...wires(180.4, 200, -1.3, [8.7, 8.7, 7.4]), ...wires(200, 233, -0.4, [8.8, 7.4]), ...wires(233, 262.6, 0.3, [8.6, 7.2]), ...wires(262.6, 295, 0.6, [8.2, 7]),
    // right: bricks for sale, stacked on pallets, and the seller's board (words left out)
    ...[195.2, 193.3, 191.4, 189.5].map((s, i) => stack(s, -2.6, 2.35, i)), ...[196.2, 194.3, 192.4].map((s, i) => stack(s, -4.4, 2.3, i + 1)), ...[187, 185.1].map((s, i) => stack(s, -2.4, 1.25, i + 2)), ...[186.4, 184.4, 182.4].map((s, i) => stack(s, -4.6, i ? 2 : 1.25, i)), ...[188.6, 186.6, 184.6, 182.6, 180.6].map((s, i) => stack(s, -11.4, 1.9 + i % 2 * 0.4, i + 1)), ...[192.6, 190.6].map((s, i) => stack(s, -12.6, 2.1, i)),
    [173, -16.2, 2.35, 0.05, 1.5, 4.4, '#c84a30', 0], [173, -16.14, 2.1, 0.01, 3.6, 4.2, '#e8c83a', 0], [173, -16.14, 2.35, 0.01, 1.5, 2.2, '#2f6ab0', 0], ...[170.6, 175.4].map(s => post(s, -16.2, 4.5, '#6a6d70', 0.05)),
    // right: green sheets round the brick skeleton, cement mixer, sand
    [156, -15.6, 2.6, 1.4, 0, 2.1, '#2a5a48', 1], [150.4, -14.4, 2.4, 1.2, 0, 0.8, '#a89878', 2], [145.6, -13.6, 1.8, 1, 0, 0.7, '#b0a080', 2], [147.8, -13.2, 0.5, 0.5, 0.3, 1.2, '#7a4a38', 1], ...[143, 145.6, 148.6, 151.4].flatMap(s => [4.4, 8].map(y => [s, -17.1, 0.05, 0.05, y, y + 3.2, '#b08a5a', 0])),
    // right: black netting round the beds, small grey hut in the field, blue sheet over a heap, path
    [220.4, -8.6, 3.2, 0.02, 0.2, 1.1, '#4a4c46', 0], [213.4, -9.4, 0.02, 5, 0.2, 1.1, '#54544c', 0], ...[217.4, 220.4, 223.4].map(s => [s, -8.6, 0.03, 0.03, 0, 1.4, '#8a7a5a', 0]), ...[-4.6, -7.8, -11, -14.2].map(e => [213.4, e, 0.03, 0.03, 0, 1.4, '#8a7a5a', 0]), [199.4, -14.4, 1.1, 1.1, 0, 2.3, '#a4a49e', 1], [208.4, -4.2, 2, 1.1, 0, 1.2, '#3a6fb0', 2], [217.4, -14.4, 2.6, 0.02, 0.2, 1, '#4a4c46', 0],
    // right: blue sheets over soil, boxes with vegetables beside the villa's wall
    [261.4, -4.2, 7, 1.9, 0, 1.4, '#3a66b0', 2], [250.6, -3.8, 3, 1.4, 0, 0.9, '#2c2e30', 2], ...[272.4, 274, 275.6].map((s, i) => [s, -3.4 - i % 2, 0.7, 0.32, 0, 0.35, '#c8a890', 1]),
    // right: apron of concrete before the walls; yellow pillars, wall under creepers, gate with bent irons, small gate house with a red tin roof, last gate
    ...[[276, 293], [293, 311]].map(([a, b]) => [(a + b) / 2, -0.8, (b - a) / 2, 1.75, 0, 0.05, '#b8b2a4', 0]),
    ...[277.8, 283.2, 286.8, 291.4, 296.6].flatMap(s => pillar(s, -2.9)), ...beam(278.1, 282.9, -2.9), ...beam(287.1, 291.1, -2.9), ...beam(291.7, 296.3, -2.9), ...beam(301, 303.6, -2.9),
    ...[0, 1].map(k => [284.15 + k * 1.7, -2.9, 0.8, 0.03, 0.12, 0.2, '#2f4a40', 1]), ...Array.from({ length: 13 }, (_, i) => [283.5 + i * 0.25, -2.9, 0.02, 0.02, 0.12, 1.9 + Math.sin(i / 12 * Math.PI) * 0.45, '#2f4a40', 0]), [285, -2.9, 1.55, 0.03, 1, 1.08, '#2f4a40', 1],
    ...[297.4, 300.6].flatMap(s => pillar(s, -2.8, 2.5)), [299, -2.75, 1.35, 0.05, 0.1, 2.2, '#e4e0cc', 1], [299, -2.8, 1.9, 0.7, 2.8, 2.92, '#a83a34', 0], [299, -2.4, 1.3, 0.03, 2.25, 2.75, '#e0a830', 0], [299, -2.3, 1, 0.02, 2.36, 2.66, '#b8302c', 0], [299, -2.8, 1.2, 0.6, 2.92, 3.4, '#2f4a9a', 0],
    ...pillar(303.8, -2.9), ...pillar(306.4, -2.9), [305.1, -2.9, 1.1, 0.04, 0.1, 1.8, '#5a4038', 1],
    ...[[280.4, 2.3], [289, 2], [294, 2.1], [302.4, 2.2]].map(([s, l]) => [s, -2.7, l, 0.55, 0.25, 1.95, '#4a7030', 0]), [309, -2.4, 2, 1, 0, 2.6, '#4a7030', 1],
  ].flatMap(b => Array.isArray(b[0]) ? b : [b]),
  fence: [],
  // right: bushes on the bank beside the street, papaya and a leafy young tree, the big old tree at the villa's gate; left: bamboo over the old wall, three thin palms beside the two poles, pines and old trees behind
  trees: { size: 1, rows: [
    [-3.4, 4.5, 237, 250, 'dudu'], [-3.2, 9, 199.4, 199.4, 'dudu'], [-6.4, 9, 241, 241, 'chuoi'],
    [11.6, 3.1, 172.4, 181.6, 'tre'], [14.6, 3.6, 172.2, 183, 'tre'], [9.6, 4.2, 172.2, 178, 'tre'], [13.4, 1.2, 190.4, 193, 'cau'], [15.6, 9, 177.9, 177.9, 'bachtan'],
    [26, 8, 172, 200, 'xacu'], [33, 9, 168, 206, 'nhan'], [44, 9, 176, 224, 'xacu'], [48, 3.4, 183, 194, 'cauvua'],
    [-4.6, 9, 309.6, 309.6, 'nhan'], [-0.8, 9, 312.4, 312.4, 'cau'], [-8, 6, 312, 320, 'nhan'], [-8, 9, 191.4, 191.4, 'tung'],
    [9, 2.6, 296, 307, 'bui'], [12.4, 2.8, 297, 308, 'bui'], [16, 3, 297, 308, 'bui'], [10, 9, 318, 318, 'chuoi'],
    [-5.4, 4.4, 121, 139, 'bang'],
  ], gaps: [] },
  palms: [],
  // the bamboo thicket over the wall, two old trees beside the villa, two tall pines behind the last gate
  plants: [[171.8, 8.4, 'tre', 1.6], [173.8, 8, 'tre', 1.7], [176, 8.4, 'tre', 1.6], [178.2, 8.8, 'tre', 1.4], [171.7, 7.4, 'bui', 1.4], [174, 7.4, 'bui', 1.4], [176.6, 7.6, 'bui', 1.2], [276, -13, 'xacu', 1.3], [279, -11.4, 'nhan', 1.3], [302.6, -8.6, 'bachtan', 1.5], [308.4, -9, 'bachtan', 1.7]],
};
