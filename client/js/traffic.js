// Street traffic on the two roads outside the school: cars, motorbikes, a bus.
// Vehicles keep to the right (Vietnam), loop along each road, and are positioned from the wall clock,
// so every player sees the same cars in the same place without any network traffic.
// They stop (and honk) for anyone standing in their lane – cross at the zebra crossing in front of the gate.
import * as THREE from 'three';
import { NOEL } from './noel-config.js';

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
const SHIRTS = NOEL ? [0xc62828, 0xb71c1c, 0x1b6b3a, 0xd32f2f, 0xf5f2ea, 0x176b4d, 0x8e1b1b] : [0x1565c0, 0xfafafa, 0xc62828, 0x2e7d32, 0xf9a825, 0x5d4037, 0x7b1fa2];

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
  if (NOEL) {   // a wreath on the grille
    const wr = part(g, G('cwr', () => new THREE.TorusGeometry(0.13, 0.045, 7, 18)), M(0x1b5e33, 0.95, 0), 0, 0.62, -L / 2 - 0.05); void wr;
    part(g, box(0.12, 0.07, 0.04), M(0xc62828, 0.6, 0), 0, 0.49, -L / 2 - 0.09);
  }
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
    part(r, G('helmet', () => new THREE.SphereGeometry(0.15, 14, 10)), M(NOEL ? 0xc62828 : hel, 0.3, 0.2), 0, 1.58, -0.04);
    part(r, box(0.17, 0.08, 0.02), M(0x222222, 0.1, 0.5), 0, 1.56, -0.18);
    if (NOEL) {   // red helmet with a fur band and pompom, white trim on the coat
      const fur = M(0xf8f6f0, 1, 0);
      const band = part(r, G('nband', () => new THREE.TorusGeometry(0.145, 0.028, 8, 22)), fur, 0, 1.6, -0.04); band.rotation.x = Math.PI / 2;
      part(r, G('npom', () => new THREE.SphereGeometry(0.045, 10, 8)), fur, 0, 1.75, 0);
      part(r, box(0.38, 0.07, 0.26), fur, 0, 0.95, 0.02); part(r, box(0.06, 0.48, 0.02), fur, 0, 1.18, -0.13).rotation.x = lean;
      part(r, box(0.26, 0.08, 0.26), M(sh === 0xf5f2ea ? 0xc62828 : 0xf2efe6, 0.95, 0), 0, 1.42, 0);
    }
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
        // every vehicle of a lane drives at the lane's speed: they keep their spacing and never run into each other
        if (lane.kind === 'car') {
          const isBus = li === 0 && i === 0 || li === 6 && i === 2;
          v = isBus ? makeBus() : makeCar(CAR_COLORS[Math.floor(rnd() * CAR_COLORS.length)], ['sedan', 'suv', 'taxi', 'sedan'][Math.floor(rnd() * 4)]);
          v.speed = li === 0 || li === 6 ? 8.5 : 10.5;
          v.halfW = isBus ? 1.25 : 0.92; v.bus = isBus;
        } else {
          v = makeMoto(MOTO_COLORS[Math.floor(rnd() * MOTO_COLORS.length)], SHIRTS[Math.floor(rnd() * SHIRTS.length)], MOTO_COLORS[Math.floor(rnd() * MOTO_COLORS.length)], rnd() < 0.3);
          v.speed = li % 4 === 1 ? 8 : 7.5;
          v.halfW = 0.4;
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

  /** time: wall-clock seconds (shared by all players); player: local Player (to stop for / push aside / carry). */
  update(dt, time, player, audio) {
    this.honkT -= dt;
    // 1) place every vehicle from the shared clock, minus the time it spent waiting (local only)
    for (const v of this.vehicles) {
      const L = v.lane;
      let s = ((v.base + (time - v.hold) * v.speed) % ROAD_LEN + ROAD_LEN) % ROAD_LEN - ROAD_LEN / 2;
      s *= L.dir;
      const lat = L.c + L.off + (v === this.riding ? 0 : Math.sin(time * 0.3 + v.wobble) * (L.kind === 'moto' ? 0.25 : 0.05));
      v.along = s; v.lat = lat;
      v.x = L.axis === 'z' ? lat : s; v.z = L.axis === 'z' ? s : lat;
      const fx = L.axis === 'z' ? 0 : L.dir, fz = L.axis === 'z' ? L.dir : 0;
      v.g.position.set(v.x, 0, v.z);
      v.yaw = Math.atan2(-fx, -fz); v.g.rotation.y = v.yaw;
      const moved = v.prevS === null ? 0 : Math.abs(s - v.prevS);
      v.moving = moved > 1e-3 && moved < 5; v.prevS = s;
      const spin = moved < 5 ? moved / v.r : 0;
      for (const w of v.wheels) w.rotation.x -= spin;
    }
    // 2) who has to wait: someone standing in the lane ahead, or the vehicle in front of us waiting
    const p = player && !this.riding && player.pos.y < 1.5 ? player.pos : null;
    for (const v of this.vehicles) {
      const L = v.lane;
      let blocked = false, honk = false;
      if (p) {
        const ahead = (L.axis === 'z' ? p.z - v.z : p.x - v.x) * L.dir, side = Math.abs(L.axis === 'z' ? p.x - v.x : p.z - v.z);
        if (ahead > -v.len / 2 && ahead < v.len / 2 + 3.5 && side < v.halfW + 0.55) { blocked = true; honk = true; }
      }
      if (!blocked) for (const o of this.vehicles) {
        if (o === v || o.lane !== L) continue;
        const gap = (o.along - v.along) * L.dir;   // > 0: o is in front of us
        if (gap > 0 && gap < (o.len + v.len) / 2 + 2.2) { blocked = true; break; }
      }
      if (blocked) {
        v.hold += dt;
        if (honk && this.honkT <= 0 && audio?.honk) { audio.honk(L.kind === 'moto'); this.honkT = 2.5; }
      }
    }
    // 3) never walk through a vehicle: push the player out of its body
    if (p) for (const v of this.vehicles) {
      const L = v.lane, a = L.axis === 'z' ? p.z - v.z : p.x - v.x, l = L.axis === 'z' ? p.x - v.x : p.z - v.z;
      const ea = v.len / 2 + 0.3 - Math.abs(a), el = v.halfW + 0.3 - Math.abs(l);
      if (ea <= 0 || el <= 0) continue;
      if (el < ea) { const nl = Math.sign(l || 1) * (v.halfW + 0.3); if (L.axis === 'z') p.x = v.x + nl; else p.z = v.z + nl; }
      else { const na = Math.sign(a || 1) * (v.len / 2 + 0.3); if (L.axis === 'z') p.z = v.z + na; else p.x = v.x + na; }
    }
  }

  // ---- riding along (đi nhờ xe): cars and the 89 bus
  /** A car / bus close enough to climb into, or null. */
  nearestRide(pos) {
    let best = null, bd = 1e9;
    for (const v of this.vehicles) {
      if (v.lane.kind !== 'car') continue;
      const L = v.lane, a = Math.abs(L.axis === 'z' ? pos.z - v.z : pos.x - v.x), l = Math.abs(L.axis === 'z' ? pos.x - v.x : pos.z - v.z);
      if (a < v.len / 2 + 0.8 && l < v.halfW + 1.6 && pos.y < 1.5) { const d = a + l; if (d < bd) { bd = d; best = v; } }
    }
    return best;
  }
  /** Seat of the vehicle being ridden: world position (floor under the seat), seat height and facing. */
  ridePose() {
    const v = this.riding; if (!v) return null;
    const L = v.lane, fwd = L.dir;
    // passenger seat, right side (Vietnam: driver on the left); bus: a seat in the middle of the bus
    const sideOff = v.bus ? 0.55 : 0.42, backOff = v.bus ? 1.2 : 0.15;
    const right = L.axis === 'z' ? -fwd : fwd;        // right-hand side of the travel direction, across the road
    const x = L.axis === 'z' ? v.x + right * sideOff : v.x - fwd * backOff;
    const z = L.axis === 'z' ? v.z - fwd * backOff : v.z + right * sideOff;
    return { x, z, y: v.bus ? 0.62 : 0.35, seatY: v.bus ? 1.1 : 0.8, yaw: v.yaw, along: v.along, vehicle: v };
  }
  /** Where to step out: the side of the road (toward the pavement) next to the vehicle. */
  exitPoint() {
    const v = this.riding; if (!v) return null;
    const L = v.lane, out = L.c + Math.sign(L.off) * 6.4;   // past the motorbike lane, on the pavement edge
    return L.axis === 'z' ? { x: out, z: v.z } : { x: v.x, z: out };
  }
}
