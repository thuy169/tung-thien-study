// A checkpoint of the traffic police at the kerb: two steel tables under grey parasols, blue plastic chairs, officers with reflective straps, people who are
// having their papers looked at, a white van, a board with lamps. Look: a photograph sent by the user (only looked at; no names, numbers or adverts copied).
// Frame: u = along the street, v = away from it (0 = kerb). The officers sit behind the tables and look to the street (−v). Where: chotplan.js.
import { lin } from '../townkit.js';
import { act } from './stage.js';
import { CHOTS } from './chotplan.js';

export const WORDS = [['CHỐT KIỂM SOÁT', '#12161a', '#ffb02e'], ['GIAO THÔNG', '#12161a', '#ffb02e'], ['ĐI CHẬM', '#1d4f9c', '#ffffff'], ['CHÚ Ý QUAN SÁT', '#1d4f9c', '#ffffff'], ['CẢNH SÁT GIAO THÔNG', '#ffffff', '#1d4f9c']];
const UNI = 0xd9b483, STEEL = '#c3c8cb', BLUE = '#3f63c4', BLACK = '#1c1e21', LEG = { n: 6, size: () => 1 };

/** Steel table w × d, the top at 0.76. */
function table(K, u, v, w, d) {
  K.block('plain', u - w / 2, u + w / 2, v - d / 2, v + d / 2, 0.71, 0.76, { col: STEEL, topCol: '#dfe3e5', sides: 'lrfbtu' });
  for (const a of [-1, 1]) for (const b of [-1, 1]) K.box(u + a * (w / 2 - 0.03) - 0.02, u + a * (w / 2 - 0.03) + 0.02, v + b * (d / 2 - 0.03) - 0.02, v + b * (d / 2 - 0.03) + 0.02, 0, 0.71, '#aab0b4');
  for (const b of [-1, 1]) K.box(u - w / 2 + 0.03, u + w / 2 - 0.03, v + b * (d / 2 - 0.03) - 0.014, v + b * (d / 2 - 0.03) + 0.014, 0.14, 0.17, '#aab0b4');
  K.wall(u - w / 2, u + w / 2, v - d / 2, v + d / 2, 0, 0.8);
}
/** Plastic chair, seat at 0.44; s = 1: whoever sits on it looks to −v, −1: to +v. */
function chair(K, u, v, s) {
  const b0 = v + s * 0.2; K.block('plain', u - 0.21, u + 0.21, v - 0.2, v + 0.2, 0.41, 0.44, { col: BLUE, sides: 'lrfbtu' });
  for (const a of [-1, 1]) { for (const b of [-1, 1]) K.tube('plain', [[u + a * 0.22, v + b * 0.21, 0], [u + a * 0.185, v + b * 0.17, 0.42]], 0.022, { col: '#3658b2', ...LEG }); K.tube('plain', [[u + a * 0.19, b0, 0.42], [u + a * 0.2, b0 + s * 0.09, 0.86]], 0.02, { col: BLUE, ...LEG }); }
  for (let i = -2; i <= 2; i++) K.tube('plain', [[u + i * 0.07, b0, 0.46], [u + i * 0.075, b0 + s * 0.085, 0.84]], 0.014, { col: BLUE, ...LEG }); K.tube('plain', [[u - 0.21, b0 + s * 0.09, 0.86], [u + 0.21, b0 + s * 0.09, 0.86]], 0.026, { col: BLUE, ...LEG });
}
function parasol(K, u, v, r, y, col) {
  K.tube('plain', [[u, v, 0.05], [u, v, y + 0.42]], 0.024, { col: '#6f7579', n: 7, size: () => 1 }); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.6; K.tube('plain', [[u, v, 0.16], [u + Math.cos(a) * 0.42, v + Math.sin(a) * 0.42, 0.03]], 0.02, { col: '#3b4044', ...LEG }); }
  K.lathe('plain', u, v, y, [[r + 0.015, -0.2], [r, 0], [r * 0.52, 0.27], [0, 0.44]], { col, n: 8, flat: true }); K.lathe('plain', u, v, y, [[0, 0.42], [r * 0.52, 0.25], [r - 0.015, -0.015], [r, -0.2]], { col: '#17181b', n: 8, flat: true });
  K.wall(u - 0.05, u + 0.05, v - 0.05, v + 0.05, 0, y);
}
function wheel(K, u, v, r, w) {
  K.tube('plain', [[u, v, r], [u, v + w, r]], r, { col: '#1b1c1e', n: 18, size: () => 1 }); const m = K.m('plain'), T = Math.PI * 2;
  for (const s of [-1, 1]) { const N = K.dir(0, s), b = s < 0 ? v : v + w; for (const [q, e, col] of [[1, 0.002, '#1f2022'], [0.58, 0.008, '#c2c7ca'], [0.2, 0.014, '#6d7377']]) m.grid((t, h) => K.X(u + Math.cos(t * T) * r * q * h, b + s * e, r + Math.sin(t * T) * r * q * h), 18, 1, { face: [N[0], 0, N[1]], col: lin(col) }); }
}
/** Small white lorry with a closed body, standing along the street, its nose at u0. */
function van(K, u0, v0) {
  const L = 4.5, W = 1.75, v1 = v0 + W, WH = '#eef0ef', G = '#26313a', o = { col: WH, sides: 'lrfbtu' };
  K.block('plain', u0 + 0.1, u0 + L, v0 + 0.08, v1 - 0.08, 0.42, 0.62, { col: '#2a2d30', sides: 'lrfbtu' }); K.block('plain', u0, u0 + 1.35, v0, v1, 0.5, 1.22, o); K.block('plain', u0 + 0.16, u0 + 1.35, v0 + 0.05, v1 - 0.05, 1.22, 2.02, o); K.block('plain', u0 + 1.45, u0 + L, v0 - 0.03, v1 + 0.03, 0.62, 2.32, { col: '#f4f5f4', sides: 'lrfbtu' });
  K.block('plain', u0 + 0.145, u0 + 0.16, v0 + 0.14, v1 - 0.14, 1.27, 1.9, { col: G, sides: 'l' }); for (const [a, b] of [[v0 + 0.035, v0 + 0.05], [v1 - 0.05, v1 - 0.035]]) K.block('plain', u0 + 0.32, u0 + 1.2, a, b, 1.27, 1.86, { col: G, sides: 'fb' });
  K.block('plain', u0 - 0.06, u0 + 0.02, v0 + 0.04, v1 - 0.04, 0.4, 0.62, { col: '#33373b', sides: 'lrfbtu' }); for (const v of [v0 + 0.24, v1 - 0.24]) K.block('plain', u0 - 0.02, u0, v - 0.14, v + 0.14, 0.74, 0.92, { col: '#f7f3d8', sides: 'l' }); K.block('plain', u0 - 0.015, u0, v0 + 0.5, v1 - 0.5, 0.74, 0.9, { col: '#1b1d1f', sides: 'l' }); K.block('plain', u0 - 0.08, u0 - 0.06, v0 + 0.62, v1 - 0.62, 0.44, 0.58, { col: '#1d4f9c', sides: 'l' });
  K.block('plain', u0 + 0.35, u0 + 0.75, v0 + 0.35, v1 - 0.35, 2.02, 2.14, { col: '#2b62d9', sides: 'lrfbt' });      // blue lamp on the roof
  K.block('plain', u0 + 1.46, u0 + L, v0 - 0.036, v0 - 0.03, 1.05, 1.2, { col: '#1d4f9c', sides: 'f' }); K.text([u0 + 1.75, v0 - 0.04], [u0 + L - 0.3, v0 - 0.04], 1.36, 1.68, [0, -1], 4);
  for (const u of [u0 + 0.75, u0 + 3.6]) for (const v of [v0 + 0.02, v1 - 0.24]) wheel(K, u, v, 0.36, 0.22); K.wall(u0 - 0.08, u0 + L, v0, v1, 0, 2.2);
}
const person = (k, u, v, tu, tv, o) => { const a = k.p(u, v), b = k.p(tu, tv); (k.ctx.town.people ||= []).push({ ...o, x: a[0], y: 0.03, z: a[1], yaw: Math.atan2(-(b[0] - a[0]), -(b[1] - a[1])) }); if (!o.sit) k.wall(u - 0.22, u + 0.22, v - 0.22, v + 0.22, 0, 1.7); };

export default function chot(k) {
  const kind = k.S.kind, me = CHOTS.find(c => c.kind === kind), C = me.truck ? -2.5 : 0.2, K = k.sub(C, 0, 1, 0), F = K.p(0, 1), W = k.p(C, 1); if (Math.hypot(F[0] - W[0], F[1] - W[1]) > 0.1) throw new Error('chot: frame');
  // ---- tables, chairs, parasols
  table(K, -1.05, 1.35, 1.7, 0.66); table(K, 0.8, 1.35, 1.7, 0.66); for (const u of [-1.5, -0.65, 0.35]) chair(K, u, 2.05, 1); chair(K, 0.95, 0.62, -1); parasol(K, -0.13, 1.9, 1.95, 2.34, '#a5a4aa'); parasol(K, 2.2, 1.85, 1.55, 2.2, '#cfcfca');
  // ---- on and under the tables
  K.near(() => {
    const bx = (a0, a1, b0, b1, y0, y1, col) => K.block('plain', a0, a1, b0, b1, y0, y1, { col, sides: 'lrfbt' }), y = 0.76;
    for (const [a, b, w, d, c] of [[-1.62, 1.45, 0.3, 0.21, '#fbfbf8'], [-1.48, 1.4, 0.21, 0.3, '#e9eef6'], [-1.2, 1.18, 0.3, 0.21, '#ffffff'], [0.5, 1.5, 0.3, 0.21, '#ffffff'], [1.0, 1.2, 0.21, 0.3, '#f4f1e6']]) bx(a - w / 2, a + w / 2, b - d / 2, b + d / 2, y, y + 0.008, c);
    bx(-0.95, -0.7, 1.42, 1.45, y, y + 0.19, BLACK); bx(-0.95, -0.7, 1.45, 1.6, y, y + 0.015, BLACK);      // tablet on its stand
    for (const [a0, a1, b0, b1] of [[-0.62, -0.26, 1.2, 1.46], [1.12, 1.5, 1.3, 1.58], [0.06, 0.38, 1.12, 1.36]]) { bx(a0, a1, b0, b1, y, y + 0.15, '#22252a'); bx(a0 - 0.004, a1 + 0.004, b0 - 0.004, b1 + 0.004, y + 0.085, y + 0.1, '#3b4046'); bx((a0 + a1) / 2 - 0.06, (a0 + a1) / 2 + 0.06, b0 - 0.02, b0, y + 0.05, y + 0.075, '#565c63'); }      // cases of the instruments
    K.blob('plain', -0.1, 1.5, y + 0.1, [0.2, 0.11, 0.13], { col: '#191a1d' });      // rucksack
    for (const [a, b] of [[-1.86, 1.6], [-0.24, 1.14], [0.72, 1.58], [1.58, 1.14]]) { K.lathe('plain', a, b, y, [[0.03, 0], [0.032, 0.14], [0.012, 0.19], [0.013, 0.215], [0, 0.218]], { col: '#c7dbe6', n: 9 }); K.lathe('plain', a, b, y + 0.07, [[0.0335, 0], [0.0335, 0.05]], { col: '#3f7fd0', n: 9 }); }
    K.tube('plain', [[-1.35, 1.08, y + 0.05], [-1.2, 1.08, y + 0.05]], 0.045, { col: '#eceeed', n: 10, size: (t) => 0.55 + t * 0.8 });      // megaphone
    bx(0.45, 0.98, 1.2, 1.52, 0.02, 0.34, '#c8241f'); bx(0.43, 1.0, 1.18, 1.54, 0.34, 0.4, '#e9e9e6'); K.lathe('plain', 1.28, 1.4, 0.02, [[0.075, 0], [0.078, 0.27], [0.05, 0.31], [0.052, 0.37], [0, 0.375]], { col: '#3f9fb4', n: 12 });      // cool box, thermos flask
  });
  // ---- board with lamps, cones, sign for the drivers
  { const u = me.truck ? -3.05 : -2.75; for (const s of [-1, 1]) K.block('plain', u + s * 0.82 - 0.05, u + s * 0.82 + 0.05, 2.95, 3.05, 0, 3.0, { col: '#33383c', sides: 'lrfbt', solid: 1 }); K.block('plain', u - 0.88, u + 0.88, 2.93, 3.07, 1.9, 3.05, { col: '#22262a', sides: 'lrfbtu' }); K.text([u - 0.8, 2.92], [u + 0.8, 2.92], 2.5, 2.92, [0, -1], 0); K.text([u - 0.62, 2.92], [u + 0.62, 2.92], 2.05, 2.43, [0, -1], 1); K.glow(u, 2.7, 2.5, { halo: 0.7, pool: 0.3 }); }
  K.near(() => {
    for (const u of me.truck ? [-3.6, -1.9, 0.1, 2.0] : [-3.1, -1.6, 0.1, 1.8, 3]) { K.box(u - 0.16, u + 0.16, -0.06, 0.26, 0.02, 0.05, '#2a2c2e'); K.lathe('plain', u, 0.1, 0.05, [[0.12, 0], [0.084, 0.2]], { col: '#e8581c', n: 12 }); K.lathe('plain', u, 0.1, 0.25, [[0.084, 0], [0.062, 0.12]], { col: '#f5f5f1', n: 12 }); K.lathe('plain', u, 0.1, 0.37, [[0.062, 0], [0.03, 0.2], [0, 0.205]], { col: '#e8581c', n: 12 }); }
    const u = me.truck ? 2.35 : 2.6; K.tube('plain', [[u, 0.55, 0.03], [u, 0.55, 1.75]], 0.025, { col: '#c9ccce', n: 7, size: () => 1 }); K.block('plain', u - 0.24, u + 0.24, 0.53, 0.57, 0.03, 0.06, { col: '#3b4044' }); K.block('plain', u - 0.4, u + 0.4, 0.5, 0.52, 1.25, 1.75, { col: '#1d4f9c', sides: 'lrfbtu' }); K.text([u - 0.36, 0.495], [u + 0.36, 0.495], 1.5, 1.71, [0, -1], 2); K.text([u - 0.38, 0.495], [u + 0.38, 0.495], 1.3, 1.45, [0, -1], 3);
  });
  if (me.truck) van(K, 4.1, 1.35);
  K.glow(-0.13, 1.6, 2.1, { halo: 0.5, pool: 0.8 }); K.glow(2.05, 1.5, 2, { halo: 0.4, pool: 0.5 });
  // ---- the people
  const id = kind.slice(2), cop = { girl: false, shirt: UNI, pants: UNI, vest: 1, whistle: true, noel: null, hair: 'short' }, cap = { cap: UNI, capBand: 0xc4211b };
  person(K, -1.5, 2.05, -1.5, 0, { ...cop, ...cap, id: id + 'a', sit: 0.44, say: 'Chào em! Đi đúng phần đường, đúng tốc độ nhé.' }); person(K, -0.65, 2.05, -0.9, 0, { ...cop, helmet: 0xe4d0a4, id: id + 'b', sit: 0.44 }); person(K, 0.35, 2.05, 0.7, 0.3, { ...cop, ...cap, id: id + 'c', sit: 0.44 });
  person(K, 1.95, 1.25, 1.1, 0.7, { ...cop, helmet: 0xe4d0a4, id: id + 'd', say: 'Mời anh cho xem giấy tờ xe.' }); person(K, 0.95, 0.62, 0.9, 2, { id: id + 'e', girl: false, shirt: 0x8fb7e6, pants: 0x4a6472, noel: null, sit: 0.44 }); person(K, -0.72, 2.85, -0.8, 0, { id: id + 'f', girl: false, shirt: 0x1d2130, pants: 0x202226, noel: null });
  act(K, -1.1, 0.55, 0, 'Hỏi chú CSGT', (ctx) => ctx.info('CHỐT KIỂM SOÁT GIAO THÔNG', '👮 Chú CSGT dặn em', '<ul><li>Đi <b>bên phải</b>, người đi bộ sang đường ở <b>vạch kẻ</b>.</li><li>Trong phố không chạy quá <b>90 km/h</b> (ngoài đời khu dân cư chỉ được 50–60 km/h).</li><li>Đèn đỏ: dừng <b>trước vạch</b>.</li><li>Không bốc đầu xe trên đường.</li></ul><p>Bị phạt lần đầu <b>500.000đ</b>, tái phạm trong 1 giờ thì phạt nặng dần, từ lần thứ 5 có thể bị <b>thu xe</b>.</p>'));
}
