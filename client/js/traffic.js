// Street traffic on the two roads outside the school: cars, motorbikes, a bus.
// Vehicles keep to the right (Vietnam), loop along each road, and are positioned from the wall clock,
// so every player sees the same cars in the same place without any network traffic.
// They stop (and honk) for anyone standing in their lane – cross at the zebra crossing in front of the gate.
import * as THREE from 'three';

const ROAD_LEN = 560;                 // each road runs from -280 to +280
// lanes: road axis ('z' = east road along z at x≈86, 'x' = north road along x at z≈-78), direction, lateral offset
const LANES = [
  { axis: 'z', c: 86, dir: 1, off: -2.6, kind: 'car' }, { axis: 'z', c: 86, dir: 1, off: -4.8, kind: 'moto' },
  { axis: 'z', c: 86, dir: -1, off: 2.6, kind: 'car' }, { axis: 'z', c: 86, dir: -1, off: 4.8, kind: 'moto' },
  { axis: 'x', c: -78, dir: 1, off: 2.6, kind: 'car' }, { axis: 'x', c: -78, dir: 1, off: 4.8, kind: 'moto' },
  { axis: 'x', c: -78, dir: -1, off: -2.6, kind: 'car' }, { axis: 'x', c: -78, dir: -1, off: -4.8, kind: 'moto' },
];
const CAR_COLORS = [0xffffff, 0xc62828, 0x1e3a8a, 0x111111, 0x9e9e9e, 0x2e7d32, 0xf9a825, 0x6d4c41, 0x0277bd];
const MOTO_COLORS = [0xc62828, 0x111111, 0x1565c0, 0xf5f5f5, 0x8e24aa, 0x2e7d32, 0xef6c00];
const SHIRTS = [0x1565c0, 0xfafafa, 0xc62828, 0x2e7d32, 0xf9a825, 0x5d4037, 0x7b1fa2];

const geoCache = {};
const G = (k, f) => geoCache[k] || (geoCache[k] = f());
const matCache = {};
const M = (c, r = 0.5, m = 0.1, extra = {}) => { const k = c + '_' + r + '_' + m + JSON.stringify(extra); return matCache[k] || (matCache[k] = new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...extra })); };
function part(parent, geo, mat, x, y, z) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; parent.add(m); return m; }
const box = (w, h, d) => G(`b${w}_${h}_${d}`, () => new THREE.BoxGeometry(w, h, d));

function wheel(parent, r, w, x, y, z) {
  const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
  const t = part(g, G(`w${r}_${w}`, () => new THREE.CylinderGeometry(r, r, w, 16)), M(0x1a1a1a, 0.9), 0, 0, 0); t.rotation.z = Math.PI / 2;
  const h = part(g, G(`h${r}_${w}`, () => new THREE.CylinderGeometry(r * 0.55, r * 0.55, w + 0.01, 10)), M(0xc0c4c8, 0.3, 0.8), 0, 0, 0); h.rotation.z = Math.PI / 2;
  return g;
}
const glass = () => M(0x1c2a38, 0.08, 0.6, { transparent: true, opacity: 0.8 });

/** Car / taxi / SUV, front = -z. */
function makeCar(color, type) {
  const g = new THREE.Group(), body = M(color, 0.35, 0.4);
  const L = type === 'suv' ? 4.7 : 4.3, W = 1.8, H = type === 'suv' ? 0.85 : 0.7;
  part(g, box(W, H, L), body, 0, 0.35 + H / 2, 0);
  const cabH = type === 'suv' ? 0.65 : 0.55, cabL = type === 'suv' ? 2.8 : 2.2;
  part(g, box(W - 0.12, cabH, cabL), glass(), 0, 0.35 + H + cabH / 2, type === 'suv' ? 0.25 : 0.2);
  part(g, box(W - 0.1, 0.06, cabL - 0.1), body, 0, 0.35 + H + cabH + 0.03, type === 'suv' ? 0.25 : 0.2);
  for (const x of [-0.6, 0.6]) {
    part(g, box(0.36, 0.14, 0.04), M(0xfff6d0, 0.2, 0, { emissive: 0xfff2b0, emissiveIntensity: 0.6 }), x, 0.35 + H * 0.65, -L / 2 - 0.01);
    part(g, box(0.36, 0.12, 0.04), M(0xd32f2f, 0.3, 0, { emissive: 0x8b0000, emissiveIntensity: 0.5 }), x, 0.35 + H * 0.7, L / 2 + 0.01);
  }
  part(g, box(W * 0.6, 0.12, 0.04), M(0x111111, 0.5), 0, 0.45, -L / 2 - 0.01);        // grille
  part(g, box(0.5, 0.12, 0.02), M(0xffffff, 0.4), 0, 0.5, L / 2 + 0.02);               // plate
  if (type === 'taxi') part(g, box(0.5, 0.16, 0.22), M(0xffeb3b, 0.4, 0, { emissive: 0x806000, emissiveIntensity: 0.4 }), 0, 0.35 + H + cabH + 0.14, 0.2);
  const wheels = [];
  for (const x of [-W / 2 + 0.05, W / 2 - 0.05]) for (const z of [-L / 2 + 0.8, L / 2 - 0.8]) wheels.push(wheel(g, 0.34, 0.24, x, 0.34, z));
  return { g, wheels, len: L, r: 0.34 };
}
function makeBus() {
  const g = new THREE.Group(), L = 10.5, W = 2.45;
  part(g, box(W, 2.6, L), M(0x2e7d32, 0.4, 0.3), 0, 0.45 + 1.3, 0);
  part(g, box(W + 0.02, 0.9, L - 1.2), glass(), 0, 2.05, 0.3);
  part(g, box(W + 0.02, 1.2, 0.05), glass(), 0, 1.9, -L / 2 - 0.01);
  part(g, box(W + 0.03, 0.25, L), M(0xffffff, 0.4), 0, 1.25, 0);
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 64; const c = cv.getContext('2d');
  c.fillStyle = '#111'; c.fillRect(0, 0, 256, 64); c.fillStyle = '#ffb300'; c.font = 'bold 34px Arial'; c.textAlign = 'center'; c.fillText('89  SƠN TÂY', 128, 44);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  part(g, box(1.6, 0.35, 0.04), new THREE.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.4 }), 0, 2.8, -L / 2 - 0.03);
  const wheels = [];
  for (const x of [-W / 2 + 0.1, W / 2 - 0.1]) for (const z of [-L / 2 + 1.8, L / 2 - 2]) wheels.push(wheel(g, 0.5, 0.32, x, 0.5, z));
  return { g, wheels, len: L, r: 0.5 };
}
/** Motorbike (scooter / underbone) with a rider wearing a helmet. */
function makeMoto(color, shirt, helmet, passenger) {
  const g = new THREE.Group(), body = M(color, 0.35, 0.3);
  const wheels = [wheel(g, 0.28, 0.1, 0, 0.28, -0.62), wheel(g, 0.28, 0.1, 0, 0.28, 0.6)];
  part(g, box(0.34, 0.42, 1.0), body, 0, 0.55, 0.15);                  // body
  part(g, box(0.3, 0.12, 0.62), M(0x161616, 0.7), 0, 0.82, 0.25);     // seat
  part(g, box(0.3, 0.75, 0.12), body, 0, 0.72, -0.5);                 // front shield
  part(g, box(0.62, 0.04, 0.04), M(0x333333, 0.4, 0.6), 0, 1.12, -0.52);   // handlebar
  part(g, box(0.16, 0.1, 0.05), M(0xfff6d0, 0.2, 0, { emissive: 0xfff2b0, emissiveIntensity: 0.6 }), 0, 1.0, -0.6);
  const rider = (z, sh, hel, lean) => {
    const r = new THREE.Group(); r.position.set(0, 0, z); g.add(r);
    const skin = M(0xe0ac83, 0.6), pants = M(0x263238, 0.8);
    part(r, box(0.36, 0.5, 0.24), M(sh, 0.7), 0, 1.18, 0).rotation.x = lean;
    part(r, G('helmet', () => new THREE.SphereGeometry(0.15, 14, 10)), M(hel, 0.3, 0.2), 0, 1.58, -0.04);
    part(r, box(0.17, 0.08, 0.02), M(0x222222, 0.1, 0.5), 0, 1.56, -0.18);
    for (const sx of [-0.12, 0.12]) {
      const th = part(r, box(0.13, 0.13, 0.45), pants, sx, 0.9, -0.15);
      part(r, box(0.11, 0.42, 0.12), pants, sx, 0.66, -0.36);
      part(r, box(0.11, 0.08, 0.2), M(0x3e2723, 0.6), sx, 0.42, -0.4);
      th.rotation.x = 0.05;
    }
    for (const sx of [-0.22, 0.22]) { const a = part(r, box(0.09, 0.09, 0.5), skin, sx, 1.25, -0.25); a.rotation.x = 0.45; }
    return r;
  };
  rider(0.15, shirt, helmet, 0.08);
  if (passenger) rider(0.52, SHIRTS[(SHIRTS.indexOf(shirt) + 3) % SHIRTS.length], MOTO_COLORS[(MOTO_COLORS.indexOf(color) + 2) % MOTO_COLORS.length], -0.05);
  return { g, wheels, len: 1.9, r: 0.28 };
}

export class Traffic {
  constructor(scene) {
    this.root = new THREE.Group(); scene.add(this.root);
    this.vehicles = [];
    let seed = 1234;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    LANES.forEach((lane, li) => {
      const n = lane.kind === 'car' ? 5 : 9;
      for (let i = 0; i < n; i++) {
        let v;
        if (lane.kind === 'car') {
          const isBus = li === 0 && i === 0 || li === 6 && i === 2;
          v = isBus ? makeBus() : makeCar(CAR_COLORS[Math.floor(rnd() * CAR_COLORS.length)], ['sedan', 'suv', 'taxi', 'sedan'][Math.floor(rnd() * 4)]);
          v.speed = isBus ? 8 : 9 + rnd() * 4;
        } else {
          v = makeMoto(MOTO_COLORS[Math.floor(rnd() * MOTO_COLORS.length)], SHIRTS[Math.floor(rnd() * SHIRTS.length)], MOTO_COLORS[Math.floor(rnd() * MOTO_COLORS.length)], rnd() < 0.3);
          v.speed = 7 + rnd() * 3.5;
        }
        v.lane = lane;
        v.base = (i / n) * ROAD_LEN + rnd() * (ROAD_LEN / n) * 0.5;   // spacing along the loop
        v.wobble = rnd() * 10;
        v.hold = 0;      // seconds spent waiting for people in the lane
        v.s = 0; v.prevS = null;
        this.root.add(v.g);
        this.vehicles.push(v);
      }
    });
    this.honkT = 0;
  }

  /** time: wall-clock seconds (shared by all players); player: local Player (to stop for / warn). */
  update(dt, time, player, audio) {
    this.honkT -= dt;
    const people = player ? [player.pos] : [];
    for (const v of this.vehicles) {
      const L = v.lane;
      // position along the road from the shared clock, minus the time spent waiting (local only)
      let s = ((v.base + (time - v.hold) * v.speed) % ROAD_LEN + ROAD_LEN) % ROAD_LEN - ROAD_LEN / 2;
      s *= L.dir;
      const along = s, lat = L.c + L.off + Math.sin(time * 0.3 + v.wobble) * (L.kind === 'moto' ? 0.25 : 0.05);
      const x = L.axis === 'z' ? lat : along, z = L.axis === 'z' ? along : lat;
      // someone standing in front of us in this lane → wait (and honk)
      let blocked = false;
      for (const p of people) {
        const ahead = L.axis === 'z' ? (p.z - z) * L.dir : (p.x - x) * L.dir;
        const side = Math.abs(L.axis === 'z' ? p.x - x : p.z - z);
        if (ahead > 0 && ahead < v.len / 2 + 3.5 && side < (L.kind === 'moto' ? 0.9 : 1.4) && p.y < 1.5) blocked = true;
      }
      if (blocked) {
        v.hold += dt;
        if (this.honkT <= 0 && audio?.honk) { audio.honk(v.lane.kind === 'moto'); this.honkT = 2.5; }
      }
      const fx = L.axis === 'z' ? 0 : L.dir, fz = L.axis === 'z' ? L.dir : 0;
      v.g.position.set(x, 0, z);
      v.g.rotation.y = Math.atan2(-fx, -fz);
      const moved = v.prevS === null ? 0 : Math.abs(s - v.prevS);
      v.prevS = s;
      const spin = moved < 5 ? moved / v.r : 0;
      for (const w of v.wheels) w.rotation.x -= spin;
    }
  }
}
