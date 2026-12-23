// Where the checkpoints of the traffic police stand (built in chot.js). They are not in the map data: region.js puts them into their cell while it is built.
// x, z: the kerb (world); d: along the street, n: away from it; truck: is there room for the van beside the table?
export const CHOTS = [
  { kind: 'ntchot1', name: 'Chốt CSGT trước Trường Tùng Thiện mới', x: 82.5, z: 45.9, d: [-0.262, 0.965], n: [-0.965, -0.262], truck: 1 },
  { kind: 'ntchot2', name: 'Chốt CSGT trước Trường Tùng Thiện cũ', x: 391.7, z: -844.8, d: [-0.626, -0.780], n: [-0.780, 0.626], truck: 1 },
  { kind: 'ntchot3', name: 'Chốt CSGT đầu cầu cong', x: 169.5, z: -1836.2, d: [-0.240, -0.971], n: [0.971, -0.240], truck: 0 },
  { kind: 'ntchot4', name: 'Chốt CSGT ngoài Thành cổ', x: -656.0, z: -3472.9, d: [-1, -0.019], n: [0.019, -1], truck: 1 },
];
/** Metres kept free along the street, to either side of the middle. */
const half = (c) => (c.truck ? 6.4 : 3.5), DEEP = 3.5;
const area = (c, pad = 0) => [[-half(c) - pad, -0.4 - pad], [half(c) + pad, -0.4 - pad], [half(c) + pad, DEEP + pad], [-half(c) - pad, DEEP + pad]].map(([u, v]) => [c.x + c.d[0] * u + c.n[0] * v, c.z + c.d[1] * u + c.n[1] * v]);
/** The data of a map cell with the checkpoints that stand in it: no lamp, pole or tree grows through the parasols. */
export function withChots(key, data, C) {
  const here = CHOTS.filter(c => Math.floor(c.x / C) + ',' + Math.floor(c.z / C) === key); if (!here.length) return data;
  const T = (p) => p.map(v => Math.round(v * 10)), free = ([x, z]) => here.every(c => { const a = x / 10 - c.x, b = z / 10 - c.z, u = a * c.d[0] + b * c.d[1], v = a * c.n[0] + b * c.n[1]; return Math.abs(u) > half(c) + 0.6 || v < -0.6 || v > DEEP + 0.6; }), out = { ...data };
  for (const k of ['tree', 'tr', 'lp', 'palm']) if (data[k]) out[k] = data[k].filter(free);
  out.clear = [...(data.clear || []), ...here.map(c => area(c, 0.5).map(T))]; out.lm = [...(data.lm || []), ...here.map(c => [c.kind, c.x, c.z, ...c.d, ...c.n, []])]; return out;
}
