// Phố Lê Lợi, first part from the river: right side metres 11 to 264, left side metres 24 to 252 (up to Ngõ 14), noted by eye in Street View (Google car, January 2026).
// Only what was seen is written down; no picture is copied. s = metres from the river end, e = metres to the side, + = left (east), - = right (west).
// line = middle of the street (© OpenStreetMap contributors). Positions come from bearings out of neighbouring standpoints: good to about 2 m against each other, 2 to 4 m against the map.
// est (last figure 1): not seen clearly, look guessed. Not covered: metres 0-11 right and 0-24 left (only a picture of 2017 there: open stalls under trees, the way up to the dyke road),
// and everything from 264 right and 252 left to 1100, where pho-le-loi.mjs goes on. The hospital behind its fence is only the front seen from the street.
import { transformer, cabinet, gate, rails } from '../survey-kit.mjs';
const BLUE = '#5f86bf', GREYP = '#6f6a68', GLASS = '#4f8a94', PALE = '#d8dcdc';
// hospital fence: grey panels and blue-green glass panels in turn
const panels = (a, b, e) => { const n = Math.round((b - a) / 5.2), w = (b - a) / n; return Array.from({ length: n }, (_, i) => a + i * w).flatMap(s => [[+(s + w * 0.19).toFixed(2), e, +(w * 0.18).toFixed(2), 0.14, 0, 2, GREYP, 1], [+(s + w * 0.68).toFixed(2), e, +(w * 0.3).toFixed(2), 0.03, 0.25, 1.9, GLASS, 1], [+(s + w * 0.68).toFixed(2), e, +(w * 0.31).toFixed(2), 0.1, 0, 0.25, '#8f8b86', 1]]); };
export default {
  name: 'Phố Lê Lợi', len: 1391, width: 9, reach: 42,
  line: [[21.1535163,105.5053255],[21.1534659,105.5053356],[21.1520087,105.5053503],[21.151218,105.5053632],[21.1503667,105.5053799],[21.1498596,105.5053834],[21.1495637,105.5053984],[21.1483222,105.5054247],[21.1478935,105.5054347],[21.1476789,105.5054401],[21.1474648,105.5054448],[21.1470335,105.5054476],[21.1469301,105.5054481],[21.1457058,105.5054916],[21.1449214,105.5055099],[21.1447071,105.505518],[21.1441638,105.5055313],[21.1438159,105.5055401],[21.1436976,105.5055389],[21.1435048,105.5055384],[21.1432731,105.5055403],[21.1416301,105.5056036],[21.1413162,105.5056179],[21.1409832,105.5054975]],
  pavement: 'worm', clear: [[160, 174, 1, 14]],
  drop: [],
  zone: [[11, 264, -26, -5], [24, 162, 5, 22], [172.5, 251.5, 5, 26]],
  pave: [[11, 33, -9.8, -5.4], [33, 70, -8, -5.4], [70, 200, -6.2, -5.4], [203, 240, -7.4, -5.4], [240, 258, -8.4, -5.4], [24, 41, 5.4, 9.6], [41, 160, 5.4, 9.7], [174, 200, 5.4, 9.7], [200, 232, 5.4, 12.6], [232, 251, 5.4, 9.4]],
  rows: [
    // ---------------- right, west side
    { e: -9.8, d: 12, list: [[28.9, 32.8, 3, '#cdbb98', 'f', 'x', 'b', -1, '#8d8478']] },
    { e: -8.6, d: 11, list: [[47.3, 52.8, 2, '#dcd8cc', 'f', 'o', 'w', [32, 2, '#d04a70'], '#c8b89a']] },
    { e: -7.6, d: 12, list: [[69.4, 73.9, 2, '#dfe0da', 'f', 'x', 'w', -1, 0]] },
    { e: -7.2, d: 11, list: [[117.4, 123.8, 1, '#c9ccc4', 't', 'o', 'n', -1, '#4a8a84']] },
    { e: -7.4, d: 11.5, list: [[130.8, 135.4, 2, '#d8d4c8', 'f', 'x', 'n', [41, 0.9, '#3a5fae'], '#6a5a4a'], [135.6, 140, 3, '#d8b8a0', 'f', 'o', 'b', -1, '#b8483a']] },
    { e: -7, d: 8, list: [[198.5, 200.3, 1, '#a8a49a', 'm', 'x', 'n', -1, 0]] },
    { e: -8.4, d: 9, list: [[214.3, 217.6, 1, '#d8b04a', 'f', 'o', 'n', -1, '#8fb0b4']] },
    { e: -8.6, d: 13, list: [[239.8, 243.7, 3, '#c9b08a', 'm', 'x', 'b', -1, 0], [243.9, 250, 1, '#dfe2da', 'f', 'g', 'n', [25, 1.6, '#2fa04a'], 0]] },
    // ---------------- left, east side
    { e: 9.6, d: 10, list: [[37, 40.8, 1, '#b8a890', 't', 'x', 'n', -1, 0, 1], [41, 46.2, 2, '#dfe2e4', 'f', 'x', 'w', [18, 1.4, '#e8e6d8'], '#4f8ac0']] },
    { e: 9.6, d: 11, list: [[58.2, 62.8, 2, '#4a6fae', 'm', 'o', 'n', [95, 1.2, '#e8d84a'], '#3a3f44'], [63, 67.4, 1, '#e6e0c4', 'f', 'o', 'n', -1, '#e4dca0']] },
  ],
  known: [
    // right
    [17.1, -1, 2, '#b8a884', 'f', 'o', 'n', [0, 1.2, '#2f56b0'], '#6a8ab0'], [25.5, -1, 2, '#e6d294', 'f', 'd', 'b', -1, 0], [37.1, -1, 3, '#d6b87a', 'f', 'd', 'b', -1, '#a89c84'], [43.6, -1, 2, '#e2e4e6', 't', 'd', 'b', -1, 0], [56.3, -1, 3, '#a8b0ba', 'f', 'x', 'b', -1, 0], [61.3, -1, 4, '#dcdedc', 'f', 'x', 'o', -1, 0], [66.1, -1, 2, '#e4d8b0', 'f', 'd', 's', -1, '#3f6a4a'],
    [76.8, -1, 2, '#6a8ac0', 'r', 'x', 'w', -1, '#a4a6a4'], [81.6, -1, 1, '#1f7a6a', 'f', 'g', 'n', [3, 2.8, '#1f8a72'], '#a4a6a4'], [88.3, -1, 3, '#c9a06a', 'f', 'x', 'b', -1, 0], [94.1, -1, 3, '#d6d2c8', 't', 'o', 'b', -1, '#8f8a80'], [98.4, -1, 3, '#dfd6c0', 't', 'x', 'b', -1, '#3f7a5a'], [102.7, -1, 3, '#d8bc6a', 'f', 'o', 'w', [0, 1], '#3f7a5a'],
    [107, -1, 2, '#d8d4cc', 'f', 'o', 'b', [10, 1.2, '#b83a3a'], '#2a2c30'], [114.3, -1, 3, '#e4cfa0', 't', 'o', 'b', -1, '#4f7ab0'], [127.3, -1, 1, '#e4bc5a', 'f', 'x', 'n', -1, '#3f6a5a'], [143.3, -1, 3, '#d8c8bc', 'f', 'd', 'b', [4, 0.8, '#c8323a'], '#c8c4bc'], [148.2, -1, 4, '#e2e4e4', 'f', 'g', 'w', [4, 1.3, '#4a8ac0'], 0], [152.1, -1, 3, '#dcdcd8', 'f', 'o', 'w', [3, 2.6, '#2458a8'], '#3f5f9f'],
    [155.7, -1, 2, '#b8b0a0', 'f', 'o', 'w', [56, 0.9], '#e0dcd0'], [158.6, -1, 2, '#b8b0a0', 'f', 'x', 'w', -1, 0, 1], [164.3, -1, 2, '#dcc68a', 'm', 'o', 'w', -1, '#a8503a'], [167.6, -1, 2, '#dcd8c8', 'm', 'x', 'b', [41, 0.8], 0], [170.8, -1, 3, '#a8a49a', 'm', 'o', 'b', [0, 2.6, '#a83a44'], '#d8c44a'], [176.9, -1, 2, '#b8b0a4', 'f', 'g', 'b', [3, 1.9, '#e6e0dc'], 0],
    [185.1, -1, 2, '#a8a49c', 'm', 'o', 'b', [60, 1.1, '#2a56b0'], '#d8d0b8'], [194.7, -1, 3, '#d8d4c8', 't', 'g', 'b', [3, 1.8, '#e8c42a'], '#c8322a'], [208.3, -1, 1, '#e2ddc8', 't', 'd', 'n', -1, '#7f8f98'], [223.1, -1, 2, '#c9ccc8', 'f', 'g', 'w', [65, 1.6, '#7a2430'], 0], [226.7, -1, 2, '#c4d0d0', 'f', 'g', 'o', -1, '#8a5a3a'], [230.6, -1, 3, '#e4e4dc', 'f', 'g', 'b', -1, 0], [235.2, -1, 4, '#dcc4bc', 't', 'x', 'b', -1, 0],
    [260.8, -1, 3, '#b8a080', 'f', 'o', 'b', [47, 1.6, '#d8482a'], '#e0b030'],
    // left: office behind its fence, villa, glass block and older wing of the hospital, sheds, two-storey yellow school-like block, houses before Ngõ 14
    [31.5, 1, 2, '#e4cf94', 'f', 'd', 'w', -1, 0], [52.9, 1, 3, '#e4ddc8', 'f', 'd', 'b', -1, 0], [93.6, 1, 6, '#7f979c', 'f', 'g', 'o', -1, 0], [184.3, 1, 3, '#d4dade', 'f', 'x', 'w', -1, 0], [223.4, 1, 1, '#a8a498', 'm', 'o', 'n', -1, '#9aa0a4'], [224.2, 1, 2, '#e0bc5a', 'f', 'd', 'w', -1, 0],
    [234.6, 1, 4, '#c4c0c4', 'f', 'o', 'b', [49, 1.1, '#e8c84a'], '#b8b4ac'], [238.1, 1, 4, '#8fb8c4', 'f', 'o', 'b', [18, 2.2, '#e8ecec'], '#a8c4b0'], [241.7, 1, 4, '#d0c4c4', 'f', 'd', 'b', -1, '#8f8a88'], [245.8, 1, 3, '#d8b25a', 'f', 'g', 'n', [4, 1, '#1d1c1c'], '#2a2a2c'],
  ],
  boxes: [
    // left: gate with a red banner and posts with rails in front of the office
    ...gate(25.4, 29, 9.8, { post: '#cfc8b4', h: 2.4, leaf: '#8f9498', open: false }), [27.2, 9.75, 1.9, 0.04, 2.6, 3.3, '#c8242c', 0], ...rails(29.4, 36.6, 9.8, { post: '#a8a498', plinth: '#a8a498', step: 3.6, h: 2.2 }),
    // left: wide sliding gate of the villa, iron gate under a red canopy
    ...gate(46.6, 54.9, 9.8, { post: '#d8ccb0', h: 2.8, lh: 2.3, w: 0.35, leaf: '#a89c80', open: false }), ...gate(55.3, 58, 9.8, { post: '#a89c90', h: 2.5, leaf: '#4a5a70', open: false }), [56.6, 9.8, 1.5, 1, 2.9, 3.05, '#8a2a30', 0],
    // left: hospital fence, transformer on two poles with cabinets, the gate under its long flat canopy with the guard's hut
    ...panels(68, 160, 10), ...panels(174.2, 199.8, 10), ...transformer(80, 8.2), ...cabinet(77.4, 7.6), ...cabinet(78.6, 7.6), ...cabinet(82.4, 7.6),
    [160.6, 11.6, 0.7, 1.4, 0, 5.4, PALE, 1], [173.6, 11.6, 0.7, 1.4, 0, 5.4, PALE, 1], [167.1, 11.6, 8.4, 1.8, 5.4, 6.1, '#c4c8c8', 0], [170.8, 16, 1, 1.2, 0, 2.6, '#e4e6e6', 1], [170.8, 16, 1.3, 1.5, 2.6, 2.75, '#8f9498', 0],
    // left: yellow gate posts of the school-like block, food stall under a blue sheet roof
    ...[200.2, 203.4, 208.6, 210].map(s => [s, 12.8, 0.3, 0.3, 0, 2.7, '#dcb24a', 1]), [201.8, 12.8, 1.3, 0.05, 0.3, 2, '#b8a468', 1], [206, 12.8, 2.3, 0.04, 0.2, 2.1, '#5f7a72', 1],
    [214.4, 9.6, 3.8, 1.9, 2.5, 2.64, '#4f7ab8', 0], ...[210.8, 218].flatMap(s => [7.9, 11.3].map(e => [s, e, 0.05, 0.05, 0, 2.5, '#8f9498', 1])), ...[212.4, 214.6, 216.6].map(s => [s, 8.8, 0.3, 0.3, 0, 0.5, '#2f5fc0', 1]),
    // left: arch with the board of the lane
    [251.5, 9, 0.12, 0.12, 0, 4.4, '#a8322c', 1], [257.6, 9, 0.12, 0.12, 0, 4.4, '#a8322c', 1], [254.65, 9, 3.1, 0.08, 4.4, 5.1, '#3f6aa8', 0],
    // right: yard behind a brick gateway with a tiled roof
    ...gate(251.6, 256.4, -8.6, { post: '#b0583c', h: 2.9, lh: 2.5, w: 0.4, leaf: '#4a3028', open: false }), [254, -8.6, 3, 1, 3.02, 3.25, '#a84c32', 0], [254, -8.6, 2.5, 0.45, 3.25, 3.65, '#b85a3c', 0], [250.8, -8.6, 0.45, 0.12, 0, 2, '#b0583c', 1], [257.3, -8.6, 0.5, 0.12, 0, 2, '#b0583c', 1],
    // right: umbrellas of the fruit and tea stalls on the pavement
    ...[[119, '#c8403a'], [122.6, '#c8403a'], [163.4, '#4a5060'], [166.8, '#8f8070'], [184, '#8a8478']].flatMap(([s, c]) => [[s, -5.9, 0.04, 0.04, 0, 2.2, '#8f9498', 0], [s, -5.9, 1.1, 0.7, 2.2, 2.32, c, 0]]),
  ],
  fence: [],
  trees: { size: 0.95, rows: [[-5.2, 11, 14, 250], [5.2, 11, 30, 158], [5.2, 11, 178, 250], [18, 12, 34, 46]], gaps: [[1, 74, 86], [-1, 116, 124], [-1, 160, 170], [-1, 181, 187]] },
  palms: [],
};
