// Phố Trần Hưng Đạo: the narrow lane between the red-orange house and the banyan at Ngõ 1 (left, s 109-113). The map data leads it through the houses beside it; Street View (Google car, May 2026) shows it here. Ngõ 1 itself keeps its place, but is 3.6 m wide.
// Must be read before pho-tran-hung-dao.mjs (houses would stand on the wrong lane). A kind that client/js/landmarks.js does not know draws nothing; points in metres east and north of `at`.
export default { land: [
  { kind: 'ngo', at: [21.13, 105.5075, 0, 0], u: [1, 0], v: [0, 1], keep: true, area: [[0, 0], [0.5, 0], [0.5, 0.5], [0, 0.5]], marks: [], bend: [[[-627.48,1143.79], [-631.27,1145.61]]],
    widen: [{ line: [[-631.49,1166.05],[-631.27,1145.61],[-623.43,1121.39],[-628.13,1115.11]], w: 2.6, n: '' }, { line: [[-631.49,1166.05],[-706.67,1202.12]], w: 3.6, n: '' }] },
] };
