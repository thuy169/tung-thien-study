// The real lake beside the school and the two waters west of it, in the school's own coordinates (x east, z south of the plot's axes, metres).
// The banks were read off the satellite picture by eye (1-3 m); nothing of the picture itself is used. The outline of this lake in OpenStreetMap is far off
// (it runs across the road and houses), so that tools/bake-region.mjs leaves it out and takes these lines instead.
// Plain numbers, no imports: the tools read this file, too.

/** The school's own embankment, from its east end round to the north-west corner of the plot. The water lies on its outer side. */
export const SHORE = [[-19, 146], [-58, 146], [-78, 146], [-86, 134], [-88, 120], [-81, 106], [-88, 98], [-93, 95], [-112, 101], [-124, 97], [-128, 87], [-130, 52], [-132, 22], [-125, 5], [-107, -11], [-64, -46], [-50, -58.5], [-50, -64]];

/** The natural bank, on from the north-west corner of the plot all the way round to its south-east corner: north arm, peninsula, west bank, headland, the bank
 *  under the road. Wooded nearly everywhere. */
export const BANK = [[-60, -68], [-75, -60], [-92, -47], [-100, -42], [-110, -40], [-120, -31], [-132, -25], [-143, -18], [-155, -15], [-165, -9], [-178, -6],
  // the peninsula in the north
  [-180, 0], [-180, 15], [-180, 30], [-187, 37], [-198, 30], [-206, 22], [-213, 15], [-220, 5], [-222, -5], [-233, -15], [-242, -22],
  // north arm: up its east side, down its west side
  [-240, -38], [-232, -45], [-222, -55], [-220, -62], [-212, -72], [-213, -83], [-215, -93], [-210, -105], [-213, -115], [-214, -130],
  [-220, -133], [-225, -120], [-230, -110], [-230, -100], [-232, -88], [-240, -75], [-248, -65], [-255, -55], [-262, -45], [-270, -33], [-270, -20], [-268, -8], [-262, 3], [-250, 14], [-240, 25],
  // west bank
  [-236, 35], [-237, 45], [-235, 55], [-225, 62], [-212, 72], [-200, 82], [-190, 95], [-182, 105], [-185, 115], [-182, 125], [-178, 135], [-172, 145], [-163, 150],
  // round the wooded headland
  [-158, 151], [-150, 146], [-140, 140], [-130, 135], [-120, 132], [-108, 137], [-103, 143], [-95, 150], [-87, 155], [-88, 165], [-93, 175], [-93, 185], [-97, 200], [-110, 203], [-115, 215], [-128, 228], [-140, 240], [-150, 250], [-165, 250], [-178, 243], [-188, 237], [-195, 240],
  // the long southern part up to the thin dam in the west
  [-215, 250], [-235, 256], [-250, 262], [-253, 270], [-247, 282], [-250, 295], [-258, 305], [-263, 318], [-262, 335], [-257, 345], [-250, 357], [-228, 360],
  // under ĐT416, back to the school
  [-218, 368], [-205, 367], [-190, 360], [-172, 355], [-165, 345], [-155, 330], [-148, 315], [-130, 298], [-118, 285], [-105, 270], [-90, 262], [-82, 248], [-80, 236], [-68, 228], [-57, 222], [-62, 212], [-57, 200], [-48, 192], [-42, 187], [-45, 175], [-42, 165], [-33, 157], [-25, 150]];

/** The whole lake as one closed outline. */
export const LAKE = [...SHORE, ...BANK];

/** The part of the lake that lies under a closed sheet of duckweed (as the satellite picture shows it; it comes and goes with the seasons): everything north-west of a
 *  line from the corner of the embankment to the headland. */
const upTo = (a, x, z) => a.findIndex(p => p[0] === x && p[1] === z);
export const WEED = [[-81, 139.5], ...SHORE.slice(upTo(SHORE, -86, 134)), ...BANK.slice(0, upTo(BANK, -95, 150) + 1)];

/** The pond behind the thin dam, and the round basin on the west bank. */
export const POND_W = [[-262, 338], [-275, 336], [-285, 342], [-290, 355], [-305, 365], [-325, 373], [-340, 382], [-355, 392], [-375, 400], [-385, 408], [-395, 403], [-410, 392], [-418, 382], [-425, 372], [-440, 368], [-450, 375], [-452, 400], [-455, 425], [-450, 445], [-440, 458], [-420, 465], [-400, 465], [-380, 458], [-360, 450], [-345, 437], [-330, 425], [-315, 415], [-300, 418], [-290, 412], [-280, 405], [-265, 400], [-255, 392], [-250, 380], [-252, 365]];
export const BASIN = Array.from({ length: 28 }, (_, i) => [+(-240 + Math.cos(i / 14 * Math.PI) * 46).toFixed(1), +(207 + Math.sin(i / 14 * Math.PI) * 46).toFixed(1)]);

/** The land side of the school's plot, from the south-east end of the embankment along the fence to its north-west end: half a metre outside client/js/world.js FENCE. */
export const EDGE = [[-2.6, 139.7], [3.6, 130.3], [11.6, 130.3], [17.8, 94.8], [51.7, 95.8], [62.5, 80.3], [70.6, 74.2], [73.9, 60.3], [105.9, -62.4], [103.3, -68.6], [-43, -68.6]];
/** The school's ground, and what the ground of the town leaves out: lake and plot together. */
export const PLOT = [...SHORE.slice().reverse(), ...EDGE];
export const HOLE = [...BANK, SHORE[0], ...EDGE, SHORE.at(-1)];

const inside = (r, x, z) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [a, b] = r[i], [d, e] = r[j]; if ((b > z) !== (e > z) && x < ((d - a) * (z - b)) / (e - b) + a) c = !c; } return c; };
const box = (r) => [Math.min(...r.map(p => p[0])), Math.max(...r.map(p => p[0])), Math.min(...r.map(p => p[1])), Math.max(...r.map(p => p[1]))];
const LB = box(LAKE);
/** Inside the lake's outline? */
export const onLake = (x, z) => x > LB[0] && x < LB[1] && z > LB[2] && z < LB[3] && inside(LAKE, x, z);
export const onPlot = (x, z) => inside(PLOT, x, z);
/** In front of the main gate: no poles, signs or street trees. */
export const atGate = (x, z) => Math.hypot(x - 82.5, z - 21) < 11.5;
