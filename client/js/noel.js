// Sự kiện Noel: tuyết rơi, tuyết phủ, cây thông, trang trí hàng quán, người đi đường, ông già Noel, ném bóng tuyết.
// Bật / tắt theo mùa trong noel-config.js – không đụng tới dữ liệu của trường gốc.
import * as THREE from 'three';
import { Builder } from './kit.js';
import { Avatar, noelHat } from './avatars.js';
import { modal, show } from './rooms.js';

const V3 = THREE.Vector3, TAU = Math.PI * 2;
const rng = (seed) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
// area covered by the "what is under the open sky" height map (campus + the shops across the road)
const BOX = { x0: -135, z0: -108, size: 260 };
const FLAKES = { low: 3500, medium: 8000, high: 15000, ultra: 24000 };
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
  constructor({ renderer, scene, world, quality = 'high' }) {
    this.scene = scene; this.world = world; this.time = 0;
    this.root = new THREE.Group(); this.root.name = 'noel'; world.root.add(this.root);
    this.uTime = { value: 0 };
    this.rand = rng(2024);
    this.materials();
    this.decorate();
    this.bakeSky(renderer, quality);
    this.snowCover();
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
    this.big = new V3(58, 0, 0);
    this.pine(b, 58, 0, 0, 9.5, { gifts: 13 });
    for (const l of W.lampSpots) if (l.x > 15 && l.x < 75 && Math.abs(l.z) < 24) this.lights(new V3(58, 9.0, 0), l.clone(), 0.9, 0.6, 2.4);
    // smaller trees: gate, stage, paths, block entrances, sports grounds
    for (const [x, z, H] of [[72.5, 9.8, 3.2], [72.5, -9.8, 3.2], [31.8, 6.6, 2.8], [31.8, -6.6, 2.8], [20, 11, 3], [20, -11, 3], [22.5, 18, 2.6], [22.5, -18, 2.6],
      [34, 20.5, 2.6], [34, -20.5, 2.6], [62, 20, 2.8], [62, -20, 2.8], [-14, 10, 2.8], [-14, -10, 2.8], [-18, 27.5, 2.6], [-27, 27.5, 2.6], [-12, -29, 2.6], [27, -64, 2.8], [33, -64, 2.8], [8, 48, 3], [34, 55, 3], [-35.5, 0, 3], [-92, -38, 2.8]]) tree(x, z, H);
    // indoors: the main hall and the canteen
    for (const [x, z, H] of [[14.5, 4.6, 2.5], [14.5, -4.6, 2.5], [6, 5.5, 2.4], [-17.3, 31.2, 2.4], [-17.3, 43.6, 2.4], [-28.8, 31.2, 2.4]]) tree(x, z, H, { y: 0.9 });
    const gy = 0.3;
    this.garland(new V3(-29.6, gy + 3.5, 30.25), new V3(-16.3, gy + 3.5, 30.25), { swags: 5, sag: 0.22 });
    this.garland(new V3(-16.3, gy + 3.5, 30.3), new V3(-16.3, gy + 3.5, 51.6), { swags: 8, sag: 0.22 });
    // main gate: garlands on both faces of the beam, wreaths on the pillars
    for (const dx of [-0.5, 0.5]) {
      this.garland(new V3(76 + dx, 4.12, -7), new V3(76 + dx, 4.12, 7), { swags: 7, sag: 0.16, s: 1.2 });
      for (const z of [-7.4, 7.4]) this.wreath(b, 76 + dx * 1.04, 3.1, z, 0, dx > 0 ? -1 : 1, 0.34);
    }
    for (const z of [-67.6, -68.4]) this.garland(new V3(25.9, 3.15, z), new V3(34.1, 3.15, z), { swags: 4, sag: 0.16 });
    // lamp posts and the guestbook board
    for (const l of W.lampSpots) { if (l.x < 15 || l.x > 75 || Math.abs(l.z) > 24) continue; for (let i = 0; i < 22; i++) { const a = i * 0.95, z = l.z + Math.sign(l.z) * -0.6 * -1; this.tuft(l.x + Math.cos(a) * 0.1, 0.5 + i * 0.13, z + Math.sin(a) * 0.1, 0.62); if (i % 3 === 0) this.bulb(l.x + Math.cos(a) * 0.15, 0.5 + i * 0.13, z + Math.sin(a) * 0.15, 0.9); } }
    this.garland(new V3(43.6, 4.1, 18.2), new V3(50.4, 4.1, 18.2), { swags: 4, sag: 0.16 });
    // snowmen + soft snow drifts in the yard
    for (const [x, z, ry, s] of [[51.5, 7.2, 0.7, 1], [53.2, 8.2, 0.4, 0.72], [65, -7.5, 2.4, 1.05], [33.5, -15.5, 3.4, 1], [70.5, 14.5, 0.9, 0.9], [2, 50, 0.2, 1], [-30, 20, 0.5, 1]]) if (free(x, z, 0, 0.5)) this.snowman(b, x, z, ry, s);
    for (let i = 0; i < 70; i++) {
      const x = 14 + r() * 60, z = (r() < 0.5 ? -1 : 1) * (16 + r() * 9); if (!free(x, z, 0, 0.9)) continue;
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
      const t = at(w - 0.55, -0.75, 0); this.pine(b, t.x, 0.18, t.z, 1.75, { gifts: 2, collide: false });
      W.coll.aabb(t.x - 0.28, t.x + 0.28, t.z - 0.28, t.z + 0.28, 0, 1.6);
      if (S.keeper) { const h = noelHat(S.keeper[2] % 2 ? 0xc62828 : 0x1b6b3a, 1.32); h.position.set(S.keeper[0], 1.68 + 0.05, S.keeper[1]); h.rotation.y = S.ry; this.root.add(h); }
    }
    // the family houses: a light string above the gate, some with a wreath
    for (const S of W.homeFronts || []) {
      const { P, w } = S, A = P(0.15, -0.16), B = P(w - 0.15, -0.16);
      this.lights(new V3(A[0], 3.2, A[1]), new V3(B[0], 3.2, B[1]), 0.22, 0.34);
      if (r() < 0.5) { const p = P(w / 2, -0.2), a = P(0, 0), c = P(1, 0); this.wreath(b, p[0], 2.0, p[1], c[0] - a[0], c[1] - a[1], 0.3); }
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
    this.thin = [];   // thin hanging things: they do not keep the snow off the ground
    const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); tg.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    const make = (geo, mat, list, fn, shadow = false) => {
      const I = new THREE.InstancedMesh(geo, mat, list.length); list.forEach((o, i) => fn(I, o, i)); I.castShadow = shadow; I.receiveShadow = shadow; I.computeBoundingSphere(); this.root.add(I); this.thin.push(I); return I;
    };
    make(tg, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, side: THREE.DoubleSide }), this.tufts, (I, o, i) => {
      q.setFromEuler(e.set(r() * 6, r() * 6, r() * 6)); I.setMatrixAt(i, m4.compose(p.set(o[0], o[1], o[2]), q, s.setScalar(o[3]))); I.setColorAt(i, c.setHSL(0.37 + r() * 0.04, 0.5, 0.13 + r() * 0.1));
    });
    q.identity();
    make(new THREE.SphereGeometry(1, 12, 9), new THREE.MeshStandardMaterial({ roughness: 0.18, metalness: 0.55 }), this.baubles, (I, o, i) => { I.setMatrixAt(i, m4.compose(p.set(o[0], o[1], o[2]), q, s.setScalar(o[3]))); I.setColorAt(i, c.set(o[4])); });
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

  // ---------------------------------------------------------------- snow: what lies under the open sky
  /** Looks at the whole campus once from above and stores the highest surface of every spot (a height map). */
  bakeSky(renderer, quality) {
    const size = quality === 'low' ? 1024 : 2048, { x0, z0, size: S } = BOX;
    const rt = new THREE.WebGLRenderTarget(size, size, { type: THREE.HalfFloatType, format: THREE.RedFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false });
    const cam = new THREE.OrthographicCamera(-S / 2, S / 2, S / 2, -S / 2, 1, 300);
    cam.up.set(0, 0, -1); cam.position.set(x0 + S / 2, 200, z0 + S / 2); cam.lookAt(x0 + S / 2, 0, z0 + S / 2); cam.updateMatrixWorld();
    const tmp = new THREE.Scene(), W = this.world, shadow = renderer.shadowMap.enabled;
    tmp.overrideMaterial = new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      vertexShader: `varying float vY; void main(){ vec4 p = vec4(position, 1.0);
        #ifdef USE_INSTANCING
          p = instanceMatrix * p;
        #endif
        p = modelMatrix * p; vY = p.y; gl_Position = projectionMatrix * viewMatrix * p; }`,
      fragmentShader: 'varying float vY; void main(){ gl_FragColor = vec4(vY, 0.0, 0.0, 1.0); }',
    });
    if (W.leaves) W.leaves.visible = false;
    for (const o of this.thin) o.visible = false;
    tmp.add(W.root); renderer.shadowMap.enabled = false;
    const old = renderer.getRenderTarget(); renderer.setRenderTarget(rt); renderer.clear(); renderer.render(tmp, cam); renderer.setRenderTarget(old);
    renderer.shadowMap.enabled = shadow; this.scene.add(W.root); if (W.leaves) W.leaves.visible = true;
    for (const o of this.thin) o.visible = true;
    tmp.overrideMaterial.dispose();
    this.sky = { value: rt.texture }; this.skyBox = { value: new THREE.Vector4(x0, z0 + S, S, 0) };
  }
  /** Adds a layer of snow to the upward-facing, roofless surfaces of every material of the campus. */
  snowCover() {
    const sky = this.sky, box = this.skyBox;
    const patch = (sh) => {
      sh.uniforms.uSky = sky; sh.uniforms.uSkyBox = box;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSnP; varying vec3 vSnN;').replace('#include <project_vertex>', `#include <project_vertex>
        { vec4 sp = vec4(transformed, 1.0); vec3 sn = objectNormal;
        #ifdef USE_INSTANCING
          sp = instanceMatrix * sp; sn = mat3(instanceMatrix) * sn;
        #endif
        vSnP = (modelMatrix * sp).xyz; vSnN = mat3(modelMatrix) * sn; }`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vSnP; varying vec3 vSnN; uniform sampler2D uSky; uniform vec4 uSkyBox;
        float snH(vec2 p){ p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
        float snN(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(snH(i), snH(i + vec2(1, 0)), f.x), mix(snH(i + vec2(0, 1)), snH(i + vec2(1, 1)), f.x), f.y); }`)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { vec3 wn = normalize(vSnN) * (gl_FrontFacing ? 1.0 : -1.0);
          if (wn.y > 0.2) {
            vec2 uvS = vec2(vSnP.x - uSkyBox.x, uSkyBox.y - vSnP.z) / uSkyBox.z;
            float top = (uvS.x > 0.0 && uvS.x < 1.0 && uvS.y > 0.0 && uvS.y < 1.0) ? texture2D(uSky, uvS).r : -50.0;
            float open = smoothstep(-0.42, -0.16, vSnP.y - top);
            if (open > 0.0) {
              float n = snN(vSnP.xz * 0.55) * 0.55 + snN(vSnP.xz * 2.3) * 0.3 + snN(vSnP.xz * 9.0) * 0.15;
              bool road = vSnP.y < 0.1 && (abs(vSnP.x - 86.0) < 6.02 || abs(vSnP.z + 78.0) < 6.02);
              float amt = road ? 0.3 : 1.0;
              float s = open * smoothstep(0.2, 0.55, wn.y) * smoothstep(0.0, 0.22, amt * 1.25 - n);
              vec3 snow = vec3(0.80, 0.85, 0.93) * (0.9 + 0.14 * n);
              diffuseColor.rgb = mix(diffuseColor.rgb, snow, s * 0.97);
              roughnessFactor = mix(roughnessFactor, 0.82, s);
              metalnessFactor = mix(metalnessFactor, 0.0, s);
              float ex = snN(vSnP.xz * 3.0 + vec2(0.15, 0.0)) - snN(vSnP.xz * 3.0 - vec2(0.15, 0.0)), ez = snN(vSnP.xz * 3.0 + vec2(0.0, 0.15)) - snN(vSnP.xz * 3.0 - vec2(0.0, 0.15));
              vec3 sv = normalize((viewMatrix * vec4(normalize(wn + vec3(-ex, 0.0, -ez) * 0.35), 0.0)).xyz);
              normal = normalize(mix(normal, sv, s));
            }
          }
        }`);
    };
    const done = new Set();
    this.world.root.traverse((o) => {
      if (!o.material) return;
      for (const m of [].concat(o.material)) {
        if (done.has(m) || !m.isMeshStandardMaterial || m.transparent || m.name === 'water' || m.name === 'snow' || m.emissiveMap) continue;
        done.add(m); m.onBeforeCompile = patch; m.needsUpdate = true;
      }
    });
    // leaves and grass tips are dusted too, a little paler than in summer
    if (this.world.leaves) this.world.leaves.material.color.set(0xdfe8ee);
  }

  /** Places with a roof but no storey above: canteen, gym, shops (no snow to pick up there). */
  roofed(x, z) { return (x > -50 && x < -16 && z > 30 && z < 52) || (x > 95 && z > -30 && z < 50); }

  // ---------------------------------------------------------------- falling snow
  setQuality(q) {
    this.quality = q;
    const n = FLAKES[q] || 5000;
    if (this.flakes) { this.scene.remove(this.flakes); this.flakes.geometry.dispose(); }
    const p = new Float32Array(n * 3), sd = new Float32Array(n);
    for (let i = 0; i < n; i++) { p[i * 3] = Math.random() * 40; p[i * 3 + 1] = Math.random() * 18; p[i * 3 + 2] = Math.random() * 40; sd[i] = Math.random(); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('aSeed', new THREE.BufferAttribute(sd, 1));
    this.flakeMat = this.flakeMat || new THREE.ShaderMaterial({
      uniforms: { uTime: this.uTime, uCam: { value: new V3() }, uSky: this.sky, uSkyBox: this.skyBox, uScale: { value: 800 }, uBright: { value: 1 } },
      vertexShader: `
        uniform float uTime, uScale; uniform vec3 uCam; uniform sampler2D uSky; uniform vec4 uSkyBox; attribute float aSeed; varying float vA;
        void main(){
          vec3 B = vec3(40.0, 18.0, 40.0), p = position;
          p.y -= uTime * (0.9 + aSeed * 0.8);
          p.x += uTime * 0.35 + sin(uTime * (0.6 + aSeed) + aSeed * 40.0) * 0.45;
          p.z += cos(uTime * (0.5 + aSeed * 0.7) + aSeed * 70.0) * 0.45;
          vec3 o = uCam - B * vec3(0.5, 0.4, 0.5);
          p = o + mod(p - o, B);
          vec2 uvS = vec2(p.x - uSkyBox.x, uSkyBox.y - p.z) / uSkyBox.z;
          float top = (uvS.x > 0.0 && uvS.x < 1.0 && uvS.y > 0.0 && uvS.y < 1.0) ? texture2D(uSky, uvS).r : 0.0;
          vec4 mv = viewMatrix * vec4(p, 1.0);
          float d = -mv.z;
          vA = (p.y < top + 0.02 ? 0.0 : 1.0) * smoothstep(0.25, 1.0, d) * (1.0 - smoothstep(16.0, 20.0, length(p.xz - uCam.xz)));
          gl_PointSize = clamp((0.03 + aSeed * 0.035) * uScale / max(d, 0.1), 1.2, 16.0);
          gl_Position = vA < 0.01 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * mv;
        }`,
      fragmentShader: `uniform float uBright; varying float vA; void main(){ float r = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.15, r) * vA * 0.9; if (a < 0.02) discard; gl_FragColor = vec4(vec3(0.95, 0.97, 1.0) * uBright, a); }`,
      transparent: true, depthWrite: false,
    });
    this.flakes = new THREE.Points(g, this.flakeMat); this.flakes.frustumCulled = false; this.flakes.renderOrder = 6; this.scene.add(this.flakes);
  }

  // ---------------------------------------------------------------- people
  people() {
    const W = this.world;
    // pedestrians walk up and down the pavements; their place follows the clock, so every player sees the same
    const lane = (c, a0, a1, axis = 'z') => ({ c, a0, a1, axis });
    const E = lane(92.75, -60, 120), E2 = lane(92.3, -34, 52), WS = lane(78.4, -62, 60), NS = lane(-84.9, -40, 74, 'x');
    this.walkers = [E, E2, WS, E, E2, NS, E2, E, WS, E2, NS, E].map((L, i) => {
      const av = new Avatar('noel-ped-' + i, '#ffffff', { showLabel: false, adult: { lanyard: false, scale: 0.98 + (i % 4) * 0.035, ...OUTFITS[i % OUTFITS.length] } });
      this.scene.add(av.root);
      return { av, L, off: i * 37.3, speed: 1.05 + (i % 5) * 0.11, say: i * 1.7, pause: 0 };
    });
    // Santa Claus next to the big tree, with his sack of presents
    const s = this.santa = new Avatar('Ông già Noel', '#e53935', { adult: { girl: false, shirt: 0xc21f1f, pants: 0xb71c1c, hair: 'short', hairColor: '#f4f4f2', glasses: true, lanyard: false, scale: 1.2, noel: { hat: 0xc21f1f, coat: true, santa: true } } });
    const x = 52.2, z = 2.6; s.setState(x, 0, z, Math.PI / 2, -1, [], 0); this.scene.add(s.root);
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
      const L = w.L, len = L.a1 - L.a0, u = ((time * w.speed + w.off * 5) % (2 * len) + 2 * len) % (2 * len), fwd = u < len, a = L.a0 + (fwd ? u : 2 * len - u);
      const c = L.c + (fwd ? -0.2 : 0.2) * (L.axis === 'z' ? 1 : -1), x = L.axis === 'z' ? c : a, z = L.axis === 'z' ? a : c;
      const d = me ? Math.hypot(me.x - x, me.z - z) : 40;
      w.av.root.visible = d < 75; w.pos = w.av.root.position;
      const dir = L.axis === 'z' ? (fwd ? Math.PI : 0) : (fwd ? -Math.PI / 2 : Math.PI / 2);
      w.av.target.set(x, 0.18, z); w.av.targetRy = dir;
      if (!w.av.hasTarget) { w.av.root.position.copy(w.av.target); w.av.hasTarget = true; }
      if (d > 80) { w.av.root.position.copy(w.av.target); continue; }
      w.say -= dt;
      if (d < 4 && w.say <= 0) { w.av.showChat(WISHES[Math.floor(Math.random() * WISHES.length)]); if (Math.random() < 0.6) w.av.showEmote('wave'); w.say = 25 + Math.random() * 20; }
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
  /** Santa and the pedestrians can be hit as well. */
  npcTargets() {
    const l = [{ id: 'santa', npc: this.santa, pos: this.santa.root.position, h: 2.1, name: 'ông già Noel' }];
    for (const w of this.walkers) if (w.av.root.visible) l.push({ id: w, npc: w.av, pos: w.av.root.position, h: 1.75, name: 'người đi đường' });
    return l;
  }
  react(t) { t.npc.showChat(t.id === 'santa' ? 'Ho ho ho! Ném khá lắm! Coi chừng ông ném lại đấy nhé! ⛄' : OUCH[Math.floor(Math.random() * OUCH.length)]); }

  update(dt, { camera, me, pixelHeight = 900, night = false }) {
    this.time += dt; this.uTime.value = this.time % 3600;
    const u = this.flakeMat.uniforms;
    u.uCam.value.copy(camera.position); u.uScale.value = pixelHeight / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))); u.uBright.value = night ? 0.6 : 1; this.glow.intensity = night ? 26 : 0;
    this.updatePeople(dt, Date.now() / 1000, me);
  }
}

// ------------------------------------------------------------------ Santa's window: presents and riddles
const GIFTS = [
  ['🧣', 'Một chiếc khăn len đỏ', 'Trời lạnh, giữ ấm cổ rồi hãy ngồi học nhé.'], ['🍪', 'Hộp bánh quy gừng', 'Chia cho bạn cùng bàn một nửa thì ngon gấp đôi.'],
  ['📒', 'Cuốn sổ tay mới', 'Mỗi tối ghi lại 3 điều em học được hôm nay.'], ['⭐', 'Ngôi sao may mắn', 'May mắn thích những người đã ôn bài kỹ.'],
  ['🖊️', 'Cây bút thần', 'Nó chỉ viết đúng khi em đọc kỹ đề.'], ['☕', 'Cốc ca cao nóng', 'Nghỉ 5 phút sau mỗi 25 phút học, em nhé.'],
  ['🧦', 'Đôi tất len', 'Ngủ đủ 8 tiếng thì trí nhớ mới tốt.'], ['🎧', 'Một bản nhạc Giáng sinh', 'Nghe xong rồi tắt đi để tập trung làm bài nhé!'],
];
const RIDDLES = [
  ['Bông tuyết thường có mấy cánh?', ['5 cánh', '6 cánh', '8 cánh'], 1, 'Phân tử nước đóng băng theo mạng tinh thể lục giác nên bông tuyết có đối xứng 6 cánh.'],
  ['Vì sao người ta rắc muối lên đường có tuyết?', ['Muối làm nóng tuyết', 'Muối hạ nhiệt độ đông đặc của nước', 'Muối làm đường nhám hơn'], 1, 'Nước muối đông đặc ở nhiệt độ thấp hơn 0 °C nên băng tan ra.'],
  ['Ở Úc, lễ Giáng sinh rơi vào mùa nào?', ['Mùa đông', 'Mùa thu', 'Mùa hè'], 2, 'Nam bán cầu có mùa ngược với Bắc bán cầu: tháng 12 là mùa hè.'],
  ['Băng nổi trên mặt nước vì…', ['khối lượng riêng của băng nhỏ hơn nước', 'băng lạnh hơn nước', 'băng cứng hơn nước'], 0, 'Nước nở ra khi đông đặc, nên khối lượng riêng của băng nhỏ hơn (khoảng 0,92 g/cm³).'],
  ['“Merry Christmas” – từ “merry” gần nghĩa nhất với từ nào?', ['marry', 'joyful', 'quiet'], 1, 'merry = joyful = vui vẻ; còn “marry” là kết hôn.'],
  ['Có 12 bạn, mỗi bạn tặng mỗi bạn khác đúng một món quà. Có tất cả bao nhiêu món quà?', ['66', '132', '144'], 1, 'Mỗi người tặng 11 món: 12 × 11 = 132 (chỉnh hợp chập 2 của 12).'],
  ['Cây thông thuộc nhóm thực vật nào?', ['Hạt trần', 'Hạt kín', 'Dương xỉ'], 0, 'Hạt thông nằm lộ trên các vảy của nón, không có quả bao bọc: đó là cây Hạt trần.'],
];
export function openSanta(ctx) {
  const el = modal('santaModal', 'Sự kiện Giáng sinh', '🎅 Ông già Noel'), body = el.querySelector('.act-body');
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const home = (html = '<p>Ho ho ho! Năm nay em có chăm học không nào? Ông có quà và mấy câu đố cho em đây.</p>') => {
    body.innerHTML = `<div class="santa-box">${html}</div><div class="santa-acts"><button class="btn primary" data-g>🎁 Nhận quà</button><button class="btn" data-q>🧠 Đố vui Noel</button></div>`;
    body.querySelector('[data-g]').onclick = () => { const [ic, n, t] = pick(GIFTS); ctx.onGift?.(); home(`<div class="santa-ic">${ic}</div><h3>${n}</h3><p>${t}</p>`); };
    body.querySelector('[data-q]').onclick = quiz;
  };
  const quiz = () => {
    const [q, opts, ok, why] = pick(RIDDLES);
    body.innerHTML = `<div class="santa-box"><h3>${q}</h3></div><div class="santa-opts">${opts.map((o, i) => `<button class="btn" data-i="${i}">${o}</button>`).join('')}</div>`;
    for (const b of body.querySelectorAll('[data-i]')) b.onclick = () => { const right = +b.dataset.i === ok; ctx.onAnswer?.(right); home(`<div class="santa-ic">${right ? '🎉' : '🤔'}</div><h3>${right ? 'Chính xác!' : 'Chưa đúng. Đáp án: ' + opts[ok]}</h3><p>${why}</p>`); };
  };
  home(); show(el, ctx);
}
