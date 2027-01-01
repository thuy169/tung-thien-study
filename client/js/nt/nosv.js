// Lanes that nobody could look into on Street View: closed at their mouth by a wall that is not to be seen (data/nosv.json: [x1, z1, x2, z2, on], metres; made by tools/nosv.mjs).
// data/nosv-in.json tells what lies behind: in = the closed lanes of a cell [width, x, z, x, z …], deep = squares of 10 m more than 40 m from the mouth (no lamps, small things or walls to bump into there), out = a spot in the open street before each wall.
let W = null, I = { in: {}, deep: {}, out: [] }, C = 300; const by = new Map(), deep = new Map();
export async function loadNosv(cell) {
  C = cell; const get = (f, no) => fetch('data/' + f).then(r => r.ok ? r.json() : no).catch(() => no); [W, I] = await Promise.all([get('nosv.json', []), get('nosv-in.json', I)]);
  for (const w of W) { if (!w[4]) continue; const k = Math.floor((w[0] + w[2]) / 2 / C) + ',' + Math.floor((w[1] + w[3]) / 2 / C); if (!by.has(k)) by.set(k, []); by.get(k).push(w); }
  for (const k in I.deep) deep.set(k, new Set(I.deep[k]));
}
export const nosvOf = (k) => by.get(k) || [];
/** Far inside a closed lane: drawn, but nobody gets there. */
export const nosvDeep = (x, z) => { const i = Math.floor(x / C), j = Math.floor(z / C), s = deep.get(i + ',' + j); return !!s && s.has(Math.floor((z - j * C) / 10) * 30 + Math.floor((x - i * C) / 10)); };
const dist = (x, z, a, b, c, d) => { const u = c - a, v = d - b, t = Math.max(0, Math.min(1, ((x - a) * u + (z - b) * v) / (u * u + v * v || 1))); return Math.hypot(x - a - u * t, z - b - v * t); };
const wallAt = (x, z) => { let d = 99; const i = Math.floor(x / C), j = Math.floor(z / C); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const w of nosvOf((i + a) + ',' + (j + b))) d = Math.min(d, dist(x, z, w[0], w[1], w[2], w[3])); return d; };
export function inside(x, z) {
  if (nosvDeep(x, z)) return true; const i = Math.floor(x / C), j = Math.floor(z / C); let hit = false; for (let a = -1; a < 2 && !hit; a++) for (let b = -1; b < 2 && !hit; b++) for (const [w, ...p] of I.in[(i + a) + ',' + (j + b)] || []) { for (let k = 0; k + 3 < p.length; k += 2) if (dist(x, z, p[k], p[k + 1], p[k + 2], p[k + 3]) < w / 2 + 0.3) { hit = true; break; } if (hit) break; }
  return hit && wallAt(x, z) > 3;
}
let said = -1e9, ok = null, next = 0;
/** Every picture: a word when the player touches such a wall, and back to the street when he stands behind it all the same (built round him, jumped into, or come across a field). */
export function watch(player, world, toast, now = performance.now()) {
  if (!W || player.ride) { ok = null; return; } if (now < next) return; next = now + 120; const p = player.pos; if (p.y > 12) return;
  const say = () => { if (now - said > 6000) { said = now; toast('🚧 Ngõ này chưa mở.', '', 2500); } };
  if (wallAt(p.x, p.z) < (player.bike ? 1.9 : 0.75)) say(); if (!inside(p.x, p.z)) { ok = [p.x, p.z]; return; } said = -1e9; say(); let to = ok && Math.hypot(ok[0] - p.x, ok[1] - p.z) < 15 ? ok : null;
  if (!to) { let d = 1e9; for (const o of I.out) { const e = Math.hypot(o[0] - p.x, o[1] - p.z); if (e < d) { d = e; to = o; } } } if (!to) return; const bike = player.bike; player.teleport(to[0], world.heightAt(to[0], to[1], 30), to[1], undefined, true); player.bike = bike; ok = null;
}
