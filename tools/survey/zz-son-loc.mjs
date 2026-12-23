// The academy on ĐT87A and ĐT416, the fuel depot at the west end of Phố Thanh Vị, Trường THCS Trung Sơn Trầm on Phố Sơn Lộc (client/js/nt): plan J of client/js/nt/plan.js.
// Fields: see zz-heritage.mjs and zz-nga-tu.mjs. Positions: satellite pictures and Street View (May 2026), streets © OpenStreetMap contributors.
import { J0 } from '../../client/js/nt/plan.js';
import { SITE1, COURT1, BLOCKS1, BLOCKS2, SITE2, COURT2, SIDE, LANE, LANEW, CORNER, SITE3, YARD3, HOUSES3 } from '../../client/js/nt/acadplan.js';
const at = [J0.lat, J0.lon, 0, 0], u = [1, 0], v = [0, -1], spot = ([x, y], r = 3) => [[x - r, y - r], [x + r, y - r], [x + r, y + r], [x - r, y + r]], rect = ([a, b, c, d]) => [[a, c], [b, c], [b, d], [a, d]];
/** Rows of invented houses that make room (tools/keep-rows.mjs). */
export const ROWS = { cut: [SITE2, COURT2, SITE3, YARD3, CORNER], push: [{ line: LANE.slice(0, 6), by: 1.4, reach: 9, room: LANEW / 2 + 0.3 }] };
const drive = [[-3, -3], [3, -3], [3, 8.4], [-3, 8.4]].map(p => SIDE.P(...p));
export default { land: [
  { kind: 'ntacad', at, u, v, area: spot([-225, 200]), keep: true, zones: [SITE1], clear: [COURT1], marks: BLOCKS1.map(rect) },
  { kind: 'ntstrip2', at, u, v, area: spot([-250, 183]), keep: true, marks: [] },
  { kind: 'ntdepot', at, u, v, area: SITE2, keep: true, wipe: 1, bare: true, clear: [SITE2, COURT2], marks: [], place: ['Trạm cấp phát xăng dầu Phố Thanh Vị', -880, 276, -880, 290] },
  { kind: 'ntlane', at, u, v, area: CORNER, keep: true, wipe: 1, clear: [CORNER], widen: [{ line: LANE, w: LANEW, n: 'Phố Sơn Lộc' }], marks: [] },
  { kind: 'ntschool', at, u, v, area: SITE3, keep: true, wipe: 1, bare: true, clear: [SITE3, YARD3], marks: HOUSES3, place: ['Trường THCS Trung Sơn Trầm', -541.5, 491, -543, 499] },
  { kind: 'ntgate2', at, u, v, area: spot(SIDE.P(0, 5), 1), keep: true, clear: [drive], marks: BLOCKS2.map(rect), place: ['Cổng phụ Học viện Biên phòng', -394.6, 540, -393, 534] },
] };
