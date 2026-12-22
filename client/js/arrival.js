// Where a jump lands, and what the place you stand in is called.
import { pointInPoly } from './kit.js';
import { inWater } from './boats.js';
import { EAST } from './roads.js';

/** Bearing (player yaw) from one spot towards another. */
export const yawTo = (x, z, tx, tz) => Math.atan2(x - tx, z - tz);

/**
 * A safe spot for a travel point p = { x, z, y?, yaw, look?: [x, z] }: open ground (no wall, house, tree, post or water), room to walk away,
 * and nothing right in front of the eyes. With `look` the player faces that building.
 */
export function landing(world, region, p) {
  if (p.room) return { x: p.x, z: p.z, y: p.y, yaw: p.yaw, moved: 0, ok: true };
  const C = world.coll, y0 = (p.y || 0) + 0.5, level = (x, z) => world.heightAt(x, z, y0);
  const free = (x, z, y, pad) => !C.pointBlocked(x, y + 0.45, z, pad) && !C.pointBlocked(x, y + 1.0, z, pad) && !C.pointBlocked(x, y + 1.6, z, pad);
  const cost = (x, z) => {
    const y = level(x, z); if (!free(x, z, y, 0.6) || region?.houseAt(x, z)) return Infinity;
    if (y < 0.12 && (inWater(x, z) || region?.waterAt(x, z))) return Infinity;
    let open = 0; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; let n = 0; for (const d of [1, 2, 3]) if (free(x + Math.cos(a) * d, z + Math.sin(a) * d, level(x + Math.cos(a) * d, z + Math.sin(a) * d), 0.3)) n++; else break; if (n === 3) open++; }
    if (open < 3) return Infinity;
    const yaw = p.look ? yawTo(x, z, ...p.look) : p.yaw || 0, fx = -Math.sin(yaw), fz = -Math.cos(yaw), far = p.look ? Math.min(7, Math.hypot(p.look[0] - x, p.look[1] - z) - 3) : 6; let c = Math.hypot(x - p.x, z - p.z);
    for (let s = 0.8; s < far; s += 0.4) if (C.pointBlocked(x + fx * s, y + 1.5, z + fz * s, 0.22)) { c += 14 - s; break; }
    return c;
  };
  let best = null, bc = cost(p.x, p.z); if (bc < 1) best = [p.x, p.z];
  if (!best) for (let r = 0; r <= 30; r += 1.5) {
    if (best && r > bc) break;
    const n = r ? Math.max(8, Math.round(r * 2.2)) : 1; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, x = p.x + Math.cos(a) * r, z = p.z + Math.sin(a) * r, c = cost(x, z); if (c < bc || (c < Infinity && !best)) { bc = c; best = [x, z]; } }
  }
  const ok = !!best, [x, z] = best || [p.x, p.z];
  return { x, z, y: level(x, z), yaw: p.look ? yawTo(x, z, ...p.look) : p.yaw, moved: Math.hypot(x - p.x, z - p.z), ok };
}

// Named grounds, from the outlines in OpenStreetMap (game coordinates). Circles [x, z, r] where the map has only a point.
const AREAS = [
  ['Đình Mông Phụ', [[-4742.5, -3179.1], [-4745.2, -3156.6], [-4763.2, -3148.8], [-4766.8, -3144], [-4769.1, -3130.3], [-4796, -3137.2], [-4793.4, -3168.1], [-4787.3, -3167.9], [-4786.2, -3178.8], [-4770.5, -3176.1], [-4769.3, -3182.7]]],
  ['Chùa Mía', [[-5207.5, -3237.4], [-5197.1, -3232.8], [-5216.4, -3202.4], [-5226.1, -3209.3], [-5278.4, -3242.5], [-5314.3, -3266.5], [-5299.7, -3297.7], [-5258.1, -3273.7]]],
  ['Đình Đông Sàng', [[-5215.8, -3287.8], [-5206.6, -3310.9], [-5164.2, -3293.1], [-5138.5, -3282.7], [-5157.5, -3259.9], [-5173.8, -3267]]],
  ['Chợ Mía', [[-5201.4, -3359.4], [-5192.5, -3351.6], [-5116.4, -3314.7], [-5139.8, -3288.8], [-5176.4, -3304.6], [-5211.3, -3317.4], [-5227.5, -3338.5]]],
  ['Sân vận động Sơn Tây', [[-859.9, -3320.9], [-810.9, -3233.8], [-706, -3266.3], [-693.3, -3295.7], [-746.4, -3390.1], [-830, -3371.1]]],
  ['Trung tâm Văn hóa – Thể thao Sơn Tây', [[-930.1, -3682.1], [-935.2, -3749.9], [-995, -3745.5], [-991.7, -3679]]],
  ['Nhà Thiếu nhi Sơn Tây', [[-935.1, -3657.3], [-939.7, -3676.9], [-973.5, -3668.8], [-968.1, -3645.7], [-952.8, -3649.3], [-953.7, -3652.8]]],
  ['Nhà thi đấu thể thao Sơn Tây', [[-944.2, -3763.2], [-946.6, -3791.6], [-987.4, -3788.2], [-985.4, -3759.8]]],
  ['Quảng trường Trung tâm Văn hóa – Thể thao', [[-910.6, -3653.4], [-916.9, -3793.4], [-944.3, -3791.3], [-934, -3653.7]]],
  ['Trụ sở UBND phường Sơn Tây', [[-713.8, -3931.7], [-683.9, -3931.6], [-671.5, -3929.8], [-613.9, -3935.6], [-577.3, -3938.3], [-580.2, -3973.7], [-583.5, -3987.5], [-588.3, -4010.2], [-625.2, -4006.8], [-650, -4004], [-683.9, -3993.9], [-711.4, -3975], [-718.7, -3960.9]]],
  ['Vườn hoa – Tượng đài Ngô Quyền', [[-811.1, -3923.8], [-805.1, -3893.1], [-791.7, -3897.5], [-745.7, -3920.5], [-736.5, -3936.8], [-736.3, -3953], [-756, -3980.4], [-781.6, -3959.5], [-815, -3942]]],
  ['Nhà thờ Sơn Tây', [[-847.2, -4109], [-840, -4100.4], [-827.9, -4110.5], [-822.5, -4104], [-789.7, -4131.6], [-806, -4151.1], [-840, -4122.5], [-836.3, -4118.2]]],
   ['Nhà thờ Sơn Lộc', [-62, -288, 58]], ['Đền Và', [-2183, -2408, 62]], ['Lăng Ngô Quyền', [-4622, -1645, 78]], ['Cổng làng Mông Phụ', [-4526, -3206, 26]],
  ['Chợ Nghệ', [[-450.7, -3757.5], [-379.4, -3766.8], [-375.2, -3733.7], [-333.1, -3595.9], [-430.1, -3585.3]]],
  ['Bến xe Sơn Tây', [[253, -3209.1], [288.4, -3296.2], [346.1, -3272.9], [310.7, -3185.8]]],
  ['Bến xe buýt Xuân Khanh', [-4091, 2680, 46]],
  ['Trường THPT Tùng Thiện cũ', [[356.9, -894.1], [409.5, -828.6], [383.4, -790.4], [323.1, -743.2], [262.5, -818.3]]],
  ['Vườn hoa ngã ba Chùa Thông', [[333.2, -3454.7], [346, -3516.6], [350.5, -3528.2], [358.4, -3531.4], [439, -3526], [440, -3514.8], [391.3, -3490.6], [353.5, -3458]]],
];
const inArea = (a, x, z) => (Array.isArray(a[0]) ? pointInPoly(x, z, a) : Math.hypot(x - a[0], z - a[1]) < a[2]);
const DUONG_LAM = [-4960, -3180, 720];
const segDist = (p, x, z) => { let d = Infinity; for (let i = 0; i < p.length - 1; i++) { const A = p[i], B = p[i + 1], dx = B[0] - A[0], dz = B[1] - A[1], L = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - A[0]) * dx + (z - A[1]) * dz) / L)); d = Math.min(d, Math.hypot(x - A[0] - dx * t, z - A[1] - dz * t)); } return d; };

/** What to write under the small map: the landmark or grounds you are in, else the street, else the nearest village. */
export function placeName(world, region, x, z) {
  const fence = world.mapShapes.find(s => s.kind === 'fence'); if (fence && pointInPoly(x, z, fence.pts)) return 'Trường THPT Tùng Thiện';
  const rg = region?.ready ? region : null;
  for (const [n, a] of AREAS) if (inArea(a, x, z)) return n;
  if (rg) {
    const st = rg.site, q = st.citadel && st.Tinv(x, z); if (q && pointInPoly(q[0], q[1], st.citadel.moatOuter)) return 'Thành cổ Sơn Tây';
    for (const l of rg.index.areas || []) if (inArea(l[1], x, z)) return l[0];
  }
  let best = '', bd = 30;
  if (Math.abs(x) < 300 && Math.abs(z) < 300) { const e = Math.abs(z + 78) - 6; if (e < bd) { bd = e; best = 'Ngõ 183 Phố Trung Sơn Trầm'; } const g = segDist(EAST, x, z) - 6; if (g < bd) { bd = g; best = 'Phố Trung Sơn Trầm (ĐT 416)'; } }
  if (rg) for (const k of rg.cells.values()) { const c = k.cfg.rect; if (x < c[0] - 15 || x > c[1] + 15 || z < c[2] - 15 || z > c[3] + 15) continue; for (const r of k.roads) { if (!r.n) continue; const d = segDist(r.p, x, z) - r.w / 2; if (d < bd) { bd = d; best = r.n; } } }
  const village = inArea(DUONG_LAM, x, z) ? 'Làng cổ Đường Lâm' : '';
  if (best) return village ? `${best} · ${village}` : best;
  if (village) return village;
  if (Math.abs(x) < 300 && Math.abs(z) < 300) return 'Quanh Trường THPT Tùng Thiện';
  for (const w of rg?.wards || []) if (w[1].some(r => pointInPoly(x, z, r))) return w[0];
  let near = '', nd = 1600; if (rg) for (const l of rg.index.labels) { if (!['town', 'suburb', 'village', 'quarter', 'neighbourhood', 'hamlet'].includes(l.k)) continue; const d = Math.hypot(l.p[0] - x, l.p[1] - z); if (d < nd) { nd = d; near = l.n; } }
  return near ? 'Khu ' + near : 'Vùng Sơn Tây';
}
