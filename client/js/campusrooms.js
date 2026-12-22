// Rooms that are no classes: toilets, sick room, art room, canteen – tiles, fittings and furniture. They use the materials that their
// building has anyway (campussheets.js for everything painted).
import * as THREE from 'three';
import { Frame, wallRects } from './kit.js';
import { quads, softBox, turned, wallRim, raised, tubeLamp } from './campuskit.js';
import { plate } from './campussheets.js';
import { skirting, waterPlace } from './campusclass.js';
import { rods } from './campusgate.js';
import { stick } from './campussport.js';

/** One material for many small things of plain colours: a strip of coloured squares; dab() points all corners of a geometry at one of them. */
export function palette(colours) {
  const n = colours.length, c = document.createElement('canvas'); c.width = n * 8; c.height = 8; const g = c.getContext('2d'); colours.forEach((s, i) => { g.fillStyle = s; g.fillRect(i * 8, 0, 8, 8); });
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.magFilter = map.minFilter = THREE.NearestFilter; map.generateMipmaps = false;
  return { mat: new THREE.MeshStandardMaterial({ map, roughness: 0.8, name: 'palette' }), dab: (geo, col) => { const a = geo.attributes.uv, u = (colours.indexOf(col) + 0.5) / n; for (let i = 0; i < a.count; i++) a.setXY(i, u, 0.5); return geo; } };
}

/** Toilets: tiles to 1.5 m, wash basins with a mirror on the side wall (the door stays free), three cubicles at the window, the middle one open. */
export function washroom(W, f, uL, vL, y, doors) {
  const M = W.M, b = W.b, v0 = vL - 1.55, n = 3, w = (uL - 0.2) / n, top = y + 2, q = [], P = (u, h, v) => { const [x, z] = f.p(u, v); return [x, h, z]; }, back = [-f.nx, 0, -f.nz], side = [f.dx, 0, f.dz];
  skirting(W, f, uL, vL, y, doors, 1.5, M.floor, 0.8); for (const v of [1.15, 1.95, 2.75]) W.put('sink', f, 0.34, v, y, 1, 0); W.boxIn(M.steel, f, 0.1, 0.13, 0.8, 3.1, y + 1.2, y + 1.9); W.coll.frameBox(f, 0.1, 0.58, 0.88, 3.02, y, y + 0.88);
  const board = (a, c, h0, h1, v = v0) => q.push([[P(a, h0, v), P(c, h0, v), P(c, h1, v), P(a, h1, v)], back]);      // (the light blue material is drawn on both sides)
  for (let i = 0; i < n; i++) {
    const a = 0.1 + i * w, m = a + w / 2, d = 0.33; if (i) { q.push([[P(a, y + 0.12, v0), P(a, y + 0.12, vL - 0.1), P(a, top, vL - 0.1), P(a, top, v0)], side]); W.coll.seg(f.p(a, v0), f.p(a, vL - 0.1), 0.06, y, top); }
    board(a, m - d, y + 0.12, top); board(m + d, a + w, y + 0.12, top);
    if (i !== 1) { board(m - d + 0.012, m + d - 0.012, y + 0.17, top - 0.05, v0 + 0.02); W.coll.seg(f.p(a, v0), f.p(a + w, v0), 0.06, y, top); continue; }
    q.push([[P(m - d, y + 0.17, v0), P(m - d, y + 0.17, v0 + 0.64), P(m - d, top - 0.05, v0 + 0.64), P(m - d, top - 0.05, v0)], side]); W.coll.seg(f.p(a, v0), f.p(m - d, v0), 0.06, y, top); W.coll.seg(f.p(m + d, v0), f.p(a + w, v0), 0.06, y, top);
    const at = (g, v, h) => { const [x, z] = f.p(m, v); b.geo(M.porcelain, g, [x, h, z], [0, f.yaw(0, -1), 0]); };      // (front = -z)
    at(turned([[0.11, 0], [0.09, 0.19], [0.18, 0.36], [0.19, 0.4], [0.12, 0.4], [0.02, 0.27]], 9).scale(1, 1, 1.25), vL - 0.5, y); at(softBox(0.38, 0.34, 0.17, 0.03), vL - 0.2, y + 0.57);
  }
  b.add(M.lightBlue, quads(q)); W.boxIn(M.steel, f, 0.1, uL - 0.1, v0 - 0.02, v0 + 0.02, top, top + 0.035);
}

/** Sick room (four beds stand along the windows): curtains between them, medicine cupboard, eye chart, scales with a height rod, desk, basin. */
export function sickRoom(W, f, uL, vL, y) {
  const M = W.M, b = W.b, cloth = [], P = (u, h, v) => { const [x, z] = f.p(u, v); return [x, h, z]; }, at = (mat, g, u, v, h, fu, fv, rx = 0) => { const [x, z] = f.p(u, v); b.geo(mat, g, [x, h, z], [rx, f.planeRy(fu, fv), 0]); };
  for (const u of [2.5, 4.7, 6.9]) {      // cloth between two beds: hangs from a rail, nobody is stopped by it
    const v0 = vL - 1.75, st = 0.27; for (let j = 0; j < 6; j++) { const p = j % 2 ? 0.05 : -0.05, a = v0 + j * st, l = Math.hypot(0.1, st); cloth.push([[P(u + p, y + 0.32, a), P(u - p, y + 0.32, a + st), P(u - p, y + 1.86, a + st), P(u + p, y + 1.86, a)], [(f.dx * st + f.nx * 2 * p) / l, 0, (f.dz * st + f.nz * 2 * p) / l]]); }
    b.add(M.steel, stick(P(u, y + 1.88, v0 - 0.05), P(u, y + 1.88, vL - 0.1), 0.025)); b.add(M.steel, stick(P(u, y, v0 - 0.05), P(u, y + 1.88, v0 - 0.05), 0.03));
  }
  b.add(M.lightBlue, quads(cloth));
  // white medicine cupboard at the far wall: painted shelves behind glass, two doors below, the first-aid sign on top
  const c = 5.05, face = uL - 0.52; W.boxIn(M.white, f, face, uL - 0.1, c - 0.55, c + 0.55, y, y + 1.86); W.coll.frameBox(f, face, uL - 0.1, c - 0.55, c + 0.55, y, y + 1.86);
  at(M.sheets, plate('meds', 0.98, 1.05, 0.004), face, c, y + 1.24, -1, 0); at(M.frame, wallRim(0.98, 1.05, 0.05, 0.02), face, c, y + 1.24, -1, 0); at(M.frame, new THREE.BoxGeometry(0.05, 1.05, 0.03), face, c, y + 1.24, -1, 0);
  for (const s of [-1, 1]) { at(M.white, raised(0.48, 0.52, 0.03, 0.02), face, c + s * 0.27, y + 0.36, -1, 0); at(M.steel, new THREE.BoxGeometry(0.02, 0.12, 0.03), face - 0.02, c + s * 0.06, y + 0.5, -1, 0); }
  at(M.sheets, plate('aid', 0.34, 0.34, 0.02), uL - 0.1, c, y + 2.2, -1, 0); at(M.sheets, plate('eyes', 0.55, 0.88, 0.012), uL - 0.1, 3.85, y + 1.68, -1, 0);
  // scales with a rod for the height
  at(M.white, softBox(0.36, 0.09, 0.44, 0.02), uL - 0.42, 3.85, y + 0.05, -1, 0); at(M.steel, new THREE.BoxGeometry(0.04, 2.0, 0.03), uL - 0.24, 3.85, y + 1.02, -1, 0); at(M.white, softBox(0.3, 0.12, 0.09, 0.02), uL - 0.26, 3.85, y + 1.16, -1, 0); at(M.steel, new THREE.BoxGeometry(0.05, 0.02, 0.26), uL - 0.36, 3.85, y + 1.72, -1, 0);
  // desk for the examination (its back to the wall) and a chair for the patient; a basin by the corridor wall
  const yaw = W.put('tdesk', f, uL - 1.2, 2.4, y, -1, 0); W.coll.frameBox(f, uL - 1.55, uL - 0.85, 1.7, 3.1, y, y + 0.8); W.seatLocal(f, uL - 1.2, 2.4, y, yaw, 0, 0.55, 0.46);
  { const [x, z] = f.p(uL - 2.15, 2.4), r = f.yaw(1, 0); W.inst.place('chairBlue', x, y, z, r); W.seatAt(x, y, z, r, 0.46); }
  W.put('sink', f, 6.65, 0.34, y, 0, 1); b.add(M.floor, quads([[[P(6.2, y + 0.75, 0.113), P(7.1, y + 0.75, 0.113), P(7.1, y + 1.35, 0.113), P(6.2, y + 1.35, 0.113)], [f.nx, 0, f.nz], 0.8]]));
}

/** What is painted on the easel at (x, z): i chooses the picture. yaw = the easel's, front of the canvas = +z. */
export function painting(W, x, y, z, yaw, i) { const s = Math.sin(yaw) * 0.012, c = Math.cos(yaw) * 0.012; W.b.geo(W.M.sheets, plate('art' + (i % 3 + 1), 0.62, 0.8, 0.002), [x + s, y + 1.15, z + c], [-0.08, yaw, 0]); }

/** Inside of the canteen: tiles up to 1.5 m, light paint above, white ceiling with lamps, the menu board on its rods, wash trough and tray rack beside the
 *  east door. walls = [[P, Q, openings, inward normal], …]. */
export function canteenRoom(W, { xm, x1, z0, z1, y, top, walls }) {
  const M = W.M, b = W.b, tiles = [], paint = [], E = 1.5;
  for (const [A, B, ops, n] of walls) {
    const L = Math.hypot(B[0] - A[0], B[1] - A[1]), at = (a, h) => [A[0] + (B[0] - A[0]) / L * a + n[0] * 0.112, h, A[1] + (B[1] - A[1]) / L * a + n[1] * 0.112];
    for (const r of wallRects(0.1, L - 0.1, y, top, ops)) for (const [h0, h1, to, tile] of [[r.y0, Math.min(r.y1, y + E), tiles, 0.8], [Math.max(r.y0, y + E), r.y1, paint, 2]]) if (h1 > h0 + 0.001) to.push([[at(r.a0, h0), at(r.a1, h0), at(r.a1, h1), at(r.a0, h1)], [n[0], 0, n[1]], tile]);
  }
  b.add(M.floor, quads(tiles)); b.add(M.white, quads(paint)); b.prism(M.ceil, [[xm + 0.1, z0 + 0.1], [x1 - 0.1, z0 + 0.1], [x1 - 0.1, z1 - 0.1], [xm + 0.1, z1 - 0.1]], top - 0.03, top, { top: false, sides: false, tile: 3 });
  for (let x = xm + 2; x < x1; x += 3.2) for (let z = z0 + 3; z < z1; z += 4) { const [box, tube] = tubeLamp(1.2); b.geo(M.white, box, [x, top - 0.03, z]); b.geo(M.tube, tube, [x, top - 0.03, z]); }
  // trays come back into an open rack; next to it a steel trough to wash one's hands
  const rx = x1 - 0.42, rz = z1 - 7.62; b.geo(M.steel, rods([[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([p, q]) => [p * 0.27, q * 0.5]), [[0.016, 0], [0.016, 1.5]]), [rx, y, rz]);
  for (let i = 0; i < 5; i++) { const h = y + 0.22 + i * 0.29; b.box(M.steel, 0.56, 0.02, 1.02, rx, h, rz, { tile: 1 }); for (const s of i === 3 ? [-1] : [-1, 1]) b.geo(M.orange, softBox(0.4, 0.025 + (i % 2) * 0.03, 0.3, 0.01), [rx - 0.02, h + 0.03 + (i % 2) * 0.015, rz + s * 0.24]); }
  W.coll.aabb(rx - 0.3, rx + 0.3, rz - 0.53, rz + 0.53, y, y + 1.5); waterPlace(W, [x1 - 0.1, z1 - 6.75], [x1 - 0.1, z1 - 5.05], new Frame(x1 - 0.1, z1 - 6, 0, 1, 1), y, { label: null, foot: M.white }); return [rx, rz];
}
