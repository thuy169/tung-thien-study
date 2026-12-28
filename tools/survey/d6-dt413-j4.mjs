// ĐT413, metres 6110-6980 of the whole road (dot-6/tim-dt413.json): the old narrow road again: gardens hidden by trees at 6200-6300, a hamlet at 6346-6536, then open rice and maize fields to 6980.
// Both sides, noted by eye in Street View (Google car, May 2026; one place at 6198 May 2023), one place every 25 m in the hamlet, every 80 m in the fields; no picture is copied. Places from sight lines and footprints, good to about 3 m.
// All s here are metres of the WHOLE road; whole() at the end turns them into metres of this file. e = metres to the side of the MAPPED line, + = left (south-west), - = right.
// EMPTY on purpose: left 6110-6200, 6293-6345, 6387-6408, 6517-6980; right 6110-6458 (vegetables, reeds), 6537-6980.
// A last 1 = hidden by trees, the look is a guess: left 6201-6292 (all six), 6367, 6462; right 6479, 6528.
import { wall, fence, canopy } from '../survey-kit.mjs';
// light gates and railings: the pieces the game draws itself, not a box for every bar
const gate = (a, b, e, { post = '#e6d6a8', h = 2.7, leaf = '#2a2c30', open = true } = {}) => [...[a, b].map(s => [s, e, 0.3, 0.3, 0, h, post, 1]), ...(open ? [] : fence('gate', a + 0.3, b - 0.3, e, { h: h - 0.5, col: leaf }))];
const rails = (a, b, e, { post = '#e6d6a8', h = 2.1 } = {}) => fence('rail', a, b, e, { h, col: post });
const O = 6095.40, whole = (V) => { const m = (r, n) => r.map((v, i) => i < n ? +(v - O).toFixed(2) : v), t = (k, n) => (V[k] || []).map(r => m(r, n)); return { ...V, len: +(V.len - O).toFixed(2), zone: t('zone', 2), pave: t('pave', 2), clear: t('clear', 2), boxes: t('boxes', 1), rows: V.rows.map(r => ({ ...r, list: r.list.map(q => m(q, 2)) })), trees: { ...V.trees, rows: V.trees.rows.map(([e, st, a, b, k]) => [e, st, +(a - O).toFixed(2), +(b - O).toFixed(2), k]) } }; };
const H = (e, d, ...r) => ({ e, d, list: [r] }), one = (s, e, kind) => [e, 1, s + 1.25, s + 1.25, kind];
export default whole({
  name: 'Đường tỉnh 413', len: 6980, reach: 45,
  line: [[21.1480769,105.425525],[21.1485472,105.425284],[21.1488624,105.4250523],[21.1490088,105.4249022],[21.1497439,105.4241484],[21.1506051,105.4232654],[21.1508855,105.4229645],[21.1513059,105.4225143],[21.1517287,105.4222364],[21.1524961,105.4219618],[21.1525972,105.4218828],[21.1530245,105.4215495],[21.1532663,105.4211553],[21.1539907,105.4199739],[21.1543376,105.4195029]],
  zone: [[6112, 6345, 4, 30], [6345, 6540, 4, 28], [6540, 6978, 4, 40], [6112, 6978, -28, -4]],
  pave: [[6346, 6388, 6.4, 12], [6408, 6440, 6.4, 11], [6451, 6463, 6.6, 12], [6492, 6516, 6.6, 12.6]],
  rows: [
    // left, gardens
    H(16, 9, 6201, 6210, 1, '#d8cdb0', ['t', '#a04a3a'], 'h', 'n', -1, 0, 1), H(17, 10, 6220, 6231, 1, '#cfc8b8', ['m', '#8a6a5c'], 'h', 'n', -1, 0, 1), H(11.5, 5, 6245, 6251, 1, '#b8b2a4', 'm', 's', 'n', -1, 0, 1),
    H(18, 10, 6245, 6252, 2, '#dcd8cc', 'f', 'd', 'w', -1, 0, 1), H(18, 11, 6256.5, 6271, 1, '#d4c8a8', ['h', '#9a4a3c'], 'h', 'n', -1, 0, 1), H(22, 9, 6281, 6292, 1, '#d8d4c8', ['t', '#a04a3a'], 'h', 'n', -1, 0, 1),
    // left, hamlet
    H(13, 6, 6346.5, 6353, 1, '#a8aaa6', ['m', '#8a9094'], 'e', 'n', -1, 0), H(15, 9, 6354, 6358.6, 2, '#ecece8', ['h', '#b0443a'], 'd', 'b', -1, 0), H(16, 9, 6358.8, 6363, 3, '#e6dab4', 'f', 'd', 'b', -1, 0),
    H(13, 14, 6367, 6373, 1, '#b4aea0', 'm', 'd', 'n', -1, 0, 1), H(13, 16, 6373.3, 6385.8, 1, '#a9aaa4', ['m', '#8a9094'], 's', 'n', -1, 0),
    H(12, 6, 6409, 6412.6, 1, '#b8b0a0', 'm', ['x', '#a83c38'], 'n', -1, 0), H(12, 6, 6412.8, 6416.8, 1, '#9a968c', 'm', ['d', '#4f7a5c'], 'n', -1, 0), H(19, 8, 6410.5, 6418, 3, '#b8905c', ['r', '#8a5a44'], 'd', 'b', -1, 0, { top: 'bars' }),
    H(12, 12, 6417, 6420.7, 1, '#c4b8a8', ['m', '#a8443a'], ['a', '#7a5f94'], 'n', -1, 0), H(12, 12, 6420.9, 6425.6, 1, '#b4b2ac', 'f', 'd', 'n', -1, 0),
    H(12, 6, 6425.8, 6431.6, 1, '#cfcabc', 'm', ['a', '#4f8a64'], 'n', [0, 0.8, '#2f62b0', '#fff'], 0), H(18.5, 14, 6425.5, 6433.5, 3, '#ecece8', 'f', 'd', 'b', -1, 0), H(12, 8, 6431.8, 6435, 1, '#d8cfae', 'm', ['a', '#c9a84a'], 'n', -1, 0),
    H(11, 7, 6435.3, 6441, 2, '#9fc4a4', ['h', '#a8443a'], 'd', 'b', -1, 0), H(16, 16, 6445, 6450.4, 3, '#ecece8', 'f', 'd', 'b', -1, 0), H(13, 11, 6455, 6461, 1, '#4a4c4a', ['m', '#3a3c3a'], 'e', 'n', -1, 0),
    H(16, 10, 6462, 6471, 1, '#c9c2b4', 't', 'h', 'n', -1, 0, 1), H(12, 8, 6472, 6481.2, 1, '#8fb09a', ['m', '#7f8a86'], 's', 'n', -1, 0), H(14, 12, 6481.6, 6488, 2, '#b8b6b0', 'f', 'd', 'w', -1, 0),
    H(13, 4.5, 6493, 6499, 1, '#d0cabc', 'f', ['x', '#9a9d9f'], 'n', -1, 0), H(18, 12, 6497.4, 6502, 3, '#f0f0ec', 'f', 'd', ['g', '#5f7486'], -1, 0), H(16, 17, 6503, 6511.5, 3, '#a8b8c4', ['g', '#a8443a'], 'd', 'b', -1, 0, { gab: [0, 2] }),
    H(13, 5, 6512, 6516.2, 1, '#ecece8', 'f', 'g', 'n', -1, 0),
    // right
    H(-12, 18, 6459, 6466, 2, '#dcc9a4', ['h', '#7a4a3a'], 'd', 'b', -1, 0), H(-8.5, 5.5, 6478.4, 6486, 1, '#b4aea0', 'm', 'e', 'n', -1, 0, 1),
    H(-11, 13, 6487.2, 6508.6, 1, '#a9a8a2', ['m', '#8f9492'], 'n', 'n', -1, 0), H(-11, 15, 6509, 6528, 1, '#b4b2aa', ['m', '#a84a40'], 'n', 'n', -1, 0), H(-12, 9, 6528.6, 6536, 1, '#b8b2a4', 'm', 'd', 'n', -1, 0, 1),
  ],
  known: [],
  boxes: [
    ...gate(6443.8, 6450.6, 11.4, { post: '#a9a69c', leaf: '#5a5c60', open: false, h: 2.8 }), [6447.2, 11.4, 4, 0.9, 2.9, 3.05, '#2f3134', 0], ...fence('net', 6472, 6488, 9.6, { h: 1.6 }),
    ...gate(6503.6, 6507.2, 12.4, { post: '#c9ccd0', leaf: '#3a3c40', open: false }), ...gate(6507.8, 6511.4, 12.4, { post: '#c9ccd0', leaf: '#3a3c40', open: false }), [6507.5, 12.4, 4.6, 0.8, 2.9, 3.05, '#2f3134', 0],
    ...wall(6451.6, 6458.6, -9.4, 2.2, '#dcc9a4', '#a87a5c'), ...wall(6487, 6530, -8.4, 1.6, '#8f8c84', '#7a776f'), ...canopy(6467, 6476, -13, -9.6, '#8a8f8c', 2.6),
    // posts of the bean field
    ...[6812, 6824, 6836, 6848, 6860, 6872].map(s => [s, 14, 0.05, 0.05, 0, 1.8, '#a89a80', 0]),
  ],
  trees: { size: 1, rows: [[8.4, 4.2, 6110, 6186, 'keo'], [12, 5, 6112, 6198, 'tre'], [9, 5.4, 6202, 6300, 'xoai'], [12.6, 7, 6212, 6298, 'nhan'], [-8, 9, 6114, 6196, 'keo'], [-9, 26, 6210, 6400, 'nhan'], one(6262, -10, 'chuoi'), one(6266, -12, 'chuoi'), one(6330, -10, 'chuoi'),
    one(6312, 11, 'chuoi'), one(6362, 9.6, 'xacu'), one(6369, 9.8, 'xoai'), one(6380, 9.6, 'xacu'), one(6405, 10.4, 'chuoi'), one(6407, 13, 'chuoi'), one(6419, 9, 'xoai'), one(6432, 9, 'xoai'), one(6464, 9.6, 'nhan'), one(6469, 10.4, 'xoai'),
    one(6456, -11.6, 'xacu'), one(6472, -15, 'xoai'), one(6483, -6, 'bui'), [-6.6, 3.2, 6490, 6530, 'bui'], [10, 4.5, 6660, 6700, 'chuoi'], [-9, 5, 6900, 6930, 'nhan'], [-13, 6, 6898, 6932, 'xoai'], one(6600, -9, 'keo'), one(6750, 11, 'nhan')], gaps: [] },
  palms: [],
});
