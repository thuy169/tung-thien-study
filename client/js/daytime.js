// Day and night take turns by themselves. The clock of the game hangs on the clock of the world, so everybody sees the same hour without a word over the network:
// 24 minutes are one day, 16 of them light and 8 dark. look(hour) says how that hour looks (lighting.js uses it every frame): it goes smoothly through the KEYS below,
// which are ordered by the height of the sun, so a morning is the mirror of an evening.
import { sunAt } from './geo.js';

export const LIGHT = 16 * 60, DARK = 8 * 60, CYCLE = LIGHT + DARK, DAWN = 5.5, DUSK = 18.5;      // seconds of a light and a dark half; the hours between which it is light
/** Hour of the game (0 … 24) at a time of the real world (ms). */
export function gameHour(now = Date.now()) { const t = (now / 1000) % CYCLE; return t < LIGHT ? DAWN + (DUSK - DAWN) * t / LIGHT : (DUSK + (24 - DUSK + DAWN) * (t - LIGHT) / DARK) % 24; }
/** '18:05' */
export const clockText = (h) => { const m = Math.floor(h * 60 + 1e-6) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
export const clockIcon = (h) => (h < 5 || h >= 18.6 ? '🌙' : h < 7 ? '🌅' : h < 16.6 ? '☀️' : '🌇');

const rgb = (h) => [h >> 16 & 255, h >> 8 & 255, h & 255].map(v => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }), soft = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, mix = (a, b, t) => (Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * t) : a + (b - a) * t);
/** el: height of the sun (degrees) for which the numbers are made. sunI is the sunlight; below the horizon it is what comes from the bright western sky, later from the moon. */
const KEYS = [
  { el: -15, sunColor: rgb(0x9db4e6), sunI: 0.42, hemiSky: rgb(0x9db0da), hemiGround: rgb(0x484b58), hemiI: 0.5, exposure: 1.3, turbidity: 8, rayleigh: 3, mie: 0.005, mieG: 0.8, envI: 1, interior: 1, tube: 3.2, screen: 0.7, shafts: 0, dust: 0.1 },
  { el: -3.5, sunColor: rgb(0xffc9a8), sunI: 0.45, hemiSky: rgb(0xd4dcf0), hemiGround: rgb(0x66626a), hemiI: 0.68, exposure: 1.15, turbidity: 8, rayleigh: 3, mie: 0.005, mieG: 0.8, envI: 1, interior: 1, tube: 3.2, screen: 0.7, shafts: 0, dust: 0.15 },
  { el: -0.6, sunColor: rgb(0xff9a5c), sunI: 0, hemiSky: rgb(0xc4cdf2), hemiGround: rgb(0x68605a), hemiI: 0.62, exposure: 1.1, turbidity: 8, rayleigh: 3, mie: 0.005, mieG: 0.8, envI: 0.75, interior: 0.7, tube: 2, screen: 0.76, shafts: 0, dust: 0.4 },
  { el: 3, sunColor: rgb(0xff9450), sunI: 1.7, hemiSky: rgb(0xb4c8fa), hemiGround: rgb(0x6b5a48), hemiI: 0.56, exposure: 1.02, turbidity: 7.5, rayleigh: 2.8, mie: 0.0055, mieG: 0.81, envI: 0.48, interior: 0.45, tube: 1, screen: 0.82, shafts: 0.14, dust: 0.9 },
  { el: 13.3, sunColor: rgb(0xffb46e), sunI: 3.4, hemiSky: rgb(0xa8c4ff), hemiGround: rgb(0x6b5a45), hemiI: 0.5, exposure: 0.95, turbidity: 7, rayleigh: 2.6, mie: 0.006, mieG: 0.82, envI: 0.38, interior: 0.25, tube: 0.4, screen: 0.85, shafts: 0.2, dust: 1 },
  { el: 34, sunColor: rgb(0xffeacb), sunI: 3.15, hemiSky: rgb(0xb4d2ff), hemiGround: rgb(0x74654f), hemiI: 0.7, exposure: 0.8, turbidity: 5, rayleigh: 1.6, mie: 0.0045, mieG: 0.8, envI: 0.46, interior: 0.4, tube: 0.75, screen: 0.85, shafts: 0.1, dust: 0.65 },
  { el: 56, sunColor: rgb(0xfff4e2), sunI: 3, hemiSky: rgb(0xbcd8ff), hemiGround: rgb(0x7a6b55), hemiI: 0.8, exposure: 0.72, turbidity: 4, rayleigh: 1.2, mie: 0.004, mieG: 0.8, envI: 0.5, interior: 0.45, tube: 0.9, screen: 0.85, shafts: 0.07, dust: 0.5 },
], FIELDS = Object.keys(KEYS[0]).filter(k => k !== 'el');
/** The dark sky (night.js, dusk): a quarter of an hour after sunset, and late at night. */
const AFTER = { haze: [0.125, 0.142, 0.227], glow: [0.758, 0.041, -0.151], band: [0.42, 0.14, 0.05], top: [0.03, 0.049, 0.137] }, LATE = { haze: [0.03, 0.037, 0.066], glow: [0, 0, 0], band: [0, 0, 0], top: [0.007, 0.011, 0.034] };

// ---- the sky of three.js (Sky.js) in numbers: what it shows in one direction, so that the haze under it always has its colours
const R0 = [5.804542996261093e-6, 1.3562911419845635e-5, 3.0265902468824876e-5], M0 = [1.8399918514433978e14, 2.7798023919660528e14, 4.0790479543861094e14];
/** up: sine of the height one looks at, c: cosine of the angle to the sun, s: sine of the height of the sun. */
export function skyAt(q, up, c, s) {
  const z = Math.acos(Math.max(0, up)), inv = 1 / (Math.cos(z) + 0.15 * (93.885 - z * 57.29578) ** -1.253), E = 1000 * Math.max(0, 1 - Math.exp(-(1.6110731556870734 - Math.acos(Math.max(-1, Math.min(1, s)))) / 1.5)), g = q.mieG, rp = 0.05968310365946075 * (1 + (c * 0.5 + 0.5) ** 2), mp = 0.07957747154594767 * (1 - g * g) / (1 - 2 * g * c + g * g) ** 1.5, w = Math.max(0, Math.min(1, (1 - s) ** 5));
  return R0.map((r, i) => { const br = r * q.rayleigh, bm = 0.434 * 0.2 * q.turbidity * 1e-17 * M0[i] * q.mie, F = Math.exp(-(br * 8400 * inv + bm * 1250 * inv)), k = E * (br * rp + bm * mp) / (br + bm), L = (k * (1 - F)) ** 1.5 * (1 + (Math.sqrt(k * F) - 1) * w); return ((L + 0.1 * F) * 0.04 + [0, 0.0003, 0.00075][i]) ** (1 / 2.4); });
}
/** Haze of that sky as haze.js wants it: the colour away from the sun, and what is added towards it (there with the share ((1 + cos) / 2)^4). */
function hazeOf(q, s) { const y = 0.035, h = Math.sqrt(1 - y * y), c = Math.sqrt(1 - s * s), away = skyAt(q, y, y * s - h * c, s), to = Math.min(0.94, y * s + h * c), near = skyAt(q, y, to, s), k = (0.5 + 0.5 * to) ** 4, k0 = (0.5 + 0.5 * (y * s - h * c)) ** 4, glow = near.map((v, i) => Math.max(0, v - away[i]) / Math.max(0.05, k - k0)); return { haze: away.map((v, i) => Math.max(0, v - glow[i] * k0)), glow }; }

/** By eye: what the haze had to be in the golden hour and in the early afternoon so that nobody sees where it ends and the sky begins, as shares of hazeOf(). */
const EYE = [13.3, 56].map((el, i) => { const q = { ...KEYS.find(k => k.el === el) }, h = hazeOf(q, Math.sin(el * Math.PI / 180)), want = [[[0.8, 0.76, 0.73], [1.5, 1.2, 0.95]], [[1.22, 1.46, 1.6], [0.7, 0.75, 0.72]]][i]; return want.map((w, j) => w.map((v, c) => v / (j ? h.glow : h.haze)[c])); });

/** Everything lighting.js, haze.js and night.js need for an hour. dark: 0 by day … 1 when the last light has gone from the ground, deep: 1 late at night, lamps / window: lamps and windows shine. */
export function look(hour) {
  const [el, az] = sunAt(0, hour - 12), s = Math.sin(el * Math.PI / 180); let i = 0; while (i < KEYS.length - 2 && el > KEYS[i + 1].el) i++; const a = KEYS[i], b = KEYS[i + 1], t = Math.max(0, Math.min(1, (el - a.el) / (b.el - a.el))), p = { hour, el, az, up: s };
  for (const k of FIELDS) p[k] = mix(a[k], b[k], t); const dark = p.dark = soft(1.6, -3, el), deep = p.deep = soft(-3.5, -14, el); p.night = {}; for (const k in AFTER) p.night[k] = mix(AFTER[k], LATE[k], deep);
  p.lamps = soft(1.2, -1.6, el); p.window = soft(2.2, -3, el); p.sign = 0.5 * p.window; p.pool = 2.4; p.shadow = soft(-0.4, 3, el); p.moon = soft(-6, -13, el);
  if (dark < 1) { const h = hazeOf(p, s), e = Math.max(0, Math.min(1, (el - 13.3) / 42.7)), f = (v, j) => v.map((q, c) => q * mix(EYE[0][j][c], EYE[1][j][c], e)); p.haze = mix(f(h.haze, 0), p.night.haze, dark); p.glow = mix(f(h.glow, 1), p.night.glow, dark); } else { p.haze = p.night.haze; p.glow = p.night.glow; } return p;
}
