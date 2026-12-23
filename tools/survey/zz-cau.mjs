// The humped bridge of Phố Chùa Thông over the river (client/js/nt/bridge.js). Its frame: a = metres along the street towards the north-east, b = metres to the right of its middle;
// the origin lies in the middle of the river, 753 m from the south end of the street (pho-chua-thong-2.mjs: s = 753.2 + a, e = −b). Fields: see zz-nga-tu.mjs.
// The real name of the bridge is not known, so it has none. Positions good to about 2 m; how high it rises is a wish of the players, not measured.
const P = [21.1217141, 105.4997612], D = [0.463354, 0.886173], box = (a0, a1, b0, b1) => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];
export default { land: [
  { kind: 'ntbridge', at: [...P, 0, 0], u: D, v: [D[1], -D[0]], wipe: 1, bare: true, marks: [],
    // everything between the two ends of the ramps (the bridge itself is 96 m long) is drawn anew
    area: box(-50, 50, -16.5, 19),
    // the pavements beyond the ends with the railings that lead to the first houses: nothing invented stands there
    clear: [box(-50, 50, -16.5, 19), box(48, 80, -20, -8.4), box(48, 61, 8.4, 21), box(-52, -38, 8.4, 27)], zones: [box(48, 79, -34, -9), box(48, 59, 9, 30), box(-41, -30, 9, 30)],
    lines: [['Phố Chùa Thông', 7, 1, [[-50, 4.48], [50, 4.92]]], ['Phố Chùa Thông', 7, 1, [[50, -4.86], [-50, -4.4]]]] },
] };
