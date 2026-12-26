// Phố Sơn Lộc from the fork on ĐT416 to Phố Thanh Vị: only the line of the street. line = the mapped middle (© OpenStreetMap contributors), shift = where the yellow line really runs (+ = left, south-west),
// measured with the places of the Street View cameras (May 2026) at 24 spots; the walls on both sides agree with it. Beyond s 211 the map data has no name for the street yet (zz-son-loc.mjs gives it one),
// so only its corners there move; between s 400 and 460 the drawn middle lies up to 1.6 m beside the real one. Must be read before pho-son-loc.mjs.
export default {
  name: 'Phố Sơn Lộc', len: 512, reach: 0, width: 4.6,
  line: [[21.111406, 105.491616], [21.111525, 105.491331], [21.111739, 105.490774], [21.111876, 105.49034], [21.11196, 105.489858], [21.112013, 105.489696], [21.112043, 105.489628], [21.112157, 105.489373], [21.11226, 105.489059], [21.112383, 105.488837], [21.112495, 105.488705], [21.112502, 105.488699], [21.112916, 105.488347], [21.113645, 105.48754], [21.113706, 105.487496]],
  shift: [[0, 0], [20, 2.3], [50, 2.5], [75, 2.1], [90, 1.7], [110, 0.85], [140, 1], [170, 0.7], [190, -0.6], [202, -1.3], [230, -1.1], [255, -1.2], [273, -1.35], [287, -0.7], [299, 0], [315, -0.4], [327, -1], [350, -0.95], [365, -0.5], [384, 0.1], [388, 0], [512, 0]],
  zone: [], pave: [], rows: [], known: [], boxes: [], fence: [], trees: { size: 1, rows: [], gaps: [] }, palms: [],
};
