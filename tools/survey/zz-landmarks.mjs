// Places with a building of their own (client/js/landmarks.js draws them): where they stand and which way they look.
//   at: [lat, lon, metres east, metres north] = the point u = 0, v = 0;  u, v: directions as [east, north]
//   area: outline in u, v: mapped houses and lanes inside go, nothing is invented there;  marks: footprints for the small map
//   place: travel point [name, u, v, looking towards u, v] (an entry of the same name is replaced)
export default { land: [
  { kind: 'oldschool', at: [21.1155, 105.495395, 0, 0], u: [0, -1], v: [-1, 0],
    area: [[216, 19.5], [287.4, 19.5], [297.8, 21], [297.8, 34], [310, 50], [310, 125], [216, 125]],
    marks: [[[245.3, 20.6], [281.2, 20.6], [281.2, 37.4], [245.3, 37.4]], [[227.6, 110.2], [285.4, 110.2], [285.4, 120.6], [227.6, 120.6]], [[221.3, 37.6], [232.9, 37.6], [232.9, 109.4], [221.3, 109.4]], [[297.6, 56.3], [306.4, 56.3], [306.4, 80.8], [297.6, 80.8]], [[286.2, 81], [295.8, 81], [295.8, 109.8], [286.2, 109.8]]],
    place: ['Trường Tùng Thiện cũ (Phố Tùng Thiện)', 292, 11.5, 290, 40] },
  { kind: 'market', at: [21.13755, 105.50632, 10.4, 48], u: [51.7, -31.2], v: [-31.2, -51.7],
    area: [[-8, -16], [58, -16], [60.4, 0], [84, 140], [84, 142], [-10, 138]],
    marks: [[[0, 0], [60.4, 0], [84, 140], [-6, 135.4]]],
    clear: [[[-34, 50], [-4, 50], [-4, 108], [-34, 108]]],
    place: ['Chợ Nghệ', 30, -14, 30, 0] },
  { kind: 'coach', at: [21.1306, 105.5092, 1.4, 34.3], u: [84.8, 47.3], v: [47.3, -84.8],
    area: [[-86, 11], [-6, 11], [-6, 27], [-1.5, 27], [-1.5, 40], [-6, 40], [-6, 66.5], [-86, 66.5]],
    marks: [[[-40.6, 53], [-27.6, 53], [-27.6, 62], [-40.6, 62]]],
    place: ['Bến xe Sơn Tây', -2, 33.5, -30, 40] },
  { kind: 'xkbus', at: [21.11354, 105.44026, -0.64, 18.42], u: [23, -28.4], v: [28.4, 23],
    area: [[-6, 5], [66, 5], [66, 12], [-6, 12]], marks: [],
    place: ['Bến xe buýt Xuân Khanh', 28.5, -11.6, 28.5, 5] },
  { kind: 'park', at: [21.1318, 105.5109, 0, 0], u: [1, 0], v: [0, 1],
    area: [[-31, -10.5], [14, 28.5], [24, 35], [31, 33], [89, -19], [86, -23.5], [35, -12.8], [-14, -14.4]], marks: [[[21.5, 9.6], [29.9, 9.6], [29.9, 16.4], [21.5, 16.4]]],
    place: ['Vườn hoa ngã ba Chùa Thông – Quốc lộ 32', 4, 12, 25, 13] },
] };