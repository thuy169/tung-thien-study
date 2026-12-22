// Furniture for practical lessons: laboratory bench, microscope, fume cupboard, STEM work bench, piano, guitars, easel and still life. Small plain-coloured parts share one palette material, painted fronts are cells of campussheets.js.
import * as THREE from 'three';
import { softBox, ringMould, turned, raised, openFrame, pane, without, quads } from './campuskit.js';
import { plate } from './campussheets.js';
import { palette } from './campusrooms.js';
import { rods } from './campusgate.js';
import { pipe, stick } from './campussport.js';

const T = 0.9, FLAT = [-Math.PI / 2, 0, 0];      // height of the bench tops (the sets of equipment stand on it); a picture lying on its back
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const RED = '#d8402f', YELLOW = '#f2c230', BLUE = '#2f74c9', ORANGE = '#e9782b', GREEN = '#3f8f4a', BLACK = '#1b1d21', WHITE = '#f3f3ef', STEEL = '#b9bfc6', WOOD = '#8a5a30';

export function defineLabs(I, M) {
  const P = palette([RED, YELLOW, BLUE, ORANGE, GREEN, BLACK, WHITE, STEEL, WOOD]), paint = (b, col, g, at = [0, 0, 0], rot) => b.geo(P.mat, P.dab(g, col), at, rot);
  // laboratory bench 2.5 × 0.8 m, front = -z: cupboard on a foot, side panels, room for the knees of the pupils, who sit at +z
  I.define('labBench', b => {
    without(b.box(M.white, 2.32, 0.78, 0.44, 0, 0.47, -0.12), 2, 3, 5); b.geo(M.sheets, plate('bench', 2.32, 0.78, 0), [0, 0.47, -0.341], [0, Math.PI, 0]);
    without(b.box(M.black, 2.26, 0.08, 0.37, 0, 0.04, -0.12), 2, 3); for (const x of [-1.18, 1.18]) without(b.box(M.white, 0.04, 0.86, 0.72, x, 0.43, 0), 2, 3);
    b.add(M.black, ringMould(1.25, 0.4, [[0, 0.86], [0, 0.89], [-0.01, T], [-0.4, T]]));
    // cup sink with its tap at the front edge and the pupils' books at the back edge: the equipment needs the middle
    b.geo(M.sheets, plate('basin', 0.32, 0.14, 0), [0, T + 0.003, -0.305], FLAT); for (const [x, r] of [[-0.8, 0.08], [0.8, -0.1]]) b.geo(M.sheets, plate('page', 0.26, 0.18, 0), [x, T + 0.003, 0.3], [-Math.PI / 2, r, 0]);
    const bend = [[0.21, T], [0.21, 1.13], [0.17, 1.19], [0.09, 1.19], [0.06, 1.13]]; for (let i = 1; i < bend.length; i++) b.add(M.steel, pipe([...bend[i - 1], -0.305], [...bend[i], -0.305], 0.011, 4));
  });
  // microscope on such a bench: foot, curved arm, stage, objective, slanting tube towards the pupil
  I.define('microscope', b => {
    const arm = [[-0.095, 0.02], [-0.055, 0.02], [-0.052, 0.175], [-0.03, 0.215], [0.022, 0.23], [0.022, 0.262], [-0.02, 0.27], [-0.07, 0.25], [-0.095, 0.2]].map(p => new THREE.Vector2(...p));
    b.geo(M.white, new THREE.ExtrudeGeometry(new THREE.Shape(arm), { depth: 0.044, bevelEnabled: false }).translate(0, 0, -0.022).rotateY(-Math.PI / 2), [0, T, 0]);
    without(b.box(M.black, 0.15, 0.03, 0.2, 0, T + 0.015, 0), 3); b.box(M.black, 0.12, 0.012, 0.11, 0, T + 0.115, 0); b.geo(M.black, new THREE.CylinderGeometry(0.02, 0.008, 0.085, 6, 1, true), [0, T + 0.19, 0]);
    b.add(M.white, pipe([0, T + 0.25, 0], [0, T + 0.33, 0.08], 0.017, 7)); b.add(M.black, pipe([0, T + 0.325, 0.075], [0, T + 0.36, 0.11], 0.021, 7)); b.geo(M.black, new THREE.CircleGeometry(0.021, 7), [0, T + 0.36, 0.11], [-Math.PI / 4, 0, 0]);
    b.geo(M.black, new THREE.CylinderGeometry(0.02, 0.02, 0.085, 7), [0, T + 0.06, -0.075], [0, 0, Math.PI / 2]);
  });
  // STEM work bench against a wall (at -z): board with holes for the tools, small parts, breadboard, multimeter, soldering station
  I.define('stemBench', b => {
    b.geo(M.wood, softBox(1.6, 0.05, 0.8, 0.008), [0, 0.875, 0]); b.add(M.steel, rods([[-0.74, -0.34], [0.74, -0.34], [-0.74, 0.34], [0.74, 0.34]], [[0.022, 0], [0.022, 0.85]])); b.box(M.steel, 1.46, 0.025, 0.66, 0, 0.25, 0); b.geo(M.sheets, plate('peg', 1.6, 0.7, 0.03), [0, 1.25, -0.4]);
    const z = -0.352; [[-0.68, RED], [-0.6, YELLOW], [-0.52, BLUE]].forEach(([x, c], i) => { paint(b, c, pipe([x, 1.4, z], [x, 1.5, z], 0.014, 5)); paint(b, STEEL, pipe([x, 1.26 + i * 0.03, z], [x, 1.4, z], 0.005)); });
    for (const s of [-1, 1]) paint(b, RED, stick([-0.36 + s * 0.035, 1.24, z], [-0.36 + s * 0.004, 1.4, z], 0.014)); paint(b, STEEL, box(0.034, 0.07, 0.012), [-0.36, 1.43, z]);      // pliers
    paint(b, WOOD, box(0.024, 0.26, 0.018), [-0.2, 1.36, z]); paint(b, BLACK, box(0.12, 0.034, 0.03), [-0.2, 1.5, z]);      // hammer
    paint(b, STEEL, box(0.3, 0.07, 0.004), [0.13, 1.45, z]); paint(b, ORANGE, box(0.09, 0.1, 0.022), [0.32, 1.45, z]);      // saw
    for (let i = 0; i < 4; i++) { const x = 0.46 + i * 0.07, l = 0.24 - i * 0.03; paint(b, STEEL, box(0.014, l, 0.006), [x, 1.5 - l / 2, z]); paint(b, STEEL, box(0.03, 0.03, 0.007), [x, 1.5, z]); }      // spanners
    [RED, BLUE, YELLOW].forEach((c, i) => paint(b, c, softBox(0.15, 0.085, 0.13, 0.012), [-0.66 + i * 0.17, 0.943, -0.27]));      // boxes with small parts
    paint(b, GREEN, box(0.12, 0.012, 0.08), [-0.45, 0.908, 0.05]); paint(b, WHITE, box(0.2, 0.015, 0.07), [-0.2, 0.908, 0.08]); for (let i = 0; i < 6; i++) paint(b, [RED, YELLOW, GREEN][i % 3], box(0.004, 0.004, 0.06), [-0.28 + i * 0.03, 0.921, 0.08]);
    paint(b, YELLOW, box(0.09, 0.035, 0.16), [0.15, 0.918, 0.06]); paint(b, BLACK, box(0.066, 0.003, 0.05), [0.15, 0.937, 0.015]); paint(b, BLACK, new THREE.CylinderGeometry(0.02, 0.02, 0.008, 8), [0.15, 0.938, 0.085]);
    paint(b, BLUE, softBox(0.18, 0.09, 0.14, 0.012), [0.5, 0.945, -0.14]); paint(b, BLACK, pipe([0.62, 0.94, 0.06], [0.7, 1.0, -0.02], 0.013, 5)); paint(b, STEEL, pipe([0.57, 0.903, 0.11], [0.62, 0.94, 0.06], 0.005)); paint(b, WHITE, box(0.22, 0.004, 0.3), [0.44, 0.902, 0.16], [0, 0.2, 0]);
  });
  // upright piano with its stool, played from +z
  I.define('piano', b => {
    const wood = (w, h, d, x, y, z, rx = 0) => b.geo(M.woodDark, softBox(w, h, d, 0.012), [x, y, z], [rx, 0, 0]);
    wood(1.5, 1.18, 0.34, 0, 0.6, -0.13); wood(1.56, 0.04, 0.42, 0, 1.21, -0.12); wood(1.5, 0.12, 0.42, 0, 0.66, 0.24); wood(1.26, 0.3, 0.02, 0, 1.0, 0.045); wood(1.26, 0.4, 0.02, 0, 0.32, 0.045);
    for (const s of [-1, 1]) { wood(0.1, 0.16, 0.4, s * 0.7, 0.79, 0.23); wood(0.08, 0.6, 0.08, s * 0.7, 0.3, 0.38); }
    b.geo(M.sheets, plate('keys', 1.3, 0.15, 0.004), [0, 0.722, 0.36], FLAT); paint(b, BLACK, box(1.3, 0.1, 0.02), [0, 0.77, 0.27]); wood(0.62, 0.25, 0.014, 0, 1.02, 0.11, -0.22); b.geo(M.sheets, plate('page', 0.42, 0.24, 0), [0, 1.03, 0.121], [-0.22, 0, 0]);
    for (const x of [-0.07, 0, 0.07]) paint(b, YELLOW, box(0.035, 0.014, 0.1), [x, 0.07, 0.09]);
    paint(b, BLACK, softBox(0.72, 0.09, 0.34, 0.025), [0, 0.47, 0.74]); b.add(M.woodDark, rods([[-0.31, 0.62], [0.31, 0.62], [-0.31, 0.86], [0.31, 0.86]], [[0.018, 0], [0.024, 0.43]]));
  });
}

/** Guitar on its stand (front = +z, leaning back) and easel (the pupil sits at +z). */
export function defineMusicArt(I, M) {
  I.define('guitarStand', b => {
    const half = [[0, 0], [0.08, 0.005], [0.14, 0.03], [0.178, 0.08], [0.185, 0.14], [0.165, 0.2], [0.13, 0.25], [0.118, 0.285], [0.125, 0.33], [0.14, 0.37], [0.138, 0.42], [0.11, 0.465], [0.05, 0.487], [0, 0.49]];
    const shape = new THREE.Shape([...half, ...half.slice(1, -1).reverse().map(([x, y]) => [-x, y])].map(p => new THREE.Vector2(...p))), at = (mat, g, y = 0, z = 0) => b.geo(mat, g.translate(0, y, z), [0, 0.11, 0], [-0.15, 0, 0]);
    at(M.woodDark, new THREE.ExtrudeGeometry(shape, { depth: 0.09, bevelEnabled: false }), 0, -0.045); at(M.wood, new THREE.ShapeGeometry(shape), 0, 0.0465); at(M.black, new THREE.CircleGeometry(0.043, 14), 0.325, 0.048);
    at(M.woodDark, box(0.15, 0.022, 0.012), 0.135, 0.052); at(M.woodDark, box(0.052, 0.47, 0.014), 0.61, 0.052); at(M.wood, box(0.044, 0.36, 0.03), 0.66, 0.03); at(M.woodDark, box(0.07, 0.17, 0.018), 0.925, 0.035);
    at(M.steel, quads(Array.from({ length: 6 }, (_, i) => { const p = -0.025 + i * 0.01, q = -0.0175 + i * 0.007, t = 0.0012; return [[[p - t, 0.135, 0], [p + t, 0.135, 0], [q + t, 0.85, 0], [q - t, 0.85, 0]], [0, 0, 1]]; })), 0, 0.0605); for (const y of [0.88, 0.925, 0.97]) at(M.steel, box(0.1, 0.01, 0.01), y, 0.03);
    const bar = (A, B) => b.add(M.black, pipe(A, B, 0.01, 5)); bar([0, 0.5, -0.15], [0, 0.01, -0.235]); for (const s of [-1, 1]) { bar([0, 0.62, -0.16], [s * 0.17, 0.01, -0.06]); bar([s * 0.1, 0.11, -0.08], [s * 0.1, 0.095, 0.07]); }
  });
  I.define('easel', b => {
    for (const s of [-1, 1]) b.add(M.wood, stick([s * 0.38, 0, 0.06], [s * 0.2, 1.62, -0.07], 0.04)); b.add(M.wood, stick([0, 1.5, -0.08], [0, 0, -0.5], 0.035)); b.box(M.wood, 0.5, 0.05, 0.03, 0, 1.4, -0.06);
    b.box(M.wood, 0.7, 0.9, 0.02, 0, 1.15, 0, { rx: -0.08 }); b.box(M.wood, 0.8, 0.03, 0.08, 0, 0.685, 0.045);      // drawing board (campusrooms.painting puts the paper on it) and its ledge
  });
}

/** Fume cupboard against the wall u = uL - 0.1, from v0 to v1 along it: housing with doors, sash pulled down to a hand's breadth, duct to the ceiling. */
export function fumeCupboard(W, f, uL, v0, v1, y, top) {
  const M = W.M, b = W.b, u0 = uL - 1, u1 = uL - 0.12, c = (v0 + v1) / 2, w = v1 - v0, at = (mat, a, e, p, q, h0, h1) => W.boxIn(mat, f, a, e, p, q, y + h0, y + h1);
  const face = (mat, g, v, h, u = u0) => { const [x, z] = f.p(u, v); b.geo(mat, g, [x, y + h, z], [0, f.planeRy(-1, 0), 0]); };
  at(M.metal, u0 + 0.06, u1, v0 + 0.03, v1 - 0.03, 0, 0.1); at(M.white, u0, u1, v0, v1, 0.1, 0.86); at(M.metal, u0 - 0.03, u1, v0 - 0.02, v1 + 0.02, 0.86, T);
  for (const v of [v0, v1 - 0.06]) at(M.white, u0 + 0.03, u1, v, v + 0.06, T, 1.9); at(M.white, u1 - 0.04, u1, v0 + 0.06, v1 - 0.06, T, 1.9); at(M.white, u0, u1, v0, v1, 1.9, 2.25);
  for (const s of [-1, 1]) { face(M.white, raised(w / 2 - 0.05, 0.68, 0.025, 0.018), c + s * w / 4, 0.48); face(M.steel, box(0.02, 0.14, 0.025), c + s * 0.07, 0.62, u0 - 0.03); }
  face(M.frame, openFrame(w - 0.13, 0.78, 0.045, 0.03), c, 1.53, u0 + 0.06); face(M.glass, pane(w - 0.23, 0.68), c, 1.53, u0 + 0.06); face(M.steel, box(0.5, 0.025, 0.03), c, 1.16, u0 + 0.03);
  const stand = (mat, g, dv, h, du = 0) => { const [x, z] = f.p(u0 + 0.42 + du, c + dv); b.geo(mat, g, [x, y + T + h, z]); };      // what stands inside: a flask on a stand, two beakers
  stand(M.metal, box(0.16, 0.015, 0.16), 0.2, 0.008); stand(M.steel, box(0.012, 0.6, 0.012), 0.26, 0.3); stand(M.steel, box(0.012, 0.012, 0.012), 0.2, 0.3); stand(M.glass, turned([[0.02, 0.16], [0.02, 0.09], [0.065, 0.02], [0.06, -0.03], [0, -0.05]].reverse(), 10), 0.16, 0.3); for (const [dv, r] of [[-0.12, 0.05], [-0.3, 0.036]]) stand(M.glass, new THREE.CylinderGeometry(r, r, r * 2.6, 10, 1, true), dv, r * 1.3);
  { const [x, z] = f.p((u0 + u1) / 2, c), h = top - y - 2.25; b.geo(M.steel, new THREE.CylinderGeometry(0.12, 0.12, h, 12, 1, true), [x, y + 2.25 + h / 2, z]); }
  { const [x, z] = f.p(u0 - 0.004, c); W.addLabel('Tủ hút', 'Hóa chất dễ bay hơi', x, y + 2.08, z, f.planeRy(-1, 0), 0.75, 0.24); } W.coll.frameBox(f, u0, u1, v0, v1, y, y + 2.25);
}

/** Table of the art room: a cloth over a box, on it the white solids every drawing course starts with, a jug and fruit. (u, v) = its middle. */
export function stillLife(W, f, u, v, y) {
  const M = W.M, at = (mat, g, du, dv, h, r = 0) => { const [x, z] = f.p(u + du, v + dv); W.b.geo(mat, g, [x, y + h, z], [0, f.ry + r, 0]); };
  at(M.white, softBox(0.8, 0.78, 1.0, 0.02), 0, 0, 0.39); at(M.lightBlue, softBox(0.86, 0.32, 1.06, 0.03), 0, 0, 0.655);
  at(M.porcelain, box(0.2, 0.2, 0.2), -0.12, -0.26, 0.915, 0.5); at(M.porcelain, new THREE.ConeGeometry(0.11, 0.3, 16, 1, true), 0.12, -0.08, 0.965); at(M.porcelain, new THREE.SphereGeometry(0.095, 14, 9), -0.15, 0.02, 0.91);
  at(M.orange, turned([[0.055, 0], [0.095, 0.06], [0.1, 0.13], [0.05, 0.23], [0.045, 0.27], [0.062, 0.3]], 14), 0.14, 0.24, 0.815); for (const [du, dv, m] of [[-0.1, 0.26, M.orange], [-0.19, 0.34, M.orange], [-0.2, 0.22, M.green]]) at(m, new THREE.SphereGeometry(0.042, 9, 6), du, dv, 0.855);
  W.coll.frameBox(f, u - 0.42, u + 0.42, v - 0.52, v + 0.52, y, y + 0.82);
}
