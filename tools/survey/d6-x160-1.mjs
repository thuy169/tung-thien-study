// x160 (road without a name, dot-6/tim-x160.json), metres 5-190 of the whole road, noted by eye in Street View (Google car, May 2026); no picture is copied.
// Places from the building footprints of 2024 and sight lines, good to about 3 m. All s are metres of the WHOLE road; whole() at the end turns them into metres of this file. e + = left of the way it runs, - = right.
// Tree-lined asphalt road through the fields towards the old village; no house beside it.
// A last 1 = hidden or only a footprint, the look is a guess: left -; right -.
const O = 0.00, whole = (V) => { const m = (r, n) => r.map((v, i) => i < n ? +(v - O).toFixed(2) : v), t = (k, n) => V[k].map(r => m(r, n)); return { ...V, len: +(V.len - O).toFixed(2), zone: t('zone', 2), drop: t('drop', 2), pave: t('pave', 2), known: t('known', 1), boxes: t('boxes', 1), plants: t('plants', 1), rows: V.rows.map(r => ({ ...r, list: r.list.map(h => m(h, 2)) })) }; };
export default whole({
  name: 'Đường x160', len: 190, reach: 45,
  line: [[21.156353,105.47441],[21.156766,105.473227],[21.156799,105.473164],[21.156833,105.473117],[21.157139,105.472733]],
  zone: [[5,188,3.2,28],[5,188,-28,-3.2]], drop: [], pave: [], clear: [], palms: [],
  rows: [

    // right side

  ],
  known: [],
  // walls, fences and gates (solid 11 and more = fences of client/js/streetbits.js), heaps, canopies
  boxes: [

  ],
  plants: [[6.3, 4, 'sau', 0.7], [19.7, -4.2, 'sau', 0.8699999999999999], [20.7, 4, 'sau', 0.78], [22, -4.6, 'bui', 1], [30, -5, 'bui', 1], [31.6, 4, 'sau', 0.85], [31.6, -4.2, 'sau', 0.95], [42.6, 4, 'sau', 0.9199999999999999], [43.6, -4.2, 'sau', 1.03], [57, 4, 'sau', 0.75], [59, -4.2, 'sau', 0.85], [68, 4, 'sau', 0.82], [71, -4.2, 'sau', 0.93], [79, 4, 'sau', 0.9], [83, -4.2, 'sau', 1.01], [93.4, 4, 'sau', 0.73], [96, 4.8, 'bui', 1], [98.4, -4.2, 'sau', 0.82], [101, 5, 'bui', 1], [104.3, 4, 'sau', 0.8], [106, 4.8, 'bui', 1], [110.3, -4.2, 'sau', 0.9], [112, 5, 'bui', 1], [115.3, 4, 'sau', 0.8699999999999999], [122.3, -4.2, 'sau', 0.9800000000000001], [134.3, -4.2, 'sau', 0.79], [136.3, 4, 'sau', 0.79], [149.7, -4.2, 'sau', 0.8699999999999999], [150.7, 4, 'sau', 0.8699999999999999], [161.7, -4.2, 'sau', 0.95], [161.7, 4, 'sau', 0.95], [172.6, 4, 'sau', 1.03], [173.6, -4.2, 'sau', 1.03], [187.1, 4, 'sau', 0.85]],
});
