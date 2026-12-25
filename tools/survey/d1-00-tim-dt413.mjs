// ĐT413 near Xuân Khanh (E of the crossing with the lane to the new houses): only the line of the street. line = the mapped middle (© OpenStreetMap contributors), shift = how far the carriageway
// that is in use since 2026 lies from it (+ = left, south), measured with the places of the Street View cameras (May 2026) and the satellite picture. Between the ends it runs over into the mapped line again within 45 m.
// The second carriageway (south, bare base in May 2026) is no street yet: d1-dt413-xuan-khanh.mjs draws it. Must be read before that file.
export default {
  name: 'Đường tỉnh 413', len: 620, reach: 0,
  line: [[21.1399822,105.4357828],[21.1400959,105.4354173],[21.1401366,105.4352399],[21.1401597,105.4351645],[21.1406591,105.4333740],[21.1408340,105.4330965],[21.1409583,105.4329819],[21.1418314,105.4321831],[21.1421808,105.4318474],[21.1424781,105.4315918],[21.1426160,105.4313420],[21.1428543,105.4308830]],
  shift: [[171,0],[216,-3.93],[228,-5.69],[240,-7.27],[252,-8.93],[261.19,-10.44],[276,-8.82],[288,-8.56],[295.91,-8.73],[314.11,-5.65],[324,-4.44],[336,-3.87],[348,-3.91],[360,-3.99],[372,-4.12],[384,-4.31],[396,-4.48],[408,-4.63],[420,-4.77],[432,-4.91],[441.51,-5.02],[453,-5.43],[498,0]],
  zone: [], pave: [], rows: [], known: [], boxes: [], fence: [], trees: { size: 1, rows: [], gaps: [] }, palms: [],
};
