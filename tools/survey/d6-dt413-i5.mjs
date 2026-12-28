// Đường tỉnh 413, metres 3087-4200 of the whole road (dot-6/tim-dt413.json): the new road of two carriageways, the row of houses on its left at 3600-3870, open fields before and after. Noted by eye in Street View
// (Google car, May 2026), one place every 25 m along the houses, every 90 m in the fields; no picture is copied. Places from sight lines, good to about 4 m. How deep the houses are is guessed.
// 3087-3600 and 4000-4200 were finished; 3600-4000 was a BUILDING SITE on the left (red earth, heaps, the left carriageway still rough), the right carriageway fresh asphalt.
// The new road does not lie on the mapped line everywhere: `shift` moves it by at most 4.6 m and brings it back to 0 at 4200, where group j goes on.
// All s here are metres of the WHOLE road; whole() turns them into metres of this file. e = metres to the side from the MAPPED line, + = left (south-west), - = right (north-east). A last 1 = the look is a guess.
// EMPTY on purpose: left 3087-3525 (rice), 3560-3600, 3716-3738 (lane with the red arch), 3851-3861 (lane), 3871-4200 (rice, a foundation at 3935); right 3160-4200 (rice, bushes).
import { wall, tintWall, siteFence, fence } from '../survey-kit.mjs';
// gates and railings with few boxes: two pillars and one leaf; the railing as one fence of the game
const gate = (a, b, e, { post = '#e6d6a8', h: H = 2.7, leaf = '#2a2c30', open = true } = {}) => [...[a, b].map(s => [s, e, 0.3, 0.3, 0, H, post, 1]), ...(open ? [] : [[(a + b) / 2, e, (b - a) / 2 - 0.3, 0.04, 0.12, 2.1, leaf, 1]])];
const rails = (a, b, e, { post, h: H } = {}) => fence('rail', a, b, e, { h: H, col: post });
const O = 3086.52, whole = (V) => { const m = (r, n) => r.map((v, i) => i < n ? +(v - O).toFixed(2) : v), t = (k, n) => (V[k] || []).map(r => m(r, n)); return { ...V, len: +(V.len - O).toFixed(2), zone: t('zone', 2), drop: t('drop', 2), clear: t('clear', 2), shift: t('shift', 1), known: t('known', 1), boxes: t('boxes', 1), rows: V.rows.map(r => ({ ...r, list: r.list.map(h => m(h, 2)) })), trees: { ...V.trees, rows: V.trees.rows.map(([e, st, a, b, k]) => [e, st, +(a - O).toFixed(2), +(b - O).toFixed(2), k]) } }; };
const R = (e, d, ...list) => ({ e, d, list }), one = (s, e, kind) => [e, 1, s + 1.25, s + 1.25, kind];
const SOIL = '#a8785a', h = (i, k) => { const s = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return s - Math.floor(s); };
const heaps = (a, b, e, top = 0.9, step = 7) => Array.from({ length: Math.max(1, Math.round((b - a) / step)) }, (_, i) => [+(a + step * (i + 0.5)).toFixed(1), +(e + (h(i, a) - 0.5)).toFixed(2), +(step * (0.38 + h(i, 3) * 0.1)).toFixed(2), 1.2, 0, +(top * (0.55 + h(i, 7) * 0.6)).toFixed(2), SOIL, 2]);
/** The strip of bare earth between the two carriageways: pale kerb with earth on it; a lamp with two arms every 35 m. Boxes, because V.med only knows clipped hedges on a road that is one piece in the map. */
const middle = (a, b, e, w, step = 12, lamps = 1) => { const n = Math.max(1, Math.round((b - a) / step)), l = (b - a) / n, out = []; for (let i = 0; i < n; i++) { const s = +(a + l * (i + 0.5)).toFixed(1), E = +(typeof e === 'function' ? e(s) : e).toFixed(2); out.push([s, E, +(l / 2 + 0.06).toFixed(2), w / 2, 0, 0.17, '#cfccc4', 0], [s, E, +(l / 2 + 0.06).toFixed(2), w / 2 - 0.2, 0.17, 0.22, i % 3 ? '#a07a58' : '#8f7a50', 0]); if (lamps && i % Math.round(36 / step) === 1) out.push([s, E, 0.09, 0.09, 0, 9, '#b8bcc0', 1], [s, E, 0.05, 2.1, 8.9, 9.02, '#b8bcc0', 0]); } return out; };
export default whole({
  name: 'Đường tỉnh 413', len: 4200, reach: 50, width: 17,
  shift: [[3087, 0.4], [3204, 1], [3300, 0], [3397, -1], [3503, -0.6], [3723, -1.2], [3857, -2], [3945, -2], [4037, -2.4], [4111, -4.4], [4150, -2.4], [4191, 0], [4200, 0]],
  line: [[21.1325278,105.4480326],[21.1326367,105.446919],[21.1326821,105.4464581],[21.1328726,105.4460643],[21.1330498,105.4457715],[21.1333721,105.4452732],[21.1334901,105.4450915],[21.1337136,105.4448186],[21.1339606,105.4445176],[21.133998,105.4444755],[21.1352964,105.4428703],[21.1360661,105.4418981],[21.1362656,105.4415848],[21.1364487,105.4411639],[21.1368021,105.440364],[21.1368382,105.440285],[21.1370807,105.4396927],[21.1373006,105.4394031],[21.1375792,105.4391586],[21.1381373,105.4385374]],
  zone: [[3087, 4200, 4, 45], [3087, 4200, -32, -4]],
  drop: [[3087, 3129, -22, -8], [3636, 3872, 4, 27]],
  known: [
    [3146.5, -1, 1, '#e0b060', ['t', '#b04a3a'], 'g', 'n', -1, 0],
  ],
  rows: [
    // left: cream block of three storeys behind a long yellow wall, far back in the field
    R(48, 12, [3530, 3552, 3, '#e6cf9c', 'f', 'd', ['w', '#5a6a7a'], -1, 0, 0, { flank: 'w' }]),
    // white offices of the ward with orange frames
    R(44, 12, [3611, 3634, 3, '#f0ece6', 'f', 'g', ['w', '#d8703a'], -1, 0]),
    // post office with an orange board
    R(14.8, 9, [3608.6, 3616.8, 1, '#f0e8d0', 'f', ['x', '#c8b890'], 'n', -1, 0, 0, { flank: 'w', ad: [[3, 1.1, '#f08a20']] }]),
    // two mossy sheds, light-blue house of three storeys with two gables
    R(14, 8, [3642.6, 3652.2, 1, '#a89a84', ['b', '#6a6c5c'], ['a', '#5a4a3a'], 'n', -1, 0]),
    R(17, 14, [3653.2, 3662.4, 3, '#cfe0ec', ['g', '#a8483a'], ['a', '#8a5a44'], ['b', '#c87a5a'], -1, 0, 0, { rail: 'posts', low: '#c8a88c', gab: [0, 1], flank: 'n' }]),
    // row of balcony houses
    R(18.6, 14, [3666.6, 3672, 2, '#b8d0b8', ['g', '#7a3a34'], ['x', '#b8bcb4'], ['b', '#d8e4d4'], -1, 0, 0, { rail: 'posts', gab: [0, 1] }], [3672.3, 3678.3, 2, '#d8a878', ['g', '#b8a890'], ['x', '#4a4a48'], ['b', '#b86a48'], -1, 0, 0, { rail: 'posts', gab: [0, 1] }], [3678.6, 3685.2, 2, '#e4d8b8', ['g', '#b8a884'], ['x', '#8a2a3a'], ['b', '#4a5a70'], -1, 0, 0, { gab: [0, 1] }], [3685.5, 3691.7, 2, '#d4e0ee', ['g', '#5a7a98'], ['x', '#4fa878'], ['b', '#a85a3a'], -1, 0, 0, { gab: [0, 1] }]),
    // ochre tower of four storeys with heavy balconies, blue neighbour
    R(14.4, 16, [3692.8, 3699, 4, '#dcb060', ['g', '#6a5a44'], ['v', '#6a3a2a'], ['b', '#7a3f2a'], -1, 0, 0, { rail: 'posts', gab: [0, 1], flank: 'p' }]),
    R(16, 12, [3699.3, 3704.4, 2, '#a8c4e4', ['g', '#5a5a5c'], ['x', '#e0e2e2'], ['b', '#ffffff'], -1, 0, 0, { gab: [0, 1] }]),
    R(19, 12, [3704.7, 3708.4, 1, '#b8b8b4', 'f', ['x', '#a8acac'], 'n', -1, 0], [3708.6, 3714.6, 3, '#cfd4b8', ['g', '#8a9a8a'], ['x', '#c8baa0'], ['b', '#a86a4a'], -1, 0, 0, { rail: 'posts', gab: [0, 1] }], [3714.8, 3721.4, 1, '#b8a890', ['r', '#7a3a34'], ['a', '#4a3a30'], 'n', -1, 0]),
    // wood yard, shutter, dark store, grey house with a blue balcony
    R(14.8, 6, [3739.4, 3747.4, 1, '#8a7a64', ['m', '#5a5a54'], 'e', 'n', -1, 0], [3747.8, 3753.2, 1, '#dcd6c4', 'f', ['x', '#cfc6ae'], 'n', -1, 0], [3753.4, 3757.8, 1, '#5a5650', 'm', 'e', 'n', -1, 0]),
    R(15.4, 19, [3758.6, 3765, 2, '#c8ccd0', ['g', '#4a4c50'], ['a', '#7a8086'], ['b', '#5a7ab0'], -1, 0, 0, { rail: 'posts', gab: [0, 1], flank: 'c' }]),
    R(16.2, 8, [3765.3, 3771.6, 1, '#cfccc0', 'f', 'o', 'n', -1, 0]),
    R(14, 5, [3773.6, 3778.4, 1, '#dcd8d0', ['a', '#9a6a4a'], 'e', 'n', -1, 0]),
    R(21.8, 10, [3772, 3781.6, 2, '#ece8e4', ['g', '#a86a4a'], 'd', ['b', '#b8643c'], -1, 0, 0, { gab: [0, 2] }], [3785, 3793.6, 2, '#dfe8f0', ['g', '#8ab0dc'], 'd', ['w', '#3f6ab0'], -1, 0, 0, { gab: [0, 1] }]),
    R(38, 10, [3799, 3804.6, 2, '#dcdcd6', ['g', '#8a8a86'], 'd', 'b', -1, 0, 0, { gab: [0, 1] }], [3806.6, 3812.4, 2, '#e8e8e4', 'f', 'd', 'b', -1, 0]),
    R(13.8, 6, [3805.8, 3817, 1, '#3f7a5c', ['m', '#3a6a54'], ['x', '#2f62b8'], 'n', -1, 0]),
    // big grey shell of three storeys, shop with an orange board under glass balconies
    R(18, 19, [3820.4, 3833, 3, '#b0b2b4', 'f', ['x', '#d0ccbc'], ['w', '#6a6e72'], -1, 0, 0, { flank: 'n' }]),
    R(13.4, 14, [3834, 3839.4, 3, '#b8bcc0', 'f', 'e', ['b', '#6a8a9a'], -1, 0, 0, { rail: 'glass', flank: 'n', ad: [[3, 0.8, '#d8601f']] }]),
    R(23.5, 10, [3839.8, 3844.4, 2, '#cfc4b4', ['g', '#8a3a34'], 'd', ['b', '#8a3a34'], -1, 0, 0, { rail: 'posts', gab: [0, 1] }]),
    R(14.8, 5, [3845.2, 3850.4, 1, '#d8d0b4', 'f', ['a', '#cfc4a4'], 'n', -1, 0]),
    R(15.2, 13, [3862, 3869.6, 2, '#e8e8e4', ['g', '#9a9ea2'], ['x', '#b8bcc0'], ['b', '#a85a3c'], -1, 0, 0, { gab: [0, 1], flank: 'n' }]),
    // right: end of the long yellow row of shops
    R(-16, 7, ...[0, 1, 2, 3].map(i => [3087 + i * 10, 3096.9 + i * 10, 1, '#dca648', 'f', ['x', '#5a5c60'], 'n', -1, 0])),
  ],
  boxes: [
    ...middle(3092, 3204, s => 0.6 + (s - 3092) * 0.004, 3.4), ...middle(3204, 3397, s => 1 - (s - 3204) * 0.0104, 3.4), ...middle(3397, 3494, -0.8, 3.4), ...middle(3512, 3622, -0.7, 3.2), ...middle(3640, 3720, -1, 3.2), ...middle(3736, 3850, s => -1.3 - (s - 3736) * 0.006, 3), ...middle(3866, 4030, s => -2 - (s - 3866) * 0.0024, 3.2), ...middle(4052, 4111, s => -2.9 - (s - 4052) * 0.026, 3.6), ...middle(4111, 4188, s => -4.4 + (s - 4111) * 0.057, 3.6, 8),
    ...tintWall(3510, 3570, 39, { h: 1.6, col: '#e6c878' }), ...siteFence(3596, 3607, 14, { col: '#2f7a5c' }),
    // gates of the ward: wall with a dark red board, two white pillars, painted walls along the lane
    ...wall(3617.4, 3620.4, 15.2, 2.4, '#e4e2dc', '#cfcac0'), ...wall(3620.6, 3626, 16, 2.9, '#6a3a34', '#cfcac0'), ...gate(3633.4, 3639.6, 14.6, { post: '#ecebe6', leaf: '#8a7a68', open: false, h: 2.9 }), ...wall(3131, 3160, -14.6, 1.5, '#5a9ac0', '#e0b060'),
    ...[[3134, '#4f9a5a'], [3139, '#d8c24a'], [3145, '#4f9a5a'], [3151, '#c86a5a'], [3156, '#4f9a5a']].map(([s, c]) => [s, -14.42, 1.6, 0.02, 0.2, 1, c, 0]),
    // red arch over the lane, with pillars of stone
    [3722.4, 15.4, 0.45, 0.45, 0, 4.4, '#8a5a4c', 1], [3729.2, 15.4, 0.45, 0.45, 0, 4.4, '#8a5a4c', 1], [3725.8, 15.4, 4, 0.3, 4.4, 5.3, '#c8303a', 0], [3725.8, 15.05, 2.8, 0.03, 4.65, 5.05, '#f0d060', 0],
    ...wall(3786.6, 3794.4, 14.4, 1.5, '#e8e8e6', '#cfcfca'), ...gate(3795, 3798.6, 14.2, { post: '#e4e2dc', leaf: '#8ab0dc', open: false }), ...siteFence(3839.8, 3844.8, 14.6, { col: '#9a2f34' }), [3818.4, 14.6, 1.1, 0.5, 0, 1.6, '#8a4a40', 1],
    // building site: heaps, a frame of concrete, the net of iron for a foundation
    ...heaps(3745, 3772, 11.6, 0.8), ...heaps(3780, 3806, 11.4, 1.1), ...heaps(3818, 3868, 11.2, 1.2), ...heaps(3868, 3915, 9.6, 0.7, 9), [3929, 8.6, 1.4, 1, 0, 1.5, '#c4c0b4', 1], [3936, 16.6, 8, 0.6, 0, 1, '#b8a890', 1], ...[3929, 3932, 3935, 3938, 3941, 3944].map(s => [s, 18, 0.05, 1.4, 0, 2.2, '#8a4a34', 0]),
    [3731, 11, 2, 1, 0, 0.8, '#c4c0b6', 1],
  ],
  trees: { size: 1, gaps: [], rows: [
    [10.6, 13, 3090, 3290, 'caynon'], [9.6, 13, 3300, 3326, 'caynon'], [9.6, 13, 3344, 3410, 'caynon'], [9.6, 13, 3432, 3490, 'caynon'], [9.6, 13, 3524, 3596, 'caynon'], [9.6, 13, 3880, 4030, 'caynon'], [9.4, 13, 4056, 4192, 'caynon'], [-9.8, 13, 3092, 3240, 'caynon'], [-10.8, 13, 3310, 3492, 'caynon'], [-10.8, 13, 3516, 3714, 'caynon'], [-12, 13, 3738, 3842, 'caynon'], [-12, 13, 3868, 3936, 'caynon'], [-12.6, 13, 3956, 4038, 'caynon'], [-14.4, 13, 4056, 4104, 'caynon'], [-14.4, 13, 4122, 4150, 'caynon'], [-10.6, 13, 4172, 4196, 'caynon'],
    [-19, 7, 3164, 3196, 'nhan'], [-16, 12, 3330, 3400, 'nhan'], [-19, 11, 3345, 3480, 'buicat'], one(3524, 24, 'nhan'), one(3560, 26, 'nhan'), one(3568, 24, 'nhan'), one(3596, 20, 'nhan'), one(3601, 21, 'chuoi'), one(3619, 19, 'nhan'), one(3631, 26, 'nhan'), one(3664.6, 20, 'nhan'), one(3737, 24, 'xoai'), one(3782.6, 17, 'nhan'), one(3797, 19, 'nhan'), one(3801, 17, 'chuoi'), one(3852.4, 16, 'nhan'), one(3860.4, 19, 'nhan'), one(3873, 16, 'chuoi'), one(3879, 18, 'nhan'),
  ] },
  clear: [[3087, 4200, 4, 13], [3087, 4200, -13, -4]],
});
