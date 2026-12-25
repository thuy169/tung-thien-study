// ĐT413 near Xuân Khanh, 270 m through the fields, noted by eye in Street View (Google car, May 2026); no picture is copied. Seen from s 0, 61, 102, 132, 172 and 233, both sides.
// line = the middle of the finished carriageway (places of the cameras, joined by a smooth curve); s runs to the west, e = metres to the side, + = left (south), - = right (north). The mapped street is moved onto it by d1-00-tim-dt413.mjs.
// In May 2026 it was a building site: north carriageway done, south carriageway a bare grey base between heaps of red earth, a concrete kerb between them. It will look different soon.
// Houses only on the north side, s 113-142, and one walled plot at s 190; positions good to about 2 m (two cameras each), widths to about 0.7 m; how deep the houses are is guessed.
const SOIL = '#8a644c', KERB = '#c8c2b0', h = (i, k) => { const s = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return s - Math.floor(s); };
/** A bank of dug earth from a to b: single heaps, none like the next. */
const bank = (a, b, e, he, top, step = 4.6) => Array.from({ length: Math.round((b - a) / step) }, (_, i) => [a + step * (i + 0.5), e + (h(i, a) - 0.5) * 0.7, step * (0.5 + h(i, 3) * 0.12), he * (0.75 + h(i, 5) * 0.4), 0, +(top * (0.55 + h(i, 7) * 0.6)).toFixed(2), SOIL, 2]);
const OPEN = [[-74, 61], [64.9, 148], [152.6, 219], [223.8, 231]];
/** A long low strip that follows the bend: pieces of 4 m. */
const run = (a, b, e, he, y0, y1, col, solid = 0) => { const n = Math.max(1, Math.round((b - a) / 4)), l = (b - a) / n; return Array.from({ length: n }, (_, i) => [+(a + l * (i + 0.5)).toFixed(2), e, +(l / 2 + 0.05 + Math.abs(e) * 0.045).toFixed(2), he, y0, y1, col, solid]); };
/** Pallets of paving stones, wrapped. */
const pallet = (s, e, col, y = 1.15) => [[s, e, 0.55, 0.5, 0, 0.12, '#7a6a52', 1], [s, e, 0.52, 0.47, 0.12, y, col, 1], [s, e, 0.54, 0.49, y - 0.3, y - 0.26, '#d8d4ca', 0]];
// a tree by itself (from = to): apply-survey.mjs plants the first of a row 1.25 m before its place
const ONE = (r) => (r[2] === r[3] ? [r[0], 1, +(r[2] + 1.25).toFixed(2), +(r[2] + 1.25).toFixed(2), r[4]] : r);
const V = {
  name: 'Đường tỉnh 413, đoạn mới', len: 233, reach: 0,
  line: [[21.140337,105.434529],[21.140427,105.434206],[21.1405759,105.433804],[21.1406233,105.433695],[21.1406701,105.4335832],[21.1407172,105.4334728],[21.1407655,105.4333678],[21.1408161,105.4332723],[21.1408885,105.4331581],[21.1409639,105.4330563],[21.1410406,105.4329644],[21.1411066,105.4328954],[21.1411736,105.4328339],[21.1412444,105.4327702],[21.141331,105.4326919],[21.1414225,105.4326107],[21.1415207,105.4325237],[21.1415999,105.432453],[21.1416841,105.4323777],[21.1417713,105.4322999],[21.1418592,105.4322213],[21.1419456,105.4321441]],
  drop: [],
  zone: [[-80, 200, 4, 60], [-80, 108, -70, -3.8], [108, 125, -41, -3.8], [125, 200, -32, -3.8], [200, 226, -18, -3.8]],
  pave: [],
  rows: [
    // white villa of two storeys under dark grey hipped tiles, grey corner strips, a porch on two pairs of columns on its east half
    { e: -13.4, d: 11, list: [[115.8, 126.2, 2, '#e4e4e0', ['h', '#4a4d54'], ['h', '#6d5a50'], ['w', '#5d6470'], -1, 0, { ac: 1 }]] },
    // its annex with a green-white folding door, a low cream shop with a black awning over brown shutters, a narrow house with a gable, columns on the balcony and a black sun net over the ground floor
    { e: -13.2, d: 9, list: [[126.5, 131, 1, '#dedfda', 'm', ['a', '#8fb09a'], 'n', -1, 0], [131.2, 136.6, 1, '#d8c8a4', 'f', ['w', '#4f3a30'], 'n', -1, '#2b2b2c'], [136.8, 141.9, 2, '#dcd2b8', ['g', '#a8553f'], 'x', ['c', '#c98f7a'], -1, '#28282a']] },
    // walled plot behind two yellow doors, bare grey plaster
    { e: -10.2, d: 20, list: [[190, 195.4, 1, '#b8b1a1', 'c', ['x', '#b79c5c'], 'n', -1, 0, { flank: 'p' }]] },
  ],
  known: [],
  boxes: [
    // porch of the villa: two pairs of white columns with dark feet, small dark roof
    [118.4, -11.2, 3, 2.1, 3, 3.3, '#4a4d54', 0], ...[115.8, 116.5, 120.6, 121.3].flatMap(s => [[s, -9.4, 0.17, 0.17, 0, 3, '#e6e6e2', 1], [s, -9.4, 0.2, 0.2, 0, 1.1, '#4a4d54', 0]]), [118.4, -10.6, 3.2, 1.6, 0, 0.35, '#6a6560', 1],
    // low hut under a mossy fibro-cement roof beside the lane, brick wall under creepers in front of it (seen from s 102)
    [111.8, -26.5, 2.6, 2.6, 0, 1.9, '#8d887c', 1], [111.8, -26.5, 3, 3, 1.9, 2.15, '#74786c', 0], [114.8, -20.5, 0.12, 4.5, 0, 1.05, '#8d7a6e', 1], [109, -24, 0.8, 2.6, 0, 1.6, '#4f7030', 0],
    // kerb between the carriageways; dusty asphalt up to it. In the pictures it is open for a metre at s 61 and near s 145; here it is open where the three field lanes of the map meet the street, so that one can drive on
    ...OPEN.flatMap(([a, b]) => run(a, b, 4, 0.15, 0, 0.36, KERB, 1)), ...run(-74, 231, 3.65, 0.3, 0, 0.022, '#8f887c'),
    // south carriageway: bare base, 7.8 m
    ...run(-74, 236, 10.4, 3.9, 0, 0.035, '#a59a82'),
    ...OPEN.flatMap(([a, b]) => [...bank(a + 1, b - 1, 5.3, 0.75, 0.72), ...bank(a + 1, b - 1, 16.4, 1.5, 0.95, 6.2)]),
    // concrete rings and blocks left lying on the earth
    [70, 15.2, 0.7, 0.35, 0.3, 0.75, '#b9b4a8', 1], [49, 15, 0.8, 0.4, 0.3, 0.7, '#b9b4a8', 1], [160, 15.5, 1.4, 0.3, 0.3, 0.6, '#8f7a5e', 1],
    // north side: high kerb, broken in places; empty pits for trees; red earth where the paving is still missing
    ...run(97.5, 105.2, -3.95, 0.13, 0, 0.17, KERB), ...run(97.5, 105.2, -5.9, 1.85, 0, 0.05, '#866750'), [105.4, -6.2, 0.14, 2.2, 0, 0.17, KERB, 0], ...run(111, 231, -3.95, 0.13, 0, 0.17, KERB), ...run(111, 231, -5.8, 1.75, 0, 0.05, '#866750'), ...[[60, -5], [134.8, -5.6], [171, -5]].flatMap(([s, e]) => [[s, e, 0.75, 0.75, 0.05, 0.16, KERB, 0], [s, e, 0.55, 0.55, 0.16, 0.18, '#7a5a40', 0]]),
    ...pallet(128.8, -4.7, '#8f5c52'), ...pallet(127.4, -4.7, '#8f5c52', 1.05), ...pallet(145.6, -4.8, '#96989a', 1.2), ...pallet(147, -4.8, '#96989a', 0.7), ...pallet(158.4, -4.8, '#8f5c52'), ...pallet(174.8, -4.7, '#8f5c52'), ...pallet(176.2, -4.7, '#9a948c', 1.2), ...pallet(205, -4.8, '#8f5c52'), ...pallet(214, -4.8, '#8f5c52'), ...pallet(225.6, -4.8, '#96989a', 1.25),
    // rubble in front of the villa, brick wall along the lane
    [121.5, -9.3, 2.4, 0.9, 0, 0.55, '#a89a88', 2], [114.9, -9.2, 1.1, 0.9, 0, 0.8, '#96694e', 2],
    // white block with a gate post east of the fields, two trees behind it
    [31, -7.6, 1.6, 1.2, 0, 2.1, '#cfc9ba', 1],
    // poles: a pair in front of the annex, single ones further on, a low line across the south field
    [132.7, -6.5, 0.14, 0.14, 0, 9.2, '#a39d90', 1], [133.2, -6.5, 0.14, 0.14, 0, 9.2, '#a39d90', 1], [163.5, -7.3, 0.13, 0.13, 0, 8.6, '#a39d90', 1], [227.6, -6.9, 0.13, 0.13, 0, 8.6, '#a39d90', 1], [66.8, 31, 0.12, 0.12, 0, 7, '#a39d90', 1], [5, 34, 0.12, 0.12, 0, 7, '#a39d90', 1], [118, 34, 0.12, 0.12, 0, 7, '#a39d90', 1],
  ],
  fence: [],
  // young trees in square pits, held by stakes (half of them were still bare trunks in May 2026); climbers and bananas round the hut
  trees: { size: 1, rows: [-28, -17, -5.7, 4.4, 17.5, 50, 69.4, 104].map(s => [-5.3, 1, s, s, 'caynon']).concat([[-27, 1, 119.4, 119.4, 'chuoi'], [-30.5, 1, 116, 116, 'nhan'], [-32, 1, 109.6, 109.6, 'nhan'], [-34, 1, 121.6, 121.6, 'chuoi'], [-9.4, 2.2, 98, 104, 'bui'], [-14, 2.4, 99, 105, 'bui'], [-15.4, 1, 113, 113, 'bui']]).map(ONE), gaps: [] },
  palms: [],
};
// s is counted from the first camera; the line itself begins 79.9 m before it (on the mapped street), so everything moves by that much
const S0 = 79.9, on = (list, n = 1) => list.map(q => q.map((v, i) => (i < n ? v + S0 : v)));
export default { ...V, len: V.len + S0, zone: on(V.zone, 2), rows: V.rows.map(r => ({ ...r, list: on(r.list, 2) })), boxes: on(V.boxes), trees: { ...V.trees, rows: V.trees.rows.map(([e, step, a, b, k]) => [e, step, a + S0, b + S0, k]) } };
