// Đường Phú Nhi, metres 6 to 32, both sides (goes with d5-phu-nhi-1.mjs, December 2026, Street View of May 2026). Has its own file because the surveys of Phố Lê Lợi clear their back rows up to 28 m from Phố Lê Lợi: this one must be read after them.
export default {
  name: 'Đường Phú Nhi', len: 60, width: 7.2,
  line: [[21.1503667, 105.5053799], [21.1503873, 105.5050918], [21.1504074, 105.5048038]],
  drop: [], zone: [[6, 26, 4, 12], [10, 32.2, -20, -4]],
  rows: [
    // LEFT (south): lean-to at the corner, old yellow house, tiny tiled house
    { e: 4.7, d: 4.4, list: [[6.8, 11.9, 1, '#a88a62', ['c', '#4f5f58'], 'o', 'n', -1, 0, { room: 'market', hut: 0, h: [2.9, 3] }]] },
    { e: 4.6, d: 4.8, list: [[12, 21.5, 2, '#c8ab6e', ['r', '#5a3a34'], ['a', '#6f5a4c'], 'b', -1, 0, { h: [4.4, 4], rail: ['art', '#4a4038'], flank: ['w', '#c0a670'], ad: [[4.1, 0.35, '#6a5a44', 0, 0.55]] }]] },
    { e: 4.6, d: 12, list: [[21.7, 25.6, 1, '#cfe0dc', ['a', '#7f4c3a'], ['h', '#7a4a30'], 'n', -1, 0, { h: [3, 2.6] }]] },
    // RIGHT (north): low chemist's before the corner block (phu-nhi-cat-goc.mjs), then the rest of the grey block
    { e: -5.5, d: 1.6, list: [[11, 18.4, 1, '#e4e6e6', 'f', ['g', '#e6e8ea'], 'n', [['NHÀ THUỐC TÂM AN', 1.7, '#f0f0ee', '#2a4a9a', 2.8, 0, 0.58], ['NHÀ THUỐC TÂM AN', 1.7, '#2a5fa8', '#ffffff', 2.8, 0.6, 1]], 0, { hut: 0, h: [3.4, 3], room: 'clinic', ad: [[0.3, 2.3, '#c8323a', 0, 0.07], [0.3, 2.3, '#c8323a', 0.5, 0.57], [0.3, 2.3, '#2a5fa8', 0.62, 0.95]] }]] },
    { e: -6.7, d: 5, list: [
      [18.6, 25.4, 4, '#b2b6c2', 'f', ['f', '#8a8a86'], 'b', [['NHÀ THUỐC TÂM AN', 2, '#e4e2de', '#4a4a50', 1.2, 0, 0.44], ['CÔNG TY', 1.4, '#dccb3a', '#c8282f', 2.1, 0.46, 1]], '#6f7074', { h: [3.8, 3.4], rail: ['bars', '#e0e2e6'], top: ['glass'], pots: 8 }],
    ] },
    { e: -6.7, d: 13, list: [
      [25.5, 32.2, 4, '#b2b6c2', 'f', ['a', '#5c5e60'], 'w', -1, '#6f7074', { h: [3.8, 3.4], top: ['glass'], pots: 6 }],
    ] },
  ],
  known: [], boxes: [], trees: { size: 1, rows: [], gaps: [] },
};
