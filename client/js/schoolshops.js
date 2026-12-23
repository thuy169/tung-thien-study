// The houses along ĐT416 that one can walk into, on the outlines of houses that really stand there (tools/school-vicinity.json), scattered along the street as the user
// wished. Which of them really are shops, and of which trade, is known for some only (grocery, phở, hairdresser's); the others are the game's own.
// at: corner of the front, dir: along the front (the house lies to its left-hand side), w and d: width and depth, lv: storeys, roof: 'f' flat or the colour of a pitched roof.
// Plain numbers, no imports: tools/apply-survey.mjs reads this file, too, and takes these houses out of the map cells.
export const WALKIN = [
  { shop: 'taphoa', at: [170.7,-296.7], dir: [-0.309,0.9511], w: 8.2, d: 8, lv: 1, paint: '#8fc4a8', roof: '#7b8169' },
  { shop: 'pho', at: [165,-279.6], dir: [-0.2588,0.9659], w: 5.8, d: 20.5, lv: 1, paint: '#e0c98f', roof: '#a46f5d' },
  { shop: 'nhasach', at: [159.7,-247.4], dir: [-0.1736,0.9848], w: 6.2, d: 9.6, lv: 1, paint: '#c9c2b4', roof: '#677162' },
  { shop: 'banhmi', at: [150.6,-206.1], dir: [-0.1392,0.9903], w: 5.9, d: 7.6, lv: 1, paint: '#d9d6cf', roof: '#a5644f' },
  { shop: 'dienthoai', at: [138.3,-134.1], dir: [-0.0906,0.9959], w: 7.3, d: 7.5, lv: 1, paint: '#c4c2ba', roof: '#557167' },
  { shop: 'thuoc', at: [131.3,-117.2], dir: [0,1], w: 7, d: 9.4, lv: 1, paint: '#e6dcc0', roof: '#935449' },
  { shop: 'cattoc', at: [126.2,-97.7], dir: [0,1], w: 7.2, d: 9.2, lv: 1, paint: '#c9c4bb', roof: '#976050' },
  { shop: 'vpp', at: [127.3,-80.9], dir: [-0.0384,0.9993], w: 5.8, d: 7.8, lv: 1, paint: '#d8d8d4', roof: '#72594a' },
  { shop: 'photo', at: [124.8,-47], dir: [-0.0436,0.999], w: 6, d: 7.6, lv: 1, paint: '#d8cdb4', roof: 'f' },
  { shop: 'com', at: [101.7,42.3], dir: [-0.0436,0.999], w: 5.8, d: 7.6, lv: 1, paint: '#dcc79a', roof: '#956158' },
  { shop: 'trasua', at: [26.5,154.2], dir: [-0.766,0.6428], w: 7.8, d: 7.6, lv: 1, paint: '#d2a052', roof: '#a3564b' },
  { shop: 'suaxe', at: [10,174], dir: [-0.766,0.6428], w: 9, d: 7.6, lv: 1, paint: '#8fa3a3', roof: '#46787c' },
  { at: [138.9,-141.1], dir: [-0.0906,0.9959], w: 6.6, d: 7.5, lv: 1, paint: '#c4c2ba', roof: '#557167' },
  { at: [153.5,-219.5], dir: [-0.108,0.9942], w: 6.4, d: 7.5, lv: 1, paint: '#d8a98a', roof: '#a36e61' },
  { at: [166.4,-288.3], dir: [-0.319,0.9478], w: 6, d: 9.4, lv: 1, paint: '#b5a68c', roof: '#6e604d' },
  { at: [133.2,-64.6], dir: [0.0523,0.9986], w: 5.5, d: 17.1, lv: 2, paint: '#b9cbd6', roof: '#9e7164' },
  { at: [-7,172.6], dir: [0.6428,-0.766], w: 6.6, d: 7.5, lv: 1, paint: '#b7b2a6', roof: '#5e5146' },
  { at: [121.9,-1.7], dir: [-0.061,0.9981], w: 5.5, d: 18.2, lv: 2, paint: '#e2e8ec', roof: '#a56a61' },
];
/** Corners of such a house. */
export const plotOf = ({ at: [x, z], dir: [ux, uz], w, d }) => [[0, 0], [w, 0], [w, d], [0, d]].map(([u, v]) => [x + ux * u + uz * v, z + uz * u - ux * v]);
