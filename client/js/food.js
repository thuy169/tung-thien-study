// Canteen (nhà ăn bán trú): menu catalogue, the 3D tray a student carries, and the counter display.
import * as THREE from 'three';
import { foodCanvas } from './foodart.js';

/** Menu categories: how many of each a tray may hold. */
export const FOOD_CATS = [
  { id: 'base', name: 'Món chính (tinh bột)', pick: 1, hint: 'chọn 1' },
  { id: 'main', name: 'Món mặn', pick: 2, hint: 'tối đa 2' },
  { id: 'veg', name: 'Rau – món xào', pick: 2, hint: 'tối đa 2' },
  { id: 'soup', name: 'Canh', pick: 1, hint: 'chọn 1' },
  { id: 'dessert', name: 'Tráng miệng', pick: 1, hint: 'chọn 1' },
  { id: 'drink', name: 'Đồ uống', pick: 1, hint: 'chọn 1' },
];

// shape: how it is drawn on the tray — pile (heap in a compartment), pieces (several bits), bowl, fruit, box, cup
export const FOOD = {
  rice:    { cat: 'base', name: 'Cơm trắng', emoji: '🍚', kcal: 260, color: '#f6f2e6', shape: 'pile' },
  friedrice: { cat: 'base', name: 'Cơm rang dưa bò', emoji: '🍛', kcal: 420, color: '#e9c46a', shape: 'pile' },
  sticky:  { cat: 'base', name: 'Xôi xéo', emoji: '🍙', kcal: 380, color: '#f2c94c', shape: 'pile' },
  pho:     { cat: 'base', name: 'Phở gà', emoji: '🍜', kcal: 350, color: '#f3e3c3', shape: 'bowl' },
  bun:     { cat: 'base', name: 'Bún chả', emoji: '🥢', kcal: 400, color: '#f8f5ee', shape: 'bowl' },
  banhmi:  { cat: 'base', name: 'Bánh mì trứng', emoji: '🥖', kcal: 330, color: '#d9a05b', shape: 'piece' },

  porkegg: { cat: 'main', name: 'Thịt kho trứng', emoji: '🥚', kcal: 310, color: '#7a4a24', shape: 'pieces', accent: '#f4e3b5' },
  chicken: { cat: 'main', name: 'Gà rán', emoji: '🍗', kcal: 290, color: '#c8792e', shape: 'pieces' },
  fish:    { cat: 'main', name: 'Cá rán sốt cà chua', emoji: '🐟', kcal: 240, color: '#c0472d', shape: 'piece' },
  tofu:    { cat: 'main', name: 'Đậu phụ sốt cà chua', emoji: '🧈', kcal: 180, color: '#e8cf8a', shape: 'pieces', accent: '#d2462f' },
  beef:    { cat: 'main', name: 'Bò xào hành tây', emoji: '🥩', kcal: 280, color: '#6e3b2a', shape: 'pieces', accent: '#e8e0c8' },
  shrimp:  { cat: 'main', name: 'Tôm rim', emoji: '🦐', kcal: 200, color: '#e2683c', shape: 'pieces' },
  ribs:    { cat: 'main', name: 'Sườn xào chua ngọt', emoji: '🍖', kcal: 330, color: '#9b3d22', shape: 'pieces' },
  omelet:  { cat: 'main', name: 'Trứng rán', emoji: '🍳', kcal: 180, color: '#f6d04d', shape: 'piece' },

  spinach: { cat: 'veg', name: 'Rau muống xào tỏi', emoji: '🥬', kcal: 90, color: '#3f8a2e', shape: 'pile' },
  cabbage: { cat: 'veg', name: 'Bắp cải xào', emoji: '🥗', kcal: 80, color: '#b9d77a', shape: 'pile' },
  choy:    { cat: 'veg', name: 'Cải ngọt luộc', emoji: '🥦', kcal: 50, color: '#2f7d32', shape: 'pile' },
  chayote: { cat: 'veg', name: 'Su su xào cà rốt', emoji: '🥕', kcal: 70, color: '#9ccc65', shape: 'pieces', accent: '#f08a24' },
  cucumber:{ cat: 'veg', name: 'Dưa chuột', emoji: '🥒', kcal: 20, color: '#79b85a', shape: 'pieces', accent: '#e7f3d0' },

  pumpkin: { cat: 'soup', name: 'Canh bí đỏ', emoji: '🎃', kcal: 70, color: '#f0a43a', shape: 'bowl' },
  sweetleaf:{ cat: 'soup', name: 'Canh rau ngót thịt băm', emoji: '🍲', kcal: 80, color: '#5f9e3c', shape: 'bowl' },
  sour:    { cat: 'soup', name: 'Canh chua', emoji: '🍅', kcal: 90, color: '#e86b3a', shape: 'bowl' },
  seaweed: { cat: 'soup', name: 'Canh rong biển', emoji: '🥣', kcal: 40, color: '#36593a', shape: 'bowl' },

  banana:  { cat: 'dessert', name: 'Chuối', emoji: '🍌', kcal: 90, color: '#f5d33b', shape: 'fruit' },
  melon:   { cat: 'dessert', name: 'Dưa hấu', emoji: '🍉', kcal: 50, color: '#e8443a', shape: 'fruit', accent: '#2e7d32' },
  orange:  { cat: 'dessert', name: 'Cam', emoji: '🍊', kcal: 60, color: '#f39221', shape: 'fruit' },
  yogurt:  { cat: 'dessert', name: 'Sữa chua', emoji: '🥛', kcal: 100, color: '#fbfbf7', shape: 'cup', accent: '#3d7de0' },
  che:     { cat: 'dessert', name: 'Chè đậu xanh', emoji: '🍧', kcal: 160, color: '#c9d86b', shape: 'cup' },

  milk:    { cat: 'drink', name: 'Sữa tươi', emoji: '🧃', kcal: 120, color: '#ffffff', shape: 'box', accent: '#2f80ed' },
  oj:      { cat: 'drink', name: 'Nước cam', emoji: '🍹', kcal: 110, color: '#ffa726', shape: 'cup' },
  tea:     { cat: 'drink', name: 'Trà đá', emoji: '🧋', kcal: 0, color: '#b9772f', shape: 'cup' },
  water:   { cat: 'drink', name: 'Nước lọc', emoji: '💧', kcal: 0, color: '#cfe8ff', shape: 'cup' },
  // sold only in the street shops (not on the canteen menu)
  phobo:   { cat: 'base', name: 'Phở bò', emoji: '🍜', kcal: 450, color: '#e9c98f', shape: 'bowl', shop: true },
  snack:   { cat: 'dessert', name: 'Bim bim', emoji: '🍟', kcal: 160, color: '#f2b33d', shape: 'box', accent: '#e53935', shop: true },
  milktea: { cat: 'drink', name: 'Trà sữa trân châu', emoji: '🧋', kcal: 350, color: '#c89a6b', shape: 'cup', shop: true },
  // presents from Santa (gifts.js)
  gingerbread: { cat: 'dessert', name: 'Bánh quy gừng', emoji: '🍪', kcal: 120, color: '#b06a2e', shape: 'fruit', shop: true },
  candycane: { cat: 'dessert', name: 'Kẹo gậy Noel', emoji: '🍭', kcal: 60, color: '#e53935', shape: 'fruit', shop: true },
  cocoa: { cat: 'drink', name: 'Ca cao nóng', emoji: '☕', kcal: 190, color: '#5d3a24', shape: 'cup', shop: true },
};

/** Today's suggested set meals (quick pick). */
export const SET_MEALS = [
  { name: 'Suất cơm truyền thống', items: ['rice', 'porkegg', 'spinach', 'pumpkin', 'banana', 'tea'] },
  { name: 'Suất cơm gà', items: ['rice', 'chicken', 'cabbage', 'sweetleaf', 'melon', 'oj'] },
  { name: 'Suất cá – đậu', items: ['rice', 'fish', 'tofu', 'choy', 'sour', 'orange', 'water'] },
  { name: 'Phở buổi sáng', items: ['pho', 'omelet', 'cucumber', 'yogurt', 'milk'] },
];

/** Canteen prices (đồng). */
const PRICE = { base: 10000, main: 12000, veg: 5000, soup: 4000, dessert: 6000, drink: 5000 };
export const priceOf = (id) => PRICE[FOOD[id]?.cat] || 0;
export const trayPrice = (items) => items.reduce((n, id) => n + priceOf(id), 0);

export const trayKcal = (items) => items.reduce((n, id) => n + (FOOD[id]?.kcal || 0), 0);

/** Keep only valid ids, respecting per-category limits (also used for network input). */
export function sanitizeTray(items) {
  const out = [], count = {};
  for (const id of items || []) {
    const f = FOOD[id]; if (!f) continue;
    const cat = FOOD_CATS.find(c => c.id === f.cat);
    if ((count[f.cat] || 0) >= cat.pick) continue;
    count[f.cat] = (count[f.cat] || 0) + 1; out.push(id);
  }
  return out;
}

/** Things eaten straight from the hand (cups, boxes, fruit, bread): no tray needed. */
export const isHandheld = (items) => items.length > 0 && items.length <= 2 && items.every(id => ['cup', 'box', 'fruit'].includes(FOOD[id]?.shape) || id === 'banhmi');

// ---------------------------------------------------------------- 3D
const mats = new Map();
const mat = (hex, rough = 0.6, metal = 0) => {
  const k = hex + rough + metal;
  if (!mats.has(k)) mats.set(k, new THREE.MeshStandardMaterial({ color: hex, roughness: rough, metalness: metal }));
  return mats.get(k);
};
const G = {
  tray: new THREE.BoxGeometry(0.44, 0.018, 0.32),
  rim: new THREE.BoxGeometry(0.44, 0.03, 0.012),
  rimS: new THREE.BoxGeometry(0.012, 0.03, 0.32),
  pile: new THREE.SphereGeometry(0.06, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2),
  bit: new THREE.BoxGeometry(0.035, 0.022, 0.03),
  bowl: new THREE.CylinderGeometry(0.06, 0.04, 0.05, 14, 1, true),
  bowlBase: new THREE.CylinderGeometry(0.04, 0.04, 0.005, 14),
  soup: new THREE.CircleGeometry(0.057, 14),
  fruit: new THREE.SphereGeometry(0.03, 10, 8),
  cup: new THREE.CylinderGeometry(0.026, 0.022, 0.08, 12),
  box: new THREE.BoxGeometry(0.045, 0.085, 0.03),
  chop: new THREE.CylinderGeometry(0.0025, 0.0025, 0.22, 4),
};
// compartment centres on the tray (local, tray front = -z, i.e. toward whoever carries it)
const SLOT = { base: [-0.1, 0.06], main: [0.1, 0.07], veg: [0.1, -0.04], soup: [-0.11, -0.08], dessert: [0.02, -0.1], drink: [0.17, -0.11] };

const texCache = new Map();
const foodTex = (id) => {
  if (!texCache.has(id)) { const t = new THREE.CanvasTexture(foodCanvas(id, 256)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; texCache.set(id, new THREE.MeshStandardMaterial({ map: t, transparent: true, alphaTest: 0.05, roughness: 0.55, depthWrite: false, side: THREE.DoubleSide })); }
  return texCache.get(id);
};
const DECAL = new THREE.PlaneGeometry(1, 1);
G.mound = new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2);
G.banana = new THREE.TorusGeometry(0.05, 0.012, 8, 14, 2.1);
G.glass = new THREE.CylinderGeometry(0.03, 0.025, 0.09, 16, 1, true);
G.liquid = new THREE.CylinderGeometry(0.028, 0.024, 0.06, 16);
const glassMat = new THREE.MeshStandardMaterial({ color: 0xe8f4ff, transparent: true, opacity: 0.28, roughness: 0.05, metalness: 0.1, side: THREE.DoubleSide, depthWrite: false });
const LIQ = { oj: '#ff9b1e', tea: '#a8641e', water: '#cfe6ff', che: '#d8d47a' };

/** Inox canteen tray with the chosen dishes, painted from the same food art as the menu. Origin: tray centre (bottom). */
export function buildTray(items) {
  const g = new THREE.Group();
  const steel = mat('#c9ced6', 0.28, 0.85);
  const t = new THREE.Mesh(G.tray, steel); t.position.y = 0.009; g.add(t);
  for (const z of [-0.154, 0.154]) { const r = new THREE.Mesh(G.rim, steel); r.position.set(0, 0.02, z); g.add(r); }
  for (const x of [-0.214, 0.214]) { const r = new THREE.Mesh(G.rimS, steel); r.position.set(x, 0.02, 0); g.add(r); }
  // compartment dividers
  const div = new THREE.BoxGeometry(0.004, 0.014, 0.3), divX = new THREE.BoxGeometry(0.42, 0.014, 0.004);
  for (const x of [0.0]) { const d = new THREE.Mesh(div, steel); d.position.set(x, 0.025, 0); g.add(d); }
  { const d = new THREE.Mesh(divX, steel); d.position.set(0, 0.025, -0.02); g.add(d); }
  for (const x of [-0.006, 0.006]) { const chop = new THREE.Mesh(G.chop, mat('#d8b27a')); chop.rotation.set(Math.PI / 2, 0, 0.06); chop.position.set(0.2 + x, 0.03, 0.02); g.add(chop); }
  const used = {};
  for (const id of items) {
    const f = FOOD[id]; if (!f) continue;
    const n = used[f.cat] = (used[f.cat] || 0) + 1;
    let [x, z] = SLOT[f.cat]; if (n > 1) x -= 0.075;
    const item = new THREE.Group(); item.position.set(x, 0.018, z); item.userData.food = id; g.add(item);
    const decal = (size, y) => { const d = new THREE.Mesh(DECAL, foodTex(id)); d.rotation.x = -Math.PI / 2; d.scale.setScalar(size); d.position.y = y; d.renderOrder = 2; item.add(d); return d; };
    if (f.shape === 'pile') { const p = new THREE.Mesh(G.mound, mat(f.color, 0.8)); p.scale.set(0.05, 0.028, 0.045); item.add(p); decal(0.13, 0.03); }
    else if (f.shape === 'pieces' || f.shape === 'piece') {
      if (id === 'porkegg') for (const [ex, ez] of [[-0.022, 0.02], [0.02, -0.018]]) { const e = new THREE.Mesh(G.mound, mat('#fbf4e2', 0.5)); e.scale.set(0.018, 0.014, 0.014); e.position.set(ex, 0.006, ez); item.add(e); }
      if (id === 'chicken') for (let i = 0; i < 3; i++) { const d = new THREE.Mesh(G.mound, mat('#b8692a', 0.6)); d.scale.set(0.026, 0.016, 0.018); d.position.set(-0.02 + i * 0.006, 0.004, -0.03 + i * 0.03); item.add(d); }
      decal(0.135, 0.022);
    } else if (f.shape === 'bowl') {
      const bw = new THREE.Mesh(G.bowl, mat('#f4f4f0', 0.35)); bw.position.y = 0.025; item.add(bw);
      const bb = new THREE.Mesh(G.bowlBase, mat('#f4f4f0', 0.35)); item.add(bb);
      decal(0.143, 0.046);
    } else if (f.shape === 'fruit') {
      if (id === 'banana') { const b = new THREE.Mesh(G.banana, mat('#f2cf3a', 0.55)); b.rotation.x = -Math.PI / 2; b.position.set(-0.03, 0.012, 0.03); item.add(b); }
      else if (id === 'orange') { const o = new THREE.Mesh(G.fruit, mat('#f08a1c', 0.45)); o.scale.setScalar(1.15); o.position.y = 0.034; item.add(o); }
      else decal(0.12, 0.02);
    } else if (f.shape === 'cup') {
      if (id === 'yogurt') decal(0.11, 0.05), (() => { const c = new THREE.Mesh(G.liquid, mat('#f8f8f4', 0.4)); c.scale.set(1, 0.8, 1); c.position.y = 0.025; item.add(c); })();
      else { const gl = new THREE.Mesh(G.glass, glassMat); gl.position.y = 0.045; item.add(gl); const lq = new THREE.Mesh(G.liquid, new THREE.MeshStandardMaterial({ color: LIQ[id] || f.color, transparent: true, opacity: id === 'water' ? 0.45 : 0.88, roughness: 0.15 })); lq.position.y = 0.032; lq.userData.liquid = true; item.add(lq); }
    } else if (f.shape === 'box') { const c = new THREE.Mesh(G.box, mat(f.color, 0.6)); c.position.y = 0.043; item.add(c); const s = new THREE.Mesh(G.box, mat(f.accent, 0.6)); s.scale.set(1.02, 0.35, 1.02); s.position.y = 0.05; item.add(s); }
  }
  g.traverse(o => { if (o.isMesh) o.castShadow = false; });
  return g;
}
/** One thing out of a tray, to hold in the hand. Flat pictures (fruit, bread) lean towards whoever holds it. */
export function buildHeld(id) {
  const it = buildTray([id]).children.find(c => c.userData.food === id), g = new THREE.Group();
  it.position.set(0, -0.04, 0); g.add(it);
  if (['fruit', 'piece'].includes(FOOD[id].shape)) { it.position.set(0, 0, 0); it.rotation.x = 1.05; }
  g.userData.food = id; return g;
}
/** How much is left (1 = untouched): the drink goes down in the glass, food gets smaller. */
export function setHeldLevel(g, l) {
  let liquid = null; g.traverse(o => { if (o.userData.liquid) liquid = o; });
  if (liquid) { const k = Math.max(0.04, l); liquid.scale.y = k; liquid.position.y = 0.002 + 0.03 * k; } else if (FOOD[g.userData.food].shape !== 'box') g.scale.setScalar(0.55 + 0.45 * l);
}
/** Chalk-style menu board shown above the serving line. */
export function menuBoardTexture() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 370;
  const g = c.getContext('2d');
  g.fillStyle = '#1f3a2c'; g.fillRect(0, 0, 1024, 370);
  g.strokeStyle = '#c8a35a'; g.lineWidth = 14; g.strokeRect(7, 7, 1010, 356);
  g.fillStyle = '#ffd36b'; g.font = 'bold 46px "Segoe UI", Arial'; g.textAlign = 'center';
  g.fillText('THỰC ĐƠN HÔM NAY', 512, 64);
  g.textAlign = 'left'; g.font = '27px "Segoe UI", Arial';
  const cols = FOOD_CATS.map(cat => [cat.name, Object.values(FOOD).filter(f => f.cat === cat.id).slice(0, 5).map(f => f.name)]);
  cols.forEach(([title, names], i) => {
    const x = 30 + (i % 3) * 335, y0 = 110 + Math.floor(i / 3) * 135;
    g.fillStyle = '#9fe3b3'; g.font = 'bold 24px "Segoe UI", Arial'; g.fillText(title.toUpperCase(), x, y0);
    g.fillStyle = '#f3f3ea'; g.font = '20px "Segoe UI", Arial';
    names.slice(0, 4).forEach((n, j) => g.fillText('• ' + n, x, y0 + 26 + j * 24));
  });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
