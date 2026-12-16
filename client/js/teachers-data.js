// ============================================================================================
//  GIÁO VIÊN CÁC MÔN – điền tên thật vào trường `name` (để trống thì hiện "Cô giáo Toán"…).
//  Ví dụ:  name: 'Nguyễn Thị Lan'   →  nhãn trên đầu: "Cô Nguyễn Thị Lan · Toán"
//  title: 'Cô' hoặc 'Thầy'  (đổi thì nhớ đổi luôn girl: true/false cho trang phục)
//  room: nơi đứng  –  'class' (phòng học), 'lang', 'lab:phys', 'lab:chem', 'lab:bio', 'it', 'stem',
//        'music', 'art', 'teachers' (phòng giáo viên), hoặc 'place:<tên địa điểm trên bản đồ>'
//  look: trang phục – aodai (màu áo dài), shirt / pants (màu áo, quần), glasses, tie, hair, track, whistle, cap…
// ============================================================================================
export const TEACHERS = [
  { id: 'toan', subject: 'Toán', title: 'Cô', name: '', room: 'class', look: { girl: true, aodai: 0x2f6fb3, glasses: true, hair: 'bun' },
    greet: 'Chào em! Hôm nay em vướng bài Toán nào, đưa cô xem nào.' },
  { id: 'van', subject: 'Ngữ văn', title: 'Cô', name: '', room: 'class', look: { girl: true, aodai: 0xb0303b, pattern: 0xf4d35e, hair: 'long' },
    greet: 'Chào em. Văn chương là để cảm, em cứ hỏi cô nhé.' },
  { id: 'anh', subject: 'Tiếng Anh', title: 'Cô', name: '', room: 'lang', look: { girl: true, shirt: 0xf7f3ea, pants: 0x2b2f38, hair: 'bob' },
    greet: 'Hello! How are you today? Em cần cô giúp phần nào?' },
  { id: 'ly', subject: 'Vật lý', title: 'Thầy', name: '', room: 'lab:phys', look: { shirt: 0xcfe0f1, pants: 0x30343c, tie: 0x24406e, glasses: true },
    greet: 'Chào em! Có hiện tượng vật lý nào em thắc mắc không?' },
  { id: 'hoa', subject: 'Hóa học', title: 'Cô', name: '', room: 'lab:chem', look: { girl: true, shirt: 0xfdfdfd, pants: 0x3a3f4a, glasses: true, hair: 'pony' },
    greet: 'Chào em. Nhớ đeo kính bảo hộ khi làm thí nghiệm nhé! Em hỏi gì nào?' },
  { id: 'sinh', subject: 'Sinh học', title: 'Cô', name: '', room: 'lab:bio', look: { girl: true, shirt: 0xd8efd8, pants: 0x3a4a3a, hair: 'bun' },
    greet: 'Chào em! Hôm nay mình tìm hiểu về sự sống nhé.' },
  { id: 'su', subject: 'Lịch sử', title: 'Thầy', name: '', room: 'class', look: { shirt: 0xe9dcc5, pants: 0x3d3a34, glasses: true, hairColor: '#5a5a5a' },
    greet: 'Chào em. Muốn hiểu hôm nay thì phải biết hôm qua – em hỏi thầy đi.' },
  { id: 'dia', subject: 'Địa lí', title: 'Thầy', name: '', room: 'class', look: { shirt: 0xd9ecf5, pants: 0x2f3b45 },
    greet: 'Chào em! Mang Atlat theo chưa đấy? Em hỏi gì nào?' },
  { id: 'ktpl', subject: 'GD Kinh tế & Pháp luật', title: 'Cô', name: '', room: 'class', look: { girl: true, aodai: 0x6b3fa0, hair: 'long' },
    greet: 'Chào em. Kinh tế và pháp luật ở quanh ta hằng ngày đấy, em hỏi cô nhé.' },
  { id: 'tin', subject: 'Tin học', title: 'Thầy', name: '', room: 'it', look: { shirt: 0x3c4a5c, pants: 0x22252b, glasses: true },
    greet: 'Chào em! Code lỗi chỗ nào, đưa thầy xem.' },
  { id: 'congnghe', subject: 'Công nghệ', title: 'Thầy', name: '', room: 'stem', look: { shirt: 0x5b7c99, pants: 0x2a2f36, rolled: true },
    greet: 'Chào em! Hôm nay mình lắp mạch hay làm robot đây?' },
  { id: 'amnhac', subject: 'Âm nhạc', title: 'Cô', name: '', room: 'music', look: { girl: true, aodai: 0xf2a2b8, hair: 'long' },
    greet: 'Chào em! Em thử đàn một bài cho cô nghe nhé?' },
  { id: 'mythuat', subject: 'Mỹ thuật', title: 'Thầy', name: '', room: 'art', look: { shirt: 0xf0c987, pants: 0x4a3b2a, rolled: true },
    greet: 'Chào em! Vẽ không cần giống, cần có cảm xúc.' },
  { id: 'gdtc', subject: 'Giáo dục thể chất', title: 'Thầy', name: '', room: 'place:Sân bóng rổ', look: { shirt: 0x1565c0, pants: 0x1565c0, track: true, whistle: true, rolled: true },
    greet: 'Chào em! Khởi động kỹ trước khi chơi bóng nhé!' },
  { id: 'gdqp', subject: 'GD Quốc phòng – An ninh', title: 'Thầy', name: '', room: 'place:Sân trường (S)', look: { shirt: 0x556b2f, pants: 0x556b2f, cap: 0x556b2f, rank: 0xc62828, lanyard: false },
    greet: 'Chào đồng chí học sinh! Đứng nghiêm – có gì cần hỏi thầy?' },
  { id: 'hdtn', subject: 'Hoạt động trải nghiệm – Hướng nghiệp', title: 'Cô', name: '', room: 'class', look: { girl: true, shirt: 0xfde2c8, pants: 0x3b3b48, hair: 'pony' },
    greet: 'Chào em! Em đã nghĩ mình muốn theo nghề gì chưa?' },
];

/** "Cô Lan · Toán" or "Cô giáo Toán". */
export function teacherLabel(t) { return t.name ? `${t.title} ${t.name} · ${shortSubject(t)}` : `${t.title} giáo ${shortSubject(t)}`; }
export function teacherCall(t) { return t.name ? `${t.title} ${t.name.split(' ').pop()}` : t.title.toLowerCase(); }
export function shortSubject(t) { return { ktpl: 'KT&PL', gdqp: 'GDQP-AN', gdtc: 'GDTC', hdtn: 'HĐTN-HN' }[t.id] || t.subject; }
