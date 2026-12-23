// The hand-made places round the crossroads at the hospital: kind → [builder, words on its boards] (see heritage/index.js; where they stand: tools/survey/zz-nga-tu.mjs).
// Every builder gets the kit of heritage/kit.js in the plan J of plan.js: u = metres east, v = metres south.
import ground, { WORDS as W1 } from './ground.js';
import lights, { WORDS as W2 } from './lights.js';
import shops, { WORDS as W3 } from './shops.js';
import hospital, { WORDS as W4 } from './hospital.js';
import wards, { WORDS as W5 } from './wards.js';
import flats, { WORDS as W6 } from './flats.js';
import bridge, { WORDS as W7 } from './bridge.js';

export const NT = { ntground: [ground, W1], ntlights: [lights, W2], ntshops: [shops, W3], nthospital: [hospital, W4], ntwards: [wards, W5], ntflats: [flats, W6], ntbridge: [bridge, W7] };
