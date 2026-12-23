// Petrol: every number of the fuel system in one place, easy to change. Plain numbers, no imports (the petrol stations, fuel.js and the tests read them).

/** Prices on the boards of the petrol stations, in game money per litre. Everybody fills up with the first one. */
export const FUELS = [['XĂNG RON 95-III', 20000], ['XĂNG E5 RON 92', 19500], ['DẦU DIESEL', 18500]];
export const PRICE = FUELS[0][1];

/** By kind of body: tank = litres it holds, minutes = how long a full tank lasts at normal speed (without Shift). */
export const TANKS = {
  scooter: { tank: 5, minutes: 20 }, sport: { tank: 14, minutes: 20 },
  hatch: { tank: 35, minutes: 20 }, sedan: { tank: 45, minutes: 20 }, suv: { tank: 65, minutes: 20 }, limo: { tank: 70, minutes: 20 }, coupe: { tank: 60, minutes: 19 }, super: { tank: 75, minutes: 18 }, hyper: { tank: 85, minutes: 18 },
};
/** One vehicle that shall differ from its kind: id → { tank, minutes }. */
export const SPECIAL = {};
/** With Shift every metre costs this much more. */
export const BOOST = 1.35;
/** Below these shares of the tank: warning, blinking. */
export const LOW = 0.2, EMPTY = 0.05;
/** Litres a second out of the nozzle: motorbikes, cars. */
export const FLOW = { bike: 0.8, car: 5 };
/** How near to a pump (metres) and how slow (m/s) one has to be to fill up. */
export const REACH = 3.4, SLOW = 0.9;
/** Help on the road: what it costs, and for how many metres (without Shift) the petrol it brings lasts at least; it always reaches the nearest petrol station with this reserve (a factor). Who cannot pay gets it free of charge. */
export const HELP = { price: 50000, metres: 900, reserve: 1.6 };
