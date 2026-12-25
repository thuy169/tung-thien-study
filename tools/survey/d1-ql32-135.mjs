// Quốc lộ 32 at no. 135, 160 m, noted by eye in Street View (Google car, January 2026), one place every 20 m, both sides; no picture is copied.
// line = the yellow line in the middle; s runs to the north-west (s 81 = the place of the photograph in the owner's list), e = metres to the side, + = left (south-west), - = right (north-east).
// Fronts were measured from two or three cameras each (they agree within about 1.5 m), widths to about 0.7 m, depths are guessed. A last 1 = mostly hidden by trees or by the row in front, the look is a guess.
// Left: one row of low shops under tin roofs behind an earth yard, higher houses behind it. Right: car dealer's yard, lorry park with a dark green fence, a tent with wooden furniture. No names of shops or makes of cars are written.
import { fence } from '../survey-kit.mjs';
const k = (i, n) => { const s = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453; return s - Math.floor(s); };
/** Small lorry parked with its nose to the street: cab, wind-screen with a sun shade, tarpaulin body, wheels. */
const lorry = (s, e, cab, body, y = 2.15) => [[s, e - 0.85, 0.82, 0.85, 0.35, 1.25, cab, 1], [s, e - 1.05, 0.78, 0.62, 1.25, 1.95, cab, 0], [s, e - 0.42, 0.68, 0.02, 1.25, 1.8, '#cfae4e', 0], [s, e + 0.01, 0.78, 0.03, 0.4, 0.62, '#3a3c40', 0], [s, e - 3.2, 0.88, 1.42, 0.62, y, body, 1], ...[-0.68, 0.68].flatMap(x => [[s + x, e - 0.8, 0.12, 0.3, 0, 0.6, '#25231f', 0], [s + x, e - 3.6, 0.12, 0.3, 0, 0.6, '#25231f', 0]])];
const COL = ['#3a4a6c', '#2c3854', '#858a8c', '#34456a', '#41547a', '#2b3a58', '#364664', '#b9bbb8'], TARP = ['#4a4c42', '#33402f', '#34383a', '#3a3f38'];
/** Concrete tub with a clipped round bush. */
const tub = (s) => [[s, -13.1, 0.74, 0.34, 0, 0.55, '#aba79c', 1], [s, -13.1, 0.66, 0.34, 0.55, 1.12, '#5a7040', 0]];
// a tree by itself (from = to): apply-survey.mjs plants the first of a row 1.25 m before its place
const ONE = (r) => (r[2] === r[3] ? [r[0], 1, +(r[2] + 1.25).toFixed(2), +(r[2] + 1.25).toFixed(2), r[4]] : r);
export default {
  name: 'Quốc lộ 32, số 135', len: 162, reach: 0,
  line: [[21.1235295,105.5206429],[21.1236599,105.520505],[21.1237914,105.5203686],[21.1239239,105.5202341],[21.1240545,105.5200948],[21.1243102,105.5198209],[21.1244384,105.519684],[21.1245678,105.5195472]],
  drop: [],
  zone: [[-26, 184, 5, 27.5], [-26, -12, 27, 50], [12, 31, 27, 43], [47, 55, 27, 44], [70.5, 84.5, 27, 44], [99, 122.5, 27, 44], [-28, 184, -30, -5], [-6, 57, -80, -28]],
  pave: [],
  rows: [
    { e: 19.4, d: 9, list: [
      [-3, 8.6, 1, '#7f796e', 'c', 's', 'n', -1, 0, 1], [9, 15.8, 1, '#8b8478', 'm', 'o', 'n', -1, 0], [16, 21.3, 1, '#9c978a', 'm', 'o', 'n', -1, '#24584a'], [21.5, 26.8, 1, '#dedcd4', 'f', ['a', '#e6e4dc'], 'n', -1, 0],
      [27, 35.6, 1, '#b7ae9b', 'f', ['x', '#a59f92'], 'n', ['GARA Ô TÔ', 3.1, '#a8241e', '#ffd76a'], 0], [35.8, 41.1, 3, '#5b544e', 'f', ['c', '#6a4e30'], ['w', '#8a4a34'], -1, 0], [41.3, 46.4, 2, '#4d433b', 'g', ['a', '#5e9068'], ['b', '#28405c'], -1, 0],
      [112.7, 119.3, 1, '#7d5142', ['c', '#5a5048'], ['c', '#e4e0d6'], 'n', -1, '#4c443c'], [122, 127.6, 1, '#cfcabc', ['c', '#8a877e'], 'o', 'n', -1, '#e2dccb'], [130, 135.4, 1, '#6f7a70', ['c', '#66706a'], 'n', 'n', -1, 0, 1],
    ] },
    { e: 14.5, d: 12, list: [
      [55.9, 65.9, 1, '#3a3734', 'f', 'o', 'n', ['GARA Ô TÔ', 2.2, '#1f1d1c', '#e2a63a'], 0], [66.1, 70.1, 1, '#55504a', 'f', 'o', 'n', ['NỘI THẤT Ô TÔ', 1.9, '#e9e6e2', '#c62828'], 0], [70.3, 76.8, 1, '#8a7f72', 'm', 'o', 'n', ['HÀNG TIÊU DÙNG', 1.5, '#bd3f50', '#f6efe8'], 0],
      [77, 81.4, 1, '#a89878', 'm', 'o', 'n', ['KEM TƯƠI', 1.2, '#e0c83a', '#c62828'], 0], [81.6, 86.3, 1, '#3f3a35', 'm', 'o', 'n', ['CHÈ LAM · KẸO LẠC', 0.8, '#d8c63a', '#b71c1c'], 0], [86.5, 92.7, 1, '#8f6a55', 'm', 'x', 'n', -1, '#7a3a30', 1],
      [93, 105.8, 1, '#6f685d', 'm', 'o', 'n', ['KEM TƯƠI', 1.4, '#1f5f43', '#f2f2e6'], '#23563f'], [106, 112.3, 1, '#7a6a58', 'm', 'o', 'n', ['QUÁN ĂN', 1.1, '#a8302a', '#ffe07a'], 0],
    ] },
    // milk shop at the mouth of the path and the big open tin hall beside it; low stalls and a green shop after the trees
    { e: 12.2, d: 10, list: [[141.3, 146.3, 1, '#e6dfd0', 'f', ['x', '#a9a498'], 'n', ['CHÈ LAM · KẸO LẠC', 1.6, '#ead9cc', '#c8372f'], 0], [146.6, 157, 1, '#8a3430', 'f', 'o', 'n', -1, 0], [168.2, 172.2, 1, '#b9ad92', 'm', 'o', 'n', -1, 0], [172.6, 181, 1, '#4f6a48', 'm', 'o', 'n', ['VẬT TƯ NÔNG NGHIỆP', 1.3, '#3f6f35', '#ffeb3b'], 0]] },
    // low white front with a dark lettered board and a ramp before the office block (the letters could not be read: its trade is a guess)
    { e: 17, d: 8, list: [[-23.6, -14, 1, '#ecebe6', 'f', 'g', 'n', ['PHÒNG KHÁM', 1.5, '#eceae6', '#2a2f5a'], 0, 1]] },
    // behind the row: office block with bands of glass, a gable house beside a white one, the hotel (five storeys, red panels), three-storey houses, the slate-blue villa
    { e: 27.4, d: 20, list: [[-22.2, -13, 5, '#cbb99c', 'f', 'g', ['g', '#c3a45e'], -1, 0, { flank: 'c' }]] },
    { e: 28.6, d: 12, list: [[13.8, 22.4, 3, '#8f6350', ['g', '#5a4a44'], 'd', 'b', -1, 0], [22.6, 29.4, 3, '#dfe2de', 'f', 'd', ['b', '#2f8f84'], -1, 0], [71.8, 77.4, 3, '#d8cfae', 'g', 'd', ['b', '#6f9a84'], -1, 0], [77.6, 83.2, 3, '#d3d2cc', 'f', 'd', 'w', -1, 0], [101, 110.5, 3, '#96948c', 'f', 'd', 'n', -1, 0, 1]] },
    { e: 28.4, d: 14, list: [[48, 53.7, 5, '#8d8f90', 'f', 'd', ['b', '#b8433c'], ['KHÁCH SẠN', 'v', '#ece6da', '#b8433c'], 0]] },
    { e: 31.5, d: 11, list: [[112, 121.2, 4, '#9aa3ad', ['h', '#46423f'], 'd', ['f', '#dcdcd6'], -1, 0]] },
    // the tent with wooden furniture: brown sheet gable, dark inside
    { e: -13.6, d: 9, list: [[151.8, 162.3, 1, '#3a2f28', ['k', '#4a3a30'], 'o', 'n', ['ĐỒ GỖ · NỘI THẤT', 1.3, '#2b211c', '#f0cf4a'], 0]] },
  ],
  known: [],
  boxes: [
    // stone carver's yard: lanterns, small altars, stelae, blocks
    ...Array.from({ length: 34 }, (_, i) => { const s = -4 + (i % 12) * 1.45 + k(i, 1) * 0.6, e = 9.6 + Math.floor(i / 12) * 2.5 + k(i, 2) * 0.8, t = 0.7 + k(i, 3) * 1.5; return [[s, e, 0.42 + k(i, 4) * 0.25, 0.32, 0, 0.35, '#8b8983', 1], [s, e, 0.2 + k(i, 5) * 0.2, 0.18, 0.35, t, '#a09e97', 0], ...(i % 3 ? [] : [[s, e, 0.42, 0.36, t, t + 0.14, '#7d7b75', 0]])]; }).flat(),
    // way to the hotel: white gate wall, hedge with its board
    [47.8, 15.2, 1.1, 0.16, 0, 2.2, '#dcd8cc', 1], [51.2, 15, 0.22, 0.22, 0, 2.6, '#dcd8cc', 1], [53.6, 15.2, 1.9, 0.6, 0, 2.05, '#3f6f2c', 1], [53.6, 14.6, 1.9, 0.06, 2.1, 3.5, '#3b3f3d', 0], [53.6, 14.52, 1.6, 0.03, 2.75, 3.25, '#dcdcd6', 0],
    // wall of the tall sign over the open hall, leaning board, boards on feet in front of the stalls
    [151.8, 12.25, 5.2, 0.12, 3.75, 5.6, '#b7b5ae', 0], [78.6, 12.6, 0.8, 0.05, 0.2, 2.1, '#d8c23a', 0], [83.6, 12.4, 0.5, 0.05, 0.3, 1.9, '#d8c23a', 0], [75.8, 12.8, 0.45, 0.05, 0.2, 2, '#c03a34', 0], [97.5, 12.6, 1.2, 0.05, 0.5, 2.1, '#d8a83a', 0], [157.8, 10.6, 1.4, 0.06, 0.3, 1.8, '#d8c84a', 0, 12],
    ...[79.8, 80.9, 94.5, 96, 99.6, 101.4, 103.2].flatMap(s => [[s, 11.6, 0.6, 0.35, 0.42, 0.48, s < 82 ? '#d8a82a' : '#a39e92', 0], [s, 11.6, 0.1, 0.1, 0, 0.42, '#8f8a7e', 0]]),
    // path between brick edges to the village and the red sheet wall on a stone foot along it
    [139.9, 21, 0.14, 9.5, 0, 0.9, '#8f8a80', 1], [139.9, 21, 0.05, 9.5, 0.9, 3.1, '#8f3a30', 1], [136, 16, 0.12, 5, 0, 0.5, '#9a5a48', 1],
    // loudspeakers on their mast
    [157.2, 11.4, 0.08, 0.08, 0, 8.6, '#8a8c8c', 1], [156.7, 11.4, 0.34, 0.2, 7.9, 8.3, '#d8d6ce', 0], [157.7, 11.4, 0.34, 0.2, 7.9, 8.3, '#d8d6ce', 0],
    // flower tub at the lamp in front of the car yard
    [54.4, 9.3, 0.35, 0.35, 0, 0.7, '#dcd8cc', 1], [54.4, 9.3, 0.4, 0.4, 0.7, 1.05, '#c23a35', 0],
    // ---- right side. Show room of the car dealer: glass front, white band, grey boards above (51 m wide, 14.6 m high, both from two cameras; depth guessed)
    [25.8, -65, 25.8, 12.5, 0, 0.7, '#aaa69c', 1], [25.8, -65.4, 25.3, 12.1, 0.7, 7.3, '#3b474d', 1], [25.8, -65, 25.8, 12.7, 7.3, 9.9, '#e4e4e0', 0], [25.8, -65, 25.8, 12.8, 9.9, 14.6, '#6b6c67', 0], ...[0.4, 8, 16.4, 24.8, 33.2, 41.2, 50.9].map(s => [s, -52.6, 0.3, 0.3, 0.7, 7.3, '#dadad4', 1]), [46, -52.9, 4.2, 0.1, 0.7, 6.4, '#23282b', 0],
    // guard house, pylon slab, tall double pylon, large board on posts, red board at the way in
    [53, -30.2, 3.4, 2.2, 0, 3.3, '#8f9088', 1], [53, -30.2, 4, 2.8, 3.3, 4.3, '#4b4c49', 0], [55.5, -25.6, 0.95, 0.25, 0, 9, '#85888a', 1], [55.5, -25.3, 0.8, 0.04, 7.4, 8.6, '#d8d8d4', 0],
    [0.4, -23.2, 0.35, 0.35, 0, 11.5, '#55585a', 1], [2.8, -23.2, 0.35, 0.35, 0, 11.5, '#55585a', 1], [1.6, -23.2, 1, 0.2, 1.2, 11, '#3b3f42', 0], [1.6, -23.2, 2.1, 0.42, 11.5, 17, '#a9adae', 1],
    [53.5, -16.2, 4.1, 0.12, 3.5, 6.9, '#c9c3b6', 0], [53.5, -16.06, 2.2, 0.03, 4.2, 6.2, '#8f9296', 0], ...[49.6, 53.5, 57.4].map(s => [s, -16.4, 0.09, 0.09, 0, 6.9, '#7d8082', 1]), [57.4, -13.7, 1.5, 0.06, 0.55, 1.75, '#c0504a', 0], [56.2, -13.8, 0.05, 0.05, 0, 0.6, '#4a4a48', 1], [58.6, -13.8, 0.05, 0.05, 0, 0.6, '#4a4a48', 1],
    ...Array.from({ length: 20 }, (_, i) => 37.4 - i * 2.65).flatMap(tub), [12, -14.6, 26, 0.5, 0, 0.75, '#4d7a34', 1], [12, -31, 25, 14.5, 0, 0.03, '#7f5a46', 0], [54, -14.8, 3.2, 1.6, 0, 0.6, '#4d7a34', 1], [40.5, -20, 0.5, 6, 0, 0.7, '#4d7a34', 1], ...[34.6, 24, 12, 1.5, -9].flatMap(s => [[s, -14, 0.3, 0.02, 0.5, 2.2, '#c23a38', 0], [s - 0.3, -14, 0.02, 0.02, 0, 2.3, '#8a8a86', 0]]),
    // lorry park: dark green sheet fence, a container on its trailer, small lorries in a row
    ...fence('site', 57.5, 128.5, -15.3, { h: 2.4, col: '#24483d' }),
    [76, -9.7, 6.1, 1.22, 1.32, 4.2, '#b2386c', 1], [77.4, -9.7, 7, 0.45, 0.95, 1.3, '#4c4c4a', 0], ...[70.8, 72.1, 73.4, 81.6, 82.9].flatMap(s => [[s, -8.6, 0.5, 0.2, 0, 1, '#26241f', 1], [s, -10.8, 0.5, 0.2, 0, 1, '#26241f', 0]]), [85.2, -9.7, 1.25, 1.15, 0.9, 3.15, '#cfcfc9', 1], [86.9, -9.7, 0.6, 1.05, 0.55, 1.9, '#cfcfc9', 1], [86.2, -9.7, 0.06, 0.95, 2, 2.9, '#2a2e30', 0], [87.1, -8.6, 0.48, 0.18, 0, 0.95, '#26241f', 0], [87.1, -10.8, 0.48, 0.18, 0, 0.95, '#26241f', 0],
    ...lorry(97, -10.6, '#b9bbb8', '#8f9391', 3), ...[100.6, 103, 105.4, 107.8, 110.4, 113, 116.6, 121.6, 123.8, 125.8, 128.1].flatMap((s, i) => lorry(s, -10.8, COL[(i * 3) % 8], TARP[(i * 5) % 4])),
    // bus stop pad with its sign, km stone, warning board on a red and white post
    [98, -8.2, 4, 0.55, 0, 0.13, '#aca89e', 0], [94.6, -8.2, 0.04, 0.04, 0, 2.5, '#8a8c8c', 1], [94.6, -8.2, 0.34, 0.03, 1.6, 2.4, '#2f5a9c', 0], [86.1, -7.6, 0.17, 0.1, 0, 0.5, '#e8e4da', 1], [86.1, -7.6, 0.17, 0.1, 0.5, 0.72, '#c8362e', 0],
    ...Array.from({ length: 5 }, (_, i) => [132.6, -9.4, 0.05, 0.05, i * 0.6, i * 0.6 + 0.6, i % 2 ? '#c8362e' : '#e8e4da', i ? 0 : 1]), [133.3, -9.4, 0.8, 0.03, 2.2, 3, '#2f62b0', 0],
    // stall under a tarpaulin, red gate board of the plant market, red board of the furniture seller, pots
    [138.4, -13, 1.5, 1.4, 0, 1.9, '#5a5648', 1], [149.6, -13.7, 2.1, 0.14, 2.1, 3.9, '#b8322c', 0], [147.5, -13.7, 0.17, 0.17, 0, 3.9, '#b8322c', 1], [151.4, -13.7, 0.14, 0.14, 0, 2.1, '#b8322c', 1], [144.6, -14, 2.7, 0.08, 0.3, 2.5, '#c0463c', 1], [144.6, -13.9, 1.6, 0.03, 0.9, 1.6, '#e8e0d2', 0],
    ...Array.from({ length: 11 }, (_, i) => [164.5 + (i % 6) * 2.3 + Math.floor(i / 6) * 1.1, -12.5 - Math.floor(i / 6) * 3.2, 0.42, 0.42, 0, 0.5, '#5a6068', 1]),
  ],
  fence: [],
  trees: { size: 1.42, rows: [
    ...[[12.4, 80.9], [12.6, 85.9], [12.8, 91.1], [12.4, 99.8], [10.3, 111.8], [12.9, 120.4], [8.4, 143.2], [10.5, 160.5], [11.6, 164], [10.4, 168.5], [11.2, 174], [10.8, 179], [15, 8.9], [12.3, 19.4], [15.6, -4.2], [16.6, -10.5], [12, 2.6], [13.6, 53], [13.4, 96.4], [12.6, 105.4], [13.2, 116], [12.4, 183]].map(([e, s]) => [e, 1, s, s, 'sau']),
    [16.6, 1, 36.2, 36.2, 'cauvua'], [-21, 3.4, 166, 180, 'cauvua'], [-28, 3.4, 164, 180, 'cauvua'], [-17.2, 2.7, 84, 134, 'bui'], [-19.6, 3.3, 82, 136, 'bui'], [-21, 11, 88, 134, 'tre'], [-34, 9, 60, 130, 'cau'],
  ].map(ONE), gaps: [] },
  palms: [],
};
