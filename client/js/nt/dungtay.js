// What tools/dung-tay.mjs sets out by hand and boxes alone cannot show: boards with words (d.tx), pitched and mansard roofs (d.rf), bars in any direction (d.br).
// tx: [x, z, dx, dz, half width, y0, y1, words ('|' starts a new line), ground ('' = letters only), letters, both sides?]; dx, dz: to the reader's right; x, z in tenths of metres.
// rf: [x, z, dx, dz, half length, half depth, y0, rise, how far the top steps in along the length and the depth, colour, colour of the flat top].
// br: [x1, y1, z1, x2, y2, z2, half thickness, colour], everything in metres.
import * as THREE from 'three';
import { Mesher, lin, canvasTex } from '../townkit.js';

/** Boards of one cell, in one texture. */
export function boards(list, root, own) {
  if (!list?.length) return; const W = 1024, B = []; let x = 0, y = 0, row = 0;
  for (const t of list) { const n = t[7].split('|').length, h = 56 * n + 16, w = Math.min(W, Math.max(32, Math.round(h * t[4] * 2 / Math.max(0.1, t[6] - t[5])))); if (x + w > W) { x = 0; y += row; row = 0; } B.push([x, y, w, h]); x += w; row = Math.max(row, h); }
  const H = 2 ** Math.ceil(Math.log2(y + row)), tex = canvasTex(W, H, (g) => {
    g.clearRect(0, 0, W, H); g.textAlign = 'center'; g.textBaseline = 'middle';
    list.forEach((t, i) => { const [a, b, w, h] = B[i], L = t[7].split('|'); if (t[8]) { g.fillStyle = t[8]; g.fillRect(a, b, w, h); g.strokeStyle = t[9]; g.lineWidth = 2; if (t[6] - t[5] > 0.9) g.strokeRect(a + 5, b + 5, w - 10, h - 10); } g.fillStyle = t[9]; g.font = 'bold 46px Arial, sans-serif'; L.forEach((s, k) => { const m = g.measureText(s).width, r = Math.min(1.25, (w - 22) / m); g.save(); g.translate(a + w / 2, b + h * (k + 0.5) / L.length + 2); g.scale(r, 1); g.fillText(s, 0, 0); g.restore(); }); });
  }), M = new Mesher();
  list.forEach((t, i) => {
    const [a, b, w, h] = B[i], uv = [(a + 1) / W, 1 - (b + h - 1) / H, (a + w - 1) / W, 1 - (b + 1) / H], X = t[0] / 10, Z = t[1] / 10; for (const s of t[10] ? [1, -1] : [1]) { const dx = t[2] * s, dz = t[3] * s, o = t[10] ? t[10] === 1 ? 0.012 : t[10] : 0, nx = -dz, nz = dx, x0 = X + nx * o, z0 = Z + nz * o, u = t[4]; M.quad([x0 - dx * u, t[5], z0 - dz * u], [x0 + dx * u, t[5], z0 + dz * u], [x0 + dx * u, t[6], z0 + dz * u], [x0 - dx * u, t[6], z0 - dz * u], uv, [1, 1, 1], [nx, 0, nz]); }
  });
  const mat = new THREE.MeshStandardMaterial({ map: tex, vertexColors: true, roughness: 0.6, alphaTest: list.some(t => !t[8]) ? 0.4 : 0, name: 'handBoards' }); own.push(mat); root.add(M.build(mat, { cast: false }));
}
/** Roofs, drawn into the mesh of plain colours. */
export function roofs(list, M) {
  for (const [x, z, dx, dz, hu, hv, y0, rise, iu, iv, col, top] of list || []) {
    const P = (u, v, y) => [x / 10 + dx * u - dz * v, y, z / 10 + dz * u + dx * v], c = lin(col), y1 = y0 + rise, a = Math.max(0, hu - iu), b = Math.max(0, hv - iv), lo = [P(-hu, -hv, y0), P(hu, -hv, y0), P(hu, hv, y0), P(-hu, hv, y0)], hi = [P(-a, -b, y1), P(a, -b, y1), P(a, b, y1), P(-a, b, y1)], N = [[dz, -dx], [dx, dz], [-dz, dx], [-dx, -dz]], S = [iv, iu, iv, iu];
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, l = Math.hypot(rise, S[i]) || 1, n = [N[i][0] * rise / l, S[i] / l, N[i][1] * rise / l], k = i % 2 ? 0.9 : 1; M.quad(lo[i], lo[j], hi[j], hi[i], null, c.map(v => v * k), n); }
    if (a > 0.05 && b > 0.05) M.quad(hi[0], hi[1], hi[2], hi[3], null, lin(top || col), [0, 1, 0]); M.quad(lo[3], lo[2], lo[1], lo[0], null, c.map(v => v * 0.5), [0, -1, 0]);
  }
}
/** Bars from point to point: frames, trusses, globes of wire. */
export function bars(list, M) {
  for (const [x1, y1, z1, x2, y2, z2, r, col] of list || []) {
    const a = new THREE.Vector3(x1, y1, z1), b = new THREE.Vector3(x2, y2, z2), d = b.clone().sub(a).normalize(), s = new THREE.Vector3(0, 1, 0); if (Math.abs(d.y) > 0.95) s.set(1, 0, 0); s.cross(d).normalize().multiplyScalar(r); const t = d.clone().cross(s), c = lin(col), K = [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([p, q]) => s.clone().multiplyScalar(p).add(t.clone().multiplyScalar(q)));
    for (let i = 0; i < 4; i++) { const p = K[i], q = K[(i + 1) % 4], n = p.clone().add(q).normalize(), A = (e, o) => [e.x + o.x, e.y + o.y, e.z + o.z]; M.quad(A(a, p), A(b, p), A(b, q), A(a, q), null, c, [n.x, n.y, n.z]); }
  }
}
