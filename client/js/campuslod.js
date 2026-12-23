// The campus in few, large draws. world.js, buildings.js and the campus*.js modules hand over some 40 000 small geometries in 230 materials;
// this module sorts them while they come in:
//  - materials that differ only in colour, roughness or metal become one: plain ones look their values up in a small palette texture, the
//    textured ones of a family get a tint per corner;
//  - what stands in rooms goes into groups per building and storey, which are drawn only where somebody can see them;
//  - everything else (walls, roofs, yard, street) is one mesh per material, the heavy materials one mesh per material and building.
// Only the drawing is grouped: seats, colliders, floors and interaction points never depend on it.
import * as THREE from 'three';
import { Builder, Instancer, floorY } from './kit.js';

const REACH = 48, SLACK = 8;      // a room is drawn when the eye is at most this far from its building [m]; it stays until SLACK m further out
const HIGH = 72;                  // cupboards and whatever else shows in open doors and windows: as far as across the yard, or they come and go in plain view
const LINGER = 2;                // and this long after nobody could see it any more [s]: the camera swings in and out of a building while one walks along it
const SILL = 0.95;                // things below this height cannot be seen from the yard through the windows of an upper storey (sills 0.9 and 1.35 m, parapet 1.05 m)
const FAR = 760;                  // the campus as a whole: at medium quality the haze closes at 685 m (haze.js); with high quality it reaches as far as the haze does (see update)
const MANY = [6, 20000];          // from so many pieces with so many corners together a prototype stays instanced; fewer are merged (one draw less, a little memory more)
const PW = 64, PH = 8, GLOW = 1.5;      // places in the palette; the brightest light of its own that it can hold

/** Materials that share a texture, or whose textures are the same pattern in another tone. The first one lends its textures; k = room for tints lighter than it. */
const FAMILIES = {
  plaster: { of: ['ext', 'white', 'violet', 'violet2', 'wall', 'ceil', 'roof'], k: 1.25, roughness: 0.85 },
  concrete: { of: ['concrete', 'stair'], k: 1, roughness: 0.9 },
  wood: { of: ['wood', 'woodDark', 'brown'], k: 1 },
  ribs: { of: ['roofMetal', 'blueRoof', 'shedRoof'], k: 1, metalness: 0.25 },
  tiles: { of: ['floor', 'corrFloor'], k: 1 },
  road: { of: ['asphalt', 'streetAsphalt'], k: 1.75 },
};
const FAMILY = new Map(Object.entries(FAMILIES).flatMap(([name, f]) => f.of.map(m => [m, name])));
/** Parts of the buildings themselves: always drawn, even when a room asks for them (a few triangles each, but a draw per room group). */
const WIDE = new Set(['plaster', 'concrete', 'ribs', 'tiles', 'road', 'stone', 'brickWall', 'brick', 'pavers', 'path', 'grass', 'drain', 'tube', 'lamp', 'label', 'solar', 'glass']);
/** The heavy ones of what is always drawn: a mesh per building, so that the view and above all the shadow pass can leave the far buildings out. */
const SPLIT = new Set(['plain', 'plaster']);
/** What casts a sun shadow (tiles: they close the joints of the slabs; lit: the walls between the street shops). Flat things on the ground or on a wall do not, nor does anything in a room. */
const SHADE = new Set(['plain', 'lit', 'plaster', 'concrete', 'tiles', 'wood', 'ribs', 'stone', 'brickWall', 'solar', 'shopSigns']);
/** Prototypes that cast none outdoors either: the 128 seats of the stand. */
const CALM = new Set(['hallChair']);
/** Drawn after everything that stands on it: hidden ground costs no light and shadow then. */
const GROUND = new Set(['road', 'brick', 'pavers', 'path', 'grass', 'drain']);
/** Small equipment on benches: goes with the low things of its storey although a stand reaches higher. */
const SMALL = new Set(['chemSet', 'physSet', 'bioSet', 'microscope']);

const LIN = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const pixels = (image, w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(image, 0, 0, w, h); return g.getImageData(0, 0, w, h).data; };
/** Mean colour of a texture, linear. */
function tone(tex) { const p = pixels(tex.image, 32, 32), s = [0, 0, 0]; for (let i = 0; i < p.length; i += 4) for (let k = 0; k < 3; k++) s[k] += p[i + k]; return s.map(v => LIN(v / 255 / (p.length / 4))); }
/** Thin as a rod or no bigger than a flower pot. */
function fine(g) {
  let d; if (g.type === 'BoxGeometry') d = [g.parameters.width, g.parameters.height, g.parameters.depth]; else { g.computeBoundingBox(); d = g.boundingBox.getSize(new THREE.Vector3()).toArray(); }
  d.sort((a, b) => a - b); return d[1] <= 0.06 || d[2] <= 0.45;
}

/** Colour, roughness, metal and own light of all plain materials, one pixel each. */
class Palette {
  constructor() {
    const tex = (srgb) => { const t = new THREE.DataTexture(new Uint8Array(PW * PH * 4), PW, PH); if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
    this.colour = tex(true); this.light = tex(true); this.finish = tex(false); this.at = new Map();
    this.look = (o) => new THREE.MeshStandardMaterial({ map: this.colour, roughnessMap: this.finish, metalnessMap: this.finish, roughness: 1, metalness: 1, ...o });
  }
  /** The place (uv) of a look; null when the palette is full. */
  uv(color, rough, metal, opacity = 1, glow = null) {
    const hex = color.getHex(), g = glow ? glow.getHex() : 0, key = [hex, rough, metal, opacity, g].join(); let i = this.at.get(key);
    if (i === undefined) {
      i = this.at.size; if (i >= PW * PH) return null; this.at.set(key, i); const o = i * 4, put = (t, ...v) => { v.forEach((x, k) => { t.image.data[o + k] = Math.round(x); }); t.needsUpdate = true; };
      put(this.colour, hex >> 16, (hex >> 8) & 255, hex & 255, opacity * 255); put(this.finish, 0, rough * 255, metal * 255, 255); put(this.light, g >> 16, (g >> 8) & 255, g & 255, 255);
    }
    return [((i % PW) + 0.5) / PW, (Math.floor(i / PW) + 0.5) / PH];
  }
}

const BOX = new THREE.Box3(), VEC = new THREE.Vector3(); let turn = new Int32Array(4096);      // scratch (turn: the new number of each corner)
/** The corners and triangles of one mesh to be; grows as it is filled. 20 bytes a corner in the palette, 24–28 in textured families (three's own boxes: 32). */
class Stack {
  constructor(fam) { this.fam = fam; this.n = this.m = 0; this.size(256, 768); }
  size(n, m) {
    const grow = (a, T, l) => { const b = new T(l); if (a) b.set(a); return b; };
    if (n) { this.pos = grow(this.pos, Float32Array, n * 3); this.nor = grow(this.nor, Int8Array, n * 4); this.uv = grow(this.uv, this.fam.flat ? Uint16Array : Float32Array, n * 2); if (this.fam.tints) this.col = grow(this.col, Uint8Array, n * 4); }
    if (m) this.idx = grow(this.idx, Uint32Array, m);
  }
  room(n, m) { const N = this.pos.length / 3, M = this.idx.length, a = this.n + n, b = this.m + m; if (a > N || b > M) this.size(a > N ? Math.max(a, N * 2) : 0, b > M ? Math.max(b, M * 2) : 0); }
  /** A geometry in the look p (see CampusLod.paint). Left out: corners nobody uses, triangles without area, and what looks down on the floor it stands on (at or below `low`). */
  add(g, p, low = -Infinity) {
    const P = g.attributes.position.array, N = g.attributes.normal.array, U = g.attributes.uv?.array, I = g.index.array, n = P.length / 3, both = p.both && g.type !== 'BoxGeometry' ? 2 : 1, k = this.fam.flat ? 65535 : 1, c = p.cell;
    if (turn.length < n) turn = new Int32Array(n * 2); this.room(n * both, I.length * both);
    for (let s = 1; s >= (both > 1 ? -1 : 1); s -= 2) {      // s = −1: the back of an open surface
      turn.fill(-1, 0, n);
      for (let i = 0; i + 2 < I.length; i += 3) {
        const a = I[i] * 3, b = I[i + 1] * 3, d = I[i + 2] * 3; if (P[a + 1] <= low && P[b + 1] <= low && P[d + 1] <= low && N[a + 1] < -0.99) continue;
        const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[d] - P[a], vy = P[d + 1] - P[a + 1], vz = P[d + 2] - P[a + 2], cx = uy * vz - uz * vy, cy = uz * vx - ux * vz, cz = ux * vy - uy * vx; if (cx * cx + cy * cy + cz * cz < 1e-16) continue;
        for (let e = 0; e < 3; e++) {
          const v = I[i + (s > 0 ? e : 2 - e)]; let t = turn[v];
          if (t < 0) {
            t = turn[v] = this.n++; const q = v * 3, l = Math.hypot(N[q], N[q + 1], N[q + 2]) || 1; for (let j = 0; j < 3; j++) { this.pos[t * 3 + j] = P[q + j]; this.nor[t * 4 + j] = Math.round(N[q + j] / l * 127 * s); }
            let x = U ? U[v * 2] : 0, y = U ? U[v * 2 + 1] : 0; if (p.strip) [x, y] = p.strip[Math.min(p.strip.length - 1, Math.floor(x * p.strip.length))]; else if (p.uv) [x, y] = p.uv; else if (c) { x = c[0] + Math.min(1, Math.max(0, x)) * (c[2] - c[0]); y = c[1] + Math.min(1, Math.max(0, y)) * (c[3] - c[1]); }
            this.uv[t * 2] = x * k; this.uv[t * 2 + 1] = y * k; if (this.col) this.col.set(p.tint, t * 4);
          }
          this.idx[this.m++] = t;
        }
      }
    }
    return this;
  }
  /** All of another stack, moved by the matrix M (a turn about y, one scale). */
  copy(S, M) {
    const e = M.elements, k = Math.hypot(e[0], e[1], e[2]), o = this.n; this.room(S.n, S.m);
    for (let i = 0; i < S.n; i++) {
      const x = S.pos[i * 3], y = S.pos[i * 3 + 1], z = S.pos[i * 3 + 2], a = S.nor[i * 4], b = S.nor[i * 4 + 1], c = S.nor[i * 4 + 2], q = (o + i) * 3, r = (o + i) * 4;
      for (let j = 0; j < 3; j++) { this.pos[q + j] = e[j] * x + e[4 + j] * y + e[8 + j] * z + e[12 + j]; this.nor[r + j] = Math.round((e[j] * a + e[4 + j] * b + e[8 + j] * c) / k); }
    }
    this.uv.set(S.uv.subarray(0, S.n * 2), o * 2); if (this.col) this.col.set(S.col.subarray(0, S.n * 4), o * 4); for (let i = 0; i < S.m; i++) this.idx[this.m++] = S.idx[i] + o; this.n += S.n;
  }
  geometry() {
    const g = new THREE.BufferGeometry(), n = this.n, put = (k, a, size, norm) => g.setAttribute(k, new THREE.BufferAttribute(a.slice(0, n * size), size, norm));
    put('position', this.pos, 3, false); put('normal', this.nor, 4, true); put('uv', this.uv, 2, this.fam.flat); if (this.col) put('color', this.col, 4, true);
    g.setIndex(new THREE.BufferAttribute(n < 65536 ? new Uint16Array(this.idx.subarray(0, this.m)) : this.idx.slice(0, this.m), 1)); g.computeBoundingBox(); g.computeBoundingSphere(); return g;
  }
}

export class CampusLod {
  constructor(world) {
    this.W = world; this.groups = new Map(); this.houses = new Map(); this.paints = new Map(); this.fams = new Map(); this.casters = []; this.tag = null; this.area = ''; this.far = FAR; this.pal = new Palette(); const lod = this;
    /** Where the rest of the building code leaves its geometry; it notes for which room or part of the map each piece is. */
    this.b = new (class extends Builder { add(mat, g) { g = super.add(mat, g); if (lod.T) g.applyMatrix4(lod.T.M); g.userData.tag = lod.tag; return g; } })();
    this.inst = new (class extends Instancer {
      define(name, fn) { const b = new Builder(); fn(b); this.protos.set(name, { parts: [...b.parts], mats: [], tags: [] }); }
      place(...a) { if (lod.T) { const [n, x, y, z, yaw = 0, s = 1] = a, [X, Z] = lod.T.P(x, z); a = [n, X, y, Z, yaw + lod.T.a, s]; } super.place(...a); this.protos.get(a[0]).tags.push(lod.tag); }
    })();
    for (const n of Object.keys(FAMILIES)) this.family(n);      // (walls first: three.js draws by material, and they hide most of the rest)
    this.fam(this.pal.plain = this.pal.look({ name: 'plain' }), true); this.fam(this.pal.lit = this.pal.look({ name: 'lit', emissive: 0xffffff, emissiveMap: this.pal.light, emissiveIntensity: GLOW }), true); this.fam(this.pal.clear = this.pal.look({ name: 'clear', transparent: true }), true);
  }

  // ---------------------------------------------------------------- where things belong
  /** What follows stands in storey k of building b. */
  room(b, k = 0, { sill = SILL, reach = REACH } = {}) { this.tag = { b, k, sill, reach }; }
  /** What follows is a part of the map that is drawn by its distance alone; its rods and other small things only up to `detail` m. */
  part(name, reach = FAR, detail = 0) { this.tag = { name, reach, detail }; }
  /** What follows belongs to the whole campus. */
  all() { this.tag = null; }
  /** Runs fn as if outside of any room (curtains: seen from across the yard). */
  outside(fn) { const t = this.tag; this.tag = null; fn(); this.tag = t; }
  /** The group for high things of the present room, or the present part. */
  here() { return this.home(this.tag, {}); }
  /** Meshes made elsewhere that are to be switched with the present room or part. */
  hang(...list) { if (this.T) for (const o of list) o.applyMatrix4(this.T.M); this.here().root.add(...list); }

  group(key, spec) { let G = this.groups.get(key); if (!G) { G = { key, k: -1, open: false, reach: FAR, ...spec, on: true, rest: 0, root: new THREE.Group(), stacks: new Map(), sets: new Map(), box: new THREE.Box3() }; G.root.name = 'lod ' + key; G.root.matrixAutoUpdate = false; this.groups.set(key, G); } return G; }
  /** The group for something of family fam whose highest point is `top`. High things of all storeys go together: they show in the windows from below, low ones do not. */
  home(t, fam, top = Infinity, small = false) {
    if (t && t.k !== undefined && !fam.wide) { if (fam.print && t.reach === REACH) return this.group('prints', { reach: REACH }); const high = top - floorY(t.k) > t.sill; return this.group(t.b + (high ? ' up' : ' ' + t.k), { b: t.b, k: high ? -1 : t.k, reach: high ? Math.max(t.reach, HIGH) : t.reach }); }
    if (t?.name && (fam.split || !fam.wide)) return this.group(t.name + (small ? ' detail' : ''), { open: true, reach: small ? t.detail : t.reach });
    return this.group(fam.split ? this.area + ' shell' : 'campus', { open: true });
  }

  // ---------------------------------------------------------------- materials
  fam(mat, flat = false, tints = false) { let f = this.fams.get(mat); if (!f) this.fams.set(mat, f = { mat, flat, tints, wide: WIDE.has(mat.name), split: SPLIT.has(mat.name), shade: SHADE.has(mat.name), print: !!mat.map && !flat && !tints && !mat.transparent && !mat.alphaTest }); return f; }
  family(name) {
    const F = FAMILIES[name], first = this.W.M[F.of[0]], mat = first.clone(); mat.name = name; mat.color.setScalar(F.k); mat.vertexColors = true; for (const k of ['roughness', 'metalness']) if (F[k] !== undefined) mat[k] = F[k];
    const f = this.fam(mat, false, true); f.tone = tone(first.map); f.k = F.k; (this.join ||= {})[name] = f;
  }
  /** How a material is drawn: { fam, and what a corner needs: uv (palette), tint, cell (part of a sheet), strip (palette of a palette), both (open surface seen from both sides) }.
   *  In prototypes plaster counts as plain: table tops and paper are smooth. */
  paint(mat, proto = false) {
    const key = proto ? 'proto' : 'part', at = this.paints.get(mat) || this.paints.set(mat, {}).get(mat); if (at[key]) return at[key];
    const W = this.W, P = this.pal, name = FAMILY.get(mat.name), both = mat.side === THREE.DoubleSide, u = mat.userData; let p;
    if (name && (mat.name === 'streetAsphalt' || W.M[mat.name] === mat) && !(proto && name === 'plaster')) {
      const f = this.join[name], t = mat.map === W.M[FAMILIES[name].of[0]].map ? f.tone : tone(mat.map); p = { fam: f, both: both && f.mat.side !== THREE.DoubleSide, tint: [...['r', 'g', 'b'].map((c, i) => Math.round(Math.min(1, mat.color[c] * t[i] / f.tone[i] / f.k) * 255)), 255] };
    } else if (u.sheet) p = { fam: this.fam(u.sheet), cell: u.cell };
    else if (mat.name === 'palette') { const n = mat.map.image.width / 8, q = pixels(mat.map.image, n * 8, 8), c = new THREE.Color(); p = { fam: this.fam(P.plain), strip: Array.from({ length: n }, (_, i) => P.uv(c.setRGB(...[0, 1, 2].map(k => q[(i * 8 + 4 + n * 8 * 4) * 4 + k] / 255), THREE.SRGBColorSpace), mat.roughness, 0)) }; }
    else if (mat.isMeshStandardMaterial && !mat.isMeshPhysicalMaterial && mat !== W.tubeMaterial && mat !== W.lampMaterial && (proto && name === 'plaster' || !(mat.map || mat.normalMap || mat.emissiveMap || mat.alphaTest))) {
      const c = mat.color.clone(); if (mat.map) { const t = tone(mat.map); c.r *= t[0]; c.g *= t[1]; c.b *= t[2]; }
      const glow = mat.emissive.getHex() ? mat.emissive.clone().multiplyScalar(mat.emissiveIntensity / GLOW) : null; p = { fam: this.fam(mat.transparent ? P.clear : glow ? P.lit : P.plain), uv: P.uv(c, mat.roughness, mat.metalness, mat.transparent ? mat.opacity : 1, glow), both };
    }
    if (!p || p.uv === null || p.strip?.includes(null)) p = { fam: this.fam(mat) };      // (as it is: pictures, and everything once the palette is full)
    return at[key] = p;
  }

  // ---------------------------------------------------------------- filling
  stack(G, fam) { let s = G.stacks.get(fam); if (!s) G.stacks.set(fam, s = new Stack(fam)); return s; }
  /** Takes over what has been put into b and inst since the last call: the building `area`. */
  take(area) {
    this.area = area;
    for (const [mat, list] of this.b.parts) {
      const p = this.paint(mat);
      for (const g of list) {
        const t = mat.userData.part || g.userData.tag, room = t && t.k !== undefined; let top = -Infinity, big = false;
        if (room && !p.fam.wide) { const P = g.attributes.position.array; BOX.makeEmpty(); for (const i of g.index.array) BOX.expandByPoint(VEC.fromArray(P, i * 3)); top = BOX.max.y; BOX.getSize(VEC); big = p.fam.shade && VEC.y > 0.9 && Math.max(VEC.x, VEC.z) > 0.6 && top - floorY(t.k) > SILL; }      // as big as a cupboard: part of the building, it keeps the sun from the windows out
        this.stack(this.home(big ? null : t, p.fam, top, !!t?.detail && fine(g)), p.fam).add(g, p, room ? floorY(t.k) + 0.03 : 0.02);
      }
    }
    this.b.parts.clear();
    for (const [name, p] of this.inst.protos) {
      if (!p.mats.length) continue; const { parts, top } = this.proto(name);
      p.mats.forEach((m, i) => { const h = SMALL.has(name) ? -Infinity : m.elements[13] + top * Math.hypot(m.elements[0], m.elements[2]); for (const s of parts) { let G = this.home(p.tags[i], s.place, h); if (G.open && CALM.has(name)) G = this.group(G.key + ' calm', { open: true, calm: true, reach: G.reach }); (G.sets.get(s) || G.sets.set(s, []).get(s)).push(m); } }); p.mats = []; p.tags = [];
    }
  }
  /** A prototype as stacks, one per family. */
  proto(name) {
    const p = this.inst.protos.get(name); if (p.set) return p.set; const by = new Map();
    for (const [mat, list] of p.parts) { const q = this.paint(mat, true), s = by.get(q.fam) || by.set(q.fam, new Stack(q.fam)).get(q.fam); for (const g of list) s.add(g, q, 0.005); }
    const set = p.set = { parts: [...by.values()].filter(s => s.m), top: 0 }; for (const s of set.parts) { s.place = { ...s.fam, wide: s.fam.wide && s.fam.mat.name !== 'glass' }; for (let i = 0; i < s.n; i++) set.top = Math.max(set.top, s.pos[i * 3 + 1]); } p.parts = []; return set;
  }
  /** Everything has been handed over: makes the meshes. */
  finish() {
    const add = (G, mesh, fam) => { mesh.name = G.key + ' ' + (fam.mat.name || 'print'); mesh.castShadow = G.open && !G.calm && fam.shade; mesh.receiveShadow = true; mesh.matrixAutoUpdate = false; mesh.renderOrder = GROUND.has(fam.mat.name) ? 1 : fam.mat === this.pal.clear ? -1 : fam.mat.name === 'glass' ? -2 : fam.mat.name === 'curtain' ? -3 : 0; if (mesh.castShadow) this.casters.push({ mesh, box: (mesh.boundingBox || mesh.geometry.boundingBox).clone().expandByScalar(4) }); G.root.add(mesh); };      // (liquids after the glass round them, or they would look milky from some sides; both before the name tags of the people in front of them, which leave no depth)
    for (const G of this.groups.values()) {
      for (const [s, list] of G.sets) {
        if (list.length < MANY[0] || list.length * s.n < MANY[1]) { const t = this.stack(G, s.fam); for (const m of list) t.copy(s, m); continue; }
        const im = new THREE.InstancedMesh(s.geo ||= s.geometry(), s.fam.mat, list.length); list.forEach((m, i) => im.setMatrixAt(i, m)); im.computeBoundingBox(); im.computeBoundingSphere(); add(G, im, s.fam);
      }
      for (const s of G.stacks.values()) if (s.m) add(G, new THREE.Mesh(s.geometry(), s.fam.mat), s.fam);
      G.stacks.clear(); G.sets.clear(); G.root.updateMatrixWorld(true); G.box.setFromObject(G.root); if (G.b) { const B = this.houses.get(G.b) || this.houses.set(G.b, new THREE.Box3()).get(G.b); B.union(G.box); } this.W.root.add(G.root);
    }
    for (const B of this.houses.values()) { B.min.x -= 3.2; B.min.z -= 3.2; B.max.x += 3.2; B.max.z += 3.2; }      // (with the corridor)
    for (const p of this.inst.protos.values()) p.set = null; this.paints.clear();
  }

  // ---------------------------------------------------------------- every frame
  inside(b, e) { const B = this.houses.get(b); return e.x > B.min.x && e.x < B.max.x && e.z > B.min.z && e.z < B.max.z && e.y < B.max.y + 1; }
  /** Can somebody whose eye is at e see this group? hold = it is on already. */
  seen(G, e, hold) {
    const B = G.box; if (Math.hypot(Math.max(B.min.x - e.x, 0, e.x - B.max.x), Math.max(B.min.z - e.z, 0, e.z - B.max.z)) > (G.reach === FAR ? this.far : G.reach) + (hold ? SLACK : 0)) return false; if (G.k < 0) return true;
    const h = e.y - floorY(G.k), m = hold ? 0.3 : 0; return h > -0.5 - m && (h < 6.9 + m || !this.inside(G.b, e));      // low things: only from above their floor; in the building itself down to the next storey
  }
  /** Switches the groups for these eyes, dt s after the last time. */
  update(eyes, dt = 0) {
    this.far = Math.max(FAR, this.W.scene?.fog?.far || 0);
    for (const G of this.groups.values()) { let v = false; for (const e of eyes) if (this.seen(G, e, G.on)) { v = true; break; } G.rest = v ? LINGER : G.rest - dt; v = G.rest > 0; if (v !== G.on) G.on = G.root.visible = v; }
    // The sun's shadow map covers 32 m round the camera. three.js asks for spheres only, and those of whole areas reach into it from everywhere: here their boxes are asked (where the sun's box was in the last picture, hence the 4 m more).
    const sun = this.sun ||= this.W.scene.children.find(o => o.isDirectionalLight && o.castShadow); if (sun) { const F = sun.shadow.getFrustum(); for (const c of this.casters) c.mesh.castShadow = F.intersectsBox(c.box); }
  }
  /** Names of the groups that are drawn now (for tests). */
  on() { return [...this.groups.values()].filter(G => G.on).map(G => G.key); }
}
