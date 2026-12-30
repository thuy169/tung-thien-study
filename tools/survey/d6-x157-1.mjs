// x157 (road without a name, dot-6/tim-x157.json), metres 4-140 of the whole road, noted by eye in Street View (Google car, May 2026); no picture is copied.
// Places from the building footprints of 2024 and sight lines, good to about 3 m. All s are metres of the WHOLE road; whole() at the end turns them into metres of this file. e + = left of the way it runs, - = right.
// Asphalt road through grass and fields to the bypass; no house beside it.
// A last 1 = hidden or only a footprint, the look is a guess: left -; right -.
const O = 0.00, whole = (V) => { const m = (r, n) => r.map((v, i) => i < n ? +(v - O).toFixed(2) : v), t = (k, n) => V[k].map(r => m(r, n)); return { ...V, len: +(V.len - O).toFixed(2), zone: t('zone', 2), drop: t('drop', 2), pave: t('pave', 2), known: t('known', 1), boxes: t('boxes', 1), plants: t('plants', 1), rows: V.rows.map(r => ({ ...r, list: r.list.map(h => m(h, 2)) })) }; };
export default whole({
  name: 'Đường x157', len: 140, reach: 45,
  line: [[21.132588,105.48397],[21.133156,105.483886],[21.133559,105.483916],[21.133955,105.484276]],
  zone: [[4,140,3.6,28],[4,140,-28,-3.6]], drop: [], pave: [], clear: [], palms: [],
  rows: [

    // right side

  ],
  known: [],
  // walls, fences and gates (solid 11 and more = fences of client/js/streetbits.js), heaps, canopies
  boxes: [
    [24, -5.4, 20, 0.13, 0, 1.6, '#a08858', 21],
    [8, -5.4, 0.25, 0.25, 0, 2.1, '#a88a78', 1],
    [20, -5.4, 0.25, 0.25, 0, 2.1, '#a88a78', 1],
    [32, -5.4, 0.25, 0.25, 0, 2.1, '#a88a78', 1],
    [44, -5.4, 0.25, 0.25, 0, 2.1, '#a88a78', 1],
  ],
  plants: [[4.3, 4.8, 'xacu', 0.7], [4.3, -4.5, 'buicat', 0.62], [8, -8, 'nhan', 1], [9.3, -4.5, 'buicat', 0.6799999999999999], [10.7, 4.8, 'xacu', 0.78], [10.7, 7.6, 'xacu', 0.78], [10.8, -4.5, 'buicat', 0.74], [12.4, -4.5, 'buicat', 0.8], [13.7, 4.8, 'xacu', 0.85], [14.7, 7.6, 'xacu', 0.85], [16, -9, 'nhan', 1], [16.6, 4.8, 'xacu', 0.9199999999999999], [17.4, -4.5, 'buicat', 0.6599999999999999], [18.6, 7.6, 'xacu', 0.9199999999999999], [19, -4.5, 'buicat', 0.72], [20.6, -4.5, 'buicat', 0.78], [23.1, 4.8, 'xacu', 0.75], [25.6, -4.5, 'buicat', 0.64], [26, -8, 'nhan', 1.1], [26, 4.8, 'xacu', 0.82], [26.1, 7.6, 'xacu', 0.75], [27.2, -4.5, 'buicat', 0.7], [28.7, -4.5, 'buicat', 0.76], [28.9, 4.8, 'xacu', 0.9], [30, -11, 'nhan', 1], [30, 7.6, 'xacu', 0.82], [30.3, -4.5, 'buicat', 0.62], [34, -8, 'nhan', 1], [34, 7.6, 'xacu', 0.9], [35.3, -4.5, 'buicat', 0.6799999999999999], [35.4, 4.8, 'xacu', 0.73], [36.9, -4.5, 'buicat', 0.74], [38.4, 4.8, 'xacu', 0.8], [38.4, -4.5, 'buicat', 0.8], [47, -5, 'bui', 1], [86.3, 4.2, 'bui', 0.62], [92.7, 4.2, 'bui', 0.6799999999999999], [108.7, 4.2, 'bui', 0.6799999999999999], [111.7, 4.2, 'bui', 0.74], [114.6, 4.2, 'bui', 0.8], [121, 4.2, 'bui', 0.6599999999999999], [132, -7, 'bang', 0.8]],
});
