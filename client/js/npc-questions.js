// Câu hỏi riêng của từng nhân vật (giáo viên, chủ nhà, người đi đường) và bộ nhớ "đã hỏi" để không ai hỏi lại câu cũ.
// Mỗi dòng: [câu hỏi, đáp án ĐÚNG, sai, sai, sai, giải thích]. Thứ tự đáp án được xáo khi hiện ra.
export const EXTRA = {
  toan: [
    ['Nghiệm của phương trình $x^2 - 5x + 6 = 0$ là', '$x = 2;\\ x = 3$', '$x = -2;\\ x = -3$', '$x = 1;\\ x = 6$', '$x = -1;\\ x = 6$', 'Tổng hai nghiệm bằng 5, tích bằng 6 nên hai nghiệm là 2 và 3.'],
    ['Giá trị của $\\sin 30^\\circ$ là', '$\\frac{1}{2}$', '$\\frac{\\sqrt{3}}{2}$', '$\\frac{\\sqrt{2}}{2}$', '$1$', '$\\sin 30^\\circ = \\cos 60^\\circ = \\frac{1}{2}$.'],
    ['Cấp số cộng có $u_1 = 3$, $d = 4$. Giá trị của $u_5$ là', '$19$', '$23$', '$15$', '$20$', '$u_5 = u_1 + 4d = 3 + 16 = 19$.'],
    ['$\\log_2 32$ bằng', '$5$', '$4$', '$6$', '$16$', '$2^5 = 32$.'],
    ['Có bao nhiêu cách chọn 2 bạn trực nhật từ 10 bạn?', '$45$', '$90$', '$20$', '$100$', '$C_{10}^2 = \\frac{10 \\cdot 9}{2} = 45$.'],
    ['Gieo một con xúc xắc cân đối. Xác suất ra số chẵn là', '$\\frac{1}{2}$', '$\\frac{1}{3}$', '$\\frac{1}{6}$', '$\\frac{2}{3}$', 'Có 3 mặt chẵn (2, 4, 6) trong 6 mặt.'],
    ['Tập xác định của hàm số $y = \\sqrt{x - 4}$ là', '$[4; +\\infty)$', '$(4; +\\infty)$', '$(-\\infty; 4]$', '$\\mathbb{R}$', 'Cần $x - 4 \\ge 0$, tức $x \\ge 4$.'],
    ['Độ dài của vectơ $\\vec{a} = (3; 4)$ là', '$5$', '$7$', '$25$', '$1$', '$\\sqrt{3^2 + 4^2} = 5$.'],
  ],
  van: [
    ['Tác giả của "Bình Ngô đại cáo" là ai?', 'Nguyễn Trãi', 'Trần Hưng Đạo', 'Lý Thường Kiệt', 'Lê Lợi', 'Nguyễn Trãi soạn thay lời Lê Lợi sau thắng lợi trước quân Minh.'],
    ['"Mặt trời xuống biển như hòn lửa" dùng biện pháp tu từ nào?', 'So sánh', 'Hoán dụ', 'Điệp ngữ', 'Nói giảm nói tránh', 'Có từ so sánh "như": mặt trời được so sánh với hòn lửa.'],
    ['Nhân vật Chí Phèo là của nhà văn nào?', 'Nam Cao', 'Ngô Tất Tố', 'Vũ Trọng Phụng', 'Kim Lân', 'Truyện ngắn "Chí Phèo" của Nam Cao in lần đầu năm 1941.'],
    ['Một bài thất ngôn bát cú Đường luật có bao nhiêu câu, mỗi câu mấy chữ?', '8 câu, mỗi câu 7 chữ', '4 câu, mỗi câu 7 chữ', '8 câu, mỗi câu 5 chữ', '7 câu, mỗi câu 8 chữ', '"Thất ngôn" là 7 chữ, "bát cú" là 8 câu.'],
    ['Tác giả truyện ngắn "Hai đứa trẻ" là ai?', 'Thạch Lam', 'Nguyễn Tuân', 'Xuân Diệu', 'Tô Hoài', 'Truyện kể về chị em Liên và An chờ chuyến tàu đêm ở phố huyện.'],
    ['Từ nào viết đúng chính tả?', 'Xán lạn', 'Sán lạn', 'Sáng lạng', 'Xáng lạn', '"Xán lạn" là từ Hán Việt: xán là rực rỡ, lạn là sáng sủa.'],
    ['Bài thơ "Sóng" là của nhà thơ nào?', 'Xuân Quỳnh', 'Hồ Xuân Hương', 'Anh Thơ', 'Nguyễn Khoa Điềm', 'Xuân Quỳnh viết "Sóng" năm 1967.'],
  ],
  anh: [
    ['She is interested ___ learning Japanese.', 'in', 'on', 'at', 'for', '"be interested in + V-ing": quan tâm, thích làm gì.'],
    ['The book ___ by millions of people every year.', 'is read', 'reads', 'is reading', 'read', 'Câu bị động hiện tại đơn: is/are + V3.'],
    ['This exercise is ___ than that one.', 'easier', 'more easy', 'easiest', 'easy', 'Tính từ kết thúc bằng -y: đổi y thành i rồi thêm -er.'],
    ['He enjoys ___ football after school.', 'playing', 'to play', 'play', 'played', '"enjoy + V-ing".'],
    ['While I ___ dinner, the phone rang.', 'was having', 'had', 'have', 'am having', 'Hành động đang diễn ra thì hành động khác xen vào: quá khứ tiếp diễn.'],
    ['Choose the word closest in meaning to "begin".', 'start', 'finish', 'stop', 'wait', 'begin = start = bắt đầu.'],
  ],
  ly: [
    ['Một vật rơi tự do ($g = 10\\,m/s^2$). Tốc độ sau 2 giây là', '$20\\,m/s$', '$10\\,m/s$', '$5\\,m/s$', '$40\\,m/s$', '$v = gt = 10 \\cdot 2 = 20\\,m/s$.'],
    ['Lực 6 N tác dụng lên vật 2 kg gây ra gia tốc bao nhiêu?', '$3\\,m/s^2$', '$12\\,m/s^2$', '$4\\,m/s^2$', '$8\\,m/s^2$', '$a = \\frac{F}{m} = \\frac{6}{2} = 3\\,m/s^2$.'],
    ['Hai điện trở 6 Ω mắc song song có điện trở tương đương là', '3 Ω', '12 Ω', '6 Ω', '36 Ω', '$R = \\frac{6 \\cdot 6}{6 + 6} = 3\\,\\Omega$.'],
    ['Âm thanh KHÔNG truyền được trong môi trường nào?', 'Chân không', 'Không khí', 'Nước', 'Thép', 'Sóng âm là sóng cơ, cần có môi trường vật chất để truyền.'],
    ['Dòng điện 2 A chạy qua điện trở 5 Ω. Hiệu điện thế hai đầu điện trở là', '10 V', '2,5 V', '7 V', '20 V', '$U = IR = 2 \\cdot 5 = 10\\,V$.'],
    ['Động năng của vật 2 kg chuyển động với tốc độ 3 m/s là', '9 J', '6 J', '18 J', '3 J', '$W = \\frac{1}{2}mv^2 = \\frac{1}{2} \\cdot 2 \\cdot 9 = 9\\,J$.'],
    ['Định luật III Newton nói về điều gì?', 'Lực và phản lực', 'Quán tính', 'Vạn vật hấp dẫn', 'Bảo toàn năng lượng', 'Vật A tác dụng lên B thì B cũng tác dụng lại A một lực cùng độ lớn, ngược chiều.'],
    ['Đơn vị đo công suất là', 'Oát (W)', 'Jun (J)', 'Niutơn (N)', 'Vôn (V)', '$1\\,W = 1\\,J/s$.'],
  ],
  hoa: [
    ['Dung dịch có pH = 3 có môi trường gì?', 'Axit', 'Bazơ', 'Trung tính', 'Không xác định được', 'pH nhỏ hơn 7 là môi trường axit.'],
    ['Nguyên tố nào có số hiệu nguyên tử bằng 6?', 'Cacbon', 'Nitơ', 'Oxi', 'Heli', 'Cacbon có 6 proton trong hạt nhân.'],
    ['Khí nào chiếm thể tích lớn nhất trong không khí khô?', 'Nitơ', 'Oxi', 'Cacbon đioxit', 'Agon', 'Nitơ chiếm khoảng 78% thể tích.'],
    ['Muối ăn có công thức hóa học là', 'NaCl', 'KCl', 'CaCO₃', 'NaOH', 'Muối ăn là natri clorua.'],
  ],
  sinh: [
    ['Quá trình quang hợp ở thực vật thải ra khí gì?', 'Oxi', 'Cacbon đioxit', 'Nitơ', 'Metan', 'Oxi sinh ra từ quá trình quang phân li nước.'],
    ['Tế bào sinh dưỡng của người bình thường có bao nhiêu nhiễm sắc thể?', '46', '23', '48', '44', '2n = 46, gồm 23 cặp.'],
    ['Bào quan thực hiện quang hợp là', 'Lục lạp', 'Ti thể', 'Ribôxôm', 'Không bào', 'Lục lạp chứa chất diệp lục hấp thụ ánh sáng.'],
    ['Ở người, máu từ tâm thất trái được đẩy vào đâu?', 'Động mạch chủ', 'Động mạch phổi', 'Tĩnh mạch chủ', 'Tĩnh mạch phổi', 'Tâm thất trái bơm máu giàu oxi vào động mạch chủ đi nuôi cơ thể.'],
  ],
  su: [
    ['Ngô Quyền đánh bại quân Nam Hán trên sông Bạch Đằng năm nào?', '938', '981', '1288', '1077', 'Chiến thắng năm 938 chấm dứt thời kì Bắc thuộc.'],
    ['Chủ tịch Hồ Chí Minh đọc Tuyên ngôn Độc lập ngày nào?', '2/9/1945', '19/8/1945', '7/5/1954', '30/4/1975', 'Tại Quảng trường Ba Đình, khai sinh nước Việt Nam Dân chủ Cộng hòa.'],
    ['Vua nào dời đô từ Hoa Lư ra Thăng Long?', 'Lý Thái Tổ', 'Đinh Tiên Hoàng', 'Lê Đại Hành', 'Trần Thái Tông', 'Lý Thái Tổ dời đô năm 1010.'],
    ['Chiến tranh thế giới thứ hai kết thúc năm nào?', '1945', '1918', '1939', '1954', 'Chiến tranh bắt đầu năm 1939 và kết thúc năm 1945.'],
    ['Thành cổ Sơn Tây được xây dưới triều vua nào?', 'Minh Mạng', 'Gia Long', 'Tự Đức', 'Quang Trung', 'Thành xây bằng đá ong năm 1822, dưới triều vua Minh Mạng.'],
  ],
  dia: [
    ['Đỉnh núi cao nhất Việt Nam là', 'Phan-xi-păng', 'Ba Vì', 'Tam Đảo', 'Bà Đen', 'Phan-xi-păng thuộc dãy Hoàng Liên Sơn.'],
    ['Sơn Tây nằm gần dãy núi nào?', 'Ba Vì', 'Bạch Mã', 'Hoành Sơn', 'Yên Tử', 'Núi Ba Vì nằm ở phía tây của Sơn Tây, Hà Nội.'],
    ['Đồng bằng có diện tích lớn nhất nước ta là', 'Đồng bằng sông Cửu Long', 'Đồng bằng sông Hồng', 'Đồng bằng Thanh – Nghệ', 'Đồng bằng Phú Yên', 'Rộng khoảng 40 nghìn km², gấp hơn hai lần đồng bằng sông Hồng.'],
    ['Đại dương lớn nhất thế giới là', 'Thái Bình Dương', 'Đại Tây Dương', 'Ấn Độ Dương', 'Bắc Băng Dương', 'Thái Bình Dương rộng hơn tổng diện tích các lục địa.'],
  ],
  ktpl: [
    ['Công dân Việt Nam đủ bao nhiêu tuổi thì có quyền bầu cử?', '18 tuổi', '16 tuổi', '20 tuổi', '21 tuổi', 'Đủ 18 tuổi có quyền bầu cử, đủ 21 tuổi có quyền ứng cử.'],
    ['Khi cung một mặt hàng tăng mạnh còn cầu không đổi thì giá thường', 'Giảm', 'Tăng', 'Không đổi', 'Tăng rồi đứng yên', 'Hàng nhiều hơn nhu cầu nên người bán phải hạ giá.'],
    ['Mức giá chung của hàng hóa, dịch vụ tăng liên tục trong một thời gian gọi là', 'Lạm phát', 'Thất nghiệp', 'Cạnh tranh', 'Xuất siêu', 'Lạm phát làm tiền mua được ít hàng hóa hơn trước.'],
    ['Tự ý mở điện thoại đọc tin nhắn của người khác là xâm phạm quyền nào?', 'Bí mật thư tín, điện thoại, điện tín', 'Tự do đi lại', 'Tự do kinh doanh', 'Tự do tín ngưỡng', 'Pháp luật bảo vệ bí mật thư tín, điện thoại, điện tín của mỗi người.'],
    ['Lập ngân sách cá nhân trước hết giúp em làm gì?', 'Kiểm soát các khoản thu và chi', 'Không phải tiêu tiền nữa', 'Vay được nhiều tiền hơn', 'Có thêm ngày nghỉ', 'Biết tiền đến từ đâu, đi vào đâu thì mới tiết kiệm được.'],
  ],
  tin: [
    ['1 byte bằng bao nhiêu bit?', '8', '4', '16', '1024', '1 byte = 8 bit.'],
    ['Trong Python, lệnh nào in ra màn hình?', 'print()', 'input()', 'len()', 'range()', 'print() in ra, input() đọc từ bàn phím.'],
    ['Trong Python, 7 // 2 cho kết quả là', '3', '3.5', '4', '1', '// là phép chia lấy phần nguyên; 7 % 2 mới bằng 1.'],
    ['Mật khẩu nào an toàn nhất?', 'Cụm dài gồm chữ, số, kí hiệu, dùng riêng cho một tài khoản', 'Ngày sinh của em', '123456', 'Tên của em viết liền', 'Mật khẩu càng dài và càng khó đoán càng an toàn; đừng dùng chung cho nhiều nơi.'],
    ['Thiết bị nào KHÔNG giữ được dữ liệu khi mất điện?', 'RAM', 'Ổ SSD', 'USB', 'Ổ cứng HDD', 'RAM là bộ nhớ tạm, mất điện là mất dữ liệu.'],
    ['HTML dùng để làm gì?', 'Mô tả nội dung và cấu trúc trang web', 'Quét vi-rút', 'Nén tệp', 'Chỉnh sửa video', 'HTML là ngôn ngữ đánh dấu của trang web.'],
  ],
  congnghe: [
    ['Linh kiện nào dùng để hạn chế dòng điện trong mạch?', 'Điện trở', 'Pin', 'Công tắc', 'Còi', 'Điện trở càng lớn thì dòng điện càng nhỏ.'],
    ['Trước khi sửa một ổ cắm điện phải làm gì đầu tiên?', 'Ngắt cầu dao', 'Đi găng tay len', 'Lau sạch ổ cắm', 'Gọi thêm bạn', 'Ngắt nguồn điện trước, rồi thử lại bằng bút thử điện.'],
    ['Cảm biến nào giúp robot nhận ra vật cản phía trước?', 'Cảm biến siêu âm', 'Cảm biến nhiệt độ', 'Cảm biến độ ẩm', 'Micro', 'Cảm biến phát sóng siêu âm và đo thời gian sóng dội về.'],
    ['Máy in 3D tạo ra vật thể bằng cách nào?', 'Đắp từng lớp vật liệu', 'Cắt bớt từ khối lớn', 'Dập khuôn', 'Đan sợi', 'Máy đắp vật liệu chồng từng lớp mỏng lên nhau.'],
    ['Thiết bị nào tự ngắt điện khi quá tải hoặc chập mạch?', 'Aptomat', 'Công tắc', 'Ổ cắm', 'Bóng đèn', 'Aptomat là cầu dao tự động, bảo vệ mạch điện.'],
  ],
  amnhac: [
    ['Có bao nhiêu nốt nhạc cơ bản?', '7', '5', '8', '12', 'Đô, Rê, Mi, Pha, Son, La, Si.'],
    ['Tác giả bài "Tiến quân ca" là ai?', 'Văn Cao', 'Trịnh Công Sơn', 'Đỗ Nhuận', 'Hoàng Vân', 'Nhạc sĩ Văn Cao sáng tác năm 1944.'],
    ['Đàn bầu có mấy dây?', '1', '2', '4', '16', 'Đàn bầu còn gọi là độc huyền cầm, đàn một dây.'],
    ['Một nốt trắng dài bằng mấy nốt đen?', '2', '1', '4', '8', '1 trắng = 2 đen = 4 móc đơn.'],
    ['Quan họ là dân ca của vùng nào?', 'Bắc Ninh', 'Huế', 'Nam Bộ', 'Tây Nguyên', 'Dân ca Quan họ Bắc Ninh được UNESCO ghi danh năm 2009.'],
  ],
  mythuat: [
    ['Ba màu cơ bản của màu vẽ là', 'Đỏ, vàng, lam', 'Cam, tím, lục', 'Đen, trắng, xám', 'Hồng, nâu, be', 'Từ ba màu này pha ra được các màu khác.'],
    ['Đỏ pha với vàng được màu gì?', 'Cam', 'Tím', 'Lục', 'Nâu', 'Đỏ + vàng = cam.'],
    ['Màu nào là màu lạnh?', 'Xanh lam', 'Đỏ', 'Cam', 'Vàng', 'Lam, lục, tím thường gợi cảm giác mát lạnh.'],
    ['Ai vẽ bức "Mona Lisa"?', 'Leonardo da Vinci', 'Van Gogh', 'Picasso', 'Monet', 'Bức tranh đang trưng bày ở bảo tàng Louvre, Paris.'],
    ['Tranh Đông Hồ được làm bằng cách nào?', 'In ván gỗ trên giấy điệp', 'Vẽ sơn dầu trên vải', 'Thêu chỉ', 'Khắc trên đá', 'Tranh in từng màu bằng ván gỗ khắc trên giấy dó quét điệp.'],
  ],
  gdtc: [
    ['Một trận bóng đá chính thức có bao nhiêu cầu thủ mỗi đội trên sân?', '11', '9', '7', '12', 'Tính cả thủ môn.'],
    ['Trong bóng rổ, ném vào từ ngoài vạch 3 điểm được mấy điểm?', '3', '2', '1', '4', 'Trong vạch được 2 điểm, ném phạt được 1 điểm.'],
    ['Bóng chuyền: mỗi đội được chạm bóng tối đa mấy lần trước khi đưa sang sân đối phương?', '3', '2', '4', '5', 'Không tính lần chạm khi chắn bóng.'],
    ['Bị bong gân khi chơi thể thao, việc nên làm ngay là', 'Nghỉ, chườm lạnh, băng ép, kê cao chân', 'Xoa dầu nóng thật mạnh', 'Chạy tiếp cho quen', 'Ngâm nước nóng', 'Trong 48 giờ đầu nên chườm lạnh, không xoa dầu nóng.'],
    ['Đội bóng rổ có mấy người trên sân?', '5', '6', '7', '11', 'Mỗi đội có 5 cầu thủ trên sân.'],
  ],
  gdqp: [
    ['Số điện thoại gọi cứu hỏa ở Việt Nam là', '114', '113', '115', '111', '113: công an, 114: cứu hỏa, 115: cấp cứu y tế.'],
    ['Ngày thành lập Quân đội nhân dân Việt Nam là', '22/12/1944', '2/9/1945', '30/4/1975', '7/5/1954', 'Tiền thân là Đội Việt Nam Tuyên truyền Giải phóng quân.'],
    ['Có người lạ gọi điện xưng công an, yêu cầu chuyển tiền gấp. Em nên', 'Cúp máy và báo người lớn hoặc công an gần nhất', 'Chuyển tiền ngay', 'Đọc mã OTP cho họ', 'Giữ kín không nói với ai', 'Công an không yêu cầu chuyển tiền qua điện thoại.'],
    ['Phòng đầy khói khi có cháy, em nên di chuyển thế nào?', 'Cúi thấp người, che mũi miệng bằng khăn ướt', 'Đứng thẳng chạy thật nhanh', 'Vào thang máy', 'Trốn trong tủ', 'Khói bốc lên cao nên không khí gần sàn dễ thở hơn. Không dùng thang máy.'],
    ['Phát hiện vật lạ giống bom mìn, em phải', 'Tránh xa, đánh dấu và báo người lớn, công an', 'Nhặt lên xem', 'Ném xuống ao', 'Dùng gậy gõ thử', 'Tuyệt đối không chạm vào vật nghi là bom mìn.'],
  ],
  hdtn: [
    ['Câu nào giúp giải quyết mâu thuẫn với bạn tốt nhất?', '"Mình thấy buồn khi bạn nói vậy, mình nói chuyện nhé?"', '"Tại bạn hết!"', '"Từ nay đừng chơi với mình."', 'Im lặng và nói xấu sau lưng', 'Nói về cảm xúc của mình thay vì đổ lỗi giúp hai bên dễ lắng nghe.'],
    ['Mục tiêu nào rõ ràng và đo được?', 'Mỗi ngày học 10 từ mới trong 30 ngày', 'Học giỏi hơn', 'Cố gắng nhiều', 'Trở nên tuyệt vời', 'Mục tiêu tốt có con số và thời hạn cụ thể.'],
    ['Khi chọn nghề, yếu tố nào nên xem xét?', 'Cả sở thích, năng lực và nhu cầu xã hội', 'Chỉ lương cao', 'Chỉ theo bạn thân', 'Chỉ nghề đang nổi', 'Nghề phù hợp nằm ở chỗ ba yếu tố đó gặp nhau.'],
    ['Việc nào KHÔNG nên ghi trong hồ sơ xin việc?', 'Thông tin sai sự thật', 'Học vấn', 'Kĩ năng', 'Hoạt động tình nguyện', 'Trung thực là điều nhà tuyển dụng coi trọng.'],
  ],
};

// ---------------------------------------------------------------- what has been asked already (kept on this device)
const KEY = 'tts.asked.v1'; let asked = [], last = '';
try { const a = JSON.parse(localStorage.getItem(KEY) || '[]'); if (Array.isArray(a)) asked = a; } catch { /* start afresh */ }
/** One item nobody has asked yet; when the whole list has been used it starts over. id(item) must be unique and stable. */
export function fresh(list, id) {
  if (!list.length) return null;
  const seen = new Set(asked); let left = list.filter(x => !seen.has(id(x)));
  if (!left.length) { const all = new Set(list.map(id)); asked = asked.filter(x => !all.has(x)); left = list.length > 1 ? list.filter(x => id(x) !== last) : list; }
  const q = left[Math.floor(Math.random() * left.length)]; last = id(q);
  asked.push(last); if (asked.length > 2500) asked.splice(0, asked.length - 2500);
  try { localStorage.setItem(KEY, JSON.stringify(asked)); } catch { /* private window */ }
  return q;
}
export const unseen = (list, id) => { const s = new Set(asked); return list.filter(x => !s.has(id(x))).length; };

/** People in the street: what each one likes to ask about (walker number → topics), so no two ask the same thing. */
export const PEDS = [
  { job: 'Cô bán hoa', topics: ['mythuat'], hello: 'Chào cháu! Cô bán hoa nên mê màu sắc lắm, cô đố cháu nhé?' },
  { job: 'Chú thợ điện', topics: ['congnghe'], hello: 'Chào cháu! Chú vừa sửa điện xong, đố cháu một câu kĩ thuật nào.' },
  { job: 'Chị hướng dẫn viên', topics: ['dia'], hello: 'Chào em! Chị đi nhiều nơi lắm, đố em về địa lí nhé?' },
  { job: 'Anh huấn luyện viên', topics: ['gdtc'], hello: 'Chào em! Khỏe không? Trả lời thử một câu về thể thao nào!' },
  { job: 'Cô dược sĩ', topics: ['hoa', 'sinh'], hello: 'Chào cháu! Cô đố cháu một câu Hóa hoặc Sinh nhé?' },
  { job: 'Chú lập trình viên', topics: ['tin'], hello: 'Chào cháu! Chú đố cháu một câu về máy tính nhé?' },
  { job: 'Chị phiên dịch', topics: ['anh'], hello: 'Hello! Chị đố em một câu tiếng Anh nhé?' },
  { job: 'Anh sinh viên Bách khoa', topics: ['ly', 'toan'], hello: 'Chào em! Anh đố em một câu Lý hoặc Toán nào.' },
  { job: 'Cô nhà báo', topics: ['van'], hello: 'Chào cháu! Cô đố cháu một câu Ngữ văn nhé?' },
  { job: 'Chú bộ đội về phép', topics: ['gdqp'], hello: 'Chào cháu! Chú đố cháu một câu về an toàn, quốc phòng nhé?' },
  { job: 'Chị luật sư', topics: ['ktpl'], hello: 'Chào em! Chị đố em một câu về pháp luật, kinh tế nhé?' },
  { job: 'Bác bảo tàng', topics: ['su'], hello: 'Chào cháu! Bác đố cháu một câu lịch sử nhé?' },
];
