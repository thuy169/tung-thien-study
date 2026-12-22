// Keeps every house off the streets in the baked map tiles (run after bake-region.mjs; running it twice changes nothing more):
//   node tools/clear-roads.mjs <client/data/region>
// Lane widths in OpenStreetMap are mostly missing, so bake-region gives them a default. Here each lane is first narrowed to the gap
// its houses really leave (never under 3.5 m); a house that still reaches into a street is cut back to the kerb, and dropped only
// when almost nothing would be left. Service lanes drawn through a large building stop at its walls.
import fs from 'node:fs';
const D = process.argv[2], files = fs.readdirSync(D).filter(f => /^r_.*\.json$/.test(f)), tiles = files.map(f => JSON.parse(fs.readFileSync(D + '/' + f, 'utf8')));
const roads = [], B = [];
for (const t of tiles) for (const k in t) { for (const r of t[k].roads) { r.q = r.p.map(p => [p[0] / 10, p[1] / 10]); roads.push(r); } for (const b of t[k].buildings) { b.q = b.r.map((p, i) => [p[0] / 10, p[1] / 10, b.f[i]]); b.A0 = b.a0 || 0; B.push(b); } }
const area = (r) => { let a = 0; for (let i = 0; i < r.length; i++) { const p = r[i], n = r[(i + 1) % r.length]; a += p[0] * n[1] - n[0] * p[1]; } return Math.abs(a / 2); };
const inPoly = (x, z, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const a = r[i], b = r[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
/** Part of the ring on the side of the line where (p - o)·n >= 0; the new edge gets the front flag fl. */
const clip = (r, ox, oz, nx, nz, fl = '0') => {
  const o = [];
  for (let i = 0; i < r.length; i++) {
    const a = r[i], b = r[(i + 1) % r.length], da = (a[0] - ox) * nx + (a[1] - oz) * nz, db = (b[0] - ox) * nx + (b[1] - oz) * nz;
    if (da >= 0) o.push(a);
    if ((da >= 0) !== (db >= 0)) { const t = da / (da - db); o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, da >= 0 ? fl : a[2]]); }
  }
  return o.filter((p, i) => { const n = o[(i + 1) % o.length]; return Math.hypot(n[0] - p[0], n[1] - p[1]) > 0.12; });
};
const overlap = (r, a, b, h) => {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.05) return 0; const dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L;
  let q = r; for (const c of [[a[0], a[1], dx, dz], [b[0], b[1], -dx, -dz], [a[0] - dz * h, a[1] + dx * h, dz, -dx], [a[0] + dz * h, a[1] - dx * h, -dz, dx]]) { q = clip(q, ...c); if (q.length < 3) return 0; }
  return area(q);
};
const g = 20, G = new Map();
B.forEach((b, i) => { b.A0 = area(b.q); const xs = b.q.map(p => p[0]), zs = b.q.map(p => p[1]); for (let x = Math.floor(Math.min(...xs) / g); x <= Math.floor(Math.max(...xs) / g); x++) for (let z = Math.floor(Math.min(...zs) / g); z <= Math.floor(Math.max(...zs) / g); z++) { const k = x + ',' + z; if (!G.has(k)) G.set(k, []); G.get(k).push(i); } });
const near = (a, b, h) => { const s = new Set(); for (let x = Math.floor((Math.min(a[0], b[0]) - h) / g); x <= Math.floor((Math.max(a[0], b[0]) + h) / g); x++) for (let z = Math.floor((Math.min(a[1], b[1]) - h) / g); z <= Math.floor((Math.max(a[1], b[1]) + h) / g); z++) for (const i of G.get(x + ',' + z) || []) s.add(i); return s; };
const inHouse = (x, z, big = 0) => (G.get(Math.floor(x / g) + ',' + Math.floor(z / g)) || []).some(i => B[i].A0 > big && inPoly(x, z, B[i].q));

// 1) service lanes and paths through large buildings
let cutLanes = 0;
for (const t of tiles) for (const k in t) {
  const out = [];
  for (const r of t[k].roads) {
    if (r.w > 3.6) { out.push(r); continue; }
    const pts = []; for (let i = 0; i < r.q.length - 1; i++) { const a = r.q[i], b = r.q[i + 1], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]))); for (let s = 0; s < n; s++) pts.push([a[0] + (b[0] - a[0]) * s / n, a[1] + (b[1] - a[1]) * s / n, s === 0]); } pts.push([...r.q.at(-1), true]);
    const ins = pts.map(p => inHouse(p[0], p[1], 300)); if (!ins.includes(true)) { out.push(r); continue; }
    cutLanes++; let run = [];
    const flush = () => { if (run.length > 2) { const q = run.filter((p, i) => p[2] || i === 0 || i === run.length - 1).map(p => [p[0], p[1]]); out.push({ ...r, q, p: q.map(p => [Math.round(p[0] * 10), Math.round(p[1] * 10)]) }); } run = []; };
    pts.forEach((p, i) => ins[i] ? flush() : run.push(p)); flush();
  }
  t[k].roads = out;
}
const R = []; for (const t of tiles) for (const k in t) R.push(...t[k].roads);

// 2) lanes take the width their houses leave
let narrowed = 0;
for (const r of R) {
  if (r.k !== 'r' || r.w > 6.5 || r.w <= 3.5) continue;
  const free = [], H = r.w / 2 + 0.4;
  for (let i = 0; i < r.q.length - 1; i++) {
    const a = r.q[i], b = r.q[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.5) continue; const dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L;
    for (let s = 1; s < L; s += 2) { const x = a[0] + dx * s, z = a[1] + dz * s; if (inHouse(x, z)) continue; let h = H; for (const sd of [1, -1]) for (let o = 0.2; o < h; o += 0.2) if (inHouse(x - dz * o * sd, z + dx * o * sd)) { h = o; break; } free.push(h); }
  }
  if (free.length < 3) continue; free.sort((p, q) => p - q);
  const w = Math.max(3.5, Math.min(r.w, Math.floor((2 * free[Math.floor(free.length * 0.06)] - 0.6) * 2) / 2));
  if (w < r.w) { r.w = w; narrowed++; }
}

// 3) houses are cut back to the kerb
const cut = new Set(), gone = new Set(), named = [];
for (let pass = 0; pass < 4; pass++) {
  let n = 0;
  for (const r of R) for (let i = 0; i < r.q.length - 1; i++) {
    const a = r.q[i], b = r.q[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.05) continue;
    const dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L, h = r.w / 2 + (r.k !== 'r' ? 0.05 : r.w >= 8 ? 0.7 : 0.25);
    for (const j of near(a, b, h)) {
      if (gone.has(j)) continue; const o = B[j]; if (overlap(o.q, a, b, h) < 0.05) continue;
      const fl = r.k === 'r' && r.w >= 5 ? '2' : '3', A = clip(o.q, a[0] - dz * (h + 0.05), a[1] + dx * (h + 0.05), -dz, dx, fl), C = clip(o.q, a[0] + dz * (h + 0.05), a[1] - dx * (h + 0.05), dz, -dx, fl);
      const aA = A.length > 2 ? area(A) : 0, aC = C.length > 2 ? area(C) : 0, q = aA > aC ? A : C, best = Math.max(aA, aC);
      let per = 0; for (let u = 0; u < q.length; u++) per += Math.hypot(q[(u + 1) % q.length][0] - q[u][0], q[(u + 1) % q.length][1] - q[u][1]);
      n++;
      if (best < 12 || best < o.A0 * 0.3 || best / per < 0.6) { gone.add(j); if (o.n || o.k) named.push((o.n || o.k)); continue; }
      o.q = q; cut.add(j);
    }
  }
  console.log('pass', pass + 1, 'cuts', n); if (!n) break;
}
const dead = new Set([...gone].map(j => B[j]));
const hasFront = (b) => { if (!/[23]/.test(b.f)) { let bi = 0, bl = 0; b.q.forEach((p, i) => { const n = b.q[(i + 1) % b.q.length], l = Math.hypot(n[0] - p[0], n[1] - p[1]); if (b.f[i] === '1' && l > bl) { bl = l; bi = i; } }); if (bl) b.f = b.f.slice(0, bi) + '3' + b.f.slice(bi + 1); } };
B.forEach((b, j) => { if (cut.has(j) && !gone.has(j)) { b.r = b.q.map(p => [Math.round(p[0] * 10), Math.round(p[1] * 10)]); b.f = b.q.map(p => p[2]).join(''); hasFront(b); } });
for (const t of tiles) for (const k in t) { t[k].buildings = t[k].buildings.filter(b => !dead.has(b)); for (const b of t[k].buildings) { delete b.q; delete b.A0; } for (const r of t[k].roads) delete r.q; }
files.forEach((f, i) => fs.writeFileSync(D + '/' + f, JSON.stringify(tiles[i])));
console.log(`lanes narrowed ${narrowed}, lanes stopped at buildings ${cutLanes}, houses cut back ${[...cut].filter(j => !gone.has(j)).length}, houses removed ${gone.size}`, named.length ? 'removed with a name/kind: ' + named.join('; ') : '');
const ws = {}; for (const r of R) ws[r.w] = (ws[r.w] || 0) + 1; console.log(JSON.stringify(ws));