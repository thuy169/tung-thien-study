// Local player: first/third person controller with simple AABB collision, stepping and sitting.
import * as THREE from 'three';
import { FY } from './world.js';
import { inWater, DOCK } from './boats.js';

const RADIUS = 0.28, EYE = 1.5, SEATED_EYE = 0.72;

export class Player {
  constructor(camera, canvas, world) {
    this.camera = camera; this.canvas = canvas; this.world = world;
    this.pos = new THREE.Vector3(40, 0, 6);
    this.vel = new THREE.Vector3();
    this.yaw = 0; this.pitch = -0.05;
    this.keys = new Set();
    this.seat = -1;
    this.ground = false;         // sitting on the ground (anywhere)
    this.bike = false; this.bikeBoost = 1;   // riding a bicycle from the bike shed
    this.wheelieKey = false; this.wheelieUntil = 0; this.wheelie = false; this.tilt = 0;   // front wheel in the air
    this.hand = false; this.eatingNow = false;   // tray: the food is held in the hand, without a tray
    this.thirdPerson = false;
    this.sensitivity = 1;
    this.enabled = false;      // movement allowed (false while panels are open)
    this.moving = false;
    this.stepDist = 0;
    this.bob = 0;
    this.onStep = null;
    this.holdBall = -1;          // index of the ball held in the hands (-1 = none)
    this.tray = null;            // canteen tray: list of food ids, or null
    this.airborne = false; this.vy = 0;
    this.onHit = null; this.decks = null; this.broken = false; this.jolt = 0;      // crash.js: called with the speed lost at a wall; height of the vehicles one can stand on; too damaged to drive; the picture shakes
    this.joy = null; this.touch = false;   // phones: thumb stick { x, z, m }, and no mouse to lock
    this.camera.rotation.order = 'YXZ';

    document.addEventListener('keydown', (e) => { if (!isTyping(e)) this.keys.add(e.code); });
    document.addEventListener('keyup', (e) => this.keys.delete(e.code));
    window.addEventListener('blur', () => this.keys.clear());
    // Mouse look. Chromium/Electron on Windows sometimes delivers one huge bogus movement
    // (right after locking, on alt-tab, or with high-polling mice): those spikes are dropped.
    this.lockedAt = 0;
    document.addEventListener('pointerlockchange', () => { this.lockedAt = performance.now(); });
    document.addEventListener('pointerlockerror', () => { this.lockFailed = true; this.onLockFail?.(); });
    // where the mouse cannot be locked (or before it is): hold the left button and drag to look around
    this.drag = 0; this.canvas.addEventListener('mousedown', (e) => { if (e.button === 0 && !this.locked && !this.touch) this.drag = 1; });
    window.addEventListener('mouseup', () => { if (this.drag) setTimeout(() => { this.drag = 0; }, 0); });      // after the click event
    document.addEventListener('mousemove', (e) => {
      if (!this.locked && !(this.drag && this.enabled && e.buttons & 1)) return;
      if (this.locked && performance.now() - this.lockedAt < 120) return;
      if (this.drag) this.drag += Math.abs(e.movementX) + Math.abs(e.movementY);
      const mx = e.movementX, my = e.movementY;
      if (Math.abs(mx) > 220 || Math.abs(my) > 220) return;
      const s = 0.0022 * this.sensitivity;
      this.yaw -= mx * s;
      this.pitch = THREE.MathUtils.clamp(this.pitch - my * s, -1.45, 1.45);
    });
  }

  get locked() { return document.pointerLockElement === this.canvas; }
  lock() {
    if (this.touch || this.locked || !this.canvas.requestPointerLock) return;
    // raw (unaccelerated) mouse input where supported, plain lock otherwise
    let p;
    try { p = this.canvas.requestPointerLock({ unadjustedMovement: true }); } catch { p = null; }
    if (p && p.catch) p.catch(() => { const q = this.canvas.requestPointerLock(); q?.catch?.(() => { this.lockFailed = true; this.onLockFail?.(); }); });
  }
  unlock() { if (this.locked) document.exitPointerLock(); }

  forward() { return new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw)); }

  sit(seat) {
    this.seat = seat.index; this.ground = false;
    this.pos.copy(seat.pos);
    this.yaw = seat.yaw; this.pitch = -0.12;
    this.seatY = seat.seatY;
    this.vel.set(0, 0, 0);
  }
  sitGround() { this.ground = true; this.vel.set(0, 0, 0); this.moving = false; }
  stand() {
    this.ground = false;
    if (this.seat < 0) return;
    const s = this.world.seats[this.seat];
    this.seat = -1;
    this.bike = false; this.bikeBoost = 1;   // riding a bicycle from the bike shed
    // step out to whichever side (or backwards) is free
    const side = new THREE.Vector3(Math.cos(s.yaw), 0, -Math.sin(s.yaw));
    const back = new THREE.Vector3(Math.sin(s.yaw), 0, Math.cos(s.yaw));
    const tries = [side.clone().multiplyScalar(0.45), side.clone().multiplyScalar(-0.45), back.clone().multiplyScalar(0.55), side.clone().multiplyScalar(0.9), side.clone().multiplyScalar(-0.9)];
    let pick = tries[0];
    for (const t of tries) {
      const p = s.pos.clone().add(t);
      if (!this.world.coll.pointBlocked(p.x, s.pos.y + 0.9, p.z, RADIUS) && !inWater(p.x, p.z)) { pick = t; break; }
    }
    this.pos.copy(s.pos).add(pick);
  }

  /** Can somebody step from here by (dx, dz)? Checks the way there too: a railing is thinner than one step. */
  stepFree(dx, dz) {
    for (const k of [0.25, 0.5, 0.75, 1]) if (this.world.coll.pointBlocked(this.pos.x + dx * k, this.pos.y + 0.9, this.pos.z + dz * k, k === 1 ? RADIUS : 0.06)) return false;
    return !inWater(this.pos.x + dx, this.pos.z + dz);
  }
  /** Nobody walks on the lake: undo the part of a move that leads onto the water. */
  keepDry(x, z) {
    const p = this.pos; if (!inWater(p.x, p.z)) return;
    if (inWater(x, z)) { p.set(DOCK.x, 0.12, DOCK.z0 + 4); this.vel.set(0, 0, 0); this.onWet?.(); }   // was already out there: back to the landing
    else if (!inWater(p.x, z)) p.z = z; else if (!inWater(x, p.z)) p.x = x; else { p.x = x; p.z = z; }
  }

  /** quiet: only into a vehicle that stands here, no journey (a chase goes on). */
  teleport(x, y, z, yaw, quiet) { if (!quiet) this.onTeleport?.(); if (this.ride) { this.ride = null; this.onLeaveRide?.(); } this.seat = -1; this.ground = false; this.pos.set(x, y, z); this.footY = this.hull = undefined; this.vel.set(0, 0, 0); this.airborne = false; this.vy = 0; if (yaw !== undefined) this.yaw = yaw; }

  update(dt) {
    const k = this.keys;
    // passenger in a car / bus: carried along, free to look around
    if (this.ride) {
      const r = this.ride();
      if (r) { this.pos.set(r.x, r.y, r.z); this.rideSeatY = r.seatY; this.rideNow = r; this.vel.set(0, 0, 0); this.airborne = false; this.vy = 0; this.moving = false; this.updateCamera(); return; }
      this.ride = null;
    }
    let mx = 0, mz = 0;
    if (this.enabled) {
      if (k.has('KeyW') || k.has('ArrowUp')) mz += 1;
      if (k.has('KeyS') || k.has('ArrowDown')) mz -= 1;
      if (k.has('KeyD') || k.has('ArrowRight')) mx += 1;
      if (k.has('KeyA') || k.has('ArrowLeft')) mx -= 1;
    }
    const joy = this.enabled && this.joy; if (joy) { mx = joy.x; mz = joy.z; }
    if (this.seat >= 0 && (mx || mz)) this.stand();
    if (this.ground && (mx || mz || (this.enabled && k.has('Space')))) this.ground = false;
    const rolling = Math.hypot(this.vel.x, this.vel.z);
    this.wheelie = this.bike && !this.vehCar && this.enabled && rolling > (this.wheelie ? 1 : 2) && (this.wheelieKey || performance.now() < this.wheelieUntil);
    this.tilt += ((this.wheelie ? 1 : 0) - this.tilt) * Math.min(1, dt * 6);

    if (this.seat < 0 && !this.ground) {
      const came = rolling, floor = (x, z, y) => (this.bike || !this.decks ? this.world.heightAt(x, z, y) : Math.max(this.world.heightAt(x, z, y), this.decks(x, z, y)));
      const fwd = this.forward();
      const right = new THREE.Vector3(-fwd.z, 0, fwd.x);
      const wish = new THREE.Vector3().addScaledVector(fwd, mz).addScaledVector(right, mx);
      if (wish.lengthSq() > 0) wish.normalize();
      const shift = k.has('ShiftLeft') || k.has('ShiftRight');
      const speed = this.bike ? (this.vehSpeed ? this.vehSpeed[shift ? 1 : 0] : (shift ? 8.5 : 6.2) * this.bikeBoost) : (shift ? 4.3 : 2.3 * (joy ? joy.m : 1)) * (this.walkBoost || 1);
      const accel = this.bike ? (this.vehSpeed ? (wish.lengthSq() > 0 ? 1.5 : 2.4) : wish.lengthSq() > 0 ? 2.6 : 1.8) : wish.lengthSq() > 0 ? 12 : 10;
      if (this.bike && (this.noFuel || this.broken)) this.coast(dt, fwd, mz);
      else {
        this.vel.x += (wish.x * speed - this.vel.x) * Math.min(1, accel * dt);
        this.vel.z += (wish.z * speed - this.vel.z) * Math.min(1, accel * dt);
      }
      const before = this.pos.clone(); 
      // sub-steps of ≤ 6 cm so a low frame rate can never tunnel through a thin wall
      const stepLen = Math.hypot(this.vel.x, this.vel.z) * dt, n = Math.max(1, Math.ceil(stepLen / (this.bike && this.vehSpeed ? 0.14 : 0.06)));
      let foot = this.airborne ? this.pos.y : Math.max(this.pos.y, this.footY ?? -1e9);      // the ground under the feet, followed step by step: somebody fast would otherwise be under a rising road (a bridge) before anybody looks where it is
      for (let i = 0; i < n; i++) {
        const ox = this.pos.x, oz = this.pos.z;
        this.pos.x += (this.vel.x * dt) / n;
        this.pos.z += (this.vel.z * dt) / n;
        this.collide(); this.keepDry(ox, oz); if (this.bike && !this.airborne) foot = this.world.heightAt(this.pos.x, this.pos.z, foot);
      }
      // slide along walls: drop the velocity part that pushes into what we hit
      const realX = dt > 0 ? (this.pos.x - before.x) / dt : 0, realZ = dt > 0 ? (this.pos.z - before.z) / dt : 0;
      if (dt > 0 && Math.hypot(realX - this.vel.x, realZ - this.vel.z) > 0.05) {
        const ax = this.vel.x, az = this.vel.z;
        // being pushed off a kerb or a wall is no speed: a standing car whose driver looks round must not roll away. Only what still drives into it is lost (and only what the vehicle had before is a blow: somebody may keep pushing against a wall).
        if (this.bike) { const cx = realX - ax, cz = realZ - az, l = Math.hypot(cx, cz), nx = cx / l, nz = cz / l, into = -(ax * nx + az * nz); if (into > 0) { this.vel.x += nx * into; this.vel.z += nz * into; const lost = Math.min(into, came); if (lost > 2) this.onHit?.(lost); } }
        else { this.vel.x = realX; this.vel.z = realZ; }
      }
      const h = this.bike && !this.airborne ? foot : floor(this.pos.x, this.pos.z, this.pos.y);
      // jump (Space) — only from the ground, and not again until the key is released
      if (this.enabled && k.has('Space') && !this.airborne && !this.jumpHeld && !this.bike) {
        this.airborne = true; this.vy = 5.2; this.jumpHeld = true; this.onJump?.();
      }
      if (!k.has('Space')) this.jumpHeld = false;
      // walking off a ledge higher than a step → real fall
      if (!this.airborne && h < this.pos.y - 0.6) { this.airborne = true; this.vy = 0; }
      if (this.airborne) {
        this.vy -= 15 * dt;
        this.pos.y += this.vy * dt;
        // head against a ceiling / overhang
        if (this.vy > 0 && this.world.coll.pointBlocked(this.pos.x, this.pos.y + 1.72, this.pos.z, 0)) this.vy = 0;
        const g = floor(this.pos.x, this.pos.z, this.pos.y);
        if (this.pos.y <= g) { this.pos.y = g; this.airborne = false; if (this.vy < -3) this.onLand?.(); this.vy = 0; }
      } else {
        // follow stairs/ramps closely
        this.pos.y += (h - this.pos.y) * Math.min(1, dt * 16); if (this.bike && this.pos.y < h - 0.05) this.pos.y = h - 0.05;      // wheels never sink into a rising road
      }
      this.footY = this.airborne ? undefined : h;
      const moved = Math.hypot(this.pos.x - before.x, this.pos.z - before.z);
      this.moving = moved > 0.3 * dt;
      if (this.moving) {
        this.bob += moved * 5.2;
        this.stepDist += moved;
        if (this.stepDist > 0.7) { this.stepDist = 0; this.onStep?.(); }
      }
    } else this.moving = false;

    this.updateCamera();
  }

  /** Tank empty (fuel.js): no more pull, the vehicle rolls out slowly. Steering still turns it, S brakes. */
  coast(dt, fwd, mz) {
    const v = this.vel, s = Math.hypot(v.x, v.z); if (s < 0.05) { v.set(0, 0, 0); return; }
    const d = v.x * fwd.x + v.z * fwd.z >= 0 ? 1 : -1, k = Math.min(1, dt * 3), x = v.x / s + (fwd.x * d - v.x / s) * k, z = v.z / s + (fwd.z * d - v.z / s) * k, l = Math.hypot(x, z) || 1, n = Math.max(0, s - dt * (mz * d < 0 ? 8 : 0.9 + s * 0.06)); v.x = x / l * n; v.z = z / l * n;
  }
  collide() {
    const feet = this.pos.y;
    this.world.coll.resolve(this.pos, RADIUS, feet + 0.36, feet + 1.66);
    if (this.bike) this.keepOff(feet); else this.hull = undefined;
  }
  /** Kerbs that no vehicle gets over (c.veh), and walls: the whole length of it stays outside, not just the spot where the rider sits. */
  keepOff(feet) {
    const p = this.pos, L = this.vehCar ? 1.45 : 0.6, r = this.vehCar ? 0.85 : 0.3, q = this.tip ||= new THREE.Vector3();
    if (this.hull === undefined) this.hull = this.yaw = this.fitYaw(this.vehCar) ?? this.yaw;      // just got on
    /** Pushes nose, middle and tail off kerbs and walls for the direction a; how far (move: really). */
    const push = (a, move) => {
      const fx = -Math.sin(a), fz = -Math.cos(a); let far = 0; for (const s of [0, L, -L]) {
        q.set(p.x + fx * s, feet, p.z + fz * s); const x = q.x, z = q.z, in_ = this.vehCar && s ? s * 0.12 : 0; this.world.coll.resolve(q, r, feet + 0.05, feet + 1.66, true);
        if (this.vehSpeed) { q.x -= fx * in_; q.z -= fz * in_; this.world.coll.resolve(q, this.vehCar ? 0.72 : r, feet + 0.36, feet + 1.4); q.x += fx * in_; q.z += fz * in_; }
        far = Math.max(far, Math.hypot(q.x - x, q.z - z)); if (move) { p.x += q.x - x; p.z += q.z - z; }
      } return far;
    };
    push(this.hull, true); push(this.hull, true);
    // turned in small steps: a nose that jumped over the middle of a thin kerb would be pushed to its far side and wedge the car. Where there is no room to turn, the vehicle stays as it stands; the view goes on alone.
    const turn = Math.atan2(Math.sin(this.yaw - this.hull), Math.cos(this.yaw - this.hull)), n = Math.max(1, Math.ceil(Math.abs(turn) / 0.06)), h0 = this.hull;
    if (Math.abs(turn) > 1e-6) for (let i = 1; i <= n; i++) { const a = h0 + turn * i / n, x = p.x, z = p.z; for (let k = 0; k < 4; k++) if (push(a, true) < 0.01) break; if (Math.hypot(p.x - x, p.z - z) > 0.16 || push(a, false) > 0.03) { p.x = x; p.z = z; break; } this.hull = a; }
  }
  /** The direction nearest to where the player looks in which a vehicle fits here between the kerbs; undefined: in none. */
  fitYaw(car) {
    const p = this.pos, L = car ? 1.45 : 0.6, r = car ? 0.85 : 0.3, q = new THREE.Vector3();
    for (let i = 0; i < 24; i++) {
      const a = this.yaw + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * Math.PI / 12;
      if ([0, L, -L].every((s) => { q.set(p.x - Math.sin(a) * s, p.y, p.z - Math.cos(a) * s); const x = q.x, z = q.z; this.world.coll.resolve(q, r, p.y + 0.05, p.y + 1.66, true); return Math.hypot(q.x - x, q.z - z) < 0.02; })) return a;
    }
  }

  updateCamera() {
    const cam = this.camera;
    const eyeY = this.ground ? this.pos.y + 0.08 + SEATED_EYE : this.seat >= 0 ? this.seatY + SEATED_EYE : this.ride ? this.rideSeatY + SEATED_EYE : this.pos.y + EYE + (this.bike ? (this.vehCar ? -0.42 : 0.12 + this.tilt * 0.12) : this.moving ? Math.sin(this.bob) * 0.025 : 0);
    const head = new THREE.Vector3(this.pos.x, eyeY, this.pos.z);
    cam.rotation.set(Math.min(1.5, this.pitch + (this.thirdPerson ? 0 : this.tilt * 0.3)), this.yaw, 0);
    if (!this.thirdPerson) { cam.position.copy(head); return; }
    const back = new THREE.Vector3(0, 0, 1).applyEuler(cam.rotation);
    const right = new THREE.Vector3(1, 0, 0).applyEuler(cam.rotation);
    const target = head.clone().addScaledVector(right, 0.35);
    if (this.bike && this.vehCar) target.y += 0.95;      // look over the roof of the car
    let dist = this.ride && this.rideNow?.boat ? 5.4 : this.bike && this.vehCar ? 7 : this.bike && this.vehSpeed ? 3.8 : 2.6;
    // shorten the boom if a wall is in between (pull in at once, ease back out so it never pops)
    for (let i = 1; i <= 16; i++) {
      const p = target.clone().addScaledVector(back, (dist * i) / 16);
      if (this.world.coll.pointBlocked(p.x, p.y, p.z, 0.12) || this.world.heightAt(p.x, p.z, p.y) > p.y - 0.15) { dist = Math.max(0.35, (dist * (i - 1)) / 16); break; }
    }
    const now = performance.now(), dts = Math.min(0.1, (now - (this.camT || now)) / 1000); this.camT = now;
    this.boom = this.boom === undefined || dist < this.boom ? dist : this.boom + (dist - this.boom) * Math.min(1, dts * 4);
    cam.position.copy(target).addScaledVector(back, this.boom);
    // never let the camera sink below waist height: looking up a staircase would otherwise put it
    // at foot level and the steps in between would hide the character's legs
    const minY = (this.seat >= 0 ? this.seatY : this.ride ? this.rideSeatY : this.pos.y) + 1.15;
    if (cam.position.y < minY) cam.position.y = minY;
  }

  netState() {
    return { p: [this.pos.x, this.pos.y, this.pos.z], ry: this.ride && this.rideNow?.boat ? this.rideNow.yaw : this.yaw, sit: this.ground ? -2 : this.seat, mv: this.moving ? 1 : 0, air: this.airborne ? 1 : 0, hb: this.holdBall ?? -1, tr: this.tray ? (this.hand ? 'h' : 'e').repeat(this.eatingNow ? 2 : 1) + ',' + this.tray.join(',') : '', bk: this.ride ? this.rideNow?.code || 2 : this.bike ? (this.vehCode || (this.wheelie ? 3 : 1)) : 0 };
  }
}

export function isTyping(e) {
  const t = e.target;
  return t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable);
}
