// Elevation around Sơn Tây (SRTM based "Terrain Tiles", public data set on AWS) → client/data/relief.json
//   node tools/fetch-dem.mjs <empty folder for the downloaded tiles>
// Holds: ground heights of the map on a 150 m grid (metres, for the record and the height shown with F3) and what the horizon looks
// like from a few spots: the angle of the mountains above the horizon for every degree of the compass (Ba Vì in the west!).
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { ORIGIN, KX, KY, worldToLonLat, lonLatToWorld } from '../client/js/geo.js';
const TMP = process.argv[2], OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'client', 'data', 'relief.json');
/** Minimal PNG reader: 8 bit RGB, no interlace (what these tiles are). */
function png(b) {
  let p = 8, w = 0, h = 0, ch = 3; const parts = [];
  while (p < b.length) { const n = b.readUInt32BE(p), t = b.toString('latin1', p + 4, p + 8), d = b.subarray(p + 8, p + 8 + n); if (t === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); ch = { 2: 3, 6: 4 }[d[9]]; } if (t === 'IDAT') parts.push(d); p += 12 + n; }
  const raw = zlib.inflateSync(Buffer.concat(parts)), s = w * ch, out = Buffer.alloc(s * h);
  for (let y = 0; y < h; y++) { const f = raw[y * (s + 1)]; for (let x = 0; x < s; x++) { const v = raw[y * (s + 1) + 1 + x], a = x >= ch ? out[y * s + x - ch] : 0, u = y ? out[(y - 1) * s + x] : 0, c = x >= ch && y ? out[(y - 1) * s + x - ch] : 0; let k = 0; if (f === 1) k = a; else if (f === 2) k = u; else if (f === 3) k = (a + u) >> 1; else if (f === 4) { const q = a + u - c, pa = Math.abs(q - a), pb = Math.abs(q - u), pc = Math.abs(q - c); k = pa <= pb && pa <= pc ? a : pb <= pc ? u : c; } out[y * s + x] = v + k; } }
  return (x, y) => { const i = y * s + x * ch; return out[i] * 256 + out[i + 1] + out[i + 2] / 256 - 32768; };
}
const cache = new Map();
async function tile(z, x, y) {
  const k = `${z}_${x}_${y}`; if (cache.has(k)) return cache.get(k);
  const f = path.join(TMP, k + '.png'); if (!fs.existsSync(f)) { const r = await fetch(`https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${z}/${x}/${y}.png`); if (!r.ok) throw new Error('tile ' + k + ' ' + r.status); fs.writeFileSync(f, Buffer.from(await r.arrayBuffer())); }
  const t = png(fs.readFileSync(f)); cache.set(k, t); return t;
}
async function height(lon, lat, z) {
  const n = 2 ** z * 256, X = (lon + 180) / 360 * n - 0.5, r = lat * Math.PI / 180, Y = (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * n - 0.5, x0 = Math.floor(X), y0 = Math.floor(Y), fx = X - x0, fy = Y - y0;
  const at = async (x, y) => (await tile(z, x >> 8, y >> 8))(x & 255, y & 255);
  const [a, b, c, d] = [await at(x0, y0), await at(x0 + 1, y0), await at(x0, y0 + 1), await at(x0 + 1, y0 + 1)]; return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy;
}
const STEP = 150, X0 = -9900, Z0 = -7200, N = 89, grid = [];
for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) grid.push(Math.round(await height(...worldToLonLat(X0 + i * STEP, Z0 + j * STEP), 13)));
const VIEWS = { 'Trường Tùng Thiện': [ORIGIN.lon, ORIGIN.lat], 'Thành cổ': [105.5045, 21.1391], 'Đường Lâm': [105.4705, 21.1585], 'Xuân Khanh': [105.45, 21.11], 'Hồ Đồng Mô': [105.45528, 21.08054] }, views = [];
for (const [name, [lon, lat]] of Object.entries(VIEWS)) {
  const h0 = await height(lon, lat, 13) + 1.6, a = [];
  for (let d = 0; d < 360; d++) { let best = 0; for (let r = 3000; r < 45000; r *= 1.02) { const e = Math.sin(d * Math.PI / 180) * r, n = Math.cos(d * Math.PI / 180) * r, h = await height(lon + e / KX, lat + n / KY, 11) - h0 - r * r / 14.8e6; best = Math.max(best, Math.atan2(h, r) * 180 / Math.PI); } a.push(+best.toFixed(2)); }
  views.push({ name, at: lonLatToWorld(lon, lat).map(Math.round), ground: Math.round(h0 - 1.6), a }); const m = a.indexOf(Math.max(...a)); console.log(name, 'ground', Math.round(h0 - 1.6), 'm; highest', Math.max(...a), '° at heading', m);
}
fs.writeFileSync(OUT, JSON.stringify({ credit: 'SRTM (NASA/USGS) via Terrain Tiles on AWS', x0: X0, z0: Z0, step: STEP, n: N, grid, views }));
const s = [...grid].sort((a, b) => a - b); console.log('heights on the map: lowest', s[0], 'median', s[s.length >> 1], '90 %', s[Math.floor(s.length * .9)], 'highest', s.at(-1), 'bytes', fs.statSync(OUT).size);
