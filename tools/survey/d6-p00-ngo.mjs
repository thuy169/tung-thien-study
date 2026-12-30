// Roads without a name north of the centre (round 6, group p): middle and width of the carriageway, mouths of two lanes. Measured with the places of the Street View cameras
// (p01 and p03 May 2026, p04 September 2017). Must be read before the other d6-p files (houses would stand on the wrong lane). A kind that client/js/landmarks.js does not know draws nothing; fields: see zz-landmarks.mjs.
const KX = 111320 * Math.cos(21.109138 * Math.PI / 180), KY = 110750;
/** Point s metres along a line, e metres to its left, in metres east and north of the first point. */
const along = (line) => { const P = line.map(([a, b]) => [(b - line[0][1]) * KX, (a - line[0][0]) * KY]); return (s, e = 0) => { let s0 = 0; for (let i = 1; ; i++) { const a = P[i - 1], b = P[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (s <= s0 + l || i === P.length - 1) { const x = (b[0] - a[0]) / l, y = (b[1] - a[1]) / l; return [a[0] + x * (s - s0) - y * e, a[1] + y * (s - s0) + x * e]; } s0 += l; } }; };
const L1 = [[21.149588, 105.494138], [21.15, 105.494601], [21.150454, 105.495043], [21.150674, 105.495224], [21.150912, 105.495392], [21.151478, 105.495815], [21.151807, 105.495892], [21.152126, 105.495838], [21.15262, 105.495917], [21.153125, 105.496058], [21.153803, 105.496345], [21.154196, 105.496542], [21.154251, 105.496564], [21.154326, 105.496597], [21.154453, 105.496632], [21.154528, 105.496606], [21.154602, 105.496552], [21.154716, 105.496382], [21.154878, 105.496078]];
const L4 = [[21.150236, 105.507573], [21.150256, 105.507164], [21.150298, 105.50654], [21.150326, 105.506118], [21.150367, 105.50538]];
const L3 = [[21.156351, 105.48932], [21.155802, 105.489156], [21.155334, 105.488958], [21.154462, 105.488663]];
const p1 = along(L1), p4 = along(L4), p3 = along(L3), base = (line) => ({ kind: 'ngo', at: [...line[0], 0, 0], u: [1, 0], v: [0, 1], keep: true, area: [[0, 0], [0.5, 0], [0.5, 0.5], [0, 0.5]], marks: [] });
const knees = (line) => { const o = [0]; for (let i = 1; i < line.length; i++) o.push(o[i - 1] + Math.hypot((line[i][1] - line[i - 1][1]) * KX, (line[i][0] - line[i - 1][0]) * KY)); return o; }, K1 = knees(L1);
// p01: the car drove 3 to 4 m left of the mapped line up to the crossing with Đường Phú Nhi; the lane there is moved 2 m to the left
const moved = [1, 2, 3];
export default { land: [
  { ...base(L1), bend: [...moved.map(i => [p1(K1[i]), p1(K1[i], 2)]), [p1(474.5), p1(471)]], widen: [{ line: K1.map((s, i) => p1(s, moved.includes(i) ? 2 : 0)), w: 5.4 }] },
  // Phố Phù Sa: the lane on the right leaves at s 35.5, between the old tiled house and the tall new one, not at 42.6 (the knee of the street goes with it, it lies on the same straight line)
  { ...base(L4), bend: [[p4(42.6), p4(35.5)]] },
  // p03 from the crossing with the dyke road to Đường Phú Thịnh: asphalt with a yellow middle line, 6.5 m
  { ...base(L3), widen: [{ line: [[0, 0], ...[1, 2, 3].map(i => p3(knees(L3)[i]))], w: 6.5 }] },
] };
