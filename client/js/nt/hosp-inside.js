// Inside structure of the front wing (b 0 … 24, four storeys): floors, walls with door openings, ceilings, stairs and lifts are always there; floor tiles, dados, doors, boards,
// rails, benches and signs of every room and piece of corridor are stages (stage.js), drawn only when somebody is near. The furniture of the rooms is wards.js.
import { H, HY, HCORR, HSTAIRS, HLIFTS, HROOMS } from './plan.js';
import { lin } from '../townkit.js';
import { stage, act, seat } from './stage.js';
import { modal, show } from '../rooms.js';
import { INNER, range, rect, both, board, plate, cross, disc } from './hosp-kit.js';
import { CEIL, CCDOOR } from './hosp-shell.js';

const [C0, C1] = HCORR.b, A0 = 0.3, A1 = H.A - 0.3, W = 0.08, HALL = [33, 53], LOBBY = [34, 52], BACK = 19.4, REAR = 23.7, S0 = 16.2, S1 = 20.6;      // W: half a wall; S0 … S1: the flights of the stairs
const DOORH = 2.35, FLOOR = '#dfe4e0', JOINT = '#c2cac5';
const wide = (r) => ['cc', 'xq'].includes(r[0]) || ['mo', 'giuong', 'hoisuc'].includes(r[5]) ? 1.8 : 1.4, mid = (r) => (r[2] + r[3]) / 2;
/** Openings of the corridor on one side of a storey, from left to right: { a0, a1, r: the room or null, open: no wall at all }. */
const openings = (s, f) => { const l = HROOMS.filter(r => r[1] === s && r[4] === f).map(r => r[5] === 'cho' ? { a0: r[2], a1: r[3], open: 1, r } : { a0: mid(r) - wide(r) / 2, a1: mid(r) + wide(r) / 2, r }); if (s === 0) l.push({ a0: HALL[0], a1: HALL[1], open: 1, r: null }); else if (f === 'r') l.push({ a0: LOBBY[0], a1: LOBBY[1], open: 1, r: null }); if (f === 'r') for (const q of HSTAIRS) l.push({ a0: q[0], a1: q[1], open: 1, r: null, stairs: 1 }); return l.sort((a, b) => a.a0 - b.a0); };
/** What is left of a … b between the openings. */
const between = (l, a, b) => { const o = []; let x = a; for (const q of l) { if (q.a1 <= a || q.a0 >= b) continue; if (q.a0 - x > 0.05) o.push([x, q.a0]); x = Math.max(x, q.a1); } if (b - x > 0.05) o.push([x, b]); return o; };
const line = (K, A, B, y0, y1, n, col, skin = 'room') => K.sheet(K.m(skin), A, B, y0, y1, n, null, col);

export function inside(K) {
  floors(K); walls(K); for (const q of HSTAIRS) stairs(K, q); lifts(K);
  for (const r of HROOMS) if (r[5] !== 'cho') stage(K, box(r), (R) => room(R, r)); else stage(K, box(r), (R) => open(R, r));
  for (let s = 0; s < 4; s++) { const cut = [A0, 14.5, 29, 43, 57, 71.5, A1]; for (let i = 0; i < 6; i++) stage(K, [cut[i], cut[i + 1], C0, C1, HY[s], CEIL(s)], (R) => corridor(R, s, cut[i], cut[i + 1])); stage(K, [...(s ? LOBBY : HALL), s ? C1 : 0.3, BACK, HY[s], CEIL(s)], (R) => lobby(R, s)); }
}
const box = (r) => [r[2], r[3], ...(r[4] === 'f' ? [0.3, C0] : [C1, REAR]), HY[r[1]], CEIL(r[1])];

// ------------------------------------------------------------------ always there
function floors(K) {
  for (let s = 0; s < 4; s++) {
    const y = HY[s], m = K.m('room'), rects = s ? [[7.7, 78.3, 0.3, REAR], [A0, 7.7, 0.3, S0], [78.3, A1, 0.3, S0]] : [[A0, A1, 0.3, REAR]]; for (const [a, b, c, d] of rects) { K.floor(rect(a, b, c, d), y); K.flat(a, b, c, d, y - 0.012, FLOOR, 1, m); }
    const c = CEIL(s), up = s < 3; for (const [a, b, p, q] of up ? [[7.7, 78.3, 0.3, REAR], [A0, 7.7, 0.3, S0], [78.3, A1, 0.3, S0]] : [[A0, A1, 0.3, REAR]]) K.flat(a, b, p, q, c, '#f3f4f0', -1, m); if (s) K.flat(35, 51, -0.5, 0.3, c, '#f3f4f0', -1, m);
    if (up) for (const [a, b] of HSTAIRS) line(K, [a, S0], [b, S0], c, HY[s + 1] - 0.01, [0, 1], '#e3e6e0');      // edge of the slab in the stair well
    const lamp = (a, b, la, lb) => { K.flat(a - la / 2 - 0.05, a + la / 2 + 0.05, b - lb / 2 - 0.05, b + lb / 2 + 0.05, c - 0.012, '#c9cecb', -1, m); K.flat(a - la / 2, a + la / 2, b - lb / 2, b + lb / 2, c - 0.024, '#fbfdf8', -1, K.m('lamp')); };
    for (const r of HROOMS) if (r[1] === s) { const w = r[3] - r[2], n = Math.max(1, Math.round(w / 3.4)), [b0, b1] = r[4] === 'f' ? [0.3, C0] : [C1, REAR]; for (let i = 0; i < n; i++) for (const t of [0.27, 0.73]) lamp(r[2] + w * (i + 0.5) / n, b0 + (b1 - b0) * t, 1.2, 0.3); }
    for (let a = 2.4; a < A1; a += 3.6) lamp(a, (C0 + C1) / 2, 0.3, 1.2); const [h0, h1] = s ? LOBBY : HALL; for (let i = 0; i < 5; i++) for (const b of s ? [16.6] : [2.6, 5, 7.6, 16.6]) lamp(h0 + (h1 - h0) * (i + 0.5) / 5, b, 1.2, 0.6);
  }
}
/** A wall between two points of the plan with door openings [[s0, s1], …], 16 cm thick, both faces painted; colliders leave the doors out. */
function wall(K, P, Q, s, doors = []) {
  const L = Math.hypot(Q[0] - P[0], Q[1] - P[1]), d = [(Q[0] - P[0]) / L, (Q[1] - P[1]) / L], n = [d[1], -d[0]], y = HY[s], c = CEIL(s), A = [P[0] + n[0] * W, P[1] + n[1] * W], E = [Q[0] + n[0] * W, Q[1] + n[1] * W];
  let out = [[0, y - 0.01]]; for (const [a, b] of doors) out.push([a, y - 0.01], [a, y + DOORH], [b, y + DOORH], [b, y - 0.01]); out.push([L, y - 0.01], [L, c], [0, c]); K.panel('room', A, E, n, out, { t: W * 2, col: INNER });
  let x = 0; for (const [a, b] of [...doors, [L, L]]) { if (a > x + 0.02) { const p = [P[0] + d[0] * x, P[1] + d[1] * x], q = [P[0] + d[0] * a, P[1] + d[1] * a], o = Math.abs(d[0]) > 0.5 ? [0, W] : [W, 0]; K.wall(Math.min(p[0], q[0]) - o[0], Math.max(p[0], q[0]) + o[0], Math.min(p[1], q[1]) - o[1], Math.max(p[1], q[1]) + o[1], y - 0.2, c); } x = b; }
}
function walls(K) {
  for (let s = 0; s < 4; s++) {
    for (const f of ['f', 'r']) {
      const b = f === 'f' ? C0 : C1, l = openings(s, f), opens = l.filter(q => q.open), doors = l.filter(q => !q.open); for (const [a, e] of between(opens, A0, A1)) wall(K, [a, b], [e, b], s, doors.filter(q => q.a0 > a && q.a1 < e).map(q => [q.a0 - a, q.a1 - a]));
      const cuts = [...new Set([...HROOMS.filter(r => r[1] === s && r[4] === f).flatMap(r => [r[2], r[3]]), ...(f === 'r' ? [7.7, 78.3] : [])])].filter(a => a > 0.5 && a < 85.5);
      for (const a of cuts) { const free = opens.some(q => !q.stairs && (Math.abs(q.a0 - a) < 0.01 || Math.abs(q.a1 - a) < 0.01)); wall(K, f === 'f' ? [a, 0.3] : [a, C1 - (free || a < 8 || a > 78 ? W : 0)], f === 'f' ? [a, C0 + (free ? W : 0)] : [a, REAR], s); }
    }
    line(K, [7.7, REAR - 0.01], [78.3, REAR - 0.01], HY[s] - 0.01, CEIL(s), [0, -1], INNER);
    for (const a of [38, 48]) for (const b of [C0, C1]) if (s === 0 || (b === C0 && HROOMS.some(r => r[1] === s && r[5] === 'cho'))) { K.lathe('room', a, b, HY[s], [[0.34, 0], [0.34, 0.18], [0.28, 0.24], [0.28, CEIL(s) - HY[s]]], { col: '#f4f5f1', n: 14 }); K.wall(a - 0.25, a + 0.25, b - 0.25, b + 0.25, HY[s] - 0.2, CEIL(s)); }
  }
  line(K, [A0, REAR - 0.01], [7.7, REAR - 0.01], 0.4, 16.6, [0, -1], INNER); line(K, [78.3, REAR - 0.01], [A1, REAR - 0.01], 0.4, 16.6, [0, -1], INNER); K.flat(A0, 7.7, S0, REAR, CEIL(3), '#f3f4f0', -1, K.m('room')); K.flat(78.3, A1, S0, REAR, CEIL(3), '#f3f4f0', -1, K.m('room'));
  for (const s of [0, 1, 2]) for (const a of [7.7, 78.3]) { const n = a < 40 ? -1 : 1; line(K, [a + n * W, S0], [a + n * W, REAR], CEIL(s) - 0.01, HY[s + 1], [n, 0], INNER); }
}
/** Stairs at one end: up on the left as you come from the corridor, landing at the back, second flight on the right. */
function stairs(K, [a0, a1, , b1]) {
  const m = (a0 + a1) / 2, g = 0.12, L = [a0, m - g], R = [m + g, a1], n = 13, run = (S1 - S0) / n, met = '#b9c0c2', st = K.m('room'); K.wall(m - g, m + g, S0, S1, HY[0] - 0.2, CEIL(3));
  for (let s = 0; s < 3; s++) {
    const y0 = HY[s], h = (HY[s + 1] - y0) / 2, r = h / n; K.ramp(L[0], L[1], S0, S1, y0, y0 + h); K.ramp(R[0], R[1], S1, S0, y0 + h, y0 + 2 * h); K.floor(rect(a0, a1, S1, b1), y0 + h);
    K.flat(a0, a1, S1, b1, y0 + h, '#d5d8d1', 1, st); K.flat(a0, a1, S1, b1, y0 + h - 0.22, '#eceee9', -1, st); line(K, [a0, S1], [a1, S1], y0 + h - 0.22, y0 + h, [0, -1], '#d9dcd5');
    for (const [[p, q], up] of [[L, 1], [R, 0]]) {
      for (let i = 0; i < n; i++) { const b = up ? S0 + i * run : S1 - i * run, b2 = up ? b + run : b - run, y = y0 + (up ? 0 : h) + (i + 1) * r, N = K.dir(0, up ? -1 : 1); K.flat(p, q, Math.min(b, b2), Math.max(b, b2), y, i % 2 ? '#cfd3cc' : '#d5d9d2', 1, st); st.quad(K.X(p, b, y - r), K.X(q, b, y - r), K.X(q, b, y), K.X(p, b, y), null, lin('#b9beb7'), [N[0], 0, N[1]]); const e = up ? 1 : -1; K.flat(p + 0.05, q - 0.05, Math.min(b + e * 0.02, b + e * 0.07), Math.max(b + e * 0.02, b + e * 0.07), y + 0.011, '#8b918c', 1, st); }
      const ya = y0 + (up ? 0 : h), yb = ya + h, ba = up ? S0 : S1, bb = up ? S1 : S0, X = (a, t, d) => K.X(a, ba + (bb - ba) * t, ya + (yb - ya) * t + d); st.quad(X(p, 0, -0.2), X(q, 0, -0.2), X(q, 1, -0.2), X(p, 1, -0.2), null, lin('#eceee9'), [0, -1, 0]);
      const e = up ? q : p, D = K.dir(up ? 1 : -1, 0); st.quad(X(e, 0, -0.2), X(e, 1, -0.2), X(e, 1, 0.1), X(e, 0, 0.1), null, lin('#dfe2db'), [D[0], 0, D[1]]);
      const o = up ? e + 0.03 : e - 0.03; K.sweep('plain', [[o, ba, ya + 0.95], [o, bb, yb + 0.95]], 0.06, 0.05, { col: '#8a5a38' }); K.near(() => { for (let i = 0; i <= n; i++) { const t = i / n, b = ba + (bb - ba) * t, y = ya + h * t; K.block('plain', o - 0.012, o + 0.012, b - 0.012, b + 0.012, y, y + 0.95, { col: met, sides: 'lrfb' }); } });
      const w = up ? p + 0.07 : q - 0.07; K.sweep('plain', [[w, ba, ya + 0.9], [w, bb, yb + 0.9]], 0.05, 0.05, { col: '#8a5a38' });
    }
  }
  // the topmost storey: rail over the first flight; ground floor: the space under the second flight is walled off
  const y = HY[3]; K.wall(L[0], L[1] + g * 2, S0 - 0.06, S0 + 0.06, y - 0.2, y + 1.3); K.sweep('plain', [[L[0], S0, y + 1.05], [L[1] + g * 2, S0, y + 1.05]], 0.07, 0.06, { col: '#8a5a38' }); K.near(() => { for (let a = L[0] + 0.12; a < L[1] + 0.2; a += 0.14) K.block('plain', a - 0.01, a + 0.01, S0 - 0.01, S0 + 0.01, y, y + 1.06, { col: met, sides: 'lrfb' }); });
  line(K, [R[0] - g * 2, S0], [R[1], S0], HY[0] - 0.01, HY[1] - 0.2, [0, -1], INNER); K.wall(R[0] - g * 2, R[1], S0, S0 + 0.12, HY[0] - 0.2, HY[1] - 0.6); K.block('room', R[0] + 0.7, R[0] + 1.6, S0 - 0.03, S0, HY[0], HY[0] + 2.1, { col: '#8fa3a0', sides: 'flrt' });
}

// ------------------------------------------------------------------ lifts
const HIDE = new Set(['wc', 'cho']);
function lifts(K) {
  for (let s = 0; s < 4; s++) { const [a, b] = s ? LOBBY : HALL; wall(K, [a + (s ? 0 : W), BACK + W], [b - (s ? 0 : W), BACK + W], s); for (const [p, q] of HLIFTS) act(K, (p + q) / 2, BACK - 0.7, HY[s], 'Đi thang máy', (ctx) => choose(K, ctx, s, (p + q) / 2)); }
}
/** The panel of the lift: four storeys with what is on them. */
function choose(K, ctx, here, a) {
  const el = modal('ntLiftModal', 'BỆNH VIỆN 105 · THANG MÁY', 'Bạn muốn đến tầng mấy?'), body = el.querySelector('.act-body');
  body.innerHTML = `<div style="display:grid;gap:10px">${range(4).map(i => 3 - i).map(s => `<button class="btn${s === here ? '' : ' primary'}" data-s="${s}"${s === here ? ' disabled' : ''} style="display:flex;gap:14px;align-items:center;text-align:left;white-space:normal;padding:12px 16px"><b style="font-size:26px;min-width:34px;text-align:center">${s + 1}</b><span><b>Tầng ${s + 1}${s === here ? ' · bạn đang ở đây' : ''}</b><br><small>${[...(s ? [] : ['Sảnh đón tiếp']), ...HROOMS.filter(r => r[1] === s && !HIDE.has(r[5])).map(r => r[6].charAt(0) + r[6].slice(1).toLocaleLowerCase('vi'))].join(' · ')}</small></span></button>`).join('')}</div>`;
  for (const b of body.querySelectorAll('[data-s]')) b.onclick = () => { const s = +b.dataset.s, w = K.p(a, BACK - 1.5); ctx.audio?.click?.(); el.classList.add('hidden'); ctx.onClose?.(); ctx.go(w[0], HY[s], w[1], K.f.yaw(0, -1)); ctx.toast?.(`🛗 Tầng ${s + 1}`, 'ok', 2500); };
  show(el, ctx);
}

// ------------------------------------------------------------------ finishes (stages)
const PAINT = { green: ['#a9d3bf', '#5fa287'], blue: ['#aecde3', '#5c8fb8'], white: ['#dfe8ea', '#9fb4ba'], warm: ['#e8dcc0', '#b89a66'] }, KIND = { capcuu: 'blue', mo: 'green', nhi: 'warm', phuchoi: 'warm', dongy: 'warm', wc: 'white', vienphi: 'blue', xetnghiem: 'blue', xquang: 'blue', truc: 'blue', hoisuc: 'blue', nhathuoc: 'green' };
/** Tiles on the floor: joints every 60 cm. */
function tiles(R, a0, a1, b0, b1, y, col = null, step = 0.6) { if (!R.draw) return; const m = R.m('room'); if (col) R.flat(a0, a1, b0, b1, y - 0.004, col, 1, m); for (let a = Math.ceil(a0 / step) * step; a < a1; a += step) R.flat(a - 0.005, a + 0.005, b0, b1, y + 0.005, JOINT, 1, m); for (let b = Math.ceil(b0 / step) * step; b < b1; b += step) R.flat(a0, a1, b - 0.005, b + 0.005, y + 0.005, JOINT, 1, m); }
/** Painted lower part of a wall with a line on top and a skirting; A, B lie on the wall, n looks into the room. */
function dado(R, A, B, y, n, [c, d], h = 1.1) { const o = (k) => [[A[0] + n[0] * k, A[1] + n[1] * k], [B[0] + n[0] * k, B[1] + n[1] * k]]; line(R, ...o(0.012), y, y + h, n, c); line(R, ...o(0.018), y + h - 0.02, y + h + 0.03, n, d); line(R, ...o(0.024), y, y + 0.1, n, '#8a918d'); }
const ceilingLines = (R, a0, a1, b0, b1, c) => { if (!R.draw) return; const m = R.m('room'); for (let a = Math.ceil(a0 / 1.2) * 1.2; a < a1; a += 1.2) R.flat(a - 0.008, a + 0.008, b0, b1, c - 0.006, '#cfd4d0', -1, m); for (let b = Math.ceil(b0 / 1.2) * 1.2; b < b1; b += 1.2) R.flat(a0, a1, b - 0.008, b + 0.008, c - 0.006, '#cfd4d0', -1, m); };
function room(R, r) {
  const [id, s, a0, a1, f, kind] = r, y = HY[s], c = CEIL(s), P = PAINT[KIND[kind] || (hashOf(id) % 2 ? 'green' : 'blue')], h = kind === 'wc' ? 1.8 : kind === 'mo' ? 2.1 : 1.1, F = f === 'f', p = Math.max(a0, A0 - W) + W, q = Math.min(a1, A1 + W) - W, b0 = F ? 0.3 : C1 + W, b1 = F ? C0 - W : REAR - 0.02, w = wide(r), m = mid(r); if (!R.draw) return;
  tiles(R, p, q, b0, b1, y, kind === 'wc' ? '#cdd8da' : kind === 'mo' ? '#bcd6c9' : null, kind === 'wc' ? 0.4 : 0.6); ceilingLines(R, p, q, b0, b1, c); const end = (s ? 0.85 : 0.9) - 0.06; dado(R, [p, b0], [p, b1], y, [1, 0], P, a0 < 0.5 ? end : h); dado(R, [q, b0], [q, b1], y, [-1, 0], P, a1 > 85.5 ? end : h);      // (the outer end walls have windows)
  const d = F ? b1 : b0, n = F ? -1 : 1; for (const [x0, x1] of [[p, m - w / 2 - 0.12], [m + w / 2 + 0.12, q]]) dado(R, [x0, d], [x1, d], y, [0, n], P, h);
  if (!F) { dado(R, [p, b1], [q, b1], y, [0, -1], P, h); return; }
  const lo = s ? 0.85 : 0.9; for (const [x0, x1] of id === 'cc' ? [[p, CCDOOR[0] - 0.05], [CCDOOR[1] + 0.05, q]] : [[p, q]]) { dado(R, [x0, b0 + 0.01], [x1, b0 + 0.01], y, [0, 1], P, lo - 0.06); R.block('room', x0, x1, b0 - 0.16, b0 + 0.09, y + lo - 0.02, y + lo + 0.02, { col: '#c8ccc6', sides: 'btu' }); }      // sill of the windows inside
}
const hashOf = (id) => [...id].reduce((n, ch) => n + ch.charCodeAt(0), 0);
/** Waiting area: open to the corridor on its whole width. */
function open(R, r) {
  const [, s, a0, a1] = r, y = HY[s], b0 = 0.3; if (!R.draw) return; tiles(R, a0 + W, a1 - W, b0, C0, y); ceilingLines(R, a0 + W, a1 - W, b0, C0, CEIL(s)); dado(R, [a0 + W, b0], [a0 + W, C0], y, [1, 0], PAINT.green); dado(R, [a1 - W, b0], [a1 - W, C0], y, [-1, 0], PAINT.green);
  for (const [x0, x1] of [[a0 + W, 35], [51, a1 - W]]) if (x1 - x0 > 0.3) { dado(R, [x0, b0 + 0.01], [x1, b0 + 0.01], y, [0, 1], PAINT.green, 0.79); R.block('room', x0, x1, b0 - 0.16, b0 + 0.09, y + 0.83, y + 0.87, { col: '#c8ccc6', sides: 'btu' }); }
  board(R, r[6], [(a0 + a1) / 2 - 1.3, C0 - 0.02], [(a0 + a1) / 2 + 1.3, C0 - 0.02], y + 2.48, y + 2.8, [0, 1], { t: 0.06, both: true }); for (const e of both) R.box((a0 + a1) / 2 + e * 1.1 - 0.01, (a0 + a1) / 2 + e * 1.1 + 0.01, C0 - 0.03, C0 - 0.01, y + 2.8, CEIL(s), '#b9bfc0');
}
const GUIDE = [['#d23a30', 1, 40], ['#2f8f5b', 46, 85], ['#2f6fb0', 1, 85], ['#2f6fb0', 1, 85]];      // coloured line on the floor: red to the emergency room, green to the consulting rooms
function corridor(R, s, a0, a1) {
  const y = HY[s], c = CEIL(s), P = PAINT.green, mine = (q) => { const m = (Math.max(q.a0, a0) + Math.min(q.a1, a1)) / 2; return q.r && !q.open && (q.a0 + q.a1) / 2 >= a0 && (q.a0 + q.a1) / 2 < a1 && m > 0; };
  tiles(R, a0, a1, C0 - W, C1 + W, y); ceilingLines(R, a0, a1, C0 + W, C1 - W, c);
  if (R.draw) { const m = R.m('room'); for (const [col, g0, g1] of s ? [GUIDE[2]] : [GUIDE[0], GUIDE[1]]) { const p = Math.max(a0, g0), q = Math.min(a1, g1); if (q > p) R.flat(p, q, 11.72, 11.88, y + 0.01, col, 1, m); for (let a = p + 3; a < q - 1; a += 5) { const e = s ? (a < 43 ? 1 : -1) : a < 43 ? -1 : 1; m.tri(R.X(a, 11.55, y + 0.014), R.X(a, 12.05, y + 0.014), R.X(a + e * 0.5, 11.8, y + 0.014), [0, 0], [1, 0], [0, 1], lin(col), [0, 1, 0]); } } }
  for (const [f, b, n] of [['f', C0 + W, 1], ['r', C1 - W, -1]]) {
    const l = openings(s, f), fire = []; if (R.draw) for (const q of l) if (mine(q)) door(R, q, f, y);
    for (const [p, q] of between(l, a0, a1)) {
      const d0 = l.some(o => !o.open && Math.abs(o.a1 - p) < 0.01) ? p + 0.12 : p, d1 = l.some(o => !o.open && Math.abs(o.a0 - q) < 0.01) ? q - 0.12 : q, L = d1 - d0; if (L < 0.1) continue; if (R.draw) dado(R, [d0, b], [d1, b], y, [0, n], P);
      let r0 = d0 + 0.1, r1 = d1 - 0.1; if (f === 'f' && L > 3.2) { chairs(R, (d0 + d1) / 2, b, y); if (R.draw) { rail(R, r0, (d0 + d1) / 2 - 1.15, b, n, y); r0 = (d0 + d1) / 2 + 1.15; } }
      if (f === 'r' && L > 2.4 && !fire.length) { fire.push(1); extinguisher(R, d1 - 0.5, b, n, y); r1 = d1 - 0.9; } if (R.draw && r1 - r0 > 0.5) rail(R, r0, r1, b, n, y);
    }
  }
  if (!R.draw) return; const S = [['w0', 'e0'], ['w1', 'e1s'], ['w2', 'e2'], ['w3', 'e3']][s];
  for (const [a, west, east] of [[31.8, 'back', S[0]], [54.2, S[1], 'back'], [14, 'back', S[0]], [72, S[1], 'back']]) if (a >= a0 && a < a1) hang(R, a, west, east, y, c);      // west: read by those who walk towards +a
  for (const a of [8.6, 77.4]) if (a >= a0 && a < a1) { board(R, 'stairs', [a - 0.9, C1 - W - 0.05], [a + 0.9, C1 - W - 0.05], y + 2.45, y + 2.75, [0, -1], { t: 0.05 }); }
}
/** Sign across the corridor, hanging from the ceiling: `east` is read when you walk towards +a, `west` when you come back. */
function hang(R, a, east, west, y, c) {
  R.box(a - 0.035, a + 0.035, C0 + 0.55, C1 - 0.55, y + 2.32, y + 2.7, '#e8ebea', { under: 1 }); for (const b of [C0 + 0.9, C1 - 0.9]) R.box(a - 0.012, a + 0.012, b - 0.012, b + 0.012, y + 2.7, c, '#aab1b3');
  for (const [k, n] of [[east, -1], [west, 1]]) { line(R, [a + n * 0.042, C0 + 0.58], [a + n * 0.042, C1 - 0.58], y + 2.345, y + 2.675, [n, 0], k === 'back' ? '#0e7c63' : '#1c5fb0'); plate(R, k, [a + n * 0.052, C0 + 0.62], [a + n * 0.052, C1 - 0.62], y + 2.51, [n, 0], 0.31); }
}
/** Frame, two leaves standing open into the room, board with the name. f: side of the corridor. */
function door(R, { a0, a1, r }, f, y) {
  const F = f === 'f', b = F ? C0 : C1, n = F ? 1 : -1, w = a1 - a0, col = '#e9ecea', leaf = r[5] === 'mo' || r[5] === 'hoisuc' ? '#8fc0ad' : r[5] === 'capcuu' ? '#d9e2e6' : '#c9a57c', far = w > 1.5 ? 0.5 : 0.64;
  for (const [p, q] of [[a0 - 0.1, a0 + 0.02], [a1 - 0.02, a1 + 0.1]]) R.block('room', p, q, b - W - 0.025, b + W + 0.025, y, y + DOORH + 0.1, { col, sides: 'lrfb' }); R.block('room', a0, a1, b - W - 0.025, b + W + 0.025, y + DOORH - 0.02, y + DOORH + 0.1, { col, sides: 'fbtu' });
  for (const [a, s, L] of [[a0, -1, w * far], [a1, 1, w * (1 - far)]]) { const p = Math.min(a + s * 0.02, a + s * 0.065), q = Math.max(a + s * 0.02, a + s * 0.065), e = b - n * (W + 0.03), d = e - n * L, lo = Math.min(d, e), hi = Math.max(d, e); R.block('room', p, q, lo, hi, y + 0.02, y + DOORH - 0.04, { col: leaf }); for (const x of [p - 0.006, q + 0.006]) { const m = x < p ? -1 : 1; line(R, [x, lo + 0.14], [x, hi - 0.14], y + 1.35, y + 2.05, [m, 0], '#a9c8d2'); line(R, [x, lo], [x, hi], y + 0.03, y + 0.3, [m, 0], '#b7bdbf'); } const hb = d + n * 0.08; R.block('plain', p - 0.05, q + 0.05, hb - 0.012, hb + 0.012, y + 0.9, y + 1.12, { col: '#8d9598' }); }
  const m = (a0 + a1) / 2, bw = 0.95, B = b + n * (W + 0.045); board(R, r[6], [m - bw, B], [m + bw, B], y + DOORH + 0.14, y + DOORH + 0.42, [0, n], { t: 0.05 });
  if (r[5] === 'mo' || r[0] === 'xq') { R.block('lamp', m + bw + 0.12, m + bw + 0.42, B - 0.05, B + 0.05, y + DOORH + 0.17, y + DOORH + 0.3, { col: '#d9382e' }); }
}
function rail(R, a0, a1, b, n, y) { if (a1 - a0 < 0.4) return; const o = b + n * 0.08; R.block('plain', a0, a1, o - 0.02, o + 0.02, y + 0.86, y + 0.97, { col: '#d8b98c', sides: 'lrfbtu' }); for (let a = a0 + 0.15; a < a1; a += 1.5) R.block('plain', a - 0.02, a + 0.02, Math.min(b, o), Math.max(b, o), y + 0.88, y + 0.92, { col: '#9aa1a3', sides: 'lrtu' }); }
/** Bench of four steel seats along the front wall of the corridor. */
function chairs(R, a, b, y) {
  R.wall(a - 1.08, a + 1.08, b, b + 0.46, y, y + 0.42); for (let i = 0; i < 4; i++) { const x = a - 0.81 + i * 0.54; seat(R, x, b + 0.24, x, b + 2, y, 0.45); if (!R.draw) continue; R.block('plain', x - 0.24, x + 0.24, b + 0.06, b + 0.48, y + 0.42, y + 0.45, { col: '#a9b3b8' }); R.block('plain', x - 0.24, x + 0.24, b + 0.03, b + 0.06, y + 0.5, y + 0.86, { col: '#a9b3b8', sides: 'lrfbt' }); }
  if (!R.draw) return; R.block('plain', a - 1.08, a + 1.08, b + 0.22, b + 0.28, y + 0.36, y + 0.42, { col: '#4d565a', sides: 'fblru' }); for (const x of [-0.8, 0.8]) { R.block('plain', a + x - 0.03, a + x + 0.03, b + 0.22, b + 0.28, y, y + 0.36, { col: '#4d565a', sides: 'lrfb' }); R.block('plain', a + x - 0.03, a + x + 0.03, b + 0.05, b + 0.46, y, y + 0.04, { col: '#4d565a' }); }
}
function extinguisher(R, a, b, n, y) { if (!R.draw) return; for (const x of [a - 0.11, a + 0.11]) { R.lathe('plain', x, b + n * 0.13, y + 0.02, [[0.07, 0], [0.07, 0.4], [0.03, 0.47], [0.03, 0.52], [0, 0.52]], { col: '#c9271f', n: 8 }); R.block('plain', x - 0.02, x + 0.05, b + n * 0.13 - 0.015, b + n * 0.13 + 0.015, y + 0.53, y + 0.57, { col: '#1c1f21' }); } R.block('room', a - 0.17, a + 0.17, Math.min(b, b + n * 0.02), Math.max(b, b + n * 0.02), y + 1.35, y + 1.69, { col: '#c9271f' }); disc(R, [a, b + n * 0.03], [1, 0], 0, y + 1.52, 0.1, [0, n], '#ffffff', 'room', 10); }
/** The seven strokes of a big number: from … to (to the right as you look at it), from … to (up). */
const SEG = { a: [-0.2, 0.2, 0.28, 0.37], b: [0.11, 0.2, 0, 0.37], c: [0.11, 0.2, -0.37, 0], d: [-0.2, 0.2, -0.37, -0.28], e: [-0.2, -0.11, -0.37, 0], f: [-0.2, -0.11, 0, 0.37], g: [-0.2, 0.2, -0.045, 0.045] };
/** Entrance hall (ground floor) or lift lobby: floor, walls, doors of the lifts. */
function lobby(R, s) {
  if (!R.draw) return; const [a0, a1] = s ? LOBBY : HALL, y = HY[s], c = CEIL(s), p = a0 + W, q = a1 - W, P = PAINT.green, F = BACK; tiles(R, p, q, C1 + W, F, y); ceilingLines(R, p, q, C1 + W, F, c);
  if (!s) { tiles(R, p, q, 0.3, C0 - W, y, null, 0.8); ceilingLines(R, p, q, 0.3, C0 - W, c); for (const [x, n] of [[p, 1], [q, -1]]) dado(R, [x, 0.4], [x, C0 + W], y, [n, 0], P); const m = R.m('room'); R.ground('room', range(28).map(i => [43 + Math.cos(i * Math.PI / 14) * 2.1, 6.6 + Math.sin(i * Math.PI / 14) * 2.1]), y + 0.012, '#7fb59f'); R.ground('room', range(28).map(i => [43 + Math.cos(i * Math.PI / 14) * 1.85, 6.6 + Math.sin(i * Math.PI / 14) * 1.85]), y + 0.017, '#e9efe9'); R.flat(42.7, 43.3, 5.4, 7.8, y + 0.022, '#d23a30', 1, m); R.flat(41.8, 42.7, 6.3, 6.9, y + 0.022, '#d23a30', 1, m); R.flat(43.3, 44.2, 6.3, 6.9, y + 0.022, '#d23a30', 1, m); }
  for (const [x, n] of [[p, 1], [q, -1]]) dado(R, [x, C1 - W], [x, F], y, [n, 0], P); const near = HLIFTS.map(l => (l[0] + l[1]) / 2), hw = 0.9; let x = p; for (const m of [...near, null]) { const e = m === null ? q : m - hw - 0.2; dado(R, [x, F], [e, F], y, [0, -1], P); if (m !== null) x = m + hw + 0.2; }
  for (const m of near) {      // steel doors, frame, call buttons, number of the storey
    line(R, [m - hw - 0.18, F - 0.014], [m + hw + 0.18, F - 0.014], y, y + 2.55, [0, -1], '#d5cfc2'); for (const [u, v] of [[m - hw - 0.14, m - hw], [m + hw, m + hw + 0.14]]) R.block('plain', u, v, F - 0.07, F, y, y + 2.24, { col: '#9aa3a7', sides: 'lrf' }); R.block('plain', m - hw - 0.14, m + hw + 0.14, F - 0.07, F, y + 2.24, y + 2.42, { col: '#9aa3a7', sides: 'lrftu' });
    for (const e of both) { R.block('room', e < 0 ? m - hw : m + 0.006, e < 0 ? m - 0.006 : m + hw, F - 0.035, F - 0.02, y + 0.01, y + 2.24, { col: '#b4bdc1', sides: 'flr' }); for (const k of [0.22, 0.45, 0.68]) line(R, [m + e * k - 0.012, F - 0.04], [m + e * k + 0.012, F - 0.04], y + 0.1, y + 2.15, [0, -1], '#98a2a7'); }
    R.block('plain', m - 0.24, m + 0.24, F - 0.1, F - 0.07, y + 2.27, y + 2.39, { col: '#14191c', sides: 'lrftu' }); for (let i = 0; i < 4; i++) R.block(i === s ? 'lamp' : 'room', m - 0.19 + i * 0.1, m - 0.11 + i * 0.1, F - 0.11, F - 0.1, y + 2.3, y + 2.36, { col: i === s ? '#ff5a3c' : '#4a5256', sides: 'f' });
    const g = m < 43 ? m + hw + 0.42 : m - hw - 0.42; R.block('plain', g - 0.09, g + 0.09, F - 0.03, F, y + 1, y + 1.36, { col: '#c3cacd', sides: 'lrftu' }); for (const h of [1.12, 1.24]) R.block('lamp', g - 0.03, g + 0.03, F - 0.045, F - 0.03, y + h - 0.03, y + h + 0.03, { col: '#f0b23c', sides: 'lrftu' });
    board(R, 'lift', [m - 0.62, F - 0.05], [m + 0.62, F - 0.05], y + 2.52, y + 2.78, [0, -1], { t: 0.05 });
  }
  // between the lifts: big number of the storey as bars, the name of the house on the ground floor
  R.block('wood', 41.35, 44.65, F - 0.05, F, y + 0.1, y + 2.95, { col: '#c7a077', sides: 'lrft' }); cross(R, [43, F - 0.05], [1, 0], 0, y + 2.35, 0.24, [0, -1], { mat: 'room' });
  if (!s) board(R, 'red', [41.7, F - 0.1], [44.3, F - 0.1], y + 1.35, y + 1.77, [0, -1], { t: 0.05, frame: '#c9a24a' }); else { R.block('room', 42.42, 43.58, F - 0.075, F - 0.05, y + 0.95, y + 1.95, { col: '#0e7c63', sides: 'lrftu' }); for (const g of ['bc', 'abged', 'abgcd', 'fgbc'][s]) { const [u0, u1, v0, v1] = SEG[g]; R.block('room', 43 - u1, 43 - u0, F - 0.1, F - 0.075, y + 1.45 + v0, y + 1.45 + v1, { col: '#ffffff', sides: 'lrftu' }); } }
}
