// ĐT413, metres 7690-7914 of the whole road (dot-6/tim-dt413.json): the shops of the little town as far as the bend. Both sides, noted by eye in Street View (Google car, May 2026), one place every 25 m;
// no picture is copied. Places from sight lines and footprints, good to about 3 m.
// All s here are metres of the WHOLE road; whole() at the end turns them into metres of this file. e = metres to the side of the MAPPED line, + = left (south-west), - = right (north-east).
// Left: motorbike shop, dress shop, drinks and supermarket, blue pharmacy, petrol station 7754-7774 (only its low white and blue house is written; canopy and pumps are NOT, see the report), cream kiosk, market stall, lane 7813, shops.
// Right: junk and household shops under trees, café, a side street at 7783, then a row of low shops with houses behind.
// EMPTY on purpose: left 7702-7709 (trees, lane), 7752-7779 (forecourt), 7788-7805, 7813-7821 (lane); right 7747-7754 only a sign wall under trees, 7783-7796 (side street).
import { wall, fence, canopy } from '../survey-kit.mjs';
// light gates and railings: the pieces the game draws itself, not a box for every bar
const gate = (a, b, e, { post = '#e6d6a8', h = 2.7, leaf = '#2a2c30', open = true } = {}) => [...[a, b].map(s => [s, e, 0.3, 0.3, 0, h, post, 1]), ...(open ? [] : fence('gate', a + 0.3, b - 0.3, e, { h: h - 0.5, col: leaf }))];
const rails = (a, b, e, { post = '#e6d6a8', h = 2.1 } = {}) => fence('rail', a, b, e, { h, col: post });
const O = 7670.13, whole = (V) => { const m = (r, n) => r.map((v, i) => i < n ? +(v - O).toFixed(2) : v), t = (k, n) => (V[k] || []).map(r => m(r, n)); return { ...V, len: +(V.len - O).toFixed(2), zone: t('zone', 2), pave: t('pave', 2), clear: t('clear', 2), boxes: t('boxes', 1), rows: V.rows.map(r => ({ ...r, list: r.list.map(q => m(q, 2)) })), trees: { ...V.trees, rows: V.trees.rows.map(([e, st, a, b, k]) => [e, st, +(a - O).toFixed(2), +(b - O).toFixed(2), k]) } }; };
const H = (e, d, ...r) => ({ e, d, list: [r] }), one = (s, e, kind) => [e, 1, s + 1.25, s + 1.25, kind];
export default whole({
  name: 'Đường tỉnh 413', len: 7914, reach: 45,
  line: [[21.1563224,105.4141041],[21.1564825,105.4140003],[21.1567051,105.4138425],[21.1568176,105.4137375],[21.1570039,105.4135265],[21.1571005,105.4134117],[21.157232,105.4131613],[21.1574706,105.4127358],[21.1576676,105.4123119],[21.1569953,105.4116067],[21.156256,105.4108998]],
  zone: [[7692, 7900, 6, 30], [7692, 7780, -24, -3.4], [7796, 7913, -26, -4]],
  pave: [[7696, 7780, -7.4, -3], [7696, 7752, 8, 14], [7752, 7776, 8, 17], [7776, 7810, 8, 13], [7822, 7856, 5.8, 10.8], [7856, 7900, 4.4, 8.8], [7796, 7856, -7.4, -1.6], [7856, 7912, -7.8, -4]],
  rows: [
    // left
    H(16, 5, 7694, 7702, 1, '#e2dccb', 'm', 'o', 'n', [53, 0.8, '#1f4f8a', '#fff'], 0), H(21.5, 6, 7694, 7701, 2, '#e8e8e4', 'g', 'd', 'w', -1, 0),
    H(15, 10, 7710, 7719, 1, '#ecece8', 'm', ['c', '#5a5c60'], 'n', [47, 1.5, '#e8f0ee', '#c8322c'], 0), H(15, 9, 7719.4, 7725.4, 1, '#e8e4d8', 'g', 'o', 'n', [6, 1.1, '#1d1c1c', '#e8c87a'], 0),
    H(14, 11, 7726, 7733, 1, '#c8322c', 'f', 'o', 'n', [10, 1.9, '#c8262c', '#fff'], ['s', '#c8322c', 1.6]), H(14, 11, 7733.2, 7740, 1, '#ecece8', 'f', 'o', 'n', [52, 1.6, '#f2f2ee', '#b8302a'], ['s', '#e0c83c', 1.4]),
    H(17, 14, 7741, 7751, 2, '#2a4fa8', 'f', 'g', ['p', '#23489c'], [3, 1.3, '#23489c', '#fff'], 0, { flank: ['n', '#2a4fa8'] }),
    H(23, 4.6, 7756.4, 7767.6, 1, '#ecece8', 'f', ['g', '#2a5aa8'], 'n', -1, 0),
    H(15, 6, 7780.6, 7787, 1, '#e6dcc0', 'f', ['g', '#8a7a5a'], 'n', [23, 0.7, '#dc7a2c', '#fff'], 0),
    H(15, 7, 7806, 7812, 1, '#b8a890', ['m', '#4f8a5c'], 'e', 'n', -1, ['s', '#4f8a5c', 1.6]),
    H(12, 8, 7822, 7832.4, 1, '#c4b8a4', 'm', 'o', 'n', [41, 1, '#2f5fae', '#fff'], ['s', '#3f6fb0', 1.8]), H(11.5, 8, 7833, 7837.2, 1, '#c9c2b2', 'm', ['x', '#7f8a86'], 'n', -1, 0),
    H(11, 9, 7838, 7846, 1, '#a8703c', ['m', '#6a5a4a'], 'o', 'n', [36, 0.8, '#6a4632', '#ecd8a8'], 0), H(25, 14, 7836.4, 7840.6, 3, '#ecece8', ['g', '#a8443a'], 'd', ['b', '#4f78a8'], -1, 0), H(25, 14, 7840.8, 7845, 3, '#ecece8', ['g', '#a8443a'], 'd', ['b', '#4f78a8'], -1, 0),
    H(11, 14, 7847, 7856, 2, '#c9ccce', 'f', 'g', ['p', '#5a5c60'], -1, 0, { flank: ['p', '#a83c38'] }),
    H(9, 10, 7857, 7866, 1, '#dcd8cc', 'm', 'o', 'n', [12, 1.4, '#2f9a4c', '#f0e04a'], 0),
    H(17, 14, 7862, 7867.6, 2, '#ecece8', ['g', '#5a5c60'], 'd', 'b', -1, 0), H(17, 14, 7867.8, 7873.6, 2, '#ecece8', ['g', '#5a5c60'], 'd', 'b', -1, 0), H(9, 6, 7870.6, 7874.4, 1, '#d8d8d2', 'f', ['g', '#4f8a64'], 'n', [5, 1.3, '#d0262c', '#fff'], 0),
    H(9, 6, 7874.6, 7878, 1, '#cfd8b8', 'm', 'o', 'n', [56, 0.9, '#7ab83c', '#f8f060'], 0), H(9, 6, 7878.3, 7884, 1, '#b8b2a4', 'm', ['x', '#9a9d9c'], 'n', -1, 0), H(18, 12, 7877, 7883.4, 2, '#b4cbe0', ['g', '#5f7486'], 'd', 'b', -1, 0), H(18, 12, 7883.8, 7889.4, 2, '#ecece8', ['g', '#5a5c60'], 'd', 'b', -1, 0),
    H(10, 8, 7887, 7901, 1, '#7a5a44', ['m', '#8a3a34'], 'o', 'n', -1, ['s', '#a83430', 2]), H(24, 9, 7890, 7898, 3, '#e4bfa4', ['h', '#a84a3a'], 'd', ['b', '#ecdcc8'], -1, 0, { rail: 'posts' }),
    // right
    H(-8, 16, 7696.5, 7704, 1, '#c4c89a', 'm', 'o', 'n', [39, 0.8, '#ecece8', '#c8322c'], ['s', '#e4e4de', 1.6]), H(-8, 18, 7704.3, 7712.2, 1, '#8fc05a', 'm', 'o', 'n', [59, 1.3, '#2a5aa8', '#fff'], 0), H(-7.4, 15, 7712.6, 7720, 1, '#a9a49a', 'm', 'e', 'n', -1, 0),
    H(-8, 5, 7720.4, 7726, 1, '#b8b0a0', 'm', 'e', 'n', [54, 0.8, '#e8c4c4', '#a8302a'], 0), H(-8, 6, 7726.5, 7733.4, 1, '#8a8a82', 'b', 'a', 'n', -1, 0), H(-8.6, 6, 7735, 7740.6, 1, '#cfcabc', 'f', ['x', '#8f8c86'], 'n', [28, 1, '#1d1c1c', '#e8a83c'], 0), H(-8.6, 6, 7741, 7746.4, 1, '#e4d8bc', 'f', ['x', '#cbb48c'], 'n', -1, 0),
    H(-15.4, 14, 7737, 7743.4, 2, '#a4c48a', 'f', 'd', 'w', -1, 0), H(-11, 15, 7756, 7764.8, 1, '#4a5a6a', 'f', ['g', '#4a3c34'], 'n', [2, 1.6, '#2a4fa8', '#fff'], 0), H(-8, 6, 7765.2, 7769, 1, '#cfc4a8', 'm', ['d', '#3a2f28'], 'n', -1, 0), H(-16, 9, 7765.2, 7769.4, 2, '#b4b8b8', 'f', 'd', 'b', -1, 0),
    H(-8, 7, 7769.3, 7774.6, 1, '#d8c490', ['m', '#8a6a4a'], ['x', '#cdb060'], 'n', -1, 0), H(-7.6, 6, 7775, 7780.4, 1, '#8a6a50', ['m', '#6f4a3a'], 'e', 'n', -1, 0),
    H(-7.6, 14, 7797.4, 7805.8, 1, '#c98a7a', ['m', '#8f9492'], 'o', 'n', [0, 0.9, '#a8302c', '#fff'], 0), H(-7.6, 10, 7806, 7816.4, 1, '#d8b8a8', ['m', '#8f9492'], 'o', 'n', -1, 0), H(-8, 9, 7817, 7825, 1, '#a9b8a8', ['m', '#4f7a68'], 'o', 'n', [8, 0.8, '#ecece8', '#c8322c'], 0),
    H(-7.6, 4, 7825.4, 7832.8, 1, '#5f8a74', ['m', '#4f7a68'], ['f', '#6f9a80'], 'n', -1, 0), H(-12, 8, 7826.4, 7831.6, 2, '#d8cba8', ['f', '#c4b48c'], 'd', ['c', '#e8dcc0'], -1, 0),
    H(-8, 7, 7833.4, 7842.6, 1, '#b4b2aa', ['m', '#5f8074'], ['a', '#6f7a78'], 'n', -1, 0), H(-16, 10, 7833.6, 7843, 2, '#7f9a88', ['h', '#5f6a64'], 'd', ['b', '#a8b8a8'], -1, 0),
    H(-8, 8, 7843.2, 7851.4, 1, '#4a5a4c', ['m', '#5f6a64'], ['f', '#4a5f50'], 'n', -1, 0), H(-18, 12, 7850, 7862, 2, '#d08a74', ['h', '#a8543f'], 'd', ['b', '#e4b8a4'], -1, 0, { rail: 'posts' }),
    H(-8, 8, 7853, 7861.8, 1, '#a9a490', 'm', 'o', 'n', [12, 1.3, '#2f9a4c', '#f0e04a'], 0), H(-8, 8, 7862.2, 7866, 1, '#3f5f94', 'm', 'o', 'n', [63, 1, '#2a4fa0', '#fff'], 0), H(-8, 8, 7866.4, 7873, 1, '#8a9a7c', 'm', 'o', 'n', [59, 1.1, '#3f8a4c', '#e84a3c'], 0),
    H(-18.4, 9, 7862.4, 7866.8, 2, '#b87a5c', 'g', 'd', 'b', -1, 0), H(-18.4, 9, 7867.2, 7871.6, 2, '#b87a5c', 'g', 'd', 'b', -1, 0),
    // the big pink shop
    H(-9, 16, 7873.6, 7885.6, 2, '#d8408c', 'f', 'g', ['p', '#d8408c'], [99, 1.4, '#e8a8cc', '#4a2a8a'], 0, { flank: ['n', '#d8408c'] }),
    H(-11, 12, 7886, 7893.4, 1, '#c84a4a', 'm', 'o', 'n', [97, 1, '#2a55a8', '#fff'], 0), H(-10, 5.4, 7893.8, 7903.4, 1, '#a8a49a', ['m', '#8a4a44'], 'o', 'n', -1, 0), H(-16, 14, 7896, 7901.6, 2, '#d8caa8', 'g', 'd', 'b', -1, 0),
    H(-11, 12, 7904, 7913, 1, '#a9aaa4', ['m', '#7f7a72'], ['u', '#6f9a80'], 'n', -1, 0),
  ],
  known: [],
  boxes: [
    // fence of the kiosk, side street with its long cream fence, sign wall of the restaurant under the trees
    ...rails(7776.6, 7780.2, 13.6, { post: '#e6d6a8', h: 1.8 }), ...rails(7787.4, 7792, 13.6, { post: '#e6d6a8', h: 1.8 }), [7750.8, -8.6, 3.2, 0.1, 2.4, 4, '#3a4a86', 0], ...[7747.8, 7753.8].map(s => [s, -8.6, 0.1, 0.1, 0, 2.5, '#8f9498', 1]),
    ...gate(7702.6, 7707, 20, { post: '#8a5a48', leaf: '#4a4c50', open: false }), ...gate(7867, 7870, 9.4, { post: '#d8d8d2', leaf: '#4a3c34', open: false, h: 2.7 }), ...wall(7802, 7805.6, 19, 1.8, '#e0c04a', '#c9a83c'),
    [7753.4, 8.6, 1.6, 0.6, 0, 0.18, '#c8c2b0', 0],
  ],
  trees: { size: 1, rows: [one(7703.4, 12, 'xacu'), one(7708, 12.4, 'xoai'), one(7698, -4.6, 'sau'), one(7707, -4.8, 'sau'), one(7714, -4.6, 'sau'), one(7724, -5, 'xacu'), one(7731, -5, 'xacu'), one(7750, -6.4, 'xoai'), one(7754.8, -6.6, 'xoai'), one(7766.8, -5.4, 'xoai'),
    one(7780, 11.6, 'xacu'), one(7788, 12, 'xacu'), one(7794, 14, 'xacu'), one(7825, 8.8, 'bang'), one(7831, 8.4, 'xacu'), one(7837, 8, 'xacu'), one(7848, 8, 'xacu'), one(7811, -4.4, 'xacu'), one(7830, -4.6, 'xacu'), one(7845, -5, 'xacu'), one(7853, -5.4, 'bang'), one(7874.4, -6.2, 'xoai'), one(7903.8, -7.8, 'xacu')], gaps: [] },
  palms: [],
});
