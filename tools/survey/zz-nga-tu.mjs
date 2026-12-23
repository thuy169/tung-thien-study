// The crossroads at the hospital with everything round it (client/js/nt/*.js), all in the plan J of client/js/nt/plan.js: u = metres east, v = metres south.
// Measured on satellite pictures, looked at in Street View (May 2026); outlines of the hospital's buildings © OpenStreetMap contributors. Fields: see zz-heritage.mjs;
// wipe: also what the survey of the streets had put there goes (the planted strips, walls, trees and houses that stood in the middle of the real crossroads); lines: the streets for cars, police and the small maps.
import { J0, STRIP, FUELR, FUELB, AREA, LINES, GARDEN, FLATS, SHOPROWS, H, HOTHERS, GATE, frame } from '../../client/js/nt/plan.js';
const at = [J0.lat, J0.lon, 0, 0], u = [1, 0], v = [0, -1], box = (F, a0, a1, b0, b1) => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]].map(q => F.P(...q));
const spot = ([x, y], r = 3) => [[x - r, y - r], [x + r, y - r], [x + r, y + r], [x - r, y + r]], F = FLATS, round = Array.from({ length: 16 }, (_, i) => F.P(Math.cos(i * Math.PI / 8) * F.r, Math.sin(i * Math.PI / 8) * F.r));
void frame; void GARDEN; void GATE;
export default { land: [
  { kind: 'ntground', at, u, v, area: AREA, wipe: 1, bare: true, clear: [AREA], lines: LINES, marks: [], place: ['Ngã tư Viện 105 (Phố Tùng Thiện – Chùa Thông)', -23, 42, 30, -60] },
  { kind: 'ntstrip', at, u, v, area: spot([STRIP.u, 330]), keep: true, marks: [] },
  ...[['ntfuelr', FUELR, ['Cây xăng đỏ Phố Tùng Thiện', 11, 111, 20, 103]], ['ntfuelb', FUELB, ['Cây xăng xanh Phố Tùng Thiện', -19, 155, -30, 146]]].map(([kind, F, place]) => ({ kind, at, u, v, area: F.ground, keep: true, wipe: 1, bare: true, clear: [F.ground], marks: [F.house, F.roof], place })),
  { kind: 'ntlights', at, u, v, area: spot([0, 0]), keep: true, marks: [] },
  { kind: 'ntshops', at, u, v, area: spot([-30, -8]), keep: true, marks: SHOPROWS.map(r => box(r, 0, r.len, 0, -r.deep)) },
  { kind: 'nthospital', at, u, v, area: spot(H.P(43, 30)), keep: true, marks: [box(H, 0, H.A, 0, H.B), ...HOTHERS.map(o => o.pts)], place: ['Bệnh viện 105 – cổng chính', 13.6, 26.4, 60, 30] },
  { kind: 'ntwards', at, u, v, area: spot(H.P(43, 12)), keep: true, marks: [box(H, 0, H.A, 0, 24)] },
  { kind: 'ntflats', at, u, v, area: spot(F.at), keep: true, marks: [box(F, ...F.E), box(F, ...F.W), round], place: ['Chung cư Thanh Vị', -52.6, 71.6, -68, 92] },
] };
