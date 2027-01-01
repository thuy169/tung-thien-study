// The hand-made places round the crossroads at the hospital: kind → [builder, words on its boards] (see heritage/index.js; where they stand: tools/survey/zz-nga-tu.mjs).
// Every builder gets the kit of heritage/kit.js in the plan J of plan.js: u = metres east, v = metres south.
import ground, { WORDS as W1 } from './ground.js';
import lights, { fork, WORDS as W2 } from './lights.js';
import shops, { WORDS as W3 } from './shops.js';
import hospital, { WORDS as W4 } from './hospital.js';
import wards, { WORDS as W5 } from './wards.js';
import flats, { WORDS as W6 } from './flats.js';
import bridge, { WORDS as W7 } from './bridge.js';
import { strip2 } from './strip.js';
import strip, { WORDS as W8 } from './strip-tt.js';
import ttEast, { WORDS as W15 } from './tt-east.js';
import { red, blue, WORDSR, WORDSB } from './fuel.js';
import academy, { WORDS as W10 } from './academy.js';
import depot, { WORDS as W11 } from './depot.js';
import school, { lane, WORDS as W12, WORDSL } from './school.js';
import sidegate, { WORDS as W13 } from './sidegate.js';
import dearbloom, { WORDS as W16 } from './dearbloom.js';
import chot, { WORDS as W14 } from './chot.js';
import { CHOTS } from './chotplan.js';

import { FUELR, FUELB, FORK } from './plan.js';
import { GATE1, DEPOT, SCHOOL, SIDE } from './acadplan.js';

export const NT = { ntground: [ground, W1], ntlights: [lights, W2], ntlights2: [fork, W2, { at: FORK.mid, r: 110 }], ntshops: [shops, W3], nthospital: [hospital, W4], ntwards: [wards, W5], ntflats: [flats, W6], ntbridge: [bridge, W7], ntstrip: [strip, W8], ntfuelr: [red, WORDSR, { at: FUELR.at, r: 75 }], ntfuelb: [blue, WORDSB, { at: FUELB.at, r: 80 }], ntacad: [academy, W10, { at: GATE1.at, r: 85 }], ntdepot: [depot, W11, { at: DEPOT.at, r: 80 }], ntstrip2: [strip2, []], ntschool: [school, W12, { at: SCHOOL.P(-2, 14), r: 75 }], ntlane: [lane, WORDSL], nttteast: [ttEast, W15, { at: [420, 24], r: 90 }], ntdear: [dearbloom, W16, { at: [2.4, 3], r: 45 }], ntgate2: [sidegate, W13, { at: SIDE.at, r: 60 }], ...Object.fromEntries(CHOTS.map(c => [c.kind, [chot, W14, { at: [0, 1], r: 60 }]])) };
