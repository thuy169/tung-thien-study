// x074 (road without a name, dot-6/tim-x074.json), metres 2-120 of the whole road, noted by eye in Street View (Google car, May 2023); no picture is copied.
// Places from the building footprints of 2024 and sight lines, good to about 3 m. All s are metres of the WHOLE road; whole() at the end turns them into metres of this file. e + = left of the way it runs, - = right.
// Asphalt road of 5.5-6 m with earth and grass beside it. From 118 on the houses are those of the survey of ĐT413 and stay as they are.
// EMPTY on purpose: left 5-33 (cleared ground).
// A last 1 = hidden or only a footprint, the look is a guess: left 44 52 53 59 69 89 96 102 109; right 52 87.
const O = 0.00, whole = (V) => { const m = (r, n) => r.map((v, i) => i < n ? +(v - O).toFixed(2) : v), t = (k, n) => V[k].map(r => m(r, n)); return { ...V, len: +(V.len - O).toFixed(2), zone: t('zone', 2), drop: t('drop', 2), pave: t('pave', 2), known: t('known', 1), boxes: t('boxes', 1), plants: t('plants', 1), rows: V.rows.map(r => ({ ...r, list: r.list.map(h => m(h, 2)) })) }; };
export default whole({
  name: 'Đường x074', len: 120, reach: 45,
  line: [[21.141421,105.430465],[21.142027,105.43092],[21.14248,105.43128]],
  zone: [[2,118,3.4,20],[2,118,-28,-3.4]], drop: [], pave: [], clear: [], palms: [],
  rows: [
    { e: 4.8, d: 6, list: [[37, 42, 1, '#9a948a', ['b', '#7a746a'], 's', 'n', -1, 0]] },
    { e: 12.1, d: 9.1, list: [[39.4, 48.9, 1, '#d8cdb2', 't', 'h', 'n', -1, 0, 1]] },
    { e: 6, d: 4, list: [[44, 51, 1, '#a8a49a', ['m', '#8a9094'], ['f', '#3f7a5a'], 'n', -1, ['m', '#8a9094', 1.6]]] },
    { e: 16.4, d: 3.9, list: [[49.9, 54.4, 1, '#dcd6c8', 'b', 'h', 'n', -1, 0, 1]] },
    { e: 8.4, d: 7.7, list: [[51.1, 55.7, 2, '#cfc7b4', 'f', 'd', 'w', -1, 0, 1]] },
    { e: 10.7, d: 7.7, list: [[56.2, 61.7, 2, '#dcd6c8', 'f', 'd', 'w', -1, 0, 1]] },
    { e: 14, d: 9.7, list: [[64.5, 74.4, 1, '#cfc7b4', 't', 'h', 'n', -1, 0, 1]] },
    { e: 5.4, d: 5, list: [[85, 92, 1, '#a8705a', ['m', '#8a4a3c'], 'o', 'n', -1, ['m', '#8a4a3c', 1.8], {flank: 'b', room: 'goods'}]] },
    { e: 10.7, d: 11.2, list: [[86.1, 92, 2, '#dcd6c8', 'f', 'd', 'w', -1, 0, 1]] },
    { e: 11, d: 8.2, list: [[92.1, 99.1, 2, '#c4bcaa', 'f', 'd', 'w', -1, 0, 1]] },
    { e: 13.7, d: 6, list: [[99.3, 104.2, 2, '#c8c6be', 'f', 'd', 'w', -1, 0, 1]] },
    { e: 8, d: 6, list: [[104.4, 112.6, 2, '#d2cab8', 'f', 'd', 'w', -1, 0, 1]] },
    // right side
    { e: -13, d: 14, list: [[1.6, 46, 3, '#e4c870', 'f', 'w', ['w', '#5a8ab8'], -1, 0, {ac: 1}]] },
    { e: -24.3, d: 6.7, list: [[47, 57.5, 1, '#cfc7b4', 't', 'h', 'n', -1, 0, 1]] },
    { e: -14, d: 8, list: [[48, 62, 1, '#e4c870', ['t', '#a8503e'], 'h', 'n', -1, 0]] },
    { e: -12.2, d: 16, list: [[80.8, 92.6, 2, '#d6cfbe', 'f', 'd', 'w', -1, 0, 1]] },
    { e: -5.4, d: 6, list: [[88, 94, 1, '#d8d4c8', 'f', ['f', '#3f7a5a'], 'n', [0, 0.5, '#b03028', '#fff'], 0]] },
    { e: -11, d: 6, list: [[109.6, 116, 1, '#8a8880', ['t', '#6a5a50'], 'h', 'n', -1, 0]] },
  ],
  known: [],
  // walls, fences and gates (solid 11 and more = fences of client/js/streetbits.js), heaps, canopies
  boxes: [
    [19, 15, 14, 0.13, 0, 1.5, '#908d85', 20],
    [14, 6.4, 1.8, 1, 0, 0.6, '#a8968a', 2],
    [24, 7.4, 1.5, 1.1, 0, 0.7, '#a08a7c', 2],
    [53.4, 4.6, 0.2, 0.2, 0, 2.4, '#a8a49a', 1],
    [56.6, 4.6, 0.2, 0.2, 0, 2.4, '#a8a49a', 1],
    [55, 4.6, 1.4, 0.13, 0, 2, '#7a2c28', 19],
    [58.7, 4.6, 1.7, 0.13, 0, 1.5, '#a5583f', 12],
    [58, 3.9, 0.7, 0.5, 0, 0.4, '#8f8d86', 2],
    [69, 4.8, 3, 0.13, 0, 1, '#dcdcd4', 1],
    [69, 4.8, 3.04, 0.24, 1, 1.12, '#9a4a33', 0],
    [79.5, 4.8, 4.5, 0.13, 0, 1.6, '#b8683f', 21],
    [98, 4.8, 5, 0.13, 0, 1.8, '#a5583f', 12],
    [115, 4.8, 0.2, 0.2, 0, 2.5, '#a8a49a', 1],
    [118, 4.8, 0.2, 0.2, 0, 2.5, '#a8a49a', 1],
    [116.5, 4.8, 1.3, 0.13, 0, 2.1, '#3f7a5a', 19],
    [23.6, -7, 22, 0.13, 0, 2, '#e8dcb4', 11],
    [46, -7, 0.2, 0.2, 0, 2.6, '#e4c870', 1],
    [51, -7, 0.2, 0.2, 0, 2.6, '#e4c870', 1],
    [48.5, -7, 2.3, 0.13, 0, 2.2, '#6a6e72', 19],
    [63.2, -7, 11.8, 0.13, 0, 2, '#e8dcb4', 11],
    [80.7, -6.6, 5.3, 0.13, 0, 1.7, '#e4e4de', 1],
    [80.7, -6.6, 5.34, 0.24, 1.7, 1.82, '#9a4a33', 0],
    [91, -4.4, 3, 0.9, 0, 0.08, '#a85a44', 0],
    [112.8, -6, 4.8, 0.13, 0, 1.6, '#a5583f', 12],
  ],
  plants: [[8, 7, 'bui', 1], [18, 9, 'bui', 1], [29, 8, 'bui', 1], [34, 5, 'bui', 1], [52.4, 7, 'nhan', 0.8], [62, 5, 'bang', 1], [78, -8.4, 'nhan', 1], [83, -8.6, 'xoai', 1], [95, 7, 'xoai', 1], [96.4, -6, 'xoai', 1], [98, -5, 'bui', 1], [100, -7, 'nhan', 1], [101, 7, 'xoai', 1], [104, -6.6, 'xoai', 1], [105, 5.4, 'nhan', 1], [106, -5, 'bui', 1], [110, 5.4, 'nhan', 1], [112, -8, 'nhan', 0.8], [117, -8, 'nhan', 0.8]],
});
