// Đường Xuân Khanh at the brick wall (PDF 6A-10), noted by eye in Street View. Only what was seen is written down; no picture is copied.
// s = metres along the line from north-east to south-west, e = metres to the side, + = left (south). Pictures: a visitor's drive of December 2023 (the one in the PDF) and the Google car of May 2026.
// The visitor's places are about 65 m off: the picture shown at s 115 was taken at s 180 (fitted with the houses that the Google car shows, too). Since then the road has been under works: the brick wall, the verge and the old trees are gone in May 2026.
// Built is the finished street of 2023, as the owner of the project asked; houses, widths and colours were checked in the clearer pictures of 2026. Good to about 1 m in width, 3 m in place (the mapped lane at 142 lies about 4 m off, the row was moved 3 m to fit).
// Last 1 = look guessed. South of the road before s 131 and beyond 232, north beyond 232: not surveyed (one look along the street). The place behind the gate is a guarded one: only gate, wall, gatehouse and trees.
import { fence, parasol, canopy } from '../survey-kit.mjs';
const T = (s, e, k = 'xacu', z = 1.4) => [s, e, k, z], TILE = '#a8452f';
export default {
  name: 'Đường Xuân Khanh', len: 270,
  line: [[21.111359,105.464265],[21.111172,105.463886],[21.1108,105.46304],[21.110668,105.462714],[21.110625,105.4625],[21.1106,105.46236],[21.110512,105.461882],[21.110497,105.461797]],
  drop: [[128, 232, 9, 41], [118, 232, -24, -8]],
  zone: [[130.6, 232, 6, 42], [112, 232, -40, -5]],
  pave: [],
  rows: [
    // south: two gabled houses before the lane, then the old row of two storeys, gabled pair at its end
    { e: 16, d: 20, at: 160, list: [
      [131, 134.4, 2, '#c4c6c6', ['g', '#9a9c98'], ['a', '#8f9498'], 'w', ['ĐIỆN THOẠI · PHỤ KIỆN', 1.6, '#b8242c', '#fff'], 0], [134.6, 139.7, 2, '#cfc8ba', ['g', TILE], ['a', '#7a6a5c'], 'b', -1, 0], [144.4, 150.8, 2, '#dcd8cc', 'f', ['a', '#5a4a40'], 'w', -1, 0], [150.9, 153.9, 2, '#d8c08c', 'f', 'x', 'b', -1, 0, 1],
      [154, 157.6, 3, '#e2e2dc', ['l', '#6a6f70'], 'x', 'w', -1, 0, { flank: 'p' }], [157.7, 161.6, 2, '#d9bf86', 'f', ['c', '#3f8060'], ['f', '#b8904a'], -1, 0], [161.7, 165.4, 2, '#dcd8ca', 'f', ['a', '#5f4a40'], 's', -1, 0], [165.5, 169.8, 2, '#d4d0c2', 'f', ['a', '#8a8f8c'], ['f', '#7a2f2a'], -1, 0],
      [169.9, 173.5, 2, '#d6cba8', 'f', ['a', '#c4beb0'], ['f', '#b8a04a'], -1, 0], [173.6, 176.7, 2, '#cfc49c', 'f', ['a', '#4a4844'], 'w', -1, 0], [176.8, 180.1, 2, '#8f9ca8', ['c', '#7a9a80'], ['x', '#7a7f82'], 'w', -1, '#5a6a6c'],
    ] },
    { e: 16, d: 11, at: 160, list: [
      [180.3, 184, 2, '#d8bfae', ['g', '#b0906c'], ['a', '#6a6258'], ['f', '#c4bcb0'], -1, 0], [184.1, 187.4, 2, '#dcc3b0', ['g', TILE], 'o', ['f', '#c4bcb0'], ['QUÁN ĂN', 1.3, '#b3301f', '#ffe082'], '#4a6a60'],
    ] },
    // beyond the lane: bare cement house of three storeys with a tank on its roof, low sheds with food stalls in front of it, a grey house of three storeys farther on
    { e: 18, d: 11, list: [[195.6, 202.2, 3, '#8f8d86', 'f', 'n', ['q', '#a8a69e'], -1, 0, { tank: 1, flank: 'p' }]] },
    { e: 11.6, d: 5.6, list: [[193, 199.6, 1, '#8c8478', ['l', '#5f7476'], 'o', 'n', ['BÚN · PHỞ · CHÁO', 0.9, '#a8322a', '#f0dcb0'], ['p', '#5f7476', 2]], [204.6, 210.6, 1, '#7f786c', ['l', '#6a7274'], 'o', 'n', -1, ['p', '#6a7274', 1.6], 1], [210.8, 217, 1, '#8a8072', ['l', '#7a6a60'], 'o', 'n', ['QUÁN NƯỚC', 0.8, '#b8322a', '#f4e4a8'], ['p', '#7a6a60', 1.6], 1]] },
    { e: 12.4, d: 9, list: [[220, 228.8, 3, '#a2a4a6', ['g', '#8a5a44'], 'o', ['b', '#6a4a3a'], -1, '#4f6a5c']] },
    // north: small yellow gatehouse with red tiles behind the gate
    { e: -23.4, d: 6, list: [[197, 204, 1, '#dcb04c', ['h', '#b04a34'], 'w', 'n', -1, 0]] },
  ],
  known: [],
  boxes: [
    // stalls: striped parasol, plastic tables, red board, white hoarding beside the bare house
    ...parasol(195.6, 9.4, '#c8302c', '#ece8e0', 1.35, 2.2), ...[194.6, 196.8].map(s => [s, 9.6, 0.4, 0.4, 0.4, 0.48, '#2a55b0', 1]), [199.3, 8.6, 0.9, 0.05, 0.25, 2.6, '#c02824', 0], [202.6, 13.4, 3, 0.1, 0.9, 2.4, '#d8d6d0', 1], ...parasol(167, 10.6, '#cfcac0', null, 1.5, 2.3), ...parasol(163.2, 10.8, '#b8483c', '#e6dfd4', 1.3, 2.2), ...canopy(188.2, 191, 13, 16.6, '#5a7a70', 2.7),
    // north: bare brick wall with pillars, blue direction board on two posts, the green and cream gate with its folding grille, painted boards, cream wall after it
    ...fence('brick', 146, 188.6, -12, { h: 2.1 }), [191, -10.8, 0.05, 0.05, 0, 3.4, '#b8bcbc', 1], [191, -12.4, 0.05, 0.05, 0, 3.4, '#b8bcbc', 1], [190.94, -11.6, 0.04, 1.15, 1.9, 3.4, '#1f5aa8', 0], [190.88, -11.6, 0.03, 0.07, 2.05, 2.85, '#f2f2f0', 0], [190.88, -11.25, 0.03, 0.35, 2.4, 2.5, '#f2f2f0', 0], ...[2.98, 3.17].map((y, i) => [190.88, -11.6, 0.03, 0.75 - i * 0.15, y, y + 0.1, '#f2f2f0', 0]),
    // tall poles of the northern side, without their wires
    ...[157, 190.3].flatMap(s => [[s, -10, 0.17, 0.17, 0, 6, '#a29d92', 1], [s, -10, 0.13, 0.13, 6, 11.4, '#a29d92', 0], [s, -10, 0.05, 1.1, 10.7, 10.82, '#8f9498', 0], [s, -10, 0.05, 0.8, 9.6, 9.7, '#8f9498', 0]]),
    [193.4, -18.6, 0.45, 0.45, 0, 4.4, '#a9d0c0', 1], [201.6, -18.6, 0.45, 0.45, 0, 4.4, '#a9d0c0', 1], [197.5, -18.6, 5.4, 0.9, 4.4, 4.75, '#a9d0c0', 0], [197.5, -18.6, 5, 0.5, 3.6, 4.4, '#cfe0d4', 0], [197.5, -18.05, 2.8, 0.04, 3.7, 4.3, '#c02a28', 0], [197.5, -18.6, 3.7, 0.05, 0.1, 1.3, '#b8bcbe', 1], ...Array.from({ length: 13 }, (_, i) => [194.2 + i * 0.55, -18.55, 0.03, 0.03, 0.05, 1.35, '#8f9498', 0]),
    [191.4, -15.6, 0.13, 3.1, 0, 2, '#d8b468', 1], [203.6, -15.8, 1.2, 0.1, 0.3, 1.7, '#3f78b4', 1], [207.6, -14.6, 2.3, 0.08, 0.4, 2.7, '#c8523a', 0], [207.6, -14.55, 2, 0.06, 0.8, 2.3, '#5a9ac8', 0], ...fence('camp', 211, 232, -13.2, { h: 2.1, col: '#d9b468' }),
  ],
  fence: [],
  trees: { size: 1, rows: [], gaps: [] },
  // the closed row of old trees in front of the southern houses (places of 131-166 by the picture along the street, every 8-9 m), the big old one at the stalls, bushes before the brick wall, crowns and hill behind it
  plants: [
    T(131.5, 9.4, 'xacu', 1.35), T(150, 9.6, 'xacu', 1.4), T(158.5, 9.4, 'xacu', 1.45), T(167.6, 9.8, 'xacu', 1.4), T(179.5, 12.6, 'nhan', 0.95), T(183.4, 12.8, 'nhan', 0.9), T(203.2, 11.2, 'da', 1.95), T(219, 9.6, 'xacu', 1.3), T(230, 9.6, 'xacu', 1.3),
    ...[118, 124, 130, 136, 141].map((s, i) => T(s, -9 - (i % 2) * 2, 'bui', 1.35)), ...[127, 138].map(s => T(s, -13, 'keo', 1)), ...[148, 156.5, 163, 169.5, 176, 183, 189].map((s, i) => T(s, -10.4 - (i % 2), i === 3 ? 'nhan' : 'bui', i === 3 ? 0.55 : 0.75 + (i % 3) * 0.12)),
    ...[[150, -18], [159, -20], [168, -17], [178, -21], [187, -18]].map(([s, e], i) => T(s, e, i % 2 ? 'keo' : 'xacu', 1.5 + (i % 3) * 0.12)), ...[[214, -20], [221, -23], [228, -19], [223, -17], [233, -18], [240, -24], [248, -28], [218, -30], [226, -33], [236, -27], [244, -20], [210, -35]].map(([s, e], i) => T(s, e, i % 3 ? 'keo' : 'xacu', 1.8)),
  ],
  palms: [],
};
