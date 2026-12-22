// The ONE place that turns longitude / latitude into game metres and back. Used by the game, the maps and every tool in tools/.
// 1 unit = 1 m. The game's x/z axes run along the plot of the school (its plan is drawn square); how far those axes are turned
// from true north is not typed in: it follows from two OpenStreetMap nodes of Đường tỉnh 416 in front of the gate (way 1204804442)
// and the same two points on the school's plan.
export const ORIGIN = { lat: 21.109138, lon: 105.487021 };      // middle of the plot (the empty land beside Sam Hair Salon)
const CENTRE = [-11.53899, 27.27184];                               // the same point on the plan: centroid of the surveyed plot
export const KX = 111320 * Math.cos(ORIGIN.lat * Math.PI / 180), KY = 110750;      // metres per degree here
const OSM = [[105.488619, 21.109185], [105.4874108, 21.1082879]], PLAN = [[114.8, -80.5], [79.0, 75.5]];
const [E, N] = [(OSM[1][0] - OSM[0][0]) * KX, (OSM[1][1] - OSM[0][1]) * KY], [X, Z] = [PLAN[1][0] - PLAN[0][0], PLAN[1][1] - PLAN[0][1]];
/** Angle between the game's -z axis and true north, to a tenth of a degree (the survey is no better than that). */
export const NORTH = Math.round((Math.atan2(E, N) - Math.atan2(X, -Z)) * 1800 / Math.PI) / 1800 * Math.PI;
const C = Math.cos(NORTH), S = Math.sin(NORTH);
/** Metres east / north of the origin → world x, z. */
export const enToWorld = (e, n) => [C * e - S * n + CENTRE[0], -S * e - C * n + CENTRE[1]];
export const worldToEN = (x, z) => { const a = x - CENTRE[0], b = z - CENTRE[1]; return [C * a - S * b, -S * a - C * b]; };
export const lonLatToWorld = (lon, lat) => enToWorld((lon - ORIGIN.lon) * KX, (lat - ORIGIN.lat) * KY);
export const worldToLonLat = (x, z) => { const [e, n] = worldToEN(x, z); return [ORIGIN.lon + e / KX, ORIGIN.lat + n / KY]; };
/** Compass heading in degrees (0 = true north, 90 = east) ↔ the player's yaw. */
export const headingToYaw = (deg) => { const h = deg * Math.PI / 180, dx = C * Math.sin(h) - S * Math.cos(h), dz = -S * Math.sin(h) - C * Math.cos(h); return Math.atan2(-dx, -dz); };
export const yawToHeading = (yaw) => { const x = -Math.sin(yaw), z = -Math.cos(yaw), e = C * x - S * z, n = -S * x - C * z; return (Math.atan2(e, n) * 180 / Math.PI + 360) % 360; };
/** The sun as [height, compass heading] in degrees at this latitude: decl = its declination (0 = equinox, -23.4 = winter), hour = hours after solar noon. */
export const sunAt = (decl, hour) => { const r = Math.PI / 180, L = ORIGIN.lat * r, d = decl * r, h = hour * 15 * r, up = Math.sin(L) * Math.sin(d) + Math.cos(L) * Math.cos(d) * Math.cos(h); return [Math.asin(up) / r, (Math.atan2(-Math.cos(d) * Math.sin(h), Math.cos(L) * Math.sin(d) - Math.sin(L) * Math.cos(d) * Math.cos(h)) / r + 360) % 360]; };
/** World x, z → a map with true north up (x to the right, y down). */
export const northUp = (x, z) => [C * x - S * z, S * x + C * z];
export const fromNorthUp = (a, b) => [C * a + S * b, -S * a + C * b];
