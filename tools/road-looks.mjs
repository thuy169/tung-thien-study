// How the streets look (pavement or verge, lanes and lines, trees, lamps, median, fences, land beside them): reads the plain list tools/road-looks.json and writes it into the map cells.
//   node tools/road-looks.mjs <client/data/region> [<list.json>]
// Last step of the map tools, needs nothing but the cells; running it again gives the same result (it first takes out what it wrote before). What the words mean: README, "Diện mạo đường phố".
// Every entry of the list is [what, looks]:
//   ["Phố Lê Lợi", { … }]                                        a whole street by its name
//   [{ "name": "Phố Cổng Ô", "at": [21.1417, 105.5118, 220] }, { … }]   only the part within 220 m of a spot (without "name": every street there of at least "min" metres width, 5 if missing)
//   [{ "name": "…", "area": [[lat, lon], …] }, { … }]              only the part inside an outline
//   ["fence", { "k": "site", "h": 2.2, "c": "#3f8088", "line": [[lat, lon], …] }]      a fence of its own
//   ["land", { "k": "scrub", "area": [[lat, lon], …] }]             a piece of land
//   ["plant", { "k": "co", "s": 1, "at": [[lat, lon], …] }]         single plants       ["lamp", { "k": "two", "h": 60, "at": [[lat, lon], …] }]   lamps; h = compass heading of the arm
//   [{ "name": "", "via": [[lat, lon], …] }, { … }]               streets WITHOUT a name: the shortest way along them through these spots (a street that is used only in part is cut there); "name": "" with "at" or
//                                                                 "area": all of them in there, with "wide": [from, to] only those that are so wide on the map, with "h" only those that run along this compass heading
//   ["camp", { "area": [[lat, lon], …] }]                           ground of the army: nothing is grown or planted there but grass and trees
// Streets without a name about which no entry gives a width: outside the town they are concrete lanes of 3.4 m (5 m where the map says 9 to 11), tracks far from any house are beaten earth. That is a rule taken
// from about thirty places that were looked at (Street View, 24/12/2026), no measurement of the single lane: đoán. Last of all it writes what the open land is used for (us, see client/js/landuse.js).
// Later entries go over earlier ones, word by word. A word for one side only: "pv@N", "tr@E" … (the side of the street that looks north, east, south, west) – in the cells it becomes [left, right].
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { lonLatToWorld, headingToYaw } from '../client/js/geo.js';
import { use, urban, SIDE, ROWS } from '../client/js/landuse.js';
import { unpackRow, rowRings } from '../client/js/rows.js';
import { LAKE, PLOT } from '../client/js/schoollake.js';
const D = process.argv[2], file = process.argv[3] || path.join(path.dirname(fileURLToPath(import.meta.url)), 'road-looks.json'); if (!D) { console.log('node tools/road-looks.mjs <client/data/region> [<list.json>]'); process.exit(1); }
const list = JSON.parse(fs.readFileSync(file, 'utf8')).filter(e => Array.isArray(e)), files = fs.readdirSync(D).filter(f => /^r_.*\.json$/.test(f)), was = files.map(f => fs.readFileSync(D + '/' + f, 'utf8')), tiles = was.map(t => JSON.parse(t)), C = JSON.parse(fs.readFileSync(D + '/index.json', 'utf8')).cell;
const cells = new Map(); for (const t of tiles) for (const k in t) cells.set(k, t[k]);
const PAIR = ['pv', 'vw', 'tr', 'td', 'ts', 'fc', 'fo', 'fh', 'fk', 'ld', 'lw'], WORDS = new Set([...PAIR, 'pr', 'to', 'ln', 'cl', 'ed', 'za', 'zb', 'sp', 'lp', 'ls', 'pw', 'md', 'mo', 'w', 'su']), OWN = ['fn', 'ld', 'lr', 'pl', 'lt', 'us'], W = ([a, b]) => lonLatToWorld(b, a), T = (v) => Math.round(v * 10);
const inPoly = (x, z, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const a = r[i], b = r[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
// as it was before the first run
const widths = new Map(); for (const c of cells.values()) { for (const n of OWN) delete c[n]; for (const r of c.roads) { delete r.sf; if (r.w0) { r.w = r.w0; delete r.w0; } } for (const q of c.nr || []) if (q[6]) { q[0] = q[6]; q.length = 6; } }

/** Cuts the streets where they cross the border of an area, so that every piece lies inside or outside; metres. */
const cut = (c, hit, inside) => {
  c.roads = c.roads.flatMap(r => {
    if (!hit(r)) return [r]; const out = []; let cur = [r.p[0]], was = null;
    for (let i = 1; i < r.p.length; i++) { const a = r.p[i - 1], b = r.p[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]) / 10, n = Math.max(1, Math.ceil(L)); for (let k = 0; k <= n; k++) { const p = [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n], now = inside(p[0] / 10, p[1] / 10); if (was !== null && now !== was) { const q = p.map(Math.round), far = (e) => Math.hypot(e[0] - q[0], e[1] - q[1]) > 30; if (far(cur[0]) && far(r.p.at(-1))) { cur.push(q); out.push(cur); cur = [q]; } } was = now; } if (Math.hypot(b[0] - cur.at(-1)[0], b[1] - cur.at(-1)[1]) > 0.5 || i < r.p.length - 1) cur.push(b); }
    if (cur.length > 1) out.push(cur); return out.map(p => ({ ...r, p, ...(r.sf ? { sf: structuredClone(r.sf) } : {}) }));
  });
};
const mid = (r) => { const i = r.p.length >> 1, a = r.p[i - 1], b = r.p[i]; return r.p.length > 2 ? [b[0] / 10, b[1] / 10] : [(a[0] + b[0]) / 20, (a[1] + b[1]) / 20]; };
/** Does a street run along this compass heading, more or less, forwards or backwards? */
const runs = (r, h) => { const a = r.p[0], b = r.p.at(-1), y = headingToYaw(h), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return Math.abs((b[0] - a[0]) * -Math.sin(y) + (b[1] - a[1]) * -Math.cos(y)) / l > 0.75; };
/** Which side looks to a compass direction: 1 right, 0 left. */
const side = (r, dir) => { const a = r.p[0], b = r.p.at(-1), dx = b[0] - a[0], dz = b[1] - a[1], y = headingToYaw({ N: 0, E: 90, S: 180, W: 270 }[dir]), v = [-Math.sin(y), -Math.cos(y)]; return -dz * v[0] + dx * v[1] > 0 ? 1 : 0; };
const near = (r, x, z) => { let best = 1e9; for (let i = 1; i < r.p.length; i++) { const a = r.p[i - 1], b = r.p[i], ex = b[0] - a[0], ez = b[1] - a[1], t = Math.max(0, Math.min(1, ((x * 10 - a[0]) * ex + (z * 10 - a[1]) * ez) / (ex * ex + ez * ez || 1))); best = Math.min(best, Math.hypot(x * 10 - a[0] - ex * t, z * 10 - a[1] - ez * t) / 10); } return best; };
/** The streets without a name along the shortest way through these spots, cut off where the way leaves them; streets with a name may be crossed but are not taken. → [set of streets, metres] */
function route(via) {
  const id = new Map(), V = [], E = [], node = (p) => { const i = Math.round(p[0] / 6), j = Math.round(p[1] / 6); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const n = id.get((i + a) * 1e6 + j + b); if (n !== undefined && Math.hypot(V[n][0] - p[0], V[n][1] - p[1]) <= 6) return n; } id.set(i * 1e6 + j, V.length); V.push(p); E.push([]); return V.length - 1; };
  for (const c of cells.values()) for (const r of c.roads) if (r.k === 'r') for (let i = 1; i < r.p.length; i++) { const a = node(r.p[i - 1]), b = node(r.p[i]), l = Math.hypot(r.p[i][0] - r.p[i - 1][0], r.p[i][1] - r.p[i - 1][1]) / 10; if (a === b) continue; const e = l * (r.n ? 5 : (r.w0 || r.w) >= 6.5 ? 1 : 3); E[a].push([b, e, r, i, l]); E[b].push([a, e, r, i, l]); }
  const used = new Map(), stop = via.map(q => { const [x, z] = W(q); let best = -1, bd = 1e12; V.forEach((p, i) => { if (!E[i].some(e => !e[2].n)) return; const d = (p[0] - x * 10) ** 2 + (p[1] - z * 10) ** 2; if (d < bd) { bd = d; best = i; } }); return best; }); let len = 0;
  for (let s = 1; s < stop.length; s++) {
    const D = new Map([[stop[s - 1], 0]]), from = new Map(), H = [[0, stop[s - 1]]], done = new Set(); while (H.length) {
      const [d, n] = H[0], last = H.pop(); if (H.length) { H[0] = last; for (let i = 0; ;) { let k = i, l = 2 * i + 1; if (l < H.length && H[l][0] < H[k][0]) k = l; if (l + 1 < H.length && H[l + 1][0] < H[k][0]) k = l + 1; if (k === i) break; [H[i], H[k]] = [H[k], H[i]]; i = k; } }
      if (n === stop[s]) break; if (done.has(n)) continue; done.add(n); for (const e of E[n]) { const v = d + e[1]; if (v < (D.get(e[0]) ?? 1e12)) { D.set(e[0], v); from.set(e[0], [n, e]); H.push([v, e[0]]); for (let i = H.length - 1; i && H[i][0] < H[(i - 1) >> 1][0]; i = (i - 1) >> 1) [H[i], H[(i - 1) >> 1]] = [H[(i - 1) >> 1], H[i]]; } }
    }
    for (let n = stop[s]; n !== stop[s - 1]; ) { const f = from.get(n); if (!f) { console.log('  !! no way to', via[s].join()); break; } const [, , r, i, l] = f[1]; if (!r.n) { if (!used.has(r)) used.set(r, new Set()); if (!used.get(r).has(i)) len += l; used.get(r).add(i); } n = f[0]; }
  }
  const out = new Set(); for (const c of cells.values()) if (c.roads.some(r => used.has(r))) c.roads = c.roads.flatMap(r => { const u = used.get(r); if (!u) return [r]; if (u.size === r.p.length - 1) { out.add(r); return [r]; } const q = []; for (let i = 1, a = 0; i < r.p.length; i++) if (i === r.p.length - 1 || u.has(i) !== u.has(i + 1)) { const e = { ...r, p: r.p.slice(a, i + 1), ...(r.sf ? { sf: structuredClone(r.sf) } : {}) }; if (u.has(i)) out.add(e); if (widths.has(r)) widths.set(e, widths.get(r)); q.push(e); a = i; } return q; }); return [out, len];
}
const camps = [], add = (x, z, k, v) => { const c = cells.get(Math.floor(x / C) + ',' + Math.floor(z / C)); if (c) (c[k] ||= []).push(v); return !!c; };

for (const [what, o] of list) {
  if (what === 'fence') {      // straight pieces, shared out among the cells
    const P = o.line.map(W); for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 30)), at = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; for (let k = 0; k < n; k++) add(...at((k + 0.5) / n), 'fn', [o.k, o.h || 0, o.c || 0, ...at(k / n).map(T), ...at((k + 1) / n).map(T)]); } continue;
  }
  if (what === 'land') {      // cut at the borders of the cells
    const P = o.area.map(W), F = (v) => Math.floor(v / C), X = P.map(p => p[0]), Z = P.map(p => p[1]); for (let i = F(Math.min(...X)); i <= F(Math.max(...X)); i++) for (let j = F(Math.min(...Z)); j <= F(Math.max(...Z)); j++) { let r = P; for (const [e, k, s] of [[0, i * C, 1], [0, (i + 1) * C, -1], [1, j * C, 1], [1, (j + 1) * C, -1]]) { const q = []; for (let n = 0; n < r.length; n++) { const a = r[n], b = r[(n + 1) % r.length], da = (a[e] - k) * s, db = (b[e] - k) * s; if (da >= 0) q.push(a); if ((da >= 0) !== (db >= 0)) { const t = da / (da - db); q.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } } r = q; } if (r.length > 2) add((i + 0.5) * C, (j + 0.5) * C, 'ld', [o.k, ...r.map(p => p.map(T))]); } continue;
  }
  if (what === 'camp') { camps.push(o.area.map(W)); continue; }
  if (what === 'plant') { for (const p of o.at) { const [x, z] = W(p); add(x, z, 'pl', [T(x), T(z), o.k, o.s || 1, o.y || 0]); } continue; }
  if (what === 'lamp') { const y = headingToYaw(o.h || 0), a = Math.atan2(-Math.cos(y), -Math.sin(y)); for (const p of o.at) { const [x, z] = W(p); add(x, z, 'lt', [T(x), T(z), +a.toFixed(3), o.k || 'one']); } continue; }
  const sel = typeof what === 'string' ? { name: what } : what; for (const k in o) if (!WORDS.has(k.split('@')[0]) || (k.includes('@') && !PAIR.includes(k.split('@')[0]))) throw new Error(`${sel.name || 'area'}: unknown word "${k}"`);
  const lone = sel.name === '', [way, far] = sel.via ? route(sel.via) : [null, 0]; if (way) console.log('unnamed, via', sel.via[0].join() + ':', Math.round(far), 'm of way', o.w ? 'now ' + o.w + ' m wide' : '');
  const hit = (r) => r.k === 'r' && (way ? way.has(r) : lone ? !r.n && (!sel.wide || ((r.w0 || r.w) >= sel.wide[0] && (r.w0 || r.w) <= sel.wide[1])) : sel.name ? r.n === sel.name : (r.w0 || r.w) >= (sel.min || 5)) && !(sel.x === 0 && r.x) && (sel.h === undefined || runs(r, sel.h)), P = sel.area?.map(W), c0 = sel.at && W(sel.at), inside = P ? (x, z) => inPoly(x, z, P) : c0 ? (x, z) => Math.hypot(x - c0[0], z - c0[1]) < sel.at[2] : null; let n = 0, len = 0;
  for (const [key, c] of cells) {
    if (c0) { const [i, j] = key.split(',').map(Number); if (Math.hypot(Math.max(i * C - c0[0], 0, c0[0] - (i + 1) * C), Math.max(j * C - c0[1], 0, c0[1] - (j + 1) * C)) > sel.at[2]) continue; } if (!c.roads.some(hit)) continue; if (inside) cut(c, hit, inside);
    for (const r of c.roads) {
      if (!hit(r) || (inside && !inside(...mid(r)))) continue; n++; for (let i = 1; i < r.p.length; i++) len += Math.hypot(r.p[i][0] - r.p[i - 1][0], r.p[i][1] - r.p[i - 1][1]) / 10; const s = r.sf ||= {};
      for (const k in o) {
        const [w, dir] = k.split('@'); let v = o[k]; if (w === 'w') { r.w0 ??= r.w; r.w = v; widths.set(r, v); continue; }
        if (w === 'sp' || w === 'zb') { if (!Array.isArray(v)) { s[w] = v; continue; } v = v.map(W).filter(p => near(r, ...p) < 9).map(p => p.map(T)); if (v.length) s[w] = (s[w] || []).concat(v); continue; }      // spots: they stay with the piece of street they lie on
        if (!dir) { s[w] = v; if (w === 'pv') delete s.pr; continue; } const old = s[w] ?? null, a = Array.isArray(old) ? [...old] : [old, (w === 'pv' && s.pr) || old]; a[side(r, dir)] = v; s[w] = a; delete s.pr;
      }
    }
  }
  if (!way) console.log(`${sel.name || (lone ? 'unnamed' : 'area')}: ${n} pieces, ${Math.round(len)} m`); if (!n) console.log('  !! no street found');
}
// ---- distance to the next house, on a grid of 5 m over the whole map (all houses, whoever put them there)
const KS = [...cells.keys()].map(k => k.split(',').map(Number)), G = 5, X0 = Math.min(...KS.map(k => k[0])) * C - 100, Z0 = Math.min(...KS.map(k => k[1])) * C - 100, NX = Math.ceil((Math.max(...KS.map(k => k[0])) + 1) * C + 100 - X0) / G | 0, NZ = Math.ceil((Math.max(...KS.map(k => k[1])) + 1) * C + 100 - Z0) / G | 0, DH = new Float32Array(NX * NZ).fill(999), NH = new Uint8Array(Math.ceil(NX / 4) * Math.ceil(NZ / 4)), NW = Math.ceil(NX / 4);
const homes = function* (c) { for (const b of c.buildings) yield b.r.map(p => [p[0] / 10, p[1] / 10]); for (const f of c.fill || []) yield* rowRings(unpackRow(f.p), f.d, f.g); };
for (const c of cells.values()) for (const r of homes(c)) { let mx = 0, mz = 0; r.forEach((a, i) => { const b = r[(i + 1) % r.length], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 4)); mx += a[0] / r.length; mz += a[1] / r.length; for (let k = 0; k < n; k++) DH[Math.floor((a[1] + (b[1] - a[1]) * k / n - Z0) / G) * NX + Math.floor((a[0] + (b[0] - a[0]) * k / n - X0) / G)] = 0; }); DH[Math.floor((mz - Z0) / G) * NX + Math.floor((mx - X0) / G)] = 0; const q = Math.floor((mz - Z0) / G / 4) * NW + Math.floor((mx - X0) / G / 4); if (NH[q] < 255) NH[q]++; }
{ const s = G * Math.SQRT2; for (let j = 1; j < NZ; j++) for (let i = 1; i < NX - 1; i++) { const o = j * NX + i; DH[o] = Math.min(DH[o], DH[o - 1] + G, DH[o - NX] + G, DH[o - NX - 1] + s, DH[o - NX + 1] + s); } for (let j = NZ - 2; j >= 0; j--) for (let i = NX - 2; i > 0; i--) { const o = j * NX + i; DH[o] = Math.min(DH[o], DH[o + 1] + G, DH[o + NX] + G, DH[o + NX + 1] + s, DH[o + NX - 1] + s); } }
const toHouse = (x, z) => { const i = Math.floor((x - X0) / G), j = Math.floor((z - Z0) / G); return i < 0 || j < 0 || i >= NX || j >= NZ ? 999 : DH[j * NX + i]; }, housesBy = (x, z) => { const i = Math.floor((x - X0) / G / 4), j = Math.floor((z - Z0) / G / 4); let n = 0; for (let a = -2; a < 3; a++) for (let b = -2; b < 3; b++) n += NH[(j + b) * NW + i + a] || 0; return n; };
// ---- streets without a name about which nothing was said (see above): their width and surface by rule
{ const T = { lane: [0, 0], wide: [0, 0], track: [0, 0] }; for (const c of cells.values()) for (const r of c.roads) {
  if (r.k !== 'r' || r.n || r.o || r.x || r.s || r.nv || r.w0) continue; const m = mid(r); if (urban(...m) || (c.zone || []).some(q => inPoly(m[0] * 10, m[1] * 10, q))) continue; let L = 0, near = 0, all = 0; for (let i = 1; i < r.p.length; i++) { const a = r.p[i - 1], b = r.p[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]) / 10, n = Math.max(1, Math.round(l / 15)); L += l; for (let k = 0; k < n; k++) { all++; if (toHouse((a[0] + (b[0] - a[0]) * (k + 0.5) / n) / 10, (a[1] + (b[1] - a[1]) * (k + 0.5) / n) / 10) < 25) near++; } }
  const go = (w, k) => { r.w0 = r.w; r.w = w; widths.set(r, w); T[k][0]++; T[k][1] += L; }; if (r.w === 5.5) go(3.4, 'lane'); else if (r.w === 9 || r.w === 11) { go(5, 'wide'); } else if (r.w === 3 && near < all * 0.25) { (r.sf ||= {}).su = 'earth'; T.track[0]++; T.track[1] += L; } }
  console.log('unnamed streets by rule:', Object.entries(T).map(([k, v]) => k + ' ' + v[0] + ' pieces, ' + (v[1] / 1000).toFixed(1) + ' km').join('; ')); }
// the land beside the streets (ld, lw), in pieces of about 10 × 15 m that go to the cell they lie in, which may be the neighbour of the street's own: [kind, corner …], the first edge along the street
const WIDE = { earth: [2.6, 1], asphalt: [2.6, 1], grass: [0.9, 0.45], none: [0.9, 0.45] };
for (const c of cells.values()) for (const r of c.roads) {
  if (!r.sf?.ld) continue; const s = r.sf, of = (v, j) => (Array.isArray(v) ? v[j] : v), P = r.p.map(p => [p[0] / 10, p[1] / 10]), N = P.map((q, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
  for (const j of r.o ? [1] : [0, 1]) {
    const kind = of(s.ld, j), deep = of(s.lw, j) || 14; if (!kind || kind === 'grass') continue; const pv = of(s.pv, j) ?? 'grass', vw = of(s.vw, j) || (WIDE[pv] ? WIDE[pv][r.w >= 7 ? 0 : 1] : 2.35), from = r.w / 2 + (kind === 'earth' ? vw * 0.8 : vw + 0.5), m = Math.max(1, Math.round(deep / 15)), g = j ? 1 : -1;
    for (let i = 1; i < P.length; i++) { const n = Math.max(1, Math.round(Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]) / 10)), at = (t, o) => [0, 1].map(e => P[i - 1][e] + (P[i][e] - P[i - 1][e]) * t + (N[i - 1][e] + (N[i][e] - N[i - 1][e]) * t) * o * g); for (let k = 0; k < n; k++) for (let d = 0; d < m; d++) { const o0 = from + deep * d / m, o1 = from + deep * (d + 1) / m, q = [at(k / n, o0), at((k + 1) / n, o0), at((k + 1) / n, o1), at(k / n, o1)]; add((q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2, 'lr', [kind, ...q.map(p => p.map(T))]); } }
  }
}
// the ends of a street that reach into the neighbour cell keep its width, too
{ const B = new Map(), K = (x, z) => Math.floor(x / 400) * 1e5 + Math.floor(z / 400); for (const [r, v] of widths) for (let i = 1; i < r.p.length; i++) { const a = r.p[i - 1], b = r.p[i]; for (let x = Math.floor(Math.min(a[0], b[0]) / 400); x <= Math.floor(Math.max(a[0], b[0]) / 400); x++) for (let z = Math.floor(Math.min(a[1], b[1]) / 400); z <= Math.floor(Math.max(a[1], b[1]) / 400); z++) { const k = x * 1e5 + z; if (!B.has(k)) B.set(k, []); B.get(k).push([a, b, v]); } }
  for (const c of cells.values()) for (const q of c.nr || []) { const m = [(q[2] + q[4]) / 2, (q[3] + q[5]) / 2], ux = q[4] - q[2], uz = q[5] - q[3], l = Math.hypot(ux, uz); let v = null; for (let a = -1; a < 2 && !v; a++) for (let b = -1; b < 2 && !v; b++) for (const [p, e, w] of B.get(K(m[0] + a * 4, m[1] + b * 4)) || []) { const dx = e[0] - p[0], dz = e[1] - p[1]; if (Math.abs(dx * ux + dz * uz) > 0.995 * Math.hypot(dx, dz) * l && near({ p: [p, e] }, m[0] / 10, m[1] / 10) < 0.3) { v = w; break; } } if (v) { q[6] = q[0]; q[0] = Math.round(v * 10); } } }
// ---- what the open land is used for (us, client/js/landuse.js): a guess from the map, square by square
{ const relief = JSON.parse(fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'client', 'data', 'relief.json'), 'utf8')), at = (i, j) => relief.grid[Math.max(0, Math.min(relief.n - 1, j)) * relief.n + Math.max(0, Math.min(relief.n - 1, i))], mean = (i, j, k) => { let s = 0; for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) s += at(i + a, j + b); return s / (2 * k + 1) ** 2; }, highs = new Map(), high = (x, z) => { const i = Math.round((x - relief.x0) / relief.step), j = Math.round((z - relief.z0) / relief.step), k = i + ',' + j; if (!highs.has(k)) { const h = mean(i, j, 1); highs.set(k, h > 22 && h > mean(i, j, 6) + 4.5); } return highs.get(k); }, N = {};
  for (const [key, c] of cells) {
    const [i, j] = key.split(',').map(Number), hard = [...(c.water || []), ...(c.pond || []), ...(c.plaza || []), ...(c.bare || []), ...(c.lm || []).flatMap(l => l[7] || []), ...c.green.filter(g => g.k !== 'f').map(g => g.r), ...[LAKE, PLOT].map(r => r.map(p => p.map(T)))], F = c.green.filter(g => g.k === 'f').map(g => g.r); let s = '';
    for (let b = 0; b < ROWS; b++) for (let a = 0; a < ROWS; a++) { const x = i * C + (a + 0.5) * SIDE, z = j * C + (b + 0.5) * SIDE, X = x * 10, Z = z * 10; const old = (c.vt || []).some(v => Math.hypot(v[0] - X, v[1] - Z) < 140); s += old || hard.some(r => r.length > 2 && inPoly(X, Z, r)) ? '.' : use(x, z, { d: toHouse(x, z), n: housesBy(x, z), field: F.some(r => inPoly(X, Z, r)), camp: camps.some(r => inPoly(x, z, r)), high: high(x, z) }); }
    for (const k of s) N[k] = (N[k] || 0) + 1; if (/[^.]/.test(s)) c.us = s;
  }
  console.log('open land, km2 (guessed):', Object.entries(N).map(([k, v]) => k + ' ' + (v * SIDE * SIDE / 1e6).toFixed(1)).join(', ')); }
let nF = 0; files.forEach((f, i) => { const t = JSON.stringify(tiles[i]); if (t !== was[i]) { fs.writeFileSync(D + '/' + f, t); nF++; } }); console.log(nF + ' of ' + files.length + ' files changed');
