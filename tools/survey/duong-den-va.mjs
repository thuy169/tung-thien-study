// Đường Đền Và, metres 20 to 930: from the temple across the fields to the bend before the first houses, noted by eye in Street View (from s 300 Google car, May 2026; before that pictures of a visitor, December 2023).
// Looked at along the road every 90 to 150 m, so the open country on both sides is certain, small things (single poles, bushes) are not counted. Only what was seen is written down; no picture is copied.
// s = metres from the temple end, e = metres to the side, + = left (north), - = right (south). line = middle of the road (© OpenStreetMap contributors).
// There are NO houses beside this stretch except the compound at its very beginning (left) and one tin shed (left, s 578-592). s 930-1612, where the rows of houses are, is NOT surveyed yet.
// Left out: heaps of earth and concrete pipes of a building site on the left (s 330-520, seen May 2026), it will change soon.
export default {
  name: 'Đường Đền Và', len: 978, reach: 5,
  line: [[21.138255,105.486615],[21.138458,105.487259],[21.139022,105.489210],[21.139209,105.489862],[21.139467,105.490862],[21.139518,105.491061],[21.139970,105.492674],[21.140149,105.493308],[21.140514,105.494403],[21.141243,105.495438]],
  drop: [],
  zone: [[20, 930, 3.2, 40], [20, 930, -40, -3.2]],
  pave: [],
  rows: [],
  known: [[43.1, 1, 1, '#d8cfb8', 'm', 'd', 'n', -1, 0]],
  boxes: [
    // shed clad with blue, rust and green sheets behind a fence of the same sheets
    [585, 6, 7, 0.05, 0, 2.6, '#5a7a6a', 1], [583, 10, 5, 3, 0, 4.2, '#4a6680', 1], [583, 10, 5.2, 3.2, 4.2, 4.35, '#7a5a40', 0],
  ],
  fence: [],
  // old spreading trees: the left row runs from the temple into the fields, on the right only a short row near s 300; bushes and small trees again before the bend
  trees: { size: 1.25, rows: [[4.8, 8.5, 22, 330], [-5, 8.5, 262, 330], [5, 14, 886, 928], [-5.2, 7, 862, 928]], gaps: [[1, 66, 79]] },
  palms: [],
};
