// node tools/dung-tay.mjs client/data/region [--chi a,hud,…]   places set out by hand (sua-ban-do/PROMPT.md: A7, A9, A10, A13, parts B and C). Runs after fit-roads.mjs and before sua-ban-do.mjs, which checks everything again.
// Each part is a file in tools/dung/: export default function (K). K: the kit below; metres in the axes of the game (client/js/geo.js: lonLatToWorld), the data keep tenths.
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL, fileURLToPath } from 'node:url';
const D = process.argv[2].replace(/[\\/]?$/, '/'), only = process.argv.indexOf('--chi') > 0 ? process.argv[process.argv.indexOf('--chi') + 1].split(',') : null, here = path.dirname(fileURLToPath(import.meta.url));
const files = fs.readdirSync(D).filter(f => /^r_.*\.json$/.test(f)), data = new Map(files.map(f => [f, JSON.parse(fs.readFileSync(D + f))])), cells = new Map(); for (const d of data.values()) for (const [k, c] of Object.entries(d)) cells.set(k, c);
const R1 = (v) => Math.round(v * 10), C = 300, inP = (x, z, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const a = r[i], b = r[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
export const K = {
  cells, R1, inP,
  cell(x, z) { const k = Math.floor(x / C) + ',' + Math.floor(z / C), c = cells.get(k); if (!c) throw new Error('no cell ' + k); return c; },
  add(kind, x, z, row) { const c = this.cell(x, z); (c[kind] ||= []).push(row); return row; },
  /** x, z middle; dx, dz the long axis (u); hu, hv half sizes. */
  box(x, z, dx, dz, hu, hv, y0, y1, col, solid = 0) { return this.add('box', x, z, [R1(x), R1(z), +dx.toFixed(4), +dz.toFixed(4), +hu.toFixed(3), +hv.toFixed(3), +y0.toFixed(2), +y1.toFixed(2), col, solid]); },
  text(x, z, dx, dz, hu, y0, y1, words, ground, letters, both = 0) { return this.add('tx', x, z, [R1(x), R1(z), +dx.toFixed(4), +dz.toFixed(4), hu, y0, y1, words, ground, letters, both]); },
  roof(x, z, dx, dz, hu, hv, y0, rise, iu, iv, col, top) { return this.add('rf', x, z, [R1(x), R1(z), +dx.toFixed(4), +dz.toFixed(4), hu, hv, y0, rise, iu, iv, col, ...(top ? [top] : [])]); },
  bar(a, b, r, col) { return this.add('br', a[0], a[2], [...a, ...b].map(v => +v.toFixed(2)).concat(r, col)); },
  tree(x, z, k, kind) { return this.add('tree', x, z, [R1(x), R1(z), k, kind]); },
  plant(x, z, k, kind, y = 0) { return this.add('pl', x, z, [R1(x), R1(z), kind, k, y]); },
  lamp(x, z, a, kind) { return this.add('lt', x, z, [R1(x), R1(z), +a.toFixed(3), kind]); },
  /** A flat area (pave, slab, plaza, clear, bare …): into every cell it touches when `every`, else the cell of its middle. */
  area(kind, r, every = false) { const row = r.map(p => p.map(R1)); if (!every) { const x = r.reduce((s, p) => s + p[0], 0) / r.length, z = r.reduce((s, p) => s + p[1], 0) / r.length; return this.add(kind, x, z, row); } const X = r.map(p => p[0]), Z = r.map(p => p[1]); for (let a = Math.floor(Math.min(...X) / C); a <= Math.floor(Math.max(...X) / C); a++) for (let b = Math.floor(Math.min(...Z) / C); b <= Math.floor(Math.max(...Z) / C); b++) { const c = cells.get(a + ',' + b); if (c) (c[kind] ||= []).push(row); } return row; },
  house(r, more) { const x = r.reduce((s, p) => s + p[0], 0) / r.length, z = r.reduce((s, p) => s + p[1], 0) / r.length; const h = { r: r.map(p => p.map(R1)), ...more }; this.cell(x, z).buildings.push(h); return h; },
  /** Takes out of the lists `kinds` whatever test(x, z, row, kind) says yes to. */
  drop(kinds, test) { let n = 0; for (const c of cells.values()) for (const k of kinds) if (c[k]) { const keep = c[k].filter(e => { const p = Array.isArray(e) ? Array.isArray(e[0]) ? e.reduce((s, q) => [s[0] + q[0] / e.length, s[1] + q[1] / e.length], [0, 0]) : e : e.r ? e.r.reduce((s, q) => [s[0] + q[0] / e.r.length, s[1] + q[1] / e.r.length], [0, 0]) : [e.x, e.z]; return !test(p[0] / 10, p[1] / 10, e, k); }); n += c[k].length - keep.length; c[k] = keep; } return n; },
  roads(test) { const out = []; for (const [k, c] of cells) for (const r of c.roads || []) if (test(r, k)) out.push(r); return out; },
};
for (const f of fs.readdirSync(path.join(here, 'dung')).filter(f => f.endsWith('.mjs')).sort()) { if (only && !only.includes(f.replace('.mjs', ''))) continue; const m = await import(pathToFileURL(path.join(here, 'dung', f)).href); console.log(f, await m.default(K) ?? ''); }
for (const f of files) fs.writeFileSync(D + f, JSON.stringify(data.get(f)));
