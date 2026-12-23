// Player avatars: Vietnamese high-school students (~1.6 m) in uniform — white short-sleeved shirt,
// navy trousers or skirt, school badge, and a backpack in the player's own colour so team-mates can be told apart.
//
// The body itself comes from body.js: one smooth skinned surface per garment / body part, bent by the joints below.
//
// Animation: idle, walk/run, sit, jump, holding / dribbling / shooting a ball, emotes.
import { makeVehicle } from './traffic.js';
import * as THREE from 'three';
import { buildTray, buildHeld, setHeldLevel } from './food.js';
import * as B from './body.js';
import { DIST, Figure, Joints, makeForm, eachPiece, bodyMaterial, sweep } from './bodylod.js';
import { lightBicycle } from './lightbikes.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { NOEL } from './noel-config.js';

export const EMOTES = { wave: '👋', thumbs: '👍', think: '🤔', party: '🎉', clap: '👏', question: '❓' };
export const EMOTE_KEYS = ['wave', 'thumbs', 'think', 'party', 'clap', 'question'];

// ------------------------------------------------------------------ shared materials / geometry
const matCache = new Map();
function mat(key, make) { if (!matCache.has(key)) matCache.set(key, make()); return matCache.get(key); }
const std = (color, rough = 0.7, extra = {}) => mat(`${color}_${rough}_${JSON.stringify(extra)}`, () => new THREE.MeshStandardMaterial({ color, roughness: rough, ...extra }));
const SKINS = [0xf1c4a2, 0xe6b18c, 0xd6a07b];
/** Shoes from the clothes shop: [upper, sole]. */
export const SHOES = { white: ['#f4f4f4', '#e4e4e4'], black: ['#22252c', '#f0f0f0'], navy: ['#2c4a86', '#f3f3f3'], red: ['#c62828', '#f3f3f3'], pink: ['#f48fb1', '#ffffff'], green: ['#2e7d32', '#f3f3f3'], yellow: ['#fbc02d', '#3a2a24'], brown: ['#6d4c41', '#1a1210'] };
const geoCache = new Map();
function geo(key, make) { if (!geoCache.has(key)) geoCache.set(key, make()); return geoCache.get(key); }
const capsuleGeo = (r, len) => geo(`c${r}_${len}`, () => new THREE.CapsuleGeometry(r, len, 6, 14));
const sphereGeo = (r) => geo(`s${r}`, () => new THREE.SphereGeometry(r, 22, 16));
const tubeGeo = (r0, r1, h) => geo(`t${r0}_${r1}_${h}`, () => new THREE.CylinderGeometry(r0, r1, h, 18, 1, true));
const boxGeo = (w, h, d) => geo(`b${w}_${h}_${d}`, () => new THREE.BoxGeometry(w, h, d));

function mesh(g, m, parent, x = 0, y = 0, z = 0) {
  const o = new THREE.Mesh(g, m);
  o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true;
  parent.add(o);
  return o;
}
/** Capsule from the joint (origin) straight down to (0,-len,0): both round ends sit on the joints. */
function bone(parent, len, r, m) { return mesh(capsuleGeo(r, len), m, parent, 0, -len / 2, 0); }
function joint(parent, y) { const g = new THREE.Group(); g.position.y = y; parent.add(g); return g; }

function hash(s) { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }

// ------------------------------------------------------------------ name tag / emote bubble
function labelSprite(text, color) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128;
  const ctx = c.getContext('2d');
  let fs = 52; ctx.font = `600 ${fs}px "Segoe UI", Arial, sans-serif`;
  while (fs > 30 && ctx.measureText(text).width > 405) { fs -= 2; ctx.font = `600 ${fs}px "Segoe UI", Arial, sans-serif`; }
  const w = Math.min(500, ctx.measureText(text).width + 90);
  const x = (512 - w) / 2;
  ctx.fillStyle = 'rgba(12,18,30,0.72)';
  roundRect(ctx, x, 22, w, 84, 42); ctx.fill();
  ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x + 42, 64, 14, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.textBaseline = 'middle'; ctx.fillText(text, x + 66, 66);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthWrite: false, transparent: true }));
  s.scale.set(1.0, 0.25, 1);
  return s;
}
/** Speech bubble with word-wrapped text (chat message above the head). */
function chatTexture(text) {
  const c = document.createElement('canvas'); c.width = 640; const ctx = c.getContext('2d');
  const font = '500 34px "Segoe UI", Arial, sans-serif'; ctx.font = font;
  const words = String(text).replace(/\s+/g, ' ').trim().split(' '), lines = [];
  let line = '';
  for (const w0 of words) {
    let w = w0; while (ctx.measureText(w).width > 560) { lines.push(w.slice(0, 24)); w = w.slice(24); }
    const t = line ? line + ' ' + w : w;
    if (ctx.measureText(t).width > 560) { lines.push(line); line = w; } else line = t;
  }
  if (line) lines.push(line);
  if (lines.length > 4) { lines.length = 4; lines[3] = lines[3].replace(/.{0,2}$/, '') + '…'; }
  const W = Math.max(...lines.map(l => ctx.measureText(l).width)) + 56, LH = 44, H = lines.length * LH + 34;
  c.height = H + 26; ctx.font = font;
  const x = (640 - W) / 2;
  ctx.fillStyle = 'rgba(255,255,255,0.96)'; roundRect(ctx, x, 4, W, H, 26); ctx.fill();
  ctx.beginPath(); ctx.moveTo(300, H + 2); ctx.lineTo(320, H + 24); ctx.lineTo(342, H + 2); ctx.fill();
  ctx.fillStyle = '#16202e'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  lines.forEach((l, i) => ctx.fillText(l, 320, 4 + 17 + LH / 2 + i * LH));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return { tex: t, aspect: c.height / c.width };
}
const emoteTexCache = {};
function emoteTexture(key) {
  if (emoteTexCache[key]) return emoteTexCache[key];
  const c = document.createElement('canvas'); c.width = c.height = 160;
  const ctx = c.getContext('2d');
  ctx.fillStyle = 'rgba(255,255,255,0.94)'; ctx.beginPath(); ctx.arc(80, 72, 62, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(62, 126); ctx.lineTo(80, 156); ctx.lineTo(96, 126); ctx.fill();
  ctx.font = '76px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(key === 'mic' ? '🎙️' : EMOTES[key] || '❔', 80, 78);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return (emoteTexCache[key] = t);
}
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

// ------------------------------------------------------------------ Santa hat (also worn by the shopkeepers)
const hatMats = {};
/** Red (or green) hat with a white fur brim, folded tip and pompom. Origin = centre of the head. */
export function noelHat(color = 0xc62828, k = 1) {
  const g = new THREE.Group(), cloth = hatMats[color] || (hatMats[color] = new THREE.MeshStandardMaterial({ color, roughness: 0.85, side: THREE.DoubleSide })), fur = hatMats.fur || (hatMats.fur = new THREE.MeshStandardMaterial({ color: 0xf8f6f0, roughness: 1 }));
  const geo = hatMats.geo || (hatMats.geo = (() => {
    const c = new THREE.ConeGeometry(0.128, 0.3, 22, 9, true), p = c.attributes.position;
    for (let i = 0; i < p.count; i++) {   // bend the tip over to the side and back
      const t = (p.getY(i) + 0.15) / 0.3, f = t * t;
      p.setXYZ(i, p.getX(i) + f * 0.11, 0.17 * Math.sin(t * 2.0) , p.getZ(i) * (1 - 0.05 * t) + f * 0.07);
    }
    c.computeVertexNormals(); return c;
  })());
  const add = (ge, m, x, y, z) => { const o = new THREE.Mesh(ge, m); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };
  add(geo, cloth, 0, 0.07, 0.012);
  const brim = add(hatMats.brim || (hatMats.brim = new THREE.TorusGeometry(0.122, 0.027, 10, 26)), fur, 0, 0.072, 0.01); brim.rotation.x = Math.PI / 2;
  add(hatMats.pom || (hatMats.pom = new THREE.SphereGeometry(0.038, 12, 9)), fur, 0.115, 0.07 + 0.155, 0.085);
  g.scale.setScalar(k);
  return g;
}

// ------------------------------------------------------------------ body proportions (metres)
const { HIP_Y, THIGH, SHIN, UPPER, FORE, SHOULDER_Y, SPINE_Y } = B;
/** Where the viewer is: avatars further away use a lighter mesh. Set once per frame by main.js. */
export const viewer = new THREE.Vector3(0, -999, 0);
let uniforms = ['An', 'Hoa'];      // (a boy and a girl: their clothes are cut while the menu is open, so that the first friend and the own body are dressed as soon as the room opens)
B.everyFrame(() => { if (viewer.y < -900) return; sweep(viewer); for (const n of uniforms) new Avatar(n, '#5b8cff', { showLabel: false }).figure.ahead(); uniforms = []; });
export const AVATAR_HEIGHT = 1.62;

/** Freezes a posed avatar: hands every visible piece (world-space geometry + colour) to add(). Low-detail meshes are used. */
export function bakeFigure(av, add) {
  av.root.updateMatrixWorld(true); const v = new THREE.Vector3(), w = new THREE.Vector3(), K = av.skeleton, pose = K.bones.map((b, i) => new THREE.Matrix4().multiplyMatrices(b.matrixWorld, K.boneInverses[i]));
  eachPiece(av.form, (o, bone) => {
    if (o.material.transparent) return;
    const from = o.userData.part ? o.userData.part[1]() : o.geometry, g = new THREE.BufferGeometry(), { position: p, skinIndex: J, skinWeight: W } = from.attributes, a = new Float32Array(p.count * 3), out = o.userData.lift ? 0.006 : 0;      // (belts and ties would sink into the thinned-out cloth)
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); if (out) { const k = 1 + out / Math.hypot(v.x, v.z); v.x *= k; v.z *= k; } if (J) { w.set(0, 0, 0); for (let k = 0; k < 4; k++) { const n = W.getComponent(i, k); if (n) w.addScaledVector(_q.copy(v).applyMatrix4(pose[J.getComponent(i, k)]), n); } w.toArray(a, i * 3); } else v.applyMatrix4(pose[bone]).toArray(a, i * 3); }
    // thin the mesh out: points closer together than 2 cm become one
    const cell = new Map(), sum = [], to = new Uint32Array(p.count), K = 1 / 0.02;
    for (let i = 0; i < p.count; i++) { const key = Math.round(a[i * 3] * K) + '_' + Math.round(a[i * 3 + 1] * K) + '_' + Math.round(a[i * 3 + 2] * K); let c = cell.get(key); if (c === undefined) { cell.set(key, c = sum.length); sum.push([0, 0, 0, 0]); } const q = sum[c]; q[0] += a[i * 3]; q[1] += a[i * 3 + 1]; q[2] += a[i * 3 + 2]; q[3]++; to[i] = c; }
    const src = from.index, n = src ? src.count : p.count, idx = []; for (let i = 0; i < n; i += 3) { const [A, B2, C] = [0, 1, 2].map(j => to[src ? src.getX(i + j) : i + j]); if (A !== B2 && B2 !== C && A !== C) idx.push(A, B2, C); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(sum.flatMap(q => [q[0] / q[3], q[1] / q[3], q[2] / q[3]]), 3)); g.setIndex(idx); g.computeVertexNormals(); if (!idx.length) return;
    add(g, o === av.headMesh ? av.skinHex : o.material.color.getHex());
  });
}
const _q = new THREE.Vector3(), NOTHING = new THREE.BufferGeometry();

/** A city bicycle: { g, wheels, crank }. Also used for the bikes that riders leave standing around (bikes.js). */
export function makeBicycle(color) {
  const g = new THREE.Group(), frame = std(new THREE.Color(color).getHex(), 0.4), dark = std(0x222222, 0.5), metal = std(0xb8bcc2, 0.3);
  const wheels = [-0.52, 0.52].map(z => {
    const w = new THREE.Group(); w.position.set(0, 0.34, z); g.add(w);
    const tyre = mesh(geo('bikeTyre', () => new THREE.TorusGeometry(0.322, 0.018, 12, 44)), dark, w); tyre.rotation.y = Math.PI / 2;
    const rim = mesh(geo('bikeRim', () => new THREE.TorusGeometry(0.302, 0.009, 8, 44)), metal, w); rim.rotation.y = Math.PI / 2;
    mesh(geo('bikeSpokes', () => { const l = []; for (let i = 0; i < 24; i++) l.push(new THREE.CylinderGeometry(0.0014, 0.0014, 0.3, 5).translate(0, 0.15, 0).rotateX((i * Math.PI) / 12).translate(i % 2 ? 0.02 : -0.02, 0, 0)); l.push(new THREE.CylinderGeometry(0.018, 0.018, 0.07, 14).rotateZ(Math.PI / 2)); return mergeGeometries(l); }), metal, w);
    const fender = mesh(geo('bikeFender', () => new THREE.TorusGeometry(0.352, 0.02, 6, 30, 2.5)), metal, g, 0, 0.34, z); fender.rotation.set(0, Math.PI / 2, 0); fender.scale.z = 1.4; fender.rotation.x = z > 0 ? 0 : 0.35;
    return w;
  });
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const pipe = (m, r, ...p) => mesh(geo('bk' + r + p.map(q => q.toArray().join('_')).join('|'), () => new THREE.TubeGeometry(p.length > 2 ? new THREE.CatmullRomCurve3(p) : new THREE.LineCurve3(...p), p.length > 2 ? 20 : 1, r, 10)), m, g);
  const bb = V(0, 0.33, 0.05), seatT = V(0, 0.8, 0.22), headT = V(0, 0.86, -0.36), headB = V(0, 0.7, -0.405), ax = 0.052;
  pipe(frame, 0.019, bb, seatT); pipe(frame, 0.021, headB, bb); pipe(frame, 0.018, V(0, 0.8, -0.378), V(0, 0.62, -0.1), V(0, 0.56, 0.135)); pipe(frame, 0.024, headT, headB);
  for (const s of [-1, 1]) { pipe(frame, 0.01, V(s * 0.02, 0.33, 0.06), V(s * ax, 0.34, 0.52)); pipe(frame, 0.009, V(s * 0.015, 0.74, 0.2), V(s * ax, 0.34, 0.52)); pipe(frame, 0.012, V(s * 0.03, 0.69, -0.41), V(s * ax, 0.5, -0.46), V(s * ax, 0.34, -0.52)); }
  pipe(metal, 0.013, seatT, V(0, 0.87, 0.245)); pipe(metal, 0.013, headT, V(0, 0.97, -0.335));
  pipe(metal, 0.011, V(-0.27, 0.985, -0.3), V(-0.2, 1.0, -0.4), V(0, 0.97, -0.345), V(0.2, 1.0, -0.4), V(0.27, 0.985, -0.3));
  for (const s of [-1, 1]) pipe(dark, 0.017, V(s * 0.275, 0.983, -0.29), V(s * 0.222, 0.996, -0.375));
  const sad = mesh(geo('bikeSaddle', () => { const q = new THREE.SphereGeometry(0.5, 20, 14), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i) * 0.27, t = THREE.MathUtils.smoothstep(z, -0.12, 0.1); p.setXYZ(i, p.getX(i) * (0.055 + 0.13 * t), p.getY(i) * 0.06 + t * 0.012, z); } q.computeVertexNormals(); return q; }), dark, g, 0, 0.885, 0.23); void sad;
  // basket, lamp, bell, carrier, chain guard, stand
  const wire = std(0x8d949b, 0.4, { metalness: 0.6 });
  for (let i = 0; i < 5; i++) { const y = 0.66 + i * 0.05, a = 0.12 + i * 0.008, b = 0.085 + i * 0.007; pipe(wire, 0.0035, V(-a, y, -0.53 - b), V(a, y, -0.53 - b)); pipe(wire, 0.0035, V(-a, y, -0.53 + b), V(a, y, -0.53 + b)); for (const s of [-1, 1]) pipe(wire, 0.0035, V(s * a, y, -0.53 - b), V(s * a, y, -0.53 + b)); }
  for (let i = -4; i <= 4; i++) for (const s of [-1, 1]) pipe(wire, 0.002, V(i * 0.029, 0.66, -0.53 + s * 0.085), V(i * 0.038, 0.86, -0.53 + s * 0.113));
  for (let i = -3; i <= 3; i++) { pipe(wire, 0.002, V(i * 0.038, 0.66, -0.615), V(i * 0.038, 0.66, -0.445)); for (const s of [-1, 1]) pipe(wire, 0.002, V(s * 0.12, 0.66, -0.53 + i * 0.027), V(s * 0.152, 0.86, -0.53 + i * 0.036)); }
  for (const s of [-1, 0, 1]) pipe(metal, 0.006, V(s * 0.05, 0.725, 0.3), V(s * 0.05, 0.725, 0.66)); for (const s of [-1, 1]) pipe(metal, 0.005, V(s * 0.05, 0.725, 0.62), V(s * ax, 0.34, 0.52));
  mesh(geo('bikeLamp', () => new THREE.SphereGeometry(0.036, 16, 12)), std(0xfff2b0, 0.3), g, 0, 0.6, -0.5); pipe(dark, 0.005, V(0.05, 0.3, 0.12), V(0.05, 0.3, 0.5)); pipe(dark, 0.005, V(0.05, 0.4, 0.06), V(0.05, 0.37, 0.5));
  const crank = new THREE.Group(); crank.position.copy(bb); g.add(crank);
  mesh(geo('bikeRing', () => new THREE.TorusGeometry(0.075, 0.006, 6, 28).rotateY(Math.PI / 2)), metal, crank, 0.05, 0, 0);
  for (const sx of [-1, 1]) { mesh(boxGeo(0.014, 0.17, 0.022), metal, crank, sx * 0.068, sx * 0.08, 0); mesh(boxGeo(0.085, 0.018, 0.06), dark, crank, sx * 0.115, sx * 0.16, 0); }
  return { g, wheels, crank };
}
const bicycle = lightBicycle(makeBicycle);

export class Avatar {
  /**
   * adult (teachers): { girl, shirt, pants, aodai (tunic colour → áo dài), glasses, tie, cap, track, whistle, hair, scale }
   */
  constructor(name, color, { showLabel = true, adult = null } = {}) {
    this.color = color; this.adult = adult;
    const h = hash(name || color);
    this.girl = adult ? !!adult.girl : (h & 1) === 1;
    const girl = this.girl, old = adult?.hairColor && new THREE.Color(adult.hairColor).getHSL({}).l > 0.6;
    const skinHex = SKINS[(h >>> 1) % SKINS.length], skin = std(skinHex, 0.58);
    const shirtHex = adult ? adult.aodai || adult.shirt || 0xdfe9f5 : 0xf6f7f9;
    // students can change clothes (wardrobe.js), so theirs are materials of their own
    const pantsHex = adult ? adult.pants ?? (adult.aodai ? 0xf4f2ec : 0x2b2f38) : 0x1e2747, skirtGirl = this.skirt = girl && !adult, noel = adult?.noel;
    const shirt = adult ? std(shirtHex, 0.82) : (this.shirtMat = std(shirtHex, 0.82).clone());
    const skirtM = skirtGirl ? (this.pantsMat = mat('skirt', () => new THREE.MeshStandardMaterial({ color: 0x1e2747, roughness: 0.86, side: THREE.DoubleSide })).clone()) : null;
    const pants = adult || skirtGirl ? std(pantsHex, 0.86) : (this.pantsMat = std(pantsHex, 0.86).clone());
    this.packMat = new THREE.MeshStandardMaterial({ color, roughness: 0.6 });

    // skeleton: the groups below are the bones
    this.root = new THREE.Group();
    this.hips = new THREE.Group(); this.hips.position.y = HIP_Y; this.root.add(this.hips);
    this.spine = new THREE.Group(); this.spine.position.y = SPINE_Y - HIP_Y; this.hips.add(this.spine);
    this.head = new THREE.Group(); this.head.position.y = B.HEAD_Y; this.spine.add(this.head);
    this.arms = [-1, 1].map(side => { const sh = new THREE.Group(); sh.position.set(side * B.shoulderX(girl), SHOULDER_Y, 0); this.spine.add(sh); return { sh, elbow: joint(sh, -UPPER), side }; });
    this.legs = [-1, 1].map(side => { const thigh = new THREE.Group(); thigh.position.set(side * 0.078, -0.01, 0); this.hips.add(thigh); const knee = joint(thigh, -THIGH); return { thigh, knee, ankle: joint(knee, -SHIN) }; });
    const [AL, AR] = this.arms, [LL, LR] = this.legs;
    this.skeleton = new Joints([this.hips, this.spine, AL.sh, AL.elbow, AR.sh, AR.elbow, LL.thigh, LL.knee, LR.thigh, LR.knee, this.head, LL.ankle, LR.ankle], girl, this.root);
    this.skinHex = skinHex;

    // clothes: they hang on a dummy (F) that is never drawn; bodylod.js sews one mesh from them
    const F = this.form = makeForm(girl);
    const so = this.so = { girl, sleeve: adult ? (adult.rolled ? 'rolled' : 'long') : 'short', coat: !!noel?.coat, santa: !!noel?.santa };
    this.cloth = B.shirtField(so); const po = { girl, wide: !!adult?.aodai, boots: !!noel?.santa }, pf = B.pantsField(po), skull = B.headField(girl);
    this.wear = (x, y, z) => Math.min(this.cloth(x, y, z), pf(x, y, z));
    this.covers = { cloth: ['c' + JSON.stringify(so), this.cloth], neck: ['n' + JSON.stringify(so), this.cloth, 0.015], sock: ['s', B.sockField, -0.0015], head: ['k' + girl, (x, y, z) => skull(x, y - SPINE_Y - B.HEAD_Y, z), 0, 1], panel: ['p', B.panelField, 0, 2], boot: ['b', B.bootField], hair: null };      // what hides other pieces from view: [name, field, extra depth, how], see uncovered() in bodylod.js (the neck turns, so more of it stays)
    this.add(B.shirtPart(so), shirt);
    if (!noel?.scarf && !adult?.track && !adult?.aodai) { this.add(B.collarPart(girl), shirt, F.spine); this.wings = true; }
    if (this.wings) for (const s of [-1, 1]) this.strip('wing' + s, [[s * 0.026, 1.322, 1.1], [s * 0.034, 1.29, 0.8], [s * 0.043, 1.262, 0.05]], 0.036, shirt, 0.008);
    this.add(B.armsPart(girl), skin).userData.under = ['cloth'];
    if (skirtGirl) {
      this.add(B.skirtPart(), skirtM);
      this.add(B.legsPart(), skin).userData.under = ['sock']; this.add(B.socksPart(), std(0xf2f2f2, 0.9));
    } else this.add(B.pantsPart(po), pants).userData.under = adult?.aodai ? ['panel'] : po.boots ? ['boot'] : [];
    if (!so.coat && !adult?.aodai) this.rigid(B.bandGeometry('belt' + girl + skirtGirl, this.wear, 0.9, 0.016, 0.005, { round: false }), adult?.track ? pants : skirtGirl ? skirtM : std(0x151515, 0.4), F.hips, HIP_Y).userData.far = skirtGirl ? 0 : 0.012;      // (thin, but a black line round a uniform; one belt fits all, so one rule for all)
    const shoes = B.shoePart(...(adult ? (noel?.santa ? ['#17181b', '#0c0c0d'] : adult.track ? ['#f1f1f1', '#d33a2c'] : girl ? ['#3a2a24', '#1a1210'] : ['#1c1a19', '#0d0c0c']) : [['#f4f4f4', '#e4e4e4'], ['#22252c', '#f0f0f0'], ['#2c4a86', '#f3f3f3']][(h >>> 4) % 3]));
    this.shoeDefault = shoes; this.shoeMeshes = F.legs.map(l => this.add(shoes, mat('shoe', () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5 })), l.ankle));

    if (!adult) {
      this.placket(shirt);
      mesh(boxGeo(0.032, 0.026, 0.003), std(0x1d4fbf, 0.4), F.spine, -0.04, 0.35, this.front(-0.04, 0.35) - 0.002).userData.lift = true;        // school badge
      mesh(boxGeo(0.024, 0.005, 0.004), std(0xf7d774, 0.4), F.spine, -0.04, 0.353, this.front(-0.04, 0.35) - 0.002);
      this.add(B.packPart(), this.packMat, F.spine).userData.under = ['cloth'];
      const straps = this.add(B.strapPart(so), std(0x2d2f35, 0.8), F.spine).userData; straps.lift = true; straps.under = ['cloth'];
    } else this.dressAdult(adult, shirt);

    // head: the face is painted on the sculpted head
    const faceOpt = { old, hair: adult?.hairColor || '#16110e' };
    const face = (closed) => mat(`face${skinHex}${girl}${closed}${old}`, () => bodyMaterial(B.faceTexture(skinHex, girl, { ...faceOpt, closed })));
    this.faces = [face(false), face(true)]; this.blinkT = 1 + (h % 40) / 10;
    this.headMesh = this.add(B.headPart(girl), std(0xffffff, 0.56), F.head); this.headMesh.userData.under = ['hair', 'neck'];      // (its colour is in the picture)
    // hair: built by buildHair() so the barber shop can restyle it
    this.hairMat = new THREE.MeshStandardMaterial({ color: 0x16110e, roughness: 0.5 });
    this.look = { hair: adult?.hair || (girl ? 'pony' : 'short'), hairColor: adult?.hairColor || '#16110e', pack: color };
    this.hairMat.color.set(this.look.hairColor);
    this.buildHair();
    if (adult?.glasses) {   // thin metal frames
      const fr = std(0x2b2b2b, 0.3, { metalness: 0.6 });
      for (const sx of [-0.033, 0.033]) { const r = mesh(geo('lens', () => new THREE.TorusGeometry(0.0215, 0.0014, 8, 30)), fr, F.head, sx, 0.078, -0.103); r.scale.y = 0.84; r.rotation.y = -sx * 5; mesh(geo('lensG', () => new THREE.CircleGeometry(0.021, 24)), std(0xdfefff, 0.05, { transparent: true, opacity: 0.16, side: THREE.DoubleSide }), F.head, sx, 0.078, -0.103).scale.y = 0.84; }
      mesh(boxGeo(0.02, 0.0028, 0.0028), fr, F.head, 0, 0.083, -0.107);
      for (const sx of [-1, 1]) { const t = mesh(boxGeo(0.0026, 0.0035, 0.108), fr, F.head, sx * 0.0715, 0.084, -0.046); t.rotation.y = -sx * 0.24; }
    }
    if (adult?.cap) {        // army cap (GDQP)
      const c = std(adult.cap, 0.8);
      mesh(geo('capTop', () => new THREE.LatheGeometry([[0.104, -0.035], [0.108, 0.0], [0.13, 0.034], [0.128, 0.046], [0.09, 0.056], [0, 0.058]].map(p => new THREE.Vector2(...p)), 30)), c, F.head, 0, 0.175, 0.012);
      const brim = mesh(geo('capBrim', () => new THREE.CylinderGeometry(0.118, 0.122, 0.008, 26, 1, false, Math.PI * 0.64, Math.PI * 0.72)), std(0x14161a, 0.35), F.head, 0, 0.142, -0.026); brim.rotation.x = -0.22;
      mesh(sphereGeo(0.014), std(0xd4a017, 0.3, { metalness: 0.6 }), F.head, 0, 0.19, -0.108);
      if (adult.capBand) mesh(geo('capBand', () => new THREE.CylinderGeometry(0.1095, 0.1065, 0.03, 30, 1, true)), std(adult.capBand, 0.7), F.head, 0, 0.158, 0.012);
    }
    if (adult?.helmet) {      // pith helmet of the traffic police
      const h = mesh(geo('pith', () => new THREE.LatheGeometry([[0.112, 0.004], [0.166, -0.016], [0.17, -0.008], [0.124, 0.022], [0.121, 0.06], [0.104, 0.098], [0.066, 0.124], [0.016, 0.133], [0, 0.133]].map(p => new THREE.Vector2(...p)), 30)), std(adult.helmet, 0.75), F.head, 0, 0.15, 0.008); h.rotation.x = 0.06; h.scale.z = 1.1;
      mesh(geo('pithBand', () => new THREE.CylinderGeometry(0.1235, 0.1255, 0.016, 30, 1, true)), std(0xc9b182, 0.8), h, 0, 0.032, 0); mesh(sphereGeo(0.015), std(0xd4a017, 0.3, { metalness: 0.6 }), F.head, 0, 0.205, -0.126);
    }
    if (adult) this.root.scale.setScalar(adult.scale || 1.07);

    if (noel) this.dressNoel(noel, skin);
    else if (NOEL && !adult?.cap && !adult?.helmet) this.setHat('#c62828');   // everybody wears a Santa hat at Christmas
    if (showLabel) { this.label = labelSprite(name, color); this.label.position.y = 1.9; this.root.add(this.label); }
    this.emote = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false }));
    this.emote.visible = false; this.emote.position.y = 2.25; this.root.add(this.emote);
    this.emoteT = 0; this.emoteKey = null; this.figure = new Figure(this, this.faces[0]); this.tick = h % 6; this.late = this.way = 0;
    this.chat = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false, depthTest: false, toneMapped: false, fog: false }));
    this.chat.visible = false; this.chat.renderOrder = 10; this.root.add(this.chat); this.chatT = 0;

    this.phase = 0; this.speed = 0; this.sitting = false; this.seatY = 0;
    this.air = false; this.holding = null; this.dribble = 0; this.shootT = 0;
    this.tray = null; this.trayKey = ''; this.eating = false; this.eatPhase = 0;
    this.target = new THREE.Vector3(); this.targetRy = 0; this.ry = 0;
    this.hasTarget = false;
  }

  /** Part of the body (body.js) on the dummy: skinned (no parent) or fixed to one joint. */
  add(part, m, parent = this.form.root) { const o = mesh(NOTHING, m, parent); o.userData.part = part; return o; }
  /** Something about the clothes has changed: they are sewn again before the next picture (or, for people close by, as soon as that is done). */
  restyle() { if (this.figure) this.figure.stale = true; }
  /** Geometry made in standing-pose space, fixed to a joint that stands at height y0. */
  rigid(g, m, parent, y0) { const o = mesh(g, m, parent, 0, -y0, 0); o.userData.lift = true; return o; }
  /** Front of the clothes at (x, y) in spine space. */
  front(x, y) { return B.frontZ(this.wear, x, y + SPINE_Y); }
  strip(key, pts, width, m, lift = 0.003) { return this.rigid(B.stripGeometry(key + JSON.stringify(this.so) + width, this.wear, pts, width, lift), m, this.form.spine, SPINE_Y); }
  placket(shirt) {
    this.strip('placket', [[0, 1.305], [0, 0.912]], 0.026, shirt, 0.0018).userData.trim = true;
    for (const y of [0.42, 0.34, 0.26, 0.18, 0.1]) { const b = mesh(sphereGeo(0.0052), std(0xe4e4e0, 0.3), this.form.spine, 0, y, this.front(0, y) - 0.002); b.scale.z = 0.5; }
  }
  /** Name tag, bubbles and food (d = distance from the camera, k = quality): drawn only as far as they are of use, and growing with the distance so that they stay readable. */
  tags(d, k) {
    const L = this.label, friend = !this.adult, talk = d < DIST.talk, big = Math.max(1, d / 5); let top = 2.03;
    if (L) { L.visible = d < (friend ? DIST.friend : DIST.tag * k) * (L.visible ? 1.05 : 1); const s = Math.max(1, Math.min(friend ? 12 : 4, d / 6)); L.scale.set(s, s * 0.25, 1); L.position.y = 1.775 + s * 0.125; if (L.visible) top = 1.78 + s * 0.25; }
    this.big = big; this.chat.visible = talk && this.chatT > 0; if (this.chat.visible) { const w = 1.7 * big, h = w * this.chatH; this.chat.scale.set(w, h, 1); this.chat.position.y = top + 0.09 + h / 2; }
    this.emote.visible = talk && this.emoteT > 0; this.emote.position.y = top + 0.01 + 0.21 * big;
    if (this.micIcon) { this.micIcon.visible = this.mic && talk; this.micIcon.scale.set(0.26 * big, 0.26 * big, 1); this.micIcon.position.y = top - 0.04 + 0.13 * big; }
    if (this.tray) { const c = this.tray.children, all = d < DIST.food * k; this.tray.visible = d < (this.handFood ? DIST.mid : DIST.tray) * k; if (c.length && c[c.length - 1].visible !== all) for (let i = 3; i < c.length; i++) c[i].visible = all; }      // (from afar the bare tray: its board and two rims)
  }

  /** Teacher clothes: áo dài panels, tie, lanyard + staff card, sports stripes, whistle, rank patches. */
  dressAdult(a, shirt) {
    if (a.aodai) {
      this.add(B.skirtPart({ panel: true }), mat('aodai' + a.aodai, () => new THREE.MeshStandardMaterial({ color: a.aodai, roughness: 0.55, side: THREE.DoubleSide }))).userData.lift = true;
      mesh(geo('aoNeck', () => new THREE.CylinderGeometry(0.0515, 0.058, 0.05, 26, 1, true)), mat('aodai' + a.aodai), this.form.spine, 0, 0.5, 0.012);   // high collar
      if (a.pattern) for (let i = 0; i < 9; i++) { const x = -0.06 + ((i * 5) % 7) * 0.02, y = 0.4 - i * 0.045, f = mesh(sphereGeo(0.011), std(a.pattern, 0.5), this.form.spine, x, y, this.front(x, y) - 0.001); f.scale.z = 0.25; f.userData.lift = true; }
    } else if (!a.noel?.coat) {
      if (!a.track) this.placket(shirt);
      if (a.tie) { const m = std(a.tie, 0.6); this.strip('tie', [[0, 1.302, 0.75], [0, 1.275, 0.55], [0, 1.0, 1], [0, 0.95, 0.15]], 0.06, m, 0.007); const k = mesh(sphereGeo(0.016), m, this.form.spine, 0, 0.465, this.front(0, 0.45) - 0.008); k.scale.set(1, 1, 0.6); }
      if (a.track) { const w = std(0xffffff, 0.6); for (const s of [-1, 1]) this.strip('track' + s, [[s * 0.075, 1.27], [s * 0.1, 0.9]], 0.016, w); this.strip('zip', [[0, 1.31], [0, 0.885]], 0.008, std(0xc9ced4, 0.3, { metalness: 0.7 }), 0.003); mesh(geo('tCollar', () => new THREE.CylinderGeometry(0.056, 0.064, 0.05, 26, 1, true)), mat('tc' + a.shirt, () => new THREE.MeshStandardMaterial({ color: a.shirt, roughness: 0.8, side: THREE.DoubleSide })), this.form.spine, 0, 0.49, 0.013); }
      if (a.rank) for (const sx of [-1, 1]) { const r = mesh(boxGeo(0.085, 0.006, 0.042), std(a.rank, 0.4), this.form.spine, sx * 0.118, 0.462, 0.008); r.rotation.z = -sx * 0.42; mesh(boxGeo(0.02, 0.007, 0.012), std(0xf2c94c, 0.3), r, 0, 0.002, 0); }
    }
    if (a.apron) {
      const m = mat('apron' + a.apron, () => new THREE.MeshStandardMaterial({ color: a.apron, roughness: 0.85, side: THREE.DoubleSide }));
      this.strip('bib', [[0, 1.2, 0.62], [0, 1.0, 0.8], [0, 0.93, 1], [0, 0.6, 1.02]], 0.27, m, 0.012);
      this.rigid(B.bandGeometry('apronTie' + this.girl, this.wear, 0.945, 0.012, 0.006, { round: false }), m, this.form.spine, SPINE_Y);
      for (const s of [-1, 1]) this.strip('bibS' + s, [[s * 0.05, 1.3], [s * 0.076, 1.19]], 0.014, m, 0.004);
    }
    if (a.vest) {      // reflective straps with the letters of the traffic police
      const v = std(0xdff02a, 0.5), g = std(0xe9ece8, 0.3); for (const s of [-1, 1]) this.strip('vest' + s, [[s * 0.078, 1.31, 0.8], [s * 0.088, 1.16, 1], [s * 0.088, 0.93, 1]], 0.062, v, 0.009);
      this.rigid(B.bandGeometry('vestB' + this.girl, this.wear, 0.965, 0.03, 0.009, { round: false }), v, this.form.spine, SPINE_Y); this.rigid(B.bandGeometry('vestG' + this.girl, this.wear, 0.965, 0.011, 0.0115, { round: false }), g, this.form.spine, SPINE_Y);
      // the letters are cut out as strokes (a figure is sewn into one mesh that knows colours only, no pictures): [x0, y0, x1, y1] in a field of 5 × 6
      const letters = () => { const S = { C: [[0, 0, 5, 1], [0, 5, 5, 6], [0, 0, 1.2, 6]], S: [[0, 0, 5, 1], [0, 2.5, 5, 3.5], [0, 5, 5, 6], [0, 3, 1.2, 6], [3.8, 0, 5, 3]], G: [[0, 0, 5, 1], [0, 5, 5, 6], [0, 0, 1.2, 6], [3.8, 0, 5, 3], [2.6, 2.2, 5, 3.1]], T: [[0, 5, 5, 6], [1.9, 0, 3.1, 6]] }, p = [], n = [], u = [], ix = [], k = 0.0064;
        [...'CSGT'].forEach((c, i) => { for (const [a, b, d, e] of S[c]) { const o = p.length / 3, y = 0.05 - i * 0.047; for (const [x, z] of [[a, b], [d, b], [d, e], [a, e]]) { p.push((2.5 - x) * k, y + z * k, 0); n.push(0, 0, -1); u.push(0, 0); } ix.push(o, o + 1, o + 2, o, o + 2, o + 3); } });
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(ix); return g; }, t = std(0xc4211b, 0.6);
      for (const s of [-1, 1]) { const x = s * 0.088, y0 = 1.02 - SPINE_Y, y1 = 1.2 - SPINE_Y, z0 = this.front(x, y0), z1 = this.front(x, y1), o = mesh(geo('vestL', letters), t, this.form.spine, x, (y0 + y1) / 2, Math.min((z0 + z1) / 2, this.front(x, (y0 + y1) / 2)) - 0.014); o.rotation.x = Math.atan2(z1 - z0, y1 - y0); }
    }
    if (a.whistle) {
      for (const s of [-1, 1]) this.strip('cord' + s, [[s * 0.05, 1.3], [s * 0.004, 1.17]], 0.006, std(0x1565c0, 0.5), 0.005);
      mesh(capsuleGeo(0.009, 0.026), std(0xc0c4c8, 0.2, { metalness: 0.8 }), this.form.spine, 0, 0.318, this.front(0, 0.318) - 0.01).rotation.z = Math.PI / 2;
    } else if (a.lanyard !== false) {
      for (const s of [-1, 1]) this.strip('lan' + s, [[s * 0.052, 1.3], [s * 0.005, 1.09]], 0.011, std(0xc62828, 0.6), 0.008);
      const z = this.front(0, 0.2) - 0.012, S = this.form.spine;
      mesh(boxGeo(0.055, 0.078, 0.003), std(0xffffff, 0.4), S, 0, 0.21, z); mesh(boxGeo(0.055, 0.016, 0.0036), std(0x1d4fbf, 0.4), S, 0, 0.241, z); mesh(boxGeo(0.02, 0.026, 0.0036), std(0xd9b38c, 0.5), S, -0.012, 0.21, z);
    }
  }

  /** Hat: a colour (Santa hat), 'antlers', or 'none'. */
  setHat(hat) {
    if (hat === this.hat) return; this.hat = hat; this.restyle();
    this.hatGroup?.removeFromParent();
    this.hatGroup = null; if (!hat || hat === 'none') return;
    const g = this.hatGroup = new THREE.Group(); this.form.head.add(g);
    const [kind, col] = String(hat).split(':');
    if (kind === 'cap') {          // baseball cap
      const c = std(new THREE.Color(col).getHex(), 0.8);
      mesh(geo('bcapTop', () => new THREE.SphereGeometry(0.128, 26, 12, 0, Math.PI * 2, 0, Math.PI / 2)), c, g, 0, 0.128, 0.012).scale.set(1, 0.98, 1.06);
      const brim = mesh(geo('bcapBrim', () => new THREE.CylinderGeometry(0.112, 0.112, 0.007, 26, 1, false, Math.PI * 0.62, Math.PI * 0.76).scale(1, 1, 1.2)), c, g, 0, 0.138, -0.07); brim.rotation.x = -0.14;
      mesh(sphereGeo(0.011), c, g, 0, 0.254, 0.012); return;
    }
    if (kind === 'beanie') {       // knitted hat with a pompom
      const c = std(new THREE.Color(col).getHex(), 1);
      mesh(geo('beanieTop', () => new THREE.SphereGeometry(0.13, 26, 12, 0, Math.PI * 2, 0, Math.PI / 2)), c, g, 0, 0.118, 0.012).scale.set(1, 1.2, 1.06);
      const band = mesh(geo('beanieBand', () => new THREE.TorusGeometry(0.126, 0.019, 10, 30)), c, g, 0, 0.128, 0.012); band.rotation.x = Math.PI / 2; band.scale.y = 1.06;
      mesh(sphereGeo(0.032), std(0xf8f6f0, 1), g, 0, 0.292, 0.012); return;
    }
    if (kind === 'nonla') {        // conical palm-leaf hat
      mesh(geo('nonla', () => new THREE.ConeGeometry(0.235, 0.15, 36, 1, true)), std(0xe6d3a3, 0.9, { side: THREE.DoubleSide }), g, 0, 0.232, 0.012);
      const strap = mesh(geo('nonlaStrap', () => new THREE.TorusGeometry(0.105, 0.003, 6, 30, Math.PI)), std(0x8a5a8c, 0.8), g, 0, 0.165, 0.0); strap.rotation.z = Math.PI; strap.scale.y = 2.4; return;
    }
    if (hat !== 'antlers') { const k = noelHat(new THREE.Color(hat).getHex(), 0.93); k.scale.x *= 0.88; k.scale.z *= 1.03; k.position.set(0, 0.072, 0.014); k.rotation.x = 0.12; g.add(k); return; }
    const brown = std(0x6b4423, 0.8); mesh(geo('antBand', () => new THREE.TorusGeometry(0.108, 0.007, 8, 28, Math.PI)), std(0xc62828, 0.6), g, 0, 0.105, 0.012);
    for (const s of [-1, 1]) {
      const a = new THREE.Group(); a.position.set(s * 0.055, 0.2, 0.012); a.rotation.z = -s * 0.35; g.add(a);
      const limb = (r0, r1, len, x, y, rz) => { const m = mesh(geo(`ant${r0}${len}`, () => new THREE.CylinderGeometry(r1, r0, len, 10).translate(0, len / 2, 0)), brown, a, x, y, 0); m.rotation.z = rz; m.userData.far = 0.005; mesh(sphereGeo(r1), brown, m, 0, len, 0); };
      limb(0.011, 0.007, 0.17, 0, 0, 0); limb(0.008, 0.005, 0.08, 0, 0.06, -s * 0.9); limb(0.007, 0.0045, 0.07, 0, 0.11, s * 0.8);
    }
    mesh(sphereGeo(0.015), std(0xd62828, 0.35), g, 0, 0.05, -0.112);   // red nose
  }
  /** Glasses from the clothes shop: 'round' (thin metal frames), 'sun' (dark lenses) or 'none'. */
  setGlasses(kind) {
    if (kind === (this.glasses || 'none')) return; this.glasses = kind; this.restyle();
    this.glassGroup?.removeFromParent();
    this.glassGroup = null; if (kind !== 'round' && kind !== 'sun') return;
    const g = this.glassGroup = new THREE.Group(), sun = kind === 'sun', fr = std(sun ? 0x111214 : 0x2b2b2b, 0.3, { metalness: 0.6 }); this.form.head.add(g);
    const lens = sun ? std(0x0c0d10, 0.15, { transparent: true, opacity: 0.9, side: THREE.DoubleSide }) : std(0xdfefff, 0.05, { transparent: true, opacity: 0.16, side: THREE.DoubleSide });
    for (const sx of [-0.033, 0.033]) { const r = mesh(geo('lens', () => new THREE.TorusGeometry(0.0215, 0.0014, 8, 30)), fr, g, sx, 0.078, -0.103); r.scale.y = 0.84; r.rotation.y = -sx * 5; if (sun) r.scale.multiplyScalar(1.12); const l = mesh(geo('lensG', () => new THREE.CircleGeometry(0.021, 24)), lens, g, sx, 0.078, -0.103); l.scale.y = 0.84; if (sun) l.scale.multiplyScalar(1.12); }
    mesh(boxGeo(0.02, 0.0028, 0.0028), fr, g, 0, 0.083, -0.107);
    for (const sx of [-1, 1]) { const t = mesh(boxGeo(0.0026, 0.0035, 0.108), fr, g, sx * 0.0715, 0.084, -0.046); t.rotation.y = -sx * 0.24; }
  }
  /** Shoes from the clothes shop (a key of SHOES) or 'default'. */
  setShoes(id) {
    if (!this.shoeMeshes || id === (this.shoes || 'default')) return; this.shoes = id; this.restyle();
    const part = SHOES[id] ? B.shoePart(...SHOES[id]) : this.shoeDefault, m = this.shoeMeshes[0].material;
    for (const o of this.shoeMeshes) o.removeFromParent();
    this.shoeMeshes = this.form.legs.map(l => this.add(part, m, l.ankle));
  }
  /** Knitted scarf in any colour (null = take it off). */
  setScarf(hex) {
    if (hex === this.scarf) return; this.scarf = hex; this.restyle();
    this.scarfGroup?.removeFromParent();
    this.scarfGroup = null; if (!hex) return;
    const g = this.scarfGroup = new THREE.Group(), m = std(new THREE.Color(hex).getHex(), 1), fur = std(0xf8f6f0, 1); this.form.spine.add(g);
    const ring = geo('scarf', () => { const t = new THREE.TorusGeometry(0.066, 0.027, 14, 60), p = t.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getY(i), p.getX(i)), r = Math.hypot(p.getX(i), p.getY(i)), q = r + 0.002 * Math.sin(a * 46 + p.getZ(i) * 160) + 0.005 * Math.sin(a * 3 + 1); p.setXYZ(i, Math.cos(a) * q, Math.sin(a) * q, p.getZ(i) * 1.25 + 0.006 * Math.sin(a * 2)); } t.computeVertexNormals(); return t; });
    const o = mesh(ring, m, g, 0, 0.485, 0.008); o.rotation.x = Math.PI / 2 - 0.12;
    const key = JSON.stringify(this.so), end = mesh(B.stripGeometry('scarfEnd' + key, this.wear, [[0.035, 1.3, 1], [0.045, 1.14, 1.05], [0.05, 1.02, 1.1]], 0.062, 0.016), m, g, 0, -SPINE_Y, 0); end.userData.lift = true;
    for (let i = 0; i < 3; i++) mesh(B.stripGeometry('scarfBar' + i + key, this.wear, [[0.049, 1.1 - i * 0.026, 1], [0.0495, 1.09 - i * 0.026, 1]], 0.066, 0.0175), fur, g, 0, -SPINE_Y, 0).userData.lift = true;
  }

  /** Christmas clothes: hat or antlers, scarf, coat with white fur trim; santa = belly, beard, boots. */
  dressNoel(n) {
    const fur = std(0xf8f6f0, 1), dark = std(0x17181b, 0.5), gold = std(0xe3b341, 0.3, { metalness: 0.7 }), key = JSON.stringify(this.so);
    this.setHat(n.antlers ? 'antlers' : n.hat ? '#' + new THREE.Color(n.hat).getHexString() : 'none');
    if (n.scarf) this.setScarf('#' + new THREE.Color(n.scarf).getHexString());
    if (n.coat) {
      this.add(B.hemPart(key, () => B.bandGeometry('hem' + key, this.cloth, 0.705, 0.024, 0.017), this.so), fur);
      this.strip('trim', [[0, 1.3], [0, 1.0], [0, 0.86], [0, 0.72]], 0.05, fur, 0.016);
      for (const a of this.form.arms) { const c = mesh(geo('cuff', () => new THREE.TorusGeometry(0.04, 0.0155, 10, 26)), fur, a.elbow, 0, -FORE + 0.008, 0); c.rotation.x = Math.PI / 2; c.scale.z = 1.5; }
      this.rigid(B.bandGeometry('nbelt' + key, this.cloth, n.santa ? 0.915 : 0.9, n.santa ? 0.027 : 0.02, 0.008, { round: false, zc: n.santa ? -0.02 : 0 }), dark, this.form.spine, SPINE_Y);
      const y = (n.santa ? 0.915 : 0.9) - SPINE_Y, b = mesh(boxGeo(n.santa ? 0.085 : 0.055, n.santa ? 0.068 : 0.048, 0.012), gold, this.form.spine, 0, y, this.front(0, y) - 0.014); mesh(boxGeo(n.santa ? 0.05 : 0.03, n.santa ? 0.036 : 0.026, 0.013), dark, b, 0, 0, -0.001);
    }
    if (n.santa) {
      this.add(B.beardPart(), fur, this.form.head);
      for (const l of this.form.legs) { mesh(geo('boot', () => new THREE.CylinderGeometry(0.072, 0.06, 0.21, 24, 1, true)), mat('boot', () => new THREE.MeshStandardMaterial({ color: 0x17181b, roughness: 0.42, side: THREE.DoubleSide })), l.knee, 0, -SHIN + 0.075, 0.005); const c = mesh(geo('bootFur', () => new THREE.TorusGeometry(0.07, 0.018, 10, 24)), fur, l.knee, 0, -SHIN + 0.18, 0.005); c.rotation.x = Math.PI / 2; }
    }
  }

  setName(name) {
    if (this.label) { this.root.remove(this.label); this.label.material.map.dispose(); }
    this.label = labelSprite(name, this.color); this.label.position.y = 1.9; this.root.add(this.label);
  }

  /** Show a chat message above the head for a few seconds. */
  showChat(text) {
    const clean = String(text).replace(/\$+/g, '').trim(); if (!clean) return;
    const { tex, aspect } = chatTexture(clean);
    this.chat.material.map?.dispose(); this.chat.material.map = tex; this.chat.material.needsUpdate = true;
    const w = 1.7; this.chat.scale.set(w, w * aspect, 1); this.chatH = aspect;
    this.chat.position.y = 2.12 + w * aspect / 2;
    this.chat.visible = true; this.chatT = Math.min(10, 5 + clean.length / 15);
    if (this.emote.visible) this.emoteT = Math.min(this.emoteT, 0.3);
  }
  /** Riding a bicycle: a bike under the avatar + pedalling pose (see animate). */
  setBike(on, kind = '') {
    kind = on ? kind || 'bike' : '';
    if (kind === (this.vehKind || '')) return;
    if (this.bikeMesh) { this.root.remove(this.bikeMesh); this.bikeMesh = null; this.wheelie = 0; }
    this.vehKind = kind; this.veh = null; if (!kind) return;
    if (kind === 'bike') { const b = bicycle(this.color); this.bikeMesh = b.g; this.bikeWheels = b.wheels; this.bikeCrank = b.crank; this.root.add(b.g); return; }
    // a motorbike or car of the player's own (see traffic.js): the avatar is the rider / driver
    const v = makeVehicle(kind); this.veh = v; this.bikeMesh = v.g; this.bikeWheels = v.wheels; this.bikeCrank = null;
    if (v.car) v.g.position.set(...v.off);
    this.root.add(v.g);
  }

  /** Hair styles: short, pony, buzz, bob, bun, long, spiky. */
  buildHair() {
    this.hairMesh?.removeFromParent(); const f = B.hairField(this.look.hair), y0 = SPINE_Y + B.HEAD_Y; this.covers.hair = ['h' + this.look.hair, (x, y, z) => f(x, y - y0, z), 0.002];
    this.hairMesh = this.add(B.hairPart(this.look.hair), this.hairMat, this.form.head); this.hairMesh.userData.under = ['head']; this.restyle();
  }
  /** Apply a look {hair, hairColor, pack} (barber shop / stationery shop). */
  setLook(look) {
    if (!look) return;
    const prev = this.look; this.look = { ...prev, ...look };
    if (look.hairColor) this.hairMat.color.set(look.hairColor);
    if (look.pack) { this.packMat.color.set(look.pack); }
    if (look.hat && (NOEL || !look.hat.startsWith('#'))) this.setHat(look.hat);
    if (look.shirt && this.shirtMat) this.shirtMat.color.set(look.shirt);
    if (look.pants && this.pantsMat) this.pantsMat.color.set(look.pants);
    if (look.shoes) this.setShoes(look.shoes);
    if (look.glasses) this.setGlasses(look.glasses);
    if (look.scarf !== undefined) this.setScarf(look.scarf === 'none' ? null : look.scarf);
    if (look.hair && look.hair !== prev.hair) this.buildHair();
    this.restyle();
  }

  /** Small microphone icon above the name tag while this player's mic is on. */
  setMic(on) {
    on = this.mic = !!on;
    if (!this.micIcon) {
      if (!on) return;
      this.micIcon = new THREE.Sprite(new THREE.SpriteMaterial({ map: emoteTexture('mic'), transparent: true, depthWrite: false }));
      this.micIcon.scale.set(0.26, 0.26, 1); this.micIcon.position.set(0, 2.12, 0); this.root.add(this.micIcon);
    }
    this.micIcon.visible = on;
  }

  showEmote(key) {
    this.emote.material.map = emoteTexture(key); this.emote.material.needsUpdate = true;
    this.emote.visible = true; this.emoteT = 2.6; this.emoteKey = key;
  }

  /** Canteen tray in the hands (list of food ids), or null. Rebuilt only when the contents change. */
  setTray(items, hand = false) {
    hand = hand && !!items?.length; this.handFood = hand;
    const key = (hand ? 'h:' : '') + (items ? items.join(',') : '');
    if (key === this.trayKey && (!!this.tray === !!items)) return;
    this.trayKey = key;
    if (this.tray) { this.root.remove(this.tray); this.tray = null; }
    if (items && hand) { this.tray = new THREE.Group(); for (const id of items) this.tray.add(buildHeld(id)); this.root.add(this.tray); }
    else if (items) { this.tray = buildTray(items); this.root.add(this.tray); }
    this.tray?.traverse((o) => { o.castShadow = false; });      // (one mesh per person throws the shadow)
    if (items && !hand && !this.holding) this.holding = 'tray';
    if ((!items || hand) && this.holding === 'tray') this.holding = null;
  }
  /** Short "release" animation after a throw / shot. */
  shoot(one = false) { this.shootT = 0.45; this.shootOne = one; }

  /** Network target. */
  setState(x, y, z, ry, sit, seats, air = 0) {
    if (Math.hypot(x - this.target.x, z - this.target.z) > 40) this.jump = true;
    this.target.set(x, y, z); this.targetRy = ry;
    const seat = sit >= 0 ? seats[sit] : null;
    this.ground = sit === -2;      // sitting on the ground, anywhere
    this.sitting = !!seat || this.ground; this.seatY = seat ? seat.seatY : this.ground ? y + 0.08 : 0;
    this.air = !!air;
    if (!this.hasTarget) { this.root.position.copy(this.target); this.ry = ry; this.hasTarget = true; }
  }

  /** Smooth toward network target (remote players). */
  updateRemote(dt) {
    const p = this.root.position, x0 = p.x, y0 = p.y, z0 = p.z;
    if (this.jump || p.distanceTo(this.target) > 40) { p.copy(this.target); this.jump = false; }
    else p.lerp(this.target, 1 - Math.exp(-dt * 12));
    let d = this.targetRy - this.ry; d = Math.atan2(Math.sin(d), Math.cos(d));
    this.ry += d * (1 - Math.exp(-dt * 12));
    this.root.rotation.y = this.ry; this.slant(dt, x0, y0, z0, this.ry);
    const v = Math.hypot(p.x - x0, p.z - z0) / Math.max(dt, 1e-3);
    this.animate(dt, v);
  }

  /** On wheels the whole thing tips with the slope of the street (humped bridge); x0, y0, z0 = where it was a moment ago. */
  slant(dt, x0, y0, z0, yaw) {
    if (!this.bikeMesh) { if (this.tip || this.tipTo) this.root.rotation.x = this.tip = this.tipTo = 0; return; }
    const p = this.root.position, f = -(p.x - x0) * Math.sin(yaw) - (p.z - z0) * Math.cos(yaw); if (Math.abs(f) > 0.5 * dt && dt > 0) this.tipTo = Math.max(-0.14, Math.min(0.14, Math.atan2((p.y - y0) * Math.sign(f), Math.abs(f))));
    this.tip = (this.tip || 0) + ((this.tipTo || 0) - (this.tip || 0)) * Math.min(1, dt * 7); this.root.rotation.order = 'YXZ'; this.root.rotation.x = this.tip;
  }

  /** Drive directly from local player state. */
  updateLocal(dt, pos, yaw, moving, seat, air = false) {
    this.sitting = !!seat; this.ground = !!seat?.ground; this.seatY = seat ? seat.seatY : 0; this.air = air;
    const { x: x0, y: y0, z: z0 } = this.root.position; this.own = true;
    this.root.position.copy(pos);
    this.root.rotation.y = yaw; this.slant(dt, x0, y0, z0, yaw);
    const v = moving ? Math.hypot(pos.x - x0, pos.z - z0) / Math.max(dt, 1e-3) : 0;
    this.animate(dt, v);
  }

  /** Is the ball currently being bounced (dribbling a basketball while moving)? */
  get dribbling() { return this.holding === 'basket' && this.speed > 0.6 && !this.air && !this.sitting; }

  /** World position of a held ball for this avatar (held at the chest, or bouncing beside the right hand). */
  holdPoint(out) {
    let lx = 0, ly = 0.98, lz = -0.36;
    if (this.dribbling) { lx = 0.24; lz = -0.34; ly = 0.13 + 0.74 * Math.abs(Math.cos(this.dribble)); }
    else if (this.air) ly = 1.25;
    const yaw = this.root.rotation.y, c = Math.cos(yaw), s = Math.sin(yaw), p = this.root.position;
    return out.set(p.x + lx * c + lz * s, p.y + ly, p.z - lx * s + lz * c);
  }

  animate(dt, speed) {
    // further away the joints move in fewer, longer steps (a ball in the hands needs every one); out of sight only the bubbles run out
    const rate = this.holding ? 1 : this.figure.rate, skin = this.figure.mesh; this.late += dt; this.way += speed * dt; if (++this.tick % (rate || 30)) return; dt = this.late; if (dt) speed = this.way / dt; this.late = this.way = 0;      // (the mean speed since the last step: people from the network come in little pushes, and every second frame would only see the strong or the weak ones)
    if (!rate) { this.chatT -= dt; this.emoteT -= dt; return; } this.skeleton.moved = true;
    this.blinkT -= dt; if (this.blinkT < 0) { this.blinkT = 2.2 + Math.random() * 3.5; if (!this.figure.level) skin.material = this.faces[1]; } else if (skin.material === this.faces[1]) { this.shutT = (this.shutT || 0) + dt; if (this.shutT > 0.12) { this.shutT = 0; skin.material = this.faces[0]; } }
    this.speed += (speed - this.speed) * Math.min(1, dt * 8);
    const s = this.speed;
    const [L, R] = this.arms;
    this.head.rotation.set(0, 0, 0);
    for (const a of this.arms) a.elbow.rotation.set(0, 0, 0);
    for (const l of this.legs) { l.ankle.rotation.set(0, 0, 0); l.knee.rotation.set(0, 0, 0); }
    this.spine.rotation.set(0, 0, 0); this.hips.rotation.set(0, 0, 0); this.hips.position.x = this.hips.position.z = 0; this.idleT = (this.idleT ?? Math.random() * 50) + dt;
    if (this.wasAir && !this.air && !this.sitting) this.landT = 0.3; this.wasAir = this.air;

    if (this.bikeMesh && this.veh) {
      const v = this.veh;
      for (const w of this.bikeWheels) w.rotation.x -= (s * dt) / v.r;
      if (v.car) {      // at the wheel
        this.hips.position.y = v.seat + 0.07; this.spine.rotation.x = v.recline ?? 0.08; this.head.rotation.x = -(v.recline ?? 0) * 0.8;
        for (const l of this.legs) { l.thigh.rotation.set(1.5, 0, 0); l.knee.rotation.x = -1.0; }
        for (const a of this.arms) { a.sh.rotation.set(0.85, 0, a.side * 0.05); a.elbow.rotation.x = 0.45; }
      } else {          // on the scooter: feet on the floorboard, hands on the bars
        if (v.sport) {   // tucked in over the tank, feet on the rear pegs
          this.spine.rotation.x = -0.55; this.head.rotation.x = 0.42;
          for (const l of this.legs) { l.thigh.rotation.set(1.0, 0, -0.16 * (l === this.legs[0] ? -1 : 1)); l.knee.rotation.x = -1.75; }
          for (const a of this.arms) { a.sh.rotation.set(1.02, 0, a.side * 0.16); a.elbow.rotation.x = 0.3; }
        } else {
          this.spine.rotation.x = -0.1; this.head.rotation.x = 0.05;
          for (const l of this.legs) { l.thigh.rotation.set(1.2, 0, 0); l.knee.rotation.x = -1.28; }
          for (const a of this.arms) { a.sh.rotation.set(0.72, 0, a.side * 0.12); a.elbow.rotation.x = 0.42; }
        }
        this.wheelie = (this.wheelie || 0) + ((this.wheelieOn ? 0.6 + Math.sin(this.idleT * 5) * 0.04 : 0) - (this.wheelie || 0)) * Math.min(1, dt * 6);
        const a = this.wheelie, sa = Math.sin(a), ca = Math.cos(a), R0 = v.rear ?? 0.6, hy = v.hipY ?? 0.88, hz = v.hipZ ?? 0.2;
        this.bikeMesh.rotation.x = a; this.bikeMesh.position.set(0, R0 * sa, R0 - R0 * ca);
        this.hips.rotation.x = a; this.hips.position.y = hy * ca + (R0 - hz) * sa; this.hips.position.z = R0 + hy * sa - (R0 - hz) * ca;
        this.head.rotation.x -= a * 0.7;
      }
    } else if (this.bikeMesh) {
      // pedalling: seated on the saddle, hands on the bars, legs follow the crank
      this.pedal = (this.pedal || 0) + dt * s * 1.9;
      this.hips.position.y = 0.9;
      this.spine.rotation.x = -0.28; this.head.rotation.x = 0.2;
      for (const a of this.arms) { a.sh.rotation.set(0.98, 0, a.side * 0.1); a.elbow.rotation.x = 0.22; }
      this.legs.forEach((l, i) => {
        const ph = this.pedal + i * Math.PI;
        l.thigh.rotation.set(1.0 + Math.sin(ph) * 0.4, 0, 0);
        l.knee.rotation.x = -1.2 - Math.cos(ph) * 0.45;
        l.ankle.rotation.x = 0.25;
      });
      this.bikeCrank.rotation.x = -this.pedal;
      this.bikeWheels.forEach((w, i) => { w.rotation.x -= ((s * dt) / 0.33) * (i === 0 && this.wheelie > 0.1 ? 0.4 : 1); });
      // wheelie: bike and rider tip back together around the point where the rear tyre touches the ground
      this.wheelie = (this.wheelie || 0) + ((this.wheelieOn ? 0.72 + Math.sin(this.idleT * 5) * 0.05 : 0) - (this.wheelie || 0)) * Math.min(1, dt * 6);
      const a = this.wheelie, sa = Math.sin(a), ca = Math.cos(a), R0 = 0.52, hy = 0.9;
      this.bikeMesh.rotation.x = a; this.bikeMesh.position.set(0, R0 * sa, R0 - R0 * ca);
      this.hips.rotation.x = a; this.hips.position.y = hy * ca + R0 * sa; this.hips.position.z = R0 + hy * sa - R0 * ca;
      this.spine.rotation.x += a * 0.2; this.head.rotation.x -= a * 0.75;
    } else if (this.sitting) {
      this.hips.position.y = this.seatY - this.root.position.y + 0.07;
      for (const l of this.legs) { l.thigh.rotation.set(Math.PI / 2, 0, 0); l.knee.rotation.x = -Math.PI / 2; }
      for (const a of this.arms) { a.sh.rotation.set(0.5, 0, -a.side * 0.12); a.elbow.rotation.x = 0.95; }
      this.spine.rotation.x = -0.04;
      if (this.ground) {   // on the ground: cross-legged, or legs stretched out in a skirt
        this.legs.forEach((l, i) => {
          const sd = i ? 1 : -1;
          if (this.skirt) { l.thigh.rotation.set(1.5, 0, 0); l.knee.rotation.x = -0.08; }
          else { l.thigh.rotation.set(1.46 + i * 0.1, 0, sd * 0.88); l.knee.rotation.set(0, 0, -sd * (2.2 + i * 0.16)); }
        });
        this.spine.rotation.x = -0.1; for (const a of this.arms) { a.sh.rotation.set(0.55, 0, a.side * 0.1); a.elbow.rotation.x = 0.55; }
      }
      if (this.boat) {   // pedalling the swan / rowing
        this.pedal = (this.pedal || 0) + dt * Math.min(s, 4) * (this.boat === 'row' ? 1.15 : 2.1);
        const on = Math.min(1, s * 1.5);
        if (this.boat === 'pedal') {
          this.legs.forEach((l, i) => { const ph = this.pedal + i * Math.PI; l.thigh.rotation.set(1.62 + Math.sin(ph) * 0.2 * on, 0, 0); l.knee.rotation.x = -0.62 - Math.cos(ph) * 0.24 * on; l.ankle.rotation.x = -0.1; });
          for (const a of this.arms) { a.sh.rotation.set(0.45, 0, -a.side * 0.1); a.elbow.rotation.x = 0.6; }
        } else {
          const k = Math.cos(this.pedal) * on; this.spine.rotation.x = -0.12 - k * 0.22;
          for (const l of this.legs) { l.thigh.rotation.set(1.4, 0, 0); l.knee.rotation.x = -0.75; }
          for (const a of this.arms) { a.sh.rotation.set(0.75 + k * 0.35, 0, a.side * 0.12); a.elbow.rotation.x = 0.95 - k * 0.55; }
        }
      }
    } else if (this.air) {
      // jump: knees tucked, arms up for balance
      this.hips.position.y = HIP_Y;
      this.legs.forEach((l, i) => { l.thigh.rotation.set(0.55 + i * 0.25, 0, 0); l.knee.rotation.x = -1.0 - i * 0.2; l.ankle.rotation.x = 0.3; });
      for (const a of this.arms) { a.sh.rotation.set(0.6, 0, a.side * 0.55); a.elbow.rotation.x = 0.5; }
      this.spine.rotation.x = -0.08;
    } else {
      const moving = Math.min(1, s / 0.5), run = Math.min(1, Math.max(0, (s - 2.6) / 1.6)), amp = Math.min(1, s / 2.3) * (0.52 + run * 0.26), T = this.idleT;
      this.phase += dt * moving * (2.6 + s * 2.5);
      // legs: thigh swing, knee folding while the foot travels forward, foot rolling from heel to toe
      this.legs.forEach((l, i) => {
        const ph = this.phase + i * Math.PI, sn = Math.sin(ph), fold = (0.5 + 0.5 * Math.cos(ph + 0.45)) ** 2;
        const th = sn * amp + run * 0.12, kn = -(fold * amp * (1.75 + run * 0.9) + 0.06 * moving), foot = (sn > 0 ? 0.3 : 0.75) * sn * amp * (1 - fold * 0.5);
        l.thigh.rotation.set(th, 0, 0); l.knee.rotation.x = kn; l.ankle.rotation.x = Math.max(-0.55, Math.min(0.5, foot - th - kn)) * moving;
      });
      const sw = Math.sin(this.phase), idle = 1 - moving, shift = Math.sin(T * 0.45) * idle;
      // pelvis and shoulders turn against each other, the body sinks a little when both feet are down
      this.hips.rotation.set(0, sw * amp * 0.14, Math.cos(this.phase) * amp * 0.05 + shift * 0.022);
      this.hips.position.set(shift * 0.014, HIP_Y - amp * 0.022 + Math.cos(this.phase * 2) * amp * (0.026 + run * 0.02), 0);
      for (const l of this.legs) l.thigh.rotation.z = -this.hips.rotation.z;
      this.spine.rotation.set(-(amp * 0.05 + run * 0.16) + Math.sin(T * 1.7) * 0.012 * idle, -sw * amp * 0.3, -this.hips.rotation.z * 0.9);
      this.head.rotation.set(run * 0.12 + Math.sin(T * 0.6) * 0.03 * idle, sw * amp * 0.15 + (Math.sin(T * 0.31) * 0.22 + Math.sin(T * 0.83) * 0.08) * idle, 0);
      this.arms.forEach((m, i) => {
        const q = -Math.sin(this.phase + i * Math.PI);
        m.sh.rotation.set(q * amp * (0.75 + run * 0.35) + 0.04, 0, m.side * (0.1 + Math.sin(T * 1.7) * 0.012 * idle + run * 0.05));
        m.elbow.rotation.set(0.2 + amp * (0.22 + run * 1.25) + Math.max(0, q) * amp * 0.55, 0, 0);
      });
    }

    // tray: carried at the chest, or put down on the table in front when seated
    if (this.tray && !this.handFood) {
      if (this.ground) this.tray.position.set(0, this.seatY - this.root.position.y + 0.14, -0.34);
      else if (this.sitting) this.tray.position.set(0, this.seatY - this.root.position.y + 0.3, -0.42);
      else this.tray.position.set(0, 0.92 + (this.air ? 0.2 : 0), -0.33);
    }
    // ball handling overrides the arms
    if (this.holding && !this.sitting) {
      if (this.dribbling) {
        this.dribble += dt * (6.5 + s * 0.6);
        const up = Math.abs(Math.cos(this.dribble));          // 1 = ball at the hand, 0 = on the floor
        R.sh.rotation.set(0.35 + up * 0.25, 0, -0.12); R.elbow.rotation.x = 0.5 + up * 0.5;
      } else {
        this.dribble = 0;
        const lift = this.air ? 0.5 : 0;
        for (const a of this.arms) { a.sh.rotation.set(0.95 + lift, 0, -a.side * 0.3); a.elbow.rotation.x = 0.75; }
      }
    }
    if (this.tray && this.handFood && !this.bikeMesh) {   // a glass / some fruit in the hand: the arm goes up to the mouth while eating
      this.lift = (this.lift || 0) + ((this.eating ? 1 : 0) - (this.lift || 0)) * Math.min(1, dt * 7);
      const k = this.lift, two = this.tray.children.length > 1;
      R.sh.rotation.set(0.42 + k * 0.55, 0, -0.05 - k * 0.22); R.elbow.rotation.set(1.2 + k * 0.95, 0, -k * 0.2); this.head.rotation.x += k * 0.12;
      if (two) { L.sh.rotation.set(0.42, 0, 0.05); L.elbow.rotation.set(1.2, 0, 0); }
    } else if (this.tray && this.eating && !this.handFood) {
      this.eatPhase += dt * 2.2;
      const k = (Math.sin(this.eatPhase * Math.PI) + 1) / 2;      // 0 = at the tray, 1 = at the mouth
      R.sh.rotation.set(0.7 + k * 0.6, 0, 0.05); R.elbow.rotation.x = 1.0 + k * 1.3;
      this.head.rotation.x = -0.26 + k * 0.2;
    }
    if (this.shootT > 0) {
      this.shootT -= dt;
      const k = Math.min(1, this.shootT / 0.45);
      for (const a of this.shootOne ? [R] : this.arms) { a.sh.rotation.set(2.7 * k + 0.35 * (1 - k), 0, -a.side * 0.15); a.elbow.rotation.x = 0.25 + 0.5 * Math.sin(k * Math.PI); }
      this.spine.rotation.x -= 0.22 * Math.sin(k * Math.PI); if (this.shootOne) this.spine.rotation.y += 0.45 * (1 - k) - 0.2 * k;
    }

    if (this.chatT > 0) {
      this.chatT -= dt;
      this.chat.material.opacity = Math.min(1, this.chatT / 0.5);
      if (this.chatT <= 0) this.chat.visible = false;
    }
    // emotes (arm forward = positive x rotation)
    if (this.emoteT > 0) {
      this.emoteT -= dt;
      const t = 2.6 - this.emoteT;
      const pop = Math.min(1, t * 6);
      this.emote.scale.setScalar(0.42 * (this.big || 1) * (0.6 + 0.4 * pop) * (this.emoteT < 0.3 ? this.emoteT / 0.3 : 1));
      const side = this.sitting || !!this.bikeMesh, k = this.emoteKey;
      if (this.emoteT > 0.35) {   // (the last moments are the way back to the normal pose)
        if (k === 'wave') { R.sh.rotation.set(0.28, 0, 2.05 + Math.sin(t * 9) * 0.07); R.elbow.rotation.set(0.25, 0, 0.6 + Math.sin(t * 9 - 0.6) * 0.42); this.head.rotation.z = -0.07; this.spine.rotation.z += 0.04; }
        if (k === 'thumbs') { R.sh.rotation.set(0.85 + Math.sin(Math.min(1, t * 2) * Math.PI) * 0.2, 0, 0.06); R.elbow.rotation.set(0.85, 0, -0.1); this.head.rotation.x = Math.sin(t * 5) * 0.06; }
        if (k === 'clap') { const c = Math.sin(t * 15); for (const m of this.arms) { m.sh.rotation.set(0.72, 0, -m.side * 0.02); m.elbow.rotation.set(1.2, 0, -m.side * (0.5 + c * 0.2)); } this.head.rotation.x = 0.04 + c * 0.015; }
        if (k === 'party') { const c = Math.sin(t * 8); this.arms.forEach((m, i) => { m.sh.rotation.set(0.25, 0, m.side * (2.45 + Math.sin(t * 8 + i) * 0.22)); m.elbow.rotation.set(0.35, 0, m.side * (0.25 + c * 0.2)); }); if (!side) { const b = Math.abs(Math.sin(t * 8)); this.hips.position.y -= 0.05 * (1 - b); for (const l of this.legs) { l.thigh.rotation.x += 0.32 * (1 - b); l.knee.rotation.x -= 0.64 * (1 - b); l.ankle.rotation.x += 0.32 * (1 - b); } this.spine.rotation.z += Math.sin(t * 4) * 0.07; } }
        if (k === 'think') { R.sh.rotation.set(0.72, 0, -0.2); R.elbow.rotation.set(2.15, 0, -0.38); L.sh.rotation.set(0.5, 0, 0.12); L.elbow.rotation.set(1.35, 0, 0.85); this.head.rotation.set(-0.06 + Math.sin(t * 1.6) * 0.03, 0.14, 0.1); }
        if (k === 'question') { const c = Math.min(1, t * 3) * (1 + Math.sin(t * 3) * 0.08); for (const m of this.arms) { m.sh.rotation.set(0.3 * c, 0, m.side * 0.34 * c); m.elbow.rotation.set(1.15 * c, 0, m.side * 0.75 * c); } this.head.rotation.z = Math.sin(t * 2.2) * 0.14; }
      }
      if (this.emoteT <= 0) this.emote.visible = false;
    }
    if (this.landT > 0 && !this.bikeMesh) {   // knees give way when landing from a jump
      this.landT -= dt; const k = Math.sin((Math.max(0, this.landT) / 0.3) * Math.PI) * 0.5;
      this.hips.position.y -= k * 0.16; this.spine.rotation.x -= k * 0.35; for (const l of this.legs) { l.thigh.rotation.x += k * 0.95; l.knee.rotation.x -= k * 1.7; l.ankle.rotation.x += k * 0.7; }
    }
    this.ease(dt);
    if (this.tray && this.handFood) this.placeHeld();
  }
  /** Food in the hand follows the palm but stays upright; it tips towards the mouth while drinking. */
  placeHeld() {
    this.tray.children.forEach((it, i) => {
      const a = this.arms[i ? 0 : 1]; a.elbow.updateWorldMatrix(true, false);
      this.root.worldToLocal(a.elbow.localToWorld(it.position.set(-a.side * 0.043, -0.29, 0)));
      it.rotation.set(i ? 0 : (this.lift || 0) * 0.75, 0, 0);
    });
  }
  setHeldLevel(l) { if (this.handFood && this.tray?.children[0]) setHeldLevel(this.tray.children[0], l); }

  /** Joints never jump: they follow the wanted pose softly, slowly right after a change of action, tightly during a steady one. */
  ease(dt) {
    const mode = (this.bikeMesh ? 'b' : this.ground ? 'f' : this.sitting ? 's' : this.air ? 'a' : 'g') + (this.emoteT > 0.35 ? this.emoteKey : '') + (this.holding || '') + (this.tray ? 't' : '') + (this.shootT > 0 ? 'x' : '');
    if (mode !== this.mode) { this.mode = mode; this.mix = 0; }
    this.mix = Math.min(1, this.mix + dt * 2.6);
    const quick = this.air || this.shootT > 0 || this.landT > 0, k = 1 - Math.exp(-dt * ((quick ? 16 : 8) + 30 * this.mix * this.mix));
    this.joints ||= [this.hips, this.spine, this.head, ...this.arms.flatMap(m => [m.sh, m.elbow]), ...this.legs.flatMap(l => [l.thigh, l.knee, l.ankle])];
    if (!this.pose) { this.pose = this.joints.map(j => j.quaternion.clone()); this.poseY = this.hips.position.y; return; }
    this.joints.forEach((j, i) => { this.pose[i].slerp(j.quaternion, k); j.quaternion.copy(this.pose[i]); });
    this.poseY += (this.hips.position.y - this.poseY) * k; this.hips.position.y = this.poseY;
  }

  dispose() {
    // geometries/materials are shared; only the per-avatar backpack material + label are freed
    this.figure.dispose(); this.packMat.dispose(); this.hairMat.dispose(); this.shirtMat?.dispose(); this.pantsMat?.dispose(); this.skeleton.dispose();
    if (this.label) { this.label.material.map.dispose(); this.label.material.dispose(); }
    this.chat.material.map?.dispose(); this.chat.material.dispose();
    this.root.removeFromParent();
  }
}
