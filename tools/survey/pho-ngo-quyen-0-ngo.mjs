// Phố Ngô Quyền: mouths of side roads that the map data puts 2 to 5 m away from where they are, measured from several standpoints of the Street View car (May 2026); points in metres east and north of `at`.
// Must be read before pho-ngo-quyen.mjs (houses would stand on the wrong lane). A kind that client/js/landmarks.js does not know draws nothing; fields: see zz-landmarks.mjs. s = metres along the street, as in pho-ngo-quyen.mjs.
export default { land: [
  { kind: 'ngo', at: [21.146210, 105.497656, 0, 0], u: [1, 0], v: [0, 1], keep: true, area: [[0, 0], [0.5, 0], [0.5, 0.5], [0, 0.5]], marks: [], bend: [
    // the road to Đường La Thành, left: s 55 → 47.5 (the corner house begins at 47.6)
    [[32.07, -45.18], [27.5, -38.73]], [[32.91, -38.05], [28.68, -31.76]], [[34.96, -31.49], [31.02, -26.41]], [[38.83, -26.51], [35.34, -22.13]], [[42.23, -23.22], [39.7, -19.64]], [[46.95, -19.57], [45.46, -17.39]],
    // lane left: s 217 → 213.3
    [[140.77, -164.44], [138.45, -161.86]], [[159.24, -149.38], [156.12, -145.62]],
    // lane left: s 274 → 275.7
    [[179.54, -206.9], [180.55, -208.01]],
    // lane right, s 313: further in it runs 1.5 m nearer to the end of the street
    [[186.52, -251.44], [187.51, -252.74]], [[174.47, -260.88], [175.75, -262.11]],
  ] },
] };
