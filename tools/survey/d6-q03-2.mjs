// q03 (road without a name, dot-6/tim-q03.json), metres 430-1125 of the whole road, noted by eye in Street View (Google car, February 2026); no picture is copied.
// Places from the building footprints of 2024 and sight lines, good to about 3 m. All s are metres of the WHOLE road; whole() at the end turns them into metres of this file. e + = left of the way it runs, - = right.
// Open rice and vegetable fields on both sides, a row of small broad-leaved trees on both verges, lamps on the left (in the street looks). Looked at every 150 m. No house.
// Tree places are counted from the pictures (one about every 13-16 m), not measured one by one.
// A last 1 = hidden or only a footprint, the look is a guess: left -; right -.
const O = 425.90, whole = (V) => { const m = (r, n) => r.map((v, i) => i < n ? +(v - O).toFixed(2) : v), t = (k, n) => V[k].map(r => m(r, n)); return { ...V, len: +(V.len - O).toFixed(2), zone: t('zone', 2), known: t('known', 1), boxes: t('boxes', 1), plants: t('plants', 1), rows: V.rows.map(r => ({ ...r, list: r.list.map(h => m(h, 2)) })) }; };
export default whole({
  name: 'Đường q03', len: 1125, reach: 45,
  line: [[21.16466,105.51511],[21.16509,105.515126],[21.168072,105.51537],[21.168333,105.51539],[21.168513,105.515405],[21.171149,105.515634]],
  zone: [], drop: [], pave: [], clear: [], palms: [],
  rows: [

    // right side

  ],
  known: [],
  // walls, fences and gates (solid 11 and more = fences of client/js/streetbits.js), heaps, canopies
  boxes: [

  ],
  plants: [[430.3, 4.9, 'bang', 0.48], [434.3, -4.9, 'bang', 0.53], [446.7, 4.9, 'bang', 0.53], [451.7, -4.9, 'bang', 0.58], [459.6, 4.9, 'bang', 0.58], [465.6, -4.9, 'bang', 0.64], [472.6, 4.9, 'bang', 0.63], [479.6, -4.9, 'bang', 0.6900000000000001], [489.1, 4.9, 'bang', 0.52], [497.1, -4.9, 'bang', 0.5599999999999999], [502, 4.9, 'bang', 0.5700000000000001], [511, -4.9, 'bang', 0.62], [515, 4.9, 'bang', 0.62], [525, -4.9, 'bang', 0.67], [531.4, 4.9, 'bang', 0.5], [542.4, -4.9, 'bang', 0.55], [544.4, 4.9, 'bang', 0.55], [556.4, -4.9, 'bang', 0.6], [557.3, 4.9, 'bang', 0.6], [570.3, 4.9, 'bang', 0.48], [570.3, -4.9, 'bang', 0.65], [584.3, -4.9, 'bang', 0.53], [586.7, 4.9, 'bang', 0.53], [599.6, 4.9, 'bang', 0.58], [601.7, -4.9, 'bang', 0.58], [612.6, 4.9, 'bang', 0.63], [615.6, -4.9, 'bang', 0.64], [629, 4.9, 'bang', 0.52], [629.6, -4.9, 'bang', 0.6900000000000001], [642, 4.9, 'bang', 0.5700000000000001], [647, -4.9, 'bang', 0.5599999999999999], [655, 4.9, 'bang', 0.62], [661, -4.9, 'bang', 0.62], [671.4, 4.9, 'bang', 0.5], [675, -4.9, 'bang', 0.67], [684.4, 4.9, 'bang', 0.55], [692.4, -4.9, 'bang', 0.55], [697.3, 4.9, 'bang', 0.6], [706.4, -4.9, 'bang', 0.6], [710.3, 4.9, 'bang', 0.48], [720.3, -4.9, 'bang', 0.65], [726.7, 4.9, 'bang', 0.53], [734.3, -4.9, 'bang', 0.53], [739.6, 4.9, 'bang', 0.58], [751.7, -4.9, 'bang', 0.58], [752.6, 4.9, 'bang', 0.63], [765.6, -4.9, 'bang', 0.64], [769, 4.9, 'bang', 0.52], [779.6, -4.9, 'bang', 0.6900000000000001], [782, 4.9, 'bang', 0.5700000000000001], [795, 4.9, 'bang', 0.62], [797, -4.9, 'bang', 0.5599999999999999], [811, -4.9, 'bang', 0.62], [811.4, 4.9, 'bang', 0.5], [824.4, 4.9, 'bang', 0.55], [825, -4.9, 'bang', 0.67], [837.3, 4.9, 'bang', 0.6], [842.4, -4.9, 'bang', 0.55], [866.7, 4.9, 'bang', 0.53], [870.3, -4.9, 'bang', 0.65], [879.6, 4.9, 'bang', 0.58], [884.3, -4.9, 'bang', 0.53], [892.6, 4.9, 'bang', 0.63], [901.7, -4.9, 'bang', 0.58], [909, 4.9, 'bang', 0.52], [915.6, -4.9, 'bang', 0.64], [922, 4.9, 'bang', 0.5700000000000001], [929.6, -4.9, 'bang', 0.6900000000000001], [935, 4.9, 'bang', 0.62], [947, -4.9, 'bang', 0.5599999999999999], [951.4, 4.9, 'bang', 0.5], [961, -4.9, 'bang', 0.62], [964.4, 4.9, 'bang', 0.55], [975, -4.9, 'bang', 0.67], [977.3, 4.9, 'bang', 0.6], [990.3, 4.9, 'bang', 0.48], [992.4, -4.9, 'bang', 0.55], [1006.4, -4.9, 'bang', 0.6], [1006.7, 4.9, 'bang', 0.53], [1019.6, 4.9, 'bang', 0.58], [1020.3, -4.9, 'bang', 0.65], [1032.6, 4.9, 'bang', 0.63], [1034.3, -4.9, 'bang', 0.53], [1049, 4.9, 'bang', 0.52], [1051.7, -4.9, 'bang', 0.58], [1062, 4.9, 'bang', 0.5700000000000001], [1065.7, -4.9, 'bang', 0.64], [1075, 4.9, 'bang', 0.62], [1079.6, -4.9, 'bang', 0.6900000000000001], [1091.4, 4.9, 'bang', 0.5], [1097, -4.9, 'bang', 0.5599999999999999], [1104.3, 4.9, 'bang', 0.55], [1111, -4.9, 'bang', 0.62], [1117.3, 4.9, 'bang', 0.6]],
});
