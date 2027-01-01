# Tiến độ: sửa bản đồ và dựng HUD Sơn Tây

Nhánh `sua-ban-do`, thư mục `lam-viec/k12`. Phần A, B, C, D đã lên game đang chạy ngày 1/1/2027. **Phần E (promt1.md) đã xong và lên game đang chạy ngày 1/1/2027, sau khi chủ dự án đồng ý.** Bảng lỗi đầy đủ: `BANG-LOI.md`.

## Phần E (1/1/2027)

- **Kiểm tra việc đã làm:** A, B, C, D1–D6 đã có; máy dò mặt đường chạy lại trên cả 1.979 ô: 0 vi phạm. Không làm lại.
- **E8** `tools/quet-cau-truc.mjs`: quét cả bản đồ, chỉ đọc, khoảng 8 phút. Chỗ báo nhầm có lý do trong `tools/kiem/bo-qua-quet.json` và trong chính máy quét.
- **E2–E6, E9** `tools/sua-cau-truc.mjs`: chạy lại không đổi gì thêm, có `--dry-run`, hoàn tác bằng git. Từng dòng đã sửa: `tools/kiem/ds-sua-cau-truc.json`.
- **E7** Mép nhìn gần 0,15 m ngoài trời, 0,05 m trong nhà; các lớp nền tách từ 1 mm. Điểm ảnh nhấp nháy khi máy ảnh di chuyển (phần vạn, mức Thấp), trước → sau: ĐT416 6,85 → 6,02; Chùa Thông 7,54 → 6,29; ngõ 14 0,96 → 0,71; mái nhà 5,73 → 2,31; HUD 2,45 → 1,95; Viện 105 11,57 → 6,67; làng cổ 18,02 → 12,56; trường 0,60 → 0,56.
- **E1** Đối chiếu Street View ở 8 góc phố chính và 21 ngõ đợt z. Sửa 4 ngõ; còn lại ghi trong `BANG-LOI.md`.
- **E10** `BANG-LOI.md`, viết bằng `tools/bang-loi.mjs`.

### Nghiệm thu phần E

| Mục | Kết quả |
|---|---|
| Quét cấu trúc 1.979 ô | 30.449 nghi vấn → 2.051, mỗi chỗ còn lại có lý do |
| Máy dò mặt đường | 0 vi phạm |
| Đại lộ HUD | Chạy thử 7.854 m, 0 chỗ vướng |
| 20 miệng ngõ kín, 20 miệng ngõ mở | Kín chặn đủ 20; mở đi được cả 20, hai chiều, đi bộ và đi xe |
| 37 địa điểm trong places.js | Tới được và đi ra được cả 37; tường ngõ kín không đổi nên đường từ trường tới các nơi như cũ |
| Tốc độ mức Thấp, 9 chỗ, so với bản trên web | Từ −2,3 % đến +5 %, nằm trong sai số giữa hai lần đo |
| Ảnh trước và sau | `sua-ban-do/anh-truoc-sau/` |

### Phần E còn lại

- Dây cờ ở (-4576, -3229) không có cột: hai đầu là lòng đường nên không dựng được.
- Ngõ đợt z phía tây lệch 2–6 m so với chỗ Street View đứng; z401, z402, z464, z469, z476 còn khác nhẹ ở tường, lán.
- Mỗi ngõ đợt z mới so ở một góc đầu ngõ, chưa so lại dọc cả ngõ.
- Chưa thử trên điện thoại thật.

## Đã xong

- **A1, A2, A11** Cột điện, cột đèn, cây, hộp, chậu, xe đứng trên mặt đường: dời ra sát mép đường gần nhất; chỗ nào hai bên không còn đất thì bỏ. Kiểm cả bản đồ: 0 vật còn trên mặt đường (trước đó: 49 cột, 15 đèn, 12 cây, 188 vật).
- **A3** Sân trường THPT Tùng Thiện: hết cỏ dại mọc trên nền lát.
- **A4** Lề cỏ của ngõ cắt tại mép sau vỉa hè phố chính.
- **A5** Tường rào phỏng đoán không có nhà trong 15 m: bỏ 1 đoạn. 466 đoạn còn lại trong danh sách đều có nhà trong 15 m, giữ lại (đo từng đoạn, xem bảng).
- **A6** Giữa các nhà đứng dày: sân xi măng thay thảm cỏ, lõi khối nhà là vườn cây rậm. Đây là phần đoán theo mật độ nhà, không phải chép từ ảnh.
- **A7** Bụi cây trước cổng trường dọn khỏi vỉa hè, cột đèn về sát bó vỉa.
- **A8** Cột đèn cầu trên phố Chùa Thông về đúng dải phân cách.
- **A9** Khối nhà hộp cạnh ngõ thay bằng nhà 7 tầng có cửa sổ, ban công.
- **A10** Hai bảng trống có chữ; mái vòm xám lơ lửng đã bỏ.
- **A12** 225 chỗ bề rộng đường đổi đột ngột: 223 chỗ vuốt nối; 2 chỗ bỏ qua vì là nút giao thật.
- **A13** Cổng làng Thanh Vị: cổng nhỏ mái đỏ lùi sau bó vỉa 13 m, miệng ngõ rộng 11 m.
- **A14** 859 dòng: xem bảng. 190 cặp nhà chồng nhau đã tách hoặc bỏ nhà đoán.

- **D1** `data/nosv.json` và `js/nt/nosv.js`: 1.231 tường trong suốt ở miệng ngõ không có ảnh.
- **D2** Duyệt cả 1.968 dòng bằng cách đi thử mạng đường từ trường (lý do từng dòng: `tools/kiem/nosv.csv`). 116 dòng chưa chắc được bật; 112 dòng đã bật phải mở lại vì phía trong có đường có Street View hoặc là lối tới Cột cờ. 342 dòng vẫn chưa chắc (chữ trên bản đồ che vạch) nên để mở.
- **D3** Chạm tường hiện "Ngõ này chưa mở"; đứng hoặc nhảy vào trong thì được đưa ra đường mở gần nhất. Xe máy lái và người đi bộ chỉ chạy trên ĐT416, phố trước trường và ngã tư Viện 105, không đi vào ngõ nào bị chặn.
- **D4** Sâu hơn 40 m trong ngõ bị chặn: không đèn, cột, đồ nhỏ, va chạm.

- **C1** Đại lộ HUD Sơn Tây: hai chiều, mỗi chiều 11 m ba làn, dải phân cách 3 m bó vỉa đỏ trắng, hàng rào cây và cọ, vỉa hè đá 5 m, đèn một cần, mũi tên, vạch sang đường; không còn cột điện và dây. Chạy thử từng làn cả hai chiều và mọi phố bên trong (7,2 km): không vướng gì.
- **C2** Phố ngang 7,5 m + hai vỉa hè 5 m; phố dọc 5,5 m và 6 m + hai vỉa hè 3 m; cây hai bên.
- **C3** LKV-12, 14, 15, 16A/B, 17A/B, 18A/B, 19A/B, 20: hai dãy lưng vào nhau, khe giữa 3–5 m, nhà góc vát, 3 tầng + tum, tường trắng, lan can đen, tầng trệt mặt đại lộ là cửa hàng. 22 căn ở LKV-17A là khung bê tông chưa hoàn thiện như trong ảnh vệ tinh. Bốn dãy phía bắc trường làm cùng kiểu theo ảnh vệ tinh. Tên cửa hàng, màu từng căn, mái tôn căn nào là đoán.
- **C4** Giai đoạn 2: hai dãy dài tân cổ điển trắng, mái mansard sẫm có cửa mái, sân thượng đỏ gạch.
- **C5** HH-01: đất trống, rào tôn, đống đất, máy xúc. **C6** Tháp HUD SƠN TÂY trên dải phân cách đầu phố Chùa Thông; chiều cao 19,5 m là ước lượng theo ảnh. **C7** Trường học mái đỏ quanh sân cạnh HH-01 theo ảnh vệ tinh; 3 tầng là đoán. **C8** Vườn 06, địa điểm "Khu đô thị HUD Sơn Tây", tên đại lộ trên bản đồ.
- LKV-13: ảnh vệ tinh cho thấy ở đó là nhà cũ, nên giữ nhà cũ.

- **B1** Học viện Biên phòng: đo lại theo ảnh vệ tinh (các khối cũ lệch khoảng 13 m về phía tây), thêm các khối còn thiếu, đường nội bộ và sân bê tông, hàng cây thẳng, sân bóng cỏ nhân tạo, hai sân tennis, nhà bể bơi mái xanh. Số tầng là đoán. Chỉ là phông nền, cổng vẫn đóng.
- **B2** Phú Thịnh: thay vườn cây bằng cụm trường mới tường vàng nhạt, sân lát, hai sân chơi, pin mặt trời trên mái, đường nhựa bao quanh, rào, ao phía đông bắc và phố mới nối đường Phú Nhi. Vị trí, kích thước theo ảnh vệ tinh; số tầng, mặt nhà, đồ chơi là đoán.
- **D5–D6** 613 trong 632 ngõ của danh sách đã dựng theo Street View (bảng ở cuối tệp). 4 ngõ (y006, y007, z108, z147) vốn đã đúng; 15 ngõ không có ảnh dùng được.

## Nghiệm thu (1/1/2027, so với bản đang trên web)

| Mục | Kết quả |
|---|---|
| Máy dò cả bản đồ | Trước: 49 cột, 15 đèn, 12 cây, 188 vật, 77 tường trên mặt đường, 199 cặp nhà chồng nhau, 21.823 khóm cỏ sai chỗ. Sau: 0 ở mọi loại. 109 vật được bỏ qua, có ghi lý do (dải phân cách, vật dựng tay). Danh sách có toạ độ: `anh-nghiem-thu/do-truoc.json`, `do-sau.json` |
| Đại lộ HUD và các phố trong khu, phố mới Phú Thịnh | Chạy thử 7.854 m, 0 chỗ vướng (đã sửa một góc ao lấn vào phố mới Phú Thịnh) |
| 20 miệng ngõ kín | Chặn đủ 20, cả đi bộ lẫn đi xe |
| 20 miệng ngõ mở | Đi được cả 20, hai chiều |
| 37 địa điểm | Nhảy tới đều đứng được và đi ra được. Theo mạng đường, từ trường không nơi nào bị tường ngõ kín chặn. Đê phía bắc hồ Đồng Mô không có đường trên bản đồ trong 260 m nên chỉ thử được việc nhảy tới |
| Biển số nhà, biển phố | 4.464 biển có vị trí, 0 sai |
| Tốc độ mức Thấp | 8 chỗ cũ: từ −2,3 % đến +2,6 %. 7 chỗ dựng mới: chậm hơn 0,2–6,9 % (nặng nhất là đại lộ HUD, 1.027 so với 1.103 hình/giây trên máy này) |
| Dữ liệu bản đồ | 26,4 MB, trước 20,7 MB (tải theo từng khu, không tải một lần) |
| Ban đêm mức Thấp, khung hẹp kiểu điện thoại | Xem 4 chỗ mỗi loại, không thấy lỗi. Chưa thử trên điện thoại thật |

Ảnh trước và sau: `anh-nghiem-thu/`. Ảnh từng ngõ: `anh-ngo/`.

## Chưa đúng hẳn, cần biết

- **Nhà không có ảnh rõ** giữ dáng đoán như cũ; số nhà đoán của từng đợt ghi trong `lam-viec/dot-7/bao-cao-*.md`. Bờ xa của các ao, và cỏ cao (vẽ bằng bụi thấp) cũng là đoán.
- **Khoảng 130 nhà được tả hai lần từ hai ngõ** hoặc không còn đúng khối cũ trên bản đồ: đã gán theo khoảng cách. Khoảng 10 nhà trong đó còn mặc dáng cũ.
- **Bề rộng khác thật:** y030 vẽ 5 m (thật khoảng 7 m, vướng nhà); z213 vẽ 3,8 m (thật khoảng 7 m, lệch 3–4 m về nam); y110 thừa dải cỏ.
- **Lệch vị trí 2–7 m so với đường thật:** z384, z435, z363, z389, z477, z486, một phần z310, z330, z331; ba nhà ở z360, z422, z446.
- **Ảnh cũ (7/2017):** vùng z266–z292, z270, z431, z441.
- **Chỉ thấy từ xa 60–90 m:** z311, z340, z407, z435, z436, z438, z443, z472. **z102** (115–190 m, 427–465 m) dựng từ ảnh bên cạnh và ảnh khách chụp.
- **Thiếu hoặc khác:** z044 thiếu nhà xưởng xám; z340 thiếu biệt thự trắng, cầu không có sông; z056 là ruộng ngô thay vì bờ đá; ruộng ở z144, z158 là ngô, thật là lúa.
- **Đoạn không có ảnh trong ngõ đã dựng:** z017 khoảng 320 m; z303, z312, z332 hai đầu; z359 262–324; z428 200–227; z431 0–20; z457 370–408; z470 208–227.
- **Đợt z:** 17 ngõ sửa theo ghi chép; phần E đã đối chiếu đầu của 21 ngõ. Tôi nhìn lại 5 ngõ trong game, không thấy lỗi hình, nhưng không so lại từng ngõ với Street View.
- **342 miệng ngõ chưa chắc** có ảnh hay không (chữ che vạch) nên để mở.

## Cần ảnh

- 15 ngõ: y004, y005, y024, y029, y031, y068, y077, y120, z019, z081, z133, z207, z254, z329, z366.
- Mặt trước từng căn trong khu HUD (không có Street View).
- Mặt nhà của trường mới ở Phú Thịnh và các khối bên trong Học viện Biên phòng (chỉ có ảnh vệ tinh).

<!-- bang-ngo -->
## Ngõ đã dựng theo Street View (D5–D6): 613 ngõ

Ảnh game chụp ở cùng chỗ với link Street View; ảnh nằm trong `sua-ban-do/anh-ngo`. Chi tiết từng ngõ và phần "không rõ": `lam-viec/dot-7/bao-cao-*.md`.

| Đợt | Ngõ | Tên | Dài | Game | Ảnh thật |
|---|---|---|---|---|---|
| a | y001 | Ngõ 183 Phố Trung Sơn Trầm | 586 m | [ảnh](anh-ngo/y001.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.112612,105.488593&heading=42&pitch=8&fov=90) |
| a | y002 | - | 75 m | [ảnh](anh-ngo/y002.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.111974,105.487534&heading=306&pitch=8&fov=90) |
| a | y003 | - | 58 m | [ảnh](anh-ngo/y003.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.111229,105.490857&heading=304&pitch=8&fov=90) |
| a | y008 | - | 104 m | [ảnh](anh-ngo/y008.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.113968,105.489715&heading=271&pitch=8&fov=90) |
| a | y009 | - | 42 m | [ảnh](anh-ngo/y009.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.114174,105.488306&heading=355&pitch=8&fov=90) |
| a | y010 | - | 96 m | [ảnh](anh-ngo/y010.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.114239,105.487665&heading=7&pitch=8&fov=90) |
| a | y011 | - | 110 m | [ảnh](anh-ngo/y011.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.114741,105.488213&heading=38&pitch=8&fov=90) |
| a | y012 | - | 38 m | [ảnh](anh-ngo/y012.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.114843,105.486998&heading=92&pitch=8&fov=90) |
| a | y014 | - | 90 m | [ảnh](anh-ngo/y014.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.116564,105.490212&heading=99&pitch=8&fov=90) |
| a | y013 | - | 117 m | [ảnh](anh-ngo/y013.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.112653,105.494788&heading=270&pitch=8&fov=90) |
| a | y015 | - | 68 m | [ảnh](anh-ngo/y015.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.116871,105.490233&heading=14&pitch=8&fov=90) |
| a | y017 | - | 35 m | [ảnh](anh-ngo/y017.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.116435,105.483389&heading=325&pitch=8&fov=90) |
| a | y018 | - | 126 m | [ảnh](anh-ngo/y018.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.117811,105.491699&heading=149&pitch=8&fov=90) |
| a | y019 | - | 115 m | [ảnh](anh-ngo/y019.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.114863,105.480156&heading=181&pitch=8&fov=90) |
| a | y026 | - | 369 m | [ảnh](anh-ngo/y026.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.118896,105.486302&heading=35&pitch=8&fov=90) |
| a | y028 | - | 130 m | [ảnh](anh-ngo/y028.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.118823,105.490365&heading=359&pitch=8&fov=90) |
| b | y016 | - | 127 m | [ảnh](anh-ngo/y016.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.113351,105.495974&heading=91&pitch=8&fov=90) |
| b | y021 | - | 63 m | [ảnh](anh-ngo/y021.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.113449,105.496922&heading=93&pitch=8&fov=90) |
| b | y025 | - | 61 m | [ảnh](anh-ngo/y025.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.113520,105.497384&heading=223&pitch=8&fov=90) |
| b | y027 | - | 69 m | [ảnh](anh-ngo/y027.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.113395,105.497674&heading=46&pitch=8&fov=90) |
| b | y022 | - | 58 m | [ảnh](anh-ngo/y022.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.112215,105.497828&heading=12&pitch=8&fov=90) |
| b | y020 | - | 256 m | [ảnh](anh-ngo/y020.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.111993,105.497315&heading=44&pitch=8&fov=90) |
| b | y023 | - | 105 m | [ảnh](anh-ngo/y023.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.110936,105.498464&heading=41&pitch=8&fov=90) |
| b | y033 | - | 95 m | [ảnh](anh-ngo/y033.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.112286,105.499862&heading=298&pitch=8&fov=90) |
| b | y047 | - | 140 m | [ảnh](anh-ngo/y047.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.115692,105.500290&heading=171&pitch=8&fov=90) |
| b | y057 | - | 52 m | [ảnh](anh-ngo/y057.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.116252,105.501203&heading=151&pitch=8&fov=90) |
| b | y056 | - | 94 m | [ảnh](anh-ngo/y056.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.118969,105.498806&heading=126&pitch=8&fov=90) |
| b | y030 | - | 154 m | [ảnh](anh-ngo/y030.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.119209,105.491180&heading=148&pitch=8&fov=90) |
| b | y053 | - | 102 m | [ảnh](anh-ngo/y053.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.120340,105.496689&heading=359&pitch=8&fov=90) |
| b | y058 | - | 340 m | [ảnh](anh-ngo/y058.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.109341,105.503418&heading=55&pitch=8&fov=90) |
| b | y060 | - | 44 m | [ảnh](anh-ngo/y060.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.121409,105.496191&heading=91&pitch=8&fov=90) |
| b | y066 | Ngõ 17 Chùa Thông | 187 m | [ảnh](anh-ngo/y066.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.121186,105.498519&heading=303&pitch=8&fov=90) |
| b | y062 | - | 86 m | [ảnh](anh-ngo/y062.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.121733,105.496416&heading=119&pitch=8&fov=90) |
| c | y032 | - | 208 m | [ảnh](anh-ngo/y032.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.114175,105.477633&heading=196&pitch=8&fov=90) |
| c | y037 | - | 90 m | [ảnh](anh-ngo/y037.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.113526,105.476456&heading=175&pitch=8&fov=90) |
| c | y040 | - | 138 m | [ảnh](anh-ngo/y040.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.113645,105.475778&heading=88&pitch=8&fov=90) |
| c | y054 | - | 268 m | [ảnh](anh-ngo/y054.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.114355,105.474120&heading=36&pitch=8&fov=90) |
| c | y059 | - | 124 m | [ảnh](anh-ngo/y059.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.114902,105.473812&heading=125&pitch=8&fov=90) |
| c | y061 | - | 89 m | [ảnh](anh-ngo/y061.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.117560,105.475196&heading=292&pitch=8&fov=90) |
| c | y050 | - | 275 m | [ảnh](anh-ngo/y050.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.112072,105.473883&heading=197&pitch=8&fov=90) |
| c | y046 | - | 657 m | [ảnh](anh-ngo/y046.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.118897,105.479113&heading=350&pitch=8&fov=90) |
| c | y044 | - | 1543 m | [ảnh](anh-ngo/y044.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.119302,105.479034&heading=356&pitch=8&fov=90) |
| c | y076 | - | 89 m | [ảnh](anh-ngo/y076.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.113768,105.471596&heading=164&pitch=8&fov=90) |
| c | y084 | - | 317 m | [ảnh](anh-ngo/y084.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.118851,105.474510&heading=302&pitch=8&fov=90) |
| c | y082 | - | 141 m | [ảnh](anh-ngo/y082.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.119750,105.474903&heading=34&pitch=8&fov=90) |
| c | y091 | - | 503 m | [ảnh](anh-ngo/y091.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.116405,105.472049&heading=101&pitch=8&fov=90) |
| c | y086 | - | 98 m | [ảnh](anh-ngo/y086.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.114119,105.470797&heading=85&pitch=8&fov=90) |
| c | y094 | - | 153 m | [ảnh](anh-ngo/y094.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.117130,105.471496&heading=32&pitch=8&fov=90) |
| c | y092 | - | 123 m | [ảnh](anh-ngo/y092.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.115036,105.470775&heading=13&pitch=8&fov=90) |
| c | y079 | - | 198 m | [ảnh](anh-ngo/y079.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.112407,105.470833&heading=204&pitch=8&fov=90) |
| c | y096 | - | 157 m | [ảnh](anh-ngo/y096.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.115912,105.470743&heading=44&pitch=8&fov=90) |
| c | y085 | - | 266 m | [ảnh](anh-ngo/y085.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.120419,105.475285&heading=32&pitch=8&fov=90) |
| d | y034 | - | 95 m | [ảnh](anh-ngo/y034.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.120287,105.486374&heading=216&pitch=8&fov=90) |
| d | y036 | - | 459 m | [ảnh](anh-ngo/y036.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.120030,105.484539&heading=318&pitch=8&fov=90) |
| d | y041 | - | 271 m | [ảnh](anh-ngo/y041.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.121303,105.484744&heading=34&pitch=8&fov=90) |
| d | y042 | - | 38 m | [ảnh](anh-ngo/y042.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.121094,105.484267&heading=134&pitch=8&fov=90) |
| d | y043 | - | 106 m | [ảnh](anh-ngo/y043.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.120963,105.483079&heading=302&pitch=8&fov=90) |
| d | y049 | - | 38 m | [ảnh](anh-ngo/y049.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.121319,105.483037&heading=42&pitch=8&fov=90) |
| d | y048 | - | 32 m | [ảnh](anh-ngo/y048.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.121193,105.482917&heading=335&pitch=8&fov=90) |
| d | y038 | - | 788 m | [ảnh](anh-ngo/y038.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.120384,105.483073&heading=53&pitch=8&fov=90) |
| d | y063 | - | 137 m | [ảnh](anh-ngo/y063.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.123875,105.485168&heading=106&pitch=8&fov=90) |
| d | y039 | - | 92 m | [ảnh](anh-ngo/y039.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.119736,105.481995&heading=240&pitch=8&fov=90) |
| d | y064 | - | 602 m | [ảnh](anh-ngo/y064.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.125054,105.484715&heading=215&pitch=8&fov=90) |
| d | y073 | - | 522 m | [ảnh](anh-ngo/y073.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.124725,105.488191&heading=283&pitch=8&fov=90) |
| d | y070 | - | 87 m | [ảnh](anh-ngo/y070.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.123899,105.482382&heading=173&pitch=8&fov=90) |
| d | y074 | - | 153 m | [ảnh](anh-ngo/y074.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.125000,105.488751&heading=276&pitch=8&fov=90) |
| d | y069 | - | 196 m | [ảnh](anh-ngo/y069.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.122814,105.479488&heading=102&pitch=8&fov=90) |
| d | y089 | - | 200 m | [ảnh](anh-ngo/y089.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.124026,105.480677&heading=299&pitch=8&fov=90) |
| d | y078 | - | 580 m | [ảnh](anh-ngo/y078.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.122034,105.479227&heading=13&pitch=8&fov=90) |
| d | y075 | - | 881 m | [ảnh](anh-ngo/y075.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.123641,105.477733&heading=286&pitch=8&fov=90) |
| d | y113 | - | 94 m | [ảnh](anh-ngo/y113.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.127542,105.489697&heading=57&pitch=8&fov=90) |
| d | y123 | - | 1067 m | [ảnh](anh-ngo/y123.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.127783,105.486283&heading=62&pitch=8&fov=90) |
| e | y035 | - | 46 m | [ảnh](anh-ngo/y035.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.101748,105.477968&heading=297&pitch=8&fov=90) |
| e | y045 | - | 166 m | [ảnh](anh-ngo/y045.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.100314,105.477390&heading=17&pitch=8&fov=90) |
| e | y051 | - | 101 m | [ảnh](anh-ngo/y051.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.100464,105.476127&heading=126&pitch=8&fov=90) |
| e | y052 | - | 69 m | [ảnh](anh-ngo/y052.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.099763,105.476590&heading=101&pitch=8&fov=90) |
| e | y055 | - | 300 m | [ảnh](anh-ngo/y055.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.097239,105.478872&heading=134&pitch=8&fov=90) |
| e | y072 | - | 250 m | [ảnh](anh-ngo/y072.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.097336,105.475676&heading=150&pitch=8&fov=90) |
| e | y093 | - | 39 m | [ảnh](anh-ngo/y093.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.097848,105.473130&heading=44&pitch=8&fov=90) |
| e | y095 | - | 298 m | [ảnh](anh-ngo/y095.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.098560,105.472657&heading=136&pitch=8&fov=90) |
| e | y098 | - | 300 m | [ảnh](anh-ngo/y098.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.098346,105.472389&heading=318&pitch=8&fov=90) |
| e | y080 | - | 235 m | [ảnh](anh-ngo/y080.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.095420,105.476576&heading=48&pitch=8&fov=90) |
| e | y101 | - | 48 m | [ảnh](anh-ngo/y101.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.098256,105.472649&heading=48&pitch=8&fov=90) |
| e | y100 | - | 85 m | [ảnh](anh-ngo/y100.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.097376,105.473274&heading=316&pitch=8&fov=90) |
| e | y081 | - | 136 m | [ảnh](anh-ngo/y081.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.095412,105.477334&heading=313&pitch=8&fov=90) |
| e | y105 | - | 75 m | [ảnh](anh-ngo/y105.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.097403,105.472688&heading=46&pitch=8&fov=90) |
| e | y107 | - | 52 m | [ảnh](anh-ngo/y107.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.097749,105.472198&heading=46&pitch=8&fov=90) |
| e | y106 | - | 413 m | [ảnh](anh-ngo/y106.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.098878,105.471651&heading=69&pitch=8&fov=90) |
| e | y108 | - | 52 m | [ảnh](anh-ngo/y108.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.098037,105.471901&heading=46&pitch=8&fov=90) |
| e | y109 | - | 403 m | [ảnh](anh-ngo/y109.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.098241,105.472040&heading=317&pitch=8&fov=90) |
| e | y111 | - | 79 m | [ảnh](anh-ngo/y111.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.097779,105.471289&heading=48&pitch=8&fov=90) |
| e | y115 | - | 391 m | [ảnh](anh-ngo/y115.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.097876,105.471718&heading=316&pitch=8&fov=90) |
| f | y065 | - | 68 m | [ảnh](anh-ngo/y065.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.121172,105.477656&heading=296&pitch=8&fov=90) |
| f | y067 | - | 93 m | [ảnh](anh-ngo/y067.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.121603,105.478024&heading=294&pitch=8&fov=90) |
| f | y087 | - | 107 m | [ảnh](anh-ngo/y087.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.121540,105.476419&heading=36&pitch=8&fov=90) |
| f | y083 | - | 571 m | [ảnh](anh-ngo/y083.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.120830,105.476332&heading=147&pitch=8&fov=90) |
| f | y103 | - | 153 m | [ảnh](anh-ngo/y103.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.122209,105.475137&heading=98&pitch=8&fov=90) |
| f | y099 | - | 157 m | [ảnh](anh-ngo/y099.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.121321,105.474660&heading=39&pitch=8&fov=90) |
| f | y116 | - | 54 m | [ảnh](anh-ngo/y116.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.122982,105.474915&heading=135&pitch=8&fov=90) |
| f | y104 | - | 413 m | [ảnh](anh-ngo/y104.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.114943,105.470025&heading=336&pitch=8&fov=90) |
| f | y126 | - | 283 m | [ảnh](anh-ngo/y126.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.116967,105.468705&heading=46&pitch=8&fov=90) |
| f | y102 | - | 74 m | [ảnh](anh-ngo/y102.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.114310,105.469923&heading=84&pitch=8&fov=90) |
| f | y117 | - | 95 m | [ảnh](anh-ngo/y117.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.114516,105.468631&heading=129&pitch=8&fov=90) |
| f | y127 | - | 326 m | [ảnh](anh-ngo/y127.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.115742,105.467730&heading=32&pitch=8&fov=90) |
| f | y110 | - | 226 m | [ảnh](anh-ngo/y110.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.113888,105.468709&heading=313&pitch=8&fov=90) |
| f | y136 | - | 245 m | [ảnh](anh-ngo/y136.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.130559,105.484489&heading=252&pitch=8&fov=90) |
| f | y088 | - | 144 m | [ảnh](anh-ngo/y088.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.112230,105.470049&heading=279&pitch=8&fov=90) |
| f | y097 | - | 105 m | [ảnh](anh-ngo/y097.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.112023,105.469395&heading=202&pitch=8&fov=90) |
| f | y114 | - | 143 m | [ảnh](anh-ngo/y114.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.111875,105.467981&heading=100&pitch=8&fov=90) |
| f | y112 | - | 607 m | [ảnh](anh-ngo/y112.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.128554,105.489699&heading=171&pitch=8&fov=90) |
| f | y139 | - | 115 m | [ảnh](anh-ngo/y139.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.131190,105.487063&heading=104&pitch=8&fov=90) |
| g | y071 | - | 59 m | [ảnh](anh-ngo/y071.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.121369,105.498723&heading=2&pitch=8&fov=90) |
| g | y118 | - | 49 m | [ảnh](anh-ngo/y118.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.123960,105.500322&heading=24&pitch=8&fov=90) |
| g | y090 | - | 43 m | [ảnh](anh-ngo/y090.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.124042,105.496351&heading=163&pitch=8&fov=90) |
| g | y130 | - | 44 m | [ảnh](anh-ngo/y130.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.126190,105.499660&heading=22&pitch=8&fov=90) |
| g | y125 | - | 104 m | [ảnh](anh-ngo/y125.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.126181,105.498685&heading=307&pitch=8&fov=90) |
| g | y134 | - | 148 m | [ảnh](anh-ngo/y134.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.129576,105.493936&heading=104&pitch=8&fov=90) |
| g | y137 | - | 57 m | [ảnh](anh-ngo/y137.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.130406,105.493371&heading=0&pitch=8&fov=90) |
| g | y142 | - | 391 m | [ảnh](anh-ngo/y142.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.131248,105.494898&heading=347&pitch=8&fov=90) |
| g | y135 | - | 147 m | [ảnh](anh-ngo/y135.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.129837,105.491951&heading=18&pitch=8&fov=90) |
| g | y141 | Ngách 20 Ngõ 12 Đường Tổ Dân Phố 6 | 83 m | [ảnh](anh-ngo/y141.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.131050,105.493698&heading=105&pitch=8&fov=90) |
| g | y138 | - | 107 m | [ảnh](anh-ngo/y138.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.130942,105.492609&heading=206&pitch=8&fov=90) |
| g | y129 | - | 89 m | [ảnh](anh-ngo/y129.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.129086,105.489902&heading=124&pitch=8&fov=90) |
| g | y133 | - | 420 m | [ảnh](anh-ngo/y133.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.129661,105.491168&heading=137&pitch=8&fov=90) |
| g | y132 | - | 101 m | [ảnh](anh-ngo/y132.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.129719,105.490491&heading=208&pitch=8&fov=90) |
| g | y140 | - | 45 m | [ảnh](anh-ngo/y140.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.131071,105.492272&heading=55&pitch=8&fov=90) |
| g | y131 | - | 100 m | [ảnh](anh-ngo/y131.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.129571,105.489981&heading=69&pitch=8&fov=90) |
| g | y119 | - | 100 m | [ảnh](anh-ngo/y119.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.097452,105.471486&heading=47&pitch=8&fov=90) |
| g | y122 | - | 42 m | [ảnh](anh-ngo/y122.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.097603,105.470942&heading=320&pitch=8&fov=90) |
| g | y121 | - | 48 m | [ảnh](anh-ngo/y121.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.097427,105.471107&heading=139&pitch=8&fov=90) |
| g | y124 | - | 286 m | [ảnh](anh-ngo/y124.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.096919,105.470736&heading=129&pitch=8&fov=90) |
| g | y128 | - | 104 m | [ảnh](anh-ngo/y128.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.095398,105.471516&heading=334&pitch=8&fov=90) |
| h | z001 | - | 301 m | [ảnh](anh-ngo/z001.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.109920,105.474770&heading=126&pitch=8&fov=90) |
| h | z004 | - | 1315 m | [ảnh](anh-ngo/z004.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.107389,105.469148&heading=311&pitch=8&fov=90) |
| h | z007 | - | 229 m | [ảnh](anh-ngo/z007.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.109830,105.468652&heading=123&pitch=8&fov=90) |
| h | z012 | - | 75 m | [ảnh](anh-ngo/z012.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.110499,105.468189&heading=21&pitch=8&fov=90) |
| h | z014 | - | 132 m | [ảnh](anh-ngo/z014.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.111489,105.467957&heading=99&pitch=8&fov=90) |
| h | z023 | - | 68 m | [ảnh](anh-ngo/z023.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.113602,105.467139&heading=0&pitch=8&fov=90) |
| h | z006 | - | 232 m | [ảnh](anh-ngo/z006.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.118306,105.472541&heading=16&pitch=8&fov=90) |
| h | z025 | - | 75 m | [ảnh](anh-ngo/z025.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.114649,105.467240&heading=233&pitch=8&fov=90) |
| h | z027 | - | 180 m | [ảnh](anh-ngo/z027.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.115663,105.467204&heading=27&pitch=8&fov=90) |
| h | z009 | - | 276 m | [ảnh](anh-ngo/z009.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.119164,105.472123&heading=66&pitch=8&fov=90) |
| h | z029 | - | 26 m | [ảnh](anh-ngo/z029.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.116510,105.467295&heading=310&pitch=8&fov=90) |
| h | z031 | - | 161 m | [ảnh](anh-ngo/z031.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.116091,105.467061&heading=115&pitch=8&fov=90) |
| h | z011 | - | 52 m | [ảnh](anh-ngo/z011.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.119489,105.472286&heading=320&pitch=8&fov=90) |
| h | z026 | - | 78 m | [ảnh](anh-ngo/z026.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.117827,105.468438&heading=49&pitch=8&fov=90) |
| h | z051 | - | 100 m | [ảnh](anh-ngo/z051.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.110759,105.464085&heading=156&pitch=8&fov=90) |
| h | z042 | Ngõ 72 Đường Tỉnh 413 | 158 m | [ảnh](anh-ngo/z042.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.115218,105.465662&heading=32&pitch=8&fov=90) |
| h | z005 | - | 71 m | [ảnh](anh-ngo/z005.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.120344,105.474481&heading=121&pitch=8&fov=90) |
| h | z053 | - | 666 m | [ảnh](anh-ngo/z053.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.107451,105.464815&heading=103&pitch=8&fov=90) |
| h | z020 | - | 516 m | [ảnh](anh-ngo/z020.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.119218,105.470103&heading=33&pitch=8&fov=90) |
| h | z018 | - | 192 m | [ảnh](anh-ngo/z018.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.120194,105.470847&heading=280&pitch=8&fov=90) |
| h | z002 | - | 245 m | [ảnh](anh-ngo/z002.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.098941,105.477002&heading=133&pitch=8&fov=90) |
| h | z008 | - | 42 m | [ảnh](anh-ngo/z008.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.120856,105.473960&heading=289&pitch=8&fov=90) |
| h | z046 | - | 85 m | [ảnh](anh-ngo/z046.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.117325,105.466288&heading=41&pitch=8&fov=90) |
| h | z052 | Ngách 18 Ngõ 82 Đường Tỉnh 413 | 174 m | [ảnh](anh-ngo/z052.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.117256,105.465357&heading=303&pitch=8&fov=90) |
| h | z050 | - | 137 m | [ảnh](anh-ngo/z050.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.119040,105.466725&heading=273&pitch=8&fov=90) |
| i | z003 | - | 109 m | [ảnh](anh-ngo/z003.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.095030,105.477085&heading=51&pitch=8&fov=90) |
| i | z010 | - | 686 m | [ảnh](anh-ngo/z010.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.093216,105.473163&heading=48&pitch=8&fov=90) |
| i | z015 | - | 570 m | [ảnh](anh-ngo/z015.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.093541,105.477063&heading=165&pitch=8&fov=90) |
| i | z016 | - | 501 m | [ảnh](anh-ngo/z016.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.094553,105.473352&heading=236&pitch=8&fov=90) |
| i | z034 | - | 109 m | [ảnh](anh-ngo/z034.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.093731,105.471540&heading=39&pitch=8&fov=90) |
| i | z037 | - | 188 m | [ảnh](anh-ngo/z037.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.094286,105.471182&heading=104&pitch=8&fov=90) |
| i | z045 | - | 63 m | [ảnh](anh-ngo/z045.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.093402,105.470886&heading=30&pitch=8&fov=90) |
| i | z022 | - | 371 m | [ảnh](anh-ngo/z022.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.098944,105.469137&heading=117&pitch=8&fov=90) |
| i | z073 | - | 272 m | [ảnh](anh-ngo/z073.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.091937,105.468564&heading=44&pitch=8&fov=90) |
| i | z112 | - | 412 m | [ảnh](anh-ngo/z112.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.101373,105.457011&heading=62&pitch=8&fov=90) |
| i | z104 | - | 1106 m | [ảnh](anh-ngo/z104.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.103876,105.459446&heading=319&pitch=8&fov=90) |
| i | z088 | - | 52 m | [ảnh](anh-ngo/z088.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.109146,105.461197&heading=203&pitch=8&fov=90) |
| i | z086 | - | 75 m | [ảnh](anh-ngo/z086.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.109256,105.461130&heading=297&pitch=8&fov=90) |
| i | z091 | - | 64 m | [ảnh](anh-ngo/z091.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.109634,105.461110&heading=295&pitch=8&fov=90) |
| i | z122 | - | 420 m | [ảnh](anh-ngo/z122.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.107810,105.455972&heading=210&pitch=8&fov=90) |
| i | z109 | - | 109 m | [ảnh](anh-ngo/z109.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.110382,105.457597&heading=349&pitch=8&fov=90) |
| i | z114 | - | 70 m | [ảnh](anh-ngo/z114.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.110127,105.456631&heading=262&pitch=8&fov=90) |
| i | z118 | - | 138 m | [ảnh](anh-ngo/z118.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.110205,105.456234&heading=174&pitch=8&fov=90) |
| i | z136 | - | 40 m | [ảnh](anh-ngo/z136.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.110344,105.454864&heading=271&pitch=8&fov=90) |
| i | z137 | - | 245 m | [ảnh](anh-ngo/z137.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.110781,105.454511&heading=178&pitch=8&fov=90) |
| i | z057 | - | 1160 m | [ảnh](anh-ngo/z057.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.118062,105.465547&heading=204&pitch=8&fov=90) |
| i | z017 | - | 594 m | [ảnh](anh-ngo/z017.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.119354,105.471326&heading=34&pitch=8&fov=90) |
| i | z013 | - | 55 m | [ảnh](anh-ngo/z013.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.122754,105.474298&heading=140&pitch=8&fov=90) |
| i | z059 | - | 118 m | [ảnh](anh-ngo/z059.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.121173,105.466476&heading=320&pitch=8&fov=90) |
| i | z049 | - | 216 m | [ảnh](anh-ngo/z049.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.121791,105.468784&heading=129&pitch=8&fov=90) |
| i | z131 | - | 1342 m | [ảnh](anh-ngo/z131.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.114566,105.455936&heading=213&pitch=8&fov=90) |
| j | z021 | - | 34 m | [ảnh](anh-ngo/z021.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.126482,105.498139&heading=238&pitch=8&fov=90) |
| j | z035 | - | 26 m | [ảnh](anh-ngo/z035.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.126962,105.499894&heading=163&pitch=8&fov=90) |
| j | z041 | - | 75 m | [ảnh](anh-ngo/z041.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.126918,105.500874&heading=59&pitch=8&fov=90) |
| j | z075 | - | 284 m | [ảnh](anh-ngo/z075.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.132665,105.494905&heading=190&pitch=8&fov=90) |
| j | z066 | Ngõn38 Tổ Dân Phố 5 | 354 m | [ảnh](anh-ngo/z066.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.132058,105.493302&heading=238&pitch=8&fov=90) |
| j | z087 | Ngách 2 Ngõ 127 Phố Vân Gia | 118 m | [ảnh](anh-ngo/z087.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.133333,105.493934&heading=86&pitch=8&fov=90) |
| j | z096 | Ngõ 127 Phố Vân Gia | 147 m | [ảnh](anh-ngo/z096.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.133731,105.493923&heading=277&pitch=8&fov=90) |
| j | z063 | Ngõ 141 Phố Vân Gia | 667 m | [ảnh](anh-ngo/z063.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.132860,105.492000&heading=230&pitch=8&fov=90) |
| j | z064 | - | 213 m | [ảnh](anh-ngo/z064.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.132445,105.489906&heading=158&pitch=8&fov=90) |
| j | z071 | - | 37 m | [ảnh](anh-ngo/z071.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.132932,105.489668&heading=182&pitch=8&fov=90) |
| j | z058 | - | 316 m | [ảnh](anh-ngo/z058.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.132558,105.487870&heading=330&pitch=8&fov=90) |
| j | z079 | - | 556 m | [ảnh](anh-ngo/z079.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.133328,105.486672&heading=219&pitch=8&fov=90) |
| j | z092 | - | 591 m | [ảnh](anh-ngo/z092.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.134510,105.486961&heading=29&pitch=8&fov=90) |
| j | z139 | - | 25 m | [ảnh](anh-ngo/z139.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.132542,105.511093&heading=143&pitch=8&fov=90) |
| j | z102 | - | 550 m | [ảnh](anh-ngo/z102.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.135223,105.486264&heading=20&pitch=8&fov=90) |
| j | z032 | - | 146 m | [ảnh](anh-ngo/z032.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.129623,105.482180&heading=143&pitch=8&fov=90) |
| j | z033 | - | 72 m | [ảnh](anh-ngo/z033.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.129054,105.482205&heading=54&pitch=8&fov=90) |
| j | z036 | - | 62 m | [ảnh](anh-ngo/z036.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.129254,105.482107&heading=54&pitch=8&fov=90) |
| j | z038 | - | 79 m | [ảnh](anh-ngo/z038.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.129320,105.481784&heading=341&pitch=8&fov=90) |
| j | z040 | - | 299 m | [ảnh](anh-ngo/z040.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.129438,105.481364&heading=33&pitch=8&fov=90) |
| j | z056 | - | 450 m | [ảnh](anh-ngo/z056.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.130547,105.479996&heading=266&pitch=8&fov=90) |
| j | z101 | - | 389 m | [ảnh](anh-ngo/z101.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.134838,105.481380&heading=288&pitch=8&fov=90) |
| j | z085 | - | 329 m | [ảnh](anh-ngo/z085.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.132844,105.480571&heading=34&pitch=8&fov=90) |
| j | z076 | - | 279 m | [ảnh](anh-ngo/z076.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.131771,105.479760&heading=164&pitch=8&fov=90) |
| k | z024 | - | 40 m | [ảnh](anh-ngo/z024.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.126175,105.476894&heading=16&pitch=8&fov=90) |
| k | z030 | - | 119 m | [ảnh](anh-ngo/z030.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.126483,105.476214&heading=60&pitch=8&fov=90) |
| k | z039 | - | 142 m | [ảnh](anh-ngo/z039.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.126862,105.475944&heading=318&pitch=8&fov=90) |
| k | z044 | - | 267 m | [ảnh](anh-ngo/z044.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.126887,105.475380&heading=348&pitch=8&fov=90) |
| k | z028 | - | 351 m | [ảnh](anh-ngo/z028.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.124633,105.473746&heading=60&pitch=8&fov=90) |
| k | z060 | - | 187 m | [ảnh](anh-ngo/z060.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.129096,105.474970&heading=177&pitch=8&fov=90) |
| k | z062 | - | 290 m | [ảnh](anh-ngo/z062.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.128653,105.474082&heading=13&pitch=8&fov=90) |
| k | z065 | - | 77 m | [ảnh](anh-ngo/z065.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.129886,105.476475&heading=29&pitch=8&fov=90) |
| k | z048 | - | 74 m | [ảnh](anh-ngo/z048.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.125838,105.472930&heading=219&pitch=8&fov=90) |
| k | z067 | - | 139 m | [ảnh](anh-ngo/z067.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.130131,105.476780&heading=264&pitch=8&fov=90) |
| k | z074 | - | 2213 m | [ảnh](anh-ngo/z074.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.130303,105.475971&heading=41&pitch=8&fov=90) |
| k | z068 | - | 385 m | [ảnh](anh-ngo/z068.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.127587,105.473066&heading=273&pitch=8&fov=90) |
| k | z082 | - | 47 m | [ảnh](anh-ngo/z082.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.130857,105.476405&heading=270&pitch=8&fov=90) |
| k | z078 | - | 33 m | [ảnh](anh-ngo/z078.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.130960,105.476966&heading=154&pitch=8&fov=90) |
| k | z043 | - | 175 m | [ảnh](anh-ngo/z043.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.124665,105.472161&heading=309&pitch=8&fov=90) |
| k | z084 | - | 60 m | [ảnh](anh-ngo/z084.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.130978,105.475925&heading=269&pitch=8&fov=90) |
| k | z054 | - | 228 m | [ảnh](anh-ngo/z054.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.125587,105.471627&heading=50&pitch=8&fov=90) |
| k | z095 | - | 64 m | [ảnh](anh-ngo/z095.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.130211,105.473670&heading=195&pitch=8&fov=90) |
| k | z055 | - | 58 m | [ảnh](anh-ngo/z055.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.125589,105.471230&heading=309&pitch=8&fov=90) |
| k | z070 | - | 88 m | [ảnh](anh-ngo/z070.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.126987,105.471297&heading=22&pitch=8&fov=90) |
| k | z047 | - | 93 m | [ảnh](anh-ngo/z047.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.124195,105.471075&heading=101&pitch=8&fov=90) |
| k | z080 | - | 164 m | [ảnh](anh-ngo/z080.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.127276,105.470416&heading=302&pitch=8&fov=90) |
| k | z077 | - | 345 m | [ảnh](anh-ngo/z077.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.126735,105.470648&heading=242&pitch=8&fov=90) |
| k | z069 | - | 207 m | [ảnh](anh-ngo/z069.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.125774,105.470102&heading=28&pitch=8&fov=90) |
| k | z089 | - | 84 m | [ảnh](anh-ngo/z089.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.127629,105.470165&heading=231&pitch=8&fov=90) |
| k | z083 | - | 90 m | [ảnh](anh-ngo/z083.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.127043,105.470042&heading=249&pitch=8&fov=90) |
| l | z061 | - | 320 m | [ảnh](anh-ngo/z061.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.123249,105.468567&heading=7&pitch=8&fov=90) |
| l | z072 | - | 85 m | [ảnh](anh-ngo/z072.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.124260,105.468397&heading=39&pitch=8&fov=90) |
| l | z094 | - | 96 m | [ảnh](anh-ngo/z094.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.124996,105.467328&heading=337&pitch=8&fov=90) |
| l | z090 | - | 128 m | [ảnh](anh-ngo/z090.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.122384,105.465586&heading=142&pitch=8&fov=90) |
| l | z093 | - | 302 m | [ảnh](anh-ngo/z093.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.121668,105.464802&heading=38&pitch=8&fov=90) |
| l | z103 | - | 256 m | [ảnh](anh-ngo/z103.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.126944,105.466069&heading=104&pitch=8&fov=90) |
| l | z098 | - | 31 m | [ảnh](anh-ngo/z098.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.122731,105.464578&heading=11&pitch=8&fov=90) |
| l | z097 | - | 997 m | [ảnh](anh-ngo/z097.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.127850,105.470705&heading=126&pitch=8&fov=90) |
| l | z105 | - | 26 m | [ảnh](anh-ngo/z105.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.124878,105.463971&heading=50&pitch=8&fov=90) |
| l | z099 | - | 78 m | [ảnh](anh-ngo/z099.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.128567,105.469754&heading=47&pitch=8&fov=90) |
| l | z106 | - | 119 m | [ảnh](anh-ngo/z106.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.124871,105.463709&heading=93&pitch=8&fov=90) |
| l | z107 | - | 38 m | [ảnh](anh-ngo/z107.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.127651,105.465227&heading=129&pitch=8&fov=90) |
| l | z111 | - | 712 m | [ảnh](anh-ngo/z111.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.127331,105.464297&heading=227&pitch=8&fov=90) |
| l | z110 | - | 78 m | [ảnh](anh-ngo/z110.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.125142,105.462776&heading=350&pitch=8&fov=90) |
| l | z116 | - | 74 m | [ảnh](anh-ngo/z116.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.128522,105.465382&heading=318&pitch=8&fov=90) |
| l | z117 | - | 188 m | [ảnh](anh-ngo/z117.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.128489,105.464664&heading=342&pitch=8&fov=90) |
| l | z123 | - | 145 m | [ảnh](anh-ngo/z123.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.127731,105.463778&heading=340&pitch=8&fov=90) |
| l | z125 | - | 237 m | [ảnh](anh-ngo/z125.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.127093,105.462813&heading=331&pitch=8&fov=90) |
| l | z120 | - | 58 m | [ảnh](anh-ngo/z120.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.125532,105.461674&heading=344&pitch=8&fov=90) |
| l | z121 | - | 680 m | [ảnh](anh-ngo/z121.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.124811,105.462687&heading=117&pitch=8&fov=90) |
| l | z130 | - | 137 m | [ảnh](anh-ngo/z130.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.128037,105.461939&heading=158&pitch=8&fov=90) |
| l | z113 | - | 336 m | [ảnh](anh-ngo/z113.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.131923,105.468766&heading=229&pitch=8&fov=90) |
| l | z129 | - | 59 m | [ảnh](anh-ngo/z129.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.132263,105.466838&heading=203&pitch=8&fov=90) |
| l | z126 | - | 2169 m | [ảnh](anh-ngo/z126.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.132784,105.468039&heading=231&pitch=8&fov=90) |
| l | z148 | - | 93 m | [ảnh](anh-ngo/z148.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.128468,105.458583&heading=137&pitch=8&fov=90) |
| l | z153 | - | 632 m | [ảnh](anh-ngo/z153.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.130320,105.459298&heading=218&pitch=8&fov=90) |
| m | z100 | - | 139 m | [ảnh](anh-ngo/z100.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.134070,105.480072&heading=80&pitch=8&fov=90) |
| m | z128 | - | 200 m | [ảnh](anh-ngo/z128.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.137977,105.478067&heading=66&pitch=8&fov=90) |
| m | z134 | - | 184 m | [ảnh](anh-ngo/z134.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.138242,105.476735&heading=299&pitch=8&fov=90) |
| m | z132 | - | 55 m | [ảnh](anh-ngo/z132.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.137811,105.475384&heading=111&pitch=8&fov=90) |
| m | z138 | - | 334 m | [ảnh](anh-ngo/z138.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.138053,105.475920&heading=13&pitch=8&fov=90) |
| m | z135 | - | 56 m | [ảnh](anh-ngo/z135.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.137217,105.474516&heading=9&pitch=8&fov=90) |
| m | z140 | - | 190 m | [ảnh](anh-ngo/z140.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.137874,105.473757&heading=275&pitch=8&fov=90) |
| m | z143 | - | 79 m | [ảnh](anh-ngo/z143.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.138564,105.473352&heading=221&pitch=8&fov=90) |
| m | z141 | - | 46 m | [ảnh](anh-ngo/z141.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.137718,105.472764&heading=86&pitch=8&fov=90) |
| m | z142 | - | 408 m | [ảnh](anh-ngo/z142.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.138377,105.472767&heading=189&pitch=8&fov=90) |
| m | z163 | - | 40 m | [ảnh](anh-ngo/z163.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.142348,105.476825&heading=189&pitch=8&fov=90) |
| m | z172 | - | 54 m | [ảnh](anh-ngo/z172.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.142523,105.476330&heading=19&pitch=8&fov=90) |
| m | z183 | - | 430 m | [ảnh](anh-ngo/z183.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.142946,105.475851&heading=113&pitch=8&fov=90) |
| m | z188 | - | 70 m | [ảnh](anh-ngo/z188.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.143663,105.475473&heading=110&pitch=8&fov=90) |
| m | z164 | - | 71 m | [ảnh](anh-ngo/z164.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.140072,105.471142&heading=333&pitch=8&fov=90) |
| m | z190 | - | 67 m | [ảnh](anh-ngo/z190.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.143536,105.474845&heading=44&pitch=8&fov=90) |
| m | z179 | - | 389 m | [ảnh](anh-ngo/z179.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.140713,105.472292&heading=315&pitch=8&fov=90) |
| m | z193 | - | 56 m | [ảnh](anh-ngo/z193.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.144993,105.477706&heading=138&pitch=8&fov=90) |
| m | z169 | - | 101 m | [ảnh](anh-ngo/z169.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.140027,105.470240&heading=283&pitch=8&fov=90) |
| m | z156 | - | 351 m | [ảnh](anh-ngo/z156.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.138719,105.469496&heading=69&pitch=8&fov=90) |
| m | z182 | - | 54 m | [ảnh](anh-ngo/z182.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.141452,105.471246&heading=70&pitch=8&fov=90) |
| m | z167 | - | 118 m | [ảnh](anh-ngo/z167.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.139388,105.469546&heading=148&pitch=8&fov=90) |
| m | z196 | - | 298 m | [ảnh](anh-ngo/z196.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.145268,105.476698&heading=149&pitch=8&fov=90) |
| m | z165 | - | 84 m | [ảnh](anh-ngo/z165.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.138992,105.469355&heading=165&pitch=8&fov=90) |
| m | z177 | - | 227 m | [ảnh](anh-ngo/z177.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.140620,105.470014&heading=15&pitch=8&fov=90) |
| m | z166 | - | 132 m | [ảnh](anh-ngo/z166.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.139178,105.468532&heading=12&pitch=8&fov=90) |
| n | z115 | - | 40 m | [ảnh](anh-ngo/z115.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.117275,105.457978&heading=42&pitch=8&fov=90) |
| n | z127 | - | 328 m | [ảnh](anh-ngo/z127.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.117941,105.456562&heading=113&pitch=8&fov=90) |
| n | z146 | - | 145 m | [ảnh](anh-ngo/z146.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.117598,105.453640&heading=30&pitch=8&fov=90) |
| n | z145 | - | 180 m | [ảnh](anh-ngo/z145.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.121247,105.455592&heading=336&pitch=8&fov=90) |
| n | z154 | - | 422 m | [ảnh](anh-ngo/z154.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.118451,105.452947&heading=274&pitch=8&fov=90) |
| n | z150 | - | 114 m | [ảnh](anh-ngo/z150.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.122319,105.454636&heading=309&pitch=8&fov=90) |
| n | z157 | - | 81 m | [ảnh](anh-ngo/z157.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.114831,105.451552&heading=7&pitch=8&fov=90) |
| n | z144 | - | 168 m | [ảnh](anh-ngo/z144.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.124493,105.456761&heading=74&pitch=8&fov=90) |
| n | z160 | - | 121 m | [ảnh](anh-ngo/z160.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.125051,105.455167&heading=247&pitch=8&fov=90) |
| n | z151 | - | 560 m | [ảnh](anh-ngo/z151.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.112019,105.451703&heading=192&pitch=8&fov=90) |
| n | z184 | - | 969 m | [ảnh](anh-ngo/z184.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.124424,105.452615&heading=222&pitch=8&fov=90) |
| n | z192 | - | 88 m | [ảnh](anh-ngo/z192.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.116688,105.449124&heading=51&pitch=8&fov=90) |
| n | z195 | - | 1437 m | [ảnh](anh-ngo/z195.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.120727,105.449819&heading=42&pitch=8&fov=90) |
| n | z178 | - | 235 m | [ảnh](anh-ngo/z178.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.125895,105.454164&heading=335&pitch=8&fov=90) |
| n | z158 | - | 168 m | [ảnh](anh-ngo/z158.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.126758,105.456900&heading=327&pitch=8&fov=90) |
| n | z180 | - | 141 m | [ảnh](anh-ngo/z180.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.126559,105.454470&heading=323&pitch=8&fov=90) |
| n | z152 | - | 142 m | [ảnh](anh-ngo/z152.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.127413,105.457409&heading=160&pitch=8&fov=90) |
| n | z198 | - | 497 m | [ảnh](anh-ngo/z198.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.116214,105.447053&heading=93&pitch=8&fov=90) |
| n | z173 | - | 188 m | [ảnh](anh-ngo/z173.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.127335,105.455491&heading=282&pitch=8&fov=90) |
| n | z187 | - | 223 m | [ảnh](anh-ngo/z187.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.126937,105.453820&heading=240&pitch=8&fov=90) |
| n | z159 | - | 133 m | [ảnh](anh-ngo/z159.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.129071,105.457757&heading=193&pitch=8&fov=90) |
| n | z171 | - | 1212 m | [ảnh](anh-ngo/z171.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.128000,105.457121&heading=53&pitch=8&fov=90) |
| n | z174 | - | 60 m | [ảnh](anh-ngo/z174.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.128918,105.456346&heading=84&pitch=8&fov=90) |
| n | z219 | - | 330 m | [ảnh](anh-ngo/z219.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.117052,105.445499&heading=65&pitch=8&fov=90) |
| o | z119 | - | 1962 m | [ảnh](anh-ngo/z119.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.105595,105.517066&heading=140&pitch=8&fov=90) |
| o | z124 | - | 972 m | [ảnh](anh-ngo/z124.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.097888,105.518463&heading=33&pitch=8&fov=90) |
| o | z186 | - | 610 m | [ảnh](anh-ngo/z186.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.116484,105.524801&heading=304&pitch=8&fov=90) |
| o | z176 | - | 283 m | [ảnh](anh-ngo/z176.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.116589,105.524719&heading=124&pitch=8&fov=90) |
| o | z181 | - | 323 m | [ảnh](anh-ngo/z181.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.118031,105.524232&heading=39&pitch=8&fov=90) |
| o | z209 | - | 1898 m | [ảnh](anh-ngo/z209.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.119772,105.529551&heading=150&pitch=8&fov=90) |
| o | z258 | - | 281 m | [ảnh](anh-ngo/z258.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.146096,105.515002&heading=7&pitch=8&fov=90) |
| o | z232 | - | 57 m | [ảnh](anh-ngo/z232.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.146147,105.506930&heading=36&pitch=8&fov=90) |
| o | z213 | - | 341 m | [ảnh](anh-ngo/z213.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.146675,105.500143&heading=82&pitch=8&fov=90) |
| o | z221 | - | 511 m | [ảnh](anh-ngo/z221.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.147035,105.498437&heading=172&pitch=8&fov=90) |
| o | z247 | - | 77 m | [ảnh](anh-ngo/z247.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.151126,105.495552&heading=35&pitch=8&fov=90) |
| o | z199 | - | 77 m | [ảnh](anh-ngo/z199.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.145848,105.476837&heading=193&pitch=8&fov=90) |
| o | z413 | - | 63 m | [ảnh](anh-ngo/z413.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.162021,105.520960&heading=86&pitch=8&fov=90) |
| o | z201 | - | 136 m | [ảnh](anh-ngo/z201.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.145937,105.477128&heading=310&pitch=8&fov=90) |
| o | z260 | Ngõ 348 Đường Phú Thịnh | 50 m | [ảnh](anh-ngo/z260.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.154249,105.488582&heading=200&pitch=8&fov=90) |
| o | z421 | - | 187 m | [ảnh](anh-ngo/z421.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.162543,105.523308&heading=354&pitch=8&fov=90) |
| o | z374 | - | 298 m | [ảnh](anh-ngo/z374.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.162212,105.512777&heading=177&pitch=8&fov=90) |
| o | z214 | - | 45 m | [ảnh](anh-ngo/z214.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.147244,105.477549&heading=53&pitch=8&fov=90) |
| o | z423 | - | 280 m | [ảnh](anh-ngo/z423.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.162374,105.524272&heading=84&pitch=8&fov=90) |
| o | z203 | - | 308 m | [ảnh](anh-ngo/z203.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.146412,105.476499&heading=129&pitch=8&fov=90) |
| o | z206 | - | 42 m | [ảnh](anh-ngo/z206.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.146642,105.476499&heading=43&pitch=8&fov=90) |
| o | z208 | - | 73 m | [ảnh](anh-ngo/z208.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.146814,105.476231&heading=184&pitch=8&fov=90) |
| o | z217 | Ngõ 10 Phụ Khang 2 | 48 m | [ảnh](anh-ngo/z217.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.147433,105.477011&heading=236&pitch=8&fov=90) |
| o | z149 | - | 349 m | [ảnh](anh-ngo/z149.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.137889,105.467868&heading=201&pitch=8&fov=90) |
| o | z218 | Ngõ 10 Phụ Khang 2 | 182 m | [ảnh](anh-ngo/z218.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.147819,105.476917&heading=311&pitch=8&fov=90) |
| o | z155 | - | 144 m | [ảnh](anh-ngo/z155.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.138011,105.467746&heading=12&pitch=8&fov=90) |
| p | z161 | - | 136 m | [ảnh](anh-ngo/z161.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.138075,105.467172&heading=321&pitch=8&fov=90) |
| p | z175 | - | 51 m | [ảnh](anh-ngo/z175.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.138734,105.466956&heading=53&pitch=8&fov=90) |
| p | z185 | - | 127 m | [ảnh](anh-ngo/z185.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.139363,105.467245&heading=283&pitch=8&fov=90) |
| p | z162 | - | 365 m | [ảnh](anh-ngo/z162.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.136971,105.465987&heading=238&pitch=8&fov=90) |
| p | z189 | - | 53 m | [ảnh](anh-ngo/z189.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.139949,105.467172&heading=235&pitch=8&fov=90) |
| p | z194 | - | 201 m | [ảnh](anh-ngo/z194.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.140369,105.466267&heading=109&pitch=8&fov=90) |
| p | z191 | - | 1078 m | [ảnh](anh-ngo/z191.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.142189,105.469510&heading=169&pitch=8&fov=90) |
| p | z197 | - | 289 m | [ảnh](anh-ngo/z197.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.142206,105.468388&heading=107&pitch=8&fov=90) |
| p | z168 | - | 86 m | [ảnh](anh-ngo/z168.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.132611,105.460184&heading=324&pitch=8&fov=90) |
| p | z253 | - | 151 m | [ảnh](anh-ngo/z253.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.146602,105.464234&heading=213&pitch=8&fov=90) |
| p | z170 | - | 380 m | [ảnh](anh-ngo/z170.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.131897,105.459506&heading=180&pitch=8&fov=90) |
| p | z200 | - | 134 m | [ảnh](anh-ngo/z200.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.134828,105.457641&heading=43&pitch=8&fov=90) |
| p | z231 | - | 546 m | [ảnh](anh-ngo/z231.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.146878,105.471929&heading=280&pitch=8&fov=90) |
| p | z239 | - | 160 m | [ảnh](anh-ngo/z239.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.138506,105.456216&heading=108&pitch=8&fov=90) |
| p | z251 | - | 736 m | [ảnh](anh-ngo/z251.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.140340,105.456251&heading=194&pitch=8&fov=90) |
| p | z222 | - | 2386 m | [ảnh](anh-ngo/z222.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.136196,105.456084&heading=348&pitch=8&fov=90) |
| p | z205 | - | 47 m | [ảnh](anh-ngo/z205.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.146205,105.475017&heading=87&pitch=8&fov=90) |
| p | z264 | - | 412 m | [ảnh](anh-ngo/z264.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.148171,105.463149&heading=70&pitch=8&fov=90) |
| p | z210 | - | 121 m | [ảnh](anh-ngo/z210.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.134705,105.456220&heading=221&pitch=8&fov=90) |
| p | z216 | - | 137 m | [ảnh](anh-ngo/z216.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.146772,105.474720&heading=89&pitch=8&fov=90) |
| p | z229 | - | 66 m | [ảnh](anh-ngo/z229.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.147910,105.474060&heading=178&pitch=8&fov=90) |
| p | z215 | - | 504 m | [ảnh](anh-ngo/z215.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.147011,105.475317&heading=182&pitch=8&fov=90) |
| p | z211 | - | 63 m | [ảnh](anh-ngo/z211.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.146668,105.475480&heading=63&pitch=8&fov=90) |
| p | z220 | - | 76 m | [ảnh](anh-ngo/z220.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.147278,105.474901&heading=329&pitch=8&fov=90) |
| p | z278 | - | 46 m | [ảnh](anh-ngo/z278.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.149635,105.463721&heading=80&pitch=8&fov=90) |
| p | z235 | - | 387 m | [ảnh](anh-ngo/z235.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.147858,105.474600&heading=347&pitch=8&fov=90) |
| q | z202 | - | 96 m | [ảnh](anh-ngo/z202.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.129221,105.452043&heading=141&pitch=8&fov=90) |
| q | z212 | - | 289 m | [ảnh](anh-ngo/z212.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.129929,105.452042&heading=152&pitch=8&fov=90) |
| q | z204 | - | 110 m | [ảnh](anh-ngo/z204.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.129975,105.453065&heading=272&pitch=8&fov=90) |
| q | z224 | - | 134 m | [ảnh](anh-ngo/z224.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.130172,105.451022&heading=94&pitch=8&fov=90) |
| q | z230 | - | 314 m | [ảnh](anh-ngo/z230.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.131059,105.451167&heading=327&pitch=8&fov=90) |
| q | z228 | - | 170 m | [ảnh](anh-ngo/z228.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.132842,105.452557&heading=119&pitch=8&fov=90) |
| q | z227 | - | 309 m | [ảnh](anh-ngo/z227.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.133460,105.452928&heading=102&pitch=8&fov=90) |
| q | z233 | - | 233 m | [ảnh](anh-ngo/z233.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.134195,105.452265&heading=287&pitch=8&fov=90) |
| q | z226 | - | 49 m | [ảnh](anh-ngo/z226.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.133662,105.453581&heading=7&pitch=8&fov=90) |
| q | z225 | - | 295 m | [ảnh](anh-ngo/z225.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.134766,105.454404&heading=228&pitch=8&fov=90) |
| q | z266 | - | 226 m | [ảnh](anh-ngo/z266.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.133618,105.446807&heading=43&pitch=8&fov=90) |
| q | z269 | - | 164 m | [ảnh](anh-ngo/z269.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.134132,105.446662&heading=42&pitch=8&fov=90) |
| q | z272 | - | 206 m | [ảnh](anh-ngo/z272.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.135004,105.446829&heading=314&pitch=8&fov=90) |
| q | z276 | - | 166 m | [ảnh](anh-ngo/z276.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.134456,105.446288&heading=43&pitch=8&fov=90) |
| q | z286 | - | 206 m | [ảnh](anh-ngo/z286.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.133910,105.445738&heading=132&pitch=8&fov=90) |
| q | z287 | - | 168 m | [ảnh](anh-ngo/z287.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.134773,105.445914&heading=223&pitch=8&fov=90) |
| q | z292 | - | 249 m | [ảnh](anh-ngo/z292.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.134824,105.445292&heading=223&pitch=8&fov=90) |
| q | z297 | - | 468 m | [ảnh](anh-ngo/z297.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.132795,105.443066&heading=147&pitch=8&fov=90) |
| q | z241 | - | 397 m | [ảnh](anh-ngo/z241.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.122524,105.445083&heading=12&pitch=8&fov=90) |
| q | z249 | - | 242 m | [ảnh](anh-ngo/z249.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.138080,105.453535&heading=345&pitch=8&fov=90) |
| q | z236 | - | 115 m | [ảnh](anh-ngo/z236.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.122168,105.445561&heading=275&pitch=8&fov=90) |
| q | z284 | - | 360 m | [ảnh](anh-ngo/z284.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.138754,105.448294&heading=326&pitch=8&fov=90) |
| q | z294 | - | 480 m | [ảnh](anh-ngo/z294.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.137627,105.447450&heading=144&pitch=8&fov=90) |
| q | z305 | - | 101 m | [ảnh](anh-ngo/z305.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.132673,105.442012&heading=132&pitch=8&fov=90) |
| q | z307 | - | 103 m | [ảnh](anh-ngo/z307.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.134200,105.442802&heading=33&pitch=8&fov=90) |
| q | z262 | - | 64 m | [ảnh](anh-ngo/z262.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.139761,105.452345&heading=262&pitch=8&fov=90) |
| r | z250 | - | 99 m | [ảnh](anh-ngo/z250.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.115923,105.441705&heading=145&pitch=8&fov=90) |
| r | z252 | - | 257 m | [ảnh](anh-ngo/z252.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.115352,105.441484&heading=244&pitch=8&fov=90) |
| r | z237 | - | 478 m | [ảnh](anh-ngo/z237.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.116927,105.443392&heading=317&pitch=8&fov=90) |
| r | z255 | - | 49 m | [ảnh](anh-ngo/z255.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.115307,105.440944&heading=153&pitch=8&fov=90) |
| r | z246 | - | 103 m | [ảnh](anh-ngo/z246.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.116444,105.442189&heading=133&pitch=8&fov=90) |
| r | z259 | - | 44 m | [ảnh](anh-ngo/z259.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.115049,105.440090&heading=323&pitch=8&fov=90) |
| r | z234 | - | 221 m | [ảnh](anh-ngo/z234.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.117587,105.444323&heading=55&pitch=8&fov=90) |
| r | z268 | - | 396 m | [ảnh](anh-ngo/z268.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.116661,105.439047&heading=318&pitch=8&fov=90) |
| r | z245 | - | 460 m | [ảnh](anh-ngo/z245.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.118085,105.443099&heading=45&pitch=8&fov=90) |
| r | z244 | - | 146 m | [ảnh](anh-ngo/z244.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.118885,105.443145&heading=175&pitch=8&fov=90) |
| r | z299 | - | 613 m | [ảnh](anh-ngo/z299.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.113312,105.436835&heading=103&pitch=8&fov=90) |
| r | z238 | - | 167 m | [ảnh](anh-ngo/z238.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.119049,105.444549&heading=239&pitch=8&fov=90) |
| r | z242 | - | 62 m | [ảnh](anh-ngo/z242.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.119319,105.443353&heading=83&pitch=8&fov=90) |
| r | z243 | - | 62 m | [ảnh](anh-ngo/z243.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.119582,105.443326&heading=82&pitch=8&fov=90) |
| r | z257 | - | 284 m | [ảnh](anh-ngo/z257.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.118735,105.441971&heading=120&pitch=8&fov=90) |
| r | z300 | - | 136 m | [ảnh](anh-ngo/z300.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.116794,105.437290&heading=56&pitch=8&fov=90) |
| r | z271 | - | 258 m | [ảnh](anh-ngo/z271.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.118985,105.439433&heading=255&pitch=8&fov=90) |
| r | z303 | - | 692 m | [ảnh](anh-ngo/z303.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.116408,105.436431&heading=94&pitch=8&fov=90) |
| r | z290 | - | 94 m | [ảnh](anh-ngo/z290.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.118539,105.437736&heading=101&pitch=8&fov=90) |
| r | z320 | - | 252 m | [ảnh](anh-ngo/z320.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.109450,105.434180&heading=116&pitch=8&fov=90) |
| r | z289 | - | 482 m | [ảnh](anh-ngo/z289.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.118392,105.438124&heading=16&pitch=8&fov=90) |
| r | z265 | - | 213 m | [ảnh](anh-ngo/z265.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.120383,105.440573&heading=303&pitch=8&fov=90) |
| r | z312 | - | 870 m | [ảnh](anh-ngo/z312.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.114828,105.435162&heading=272&pitch=8&fov=90) |
| r | z309 | - | 287 m | [ảnh](anh-ngo/z309.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.117618,105.435863&heading=336&pitch=8&fov=90) |
| s | z223 | Ngách 5 Ngõ 2 Phụ Khang | 60 m | [ảnh](anh-ngo/z223.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.147758,105.475786&heading=146&pitch=8&fov=90) |
| s | z240 | - | 143 m | [ảnh](anh-ngo/z240.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.149145,105.475003&heading=80&pitch=8&fov=90) |
| s | z248 | - | 66 m | [ảnh](anh-ngo/z248.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.150372,105.474530&heading=70&pitch=8&fov=90) |
| s | z256 | - | 262 m | [ảnh](anh-ngo/z256.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.150974,105.473041&heading=217&pitch=8&fov=90) |
| s | z267 | - | 1173 m | [ảnh](anh-ngo/z267.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.152457,105.471478&heading=98&pitch=8&fov=90) |
| s | z293 | - | 373 m | [ảnh](anh-ngo/z293.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.153464,105.471053&heading=337&pitch=8&fov=90) |
| s | z285 | - | 431 m | [ảnh](anh-ngo/z285.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.155501,105.479889&heading=242&pitch=8&fov=90) |
| s | z270 | - | 394 m | [ảnh](anh-ngo/z270.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.154340,105.480532&heading=60&pitch=8&fov=90) |
| s | z291 | - | 397 m | [ảnh](anh-ngo/z291.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.153001,105.468848&heading=21&pitch=8&fov=90) |
| s | z302 | - | 171 m | [ảnh](anh-ngo/z302.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.154598,105.470259&heading=94&pitch=8&fov=90) |
| s | z282 | - | 277 m | [ảnh](anh-ngo/z282.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.155620,105.481143&heading=352&pitch=8&fov=90) |
| s | z306 | - | 78 m | [ảnh](anh-ngo/z306.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.155127,105.469858&heading=110&pitch=8&fov=90) |
| s | z298 | - | 300 m | [ảnh](anh-ngo/z298.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.152166,105.465750&heading=121&pitch=8&fov=90) |
| s | z327 | - | 101 m | [ảnh](anh-ngo/z327.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.156534,105.467246&heading=190&pitch=8&fov=90) |
| s | z326 | - | 32 m | [ảnh](anh-ngo/z326.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.155792,105.465950&heading=79&pitch=8&fov=90) |
| s | z325 | - | 31 m | [ảnh](anh-ngo/z325.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.155603,105.465829&heading=106&pitch=8&fov=90) |
| s | z333 | - | 47 m | [ảnh](anh-ngo/z333.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.157712,105.467870&heading=193&pitch=8&fov=90) |
| s | z296 | - | 210 m | [ảnh](anh-ngo/z296.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.150178,105.461985&heading=55&pitch=8&fov=90) |
| s | z338 | - | 83 m | [ảnh](anh-ngo/z338.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.157596,105.466117&heading=29&pitch=8&fov=90) |
| s | z343 | - | 49 m | [ảnh](anh-ngo/z343.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.159066,105.468157&heading=324&pitch=8&fov=90) |
| s | z304 | - | 144 m | [ảnh](anh-ngo/z304.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.150984,105.461674&heading=193&pitch=8&fov=90) |
| s | z346 | - | 70 m | [ảnh](anh-ngo/z346.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.158992,105.467879&heading=352&pitch=8&fov=90) |
| s | z347 | - | 43 m | [ảnh](anh-ngo/z347.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.158820,105.466864&heading=308&pitch=8&fov=90) |
| s | z341 | - | 52 m | [ảnh](anh-ngo/z341.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.157623,105.464769&heading=19&pitch=8&fov=90) |
| s | z344 | - | 35 m | [ảnh](anh-ngo/z344.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.157970,105.464804&heading=217&pitch=8&fov=90) |
| s | z339 | - | 194 m | [ảnh](anh-ngo/z339.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.155856,105.462608&heading=295&pitch=8&fov=90) |
| t | z261 | - | 306 m | [ảnh](anh-ngo/z261.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.140228,105.452941&heading=54&pitch=8&fov=90) |
| t | z273 | - | 79 m | [ảnh](anh-ngo/z273.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.140172,105.451449&heading=52&pitch=8&fov=90) |
| t | z263 | - | 174 m | [ảnh](anh-ngo/z263.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.140809,105.453186&heading=124&pitch=8&fov=90) |
| t | z277 | - | 68 m | [ảnh](anh-ngo/z277.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.140387,105.451204&heading=49&pitch=8&fov=90) |
| t | z275 | - | 55 m | [ảnh](anh-ngo/z275.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.141120,105.452218&heading=37&pitch=8&fov=90) |
| t | z281 | - | 138 m | [ảnh](anh-ngo/z281.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.141059,105.451845&heading=123&pitch=8&fov=90) |
| t | z280 | - | 55 m | [ảnh](anh-ngo/z280.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.141302,105.451943&heading=36&pitch=8&fov=90) |
| t | z274 | - | 129 m | [ảnh](anh-ngo/z274.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.141378,105.453527&heading=293&pitch=8&fov=90) |
| t | z279 | - | 72 m | [ảnh](anh-ngo/z279.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.139952,105.450709&heading=54&pitch=8&fov=90) |
| t | z283 | - | 56 m | [ảnh](anh-ngo/z283.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.141441,105.451718&heading=35&pitch=8&fov=90) |
| t | z288 | - | 193 m | [ảnh](anh-ngo/z288.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.141442,105.451320&heading=35&pitch=8&fov=90) |
| t | z301 | - | 338 m | [ảnh](anh-ngo/z301.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.140049,105.448407&heading=342&pitch=8&fov=90) |
| t | z318 | - | 110 m | [ảnh](anh-ngo/z318.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.142720,105.447827&heading=337&pitch=8&fov=90) |
| t | z308 | - | 869 m | [ảnh](anh-ngo/z308.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.138658,105.445065&heading=229&pitch=8&fov=90) |
| t | z315 | - | 148 m | [ảnh](anh-ngo/z315.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.141207,105.446477&heading=44&pitch=8&fov=90) |
| t | z295 | - | 464 m | [ảnh](anh-ngo/z295.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.145918,105.455499&heading=318&pitch=8&fov=90) |
| t | z324 | - | 106 m | [ảnh](anh-ngo/z324.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.141053,105.445836&heading=146&pitch=8&fov=90) |
| t | z317 | - | 59 m | [ảnh](anh-ngo/z317.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.140324,105.445549&heading=63&pitch=8&fov=90) |
| t | z328 | - | 80 m | [ảnh](anh-ngo/z328.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.141491,105.445623&heading=353&pitch=8&fov=90) |
| t | z319 | - | 320 m | [ảnh](anh-ngo/z319.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.140257,105.445263&heading=19&pitch=8&fov=90) |
| t | z321 | - | 154 m | [ảnh](anh-ngo/z321.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.147396,105.451818&heading=143&pitch=8&fov=90) |
| t | z323 | - | 82 m | [ảnh](anh-ngo/z323.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.139935,105.444800&heading=74&pitch=8&fov=90) |
| t | z334 | - | 97 m | [ảnh](anh-ngo/z334.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.141832,105.444334&heading=76&pitch=8&fov=90) |
| t | z335 | - | 269 m | [ảnh](anh-ngo/z335.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.141781,105.444247&heading=37&pitch=8&fov=90) |
| t | z342 | - | 243 m | [ảnh](anh-ngo/z342.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.145023,105.445913&heading=235&pitch=8&fov=90) |
| t | z314 | - | 101 m | [ảnh](anh-ngo/z314.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.148111,105.453923&heading=82&pitch=8&fov=90) |
| u | z310 | - | 162 m | [ảnh](anh-ngo/z310.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.133318,105.441511&heading=144&pitch=8&fov=90) |
| u | z313 | - | 66 m | [ảnh](anh-ngo/z313.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.134918,105.441927&heading=331&pitch=8&fov=90) |
| u | z330 | - | 482 m | [ảnh](anh-ngo/z330.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.134259,105.441130&heading=270&pitch=8&fov=90) |
| u | z331 | - | 641 m | [ảnh](anh-ngo/z331.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.135042,105.438219&heading=140&pitch=8&fov=90) |
| u | z337 | - | 91 m | [ảnh](anh-ngo/z337.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.135571,105.439438&heading=215&pitch=8&fov=90) |
| u | z364 | - | 240 m | [ảnh](anh-ngo/z364.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.141440,105.437358&heading=357&pitch=8&fov=90) |
| u | z387 | - | 98 m | [ảnh](anh-ngo/z387.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.140709,105.435227&heading=223&pitch=8&fov=90) |
| u | z362 | - | 373 m | [ảnh](anh-ngo/z362.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.142566,105.437733&heading=133&pitch=8&fov=90) |
| u | z384 | - | 285 m | [ảnh](anh-ngo/z384.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.141880,105.435148&heading=172&pitch=8&fov=90) |
| u | z349 | - | 316 m | [ảnh](anh-ngo/z349.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.142104,105.443685&heading=330&pitch=8&fov=90) |
| u | z396 | - | 844 m | [ảnh](anh-ngo/z396.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.136992,105.431120&heading=50&pitch=8&fov=90) |
| u | z386 | - | 207 m | [ảnh](anh-ngo/z386.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.141445,105.435729&heading=21&pitch=8&fov=90) |
| u | z381 | - | 219 m | [ảnh](anh-ngo/z381.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.142650,105.436580&heading=148&pitch=8&fov=90) |
| u | z378 | - | 138 m | [ảnh](anh-ngo/z378.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.143662,105.437795&heading=19&pitch=8&fov=90) |
| u | z356 | - | 1112 m | [ảnh](anh-ngo/z356.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.141491,105.439643&heading=359&pitch=8&fov=90) |
| u | z405 | - | 194 m | [ảnh](anh-ngo/z405.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.141555,105.433539&heading=66&pitch=8&fov=90) |
| u | z380 | - | 193 m | [ảnh](anh-ngo/z380.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.130496,105.429686&heading=137&pitch=8&fov=90) |
| u | z406 | - | 87 m | [ảnh](anh-ngo/z406.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.144790,105.435823&heading=96&pitch=8&fov=90) |
| u | z403 | - | 31 m | [ảnh](anh-ngo/z403.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.145047,105.436484&heading=52&pitch=8&fov=90) |
| u | z426 | - | 199 m | [ảnh](anh-ngo/z426.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.138451,105.427923&heading=226&pitch=8&fov=90) |
| u | z430 | - | 227 m | [ảnh](anh-ngo/z430.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.137224,105.426544&heading=202&pitch=8&fov=90) |
| u | z433 | - | 1792 m | [ảnh](anh-ngo/z433.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.143842,105.425121&heading=233&pitch=8&fov=90) |
| u | z435 | - | 403 m | [ảnh](anh-ngo/z435.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.141053,105.426750&heading=186&pitch=8&fov=90) |
| u | z434 | - | 70 m | [ảnh](anh-ngo/z434.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.138305,105.426040&heading=72&pitch=8&fov=90) |
| u | z311 | - | 592 m | [ảnh](anh-ngo/z311.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.118721,105.435109&heading=69&pitch=8&fov=90) |
| u | z438 | - | 503 m | [ảnh](anh-ngo/z438.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.142143,105.426198&heading=78&pitch=8&fov=90) |
| v | z316 | - | 50 m | [ảnh](anh-ngo/z316.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.148377,105.454282&heading=270&pitch=8&fov=90) |
| v | z336 | - | 1446 m | [ảnh](anh-ngo/z336.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.148565,105.451112&heading=190&pitch=8&fov=90) |
| v | z351 | - | 264 m | [ảnh](anh-ngo/z351.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.147876,105.447950&heading=360&pitch=8&fov=90) |
| v | z354 | - | 365 m | [ảnh](anh-ngo/z354.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.155039,105.453042&heading=326&pitch=8&fov=90) |
| v | z340 | - | 1807 m | [ảnh](anh-ngo/z340.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.154237,105.458778&heading=3&pitch=8&fov=90) |
| v | z382 | - | 91 m | [ảnh](anh-ngo/z382.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.154577,105.448953&heading=42&pitch=8&fov=90) |
| v | z390 | - | 84 m | [ảnh](anh-ngo/z390.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.154537,105.448055&heading=243&pitch=8&fov=90) |
| v | z392 | - | 87 m | [ảnh](anh-ngo/z392.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.155248,105.448577&heading=51&pitch=8&fov=90) |
| v | z375 | - | 169 m | [ảnh](anh-ngo/z375.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.151213,105.445272&heading=77&pitch=8&fov=90) |
| v | z369 | - | 435 m | [ảnh](anh-ngo/z369.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.157065,105.454201&heading=201&pitch=8&fov=90) |
| v | z394 | - | 63 m | [ảnh](anh-ngo/z394.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.155024,105.447734&heading=234&pitch=8&fov=90) |
| v | z358 | - | 178 m | [ảnh](anh-ngo/z358.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.157259,105.456413&heading=335&pitch=8&fov=90) |
| v | z388 | - | 136 m | [ảnh](anh-ngo/z388.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.150815,105.443846&heading=269&pitch=8&fov=90) |
| v | z345 | - | 173 m | [ảnh](anh-ngo/z345.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.156146,105.461407&heading=96&pitch=8&fov=90) |
| v | z407 | - | 4379 m | [ảnh](anh-ngo/z407.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.150864,105.444497&heading=354&pitch=8&fov=90) |
| v | z385 | - | 132 m | [ảnh](anh-ngo/z385.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.149678,105.442600&heading=166&pitch=8&fov=90) |
| v | z399 | - | 714 m | [ảnh](anh-ngo/z399.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.159545,105.453928&heading=294&pitch=8&fov=90) |
| v | z404 | - | 147 m | [ảnh](anh-ngo/z404.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.152137,105.443066&heading=245&pitch=8&fov=90) |
| v | z348 | - | 210 m | [ảnh](anh-ngo/z348.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.157536,105.462211&heading=51&pitch=8&fov=90) |
| v | z372 | - | 281 m | [ảnh](anh-ngo/z372.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.159327,105.458319&heading=176&pitch=8&fov=90) |
| v | z400 | - | 124 m | [ảnh](anh-ngo/z400.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.160334,105.455019&heading=342&pitch=8&fov=90) |
| v | z367 | - | 76 m | [ảnh](anh-ngo/z367.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.159723,105.459048&heading=214&pitch=8&fov=90) |
| v | z418 | - | 421 m | [ảnh](anh-ngo/z418.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.154063,105.442442&heading=17&pitch=8&fov=90) |
| v | z420 | - | 474 m | [ảnh](anh-ngo/z420.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.160462,105.450597&heading=51&pitch=8&fov=90) |
| v | z391 | - | 99 m | [ảnh](anh-ngo/z391.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.160738,105.457772&heading=300&pitch=8&fov=90) |
| w | z322 | - | 226 m | [ảnh](anh-ngo/z322.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.117117,105.434354&heading=348&pitch=8&fov=90) |
| w | z355 | - | 199 m | [ảnh](anh-ngo/z355.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.116646,105.427893&heading=12&pitch=8&fov=90) |
| w | z376 | - | 33 m | [ảnh](anh-ngo/z376.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.115838,105.426149&heading=77&pitch=8&fov=90) |
| w | z332 | - | 935 m | [ảnh](anh-ngo/z332.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.108912,105.429751&heading=251&pitch=8&fov=90) |
| w | z361 | - | 767 m | [ảnh](anh-ngo/z361.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.111694,105.427219&heading=331&pitch=8&fov=90) |
| w | z383 | - | 198 m | [ảnh](anh-ngo/z383.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.121790,105.426516&heading=112&pitch=8&fov=90) |
| w | z352 | - | 232 m | [ảnh](anh-ngo/z352.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.109725,105.428854&heading=343&pitch=8&fov=90) |
| w | z365 | - | 63 m | [ảnh](anh-ngo/z365.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.111907,105.426802&heading=264&pitch=8&fov=90) |
| w | z398 | - | 39 m | [ảnh](anh-ngo/z398.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.121348,105.425318&heading=76&pitch=8&fov=90) |
| w | z353 | - | 148 m | [ảnh](anh-ngo/z353.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.110203,105.427331&heading=115&pitch=8&fov=90) |
| w | z411 | - | 760 m | [ảnh](anh-ngo/z411.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.117326,105.423070&heading=334&pitch=8&fov=90) |
| w | z419 | - | 820 m | [ảnh](anh-ngo/z419.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.122316,105.422065&heading=41&pitch=8&fov=90) |
| w | z408 | - | 467 m | [ảnh](anh-ngo/z408.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.112005,105.424011&heading=268&pitch=8&fov=90) |
| w | z416 | - | 333 m | [ảnh](anh-ngo/z416.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.113753,105.421927&heading=16&pitch=8&fov=90) |
| w | z414 | - | 122 m | [ảnh](anh-ngo/z414.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.113119,105.422304&heading=90&pitch=8&fov=90) |
| w | z417 | - | 143 m | [ảnh](anh-ngo/z417.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.112266,105.421889&heading=315&pitch=8&fov=90) |
| w | z415 | - | 1354 m | [ảnh](anh-ngo/z415.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.112312,105.421293&heading=145&pitch=8&fov=90) |
| w | z409 | - | 382 m | [ảnh](anh-ngo/z409.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.109527,105.422871&heading=80&pitch=8&fov=90) |
| w | z432 | - | 48 m | [ảnh](anh-ngo/z432.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.116287,105.418967&heading=105&pitch=8&fov=90) |
| w | z427 | - | 706 m | [ảnh](anh-ngo/z427.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.110719,105.418700&heading=236&pitch=8&fov=90) |
| w | z436 | - | 2399 m | [ảnh](anh-ngo/z436.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.113553,105.417641&heading=58&pitch=8&fov=90) |
| w | z395 | - | 57 m | [ảnh](anh-ngo/z395.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.104433,105.424105&heading=80&pitch=8&fov=90) |
| w | z429 | - | 1118 m | [ảnh](anh-ngo/z429.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.108381,105.421202&heading=253&pitch=8&fov=90) |
| w | z451 | - | 1027 m | [ảnh](anh-ngo/z451.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.119189,105.415813&heading=133&pitch=8&fov=90) |
| w | z410 | - | 345 m | [ảnh](anh-ngo/z410.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.102745,105.423492&heading=317&pitch=8&fov=90) |
| x | z350 | - | 205 m | [ảnh](anh-ngo/z350.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.099401,105.430608&heading=9&pitch=8&fov=90) |
| x | z360 | - | 784 m | [ảnh](anh-ngo/z360.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.100132,105.425180&heading=84&pitch=8&fov=90) |
| x | z422 | - | 831 m | [ảnh](anh-ngo/z422.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.101166,105.420563&heading=174&pitch=8&fov=90) |
| x | z424 | - | 320 m | [ảnh](anh-ngo/z424.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.098015,105.421377&heading=193&pitch=8&fov=90) |
| x | z425 | - | 80 m | [ảnh](anh-ngo/z425.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.103146,105.420293&heading=282&pitch=8&fov=90) |
| x | z439 | - | 206 m | [ảnh](anh-ngo/z439.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.103701,105.418195&heading=249&pitch=8&fov=90) |
| x | z446 | - | 470 m | [ảnh](anh-ngo/z446.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.102089,105.416656&heading=193&pitch=8&fov=90) |
| x | z449 | - | 1185 m | [ảnh](anh-ngo/z449.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.095448,105.413035&heading=142&pitch=8&fov=90) |
| x | z448 | - | 1052 m | [ảnh](anh-ngo/z448.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.101547,105.417000&heading=96&pitch=8&fov=90) |
| x | z462 | - | 83 m | [ảnh](anh-ngo/z462.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.102195,105.414365&heading=188&pitch=8&fov=90) |
| x | z465 | - | 707 m | [ảnh](anh-ngo/z465.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.102883,105.413886&heading=175&pitch=8&fov=90) |
| x | z463 | - | 129 m | [ảnh](anh-ngo/z463.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.105188,105.414082&heading=96&pitch=8&fov=90) |
| x | z480 | - | 657 m | [ảnh](anh-ngo/z480.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.099236,105.412758&heading=213&pitch=8&fov=90) |
| x | z455 | - | 117 m | [ảnh](anh-ngo/z455.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.109659,105.414401&heading=211&pitch=8&fov=90) |
| x | z468 | - | 48 m | [ảnh](anh-ngo/z468.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.110580,105.413545&heading=113&pitch=8&fov=90) |
| x | z460 | - | 115 m | [ảnh](anh-ngo/z460.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.112010,105.414560&heading=314&pitch=8&fov=90) |
| x | z456 | - | 180 m | [ảnh](anh-ngo/z456.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.112880,105.414936&heading=122&pitch=8&fov=90) |
| x | z457 | - | 408 m | [ảnh](anh-ngo/z457.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.114909,105.414334&heading=241&pitch=8&fov=90) |
| x | z474 | - | 188 m | [ảnh](anh-ngo/z474.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.117606,105.413444&heading=179&pitch=8&fov=90) |
| x | z458 | - | 248 m | [ảnh](anh-ngo/z458.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.120300,105.415329&heading=25&pitch=8&fov=90) |
| x | z481 | - | 129 m | [ảnh](anh-ngo/z481.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.119062,105.412952&heading=268&pitch=8&fov=90) |
| x | z479 | - | 354 m | [ảnh](anh-ngo/z479.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.121429,105.413140&heading=354&pitch=8&fov=90) |
| x | z459 | - | 197 m | [ảnh](anh-ngo/z459.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.125158,105.416202&heading=128&pitch=8&fov=90) |
| x | z482 | - | 548 m | [ảnh](anh-ngo/z482.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.123235,105.411804&heading=225&pitch=8&fov=90) |
| x | z467 | - | 504 m | [ảnh](anh-ngo/z467.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.125947,105.416693&heading=275&pitch=8&fov=90) |
| x | z461 | - | 181 m | [ảnh](anh-ngo/z461.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.127090,105.416893&heading=236&pitch=8&fov=90) |
| y | z357 | - | 311 m | [ảnh](anh-ngo/z357.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.160998,105.463037&heading=301&pitch=8&fov=90) |
| y | z377 | - | 139 m | [ảnh](anh-ngo/z377.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.161283,105.460645&heading=234&pitch=8&fov=90) |
| y | z379 | - | 31 m | [ảnh](anh-ngo/z379.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.164670,105.469346&heading=200&pitch=8&fov=90) |
| y | z359 | - | 324 m | [ảnh](anh-ngo/z359.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.164484,105.471680&heading=213&pitch=8&fov=90) |
| y | z431 | - | 240 m | [ảnh](anh-ngo/z431.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.169143,105.463349&heading=41&pitch=8&fov=90) |
| y | z441 | - | 236 m | [ảnh](anh-ngo/z441.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.171822,105.465877&heading=222&pitch=8&fov=90) |
| y | z443 | - | 2176 m | [ảnh](anh-ngo/z443.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.158567,105.439493&heading=117&pitch=8&fov=90) |
| y | z412 | - | 318 m | [ảnh](anh-ngo/z412.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.170185,105.485689&heading=292&pitch=8&fov=90) |
| y | z393 | - | 374 m | [ảnh](anh-ngo/z393.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.168014,105.489420&heading=105&pitch=8&fov=90) |
| y | z472 | - | 793 m | [ảnh](anh-ngo/z472.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.159285,105.436647&heading=324&pitch=8&fov=90) |
| y | z389 | - | 255 m | [ảnh](anh-ngo/z389.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.167673,105.490653&heading=22&pitch=8&fov=90) |
| y | z475 | - | 78 m | [ảnh](anh-ngo/z475.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.157012,105.433250&heading=74&pitch=8&fov=90) |
| y | z477 | - | 624 m | [ảnh](anh-ngo/z477.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.157372,105.432629&heading=329&pitch=8&fov=90) |
| y | z484 | - | 54 m | [ảnh](anh-ngo/z484.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.158640,105.432039&heading=69&pitch=8&fov=90) |
| y | z490 | - | 175 m | [ảnh](anh-ngo/z490.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.160601,105.431171&heading=5&pitch=8&fov=90) |
| y | z428 | - | 227 m | [ảnh](anh-ngo/z428.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.148125,105.434132&heading=83&pitch=8&fov=90) |
| y | z489 | - | 201 m | [ảnh](anh-ngo/z489.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.159450,105.431079&heading=329&pitch=8&fov=90) |
| y | z437 | - | 1660 m | [ảnh](anh-ngo/z437.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.149254,105.433614&heading=229&pitch=8&fov=90) |
| y | z363 | - | 481 m | [ảnh](anh-ngo/z363.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.165425,105.498366&heading=92&pitch=8&fov=90) |
| y | z486 | - | 43 m | [ảnh](anh-ngo/z486.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.155612,105.428371&heading=157&pitch=8&fov=90) |
| y | z487 | - | 235 m | [ảnh](anh-ngo/z487.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.155739,105.428147&heading=233&pitch=8&fov=90) |
| y | z440 | - | 175 m | [ảnh](anh-ngo/z440.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.145185,105.427889&heading=300&pitch=8&fov=90) |
| y | z442 | - | 235 m | [ảnh](anh-ngo/z442.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.144649,105.427918&heading=118&pitch=8&fov=90) |
| y | z371 | - | 84 m | [ảnh](anh-ngo/z371.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.164649,105.503385&heading=358&pitch=8&fov=90) |
| y | z445 | - | 191 m | [ảnh](anh-ngo/z445.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.144201,105.427110&heading=100&pitch=8&fov=90) |
| y | z470 | - | 227 m | [ảnh](anh-ngo/z470.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.146442,105.424883&heading=150&pitch=8&fov=90) |
| z | z368 | - | 107 m | [ảnh](anh-ngo/z368.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.163397,105.507097&heading=357&pitch=8&fov=90) |
| z | z370 | - | 48 m | [ảnh](anh-ngo/z370.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.163664,105.507587&heading=88&pitch=8&fov=90) |
| z | z373 | - | 243 m | [ảnh](anh-ngo/z373.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.164961,105.507933&heading=177&pitch=8&fov=90) |
| z | z401 | - | 156 m | [ảnh](anh-ngo/z401.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.165029,105.508463&heading=356&pitch=8&fov=90) |
| z | z402 | - | 121 m | [ảnh](anh-ngo/z402.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.165466,105.508924&heading=176&pitch=8&fov=90) |
| z | z397 | - | 329 m | [ảnh](anh-ngo/z397.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.163567,105.513571&heading=89&pitch=8&fov=90) |
| z | z469 | - | 415 m | [ảnh](anh-ngo/z469.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.144745,105.424188&heading=15&pitch=8&fov=90) |
| z | z447 | - | 56 m | [ảnh](anh-ngo/z447.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.142004,105.425076&heading=123&pitch=8&fov=90) |
| z | z452 | - | 225 m | [ảnh](anh-ngo/z452.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.142642,105.424543&heading=53&pitch=8&fov=90) |
| z | z453 | - | 323 m | [ảnh](anh-ngo/z453.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.142350,105.424244&heading=144&pitch=8&fov=90) |
| z | z476 | - | 128 m | [ảnh](anh-ngo/z476.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.144731,105.423529&heading=124&pitch=8&fov=90) |
| z | z444 | - | 146 m | [ảnh](anh-ngo/z444.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.139788,105.424537&heading=68&pitch=8&fov=90) |
| z | z450 | - | 875 m | [ảnh](anh-ngo/z450.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.140265,105.424971&heading=299&pitch=8&fov=90) |
| z | z464 | - | 184 m | [ảnh](anh-ngo/z464.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.142967,105.423300&heading=207&pitch=8&fov=90) |
| z | z471 | - | 90 m | [ảnh](anh-ngo/z471.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.143310,105.423032&heading=323&pitch=8&fov=90) |
| z | z483 | - | 421 m | [ảnh](anh-ngo/z483.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.146204,105.422294&heading=321&pitch=8&fov=90) |
| z | z466 | - | 133 m | [ảnh](anh-ngo/z466.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.130844,105.417279&heading=341&pitch=8&fov=90) |
| z | z454 | - | 1056 m | [ảnh](anh-ngo/z454.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.127792,105.418160&heading=328&pitch=8&fov=90) |
| z | z473 | - | 90 m | [ảnh](anh-ngo/z473.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.130066,105.416739&heading=244&pitch=8&fov=90) |
| z | z478 | - | 162 m | [ảnh](anh-ngo/z478.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.127391,105.414992&heading=358&pitch=8&fov=90) |
| z | z488 | - | 600 m | [ảnh](anh-ngo/z488.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.126340,105.412681&heading=304&pitch=8&fov=90) |
| z | z485 | - | 174 m | [ảnh](anh-ngo/z485.jpg) | [Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=21.124620,105.412339&heading=276&pitch=8&fov=90) |

### Ngõ không dựng mới (thiếu ảnh, hoặc đã đúng từ trước: y006, y007, z108, z147)

- y004 (đợt a) -, 154 m, 21.113008,105.489137
- y006 (đợt a) -, 161 m, 21.113609,105.487626
- y005 (đợt a) -, 32 m, 21.112924,105.490457
- y007 (đợt a) -, 25 m, 21.113508,105.490226
- y024 (đợt b) -, 335 m, 21.117532,105.493149
- y029 (đợt b) -, 123 m, 21.118617,105.491576
- y031 (đợt b) -, 338 m, 21.118953,105.491742
- y068 (đợt c) -, 43 m, 21.113902,105.471781
- y120 (đợt f) -, 627 m, 21.115738,105.468822
- y077 (đợt g) Ngõ 18 Chùa thông, 31 m, 21.121099,105.499485
- z019 (đợt h) -, 27 m, 21.112783,105.467473
- z081 (đợt j) -, 88 m, 21.132469,105.495468
- z133 (đợt j) -, 110 m, 21.137619,105.501113
- z108 (đợt n) Ngách 10 Ngõ 155 Đường Tỉnh 413, 427 m, 21.117193,105.458991
- z147 (đợt n) Ngõ 494 thôn Tam Sơn, 165 m, 21.121970,105.455238
- z207 (đợt r) -, 37 m, 21.109564,105.445896
- z254 (đợt r) -, 35 m, 21.120846,105.442916
- z366 (đợt v) -, 26 m, 21.159630,105.459176
- z329 (đợt w) -, 375 m, 21.115228,105.433266
<!-- het-bang-ngo -->
