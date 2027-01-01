// A7 the pavement in front of the school, A9 the bare tower of phố Sơn Lộc, A10 two empty billboards and a roof, A13 the mouth of the lane Làng Thanh Vị.
export default function (K) {
  const near = (x, z, X, Z, r) => Math.hypot(x - X, z - Z) < r;
  // ---- A7: no bushes on the way, the lamp at the edge of the asphalt
  for (const r of K.roads(r => r.sf?.ld && String(r.sf.ld) === ',scrub' && r.p.some(p => near(p[0] / 10, p[1] / 10, 116.5, -80.7, 1.5)))) { r.sf.ld = 0; r.sf.lw = 0; }
  { let n = 0; for (const c of K.cells.values()) if (c.lr) c.lr = c.lr.filter(([kind, ...q]) => { const x = q.reduce((s, p) => s + p[0], 0) / q.length / 10, z = q.reduce((s, p) => s + p[1], 0) / q.length / 10, e = 96 + (8 - z) * 0.231; if (kind !== 'scrub' || z < -82 || z > 12 || x > e || x < e - 14) return true; n++; return false; }); console.log('A7 bushes', n); }
  for (const c of K.cells.values()) for (const l of c.lp || []) if (near(l[0] / 10, l[1] / 10, 101, -48.8, 0.5)) { l[0] = K.R1(105.15); l[1] = K.R1(-47.85); }
  // ---- A9: 22 x 14 m, seven storeys: a real house front instead of a box with ten windows
  { const X = 332.1, Z = -496.4, u = [-0.8625, 0.5061], v = [-0.5061, -0.8625], P = (a, b) => [X + u[0] * a + v[0] * b, Z + u[1] * a + v[1] * b], n = K.drop(['box'], (x, z) => { const a = (x - X) * u[0] + (z - Z) * u[1], b = (x - X) * v[0] + (z - Z) * v[1]; return Math.abs(a) < 11.8 && Math.abs(b) < 7.8; });
    const c = K.cell(X, Z), old = K.drop(['buildings'], (x, z) => near(x, z, X, Z, 6)); K.house([P(-11, 7), P(11, 7), P(11, -7), P(-11, -7)], { f: '2020', sv: 1, a: { lv: 7, c: '#e9ebea', t: 'f', g: 7, u: 3, s: -1, rc: '#c4c8c8', uc: '#4f6474', o: { flank: 'p', ac: 2 } } }); void c; console.log('A9 boxes', n, 'houses', old); }
  // ---- A10: words on the two boards; the vaulted roof of sheet steel that lay over the neighbours goes, the house keeps its own
  { const n = K.drop(['box'], (x, z, b) => near(x, z, 39.5, -2733.5, 11) && b[6] > 11.5 && /7a7c80|8a2f35/i.test(b[8])); console.log('A10 roof', n);
    const face = (X, Z, hu, y0, y1, words, bg, fg, side = 1) => { const b = K.cells.size && [...K.cells.values()].flatMap(c => c.box || []).find(b => near(b[0] / 10, b[1] / 10, X, Z, 0.3) && Math.abs(b[4] - hu) < 0.05); if (!b) throw new Error('board ' + X); const dx = b[2] * side, dz = b[3] * side; K.text(b[0] / 10 - dz * (b[5] + 0.03), b[1] / 10 + dx * (b[5] + 0.03), dx, dz, hu - 0.06, y0, y1, words, bg, fg); };
    for (const s of [1, -1]) { face(40.2, -2726, 2.45, 5.78, 8.42, 'AN TOÀN GIAO THÔNG|LÀ HẠNH PHÚC|CỦA MỌI NHÀ', '#14509a', '#ffffff', s); face(410, -592.4, 3.8, 2.96, 4.94, 'PHỐ SƠN LỘC|XANH – SẠCH – ĐẸP', '#1f7a4a', '#fff4c0', s); } }
  // a roof turret at -1029, 156 that hung in the air: the house below has one storey
  K.drop(['box'], (x, z, b) => near(x, z, -1029, 156.1, 0.5) && b[6] > 12);
  // ---- A13: the gate, 13 m behind the kerb, 6 m wide; the mouth widens from 4.5 to 11 m; nothing stands in it
  { const n = K.drop(['box'], (x, z, b) => near(x, z, -1006.7, 135, 5.2) && /cfc4a8|d8ceb0|c8c49c|8f9498|d8323a|e3c02a/i.test(b[8])), t = K.drop(['tree', 'pl', 'pp', 'tr', 'lp', 'lt'], (x, z) => near(x, z, -1004.5, 136.5, 9)); console.log('A13 boxes', n, 'trees', t);
    const d = [0.9564, 0.2920], u = [0.2920, -0.9564], o = [-995.4 - d[0] * 18.6, 139.3 - d[1] * 18.6], P = (a, b) => [o[0] + u[0] * a + d[0] * b, o[1] + u[1] * a + d[1] * b], wall = '#e3b3a0', red = '#a8402f';
    for (const s of [-1, 1]) { const p = P(s * 3.4, 0); K.box(...p, ...u, 0.36, 0.36, 0, 3.9, wall, 1); K.box(...p, ...u, 0.44, 0.44, 0, 0.5, '#8f7a70', 0); K.box(...p, ...u, 0.44, 0.44, 3.9, 4.05, '#efe0cc', 0); }
    K.box(...o, ...u, 3.04, 0.22, 3.55, 4.4, wall, 0); K.box(...o, ...u, 3.9, 0.42, 4.4, 4.5, '#efe0cc', 0); K.roof(...o, ...u, 4.15, 0.85, 4.5, 0.7, 0.35, 0.85, red); K.text(...P(0, 0), ...u, 2.7, 3.62, 4.32, 'LÀNG THANH VỊ', '#c62f2c', '#ffe27a', 0.24);
    K.area('clear', [P(-6, -6), P(6, -6), P(9, 14), P(-9, 14)]);
    for (const r of K.roads(r => r.n === 'Đường Thủ Trung' && r.p.some(p => near(p[0] / 10, p[1] / 10, -995.4, 139.3, 0.3)))) { let L = 0; for (let i = 1; i < r.p.length; i++) L += Math.hypot(r.p[i][0] - r.p[i - 1][0], r.p[i][1] - r.p[i - 1][1]) / 10; const end = near(r.p.at(-1)[0] / 10, r.p.at(-1)[1] / 10, -995.4, 139.3, 0.3), te = [[L - 19, 4.5], [L - 12, 6], [L - 5.2, 11]]; r.te = end ? te : te.map(([s, w]) => [L - s, w]).reverse(); r.te = r.te.map(([s, w]) => [+s.toFixed(1), w]); r.tek = 1; }
  }
}
