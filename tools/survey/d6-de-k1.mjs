// Đường Đê, the dyke road along the Red River, metres 6-1440 (dot-6/tim-de.json). Noted by eye in Street View (Google car, May 2026), one place every 122 m; no picture is copied. The dyke itself stands in client/js/dike.js and tools/dike.mjs.
// s = metres along line, e = metres to the side, + = left (north, river side), - = right (south, town side). From 854 to 1220 the car drove on the lower road beside the dyke, so the crest there was seen only from its ends.
// Seen: grass slopes on both sides; trees at the foot on the right 0-60, a thicket on the left 226-262, fields and bananas on the river side, bamboo and trees on the river slope 860-1130, bare grass from 1180.
// Houses: only the small yellow house on the right at 797, just behind the crossing at 742; the others stand 50 m and more away and stay as the map has them. EMPTY on purpose: everything else within 40 m.
export default {
  name: 'Đường Đê', len: 1469, reach: 30,
  line: [[21.157726,105.4823342],[21.1575579,105.4826582],[21.1574841,105.4828333],[21.1573903,105.4831677],[21.1573377,105.4833486],[21.1571798,105.4838898],[21.1571409,105.484165],[21.1571076,105.4843895],[21.1570011,105.4846021],[21.1567248,105.485495],[21.15662,105.4858903],[21.1565328,105.4862711],[21.1563746,105.486933],[21.1561897,105.487598],[21.1558541,105.4888795],[21.1558025,105.4891561],[21.155658,105.4898458],[21.1555617,105.4903052],[21.1553204,105.491455],[21.1552615,105.4917428],[21.15519,105.4921814],[21.1550803,105.4930143],[21.1550524,105.4932224],[21.1549468,105.4945289],[21.1548877,105.4958566],[21.1548778,105.4960776]],
  zone: [[6, 1440, 4, 40], [6, 1440, -40, -4]],
  drop: [], pave: [], rows: [{ e: -8, d: 5, list: [[793, 801, 1, '#d8c078', ['t', '#a5523f'], 'd', 'n', -1, 0]] }],
  known: [],
  boxes: [],
  trees: { size: 1, rows: [], gaps: [] },
  plants: [[14, -7, 'muong', 1.1], [19, -9, 'muong', 1.1], [24, -8, 'muong'], [30, -9, 'keo'], [37, -8, 'muong'], [46, -9, 'keo'], [232, 8, 'xacu'], [239, 7.4, 'nhan'], [246, 8, 'xacu'], [253, 7.6, 'muong'], [260, 8.4, 'bui'], [768, 13.5, 'muong'], [774, 13.5, 'nhan'], [786, -13.5, 'nhan'], ...Array.from({ length: 16 }, (_, i) => [866 + i * 17, 13.2 + (i * 7) % 4 * 0.6, i % 3 ? 'tre' : 'muong', 1.1])],
  palms: [], clear: [],
};
