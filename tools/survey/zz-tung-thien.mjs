// Fronts on the east side of Phố Tùng Thiện that are built by hand (client/js/nt/tt-east.js), and the side lanes of the street laid where Street View shows their mouths (May 2026):
// u = s, v = e of pho-tung-thien.mjs. Fields: see zz-heritage.mjs; bend: a point of a mapped lane goes to its real place.
const at = [21.1155, 105.495395, 0, 0], u = [0, -1], v = [1, 0];
export default { land: [
  { kind: 'nttteast', at, u, v, area: [[420, 33], [438.2, 33], [438.2, 47], [420, 47]], keep: true, marks: [],
    bend: [[[152.4, 5.1], [153, 5.1]], [[192.9, 5.1], [194.8, 5.1]], [[236.1, 5.1], [237.3, 5.1]], [[236.8, 28.4], [237.5, 28.4]], [[362.3, 4.8], [361.6, 4.8]], [[318.4, -5.1], [315.3, -5.1]]] },
  // the map has a lane where four shutters and a white house stand; the real passage beside the hairdresser is one metre wide (s 310 to 311): the lane begins behind the houses
  { kind: 'ttcut', at, u, v, area: [[309, 9.6], [326, 9.6], [326, 37], [309, 37]], marks: [] },
] };
