// What the boards at the historic places say. Only facts that were read in a source (listed in MAP-NGUON-DU-LIEU.md), told in our own words;
// where sources disagree, or where the game has no picture to go by, the text says so.
const FACTS = {
  conglang: [
    'Cổng làng Mông Phụ nằm ở đầu ngõ chính vào làng, kiểu “thượng gia hạ môn”: trên là nhà, dưới là cổng. Cổng chỉ có một gian, hai mái dốc lợp ngói cũ gác lên tường đá ong để trần, không có gác và cũng không cuốn vòm.',
    'Có trang du lịch ghi cổng dựng năm 1833. Cây đa bên cổng được kể là đã hơn 300 tuổi; phía trước là ao sen và đồng lúa.',
  ],
  dinhmongphu: [
    'Đình nằm trên khu đất cao giữa làng, thờ Tản Viên Sơn Thánh. Nhà đại bái có năm gian hai chái, mái ngói mũi hài uốn cong ở bốn góc; nối phía sau là hậu cung.',
    'Sân đình lát gạch Bát Tràng, thấp hơn xung quanh. Nước mưa dồn vào sân rồi thoát ra hai rãnh hai bên, người làng ví như đôi râu rồng; hai giếng cổ được ví như đôi mắt rồng.',
    'Các nguồn ghi năm dựng đình khác nhau (1533 hoặc 1684). Đình được xếp hạng di tích quốc gia năm 1984, trùng tu lớn năm 2006–2008. Hội đình diễn ra từ mồng 1 đến mồng 10 tháng Giêng.',
  ],
  chuamia: [
    'Chùa Mía có tên chữ là Sùng Nghiêm Tự (崇嚴寺). Năm 1632 chùa được tu sửa lớn, do bà Ngô Thị Ngọc Diệu, một phi tần của chúa Trịnh Tráng, đứng ra lo liệu.',
    'Trong chùa có 287 pho tượng bằng đồng, gỗ và đất. Gác chuông ở cổng có hai tầng tám mái, treo quả chuông đúc năm 1743.',
    'Tháp Cửu Phẩm Liên Hoa cạnh cổng cao 13 m, chín tầng, tám cạnh. Chùa được xếp hạng di tích quốc gia năm 1964.',
  ],
  dinhdongsang: [
    'Đình của làng Đông Sàng, một trong các làng cổ của Đường Lâm, ở gần chùa Mía và chợ Mía.',
    'Game chưa có ảnh nào chụp ngôi đình này, nên hình dáng ở đây chỉ dựng theo mặt bằng trên bản đồ và ảnh vệ tinh. Bạn nào có ảnh thì gửi để dựng lại cho đúng nhé.',
  ],
  langngoquyen: [
    'Ngô Quyền (898–944) quê ở Đường Lâm. Năm 938 ông đánh thắng quân Nam Hán trên sông Bạch Đằng, sau đó xưng vương và đóng đô ở Cổ Loa.',
    'Lăng nằm trên đồi Cấm, có nhà bia bốn mái dựng khoảng đầu thế kỷ 20. Đền thờ cách lăng khoảng 100 m, trước mặt là cánh đồng rộng; gần đó có rặng duối cổ 18 cây.',
    'Ảnh vệ tinh mới cho thấy khu này đang được sửa sang, nên cảnh ngoài đời bây giờ có thể đã khác.',
  ],
  denva: [
    'Đền Và thờ Tản Viên Sơn Thánh, nằm trên một quả đồi có rừng lim cổ thụ. Khu đền có nghi môn ba gian, gác chuông và gác trống hai tầng tám mái, hai dãy nhà hai bên, tiền tế và hậu cung.',
    'Bia của đền khắc năm 1883; đền được dựng lại năm 1884, hậu cung sửa trong các năm 1915–1919. Đền là di tích quốc gia từ năm 1964.',
    'Hội đền mở vào tháng Giêng và tháng Chín âm lịch.',
  ],
  nhathosontay: [
    'Nhà thờ Sơn Tây ở phố Lê Lợi có hai tháp vuông ở mặt tiền, giữa là đầu hồi có thánh giá và ô hoa tròn.',
    'Có một tấm ảnh năm 1884 chụp nhà thờ ở Sơn Tây; chưa rõ đó có phải là ngôi nhà thờ hiện nay hay không.',
  ],
  nhathosonloc: [
    'Nhà thờ chính tòa Sơn Lộc là nhà thờ chính tòa của giáo phận Hưng Hóa từ năm 1960.',
    'Nhà thờ theo kiểu Byzantine: mái vòm lớn ở giữa, tháp chuông cao có mái nhọn ở mặt trước.',
  ],
  vuonhoa: [
    'Ngô Quyền (898–944) là người Đường Lâm, Sơn Tây. Năm 938 ông cho đóng cọc trên sông Bạch Đằng, nhử thuyền quân Nam Hán vào rồi đánh tan khi nước triều rút. Năm 939 ông xưng vương, đóng đô ở Cổ Loa.',
    'Tượng đài đứng giữa một bồn nước tròn trong vườn hoa, nhìn ra chỗ phố Lê Lợi gặp phố Phó Đức Chính. Lăng và đền thờ Ngô Quyền ở Đường Lâm, cách đây hơn 4 km.',
  ],
  vanhoa: [
    'Ba tòa nhà cùng quay ra quảng trường lát đá ở phố Phan Chu Trinh, ngay phía ngoài hào thành cổ: nhà hát của Trung tâm Văn hóa – Thể thao ở giữa, một tòa nhà ba cửa vòm ở bên trái và Nhà thi đấu thể thao ở bên phải. Nhà thi đấu mở cửa: bên trong có 4 sân cầu lông và 2 khán đài.',
    'Mặt tiền nhà hát có hàng cột lớn đỡ mái, ba cửa vòm và thềm đá đỏ. Game dựng theo ảnh chụp ngoài phố; phần bên trong chưa có ảnh nên chỉ làm đơn giản.',
  ],
  ubnd: [
    'Trụ sở HĐND – UBND phường Sơn Tây ở góc phố Lê Lợi và phố Phó Đức Chính, bên cạnh vườn hoa Ngô Quyền và đối diện hào thành cổ.',
    'Dãy nhà tường vàng, mái ngói đỏ, cửa chớp xanh giữ dáng những công sở cũ quanh thành.',
  ],
  svd: [
    'Sân vận động Sơn Tây có sân cỏ và đường chạy ở giữa. Khán đài phía tây có mái che ở đoạn giữa, khán đài phía đông để trần.',
  ],
};
/** Text for the window of the E key, as HTML. */
export const placeText = (key) => (FACTS[key] || []).map(t => `<p>${t}</p>`).join('');
