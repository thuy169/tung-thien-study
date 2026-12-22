// Fewer triangles for the same shape. Edges are collapsed in rounds, the cheapest first, for as long as the surface moves by less
// than eps metres (error quadrics). A corner only ever moves onto another corner, so whatever belongs to the corners that stay
// (normal, bone weights, place in a picture) stays exact. Plain numbers in, plain numbers out; used for the people (body.js, bodylod.js).

/** Runs a generator to its end at a stroke. (The long jobs here are generators, so that they can be spread over many frames.) */
export function finish(it) { for (;;) { const r = it.next(); if (r.done) return r.value; } }

/**
 * P: corners [x, y, z, …], I: triangles, eps: allowed error in metres. → the triangles that are left (numbers of the old corners)
 * N: normals; every corner that disappears hands its own over, so a coarse figure is shaded like the average of what was there.
 * tag: a class per corner. Corners of different classes never merge; with `apart` they may, but classes 1 and 2 never share a triangle.
 */
export function* simplify(P, I, eps, { N = null, tag = null, apart = false, flip = 0.35 } = {}) {
  const n = P.length / 3, lim = eps * eps, Q = new Float64Array(n * 10), W = new Float64Array(n), T = [0, 0, 0];
  const off = new Uint32Array(n + 1), at = new Uint32Array(n), kind = new Uint8Array(n), mate = new Int32Array(n), to = new Uint32Array(n), lock = new Uint8Array(n);
  const idx = Uint32Array.from(I); let m = idx.length;
  const adj = new Uint32Array(m), A = new Uint32Array(m), Z = new Uint32Array(m), E = new Float32Array(m), bits = new Uint32Array(E.buffer), ord = new Uint32Array(m), hist = new Uint32Array(2049);
  const cross = (a, b, c) => { const x = P[a * 3], y = P[a * 3 + 1], z = P[a * 3 + 2], ux = P[b * 3] - x, uy = P[b * 3 + 1] - y, uz = P[b * 3 + 2] - z, vx = P[c * 3] - x, vy = P[c * 3 + 1] - y, vz = P[c * 3 + 2] - z; T[0] = uy * vz - uz * vy; T[1] = uz * vx - ux * vz; T[2] = ux * vy - uy * vx; };
  const plane = (v, a, b, c, d, w) => { const o = v * 10; Q[o] += w * a * a; Q[o + 1] += w * b * b; Q[o + 2] += w * c * c; Q[o + 3] += w * a * b; Q[o + 4] += w * a * c; Q[o + 5] += w * b * c; Q[o + 6] += w * a * d; Q[o + 7] += w * b * d; Q[o + 8] += w * c * d; Q[o + 9] += w * d * d; };
  /** Mean squared distance of corner b from everything that corner a stands for. */
  const cost = (a, b) => { const o = a * 10, x = P[b * 3], y = P[b * 3 + 1], z = P[b * 3 + 2]; return W[a] > 0 ? Math.abs(x * x * Q[o] + y * y * Q[o + 1] + z * z * Q[o + 2] + 2 * (x * y * Q[o + 3] + x * z * Q[o + 4] + y * z * Q[o + 5] + x * Q[o + 6] + y * Q[o + 7] + z * Q[o + 8]) + Q[o + 9]) / W[a] : 0; };
  for (let i = 0; i < m; i += 3) {
    const a = idx[i], b = idx[i + 1], c = idx[i + 2]; cross(a, b, c); const l = Math.hypot(T[0], T[1], T[2]); if (l < 1e-14) continue;
    const x = T[0] / l, y = T[1] / l, z = T[2] / l, d = -(x * P[a * 3] + y * P[a * 3 + 1] + z * P[a * 3 + 2]); plane(a, x, y, z, d, l); plane(b, x, y, z, d, l); plane(c, x, y, z, d, l); W[a] += l; W[b] += l; W[c] += l;
  }
  yield;
  const open = (a, b) => { for (let k = off[b]; k < off[b + 1]; k++) { const t = adj[k] * 3; if ((idx[t] === b && idx[t + 1] === a) || (idx[t + 1] === b && idx[t + 2] === a) || (idx[t + 2] === b && idx[t] === a)) return false; } return true; };
  /** Would a triangle round a turn over (or join two classes that must stay apart) when a moves to b? */
  const spoils = (a, b) => {
    const ax = P[a * 3], ay = P[a * 3 + 1], az = P[a * 3 + 2], bx = P[b * 3], by = P[b * 3 + 1], bz = P[b * 3 + 2];
    for (let k = off[a]; k < off[a + 1]; k++) {
      const t = adj[k] * 3, i0 = to[idx[t]], i1 = to[idx[t + 1]], i2 = to[idx[t + 2]]; let p, q; if (i0 === a) { p = i1; q = i2; } else if (i1 === a) { p = i2; q = i0; } else { p = i0; q = i1; }
      if (p === a || q === a || p === b || q === b || p === q) continue;
      if (apart && ((tag[b] === 1 && (tag[p] === 2 || tag[q] === 2)) || (tag[b] === 2 && (tag[p] === 1 || tag[q] === 1)))) return true;
      const px = P[p * 3], py = P[p * 3 + 1], pz = P[p * 3 + 2], ex = P[q * 3] - px, ey = P[q * 3 + 1] - py, ez = P[q * 3 + 2] - pz, ux = ax - px, uy = ay - py, uz = az - pz, vx = bx - px, vy = by - py, vz = bz - pz;
      const nx = ey * uz - ez * uy, ny = ez * ux - ex * uz, nz = ex * uy - ey * ux, mx = ey * vz - ez * vy, my = ez * vx - ex * vz, mz = ex * vy - ey * vx;
      if (nx * mx + ny * my + nz * mz <= flip * Math.sqrt((nx * nx + ny * ny + nz * nz) * (mx * mx + my * my + mz * mz))) return true;
    }
    return false;
  };
  for (let first = true; ; first = false) {
    // the triangles round every corner
    off.fill(0); for (let i = 0; i < m; i++) off[idx[i] + 1]++; for (let i = 0; i < n; i++) { off[i + 1] += off[i]; at[i] = off[i]; } for (let i = 0; i < m; i++) adj[at[idx[i]]++] = (i / 3) | 0;
    // an open edge keeps its line: its corners only slide along it (1), or stay where several edges meet (2)
    kind.fill(0); mate.fill(-1);
    for (let i = 0; i < m; i += 3) for (let k = 0; k < 3; k++) {
      const a = idx[i + k], b = idx[i + (k + 1) % 3]; if (!open(a, b)) continue; kind[a] = kind[a] ? 2 : 1; mate[a] = b; if (!first) continue;
      cross(idx[i], idx[i + 1], idx[i + 2]); const ex = P[b * 3] - P[a * 3], ey = P[b * 3 + 1] - P[a * 3 + 1], ez = P[b * 3 + 2] - P[a * 3 + 2]; let x = ey * T[2] - ez * T[1], y = ez * T[0] - ex * T[2], z = ex * T[1] - ey * T[0]; const l = Math.hypot(x, y, z); if (l < 1e-14) continue;
      x /= l; y /= l; z /= l; const d = -(x * P[a * 3] + y * P[a * 3 + 1] + z * P[a * 3 + 2]), w = (ex * ex + ey * ey + ez * ez) * 6; plane(a, x, y, z, d, w); plane(b, x, y, z, d, w);
    }
    yield;
    let c = 0;
    for (let i = 0; i < m; i += 3) for (let k = 0; k < 3; k++) {
      const a = idx[i + k], b = idx[i + (k + 1) % 3]; if ((a > b && !kind[a] && !kind[b]) || (tag && !apart && tag[a] !== tag[b])) continue;      // (every inner edge once)
      const line = mate[a] === b || mate[b] === a, ab = !kind[a] || (kind[a] === 1 && line), ba = !kind[b] || (kind[b] === 1 && line); if (!ab && !ba) continue;
      const e1 = ab ? cost(a, b) : Infinity, e2 = ba ? cost(b, a) : Infinity, e = Math.min(e1, e2); if (e > lim) continue; if (e1 <= e2) { A[c] = a; Z[c] = b; } else { A[c] = b; Z[c] = a; } E[c++] = e;
    }
    if (!c) break; yield;
    // cheapest first: sorted by the size of the number (its exponent and three more bits)
    hist.fill(0); for (let i = 0; i < c; i++) hist[(bits[i] >>> 20) + 1]++; for (let i = 0; i < 2048; i++) hist[i + 1] += hist[i]; for (let i = 0; i < c; i++) ord[hist[bits[i] >>> 20]++] = i;
    for (let i = 0; i < n; i++) to[i] = i; lock.fill(0); let done = 0; const goal = Math.max(8, (c / 3) | 0), cut = c > 60 ? E[ord[(c * 0.45) | 0]] * 1.5 : Infinity;      // the dear ones wait: the next round may offer something cheaper
    for (let q = 0; q < c; q++) {
      const i = ord[q], a = A[i], b = Z[i]; if (E[i] > cut && done > goal * 0.1) break; if (lock[a] || lock[b] || spoils(a, b)) continue;
      to[a] = b; lock[a] = lock[b] = 1; for (let k = 0; k < 10; k++) Q[b * 10 + k] += Q[a * 10 + k]; W[b] += W[a]; if (N) for (let k = 0; k < 3; k++) N[b * 3 + k] += N[a * 3 + k]; if (++done >= goal) break;
    }
    if (!done) break;
    let w = 0; for (let i = 0; i < m; i += 3) { const a = to[idx[i]], b = to[idx[i + 1]], d = to[idx[i + 2]]; if (a === b || b === d || a === d) continue; idx[w++] = a; idx[w++] = b; idx[w++] = d; } m = w; yield;
  }
  return idx.slice(0, m);
}

/** Only the corners that the triangles use: { from: their old numbers, I: the triangles with new numbers }. */
export function compact(I, n) {
  const to = new Int32Array(n).fill(-1), out = new Uint32Array(I.length), from = []; for (let i = 0; i < I.length; i++) { const v = I[i]; if (to[v] < 0) { to[v] = from.length; from.push(v); } out[i] = to[v]; } return { from, I: out };
}

/** Corners at the same place become one (round shapes and boxes are made with doubled corners): { P, N, I }. */
export function weld(P, N, I) {
  const n = P.length / 3, map = new Map(), to = new Uint32Array(n), p = [], q = [];
  for (let i = 0; i < n; i++) { const k = Math.round(P[i * 3] * 2e4) + ',' + Math.round(P[i * 3 + 1] * 2e4) + ',' + Math.round(P[i * 3 + 2] * 2e4); let j = map.get(k); if (j === undefined) { map.set(k, j = p.length / 3); p.push(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); q.push(0, 0, 0); } for (let c = 0; c < 3; c++) q[j * 3 + c] += N[i * 3 + c]; to[i] = j; }
  const out = [], m = I ? I.length : n; for (let i = 0; i + 2 < m; i += 3) { const a = to[I ? I[i] : i], b = to[I ? I[i + 1] : i + 1], c = to[I ? I[i + 2] : i + 2]; if (a !== b && b !== c && a !== c) out.push(a, b, c); }
  return { P: Float32Array.from(p), N: Float32Array.from(q), I: Uint32Array.from(out) };
}

/** Lids on all openings (the hem of a skirt, the back of a ribbon): a closed shape has no inside to draw and throws a whole shadow. */
export function lids(I) {
  const next = new Map(), edge = new Set(), key = (a, b) => a * 1048576 + b, out = Array.from(I); for (let i = 0; i < I.length; i += 3) for (let k = 0; k < 3; k++) edge.add(key(I[i + k], I[i + (k + 1) % 3]));
  for (let i = 0; i < I.length; i += 3) for (let k = 0; k < 3; k++) { const a = I[i + k], b = I[i + (k + 1) % 3]; if (!edge.has(key(b, a))) next.set(b, a); }
  while (next.size) { const s = next.keys().next().value, loop = []; for (let v = s; next.has(v); ) { loop.push(v); const u = next.get(v); next.delete(v); v = u; } for (let i = 1; i + 1 < loop.length; i++) out.push(loop[0], loop[i], loop[i + 1]); }
  return Uint32Array.from(out);
}

/** The surface of a mesh in square metres. */
export function area(P, I) { let s = 0; for (let i = 0; i < I.length; i += 3) { const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2]; s += Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx) / 2; } return s; }
