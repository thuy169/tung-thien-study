// The campus of THPT Tùng Thiện after the project board at the building site (campusplan.js: what stands where; here: rooms, furniture, play, the rest of the world).
//   x = east, z = south. The street (ĐT416) lies in the east, the lake in the west and south; the axis of the school runs along z = 21.
import * as THREE from 'three';
import { SHOPS } from './shops.js';
import { menuBoardTexture } from './food.js';
import { periodicTableTexture, posterTexture, pcScreenTexture } from './labtex.js';
import * as T from './textures.js';
import { Collision, Floors, Frame, FY, FH, floorY, rotY, turnedPlan } from './kit.js';
import { CampusLod } from './campuslod.js';
import { classBlock, COURT, fenceTrees, grounds, mainHouse, PITCH, sportsHall, subjectBlock, VOLLEY } from './campusplan.js';
import { buildDock, DOCK } from './boats.js';
import { SHORE, PLOT, LAKE } from './schoollake.js';
import { buildLakeside } from './lakeside.js';
import { WALKIN } from './schoolshops.js';
import { CROSSINGS } from './police.js';
import { EAST, EAST_SEG, EAST_W, ROAD_X, FRONT, front, GATE_Z } from './roads.js';
import { furnishHome, HOME_DOOR, HOME_ROOM, HOME_FLOOR } from './homes.js';
import { productAtlas, foodAtlas, cellPlane, cellBand } from './props.js';
import { CampusTrees, definePlanters, plantBed } from './campustrees.js';
import { flowerMesh, defineYard, poleFoot } from './campusyard.js';
import { fenceRun, mainGate, northGate, guardHouse, gateApron, kerbCut, rods } from './campusgate.js';
import { defineSofa, definePot } from './campushall.js';
import { sheetTexture, plate } from './campussheets.js';
import { roomLandings, dressBoard, dressBack, curtains, skirting, railing } from './campusclass.js';
import { washroom, sickRoom, canteenRoom, painting, palette } from './campusrooms.js';
import { defineLabs, defineMusicArt, fumeCupboard, stillLife } from './campuslabs.js';
import { basket, goalNet, volleyNet, umpireChair } from './campussport.js';
import { bikeSheds, carPort, defineCar, defineHallChair, grandstand, pumpHouse, standRail } from './campussheds.js';
import { openFrame, pane, tubeLamp, wallRim, raised, wallFaces, softBox, turned, without } from './campuskit.js';

export { FY, FH, floorY };
export const CY = FH - 0.3;
const V3 = THREE.Vector3;
const SLAB = 0.3;
const TAU = Math.PI * 2;

// ------------------------------------------------------------------ layout
const SITE = { x0: -126, x1: 76 /* in front coordinates */, z0: -68, z1: 142 };
// The school's real plot (surveyed outline, a few metres of error), walked clockwise from the north-east corner. The east
// side runs parallel to ĐT416, 10 m from its centre line.
export const FENCE = [front(76, -67.48), [-43, -68], [-44.8, -58.8], [-62, -43.2], [-103.3, -6.7], [-119.7, 7.9], [-125.9, 23.2], [-123.9, 52.3], [-122.4, 86.1], [-120.2, 93.2], [-111.9, 95.8], [-92.5, 90.2], [-83.6, 94.4], [-74.8, 105.5], [-79.7, 120.6], [-74.5, 133.2], [-62.7, 142.1], [-46.4, 136.1], [-26.3, 131.4], [-2.9, 138.9], [3.3, 129.7], [11, 129.8], [17.3, 94.2], [51.5, 95.2], [62, 80], front(76, 72)];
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
    this.balls = []; this.fans = []; this.leafCards = []; this.trees = new CampusTrees();
    this.mapShapes = []; this.places = [];
    this.onBall = null; this.onScore = null;
    this.makeMaterials();
    this.lod = new CampusLod(this); this.b = this.lod.b; this.inst = this.lod.inst;      // all geometry of the campus goes through campuslod.js
    this.definePrototypes();
    this.build();
  }

  get colliders() { return this.coll.list; }

  // ---------------------------------------------------------------- materials
  makeMaterials() {
    const std = (o) => new THREE.MeshStandardMaterial(o);
    const tx = (t) => ({ map: t.map, normalMap: t.normalMap, roughnessMap: t.roughnessMap || null });
    const wood = T.woodTexture(512, [184, 128, 78]), woodDark = T.woodTexture(256, [110, 70, 42]);
    const render = T.whiteRenderTexture(), conc = T.concreteTexture(), ribs = T.ribTexture();
    const M = this.M = {
      ext: std({ ...tx(render), roughness: 0.85, name: 'ext' }),
      white: std({ ...tx(render), color: 0xf7f7f4, roughness: 0.7, name: 'white' }),
      wall: std({ ...tx(T.paintTexture(256, [242, 236, 214], 0.05, 3)), roughness: 0.9, name: 'wall' }),
      ceil: std({ ...tx(T.paintTexture(256, [240, 240, 236], 0.03, 7)), roughness: 0.95, name: 'ceil' }),
      floor: std({ ...tx(T.floorTileTexture()), roughness: 1, name: 'floor' }),
      corrFloor: std({ ...tx(T.floorTileTexture()), color: 0xd9d0c2, roughness: 1, name: 'corrFloor' }),
      concrete: std({ ...tx(conc), roughness: 0.95, name: 'concrete' }),
      roof: std({ ...tx(render), color: 0xc6c1c9, roughness: 0.95, name: 'roof' }),
      stair: std({ ...tx(conc), color: 0xe0d9cd, roughness: 0.7, name: 'stair' }),
      wood: std({ ...tx(wood), roughness: 1, name: 'wood' }),
      woodDark: std({ ...tx(woodDark), roughness: 1, name: 'woodDark' }),
      path: std({ ...tx(render), color: 0xd9ccb6, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, name: 'path' }),      // (lawn, paving, yard, paths and courts lie millimetres apart: the offsets keep them in this order from any distance)
      brickRed: std({ color: 0x8d4a3a, roughness: 0.8, name: 'brickRed' }),
      white2: std({ ...tx(render), color: 0xf7f7f4, roughness: 0.8, side: THREE.DoubleSide, name: 'violet2' }),
      shedRoof: std({ map: ribs, color: 0x8fcdf0, roughness: 0.45, metalness: 0.3, side: THREE.DoubleSide, name: 'shedRoof' }),
      brown: std({ ...tx(wood), color: 0xa8734b, roughness: 0.8, name: 'brown' }),
      metal: std({ color: 0x3b3f45, roughness: 0.45, metalness: 0.8, name: 'metal' }),
      steel: std({ color: 0xc2c6cc, roughness: 0.3, metalness: 0.9, name: 'steel' }),
      frame: std({ color: 0xe4e7ea, roughness: 0.4, metalness: 0.5, name: 'frame' }),
      glass: new THREE.MeshPhysicalMaterial({ color: 0x9cc0d4, roughness: 0.05, transparent: true, opacity: 0.26, depthWrite: false, envMapIntensity: 2.4, side: THREE.DoubleSide, forceSinglePass: true, name: 'glass' }),
      curtain: new THREE.MeshPhysicalMaterial({ color: 0x5f8fb0, roughness: 0.04, metalness: 0.3, transparent: true, opacity: 0.42, depthWrite: false, envMapIntensity: 2.6, side: THREE.DoubleSide, forceSinglePass: true, name: 'curtain' }),
      orange: std({ color: 0xe9782b, roughness: 0.55, name: 'orange' }),
      violet: std({ ...tx(render), color: 0x7073c4, roughness: 0.8, name: 'violet' }),
      roofMetal: std({ map: ribs, color: 0xc9ccd0, roughness: 0.45, metalness: 0.6, side: THREE.DoubleSide, name: 'roofMetal' }),
      black: std({ color: 0x15161a, roughness: 0.35, metalness: 0.2, name: 'black' }),
      red: std({ color: 0xc43b2f, roughness: 0.6, name: 'red' }),
      blueRoof: std({ map: ribs, color: 0x6f9ff2, roughness: 0.5, metalness: 0.15, side: THREE.DoubleSide, name: 'blueRoof' }),
      green: std({ color: 0x3f7d3a, roughness: 0.85, name: 'green' }),
      lightBlue: std({ color: 0x9cc7e6, roughness: 0.8, side: THREE.DoubleSide, name: 'lightBlue' }),
      grass: std({ ...tx(T.grassTexture()), roughness: 1, polygonOffset: true, polygonOffsetFactor: 3, polygonOffsetUnits: 6, name: 'grass' }),
      pavers: std({ ...tx(T.circlePaverTexture()), roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2, name: 'pavers' }),
      brick: std({ ...tx(T.brickPaverTexture()), roughness: 1, name: 'brick' }),
      brickWall: std({ ...tx(T.brickWallTexture()), roughness: 1, name: 'brickWall' }),
      drain: std({ map: T.drainTexture(), roughness: 0.95, name: 'drain' }),
      asphalt: std({ ...tx(T.asphaltTexture()), normalScale: new THREE.Vector2(0.35, 0.35), roughness: 0.95, name: 'asphalt' }),
      stone: std({ ...tx(T.tileWallTexture()), color: 0xb9b2a6, roughness: 0.9, name: 'stone' }),
      bark: std({ ...tx(T.barkTexture()), roughness: 1, name: 'bark' }),
      solar: std({ map: T.solarPanelTexture(), roughness: 0.25, metalness: 0.6, name: 'solar' }),
      chalk: std({ map: T.chalkboardTexture(), roughness: 0.92, name: 'chalk' }),
      banner: std({ map: T.bannerTexture('TIÊN HỌC LỄ – HẬU HỌC VĂN'), roughness: 0.7, name: 'banner' }),
      menuBoard: std({ map: menuBoardTexture(), roughness: 0.6, name: 'menuBoard' }),
      sheets: std({ map: sheetTexture(), roughness: 0.78, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, name: 'sheets' }),      // doors, louvres, papers, streaks (campussheets.js)
      cork: std({ map: T.corkboardTexture(), roughness: 0.95, name: 'cork' }),
      book: std({ map: T.bookSpineTexture(), roughness: 0.8, name: 'book' }),
      flag: std({ map: T.flagTexture(), roughness: 0.8, side: THREE.DoubleSide, name: 'flagStatic' }),
      honor: std({ map: T.honorBoardTexture(), roughness: 0.5, name: 'honor' }),
      sports: std({ map: T.sportsPanelTexture(), roughness: 0.7, name: 'sports' }),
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
      net: std({ map: T.netTexture(), transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true, roughness: 0.9, name: 'net' }),      // (single pass: without it three.js draws panes and nets twice)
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
    const legs = (b, w, d, h, inset = 0.04, t = 0.035) => b.add(M.metal, rods([[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz]) => [sx * (w / 2 - inset), sz * (d / 2 - inset)]), [[t / 2, 0], [t / 2, h]]));      // (open rods: 550 double desks have a lot of legs)
    I.define('desk2', b => {
      const w = 1.2, d = 0.45;
      without(b.box(M.wood, w, 0.035, d, 0, 0.74, 0), 3);
      without(b.box(M.woodDark, w - 0.04, 0.3, 0.02, 0, 0.53, -d / 2 + 0.02), 2);
      without(b.box(M.woodDark, w - 0.06, 0.018, d - 0.1, 0, 0.6, 0), 3, 5);
      legs(b, w, d, 0.72);
      without(b.box(M.wood, w, 0.035, 0.28, 0, 0.44, 0.5), 3);
      b.box(M.wood, w, 0.16, 0.025, 0, 0.75, 0.66);
      for (const sx of [-1, 1]) {
        b.add(M.metal, rods([[sx * (w / 2 - 0.05), 0.4]], [[0.0175, 0], [0.0175, 0.44]])); b.add(M.metal, rods([[sx * (w / 2 - 0.05), 0.64]], [[0.0175, 0], [0.0175, 0.84]]));
        without(b.box(M.metal, 0.03, 0.03, 0.55, sx * (w / 2 - 0.05), 0.08, 0.22), 3, 4, 5);
      }
    });
    const chair = (b, z = 0, mat = M.wood) => {
      b.box(mat, 0.42, 0.03, 0.4, 0, 0.45, z);
      b.box(mat, 0.42, 0.3, 0.025, 0, 0.72, z + 0.19);
      for (const dz of [-0.17, 0.17]) b.add(M.metal, rods([[-0.18, z + dz], [0.18, z + dz]], [[0.015, 0], [0.015, dz > 0 ? 0.88 : 0.45]]));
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
      b.geo(M.black, turned([[0.12, 0.64], [0.165, 0.645], [0.17, 0.665], [0.155, 0.68], [0, 0.682]], 12), [0, 0, 0]);
      for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.785; without(b.box(M.steel, 0.025, 0.66, 0.025, Math.cos(a) * 0.12, 0.33, Math.sin(a) * 0.12), 2, 3); }
    });
    I.define('rtable', b => { b.box(M.wood, 2.0, 0.04, 0.9, 0, 0.75, 0); legs(b, 2.0, 0.9, 0.73, 0.1, 0.05); });
    I.define('shelf', b => {
      const w = 1.95, h = 2.2, d = 0.34;
      b.box(M.woodDark, w, h, 0.02, 0, h / 2, d / 2 - 0.01);
      for (const sx of [-1, 1]) b.box(M.woodDark, 0.03, h, d, sx * w / 2, h / 2, 0);
      for (let i = 0; i <= 5; i++) b.box(M.woodDark, w, 0.025, d, 0, 0.06 + i * 0.42, 0);
      for (let i = 0; i < 5; i++) b.geo(M.book, new THREE.PlaneGeometry(w - 0.06, 0.34), [0, 0.06 + i * 0.42 + 0.185, -0.08], [0, Math.PI, 0]);
    });
    defineLabs(I, M); defineMusicArt(I, M);      // labBench, microscope, stemBench, piano, guitarStand, easel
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
    I.define('printer', b => { b.box(M.white, 0.45, 0.25, 0.38, 0, 0.125, 0); b.box(M.black, 0.4, 0.02, 0.15, 0, 0.26, -0.08); b.box(M.white, 0.21, 0.004, 0.28, 0, 0.27, 0.05); });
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
      b.box(M.orange, 0.06, 0.04, 0.06, -0.02, 0.19, 0.02); b.geo(M.green, cyl(0.075, 0.075, 0.05, 14), [0, 0.665, 0.12], [0, 0, Math.PI / 2]); for (const x of [-0.03, 0.03]) b.geo(M.black, cyl(0.1, 0.1, 0.006, 14), [x, 0.665, 0.12], [0, 0, Math.PI / 2]);      // spool
      b.box(M.lightBlue, 0.1, 0.06, 0.005, 0.15, 0.08, 0.237);
    });
    I.define('bed', b => {
      b.box(M.steel, 0.95, 0.06, 2.0, 0, 0.5, 0); legs(b, 0.95, 2.0, 0.5, 0.05);
      b.box(M.mattress, 0.9, 0.14, 1.95, 0, 0.6, 0); b.box(M.white, 0.6, 0.1, 0.35, 0, 0.72, 0.75);
      b.box(M.steel, 0.95, 0.5, 0.04, 0, 0.8, 1.0);
    });
    defineSofa(I, M);
    I.define('cabinet', b => {      // cupboard: glazed doors with books and files above, panelled doors below
      b.box(M.woodDark, 1.6, 1.86, 0.42, 0, 0.93, 0.01); b.box(M.woodDark, 1.66, 0.05, 0.47, 0, 1.885, 0); const back = [0, Math.PI, 0];
      for (const x of [-0.395, 0.395]) { b.geo(M.woodDark, raised(0.74, 0.74, 0.035, 0.028), [x, 0.45, -0.2], back); b.geo(M.woodDark, wallRim(0.62, 0.86, 0.06, 0.03), [x, 1.35, -0.2], back); for (const y of [1.14, 1.57]) b.geo(M.book, new THREE.PlaneGeometry(0.62, 0.34), [x, y, -0.203], back); b.geo(M.glass, new THREE.PlaneGeometry(0.62, 0.86), [x, 1.35, -0.215], back); }
    });
    I.define('ctable', b => {
      b.box(M.white, 1.8, 0.04, 0.8, 0, 0.75, 0); legs(b, 1.8, 0.8, 0.73, 0.1);
      for (const z of [-0.62, 0.62]) { b.box(M.seatRed, 1.8, 0.04, 0.3, 0, 0.45, z); for (const x of [-0.8, 0.8]) b.box(M.metal, 0.04, 0.44, 0.04, x, 0.22, z); }
      b.box(M.steel, 0.3, 0.03, 0.22, -0.45, 0.785, -0.2); b.box(M.steel, 0.3, 0.03, 0.22, 0.45, 0.785, 0.2);
    });
    defineCar(I, M); defineYard(I, M);
    definePlanters(I, M);
    definePot(I, M);
    I.define('case', b => { b.box(M.woodDark, 1.4, 0.9, 0.7, 0, 0.45, 0); b.box(M.glass, 1.36, 0.6, 0.66, 0, 1.2, 0, { tile: 0 }); b.box(M.yellow, 0.3, 0.25, 0.2, -0.3, 1.02, 0); b.box(M.red, 0.2, 0.35, 0.2, 0.35, 1.07, 0); });
    defineHallChair(I, M);
    I.define('roundTable', b => {
      b.geo(M.white, new THREE.CylinderGeometry(0.75, 0.75, 0.04, 24), [0, 0.75, 0]);
      b.geo(M.metal, turned([[0.34, 0], [0.33, 0.02], [0.08, 0.05], [0.05, 0.1], [0.05, 0.73]], 12), [0, 0, 0]);
      b.geo(M.orange, softBox(0.23, 0.06, 0.09, 0.025), [0.42, 0.8, 0.2], [0, 0.6, 0]); b.geo(M.lightBlue, softBox(0.21, 0.035, 0.29, 0.012), [-0.43, 0.79, 0.12], [0, -0.3, 0]);      // pencil case, book (the middle stays free for the robots)
    });
    I.define('sink', b => { b.box(M.porcelain, 0.55, 0.15, 0.45, 0, 0.82, 0); b.box(M.white, 0.1, 0.8, 0.1, 0, 0.4, 0.15); b.box(M.steel, 0.03, 0.2, 0.03, 0, 0.98, 0.15); });
    // solid props get a collider automatically wherever they are placed: [half width, half depth, height]
    // (classroom/hall chairs stay passable so every seat in a row can still be reached)
    const solid = { drumKit: [0.75, 0.45, 1.1], xylophone: [0.62, 0.22, 0.95], danTranh: [0.72, 0.2, 0.7], organ: [0.5, 0.2, 0.95], speaker: [0.2, 0.18, 0.65], printer3d: [0.24, 0.24, 0.6], stemBench: [0.8, 0.4, 0.92], skeleton: [0.2, 0.2, 1.8], rack: [0.3, 0.3, 1.8], printer: [0.23, 0.2, 0.27], sofa: [1.0, 0.43, 0.9], parkBench: [0.8, 0.22, 0.9], case: [0.7, 0.35, 1.5], easel: [0.35, 0.3, 1.6], pot: [0.24, 0.24, 1.2], piano: [0.75, 0.32, 1.25], cabinet: [0.8, 0.23, 1.9], shelf: [0.98, 0.17, 2.2], bed: [0.45, 0.95, 0.6] };
    const place = I.place.bind(I);
    I.place = (name, x, y, z, yaw = 0, s = 1) => {
      place(name, x, y, z, yaw, s);
      const c = solid[name];
      if (c) this.coll.add(x, z, c[0] * s, c[1] * s, Math.cos(yaw), -Math.sin(yaw), y, y + c[2] * s);
    };
  }

  // ---------------------------------------------------------------- generic helpers used by buildings.js
  slab(pts, k, { roof = false, corridor = false, mat = null, sides = true } = {}) {      // sides: false = something stands in front of its edge all round
    const y = floorY(k);
    if (roof) { this.b.prism(this.M.ceil, pts, y - SLAB, y, { top: false, tile: 3 }); this.b.prism(this.M.roof, pts, y - SLAB, y, { bottom: false, sides: false, tile: 3 }); return; }      // (from inside it is a ceiling like the others)
    this.b.prism(this.M.ceil, pts, y - SLAB, y - 0.03, { top: false, sides, tile: 3 });
    this.b.prism(mat || (corridor ? this.M.corrFloor : this.M.floor), pts, y - 0.03, y, { bottom: false, sides, tile: corridor ? 1.2 : 0.8 });
    this.fl.poly(pts, y);
  }
  parapet(P, Q, y, h, rail = false, mat = this.M.white) {      // mat null: only the collider
    if (mat === this.M.steel) railing(this, P, Q, y, h); else if (mat) this.b.span(mat, P, Q, y, y + h, 0.16, { tile: 2 });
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
      boxR(M.white, R(lo - 0.004, hi + 0.004, d0 + sgn * 0.004, d0 - sgn * 0.06), top - 0.04, top + 0.005, 1);       // tread nosing (a little in front of the board, or the two flicker)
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
    const back = front - sgn * rows * dep, rb = R(lo, hi, back, back + sgn * 0.06), bc = back + sgn * 0.03; standRail(this, alongX ? [lo + 0.03, top, bc] : [bc, top, lo + 0.03], alongX ? [hi - 0.03, top, bc] : [bc, top, hi - 0.03]);
    const at = this.coll.autoTop; this.coll.autoTop = false;
    this.coll.aabb(rb[0], rb[1], rb[2], rb[3], base, top + 1.1);
    this.coll.autoTop = at;
  }
  column(P, y0, y1, s = 0.45, ry = 0, round = false) {
    if (round) this.b.geo(this.M.white, new THREE.CylinderGeometry(s / 2, s / 2, y1 - y0, 14, 1, true), [P[0], (y0 + y1) / 2, P[1]]); else without(this.b.box(this.M.white, s, y1 - y0, s, P[0], (y0 + y1) / 2, P[1], { ry, tile: 2 }), 2, 3);
    this.coll.add(P[0], P[1], s / 2, s / 2, Math.cos(ry), -Math.sin(ry), y0, y1);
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
  wall(mat, P, Q, y0, y1, openings = [], { out = null, depth = 8, thick = 0.2, glass = this.M.glass, frame = this.M.frame, between = false } = {}) {      // between = stands between two slabs
    const L = Math.hypot(Q[0] - P[0], Q[1] - P[1]);
    if (L < 0.05) return;
    const ux = (Q[0] - P[0]) / L, uz = (Q[1] - P[1]) / L, ry = Math.atan2(-uz, ux);
    const at = (a) => [P[0] + ux * a, P[1] + uz * a];
    const rects = wallRectsLocal(L, y0, y1, openings); if (between) this.b.geo(mat, wallFaces(L, rects, thick, 2), [P[0], 0, P[1]], [0, ry, 0]);
    for (const r of rects) {
      const [cx, cz] = at((r.a0 + r.a1) / 2);
      if (!between) this.b.box(mat, r.a1 - r.a0, r.y1 - r.y0, thick, cx, (r.y0 + r.y1) / 2, cz, { ry, tile: 2 });
      if (r.y1 > y0 + 0.4 && r.y0 < y0 + 1.8) this.coll.seg(at(r.a0), at(r.a1), thick + 0.02, r.y0, r.y1);
    }
    for (const o of openings) {
      // windows are glass, not holes: they block the player like the wall does
      if (o.y0 > y0 + 0.01) this.coll.seg(at(o.a0), at(o.a1), thick + 0.02, o.y0 > y0 + 2.4 ? o.y0 : y0, Math.max(o.y1, y0 + 2));      // (high windows leave a door below them free)
      const w = o.a1 - o.a0, h = o.y1 - o.y0, [mx, mz] = at((o.a0 + o.a1) / 2), ym = (o.y0 + o.y1) / 2, ft = 0.06;
      const door = o.y0 <= y0 + 0.01;
      this.b.geo(frame, openFrame(w, h, ft, thick + 0.04, { door, post: !door && w > 1.2 && !o.tall }), [mx, ym, mz], [0, ry, 0]); if (door) continue;
      this.b.geo(glass, pane(w - 0.1, h - 0.1), [mx, ym, mz], [0, ry, 0]);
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
  /** Framed paper, clock … of campussheets.js on the wall u = const, facing along u. */
  hang(name, w, h, f, u, v, yc, fu) { const [x, z] = f.p(u, v); this.b.geo(this.M.sheets, plate(name, w, h), [x, yc, z], [0, f.planeRy(fu, 0), 0]); }
  /** Instanced prop at (u,v) facing local direction (fu,fv). Returns world yaw. */
  put(name, f, u, v, y, fu, fv) {
    const [x, z] = f.p(u, v), yaw = f.yaw(fu, fv);
    this.inst.place(name, x, y, z, yaw);
    return yaw;
  }
  seatAt(x, y, z, yaw, h = 0.46, label) {
    if (this.T) yaw += this.T.a;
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
    if (this.T && it.type !== 'ball') [it.pos.x, it.pos.z] = this.T.P(it.pos.x, it.pos.z);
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
    const [box, tube] = tubeLamp(1.2), at = [x, yTop, z], r = [0, f.ry, 0]; this.b.geo(this.M.white, box, at, r); this.b.geo(this.M.tube, tube, at, r);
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
  zone(area) { this.lod.take(area); }
  /** Runs fn, which lays things out in a plan of its own (x, z round its origin); all of it lands in the world turned by a and moved to (ox, oz). */
  turned(ox, oz, a, fn) {
    const T = this.T = this.lod.T = this.coll.T = this.fl.T = turnedPlan(ox, oz, a), LISTS = ['interiorLightSpots', 'lampSpots', 'fans', 'hoops', 'sunWindows', 'leafCards', 'flowers', 'places', 'mapShapes', 'roomSpots'], from = LISTS.map(k => this[k]?.length || 0), kids = this.root.children.length, look = (yaw) => yaw + a;
    fn(); this.T = this.lod.T = this.coll.T = this.fl.T = null;
    const fresh = (k) => (this[k] || []).slice(from[LISTS.indexOf(k)]), move = (v) => { [v.x, v.z] = T.P(v.x, v.z); }, triple = (p) => { [p[0], p[2]] = T.P(p[0], p[2]); };
    for (const k of ['interiorLightSpots', 'lampSpots', 'fans', 'hoops']) fresh(k).forEach(move);
    for (const w of fresh('sunWindows')) { triple(w.c); w.u = T.D(...w.u); w.n = T.D(...w.n); }
    for (const l of fresh('leafCards')) triple(l.p); for (const l of fresh('flowers')) { triple(l.p); l.r[1] += a; }
    for (const p of fresh('places')) { move(p); p.yaw = look(p.yaw); if (p.look) p.look = T.P(...p.look); }
    for (const s of fresh('mapShapes')) s.pts = s.pts.map(p => T.P(...p)); for (const s of fresh('roomSpots')) s.f = T.frame(s.f);
    for (const o of this.root.children.slice(kids)) if (!o.userData.placed) o.applyMatrix4(T.M);
  }

  // ---------------------------------------------------------------- build
  build() {
    this.coll.autoTop = true;
    this.buildGround(); this.zone('grounds');
    mainHouse(this); this.zone('Nhà hiệu bộ');
    classBlock(this, false); this.zone('Dãy A');
    classBlock(this, true); this.zone('Dãy B');
    subjectBlock(this); this.zone('Khối bộ môn');
    sportsHall(this); this.zone('Nhà đa năng');
    grounds(this); this.zone('grounds');
    this.buildSports(); this.turned(VOLLEY.ox, VOLLEY.oz, VOLLEY.a, () => this.buildVolleyball()); this.zone('grounds');
    this.buildService(); this.zone('service');
    this.buildFence(); this.zone('service');
    this.coll.autoTop = false;
    // every low solid thing (desks, tables, benches, beds, planters, flower beds...) can be stood on
    for (const c of this.coll.list) if (c.top) this.fl.obox(c, c.top);
    // room teleports: pick a free floor spot inside the room (furniture is in place now), facing the board
    roomLandings(this);
    this.finishTrees();
    this.lod.finish(); this.buildFans();
  }

  // ---------------------------------------------------------------- ground, lake, roads
  buildGround() {
    const M = this.M, b = this.b;
    b.prism(M.grass, PLOT, -1.2, 0, { tile: 3, bottom: false });      // the school's own ground; the land and the lake round it: lakeside.js
    // water
    const wn = T.waterNormalTexture();
    this.lakeWater = new THREE.MeshStandardMaterial({ name: 'water', color: 0x4f5f40, roughness: 0.3, metalness: 0.1, normalMap: wn, normalScale: new THREE.Vector2(0.35, 0.35), envMapIntensity: 1.4 });
    buildLakeside(this);
    this.animated.push((dt, t) => { wn.offset.set(t * 0.004, t * 0.006); });
    // stone embankment + railing along the shore
    for (let i = 0; i < SHORE.length - 1; i++) {
      this.lod.part(i < 6 ? 'shore S' : 'shore W');
      let P = SHORE[i], Q = SHORE[i + 1];
      const cut = (A, B) => { const L = Math.hypot(B[0] - A[0], B[1] - A[1]), k = (DOCK.gate + 0.1) / L; return [A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k]; };   // opening for the boat landing
      if (P[0] === DOCK.x) P = cut(P, Q); else if (Q[0] === DOCK.x) Q = cut(Q, P);
      b.span(M.stone, P, Q, -1.3, 0.12, 0.7, { tile: 1.5 });
      b.span(M.steel, P, Q, 0.95, 1.0, 0.05, { tile: 1 });
      const L = Math.hypot(Q[0] - P[0], Q[1] - P[1]);
      for (let a = 0; a < L; a += 2) b.box(M.steel, 0.05, 0.9, 0.05, P[0] + (Q[0] - P[0]) * a / L, 0.55, P[1] + (Q[1] - P[1]) * a / L);
      this.coll.seg(P, Q, 0.5, -2, 2);
    }
    this.mapShapes.push({ kind: 'water', pts: LAKE });
    this.lod.all(); { const n = this.root.children.length; buildDock(this); this.lod.part('dock', 160); this.lod.hang(...this.root.children.slice(n)); this.lod.all(); }      // (its sign and the rack with the life jackets)
    // roads & pavements
    // ĐT416 on its real line (roads.js): a strip of the given width beside the centre line, mitred at the bends
    const strip = (mat, off, w, y0, y1, tile, cuts = null) => {      // cuts: [from, to] in z that are left out (the north road, the lowered kerb at the gate); only the pavements have them, and those are floors, too
      const n = EAST.length, pts = EAST.map((p, i) => {
        const a = EAST_SEG[Math.max(0, i - 1)], c = EAST_SEG[Math.min(n - 2, i)]; let nx = a.dz + c.dz, nz = -(a.dx + c.dx); const L = Math.hypot(nx, nz); nx /= L; nz /= L;
        const k = off / (nx * a.dz - nz * a.dx); return [p[0] + nx * k, p[1] + nz * k];
      });
      for (let i = 0; i < n - 1; i++) {
        const g = EAST_SEG[i], ext = (j) => { if (j <= 0 || j >= n - 1) return 0; const u = EAST_SEG[j - 1], v = EAST_SEG[j]; return (w / 2) * Math.tan(Math.acos(Math.min(1, u.dx * v.dx + u.dz * v.dz)) / 2); };
        const e0 = ext(i), e1 = ext(i + 1);
        const A = [pts[i][0] - g.dx * e0, pts[i][1] - g.dz * e0], B = [pts[i + 1][0] + g.dx * e1, pts[i + 1][1] + g.dz * e1], y = y1 + (i % 2) * 0.002;
        const at = (z) => [A[0] + (B[0] - A[0]) * (z - A[1]) / (B[1] - A[1]), z];
        const h = w / 2, put = (P, Q) => { b.span(mat, P, Q, y0, y, w, { tile }); if (cuts) this.fl.poly([[P[0] + g.dz * h, P[1] - g.dx * h], [Q[0] + g.dz * h, Q[1] - g.dx * h], [Q[0] - g.dz * h, Q[1] + g.dx * h], [P[0] - g.dz * h, P[1] + g.dx * h]], y1); };
        let from = A; for (const [z0, z1] of cuts || []) { if (!from || z1 <= from[1] || z0 >= B[1]) continue; if (z0 > from[1]) put(from, at(z0)); from = z1 < B[1] ? at(z1) : null; } if (from) put(from, B);
      }
    };
    // the asphalt itself belongs to the map cells (region.js); the school's pavement lies along its fence only: across the street and further on there is none
    strip(M.concrete, 79.6 - ROAD_X, 5, 0, 0.18, 2, [[-999, -66], kerbCut(), [68, 999]]);
    const topOnly = (g) => without(g, 0, 1, 3, 4, 5);      // paint on the road
    for (const [, c] of CROSSINGS) for (let d = -2.4; d <= 2.41; d += 0.8) { const [x, z] = front(ROAD_X, c + d); topOnly(b.box(M.white, EAST_W - 0.6, 0.05, 0.45, x, 0.026, z, { ry: FRONT.ry, tile: 1 })); }   // zebra crossings
    this.buildTown(rng(11));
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
    const OWN = new Map(), goods = (m) => { let c = OWN.get(m); if (!c) { c = m.clone(); c.userData = { ...m.userData, part: { b: 'shop ' + S.id, k: 0, sill: Infinity, reach: 70 } }; OWN.set(m, c); OWN.set(c, c); } return c; };      // small things on the shelves: drawn only near (campuslod.js)
    const PROD = ['#e53935', '#fdd835', '#43a047', '#1e88e5', '#fb8c00', '#8e24aa', '#f5f5f5', '#00acc1'].map(c => goods(lit(c, 0.18)));
    let pi = 0; const prod = () => PROD[(pi = (pi * 5 + 3) % PROD.length)];
    const PA = { ...productAtlas() }, FA = { ...foodAtlas() }; let ci = (S.id.length * 7) % 16; PA.mat = goods(PA.mat);
    const FACE = { 'u+': Math.PI / 2, 'u-': -Math.PI / 2, 'v-': Math.PI };
    // a printed packet: coloured box + its front label (product atlas), facing the aisle
    const packet = (pool, u, y, v, su, sh, sv, face) => {
      const i = ci++, body = goods(lit(PA.color(pool, i), 0.15));
      box(body, su, sh, sv, u, y, v);
      const fw = face === 'v-' ? su : sv, off = (face === 'v-' ? sv : su) / 2 + 0.003;
      const [du, dv] = face === 'u+' ? [off, 0] : face === 'u-' ? [-off, 0] : [0, -off];
      geo(PA.mat, cellPlane(fw * 0.98, sh * 0.98, PA.cell(pool, i)), u + du, y, v + dv, [0, FACE[face], 0]);
    };
    const bottle = (u, y, v, face) => {   // drink bottle: tinted body, printed label band, cap
      const i = ci++;
      geo(goods(lit(PA.color('drink', i), 0.12)), new THREE.CylinderGeometry(0.038, 0.042, 0.24, 10), u, y, v);
      const band = cellBand(0.045, 0.1, PA.cell('drink', i)); band.rotateY(face === 'u+' ? Math.PI : face === 'u-' ? 0 : Math.PI / 2);
      geo(PA.mat, band, u, y - 0.01, v);
      geo(goods(lit('#f6f6f4', 0.24)), new THREE.CylinderGeometry(0.018, 0.018, 0.035, 8), u, y + 0.135, v);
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
    const signs = document.createElement('canvas'), SC = 2, SR = Math.ceil((SHOPS.length + 1) / SC); signs.width = 512 * SC; signs.height = 128 * SR; let signNo = 0;      // all shop signs (and the menu of the tea shop) on one sheet
    const signTex = new THREE.CanvasTexture(signs); signTex.colorSpace = THREE.SRGBColorSpace; signTex.anisotropy = 4; const signSheet = new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.6, name: 'shopSigns' });
    const signMat = (t, c) => {
      const i = signNo++, x = (i % SC) * 512, y = Math.floor(i / SC) * 128, g = signs.getContext('2d'); g.save(); g.fillStyle = c; g.fillRect(x, y, 512, 128); g.translate(x, y + 8);      // (8 px of the same colour above and below: no neighbour shines in from afar)
      g.fillStyle = c; g.fillRect(0, 0, 512, 112); g.strokeStyle = '#ffd54f'; g.lineWidth = 6; g.strokeRect(5, 5, 502, 102);
      g.fillStyle = '#fff'; g.font = 'bold 54px "Segoe UI", Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 256, 60, 480); g.restore();
      const m = new THREE.MeshStandardMaterial({ name: 'shopSign' }); m.userData = { sheet: signSheet, cell: [(x + 1) / signs.width, 1 - (y + 120) / signs.height, (x + 511) / signs.width, 1 - (y + 8) / signs.height] }; return m;
    };
    const gateMat = pm('#3b3f44', 0.45, 0.7), doorMat = pm('#7b4a2a', 0.7), plateMat = pm('#1e5bb8', 0.5);
    const stoolMat = pm('#1e88e5', 0.6), tableMat = pm('#e53935', 0.6), glassCase = pm('#cfe8f5', 0.1, 0.2, { transparent: true, opacity: 0.55 });
    const FOOD_SHOPS = new Set(['com', 'trasua', 'banhmi', 'pho', 'taphoa']);
    let houseNo = 1;    const FH = 3.3, G = 3.8, ROOM = 7;   // floor height, ground floor height, shop room depth
    /**
     * One tube house. (ox, oz) = facade corner, ux/uz = frontage direction, vx/vz = into the house.
     */
    const house = ({ at: [ox, oz], dir: [ux, uz], w, d, lv: floors, shop, paint, roof }) => {
      const vx = -uz * sgn, vz = ux * sgn, ry = Math.atan2(-uz, ux);
      const P = (u, v) => [ox + ux * u + vx * v, oz + uz * u + vz * v];
      const potted = (u, y, v, k) => {   // terracotta pot with a small bush
        const [x, z] = P(u, v); b.geo(this.M.orange, new THREE.CylinderGeometry(0.17 * k, 0.12 * k, 0.26 * k, 9, 1, true), [x, y + 0.13 * k, z]); b.geo(this.M.orange, new THREE.CylinderGeometry(0.19 * k, 0.185 * k, 0.05 * k, 9), [x, y + 0.26 * k, z]);
        for (let i = 0; i < 7; i++) { const a = i * 2.4; this.leafCards.push({ p: [x + Math.cos(a) * 0.1 * k, y + (0.36 + (i % 3) * 0.13) * k, z + Math.sin(a) * 0.1 * k], r: [a * 1.7, a, a * 0.6], s: 0.46 * k, hue: [0.29 + (i % 2) * 0.03, 0.5, 0.33] }); }
      };
      const box = (mat, du, h, dv, u, y, v, tile = 1) => { const [x, z] = P(u, v); b.box(mat, du, h, dv, x, y, z, { ry, tile }); };
      const obb = (u0, u1, v0, v1, y0, y1) => { const [x, z] = P((u0 + u1) / 2, (v0 + v1) / 2); this.coll.add(x, z, Math.abs(u1 - u0) / 2, Math.abs(v1 - v0) / 2, ux, uz, y0, y1); };
      const H = G + (floors - 1) * FH, fac = pm(paint || FACADE[Math.floor(r() * FACADE.length)], 0.9);
      const shopDef = shop ? SHOPS.find(s => s.id === shop) : null;
      if (shopDef) {
        // the ground floor is a real room you walk into; the upper floors sit on top of it
        if (floors > 1) box(side, w, H - G, d, w / 2, G + (H - G) / 2, d / 2 + 0.05, 3); else box(side, w, H - 3.17, ROOM, w / 2, (H + 3.17) / 2, ROOM / 2 + 0.05, 3);      // the loft over the ceiling
        box(side, w, G, d - ROOM, w / 2, G / 2, ROOM + (d - ROOM) / 2 + 0.05, 3);
        box(fac, w, H - (G - 1.0), 0.12, w / 2, G - 1.0 + (H - G + 1.0) / 2, 0, 2);
        for (const u of [0.17, w - 0.17]) box(fac, 0.34, G - 1.0, 0.16, u, (G - 1.0) / 2, 0, 1);
        for (const u of [-0.03, w + 0.03]) box(fac, 0.05, 3.25, ROOM + 0.1, u, 1.625, ROOM / 2 + 0.05, 2);      // the outer face of the side walls: no neighbour hides them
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
        box(slab, D1 - D0 + 0.3, HOME_FLOOR + 0.04, 0.5, (D0 + D1) / 2, (HOME_FLOOR + 0.04) / 2, -0.2);      // the doorstep, up from the ground
      }
      if (!shopDef) {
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
      if (roof !== 'f') {
        const h = Math.min(1.9, d * 0.17), a = Math.atan2(h, d / 2), l = Math.hypot(h, d / 2) + 0.35, cover = pm(roof, 0.8), y = H + h / 2 + 0.05;
        for (const s of [1, -1]) { const [x, z] = P(w / 2, d / 2 - s * (d / 4 + 0.13)); b.box(cover, w + 0.5, 0.12, l, x, y - 0.05, z, { ry, rx: s * a, tile: 1 }); }
        for (const u of [0, w]) { const g = new THREE.BufferGeometry(), T = [P(u, 0), P(u, d), P(u, d / 2)], v = T.map(([x, z], i) => [x, i === 2 ? H + h : H, z]); g.setAttribute('position', new THREE.Float32BufferAttribute((u ? [v[1], v[0], v[2]] : [v[0], v[1], v[2]]).flat(), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, d / 3, 0, d / 6, h / 3], 2)); g.computeVertexNormals(); b.add(side, g); }
      } else {
        box(fac, w, 0.9, 0.12, w / 2, H + 0.45, 0);
        const [tx, tz] = P(w * 0.35, d * 0.5); b.geo(inox, new THREE.CylinderGeometry(0.55, 0.55, 1.4, 14), [tx, H + 1.3, tz], [0, ry, Math.PI / 2]);
        for (const dx of [-0.4, 0.4]) b.box(rail, 0.06, 0.6, 0.06, tx + dx, H + 0.3, tz);
        if (r() < 0.7) { const [sx, sz] = P(w * 0.7, d * 0.4); b.box(solar, 1.2, 0.05, 1.6, sx, H + 0.9, sz, { ry, rx: -0.5 }); }
      }
      if (!shopDef) {
        const solid = obb;
        solid(0, 0.15, -0.07, HOME_ROOM, 0, 3.3); solid(w - 0.15, w, -0.07, HOME_ROOM, 0, 3.3);
        solid(0, HOME_DOOR[0], -0.07, 0.07, 0, 3.3); solid(HOME_DOOR[1], w, -0.16, 0.12, 0, 3.3); solid(0, w, HOME_ROOM - 0.05, d, 0, 3.3);
        solid(0, w, 0, d, 3.25, H); solid(HOME_DOOR[0], HOME_DOOR[1], -0.06, 0.06, G - 1.0, 3.3);
      }
      if (shopDef) obb(0, w, ROOM, d, 0, H);
      if (shopDef) obb(0, w, ROOM, d, G - 0.4, H);   // (upper floors – unreachable anyway)
    };
    const sgn = -1;   // houses extend away from the street
    // the walk-in shops and homes stand where houses really stand, scattered along the street (schoolshops.js); all other houses come with the map cells
    WALKIN.forEach((h, i) => { this.lod.part('walk-in ' + i, undefined, 90); house(h); }); this.lod.all();
    this.coll.seg([138.28, -134.31], [146.25, -133.59], 0.73, 0, 3.3);      // the hollow between the home and the phone shop next to it: who slipped down behind the furniture was pushed through the thin wall and stood there for good
  }
  /** Canteen serving line: hot counter with sneeze guard and food pans, rice cooker, soup pots, tray stack,
   *  drinks fridge, cutlery, menu board, tray-return trolley and hand-wash sinks. E at the counter opens the menu UI. */
  buildServingLine(xm, x1, z1, y, room) {
    const M = this.M, b = this.b, cx = (xm + x1) / 2 + 0.5, cz = z1 - 4, len = 12;
    const FA = foodAtlas();
    const P = palette(['#f0a43a', '#5f9e3c', '#d8b27a', '#c9ced6', '#ffffff', '#ffa726', '#2f80ed', '#e53935', '#81c784', '#fdd835']);      // (one material for all these small things)
    // counter body + top + kick plate
    b.box(M.steel, len, 0.88, 0.75, cx, y + 0.44, cz, { tile: 1 });
    b.box(M.black, len, 0.12, 0.7, cx, y + 0.06, cz - 0.03, { tile: 1 });
    b.box(M.steel, len + 0.1, 0.04, 0.85, cx, y + 0.9, cz, { tile: 1 }); for (let i = 0; i < 8; i++) b.geo(M.steel, raised(1.38, 0.6, 0.03, 0.014), [cx - len / 2 + 0.75 + i * 1.5, y + 0.47, cz - 0.375], [0, Math.PI, 0]);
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
    for (let x = cx - len / 2 + 0.4; x < cx + len / 2 - 2.2; x += 1.6) b.box(M.steel, 0.03, 0.72, 0.03, x, y + 1.27, cz + 0.1);
    b.box(M.steel, len - 2.5, 0.06, 0.12, cx - 1.1, y + 1.65, cz + 0.12, { tile: 1 });
    b.box(M.lamp, len - 2.7, 0.015, 0.08, cx - 1.1, y + 1.615, cz + 0.12, { tile: 0 });
    // rice cooker cabinet + soup pots at the far (east) end of the counter
    const ex = cx + len / 2 - 1.2;
    b.box(M.steel, 0.9, 0.55, 0.6, ex, y + 1.2, cz + 0.05, { tile: 1 });
    for (const dy of [0.1, 0.32]) b.box(M.black, 0.8, 0.015, 0.01, ex, y + 1.05 + dy, cz - 0.25);
    for (const [dx, c] of [[-0.9, '#f0a43a'], [0.7, '#5f9e3c']]) {      // (beside the cabinet, not in it)
      b.geo(M.steel, new THREE.CylinderGeometry(0.2, 0.2, 0.32, 18, 1, true), [ex + dx + 0.1, y + 1.08, cz - 0.95 + 0.9]);
      b.geo(P.mat, P.dab(new THREE.CircleGeometry(0.19, 18), c), [ex + dx + 0.1, y + 1.2, cz - 0.05], [-Math.PI / 2, 0, 0]);
    }
    // tray stack + cutlery holder at the start (west end), where the queue begins
    const sx = cx - len / 2 - 0.6;
    b.box(M.steel, 0.7, 0.88, 0.6, sx, y + 0.44, cz - 0.2, { tile: 1 });
    for (let i = 0; i < 12; i++) b.box(M.steel, 0.46, 0.012, 0.34, sx, y + 0.9 + i * 0.016, cz - 0.2);
    for (const [dx, c] of [[-0.22, '#d8b27a'], [0.22, '#c9ced6']]) {
      b.geo(M.steel, new THREE.CylinderGeometry(0.06, 0.06, 0.16, 12), [sx + dx, y + 0.97, cz + 0.05]);
      for (let i = 0; i < 6; i++) b.geo(P.mat, P.dab(new THREE.BoxGeometry(0.006, 0.22, 0.006), c), [sx + dx + (i % 3 - 1) * 0.02, y + 1.06, cz + 0.05 + (i > 2 ? 0.02 : -0.02)], [0, 0, (i - 2.5) * 0.04]);
    }
    this.coll.aabb(sx - 0.35, sx + 0.35, cz - 0.5, cz + 0.1, y, y + 1.1);
    // drinks fridge (glass door, bottles + milk boxes) against the west wall behind the line
    const fx = xm + 0.75, fz = z1 - 1.4;
    for (const [w, h, d, dx, h0, dz] of [[1, 2, 0.06, 0, 0, 0.32], [0.06, 2, 0.64, -0.47, 0, 0], [0.06, 2, 0.64, 0.47, 0, 0], [1, 0.24, 0.7, 0, 1.78, 0], [1, 0.26, 0.7, 0, 0, 0], ...[0, 1, 2, 3].map(r => [0.88, 0.015, 0.5, 0, 0.3 + r * 0.38, 0.02])]) b.box(M.white, w, h, d, fx + dx, y + h0 + h / 2, fz + dz, { tile: 1 });      // open inside: one sees the bottles
    b.box(M.glass, 0.85, 1.6, 0.02, fx, y + 1.05, fz - 0.36, { tile: 0 });
    for (let r = 0; r < 4; r++) for (let i = 0; i < 6; i++) {
      const c = ['#ffffff', '#ffa726', '#2f80ed', '#e53935', '#81c784', '#fdd835'][(r + i) % 6];
      b.geo(P.mat, P.dab(r % 2 ? new THREE.BoxGeometry(0.07, 0.2, 0.07).translate(0, 0.1, 0) : turned([[0.034, 0], [0.036, 0.14], [0.014, 0.2], [0.014, 0.24]], 7), c), [fx - 0.3 + i * 0.12, y + 0.315 + r * 0.38, fz - 0.14]);
    }
    // kitchen behind: back counter, stove with woks, hood
    for (const [a, c] of [[cx - len / 2, Math.min(x1 - 5.2, cx + len / 2)], [x1 - 2.75, cx + len / 2]]) { if (c <= a) continue; b.box(M.steel, c - a, 0.9, 0.7, (a + c) / 2, y + 0.45, z1 - 0.6, { tile: 1 }); this.coll.aabb(a, c, z1 - 1.0, z1 - 0.2, y, y + 1.0); }      // (the back door between them stays free)
    for (let x = cx - 4; x < cx + 1; x += 2) {
      b.geo(M.black, new THREE.CylinderGeometry(0.28, 0.18, 0.12, 16, 1, true), [x, y + 0.98, z1 - 0.6]);
      b.box(M.black, 0.5, 0.02, 0.5, x, y + 0.91, z1 - 0.6);
    }
    b.box(M.steel, len, 0.5, 0.9, cx, y + 2.6, z1 - 0.55, { tile: 1 });
    // collider of the line (counter + sneeze guard): students stay on their side
    this.coll.aabb(cx - len / 2, cx + len / 2, cz - 0.72, cz + 0.4, y, y + 1.2);
    // menu board above the counter
    const yb = Math.min(y + 2.4, room.top - 0.76); this.plane(this.M.menuBoard, 3.6, 1.3, new Frame(cx, cz + 0.45, 1, 0, 1), 0, 0, yb, 0, -1); b.box(M.black, 3.66, 1.36, 0.03, cx, yb, cz + 0.47); for (const dx of [-1.4, 1.4]) b.box(M.steel, 0.02, room.top - yb - 0.67, 0.02, cx + dx, (room.top + yb + 0.67) / 2, cz + 0.47);
    // light walls and lamps, tray rack and wash trough near the exit (east side)
    const [rx, rz] = canteenRoom(this, { xm, x1, z1, y, ...room });
    this.addInteract({ type: 'trayReturn', pos: new V3(rx - 0.9, y, rz), label: 'Trả khay' });
    this.addLabel('Trả khay', 'Rửa tay', x1 - 0.13, y + 1.85, rz, -Math.PI / 2, 0.9, 0.3);
    // where students stand to order
    for (let x = cx - len / 2 + 1.5; x < cx + len / 2; x += 3) this.addInteract({ type: 'food', pos: new V3(x, y, cz - 1.1), label: 'Chọn món – lấy khay cơm' });
  }
  /** Outdoor volleyball court (18 × 9 m) south of block 2, with a real net the ball has to clear. */
  buildVolleyball() {
    const M = this.M, b = this.b;
    const cx = 0, cz = 0, hx = 9, hz = 4.5, netH = 2.35;
    this.volley = { cx, cz, hx, hz, T: this.T };
    // surface: orange-red court with blue free zone and white lines
    const c = document.createElement('canvas'), ppm = 56; c.width = 22 * ppm; c.height = 12 * ppm;
    const g = c.getContext('2d');
    g.fillStyle = '#2d6fb5'; g.fillRect(0, 0, c.width, c.height);
    const ox = 2 * ppm, oz = 1.5 * ppm;
    g.fillStyle = '#d0623a'; g.fillRect(ox, oz, 18 * ppm, 9 * ppm);
    g.strokeStyle = '#ffffff'; g.lineWidth = 0.05 * ppm * 2;
    g.strokeRect(ox, oz, 18 * ppm, 9 * ppm);
    for (const x of [9, 6, 12]) { g.beginPath(); g.moveTo(ox + x * ppm, oz); g.lineTo(ox + x * ppm, oz + 9 * ppm); g.stroke(); }
    // dashed extensions of the attack lines, service-zone marks
    for (const z of [-1.75, 9.2]) for (const x of [6, 12]) for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(ox + x * ppm, oz + (z + i * 0.35) * ppm); g.lineTo(ox + x * ppm, oz + (z + i * 0.35 + 0.15) * ppm); g.stroke(); }
    for (const x of [-0.35, 18.2]) for (const z of [0, 9]) { g.beginPath(); g.moveTo(ox + x * ppm, oz + z * ppm); g.lineTo(ox + (x + 0.15) * ppm, oz + z * ppm); g.stroke(); }
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const court = new THREE.Mesh(new THREE.PlaneGeometry(22, 12), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.75, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }));
    court.rotation.x = -Math.PI / 2; court.position.set(cx, 0.045, cz); court.receiveShadow = true;
    this.root.add(court);
    // posts + net
    for (const s of [-1, 1]) {
      const pz = cz + s * (hz + 0.6);
      b.geo(M.steel, new THREE.CylinderGeometry(0.05, 0.05, netH + 0.15, 12), [cx, (netH + 0.15) / 2, pz]);
      this.coll.aabb(cx - 0.1, cx + 0.1, pz - 0.1, pz + 0.1, 0, netH + 0.15);
    }
    for (const s of [-1, 1]) b.geo(M.blueRoof, softBox(0.22, 1.7, 0.22, 0.05), [cx, 0.9, cz + s * (hz + 0.6)]);      // padded posts
    volleyNet(this, cx, cz, hz + 0.55, hz, netH);
    // the net stops players and low balls (players can still jump to spike over it)
    this.coll.aabb(cx - 0.03, cx + 0.03, cz - hz - 0.6, cz + hz + 0.6, netH - 0.95, netH);
    // referee chair + benches
    umpireChair(this, cx, cz - hz - 1.6);
    for (const s of [-1, 1]) {
      const x = cx + s * 6;
      this.inst.place('parkBench', x, 0, cz + hz + 2.2, Math.PI);
      for (const dx of [-0.4, 0.4]) this.seatAt(x + dx, 0, cz + hz + 2.25, Math.PI, 0.46, 'Ngồi xem bóng chuyền');
    }
    this.ball('volley', cx - 4, 0.3, cz + 1);
    this.mapShapes.push({ kind: 'pitch', pts: [[cx - hx, cz - hz], [cx + hx, cz - hz], [cx + hx, cz + hz], [cx - hx, cz + hz]], label: 'Bóng chuyền', sub: '' });
    this.places.push({ name: 'Sân bóng chuyền', x: cx - 7, z: cz + 1, yaw: -Math.PI / 2 });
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
    poleFoot(this, x, z, 11.6);
    this.coll.aabb(x - 1.2, x + 1.2, z - 1.2, z + 1.2, 0, 0.6);
    b.geo(M.steel, new THREE.CylinderGeometry(0.04, 0.07, 11, 16), [x, 6.1, z]);
    const geo = new THREE.PlaneGeometry(2.4, 1.6, 24, 12);
    const flag = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: T.flagTexture(), side: THREE.DoubleSide, roughness: 0.8 }));
    flag.position.set(x, 10.75, z + 1.22); flag.rotation.y = -Math.PI / 2; flag.castShadow = true;
    this.root.add(flag);
    const base = geo.attributes.position.array.slice();
    this.animated.push((dt, t) => {
      if (flag.position.distanceToSquared(this.eyes[0]) > 32400) return;      // (180 m)
      const p = geo.attributes.position.array;
      for (let i = 0; i < p.length; i += 3) { const u = (base[i] + 1.2) / 2.4; p[i + 2] = Math.sin(u * 5 - t * 4.2) * 0.14 * u + Math.sin(u * 9 - t * 6 + base[i + 1] * 2) * 0.035 * u; }
      geo.attributes.position.needsUpdate = true; geo.computeVertexNormals();
    });
  }

  // ---------------------------------------------------------------- sports: pitch + track, basketball, grandstand
  buildSports() {
    this.turned(PITCH.ox, PITCH.oz, PITCH.a, () => this.pitch()); this.turned(COURT.ox, COURT.oz, COURT.a, () => this.outdoorCourt());
  }
  pitch() {
    const M = this.M, b = this.b, { L, W, track } = PITCH, cx = 0, cz = 0;
    const pitch = new THREE.Mesh(new THREE.PlaneGeometry(W, L), new THREE.MeshStandardMaterial({ map: T.pitchTexture(W, L, track), roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }));
    pitch.rotation.set(-Math.PI / 2, 0, Math.PI / 2); pitch.position.set(cx, 0.045, cz); pitch.receiveShadow = true;
    this.root.add(pitch);
    // goals
    this.goals = [];
    for (const dir of [-1, 1]) {
      const gx = cx + dir * (L / 2 - track - 1.5), gz = cz;
      for (const dz of [-2.5, 2.5]) { b.box(M.white, 0.1, 2.1, 0.1, gx, 1.05, gz + dz); this.coll.aabb(gx - 0.06, gx + 0.06, gz + dz - 0.06, gz + dz + 0.06, 0, 2.1); }
      b.box(M.white, 0.1, 0.1, 5.1, gx, 2.1, gz);
      goalNet(this, gx, gz, dir, 2.5, 2.1);
      this.coll.aabb(Math.min(gx + dir * 1.4, gx + dir * 1.45) - 0.03, Math.max(gx + dir * 1.4, gx + dir * 1.45) + 0.03, gz - 2.5, gz + 2.5, 0, 2);
      this.goals.push({ x: gx, z: gz, dir, T: this.T });
    }
    this.ball('foot', cx, 0.3, cz);
    // floodlight masts
    for (const [x, z] of [[cx - L / 2 - 2, cz - W / 2 - 2], [cx + L / 2 + 2, cz - W / 2 - 2], [cx - L / 2 - 2, cz + W / 2 + 2], [cx + L / 2 + 2, cz + W / 2 + 2]]) {
      b.geo(M.steel, new THREE.CylinderGeometry(0.18, 0.3, 16, 10), [x, 8, z]);
      b.box(M.metal, 2.4, 1.2, 0.3, x, 16.2, z, { ry: Math.atan2(cx - x, cz - z) + Math.PI / 2 });
      b.box(M.lamp, 2.2, 1.0, 0.05, x + Math.sign(cx - x) * 0.12, 16.2, z + Math.sign(cz - z) * 0.12, { ry: Math.atan2(cx - x, cz - z) + Math.PI / 2 });
      this.coll.aabb(x - 0.3, x + 0.3, z - 0.3, z + 0.3, 0, 16);
    }
    grandstand(this, cx, cz + W / 2 + 3, 'Ngồi khán đài');      // south side, facing the pitch
    this.mapShapes.push({ kind: 'pitch', pts: [[cx - L / 2, cz - W / 2], [cx + L / 2, cz - W / 2], [cx + L / 2, cz + W / 2], [cx - L / 2, cz + W / 2]], label: 'Sân bóng', sub: 'T' });
    this.places.push({ name: 'Sân bóng (T)', x: cx - L / 2 - 2.5, z: cz - W / 2 - 1.5, yaw: 0, look: [0, 0] });
    for (let x = -24; x <= 24; x += 8) this.tree(x, -W / 2 - 4.4, 0.85, true, x % 16 ? 'sau' : 'xacu'); for (let z = -14; z <= 14; z += 7) this.tree(-L / 2 - 4.4, z, 0.85, true, 'sau');
  }
  outdoorCourt() {
    const M = this.M, b = this.b, COURT = { cx: 0, cz: 0 };
    const court = new THREE.Mesh(new THREE.PlaneGeometry(28, 15), new THREE.MeshStandardMaterial({ map: T.courtTexture(28, 15), roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 }));
    court.rotation.x = -Math.PI / 2; court.position.set(COURT.cx, 0.05, COURT.cz); court.receiveShadow = true;
    this.root.add(court);
    b.box(M.concrete, 31, 0.04, 17.4, COURT.cx, 0.02, COURT.cz, { tile: 2 });
    basket(this, COURT.cx - 14, COURT.cz, 1, 0); basket(this, COURT.cx + 14, COURT.cz, -1, 0);
    this.ball('basket', COURT.cx + 2, 0.3, COURT.cz + 1, { x0: COURT.cx - 15.5, x1: COURT.cx + 15.5, z0: COURT.cz - 9, z1: COURT.cz + 9, y: 0 });
    this.mapShapes.push({ kind: 'court', pts: [[COURT.cx - 14, COURT.cz - 7.5], [COURT.cx + 14, COURT.cz - 7.5], [COURT.cx + 14, COURT.cz + 7.5], [COURT.cx - 14, COURT.cz + 7.5]], label: 'Bóng rổ' });
    this.bleachers(COURT.cx - 4, COURT.cx + 12, COURT.cz + 9.6, COURT.cz + 12.8, 0, 'z-', 4, 'Ngồi khán đài bóng rổ');
    this.places.push({ name: 'Sân bóng rổ', x: 0, z: -8.6, yaw: Math.PI, look: [0, 4] });
  }

  // ---------------------------------------------------------------- bike shed, parking, guard house, pump house, water tank
  buildService() {
    const M = this.M, b = this.b;
    { const n = this.root.children.length; bikeSheds(this); this.lod.part('bikes', 90); this.lod.hang(...this.root.children.slice(n)); this.lod.all(); }      // (8)
    for (const [x0, x1, z, label, sub] of [[-38, 24, -44.4, 'Xe GV', '9'], [-38, 44, -52.6, 'Nhà xe HS', '8'], [-38, 44, -60.8, 'Nhà xe HS', '8']]) this.mapShapes.push({ kind: 'shed', pts: [[x0, z - 3.4], [x1, z - 3.4], [x1, z + 3.4], [x0, z + 3.4]], label, sub });
    // take a bicycle and ride it (E again to get off)
    for (let x = -36; x <= 42; x += 6) for (const z of [-48.5, -56.7]) if (x < 26 || z < -50) this.addInteract({ type: 'bike', pos: new V3(x, 0, z), label: 'Lấy xe đạp – đạp quanh trường' });
    this.places.push({ name: 'Nhà xe học sinh', x: 46.2, z: -46.5, yaw: Math.PI / 2, look: [24, -56] });
    guardHouse(this, 73.4, GATE_Z - 9.6);      // at the main gate (1)
    // pump house (7) + water tank (B)
    const px = -53, pz = -40;
    pumpHouse(this, px, pz);
    this.mapShapes.push({ kind: 'shed', pts: [[px - 3, pz - 2], [px + 10.5, pz - 2], [px + 10.5, pz + 2], [px - 3, pz + 2]], label: 'Bơm – bể nước', sub: '7·B' });
  }

  // ---------------------------------------------------------------- fence + gates 1 (east) and C (north)
  buildFence() {
    const M = this.M, b = this.b, { x1, z0 } = SITE;
    // the fence follows the real plot; openings: north gate (C), main gate (1), the gate to the boat landing
    const GATES = [[47, z0, 4], [...front(x1, GATE_Z), 7.6], [DOCK.x, 140.4, 2]]; fenceTrees(this, FENCE, GATES);
    for (let i = 0; i < FENCE.length; i++) {
      const P = FENCE[i], Q = FENCE[(i + 1) % FENCE.length], dx = Q[0] - P[0], dz = Q[1] - P[1], L = Math.hypot(dx, dz), gaps = [];
      for (const [gx, gz, hw] of GATES) { const t = ((gx - P[0]) * dx + (gz - P[1]) * dz) / L, d = Math.abs((gx - P[0]) * dz - (gz - P[1]) * dx) / L; if (d < 1 && t > 0 && t < L) gaps.push([Math.max(0, t - hw), Math.min(L, t + hw)]); }
      this.lod.part('fence ' + Math.floor((Math.atan2((P[1] + Q[1]) / 2 - 35, (P[0] + Q[0]) / 2 + 25) / TAU + 0.5) * 6)); fenceRun(this, P, Q, gaps);      // (six parts: half of it is always behind the player)
    }
    this.lod.all();
    this.mapShapes.push({ kind: 'fence', pts: FENCE });
    // main gate (1): pillars, arch beam and the blue school sign
    const gx = x1, fry = FRONT.ry, fbox = (mat, sx, sy, sz, x, y, z, tile = 1) => { const [a, c] = front(x, z); b.box(mat, sx, sy, sz, a, y, c, { ry: fry, tile }); };      // (front coordinates)
    mainGate(this, new THREE.MeshStandardMaterial({ map: T.gateWallTexture(), roughness: 0.6 }));
    this.addInteract({ type: 'map', pos: new V3(front(gx - 4, GATE_Z + 9)[0], 0, front(gx - 4, GATE_Z + 9)[1]), label: 'Xem bản đồ trường' });
    {   // the map board inside the gate: the plan of the school is printed on both faces, readable while walking past
      const bx = gx - 3, bz = GATE_Z + 10.4, BW = 3.3, BH = 2.3, cy = 1.85, cv = document.createElement('canvas'); cv.width = 1320; cv.height = 920;
      const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
      fbox(M.woodDark, 0.14, BH + 0.24, BW + 0.24, bx, cy, bz);
      for (const dz of [-BW / 2 + 0.2, BW / 2 - 0.2]) fbox(M.woodDark, 0.16, cy - BH / 2, 0.16, bx, (cy - BH / 2) / 2, bz + dz);
      fbox(M.orange, 0.5, 0.1, BW + 0.6, bx, cy + BH / 2 + 0.2, bz);
      const plan = new THREE.MeshBasicMaterial({ map: tex, color: 0xd8d8d8, toneMapped: false }), inHall = new THREE.Mesh(new THREE.PlaneGeometry(3.36, 2.34), plan); inHall.position.set(...this.planBoard); inHall.rotation.y = -Math.PI / 2; this.root.add(inHall);      // the same plan on the back of the honour board
      for (const [dx, ry] of [[0.075, Math.PI / 2], [-0.075, -Math.PI / 2]]) {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(BW, BH), plan);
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
        g.strokeStyle = '#6b6f75'; g.lineWidth = EAST_W * sc; g.beginPath(); let [a, c] = S(...EAST[0]); g.moveTo(a, c); for (const q of EAST.slice(1)) { [a, c] = S(...q); g.lineTo(a, c); } g.stroke(); g.lineWidth = 3.6 * sc; g.beginPath(); [a, c] = S(-5, -87); g.moveTo(a, c); [a, c] = S(115, -83.8); g.lineTo(a, c); g.stroke();
        const order = ['water', 'paving', 'garden', 'pitch', 'court', 'shed', 'building', 'gate'], shapes = this.mapShapes.filter(q => q.kind !== 'fence').sort((p, q) => order.indexOf(p.kind) - order.indexOf(q.kind));
        for (const sh of shapes) { poly(sh.pts); g.fillStyle = sh.color && sh.kind === 'building' ? sh.color : COL[sh.kind] || '#ccc'; g.fill(); if (sh.kind === 'building') { g.strokeStyle = '#c2571a'; g.lineWidth = 3; g.stroke(); } }
        const fence = this.mapShapes.find(q => q.kind === 'fence'); if (fence) { g.strokeStyle = '#333'; g.setLineDash([10, 6]); g.lineWidth = 2.5; poly(fence.pts); g.stroke(); g.setLineDash([]); }
        for (const sh of shapes) {
          if (!sh.label) continue;
          const [cx, cz] = sh.at || [0, 1].map(i => sh.pts.reduce((t, p) => t + p[i], 0) / sh.pts.length), [x, y] = S(cx, cz);
          g.font = 'bold 20px "Segoe UI", Arial'; g.lineWidth = 5; g.strokeStyle = 'rgba(255,255,255,.9)'; g.strokeText(sh.label, x, y - (sh.sub ? 11 : 0)); g.fillStyle = '#16233d'; g.fillText(sh.label, x, y - (sh.sub ? 11 : 0));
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
    this.places.push({ name: 'Cổng chính (1)', x: front(gx + 15.7, GATE_Z - 2.6)[0], z: front(gx + 15.7, GATE_Z - 2.6)[1], yaw: Math.PI / 2 + fry, look: front(gx, GATE_Z) });      // on the pavement across the street, looking at the gate
    gateApron(this);
    // north gate (C)
    northGate(this, 47, z0);
    this.places.push({ name: 'Cổng phụ (C)', x: 47, z: z0 - 15.4, yaw: Math.PI, look: [47, z0] });      // on the lane, looking at the gate
    this.mapShapes.push({ kind: 'gate', pts: [front(gx - 1, GATE_Z - 7.5), front(gx + 1, GATE_Z - 7.5), front(gx + 1, GATE_Z + 7.5), front(gx - 1, GATE_Z + 7.5)], label: 'Cổng 1' });
    this.mapShapes.push({ kind: 'gate', pts: [[42.5, z0 - 1], [51.5, z0 - 1], [51.5, z0 + 1], [42.5, z0 + 1]], label: 'C' });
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
      this.roomPlaces.push({ name: room.label + (t === 'library' ? ' – ' + room.sub : '') + ' · Tầng ' + (ctx.k + 1), x: cx, z: cz, y, yaw: Math.atan2(-(lx - cx), -(lz - cz)), room: true, f, uL, vL, t });
    }
    if (ctx?.w0) { f.w0 = ctx.w0; f.w1 = ctx.w1; if (t !== 'wc' && t !== 'hallway') { skirting(this, f, uL, vL, y, ctx.doors.filter(o => o.y0 < y + 0.05)); this.lod.outside(() => curtains(this, ctx.B0, ctx.B1, f, y, ctx.back)); } }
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
      case 'wc': return washroom(this, f, uL, vL, y, ctx.doors);
      case 'hallway': return this.fHall(f, uL, vL, y, top, room);
    }
    void ctx;
  }

  boardWall(f, uL, vL, y, room, { chalk = true, screen = 'class' } = {}) {
    const M = this.M, bv = vL / 2; f = f.w0 || f;      // (in the frame of that wall: it stands askew at the bends)
    if (chalk) {
      this.plane(M.chalk, 3.4, 1.15, f, 0.12, bv - 0.7, y + 1.55, 1, 0);
      this.boxIn(M.woodDark, f, 0.1, 0.16, bv - 2.45, bv + 1.05, y + 0.95, y + 0.99);
      this.plane(M.banner, 3.5, 0.34, f, 0.12, bv - 0.7, y + 2.39, 1, 0); dressBoard(this, f, bv - 0.7, y, y + FH - SLAB, room.type === 'class');
    }
    if (screen) this.screenAt(screen, f, 0.12, chalk ? bv + 2.2 : bv, y + 1.55, room.label);
  }
  addFans(f, uL, vL, top) {
    for (const u of [uL * 0.33, uL * 0.7]) {
      const [x, z] = f.p(u, vL / 2);
      this.b.box(this.M.metal, 0.03, 0.4, 0.03, x, top - 0.2, z);
      this.fans.push(Object.assign(new V3(x, top - 0.42, z), { lod: this.lod.here() }));
    }
  }
  fClass(f, uL, vL, y, top, room) {
    const M = this.M, w0 = f.w0 || f, w1 = f.w1 || f;
    this.boardWall(f, uL, vL, y, room);
    this.boxIn(M.floor, w0, 0.1, 1.6, 0.6, vL - 0.6, y, y + 0.18, { tile: 0.8 }); this.boxIn(M.stair, w0, 1.585, 1.625, 0.585, vL - 0.585, y + 0.13, y + 0.186);      // teacher's platform with a nosing
    this.fl.poly(quad(w0, 0.1, 1.6, 0.6, vL - 0.6), y + 0.18);
    const ty = this.put('tdesk', w0, 0.95, 1.5, y + 0.18, 1, 0);
    this.coll.frameBox(w0, 0.62, 1.28, 0.8, 2.2, y, y + 0.95);
    this.seatLocal(w0, 0.95, 1.5, y + 0.18, ty, 0, 0.55, 0.46);
    const sy = f.yaw(-1, 0);
    for (let u = 2.7; u + 0.75 < uL - 0.4; u += 1.25) for (const dv of vL > 11 ? [-3.1, -0.8, 1.5, 3.8] : [-2.3, 0, 2.3]) {
      const v = vL / 2 + dv;
      this.put('desk2', f, u, v, y, -1, 0);
      this.coll.frameBox(f, u - 0.23, u + 0.23, v - 0.6, v + 0.6, y, y + 0.76);
      for (const sx of [-0.3, 0.3]) this.seatLocal(f, u, v, y, sy, sx, 0.5, 0.46);
    }
    this.plane(M.cork, 2.4, 1.4, w1, uL - 0.12, vL / 2, y + 1.8, -1, 0); dressBack(this, w1, uL, vL, y, vL / 2);
    this.put('cabinet', w1, uL - 0.35, vL - 1.2, y, -1, 0);
    this.coll.frameBox(w1, uL - 0.6, uL - 0.1, vL - 2.0, vL - 0.4, y, y + 1.9);
    this.addFans(f, uL, vL, top);
    { const [x, z] = f.p(1.78, 0.1); this.b.geo(M.sheets, plate('switches', 0.13, 0.13, 0.01), [x, y + 1.35, z], [0, f.planeRy(0, 1), 0]); }
  }
  fLab(f, uL, vL, y, top, room) {
    const w1 = f.w1 || f;
    const LAB_LABEL = { chem: 'Làm thí nghiệm Hóa (ống nghiệm, đèn cồn, buret)', phys: 'Làm thí nghiệm Lý (mạch điện, con lắc, thấu kính)', bio: 'Soi kính hiển vi' };
    this.boardWall(f, uL, vL, y, room);
    const tv = vL > 11 ? 3.4 : 1.5, ty = this.put('tdesk', f, 0.95, tv, y, 1, 0);      // (in the deep rooms well clear of the door)
    this.coll.frameBox(f, 0.62, 1.28, tv - 0.7, tv + 0.7, y, y + 0.95);
    this.seatLocal(f, 0.95, tv, y, ty, 0, 0.55, 0.46);
    const sy = f.yaw(-1, 0);
    for (let u = 2.6; u + 1.2 < uL; u += 1.9) for (const dv of vL > 11 ? [-2.6, 0.8, 4.2] : [-1.75, 1.75]) {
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
    if (room.lab === 'chem') fumeCupboard(this, w1, uL, 0.4, 1.8, y, top);
    this.put('cabinet', w1, uL - 0.35, vL - 1.2, y, -1, 0);
    this.coll.frameBox(w1, uL - 0.6, uL - 0.1, vL - 2.0, vL - 0.4, y, y + 1.9);
    { const [kx, kz] = w1.p(uL - 1.2, vL - 1.2); this.addInteract({ type: 'labkit', lab: room.lab || 'chem', pos: new V3(kx, y, kz), label: 'Xem tủ dụng cụ – hóa chất thí nghiệm' }); }
    // wall posters (back wall), safety kit, anatomy models
    const poster = room.lab === 'chem' ? this.M.periodic : room.lab === 'phys' ? this.M.posterPhys : this.M.posterBio;
    if (room.lab === 'chem') this.plane(poster, 2.6, 1.42, w1, uL - 0.12, vL / 2 - 0.3, y + 1.85, -1, 0);
    else this.plane(poster, 1.1, 1.42, w1, uL - 0.12, vL / 2 - 0.3, y + 1.75, -1, 0);
    this.plane(this.M.posterSafety, 0.85, 1.1, w1, uL - 0.12, vL / 2 + 1.9, y + 1.7, -1, 0);
    this.put('extinguisher', w1, uL - 0.2, vL - 2.35, y, -1, 0);
    if (room.lab === 'bio') { this.put('skeleton', w1, uL - 0.55, 0.65, y, -1, 0); }
    if (room.lab === 'phys') { this.put('rtable', w1, uL - 0.75, 1.2, y, -1, 0); this.put('physSet', w1, uL - 0.75, 1.2, y - 0.13, -1, 0); }
  }
  fIT(f, uL, vL, y, top, room) {
    this.boardWall(f, uL, vL, y, room, { chalk: false });
    const sy = f.yaw(-1, 0);
    for (let u = 2.2; u + 0.9 < uL; u += 1.55) for (const dv of vL > 11 ? [-3.0, -1.0, 1.0, 3.0] : [-2.0, 0, 2.0]) {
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
    this.usable('piano', f, 6.05, 0.48, y, 0, -1, { type: 'inst', inst: 'piano', label: 'Chơi đàn piano' }, 0.75);      // (piano and drums used to stand in front of the two doors)
    this.coll.frameBox(f, 5.3, 6.8, 0.15, 0.8, y, y + 1.3);
    this.usable('organ', f, 0.9, vL - 1.3, y, 1, 0, { type: 'inst', inst: 'organ', label: 'Chơi đàn organ' }, 0.6);
    this.usable('drumKit', f, uL - 1.1, 2.5, y, -1, 0, { type: 'inst', inst: 'drums', label: 'Chơi bộ trống' }, 0.8);
    this.usable('xylophone', f, uL - 0.9, vL / 2 + 0.2, y, -1, 0, { type: 'inst', inst: 'xylo', label: 'Gõ đàn mộc cầm (xylophone)' }, 0.6);
    this.usable('danTranh', f, uL - 0.9, vL - 1.25, y, -1, 0, { type: 'inst', inst: 'tranh', label: 'Gảy đàn tranh' }, 0.65);
    for (const u of [2.9, 3.7, 4.5]) this.usable('guitarStand', f, u, 0.35, y, 0, -1, { type: 'inst', inst: 'guitar', label: 'Chơi đàn guitar' }, 0.7);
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
    stillLife(this, f, 1.4, vL / 2, y);
    const sy = f.yaw(-1, 0);
    for (let u = 3.0; u < uL - 0.8; u += 1.6) for (let v = 1.3; v < vL - 0.9; v += 1.5) {
      const [x, z] = f.p(u, v);
      this.inst.place('easel', x, y, z, sy); painting(this, x, y, z, sy, Math.round(u * 5 + v * 3));
      const [ox, oz] = rotY(0, 0.75, sy);
      this.inst.place('stool', x + ox, y, z + oz, sy); this.seatAt(x + ox, y, z + oz, sy, 0.68, 'Ngồi vẽ tranh').act = 'paint';
      this.coll.frameBox(f, u - 0.25, u + 0.2, v - 0.35, v + 0.35, y, y + 1.6);
    }
  }
  fStem(f, uL, vL, y, top, room) {
    this.boardWall(f, uL, vL, y, room, { chalk: false });
    let k = 0;
    for (let u = 2.9; u < uL - 2.4; u += 2.8) for (const v of vL > 11 ? [vL * 0.18, vL * 0.43, vL * 0.68] : [vL * 0.3, vL * 0.72]) {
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
    for (const v of [vL * 0.28, vL * 0.72]) this.usable('stemBench', f, uL - 0.55, v, y, 1, 0, { type: 'act', act: 'circuit', label: 'Lắp mạch điện – đo bằng đồng hồ vạn năng' }, 0.75);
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
    for (let u = 2.4; u + 1.1 < uL; u += 2.6) for (const v of [2.0, 4.3, 6.6, 8.9]) {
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
    this.put('cabinet', f, 0.4, vL - 0.8, y, 1, 0); this.coll.frameBox(f, 0.15, 0.65, vL - 1.6, vL, y, y + 1.9); this.hang('timetable', 1.1, 0.77, f, uL - 0.1, vL / 2 - 2.2, y + 1.75, -1); this.hang('clock', 0.36, 0.36, f, uL - 0.1, vL / 2, y + 2.8, -1);
  }
  fOffice(f, uL, vL, y, top, room) {
    const M = this.M;
    const dy = this.put('tdesk', f, uL / 2, vL - 1.6, y, 0, -1);
    this.coll.frameBox(f, uL / 2 - 0.7, uL / 2 + 0.7, vL - 1.95, vL - 1.25, y, y + 0.8);
    this.seatLocal(f, uL / 2, vL - 1.6, y, dy, 0, 0.55, 0.46);
    for (const du of [-0.45, 0.45]) { const [x, z] = f.p(uL / 2 + du, vL - 2.5), yaw = f.yaw(0, 1); this.inst.place('chairBlue', x, y, z, yaw); this.seatAt(x, y, z, yaw, 0.46); }
    this.plane(M.flag, 1.5, 1.0, f, 0.12, vL - 1.6, y + 2.0, 1, 0);      // (on the wall, the windows stay free)
    const sofaYaw = this.put('sofa', f, 1.2, 2.6, y, 1, 0);
    for (const lx of [-0.6, 0, 0.6]) this.seatLocal(f, 1.2, 2.6, y, sofaYaw, lx, 0.05, 0.44);
    this.coll.frameBox(f, 0.75, 1.65, 1.6, 3.6, y, y + 0.5);
    this.boxIn(M.woodDark, f, 2.0, 2.8, 2.2, 3.0, y, y + 0.42, { collide: true });
    this.put('cabinet', f, uL - 0.35, 1.6, y, -1, 0); this.coll.frameBox(f, uL - 0.6, uL - 0.1, 0.8, 2.4, y, y + 1.9);
    this.put('pot', f, uL - 0.6, vL - 0.6, y, 0, 1); this.hang('notice', 1.7, 1.09, f, 0.1, 2.6, y + 1.62, 1); this.hang('timetable', 1.1, 0.77, f, uL - 0.1, vL / 2, y + 1.65, -1); this.hang('clock', 0.36, 0.36, f, uL - 0.1, vL / 2, y + 2.6, -1);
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
    sickRoom(this, f, uL, vL, y);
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
  /** kind: one of nature.js, or 'green' / 'autumn' = campustrees.js picks the kind that belongs there. */
  tree(x, z, s = 1, collide = true, kind = 'green', y0 = 0) {
    this.trees.add(kind, ...(this.T ? (([a, c]) => [a, y0, c])(this.T.P(x, z)) : [x, y0, z]), s);
    if (collide) this.coll.aabb(x - 0.3 * s, x + 0.3 * s, z - 0.3 * s, z + 0.3 * s, y0, y0 + 3.6 * s);
  }
  /** Small brick ring with plants round a tree that stands in the paving (foot of the tree: 0.26). */
  treeRing(x, z) { this.inst.place('palmRing', x, 0, z, 0); this.fl.poly([[x - 0.62, z - 0.62], [x + 0.62, z - 0.62], [x + 0.62, z + 0.62], [x - 0.62, z + 0.62]], 0.3); plantBed(this.leafCards, x, z, 0.28, 0.34); }
  leafClump(x, y, z, size, hue) {
    for (let i = 0; i < 6; i++) this.leafCards.push({ p: [x + (Math.random() - 0.5) * size, y + Math.random() * 0.4, z + (Math.random() - 0.5) * size * 1.4], r: [Math.random() * 3, Math.random() * 3, Math.random() * 3], s: 1.0, hue: [hue, 0.5, 0.35] });
  }
  finishTrees() {
    const all = this.leaves = new THREE.Group(); all.name = 'trees'; this.root.add(all); this.trees.build(all); if (this.flowers) all.add(flowerMesh(this.flowers));      // (weather.js hides this group while it looks for what lies under the sky)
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
    all.add(inst);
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
    const update = (t, e) => { let n = 0; this.fans.forEach((p, i) => { if (e && (!p.lod.on || p.distanceToSquared(e) > 1300)) return; q.setFromAxisAngle(axis, phase[i] + t * 9); m.compose(p, q, s); blades.setMatrixAt(n++, m); }); blades.count = n; blades.visible = n > 0; blades.instanceMatrix.needsUpdate = true; };      // (up to 36 m)
    update(0); blades.computeBoundingSphere();
    this.fanMesh = blades;
    this.animated.push((dt, t) => update(t, this.eyes[0]));
  }

  ball(kind, x, y, z, court = null) {
    const plan = this.T; if (plan) [x, z] = plan.P(x, z);
    const r = kind === 'foot' ? 0.11 : kind === 'volley' ? 0.105 : 0.12;
    const tex = (() => {
      const c = document.createElement('canvas'); c.width = 128; c.height = 64; const g = c.getContext('2d');
      if (kind === 'foot') { g.fillStyle = '#f4f4f4'; g.fillRect(0, 0, 128, 64); g.fillStyle = '#111'; for (let i = 0; i < 8; i++) { g.beginPath(); g.arc((i * 37) % 128, (i * 23) % 64, 8, 0, TAU); g.fill(); } }
      else if (kind === 'volley') { const cols = ['#f5f1e6', '#f3c22c', '#2f5fb8']; for (let i = 0; i < 6; i++) { g.fillStyle = cols[i % 3]; g.fillRect(0, i * 64 / 6, 128, 64 / 6 + 1); } g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 1; for (const xx of [42, 85]) { g.beginPath(); g.moveTo(xx, 0); g.lineTo(xx, 64); g.stroke(); } }
      else { g.fillStyle = '#e0702a'; g.fillRect(0, 0, 128, 64); g.strokeStyle = '#222'; g.lineWidth = 2; for (const x of [32, 64, 96]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 64); g.stroke(); } g.beginPath(); g.moveTo(0, 32); g.lineTo(128, 32); g.stroke(); }
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
    })();
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.55 }));
    mesh.castShadow = true; mesh.position.set(x, y, z); mesh.userData.placed = true;
    this.root.add(mesh);
    const ball = { T: plan, i: this.balls.length, kind, r, mesh, pos: mesh.position, vel: new V3(), home: new V3(x, y, z), sleep: false, cool: 0, holder: null, court, outT: 0, lastBy: null };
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
      const [vx, vz] = V ? V.T.back(b.pos.x, b.pos.z) : [0, 99], fx = V ? V.T.turn(forward.x, forward.z)[0] : 0;
      if (V && Math.abs(vz) < V.hz + 4) {
        const toNet = -vx * Math.sign(fx || 1);
        if (toNet > 0 && Math.abs(fx) > 0.3) sp = Math.min(9, Math.max(4.2, (toNet / Math.abs(fx) + 4.5) / 1.6));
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
        const C = b.court, [bx, bz] = b.T ? b.T.back(b.pos.x, b.pos.z) : [b.pos.x, b.pos.z], out = bx < C.x0 || bx > C.x1 || bz < C.z0 || bz > C.z1 || b.pos.y < C.y - 1;
        if (!out) b.outT = 0;
        else if ((b.outT += dt) > (b.pos.y - b.r - this.fl.heightAt(b.pos.x, b.pos.z, b.pos.y) < 0.3 ? 0.5 : 1.6)) {
          const m = 1.8;
          const nx = Math.min(C.x1 - m, Math.max(C.x0 + m, bx)), nz = Math.min(C.z1 - m, Math.max(C.z0 + m, bz)), [wx, wz] = b.T ? b.T.P(nx, nz) : [nx, nz]; b.pos.set(wx, C.y + 1.4, wz);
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
            const [vx, vz] = V.T.back(b.pos.x, b.pos.z); if (Math.abs(vx) < V.hx && Math.abs(vz) < V.hz) this.onScore?.('volley', b, vx < 0 ? 'west' : 'east');
            else if (Math.abs(vx) < V.hx + 6 && Math.abs(vz) < V.hz + 5) this.onScore?.('volleyOut', b);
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
        const [px] = gl.T.back(prev.x, prev.z), [qx, qz] = gl.T.back(b.pos.x, b.pos.z), crossed = (px - gl.x) * gl.dir < 0 && (qx - gl.x) * gl.dir >= 0;
        if (crossed && Math.abs(qz - gl.z) < 2.5 && b.pos.y < 2.1) { this.onScore?.('goal', b); setTimeout(() => { b.pos.copy(b.home); b.vel.set(0, 0, 0); this.onBall?.(b); }, 2500); }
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
  indoor(x, y, z) { const h = this.fl.heightAt(x, z, y + 4.6); return h > y + 2.2 || !!this.inRoom?.(x, y, z); }      // inRoom: the furnished rooms of the map, whose roofs are no floors (region.js)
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
    const E = this.eyes ||= [new V3(), new V3()], cam = player?.camera; if (player) { E[1].copy(player.pos); E[1].y += 1.5; E[0].copy(cam ? cam.position : E[1]); } else E[0].copy(E[1].set(68, 7, 36));      // (the picture behind the start page is taken from there)
    this.lod.update(E, dt);
    for (const f of this.animated) f(dt, t);
    if (player) this.trees.update(player.pos.x, player.pos.z);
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
