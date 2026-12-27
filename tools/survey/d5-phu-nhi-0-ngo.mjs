// Đường Phú Nhi: mouths of side roads that the map data puts 2 to 3 m away from where they are, measured from several standpoints of the Street View car (May 2026); points in metres east and north of `at`
// (= first point of the line of d5-phu-nhi-*.mjs). Must be read before those files (houses would stand on the wrong lane). A kind that client/js/landmarks.js does not know draws nothing; fields: see zz-landmarks.mjs.
export default { land: [
  { kind: 'ngo', at: [21.1503667, 105.5053799, 0, 0], u: [1, 0], v: [0, 1], keep: true, area: [[0, 0], [0.5, 0], [0.5, 0.5], [0, 0.5]], marks: [], bend: [
    // lane right between no. 4 and no. 8: s 56.9 → 60.2
    [[-56.75, 4.33], [-60.05, 4.5]],
    // Phố Trạng Trình, right: s 129.4 → 131.4
    [[-129.11, 8.22], [-131.1, 8.32]],
    // Ngõ 277, right: s 193.8 → 195.9
    [[-193.42, 11.44], [-195.5, 11.55]],
    // side road at the lake, both sides: s 759.1 → 765 (left really 9 to 15 m wide, right 10 m at the mouth and 5 m farther in)
    [[-757.92, 42.38], [-763.8, 42.95]], [[-758.38, 48.52], [-761.4, 48.8]], [[-758.41, 55.21], [-760.35, 55.4]],
    // lane with the red village gate, right: s 1067.4 → 1076
    [[-1065.61, 61.2], [-1074.15, 62.54]], [[-1073.01, 84.43], [-1076.12, 84.63]],
    // drive of the big green hall, left: it leaves through the gate at s 163, not through the painted wall at s 67 (its first point belongs to the street too and stays, so it runs on the street up to the gate)
    [[-67.93, -16.18], [-162.71, 9.58]], [[-69.37, -17.98], [-163.3, -2.1]], [[-71.4, -18.91], [-165.2, -10]], [[-73.78, -19.32], [-167.4, -14.9]],
  ], widen: [{ line: [[-730.92, -13.33], [-757.13, -12.45], [-759.86, -10.9], [-760.33, -9.89], [-763.8, 42.95], [-761.4, 48.8], [-760.35, 55.4], [-761.98, 62.42], [-766.18, 66.3], [-776.99, 74.07]], w: 7 }] },
  // the lake beside the walk (s 783-861, left), which the map data shows only as a wedge: bank along the walk measured, the far side only so far as it meets the mapped lake; the small green pond (s 961-988), its far bank guessed
  { kind: 'ao', at: [21.1503667, 105.5053799, 0, 0], u: [1, 0], v: [0, 1], keep: true, area: [[0, 0], [0.5, 0], [0.5, 0.5], [0, 0.5]], marks: [], ponds: [[[-782.8, 27.2], [-859.7, 31.6], [-866.1, 25.1], [-836.7, -16.8], [-785.6, -18]], [[-960.4, 47.4], [-986.8, 49], [-987.6, 36.5], [-983.8, 32.3], [-961.3, 31]]] },
  // the road under construction between lake and school (s 863-877, left): bare earth
  { kind: 'ngo', at: [21.1503667, 105.5053799, 0, 0], u: [1, 0], v: [0, 1], keep: true, bare: true, area: [[-861.9, 44.3], [-875.9, 45.2], [-888.4, -9.5], [-875.4, -10.4]], marks: [] },
  // Ngõ 57, right: it leaves the street at s 1125.5, not at 1100.5, where a row of shops stands: its first 58 m are cut out here (narrow strip along the mapped line) and drawn anew among the lines below
  { kind: 'ngo', at: [21.1503667, 105.5053799, 0, 0], u: [1, 0], v: [0, 1], area: [[-1101.36, 66.44], [-1145.1, 99.98], [-1143.88, 101.56], [-1100.14, 68.03]], marks: [] },
  // lanes the map data lack: new first piece of Ngõ 57; concrete road beside the plaza (s 1095.5, left; followed only as far as it was seen); alley at s 1141.5, left, up to the mapped lane behind
  { kind: 'ngo', at: [21.1503667, 105.5053799, 0, 0], u: [1, 0], v: [0, 1], keep: true, area: [[0, 0], [0.5, 0], [0.5, 0.5], [0, 0.5]], marks: [], lines: [['Ngõ 57 Đường Phú Nhi', 5.5, 0, [[-1123.48, 66.49], [-1126.65, 74.62], [-1132.16, 86.86], [-1144.5, 100.8]]], ['', 5.5, 0, [[-1093.56, 64.4], [-1094.87, 56.49], [-1099.29, 32.82]]], ['', 2.6, 0, [[-1139.46, 67.14], [-1139.85, 60.15], [-1138.11, 51.07], [-1133.08, 36.32]]]] },
] };