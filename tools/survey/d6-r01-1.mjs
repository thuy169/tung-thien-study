// Đường Tản Lĩnh - Yên Bài, metres 57-560 of the whole road (dot-6/tim-r01.json, 0 = the junction with ĐT414 and Đá Bạc). Both sides, noted by eye in Street View (Google car, May 2026),
// one place every 25-40 m; no picture is copied. Places from the footprints of 2024 and sight lines, good to about 3 m. All s are metres of the WHOLE road (whole() turns them into metres of this file); + = left (north-east), - = right.
// Left: low shed behind pots 57, bare house of three storeys 70-91, white wall and sheds to 127, bakery 139; earth plot with young trees; low house with a red sheet roof 208, thicket, garden gates and sheds 266-300, long grey sheet front 331, hedges; gate with a small tiled roof 422, bougainvillea 440, motorbike workshop 472, trees.
// Right: car service 58, low shops to 123, lane 130, low shops 137-162; fence with orange pillars; eatery 200, blue and white boards 222, low house 257, shops 266-299; eatery 343, nursery beds and a red building set back 384; concrete yard 412-440 with a tall palm, garden, low house 500 behind its wall, dark blue sheet hall 518, log pile 555.
// EMPTY on purpose: left 175-207, 231-266 at the road, 374-396, 422-470; right 163-198, 207-250, 364-383 (beds), 411-434, 460-490. Left of s 57 and the petrol station stay as they were. A last 1 = mostly hidden, the look is a guess.
import { wall, fence, ironGate } from '../survey-kit.mjs';
const O = 0.0, whole = (V) => { const m = (r, n) => r.map((v, i) => i < n ? +(v - O).toFixed(2) : v), t = (k, n) => (V[k] || []).map(r => m(r, n)); return { ...V, len: +(V.len - O).toFixed(2), zone: t('zone', 2), drop: t('drop', 2), pave: t('pave', 2), clear: t('clear', 2), known: t('known', 1), boxes: t('boxes', 1), rows: V.rows.map(r => ({ ...r, list: r.list.map(h => m(h, 2)) })), trees: { ...V.trees, rows: V.trees.rows.map(([e, st, a, b, k]) => [e, st, +(a - O).toFixed(2), +(b - O).toFixed(2), k]) } }; };
// L / R(s0, s1, near, far, house…) = one house left / right, near and far = metres of its front and back from the middle of the road; one = one tree
const L = (a, b, n, f, ...h) => ({ e: n, d: +(f - n).toFixed(1), list: [[a, b, ...h]] }), R = (a, b, n, f, ...h) => ({ e: -n, d: +(f - n).toFixed(1), list: [[a, b, ...h]] }), one = (s, e, kind) => [e, 1, s + 1.25, s + 1.25, kind], AW = (c, d = 2.6) => ['p', c, d], board = (s, e, l, y0, y1, c) => [[s, e, l, 0.05, y0, y1, c, 0], [s - l + 0.1, e, 0.05, 0.05, 0, y0, '#8f9498', 0], [s + l - 0.1, e, 0.05, 0.05, 0, y0, '#8f9498', 0]];
export default whole({
  name: 'Tản Lĩnh - Yên Bài', len: 560, reach: 45,
  line: [[21.105497,105.424162],[21.105387,105.424059],[21.105202,105.42399],[21.104838,105.423883],[21.104656,105.423829],[21.104388,105.423835],[21.104056,105.423979],[21.103466,105.424462],[21.102685,105.425192],[21.102218,105.425502],[21.102111,105.425592],[21.102004,105.425682],[21.101847,105.425926],[21.101795,105.426076],[21.101764,105.426222],[21.101464,105.427316]],
  zone: [[62, 560, 4, 34], [60, 560, -36, -4]],
  drop: [],
  pave: [[57, 127, 4.6, 7], [136, 160, 4.6, 7], [329, 349, 4.6, 7.6], [470, 490, 4.6, 8], [60, 126, -9, -4.6], [134, 163, -8.6, -4.6], [266, 300, -9, -4.6], [340, 358, -11.6, -4.6], [411, 436, -15, -4.6], [517, 551, -15.6, -4.6]],
  rows: [
    L(139, 149, 7.4, 16, 1, '#c9b8a4', 'm', 'o', 'n', ['BÁNH SINH NHẬT', 1.3, '#7a2f26', '#ffe9c0'], 0, 0, { room: 'bakery' }),
    L(162.5, 174, 8, 18, 1, '#d2c8b4', ['m', '#9a5148'], 'h', 'n', -1, 0, 1),
    L(209, 230, 11, 21, 1, '#a9b8a8', ['m', '#b0463c'], 'h', 'n', -1, 0),
    L(241.5, 250, 17, 26, 1, '#cfc6b4', ['t', '#a0503e'], 'h', 'n', -1, 0, 1), L(258, 266, 18, 26, 1, '#c9c0ae', 'm', 'h', 'n', -1, 0, 1),
    L(278.4, 283, 8, 14.5, 1, '#b8ae9c', ['m', '#8f7a68'], 's', 'n', -1, 0), L(288, 294, 8, 12.5, 1, '#c2b8a4', ['b', '#a8a296'], ['d', '#6a5a48'], 'n', -1, 0), L(290.5, 299, 14, 27, 1, '#cfc4ae', ['t', '#a3553f'], 'h', 'n', -1, 0, 1),
    L(301, 311.6, 8.4, 20, 1, '#c9beaa', ['t', '#9a5040'], 'h', 'n', -1, 0, 1), L(312.4, 323, 8.6, 19, 1, '#bfb6a6', ['m', '#8a6a5c'], 's', 'n', -1, 0, 1), L(324, 330, 20, 33, 2, '#d8d2c4', 't', 'd', 'w', -1, 0, 1),
    L(330.6, 340.8, 7.8, 13.8, 1, '#a4aaac', ['m', '#a8443a'], 'g', 'n', -1, 0, 0, { flank: 's' }), L(331, 340, 17.6, 26, 2, '#a9c4da', 'f', 'd', ['b', '#e8ecee'], -1, 0), L(341.4, 348.6, 9, 16.5, 1, '#9fa6a8', ['m', '#a8443a'], ['f', '#8f9698'], 'n', -1, 0, 0, { flank: 's' }),
    L(354, 358.4, 9, 14.5, 1, '#c4baa8', 'm', 'd', 'n', -1, 0, 1), L(365.2, 373, 9, 16, 1, '#cbc2b0', ['t', '#9c5242'], 'h', 'n', -1, 0, 1), L(398.6, 406.6, 11, 20.5, 1, '#cfc7b6', ['t', '#a45442'], 'h', 'n', -1, 0, 1),
    L(454, 470.6, 17.4, 25, 1, '#c8bfac', ['t', '#97503f'], 'h', 'n', -1, 0, 1),
    // motorbike workshop under a tree
    L(472, 486, 8.4, 14, 1, '#a89f90', ['m', '#8a8f8e'], 'e', 'n', ['SỬA XE MÁY', 0.8, '#c8302a', '#fff0c0'], AW('#8f9492', 2.4), 0, { room: 'garage' }),
    L(497, 509.4, 11, 22, 1, '#d2c8b2', ['t', '#a0513f'], 'h', 'n', -1, 0, 1), L(511.4, 520.6, 11, 18, 1, '#c6bca8', 'm', 'h', 'n', -1, 0, 1),
    // right
    R(59, 72.6, 11, 20, 1, '#c6c8c4', ['m', '#7f8a86'], 'e', 'n', ['LỐP XE · ẮC QUY', 1.3, '#2f7a50', '#f0f2ee'], 0, 0, { room: 'garage' }),
    R(73.2, 79.6, 10, 22, 1, '#cfc2ac', ['m', '#a04a3e'], 'o', 'n', ['TẠP HÓA THANH HÀ', 0.9, '#d88aa4', '#8a1f3a'], AW('#3f8a5a', 2.6)), R(81, 87.4, 10, 18, 1, '#c8bca6', ['t', '#a84a3c'], 'o', 'n', ['QUÁN ĂN', 0.9, '#e0b52e', '#a8281f'], AW('#4a8a60', 2.4)),
    R(88, 93, 8.4, 18.5, 1, '#d2c6b0', ['t', '#a84a3c'], ['a', '#8f8a7c'], 'n', -1, 0), R(93.4, 100, 9, 26, 2, '#d9d2c2', ['t', '#a8483a'], ['a', '#7f8688'], ['b', '#b8b0a0'], -1, 0),
    R(100.4, 103, 9, 24, 1, '#c9c2b2', 'm', ['x', '#a8a89f'], 'n', -1, 0), R(105, 122.6, 14, 26, 1, '#c8584a', ['m', '#9f463c'], 'o', 'n', ['CƠM BÌNH DÂN', 0.9, '#c8322c', '#fff4e0'], AW('#e6e2d8', 3)),
    R(137, 144.6, 11.4, 22, 1, '#cfc6b6', 'm', 'o', 'n', ['TẠP HÓA THANH HÀ', 0.9, '#c8302a', '#ffffff'], AW('#8a8f8c', 2.6)), R(145, 150.6, 9.4, 24, 1, '#d4ccbe', 'm', ['a', '#9a9c96'], 'n', ['ĐIỆN NƯỚC DÂN DỤNG', 0.8, '#e6e4de', '#b3261e'], 0), R(151, 162, 8.8, 22, 1, '#cbbfaa', ['m', '#a0493d'], 'o', 'n', ['QUÁN NƯỚC', 0.9, '#c8322c', '#fff0c0'], AW('#b0483c', 2.6)),
    R(200, 206.4, 11, 25, 1, '#cbb890', ['t', '#a34c3c'], 'o', 'n', ['BÚN · PHỞ · CHÁO', 1.1, '#e6b82e', '#b3261e'], AW('#a8483c', 2.6), 0, { room: 'eatery' }), R(206.8, 214.6, 11.4, 17, 1, '#c4b498', ['m', '#8f5a48'], 'o', 'n', ['QUÁN ĂN', 0.9, '#c8302a', '#ffe25a'], AW('#8a8f8c', 2.4), 0, { room: 'eatery' }),
    R(239.6, 245.4, 19, 31, 1, '#cfc6b4', ['t', '#9c5040'], 'h', 'n', -1, 0, 1), R(246, 251, 19, 30, 1, '#c9c0ae', 'm', 'h', 'n', -1, 0, 1),
    R(256.4, 264.4, 13.4, 22, 1, '#b8bab4', ['b', '#9a9c98'], 'h', 'n', -1, 0),
    R(266, 274.4, 9.6, 15, 1, '#cbbfa6', ['m', '#8f5548'], 'o', 'n', ['ĐẠI LÝ TẠP HÓA', 0.9, '#e2a82c', '#a8281f'], AW('#9a9f9c', 2.2)), R(275, 283.6, 9.6, 15, 1, '#d0c4ac', ['m', '#9a5044'], 'o', 'n', ['PHỤ TÙNG MÁY', 0.9, '#e07a2c', '#ffffff'], AW('#9a9f9c', 2.2)),
    R(276.4, 284.6, 17, 32, 3, '#dfd6c2', ['g', '#a8463a'], 'd', ['b', '#b88a68'], -1, 0), R(285.4, 292.6, 17, 32, 2, '#d2cabb', 'f', 'd', 'w', -1, 0, 1), R(286, 299.4, 10, 16, 1, '#e4e4de', 'f', ['a', '#e2e2dc'], 'n', ['NHÔM KÍNH', 1, '#e8e6de', '#2f7a4a'], 0),
    R(300, 307.6, 16.6, 24.6, 1, '#cdc4b2', ['t', '#9f5040'], 'h', 'n', -1, 0, 1), R(309, 320, 25, 35, 1, '#c6bdaa', ['t', '#9a4f40'], 'h', 'n', -1, 0, 1), R(327, 340.6, 20, 33, 2, '#d3cab8', 't', 'd', 'w', -1, 0, 1),
    R(343, 356.6, 12, 21, 1, '#d6c49c', ['t', '#a54c3c'], 'o', 'n', ['QUÁN ĂN', 1.1, '#c8302a', '#fff4e0'], AW('#a8483c', 2.6), 0, { room: 'eatery' }), R(357.4, 363, 27, 36, 1, '#c8bfac', 't', 'h', 'n', -1, 0, 1),
    R(385, 403, 25.6, 36, 1, '#b0463a', ['m', '#8f3f36'], 'g', 'n', ['CÂY CẢNH', 1.2, '#ecebe4', '#a8281f'], 0),
    R(435.6, 445, 17, 26, 1, '#c9c2b2', ['m', '#8a8f8c'], 'h', 'n', -1, 0, 1), R(452.4, 459, 19.6, 28.6, 1, '#cdc4b0', ['t', '#9c5040'], 'h', 'n', -1, 0, 1),
    R(500, 510, 19.4, 28, 1, '#d2c6ac', ['t', '#a84a3a'], 'h', 'n', -1, 0),
    R(518.6, 535.8, 16.4, 26, 1, '#3f5a86', ['m', '#a8403a'], 'e', 'n', ['VẬT LIỆU XÂY DỰNG', 1.8, '#2f4f94', '#f4e8d0'], 0, 0, { flank: 's' }), R(536.4, 548, 17, 25, 1, '#486490', ['m', '#a8403a'], ['x', '#5a7298'], 'n', ['TÔN · SẮT THÉP', 1.6, '#b3302a', '#ffffff'], 0, 0, { flank: 's' }), R(549, 557, 18.4, 25, 1, '#9f9a8e', ['m', '#7f8482'], 'e', 'n', -1, 0),
  ],
  known: [[62, 1, 1, '#b8b0a0', 'm', ['x', '#9aa0a0'], 'n', -1, 0], [74, 1, 3, '#c9c4ba', 'f', ['x', '#8f9698'], ['w', '#7f8488'], ['GAS · MÁY LỌC NƯỚC', 1.2, '#e07a2c', '#1f3f9a'], 0], [82, 1, 3, '#b9b5ab', 'f', ['a', '#9a9f9c'], 'n', -1, 0], [103, 1, 1, '#e4e3dd', 'm', 'n', 'n', -1, 0], [112, 1, 1, '#a9aca6', 'm', ['a', '#7f8a84'], 'n', -1, 0], [118, 1, 1, '#a3aaa2', 'm', ['a', '#5f8068'], 'n', -1, 0], [124, 1, 1, '#b2aea4', 'm', ['a', '#6f8a78'], 'n', -1, 0]],
  boxes: [
    // cream gate, two tall poles of concrete
    ...ironGate(153.4, 157.6, 7.6, { col: '#d8caa4', h: 2.3 }), ...wall(157.6, 161, 7.6, 1.6, '#d8caa4', '#b4a88c'), [150.8, 6.4, 0.16, 0.16, 0, 10.5, '#a4a49e', 1], [160.6, 6.4, 0.16, 0.16, 0, 10.5, '#a4a49e', 1],
    // right: fence with orange pillars and white panels
    ...fence('rail', 165, 197, -7.4, { h: 1.7, col: '#e4e4de' }), ...[165, 171.4, 177.8, 184.2, 190.6, 197].map(s => [s, -7.4, 0.2, 0.2, 0, 2, '#d8803a', 1]),
    // left: grey wall with the gate of the low house
    ...fence('blocks', 206.6, 216, 7.8, { h: 1.6, col: '#a9aaa4' }), ...ironGate(216, 219.6, 7.8, { col: '#4a5a54', h: 2 }), ...fence('blocks', 219.6, 250, 7.8, { h: 1.6, col: '#a4a59f' }),
    // right: fence of blue and white boards, red box sign, low wall with an iron gate
    ...[223, 225.6, 228.2, 230.8, 233.4].map((s, i) => [s, -8, 1.25, 0.05, 0.3, 1.9, i % 2 ? '#e4e8ea' : '#3f6fb0', 1]), ...board(236.4, -6.8, 0.8, 2.4, 3.6, '#c2302a'),
    ...fence('blocks', 252, 256.6, -9.4, { h: 1.5, col: '#b2b3ac' }), ...ironGate(256.6, 260, -9.4, { col: '#5a5f62', h: 2.1 }), ...fence('blocks', 260, 264.8, -9.4, { h: 1.5, col: '#b2b3ac' }),
    // left: garden fences and old gates
    ...fence('net', 264, 270, 7.2, { h: 1.4 }), ...ironGate(270, 273.4, 7.2, { col: '#7a6a58', h: 2 }), ...fence('blocks', 273.4, 277.6, 7.2, { h: 1.4, col: '#a8a294' }), ...ironGate(284, 287.4, 7.4, { col: '#5f6a60', h: 2 }), ...fence('bricks', 294.6, 300, 7.4, { h: 1.3, col: '#a07a64' }),
    // green steel frame of the sign over the white shop
    [281.4, -9.2, 0.08, 0.08, 0, 5, '#3a8050', 1], [299.6, -9.2, 0.08, 0.08, 0, 5, '#3a8050', 1], [290.5, -9.2, 9.2, 0.05, 4.86, 5, '#3a8050', 0], [290.5, -9.2, 9.2, 0.05, 3.7, 3.84, '#3a8050', 0],
    ...fence('blocks', 360, 396, 7.6, { h: 1.3, col: '#a6a194' }),
    // nursery beds, wall with yellow and white boards
    ...[367, 371.6, 376.2, 380.8].flatMap(s => [[s, -10, 1.7, 2.6, 0, 0.28, '#6a5440', 1], [s, -10, 1.5, 2.4, 0.28, 0.62, '#5f8a42', 2]]), [402.6, -7.6, 2.4, 0.06, 0.4, 1.9, '#e2b83a', 1], [407.6, -7.6, 2.4, 0.06, 0.4, 1.9, '#e6e6e0', 1],
    // left: gate with a small tiled roof on cream pillars, fence under bougainvillea
    [424, 7.8, 0.35, 0.35, 0, 3, '#dccfa8', 1], [430, 7.8, 0.35, 0.35, 0, 3, '#dccfa8', 1], [427, 7.8, 3.9, 0.9, 3, 3.2, '#7f827e', 0], [427, 7.8, 3.4, 0.45, 3.2, 3.55, '#6f726e', 0], ...ironGate(424.4, 429.6, 7.8, { col: '#5a5048', h: 2.2 }), ...wall(430.6, 440, 7.8, 1.6, '#d6c89f', '#b4a88c'),
    ...fence('rail', 440, 464, 7.4, { h: 1.5, col: '#d9d4c4' }), ...fence('vine', 440, 464, 7.4, { h: 1.6 }),
    // right: dark board with yellow words, garden wall of the low house
    ...board(455, -6.8, 1.6, 1.6, 2.8, '#3a3a34'), [455, -6.73, 1.2, 0.02, 2, 2.4, '#e0b83a', 0],
    ...wall(486, 499, -8.6, 1.5, '#cfc4a6', '#b4a88c'), ...ironGate(499, 503, -8.6, { col: '#6a4a3c', h: 2.2 }), ...wall(503, 514.6, -8.6, 1.5, '#cfc4a6', '#b4a88c'),
    ...ironGate(488.4, 492.4, 7.8, { col: '#d9cfae', h: 2.2 }), ...wall(492.4, 505, 7.8, 1.7, '#d6cba9', '#b4a88c'),
    ...fence('blocks', 545, 551, 7.6, { h: 1.5, col: '#a8a498' }), ...ironGate(551, 555, 7.6, { col: '#6a6f6a', h: 2.1 }), ...fence('blocks', 555, 560, 7.6, { h: 1.5, col: '#a8a498' }),
    // log pile
    [557.6, -10.4, 1.9, 1.4, 0, 0.9, '#7a5a40', 2], [557.6, -10.4, 1.5, 1.2, 0.9, 1.4, '#8a6a4c', 2],
  ],
  trees: { size: 1, gaps: [], rows: [one(94, 5.8, 'xoai'), one(116, -10.4, 'bang'), one(108, -10.6, 'nhan'), one(141, -7.6, 'bang'), one(180, -9.4, 'xacu'), [8.6, 6, 178, 204, 'keo'], [15, 8, 180, 204, 'keo'], one(218, -10, 'xoai'), one(235, -10.4, 'nhan'), one(238, -8.4, 'cau'), one(243, -9, 'cauvua'), one(248, -8.6, 'cau'), [-11.4, 4, 237, 251, 'bui'], [9.4, 4.6, 233, 263, 'nhan'], [13.4, 5.6, 234, 256, 'keo'], one(268, 10, 'xoai'), one(275, 10.6, 'nhan'), one(296, 9.6, 'mit'), one(304, -10.4, 'xoai'), one(312, -11, 'nhan'), [-14, 7, 311, 338, 'nhan'], one(351, 9.8, 'nhan'), [10.4, 7, 376, 396, 'xoai'], [14, 8, 377, 396, 'nhan'], one(361, 10, 'mit'), one(402, -10.6, 'xacu'), one(425, -8.4, 'cauvua'), one(412, 9.6, 'xoai'), one(418, 9.4, 'nhan'), one(478, 6.6, 'bang'), [-11, 7, 442, 482, 'nhan'], one(446, -8.4, 'cau'), one(449, -8.2, 'cau'), one(464, -8.6, 'dudu'), one(470, -8.6, 'chuoi'), one(489, -11, 'cauvua'), one(496, -12, 'cauvua'), one(513, -12, 'cauvua'), [8.4, 5, 523, 543, 'keo'], [13.6, 6, 524, 543, 'nhan'], [10.4, 5, 547, 554, 'nhan']] },
  palms: [],
});
