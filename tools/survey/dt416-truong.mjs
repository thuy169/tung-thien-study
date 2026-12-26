// ĐT416 beside the new school, from the corner at s 0 (where dt416-son-loc.mjs ends) to the south-west corner (677.6 m), noted by eye in Street View
// (imagery May 2026, both sides, about every 20 m) and measured on satellite pictures. Only what was seen is written down; no picture is copied.
// line = the middle of the street as in roads.js EAST (© OpenStreetMap contributors); s = metres along it, e = metres to the side, + = left = east, away from the school.
// known: houses traced in vic/{nw,ne,e,s}.json; s is the exact middle of the traced outline (so each entry finds its own house), looks only. rows: houses in none of the four files.
// Real asphalt: see `asphalt` below. Things that really stand at e 3.3-4.8 (south of s 440 the street is only 5-6 m wide) are written at e >= 4.6,
// so that nothing reaches into a carriageway 8.4 m wide. A last 1 = hidden or blurred, the look is a guess. No shop names, trades only.
// The school's own lot (school side, s 218-407) is left empty except for the project board.
// Entries of `known` without a house on the map (18, e.g. s 5.95, 22.86, 54.93, 96.9) are NOT missing: the game draws those houses itself (client/js/schoolshops.js) and apply-survey.mjs takes them out of the cells. Do not add them to rows.
// Second look: s 55-100 east, 294-341 east, 505-540 school side.
import { wall, rails, gate, transformer } from '../survey-kit.mjs';
const one = (s, e, kind) => [e, 1, s + 1.25, s + 1.25, kind];      // a single tree exactly at s
/** Two pillars with a folding gate pushed together at both of them: the way in stays open. */
const folded = (a, b, e, { post, leaf, h, lh, w, n = 0.3 }) => [a, b].flatMap((s, i) => [[s, e, w, 0.2, 0, h, post, 1], [s + (i ? -1 : 1) * (w + n / 2), e, n / 2, 0.16, 0.05, lh, leaf, 1]]);
const ORANGE = '#a85a3c', CREAM = '#ecd2a0';
export default {
  name: 'Đường tỉnh 416', len: 677.6, reach: 45,
  line: [[21.1104634, 105.490297], [21.1100418, 105.4897493], [21.1096177, 105.4891896], [21.1091866, 105.4886238], [21.1082905, 105.487414], [21.1081541, 105.486841], [21.1080445, 105.4862785], [21.1078127, 105.4849083], [21.1077675, 105.4846451]],
  zone: [[0, 677.6, -24, 24]],
  // concrete aprons that join the asphalt (the big forecourts further back are ground of the traced files)
  pave: [[0.5, 60, 4.9, 8], [101.5, 113, 4.9, 8.6], [142, 158, 4.9, 7.4], [165, 183, 4.9, 7.8], [203, 212, 4.9, 7.4], [236, 298, 4.9, 6], [343, 354, 4.9, 15], [0.5, 58, -10.6, -4.9], [406, 419, -9.3, -4.9], [419, 423, -12, -4.9], [424, 457, -10, -4.9], [459, 468, -14, -4.9]],
  // gone in the later pictures: bicycle shed and site shed at the edge of the primary school; the narrow roof by its gate is the gate itself (boxes)
  // the parking shed of the second school is open: a sheet roof on posts (boxes)
  drop: [[78, 93, -60, -14], [43, 58.5, -17, -11], [130, 145, -22, -17]],
  rows: [
    // white-grey lean-to with folding doors before the houses at Ngõ 69; tin roof behind the grey wall on the lake side
    { e: 7.9, d: 4.4, list: [[66.7, 69.5, 1, '#e0ded6', ['c', '#8f9290'], ['a', '#8b94a2'], 'n', -1, 0], [69.5, 71.7, 1, '#e0ded6', ['c', '#8f9290'], 'n', 'n', -1, 0], [71.8, 76, 1, '#d8d6cc', ['c', '#3f5a48'], ['a', '#7f8d95'], 'n', -1, 0]] },
    // porch of the house at s 57-61: brown folding door between cream pillars, flat roof with a railing (boxes)
    { e: 11.6, d: 5, list: [[58.5, 61, 1, '#d8cdb0', 'f', ['a', '#4a4038'], 'n', -1, 0]] },
    { e: -9.5, d: 11, list: [[521, 529.5, 1, '#b9b8b0', 'm', 'd', 'n', -1, 0, 1]] },
  ],
  known: [
    [0.64, 1, 1, '#b5a68c', 'm', 'd', 'n', -1, 0, 1],      // ne4, front at e 13.9
    [5.95, 1, 1, '#8fc4a8', 'm', 'o', 'n', 49, '#c0392f'],      // ne0, front at e 8.1
    [7.22, 1, 1, '#b9bdb6', 'm', 'd', 'n', -1, 0, 1],      // ne1, front at e 16.3
    [14.07, 1, 1, '#b5a68c', 'm', 'd', 'n', -1, 0],      // ne7, front at e 5.8
    [22.86, 1, 1, '#e0c98f', 't', 'o', 'n', [1, 1, '#e8c42a'], 0],      // ne8, front at e 6.7
    [29.28, 1, 1, '#c9c6bc', 'm', 'd', 'n', -1, 0, 1],      // ne10, front at e 15.1
    [29.35, 1, 3, '#c9d3e2', 't', 'd', 'b', -1, 0],      // ne11, front at e 19.5
    [29.51, 1, 1, '#b9a58a', 'm', 'o', 'n', [78, 0.7, '#f2f0ea'], 0],      // ne9, front at e 8.4
    [35.3, 1, 2, '#d9cdb6', 't', 'd', 'w', -1, 0, 1],      // ne14, front at e 18.5
    [35.43, 1, 1, '#d8bd84', 'm', 'd', 'n', -1, 0, 1],      // ne13, front at e 14.6
    [35.54, 1, 1, '#d8bd84', 'm', 'x', 'n', -1, 0],      // ne12, front at e 7.7
    [40.01, 1, 1, '#a8a49a', 'm', 'd', 'n', -1, 0, 1],      // ne16, front at e 23.4
    [44.21, 1, 1, '#e3c77a', 't', 'd', 'n', -1, 0],      // ne17, front at e 15.0
    [48.38, 1, 1, '#b9bdb6', 'm', 'd', 'n', -1, 0, 1],      // ne18, front at e 23.2
    [53.33, 1, 3, '#e2ddd0', 't', 'd', 'b', -1, 0, 1],      // ne20, front at e 18.6
    [54.93, 1, 1, '#c9c2b4', 'm', 'x', 'n', -1, 0, 1],      // ne19, front at e 8.4
    [57.34, 1, 1, '#b9bdb6', 'm', 'd', 'n', -1, 0, 1],      // ne167, front at e 18.9
    [62.1, 1, 3, '#dfd8c8', 'f', 'd', 'b', -1, 0, 1],      // ne21, front at e 17.5
    [66.13, 1, 3, '#d8c8b0', 'm', 'd', 'b', -1, 0],      // ne22, front at e 19.7
    [70.36, 1, 1, '#dcdad2', 'm', 'd', 'n', -1, 0, 1],      // ne24, front at e 23.3
    [72.82, 1, 2, '#d8c8b0', 'm', 'd', 'w', -1, 0],      // ne25, front at e 19.8
    [81.68, 1, 3, '#e9ddd6', 't', 'd', 'b', -1, 0, { rail: ['bars', '#b8bcc0'], flank: ['w', '#e9ddd6'] }],      // ne29, front at e 19.5
    [83.31, 1, 1, '#d8a98a', 'm', 'd', 'n', -1, 0, 1],      // ne28, front at e 8.2
    [91.37, 1, 1, '#c9c6bc', 'm', 'd', 'n', -1, 0, 1],      // ne30, front at e 11.6
    [91.49, 1, 3, '#cfd9e6', 't', 'd', 'b', -1, 0],      // ne32, front at e 20.1
    [96.9, 1, 1, '#d9d6cf', 'm', 'x', 'n', -1, 0],      // ne31, front at e 8.3
    [98.36, 1, 3, '#c9d6e4', 'r', 'd', 'b', -1, 0],      // ne34, front at e 19.5
    [108.3, 1, 1, '#b9bdb8', 'm', 'x', 'n', -1, 0],      // ne36, front at e 13.4
    [109.65, 1, 1, '#c9c6bc', 'm', 'o', 'n', [84, 0.9, '#2456a8'], 0],      // ne37, front at e 8.6
    [117.21, 1, 1, '#5f8f70', 'm', 'd', 'n', -1, 0],      // ne38, front at e 12.8
    [121.25, 1, 3, '#dfe0da', 'm', 'd', 'w', -1, 0, 1],      // ne40, front at e 22.1
    [125.05, 1, 3, '#dfe0da', 'f', 'd', 'b', -1, 0, 1],      // ne41, front at e 22.5
    [132.67, 1, 2, '#d9c8ac', 't', 'd', 'w', -1, 0],      // ne42, front at e 18.9
    [139.4, 1, 1, '#a8a49a', 'm', ['e', '#4a443c'], 'n', -1, 0],      // ne43, front at e 7.0
    [144.72, 1, 3, '#eceeec', 'm', 'd', 'w', -1, 0],      // ne45, front at e 20.5
    [151.35, 1, 2, '#e8e9e6', 't', 'd', 'b', -1, 0],      // ne46, front at e 19.3
    [151.66, 1, 1, '#d9c48f', 'm', 'x', 'n', [105, 0.8, '#e6cf4a'], 0],      // ne44, front at e 7.4
    [159.65, 1, 3, '#cdb58f', 't', 'd', 'b', -1, 0],      // ne47, front at e 20.5
    [165.58, 1, 1, '#d9d4c6', 'm', 'd', 'n', -1, 0, 1],      // ne49, front at e 19.3
    [166.76, 1, 1, '#c4c2ba', 'm', 'd', 'n', -1, '#3f6fa8'],      // ne48, front at e 10.7
    [168.58, 1, 3, '#e4dcc8', 't', 'd', 'b', -1, 0],      // ne51, front at e 19.8
    [173.29, 1, 4, '#e6d6a8', 't', 'd', 'b', -1, 0],      // ne52, front at e 21.4
    [177.37, 1, 1, '#c9c2b4', 'm', 'd', 'n', -1, '#8c3a34'],      // ne54, front at e 9.7
    [178.59, 1, 3, '#b9c4cf', 'f', 'd', 'b', -1, 0],      // ne53, front at e 20.8
    [181.15, 1, 1, '#c9c2b4', 'm', 'd', 'n', -1, '#8c3a34'],      // ne55, front at e 11.8
    [184.9, 1, 1, '#e6dcc0', 't', 'd', 'n', -1, 0],      // ne57, front at e 18.5
    [187.63, 1, 1, '#e6dcc0', 't', 'd', 'n', -1, 0],      // ne56, front at e 8.3
    [192.58, 1, 1, '#e6d6a0', 'm', 'd', 'n', -1, 0, 1],      // ne58, front at e 22.2
    [206.89, 1, 1, '#d9d6cc', 'm', 'd', 'n', -1, 0, 1],      // e1, front at e 17.1
    [207.89, 1, 1, '#c9c4bb', 'm', 'x', 'n', [96, 1.3, '#c9c5bf'], 0],      // e0, front at e 7.4
    [211.55, 1, 2, '#e8e8e4', 't', 'x', 'w', -1, 0],      // e2, front at e 16.9
    [221.31, 1, 3, '#eceeec', 't', 'd', 'b', -1, 0],      // e8, front at e 20.0
    [223.54, 1, 1, '#d8d8d4', 'm', 'x', 'n', -1, '#c0483c'],      // e7, front at e 12.1
    [227.49, 1, 3, '#b9b1a4', 'r', 'x', 'b', -1, 0],      // e9, front at e 20.3
    [236.2, 1, 2, '#b9cbd6', 't', 'x', 'w', -1, 0],      // e15, front at e 21.4
    [257.21, 1, 1, '#d8cdb4', 'f', 'x', 'n', -1, 0],      // e22, front at e 17.2
    [261.14, 1, 3, '#dfe6dc', 'r', 'd', 'w', -1, 0],      // e26, front at e 22.7
    [263.16, 1, 1, '#c9cec6', 'f', 'x', 'n', -1, 0],      // e25, front at e 18.9
    [269.05, 1, 1, '#d9cdb0', 'f', 'x', 'n', -1, 0],      // e28, front at e 19.8
    [274.05, 1, 1, '#cdb9a0', 't', 'd', 'n', -1, 0, 1],      // e31, front at e 21.0
    [286.17, 1, 1, '#3f5a48', 'm', 'd', 'n', -1, 0],      // e120, front at e 24.9
    [300.96, 1, 2, '#e2e8ec', 't', 'x', 'w', -1, 0],      // e39, front at e 24.6
    [306.63, 1, 1, '#e2e8ec', 't', 'x', 'n', -1, 0],      // e40, front at e 25.0
    [311.64, 1, 1, '#dfe0dc', 't', 'd', 'n', -1, 0, 1],      // e117, front at e 25.9
    [337.52, 1, 1, '#a8a49a', 'm', 'd', 'n', -1, 0, 1],      // e121, front at e 23.0
    [348.57, 1, 2, '#d8c49a', ['g', '#5a4a42'], ['e', '#4a443c'], 'b', -1, 0, { rail: ['posts', '#e8e0d0'], gab: ['#8a6a4c', 1] }],      // e50, front at e 22.3
    [349.34, 1, 1, '#dcc79a', 't', 'x', 'n', -1, '#8a4a40'],      // e49, front at e 16.0
    [361.45, 1, 1, '#8f8474', 'm', 'd', 'n', -1, 0, 1],      // e122, front at e 29.9
    [383.04, 1, 2, '#e6cfc4', 't', 'd', 'w', -1, 0, 1],      // e51, front at e 32.4
    [422.99, 1, 1, '#b9ab98', 'm', 'd', 'n', -1, 0, 1],      // s23, front at e 15.7
    [425.51, 1, 1, '#b9ab98', 'm', 'd', 'n', -1, 0, 1],      // s19, front at e 9.2
    [431.2, 1, 1, '#e6b8a8', 'f', 'd', 'n', -1, 0],      // s20, front at e 11.7
    [432.67, 1, 2, '#e6b8a8', 't', 'd', 'b', -1, 0],      // s21, front at e 14.4
    [434.82, 1, 2, '#e6b8a8', 't', 'd', 'b', -1, 0],      // s22, front at e 16.8
    [440.79, 1, 1, '#eceeea', 't', 'd', 'n', -1, 0],      // s24, front at e 5.6
    [447.47, 1, 3, '#ece6da', 'm', 'd', 'b', -1, 0],      // s25, front at e 18.2
    [459.08, 1, 1, '#e0d2b4', 't', 'd', 'n', -1, 0, 1],      // s26, front at e 16.3
    [462.49, 1, 1, '#e0d2b4', 't', 'd', 'n', -1, 0, 1],      // s27, front at e 13.8
    [464.18, 1, 1, '#c9c2b4', 'm', 'd', 'n', -1, 0, 1],      // s92, front at e 17.4
    [481.63, 1, 3, '#e0c27c', 't', 'd', 'b', -1, 0, 1],      // s35, front at e 16.8
    [483.13, 1, 1, '#d2a052', 'm', 'd', 'n', -1, 0],      // s33, front at e 5.8
    [486.51, 1, 4, '#e0c27c', 't', 'd', 'b', -1, 0],      // s34, front at e 15.1
    [509.28, 1, 1, '#8fa3a3', 'm', 'x', 'n', -1, 0, 1],      // s36, front at e 5.7
    [510.09, 1, 3, '#e6e6e2', 't', 'd', 'b', -1, 0],      // s38, front at e 24.7
    [512.41, 1, 3, '#d8d8d4', 't', 'd', 'b', -1, 0],      // s37, front at e 16.7
    [532.33, 1, 1, '#a8a49a', 'm', 'd', 'n', -1, 0, 1],      // s42, front at e 19.1
    [533.94, 1, 1, '#a8987c', 't', 'd', 'n', -1, 0],      // s39, front at e 7.1
    [536.35, 1, 1, '#a8a49a', 'm', 'd', 'n', -1, 0, 1],      // s40, front at e 19.6
    [537.03, 1, 1, '#a8987c', 'm', 'd', 'n', -1, 0, 1],      // s41, front at e 24.4
    [555.1, 1, 3, '#cfcdc8', ['g', '#8a4034'], 'd', 'w', -1, 0, { gab: ['#c0653a', 1] }],      // s43, front at e 16.9
    [623.73, 1, 1, '#dcdcd6', 'm', 'd', 'n', -1, 0],      // s45, front at e 12.7
    [626.34, 1, 1, '#b5a986', 'm', 'x', 'n', -1, '#a83c34'],      // s44, front at e 6.0
    [634.54, 1, 1, '#c4c0b8', 'm', 'd', 'n', -1, 0],      // s47, front at e 14.9
    [638.15, 1, 1, '#c4c0b8', 'm', 'd', 'n', -1, 0],      // s46, front at e 11.1
    [641.28, 1, 1, '#4f8f6a', 'm', 'd', 'n', -1, 0],      // s48, front at e 14.4
    [648.34, 1, 1, '#8f8474', 'm', 'd', 'n', -1, 0, 1],      // s50, front at e 15.6
    [656.71, 1, 2, '#ecdcd6', 't', 'd', 's', -1, 0],      // s49, front at e 14.9
    [666.79, 1, 1, '#dcd9d0', 'm', 'g', 'n', [93, 1.4, '#2456a8'], '#2f6fc0'],      // s51, front at e 6.4
    [3.84, -1, 1, '#e8d2a4', 't', 'd', 'n', -1, 0, 1],      // nw234, front at e -10.6
    [13.45, -1, 1, '#e8d2a4', 't', 'd', 'n', -1, 0],      // nw233, front at e -8.9
    [33.16, -1, 3, '#ecd2a0', 't', 'd', 'w', -1, 0],      // nw225, front at e -17.7
    [41.75, -1, 1, '#ecd2a0', 't', 'd', 'n', -1, 0],      // nw232, front at e -14.3
    [73.51, -1, 3, '#e9c97e', 't', 'd', 's', -1, 0],      // nw226, front at e -13.2
    [198.24, -1, 3, '#e4e3dd', 'f', 'd', 'w', -1, 0],      // nw237, front at e -28.0
    [425.94, -1, 2, '#e8e6e0', 'm', 'd', 'b', -1, 0],      // s0, front at e -11.9 (traced with 1 storeys)
    [426.48, -1, 1, '#e8e6e0', 'm', 'x', 'n', -1, 0],      // s1, front at e -7.0
    [433.71, -1, 1, '#dcdad4', 'm', 'd', 'n', -1, 0],      // s8, front at e -10.6
    [436.84, -1, 1, '#dcdad4', 'm', 'd', 'n', -1, '#3d6163'],      // s4, front at e -6.7
    [436.98, -1, 3, '#e4e6e6', 'f', 'd', 'w', -1, 0],      // s2, front at e -14.8
    [437.49, -1, 3, '#eceeee', 'f', 'd', 'b', -1, 0],      // s3, front at e -10.2
    [445.31, -1, 3, '#e4e6e6', 'f', 'd', 'w', -1, 0],      // s5, front at e -15.0
    [445.64, -1, 3, '#eceeee', 'f', 'd', 'b', -1, 0],      // s6, front at e -10.9
    [446.53, -1, 1, '#dcdad4', 'm', 'd', 'n', -1, '#56695f'],      // s9, front at e -8.2
    [450.75, -1, 3, '#dfe2e4', 'r', 'd', 'b', -1, 0],      // s7, front at e -10.1
    [470.61, -1, 1, '#a9a69c', 'm', 'd', 'n', -1, 0, 1],      // s14, front at e -10.3
    [474.09, -1, 1, '#c9c6bc', 'm', 'g', 'n', [12, 0.9, '#2f6fc0'], 0, 1],      // s13, front at e -6.8
    [477.27, -1, 1, '#b9b4a8', 't', 'd', 'n', -1, 0, 1],      // s12, front at e -13.7
    [490.31, -1, 1, '#b4b2aa', 'm', 'd', 'n', -1, 0],      // s15, front at e -8.3
    [503.19, -1, 1, '#8f8a80', 'm', 'd', 'n', -1, 0, 1],      // s16, front at e -13.8
    [504.43, -1, 1, '#a8a49a', 'm', 'd', 'n', -1, 0, 1],      // s17, front at e -8.5
    [511.16, -1, 1, '#b7b2a6', 't', 'd', 'n', -1, '#5f7f90'],      // s18, front at e -6.5
  ],
  // the power line on the east side: the poles were seen one by one, that their wires run from each to the next is taken for granted (between s 222 and 354 none was seen: no wire there)
  poles: [[[[127.4, 6.8], [160, 6.8], [180.5, 7], [221.6, 10.4]], { h: 8.6 }], [[[125.8, 6.8]], { h: 8.6 }], [[[354.1, 17], [408.5, 6.4], [430, 7.4], [486.9, 4.9], [535.8, 5], [575.9, 5.3], [599.1, 4.7], [626.7, 5], [662.6, 4.8, 7.6]], { h: 8.6 }]],
  boxes: [
    // === EAST ===
    // goods rack under a small tin roof, green sheet, gate of the yellow house, brown gate, grey-blue gate
    [26.25, 7.6, 0.2, 0.5, 0, 1.5, '#8a7a62', 1], [38.9, 8.6, 1.2, 0.06, 0, 2.6, '#5f8f70', 1], ...gate(40.2, 43.6, 8.6, { post: '#d9d4c6', leaf: '#8fa39a', h: 2.7, lh: 2.4, open: false }),
    ...gate(61.6, 63.4, 11.8, { post: '#a8a69c', leaf: '#4a3034', h: 2.5, lh: 2.3, open: false }), [59.75, 11.7, 1.3, 0.04, 3.7, 3.76, '#d8d0bc', 0], ...[58.5, 59.1, 59.7, 60.3, 60.9].map(s => [s, 11.7, 0.03, 0.03, 2.9, 3.75, '#d8d0bc', 0]), [75.6, 7.5, 0.5, 0.4, 0, 2.8, '#4f7a38', 1],
    // Ngõ 69: red banner over the mouth, posts with lanterns
    [77, 6.6, 0.05, 0.05, 0, 3.7, '#b0b0aa', 1], [80.2, 6.6, 0.05, 0.05, 0, 3.7, '#b0b0aa', 1], [78.6, 6.6, 1.6, 0.03, 3, 3.6, '#c8201f', 0], [77, 6.6, 0.16, 0.16, 2.5, 2.9, '#d2302c', 0], [80.2, 6.6, 0.16, 0.16, 2.5, 2.9, '#d2302c', 0],
    ...gate(86.9, 89.9, 7.7, { post: '#eceae2', leaf: '#e6e6e2', h: 2.6, lh: 2.1, open: true }), [88.4, 7.7, 2.1, 0.75, 2.7, 2.82, '#6f7274', 0], [88.4, 7.7, 2.1, 0.4, 2.82, 2.98, '#7a7d7e', 0], [79.8, 8.9, 0.2, 0.25, 0, 2.3, '#d8c8a8', 1], [82.1, 8.9, 0.2, 0.25, 0, 2.3, '#d8c8a8', 1], [80.95, 8.95, 0.95, 0.04, 0.08, 2.1, '#c4beb0', 1], [80.95, 8.8, 1.6, 0.75, 2.35, 2.47, '#8f4f3c', 0], [80.95, 8.8, 1.6, 0.4, 2.47, 2.65, '#9a5844', 0],
    // rice dealer: posts of the tall roof, blue board
    [105.4, 8.4, 0.08, 0.08, 0, 4.5, '#8f9490', 1], [109.6, 8.4, 0.08, 0.08, 0, 4.5, '#8f9490', 1], [113.8, 8.4, 0.08, 0.08, 0, 4.5, '#8f9490', 1], [112.4, 8.5, 0.9, 0.05, 1.2, 2.3, '#2456a8', 0],
    // lane at s 127.4-129.7, green gate between brick pillars
    [130.65, 7.6, 0.55, 0.05, 1.45, 2.15, '#c9cf4a', 0], [130.65, 7.75, 0.5, 0.1, 0, 1.2, '#a5583f', 1], [130.2, 7.62, 0.03, 0.03, 0, 2.2, '#8f8a80', 0], [131.1, 7.62, 0.03, 0.03, 0, 2.2, '#8f8a80', 0], ...gate(131.4, 134.6, 7.4, { post: '#a5583f', leaf: '#2f7a6a', h: 2.7, lh: 2.5, open: false, w: 0.25 }),
    // gate beside the wedding shop, entrance of the spa under its big board
    ...gate(150.8, 152.4, 6.9, { post: '#eceeea', leaf: '#2f5f4a', h: 2.8, lh: 2.5, open: false, w: 0.2 }), ...gate(153, 156.4, 6.9, { post: '#f0f0ea', leaf: '#3f7f5a', h: 2.9, lh: 2.3, open: false, w: 0.25 }), [154.7, 6.9, 2.2, 0.08, 2.95, 5.1, '#b5202a', 0],
    // vegetable stall under a parasol
    [165, 7.3, 0.03, 0.03, 0, 2.5, '#8f8a80', 1], [165, 7.3, 1.5, 1.5, 2.45, 2.55, '#d8c8a4', 0], [164.6, 7.4, 1.1, 0.5, 0, 0.6, '#7a6a50', 1], [164.6, 7.4, 1, 0.45, 0.6, 0.75, '#5f9a4a', 0], [166.4, 7.6, 0.5, 0.4, 0, 0.45, '#a8874a', 1], [166.4, 7.6, 0.42, 0.34, 0.45, 0.6, '#c85a3a', 0],
    ...gate(170.9, 173.6, 8.2, { post: ORANGE, leaf: '#8f9496', h: 2.6, lh: 2.1, open: true, cap: '#8a4a34' }),
    // cream garden wall with an arched gate and a wooden double door, red paving before it, flower pots
    [198.6, 8.8, 0.3, 0.5, 0, 2.9, '#e6d6a0', 1], [201.1, 8.8, 0.3, 0.5, 0, 2.9, '#e6d6a0', 1], [199.85, 8.8, 1.7, 0.55, 2.9, 3.5, '#e0c88a', 0], [199.85, 8.8, 1.9, 0.7, 3.5, 3.65, '#a86a3a', 0], [199.35, 8.9, 0.45, 0.04, 0, 2.6, '#7a4a30', 1], [199.8, 7.6, 1.4, 0.8, 0, 0.03, '#a8503c', 0],
    ...[191, 192.2, 193.6, 195, 196.4].map(s => [s, 8, 0.2, 0.2, 0, 0.35, '#a05a3c', 1]), ...[191, 192.2, 193.6, 195, 196.4].map(s => [s, 8, 0.28, 0.28, 0.35, 0.8, '#5f8f4a', 0]),
    // crossing: marker posts, pole with loudspeakers, hairdresser's board on its foot
    [213.5, 9.4, 0.06, 0.06, 0, 1.1, '#e6e4de', 1], [213.5, 9.4, 0.065, 0.065, 0.7, 0.9, '#c8201f', 0], [221.4, 9.4, 0.06, 0.06, 0, 1.1, '#e6e4de', 1], [221.4, 9.4, 0.065, 0.065, 0.7, 0.9, '#c8201f', 0], [212.9, 9.2, 0.3, 0.05, 0.4, 1.8, '#f2f0ea', 0],
    // timber yard: planks, boards, a log pile, blue sheets (last number: 2 = heap, 3 = stack of boards or sheets, client/js/heaps.js)
    [230, 11, 3.4, 0.9, 0, 1, '#a8895c', 3], [234, 13, 1.8, 0.7, 0, 1.4, '#b89a6c', 3], [240, 13.4, 1.8, 1, 0, 0.8, '#7a6248', 3], [240.6, 15.6, 2, 1, 0, 1, '#4a6fa8', 2], [247, 14.4, 2.6, 1, 0, 0.7, '#a8895c', 3], [247, 7.2, 0.7, 0.35, 0, 0.45, '#d8b83a', 1],
    // brick stack with a white sheet, blue sheet, stack of corrugated panels, plastic table with chairs
    [276.9, 9.8, 2, 1, 0, 1.2, '#a5503c', 1], [276.9, 9.8, 1.4, 1.02, 1.2, 1.24, '#e6e6e2', 0], [271, 9, 1, 0.8, 0, 0.5, '#2f6fc0', 2], [283, 14.6, 2.6, 1, 0, 0.8, '#8f9490', 3], [274, 14, 0.5, 0.5, 0.68, 0.74, '#3f6fa8', 0], [274, 14, 0.06, 0.06, 0, 0.68, '#3f6fa8', 1], [273.1, 14, 0.2, 0.2, 0, 0.42, '#c8372f', 1], [274.9, 14, 0.2, 0.2, 0, 0.42, '#c8372f', 1],
    // opposite the gate: nothing built (bananas, wood). Marker post; narrow house at s 345: rice and maize drying before it, small white cabinet
    [331.7, 5.2, 0.08, 0.08, 0, 0.8, '#eceae4', 1], [331.7, 5.2, 0.085, 0.085, 0.65, 0.82, '#c8201f', 0], [348, 10, 2.6, 1.8, 0.01, 0.05, '#d9b45a', 0], [342.5, 8.6, 0.3, 0.25, 0, 1.2, '#eceeec', 1],
    // drive to a country house (s 384-392): its dark blue gate is far back, outside this strip. Garden wall with blind arches, entrance with a dark gate
    [393, 5.4, 0.04, 0.04, 0, 1.5, '#8a5a3c', 1], [398.2, 5.2, 0.08, 0.08, 0, 0.8, '#eceae4', 1], [398.2, 5.2, 0.085, 0.085, 0.65, 0.82, '#c8201f', 0],
    ...wall(409, 420.4, 6, 1.7, '#a89a88', '#8f8474'), ...[410.4, 412.8, 415.2, 417.6, 419.4].map(s => [s, 5.85, 0.7, 0.03, 0.25, 1.35, '#958776', 0]), ...gate(423.3, 425.1, 8.4, { post: '#b8b0a4', leaf: '#2a2c30', h: 2.6, lh: 2.3, open: false }), [421.9, 8.4, 1.2, 0.12, 0, 2, '#eceae4', 1], ...wall(426.6, 431.2, 5.6, 1.4, '#c4a878', '#8f8474'),
    // training house: brick wall with iron bars, gate, yard
    ...rails(438.4, 445.5, 5, { post: '#9a4a38', plinth: '#a5503c', h: 1.9, ph: 0.8, step: 3.5, w: 0.2 }), ...gate(446.1, 449.6, 5, { post: '#9a4a38', leaf: '#2a2c30', h: 2.7, lh: 2.2, w: 0.38, open: true }), ...rails(450.4, 453.4, 5, { post: '#9a4a38', plinth: '#a5503c', h: 1.9, ph: 0.8, step: 3, w: 0.2 }), [437.8, 5, 0.08, 0.08, 0, 0.8, '#eceae4', 1],
    // closed hedge, dark sheet fence, ochre gate of the yellow house (pushed open: that house is the tea shop, client/js/schoolshops.js), brick garden wall
    [474.6, 5, 3.4, 0.05, 0, 2.2, '#5a4a3a', 1], [480.3, 5, 0.9, 0.2, 0, 2.4, '#d2a052', 1], [479, 5.25, 2.1, 0.04, 0.05, 2, '#e0d08a', 1], [485.9, 5, 0.3, 0.2, 0, 2.4, '#d2a052', 1],
    ...rails(487.4, 496.6, 5, { post: '#7b4a3d', plinth: '#8a5444', h: 2.1, ph: 1.4, step: 3, w: 0.16 }), ...wall(497.6, 501.6, 5, 1.5, '#7b4a3d', '#6a4034'), ...wall(501.6, 504, 5, 2.4, '#7b4a3d', '#6a4034'),
    // big brown gate under a flat louvred roof, low white wall, flower pots
    ...folded(504.4, 508.5, 5, { post: '#6a4a3c', leaf: '#7a5238', h: 3.3, lh: 2.6, w: 0.32 }), [506.6, 5, 2.9, 0.6, 3.3, 3.5, '#5a4030', 0], [511, 5, 2, 0.12, 0, 0.9, '#eceae4', 1], ...[498.6, 500, 501.4, 502.8].map(s => [s, 4.6, 0.18, 0.18, 0, 0.7, '#5f8f4a', 1]),
    // overgrown plot, brick wall, ruin with a bar gate, garden gate of the villa
    ...wall(515, 519.6, 5, 1.4, '#6e5145', '#5a4238'), [522, 6.4, 2, 1, 0, 0.5, '#8f7a66', 2], ...wall(524.7, 529.4, 5, 1.4, '#6e5145', '#5a4238'), ...gate(529.8, 534.6, 5, { post: '#c9a86a', leaf: '#b8bcbe', h: 2.4, lh: 2.2, w: 0.2, open: false }),
    ...gate(541.4, 547.9, 5.2, { post: '#a5503c', leaf: '#6a3a2c', h: 2.6, lh: 2.3, w: 0.42, open: false }), [544.6, 5.2, 1.6, 0.03, 2.3, 2.75, '#6a3a2c', 0], [544.6, 8, 2.4, 2.6, 0, 0.03, '#a06a50', 0],
    // sheet fences of the bare lot by the stream
    [572, 5, 2.8, 0.05, 0, 2, '#6f7f5f', 1], [580.5, 5, 4.6, 0.05, 0, 1.9, '#7a3a30', 1], [598, 5, 4.7, 0.05, 0, 1.9, '#7a3a30', 1], ...wall(604, 609, 7, 0.6, '#a8a49a', '#8f8a80'),
    // garage corner, gate between brick pillars, heap of earth, raw brick wall before the old house
    ...gate(628.4, 630.6, 5.2, { post: '#8f5a48', leaf: '#5a4038', h: 2.1, lh: 2, w: 0.28, open: false }), [631.9, 5, 0.9, 0.2, 0, 1.6, '#8f7a66', 1], [631.4, 6.6, 1.6, 0.9, 0, 0.6, '#a86a48', 2], ...wall(633.4, 645, 5, 0.9, '#8a6a58', '#6e5145'),
    // building materials: wide folding gate with a beam, wall with the big blue board, old leaning pole
    ...gate(649.2, 657.2, 5, { post: '#a8a49a', leaf: '#2e2622', h: 2.8, lh: 2.5, w: 0.3, open: false }), [653.2, 5, 4, 0.15, 2.85, 3.2, '#8f918c', 0], ...wall(657.6, 662, 5, 3, '#cfc69c', '#a8a07c'), [659.8, 4.84, 2, 0.02, 1.3, 2.9, '#2456a8', 0], [659.8, 4.84, 2, 0.02, 1.05, 1.3, '#c8372f', 0],
    // === SCHOOL SIDE ===
    // gate of the primary school: cream pillars, red tile roof, blue board, small gate beside it
    [45.8, -13, 0.45, 0.45, 0, 3.9, CREAM, 1], [52.6, -13, 0.45, 0.45, 0, 3.9, CREAM, 1], [55.3, -13, 0.4, 0.4, 0, 3.9, CREAM, 1], [50.4, -13, 5.9, 1, 3.9, 4.3, CREAM, 0], [50.4, -13, 6.3, 1.4, 4.3, 4.8, '#b8503a', 0], [49.2, -11.95, 3, 0.05, 3.4, 4.2, '#1f3f9a', 0], [47, -14.6, 0.04, 1.4, 0.1, 1.9, '#4a4a48', 1], [51.4, -14.6, 0.04, 1.4, 0.1, 1.9, '#4a4a48', 1],
    // its painted fence with a second gate (stands for the traced walls at s 3-77, see replacesWall), transformer
    [11.4, -8.9, 0.1, 0.5, 0, 1.65, '#e8cf98', 1],      // closes the wedge between fence and shed, in which one got stuck
    ...rails(3, 16.4, -8.4, { post: CREAM, plinth: '#e8cf98', bar: '#4f7f5a', h: 2, ph: 0.55, step: 3.8 }), [16.8, -8.4, 0.35, 0.35, 0, 3.2, CREAM, 1], [21.6, -8.4, 0.35, 0.35, 0, 3.2, CREAM, 1], [19.2, -8.4, 2, 0.04, 0, 1.2, '#4f7f5a', 1], [19.2, -8.3, 2.4, 0.03, 1, 1.7, '#c8201f', 0], ...rails(22, 43, -10.6, { post: CREAM, plinth: '#e8cf98', bar: '#3a3a3a', h: 2, ph: 0.55, step: 3.8 }), ...rails(56.2, 76.4, -8.4, { post: CREAM, plinth: '#e8cf98', bar: '#3a3a3a', h: 2, ph: 0.55, step: 3.8 }),
    ...[24, 27.8, 31.6, 35.4, 58, 61.8, 65.6].map((s, i) => [s, s < 50 ? -10.45 : -8.25, 1.5, 0.03, 0.7, 1.6, ['#5f9fc8', '#e6e2d4', '#7fb06a', '#e0a84a'][i % 4], 0]), [70.2, -6.6, 1.6, 1.1, 0, 0.7, '#a8a69e', 1], ...transformer(70.2, -6.6), [13.1, -7.2, 0.12, 0.12, 0, 0.75, '#c8201f', 1],
    // second school north of the lane: gate with the wave-shaped beam (its building site fence of May 2026 is left out: on the newer satellite picture the school is finished)
    [169.6, -16.3, 0.65, 0.4, 0, 4.5, '#c6c8c8', 1], [171.4, -16.3, 1, 0.05, 0, 2, '#8f9294', 1], [175.6, -15.8, 2.9, 0.18, 0, 2.6, '#c6c8c8', 1], [166.9, -16.3, 2, 0.05, 0, 1.6, '#8f9294', 1], [167.8, -16.3, 10.6, 0.5, 4.5, 5, '#d0d2d2', 0], [178.1, -16, 0.25, 0.35, 0, 4.5, '#c6c8c8', 1],
    // its parking shed: posts, beams and a grey-green sheet roof falling to the back
    ...[-18.1, -20.9].flatMap(e => [122.8, 128.7, 134.6, 140.5, 146.4, 152.2].map(s => [s, e, 0.06, 0.06, 0, 2.5, '#8a9092', 1])), ...[-18.1, -20.9].map(e => [137.5, e, 15.3, 0.05, 2.4, 2.52, '#8a9092', 0]), [137.5, -19.5, 15.6, 2.1, 2.52, 2.62, '#7f8a86', 0],
    [160.8, -16.9, 3.6, 1.7, 0, 4.5, '#d9d8d2', 1], [158.8, -15.17, 0.45, 0.03, 0, 2.1, '#6a5a4a', 0], [161.6, -15.17, 1.2, 0.03, 0.95, 2.2, '#33475a', 0], [161.6, -15.15, 1.3, 0.05, 0.85, 0.95, '#c6c8c8', 0],
    // project board of the new school at the corner of the lane: two panels on posts (plan of the grounds)
    ...[231.6, 235, 235.4, 238.8].map(s => [s, -6.2, 0.05, 0.05, 0, 3.5, '#8f9294', 1]), [233.3, -6.2, 1.7, 0.04, 1, 3.4, '#eef0ee', 0], [237.1, -6.2, 1.7, 0.04, 1, 3.4, '#eef0ee', 0], [233.3, -6.14, 1.4, 0.02, 1.2, 2.9, '#8fb07a', 0], [237.1, -6.14, 1.4, 0.02, 1.2, 2.9, '#a8bcc8', 0],
    // lake end (the grey wall behind the yard at s 407-422 is the edge of the school's lot, where its new fence stands): well, low wall, flower pots and a black gate leaf at the tube houses
    [420.6, -11, 0.5, 0.5, 0, 0.6, '#c4c0b6', 1], [430, -7.4, 0.12, 2.4, 0, 0.8, '#a8a49a', 1], ...[433, 441.4, 442.6, 449.4].map(s => [s, -6.2, 0.25, 0.25, 0, 0.4, '#a05a3c', 1]), ...[433, 441.4, 442.6, 449.4].map(s => [s, -6.2, 0.35, 0.35, 0.4, 1, '#5f8f4a', 0]),
    // yard at s 459-468 with its brick wall, fence of the electrical supplier, rubble plot, wall with a rusty gate
    [468.6, -9.4, 0.12, 3.6, 0, 1.3, '#a5583f', 1], ...rails(473.4, 477.6, -5.6, { post: '#b4b0a6', plinth: '#a8a49a', h: 1.8, ph: 0.5, step: 2.1 }), [485.4, -7.6, 1.8, 1.4, 0, 0.5, '#a0705a', 2], ...wall(514.9, 516.6, -5.8, 1.6, '#8f8a80', '#7a756c'), [516.2, -6.1, 1.4, 0.3, 0, 2.3, '#4f7a3c', 1], ...gate(517.8, 520.4, -5.6, { post: '#8f8a80', leaf: '#7a4030', h: 2.1, lh: 2, w: 0.15, open: false }), ...wall(520.8, 532, -5.8, 1.3, '#b4b0a6', '#8f8a80'), [526.4, -5.8, 5.6, 0.02, 1.4, 2.1, '#8f9294', 0],
    // open place down to the water: heap of red earth; white jetties in the lake
    [545.4, -11, 2, 1.3, 0, 0.8, '#a0643f', 2], ...[[585, -12.1], [619, -14.6], [641, -12.3], [651, -16.1]].flatMap(([s, w]) => [[s, w - 0.9, 0.6, 1.5, 0.02, 0.12, '#dcdcd6', 0], [s - 0.52, w - 2.3, 0.05, 0.05, -1, 0.4, '#b4b4ae', 0], [s + 0.52, w - 2.3, 0.05, 0.05, -1, 0.4, '#b4b4ae', 0]]),      // [s, e of the water's edge]
  ],
  fence: [],
  // only trees that are not in the traced files (kinds of the traced ones: see treeKind)
  trees: { size: 1, rows: [...[294, 299, 304, 309.5, 314, 318.5, 323, 327.5, 332, 336.5, 341].flatMap((s, i) => [one(s, 7.4 + (i % 3) * 0.5, 'chuoi'), one(s + 2.2, 9.4 + (i % 2) * 0.8, i % 2 ? 'bui' : 'chuoi')]), ...[296, 303.4, 311, 316.6, 324.4, 330.6, 338.4].map((s, i) => one(s, 13.4 + (i % 2) * 2.2, ['sau', 'nhan', 'tre', 'sau', 'xoan', 'nhan', 'sau'][i] === 'xoan' ? 'xacu' : ['sau', 'nhan', 'tre', 'sau', 'xacu', 'nhan', 'sau'][i])), ...[[456.6, 469.4, 5.9], [549, 559.4, 6]].flatMap(([a, b, e]) => Array.from({ length: Math.round((b - a) / 1.3) + 1 }, (_, i) => one(a + i * 1.3, e + (i % 2) * 0.35, 'bui'))), one(326.6, 8, 'nhan'), one(334.2, 8.4, 'sau'), one(65.5, 6.4, 'sau'), one(94.5, 7, 'phuong'), one(180.8, 7.6, 'phuong'), one(251, 9.4, 'sau'), one(291.5, 9.4, 'phuong'), one(332.8, 9.6, 'xacu'), one(389.7, 21, 'phuong'), one(425.5, 5.2, 'phuong'), one(477, 6, 'sau'), one(546.5, 7.4, 'phuong'), one(590, 6, 'tre'), one(619.2, 5, 'xacu'), one(645.7, 7, 'sau'), one(660.4, 9, 'sau'),
    one(54.2, -15.6, 'phuong'), one(389.9, -9, 'xacu'), one(549.6, -7, 'tre'), one(553, -6.8, 'tre'), one(556.4, -7.4, 'tre'), one(560, -6.8, 'tre'), one(564, -7.6, 'sau'), one(596.6, -8, 'lim'), one(592.4, -8.6, 'lim'), one(634.6, -6.6, 'tre'), one(640, -6.4, 'sau')], gaps: [] },
  palms: [[168.2, 8.2], [421.6, -9.6], [467, -18], [466, -19.5], [465, -21], [506.8, -10.6]],
  // no lamp, pole or tree of the generator's own on the east side (the real poles: V.poles) and before the gates on the school side
  clear: [[0, 677, 4.4, 12], [44, 57, -13, -4.4], [68, 73, -8, -4.4], [160, 179, -16, -4.4], [230, 240, -8, -4.4]],
};
/** Real asphalt, measured on the calibrated satellite tiles and checked in Street View: [s, west edge e, east edge e]. No kerb, no pavement; one worn white centre dash only near s 598. */
export const asphalt = [[0, -1, 4.4], [40, -1.1, 4.7], [105, -0.9, 4.3], [170, -1.9, 4.1], [200, -1.9, 5], [240, -1.6, 4.6], [290, -1.6, 4.6], [315, -1.6, 4.4], [350, -2.4, 3.8], [370, -3.4, 3.1], [380, -4.7, 1.9], [420, -2.5, 3.6], [443, -2.8, 1.7], [470, -4.4, 1.2], [500, -4.4, 1.5], [530, -3.8, 2.4], [550, -3.5, 1.9], [600, -4, 1], [620, -4.4, 1.6], [645, -4.7, 2.5]];
/** Street lamps (steel poles with a curved arm, all on the school side): [s, e]. */
export const lamps = [[2.5, -5], [71.1, -5], [105.6, -5.2], [178.3, -5.4], [258.6, -6.4], [351, -5.6], [418.3, -6.4], [460, -6.6], [641.6, -5.6]];
/** Looks of the garden walls that are already traced as walls in vic/ne.json and vic/nw.json: [from, to, side, height, colour, note]. */
export const wallLook = [[44, 50, 1, 2.2, '#9a8a7c', 'rough brick and grey plaster'], [63, 66, 1, 1.8, '#b4b2ac', 'grey, small door'], [80, 84.4, 1, 2.1, '#dcb8a4', 'pink-beige'], [84.4, 86, 1, 2.3, '#a5583f', 'brick'], [90, 93, 1, 1.9, '#a5583f', 'bare brick'], [115, 126, 1, 2, '#c9c8c2', 'grey-white, pillars, railing on top'], [135, 140, 1, 1.8, '#a5583f', 'brick 1 m with white railing'], [157, 159, 1, 2.2, '#a8a69e', 'grey plaster'], [174, 179, 1, 1.6, '#b4b2ac', 'low, railing'], [190, 198, 1, 2, '#e6d6a0', 'cream'], [94, 157, -1, 1.6, '#c6c8c8', 'wave-shaped concrete panels'], [178, 206, -1, 1.6, '#c6c8c8', 'wave-shaped concrete panels']];
/** Kinds for trees that are already traced as points: [s, e, kind]. */
export const treeKind = [[9, 5, 'sau'], [41, 10, 'sau'], [61, 6, 'sau'], [68, 5, 'sau'], [74, 8, 'bang'], [100, 11, 'xacu'], [118, 10, 'xacu'], [124, 15, 'sau'], [146, 6, 'phuong'], [214, 10, 'xacu'], [235, 11, 'xacu'], [237, 7, 'lim'], [247, 10, 'sau'], [257, 14, 'xacu'], [265, 16, 'xacu'], [281, 16, 'phuong'], [293, 15, 'phuong'], [357, 19, 'xacu'], [26, -11, 'phuong'], [33, -12, 'phuong'], [82, -6, 'phuong'], [502, -7, 'lim'], [482, 3, 'sau'], [481, -7, 'da'], [171, 9, 'palm']];
/** Traced walls that the boxes here take over (do not build both): [from, to, side]. */
export const replacesWall = [[3, 77, -1]];
/** The second school as the newest satellite picture (Google) shows it, finished, 3 storeys, flat grey-blue roofs: [s from, s to, e near, e far]. Moved by +5 m along and +2 m across, as measured on two roofs of the primary school; good to about 4 m. The traced nw237-nw240 come from Street View only and are too short. */
export const school2 = { southWing: [191, 209, -26, -113], northWing: [124, 141, -46, -113], cross: [143, 185, -86, -111], parkingShed: [122, 153, -17.5, -21.5], gate: [157, 178.5, -14, -18], yard: [147, 189, -49, -81], pitch: [88, 118, -31, -49], state: 'Street View May 2026: raw concrete, site fence along the street' };
/** Places one could walk into: [from, to, side, e of the front, storeys, trade (SIGNS), seen]. seen 2 = open shop seen, 1 = front seen but shut, or trade only from a board or the map, 0 = trade guessed. */
export const walkIn = [[1.4, 10.4, 1, 8.1, 1, 49, 2], [19.7, 26, 1, 6.7, 1, 1, 2], [26.5, 32.5, 1, 8.4, 1, 78, 2], [105.2, 114.1, 1, 8.7, 1, 84, 2], [144.8, 150.6, 1, 7.4, 1, 105, 1], [152.5, 156.8, 1, 19.3, 2, 32, 1], [203.4, 212.4, 1, 7.4, 1, 96, 1], [208.1, 215, 1, 16.9, 2, 4, 1], [220.3, 226.8, 1, 12.1, 1, 0, 0], [253.6, 260.8, 1, 17.2, 1, 36, 0], [266.1, 272, 1, 19.8, 1, 93, 0], [346.1, 352.6, 1, 15.9, 1, 41, 0], [424.4, 428.6, -1, 7, 2, 16, 0], [471.8, 476.4, -1, 6.7, 1, 12, 1], [624.7, 628, 1, 5.9, 1, 8, 0], [663.4, 670.2, 1, 6.4, 1, 93, 1]];
