// Phố Lê Lợi: side lanes whose mouths the map data puts 2 to 12 m away from where they are. Measured from two standpoints of the Street View car each (May 2026); points in metres east and north of `at`.
// Must be read before pho-le-loi-2.mjs and pho-le-loi-3.mjs (houses would stand on the wrong lane). A kind that client/js/landmarks.js does not know draws nothing; see pho-chua-thong-0-ngo.mjs. s = metres from the river end.
export default { land: [
  { kind: 'ngo', at: [21.1447, 105.5055, 0, 0], u: [1, 0], v: [0, 1], keep: true, area: [[0, 0], [0.5, 0], [0.5, 0.5], [0, 0.5]], marks: [], bend: [
    // Ngõ 10, left: s 670.4 → 672, 670.1 → 671.6
    [[-5.73, 306.22], [-5.72, 304.62]], [[6.66, 306.78], [6.67, 305.1]],
    // Ngõ 8, left: s 865.3 → 862.2, 865 → 862.6
    [[-0.87, 111.4], [-0.98, 114.5]], [[20.31, 112.41], [20.23, 114.81]],
    // Ngõ 6, left: s 952.2 → 950.9
    [[1.03, 24.52], [1, 25.82]],
    // the lane beside the motorbike workshop, left (its mouth and width: mouths in pho-le-loi-3.mjs): s 999.9 → 995
    [[35.21, -22.4], [35.1, -17.51]],
    // Ngõ 3, right: s 976 → 972.6, 974.3 → 972.3
    [[1.87, 0.74], [1.75, 4.13]], [[-14.28, 1.87], [-14.35, 3.86]],
    // the narrow lane between the houses 1083 and 1090, right (its mouth and width: mouths in pho-le-loi-3.mjs): s 1100.8 → 1089.1, 1101.4 → 1089.9, 1097.8 → 1091.2
    [[-16.29, -123.99], [-16.26, -112.29]], [[-30.09, -124.55], [-30.07, -113.05]], [[-41.58, -120.93], [-41.57, -114.33]],
  ] },
] };
