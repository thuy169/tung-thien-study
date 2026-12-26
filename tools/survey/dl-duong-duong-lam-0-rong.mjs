// Đường Đường Lâm: the real width of its first two mapped pieces (metres 0 to 253, both wholly in the stretch of dl-duong-duong-lam-1.mjs): 6.2 m between the white edge lines (Street View, Jul 2024),
// the map says 9. It has to be known before the houses are set. The piece from metre 253 on also runs through the stretch of dl-duong-duong-lam-2.mjs and keeps the width of the map here (its real one: tools/road-looks.json).
export default {
  name: 'Đường Đường Lâm', len: 253, reach: 0, width: 6.2,
  line: [[21.1613105, 105.467817], [21.1609976, 105.4677114], [21.160715, 105.4675932], [21.1604509, 105.4674997], [21.1603249, 105.4674611], [21.160193, 105.4674348], [21.1598166, 105.4673661], [21.159463, 105.4672762], [21.1591094, 105.4671863]],
  zone: [], pave: [], rows: [], known: [], boxes: [], fence: [], trees: { size: 1, rows: [], gaps: [] }, palms: [],
};
