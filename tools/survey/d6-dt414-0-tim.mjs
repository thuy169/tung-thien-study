// Đường tỉnh 414, metres 1057-2067: only the middle line of the road. The mapped line lies up to 6 m north-east of the real one from s 1090 to 1750, about 3 m south-west of it at s 1795, and 3 m north-east again at s 2000
// (places of the Google car, September 2024, which drove on the left half: its place - 2 m = the middle; mapped house fronts on both sides agree). + = left (south-west). Must be read before d6-dt414-3 and -4.
// From s 2000 to 2060 it eases back to the mapped line, because nobody has worked on the part after s 2000 yet (the car says + 4.8 at s 2049: whoever does it goes on from there).
const O = 1057.36;
export default {
  name: 'Đường tỉnh 414', len: 2066.6 - O, reach: 0,
  line: [[21.1037861,105.4141619],[21.1038468,105.4139239],[21.1039821,105.4136484],[21.104113,105.4134233],[21.1043092,105.4131899],[21.1046058,105.4128906],[21.1049031,105.4125918],[21.1056155,105.4119408],[21.1062111,105.4113959],[21.1065808,105.4110578],[21.1081276,105.409644],[21.1084839,105.4092513],[21.1086575,105.4091035],[21.1096293,105.4082718],[21.1104124,105.4076022]],
  shift: [[1085, 0], [1123, 1.9], [1150, 4], [1175, 5.4], [1222, 5.6], [1266, 4.8], [1370, 4.4], [1510, 4.2], [1603, 4], [1684, 3.2], [1724, 3.1], [1765, 0], [1793, -2.7], [1817, -2], [1866, -0.9], [1907, 0.4], [1955, 1.7], [1988, 2.5], [2003, 2.8], [2060, 0]].map(([s, e]) => [s - O, e]),
  zone: [], pave: [], rows: [], known: [], boxes: [], fence: [], trees: { size: 1, rows: [], gaps: [] }, palms: [],
};
