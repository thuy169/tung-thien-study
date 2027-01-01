// node tools/gan-ten.mjs client/data/region [--thu]   puts the real names of tools/ten-that.json on the boards of the houses (a.nm, see nameAtlas() in townkit.js).
// entry: { at: [x, z] middle of the house in metres, nm: 'NAME' | 'NAME|small line' | [one per board, 0 = only the trade], s: trade (words of SIGNS, if another than now), bc, fc, b (height of the board), src: where the name was read }
// Only names that could be read or that the shop itself publishes. No names of owners, no telephone numbers, no alcohol, tobacco or gambling.
import fs from 'node:fs'; import path from 'node:path'; const here = import.meta.dirname, dir = path.resolve(process.argv[2]), dry = process.argv.includes('--thu');
const SIGNS = [...fs.readFileSync(here + '/../client/js/townkit.js', 'utf8').split('export const SIGNS =')[1].split('export const')[0].matchAll(/\['([^']+)', '#/g)].map(m => m[1]), list = JSON.parse(fs.readFileSync(here + '/ten-that.json', 'utf8')); let done = 0, bad = 0; const no = (e, why) => { bad++; console.log('NOT', e.at.join(), JSON.stringify(e.nm), why); };
const files = fs.readdirSync(dir).filter(f => /^r_.*\.json$/.test(f)).map(f => ({ f, t: fs.readFileSync(path.join(dir, f), 'utf8') })).map(o => ({ ...o, d: JSON.parse(o.t) })), all = [];
for (const o of files) for (const c of Object.values(o.d)) for (const b of c?.buildings || []) { if (b.a?.nm) { delete b.a.nm; o.ch = 1; } all.push({ b, o, x: b.r.reduce((s, p) => s + p[0], 0) / b.r.length / 10, z: b.r.reduce((s, p) => s + p[1], 0) / b.r.length / 10 }); }
const used = new Map();
for (const e of list) {
  const h = all.reduce((m, q) => { const d = Math.hypot(q.x - e.at[0], q.z - e.at[1]); return d < m.d ? { d, q } : m; }, { d: 2.5 }).q; if (!h) { no(e, 'no house there'); continue; } if (used.has(h)) { no(e, 'house has a name already: ' + used.get(h)); continue; }
  const a = h.b.a; if (!a) { no(e, 'house not surveyed'); continue; } const nm = [].concat(e.nm); if (e.s) { const i = SIGNS.indexOf(e.s); if (i < 0) { no(e, 'no such trade ' + e.s); continue; } a.s = i; } if (!(a.s >= 0)) { no(e, 'house has no board and no trade is given'); continue; }
  if (nm.length > 1 + (a.sg?.length || 0)) { no(e, 'more names than boards'); continue; } if (nm.some(n => n && (/\d{8,}/.test(n.replace(/[ .]/g, '')) || n.length > 60))) { no(e, 'telephone number or too long'); continue; }
  a.nm = nm; for (const k of ['bc', 'fc', 'b']) if (e[k]) a[k] = e[k]; a.b ||= 0.9; used.set(h, nm[0]); h.o.ch = 1; done++;
}
if (!dry) for (const o of files) if (o.ch) { const t = JSON.stringify(o.d); if (t !== o.t.trim()) fs.writeFileSync(path.join(dir, o.f), t + (o.t.endsWith('\n') ? '\n' : '')); } console.log('names on', done, 'houses,', bad, 'left out'); process.exitCode = bad ? 1 : 0;
