// Every shop along the streets can be used. What it sells follows its sign; which goods it has, what they cost and what
// has run out follow from where it stands, so two pharmacies never have the same shelves, yet all players see the same ones.
// Street View does not show the shelves: the goods are made up to suit the trade.
import { modal, show } from './rooms.js';
import { FOOD, sanitizeTray } from './food.js';
import { foodThumb } from './foodart.js';
import { SIGNS, hash } from './townkit.js';
import { openShop } from './shops.js';
import { yawToHeading } from './geo.js';

const vnd = (n) => n.toLocaleString('vi-VN') + 'đ';
// "emoji name|price in thousands|x": x = a food id (eaten straight away) or ! (a service done on the spot); nothing = goes into the bag
const GROCERY = '🍟 Bim bim|6|snack;🧃 Sữa tươi|8|milk;🍹 Nước cam|12|oj;🥛 Sữa chua|7|yogurt;🍌 Chuối|5|banana;🍊 Cam|8|orange;💧 Nước lọc|5|water;🍪 Bánh quy gừng|15|gingerbread;🍜 Mì tôm (gói)|5;🧂 Muối i-ốt|6;🍶 Nước mắm|38;🛢️ Dầu ăn 1 lít|52;🧻 Giấy vệ sinh|45;🧼 Xà phòng|16;🪥 Bàn chải đánh răng|20;🧴 Dầu gội|68;🥚 Trứng gà (10 quả)|35;🍚 Gạo tẻ (5 kg)|110;🔋 Pin tiểu|15;🕯️ Nến|10';
const MEAL = '🍛 Cơm rang dưa bò|45|friedrice;🍗 Gà rán|40|chicken;🥩 Bò xào hành tây|60|beef;🦐 Tôm rim|65|shrimp;🍖 Sườn xào chua ngọt|60|ribs;🐟 Cá rán sốt cà chua|55|fish;🧈 Đậu phụ sốt cà chua|25|tofu;🍳 Trứng rán|20|omelet;🥬 Rau muống xào tỏi|25|spinach;🥗 Bắp cải xào|20|cabbage;🍅 Canh chua|30|sour;🎃 Canh bí đỏ|20|pumpkin;🍚 Cơm trắng|10|rice;🍉 Dưa hấu|15|melon;🧋 Trà đá|3|tea;🍹 Nước cam|20|oj';
const GOODS = {
  0: GROCERY, 49: GROCERY, 52: GROCERY + ';🍦 Kem hộp|65;🥬 Rau sạch (bó)|14;🥩 Thịt lợn (500 g)|75;🧹 Chổi|40;🫙 Hộp nhựa|35;☕ Cà phê hòa tan|55',
  1: '🍜 Phở bò tái|45|phobo;🍜 Phở bò chín|40|phobo;🍜 Phở tái gầu|50|phobo;🍜 Phở gà|40|pho;🍜 Phở sốt vang|55|phobo;🍳 Trứng rán|12|omelet;🧋 Trà đá|3|tea;🍹 Nước cam|18|oj;🥛 Sữa chua|10|yogurt',
  2: '☕ Ca cao nóng|32|cocoa;🧋 Trà sữa trân châu|32|milktea;🍹 Nước cam|35|oj;🥛 Sữa chua đánh đá|28|yogurt;🧋 Trà đá|5|tea;💧 Nước lọc|10|water;🍪 Bánh quy gừng|18|gingerbread;🍧 Chè đậu xanh|22|che;🍉 Dưa hấu đĩa|25|melon;☕ Cà phê hạt (gói)|95;🎴 Chơi cờ cùng chủ quán|10|!',
  3: '🩹 Băng cá nhân|12;🧻 Bông y tế|10;🩹 Gạc vô trùng|8;🎗️ Băng cuộn|7;💧 Nước muối sinh lý|6;🧴 Nước súc miệng|45;🧴 Cồn sát khuẩn tay|28;🥤 Oresol (gói)|4;😷 Khẩu trang (hộp)|35;🌡️ Nhiệt kế điện tử|85;🧊 Túi chườm|48;🧤 Găng tay y tế|60;🍊 Viên sủi vitamin C|38;🦟 Kem chống muỗi|42;🧴 Kem chống nắng|120;🍬 Kẹo ngậm ho thảo dược|22;🧴 Dầu gió|30;🩺 Máy đo huyết áp|650;⚖️ Cân sức khỏe|230;🩺 Đo huyết áp tại quầy|10|!',
  4: '💈 Cắt tóc|40|!;🧖 Gội đầu, massage|35|!;💨 Sấy tạo kiểu|30|!;🪒 Cạo mặt|25|!;🌿 Hấp dầu|90|!;✂️ Tỉa mái|20|!;🧴 Sáp vuốt tóc|120;🧴 Dầu gội|95;🪮 Lược|15;🎀 Kẹp tóc|12',
  5: '📱 Ốp lưng|60;🛡️ Dán cường lực|50|!;🔌 Củ sạc nhanh|180;🔗 Cáp sạc|70;🎧 Tai nghe có dây|90;🎧 Tai nghe không dây|350;🔋 Sạc dự phòng|320;💾 Thẻ nhớ 64 GB|140;📶 SIM 4G|50;🔊 Loa bluetooth|280;🤳 Gậy chụp ảnh|110;🧽 Vệ sinh máy|40|!;🔧 Thay pin|250|!;⌚ Dây đồng hồ|75',
  6: '👕 Áo phông|120;👔 Áo sơ mi|220;👖 Quần jean|320;🧥 Áo khoác gió|380;🧥 Áo phao|550;👗 Váy|290;🧶 Áo len|260;🧦 Tất (3 đôi)|45;🧢 Mũ lưỡi trai|80;🧣 Khăn len|90;👜 Túi vải|110;🩳 Quần short|140;👗 Áo dài|650;🪡 Lên gấu quần|20|!',
  7: '🥖 Bánh mì trứng|15|banhmi;🥖 Bánh mì pate|20|banhmi;🥖 Bánh mì thịt nướng|25|banhmi;🥖 Bánh mì xíu mại|25|banhmi;🍙 Xôi xéo|15|sticky;🍙 Xôi gà|25|sticky;🧃 Sữa tươi|8|milk;🧋 Trà đá|3|tea;🥛 Sữa chua|7|yogurt',
  8: '🛞 Vá săm|25|!;💨 Bơm lốp|5|!;🛢️ Thay dầu máy|110|!;🔧 Chỉnh phanh|30|!;⛓️ Tăng xích|20|!;💡 Thay bóng đèn|45|!;🔋 Thay ắc quy|320|!;🛞 Thay lốp|380|!;🔩 Thay bugi|60|!;🪞 Gương chiếu hậu|70;🪖 Mũ bảo hiểm|180;🧥 Áo mưa|55',
  9: '🖊️ Bút bi|4;✏️ Bút chì|5;📓 Vở 200 trang|18;📏 Thước kẻ|8;📐 Bộ ê-ke|20;🧭 Compa|25;🧽 Tẩy|4;🖍️ Bút dạ quang|14;📎 Ghim giấy|7;📁 Bìa hồ sơ|10;🎨 Hộp màu|48;✂️ Kéo|18;🗒️ Giấy nhớ|12;🧮 Máy tính cầm tay|550;🖌️ Bút lông|22;📒 Sổ tay|35',
  10: '🧋 Trà sữa trân châu|30|milktea;🧋 Trà sữa matcha|32|milktea;🍹 Nước cam|25|oj;🍹 Nước ép dứa|25|oj;☕ Ca cao nóng|28|cocoa;🥛 Sữa chua trân châu|25|yogurt;🍧 Chè đậu xanh|20|che;🧋 Trà chanh|15|tea;🧋 Trà đào|25|tea;🍟 Bim bim|8|snack;🍉 Hoa quả dầm|25|melon',
  11: '🥢 Bún chả|40|bun;🥢 Bún chả đặc biệt|55|bun;🥢 Bún nem|45|bun;🥬 Rau muống xào|25|spinach;🥒 Dưa chuột|10|cucumber;🧋 Trà đá|3|tea;🍹 Nước cam|15|oj;🍧 Chè|15|che;🧈 Đậu phụ rán|20|tofu',
  12: '💡 Bóng LED 9 W|38;🔌 Ổ cắm|65;🔌 Phích cắm|12;🧵 Dây điện (10 m)|90;🎚️ Công tắc|28;🩹 Băng dính điện|8;🚰 Vòi nước|85;🔧 Ống nhựa (mét)|22;🔩 Cút nối|6;🌀 Quạt cây|420;🔦 Đèn pin|75;🚿 Sen tắm|210;🧯 Bình chữa cháy mini|190;🛠️ Đến nhà sửa điện|120|!',
  13: '🖨️ In đen trắng (10 trang)|5|!;🖨️ In màu (5 trang)|15|!;📄 Photocopy (20 trang)|6|!;📚 Đóng quyển|12|!;🪪 Ép plastic|6|!;📷 Ảnh thẻ (6 tấm)|35|!;📑 Quét tài liệu|10|!;📦 Tập giấy A4|75;📁 Bìa kính|4;🖊️ Bút bi|4',
  14: '🥟 Bánh tẻ (5 chiếc)|40;🥟 Bánh tẻ (10 chiếc)|78;🍙 Bánh chưng|60;🍙 Xôi xéo|15|sticky;🍡 Bánh gai|10;🍡 Bánh rợm|8;🍡 Bánh giầy|10;🍠 Bánh dợm lá|9;🧋 Trà đá|3|tea;🥩 Giò lụa|95',
  15: '🍬 Chè lam (gói)|35;🥜 Kẹo lạc|25;🍬 Kẹo dồi|28;🍬 Kẹo vừng|24;🍡 Bánh cốm|30;🍯 Mật ong|140;🥜 Lạc rang|18;🍪 Bánh quy gừng|15|gingerbread;🍭 Kẹo gậy|8|candycane;🎁 Hộp quà Sơn Tây|160',
  16: '🧺 Giặt sấy (kg)|15|!;👔 Là áo sơ mi|12|!;👗 Giặt hấp áo dài|70|!;🧥 Giặt áo phao|60|!;👟 Giặt giày|50|!;🛏️ Giặt chăn|90|!;🧸 Giặt gấu bông|45|!;🧴 Nước xả vải|65',
  17: '🌹 Hoa hồng (bông)|12;🌻 Hoa hướng dương|25;💐 Bó hoa nhỏ|120;💐 Bó hoa lớn|320;🌷 Hoa ly (cành)|40;🌼 Hoa cúc (bó)|45;🪴 Chậu sen đá|35;🪴 Cây lưỡi hổ|90;🎀 Giỏ hoa|280;🌸 Hoa đào cành|150;🧺 Lẵng khai trương|650',
  18: '👓 Gọng kính nhựa|220;👓 Gọng kim loại|350;🔍 Mắt kính cận|280;🕶️ Kính râm|190;🧴 Nước lau kính|35;🧻 Khăn lau kính|15;📦 Hộp kính|30;👁️ Đo mắt|20|!;🔧 Nắn gọng|15|!;🖥️ Kính chống ánh sáng xanh|260',
  19: '💍 Nhẫn bạc|280;📿 Dây chuyền bạc|450;📿 Lắc tay bạc|390;✨ Khuyên tai bạc|180;💍 Nhẫn vàng tây|3200;📿 Dây chuyền vàng tây|6500;🐷 Lợn vàng mini|1900;✨ Đánh bóng bạc|30|!;📏 Thu nhỏ nhẫn|80|!;🎁 Hộp trang sức|60',
  20: '🦷 Khám răng tổng quát|100|!;🪥 Lấy cao răng|150|!;🦷 Trám răng|250|!;✨ Tẩy trắng răng|1200|!;😬 Tư vấn niềng răng|50|!;📷 Chụp phim răng|120|!;🪥 Bàn chải kẽ|45;🧵 Chỉ nha khoa|38;🧴 Nước súc miệng|85',
  21: '🩺 Khám tổng quát|150|!;👁️ Khám mắt|100|!;👂 Khám tai mũi họng|150|!;📏 Đo chiều cao, cân nặng|10|!;🫀 Đo điện tim|120|!;🩸 Xét nghiệm máu|180|!;🩹 Thay băng vết thương|40|!;😷 Khẩu trang (hộp)|35;🥤 Oresol (gói)|4',
  22: '📋 Khám sàng lọc trước tiêm|50|!;💉 Tiêm phòng cúm|320|!;💉 Tiêm nhắc uốn ván|120|!;💉 Tiêm phòng viêm gan B|180|!;💉 Tiêm phòng sởi|280|!;📖 Sổ tiêm chủng|15;🗓️ Đặt lịch nhắc tiêm|0|!',
  23: '💳 Làm thẻ ATM|50|!;📒 Mở sổ tiết kiệm|100|!;🧾 In sao kê|20|!;💵 Đổi tiền lẻ|5|!;🔐 Cấp lại mã PIN|30|!;📱 Đăng ký ngân hàng điện tử|0|!;🐷 Lợn đất tiết kiệm|45',
  24: '🏋️ Vé tập một buổi|40|!;🏋️ Tập cùng huấn luyện viên|200|!;🧘 Lớp yoga|80|!;🚴 Lớp đạp xe|70|!;🥊 Lớp boxing|100|!;💧 Nước lọc|10|water;🥛 Sữa tươi|12|milk;🍌 Chuối|7|banana;🧤 Găng tay tập|130;🧣 Khăn tập|50',
  25: '🍼 Sữa bột (hộp)|420;🍼 Bình sữa|130;🧷 Bỉm (gói)|260;🧻 Khăn ướt|28;🧃 Sữa tươi|8|milk;🥛 Sữa chua|7|yogurt;🥣 Bột ăn dặm|85;🧴 Sữa tắm bé|110;🧸 Đồ chơi gặm nướu|65;🧃 Thùng sữa hộp|310',
  26: '📋 Tư vấn việc làm|0|!;🗣️ Học thử tiếng Nhật|100|!;🗣️ Học thử tiếng Hàn|100|!;🗣️ Học thử tiếng Đức|100|!;📝 Kiểm tra hồ sơ|50|!;🛂 Hướng dẫn làm hộ chiếu|30|!;📷 Chụp ảnh hồ sơ|40|!;📘 Sách từ vựng|65',
  27: '🪧 Băng rôn (mét)|90|!;🪪 Danh thiếp (hộp)|60|!;🏷️ Tem nhãn|80|!;📜 Áp phích A2|70|!;👕 In áo lớp|110|!;☕ In cốc|75|!;💡 Biển hộp đèn|1500|!;🖼️ Tranh canvas|220;🏆 Kỷ niệm chương|180',
  28: '💻 Máy tính xách tay|9500;🖱️ Chuột|120;⌨️ Bàn phím|250;📷 Camera wifi|480;💾 USB 32 GB|110;🖥️ Màn hình|2400;🖨️ Mực in|220;📡 Bộ phát wifi|390;🧽 Vệ sinh máy tính|100|!;🔧 Cài lại máy|150|!;🎧 Tai nghe có mic|210;🎒 Túi chống sốc|140',
  29: '🦐 Tôm sú (kg)|320;🦑 Mực ống (kg)|290;🦀 Cua (con)|180;🐟 Cá trắm (kg)|75;🐟 Cá chép (kg)|80;🐚 Ngao (kg)|30;🐚 Ốc hương (kg)|380;🦞 Tôm hùm|950;🐟 Cá hồi (khúc)|210;🔪 Làm cá tại chỗ|10|!;🧊 Đá ướp|5',
  30: '📦 Gửi hàng nội tỉnh|18|!;📦 Gửi hàng liên tỉnh|32|!;🚀 Gửi hỏa tốc|75|!;✉️ Gửi thư|8|!;📮 Tem thư|4;📦 Hộp giấy|7;🩹 Băng dính|12;🔎 Tra cứu đơn hàng|0|!',
  31: '💄 Son dưỡng|65;🧴 Sữa rửa mặt|140;🧴 Kem chống nắng|190;🧴 Kem dưỡng ẩm|220;🧖 Mặt nạ giấy|18;🧴 Nước tẩy trang|160;🧴 Dầu gội|120;🌸 Nước hoa mini|180;💅 Sơn móng tay|35;🪞 Gương nhỏ|25;🧻 Bông tẩy trang|30;🧴 Kem tay|55',
  32: '💆 Chăm sóc da mặt|220|!;💆 Massage vai gáy|180|!;🧖 Xông hơi|150|!;💅 Làm móng|90|!;🦶 Ngâm chân thảo dược|80|!;🌿 Gội đầu dưỡng sinh|100|!;🧴 Tinh dầu|130;🧖 Mặt nạ giấy|20',
  33: '🚽 Bồn cầu|2100;🚰 Chậu rửa|850;🚿 Sen cây|1300;🚰 Vòi lavabo|420;🪞 Gương phòng tắm|390;🧱 Gạch lát (m²)|165;🧱 Gạch ốp (m²)|180;🛁 Bồn tắm|6200;🧻 Hộp giấy|95;🚿 Dây sen|60;📐 Tư vấn thiết kế|0|!',
  34: '🍪 Bánh quy gừng|15|gingerbread;🥐 Bánh sừng bò|18;🍩 Bánh rán vòng|15;🍞 Bánh mì gối|28;🧁 Bánh nướng nhỏ|16;🍮 Bánh flan|12;🍰 Bánh kem miếng|35;🥖 Bánh mì trứng|18|banhmi;🧃 Sữa tươi|10|milk;🥛 Sữa chua|9|yogurt;🥧 Bánh trứng nướng|14',
  35: '👟 Giày chạy bộ|650;👟 Giày bóng rổ|850;⚽ Giày đá bóng|480;🩴 Dép quai ngang|120;🧦 Tất thể thao|40;👕 Áo đấu|180;🩳 Quần thể thao|150;⚽ Quả bóng đá|220;🏀 Quả bóng rổ|280;🏸 Vợt cầu lông|350;🎒 Túi thể thao|260;🧵 Dây giày|15',
  36: '🪑 Ghế gỗ|380;🪑 Bộ bàn ăn|4200;🛏️ Giường ngủ|5200;🚪 Tủ quần áo|4600;📚 Giá sách|950;🖥️ Bàn học|1200;🛋️ Sofa|6800;🪵 Đôn gỗ|250;🖼️ Khung tranh|140;🔨 Đóng theo yêu cầu|500|!',
  37: '🥜 Lạc rang|15;🌽 Ngô chiên|35;🍗 Gà rán|60|chicken;🧈 Đậu tẩm hành|30|tofu;🥒 Dưa chuột chẻ|15|cucumber;🥬 Rau muống xào|30|spinach;🦐 Tôm rim|80|shrimp;🧋 Trà đá|3|tea;🍹 Nước cam|20|oj;🍟 Khoai chiên|30|snack',
  38: '🔐 Khóa vân tay|2900;🔒 Khóa cửa thường|320;🔑 Đánh chìa khóa|15|!;🔑 Thẻ từ|45;🚪 Tay nắm cửa|160;🔔 Chuông cửa có hình|780;🔧 Lắp đặt tại nhà|200|!;🔋 Pin khóa|40;🔓 Ổ khóa treo|85',
  39: '⚙️ Bạc đạn|65;🛢️ Dầu nhớt|140;🔩 Bộ bu lông|30;⛓️ Dây xích|180;🧰 Lọc dầu|95;🧰 Lọc gió|120;🔋 Ắc quy|950;🛞 Lốp|1100;💡 Đèn pha|260;🧤 Găng tay bảo hộ|25;🔧 Bộ cờ lê|210;🧴 Mỡ bò|45',
  40: '👶 Quần áo bé|110;🧸 Gấu bông|140;🧦 Tất bé|18;🧢 Mũ sơ sinh|25;🍼 Bình sữa|130;🧷 Bỉm (gói)|260;🚼 Xe đẩy|1250;🧴 Sữa tắm bé|110;🛁 Chậu tắm bé|170;🧩 Đồ chơi xếp hình|95;📚 Truyện tranh|30',
  41: MEAL + ';🥢 Bún chả|40|bun;🍜 Phở gà|40|pho', 46: MEAL + ';🍲 Canh rau ngót|30|sweetleaf;🍧 Chè tráng miệng|20|che',
  42: '🍵 Chè Thái Nguyên (100 g)|55;🍵 Chè sen|120;🍵 Chè nhài|70;🍵 Chè ô long|140;🫖 Ấm trà gốm|230;🍵 Bộ chén|160;🍬 Kẹo lạc|25;🍬 Chè lam|35;🍵 Trà gừng|40;🧋 Uống thử một chén|0|tea',
  43: '✂️ Kéo cắt vải|85;✂️ Kéo học sinh|18;✂️ Kéo làm bếp|60;🥕 Nạo rau củ|25;🔪 Dao gọt hoa quả|30;🔪 Dao bếp|120;🪨 Đá mài|35;🔪 Mài dao kéo|10|!;🥄 Muôi thìa inox|40;🍳 Chảo gang|260',
  44: '🛏️ Phòng đơn một đêm|280|!;🛏️ Phòng đôi một đêm|380|!;⏰ Nghỉ trưa|120|!;🧺 Giặt đồ|40|!;🍳 Bữa sáng|40|omelet;💧 Nước lọc|10|water;🗺️ Bản đồ Sơn Tây|20;🚲 Thuê xe đạp nửa ngày|50|!',
  45: '📋 Hỏi thông tin tuyển dụng|0|!;🏢 Tham quan văn phòng|0|!;📇 Xin danh thiếp|0;📰 Lấy tờ giới thiệu|0;🧑‍💼 Hỏi chuyện nghề nghiệp|0|!',
  47: '🛵 Phụ kiện: baga|180;🪖 Mũ bảo hiểm|220;🧥 Áo mưa|60;🔧 Bảo dưỡng định kỳ|150|!;🛢️ Thay dầu|120|!;🛡️ Dán bảo vệ xe|300|!;🔒 Khóa chống trộm|190;🪞 Gương chiếu hậu|80;🧾 Hỏi thủ tục đăng ký|0|!',
  48: '🧽 Rửa xe máy|30|!;🚗 Rửa ô tô|80|!;✨ Đánh bóng|250|!;🧹 Hút bụi nội thất|60|!;🛢️ Thay dầu|110|!;🧴 Nước rửa kính|45;🌲 Sáp thơm|50;🧽 Khăn lau xe|25',
  50: '🎱 Chơi bi-a một giờ|50|!;🏓 Chơi bóng bàn một giờ|30|!;♟️ Chơi cờ|10|!;🎯 Ném phi tiêu|20|!;💧 Nước lọc|7|water;🧋 Trà đá|5|tea;🍟 Bim bim|8|snack;🪪 Thẻ hội viên|100',
  51: '🔋 Bộ ắc quy xe điện|1300;🔌 Bộ sạc|280;🛞 Săm xe|60;🛞 Lốp xe|180;🪖 Mũ bảo hiểm|180;🔧 Kiểm tra điện|40|!;🧥 Áo mưa|55;🔒 Khóa xe|90;💡 Đèn trước|75;🧺 Giỏ xe|85',
  53: '🎂 Bánh kem nhỏ|180;🎂 Bánh kem to|350;🍓 Bánh hoa quả|260;🍫 Bánh sô-cô-la|280;🧁 Bánh nướng nhỏ|15;🕯️ Nến số|10;🎉 Mũ sinh nhật|8;🎈 Bóng bay (10 quả)|30;🍪 Bánh quy gừng|15|gingerbread;🍰 Bánh kem miếng|35;🎁 Viết chữ lên bánh|10|!',
};
Object.assign(GOODS, {
  54: '🪣 Sơn nội thất (5 lít)|420;🪣 Sơn ngoại thất (5 lít)|560;🪣 Sơn lót|350;🪣 Chống thấm|480;🖌️ Chổi sơn|18;🧻 Con lăn|35;🎨 Pha màu theo mẫu|30|!;🩹 Băng dính giấy|12;🧤 Găng tay|15;🪜 Thang gấp|650;🧱 Bột bả (bao)|190',
  55: '🎫 Vé đi Hà Nội|60|!;🎫 Vé đi Lào Cai|250|!;🎫 Vé đi Sa Pa|300|!;🎫 Vé đi Hải Phòng|180|!;🎫 Vé đi Việt Trì|50|!;📦 Gửi hàng theo xe|40|!;🗓️ Xem giờ xe chạy|0|!;💧 Nước lọc|8|water;🍟 Bim bim|8|snack',
  56: '🍊 Cam|10|orange;🍌 Chuối|6|banana;🍉 Dưa hấu miếng|15|melon;🍎 Táo (kg)|60;🍇 Nho (kg)|90;🥭 Xoài (kg)|45;🐉 Thanh long (kg)|30;🍐 Lê (kg)|50;🍓 Dâu tây (hộp)|75;🥥 Dừa quả|18;🧺 Giỏ quà trái cây|280',
  57: '📐 Học thử Toán|50|!;🧪 Học thử Hóa|50|!;⚛️ Học thử Vật lí|50|!;📖 Học thử Ngữ văn|50|!;🇬🇧 Học thử tiếng Anh|50|!;🎨 Lớp vẽ|60|!;📝 Làm bài kiểm tra đầu vào|0|!;📓 Vở 200 trang|18;🖊️ Bút bi|4;📚 Sách bài tập|45',
  58: '🚲 Xe đạp địa hình|3900;🚲 Xe đạp đua|6200;🚲 Xe đạp trẻ em|1400;🛞 Săm xe|45;🛞 Lốp xe|160;🪖 Mũ xe đạp|180;🔔 Chuông xe|25;💡 Đèn xe|90;🔒 Khóa dây|70;🍶 Bình nước thể thao|65;🔧 Chỉnh đề, phanh|40|!;⛓️ Tra dầu xích|15|!',
  59: '🍚 Nồi cơm điện|650;🍳 Chảo chống dính|220;🫖 Ấm siêu tốc|210;🌀 Quạt cây|420;🚰 Máy lọc nước|3900;🔥 Bếp từ|1200;🥣 Bộ bát|160;🥄 Bộ thìa đũa|70;🧊 Bình giữ nhiệt|180;🧺 Giỏ nhựa|45;🥤 Máy xay|480;🧯 Bàn là|320',
  60: '🥣 Cháo thịt bằm|15;🥣 Cháo tôm bí đỏ|20;🥣 Cháo cá hồi|25;🥣 Cháo gà cà rốt|18;🥣 Cháo lươn|22;🎃 Súp bí đỏ|15|pumpkin;🥛 Sữa chua|8|yogurt;🧃 Sữa tươi|8|milk;🍮 Bánh flan|10',
  61: '🖥️ Chơi một giờ|8|!;🎮 Chơi đội 5 bạn|35|!;🖨️ In bài tập (10 trang)|6|!;📧 Gửi bài qua thư điện tử|2|!;🎧 Thuê tai nghe|3|!;💾 Chép dữ liệu|5|!;🍟 Bim bim|8|snack;💧 Nước lọc|6|water;🧋 Trà đá|3|tea',
  62: '🔥 Đổi bình gas 12 kg|430|!;🔥 Bếp gas đôi|890;🔧 Van gas an toàn|160;🧵 Dây dẫn gas|85;🚰 Máy lọc nước|3900;🧊 Lõi lọc số 1, 2, 3|180;🧊 Màng lọc RO|420;🔧 Thay lõi tại nhà|60|!;🔎 Kiểm tra rò gas|0|!;💧 Bình nước 19 lít|45;🚰 Vòi lọc|110',
  63: '🚪 Cửa thép vân gỗ|5200;🚪 Cửa cuốn (m²)|1150;🚪 Cửa xếp (m²)|680;🎛️ Điều khiển cửa cuốn|320;🔋 Bộ lưu điện|1900;⚙️ Mô tơ cửa cuốn|2600;🔒 Khóa cửa thép|540;🔩 Bản lề|45;🔧 Sửa cửa tại nhà|200|!;📐 Đo đạc, báo giá|0|!',
  64: '🏗️ Tôn lợp (m²)|125;🏗️ Tôn chống nóng (m²)|210;⬛ Sắt hộp (cây)|185;🔩 Thép xây dựng (cây)|160;🔩 Đinh vít tôn (túi)|35;🧵 Dây thép buộc (kg)|24;🪜 Lưới thép (m²)|48;✂️ Cắt theo kích thước|20|!;🚚 Chở đến công trình|150|!;🧤 Găng tay bảo hộ|25',
  65: '🗺️ Xem bản đồ các khu|0|!;🏠 Hỏi giá thuê nhà|0|!;🏡 Đi xem nhà cùng nhân viên|50|!;📑 Nghe giải thích sổ đỏ|30|!;📐 Đo diện tích đất|200|!;📰 Tờ tin nhà cho thuê|0;📋 Đăng tin cho thuê|40|!',
  66: '⚖️ Tư vấn pháp luật|100|!;⚖️ Trợ giúp pháp lý cho học sinh|0|!;📝 Soạn đơn từ|80|!;📑 Đọc giúp hợp đồng|120|!;📘 Sách luật phổ thông|65;🚦 Hỏi luật giao thông|0|!;👨‍🎓 Hỏi chuyện nghề luật|0|!',
  67: '✍️ Học thử một buổi|40|!;✍️ Luyện chữ nghiêng|50|!;🖋️ Bút mài|45;🖋️ Ngòi bút (hộp)|20;🫙 Mực tím|15;📓 Vở luyện chữ|12;📜 Bảng chữ mẫu|18;🧻 Giấy thấm|5;🔎 Xem bài viết mẫu|0|!',
  68: '🛏️ Đệm lò xo|3900;🛏️ Đệm bông ép|1450;🛌 Bộ chăn ga gối|780;🛌 Chăn hè|320;🧣 Chăn lông cừu|560;☁️ Gối ngủ|150;☁️ Gối ôm|170;🐻 Gối hình thú|120;🧵 Ga chống thấm|240;🛏️ Nằm thử đệm|0|!;🚚 Chở đệm tận nhà|80|!',
  69: '🧱 Gạch lát nền (m²)|165;🧱 Gạch ốp tường (m²)|180;🧱 Gạch giả gỗ (m²)|210;🧱 Gạch sân vườn (m²)|135;🧱 Ngói lợp (viên)|16;🧴 Keo dán gạch (bao)|210;🧴 Keo chà ron|65;📐 Ke cân bằng (túi)|40;✂️ Cắt gạch theo kích thước|50|!;📦 Mẫu gạch nhỏ|5;📐 Tính số gạch cho phòng|0|!',
  70: '⌚ Đồng hồ điện tử|180;⌚ Đồng hồ kim|420;⌚ Đồng hồ thông minh|890;⏰ Đồng hồ báo thức|95;🕰️ Đồng hồ treo tường|220;🕰️ Đồng hồ quả lắc|1900;🔋 Thay pin đồng hồ|30|!;🔧 Cắt mắt dây|20|!;🔧 Lau dầu đồng hồ|150|!;⌚ Dây da|110;⌚ Dây thép|140;🧽 Đánh bóng mặt kính|60|!;📦 Hộp đựng đồng hồ|50',
  71: '📷 Ảnh thẻ 3x4 (6 tấm)|35|!;📷 Ảnh thẻ 4x6 (6 tấm)|40|!;🎓 Ảnh kỷ yếu một bạn|90|!;👨‍👩‍👧 Ảnh gia đình|250|!;🖼️ Phục chế ảnh cũ|120|!;🪪 Ép plastic|6|!;🖼️ Khung ảnh|55;📔 Quyển album|95;🖨️ Rửa ảnh từ điện thoại (10 tấm)|30|!;💾 Chép ảnh vào USB|10|!',
  72: '🥟 Bánh bao nhân thịt|15;🥟 Bánh bao trứng cút|18;🥟 Bánh bao chay|10;🥟 Bánh bao nhân đậu|12;🥟 Bánh bao xá xíu|18;🥟 Sủi cảo (đĩa)|35;🍙 Xôi xéo|15|sticky;🧃 Sữa tươi|8|milk;🧋 Trà đá|3|tea;🥛 Sữa chua|7|yogurt',
  73: '📺 Sửa ti vi|250|!;📺 Thay màn hình ti vi|1900|!;📻 Sửa loa đài|120|!;🎛️ Sửa điều khiển|40|!;🔎 Kiểm tra lỗi|0|!;🎛️ Điều khiển đa năng|85;📡 Đầu thu kỹ thuật số|420;🔌 Dây HDMI|60;📺 Giá treo ti vi|130;🔋 Pin điều khiển (đôi)|15;🚚 Đến nhà lấy máy|50|!',
  74: '📘 Sách giáo khoa Toán|28;📗 Sách giáo khoa Ngữ văn|30;📙 Sách giáo khoa Hóa học|26;📕 Sách bài tập Vật lí|24;📖 Truyện ngắn Nam Cao|65;📖 Dế Mèn phiêu lưu ký|55;📚 Truyện tranh|30;🇬🇧 Từ điển Anh – Việt|190;🗺️ Bản đồ Việt Nam|40;🌍 Quả địa cầu|180;📓 Vở 200 trang|18;🖊️ Bút bi|4;🔖 Kẹp đánh dấu sách|8;📖 Đọc sách tại chỗ|0|!',
  75: '💺 Ghế massage toàn thân|28000;💺 Thử ghế massage|0|!;🏃 Máy chạy bộ|8900;🚴 Xe đạp tập|3200;🏋️ Tạ tay (đôi)|280;🧘 Thảm tập|150;🪢 Dây nhảy|45;🎗️ Dây kháng lực|90;🦶 Máy massage chân|2400;🏋️ Ghế tập bụng|1100;🧴 Dầu bôi trơn máy chạy|80;🔧 Bảo dưỡng máy tập|250|!',
  76: '🎣 Cần câu tay|180;🎣 Cần câu máy|520;🧵 Cuộn cước|35;🪝 Lưỡi câu (hộp)|15;🎈 Phao câu|12;🪱 Mồi câu|20;🧺 Giỏ đựng cá|85;🪑 Ghế câu gấp|140;👒 Mũ rộng vành|70;🦺 Áo phao|220;🔦 Đèn đội đầu|95;🔧 Buộc lưỡi giúp|5|!',
  77: '💡 Đèn chùm|2600;💡 Đèn thả bàn ăn|680;💡 Đèn ốp trần|350;🏮 Đèn lồng|90;🛋️ Đèn cây|780;📖 Đèn bàn học|260;🌙 Đèn ngủ|120;✨ Dây đèn nháy|45;💡 Bóng LED 9 W|38;🎚️ Công tắc|28;🔆 Đèn pha LED|320;🛠️ Lắp đèn tại nhà|120|!',
  78: '👔 May áo sơ mi|320|!;🤵 May bộ veston|2200|!;👖 May quần âu|380|!;👗 May áo dài|650|!;📏 Lấy số đo|0|!;🧵 Vải lụa (mét)|120;🧵 Vải thô (mét)|65;🧵 Vải kaki (mét)|90;🪡 Sửa quần áo|30|!;🔘 Cúc áo (túi)|10;👔 Cà vạt|95;🧵 Chỉ may (cuộn)|8',
  79: '🏺 Bình gốm|320;🏺 Lọ hoa|140;🍵 Bộ ấm chén|260;🐘 Tượng voi sứ|350;🐷 Lợn sứ|80;🐟 Tranh gốm cá chép|480;🍚 Bát cơm (bộ 10)|160;🍽️ Đĩa sứ|35;🪴 Chậu cây gốm|75;⛲ Thác nước mini|690;🧧 Tượng Tỳ hưu nhỏ|210',
  80: '🔊 Loa bluetooth nhỏ|390;🔊 Loa kéo|2900;🔊 Loa để bàn|1250;🎧 Tai nghe chụp tai|680;🎧 Tai nghe nhét tai|190;🎤 Micro không dây|520;🎛️ Âm ly|1800;🔌 Dây loa (mét)|15;🎵 Nghe thử|0|!;🔧 Chỉnh âm thanh hội trường|300|!',
  81: '🎁 Giỏ quà nhỏ|250;🎁 Giỏ quà lớn|650;🧧 Phong bao lì xì (xấp)|15;🍬 Mứt Tết (hộp)|75;🍪 Hộp bánh quy|95;🥜 Hạt hướng dương (gói)|40;🍵 Hộp chè|120;🏮 Đèn lồng đỏ|60;🎀 Gói quà theo ý|20|!;🍯 Mật ong|140',
  82: '👜 Túi xách|290;🎒 Balo|260;👛 Ví cầm tay|140;💼 Cặp da|480;🧵 Thắt lưng da|160;👞 Giày da|520;👡 Dép quai hậu|130;🧳 Va li|690;🔧 Đục thêm lỗ thắt lưng|5|!;🪡 Khâu lại giày|40|!;🧴 Xi đánh giày|25',
  83: '❄️ Sửa điều hòa|250|!;❄️ Vệ sinh điều hòa|150|!;🧊 Sửa tủ lạnh|220|!;🧺 Sửa máy giặt|200|!;🧺 Vệ sinh lồng giặt|180|!;💨 Nạp ga điều hòa|350|!;❄️ Điều hòa cũ|3200;🧊 Tủ lạnh mini|1900;🎛️ Điều khiển điều hòa|90;🔌 Ổn áp|850;🔎 Kiểm tra máy|0|!',
  84: '🍚 Gạo tẻ (5 kg)|110;🍚 Gạo tám thơm (5 kg)|135;🍚 Gạo nếp (2 kg)|60;🍚 Gạo lứt (2 kg)|70;🌽 Ngô hạt (kg)|14;🫘 Đỗ xanh (kg)|55;🥜 Lạc nhân (kg)|65;🐔 Cám gà (bao)|290;🐟 Cám cá (bao)|310;🚚 Chở gạo tận nhà|15|!',
  85: '🌿 Trà thảo dược (hộp)|65;🌿 Xịt họng thảo dược|48;🍬 Kẹo ngậm gừng|22;🍯 Mật ong|140;🌿 Tinh dầu tràm|75;🌿 Tinh dầu sả|60;🧴 Dầu gội bồ kết|85;🦶 Muối ngâm chân|35;🍵 Trà gừng|40;🧼 Xà phòng thảo mộc|30;🌿 Túi thơm|25',
  86: '🩺 Khám sức khỏe ban đầu|0|!;🩹 Băng vết thương|0|!;📏 Đo chiều cao, cân nặng|0|!;🩺 Đo huyết áp|0|!;💉 Hỏi lịch tiêm chủng|0|!;🥤 Oresol (gói)|4;😷 Khẩu trang (hộp)|35;📖 Sổ theo dõi sức khỏe|10;🧼 Học rửa tay đúng cách|0|!',
  87: '🇬🇧 Dịch tiếng Anh (trang)|60|!;🇯🇵 Dịch tiếng Nhật (trang)|120|!;🇰🇷 Dịch tiếng Hàn (trang)|110|!;🇨🇳 Dịch tiếng Trung (trang)|90|!;🇫🇷 Dịch tiếng Pháp (trang)|110|!;📑 Dịch học bạ|150|!;📜 Chứng thực bản dịch|50|!;📄 Photocopy (20 trang)|6|!;📁 Bìa hồ sơ|10',
  88: '🪟 Rèm vải (bộ)|650;🪟 Rèm cuốn|380;🪟 Rèm sáo gỗ|720;🪟 Rèm voan trắng|290;🚿 Rèm phòng tắm|85;🧵 May rèm theo cỡ|150|!;🔩 Thanh treo rèm|120;⭕ Khoen rèm (túi)|25;🎀 Dây buộc rèm|20;📏 Đo cửa tại nhà|0|!;🧺 Giặt rèm|90|!',
  89: '🐶 Thức ăn cho chó|85;🐱 Thức ăn cho mèo|78;🐔 Vitamin cho gà|32;🐖 Men tiêu hóa cho lợn|45;🐕 Vòng cổ trị ve|55;🧴 Sữa tắm cho chó|68;💉 Tiêm phòng dại|60|!;🩺 Khám thú cưng|50|!;🪮 Lược chải lông|30;🧹 Thuốc sát trùng chuồng|70;🥣 Bát ăn cho thú cưng|25',
  90: '🚗 Dán phim cách nhiệt|1800|!;💺 Bọc ghế da|3500|!;🧶 Thảm lót sàn xe|650;📺 Màn hình ô tô|3900;📷 Camera hành trình|1450;🔊 Loa cánh cửa|900;🌸 Nước hoa ô tô|120;📱 Giá kẹp điện thoại|85;🧽 Khăn lau xe|35;☀️ Tấm che nắng|110;💡 Đèn LED nội thất|160;🧸 Gối tựa đầu|140',
  91: '🛞 Lốp xe máy|320;🛞 Lốp ô tô|1350;🔋 Ắc quy xe máy|350;🔋 Ắc quy ô tô|1450;🩹 Vá lốp|30|!;💨 Bơm lốp|5|!;⚖️ Cân bằng động|100|!;🔄 Đảo lốp|80|!;🛢️ Dầu nhớt|140;⚡ Sạc ắc quy|40|!;🔩 Van lốp|15',
  92: '🔧 Bảo dưỡng định kỳ|850|!;🛢️ Thay dầu máy|550|!;🛑 Thay má phanh|480|!;❄️ Nạp ga điều hòa ô tô|400|!;🧼 Rửa khoang máy|150|!;🎨 Sơn lại một mảng|700|!;🔎 Kiểm tra gầm|0|!;🧰 Lọc gió động cơ|180;💧 Nước làm mát|95;🌧️ Cần gạt mưa|160',
  93: '🧱 Gạch đỏ (100 viên)|130;🏗️ Xi măng (bao)|88;⛱️ Cát vàng (khối)|420;🪨 Đá dăm (khối)|360;🔩 Thép cây|115;🪣 Vữa trộn sẵn (bao)|75;🧤 Găng tay bảo hộ|15;⛑️ Mũ bảo hộ|65;🪚 Thước thủy|90;🚚 Chở vật liệu|200|!;🪜 Thuê giàn giáo (ngày)|50|!',
  94: '🛵 Bảo hiểm xe máy|66|!;🚗 Bảo hiểm ô tô|480|!;🎒 Bảo hiểm học sinh|100|!;🏠 Bảo hiểm nhà|350|!;✈️ Bảo hiểm du lịch|90|!;📋 Tư vấn miễn phí|0|!;🧾 Nộp hồ sơ bồi thường|0|!;🖊️ Bút bi tặng kèm|0;🗓️ Lịch bàn|30',
  95: '🔌 Dây điện đôi (cuộn)|420;🔌 Dây cáp 3 pha (mét)|65;🔌 Dây đơn (cuộn)|260;🧷 Băng dính điện|8;🔲 Ống luồn dây|18;🔘 Công tắc|25;🔌 Ổ cắm kéo dài|95;⚡ Aptomat|85;🔧 Kìm cắt dây|75;🔎 Bút thử điện|20;📦 Tủ điện nhỏ|240',
  96: '👰 Trang điểm cô dâu|900|!;💄 Trang điểm dự tiệc|250|!;💇 Làm tóc dự tiệc|150|!;🎓 Trang điểm chụp kỷ yếu|120|!;👗 Thuê váy cưới|1200|!;👘 Thuê áo dài|120|!;💐 Hoa cầm tay|180;📿 Phụ kiện cài tóc|60;💅 Làm móng|80|!;🧴 Nước tẩy trang|95',
  97: '🌾 Lúa giống (kg)|28;🌽 Ngô giống (gói)|55;🥬 Hạt giống rau|12;🍅 Hạt giống cà chua|15;🌱 Phân bón NPK (bao)|290;🌱 Phân vi sinh|95;🪴 Đất trồng cây|35;🧤 Găng tay làm vườn|20;🚿 Bình tưới|65;✂️ Kéo cắt cành|85;📋 Hỏi cách chăm cây|0|!',
  98: '🐜 Diệt mối tận gốc|900|!;🪳 Phun gián|250|!;🦟 Phun muỗi|300|!;🐀 Đặt bẫy chuột|150|!;🔎 Khảo sát tại nhà|0|!;🏠 Chống mối nhà mới|1500|!;🪤 Bẫy chuột|45;🧴 Bình xịt côn trùng|65;🦟 Vợt muỗi|110',
  99: '📺 Tivi 43 inch|6900;🧊 Tủ lạnh|7500;🧺 Máy giặt|6200;❄️ Điều hòa|8300;💨 Quạt cây|450;🍚 Nồi cơm điện|790;🔥 Bếp từ|1250;🍳 Lò vi sóng|1650;🧃 Máy xay sinh tố|520;👕 Bàn là|380;🥘 Nồi chiên không dầu|1490;💧 Ấm siêu tốc|250;🚚 Giao lắp tận nhà|0|!',
  100: '🍱 Cơm chay|35|comtam;🥬 Rau củ luộc|20;🧈 Đậu sốt cà chua|18;🍄 Nấm kho tiêu|30;🥟 Nem chay|25;🍜 Bún chay|35|bunbo;🥜 Muối vừng lạc (hũ)|28;🌿 Giò chay|65;🥛 Sữa đậu nành|10;🫘 Đậu hũ non|12;🍚 Gạo lứt (kg)|38',
});
Object.assign(GOODS, {
  101: '🍦 Kem ốc quế|15;🍨 Kem ly ba viên|35;🍧 Kem tươi trà xanh|25;🍫 Kem sô-cô-la|20;🍓 Kem dâu|20;🥥 Kem dừa|30;🍌 Kem chuối|10;🧇 Bánh quế kẹp kem|30;🥛 Sữa chua|10|yogurt;🧋 Trà đá|3|tea;🍹 Nước cam|20|oj;🧊 Hộp kem mang về|85',
  102: '🌿 Trà sâm (hộp)|180;🍯 Sâm ngâm mật ong (hũ)|390;🥣 Chè yến một bát|65;🪺 Yến chưng sẵn (hộp 6 lọ)|240;🍬 Kẹo hồng sâm|85;🍵 Trà táo đỏ, kỷ tử|75;🎁 Hộp quà biếu ông bà|650;🥤 Nước yến (lon)|15;🌰 Táo đỏ sấy (gói)|60;📋 Hỏi cách dùng|0|!',
  103: '🐶 Thức ăn hạt cho chó|95;🐱 Thức ăn hạt cho mèo|88;🥫 Pa-tê cho mèo|22;🦴 Xương gặm|25;🎾 Bóng cao su|30;🪮 Lược chải lông|35;🛁 Tắm, sấy cho chó nhỏ|120|!;✂️ Cắt tỉa lông|180|!;🏠 Chuồng nhỏ|390;🎀 Vòng cổ có chuông|40;🧴 Sữa tắm thú cưng|75;🐹 Lồng cho chuột lang|220',
  104: '🪖 Mũ bảo hiểm nửa đầu|180;🪖 Mũ ba phần tư|290;🪖 Mũ trùm kín đầu|480;🧒 Mũ bảo hiểm trẻ em|160;🕶️ Kính chắn gió cho mũ|45;🧥 Áo mưa bộ|180;🧥 Áo mưa cánh dơi|65;🧤 Găng tay|35;😷 Khẩu trang vải|15;🧽 Vệ sinh mũ|20|!;🔧 Thay quai mũ|15|!',
  105: '💐 Hoa cầm tay cô dâu|350;🎀 Trang trí phông cưới|3500|!;🎪 Thuê khung rạp|2500|!;🪑 Thuê bàn ghế (10 bàn)|900|!;💌 In thiệp cưới (50 tấm)|250|!;🚗 Kết hoa xe cưới|600|!;🌹 Lẵng hoa chúc mừng|400;🎈 Cổng bóng bay|700|!;🎉 Trang trí sinh nhật|800|!;📋 Hỏi báo giá|0|!',
  106: '💅 Sơn móng tay|60|!;💅 Vẽ hoa văn lên móng|30|!;✂️ Cắt, giũa móng|25|!;👁️ Chải và uốn mi|120|!;🦶 Chăm sóc da chân|100|!;🧴 Kem dưỡng tay|75;💅 Lọ sơn móng|45;🧴 Nước tẩy móng|25;🧰 Bộ dụng cụ làm móng|90',
  107: '🍗 Đùi gà rán|35|chicken;🍗 Combo gà rán, khoai, nước|79|chicken;🍟 Khoai tây chiên|25|snack;🍔 Bánh mì kẹp gà|39;🥗 Bắp cải trộn|20;🍚 Cơm gà rán|45|friedrice;🌽 Ngô bơ|15;🧃 Nước cam|15|oj;💧 Nước lọc|8|water;🍦 Kem ly|15',
  108: '👘 Áo dài may sẵn|480;👘 May áo dài theo số đo|850|!;🎒 Áo dài nữ sinh trắng|360;👰 Áo dài cưới|1900;🤵 Áo dài nam|720;👘 Thuê áo dài chụp kỷ yếu|120|!;📏 Lấy số đo|0|!;🧵 Vải lụa in hoa (mét)|160;👒 Khăn xếp|90;🪡 Sửa áo dài|50|!;👧 Áo dài trẻ em|220',
  109: '🥬 Rau cải (bó)|12;🥦 Súp lơ|25;🥕 Cà rốt (kg)|22;🍅 Cà chua (kg)|28;🥔 Khoai tây (kg)|24;🥚 Trứng gà ta (10 quả)|42;🍗 Gà ta làm sẵn (con)|190;🥩 Thịt lợn (500 g)|75;🐟 Cá trắm khúc (kg)|95;🧈 Đậu phụ (bìa)|4;🍌 Chuối|6|banana;🍊 Cam|9|orange;🍯 Mật ong|140',
  110: '🥤 Nước mía|10;🥤 Nước mía tắc|12;🥤 Nước mía cam|15;🥥 Dừa tươi|20;🍋 Nước chanh|12;🧋 Trà đá|3|tea;🌻 Hạt hướng dương (đĩa)|15;🍟 Bim bim|7|snack;💧 Nước lọc|5|water;🍊 Cam|8|orange',
  111: '🧸 Gấu bông|150;🎁 Hộp quà gói sẵn|120;🕯️ Nến thơm|85;🖼️ Khung ảnh|55;🎵 Hộp nhạc|180;💌 Thiệp chúc mừng|10;🔑 Móc khóa|20;🌍 Quả cầu tuyết|95;📓 Sổ tay bìa cứng|45;🎀 Gói quà theo ý|20|!;☕ Cốc in hình|75;🎈 Bóng bay (5 quả)|15',
  112: '🧴 Dầu gội Thái|85;🧴 Sữa tắm Thái|90;🧺 Nước giặt Thái (túi)|125;🍜 Mì chua cay (gói)|8;🥭 Xoài sấy dẻo (gói)|55;🍬 Kẹo me|25;🥤 Trà sữa Thái (hộp)|65;🧦 Dép đi trong nhà|60;🍪 Bánh quy bơ|45;🌿 Cao xoa, dầu gió|35;🫙 Nước chấm chua ngọt|40',
  113: '👕 Áo phông trẻ em|85;👖 Quần dài trẻ em|120;👗 Váy bé gái|160;🧥 Áo khoác ấm|280;🧦 Tất (3 đôi)|35;🧢 Mũ trẻ em|50;👟 Giày trẻ em|190;🎒 Balo mẫu giáo|150;🧣 Khăn quàng|45;🧤 Găng tay len|30;👶 Bộ quần áo sơ sinh|110;👕 Đồng phục mùa đông|230',
});
/** Trades that also have one of the bigger windows of shops.js. */
const EXTRA = { 1: ['pho', '🍜 Gọi phở theo ý'], 3: ['thuoc', '🩺 Hướng dẫn sơ cứu'], 4: ['cattoc', '💇 Đổi kiểu tóc'], 5: ['dienthoai', '📱 Mua điện thoại'], 7: ['banhmi', '🥖 Chọn nhân bánh mì'], 8: ['suaxe', '🚲 Bảo dưỡng xe đạp'], 9: ['vpp', '🎒 Mua balo'], 10: ['trasua', '🧋 Pha trà sữa theo ý'], 13: ['photo', '🖨️ In tài liệu, làm thẻ'] };

const parsed = new Map();
const goodsOf = (trade) => { if (!parsed.has(trade)) parsed.set(trade, (GOODS[trade] || GROCERY).split(';').map(s => { const [t, p, x] = s.split('|'), i = t.indexOf(' '); return { icon: t.slice(0, i), name: t.slice(i + 1), price: +p * 1000, food: x && x !== '!' ? x : null, service: x === '!' }; })); return parsed.get(trade); };
/** What this one shop has: { list: [{…goods, price, out}], missing: [names] }. */
export function stockOf(shop) {
  if (shop.stock) return shop.stock;
  const all = goodsOf(shop.trade), a = Math.round(shop.x), b = Math.round(shop.z), share = 0.5 + hash(a, b, 1) * 0.25, list = [], missing = [];
  const sure = (g) => !!shop.must?.includes(g.name), ranked = all.map((g, i) => ({ g, k: sure(g) ? -1 : hash(a, b, 10 + i) })).sort((p, q) => p.k - q.k), n = Math.max(Math.min(4, all.length), Math.min(all.length - 1, Math.round(all.length * share)));
  const has = new Set(ranked.slice(0, n).map(r => r.g)), dear = 0.92 + hash(a, b, 2) * 0.2;
  all.forEach((g, i) => { if (!has.has(g)) { missing.push(g.name); return; } const step = g.price < 20000 ? 1000 : g.price < 200000 ? 5000 : 10000; list.push({ ...g, price: g.price ? Math.max(step, Math.round(g.price * dear * (0.95 + hash(a, b, 40 + i) * 0.1) / step) * step) : 0, out: list.length > 1 && !g.service && !sure(g) && hash(a, b, 70 + i) < 0.12 }); });
  return shop.stock = { list, missing };
}

/** Shops of the pieces of town that are built at the moment. */
export const OPEN_SHOPS = new Set();
const DIRS = ['bắc', 'đông bắc', 'đông', 'đông nam', 'nam', 'tây nam', 'tây', 'tây bắc'];
function whoHas(shop, name) {
  let best = null, bd = 1e9;
  for (const s of OPEN_SHOPS) { if (s === shop || s.trade !== shop.trade) continue; const d = Math.hypot(s.x - shop.x, s.z - shop.z); if (d > 3 && d < bd && stockOf(s).list.some(g => g.name === name && !g.out)) { best = s; bd = d; } }
  if (!best) return null;
  return `Tiệm cùng loại cách đây khoảng ${Math.max(5, Math.round(bd / 5) * 5)} m về hướng ${DIRS[Math.round(yawToHeading(Math.atan2(shop.x - best.x, shop.z - best.z)) / 45) % 8]} đang có món này.`;
}

/** ctx: shopCtx() of main.js, with goods() and addGoods(names). */
export function openStreetShop(shop, ctx) {
  const [trade, color] = SIGNS[shop.trade], sign = shop.name || trade, { list, missing } = stockOf(shop), extra = EXTRA[shop.trade], sel = new Set();
  const el = modal('streetShopModal', `CỬA HÀNG TRÊN PHỐ · 💰 Ví: ${vnd(ctx.money())}`, sign, 'shop-modal'), body = el.querySelector('.act-body');
  body.className = 'act-body shop-body'; body.style.setProperty('--shop', color);
  const close = () => { el.classList.add('hidden'); ctx.onClose?.(); }, bag = ctx.goods();
  body.innerHTML = `<div class="sh-grid">${list.map((g, i) => `<button class="sh-item" data-i="${i}"${g.out ? ' disabled style="opacity:.45"' : ''}>${g.food ? `<img src="${foodThumb(g.food)}" alt="">` : `<span style="font-size:40px;line-height:64px;opacity:1">${g.icon}</span>`}<b>${g.name}</b><span>${g.out ? 'Hết hàng' : g.price ? vnd(g.price) : 'Miễn phí'}${bag[g.name] ? ` · đã có ${bag[g.name]}` : ''}</span></button>`).join('')}</div>
    ${missing.length ? `<p class="muted small">Tiệm này không bán, bấm để hỏi tiệm khác:</p><div class="sh-opts">${missing.map((m, i) => `<button data-m="${i}">${m}</button>`).join('')}</div>` : ''}
    <div class="sh-foot" style="position:sticky;bottom:-20px;background:#171c2b;padding:10px 0 20px"><span class="sh-total">Chưa chọn món</span><span>${extra ? `<button class="btn" data-extra>${extra[1]}</button> ` : ''}<button class="btn primary" data-buy disabled>Mua</button></span></div>`;
  const chosen = () => [...sel].map(i => list[i]), total = () => chosen().reduce((n, g) => n + g.price, 0);
  body.querySelectorAll('[data-i]').forEach(b => b.onclick = () => {
    const i = +b.dataset.i;
    if (sel.has(i)) sel.delete(i);
    else { const foods = [...chosen(), list[i]].filter(g => g.food).map(g => g.food); if (sanitizeTray(foods).length < foods.length) { ctx.toast('Khay chỉ để vừa một món chính, hai món mặn và một đồ uống. Bỏ bớt món cùng loại đã nhé.'); return; } sel.add(i); }
    b.classList.toggle('on', sel.has(i)); ctx.audio?.click?.();
    body.querySelector('.sh-total').textContent = sel.size ? `${chosen().map(g => g.name).join(', ')} – ${vnd(total())}` : 'Chưa chọn món'; body.querySelector('[data-buy]').disabled = !sel.size;
  });
  body.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { ctx.audio?.click?.(); ctx.toast(whoHas(shop, missing[+b.dataset.m]) || 'Quanh đây chưa thấy tiệm nào cùng loại có món này.', '', 6000); });
  if (extra) body.querySelector('[data-extra]').onclick = () => { el.classList.add('hidden'); openShop(extra[0], ctx); };
  body.querySelector('[data-buy]').onclick = () => {
    const got = chosen(), names = got.map(g => g.name).join(', '); if (!got.length || !ctx.pay(total(), names)) return;
    const keep = got.filter(g => !g.food && !g.service), done = got.filter(g => g.service), food = got.filter(g => g.food);
    ctx.addGoods(keep.map(g => g.name)); close();
    if (done.length) ctx.toast(`✅ Đã xong: <b>${done.map(g => g.name).join(', ')}</b>.`, 'ok', 5000);
    if (keep.length) ctx.toast(`🛍️ Đã mua: <b>${keep.map(g => g.name).join(', ')}</b>.`, 'ok', 5000);
    if (food.length) ctx.eat(food.map(g => g.food), food.map(g => g.name).join(', '));
  };
  show(el, ctx);
}
