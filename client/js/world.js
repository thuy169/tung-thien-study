// Trường THPT Tùng Thiện — new campus after the "Tổng mặt bằng" master plan (Thanh Bình renders).
//   x = east, z = south. Lake on the west & south, roads on the east & north.
//   Khối 4  : central admin block (corridor east) + round lobby (rotunda) with orange fins & red roof sign
//   Khối 5/3: two curved 4-storey classroom wings wrapping the assembly courtyard (S)
//   Khối 2  : library + subject rooms (NW, wood cladding)       Khối 6: canteen + multipurpose gym (SW)
//   T: football pitch + running track, basketball court, grandstand. H: gardens, pergola, lake embankment.
//   1: main gate + guard house (east). C: north gate. 8: bike shed. 9: teacher parking. 7/B: pump house / water tank.
import * as THREE from 'three';
import { SHOPS } from './shops.js';
import { menuBoardTexture } from './food.js';
import { periodicTableTexture, posterTexture, pcScreenTexture } from './labtex.js';
import * as T from './textures.js';
import { Builder, Instancer, Collision, Floors, Frame, FY, FH, floorY, rotY, pointInPoly } from './kit.js';
import { buildWing } from './buildings.js';
import { buildDock, DOCK, FAR_BANK } from './boats.js';
import { CROSSINGS } from './police.js';
import { EAST, EAST_SEG, EAST_LEN, EAST_W, eastAt, eastNear, FRONT, front, frontLocal } from './roads.js';
import { furnishHome, HOME_DOOR, HOME_ROOM, HOME_FLOOR } from './homes.js';
import { productAtlas, foodAtlas, cellPlane, cellBand } from './props.js';

export { FY, FH, floorY };
export const CY = FH - 0.3;
const V3 = THREE.Vector3;
const SLAB = 0.3;
const TAU = Math.PI * 2;

// ------------------------------------------------------------------ layout
const B4 = { path: [[-4, -21], [-4, 21]], D: 11, cw: 2.6 };
const ROT = { R: 9.5, cz: 0, xCut: B4.path[0][0] + B4.D / 2 };
ROT.cx = ROT.xCut + Math.sqrt(ROT.R * ROT.R - 4.6 * 4.6);
const NORTH = [[3, -24], [14, -30], [27, -35], [42, -38], [58, -39]];
const SOUTH = NORTH.map(([x, z]) => [x, -z]);
const B2 = [[-14, -36], [-50, -44]];
const B6 = { x0: -50, x1: -16, xm: -30, z0: 30, z1: 52 };
const SITE = { x0: -126, x1: 76 /* in front coordinates */, z0: -68, z1: 142 };
// The school's real plot (surveyed outline, a few metres of error), walked clockwise from the north-east corner. The east
// side runs parallel to ĐT416, 10 m from its centre line.
export const FENCE = [front(76, -67.48), [-43, -68], [-44.8, -58.8], [-62, -43.2], [-103.3, -6.7], [-119.7, 7.9], [-125.9, 23.2], [-123.9, 52.3], [-122.4, 86.1], [-120.2, 93.2], [-111.9, 95.8], [-92.5, 90.2], [-83.6, 94.4], [-74.8, 105.5], [-79.7, 120.6], [-74.5, 133.2], [-62.7, 142.1], [-46.4, 136.1], [-26.3, 131.4], [-2.9, 138.9], [3.3, 129.7], [11, 129.8], [17.3, 94.2], [51.5, 95.2], [62, 80], front(76, 72)];
const PITCH = { cx: -32, cz: 97, L: 69, W: 49 };
const COURT = { cx: -66, cz: -4 };
// (the east end of the lake stops short of ĐT416, which runs along it there as in reality)
const SHORE = [[20, 300], [-36, 199], [3, 154], [6, 146], [-58, 146], [-78, 146], [-86, 134], [-88, 120], [-81, 106], [-88, 98], [-93, 95], [-112, 101], [-124, 97], [-128, 87], [-130, 52], [-132, 22], [-125, 5], [-107, -11], [-64, -46], [-50, -58.5], [-50, -64], [-190, -64]];

const B4_ROOMS = [
  [{ type: 'office', label: 'Văn phòng', sub: 'Tiếp dân – Hành chính' }, { type: 'hallway', label: 'Sảnh khối 4', sub: 'Ra vườn bậc thang' }, { type: 'medical', label: 'Phòng Y tế', sub: 'Sơ cứu – nghỉ ngơi' }],
  [{ type: 'office', label: 'Phòng Hiệu trưởng', sub: 'Ban Giám hiệu', principal: true }, { type: 'meeting', label: 'Phòng họp Hội đồng', sub: 'Họp – sinh hoạt chuyên môn' }, { type: 'office', label: 'Phó Hiệu trưởng', sub: 'Ban Giám hiệu' }],
  [{ type: 'teachers', label: 'Phòng Giáo viên', sub: 'Nghỉ giữa giờ' }, { type: 'union', label: 'Phòng Đoàn TN', sub: 'Đoàn Thanh niên' }, { type: 'teachers', label: 'Tổ chuyên môn', sub: 'Toán – Lý – Hóa' }],
  [{ type: 'class', label: 'Phòng 401', sub: 'Ôn thi THPT' }, { type: 'class', label: 'Phòng 402', sub: 'Ôn thi THPT' }, { type: 'class', label: 'Phòng 403', sub: 'Ôn thi THPT' }],
];
const B2_ROOMS = [
  [{ type: 'library', label: 'Thư viện', sub: 'Kho sách mở' }, { type: 'library', label: 'Thư viện', sub: 'Phòng đọc học sinh' }, { type: 'library', label: 'Thư viện', sub: 'Phòng đọc giáo viên', quiet: true }],
  [{ type: 'lab', lab: 'phys', label: 'Phòng Vật lý', sub: 'Thực hành thí nghiệm' }, { type: 'lab', lab: 'chem', label: 'Phòng Hóa học', sub: 'Thực hành thí nghiệm' }, { type: 'lab', lab: 'bio', label: 'Phòng Sinh học', sub: 'Thực hành thí nghiệm' }],
  [{ type: 'it', label: 'Phòng Tin học 1', sub: 'Máy tính' }, { type: 'it', label: 'Phòng Tin học 2', sub: 'Máy tính' }, { type: 'lang', label: 'Phòng Ngoại ngữ', sub: 'Lab tiếng Anh' }],
  [{ type: 'music', label: 'Phòng Âm nhạc', sub: 'Nhấn E vào đàn' }, { type: 'art', label: 'Phòng Mỹ thuật', sub: 'Vẽ – thiết kế' }, { type: 'stem', label: 'Phòng STEM', sub: 'Robot – sáng tạo' }],
];

const fill = (L, pre = [], post = []) => {
  const fixed = [...pre, ...post].reduce((s, b) => s + b.len, 0);
  const rest = L - fixed, n = Math.max(1, Math.round(rest / 8));
  return [...pre, ...Array.from({ length: n }, () => ({ len: rest / n, type: 'room' })), ...post];
};
const quad = (f, u0, u1, v0, v1) => [f.p(u0, v0), f.p(u1, v0), f.p(u1, v1), f.p(u0, v1)];
const rng = (seed) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

// ------------------------------------------------------------------ World
export class World {
  constructor(scene) {
    this.scene = scene;
    this.root = new THREE.Group(); this.root.name = 'world'; scene.add(this.root);
    this.coll = new Collision();
    this.fl = new Floors();
    this.interactables = []; this.iGrid = new Map();
    this.seats = []; this.screens = []; this.animated = [];
    this.sunWindows = []; this.interiorLightSpots = []; this.lampSpots = [];
    this.balls = []; this.fans = []; this.leafCards = [];
    this.mapShapes = []; this.places = [];
    this.onBall = null; this.onScore = null;
    this.makeMaterials();
    this.inst = new Instancer();
    this.definePrototypes();
    this.b = new Builder();
    this.build();
  }

  get colliders() { return this.coll.list; }

  // ---------------------------------------------------------------- materials
  makeMaterials() {
    const std = (o) => new THREE.MeshStandardMaterial(o);
    const tx = (t) => ({ map: t.map, normalMap: t.normalMap, roughnessMap: t.roughnessMap || null });
    const wood = T.woodTexture(512, [160, 104, 60]), woodDark = T.woodTexture(256, [110, 70, 42]);
    const render = T.whiteRenderTexture(), conc = T.concreteTexture();
    const M = this.M = {
      ext: std({ ...tx(render), roughness: 0.85, name: 'ext' }),
      white: std({ ...tx(render), color: 0xf7f7f4, roughness: 0.7, name: 'white' }),
      wall: std({ ...tx(T.paintTexture(256, [242, 236, 214], 0.05, 3)), roughness: 0.9, name: 'wall' }),
      ceil: std({ ...tx(T.paintTexture(256, [240, 240, 236], 0.03, 7)), roughness: 0.95, name: 'ceil' }),
      floor: std({ ...tx(T.floorTileTexture()), roughness: 1, name: 'floor' }),
      corrFloor: std({ ...tx(T.floorTileTexture()), color: 0xd9d0c2, roughness: 1, name: 'corrFloor' }),
      concrete: std({ ...tx(conc), roughness: 0.95, name: 'concrete' }),
      roof: std({ ...tx(conc), color: 0x9a9ea5, roughness: 0.95, name: 'roof' }),
      stair: std({ ...tx(conc), color: 0xe0d9cd, roughness: 0.7, name: 'stair' }),
      wood: std({ ...tx(wood), roughness: 1, name: 'wood' }),
      woodDark: std({ ...tx(woodDark), roughness: 1, name: 'woodDark' }),
      brown: std({ ...tx(wood), color: 0xa8734b, roughness: 0.8, name: 'brown' }),
      metal: std({ color: 0x3b3f45, roughness: 0.45, metalness: 0.8, name: 'metal' }),
      steel: std({ color: 0xc2c6cc, roughness: 0.3, metalness: 0.9, name: 'steel' }),
      frame: std({ color: 0xe4e7ea, roughness: 0.4, metalness: 0.5, name: 'frame' }),
      glass: new THREE.MeshPhysicalMaterial({ color: 0x9cc0d4, roughness: 0.05, transparent: true, opacity: 0.26, depthWrite: false, envMapIntensity: 2.4, side: THREE.DoubleSide, name: 'glass' }),
      curtain: new THREE.MeshPhysicalMaterial({ color: 0x5f8fb0, roughness: 0.04, metalness: 0.3, transparent: true, opacity: 0.42, depthWrite: false, envMapIntensity: 2.6, side: THREE.DoubleSide, name: 'curtain' }),
      orange: std({ color: 0xe9782b, roughness: 0.55, name: 'orange' }),
      violet: std({ ...tx(render), color: 0x7073c4, roughness: 0.8, name: 'violet' }),
      violet2: std({ ...tx(render), color: 0x7073c4, roughness: 0.8, side: THREE.DoubleSide, name: 'violet2' }),
      roofMetal: std({ color: 0xc9ccd0, roughness: 0.45, metalness: 0.6, side: THREE.DoubleSide, name: 'roofMetal' }),
      black: std({ color: 0x15161a, roughness: 0.35, metalness: 0.2, name: 'black' }),
      red: std({ color: 0xc43b2f, roughness: 0.6, name: 'red' }),
      blueRoof: std({ color: 0x2f6fbf, roughness: 0.45, metalness: 0.4, side: THREE.DoubleSide, name: 'blueRoof' }),
      green: std({ color: 0x3f7d3a, roughness: 0.85, name: 'green' }),
      lightBlue: std({ color: 0x9cc7e6, roughness: 0.8, name: 'lightBlue' }),
      grass: std({ ...tx(T.grassTexture()), roughness: 1, name: 'grass' }),
      pavers: std({ ...tx(T.circlePaverTexture()), roughness: 0.95, name: 'pavers' }),
      brick: std({ ...tx(T.brickPaverTexture()), roughness: 1, name: 'brick' }),
      asphalt: std({ ...tx(T.asphaltTexture()), normalScale: new THREE.Vector2(0.35, 0.35), roughness: 0.95, name: 'asphalt' }),
      stone: std({ ...tx(T.tileWallTexture()), color: 0xb9b2a6, roughness: 0.9, name: 'stone' }),
      bark: std({ ...tx(T.barkTexture()), roughness: 1, name: 'bark' }),
      solar: std({ map: T.solarPanelTexture(), roughness: 0.25, metalness: 0.6, name: 'solar' }),
      chalk: std({ map: T.chalkboardTexture(), roughness: 0.92, name: 'chalk' }),
      banner: std({ map: T.bannerTexture('TIÊN HỌC LỄ – HẬU HỌC VĂN'), roughness: 0.7, name: 'banner' }),
      menuBoard: std({ map: menuBoardTexture(), roughness: 0.6, name: 'menuBoard' }),
      cork: std({ map: T.corkboardTexture(), roughness: 0.95, name: 'cork' }),
      book: std({ map: T.bookSpineTexture(), roughness: 0.8, name: 'book' }),
      flag: std({ map: T.flagTexture(), roughness: 0.8, side: THREE.DoubleSide, name: 'flagStatic' }),
      honor: std({ map: T.honorBoardTexture(), roughness: 0.5, name: 'honor' }),
      olympic: std({ map: T.olympicPanelTexture(), roughness: 0.7, name: 'olympic' }),
      pcScreen: std({ color: 0xffffff, map: pcScreenTexture(), emissive: 0xffffff, emissiveMap: null, emissiveIntensity: 0.0, roughness: 0.25, name: 'pcScreen' }),
      periodic: std({ map: periodicTableTexture(), roughness: 0.7, name: 'periodic' }),
      posterPhys: std({ map: posterTexture('ĐƠN VỊ ĐO SI', ['Độ dài: mét (m)', 'Khối lượng: kilôgam (kg)', 'Thời gian: giây (s)', 'Cường độ dòng điện: ampe (A)', 'Nhiệt độ: kelvin (K)', 'Lượng chất: mol (mol)', 'Cường độ sáng: candela (cd)', 'g ≈ 9,8 m/s²  ·  c = 3·10⁸ m/s'], '#c2410c'), roughness: 0.7, name: 'posterPhys' }),
      posterBio: std({ map: posterTexture('CẤU TẠO TẾ BÀO', ['Màng sinh chất', 'Tế bào chất', 'Nhân – chứa ADN', 'Ti thể – hô hấp tế bào', 'Lục lạp – quang hợp (TV)', 'Ribôxôm – tổng hợp prôtêin', 'Lưới nội chất, bộ máy Gôngi', 'Không bào'], '#15803d'), roughness: 0.7, name: 'posterBio' }),
      posterSafety: std({ map: posterTexture('AN TOÀN PTN', ['Đeo kính, găng tay', 'Không nếm, ngửi trực tiếp', 'Đổ axit vào nước', 'Tắt đèn cồn bằng nắp', 'Hóa chất thừa: không đổ', '  lại lọ ban đầu', 'Báo ngay khi có sự cố', 'Rửa tay sau thí nghiệm'], '#b91c1c'), roughness: 0.7, name: 'posterSafety' }),
      posterIT: std({ map: posterTexture('NỘI QUY PHÒNG MÁY', ['Không ăn uống trong phòng', 'Không tự ý cài phần mềm', 'Lưu bài vào thư mục lớp', 'Tắt máy đúng cách', 'Ctrl+S: lưu  ·  Ctrl+Z: hoàn tác', 'Ctrl+C / Ctrl+V: sao chép', 'Bảo vệ mật khẩu cá nhân', 'Tra cứu bài tập: mở máy!'], '#1d4ed8'), roughness: 0.7, name: 'posterIT' }),
      rubber: std({ color: 0x1d1d1d, roughness: 0.9, name: 'rubber' }),
      mattress: std({ color: 0xdfe9f2, roughness: 0.9, name: 'mattress' }),
      fabric: std({ color: 0x2f4f7f, roughness: 0.95, name: 'fabric' }),
      seatRed: std({ color: 0xb8322a, roughness: 0.7, name: 'seatRed' }),
      yellow: std({ color: 0xf2c230, roughness: 0.6, name: 'yellow' }),
      soil: std({ color: 0x4a3626, roughness: 1, name: 'soil' }),
      porcelain: std({ color: 0xf4f6f8, roughness: 0.25, name: 'porcelain' }),
    };
    M.tube = std({ color: 0xffffff, emissive: 0xf4f7ff, emissiveIntensity: 0.25, roughness: 0.3, name: 'tube' });
    M.tube.userData.noShadow = true;
    M.glass.userData.noShadow = M.curtain.userData.noShadow = true;
    this.tubeMaterial = M.tube;
    M.lamp = std({ color: 0xffffff, emissive: 0xffd9a0, emissiveIntensity: 0, name: 'lamp' });
    M.lamp.userData.noShadow = true;
    this.lampMaterial = M.lamp;
    this.atlas = new T.LabelAtlas(8, 24);
    M.label = std({ map: this.atlas.texture, roughness: 0.5, name: 'label' });
    M.label.userData.noShadow = true;
    // smart-screen canvases (shared by every room of the same kind)
    for (const [id, title] of [['class', 'Bảng học tập – Lớp học'], ['lib', 'Bảng học tập – Thư viện'], ['hall', 'Hội trường – Màn hình lớn']]) {
      const canvas = document.createElement('canvas'); canvas.width = 1024; canvas.height = 594;
      const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
      const mat = std({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.85, roughness: 0.25, name: 'screen-' + id });
      mat.userData.noShadow = true;
      const sc = { id, title, canvas, ctx: canvas.getContext('2d'), tex, mat };
      this.screens.push(sc); M['screen_' + id] = mat;
      this.drawScreen(sc, null);
    }
  }

  // ---------------------------------------------------------------- furniture prototypes (front = -z)
  definePrototypes() {
    const I = this.inst, M = this.M;
    const legs = (b, w, d, h, inset = 0.04, t = 0.035) => { for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box(M.metal, t, h, t, sx * (w / 2 - inset), h / 2, sz * (d / 2 - inset)); };
    I.define('desk2', b => {
      const w = 1.2, d = 0.45;
      b.box(M.wood, w, 0.035, d, 0, 0.74, 0);
      b.box(M.woodDark, w - 0.04, 0.3, 0.02, 0, 0.53, -d / 2 + 0.02);
      b.box(M.woodDark, w - 0.06, 0.018, d - 0.1, 0, 0.6, 0);
      legs(b, w, d, 0.72);
      b.box(M.wood, w, 0.035, 0.28, 0, 0.44, 0.5);
      b.box(M.wood, w, 0.16, 0.025, 0, 0.75, 0.66);
      for (const sx of [-1, 1]) {
        b.box(M.metal, 0.035, 0.44, 0.035, sx * (w / 2 - 0.05), 0.22, 0.4);
        b.box(M.metal, 0.035, 0.84, 0.035, sx * (w / 2 - 0.05), 0.42, 0.64);
        b.box(M.metal, 0.03, 0.03, 0.55, sx * (w / 2 - 0.05), 0.08, 0.22);
      }
    });
    const chair = (b, z = 0, mat = M.wood) => {
      b.box(mat, 0.42, 0.03, 0.4, 0, 0.45, z);
      b.box(mat, 0.42, 0.3, 0.025, 0, 0.72, z + 0.19);
      for (const dx of [-0.18, 0.18]) for (const dz of [-0.17, 0.17]) b.box(M.metal, 0.03, dz > 0 ? 0.88 : 0.45, 0.03, dx, dz > 0 ? 0.44 : 0.225, z + dz);
    };
    I.define('chair', b => chair(b));
    I.define('chairBlue', b => chair(b, 0, M.fabric));
    I.define('tdesk', b => {
      b.box(M.woodDark, 1.4, 0.04, 0.65, 0, 0.76, 0);
      b.box(M.woodDark, 0.04, 0.74, 0.6, -0.68, 0.37, 0); b.box(M.woodDark, 0.04, 0.74, 0.6, 0.68, 0.37, 0);
      b.box(M.woodDark, 1.34, 0.5, 0.03, 0, 0.5, -0.3);
      b.box(M.white, 0.3, 0.02, 0.22, 0.35, 0.79, -0.05); // papers
      chair(b, 0.55);
    });
    I.define('stool', b => {
      b.geo(M.black, new THREE.CylinderGeometry(0.17, 0.17, 0.04, 16), [0, 0.66, 0]);
      for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.785; b.box(M.steel, 0.025, 0.66, 0.025, Math.cos(a) * 0.12, 0.33, Math.sin(a) * 0.12); }
    });
    I.define('rtable', b => { b.box(M.wood, 2.0, 0.04, 0.9, 0, 0.75, 0); legs(b, 2.0, 0.9, 0.73, 0.1, 0.05); });
    I.define('shelf', b => {
      const w = 1.95, h = 2.2, d = 0.34;
      b.box(M.woodDark, w, h, 0.02, 0, h / 2, d / 2 - 0.01);
      for (const sx of [-1, 1]) b.box(M.woodDark, 0.03, h, d, sx * w / 2, h / 2, 0);
      for (let i = 0; i <= 5; i++) b.box(M.woodDark, w, 0.025, d, 0, 0.06 + i * 0.42, 0);
      for (let i = 0; i < 5; i++) b.geo(M.book, new THREE.PlaneGeometry(w - 0.06, 0.34), [0, 0.06 + i * 0.42 + 0.185, -0.08], [0, Math.PI, 0]);
    });
    I.define('labBench', b => {
      b.box(M.white, 2.4, 0.86, 0.7, 0, 0.43, 0);
      b.box(M.black, 2.5, 0.04, 0.8, 0, 0.88, 0);
      b.box(M.metal, 0.4, 0.02, 0.3, 0, 0.9, -0.1);
      b.box(M.steel, 0.03, 0.35, 0.03, 0, 1.06, -0.3); b.box(M.steel, 0.03, 0.03, 0.18, 0, 1.22, -0.22);
      for (const x of [-0.85, 0.75]) { b.geo(M.glass, new THREE.CylinderGeometry(0.05, 0.07, 0.18, 10), [x, 0.99, -0.15]); b.box(M.white, 0.3, 0.02, 0.2, x + 0.2, 0.91, 0.05); }
    });
    I.define('microscope', b => {
      b.box(M.black, 0.16, 0.03, 0.2, 0, 0.92, 0); b.box(M.white, 0.04, 0.26, 0.05, 0, 1.05, 0.06);
      b.geo(M.black, new THREE.CylinderGeometry(0.025, 0.025, 0.16, 8), [0, 1.16, 0], [0.5, 0, 0]);
    });
    I.define('pcDesk', b => {
      b.box(M.white, 1.6, 0.04, 0.6, 0, 0.74, 0); legs(b, 1.6, 0.6, 0.72);
      for (const x of [-0.4, 0.4]) {
        b.box(M.black, 0.52, 0.33, 0.04, x, 1.0, -0.17); b.box(M.black, 0.05, 0.17, 0.05, x, 0.84, -0.17);
        b.geo(M.pcScreen, new THREE.PlaneGeometry(0.48, 0.28), [x, 1.0, -0.148]);
        b.box(M.black, 0.4, 0.015, 0.14, x, 0.765, 0.05);
        b.box(M.black, 0.18, 0.38, 0.4, x + 0.25, 0.19, -0.05);
      }
    });
    // ---- lab equipment sets (same transform as the lab bench they sit on; bench top = 0.9, front = -z)
    M.pcScreen.emissiveMap = M.pcScreen.map; M.pcScreen.emissiveIntensity = 0.9; M.pcScreen.color.set(0x333333);
    const liq = (hex) => new THREE.MeshStandardMaterial({ color: hex, transparent: true, opacity: 0.8, roughness: 0.15, name: 'liquid' });
    const L = { pink: liq(0xff4fa3), blue: liq(0x2f7fe8), green: liq(0x37c26b), orange: liq(0xff8a1f), yellow: liq(0xf2d82c), clear: liq(0xcfe8ff) };
    const brown = new THREE.MeshStandardMaterial({ color: 0x5a2d0c, transparent: true, opacity: 0.85, roughness: 0.2 });
    const cyl = (r0, r1, h, seg = 12, open = false) => new THREE.CylinderGeometry(r0, r1, h, seg, 1, open);
    const T0 = 0.9;
    I.define('chemSet', b => {
      // test-tube rack with 6 coloured tubes
      b.box(M.wood, 0.32, 0.02, 0.1, -0.85, T0 + 0.01, 0.06); b.box(M.wood, 0.32, 0.015, 0.1, -0.85, T0 + 0.09, 0.06);
      for (const x of [-0.995, -0.705]) b.box(M.wood, 0.015, 0.09, 0.1, x, T0 + 0.05, 0.06);
      [L.pink, L.blue, L.green, L.orange, L.yellow, L.clear].forEach((m, i) => {
        const x = -0.96 + i * 0.045;
        b.geo(M.glass, cyl(0.011, 0.011, 0.14, 8, true), [x, T0 + 0.085, 0.06]);
        b.geo(m, cyl(0.0105, 0.0105, 0.05, 8), [x, T0 + 0.04, 0.06]);
      });
      // erlenmeyer + beaker
      b.geo(M.glass, cyl(0.016, 0.055, 0.12, 14, true), [-0.47, T0 + 0.06, -0.05]); b.geo(L.pink, cyl(0.035, 0.053, 0.045, 14), [-0.47, T0 + 0.023, -0.05]);
      b.geo(M.glass, cyl(0.042, 0.04, 0.1, 14, true), [-0.27, T0 + 0.05, 0.1]); b.geo(L.blue, cyl(0.039, 0.038, 0.055, 14), [-0.27, T0 + 0.028, 0.1]);
      b.geo(M.glass, cyl(0.002, 0.002, 0.16, 4), [-0.25, T0 + 0.1, 0.1], [0, 0, 0.25]);   // glass stirring rod
      // spirit lamp under a tripod + gauze with a round-bottom flask
      b.geo(M.glass, cyl(0.03, 0.04, 0.055, 12), [0.3, T0 + 0.028, 0]); b.geo(L.clear, cyl(0.028, 0.038, 0.03, 12), [0.3, T0 + 0.016, 0]);
      b.geo(M.black, cyl(0.006, 0.006, 0.03, 6), [0.3, T0 + 0.07, 0]); b.geo(M.lamp, new THREE.ConeGeometry(0.01, 0.035, 8), [0.3, T0 + 0.1, 0]);
      for (let i = 0; i < 3; i++) { const a = i * 2.094; b.box(M.metal, 0.008, 0.17, 0.008, 0.3 + Math.cos(a) * 0.065, T0 + 0.085, Math.sin(a) * 0.065, { rz: Math.cos(a) * 0.15, rx: -Math.sin(a) * 0.15 }); }
      b.box(M.steel, 0.15, 0.004, 0.15, 0.3, T0 + 0.172, 0);
      b.geo(M.glass, new THREE.SphereGeometry(0.055, 14, 10), [0.3, T0 + 0.228, 0]); b.geo(L.orange, new THREE.SphereGeometry(0.045, 12, 8), [0.3, T0 + 0.222, 0]);
      b.geo(M.glass, cyl(0.013, 0.013, 0.09, 8, true), [0.3, T0 + 0.32, 0]);
      // graduated cylinder
      b.box(M.glass, 0.05, 0.008, 0.05, 0.56, T0 + 0.004, 0.12); b.geo(M.glass, cyl(0.016, 0.016, 0.24, 10, true), [0.56, T0 + 0.125, 0.12]); b.geo(L.green, cyl(0.015, 0.015, 0.13, 10), [0.56, T0 + 0.07, 0.12]);
      // burette on a retort stand (titration)
      b.box(M.black, 0.16, 0.015, 0.11, 0.86, T0 + 0.008, -0.08); b.geo(M.steel, cyl(0.006, 0.006, 0.62, 6), [0.82, T0 + 0.31, -0.08]);
      b.box(M.steel, 0.08, 0.015, 0.015, 0.86, T0 + 0.46, -0.08); b.geo(M.glass, cyl(0.008, 0.008, 0.46, 8, true), [0.9, T0 + 0.37, -0.08]);
      b.geo(L.clear, cyl(0.0075, 0.0075, 0.3, 8), [0.9, T0 + 0.44, -0.08]); b.geo(M.black, cyl(0.004, 0.004, 0.03, 6), [0.9, T0 + 0.13, -0.08], [0, 0, Math.PI / 2]);
      b.geo(M.glass, cyl(0.016, 0.045, 0.1, 12, true), [0.9, T0 + 0.05, -0.08]); b.geo(L.pink, cyl(0.03, 0.043, 0.03, 12), [0.9, T0 + 0.016, -0.08]);
      // reagent bottles (brown + clear) with caps and labels
      [[1.02, 0.14, brown], [1.08, 0.06, M.glass], [0.97, 0.03, brown]].forEach(([x, z, m]) => {
        b.geo(m, cyl(0.024, 0.024, 0.085, 10), [x, T0 + 0.043, z]); b.geo(M.black, cyl(0.012, 0.012, 0.025, 8), [x, T0 + 0.1, z]);
        b.box(M.white, 0.03, 0.03, 0.002, x, T0 + 0.045, z - 0.025);
      });
      // safety goggles + wash bottle
      b.box(M.lightBlue, 0.14, 0.035, 0.05, -0.15, T0 + 0.02, -0.2); b.box(M.black, 0.15, 0.008, 0.06, -0.15, T0 + 0.04, -0.2);
      b.geo(M.white, cyl(0.03, 0.03, 0.11, 10), [0.05, T0 + 0.055, 0.16]); b.geo(M.white, cyl(0.003, 0.003, 0.08, 4), [0.07, T0 + 0.13, 0.16], [0, 0, -0.8]);
    });
    I.define('physSet', b => {
      // DC power supply with display, knobs and terminals
      b.box(M.black, 0.26, 0.13, 0.19, -0.82, T0 + 0.065, 0.02); b.box(M.lightBlue, 0.1, 0.04, 0.005, -0.86, T0 + 0.09, -0.073);
      for (const [x, m] of [[-0.75, M.white], [-0.71, M.white], [-0.9, M.red], [-0.84, M.black]]) b.geo(m, cyl(0.011, 0.011, 0.02, 10), [x, T0 + (x > -0.8 ? 0.09 : 0.035), -0.085], [Math.PI / 2, 0, 0]);
      // multimeter
      b.box(M.yellow, 0.09, 0.03, 0.16, -0.5, T0 + 0.015, -0.02); b.box(M.black, 0.06, 0.004, 0.04, -0.5, T0 + 0.032, -0.06);
      b.geo(M.black, cyl(0.02, 0.02, 0.01, 12), [-0.5, T0 + 0.033, 0.01]);
      // wires (red / black) and a breadboard circuit with resistor, bulb and switch
      b.box(M.red, 0.42, 0.006, 0.006, -0.47, T0 + 0.005, -0.12, { ry: 0.2 }); b.box(M.black, 0.4, 0.006, 0.006, -0.45, T0 + 0.005, -0.15, { ry: -0.1 });
      b.box(M.green, 0.24, 0.012, 0.15, -0.16, T0 + 0.006, -0.02);
      b.geo(M.orange, cyl(0.006, 0.006, 0.04, 8), [-0.2, T0 + 0.02, -0.02], [0, 0, Math.PI / 2]);
      b.geo(M.glass, new THREE.SphereGeometry(0.018, 10, 8), [-0.1, T0 + 0.05, 0.02]); b.geo(M.steel, cyl(0.01, 0.01, 0.02, 8), [-0.1, T0 + 0.025, 0.02]);
      b.box(M.black, 0.04, 0.02, 0.025, -0.1, T0 + 0.02, -0.06);
      // optical bench: rail, lamp, lens and screen on holders
      b.box(M.steel, 0.62, 0.025, 0.04, 0.35, T0 + 0.013, 0.05);
      b.box(M.black, 0.07, 0.08, 0.07, 0.08, T0 + 0.065, 0.05); b.geo(M.lamp, new THREE.CircleGeometry(0.02, 12), [0.116, T0 + 0.07, 0.05], [0, Math.PI / 2, 0]);
      for (const x of [0.32, 0.6]) b.box(M.steel, 0.01, 0.1, 0.01, x, T0 + 0.075, 0.05);
      b.geo(M.glass, cyl(0.035, 0.035, 0.008, 16), [0.32, T0 + 0.14, 0.05], [0, 0, Math.PI / 2]);
      b.box(M.white, 0.006, 0.1, 0.1, 0.6, T0 + 0.16, 0.05);
      // pendulum on a stand + spring balance + magnet
      b.box(M.black, 0.14, 0.015, 0.1, 0.95, T0 + 0.008, -0.05); b.geo(M.steel, cyl(0.006, 0.006, 0.55, 6), [0.92, T0 + 0.28, -0.05]);
      b.box(M.steel, 0.16, 0.012, 0.012, 1.0, T0 + 0.55, -0.05); b.box(M.white, 0.002, 0.32, 0.002, 1.07, T0 + 0.39, -0.05);
      b.geo(M.metal, new THREE.SphereGeometry(0.022, 10, 8), [1.07, T0 + 0.22, -0.05]);
      b.box(M.red, 0.07, 0.02, 0.025, 0.7, T0 + 0.01, -0.2); b.box(M.lightBlue, 0.07, 0.02, 0.025, 0.77, T0 + 0.01, -0.2);
    });
    I.define('bioSet', b => {
      // slide box, petri dishes, dropper bottles of stain, magnifier, potted plant, scalpel tray
      b.box(M.woodDark, 0.14, 0.04, 0.09, -0.25, T0 + 0.02, 0.12); for (let i = 0; i < 5; i++) b.box(M.glass, 0.075, 0.002, 0.025, -0.25, T0 + 0.043, 0.09 + i * 0.015);
      for (const [x, z] of [[0.1, 0.12], [0.18, 0.08], [0.14, -0.02]]) { b.geo(M.glass, cyl(0.045, 0.045, 0.012, 16), [x, T0 + 0.006, z]); b.geo(L.yellow, cyl(0.04, 0.04, 0.004, 16), [x, T0 + 0.004, z]); }
      for (const [x, m] of [[0.32, L.blue], [0.36, L.pink], [0.4, brown]]) { b.geo(m, cyl(0.014, 0.014, 0.06, 8), [x, T0 + 0.03, -0.12]); b.geo(M.black, new THREE.ConeGeometry(0.01, 0.03, 8), [x, T0 + 0.075, -0.12]); }
      b.geo(M.black, cyl(0.004, 0.004, 0.08, 6), [-0.05, T0 + 0.006, -0.18], [0, 0, Math.PI / 2]); b.geo(M.glass, new THREE.TorusGeometry(0.03, 0.005, 6, 16), [0.0, T0 + 0.006, -0.18], [Math.PI / 2, 0, 0]);
      b.geo(M.orange, cyl(0.05, 0.04, 0.08, 12), [1.0, T0 + 0.04, 0.1]); b.geo(M.green, new THREE.IcosahedronGeometry(0.075, 1), [1.0, T0 + 0.14, 0.1]);
      b.box(M.steel, 0.18, 0.012, 0.12, -1.0, T0 + 0.006, 0.08); b.box(M.steel, 0.1, 0.004, 0.008, -1.0, T0 + 0.016, 0.06);
    });
    // anatomy models / safety kit used as room props
    I.define('skeleton', b => {
      b.box(M.black, 0.4, 0.04, 0.4, 0, 0.02, 0); b.geo(M.steel, cyl(0.012, 0.012, 1.7, 6), [0, 0.87, 0.1]);
      const bone = M.porcelain;
      b.geo(bone, new THREE.SphereGeometry(0.095, 12, 10), [0, 1.62, 0], [0, 0, 0], [0.9, 1.1, 1]);
      b.geo(bone, cyl(0.02, 0.02, 0.5, 6), [0, 1.25, 0]);
      for (let i = 0; i < 6; i++) b.geo(bone, new THREE.TorusGeometry(0.11 - Math.abs(i - 2) * 0.01, 0.009, 4, 14, Math.PI * 1.6), [0, 1.42 - i * 0.055, 0], [Math.PI / 2, 0, Math.PI * 0.7]);
      b.geo(bone, new THREE.TorusGeometry(0.11, 0.025, 4, 12, Math.PI), [0, 0.98, 0], [Math.PI / 2, 0, Math.PI]);
      for (const s of [-1, 1]) {
        b.geo(bone, cyl(0.016, 0.016, 0.3, 6), [s * 0.21, 1.33, 0], [0, 0, s * 0.12]); b.geo(bone, cyl(0.013, 0.013, 0.27, 6), [s * 0.24, 1.04, 0]);
        b.geo(bone, cyl(0.02, 0.02, 0.42, 6), [s * 0.09, 0.72, 0]); b.geo(bone, cyl(0.016, 0.016, 0.4, 6), [s * 0.09, 0.3, 0]);
        b.box(bone, 0.06, 0.02, 0.12, s * 0.09, 0.08, -0.03);
      }
    });
    I.define('extinguisher', b => {
      b.geo(M.red, cyl(0.075, 0.075, 0.5, 12), [0, 0.3, 0]); b.geo(M.black, cyl(0.03, 0.04, 0.06, 8), [0, 0.58, 0]);
      b.box(M.black, 0.12, 0.015, 0.02, 0.04, 0.62, 0); b.geo(M.black, cyl(0.008, 0.008, 0.3, 6), [0.08, 0.42, -0.04], [0.3, 0, 0]);
      b.box(M.steel, 0.2, 0.06, 0.04, 0, 0.32, 0.085);
    });
    I.define('pcTower', b => { b.box(M.black, 0.19, 0.42, 0.45, 0, 0.21, 0); b.box(M.lightBlue, 0.005, 0.01, 0.01, -0.097, 0.36, -0.2); b.box(M.metal, 0.005, 0.3, 0.3, 0.0975, 0.2, 0); });
    I.define('rack', b => {
      b.box(M.black, 0.6, 1.8, 0.6, 0, 0.9, 0);
      for (let i = 0; i < 8; i++) { b.box(M.metal, 0.5, 0.08, 0.01, 0, 0.3 + i * 0.17, -0.301); for (let j = 0; j < 6; j++) b.box(i % 2 ? M.green : M.lightBlue, 0.012, 0.012, 0.004, -0.2 + j * 0.05, 0.3 + i * 0.17, -0.306); }
    });
    I.define('printer', b => { b.box(M.white, 0.45, 0.25, 0.38, 0, 0.125, 0); b.box(M.black, 0.4, 0.02, 0.15, 0, 0.26, -0.08); b.box(M.white, 0.21, 0.004, 0.28, 0, 0.27, 0.05); });    I.define('piano', b => {
      b.box(M.black, 1.5, 1.25, 0.6, 0, 0.62, 0);
      b.box(M.white, 1.3, 0.03, 0.18, 0, 0.75, 0.38);
      for (let i = 0; i < 18; i++) b.box(M.black, 0.03, 0.02, 0.1, -0.6 + i * 0.072, 0.775, 0.34);
      b.box(M.black, 0.9, 0.45, 0.35, 0, 0.23, 0.72);
    });
    I.define('easel', b => {
      b.box(M.wood, 0.04, 1.6, 0.04, -0.3, 0.8, 0, { rz: 0.12 }); b.box(M.wood, 0.04, 1.6, 0.04, 0.3, 0.8, 0, { rz: -0.12 });
      b.box(M.wood, 0.04, 1.5, 0.04, 0, 0.72, 0.35, { rx: -0.3 });
      b.box(M.white, 0.7, 0.9, 0.02, 0, 1.15, -0.03, { rx: -0.08 });
      b.box(M.wood, 0.8, 0.03, 0.08, 0, 0.7, -0.03);
    });
    // ---- music room instruments (player side = +z)
    I.define('drumKit', b => {
      b.geo(M.red, cyl(0.28, 0.28, 0.4, 20), [0, 0.3, -0.1], [Math.PI / 2, 0, 0]); b.geo(M.white, cyl(0.27, 0.27, 0.005, 20), [0, 0.3, 0.105], [Math.PI / 2, 0, 0]);
      b.geo(M.steel, cyl(0.29, 0.29, 0.02, 20), [0, 0.3, -0.3], [Math.PI / 2, 0, 0]);
      for (const [x, h, r] of [[-0.18, 0.78, 0.15], [0.18, 0.8, 0.13]]) { b.geo(M.red, cyl(r, r, 0.18, 16), [x, h, -0.15], [0.35, 0, 0]); b.geo(M.white, cyl(r - 0.005, r - 0.005, 0.004, 16), [x, h + 0.09, -0.12], [0.35, 0, 0]); }
      b.geo(M.red, cyl(0.2, 0.2, 0.36, 18), [0.48, 0.42, 0.1]); b.geo(M.white, cyl(0.195, 0.195, 0.004, 18), [0.48, 0.6, 0.1]); for (const a of [0, 2.1, 4.2]) b.geo(M.steel, cyl(0.01, 0.01, 0.3, 4), [0.48 + Math.cos(a) * 0.2, 0.14, 0.1 + Math.sin(a) * 0.2]);
      b.geo(M.steel, cyl(0.17, 0.17, 0.12, 16), [-0.32, 0.62, 0.2]); b.geo(M.white, cyl(0.165, 0.165, 0.004, 16), [-0.32, 0.685, 0.2]); b.geo(M.steel, cyl(0.012, 0.012, 0.6, 6), [-0.32, 0.3, 0.2]);
      b.geo(M.steel, cyl(0.012, 0.012, 1.0, 6), [-0.62, 0.5, 0.1]); for (const y of [0.98, 1.0]) b.geo(M.yellow, cyl(0.18, 0.18, 0.006, 18), [-0.62, y, 0.1]);
      b.geo(M.steel, cyl(0.012, 0.012, 1.35, 6), [0.62, 0.68, -0.25]); b.geo(M.yellow, cyl(0.24, 0.24, 0.006, 20), [0.62, 1.36, -0.25], [0.25, 0, 0]);
      b.geo(M.black, cyl(0.17, 0.17, 0.08, 14), [0, 0.5, 0.62]); b.geo(M.steel, cyl(0.02, 0.02, 0.46, 6), [0, 0.23, 0.62]);
      for (const x of [-0.05, 0.05]) b.geo(M.wood, cyl(0.007, 0.007, 0.4, 5), [x, 0.71, 0.32], [1.2, 0, 0]);
    });
    I.define('guitarStand', b => {
      b.box(M.black, 0.04, 0.02, 0.35, -0.12, 0.01, 0); b.box(M.black, 0.04, 0.02, 0.35, 0.12, 0.01, 0); b.geo(M.black, cyl(0.01, 0.01, 0.75, 6), [0, 0.37, -0.12], [-0.15, 0, 0]);
      const body = M.orange, dark = M.woodDark;
      b.geo(body, cyl(0.19, 0.19, 0.1, 20), [0, 0.28, 0.03], [Math.PI / 2 - 0.15, 0, 0]); b.geo(body, cyl(0.15, 0.15, 0.1, 20), [0, 0.55, -0.01], [Math.PI / 2 - 0.15, 0, 0]);
      b.geo(M.black, cyl(0.05, 0.05, 0.004, 16), [0, 0.47, 0.06], [Math.PI / 2 - 0.15, 0, 0]);
      b.box(dark, 0.055, 0.5, 0.025, 0, 0.92, -0.06, { rx: -0.15 }); b.box(dark, 0.08, 0.16, 0.02, 0, 1.24, -0.11, { rx: -0.15 });
      b.box(dark, 0.1, 0.02, 0.03, 0, 0.22, 0.09, { rx: -0.15 });
      for (let i = 0; i < 6; i++) b.box(M.steel, 0.002, 0.95, 0.002, -0.022 + i * 0.009, 0.72, 0.03, { rx: -0.15 });
    });
    I.define('xylophone', b => {
      for (const x of [-0.55, 0.55]) for (const z of [-0.15, 0.15]) b.geo(M.black, cyl(0.012, 0.012, 0.75, 6), [x, 0.375, z]);
      b.box(M.black, 1.2, 0.03, 0.04, 0, 0.76, -0.17); b.box(M.black, 1.2, 0.03, 0.04, 0, 0.76, 0.17);
      const cols = [M.red, M.orange, M.yellow, M.green, M.lightBlue, M.violet, M.wood];
      for (let i = 0; i < 15; i++) { const len = 0.36 - i * 0.012; b.box(cols[i % 7], 0.06, 0.025, len, -0.5 + i * 0.072, 0.79, 0); }
      for (const x of [-0.1, 0.1]) { b.geo(M.wood, cyl(0.005, 0.005, 0.32, 5), [x, 0.81, 0.3], [Math.PI / 2, 0, 0.2]); b.geo(M.red, new THREE.SphereGeometry(0.02, 8, 6), [x - 0.03, 0.81, 0.15]); }
    });
    I.define('danTranh', b => {
      for (const x of [-0.65, 0.65]) for (const z of [-0.12, 0.12]) b.geo(M.woodDark, cyl(0.02, 0.02, 0.5, 6), [x, 0.25, z]);
      b.box(M.woodDark, 1.45, 0.04, 0.36, 0, 0.51, 0);
      b.box(M.wood, 1.35, 0.07, 0.3, 0, 0.565, 0, { rz: 0.02 }); b.box(M.woodDark, 0.16, 0.1, 0.32, -0.62, 0.6, 0);
      for (let i = 0; i < 16; i++) { const z = -0.12 + i * 0.016; b.box(M.steel, 1.25, 0.002, 0.002, 0, 0.615 + i * 0.0005, z); b.box(M.porcelain, 0.015, 0.03, 0.01, -0.2 + ((i * 7) % 16) * 0.035, 0.61, z); }
    });
    I.define('organ', b => {
      b.geo(M.black, cyl(0.015, 0.015, 0.9, 6), [-0.3, 0.38, 0], [0, 0, 0.6]); b.geo(M.black, cyl(0.015, 0.015, 0.9, 6), [0.3, 0.38, 0], [0, 0, -0.6]);
      b.box(M.black, 1.0, 0.09, 0.32, 0, 0.8, 0); b.box(M.white, 0.92, 0.02, 0.14, 0, 0.855, 0.08);
      for (let i = 0; i < 22; i++) if ([1, 2, 4, 5, 6].includes(i % 7)) b.box(M.black, 0.018, 0.02, 0.08, -0.44 + i * 0.042 - 0.021, 0.87, 0.05);
      b.box(M.lightBlue, 0.14, 0.004, 0.04, 0, 0.847, -0.08); for (let i = 0; i < 6; i++) b.box(M.red, 0.02, 0.006, 0.02, -0.35 + i * 0.05, 0.848, -0.08);
      b.geo(M.metal, cyl(0.04, 0.04, 0.005, 12), [-0.4, 0.847, -0.08]); b.geo(M.metal, cyl(0.04, 0.04, 0.005, 12), [0.4, 0.847, -0.08]);
    });
    I.define('musicStand', b => { b.geo(M.black, cyl(0.01, 0.01, 1.05, 6), [0, 0.52, 0]); for (const a of [0, 2.1, 4.2]) b.box(M.black, 0.015, 0.015, 0.25, Math.sin(a) * 0.1, 0.02, Math.cos(a) * 0.1, { ry: a }); b.box(M.black, 0.48, 0.32, 0.01, 0, 1.12, 0.02, { rx: -0.35 }); b.box(M.white, 0.42, 0.28, 0.004, 0, 1.12, 0.03, { rx: -0.35 }); });
    I.define('speaker', b => { b.box(M.black, 0.4, 0.65, 0.35, 0, 0.325, 0); for (const [y, r] of [[0.2, 0.13], [0.48, 0.06]]) { b.geo(M.metal, cyl(r, r, 0.01, 16), [0, y, 0.176], [Math.PI / 2, 0, 0]); b.geo(M.black, cyl(r * 0.4, r * 0.4, 0.012, 12), [0, y, 0.18], [Math.PI / 2, 0, 0]); } });
    // ---- STEM lab
    I.define('robot', b => {
      b.box(M.lightBlue, 0.2, 0.08, 0.26, 0, 0.06, 0); b.box(M.white, 0.16, 0.04, 0.2, 0, 0.12, 0);
      for (const x of [-0.115, 0.115]) for (const z of [-0.08, 0.08]) b.geo(M.rubber, cyl(0.04, 0.04, 0.025, 12), [x, 0.04, z], [0, 0, Math.PI / 2]);
      for (const x of [-0.04, 0.04]) b.geo(M.metal, cyl(0.015, 0.015, 0.02, 10), [x, 0.08, 0.135], [Math.PI / 2, 0, 0]);
      b.box(M.green, 0.07, 0.005, 0.05, 0, 0.145, -0.02); b.geo(M.red, new THREE.SphereGeometry(0.008, 6, 4), [0.05, 0.15, -0.06]);
    });
    I.define('drone', b => {
      b.box(M.black, 0.1, 0.04, 0.1, 0, 0.04, 0);
      for (const a of [0.785, 2.356, 3.927, 5.498]) { b.box(M.black, 0.2, 0.012, 0.015, Math.cos(a) * 0.09, 0.05, Math.sin(a) * 0.09, { ry: -a }); b.geo(M.glass, cyl(0.07, 0.07, 0.004, 16), [Math.cos(a) * 0.17, 0.065, Math.sin(a) * 0.17]); b.geo(M.red, cyl(0.012, 0.012, 0.02, 8), [Math.cos(a) * 0.17, 0.055, Math.sin(a) * 0.17]); }
    });
    I.define('printer3d', b => {
      for (const x of [-0.22, 0.22]) for (const z of [-0.22, 0.22]) b.box(M.black, 0.03, 0.55, 0.03, x, 0.275, z);
      b.box(M.black, 0.47, 0.03, 0.47, 0, 0.55, 0); b.box(M.black, 0.47, 0.06, 0.47, 0, 0.03, 0);
      b.box(M.steel, 0.32, 0.01, 0.32, 0, 0.16, 0); b.box(M.orange, 0.08, 0.06, 0.06, 0.05, 0.3, 0); b.box(M.steel, 0.44, 0.015, 0.015, 0, 0.32, 0);
      b.box(M.orange, 0.06, 0.04, 0.06, -0.02, 0.19, 0.02); b.geo(M.green, cyl(0.1, 0.1, 0.06, 16), [0, 0.62, 0.15], [0, 0, Math.PI / 2]);
      b.box(M.lightBlue, 0.1, 0.06, 0.005, 0.15, 0.08, 0.237);
    });
    I.define('stemBench', b => {
      b.box(M.wood, 1.6, 0.05, 0.8, 0, 0.88, 0); for (const x of [-0.75, 0.75]) for (const z of [-0.35, 0.35]) b.box(M.steel, 0.05, 0.86, 0.05, x, 0.43, z);
      b.box(M.steel, 1.5, 0.03, 0.7, 0, 0.25, 0);
      b.box(M.white, 1.6, 0.7, 0.03, 0, 1.25, -0.39); for (let i = 0; i < 12; i++) for (let j = 0; j < 5; j++) b.box(M.black, 0.01, 0.01, 0.005, -0.7 + i * 0.13, 1.0 + j * 0.12, -0.372);
      for (const [x, y, m, w, h] of [[-0.6, 1.3, M.red, 0.03, 0.18], [-0.5, 1.3, M.yellow, 0.03, 0.2], [-0.4, 1.32, M.lightBlue, 0.025, 0.16], [-0.2, 1.3, M.black, 0.12, 0.04], [0.1, 1.35, M.orange, 0.05, 0.22], [0.4, 1.3, M.steel, 0.2, 0.02]]) b.box(m, w, h, 0.02, x, y, -0.36);
      b.box(M.green, 0.12, 0.012, 0.08, -0.45, 0.91, 0.05); b.box(M.white, 0.2, 0.015, 0.07, -0.2, 0.91, 0.08); for (let i = 0; i < 6; i++) b.box([M.red, M.yellow, M.green][i % 3], 0.003, 0.003, 0.06, -0.28 + i * 0.03, 0.925, 0.08);
      b.box(M.yellow, 0.09, 0.15, 0.04, 0.15, 0.91, 0.05, { rx: -1.3 }); b.box(M.black, 0.06, 0.05, 0.004, 0.15, 0.925, 0.02, { rx: -1.3 });
      b.box(M.lightBlue, 0.18, 0.08, 0.14, 0.5, 0.94, -0.1); b.geo(M.metal, cyl(0.006, 0.006, 0.18, 6), [0.5, 0.95, 0.08], [1.2, 0, 0]);
      b.box(M.orange, 0.3, 0.06, 0.15, -0.6, 0.935, -0.2);
    });    I.define('bed', b => {
      b.box(M.steel, 0.95, 0.06, 2.0, 0, 0.5, 0); legs(b, 0.95, 2.0, 0.5, 0.05);
      b.box(M.mattress, 0.9, 0.14, 1.95, 0, 0.6, 0); b.box(M.white, 0.6, 0.1, 0.35, 0, 0.72, 0.75);
      b.box(M.steel, 0.95, 0.5, 0.04, 0, 0.8, 1.0);
    });
    I.define('sofa', b => {
      b.box(M.fabric, 2.0, 0.42, 0.85, 0, 0.21, 0); b.box(M.fabric, 2.0, 0.5, 0.2, 0, 0.62, 0.33);
      b.box(M.fabric, 0.18, 0.62, 0.85, -0.95, 0.31, 0); b.box(M.fabric, 0.18, 0.62, 0.85, 0.95, 0.31, 0);
    });
    I.define('cabinet', b => { b.box(M.woodDark, 1.6, 1.9, 0.45, 0, 0.95, 0); b.box(M.glass, 1.5, 0.9, 0.02, 0, 1.4, -0.23, { tile: 0 }); });
    I.define('ctable', b => {
      b.box(M.white, 1.8, 0.04, 0.8, 0, 0.75, 0); legs(b, 1.8, 0.8, 0.73, 0.1);
      for (const z of [-0.62, 0.62]) { b.box(M.seatRed, 1.8, 0.04, 0.3, 0, 0.45, z); for (const x of [-0.8, 0.8]) b.box(M.metal, 0.04, 0.44, 0.04, x, 0.22, z); }
      b.box(M.steel, 0.3, 0.03, 0.22, -0.45, 0.785, -0.2); b.box(M.steel, 0.3, 0.03, 0.22, 0.45, 0.785, 0.2);
    });
    I.define('bike', b => {
      for (const z of [-0.5, 0.5]) b.geo(M.rubber, new THREE.TorusGeometry(0.33, 0.025, 6, 18), [0, 0.35, z], [0, Math.PI / 2, 0]);
      b.box(M.red, 0.04, 0.04, 0.8, 0, 0.55, 0, { rx: 0.25 }); b.box(M.red, 0.04, 0.5, 0.04, 0, 0.6, 0.15);
      b.box(M.black, 0.1, 0.04, 0.22, 0, 0.86, 0.17); b.box(M.metal, 0.5, 0.03, 0.03, 0, 0.92, -0.42);
      b.box(M.red, 0.04, 0.5, 0.04, 0, 0.62, -0.4);
    });
    I.define('car', b => {
      b.box(M.white, 1.8, 0.65, 4.3, 0, 0.6, 0); b.box(M.curtain, 1.6, 0.5, 2.2, 0, 1.15, 0.2, { tile: 0 });
      b.box(M.white, 1.62, 0.05, 2.0, 0, 1.42, 0.2);
      for (const x of [-0.85, 0.85]) for (const z of [-1.35, 1.35]) b.geo(M.rubber, new THREE.CylinderGeometry(0.33, 0.33, 0.24, 14), [x, 0.33, z], [0, 0, Math.PI / 2]);
    });
    I.define('lampPost', b => {
      b.geo(M.metal, new THREE.CylinderGeometry(0.06, 0.09, 4.2, 10), [0, 2.1, 0]);
      b.box(M.metal, 0.08, 0.08, 0.7, 0, 4.15, -0.3);
      b.box(M.lamp, 0.24, 0.1, 0.4, 0, 4.07, -0.6);
    });
    I.define('parkBench', b => {
      b.box(M.wood, 1.6, 0.05, 0.42, 0, 0.45, 0); b.box(M.wood, 1.6, 0.3, 0.04, 0, 0.75, 0.2, { rx: -0.15 });
      for (const x of [-0.7, 0.7]) b.box(M.metal, 0.06, 0.45, 0.4, x, 0.22, 0);
    });
    I.define('planter', b => {
      b.box(M.wood, 3.2, 0.5, 3.2, 0, 0.25, 0); b.box(M.soil, 2.9, 0.02, 2.9, 0, 0.5, 0);
    });
    I.define('pot', b => {
      b.geo(M.white, new THREE.CylinderGeometry(0.22, 0.17, 0.45, 12), [0, 0.225, 0]);
      b.geo(M.green, new THREE.IcosahedronGeometry(0.42, 1), [0, 0.85, 0], [0, 0, 0], [1, 1.2, 1]);
    });
    I.define('case', b => { b.box(M.woodDark, 1.4, 0.9, 0.7, 0, 0.45, 0); b.box(M.glass, 1.36, 0.6, 0.66, 0, 1.2, 0, { tile: 0 }); b.box(M.yellow, 0.3, 0.25, 0.2, -0.3, 1.02, 0); b.box(M.red, 0.2, 0.35, 0.2, 0.35, 1.07, 0); });
    I.define('hallChair', b => {
      b.box(M.seatRed, 0.5, 0.08, 0.48, 0, 0.45, 0); b.box(M.seatRed, 0.5, 0.5, 0.08, 0, 0.75, 0.22, { rx: -0.12 });
      b.box(M.metal, 0.04, 0.45, 0.4, -0.25, 0.22, 0); b.box(M.metal, 0.04, 0.45, 0.4, 0.25, 0.22, 0);
    });
    I.define('roundTable', b => {
      b.geo(M.white, new THREE.CylinderGeometry(0.75, 0.75, 0.04, 24), [0, 0.75, 0]);
      b.geo(M.metal, new THREE.CylinderGeometry(0.05, 0.05, 0.73, 8), [0, 0.37, 0]);
      b.box(M.orange, 0.25, 0.18, 0.25, 0.2, 0.86, 0); b.box(M.lightBlue, 0.12, 0.12, 0.2, -0.25, 0.83, 0.1);
    });
    I.define('sink', b => { b.box(M.porcelain, 0.55, 0.15, 0.45, 0, 0.82, 0); b.box(M.white, 0.1, 0.8, 0.1, 0, 0.4, 0.15); b.box(M.steel, 0.03, 0.2, 0.03, 0, 0.98, 0.15); });
    // solid props get a collider automatically wherever they are placed: [half width, half depth, height]
    // (classroom/hall chairs stay passable so every seat in a row can still be reached)
    const solid = { drumKit: [0.75, 0.45, 1.1], xylophone: [0.62, 0.22, 0.95], danTranh: [0.72, 0.2, 0.7], organ: [0.5, 0.2, 0.95], speaker: [0.2, 0.18, 0.65], printer3d: [0.24, 0.24, 0.6], stemBench: [0.8, 0.4, 0.92], skeleton: [0.2, 0.2, 1.8], rack: [0.3, 0.3, 1.8], printer: [0.23, 0.2, 0.27], sofa: [1.0, 0.43, 0.9], bike: [0.08, 0.6, 1.0], parkBench: [0.8, 0.22, 0.9], case: [0.7, 0.35, 1.5], easel: [0.35, 0.3, 1.6], pot: [0.24, 0.24, 1.2], piano: [0.75, 0.32, 1.25], cabinet: [0.8, 0.23, 1.9], shelf: [0.98, 0.17, 2.2], bed: [0.45, 0.95, 0.6] };
    const place = I.place.bind(I);
    I.place = (name, x, y, z, yaw = 0, s = 1) => {
      place(name, x, y, z, yaw, s);
      const c = solid[name];
      if (c) this.coll.add(x, z, c[0] * s, c[1] * s, Math.cos(yaw), -Math.sin(yaw), y, y + c[2] * s);
    };
    // indoor furniture doesn't need to cast sun shadows (big saving in the shadow pass)
    for (const n of ['desk2', 'chair', 'chairBlue', 'tdesk', 'stool', 'rtable', 'shelf', 'labBench', 'microscope', 'pcDesk', 'chemSet', 'physSet', 'bioSet', 'skeleton', 'extinguisher', 'pcTower', 'rack', 'printer', 'piano', 'easel', 'drumKit', 'guitarStand', 'xylophone', 'danTranh', 'organ', 'musicStand', 'speaker', 'robot', 'drone', 'printer3d', 'stemBench', 'bed', 'sofa', 'cabinet', 'ctable', 'pot', 'case', 'hallChair', 'roundTable', 'sink']) I.protos.get(n).shadow = false;
  }

  // ---------------------------------------------------------------- generic helpers used by buildings.js
  slab(pts, k, { roof = false, corridor = false, mat = null } = {}) {
    const y = floorY(k);
    if (roof) { this.b.prism(this.M.roof, pts, y - SLAB, y, { tile: 3 }); return; }
    this.b.prism(this.M.ceil, pts, y - SLAB, y - 0.03, { top: false, tile: 3 });
    this.b.prism(mat || (corridor ? this.M.corrFloor : this.M.floor), pts, y - 0.03, y, { bottom: false, tile: corridor ? 1.2 : 0.8 });
    this.fl.poly(pts, y);
  }
  parapet(P, Q, y, h, rail = false, mat = this.M.white) {
    this.b.span(mat, P, Q, y, y + h, mat === this.M.steel ? 0.05 : 0.16, { tile: 2 });
    if (rail && mat !== this.M.steel) this.b.span(this.M.steel, P, Q, y + h, y + h + 0.05, 0.08, { tile: 1 });
    const at = this.coll.autoTop; this.coll.autoTop = false;   // railings are never a walkway
    this.coll.seg(P, Q, 0.22, y, y + h + 0.1);
    this.coll.autoTop = at;
  }
  /** Collider for a solid step/terrace whose top is walkable: it only blocks someone more than
   *  one step (0.45 m) below its top, so climbing step by step works but walking into it from the side does not. */
  stepBlock(x0, x1, z0, z1, base, top) {
    const at = this.coll.autoTop; this.coll.autoTop = false;
    if (top - 0.1 > base) this.coll.aabb(x0, x1, z0, z1, base, top - 0.1);
    this.coll.autoTop = at;
  }
  /** Tiered spectator stand filling the rectangle; spectators look toward `face` ('x+','x-','z+','z-').
   *  Every tier is one comfortable step (0.42 m) so you can walk up row by row; red chairs, a centre aisle,
   *  white tread nosing and a back railing. */
  bleachers(x0, x1, z0, z1, base, face, rows = 4, label = 'Ngồi khán đài') {
    const M = this.M, b = this.b, rise = 0.42;
    const alongX = face[0] === 'z', sgn = face[1] === '+' ? 1 : -1;
    const dep = (alongX ? z1 - z0 : x1 - x0) / rows;
    const mid = alongX ? (x0 + x1) / 2 : (z0 + z1) / 2, lo = alongX ? x0 : z0, hi = alongX ? x1 : z1;
    const front = alongX ? (sgn > 0 ? z1 : z0) : (sgn > 0 ? x1 : x0);
    const yaw = face === 'x+' ? -Math.PI / 2 : face === 'x-' ? Math.PI / 2 : face === 'z+' ? Math.PI : 0;
    const R = (a0, a1, d0, d1) => alongX ? [Math.min(a0, a1), Math.max(a0, a1), Math.min(d0, d1), Math.max(d0, d1)] : [Math.min(d0, d1), Math.max(d0, d1), Math.min(a0, a1), Math.max(a0, a1)];
    const boxR = (mat, r, y0, y1, tile = 1) => b.box(mat, r[1] - r[0], y1 - y0, r[3] - r[2], (r[0] + r[1]) / 2, (y0 + y1) / 2, (r[2] + r[3]) / 2, { tile });
    let top = base;
    for (let i = 0; i < rows; i++) {
      const d0 = front - sgn * i * dep, d1 = front - sgn * (i + 1) * dep;
      top = base + rise * (i + 1);
      const r = R(lo, hi, d0, d1);
      boxR(M.concrete, r, base, top - 0.03, 1.5);
      boxR(i % 2 ? M.wood : M.woodDark, r, top - 0.03, top, 1);
      boxR(M.white, R(lo, hi, d0, d0 - sgn * 0.06), top - 0.04, top + 0.005, 1);       // tread nosing
      boxR(M.yellow, R(mid - 0.6, mid + 0.6, d0, d0 - sgn * 0.08), top, top + 0.01, 0);  // aisle step marking
      this.fl.poly([[r[0], r[2]], [r[1], r[2]], [r[1], r[3]], [r[0], r[3]]], top);
      this.stepBlock(r[0], r[1], r[2], r[3], base, top);
      const dc = (d0 + d1) / 2 + sgn * 0.08;
      for (let a = lo + 0.5; a < hi - 0.3; a += 0.7) {
        if (Math.abs(a - mid) < 0.75) continue;
        const [x, z] = alongX ? [a, dc] : [dc, a];
        this.inst.place('hallChair', x, top, z, yaw);
        this.seatAt(x, top, z, yaw, 0.45, label);
      }
    }
    // back railing
    const back = front - sgn * rows * dep, rb = R(lo, hi, back, back + sgn * 0.06);
    boxR(M.steel, rb, top, top + 1.05, 1);
    const at = this.coll.autoTop; this.coll.autoTop = false;
    this.coll.aabb(rb[0], rb[1], rb[2], rb[3], base, top + 1.1);
    this.coll.autoTop = at;
  }
  column(P, y0, y1, s = 0.45) {
    this.b.box(this.M.white, s, y1 - y0, s, P[0], (y0 + y1) / 2, P[1], { tile: 2 });
    this.coll.aabb(P[0] - s / 2, P[0] + s / 2, P[1] - s / 2, P[1] + s / 2, y0, y1);
  }
  louvers(C0, C1, y0, y1, f) {
    const L = Math.hypot(C1[0] - C0[0], C1[1] - C0[1]), ux = (C1[0] - C0[0]) / L, uz = (C1[1] - C0[1]) / L;
    const ox = -f.nx * 0.45, oz = -f.nz * 0.45;
    for (let a = 0.25; a < L - 0.1; a += 0.5) this.b.box(this.M.orange, 0.06, y1 - y0, 0.34, C0[0] + ux * a + ox, (y0 + y1) / 2, C0[1] + uz * a + oz, { ry: f.ry + 0.75, tile: 1 });
    for (const yy of [y0 + 0.05, y1 - 0.05]) this.b.span(this.M.orange, [C0[0] + ox, C0[1] + oz], [C1[0] + ox, C1[1] + oz], yy - 0.05, yy + 0.05, 0.1, { tile: 1 });
  }
  solar(pts, y) {
    const [A, B, C, D] = pts;
    const lerp = (P, Q, t) => [P[0] + (Q[0] - P[0]) * t, P[1] + (Q[1] - P[1]) * t];
    const ry = Math.atan2(-(B[1] - A[1]), B[0] - A[0]);
    for (const t of [0.3, 0.68]) {
      const P = lerp(A, D, t), Q = lerp(B, C, t), L = Math.hypot(Q[0] - P[0], Q[1] - P[1]);
      for (let s = 0.8; s < L - 0.6; s += 1.15) {
        const x = P[0] + (Q[0] - P[0]) * s / L, z = P[1] + (Q[1] - P[1]) * s / L;
        this.b.box(this.M.solar, 1.05, 0.04, 1.7, x, y, z, { ry, rx: 0.2, tile: 0 });
      }
    }
  }
  /** Wall from P to Q (0.2 m thick) with openings (a along P->Q). Windows get frames + glass. */
  wall(mat, P, Q, y0, y1, openings = [], { out = null, depth = 8, thick = 0.2, glass = this.M.glass, frame = this.M.frame } = {}) {
    const L = Math.hypot(Q[0] - P[0], Q[1] - P[1]);
    if (L < 0.05) return;
    const ux = (Q[0] - P[0]) / L, uz = (Q[1] - P[1]) / L, ry = Math.atan2(-uz, ux);
    const at = (a) => [P[0] + ux * a, P[1] + uz * a];
    for (const r of wallRectsLocal(L, y0, y1, openings)) {
      const [cx, cz] = at((r.a0 + r.a1) / 2);
      this.b.box(mat, r.a1 - r.a0, r.y1 - r.y0, thick, cx, (r.y0 + r.y1) / 2, cz, { ry, tile: 2 });
      if (r.y1 > y0 + 0.4 && r.y0 < y0 + 1.8) this.coll.seg(at(r.a0), at(r.a1), thick + 0.02, r.y0, r.y1);
    }
    for (const o of openings) {
      // windows are glass, not holes: they block the player like the wall does
      if (o.y0 > y0 + 0.01) this.coll.seg(at(o.a0), at(o.a1), thick + 0.02, y0, Math.max(o.y1, y0 + 2));
      const w = o.a1 - o.a0, h = o.y1 - o.y0, [mx, mz] = at((o.a0 + o.a1) / 2), ym = (o.y0 + o.y1) / 2, ft = 0.06;
      const door = o.y0 <= y0 + 0.01;
      this.b.box(frame, w, ft, thick + 0.04, mx, o.y1 - ft / 2, mz, { ry });
      const [ax, az] = at(o.a0 + ft / 2), [bx, bz] = at(o.a1 - ft / 2);
      this.b.box(frame, ft, h, thick + 0.04, ax, ym, az, { ry }); this.b.box(frame, ft, h, thick + 0.04, bx, ym, bz, { ry });
      if (door) continue;
      this.b.box(frame, w, ft, thick + 0.04, mx, o.y0 + ft / 2, mz, { ry });
      this.b.box(glass, w - 0.1, h - 0.1, 0.02, mx, ym, mz, { ry, tile: 0 });
      if (w > 1.2 && !o.tall) this.b.box(frame, 0.04, h, 0.08, mx, ym, mz, { ry });
      if (out) this.sunWindows.push({ c: [mx, ym, mz], u: [ux, uz], hw: w / 2 - 0.05, hh: h / 2 - 0.05, n: out, depth, base: y0 });
    }
  }
  boxIn(mat, f, u0, u1, v0, v1, y0, y1, { collide = false, tile = 1 } = {}) {
    const [cx, cz] = f.p((u0 + u1) / 2, (v0 + v1) / 2);
    this.b.box(mat, Math.abs(u1 - u0), y1 - y0, Math.abs(v1 - v0), cx, (y0 + y1) / 2, cz, { ry: f.ry, tile });
    if (collide) this.coll.frameBox(f, u0, u1, v0, v1, y0, y1);
  }
  plane(mat, w, h, f, u, v, yc, fu, fv) {
    const [x, z] = f.p(u, v);
    this.b.geo(mat, new THREE.PlaneGeometry(w, h), [x, yc, z], [0, f.planeRy(fu, fv), 0]);
  }
  /** Instanced prop at (u,v) facing local direction (fu,fv). Returns world yaw. */
  put(name, f, u, v, y, fu, fv) {
    const [x, z] = f.p(u, v), yaw = f.yaw(fu, fv);
    this.inst.place(name, x, y, z, yaw);
    return yaw;
  }
  seatAt(x, y, z, yaw, h = 0.46, label) {
    const index = this.seats.length;
    const seat = { index, pos: new V3(x, y, z), yaw, seatY: y + h };
    this.seats.push(seat);
    this.addInteract({ type: 'seat', index, pos: seat.pos, label: label || 'Ngồi xuống' });
    return seat;
  }
  /** Seat at local offset (lx,lz) of an instanced prop placed at (u,v) with yaw. */
  seatLocal(f, u, v, y, yaw, lx, lz, h, label) {
    const [x, z] = f.p(u, v), [ox, oz] = rotY(lx, lz, yaw);
    return this.seatAt(x + ox, y, z + oz, yaw, h, label);
  }
  addInteract(it) {
    this.interactables.push(it);
    const k = Math.floor(it.pos.x / 4) + ',' + Math.floor(it.pos.z / 4);
    if (!this.iGrid.has(k)) this.iGrid.set(k, []);
    this.iGrid.get(k).push(it);
  }
  removeInteracts(list) {
    if (!list.length) return; const gone = new Set(list);
    this.interactables = this.interactables.filter(it => !gone.has(it));
    for (const it of list) { const k = Math.floor(it.pos.x / 4) + ',' + Math.floor(it.pos.z / 4), c = this.iGrid.get(k); if (c) { const l = c.filter(o => o !== it); if (l.length) this.iGrid.set(k, l); else this.iGrid.delete(k); } }
  }
  addTube(f, u, v, yTop) {
    const [x, z] = f.p(u, v);
    this.b.box(this.M.white, 1.25, 0.04, 0.16, x, yTop - 0.02, z, { ry: f.ry, tile: 1 });
    this.b.box(this.M.tube, 1.2, 0.05, 0.05, x, yTop - 0.065, z, { ry: f.ry, tile: 0 });
  }
  addLabel(text, sub, x, y, z, ry, w = 0.95, h = 0.3) {
    const [u0, v0, u1, v1] = this.atlas.add(text, sub);
    const g = new THREE.PlaneGeometry(w, h), uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, u0 + uv.getX(i) * (u1 - u0), v0 + uv.getY(i) * (v1 - v0));
    this.b.geo(this.M.label, g, [x, y, z], [0, ry, 0]);
  }
  screenAt(id, f, u, v, yc, label) {
    const [x, z] = f.p(u, v);
    this.b.box(this.M.black, 0.05, 0.98, 1.64, x, yc, z, { ry: f.ry, tile: 0 });
    this.coll.frameBox(f, u - 0.2, u + 0.05, v - 0.82, v + 0.82, yc - 0.5, yc + 0.5);
    this.plane(this.M['screen_' + id], 1.55, 0.9, f, u + 0.03, v, yc, 1, 0);
    const [sx, sz] = f.p(u + 1.4, v);
    this.addInteract({ type: 'board', id, pos: new V3(sx, yc - 1.55 + 0.02, sz), label: 'Mở bảng học tập' + (label ? ' – ' + label : '') });
  }
  zone() { this.b.build(this.root); this.inst.build(this.root); }

  // ---------------------------------------------------------------- build
  build() {
    this.coll.autoTop = true;
    this.buildGround(); this.zone();
    this.buildBlock4(); this.zone();
    this.buildRotunda(); this.zone();
    this.buildWingN(); this.zone();
    this.buildWingS(); this.zone();
    this.buildBlock2(); this.zone();
    this.buildBlock6(); this.zone();
    this.buildCourtyard(); this.zone();
    this.buildSports(); this.zone();
    this.buildVolleyball(); this.zone();
    this.buildGardens(); this.zone();
    this.buildService(); this.zone();
    this.buildFence(); this.zone();
    this.coll.autoTop = false;
    // every low solid thing (desks, tables, benches, beds, planters, flower beds...) can be stood on
    for (const c of this.coll.list) if (c.top) this.fl.obox(c, c.top);
    // room teleports: pick a free floor spot inside the room (furniture is in place now), facing the board
    for (const p of this.roomPlaces || []) {
      const { f, uL, vL, y } = p; let found = null;
      for (const dv of [0, 0.6, -0.6, 1.2, -1.2, 2.6, -2.6]) {
        for (let u = Math.min(2.0, uL / 2); u < uL - 0.8 && !found; u += 0.35) {
          const [x, z] = f.p(u, vL / 2 + dv);
          if (!this.coll.pointBlocked(x, y + 1.0, z, 0.4) && !this.coll.pointBlocked(x, y + 0.4, z, 0.4) && Math.abs(this.heightAt(x, z, y + 0.3) - y) < 0.05) found = [x, z];
        }
        if (found) break;
      }
      if (found) { p.x = found[0]; p.z = found[1]; p.yaw = f.yaw(-1, 0); }
      delete p.f;
    }
    this.finishTrees();
    this.buildFans();
  }

  // ---------------------------------------------------------------- ground, lake, roads
  buildGround() {
    const M = this.M, b = this.b;
    const land = [[-300, -300], [300, -300], [300, 300], ...SHORE, [-300, -64]];
    b.prism(M.grass, land, -1.2, 0, { tile: 3, bottom: false });
    // water
    const wn = T.waterNormalTexture();
    const water = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), new THREE.MeshStandardMaterial({ name: 'water', color: 0x2f5a5c, roughness: 0.08, metalness: 0.1, normalMap: wn, normalScale: new THREE.Vector2(0.35, 0.35), envMapIntensity: 1.4 }));
    water.rotation.x = -Math.PI / 2; water.position.y = -0.55; water.receiveShadow = true;
    this.root.add(water);
    this.animated.push((dt, t) => { wn.offset.set(t * 0.004, t * 0.006); });
    // stone embankment + railing along the shore
    for (let i = 1; i < SHORE.length - 1; i++) {
      let P = SHORE[i], Q = SHORE[i + 1];
      const cut = (A, B) => { const L = Math.hypot(B[0] - A[0], B[1] - A[1]), k = (DOCK.gate + 0.1) / L; return [A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k]; };   // opening for the boat landing
      if (P[0] === DOCK.x) P = cut(P, Q); else if (Q[0] === DOCK.x) Q = cut(Q, P);
      b.span(M.stone, P, Q, -1.3, 0.12, 0.7, { tile: 1.5 });
      b.span(M.steel, P, Q, 0.95, 1.0, 0.05, { tile: 1 });
      const L = Math.hypot(Q[0] - P[0], Q[1] - P[1]);
      for (let a = 0; a < L; a += 2) b.box(M.steel, 0.05, 0.9, 0.05, P[0] + (Q[0] - P[0]) * a / L, 0.55, P[1] + (Q[1] - P[1]) * a / L);
      this.coll.seg(P, Q, 0.5, -2, 2);
    }
    this.mapShapes.push({ kind: 'water', pts: [...SHORE.slice(1, -1).reverse(), ...FAR_BANK.slice().reverse()] });
    buildDock(this);
    // roads & pavements
    // ĐT416 on its real line (roads.js): a strip of the given width beside the centre line, mitred at the bends
    const strip = (mat, off, w, y0, y1, tile, gap = false) => {      // gap: left out where the north road joins
      const n = EAST.length, pts = EAST.map((p, i) => {
        const a = EAST_SEG[Math.max(0, i - 1)], c = EAST_SEG[Math.min(n - 2, i)]; let nx = a.dz + c.dz, nz = -(a.dx + c.dx); const L = Math.hypot(nx, nz); nx /= L; nz /= L;
        const k = off / (nx * a.dz - nz * a.dx); return [p[0] + nx * k, p[1] + nz * k];
      });
      for (let i = 0; i < n - 1; i++) {
        const g = EAST_SEG[i], ext = (j) => { if (j <= 0 || j >= n - 1) return 0; const u = EAST_SEG[j - 1], v = EAST_SEG[j]; return (w / 2) * Math.tan(Math.acos(Math.min(1, u.dx * v.dx + u.dz * v.dz)) / 2); };
        const e0 = ext(i), e1 = ext(i + 1);
        const A = [pts[i][0] - g.dx * e0, pts[i][1] - g.dz * e0], B = [pts[i + 1][0] + g.dx * e1, pts[i + 1][1] + g.dz * e1], y = y1 + (i % 2) * 0.002;
        const at = (z) => [A[0] + (B[0] - A[0]) * (z - A[1]) / (B[1] - A[1]), z];
        if (!gap || B[1] < -84 || A[1] > -72) b.span(mat, A, B, y0, y, w, { tile });
        else { if (A[1] < -84) b.span(mat, A, at(-84), y0, y, w, { tile }); if (B[1] > -72) b.span(mat, at(-72), B, y0, y, w, { tile }); }
      }
    };
    const road = M.asphalt.clone(); road.color.setRGB(1.75, 1.75, 1.72); road.name = 'streetAsphalt';      // the same sun-bleached grey as the streets of the big map
    strip(road, 0, EAST_W, 0, 0.04, 6);
    strip(M.concrete, -7.4, 3, 0, 0.18, 2, true); strip(M.concrete, 7.5, 3, 0, 0.18, 2, true);
    b.box(road, 600, 0.04, 12, 0, 0.02, -78, { tile: 6 });
    for (const [a, c] of [[-300, 105], [119.5, 300]]) b.box(M.concrete, c - a, 0.183, 3, (a + c) / 2, 0.0915, -70.6, { tile: 2 });
    for (let s = 10; s < EAST_LEN - 10; s += 6) { const c = eastAt(s); if (Math.abs(c.z) < 4.5 || Math.abs(c.z + 78) < 6.5) continue; b.span(M.white, [c.x - c.dx * 1.5, c.z - c.dz * 1.5], [c.x + c.dx * 1.5, c.z + c.dz * 1.5], 0.02, 0.047, 0.15, { tile: 1 }); }
    for (const [axis, c] of CROSSINGS) for (let d = -2.4; d <= 2.41; d += 0.8) if (axis === 'z') { const [x, z] = front(86, c + d); b.box(M.white, 11.4, 0.05, 0.45, x, 0.026, z, { ry: FRONT.ry, tile: 1 }); } else b.box(M.white, 0.45, 0.05, 11.4, c + d, 0.026, -78, { tile: 1 });   // zebra crossings
    for (let x = -290; x < 290; x += 6) b.box(M.white, 3, 0.045, 0.15, x, 0.025, -78, { tile: 1 });
    // far shore & surroundings trees
    const r = rng(11);
    for (let i = 0; i < 46; i++) {
      const side = r();
      let x, z;
      if (side < 0.45) { x = -202 - r() * 56; z = -55 + r() * 220; }
      else if (side < 0.8) { x = -150 + r() * 160; z = 208 + r() * 45; }
      else { x = 150 + r() * 50; z = -120 + r() * 200; }
      const k = 1.1 + r() * 0.8, kind = r() < 0.35 ? 'autumn' : 'green';
      if (eastNear(x, z).d > 11 && (side < 0.8 || frontLocal(x, z).x > 150)) this.tree(x, z, k, false, kind);
    }
    this.buildTown(r);
  }

  /**
   * Ground floor of a street shop: rolled-up shutter, tiled room, lights, the counter with a shopkeeper,
   * and furniture that matches the trade. (u = along the frontage 0…w, v = into the house 0…7, y = up.)
   */
  shopInterior(S, { w, P, box, ry, pm, signMat, FOOD, mats }) {
    const b = this.b, ROOM = 7, CEIL = 3.15, G_SHOP = 3.8;
    const front = { id: S.id, w, P, ry }; (this.shopFronts ||= []).push(front);   // used by the seasonal decorations (noel.js)
    const lit = (hex, k = 0.35) => pm(hex, 0.85, 0, { emissive: new THREE.Color(hex).multiplyScalar(k).getHex(), emissiveIntensity: 1 });
    const wallM = lit('#f3eee4', 0.28), floorM = pm('#d9d2c3', 0.55), ceilM = lit('#fbfaf6', 0.35);
    const tube = pm('#ffffff', 0.3, 0, { emissive: 0xfff8e8, emissiveIntensity: 1.4 });
    const wood = lit('#9b6b43', 0.2), white = lit('#f6f6f4', 0.25), dark = pm('#2a2d33', 0.4, 0.3), steel = pm('#c9ced4', 0.3, 0.8);
    const PROD = ['#e53935', '#fdd835', '#43a047', '#1e88e5', '#fb8c00', '#8e24aa', '#f5f5f5', '#00acc1'].map(c => lit(c, 0.18));
    let pi = 0; const prod = () => PROD[(pi = (pi * 5 + 3) % PROD.length)];
    const PA = productAtlas(), FA = foodAtlas(); let ci = (S.id.length * 7) % 16;
    const FACE = { 'u+': Math.PI / 2, 'u-': -Math.PI / 2, 'v-': Math.PI };
    // a printed packet: coloured box + its front label (product atlas), facing the aisle
    const packet = (pool, u, y, v, su, sh, sv, face) => {
      const i = ci++, body = lit(PA.color(pool, i), 0.15);
      box(body, su, sh, sv, u, y, v);
      const fw = face === 'v-' ? su : sv, off = (face === 'v-' ? sv : su) / 2 + 0.003;
      const [du, dv] = face === 'u+' ? [off, 0] : face === 'u-' ? [-off, 0] : [0, -off];
      geo(PA.mat, cellPlane(fw * 0.98, sh * 0.98, PA.cell(pool, i)), u + du, y, v + dv, [0, FACE[face], 0]);
    };
    const bottle = (u, y, v, face) => {   // drink bottle: tinted body, printed label band, cap
      const i = ci++;
      geo(lit(PA.color('drink', i), 0.12), new THREE.CylinderGeometry(0.038, 0.042, 0.24, 10), u, y, v);
      const band = cellBand(0.045, 0.1, PA.cell('drink', i)); band.rotateY(face === 'u+' ? Math.PI : face === 'u-' ? 0 : Math.PI / 2);
      geo(PA.mat, band, u, y - 0.01, v);
      geo(white, new THREE.CylinderGeometry(0.018, 0.018, 0.035, 8), u, y + 0.135, v);
    };
    // a steel pan of real food seen from above
    const pan = (u, y, v, lu, lv, k) => {
      box(steel, lu, 0.05, lv, u, y, v);
      const g = cellPlane(lu - 0.04, lv - 0.04, FA.cell(k)); g.rotateX(-Math.PI / 2);
      geo(FA.mat, g, u, y + 0.03, v);
    };
    const geo = (mat, g, u, y, v, rot = [0, 0, 0]) => { const [x, z] = P(u, v); b.geo(mat, g, [x, y, z], [rot[0], ry + rot[1], rot[2]]); };
    const [q0x, q0z] = P(0, 0), [q1x, q1z] = P(1, 0);
    const coll = (u0, u1, v0, v1, h) => { const [x, z] = P((u0 + u1) / 2, (v0 + v1) / 2); this.coll.add(x, z, Math.abs(u1 - u0) / 2, Math.abs(v1 - v0) / 2, q1x - q0x, q1z - q0z, 0, h); };
    const seat = (u, v, tu, tv, h, label) => {   // a seat at (u,v) facing the point (tu,tv)
      const [x, z] = P(u, v), [tx, tz] = P(tu, tv);
      this.seatAt(x, 0, z, Math.atan2(-(tx - x), -(tz - z)), h, label);
    };
    // shell: floor, side walls, back wall, ceiling, strip lights
    box(floorM, w - 0.3, 0.04, ROOM, w / 2, 0.02, ROOM / 2);
    for (const u of [0.075, w - 0.075]) { box(wallM, 0.15, CEIL, ROOM, u, CEIL / 2, ROOM / 2); coll(u - 0.08, u + 0.08, 0, ROOM, CEIL); }
    box(wallM, w - 0.3, CEIL, 0.1, w / 2, CEIL / 2, ROOM - 0.05);
    box(ceilM, w - 0.3, 0.06, ROOM, w / 2, CEIL, ROOM / 2);
    for (const v of [1.8, 4.6]) box(tube, Math.min(2.4, w - 1.5), 0.05, 0.12, w / 2, CEIL - 0.05, v);
    for (const u of [0.17, w - 0.17]) coll(u - 0.17, u + 0.17, -0.1, 0.1, G_SHOP);
    // facade: signboard, awning, the rolled-up shutter (cửa cuốn) and its rails
    box(signMat(S.sign, S.color), w - 0.4, 0.9, 0.12, w / 2, G_SHOP - 0.5, -0.22, 0);
    box(pm(S.color, 0.7), w - 0.2, 0.06, 1.6, w / 2, G_SHOP - 1.1, -0.85);
    box(mats.shutter, w - 0.68, 0.42, 0.42, w / 2, G_SHOP - 1.25, 0.25);
    for (const u of [0.38, w - 0.38]) box(mats.shutter, 0.06, G_SHOP - 1.0, 0.1, u, (G_SHOP - 1.0) / 2, 0.08);
    box(pm('#8a8f96', 0.6), w - 0.7, 0.03, 0.12, w / 2, 0.015, 0.05);   // shutter floor track
    // counter across the back, with the shopkeeper behind it
    const cw = Math.min(2.6, w - 2.2), cu = w - 0.6 - cw / 2, cv = ROOM - 2.0;
    const counter = (top = pm(S.color, 0.5)) => {
      box(white, cw, 0.95, 0.6, cu, 0.475, cv); box(top, cw + 0.06, 0.05, 0.66, cu, 0.975, cv);
      box(pm(S.color, 0.6), cw, 0.18, 0.02, cu, 0.7, cv - 0.31);
      coll(cu - cw / 2, cu + cw / 2, cv - 0.33, cv + 0.33, 1.0);
    };
    const keeper = (apron = S.color) => {
      front.apron = apron;   // the person is an Avatar (see HomeInteriors.updateShops)
      coll(cu - 0.3, cu + 0.3, cv + 0.55, cv + 0.95, 1.8);
      front.keeper = [...P(cu, cv + 0.75), this.shopFronts.length]; front.counter = { u: cu, v: cv, w: cw };
    };
    const shelfWall = (u, v0, v1, levels = 4, item = 'box', pool = 'groc') => {   // shelf against a side wall, full of goods
      const len = v1 - v0, vc = (v0 + v1) / 2, uu = u < w / 2 ? u + 0.24 : u - 0.24;
      box(wood, 0.45, 0.04, len, uu, 0.05, vc);
      for (let k = 0; k < levels; k++) {
        const y = 0.3 + k * 0.5;
        box(wood, 0.45, 0.03, len, uu, y, vc);
        for (let v = v0 + 0.15; v < v1 - 0.1; v += item === 'book' ? 0.07 : 0.24) {
          if (item === 'book') box(prod(), 0.28, 0.26 + ((v * 37) % 1) * 0.08, 0.05, uu, y + 0.16, v);
          else if (item === 'bottle') bottle(uu, y + 0.14, v, u < w / 2 ? 'u+' : 'u-');
          else { const hh = 0.2 + ((v * 13) % 1) * 0.12; packet(pool, uu, y + 0.015 + hh / 2, v, 0.26, hh, 0.19, u < w / 2 ? 'u+' : 'u-'); }
        }
      }
      box(wood, 0.45, levels * 0.5 + 0.1, 0.04, uu, (levels * 0.5 + 0.1) / 2, v0); box(wood, 0.45, levels * 0.5 + 0.1, 0.04, uu, (levels * 0.5 + 0.1) / 2, v1);
      coll(uu - 0.24, uu + 0.24, v0, v1, 2.2);
    };
    const backShelf = (item = 'box', pool = 'groc') => {        // shelf on the back wall behind the counter
      const len = w - 1.0;
      for (let k = 0; k < 4; k++) {
        const y = 0.5 + k * 0.48; box(wood, len, 0.03, 0.35, w / 2, y, ROOM - 0.3);
        for (let u = 0.7; u < w - 0.6; u += item === 'book' ? 0.07 : 0.24)
          if (item === 'book') box(prod(), 0.05, 0.26, 0.24, u, y + 0.15, ROOM - 0.3);
          else packet(pool, u, y + 0.125, ROOM - 0.3, 0.19, 0.22, 0.2, 'v-');
      }
    };
    const tableSet = (u, v, n = 2) => {                       // low plastic table + stools (sit, then E to eat)
      box(mats.tableMat, 0.6, 0.04, 0.6, u, 0.5, v); box(mats.tableMat, 0.5, 0.48, 0.5, u, 0.25, v);
      geo(pm('#b71c1c', 0.5), new THREE.CylinderGeometry(0.04, 0.04, 0.16, 8), u + 0.15, 0.6, v + 0.15);   // chilli sauce
      geo(pm('#4e342e', 0.5), new THREE.CylinderGeometry(0.035, 0.035, 0.18, 8), u - 0.15, 0.61, v + 0.15);
      coll(u - 0.3, u + 0.3, v - 0.3, v + 0.3, 0.55);
      const spots = [[0, -0.62], [0, 0.62], [-0.62, 0], [0.62, 0]].slice(0, n);
      for (const [du, dv] of spots) {
        box(mats.stoolMat, 0.3, 0.3, 0.3, u + du, 0.15, v + dv);
        seat(u + du, v + dv, u, v, 0.32, 'Ngồi ghế nhựa – nhấn E để ăn món đã mua');
      }
    };
    const glassCase = (u, v, lu, items) => {                   // glass display counter along u
      box(white, lu, 0.8, 0.55, u, 0.4, v); box(mats.glassCase, lu, 0.45, 0.55, u, 1.03, v);
      if (items) items(u, v, lu);
      coll(u - lu / 2, u + lu / 2, v - 0.28, v + 0.28, 1.25);
    };
    const L = 0.2, R = w - 0.2;   // inner faces of the side walls
    switch (S.id) {
      case 'taphoa':   // grocery: goods everywhere, drinks fridge
        shelfWall(L, 0.8, ROOM - 2.6); shelfWall(R, 0.8, ROOM - 3.0, 4, 'bottle');
        box(white, 0.8, 1.9, 0.7, R - 0.45, 0.95, ROOM - 2.3); box(mats.glassCase, 0.7, 1.6, 0.02, R - 0.45, 1.05, ROOM - 2.66);
        for (let y = 0.5; y < 1.8; y += 0.4) for (let u = R - 0.7; u < R - 0.2; u += 0.12) geo(prod(), new THREE.CylinderGeometry(0.035, 0.035, 0.22, 8), u, y, ROOM - 2.35);
        coll(R - 0.85, R, ROOM - 2.65, ROOM - 1.95, 1.9);
        backShelf(); counter(); keeper('#2e7d32');
        for (let u = cu - cw / 2 + 0.3; u < cu + cw / 2 - 0.2; u += 0.4) geo(mats.glassCase, new THREE.CylinderGeometry(0.1, 0.1, 0.26, 12), u, 1.13, cv - 0.1);   // candy jars
        break;
      case 'photo': {  // copy shop: two copiers, paper, a PC on the counter
        for (const v of [1.3, 2.7]) {
          box(pm('#e8e8e6', 0.5), 0.75, 1.0, 0.95, L + 0.45, 0.5, v); box(pm('#bfc3c7', 0.4), 0.78, 0.08, 0.98, L + 0.45, 1.04, v);
          box(dark, 0.3, 0.04, 0.2, L + 0.6, 1.1, v - 0.3); box(white, 0.5, 0.06, 0.34, L + 0.2, 0.85, v);
          coll(L, L + 0.85, v - 0.5, v + 0.5, 1.1);
        }
        for (let k = 0; k < 5; k++) box(white, 0.32, 0.06, 0.22, R - 0.3, 0.06 + k * 0.065, 1.2);
        shelfWall(R, 2.0, ROOM - 2.8, 3);
        counter(); keeper('#1565c0');
        box(dark, 0.5, 0.32, 0.03, cu - 0.4, 1.2, cv + 0.1); box(dark, 0.1, 0.18, 0.1, cu - 0.4, 1.06, cv + 0.12); box(dark, 0.4, 0.02, 0.14, cu - 0.4, 1.0, cv - 0.1);
        break;
      }
      case 'com':      // com binh dan: glass food counter with trays, rice cooker, tables
        glassCase(L + 0.95, 1.1, 1.7, (u, v, lu) => {
          for (let i = 0; i < 6; i++) pan(u - lu / 2 + lu / 6 + (i % 3) * lu / 3, 0.83, v + (i < 3 ? -0.12 : 0.12), lu / 3 - 0.03, 0.23, [1, 2, 9, 4, 6, 10][i]);
        });
        geo(steel, new THREE.CylinderGeometry(0.28, 0.28, 0.45, 18), L + 0.4, 0.25, 1.95); coll(L, L + 0.7, 1.65, 2.25, 0.5);   // big rice cooker
        tableSet(1.4, 3.6, 3); counter(); keeper('#ef6c00');
        break;
      case 'trasua': { // bubble tea bar: menu board, cups, sealing machine, tables
        const menu = signMat('MENU  ·  TRÀ SỮA', '#6a1b9a');
        box(menu, w - 1.6, 0.9, 0.04, w / 2, 2.35, ROOM - 0.12);
        counter(pm('#f3e5f5', 0.4)); keeper('#8e24aa');
        for (let u = cu - cw / 2 + 0.25; u < cu + cw / 2 - 0.5; u += 0.18) geo(mats.glassCase, new THREE.CylinderGeometry(0.05, 0.04, 0.16, 10), u, 1.08, cv - 0.1);
        box(pm('#eceff1', 0.3, 0.5), 0.3, 0.42, 0.32, cu + cw / 2 - 0.3, 1.2, cv);
        for (const v of [1.4, 3.2]) tableSet(1.2, v, 2);
        geo(mats.plant, new THREE.SphereGeometry(0.3, 10, 8), R - 0.4, 0.35, 0.6);
        break;
      }
      case 'suaxe': {  // bicycle repair: tyres on the wall, a bike on the stand, tools, compressor
        for (let v = 1.0; v < ROOM - 2.4; v += 0.75) geo(dark, new THREE.TorusGeometry(0.3, 0.04, 8, 20), L + 0.06, 1.9, v, [0, Math.PI / 2, 0]);
        box(wood, 0.04, 1.0, 1.8, R - 0.02, 1.5, 2.0);
        for (let v = 1.3; v < 2.8; v += 0.25) box(steel, 0.03, 0.28, 0.05, R - 0.06, 1.5 + ((v * 7) % 1) * 0.3, v);
        const bu = w / 2, bv = 3.0;   // bike on its stand
        for (const dv of [-0.5, 0.5]) geo(dark, new THREE.TorusGeometry(0.33, 0.03, 8, 22), bu, 0.6, bv + dv, [0, Math.PI / 2, 0]);
        box(pm(S.color, 0.4, 0.5), 0.05, 0.05, 1.0, bu, 0.85, bv); box(pm(S.color, 0.4, 0.5), 0.05, 0.5, 0.05, bu, 0.62, bv - 0.1);
        box(dark, 0.1, 0.05, 0.26, bu, 1.05, bv + 0.25); box(steel, 0.5, 0.04, 0.04, bu, 1.08, bv - 0.48);
        coll(bu - 0.2, bu + 0.2, bv - 0.85, bv + 0.85, 1.1);
        geo(pm('#c62828', 0.4, 0.4), new THREE.CylinderGeometry(0.22, 0.22, 0.7, 14), R - 0.45, 0.45, ROOM - 2.9, [Math.PI / 2, 0, 0]);
        counter(); keeper('#455a64');
        break;
      }
      case 'thuoc':    // pharmacy: white shelves full of medicine boxes, green cross
        shelfWall(L, 0.8, ROOM - 2.6, 4, 'box', 'med'); shelfWall(R, 0.8, ROOM - 2.6, 4, 'box', 'med'); backShelf('box', 'med');
        box(pm('#2e7d32', 0.4, 0, { emissive: 0x2ecc71, emissiveIntensity: 0.9 }), 0.7, 0.2, 0.04, w / 2, 2.75, ROOM - 0.12);
        box(pm('#2e7d32', 0.4, 0, { emissive: 0x2ecc71, emissiveIntensity: 0.9 }), 0.2, 0.7, 0.04, w / 2, 2.75, ROOM - 0.12);
        glassCase(cu, cv, cw, (u, v, lu) => { for (let x = u - lu / 2 + 0.2; x < u + lu / 2 - 0.1; x += 0.22) packet('med', x, 0.88, v, 0.16, 0.1, 0.1, 'v-'); });
        keeper('#ffffff');
        break;
      case 'vpp': {    // stationery: notebook shelves, backpacks on the wall, pen display
        shelfWall(L, 0.8, ROOM - 2.6, 4, 'box', 'vpp');
        for (let v = 1.0; v < ROOM - 2.6; v += 0.7) { const c = prod(); box(c, 0.25, 0.42, 0.34, R - 0.18, 1.7, v); box(c, 0.08, 0.2, 0.26, R - 0.33, 1.6, v); }
        box(white, 0.7, 0.8, 1.2, w / 2, 0.4, 2.6); coll(w / 2 - 0.35, w / 2 + 0.35, 2.0, 3.2, 0.8);
        for (let v = 2.1; v < 3.1; v += 0.12) box(prod(), 0.5, 0.03, 0.08, w / 2, 0.82, v);
        counter(); keeper('#00838f');
        break;
      }
      case 'banhmi': { // bread cart with loaves, grill, tables
        const tu = L + 0.85, tv = 1.2;
        box(pm('#eceff1', 0.4, 0.3), 1.3, 0.85, 0.6, tu, 0.5, tv); box(mats.glassCase, 1.3, 0.55, 0.6, tu, 1.2, tv);
        for (let k = 0; k < 8; k++) geo(lit('#d4893a', 0.25), new THREE.CapsuleGeometry(0.06, 0.24, 4, 8), tu - 0.5 + (k % 4) * 0.33, 0.98 + Math.floor(k / 4) * 0.12, tv, [0, 0, Math.PI / 2]);
        for (const du of [-0.5, 0.5]) geo(dark, new THREE.CylinderGeometry(0.1, 0.1, 0.12, 12), tu + du, 0.08, tv + 0.3, [0, 0, Math.PI / 2]);
        coll(tu - 0.66, tu + 0.66, tv - 0.32, tv + 0.32, 1.5);
        tableSet(1.3, 3.3, 3); counter(); keeper('#f57c00');
        break;
      }
      case 'cattoc': { // barber: mirrors + barber chairs along a wall, waiting bench
        for (const v of [1.5, 3.3]) {
          box(pm('#cfe3ee', 0.05, 0.9), 0.04, 1.1, 0.9, L + 0.02, 1.55, v);
          box(dark, 0.42, 0.12, 0.45, L + 0.75, 0.55, v); box(dark, 0.42, 0.55, 0.1, L + 0.95, 0.85, v);
          box(pm('#b71c1c', 0.5), 0.44, 0.08, 0.47, L + 0.75, 0.62, v);
          geo(steel, new THREE.CylinderGeometry(0.06, 0.2, 0.5, 12), L + 0.75, 0.25, v);
          box(white, 0.3, 0.05, 0.8, L + 0.2, 0.95, v);
          seat(L + 0.75, v, L, v, 0.62, 'Ngồi ghế cắt tóc');
          coll(L, L + 0.35, v - 0.45, v + 0.45, 1.0);
        }
        box(wood, 0.45, 0.45, 1.6, R - 0.3, 0.23, 2.4);
        for (const v of [1.9, 2.9]) seat(R - 0.3, v, L, v, 0.46, 'Ngồi ghế chờ');
        box(white, 0.6, 0.8, 0.5, R - 0.4, 0.4, ROOM - 2.8); geo(white, new THREE.SphereGeometry(0.22, 12, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), R - 0.4, 1.0, ROOM - 2.8);
        coll(R - 0.7, R, ROOM - 3.05, ROOM - 2.55, 1.0);
        counter(); keeper('#37474f');
        break;
      }
      case 'pho': {    // pho: huge broth pot on the stove, noodle basket, tables
        const pu = R - 0.65, pv = 1.0;
        box(dark, 1.0, 0.55, 0.7, pu, 0.28, pv);
        geo(steel, new THREE.CylinderGeometry(0.36, 0.33, 0.6, 20), pu - 0.15, 0.86, pv);
        geo(pm('#c9822b', 0.3), new THREE.CircleGeometry(0.34, 20), pu - 0.15, 1.15, pv, [-Math.PI / 2, 0, 0]);
        geo(pm('#f5f0e1', 0.8), new THREE.CylinderGeometry(0.18, 0.14, 0.18, 12), pu + 0.32, 0.65, pv);
        coll(pu - 0.55, pu + 0.55, pv - 0.4, pv + 0.4, 1.2);
        tableSet(1.3, 2.4, 4); counter(); keeper('#c62828');
        break;
      }
      case 'dienthoai': // phone shop: glass cases with phones, posters, laptop
        for (const [u, v] of [[L + 0.35, 2.2], [R - 0.35, 2.2]]) {
          box(white, 0.6, 0.85, 2.4, u, 0.43, v); box(mats.glassCase, 0.6, 0.3, 2.4, u, 1.0, v);
          for (let vv = v - 1.0; vv <= v + 1.0; vv += 0.25) box(dark, 0.12, 0.02, 0.07, u, 0.87, vv);
          coll(u - 0.3, u + 0.3, v - 1.2, v + 1.2, 1.15);
        }
        for (const v of [1.2, 3.2]) box(lit(v < 2 ? '#1e88e5' : '#e53935', 0.4), 0.02, 1.0, 0.7, R - 0.02, 2.1, v);
        counter(); keeper('#212121');
        box(dark, 0.36, 0.02, 0.25, cu + 0.4, 1.01, cv); box(dark, 0.36, 0.24, 0.02, cu + 0.4, 1.13, cv + 0.12);
        break;
      case 'nhasach':  // bookshop: tall bookcases on both walls and an island, reading table
        shelfWall(L, 0.6, ROOM - 2.5, 4, 'book'); shelfWall(R, 0.6, ROOM - 2.5, 4, 'book');
        box(wood, 0.6, 1.3, 1.8, w / 2, 0.65, 2.3); coll(w / 2 - 0.3, w / 2 + 0.3, 1.4, 3.2, 1.3);
        for (const s of [-1, 1]) for (let k = 0; k < 2; k++) for (let v = 1.5; v < 3.1; v += 0.07) box(prod(), 0.05, 0.26, 0.22, w / 2 + s * 0.2, 0.35 + k * 0.5, v);
        backShelf('book'); counter(); keeper('#5d4037');
        break;
      default: counter(); keeper();
    }
    // talk to the shopkeeper: stand in front of the counter
    const [ix, iz] = P(cu, cv - 0.55);
    this.addInteract({ type: 'shop', shop: S.id, pos: new V3(ix, 0, iz), label: `${S.sign.charAt(0) + S.sign.slice(1).toLowerCase()} – ${S.desc}` });
  }

  // ---------------------------------------------------------------- the street outside: Vietnamese tube houses (nhà ống)
  buildTown(r) {
    const M = this.M, b = this.b;
    const mats = new Map();
    const pm = (hex, rough = 0.85, metal = 0, extra = {}) => {
      const k = hex + rough + metal + JSON.stringify(extra);
      if (!mats.has(k)) mats.set(k, new THREE.MeshStandardMaterial({ color: hex, roughness: rough, metalness: metal, ...extra }));
      return mats.get(k);
    };
    const FACADE = ['#f3d27a', '#f6e7c1', '#cfe6d3', '#f4c7c3', '#cfe0f1', '#fbfaf5', '#e9b872', '#d9e8a6', '#f7dfa8', '#e8d5f0'];
    const side = pm('#b8b2a6'), glass = pm('#2b3a48', 0.12, 0.6), frame = pm('#f4f4f2', 0.5), rail = pm('#3d4246', 0.4, 0.7);
    const slab = pm('#d7d3cb'), shop = pm('#2c2620', 0.9, 0, { emissive: 0x3a2a12, emissiveIntensity: 0.6 }), shutter = pm('#9aa1a8', 0.5, 0.6);
    const tileRoof = pm('#a8482c', 0.8), inox = pm('#d9dde2', 0.25, 0.9), solar = pm('#1d2b4a', 0.2, 0.5), acMat = pm('#eef0f0', 0.6), plant = pm('#3f8a3a', 0.9);
    const signMat = (t, c) => {
      const cv = document.createElement('canvas'); cv.width = 512; cv.height = 112; const g = cv.getContext('2d');
      g.fillStyle = c; g.fillRect(0, 0, 512, 112); g.strokeStyle = '#ffd54f'; g.lineWidth = 6; g.strokeRect(5, 5, 502, 102);
      g.fillStyle = '#fff'; g.font = 'bold 54px "Segoe UI", Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 256, 60, 480);
      const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
      return new THREE.MeshStandardMaterial({ map: tx, roughness: 0.6 });
    };
    const gateMat = pm('#3b3f44', 0.45, 0.7), doorMat = pm('#7b4a2a', 0.7), plateMat = pm('#1e5bb8', 0.5);
    const stoolMat = pm('#1e88e5', 0.6), tableMat = pm('#e53935', 0.6), glassCase = pm('#cfe8f5', 0.1, 0.2, { transparent: true, opacity: 0.55 });
    const FOOD_SHOPS = new Set(['com', 'trasua', 'banhmi', 'pho', 'taphoa']);
    let shopIdx = 0, houseNo = 1, plot = 0;    const FH = 3.3, G = 3.8, ROOM = 7;   // floor height, ground floor height, shop room depth
    /**
     * One tube house. (ox, oz) = facade corner, ux/uz = frontage direction, vx/vz = into the house.
     */
    const house = (ox, oz, ux, uz, w, d, floors, asShop = false) => {
      const vx = -uz * sgn, vz = ux * sgn, ry = Math.atan2(-uz, ux);
      const P = (u, v) => [ox + ux * u + vx * v, oz + uz * u + vz * v];
      const potted = (u, y, v, k) => {   // terracotta pot with a small bush
        const [x, z] = P(u, v); b.geo(this.M.orange, new THREE.CylinderGeometry(0.17 * k, 0.12 * k, 0.26 * k, 14), [x, y + 0.13 * k, z]); b.geo(this.M.orange, new THREE.CylinderGeometry(0.19 * k, 0.185 * k, 0.05 * k, 14), [x, y + 0.26 * k, z]);
        for (let i = 0; i < 7; i++) { const a = i * 2.4; this.leafCards.push({ p: [x + Math.cos(a) * 0.1 * k, y + (0.36 + (i % 3) * 0.13) * k, z + Math.sin(a) * 0.1 * k], r: [a * 1.7, a, a * 0.6], s: 0.46 * k, hue: [0.29 + (i % 2) * 0.03, 0.5, 0.33] }); }
      };
      const box = (mat, du, h, dv, u, y, v, tile = 1) => { const [x, z] = P(u, v); b.box(mat, du, h, dv, x, y, z, { ry, tile }); };
      const obb = (u0, u1, v0, v1, y0, y1) => { const [x, z] = P((u0 + u1) / 2, (v0 + v1) / 2); this.coll.add(x, z, Math.abs(u1 - u0) / 2, Math.abs(v1 - v0) / 2, ux, uz, y0, y1); };
      const H = G + (floors - 1) * FH, fac = pm(FACADE[Math.floor(r() * FACADE.length)], 0.9);
      const shopDef = asShop ? SHOPS[shopIdx++] : null;
      // only some homes are open to visit, scattered along the street; the others are ordinary closed houses
      const closed = !shopDef && (plot++ * 7 + 3) % 5 !== 0 && plot % 11 !== 6;
      if (closed) {
        box(side, w, H, d, w / 2, H / 2, d / 2 + 0.05, 3); box(fac, w, H, 0.12, w / 2, H / 2, 0, 2);
        box(frame, 1.24, 2.42, 0.05, 1.0, 1.21, -0.065); box(doorMat, 1.1, 2.3, 0.06, 1.0, 1.15, -0.08);
        const gw = w - 2.5, gm = 1.9 + gw / 2; box(frame, gw + 0.14, 1.64, 0.05, gm, 1.8, -0.065); box(glass, gw, 1.5, 0.06, gm, 1.8, -0.075);
        for (let u = 1.96; u < 1.9 + gw; u += 0.16) box(gateMat, 0.02, 1.5, 0.02, u, 1.8, -0.12);
        box(plateMat, 0.36, 0.24, 0.03, 0.3, 2.75, -0.08); if (r() < 0.5) potted(w - 0.4, 0, -0.35, 1.1);
        obb(0, w, 0, d, 0, H);
      } else if (shopDef) {
        // the ground floor is a real room you walk into; the upper floors sit on top of it
        box(side, w, H - G, d, w / 2, G + (H - G) / 2, d / 2 + 0.05, 3);
        box(side, w, G, d - ROOM, w / 2, G / 2, ROOM + (d - ROOM) / 2 + 0.05, 3);
        box(fac, w, H - (G - 1.0), 0.12, w / 2, G - 1.0 + (H - G + 1.0) / 2, 0, 2);
        for (const u of [0.17, w - 0.17]) box(fac, 0.34, G - 1.0, 0.16, u, (G - 1.0) / 2, 0, 1);
        this.shopInterior(shopDef, { w, P, box, ry, pm, signMat, FOOD: FOOD_SHOPS.has(shopDef.id), mats: { shutter, tableMat, stoolMat, glassCase, inox, plant, rail } });
      } else {
        // a family home you can walk into: hollow front room, upper floors on top, kitchen wing behind
        const [D0, D1] = HOME_DOOR;
        box(side, w, H - 3.35, d, w / 2, 3.35 + (H - 3.35) / 2, d / 2 + 0.05, 3);
        box(side, w, 3.35, d - HOME_ROOM, w / 2, 1.675, HOME_ROOM + (d - HOME_ROOM) / 2 + 0.05, 3);
        for (const u of [0.06, w - 0.06]) box(side, 0.12, 3.35, HOME_ROOM, u, 1.675, HOME_ROOM / 2 + 0.05, 3);
        box(fac, w, H - (G - 1.0), 0.12, w / 2, G - 1.0 + (H - G + 1.0) / 2, 0, 2);
        box(fac, D0, G - 1.0, 0.14, D0 / 2, (G - 1.0) / 2, 0, 1); box(fac, 0.25, G - 1.0, 0.14, w - 0.125, (G - 1.0) / 2, 0, 1);
        box(frame, 0.07, G - 1.0, 0.16, D1 + 0.035, (G - 1.0) / 2, 0, 1); box(frame, D1 - D0, 0.07, 0.16, (D0 + D1) / 2, G - 1.035, 0, 1);
        box(slab, D1 - D0 + 0.3, 0.05, 0.5, (D0 + D1) / 2, HOME_FLOOR + 0.015, -0.2);
      }
      if (!shopDef && !closed) {
        (this.homeFronts ||= []).push({ w, P, ry });
        (this.homes ||= []).push(furnishHome(this, this.homes?.length || 0, { w, P, ry }));
        // beside the open doorway: a window above a low wall, the iron gate slid in front of it, the house number
        const g0 = HOME_DOOR[1] + 0.07, gw = w - 0.25 - g0, gm = g0 + gw / 2;
        box(fac, gw, 0.95, 0.1, gm, 0.475, 0, 1); box(doorMat, gw, 0.1, 0.14, gm, 0.97, -0.01); box(doorMat, gw, 0.1, 0.12, gm, G - 1.05, -0.01);
        box(glass, gw, G - 2.1, 0.04, gm, 1.0 + (G - 2.1) / 2, 0.01); for (const k of [0, 1 / 3, 2 / 3, 1]) box(doorMat, 0.06, G - 2.0, 0.1, g0 + 0.03 + (gw - 0.06) * k, 1.0 + (G - 2.0) / 2, -0.01);
        for (let u = g0 + 0.08; u < w - 0.28; u += 0.13) box(gateMat, 0.02, 2.2, 0.02, u, 1.28, -0.13);
        for (const y of [0.2, 1.28, 2.36]) box(gateMat, gw, 0.04, 0.04, gm, y, -0.13);
        box(gateMat, w - 0.4, 0.05, 0.08, w / 2, 2.43, -0.13);
        box(plateMat, 0.36, 0.24, 0.03, w - 0.35, 2.75, -0.08);
        if (r() < 0.6) potted(0.3, 0, -0.35, 1.15);
        houseNo++;
      }
      // upper floors
      for (let k = 1; k < floors; k++) {
        const y0 = G + (k - 1) * FH, balcony = r() < 0.7;
        box(slab, w, 0.16, balcony ? 1.2 : 0.3, w / 2, y0, balcony ? -0.6 : -0.15);
        box(frame, w - 1.0, 2.35, 0.06, w / 2, y0 + 1.3, -0.05);
        box(glass, w - 1.25, 2.15, 0.07, w / 2, y0 + 1.3, -0.07);
        box(frame, 0.06, 2.15, 0.08, w / 2, y0 + 1.3, -0.08);
        if (balcony) {
          box(rail, w, 0.05, 0.05, w / 2, y0 + 1.05, -1.17); box(rail, w, 0.04, 0.04, w / 2, y0 + 0.5, -1.17);
          for (let u = 0.1; u < w; u += w / Math.max(3, Math.round(w / 0.8))) box(rail, 0.03, 0.9, 0.03, u, y0 + 0.6, -1.17);
          if (r() < 0.6) for (let i = 0; i < 2; i++) potted(0.5 + i * (w - 1), y0 + 0.08, -0.9, 0.95);
        }
        if (r() < 0.5) box(acMat, 0.75, 0.5, 0.3, w - 0.55, y0 + 2.3, balcony ? -0.35 : -0.3);
      }
      // roof: flat with water tank + solar heater, or a tiled pitched front
      if (r() < 0.45) {
        const [x, z] = P(w / 2, 1.3); b.box(tileRoof, w + 0.3, 0.14, 3.2, x, H + 0.75, z, { ry, rx: 0.5, tile: 1 });
        const [x2, z2] = P(w / 2, 4.1); b.box(tileRoof, w + 0.3, 0.14, 3.2, x2, H + 0.75, z2, { ry, rx: -0.5, tile: 1 });
      } else {
        box(fac, w, 0.9, 0.12, w / 2, H + 0.45, 0);
        const [tx, tz] = P(w * 0.35, d * 0.5); b.geo(inox, new THREE.CylinderGeometry(0.55, 0.55, 1.4, 14), [tx, H + 1.3, tz], [0, ry, Math.PI / 2]);
        for (const dx of [-0.4, 0.4]) b.box(rail, 0.06, 0.6, 0.06, tx + dx, H + 0.3, tz);
        if (r() < 0.7) { const [sx, sz] = P(w * 0.7, d * 0.4); b.box(solar, 1.2, 0.05, 1.6, sx, H + 0.9, sz, { ry, rx: -0.5 }); }
      }
      if (!shopDef && !closed) {
        const solid = obb;
        solid(0, 0.15, -0.07, HOME_ROOM, 0, 3.3); solid(w - 0.15, w, -0.07, HOME_ROOM, 0, 3.3);
        solid(0, HOME_DOOR[0], -0.07, 0.07, 0, 3.3); solid(HOME_DOOR[1], w, -0.16, 0.12, 0, 3.3); solid(0, w, HOME_ROOM - 0.05, d, 0, 3.3);
        solid(0, w, 0, d, 3.25, H); solid(HOME_DOOR[0], HOME_DOOR[1], -0.06, 0.06, G - 1.0, 3.3);
      }
      if (shopDef) obb(0, w, ROOM, d, 0, H);
      if (shopDef) obb(0, w, ROOM, d, G - 0.4, H);   // (upper floors – unreachable anyway)
    };
    const sgn = -1;   // houses extend away from the street
    // east side of the east road: facades face west (toward the school)
    // the 12 shops stand together right across the road from the school gate (z ≈ -28 … 45)
    for (let z = -70; z < 64;) {       // (the row ends where ĐT416 turns away to the south-west)
      let w = 4.5 + Math.floor(r() * 3) * 0.5 + r() * 1.2;
      const isShop = z >= -28 && shopIdx < SHOPS.length;
      if (isShop) w = Math.max(w, 5.8);   // shops are wide enough to walk around inside
      house(...front(95.1, z), FRONT.dx, FRONT.dz, w, 12 + r() * 5, 2 + Math.floor(r() * 4), isShop); z += w;
    }
    // north side of the north road: facades face south
    b.box(M.concrete, 407, 0.183, 3, -96.5, 0.0915, -85.5, { tile: 2 });
    for (let x = -300; x < 98;) { const w = 4 + Math.floor(r() * 3) * 0.5 + r() * 1.5; house(x, -87.1, 1, 0, w, 12 + r() * 5, 2 + Math.floor(r() * 4)); x += w; }
    // a few taller apartment blocks behind (skyline)
    const tower = (cx, cz, wx, wz, floors) => {
      const H = floors * 3.1, c = pm(FACADE[Math.floor(r() * FACADE.length)], 0.9);
      b.box(c, wx, H, wz, cx, H / 2, cz, { tile: 4 });
      for (let f = 0; f < floors; f++) for (const [nx, nz, len, ax] of [[0, -1, wx, 'x'], [-1, 0, wz, 'z'], [0, 1, wx, 'x'], [1, 0, wz, 'z']]) {
        const y = f * 3.1 + 1.7;
        if (ax === 'x') b.box(glass, len - 1.2, 1.5, 0.08, cx, y, cz + nz * (wz / 2 + 0.03));
        else b.box(glass, 0.08, 1.5, len - 1.2, cx + nx * (wx / 2 + 0.03), y, cz);
      }
      b.box(slab, wx + 0.3, 0.4, wz + 0.3, cx, H + 0.2, cz);
      this.coll.aabb(cx - wx / 2, cx + wx / 2, cz - wz / 2, cz + wz / 2, 0, H);
    };
    for (let i = 0; i < 6; i++) tower(...front(128 + r() * 10, -40 + i * 40 + r() * 8), 16, 12, 6 + Math.floor(r() * 5));
    for (let i = 0; i < 7; i++) tower(-260 + i * 48 + r() * 8, -118 - r() * 6, 14, 16, 6 + Math.floor(r() * 5));
  }
  // ---------------------------------------------------------------- Khối 4 + rotunda
  buildBlock4() {
    const res = buildWing(this, {
      name: 'Khối 4', path: B4.path, D: B4.D, cw: B4.cw, s: 1, floors: 4, tallBack: true,
      bays: (i, L) => fill(L, [{ len: 3.6, type: 'stair' }, { len: 3.6, type: 'wc' }], [{ len: 3.6, type: 'wc' }, { len: 3.6, type: 'stair' }]),
      room: (k, b) => {
        if (b.type === 'stair') return { type: 'stair' };
        if (b.type === 'wc') return { type: 'wc', label: 'WC', sub: b.index < 3 ? 'Nam' : 'Nữ' };
        return B4_ROOMS[k][b.roomIndex];
      },
      openEdge: (k, b) => b.index === 3,
    });
    this.mapShapes.push({ kind: 'building', pts: res.outline, label: 'Khối 4', sub: 'Hiệu bộ' });
    // tall glass bands + vertical fins on the west (back) facade, as in the rear render
    const f = res.segs[0].fv;
    for (let u = 1; u < 42; u += 1.2) {
      const [x, z] = f.p(u, B4.D + 0.25);
      this.b.box(this.M.white, 0.12, floorY(4) + 0.6, 0.4, x, (floorY(4) + 0.6) / 2, z, { ry: f.ry, tile: 2 });
      this.coll.frameBox(f, u - 0.08, u + 0.08, B4.D + 0.03, B4.D + 0.47, 0, floorY(4) + 0.6);
    }
    // amphitheatre / stepped garden behind (west) facing the pitch
    const amph = new Frame(-11, 0, 0, 1, 1); // u = z, v = west
    for (let i = 0; i < 6; i++) {
      const v0 = 1.5 + i * 1.3, h = 0.3 + (5 - i) * 0.4;
      this.b.box(this.M.concrete, 1.3, h, 26, -11 - v0 - 0.65, h / 2, 0, { tile: 1.5 });
      this.b.box(this.M.grass, 0.6, 0.03, 26, -11 - v0 - 0.95, h + 0.015, 0, { tile: 2 });
      this.fl.poly([[-11 - v0, -13], [-11 - v0, 13], [-11 - v0 - 1.3, 13], [-11 - v0 - 1.3, -13]], h);
      this.stepBlock(-11 - v0 - 1.3, -11 - v0, -13, 13, 0, h);
      for (let z = -11.5; z <= 11.5; z += 1.5) this.seatAt(-11 - v0 - 0.45, h, z, Math.PI / 2, 0.02, 'Ngồi bậc thang');
    }
    void amph;
    for (const z of [-14, 14]) this.b.box(this.M.stone, 9, 2.6, 0.5, -16.4, 1.3, z, { tile: 1 }), this.coll.aabb(-20.9, -11.9, z - 0.25, z + 0.25, 0, 2.6);
    this.places.push({ name: 'Vườn bậc thang', x: -14, z: 0, yaw: -Math.PI / 2 });
  }

  buildRotunda() {
    const { cx, cz, R, xCut } = ROT, M = this.M, b = this.b;
    const th0 = Math.acos((xCut - cx) / R);
    const arc = (r, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + Math.cos(a) * r, cz + Math.sin(a) * r]; });
    const poly = arc(R, -th0, th0, 48);
    for (let k = 0; k <= 4; k++) this.slab(poly, k, { roof: k === 4, mat: k === 1 ? M.wood : null });
    // facade: glass curtain wall with white spandrels, entrance to the east
    const segs = arc(R - 0.1, -th0, th0, 48);
    for (let k = 0; k < 4; k++) {
      const y = floorY(k), top = floorY(k + 1) - SLAB;
      for (let i = 0; i < segs.length - 1; i++) {
        const P = segs[i], Q = segs[i + 1], am = -th0 + (2 * th0) * (i + 0.5) / 48;
        if (k === 0 && Math.abs(am) < 0.2) { this.b.span(M.frame, P, Q, top - 0.4, top, 0.12); continue; } // entrance
        const spand = k === 0 ? 0.15 : 0.9;
        b.span(M.white, P, Q, y, y + spand, 0.2, { tile: 2 });
        b.span(M.curtain, P, Q, y + spand, top, 0.03, { tile: 0 });
        b.box(M.frame, 0.06, top - y - spand, 0.12, P[0], (y + spand + top) / 2, P[1]);
        this.coll.seg(P, Q, 0.25, y, top);
        const n = [Math.cos(am), Math.sin(am)];
        const [mx, mz] = [(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2], L = Math.hypot(Q[0] - P[0], Q[1] - P[1]);
        this.sunWindows.push({ c: [mx, (y + spand + top) / 2, mz], u: [(Q[0] - P[0]) / L, (Q[1] - P[1]) / L], hw: L / 2, hh: (top - y - spand) / 2, n, depth: 12, base: y });
      }
      // edge band at each slab (white horizontal stripes)
      const band = arc(R + 0.15, -th0, th0, 48);
      if (k > 0) for (let i = 0; i < band.length - 1; i++) b.span(M.white, band[i], band[i + 1], floorY(k) - SLAB - 0.05, floorY(k) + 0.1, 0.3, { tile: 2 });
    }
    // roof parapet
    const rp = arc(R - 0.05, -th0, th0, 48);
    for (let i = 0; i < rp.length - 1; i++) this.parapet(rp[i], rp[i + 1], floorY(4), 1.3);
    // orange vertical fins (east half) — signature element of the front facade
    for (let a = -1.75; a <= 1.75; a += 0.055) {
      const r1 = R + 0.75, x = cx + Math.cos(a) * r1, z = cz + Math.sin(a) * r1;
      const y0 = floorY(1) - 0.6, y1 = floorY(4) + 1.3;
      b.box(M.orange, 0.11, y1 - y0, 0.85, x, (y0 + y1) / 2, z, { ry: -a + Math.PI / 2, tile: 1 });
    }
    for (const yy of [floorY(1) - 0.6, floorY(4) + 1.25]) {
      const ring = arc(R + 0.75, -1.78, 1.78, 40);
      for (let i = 0; i < ring.length - 1; i++) b.span(M.orange, ring[i], ring[i + 1], yy - 0.06, yy + 0.06, 0.9, { tile: 1 });
    }
    // red school name around the top
    const signTex = T.letterSignTexture('TRƯỜNG THPT TÙNG THIỆN');
    const sg = new THREE.CylinderGeometry(R + 1.3, R + 1.3, 1.9, 64, 1, true, Math.PI / 2 - 0.95, 1.9);
    const sign = new THREE.Mesh(sg, new THREE.MeshStandardMaterial({ map: signTex, transparent: true, alphaTest: 0.4, roughness: 0.5, side: THREE.FrontSide }));
    sign.position.set(cx, floorY(4) + 2.55, cz);
    this.root.add(sign);
    for (let a = -0.9; a <= 0.95; a += 0.3) b.box(M.steel, 0.06, 1.3, 0.06, cx + Math.cos(a) * (R + 1.2), floorY(4) + 1.9, cz + Math.sin(a) * (R + 1.2));
    // entrance canopy + steps
    b.box(M.white, 3.4, 0.25, 6.5, cx + R + 1.6, floorY(1) - 0.5, cz, { tile: 2 });
    for (const dz of [-3, 3]) this.column([cx + R + 3.0, cz + dz], 0, floorY(1) - 0.6, 0.3);
    b.box(M.stair, 3, 0.15, 7, cx + R + 1.6, 0.075, cz, { tile: 1 });
    this.fl.poly([[cx + R - 0.2, cz - 3.5], [cx + R + 3.1, cz - 3.5], [cx + R + 3.1, cz + 3.5], [cx + R - 0.2, cz + 3.5]], 0.15);
    // central round column
    b.geo(M.white, new THREE.CylinderGeometry(0.45, 0.45, floorY(4), 20), [cx - 2, floorY(4) / 2, cz]);
    this.coll.add(cx - 2, cz, 0.45, 0.45, 1, 0, 0, floorY(4));
    // interiors -------------------------------------------------
    const F = new Frame(cx, cz, -1, 0, 1); // u toward the corridor (west), v toward north
    // ground floor lobby
    let y = floorY(0);
    const hb = new Frame(cx + 3.2, cz, 1, 0, 1);
    b.box(M.woodDark, 0.25, 2.7, 4.4, cx + 3.2, y + 1.35, cz, { tile: 1 });
    this.plane(M.honor, 4.2, 2.6, hb, 0.13, 0, y + 1.5, 1, 0);
    this.plane(M.honor, 4.2, 2.6, hb, -0.13, 0, y + 1.5, -1, 0);
    this.coll.aabb(cx + 3.05, cx + 3.35, cz - 2.2, cz + 2.2, y, y + 2.7);
    this.addInteract({ type: 'honor', pos: new V3(cx + 4.4, y, cz), label: 'Xem Bảng vàng thành tích' });
    this.addInteract({ type: 'map', pos: new V3(cx + 2.0, y, cz), label: 'Xem bản đồ trường' });
    b.box(M.woodDark, 0.7, 1.05, 3.2, cx - 5.5, y + 0.52, cz + 4, { tile: 1 }); // reception desk
    this.coll.aabb(cx - 5.85, cx - 5.15, cz + 2.4, cz + 5.6, y, y + 1.1);
    for (const [px, pz, yaw] of [[cx + 1, cz - 5.5, 0], [cx + 1, cz + 5.5, Math.PI]]) {
      this.inst.place('sofa', px, y, pz, yaw);
      for (const dx of [-0.6, 0, 0.6]) { const [ox, oz] = rotY(dx, 0.05, yaw); this.seatAt(px + ox, y, pz + oz, yaw, 0.44); }
    }
    for (const [px, pz] of [[cx + 7.5, cz - 4], [cx + 7.5, cz + 4], [cx - 4, cz - 6.5], [cx - 4, cz + 6.5]]) this.inst.place('pot', px, y, pz, 0);
    this.addLabel('Sảnh chính', 'Khối 4 – Hiệu bộ', cx - 6.5, y + 2.6, cz - 4.2, Math.PI / 2, 1.3, 0.4);
    this.places.push({ name: 'Sảnh chính', x: cx + 6, z: cz + 1.5, yaw: Math.PI / 2 });
    // floor 1: hội trường (assembly hall)
    y = floorY(1);
    b.box(M.wood, 2.4, 0.4, 9, cx + 6.2, y + 0.2, cz, { tile: 1 });
    this.fl.poly([[cx + 5, cz - 4.5], [cx + 8, cz - 4.5], [cx + 8, cz + 4.5], [cx + 5, cz + 4.5]], y + 0.4);
    const hf = new Frame(cx + 6.8, cz, -1, 0, 1);
    this.screenAt('hall', hf, -0.2, 0, y + 2.1, 'Hội trường');
    for (let i = 0; i < 6; i++) for (let j = -4; j <= 4; j++) {
      const px = cx + 3.2 - i * 1.1, pz = cz + j * 0.62;
      if (Math.hypot(px - cx, pz - cz) > R - 1.2 || Math.abs(j) < 1 && i < 1) continue;
      if (Math.hypot(px - (cx - 2), pz - cz) < 0.9) continue;
      this.inst.place('hallChair', px, y, pz, -Math.PI / 2);
      this.seatAt(px, y, pz, -Math.PI / 2, 0.46);
    }
    this.addLabel('Hội trường', 'Sinh hoạt – sự kiện', cx - 6.5, y + 2.6, cz - 4.2, Math.PI / 2, 1.3, 0.4);
    // floor 2: phòng truyền thống
    y = floorY(2);
    for (let a = -2.2; a <= 2.2; a += 0.55) this.inst.place('case', cx + Math.cos(a) * 6.3, y, cz + Math.sin(a) * 6.3, -a - Math.PI / 2);
    for (let a = -2.2; a <= 2.2; a += 0.55) this.coll.add(cx + Math.cos(a) * 6.3, cz + Math.sin(a) * 6.3, 0.7, 0.35, -Math.sin(a), Math.cos(a), y, y + 1.6);
    b.box(M.woodDark, 0.25, 2.7, 4.4, cx + 2.6, y + 1.35, cz, { tile: 1 });
    this.plane(M.honor, 4.2, 2.6, new Frame(cx + 2.6, cz, 1, 0, 1), 0.13, 0, y + 1.5, 1, 0);
    this.plane(M.flag, 1.8, 1.2, new Frame(cx + 2.6, cz, 1, 0, 1), -0.13, 0, y + 1.8, -1, 0);
    this.coll.aabb(cx + 2.45, cx + 2.75, cz - 2.2, cz + 2.2, y, y + 2.7);
    this.addInteract({ type: 'honor', pos: new V3(cx + 3.8, y, cz), label: 'Xem Bảng vàng thành tích' });
    this.addLabel('Phòng truyền thống', 'Lịch sử nhà trường', cx - 6.5, y + 2.6, cz - 4.2, Math.PI / 2, 1.3, 0.4);
    // floor 3: STEM / sáng tạo
    y = floorY(3);
    const sf = new Frame(cx + 7.5, cz, -1, 0, 1);
    this.screenAt('class', sf, 0, 0, y + 1.6, 'Phòng sáng tạo');
    for (const [px, pz] of [[cx + 3, cz - 3.2], [cx + 3, cz + 3.2], [cx - 0.5, cz - 4.6], [cx - 0.5, cz + 4.6], [cx + 4.5, cz]]) {
      this.inst.place('roundTable', px, y, pz, 0);
      this.coll.add(px, pz, 0.75, 0.75, 1, 0, y, y + 0.8);
      for (let a = 0; a < TAU; a += TAU / 4) {
        const sx = px + Math.cos(a) * 1.15, sz = pz + Math.sin(a) * 1.15, yaw = Math.atan2(Math.cos(a), Math.sin(a));
        this.inst.place('chair', sx, y, sz, yaw);
        this.seatAt(sx, y, sz, yaw, 0.46);
      }
    }
    this.addLabel('Phòng Sáng tạo', 'Khoa học – Công nghệ', cx - 6.5, y + 2.6, cz - 4.2, Math.PI / 2, 1.3, 0.4);
    for (let k = 0; k < 4; k++) {
      for (const [a, r] of [[0, 4], [2.2, 5], [-2.2, 5], [1, 7], [-1, 7]]) this.b.box(M.tube, 1.2, 0.05, 0.05, cx + Math.cos(a) * r, floorY(k + 1) - SLAB - 0.05, cz + Math.sin(a) * r, { tile: 0 });
      this.interiorLightSpots.push(new V3(cx, floorY(k + 1) - 0.9, cz));
    }
    void F;
    this.mapShapes.push({ kind: 'building', pts: poly, label: 'Sảnh', sub: 'Hội trường', color: '#f08a3c' });
  }

  // ---------------------------------------------------------------- classroom wings 5 (north) and 3 (south)
  wingRooms(grades, k, b, special) {
    if (b.type === 'stair') return { type: 'stair' };
    if (b.type === 'wc') return { type: 'wc', label: 'WC', sub: k % 2 ? 'Nữ' : 'Nam' };
    if (special && special[k]) return special[k][b.roomIndex];
    const g = grades[k];
    return { type: 'class', label: `${g.grade}A${g.start + b.roomIndex}`, sub: `Lớp ${g.grade}A${g.start + b.roomIndex}` };
  }
  wingSpec(name, path, s, grades, special) {
    return {
      name, path, D: 10, cw: 2.4, s, floors: 4, solar: true, capEnd: 'round',
      bays: (i, L) => i === 0 ? fill(L, [{ len: 3.6, type: 'stair' }]) : i === path.length - 2 ? fill(L, [], [{ len: 3.6, type: 'wc' }, { len: 3.6, type: 'stair' }]) : fill(L),
      room: (k, b) => this.wingRooms(grades, k, b, special),
      louvers: (b, k) => b.index >= 7 && k >= 1,
    };
  }
  buildWingN() {
    const res = buildWing(this, this.wingSpec('Khối 5', NORTH, -1, [{ grade: 10, start: 1 }, { grade: 10, start: 7 }, { grade: 11, start: 1 }, { grade: 11, start: 7 }]));
    this.mapShapes.push({ kind: 'building', pts: res.outline, label: 'Khối 5', sub: 'Lớp 10 – 11' });
    const f = res.segs[1].fv;
    const [x, z] = f.p(4, 1.2);
    this.places.push({ name: 'Khối 5 (lớp 10–11)', x, z, yaw: f.yaw(1, 0) });
  }
  buildWingS() {
    const special = { 2: [
      { type: 'lab', lab: 'phys', label: 'Vật lý 2', sub: 'Phòng bộ môn' }, { type: 'lab', lab: 'chem', label: 'Hóa học 2', sub: 'Phòng bộ môn' },
      { type: 'lab', lab: 'bio', label: 'Sinh học 2', sub: 'Phòng bộ môn' }, { type: 'it', label: 'Tin học 3', sub: 'Phòng bộ môn' },
      { type: 'lang', label: 'Ngoại ngữ 2', sub: 'Phòng bộ môn' }, { type: 'art', label: 'Mỹ thuật 2', sub: 'Phòng bộ môn' }] };
    const res = buildWing(this, this.wingSpec('Khối 3', SOUTH, 1, [{ grade: 12, start: 1 }, { grade: 12, start: 7 }, null, { grade: 11, start: 13 }], special));
    this.mapShapes.push({ kind: 'building', pts: res.outline, label: 'Khối 3', sub: 'Lớp 12 + bộ môn' });
    const f = res.segs[1].fv;
    const [x, z] = f.p(4, 1.2);
    this.places.push({ name: 'Khối 3 (lớp 12)', x, z, yaw: f.yaw(1, 0) });
  }

  // ---------------------------------------------------------------- Khối 2: library + subject rooms
  buildBlock2() {
    const res = buildWing(this, {
      name: 'Khối 2', path: B2, D: 10, cw: 2.4, s: 1, floors: 4, backFins: true, capStart: 'round',
      bays: (i, L) => fill(L, [{ len: 3.6, type: 'stair' }], [{ len: 3.6, type: 'wc' }, { len: 3.6, type: 'stair' }]),
      room: (k, b) => b.type === 'stair' ? { type: 'stair' } : b.type === 'wc' ? { type: 'wc', label: 'WC', sub: k % 2 ? 'Nữ' : 'Nam' } : B2_ROOMS[k][b.roomIndex],
      louvers: () => false,
    });
    // brown wood cladding panels on the corridor side, like the render
    const f = res.segs[0].fv, L = res.segs[0].L;
    for (let k = 1; k < 4; k++) for (let u = 0.3; u < L; u += 7.4) {
      const [x, z] = f.p(u + 1.5, -0.2);
      this.b.box(this.M.brown, 3, 1.05, 0.1, x, floorY(k) + 0.525, z, { ry: f.ry, tile: 1 });
    }
    this.mapShapes.push({ kind: 'building', pts: res.outline, label: 'Khối 2', sub: 'Thư viện – bộ môn', color: '#b98559' });
    const [x, z] = f.p(10, 1.2);
    this.places.push({ name: 'Thư viện (khối 2)', x, z, yaw: f.yaw(1, 0) });
  }

  /** Canteen serving line: hot counter with sneeze guard and food pans, rice cooker, soup pots, tray stack,
   *  drinks fridge, cutlery, menu board, tray-return trolley and hand-wash sinks. E at the counter opens the menu UI. */
  buildServingLine(xm, x1, z1, y) {
    const M = this.M, b = this.b, cx = (xm + x1) / 2 + 0.5, cz = z1 - 4, len = 12;
    const FA = foodAtlas();
    const fm = new Map(); const food = (hex) => { if (!fm.has(hex)) fm.set(hex, new THREE.MeshStandardMaterial({ color: hex, roughness: 0.8 })); return fm.get(hex); };
    // counter body + top + kick plate
    b.box(M.steel, len, 0.88, 0.75, cx, y + 0.44, cz, { tile: 1 });
    b.box(M.black, len, 0.12, 0.7, cx, y + 0.06, cz - 0.03, { tile: 1 });
    b.box(M.steel, len + 0.1, 0.04, 0.85, cx, y + 0.9, cz, { tile: 1 });
    // tray slide rail on the student side
    b.box(M.steel, len, 0.03, 0.32, cx, y + 0.86, cz - 0.56, { tile: 1 });
    for (let x = cx - len / 2 + 0.4; x < cx + len / 2; x += 1.5) b.box(M.steel, 0.03, 0.03, 0.3, x, y + 0.8, cz - 0.5);
    // food pans (gastronorm) with the day's dishes, two rows
    const dishes = ['#f6f2e6', '#7a4a24', '#c8792e', '#c0472d', '#e8cf8a', '#6e3b2a', '#e2683c', '#3f8a2e', '#b9d77a', '#2f7d32', '#9ccc65', '#f6d04d', '#9b3d22', '#e9c46a'];
    let k = 0;
    for (let x = cx - len / 2 + 0.75; x < cx + len / 2 - 2.2; x += 0.62) for (const dz of [-0.17, 0.17]) {
      const c = dishes[k++ % dishes.length];
      b.box(M.steel, 0.56, 0.06, 0.3, x, y + 0.93, cz + dz, { tile: 0 });
      { const fg = cellPlane(0.52, 0.27, FA.cell(k)); fg.rotateX(-Math.PI / 2); b.geo(FA.mat, fg, [x, y + 0.962, cz + dz]); void c; }
      if (k % 3 === 0) b.box(M.steel, 0.025, 0.02, 0.26, x - 0.18, y + 1.0, cz + dz + 0.02, { ry: 0.3 });   // serving spoon
    }
    // glass sneeze guard on steel posts + heat-lamp bar
    b.box(M.glass, len - 2.5, 0.02, 0.5, cx - 1.1, y + 1.32, cz - 0.12, { tile: 0, rx: 0.25 });
    for (let x = cx - len / 2 + 0.4; x < cx + len / 2 - 2.2; x += 1.6) b.box(M.steel, 0.03, 0.45, 0.03, x, y + 1.13, cz + 0.05);
    b.box(M.steel, len - 2.5, 0.06, 0.12, cx - 1.1, y + 1.65, cz + 0.12, { tile: 1 });
    b.box(M.lamp, len - 2.7, 0.015, 0.08, cx - 1.1, y + 1.615, cz + 0.12, { tile: 0 });
    // rice cooker cabinet + soup pots at the far (east) end of the counter
    const ex = cx + len / 2 - 1.2;
    b.box(M.steel, 0.9, 0.55, 0.6, ex, y + 1.2, cz + 0.05, { tile: 1 });
    for (const dy of [0.1, 0.32]) b.box(M.black, 0.8, 0.015, 0.01, ex, y + 1.05 + dy, cz - 0.25);
    for (const [dx, c] of [[-0.45, '#f0a43a'], [0.45, '#5f9e3c']]) {
      b.geo(M.steel, new THREE.CylinderGeometry(0.2, 0.2, 0.32, 18, 1, true), [ex + dx + 0.1, y + 1.08, cz - 0.95 + 0.9]);
      b.geo(food(c), new THREE.CircleGeometry(0.19, 18), [ex + dx + 0.1, y + 1.2, cz - 0.05], [-Math.PI / 2, 0, 0]);
    }
    // tray stack + cutlery holder at the start (west end), where the queue begins
    const sx = cx - len / 2 - 0.6;
    b.box(M.steel, 0.7, 0.88, 0.6, sx, y + 0.44, cz - 0.2, { tile: 1 });
    for (let i = 0; i < 12; i++) b.box(M.steel, 0.46, 0.012, 0.34, sx, y + 0.9 + i * 0.016, cz - 0.2);
    for (const [dx, c] of [[-0.22, '#d8b27a'], [0.22, '#c9ced6']]) {
      b.geo(M.steel, new THREE.CylinderGeometry(0.06, 0.06, 0.16, 12), [sx + dx, y + 0.97, cz + 0.05]);
      for (let i = 0; i < 6; i++) b.box(food(c), 0.006, 0.22, 0.006, sx + dx + (i % 3 - 1) * 0.02, y + 1.06, cz + 0.05 + (i > 2 ? 0.02 : -0.02), { rz: (i - 2.5) * 0.04 });
    }
    this.coll.aabb(sx - 0.35, sx + 0.35, cz - 0.5, cz + 0.1, y, y + 1.1);
    // drinks fridge (glass door, bottles + milk boxes) against the west wall behind the line
    const fx = xm + 0.75, fz = z1 - 1.4;
    b.box(M.white, 1.0, 2.0, 0.7, fx, y + 1.0, fz, { tile: 1 });
    b.box(M.glass, 0.85, 1.6, 0.02, fx, y + 1.05, fz - 0.36, { tile: 0 });
    for (let r = 0; r < 4; r++) for (let i = 0; i < 6; i++) {
      const c = ['#ffffff', '#ffa726', '#2f80ed', '#e53935', '#81c784', '#fdd835'][(r + i) % 6];
      b.box(food(c), 0.07, 0.2, 0.07, fx - 0.3 + i * 0.12, y + 0.42 + r * 0.38, fz - 0.2, { tile: 0 });
    }
    // kitchen behind: back counter, stove with woks, hood
    b.box(M.steel, len, 0.9, 0.7, cx, y + 0.45, z1 - 0.6, { tile: 1 });
    for (let x = cx - 4; x <= cx + 4; x += 2) {
      b.geo(M.black, new THREE.CylinderGeometry(0.28, 0.18, 0.12, 16, 1, true), [x, y + 0.98, z1 - 0.6]);
      b.box(M.black, 0.5, 0.02, 0.5, x, y + 0.91, z1 - 0.6);
    }
    b.box(M.steel, len, 0.5, 0.9, cx, y + 2.6, z1 - 0.55, { tile: 1 });
    this.coll.aabb(cx - len / 2, cx + len / 2, z1 - 1.0, z1 - 0.2, y, y + 1.0);
    // collider of the line (counter + sneeze guard): students stay on their side
    this.coll.aabb(cx - len / 2, cx + len / 2, cz - 0.72, cz + 0.4, y, y + 1.2);
    // menu board above the counter
    this.plane(this.M.menuBoard, 3.6, 1.3, new Frame(cx, cz + 0.45, 1, 0, 1), 0, 0, y + 2.4, 0, -1);
    // tray return trolley + hand-wash sinks near the exit (east side)
    const rx = x1 - 1.0, rz = z1 - 8.5;
    b.box(M.steel, 0.6, 1.3, 1.1, rx, y + 0.65, rz, { tile: 1 });
    for (let i = 0; i < 4; i++) b.box(M.steel, 0.55, 0.012, 1.05, rx, y + 0.3 + i * 0.3, rz);
    this.coll.aabb(rx - 0.3, rx + 0.3, rz - 0.55, rz + 0.55, y, y + 1.3);
    this.addInteract({ type: 'trayReturn', pos: new V3(rx - 0.8, y, rz), label: 'Trả khay' });
    for (let i = 0; i < 3; i++) { const sz = z1 - 12 + i * 0.8; this.inst.place('sink', x1 - 0.35, y, sz, Math.PI / 2); }
    this.addLabel('Trả khay', 'Rửa tay', rx, y + 1.75, rz, -Math.PI / 2, 0.9, 0.3);
    // where students stand to order
    for (let x = cx - len / 2 + 1.5; x < cx + len / 2; x += 3) this.addInteract({ type: 'food', pos: new V3(x, y, cz - 1.1), label: 'Chọn món – lấy khay cơm' });
  }
  // ---------------------------------------------------------------- Khối 6: canteen + multipurpose gym
  buildBlock6() {
    const { x0, x1, xm, z0, z1 } = B6, M = this.M, b = this.b, y = FY;
    const rect = (a, c, d, e) => [[a, d], [c, d], [c, e], [a, e]];
    this.slab(rect(x0, xm, z0, z1), 0, { mat: M.wood });
    const gymTop = y + 9, canTop = y + 4.6;
    const N = (P, Q, top, ops, out) => this.wall(M.violet, P, Q, y, top, ops, { out, depth: 10 });
    // gym walls (vertical window bands)
    const bands = (L, top) => { const o = []; for (let a = 1.5; a < L - 1.5; a += 2.4) o.push({ a0: a, a1: a + 0.8, y0: y + 3.2, y1: top - 0.8, tall: true }); return o; };
    N([x0, z0], [xm, z0], gymTop, [{ a0: 8.5, a1: 11.5, y0: y, y1: y + 3 }, ...bands(20, gymTop).filter(o => o.a1 < 8 || o.a0 > 12)], [0, -1]);
    N([xm, z1], [x0, z1], gymTop, bands(20, gymTop), [0, 1]);
    N([x0, z1], [x0, z0], gymTop, bands(22, gymTop), [-1, 0]);
    this.wall(M.white, [xm, z0], [xm, z1], y, gymTop, [{ a0: 4, a1: 6.5, y0: y, y1: y + 2.8 }, { a0: 15, a1: 17.5, y0: y, y1: y + 2.8 }]);
    // canteen walls
    N([xm, z0], [x1, z0], canTop, [{ a0: 5.5, a1: 8.5, y0: y, y1: y + 2.8 }, { a0: 1.2, a1: 4.5, y0: y + 1, y1: y + 3.4 }, { a0: 9.8, a1: 13, y0: y + 1, y1: y + 3.4 }], [0, -1]);
    N([x1, z0], [x1, z1], canTop, [{ a0: 9.5, a1: 12.5, y0: y, y1: y + 2.8 }, { a0: 2, a1: 6, y0: y + 1, y1: y + 3.4 }, { a0: 15, a1: 19, y0: y + 1, y1: y + 3.4 }], [1, 0]);
    N([x1, z1], [xm, z1], canTop, [{ a0: 3, a1: 5, y0: y, y1: y + 2.4 }], [0, 1]);
    b.box(M.violet, 0.2, gymTop - canTop, z1 - z0, xm, (canTop + gymTop) / 2, (z0 + z1) / 2, { tile: 2 });
    // roofs: barrel roof over the gym, flat roof over the canteen
    const Rr = 16, half = (z1 - z0) / 2, beta = Math.asin(half / Rr), sag = Rr - Math.sqrt(Rr * Rr - half * half);
    const roof = new THREE.CylinderGeometry(Rr, Rr, xm - x0 + 1, 40, 1, true, Math.PI / 2 - beta, 2 * beta);
    b.geo(M.roofMetal, roof, [(x0 + xm) / 2, gymTop - (Rr - sag), (z0 + z1) / 2], [0, 0, Math.PI / 2]);
    for (const xx of [x0, xm]) {
      const sh = new THREE.Shape(); sh.moveTo(-half, 0);
      for (let i = 0; i <= 20; i++) { const a = -beta + 2 * beta * i / 20; sh.lineTo(Rr * Math.sin(a), Rr * Math.cos(a) - (Rr - sag)); }
      sh.lineTo(half, 0);
      b.geo(M.violet2, new THREE.ShapeGeometry(sh), [xx, gymTop, (z0 + z1) / 2], [0, -Math.PI / 2, 0]);
    }
    this.slab(rect(xm, x1, z0, z1), 0, {}); // canteen floor (tiles)
    b.prism(M.roof, rect(xm - 0.1, x1 + 0.3, z0 - 0.3, z1 + 0.3), canTop, canTop + 0.35, { tile: 3 });
    // brown panel with Olympic rings on the north facade + white slats
    this.plane(M.olympic, 9, 4.5, new Frame(x0 + 10, z0 - 0.13, 1, 0, 1), 0, 0, y + 6.2, 0, -1);
    for (let x = x1 - 13.5; x < x1 - 0.5; x += 0.6) b.box(M.white, 0.08, 1.0, 0.3, x, canTop - 0.4, z0 - 0.25, { tile: 1 });
    // gym interior: court, hoops, bleacher bench
    const court = new THREE.Mesh(new THREE.PlaneGeometry(20, 13), new THREE.MeshStandardMaterial({ map: T.courtTexture(28, 15), roughness: 0.6 }));
    court.rotation.set(-Math.PI / 2, 0, Math.PI / 2); court.position.set((x0 + xm) / 2, y + 0.012, (z0 + z1) / 2); court.receiveShadow = true;
    this.root.add(court);
    this.hoop(-40, y, z0 + 1.0, 1); this.hoop(-40, y, z1 - 1.0, -1);
    this.bleachers(x0 + 0.25, x0 + 3.45, z0 + 2.2, z1 - 2.2, y, 'x+', 4, 'Ngồi khán đài nhà thi đấu');

    // a ball leaving the gym court (bleachers, doors…) is put back on the court
    this.ball('basket', -40, y + 0.3, (z0 + z1) / 2, { x0: (x0 + xm) / 2 - 7.3, x1: (x0 + xm) / 2 + 7.3, z0: z0 + 0.4, z1: z1 - 0.4, y });
    for (let x = x0 + 3; x < xm; x += 6) for (const z of [z0 + 6, z1 - 6]) this.b.box(M.tube, 1.2, 0.08, 0.3, x, gymTop - 0.6, z, { tile: 0 });
    this.interiorLightSpots.push(new V3(-40, gymTop - 2, 41));
    this.addLabel('Nhà đa năng', 'Thể chất – thi đấu', xm + 0.12, y + 3.2, z0 + 5.2, Math.PI / 2, 1.3, 0.4);
    // canteen interior: serving counter + tables
    this.buildServingLine(xm, x1, z1, y);
    this.plane(M.banner, 6, 0.6, new Frame((xm + x1) / 2, z1 - 0.12, 1, 0, 1), 0, 0, y + 3.1, 0, -1);
    for (let x = xm + 2.5; x < x1 - 1.5; x += 3.3) for (let z = z0 + 2.5; z < z1 - 7; z += 2.6) {
      this.inst.place('ctable', x, y, z, 0);
      this.coll.aabb(x - 0.9, x + 0.9, z - 0.4, z + 0.4, y, y + 0.8);
      for (const sz of [-0.62, 0.62]) for (const sx of [-0.5, 0.5]) this.seatAt(x + sx, y, z + sz, sz < 0 ? Math.PI : 0, 0.46);
    }
    for (let x = xm + 2; x < x1; x += 3.2) for (let z = z0 + 3; z < z1; z += 4) this.b.box(M.tube, 1.2, 0.05, 0.08, x, canTop - 0.1, z, { tile: 0 });
    this.interiorLightSpots.push(new V3(-23, canTop - 0.8, 38), new V3(-23, canTop - 0.8, 46));
    this.addLabel('Nhà ăn', 'Bếp ăn bán trú', xm + 4, y + 3.3, z0 - 0.12, Math.PI, 1.3, 0.4);
    this.mapShapes.push({ kind: 'building', pts: rect(x0, x1, z0, z1), label: 'Khối 6', sub: 'Nhà ăn – đa năng', color: '#7073c4' });
    this.places.push({ name: 'Nhà ăn', x: -24, z: z0 - 2, yaw: Math.PI });
    this.places.push({ name: 'Nhà đa năng', x: -40, z: z0 - 2, yaw: Math.PI });
  }

  /** Outdoor volleyball court (18 × 9 m) south of block 2, with a real net the ball has to clear. */
  buildVolleyball() {
    const M = this.M, b = this.b;
    const cx = -66, cz = 26, hx = 9, hz = 4.5, netH = 2.35;
    this.volley = { cx, cz, hx, hz };
    // surface: orange-red court with blue free zone and white lines
    const c = document.createElement('canvas'), ppm = 56; c.width = 24 * ppm; c.height = 15 * ppm;
    const g = c.getContext('2d');
    g.fillStyle = '#2d6fb5'; g.fillRect(0, 0, c.width, c.height);
    const ox = 3 * ppm, oz = 3 * ppm;
    g.fillStyle = '#d0623a'; g.fillRect(ox, oz, 18 * ppm, 9 * ppm);
    g.strokeStyle = '#ffffff'; g.lineWidth = 0.05 * ppm * 2;
    g.strokeRect(ox, oz, 18 * ppm, 9 * ppm);
    for (const x of [9, 6, 12]) { g.beginPath(); g.moveTo(ox + x * ppm, oz); g.lineTo(ox + x * ppm, oz + 9 * ppm); g.stroke(); }
    // dashed extensions of the attack lines, service-zone marks
    for (const z of [-1.75, 9.2]) for (const x of [6, 12]) for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(ox + x * ppm, oz + (z + i * 0.35) * ppm); g.lineTo(ox + x * ppm, oz + (z + i * 0.35 + 0.15) * ppm); g.stroke(); }
    for (const x of [-0.35, 18.2]) for (const z of [0, 9]) { g.beginPath(); g.moveTo(ox + x * ppm, oz + z * ppm); g.lineTo(ox + (x + 0.15) * ppm, oz + z * ppm); g.stroke(); }
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const court = new THREE.Mesh(new THREE.PlaneGeometry(24, 15), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.75 }));
    court.rotation.x = -Math.PI / 2; court.position.set(cx, 0.03, cz); court.receiveShadow = true;
    this.root.add(court);
    // posts + net (mesh texture with see-through holes) + white top band
    for (const s of [-1, 1]) {
      const pz = cz + s * (hz + 0.6);
      b.geo(M.steel, new THREE.CylinderGeometry(0.05, 0.05, netH + 0.15, 12), [cx, (netH + 0.15) / 2, pz]);
      this.coll.aabb(cx - 0.1, cx + 0.1, pz - 0.1, pz + 0.1, 0, netH + 0.15);
    }
    const nc = document.createElement('canvas'); nc.width = 256; nc.height = 32;
    const ng = nc.getContext('2d'); ng.strokeStyle = '#fff'; ng.lineWidth = 1.5;
    for (let x = 0; x <= 256; x += 6) { ng.beginPath(); ng.moveTo(x, 0); ng.lineTo(x, 32); ng.stroke(); }
    for (let y = 0; y <= 32; y += 6) { ng.beginPath(); ng.moveTo(0, y); ng.lineTo(256, y); ng.stroke(); }
    const ntex = new THREE.CanvasTexture(nc); ntex.wrapS = ntex.wrapT = THREE.RepeatWrapping; ntex.repeat.set(4, 1);
    const net = new THREE.Mesh(new THREE.PlaneGeometry(2 * hz + 1.2, 0.95), new THREE.MeshStandardMaterial({ color: 0x151515, alphaMap: ntex, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide, roughness: 0.9 }));
    net.rotation.y = Math.PI / 2; net.position.set(cx, netH - 0.5, cz);
    this.root.add(net);
    b.box(M.white, 0.03, 0.07, 2 * hz + 1.2, cx, netH - 0.035, cz, { tile: 1 });
    // the net stops players and low balls (players can still jump to spike over it)
    this.coll.aabb(cx - 0.03, cx + 0.03, cz - hz - 0.6, cz + hz + 0.6, netH - 0.95, netH);
    // referee chair + benches
    b.box(M.steel, 0.6, 1.6, 0.6, cx, 0.8, cz - hz - 1.6, { tile: 1 }); this.coll.aabb(cx - 0.3, cx + 0.3, cz - hz - 1.9, cz - hz - 1.3, 0, 1.6);
    for (const s of [-1, 1]) {
      const x = cx + s * 6;
      this.inst.place('parkBench', x, 0, cz + hz + 2.2, Math.PI);
      for (const dx of [-0.4, 0.4]) this.seatAt(x + dx, 0, cz + hz + 2.25, Math.PI, 0.46, 'Ngồi xem bóng chuyền');
    }
    this.ball('volley', cx - 4, 0.3, cz + 1);
    this.mapShapes.push({ kind: 'pitch', pts: [[cx - hx, cz - hz], [cx + hx, cz - hz], [cx + hx, cz + hz], [cx - hx, cz + hz]], label: 'Bóng chuyền', sub: '' });
    this.places.push({ name: 'Sân bóng chuyền', x: cx - 7, z: cz + 1, yaw: -Math.PI / 2 });
  }

  hoop(x, y, z, dir) {
    const M = this.M, b = this.b;
    b.box(M.metal, 0.15, 3.3, 0.15, x, y + 1.65, z - dir * 0.6);
    b.box(M.metal, 0.08, 0.08, 1.0, x, y + 3.2, z - dir * 0.15);
    b.box(M.white, 1.8, 1.05, 0.05, x, y + 3.45, z + dir * 0.32);
    b.box(M.red, 0.6, 0.45, 0.055, x, y + 3.3, z + dir * 0.32);
    b.geo(M.orange, new THREE.TorusGeometry(0.23, 0.015, 6, 20), [x, y + 3.05, z + dir * 0.6], [Math.PI / 2, 0, 0]);
    this.coll.aabb(x - 0.12, x + 0.12, z - dir * 0.6 - 0.12, z - dir * 0.6 + 0.12, y, y + 3.3);
    this.hoops = this.hoops || [];
    this.hoops.push(new V3(x, y + 3.05, z + dir * 0.6));
  }

  // ---------------------------------------------------------------- courtyard S, main gate side
  buildCourtyard() {
    const M = this.M, b = this.b;
    b.box(M.pavers, 76, 0.03, 58, 39, 0.015, 0, { tile: 1.2 });
    b.prism(M.pavers, [[77, -29], front(76, -27.45), front(76, 32.07), [77, 29]], 0, 0.03, { tile: 1.2 });      // up to the slanting fence
    { const [x, z] = front(78, 0); b.box(M.brick, 4.5, 0.035, 14, x, 0.018, z, { ry: FRONT.ry, tile: 2.4 }); }
    // assembly circle + flagpole
    b.geo(M.stone, new THREE.CylinderGeometry(9, 9, 0.06, 64), [42, 0.03, 0]);
    b.geo(M.pavers, new THREE.CylinderGeometry(8.4, 8.4, 0.065, 64), [42, 0.035, 0]);
    this.flagpole(48, 0);
    this.guestbook(47, 18.4);
    // rows of trees in wooden planter benches
    for (const z of [-13, 13]) for (let x = 26; x <= 68; x += 7) {
      if (Math.abs(x - 47) < 3) continue;
      this.inst.place('planter', x, 0, z, 0);
      this.coll.aabb(x - 1.6, x + 1.6, z - 1.6, z + 1.6, 0, 0.5);
      this.fl.poly([[x - 1.6, z - 1.6], [x + 1.6, z - 1.6], [x + 1.6, z + 1.6], [x - 1.6, z + 1.6]], 0.5);
      for (const [dx, dz, yaw] of [[0, -1.35, 0], [0, 1.35, Math.PI]]) this.seatAt(x + dx, 0, z + dz, yaw, 0.5);
      this.tree(x, z, 0.9, true, 'green', 0.5);
    }
    // lamp posts
    for (const z of [-22, 22]) for (let x = 22; x <= 70; x += 12) {
      this.inst.place('lampPost', x, 0, z, z < 0 ? Math.PI : 0);
      const [ox, oz] = rotY(0, -0.6, z < 0 ? Math.PI : 0);
      this.lampSpots.push(new V3(x + ox, 3.95, z + oz));
      this.coll.aabb(x - 0.1, x + 0.1, z - 0.1, z + 0.1, 0, 4);
    }
    // stage / tribune in front of the rotunda (lễ chào cờ)
    b.box(M.stone, 5, 0.4, 10, 28, 0.2, 0, { tile: 1 });
    this.fl.poly([[25.5, -5], [30.5, -5], [30.5, 5], [25.5, 5]], 0.4);
    this.places.push({ name: 'Sân trường (S)', x: 40, z: 8, yaw: Math.PI / 2 });
    this.mapShapes.push({ kind: 'paving', pts: [[12, -26], front(76, -24.37), front(76, 29), [12, 26]], label: 'Sân trường', sub: 'S' });
    // paths linking the blocks
    for (const [P, Q, w] of [[[-8, -24], [-30, -30], 3], [[-8, 24], [-16, 30], 3], [[-12, -16], [-36, -16], 3], [[-12, 16], [-36, 16], 3], [[-36, -16], [-50, -8], 3], [[-36, 16], [-53, 24], 3], [[-52, 6], [-52, 18], 3], [[-8, 63], [-8, 71], 4], [[-8, 71], [-66, 70.5], 3], [[-56, 122], [-58, 140], 3], [[67, -28], [67, -46], 3], [[30, -42], [30, -68], 4], [[0, 26], [0, 46], 3]]) {
      b.span(M.concrete, P, Q, 0, 0.04, w, { tile: 2 });
    }
  }

  /** Bảng lưu bút: a roofed cork board on two posts; the face is a canvas redrawn from the shared notes. */
  guestbook(x, z) {
    const M = this.M, b = this.b, W = 6.4, H = 3.0, y0 = 0.75;
    b.box(M.woodDark, W + 0.3, H + 0.3, 0.16, x, y0 + H / 2, z + 0.05, { tile: 1 });
    for (const dx of [-W / 2 + 0.4, W / 2 - 0.4]) b.box(M.woodDark, 0.16, y0, 0.16, x + dx, y0 / 2, z + 0.05, { tile: 1 });
    b.box(M.woodDark, W + 0.9, 0.1, 0.7, x, y0 + H + 0.3, z - 0.1, { rx: -0.25, tile: 1 });
    const cv = document.createElement('canvas'); cv.width = 2048; cv.height = 960;
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const face = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.92 }));
    face.position.set(x, y0 + H / 2, z - 0.035); face.rotation.y = Math.PI; face.receiveShadow = true;
    this.root.add(face);
    this.guestbookBoard = { canvas: cv, tex };
    this.coll.aabb(x - W / 2 - 0.2, x + W / 2 + 0.2, z - 0.05, z + 0.2, 0, y0 + H + 0.4);
    this.addInteract({ type: 'wall', pos: new V3(x, 0, z - 1.0), label: 'Mở bảng lưu bút của trường' });
  }

  flagpole(x, z) {
    const M = this.M, b = this.b;
    b.box(M.stone, 2.4, 0.3, 2.4, x, 0.15, z, { tile: 1 }); b.box(M.stone, 1.4, 0.3, 1.4, x, 0.45, z, { tile: 1 });
    this.coll.aabb(x - 1.2, x + 1.2, z - 1.2, z + 1.2, 0, 0.6);
    b.geo(M.steel, new THREE.CylinderGeometry(0.04, 0.07, 11, 16), [x, 6.1, z]);
    const geo = new THREE.PlaneGeometry(2.4, 1.6, 24, 12);
    const flag = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: T.flagTexture(), side: THREE.DoubleSide, roughness: 0.8 }));
    flag.position.set(x, 10.75, z + 1.22); flag.rotation.y = -Math.PI / 2; flag.castShadow = true;
    this.root.add(flag);
    const base = geo.attributes.position.array.slice();
    this.animated.push((dt, t) => {
      const p = geo.attributes.position.array;
      for (let i = 0; i < p.length; i += 3) { const u = (base[i] + 1.2) / 2.4; p[i + 2] = Math.sin(u * 5 - t * 4.2) * 0.14 * u + Math.sin(u * 9 - t * 6 + base[i + 1] * 2) * 0.035 * u; }
      geo.attributes.position.needsUpdate = true; geo.computeVertexNormals();
    });
  }

  // ---------------------------------------------------------------- sports: pitch + track, basketball, grandstand
  buildSports() {
    const M = this.M, b = this.b, { cx, cz, L, W } = PITCH;
    const pitch = new THREE.Mesh(new THREE.PlaneGeometry(W, L), new THREE.MeshStandardMaterial({ map: T.pitchTexture(W, L), roughness: 0.95 }));
    pitch.rotation.set(-Math.PI / 2, 0, Math.PI / 2); pitch.position.set(cx, 0.02, cz); pitch.receiveShadow = true;
    this.root.add(pitch);
    // goals
    this.goals = [];
    for (const dir of [-1, 1]) {
      const gx = cx + dir * (L / 2 - 6), gz = cz;
      for (const dz of [-2.5, 2.5]) { b.box(M.white, 0.1, 2.1, 0.1, gx, 1.05, gz + dz); this.coll.aabb(gx - 0.06, gx + 0.06, gz + dz - 0.06, gz + dz + 0.06, 0, 2.1); }
      b.box(M.white, 0.1, 0.1, 5.1, gx, 2.1, gz);
      b.box(M.steel, 1.4, 0.05, 5.0, gx + dir * 0.7, 2.05, gz, { rz: dir * 0.5 });
      b.box(M.steel, 0.04, 2.0, 5.0, gx + dir * 1.4, 1.0, gz);
      this.coll.aabb(Math.min(gx + dir * 1.4, gx + dir * 1.45) - 0.03, Math.max(gx + dir * 1.4, gx + dir * 1.45) + 0.03, gz - 2.5, gz + 2.5, 0, 2);
      this.goals.push({ x: gx, z: gz, dir });
    }
    this.ball('foot', cx, 0.3, cz);
    // floodlight masts
    for (const [x, z] of [[cx - L / 2 - 2, cz - W / 2 - 2], [cx + L / 2 + 2, cz - W / 2 - 2], [cx - L / 2 - 2, cz + W / 2 + 2], [cx + L / 2 + 2, cz + W / 2 + 2]]) {
      b.geo(M.steel, new THREE.CylinderGeometry(0.18, 0.3, 16, 10), [x, 8, z]);
      b.box(M.metal, 2.4, 1.2, 0.3, x, 16.2, z, { ry: Math.atan2(cx - x, cz - z) + Math.PI / 2 });
      b.box(M.lamp, 2.2, 1.0, 0.05, x + Math.sign(cx - x) * 0.12, 16.2, z + Math.sign(cz - z) * 0.12, { ry: Math.atan2(cx - x, cz - z) + Math.PI / 2 });
      this.coll.aabb(x - 0.3, x + 0.3, z - 0.3, z + 0.3, 0, 16);
    }
    // grandstand with canopy (south side, facing the pitch)
    const gz0 = cz + W / 2 + 3;
    for (let i = 0; i < 4; i++) {
      const h = 0.45 * (i + 1), zz = gz0 + i * 0.9;
      b.box(M.concrete, 34, h, 0.9, cx, h / 2, zz + 0.45, { tile: 1.5 });
      this.fl.poly([[cx - 17, zz], [cx + 17, zz], [cx + 17, zz + 0.9], [cx - 17, zz + 0.9]], h);
      this.stepBlock(cx - 17, cx + 17, zz, zz + 0.9, 0, h);
      for (let x = cx - 16; x <= cx + 16; x += 0.8) { b.box(i % 2 ? M.yellow : M.seatRed, 0.45, 0.06, 0.4, x, h + 0.03, zz + 0.4); this.seatAt(x, h, zz + 0.4, 0, 0.05, 'Ngồi khán đài'); }
    }
    for (const x of [cx - 16, cx, cx + 16]) { b.box(M.steel, 0.2, 6, 0.2, x, 3, gz0 + 4.2); this.coll.aabb(x - 0.1, x + 0.1, gz0 + 4.1, gz0 + 4.3, 0, 6); }
    b.box(M.blueRoof, 36, 0.12, 5.5, cx, 5.6, gz0 + 1.9, { rx: -0.12, tile: 2 });
    this.coll.aabb(cx - 17, cx + 17, gz0 + 3.6, gz0 + 4.3, 0, 2);
    this.mapShapes.push({ kind: 'pitch', pts: [[cx - L / 2, cz - W / 2], [cx + L / 2, cz - W / 2], [cx + L / 2, cz + W / 2], [cx - L / 2, cz + W / 2]], label: 'Sân bóng', sub: 'T' });
    this.places.push({ name: 'Sân bóng (T)', x: cx + 8, z: cz + 4, yaw: Math.PI / 2 });
    // basketball court
    const court = new THREE.Mesh(new THREE.PlaneGeometry(28, 15), new THREE.MeshStandardMaterial({ map: T.courtTexture(28, 15), roughness: 0.7 }));
    court.rotation.x = -Math.PI / 2; court.position.set(COURT.cx, 0.03, COURT.cz); court.receiveShadow = true;
    this.root.add(court);
    b.box(M.concrete, 31, 0.025, 18, COURT.cx, 0.012, COURT.cz, { tile: 2 });
    this.hoopX(COURT.cx - 13.3, COURT.cz, 1); this.hoopX(COURT.cx + 13.3, COURT.cz, -1);
    this.ball('basket', COURT.cx + 2, 0.3, COURT.cz + 1, { x0: COURT.cx - 15.5, x1: COURT.cx + 15.5, z0: COURT.cz - 9, z1: COURT.cz + 9, y: 0 });
    this.mapShapes.push({ kind: 'court', pts: [[COURT.cx - 14, COURT.cz - 7.5], [COURT.cx + 14, COURT.cz - 7.5], [COURT.cx + 14, COURT.cz + 7.5], [COURT.cx - 14, COURT.cz + 7.5]], label: 'Bóng rổ' });
    this.bleachers(COURT.cx - 12, COURT.cx + 12, COURT.cz + 9.6, COURT.cz + 12.8, 0, 'z-', 4, 'Ngồi khán đài bóng rổ');
    this.places.push({ name: 'Sân bóng rổ', x: COURT.cx + 14, z: COURT.cz + 8, yaw: Math.PI / 4 });
    // trees around the pitch
    for (let x = cx - L / 2; x <= cx + L / 2; x += 9) this.tree(x, cz - W / 2 - 6, 1.05, true, 'green');
    for (let z = cz - W / 2; z <= cz + W / 2; z += 9) this.tree(cx - L / 2 - 5, z, 1.1, true, z % 2 ? 'autumn' : 'green');
  }
  hoopX(x, z, dir) {
    const M = this.M, b = this.b, y = 0;
    b.box(M.metal, 0.15, 3.3, 0.15, x - dir * 0.6, 1.65, z);
    b.box(M.metal, 1.0, 0.08, 0.08, x - dir * 0.15, 3.2, z);
    b.box(M.white, 0.05, 1.05, 1.8, x + dir * 0.32, 3.45, z);
    b.box(M.red, 0.055, 0.45, 0.6, x + dir * 0.32, 3.3, z);
    b.geo(M.orange, new THREE.TorusGeometry(0.23, 0.015, 6, 20), [x + dir * 0.6, 3.05, z], [Math.PI / 2, 0, 0]);
    this.coll.aabb(x - dir * 0.6 - 0.12, x - dir * 0.6 + 0.12, z - 0.12, z + 0.12, y, 3.3);
    this.hoops = this.hoops || [];
    this.hoops.push(new V3(x + dir * 0.6, 3.05, z));
  }

  // ---------------------------------------------------------------- gardens H, pergola, lake edge
  buildGardens() {
    const M = this.M, b = this.b, r = rng(29);
    // winding path through the south garden
    const path = [];
    for (let x = -12; x <= 72; x += 3) path.push([x, 55 + Math.sin(x * 0.11) * 4]);
    for (let i = 0; i < path.length - 1; i++) b.span(M.brick, path[i], path[i + 1], 0, 0.05, 2.4, { tile: 2.4 });
    // pergola walkway
    for (let x = 6; x <= 40; x += 2.2) {
      const z = 55 + Math.sin(x * 0.11) * 4;
      for (const dz of [-1.5, 1.5]) { b.box(M.woodDark, 0.15, 2.6, 0.15, x, 1.3, z + dz); this.coll.aabb(x - 0.08, x + 0.08, z + dz - 0.08, z + dz + 0.08, 0, 2.6); }
      b.box(M.wood, 0.12, 0.15, 3.6, x, 2.65, z, { tile: 1 });
      if (r() < 0.8) this.leafClump(x, 2.9, z, 1.6, 0.33);
    }
    for (let x = 6; x <= 40; x += 0.7) { const z = 55 + Math.sin(x * 0.11) * 4; b.box(M.wood, 0.08, 0.08, 3.4, x, 2.78, z, { ry: -Math.cos(x * 0.11) * 0.44 }); }
    // grassy mounds + trees (autumn and green mix, as in the renders)
    for (const [x, z, s] of [[52, 52, 5], [64, 58, 4], [-4, 58, 4.5], [70, -28, 3.5], [71, -39, 3]]) {
      b.geo(M.grass, new THREE.SphereGeometry(s, 20, 10, 0, TAU, 0, Math.PI / 2), [x, -0.02, z], [0, 0, 0], [1, 0.28, 1]);
      this.fl.mound(x, z, s, s * 0.28 - 0.02);   // walk over the mound instead of sinking into it
    }
    for (let i = 0; i < 26; i++) {
      const x = -10 + r() * 84, z = 47 + r() * 15;
      if (Math.abs(z - (55 + Math.sin(x * 0.11) * 4)) < 2.5) continue;
      const k = 0.8 + r() * 0.5, kind = r() < 0.5 ? 'autumn' : 'green'; if (eastNear(x, z).d > 11.5) this.tree(x, z, k, true, kind);
    }
    for (let i = 0; i < 10; i++) this.tree(66 + r() * 8, -44 + r() * 24, 0.8 + r() * 0.4, true, r() < 0.5 ? 'autumn' : 'green');
    // garden benches along the path
    for (let x = 0; x <= 66; x += 11) {
      const z = 55 + Math.sin(x * 0.11) * 4 + 2.2;
      this.inst.place('parkBench', x, 0, z, Math.PI);
      for (const dx of [-0.4, 0.4]) this.seatAt(x + dx, 0, z - 0.05, Math.PI, 0.46);
    }
    // flower beds
    for (let i = 0; i < 18; i++) {
      const x = 16 + i * 3, z = 46.5;
      b.box(i % 3 === 0 ? M.red : i % 3 === 1 ? M.yellow : M.orange, 2.2, 0.35, 1.1, x, 0.175, z, { tile: 1 });
      this.coll.aabb(x - 1.1, x + 1.1, z - 0.55, z + 0.55, 0, 0.35);   // flower beds: solid sides, walkable top
    }
    this.mapShapes.push({ kind: 'garden', pts: [[-14, 46], [74, 46], [70.5, 63], [-14, 63]], label: 'Vườn – hồ', sub: 'H' });
    this.places.push({ name: 'Vườn hoa – bờ hồ', x: 20, z: 58, yaw: 0 });
  }

  // ---------------------------------------------------------------- bike shed, parking, guard house, pump house, water tank
  buildService() {
    const M = this.M, b = this.b;
    // student bike shed (8): long blue saw-tooth roofs
    for (const z of [-58, -63]) {
      for (let x = -4; x <= 52; x += 4) { b.box(M.steel, 0.12, 2.5, 0.12, x, 1.25, z - 1.6); b.box(M.steel, 0.12, 2.9, 0.12, x, 1.45, z + 1.6); this.coll.aabb(x - 0.08, x + 0.08, z - 1.68, z - 1.52, 0, 2.5); this.coll.aabb(x - 0.08, x + 0.08, z + 1.52, z + 1.68, 0, 2.9); }
      for (let x = -4; x < 52; x += 4) b.box(M.blueRoof, 4, 0.06, 3.6, x + 2, 2.75, z, { rx: 0.11, tile: 2 });
      for (let x = -3.2; x < 51.5; x += 0.75) this.inst.place('bike', x, 0, z, Math.PI / 2 * (z < -60 ? 1 : -1) + Math.PI / 2);
    }
    this.mapShapes.push({ kind: 'shed', pts: [[-5, -65], [53, -65], [53, -56], [-5, -56]], label: 'Nhà xe HS', sub: '8' });
    // take a bicycle and ride it (E again to get off)
    for (let x = 0; x <= 48; x += 6) for (const z of [-55.4, -65.6]) this.addInteract({ type: 'bike', pos: new V3(x, 0, z), label: 'Lấy xe đạp – đạp quanh trường' });
    this.places.push({ name: 'Nhà xe học sinh', x: 24, z: -53, yaw: Math.PI });
    // teacher parking (9)
    for (let x = 58; x <= 72; x += 3.2) {
      b.box(M.steel, 0.1, 2.6, 0.1, x, 1.3, -48); b.box(M.steel, 0.1, 2.6, 0.1, x, 1.3, -54);
    }
    b.box(M.blueRoof, 16, 0.08, 7, 65, 2.65, -51, { tile: 2 });
    const r = rng(5);
    for (let x = 59.6; x < 72; x += 3.2) if (r() < 0.7) { this.inst.place('car', x, 0, -51, 0); this.coll.aabb(x - 0.9, x + 0.9, -53.2, -48.8, 0, 1.5); }
    this.mapShapes.push({ kind: 'shed', pts: [[57, -55], [73, -55], [73, -47], [57, -47]], label: 'Xe GV', sub: '9' });
    // guard house at the main gate (1)
    const G = (dx, dz) => front(70 + dx, -10.5 + dz), fry = FRONT.ry, [gx, gz] = G(0, 0);
    this.wall(M.ext, G(-2, -1.5), G(2, -1.5), 0, 3, [{ a0: 1, a1: 3, y0: 1, y1: 2.3 }]);
    this.wall(M.ext, G(2, -1.5), G(2, 1.5), 0, 3, [{ a0: 0.6, a1: 2.4, y0: 1, y1: 2.3 }]);
    this.wall(M.ext, G(2, 1.5), G(-2, 1.5), 0, 3, [{ a0: 0.8, a1: 1.8, y0: 0, y1: 2.2 }]);
    this.wall(M.ext, G(-2, 1.5), G(-2, -1.5), 0, 3, []);
    b.box(M.red, 4.8, 0.2, 3.8, gx, 3.1, gz, { ry: fry, tile: 2 });
    b.box(M.floor, 3.8, 0.05, 2.8, gx, 0.025, gz, { ry: fry, tile: 0.8 });
    { const [x, z] = G(1.2, 0); this.inst.place('chair', x, 0, z, -Math.PI / 2 + fry); this.seatAt(x, 0, z, -Math.PI / 2 + fry, 0.46); }
    { const [x, z] = G(0, 1.62); this.addLabel('Bảo vệ', 'Cổng chính', x, 2.6, z, fry); }
    // pump house (7) + water tank (B)
    const px = -108, pz = 36;
    this.wall(M.ext, [px - 3, pz - 2], [px + 3, pz - 2], 0, 3, []); this.wall(M.ext, [px + 3, pz - 2], [px + 3, pz + 2], 0, 3, [{ a0: 1.4, a1: 2.6, y0: 0, y1: 2.2 }]);
    this.wall(M.ext, [px + 3, pz + 2], [px - 3, pz + 2], 0, 3, []); this.wall(M.ext, [px - 3, pz + 2], [px - 3, pz - 2], 0, 3, []);
    b.box(M.roof, 6.6, 0.2, 4.6, px, 3.1, pz, { tile: 2 });
    b.geo(M.steel, new THREE.CylinderGeometry(2.2, 2.2, 4, 24), [px + 8, 4.5, pz]);
    for (const [dx, dz] of [[-1.5, -1.5], [1.5, -1.5], [-1.5, 1.5], [1.5, 1.5]]) b.box(M.metal, 0.15, 2.5, 0.15, px + 8 + dx, 1.25, pz + dz);
    this.coll.aabb(px + 6, px + 10, pz - 2, pz + 2, 0, 6);
    this.mapShapes.push({ kind: 'shed', pts: [[px - 3, pz - 2], [px + 10.5, pz - 2], [px + 10.5, pz + 2], [px - 3, pz + 2]], label: 'Bơm – bể nước', sub: '7·B' });
    // trees along the north side
    for (let x = -30; x <= 70; x += 10) this.tree(x, -66, 0.95, true, x % 20 ? 'green' : 'autumn');
    // the lawn of the southern part of the plot, and the old pitch ground
    const rs = rng(77);
    for (const [x0, x1, z0, z1, n] of [[20, 62, 67, 92, 16], [-118, -82, 56, 86, 14], [-112, -88, 2, 26, 7], [-100, -44, -34, -18, 0]]) for (let i = 0; i < n; i++) { const x = x0 + rs() * (x1 - x0), z = z0 + rs() * (z1 - z0); if (pointInPoly(x, z, FENCE)) this.tree(x, z, 0.85 + rs() * 0.5, true, rs() < 0.4 ? 'autumn' : 'green'); }
  }

  // ---------------------------------------------------------------- fence + gates 1 (east) and C (north)
  buildFence() {
    const M = this.M, b = this.b, { x1, z0 } = SITE;
    const run = (P, Q, gaps = []) => {
      const L = Math.hypot(Q[0] - P[0], Q[1] - P[1]);
      const pieces = []; let a = 0;
      for (const [g0, g1] of gaps.sort((p, q) => p[0] - q[0])) { if (g0 > a) pieces.push([a, g0]); a = g1; }
      if (a < L) pieces.push([a, L]);
      const at = (t) => [P[0] + (Q[0] - P[0]) * t / L, P[1] + (Q[1] - P[1]) * t / L];
      for (const [a0, a1] of pieces) {
        const A = at(a0), B = at(a1);
        b.span(M.ext, A, B, 0, 0.6, 0.25, { tile: 3 });
        b.span(M.metal, A, B, 1.9, 1.95, 0.05);
        for (let t = a0 + 0.1; t < a1; t += 0.2) { const p = at(t); b.box(M.metal, 0.025, 1.3, 0.025, p[0], 1.25, p[1]); }
        for (let t = a0; t <= a1 + 0.01; t += 3) { const p = at(Math.min(t, a1)); b.box(M.ext, 0.35, 2.1, 0.35, p[0], 1.05, p[1], { tile: 3 }); }
        this.coll.seg(A, B, 0.35, 0, 2.2);
      }
    };
    // the fence follows the real plot; openings: north gate (C), main gate (1), the gate to the boat landing
    const GATES = [[30, z0, 4], [...front(x1, 0), 7], [DOCK.x, 140.4, 2]];
    for (let i = 0; i < FENCE.length; i++) {
      const P = FENCE[i], Q = FENCE[(i + 1) % FENCE.length], dx = Q[0] - P[0], dz = Q[1] - P[1], L = Math.hypot(dx, dz), gaps = [];
      for (const [gx, gz, hw] of GATES) { const t = ((gx - P[0]) * dx + (gz - P[1]) * dz) / L, d = Math.abs((gx - P[0]) * dz - (gz - P[1]) * dx) / L; if (d < 1 && t > 0 && t < L) gaps.push([Math.max(0, t - hw), Math.min(L, t + hw)]); }
      run(P, Q, gaps);
    }
    this.mapShapes.push({ kind: 'fence', pts: FENCE });
    // main gate (1): pillars, arch beam and the blue school sign
    const gx = x1, fry = FRONT.ry, fbox = (mat, sx, sy, sz, x, y, z, tile = 1) => { const [a, c] = front(x, z); b.box(mat, sx, sy, sz, a, y, c, { ry: fry, tile }); };      // (front coordinates)
    for (const z of [-7.4, 7.4]) { fbox(M.ext, 0.9, 4.8, 0.9, gx, 2.4, z, 3); this.coll.add(...front(gx, z), 0.45, 0.45, FRONT.dx, FRONT.dz, 0, 4.8); }
    fbox(M.white, 0.8, 1.0, 15.6, gx, 4.6, 0, 3);
    fbox(M.orange, 1.1, 0.14, 16.2, gx, 5.15, 0, 2);
    const tex = T.schoolSignTexture();
    for (const [dx, ry] of [[0.41, Math.PI / 2], [-0.41, -Math.PI / 2]]) {
      const s = new THREE.Mesh(new THREE.PlaneGeometry(13, 0.86), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5 }));
      const [sx, sz] = front(gx + dx, 0); s.position.set(sx, 4.6, sz); s.rotation.y = ry + fry; this.root.add(s);
    }
    fbox(M.metal, 0.1, 1.8, 4.5, gx + 0.5, 0.95, 10.5); fbox(M.metal, 0.1, 1.8, 4.5, gx + 0.5, 0.95, -10.5);
    this.addInteract({ type: 'map', pos: new V3(front(gx - 3, 9)[0], 0, front(gx - 3, 9)[1]), label: 'Xem bản đồ trường' });
    {   // the map board inside the gate: the plan of the school is printed on both faces, readable while walking past
      const bx = gx - 3, bz = 9.8, BW = 3.3, BH = 2.3, cy = 1.85, cv = document.createElement('canvas'); cv.width = 1320; cv.height = 920;
      const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
      fbox(M.woodDark, 0.14, BH + 0.24, BW + 0.24, bx, cy, bz);
      for (const dz of [-BW / 2 + 0.2, BW / 2 - 0.2]) fbox(M.woodDark, 0.16, cy - BH / 2, 0.16, bx, (cy - BH / 2) / 2, bz + dz);
      fbox(M.orange, 0.5, 0.1, BW + 0.6, bx, cy + BH / 2 + 0.2, bz);
      for (const [dx, ry] of [[0.075, Math.PI / 2], [-0.075, -Math.PI / 2]]) {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(BW, BH), new THREE.MeshBasicMaterial({ map: tex, color: 0xd8d8d8, toneMapped: false }));
        const [mx, mz] = front(bx + dx, bz); m.position.set(mx, cy, mz); m.rotation.y = ry + fry; this.root.add(m);
      }
      this.coll.add(...front(bx, bz), BW / 2 + 0.1, 0.12, FRONT.dx, FRONT.dz, 0, cy + BH / 2 + 0.3);
      Promise.resolve().then(() => {      // drawn once every building has put its outline on the plan
        const g = cv.getContext('2d'), W = cv.width, H = cv.height, V = { x0: -152, x1: 124, z0: -92, z1: 154 }, MW = 960, sc = Math.min((MW - 40) / (V.x1 - V.x0), (H - 110) / (V.z1 - V.z0));
        const ox = 20 + ((MW - 40) - (V.x1 - V.x0) * sc) / 2, oy = 90, S = (x, z) => [ox + (x - V.x0) * sc, oy + (z - V.z0) * sc];
        const poly = (pts) => { g.beginPath(); pts.forEach(([x, z], i) => { const [a, c] = S(x, z); i ? g.lineTo(a, c) : g.moveTo(a, c); }); g.closePath(); };
        const COL = { water: '#3f8fa3', building: '#fbf6ea', paving: '#d5d8dc', pitch: '#4bab4a', court: '#3aa65a', garden: '#8cc66f', shed: '#3f7fd0', gate: '#e9782b' };
        g.fillStyle = '#fffdf6'; g.fillRect(0, 0, W, H);
        g.fillStyle = '#1e5bb8'; g.fillRect(0, 0, W, 70); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = 'bold 40px "Segoe UI", Arial'; g.fillText('SƠ ĐỒ TRƯỜNG THPT TÙNG THIỆN', W / 2, 37);
        g.save(); g.beginPath(); g.rect(14, 80, MW - 28, H - 94); g.clip();
        g.fillStyle = '#9ccb7c'; g.fillRect(14, 80, MW - 28, H - 94);
        g.strokeStyle = '#6b6f75'; g.lineWidth = 12 * sc; g.beginPath(); let [a, c] = S(...EAST[0]); g.moveTo(a, c); for (const q of EAST.slice(1)) { [a, c] = S(...q); g.lineTo(a, c); } [a, c] = S(-300, -78); g.moveTo(a, c); [a, c] = S(114, -78); g.lineTo(a, c); g.stroke();
        const order = ['water', 'paving', 'garden', 'pitch', 'court', 'shed', 'building', 'gate'], shapes = this.mapShapes.filter(q => q.kind !== 'fence').sort((p, q) => order.indexOf(p.kind) - order.indexOf(q.kind));
        for (const sh of shapes) { poly(sh.pts); g.fillStyle = sh.color && sh.kind === 'building' ? sh.color : COL[sh.kind] || '#ccc'; g.fill(); if (sh.kind === 'building') { g.strokeStyle = '#c2571a'; g.lineWidth = 3; g.stroke(); } }
        const fence = this.mapShapes.find(q => q.kind === 'fence'); if (fence) { g.strokeStyle = '#333'; g.setLineDash([10, 6]); g.lineWidth = 2.5; poly(fence.pts); g.stroke(); g.setLineDash([]); }
        for (const sh of shapes) {
          if (!sh.label) continue;
          const cx = sh.pts.reduce((t, p) => t + p[0], 0) / sh.pts.length, cz = sh.pts.reduce((t, p) => t + p[1], 0) / sh.pts.length, [x, y] = S(cx, cz);
          g.font = 'bold 22px "Segoe UI", Arial'; g.lineWidth = 5; g.strokeStyle = 'rgba(255,255,255,.9)'; g.strokeText(sh.label, x, y - (sh.sub ? 11 : 0)); g.fillStyle = '#16233d'; g.fillText(sh.label, x, y - (sh.sub ? 11 : 0));
          if (sh.sub) { g.font = '17px "Segoe UI", Arial'; g.strokeText(sh.sub, x, y + 13); g.fillText(sh.sub, x, y + 13); }
        }
        const [hx, hy] = S(...front(bx, bz)); g.fillStyle = '#e02020'; g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); g.arc(hx, hy, 13, 0, Math.PI * 2); g.fill(); g.stroke();
        g.font = 'bold 20px "Segoe UI", Arial'; g.textAlign = 'right'; g.lineWidth = 5; g.strokeStyle = '#fff'; g.strokeText('Bạn đang ở đây', hx - 20, hy + 26); g.fillStyle = '#c01515'; g.fillText('Bạn đang ở đây', hx - 20, hy + 26);
        g.restore(); g.strokeStyle = '#1e5bb8'; g.lineWidth = 4; g.strokeRect(14, 80, MW - 28, H - 94);
        // legend
        g.textAlign = 'left'; g.fillStyle = '#16233d'; g.font = 'bold 28px "Segoe UI", Arial'; g.fillText('CHÚ GIẢI', MW + 14, 112);
        const key = [['#fbf6ea', 'Nhà học, nhà làm việc'], ['#4bab4a', 'Sân bóng, sân thể thao'], ['#8cc66f', 'Vườn cây, bồn hoa'], ['#d5d8dc', 'Sân lát gạch'], ['#3f8fa3', 'Hồ nước'], ['#3f7fd0', 'Nhà để xe'], ['#e9782b', 'Cổng trường'], ['#6b6f75', 'Đường phố']];
        key.forEach(([col, t], i) => { const y = 160 + i * 52; g.fillStyle = col; g.fillRect(MW + 14, y - 16, 44, 32); g.strokeStyle = '#555'; g.lineWidth = 1.5; g.strokeRect(MW + 14, y - 16, 44, 32); g.fillStyle = '#16233d'; g.font = '600 23px "Segoe UI", Arial'; g.fillText(t, MW + 70, y); });
        g.fillStyle = '#e02020'; g.beginPath(); g.arc(MW + 36, 160 + key.length * 52, 12, 0, Math.PI * 2); g.fill(); g.fillStyle = '#16233d'; g.fillText('Bạn đang ở đây', MW + 70, 160 + key.length * 52);
        g.font = '600 20px "Segoe UI", Arial'; g.fillStyle = '#222';
        ['Nhấn E trước bảng để mở', 'bản đồ lớn, xem bạn bè và', 'dịch chuyển nhanh.', '', 'Phím M: mở bản đồ ở mọi nơi.'].forEach((t, i) => g.fillText(t, MW + 14, 690 + i * 28));
        tex.needsUpdate = true;
      });
    }
    this.places.push({ name: 'Cổng chính (1)', x: front(gx - 4, 0)[0], z: front(gx - 4, 0)[1], yaw: Math.PI / 2 + fry });
    // north gate (C)
    for (const x of [25.5, 34.5]) { b.box(M.ext, 0.8, 3.6, 0.8, x, 1.8, z0, { tile: 3 }); this.coll.aabb(x - 0.4, x + 0.4, z0 - 0.4, z0 + 0.4, 0, 3.6); }
    b.box(M.white, 9.8, 0.7, 0.7, 30, 3.5, z0, { tile: 3 });
    this.places.push({ name: 'Cổng phụ (C)', x: 30, z: z0 + 4, yaw: Math.PI });
    this.mapShapes.push({ kind: 'gate', pts: [front(gx - 1, -7.5), front(gx + 1, -7.5), front(gx + 1, 7.5), front(gx - 1, 7.5)], label: 'Cổng 1' });
    this.mapShapes.push({ kind: 'gate', pts: [[25.5, z0 - 1], [34.5, z0 - 1], [34.5, z0 + 1], [25.5, z0 + 1]], label: 'C' });
  }

  // ---------------------------------------------------------------- rooms
  furnish(room, f, uL, vL, y, top, ctx) {
    const t = room.type;
    const step = t === 'wc' ? 3 : 2.6;
    for (let u = 1.4; u < uL - 0.7; u += step) for (const v of t === 'wc' ? [vL / 2] : [vL * 0.3, vL * 0.72]) this.addTube(f, u, v, top);
    const [lx, lz] = f.p(uL / 2, vL / 2);
    this.interiorLightSpots.push(new V3(lx, top - 0.6, lz));
    // teleport point (map, M) in the corridor in front of every special-subject room, facing into it
    if (ctx?.corridorPoint && ['lab', 'it', 'lang', 'music', 'art', 'stem', 'library', 'medical'].includes(t)) {
      const [cx, cz] = ctx.corridorPoint;
      this.roomPlaces = this.roomPlaces || [];
      this.roomPlaces.push({ name: room.label + (t === 'library' ? ' – ' + room.sub : '') + ' · Tầng ' + (ctx.k + 1), x: cx, z: cz, y, yaw: Math.atan2(-(lx - cx), -(lz - cz)), room: true, f, uL, vL });
    }
    // remember every teaching room: teachers.js puts each subject's teacher at the front of one
    if (!['wc', 'hallway'].includes(t)) (this.roomSpots = this.roomSpots || []).push({ type: t, lab: room.lab, label: room.label, sub: room.sub, f, uL, vL, y, floor: ctx?.k ?? 0 });
    switch (t) {
      case 'class': case 'lang': return this.fClass(f, uL, vL, y, top, room);
      case 'lab': return this.fLab(f, uL, vL, y, top, room);
      case 'it': return this.fIT(f, uL, vL, y, top, room);
      case 'music': return this.fMusic(f, uL, vL, y, top, room);
      case 'art': return this.fArt(f, uL, vL, y, top, room);
      case 'stem': return this.fStem(f, uL, vL, y, top, room);
      case 'library': return this.fLibrary(f, uL, vL, y, top, room);
      case 'meeting': case 'teachers': return this.fMeeting(f, uL, vL, y, top, room);
      case 'office': case 'union': return this.fOffice(f, uL, vL, y, top, room);
      case 'medical': return this.fMedical(f, uL, vL, y, top, room);
      case 'wc': return this.fWC(f, uL, vL, y, top, room);
      case 'hallway': return this.fHall(f, uL, vL, y, top, room);
    }
    void ctx;
  }

  boardWall(f, uL, vL, y, room, { chalk = true, screen = 'class' } = {}) {
    const M = this.M, bv = vL / 2;
    if (chalk) {
      this.plane(M.chalk, 3.4, 1.15, f, 0.12, bv - 0.7, y + 1.55, 1, 0);
      this.boxIn(M.woodDark, f, 0.1, 0.16, bv - 2.45, bv + 1.05, y + 0.95, y + 0.99);
      this.plane(M.banner, 3.6, 0.36, f, 0.12, bv - 0.7, y + 2.6, 1, 0);
    }
    if (screen) this.screenAt(screen, f, 0.12, chalk ? bv + 2.2 : bv, y + 1.55, room.label);
  }
  addFans(f, uL, vL, top) {
    for (const u of [uL * 0.33, uL * 0.7]) {
      const [x, z] = f.p(u, vL / 2);
      this.b.box(this.M.metal, 0.03, 0.4, 0.03, x, top - 0.2, z);
      this.fans.push(new V3(x, top - 0.42, z));
    }
  }
  fClass(f, uL, vL, y, top, room) {
    const M = this.M;
    this.boardWall(f, uL, vL, y, room);
    this.boxIn(M.floor, f, 0.1, 1.6, 0.6, vL - 0.6, y, y + 0.18, { tile: 0.8 });
    this.fl.poly(quad(f, 0.1, 1.6, 0.6, vL - 0.6), y + 0.18);
    const ty = this.put('tdesk', f, 0.95, 1.5, y + 0.18, 1, 0);
    this.coll.frameBox(f, 0.62, 1.28, 0.8, 2.2, y, y + 0.95);
    this.seatLocal(f, 0.95, 1.5, y + 0.18, ty, 0, 0.55, 0.46);
    const sy = f.yaw(-1, 0);
    for (let u = 2.7; u + 0.75 < uL - 0.4; u += 1.25) for (const dv of [-2.3, 0, 2.3]) {
      const v = vL / 2 + dv;
      this.put('desk2', f, u, v, y, -1, 0);
      this.coll.frameBox(f, u - 0.23, u + 0.23, v - 0.6, v + 0.6, y, y + 0.76);
      for (const sx of [-0.3, 0.3]) this.seatLocal(f, u, v, y, sy, sx, 0.5, 0.46);
    }
    this.plane(M.cork, 2.4, 1.4, f, uL - 0.12, vL / 2, y + 1.8, -1, 0);
    this.put('cabinet', f, uL - 0.35, vL - 1.2, y, -1, 0);
    this.coll.frameBox(f, uL - 0.6, uL - 0.1, vL - 2.0, vL - 0.4, y, y + 1.9);
    this.addFans(f, uL, vL, top);
  }
  fLab(f, uL, vL, y, top, room) {
    const LAB_LABEL = { chem: 'Làm thí nghiệm Hóa (ống nghiệm, đèn cồn, buret)', phys: 'Làm thí nghiệm Lý (mạch điện, con lắc, thấu kính)', bio: 'Soi kính hiển vi' };
    this.boardWall(f, uL, vL, y, room);
    const ty = this.put('tdesk', f, 0.95, 1.5, y, 1, 0);
    this.coll.frameBox(f, 0.62, 1.28, 0.8, 2.2, y, y + 0.95);
    this.seatLocal(f, 0.95, 1.5, y, ty, 0, 0.55, 0.46);
    const sy = f.yaw(-1, 0);
    for (let u = 2.6; u + 1.2 < uL; u += 1.9) for (const dv of [-1.75, 1.75]) {
      const v = vL / 2 + dv;
      this.put('labBench', f, u, v, y, -1, 0);
      this.put((room.lab || 'chem') + 'Set', f, u, v, y, -1, 0);   // full set of equipment on every bench
      if (room.lab === 'bio') for (const lx of [-0.7, 0.6]) { const [ox, oz] = rotY(lx, 0.1, sy), [x, z] = f.p(u, v); this.inst.place('microscope', x + ox, y, z + oz, sy); }
      this.coll.frameBox(f, u - 0.4, u + 0.4, v - 1.25, v + 1.25, y, y + 0.95);
      for (const lx of [-0.8, 0, 0.8]) {
        const [ox, oz] = rotY(lx, 0.68, sy), [x, z] = f.p(u, v);
        this.inst.place('stool', x + ox, y, z + oz, sy);
        this.seatAt(x + ox, y, z + oz, sy, 0.68, 'Ngồi vào bàn thí nghiệm').act = room.lab || 'chem';
      }
      { const [bx, bz] = f.p(u + 0.75, v); this.addInteract({ type: 'act', act: room.lab || 'chem', pos: new V3(bx, y, bz), label: LAB_LABEL[room.lab || 'chem'] }); }
    }
    if (room.lab === 'chem') { this.boxIn(this.M.white, f, uL - 1.0, uL - 0.15, 0.4, 1.8, y, y + 2.2, { collide: true }); this.boxIn(this.M.glass, f, uL - 1.05, uL - 1.0, 0.45, 1.75, y + 0.9, y + 1.8); }
    this.put('cabinet', f, uL - 0.35, vL - 1.2, y, -1, 0);
    this.coll.frameBox(f, uL - 0.6, uL - 0.1, vL - 2.0, vL - 0.4, y, y + 1.9);
    { const [kx, kz] = f.p(uL - 1.2, vL - 1.2); this.addInteract({ type: 'labkit', lab: room.lab || 'chem', pos: new V3(kx, y, kz), label: 'Xem tủ dụng cụ – hóa chất thí nghiệm' }); }
    // wall posters (back wall), safety kit, anatomy models
    const poster = room.lab === 'chem' ? this.M.periodic : room.lab === 'phys' ? this.M.posterPhys : this.M.posterBio;
    if (room.lab === 'chem') this.plane(poster, 2.6, 1.42, f, uL - 0.12, vL / 2 - 0.3, y + 1.85, -1, 0);
    else this.plane(poster, 1.1, 1.42, f, uL - 0.12, vL / 2 - 0.3, y + 1.75, -1, 0);
    this.plane(this.M.posterSafety, 0.85, 1.1, f, uL - 0.12, vL / 2 + 1.9, y + 1.7, -1, 0);
    this.put('extinguisher', f, uL - 0.2, vL - 2.35, y, -1, 0);
    if (room.lab === 'bio') { this.put('skeleton', f, uL - 0.55, 0.65, y, -1, 0); }
    if (room.lab === 'phys') { this.put('rtable', f, uL - 0.75, 1.2, y, -1, 0); this.put('physSet', f, uL - 0.75, 1.2, y - 0.13, -1, 0); }
  }
  fIT(f, uL, vL, y, top, room) {
    this.boardWall(f, uL, vL, y, room, { chalk: false });
    const sy = f.yaw(-1, 0);
    for (let u = 2.2; u + 0.9 < uL; u += 1.55) for (const dv of [-2.0, 0, 2.0]) {
      const v = vL / 2 + dv;
      if (Math.abs(dv) < 0.1 && u < 2.5) continue;
      this.put('pcDesk', f, u, v, y, -1, 0);
      this.coll.frameBox(f, u - 0.3, u + 0.3, v - 0.8, v + 0.8, y, y + 0.8);
      for (const lx of [-0.4, 0.4]) {
        const [ox, oz] = rotY(lx, 0.55, sy), [x, z] = f.p(u, v);
        this.inst.place('chairBlue', x + ox, y, z + oz, sy);
        this.seatAt(x + ox, y, z + oz, sy, 0.46, 'Ngồi vào máy tính – Gemini AI, tra cứu bài tập').pc = true;
      }
    }
    // teacher station (PC + printer), server rack, rules poster
    const ty = this.put('tdesk', f, 0.95, vL - 1.6, y, 1, 0);
    this.coll.frameBox(f, 0.62, 1.28, vL - 2.3, vL - 0.9, y, y + 0.78);
    this.seatLocal(f, 0.95, vL - 1.6, y, ty, 0, 0.55, 0.46, 'Máy giáo viên').pc = true;
    this.put('printer', f, 0.4, vL - 0.5, y + 0.0, 1, 0);
    this.put('rack', f, uL - 0.4, 0.45, y, -1, 0);
    this.plane(this.M.posterIT, 0.95, 1.22, f, uL - 0.12, vL / 2, y + 1.7, -1, 0);
    this.put('extinguisher', f, uL - 0.2, vL - 0.4, y, -1, 0);
  }
  /** Put a usable piece of equipment; the interaction point is in front of it (local +z). */
  usable(name, f, u, v, y, fu, fv, it, dist = 0.85) {
    const yaw = this.put(name, f, u, v, y, fu, fv);
    const [px, pz] = f.p(u, v), [ox, oz] = rotY(0, dist, yaw);
    this.addInteract({ ...it, pos: new V3(px + ox, y, pz + oz) });
    return yaw;
  }
  fMusic(f, uL, vL, y, top, room) {
    this.boardWall(f, uL, vL, y, room);
    this.usable('piano', f, 1.1, 1.3, y, 1, 0, { type: 'inst', inst: 'piano', label: 'Chơi đàn piano' }, 0.75);
    this.coll.frameBox(f, 0.8, 1.4, 0.55, 2.05, y, y + 1.3);
    this.usable('organ', f, 0.9, vL - 1.3, y, 1, 0, { type: 'inst', inst: 'organ', label: 'Chơi đàn organ' }, 0.6);
    this.usable('drumKit', f, uL - 1.1, 1.35, y, -1, 0, { type: 'inst', inst: 'drums', label: 'Chơi bộ trống' }, 0.8);
    this.usable('xylophone', f, uL - 0.9, vL / 2 + 0.2, y, -1, 0, { type: 'inst', inst: 'xylo', label: 'Gõ đàn mộc cầm (xylophone)' }, 0.6);
    this.usable('danTranh', f, uL - 0.9, vL - 1.25, y, -1, 0, { type: 'inst', inst: 'tranh', label: 'Gảy đàn tranh' }, 0.65);
    for (const u of [2.9, 3.7, 4.5]) this.usable('guitarStand', f, u, 0.35, y, 0, 1, { type: 'inst', inst: 'guitar', label: 'Chơi đàn guitar' }, 0.7);
    for (const v of [0.4, vL - 0.4]) this.put('speaker', f, 0.4, v, y, 1, 0);
    const sy = f.yaw(-1, 0);
    for (let u = 2.9; u < uL - 2.3; u += 1.2) for (let v = 1.5; v < vL - 0.8; v += 0.85) {
      const [x, z] = f.p(u, v);
      this.inst.place('chair', x, y, z, sy); this.seatAt(x, y, z, sy, 0.46);
      if (u < 3.5) { const [ox, oz] = rotY(0, -0.55, sy); this.inst.place('musicStand', x + ox, y, z + oz, sy); }
    }
  }
  fArt(f, uL, vL, y, top, room) {
    this.boardWall(f, uL, vL, y, room);
    this.boxIn(this.M.white, f, 1.0, 1.8, vL / 2 - 0.5, vL / 2 + 0.5, y, y + 0.8, { collide: true });
    this.boxIn(this.M.orange, f, 1.2, 1.5, vL / 2 - 0.2, vL / 2 + 0.1, y + 0.8, y + 1.1);
    const sy = f.yaw(-1, 0);
    for (let u = 3.0; u < uL - 0.8; u += 1.6) for (let v = 1.3; v < vL - 0.9; v += 1.5) {
      const [x, z] = f.p(u, v);
      this.inst.place('easel', x, y, z, sy);
      const [ox, oz] = rotY(0, 0.75, sy);
      this.inst.place('stool', x + ox, y, z + oz, sy); this.seatAt(x + ox, y, z + oz, sy, 0.68, 'Ngồi vẽ tranh').act = 'paint';
      this.coll.frameBox(f, u - 0.25, u + 0.2, v - 0.35, v + 0.35, y, y + 1.6);
    }
  }
  fStem(f, uL, vL, y, top, room) {
    this.boardWall(f, uL, vL, y, room, { chalk: false });
    let k = 0;
    for (let u = 2.9; u < uL - 2.4; u += 2.8) for (const v of [vL * 0.3, vL * 0.72]) {
      const [cx, cz] = f.p(u, v);
      this.inst.place('roundTable', cx, y, cz, 0);
      this.coll.add(cx, cz, 0.75, 0.75, 1, 0, y, y + 0.8);
      this.inst.place(k % 3 === 2 ? 'drone' : 'robot', cx, y + 0.76, cz, f.yaw(-1, 0) + k);
      this.addInteract({ type: 'act', act: 'robot', pos: new V3(cx, y, cz), label: 'Lập trình robot' });
      for (let a = 0; a < TAU; a += TAU / 4) {
        const sx = cx + Math.cos(a) * 1.1, sz = cz + Math.sin(a) * 1.1, yaw = Math.atan2(Math.cos(a), Math.sin(a));
        this.inst.place('chair', sx, y, sz, yaw); this.seatAt(sx, y, sz, yaw, 0.46, 'Ngồi lập trình robot').act = 'robot';
      }
      k++;
    }
    // workbenches with pegboard, Arduino, breadboard, multimeter, soldering station
    for (const v of [vL * 0.28, vL * 0.72]) this.usable('stemBench', f, uL - 0.55, v, y, -1, 0, { type: 'act', act: 'circuit', label: 'Lắp mạch điện – đo bằng đồng hồ vạn năng' }, 0.75);
    // 3D printers on the side table near the board
    this.put('rtable', f, 1.0, vL - 1.0, y, 1, 0);
    this.coll.frameBox(f, 0.6, 1.4, vL - 1.5, vL - 0.5, y, y + 0.78);
    for (const dv of [-0.3, 0.3]) { const [x, z] = f.p(1.0, vL - 1.0 + dv); this.inst.place('printer3d', x, y + 0.76, z, f.yaw(1, 0)); }
    { const [x, z] = f.p(1.7, vL - 1.0); this.addInteract({ type: 'act', act: 'printer', pos: new V3(x, y, z), label: 'Dùng máy in 3D' }); }
  }  fLibrary(f, uL, vL, y, top, room) {
    const M = this.M;
    this.screenAt('lib', f, 0.12, vL / 2, y + 1.55, room.sub);
    for (let u = 1.3; u + 1 < uL; u += 2.05) {
      this.put('shelf', f, u, vL - 0.3, y, 0, -1);
      this.coll.frameBox(f, u - 0.98, u + 0.98, vL - 0.48, vL - 0.12, y, y + 2.2);
      const [x, z] = f.p(u, vL - 1.1);
      this.addInteract({ type: 'book', pos: new V3(x, y, z), label: 'Lấy sách tham khảo' });
    }
    for (let u = 2.4; u + 1.1 < uL; u += 2.6) for (const v of [2.0, 4.3]) {
      if (v + 1.4 > vL - 0.6) continue;
      const [x, z] = f.p(u, v), yaw = f.yaw(0, -1);
      this.inst.place('rtable', x, y, z, yaw);
      this.coll.frameBox(f, u - 1.0, u + 1.0, v - 0.45, v + 0.45, y, y + 0.77);
      for (const lz of [-0.68, 0.68]) for (const lx of [-0.5, 0.5]) {
        const cy = lz > 0 ? yaw : yaw + Math.PI, [ox, oz] = rotY(lx, lz, yaw);
        this.inst.place('chair', x + ox, y, z + oz, cy); this.seatAt(x + ox, y, z + oz, cy, 0.46);
      }
    }
    if (!room.quiet) { this.boxIn(M.woodDark, f, uL - 1.6, uL - 0.4, 0.5, 1.2, y, y + 1.0, { collide: true }); }
    this.plane(M.banner, 3.6, 0.36, f, 0.12, vL / 2, y + 2.5, 1, 0);
  }
  fMeeting(f, uL, vL, y, top, room) {
    const M = this.M;
    if (room.type === 'meeting') this.screenAt('hall', f, 0.12, vL / 2, y + 1.6, room.label);
    else this.plane(M.cork, 3, 1.4, f, 0.12, vL / 2, y + 1.7, 1, 0);
    const u0 = 1.8, u1 = uL - 1.2, v0 = vL / 2 - 0.6, v1 = vL / 2 + 0.6;
    this.boxIn(M.woodDark, f, u0, u1, v0, v1, y + 0.72, y + 0.77);
    this.boxIn(M.woodDark, f, u0 + 0.2, u1 - 0.2, vL / 2 - 0.05, vL / 2 + 0.05, y, y + 0.72);
    this.coll.frameBox(f, u0, u1, v0, v1, y, y + 0.8);
    for (let u = u0 + 0.5; u < u1 - 0.3; u += 0.85) for (const [v, fv] of [[v0 - 0.45, 1], [v1 + 0.45, -1]]) {
      const [x, z] = f.p(u, v), yaw = f.yaw(0, fv);
      this.inst.place('chairBlue', x, y, z, yaw); this.seatAt(x, y, z, yaw, 0.46);
    }
    this.plane(M.flag, 1.5, 1.0, f, uL - 0.12, vL / 2, y + 2.0, -1, 0);
    this.put('cabinet', f, 0.4, vL - 0.8, y, 1, 0); this.coll.frameBox(f, 0.15, 0.65, vL - 1.6, vL, y, y + 1.9);
  }
  fOffice(f, uL, vL, y, top, room) {
    const M = this.M;
    const dy = this.put('tdesk', f, uL / 2, vL - 1.6, y, 0, -1);
    this.coll.frameBox(f, uL / 2 - 0.7, uL / 2 + 0.7, vL - 1.95, vL - 1.25, y, y + 0.8);
    this.seatLocal(f, uL / 2, vL - 1.6, y, dy, 0, 0.55, 0.46);
    for (const du of [-0.45, 0.45]) { const [x, z] = f.p(uL / 2 + du, vL - 2.5), yaw = f.yaw(0, 1); this.inst.place('chairBlue', x, y, z, yaw); this.seatAt(x, y, z, yaw, 0.46); }
    this.plane(M.flag, 1.5, 1.0, f, uL / 2, vL - 0.12, y + 2.0, 0, -1);
    const sofaYaw = this.put('sofa', f, 1.2, 2.6, y, 1, 0);
    for (const lx of [-0.6, 0, 0.6]) this.seatLocal(f, 1.2, 2.6, y, sofaYaw, lx, 0.05, 0.44);
    this.coll.frameBox(f, 0.75, 1.65, 1.6, 3.6, y, y + 0.5);
    this.boxIn(M.woodDark, f, 2.0, 2.8, 2.2, 3.0, y, y + 0.42, { collide: true });
    this.put('cabinet', f, uL - 0.35, 1.6, y, -1, 0); this.coll.frameBox(f, uL - 0.6, uL - 0.1, 0.8, 2.4, y, y + 1.9);
    this.put('pot', f, uL - 0.6, vL - 0.6, y, 0, 1);
    if (room.principal) { const [hx, hz] = f.p(uL / 2, vL - 2.9); this.addInteract({ type: 'honor', pos: new V3(hx, y, hz), label: 'Xem Bảng vàng thành tích' }); }
    if (room.type === 'union') this.plane(M.banner, 3.2, 0.32, f, 0.12, vL / 2, y + 2.4, 1, 0);
  }
  fMedical(f, uL, vL, y, top, room) {
    for (let u = 1.4; u < uL - 1; u += 2.2) {
      const yaw = this.put('bed', f, u, vL - 1.3, y, 0, -1);
      this.coll.frameBox(f, u - 0.45, u + 0.45, vL - 2.3, vL - 0.3, y, y + 0.55);
      this.seatLocal(f, u, vL - 1.3, y, yaw, 0, 0.2, 0.62, 'Nằm nghỉ');
    }
    this.put('cabinet', f, 0.35, 1.8, y, 1, 0); this.coll.frameBox(f, 0.1, 0.6, 1.0, 2.6, y, y + 1.9);
    const dy = this.put('tdesk', f, uL - 1.2, 1.5, y, -1, 0);
    this.coll.frameBox(f, uL - 1.55, uL - 0.85, 0.8, 2.2, y, y + 0.8);
    this.seatLocal(f, uL - 1.2, 1.5, y, dy, 0, 0.55, 0.46);
  }
  fWC(f, uL, vL, y) {
    const M = this.M;
    for (let u = 0.1; u < uL - 0.9; u += 1.1) {
      this.boxIn(M.lightBlue, f, u, u + 0.05, vL - 1.6, vL, y, y + 2.0, { collide: true });
      this.boxIn(M.porcelain, f, u + 0.35, u + 0.75, vL - 0.7, vL - 0.15, y, y + 0.42);
    }
    for (let u = 0.6; u < uL - 0.5; u += 0.9) this.put('sink', f, u, 0.45, y, 0, 1);
    this.boxIn(M.steel, f, 0.3, uL - 0.3, 0.11, 0.13, y + 1.1, y + 1.9);
  }
  fHall(f, uL, vL, y, top, room) {
    for (const v of [1.5, vL - 1.5]) {
      const [x, z] = f.p(uL / 2, v), yaw = f.yaw(0, v < vL / 2 ? 1 : -1);
      this.inst.place('parkBench', x, y, z, yaw + Math.PI);
      for (const dx of [-0.4, 0.4]) { const [ox, oz] = rotY(dx, -0.05, yaw + Math.PI); this.seatAt(x + ox, y, z + oz, yaw + Math.PI, 0.46); }
    }
    for (const u of [0.5, uL - 0.5]) this.put('pot', f, u, vL / 2 - 2, y, 1, 0);
  }

  // ---------------------------------------------------------------- trees, fans, balls
  tree(x, z, s = 1, collide = true, kind = 'green', y0 = 0) {
    const h = 3.6 * s;
    this.b.geo(this.M.bark, new THREE.CylinderGeometry(0.13 * s, 0.22 * s, h, 8, 1), [x, y0 + h / 2, z]);
    let seed = (Math.floor((x * 31 + z * 17) * 100) | 0) & 0x7fffffff || 7;
    const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
    // branches start ON the trunk and grow outward/upward into the crown (no floating sticks)
    for (let i = 0; i < 3; i++) {
      const a = rnd() * TAU, len = 1.5 * s, by = y0 + h * (0.68 + rnd() * 0.2);
      const dir = new V3(Math.cos(a) * 0.72, 0.7, Math.sin(a) * 0.72).normalize();
      const g = new THREE.CylinderGeometry(0.045 * s, 0.08 * s, len, 5);
      g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), dir));
      this.b.geo(this.M.bark, g, [x + dir.x * len / 2, by + dir.y * len / 2, z + dir.z * len / 2]);
    }
    const hue = kind === 'autumn' ? [0.02 + rnd() * 0.09, 0.7, 0.45] : [0.25 + rnd() * 0.06, 0.45, 0.38];
    const cy = y0 + h + 0.8 * s, rx = 2.6 * s, ry = 1.8 * s;
    for (let i = 0; i < 70; i++) {
      const u = rnd() * 2 - 1, th = rnd() * TAU, r = Math.cbrt(rnd());
      this.leafCards.push({ p: [x + Math.sqrt(1 - u * u) * Math.cos(th) * rx * r, cy + u * ry * r, z + Math.sqrt(1 - u * u) * Math.sin(th) * rx * r], r: [rnd() * Math.PI, rnd() * Math.PI, rnd() * Math.PI], s: (1.2 + rnd() * 0.8) * s, hue });
    }
    if (collide) this.coll.aabb(x - 0.3 * s, x + 0.3 * s, z - 0.3 * s, z + 0.3 * s, y0, y0 + h);
  }
  leafClump(x, y, z, size, hue) {
    for (let i = 0; i < 6; i++) this.leafCards.push({ p: [x + (Math.random() - 0.5) * size, y + Math.random() * 0.4, z + (Math.random() - 0.5) * size * 1.4], r: [Math.random() * 3, Math.random() * 3, Math.random() * 3], s: 1.0, hue: [hue, 0.5, 0.35] });
  }
  finishTrees() {
    if (!this.leafCards.length) return;
    const lt = T.leafClusterTexture();
    const mat = new THREE.MeshStandardMaterial({ map: lt, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.85 });
    const inst = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), mat, this.leafCards.length);
    const mtx = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
    this.leafCards.forEach((l, i) => {
      q.setFromEuler(new THREE.Euler(...l.r));
      mtx.compose(new V3(...l.p), q, new V3(l.s, l.s, l.s)); inst.setMatrixAt(i, mtx);
      c.setHSL(l.hue[0] + (Math.random() - 0.5) * 0.03, l.hue[1], l.hue[2] + Math.random() * 0.16); inst.setColorAt(i, c);
    });
    inst.castShadow = true; inst.receiveShadow = true;
    inst.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: lt, alphaTest: 0.45 });
    inst.computeBoundingSphere();
    this.root.add(inst); this.leaves = inst;
  }
  buildFans() {
    if (!this.fans.length) return;
    const g = new THREE.BoxGeometry(0.62, 0.012, 0.13);
    const parts = [];
    for (let i = 0; i < 3; i++) { const p = g.clone(); p.translate(0.4, 0, 0); p.rotateY(i * TAU / 3); parts.push(p); }
    const hub = new THREE.CylinderGeometry(0.11, 0.09, 0.12, 14);
    const blades = new THREE.InstancedMesh(mergeAll([hub.toNonIndexed(), ...parts.map(p => p.toNonIndexed())]), new THREE.MeshStandardMaterial({ color: 0xf2f2ee, roughness: 0.6 }), this.fans.length);
    blades.castShadow = false; blades.receiveShadow = true;
    this.root.add(blades);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new V3(1, 1, 1), axis = new V3(0, 1, 0);
    const phase = this.fans.map(() => Math.random() * TAU);
    const update = (t) => { this.fans.forEach((p, i) => { q.setFromAxisAngle(axis, phase[i] + t * 9); m.compose(p, q, s); blades.setMatrixAt(i, m); }); blades.instanceMatrix.needsUpdate = true; };
    update(0); blades.computeBoundingSphere();
    this.fanMesh = blades;
    this.animated.push((dt, t) => update(t));
  }

  ball(kind, x, y, z, court = null) {
    const r = kind === 'foot' ? 0.11 : kind === 'volley' ? 0.105 : 0.12;
    const tex = (() => {
      const c = document.createElement('canvas'); c.width = 128; c.height = 64; const g = c.getContext('2d');
      if (kind === 'foot') { g.fillStyle = '#f4f4f4'; g.fillRect(0, 0, 128, 64); g.fillStyle = '#111'; for (let i = 0; i < 8; i++) { g.beginPath(); g.arc((i * 37) % 128, (i * 23) % 64, 8, 0, TAU); g.fill(); } }
      else if (kind === 'volley') { const cols = ['#f5f1e6', '#f3c22c', '#2f5fb8']; for (let i = 0; i < 6; i++) { g.fillStyle = cols[i % 3]; g.fillRect(0, i * 64 / 6, 128, 64 / 6 + 1); } g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 1; for (const xx of [42, 85]) { g.beginPath(); g.moveTo(xx, 0); g.lineTo(xx, 64); g.stroke(); } }
      else { g.fillStyle = '#e0702a'; g.fillRect(0, 0, 128, 64); g.strokeStyle = '#222'; g.lineWidth = 2; for (const x of [32, 64, 96]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 64); g.stroke(); } g.beginPath(); g.moveTo(0, 32); g.lineTo(128, 32); g.stroke(); }
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
    })();
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.55 }));
    mesh.castShadow = true; mesh.position.set(x, y, z);
    this.root.add(mesh);
    const ball = { i: this.balls.length, kind, r, mesh, pos: mesh.position, vel: new V3(), home: new V3(x, y, z), sleep: false, cool: 0, holder: null, court, outT: 0, lastBy: null };
    this.balls.push(ball);
    const world = this;
    this.addInteract({
      type: 'ball', ball: ball.i, get pos() { return ball.pos; },
      get label() {
        if (ball.kind === 'foot') return 'Sút bóng';
        return world.ballInAir(ball) ? (ball.kind === 'volley' ? 'Đánh bóng (chuyền / đập)' : 'Bắt bóng') : 'Nhặt bóng';
      },
    });
    return ball;
  }
  /** Is the ball flying (above the floor under it)? */
  ballInAir(b) { return b.pos.y - b.r - this.fl.heightAt(b.pos.x, b.pos.z, b.pos.y) > 0.5; }
  /** Local player picks the ball up (basketball / volleyball). */
  pickUp(i) { const b = this.balls[i]; if (!b || b.holder) return false; b.holder = 'me'; b.vel.set(0, 0, 0); b.sleep = false; return true; }
  /** Someone (local 'me' or a remote player id) is holding the ball at p. */
  holdAt(i, holder, p) { const b = this.balls[i]; if (!b) return; b.holder = holder; b.pos.copy(p); b.vel.set(0, 0, 0); }
  drop(i, forward) {
    const b = this.balls[i]; if (!b) return;
    b.holder = null; b.vel.set(forward.x * 1.2, 1.5, forward.z * 1.2); b.sleep = false; this.onBall?.(b);
  }
  /** Throw / shoot a held ball. Basketball near a hoop → aimed shot, volleyball → serve over the net, otherwise a pass. */
  /** Power (0..1) that sends the ball exactly into the hoop from distance d. */
  idealPower(d) { return Math.min(0.88, Math.max(0.3, 0.28 + d / 9.5 * 0.6)); }
  throwBall(i, from, forward, pitch = 0, power = null) {
    const b = this.balls[i]; if (!b) return null;
    b.holder = null; b.sleep = false; b.cool = 0.3; b.dead = false; b.lastBy = 'me'; b.outT = 0;
    b.pos.y = Math.max(b.pos.y, from.y + 1.35);
    let kind = 'pass';
    if (b.kind === 'basket') {
      const best = this.hoopFor(b.pos, forward);
      if (best) {
        const bd = Math.hypot(best.x - b.pos.x, best.z - b.pos.z);
        const tFlight = 0.65 + bd * 0.07;
        let k = 1, side = (Math.random() - 0.5) * 0.7 * (0.4 + bd / 5);
        this.lastShot = null;
        if (power != null) {
          // charge bar: too weak falls short, too strong flies long; inside the green zone it goes in
          const e = power - this.idealPower(bd);
          k = 1 + e * 0.55; side = (Math.random() - 0.5) * (Math.abs(e) < 0.07 ? 0.03 : 0.3);
          this.lastShot = Math.abs(e) < 0.07 ? 'perfect' : e < 0 ? 'short' : 'long';
        }
        const ux = (best.x - b.pos.x) / bd, uz = (best.z - b.pos.z) / bd;
        b.vel.set(ux * bd / tFlight * k - uz * side, (best.y + 0.05 - b.pos.y) / tFlight + 0.5 * 9.8 * tFlight + 0.08, uz * bd / tFlight * k + ux * side);   // +0.08: the frame-step physics loses a little height
        kind = 'shot';
      } else if (power != null) { const up = 2.2 + power * 4.5 + Math.max(-0.3, pitch) * 6, sp = 3 + power * 9; b.vel.set(forward.x * sp, up, forward.z * sp); }
      else { const up = 3 + Math.max(-0.3, pitch) * 6; b.vel.set(forward.x * 7.5, up, forward.z * 7.5); }
    } else if (b.kind === 'volley') {
      // serve: aim to land ~4.5 m past the net when facing it, otherwise a firm forward serve
      let sp = 8;
      const V = this.volley;
      if (V && Math.abs(b.pos.z - V.cz) < V.hz + 4) {
        const toNet = (V.cx - b.pos.x) * Math.sign(forward.x || 1);
        if (toNet > 0 && Math.abs(forward.x) > 0.3) sp = Math.min(9, Math.max(4.2, (toNet / Math.abs(forward.x) + 4.5) / 1.6));
      }
      b.vel.set(forward.x * sp, 7.2 + Math.max(0, pitch) * 3, forward.z * sp); kind = 'serve';
    }
    else b.vel.set(forward.x * 7, 4, forward.z * 7);
    this.onBall?.(b);
    return kind;
  }
  /** Nearest hoop the player is facing within shooting range. */
  hoopFor(p, forward) {
    let best = null, bd = 9.5;
    for (const h of this.hoops || []) {
      const dx = h.x - p.x, dz = h.z - p.z, d = Math.hypot(dx, dz);
      if (d < bd && Math.abs(h.y - p.y) < 4 && (dx * forward.x + dz * forward.z) / Math.max(d, 0.01) > 0.25) { bd = d; best = h; }
    }
    return best;
  }
  /** Volleyball in the air: jump spike (fast, downward) or a pass/set (high arc). */
  hitVolley(i, from, forward, airborne) {
    const b = this.balls[i]; if (!b) return null;
    const above = b.pos.y - from.y;
    b.holder = null; b.sleep = false; b.cool = 0.25; b.dead = false;
    if (airborne && above > 1.9) { b.vel.set(forward.x * 13, -1.6, forward.z * 13); this.onBall?.(b); return 'spike'; }
    b.vel.set(forward.x * 4.5, 7.2, forward.z * 4.5);
    this.onBall?.(b);
    return 'pass';
  }
  /** Football: kick. */
  kick(i, from, forward) {
    const b = this.balls[i]; if (!b) return;
    if (b.kind !== 'foot') return this.throwBall(i, from, forward);
    b.vel.set(forward.x * 11, 3.2, forward.z * 11);
    b.sleep = false; b.cool = 0;
    this.onBall?.(b);
  }
  setBall(i, p, v) { const b = this.balls[i]; if (!b) return; if (b.holder === 'me') return; b.holder = null; b.lastBy = 'net'; b.outT = 0; b.pos.set(...p); b.vel.set(...v); b.sleep = false; if (v[1] > 2) b.dead = false; }
  updateBalls(dt, player) {
    // fixed small steps: shots fly the same path on slow and fast computers
    const n = Math.min(6, Math.max(1, Math.ceil(dt * 60 - 0.01)));
    for (let i = 0; i < n; i++) this.stepBalls(dt / n, player);
  }
  stepBalls(dt, player) {
    const tmp = new V3();
    for (const b of this.balls) {
      b.cool -= dt;
      if (b.holder) { b.sleep = false; b.outT = 0; continue; }   // carried: position comes from the holder's hands
      // basketball out of its court: after a moment it is put back inside (shared with everyone via onBall)
      if (b.court) {
        const C = b.court, out = b.pos.x < C.x0 || b.pos.x > C.x1 || b.pos.z < C.z0 || b.pos.z > C.z1 || b.pos.y < C.y - 1;
        if (!out) b.outT = 0;
        else if ((b.outT += dt) > (b.pos.y - b.r - this.fl.heightAt(b.pos.x, b.pos.z, b.pos.y) < 0.3 ? 0.5 : 1.6)) {
          const m = 1.8;
          b.pos.set(Math.min(C.x1 - m, Math.max(C.x0 + m, b.pos.x)), C.y + 1.4, Math.min(C.z1 - m, Math.max(C.z0 + m, b.pos.z)));
          b.vel.set(0, 0, 0); b.sleep = false; b.outT = 0; b.dead = false;
          const mine = b.lastBy === 'me';
          if (mine) this.onBall?.(b);
          this.onBallReturn?.(b, mine);
        }
      }
      // dribble: walking into a football pushes it
      if (player && b.kind === 'foot' && Math.abs(player.pos.y - b.pos.y) < 1) {
        const dx = b.pos.x - player.pos.x, dz = b.pos.z - player.pos.z, d = Math.hypot(dx, dz);
        if (d < 0.45 && player.moving && b.cool <= 0) { b.vel.x = dx / d * 4.5 + player.vel.x * 0.6; b.vel.z = dz / d * 4.5 + player.vel.z * 0.6; b.vel.y = 0.6; b.sleep = false; b.cool = 0.15; this.onBall?.(b); }
      }
      if (b.sleep) continue;
      const prev = b.pos.clone();
      b.vel.y -= 9.8 * dt;
      b.pos.addScaledVector(b.vel, dt);
      const g = this.fl.heightAt(b.pos.x, b.pos.z, b.pos.y);
      if (b.pos.y - b.r < g) {
        b.pos.y = g + b.r;
        if (b.vel.y < -1.2) {
          // volleyball touching the floor inside the court = point for the other side
          if (b.kind === 'volley' && this.volley && b.vel.y < -2.5 && !b.dead) {
            b.dead = true;
            const V = this.volley;
            if (Math.abs(b.pos.x - V.cx) < V.hx && Math.abs(b.pos.z - V.cz) < V.hz) this.onScore?.('volley', b, b.pos.x < V.cx ? 'west' : 'east');
            else if (Math.abs(b.pos.x - V.cx) < V.hx + 6 && Math.abs(b.pos.z - V.cz) < V.hz + 5) this.onScore?.('volleyOut', b);
          }
          b.vel.y *= -(b.kind === 'foot' ? 0.45 : b.kind === 'volley' ? 0.55 : 0.72);
          if (b.kind !== 'foot' && b.vel.y > 0.9) this.onBounce?.(b);
        } else b.vel.y = 0;
        const fr = Math.max(0, 1 - dt * (b.kind === 'foot' ? 0.9 : 1.6));
        b.vel.x *= fr; b.vel.z *= fr;
      }
      tmp.copy(b.pos);
      this.coll.resolve(tmp, b.r, b.pos.y - b.r, b.pos.y + b.r);
      const dx = tmp.x - b.pos.x, dz = tmp.z - b.pos.z, dl = Math.hypot(dx, dz);
      if (dl > 1e-5) { const nx = dx / dl, nz = dz / dl, vn = b.vel.x * nx + b.vel.z * nz; if (vn < 0) { b.vel.x -= 1.6 * vn * nx; b.vel.z -= 1.6 * vn * nz; } b.pos.x = tmp.x; b.pos.z = tmp.z; }
      // roll visual
      const sp = Math.hypot(b.vel.x, b.vel.z);
      if (sp > 0.01) b.mesh.rotateOnWorldAxis(tmp.set(b.vel.z, 0, -b.vel.x).normalize(), sp * dt / b.r);
      // scoring
      if (b.kind === 'basket') for (const h of this.hoops || []) {
        if (prev.y > h.y && b.pos.y <= h.y) {
          // exact point where the ball passed the rim height (not just this frame's position)
          const f = (prev.y - h.y) / Math.max(1e-6, prev.y - b.pos.y);
          if (Math.hypot(prev.x + (b.pos.x - prev.x) * f - h.x, prev.z + (b.pos.z - prev.z) * f - h.z) < 0.24) this.onScore?.('basket', b);
        }
      }
      if (b.kind === 'foot') for (const gl of this.goals || []) {
        const crossed = (prev.x - gl.x) * gl.dir < 0 && (b.pos.x - gl.x) * gl.dir >= 0;
        if (crossed && Math.abs(b.pos.z - gl.z) < 2.5 && b.pos.y < 2.1) { this.onScore?.('goal', b); setTimeout(() => { b.pos.copy(b.home); b.vel.set(0, 0, 0); this.onBall?.(b); }, 2500); }
      }
      if (b.pos.y < -5 || Math.abs(b.pos.x) > 200 || Math.abs(b.pos.z) > 200) { b.pos.copy(b.home); b.vel.set(0, 0, 0); }
      if (b.vel.lengthSq() < 0.0004 && b.pos.y - b.r <= g + 0.01) { b.vel.set(0, 0, 0); b.sleep = true; }
    }
  }

  // ---------------------------------------------------------------- screens
  drawScreen(sc, info) {
    const { ctx, canvas } = sc; const W = canvas.width, H = canvas.height;
    const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#0d1b33'); g.addColorStop(1, '#14284a');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(120,170,255,0.08)';
    for (let x = 0; x < W; x += 32) ctx.fillRect(x, 0, 1, H);
    for (let y = 0; y < H; y += 32) ctx.fillRect(0, y, W, 1);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#7fb2ff'; ctx.font = '600 26px "Segoe UI", Arial'; ctx.fillText('TÙNG THIỆN STUDY BOARD', 36, 50);
    ctx.fillStyle = '#c8d6f0'; ctx.font = '22px "Segoe UI", Arial'; ctx.textAlign = 'right'; ctx.fillText(sc.title, W - 36, 50); ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.fillRect(36, 70, W - 72, 2);
    const s = info?.session;
    const plain = (t) => String(t || '').replace(/\$\$?([^$]+)\$\$?/g, '$1').replace(/\\(dfrac|frac)\{([^}]*)\}\{([^}]*)\}/g, '($2)/($3)').replace(/\\[a-zA-Z]+/g, '').replace(/[{}*]/g, '');
    if (s && s.question && s.status !== 'finished') {
      const q = s.question;
      ctx.fillStyle = '#ffd36e'; ctx.font = '600 24px "Segoe UI", Arial';
      ctx.fillText(`${s.mode === 'sprint' ? 'CO-OP SPRINT' : 'TEAM STUDY'} • Câu ${s.index + 1}/${s.total} • ${q.topic || q.subject}`, 36, 112);
      ctx.fillStyle = '#ffffff'; ctx.font = '600 34px "Segoe UI", Arial';
      wrap(ctx, plain(q.prompt), 36, 165, W - 72, 44, 4);
      if (q.choices) {
        ctx.font = '28px "Segoe UI", Arial';
        const votes = Object.values(s.votes || {}).flat();
        q.choices.slice(0, 6).forEach((c, i) => {
          const y = 360 + Math.floor(i / 2) * 64, x = 36 + (i % 2) * (W / 2 - 30);
          const n = votes.filter(v => v === c.id).length;
          const isAns = s.status === 'reveal' && (Array.isArray(s.revealed?.answer) ? s.revealed.answer.includes(c.id) : String(s.revealed?.answer) === c.id);
          ctx.fillStyle = isAns ? 'rgba(46,211,160,0.35)' : 'rgba(255,255,255,0.08)';
          ctx.fillRect(x, y - 38, W / 2 - 50, 52);
          ctx.fillStyle = '#fff'; ctx.fillText(`${String.fromCharCode(65 + i)}. ${plain(c.text)}`.slice(0, 34), x + 14, y - 2);
          if (n) { ctx.fillStyle = '#7fb2ff'; ctx.textAlign = 'right'; ctx.fillText('●'.repeat(n), x + W / 2 - 64, y - 2); ctx.textAlign = 'left'; }
        });
      }
      if (s.status === 'reveal') {
        ctx.fillStyle = s.revealed?.correct ? '#2ed3a0' : '#ff6b81'; ctx.font = '700 32px "Segoe UI", Arial';
        ctx.fillText(s.revealed?.correct ? '✔ CHÍNH XÁC!' : '✘ CHƯA ĐÚNG', 36, H - 28);
      }
    } else {
      ctx.fillStyle = '#ffffff'; ctx.font = '700 52px "Segoe UI", Arial';
      ctx.fillText(s?.status === 'finished' ? 'Hoàn thành phiên học!' : 'Sẵn sàng học nhóm', 36, 190);
      ctx.fillStyle = '#c8d6f0'; ctx.font = '30px "Segoe UI", Arial';
      if (s?.status === 'finished') ctx.fillText(`Đúng ${s.stats.correct}/${s.stats.answered} • Điểm ${s.stats.score} • Chuỗi tốt nhất ${s.stats.bestStreak}`, 36, 250);
      ctx.fillText(info?.packTitle ? `Bộ câu hỏi: ${info.packTitle}` : 'Chưa nạp bộ câu hỏi', 36, 300);
      ctx.fillText(`Người chơi trong phòng: ${info?.players ?? 1}`, 36, 345);
      ctx.fillStyle = '#7fb2ff'; ctx.font = '600 34px "Segoe UI", Arial';
      ctx.fillText('Đến gần và nhấn  E  để mở bảng', 36, 470);
    }
    sc.tex.needsUpdate = true;
  }
  drawAllScreens(info) { for (const sc of this.screens) this.drawScreen(sc, info); }

  // ---------------------------------------------------------------- queries
  heightAt(x, z, fromY = 99) { return this.fl.heightAt(x, z, fromY); }
  /** Is there a floor slab overhead (i.e. inside a building)? */
  indoor(x, y, z) { const h = this.fl.heightAt(x, z, y + 4.6); return h > y + 2.2; }
  findInteractable(pos, forward, seatedIndex) {
    let best = null, bestScore = Infinity;
    const gx = Math.floor(pos.x / 4), gz = Math.floor(pos.z / 4);
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
      for (const it of this.iGrid.get((gx + i) + ',' + (gz + j)) || []) {
        if (it.type === 'seat' && it.index === seatedIndex) continue;
        if (it.type === 'ball') continue;   // balls are checked below (they move)
        const p = it.pos;
        if (Math.abs(p.y - pos.y) > (it.type === 'ball' ? 1.6 : 1.0)) continue;
        const dx = p.x - pos.x, dz = p.z - pos.z, d = Math.hypot(dx, dz);
        const big = it.type !== 'seat';
        const range = big ? (it.type === 'ball' ? 1.6 : 2.4) : 1.1;
        if (d > range) continue;
        const facing = d < 0.3 ? 1 : (dx * forward.x + dz * forward.z) / d;
        if (facing < (big ? 0.2 : 0.35)) continue;
        const score = d - facing * 0.6 + (big ? -0.8 : 0);
        if (score < bestScore) { bestScore = score; best = it; }
      }
    }
    // balls move, so they're not in the grid cell they started in; check them directly
    for (const it of this.interactables) {
      if (it.type !== 'ball') continue;
      const b = this.balls[it.ball];
      if (b.holder) continue;
      const dx = it.pos.x - pos.x, dz = it.pos.z - pos.z, d = Math.hypot(dx, dz), dy = it.pos.y - pos.y;
      // a volleyball in the air can be hit from further away / overhead
      const airVolley = b.kind === 'volley' && this.ballInAir(b);
      if (d > (airVolley ? 2.4 : 1.6) || dy < -1.0 || dy > (airVolley ? 3.6 : 1.6)) continue;
      const score = d - 1.5;
      if (score < bestScore) { bestScore = score; best = it; }
    }
    return best;
  }

  update(dt, t, player) {
    for (const f of this.animated) f(dt, t);
    this.updateBalls(dt, player);
  }
}

// interactables for balls are registered in the grid at their start cell; remove them from the grid lookup
function wallRectsLocal(L, y0, y1, openings) {
  const xs = new Set([0, L]);
  for (const o of openings) if (o.a1 > 0 && o.a0 < L) { xs.add(Math.max(0, o.a0)); xs.add(Math.min(L, o.a1)); }
  const cuts = [...xs].sort((p, q) => p - q), rects = [];
  for (let i = 0; i < cuts.length - 1; i++) {
    const s0 = cuts[i], s1 = cuts[i + 1];
    if (s1 - s0 < 1e-4) continue;
    const mid = (s0 + s1) / 2;
    const holes = openings.filter(o => o.a0 < mid && o.a1 > mid).map(o => [Math.max(y0, o.y0), Math.min(y1, o.y1)]).filter(h => h[1] > h[0]).sort((p, q) => p[0] - q[0]);
    let y = y0;
    for (const [h0, h1] of holes) { if (h0 > y) rects.push({ a0: s0, a1: s1, y0: y, y1: h0 }); y = Math.max(y, h1); }
    if (y < y1) rects.push({ a0: s0, a1: s1, y0: y, y1 });
  }
  return rects;
}

function mergeAll(list) {
  let n = 0; for (const g of list) n += g.attributes.position.count;
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3); let o = 0;
  for (const g of list) { pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); o += g.attributes.position.count; }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  return g;
}

function wrap(ctx, text, x, y, maxW, lh, maxLines) {
  const words = text.split(/\s+/); let line = '', n = 0;
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, y); y += lh; line = w;
      if (++n >= maxLines - 1) { ctx.fillText(line + ' …', x, y); return; }
    } else line = test;
  }
  ctx.fillText(line, x, y);
}
