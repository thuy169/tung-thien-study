// The crossroads at the hospital ("ngã tư Viện 105": Phố Tùng Thiện × Phố Chùa Thông × ĐT87A Thanh Vị × QL21A), measured on satellite pictures and
// looked at in Street View (May 2026; nothing copied). Everything is given in one plan, J: u = metres east, v = metres south of lat 21.1163, lon 105.49545.
// Good to about 1–2 m. Plain numbers, no imports: tools/survey/zz-nga-tu.mjs reads this file, too.
export const J0 = { lat: 21.1163, lon: 105.49545 };

/** A frame inside J: at = its origin, d = its first axis (a); the second one (b) lies 90° to the right of it as seen on the map (clockwise). P(a, b) → [u, v]. */
export const frame = (at, d) => { const l = Math.hypot(...d), x = d[0] / l, y = d[1] / l; return { at, d: [x, y], n: [-y, x], P: (a, b) => [at[0] + x * a - y * b, at[1] + y * a + x * b], back: (u, v) => [(u - at[0]) * x + (v - at[1]) * y, -(u - at[0]) * y + (v - at[1]) * x] }; };

// ------------------------------------------------------------------ asphalt, kerbs
/** Edge of the asphalt of the whole crossroads with its four arms and the lane to the right; at the ends of the arms it meets the streets of the map cells. */
export const ASPHALT = [
  [-14.9, 172], [-14.9, 146], [-15.6, 138], [-18, 130], [-20.6, 123.4], [-21.6, 118], [-24.9, 107], [-30.8, 96.9], [-36.9, 87.9], [-43.5, 80.5], [-52, 73.9], [-61.5, 68.6], [-71, 63.6], [-74.5, 63], [-78, 64], [-81.5, 65.9], [-102, 81.9], [-124, 99],
  [-130.3, 75.4], [-119, 64], [-107, 52.5], [-95, 43], [-79, 31], [-62, 17], [-47.5, 7], [-18, -15.5], [-18.6, -18.5], [-22, -24.5], [-29.1, -32.5], [-38.1, -42.2],
  [-27.9, -51.8], [-18.9, -42.1], [-14, -35.5], [-9, -31.3], [-4, -30.8], [1, -33], [8, -39], [20, -49.5], [33, -60], [43.7, -68.3], [56.1, -77.1], [75.7, -91.3], [96.6, -106.9],
  [106.6, -87.3], [92, -76], [82, -67], [72, -58.5], [66, -53], [60, -46], [52, -36], [44, -24], [36, -11], [31, -2], [25, 8], [20, 17], [14.6, 28.5], [12.4, 33], [10, 40], [8, 50], [6.5, 70], [6.4, 100], [5.4, 118], [4, 131], [3.5, 142], [3.5, 172],
];
/** Phố Thanh Vị comes in dead straight (asked for by the user; the real street winds a little round the garden): its middle runs from B in the direction e, right through the crossroads; kerb of the garden, pavement of the apartment house and wall of the academy keep 11.2 m and more from it. */
export const TV = { B: [-130.9, 90.2], e: [0.7891, -0.6143] };
/** The triangular garden between ĐT87A, Phố Tùng Thiện and the little street Thanh Vị: outer edge of its kerb. */
export const GARDEN = [[-40.2, 33.7], [-37.4, 31.7], [-33, 31], [-27, 34], [-23, 38.5], [-20.5, 43], [-19, 49], [-18, 56], [-17.5, 66], [-17, 77], [-15.8, 86], [-16.4, 95], [-18.4, 100.4], [-21, 101], [-24, 98], [-27.4, 91.5], [-32, 84.6], [-38.5, 77], [-46, 70.4], [-54, 65], [-63, 60.4], [-67.5, 58.3], [-69.6, 56.6]];
/** Height of its kerb (no car gets over it: see bar() in landkit.js), and the one way in on foot: where the paved path meets the kerb, the direction of the kerb there, half width, how far the ramp reaches inwards. */
export const GARDEN_H = 0.32;
export const GARDEN_IN = { at: [-21.49, 41.21], e: [0.486, 0.874], n: [0.874, -0.486], half: 1.15, deep: 2.1 };
/** Round flower bed in the garden: middle, radius of the bed, outer radius of the path round it. */
export const BED = { at: [-37.5, 47], r: 4.6, path: 7.4 };
/** The long propaganda board standing in the garden (its two ends); it is read from the crossroads. */
export const BOARD = [[-53, 56], [-39, 64]];
/** Concrete blocks with arrow boards that part the lane to the right from the crossroads: from its head (south) to its end. */
export const BARRIER = [[-1.5, 54.5], [-0.6, 48], [1, 39], [4, 29], [10, 18], [16, 7], [22.5, -4], [26, -9.4], [29, -14], [38.5, -30]];
/** White concrete blocks with blue arrow boards that close the gap in the planted strip of Phố Chùa Thông at the zebra crossing in front of the hospital (21.1169577, 105.4960696). */
export const BARRIER2 = [[62, -66.1], [78.7, -78.3]];
/** The lane to the right (Phố Tùng Thiện → Phố Chùa Thông): its middle line. */
export const SLIP = [[1.8, 62], [3.4, 50], [5.4, 40], [8.6, 30], [14.6, 18], [20.6, 7], [26.8, -3], [31, -10.4], [36.6, -19.4], [45, -30.6], [54, -41], [63, -49.6], [74, -61]];
/** Planted strips in the middle of the arms: [line, width]. */
export const MEDIANS = [
  [[[12.4, -29.3], [21.3, -37.4], [31.1, -44.9], [40.8, -51.9], [50.7, -58.8], [60.8, -65.4]], 2], [[[79.8, -79.2], [101.8, -97.2]], 2],
];
/** The planted strip of Phố Tùng Thiện (strip.js): its middle runs dead straight along u; half its width; its pieces from north to south (open at the lane in front of the old school). Carriageways left and right of it: middle at u ± TT.off, TT.w wide, two lanes each. */
export const STRIP = { u: -5.7, half: 1, parts: [[128, 401], [413, 556]] };
export const TT = { off: 5.1, w: 8.2 };
/** The two petrol stations (fuel.js): at = middle of the row of pumps, a = along the street, b = away from it; drives: where cars cross the pavement [v0, v1], ground: outline of the site. */
export const FUELR = { at: [18.6, 103], a: [0, 1], b: [1, 0], drives: [[94.4, 100.2], [107.4, 114.8]], ground: [[6, 93.8], [36, 93.8], [36, 116], [6, 116]], roof: [[14.2, 96.3], [25.2, 96.3], [25.2, 109.7], [14.2, 109.7]], house: [[25.2, 97.6], [31, 97.6], [31, 108.4], [25.2, 108.4]] };
export const FUELB = { at: [-28.2, 147], a: [0, -1], b: [-1, 0], drives: [[134.6, 142.2], [151.8, 160]], ground: [[-15, 125.4], [-36.2, 125.4], [-42.8, 134], [-42.8, 172], [-15, 172]], roof: [[-23.6, 138.9], [-34.4, 138.9], [-34.4, 155.1], [-23.6, 155.1]], house: [[-34.9, 140.8], [-41.2, 140.8], [-41.2, 153.2], [-34.9, 153.2]] };
/** Zebra crossings: from … to (middle line of the crossing), 3.4 m long stripes. */
export const ZEBRAS = [[[2, -32.4], [25.4, -7.4]], [[-61.2, 16.9], [-45.2, 37.5]], [[-22.4, 36.6], [-7.6, 31.6]], [[-7, 32], [2.6, 33]], [[5, 33.6], [12, 34.2]], [[25.8, -6.8], [30.4, -1.6]], [[56.2, -76.6], [63.3, -68.1]], [[64.1, -67.1], [71.5, -58.1]]];
/** Where drivers wait: [left end, right end] as they see it. */
export const STOPS = { S: [[-7.4, 37.4], [0.2, 37.4]], NE: [[13.4, -31.4], [6.9, -37.6]], SW: [[-54.7, 32.4], [-48.8, 40]], NW: [[-20.9, -33.2], [-25.9, -29]] };
/** Yellow "keep clear" field in the lane to the right. */
export const KEEPCLEAR = [[1.6, 37.6], [10, 38.6], [9.2, 42.6], [0.8, 41.6]];

/** The streets as lines for cars, police and the small maps: [name, width, one way?, points]; they are not drawn by the cells (the asphalt above is). A one-way line runs in the direction of travel. */
export const LINES = [
  ['Phố Tùng Thiện', 8.2, 1, [[-13.4, 38], [-12.55, 70], [-11.7, 100], [-11, 126], [-10.8, 140], [-10.8, 158], [-10.8, 172]]],
  ['Phố Tùng Thiện', 8.2, 1, [[-0.6, 172], [-0.6, 155], [-0.6, 140], [-0.8, 126], [-1.6, 100], [-2.75, 60], [-3.4, 38]]],
  ['Phố Chùa Thông', 6.4, 1, SLIP],
  ['Phố Thanh Vị', 8.4, 1, [[-36.9, 9.1], [-52.6, 21.4], [-66.8, 32.5], [-81, 43.5], [-95.3, 54.6], [-111, 66.9], [-127.1, 79.4]]],
  ['Phố Thanh Vị', 8.4, 1, [[-127.2, 95], [-112.9, 84], [-98.7, 72.9], [-84.5, 61.8], [-70.3, 50.8], [-59.3, 42.2], [-50.6, 35.4]]],
  ['Phố Chùa Thông', 9, 1, [[14, -19], [26, -32], [38, -42.4], [52.4, -52.6], [66.8, -61.6], [84.6, -75.9], [103.7, -91.1]]],
  ['Phố Chùa Thông', 8, 1, [[99.6, -103.1], [78.7, -87.8], [58.4, -74], [43.6, -64], [30, -52], [16, -40], [6, -31]]],
  ['Đường tránh khu vực Sơn Tây', 12, 0, [[-33, -47], [-24, -37.3], [-14, -25]]],
  ['', 14, 0, [[-14, -25], [-10, 0], [-9, 38]]], ['', 14, 0, [[-46, 16], [-10, -2], [10, -24]]],
  ['Thanh Vị', 6.6, 0, [[-80.6, 58.8], [-72, 60.4], [-60, 65.6], [-50, 71], [-41, 77.8], [-34, 86], [-28, 95.2], [-21.6, 106], [-14, 116]]],
];

// ------------------------------------------------------------------ traffic lights
/** The four signals: post = foot of the mast (on the kerb), arm = the end of its arm over the lanes, from = the direction in which drivers travel towards it (they see the lamps coming that way), stop = its stop line. */
export const SIGNALS = [
  { id: 'S', name: 'Phố Tùng Thiện', post: [2.8, 31.6], arm: [-4.6, 31.2], from: [0, -1], stop: STOPS.S },
  { id: 'NE', name: 'Phố Chùa Thông', post: [0.4, -35.4], arm: [6.4, -29.6], from: [-0.78, 0.625], stop: STOPS.NE },
  { id: 'SW', name: 'Phố Thanh Vị', post: [-42.2, 36.5], arm: [-46.9, 30.4], from: [0.789, -0.614], stop: STOPS.SW },
  { id: 'NW', name: 'Quốc lộ 21A', post: [-23.6, -22.6], arm: [-18.4, -27.4], from: [0.68, 0.733], stop: STOPS.NW },
];

/** The fork Phố Chùa Thông – Phố Cầu Trì (asked for by the user): C1 drives north-east, C2 comes back south-west, C3 comes out of Phố Cầu Trì. Read off the map data; same fields as SIGNALS. */
export const FORK = {
  mid: [704, -1094],
  signals: [
    { id: 'C1', name: 'Phố Chùa Thông', post: [709.7, -1081.6], arm: [705.1, -1084.6], from: [0.548, -0.836], stop: [[699.9, -1080.9], [705.3, -1077.3]] },
    { id: 'C2', name: 'Phố Chùa Thông', post: [705.1, -1110.6], arm: [710.2, -1107.4], from: [-0.53, 0.848], stop: [[711.9, -1106.2], [706.3, -1109.8]] },
    { id: 'C3', name: 'Phố Cầu Trì', post: [693.5, -1101.7], arm: [698, -1102.8], from: [0.24, 0.971], stop: [[697.5, -1107.7], [693.5, -1106.7]] },
  ],
  zebras: [[[704.6, -1107.1], [710.3, -1103.5]], [[694.1, -1103.4], [702.7, -1105.5]]],
  /** Little men: [whose drivers wait, at the mast of, the other end, is there a pole of its own?]. */
  men: [['C1', 'C1', [692.4, -1090.6], 1], ['C3', 'C3', [705.1, -1110.6], 0]],
};

// ------------------------------------------------------------------ shops you can walk into
/** Rows of shops: the frame starts at the left end of the fronts (seen from the street), a runs along the fronts to the right, b (away from the street) = into the house. len = length of the row, deep = depth of the houses. */
export const SHOPROWS = [
  { id: 'W1', name: 'Phố Thanh Vị', ...frame([-55.6, 9.6], [35.1, -26.6]), len: 44, deep: 13, flip: 1 },      // the row at the crossroads (phone shops, pharmacy, …)
  { id: 'W2', name: 'Phố Thanh Vị', ...frame([-119.4, 57.4], [27.5, -21.2]), len: 34, deep: 12, flip: 1 },      // noodle shops farther along ĐT87A, beyond the gate of the primary school
  { id: 'N', name: 'Phố Chùa Thông', ...frame([-4.5, -36], [0.78, -0.625]), len: 47, deep: 12, flip: 1 },
];

// ------------------------------------------------------------------ the hospital
/** Gate at the lane to the right: the middle of the drive between its two halves, d = along the gate from the north end to the south end. The drive leads from here to the building. */
export const GATE = { ...frame([21.4, 25.4], [0.32, 0.947]), half: 5.2 };
/** Asphalt of the drive inside: from the gate to the forecourt, and the fork to the north. */
export const DRIVE = [[[13.6, 32.6], [20.4, 17], [24, 24.6], [36, 27], [46, 24], [52.6, 14], [62, -4], [70, -18], [76, -24], [81, -19], [72, -4], [64, 12], [58.6, 23], [62, 31], [70, 40.6], [80, 51.4], [86, 47], [128, 14.4], [133, 21], [84, 60], [72, 71], [62, 80.4], [52, 88], [47.6, 82.4], [66, 66], [76, 58.6], [67.6, 50], [54, 33], [30, 31.6], [22.6, 33.4]]];
/** The yellow wall round the grounds (north part along the lane, south part along Phố Tùng Thiện, and round the back). */
export const WALLS = [[[19.6, 20.2], [25, 15], [33, 2], [40, -9], [48, -21], [56, -32], [64, -42], [72, -51.4], [80, -58.4], [112, -84], [150, -115], [156.2, -120.1]], [[23.2, 30.6], [17, 40], [13.6, 52], [12.4, 70], [12.4, 92]], [[156.2, -120.1], [165.1, -109.4], [176.7, -116.9], [232, -48], [196, 92], [131, 158], [98, 120], [60, 122], [40, 118], [40, 95], [12.4, 92]]];
/** Main building: a = along its front (0…86, from the west corner to the north corner), b = into the building (0…75). The front looks north-west, to the drive. */
export const H = { ...frame([71, 80], [0.785, -0.62]), A: 86, B: 75 };
/** Heights of the floors (you stand there) and the roof of the podium; the tower goes on with `th` per storey up to `top` storeys. */
export const HY = [0.45, 4.95, 8.85, 12.75, 16.65], HTOWER = { a: [8, 78], b: [46, 64], storeys: 10, th: 3.9 };
/** Dark courts inside the podium, [a0, a1, b0, b1]. */
export const HCOURTS = [[20, 41, 25, 45], [47, 68, 25, 45]];
/** Corridor of the front wing on every storey, and what crosses all storeys: stairs at both ends, two lifts behind the hall. */
export const HCORR = { a: [0.3, 85.7], b: [10, 13.6] }, HWING = 24;
export const HSTAIRS = [[0.3, 7.7, 13.6, 23.7], [78.3, 85.7, 13.6, 23.7]], HLIFTS = [[38.4, 41, 19.6, 22.4], [45, 47.6, 19.6, 22.4]];
/** Rooms of the front wing: [id, storey 0…3, a0, a1, side: 'f' front (b 0…10) | 'r' rear (b 13.6…23.7), kind, name on the door]. The hall (a 33…53) goes through the whole depth on the ground floor. */
export const HROOMS = [
  ['cc', 0, 9, 33, 'f', 'capcuu', 'KHOA CẤP CỨU'], ['wc0', 0, 0.3, 9, 'f', 'wc', 'NHÀ VỆ SINH'], ['xq', 0, 21.5, 33, 'r', 'xquang', 'CHẨN ĐOÁN HÌNH ẢNH'], ['sa', 0, 14.5, 21.5, 'r', 'sieuam', 'PHÒNG SIÊU ÂM'], ['tt', 0, 7.7, 14.5, 'r', 'thuthuat', 'PHÒNG THỦ THUẬT'],
  ['thuoc', 0, 53, 64, 'f', 'nhathuoc', 'NHÀ THUỐC BỆNH VIỆN'], ['noi', 0, 64, 71, 'f', 'kham', 'KHÁM NỘI TỔNG QUÁT'], ['ngoai', 0, 71, 78, 'f', 'kham', 'KHÁM NGOẠI'], ['wc1', 0, 78, 85.7, 'f', 'wc', 'NHÀ VỆ SINH'],
  ['xn', 0, 53, 64, 'r', 'xetnghiem', 'KHOA XÉT NGHIỆM'], ['nhi', 0, 64, 71, 'r', 'nhi', 'KHÁM NHI'], ['vp', 0, 71, 78.3, 'r', 'vienphi', 'THU VIỆN PHÍ'],
  ['rhm', 1, 0.3, 11, 'f', 'nha', 'RĂNG HÀM MẶT'], ['mat', 1, 11, 21, 'f', 'mat', 'KHÁM MẮT'], ['tmh', 1, 21, 31, 'f', 'kham', 'TAI MŨI HỌNG'], ['cho2', 1, 31, 55, 'f', 'cho', 'KHU CHỜ KHÁM'], ['da', 1, 55, 65, 'f', 'kham', 'DA LIỄU'], ['tim', 1, 65, 75, 'f', 'tim', 'TIM MẠCH · ĐIỆN TIM'], ['wc2', 1, 75, 85.7, 'f', 'wc', 'NHÀ VỆ SINH'],
  ['phcn', 1, 7.7, 22, 'r', 'phuchoi', 'PHỤC HỒI CHỨC NĂNG'], ['yhct', 1, 22, 34, 'r', 'dongy', 'Y HỌC CỔ TRUYỀN'], ['san', 1, 52, 64, 'r', 'sieuam', 'PHỤ SẢN'], ['tiem', 1, 64, 78.3, 'r', 'tiem', 'PHÒNG TIÊM CHỦNG'],
  ['mo1', 2, 0.3, 15, 'f', 'mo', 'PHÒNG MỔ 1'], ['mo2', 2, 15, 30, 'f', 'mo', 'PHÒNG MỔ 2'], ['cho3', 2, 30, 56, 'f', 'cho', 'KHU CHỜ NGƯỜI NHÀ'], ['hs', 2, 56, 75, 'f', 'hoisuc', 'HỒI SỨC TÍCH CỰC'], ['wc3', 2, 75, 85.7, 'f', 'wc', 'NHÀ VỆ SINH'],
  ['gm', 2, 7.7, 20, 'r', 'thuthuat', 'GÂY MÊ · HẬU PHẪU'], ['hc', 2, 20, 34, 'r', 'vanphong', 'PHÒNG BÁC SĨ'], ['hop', 2, 52, 66, 'r', 'hoitruong', 'PHÒNG GIAO BAN'], ['tv', 2, 66, 78.3, 'r', 'vanphong', 'PHÒNG CÔNG TÁC XÃ HỘI'],
  ['n1', 3, 0.3, 12, 'f', 'giuong', 'BUỒNG BỆNH 401'], ['n2', 3, 12, 24, 'f', 'giuong', 'BUỒNG BỆNH 402'], ['n3', 3, 24, 36, 'f', 'giuong', 'BUỒNG BỆNH 403'], ['dd', 3, 36, 50, 'f', 'truc', 'TRỰC ĐIỀU DƯỠNG'], ['n4', 3, 50, 62, 'f', 'giuong', 'BUỒNG BỆNH 404'], ['n5', 3, 62, 74, 'f', 'giuong', 'BUỒNG BỆNH 405'], ['wc4', 3, 74, 85.7, 'f', 'wc', 'NHÀ VỆ SINH'],
  ['n6', 3, 7.7, 20, 'r', 'giuong', 'BUỒNG BỆNH 406'], ['n7', 3, 20, 34, 'r', 'giuong', 'BUỒNG BỆNH 407'], ['n8', 3, 52, 65, 'r', 'giuong', 'BUỒNG BỆNH 408'], ['bep', 3, 65, 78.3, 'r', 'dinhduong', 'PHÒNG DINH DƯỠNG'],
];
/** Other buildings of the grounds: outlines (roof edges, © OpenStreetMap contributors / satellite) and storeys. */
export const HOTHERS = [
  { id: 'A5', storeys: 5, roof: 'flat', col: '#cfc0a2', pts: [[70.4, 17], [106.8, -13.6], [119, 1.8], [82.6, 32.6]] },      // the beige block opposite the main building
  { id: 'canteen', storeys: 1, roof: 'tiles', col: '#e4d3ac', pts: [[35, 53], [50.4, 40], [74, 67.6], [63, 76.4], [49, 60.4], [47.4, 90], [42, 92], [33.4, 91.4]] },      // canteen and dispensary under red-brown tiles
  { id: 'shed', storeys: 1, roof: 'blue', col: '#dfe3e4', pts: [[97.3, -79.3], [150, -121], [160, -109], [109.3, -65.3]] },      // the long blue roof along Phố Chùa Thông (car park)
  { id: 'E1', storeys: 2, roof: 'tiles', col: '#e6d6b0', pts: [[94, -26], [131, -56], [140, -45.6], [102, -15.4]] },
];

// ------------------------------------------------------------------ the apartment house
/** a runs along the east wing, b away from the street Thanh Vị; the origin is the middle of the round part (radius r), whose entrance looks to −b. E, W = the two wings [a0, a1, b0, b1]. */
export const FLATS = { ...frame([-68.5, 92.5], [0.815, 0.58]), r: 9.4, E: [6.7, 38.6, -7.8, 3.3], W: [-11.5, -1, 8, 25], floors: 7, y: [0.45, 4.65, 7.95, 11.25, 14.55, 17.85, 21.15, 24.45] };      // y: floor heights, the last one = the roof
/** Corridors, and the flats of one storey (the same on storeys 2 to 7): [number, a0, a1, b0, b1, side of the door, where the door is along that side]. Doors: 's' = the wall at b1, 'e' = the wall at a1. */
export const FCORR = [[6.7, 38.6, 1.5, 3.3], [-2.8, -1, 8, 25]];
export const FUNITS = [[1, 6.7, 14.7, -7.8, 1.5, 's', 13.2], [2, 14.7, 22.7, -7.8, 1.5, 's', 16.2], [3, 22.7, 30.7, -7.8, 1.5, 's', 29.2], [4, 30.7, 38.6, -7.8, 1.5, 's', 32.2], [5, -11.5, -2.8, 8, 16.5, 'e', 15], [6, -11.5, -2.8, 16.5, 25, 'e', 18]];
/** Rent in game money for 30 days by storey: the lower, the dearer. */
export const RENT = { 2: 12000000, 3: 10000000, 4: 8500000, 5: 7000000, 6: 5500000, 7: 4000000 };
/** Its forecourt: a paved strip and the low wall towards the street, with the gate in front of the entrance. */
export const FYARD = [[-88, 68.6], [-80.6, 70.4], [-46.6, 97.4], [-34, 106.4], [-28, 116], [-31, 124], [-42, 121], [-66, 124], [-104, 122], [-104, 96]];

/** Everything measured lies in here: the map cells give way (houses, planted strips, poles, trees, zebra stripes …). */
export const AREA = [[-15.2, 172], [-26, 158], [-27, 128], [-40, 128], [-106, 124], [-126, 101], [-132, 77], [-124, 62], [-119.2, 56.6], [-127.2, 46.3], [-99.8, 25.3], [-91.9, 35.6], [-84, 30], [-76, 23], [-60, 15.4], [-64, 0], [-30, -30], [-38.1, -42.2], [-27.9, -51.8], [-18, -44], [-14, -48], [20, -74], [33, -76], [42.4, -76.5], [60, -84], [76, -95], [96.6, -106.9], [106.6, -87.3], [110, -89], [150, -121], [153.1, -123.8], [165.1, -109.4], [176.7, -116.9], [232, -48], [196, 92], [131, 158], [98, 120], [60, 122], [40, 118], [40, 95], [12.4, 92], [10, 100], [9, 126], [8, 150], [3.8, 172]];
