// Đường La Thành: mouths of side lanes that the map data puts 2 to 9 m away from where they are, measured from several standpoints of the Street View car (January 2026); points in metres east and north of `at`.
// Must be read before d5-la-thanh-4.mjs, -5 and -6 (houses would stand on the wrong lane). A kind that client/js/landmarks.js does not know draws nothing; see pho-chua-thong-0-ngo.mjs. Numbers in the notes = metres of the whole street from its south end.
export default { land: [
  { kind: 'ngo', at: [21.1466,105.5036, 0, 0], u: [1, 0], v: [0, 1], keep: true, area: [[0, 0], [0.5, 0], [0.5, 0.5], [0, 0.5]], marks: [], bend: [
    // Ngõ 6 Lê Lợi, left: 1474.2 → 1478.8, farther in 1481.3 → 1483.2
    [[373.75,-179.2],[371.88,-175.04]], [[352.32,-181],[351.55,-179.29]],
    // lane left: 1847 → 1849
    [[124.79,31.28],[122.83,30.96]], [[128.83,-8.61],[127.3,-8.8]],
    // lane left: 1889.2 → 1890.9
    [[83.02,25.53],[81.35,25.25]], [[86.1,6.66],[84.07,6.34]],
    // lane left: 1914.6 → 1917.2
    [[57.89,21.83],[55.31,21.5]], [[66.15,-25.92],[62.52,-26.46]],
    // Ngõ 3 Lê Lợi, left: 2021 → 2013.6 (the car stood opposite its mouth)
    [[-47.32,6.3],[-40.04,7.36]], [[-41.39,-5.49],[-36.62,-17.1]],
    // lane left: 2075.6 → 2078.4
    [[-101.44,-1.59],[-104.17,-1.98]], [[-96.28,-38.02],[-98.92,-38.4]],
    // lane right: 1862.5 → 1861.5
    [[107.97,39.88],[108.94,40.02]],
    // Đường Phú Hà: south arm 2125 → 2115.5, north arm 2124.8 → 2121
    [[-150.31,-8.7],[-140.91,-7.34]], [[-151.85,3.3],[-148.06,3.86]],
  ] },
] };
