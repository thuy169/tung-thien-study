// Ngõ 183 Phố Trung Sơn Trầm from ĐT416 through the village to the church (415 m), noted by eye in Street View (imagery May 2023: the first 130 m ran between
// gardens then; today the second school stands on the right and the building ground of the new school lies on the left, see the satellite tracing). No picture is copied.
// line = the lane as traced in vic/nw.json (first course © OpenStreetMap contributors); s = metres from the middle of ĐT416; e = metres to the side, + = left.
// The real middle lies about 1-1.5 m further right than the traced line; concrete all over, about 3-3.6 m, wall to wall 5-6 m in the village, no kerb, no pavement, no lines.
// known: houses traced in vic/nw.json, looks only (s = exact middle of the outline). A last 1 = not seen clearly, the look is a guess.
import { wall, rails, gate } from '../survey-kit.mjs';
const one = (s, e, kind) => [e, 1, s + 1.25, s + 1.25, kind], pole = (s, e, h = 7.4) => [s, e, 0.13, 0.13, 0, h, '#a9a8a2', 1];
export default {
  name: 'Ngõ 183 Phố Trung Sơn Trầm', len: 414.8, reach: 18,
  line: [[21.1092046, 105.4886429], [21.1095154, 105.4882261], [21.1097441, 105.4879279], [21.1098414, 105.4878137], [21.1099007, 105.4877656], [21.1099529, 105.4877362], [21.1100305, 105.4877161], [21.1101355, 105.4877072], [21.1102189, 105.4877117], [21.1102707, 105.4877166], [21.1103153, 105.4877066], [21.1103746, 105.4876831], [21.1104166, 105.4876734], [21.11046, 105.487671], [21.1105015, 105.4876744], [21.1105424, 105.4876846], [21.1105869, 105.4876931], [21.110643, 105.4876892], [21.1106969, 105.4876883], [21.1107751, 105.4875997], [21.1108598, 105.4874993], [21.1109402, 105.4874076], [21.1110192, 105.4873271], [21.1110785, 105.4872913], [21.1111232, 105.4872703], [21.1111684, 105.4872793], [21.1112082, 105.4873034], [21.1112691, 105.4873456], [21.1113514, 105.4874208], [21.1114526, 105.4875172], [21.1115312, 105.4875819], [21.111609, 105.4876632], [21.1116879, 105.4877429], [21.1117784, 105.4878227], [21.1118813, 105.4879168], [21.1120016, 105.4880184], [21.1121068, 105.4881094]],
  zone: [[4, 414, -14, 14]],
  pave: [],
  drop: [],
  rows: [],
  known: [
    [162.6, 1, 1, '#c9c2b4', 't', 'd', 'n', -1, 0, 1],      // nw192, front at e 2.7
    [168.85, 1, 1, '#d9b86a', 'm', 'd', 'n', -1, '#7f9a8c'],      // nw193, front at e 1.8
    [185.33, 1, 1, '#a8a49a', 'm', 'd', 'n', -1, 0, 1],      // nw183, front at e 12.0
    [194.9, 1, 2, '#6d7686', 't', 'd', 'w', -1, 0],      // nw173, front at e 1.1
    [211.88, 1, 2, '#e3c36a', 't', 'x', 'w', -1, 0],      // nw172, front at e 1.7
    [234.94, 1, 1, '#8f8a80', 't', 'd', 'n', -1, 0],      // nw171, front at e 6.9
    [250.04, 1, 3, '#d9d4c6', 't', 'd', 'b', -1, 0, 1],      // nw161, front at e 3.8
    [277.63, 1, 1, '#b4b0a6', 't', 'd', 'n', -1, 0],      // nw135, front at e 2.1
    [283.97, 1, 1, '#e6d8b0', 'm', 'd', 'n', -1, 0],      // nw134, front at e 2.3
    [290.08, 1, 1, '#e6d3a0', 'm', 'd', 'n', -1, 0],      // nw133, front at e 1.6
    [295.93, 1, 2, '#c4c6c4', 't', 'd', 'w', -1, 0],      // nw132, front at e 1.7
    [297.26, 1, 2, '#c4c6c4', 't', 'd', 'w', -1, 0],      // nw131, front at e 8.0
    [308.2, 1, 1, '#c9c2b4', 'm', 'd', 'n', -1, 0, 1],      // nw129, front at e 8.9
    [324.91, 1, 1, '#eceeec', 'm', 'd', 'n', -1, 0],      // nw123, front at e 3.3
    [326.63, 1, 1, '#eceeec', 't', 'd', 'n', -1, 0],      // nw127, front at e 6.9
    [328.92, 1, 1, '#eceeec', 't', 'd', 'n', -1, 0],      // nw128, front at e 2.6
    [335.06, 1, 1, '#c9c2b4', 'm', 'd', 'n', -1, 0, 1],      // nw126, front at e 4.4
    [347.33, 1, 1, '#c9c6bc', 'm', 'x', 'n', -1, '#a0382f'],      // nw125, front at e 4.8
    [352.12, 1, 1, '#c9c6bc', 'm', 'o', 'n', [105, 0.9, '#7a3fa0'], '#a0382f'],      // nw121, front at e 5.2
    [357.43, 1, 1, '#c9c6bc', 't', 'o', 'n', [105, 0.9, '#2456a8'], '#a0382f'],      // nw120, front at e 2.5
    [362.88, 1, 2, '#dcdcd8', 't', 'd', 'w', -1, 0, 1],      // nw119, front at e 1.9
    [371.32, 1, 1, '#dcdad2', 't', 'd', 'n', -1, 0, 1],      // nw116, front at e 4.1
    [374.22, 1, 1, '#c9c2b4', 'm', 'd', 'n', -1, 0, 1],      // nw118, front at e 1.5
    [376.22, 1, 1, '#c9c2b4', 't', 'd', 'n', -1, 0, 1],      // nw117, front at e 5.6
    [390.6, 1, 4, '#a9acae', 'r', 'd', 'w', -1, 0],      // nw113, front at e 3.5
    [397, 1, 2, '#b9b8b2', 'm', 'd', 'n', -1, 0],      // nw112, front at e 2.7
    [402.02, 1, 4, '#d8dce0', 't', 'd', 'b', -1, 0],      // nw111, front at e 2.3
    [406.96, 1, 4, '#d8d2c2', 'f', 'd', 'b', -1, 0],      // nw110, front at e 3.8
    [412.09, 1, 1, '#b4b2aa', 'f', 'd', 'n', -1, 0],      // nw109, front at e 2.4
    [164.01, -1, 1, '#d8b8a8', 't', 'd', 'n', -1, 0],      // nw190, front at e -9.0
    [179.88, -1, 2, '#d9c8ac', 't', 'd', 'w', -1, 0, 1],      // nw189, front at e -7.2
    [181.12, -1, 2, '#d9c8ac', 't', 'd', 'w', -1, 0, 1],      // nw188, front at e -10.3
    [188.81, -1, 1, '#dcdcd8', 't', 'd', 'n', -1, 0],      // nw185, front at e -2.1
    [192.71, -1, 1, '#dcdcd8', 't', 'd', 'n', -1, 0, 1],      // nw186, front at e -8.2
    [194.95, -1, 1, '#dcdcd8', 'm', 'd', 'n', -1, 0],      // nw184, front at e -4.6
    [219.28, -1, 1, '#b9ab98', 'm', 'd', 'n', -1, 0, 1],      // nw159, front at e -9.3
    [226.01, -1, 1, '#c9c2b4', 'm', 'd', 'n', -1, 0, 1],      // nw158, front at e -5.1
    [239.96, -1, 1, '#a8987c', 'm', 'd', 'n', -1, 0, 1],      // nw157, front at e -7.0
    [245.3, -1, 2, '#b0907c', 't', 'd', 'n', -1, 0],      // nw156, front at e -3.2
    [253.53, -1, 1, '#b9ab98', 'm', 'd', 'n', -1, 0, 1],      // nw154, front at e -2.4
    [258.43, -1, 1, '#b9ab98', 'm', 'd', 'n', -1, 0, 1],      // nw155, front at e -2.3
    [265.4, -1, 1, '#a8a49a', 'm', 'd', 'n', -1, 0, 1],      // nw152, front at e -10.1
    [287.33, -1, 1, '#d9b45a', 'm', 'd', 'n', -1, 0],      // nw149, front at e -2.7
    [293.01, -1, 1, '#d9b45a', 't', 'd', 'n', -1, 0],      // nw148, front at e -3.2
    [309.9, -1, 1, '#c9b8a8', 't', 'd', 'n', -1, 0, 1],      // nw147, front at e -10.7
    [318.28, -1, 1, '#e8cf98', 't', 'd', 'n', -1, 0, 1],      // nw145, front at e -2.6
    [331.88, -1, 1, '#b4b0a6', 'm', 'd', 'n', -1, 0, 1],      // nw141, front at e -6.5
    [338.71, -1, 1, '#b4b0a6', 'm', 'd', 'n', -1, 0, 1],      // nw142, front at e -5.5
    [403.43, -1, 1, '#c9b8a8', 't', 'd', 'n', -1, 0, 1],      // nw136, front at e -3.3
    [405.17, -1, 3, '#e6a872', 't', 'd', 'b', -1, 0],      // nw138, front at e -13.8
  ],
  boxes: [
    // village part: ochre wall, grey block wall, pink-beige wall with bars
    ...wall(171.4, 174, 2.4, 1.9, '#d9b86a', '#8f8a80'), ...wall(157.6, 162.8, -4.4, 1.5, '#b4b0a6', '#9a968c'), ...rails(163.2, 172, -4.6, { post: '#d8b0a0', plinth: '#dcb8a8', h: 1.9, ph: 0.8, step: 3 }),
    pole(185, 2.2), [185, 1.98, 0.16, 0.08, 1.2, 1.9, '#d9dcda', 0], ...wall(183.2, 187.2, 2.4, 1.9, '#a29a8e', '#8f887c'),
    // brick walls under the mango trees
    ...wall(222.4, 230, 2.2, 1.7, '#b08a5c', '#8f7a5c'), ...wall(208, 213, -5, 1.6, '#e6d3a0', '#c4b084'), ...wall(213, 222.6, -5, 1.7, '#8f6a55', '#7a5a48'), ...wall(230.4, 245.6, 2.2, 1.9, '#a29a8e', '#8f887c'), pole(248.6, -4.4),
    // wood yard: planks leaning on the walls, logs, low brick wall
    ...wall(262, 274, -4.4, 1, '#8f6a55', '#7a5a48'), ...[263.4, 265, 266.6, 268.2, 270].map((s, i) => [s, -4, 0.5, 0.12, 0, 1.9 + (i % 3) * 0.25, ['#c49a5c', '#b8884a', '#d0a86c'][i % 3], 1]), [272, -3.9, 0.9, 0.4, 0, 0.7, '#a87a48', 1], [264.4, 2.6, 1.4, 0.3, 0, 1.1, '#b8884a', 1], ...gate(266.8, 269.6, 2.7, { post: '#6a5040', leaf: '#4a3a32', h: 2.2, lh: 2.1, w: 0.12, open: false }), pole(271.4, 3),
    // iron gate opposite the cream house, old brick wall
    ...gate(279.8, 283.2, -4.8, { post: '#6f6a64', leaf: '#5a5048', h: 1.9, lh: 1.8, w: 0.35, open: true }), ...wall(296.6, 305, -4, 2, '#a8705a', '#7a5a48'), ...wall(302.2, 311.4, 2.2, 1.6, '#eceae4', '#c9c6bc'),
    // white wall with dark-grey pillars, white gate, ivy; cream wall, purple-grey gate with a red sheet roof
    ...rails(312, 322.4, 2.4, { post: '#5f646c', plinth: '#eceeec', bar: '#3a3a3a', h: 1.9, ph: 1.1, step: 3.6, w: 0.17 }), ...gate(322.9, 326.3, 2.4, { post: '#d8dada', leaf: '#eceeee', h: 2.5, lh: 2.3, w: 0.3, open: false }), [336.6, 2.6, 4.6, 0.35, 0, 1.8, '#4f7a3a', 1], pole(331.6, 2.2),
    ...wall(321, 326.6, -4.4, 1.4, '#e8cf98', '#cdb478'), ...gate(327, 331.2, -4.7, { post: '#8b7a86', leaf: '#5a4038', h: 2.5, lh: 2.2, w: 0.32, open: false }), [329.1, -4.7, 2.7, 0.9, 2.65, 2.85, '#a03c34', 0], ...wall(331.8, 349, -4.1, 1.3, '#e8cf98', '#cdb478'),
    // stall behind purple and silver curtains, green carpets before it
    [352.2, 4.9, 2.2, 0.04, 0.05, 2.3, '#6a3fa0', 0], [348, 4.7, 1.5, 0.04, 0.05, 2.3, '#c4c4cc', 0], [350, 3, 1.1, 0.35, 0, 0.35, '#5f9a4a', 1],
    // main gate of the church: two pale pillars, green bars, white board; its fence along the lane
    [349.7, -10.2, 0.45, 0.45, 0, 3.4, '#dcdad4', 1], [359.1, -9.4, 0.45, 0.45, 0, 3.4, '#dcdad4', 1], [354.4, -9.8, 5, 0.12, 3.4, 4, '#eef0f2', 0], ...[351.1, 357.7].flatMap(s => [[s, -9.85, 1, 0.03, 0.12, 0.2, '#2f6f5a', 1], [s, -9.85, 1, 0.03, 1.9, 1.98, '#2f6f5a', 1], ...[-0.96, -0.64, -0.32, 0, 0.32, 0.64, 0.96].map(k => [+(s + k).toFixed(2), -9.85, 0.02, 0.02, 0.12, 1.98, '#2f6f5a', 0])]),      // (in line with its drive on the satellite picture, the leaves slid apart)
   
    ...rails(366, 393.6, -5, { post: '#d4d0c6', plinth: '#c4beb0', bar: '#2f6f5a', h: 2.2, ph: 0.8, step: 3, gap: 0.4, w: 0.22 }),
    // ornamental gate under red sheet tiles, wall with yellow panels, pole with a lamp
    ...gate(379.4, 383, 2, { post: '#4a3a34', leaf: '#2a2420', h: 2.6, lh: 2.3, w: 0.3, open: false }), [381.2, 2.25, 2.4, 0.6, 2.75, 2.95, '#b0403c', 0], ...wall(383.4, 392.4, 2, 1.5, '#ecd8d4', '#8a5a48'), ...[385, 388, 391].map(s => [s, 1.84, 1.1, 0.02, 0.35, 1.2, '#e6c23a', 0]), pole(410, 1.9),
  ],
  fence: [],
  trees: { size: 0.95, rows: [one(98, 3.4, 'tre'), one(107, 3.8, 'tre'), one(116, 4, 'tre'), one(125, 3.8, 'tre'), one(121, -6.6, 'xacu')], gaps: [] },
  palms: [],
};
/** Kinds for trees that are already traced as points: [s, e, kind]. */
export const treeKind = [[169, -8, 'xacu'], [227, 6, 'sau'], [234, -8, 'sau'], [265, 9, 'sau'], [318, 6, 'phuong'], [388, -5, 'lim'], [386, 3, 'sau']];
/** Walk-in place: [from, to, side, e of the front, storeys, trade, seen]. */
export const walkIn = [[349.9, 361.5, 1, 2.5, 1, 105, 1]];
