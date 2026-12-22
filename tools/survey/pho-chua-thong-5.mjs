// The slip road from Phố Chùa Thông to Quốc lộ 32 (south side of the triangle park), noted by eye in Street View (May 2026); no picture is copied.
// line = the middle of the carriageway towards Quốc lộ 32 (© OpenStreetMap contributors), s from Phố Chùa Thông; + = left (the park).
// Right: an overgrown plot behind a hoarding of coloured sheets. Left: the planted strip between the two carriageways. No houses here.
const COL = ['#c98a3a', '#b8564a', '#24523e', '#24523e', '#c98a3a', '#b8564a', '#2f6a4a'];
export default {
  name: 'Nhánh rẽ Quốc lộ 32', len: 176,
  line: [[21.1313603,105.5100632],[21.1314190,105.5102211],[21.1314777,105.5104734],[21.1315183,105.5107700],[21.1315354,105.5110001],[21.1315345,105.5112293],[21.1315029,105.5114797],[21.1314307,105.5117512]],
  zone: [[22, 176, -34, -4.6]],
  pave: [],
  rows: [],
  known: [],
  boxes: [
    ...Array.from({ length: 36 }, (_, i) => [31 + i * 4, -9.4, 2, 0.05, 0, 2.2 + (i % 3) * 0.12, COL[(i * 5) % 7], 1]), ...Array.from({ length: 37 }, (_, i) => [29 + i * 4, -9.55, 0.05, 0.05, 0, 2.5, '#6a5f50', 0]),
    ...Array.from({ length: 28 }, (_, i) => [34 + i * 4.8, 5.6, 2.2, 0.6, 0, 0.6, i % 2 ? '#4a7a34' : '#568a3c', 1]), ...Array.from({ length: 10 }, (_, i) => [40 + i * 13.5, 5.6, 0.7, 0.7, 0, 1.15, '#3f6f2e', 1]),
  ],
  fence: [],
  trees: { size: 1.15, rows: [[-11.6, 5.5, 32, 172], [-16.5, 7, 34, 172], [-22, 8, 32, 172], [-7.2, 17, 40, 170]], gaps: [] },
  palms: [46, 47.2, 73, 74.2, 100, 101.2, 127, 128.2, 154, 155.2].map(s => [s, 5.6]),
};