// Đường tỉnh 414B, metres 485-832 from the junction with ĐT413. Both sides, noted by eye in Street View (Google car, May 2026), one place every 22 m; no picture is copied.
// Places from the mapped outlines and sight lines, good to about 3 m. line = the street as d6-dt414b-k0-tim.mjs lays it. All s here are metres from the junction; whole() turns them into metres of this file. e: + = left (south-east), - = right.
// Left: big trees at the end of the lake, thicket, grey block wall 562-578, lane 584-592, brick wall, concrete and brick walls 604-617, cream wall with a gate 624-638, green sheet fence to 651, iron gate, brick wall to 667, garage with a roller shutter 684-691, pale sheet fence to 715, low wall to 732, houses far back at 748-775, bougainvillea 752-788, thicket.
// Right: grey shed 511, tall house with balconies and a long white building behind 503-531, brick wall 520-546, open shed with a red roof 584-598, thicket, houses far behind the gardens 640-676, gate with a flat roof 694-703, cream house with a red hip roof 711, white wall and porch house 719-729, low red roof 735, white house with a green roof and yellow bars 760, palms, white house 795-822.
// EMPTY on purpose: left 485-598, 615-648 (only walls), 692-744, 785-832; right 485-498, 535-582, 599-640, 738-757 and 823-832. A last 1 = mostly hidden by trees, the look is a guess.
import { wall, gate, blockWall, brickWall, siteFence } from '../survey-kit.mjs';
const O = 472.63, whole = (V) => { const m = (r, n) => r.map((v, i) => i < n ? +(v - O).toFixed(2) : v), t = (k, n) => (V[k] || []).map(r => m(r, n)); return { ...V, len: +(V.len - O).toFixed(2), zone: t('zone', 2), drop: t('drop', 2), pave: t('pave', 2), clear: t('clear', 2), known: t('known', 1), boxes: t('boxes', 1), plants: t('plants', 1), rows: V.rows.map(r => ({ ...r, list: r.list.map(h => m(h, 2)) })) }; };
export default whole({
  name: 'Đường tỉnh 414B', len: 847.79, reach: 45,
  line: [[21.1357509,105.4352585],[21.1356351,105.4351106],[21.135626,105.4350941],[21.1354662,105.4350262],[21.1352891,105.4349884],[21.1351879,105.4349832],[21.1351109,105.4349717],[21.1349282,105.4349533],[21.1348017,105.4349289],[21.1346641,105.4348897],[21.1345359,105.434832],[21.1344998,105.4347772],[21.1344076,105.4346228],[21.1343231,105.434441],[21.1342689,105.4342914],[21.1342594,105.4342676],[21.1341312,105.4340004],[21.1340344,105.4338379],[21.1340185,105.4338139],[21.133909,105.4336898],[21.1337805,105.4335538],[21.1335844,105.433353],[21.1334545,105.4332183],[21.1333301,105.4330785]],
  zone: [[485, 832, 4, 30], [485, 832, -30, -4]],
  drop: [],
  pave: [[618, 626, 4, 9], [651, 656, 4, 9], [688, 697, 4, 9], [692, 704, -8, -4], [719, 733, -9, -4], [743, 750, -10, -4]],
  rows: [
    // outlines that come from the footprints of 2024, not from the map: written as rows
    { e: -20.6, d: 12.2, list: [[499.1,503.8,2,"#e4e2da","f","d","w",-1,0,1]] },
    { e: -8.8, d: 6.2, list: [[508.9,514.2,1,"#b4b0a6",["m","#9a9890"],["a","#8a8880"],"n",-1,0]] },
    { e: -16.8, d: 12.4, list: [[503.8,512.1,3,"#e6dfcc","f","d",["b","#6a7a8a"],-1,0,{"rail":"posts"}]] },
    { e: -21.3, d: 9.7, list: [[513.7,516,2,"#e4e2dc","f","d","w",-1,0]] },
    { e: -22.9, d: 8.0, list: [[525.2,530.3,2,"#e4e2dc","f","d","w",-1,0]] },
    { e: -17.0, d: 5.4, list: [[528.5,533.3,1,"#dedbd2",["m","#8f938f"],"n","n",-1,0]] },
    { e: -11.3, d: 9.9, list: [[588,596.5,1,"#b8a898",["m","#9a3f38"],"e","n",-1,0]] },
    { e: -22.8, d: 6.2, list: [[585.6,591.4,1,"#e4e2da",["m","#a8443c"],"n","n",-1,0]] },
    { e: -18.5, d: 10.7, list: [[642.7,652.5,1,"#cfc8ba",["h","#8a7f78"],"h","n",-1,0]] },
    { e: -13.1, d: 4.0, list: [[667.7,672.5,1,"#d2cabc",["m","#8f8a80"],"h","n",-1,0,1]] },
    { e: -19.4, d: 8.7, list: [[663.5,671,1,"#e6e2d6",["g","#6f6a68"],"h","n",-1,0]] },
    { e: -19.6, d: 6.1, list: [[671,675.5,1,"#d8d0be","m","h","n",-1,0,1]] },
    { e: -5.9, d: 6.8, list: [[699.5,703.3,1,"#d6d2c6",["f","#cfccc0"],["c","#4a4e50"],"n",-1,0,{"flank":["n","#d6d2c6"]}]] },
    { e: -17.3, d: 11.9, list: [[696,709.3,2,"#e8dfb4",["m","#4a8a72"],"d","w",-1,0]] },
    { e: -17.3, d: 7.2, list: [[709.3,714,2,"#ebe3c4",["h","#a8463c"],"d",["w","#7a5a44"],-1,0]] },
    { e: -11.3, d: 4.1, list: [[722.7,728.3,1,"#d2ccbe",["m","#5a6a64"],["w","#6a5a4c"],"n",-1,["p","#5a6a64",2]]] },
    { e: -16.0, d: 8.2, list: [[718.8,727.2,1,"#e4e8ea",["g","#7f8f9a"],"h","n",-1,0]] },
    { e: -23.3, d: 5.1, list: [[732.9,736.8,1,"#c8b8a4",["m","#a8443c"],"h","n",-1,0]] },
    { e: -18.5, d: 4.7, list: [[732.3,736.8,1,"#d8d0be","m","h","n",-1,0,1]] },
    { e: -11.8, d: 6.5, list: [[732.8,736.8,1,"#d8d0be","t","h","n",-1,0,1]] },
    { e: -10.3, d: 5.4, list: [[761.2,769.6,2,"#eef0ea",["h","#3f8a72"],"d",["b","#8a6a54"],-1,0,{"rail":"posts","flank":["w","#eef0ea"]}]] },
    { e: -16.3, d: 8.2, list: [[758.8,764.6,1,"#eef0ea",["m","#3f8a72"],"n","n",-1,0]] },
    { e: -16.4, d: 6.8, list: [[765.6,770.3,1,"#d8d0be",["m","#8f938f"],"h","n",-1,0,1]] },
    { e: -27.1, d: 4.1, list: [[763.9,768.9,1,"#d8d0be","t","h","n",-1,0,1]] },
    { e: -15.7, d: 16.0, list: [[786.9,797.3,1,"#ecebe4",["m","#8a8f92"],"h","n",-1,0]] },
    { e: -16.3, d: 9.9, list: [[809.1,820.1,1,"#f0efe9",["g","#5c6268"],"h","n",-1,0]] },
    { e: 14.9, d: 4.4, list: [[599.9,603.7,1,"#c8a894",["t","#9a4c3c"],"h","n",-1,0]] },
    { e: 20.4, d: 6.3, list: [[649.6,655.2,1,"#e9ebe8",["m","#5f8a5c"],"n","n",-1,0]] },
    { e: 13.2, d: 4.9, list: [[672.1,679.4,2,"#e9e8e2","f","d","w",-1,0,1]] },
    { e: 20.8, d: 5.4, list: [[669.5,675.1,1,"#d8d0be","m","h","n",-1,0,1]] },
    { e: 26.1, d: 5.9, list: [[666.8,674,1,"#d8d0be","m","h","n",-1,0,1]] },
    { e: 19.7, d: 10.9, list: [[752.9,760.5,1,"#a89a8c",["m","#6f5a50"],["w","#5a4a40"],"n",-1,["p","#7a4a40",2]]] },
    { e: 24.7, d: 6.8, list: [[764.4,773.6,1,"#d8d4c8",["m","#4f8a72"],"h","n",-1,0]] },
    { e: 17.2, d: 10.0, list: [[776.2,783.1,1,"#d8d0be","t","h","n",-1,0,1]] },
    { e: 10.5, d: 4.9, list: [[777.9,782.8,1,"#d2cabc","m","h","n",-1,0,1]] },{ e: 8.2, d: 9, list: [[689.6, 695.8, 1, '#c8c2b4', ['m', '#a8564a'], ['x', '#8f907e'], 'n', -1, 0, { flank: ['n', '#c8c2b4'] }]] }],
  known: [],
  boxes: [
    ...brickWall(520, 534, -11, { h: 1.6 }), ...brickWall(537, 547, -10, { h: 1.8 }), [533, -8.6, 0.8, 0.05, 0.9, 1.9, '#b8322c', 0], ...brickWall(580, 586, -9.4, { h: 1.5 }),
    ...blockWall(562, 578, 9.6, { h: 1.7 }), ...brickWall(593, 602, 9, { h: 1.6 }), ...wall(604.6, 611.4, 6.2, 1.9, '#b9b6ac', '#a5a298'), ...brickWall(612, 617, 5.8, { h: 1.7 }),
    ...gate(627, 632.4, 8, { post: '#e6dcb8', h: 2.7, leaf: '#8a5a3c', open: false }), ...wall(633, 638, 8.2, 2, '#e9e0bc', '#d2c8a4'), ...wall(619.6, 626.4, 8, 2, '#e4e2da', '#cfccc4'), ...siteFence(638.4, 651, 7.4, { h: 2.2, col: '#2f6a52' }), ...gate(651.4, 655.6, 7.2, { post: '#8a8478', leaf: '#5a5e62', open: false }), ...brickWall(656, 667, 6.8, { h: 1.6 }), ...brickWall(672, 674, 7, { h: 1.6 }),
    ...siteFence(697.6, 715, 5.8, { h: 1.7, col: '#c4c8c8' }), ...blockWall(717, 732, 6.4, { h: 1.2 }),
    // white and brick walls before the porch house; yellow pipe gate; red sheet in front of the white house
    ...wall(719, 724.4, -10, 1.7, '#dedbd2', '#c4c0b4'), ...brickWall(713, 718.6, -10, { h: 1.4 }), ...gate(725, 729, -10, { post: '#dedbd2', leaf: '#9a9ea0', open: false }),
    ...[741, 744.5, 748, 751.5].map(s => [s, -7.6, 0.06, 0.06, 0, 1.4, '#d8a22c', 0]), [746.2, -7.6, 5.3, 0.04, 0.6, 0.68, '#d8a22c', 1], [746.2, -7.6, 5.3, 0.04, 1.2, 1.28, '#d8a22c', 0], ...siteFence(752, 760, -9.4, { h: 2.1, col: '#9a3f3a' }), ...brickWall(805, 819, -9.6, { h: 1.3 }),
  ],
  plants: [[488, 8, 'da', 1], [496, 8.6, 'xacu', 1.1], [503, -8, 'nhan'], [519, -13, 'nhan'], [525, -8, 'nhan'], [531, -8.4, 'dudu'], [541, -8, 'xoai', 1.1], [548, -8, 'nhan'], [565, -9, 'nhan'], [573, -9, 'nhan'], [581, -8.6, 'xoai'], [580, 7.6, 'xacu', 1.1], [600, 7, 'nhan'], [609, 8, 'xoai'], [615, 7.6, 'nhan', 1.1], [621, 7, 'xoai'], [619, -10, 'xacu', 1.2], [626, -9, 'muong'], [634, -8, 'nhan'], [645, 9.4, 'nhan'], [658, 8.4, 'xoai', 1.1], [663, 8.6, 'nhan', 1.1], [668, 7.4, 'xoai'], [676, 7, 'nhan'], [681, 7.4, 'nhan'], [680, 9, 'cauvua'], [670, -8, 'nhan'], [681, -8, 'nhan'], [689, -8.6, 'nhan'], [696, 6.8, 'xoai', 1.1], [716, 7.6, 'cauvua'], [718, 9, 'cauvua'], [735, 7, 'xoai'], [726, 9, 'nhan'], [738, -8.4, 'vai', 1.1], [741, -10, 'vai'],
    [752, 7, 'giay'], [756, 6.6, 'giay'], [760, 6.4, 'giay'], [765, 6.6, 'giay'], [778, 6.6, 'giay'], [782, 6.6, 'giay'], [786, 6.8, 'giay'], [772, 7, 'xoai'], [792, 7.4, 'xoai'], [798, 7.6, 'muong'], [757, -7.4, 'nhan'], [762, -7.4, 'xoai', 1.1], [768, -7.6, 'nhan'], [774, -8, 'co'], [779, -8, 'nhan'], [784, -7.8, 'co2'], [788, -8, 'co'], [793, -8, 'co2'], [798, -8, 'nhan'], [820, -8, 'xoai'], [826, -8, 'nhan'], [813, -8, 'cau'], [806, 8, 'tre'], [816, 8, 'tre'], [823, 8, 'muong']],
  palms: [], clear: [],
});
