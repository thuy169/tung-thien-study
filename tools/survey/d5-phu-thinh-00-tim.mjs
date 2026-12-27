// Đường Phú Thịnh, metres 0 to 213 of its middle line (from the junction with Đường La Thành): only the line of the street, which the map data draw as one road without a divider here.
// The real carriageway is about 22 m wide with a row of concrete blocks in its middle (s 62-245, Street View January 2026), and its middle lies 2.5 to 3.2 m north-east of the mapped one (places of the
// Street View cameras on both halves, satellite picture). shift: + = left (south-west). The houses are in d5-phu-thinh-1.mjs. Must be read before that file.
export default {
  name: 'Đường Phú Thịnh', len: 239, reach: 0,
  line: [[21.1462096, 105.4976565], [21.1463607, 105.4974167], [21.1465352, 105.4971967], [21.1467318, 105.4969987], [21.1469294, 105.4968011], [21.1471279, 105.4966046], [21.1473291, 105.4964112], [21.1475316, 105.4962194], [21.1477342, 105.4960261]],
  width: 22, shift: [[6, 0], [30, -3], [60, -3.2], [155, -3.1], [200, -2.6], [213.5, -2.4], [225, 0], [240, 0]],
  zone: [], pave: [], rows: [], known: [], boxes: [], fence: [], trees: { size: 1, rows: [], gaps: [] }, palms: [],
};