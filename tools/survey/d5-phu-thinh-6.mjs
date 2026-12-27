// Vòng xoay Đường Phú Thịnh - Đường tránh khu vực Sơn Tây - cầu Vĩnh Thịnh: what stands on the round island, seen in Street View (Google car, July 2024; the older user picture of March 2023 still shows a wood of thin acacias
// there: it is gone, only grass, red earth and one tall lamp mast are left). No picture is copied. Every road of the junction is the mapped one (© OpenStreetMap contributors); its ring is 12 m wide (tools/road-looks.json).
// The line is NOT a street: it runs dead west through the middle of the island, s = 200 is the middle, so s = 200 - metres east, e = metres south (a ring is easier that way).
// Seen: kerb red and white, low brick kerb wall behind a paved strip, fourteen blue boards with a white arrow, mast with a crown of lamps. "đoán" = guessed: the height of the mast (25 m); the palms and small trees on the outer
// islands stand where some were seen, not tree for tree. No house stands on any island: zone keeps invented ones away.
const M = 200, rad = Math.PI / 180, at = (r, a) => [M - r * Math.cos(a * rad), -r * Math.sin(a * rad)], E = (x, n) => [M - x, -n];
// a piece of a ring: radius, angle (0 = east, 90 = north), half length, half depth, y0, y1, colour
const arc = (r, a, hs, he, y0, y1, c, solid) => [...at(r, a).map(v => +v.toFixed(2)), hs, he, y0, y1, c, solid, 90 - a], every = (n, f, o = 0) => Array.from({ length: n }, (_, i) => f(o + i * 360 / n, i));
export default {
  name: 'Đường Phú Thịnh', len: 400, reach: 1,
  line: [[21.155063, 105.4823606], [21.155063, 105.4785126]],
  lanes: [], rows: [], known: [], drop: [],
  zone: [[104, 262, -62, 62], [70, 110, -46, 46]],
  clear: [[152, 248, -47, 47]],
  boxes: [
    ...every(48, (a, i) => arc(45.4, a, 2.99, 0.12, 0, 0.3, i % 2 ? '#c8342c' : '#e8e6e0', 1)), ...every(30, (a) => arc(42.6, a, 4.48, 0.14, 0, 0.4, '#a8482f', 1)),
    ...every(14, (a) => arc(43.6, a, 1.15, 0.03, 0.75, 1.6, '#1f4ab0', 0), 6), ...every(14, (a) => arc(43.64, a, 0.8, 0.03, 1.08, 1.28, '#f2f4f6', 0), 6), ...every(14, (a) => arc(43.57, a, 0.06, 0.03, 0, 0.8, '#d8d8d4', 0), 6),
    [M, 0, 0.9, 0.9, 0, 0.7, '#a8a69e', 1], [M, 0, 0.22, 0.22, 0.7, 12, '#a4a8aa', 1], [M, 0, 0.15, 0.15, 12, 24.4, '#a4a8aa', 0], [M, 0, 1.3, 1.3, 24.4, 24.6, '#7f8486', 0],
    ...[[1.3, 0], [-1.3, 0], [0, 1.3], [0, -1.3], [0.95, 0.95], [-0.95, 0.95], [0.95, -0.95], [-0.95, -0.95]].map(([x, y]) => [M + x, y, 0.24, 0.24, 24.6, 25.1, '#e4e6e6', 0]),
  ],
  fence: [], trees: { size: 1, rows: [], gaps: [] },
  plants: [[78, 14, 'sau', 0.8], [71, 21, 'sau', 0.8], [64, 27, 'sau', 0.8], [58, 40, 'sau', 0.8], [62, 52, 'sau', 0.8], [84, 8, 'buitron', 0.8], [74, 14, 'buihoa', 0.8], [66, 18, 'buitron', 0.8], [12, 64, 'sau', 0.8], [-70, 8, 'buitron', 0.8], [-66, 5, 'buihoa', 0.8], [-34, -62, 'buitron', 0.8], [66, -14, 'buitron', 0.8], [74, -10, 'buihoa', 0.8]].map(([x, n, k, z]) => [...E(x, n), k, z]),
  palms: [[68, 30], [60, 34], [80, 20], [18, 63], [70, -12], [82, -10]].map(p => E(...p)),
};
