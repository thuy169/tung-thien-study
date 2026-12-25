// The land round the school and the lake beside it. The ground of the town is one sheet with a hole for the school's plot and the lake (the map cells there bring no
// ground of their own); the lake lies half a metre lower, with the school's stone embankment (world.js) on one side and natural, wooded banks on the others.
import * as THREE from 'three';
import { Mesher, hash, canvasTex } from './townkit.js';
import { noise } from './cuts.js';
import { reeds } from './reeds.js';
import { LAKE, BANK, SHORE, WEED, HOLE } from './schoollake.js';
import { groundMaterial } from './nature.js';
import { tone, PLAINLAND } from './openland.js';

const LEVEL = -0.55, GROUND = [-300, 300, -300, 600];
/** Map cells (of 300 m) whose ground is the sheet built here. */
export const LAKE_CELLS = new Set(['-1,-1', '0,-1', '-1,0', '0,0', '-1,1', '0,1']);

const len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const area = (r) => r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;

/** Closed sheet of duckweed: a mat of tiny round leaves, lighter and darker, with a few dark gaps. */
function weedMap() {
  return canvasTex(512, 512, (g, w) => {
    g.fillStyle = '#5c7f45'; g.fillRect(0, 0, w, w);
    for (let i = 0; i < 26000; i++) { const x = hash(i, 1, 3) * w, y = hash(i, 2, 3) * w, k = hash(i, 3, 3), r = 1 + k * 1.7; g.fillStyle = k < 0.06 ? '#3c5538' : `hsl(${84 + hash(i, 4, 3) * 18},${32 + hash(i, 5, 3) * 14}%,${36 + hash(i, 6, 3) * 20}%)`; g.beginPath(); g.arc(x, y, r, 0, 6.3); g.fill(); }
  }, { repeat: true });
}

export function buildLakeside(world) {
  const { M, root } = world, group = new THREE.Group(); group.name = 'lakeside'; root.add(group);
  const put = (mesher, mat, name) => { const m = mesher.build(mat, { cast: false }); m.name = name; m.receiveShadow = true; group.add(m); return m; };
  // ---- the ground of the town round plot and lake
  const [x0, x1, z0, z1] = GROUND, land = new Mesher(), S = 10, near = [Math.floor(Math.min(...HOLE.map(p => p[0])) / S) * S - S, Math.ceil(Math.max(...HOLE.map(p => p[0])) / S) * S + S, Math.floor(Math.min(...HOLE.map(p => p[1])) / S) * S - S, Math.ceil(Math.max(...HOLE.map(p => p[1])) / S) * S + S];      // the same ground as in the map cells: tinted every 10 m, round the hole in one tint
  const bare = { cfg: {}, data: {} }, tint = (x, z) => { const k = Math.min(1, Math.max(near[0] - x, x - near[1], near[2] - z, z - near[3], 0) / 40), c = tone(bare, x, z); return c.map((v, i) => PLAINLAND[i] + (v - PLAINLAND[i]) * k); }, C = new Map(), at = (x, z) => { const k = x * 1000 + z; if (!C.has(k)) C.set(k, tint(x, z)); return C.get(k); };
  land.poly([[near[0], near[2]], [near[1], near[2]], [near[1], near[3]], [near[0], near[3]]], 0, PLAINLAND, 7, [HOLE]); for (let x = x0; x < x1; x += S) for (let z = z0; z < z1; z += S) if (x < near[0] || x >= near[1] || z < near[2] || z >= near[3]) for (const [a, b] of [[0, 0], [0, S], [S, S], [0, 0], [S, S], [S, 0]]) land.vert([x + a, 0, z + b], [0, 1, 0], [(x + a) / 7, (z + b) / 7], at(x + a, z + b));
  put(land, groundMaterial(), 'schoolGround');
  // ---- water and duckweed
  const water = new Mesher(); water.poly(LAKE, LEVEL, [1, 1, 1], 900); put(water, world.lakeWater, 'water');
  const n = WEED.length, edge = []; for (let k = 1; k < 24; k++) { const a = WEED[n - 1], b = WEED[0], t = k / 24, L = len(a, b), o = (noise(k * 0.7, 3, 5) - 0.5) * 7 + (noise(k * 2.3, 8, 5) - 0.5) * 2.5; edge.push([a[0] + (b[0] - a[0]) * t - (b[1] - a[1]) / L * o, a[1] + (b[1] - a[1]) * t + (b[0] - a[0]) / L * o]); }
  const weed = new Mesher(); weed.poly([...WEED, ...edge], LEVEL + 0.02, [1, 1, 1], 3.2);
  put(weed, new THREE.MeshStandardMaterial({ map: weedMap(), roughness: 0.92, name: 'duckweed' }), 'duckweed');
  // ---- the natural banks: grass that falls to mud under the water, in points every two to three metres
  const way = [SHORE.at(-1), ...BANK, SHORE[0]];      // it joins the embankment at both ends
  const turn = area(LAKE) > 0 ? 1 : -1, P = []; for (let i = 0; i + 1 < way.length; i++) { const a = way[i], b = way[i + 1], m = Math.max(1, Math.round(len(a, b) / 2.6)); for (let k = 0; k < m; k++) P.push([a[0] + (b[0] - a[0]) * k / m, a[1] + (b[1] - a[1]) * k / m]); } P.push(way.at(-1));
  const N = P.map((_, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], L = len(a, b) || 1; return [-(b[1] - a[1]) / L * turn, (b[0] - a[0]) / L * turn]; });      // towards the water
  const step = (i, d, y) => { const q = P[i], k = N[i]; return [q[0] + k[0] * d, y, q[1] + k[1] * d]; };
  const row = (i) => { const a = noise(P[i][0] / 7, P[i][1] / 7, 21), b = noise(P[i][0] / 5, P[i][1] / 5, 22); return [step(i, -0.25, 0.006), step(i, 0.5 + a * 0.7, -0.1 - b * 0.12), step(i, 1.2 + a * 1.1, -0.5), step(i, 2.1 + a * 1.6, -0.85)]; };
  const TONE = [[0.8, 0.86, 0.62], [0.62, 0.62, 0.42], [0.4, 0.33, 0.22], [0.2, 0.17, 0.12]], bank = new Mesher(); let run = 0;
  for (let i = 0; i + 1 < P.length; i++) {
    const A = row(i), B = row(i + 1), L = len(P[i], P[i + 1]); for (let j = 0; j < 3; j++) {
      const q = turn > 0 ? [A[j], B[j], B[j + 1], A[j + 1]] : [B[j], A[j], A[j + 1], B[j + 1]], c = [TONE[j], TONE[j], TONE[j + 1], TONE[j + 1]], u = turn > 0 ? [run, run + L, run + L, run] : [run + L, run, run, run + L], v = [j, j, j + 1, j + 1];
      for (const e of [0, 2, 1, 0, 3, 2]) bank.vert(q[e], [0, 1, 0], [u[e] / 3, v[e] / 3], c[e]);
    }
    run += L;
  }
  const mud = M.grass.clone(); mud.name = 'lakeBank'; mud.vertexColors = true; mud.side = THREE.DoubleSide; put(bank, mud, 'lakeBank');
  for (let i = 0; i + 1 < way.length; i++) world.coll.seg(way[i], way[i + 1], 0.4, -2, 2);      // nobody walks into the lake
  // ---- reeds on the natural banks, in pieces that region.js shows near the player
  const own = { close: [], inB: () => true }, ring = turn > 0 ? LAKE : LAKE.slice().reverse(), stone = new Set(SHORE.map(p => p.join()));
  reeds(own, { root: group }, { r: ring, water: LEVEL + 0.03, tall: 1.45 }, (i) => stone.has(ring[i].join()) || stone.has(ring[(i + 1) % ring.length].join()), () => []);
  group.traverse(o => { o.matrixAutoUpdate = false; o.updateMatrix(); });
  world.lakeside = own;
}
