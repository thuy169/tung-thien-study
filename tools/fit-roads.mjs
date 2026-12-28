// node tools/fit-roads.mjs <region>   last step, after road-looks.mjs: no house on a street
// The width of a street profile was measured at one place and then used for the whole street. Where houses stand closer than that, the piece of the street in
// this cell is made as narrow as the houses need (never under 3 m); a guessed house (o) that still touches a street, or stands in water or in another house, is made smaller, and left out when nothing sensible remains.
import fs from 'node:fs';
const D = process.argv[2] + '/', files = fs.readdirSync(D).filter(f => /^r_.*\.json$/.test(f)), data = new Map(files.map(f => [f, JSON.parse(fs.readFileSync(D + f, 'utf8'))])), S = 30, MIN = 3;
const m = p => [p[0] / 10, p[1] / 10], bb = r => { const X = r.map(p => p[0]), Z = r.map(p => p[1]); return [Math.min(...X), Math.max(...X), Math.min(...Z), Math.max(...Z)]; };
const add = (M, [x0, x1, z0, z1], g, v) => { for (let x = Math.floor((x0 - g) / S); x <= Math.floor((x1 + g) / S); x++) for (let z = Math.floor((z0 - g) / S); z <= Math.floor((z1 + g) / S); z++) { const k = x + ',' + z, l = M.get(k); l ? l.push(v) : M.set(k, [v]); } }, at = (M, x, z) => M.get(Math.floor(x / S) + ',' + Math.floor(z / S)) || [];
const inP = (x, z, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const a = r[i], b = r[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
const edge = r => r.flatMap((p, i) => { const q = r[(i + 1) % r.length]; return [0, 0.25, 0.5, 0.75].map(t => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); }), far = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); };
const R = new Map(), W = new Map(), H = new Map(), all = [];
for (const f of files) for (const c of Object.values(data.get(f))) {
  for (const r of c.roads) if (r.k === 'r') for (let i = 1; i < r.p.length; i++) { const a = m(r.p[i - 1]), b = m(r.p[i]); add(R, bb([a, b]), r.w / 2 + 1, [a, b, r]); }
  for (const w of c.water) { const r = w.map(m); add(W, bb(r), 0, r); }
  for (const h of c.buildings) { const o = { r: h.r.map(m), h, c }; all.push(o); add(H, bb(o.r), 0, o); }
}
const CUT = 0.12, changed = new Map(); let gone = 0, small = 0;
for (const { r, h } of all) if (!h.o && !h.sv) for (const p of edge(r)) for (const [a, b, q] of at(R, ...p)) { const d = far(...p, a, b); if (d < q.w / 2 - CUT) { if (!changed.has(q)) changed.set(q, q.w); q.w = Math.min(q.w, Math.max(MIN, Math.floor((d + CUT) * 20) / 10)); } }
// the same for what the neighbouring cells know of these streets (nr: [width in 0.1 m, …, x, z, x, z, width before])
const seg = new Map(); for (const [q, w] of changed) { q.w0 ??= w; for (let i = 1; i < q.p.length; i++) add(seg, bb([m(q.p[i - 1]), m(q.p[i])]), 1, [m(q.p[i - 1]), m(q.p[i]), q.w]); }
for (const f of files) for (const c of Object.values(data.get(f))) for (const q of c.nr || []) { const x = (q[2] + q[4]) / 20, z = (q[3] + q[5]) / 20, ux = q[4] - q[2], uz = q[5] - q[3], l = Math.hypot(ux, uz); for (const [a, b, w] of at(seg, x, z)) { const dx = b[0] - a[0], dz = b[1] - a[1]; if (far(x, z, a, b) < 0.3 && Math.abs(dx * ux + dz * uz) > 0.995 * Math.hypot(dx, dz) * l && q[0] > w * 10) { q[6] ??= q[0]; q[0] = Math.round(w * 10); } } }
const bad = (r, me) => { const P = edge(r), c = r.reduce((a, p) => [a[0] + p[0] / r.length, a[1] + p[1] / r.length], [0, 0]); return at(W, ...c).some(w => inP(...c, w)) ? 2 : P.some(p => at(R, ...p).some(([a, b, q]) => far(...p, a, b) < q.w / 2 - CUT)) || P.some(p => at(H, ...p).some(o => o !== me && !o.gone && inP(...p, o.r) && inP(p[0] + (c[0] - p[0]) * 0.06, p[1] + (c[1] - p[1]) * 0.06, o.r))) ? 1 : 0; };
for (const o of all) if (o.h.o) {
  let k = bad(o.r, o); if (!k) continue; const c = o.r.reduce((a, p) => [a[0] + p[0] / o.r.length, a[1] + p[1] / o.r.length], [0, 0]); let ok = false;
  if (k === 1) for (const t of [0.92, 0.84, 0.76, 0.68]) { const r = o.r.map(p => [c[0] + (p[0] - c[0]) * t, c[1] + (p[1] - c[1]) * t]); if (!bad(r, o)) { o.r = r; o.h.r = r.map(p => p.map(v => Math.round(v * 10))); ok = true; small++; break; } }
  if (!ok) { o.gone = true; o.c.buildings = o.c.buildings.filter(h => h !== o.h); gone++; }
}
// Street lamps stored with the map stand along the old middle of a street: those on the carriageway, or within half a metre of it, go once a survey has moved the street.
let lampsGone = 0; { const seg = new Map(), K = (x, z) => Math.floor(x / 500) + ',' + Math.floor(z / 500), C = [...data.values()].flatMap(t => Object.values(t));
  for (const c of C) for (const r of c.roads || []) for (let i = 1; i < r.p.length; i++) { const p = r.p[i - 1], q = r.p[i], n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 400) || 1; for (let k = 0; k <= n; k++) { const key = K(p[0] + (q[0] - p[0]) * k / n, p[1] + (q[1] - p[1]) * k / n); (seg.get(key) || seg.set(key, new Set()).get(key)).add([p, q, r.w]); } }
  const on = ([x, z]) => { for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const [p, q, w] of seg.get(K(x + i * 500, z + j * 500)) || []) { const dx = q[0] - p[0], dz = q[1] - p[1], k = Math.max(0, Math.min(1, ((x - p[0]) * dx + (z - p[1]) * dz) / (dx * dx + dz * dz || 1))); if (Math.hypot(p[0] + dx * k - x, p[1] + dz * k - z) / 10 < w / 2 + 0.5) return true; } return false; };
  for (const c of C) if (c.lp) { const n = c.lp.length; c.lp = c.lp.filter(q => !on(q)); lampsGone += n - c.lp.length; } }
console.log('street lamps on a carriageway left out', lampsGone);
for (const f of files) fs.writeFileSync(D + f, JSON.stringify(data.get(f)));
const names = {}; for (const [q, w] of changed) { const n = q.n || 'không tên', v = names[n] ||= [w, q.w, 0]; v[1] = Math.min(v[1], q.w); v[2]++; }
console.log('streets made narrower', changed.size, Object.entries(names).map(([n, [a, b, k]]) => `${n} ${a}→${b} (${k})`).join(', ')); console.log('guessed houses made smaller', small, 'left out', gone);
