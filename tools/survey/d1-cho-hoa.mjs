// Flower market, the stalls along Đường Phú Hà, metres 50 to 243 of this line (the crossing with the lane to the west is s 107-128), noted by eye in Street View from two standpoints (Google car, May 2026).
// Only what was seen is written down; no picture is copied. s = metres from the south, e = metres to the side, + = left (west), - = right (east). line = middle of the street (© OpenStreetMap contributors).
// Closed one-storey stalls, one beside the other under sloping sheets of red, green and cream-coloured tin; nobody lives there. Fronts are good to about 1 m, the joints between two stalls to about 2 m.
// "đoán" = guessed: colours of the shutters from s 165 on and from s 50 to 78 (too far away to tell), the row right s 165-180 (its length is from the satellite picture). The stalls in the lane: d1-cho-hoa-ngo.mjs
const ROOFS = ['#b0604e', '#8fa58c', '#c4b898', '#a8584a', '#93a890', '#b8b29a'], DOORS = [['x', '#4f7a62'], ['a', '#8a8f94'], ['x', '#b05a38'], ['a', '#7a6a86'], ['x', '#5f7488'], ['a', '#6a5a52'], ['x', '#8a4a44']];
export const stalls = (a, b, w, k = 0, guess = 0) => { const n = Math.max(1, Math.round((b - a) / w)), l = (b - a) / n; return Array.from({ length: n }, (_, i) => [+(a + i * l).toFixed(2), +(a + (i + 1) * l - 0.04).toFixed(2), 1, ['#a39a8c', '#8f8a80', '#b0a896'][(i + k) % 3], ['c', ROOFS[(i * 5 + k) % 6]], DOORS[(i * 3 + k) % 7], 'n', -1, 0, ...(guess ? [1] : [])]); };
export default {
  name: 'Chợ hoa, Đường Phú Hà', len: 300,
  line: [[21.147631, 105.502138], [21.148263, 105.502146], [21.148723, 105.502152], [21.150141, 105.502148]],
  drop: [],
  zone: [[50, 246, 4.4, 14], [50, 182, -15, -4.4]],
  clear: [[104, 142, -14, 14]],
  pave: [],
  rows: [
    { e: 5.9, d: 3.4, list: [...stalls(50, 78, 4.7, 1, 1), [78.2, 85.6, 1, '#8f8a80', ['c', '#c4b898'], ['a', '#b0522f'], 'n', -1, 0], [85.7, 89, 1, '#2f5a48', ['c', '#a8584a'], ['x', '#3f7058'], 'n', -1, 0], [89.1, 91.6, 1, '#a39a8c', ['c', '#a8584a'], ['a', '#8a8f94'], 'n', -1, 0], [91.7, 94, 1, '#a39a8c', ['c', '#93a890'], ['x', '#b05a38'], 'n', -1, 0], [94.1, 97, 1, '#8f8a80', ['c', '#93a890'], 'o', 'n', -1, 0], [97.1, 100, 1, '#a39a8c', ['c', '#93a890'], ['x', '#a04a40'], 'n', -1, 0], [100.1, 104.8, 1, '#a39a8c', ['c', '#93a890'], ['x', '#4f7a62'], 'n', -1, 0]] },
    { e: 5.6, d: 3.4, list: [[129, 134.4, 1, '#8f8a80', ['c', '#c4b898'], ['a', '#5f5a54'], 'n', -1, 0], [134.5, 139.6, 1, '#8f8a80', ['c', '#c4b898'], ['a', '#7a6a62'], 'n', -1, 0], [139.7, 144.6, 1, '#8f8a80', ['c', '#c4b898'], ['x', '#7f98b4'], 'n', -1, 0], [144.7, 149, 1, '#a39a8c', ['c', '#c4b898'], ['x', '#cfd2d2'], 'n', -1, 0], [149.1, 154, 1, '#a39a8c', ['c', '#b0604e'], ['x', '#3f6f8a'], 'n', -1, 0], [154.1, 159, 1, '#a39a8c', ['c', '#b0604e'], ['x', '#a04a40'], 'n', -1, 0], ...stalls(159.1, 243, 4.8, 2, 1)] },
    { e: -7.4, d: 5, list: [[99.4, 108, 1, '#2f7a5c', ['c', '#3f8a6a'], 'o', 'n', -1, 0], [108.1, 114.6, 1, '#b4b6b8', ['c', '#3f8a6a'], ['x', '#b4b8bc'], 'n', -1, 0]] },
    { e: -7.2, d: 4, list: [[138.8, 143.6, 1, '#b0aca4', ['c', '#b0604e'], ['x', '#b8bcc0'], 'n', -1, 0], [143.7, 148, 1, '#b0aca4', ['c', '#a8584a'], ['x', '#9aa0a8'], 'n', -1, 0], [148.1, 152.4, 1, '#a39a8c', ['c', '#93a890'], ['a', '#6a5a78'], 'n', -1, 0], [152.5, 157, 1, '#a39a8c', ['c', '#93a890'], ['a', '#5a6a64'], 'n', -1, 0], [157.1, 161, 1, '#a39a8c', ['c', '#a8584a'], ['x', '#b05a38'], 'n', -1, 0], ...stalls(161.1, 180, 4.7, 3, 1)] },
  ],
  known: [],
  boxes: [
    // right: tables under a green roof farther back, blue sheet over one of them
    [88, -11, 4.6, 2, 2.6, 2.72, '#3f8a6a', 0], ...[84, 88, 92].map(s => [s, -9.2, 0.06, 0.06, 0, 2.6, '#8f9498', 0]), [86, -10.6, 1.6, 0.6, 0, 0.8, '#8a7a68', 1], [90.6, -9.1, 1.4, 0.03, 1.9, 2.6, '#2f5fc0', 0],
    // left: lattice front of the stall at the corner towards the lane, its roof standing out
    [128.9, 7.3, 0.04, 1.65, 0.2, 2.3, '#6a625a', 0], ...[5.9, 6.7, 7.5, 8.3].map(e => [128.84, e, 0.04, 0.04, 0, 2.4, '#b8b8b4', 0]), [128.84, 7.3, 0.04, 1.65, 1.2, 1.26, '#b8b8b4', 0], [128.7, 7.3, 0.3, 1.7, 2.4, 2.46, '#c4b898', 0], [104.86, 7.6, 0.04, 1.65, 0.2, 2.3, '#4f7a62', 0],
    // left: lamp post with a sign board
    [88.7, 4.75, 0.09, 0.09, 0, 8, '#8f9498', 1], [88.7, 4.6, 0.22, 0.03, 3.4, 4.4, '#dfe4e6', 0], [144, -5.6, 0.09, 0.09, 0, 8, '#8f9498', 1],
  ],
  fence: [],
  trees: { size: 0.95, rows: [[4.9, 9, 85.2, 85.2, 'sau'], [11.4, 7.5, 56, 104, 'sau'], [15, 8, 58, 104, 'xacu'], [11, 7, 132, 240, 'nhan'], [15.5, 7, 134, 240, 'xacu'], [13, 9, 146, 175, 'chuoi'], [27, 3, 74, 80.5, 'cauvua'], [-9, 9, 196, 240, 'sau']], gaps: [] },
  palms: [],
};
