// Where a jump lands outside the school. Each point is given on the real map: longitude, latitude, the compass heading the player
// looks in (0 = north, 90 = east), how far away the building is that should be seen (camDistance, metres) and, for tall ones, by how many degrees to look up (tilt).
// short: the name on the big map (map.js) where the full one is too long; lead: gives its name to a heap of dots there.
// arrival.js moves the player aside when something stands on the spot; the place looked at stays the same.
import { lonLatToWorld, headingToYaw } from './geo.js';
const POINTS = [
  { name: 'Trung Sơn Trầm – phố quanh trường', short: 'Phố Trung Sơn Trầm', lon: 105.488365, lat: 21.109069, heading: 232, camDistance: 40, group: 'Các khu của Sơn Tây' },
  { name: 'Sơn Lộc', lon: 105.492975, lat: 21.111250, heading: 275, camDistance: 40, group: 'Các khu của Sơn Tây' },
  { name: 'Chùa Thông – Cầu Trì', short: 'Phố Chùa Thông – Cầu Trì', lon: 105.504091, lat: 21.128192, heading: 321, camDistance: 18, group: 'Các khu của Sơn Tây' },
  { name: 'Bến xe Sơn Tây', lon: 105.509354, lat: 21.130637, heading: 228, camDistance: 18, group: 'Các khu của Sơn Tây' },
  { name: 'Chợ Nghệ', lead: true, lon: 105.505749, lat: 21.137456, heading: 108, camDistance: 30, group: 'Các khu của Sơn Tây' },
  { name: 'Phú Thịnh – Phú Nhi', lon: 105.495127, lat: 21.148653, heading: 45, camDistance: 18, group: 'Các khu của Sơn Tây' },
  { name: 'Lê Lợi – Phù Sa', lon: 105.505447, lat: 21.148420, heading: 358, camDistance: 40, group: 'Các khu của Sơn Tây' },
  { name: 'Đê sông Hồng – Phú Nhi', short: 'Đê Phú Nhi', lon: 105.498469, lat: 21.153923, heading: 100, camDistance: 40, group: 'Các khu của Sơn Tây' },
  { name: 'Xuân Khanh', lon: 105.448525, lat: 21.109572, heading: 270, camDistance: 40, group: 'Các khu của Sơn Tây' },
  { name: 'Trường Tùng Thiện cũ (Phố Tùng Thiện)', short: 'Trường Tùng Thiện cũ', lon: 105.495284, lat: 21.112864, heading: 274, camDistance: 18, group: 'Các khu của Sơn Tây' },
  { name: 'Ngã tư Viện 105 (Tùng Thiện – Chùa Thông)', lead: true, short: 'Ngã tư Viện 105', lon: 105.495229, lat: 21.115921, heading: 27, camDistance: 60, group: 'Các khu của Sơn Tây' },
  { name: 'Bệnh viện 105 – cổng', short: 'Cổng Viện 105', lon: 105.495571, lat: 21.116053, heading: 88, camDistance: 12, group: 'Các khu của Sơn Tây' },
  { name: 'Bệnh viện 105 – sảnh khám bệnh', short: 'Sảnh khám Viện 105', lon: 105.496388, lat: 21.115939, heading: 142, camDistance: 14, group: 'Các khu của Sơn Tây' },
  { name: 'Chung cư Thanh Vị – thuê căn hộ', short: 'Chung cư Thanh Vị', lon: 105.494944, lat: 21.115653, heading: 217, camDistance: 24, group: 'Các khu của Sơn Tây' },
  { name: 'Học viện Biên phòng – cổng chính', short: 'HV Biên phòng – cổng chính', lon: 105.492762, lat: 21.114430, heading: 160, camDistance: 16, group: 'Các khu của Sơn Tây' },
  { name: 'Học viện Biên phòng – cổng phụ', short: 'HV Biên phòng – cổng phụ', lon: 105.491644, lat: 21.111412, heading: 14, camDistance: 10, group: 'Các khu của Sơn Tây' },
  { name: 'Trường THCS Trung Sơn Trầm', lon: 105.490262, lat: 21.111862, heading: 190, camDistance: 9, group: 'Các khu của Sơn Tây' },
  { name: 'Cây xăng đỏ – Phố Tùng Thiện', short: 'Cây xăng đỏ', fuel: '#c8402f', lon: 105.495542, lat: 21.115428, heading: 125, camDistance: 12, group: 'Các khu của Sơn Tây' },
  { name: 'Cây xăng xanh – Phố Tùng Thiện', short: 'Cây xăng xanh', fuel: '#1f4fae', lon: 105.495277, lat: 21.114888, heading: 313, camDistance: 14, group: 'Các khu của Sơn Tây' },
  { name: 'Cầu cong phố Chùa Thông', short: 'Cầu cong Chùa Thông', lon: 105.499552, lat: 21.121338, heading: 38, camDistance: 40, group: 'Các khu của Sơn Tây' },
  { name: 'Bến xe buýt Xuân Khanh', lon: 105.440495, lat: 21.113308, heading: 352, camDistance: 20, group: 'Các khu của Sơn Tây' },
  { name: 'Vườn hoa ngã ba Chùa Thông – Quốc lộ 32', short: 'Ngã ba Chùa Thông – QL32', lon: 105.510939, lat: 21.131908, heading: 87, camDistance: 18, group: 'Các khu của Sơn Tây' },
  { name: 'Nhà thờ Sơn Lộc', lon: 105.488151, lat: 21.111812, heading: 117, camDistance: 37, group: 'Các khu của Sơn Tây' },
  { name: 'Đền Và', lon: 105.485185, lat: 21.138141, heading: 27, camDistance: 16, group: 'Các khu của Sơn Tây' },
  { name: 'Hồ Đồng Mô', lon: 105.454995, lat: 21.080246, heading: 195, camDistance: 40, group: 'Các khu của Sơn Tây' },
  { name: 'Đê phía bắc hồ Đồng Mô', lon: 105.469566, lat: 21.081031, heading: 245, camDistance: 40, group: 'Các khu của Sơn Tây' },
  { name: 'Nhà thờ Sơn Tây (chính toà Hưng Hoá)', short: 'Nhà thờ Sơn Tây', lon: 105.505686, lat: 21.142949, heading: 89, camDistance: 24, group: 'Thành cổ và trung tâm Sơn Tây' },
  { name: 'Vườn hoa – Tượng đài Ngô Quyền', short: 'Tượng đài Ngô Quyền', lon: 105.505361, lat: 21.141448, heading: 261, camDistance: 25, group: 'Thành cổ và trung tâm Sơn Tây' },
  { name: 'Trung tâm Văn hóa – Thể thao Sơn Tây', short: 'TT Văn hóa – Thể thao', lon: 105.502782, lat: 21.140581, heading: 312, camDistance: 26, tilt: 11, group: 'Thành cổ và trung tâm Sơn Tây' },
  { name: 'Trụ sở UBND phường Sơn Tây', short: 'UBND phường Sơn Tây', lon: 105.505994, lat: 21.140585, heading: 34, camDistance: 39, group: 'Thành cổ và trung tâm Sơn Tây' },
  { name: 'Sân vận động Sơn Tây', lon: 105.501259, lat: 21.137483, heading: 213, camDistance: 60, group: 'Thành cổ và trung tâm Sơn Tây' },
  { name: 'Cổng làng Mông Phụ', lon: 105.472627, lat: 21.157311, heading: 328, camDistance: 13, group: 'Làng cổ Đường Lâm' },
  { name: 'Đình Mông Phụ', lead: true, lon: 105.470224, lat: 21.158412, heading: 43, camDistance: 23, group: 'Làng cổ Đường Lâm' },
  { name: 'Chùa Mía (Sùng Nghiêm tự)', short: 'Chùa Mía', lon: 105.467523, lat: 21.161370, heading: 341, camDistance: 17, group: 'Làng cổ Đường Lâm' },
  { name: 'Đình Đông Sàng', lon: 105.468215, lat: 21.161567, heading: 329, camDistance: 26, group: 'Làng cổ Đường Lâm' },
  { name: 'Lăng Ngô Quyền', lon: 105.462300, lat: 21.146554, heading: 24, camDistance: 18, group: 'Làng cổ Đường Lâm' },
];
export const PLACES = POINTS.map(p => { const [x, z] = lonLatToWorld(p.lon, p.lat), yaw = headingToYaw(p.heading); return { ...p, x, z, yaw, look: [x - Math.sin(yaw) * p.camDistance, z - Math.cos(yaw) * p.camDistance], region: true }; });
