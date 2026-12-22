// Small helpers for the street surveys (tools/survey/*.mjs): walls, railings, gates as lists of boxes
// box: [s, e, half length along the street, half depth, y0, y1, colour, 1 = solid]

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
/** Transformer on two concrete poles. */
export const transformer = (s, e) => [[s - 1.4, e, 0.16, 0.16, 0, 9.4, '#9a9a94', 1], [s + 1.4, e, 0.16, 0.16, 0, 9.4, '#9a9a94', 1], [s, e, 1.7, 0.5, 3.9, 4.05, '#7a7d80', 0], [s, e, 0.8, 0.5, 4.05, 5.5, '#8a9094', 0], [s, e, 1.9, 0.08, 8.3, 8.5, '#6a6d70', 0]];
/** Electricity cabinet on the pavement. */
export const cabinet = (s, e, col = '#b8bcb6') => [[s, e, 0.45, 0.25, 0, 0.25, '#8f8b82', 1], [s, e, 0.42, 0.22, 0.25, 1.45, col, 1]];
/** The paving between a street and something that runs beside it at a changing distance: list of [s, distance] -> pave strips. side = -1 right. */
export const strip = (list, side, from, less = 0) => list.slice(1).flatMap(([s, d], i) => { const [s0, d0] = list[i], far = Math.min(d, d0) - less; return far > from + 0.3 ? [side < 0 ? [s0, s, -far, -from] : [s0, s, from, far]] : []; });
