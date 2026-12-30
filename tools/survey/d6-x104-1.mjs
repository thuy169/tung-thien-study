// x104 (road without a name, dot-6/tim-x104.json), metres 8-150 of the whole road, noted by eye in Street View (Google car, August 2023, the first 110 m only from the main road beside it, May 2026); no picture is copied.
// Places from the building footprints of 2024 and sight lines, good to about 3 m. All s are metres of the WHOLE road; whole() at the end turns them into metres of this file. e + = left of the way it runs, - = right.
// Concrete lane of 3.5-4 m between a pond and a row of houses. 0-110 was seen only from the main road QL21A, 27 m to the west: places there are good to about 5 m, how far the fronts stand back is a guess.
// EMPTY on purpose: the whole right side (grass 0-50, pond 50-115, bananas).
// A last 1 = hidden or only a footprint, the look is a guess: left 115; right -.
const O = 0.00, whole = (V) => { const m = (r, n) => r.map((v, i) => i < n ? +(v - O).toFixed(2) : v), t = (k, n) => V[k].map(r => m(r, n)); return { ...V, len: +(V.len - O).toFixed(2), zone: t('zone', 2), drop: t('drop', 2), pave: t('pave', 2), known: t('known', 1), boxes: t('boxes', 1), plants: t('plants', 1), rows: V.rows.map(r => ({ ...r, list: r.list.map(h => m(h, 2)) })) }; };
export default whole({
  name: 'Đường x104', len: 150, reach: 45,
  line: [[21.135502,105.484651],[21.135177,105.48456],[21.135107,105.484549],[21.134681,105.484528],[21.134613,105.484536],[21.134128,105.484653]],
  zone: [[8,148,2.4,18],[8,150,-14,-2.4]], drop: [[87.6,88.4,5.8,6.6],[83.9,84.7,5.8,6.6],[114.1,114.9,11.6,12.4],[42,42.8,11.6,12.4],[106.3,119,2.5,9.1]], pave: [], clear: [], palms: [],
  rows: [
    { e: 5, d: 6, list: [[13, 18, 1, '#9a9a94', ['m', '#4a7a5a'], 's', 'n', -1, 0, {flank: 's'}]] },
    { e: 5, d: 6, list: [[18.6, 32, 1, '#dcdad0', ['m', '#9aa0a2'], 'd', 'n', -1, 0]] },
    { e: 5, d: 9, list: [[38, 51, 1, '#d0c8b4', ['t', '#a8483a'], 'h', 'n', -1, 0]] },
    { e: 6, d: 7, list: [[64, 74, 1, '#4a7a5a', ['m', '#4a7a5a'], 's', ['m', '#4a7a5a'], -1, 0, {flank: 's'}]] },
    { e: 3.4, d: 8, list: [[82, 88, 3, '#e8dcb8', ['g', '#a8503e'], 'd', ['b', '#e8dcb8'], -1, 0, {flank: ['p', '#5a5854']}]] },
    { e: 6, d: 6, list: [[97, 102.4, 1, '#d0c4a8', ['t', '#a8483a'], 'h', 'n', -1, 0]] },
    { e: 8.4, d: 7.2, list: [[110.6, 118.4, 2, '#d8cdb2', 'f', 'd', 'w', -1, 0, 1]] },
    { e: 5, d: 6, list: [[129, 136, 1, '#a8604a', 'f', 'e', 'k', -1, 0, {flank: 'b'}]] },
    // right side

  ],
  known: [],
  // walls, fences and gates (solid 11 and more = fences of client/js/streetbits.js), heaps, canopies
  boxes: [
    [35.8, 5, 1, 1, 0, 2.4, '#6a9ac8', 1],
    [101.3, 2.6, 5.7, 0.13, 0, 1.7, '#a5583f', 12],
    [101.3, 2.5, 5.7, 0.13, 0, 1.9, '#5a8a4a', 23],
    [108, 2.8, 0.2, 0.2, 0, 2.6, '#c4c0b6', 1],
    [114, 2.8, 0.2, 0.2, 0, 2.6, '#c4c0b6', 1],
    [111, 2.8, 2.8, 0.13, 0, 2.2, '#a8302c', 19],
    [111, 2.9, 3.4, 0.5, 2.7, 2.85, '#b0aca2', 0],
    [122.5, 2.6, 4.5, 0.13, 0, 1.4, '#a5583f', 12],
    [96, -2.4, 0.9, 0.12, 0, 0.45, '#b8b6ae', 1],
    [100, -2.4, 0.9, 0.12, 0, 0.45, '#b8b6ae', 1],
    [104, -2.4, 0.9, 0.12, 0, 0.45, '#b8b6ae', 1],
    [108, -2.4, 0.9, 0.12, 0, 0.45, '#b8b6ae', 1],
    [112, -2.4, 0.9, 0.12, 0, 0.45, '#b8b6ae', 1],
    [116, -2.4, 0.9, 0.12, 0, 0.45, '#b8b6ae', 1],
    [120, -2.4, 0.9, 0.12, 0, 0.45, '#b8b6ae', 1],
    [124, -2.4, 0.9, 0.12, 0, 0.45, '#b8b6ae', 1],
    [128, -2.4, 0.9, 0.12, 0, 0.45, '#b8b6ae', 1],
    [132, -2.4, 0.9, 0.12, 0, 0.45, '#b8b6ae', 1],
    [136, -2.4, 0.9, 0.12, 0, 0.45, '#b8b6ae', 1],
    [140, -2.4, 0.9, 0.12, 0, 0.45, '#b8b6ae', 1],
  ],
  plants: [[10, 5, 'nhan', 1], [14, -5, 'xoai', 1], [20, -4.4, 'chuoi', 1], [26, -5, 'chuoi', 1], [34, 8, 'xoai', 1], [34, -5, 'nhan', 1], [41, -4.4, 'chuoi', 1], [48, -4, 'bui', 1], [54, 7, 'nhan', 1], [60, 7, 'nhan', 1], [77, 6, 'chuoi', 1], [91, 5, 'chuoi', 1], [93.6, 6, 'chuoi', 1], [95, 5, 'chuoi', 1], [104.6, 5, 'nhan', 0.8], [119, 5, 'nhan', 1], [120, -4.4, 'chuoi', 1], [124, -5, 'chuoi', 1], [125, 6, 'xoai', 1], [130, -5.4, 'nhan', 1], [136, -4.4, 'chuoi', 1], [139, 4, 'bui', 1], [142, -6, 'xoai', 1], [143, 6, 'nhan', 1], [148, -4.6, 'chuoi', 1]],
});
