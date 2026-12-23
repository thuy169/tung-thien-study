// Sự kiện Noel: cây thông, người tuyết, trang trí hàng quán, người đi đường, ông già Noel, ném bóng tuyết.
// Bật / tắt trong Cài đặt (noel-config.js); tuyết rơi nhẹ nằm ở weather.js, mặt đất không phủ trắng – không đụng tới dữ liệu của trường gốc.
import { FRONT, front, GATE_Z } from './roads.js';
import { PEDS } from './npc-questions.js';
import * as THREE from 'three';
import { Builder } from './kit.js';
import { Avatar } from './avatars.js';

const V3 = THREE.Vector3, TAU = Math.PI * 2;
const rng = (seed) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const BULBS = [0xff3b30, 0xffc83d, 0x36d25c, 0x3fa9ff, 0xff6ad5, 0xfff1c9];
const BAUBLES = [0xd32f2f, 0xf2b632, 0x1565c0, 0xe8ecf2, 0xb71c1c, 0x8e24aa];

/** One fir branch seen from above, drawn needle by needle (transparent card). */
function branchTexture() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 512; const g = c.getContext('2d'), r = rng(77);
  const twig = (x0, y0, x1, y1, len) => {
    const n = Math.round(Math.hypot(x1 - x0, y1 - y0) / 3.2), a = Math.atan2(y1 - y0, x1 - x0);
    for (let i = 0; i <= n; i++) for (const s of [-1, 1]) {
      const t = i / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t, b = a + s * (0.75 + r() * 0.4), l = len * (1 - t * 0.45) * (0.8 + r() * 0.4);
      g.strokeStyle = `hsl(${132 + r() * 22},${42 + r() * 18}%,${15 + r() * 17}%)`; g.lineWidth = 3.2;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(b) * l, y + Math.sin(b) * l); g.stroke();
    }
    g.strokeStyle = '#4a3422'; g.lineWidth = 4; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
  };
  twig(128, 512, 128, 34, 34);
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const y = 490 - i * 48, l = 104 * (1 - i * 0.085); twig(128, y, 128 + s * l, y - l * 0.85, 24); }
  // clumps of snow resting on the needles (only where there already are needles)
  g.globalCompositeOperation = 'source-atop';
  for (let i = 0; i < 90; i++) { const x = 30 + r() * 196, y = 30 + r() * 450, q = 5 + r() * 13; g.fillStyle = `rgba(236,242,250,${0.45 + r() * 0.5})`; g.beginPath(); g.ellipse(x, y, q, q * 0.6, r() * 3, 0, TAU); g.fill(); }
  g.globalCompositeOperation = 'source-over';
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function starGeometry(r) {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.42 : r; i ? s.lineTo(Math.cos(a) * q, Math.sin(a) * q) : s.moveTo(Math.cos(a) * q, Math.sin(a) * q); }
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: r * 0.22, bevelEnabled: true, bevelSize: r * 0.07, bevelThickness: r * 0.1, bevelSegments: 1 });
  g.translate(0, 0, -r * 0.11); return g;
}

// ------------------------------------------------------------------ outfits of the people on the street
const OUTFITS = [
  { girl: true, shirt: 0xc62828, pants: 0x2b2f38, hair: 'long', noel: { hat: 0xc62828, coat: true, scarf: 0xf5f5f5 } },
  { girl: false, shirt: 0x1b6b3a, pants: 0x30343c, hair: 'short', noel: { hat: 0x1b6b3a, coat: true, scarf: 0xc62828 } },
  { girl: true, shirt: 0xf3efe6, pants: 0x7a1f24, hair: 'pony', noel: { hat: 0xc62828, coat: true, scarf: 0xb71c1c } },
  { girl: false, shirt: 0xb71c1c, pants: 0x1f2937, hair: 'short', noel: { hat: 0xb71c1c, coat: true, scarf: 0x1b6b3a } },
  { girl: true, shirt: 0x8d5a2b, pants: 0x3b2a1e, hair: 'bob', noel: { antlers: true, scarf: 0xc62828 } },
  { girl: false, shirt: 0x7a4a24, pants: 0x3b2a1e, hair: 'short', noel: { antlers: true, scarf: 0x1b6b3a } },
  { girl: true, shirt: 0x176b4d, pants: 0xf0ece2, hair: 'bun', noel: { hat: 0x176b4d, coat: true, scarf: 0xf2b632 } },
  { girl: false, shirt: 0xd8dde6, pants: 0x243247, hair: 'short', noel: { hat: 0xc62828, coat: true, scarf: 0x1d4fbf } },
];
const WISHES = ['Giáng sinh vui vẻ! 🎄', 'Merry Christmas! ❄️', 'Noel an lành nhé! 🎅', 'Lạnh quá, đi uống trà sữa nóng thôi!', 'Ơ, tuyết rơi kìa!', 'Chúc em học giỏi nhé! ⭐'];
const OUCH = ['Ái! Lạnh quá! ❄️', 'Ơ kìa, ném trúng rồi!', 'Haha, được lắm nhé!', 'Trời ơi, ướt hết áo rồi!'];

export class Noel {
  constructor({ scene, world, quality = 'high' }) {
    this.scene = scene; this.world = world; this.time = 0;
    this.root = new THREE.Group(); this.root.name = 'noel'; world.root.add(this.root);
    this.uTime = { value: 0 };
    this.rand = rng(2024);
    this.materials();
    this.decorate();
    this.setQuality(quality);
    this.people();
    this.balls = []; this.puffs = []; this.buildSnowballs();
    this.glow = new THREE.PointLight(0xffc27a, 0, 34, 1.4); this.glow.position.set(52.5, 5.5, 2); this.scene.add(this.glow);   // warm light of the big tree at night
  }

  // ---------------------------------------------------------------- materials & instanced details
  materials() {
    const std = (o) => new THREE.MeshStandardMaterial(o);
    this.M = {
      fir: std({ map: branchTexture(), alphaTest: 0.38, side: THREE.DoubleSide, roughness: 0.9, name: 'fir' }),
      core: std({ color: 0x10301c, roughness: 1, name: 'firCore' }),
      bark: this.world.M.bark,
      star: std({ color: 0xffd24a, emissive: 0xffb300, emissiveIntensity: 1.3, roughness: 0.3, metalness: 0.4, name: 'star' }),
      snow: std({ color: 0xf1f5fb, roughness: 0.85, name: 'snow' }),
      red: std({ color: 0xc62828, roughness: 0.55, name: 'nRed' }), green: std({ color: 0x1b6b3a, roughness: 0.55, name: 'nGreen' }),
      gold: std({ color: 0xe8b23a, roughness: 0.3, metalness: 0.7, name: 'nGold' }), blue: std({ color: 0x1d4fbf, roughness: 0.55, name: 'nBlue' }),
      white: std({ color: 0xf7f5ef, roughness: 0.9, name: 'nWhite' }), dark: std({ color: 0x16181c, roughness: 0.7, name: 'nDark' }),
      sack: std({ color: 0xb3261e, roughness: 0.9, name: 'snow' }),
      carrot: std({ color: 0xef7d1a, roughness: 0.7, name: 'carrot' }),
    };
    this.tufts = []; this.bulbs = []; this.baubles = []; this.wires = [];
  }
  tuft(x, y, z, s = 1) { this.tufts.push([x, y, z, s]); }
  bulb(x, y, z, s = 1) { this.bulbs.push([x, y, z, s, BULBS[this.bulbs.length % BULBS.length]]); }

  /** Hanging string of coloured lights from A to B (with a little sag). */
  lights(A, B, sag = 0.4, step = 0.35, size = 1) {
    const L = A.distanceTo(B), n = Math.max(2, Math.round(L / step)); let prev = null;
    for (let i = 0; i <= n; i++) {
      const t = i / n, p = A.clone().lerp(B, t); p.y -= sag * 4 * t * (1 - t);
      if (prev) this.wires.push(prev.x, prev.y, prev.z, p.x, p.y, p.z);
      if (i > 0 && i < n) this.bulb(p.x, p.y - 0.04 * size, p.z, size);
      prev = p;
    }
  }
  /** Fir garland with baubles and lights; drapes in `swags` arcs. */
  garland(A, B, { swags = 1, sag = 0.16, s = 1 } = {}) {
    const L = A.distanceTo(B), n = Math.max(3, Math.round(L / (0.11 * s)));
    for (let i = 0; i <= n; i++) {
      const t = i / n, k = (t * swags) % 1, p = A.clone().lerp(B, t); p.y -= sag * 4 * k * (1 - k);
      this.tuft(p.x, p.y, p.z, s);
      if (i % 4 === 2) this.bulb(p.x, p.y - 0.06 * s, p.z, 1);
      if (i % 7 === 3) this.baubles.push([p.x, p.y - 0.1 * s, p.z, 0.05 * s, BAUBLES[i % BAUBLES.length]]);
    }
  }
  /** Round wreath standing in the plane whose in-plane horizontal axis is (ux,uz). */
  wreath(b, x, y, z, ux, uz, r = 0.3) {
    const n = Math.round(r * 60);
    for (let i = 0; i < n; i++) { const a = (i / n) * TAU; this.tuft(x + ux * Math.cos(a) * r, y + Math.sin(a) * r, z + uz * Math.cos(a) * r, 0.95); if (i % 3 === 0) this.baubles.push([x + ux * Math.cos(a) * r * 1.02 - uz * 0.05, y + Math.sin(a) * r, z + uz * Math.cos(a) * r * 1.02 + ux * 0.05, 0.03, i % 2 ? 0xd32f2f : 0xf2b632]); }
    const ry = Math.atan2(-uz, ux);
    for (const s of [-1, 1]) {
      b.box(this.M.red, 0.15, 0.1, 0.05, x + ux * s * 0.08, y - r, z + uz * s * 0.08, { ry, rz: s * 0.35, tile: 0 });
      b.box(this.M.red, 0.05, 0.2, 0.03, x + ux * s * 0.05, y - r - 0.13, z + uz * s * 0.05, { ry, rz: s * 0.25, tile: 0 });
    }
  }
  /** Decorated Christmas tree, H metres tall. */
  pine(b, x, y, z, H, { gifts = 3, collide = true } = {}) {
    const R = H * 0.34, r = this.rand, big = H > 5, L = big ? 20 : Math.max(8, Math.round(5 + H * 2));
    b.geo(this.M.bark, new THREE.CylinderGeometry(H * 0.012, H * 0.03, H * 0.92, 8), [x, y + H * 0.46, z]);
    b.geo(this.M.core, new THREE.ConeGeometry(R * 0.6, H * 0.8, 10), [x, y + H * 0.54, z]);
    for (let k = 0; k < L; k++) {
      const t = k / (L - 1), yy = y + H * (0.14 + 0.8 * t), len = R * Math.pow(1 - t, 0.85) * (0.92 + r() * 0.16) + H * 0.035;
      const n = Math.round((big ? 11 : 7) * (1 - t * 0.45)), off = r() * TAU;
      for (let i = 0; i < n; i++) {
        const a = off + (i / n) * TAU + (r() - 0.5) * 0.2, droop = 0.28 - t * 0.55 + (r() - 0.5) * 0.12;
        for (const roll of [0.45, -0.45]) {
          const g = new THREE.PlaneGeometry(Math.min(len * 0.85, 1.5) + 0.06, len); g.translate(0, len / 2, 0);
          g.rotateX(-Math.PI / 2); g.rotateZ(roll); g.rotateX(-droop); g.rotateY(a); g.translate(x, yy, z);
          b.add(this.M.fir, g);
        }
        const dx = -Math.sin(a), dz = -Math.cos(a), q = len * 0.86, ty = yy - Math.sin(droop) * q;
        if (r() < (big ? 0.5 : 0.42)) this.baubles.push([x + dx * q, ty - 0.02 - H * 0.013, z + dz * q, big ? 0.11 : 0.02 + H * 0.013, BAUBLES[Math.floor(r() * BAUBLES.length)]]);
      }
    }
    const nb = Math.round(big ? 300 : 26 * H);
    for (let i = 0; i < nb; i++) { const t = i / nb, a = t * TAU * (big ? 11 : 6), q = R * Math.pow(1 - t, 0.85) * 0.93 + H * 0.02; this.bulb(x + Math.cos(a) * q, y + H * (0.13 + 0.8 * t) - q * 0.12, z + Math.sin(a) * q, big ? 1.9 : 0.9); }
    for (const ry of [0, Math.PI / 2]) b.geo(this.M.star, starGeometry(H * 0.05 + 0.04), [x, y + H * 1.0, z], [0, ry, 0]);
    for (let i = 0; i < gifts; i++) {
      const a = r() * TAU, s = (big ? 0.45 : 0.2) + r() * (big ? 0.4 : 0.14), d = R * (big ? 0.85 : 0.75) + r() * 0.15;
      this.gift(b, x + Math.cos(a) * d, y, z + Math.sin(a) * d, s, r() * 3);
    }
    if (collide) this.world.coll.aabb(x - R * 0.55, x + R * 0.55, z - R * 0.55, z + R * 0.55, y, y + H);
  }
  gift(b, x, y, z, s, ry) {
    const P = [[this.M.red, this.M.gold], [this.M.green, this.M.red], [this.M.white, this.M.red], [this.M.blue, this.M.gold]], [m, rib] = P[Math.floor(this.rand() * 4)], h = s * (0.6 + this.rand() * 0.4);
    b.box(m, s, h, s, x, y + h / 2, z, { ry, tile: 0 });
    b.box(rib, s * 1.02, h * 1.02, s * 0.16, x, y + h / 2, z, { ry, tile: 0 }); b.box(rib, s * 0.16, h * 1.02, s * 1.02, x, y + h / 2, z, { ry, tile: 0 });
    for (const k of [-1, 1]) b.geo(rib, new THREE.TorusGeometry(s * 0.13, s * 0.035, 6, 14), [x + Math.cos(ry) * k * s * 0.12, y + h + s * 0.08, z - Math.sin(ry) * k * s * 0.12], [0, ry, k * 0.5]);
  }
  snowman(b, x, z, ry, s = 1) {
    const M = this.M, fx = -Math.sin(ry), fz = -Math.cos(ry), at = (f, r) => [x + (fx * f - fz * r) * s, z + (fz * f + fx * r) * s];
    b.geo(M.snow, new THREE.SphereGeometry(0.5 * s, 24, 16), [x, 0.42 * s, z], [0, 0, 0], [1, 0.92, 1]);
    b.geo(M.snow, new THREE.SphereGeometry(0.36 * s, 22, 14), [x, 1.08 * s, z]); b.geo(M.snow, new THREE.SphereGeometry(0.25 * s, 20, 14), [x, 1.6 * s, z]);
    for (const k of [-0.09, 0.09]) { const p = at(0.225, k); b.geo(M.dark, new THREE.SphereGeometry(0.028 * s, 8, 6), [p[0], 1.67 * s, p[1]]); }
    for (const y of [0.95, 1.08, 1.21]) { const p = at(0.35 - Math.abs(y - 1.08) * 0.25, 0); b.geo(M.dark, new THREE.SphereGeometry(0.03 * s, 8, 6), [p[0], y * s, p[1]]); }
    const n = at(0.34, 0); b.geo(M.carrot, new THREE.ConeGeometry(0.038 * s, 0.24 * s, 10).rotateX(-Math.PI / 2), [n[0], 1.6 * s, n[1]], [0, ry, 0]);
    b.geo(M.red, new THREE.TorusGeometry(0.22 * s, 0.055 * s, 8, 22).rotateX(Math.PI / 2), [x, 1.4 * s, z]);
    const sc = at(0.3, 0.12); b.box(M.red, 0.11 * s, 0.34 * s, 0.05 * s, sc[0], 1.22 * s, sc[1], { ry, tile: 0 });
    b.geo(M.dark, new THREE.CylinderGeometry(0.28 * s, 0.28 * s, 0.03 * s, 20), [x, 1.8 * s, z]); b.geo(M.dark, new THREE.CylinderGeometry(0.17 * s, 0.18 * s, 0.26 * s, 18), [x, 1.94 * s, z]);
    b.geo(M.red, new THREE.CylinderGeometry(0.184 * s, 0.186 * s, 0.05 * s, 18), [x, 1.85 * s, z]);
    for (const k of [-1, 1]) { const p = at(0, k * 0.58), g = new THREE.CylinderGeometry(0.014 * s, 0.02 * s, 0.55 * s, 6).rotateZ(-k * 1.05); b.geo(M.bark, g, [p[0], 1.25 * s, p[1]], [0, ry, 0]); }
    this.world.coll.aabb(x - 0.45 * s, x + 0.45 * s, z - 0.45 * s, z + 0.45 * s, 0, 2 * s);
  }

  // ---------------------------------------------------------------- where everything goes
  decorate() {
    const W = this.world, b = new Builder(), r = this.rand;
    const free = (x, z, y, pad) => ![0.3, 1, 1.6].some(h => W.coll.pointBlocked(x, y + h, z, pad));
    const tree = (x, z, H, opt = {}) => { const y = W.heightAt(x, z, opt.y ?? 0.5); if (free(x, z, y, H * 0.2)) { this.pine(b, x, y, z, H, opt); return true; } return false; };
    // the big tree in the middle of the schoolyard, light strings from its top to the lamp posts
    this.big = new V3(62, 0, 21);
    this.pine(b, 62, 0, 21, 9.5, { gifts: 13 });
    const yard = (l) => l.x > 30 && l.x < 76 && Math.abs(l.z - 21) < 23; for (const l of W.lampSpots) if (yard(l)) this.lights(new V3(62, 9.0, 21), l.clone(), 0.9, 0.6, 2.4);
    // smaller trees: gate, stage, paths, block entrances, sports grounds
    for (const [x, z, H] of [[...front(72.5, GATE_Z + 14.6), 3.2], [...front(71, GATE_Z + 9), 2.8], [31, 13, 2.8], [31, 29, 2.8], [28, 8.6, 3], [28, 33.4, 3], [46, 9.5, 2.6], [46, 32.5, 2.6], [70, 8, 2.8], [70, 34, 2.8], [-34, 14, 2.8], [-38, 27.5, 2.6], [-30, -15.4, 2.6], [41.5, -66.6, 2.6], [52.6, -66.6, 2.6], [40, -13, 3], [40, 55, 3], [-46, 62, 3], [-70, 70, 2.8]]) tree(x, z, H);
    // indoors: the main hall and the canteen
    for (const [x, z, H] of [[15.6, 15.4, 2.5], [15.6, 26.6, 2.5], [9, 11, 2.4]]) tree(x, z, H, { y: 0.9 });
    { const G = W.gymPlan, P = (x, y, z) => { const [a, c] = G.P(x, z); return new V3(a, y, c); }; this.garland(P(0.4, 3.45, -0.25), P(23.8, 3.45, -0.25), { swags: 9, sag: 0.22 }); this.garland(P(23.7, 3.3, 0.4), P(23.7, 3.3, 15.6), { swags: 6, sag: 0.18 }); for (const x of [1, 22.8]) { const [a, c] = G.P(x, 1); tree(a, c, 2.3, { y: 0.9 }); } }
    for (const s of [-1, 1]) this.garland(new V3(17.4, 3.35, 21 + s * 1.4), new V3(17.4, 3.35, 21 + s * 14.6), { swags: 5, sag: 0.2 });
    // main gate: garlands on both faces of the beam, wreaths on the pillars
    for (const dx of [-0.5, 0.5]) {
      const F = (x, y, z) => { const [a, c] = front(x, z); return new V3(a, y, c); };
      this.garland(F(76 + dx * 0.9, 3.2, GATE_Z + 7.8), F(76 + dx * 0.9, 3.2, GATE_Z + 16.8), { swags: 5, sag: 0.16, s: 1.2 }); this.garland(F(dx > 0 ? 77.65 : 69.95, 3.6, GATE_Z - 13.4), F(dx > 0 ? 77.65 : 69.95, 3.6, GATE_Z - 2.9), { swags: 5, sag: 0.16, s: 1.2 });
      for (const z of [GATE_Z - 3.1, GATE_Z + 7.35]) { const q = F(76 + dx * 0.56, 2.3, z), k = dx > 0 ? -1 : 1; this.wreath(b, q.x, q.y, q.z, FRONT.dx * k, FRONT.dz * k, 0.34); }
    }
    for (const z of [-67.6, -68.4]) this.garland(new V3(42.9, 3.15, z), new V3(51.1, 3.15, z), { swags: 4, sag: 0.16 });
    // lamp posts and the guestbook board
    for (const l of W.lampSpots) { if (!yard(l)) continue; for (let i = 0; i < 22; i++) { const a = i * 0.95, z = l.z + Math.sign(l.z - 21) * 0.6; this.tuft(l.x + Math.cos(a) * 0.1, 0.5 + i * 0.13, z + Math.sin(a) * 0.1, 0.62); if (i % 3 === 0) this.bulb(l.x + Math.cos(a) * 0.15, 0.5 + i * 0.13, z + Math.sin(a) * 0.15, 0.9); } }
    this.garland(new V3(19.1, 4.1, 37.9), new V3(25.9, 4.1, 37.9), { swags: 4, sag: 0.16 });
    // snowmen + soft snow drifts in the yard
    for (const [x, z, ry, s] of [[55.5, 28.2, 0.7, 1], [57.2, 29.2, 0.4, 0.72], [69, 13.5, 2.4, 1.05], [33.5, 10.5, 3.4, 1], [74.5, 33.5, 0.9, 0.9], [2, 66, 0.2, 1], [-40, 24, 0.5, 1]]) if (free(x, z, 0, 0.5)) this.snowman(b, x, z, ry, s);
    for (let i = 0; i < 70; i++) {
      const x = 32 + r() * 44, z = 21 + (r() < 0.5 ? -1 : 1) * (13 + r() * 12); if (!free(x, z, 0, 0.9)) continue;
      b.geo(this.M.snow, new THREE.SphereGeometry(1, 18, 8, 0, TAU, 0, Math.PI / 2), [x, 0, z], [0, r() * 3, 0], [0.7 + r() * 1.1, 0.1 + r() * 0.17, 0.5 + r() * 0.7]);
    }
    // every shop on the street
    for (const S of W.shopFronts || []) {
      const { P, w } = S, at = (u, v, y) => { const [x, z] = P(u, v); return new V3(x, y, z); };
      const [ux, uz] = (() => { const a = P(0, 0), c = P(1, 0); return [c[0] - a[0], c[1] - a[1]]; })();
      this.garland(at(0.1, -1.68, 2.74), at(w - 0.1, -1.68, 2.74), { swags: Math.round(w / 1.2), sag: 0.13 });
      this.garland(at(0.2, -0.34, 3.82), at(w - 0.2, -0.34, 3.82), { swags: 1, sag: 0, s: 1.1 });
      for (const u of [0.42, w - 0.42]) { const p = at(u, -0.36, 3.32); this.wreath(b, p.x, p.y, p.z, ux, uz, 0.27); }
      for (const u of [0.2, w - 0.2]) this.lights(at(u, -0.13, 2.7), at(u, -0.13, 0.15), 0, 0.22);
      // inside: lights along the side walls and the back, a garland on the counter
      this.lights(at(0.22, 0.6, 2.95), at(0.22, 6.7, 2.95), 0.18, 0.3); this.lights(at(w - 0.22, 0.6, 2.95), at(w - 0.22, 6.7, 2.95), 0.18, 0.3);
      this.garland(at(0.3, 6.82, 2.95), at(w - 0.3, 6.82, 2.95), { swags: 3, sag: 0.2 });
      if (S.counter) { const c = S.counter; this.garland(at(c.u - c.w / 2, c.v - 0.36, 0.9), at(c.u + c.w / 2, c.v - 0.36, 0.9), { swags: 3, sag: 0.1, s: 0.8 }); }
      const t = at(w - 0.55, -0.75, 0); this.pine(b, t.x, 0, t.z, 1.75, { gifts: 2, collide: false });
      W.coll.aabb(t.x - 0.28, t.x + 0.28, t.z - 0.28, t.z + 0.28, 0, 1.6);
    }
    // the family houses: a light string above the gate, some with a wreath
    for (const S of W.homeFronts || []) {
      const { P, w } = S, A = P(0.15, -0.16), B = P(w - 0.15, -0.16);
      this.lights(new V3(A[0], 3.2, A[1]), new V3(B[0], 3.2, B[1]), 0.22, 0.34);
      if (r() < 0.5) { const p = P((w + 1.8) / 2, -0.2), a = P(0, 0), c = P(1, 0); this.wreath(b, p[0], 2.0, p[1], c[0] - a[0], c[1] - a[1], 0.3); }
    }
    b.build(this.root);
    this.buildInstances();
  }
  buildInstances() {
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color(), r = this.rand, p = new V3(), s = new V3();
    // a tuft: short needles pointing everywhere
    const pos = [], nor = [], N = 13;
    for (let i = 0; i < N; i++) {
      const y = 1 - 2 * (i + 0.5) / N, a = i * 2.4, d = new V3(Math.sqrt(1 - y * y) * Math.cos(a), y, Math.sqrt(1 - y * y) * Math.sin(a));
      const side = new V3().crossVectors(d, Math.abs(d.y) > 0.9 ? new V3(1, 0, 0) : new V3(0, 1, 0)).normalize().multiplyScalar(0.024), up = new V3().crossVectors(side, d).normalize().multiplyScalar(0.024), tip = d.clone().multiplyScalar(0.125);
      for (const [A, B] of [[side, up], [up, side.clone().negate()], [side.clone().negate(), side]]) { pos.push(A.x, A.y, A.z, B.x, B.y, B.z, tip.x, tip.y, tip.z); for (let k = 0; k < 3; k++) nor.push(d.x, d.y, d.z); }
    }
    this.patches = []; this.thin = [];   // thin hanging things: they do not keep the snow off the ground
    const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); tg.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    const make = (geo, mat, list, fn, shadow = false) => {
      // one mesh per 40 m patch of ground, so that only the decorations in view are drawn
      const patches = new Map(); for (const o of list) { const k = Math.floor(o[0] / 40) + '_' + Math.floor(o[2] / 40); if (!patches.has(k)) patches.set(k, []); patches.get(k).push(o); }
      for (const part of patches.values()) { const I = new THREE.InstancedMesh(geo, mat, part.length); part.forEach((o, i) => fn(I, o, i)); I.castShadow = shadow; I.receiveShadow = shadow; I.computeBoundingSphere(); this.root.add(I); this.thin.push(I); this.patches.push(I); }
    };
    make(tg, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, side: THREE.DoubleSide }), this.tufts, (I, o, i) => {
      q.setFromEuler(e.set(r() * 6, r() * 6, r() * 6)); I.setMatrixAt(i, m4.compose(p.set(o[0], o[1], o[2]), q, s.setScalar(o[3]))); I.setColorAt(i, c.setHSL(0.37 + r() * 0.04, 0.5, 0.13 + r() * 0.1));
    });
    q.identity();
    make(new THREE.SphereGeometry(1, 10, 7), new THREE.MeshStandardMaterial({ roughness: 0.18, metalness: 0.55 }), this.baubles, (I, o, i) => { I.setMatrixAt(i, m4.compose(p.set(o[0], o[1], o[2]), q, s.setScalar(o[3]))); I.setColorAt(i, c.set(o[4])); });
    // light bulbs: unlit, twinkling in four groups
    const bm = new THREE.MeshBasicMaterial({ toneMapped: false });
    bm.onBeforeCompile = (sh) => {
      sh.uniforms.uTime = this.uTime;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime;').replace('#include <color_vertex>', `#include <color_vertex>
        { float g = floor(fract(sin(dot(instanceMatrix[3].xyz, vec3(12.9, 78.2, 37.7))) * 4375.5) * 4.0); vColor.xyz *= 0.3 + 1.0 * smoothstep(-0.3, 0.5, sin(uTime * 2.1 + g * 1.5708)); }`);
    };
    make(new THREE.IcosahedronGeometry(0.032, 0), bm, this.bulbs, (I, o, i) => { I.setMatrixAt(i, m4.compose(p.set(o[0], o[1], o[2]), q, s.setScalar(o[3]))); I.setColorAt(i, c.set(o[4])); });
    const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute(this.wires, 3));
    const wires = new THREE.LineSegments(wg, new THREE.LineBasicMaterial({ color: 0x16281c })); this.root.add(wires); this.thin.push(wires);
    this.counts = { tufts: this.tufts.length, bulbs: this.bulbs.length, baubles: this.baubles.length };
    this.tufts = this.bulbs = this.baubles = this.wires = null;
  }

  /** Places with a roof but no storey above: canteen, gym, shops (no snow to pick up there). */
  roofed(x, z) { const [gx, gz] = this.world.gymPlan.back(x, z); return (gx > 0 && gx < 36.4 && gz > 0 && gz < 16) || [...this.world.shopFronts || [], ...this.world.homeFronts || []].some(S => { const [a, b] = S.P(0, 0), [c, d] = S.P(1, 0), dx = x - a, dz = z - b, ux = c - a, uz = d - b, u = dx * ux + dz * uz, v = Math.abs(dz * ux - dx * uz); return u > 0 && u < S.w && v < 7 && (S.P(0, 1)[0] - a) * dx + (S.P(0, 1)[1] - b) * dz > 0; }); }

  setQuality(q) { this.quality = q; }      // the flakes themselves: weather.js

  // ---------------------------------------------------------------- people
  people() {
    const W = this.world;
    // pedestrians walk up and down the pavements; their place follows the clock, so every player sees the same
    const lane = (c, a0, a1, axis = 'z') => ({ c, a0, a1, axis });
    const E = { ...lane(92.1, -60, 70), y: 0.03 }, E2 = { ...lane(91.7, -34, 52), y: 0.03 }, WS = lane(78.9, -62, 60), NS = { ...lane(-83.4, 4, 96, 'x'), y: 0.03 };
    this.walkers = [E, E2, WS, E, E2, NS, E2, E, WS, E2, NS, E].map((L, i) => {
      const av = new Avatar('noel-ped-' + i, '#ffffff', { showLabel: false, adult: { lanyard: false, scale: 0.98 + (i % 4) * 0.035, ...OUTFITS[i % OUTFITS.length] } });
      this.scene.add(av.root);
      return { av, L, info: PEDS[i % PEDS.length], lag: 0, off: i * 37.3, speed: 1.05 + (i % 5) * 0.11, say: i * 1.7, pause: 0 };
    });
    // Santa Claus next to the big tree, with his sack of presents
    const s = this.santa = new Avatar('Ông già Noel', '#e53935', { adult: { girl: false, shirt: 0xc21f1f, pants: 0xb71c1c, hair: 'short', hairColor: '#f4f4f2', glasses: true, lanyard: false, scale: 1.2, noel: { hat: 0xc21f1f, coat: true, santa: true } } });
    const x = 56.2, z = 23.6; s.setState(x, 0, z, Math.PI / 2, -1, [], 0); this.scene.add(s.root);
    this.santaPos = new V3(x, 0, z); this.santaGreet = 0;
    W.addInteract({ type: 'santa', pos: this.santaPos.clone(), label: 'Nói chuyện với ông già Noel' });
    const b = new Builder();
    b.geo(this.M.sack, new THREE.SphereGeometry(0.46, 22, 16), [x + 0.75, 0.42, z + 0.85], [0, 0, 0], [1, 1.05, 0.95]);
    b.geo(this.M.sack, new THREE.ConeGeometry(0.2, 0.36, 14).rotateX(Math.PI), [x + 0.75, 0.98, z + 0.85]);
    b.geo(this.M.gold, new THREE.TorusGeometry(0.14, 0.03, 8, 18).rotateX(Math.PI / 2), [x + 0.75, 0.86, z + 0.85]);
    for (const [dx, dz, g] of [[-0.35, 0.3, 0.3], [0.62, 0.2, 0.34], [0.1, 0.72, 0.28]]) this.gift(b, x + 0.75 + dx, 0, z + 0.85 + dz, g, dx * 4);
    b.build(this.root); W.coll.aabb(x + 0.35, x + 1.15, z + 0.45, z + 1.25, 0, 1.1);
  }
  updatePeople(dt, time, me) {
    for (const w of this.walkers) {
      if (w === this.talking) { w.lag += dt; w.av.targetRy = me ? Math.atan2(-(me.x - w.av.root.position.x), -(me.z - w.av.root.position.z)) : w.av.targetRy; w.av.updateRemote(dt); continue; }   // stands still while talking
      const L = w.L, len = L.a1 - L.a0, u = (((time - w.lag) * w.speed + w.off * 5) % (2 * len) + 2 * len) % (2 * len), fwd = u < len, a = L.a0 + (fwd ? u : 2 * len - u);
      const c = L.c + (fwd ? -0.2 : 0.2) * (L.axis === 'z' ? 1 : -1), [x, z] = L.axis === 'z' ? front(c, a) : [a, c];
      const d = me ? Math.hypot(me.x - x, me.z - z) : 40;
      w.av.root.visible = d < 75; w.pos = w.av.root.position;
      const dir = L.axis === 'z' ? (fwd ? Math.PI : 0) + FRONT.ry : (fwd ? -Math.PI / 2 : Math.PI / 2);
      w.av.target.set(x, L.y ?? (d < 75 ? this.world.heightAt(x, z, 0.6) : 0.18), z);      // (the kerb is lowered at the gate) w.av.targetRy = dir;
      if (!w.av.hasTarget) { w.av.root.position.copy(w.av.target); w.av.hasTarget = true; }
      if (d > 80) { w.av.root.position.copy(w.av.target); continue; }
      w.say -= dt;
      if (d < 4 && w.say <= 0) { w.av.showChat(Math.random() < 0.5 ? w.info.hello : WISHES[Math.floor(Math.random() * WISHES.length)]); if (Math.random() < 0.6) w.av.showEmote('wave'); w.say = 25 + Math.random() * 20; }
      w.av.updateRemote(dt);
    }
    const s = this.santa, p = this.santaPos, d = me ? Math.hypot(me.x - p.x, me.z - p.z) : 99;
    s.root.visible = d < 120;
    s.targetRy = d < 8 && me ? Math.atan2(-(me.x - p.x), -(me.z - p.z)) : Math.PI / 2;
    this.santaGreet -= dt;
    if (d < 4.5 && this.santaGreet <= 0) { s.showChat('Ho ho ho! Giáng sinh vui vẻ! Lại đây ông cho quà nào! 🎁'); s.showEmote('wave'); this.santaGreet = 40; }
    if (d < 120) s.updateRemote(dt);
  }

  // ---------------------------------------------------------------- snowball fight
  buildSnowballs() {
    this.ballMesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.075, 2), this.M.snow, 40);
    this.puffMesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.03, 0), this.M.snow, 400);
    for (const m of [this.ballMesh, this.puffMesh]) { m.count = 0; m.frustumCulled = false; m.castShadow = m === this.ballMesh; this.scene.add(m); }
  }
  /** p, v: THREE.Vector3; by: player id ('me' for the local player). */
  throwBall(p, v, by) { if (this.balls.length < 40) this.balls.push({ p: p.clone(), v: v.clone(), by, t: 0 }); }
  burst(p, n = 16) { for (let i = 0; i < n && this.puffs.length < 400; i++) this.puffs.push({ p: p.clone(), v: new V3((Math.random() - 0.5) * 3.4, Math.random() * 2.6, (Math.random() - 0.5) * 3.4), t: 0.7 + Math.random() * 0.4, s: 0.6 + Math.random() * 1.3 }); }
  /** targets: [{ id, pos (feet), h, name, npc }]; onHit(ball, target) is called for hits, onSplat(pos) for everything. */
  updateSnowballs(dt, targets, onHit, onSplat) {
    const W = this.world, m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), one = new V3(1, 1, 1), sc = new V3();
    this.balls = this.balls.filter((b) => {
      b.t += dt; if (b.t > 5) return false;
      const steps = Math.max(1, Math.ceil(b.v.length() * dt / 0.15)), h = dt / steps;
      for (let i = 0; i < steps; i++) {
        b.v.y -= 11 * h; b.p.addScaledVector(b.v, h);
        for (const t of targets) {
          if (t.id === b.by) continue;
          const dy = b.p.y - t.pos.y;
          if (dy > 0 && dy < t.h && Math.hypot(b.p.x - t.pos.x, b.p.z - t.pos.z) < 0.34) { this.burst(b.p, 22); onSplat(b.p); onHit(b, t); return false; }
        }
        const ground = W.heightAt(b.p.x, b.p.z, b.p.y + 0.3);
        if (b.p.y < ground + 0.04 || W.coll.pointBlocked(b.p.x, b.p.y, b.p.z, 0.02)) { this.burst(b.p); onSplat(b.p); return false; }
      }
      return true;
    });
    this.balls.forEach((b, i) => this.ballMesh.setMatrixAt(i, m4.compose(b.p, q, one)));
    this.ballMesh.count = this.balls.length; this.ballMesh.instanceMatrix.needsUpdate = true;
    this.puffs = this.puffs.filter((f) => { f.t -= dt; f.v.y -= 7 * dt; f.p.addScaledVector(f.v, dt); return f.t > 0; });
    this.puffs.forEach((f, i) => this.puffMesh.setMatrixAt(i, m4.compose(f.p, q, sc.setScalar(f.s * Math.min(1, f.t * 3)))));
    this.puffMesh.count = this.puffs.length; this.puffMesh.instanceMatrix.needsUpdate = true;
  }
  /** Somebody in the street close enough to talk to. */
  nearWalker(pos, fwd) {
    let best = null, bd = 2.6;
    for (const w of this.walkers) { if (!w.av.root.visible) continue; const p = w.av.root.position, dx = p.x - pos.x, dz = p.z - pos.z, d = Math.hypot(dx, dz); if (d < bd && Math.abs(p.y - pos.y) < 1 && (d < 0.6 || (dx * fwd.x + dz * fwd.z) / d > 0.3)) { bd = d; best = w; } }
    return best && { type: 'ped', walker: best, pos: best.av.root.position, label: `Nói chuyện với ${best.info.job.charAt(0).toLowerCase() + best.info.job.slice(1)}` };
  }
  /** Santa and the pedestrians can be hit as well. */
  npcTargets() {
    const l = [{ id: 'santa', npc: this.santa, pos: this.santa.root.position, h: 2.1, name: 'ông già Noel' }];
    for (const w of this.walkers) if (w.av.root.visible) l.push({ id: w, npc: w.av, pos: w.av.root.position, h: 1.75, name: 'người đi đường' });
    return l;
  }
  react(t) { t.npc.showChat(t.id === 'santa' ? 'Ho ho ho! Ném khá lắm! Coi chừng ông ném lại đấy nhé! ⛄' : OUCH[Math.floor(Math.random() * OUCH.length)]); }

  update(dt, { camera, me, pixelHeight = 900, night = false }) {
    this.time += dt; this.uTime.value = this.time % 3600;
    for (const I of this.patches) { const b = I.boundingSphere; I.visible = Math.hypot(b.center.x - camera.position.x, b.center.z - camera.position.z) - b.radius < (this.quality === 'low' ? 45 : 95); }
    this.glow.intensity = night ? 26 : 0;
    this.updatePeople(dt, Date.now() / 1000, me);
  }
}

// Santa's window, the questions and the presents are in gifts.js.
