// ĐT413, metres 6980-7480 of the whole road (dot-6/tim-dt413.json): houses on the left side only, from the white arched gate at 7000 to 7461; right trees and reeds, then open fields along a walled ditch.
// Noted by eye in Street View (Google car, May 2026), one place every 25-30 m; no picture is copied. Places from sight lines and footprints, good to about 3 m.
// All s here are metres of the WHOLE road; whole() at the end turns them into metres of this file. e = metres to the side of the MAPPED line, + = left (south-west, then south), - = right.
// EMPTY on purpose: left 7012-7018, 7025-7032, 7086-7106 (grass behind a wall), 7115-7121, 7147-7152, 7222-7230, 7239-7241 , 7313-7320, 7332-7345, 7370-7402 (bananas), 7424-7436, 7462-7700; right all of it.
// A last 1 = hidden, the look is a guess: 7018, 7032 (behind), 7255.
// Not seen: 7510-7695, the car has no pictures there. Nothing is written for it, the footprints there keep the look the game gives them.
import { wall, fence, canopy } from '../survey-kit.mjs';
// light gates and railings: the pieces the game draws itself, not a box for every bar
const gate = (a, b, e, { post = '#e6d6a8', h = 2.7, leaf = '#2a2c30', open = true } = {}) => [...[a, b].map(s => [s, e, 0.3, 0.3, 0, h, post, 1]), ...(open ? [] : fence('gate', a + 0.3, b - 0.3, e, { h: h - 0.5, col: leaf }))];
const rails = (a, b, e, { post = '#e6d6a8', h = 2.1 } = {}) => fence('rail', a, b, e, { h, col: post });
const O = 6839.45, whole = (V) => { const m = (r, n) => r.map((v, i) => i < n ? +(v - O).toFixed(2) : v), t = (k, n) => (V[k] || []).map(r => m(r, n)); return { ...V, len: +(V.len - O).toFixed(2), zone: t('zone', 2), pave: t('pave', 2), clear: t('clear', 2), boxes: t('boxes', 1), rows: V.rows.map(r => ({ ...r, list: r.list.map(q => m(q, 2)) })), trees: { ...V.trees, rows: V.trees.rows.map(([e, st, a, b, k]) => [e, st, +(a - O).toFixed(2), +(b - O).toFixed(2), k]) } }; };
const H = (e, d, ...r) => ({ e, d, list: [r] }), one = (s, e, kind) => [e, 1, s + 1.25, s + 1.25, kind];
export default whole({
  name: 'Đường tỉnh 413', len: 7480, reach: 45,
  line: [[21.1532663,105.4211553],[21.1539907,105.4199739],[21.1543376,105.4195029],[21.1548259,105.4187282],[21.1554759,105.4176981],[21.1555311,105.4175922],[21.1556084,105.4173215],[21.1557083,105.4167096],[21.1557575,105.416236],[21.1557825,105.4159994],[21.1558567,105.4152892],[21.1559325,105.4146877]],
  zone: [[6980, 7470, 4, 30], [6980, 7480, -30, -4]],
  pave: [[6988, 7012, 8, 13], [7032, 7064, 9.4, 13.6], [7068, 7086, 8.4, 16], [7132, 7222, 6, 9.8], [7240, 7282, 4, 11], [7290, 7314, 4, 10.6], [7350, 7357, 4, 11.6], [7402, 7424, 4, 11], [7437, 7461, 4, 7.6]],
  rows: [
    H(13, 7, 6989, 6996, 1, '#a89a86', ['m', '#7f7a72'], 'o', 'n', -1, 0), H(21, 11, 6987.5, 6993, 2, '#b8b6b0', 'f', 'd', 'w', -1, 0), H(14.5, 20, 7004, 7011.2, 2, '#ecece8', 'f', 'o', 'b', -1, ['s', '#4f8a64', 2]),
    H(14, 10, 7018.5, 7024.5, 1, '#8f8778', 'm', 'e', 'n', -1, 0, 1), H(14, 5, 7033, 7037.6, 1, '#cfc4b0', ['t', '#a84a3a'], ['g', '#4f78a8'], 'n', -1, 0), H(14, 5, 7037.9, 7043, 1, '#cfcabc', 'm', ['x', '#5f8f70'], 'n', -1, 0), H(20.5, 15, 7032.5, 7041, 1, '#d8d0bc', 't', 'h', 'n', -1, 0, 1),
    H(14.5, 5, 7043.4, 7048.6, 1, '#a8a49a', 'm', 'e', 'n', -1, 0), H(14, 5, 7048.9, 7052.2, 1, '#d8d0ba', 'f', ['x', '#d6cba8'], 'n', -1, 0), H(20.5, 14, 7045.6, 7051.8, 2, '#d8d2c4', 'g', 'd', 'b', -1, 0),
    H(15, 20, 7052.5, 7055.7, 3, '#ecece8', 'f', ['x', '#55585c'], 'b', -1, 0), H(14, 7, 7055.9, 7060, 1, '#c8322c', 'f', 'g', 'n', [5, 1, '#c8322c', '#fff'], 0), H(14, 5, 7060.2, 7063.4, 1, '#b8b2a4', 'm', 'x', 'n', -1, 0), H(23.5, 15, 7057, 7066, 2, '#d8d4c8', 'f', 'd', 'w', -1, 0, 1),
    H(17, 12, 7069.6, 7077, 2, '#cfcfca', 'f', 'd', 'b', -1, 0), H(17, 20, 7079, 7085, 1, '#ecece8', 'f', 'd', 'n', -1, 0), H(21, 20, 7107.6, 7113, 3, '#b4b2ac', 'f', 'd', 'b', -1, 0, { flank: 'p' }), H(20, 13, 7122, 7130, 2, '#ecece8', ['h', '#b0443a'], 'h', 'b', -1, 0),
    H(18, 12, 7133.6, 7139.8, 2, '#e4dcc8', ['g', '#a8443a'], 'd', 'b', -1, 0, { gab: [0, 2] }), H(14, 11, 7140.2, 7146, 2, '#f0f0ec', 'f', 'd', 'b', -1, 0), H(14, 20, 7153, 7161.6, 2, '#e8dcb8', ['g', '#8a5a40'], 'd', 'b', -1, 0),
    H(17, 17, 7164, 7171.6, 2, '#dcd8cc', ['g', '#a8443a'], 'd', 'w', -1, 0), H(12, 4, 7166.5, 7172.4, 1, '#b4aea0', 'm', 'e', 'n', -1, 0), H(13, 7, 7172.7, 7176.4, 1, '#cfc8b4', 'f', ['x', '#5f9070'], 'n', -1, 0), H(19, 15, 7174, 7181.6, 2, '#e8e0c4', 'g', 'd', 'b', -1, 0),
    H(10.6, 6, 7184.6, 7190, 1, '#b8b6b0', ['m', '#a8443a'], 'd', 'n', -1, 0), H(10, 8, 7191, 7196.6, 1, '#cfc4b0', 'm', 'o', 'n', -1, 0), H(10, 5, 7197, 7202.8, 1, '#e4d8b4', 'f', ['x', '#d8c9a0'], 'n', -1, 0), H(16, 18, 7197.6, 7203, 3, '#ecece8', 'g', 'd', 'b', -1, 0),
    H(13, 8, 7206.6, 7213, 1, '#d4d2ca', 'f', ['x', '#b4b6b4'], 'n', -1, 0), H(12, 4.5, 7213.3, 7217, 1, '#d4d2ca', 'f', ['x', '#b4b6b4'], 'n', -1, 0), H(17.5, 12, 7213.5, 7219, 3, '#ecece8', 'f', 'd', 'b', -1, 0), H(10, 7, 7217.3, 7221.6, 1, '#d8d0c0', 'f', 'o', 'n', [0, 1, '#c8322c', '#fff'], 0),
    H(10, 7, 7231.5, 7238.2, 1, '#cfcabc', 'm', ['x', '#4f8a64'], 'n', -1, 0),
    // stalls under trees, white house behind a grey wall, cream shop at the lane, scrap yard
    H(18, 8, 7242, 7250.4, 1, '#8f9a90', ['m', '#5f8070'], 's', 'n', -1, 0), H(18, 15, 7255, 7270, 1, '#cfc8b8', 't', 'h', 'n', -1, 0, 1), H(26, 11, 7279.5, 7291.5, 2, '#ecece8', 'f', 'd', 'b', -1, 0),
    H(13, 7, 7289.4, 7293, 1, '#ecece8', 'm', 'd', 'n', -1, 0), H(12, 12, 7293.4, 7303, 1, '#e4d89a', ['m', '#7f8a80'], ['g', '#4f8a64'], 'n', -1, 0), H(12, 6, 7303.2, 7306.4, 1, '#4f8a64', ['m', '#4f8a64'], 's', 'n', -1, 0),
    H(11, 11, 7307, 7312.2, 1, '#b0504a', 'm', 'o', 'n', -1, 0), H(26, 14, 7304.6, 7311, 3, '#f0f0ec', ['l', '#d8dadc'], 'd', 'w', -1, 0), H(11, 20, 7321, 7331, 1, '#a8766a', ['m', '#a04a3e'], 'e', 'n', -1, 0),
    H(20, 14, 7347, 7353.4, 3, '#e8dcb8', 'g', 'd', 'b', -1, 0), H(14, 20, 7357, 7363.8, 3, '#f0f0ec', ['g', '#b0403a'], 'd', 'b', -1, 0, { flank: 'n' }), H(12, 20, 7364.2, 7369.4, 3, '#ecece8', ['g', '#b0403a'], 'd', 'b', -1, 0),
    // restaurant with a long steel roof, garage, brown and white pair with gables, narrow white house, garage beside it
    H(12, 9, 7403, 7415.6, 1, '#4a4c50', ['m', '#5f6468'], 'o', 'n', [46, 1.1, '#1d1c1c', '#f0b82c'], ['p', '#5f6468', 3]), H(11.5, 9.5, 7416.6, 7422.6, 1, '#b8b8b4', 'm', ['c', '#4a3c34'], 'n', -1, 0),
    H(13, 18, 7437.6, 7442, 3, '#e8d0b0', ['g', '#b0603c'], ['c', '#6a4632'], ['b', '#ecece8'], -1, 0), H(13, 18, 7442.2, 7446.8, 3, '#dca880', ['g', '#b0603c'], ['a', '#c9ccca'], ['b', '#ecece8'], -1, 0),
    H(14, 20, 7449, 7453.6, 3, '#f4f4f0', 'f', 'd', 'b', -1, 0, { rail: 'bars' }), H(8, 6, 7454, 7460.4, 1, '#d8d6ce', 'f', 'e', 'n', -1, 0),
  ],
  known: [],
  boxes: [
    // white gate with an arch over its lane, blue tent and red table of the stall
    ...[6997, 7002.6].map(s => [s, 12.6, 0.35, 0.35, 0, 4.2, '#ecece8', 1]), [6999.8, 12.6, 3.2, 0.3, 4.2, 4.9, '#ecece8', 0], [6999.8, 12.6, 1.8, 0.28, 4.9, 5.4, '#e4e4e0', 0],
    ...fence('site', 7064, 7069, 14, { col: '#a83c38', h: 2 }), ...wall(7086, 7106, 24, 1.8, '#a9a59a', '#8a857a'), ...canopy(7263.6, 7274, 6.4, 10.4, '#8a9094', 2.7), ...wall(7284, 7288, 20, 2.1, '#a9a69c', '#8a857a'),
    ...gate(7350, 7356.4, 12, { post: '#f0f0ec', h: 2.9, leaf: '#e6e8ea', open: false }), [7353.2, 12, 3.6, 0.6, 2.9, 3.1, '#e8e8e4', 0], ...rails(7357.4, 7369, 9.4, { step: 5.8, gap: 1, post: '#d8d4c8', plinth: '#c4c0b4', h: 1.7 }),
    // sacks of scrap
    [7317, 8, 2.6, 1.4, 0, 1.1, '#5f8a74', 2], [7334, 8, 2.8, 1.3, 0, 1, '#6f9280', 2], [7324, 8.4, 2, 1, 0, 0.8, '#8a9a8c', 2],
    [7411, 7.6, 0.08, 0.08, 0, 3.4, '#8f9498', 1], [7411, 7.5, 1, 0.08, 1.5, 3.6, '#1d1c1c', 0], ...wall(7448.6, 7453.4, 9, 1.8, '#ecece8', '#d8d8d2'),
    // wall of the ditch on the right
    [7395, -5.8, 78, 0.15, 0, 0.5, '#a9a59a', 1],
  ],
  trees: { size: 1, rows: [one(6996, 9.6, 'xacu'), one(7004, 10.6, 'xacu'), one(7015, 13, 'xacu'), one(7028, 12, 'xacu'), one(7031, 15, 'xoai'), one(7088, 15, 'nhan'), one(7118, 17, 'xoai'), one(7120, 21, 'nhan'), one(7149, 14, 'xoai'), one(7150.6, 19, 'nhan'), one(7182.8, 14, 'nhan'), one(7204.6, 11, 'xacu'), one(7225, 12, 'xoai'), one(7229, 14, 'nhan'),
    one(7262, 14.6, 'nhan'), one(7264, 13, 'xoai'), one(7276, 12, 'xacu'), one(7291, 9, 'xacu'), one(7309, 8, 'xoai'), one(7319, 9.6, 'nhan'), one(7327, 8.4, 'nhan'), one(7335, 11, 'xoai'), [9, 3.4, 7337, 7348, 'bui'], one(7345, 11, 'nhan'), [9, 4, 7373, 7400, 'chuoi'], [13, 5, 7374, 7398, 'chuoi'],
    one(7426, 9.4, 'xacu'), one(7431, 13, 'nhan'), one(7440, 8.6, 'xoai'), one(7448, 10, 'nhan'), [-9, 5.5, 6990, 7050, 'nhan'], [-13, 6, 6992, 7050, 'tre']], gaps: [] },
  palms: [],
});
