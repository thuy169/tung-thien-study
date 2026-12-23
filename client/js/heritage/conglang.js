// Cổng làng Mông Phụ (Đường Lâm): the last old village gate of the place – a small tiled house across the lane between four plaster pillars, its end walls
// of laterite blocks with thick pale joints, timber posts and planks along the passage. Built after photographs from outside, inside and the side.
// No source gives words for a board on it, so there are none. u: across the lane (to the right = pond side), v: into the village.
import { C, ART, circle } from './kit.js';

export const WORDS = [];

export default function build(K) {
  const at = (x, z) => K.uv(x, z), W = 2.1, D = 1.85, IN = 1.66, EAVE = 2.42, RISE = 1.4;      // half width, middle of the pillars, half opening
  const grey = '#b9b2a1', worn = '#a39b89', wood = { col: C.limDark };
  // ---- four square pillars: flared foot, plain shaft, two mouldings and a ball
  const pier = (u, v, H, k = 1) => {
    const s = (a, h) => [a * 1.4142 * k, h];
    K.lathe('plaster', u, v, 0, [s(0.33, 0), s(0.33, 0.12), s(0.29, 0.2), s(0.29, 0.34), s(0.235, 0.5), s(0.225, H - 0.62), s(0.26, H - 0.58), s(0.26, H - 0.5), s(0.225, H - 0.46), s(0.225, H - 0.2), s(0.31, H - 0.12), s(0.31, H - 0.02), s(0.12, H), s(0.1, H + 0.08), s(0.0, H + 0.08)], { n: 4, flat: true, turn: Math.PI / 4, col: grey });
    K.blob('plaster', u, v, H + 0.17, [0.12 * k, 0.13 * k, 0.12 * k], { col: worn, n: 9, k: 6 }); K.wall(u - 0.26 * k, u + 0.26 * k, v - 0.26 * k, v + 0.26 * k, 0, H);
  };
  for (const s of [-1, 1]) for (const v of [-D, D]) pier(s * (W - 0.18), v, 3.5);
  // ---- end walls with the roof between them; plaster runs down their edges, a small block with a ball sits on the top
  for (const s of [-1, 1]) {
    K.gableWall(s * W, -D, D, 0, EAVE + 0.16, RISE - 0.16, s, { mat: 'ong', t: W - IN, up: 0.16, step: 0, cap: grey });
    const u = s * (W - 0.22); K.block('plaster', u - 0.15, u + 0.15, -0.15, 0.15, EAVE + RISE + 0.12, EAVE + RISE + 0.42, { col: grey }); K.blob('plaster', u, 0, EAVE + RISE + 0.52, [0.1, 0.11, 0.1], { col: worn, n: 8, k: 5 });
  }
  K.roof4(-IN - 0.24, IN + 0.24, -D - 0.42, D + 0.42, EAVE - 0.12, RISE + 0.12, { type: 'gable', curve: 1.04, col: C.tileOld, ridgeCol: worn, rw: 0.22, rh: 0.2, ends: 0, sag: 0.03, seg: 16, edges: false });
  // ---- timber: posts along both walls, planks between them, cross beams and purlins
  for (const s of [-1, 1]) {
    for (const v of [-1.45, -0.5, 0.5, 1.45]) K.post(s * (IN - 0.07), v, 0, 2.62 + 0.55 * (1 - Math.abs(v) / 1.45), 0.085, { col: v % 1 === 0.5 || v % 1 === -0.5 ? C.limDark : grey, solid: 0, n: 8 });
    K.art(ART.planks, [s * (IN - 0.02), -1.45], [s * (IN - 0.02), 1.45], 0.06, 2.3, [-s, 0], { count: 3 }); K.block('wood', s * (IN - 0.14), s * IN, -1.55, 1.55, 2.3, 2.46, { ...wood, sides: 'lrtu' });
  }
  for (const v of [-1.45, -0.5, 0.5, 1.45]) K.block('wood', -IN, IN, v - 0.07, v + 0.07, 2.46, 2.62, { ...wood, sides: 'fbtu' });
  for (const [v, y] of [[0, 3.52], [-0.95, 2.98], [0.95, 2.98]]) K.block('wood', -IN, IN, v - 0.06, v + 0.06, y, y + 0.12, { ...wood, sides: 'fbtu' });
  K.floor([[-W, -D], [W, -D], [W, D], [-W, D]], 3.2);      // nobody gets up there: it keeps rain out of the passage
  // ---- the concrete lane through the gate, with worn edges
  K.ground('cement', [[-1.75, -24], [1.75, -24], [1.72, -2.4], [IN - 0.02, -2.2], [IN - 0.02, 2.2], [1.75, 2.4], [1.75, 17], [-1.75, 17], [-1.75, 2.4], [-IN + 0.02, 2.2], [-IN + 0.02, -2.2], [-1.72, -2.4]], 0.035, '#e2ded4');
  // ---- right: brick walk along the pond with a low wall, benches and lamps; left: the low grey wall in front, laterite walls beside the gate
  K.fence([[W + 0.05, 0.6], [4.4, 1.2], [6.6, 4.6], [7.2, 17.6]], 0.75, { cap: 'slab', t: 0.32, mat: 'ong' }); K.fence([[-W - 0.05, 0.6], [-4.6, 1.4], [-6.4, 4.8]], 1.45, { mat: 'ong' }); K.fence([[-2.5, -5.2], [-2.7, -9.4]], 0.62, { mat: 'cement', cap: null, t: 0.22, col: '#b9b5ab' });
  K.ground('lane', [[1.75, 18.2], [7, 18.2], [6.4, 4.4], [4.2, 0.9], [2.2, 0.6]], 0.027); K.ground('lane', [[2.2, -0.6], [4.4, 0.2], [6.9, -3.2], [7.4, -10.8], [5, -12.6], [1.75, -11.6], [1.75, -2.4]], 0.027); K.ground('terra', [[2.1, -8.7], [6.8, -9], [6.8, -4.6], [2.1, -4.9]], 0.035);
  K.near(() => {
    for (const v of [-8.6, -5.2]) { for (const e of [-0.6, 0.6]) K.block('stone', 6.42, 6.68, v + e - 0.09, v + e + 0.09, 0.02, 0.36, { col: C.stoneDark }); K.block('stone', 6.32, 6.78, v - 0.85, v + 0.85, 0.36, 0.46, { col: C.stone, solid: 1, floor: 1 }); }
    for (const v of [-10.6, -2.9]) { K.lathe('plain', 6.9, v, 0, [[0.13, 0], [0.13, 0.12], [0.06, 0.26], [0.045, 0.5], [0.04, 2.7], [0.09, 2.76], [0.05, 2.84]], { col: '#2f3833', n: 8 }); K.blob('plain', 6.9, v, 3.02, [0.17, 0.19, 0.17], { col: '#f3efdf', n: 10, k: 7 }); K.glow(6.9, v, 3.02, { halo: 1.2 }); K.wall(6.8, 7, v - 0.1, v + 0.1, 0, 2.6); }
  });
  // ---- the old duối at the left corner: a gnarled trunk on bare roots, leaning over the roof
  {
    const u = -3.15, v = -2.55, bark = '#85745f', path = [[u, v, 0], [u - 0.1, v + 0.12, 0.7], [u + 0.16, v + 0.2, 1.4], [u + 0.05, v + 0.42, 2.1], [u + 0.3, v + 0.5, 2.9]]; for (const [a, b, w] of [[0, 0, 0.3], [0.17, -0.1, 0.2], [-0.18, 0.08, 0.19], [0.03, 0.2, 0.17]]) K.tube('stone', path.map(([p, q, y], i) => [p + a * (1 - i * 0.2), q + b * (1 - i * 0.2), y]), w, { col: bark, size: (t) => 1.2 - 0.65 * t }); K.tube('stone', [[u + 0.05, v + 0.2, 1.3], [u - 0.5, v - 0.1, 1.95], [u - 0.75, v - 0.35, 2.7]], 0.16, { col: bark });
    for (let i = 0; i < 8; i++) { const a = i * 0.785 + 0.3, l = 0.85 + (i * 37 % 10) * 0.07, c = Math.cos(a), d = Math.sin(a); K.tube('stone', [[u + c * 0.1, v + d * 0.1, 0.62], [u + c * 0.32, v + d * 0.32, 0.24], [u + c * l * 0.7, v + d * l * 0.7, 0.07], [u + c * l, v + d * l, 0.02], [u + c * (l + 0.35) - d * 0.15, v + d * (l + 0.35) + c * 0.15, -0.06]], 0.14, { col: bark, n: 6, size: (t) => 1.1 - 0.75 * t }); }
    K.tree(u + 0.3, v + 0.5, 0.62, 'sau', 2.8); K.tree(u - 0.75, v - 0.35, 0.45, 'sau', 2.6); K.wall(u - 0.35, u + 0.35, v - 0.35, v + 0.45, 0, 3);
  }
  // ---- the banyan (more than 300 years old by the sources) in its ring of laterite blocks with an ochre coping
  K.tree(-6.3, -13, 1.95, 'da'); K.prism('ong', circle(-6.3, -13, 2.15, 14), 0, 0.5, { topMat: 'plain', topCol: C.earth }); K.sweep('plaster', [...circle(-6.3, -13, 2.08, 14), circle(-6.3, -13, 2.08, 14)[0]].map(p => [...p, 0.49]), 0.36, 0.12, { col: C.yellow, caps: false }); K.wall(-7.8, -4.8, -14.5, -11.5, 0, 3);
  for (const [u, v, k, z] of [[-9.6, -3.4, 'tre', 1], [-11.4, 0.6, 'tre', 1.1], [-10.4, 5.2, 'sau', 1], [8.4, 14.6, 'sau', 0.7], [-12.6, -19.5, 'sau', 0.95], [-4.4, 9.5, 'bang', 0.7]]) K.tree(u, v, z, k);
  // ---- forecourt where visitors get off, with a small island of trees and the long low shed
  K.ground('cement', [[-4493, -3194], [-4441, -3192.3], [-4434, -3188], [-4432, -3173], [-4462, -3171], [-4500, -3174], [-4509, -3178], [-4500, -3186]].map(p => at(...p)), 0.026);
  { const [u, v] = at(-4465, -3186); K.prism('stone', circle(u, v, 2.4, 14), 0, 0.3, { col: C.stoneDark, topMat: 'lawn', topCol: '#ffffff' }); K.tree(u, v, 1.25, 'phuong'); K.wall(u - 1.8, u + 1.8, v - 1.8, v + 1.8, 0, 1); }
  { const a = at(-4505, -3172), b = at(-4462, -3172), L = Math.hypot(b[0] - a[0], b[1] - a[1]), H = K.sub(...a, (b[0] - a[0]) / L, (b[1] - a[1]) / L); H.roof4(-0.5, L + 0.5, -3.2, 3.2, 2.5, 1.35, { type: 'gable', col: C.tile, ends: 0, seg: 12, rh: 0.22 }); for (let i = 0; i <= 10; i++) for (const s of [-1, 1]) H.block('plain', L * i / 10 - 0.09, L * i / 10 + 0.09, s * 2.7 - 0.09, s * 2.7 + 0.09, 0, 2.55, { col: '#8d8577', solid: 1 }); H.ground('cement', [[-0.3, -3], [L + 0.3, -3], [L + 0.3, 3], [-0.3, 3]], 0.03); }
  K.info(2.9, -3.2, 1.2, 'Đọc về cổng làng Mông Phụ', 'Cổng làng Mông Phụ', 'conglang');
}
