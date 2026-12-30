// The new road along the dyke east of Phố Lê Lợi, its southern half (dot-6/tim-v03.json), metres 40-1290: open road over gardens. Noted by eye in Street View (Google car, January 2026; first 60 m September 2017), one place every 100 m; no picture is copied.
// s = metres along the line, e = metres to the side, + = left (river side, there runs the other half), - = right (town side). Steel guard rail on the right, open at every lane of the map.
// EMPTY on purpose: right 60-490 (thick trees below the road), 535-665 (gardens), 935-1290 (trees); left the strip in the middle and the other half. A last 1 = the look is a guess.
import { wall } from '../survey-kit.mjs';
/** Guard rail in pieces of 10 m: one steel band and one post each, so that it follows the bends. */
const rail = (a, b, e = -3.95) => { const n = Math.max(1, Math.round((b - a) / 10)), l = (b - a) / n; return Array.from({ length: n }, (_, i) => [[+(a + l * (i + 0.5)).toFixed(2), e, +(l / 2 + 0.06).toFixed(2), 0.05, 0.42, 0.74, '#b0b4b4', 1], [+(a + l * i + 0.1).toFixed(2), e - 0.08, 0.06, 0.06, 0, 0.72, '#8f9498', 0]]).flat(); };
export default {
  name: 'Đường đê mới', len: 1291.93, reach: 45,
  line: [[21.153519,105.505261],[21.153466,105.505336],[21.153479,105.505447],[21.15348,105.505483],[21.153484,105.505541],[21.153491,105.505621],[21.153573,105.505907],[21.153616,105.506265],[21.153623,105.506659],[21.153626,105.506857],[21.153629,105.507054],[21.15366,105.507381],[21.153702,105.507701],[21.153743,105.50804],[21.153731,105.50827],[21.153634,105.508557],[21.153456,105.509215],[21.153222,105.510051],[21.152959,105.510985],[21.152915,105.511183],[21.152905,105.511389],[21.152919,105.511503],[21.152963,105.5116],[21.153218,105.511967],[21.153247,105.512108],[21.153228,105.512366],[21.153151,105.512818],[21.153053,105.513108],[21.152822,105.51333],[21.152705,105.513415],[21.152583,105.513523],[21.152461,105.513699],[21.152442,105.513818],[21.152404,105.514048],[21.152159,105.515518],[21.152115,105.515795],[21.15201,105.51648],[21.151941,105.516936],[21.151922,105.517069]],
  zone: [[516, 530, -34, -20], [712, 806, -46, -4], [962, 971, 20, 30]],
  drop: [],
  pave: [],
  rows: [
    // grey house with a red roof below the road; store of the pumping station, houses behind trees; grey house with a slanting front on the river side
    { e: -25.4, d: 6.4, list: [[518, 525.6, 2, '#a9aba8', ['h', '#a05040'], 'n', 'w', -1, 0]] },
    { e: -10.4, d: 11, list: [[734, 749, 1, '#cdbb92', ['a', '#a8483c'], 'n', 'n', -1, 0]] },
    { e: -9, d: 24, list: [[753.6, 767, 1, '#c9aa70', ['g', '#8a4a3c'], 'n', 'n', -1, 0, { h: [5, 3], flank: 'n' }]] },
    { e: -11.4, d: 6, list: [[773, 789.6, 1, '#c9b48c', ['a', '#9a4a40'], 'h', 'n', -1, 0, 1]] },
    { e: -13.4, d: 12, list: [[797, 803.6, 2, '#d2c8b0', 'f', 'd', 'w', -1, 0, 1]] },
    { e: 21.8, d: 7, list: [[963.4, 969.6, 2, '#c4c8ca', 'f', 'g', 'g', -1, 0, { flank: 'n' }]] },
  ],
  known: [[701, -1, 1, '#cdbb92', ['g', '#8f8a84'], 'n', 'w', -1, 0]],
  boxes: [
    ...rail(106, 344), ...rail(354, 528), ...rail(538, 665), ...rail(812, 884), ...rail(936, 1124), ...rail(1134, 1290),
    // wall of the pumping station: grey-cream panels between pillars
    ...[[682, 724], [726, 740], [741, 766], [767, 800]].flatMap(([a, b]) => wall(a, b, -4.9, 1.75, '#b0a586', '#8a8168')), ...[682, 693, 704, 715, 725, 740.5, 753, 766.5, 778, 789, 800.4].map(s => [s, -4.9, 0.26, 0.26, 0, 2.15, '#c4b48a', 1]),
    // boards by the dirt way at 900-930
    [926, -7.4, 1.5, 0.05, 2.4, 3.2, '#5a4a38', 0], [924.8, -7.4, 0.05, 0.05, 0, 2.4, '#8f9498', 0], [927.2, -7.4, 0.05, 0.05, 0, 2.4, '#8f9498', 0],
  ],
  trees: { size: 1, gaps: [], rows: [] },
  plants: [
    [64, -7, 'nhan', 1], [74, -8, 'xacu', 0.9], [86, -7, 'nhan', 1], [98, -8, 'xacu', 1], [112, -8, 'nhan', 1], [126, -8, 'xacu', 1], [142, -9, 'nhan', 1], [160, -9, 'xacu', 0.9], [205, -9, 'nhan', 0.8], [240, -9, 'xacu', 0.8],
    [280, -8, 'keo', 0.9], [292, -9, 'nhan', 0.9], [306, -8, 'keo', 0.9], [322, -9, 'xacu', 0.9], [338, -9, 'keo', 0.9], [362, -8, 'tre', 0.9], [376, -8, 'nhan', 1], [392, -8, 'keo', 1], [408, -8, 'nhan', 1], [424, -8, 'tre', 0.9], [440, -8, 'keo', 1], [456, -8, 'nhan', 0.9],
    [494, -10, 'chuoi', 1], [502, -11, 'chuoi', 1.1], [510, -10, 'chuoi', 1], [544, -11, 'chuoi', 1], [552, -9, 'nhan', 0.9], [570, -9, 'xoai', 0.9], [600, -9, 'nhan', 0.9], [630, -9, 'xacu', 0.8],
    [694, -7, 'xoai', 0.8], [735, -7.4, 'xacu', 1], [745, -7.6, 'nhan', 1], [772, -8, 'nhan', 0.9], [792, -8, 'xacu', 0.9], [806, -8, 'nhan', 0.9], [820, -8, 'xacu', 0.9], [836, -9, 'nhan', 0.9], [856, -9, 'xacu', 0.8],
    [1096, -8, 'nhan', 0.9], [1112, -8, 'xacu', 0.9], [1150, -9, 'nhan', 0.9], [1180, -9, 'xacu', 0.9], [1210, -9, 'nhan', 0.9], [1240, -9, 'xacu', 0.9], [1270, -9, 'nhan', 0.9],
  ],
  palms: [],
  clear: [],
};
