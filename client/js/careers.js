// Nghề nghiệp: mỗi nghề là một ca làm – đi tới chỗ làm rồi làm đúng việc của nghề đó (nhớ đơn, tính tiền, gõ văn bản,
// làm đúng quy trình, canh nhịp tay, trả lời câu hỏi chuyên môn). 24 nghề phổ thông và 20 nghề khó, lương cao.
// Tất cả chạy trên máy người chơi như ví tiền.
const FOOD = ['🍚 Cơm', '🥩 Thịt bò', '🐔 Thịt gà', '🐟 Cá', '🥚 Trứng', '🥬 Rau cải', '🍅 Cà chua', '🧅 Hành', '🧄 Tỏi', '🌶️ Ớt', '🍜 Bánh phở', '🥕 Cà rốt', '🍄 Nấm', '🧂 Muối', '🍋 Chanh', '🥒 Dưa chuột'];
const STORE = ['🥤 Nước ngọt', '🍜 Mì gói', '🍞 Bánh mì', '🥛 Sữa', '🍫 Sô-cô-la', '🧻 Giấy ăn', '🪥 Bàn chải', '🧴 Dầu gội', '🔋 Pin', '☂️ Ô', '🍙 Cơm nắm', '🧃 Nước ép', '🍪 Bánh quy', '🧼 Xà phòng', '✏️ Bút', '🍬 Kẹo'];
const DRINK = ['🍵 Trà', '🥛 Sữa tươi', '🧋 Trân châu', '🧊 Đá', '🍯 Đường', '🍓 Dâu', '🥭 Xoài', '🍋 Chanh', '☕ Cà phê', '🍫 Ca cao', '🥥 Dừa', '🍑 Đào', '🌿 Bạc hà', '🍮 Pudding', '🧀 Kem phô mai', '🍊 Cam'];
const TOOLS = ['🔧 Cờ lê', '🔩 Ốc vít', '🪛 Tua vít', '🔨 Búa', '🛢️ Dầu nhớt', '🛞 Lốp', '🔋 Ắc quy', '💡 Bóng đèn', '🧰 Kìm', '📏 Thước', '🧤 Găng tay', '🪜 Thang', '🔌 Dây điện', '🧱 Gạch', '🪣 Xô vữa', '🦺 Áo bảo hộ'];
const MED = ['💊 Paracetamol', '🩹 Băng gạc', '🧴 Cồn sát khuẩn', '🌡️ Nhiệt kế', '💉 Bơm tiêm', '😷 Khẩu trang', '🧪 Ống nghiệm', '🩺 Ống nghe', '🧤 Găng y tế', '💧 Nước muối sinh lý', '🍊 Vitamin C', '🩸 Máy đo huyết áp'];
const BAKE = ['🌾 Bột mì', '🥚 Trứng', '🧈 Bơ', '🥛 Sữa', '🍯 Đường', '🧂 Muối', '🫧 Men nở', '🍫 Sô-cô-la', '🍓 Dâu', '🥜 Lạc', '🧀 Phô mai', '🍋 Chanh'];

// task makers: [kind, options]
const order = (pool, n, times = 1, secs = 6) => ['order', { pool, n, times, secs }];
const math = (kind, times, secs) => ['math', { kind, times, secs }];
const seq = (steps, secs, slips = 1) => ['seq', { steps, secs, slips }];
const type = (texts, secs) => ['type', { texts, secs }];
const react = (hits, zone, speed, misses = 2, label = 'Dừng đúng vạch xanh') => ['react', { hits, zone, speed, misses, label }];
const quiz = (qs, need) => ['quiz', { qs, need: need ?? qs.length }];
const route = (stops, secsPerKm, motor = false) => ['route', { stops, secsPerKm, motor }];

/** Ordinary jobs: [id, icon, name, pay, what you do, tasks] */
const EASY = [
  ['chef', '🍳', 'Đầu bếp nhà hàng', 350000, 'Nhớ nguyên liệu của từng món rồi lấy cho đúng', [order(FOOD, 4, 3)]],
  ['store', '🏪', 'Nhân viên cửa hàng tiện lợi', 260000, 'Lấy đúng hàng khách cần và thối tiền cho đúng', [order(STORE, 4, 2), math('change', 2, 25)]],
  ['barista', '🧋', 'Nhân viên pha chế trà sữa', 230000, 'Nhớ công thức từng ly và pha cho đúng', [order(DRINK, 4, 3)]],
  ['waiter', '🍽️', 'Phục vụ bàn', 200000, 'Nhớ món khách gọi, bưng ra không thiếu món nào', [order(FOOD, 5, 2, 7)]],
  ['cashier', '🧾', 'Thu ngân siêu thị', 280000, 'Tính tiền thối lại thật nhanh', [math('change', 4, 22)]],
  ['guard', '💂', 'Bảo vệ tòa nhà', 180000, 'Soi thẻ ra vào đúng lúc', [react(4, 0.26, 0.9, 2, 'Bấm khi thẻ vào đúng ô quét')]],
  ['cleaner', '🧹', 'Nhân viên vệ sinh', 170000, 'Lau dọn đều tay, đúng nhịp', [react(5, 0.28, 0.85, 3, 'Bấm khi chổi tới chỗ bẩn')]],
  ['barber', '💈', 'Thợ cắt tóc', 270000, 'Đưa kéo thật chuẩn', [react(5, 0.2, 1.05, 2, 'Bấm khi kéo tới đúng đường cắt')]],
  ['mechanic', '🔧', 'Thợ sửa xe máy', 330000, 'Lấy đúng đồ nghề và thay lốp đúng trình tự', [order(TOOLS, 4, 1), seq(['Dựng xe chân chống giữa', 'Tháo bánh xe', 'Cạy lốp, rút săm ra', 'Tìm chỗ thủng và vá', 'Lắp săm lốp lại', 'Bơm đủ hơi, kiểm tra'], 9)]],
  ['electric', '💡', 'Thợ điện dân dụng', 340000, 'Sửa điện an toàn, đúng thứ tự', [seq(['Ngắt cầu dao', 'Thử bút điện xem còn điện không', 'Tháo thiết bị hỏng', 'Đấu dây thiết bị mới', 'Quấn băng cách điện', 'Đóng cầu dao, thử lại'], 9), order(TOOLS, 4, 1)]],
  ['builder', '🧱', 'Thợ xây', 300000, 'Đặt gạch thẳng hàng và tính diện tích tường', [react(4, 0.22, 1.0, 2, 'Bấm khi viên gạch thẳng hàng'), math('area', 2, 30)]],
  ['farmer', '🌾', 'Nông dân trồng lúa', 200000, 'Làm đúng các bước của một vụ lúa', [seq(['Cày bừa làm đất', 'Gieo mạ', 'Cấy lúa', 'Bón phân, làm cỏ', 'Tháo nước khi lúa chín', 'Gặt lúa'], 8)]],
  ['seller', '📱', 'Bán hàng online', 300000, 'Trả lời khách thật nhanh và tính tiền giảm giá', [type(['Dạ shop còn hàng ạ, em gửi ngay trong hôm nay nhé'], 40), math('pct', 2, 28)]],
  ['tutor', '📚', 'Gia sư', 350000, 'Giải nhanh bài toán cho học trò', [math('mix', 4, 25)]],
  ['clerk', '💻', 'Nhân viên văn phòng', 300000, 'Soạn văn bản nhanh và chính xác', [type(['Kính gửi quý khách hàng, công ty xin thông báo lịch nghỉ lễ', 'Biên bản cuộc họp sáng thứ hai đã được gửi cho các phòng ban'], 45)]],
  ['post', '📮', 'Nhân viên bưu điện', 260000, 'Phát thư tới 2 địa chỉ', [route(2, 0)]],
  ['bus', '🚌', 'Tài xế xe buýt', 460000, 'Chạy đúng tuyến qua 3 điểm dừng, đúng giờ (cần xe của bạn)', [route(3, 150, true)]],
  ['truck', '🚚', 'Tài xế xe tải', 600000, 'Chở hàng đường dài tới 2 kho (cần xe của bạn)', [route(2, 140, true)]],
  ['guide', '🗺️', 'Hướng dẫn viên du lịch', 420000, 'Dẫn khách qua 2 điểm tham quan và trả lời khách hỏi', [route(2, 0), quiz([
    ['Thành cổ Sơn Tây được xây bằng vật liệu gì là chính?', ['Đá ong', 'Bê tông', 'Gỗ lim'], 0],
    ['Thành cổ Sơn Tây được xây dưới triều vua nào?', ['Vua Minh Mạng (năm 1822)', 'Vua Lý Thái Tổ', 'Vua Quang Trung'], 0],
    ['Làng cổ Đường Lâm được gọi là "đất hai vua" vì là quê của ai?', ['Phùng Hưng và Ngô Quyền', 'Lê Lợi và Nguyễn Trãi', 'Đinh Bộ Lĩnh và Lê Hoàn'], 0]], 2)]],
  ['photo', '📷', 'Thợ chụp ảnh', 280000, 'Bấm máy đúng khoảnh khắc', [react(4, 0.18, 1.15, 2, 'Bấm máy khi khung hình vào giữa')]],
  ['nurse', '🩺', 'Điều dưỡng', 380000, 'Chuẩn bị đúng dụng cụ và sơ cứu vết thương đúng cách', [order(MED, 4, 2), seq(['Rửa tay sạch', 'Rửa vết thương bằng nước sạch', 'Sát khuẩn quanh vết thương', 'Băng lại bằng gạc sạch', 'Dặn người bệnh theo dõi'], 8)]],
  ['care', '🎧', 'Nhân viên chăm sóc khách hàng', 260000, 'Trả lời khách lịch sự, không sai chính tả', [type(['Cảm ơn anh chị đã liên hệ, em xin phép kiểm tra đơn hàng ngay ạ'], 40)]],
  ['baker', '🥖', 'Thợ làm bánh', 270000, 'Cân đúng nguyên liệu và nướng đúng quy trình', [order(BAKE, 4, 2), seq(['Trộn bột với men', 'Nhào bột', 'Ủ bột cho nở', 'Chia bột, tạo hình', 'Nướng bánh', 'Để nguội rồi bày bán'], 8)]],
  ['tailor', '🧵', 'Thợ may', 250000, 'Cắt vải thẳng đường phấn và tính số vải', [react(4, 0.2, 1.0, 2, 'Bấm khi kéo tới đường phấn'), math('mix', 2, 28)]],
];

/** Hard, well-paid jobs: several tasks in a row, less time, no slips. */
const HARD = [
  ['dev', '💻', 'Lập trình viên', 3000000, 'Đọc hiểu mã nguồn và gõ lệnh không sai một ký tự', [quiz([
    ['Trong lập trình, vòng lặp "for" dùng để làm gì?', ['Lặp lại một khối lệnh nhiều lần', 'Khai báo một biến', 'Kết thúc chương trình'], 0],
    ['Hệ nhị phân dùng những chữ số nào?', ['0 và 1', '0 đến 9', '1 và 2'], 0],
    ['HTML dùng để làm gì?', ['Tạo cấu trúc nội dung trang web', 'Quản lý cơ sở dữ liệu', 'Nén tệp tin'], 0]]), type(['for (let i = 0; i < 10; i++) { tong += i; }'], 40)]],
  ['audit', '🧮', 'Kiểm toán viên', 4000000, 'Cộng sổ sách thật nhanh, không được sai', [math('sum', 5, 18)]],
  ['pharma', '💊', 'Dược sĩ', 5000000, 'Bốc đúng đơn 6 món và nắm vững kiến thức thuốc', [order(MED, 6, 2, 6), quiz([
    ['Thuốc kháng sinh dùng để điều trị bệnh do tác nhân nào gây ra?', ['Vi khuẩn', 'Vi-rút cúm', 'Thiếu vitamin'], 0],
    ['Vì sao phải uống kháng sinh đủ liều, đủ ngày?', ['Để diệt hết vi khuẩn, tránh kháng thuốc', 'Để thuốc ngọt hơn', 'Để ngủ ngon hơn'], 0],
    ['Paracetamol có tác dụng chính là gì?', ['Hạ sốt, giảm đau', 'Diệt vi khuẩn', 'Bổ sung sắt'], 0]])]],
  ['interp', '🌐', 'Phiên dịch viên', 6000000, 'Dịch chính xác, trả lời đúng cả 5 câu', [quiz([
    ['"Environment" nghĩa là gì?', ['Môi trường', 'Giải trí', 'Thiết bị'], 0],
    ['"Negotiate" nghĩa là gì?', ['Đàm phán', 'Bỏ qua', 'Điều hướng'], 0],
    ['"Sustainable development" nghĩa là gì?', ['Phát triển bền vững', 'Phát triển nhanh', 'Tăng trưởng nóng'], 0],
    ['Câu nào đúng ngữ pháp?', ['She has lived here for five years.', 'She have lived here since five years.', 'She living here for five years.'], 0],
    ['"Deadline" nghĩa là gì?', ['Hạn chót', 'Đường cụt', 'Tin buồn'], 0]])]],
  ['press', '📰', 'Nhà báo', 7000000, 'Viết tin nhanh, đúng từng chữ, và nắm nguyên tắc nghề', [type(['Sáng nay, hơn một nghìn học sinh đã tham gia ngày hội đọc sách của thị xã'], 45), quiz([
    ['Một bản tin cần trả lời nhóm câu hỏi nào?', ['Ai, cái gì, ở đâu, khi nào, vì sao, như thế nào', 'Chỉ cần ai và ở đâu', 'Chỉ cần ý kiến của người viết'], 0],
    ['Trước khi đăng tin, nhà báo phải làm gì với thông tin?', ['Kiểm chứng từ nguồn đáng tin cậy', 'Thêm chi tiết cho hấp dẫn', 'Đăng ngay cho kịp'], 0]])]],
  ['archi', '📐', 'Kiến trúc sư', 8000000, 'Tính diện tích mặt bằng và hiểu bản vẽ', [math('area', 4, 22), quiz([
    ['Tỉ lệ bản vẽ 1:100 nghĩa là 1 cm trên bản vẽ ứng với bao nhiêu ngoài thực tế?', ['1 m', '10 m', '10 cm'], 0],
    ['Tổng ba góc trong của một tam giác bằng bao nhiêu?', ['180°', '360°', '90°'], 0]])]],
  ['civil', '🌉', 'Kỹ sư cầu đường', 9000000, 'Tính toán công trình và thi công đúng trình tự', [math('area', 3, 22), seq(['Khảo sát địa chất', 'Thiết kế và duyệt bản vẽ', 'Làm móng, đóng cọc', 'Dựng trụ cầu', 'Lắp dầm, đổ mặt cầu', 'Thử tải trước khi thông xe'], 8, 0)]],
  ['prof', '🎓', 'Giảng viên đại học', 10000000, 'Trả lời đúng cả 5 câu kiến thức tổng hợp', [quiz([
    ['Công thức hóa học của nước là gì?', ['H₂O', 'CO₂', 'NaCl'], 0],
    ['Trong chân không, ánh sáng đi được khoảng bao nhiêu trong một giây?', ['300 000 km', '300 km', '3 000 km'], 0],
    ['Định lý Pythagore: trong tam giác vuông, bình phương cạnh huyền bằng gì?', ['Tổng bình phương hai cạnh góc vuông', 'Tích hai cạnh góc vuông', 'Hiệu hai cạnh góc vuông'], 0],
    ['Bào quan nào là nơi quang hợp ở tế bào thực vật?', ['Lục lạp', 'Ti thể', 'Ribosome'], 0],
    ['Đơn vị đo cường độ dòng điện là gì?', ['Ampe', 'Vôn', 'Oát'], 0]])]],
  ['lawyer', '⚖️', 'Luật sư', 12000000, 'Nắm chắc pháp luật, sai một câu là thua kiện', [quiz([
    ['Theo Hiến pháp Việt Nam, công dân đủ bao nhiêu tuổi thì có quyền bầu cử?', ['18 tuổi', '16 tuổi', '21 tuổi'], 0],
    ['Công dân đủ bao nhiêu tuổi thì có quyền ứng cử vào Quốc hội?', ['21 tuổi', '18 tuổi', '25 tuổi'], 0],
    ['Văn bản pháp luật có hiệu lực cao nhất ở Việt Nam là gì?', ['Hiến pháp', 'Nghị định', 'Thông tư'], 0],
    ['Nguyên tắc "suy đoán vô tội" nghĩa là gì?', ['Chưa có bản án kết tội có hiệu lực thì được coi là không có tội', 'Ai bị bắt cũng là có tội', 'Chỉ áp dụng với người nước ngoài'], 0]])]],
  ['cyber', '🛡️', 'Chuyên gia an ninh mạng', 14000000, 'Xử lý sự cố đúng quy trình, không được sai bước nào', [quiz([
    ['Mật khẩu nào an toàn nhất?', ['Dài, có chữ hoa, chữ thường, số và ký hiệu, không dùng lại', 'Ngày sinh của mình', '123456'], 0],
    ['"Phishing" là kiểu tấn công nào?', ['Giả mạo trang web, thư điện tử để lừa lấy mật khẩu', 'Làm cháy máy tính', 'Cắt dây mạng'], 0],
    ['Xác thực hai lớp (2FA) giúp gì?', ['Kẻ gian có mật khẩu vẫn chưa đăng nhập được', 'Mạng nhanh hơn', 'Không cần mật khẩu nữa'], 0]]),
    seq(['Phát hiện dấu hiệu bị tấn công', 'Cô lập máy bị nhiễm khỏi mạng', 'Thu thập nhật ký, bằng chứng', 'Gỡ mã độc, vá lỗ hổng', 'Khôi phục từ bản sao lưu sạch', 'Đổi toàn bộ mật khẩu', 'Viết báo cáo sự cố'], 8, 0)]],
  ['ai', '🤖', 'Kỹ sư trí tuệ nhân tạo', 16000000, 'Hiểu cách máy học và tính toán thật nhanh', [quiz([
    ['"Học máy" (machine learning) là gì?', ['Máy tự rút ra quy luật từ dữ liệu', 'Máy tự lắp ráp linh kiện', 'Máy chạy bằng pin'], 0],
    ['Dữ liệu dùng để dạy mô hình gọi là gì?', ['Dữ liệu huấn luyện', 'Dữ liệu rác', 'Dữ liệu ẩn'], 0],
    ['Vì sao phải kiểm tra mô hình trên dữ liệu nó chưa từng thấy?', ['Để biết nó có làm đúng với trường hợp mới không', 'Để tốn thêm điện', 'Để mô hình quên bớt'], 0],
    ['Mô hình ngôn ngữ lớn tạo ra câu trả lời bằng cách nào?', ['Dự đoán từ tiếp theo dựa trên ngữ cảnh', 'Tra từ điển giấy', 'Chép lại y nguyên một trang web'], 0]]), math('pct', 3, 18)]],
  ['finance', '📈', 'Chuyên viên phân tích tài chính', 18000000, 'Tính phần trăm lãi lỗ trong vài giây', [math('pct', 6, 15)]],
  ['er', '🚑', 'Bác sĩ cấp cứu', 20000000, 'Lái xe tới hiện trường thật nhanh rồi hồi sức đúng quy trình (cần xe của bạn)', [route(1, 75, true), seq(['Kiểm tra hiện trường an toàn', 'Gọi hỏi, kiểm tra phản ứng', 'Gọi cấp cứu 115', 'Kiểm tra nhịp thở', 'Ép tim 30 lần', 'Thổi ngạt 2 lần', 'Lặp lại tới khi có hỗ trợ'], 8, 0)]],
  ['atc', '🗼', 'Kiểm soát viên không lưu', 24000000, 'Nhớ thứ tự hạ cánh của 8 chuyến bay và ra lệnh đúng lúc', [seq(['VN 215', 'VJ 132', 'QH 207', 'VN 7801', 'BL 6024', 'VJ 518', 'VN 1183', 'QH 1522'], 9, 0), react(5, 0.15, 1.3, 1, 'Cho hạ cánh khi máy bay vào đúng đường băng')]],
  ['captain', '🚢', 'Thuyền trưởng tàu viễn dương', 28000000, 'Tính hải trình và nắm luật đi biển', [math('time', 4, 20), quiz([
    ['Một hải lý dài khoảng bao nhiêu?', ['1,852 km', '1 km', '1,609 km'], 0],
    ['Trên tàu, mạn phải được đánh dấu bằng đèn màu gì?', ['Xanh lá', 'Đỏ', 'Vàng'], 0],
    ['Tín hiệu cấp cứu quốc tế bằng mã Morse là gì?', ['SOS', 'ABC', 'OK'], 0]])]],
  ['pilot', '✈️', 'Phi công', 32000000, 'Thuộc lòng danh mục kiểm tra, hạ cánh chuẩn xác', [seq(['Kiểm tra bên ngoài máy bay', 'Kiểm tra nhiên liệu', 'Khởi động động cơ', 'Xin phép lăn bánh', 'Kiểm tra cánh tà, bánh lái', 'Xin phép cất cánh', 'Tăng lực đẩy, cất cánh', 'Thu càng'], 9, 0), react(6, 0.13, 1.4, 1, 'Chạm bánh khi máy bay vào đúng vạch'), quiz([
    ['Máy bay bay lên được chủ yếu nhờ lực nào?', ['Lực nâng trên cánh', 'Lực hút của Mặt Trăng', 'Lực đẩy Ác-si-mét của nước'], 0],
    ['Hộp đen của máy bay dùng để làm gì?', ['Ghi dữ liệu chuyến bay và tiếng nói buồng lái', 'Chứa hành lý quý', 'Phát nhạc cho khách'], 0]])]],
  ['surgeon', '🩺', 'Bác sĩ phẫu thuật', 40000000, 'Vô trùng tuyệt đối, đường dao không được lệch', [quiz([
    ['Tim người có mấy ngăn?', ['4', '2', '3'], 0],
    ['Nhóm máu nào có thể truyền cho mọi nhóm máu khác (hồng cầu)?', ['O', 'AB', 'A'], 0],
    ['Vì sao phải rửa tay vô khuẩn trước khi mổ?', ['Để tránh đưa vi khuẩn vào vết mổ', 'Để tay ấm hơn', 'Để dao bén hơn'], 0]]),
    seq(['Rửa tay vô khuẩn, mặc áo mổ', 'Kiểm tra đúng người bệnh, đúng vị trí mổ', 'Gây mê', 'Sát khuẩn vùng mổ', 'Rạch da', 'Xử lý tổn thương', 'Đếm lại gạc và dụng cụ', 'Khâu đóng vết mổ'], 9, 0), react(6, 0.11, 1.35, 1, 'Hạ dao khi tới đúng đường rạch')]],
  ['scientist', '🔬', 'Nhà khoa học', 45000000, 'Sáu câu khoa học, phải đúng cả sáu', [quiz([
    ['Nguyên tử gồm những loại hạt nào?', ['Proton, neutron và electron', 'Chỉ có electron', 'Phân tử và ion'], 0],
    ['ADN mang thông tin gì?', ['Thông tin di truyền', 'Nhiệt độ cơ thể', 'Nhóm máu của người khác'], 0],
    ['Ở mực nước biển, nước tinh khiết sôi ở bao nhiêu độ C?', ['100', '90', '120'], 0],
    ['Hành tinh nào lớn nhất trong Hệ Mặt Trời?', ['Sao Mộc', 'Sao Thổ', 'Trái Đất'], 0],
    ['Trong một thí nghiệm, "nhóm đối chứng" dùng để làm gì?', ['So sánh với nhóm được tác động', 'Cho đủ số lượng', 'Dự phòng khi hỏng mẫu'], 0],
    ['Khí nào chiếm tỉ lệ lớn nhất trong không khí?', ['Nitơ', 'Oxy', 'Cacbonic'], 0]])]],
  ['aero', '🚀', 'Kỹ sư hàng không vũ trụ', 55000000, 'Tính quỹ đạo thật nhanh và hiểu vật lý bay', [math('time', 4, 16), math('pct', 3, 15), quiz([
    ['Định luật III Newton nói gì?', ['Lực và phản lực bằng nhau về độ lớn, ngược chiều', 'Vật nặng rơi nhanh hơn vật nhẹ', 'Năng lượng tự sinh ra'], 0],
    ['Vì sao tên lửa bay được trong chân không?', ['Khí phụt ra phía sau đẩy tên lửa về phía trước', 'Nhờ không khí nâng lên', 'Nhờ cánh quạt'], 0],
    ['Vệ tinh nhân tạo đầu tiên của loài người tên là gì?', ['Sputnik 1', 'Apollo 11', 'Hubble'], 0]])]],
  ['ceo', '👔', 'Tổng giám đốc tập đoàn', 80000000, 'Một ngày của sếp tổng: tính lãi lỗ, ra quyết định, soạn thư, điều hành đúng trình tự', [math('pct', 4, 15), quiz([
    ['Lợi nhuận được tính thế nào?', ['Doanh thu trừ chi phí', 'Doanh thu cộng chi phí', 'Chi phí trừ doanh thu'], 0],
    ['Công ty bán được ít hàng hơn dự kiến, việc nên làm trước tiên là gì?', ['Tìm hiểu nguyên nhân từ số liệu và khách hàng', 'Sa thải ngay một nửa nhân viên', 'Tăng giá gấp đôi'], 0],
    ['"Cổ tức" là gì?', ['Phần lợi nhuận chia cho cổ đông', 'Tiền phạt nộp chậm thuế', 'Lương của giám đốc'], 0]]),
    type(['Kính gửi hội đồng quản trị, doanh thu quý này tăng mười hai phần trăm so với cùng kỳ'], 45),
    seq(['Họp giao ban đầu ngày', 'Duyệt kế hoạch kinh doanh', 'Gặp đối tác ký hợp đồng', 'Kiểm tra nhà máy', 'Họp báo công bố sản phẩm', 'Xem báo cáo tài chính', 'Giao việc cho ngày mai'], 8, 0)]],
];

const mk = (hard) => ([id, icon, name, pay, what, tasks]) => ({ id, icon, name, pay, what, tasks, hard });
export const CAREERS = [...EASY.map(mk(false)), ...HARD.map(mk(true))];
export const CAREER = Object.fromEntries(CAREERS.map(c => [c.id, c]));

// ------------------------------------------------------------------ the tasks themselves
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const fmt = (n) => Math.round(n).toLocaleString('vi-VN');
const plain = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().replace(/\s+/g, ' ').trim();
const esc = (s) => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const BTN = 'class="btn" style="margin:4px;min-width:120px"';

function mathQ(kind) {
  if (kind === 'mix') kind = ['change', 'sum', 'pct', 'area'][rnd(0, 3)];
  let q, ans, step;
  if (kind === 'change') { const bill = rnd(12, 480) * 1000, give = [50000, 100000, 200000, 500000].find(v => v > bill) || 500000; q = `Hóa đơn <b>${fmt(bill)}đ</b>, khách đưa <b>${fmt(give)}đ</b>. Thối lại bao nhiêu?`; ans = give - bill; step = 1000 * rnd(1, 5); }
  else if (kind === 'sum') { const v = Array.from({ length: 4 }, () => rnd(12, 990) * 1000); q = `Cộng bốn khoản chi: ${v.map(x => `<b>${fmt(x)}</b>`).join(' + ')} = ? (đồng)`; ans = v.reduce((a, b) => a + b, 0); step = 1000 * rnd(1, 9) * (Math.random() < 0.5 ? 1 : 10); }
  else if (kind === 'pct') { const p = [5, 8, 10, 12, 15, 20, 25, 30][rnd(0, 7)], base = rnd(2, 95) * 100000; q = `<b>${p}%</b> của <b>${fmt(base)}đ</b> là bao nhiêu?`; ans = base * p / 100; step = Math.max(1000, base / 100); }
  else if (kind === 'area') { const tri = Math.random() < 0.4, a = rnd(4, 30), b = rnd(2, 12) * 2; q = tri ? `Mảnh đất hình tam giác, đáy <b>${a} m</b>, chiều cao <b>${b} m</b>. Diện tích là bao nhiêu m²?` : `Căn phòng hình chữ nhật <b>${a} m × ${b} m</b>. Diện tích là bao nhiêu m²?`; ans = tri ? a * b / 2 : a * b; step = rnd(1, 4) * (tri ? b / 2 : b) || 2; }
  else { const v = [12, 15, 18, 24, 30, 36][rnd(0, 5)], h = rnd(2, 9), m = [0, 20, 30, 40][rnd(0, 3)]; const d = Math.round(v * (h * 60 + m) / 60); q = `Chạy đều <b>${v} hải lý/giờ</b> trong <b>${h} giờ${m ? ' ' + m + ' phút' : ''}</b> thì đi được bao nhiêu hải lý?`; ans = d; step = v / (Math.random() < 0.5 ? 1 : 3); }
  const opts = new Set([ans]); for (let k = 1; opts.size < 4 && k < 40; k++) { const o = ans + step * (rnd(0, 1) ? 1 : -1) * rnd(1, 3); if (o > 0) opts.add(o); }
  return { q, ans, opts: shuffle([...opts]) };
}

/**
 * Runs the tasks of one shift inside `body` (the open info panel). hooks: { hard, alive() → panel still open, done(ok, why),
 * route(task) → Promise<bool> (the trip is driven outside, by jobs.js), pop(), right(), wrong() }.
 */
export function runShift(def, body, hooks) {
  const TOUCH = document.body.classList.contains('touch');   // phones: typing is slower, buttons react on touch-down
  const tasks = def.tasks.filter(t => t[0] !== 'route'); let ti = 0, timer = 0;
  const head = () => `<p class="muted" style="margin:0 0 8px">${def.icon} <b>${esc(def.name)}</b> · việc ${ti + 1}/${tasks.length}${def.hard ? ' · <span style="color:#ffb74d">nghề khó: không được sai</span>' : ''}</p>`;
  const fail = (why) => { clearInterval(timer); hooks.wrong(); hooks.done(false, why); };
  const next = () => { clearInterval(timer); hooks.right(); ti++; if (ti >= tasks.length) hooks.done(true); else run(); };
  /** Counts down in #cd; calls out() at zero, or stops silently when the panel was closed. */
  const clock = (secs, out) => { let left = secs; const el = body.querySelector('#cd'), tick = () => { if (!hooks.alive()) { clearInterval(timer); return; } if (el) el.textContent = `⏳ ${Math.ceil(left)} giây`; if (left <= 0) { clearInterval(timer); out(); } left -= 0.25; }; clearInterval(timer); tick(); timer = setInterval(tick, 250); };
  const CD = '<div id="cd" style="font-weight:700;color:#ffd54a;margin:6px 0"></div>';

  const T = {
    order(o) {
      let round = 0;
      const one = () => {
        const want = shuffle(o.pool).slice(0, o.n), grid = shuffle([...want, ...shuffle(o.pool.filter(x => !want.includes(x))).slice(0, Math.min(o.pool.length - o.n, o.n + 4))]);
        body.innerHTML = head() + `<h3>Đơn ${round + 1}/${o.times}: nhớ ${o.n} món này</h3><p style="font-size:22px;line-height:1.7">${want.join(' &nbsp;·&nbsp; ')}</p>${CD}`;
        clock(o.secs, () => {
          const picked = new Set();
          body.innerHTML = head() + `<h3>Chọn đúng ${o.n} món của đơn</h3><div>${grid.map((x, i) => `<button ${BTN} data-i="${i}">${x}</button>`).join('')}</div>${CD}<p><button class="btn primary" id="ok">Xong đơn</button></p>`;
          for (const b of body.querySelectorAll('[data-i]')) b.onclick = () => { const x = grid[+b.dataset.i]; if (picked.has(x)) { picked.delete(x); b.style.outline = ''; } else { picked.add(x); b.style.outline = '3px solid #ffd54a'; } hooks.pop(); };
          const check = () => { const good = picked.size === want.length && want.every(x => picked.has(x)); if (!good) return fail('Lấy sai món: đơn cần ' + want.join(', ') + '.'); round++; if (round >= o.times) next(); else { hooks.right(); one(); } };
          body.querySelector('#ok').onclick = check; clock(def.hard ? 14 : 22, () => fail('Hết giờ làm đơn.'));
        });
      };
      one();
    },
    math(o) {
      let k = 0, slips = def.hard ? 0 : 1;
      const one = () => {
        const m = mathQ(o.kind);
        body.innerHTML = head() + `<h3>Câu ${k + 1}/${o.times}</h3><p style="font-size:18px">${m.q}</p><div>${m.opts.map(v => `<button ${BTN} data-v="${v}">${fmt(v)}</button>`).join('')}</div>${CD}`;
        const res = (good) => { if (!good && slips-- <= 0) return fail(`Tính sai: đáp án đúng là ${fmt(m.ans)}.`); k++; if (k >= o.times) next(); else { if (good) hooks.right(); else hooks.wrong(); one(); } };
        for (const b of body.querySelectorAll('[data-v]')) b.onclick = () => res(+b.dataset.v === m.ans);
        clock(o.secs, () => res(false));
      };
      one();
    },
    seq(o) {
      body.innerHTML = head() + `<h3>Nhớ đúng thứ tự ${o.steps.length} bước</h3><ol style="text-align:left;font-size:17px;line-height:1.7">${o.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>${CD}`;
      clock(o.secs + (def.hard ? 0 : 3), () => {
        let at = 0, slips = o.slips; const mix = shuffle(o.steps.map((s, i) => i));
        body.innerHTML = head() + `<h3>Bấm lần lượt từ bước 1 tới bước ${o.steps.length}</h3><div>${mix.map(i => `<button ${BTN} data-i="${i}" style="margin:4px;display:block;width:100%;text-align:left">${esc(o.steps[i])}</button>`).join('')}</div><p class="muted" id="st"></p>${CD}`;
        for (const b of body.querySelectorAll('[data-i]')) b.onclick = () => {
          if (+b.dataset.i === at) { at++; b.disabled = true; b.textContent = at + '. ' + b.textContent; b.style.opacity = 0.55; hooks.pop(); if (at >= o.steps.length) next(); }
          else if (slips-- <= 0) fail(`Sai trình tự: bước ${at + 1} phải là "${o.steps[at]}".`); else { hooks.wrong(); body.querySelector('#st').textContent = 'Chưa đúng, thử lại (còn ' + (slips + 1) + ' lần được sai).'; }
        };
        clock(o.steps.length * (def.hard ? 5 : 7), () => fail('Hết giờ.'));
      });
    },
    type(o) {
      let k = 0;
      const one = () => {
        const text = o.texts[k];
        body.innerHTML = head() + `<h3>Gõ lại đúng câu này (${k + 1}/${o.texts.length})</h3><p style="font-size:17px;user-select:none;background:rgba(255,255,255,.08);padding:10px;border-radius:8px">${esc(text)}</p><input id="ty" autocomplete="off" spellcheck="false" style="width:100%;font-size:16px;padding:9px;border-radius:8px;border:1px solid #888;box-sizing:border-box" enterkeyhint="done" autocapitalize="off" autocorrect="off" placeholder="${TOUCH ? 'Gõ vào đây rồi bấm Nộp' : 'Gõ vào đây rồi nhấn Enter'} (không dấu cũng được)">${CD}<p><button class="btn primary" id="ok">Nộp</button></p>`;
        const inp = body.querySelector('#ty'); setTimeout(() => { inp.focus(); if (TOUCH) inp.previousElementSibling.scrollIntoView({ block: 'start' }); }, 50); inp.onpaste = (e) => e.preventDefault();
        const check = () => { if (plain(inp.value) !== plain(text)) { if (def.hard) return fail('Gõ sai so với câu mẫu.'); inp.style.borderColor = '#ff6b6b'; hooks.wrong(); return; } k++; if (k >= o.texts.length) next(); else { hooks.right(); one(); } };
        inp.onkeydown = (e) => { e.stopPropagation(); if (e.key === 'Enter') check(); }; inp.onkeyup = (e) => e.stopPropagation();
        body.querySelector('#ok').onclick = check; clock(TOUCH ? Math.round(o.secs * 1.8) : o.secs, () => fail('Hết giờ gõ.'));
      };
      one();
    },
    react(o) {
      let hits = 0, misses = o.misses, t0 = performance.now(), zone = 0.2 + Math.random() * (0.6 - o.zone);
      body.innerHTML = head() + `<h3>${esc(o.label)}</h3><div style="position:relative;height:34px;border-radius:8px;background:#333a45;overflow:hidden;margin:14px 0"><div id="zn" style="position:absolute;top:0;bottom:0;background:#3ccf6e"></div><div id="mk" style="position:absolute;top:0;bottom:0;width:6px;margin-left:-3px;background:#fff;box-shadow:0 0 8px #fff"></div></div><p id="st" class="muted"></p><p><button class="btn primary" id="hit" style="font-size:18px;padding:10px 34px">${TOUCH ? 'Bấm!' : 'Bấm! (phím cách)'}</button></p>`;
      const zn = body.querySelector('#zn'), mk = body.querySelector('#mk'), st = body.querySelector('#st');
      const pos = () => { const u = ((performance.now() - t0) / 1000 * o.speed) % 2; return u < 1 ? u : 2 - u; };
      const paint = () => { zn.style.left = zone * 100 + '%'; zn.style.width = o.zone * 100 + '%'; st.textContent = `Trúng ${hits}/${o.hits} · còn được trượt ${misses} lần`; };
      const key = (e) => { if (e.code === 'Space') { e.preventDefault(); e.stopPropagation(); hit(); } };
      const stop = () => { clearInterval(timer); window.removeEventListener('keydown', key, true); };
      const hit = () => {
        const p = pos();
        if (p >= zone && p <= zone + o.zone) { hits++; hooks.pop(); if (hits >= o.hits) { stop(); return next(); } zone = 0.05 + Math.random() * (0.9 - o.zone); }
        else if (misses-- <= 0) { stop(); return fail('Trượt tay quá nhiều lần.'); } else hooks.wrong();
        paint();
      };
      const hb = body.querySelector('#hit'); hb.style.touchAction = 'none'; hb.onpointerdown = (e) => { e.preventDefault(); hit(); }; window.addEventListener('keydown', key, true); paint();
      clearInterval(timer); timer = setInterval(() => { if (!hooks.alive()) return stop(); mk.style.left = pos() * 100 + '%'; }, 16);
    },
    quiz(o) {
      let k = 0, good = 0; const qs = shuffle(o.qs);
      const one = () => {
        const [q, opts, ok] = qs[k], mix = shuffle(opts.map((t, i) => i));
        body.innerHTML = head() + `<h3>Câu ${k + 1}/${qs.length}</h3><p style="font-size:18px">${esc(q)}</p><div>${mix.map(i => `<button ${BTN} data-i="${i}" style="margin:4px;display:block;width:100%;text-align:left">${esc(opts[i])}</button>`).join('')}</div>${CD}`;
        const res = (right) => { if (right) good++; k++; if (qs.length - k + good < o.need) return fail(`Trả lời sai. Đáp án đúng: ${opts[ok]}.`); if (k >= qs.length) next(); else { if (right) hooks.right(); else hooks.wrong(); one(); } };
        for (const b of body.querySelectorAll('[data-i]')) b.onclick = () => res(+b.dataset.i === ok);
        clock(def.hard ? 15 : 25, () => res(false));
      };
      one();
    },
  };
  const run = () => { const [kind, o] = tasks[ti]; T[kind](o); };
  if (!tasks.length) hooks.done(true); else run();
  return () => clearInterval(timer);
}
