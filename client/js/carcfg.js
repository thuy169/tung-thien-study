// All numbers of crashes, repairs and the tow truck in one place (crash.js, carpark.js). Money in đồng, speeds in m/s, damage in per cent (0 = new, 100 = wreck).
import { VEHICLES } from './traffic.js';

/** From this damage on a vehicle does not drive any more: it has to be towed to the garage. */
export const DEAD = 50;
/** Smoke rises from here on. */
export const SMOKE = 30;
/** Slower bumps than this leave no mark. */
export const SOFT = 3.2;
/** Damage done by a bump with v m/s: 30 km/h ≈ 6 %, 60 km/h ≈ 25 %, 85 km/h ≈ 50 %. */
export const damageOf = (v) => (v < SOFT ? 0 : Math.min(100, 0.09 * v * v));

const round = (n) => { const u = 10 ** Math.max(3, Math.floor(Math.log10(Math.max(1, n))) - 1); return Math.max(20000, Math.round(n / u) * u); };
/** What it costs to repair d per cent of that vehicle: up to 8 % of its price. */
export const repairCost = (id, d) => (d > 0 && VEHICLES[id] ? round(VEHICLES[id].price * 0.08 * d / 100) : 0);
/** The same for the vehicles that drive by themselves: c car, b bus, m motorbike (there the rider is paid for the fright, too). */
export const npcCost = (who, d) => (d <= 0 ? 0 : round(who === 'b' ? 1.5e6 * d : who === 'm' ? 1e6 + 6e4 * d : 4.8e5 * d));
/** Somebody on foot is hit with v m/s. again: how often in the last hour (whoever jumps in front of cars on purpose earns less and less). */
export const personCost = (v, again = 0) => round((5e5 + v * 1.5e5) / (1 + again));

/** Tow truck: fee, plus so much for every 100 m to the garage; it starts at most `from` metres away from the vehicle (crews wait in the streets), speeds of the empty and of the towing truck, seconds for hooking up and letting down. */
export const TOW = { fee: 300000, per100: 10000, from: 450, fast: 17, slow: 14, hook: 7, down: 4, away: 9 };
export const towCost = (metres) => round(TOW.fee + metres / 100 * TOW.per100);
/** A driver brings a parked vehicle to its owner along the streets. */
export const BRING = { fee: 50000, speed: 16 };
/** How long the workshop needs, seconds. */
export const REPAIR_TIME = 8;
/** How often a driver of the traffic does not see in time what stands in the way: a parked vehicle, a moving one, somebody on foot. */
export const CARELESS = { car: 0.1, me: 0.07, foot: 0.05 };
