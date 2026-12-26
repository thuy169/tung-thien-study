// Phố Thanh Vị, third part (PDF 6A-04): from the end of d2-thanh-vi-noi.mjs (s 935 of pho-thanh-vi-2.mjs) past the lane mouth, the long cream wall and its green gate, noted by eye in Street View. Only what was seen is written down; no picture is copied.
// s = metres from the point where the line of pho-thanh-vi-2.mjs ends (its s 935.4), running west; e = metres to the side, + = left (south). Google car May 2026 for s 0-165; beyond 165 one look along the street from s 144.
// The photograph in the PDF belongs to a visitor's drive (April 2024) whose places are about 105 m off: the picture shown at s 59 was taken at s 165. Wall, gate and trees stand here where the Google car saw them: s 88-167.
// Distances come from the car pictures (height of the camera 2.3 m) and are good to about 1-2 m near the car and 3 m on the far (south) side; widths to about 0.5 m, on the south side 1 m.
// South side s 36-120: the fuel station, its walls, the gate far back and the seven-storey block of flats are built by client/js/nt/depot.js (looked at earlier); nothing is written down here for them.
// Guessed (last 1 or "đoán" beside it): what stands behind the crowns at s 57-64 above the ground floor, the shops at 167-189 in detail, everything south of 189 and behind the walls. The place behind the northern wall is a guarded one: only wall, gate, gatehouse and the crowns above the wall.
import { fence, globeLamp, parasol, cabinet } from '../survey-kit.mjs';
const CREAM = '#cdbb94', PILLAR = '#c4a878', big = (s, e, k = 'sau', z = 1.75) => [s, e, k, z];
export default {
  name: 'Phố Thanh Vị', len: 240,
  line: [[21.113748,105.487596],[21.113869,105.48703],[21.114047,105.486255],[21.114247,105.4854],[21.114304,105.485161]],
  drop: [[4, 89, -34, -11], [89, 200, -45, -11], [0, 35, 11, 40], [119, 205, 11, 40]],
  lanes: [[-1, 0, 242, -6.9, 10.8], [1, 0, 242, 6.9, 10.8]],
  // the strip is open for the whole mouth of the compound in the south: no median between 28 and 82
  med: [[0, 20, 0, 2.7], [20, 28.4, 0, 2.7], [82.4, 91, 0, 2.7], [91, 236, 0, 2.7]],
  zone: [[4, 200, -40, -9.6], [0, 210, 9.6, 46]],
  pave: [[4, 87, -16.8, -12.4], [89, 189, -18.4, -12.4], [-2, 35, 12.4, 17], [120, 205, 12.4, 17.4]],
  rows: [
    // north side: shops from the lane to the lane, a tower in the row
    { e: -16.8, d: 14, list: [
      [5.4, 7.6, 2, '#9fb4cc', 'f', ['x', '#cfc3ac'], 'w', -1, 0, 1], [7.8, 14.8, 2, '#a9bccb', ['r', '#5a6066'], 'g', 'n', -1, '#dfe2e2'], [15.2, 26.3, 3, '#a3b2b4', 'f', ['x', '#c9b9a2'], ['b', '#8a9498'], -1, 0, { ac: 1, flank: 'p', rail: ['bars', '#dfe4e6'] }],
      [26.6, 34.4, 4, '#b98258', 'f', 'o', 'b', -1, ['p', '#b9b8b0', 2.6], { room: 'cafe', pots: 5 }], [34.7, 43, 3, '#cbb59c', 'f', 'g', 'o', ['CAFÉ GÓC PHỐ', 1.1, '#cdb9a0', '#4a3a30'], 0, { ac: 3 }],
      [44.4, 51.3, 3, '#e0cfa4', 'f', 'g', ['b', '#7a3a34'], -1, '#7f8a8c'], [51.5, 57.4, 4, '#dcd8d2', 'f', 'o', ['sm', '#75787a'], ['TẠP HÓA THANH HÀ', 'full', '#7a2c36', '#e8dcd6'], ['s', '#2f7a58', 2.2]],
      [57.6, 63.9, 2, '#cbbd9e', 'f', 'o', 'b', ['CƠM BÌNH DÂN', 1.6, '#d8b43a', '#b3261e'], '#9a9c98', 1, { room: 'eatery' }], [64.2, 74.2, 7, '#a3a6a4', 'f', ['x', '#cfc6b8'], ['g', '#2f5f8e'], ['NHÀ ĐẤT', 1.9, '#ece8e0', '#c8281f'], 0, { flank: 'p' }],
      [74.6, 78.8, 2, '#b8693f', ['t', '#7a4a3a'], ['a', '#8a5a4a'], 'b', -1, '#6a5a50'], [79, 82.9, 3, '#c08a66', ['l', '#8f9498'], ['w', '#6a3a2a'], 'b', -1, '#5a5550'],
    ] },
    // behind the wall: low building near the corner, gatehouse beside the gate (the yellow block of three storeys behind the shops is a mapped house)
    { e: -21.2, d: 7, list: [[92.4, 100.5, 1, '#c6ac7e', 'f', 'n', 'n', -1, 0]] },
    { e: -20.6, d: 4.5, list: [[149.6, 154.8, 1, CREAM, 'f', 'd', 'n', -1, 0]] },
    // low shops under red sheet after the wall (seen along the street only, their fronts guessed)
    { e: -17.4, d: 6, list: [[167.6, 174.4, 1, '#b8a48c', ['c', '#a8483c'], ['e', '#3f342c'], 'n', -1, '#a8382e', 1], [174.6, 181.6, 1, '#a89c8c', ['c', '#8f4a40'], ['a', '#3f6a58'], 'n', -1, '#a8382e', 1], [181.8, 188.6, 1, '#b4a894', ['c', '#8a8f92'], 'o', 'n', -1, 0, 1, { room: 'garage' }]] },
    // south side
    { e: 17, d: 14, list: [
      [3.9, 11.6, 3, '#d8bc80', 'f', ['a', '#7a746c'], ['b', '#5a5048'], -1, 0, { ac: 1 }], [11.8, 17.4, 3, '#dcbc80', ['g', '#c8a870'], ['x', '#a8a296'], ['b', '#8a4a34'], -1, 0],
      [17.6, 22.6, 3, '#e0bf7c', 'f', 'o', ['c', '#8a4a34'], ['TẠP HÓA THANH HÀ', 1.3, '#e8e4d6', '#2e7a4a'], 0], [22.8, 28.2, 3, '#dcb88a', ['h', '#1f5a4c'], ['x', '#b8ab92'], ['b', '#8a4a34'], -1, 0],
    ] },
    { e: 18, d: 11, list: [[119.4, 123.1, 1, '#c8b47c', ['c', '#8a2a2a'], 'd', 'n', -1, 0], [123.3, 129.9, 1, '#c4b48c', ['c', '#8a2a2a'], ['a', '#2f5a48'], 'n', ['GARA Ô TÔ', 1.7, '#d8c98a', '#5a3a20'], 0], [130.1, 140.8, 1, '#aab0b0', ['k', '#8e2a2c'], 's', 'n', -1, 0]] },
  ],
  known: [],
  boxes: [
    // north: boards of the wide shop at 8-15, parasols of the market women, big electricity cabinet on a brick base, meter pole
    [11.3, -16.65, 3.4, 0.06, 3.9, 7.2, '#a9cce4', 0], [9.6, -16.6, 2, 0.06, 3.2, 3.85, '#a8282c', 0], ...parasol(82.4, -14.2, '#6a6864'), ...parasol(79, -14.4, '#c9bda2'), ...parasol(75.4, -14.5, '#55565a'),
    [94.4, -14.8, 1.8, 0.75, 0, 0.35, '#8a4a38', 1], [94.4, -14.8, 1.65, 0.62, 0.35, 2.55, '#b4b4aa', 1], [94.4, -14.8, 1.85, 0.8, 2.55, 2.7, '#c4bfae', 0], [94, -14.8, 1.2, 0.5, 2.7, 3.7, '#c2c6c4', 0], ...cabinet(90.8, -13.9, '#8f9a98'),
    // long cream wall with pillars, its ochre side along the lane, the gate set back with slanting wings, gatehouse, small door
    ...fence('camp', 88.4, 138.8, -18.4, { h: 3, col: CREAM }), [88.2, -31, 0.13, 12.6, 0, 2.9, '#b8924e', 1], [88.3, -18.4, 0.32, 0.32, 0, 3.5, PILLAR, 1], [140.6, -19.4, 1.9, 0.12, 0, 2.9, CREAM, 1, 32],
    ...[142.4, 147.7, 149.4].map(s => [s, -20.5, 0.25, 0.25, 0, 3.2, PILLAR, 1]), ...fence('gate', 142.7, 147.4, -20.5, { h: 2.4, col: '#2f4a38' }), [148.55, -20.5, 0.65, 0.04, 0.05, 2.3, '#2f4a38', 1], [155, -19.5, 0.13, 1.2, 0, 3, CREAM, 1],
    ...fence('camp', 155, 167.4, -18.4, { h: 3, col: CREAM }), [154, -17.9, 0.6, 0.05, 0.3, 2, '#c8562c', 0],
    // south: dark blue billboard that hides the top floor of the wide ochre house (its paper is gone)
    [7.6, 16.7, 4, 0.1, 7.4, 10.4, '#1f5a78', 0],
    // south: green sheets beside the last house, long wall under the trees
    ...fence('site', 28.6, 35.2, 18.2, { h: 2.3, col: '#456a58' }),
    ...fence('camp', 141.2, 206, 17.6, { h: 1.9, col: '#b89c7c' }),
    [55.4, 0, 27, 1.5, 0, 0.045, '#7b756c', 0],      // asphalt between the two halves where the strip is open
    ...[26.2, 84.7, 109, 136.7, 163, 189, 215].flatMap(s => globeLamp(s, 0, undefined, undefined, { round: true })),
  ],
  fence: [],
  trees: { size: 1, rows: [], gaps: [] },
  // single trees: north pavement (92-135 closed row; 120 and 127 lie between two seen ones), crowns behind the wall, south pavement, the wood behind the southern wall (its trees placed by guess)
  plants: [
    big(20, -14, 'banglang', 0.7), big(36, -13.9, 'banglang', 0.75), big(41.5, -13.9, 'hoagiay', 1.8), big(46.5, -13.9, 'hoagiay', 1.8), big(51, -13.9, 'hoagiay', 1.6), big(58.4, -13.6, 'sau', 1.7), big(64, -13.6, 'sau', 1.7), big(73.4, -14, 'sau', 1.3),
    big(103.5, -14.8), big(113.4, -14.4), big(120.5, -14.6), big(127.7, -14.6), big(134.8, -14.4), big(152, -18.6, 'xacu', 1.5), big(161.6, -14.4), big(166.5, -14.4), big(171.8, -14.4), big(177.4, -14.4), big(183.5, -14.4), big(190.5, -14.4), big(198, -14.4),
    big(97, -30, 'xacu', 1.5), big(105, -23, 'xacu', 1.6), big(112, -24, 'xacu', 1.6), big(119.5, -23.5, 'xacu', 1.5), big(128, -24, 'xacu', 1.6), big(136, -25, 'xacu', 1.4), big(158, -23.5, 'xacu', 1.6), big(165, -24, 'xacu', 1.6), big(100.5, -21.5, 'sau', 1.4), big(108.5, -21.2, 'sau', 1.6), big(116, -21.4, 'sau', 1.6), big(124, -21.3, 'sau', 1.6), big(131.5, -21.6, 'sau', 1.6), big(138.5, -28, 'xacu', 1.6), big(163, -21, 'chuoi', 1.1),
    ...[[4, 0.55], [11.5, 0.5], [22.7, 0.5], [29.5, 0.95], [126.5, 0.95], [142.6, 0.95], [155.9, 0.85], [166, 0.75], [176.6, 0.85], [187, 0.85], [198, 0.85]].map(([s, z]) => [s, 14.2, 'sau', +(z * 1.4).toFixed(2)]),
    ...[[143, 1.3], [150, 1.5], [157, 1.4], [165, 1.5], [173, 1.3], [181, 1.5], [189, 1.4], [197, 1.4]].map(([s, z], i) => [s, 23 + (i % 3) * 3, 'xacu', z]),
  ],
  palms: [],
};
