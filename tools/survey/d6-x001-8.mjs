// x001 (road without a name, dot-6/tim-x001.json), metres 6120-6200 of the whole road, noted by eye in Street View (Google car, May 2026, 4880-5500 July 2017); no picture is copied.
// Places from the building footprints of 2024 and sight lines, good to about 3 m. All s are metres of the WHOLE road; whole() at the end turns them into metres of this file. e + = left of the way it runs, - = right.
// The end of the lane before the highway bridge: shrubs on the right, grass bank on the left.
// A last 1 = hidden or only a footprint, the look is a guess: left -; right 6157.
const O = 6105.25, whole = (V) => { const m = (r, n) => r.map((v, i) => i < n ? +(v - O).toFixed(2) : v), t = (k, n) => V[k].map(r => m(r, n)); return { ...V, len: +(V.len - O).toFixed(2), zone: t('zone', 2), drop: t('drop', 2), pave: t('pave', 2), known: t('known', 1), boxes: t('boxes', 1), plants: t('plants', 1), rows: V.rows.map(r => ({ ...r, list: r.list.map(h => m(h, 2)) })) }; };
export default whole({
  name: 'Đường x001', len: 6200, reach: 45,
  line: [[21.158472,105.481316],[21.158319,105.481456],[21.158103,105.481696],[21.157998,105.481858],[21.157847,105.482124]],
  zone: [[6120,6200,-26,-3.4]], drop: [[6138.7,6158.7,-25,-8.4],[6124.7,6128.8,-19.6,-13.7]], pave: [], clear: [], palms: [],
  rows: [

    // right side
    { e: -21.7, d: 6.6, list: [[6154.7, 6159.8, 2, '#d8cdb2', 'f', 'd', 'w', -1, 0, 1]] },
  ],
  known: [],
  // walls, fences and gates (solid 11 and more = fences of client/js/streetbits.js), heaps, canopies
  boxes: [

  ],
  plants: [[6125.1, -5, 'buitron', 1.22], [6125.6, -9, 'nhan', 1.17], [6129, -5, 'buitron', 1.34], [6132.9, -5, 'buitron', 1.46], [6133.6, -9, 'nhan', 1.26], [6140.4, -5, 'buitron', 1.1800000000000002], [6144.4, -5, 'buitron', 1.3], [6145.1, -9, 'nhan', 1.03], [6148.3, -5, 'buitron', 1.42], [6152.3, -5, 'buitron', 1.1400000000000001], [6153, -9, 'nhan', 1.1300000000000001], [6159.7, -5, 'buitron', 1.26], [6160.9, -9, 'nhan', 1.23], [6163.6, -5, 'buitron', 1.3800000000000001], [6167.6, -5, 'buitron', 1.49], [6172.4, -9, 'nhan', 1], [6175.1, -5, 'buitron', 1.22], [6179, -5, 'buitron', 1.34], [6180.4, -9, 'nhan', 1.1], [6182.9, -5, 'buitron', 1.46], [6188.3, -9, 'nhan', 1.2], [6190.4, -5, 'buitron', 1.1800000000000002], [6194.4, -5, 'buitron', 1.3]],
});
