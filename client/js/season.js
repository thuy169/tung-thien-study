// Which month it is for fields, trees and weather: the one on the clock, or ?month=1..12 in the page address to look at another season.
export function month(d = new Date()) { const m = +new URLSearchParams(globalThis.location?.search || '').get('month'); return m >= 1 && m <= 12 ? Math.floor(m) : d.getMonth() + 1; }
