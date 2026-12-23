// The school as the project board at the building site shows it ("Dự án: Xây dựng trường THPT Tùng Thiện", seen in Street View, May 2026): master plan and renderings.
// Measured by eye from the straightened plan (about 1 m); the plan's outline fits the surveyed plot within a few metres. Nothing of the pictures themselves is used.
//   Two long class blocks, mirror images of each other, bend outwards at 45° at both ends; between them the main house with a curved front and an inner court; behind
//   them, crosswise at 45°, the subject block (north) and the sports hall (south); behind these the football pitch, also at 45°. The gate stands on the axis z = AX.
// What the board does not tell is chosen: which room lies where, everything inside, the volleyball court, stand, pump house, flagpole, board of notes.
import * as THREE from 'three';
import { FH, FY, Frame, floorY, pointInPoly } from './kit.js';
import { buildWing, blueVault } from './buildings.js';
import { bentParapet, course } from './campusclass.js';
import { runMould, softBox, turned, without } from './campuskit.js';
import { rods } from './campusgate.js';
import { plate } from './campussheets.js';
import { pathWay, flowerBed } from './campusyard.js';
import { hallLobby } from './campushall.js';
import { plantBed } from './campustrees.js';
import { basket } from './campussport.js';
import * as T from './textures.js';

const V3 = THREE.Vector3, SLAB = 0.3, H2 = Math.SQRT1_2, TAU = Math.PI * 2, rng = (seed) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
export const AX = 21;                                   // the axis of the school runs along x at this z
const mir = ([x, z]) => [x, 2 * AX - z], EDGE = 20.5;   // EDGE: from the axis to the corridor edge of the class blocks
const D = 11.4, CW = 2.4, BX = 32, WEST = -32.8;        // depth of the class blocks, corridor, where they bend at the front, where they end at the back
const CZ = AX - EDGE - D / 2;                           // centre line of the northern one
const BRIDGE = [-8.8, -6];                              // the bridges to the main house

/** Centre line of the northern class block, from its rounded front end to the back; the bend is a curve of 8 m radius. */
export const WING = (() => {
  const r = 8, t = r * Math.tan(Math.PI / 8), x0 = BX - t, at = (a) => [x0 + r * Math.sin(a), CZ - r + r * Math.cos(a)], q = Math.PI / 4, e = at(q), L = 23.4;
  return [[e[0] + L * H2, e[1] - L * H2], e, at(q * 2 / 3), at(q / 3), at(0), [WEST, CZ]];
})();
/** Subject block and sports hall: the corner where they meet the class blocks, 45° backwards and outwards. */
const APEX = [WEST, AX - EDGE], C_D = 15, C_L = 29.6;
export const SUBJECT = [[APEX[0] - C_D / 2 * H2, APEX[1] + C_D / 2 * H2], [APEX[0] - C_D / 2 * H2 - C_L * H2, APEX[1] + C_D / 2 * H2 - C_L * H2]];
/** The sports hall has a plan of its own: x from its far end to the near one (0…L), z from the pitch side to the garden side (0…W). */
export const GYM = (() => { const L = 36.4, W = 16, [ax, az] = mir(APEX); return { L, W, ox: ax - (L + W) * H2, oz: az + (L - W) * H2, a: Math.PI / 4 }; })();
export const PITCH = { ox: -88, oz: 27, a: Math.PI * 1.25, L: 54, W: 36, track: 2.6 };
export const COURT = { ox: -97, oz: 75.5, a: Math.PI / 4 }, VOLLEY = { ox: -111, oz: 60, a: -Math.PI / 4 };

/** All paved ground, in one piece; what is left of the plot is lawn. */
const PAVED = [[83.6, 8.5], [80, -1], [71, -13.5], [61, -23], [56.5, -31], [52, -34], [45.6, -36], [45.6, -65], [-40.5, -65], [-41.5, -45], [-58, -29], [-66, -26], [-84.5, -9], [-108, 14.5], [-121, 30], [-120.5, 84], [-111, 91.5], [-94, 87], [-84, 90.5], [-78, 86], [-76, 80], [-62, 77], [12, 77], [42, 78], [55, 78], [63, 71.5], [70, 62], [74, 50], [76, 37.5]];
const YARD = (() => { const half = [[18, AX - 18.2], [29.5, AX - 18.2], [37.5, AX - 21.4], [52.5, AX - 36], [59, AX - 34.6], [66, AX - 29], [72, AX - 21.5], [76.3, AX - 13], [80.5, AX - 7.6]]; return [...half, ...half.slice().reverse().map(mir).map(([x, z]) => [x > 73 ? x - (z - AX) * 0.21 : x, z])]; })();
export const GARDEN_E = [[45.9, -36.3], [52, -34.3], [56.2, -31.3], [60.8, -23.4], [70.7, -13.9], [79.7, -1.3], [83.4, 8.2], [84.6, 7.5], [100.8, -66.8], [46, -66.8]];

const rect = (a, b, c, d) => [[a, c], [b, c], [b, d], [a, d]];
const arcOf = (cx, cz, r, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + Math.cos(a) * r, cz + Math.sin(a) * r]; });
/** One leaf of a door folded back against a wall in the frame f (v = 0 is the middle of the wall), and its louvre above. */
function doorLeaves(W, f, a0, a1, y, face) { const w = Math.min(0.88, (a1 - a0) / 2 - 0.015); for (const s of [-1, 1]) { const [x, z] = f.p(s < 0 ? a0 - w / 2 - 0.03 : a1 + w / 2 + 0.03, face * 0.116); W.b.geo(W.M.sheets, plate('door', w, 2.18, 0.036, s < 0), [x, y + 1.11, z], [0, f.planeRy(0, face), 0]); } }

// ---------------------------------------------------------------- class blocks
const GRADES = { A: [{ grade: 10, start: 1 }, { grade: 10, start: 8 }, { grade: 11, start: 1 }, { grade: 11, start: 8 }], B: [{ grade: 12, start: 1 }, { grade: 12, start: 8 }, null, { name: 'Phòng 4', sub: 'Ôn thi THPT' }] };
const SPECIAL = [{ type: 'music', label: 'Phòng Âm nhạc', sub: 'Nhấn E vào đàn' }, { type: 'art', label: 'Phòng Mỹ thuật', sub: 'Vẽ – thiết kế' }, { type: 'it', label: 'Tin học 3', sub: 'Phòng bộ môn' }, { type: 'lang', label: 'Ngoại ngữ 2', sub: 'Phòng bộ môn' }, { type: 'lab', lab: 'chem', label: 'Hóa học 2', sub: 'Phòng bộ môn' }, { type: 'lab', lab: 'bio', label: 'Sinh học 2', sub: 'Phòng bộ môn' }, { type: 'art', label: 'Mỹ thuật 2', sub: 'Phòng bộ môn' }];
export function classBlock(W, south) {
  const key = south ? 'B' : 'A', name = 'Dãy ' + key, path = south ? WING.map(mir) : WING, room = { len: 8.42, type: 'room' }, joint = (len) => ({ len, type: 'joint' });
  const res = buildWing(W, {
    name, path, D, cw: CW, s: south ? -1 : 1, floors: 4, vault: true, bands: true, capStart: 'round', openEnd: true, holes: [{ at: [(BRIDGE[0] + BRIDGE[1]) / 2, south ? AX + EDGE : AX - EDGE], hw: (BRIDGE[1] - BRIDGE[0]) / 2 }],
    bays: (i, L) => i === 0 ? [{ len: 3.6, type: 'stair' }, { len: 3.6, type: 'wc' }, { len: (L - 7.2) / 2, type: 'room' }, { len: (L - 7.2) / 2, type: 'room' }] : i < 4 ? [joint(L)] : [room, room, room, room, room, { len: 3.6, type: 'wc' }, { len: 3.6, type: 'stair', tower: true }, ...[1, 2, 3].map(() => joint((L - 49.3) / 3))],
    room: (k, b) => {
      if (b.type !== 'room') return b.type === 'wc' ? { type: 'wc', label: 'WC', sub: k % 2 ? 'Nữ' : 'Nam' } : { type: b.type };
      const g = GRADES[key][k]; if (!g) return SPECIAL[b.roomIndex]; if (g.name) return { type: 'class', label: g.name + '0' + (b.roomIndex + 1), sub: g.sub };
      return { type: 'class', label: `${g.grade}A${g.start + b.roomIndex}`, sub: `Lớp ${g.grade}A${g.start + b.roomIndex}` };
    },
  });
  W.mapShapes.push({ kind: 'building', pts: res.outline, label: name, sub: south ? 'Lớp 12 + bộ môn' : 'Lớp 10 – 11', at: [6, south ? 2 * AX - CZ : CZ] });
  const f = res.segs[4].fv, [x, z] = f.p(6, 1.2); W.places.push({ name: south ? 'Dãy B (lớp 12)' : 'Dãy A (lớp 10–11)', x, z, yaw: f.yaw(1, 0) });
  // benches in the open landing at the back end of every storey
  for (let k = 0; k < 4; k++) { W.lod.room(name, k); for (const u of [51.4, 55.4]) { const [bx, bz] = f.p(u, D - 0.55), yaw = f.yaw(0, -1); W.inst.place('parkBench', bx, floorY(k), bz, yaw); for (const du of [-0.4, 0.4]) { const [sx, sz] = f.p(u + du, D - 0.6); W.seatAt(sx, floorY(k), sz, yaw, 0.46); } } } W.lod.all();
  // flower beds round the rounded front end
  const [px, pz] = path[0], dir = Math.atan2(path[0][1] - path[1][1], path[0][0] - path[1][0]);
  for (let i = -2; i <= 2; i++) { const a = dir + i * 0.42, r = D / 2 + 1.7; W.turned(px + Math.cos(a) * r, pz + Math.sin(a) * r, -a - Math.PI / 2, () => flowerBed(W, 0, 0, [[0.99, 0.75, 0.42], [0.13, 0.95, 0.52], [0.055, 0.95, 0.52]][(i + 3) % 3])); }
}

/** The corner between the back end of a class block and the block that stands crosswise behind it: an open landing on every storey. */
function corner(W, south) {
  const S = south ? mir : (p) => p, z1 = AX - EDGE - D, A = APEX, B = [WEST, z1], C = [WEST - D, z1], tri = [A, B, C].map(S), P = S(B), Q = S(C), n = [0, south ? 1 : -1];
  for (let k = 0; k <= 4; k++) {
    const y = floorY(k); W.slab(tri, k, { roof: k === 4, corridor: true }); if (k) course(W, P, Q, n, y); if (k === 4) { W.parapet(P, Q, y, 0.9); continue; }
    W.wall(W.M.ext, P, Q, y, floorY(k + 1) - SLAB, k ? [{ a0: 1, a1: 4.6, y0: y + 0.9, y1: y + 2.5 }, { a0: 5.6, a1: 9.2, y0: y + 0.9, y1: y + 2.5 }] : [{ a0: 1, a1: 4.6, y0: y + 0.9, y1: y + 2.5 }, { a0: 6, a1: 8.4, y0: y, y1: y + 2.6 }], { between: true, out: n, depth: 6 });
    const [lx, lz] = S([WEST - 2.6, AX - EDGE - 6.4]); W.b.box(W.M.tube, 1.2, 0.05, 0.12, lx, floorY(k + 1) - SLAB - 0.03, lz, { tile: 0 });
  }
}

// ---------------------------------------------------------------- subject block: library, laboratories, computers
export const C_ROOMS = [
  [{ type: 'library', label: 'Thư viện', sub: 'Kho sách mở' }, { type: 'library', label: 'Thư viện', sub: 'Phòng đọc học sinh' }, { type: 'library', label: 'Thư viện', sub: 'Phòng đọc giáo viên', quiet: true }],
  [{ type: 'lab', lab: 'phys', label: 'Phòng Vật lý', sub: 'Thực hành thí nghiệm' }, { type: 'lab', lab: 'chem', label: 'Phòng Hóa học', sub: 'Thực hành thí nghiệm' }, { type: 'lab', lab: 'bio', label: 'Phòng Sinh học', sub: 'Thực hành thí nghiệm' }],
  [{ type: 'it', label: 'Phòng Tin học 1', sub: 'Máy tính' }, { type: 'it', label: 'Phòng Tin học 2', sub: 'Máy tính' }, { type: 'lang', label: 'Phòng Ngoại ngữ', sub: 'Lab tiếng Anh' }],
  [{ type: 'stem', label: 'Phòng STEM', sub: 'Robot – sáng tạo' }, { type: 'lab', lab: 'phys', label: 'Vật lý 2', sub: 'Phòng bộ môn' }, { type: 'lang', label: 'Ngoại ngữ 3', sub: 'Phòng bộ môn' }],
];
export function subjectBlock(W) {
  const res = buildWing(W, {
    name: 'Khối bộ môn', path: SUBJECT, D: C_D, cw: 3, s: 1, floors: 4, vault: true, bands: true,
    bays: () => [{ len: 3.2, type: 'gallery' }, ...[0, 1, 2].map(() => ({ len: 6.4, type: 'room' })), { len: 3.6, type: 'wc' }, { len: 3.6, type: 'stair', tower: true }],
    room: (k, b) => b.type === 'room' ? C_ROOMS[k][b.roomIndex] : b.type === 'wc' ? { type: 'wc', label: 'WC', sub: k % 2 ? 'Nữ' : 'Nam' } : { type: b.type },
  });
  W.mapShapes.push({ kind: 'building', pts: res.outline, label: 'Khối bộ môn', sub: 'Thư viện – phòng thí nghiệm' });
  const f = res.segs[0].fv, [x, z] = f.p(6.2, -5); W.places.push({ name: 'Thư viện – khối bộ môn', x, z, yaw: f.yaw(0, 1), look: f.p(6.4, 6) });
  corner(W, false); W.mapShapes.push({ kind: 'building', pts: [APEX, [WEST, AX - EDGE - D], [WEST - D, AX - EDGE - D]] });
}

// ---------------------------------------------------------------- the main house
const M_X0 = -18.2, M_X1 = -6, Z0 = AX - 15, Z1 = AX + 15, FX0 = 5, FXW = 7.6, FXG = 17.2, R = 27.25, CX = 21.8 - R, TH = Math.asin(15 / R);      // back row, front house: court side, corridor wall, glass of the lobby; radius, centre and half angle of the curved front
const OFFICES = [
  [{ type: 'office', label: 'Văn phòng', sub: 'Tiếp dân – Hành chính' }, { type: 'hallway', label: 'Sảnh sau', sub: 'Ra vườn bán nguyệt' }, { type: 'medical', label: 'Phòng Y tế', sub: 'Sơ cứu – nghỉ ngơi' }],
  [{ type: 'office', label: 'Phó Hiệu trưởng', sub: 'Ban Giám hiệu' }, { type: 'office', label: 'Phòng Hiệu trưởng', sub: 'Ban Giám hiệu', principal: true }, { type: 'meeting', label: 'Phòng họp Hội đồng', sub: 'Họp – sinh hoạt chuyên môn' }],
  [{ type: 'office', label: 'Phòng Tài vụ', sub: 'Hành chính' }, { type: 'office', label: 'Phòng Công đoàn', sub: 'Công đoàn trường' }, { type: 'teachers', label: 'Phòng Giáo viên', sub: 'Nghỉ giữa giờ' }],
  [{ type: 'teachers', label: 'Tổ Toán – Tin', sub: 'Tổ chuyên môn' }, { type: 'teachers', label: 'Tổ Ngữ văn', sub: 'Tổ chuyên môn' }, { type: 'class', label: 'Phòng 408', sub: 'Ôn thi THPT' }],
];
const SIDE = [null, [{ type: 'union', label: 'Phòng Đoàn TN', sub: 'Đoàn Thanh niên' }, { type: 'meeting', label: 'Phòng Tư vấn', sub: 'Tư vấn học đường' }], [{ type: 'teachers', label: 'Tổ Tự nhiên', sub: 'Lý – Hóa – Sinh' }, { type: 'teachers', label: 'Tổ Ngoại ngữ', sub: 'Tổ chuyên môn' }], [{ type: 'office', label: 'Phòng Khảo thí', sub: 'Thi – kiểm tra' }, { type: 'meeting', label: 'Phòng Câu lạc bộ', sub: 'Sinh hoạt câu lạc bộ' }]];

export function mainHouse(W) {
  const M = W.M, b = W.b;
  // back row: offices; its corridor looks into the court
  const res = buildWing(W, {
    name: 'Nhà hiệu bộ', path: [[(M_X0 + M_X1) / 2, Z0], [(M_X0 + M_X1) / 2, Z1]], D: M_X1 - M_X0, cw: 2.8, s: 1, floors: 4, tallBack: true, view: { sill: 0.5 }, openStart: true, openLast: true,
    bays: () => [{ len: 3.6, type: 'stair' }, { len: 3.6, type: 'wc' }, { len: 5.6, type: 'room' }, { len: 5.4, type: 'room' }, { len: 8.2, type: 'room' }, { len: 3.6, type: 'stair' }],
    room: (k, r) => r.type === 'room' ? OFFICES[k][r.roomIndex] : r.type === 'wc' ? { type: 'wc', label: 'WC', sub: k % 2 ? 'Nữ' : 'Nam' } : { type: r.type },
    openEdge: () => true,
  });
  { const f = res.segs[0].fv; for (let u = 1; u < 30; u += 1.2) { const [x, z] = f.p(u, M_X1 - M_X0 + 0.25); b.box(M.white, 0.12, floorY(4) + 0.6, 0.4, x, (floorY(4) + 0.6) / 2, z, { ry: f.ry, tile: 2 }); W.coll.frameBox(f, u - 0.08, u + 0.08, M_X1 - M_X0 + 0.03, M_X1 - M_X0 + 0.47, 0, floorY(4) + 0.6); } }      // white fins between the tall panes at the back
  for (const z of [AX - 6.8, AX + 6.8]) for (let i = 0; i < 7; i++) b.box(M.metal, 5.6, 0.16, 0.5, -12.4, floorY(4) + 0.12, z - 4.2 + i * 1.4, { rx: 0.5, tile: 0 });      // louvres over the two light wells of the roof
  // galleries round the court, the bridge in its middle, the bridges to the class blocks
  const V = [[M_X1, FX0, Z0 + 3.6, AX - 1.3], [M_X1, FX0, AX + 1.3, Z1 - 3.6]];      // the two openings
  for (let k = 0; k <= 4; k++) {
    const y = floorY(k), roof = k === 4, top = floorY(k + 1) - SLAB;
    for (const [z0, z1] of [[Z0, Z0 + 3.6], [AX - 1.3, AX + 1.3], [Z1 - 3.6, Z1]]) W.slab(rect(M_X1, FX0, z0, z1), k, { roof, corridor: true });
    if (k) for (const [z0, z1] of [[AX - EDGE, Z0], [Z1, AX + EDGE]]) { W.slab(rect(BRIDGE[0], BRIDGE[1], z0, z1), k, { roof, corridor: true }); for (const x of BRIDGE) W.parapet([x, z0], [x, z1], y, roof ? 0.9 : 1.05, !roof); }
    if (k) for (const [x0, x1, z0, z1] of V) for (const [P, Q] of [[[x0, z0], [x1, z0]], [[x1, z0], [x1, z1]], [[x1, z1], [x0, z1]], [[x0, z1], [x0, z0]]]) W.parapet(P, Q, y, roof ? 0.9 : 1.05, !roof);
    if (k) for (const z of [Z0, Z1]) W.parapet([M_X1, z], [roof ? FXG : FXW, z], y, roof ? 0.9 : 1.05, !roof);
    if (roof) continue;
    for (const x of [M_X1, FX0]) for (const z of [Z0, Z0 + 3.6, AX - 1.3, AX + 1.3, Z1 - 3.6, Z1]) W.column([x, z], y, top, k ? 0.32 : 0.45);
    for (const [z0, z1] of [[Z0, Z0 + 3.6], [AX - 1.3, AX + 1.3], [Z1 - 3.6, Z1]]) b.box(M.tube, 0.62, 0.05, 0.2, -0.5, top - 0.025, (z0 + z1) / 2, { tile: 0 });
  }
  for (const [x0, x1, z0, z1] of V) {      // the court: lawn, a tree, benches
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; b.box(M.grass, x1 - x0 - 3.4, 0.05, z1 - z0 - 3.4, cx, 0.045, cz, { tile: 3 }); W.treeRing(cx, cz); W.tree(cx, cz, 0.8, true, 'banglang', 0.26);
    for (const s of [-1, 1]) { W.inst.place('parkBench', cx + s * 3.0, 0.07, cz, s * Math.PI / 2); for (const d of [-0.4, 0.4]) W.seatAt(cx + s * 2.95, 0.07, cz + d, s * Math.PI / 2, 0.46); }
  }
  W.places.push({ name: 'Sân trong nhà hiệu bộ', x: -0.5, z: AX, y: FY, yaw: Math.PI / 2 });
  frontHouse(W);
  W.mapShapes.push({ kind: 'building', pts: [[M_X0, Z0], [FXG, Z0], ...arcOf(CX, AX, R, -TH, TH, 12), [FXG, Z1], [M_X0, Z1]], label: 'Nhà hiệu bộ', sub: 'Sảnh – hội trường', color: '#f3d9c4', at: [2, AX] });
  for (const [x0, x1, z0, z1] of V) W.mapShapes.push({ kind: 'court', pts: rect(x0, x1, z0, z1) });
}

function frontHouse(W) {
  const M = W.M, b = W.b, arc = (r, a0 = -TH, a1 = TH, n = 36) => arcOf(CX, AX, r, a0, a1, n), poly = [[FX0, Z0], ...arc(R), [FX0, Z1]];
  for (let k = 0; k <= 4; k++) W.slab(poly, k, { roof: k === 4, mat: k === 1 ? M.wood : null });
  // side walls and the wall towards the corridor
  const N7 = [7.2, 22.8];      // the partition walls, measured from Z0
  for (let k = 0; k < 4; k++) {
    const y = floorY(k), top = floorY(k + 1) - SLAB, win = [1, 3.6, 6.2].map(a => ({ a0: a, a1: a + 1.9, y0: y + 0.9, y1: y + 2.6 }));
    for (const [z, s] of [[Z0, -1], [Z1, 1]]) { W.wall(M.ext, [FXW, z], [FXG + 0.1, z], y, top, win, { between: true, out: [0, s], depth: 7 }); if (k) course(W, [FXW, z], [FXG, z], [0, s], y); }
    const f = new Frame(FXW, Z0, 0, 1, -1), doors = k ? [[0.6, 1.6], [5.6, 6.6], [9, 10.8], [19.2, 21], [23.4, 24.4], [28.4, 29.4]] : [[3, 6], [13, 17], [24, 27]], glass = k ? [[2.3, 3.6], [4, 5.2], [12, 14.4], [15.6, 18], [25.2, 26.4], [26.8, 28]] : [];
    W.wall(M.wall, [FXW, Z0], [FXW, Z1], y, top, [...doors.map(([a0, a1]) => ({ a0, a1, y0: y, y1: y + (k ? 2.25 : 2.7) })), ...glass.map(([a0, a1]) => ({ a0, a1, y0: y + 1.2, y1: y + 2.45 }))], { between: true });
    if (!k) continue; for (const [p, q] of doors) doorLeaves(W, f, p, q, y, -1);
    N7.forEach((u) => { const z = Z0 + u; W.wall(M.wall, [FXW, z], [CX + Math.sqrt(R * R - (z - AX) ** 2) - 0.15, z], y, top, [], { between: true }); });
    SIDE[k].forEach((room, i) => { W.lod.room('hall', k); W.furnish(room, new Frame(FXW, Z0 + (i ? N7[1] : 0), 0, 1, -1), 7.2, 9.6, y, top, { k }); W.lod.all(); W.addLabel(room.label, room.sub, FXW - 0.115, y + 2.62, Z0 + (i ? N7[1] : 0) + 3.6, -Math.PI / 2); });
  }
  // the curved front, storeys 2 to 4: white parapets, glass, brick-red blades between tall white pillars
  const segs = arc(R - 0.1), pill = [Math.asin(5.2 / R), Math.asin(13.9 / R)], n = segs.length - 1;
  for (let k = 1; k < 4; k++) {
    const y = floorY(k), top = floorY(k + 1) - SLAB; b.add(M.white, runMould(segs, [[0.1, y], [0.1, y + 0.9], [-0.1, y + 0.9], [-0.1, y]], { tile: 2, caps: true }));
    for (let i = 0; i < n; i++) {
      const P = segs[i], Q = segs[i + 1], a = -TH + 2 * TH * (i + 0.5) / n, L = Math.hypot(Q[0] - P[0], Q[1] - P[1]);
      without(b.span(M.curtain, P, Q, y + 0.9, top, 0.03, { tile: 0 }), 0, 1, 2, 3); without(b.box(M.frame, 0.06, top - y - 0.9, 0.12, P[0], (y + 0.9 + top) / 2, P[1]), 2, 3); W.coll.seg(P, Q, 0.25, y, top);
      if (i % 2) W.sunWindows.push({ c: [Q[0], (y + 0.9 + top) / 2, Q[1]], u: [(Q[0] - P[0]) / L, (Q[1] - P[1]) / L], hw: L, hh: (top - y - 0.9) / 2, n: [Math.cos(a), Math.sin(a)], depth: 12, base: y });
    }
  }
  for (let k = 1; k <= 4; k++) { const lo = floorY(k) - SLAB - 0.1; b.add(k === 1 || k === 4 ? M.white : M.brickRed, runMould(arc(R + 0.15), [[-0.15, lo + 0.06], [-0.15, lo], [0.22, lo], [0.22, floorY(k) + 0.12], [-0.15, floorY(k) + 0.12]], { tile: 2, caps: true })); }
  for (let i = 0; i <= 34; i++) { const a = -TH + 0.02 + (2 * TH - 0.04) * i / 34; if (pill.some(p => Math.abs(Math.abs(a) - p) < 0.022)) continue; const r = R + 0.32; without(b.box(M.brickRed, 0.16, floorY(4) - floorY(1) - 0.5, 0.5, CX + Math.cos(a) * r, (floorY(4) + floorY(1)) / 2 - 0.1, AX + Math.sin(a) * r, { ry: -a + Math.PI / 2, tile: 1 }), 2, 3); }
  for (const p of pill) for (const s of [-1, 1]) { const a = s * p, r = R + 0.42, x = CX + Math.cos(a) * r, z = AX + Math.sin(a) * r, h = floorY(4) + 1.25; b.geo(M.white, softBox(0.78, h, 0.95, 0.04, 2), [x, h / 2, z], [0, -a + Math.PI / 2, 0]); b.geo(M.stone, softBox(0.9, 0.5, 1.07, 0.03, 1.6), [x, 0.25, z], [0, -a + Math.PI / 2, 0]); W.coll.add(x, z, 0.45, 0.53, -Math.sin(a), Math.cos(a), 0, h); }
  for (const dz of [-9.5, 9.5]) { const x = CX + Math.sqrt(R * R - dz * dz) - 0.5; b.geo(M.white, new THREE.CylinderGeometry(0.24, 0.24, floorY(1) - SLAB - FY, 16, 1, true), [x, (floorY(1) - SLAB + FY) / 2, AX + dz]); W.coll.aabb(x - 0.24, x + 0.24, AX + dz - 0.24, AX + dz + 0.24, 0, floorY(1)); }
  // roof: parapet, blue vault, the name in red letters along the curve
  bentParapet(W, arc(R - 0.05), floorY(4), 1.2); W.parapet([FX0, Z0], [FX0, Z0 + 3.6], floorY(4), 0.9); W.parapet([FX0, Z1 - 3.6], [FX0, Z1], floorY(4), 0.9);
  blueVault(W, [7.9, Z0 + 2.4], [7.9, Z1 - 1.2], [16.4, Z1 - 1.2], [16.4, Z0 + 2.4], floorY(4), true, true, 1.0);
  { const h = 0.4, r = R + 0.05, g = new THREE.CylinderGeometry(r, r, 1.9, 64, 1, true, Math.PI / 2 - h, 2 * h), sign = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: T.letterSignTexture('TRƯỜNG THPT TÙNG THIỆN'), transparent: true, alphaTest: 0.4, roughness: 0.5, side: THREE.FrontSide })); sign.position.set(CX, floorY(4) + 2.3, AX); W.root.add(sign); for (let a = -h; a <= h + 0.01; a += h / 4) b.box(M.steel, 0.06, 1.7, 0.06, CX + Math.cos(a) * (r - 0.08), floorY(4) + 2.0, AX + Math.sin(a) * (r - 0.08)); }
  // ground floor: an open porch, then glass with the door in the middle
  { const y = FY, top = floorY(1) - SLAB, m = 11, w = (Z1 - Z0) / m; for (let i = 0; i <= m; i++) b.box(M.frame, 0.12, top - y, 0.08, FXG, (y + top) / 2, Z0 + i * w); b.box(M.frame, 0.1, 0.1, Z1 - Z0, FXG, 2.75, AX); b.box(M.frame, 0.12, 0.14, Z1 - Z0, FXG, top - 0.07, AX);
    for (let i = 0; i < m; i++) { const z = Z0 + (i + 0.5) * w; b.box(M.curtain, 0.02, top - 2.94, w - 0.08, FXG, (top + 2.66) / 2, z, { tile: 0 }); if (i === 5) continue; b.box(M.stone, 0.22, 0.4, w, FXG, y + 0.2, z, { tile: 1.6 }); b.box(M.curtain, 0.02, 2.3 - y, w - 0.08, FXG, (y + 3.1) / 2, z, { tile: 0 }); W.coll.aabb(FXG - 0.12, FXG + 0.12, z - w / 2, z + w / 2, y, top); W.sunWindows.push({ c: [FXG, 1.8, z], u: [0, 1], hw: w / 2 - 0.05, hh: 1.1, n: [1, 0], depth: 9, base: y }); }
    for (const s of [-1, 1]) { const z = AX + s * (w / 2 - 0.05), L = 1.24, x = FXG + 0.06; b.box(M.curtain, L - 0.1, 2.2, 0.02, x + L / 2, y + 1.15, z, { tile: 0 }); for (const q of [x + 0.04, x + L - 0.04]) b.box(M.steel, 0.07, 2.3, 0.045, q, y + 1.15, z); for (const h of [0.06, 2.24]) b.box(M.steel, L, 0.1, 0.045, x + L / 2, y + h, z); W.coll.aabb(x, x + L, z - 0.04, z + 0.04, y, y + 2.3); } }
  // the round platform in front, two low steps
  for (const [r, h] of [[9.5, 0.1], [9.05, 0.2], [8.6, FY]]) { const p = [[18.6, AX - r], ...arcOf(20.4, AX, r, -Math.PI / 2, Math.PI / 2, 28), [18.6, AX + r]]; b.prism(M.stair, p, 0, h, { tile: 1.5, bottom: false }); W.fl.poly(p, h); if (h !== 0.1) b.add(M.black, runMould(arcOf(20.4, AX, r, -Math.PI / 2, Math.PI / 2, 28), [[0.004, h - 0.03], [0.004, h + 0.004], [-0.05, h + 0.004]], { tile: 1 })); }
  for (const s of [-1, 1]) for (const x of [18.6, 22.2]) flowerBed(W, x + (x > 20 ? 0.4 : 0.6), AX + s * (x > 20 ? 11.4 : 13.6), [0.99, 0.75, 0.42]);
  lobbyAndHalls(W, 11, AX);
}

/** What stands in the front house: lobby, assembly hall, room of the school's history, creative room. */
function lobbyAndHalls(W, cx, cz) {
  const M = W.M, b = W.b, storey = (k) => W.lod.room('hall', k, { reach: 110 }), lx = FXW + 0.115;
  let y = floorY(0); storey(0); hallLobby(W, { cx, cz, y, top: floorY(1) - SLAB, column: false, desk: [cx - 0.6, cz + 8.6] });
  W.plane(M.honor, 4.24, 2.4, new Frame(cx + 3.2, cz, 1, 0, 1), 0.1, 0, y + 1.5, 1, 0); W.planBoard = [cx + 3.1, y + 1.5, cz];      // (its back: the plan of the school, see World.buildFence)
  W.coll.aabb(cx + 2.95, cx + 3.45, cz - 2.3, cz + 2.3, y, y + 2.7); W.addInteract({ type: 'honor', pos: new V3(cx + 4.5, y, cz), label: 'Xem Bảng vàng thành tích' }); W.addInteract({ type: 'map', pos: new V3(cx + 2.0, y, cz), label: 'Xem bản đồ trường' });
  for (const [px, pz, yaw] of [[cx + 2.4, cz - 11.5, 0], [cx + 2.4, cz - 8, Math.PI], [cx - 1.6, cz - 11.5, 0], [cx - 1.6, cz - 8, Math.PI]]) { W.inst.place('sofa', px, y, pz, yaw); for (const dx of [-0.6, 0, 0.6]) W.seatAt(px + dx * Math.cos(yaw), y, pz + (yaw ? -0.05 : 0.05), yaw, 0.44); }
  for (const [px, pz] of [[16.4, cz - 4.4], [16.4, cz + 4.4], [16.4, Z0 + 0.8], [16.4, Z1 - 0.8], [8.4, Z0 + 0.8], [8.4, cz + 4.6]]) W.inst.place('pot', px, y, pz, 0);
  W.lod.all(); W.addLabel('Sảnh chính', 'Nhà hiệu bộ', FXG + 0.09, 3.1, cz, Math.PI / 2, 1.3, 0.4); W.places.push({ name: 'Sảnh chính', x: 44, z: cz, yaw: Math.PI / 2, look: [18, cz] });
  // 2nd storey: the assembly hall, stage in front of the curved windows
  y = floorY(1); storey(1); b.box(M.wood, 2.6, 0.4, 10, 19.2, y + 0.2, cz, { tile: 1 }); W.fl.poly(rect(17.9, 20.5, cz - 5, cz + 5), y + 0.4); W.stepBlock(17.9, 20.5, cz - 5, cz + 5, y, y + 0.4);
  W.screenAt('hall', new Frame(20.2, cz, -1, 0, 1), -0.2, 0, y + 2.1, 'Hội trường');
  for (let i = 0; i < 7; i++) for (let j = -11; j <= 11; j++) { if (Math.abs(j) < 1) continue; const px = 16 - i * 1.05, pz = cz + j * 0.62; if (Math.abs(pz - cz) > 7.2) continue; W.inst.place('hallChair', px, y, pz, -Math.PI / 2); W.seatAt(px, y, pz, -Math.PI / 2, 0.46); }
  W.addLabel('Hội trường', 'Sinh hoạt – sự kiện', FXW - 0.115, y + 2.72, cz, -Math.PI / 2, 1.3, 0.4);
  // 3rd storey: the history of the school
  y = floorY(2); storey(2);
  for (let i = -5; i <= 5; i++) { const a = i * 0.045, x = CX + Math.cos(a) * (R - 1.5), z = cz + Math.sin(a) * (R - 1.5); W.inst.place('case', x, y, z, -a - Math.PI / 2 + Math.PI); }
  b.box(M.woodDark, 0.25, 2.7, 4.4, 13, y + 1.35, cz, { tile: 1 }); W.plane(M.honor, 4.2, 2.6, new Frame(13, cz, 1, 0, 1), 0.13, 0, y + 1.5, 1, 0); W.plane(M.flag, 1.8, 1.2, new Frame(13, cz, 1, 0, 1), -0.13, 0, y + 1.8, -1, 0); W.coll.aabb(12.85, 13.15, cz - 2.2, cz + 2.2, y, y + 2.7);
  W.addInteract({ type: 'honor', pos: new V3(14.4, y, cz), label: 'Xem Bảng vàng thành tích' }); W.addLabel('Phòng truyền thống', 'Lịch sử nhà trường', FXW - 0.115, y + 2.72, cz, -Math.PI / 2, 1.3, 0.4);
  for (const [px, pz, yaw] of [[lx + 0.6, cz - 2.4, -Math.PI / 2], [lx + 0.6, cz + 2.4, -Math.PI / 2]]) W.inst.place('sofa', px, y, pz, yaw);
  // 4th storey: robots and ideas
  y = floorY(3); storey(3); W.screenAt('class', new Frame(20.4, cz, -1, 0, 1), 0, 0, y + 1.6, 'Phòng sáng tạo');
  for (const [px, pz] of [[16, cz - 4.6], [16, cz + 4.6], [11.6, cz - 5.2], [11.6, cz + 5.2], [13.4, cz]]) { W.inst.place('roundTable', px, y, pz, 0); W.coll.add(px, pz, 0.75, 0.75, 1, 0, y, y + 0.8); for (let a = 0; a < TAU - 0.1; a += TAU / 4) { const sx = px + Math.cos(a) * 1.15, sz = pz + Math.sin(a) * 1.15, yaw = Math.atan2(Math.cos(a), Math.sin(a)); W.inst.place('chair', sx, y, sz, yaw); W.seatAt(sx, y, sz, yaw, 0.46); } }
  W.addLabel('Phòng Sáng tạo', 'Khoa học – Công nghệ', FXW - 0.115, y + 2.72, cz, -Math.PI / 2, 1.3, 0.4); W.lod.all();
  for (let k = 1; k < 4; k++) { for (const [dx, dz] of [[0, 0], [-1.5, 5], [-1.5, -5], [4, 4], [4, -4]]) b.box(M.tube, 1.2, 0.05, 0.05, 13 + dx, floorY(k + 1) - SLAB - 0.05, cz + dz, { tile: 0 }); W.interiorLightSpots.push(new V3(13, floorY(k + 1) - 0.9, cz)); }
}

// ---------------------------------------------------------------- sports hall over the canteen (in its own plan, see GYM)
export function sportsHall(W) { W.turned(GYM.ox, GYM.oz, GYM.a, () => hallPlan(W)); corner(W, true); W.mapShapes.push({ kind: 'building', pts: [APEX, [WEST, AX - EDGE - D], [WEST - D, AX - EDGE - D]].map(mir) }); }
function hallPlan(W) {
  const { L, W: B } = GYM, M = W.M, b = W.b, XC = 24, y0 = FY, y1 = floorY(1), roof = floorY(4), canTop = y1 - SLAB, wall = (P, Q, a, c, ops, out, mat = M.ext) => W.wall(mat, P, Q, a, c, ops, { out, depth: 9 });
  W.slab(rect(0, L, 0, B), 0, {}); W.slab(rect(0, L, 0, B), 1, { mat: M.wood });
  // ground floor: canteen 24 m long, beside it an open hall on pillars
  const ops = { front: [[2, 5.2], [6.4, 9.6], [14.4, 17.6], [18.8, 22]].map(([a0, a1]) => ({ a0, a1, y0: y0 + 1, y1: y0 + 2.9 })).concat({ a0: 10.6, a1: 13.4, y0, y1: y0 + 2.8 }), side: [{ a0: 2, a1: 5, y0, y1: y0 + 2.7 }, { a0: 11.8, a1: 14.8, y0: y0 + 1, y1: y0 + 2.9 }], back: [{ a0: 3, a1: 5, y0, y1: y0 + 2.4 }], end: [{ a0: 5, a1: 10, y0: y0 + 1, y1: y0 + 2.9 }] };
  const walls = [[[0, 0], [XC, 0], ops.front, [0, 1]], [[XC, 0], [XC, B], ops.side, [-1, 0]], [[XC, B], [0, B], ops.back, [0, -1]], [[0, B], [0, 0], ops.end, [1, 0]]]; for (const [P, Q, o, n] of walls) wall(P, Q, y0, canTop, o, [-n[0], -n[1]]);
  for (const x of [28.1, 32.2, L]) for (const z of [0.2, B - 0.2]) W.column([x - (x === L ? 0.25 : 0), z], y0, canTop, 0.55); W.column([L - 0.25, B / 2], y0, canTop, 0.55);
  for (const x of [27, 33]) for (const z of [4, 12]) b.box(M.tube, 1.2, 0.05, 0.12, x, canTop - 0.03, z, { tile: 0 });
  W.lod.room('open hall', 0, { sill: Infinity, reach: 60 }); for (const x of [28, 33]) tableTennis(W, x, 8, y0); W.lod.all();
  W.lod.room('canteen', 0, { sill: Infinity, reach: 90 }); W.buildServingLine(0, XC, B, y0, { z0: 0, top: canTop, walls });
  for (let x = 2.5; x < XC - 4.5; x += 3.3) for (let z = 2.5; z < B - 7; z += 2.6) { W.inst.place('ctable', x, y0, z, 0); W.coll.aabb(x - 0.9, x + 0.9, z - 0.4, z + 0.4, y0, y0 + 0.8); for (const sz of [-0.62, 0.62]) for (const sx of [-0.5, 0.5]) W.seatAt(x + sx, y0, z + sz, sz < 0 ? Math.PI : 0, 0.46); }
  W.lod.all(); W.interiorLightSpots.push(new V3(7, canTop - 0.7, 6), new V3(17, canTop - 0.7, 6)); W.addLabel('Nhà ăn', 'Bếp ăn bán trú', 12, y0 + 3.05, -0.115, Math.PI, 1.3, 0.4);
  // the hall above: tall glass between white ribs towards the pitch, three rows of windows towards the garden
  const g0 = y1 + 0.9, g1 = roof - 1.1, tall = (len) => { const o = []; for (let a = 1; a < len - 2.4; a += 2.45) o.push({ a0: a, a1: a + 1.8, y0: g0 + 1.6, y1: g1, tall: true }); return o; };
  wall([0, 0], [L, 0], y1, roof, tall(L), [0, -1]); wall([L, 0], [L, B], y1, roof, tall(B), [1, 0]);
  const rows = []; for (let a = 1; a < L - 2.6; a += 3.45) for (const h of [4.3, 7.7]) rows.push({ a0: a, a1: a + 2.9, y0: y1 + h, y1: y1 + h + 1.6 }); wall([L, B], [0, B], y1, roof, [...rows, { a0: 2.9, a1: 5.7, y0: y1, y1: y1 + 2.7 }], [0, 1]);      // (the door: from the landing of the class block)
  W.wall(M.brickRed, [0, B], [0, 0], y1, roof, [{ a0: 5, a1: 11, y0: y1 + 4, y1: y1 + 6.6 }], { out: [-1, 0], depth: 6 }); b.box(M.brickRed, 0.24, canTop - y0, 5, -0.02, (y0 + canTop) / 2, 13.4, { tile: 1 });
  for (let a = 0.35; a < L; a += 2.45) b.box(M.white, 0.22, roof - y1 + 0.5, 0.6, a, (roof + y1) / 2 - 0.25, -0.38, { tile: 2 }); for (let a = 0.35; a < B; a += 2.45) b.box(M.white, 0.6, roof - y1 + 0.5, 0.22, L + 0.38, (roof + y1) / 2 - 0.25, a, { tile: 2 });
  for (const h of [y1, y1 + 3.6, y1 + 7.1]) b.box(M.white, L, 0.34, 0.34, L / 2, h - 0.02, B + 0.2, { tile: 2 });
  for (const [P, Q, n] of [[[0, 0], [L, 0], [0, -1]], [[L, 0], [L, B], [1, 0]]]) course(W, P, Q, n, y1);
  W.slab(rect(0, L, 0, B), 4, { roof: true }); b.box(M.roof, L - 4, 0.5, B - 5, L / 2, roof + 0.25, B / 2 + 0.6, { tile: 3 }); for (const [P, Q] of [[[0, 0], [L, 0]], [[L, 0], [L, B]], [[L, B], [0, B]], [[0, B], [0, 0]]]) W.parapet(P, Q, roof, 0.9);
  W.plane(M.sports, 9, 4.5, new Frame(L + 0.13, B / 2, 0, 1, -1), 0, 0.56, y1 + 7.2, 0, 1);
  // inside: court along the hall, a small stand at its far end
  W.lod.room('gym', 1, { sill: Infinity, reach: 90 }); const cx = 19.4, cz = B / 2;
  { const m = new THREE.Mesh(new THREE.PlaneGeometry(24, 13), new THREE.MeshStandardMaterial({ map: T.courtTexture(24, 13, 6.25), roughness: 0.6 })); m.rotation.x = -Math.PI / 2; m.position.set(cx, y1 + 0.012, cz); m.receiveShadow = true; W.lod.hang(m); }
  basket(W, cx - 12, cz, 1, 0, y1); basket(W, cx + 12, cz, -1, 0, y1); W.bleachers(0.25, 3.45, 1.6, B - 1.6, y1, 'x+', 4, 'Ngồi khán đài nhà thi đấu');
  W.ball('basket', cx, y1 + 0.3, cz + 1, { x0: 5.4, x1: L - 1, z0: 0.4, z1: B - 0.4, y: y1 });
  for (let x = 4; x < L; x += 5.6) for (const z of [4, B - 4]) b.box(M.tube, 1.2, 0.08, 0.3, x, roof - SLAB - 0.1, z, { tile: 0 }); for (let x = 3.6; x < L; x += 5.6) b.box(M.white, 0.35, 0.7, B - 0.3, x, roof - SLAB - 0.35, B / 2, { tile: 2 });
  W.lod.all(); W.interiorLightSpots.push(new V3(12, roof - 3, cz), new V3(26, roof - 3, cz)); W.addLabel('Nhà đa năng', 'Thể chất – thi đấu', L - 4.3, y1 + 3.0, B + 0.12, 0, 1.3, 0.4);
  W.mapShapes.push({ kind: 'building', pts: rect(0, L, 0, B), label: 'Nhà đa năng', sub: 'Tầng 1: nhà ăn', color: '#e6e3dc' });
  W.places.push({ name: 'Nhà ăn', x: 12, z: -9, yaw: Math.PI, look: [12, 0] }, { name: 'Nhà đa năng', x: L - 4.3, z: B - 2.2, y: y1, yaw: Math.PI / 2, look: [cx, cz] });
  W.gymPlan = W.T;
}
function tableTennis(W, x, z, y) {
  const M = W.M, b = W.b; b.box(M.green, 1.52, 0.04, 2.74, x, y + 0.74, z, { tile: 0 }); b.box(M.white, 0.02, 0.004, 2.74, x, y + 0.762, z, { tile: 0 }); for (const s of [-1, 1]) { b.box(M.white, 0.03, 0.004, 2.74, x + s * 0.745, y + 0.762, z, { tile: 0 }); b.box(M.white, 1.52, 0.004, 0.03, x, y + 0.762, z + s * 1.355, { tile: 0 }); }
  b.add(M.metal, rods([[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([p, q]) => [x + p * 0.6, z + q * 1.1]), [[0.022, y], [0.022, y + 0.72]])); b.box(M.net, 1.83, 0.15, 0.01, x, y + 0.84, z, { tile: 0.4 }); for (const s of [-1, 1]) b.box(M.metal, 0.02, 0.17, 0.03, x + s * 0.91, y + 0.83, z); W.coll.aabb(x - 0.76, x + 0.76, z - 1.37, z + 1.37, y, y + 0.78);
}

// ---------------------------------------------------------------- ground
export function grounds(W) {
  const M = W.M, b = W.b, r = rng(29);
  b.prism(M.concrete, PAVED, 0, 0.028, { tile: 2.4, bottom: false }); b.prism(M.pavers, YARD, 0, 0.045, { tile: 1.2, bottom: false });
  W.mapShapes.push({ kind: 'paving', pts: PAVED }, { kind: 'paving', pts: YARD, label: 'Sân trường', sub: 'S', at: [57, AX] });
  // the way from the gate, flagpole, board of notes
  W.flagpole(38, AX); W.guestbook(22.5, AX + EDGE - 3.4);
  W.places.push({ name: 'Sân trường (S)', x: 47, z: AX - 5, yaw: Math.PI / 2, look: [20, AX - 3.6] });
  // two rows of trees along each of the bent front parts
  for (const s of [1, -1]) W.turned(BX, AX - s * (EDGE + D / 2), s * Math.PI / 4, () => {
    for (let i = 0; i < 4; i++) {
      const x = 3.5 + i * 7, z = s * (D / 2 + 5); W.inst.place('planter', x, 0, z, 0); W.coll.aabb(x - 1.6, x + 1.6, z - 1.6, z + 1.6, 0, 0.5); W.fl.poly(rect(x - 1.6, x + 1.6, z - 1.6, z + 1.6), 0.5);
      for (const [dx, dz, yaw] of [[0, -1.35, 0], [0, 1.35, Math.PI]]) W.seatAt(x + dx, 0, z + dz, yaw, 0.5); W.tree(x, z, 0.85, true, i % 2 ? 'bang' : 'phuong', 0.45); plantBed(W.leafCards, x, z, 0.46, 1.08);
      const x2 = 7 + i * 7, z2 = s * (D / 2 + 11); W.treeRing(x2, z2); W.tree(x2, z2, 0.8, true, i % 2 ? 'phuong' : 'bang', 0.26);
    }
  });
  const lamp = (x, z, yaw) => { W.inst.place('lampPost', x, 0, z, yaw); W.lampSpots.push(new V3(x - Math.sin(yaw) * 0.6, 3.95, z - Math.cos(yaw) * 0.6)); W.coll.aabb(x - 0.1, x + 0.1, z - 0.1, z + 0.1, 0, 4); };
  for (const [x, d] of [[33, 15.5], [46, 19], [57, 22], [66, 19.5], [74, 12]]) for (const s of [-1, 1]) lamp(x, AX + s * d, s < 0 ? Math.PI : 0);
  // strips beside the class blocks: two rows of trees, a brick walk between them, benches
  for (const s of [-1, 1]) {
    const Z = (d) => AX + s * d; pathWay(W, [[-24, Z(44.5)], [30, Z(44.5)]], 4.6, M.path, { y: 0.045, tile: 1.2 });
    for (let x = -27; x <= 42; x += 8.6) for (const [d, kind] of [[38, 'banglang'], [51, x % 2 ? 'sau' : 'xacu']]) { W.treeRing(x, Z(d)); W.tree(x, Z(d), 0.8 + r() * 0.2, true, kind, 0.26); }
    for (let x = -18; x <= 28; x += 11.5) { W.inst.place('parkBench', x, 0, Z(47.4), s < 0 ? Math.PI : 0); for (const dx of [-0.4, 0.4]) W.seatAt(x + dx, 0, Z(47.4), s < 0 ? Math.PI : 0, 0.46); }
    for (const x of [-22, -4, 14, 32]) lamp(x, Z(41), s < 0 ? 0 : Math.PI);
  }
  // half-round garden behind the main house
  const dome = [[-18.9, AX - 13], ...Array.from({ length: 25 }, (_, i) => { const a = -Math.PI / 2 + Math.PI * i / 24; return [-18.9 - Math.cos(a) * 14.6, AX + Math.sin(a) * 13]; }), [-18.9, AX + 13]]; b.prism(M.grass, dome, 0, 0.06, { tile: 3, bottom: false }); W.mapShapes.push({ kind: 'garden', pts: dome });
  pathWay(W, [[-19.4, AX], [-34, AX]], 3, M.path, { y: 0.07, tile: 1.2 }); pathWay(W, Array.from({ length: 19 }, (_, i) => { const a = -1.32 + 2.64 * i / 18; return [-19.4 - Math.cos(a) * 9, AX + Math.sin(a) * 8.6]; }), 1.8, M.path, { y: 0.072, tile: 1.2, kerbs: false });
  for (const s of [-1, 1]) for (const [x, d, k] of [[-24, 4.6, 'banglang'], [-23, 10.6, 'phuong'], [-31, 5.4, 'phuong']]) W.tree(x, AX + s * d, 0.62, true, k); for (const s of [-1, 1]) { W.inst.place('parkBench', -22.4, 0, AX + s * 2.4, s < 0 ? Math.PI : 0); for (const dx of [-0.4, 0.4]) W.seatAt(-22.4 + dx, 0, AX + s * 2.35, s < 0 ? Math.PI : 0, 0.46); }
  gardens(W, lamp);
}

/** Lawn with winding paths south of the class blocks (down to the lake) and in the corner between gate and street. */
function gardens(W, lamp) {
  const M = W.M, r = rng(77), ways = [], way = (p, w) => { ways.push([p, w]); pathWay(W, p, w, M.path, { y: 0.04 + ways.length * 0.003, tile: 1.2, kerbs: false }); }, ring = (cx, cz, rx, rz, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + Math.cos(a) * rx, cz + Math.sin(a) * rz]; });
  const off = (p, a, q) => Math.hypot(p[0] + (q[0] - p[0]) * Math.max(0, Math.min(1, ((a[0] - p[0]) * (q[0] - p[0]) + (a[1] - p[1]) * (q[1] - p[1])) / ((q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2 || 1))) - a[0], p[1] + (q[1] - p[1]) * Math.max(0, Math.min(1, ((a[0] - p[0]) * (q[0] - p[0]) + (a[1] - p[1]) * (q[1] - p[1])) / ((q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2 || 1))) - a[1]);
  const clear = (x, z, pad) => ways.every(([p, w]) => p.every((q, i) => !i || off(p[i - 1], [x, z], q) > w / 2 + pad));
  // south: a wide ring, a smaller one towards the street, the way to the landing
  way(ring(-35.6, 94.5, 25, 14.6, -0.35, TAU - 0.9, 34), 4); way(ring(-9, 108, 15.5, 14.5, -2.4, 1.5, 24), 2.4); way([[-35.6, 76.6], [-35.6, 80]], 3); way([[-2, 76.6], [-4, 86], [-6, 94]], 2.4); way(ring(-36, 90, 12, 8.5, 0.2, Math.PI - 0.2, 14), 1.8); way([[-53, 105], [-57.5, 118], [-58, 139.6]], 2.4);
  // east: a ring with its spokes
  way(ring(68, -50, 9.5, 9.5, 0, TAU, 30), 2.2); way([[56.5, -30.5], [61.5, -42.6]], 2.2); way([[77.3, -50], [92, -58], [97, -64]], 2); way([[72, -41.6], [78, -26], [82.5, -9], [84, 5]], 2.2); way([[59, -54], [46.4, -57]], 2); way([[78, -26], [66, -18.4]], 2);
  const S = [[-73, 107], [-77, 121], [-72, 131], [-61, 139], [-45, 133], [-26, 128.5], [-4, 135.5], [2, 127], [9, 126.5], [14.5, 92], [50, 92], [59, 80], [54, 78.8], [11.5, 78], [-61, 78], [-75, 81.5], [-76.5, 88], [-82, 92.5]], plant = (poly, n, kinds, s0 = 0.75) => { const xs = poly.map(p => p[0]), zs = poly.map(p => p[1]), done = []; for (let i = 0; i < n * 14 && done.length < n; i++) { const x = Math.min(...xs) + r() * (Math.max(...xs) - Math.min(...xs)), z = Math.min(...zs) + r() * (Math.max(...zs) - Math.min(...zs)); if (!pointInPoly(x, z, poly) || !clear(x, z, 1.1) || done.some(q => Math.hypot(q[0] - x, q[1] - z) < 4.6)) continue; done.push([x, z]); W.tree(x, z, s0 + r() * 0.45, true, kinds[Math.floor(r() * kinds.length)]); } };
  plant(S, 58, ['autumn', 'phuong', 'sau', 'bang', 'banglang', 'autumn']); plant(GARDEN_E, 24, ['autumn', 'phuong', 'bang', 'banglang', 'autumn'], 0.65);
  W.mapShapes.push({ kind: 'garden', pts: S, label: 'Vườn – hồ', sub: 'H' }, { kind: 'garden', pts: GARDEN_E, label: 'Vườn hoa cổng trường' });
  // flowers and benches on the rings
  for (let i = 0; i < 7; i++) { const a = i * TAU / 7; W.turned(68 + Math.cos(a) * 6.6, -50 + Math.sin(a) * 6.6, -a - Math.PI / 2, () => flowerBed(W, 0, 0, [[0.99, 0.75, 0.42], [0.13, 0.95, 0.52], [0.055, 0.95, 0.52]][i % 3])); }
  for (let i = 0; i < 6; i++) { const a = 0.5 + i * 0.95, x = -35.6 + Math.cos(a) * 22, z = 94.5 + Math.sin(a) * 11.8, yaw = Math.atan2(-Math.cos(a) * 25, -Math.sin(a) * 14.6); W.inst.place('parkBench', x, 0, z, yaw); for (const d of [-0.4, 0.4]) W.seatAt(x + d * Math.cos(yaw), 0, z - d * Math.sin(yaw), yaw, 0.46); }
  for (let i = 0; i < 4; i++) { const a = 0.78 + i * TAU / 4, x = 68 + Math.cos(a) * 12, z = -50 + Math.sin(a) * 12, yaw = Math.atan2(Math.cos(a), Math.sin(a)); W.inst.place('parkBench', x, 0, z, yaw); for (const d of [-0.4, 0.4]) W.seatAt(x + d * Math.cos(yaw), 0, z - d * Math.sin(yaw), yaw, 0.46); }
  for (const [x, z] of [[-60, 100], [-36, 112], [-9, 91], [3, 118], [55.5, -44], [80, -36]]) lamp(x, z, r() * 6);
  // a pergola over the way to the small ring
  for (let i = 0; i <= 5; i++) { const t = i / 5, x = -2.3 - 3.2 * t, z = 78.6 + 13 * t; for (const s of [-1.6, 1.6]) { W.b.box(M.woodDark, 0.15, 2.6, 0.15, x + s, 1.3, z); W.coll.aabb(x + s - 0.08, x + s + 0.08, z - 0.08, z + 0.08, 0, 2.6); } W.b.box(M.wood, 3.9, 0.15, 0.12, x, 2.65, z, { tile: 1 }); W.leafClump(x, 2.9, z, 1.6, 0.33); }
  W.places.push({ name: 'Vườn cây – bờ hồ', x: -35.6, z: 78.8, yaw: Math.PI, look: [-35.6, 100] }, { name: 'Vườn hoa cổng trường', x: 57.6, z: -33, yaw: 0, look: [68, -50] });
}

/** Trees just inside the fence, where the ground is lawn. */
export function fenceTrees(W, fence, gates) {
  const c = [-10, 30]; let n = 0;
  fence.forEach((P, i) => { const Q = fence[(i + 1) % fence.length], L = Math.hypot(Q[0] - P[0], Q[1] - P[1]), u = [(Q[0] - P[0]) / L, (Q[1] - P[1]) / L], s = Math.sign(-u[1] * (c[0] - P[0]) + u[0] * (c[1] - P[1])); for (let a = 3; a < L - 2; a += 8.5) { const x = P[0] + u[0] * a - u[1] * s * 2.6, z = P[1] + u[1] * a + u[0] * s * 2.6; if (gates.some(([gx, gz, hw]) => Math.hypot(gx - x, gz - z) < hw + 6) || pointInPoly(x, z, PAVED) || W.coll.pointBlocked(x, 1, z, 1)) continue; W.tree(x, z, 0.8 + (n % 3) * 0.1, true, n++ % 3 ? 'sau' : 'xacu'); } });
}
