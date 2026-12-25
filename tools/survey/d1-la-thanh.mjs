// Đường La Thành, metres 80 to 215 of this line (about no. 17 to no. 70, opposite the new road to the north-east; the spot 6A-09 of the player's list is s 124), noted by eye in Street View from
// four standpoints (Google car, January 2026) and a picture of a visitor at the crossing with Phố Lê Lợi (July 2022). Only what was seen is written down; no picture is copied.
// s = metres from the west end (Phố Lê Lợi), e = metres to the side, + = left (north-east: the wide closed asphalt), - = right (south-west: the old houses).
// line = middle between the two mapped halves (© OpenStreetMap contributors). Corners and fronts come from bearings out of two standpoints: good to 1-2 m. The real street lies about 2.6 m north-east of the mapped one (lanes, strips).
// est (last figure 1): look guessed. "đoán" = guessed: s 0 to 80 and 215 to 268 (trees and palms only), the hall left at s 95, which way the open yard at right s 178-210 is laid out in its depth.
// The through road over the closed asphalt is taken out in d1-la-thanh-khep.mjs. The rows of concrete blocks were there in January 2026 and may be gone one day.
import { barriers, rails } from '../survey-kit.mjs';
const pots = (a, b, e, step = 0.7) => Array.from({ length: Math.round((b - a) / step) + 1 }, (_, i) => [a + i * step, e, 0.18, 0.18, 0, 0.4, ['#e4e2da', '#a8553a', '#8a4a34'][i % 3], 0]), post = (s, e, h, c = '#a9a69c', w = 0.13) => [s, e, w, w, 0, h, c, 1];
const RED = '#c8282c', bench = (s, e) => [[s, e, 0.75, 0.22, 0.4, 0.48, '#b8b0a0', 1], [s - 0.5, e, 0.1, 0.18, 0, 0.4, '#a8a090', 1], [s + 0.5, e, 0.1, 0.18, 0, 0.4, '#a8a090', 1]];
export default {
  name: 'Đường La Thành', len: 268, reach: 27,
  line: [[21.146985, 105.505431], [21.146903, 105.505683], [21.146811, 105.505951], [21.146711, 105.506153], [21.146576, 105.506331], [21.146440, 105.506456], [21.146311, 105.506553], [21.145980, 105.506735], [21.145317, 105.507092]],
  lanes: [[1, 0, 268, 7.4, 9.6], [-1, 0, 268, -1.8, 8]],
  nomed: [-1, 1e4], strips: [[0, 97, 2.6, 2.7], [138.4, 168.2, 2.6, 2.7], [200.4, 268, 2.6, 2.7]],
  drop: [[115.6, 145, -21, 0]],
  zone: [[83, 214, -34, -6], [101, 174, 12, 46], [174, 206, 12, 30]],
  clear: [[108, 156, -12, -5.8]],
  pave: [[176, 214, -24, -10.4]],
  rows: [
    // ---------------- right, south-west side, from the crossing towards the open yard
    { e: -15.4, d: 9, list: [[84.6, 89.8, 3, '#8f7c68', 'f', 'o', 'b', ['QUÁN ĂN', 1.2, '#c8282c', '#f8f0dc', 2.8], 0]] },
    { e: -17, d: 6, list: [[107.6, 113, 1, '#d8d4c8', ['c', '#8a4438'], 'n', 'n', -1, 0]] },
    { e: -10.2, d: 9, list: [
      [117.8, 122.1, 2, '#bdb6a4', 'f', ['a', '#5a5650'], 'q', [['XE MÁY', 0.8, '#f0eee8', '#c82c40', 2.75, 0, 0.62]], '#8f2f2a'],
      [122.2, 127.6, 2, '#bdb6a4', 'f', ['a', '#6a6660'], 'q', [['XE MÁY', 0.95, '#eef0ee', '#2a6fa8', 2.75, 0, 1]], '#8f2f2a', { ac: 1 }],
      [127.8, 129.8, 1, '#cfcdc6', ['c', '#8a6a64'], ['a', '#dcdad2'], 'n', -1, 0],
      [130, 133.3, 2, '#e8e6de', ['c', '#7a3a30'], ['x', '#cdc48e'], 'b', -1, 0],
      [133.5, 137.4, 2, '#b2ab9c', ['g', '#8a4632'], ['a', '#8a8780'], 'b', -1, ['s', '#8a4a40', 1.2]],
    ] },
    { e: -11, d: 7, list: [[143, 147.7, 1, '#e6e2d6', ['c', '#5f7464'], ['a', '#b89a48'], 'n', -1, 0], [147.75, 151.3, 1, '#e6e2d6', ['c', '#5f7464'], ['x', '#8f8a6c'], 'n', -1, 0]] },
    // behind the long low house: a block of two storeys and a half with a grey roof and a steel tank
    { e: -19, d: 8, list: [[142.4, 148.6, 3, '#cdc0a4', ['g', '#7f807a'], 'n', 'w', -1, 0, { tank: 1 }, 1]] },
    { e: -11, d: 6, list: [[158.4, 164.2, 1, '#c8c0ac', ['c', '#7a7468'], 'o', 'n', -1, 0], [164.5, 170, 1, '#b8ab96', ['a', '#7f4a36'], 'd', 'n', -1, 0]] },
    // corner house over the open yard: three storeys, brick-red windows, a big sheet of red tin over the roof
    { e: -12.4, d: 10, list: [[170.6, 177.6, 3, '#cbbf9c', ['r', '#8f2a28'], ['a', '#5a4a40'], ['w', '#8a4438'], ['LỚP HỌC THÊM', 0.9, '#eef0ee', '#c8282c', 2.8], 0]] },
  ],
  known: [
    [89, 1, 2, '#d4c8ac', ['c', '#8a8478'], 'x', 'w', -1, 0, 1],
    // right: fronts of the old houses at the bend, the row behind the open yard
    [94.4, -1, 3, '#cfccc6', 'f', 'x', 'b', [['THỜI TRANG', 1.2, '#e4e2dc', '#c8282c', 2.8]], 0], [99.5, -1, 3, '#cbbb92', ['g', '#a8432e'], 'o', 'f', -1, 0, { flank: 'p' }], [108.4, -1, 3, '#c4bca8', 'f', 'd', 'w', -1, 0, 1], [114.2, -1, 3, '#b5afa2', 'f', 'd', 'w', -1, 0],
    [180.6, -1, 2, '#c8bca8', ['r', '#8a3a30'], 'x', 'b', [['CÔNG TY', 0.8, '#2a4aa8', '#ffffff', 6.4]], 0], [186.1, -1, 4, '#cdb78e', 'f', 'g', 'b', -1, 0, { flank: 'p' }], [194.7, -1, 1, '#e0d2c8', 'f', 'x', 'n', -1, 0], [202.7, -1, 3, '#ece6d2', ['g', '#d8cfb4'], 'x', 'c', -1, 0],
    // left: mechanics' hall under a sheet roof with its blue board, workshops with wine-red folding doors, eating house of three storeys at the corner, the block after it
    [94.8, 1, 1, '#a8a294', ['c', '#7f8a88'], 'o', 'n', -1, 0, 1], [101.3, 1, 1, '#d4cab0', ['k', '#c9c0a4'], 'o', 'n', [['CƠ KHÍ · HÀN XÌ', 1.7, '#2a5fae', '#ffffff', 3.2, 0.1, 0.8]], 0], [114, 1, 1, '#b8a890', ['c', '#8a8f8c'], ['a', '#7a2a30'], 'n', -1, '#6a6660'],
    [211.4, 1, 3, '#e6dfca', 'f', ['w', '#b88a3a'], 'b', [['NHÀ HÀNG', 1.2, '#eef0ec', '#1c1c1c', 3.1, 0.05, 0.45], ['QUÁN ĂN', 1.1, '#e8c42a', '#2f7d3a', 3.3, 0.5, 0.95]], 0], [222.4, 1, 4, '#cdbba0', ['g', '#a8583a'], 'o', 'b', -1, 0, 1],
  ],
  boxes: [
    // the middle: red and white concrete blocks before and after the planted piece
    ...barriers(97, 137.4, 2.6), ...barriers(169, 200, 2.6),
    // the closed asphalt: blocks with blue arrow boards along the street (its two other sides: tools/road-looks-a.json), white hatching on the ground
    ...barriers(124, 171, 13.2, { arrows: true, col: '#b9b4a8' }), ...Array.from({ length: 13 }, (_, i) => [131 + i * 3.1, 17.6 + Math.min(i, 9) * 0.55, 0.16, 1.9 + Math.min(i, 9) * 0.35, 0, 0.046, '#c4c0b4', 0, 24]), [150, 14.6, 21, 0.08, 0, 0.046, '#c4c0b4', 0],
    // right: pole and yard of the low house set back, white gate, big round bush with pots, red forecourt
    post(105.4, -7.4, 8.4, '#8f8a80'), ...rails(108, 111.2, -12.6, { post: '#dcdad0', plinth: '#cfcabc', bar: '#5a5c60', h: 1.7, ph: 0.5 }), ...pots(108.4, 112.6, -11.8), [115.4, -8.6, 2.1, 1.5, 0, 2.6, '#5a7a34', 0], [115.4, -8.6, 1.5, 1.1, 2.5, 3.1, '#5a7a34', 0], ...pots(113.4, 117.6, -6.9, 0.6),
    [122.8, -8.4, 5, 1.7, 0, 0.12, '#a05a48', 1], [128.6, -9.2, 0.45, 0.3, 0, 0.9, '#c8b48a', 1], [128.4, -9.4, 0.28, 0.02, 2.3, 3.1, RED, 0],
    // right: ornate gate of bronze-coloured iron between white pillars, a tree in the yard behind it
    ...[137.8, 142.5].flatMap(s => [[s, -10.2, 0.32, 0.32, 0, 3.1, '#eceae2', 1], [s, -10.2, 0.4, 0.4, 3.1, 3.25, '#d8d4c8', 0]]), [140.15, -10.2, 2, 0.05, 0.15, 0.9, '#7a5030', 1], [140.15, -10.2, 2, 0.04, 1.5, 1.6, '#8a5c38', 0], [140.15, -10.2, 1.9, 0.04, 2.3, 2.42, '#8a5c38', 0], [140.15, -10.2, 1.2, 0.04, 2.7, 2.82, '#8a5c38', 0], [140.15, -10.2, 0.5, 0.04, 2.95, 3.1, '#8a5c38', 0], ...Array.from({ length: 15 }, (_, i) => [138.3 + i * 0.264, -10.2, 0.025, 0.025, 0.9, 2.3 + Math.sin(i / 14 * Math.PI) * 0.7, '#8a5c38', 0]), [140.15, -10.2, 0.05, 0.06, 0.15, 3.1, '#6a4428', 0], [142.75, -10.6, 0.3, 0.12, 0, 1.9, '#e4e0d4', 1],
    ...pots(145.6, 148.6, -10.2, 0.6), [146.6, -10, 0.45, 0.35, 0, 0.5, '#c8c4b8', 1], [143.8, -10, 0.4, 0.3, 0.35, 1.3, '#4a7030', 0],
    // right: pole with boxes and a grey sheet at the lane; tea stall under blue sheets, stools, its yellow-green board
    post(155.4, -7.6, 8.4, '#5a5850'), [155.4, -7.42, 0.25, 0.14, 2.6, 3.5, '#a8a8a0', 0], [156.6, -10, 0.9, 0.04, 0.2, 3, '#8f98a4', 0],
    [161, -8.6, 3.9, 2, 2.45, 2.55, '#3a6fb8', 0], [165.6, -9, 1.3, 1.4, 2.3, 2.38, '#6a7480', 0], ...[157.4, 161, 164.7].map(s => [s, -6.8, 0.04, 0.04, 0, 2.45, '#7f8488', 0]), [158.6, -6.9, 0.45, 0.03, 0.3, 1.25, '#e4dc5a', 0], ...[[159.8, '#2f62c0'], [160.6, '#c83a30'], [162, '#2f62c0'], [162.9, '#2f62c0'], [163.6, '#4a9a50']].map(([s, c]) => [s, -7.6, 0.18, 0.18, 0, 0.4, c, 0]), [161.6, -9.8, 1.1, 0.45, 0, 0.9, '#5a7a94', 1],
    // right: long red banners on the lamp post at the end of the planted piece
    ...[-0.62, 0.62].map(d => [168.6 + d, 2.6, 0.5, 0.02, 2.4, 6.4, '#d0242a', 0]), [168.6, 2.6, 1.15, 0.03, 6.4, 6.46, '#8a8f92', 0],
    // right: the open paved yard: benches, pole with a triangular blue sign, awnings and small flags of the low houses behind
    ...bench(186.6, -9.4), ...bench(193.4, -9.6), ...bench(200.2, -9.8), post(202.4, -8.8, 8.4, '#6a665c', 0.15), [203.1, -8.6, 0.3, 0.02, 2, 2.5, '#2a5ab8', 0], ...Array.from({ length: 12 }, (_, i) => [180.5 + i * 1.6, -18.6, 0.16, 0.01, 3.1, 3.4, i % 2 ? '#d8302c' : '#e06a2a', 0]),
    // left: rubble, tyres and a wall of old sheets at the edge of the bamboo, planter, pole and lamp at the corner of the brick pavement, boards and steps of the eating house
    ...[[179, '#8f8c84'], [182.4, '#7f7c74'], [186, '#96938a']].map(([s, c]) => [s, 21.4, 1.7, 0.5, 0, 1.25, c, 1]), ...[177.6, 180.8].map(s => [s, 20.4, 0.5, 0.28, 0, 1, '#9a4a30', 0]), [184.2, 20.4, 0.45, 0.25, 0, 0.95, '#3a3836', 0], [188.6, 20.2, 0.6, 0.05, 0.1, 1.2, '#d8c8a0', 0], [190.4, 20.2, 0.5, 0.05, 0.1, 1.1, '#c8a060', 0], [193.6, 15.6, 0.45, 0.45, 0, 0.5, '#a8684a', 1], post(196.6, 16.4, 8.4, '#a89a78', 0.14), [197.6, 17.2, 0.4, 0.06, 0.1, 2.2, '#8a3a30', 0], ...[0, 1, 2, 3, 4].map(i => [208.4, 20.4 + i * 0.35, 2.4, 0.2, 0, 0.2 + i * 0.2, '#a89c86', 1]),
  ].flatMap(b => Array.isArray(b[0]) ? b : [b]),
  fence: [],
  trees: { size: 1.45, rows: [
    // right: two trees close together before the double house, a tree over the gate, big round ones over the stall, two trees in the open yard; the rest guessed
    ...[119.6, 126.4].map(s => [-7, 9, s, s, s < 123 ? 'sau' : 'nhan']), [-12.6, 9, 142.2, 142.2, 'nhan'], ...[158, 164.4].map(s => [-8.4, 9, s, s, 'bang']), [-10.6, 9, 173.4, 173.4, 'sau'], ...[187.8, 192].map(s => [-9.6, 9, s, s, 'bang']), [-10.5, 9, 76, 84, 'bang'], [-10.5, 10, 12, 66, 'bang'], [-9.5, 9, 212, 264, 'bang'],
    // left: trees over the workshops, bamboo and old trees beside the closed asphalt
    ...[88, 94, 107.6, 112.8, 118.6].map(s => [21.5, 9, s, s, 'bang']), [27, 5, 176, 194, 'tre'], [32, 5, 172, 200, 'tre'], [36, 7, 170, 205, 'keo'], [18.5, 9, 220, 264, 'nhan'],
  ], gaps: [] },
  palms: [20, 44, 66, 88, 143.4, 165.4, 215, 229, 243, 258].map(s => [s, 2.6]),
};
