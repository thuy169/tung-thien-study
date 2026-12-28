// Đường tỉnh 414B, metres 832-1255 from the junction with ĐT413. Both sides, noted by eye in Street View (Google car, May 2026), one place every 22 m to 1022, then every 45 m; no picture is copied.
// Places from the mapped outlines and sight lines, good to about 3 m. line = the street as d6-dt414b-k0-tim.mjs lays it. All s here are metres from the junction; whole() turns them into metres of this file. e: + = left (south-east), - = right.
// Left: lane 836, grey sheet fence 843-862, blue gate, white gate 874, tall house with balconies 888, yard under a blue-green sheet roof, white house with arches 895, long low building with a tile roof 897-910, old plaster wall and brick gate 912-934, trees, brick wall on a bank 965-996, low houses behind, cream gate 1008, bamboo and bananas, red gate of the hamlet 1160, old white house with a veranda 1190-1204, royal palms.
// Right: heap of soil 834, tall grass, low house 938, brick wall 912-960 with a green gate, red roof 978 and house with tile roofs 987, white three-storey house with a green roof terrace 1003, cream house with arches 1009, grey three-storey house 1015, garden, woods.
// EMPTY on purpose: left 832-878, 934-974, 1035-1184 and 1206-1255; right 832-886, 952-972 (only the wall) and 1024-1255 but for one guessed outline at 1160. A last 1 = mostly hidden by trees, the look is a guess.
import { wall, gate, blockWall, brickWall, siteFence, canopy } from '../survey-kit.mjs';
const O = 827.77, whole = (V) => { const m = (r, n) => r.map((v, i) => i < n ? +(v - O).toFixed(2) : v), t = (k, n) => (V[k] || []).map(r => m(r, n)); return { ...V, len: +(V.len - O).toFixed(2), zone: t('zone', 2), drop: t('drop', 2), pave: t('pave', 2), clear: t('clear', 2), known: t('known', 1), boxes: t('boxes', 1), plants: t('plants', 1), rows: V.rows.map(r => ({ ...r, list: r.list.map(h => m(h, 2)) })) }; };
export default whole({
  name: 'Đường tỉnh 414B', len: 1297.30, reach: 45,
  line: [[21.1334545,105.4332183],[21.1333301,105.4330785],[21.1332086,105.4329233],[21.1330957,105.4327727],[21.133078,105.4327523],[21.1329917,105.4326025],[21.132964,105.4325499],[21.132903,105.4324347],[21.1327755,105.4321686],[21.1327411,105.4320988],[21.1326926,105.4319974],[21.132598,105.4318221],[21.1324953,105.4316628],[21.1322807,105.4313385],[21.1319862,105.4307688],[21.131976,105.4307419],[21.1318515,105.4303809],[21.1318483,105.4303729],[21.1316645,105.4299185],[21.1316366,105.4297305],[21.1316347,105.429717],[21.1315533,105.4292434]],
  zone: [[832, 1255, 4, 30], [832, 1255, -30, -4]],
  drop: [[1015, 1031, -26, -8]],
  pave: [[872, 877, 4, 10], [890, 897, 4, 8], [926, 931, 4, 12], [975, 1006, -10, -4], [1005, 1010, 4, 8], [1140, 1166, 4, 9]],
  rows: [
    // outlines that come from the footprints of 2024, not from the map: written as rows
    { e: 21.0, d: 11.0, list: [[882.3,889.8,2,"#ecebe4",["h","#a5463a"],"d",["b","#8a7a68"],-1,0,{"rail":"posts","flank":["n","#d8d6ce"]}]] },
    { e: 14.6, d: 11.7, list: [[891.6,897.2,2,"#ecebe4",["h","#a5463a"],"d",["b","#8a7a68"],-1,0,{"rail":"posts"}]] },
    { e: 25.7, d: 8.4, list: [[892.1,898.3,2,"#e4e0d4","t","d","w",-1,0,1]] },
    { e: 21.3, d: 6.5, list: [[919.8,926.1,1,"#d8d0be","t","h","n",-1,0,1]] },
    { e: 23.2, d: 7.9, list: [[926.3,935.5,1,"#d8d0be","t","h","n",-1,0,1]] },
    { e: 19.0, d: 8.6, list: [[977.5,984.4,1,"#dedad0",["m","#7a4438"],"h","n",-1,0]] },
    { e: 18.5, d: 10.0, list: [[984.9,993,1,"#a88a74",["t","#8a5648"],"h","n",-1,0]] },
    { e: 18.4, d: 10.1, list: [[1006.5,1016.6,1,"#dcd8cc",["m","#8f938f"],"h","n",-1,0,1]] },
    { e: 11.3, d: 7.0, list: [[1012,1020,1,"#e4e0d6",["m","#a8483c"],"h","n",-1,0]] },
    { e: 16.6, d: 9.6, list: [[1022.1,1029.3,1,"#d8d0be","t","h","n",-1,0,1]] },
    { e: 11.1, d: 4.0, list: [[1027.2,1031.3,1,"#d2cabc","m","h","n",-1,0,1]] },
    { e: 16.4, d: 6.4, list: [[1186.7,1192.5,2,"#dedccf",["m","#a0483c"],"e",["b","#6a4a3c"],-1,0,{"rail":"posts"}]] },
    { e: 15.1, d: 6.3, list: [[1196.6,1202.9,2,"#e2e2dc","f","d",["w","#a5564a"],-1,0,{"flank":["w","#e2e2dc"]}]] },
    { e: -18.3, d: 4.7, list: [[932.2,944.6,1,"#e4e2da",["m","#8f9490"],"h","n",-1,0]] },
    { e: -23.1, d: 8.1, list: [[935.8,949,1,"#dfe6ea",["m","#c8d2d8"],["w","#4f7aa0"],"n",-1,0]] },
    { e: -26.4, d: 6.4, list: [[890.6,901.9,1,"#d8d4c8",["m","#8a8f8c"],"h","n",-1,0,1]] },
    { e: -23.9, d: 5.4, list: [[974.5,980.5,1,"#e4e0d4",["t","#a5463a"],"d","n",-1,["p","#8a3f38",2]]] },
    { e: -13.6, d: 9.5, list: [[974.5,980.9,1,"#d8d0be","t","h","n",-1,0,1]] },
    { e: -25.9, d: 6.9, list: [[981.8,991.1,2,"#ded2b8",["h","#a5463a"],"d",["b","#8a6a54"],-1,0,{"rail":"posts"}]] },
    { e: -24.7, d: 5.4, list: [[991.6,996.1,2,"#d8d0be","t","d","w",-1,0,1]] },
    { e: -14.4, d: 4.3, list: [[995.3,1000.4,2,"#e4dcc4",["h","#a5463a"],"d","w",-1,0]] },
    { e: -19.0, d: 7.6, list: [[1018.4,1022.4,1,"#d8d0be","m","h","n",-1,0,1]] },
    { e: -16.1, d: 7.0, list: [[1156.7,1164.9,1,"#d8d0be","m","h","n",-1,0,1]] },{ e: 6.8, d: 3.6, list: [[898.4, 910, 1, '#a5705a', ['t', '#a5523f'], 'n', 'n', -1, 0]] }, { e: 10.4, d: 7.4, list: [[877, 884, 2, '#b8b0a2', 'f', 'd', ['b', '#8a8478'], -1, 0, { rail: 'posts', flank: ['n', '#b8b0a2'] }]] },
    // right: the big houses of the shop with the blue board, fronts set back behind their gates
    { e: -11.6, d: 9, list: [[1000, 1006.8, 3, '#e9e8e2', ['r', '#5f8a72'], 'o', ['b', '#7a8a94'], -1, ['p', '#9a3a34', 2.4], { rail: 'posts' }]] }, { e: -13.4, d: 8, list: [[1007.2, 1011.6, 2, '#ebdfc0', ['g', '#a5564a'], 'd', ['b', '#6a4a3a'], -1, ['p', '#9a4a40', 2], { rail: 'posts' }], [1012, 1018, 3, '#c9c2b6', ['g', '#8a7f78'], 'd', ['b', '#8a3f38'], -1, 0, { rail: 'posts' }]] }],
  known: [],
  boxes: [
    // heap of soil and the blue board of the lane; grey sheet, blue gate
    [833.4, -8, 2.6, 1.6, 0, 1, '#b5734a', 2], [838.4, -5.6, 0.7, 0.05, 1.5, 2, '#2f5fb0', 0], [838.4, -5.6, 0.05, 0.05, 0, 1.5, '#8f9498', 0],
    ...siteFence(843, 862, 7.4, { h: 2, col: '#8f8c84' }), ...gate(863, 868, 7.6, { post: '#8a8478', leaf: '#3f7a94', open: false }), ...wall(868.6, 872.6, 7.6, 1.8, '#cfccc4', '#b8b4aa'),
    ...gate(873, 877, 6.6, { post: '#b8b2a6', h: 2.5, leaf: '#e6e8e6', open: true }), ...wall(877.6, 883, 6.8, 1.6, '#b0aca2', '#98948a'), ...canopy(878.4, 889, 7.4, 9.4, '#2f9a98', 2.9), ...gate(883.6, 887, 7, { post: '#d8c88c', leaf: '#6a4a38', open: false }), ...wall(887.4, 893, 7, 1.9, '#9aa0a4', '#7f8488'),
    ...gate(893.4, 897.8, 6.8, { post: '#cfccc4', leaf: '#2c2f33', open: false }), [911.6, 6, 0.14, 0.14, 0, 3, '#c98a90', 1],
    ...wall(912, 925, 10.6, 2, '#c4beb0', '#8a857a'), ...gate(925.4, 931, 11, { post: '#a5583f', h: 2.9, leaf: '#4a4e50', open: true }), ...wall(931.4, 936, 11, 2, '#c4beb0', '#8a857a'),
    ...brickWall(964, 975, 9, { h: 1.8 }), ...brickWall(984, 997, 8, { h: 1.7 }), ...gate(1005.6, 1009.8, 6.4, { post: '#d8cba0', leaf: '#d8cba0', open: false }),
    // right: brick walls, the sign and the gates of the big houses
    ...gate(903, 906.6, -9, { post: '#e4e2da', leaf: '#7f8486', open: false }), ...brickWall(912, 929, -9, { h: 1.7 }), ...gate(929.6, 933.4, -9, { post: '#a5583f', leaf: '#7a7470', open: false }), ...brickWall(935, 959, -8, { h: 1.7 }), ...gate(959.6, 963, -8, { post: '#4f7a5c', leaf: '#3f7a5c', open: false }), [958, -6, 1, 0.05, 0.8, 1.9, '#2f4f9a', 0],
    [972, -9, 2.4, 0.06, 2.2, 2.9, '#c2302c', 0], [970, -9, 0.05, 0.05, 0, 2.2, '#8f9498', 0], [974, -9, 0.05, 0.05, 0, 2.2, '#8f9498', 0], ...wall(980, 990, -10, 1.5, '#e4e2da', '#cfccc4'),
    ...gate(1000.6, 1005, -9, { post: '#a8a49a', h: 2.4, leaf: '#6a6e70', open: true }), ...gate(1007, 1011, -9.4, { post: '#d8d4c8', leaf: '#8a8e90', open: false }), ...wall(1011.4, 1016, -9.4, 1.5, '#dcd8cc', '#c4c0b4'), ...siteFence(1016.6, 1021, -9.6, { h: 2, col: '#5f9a7c' }), [1009.4, -7, 1.3, 0.06, 0.4, 2, '#1f3fb0', 0], [1006, -10.5, 0.2, 0.2, 0, 0.1, '#8a8478', 0],
    ...brickWall(1070, 1082, -8.4, { h: 1.5 }),
    // red gate of the hamlet over the path beside the street, flags of cloth before it
    [1157.6, 6.4, 0.35, 0.35, 0, 4.6, '#c0302c', 1], [1157.6, 11.4, 0.35, 0.35, 0, 4.6, '#c0302c', 1], [1157.6, 8.9, 0.16, 3, 3.9, 4.9, '#c8322c', 0], [1157.4, 8.9, 0.02, 2.2, 4.2, 4.6, '#f0dc9a', 0],
    ...[[1146, 9.6], [1149, 9.4], [1152, 6.6], [1155, 6.2]].flatMap(([s, e]) => [[s, e, 0.04, 0.4, 0.9, 2.3, '#c8322c', 0], [s, e, 0.04, 0.04, 0, 2.6, '#8f9498', 0]]),
    ...blockWall(1181, 1206, 9.4, { h: 1.3 }),
  ],
  plants: [[838, 7.6, 'cau'], [832, 9, 'xacu'], [845, -9, 'nhan'], [856, -8.6, 'dudu', 1.2], [862, -9, 'dudu', 1.2], [870, -8.4, 'nhan'], [876, -9, 'keo'], [884, -10, 'nhan', 1.1], [893, -9, 'xoai', 1.1], [907, -8, 'bui'], [913, -7, 'muong', 1.2], [923, -10.6, 'xacu'], [908, 11.6, 'xacu', 1.1], [914, 7.6, 'cauvua'], [919, 8.4, 'cauvua'], [929, -7.4, 'cauvua'], [923, 14, 'cauvua'], [934, 14, 'cauvua'], [943, 8, 'xoai', 1.1], [950, 8, 'nhan', 1.1], [958, 7.8, 'muong', 1.1], [976, 7, 'keo', 1.2], [985, 9.6, 'xoai', 1.2], [991, 9.8, 'xoai', 1.2], [998, 7.8, 'xoai', 1.2], [940, -10, 'bui'], [948, -9.8, 'chuoi'], [955, -10.4, 'buihoa'], [981, -7, 'bang'], [1008, -11, 'cau'], [1012, -11, 'cau'], [1013, 7.4, 'hoagiay'], [1017, 7.4, 'hoagiay'], [1018, -7.6, 'nhan'], [1025, 7.8, 'xoai'], [1022, -8, 'nhan'], [1031, 7, 'chuoi'], [1034, 7.4, 'chuoi'], [1038, 7, 'chuoi'], [1042, 8, 'xoai', 1.1], [1076, 7.6, 'tre', 1.2], [1084, 7.8, 'tre', 1.2], [1092, 8, 'tre'], [1078, -7, 'nhan', 1.1], [1090, -7.4, 'xacu'],
    [1147, 12, 'cauvua'], [1171, 12, 'cauvua'], [1174, 10, 'cauvua'], [1205, 7.4, 'cauvua', 1.2], [1209, 8, 'cauvua', 1.2], [1213, 7.4, 'cauvua', 1.1], [1217, 8, 'cauvua', 1.1], [1196, 7, 'bui']],
  palms: [], clear: [[1140, 1166, 4, 10]],
});
