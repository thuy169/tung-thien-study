// Phố Lê Quý Đôn, metres 0 to 178: first leg (0 to 55) along the moat of the citadel from Phố Hoàng Diệu to Phố Phạm Ngũ Lão, second leg (55 to 178) behind Chợ Nghệ to Phố Phạm Hồng Thái.
// Noted by eye in panoramas of visitors (July and December 2023): Google itself has none on this street. Only what was seen is written down; no picture is copied. s = metres, e = metres to the side, + = left.
// line = the street as mapped (© OpenStreetMap contributors). Letters and signs: see tools/apply-survey.mjs. The eight houses of the first leg stand on the eight mapped outlines (s 7.5 to 47), their fronts about 11 m from the line.
// LEFT stays empty here: stone walk, balustrade and trees of the moat (client/js/citadel.js) and the market (zz-landmarks.mjs). RIGHT 109 to 158: market halls, written with Phố Hoàng Diệu (pho-hoang-dieu.mjs).
// A last 1 = not seen, the look is a guess (right 98 to 109 and 161 to 175).
import { canopy, cabinet } from '../survey-kit.mjs';
const W = '#ffffff', RD = '#c8282f', YL = '#e8c23a', BL = ['s', '#3a5fae', 1.6];
export default {
  name: 'Phố Lê Quý Đôn', len: 178.3, width: 9,
  line: [[21.1366099, 105.5051554], [21.1370075, 105.5054655], [21.1364103, 105.5064729]],
  drop: [[7, 47.6, -23.6, -10], [47.6, 109.2, -27, -4], [160, 175.5, -21, -4]],
  zone: [[6, 47.6, -23.6, -5], [64, 109.2, -26, -4], [159, 176, -20, -4]],
  pave: [[7, 47.5, -11.2, -4.4], [64, 109, -8.8, -4.4], [159, 175.4, -9, -4.4]],
  rows: [
    // first leg, from the corner of Phố Hoàng Diệu to the lane behind the market
    { e: -11.2, d: 11, list: [
      [7.6, 14.9, 3, '#d8bf8e', ['r', '#8a5f4a'], 'g', 'b', ['TRÁI CÂY TƯƠI', 2, '#5fb02a', W, 3], 0, { rail: ['bars', '#e0d0a8'], low: '#6fa83a', room: 'market', flank: ['w', '#d8bf8e'] }],
      [15.1, 16.9, 3, '#cfc4b0', 'f', ['a', '#8a8f92'], 'x', -1, ['s', '#3a4a6a', 1.5]],
      [17.1, 20, 3, '#e8e2d4', 'f', 'o', 'b', ['TRÁI CÂY TƯƠI', 1.1, '#2f8a4a', '#ffe14a'], '#2f6a4a', { rail: 'glass', pots: 6, room: 'market' }],
      [20.2, 23.3, 3, '#b9a88c', ['r', '#8a5a44'], 'o', 'b', ['VẢI · MAY ĐO', 0.7, '#2a3a7a', W, 2.7], '#2a3a7a', { rail: ['bars', '#8f8a80'], pots: 8, room: 'clothes' }],
      // one salmon house, two bays: flat with a strip of brick, and balconies; blue panes under the roof
      [23.5, 26.7, 4, '#e3a890', 'f', ['x', '#a9a49a'], 'w', -1, '#2a4fa8', { ad: [[3.8, 9, '#b5643f', 0.74, 1], [11.2, 1.1, '#5f8fa8', 0.04, 0.68]] }], [26.7, 30.1, 4, '#e3a890', 'f', ['x', '#a9a49a'], 'b', -1, ['s', '#5a6470', 1.6], { rail: ['wall', '#dcb4a2'], pots: 9, ad: [[11.2, 1.1, '#5f8fa8', 0.06, 0.96]] }],
      [30.3, 34.9, 3, '#e6a48c', ['r', '#7a4a3a'], ['v', '#5a4a42'], 'wb', -1, '#e6dcb8', { rail: ['bars', '#6a5a52'], pots: 10, ad: [[3.4, 1.4, '#e2a08a', 0.02, 0.98]] }],
      // goldsmith: pink, gallery with arches under a pediment, high red board between yellow strips
      [35.1, 41, 3, '#e3a894', 'f', ['a', '#4a4a4c'], 'wc', ['VÀNG BẠC', 2.6, '#c81f2a', '#ffd94a', 3, 0.1, 0.9], ['s', '#3a7ab8', 1.6], { gab: ['#e3a894', 1], rail: ['bars', '#e8d8d0'], ad: [[0.2, 5.4, '#e8b82a', 0, 0.1], [0.2, 5.4, '#e8b82a', 0.9, 1]] }],
      // corner of the lane behind the market: cream, grey cloth over the upper floor
      [41.2, 46.8, 3, '#ead8ae', 'f', 'o', 'c', ['TRÁI CÂY TƯƠI', 2.2, '#5f9a2f', W, 3], ['s', '#4f8a8f', 1.6], { flank: ['w', '#ead8ae'], ad: [[6.3, 3.2, '#8f8c8a', 0.28, 0.76]], room: 'market' }],
    ] },
    // second leg, right side: awnings of the market over every ground floor
    { e: -8.9, d: 14, list: [
      [76.9, 82.8, 3, '#e6cfa8', ['r', '#8a5a44'], 'o', 'b', -1, '#5f8a5a', { rail: ['bars', '#e0d4b8'], room: 'market' }],
      [83, 89, 3, '#e0d0b8', ['g', '#b5503f'], 'o', 'b', ['THỰC PHẨM SẠCH', 0.6, YL, '#1f7a3a', 2.8], ['s', '#d8a83a', 1.6], { rail: ['bars', '#e0d4b8'], room: 'market' }],
      [89.2, 92.5, 1, '#d8cdb8', ['m', '#a8483a'], 'o', 'n', -1, BL, { room: 'market' }],
      [92.7, 98.2, 4, '#e6e2dc', ['r', '#6a6460'], ['a', '#8a8680'], 'b', ['HÀNG TIÊU DÙNG', 0.8, '#2a5fae', W, 2.8], ['p', '#7a5a4a', 1.5], { rail: ['bars', '#c9c4bc'] }],
    ] },
    { e: -10, d: 12, list: [
      [98.4, 103.4, 1, '#d8cdb8', ['m', '#a8483a'], ['a', '#6a625a'], 'n', -1, BL, 1], [103.6, 108.6, 2, '#e0d6c0', ['m', '#a8483a'], ['a', '#6a625a'], 'w', -1, '#5f8a5a', 1],
    ] },
    { e: -9, d: 10, list: [
      [160.5, 165.3, 1, '#d8cdb8', ['m', '#a8483a'], ['a', '#6a625a'], 'n', -1, BL, 1], [165.5, 170, 2, '#e6dcc4', ['m', '#a8483a'], ['a', '#6a625a'], 'w', -1, '#5f8a5a', 1], [170.2, 174.8, 1, '#d3c8b4', ['m', '#a8483a'], ['a', '#6a625a'], 'n', -1, BL, 1],
    ] },
  ],
  known: [],
  boxes: [
    ...cabinet(48.6, -8.6),
    // awnings along the side of the corner house, boards on its wall
    ...canopy(66, 71.2, -7.7, -6, '#6a6f70', 2.7), ...canopy(71.4, 76.6, -7.7, -6, '#5f8a5a', 2.7), [68.6, -7.68, 1.3, 0.04, 4, 6.6, '#eceae6', 0], [70.4, -7.68, 1.2, 0.04, 6.9, 8.4, '#b0406a', 0],
  ],
  fence: [],
  trees: { size: 1, rows: [], gaps: [] },
  plants: [[21.2, -7.4, 'sau', 0.62], [23.9, -10.2, 'buitron', 0.8], [30.2, -10.3, 'buitron', 0.7]],
  palms: [],
  slabs: [],
  clear: [],
  reach: 0,
};
