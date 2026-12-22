// Đình Mông Phụ (Đường Lâm): the village's communal house. A gate of four pillars, a big yard of square Bát Tràng tiles with stone paths, two low side
// halls, the main hall of five bays and two half bays on 48 ironwood columns under a wide roof with curled corners, and the sanctuary behind it.
// u: right, v: into the yard; the middle of the gate is (0, 0). Outlines measured on satellite pictures (tools/survey/zz-heritage.mjs).
import { C, ART, arch } from './kit.js';

export const WORDS = [['亭 蒙 阜', '#7d2a1c', '#e3bd63'], ['ĐÌNH MÔNG PHỤ', '#7d2a1c', '#e3bd63', 'Di tích kiến trúc nghệ thuật cấp quốc gia']];
const rect = (a, b, c, d) => [[a, c], [b, c], [b, d], [a, d]];

export default function build(K) {
  const M = 2.6, wood = C.lim;      // M: middle of the main hall
  // ---- the yard: worn red-brown brick all over; a path of big dark slabs, 3 m wide, from the gate to the steps
  K.ground('terra', rect(-10.9, 11.8, 0.2, 22), 0.034, [0.7, 0.86, 0.88]); K.ground('cement', [[-1.5, -1.4], [1.5, -1.4], [1.5, 5], [M + 1.5, 11], [M + 1.5, 21.4], [M - 1.5, 21.4], [M - 1.5, 11], [-1.5, 5]], 0.037, [0.62, 0.36, 0.26]);
  // the village square in front, bricks laid on edge as in the lanes
  K.ground('lane', [[-4796, -3130], [-4781, -3130], [-4783, -3120], [-4778, -3108], [-4772, -3100], [-4773, -3088], [-4782, -3082], [-4788, -3098], [-4793, -3112], [-4797, -3124]].map(p => K.uv(...p)), 0.027);

  // ---- gate: two tall pillars with lions, two lower ones with phoenixes; between each pair a small door with cut corners under a cornice and an openwork parapet
  for (const s of [-1, 1]) {
    K.pillar(s * 1.9, 0, 4.7, { w: 0.66, top: 'nghe', face: -1, lantern: null, col: '#cdc6b5', trim: '#aaa392', panel: '#b9b1a0' }); K.pillar(s * 5.2, 0, 3.5, { w: 0.52, top: 'phoenix', lantern: null, col: '#cdc6b5', trim: '#aaa392', panel: '#b9b1a0' });
    const a = s > 0 ? 2.23 : -4.94, b = s > 0 ? 4.94 : -2.23, w = b - a, m = w / 2;
    K.panel('plaster', [a, -0.17], [b, -0.17], [0, -1], [[0, 0], [w, 0], [w, 2.5], [0, 2.5]], { t: 0.34, col: '#cdc6b5', holes: [[[m - 0.6, 0.02], [m + 0.6, 0.02], [m + 0.6, 1.95], [m + 0.42, 2.15], [m - 0.42, 2.15], [m - 0.6, 1.95]]] });
    K.block('plaster', a, b, -0.27, 0.27, 2.5, 2.6, { col: '#aaa392', sides: 'fbtu' }); K.block('plaster', a, b, -0.22, 0.22, 2.6, 2.68, { col: '#cdc6b5', sides: 'fb' }); K.art(ART.vents, [a, -0.06], [b, -0.06], 2.68, 3.12, [0, -1], { count: 5, both: true, col: '#b9b5ac' }); K.block('plaster', a, b, -0.12, 0.12, 3.12, 3.2, { col: '#aaa392', sides: 'fbtu' });
    for (const e of [-1, 1]) K.curl('plaster', [m + a + e * (w / 2 - 0.1), 0, 3.18], [-e, 0], 0.75, 65, -40, 0.12, 0.2, { col: '#aaa392', n: 7 }); K.wall(a, a + m - 0.62, -0.17, 0.17, 0, 2.7); K.wall(a + m + 0.62, b, -0.17, 0.17, 0, 2.7);
    K.fence(s > 0 ? [[5.5, 0], [11.6, 0.25], [11.8, 5]] : [[-5.5, 0], [-10.7, 0.25], [-10.9, 3.6]], 1.1, { cap: 'slab', mat: 'ong' });
    K.tree(s < 0 ? -8.6 : 9.4, 3.2, 0.6, 'tung');
  }

  // ---- side halls (tả mạc, hữu mạc): long and low, open to the yard
  for (const [u, v, len, dep, k] of [[-13.25, 11.3, 15.2, 4.7, 1], [14.6, 12.1, 13.8, 5.6, 3]]) K.turn(u, v, k).hall({ u0: -len / 2 + 0.35, u1: len / 2 - 0.35, v0: -dep / 2 + 0.75, v1: dep / 2 - 0.75, base: 0.28, lip: 0.45, H: 2.35, bays: 5, rows: [0, 1], r: 0.12, wood, front: 'open', back: 'plaster', left: 'plaster', right: 'plaster', wallCol: C.lime, altar: false, steps: [], roof: { type: 'gable', over: 0.75, overU: 0.02, h: 1.55, col: C.tile, ends: 0 } });

  // ---- main hall (đại bái)
  const H = K.hall({ u0: -8.1, u1: 13.3, v0: 24.3, v1: 34.8, base: 0.62, lip: 1.15, baseMat: 'ong', H: 3.3, bays: [2.35, 3.1, 3.2, 3.9, 3.2, 3.1, 2.35], rows: [0, 0.15, 0.33, 0.67, 0.85, 1], r: 0.19, wood, front: ['rail', 'rail', 'rail', 'open', 'rail', 'rail', 'rail'], left: 'rail', right: 'rail', back: ['wood', 'wood', null, null, null, 'wood', 'wood'], wallT: 0.08, wallCol: wood, inside: wood, altar: false, steps: [2, 3, 4], stepCol: '#a89c8a', kerb: '#b3a998', roof: { over: 1.6, h: 4.9, ridge: 16.1, tg: 0.6, lift: 1.15, out: 0.4, col: '#96502f', ridgeCol: C.limeGrey, rw: 0.34, rh: 0.5, ends: 1.2, curls: 1.25, curve: 1.14 } });
  // small white panels beside the open middle bay
  for (const s of [-1, 1]) for (const i of [0, 1]) { const u = M + s * (1.95 + i * 3.2); K.block('plaster', u + s * 0.2, u + s * 0.62, H.vs[0] - 0.05, H.vs[0] + 0.05, H.Y, H.Y + 2.1, { col: C.white }); }
  // raised floors of planks on both sides, where the elders used to sit
  for (const [a, b, s] of [[0, 2, 1], [5, 7, -1]]) { const u0 = H.us[a] + 0.12, u1 = H.us[b] - 0.12, e = s > 0 ? u1 : u0; K.block('wood', u0, u1, H.vs[0] + 0.25, H.vs[5] - 0.1, H.Y + 0.42, H.Y + 0.52, { col: C.limDark, floor: 1 }); K.block('wood', e - 0.05, e + 0.05, H.vs[0] + 0.25, H.vs[5] - 0.1, H.Y, H.Y + 0.42, { col: C.limDark }); K.block('wood', e, e + s * 0.42, 28, 31, H.Y, H.Y + 0.24, { col: C.limDark, floor: 1 }); }
  // carved and gilt screen (cửa võng) before the sanctuary, board above, drum and gong
  K.near(() => {
    const v = H.vs[3], y = H.top; for (let i = 2; i < 5; i++) { const a = H.us[i] + 0.24, b = H.us[i + 1] - 0.24; K.art(ART.dragon, [a, v - 0.02], [b, v - 0.02], y - 0.95, y - 0.28, [0, -1], { count: 3, both: true }); for (const s of [a, b - 0.34]) K.art(ART.altar, [s, v - 0.02], [s + 0.34, v - 0.02], H.Y + 1.3, y - 0.95, [0, -1], { both: true }); }
    K.board([M - 1.3, H.vs[2] - 0.05], [M + 1.3, H.vs[2] - 0.05], y - 0.05, y + 0.78, [0, -1], 0); K.altar(M, 33.2, H.Y, 2.6);
    const t = [M + 4.6, 31.6], d = K.turn(t[0], t[1], 1); d.lathe('plain', 0, 0, H.Y + 0.62, [[0, 0], [0.33, 0], [0.42, 0.3], [0.45, 0.5], [0.42, 0.7], [0.33, 1], [0, 1]], { col: '#8c2a1c', n: 16 }); for (const s of [-0.3, 0.3]) K.block('wood', t[0] - 0.4, t[0] + 0.4, t[1] + s - 0.05, t[1] + s + 0.05, H.Y, H.Y + 0.62, { col: C.limDark, solid: 1 });
    for (const s of [-1, 1]) { K.pot(M + s * 3.4, 21.6, 0, 1.1); K.pot(-9.2 + (s > 0 ? 19.4 : 0), 19.8, 0, 1); }
  });

  // ---- sanctuary (hậu cung): walls on three sides, joined to the three middle bays
  const Y = 0.62, top = 3.9, S0 = -2.6, S1 = 7.8; K.block('ong', S0 - 0.5, S1 + 0.5, 35.9, 46.6, 0, Y - 0.02, { topMat: 'terra' }); K.floor(rect(S0 - 0.5, S1 + 0.5, 35.9, 46.6), Y);
  for (const [a, b, c, d] of [[S0, S0 + 0.35, 35.2, 45.8], [S1 - 0.35, S1, 35.2, 45.8], [S0, S1, 45.45, 45.8]]) K.block('plaster', a, b, c, d, Y, top, { col: C.lime, solid: 1 });
  for (const v of [38.4, 41, 43.4]) for (const u of [M - 2, M + 2]) K.post(u, v, Y, 6.6, 0.2, { col: wood });
  K.roof4(-3.4, 8.6, 33, 39.6, 3.35, 5.3, { type: 'gable', along: 'v', col: C.tile, ends: 0, edges: false, sag: 0, soffit: false, rw: 0.3, rh: 0.42, seg: 8 });
  K.roof4(-4.4, 9.6, 38.2, 47.2, 3.35, 4.7, { ridge: 9.5, tg: 0.6, lift: 0.9, out: 0.35, col: C.tile, rw: 0.3, rh: 0.44, ends: 1, curls: 1.1 }); K.floor(rect(S0, S1, 35, 45.8), 5);
  for (const s of [-1, 1]) K.art(ART.tho, s < 0 ? [S0 - 0.012, 40.4] : [S1 + 0.012, 40.4], s < 0 ? [S0 - 0.012, 41.8] : [S1 + 0.012, 41.8], 1.7, 3.1, [s, 0]);
  K.near(() => { K.altar(M, 44, Y, 3.2, { h: 1.25 }); K.altar(M, 41.6, Y, 2.2); });

  // ---- the second large building to the east: use unknown, no picture from the ground → plain walls, red hipped roof, porch in the middle of its front
  K.block('plaster', 19, 41.3, 40.5, 52, 0, 3.5, { col: C.limeGrey, solid: 1 }); K.roof4(18, 42.3, 39.5, 53, 3.3, 3.9, { type: 'hip', lift: 0.25, out: 0.1, col: C.tileNew, ends: 0, curls: 0, seg: 14, rh: 0.24 });
  K.roof4(27.8, 33.1, 37, 44, 3.0, 2, { type: 'gable', along: 'v', col: C.tileNew, ends: 0, seg: 6, soffit: true }); for (const u of [28.3, 32.6]) K.block('plaster', u - 0.17, u + 0.17, 37.4, 37.74, 0, 3.1, { col: C.limeGrey, solid: 1 });
  for (const u of [21.5, 25, 36, 39.5]) K.art(ART.lattice, [u - 0.7, 40.488], [u + 0.7, 40.488], 1, 2.5, [0, -1], { col: '#8a7a68' }); K.art(ART.doors, [28.8, 40.488], [32.1, 40.488], 0.05, 2.6, [0, -1]);
  K.ground('cement', rect(17.6, 42.6, 36.2, 53.6), 0.026);

  // ---- laterite wells ("the dragon's eyes"), trees seen on the satellite picture
  K.well(-3.4, -6.4, 1.05, 0.7, { mat: 'ong' });
  for (const [u, v, z, k] of [[23.6, 29.2, 1.6, 'xacu'], [16.3, -3.9, 1.5, 'xacu'], [20.7, -15.5, 1.1, 'sau'], [-16.9, 22.5, 1.1, 'sau'], [-12.8, -4.2, 1, 'sau'], [-6.6, -14.6, 1.05, 'bang'], [-9.4, 26, 0.8, 'sau'], [18.6, 33.4, 0.8, 'chuoi']]) K.tree(u, v, z, k);
  for (const u of [-6.2, 10.4]) K.tree(u, 20.2, 0.62, 'tung');
  K.info(2.6, 20.2, 1.2, 'Đọc về đình Mông Phụ', 'Đình Mông Phụ', 'dinhmongphu');
}
