// Phố Cầu Trì: two side lanes whose mouths the map data puts 3 to 4 m away from where they are, measured from three standpoints of the Street View car each (May 2026); points in metres east and north of `at`.
// Must be read before pho-cau-tri.mjs (houses would stand on the wrong lane). A kind that client/js/landmarks.js does not know draws nothing; fields: see zz-landmarks.mjs. s = metres along the street, as in pho-cau-tri.mjs.
export default { land: [
  { kind: 'ngo', at: [21.126126, 105.502273, 0, 0], u: [1, 0], v: [0, 1], keep: true, area: [[0, 0], [0.5, 0], [0.5, 0.5], [0, 0.5]], marks: [], bend: [
    // Ngõ 7, left: s 346 → 350.3
    [[-116.52, 314.14], [-118.65, 317.7]], [[-122.63, 310.19], [-124.63, 314.07]], [[-127.57, 307.23], [-129.76, 310.95]], [[-134.79, 303.02], [-136.8, 307.14]], [[-142.55, 299.88], [-144.44, 302.39]],
    // the lane beside the small supermarket, right: s 240 → 243.2
    [[-51.44, 231.76], [-52.71, 234.92]], [[-37.52, 239.7], [-38.12, 241.48]], [[-30.31, 244.05], [-30.82, 244.76]],
  ] },
] };
