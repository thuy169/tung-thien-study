// Flower market, the stalls in the lane west of Đường Phú Hà, metres 5 to 110 of this line, noted by eye in Street View from two standpoints (Google car, May 2026). No picture is copied.
// s = metres from Đường Phú Hà, e = metres to the side, + = left (south), - = right (north). line = middle of the mapped lane (© OpenStreetMap contributors); the real carriageway is about 9 m wide and lies 3 m
// farther south, so the row on the right side stands 1 m farther from the middle than it does (its real front is at e -2). "đoán" = guessed: joints between the stalls right s 20-36 and left s 20-38, the way the brick pallets go on beyond s 90.
const PAL = ['#9a7a68', '#a08470', '#8f7060', '#b09a88'], pallet = (s, e, i) => [s, e, 0.62, 0.62, 0, 1.55 + (i * 7 % 3) * 0.12, PAL[i % 4], 1], cart = (s, e) => [[s, e, 0.62, 0.42, 0.35, 0.95, '#a8a69c', 1], [s, e, 0.66, 0.46, 0.9, 0.98, '#8f8d84', 0], [s - 0.4, e + 0.4, 0.2, 0.05, 0, 0.4, '#3a3a38', 0], [s + 0.4, e + 0.4, 0.2, 0.05, 0, 0.4, '#3a3a38', 0]];
export default {
  name: 'Chợ hoa, ngõ phía tây Đường Phú Hà', len: 150,
  line: [[21.148757, 105.502154], [21.148715, 105.502053], [21.148523, 105.500605]],
  drop: [],
  zone: [[3, 112, -16, 20]],
  clear: [[4, 110, -9, 11]],
  pave: [],
  rows: [
    // right, north side: open stall with crates at the corner, orange sheets, green sheet wall, then a closed row under one long green roof as far as the low house of the public toilets
    { e: -3.2, d: 3.4, list: [[8.4, 11.6, 1, '#8f7a6a', ['c', '#b0604e'], 'o', 'n', -1, 0], [11.7, 15.4, 1, '#a39a8c', ['c', '#b0604e'], ['x', '#c06a44'], 'n', -1, 0], [15.5, 20, 1, '#2f5f4a', ['c', '#93a890'], ['x', '#3f7058'], 'n', -1, 0], [20.1, 25, 1, '#8f8a80', ['c', '#8a4a44'], ['x', '#a83a34'], 'n', -1, 0, 1], [25.1, 30.4, 1, '#8f8a80', ['c', '#8fa58c'], ['x', '#5a7488'], 'n', -1, 0, 1], [30.5, 35.8, 1, '#8f8a80', ['c', '#8fa58c'], 'o', 'n', -1, 0, 1], [35.9, 39.6, 1, '#c4c2ba', ['c', '#7f9a88'], ['x', '#d4d4d0'], 'n', -1, 0], [39.7, 45.6, 1, '#5a5a58', ['c', '#7f9a88'], ['a', '#4a5f94'], 'n', -1, 0], [45.7, 50.6, 1, '#dcdcd6', ['c', '#7f9a88'], ['x', '#cfd0cc'], 'n', -1, 0]] },
    { e: -7, d: 4.6, list: [[52, 61.4, 1, '#e4cfa4', ['c', '#b8a890'], 'n', 'n', -1, 0]] },
    { e: -3.4, d: 4, list: [[63.4, 67.8, 1, '#3f6a5c', ['c', '#7f9a88'], ['x', '#3a4f9a'], 'n', -1, 0], [67.9, 71.4, 1, '#7a5f50', ['c', '#8a8478'], ['a', '#6a5648'], 'n', -1, 0], [71.5, 75.4, 1, '#4f7a6c', ['c', '#93a890'], ['x', '#4f7f70'], 'n', -1, 0]] },
    // left, south side: purple shutters at the corner, green and red roofs, white sheets over the last stall
    { e: 9.6, d: 3.4, list: [[13.4, 17.6, 1, '#6a5f78', ['c', '#b0604e'], ['a', '#6a5a8a'], 'n', -1, 0], [17.7, 21, 1, '#6a5f78', ['c', '#b08a74'], ['a', '#6a5a8a'], 'n', -1, 0], [21.1, 25, 1, '#4a4a48', ['c', '#8fa58c'], ['x', '#b05a38'], 'n', -1, 0], [25.1, 29.4, 1, '#8f8a80', ['c', '#8fa58c'], ['x', '#5f7488'], 'n', -1, 0], [29.5, 34, 1, '#8f8a80', ['c', '#8fa58c'], ['x', '#b05a38'], 'n', -1, 0, 1], [34.1, 38, 1, '#8f8a80', ['c', '#b0604e'], ['a', '#5f5f64'], 'n', -1, 0], [38.1, 42.4, 1, '#8f8a80', ['c', '#8fa58c'], ['a', '#6a5a8a'], 'n', -1, 0], [42.5, 46.4, 1, '#8f8a80', ['c', '#a8b4a0'], ['a', '#7a6a9a'], 'n', -1, 0], [46.5, 50, 1, '#dcd8cc', ['c', '#e4e0d4'], ['x', '#d8d4c8'], 'n', -1, 0]] },
  ],
  known: [],
  boxes: [
    // right: crates of foam and pails in the open corner stall, pole with loudspeakers behind it, boards on the pole
    [9.2, -2.9, 0.5, 0.35, 0, 1.6, '#e0dcd0', 1], [10.4, -2.9, 0.45, 0.35, 0, 0.9, '#d8d8d4', 1], [7.2, -7.4, 0.09, 0.09, 0, 6, '#6a3f38', 1], [6.8, -7.3, 0.24, 0.2, 5.1, 5.45, '#d8d4c8', 0], [7.6, -7.3, 0.24, 0.2, 5.1, 5.45, '#d8d4c8', 0], [8.3, -4.9, 0.04, 1.65, 0.25, 2.3, '#b0603c', 0], [8.3, -4.9, 0.05, 0.05, 0, 2.5, '#5a4a40', 0], [8.1, -4.9, 0.3, 1.7, 2.4, 2.46, '#a8584a', 0], [13.3, 11.3, 0.04, 1.65, 0.2, 2.4, '#5f4f7a', 0], [13.1, 11.3, 0.3, 1.7, 2.45, 2.51, '#b0705c', 0], [7.2, -7.25, 0.26, 0.03, 3.3, 4.3, '#7a9ac0', 0],
    // right: narrow windows, blue signs and iron doors of the toilets, dustcarts before them, pole with a transformer and a red notice
    ...[53.2, 60.4].map(s => [s, -6.96, 0.42, 0.03, 0.05, 2, '#5f6468', 0]), ...[55.2, 58.6].map(s => [s, -6.96, 0.55, 0.03, 1.9, 2.3, '#33322e', 0]), ...[54.1, 59.6].map(s => [s, -6.95, 0.28, 0.02, 1.7, 2.05, '#2a56a8', 0]), ...[53.8, 55, 56.6, 57.8, 59.2, 60.6].flatMap(s => cart(s, -5.7)), ...[64.6, 66.2].flatMap(s => cart(s, -2.4)),
    [62.2, -4, 0.16, 0.16, 0, 10, '#8f8a80', 1], ...[9.4, 8.7].map(y => [62.2, -4, 0.06, 0.95, y, y + 0.1, '#6a6d70', 0]), [62.2, -3.8, 0.45, 0.35, 4, 5, '#4a4d50', 0], [62.2, -3.78, 0.28, 0.02, 0.6, 1.1, '#d03a30', 0],
    // right: pallets of bricks and tiles in rows
    ...Array.from({ length: 26 }, (_, i) => pallet(77 + Math.floor(i / 2) * 1.55, i % 2 ? -5.2 : -3.7, i)),
    // left: old wall with its coping behind the pavement, notice board
    [59, 13, 8.8, 0.13, 0, 2, '#9a7f5c', 1], [59, 13, 8.9, 0.2, 2, 2.12, '#b0a084', 0],
  ],
  fence: [],
  trees: { size: 1, rows: [[-8.6, 7, 12, 46, 'nhan'], [-13, 8, 14, 50, 'xacu'], [-7.6, 9, 51, 51, 'nhan'], [-6.4, 9, 63.6, 63.6, 'bang'], [-9, 4, 64, 72, 'chuoi'], [14.6, 6.5, 16, 48, 'sau'], [18, 7, 20, 50, 'xacu'], [9.8, 6, 70, 96, 'bangdo'], [17, 3.4, 62, 76, 'cauvua']], gaps: [] },
  palms: [],
};
