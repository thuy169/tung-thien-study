// Đường tỉnh 414B, metres 14-485 from the junction with ĐT413. Both sides, noted by eye in Street View (Google car, May 2026), one place every 22 m, every 44 m along the lake; no picture is copied.
// Places from the mapped outlines and sight lines, good to about 3 m. line = the street as d6-dt414b-k0-tim.mjs lays it. All s here are metres from the junction; whole() at the end turns them into metres of this file. e: + = left (east), - = right.
// Left: thick trees and bananas to 104, ruined brick wall, white wall in the mouth of a lane 145, garden behind wire netting 160-212, brick gate 214, netting and acacias to 286, thicket, low brick house 330, lake with a guard rail from 378.
// Right: rice to 45; low row 64-102 (brown porch, dark porch with a white two-storey house behind, green sheet, cream house, sheds and kiosk); brick wall and low house with a grey tile roof 136; trees; brick wall and white gate 232-247; picket fence and trees 262-304; brick wall with a white house behind 320-341; green gate 346; guard rail and tall grass to 485.
// EMPTY on purpose: left 14-210, 220-318 and 341-485; right 14-60, 104-130, 154-220, 235-310 and 350-485. A last 1 = mostly hidden by trees, the look is a guess.
import { wall, gate, fence, blockWall, brickWall, siteFence, netFence } from '../survey-kit.mjs';
const O = 0.00, whole = (V) => { const m = (r, n) => r.map((v, i) => i < n ? +(v - O).toFixed(2) : v), t = (k, n) => (V[k] || []).map(r => m(r, n)); return { ...V, len: +(V.len - O).toFixed(2), zone: t('zone', 2), drop: t('drop', 2), pave: t('pave', 2), clear: t('clear', 2), known: t('known', 1), boxes: t('boxes', 1), plants: t('plants', 1), rows: V.rows.map(r => ({ ...r, list: r.list.map(h => m(h, 2)) })) }; };
const rail = (a, b, e) => { const o = []; for (let s = a; s < b - 1; s += 8) { const t = Math.min(b, s + 8); o.push([(s + t) / 2, e, (t - s) / 2, 0.05, 0.42, 0.74, '#b9bec0', 1]); } return o; };
export default whole({
  name: 'Đường tỉnh 414B', len: 492.64, reach: 40,
  line: [[21.1394225,105.4367742],[21.1391998,105.4367351],[21.1388698,105.4366682],[21.1388063,105.4366817],[21.1386387,105.4367209],[21.1385944,105.4367379],[21.138479,105.4367923],[21.1383141,105.4368752],[21.1382438,105.4369108],[21.138048,105.4369162],[21.1378791,105.4368823],[21.1378671,105.4368795],[21.1376489,105.436722],[21.1375083,105.4365968],[21.1373668,105.4364732],[21.1372074,105.4363631],[21.1371235,105.4363134],[21.1370448,105.4362872],[21.1367786,105.4361951],[21.1365982,105.4361327],[21.1365501,105.4361196],[21.1364378,105.4360318],[21.1363668,105.4359723],[21.1361787,105.4357548],[21.1359355,105.43547],[21.1357509,105.4352585],[21.1356351,105.4351106]],
  zone: [[14, 485, 4, 30], [14, 485, -30, -4]],
  drop: [[60, 103, -30, -4]],
  pave: [[62, 104, -11, -4], [322, 340, 4, 9], [343, 349, -10, -4]],
  rows: [
    // outlines that come from the footprints of 2024, not from the map: written as rows
    { e: -13.0, d: 3.5, list: [[132.7,140.3,1,"#e2ded2",["h","#7c7a78"],"h","n",-1,0]] },
    { e: -14.8, d: 7.2, list: [[144.3,151.6,1,"#d8d0be",["m","#9a9488"],"h","n",-1,0,1]] },
    { e: 14.9, d: 5.6, list: [[214.1,218.8,1,"#d8ccb0",["t","#9a5a48"],"h","n",-1,0,1]] },
    { e: -10.2, d: 5.5, list: [[222.1,232.8,1,"#e6e4dc",["m","#c9d4da"],"n","n",-1,0]] },
    { e: -23.1, d: 7.5, list: [[260.4,265.4,1,"#d2cabc",["m","#8f8a80"],"h","n",-1,0,1]] },
    { e: 10.7, d: 5.6, list: [[326.6,333.9,1,"#a8705a",["m","#8f8a80"],["d","#5a4a40"],"n",-1,0]] },
    { e: -7.8, d: 8.0, list: [[320.9,327.7,1,"#ece9e0","f","d","n",-1,0]] },
    { e: -15.8, d: 7.7, list: [[317.6,326.4,2,"#e9e7df","f","d","w",-1,0,1]] },
    { e: -15.2, d: 6.6, list: [[312.4,317.7,1,"#d8cfbc","t","h","n",-1,0,1]] },
    { e: -20.8, d: 6.4, list: [[300.7,306.9,1,"#d8cfbc","t","h","n",-1,0,1]] },
    { e: 16.2, d: 4.4, list: [[320.2,326.7,1,"#d2c6b0","t","h","n",-1,0,1]] },
    { e: 16.1, d: 3.5, list: [[328.7,333.3,1,"#d2c6b0","m","h","n",-1,0,1]] },
    { e: 20.6, d: 16.1, list: [[327.9,337.1,2,"#dcd6c8","f","d","w",-1,0,1]] },
    // right: the low row before the bend
    { e: -13, d: 6, list: [[64, 69, 1, '#a89478', ['m', '#8c6a55'], ['a', '#5a4436'], 'n', -1, ['p', '#8a5a48', 1.6]], [69, 73.8, 1, '#e2ded2', ['m', '#8c6a55'], 'n', 'n', -1, 0], [74.4, 79, 1, '#a08c74', ['m', '#5f7068'], ['a', '#6a4c3a'], 'n', -1, 0]] },
    { e: -20, d: 6, list: [[75, 82, 2, '#ecebe4', 'f', 'd', ['w', '#7a7f82'], -1, 0, { flank: ['w', '#ecebe4'] }]] },
    { e: -12.6, d: 6, list: [[84.2, 88.6, 1, '#e8deae', ['m', '#a5aaa4'], ['d', '#8a9a90'], 'n', -1, 0], [88.8, 93.4, 1, '#e8deae', ['m', '#a5aaa4'], 'h', 'n', -1, 0]] },
    { e: -11.4, d: 4.4, list: [[96.2, 99.6, 1, '#8f8478', ['m', '#8f938f'], 'o', 'n', -1, 0]] },
    { e: -9.6, d: 2.4, list: [[99.9, 102.2, 1, '#c9c6bc', ['m', '#b8bab4'], 'o', 'n', -1, 0]] },
  ],
  known: [],
  boxes: [
    ...siteFence(79.4, 84, -11.4, { h: 2.1, col: '#2f6b55' }), ...siteFence(93.6, 96, -11.6, { h: 2.2, col: '#a8a49a' }), [103.4, -8.8, 0.9, 0.05, 0.7, 1.7, '#b8322c', 0], [103.4, -8.8, 0.05, 0.05, 0, 0.7, '#8f9498', 0],
    ...brickWall(113, 124, -10.4, { h: 1.8 }), ...gate(125, 128.6, -11, { post: '#e2ded2', leaf: '#e6e6e0', open: false }), ...wall(129, 131, -11, 1.8, '#e2ded2', '#7c7a78'),
    ...brickWall(106, 117, 9, { h: 1.6 }), ...wall(145, 153, 11.5, 1.9, '#e9e7df', '#d2d0c8'),
    ...netFence(160, 168.5, 5.6), ...netFence(168.5, 177, 5.6), ...netFence(177, 185.5, 5.6), ...netFence(185.5, 194, 5.6), ...netFence(194, 202.5, 5.6), ...netFence(202.5, 211, 5.6), ...gate(212.6, 216.6, 5.6, { post: '#a5583f', h: 2.3, leaf: '#5a7a5c', open: false }), ...netFence(219, 284, 5.4),
    ...brickWall(180, 190, -6.6, { h: 1.3 }), ...brickWall(232, 243.6, -7.4, { h: 1.8 }), ...gate(244, 247.4, -7.4, { post: '#e6e4dc', leaf: '#e9eae6', open: false }), ...brickWall(248, 262, -8, { h: 1.7 }), ...netFence(264, 282, -7), ...blockWall(290, 306, -7.6, { h: 1.4 }),
    ...brickWall(318, 341, -7.4, { h: 1.9 }), ...gate(343.8, 348.8, -9, { post: '#bab5a8', h: 2.5, leaf: '#3f7a62', open: false }),
    // guard rails of steel beside the lake; signs
    ...rail(352, 484, -4.7), ...rail(379, 485, 5), [30, -6, 1.3, 0.05, 1.7, 2.8, '#2f5fb0', 0], [30, -6, 0.05, 0.05, 0, 1.7, '#c2383a', 0], [47, -5.6, 0.4, 0.04, 1.8, 2.5, '#e0a22f', 0], [47, -5.6, 0.04, 0.04, 0, 1.8, '#8f9498', 0],
  ],
  plants: [[46, -7, 'bang'], [54, -7.4, 'keo'], [121, -13, 'bang', 1.2], [118, -14, 'keo'], [112, -8, 'bui'], [138, -8, 'nhan'], [143, -8.4, 'chuoi'], [149, -8, 'keo', 1.1], [156, 8, 'keo'], [137, 7, 'keo'], [208, 7, 'hoagiay'], [211, 7.2, 'hoagiay'], [231, -6.4, 'bui'], [298, 7, 'chuoi'], [302, 7.4, 'chuoi'], [307, 7, 'chuoi'], [319, 6.8, 'xacu'], [341, 7.4, 'xoai'], [346, 7, 'muong'], [325, -10, 'cau'], [340, -10.4, 'nhan'], [356, 8, 'bachtan', 1.1], [434, -10, 'chuoi'], [447, -11, 'chuoi'], [462, -9, 'chuoi'], [474, -9, 'nhan']],
  palms: [], clear: [[62, 104, -12, -4]],
});
