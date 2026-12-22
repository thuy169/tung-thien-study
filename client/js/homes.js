// Nhà dân trên phố: nhà nào cũng vào được, có chủ nhà và một chức năng dùng được.
// Nội thất mỗi nhà là một khối duy nhất (màu theo đỉnh), chỉ dựng khi người chơi đến gần nên không làm nặng máy.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { npcQuestion } from './tutor.js';
import { renderRich } from './mathtext.js';
import { modal, show } from './rooms.js';
import { Avatar } from './avatars.js';
import { NOEL } from './noel-config.js';

export const HOME_FLOOR = 0.18, HOME_ROOM = 6.5, HOME_DOOR = [0.45, 1.95];
const rng = (seed) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/** One theme = one kind of family; `act` opens something that already works elsewhere in the game. */
export const THEMES = [
  { id: 'pc', title: 'Nhà kỹ sư phần mềm', who: 'anh', act: '🖥️ Dùng máy tính', station: 'Ngồi vào máy tính – Gemini, Google, tra cứu bài tập', hello: 'Vào chơi đi em! Máy tính ở góc kia, em cứ dùng tự nhiên.',
    talk: ['Muốn học lập trình thì cứ làm thử một chương trình nhỏ trước đã.', 'Gặp lỗi thì đọc kỹ thông báo lỗi, đừng vội xóa đi viết lại.', 'Ngồi máy 45 phút thì đứng dậy cho mắt nghỉ một chút em nhé.'] },
  { id: 'piano', title: 'Nhà cô dạy nhạc', who: 'cô', girl: true, act: '🎹 Chơi đàn piano', station: 'Chơi đàn piano', hello: 'Chào em! Đàn cô vừa lên dây xong, em thử một bài nhé?',
    talk: ['Tập chậm mà đúng, rồi mới tập nhanh.', 'Mỗi ngày 15 phút tốt hơn cuối tuần tập dồn 2 tiếng.', 'Nốt La chuẩn có tần số 440 Hz đấy em.'] },
  { id: 'paint', title: 'Nhà họa sĩ', who: 'chú', act: '🎨 Vẽ tranh', station: 'Ngồi vẽ tranh', hello: 'Ồ, có khách! Giá vẽ để sẵn kia, cháu vẽ thử phố mình mùa này xem.',
    talk: ['Ba màu gốc của màu bột là đỏ, vàng, lam.', 'Nhìn kỹ trước khi đặt bút, vẽ là học cách quan sát.', 'Bóng đổ trên tuyết hơi ngả xanh, cháu để ý xem.'] },
  { id: 'circuit', title: 'Nhà bác thợ điện', who: 'bác', act: '🔌 Lắp mạch điện', station: 'Lắp mạch điện trên bàn thợ', hello: 'Vào đây cháu! Bàn thợ của bác đấy, lắp thử một mạch xem bóng có sáng không.',
    talk: ['Sửa điện thì việc đầu tiên là ngắt cầu dao.', 'Bóng LED 9 W sáng ngang bóng sợi đốt 60 W, đỡ tốn điện hẳn.', 'Mắc song song thì một bóng hỏng, bóng kia vẫn sáng.'] },
  { id: 'book', title: 'Nhà thầy giáo về hưu', who: 'thầy', old: true, act: '📚 Mượn sách xem lời giải', station: 'Lấy sách trên tủ', hello: 'Chào em. Tủ sách này thầy gom cả đời, em cứ lấy mà đọc.',
    talk: ['Đọc xong một trang, gấp sách lại và tự kể lại nội dung.', 'Làm sai cũng tốt, miễn là biết mình sai ở bước nào.', 'Đề thi đọc hai lần, gạch chân dữ kiện rồi hãy làm.'] },
  { id: 'cook', title: 'Nhà cô nội trợ', who: 'cô', girl: true, act: '🍲 Xin ăn một bữa cơm', station: 'Xem mâm cơm trên bàn', hello: 'Đi học về đói chưa cháu? Cơm nóng đây, ngồi ăn với nhà cô!',
    talk: ['Bữa sáng đừng bỏ, học cả buổi cần năng lượng lắm.', 'Rau muống xào phải lửa to thì mới xanh và giòn.', 'Uống đủ nước nữa nhé, trời lạnh hay quên lắm.'] },
  { id: 'lab', title: 'Nhà chị nghiên cứu sinh', who: 'chị', girl: true, act: '🔬 Soi kính hiển vi', station: 'Soi kính hiển vi', hello: 'Chào em! Chị đang soi mẫu tế bào, em xem cùng không?',
    talk: ['Tế bào thực vật có thành tế bào, tế bào động vật thì không.', 'Chỉnh vật kính nhỏ trước rồi mới lên vật kính lớn.', 'Ghi chép thí nghiệm ngay lúc làm, để sau là quên.'] },
  { id: 'guitar', title: 'Nhà anh sinh viên', who: 'anh', act: '🎸 Chơi guitar', station: 'Lấy đàn guitar', hello: 'Vào đi em! Anh vừa thi xong, chơi một bài guitar cho vui nhé.',
    talk: ['Lên đại học thì tự học là chính, tập từ bây giờ đi em.', 'Trước ngày thi thì ngủ đủ, đừng thức trắng.', 'Chia bài ra học nhiều buổi nhớ lâu hơn học dồn một đêm.'] },
];
const NAMES_F = ['Hoa', 'Lan', 'Hương', 'Mai', 'Thu', 'Ngân', 'Hạnh', 'Yến', 'Trang', 'Nga', 'Bích'], NAMES_M = ['Hùng', 'Nam', 'Sơn', 'Tuấn', 'Minh', 'Long', 'Thắng', 'Quang', 'Dũng', 'Phúc', 'Hải'];

/** Data of house number i (the same for every player). */
export function homeInfo(i) {
  const t = THEMES[i % THEMES.length], names = t.girl ? NAMES_F : NAMES_M;
  return { no: i + 1, theme: t, name: `${t.who} ${names[(i * 5 + (i >> 3)) % names.length]}` };
}

let mat = null;
function material() {
  if (mat) return mat;
  mat = new THREE.MeshStandardMaterial({ name: 'home', vertexColors: true, roughness: 0.7, side: THREE.DoubleSide });
  mat.onBeforeCompile = (sh) => {   // the rooms are lit by their own lamps: everything glows a little, lamps and screens a lot
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aGlow; varying float vGlow;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow = aGlow;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vGlow;').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += diffuseColor.rgb * vGlow;');
  };
  return mat;
}

/**
 * Colliders, seats and interactions are registered at once (all players share the seat numbers); the meshes are made
 * later by HomeInteriors. P(u, v) → world x, z; u along the frontage, v into the house.
 */
export function furnishHome(world, i, { w, P, ry }) {
  const info = homeInfo(i), t = info.theme, y0 = HOME_FLOOR, R = HOME_ROOM;
  const pos = (u, v) => { const [x, z] = P(u, v); return new THREE.Vector3(x, y0, z); };
  const q0 = P(0, 0), q1 = P(1, 0), coll = (u0, u1, v0, v1, h) => { const c = P((u0 + u1) / 2, (v0 + v1) / 2); world.coll.add(c[0], c[1], Math.abs(u1 - u0) / 2, Math.abs(v1 - v0) / 2, q1[0] - q0[0], q1[1] - q0[1], 0, y0 + h); };
  const seat = (u, v, tu, tv, h, label) => { const a = P(u, v), b = P(tu, tv); world.seatAt(a[0], y0, a[1], Math.atan2(-(b[0] - a[0]), -(b[1] - a[1])), h, label); return world.seats[world.seats.length - 1]; };
  const su = 1.15, sv = R - 0.55, hu = w - 1.15, hv = R - 1.45, sofaV = 2.35;
  world.fl.poly([P(0.1, -0.1), P(w - 0.1, -0.1), P(w - 0.1, R), P(0.1, R)], y0);

  // sofa on the right, television on the left, work station at the back left, the host in front of the kitchen
  coll(w - 0.98, w - 0.15, sofaV - 1.0, sofaV + 1.0, 0.42); coll(0.15, 0.55, sofaV - 0.75, sofaV + 0.75, 0.55);
  for (const dv of [-0.45, 0.45]) seat(w - 0.72, sofaV + dv, 0, sofaV + dv, 0.44, 'Ngồi ghế sofa');
  coll(su - 0.85, su + 0.8, sv - 0.35, sv + 0.4, t.id === 'book' ? 2.1 : 1.0); coll(w - 1.95, w - 0.15, R - 0.7, R - 0.1, 0.95); coll(hu - 0.2, hu + 0.2, hv - 0.2, hv + 0.2, 1.7);
  if (w > 4.6) coll(w - 2.0, w - 1.4, sofaV - 0.48, sofaV + 0.48, 0.4);
  const sit = { pc: ['pc', 0.46], paint: ['paint', 0.5], lab: ['bio', 0.5] }[t.id];
  let use;
  if (sit) { const s = seat(su, sv - 0.75, su, sv, sit[1], t.station); if (t.id === 'pc') s.pc = true; else s.act = sit[0]; use = { type: 'seat', index: s.index, sit: sit[0] }; }
  else {
    use = { piano: { type: 'inst', inst: 'piano' }, guitar: { type: 'inst', inst: 'guitar' }, circuit: { type: 'act', act: 'circuit' }, book: { type: 'book' }, cook: { type: 'home', home: info } }[t.id];
    world.addInteract({ ...use, pos: pos(su, sv - 0.95), label: t.station });
  }
  info.use = use;
  world.addInteract({ type: 'home', home: info, pos: pos(hu, hv), label: `Nói chuyện với ${info.name} – ${t.title}` });
  const f0 = P(0, 0), f1 = P(0, -1);
  return { info, at: pos(w / 2, 1), host: pos(hu, hv), yaw: Math.atan2(-(f1[0] - f0[0]), -(f1[1] - f0[1])), make: () => interior(i, info, { w, P, ry, su, sv, sofaV }), mesh: null, av: null };
}

function interior(i, info, { w, P, ry, su, sv, sofaV }) {
  const t = info.theme, R = HOME_ROOM, r = rng(101 + i * 977), parts = [], c = new THREE.Color();
  const add = (g, hex, u, y, v, rot = 0, glow = 0.3, rx = 0, rz = 0) => {
    const [x, z] = P(u, v), n = g.attributes.position.count, col = new Float32Array(n * 3); c.set(hex);
    for (let k = 0; k < n; k++) { col[k * 3] = c.r; col[k * 3 + 1] = c.g; col[k * 3 + 2] = c.b; }
    g.deleteAttribute('uv'); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('aGlow', new THREE.BufferAttribute(new Float32Array(n).fill(glow), 1));
    g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, HOME_FLOOR + y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry + rot, rz, 'YXZ')), new THREE.Vector3(1, 1, 1)));
    parts.push(g);
  };
  const box = (hex, du, h, dv, u, y, v, glow) => add(new THREE.BoxGeometry(du, h, dv), hex, u, y, v, 0, glow);
  const cyl = (hex, r0, r1, h, u, y, v, glow) => add(new THREE.CylinderGeometry(r0, r1, h, 16), hex, u, y, v, 0, glow);
  const ball = (hex, rad, u, y, v, glow) => add(new THREE.SphereGeometry(rad, 14, 10), hex, u, y, v, 0, glow);
  const disc = (hex, rad, h, u, y, v, glow = 0.3) => add(new THREE.CylinderGeometry(rad, rad, h, 24), hex, u, y, v, 0, glow, Math.PI / 2);
  const pick = (a) => a[Math.floor(r() * a.length)];
  const wood = pick(['#8a5a34', '#a06a3c', '#6e4526']), cloth = pick(['#3f6f8f', '#8c4a4a', '#4d7a5a', '#b08948', '#6a5a8c']), rug = pick(['#b04a3a', '#3a5f8a', '#5f7f4a', '#a8823a']), wall = pick(['#f4eee0', '#e9f0e6', '#f3e6dc', '#e6edf3']);
  const BOOKS = ['#b3392f', '#2f6db3', '#3b8a4a', '#d09a2c', '#6d4a9a', '#e4ddcf', '#2d7f86'];
  const books = (u0, u1, y, v) => { for (let u = u0; u < u1 - 0.03;) { const bw = 0.03 + r() * 0.03, h = 0.2 + r() * 0.09; box(pick(BOOKS), bw, h, 0.18, u + bw / 2, y + h / 2, v); u += bw + 0.004; } };

  // shell: tiled floor, painted walls, ceiling with a cornice
  for (let a = 0.15, k = 0; a < w - 0.16; a += 0.6, k++) for (let b = 0, j = 0; b < R; b += 0.6, j++) { const du = Math.min(0.6, w - 0.15 - a), dv = Math.min(0.6, R - b); box((k + j) % 2 ? '#d9cfbd' : '#cfc3ae', du - 0.008, 0.02, dv - 0.008, a + du / 2, -0.004, b + dv / 2, 0.16); }
  box('#9c917f', w - 0.3, 0.01, R, w / 2, -0.004, R / 2, 0.1);
  for (const u of [0.135, w - 0.135]) { box(wall, 0.03, 3.1, R, u, 1.55, R / 2, 0.34); box(wood, 0.035, 0.1, R, u, 0.05, R / 2); box('#fbfaf6', 0.07, 0.07, R, u, 3.04, R / 2, 0.4); }
  box(wall, w - 0.3, 3.1, 0.04, w / 2, 1.55, R - 0.03, 0.34); box('#fbfaf6', w - 0.3, 0.07, 0.07, w / 2, 3.04, R - 0.06, 0.4);
  box(wall, w - HOME_DOOR[1] - 0.1, 2.75, 0.04, (w + HOME_DOOR[1]) / 2, 1.37, 0.1, 0.3);
  box('#fbfaf6', w - 0.3, 0.04, R, w / 2, 3.1, R / 2, 0.45);

  // ceiling lamps, rug, wall clock, the ancestors' altar, pictures above the sofa
  for (const v of [2.4, 5.0]) { cyl('#fff4d8', 0.24, 0.29, 0.08, w / 2, 3.04, v, 1.5); cyl('#c9a45a', 0.3, 0.3, 0.02, w / 2, 3.075, v); }
  box(rug, Math.min(2.2, w - 2.0), 0.012, 1.9, w / 2 - 0.15, 0.012, sofaV); box('#efe3c8', Math.min(1.9, w - 2.3), 0.014, 1.6, w / 2 - 0.15, 0.013, sofaV); box(rug, Math.min(1.75, w - 2.45), 0.016, 1.45, w / 2 - 0.15, 0.014, sofaV);
  const ku = w - 1.05;
  disc(wood, 0.19, 0.03, w / 2 - 0.1, 2.45, R - 0.08); disc('#f7f5ee', 0.165, 0.035, w / 2 - 0.1, 2.45, R - 0.085, 0.5); box('#222222', 0.015, 0.11, 0.012, w / 2 - 0.1, 2.49, R - 0.11); box('#222222', 0.08, 0.015, 0.012, w / 2 - 0.065, 2.45, R - 0.11);
  box(wood, 1.1, 0.05, 0.38, ku, 1.95, R - 0.25); for (const d of [-0.45, 0.45]) box(wood, 0.04, 0.14, 0.3, ku + d, 1.86, R - 0.22); box('#a51d1d', 1.0, 0.5, 0.03, ku, 2.25, R - 0.07); box('#d8a93a', 0.5, 0.2, 0.032, ku, 2.32, R - 0.072);
  cyl('#d8a93a', 0.06, 0.045, 0.1, ku, 2.03, R - 0.25); for (const a of [-0.015, 0, 0.015]) cyl('#b03a2e', 0.003, 0.003, 0.16, ku + a, 2.14, R - 0.25); for (const d of [-0.35, 0.35]) { cyl('#c62828', 0.025, 0.035, 0.12, ku + d, 2.04, R - 0.25); ball('#ffb347', 0.022, ku + d, 2.12, R - 0.25, 1.6); } for (const [a, col] of [[-0.18, '#e88c2a'], [0.18, '#e2c33a'], [0.12, '#cf4436']]) ball(col, 0.04, ku + a, 2.01, R - 0.2);
  for (const dv of [-0.5, 0.5]) { const z = sofaV + dv; box(wood, 0.03, 0.5, 0.66, w - 0.17, 1.75, z); box('#f7f3ea', 0.032, 0.45, 0.61, w - 0.172, 1.75, z); box(pick(['#9cc3d8', '#d9b98a', '#c9d8e6']), 0.034, 0.36, 0.5, w - 0.174, 1.75, z); box(pick(['#4f7f5a', '#4a6f9a', '#a86a3a']), 0.036, 0.13, 0.5, w - 0.176, 1.635, z); disc('#f4c45a', 0.001, 0.001, w - 0.18, 1.82, z); }

  // sofa: rounded cushions and arm rests
  const cushion = (hex, du, h, dv, u, y, v, glow = 0.28) => { const g = new THREE.SphereGeometry(0.5, 18, 12), p = g.attributes.position, sq = (a) => Math.sign(a) * Math.pow(Math.abs(a * 2), 0.42) / 2; for (let k = 0; k < p.count; k++) p.setXYZ(k, sq(p.getX(k)) * du, sq(p.getY(k)) * h, sq(p.getZ(k)) * dv); g.computeVertexNormals(); add(g, hex, u, y, v, 0, glow); };
  cushion(cloth, 0.86, 0.26, 1.95, w - 0.57, 0.17, sofaV, 0.2); for (const s of [-1, 1]) { cushion(cloth, 0.66, 0.18, 0.82, w - 0.63, 0.36, sofaV + s * 0.4); cushion(cloth, 0.24, 0.52, 0.82, w - 0.29, 0.66, sofaV + s * 0.4, 0.24); cushion(cloth, 0.8, 0.52, 0.2, w - 0.57, 0.33, sofaV + s * 0.9, 0.22); cushion('#f1e7d6', 0.14, 0.36, 0.36, w - 0.47, 0.62, sofaV + s * 0.6); }
  if (w > 4.6) { const a = w - 1.7; box(wood, 0.55, 0.04, 0.95, a, 0.38, sofaV); box(wood, 0.5, 0.02, 0.88, a, 0.14, sofaV); for (const d of [-0.22, 0.22]) for (const b of [-0.4, 0.4]) cyl(wood, 0.026, 0.018, 0.36, a + d, 0.18, sofaV + b); ball('#f4f4f0', 0.062, a, 0.455, sofaV); cyl('#f4f4f0', 0.012, 0.016, 0.07, a + 0.07, 0.47, sofaV); cyl('#f4f4f0', 0.03, 0.035, 0.015, a, 0.515, sofaV); for (const b of [-0.2, 0.2]) cyl('#f4f4f0', 0.03, 0.02, 0.05, a + 0.08, 0.425, sofaV + b); }
  // television on its cabinet
  box(wood, 0.4, 0.46, 1.5, 0.36, 0.27, sofaV); for (const b of [-0.5, 0, 0.5]) { box('#5a3a22', 0.41, 0.36, 0.46, 0.362, 0.28, sofaV + b, 0.2); ball('#d8b04a', 0.013, 0.575, 0.28, sofaV + b + 0.17); }
  box('#15171b', 0.2, 0.02, 0.5, 0.36, 0.51, sofaV); box('#15171b', 0.04, 0.12, 0.08, 0.32, 0.57, sofaV); box('#15171b', 0.04, 0.68, 1.18, 0.3, 0.95, sofaV, 0.05);
  box(pick(['#5fa6dd', '#f0a868', '#8fc6d8']), 0.042, 0.62, 1.12, 0.303, 0.95, sofaV, 0.9); box('#4c8f56', 0.044, 0.2, 1.12, 0.303, 0.74, sofaV, 0.8); ball('#fff3c4', 0.05, 0.3, 1.12, sofaV + 0.3, 1.2); box('#f4f0e2', 0.046, 0.12, 0.22, 0.303, 0.86, sofaV - 0.2, 0.9); add(new THREE.ConeGeometry(0.16, 0.09, 4), '#b5432f', 0.31, 0.965, sofaV - 0.2, 0, 0.8);
  // the open front door with the shoes beside it
  box('#7b4a2a', 0.05, 2.4, 1.3, 0.19, 1.2, 0.8, 0.15); for (const y of [0.6, 1.7]) box('#8d5733', 0.056, 0.8, 1.0, 0.19, y, 0.8, 0.18); cyl('#d8b04a', 0.018, 0.018, 0.12, 0.25, 1.1, 1.35);
  for (let k = 0; k < 4; k++) { const col = pick(['#333333', '#b03030', '#e8e8e8', '#2f5f9f']); for (const q of [0, 0.1]) add(new THREE.CapsuleGeometry(0.038, 0.16, 4, 10), col, w - 0.45 - k * 0.26 - q, 0.04, 0.42, 0, 0.2, Math.PI / 2); }

  // kitchen: cabinet, worktop, sink, hob, pots, rice cooker, wall cabinet
  box('#e9e5dc', 1.75, 0.8, 0.55, ku, 0.45, R - 0.4); box('#6b675f', 1.75, 0.08, 0.48, ku, 0.04, R - 0.4); box('#4b4f55', 1.8, 0.04, 0.6, ku, 0.87, R - 0.4);
  for (const d of [-0.58, 0, 0.58]) { box('#f4f1ea', 0.55, 0.7, 0.02, ku + d, 0.46, R - 0.68); cyl('#9aa1a8', 0.008, 0.008, 0.14, ku + d + 0.2, 0.62, R - 0.7); }
  box('#1b1d21', 0.6, 0.02, 0.4, ku + 0.35, 0.9, R - 0.4); for (const [d, col, q] of [[0.2, '#c9ced4', 0.12], [0.5, '#b5402f', 0.11]]) { cyl(col, q, q * 0.92, 0.13, ku + d, 0.98, R - 0.4); cyl('#e4e7ea', q * 0.98, q, 0.015, ku + d, 1.052, R - 0.4); ball('#2a2a2a', 0.018, ku + d, 1.075, R - 0.4); }
  cyl('#f6f6f4', 0.14, 0.13, 0.2, ku - 0.5, 0.99, R - 0.4); add(new THREE.SphereGeometry(0.14, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.35, 1), '#e8e8e4', ku - 0.5, 1.09, R - 0.4); box('#c62828', 0.06, 0.03, 0.02, ku - 0.5, 0.97, R - 0.535, 0.8);

  // the work station
  const desk = (top = wood) => { box(top, 1.5, 0.04, 0.65, su, 0.74, sv); box(wood, 1.4, 0.08, 0.03, su, 0.69, sv - 0.27); for (const a of [-0.69, 0.69]) for (const b of [-0.27, 0.27]) box(wood, 0.05, 0.72, 0.05, su + a, 0.36, sv + b); };
  const stool = (h) => { cyl(wood, 0.19, 0.18, 0.045, su, h - 0.03, sv - 0.75); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) add(new THREE.CylinderGeometry(0.016, 0.014, h - 0.04, 8), '#4a4d52', su + a * 0.125, (h - 0.05) / 2, sv - 0.75 + b * 0.125); };
  ({
    pc() { desk(); stool(0.46); for (const [d, col] of [[-0.31, '#2f6fde'], [0.33, '#1f3b4f']]) { box('#15171b', 0.6, 0.37, 0.025, su + d, 1.1, sv + 0.15); box(col, 0.57, 0.34, 0.027, su + d, 1.1, sv + 0.148, 0.9); for (let k = 0; k < 5; k++) box('#dfe9f5', 0.12 + r() * 0.25, 0.012, 0.03, su + d - 0.07, 1.2 - k * 0.045, sv + 0.146, 0.9); cyl('#15171b', 0.015, 0.02, 0.16, su + d, 0.84, sv + 0.18); cyl('#15171b', 0.1, 0.1, 0.012, su + d, 0.765, sv + 0.18); } box('#dfe3e8', 0.42, 0.018, 0.14, su - 0.1, 0.77, sv - 0.15); for (let a = 0; a < 12; a++) for (let b = 0; b < 4; b++) box('#ffffff', 0.027, 0.01, 0.024, su - 0.28 + a * 0.033, 0.782, sv - 0.195 + b * 0.031); add(new THREE.SphereGeometry(0.035, 12, 8).scale(0.8, 0.5, 1.3), '#22252b', su + 0.22, 0.772, sv - 0.15); box('#22252b', 0.2, 0.44, 0.42, su + 0.55, 0.25, sv); box('#4fd0ff', 0.12, 0.01, 0.01, su + 0.55, 0.4, sv - 0.215, 1.2); },
    piano() { box('#1d1512', 1.45, 1.15, 0.32, su, 0.6, sv + 0.16, 0.12); box('#1d1512', 1.5, 0.04, 0.38, su, 1.19, sv + 0.14, 0.12); box('#1d1512', 1.45, 0.07, 0.3, su, 0.72, sv - 0.12, 0.12); for (let k = 0; k < 28; k++) box('#faf8f0', 0.043, 0.03, 0.16, su - 0.62 + k * 0.046, 0.77, sv - 0.17, 0.5); for (let k = 0; k < 27; k++) if (![2, 6].includes(k % 7)) box('#111111', 0.024, 0.03, 0.09, su - 0.597 + k * 0.046, 0.795, sv - 0.13, 0.05); box('#fbf8ee', 0.4, 0.28, 0.01, su, 1.0, sv - 0.01, 0.5); for (let k = 0; k < 8; k++) box('#333333', 0.34, 0.004, 0.012, su, 0.9 + k * 0.028, sv - 0.012, 0); cushion('#4a1c1c', 0.8, 0.1, 0.32, su, 0.46, sv - 0.66); for (const a of [-0.35, 0.35]) for (const b of [-0.1, 0.1]) cyl('#2a1c16', 0.02, 0.015, 0.42, su + a, 0.21, sv - 0.66 + b); for (const a of [-0.5, 0.5]) box('#1d1512', 0.07, 0.7, 0.07, su + a * 1.36, 0.35, sv - 0.2); },
    paint() { stool(0.5); for (const a of [-0.36, 0.36]) add(new THREE.BoxGeometry(0.04, 1.75, 0.04), wood, su + a * 0.8, 0.87, sv + 0.03, 0, 0.3, -0.06, -Math.sign(a) * 0.08); box(wood, 0.8, 0.04, 0.12, su, 0.78, sv - 0.04); box('#fbf8ef', 0.9, 0.7, 0.03, su, 1.18, sv - 0.04, 0.45); box('#a9cbe2', 0.84, 0.32, 0.032, su, 1.33, sv - 0.045, 0.4); box('#eef3f8', 0.84, 0.32, 0.032, su, 1.01, sv - 0.045, 0.4); for (const [a, q] of [[-0.28, 0.2], [-0.1, 0.28], [0.24, 0.24]]) add(new THREE.ConeGeometry(q * 0.42, q, 3), '#2f6b45', su + a, 1.2, sv - 0.062, 0, 0.3); ball('#f4b63a', 0.045, su + 0.1, 1.39, sv - 0.05, 0.6); for (let k = 0; k < 5; k++) cyl(BOOKS[k], 0.035, 0.035, 0.1, su + 0.62, 0.05, sv - 0.2 + k * 0.1); for (const [d, col] of [[-0.45, '#d9b98a'], [0.4, '#a9c7d8']]) { box(wood, 0.6, 0.5, 0.03, su + d, 2.2, R - 0.07); box('#f6f2e8', 0.54, 0.44, 0.034, su + d, 2.2, R - 0.072); box(col, 0.46, 0.36, 0.038, su + d, 2.2, R - 0.074); } },
    circuit() { desk('#5c6b5a'); box('#1e6b3a', 0.5, 0.015, 0.34, su - 0.3, 0.77, sv - 0.05); for (let k = 0; k < 4; k++) cyl(['#d33333', '#3a6fd0', '#e3b341', '#222222'][k], 0.018, 0.018, 0.05, su - 0.46 + k * 0.1, 0.8, sv); ball('#fff2b0', 0.045, su + 0.1, 0.87, sv, 1.6); cyl('#9aa1a8', 0.022, 0.022, 0.06, su + 0.1, 0.8, sv); box('#e0a526', 0.2, 0.1, 0.14, su + 0.45, 0.81, sv); box('#cfe3b4', 0.12, 0.012, 0.06, su + 0.45, 0.865, sv + 0.02, 0.9); box('#b98b57', 1.4, 0.7, 0.03, su, 1.6, R - 0.07); for (let k = 0; k < 8; k++) { const l = 0.22 + r() * 0.15; cyl(k % 2 ? '#c0392b' : '#e0a526', 0.018, 0.018, 0.12, su - 0.56 + k * 0.16, 1.75, R - 0.11); cyl('#aeb5bc', 0.007, 0.007, l, su - 0.56 + k * 0.16, 1.69 - l / 2, R - 0.11); } },
    book() { for (const a of [-0.78, 0, 0.78]) box(wood, 0.04, 2.1, 0.34, su + a, 1.05, sv + 0.2); box(wood, 1.64, 0.05, 0.38, su, 2.12, sv + 0.2); box(wood, 1.56, 2.1, 0.02, su, 1.05, sv + 0.36, 0.15); for (let k = 0; k < 5; k++) { const y = 0.08 + k * 0.4; box(wood, 1.56, 0.03, 0.32, su, y, sv + 0.2); books(su - 0.74, su - 0.04, y + 0.015, sv + 0.16); books(su + 0.04, su + 0.74, y + 0.015, sv + 0.16); } },
    cook() { box('#f3efe6', 1.5, 0.04, 0.75, su, 0.72, sv); for (const a of [-0.68, 0.68]) for (const b of [-0.3, 0.3]) cyl(wood, 0.03, 0.022, 0.7, su + a, 0.35, sv + b); for (const [a, b, col] of [[-0.45, 0, '#6b3a1e'], [-0.1, 0.14, '#3f8a2e'], [0.2, -0.1, '#f0a43a'], [0.5, 0.1, '#f6f2e6']]) { cyl('#fdfdfb', 0.15, 0.08, 0.05, su + a, 0.765, sv + b); for (let k = 0; k < 9; k++) ball(col, 0.032 + r() * 0.014, su + a + Math.cos(k * 2.4) * 0.07 * (k % 3) / 2, 0.79, sv + b + Math.sin(k * 2.4) * 0.07 * (k % 3) / 2); } for (const a of [-0.3, 0.05, 0.35]) for (const q of [0, 0.02]) box('#7a4a24', 0.007, 0.007, 0.22, su + a + q, 0.75, sv - 0.22); },
    lab() { desk('#eef1f4'); stool(0.5); box('#23262b', 0.17, 0.03, 0.24, su, 0.775, sv - 0.03); add(new THREE.CapsuleGeometry(0.03, 0.26, 6, 12), '#e9ecef', su, 0.95, sv + 0.07, 0, 0.3, 0.12); box('#23262b', 0.15, 0.015, 0.15, su, 0.9, sv - 0.04); for (const s of [-0.025, 0.025]) add(new THREE.CylinderGeometry(0.02, 0.023, 0.14, 12), '#23262b', su + s, 1.16, sv - 0.09, 0, 0.2, 0.6); add(new THREE.CylinderGeometry(0.026, 0.02, 0.16, 12), '#e9ecef', su, 1.03, sv - 0.04); for (let k = 0; k < 4; k++) cyl(BOOKS[k], 0.02, 0.02, 0.13, su + 0.35 + k * 0.08, 0.85, sv + 0.1); box(wood, 0.36, 0.02, 0.07, su + 0.47, 0.82, sv + 0.1); add(new THREE.ConeGeometry(0.085, 0.16, 18), '#7fc4d8', su - 0.5, 0.84, sv + 0.05); cyl('#dff2f7', 0.022, 0.022, 0.09, su - 0.5, 0.93, sv + 0.05); },
    guitar() { box(wood, 1.65, 0.2, 0.8, su, 0.12, sv); cushion('#7a8fb0', 1.6, 0.26, 0.78, su, 0.32, sv); cushion('#f6f4ee', 0.4, 0.14, 0.55, su - 0.55, 0.47, sv); for (const [b, q] of [[0.88, 0.17], [1.0, 0.125], [1.1, 0.135]]) disc('#c98a3c', q, 0.09, su + 0.35, b, sv - 0.43); disc('#2a1a10', 0.045, 0.094, su + 0.35, 1.0, sv - 0.433, 0.1); box('#4a2c17', 0.05, 0.6, 0.025, su + 0.35, 1.45, sv - 0.46); box('#4a2c17', 0.085, 0.15, 0.025, su + 0.35, 1.81, sv - 0.455); for (let k = 0; k < 6; k++) box('#e6e6e0', 0.0025, 0.95, 0.002, su + 0.333 + k * 0.007, 1.3, sv - 0.478, 0.5); for (const [d, col] of [[-0.45, '#c0392b'], [0.2, '#34495e']]) { box(col, 0.45, 0.62, 0.012, su + d, 2.2, R - 0.06); disc('#f1d9a0', 0.11, 0.014, su + d, 2.27, R - 0.065); box('#f6f2e8', 0.3, 0.04, 0.014, su + d, 2.0, R - 0.062); } },
  })[t.id]();
  // house plant, and at Christmas a small decorated tree
  if (w > 4.4) { const a = w - 0.4; add(new THREE.CylinderGeometry(0.16, 0.11, 0.28, 18), '#b5562f', a, 0.14, 1.0); for (let k = 0; k < 14; k++) { const q = k * 2.4, l = 0.5 + (k % 3) * 0.14; add(new THREE.SphereGeometry(0.5, 8, 6).scale(0.1, l, 0.02), k % 2 ? '#3f8a3a' : '#57a24d', a + Math.cos(q) * 0.11, 0.28 + l * 0.42, 1.0 + Math.sin(q) * 0.11, q, 0.22, 0.35); } }
  if (NOEL) {
    const tu = w - 0.62, tv = 4.0; cyl('#5a3a22', 0.04, 0.05, 0.24, tu, 0.12, tv);
    for (let k = 0; k < 110; k++) { const q = k / 110, a = k * 2.4, len = 0.42 * Math.pow(1 - q, 0.8) + 0.05; add(new THREE.ConeGeometry(0.05 * (1.2 - q * 0.5), len, 5).translate(0, len / 2, 0), k % 3 ? '#1f5a34' : '#2b7547', tu, 0.22 + q * 1.22, tv, a, 0.2, 1.75 - q * 0.75); }
    for (let k = 0; k < 34; k++) { const q = k / 34, a = q * 25, rad = 0.4 * Math.pow(1 - q, 0.85) + 0.03; ball(['#ff5a4d', '#ffd24a', '#5fc3ff', '#ff8ad8'][k % 4], k % 3 ? 0.016 : 0.03, tu + Math.cos(a) * rad, 0.24 + q * 1.16, tv + Math.sin(a) * rad, k % 3 ? 1.6 : 0.5); }
    ball('#ffd24a', 0.05, tu, 1.52, tv, 1.6); for (const [a, b, col] of [[-0.36, 0.12, '#c62828'], [-0.2, -0.34, '#1d4fbf']]) { box(col, 0.22, 0.18, 0.22, tu + a, 0.1, tv + b); box('#e8b23a', 0.224, 0.184, 0.04, tu + a, 0.1, tv + b); box('#e8b23a', 0.04, 0.186, 0.224, tu + a, 0.1, tv + b); }
  }
  const merged = mergeGeometries(parts, false), mesh = new THREE.Mesh(merged, material());
  for (const g of parts) g.dispose();
  mesh.receiveShadow = true; mesh.matrixAutoUpdate = false; mesh.name = 'home-' + info.no; merged.computeBoundingSphere();
  return mesh;
}

const SHIRTS = NOEL ? [0xb3261e, 0x1b6b3a, 0xf0e7d8, 0x7a1f24] : [0x7a9cc6, 0xc67a7a, 0xe2d3a8, 0x8ab08a], HAIR_F = ['long', 'bob', 'bun', 'pony'];
function hostAvatar(info) {
  const t = info.theme, n = info.no, noel = NOEL ? [{ hat: 0xc62828 }, { scarf: 0xc62828 }, { antlers: true }, { hat: 0x1b6b3a }][n % 4] : null;
  return new Avatar('host-' + n, '#ffffff', { showLabel: false, adult: { girl: !!t.girl, shirt: SHIRTS[n % 4], pants: [0x2b3442, 0x4a3b30, 0x3a3f47][n % 3], hair: t.girl ? HAIR_F[(n >> 3) % 4] : 'short', hairColor: t.old ? '#d8d8d4' : undefined, glasses: t.old || t.id === 'lab' || t.id === 'pc', lanyard: false, scale: t.girl ? 1.0 : 1.06, noel } });
}

/** Makes / shows the interiors and their owners near the player; at most one new room per frame. */
export class HomeInteriors {
  constructor(world, scene) { this.world = world; this.scene = scene; this.list = world.homes || []; this.shops = (world.shopFronts || []).filter(s => s.keeper); }
  /** Shopkeepers behind their counters. */
  updateShops(dt, me) {
    this.shops.forEach((s, i) => {
      const [x, z] = s.keeper, d = Math.hypot(x - me.x, z - me.z);
      if (d < 45 && !s.av) {
        const girl = i % 2 === 0; s.av = new Avatar('keeper-' + s.id, '#ffffff', { showLabel: false, adult: { girl, shirt: SHIRTS[(i + 1) % 4], apron: s.apron, pants: 0x3b4a5c, hair: girl ? HAIR_F[(i >> 1) % 4] : 'short', lanyard: false, scale: girl ? 1 : 1.06, noel: NOEL ? { hat: i % 3 ? 0xc62828 : 0x1b6b3a } : null } });
        const a = s.P(0, 0), b = s.P(0, -1); s.yaw = Math.atan2(-(b[0] - a[0]), -(b[1] - a[1]));
        s.av.setState(x, 0.04, z, s.yaw, -1, [], 0); this.scene.add(s.av.root);
      }
      if (!s.av) return;
      s.av.root.visible = d < 50; if (d >= 50) return;
      const ax = me.x - x, az = me.z - z; s.av.targetRy = d < 5 ? Math.atan2(-ax, -az) : s.yaw;
      s.greet = (s.greet || 0) - dt; if (d < 3.6 && s.greet <= 0) { s.av.showChat('Chào em, em mua gì nào?'); s.greet = 60; }
      s.av.updateRemote(dt);
    });
  }
  update(dt, me) {
    if (!me) return;
    this.updateShops(dt, me);
    let made = false;
    for (const h of this.list) {
      const dx = h.at.x - me.x, dz = h.at.z - me.z, d = Math.abs(dx) > 60 || Math.abs(dz) > 60 ? 99 : Math.hypot(dx, dz);
      if (d < 55 && !h.mesh && !made) { h.mesh = h.make(); this.scene.add(h.mesh); made = true; }
      if (h.mesh) h.mesh.visible = d < 58;
      if (d < 13 && !h.av && !made) { h.av = hostAvatar(h.info); h.av.setState(h.host.x, h.host.y, h.host.z, h.yaw, -1, [], 0); this.scene.add(h.av.root); made = true; }
      if (h.av) {
        h.av.root.visible = d < 18; if (d >= 18) continue;
        const ax = me.x - h.host.x, az = me.z - h.host.z, n = Math.hypot(ax, az);
        h.av.targetRy = n < 4 ? Math.atan2(-ax, -az) : h.yaw;
        h.greet = (h.greet || 0) - dt; if (n < 3.2 && h.greet <= 0) { h.av.showChat(h.info.theme.hello); h.av.showEmote('wave'); h.greet = 60; }
        h.av.updateRemote(dt);
      }
    }
  }
  of(info) { return this.list.find(h => h.info === info); }
}

// ------------------------------------------------------------------ talking to the host
const SNACKS = [['tea', 'banana'], ['orange', 'tea'], ['snack', 'oj'], ['yogurt', 'water'], ['che', 'tea']];
const MEALS = [['rice', 'porkegg', 'spinach', 'pumpkin', 'orange'], ['rice', 'fish', 'choy', 'sour', 'banana'], ['friedrice', 'cucumber', 'seaweed', 'tea'], ['rice', 'ribs', 'cabbage', 'sweetleaf', 'melon']];
/** What each family likes to ask about. */
const TOPICS = { pc: ['tin', 'toan'], piano: ['amnhac'], paint: ['mythuat'], circuit: ['ly', 'congnghe'], book: ['van', 'su'], cook: ['hoa'], lab: ['sinh'], guitar: ['anh', 'dia'] };
/** One question in the window `body`, with money for a right answer. */
function askIn(body, ctx, topics, you, back) {
  const q = npcQuestion(topics, ctx.questions());
  body.innerHTML = `<div class="santa-box">${renderRich(q.prompt)}</div><div class="santa-opts">${q.choices.map((c, i) => `<button class="btn" data-c="${i}">${renderRich(c)}</button>`).join('')}</div>`;
  for (const b of body.querySelectorAll('[data-c]')) b.onclick = () => {
    const ok = +b.dataset.c === q.answer; if (ok) { ctx.audio?.correct?.(); ctx.reward?.(q); } else ctx.audio?.wrong?.();
    body.innerHTML = `<div class="santa-box"><h3>${ok ? `🎉 Giỏi lắm ${you}!` : 'Chưa đúng rồi.'}</h3><p>Đáp án: ${renderRich(q.choices[q.answer])}</p>${q.why ? renderRich(q.why) : ''}</div><div class="santa-acts"><button class="btn primary" data-more>Câu khác</button><button class="btn" data-back>Quay lại</button></div>`;
    body.querySelector('[data-more]').onclick = () => askIn(body, ctx, topics, you, back); body.querySelector('[data-back]').onclick = back;
  };
}
/** Somebody in the street (noel.js): p = { job, topics, hello }. */
export function openPed(p, ctx) {
  const el = modal('pedModal', 'NGƯỜI ĐI ĐƯỜNG', p.job), body = el.querySelector('.act-body'), you = /^(Cô|Chú|Bác)/.test(p.job) ? 'cháu' : 'em';
  const close = () => { el.classList.add('hidden'); ctx.onClose?.(); };
  const home = () => {
    body.innerHTML = `<div class="santa-box"><p>“${esc(p.hello)}”</p></div><div class="santa-acts"><button class="btn primary" data-quiz>🧠 Trả lời câu đố</button><button class="btn" data-bye>👋 Chào tạm biệt</button></div>`;
    body.querySelector('[data-quiz]').onclick = () => askIn(body, ctx, p.topics, you, home); body.querySelector('[data-bye]').onclick = close;
  };
  home(); show(el, ctx);
}
/** ctx: actCtx + { eat(items, host), questions(), use(home) } */
export function openHome(h, ctx) {
  const t = h.theme, el = modal('homeModal', `SỐ NHÀ ${h.no} · ${t.title}`, h.name.charAt(0).toUpperCase() + h.name.slice(1)), body = el.querySelector('.act-body');
  const you = ['bác', 'chú'].includes(t.who) || t.id === 'cook' ? 'cháu' : 'em', any = (a) => a[Math.floor(Math.random() * a.length)];
  let line = 0;
  const close = () => { el.classList.add('hidden'); ctx.onClose?.(); };
  const home = (text) => {
    body.innerHTML = `<div class="santa-box"><p>“${esc(text)}”</p></div><div class="santa-acts"><button class="btn primary" data-use>${t.act}</button>${t.id === 'cook' ? '' : '<button class="btn" data-eat>🍊 Xin chút đồ ăn nhẹ</button>'}<button class="btn" data-quiz>🧠 Hỏi một bài tập</button><button class="btn" data-talk>💬 Trò chuyện</button></div>`;
    body.querySelector('[data-use]').onclick = () => { close(); if (t.id === 'cook') ctx.eat(any(MEALS), h.name); else ctx.use(h); };
    const eat = body.querySelector('[data-eat]'); if (eat) eat.onclick = () => { close(); ctx.eat(any(SNACKS), h.name); };
    body.querySelector('[data-quiz]').onclick = quiz;
    body.querySelector('[data-talk]').onclick = () => { ctx.audio?.click?.(); home(t.talk[line++ % t.talk.length]); };
  };
  const quiz = () => askIn(body, ctx, TOPICS[t.id] || ['van'], you, () => home(t.hello));
  home(t.hello); show(el, ctx);
}
