// Unnamed road m01, metres 970-1470 of the whole road, both sides, noted by eye in Street View (Google car, May 2026), a place every 30-40 m; no picture is copied. Good to about 3 m. A last 1 in a house = its look is a guess.
// Left: red earth slope with bananas, long grey block wall with a green coping 1085-1125, sand yard 1150-1215 with a transformer, piles of blocks, white house set back 1329, white and blue house 1365, row under low sheet roofs 1405-1436.
// Right: bamboo bank, white house 1000, trees, low sheds 1182-1209, plots with pipes, cream house 1321, open shed 1379, then the long yellow wall of the barracks from 1430 (only the wall and the trees are seen).
// EMPTY on purpose: left 970-1080, 1127-1150, 1262-1328 (red earth), 1382-1400 (garden); right 1010-1170 (trees), 1215-1318, 1395-1412.
import { fence, transformer } from '../survey-kit.mjs';
import { stretch, along, line, gate, wall } from './d6-m-0-tim.mjs';
export default stretch('m01', { a: 970, b: 1470,
  houses: [
    [1092, 1108, 13, 12, 2, '#cfc8b8', 't', 'd', 'w', -1, 0, 1], [1220, 1226, 7.4, 16, 1, '#b8b0a0', ['m', '#a8443a'], 's', 'n', -1, 0], [1329.6, 1348, 23, 16, 2, '#eeece6', ['h', '#a8483c'], 'd', ['b', '#7a8a98'], -1, 0], [1365, 1380, 11, 14, 3, '#e6ecf2', 'f', 'd', ['b', '#3f6a9a'], -1, 0, { rail: 'glass' }],
    [1405, 1415, 7.6, 14, 1, '#a89880', ['m', '#7f8a90'], ['w', '#7a3a2c'], 'n', [41, 1, '#c8322c', '#ffffff'], 0], [1415.6, 1425, 10, 11, 1, '#d8d2c4', ['m', '#8a9094'], 'h', 'n', -1, 0], [1425.6, 1436, 8.4, 13, 1, '#cfc6b0', ['m', '#8a5a48'], 'h', 'n', -1, 0], [1445, 1458, 12, 14, 3, '#dcd6c8', 'f', 'd', 'w', -1, 0, 1],
    // right
    [1000, 1008, -16, 14, 2, '#eeeeea', 'f', 'd', 'w', -1, 0, 1], [1182, 1188.6, -11, 12, 1, '#b8b4a8', ['m', '#7f8a90'], ['a', '#2f7a50'], 'n', [93, 0.9, '#2f8a4a', '#ffffff'], 0], [1189, 1194.6, -11, 12, 1, '#a8a498', ['m', '#7f8a90'], 'o', 'n', [8, 0.8, '#e8e4d8', '#c8322c'], 0], [1195, 1201, -11, 12, 1, '#c8c0ac', ['m', '#8a9094'], ['x', '#e0d4b4'], 'n', -1, 0],
    [1321, 1337, -17, 14, 1, '#e2d6b4', ['g', '#a0503e'], 'h', 'n', -1, 0], [1379, 1392, -10.4, 11, 1, '#9a9a92', ['m', '#a83c34'], 'e', 'n', -1, 0], [1371, 1378.6, -19, 13, 2, '#d8d4c8', 'f', 'd', 'w', -1, 0, 1],
  ],
  boxes: [
    ...along(1085, 1125, (x, y) => wall(x, y, 6.8, 2.2, '#9a9c98', '#4f7a5a')), ...transformer(1163, 7.6),
    // heaps of sand and gravel, piles of blocks
    [1156, 13, 5, 4, 0, 1.6, '#cdb88a', 1], [1156, 13, 3, 2.4, 1.6, 2.8, '#d2be92', 0], [1169, 15, 5.4, 4.4, 0, 1.8, '#c8b284', 1], [1169, 15, 3.4, 2.6, 1.8, 3.2, '#cdb88a', 0], [1202, 12.4, 5, 3.4, 0, 1.5, '#cdb88a', 1], [1202, 12.4, 2.8, 1.9, 1.5, 2.5, '#d2be92', 0], [1246, 12, 3, 2.4, 0, 1.2, '#9a9a96', 1], [1253, 9.6, 1.6, 1, 0, 1.3, '#a8aaa6', 1], [1258, 9.6, 1.6, 1, 0, 1.1, '#a8aaa6', 1],
    ...wall(1362, 1370.6, 7.4, 1.8, '#dcdedc'), ...gate(1371, 1377.4, 7.4, { post: '#e8ecee', leaf: '#5a6470', h: 2.5 }), [1374, 8.2, 3.6, 1.2, 2.6, 2.7, '#8a9094', 0], ...fence('brick', 1390, 1403, 7, { h: 1.6 }), ...fence('rail', 1416, 1420.6, 7.2, { h: 1.4, col: '#ecece8' }), ...gate(1421, 1425.4, 7.2, { leaf: '#2f7a50' }), [1423.2, 7.8, 2.6, 1, 2.6, 2.7, '#3f7a5a', 0], ...fence('brick', 1437.6, 1455, 7, { h: 1.6 }),
    // right
    ...gate(1002, 1007, -9, { post: '#e4e4de', leaf: '#8a8f92' }), ...wall(995, 1001.4, -9, 1.7, '#e0e0da'), ...fence('site', 1201.6, 1210, -9.6, { h: 2, col: '#3a6a9a' }), [1222, -8.4, 1.4, 0.5, 0, 1, '#a8aaa6', 1], [1228, -8.4, 1.4, 0.5, 0, 1, '#a8aaa6', 1], [1225, -8.4, 1.4, 0.5, 1, 1.9, '#a8aaa6', 0],
    ...along(1244, 1310, (x, y) => fence('blocks', x, y, -7.2, { h: 0.7 })), ...fence('brick', 1320, 1342, -7.6, { h: 1.1 }), ...gate(1343, 1347.6, -7.6, { post: '#b88a70', leaf: '#6a6a66' }), ...wall(1366, 1373, -7.8, 1.8, '#a8a8a2'), ...gate(1373.6, 1378.6, -7.8, { leaf: '#a83c34' }),
    [1423, -9.4, 1.6, 0.3, 0, 0.9, '#a86a50', 1], [1423, -9.4, 1.5, 0.12, 0.9, 1.9, '#b03a30', 0], ...along(1430, 1470, (x, y) => fence('camp', x, y, -8.6), [[1460.6, 1465.4]]),
  ],
  pave: [[1404, 1437, 3.2, 7.4], [1182, 1210, -11, -3.2]],
  skip: [[1241, -9]],
  trees: [...line(976, 1080, 9, 8.6, ['chuoi', 'bui', 'chuoi', 'keo']), ...line(1088, 1124, 6, 9, ['nhan', 'bui', 'xoai']), ...line(1130, 1148, 6, 8, ['bui', 'keo']), [1228, 7.4, 'nhan'], ...line(1264, 1324, 10, 8.6, ['bui', 'nhan', 'bui']), [1338, 9, 'nhan'], [1352, 8, 'xoai'], [1358, 9, 'nhan'], [1385, 9, 'cau'], [1395, 9, 'nhan'], [1400, 10, 'xoai'], [1428, 6.4, 'dudu'], [1440, 9, 'nhan'], [1467, 8, 'nhan'],
    ...line(975, 993, 4, -8, 'tre'), ...line(1012, 1172, 7, -8, ['keo', 'nhan', 'bui', 'xacu', 'keo']), ...line(1018, 1166, 11, -12, ['keo', 'xacu']), ...line(1216, 1240, 6, -9, 'bui'), ...line(1250, 1312, 9, -9, ['bui', 'dudu', 'bui']), [1350, -8.6, 'nhan'], [1357, -9, 'xoai'], [1363, -8.4, 'bui'], ...line(1396, 1408, 5, -8, ['nhan', 'xacu']), ...line(1432, 1458, 8, -6, 'xacu'), ...line(1434, 1470, 9, -12, ['xacu', 'bachtan'])],
});
