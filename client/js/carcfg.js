// All numbers of crashes and of the driver who brings a vehicle in one place (crash.js, claims.js, carpark.js). Money in đồng, speeds in m/s, times in seconds.
import { VEHICLES } from './traffic.js';

/** Slower bumps than this are nothing anybody would pay for. */
export const SOFT = 3.2;
/** How hard a blow with v m/s is, 0 … 1: 30 km/h ≈ 0.06, 60 km/h ≈ 0.25, 100 km/h ≈ 0.7. */
export const blow = (v) => (v < SOFT ? 0 : Math.min(1, 0.0009 * v * v));

const round = (n) => { const u = 10 ** Math.max(3, Math.floor(Math.log10(Math.max(1, n))) - 1); return Math.max(20000, Math.round(n / u) * u); };
/** What the owner of that vehicle may ask for: as much as the drivers of the traffic, for dear vehicles up to 8 % of the price, never more than 50 million. again: how often he was paid in the last hour (whoever lets himself be hit on purpose gets less and less). */
export const carCost = (id, k, again = 0) => (k > 0 && VEHICLES[id] ? round(Math.min(5e7, Math.max(VEHICLES[id].price * 0.08 * k, VEHICLES[id].car ? 4.8e7 * k : 1e6 + 6e6 * k)) / (1 + again)) : 0);
/** What the drivers of the traffic ask for: c car, b bus, m motorbike. */
export const npcCost = (who, k) => (k <= 0 ? 0 : round(who === 'b' ? 1.5e8 * k : who === 'm' ? 1e6 + 6e6 * k : 4.8e7 * k));
/** Somebody on foot is hit with v m/s. */
export const personCost = (v, again = 0) => round((5e5 + v * 1.5e5) / (1 + again));

/** A driver of the traffic whom the player has hit gets out after `out` seconds and runs after him with `run` m/s; he gives up after `give` seconds or when the player is `far` metres away. Whoever drives faster than `fast` cannot be held. */
export const CHASE = { out: 2, run: 4.7, give: 26, far: 55, fast: 3.5 };
/** Whoever has hit the player stands stunned for stand[0] … stand[1] seconds (longer when it was a parked vehicle: its owner may be further away), then he drives off; the claim ends after `last` seconds or `far` metres. player: seconds to catch another player. */
export const CLAIM = { stand: [4, 9], parked: [8, 14], last: 60, far: 140, player: 90, reach: 1.7 };

/** A driver brings a parked vehicle to its owner along the streets. */
export const BRING = { fee: 50000, speed: 16 };
/** So many of the drivers of the traffic are reckless; how often such a one does not see in time what stands in his way: a parked vehicle, a moving one, somebody on foot. The others always do. */
export const RECKLESS = 0.3;
export const CARELESS = { car: 0.4, me: 0.7, foot: 0.6 };
