// The lane from the village road of Cam Thịnh towards Đình Mông Phụ (the first 93 m), noted by eye in Street View (imagery May 2026; the last picture stands at about s 63, what lies behind it was seen from there).
// No picture is copied. line = the middle of the lane, © OpenStreetMap contributors (its first 6 m run on the village road); s = metres along it, e = metres to the side, + = left (north-east). Concrete, about 4 m wide.
// A last 1 = not seen clearly, the look is a guess.
import { canopy, creeper, rails } from '../survey-kit.mjs';
const row = (a, b, step, e, kind, size) => Array.from({ length: Math.floor((b - a) / step) + 1 }, (_, i) => [+(a + i * step).toFixed(1), e, kind, size]);
export default {
  name: 'Lối vào đình Mông Phụ từ Cam Thịnh', len: 92.7, reach: 18,
  line: [[21.1595971,105.4696505],[21.1595872,105.4695921],[21.1594799,105.469704],[21.1592045,105.4698763],[21.1590862,105.4699525],[21.1589277,105.4700275]],
  zone: [[12, 91, -12, 12]],
  drop: [[68.5, 69.3, 5.4, 6.2], [83.5, 84.3, 6.0, 6.8], [42.8, 43.6, -11.1, -10.3], [81.5, 82.3, -6.0, -5.2], [26, 38.2, -13, -2], [45.5, 58, -17, -2], [59, 71, -13, -4]],
  known: [
    [44.6, 1, 1, '#a89a8c', 't', 'n', 'n', -1, 0, { old: ['gach', { h: 2.3, porch: 0 }] }], [53.7, 1, 1, '#a39e94', ['t', '#7a4a3a'], 'n', 'n', -1, 0, { old: ['wash', { h: 3, porch: 0 }] }],
  ],
  rows: [
    // mapped houses, same place and size, written as rows so that their fronts are drawn
    { e: 2.8, d: 5.9, list: [[63.7, 73.6, 1, '#dedcd6', ['m', '#8a5a44'], ['a', '#4f8a6a'], 'n', -1, 0, { h: [3.4, 3.2] }]] },
    { e: 2.9, d: 7.0, list: [[76.6, 90.7, 2, '#b9c2cc', ['m', '#3f7a72'], ['x', '#d8c27a'], 'b', -1, 0, { rail: 'bars' }]] },
    { e: -7.0, d: 7.4, list: [[41.9, 44.6, 2, '#a9a79f', ['r', '#a8483c'], 'n', 'n', -1, 0, { top: 'bars' }]] },
    { e: -3.3, d: 4.6, list: [[76.8, 87.0, 2, '#dcc27a', ['a', '#7d3f30'], 'd', 'b', -1, 0, { rail: 'posts' }]] },
    { e: -3, d: 2.8, list: [[21.5, 24.6, 1, '#d9cfae', ['m', '#8a8f90'], ['a', '#cdbb86'], 'n', ['SỮA BỘT · BỈM', 0.9, '#e6e9d8', '#c62828'], 0, { flank: ['n', '#d9cfae'] }]] },
    { e: -2.7, d: 4.6, list: [[24.7, 29.6, 3, '#c0623f', ['t', '#a8483c'], ['a', '#8a8f98'], 'b', -1, 0, { rail: ['posts', '#e6e4dc'], low: '#a9a398', flank: 'b' }]] },
    { e: -2.7, d: 7, list: [[29.7, 33.8, 2, '#a9a9a6', 'f', 'e', 'w', -1, 0], [34, 40.2, 2, '#e9ecef', 'f', ['a', '#cdb97a'], 'w', -1, 0, { ac: 1 }]] },
    { e: -2.7, d: 3.8, list: [[42.1, 45.6, 1, '#c9c4b8', 'b', 'o', 'n', -1, 0, { room: 'gadgets' }]] },
    { e: -2.6, d: 7.6, list: [[45.8, 52, 1, '#cfc6b4', 't', 'n', 'n', -1, 0, { old: ['ong', { h: 2.6, porch: 0 }] }]] },
    { e: -3.2, d: 5, list: [[55.8, 59.4, 1, '#c9ccd0', ['m', '#8d9498'], 'n', 'n', -1, 0]] },
    { e: -5.6, d: 8, list: [[60, 67.6, 2, '#dedad2', ['g', '#a8483c'], ['a', '#cdbb86'], ['w', '#8a4a3a'], -1, ['p', '#a8483c', 2.4], { gab: ['#6a4038', 1] }]] },
    { e: 2.6, d: 4, list: [[57.8, 60.6, 1, '#dedcd6', ['m', '#8d9498'], 'g', 'n', -1, 0]] },
  ],
  lanewalls: [
    [14.4, 27.6, 2.6, 'gach', 2, { cope: 0 }], [32.4, 39.4, 2.4, 'gach', 2.3, { cope: 0 }], [49.7, 55, 2.4, 'gach', 1.9, { cope: -1 }],
    [40.3, 42, -2.8, 'gach', 2, { cope: -1 }], [55, 60, -2.5, 'wash', 2.2, { col: '#ecebe6', cope: 0 }], [60, 62.4, -2.5, 'wash', 0.9, { col: '#e2d8d0', cope: 0 }], [65.4, 71.4, -2.5, 'wash', 0.9, { col: '#e2d8d0', cope: 0 }],
  ],
  yardgates: [
    [30, 2.6, { skin: 'wash', col: '#c9a98c', w: 3, h: 2.7, tile: 0, leaf: '#2f3a38', shut: 1 }], [62.1, 2.6, { skin: 'wash', col: '#a9a8a2', w: 1.7, h: 2.3, tile: 0, leaf: '#4a5058', shut: 1 }], [75.3, 2.5, { skin: 'wash', col: '#b5654a', w: 1, h: 2.4, tile: '#a8483c', leaf: '#6a3a30', shut: 1 }],
    [89.6, -2.6, { skin: 'wash', col: '#8a6a4a', w: 2, h: 2, tile: 0, leaf: 1, shut: 1 }],
  ],
  boxes: [
    // the narrow shop between the corner shop and the hall: yellow wall, dark glass door, small sheet roof
    [20.4, -5.2, 0.35, 0.75, 0, 2.6, '#d9c27a', 1], [20.02, -5.2, 0.02, 0.5, 0.15, 2.1, '#2f3438', 0], [20, -5.2, 0.7, 0.95, 2.6, 2.67, '#9aa0a0', 0],
    ...canopy(60.8, 63.5, 2.3, 5.4, '#7a4a44', 2.8), ...rails(60, 62.4, -2.5, { post: '#e2d8d0', plinth: '#e2d8d0', bar: '#6a4a40', ph: 0.9, h: 1.9, step: 2.4, gap: 0.16, w: 0.16 }), ...rails(65.4, 71.4, -2.5, { post: '#e2d8d0', plinth: '#e2d8d0', bar: '#6a4a40', ph: 0.9, h: 1.9, step: 3, gap: 0.16, w: 0.16 }),
    [62.9, -2.4, 0.32, 0.04, 0.7, 2.3, '#e6d23c', 0], [65, -2.4, 0.32, 0.04, 0.7, 2.3, '#e6d23c', 0], ...creeper(67.4, 71.4, -2.35, { h: 1.9 }),
    ...[[50, 2.2], [86.4, 2.3]].flatMap(([s, e]) => [[s, e, 0.05, 0.05, 0, 5, '#8a8f94', 1], [s, e - 0.4, 0.03, 0.4, 4.95, 5.02, '#8a8f94', 0], [s, e - 0.8, 0.16, 0.16, 4.62, 4.94, '#d8dcdc', 4]]),
  ],
  plants: [
    [15.6, 4.6, 'nhan', 1.1], [19, 4.8, 'vai', 1.1], [22.6, 4.6, 'nhan', 1.1], [26, 5, 'xoai', 1], [51.6, 3.8, 'mit', 1], [54.4, 4.2, 'mit', 1.1], [50.6, 5, 'dudu', 1], [52.8, 6, 'dudu', 1], ...row(50.4, 55, 1.5, 2.8, 'bui', 0.7),
    [31.7, 2.45, 'bui', 0.4], [37.4, -2.62, 'bui', 0.35], [14.4, -3.1, 'bangdo', 0.9], [68.6, -3.4, 'hoagiay', 1.1], [70.6, -3, 'hoagiay', 1.2], [90.6, 3.6, 'nhan', 0.9],
  ],
  palms: [[60, 9.4]],
  poles: [[[[33.9, -2.5], [52.8, -2.5, 6.4], [69.2, -2.3], [88.4, -2.5]], { h: 7.8, k: 2 }]],
};
