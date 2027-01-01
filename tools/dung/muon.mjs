// Houses that the lane surveys describe (`known`) but that only real-houses.mjs puts on the map (satellite outlines): they get their described look here.
// late.json is written by apply-survey.mjs beside the data: [{ n: lane, s, q: points from the lane outwards, a: look }]
import fs from 'node:fs'; import path from 'node:path';
export default function (K) {
  const f = path.join(process.argv[2], '..', 'late.json'); if (!fs.existsSync(f)) return 'no late.json'; let done = 0; const left = [];
  for (const l of JSON.parse(fs.readFileSync(f, 'utf8'))) { let hit = null; for (const p of l.q) { for (const c of K.cells.values()) for (const h of c.buildings || []) if (!h.a && !h.sv && !h.ov && !h.k && K.inP(p[0], p[1], h.r.map(q => [q[0] / 10, q[1] / 10]))) { hit = h; break; } if (hit) break; }
    if (!hit) { left.push(l.n.replace(/^.*\s/, '') + ' ' + l.s); continue; } hit.a = l.a; delete hit.o; delete hit.lv; done++; }
  return 'looks given ' + done + ', no house there: ' + left.join(', ');
}
