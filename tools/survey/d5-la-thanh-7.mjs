// The junction of Đường La Thành, Đường Phú Thịnh and Phố Ngô Quyền: its west corner (six fronts up to the road to the south-west) and the closed plot on its north-east corner, noted in Street View
// (Google car, May 2026; the plot from the side of Đường La Thành January 2026), December 2026. Only what was seen is written down, no picture is copied.
// s = metres from a point on Đường Phú Thịnh 50 m north-west of the junction to the junction (s 50), e = metres to the side, + = left (north-east), - = right (south-west); places from bearings of 4 standpoints, good to about 1 m.
// EMPTY, nothing may stand there: left everything behind the fence of grey sheets (rubble, bushes; the long market roof far behind is mapped). Right s < 19: road to the south-west.
import { fence, cabinet } from '../survey-kit.mjs';
export default {
  name: 'Đường Phú Thịnh, ngã ba La Thành', len: 52, reach: 34,
  line: [[21.14648, 105.49727], [21.14621, 105.497656], [21.146177, 105.49769]],
  drop: [[35, 47, -31, 0], [13, 27, -29, 0]],
  zone: [[18.6, 46, -31, -10]],
  rows: [
    { e: -17, d: 4.2, list: [[35.9, 40.4, 1, '#c8bfa6', 'f', ['x', '#a89c86'], 'n', -1, 0, { h: [3.5, 3] }]] },
    { e: -16.4, d: 6, list: [[31.4, 35.8, 1, '#c4baa0', 'f', ['a', '#8a8f92'], 'x', -1, 0, { h: [3.6, 3] }], [26.4, 31.2, 1, '#b8b0a0', ['c', '#8a8d8c'], ['a', '#8f9498'], 'n', ['CÂU LẠC BỘ', 0.8, '#b8302c', '#f0e0c8', 2.7], '#b03a34']] },
    { e: -21.4, d: 9, list: [[35.9, 41, 3, '#b8b4a8', 'f', 'n', 'w', -1, 0, { flank: ['n', '#b4b0a6'] }]] },
    // old house on the corner of the side road, tiled roof
    { e: -13.9, d: 7, list: [[19.4, 25, 1, '#dcd2b4', ['a', '#8a4a3a'], 'w', 'n', -1, 0, { flank: ['n', '#dcd2b4'] }]] },
  ],
  known: [],
  boxes: [
    // folding grid of the passage, transformer on two poles, cabinet, traffic light on its arm
    [42.3, -17.6, 1.25, 0.05, 0, 2.5, '#7a6a5c', 1], ...Array.from({ length: 9 }, (_, i) => [41.2 + i * 0.28, -17.55, 0.03, 0.03, 0, 2.6, '#5a5048', 0]), [41.4, -14.6, 0.8, 0.5, 3.9, 5.2, '#8f9498', 0], [40.7, -14.6, 0.1, 0.1, 0, 6, '#9a9a94', 1], [42.1, -14.6, 0.1, 0.1, 0, 6, '#9a9a94', 1],
    ...cabinet(26.9, -13.4, '#a8aeb0').map(b => [b[0], b[1], b[2] * 1.4, b[3], b[4], b[5] * 1.2, b[6], b[7]]), [26, -11.8, 0.1, 0.1, 0, 2.6, '#d8b02c', 1], [32, -10.9, 0.1, 0.1, 0, 6.2, '#8f9498', 1], [32, -8.4, 0.05, 2.5, 6, 6.12, '#8f9498', 0], [32, -6, 0.5, 0.16, 5.8, 6.3, '#1d1c1c', 0], [32.1, -6, 0.12, 0.18, 5.95, 6.15, '#c8302c', 0], [32, -10.7, 0.18, 0.18, 3, 4.6, '#1d1c1c', 0],
    // north-east corner: sheets, white cabin with a red foot, sign
    ...fence('site', 0.3, 11.6, 14.6, { h: 1.9, col: '#a8a8a4' }), ...fence('site', 11.8, 20, 14.4, { h: 1.9, col: '#a8a8a4' }), ...fence('site', 22.2, 32, 15.7, { h: 1.9, col: '#a8a8a4' }), ...fence('site', 32.2, 41.6, 17.2, { h: 1.9, col: '#a8a8a4' }), ...fence('site', 41.8, 51.6, 18.9, { h: 1.9, col: '#a8a8a4' }),
    [21.1, 13.4, 0.85, 0.7, 0, 0.35, '#b84a3c', 1], [21.1, 13.4, 0.8, 0.65, 0.35, 2.7, '#dcdcd6', 1], [21.1, 12.72, 0.3, 0.02, 1.5, 1.8, '#2f5ab0', 0], [40, 16.2, 0.04, 0.04, 0, 2.5, '#d8d8d4', 1], [40, 16.2, 0.35, 0.03, 1.9, 2.5, '#d8d0c8', 0],
  ],
  fence: [], palms: [], trees: { size: 1, rows: [], gaps: [] },
  plants: [[36.8, -13, 'phuong', 1.3], [32.8, -12, 'phuong', 1.3], [41.6, -14.2, 'sau', 1.7], [26.4, -14.9, 'nhan', 1.6], [22.4, -11.6, 'muong', 1.9], [24.4, -12.6, 'nhan', 1.5], [17.7, 18.4, 'nhan', 1.6], [24.2, 17.4, 'sau', 1.4], [35.8, 23, 'nhan', 1.5], [44.6, 24, 'nhan', 1.4]],
  poles: [],
};
