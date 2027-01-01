// The academy behind the yellow wall of ĐT87A (Phố Thanh Vị), the side gate on ĐT416, the fuel depot farther west: where things stand. Plan J of plan.js (u = metres east,
// v = metres south). Lines of the street © OpenStreetMap contributors; gate, buildings and walls read off satellite pictures (good to about 3–6 m); looks: Street View May 2026 and
// December 2023, press photographs of the gate. It is a guarded compound: only what is seen from the street is built, nobody gets in.
import { frame } from './plan.js';

/** The middle of ĐT87A between its two carriageways, from the crossroads to the west. */
export const ROAD = [[-2.5, -10.3], [-13.6, -2.7], [-37.8, 13.5], [-56.8, 26.7], [-102, 62.55], [-114.7, 77.9], [-130.9, 90.2], [-209.8, 151.6], [-288.6, 212.9], [-419.2, 314.6], [-443.3, 326.5], [-464.4, 332.1]];
const SEG = (() => { let s = 0; return ROAD.slice(1).map((b, i) => { const a = ROAD[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]), q = { a, l, d: [(b[0] - a[0]) / l, (b[1] - a[1]) / l], s }; s += l; return q; }); })();
/** s metres along the street, e metres to its left (south-east, the side of the academy) → [u, v]. */
export const ALONG = (s, e = 0) => { const q = SEG.find(g => s <= g.s + g.l) || SEG.at(-1), t = s - q.s; return [q.a[0] + q.d[0] * t - q.d[1] * -e, q.a[1] + q.d[1] * t - q.d[0] * e]; };

/** The main gate: a = to the right when you look at it from the street, b = into the compound (b = −1 · the second axis of the frame). Both ends of its canopy lie at a = ±11.4. */
export const GATE1 = { at: [-272.7, 226.4], a: [-0.9962, 0.0872], b: [0.0872, 0.9962] };
const G1 = (a, b) => [GATE1.at[0] + GATE1.a[0] * a + GATE1.b[0] * b, GATE1.at[1] + GATE1.a[1] * a + GATE1.b[1] * b];
/** The wall: first piece from the corner of the apartment house to the gate, second one from the gate on to the west. It stands 19.6 m from the middle of the street. */
export const WALL1 = [[-85.4, 71.9], [-100.2, 85.2], [-111, 95.5], ALONG(164.5, 19.6), ALONG(344, 19.6), G1(-11.6, 0)];
export const WALL2 = [G1(11.6, 0), ALONG(377, 19.6), ALONG(487.5, 19.6)];
/** Open ground in front of the gate, down to the street. */
export const COURT1 = [ALONG(339, 10.45), ALONG(352, 10.45), ALONG(379, 10.45), ALONG(377.5, 18.9), G1(11.4, -0.2), G1(11.4, 1.4), G1(-11.4, 1.4), G1(-11.4, -0.2), G1(-12, -8.6), ALONG(343.6, 19.2)];
/** The plain wall round the rest of the compound: behind the shops of Phố Tùng Thiện, round the old school, behind the shops of ĐT416 (open at the side gate). */
export const BACK1 = [[-42.6, 121.9], [-36, 125.8]];
export const BACK2 = [[-42.4, 171.6], [-42.5, 303.5], [-131.5, 303.5], [-135.5, 399], [-135.5, 431], [-42.8, 431], [-42.8, 541.5], [-147.5, 541.5], [-147.5, 521], [-187, 521], [-187, 538.5], [-252, 538.5], [-321, 527], [-329, 516], [-384, 513.5]];
export const BACK3 = [[-400.5, 513.5], [-404.5, 395], [-398, 330], ALONG(487.5, 19.6)];
/** Blocks inside: [u0, u1, v0, v1, storeys, kind]: 'main' = long white house with open galleries and columns, 'house' = plain block, 'hall' = red roof, 'arch' = round roof, 'flat' = plain block with a flat grey roof. Places, sizes and the colour of the roofs: satellite picture of Google Maps, measured again on 2026-12-31 (they had stood 13 m too far west); storeys are guesses. */
export const BLOCKS1 = [[-243.6, -145.9, 239, 262, 5, 'main'], [-240, -133.7, 329, 351, 4, 'main'], [-346, -279, 285, 331, 2, 'hall'], [-138, -91, 239, 262, 3, 'flat'], [-132, -46, 283.5, 300, 3, 'house']];
export const BLOCKS2 = [[-368, -345, 441, 512, 5, 'side'], [-297, -244, 493, 519, 2, 'arch'], [-241, -173, 505, 520, 3, 'house'], [-167, -87, 504, 519, 3, 'house'], [-368, -345, 356, 426, 4, 'side'], [-228, -188, 372, 383, 2, 'house'], [-233, -192, 393, 409, 1, 'house'], [-168.5, -140, 363, 407, 3, 'flat'], [-286, -273, 361, 387, 1, 'house'], [-369, -356, 306, 348, 2, 'house'], [-238, -167, 434, 452, 3, 'house'], [-156, -85, 435.5, 452, 3, 'house'], [-85.5, -52, 455, 498, 3, 'flat']];
/** What lies between them, from the same picture: [kind, colour, u0, u1, v0, v1]. */
export const GROUNDS1 = [['cement', '#d6d1c4', -276, -255, 229, 432], ['asphalt', '#e8e8e4', -255, -91, 219, 236], ['cement', '#c9c5b6', -254, -144, 268, 322], ['cement', '#cfcabb', -345, -90, 421, 432], ['cement', '#cfcabb', -345, -135, 353, 361], ['cement', '#d6d1c4', -255, -88, 453, 502], ['cement', '#c3bca6', -340, -279, 435, 491], ['cement', '#b9b58c', -148, -47, 167, 208], ['cement', '#7a6f96', -81, -63.5, 229, 261], ['cement', '#7a6f96', -62, -44.5, 229, 261]];
/** The pitch of artificial grass. */
export const PITCH1 = [-336, -301, 359, 410];
/** Trees stand in straight lines: [u, v, step in u, step in v, how many, size, kind]. */
export const ROWS1 = [[-277.5, 276, 0, 11, 14, 0.8, 'sau'], [-253.5, 276, 0, 11, 14, 0.8, 'sau'], [-246, 275, 12.5, 0, 8, 0.65, 'bang'], [-246, 289, 12.5, 0, 8, 0.6, 'sau'], [-246, 305, 12.5, 0, 8, 0.6, 'sau'], [-246, 318, 12.5, 0, 8, 0.65, 'bang'], [-245, 460, 12.6, 0, 12, 0.7, 'sau'], [-245, 474, 12.6, 0, 12, 0.7, 'sau'], [-245, 490, 12.6, 0, 12, 0.7, 'sau'], [-338, 440, 0, 12, 5, 0.75, 'xacu'], [-311, 440, 0, 12, 5, 0.75, 'xacu'], [-281, 440, 0, 12, 5, 0.75, 'xacu'], [-340, 361, 0, 12, 5, 0.75, 'sau'], [-297, 361, 0, 12, 5, 0.75, 'sau'], [-140, 214, 12, 0, 8, 0.85, 'xacu']];
/** Outline of the whole compound: nothing else is put in there. */
export const SITE1 = [[-85.2, 72.3], [-104, 96], [-104, 122], [-66, 124], [-43, 122], [-43, 303], [-131.5, 303.5], [-135.5, 431], [-43, 431], [-43, 541], [-147, 541], [-147, 521], [-187, 521], [-187, 538], [-252, 538], [-321, 526.5], [-329, 516], [-400, 513], [-404, 395], [-398, 330], ALONG(487.5, 19), ALONG(377, 19), G1(11.6, -1), G1(-11.6, -1), ALONG(344, 19), ALONG(164.5, 19), [-111, 95], [-100, 85.2]];

/** The fuel depot of the barracks at the west end of the street (331 TL87A): a = to the right when you look at it, b = away from the street. */
export const DEPOT = { at: [-866.5, 288.6], a: [-0.9715, -0.237], b: [-0.237, 0.9715] };
/** The side gate on ĐT416: the drive between the two shops starts at the line of their fronts. EAT = the front of the red eating house, from its left end. */
const F0 = (at, a, b) => ({ at, a, b, P: (x, y) => [at[0] + a[0] * x + b[0] * y, at[1] + a[1] * x + b[1] * y] });
export const SIDE = F0([-393.2, 534.7], [0.9726, 0.2326], [0.2326, -0.9726]);
export const EAT = F0([-404.7, 530.9], [0.9349, 0.355], [0.355, -0.9349]);
/** Phố Sơn Lộc, the street of the lower secondary school: its middle from the fork on ĐT416 to Phố Thanh Vị as the Street View cameras show it (the same points as tools/survey/pho-son-loc.mjs), and its width: really 3.5 to 4 m, here wide enough for two cars. */
export const LANE = [[-398.2, 542], [-417.4, 536], [-428.7, 531], [-445, 524.5], [-468, 514.6], [-481.7, 508.6], [-486.2, 506.5], [-500.2, 501.1], [-528.7, 491.7], [-531, 490.9], [-557.9, 485.6], [-577.3, 480.7], [-580.6, 479.9], [-588.4, 476.6], [-597.1, 473.6], [-604.1, 470.4], [-630.6, 457.8], [-663.4, 446.6], [-686.6, 433.6], [-699.8, 420.7], [-700.3, 420], [-737.6, 374.8], [-821.5, 294], [-826, 287.3]];
export const LANEW = 4.6;
/** The planted island in the fork: its concrete kerb from Phố Sơn Lộc round to ĐT416, the far side of the bed behind it, and the asphalt between the two streets in front of it. */
export const WEDGE = { kerb: [[-434, 533.7], [-429.6, 536.2], [-426.7, 539.7], [-425.4, 543.7], [-425.6, 547.3], [-426.2, 551.5], [-427.4, 553.8], [-429.2, 555.8]], back: [[-435.3, 550.9], [-436.8, 540.7]], front: [[-427, 558], [-416.9, 550.1], [-405.9, 545.3], [-399.5, 542.4], [-417.4, 536], [-428.7, 531], [-434, 529.4]], sign: [-426.6, 542.4] };
export const CORNER = [[-406, 540], [-426, 531.4], [-437, 526.8], [-437, 548], [-428.6, 549.6], [-416, 544.2]];
/** Trường THCS Trung Sơn Trầm: the middle of its gate; a = to the right (west) when you look at it, b = into the yard. */
export const SCHOOL = F0([-542.9, 498.2], [-0.983, -0.184], [-0.184, 0.983]);
export const SITE3 = [[-47.6, 0.5], [-8.6, -5], [-4.6, -5.2], [13, -5.2], [34, -5], [34, 99], [-37, 99], [-37, 50.4], [-47.6, 45.4]].map(p => SCHOOL.P(...p));
export const YARD3 = [[-10.4, -7.2], [13.8, -7.2], [13.8, 0], [-10.4, 0]].map(p => SCHOOL.P(...p));
export const HOUSES3 = [[-46, 6, -5.4, -1.2, 9], [13.6, 1.4, 32.8, 1.4, 9.2], [2, 66.4, 21.6, 66.4, 9.4]].map(([a, b, c, d, e]) => [[a, b], [c, d], [c, d + e], [a, b + e]].map(p => SCHOOL.P(...p))).concat([[22, 11, 30.4, 66], [21, 68, 30.6, 94], [-46.6, 16, -39, 40], [-34, 74, -17, 83]].map(([a, b, c, d]) => [[a, b], [c, b], [c, d], [a, d]].map(p => SCHOOL.P(...p))));
/** Its ground (a, b): nothing else is put in there. */
export const SITE2 = [[-10.6, -1], [-10.6, 64], [73.4, 64], [73.4, -1.6], [48, 0.6], [24, -0.4]].map(([a, b]) => [DEPOT.at[0] + DEPOT.a[0] * a + DEPOT.b[0] * b, DEPOT.at[1] + DEPOT.a[1] * a + DEPOT.b[1] * b]);
export const COURT2 = [[-10.6, -6.4], [-10.6, 0], [50, 0], [73, 0], [73, -6.6], [50, -6.5]].map(([a, b]) => [DEPOT.at[0] + DEPOT.a[0] * a + DEPOT.b[0] * b, DEPOT.at[1] + DEPOT.a[1] * a + DEPOT.b[1] * b]);
/** The planted strip of Phố Thanh Vị: starts at this point, runs in this direction; pieces in metres from there (open in front of the main gate). */
export const STRIP2 = { at: [-130.9, 90.2], d: [-0.7891, 0.6143], half: 0.85, parts: [[-92, -72], [-46, 181], [209, 323]] };      // (open where the little street Thanh Vị comes in)
void frame;
