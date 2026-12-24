// Bệnh viện 105: main building (hosp-shell.js), the inside structure of its front wing (hosp-inside.js; furniture and people of the rooms: wards.js), the other houses
// (hosp-houses.js) and the grounds with gate, drive, walls and garden (hosp-grounds.js). Measurements: plan.js; the look follows pictures, nothing is copied.
import { H } from './plan.js';
import { WORDS } from './hosp-kit.js';
import { shell } from './hosp-shell.js';
import { inside } from './hosp-inside.js';
import { houses } from './hosp-houses.js';
import { grounds } from './hosp-grounds.js';
export { WORDS };

export default function* build(k) {      // (step by step: Town.steps)
  const K = k.sub(...H.at, ...H.d);      // a = along the front, b = into the building
  shell(K); yield; inside(K); yield; houses(k); yield; grounds(k);
}
