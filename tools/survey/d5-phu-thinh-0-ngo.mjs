// Đường Phú Thịnh: mouths of side streets that the map data puts metres away from where they are. Must be read before d5-phu-thinh-1.mjs.
// Đường Đền Và was rebuilt as a wide street (Google satellite picture and Street View, January 2026): its middle meets Đường Phú Thịnh at s 51.5 instead of 60.3 and runs 6 to 9 m farther south-east for its first 90 m.
// A kind that client/js/landmarks.js does not know draws nothing; fields: see zz-landmarks.mjs. u, v = east and north; points in metres from `at` (the first point of the middle line of Đường Phú Thịnh).
const LAT0 = 21.1462096, LON0 = 105.4976565, KX = 111320 * Math.cos(21.109138 * Math.PI / 180), KY = 110750, M = (la, lo) => [(lo - LON0) * KX, (la - LAT0) * KY];
export default { land: [
  { kind: 'ngo', at: [LAT0, LON0, 0, 0], u: [1, 0], v: [0, 1], keep: true, area: [[0, 0], [0.5, 0], [0.5, 0.5], [0, 0.5]], marks: [], bend: [
    [M(21.1465376, 105.4971942), M(21.1464861, 105.4972587)],      // the junction itself, on both streets: s 60.3 → 51.5
    [M(21.1462623, 105.4970681), M(21.1462121, 105.4971314)],      // s 50.6 → 42, e 31.7
    [M(21.1457518, 105.4968246), M(21.1456772, 105.4969269)],      // s 33.4 → 30, e 91.2
    [M(21.1472007, 105.4965321), M(21.1471606, 105.4965731)], [M(21.1470305, 105.4962588), M(21.1469826, 105.4963618)],      // the little lane beside the light blue house: s 160.9 → 154.8, 165.9 → 154.8 (e 29.5)
    [M(21.1499399, 105.4937185), M(21.1499795, 105.4936763)], [M(21.1499929, 105.4937750), M(21.1500325, 105.4937328)], [M(21.1500913, 105.4938798), M(21.1501309, 105.4938375)], [M(21.1501131, 105.4939002), M(21.1501501, 105.4938607)], [M(21.1501616, 105.4939614), M(21.1501763, 105.4939458)],      // little lane on the right: s 582.2 → 588.4
    [M(21.1507821, 105.4926898), M(21.1507980, 105.4926728)], [M(21.1505598, 105.4925783), M(21.1506045, 105.4925306)], [M(21.1504647, 105.4925600), M(21.1504876, 105.4925355)],      // the other end of Ngõ Phú Mai on the left: s 723.7 → 726.2, straight away from the street
  ] },
] };
