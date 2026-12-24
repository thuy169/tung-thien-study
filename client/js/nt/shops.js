// The three rows of shops round the crossroads (SHOPROWS of plan.js): 22 tube houses of different width, height, paint and age. The ground floor of every one is a shop
// one can walk into, with somebody who sells. Outside: shop-house.js, insides: shop-rooms.js, small parts: shop-kit.js, words: shop-words.js, own windows: shop-window.js.
import { SHOPROWS } from './plan.js';
import { hash } from '../townkit.js';
import { stage } from './stage.js';
import { house, icon } from './shop-house.js';
import { ROOMS } from './shop-rooms.js';
import { W, LOOK } from './shop-words.js';
import { turned, box, words, bar, round, plant, flowers, table, stool, motorbike, outdoors, pick } from './shop-kit.js';
export { WORDS } from './shop-words.js';

/** Metres from the fronts to the kerb: [a, distance] along every row; from = where the first house starts. */
const STREET = { W1: { from: 0, kerb: [[0, 2.8], [44, 2.7]], numbers: [11, 13, 15, 17, 19, 21, 23] }, W2: { from: 2.4, kerb: [[0, 5], [12.8, 3.65], [28, 3.45], [36, 3.5]], numbers: [47, 49, 51, 53, 55, 57, 59, 61] }, N: { from: 0, kerb: [[0, 5.2], [2.4, 5.7], [11.6, 5.4], [27.5, 4.7], [47, 4.65]], numbers: [12, 14, 16, 18, 20, 22, 24] } };
const STRIPS = [['n0', [11, 13, 15, 17, 19]], ['n1', [21, 23, 47, 49, 51]], ['n2', [53, 55, 57, 59, 61]], ['n3', [12, 14, 16, 18, 20]], ['n4', [22, 24, 26, 28, 30]]], numberAt = (n) => { for (const [k, l] of STRIPS) if (l.includes(n)) return [W[k], l.indexOf(n)]; return null; };

/** Big metal front of the phone market: dark panels, yellow frame, a picture of a phone, lamps leaning over it. */
const clad = (S, Y, th, t, y1, w = 8.9) => {
  const P = { mat: 'plain' }, a0 = 0.05, a1 = w - 0.05, b = y1 + 0.1, e = Y + th + 0.45; box(S, a0, a1, 0, t + 0.22, b, e, '#1d1f23', { ...P, sides: 'lrbtu' }); const n = 7; for (let i = 1; i < n; i++) box(S, a0 + (a1 - a0) * i / n - 0.012, a0 + (a1 - a0) * i / n + 0.012, t + 0.22, t + 0.232, b + 0.1, e - 0.1, '#34373d', { ...P, sides: 'lrb' });
  for (const [p, r, c, d] of [[a0 - 0.03, a1 + 0.03, e - 0.1, e], [a0 - 0.03, a1 + 0.03, b, b + 0.1], [a0 - 0.03, a0 + 0.07, b, e], [a1 - 0.07, a1 + 0.03, b, e]]) box(S, p, r, t + 0.18, t + 0.27, c, d, '#ffd400', { ...P, sides: 'lrbtu' }); const z = t + 0.235, m = (b + e) / 2;
  icon(S, 'phone', a0 + 1.35, z, m + 0.05, 0.98, '#ffd400', '#1d1f23'); words(S, a0 + 2.7, a1 - 0.35, z + 0.02, m + 0.06, m + 0.86, W.sieu); words(S, a0 + 3.2, a1 - 0.85, z + 0.02, m - 0.86, m - 0.28, W.bh);
  for (let i = 0; i < 5; i++) { const a = a0 + (a1 - a0) * (i + 0.5) / 5; bar(S, [[a, t + 0.2, e - 0.02], [a, t + 0.55, e + 0.24], [a, t + 0.95, e + 0.18]], 0.018, '#8f979d', 5, 'plain'); box(S, a - 0.15, a + 0.15, t + 0.9, t + 1.08, e + 0.1, e + 0.18, '#3a3f45', { ...P, sides: 'lrfbtu' }); }
};
/** Side wall of the corner houses, seen from the whole crossroads: dressed with panels like the front. V: s = d, t = out of the wall. */
const dressed = (col, line, id) => (V, out, top) => { const P = { mat: 'plain' }, q = (z) => z * out, b = (p, r, h0, h1, z, c) => box(V, p, r, Math.min(0, q(z)), Math.max(0, q(z)), h0, h1, c, { ...P, sides: out > 0 ? 'lrbtu' : 'lrftu' }); b(0.04, 7.4, 2.95, top - 0.3, 0.1, col); for (let i = 1; i < 6; i++) b(0.04 + i * 1.226 - 0.018, 0.04 + i * 1.226 + 0.018, 3.0, top - 0.35, 0.118, line); b(0.02, 7.42, top - 0.42, top - 0.3, 0.14, line); b(0.02, 7.42, 2.9, 3.02, 0.14, line); const c = (2.95 + top - 0.3) / 2; words(V, 0.5, 6.9, q(0.145), c - 0.42, c + 0.42, id, out); };

/** Houses from left to right: trade, width, depth of the room, storeys, …: see house() in shop-house.js. door: opening of a glass front. */
const S = (id, x = {}) => { const [, bg, fg] = LOOK[id]; return { id: W[id], bg, fg, ...x }; };
export const ROWS = {
  W1: [
    { k: 'tra', w: 4.9, I: 6.9, front: 'open', lv: 3, g: 3.85, th: 3.25, paint: '#dcc78f', up: ['old', 'balcony'], rail: 'scroll', roof: 'tiles', roofCol: '#8f4a34', awning: ['cloth', '#3a8a4a', 1.25], sign: S('tra', { icon: 'cup', h: 0.8 }), skins: ['plaster', 'brick'], pier: '#7a6f60' },
    { k: 'pk', w: 5.6, I: 7.2, door: [1.95, 3.55], lv: 2, g: 4.05, th: 3.3, paint: '#cdd5d8', up: ['wide'], roof: 'tin', roofCol: '#3f6fa3', awning: ['glass', '', 1.0], sign: S('pk', { icon: 'plug', disc: '#ffd54a', strip: '#ffd54a' }), skins: ['plaster', 'plaster'], pier: '#3a3f48', frame: '#2b2f34' },
    { k: 'dt', w: 6.1, I: 7.7, door: [2.2, 3.95], lv: 4, g: 4.0, th: 3.3, paint: '#eae4d4', up: ['balcony', 'two', 'loggia'], rail: 'glass', roof: 'hut', roofCol: '#a8433a', sign: S('dt', { icon: 'phone', disc: '#ffffff' }), skins: ['brick', 'plaster'], pier: '#8a2a24', awning: null },
    { k: 'thuoc', w: 6.6, I: 7.9, door: [2.55, 4.15], lv: 3, g: 4.1, th: 3.35, paint: '#b7cbb4', up: ['two', 'balcony'], rail: 'bars', roof: 'tin', roofCol: '#a8433a', awning: ['cloth', '#2f8a5c', 1.0], sign: S('thuoc', { icon: 'cross', disc: '#1b7a45', strip: '#2f8a5c' }), skins: ['plaster', 'brick'], pier: '#c9c4b6' },
    { k: 'mebe', w: 6.3, I: 8.0, door: [2.4, 4.0], lv: 4, g: 3.95, th: 3.2, paint: '#e6cdc0', up: ['glazed', 'balcony', 'balcony'], rail: 'balus', roof: 'hut', roofCol: '#3f8a6a', over: 0.55, sign: S('mebe', { icon: 'bottle', disc: '#ffffff' }), skins: ['plaster', 'brick'], pier: '#b98a94' },
    { k: 'anh', w: 5.6, I: 7.7, door: [1.55, 3.1], lv: 2, g: 4.15, th: 3.4, paint: '#9db0c2', up: ['loggia'], rail: 'bars', railCol: '#e4e6e8', roof: 'flat', awning: ['tin', '#2f62a0', 1.05], sign: S('anh', { icon: 'camera', disc: '#ffe45c' }), skins: ['plaster', 'plaster'], pier: '#4a5a72' },
    { k: 'sieu', w: 8.9, I: 9.0, door: [3.45, 5.45], lv: 2, g: 4.3, th: 3.9, paint: '#2a2c31', trim: '#3a3d43', side: '#d8d3c6', up: ['clad'], clad, roof: 'flat', parapet: 0.5, frame: '#1d1f22', sign: S('sieu', { h: 1.05, rim: '#ffd400', out: 0.22 }), skins: ['plaster', 'plaster'], pier: '#1d1f22', freeSide: dressed('#1d1f23', '#ffd400', W.sieu) },
  ],
  W2: [
    { k: 'pho', w: 4.3, I: 8.0, front: 'open', lv: 2, g: 3.85, th: 3.3, paint: '#dfb667', up: ['balcony'], rail: 'balus', roof: 'tiles', roofCol: '#a4543c', awning: ['cloth', '#a8281f', 1.3], sign: S('pho', { icon: 'bowl' }), skins: ['plaster', 'brick'], pier: '#8a3a2c' },
    { k: 'bunca', w: 3.9, I: 7.8, front: 'open', lv: 3, g: 3.9, th: 3.2, paint: '#9cbfc3', up: ['two', 'old'], roof: 'tin', roofCol: '#4a7f5a', awning: ['tin', '#2f7f9a', 1.15], sign: S('bunca', { icon: 'fish', disc: '#ffffff' }), skins: ['brick', 'brick'], pier: '#5a7a84' },
    { k: 'buncha', w: 4.0, I: 7.5, front: 'open', lv: 2, g: 4.05, th: 3.2, paint: '#c58468', up: ['wide'], roof: 'flat', awning: ['cloth', '#d9822e', 1.2], sign: S('buncha', { icon: 'pot' }), skins: ['plaster', 'plaster'], pier: '#7a4a34' },
    { k: 'com', w: 4.4, I: 7.9, door: [2.05, 3.75], lv: 4, g: 3.95, th: 3.25, paint: '#e8e3d5', up: ['balcony', 'balcony', 'two'], rail: 'bars', railCol: '#6a4a34', roof: 'hut', roofCol: '#a8433a', sign: S('com', { icon: 'bowl', disc: '#ffe45c' }), skins: ['brick', 'plaster'], pier: '#54725c', awning: ['cloth', '#2e7048', 1.0] },
    { k: 'taphoa', w: 4.1, I: 7.6, front: 'open', lv: 2, g: 3.85, th: 3.15, paint: '#b6c29e', up: ['old'], roof: 'tiles', roofCol: '#7f4433', awning: ['tin', '#b9443a', 1.2], sign: S('taphoa', { icon: 'bag' }), skins: ['plaster', 'plaster'], pier: '#8a8a70' },
    { k: 'trasua', w: 3.9, I: 7.4, door: [1.3, 2.85], lv: 3, g: 4.0, th: 3.3, paint: '#d8c5dd', up: ['glazed', 'loggia'], rail: 'glass', roof: 'flat', sign: S('trasua', { icon: 'cup', lamps: 1 }), skins: ['plaster', 'brick'], pier: '#4a3460', frame: '#f1ece6', winFrame: '#f1ece6' },
    { k: 'banhmi', w: 3.8, I: 7.1, front: 'open', lv: 3, g: 3.9, th: 3.2, paint: '#e8d093', up: ['balcony', 'wide'], rail: 'bars', roof: 'tin', roofCol: '#3f6fa3', awning: ['cloth', '#c8641f', 1.25], sign: S('banhmi', { icon: 'bread' }), skins: ['brick', 'plaster'], pier: '#a8743c' },
    { k: 'suaxe', w: 4.1, I: 7.4, F: 0.05, front: 'open', lv: 2, g: 4.05, th: 3.1, paint: '#a7aeb2', up: ['two'], roof: 'tin', roofCol: '#8a8f94', awning: ['tin', '#6f7a82', 1.3], sign: S('suaxe', { icon: 'wheel' }), skins: ['plaster', 'plaster'], pier: '#5a6066' },
  ],
  N: [
    { k: 'mebe2', w: 7.4, I: 8.2, door: [2.9, 4.6], lv: 3, g: 4.1, th: 3.35, paint: '#e6decd', up: ['glazed', 'balcony'], rail: 'glass', roof: 'hut', roofCol: '#3f8a8f', over: 0.4, sign: S('mebe2', { icon: 'bottle', disc: '#ffffff', strip: '#ffd06a', h: 1.0 }), skins: ['plaster', 'plaster'], pier: '#2f6f78', freeSide: dressed('#2b8f9c', '#f4f0e6', W.mebe2) },
    { k: 'nh', w: 7.5, I: 8.7, door: [2.85, 4.65], lv: 4, g: 4.2, th: 3.3, paint: '#dde2e6', trim: '#f4f5f5', up: ['glazed', 'glazed', 'glazed'], roof: 'flat', over: 0.6, sign: S('nh', { icon: 'coin', disc: '#c9a24a', h: 1.0, rim: '#c9a24a' }), skins: ['plaster', 'plaster'], pier: '#5a6672', frame: '#d6dadd', winFrame: '#5f6b76' },
    { k: 'thuoc2', w: 6.2, I: 7.9, door: [2.1, 3.7], lv: 3, g: 4.0, th: 3.25, paint: '#d5dcc4', up: ['balcony', 'two'], rail: 'scroll', roof: 'tin', roofCol: '#a8433a', awning: ['glass', '', 1.05], sign: S('thuoc2', { icon: 'cross', disc: '#ffffff' }), skins: ['brick', 'plaster'], pier: '#5a7a64' },
    { k: 'vpp', w: 6.0, I: 7.8, door: [2.2, 3.8], lv: 4, g: 3.95, th: 3.2, paint: '#d9b78e', up: ['two', 'balcony', 'balcony'], rail: 'wall', roof: 'tiles', roofCol: '#9c4a34', awning: ['cloth', '#2563a8', 1.1], sign: S('vpp', { icon: 'book', disc: '#1d4f9a', strip: '#d8533f' }), skins: ['brick', 'brick'], pier: '#8a7a62' },
    { k: 'tt', w: 6.6, I: 8.2, door: [2.35, 4.25], lv: 3, g: 4.15, th: 3.4, paint: '#c9c0b1', up: ['loggia', 'wide'], rail: 'bars', roof: 'hut', roofCol: '#5a5f66', sign: S('tt', { icon: 'shirt', lamps: 1, rim: '#c9a273' }), skins: ['plaster', 'plaster'], pier: '#3a322e', frame: '#2b2624', winFrame: '#2b2624' },
    { k: 'mt', w: 6.9, I: 8.0, door: [2.65, 4.3], lv: 2, g: 4.1, th: 3.4, paint: '#8ea6ba', up: ['wide'], roof: 'tin', roofCol: '#3f6fa3', sign: S('mt', { icon: 'laptop', disc: '#ffffff' }), skins: ['plaster', 'plaster'], pier: '#3f5266' },
    { k: 'hoa', w: 6.4, I: 7.9, front: 'open', lv: 3, g: 3.9, th: 3.2, paint: '#e9cfba', up: ['balcony', 'old'], rail: 'balus', roof: 'tiles', roofCol: '#a4543c', awning: ['cloth', '#b8557a', 1.35], sign: S('hoa', { icon: 'flower', disc: '#a92a58', strip: '#7fae6a' }), skins: ['plaster', 'brick'], pier: '#a87a70' },
  ],
};
const WALLS = { tra: '#d9d2b8', pk: '#eceef0', dt: '#f2efe8', thuoc: '#eff4ef', mebe: '#f8e8e2', anh: '#ddd6c8', sieu: '#dcdcd8', pho: '#f0dfb4', bunca: '#e4eeec', buncha: '#efdcb8', com: '#ece8d4', taphoa: '#e2e4d2', trasua: '#eee0ea', banhmi: '#f3e2b4', suaxe: '#c9cdcc', mebe2: '#e6f0ee', nh: '#eef0f0', thuoc2: '#f0f5ee', vpp: '#ede6d4', tt: '#e6dccb', mt: '#e4eaee', hoa: '#ece2cf' };

/** What stands on the pavement in front of a house (O: its kit, d < 0). Everything keeps clear of the way in. */
const PAVEMENT = {
  tra(O) { const a = 3.55, d = -1.5; table(O, a, d, 0.5, 0.5, 0.02, { h: 0.46, top: '#a9764a', edge: '#8a5f3c', leg: '#7a5230' }); for (let i = 0; i < 3; i++) { const q = i * 2.094 + 0.4; stool(O, a + Math.cos(q) * 0.52, d + Math.sin(q) * 0.52, a, d, 0.02, i % 2 ? '#2563a8' : '#c8342c', 0.32); } round(O, a, d, 0, [[0.2, 0], [0.2, 0.08], [0.028, 0.1], [0.028, 2.45]], '#c9ced2', 9); for (let i = 0; i < 8; i++) { const p = (q) => [a + Math.cos(q) * 1.15, d + Math.sin(q) * 1.15], A = p(i * 0.7854), B = p((i + 1) * 0.7854), m = O.m('plain'), c = i % 2 ? [0.82, 0.78, 0.66] : [0.05, 0.26, 0.1]; m.tri(O.X(...A, 2.08), O.X(...B, 2.08), O.X(a, d, 2.5), [0, 0], [1, 0], [1, 1], c, [0, 1, 0]); m.tri(O.X(...A, 2.07), O.X(...B, 2.07), O.X(a, d, 2.49), [0, 0], [1, 0], [1, 1], c.map(v => v * 0.6), [0, -1, 0]); } },
  hoa(O) { for (let i = 0; i < 9; i++) { const a = i < 4 ? 0.45 + i * 0.4 : 4.1 + (i - 4) * 0.42; flowers(O, a, -0.55 - (i % 2) * 0.36, 0.02, 700 + i, { n: 9, r: 0.13, h: 0.3 }); } O.wall(0.25, 1.85, -1.1, -0.35, 0, 1.1); O.wall(3.9, 6.0, -1.1, -0.35, 0, 1.1); },
  taphoa(O) { for (let i = 0; i < 3; i++) for (let j = 0; j < 3 - i; j++) box(O, 0.3 + j * 0.42 + i * 0.2, 0.68 + j * 0.42 + i * 0.2, -0.62, -0.3, 0.02 + i * 0.27, 0.28 + i * 0.27, ['#c8342c', '#e0a92a', '#2563a8'][(i + j) % 3], { top: '#d8cdb8' }); O.wall(0.28, 1.55, -0.64, -0.28, 0, 1); },
  banhmi(O) { box(O, 0.4, 1.0, -0.62, -0.38, 0.02, 0.95, '#a8743c', { mat: 'plain' }); O.wall(0.4, 1.0, -0.66, -0.34, 0, 1); words(turned(O, 0, 0, 1, 0, true), 0.42, 0.98, 0.632, 0.6, 0.7, W.mmi); },
  suaxe(O) { for (let i = 0; i < 4; i++) round(O, 0.62, -0.62, 0.02 + i * 0.11, [[0.2, 0], [0.29, 0.02], [0.29, 0.085], [0.2, 0.105], [0.2, 0]], '#212326', 14); O.wall(0.36, 0.88, -0.88, -0.36, 0, 1); },
};

export default function* shops(k) {      // (a house a step: Town.steps)
  for (const row of SHOPROWS) {
    const base = k.sub(row.at[0], row.at[1], row.d[0], row.d[1]), right = base.p(0, 1), want = k.p(...row.P(0, 1)), same = Math.hypot(right[0] - want[0], right[1] - want[1]) < 0.01, B = same ? base : k.sub(row.at[0], row.at[1], row.d[0], row.d[1], true);      // B: a along the fronts, b towards the street
    const st = STREET[row.id], list = ROWS[row.id], kerb = (a) => { const l = st.kerb; for (let i = 1; i < l.length; i++) if (a <= l[i][0]) return l[i - 1][1] + (l[i][1] - l[i - 1][1]) * (a - l[i - 1][0]) / (l[i][0] - l[i - 1][0]); return l.at(-1)[1]; }, tops = list.map(h => h.g + (h.lv - 1) * h.th), deep = row.deep; let a = st.from;
    for (const [i, h] of list.entries()) {
      yield; const seed = 100 * (['W1', 'W2', 'N'].indexOf(row.id) + 1) + i * 7 + 3, F = h.F ?? 0.17, kit = () => B.sub(a, 0, 1, 0, true), no = numberAt(st.numbers[i]);      // kit: a from the left corner of this house, d into it
      const o = { ...h, F, deep, seed, no, wall: WALLS[h.k], left: i ? tops[i - 1] : 0, right: i < list.length - 1 ? tops[i + 1] : 0 }, H = kit(), { C } = house(H, o), R = kit();
      stage(R, [0, h.w, 0, h.I, F, C], (Q) => ROOMS[h.k]({ R: Q, w: h.w, I: h.I, F, C, seed, id: h.k }), { r: 21 });
      // the pavement: things of the trade, pots, motorbikes near the kerb
      const O = kit(), dry = kit(); O.draw = true; O.dry = dry; O.near(() => outdoors(() => {
        PAVEMENT[h.k]?.(O); const door = h.front === 'open' ? null : h.door;
        if (door) for (const [x0, x1] of [[0.3, door[0] - 0.35], [door[1] + 0.35, h.w - 0.3]]) if (x1 - x0 > 0.3 && hash(seed, x0, 3) < 0.8) { const m = hash(seed, x0, 4) < 0.5 ? x0 + 0.05 : x1 - 0.05; plant(O, m, -0.42, 0.02, 1.0 + 0.45 * hash(seed, x0, 5), { solid: true, kind: hash(seed, x0, 6) < 0.45 ? 'sword' : 'leaf', pot: pick(['#b06a48', '#e9e4d6', '#4a5a66', '#8a4a3a', '#c9b48c'], hash(seed, x0, 7)) }); }
        const bikes = BIKES[row.id].filter(b => b[0] >= a && b[0] < a + h.w); for (const [x, turn] of bikes) { const c = Math.cos(turn), s = Math.sin(turn), d = -(kerb(x) - 0.2 - (0.98 * Math.abs(s) + 0.3 * Math.abs(c))), V = turned(O, x - a, d, c, s); motorbike(V, 0, 0, 0.02, x * 3.1, { mat: 'plain' }); V.wall(-0.95, 0.98, -0.27, 0.27, 0, 1.15); }
      }));
      a += h.w;
    }
  }
}
/** Parked motorbikes: [place along the row, turn against the row in radians]. */
const BIKES = { W1: [[1.4, 0.35], [7.0, -0.32], [8.9, -0.3], [14.4, 0.34], [19.0, -0.33], [27.6, 0.36], [37.0, -0.34], [42.6, 0.33]], W2: [[4.0, 0.7], [8.2, -0.75], [12.4, 0.72], [16.0, 0.6], [25.2, 0.75], [28.6, -0.7], [32.4, 0.72], [33.5, 0.78]], N: [[6.2, 1.35], [7.0, 1.4], [13.7, 1.42], [14.5, 1.36], [18.4, 1.3], [19.2, 1.38], [24.9, 1.4], [25.7, 1.34], [31.6, 1.36], [32.4, 1.42], [38.6, 1.33], [39.4, 1.4]] };
