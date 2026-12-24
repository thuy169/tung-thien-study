// The historic places of Sơn Tây modelled one by one. Where they stand: tools/survey/zz-heritage.mjs (outlines © OpenStreetMap contributors and
// positions read off satellite pictures); how they look: photographs, only looked at (see MAP-NGUON-DU-LIEU.md). One file per place.
import * as THREE from 'three';
import { Frame } from '../kit.js';
import { Mesher, tiles } from '../townkit.js';
import { words, patterns } from '../landkit.js';
import { skins } from './art.js';
import { Old, FLAT } from './kit.js';
import dinhmongphu, { WORDS as W1 } from './dinhmongphu.js';
import conglang, { WORDS as W2 } from './conglang.js';
import chuamia, { WORDS as W3 } from './chuamia.js';
import dinhdongsang, { WORDS as W4 } from './dinhdongsang.js';
import langngoquyen, { WORDS as W5 } from './langngoquyen.js';
import nhathosontay, { WORDS as W6 } from './nhathosontay.js';
import nhathosonloc, { WORDS as W7 } from './nhathosonloc.js';
import denva, { WORDS as W8 } from './denva.js';
import svd, { WORDS as W9 } from './svd.js';
// public buildings and the flower garden round the citadel: tools/survey/zz-sites.mjs
import vanhoa, { WORDS as W10 } from './vanhoa.js';
import ubnd, { WORDS as W11 } from './ubnd.js';
import pdc11, { WORDS as W12 } from './pdc11.js';
import vuonhoa, { WORDS as W13 } from './vuonhoa.js';
import nth, { WORDS as W14 } from './nth.js';
import nganhang, { WORDS as W15 } from './nganhang.js';
// the crossroads at the hospital with everything round it (nt/plan.js), the humped bridge of Phố Chùa Thông
import { NT } from '../nt/index.js';

export const SITES = { dinhmongphu: [dinhmongphu, W1], conglang: [conglang, W2], chuamia: [chuamia, W3], dinhdongsang: [dinhdongsang, W4], langngoquyen: [langngoquyen, W5], nhathosontay: [nhathosontay, W6], nhathosonloc: [nhathosonloc, W7], denva: [denva, W8], svd: [svd, W9],
  vanhoa: [vanhoa, W10], ubnd: [ubnd, W11], pdc11: [pdc11, W12], vuonhoa: [vuonhoa, W13], nth: [nth, W14], nganhang: [nganhang, W15], ...NT };
/** Small things are drawn up to this distance (metres) from the site's own middle. */
const NEAR = 130;
const floors = new Set();      // floors stay in the world when a cell is taken out, so they are laid once only

/** Skins named 'terra+', 'lane++' …: paving over mapped lanes; pulled towards the eye so that it never flickers with them. */
const OVER = new Map(), skinOf = (M, name) => { const n = name.replace(/\+/g, ''), k = name.length - n.length; if (!k) return M[n]; if (!OVER.has(name)) { const m = M[n].clone(); m.polygonOffset = true; m.polygonOffsetFactor = m.polygonOffsetUnits = -3 - 2 * k; m.name = name; OVER.set(name, m); } return OVER.get(name); };

/** lm = [kind, x, z, ux, uz, vx, vz, footprints] as in the map data. */
export function* heritageSteps(ctx, [kind, x, z, ux, uz, vx, vz, marks]) {
  const [fn, list, spot] = SITES[kind], T = list?.length ? words(list) : null, SH = ctx.SH, M = { ...skins(), plain: SH.plain, tiled: SH.tiled, lane: SH.brick, pave: SH.paver, lawn: SH.lawn, water: SH.water, cement: SH.yard, asphalt: SH.asphalt };
  const S = { front: new Mesher(), pat: new Mesher(), text: new Mesher(), pave: new Mesher(), paint: new Mesher(), skin: {}, near: {}, close: false, textUV: T ? T.uv : () => [0, 0, 1, 1], textMat: T?.mat, kind, first: !floors.has(kind) }; floors.add(kind);
  const it = fn(new Old(ctx, new Frame(x, z, ux, uz, -uz * vx + ux * vz > 0 ? 1 : -1), S)); if (it?.next) yield* it; yield;      // (the biggest places are built in steps of their own)
  const put = (root, L) => { for (const [name, m] of Object.entries(L)) for (const q of m.p.length ? tiles(m) : []) { const o = q.build(skinOf(M, name), { cast: !FLAT.has(name.replace(/\+/g, '')) && name !== 'glass' && name !== 'lamp' }); o.name = name; if (q !== m) o.userData.tile = true; if (name === 'glass') o.renderOrder = 3; root.add(o); } };
  put(ctx.root, S.skin); yield; const close = new THREE.Group(); close.name = 'close-' + kind; put(close, S.near);
  const all = (marks || []).flat(), mid = all.length ? all.reduce((a, p) => [a[0] + p[0] / 10 / all.length, a[1] + p[1] / 10 / all.length], [0, 0]) : [x, z], far = all.reduce((a, p) => Math.max(a, Math.hypot(p[0] / 10 - mid[0], p[1] / 10 - mid[1])), 0);
  if (close.children.length) { ctx.root.add(close); const [cx, cz] = spot ? new Frame(x, z, ux, uz, -uz * vx + ux * vz > 0 ? 1 : -1).p(...spot.at) : mid; (ctx.town.close ||= []).push({ g: close, x: cx, z: cz, r: spot ? spot.r : NEAR + far }); }      // spot: { at: [u, v], r } where the small things of a wide site are, and from how far they are drawn
  for (const [m, mat, opt] of [[S.front, SH.front], [S.pat, patterns()], [S.text, T?.mat, { cast: false }], [S.pave, SH.paver, { cast: false }], [S.paint, SH.paint, { cast: false }]]) if (m.p.length && mat) ctx.root.add(m.build(mat, opt));
  if (T) ctx.town.own.push(T.mat);
}
