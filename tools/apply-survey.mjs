// Puts streets that were surveyed by eye (tools/survey/*.mjs) into the map data; run after clear-roads.mjs and before fill-houses.mjs:
//   node tools/apply-survey.mjs <client/data/region>
// Adds to the cells: buildings with sv: 1 (houses missing in the map data), a: how a house looks (see town.js), box, pave, slab, clear, tree, palm, pp (poles and wires at given places),
// zone (nothing invented in there) and nt (streets that bring their own trees). Running it twice gives the same result.
import fs from 'node:fs';
import path from 'node:path';
import { ORIGIN, NORTH, KX as kx, KY as ky, enToWorld } from '../client/js/geo.js';
import { fileURLToPath, pathToFileURL } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), D = process.argv[2], CELL = 300, LATE = /\b[yz]\d{3}\b/, late = [];   // late: looks for houses that only real-houses.mjs adds (satellite outlines), put on by dung/muon.mjs
const files = fs.readdirSync(D).filter(f => /^r_.*\.json$/.test(f)), tiles = files.map(f => JSON.parse(fs.readFileSync(D + '/' + f, 'utf8'))), ix = JSON.parse(fs.readFileSync(D + '/index.json', 'utf8'));
const cells = new Map(); for (const t of tiles) for (const k in t) { const c = t[k]; cells.set(k, c); if (c.med) c.med = c.med.filter(r => !r.sv); c.buildings = c.buildings.filter(b => !b.sv); for (const b of c.buildings) { delete b.a; delete b.ov; } for (const n of ['sw', 'sg', 'box', 'pave', 'slab', 'clear', 'tree', 'palm', 'zone', 'nt', 'lm', 'pond', 'bare', 'pp']) delete c[n]; c.roads = c.roads.filter(r => !r.x); for (const r of c.roads) delete r.pv; }
if (ix.water0) ix.water.length = ix.water0;
const LAT0 = ORIGIN.lat, LON0 = ORIGIN.lon, C = Math.cos(NORTH), S = Math.sin(NORTH), [OX, OZ] = enToWorld(0, 0);
const T = (v) => Math.round(v * 10), area = (r) => r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0);
// letters of a house, [s0, s1, storeys, wall, roof, ground, upper, sign, awning, guessed?, {more}] (client/js/housebits.js draws them; what is new since 2026 is in the second half of each list)
//   roof    f flat, t tiles, m sheet metal, r red sheet on posts over a flat roof | a tiles whose slope looks at the street, g tiles whose gable does, h hipped tiles, b fibro-cement, c sheet
//           (slope to the street), k steep sheet (gable to the street), l one slope of sheet rising away from the street
//   ground  o open shop, g glass shop, x roller shutter, d house door | n bare wall, a folding iron door with X bars, c closed iron gate, v arched doors, w folding wooden doors, h home of one storey, s sheet-metal shed,
//           e open and empty (garage, workshop: a dark room 3 m deep), f folding door of ribbed sheet, p steel door of four leaves with panes, u shutter half up, scooters behind it
//   upper   b balcony doors, w windows, s shutters, n nothing, o office windows | g glass wall, G glass wall under a big arch, c neo-classical, p alu panels, m sheet metal, k bare brick, f old French, q old plaster,
//           l slats across the front, x breeze blocks; s with a colour: shutters of that colour
//           several letters = storey after storey from the second up, the last one goes on
//   roof, ground and upper may be [letter, colour]: of the roof, of the door or sheet, of the frame, arch, trim or panels
//   sign    number in SIGNS or its words, or [sign, height | 'full' | 'v' | 'vl' | 'top' (letters standing on the roof), ground, letters, lower edge, from, to]; a list of such lists = several boards
//   awning  colour, or ['s', colour, depth] striped canopy, ['p', colour, depth] porch of sheet on posts
//   {more}  ac: 2 air conditioners, tank / solar / hut: 1 or 0, back: metres behind the building line (a yard with wall and gate), side: free metres left and right, fence: 'w' | 'b' | 'r' or [kind, colour, height],
//           gate: colour (0 none), gateRoof: 1, trees: number or ['cau', …], flank: 'p' painted, 'b' bricks, 'c' blocks, 's' sheet, 'n' painted without windows, 'w' with windows, or [kind, colour],
  //           rail: railing of the balconies, 'bars' | 'art' | 'flat' | 'posts' | 'glass' | 'spear' | 'wall' or [kind, colour]; top: the same along the edge of a flat roof (with roof r: a roofed terrace),
  //           bal: ['r' round | 's' straight, depth, from, to], pots: number of plants on balconies and roof, vine: storey from whose floor flowers hang, low: colour of the ground floor, h: [height of the ground floor, of a storey],
  //           gab: [colour of the gable or 0, number of gables side by side] (roof g), room: what is seen in an open shop (market, eatery, garage, clothes, salon, clinic, desk, bakery, gadgets, flowers, laundry, cafe, goods),
  //           old: a house of the old village (client/js/village.js) instead of one of the town: 'ong' laterite | 'gach' bare brick | 'wash' plaster in the colour of the wall, or [that, {h: height of the wall, slope: 0.62 rise per half depth,
//                porch: 0 none | 1 where there is room, door: 1 plank door towards the street or a colour, win: number of small windows towards the street}]; one storey; roof t = tiles, m = sheet, with a colour if you like
//           ad: [[lower edge, height, colour, from, to], …] boards or tarpaulins without words
const G = { o: 4, g: 5, x: 6, d: 7, n: 0, a: 30, c: 31, v: 32, w: 33, h: 34, s: 35, e: 36, f: 37, p: 38, u: 39 }, U = { b: 3, w: 1, s: 2, n: 0, o: 10, g: 30, c: 31, p: 32, m: 33, k: 34, f: 35, q: 36, G: 37, l: 38, x: 39 }, ROOF = 'ftmraghbckl';
const SIGNS = [...fs.readFileSync(path.join(here, '../client/js/townkit.js'), 'utf8').split('export const SIGNS =')[1].split('export const')[0].matchAll(/\['([^']+)', '#/g)].map(m => m[1]), signNo = (n) => { if (typeof n !== 'string') { if (n >= SIGNS.length) throw new Error('no sign number ' + n); return n; } const i = SIGNS.indexOf(n); if (i < 0) throw new Error('no such sign: ' + n); return i; };
// {more} of a house: every other name is a slip of the pen and stops the run; values nobody knows are only named in the output
const MORE = new Set(['ac', 'tank', 'solar', 'hut', 'back', 'side', 'fence', 'gate', 'gateRoof', 'trees', 'flank', 'rail', 'top', 'bal', 'pots', 'vine', 'low', 'h', 'gab', 'room', 'ad', 'old']), RAILS = ['bars', 'art', 'flat', 'posts', 'glass', 'spear', 'wall'];
const VALUES = { flank: ['p', 'b', 'c', 's', 'n', 'w'], rail: RAILS, top: RAILS, bal: ['r', 's'], fence: ['w', 'b', 'r'], room: ['market', 'eatery', 'garage', 'clothes', 'salon', 'clinic', 'desk', 'bakery', 'gadgets', 'flowers', 'laundry', 'cafe', 'goods'] };
const known = (o, where) => { for (const k in o) { if (!MORE.has(k)) throw new Error('unknown option "' + k + '" of a house in ' + where()); const v = [].concat(o[k])[0]; if (VALUES[k] && !VALUES[k].includes(v)) console.log('  !! unknown value ' + JSON.stringify(v) + ' of option ' + k + ', it does nothing: ' + where()); } };
// 5th value of a row in V.med / V.strips, {shut: 1} never open, {open: 1} a real opening (only asphalt), {head: 'no' | 'right' | 1 | 0 or [at from, at to]} what stands on its two ends:
// 'no' = no entry over a blue arrow, 'right' = the blue arrow, 1 = an end without a board (as when head is missing), 0 = no end, the strip goes on there. → k, x, a, z of the pieces (client/js/streetbits.js, medians)
const HEADS = [0, 1, 'no', 'right'], flags = (o) => { if (!o) return {}; for (const k in o) if (!['shut', 'open', 'head'].includes(k)) throw new Error('unknown word "' + k + '" for a strip'); return o.open ? { x: 1 } : o.shut ? { k: 1 } : {}; };
const tips = (list, o) => { if (!o || o.open || !list.length) return; const [a, z] = Array.isArray(o.head) ? o.head : [o.head ?? 1, o.head ?? 1]; if (![a, z].every(v => HEADS.includes(v))) throw new Error('unknown head of a strip: ' + JSON.stringify(o.head)); if (a) list[0].a = a; if (z) list.at(-1).z = z; };
/** A part of a strip that was cut: the marks of its ends stay only where it still has that end. */
const part = (r, p) => { const q = { ...r, p: [...p] }, same = (a, b) => a[0] === b[0] && a[1] === b[1]; if (q.a && !same(p[0], r.p[0])) delete q.a; if (q.z && !same(p.at(-1), r.p.at(-1))) delete q.z; return q; };
// the part of a polygon inside one cell (cut at the four borders)
const clip = (r, x0, x1, z0, z1) => { for (const [i, k, s] of [[0, x0, 1], [0, x1, -1], [1, z0, 1], [1, z1, -1]]) { const o = []; for (let j = 0; j < r.length; j++) { const a = r[j], b = r[(j + 1) % r.length], da = (a[i] - k) * s, db = (b[i] - k) * s; if (da >= 0) o.push(a); if ((da >= 0) !== (db >= 0)) { const t = da / (da - db); o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } } r = o; } return r; };
// a street that bends: V.line = its middle as [lat, lon]; s = metres along it, e = metres to the side (+ = left of the way it runs)
const bent = (line) => {
  const L = line.map(([a, b]) => { const e = (b - LON0) * kx, n = (a - LAT0) * ky; return [C * e - S * n + OX, -S * e - C * n + OZ]; }), seg = []; let s0 = 0;
  for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); seg.push({ a, l, dx: (b[0] - a[0]) / l, dz: (b[1] - a[1]) / l, s0 }); s0 += l; }
  const at = (s) => seg.find(g => s <= g.s0 + g.l) || seg[seg.length - 1];
  return {
    P: (s, e, g = at(s)) => [g.a[0] + g.dx * (s - g.s0) + g.dz * e, g.a[1] + g.dz * (s - g.s0) - g.dx * e], at,
    back: (x, z) => { let r = null; for (const g of seg) { const t = Math.max(0, Math.min(g.l, (x - g.a[0]) * g.dx + (z - g.a[1]) * g.dz)), qx = g.a[0] + g.dx * t, qz = g.a[1] + g.dz * t, d = Math.hypot(x - qx, z - qz); if (!r || d < r.d) r = { d, q: [g.s0 + t, d * Math.sign((x - qx) * g.dz - (z - qz) * g.dx)] }; } return r.q; },
  };
};
const inPoly = (x, z, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const a = r[i], b = r[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
for (const file of fs.readdirSync(path.join(here, 'survey')).filter(f => f.endsWith('.mjs'))) {
  const V = (await import(pathToFileURL(path.join(here, 'survey', file)).href)).default;
  // places with a building of their own (client/js/landmarks.js): lm = [kind, x, z, ux, uz, vx, vz, footprints]
  if (V.land) {
    for (const l of V.land) {
      const g = (e, n) => [C * e - S * n, -S * e - C * n], o0 = g((l.at[1] - LON0) * kx + l.at[2], (l.at[0] - LAT0) * ky + l.at[3]), o = [o0[0] + OX, o0[1] + OZ], dir = (d) => { const q = g(...d), m = Math.hypot(...q); return [q[0] / m, q[1] / m]; }, u = dir(l.u), v = dir(l.v);
      const Q = ([a, b]) => [o[0] + u[0] * a + v[0] * b, o[1] + u[1] * a + v[1] * b], A = l.area.map(Q), xs = A.map(p => p[0]), zs = A.map(p => p[1]), key = (x, z) => Math.floor(x / CELL) + ',' + Math.floor(z / CELL), m = [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...zs) + Math.max(...zs)) / 2];
      let nB = 0, nR = 0;
      for (const c of cells.values()) {
        c.buildings = c.buildings.filter(b => { if (b.sv) return true; const x = b.r.reduce((s, p) => s + p[0], 0) / b.r.length / 10, z = b.r.reduce((s, p) => s + p[1], 0) / b.r.length / 10; if (!inPoly(x, z, A)) return true; nB++; return false; });
        for (const [p, q] of l.bend || []) { const [x, z] = Q(p), to = Q(q).map(T); for (const r of c.roads) r.p = r.p.map(a => Math.hypot(a[0] / 10 - x, a[1] / 10 - z) < 0.4 ? to : a); }
        if (!l.keep) c.roads = c.roads.flatMap(r => {
          if (!r.p.some((p, i) => i && [0, 0.25, 0.5, 0.75, 1].some(t => inPoly((r.p[i - 1][0] + (p[0] - r.p[i - 1][0]) * t) / 10, (r.p[i - 1][1] + (p[1] - r.p[i - 1][1]) * t) / 10, A)))) return [r];
          nR++; const parts = []; let cur = [];      // walk along it in half metres and keep what is outside
          for (let i = 1; i < r.p.length; i++) { const a = r.p[i - 1], b = r.p[i], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 5)); for (let k = i === 1 ? 0 : 1; k <= n; k++) { const q = [Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n)]; if (inPoly(q[0] / 10, q[1] / 10, A)) { if (cur.length > 1) parts.push(cur); cur = []; } else { if (cur.length > 1 && !cur.corner) cur.pop(); cur.push(q); cur.corner = k === n; } } }
          if (cur.length > 1) parts.push(cur);
          return parts.filter(p => Math.hypot(p.at(-1)[0] - p[0][0], p.at(-1)[1] - p[0][1]) > 30).map(p => ({ ...r, p: [...p] }));
        });
      }
      // widen: a mapped street without a name gets its real width (and its name) all the way: [{ line, w, n }]
      for (const { line, w, n } of l.widen || []) { const P = line.map(Q), far = ([x, z]) => Math.min(...P.slice(1).map((b, i) => { const a = P[i], ex = b[0] - a[0], ez = b[1] - a[1], t = Math.max(0, Math.min(1, ((x / 10 - a[0]) * ex + (z / 10 - a[1]) * ez) / (ex * ex + ez * ez))); return Math.hypot(x / 10 - a[0] - ex * t, z / 10 - a[1] - ez * t); })); for (const c of cells.values()) for (const r of c.roads) if (r.k === 'r' && !r.n && r.p.every(p => far(p) < 1)) { r.w = w; r.n = n; } }
      // wipe: everything that was surveyed or planted inside the area goes, too (the place is drawn anew); lines: its streets for cars, police and the small maps, drawn by the place itself (x: 1)
      if (l.wipe) for (const c of cells.values()) {
        const inA = (x, z) => inPoly(x / 10, z / 10, A), mid = (r) => inA(r.reduce((s, p) => s + p[0], 0) / r.length, r.reduce((s, p) => s + p[1], 0) / r.length);
        c.buildings = c.buildings.filter(b => !mid(b.r)); for (const n of ['box', 'tree', 'palm', 'tr', 'lp', 'pp']) if (c[n]) c[n] = c[n].filter(q => !inA(q[0], q[1])); for (const n of ['pave', 'slab', 'clear', 'yard', 'plaza']) if (c[n]) c[n] = c[n].filter(r => !mid(r));
        if (c.med) c.med = c.med.flatMap(r => { const parts = []; let cur = []; for (let i = 1; i < r.p.length; i++) { const a = r.p[i - 1], b = r.p[i], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 10)); for (let k = i === 1 ? 0 : 1; k <= n; k++) { const q = [Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n)]; if (inA(...q)) { if (cur.length > 1) parts.push(cur); cur = []; } else { if (cur.length > 1 && !cur.corner) cur.pop(); cur.push(q); cur.corner = k === n; } } } if (cur.length > 1) parts.push(cur); return parts.map(p => part(r, p)); });
      }
      for (const [n, w, one, pts] of l.lines || []) {
        const W = pts.map(Q); let cur = null, at = null; const put = () => { if (cur?.length > 1) cells.get(at)?.roads.push({ p: cur.map(p => p.map(T)), w, k: 'r', x: 1, ...(n ? { n } : {}), ...(one ? { o: 1 } : {}) }); };
        for (let i = 1; i < W.length; i++) { const a = W[i - 1], b = W[i], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 4)); for (let k = 1; k <= n; k++) { const p = [a[0] + (b[0] - a[0]) * (k - 1) / n, a[1] + (b[1] - a[1]) * (k - 1) / n], q = [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n], c = key((p[0] + q[0]) / 2, (p[1] + q[1]) / 2); if (c !== at) { put(); cur = [p]; at = c; } else if (k > 1) cur.pop(); cur.push(q); } } put();
      }
      const near = new Set(A.map(p => key(...p))); near.add(key(...m)); if (l.wipe) { const X = A.map(p => p[0]), Y = A.map(p => p[1]); for (let x = Math.min(...X); x <= Math.max(...X); x += 10) for (let z = Math.min(...Y); z <= Math.max(...Y); z += 10) if (inPoly(x, z, A)) near.add(key(x, z)); } for (const k of near) { const c = cells.get(k); if (!c) continue; (c.zone ||= []).push(A.map(p => p.map(T))); if (l.bare) (c.bare ||= []).push(A.map(p => p.map(T))); }
      for (const z of l.zones || []) { const W = z.map(Q), M = W.reduce((a, p) => [a[0] + p[0] / W.length, a[1] + p[1] / W.length], [0, 0]); for (const k of new Set([...W, M].map(p => key(...p)))) { const c = cells.get(k); if (c) (c.zone ||= []).push(W.map(p => p.map(T))); } }
      for (const z of l.clear || []) { const W = z.map(Q); for (const k of new Set([...W, W.reduce((a, p) => [a[0] + p[0] / W.length, a[1] + p[1] / W.length], [0, 0])].map(p => key(...p)))) { const c = cells.get(k); if (c) (c.clear ||= []).push(W.map(p => p.map(T))); } }
      for (const z of l.ponds || []) {
        const W = z.map(Q), xs = W.map(p => p[0]), zs = W.map(p => p[1]), F = (x) => Math.floor(x / CELL); ix.water0 ||= ix.water.length; ix.water.push(W.map(p => p.map(x => Math.round(x))));
        for (let i = F(Math.min(...xs)); i <= F(Math.max(...xs)); i++) for (let j = F(Math.min(...zs)); j <= F(Math.max(...zs)); j++) { const c = cells.get(i + ',' + j), r = clip(W, i * CELL, (i + 1) * CELL, j * CELL, (j + 1) * CELL); if (c && r.length > 2) (c.pond ||= []).push(r.map(p => p.map(T))); }
      }
      const c = cells.get(key(...m)); if (!c) { console.log('no cell for', l.kind); continue; }
      (c.lm ||= []).push([l.kind, ...o.map(x => +x.toFixed(2)), ...[...u, ...v].map(x => +x.toFixed(5)), l.marks.map(r => r.map(q => Q(q).map(T)))]);
      if (l.place) { const [name, a, b, ta, tb] = l.place, p = Q([a, b]), t = Q([ta, tb]), e = { name, x: +p[0].toFixed(1), z: +p[1].toFixed(1), yaw: +Math.atan2(p[0] - t[0], p[1] - t[1]).toFixed(2), group: 'Các khu của Sơn Tây' }, i = ix.places.findIndex(q => q.name === name); if (i < 0) ix.places.push(e); else ix.places[i] = e; }
      console.log(`${l.kind}: ${nB} mapped houses and ${nR} mapped lanes make room, cell ${key(...m)}`);
    }
    fs.writeFileSync(D + '/index.json', JSON.stringify(ix)); continue;
  }
  const B = V.line && bent(V.line), e0 = B ? 0 : (V.lon - LON0) * kx, n0 = B ? 0 : (V.lat - LAT0) * ky, P = B ? B.P : (s, e) => { const E = e0 + e, N = n0 - s; return [C * E - S * N + OX, -S * E - C * N + OZ]; };
  const back = B ? B.back : (x, z) => { const X = x - OX, Z = z - OZ; return [n0 - (-S * X - C * Z), C * X - S * Z - e0]; };      // game -> s, e
  const cell = (p) => cells.get(Math.floor(p[0] / CELL) + ',' + Math.floor(p[1] / CELL)), add = (p, k, v) => { const c = cell(p); if (c) (c[k] ||= []).push(v); };
  const axis = (s) => { if (B) { const g = B.at(s); return [g.dx, g.dz]; } const a = P(0, 0), b = P(1, 0); return [b[0] - a[0], b[1] - a[1]]; };
  // V.width: the carriageway as it really is; V.shift: [[s, offset], …] the mapped middle of the street moved sideways (+ = left); side streets that end on it follow
  if (V.width || V.shift) {
    const sh = V.shift || [[0, 0]], off = (s) => { if (s <= sh[0][0]) return sh[0][1]; for (let i = 1; i < sh.length; i++) if (s <= sh[i][0]) return sh[i - 1][1] + (sh[i][1] - sh[i - 1][1]) * (s - sh[i - 1][0]) / (sh[i][0] - sh[i - 1][0]); return sh.at(-1)[1]; };
    for (const c of cells.values()) for (const r of c.roads) {
      const q = r.p.map(p => back(p[0] / 10, p[1] / 10)), own = r.n === V.name && r.k === 'r' && q.every(a => Math.abs(a[1]) < 6);
      if (own && V.width) r.w = V.width;
      if (!V.shift) continue;
      if (own) { const p = []; r.p.forEach((a, i) => { if (i) { const s0 = q[i - 1][0], s1 = q[i][0]; for (const s of sh.map(x => x[0]).filter(s => s > Math.min(s0, s1) + 1 && s < Math.max(s0, s1) - 1).sort((x, y) => (x - y) * Math.sign(s1 - s0))) p.push(P(s, off(s)).map(T)); } p.push(off(q[i][0]) ? P(q[i][0], off(q[i][0])).map(T) : a); }); r.p = p; }      // (absolute, so that a second run on the same data does not move it again)
      else r.p = r.p.map((a, i) => Math.abs(q[i][1]) < 0.4 && q[i][0] > 0.5 && q[i][0] < V.len - 0.5 && off(q[i][0]) ? P(q[i][0], off(q[i][0])).map(T) : a);
    }
  }
  // V.pavement: what its pavements are laid with (paver, worm, terrazzo, stone: client/js/streetbits.js)
  if (V.pavement) for (const c of cells.values()) for (const r of c.roads) if (r.n === V.name && r.k === 'r' && r.p.every(p => Math.abs(back(p[0] / 10, p[1] / 10)[1]) < 6)) r.pv = V.pavement;
  // V.lanes: the two halves of a divided street, [side, from, to, distance of their middle from the line, width]; side streets that end on them follow
  if (V.lanes) {
    const key = (p) => p[0] + ',' + p[1], moved = new Map(), own = (r) => r.n === V.name && r.o, all = [...cells.values()].flatMap(c => c.roads);
    const lane = (p) => { const q = back(p[0] / 10, p[1] / 10); return Math.abs(q[1]) > 12 ? null : { q, l: V.lanes.find(l => l[0] * q[1] > 1 && q[0] >= l[1] && q[0] <= l[2]) }; };
    for (const r of all) if (own(r)) { const ls = r.p.map(lane), l = ls[0]?.l; if (l && ls.every(x => x && x.l === l)) r.w = l[4]; r.p.forEach((p, i) => { if (ls[i]?.l) moved.set(key(p), P(ls[i].q[0], ls[i].l[3]).map(T)); }); }
    for (const r of all) r.p = r.p.map(p => moved.get(key(p)) || p);
  }
  // V.mouths: [[side, s, width, to?], …] the lane without a name that ends on this street at s (within 1 m) on that side (1 left, -1 right) is really so wide all the way; its end point moves to `to` (1 m or more away, or a second run would move it again).
  // Only its width on this map changes (no w0), so a lane under 5 m no longer opens the strip in the middle. Knees farther in: bend in a file of its own (pho-chua-thong-0-ngo.mjs)
  for (const [side, s, w, to] of V.mouths || []) { let n = 0; if (to !== undefined && Math.abs(to - s) < 1) throw new Error('V.mouths: less than 1 m from ' + s + ' to ' + to); for (const c of cells.values()) for (const r of c.roads) { if (r.k !== 'r' || r.n || r.o || r.x) continue; for (const [i, j] of [[0, 1], [r.p.length - 1, r.p.length - 2]]) { const q = back(r.p[i][0] / 10, r.p[i][1] / 10), v = back(r.p[j][0] / 10, r.p[j][1] / 10); if (to !== undefined && r.w === w && Math.abs(q[0] - to) < 1) n++; if (Math.abs(q[0] - s) > 1 || Math.abs(q[1]) > 12 || (v[1] - q[1]) * side < 0.5) continue; r.w = w; n++; if (to !== undefined) r.p[i] = P(to, q[1]).map(T); } } if (!n) console.log('no lane ends at', s); }
  // V.nomed: the planted strip in the middle from … to is built by hand
  if (V.nomed) for (const c of cells.values()) if (c.med) c.med = c.med.flatMap(r => { const q = r.p.map(p => back(p[0] / 10, p[1] / 10)); if (!q.every(a => Math.abs(a[1]) < 6)) return [r]; const keep = r.p.filter((_, i) => q[i][0] < V.nomed[0] || q[i][0] > V.nomed[1]); return keep.length > 1 ? [{ ...part(r, keep), ...(keep[0] !== r.p[0] ? { a: 1 } : {}), ...(keep.at(-1) !== r.p.at(-1) ? { z: 1 } : {}) }] : []; });
  // V.strips: [[from, to, distance of its middle from the line, width, {more}?], …] the planted strip of the middle laid where it really is (with nomed for the mapped one); V.widths: { name: metres } the real width of a side lane
  for (const [s0, s1, e, w, o] of V.strips || []) { let cur = null, at = null; const mine = []; for (let s = s0, end = false; !end; s += 5) { if (s >= s1 - 0.5) { s = s1; end = true; } const p = P(s, e), k = Math.floor(p[0] / CELL) + ',' + Math.floor(p[1] / CELL), q = p.map(T); if (cur) cur.p.push(q); if (k !== at) { at = k; cur = null; const c = cells.get(k); if (c && !end) { (c.med ||= []).push(cur = { w, p: [q], sv: 1, ...flags(o) }); mine.push(cur); } } } tips(mine, o); }
  for (const [n, w] of Object.entries(V.widths || {})) for (const c of cells.values()) for (const r of c.roads) if (r.n === n) r.w = w;
  // V.med: [[from, to, distance of its middle from the line, width, {more}?], …] the planted strip in the middle as it really lies ({more}: see flags above): the mapped one between the first and the last of them goes
  if (V.med) {
    const lo = Math.min(...V.med.map(m => m[0])), hi = Math.max(...V.med.map(m => m[1])), gone = (x, z) => { const q = back(x / 10, z / 10); return Math.abs(q[1]) < 9 && q[0] > lo + 0.1 && q[0] < hi - 0.1; };
    for (const c of cells.values()) if (c.med) c.med = c.med.flatMap(r => { const parts = []; let cur = []; for (let i = 1; i < r.p.length; i++) { const a = r.p[i - 1], b = r.p[i], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 10)); for (let k = i === 1 ? 0 : 1; k <= n; k++) { const q = [Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n)]; if (gone(...q)) { if (cur.length > 1) parts.push(cur); cur = []; } else { if (cur.length > 1 && !cur.corner) cur.pop(); cur.push(q); cur.corner = k === n; } } } if (cur.length > 1) parts.push(cur); return parts.map(p => part(r, p)); });
    for (const [s0, s1, e, w, o] of V.med) { const mine = [], n = Math.max(1, Math.round((s1 - s0) / 8)); let run = null, at = null; const put = () => { if (run) { mine.push({ w, p: run.map(p => p.map(T)), ...flags(o) }); (at.med ||= []).push(mine.at(-1)); } }; for (let i = 0; i < n; i++) { const p = P(s0 + (s1 - s0) * i / n, e), q = P(s0 + (s1 - s0) * (i + 1) / n, e), c = cell([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]); if (c !== at) { put(); run = c ? [p] : null; at = c; } run?.push(q); } put(); tips(mine, o); }
  }
  const rows = V.rows || [V.west, V.east], drop = V.drop || [];
  if (drop.length) for (const c of cells.values()) c.buildings = c.buildings.filter(b => { const q = b.r.map(p => back(p[0] / 10, p[1] / 10)), s = q.reduce((a, p) => a + p[0], 0) / q.length, e = q.reduce((a, p) => a + p[1], 0) / q.length; return !drop.some(d => s > d[0] && s < d[1] && e > d[2] && e < d[3]); });
  const two = (v) => Array.isArray(v) ? v : [v], options = (h) => h.find((v, i) => i > 6 && v && typeof v === 'object' && !Array.isArray(v)), guessed = (h) => h.some((v, i) => i > 6 && v === 1);
  const look = (h) => {
    const [lv, c, T, g0, u0, sg, aw] = h, [t, rc] = two(T), [g, gc] = two(g0), [u, uc] = two(u0), o = options(h), all = Array.isArray(sg) ? Array.isArray(sg[0]) ? sg : [sg] : [[sg]], [s, b, bc, fc, ...place] = all[0], big = typeof b === 'string';
    if (!ROOF.includes(t) || G[g] === undefined || [...u].some(x => U[x] === undefined) || big && !['full', 'v', 'vl', 'top'].includes(b)) throw new Error('unknown letter in ' + JSON.stringify(h));
    known(o, () => V.name + ' ' + JSON.stringify(h));
    return { lv, c, t, g: G[g], u: U[u[0]], s: signNo(s), ...(big ? { bk: b, ...(b === 'full' ? { b: 3.6 } : {}) } : b ? { b } : Array.isArray(sg) ? { b } : {}), ...(bc ? { bc } : {}), ...(Array.isArray(aw) ? aw[0] === 'p' ? { p: aw.slice(1) } : { w: aw[1], ws: aw[2] || 2 } : aw ? { w: aw } : {}),
      ...(rc ? { rc } : {}), ...(gc ? { gc } : {}), ...(uc ? { uc } : {}), ...(u.length > 1 ? { us: [...u].map(x => U[x]) } : {}), ...(fc ? { fc } : {}), ...(place.length ? { bx: place } : {}), ...(all.length > 1 ? { sg: all.slice(1).map(([n, ...r]) => [signNo(n), ...r]) } : {}), ...(o ? { o } : {}) };
  };
  // a house of the old village: its own drawing code gets skin, colour, heights and roof
  const ancient = (h) => { const o = [].concat(options(h).old), [skin, q = {}] = o; if (!['ong', 'gach', 'wash'].includes(skin)) throw new Error('unknown skin of an old house: ' + JSON.stringify(h)); for (const k in q) if (!['h', 'slope', 'porch', 'door', 'win'].includes(k)) throw new Error('unknown word "' + k + '" of an old house'); const [t, rc] = two(h[2]); return { s: skin, c: h[1], ...(rc ? { t: rc } : {}), ...('mckbl'.includes(t) ? { m: 1 } : {}), ...q }; };
  // does a house stand on a carriageway? (corners, middles of the walls and centre against every road nearby)
  const onRoad = (r) => { const pts = [...r, ...r.map((p, i) => [(p[0] + r[(i + 1) % 4][0]) / 2, (p[1] + r[(i + 1) % 4][1]) / 2]), [(r[0][0] + r[2][0]) / 2, (r[0][1] + r[2][1]) / 2]], xs = r.map(p => p[0] * 10), zs = r.map(p => p[1] * 10), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
    for (const c of cells.values()) for (const w of c.roads) for (let i = 1; i < w.p.length; i++) { const a = w.p[i - 1], b = w.p[i], h = w.w * 5; if (Math.min(a[0], b[0]) - h > x1 || Math.max(a[0], b[0]) + h < x0 || Math.min(a[1], b[1]) - h > z1 || Math.max(a[1], b[1]) + h < z0) continue; const ex = b[0] - a[0], ez = b[1] - a[1], l = ex * ex + ez * ez || 1; for (const p of pts) { const t = Math.max(0, Math.min(1, ((p[0] * 10 - a[0]) * ex + (p[1] * 10 - a[1]) * ez) / l)); if (Math.hypot(p[0] * 10 - a[0] - ex * t, p[1] * 10 - a[1] - ez * t) < w.w * 5) return true; } } return false; };
  let nNew = 0, nKnown = 0; const made = [];
  for (const side of rows) for (const h of side.list) {
    const o = Math.sign(side.e), [a0, a1, ...rest] = h, x = options(rest) || {}, s0 = a0 + (x.side || 0), s1 = a1 - (x.side || 0), f = side.e + o * (x.back || 0), b = side.e + o * Math.max(side.d, (x.back || 0) + Math.min(side.d, 6.5));      // back: the house stands behind a yard, side: free of its neighbours
    // side.at: these houses stand along the stretch at that s (corner of a fork)
    const g = B ? B.at(side.at ?? (s0 + s1) / 2) : undefined; let r = [[s0, f], [s1, f], [s1, b], [s0, b]].map(q => P(...q, g)), code = x.side ? '2111' : '2000';
    if (area(r) < 0) { r = [r[1], r[0], r[3], r[2]]; }
    const m = P((s0 + s1) / 2, (f + b) / 2, g), c = cell(m); if (!c) continue;
    const hit = c.buildings.find(x => !x.sv && (inPoly(m[0], m[1], x.r.map(p => [p[0] / 10, p[1] / 10])) || inPoly(x.r[0][0] / 10, x.r[0][1] / 10, r)));
    if (hit) { console.log('on top of a mapped house', s0, s1); continue; }
    if (B && onRoad(r) && LATE.test(V.name)) { let q = null; const W = s1 - s0, O = b - f; for (let n = 1; n <= 24 && !q; n++) for (const [u, v, w] of [[0, 0, 1], [1, 0, 0], [0, 1, 0], [1, 1, 0], [1, 0, 1], [0, 1, 1], [1, 1, 1]]) { const t = n * 0.25, d = w ? Math.sign(O) * Math.min(t, 2) : 0; if (W - (u + v) * t < Math.max(3, W * 0.6)) continue; const c4 = [[s0 + u * t, f + d], [s1 - v * t, f + d], [s1 - v * t, b + d], [s0 + u * t, b + d]].map(p => P(...p, g)); if (area(c4) < 0) c4.splice(0, 4, c4[1], c4[0], c4[3], c4[2]); const G = 0.5, big = [[s0 + u * t - G, f + d - Math.sign(O) * G], [s1 - v * t + G, f + d - Math.sign(O) * G], [s1 - v * t + G, b + d + Math.sign(O) * G], [s0 + u * t - G, b + d + Math.sign(O) * G]].map(p => P(...p, g)); if (!onRoad(c4) && (n === 24 || !onRoad(big))) { q = c4; break; } } if (q) { r = q; console.log('trimmed at a road', s0, s1); } }   // a seen house that touches a side road: shorter or a little further back, not lost
    if (B && onRoad(r)) { console.log('on a road', s0, s1); continue; }
    c.buildings.push({ r: r.map(p => p.map(T)), f: code, sv: 1, ...(x.old ? { v: 1, ov: ancient(rest) } : { a: look(rest) }) }); made.push(r); nNew++;
  }
  // houses of the map data: the nearest one whose front faces this street
  const row = []; for (const c of cells.values()) for (const b of c.buildings) { if (b.sv) continue; const q = b.r.map(p => back(p[0] / 10, p[1] / 10)), s = q.reduce((a, p) => a + p[0], 0) / q.length, lo = Math.min(...q.map(p => Math.abs(p[1]))); if (s > 0 && s < V.len && lo < (V.reach || 24)) row.push({ b, s, e: q[0][1], lo }); }
  // the wall towards this street is the shop front, also when the map data had its front on another side or none
  const front = (b) => { const q = b.r.map(p => back(p[0] / 10, p[1] / 10)), w = q.map((p, i) => { const o = q[(i + 1) % q.length]; return { m: Math.abs(p[1] + o[1]) / 2, along: Math.abs(p[0] - o[0]) > Math.max(1, Math.abs(p[1] - o[1])) }; }), lo = Math.min(...w.filter(x => x.along).map(x => x.m)); b.f = w.map((x, i) => x.along && x.m < lo + 1.5 ? '2' : b.f[i]).join(''); };
  for (const k of V.known || []) { const s = k[0], o = B ? k[1] : 1, rest = k.slice(B ? 2 : 1); const deep = B && LATE.test(V.name) && Math.abs(o) > 1.5 ? Math.abs(o) : 0;      // the lanes give the distance of the front, too: the house at that distance, not its neighbour
    const x = row.filter(r => r.e * o > 0 && !r.b.a && !r.b.ov && (!deep || Math.abs(r.lo - deep) < 1.5)).sort((a, b) => Math.abs(a.s - s) - Math.abs(b.s - s))[0]; if (!x || Math.abs(x.s - s) > 4) { console.log('no mapped house at', s); if (LATE.test(V.name)) late.push({ n: V.name, s, q: [...Array(22)].map((_, i) => P(s, deep ? Math.sign(o) * (deep + 0.5 + i * 0.35) : o * (3 + i), B ? B.at(s) : undefined).map(v => +v.toFixed(2))), a: options(rest)?.old ? null : look(rest) }); continue; } if (options(rest)?.old) { x.b.v = 1; x.b.ov = ancient(rest); delete x.b.lv; } else x.b.a = look(rest); front(x.b); nKnown++; }
  if (V.school) { const x = row.filter(r => r.e < 0).sort((a, b) => Math.abs(a.s - V.school[0]) - Math.abs(b.s - V.school[0]))[0]; if (x) x.b.a = { lv: V.school[1], c: V.school[2], t: 'f' }; }
  // turn (degrees, optional): the box does not stand parallel to the street
  const box = (s, e, hs, he, y0, y1, col, solid, turn) => { const n = turn ? 1 : Math.max(1, Math.ceil(hs / 20)); for (let i = 0; i < n; i++) { const p = P(s - hs + hs * (2 * i + 1) / n, e); let [ax, az] = axis(s); if (turn) { const a = turn * Math.PI / 180, c = Math.cos(a), w = Math.sin(a); [ax, az] = [ax * c - az * w, ax * w + az * c]; } add(p, 'box', [T(p[0]), T(p[1]), +ax.toFixed(4), +az.toFixed(4), +(hs / n).toFixed(2), he, y0, y1, col, solid]); } };
  // the fuel station is drawn with boxes: its mapped outline goes
  for (const c of cells.values()) c.buildings = c.buildings.filter(b => { if (b.k !== 'fuel') return true; const q = back(b.r[0][0] / 10, b.r[0][1] / 10); return !(q[0] > 0 && q[0] < V.len && Math.abs(q[1]) < 45); });
  for (const b of V.boxes || []) box(...b);
  for (const [s0, s1, e] of V.fence || []) { const m = (s0 + s1) / 2, h = (s1 - s0) / 2; box(m, e, h, 0.1, 0, 0.55, '#ddd3b2', 1); box(m, e, h, 0.09, 0.55, 1.05, '#a2503a', 0); box(m, e, h, 0.04, 1.45, 1.52, '#4a4a48', 0); for (let s = s0; s <= s1 + 0.1; s += (s1 - s0) / Math.round((s1 - s0) / 3.6)) box(s, e, 0.16, 0.16, 0, 1.9, '#e6dcb8', 0); }
  for (const [s0, s1, a, b] of V.pave || []) for (let s = s0; s < s1; s += 20) { const t = Math.min(s1, s + 20); add(P((s + t) / 2, (a + b) / 2), 'pave', [[s, a], [t, a], [t, b], [s, b]].map(q => P(...q).map(T))); }
  // slabs: stretches of the pavement laid with grey stone; clear: no street lamp, power pole or tree of its own is put there
  for (const [k, l] of [['slab', V.slabs || []], ['clear', V.clear || []]]) for (const [s0, s1, a, b] of l) for (let s = s0; s < s1; s += 20) { const t = Math.min(s1, s + 20); add(P((s + t) / 2, (a + b) / 2), k, [[s, a], [t, a], [t, b], [s, b]].map(q => P(...q).map(T))); }
  // V.poles: [[[[s, e, height?, post?], …], {h: 8.4, k: 1, post: 1, lamp: 0}], …] each entry is one line of power poles in the order in which the wires run; h = height, k: 2 = many bundles of cable, lamp: 1 = with a street lamp,
  // post: 0 = only wires and cross arm (the pole stands there already, as boxes); post of a single point says so for it alone, -1 = nothing at all stands there, the wires only bend. The street itself says pw: 0 in tools/road-looks.json, or it gets poles of its own as well
  for (const [list, o = {}] of V.poles || []) { for (const k in o) if (!['h', 'k', 'post', 'lamp'].includes(k)) throw new Error('unknown word "' + k + '" for poles'); const { h = 8.4, k = 1, post = 1, lamp = 0 } = o; let was = null; for (const [s, e, H = h, own = post] of list) { const p = P(s, e), [ax, az] = axis(s), q = [T(p[0]), T(p[1]), +ax.toFixed(4), +az.toFixed(4), e < 0 ? -1 : 1, T(H), (own < 0 ? 8 : own ? 1 : 0) + (k > 1 ? 2 : 0) + (lamp ? 4 : 0)]; add(p, 'pp', was ? [...q, ...was] : q); was = [q[0], q[1], q[5]]; } }
  let nTree = 0; for (const [e, step, a, b, kind] of V.trees?.rows || []) for (let s = a, i = 0; s <= b; s += step, i++) { const q = s + ((i * 37) % 10 - 5) * 0.25; if (V.trees.gaps.some(g => g[0] === Math.sign(e) && q > g[1] && q < g[2])) continue; const p = P(q, e); add(p, 'tree', [T(p[0]), T(p[1]), +(V.trees.size * (0.88 + ((i * 53) % 10) * 0.03)).toFixed(2), ...(kind ? [kind] : [])]); nTree++; }
  for (const [s, e, kind, size] of V.plants || []) { const p = P(s, e); add(p, 'tree', [T(p[0]), T(p[1]), size || 1, ...(kind ? [kind] : [])]); nTree++; }      // V.plants: single trees where they really stand, [s, e, kind, size]
  // V.lanewalls: [[s0, s1, e, skin, height, {col, cope, e1}?], …] the walls along a lane of the old village as they stand: skin 'ong' laterite, 'gach' bare brick, 'wash' plaster (col = its colour);
  // cope: 1 old tiles (a colour: tiles of that colour), 0 a flat pale coping, -1 none; e1: distance at s1 when the wall runs at an angle. V.yardgates: [[s, e, {skin, col, arch: 1, w: opening in metres, h: height, tile: colour of the little roof or 0 none, leaf: 1 planks | a colour, shut: 1}], …] the gates in them
  for (const [s0, s1, e, skin, H = 1.9, o = {}] of V.lanewalls || []) {
    if (!['ong', 'gach', 'wash'].includes(skin)) throw new Error('unknown skin of a wall: ' + skin); for (const k in o) if (!['col', 'cope', 'e1'].includes(k)) throw new Error('unknown word "' + k + '" for a wall'); const n = Math.max(1, Math.ceil((s1 - s0) / 4)); let run = [], at = null;
    const put = () => { if (run.length > 1) at.sw.push({ s: skin, h: T(H), ...(o.col ? { c: o.col } : {}), k: o.cope ?? 1, p: run.flat() }); };
    for (let i = 0; i < n; i++) { const E = (t) => e + ((o.e1 ?? e) - e) * t, a = P(s0 + (s1 - s0) * i / n, E(i / n)), b = P(s0 + (s1 - s0) * (i + 1) / n, E((i + 1) / n)), c = cell([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]); if (c !== at) { if (at) put(); at = c; if (c) c.sw ||= []; run = [a.map(T)]; } run.push(b.map(T)); } if (at) put();
  }
  for (const [s, e, o = {}] of V.yardgates || []) { for (const k in o) if (!['skin', 'col', 'arch', 'w', 'h', 'tile', 'leaf', 'shut'].includes(k)) throw new Error('unknown word "' + k + '" for a gate'); const p = P(s, e), q = P(s, e + Math.sign(e)), l = Math.hypot(q[0] - p[0], q[1] - p[1]); add(p, 'sg', { x: T(p[0]), z: T(p[1]), a: Math.round((q[0] - p[0]) / l * 100), b: Math.round((q[1] - p[1]) / l * 100), ...o }); }
  for (const [s, e] of V.palms || []) { const p = P(s, e); add(p, 'palm', [T(p[0]), T(p[1])]); }
  for (const [z0, z1, a, b] of V.zone || []) for (let s0 = z0; s0 < z1; s0 += B ? 20 : 1e9) { const s1 = B ? Math.min(z1, s0 + 20) : z1, r = [[s0, a], [s1, a], [s1, b], [s0, b]].map(q => P(...q).map(T)); add(P((s0 + s1) / 2, (a + b) / 2), 'zone', r); }
  for (const c of cells.values()) if (c.roads.some(r => r.n === V.name && r.p.some(p => { const q = back(p[0] / 10, p[1] / 10); return Math.abs(q[1]) < 8 && q[0] > 1 && q[0] < V.len; }))) (c.nt ||= []).push(V.name);
  console.log(`${V.name}: ${nNew} houses added, ${nKnown} of ${(V.known || []).length} mapped houses described, ${nTree} trees, look guessed for ${rows.flatMap(r => r.list).filter(h => guessed(h.slice(2))).length + (V.known || []).filter(h => guessed(h.slice(B ? 2 : 1))).length}`);
}
// walls, gates and trees that were put by rule along the lanes of the old village (fill-houses.mjs: lw, gt, vt) make room inside the zones of the surveyed lanes
{ let nOut = 0; const Z = new Map(); for (const [k, c] of cells) for (const z of c.zone || []) { const [i, j] = k.split(',').map(Number); for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) { const q = (i + x) + ',' + (j + y); if (!Z.has(q)) Z.set(q, []); Z.get(q).push(z); } }
  for (const [k, c] of cells) { if (!c.lw && !c.gt && !c.vt) continue; const zs = Z.get(k) || [], hit = (x, z) => zs.some(r => inPoly(x, z, r)); if (!zs.length) continue;      // all in tenths of a metre
    for (const n of ['gt', 'vt']) if (c[n]) { const m = c[n].length; c[n] = c[n].filter(q => !hit(q[0], q[1])); nOut += m - c[n].length; }
    if (c.lw) c.lw = c.lw.flatMap(w => {
      const p = []; let x = 0, z = 0; for (let i = 0; i < w.length; i += 2) { x += w[i]; z += w[i + 1]; p.push([x, z]); } const runs = []; let cur = [], cutAny = false;
      for (let i = 1; i < p.length; i++) { const u = p[i - 1], v = p[i], n = Math.max(1, Math.ceil(Math.hypot(v[0] - u[0], v[1] - u[1]) / 5)); for (let s = i === 1 ? 0 : 1; s <= n; s++) { const q = [Math.round(u[0] + (v[0] - u[0]) * s / n), Math.round(u[1] + (v[1] - u[1]) * s / n)]; if (hit(...q)) { cutAny = true; if (cur.length > 1) runs.push(cur); cur = []; } else { if (cur.length > 1 && !cur.corner) cur.pop(); cur.push(q); cur.corner = s === n; } } }
      if (!cutAny) return [w]; nOut++; if (cur.length > 1) runs.push(cur); return runs.filter(r => Math.hypot(r.at(-1)[0] - r[0][0], r.at(-1)[1] - r[0][1]) > 6).map(r => { const o = []; let a = 0, b = 0; for (const q of r) { o.push(q[0] - a, q[1] - b); a = q[0]; b = q[1]; } return o; });
    }); }
  console.log('old village: walls, gates and trees set by rule that make room for surveyed lanes:', nOut); }
// the walk-in shops and homes near the school are built by client/js/world.js: they leave the cells
const { WALKIN, plotOf } = await import('../client/js/schoolshops.js'); let nWalk = 0;
for (const h of WALKIN) { const q = plotOf(h); for (const c of cells.values()) c.buildings = c.buildings.filter(b => { const m = b.r.reduce((s, p) => [s[0] + p[0] / b.r.length / 10, s[1] + p[1] / b.r.length / 10], [0, 0]); if (!inPoly(m[0], m[1], q) && !(b.rt && inPoly(...plotOf({ ...h, w: h.w / 2, d: h.d / 2 })[2], b.r.map(p => [p[0] / 10, p[1] / 10])))) return true; nWalk++; return false; }); }
console.log('walk-in houses taken out of the cells:', nWalk, 'of', WALKIN.length);
// the streets round the citadel, [width, points in metres]: client/js/citadel.js plants the walk along the moat beside them
if (ix.citadel) { ix.citadel.ring = [...cells.values()].flatMap(c => c.roads).filter(r => r.k === 'r' && r.w >= 5 && r.p.some(p => Math.hypot(p[0] / 10 - ix.citadel.x, p[1] / 10 - ix.citadel.z) < 420)).map(r => [r.w, r.p.map(p => [p[0] / 10, p[1] / 10])]); fs.writeFileSync(D + '/index.json', JSON.stringify(ix)); }
files.forEach((f, i) => fs.writeFileSync(D + '/' + f, JSON.stringify(tiles[i])));
fs.writeFileSync(path.join(D, '..', 'late.json'), JSON.stringify(late.filter(l => l.a))); console.log('looks for later:', late.length);
