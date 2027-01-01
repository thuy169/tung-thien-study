// DearBloom Photobooth (13 LKV-12): the grey back of house 13 in the row LKV-12 nam becomes a shop of its own on the inner street (client/js/nt/dearbloom.js); the front part on the avenue stays a town house with the same name on its board.
export default function (K) {
  const R = [[-411, -3089.8], [-415.8, -3089.3], [-416.9, -3101], [-412.1, -3101.5]], deep = 7.6, c = K.cell(-413.9, -3095.4);
  const h = c.buildings.find(b => b.hud && Math.abs(b.r.reduce((s, p) => s + p[0], 0) / b.r.length / 10 + 413.95) < 0.4 && Math.abs(b.r.reduce((s, p) => s + p[1], 0) / b.r.length / 10 + 3095.4) < 3.9); if (!h) throw new Error('DearBloom: house not found'); if ((c.lm || []).some(l => l[0] === 'ntdear')) return 'there already';
  const u = [R[2][0] - R[3][0], R[2][1] - R[3][1]], w = Math.hypot(...u), U = u.map(v => v / w), v = [R[0][0] - R[3][0], R[0][1] - R[3][1]], l = Math.hypot(...v), V = v.map(q => q / l), P = (a, d) => [R[3][0] + U[0] * a + V[0] * d, R[3][1] + U[1] * a + V[1] * d];
  h.r = [R[0], R[1], P(w, deep), P(0, deep)].map(p => p.map(q => Math.round(q * 10))); Object.assign(h.a, { lv: 3, t: 'f', rc: '#a9a59c', g: 5, c: '#efe6d6', bc: '#efe6d6', fc: '#8a4b22', b: 0.95 }); h.a.o.hut = 1;
  K.drop(['tree', 'lt', 'pl', 'pp'], (x, z) => { const q = [x - R[3][0], z - R[3][1]], a = q[0] * U[0] + q[1] * U[1], d = q[0] * V[0] + q[1] * V[1]; return a > -0.6 && a < w + 0.6 && d > -2.4 && d < deep; });
  (c.lm ||= []).push(['ntdear', +R[3][0].toFixed(2), +R[3][1].toFixed(2), ...[...U, ...V].map(q => +q.toFixed(5)), [[P(0, 0), P(w, 0), P(w, deep), P(0, deep)].map(p => p.map(q => Math.round(q * 10)))]]); return 'DearBloom: width ' + w.toFixed(2);
}
