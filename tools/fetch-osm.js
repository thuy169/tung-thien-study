// Downloads the OpenStreetMap data of the Sơn Tây area once and keeps it as static files; the game itself never calls Overpass.
//   node tools/fetch-osm.js                    → data/osm/<x>_<z>.json (500 m tiles of the game's own grid), client/data/wards.json
//   node tools/fetch-osm.js --from <folder>    → the same tiles from raw Overpass files that are already on disk
// Next step: node tools/bake-region.mjs data/osm client/data/region  (then apply-survey.mjs and fill-houses.mjs, see README).
// Map data © OpenStreetMap contributors (ODbL).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { lonLatToWorld } from '../client/js/geo.js';

const HERE = path.dirname(fileURLToPath(import.meta.url)), OUT = path.join(HERE, '..', 'data', 'osm'), CELL = 500, API = 'https://overpass-api.de/api/interpreter';
const BOX = [21.060, 105.425, 21.200, 105.545];      // south, west, north, east: Đường Lâm, Xuân Khanh, the Red River bank, Trung Sơn Trầm
const TAGS = ['building', 'highway', 'waterway', 'water', 'landuse', 'leisure', 'amenity', 'historic', 'tourism', 'barrier', 'man_made', 'place', 'embankment', 'military', 'shop', 'natural'];
const query = (b) => `[out:json][timeout:180];(${TAGS.map(t => `nwr["${t}"](${b.join(',')});`).join('')});out geom qt;`;
const ask = async (q) => {
  for (let i = 0; i < 4; i++) {
    const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'osm-tile-tool/1.0' }, body: 'data=' + encodeURIComponent(q) });
    if (r.ok) return (await r.json()).elements;
    console.log('Overpass answered', r.status, '– waiting'); await new Promise(f => setTimeout(f, 20000 * (i + 1)));
  }
  throw new Error('Overpass did not answer');
};
const middle = (e) => { const g = e.geometry || (e.members || []).flatMap(m => m.geometry || []); if (e.lat !== undefined) return [e.lon, e.lat]; if (!g.length) return e.bounds && [(e.bounds.minlon + e.bounds.maxlon) / 2, (e.bounds.minlat + e.bounds.maxlat) / 2]; return [g.reduce((s, p) => s + p.lon, 0) / g.length, g.reduce((s, p) => s + p.lat, 0) / g.length]; };

const from = process.argv.indexOf('--from'), seen = new Map();
if (from > 0) { const d = process.argv[from + 1]; for (const f of fs.readdirSync(d).filter(f => f.endsWith('.json'))) { const j = JSON.parse(fs.readFileSync(path.join(d, f), 'utf8')); for (const e of j.elements || j) seen.set(e.type + e.id, e); } }
else {      // sixteen boxes, one after the other: kind to the public server
  const N = 4, dy = (BOX[2] - BOX[0]) / N, dx = (BOX[3] - BOX[1]) / N;
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const b = [BOX[0] + dy * i, BOX[1] + dx * j, BOX[0] + dy * (i + 1), BOX[1] + dx * (j + 1)].map(v => +v.toFixed(5)); for (const e of await ask(query(b))) seen.set(e.type + e.id, e); console.log(`box ${i * N + j + 1}/${N * N}: ${seen.size} objects`); }
}
fs.mkdirSync(OUT, { recursive: true });
const tiles = new Map(); let lost = 0;
for (const e of seen.values()) { const m = middle(e); if (!m) { lost++; continue; } const [x, z] = lonLatToWorld(...m), k = Math.floor(x / CELL) + '_' + Math.floor(z / CELL); if (!tiles.has(k)) tiles.set(k, []); tiles.get(k).push(e); }
for (const [k, l] of tiles) fs.writeFileSync(path.join(OUT, k + '.json'), JSON.stringify(l));
console.log(`${seen.size} objects in ${tiles.size} tiles of ${CELL} m${lost ? `, ${lost} without a position` : ''}`);

// wards and communes (for the name under the small map): rings in game metres
const adm = await ask(`[out:json][timeout:120];rel["boundary"="administrative"]["admin_level"~"^(6|7|8|9|10)$"](${BOX.join(',')});out geom;`), wards = [];
for (const r of adm) {
  const ways = (r.members || []).filter(m => m.type === 'way' && m.geometry && m.role !== 'inner').map(m => m.geometry.slice()), same = (a, b) => a.lat === b.lat && a.lon === b.lon, rings = [];
  while (ways.length) { let cur = ways.pop(); for (let grown = true; grown && !same(cur[0], cur.at(-1));) { grown = false; for (let i = 0; i < ways.length; i++) { const w = ways[i]; if (same(w[0], cur.at(-1))) cur = cur.concat(w.slice(1)); else if (same(w.at(-1), cur.at(-1))) cur = cur.concat(w.slice(0, -1).reverse()); else continue; ways.splice(i, 1); grown = true; break; } } if (same(cur[0], cur.at(-1))) rings.push(cur); }
  if (rings.length && r.tags?.name) wards.push({ id: r.id, level: +r.tags.admin_level, name: r.tags.name, rings: rings.map(g => g.map(p => lonLatToWorld(p.lon, p.lat).map(Math.round))) });
}
// Douglas–Peucker, 6 m: the file goes to the players
const off = (p, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], L = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / L)); return Math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dz * t); };
const thin = (l) => { let k = 0, m = 0; for (let i = 1; i < l.length - 1; i++) { const d = off(l[i], l[0], l.at(-1)); if (d > m) { m = d; k = i; } } return m < 6 ? [l[0], l.at(-1)] : [...thin(l.slice(0, k + 1)).slice(0, -1), ...thin(l.slice(k))]; };
fs.writeFileSync(path.join(HERE, '..', 'client', 'data', 'wards.json'), JSON.stringify(wards.map(w => [w.name, w.rings.map(thin)])));
console.log(wards.map(w => `${w.level} ${w.name} (${w.rings.map(r => r.length).join('+')})`).join('\n'));
