// What is drawn of a person. All clothes, the hair and the skin hang as single pieces on a tailor's dummy, which stands in the pose they were
// cut in and is never drawn. From it ONE skinned mesh with ONE material is sewn: colour, roughness and metal sit in the corners.
// There are three versions, chosen by the distance from the camera: near (every button), middle (about 3000 triangles) and far (about 500);
// further away nothing is drawn. The next lighter version lies in the same buffers and throws the shadow in place of the drawn one.
// Figures that look the same share their buffers. New versions are made a few milliseconds per frame (pumpParts in body.js).
import * as THREE from 'three';
import { made, lean, ready, wantPart, dropPart, setPace, bindInverses } from './body.js';
import { area } from './simplify.js';
import { loadSettings, onSave, guessQuality } from './config.js';

/** Metres from the camera at quality "Trung bình". lens: clear glasses, food: dishes on a tray, tray: the bare tray (what is in the hand: as mid), talk: bubbles, tag / friend: name tags of the game's own people / of other players. */
export const DIST = { near: 14, mid: 45, far: 130, shadow: 30, lens: 6, food: 22, tray: 70, talk: 25, tag: 45, friend: 120 };
const SLACK = 1.1, SCALE = { low: 0.7, medium: 1, high: 1.4, ultra: 1.4 };      // a version is kept 10 % longer than it is taken, so nobody flickers at the border
let K = 1;
/** Quality setting: weak machines get the light versions sooner. Follows the saved settings by itself. */
export function setAvatarQuality(q) { K = SCALE[q] ?? 1; }
try { setAvatarQuality(localStorage.getItem('tts.settings.v1') ? loadSettings().quality : guessQuality()); onSave((s) => setAvatarQuality(s.quality)); } catch { /* no page around it */ }
/** A distance at the chosen quality. */
export const reach = (r) => r * K;
/** Is d nearer than r? keep: it was so before. */
export const within = (d, r, keep) => d < r * K * (keep ? SLACK : 1);

// ------------------------------------------------------------------ one material for everything
const WHITE = [0.02, 0.98];      // the white corner of the face picture (faceTexture in body.js)
const gloss = (m) => Math.min(1, m.roughness ?? 1) * 0.49 + (m.metalness > 0.3 ? 0.5 : 0);
/** Corner colours with a fourth number: 0 … 0.49 = roughness, + 0.5 = metal. map: the painted face. */
export function bodyMaterial(map = null) {
  const m = new THREE.MeshStandardMaterial({ map, vertexColors: true, roughness: 1 });
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace('#include <roughnessmap_fragment>', 'float isMetal = step( 0.495, vColor.a ); float roughnessFactor = clamp( ( vColor.a - isMetal * 0.5 ) * 2.0408, 0.05, 1.0 );').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = isMetal * 0.65;');
  };
  m.customProgramCacheKey = () => 'body'; return m;
}

// ------------------------------------------------------------------ joints
const bind = {}, bindOf = (girl) => (bind[girl] ||= bindInverses(girl)), _inv = new THREE.Matrix4(), _m = new THREE.Matrix4();
/** The joints as seen from the root of the figure: the numbers change (and go to the graphics card) only with the pose, not with every step of somebody who glides past. */
export class Joints extends THREE.Skeleton {
  constructor(bones, girl, root) { super(bones, bindOf(girl)); this.root = root; this.moved = true; }
  update() {
    if (!this.moved) return; this.moved = false; _inv.copy(this.root.matrixWorld).invert();
    for (let i = 0; i < this.bones.length; i++) _m.multiplyMatrices(_inv, this.bones[i].matrixWorld).multiply(this.boneInverses[i]).toArray(this.boneMatrices, i * 16);
    if (this.boneTexture) this.boneTexture.needsUpdate = true;
  }
}
/** The dummy: pegs with the names of the joints of an Avatar. Pieces that bend with the body (skinned ones) go straight under root. */
export function makeForm(girl) {
  const root = new THREE.Group(), b = bindOf(girl).map((m, i) => { const g = new THREE.Group(); g.matrixAutoUpdate = false; g.matrix.copy(m).invert(); g.userData.bone = i; root.add(g); return g; });
  return { root, hips: b[0], spine: b[1], head: b[10], arms: [{ sh: b[2], elbow: b[3], side: -1 }, { sh: b[4], elbow: b[5], side: 1 }], legs: [{ thigh: b[6], knee: b[7], ankle: b[11] }, { thigh: b[8], knee: b[9], ankle: b[12] }] };
}
/** fn(piece, number of its joint or -1 for skinned ones) */
export function eachPiece(form, fn) { form.root.updateMatrixWorld(true); for (const c of form.root.children) c.traverse((o) => { if (o.isMesh) fn(o, c.userData.bone ?? -1); }); }

// ------------------------------------------------------------------ pieces
const plain = new WeakMap(), nothing = made(function* () { return null; });
/** near, mid and far version of a piece (inner: the open sheet that is seen from inside). Buttons, hats, glasses …, which are no part() of body.js, are made lighter from their own geometry; tiny ones and trimmings in the colour of the cloth (userData.trim) end with it, thin ones that stand out against the sky do not (userData.far: tolerance of the far version, 0 = none). */
export function levels(o) {
  if (o.userData.part) return o.userData.part; const src = o.geometry, had = plain.get(src); if (had) return had;
  const g = src.index ? src : indexed(src), size = area(g.attributes.position.array, g.index.array), close = o.material.side === THREE.DoubleSide, { finish: end, far } = o.userData;
  const p = { near: made(function* () { return g.index.count > 450 ? yield* lean(g, 0.00025, { finish: end, soft: false }) : g; }), mid: size < 5e-4 || o.userData.trim ? nothing : made(() => lean(g, 0.0035, { finish: end, joined: false, close })) };
  p.inner = close ? made(() => lean(g, 0.0035, { finish: end, joined: false })) : nothing; p.far = far ? made(() => lean(g, far, { finish: end, joined: false, close })) : far === 0 || size < 9e-3 || o.userData.trim ? nothing : made(function* () { return yield* lean(yield* ready(p.mid), 0.014, { finish: end, close }); }); plain.set(src, p); return p;
}
const cuts = new WeakMap(), _v = new THREE.Vector3(), _n = new THREE.Vector3();
/** What other clothes do not hide of g (placed by m). covers: [[name, field in the pose of the dummy, extra depth, how], …], see Avatar.covers. Corners below the cloth are also drawn in a little (sink), or they would show through the coarser cloth. how: 1 = only cut away, 2 = only draw in. */
function* uncovered(g, m, covers, deep, sink) {
  if (!covers.length) return g; let c = cuts.get(g); if (!c) cuts.set(g, c = new Map()); const key = covers.map(q => q[0]).join('+') + m.elements.map(v => v.toFixed(3)); if (c.has(key)) return c.get(key);
  const P = g.attributes.position, hid = new Uint8Array(P.count), low = new Uint8Array(P.count), I = g.index, idx = [], to = new Int32Array(P.count).fill(-1), from = []; let some = false;
  for (let i = 0; i < P.count; i++) { _v.fromBufferAttribute(P, i).applyMatrix4(m); for (const [, f, more = 0, how] of covers) if (f(_v.x, _v.y, _v.z) < -deep - more) { some = true; if (how !== 2) hid[i] = 1; if (how !== 1) low[i] = 1; } if (i % 400 === 399) yield; }
  if (!some) { c.set(key, g); return g; }
  for (let i = 0; i < I.count; i += 3) { const a = I.getX(i), b = I.getX(i + 1), d = I.getX(i + 2); if (hid[a] && hid[b] && hid[d]) continue; for (const v of [a, b, d]) { if (to[v] < 0) { to[v] = from.length; from.push(v); } idx.push(to[v]); } }
  const o = new THREE.BufferGeometry(); for (const [k, a] of Object.entries(g.attributes)) { const s = a.itemSize, r = new a.array.constructor(from.length * s); from.forEach((v, i) => { for (let j = 0; j < s; j++) r[i * s + j] = a.array[v * s + j]; }); o.setAttribute(k, new THREE.BufferAttribute(r, s, a.normalized)); }
  if (sink) { const p = o.attributes.position, n = o.attributes.normal; from.forEach((v, i) => { if (low[v]) p.setXYZ(i, p.getX(i) - n.getX(i) * sink, p.getY(i) - n.getY(i) * sink, p.getZ(i) - n.getZ(i) * sink); }); }
  o.setIndex(idx); c.set(key, o); return o;
}
const thin = new WeakMap();
/** Version `name` of piece p without what is hidden. For the far one the cut comes first: then all its few triangles go to what can be seen. */
function* seen(p, name) {
  const cut = name === 'far' && p.covers.length && p.lv.lighter, g = yield* ready(p.lv[cut ? 'mid' : name]); if (!g || !p.covers.length) return g; const q = yield* uncovered(g, p.m, p.covers, DEEP[name], cut ? 0 : SINK[name]); if (!cut) return q;
  let f = thin.get(q); if (!f) thin.set(q, f = yield* p.lv.lighter(q)); return yield* uncovered(f, p.m, p.covers, DEEP.far, SINK.far);
}

// ------------------------------------------------------------------ sewing
let ids = 0;
/** The pieces on the dummy as they are at this moment (they may have changed before the needle gets there). */
function pattern(av) {
  const list = [], glass = []; let key = '';
  eachPiece(av.form, (o, bone) => {
    const q = o.material, clear = q.transparent && q.opacity < 0.5, c = q.color, lv = levels(o), p = { lv, bone, m: o.matrixWorld.clone(), c: [c.r, c.g, c.b, gloss(q)], two: q.side === THREE.DoubleSide, face: o === av.headMesh, tint: q.vertexColors, lift: !!o.userData.lift, covers: (o.userData.under || []).map(k => av.covers[k]).filter(Boolean) };
    lv.id ||= ++ids; (clear ? glass : list).push(p); key += `${lv.id},${bone},${p.c.map(v => v.toFixed(4))},${p.m.elements.map(v => v.toFixed(4))},${p.covers.map(k => k[0])}${clear ? 'g' : ''}|`;
  });
  return { key: key + av.girl, list, glass };
}
const DEEP = { near: 0.003, mid: 0.004, far: 0.004 }, SINK = { near: 0, mid: 0.004, far: 0.015 }, LIFT = { near: 0, mid: 0.004, far: 0.013 };      // (lift: what lies flat on the cloth, like ties and belts, must not drown in the coarser cloth)
/** Sews version lv; the lighter version `cast` comes after it in the same buffers. */
function* sew(list, lv, cast) {
  const parts = [], take = function* (name, inside) {
    for (const p of list) { const g = yield* seen(p, name); if (!g) continue; parts.push({ p, g, up: p.lift ? LIFT[name] : 0, back: false }); if (inside && p.two) { const b = yield* ready(p.lv.inner); if (b) parts.push({ p, g: b, up: 0, back: true }); } }      // (only close by can anybody look under a hat or into a coat; the other versions are closed shapes)
  };
  yield* take(lv, lv === 'near'); const cut = parts.reduce((n, q) => n + q.g.index.count, 0); yield* take(cast, false);
  const n = parts.reduce((s, q) => s + q.g.attributes.position.count, 0), total = parts.reduce((s, q) => s + q.g.index.count, 0);
  const P = new Float32Array(n * 3), N = new Int16Array(n * 4), U = new Uint16Array(n * 2), C = new Uint16Array(n * 4), J = new Uint8Array(n * 4), W = new Uint16Array(n * 4), I = n < 65536 ? new Uint16Array(total) : new Uint32Array(total), nm = new THREE.Matrix3(); let k = 0, t = 0;
  for (const { p, g, up, back } of parts) {
    const { position: A, normal: B, uv, color, skinIndex: SI, skinWeight: SW } = g.attributes, s = back ? -32767 : 32767, base = k, T = p.tint && color; nm.getNormalMatrix(p.m);
    for (let i = 0; i < A.count; i++, k++) {
      _n.fromBufferAttribute(B, i).applyMatrix3(nm).normalize(); _v.fromBufferAttribute(A, i).applyMatrix4(p.m).addScaledVector(_n, up).toArray(P, k * 3); N[k * 4] = _n.x * s; N[k * 4 + 1] = _n.y * s; N[k * 4 + 2] = _n.z * s;
      U[k * 2] = (p.face ? uv.getX(i) : WHITE[0]) * 65535; U[k * 2 + 1] = (p.face ? uv.getY(i) : WHITE[1]) * 65535;
      C[k * 4] = p.c[0] * (T ? T.getX(i) : 1) * 65535 + 0.5; C[k * 4 + 1] = p.c[1] * (T ? T.getY(i) : 1) * 65535 + 0.5; C[k * 4 + 2] = p.c[2] * (T ? T.getZ(i) : 1) * 65535 + 0.5; C[k * 4 + 3] = p.c[3] * 65535 + 0.5;
      if (SI) { let left = 65535; for (let j = 1; j < 4; j++) { const w = Math.round(SW.getComponent(i, j) * 65535); J[k * 4 + j] = SI.getComponent(i, j); W[k * 4 + j] = w; left -= w; } J[k * 4] = SI.getX(i); W[k * 4] = left; } else { J[k * 4] = p.bone; W[k * 4] = 65535; }      // (the weights of a corner add up to exactly one)
    }
    const Q = g.index, b = back ? 2 : 1; for (let i = 0; i < Q.count; i += 3) { I[t++] = base + Q.getX(i); I[t++] = base + Q.getX(i + b); I[t++] = base + Q.getX(i + 3 - b); }
    yield;
  }
  const o = new THREE.BufferGeometry(), put = (name, a, s, norm) => o.setAttribute(name, new THREE.BufferAttribute(a, s, norm));
  put('position', P, 3, false); put('normal', N, 4, true); put('uv', U, 2, true); put('color', C, 4, true); put('skinIndex', J, 4, false); put('skinWeight', W, 4, true); o.setIndex(new THREE.BufferAttribute(I, 1));
  o.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.9, 0), 1.4); return ranges(o, [0, cut], [cut, total - cut]);
}
/** The lighter version inside g as a geometry of its own (same buffers). */
export function lighterOf(g) { const f = new THREE.BufferGeometry(); for (const [k, a] of Object.entries(g.attributes)) f.setAttribute(k, a); f.setIndex(g.index); f.boundingSphere = g.boundingSphere; return ranges(f, g.userData.cast, g.userData.cast); }
/** draw / cast: [first index, how many] for the picture and for the shadow. */
function ranges(g, draw, cast) { g.setDrawRange(...draw); g.userData.draw = draw; g.userData.cast = cast; return g; }
const span = (g, r) => { if (r) { g.drawRange.start = r[0]; g.drawRange.count = r[1]; } }, before = (r, o, c, s, g) => span(g, g.userData.cast), after = (r, o, c, s, g) => span(g, g.userData.draw);
/** For a mesh whose geometry has two ranges: the second one throws the shadow. */
export function castLighter(m) { m.onBeforeShadow = before; m.onAfterShadow = after; return m; }
/** The lenses of clear glasses, as seen from the head joint. */
function sewGlass(list) {
  const P = [], N = [], I = [], m = new THREE.Matrix4(), nm = new THREE.Matrix3();
  for (const p of list) { const g = p.lv.near(), A = g.attributes.position, B = g.attributes.normal, b = P.length / 3; m.multiplyMatrices(bindOf(true)[10], p.m); nm.getNormalMatrix(m); for (let i = 0; i < A.count; i++) { P.push(..._v.fromBufferAttribute(A, i).applyMatrix4(m)); N.push(..._v.fromBufferAttribute(B, i).applyMatrix3(nm).normalize()); } for (let i = 0; i < g.index.count; i++) I.push(b + g.index.getX(i)); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); return g;
}
const GLASS = new THREE.MeshStandardMaterial({ color: 0xdfefff, roughness: 0.05, transparent: true, opacity: 0.16, side: THREE.DoubleSide });

// ------------------------------------------------------------------ looks: figures that look the same share their buffers
const looks = new Map(), KEEP = 8; let clock = 0;
function lookOf(av) {
  const { key, list, glass } = pattern(av); let l = looks.get(key); if (l) return l;
  l = { key, users: 0, n: 0, t: 0, pieces: list.map(p => p.lv.near), glass: glass.length ? sewGlass(glass) : null, far: null, make: () => made(() => sew(list, 'near', 'mid')) };
  l.low = made(function* () { const g = yield* sew(list, 'mid', 'far'); l.far = lighterOf(g); return g; });
  l.near = l.make(); looks.set(key, l); return l;
}
/** The near versions are big: a few that nobody needs right now are kept, the oldest go. */
function tidy() {
  const old = (l, m) => l.sort((a, b) => a.t - b.t).slice(0, Math.max(0, l.length - m));
  for (const l of old([...looks.values()].filter(q => !q.n && q.near.ready), KEEP)) { l.near().dispose(); l.near = l.make(); }
  for (const l of old([...looks.values()].filter(q => !q.users && !q.n), 40)) { if (l.near.ready) l.near().dispose(); if (l.low.ready) { l.low().dispose(); l.far.dispose(); } l.glass?.dispose(); looks.delete(l.key); }
}

// ------------------------------------------------------------------ the drawn figure
export const EMPTY = new THREE.BufferGeometry(); for (const [k, s, T, norm] of [['position', 3, Float32Array, false], ['normal', 4, Int16Array, true], ['uv', 2, Uint16Array, true], ['color', 4, Uint16Array, true], ['skinIndex', 4, Uint8Array, false], ['skinWeight', 4, Uint16Array, true]]) EMPTY.setAttribute(k, new THREE.BufferAttribute(new T(3 * s), s, norm)); EMPTY.setIndex([0, 1, 2]);      // (stands in until there is something to wear; the shaders compiled while loading fit it)
const DEPTH = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });      // (the shadows of people have a material of their own: whenever the common one goes from a stiff mesh to one with joints, three.js looks for its shader again)
const live = new Set(); let running = false, playing = false;

export class Figure {
  constructor(av, material) {
    this.av = av; this.level = 3; this.rate = 1; this.stale = true; this.near = false; this.look = this.held = this.lens = null;
    const m = this.mesh = castLighter(new THREE.SkinnedMesh(EMPTY, material)); m.visible = m.matrixAutoUpdate = false; m.receiveShadow = true; m.customDepthMaterial = DEPTH; m.bindMode = THREE.DetachedBindMode;      // (see Joints)
    m.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.9, 0), 1.65);      // (on the back wheel of a bicycle the head comes 1.6 m away from the middle)
    av.root.add(m); m.bind(av.skeleton, new THREE.Matrix4());
    // only people who stand in a scene are looked after (the riders of the traffic are baked and thrown away, see bakeFigure). While the game is loading, everything light is made at once
    av.root.addEventListener('added', () => { live.add(this); if (av.own) { this.now(); return; } const l = this.fresh(); if (running) wantPart(l.low, true); else l.low(); if (!playing) for (const p of l.pieces) wantPart(p); });
    av.root.addEventListener('removed', () => { live.delete(this); this.hold(null); });
  }
  /** The look that belongs to the clothes now on the dummy. */
  fresh() { if (this.stale || !this.look) { this.stale = false; const l = lookOf(this.av); if (l !== this.look) { l.users++; this.leave(); this.look = l; } } return this.look; }
  leave() { const l = this.look; if (!l) return; this.look = null; l.t = ++clock; if (!--l.users && !l.low.ready) dropPart(l.low); tidy(); }
  /** Keep the near version of look l at hand (null = no longer: it may be given back any time, so it is taken off at once, also from somebody who is hidden). */
  hold(l) { const o = this.held; if (l === o) return; this.held = l; if (l) { l.n++; l.t = ++clock; } else { this.near = false; if (this.look?.low.ready) this.mesh.geometry = this.look.low(); } if (o) { o.n--; o.t = ++clock; if (!o.n && !o.near.ready) dropPart(o.near); } tidy(); }
  want() { const l = this.fresh(); this.hold(l); if (!l.near.ready && (this.near || this.av.own || l.low.ready)) wantPart(l.near, true); }      // (who has nothing on yet gets the light version first: a room full of friends must not be a row of name tags for half a second)
  /** Has these clothes made in quiet moments, for somebody who will come later. */
  ahead() { const l = this.fresh(); this.leave(); wantPart(l.low); for (const p of l.pieces) wantPart(p); }
  wear(g, near) { this.near = near; if (this.mesh.geometry !== g) this.mesh.geometry = g; }
  glasses(on) { const g = this.look?.glass; if (on && g) { if (!this.lens) this.av.head.add(this.lens = new THREE.Mesh(g, GLASS)); this.lens.geometry = g; this.lens.visible = true; } else if (this.lens) this.lens.visible = false; }
  /** The near version at once: the clothes shop takes the portrait of the player in the same moment. */
  now() { const l = this.fresh(); this.hold(l); this.level = 0; this.wear(l.near(), true); this.glasses(true); this.mesh.visible = true; }
  /** Once per frame; eye = the camera. */
  update(eye) {
    const av = this.av, p = av.root.position, m = this.mesh; if (av.own && !playing) { playing = true; setPace(5); }
    if (!av.root.visible) { if (av.own) { this.rate = 1; this.want(); } else if (this.held) this.hold(null); return; }      // (the own body moves on unseen: it has to be in the right pose when the view changes)
    const d = Math.hypot(eye.x - p.x, eye.y - p.y - 0.9, eye.z - p.z), was = this.level, l = this.level = within(d, DIST.near, was < 1) ? 0 : within(d, DIST.mid, was < 2) ? 1 : within(d, DIST.far * (av.bikeMesh ? 1.5 : 1), was < 3) ? 2 : 3;      // (no motorbike without its rider)
    this.rate = av.own || !l ? 1 : l === 1 ? (d < DIST.mid * K / 2 ? 2 : 3) : l === 2 ? 5 : 0;
    if (within(d, DIST.near * 1.5, false)) this.want(); else if (this.held && !within(d, DIST.near * 2, false)) this.hold(null);
    if (l < 3) {
      const k = this.fresh(); if (!l && k.near.ready) this.wear(k.near(), true); else if (!k.low.ready) wantPart(k.low, true); else if (l || !this.near) this.wear(l === 2 ? k.far : k.low(), false);      // (new clothes close by: the old ones stay on until the new ones are sewn)
      m.castShadow = d < Math.min(DIST.shadow * K, 36) * (m.castShadow ? SLACK : 1);
    }
    m.visible = l < 3 && m.geometry !== EMPTY; this.glasses(this.near && within(d, DIST.lens, false)); av.tags(d, K);
  }
  dispose() { live.delete(this); this.hold(null); this.leave(); }
}
/** Once per frame, before anybody moves. */
export function sweep(eye) { running = true; for (const f of live) f.update(eye); }

// ------------------------------------------------------------------ other models as one light mesh
const indexed = (g) => { const o = new THREE.BufferGeometry(); for (const [k, a] of Object.entries(g.attributes)) o.setAttribute(k, a); o.setIndex(Array.from({ length: g.attributes.position.count }, (_, i) => i)); return o; };
/** Every colour of a piece by itself, so that the borders between two colours stay clean. */
function byColour(g) {
  const C = g.attributes.color, I = g.index, n = I ? I.count : C.count, groups = new Map();
  for (let i = 0; i + 2 < n; i += 3) { const t = [0, 1, 2].map(k => (I ? I.getX(i + k) : i + k)), key = [C.getX(t[0]), C.getY(t[0]), C.getZ(t[0])].map(q => q.toFixed(3)).join(); if (!groups.has(key)) groups.set(key, []); groups.get(key).push(...t); }
  return [...groups.values()].map((idx) => { const o = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'color']) { const a = g.attributes[k], r = new Float32Array(idx.length * 3); idx.forEach((v, i) => { r[i * 3] = a.getX(v); r[i * 3 + 1] = a.getY(v); r[i * 3 + 2] = a.getZ(v); }); o.setAttribute(k, new THREE.BufferAttribute(r, 3)); } o.setIndex(idx.map((_, i) => i)); return o; });
}
/** Models (as they stand) as one geometry for bodyMaterial(). list: { root, eps: how far the surface may move (0 = as it is; or a function of the mesh), skip: leave this child out }, …; the first is drawn, the last throws the shadow (castLighter). Pictures are left out. A job for made(). */
export function* oneMesh(...list) {
  const P = [], N = [], C = [], I = [], ends = [0], inv = new THREE.Matrix4(), m = new THREE.Matrix4(), nm = new THREE.Matrix3(), hue = new THREE.Color();
  for (const { root, eps = 0, skip = null } of list) {
    root.updateMatrixWorld(true); inv.copy(root.matrixWorld).invert();
    const add = (g, c, a, T) => {
      const A = g.attributes.position, B = g.attributes.normal, b = P.length / 3;
      for (let i = 0; i < A.count; i++) { P.push(..._v.fromBufferAttribute(A, i).applyMatrix4(m)); _v.fromBufferAttribute(B, i).applyMatrix3(nm).normalize(); N.push(_v.x * 32767, _v.y * 32767, _v.z * 32767, 0); C.push(c.r * (T ? T.getX(i) : 1) * 65535, c.g * (T ? T.getY(i) : 1) * 65535, c.b * (T ? T.getZ(i) : 1) * 65535, a * 65535); }
      for (let i = 0; i < g.index.count; i++) I.push(b + g.index.getX(i));
    };
    const walk = function* (o) {
      if (!o.visible || skip?.(o)) return; for (const c of o.isLOD && o.levels ? [o.levels[0].object] : o.children) yield* walk(c); if (!o.isMesh || !o.geometry.attributes.position || o.material.map || (o.material.transparent && o.material.opacity < 0.5)) return;
      m.multiplyMatrices(inv, o.matrixWorld); nm.getNormalMatrix(m); const e = typeof eps === 'function' ? eps(o) : eps, src = o.geometry.index ? o.geometry : indexed(o.geometry), T = o.material.vertexColors ? src.attributes.color : null, c = o.material.color, a = gloss(o.material);
      if (!e) { add(src, c, a, T); yield; return; }
      for (const g of T ? byColour(src) : [src]) { const r = yield* lean(g, e, { joined: false }), t = g.attributes.color; if (r.index.count) add(r, T ? hue.setRGB(c.r * t.getX(0), c.g * t.getY(0), c.b * t.getZ(0)) : c, a, null); }
    };
    yield* walk(root); ends.push(I.length);
  }
  const g = new THREE.BufferGeometry(), n = P.length / 3, last = ends.length - 1; g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(Int16Array.from(N), 4, true)); g.setAttribute('color', new THREE.BufferAttribute(Uint16Array.from(C, q => Math.min(65535, q + 0.5)), 4, true));
  g.setIndex(new THREE.BufferAttribute(n < 65536 ? Uint16Array.from(I) : Uint32Array.from(I), 1)); g.computeBoundingSphere(); return ranges(g, [0, ends[1]], [ends[last - 1], ends[last] - ends[last - 1]]);
}
