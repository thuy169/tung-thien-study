// Keeps the rows of houses and garden walls that nobody surveyed exactly as they are when the map is baked again:
//   node tools/keep-rows.mjs <old client/data/region> <new bake> <folder to write> [cells whose rows shall come from the new bake, e.g. 0,-2]
// fill-houses.mjs draws these rows by lot, so that one changed street would reshuffle houses in districts far away. Here every cell gets its old rows back;
// only where something was built by hand they give way: a survey may say (export const ROWS, plan J of client/js/nt/plan.js)
//   cut:  outlines in which no house of a row may stand (its middle counts)
//   push: [{ line: [[u, v], …], by: metres, reach: metres, room: metres }] rows along a street that became wider move back by so much;
//         houses of the map itself lose the part of their front that is nearer than `room` to the middle of the street
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
import { ORIGIN, KX, KY, enToWorld } from '../client/js/geo.js'; import { J0 } from '../client/js/nt/plan.js'; import { unpackRow, packRow, rowRings } from '../client/js/rows.js';
const here = path.dirname(fileURLToPath(import.meta.url)), [O, N, T, ...take] = process.argv.slice(2), fresh = new Set(take), e0 = (J0.lon - ORIGIN.lon) * KX, n0 = (J0.lat - ORIGIN.lat) * KY, W = ([u, v]) => enToWorld(e0 + u, n0 - v), cut = [], push = [];
for (const f of fs.readdirSync(path.join(here, 'survey')).filter(f => f.endsWith('.mjs'))) { const { ROWS } = await import(pathToFileURL(path.join(here, 'survey', f)).href); for (const r of ROWS?.cut || []) cut.push(r.map(W)); for (const p of ROWS?.push || []) push.push({ ...p, line: p.line.map(W) }); }
const inPoly = (x, z, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const a = r[i], b = r[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
/** Away from the street by p.by, when the point stands along it. */
const back = ([x, z]) => { for (const p of push) { let best = null; for (let i = 1; i < p.line.length; i++) { const a = p.line[i - 1], b = p.line[i], dx = b[0] - a[0], dz = b[1] - a[1], L = dx * dx + dz * dz, t = ((x - a[0]) * dx + (z - a[1]) * dz) / L, c = Math.max(0, Math.min(1, t)), qx = a[0] + dx * c, qz = a[1] + dz * c, d = Math.hypot(x - qx, z - qz); if ((i > 1 || t > -0.02) && (i < p.line.length - 1 || t < 1.02) && (!best || d < best.d)) best = { d, qx, qz }; } if (best && best.d < p.reach && best.d > 0.5) return [x + (x - best.qx) / best.d * p.by, z + (z - best.qz) / best.d * p.by]; } return [x, z]; };
let cuts = 0, pushed = 0, short = 0;
const off = (x, z, l) => { let d = 1e9; for (let i = 1; i < l.length; i++) { const a = l[i - 1], b = l[i], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); d = Math.min(d, Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t)); } return d; };
function fronts(list) {
  for (const b of list) for (const p of push) {
    if (!p.room) continue; const r = b.r.map(q => [q[0] / 10, q[1] / 10]), d = r.map(q => off(q[0], q[1], p.line)); if (!d.some(q => q < p.room - 0.05)) continue; short++;
    b.r = r.map((q, i) => { if (d[i] >= p.room) return b.r[i]; const n = r.length, A = (i + 1) % n, B = (i + n - 1) % n, o = r[d[A] > d[B] ? A : B]; let t = 0; while (t < 0.5 && off(q[0] + (o[0] - q[0]) * t, q[1] + (o[1] - q[1]) * t, p.line) < p.room) t += 0.002; return [Math.round((q[0] + (o[0] - q[0]) * t) * 10), Math.round((q[1] + (o[1] - q[1]) * t) * 10)]; });
  }
}
function rows(list) {
  const out = []; for (const w of list) {
    const p0 = unpackRow(w.p), p = p0.map(back), g = w.g || 0, n = p.length - 1; if (p.some((q, i) => q !== p0[i] && Math.hypot(q[0] - p0[i][0], q[1] - p0[i][1]) > 0.01)) pushed++;
    const rings = rowRings(p, w.d, 0), gone = rings.map((r, i) => { if ((i === 0 && g & 1) || (i === n - 1 && g & 2)) return false; const m = r.reduce((s, q) => [s[0] + q[0] / 4, s[1] + q[1] / 4], [0, 0]); return cut.some(c => inPoly(m[0], m[1], c)); });
    if (!gone.some(Boolean)) { const k = packRow(p); out.push(JSON.stringify(k) === JSON.stringify(w.p) ? w : { ...w, p: k }); continue; }
    cuts += gone.filter(Boolean).length; let i = 0; while (i < n) { if (gone[i]) { i++; continue; } let j = i; while (j < n && !gone[j]) j++; const { g: _, ...q } = w, G = (i === 0 ? g & 1 : 0) | (j === n ? g & 2 : 0), real = j - i - (G & 1 ? 1 : 0) - (G & 2 ? 1 : 0); if (real > 0) out.push({ ...q, ...(G ? { g: G } : {}), p: packRow(p.slice(i, j + 1)) }); i = j; }
  } return out;
}
const walls = (list) => list.filter(w => { const p = unpackRow(w), m = p.reduce((s, q) => [s[0] + q[0] / p.length, s[1] + q[1] / p.length], [0, 0]); return !cut.some(c => inPoly(m[0], m[1], c)); });
const ch = {}; for (const f of fs.readdirSync(N).filter(f => /\.json$/.test(f))) {
  const o = fs.existsSync(O + '/' + f) ? fs.readFileSync(O + '/' + f, 'utf8') : null, t = fs.readFileSync(N + '/' + f, 'utf8'); if (!/^r_/.test(f) || !o) { fs.writeFileSync(T + '/' + f, t); continue; }
  const a = JSON.parse(o), n = JSON.parse(t); for (const k in n) if (a[k]) { if (n[k].buildings) fronts(n[k].buildings); if (!fresh.has(k)) for (const [q, fn] of [['fill', rows], ['wall', walls]]) { const l = a[k][q] && fn(a[k][q]); if (l?.length) n[k][q] = l; else delete n[k][q]; } for (const q of ['nr', 'nc', 'lw', 'gt', 'vt']) if (n[k][q] === undefined && a[k][q]) n[k][q] = a[k][q]; for (const q of new Set([...Object.keys(n[k]), ...Object.keys(a[k])])) if (JSON.stringify(a[k][q]) !== JSON.stringify(n[k][q])) (ch[k] ||= []).push(q); }
  // same content as before: the very same file (the order of the keys does not matter)
  const same = Object.keys(n).length === Object.keys(a).length && !Object.keys(n).some(k => ch[k]); fs.writeFileSync(T + '/' + f, same ? o : JSON.stringify(n));
}
console.log(`houses that made room: ${cuts}, rows moved back: ${pushed}, fronts shortened: ${short}`); console.log(Object.entries(ch).map(([k, l]) => k + ': ' + l.join(' ')).join('\n'));
