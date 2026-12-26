// Small helpers for the street surveys (tools/survey/*.mjs): walls, railings, gates as lists of boxes
// box: [s, e, half length along the street, half depth, y0, y1, colour, 1 = solid]   (solid 2 = heap, 3 = planks, 4 = round lamp globe, 11 and more = a fence of client/js/streetbits.js instead of a bare box: use fence() for those)

/** Plain garden wall with a coping of tiles or stone. */
export const wall = (a, b, e, h, col, cope = '#9a4a33') => [[(a + b) / 2, e, (b - a) / 2, 0.13, 0, h, col, 1], [(a + b) / 2, e, (b - a) / 2 + 0.04, 0.24, h, h + 0.12, cope, 0]];
/** Pillars with iron rails between them on a low plinth. o: {post, plinth, bar, ph: height of the plinth, h: height of the pillars, step, gap: distance of the bars, w: half width of a pillar} */
export const rails = (a, b, e, { post = '#e6d6a8', plinth = '#cdb98a', bar = '#3a3a3a', ph = 0.55, h = 2.1, step = 2.5, gap = 0.3, w = 0.2 } = {}) => {
  const n = Math.max(1, Math.round((b - a) / step)), m = (a + b) / 2, l = (b - a) / 2, top = h - 0.35, out = [[m, e, l, 0.12, 0, ph, plinth, 1], [m, e, l, 0.02, ph + 0.12, ph + 0.17, bar, 0], [m, e, l, 0.02, top - 0.05, top, bar, 1]];
  for (let i = 0; i <= n; i++) out.push([a + (b - a) * i / n, e, w, w, 0, h, post, 1], [a + (b - a) * i / n, e, w + 0.05, w + 0.05, h, h + 0.09, post, 0]);
  for (let s = a + gap; s < b; s += gap) out.push([+s.toFixed(2), e, 0.012, 0.012, ph, top + 0.14, bar, 0]);
  return out;
};
/** Two gate pillars, leaves shut (open: false) or folded back into the yard (open: true). in = +1 / -1: the way into the yard along e. */
export const gate = (a, b, e, { post = '#e6d6a8', h = 2.7, w = 0.3, leaf = '#2a2c30', lh = 2.1, open = true, cap = null } = {}) => {
  const d = Math.sign(e), l = (b - a) / 2 - w, out = [a, b].flatMap(s => [[s, e, w, w, 0, h, post, 1], [s, e, w + 0.08, w + 0.08, h, h + 0.12, cap || post, 0]]);
  for (const [s, k] of [[a + w, 1], [b - w, -1]]) {
    if (open) { out.push([s + k * 0.05, e + d * l / 2, 0.03, l / 2, 0.12, 0.2, leaf, 1], [s + k * 0.05, e + d * l / 2, 0.03, l / 2, lh - 0.08, lh, leaf, 1]); for (let i = 0; i <= 8; i++) out.push([s + k * 0.05, e + d * l * i / 8, 0.02, 0.02, 0.12, lh, leaf, 0]); }
    else { out.push([s + k * l / 2, e, l / 2, 0.03, 0.12, 0.2, leaf, 1], [s + k * l / 2, e, l / 2, 0.03, lh - 0.08, lh, leaf, 1]); for (let i = 0; i <= 8; i++) out.push([s + k * l * i / 8, e, 0.02, 0.02, 0.12, lh, leaf, 0]); }
  }
  return out;
};
/** Fences drawn by the game itself (client/js/streetbits.js, the same names and the same order as FENCES there); from s = a to b, e metres beside the line.
 *  camp = long yellow barracks wall with pillars, brick = bare brick wall, bougain = brick wall under bougainvillea, site = corrugated sheet round a building site, barrier = red and white concrete blocks,
 *  arrows = the same with blue arrow boards, laterite = low wall of laterite, rail = low wall with iron railing, gate = green iron gate between two pillars,
 *  blocks = bare grey blocks, bricks = like brick, but in the colour that is given (brick is always red-brown), net = wire netting on thin posts,
 *  vine = NO wall: a creeper with pink flowers that hangs from the height h over a wall or gate that is there already; col tints it ('#ffffff' as painted).
 *  h = height (m), col = colour, gates = [[from, to], …] shut iron gates in it, gaps = [[from, to], …] open places. Example for V.boxes: ...fence('camp', 0, 140, 9.2, { gates: [[60, 66]] }) */
export const FENCE_KINDS = ['camp', 'brick', 'bougain', 'site', 'barrier', 'arrows', 'laterite', 'rail', 'gate', 'blocks', 'bricks', 'net', 'vine'], FENCE_LOOK = { camp: ['#dcbd78', 2.5], brick: ['#a5583f', 1.9], bougain: ['#a5583f', 1.8], site: ['#3f8088', 2.2], barrier: ['#d8d4c8', 0.85], arrows: ['#d8d4c8', 0.85], laterite: ['#9c6040', 0.9], rail: ['#d9cfae', 2], gate: ['#3f6b52', 2.3], blocks: ['#908d85', 1.6], bricks: ['#99573f', 1.9], net: ['#8f9490', 1.35], vine: ['#ffffff', 2] };
export const fence = (kind, a, b, e, { h, col, gates = [], gaps = [], gateCol } = {}) => {
  const look = FENCE_LOOK[kind]; if (!look) throw new Error('unknown fence ' + kind); const piece = (k, s0, s1, H, c) => [+((s0 + s1) / 2).toFixed(2), e, +((s1 - s0) / 2).toFixed(2), 0.13, 0, H, c, 11 + FENCE_KINDS.indexOf(k)], out = []; let s = a;
  for (const [s0, s1, k] of [...gates.map(g => [...g, 'gate']), ...gaps].sort((x, y) => x[0] - y[0])) { if (s0 - s > 0.4) out.push(piece(kind, s, s0, h || look[1], col || look[0])); if (k) out.push(piece('gate', s0, s1, Math.min(h || look[1], 2.4), gateCol || FENCE_LOOK.gate[0])); s = s1; }
  if (b - s > 0.4) out.push(piece(kind, s, b, h || look[1], col || look[0])); return out;
};
export const campWall = (a, b, e, o) => fence('camp', a, b, e, o), brickWall = (a, b, e, o) => fence('brick', a, b, e, o), flowerWall = (a, b, e, o) => fence('bougain', a, b, e, o), siteFence = (a, b, e, o) => fence('site', a, b, e, o), barriers = (a, b, e, { arrows = false, ...o } = {}) => fence(arrows ? 'arrows' : 'barrier', a, b, e, o), lateriteWall = (a, b, e, o) => fence('laterite', a, b, e, o), ironGate = (a, b, e, o) => fence('gate', a, b, e, o),
  blockWall = (a, b, e, o) => fence('blocks', a, b, e, o), tintWall = (a, b, e, o) => fence('bricks', a, b, e, o), netFence = (a, b, e, o) => fence('net', a, b, e, o), creeper = (a, b, e, o) => fence('vine', a, b, e, o);
/** Transformer on two concrete poles. */
export const transformer = (s, e) => [[s - 1.4, e, 0.16, 0.16, 0, 9.4, '#9a9a94', 1], [s + 1.4, e, 0.16, 0.16, 0, 9.4, '#9a9a94', 1], [s, e, 1.7, 0.5, 3.9, 4.05, '#7a7d80', 0], [s, e, 0.8, 0.5, 4.05, 5.5, '#8a9094', 0], [s, e, 1.9, 0.08, 8.3, 8.5, '#6a6d70', 0]];
/** Electricity cabinet on the pavement. */
export const cabinet = (s, e, col = '#b8bcb6') => [[s, e, 0.45, 0.25, 0, 0.25, '#8f8b82', 1], [s, e, 0.42, 0.22, 0.25, 1.45, col, 1]];
/** The paving between a street and something that runs beside it at a changing distance: list of [s, distance] -> pave strips. side = -1 right. */
export const strip = (list, side, from, less = 0) => list.slice(1).flatMap(([s, d], i) => { const [s0, d0] = list[i], far = Math.min(d, d0) - less; return far > from + 0.3 ? [side < 0 ? [s0, s, -far, -from] : [s0, s, from, far]] : []; });
/** Dark green lamp post in the middle of a divided street: three arms and four white globes (Phố Thanh Vị). round: real balls that shine at night (solid 4) instead of two boxes each. */
export const globeLamp = (s, e, h = 4.7, col = '#1f4a3c', { round = false } = {}) => { const ball = (a, b, y) => round ? [[a, b, 0.24, 0.24, y - 0.24, y + 0.27, '#f2f0ea', 4]] : [[a, b, 0.24, 0.24, y - 0.12, y + 0.16, '#f2f0ea', 0], [a, b, 0.17, 0.17, y - 0.24, y + 0.27, '#f2f0ea', 0]]; return [[s, e, 0.17, 0.17, 0, 0.9, col, 1], [s, e, 0.07, 0.07, 0.9, h, col, 0], [s, e, 0.8, 0.03, h - 0.75, h - 0.68, col, 0], [s, e, 0.03, 0.55, h - 0.95, h - 0.88, col, 0], ...ball(s, e, h + 0.25), ...ball(s - 0.8, e, h - 0.4), ...ball(s + 0.8, e, h - 0.4), ...ball(s, e + 0.55, h - 0.6)]; };
/** Parasol of a street stall; col2 = every other stripe. */
export const parasol = (s, e, col = '#b9b2a4', col2 = null, r = 1.2, h = 2.1) => [[s, e, 0.03, 0.03, 0, h + 0.4, '#8f9498', 0], [s, e, r, r, h, h + 0.12, col, 0], [s, e, r * 0.72, r * 0.72, h + 0.12, h + 0.27, col2 || col, 0], [s, e, r * 0.36, r * 0.36, h + 0.27, h + 0.42, col, 0]];
/** Roof of sheet metal on posts over a stall: s from a to b, e from e0 to e1. */
export const canopy = (a, b, e0, e1, col = '#7f8a8c', h = 2.6) => [[(a + b) / 2, (e0 + e1) / 2, (b - a) / 2, Math.abs(e1 - e0) / 2, h, h + 0.1, col, 0], ...[a + 0.1, b - 0.1].flatMap(s => [e0, e1].map(e => [s, e, 0.05, 0.05, 0, h, '#8f9498', 1]))];
