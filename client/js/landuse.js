// What the open land is used for where the map says nothing about it. tools/road-looks.mjs works it out from what the cells know (mapped fields, woods and water, how far the next house is, the height
// of the land) and writes it into every cell as c.us: 15 × 15 squares of 20 m, row by row from the corner with the smallest x and z, one letter each. It is a GUESS (đoán): nobody has looked at
// these squares; openland.js, fields.js and far.js draw them by the same rules, so that all players see the same.
//   g gardens round village houses · h a few garden trees round a house that stands alone in the fields · f fields, as on the mapped ones · s rough grass and scrub · w thin wood and acacia on the hills ·
//   t yards and gardens in the town · l vacant land in the town · y ground of the army: grass and trees, nothing else · . mapped as something else, or nothing is known
// No three.js here: the tools read this file, too.
import { lonLatToWorld } from './geo.js';

export const SIDE = 20, ROWS = 15;
/** The built-up town: old streets round the citadel, Phú Thịnh, Chùa Thông down to the hospital, Sơn Lộc, Thanh Vị. Outside it a street without a word about it has verges, no pavement. Drawn by hand along the last closed rows of houses. */
let TOWN = null; const URBAN = [[21.158, 105.48], [21.158, 105.497], [21.15, 105.511], [21.1432, 105.5113], [21.137, 105.518], [21.128, 105.5155], [21.1185, 105.5035], [21.1095, 105.5005], [21.1065, 105.4945], [21.1095, 105.486], [21.1105, 105.474], [21.1155, 105.474], [21.1175, 105.488], [21.129, 105.4935], [21.1345, 105.489], [21.145, 105.489], [21.15, 105.48]];
export const inside = (x, z, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const a = r[i], b = r[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
export const urban = (x, z) => { TOWN ||= URBAN.map(([a, b]) => lonLatToWorld(b, a)); return inside(x, z, TOWN); };
/** Smooth random hills from 0 to 1, about one per metre (as in cuts.js). */
export function hills(x, z, seed = 0) { const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), h = (p, q) => { const s = Math.sin(p * 127.1 + q * 311.7 + seed * 74.7) * 43758.5453; return s - Math.floor(s); }; return (h(i, j) * (1 - a) + h(i + 1, j) * a) * (1 - b) + (h(i, j + 1) * (1 - a) + h(i + 1, j + 1) * a) * b; }
/** The letter for a spot: d = metres to the next house, n = houses within about 50 m, field = mapped farmland, camp = ground of the army, high = on a hill. */
export function use(x, z, { d, n, field, camp, high }) {
  if (camp) return 'y'; if (field) return n >= 4 && d < 26 ? 'g' : d < 17 ? 'h' : '.'; if (urban(x, z)) return d < 25 ? 't' : 'l';
  if (d < 30) return n >= 2 ? 'g' : 'h'; const k = hills(x / 70, z / 70, 61); if (d < 48 && k < 0.42) return 's'; if (high) return k < 0.6 ? 'w' : 's'; return hills(x / 170, z / 170, 62) < 0.27 ? 's' : 'f';
}
