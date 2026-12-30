// Lane n04 (dot-6/tim-n04.json): the map has its middle up to 3 m beside the real one. Moved to where the Street View car drove (May 2023, 10 standpoints between s 33 and 285):
// 1.8 m to the right at s 71, 3.2 m to the left at s 225, nothing before s 0 and after s 273; the ends of the side lanes follow. Points in metres east and north of `at`.
// Must be read before d6-n04-1 and -2 and d6-n06-1. A kind that client/js/landmarks.js does not know draws nothing; fields: see zz-landmarks.mjs. `line` = the moved middle, for those files.
export const line = [[21.125261,105.501654],[21.125397,105.5009862],[21.1255387,105.5003018],[21.125771,105.4995633],[21.1258948,105.4993043],[21.1259667,105.4991489],[21.125973,105.499131],[21.125974,105.49912],[21.125967,105.499109],[21.12595,105.499096],[21.125845,105.499],[21.125585,105.498748],[21.125468,105.498576],[21.125276,105.498254],[21.125084,105.497932],[21.124869,105.497519]];
export default { land: [{ kind: 'ngo', at: [21.125261, 105.501654, 0, 0], u: [1, 0], v: [0, 1], keep: true, area: [[0, 0], [0.5, 0], [0.5, 0.5], [0, 0.5]], marks: [], bend: [
  [[-69.63, 13.34], [-69.29, 15.11]],      // s 71
  [[-140.26, 31.23], [-140.38, 30.75]],      // s 144
  [[-156.95, 37.42], [-157.33, 36.41]],      // s 162
  [[-202.43, 54.38], [-203.37, 51.85]],      // s 210
  [[-216.01, 59.5], [-217.13, 56.51]],      // s 225
  [[-243.57, 71.33], [-244.05, 70.2]],      // s 255
] }] };
