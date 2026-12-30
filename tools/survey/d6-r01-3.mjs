// Đường Tản Lĩnh - Yên Bài, metres 1050-1546 of the whole road (dot-6/tim-r01.json). Both sides, noted by eye in Street View (Google car, May 2026), one place every 25-45 m; no picture is copied.
// Places from the footprints of 2024 and sight lines, good to about 3 m; between 1330 and 1450 the mapped middle lies up to 7 m beside the real one, so there about 5 m. All s are metres of the WHOLE road (whole() turns them into metres of this file); + = left (north, then east), - = right.
// Left: long white sheet building 1053, white entrance 1080 with a dark sliding gate, picket fence, flowering wall to 1140; low sheds, houses behind walls 1157-1204, trees; shops 1224-1256; lane 1295 under a lattice mast; wall under big trees; two gates with a long blue beam 1370 and 1423, wide apron, long low row 1446-1481 set back; bananas, guard rail.
// Right: low white houses 1069, big advertisement 1098; thicket; sheds 1141, bare house 1193, row of shops 1203-1231, open shed with a red roof 1250, concrete shop 1276; bushes; low shops 1368-1460 (tyres, tiles) under trees; green sheet sheds 1478-1504, big tree.
// EMPTY on purpose: left 1106-1139, 1257-1269, 1297-1304, 1331-1376, 1387-1422, 1432-1445, 1494-1546; right 1108-1140, 1232-1249, 1342-1352, 1410-1438, 1461-1477, 1505-1546. A last 1 = mostly hidden, the look is a guess.
import { wall, fence, ironGate } from '../survey-kit.mjs';
const O = 1021.6, whole = (V) => { const m = (r, n) => r.map((v, i) => i < n ? +(v - O).toFixed(2) : v), t = (k, n) => (V[k] || []).map(r => m(r, n)); return { ...V, len: +(V.len - O).toFixed(2), zone: t('zone', 2), drop: t('drop', 2), pave: t('pave', 2), clear: t('clear', 2), known: t('known', 1), boxes: t('boxes', 1), rows: V.rows.map(r => ({ ...r, list: r.list.map(h => m(h, 2)) })), trees: { ...V.trees, rows: V.trees.rows.map(([e, st, a, b, k]) => [e, st, +(a - O).toFixed(2), +(b - O).toFixed(2), k]) } }; };
// L / R(s0, s1, near, far, house…) = one house left / right, near and far = metres of its front and back from the middle of the road; one = one tree
const L = (a, b, n, f, ...h) => ({ e: n, d: +(f - n).toFixed(1), list: [[a, b, ...h]] }), R = (a, b, n, f, ...h) => ({ e: -n, d: +(f - n).toFixed(1), list: [[a, b, ...h]] }), one = (s, e, kind) => [e, 1, s + 1.25, s + 1.25, kind], AW = (c, d = 2.6) => ['p', c, d], board = (s, e, l, y0, y1, c) => [[s, e, l, 0.05, y0, y1, c, 0], [s - l + 0.1, e, 0.05, 0.05, 0, y0, '#8f9498', 0], [s + l - 0.1, e, 0.05, 0.05, 0, y0, '#8f9498', 0]];
export default whole({
  name: 'Tản Lĩnh - Yên Bài', len: 1546, reach: 45,
  line: [[21.100298,105.430753],[21.100292,105.430878],[21.100235,105.431532],[21.100122,105.432841],[21.099842,105.433645],[21.099251,105.434261],[21.098234,105.434664],[21.098158,105.434694],[21.098063,105.43472],[21.097581,105.434856]],
  zone: [[1050, 1546, 4, 36], [1050, 1546, -45, -4]],
  drop: [],
  pave: [[1078, 1090, 4.6, 8], [1140, 1155, 4.6, 7.8], [1222, 1252, 4.6, 7.4], [1306, 1372, 4.6, 8.4], [1374, 1417, 4.6, 14], [1423, 1482, 4.6, 21], [1069, 1106, -10, -4.6], [1203, 1232, -13.4, -4.6], [1250, 1300, -13, -4.6], [1368, 1410, -13.4, -4.6], [1436, 1461, -16, -4.6]],
  rows: [
    L(1053.4, 1072.6, 9, 26, 1, '#e4e6e4', ['m', '#c8cccc'], ['w', '#b4b8b8'], 'n', -1, 0, 0, { flank: 's' }), L(1073.6, 1081, 17, 23, 1, '#cfc6b4', ['t', '#a14b3c'], 'h', 'n', -1, 0, 1), L(1080.4, 1087, 8.6, 14, 1, '#eceeec', 'f', ['a', '#4a4e52'], 'n', -1, 0),
    L(1088, 1094, 9, 17, 2, '#dcd6c8', ['g', '#a8463a'], 'd', ['b', '#c0a080'], -1, 0), L(1097.6, 1105, 29, 38, 2, '#d8d2c4', ['g', '#a8463a'], 'd', 'w', -1, 0, 1), L(1107, 1118.6, 15, 22, 1, '#cbc2b0', ['t', '#9c5140'], 'h', 'n', -1, 0, 1),
    L(1140.6, 1147.6, 8.4, 20, 1, '#a89f8f', ['m', '#8a8f8c'], ['f', '#7f8a86'], 'n', -1, 0), L(1148.2, 1154, 9.4, 19, 1, '#b4a896', ['m', '#8f5a4a'], 'd', 'n', -1, 0),
    L(1158, 1165.4, 10, 18, 1, '#cfc4ae', ['t', '#a0503e'], 'h', 'n', -1, 0), L(1166.4, 1172, 10, 28, 1, '#d2c8b2', ['t', '#a0503e'], 'h', 'n', -1, 0, 1), L(1173, 1180, 9.6, 16, 1, '#dfd2ac', 'm', 'd', 'n', -1, 0), L(1182.4, 1187.6, 10, 27, 2, '#d8d2c6', 'f', 'd', 'w', -1, 0, 1),
    L(1189, 1197.6, 11, 30, 2, '#e2d8c2', ['h', '#a8463a'], 'd', ['b', '#b88a68'], -1, 0), L(1198.4, 1203.6, 7.6, 13, 1, '#c4baa6', 'm', 'o', 'n', ['TẠP HÓA THANH HÀ', 0.8, '#c8302a', '#ffeb80'], AW('#8f9492', 1.8)), L(1199.6, 1205.6, 15, 26, 1, '#c9c0ae', 't', 'h', 'n', -1, 0, 1),
    L(1208.6, 1218.4, 11, 15.6, 1, '#c6bca8', ['t', '#97503f'], 'h', 'n', -1, 0, 1), L(1211, 1222.6, 17, 30, 1, '#cbc2b0', ['t', '#97503f'], 'h', 'n', -1, 0, 1),
    L(1224.6, 1233.6, 7.8, 18.6, 1, '#dcdedc', 'f', 'g', 'n', ['VĂN PHÒNG PHẨM', 0.9, '#e6e8e8', '#2f5a9a'], 0), L(1245, 1250, 7.8, 20, 1, '#d2ccc0', 'm', 'o', 'n', ['ĐIỆN MÁY', 1.1, '#e8e8e4', '#c8302a'], AW('#a8aca8', 2)), L(1250.4, 1255.4, 9, 20, 1, '#d6d0c4', 'f', 'o', 'n', ['ĐIỆN THOẠI · PHỤ KIỆN', 1, '#2f62a8', '#ffffff'], 0),
    L(1270.8, 1281, 9.4, 24, 1, '#c9c0ae', ['t', '#9c5140'], 'h', 'n', -1, 0, 1), L(1282, 1291.6, 15, 28, 1, '#c4bba8', 'm', 'h', 'n', -1, 0, 1),
    // beyond the wide lane: dark shed, low tiled house
    L(1314.4, 1319.4, 9.8, 13.8, 1, '#6f6a62', ['m', '#5f625f'], 's', 'n', -1, 0), L(1320, 1328, 12.6, 18.6, 1, '#cfc2a8', ['t', '#a84a3a'], 'h', 'n', -1, 0),
    // long low row behind the wide apron
    L(1446.4, 1455, 22.4, 30, 1, '#e2d8b4', ['m', '#9a9f9c'], ['x', '#a8acac'], 'n', -1, 0), L(1455.4, 1463.6, 22.4, 30, 1, '#dcdcd6', ['m', '#9a9f9c'], 'o', 'n', ['VẬT TƯ NÔNG NGHIỆP', 1.1, '#c8302a', '#ffeb60'], 0), L(1464, 1472, 22.4, 30, 1, '#dcdcd6', ['m', '#9a9f9c'], 'g', 'n', ['QUÁN ĂN', 1.1, '#3f8a4c', '#ffffff'], 0), L(1472.4, 1481, 22.4, 30, 1, '#d8d8d2', ['m', '#9a9f9c'], ['x', '#a0a6a6'], 'n', -1, 0),
    L(1484.6, 1492, 15, 26, 1, '#c6bda8', 'm', 'h', 'n', -1, 0, 1),
    // right
    R(1070, 1082.6, 18.4, 32, 1, '#e6e4dc', ['m', '#a8564a'], 'h', 'n', -1, 0), R(1074, 1079, 10.6, 14, 1, '#eceeec', 'f', 'g', 'n', ['CÔNG TY', 0.7, '#c8302a', '#ffffff'], 0), R(1089.4, 1096, 24.6, 33, 1, '#a4ada6', ['m', '#8a9490'], 's', 'n', -1, 0), R(1108, 1130, 25.6, 38, 1, '#d2c8b4', ['t', '#a84a3a'], 'h', 'n', -1, 0),
    R(1141.6, 1152.6, 17.4, 29, 1, '#a88470', ['m', '#8a8f8c'], 's', 'n', -1, 0), R(1168, 1176.6, 21.6, 38, 1, '#cbc2b0', ['t', '#9c5140'], 'h', 'n', -1, 0, 1),
    R(1194, 1201.6, 14.6, 29, 2, '#b4aca0', 'f', 'e', ['k', '#a87860'], -1, 0),
    // row of shops
    R(1203.4, 1210, 14, 26, 1, '#cfc4ae', ['m', '#8f9492'], 'o', 'n', ['ĐẠI LÝ TẠP HÓA', 1.1, '#e07a2c', '#ffffff'], AW('#d8643a', 3)), R(1210.4, 1217, 14, 26, 1, '#cbc2b2', ['m', '#8f9492'], 'o', 'n', ['ĐIỆN NƯỚC DÂN DỤNG', 1.1, '#2f5fb0', '#ffffff'], AW('#8f9492', 3)), R(1217.4, 1222.6, 14, 26, 1, '#cbc2b2', ['m', '#8f9492'], 'o', 'n', ['THỨC ĂN CHĂN NUÔI', 1.1, '#c8302a', '#ffeb60'], AW('#8f9492', 3)),
    R(1223.6, 1230.6, 15.4, 28, 1, '#a9adaa', ['m', '#8f9492'], 'o', 'n', ['SƠN NƯỚC', 1.2, '#e6eaec', '#2f5fb0'], AW('#8f9492', 2.4), 0, { flank: 's' }),
    // large open shed with a red sheet roof, dark brick front
    R(1251, 1268, 16.4, 34, 1, '#7a4a3e', ['m', '#a8403a'], 'e', 'n', -1, AW('#a8403a', 3)), R(1269, 1275.6, 16, 32, 1, '#c4b8a4', ['m', '#9a5044'], 'o', 'n', ['QUÁN NƯỚC', 0.9, '#c8302a', '#fff0c0'], AW('#8f9492', 2.4)),
    R(1277, 1295.6, 13.4, 32, 1, '#b8b6ae', 'f', 'e', 'n', ['VẬT LIỆU XÂY DỰNG', 1, '#e6e2d6', '#a8281f'], 0), R(1297, 1306.6, 16, 28, 1, '#cbc2b0', ['t', '#9c5140'], 'h', 'n', -1, 0, 1), R(1309.6, 1320, 18, 27, 1, '#e0cf98', ['t', '#a1503f'], 'h', 'n', -1, 0),
    R(1354, 1365, 18, 34, 1, '#dcd6c8', ['t', '#a1503f'], 'h', 'n', -1, 0, 1),
    R(1368.6, 1376.6, 14, 22, 1, '#7f7468', ['m', '#6f625a'], 'o', 'n', -1, AW('#8f9492', 2.6), 0, { room: 'eatery' }), R(1377.2, 1384.6, 14.4, 23, 1, '#8a8070', ['m', '#7a6a60'], ['a', '#6f6a60'], 'n', -1, AW('#8f9492', 2.4)), R(1374, 1383, 25, 34, 2, '#d8c8b8', ['m', '#a8403a'], 'd', ['w', '#6f7a80'], -1, 0),
    R(1388, 1398, 14.4, 28, 1, '#4f7a62', ['m', '#7f8482'], 'e', 'n', ['LỐP XE · ẮC QUY', 0.9, '#c8302a', '#ffffff'], AW('#8f9492', 2.4), 0, { room: 'garage' }), R(1398.6, 1408.6, 14.6, 28, 1, '#c4baa6', ['m', '#7f8482'], 'o', 'n', ['SỬA XE MÁY', 0.9, '#c8302a', '#ffeb60'], AW('#8f9492', 2.4), 0, { room: 'garage' }),
    R(1439.4, 1444.8, 18, 34, 1, '#cbc2b2', ['m', '#8f9492'], 'o', 'n', ['GẠCH ỐP LÁT', 1.4, '#c8302a', '#ffeb60'], AW('#a8483c', 3)), R(1445.4, 1450.8, 18.4, 32, 1, '#c8beac', ['m', '#8f9492'], 'o', 'n', ['THIẾT BỊ VỆ SINH', 1.4, '#c8302a', '#ffffff'], AW('#a8483c', 3)), R(1451.6, 1459.4, 22, 28, 1, '#c4baa6', 'm', ['a', '#8a8f8c'], 'n', -1, 0, 1),
    // green sheds of corrugated sheet
    R(1478.6, 1488.4, 9.6, 20, 1, '#4f8a6a', ['m', '#7f8482'], 's', 'n', -1, 0, 0, { flank: 's' }), R(1489.4, 1503.6, 8.6, 18, 1, '#4a8264', ['m', '#7f8482'], ['f', '#4a7a60'], 'n', -1, 0, 0, { flank: 's' }),
  ],
  known: [],
  boxes: [
    // left: grey picket fence, blue-grey panel wall with the dark sliding gate, white picket fence, flowering wall
    ...fence('rail', 1053, 1077, 7.4, { h: 1.7, col: '#b8bcbc' }), [1078.8, 7.4, 1.6, 0.15, 0, 2.6, '#8fa4b4', 1], [1083.8, 7.6, 3.2, 0.06, 0.1, 2, '#3a3e42', 1], ...[0.5, 0.9, 1.3, 1.7].map(y => [1083.8, 7.52, 3.1, 0.02, y, y + 0.08, '#6a6e72', 0]), ...fence('rail', 1088, 1106, 7.6, { h: 1.5, col: '#eceeea' }),
    ...fence('blocks', 1106, 1139, 7.8, { h: 1.7, col: '#a9a698' }), ...fence('vine', 1108, 1137, 7.8, { h: 1.8 }),
    // right: big advertisement
    [1098, -10, 4.4, 0.12, 1.6, 6.2, '#eceeec', 0], [1098, -9.86, 4, 0.02, 4.6, 5.9, '#3f74b8', 0], [1098, -9.86, 4, 0.02, 2, 3, '#e08a3a', 0], [1094.6, -10.1, 0.14, 0.14, 0, 1.7, '#8f9498', 1], [1101.4, -10.1, 0.14, 0.14, 0, 1.7, '#8f9498', 1], ...ironGate(1083, 1088, -9.6, { col: '#7f8a86', h: 2.2 }),
    // left: walls and gates of the houses
    ...fence('rail', 1155, 1166, 7.8, { h: 1.6, col: '#a8a9a2' }), ...wall(1166, 1173, 7.8, 1.7, '#ddcda2', '#b4a88c'), ...ironGate(1173, 1177, 7.8, { col: '#6a6e6a', h: 2.2 }), ...wall(1177, 1181, 7.8, 1.7, '#ddcda2', '#b4a88c'), ...fence('vine', 1166, 1172, 7.8, { h: 1.8 }), ...fence('blocks', 1181, 1188, 7.8, { h: 1.8, col: '#a4a59f' }), ...ironGate(1188, 1192.4, 7.8, { col: '#b8ccdc', h: 2.2 }), ...fence('blocks', 1192.4, 1197.6, 7.8, { h: 1.8, col: '#a4a59f' }), ...fence('rail', 1205, 1220, 7.8, { h: 1.6, col: '#a8a9a2' }),
    ...board(1166, -7.6, 0.9, 1.2, 2.4, '#c2302a'), ...board(1174, -7.6, 0.9, 1.2, 2.4, '#c2302a'),
    // paling fence of concrete before the wide lane; pole and lattice mast
    ...fence('rail', 1259, 1289, 7.8, { h: 1.6, col: '#b4b4ac' }), [1288.4, 6.4, 0.16, 0.16, 0, 10.5, '#a4a49e', 1], ...[[-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8]].map(([a, b]) => [1296 + a, 14 + b, 0.07, 0.07, 0, 24, '#b0583c', 1]), ...[3, 6, 9, 12, 15, 18, 21, 24].map(y => [1296, 14, 0.85, 0.85, y - 0.08, y, '#c8c8c2', 0]),
    [1290.6, -10, 0.35, 0.35, 0, 5.4, '#b3302a', 1], [1290.6, -9.6, 0.9, 0.05, 3.2, 5.2, '#e6e2d6', 0],
    // left: brown pillars and wall under the big trees
    ...fence('bricks', 1310.4, 1314, 9.4, { h: 1.7, col: '#8a6a54' }), ...fence('bricks', 1325, 1362, 9.4, { h: 1.7, col: '#8a6a54' }), ...[1310.4, 1314, 1325, 1331, 1337, 1343, 1349, 1355, 1362].map(s => [s, 9.4, 0.28, 0.28, 0, 2.2, '#7a5a48', 1]),
    // two gates with a long blue beam over concrete pillars, hedge plants between them
    ...[[1370.4, 1380, 15.6], [1423.4, 1432, 10.6]].flatMap(([a, b, e]) => [[a, e, 0.45, 0.45, 0, 4.6, '#b4aea2', 1], [b, e, 0.45, 0.45, 0, 4.6, '#b4aea2', 1], [(a + b) / 2, e, (b - a) / 2 + 0.6, 0.3, 3.9, 4.7, '#2f4f9a', 1], [(a + b) / 2, e - 0.32, (b - a) / 2 - 0.6, 0.02, 4.15, 4.45, '#e8e0a0', 0]]),
    ...fence('rail', 1388, 1417, 15.4, { h: 1.4, col: '#c4c0b4' }), [1433.6, 11, 1.2, 0.1, 0, 2.2, '#c86a5a', 1],
    // tyres, red boards on the paving
    ...[1391, 1393, 1395].map(s => [s, -10.6, 0.5, 0.45, 0, 0.8, '#26282a', 2]), ...board(1437, -9.6, 1.4, 0.7, 1.8, '#c8302a'), [1448, -14.2, 2.6, 0.5, 0, 0.9, '#b8685a', 1],
    // guard rail on the left before the bridge
    ...[1495, 1505, 1515, 1525, 1535].map(s => [s, 5.4, 5.05, 0.05, 0.42, 0.74, '#b9bec0', 1]),
  ],
  trees: { size: 1, gaps: [], rows: [one(1076, 7, 'bui'), one(1084, -11.6, 'nhan'), one(1103, -13, 'xoai'), [9.8, 5, 1108, 1138, 'hoagiay'], [-9, 5, 1108, 1139, 'nhan'], [-14.6, 7, 1108, 1140, 'keo'], one(1155, 10.6, 'dudu'), one(1153, -9.6, 'nhan'), one(1160, -10.6, 'xoai'), [-11.4, 7, 1168, 1191, 'nhan'], one(1186, 9.2, 'nhan'), [6.6, 7, 1206, 1220, 'xacu'], one(1236, 8.6, 'xoai'), one(1238, -10, 'nhan'), one(1245, -11, 'xoai'), [10, 6, 1259, 1268, 'nhan'], one(1284, 10.4, 'xoai'), one(1303, -10.6, 'xoai'), [-10, 3.4, 1309, 1321, 'bui'], [-10, 3.4, 1333, 1339, 'bui'], one(1314, -12, 'dudu'), one(1318, -13, 'dudu'), one(1339, -12.6, 'nhan'), one(1312, 6.8, 'xacu'), [6.8, 8.4, 1325, 1361, 'xacu'], [12.6, 9, 1332, 1361, 'keo'], [-10, 3, 1345, 1366, 'bui'], one(1350, -13.6, 'nhan'), [12.4, 3.4, 1389, 1416, 'buitron'], one(1396, 11, 'nhan'), one(1407, 10.4, 'xoai'), one(1435, 7.4, 'sau'), one(1467, 9.6, 'sau'), one(1478, 14.6, 'cauvua'), [7, 6.4, 1410, 1417, 'xacu'], [-8, 6.4, 1412, 1417.5, 'xacu'], [-8, 6.4, 1424, 1434, 'xacu'], [-8.6, 6, 1463, 1476, 'xoai'], [7.4, 3.2, 1483, 1494, 'chuoi'], [11, 3.6, 1484, 1494, 'chuoi'], [9, 5, 1496, 1543, 'keo'], [14.4, 6, 1497, 1543, 'nhan'], one(1514, -8.4, 'xacu'), [-10.6, 6, 1520, 1543, 'nhan'], [-7.6, 6, 1523, 1543, 'bui']] },
  palms: [],
});
