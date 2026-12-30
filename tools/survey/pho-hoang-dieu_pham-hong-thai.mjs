// Phố Phạm Hồng Thái, only metres 391 to 430 on the left (east) side, before the corner of pho-hoang-dieu.mjs: Google has no picture in this street, these fronts were seen at a slant from the crossing with Phố Hoàng Diệu
// (Google car, May 2026). No picture is copied. s = metres from the north end, e = metres to the side, + = left. Places from sight lines and outlines, good to about 4 m. The rest of the street is NOT surveyed.
// The houses from 411 on are taken away again when baking: a drop strip of pho-hoang-dieu.mjs (read after this file) covers metres 410 to 442.
// line = the street as mapped (© OpenStreetMap contributors). A last 1 = hidden by a tree, the look is a guess.
export default {
  name: 'Phố Phạm Hồng Thái', len: 445.6,
  line: [[21.139729, 105.507808], [21.139213, 105.507567], [21.13887, 105.507406], [21.138622, 105.507314], [21.137872, 105.507028], [21.136941, 105.506676], [21.13641, 105.506473], [21.135963, 105.506302]],
  drop: [[392, 411, 4, 25]],
  zone: [[391, 411, 3.6, 24]],
  pave: [[391, 430, 2.7, 6.6]],
  rows: [{ e: 6.6, d: 13, list: [
    [391.4, 397.8, 3, '#a9a394', 'f', 'o', ['b', '#6a625a'], ['THỜI TRANG', 1, '#c8282f', '#ffffff'], 0, { room: 'clothes', rail: ['bars', '#6a625a'] }],
    [398, 404.6, 4, '#d3cdbd', 'f', 'o', ['l', '#8a5a44'], ['SỬA ĐIỆN THOẠI', 1, '#d0202c', '#ffffff'], ['s', '#c9cccc', 1.5], { room: 'gadgets' }],
    [404.8, 410.8, 3, '#b4b2a4', ['r', '#3f6a5c'], 'o', ['b', '#5a4a40'], ['QUÁN NƯỚC', 0.8, '#d8a02c', '#ffffff'], 0, { rail: ['posts', '#7fb0a0'], pots: 8 }],
    [411, 416.6, 3, '#ddd0b0', ['g', '#c9b48a'], 'o', ['f', '#8a6a4a'], -1, ['s', '#6f747a', 1.5], { rail: ['posts', '#d8bf86'], room: 'eatery' }],
    [416.8, 422, 3, '#e9e8e4', 'f', ['x', '#a9a8a2'], 'g', ['THẨM MỸ · SPA', 1.4, '#eeeeec', '#4a4a4c'], 0],
    [422.2, 429.6, 2, '#b9ab98', 'f', 'x', 'b', -1, ['s', '#a8604a', 1.6], 1],
  ] }],
  boxes: [], plants: [[402.4, 4.2, 'sau', 0.8], [424.6, 4.3, 'sau', 0.9]],
};
