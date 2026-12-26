// Phố Chùa Thông: side lanes whose mouths the map data puts 3 to 11 m away from where they are. Measured from two or three standpoints of the Street View car each (May 2026); points in metres east and north of `at`.
// Must be read before pho-chua-thong-3.mjs (houses would stand on the wrong lane). A kind that client/js/landmarks.js does not know draws nothing; fields: see zz-landmarks.mjs. s = metres along the street, as in pho-chua-thong-3.mjs.
export default { land: [
  { kind: 'ngo', at: [21.13, 105.5075, 0, 0], u: [1, 0], v: [0, 1], keep: true, area: [[0, 0], [0.5, 0], [0.5, 0.5], [0, 0.5]], marks: [], bend: [
    // the narrow lane beside the corner house, left: s 1047.6 → 1046 and 1046.6 (its mouth and width: mouths in pho-chua-thong-2.mjs; worked out from the fronts on both sides of it)
    ...[[[-697.26, -641.39], [-697.75, -642.25]], [[-692.28, -643.97], [-692.95, -645.39]]],
    // the lane opposite the furniture row, right: s 1354.6 → 1358.4
    ...[[[-516.72, -390.61], [-514.41, -387.53]]],
    // the lane beside the appliance store, right: s 1433 → 1431.8, 1434.3 → 1432.4, 1436.2 → 1435
    ...[[[-469.7, -328.08], [-470.52, -329.01]], [[-449.23, -343.32], [-450.45, -344.75]], [[-405.64, -376.71], [-406.4, -377.61]]],
    // the lane between the grocery and the vet, left: s 1636.8 → 1640.6, 1638.1 → 1641.2
    ...[[[-329.25, -180.61], [-325.73, -179.11]], [[-339.61, -162.83], [-337.02, -161.16]]],
    // Ngõ 35, left: s 1724.9 → 1721.2
    ...[[[-254.38, -133.86], [-257.51, -135.75]]],
    // Ngõ 37, left: s 1776.7 → 1773, 1776.3 → 1772.7, 1773.3 → 1771.6
    ...[[[-209.78, -107.45], [-212.96, -109.31]], [[-213.96, -101.15], [-217.05, -103.01]], [[-228.98, -81.68], [-230.45, -82.59]]],
    // Ngõ 41, left: s 2010.9 → 2003.8
    ...[[[-6.51, 9.04], [-12.69, 5.62]]],
    // the narrow way beside the tyre shop, left: s 2210.3 → 2206.7, 2209.7 → 2206.7
    ...[[[167.91, 105.84], [164.75, 104.08]], [[160.7, 117.63], [158.06, 116.15]]],
    // the lane beside the noodle shop, left: s 2107.2 → 2117.6
    ...[[[64.89, 78.81], [73.96, 83.83]]],
    // the lane beside the brick house, right: s 1859.9 → 1853.4
    ...[[[-133.01, -74], [-138.59, -77.25]]],
    // the boulevard, left: its two carriageways are 7.5 m wide: s 1861.5 → 1860.2, 1861.3 → 1860
    ...[[[-136.47, -64.57], [-137.85, -64.85]], [[-140.82, -57.37], [-142, -58.01]]],
    // its other carriageway: s 1868.8 → 1869.6
    ...[[[-130.36, -60.62], [-129.69, -60.18]]],
    // the road through the gate of the new estate, left: s 2286.4 → 2276, 2285 → 2274.6, 2283.6 → 2273.6, 2281.5 → 2275
    ...[[[234.49, 142.57], [225.43, 137.48]], [[227.8, 151.65], [218.73, 146.56]], [[217.3, 167.49], [208.59, 162.54]], [[210.89, 174.68], [205.16, 171.51]]],
  ], widen: [{ line: [[-514.41, -387.53], [-330.44, -560.35]],  w: 3.5,  n: ""}, { line: [[-12.69, 5.62], [-38.3, 62.44]],  w: 2.8,  n: "Ngõ 41 phố Chùa Thông"}, { line: [[164.75, 104.08], [158.06, 116.15], [145.08, 141.17], [141.2, 146.71], [135.92, 150.04], [124.62, 155.77], [112.29, 165], [106.42, 174.96], [93.49, 190.32], [90.74, 194.57], [81.41, 206.27], [63.86, 227.38], [58.47, 232.98], [37.86, 258.59], [34.26, 264.17], [33.97, 275.8], [34.49, 289.09], [36.21, 294.12], [42.38, 294.94]],  w: 2,  n: ""}, { line: [[-138.59, -77.25], [-116.8, -115.18]],  w: 3,  n: ""}, { line: [[-137.85, -64.85], [-142, -58.01], [-140.82, -57.37], [-191.09, 20.96]],  w: 7.5,  n: ""}, { line: [[-129.69, -60.18], [-160.72, -8.63]],  w: 7.5,  n: ""}] },
] };
