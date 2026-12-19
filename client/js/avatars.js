// Player avatars: Vietnamese high-school students (~1.6 m) in uniform — white short-sleeved shirt,
// navy trousers or skirt, school badge, and a backpack in the player's own colour so team-mates can be told apart.
//
// Every limb segment is a capsule that runs exactly from one joint to the next, so its rounded ends are centred
// on the joints: bending at any angle keeps shoulders, elbows, hips and knees closed (no gaps between parts).
//
// Animation: idle, walk/run, sit, jump, holding / dribbling / shooting a ball, emotes.
import * as THREE from 'three';
import { buildTray } from './food.js';
import { NOEL } from './noel-config.js';

export const EMOTES = { wave: '👋', thumbs: '👍', think: '🤔', party: '🎉', clap: '👏', question: '❓' };
export const EMOTE_KEYS = ['wave', 'thumbs', 'think', 'party', 'clap', 'question'];

// ------------------------------------------------------------------ shared materials / geometry
const matCache = new Map();
function mat(key, make) { if (!matCache.has(key)) matCache.set(key, make()); return matCache.get(key); }
const std = (color, rough = 0.7, extra = {}) => mat(`${color}_${rough}_${JSON.stringify(extra)}`, () => new THREE.MeshStandardMaterial({ color, roughness: rough, ...extra }));
const SKINS = [0xf2c9a8, 0xe9b892, 0xdca883];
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
const HIP_Y = 0.8;            // hip joint height when standing
const THIGH = 0.36, SHIN = 0.34;
const UPPER = 0.24, FORE = 0.21;
const SHOULDER_X = 0.175, SHOULDER_Y = 0.38; // relative to the spine group
export const AVATAR_HEIGHT = 1.62;

export class Avatar {
  /**
   * adult (teachers): { girl, shirt, pants, aodai (tunic colour → áo dài), glasses, tie, cap, track, whistle, hair, scale }
   */
  constructor(name, color, { showLabel = true, adult = null } = {}) {
    this.color = color; this.adult = adult;
    const h = hash(name || color);
    this.girl = adult ? !!adult.girl : (h & 1) === 1;
    const skin = std(SKINS[(h >> 1) % SKINS.length], 0.62);
    const shirt = adult ? std(adult.aodai || adult.shirt || 0xdfe9f5, 0.66) : std(0xf6f7f9, 0.72);
    const navy = adult ? std(adult.pants ?? (adult.aodai ? 0xf4f2ec : 0x2b2f38), 0.8) : std(0x1e2747, 0.82);
    const skirtGirl = this.girl && !adult;
    const hair = std(0x16110e, 0.45);
    const shoe = std(0x1b1b1d, 0.5);
    const sock = std(0xf2f2f2, 0.8);
    const dark = std(0x2a1b16, 0.4);
    this.packMat = new THREE.MeshStandardMaterial({ color, roughness: 0.55, emissive: color, emissiveIntensity: 0.12 });

    this.root = new THREE.Group();
    this.hips = new THREE.Group(); this.hips.position.y = HIP_Y; this.root.add(this.hips);

    // pelvis / waist (trousers or skirt top) + belt
    const pelvis = mesh(sphereGeo(0.145), navy, this.hips, 0, 0.02, 0); pelvis.scale.set(1.0, 0.62, 0.74);
    if (skirtGirl) {
      const skirt = mesh(tubeGeo(0.15, 0.205, 0.32), navy, this.hips, 0, -0.12, 0); skirt.scale.z = 0.86;
      skirt.material = mat('skirt', () => new THREE.MeshStandardMaterial({ color: 0x1e2747, roughness: 0.82, side: THREE.DoubleSide }));
    } else if (!adult?.aodai && !adult?.track) {
      const belt = mesh(geo('belt', () => new THREE.TorusGeometry(0.143, 0.013, 6, 30)), std(0x111111, 0.4), this.hips, 0, 0.07, 0);
      belt.rotation.x = Math.PI / 2; belt.scale.set(1, 0.74, 1);
    }

    // torso (white shirt) — capsule that overlaps the waist so the shirt looks tucked in
    this.spine = new THREE.Group(); this.spine.position.y = 0.04; this.hips.add(this.spine);
    const torso = mesh(capsuleGeo(0.15, 0.2), shirt, this.spine, 0, 0.2, 0); torso.scale.set(1.0, 1.0, 0.72);
    const collar = mesh(geo('collar', () => new THREE.TorusGeometry(0.058, 0.017, 6, 20)), shirt, this.spine, 0, 0.5, -0.005); collar.rotation.x = Math.PI / 2;
    if (!adult) {
      mesh(boxGeo(0.05, 0.034, 0.006), std(0x1d4fbf, 0.4), this.spine, 0.072, 0.37, -0.106);            // school badge
      for (const y of [0.42, 0.33, 0.24, 0.15]) mesh(sphereGeo(0.007), std(0xdddddd, 0.3), this.spine, 0, y, -0.108); // buttons
      // backpack in the player's colour (+ straps)
      mesh(boxGeo(0.25, 0.3, 0.11), this.packMat, this.spine, 0, 0.27, 0.15);
      mesh(boxGeo(0.2, 0.12, 0.04), this.packMat, this.spine, 0, 0.17, 0.215);
      for (const sx of [-0.085, 0.085]) { const st = mesh(boxGeo(0.03, 0.34, 0.012), std(0x333333, 0.6), this.spine, sx, 0.28, -0.103); st.rotation.x = 0.05; }
    } else this.dressAdult(adult, shirt);

    // neck + head
    mesh(capsuleGeo(0.046, 0.06), skin, this.spine, 0, 0.52, 0);
    this.head = new THREE.Group(); this.head.position.y = 0.58; this.spine.add(this.head);
    const head = mesh(sphereGeo(0.115), skin, this.head, 0, 0.08, 0); head.scale.set(0.94, 1.05, 1.0);
    for (const sx of [-0.105, 0.105]) mesh(sphereGeo(0.022), skin, this.head, sx, 0.075, 0.005);               // ears
    for (const sx of [-0.038, 0.038]) { mesh(sphereGeo(0.014), dark, this.head, sx, 0.095, -0.103); }          // eyes
    for (const sx of [-0.04, 0.04]) { const b = mesh(boxGeo(0.034, 0.007, 0.01), hair, this.head, sx, 0.125, -0.103); b.rotation.z = sx > 0 ? -0.12 : 0.12; } // brows
    const mouth = mesh(sphereGeo(0.012), std(0xb2565a, 0.5), this.head, 0, 0.035, -0.106); mouth.scale.set(1.7, 0.55, 0.6);
    // hair: built by buildHair() so the barber shop can restyle it
    this.hairMat = new THREE.MeshStandardMaterial({ color: 0x16110e, roughness: 0.45 });
    this.look = { hair: adult?.hair || (this.girl ? 'pony' : 'short'), hairColor: adult?.hairColor || '#16110e', pack: color };
    this.hairMat.color.set(this.look.hairColor);
    this.buildHair();
    if (adult?.glasses) {   // thin metal frames
      const fr = std(0x2b2b2b, 0.3, { metalness: 0.6 });
      for (const sx of [-0.04, 0.04]) { const r = mesh(geo('lens', () => new THREE.TorusGeometry(0.027, 0.0045, 6, 18)), fr, this.head, sx, 0.095, -0.121); r.scale.y = 0.8; }
      mesh(boxGeo(0.026, 0.004, 0.004), fr, this.head, 0, 0.095, -0.122);
      for (const sx of [-0.068, 0.068]) mesh(boxGeo(0.004, 0.004, 0.11), fr, this.head, sx * 1.05, 0.1, -0.068);
    }
    if (adult?.cap) {        // army cap (GDQP)
      const c = std(adult.cap, 0.75);
      const top = mesh(geo('capTop', () => new THREE.CylinderGeometry(0.118, 0.125, 0.07, 22)), c, this.head, 0, 0.19, 0.0);
      const brim = mesh(boxGeo(0.2, 0.012, 0.09), c, this.head, 0, 0.16, -0.12); brim.rotation.x = -0.15; void top;
      mesh(sphereGeo(0.018), std(0xd4a017, 0.3), this.head, 0, 0.2, -0.122);
    }
    if (adult) this.root.scale.setScalar(adult.scale || 1.07);

    // arms: shoulder → elbow → wrist, short white sleeve over the upper arm
    this.arms = [-1, 1].map(side => {
      const sh = new THREE.Group(); sh.position.set(side * SHOULDER_X, SHOULDER_Y, 0); this.spine.add(sh);
      mesh(sphereGeo(0.062), shirt, sh);
      bone(sh, UPPER, adult ? 0.05 : 0.044, adult ? shirt : skin);          // teachers: long sleeves
      if (!adult) mesh(tubeGeo(0.06, 0.056, 0.13), shirt, sh, 0, -0.06, 0);
      const elbow = joint(sh, -UPPER);
      bone(elbow, FORE, adult ? 0.045 : 0.04, adult && !adult.rolled ? shirt : skin);
      const hand = mesh(sphereGeo(0.047), skin, elbow, 0, -FORE - 0.035, 0); hand.scale.set(0.82, 1.15, 0.7);
      return { sh, elbow, side };
    });
    // legs: hip → knee → ankle, shoe
    this.legs = [-1, 1].map(side => {
      const thigh = new THREE.Group(); thigh.position.set(side * 0.078, -0.01, 0); this.hips.add(thigh);
      if (skirtGirl) { bone(thigh, THIGH, 0.056, skin); }
      else { mesh(sphereGeo(0.068), navy, thigh); bone(thigh, THIGH, 0.066, navy); }
      const knee = joint(thigh, -THIGH);
      if (skirtGirl) { bone(knee, SHIN, 0.05, skin); mesh(tubeGeo(0.054, 0.05, 0.22), sock, knee, 0, -SHIN + 0.11, 0); }
      else bone(knee, SHIN, 0.058, navy);
      const ankle = joint(knee, -SHIN);
      const s = mesh(capsuleGeo(0.048, 0.13), shoe, ankle, 0, -0.03, -0.045); s.rotation.x = Math.PI / 2; s.scale.set(1.05, 1, 0.75);
      return { thigh, knee, ankle };
    });

    if (adult?.noel) this.dressNoel(adult.noel, skin);
    else if (NOEL && !adult?.cap) { const g = noelHat(0xc62828); g.position.set(0, 0.085, 0.004); this.head.add(g); }   // everybody wears a Santa hat at Christmas
    if (showLabel) { this.label = labelSprite(name, color); this.label.position.y = 1.9; this.root.add(this.label); }
    this.emote = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false }));
    this.emote.visible = false; this.emote.position.y = 2.25; this.root.add(this.emote);
    this.emoteT = 0; this.emoteKey = null;
    this.chat = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false, depthTest: false, toneMapped: false, fog: false }));
    this.chat.visible = false; this.chat.renderOrder = 10; this.root.add(this.chat); this.chatT = 0;

    this.phase = 0; this.speed = 0; this.sitting = false; this.seatY = 0;
    this.air = false; this.holding = null; this.dribble = 0; this.shootT = 0;
    this.tray = null; this.trayKey = ''; this.eating = false; this.eatPhase = 0;
    this.target = new THREE.Vector3(); this.targetRy = 0; this.ry = 0;
    this.hasTarget = false;
  }

  /** Teacher clothes: áo dài panels, tie, lanyard + staff card, sports stripes, whistle, rank patches. */
  dressAdult(a, shirt) {
    if (a.aodai) {
      // áo dài: fitted tunic (the torso colour) + long front/back panels flowing to below the knee, over wide trousers
      const panel = mat('aodai' + a.aodai, () => new THREE.MeshStandardMaterial({ color: a.aodai, roughness: 0.5, side: THREE.DoubleSide }));
      for (const z of [-0.11, 0.11]) { const p = mesh(geo('aoPanel', () => new THREE.CylinderGeometry(0.15, 0.2, 0.78, 16, 1, true, -0.95, 1.9)), panel, this.hips, 0, -0.36, 0); p.scale.z = 0.75; if (z > 0) p.rotation.y = Math.PI; }
      const neck = mesh(tubeGeo(0.055, 0.06, 0.06), shirt, this.spine, 0, 0.5, 0); void neck;   // high collar
      if (a.pattern) for (let i = 0; i < 5; i++) mesh(sphereGeo(0.018), std(a.pattern, 0.4), this.hips, -0.07 + (i % 3) * 0.07, -0.2 - i * 0.09, -0.106);
    } else {
      for (const y of [0.42, 0.33, 0.24, 0.15]) mesh(sphereGeo(0.007), std(0xeeeeee, 0.3), this.spine, 0, y, -0.108);   // buttons
      if (a.tie) { const t = mesh(boxGeo(0.045, 0.3, 0.008), std(a.tie, 0.5), this.spine, 0, 0.33, -0.11); t.rotation.x = 0.05; mesh(boxGeo(0.04, 0.04, 0.014), std(a.tie, 0.5), this.spine, 0, 0.48, -0.105); }
      if (a.track) for (const sx of [-0.152, 0.152]) mesh(boxGeo(0.012, 0.34, 0.06), std(0xffffff, 0.5), this.spine, sx, 0.25, 0);   // tracksuit side stripes
      if (a.rank) for (const sx of [-0.14, 0.14]) mesh(boxGeo(0.07, 0.012, 0.09), std(a.rank, 0.4), this.spine, sx, 0.47, 0);           // shoulder boards (GDQP)
    }
    if (a.whistle) {
      mesh(geo('cord', () => new THREE.TorusGeometry(0.09, 0.004, 4, 24, Math.PI)), std(0x1565c0, 0.5), this.spine, 0, 0.47, -0.04).rotation.set(Math.PI / 2 + 0.6, 0, Math.PI);
      mesh(capsuleGeo(0.012, 0.03), std(0xc0c4c8, 0.2, { metalness: 0.8 }), this.spine, 0, 0.34, -0.12).rotation.z = Math.PI / 2;
    } else if (a.lanyard !== false) {
      // staff lanyard + ID card
      const cord = mesh(geo('lan', () => new THREE.TorusGeometry(0.1, 0.004, 4, 24, Math.PI)), std(0xc62828, 0.5), this.spine, 0, 0.46, -0.04);
      cord.rotation.set(Math.PI / 2 + 0.75, 0, Math.PI);
      mesh(boxGeo(0.055, 0.075, 0.006), std(0xffffff, 0.4), this.spine, 0, 0.3, -0.118);
      mesh(boxGeo(0.045, 0.014, 0.007), std(0x1d4fbf, 0.4), this.spine, 0, 0.325, -0.119);
    }
  }

  /** Christmas clothes: hat or antlers, scarf, coat with white fur trim; santa = belly, beard, boots. */
  dressNoel(n) {
    const fur = std(0xf8f6f0, 1), dark = std(0x17181b, 0.5), gold = std(0xe3b341, 0.3, { metalness: 0.7 });
    if (n.hat) { const g = noelHat(n.hat); g.position.set(0, 0.085, 0.004); this.head.add(g); }
    if (n.antlers) {
      const brown = std(0x6b4423, 0.8), band = mesh(geo('antBand', () => new THREE.TorusGeometry(0.13, 0.01, 6, 24, Math.PI)), std(0xc62828, 0.6), this.head, 0, 0.085, 0.01); void band;
      for (const s of [-1, 1]) {
        const g = new THREE.Group(); g.position.set(s * 0.06, 0.2, 0.01); g.rotation.z = -s * 0.35; this.head.add(g);
        mesh(capsuleGeo(0.011, 0.15), brown, g, 0, 0.08, 0);
        const t1 = mesh(capsuleGeo(0.009, 0.06), brown, g, s * 0.028, 0.09, 0); t1.rotation.z = -s * 0.9; const t2 = mesh(capsuleGeo(0.009, 0.05), brown, g, -s * 0.02, 0.13, 0); t2.rotation.z = s * 0.8;
      }
      mesh(sphereGeo(0.02), std(0xd62828, 0.35), this.head, 0, 0.068, -0.12);   // red nose
    }
    if (n.scarf) {
      const m = std(n.scarf, 0.95), s = mesh(geo('scarf', () => new THREE.TorusGeometry(0.07, 0.032, 8, 22)), m, this.spine, 0, 0.49, 0); s.rotation.x = Math.PI / 2 - 0.12;
      const e = mesh(boxGeo(0.06, 0.24, 0.022), m, this.spine, 0.05, 0.36, -0.118); e.rotation.z = 0.08;
      for (let i = 0; i < 3; i++) mesh(boxGeo(0.061, 0.014, 0.024), fur, this.spine, 0.047 + i * 0.002, 0.265 + i * 0.03, -0.118).rotation.z = 0.08;
    }
    if (n.coat) {
      const shirt = std(this.adult.shirt, 0.66);
      const skirt = mesh(tubeGeo(0.145, 0.175, 0.2), std(this.adult.shirt, 0.66, { side: THREE.DoubleSide }), this.hips, 0, -0.04, 0); skirt.scale.z = 0.82; void shirt;
      const hem = mesh(geo('hem', () => new THREE.TorusGeometry(0.174, 0.024, 8, 26)), fur, this.hips, 0, -0.14, 0); hem.rotation.x = Math.PI / 2; hem.scale.y = 0.82;
      mesh(boxGeo(0.045, 0.42, 0.02), fur, this.spine, 0, 0.24, -0.108);
      for (const a of this.arms) { const c = mesh(geo('cuff', () => new THREE.TorusGeometry(0.046, 0.018, 8, 18)), fur, a.elbow, 0, -FORE + 0.005, 0); c.rotation.x = Math.PI / 2; }
      const bl = mesh(geo('nbelt', () => new THREE.TorusGeometry(0.152, 0.02, 8, 28)), dark, this.hips, 0, 0.075, 0); bl.rotation.x = Math.PI / 2; bl.scale.y = 0.78;
      mesh(boxGeo(0.06, 0.05, 0.015), gold, this.hips, 0, 0.075, -0.137);
    }
    if (n.santa) {
      const red = std(this.adult.shirt, 0.66);
      const belly = mesh(sphereGeo(0.205), red, this.spine, 0, 0.13, -0.035); belly.scale.set(1, 0.95, 0.9);
      const strip = mesh(geo('bellyStrip', () => new THREE.TorusGeometry(0.2, 0.02, 8, 20, 1.5)), fur, this.spine, 0, 0.13, -0.03); strip.rotation.set(0, Math.PI / 2, 0); strip.rotation.z = -0.75;
      const bb = mesh(geo('bellyBelt', () => new THREE.TorusGeometry(0.203, 0.024, 8, 32)), dark, this.spine, 0, 0.09, -0.035); bb.rotation.x = Math.PI / 2; bb.scale.y = 0.9;
      mesh(boxGeo(0.085, 0.07, 0.02), gold, this.spine, 0, 0.09, -0.23);
      // beard, moustache and eyebrows
      const bd = mesh(sphereGeo(0.085), fur, this.head, 0, -0.015, -0.06); bd.scale.set(1.12, 1.15, 0.72);
      const b2 = mesh(sphereGeo(0.06), fur, this.head, 0, -0.1, -0.075); b2.scale.set(1.05, 1.5, 0.65);
      for (const s of [-1, 1]) {
        const mo = mesh(sphereGeo(0.03), fur, this.head, s * 0.032, 0.05, -0.117); mo.scale.set(1.35, 0.55, 0.6); mo.rotation.z = -s * 0.3;
        const eb = mesh(sphereGeo(0.018), fur, this.head, s * 0.042, 0.128, -0.104); eb.scale.set(1.3, 0.45, 0.5);
        const sb = mesh(sphereGeo(0.045), fur, this.head, s * 0.085, 0.03, -0.03); sb.scale.set(0.7, 1.5, 0.9);
      }
      mesh(sphereGeo(0.019), std(0xe59a86, 0.6), this.head, 0, 0.072, -0.12);
      for (const l of this.legs) { mesh(tubeGeo(0.072, 0.066, 0.2), dark, l.knee, 0, -SHIN + 0.1, 0); const c = mesh(geo('bootFur', () => new THREE.TorusGeometry(0.07, 0.018, 8, 18)), fur, l.knee, 0, -SHIN + 0.2, 0); c.rotation.x = Math.PI / 2; }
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
    const w = 1.7; this.chat.scale.set(w, w * aspect, 1);
    this.chat.position.y = 2.12 + w * aspect / 2;
    this.chat.visible = true; this.chatT = Math.min(10, 5 + clean.length / 15);
    if (this.emote.visible) this.emoteT = Math.min(this.emoteT, 0.3);
  }
  /** Riding a bicycle: a bike under the avatar + pedalling pose (see animate). */
  setBike(on) {
    on = !!on;
    if (on === !!this.bikeMesh) return;
    if (this.bikeMesh) { this.root.remove(this.bikeMesh); this.bikeMesh = null; return; }
    const g = new THREE.Group(), frame = std(new THREE.Color(this.color).getHex(), 0.4), dark = std(0x222222, 0.5), metal = std(0xb8bcc2, 0.3);
    this.bikeWheels = [-0.52, 0.52].map(z => {
      const w = new THREE.Group(); w.position.set(0, 0.34, z); g.add(w);
      const tyre = mesh(geo('bikeTyre', () => new THREE.TorusGeometry(0.32, 0.028, 8, 28)), dark, w); tyre.rotation.y = Math.PI / 2;
      for (let i = 0; i < 6; i++) { const sp = mesh(boxGeo(0.01, 0.6, 0.01), metal, w); sp.rotation.x = i * Math.PI / 6; }
      return w;
    });
    const bar = (len, x, y, z, rx) => { const m = mesh(boxGeo(0.035, len, 0.035), frame, g, x, y, z); m.rotation.x = rx; return m; };
    bar(0.62, 0, 0.62, 0.0, 1.25); bar(0.5, 0, 0.58, 0.17, 0.25); bar(0.55, 0, 0.5, -0.38, -0.3); bar(0.5, 0, 0.42, 0.33, 1.1);
    mesh(boxGeo(0.12, 0.04, 0.24), dark, g, 0, 0.86, 0.2);                       // saddle
    mesh(boxGeo(0.5, 0.03, 0.03), metal, g, 0, 0.98, -0.44);                      // handlebar
    bar(0.22, 0, 0.88, -0.44, 0);
    this.bikeCrank = new THREE.Group(); this.bikeCrank.position.set(0, 0.34, 0.05); g.add(this.bikeCrank);
    for (const sx of [-1, 1]) { const c = mesh(boxGeo(0.02, 0.17, 0.03), metal, this.bikeCrank, sx * 0.07, sx * 0.08, 0); c.userData.side = sx; mesh(boxGeo(0.09, 0.02, 0.05), dark, this.bikeCrank, sx * 0.11, sx * 0.16, 0); }
    mesh(sphereGeo(0.045), std(0xfff2b0, 0.3), g, 0, 0.85, -0.5);                // front lamp
    this.bikeMesh = g; this.root.add(g);
  }

  /** Hair styles: short, pony, buzz, bob, bun, long, spiky. */
  buildHair() {
    if (this.hairGroup) this.head.remove(this.hairGroup);
    const g = this.hairGroup = new THREE.Group(); this.head.add(g);
    const hair = this.hairMat, st = this.look.hair;
    const capFrac = { pony: 0.62, bob: 0.66, long: 0.66, bun: 0.6, buzz: 0.47, short: 0.5, spiky: 0.5 }[st] || 0.5;
    const capG = geo('hair' + capFrac, () => new THREE.SphereGeometry(0.123, 24, 14, 0, Math.PI * 2, 0, Math.PI * capFrac));
    const cap = mesh(capG, hair, g, 0, 0.085, 0.012); cap.scale.set(st === 'buzz' ? 0.96 : 0.98, st === 'buzz' ? 1.0 : 1.06, 1.04); cap.rotation.x = 0.42;
    if (st !== 'buzz') { const fringe = mesh(sphereGeo(0.06), hair, g, 0, 0.17, -0.06); fringe.scale.set(1.75, 0.5, 0.95); }
    if (st === 'pony') {
      mesh(sphereGeo(0.04), hair, g, 0, 0.11, 0.12);
      const tail = mesh(capsuleGeo(0.038, 0.17), hair, g, 0, 0.0, 0.15); tail.rotation.x = 0.35;
    }
    if (st === 'bun') { const b = mesh(sphereGeo(0.06), hair, g, 0, 0.2, 0.09); b.scale.set(1, 0.85, 1); }
    if (st === 'bob' || st === 'long') {
      const L = st === 'long' ? 0.3 : 0.13;
      for (const sx of [-0.1, 0.1]) { const side = mesh(capsuleGeo(0.045, L), hair, g, sx, 0.06 - L / 2 + 0.02, 0.03); side.scale.set(0.8, 1, 1.4); }
      const back = mesh(capsuleGeo(0.1, L), hair, g, 0, 0.05 - L / 2 + 0.02, 0.07); back.scale.set(1, 1, 0.55);
    }
    if (st === 'spiky') for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2, sp = mesh(geo('spike', () => new THREE.ConeGeometry(0.03, 0.08, 6)), hair, g, Math.cos(a) * 0.06, 0.2, Math.sin(a) * 0.05 + 0.01);
      sp.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5);
    }
  }
  /** Apply a look {hair, hairColor, pack} (barber shop / stationery shop). */
  setLook(look) {
    if (!look) return;
    const prev = this.look; this.look = { ...prev, ...look };
    if (look.hairColor) this.hairMat.color.set(look.hairColor);
    if (look.pack) { this.packMat.color.set(look.pack); this.packMat.emissive.set(look.pack); }
    if (look.hair && look.hair !== prev.hair) this.buildHair();
  }

  /** Small microphone icon above the name tag while this player's mic is on. */
  setMic(on) {
    on = !!on;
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
  setTray(items) {
    const key = items ? items.join(',') : '';
    if (key === this.trayKey && (!!this.tray === !!items)) return;
    this.trayKey = key;
    if (this.tray) { this.root.remove(this.tray); this.tray = null; }
    if (items) { this.tray = buildTray(items); this.root.add(this.tray); }
    if (items && !this.holding) this.holding = 'tray';
    if (!items && this.holding === 'tray') this.holding = null;
  }
  /** Short "release" animation after a throw / shot. */
  shoot(one = false) { this.shootT = 0.45; this.shootOne = one; }

  /** Network target. */
  setState(x, y, z, ry, sit, seats, air = 0) {
    this.target.set(x, y, z); this.targetRy = ry;
    const seat = sit >= 0 ? seats[sit] : null;
    this.sitting = !!seat; this.seatY = seat ? seat.seatY : 0;
    this.air = !!air;
    if (!this.hasTarget) { this.root.position.copy(this.target); this.ry = ry; this.hasTarget = true; }
  }

  /** Smooth toward network target (remote players). */
  updateRemote(dt) {
    const p = this.root.position;
    const before = p.clone();
    if (p.distanceTo(this.target) > 6) p.copy(this.target);
    else p.lerp(this.target, 1 - Math.exp(-dt * 12));
    let d = this.targetRy - this.ry; d = Math.atan2(Math.sin(d), Math.cos(d));
    this.ry += d * (1 - Math.exp(-dt * 12));
    this.root.rotation.y = this.ry;
    const v = Math.hypot(p.x - before.x, p.z - before.z) / Math.max(dt, 1e-3);
    this.animate(dt, v);
  }

  /** Drive directly from local player state. */
  updateLocal(dt, pos, yaw, moving, seat, air = false) {
    this.sitting = !!seat; this.seatY = seat ? seat.seatY : 0; this.air = air;
    const before = this.root.position.clone();
    this.root.position.copy(pos);
    this.root.rotation.y = yaw;
    const v = moving ? Math.hypot(pos.x - before.x, pos.z - before.z) / Math.max(dt, 1e-3) : 0;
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
    this.speed += (speed - this.speed) * Math.min(1, dt * 8);
    const s = this.speed;
    const [L, R] = this.arms;
    this.head.rotation.set(0, 0, 0);
    for (const a of this.arms) a.elbow.rotation.set(0, 0, 0);
    for (const l of this.legs) l.ankle.rotation.set(0, 0, 0);
    this.spine.rotation.set(0, 0, 0);

    if (this.bikeMesh) {
      // pedalling: seated on the saddle, hands on the bars, legs follow the crank
      this.pedal = (this.pedal || 0) + dt * s * 1.9;
      this.hips.position.y = 0.9;
      this.spine.rotation.x = 0.32;
      for (const a of this.arms) { a.sh.rotation.set(1.05, 0, -a.side * 0.12); a.elbow.rotation.x = 0.35; }
      this.legs.forEach((l, i) => {
        const ph = this.pedal + i * Math.PI;
        l.thigh.rotation.set(1.0 + Math.sin(ph) * 0.4, 0, 0);
        l.knee.rotation.x = -1.2 - Math.cos(ph) * 0.45;
        l.ankle.rotation.x = 0.25;
      });
      this.bikeCrank.rotation.x = -this.pedal;
      for (const w of this.bikeWheels) w.rotation.x -= (s * dt) / 0.33;
    } else if (this.sitting) {
      this.hips.position.y = this.seatY - this.root.position.y + 0.07;
      for (const l of this.legs) { l.thigh.rotation.set(Math.PI / 2, 0, 0); l.knee.rotation.x = -Math.PI / 2; }
      for (const a of this.arms) { a.sh.rotation.set(0.5, 0, -a.side * 0.12); a.elbow.rotation.x = 0.95; }
      this.spine.rotation.x = 0.04;
    } else if (this.air) {
      // jump: knees tucked, arms up for balance
      this.hips.position.y = HIP_Y;
      this.legs.forEach((l, i) => { l.thigh.rotation.set(0.55 + i * 0.25, 0, 0); l.knee.rotation.x = -1.0 - i * 0.2; l.ankle.rotation.x = 0.3; });
      for (const a of this.arms) { a.sh.rotation.set(0.6, 0, a.side * 0.55); a.elbow.rotation.x = 0.5; }
      this.spine.rotation.x = 0.08;
    } else {
      this.hips.position.y = HIP_Y;
      this.phase += dt * (3 + s * 2.4);
      const run = Math.min(1, Math.max(0, (s - 2.6) / 1.6));
      const amp = Math.min(1, s / 2.3) * (0.5 + run * 0.25);
      this.legs.forEach((l, i) => {
        const ph = this.phase + i * Math.PI;
        l.thigh.rotation.set(Math.sin(ph) * amp, 0, 0);
        l.knee.rotation.x = -Math.max(0, Math.sin(ph + 1.3)) * amp * (1.5 + run);
        l.ankle.rotation.x = Math.max(0, -Math.sin(ph)) * amp * 0.4;
      });
      this.arms.forEach((a, i) => {
        a.sh.rotation.set(-Math.sin(this.phase + i * Math.PI) * amp * 0.8, 0, -a.side * -0.07);
        a.elbow.rotation.x = 0.15 + amp * (0.4 + run * 0.6);
      });
      this.spine.rotation.x = amp * 0.06 + run * 0.12;
      this.hips.position.y += Math.abs(Math.sin(this.phase)) * amp * 0.04 + Math.sin(this.phase * 0.5) * 0.004 * (1 - amp);
      this.head.rotation.y = Math.sin(this.phase * 0.2) * 0.06 * (1 - amp);
    }

    // tray: carried at the chest, or put down on the table in front when seated
    if (this.tray) {
      if (this.sitting) this.tray.position.set(0, this.seatY - this.root.position.y + 0.3, -0.42);
      else this.tray.position.set(0, 0.92 + (this.air ? 0.2 : 0), -0.33);
      if (this.sitting && this.eating) {
        this.eatPhase += dt * 2.2;
        const k = (Math.sin(this.eatPhase * Math.PI) + 1) / 2;      // 0 = at the tray, 1 = at the mouth
        R.sh.rotation.set(0.7 + k * 0.6, 0, 0.05); R.elbow.rotation.x = 1.0 + k * 1.3;
        this.head.rotation.x = 0.12 - k * 0.1;
      }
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
    if (this.shootT > 0) {
      this.shootT -= dt;
      const k = Math.min(1, this.shootT / 0.45);
      for (const a of this.shootOne ? [R] : this.arms) { a.sh.rotation.set(2.6 * k + 0.4 * (1 - k), 0, -a.side * 0.15); a.elbow.rotation.x = 0.25; }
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
      this.emote.scale.setScalar(0.42 * (0.6 + 0.4 * pop) * (this.emoteT < 0.3 ? this.emoteT / 0.3 : 1));
      if (this.emoteKey === 'wave') { R.sh.rotation.set(0, 0, 2.6); R.elbow.rotation.set(0, 0, Math.sin(t * 12) * 0.5); }
      if (this.emoteKey === 'thumbs') { R.sh.rotation.set(1.3, 0, 0.1); R.elbow.rotation.x = 0.4; }
      if (this.emoteKey === 'clap' || this.emoteKey === 'party') {
        const f = this.emoteKey === 'party' ? 2.9 : 1.25;
        this.arms.forEach((a) => { a.sh.rotation.set(f, 0, -a.side * (0.35 + Math.sin(t * 16) * 0.25)); a.elbow.rotation.x = 0.3; });
      }
      if (this.emoteKey === 'think') { R.sh.rotation.set(0.9, 0, 0.3); R.elbow.rotation.x = 2.1; this.head.rotation.x = -0.15; }
      if (this.emoteKey === 'question') { R.sh.rotation.set(0, 0, 2.9); this.head.rotation.z = Math.sin(t * 3) * 0.15; }
      if (this.emoteT <= 0) this.emote.visible = false;
    }
  }

  dispose() {
    // geometries/materials are shared; only the per-avatar backpack material + label are freed
    this.packMat.dispose(); this.hairMat.dispose();
    if (this.label) { this.label.material.map.dispose(); this.label.material.dispose(); }
    this.chat.material.map?.dispose(); this.chat.material.dispose();
    this.root.removeFromParent();
  }
}
