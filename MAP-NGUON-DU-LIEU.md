# Bản đồ Sơn Tây trong game: lấy dữ liệu từ đâu

Quy tắc khi dựng: **ảnh thực tế → OpenStreetMap → đề bài**. Nguồn nào nói khác nhau thì ghi ở mục "Các chỗ nguồn mâu thuẫn". Chỗ không có nguồn thì làm khối đơn giản và ghi vào [TODO-tham-chieu.md](TODO-tham-chieu.md).

Ảnh (Google Street View, Google Maps, Bing, Wikimedia Commons, báo chí, vệ tinh Esri) **chỉ để xem và đo**. Không có ảnh hay hoa văn nào của người khác được chép vào game; mọi bề mặt trong game đều do chương trình tự vẽ. Biển hiệu cửa hàng dùng tên ngành hàng, không dùng tên cửa hàng thật.

## 1. Các lớp dữ liệu

| Lớp | Nguồn | Tệp trong dự án |
|---|---|---|
| Vị trí và cỡ nhà ở nơi OpenStreetMap chưa vẽ (khoảng 90.000 căn) | Google Open Buildings (CC BY 4.0 / ODbL), nhận từ ảnh vệ tinh, lấy từ bộ gộp Google + Microsoft + OSM của VIDA (source.coop) ngày 24/12/2026. Bộ này cho biết **chỗ** có nhà và cỡ nhà; số tầng, màu, cửa, mái là **đoán** (đánh dấu `o: 1`). So với 1.432 căn đã khảo sát bằng Street View: thấy được 95 % | `tools/real-houses.mjs` → `client/data/region/` |
| Đường, nhà, hồ ao, sông, ruộng, công viên, tên gọi | © OpenStreetMap contributors, giấy phép ODbL. Tải bằng Overpass ngày 22/12/2026: 27.153 đối tượng, cộng 302 đối tượng mặt nước ở phía nam vĩ độ 21,0934 (có hồ Đồng Mô, quan hệ 16094562, 13 đảo) | `tools/fetch-osm.js` → `client/data/region/` |
| Ranh giới phường, xã | OpenStreetMap | `client/data/wards.json` |
| Độ cao mặt đất và dáng núi phía xa | Bộ dữ liệu công khai "Terrain Tiles" trên AWS, dựng từ SRTM | `tools/fetch-dem.mjs` → `client/data/relief.json` |
| Từng ngôi nhà trên các phố đã đi xem | Xem Street View rồi ghi lại từng nhà: số tầng, màu, mái, cửa, biển | `tools/survey/pho-*.mjs`, `tools/survey/dt416-son-loc.mjs` |
| Khu 600 × 600 m quanh trường mới: 630 nhà, 38 ngõ, sân, vườn, hồ, cây, tường | Đo bằng mắt trên ảnh vệ tinh và Street View (tháng 5/2026), chỉ lấy con số | `tools/school-vicinity.json`, `client/js/schoollake.js`, `client/js/schoolshops.js` |
| Công trình dựng riêng | Mặt bằng từ OpenStreetMap, phần trên theo ảnh | `client/js/heritage/`, `client/js/citadel.js`, `client/js/landmarks.js` |
| Ngã tư Viện 105, bệnh viện, chung cư, cửa hàng quanh ngã tư, cầu trên phố Chùa Thông | Đo trên ảnh vệ tinh (sai số 1–2 m), xem bằng Street View (5/2026); đường bao nhà bệnh viện © OpenStreetMap contributors | `client/js/nt/` (số đo: `plan.js`), `tools/survey/zz-nga-tu.mjs`, `tools/survey/zz-cau.mjs` |
| Khuôn viên trường mới | Mặt bằng và phối cảnh trên biển dự án "Xây dựng trường THPT Tùng Thiện" (Street View, 5/2026), ranh giới khu đất 34.594,8 m² | `client/js/campusplan.js`, `client/js/world.js`, các tệp `campus*.js` |

| Cây, ruộng, nước, thời tiết | Ruộng, ao, sông, hàng cây lấy vị trí từ OpenStreetMap; loài cây, mùa lúa, màu nước theo ảnh và hiểu biết chung | `client/js/trees.js`, `fields.js`, `water.js`, `weather.js`, `season.js` |

Các bước tạo dữ liệu: `tools/fetch-osm.js` → `tools/bake-region.mjs` → `tools/clear-roads.mjs` → `tools/apply-survey.mjs` → `tools/fill-houses.mjs` → `tools/fix-roads.mjs` → `tools/dike.mjs`. Game chỉ đọc tệp tĩnh, không gọi Overpass khi đang chơi. Tệp tĩnh trong `client/data/region/` chia ô 300 m; tệp thô chia ô 500 m nằm ở `data/osm/`, dung lượng lớn nên không đưa lên GitHub (chạy lại `fetch-osm.js` là có).

## 2. Hệ tọa độ

Có một chỗ duy nhất đổi qua lại giữa kinh vĩ độ và tọa độ trong game: `client/js/geo.js` (`lonLatToWorld`, `worldToLonLat`, `headingToYaw`, `yawToHeading`). Trường, phố, bản đồ nhỏ, bản đồ lớn và điểm dịch chuyển đều dùng chung tệp này.

- Gốc: 21,109138 ; 105,487021 (khu đất trường mới). Tỉ lệ 1 : 1, đơn vị mét.
- Trục trong game chạy theo khu đất trường, lệch hướng Bắc 38,7°. Bản đồ lớn và bản đồ nhỏ luôn vẽ hướng Bắc thật ở phía trên.

## 3. Từng công trình

"way" và "relation" là số hiệu trên OpenStreetMap, xem tại `https://www.openstreetmap.org/way/<số>`.

### Thành cổ và quanh thành

| Công trình | OpenStreetMap | Phần trên lấy từ | Số liệu chính |
|---|---|---|---|
| Thành cổ (tường, hào) | way 921987266, hào: relation 12489732, kè: way 1193785055 | Ảnh báo chí và ảnh du khách | Tường đá ong cao 5 m, dày 3,2 m; hào rộng theo bản đồ |
| Cầu Cửa Tiền, cầu Cửa Hậu | way 1193785056, 1193785057 | Ảnh hiện nay của cầu | Mặt cầu vồng 0,75 m, vòm thép trắng, dây văng, lan can đá |
| Kỳ đài | way 1193770229 (`height=18`) | Ảnh | Bệ hai cấp 2,2 m và 4 m, tháp sáu cạnh |
| Điện Kính Thiên, cửa Vọng Cung | Tường: way 1193793723–1193793725 | Ảnh công trình dựng lại | Nền 1 m, mái chồng hai tầng |
| Hai giếng Ngọc | way 1193756254, 1193770230 | – | Theo bản đồ |
| Khu máy bay | node 11080918534, 11080918535, 11080918543, 11081071414 | Ảnh | Hai MiG-21bis và một Mi-8 |
| Nhà hát, Nhà Thiếu nhi, Nhà thi đấu | way 921987265, 947089984, 947089983 | Street View 2023 và 2026, phố Phan Chu Trinh | Mái đua nhà hát cao 17,8 m, đỉnh khoảng 23,6 m; nhà thi đấu 10,7 m |
| Trụ sở UBND phường | way 947089950 (khuôn viên), 947089951–947089956, 947089963 | Street View 2026, phố Phó Đức Chính | Cổng chính rộng 6,4 m, trụ rào cách nhau 2,55 m |
| Tòa nhà ba tầng phố Phó Đức Chính | way 1308421827, 1308421828 | Street View 2026 | Bảy gian, mái chìa ở 12,75 m |
| Tòa nhà ba tầng phố Nguyễn Thái Học | way 1308721734 | Ảnh toàn cảnh của khách, 12/2023 | Tám gian, mỗi gian 2,81 m |
| Vườn hoa, tượng đài Ngô Quyền | way 921987264, node 8559636369 | Street View 2016 và 2026, ảnh tượng, vệ tinh | Bồn nước bán kính 6,5 m, tượng cao khoảng 3,7 m |
| Ngân hàng, bưu điện phố Phạm Ngũ Lão | way 1193770226 | Street View 2026 | Tháp kính cao khoảng 31,4 m |
| Chợ Nghệ | way 921987261 | Street View 2026 và ảnh | Mặt tiền tây 25 gian, tháp khoảng 20 m |
| Nhà thờ Sơn Tây | way 947089976, khu đất way 947089977 | Street View 5/2026, ảnh | Hai tháp vuông, sân trước có hàng rào kiểu gô-tích |
| Sân vận động | way 921987263, khán đài way 1062770958, 1062770959, sân cỏ way 1062770962 | Ảnh | Mái khán đài A theo ảnh |

### Ngã tư Viện 105 (phố Tùng Thiện – Chùa Thông – Thanh Vị – QL21A)

| Công trình | Nguồn vị trí | Phần trên lấy từ | Số liệu chính |
|---|---|---|---|
| Mặt đường, làn rẽ phải, vạch kẻ, vườn tam giác | Ảnh vệ tinh, đo theo lưới mét, gốc 21,1163 ; 105,49545 | Street View 5/2026 | Lòng ngã tư rộng khoảng 45 × 45 m; làn rẽ phải dài khoảng 95 m, ngăn bằng khối bê tông |
| Đèn giao thông | Bốn vị trí do người đặt hàng vẽ trên ảnh vệ tinh | Một ảnh Street View mờ | Chu kỳ 60 giây (xanh 25, vàng 3, đỏ cả hai hướng 2), giống nhau cho mọi người chơi |
| Bệnh viện 105: nhà chính, nhà năm tầng, căng tin, cổng, tường | OpenStreetMap và ảnh vệ tinh | Ảnh tòa nhà chính và cổng trên mạng, Street View | Nhà chính 86 × 75 m, khối đế bốn tầng, tháp mười tầng |
| Chung cư Thanh Vị | Mặt bằng tòa nhà trắng có thật ở góc này (ảnh vệ tinh) | Tự thiết kế theo yêu cầu | Bảy tầng, 36 căn |
| Cầu trên phố Chùa Thông | Khảo sát phố và sông của OpenStreetMap | Lan can, gờ đỏ trắng theo Street View; độ cong theo yêu cầu | Dài 96 m, giữa cầu cao 2,9 m |

### Phố Tùng Thiện, Thanh Vị, Sơn Lộc: nâng cấp cuối tháng 12/2026

Vị trí đo trên ảnh vệ tinh theo lưới mét, gốc 21,1163 ; 105,49545. Dáng theo Street View (chủ yếu tháng 5/2026, vài ảnh người dùng 2023–2024) và ảnh do người đặt hàng gửi. Ảnh chỉ để nhìn, không dán vào game. Số đo nằm ở `client/js/nt/plan.js` và `client/js/nt/acadplan.js`.

| Công trình | Phần trên lấy từ | Số liệu chính |
|---|---|---|
| Vườn hoa tam giác ở ngã tư | Street View, yêu cầu của người đặt hàng | Bờ bó vỉa cao 0,32 m, lối vào có ba cọc chắn xe |
| Dải phân cách phố Tùng Thiện | Street View; bó vỉa đỏ trắng và đèn theo ảnh người đặt hàng gửi | Thẳng, rộng đều, mỗi chiều hai làn, lòng đường mỗi bên 8,2 m |
| Cây xăng đỏ (góc ngã tư) và cây xăng xanh (phố Tùng Thiện) | Street View từ ba phía | Mái, cột bơm, nhà bán hàng, bảng giá, lối vào và lối ra riêng; không ghi tên công ty |
| Học viện Biên phòng: tường, cổng chính, cổng phụ | Street View, ảnh cổng trên mạng | Chỉ dựng phần nhìn thấy từ ngoài đường, người chơi không vào được |
| Trạm cấp phát xăng dầu | Street View | Chỉ vào được sân trước |
| Trường THCS Trung Sơn Trầm | Street View từ ba chỗ, ảnh sân trường trên mạng | Vào sân được, không vào trong nhà |
| Phố Sơn Lộc (ngõ vào trường) | Street View, ảnh vệ tinh; độ rộng theo yêu cầu | Mở rộng còn 6,2 m, hai góc bo tròn |

### Đường Lâm và các nơi khác

| Công trình | OpenStreetMap | Phần trên lấy từ | Số liệu chính |
|---|---|---|---|
| Đình Mông Phụ | way 1193800376 (khu đất) | Ảnh, ảnh vệ tinh | Đại bái 5 gian 2 chái |
| Cổng làng Mông Phụ | Không có đường bao, đặt theo ngõ | Ảnh | Nhà một gian hai mái, tường đá ong |
| Chùa Mía | way 1089984777 (khu đất), 1089984784–1089984788 | Ảnh, ảnh vệ tinh | Tháp Cửu Phẩm Liên Hoa 13 m |
| Đình Đông Sàng | way 1089984778 (khu đất), 1089984779, 1089984780, 1307463868, 1307463869 | **Không có ảnh** | Chỉ đúng mặt bằng |
| Lăng và đền Ngô Quyền | node 5385301222, way 1307462980, 1307462981 | Ảnh | Đền rộng 18 m theo ảnh |
| Đền Và | node 4900759139, way 1308139430–1308139436, rừng way 1584781684 | Ảnh chụp từ trên cao, vệ tinh | Nghi môn 3 gian, hai gác 2 tầng 8 mái |
| Chợ Mía | way 1089984776 | – | Theo bản đồ |
| Nhà thờ Sơn Lộc | way 951420405, khu đất way 951420404 | Ảnh | Vòm khoảng 18 m, thánh giá khoảng 27,8 m, suy từ tỉ lệ trong ảnh |
| Trường Tùng Thiện cũ | way 951204774–951204778 | Street View, ảnh cổng | Theo mặt bằng |
| Bến xe Sơn Tây | way 953227382 | Street View | Theo mặt bằng |
| Cầu Vĩnh Thịnh | way 1380245978 và các đoạn dẫn | – | Theo bản đồ |
| Đê sông Hồng, đoạn Phú Thịnh – phố Lê Lợi | way 952842165, 1493369406, 1493369404 (`embankment=yes`, một phần mang tên "Đường Đê") | **Không đo được**: chiều cao, mái, dốc, cọc tiêu tự chọn theo dáng đê thường gặp | Dài 1.707 m, trong đó 1.540 m cao 3,4 m; mặt đường 7,5 m hai làn; mái cỏ rộng tới 7,4 m; sáu dốc cho các phố lên đê |

### Khuôn viên trường mới: bảng số liệu

Từ ngày 23/12/2026 khuôn viên theo **biển dự án** dựng ven ĐT 416, phía nam đầu Ngõ 183 (Street View, tháng 5/2026, điểm 21.1090994 ; 105.4885221). Mặt bằng trên biển được nắn thẳng theo ranh giới khu đất rồi đo bằng mắt, sai số khoảng 1–2 m; hình dáng, số tầng, màu và cổng theo các phối cảnh trên cùng biển. Trên biển trục trường lệch khoảng 2–3° so với cạnh phía bắc khu đất; trong game hai hướng này song song. Chiều cao mỗi tầng 3,60 m, nền tầng một cao hơn sân 0,30 m (tự chọn).

| Công trình | Dài × rộng (m) | Tầng | Dáng |
|---|---|---|---|
| Dãy A (lớp 10–11) và Dãy B (lớp 12, phòng bộ môn) | Phần thẳng 61 × 11,4; phần trước chéo 45° dài 23, đầu tròn bán kính 5,7 | 4 | Đối xứng nhau, cách nhau 41 m |
| Nhà hiệu bộ | 30 × 40, có hai ô sân trong | 4 | Mặt trước cong bán kính 27 m, cột trắng, lam đứng màu gạch, chữ đỏ trên mái |
| Khối bộ môn (thư viện, phòng thí nghiệm, tin học) | 29,6 × 15 | 4 | Chéo 45°, phía sau Dãy A |
| Nhà đa năng, tầng một là nhà ăn | 36,4 × 16 | Cao bằng 4 tầng | Chéo 45°, phía sau Dãy B |
| Nhà xe | 82 × 6,8 (hai dãy) và 62 × 6,8 | 1 | Mái xanh nhạt, dọc hàng rào phía bắc |

- Sân: sân bóng 54 × 36 tính cả đường chạy, xoay 45°; bóng rổ 28 × 15; cổng chính rộng 14 m trên trục giữa, bên trái là tường biển tên, bên phải là mái che bốt bảo vệ; cổng phụ C rộng 8,2 m ra Ngõ 183.
- Màu: tường và lan can trắng chạy liền, mái vòm tôn xanh trên các phòng, tháp thang màu gạch, lối đi màu cát.
- Biển **không** cho biết, nên tự chọn: phòng nào ở đâu và toàn bộ nội thất, sân bóng chuyền, khán đài, trạm bơm, cột cờ, bảng lưu bút, đèn sân, loài cây từng chỗ. Khoảng hình bán nguyệt sau nhà hiệu bộ được hiểu là vườn; bảng chú giải trên biển quá mờ để đọc.
- Bản vẽ khuôn viên dùng trước ngày này (khối 2–6, sảnh tròn) không còn trong game.

**Không có ảnh của trường đã xây xong.** Kiểu cổng, cửa, hành lang, đồ trong lớp, loài cây ở từng chỗ là đoán theo trường phổ thông Việt Nam thường gặp.

## 4. Phố đã xem từng nhà

| Phố | Đoạn đã xem | Ghi chú |
|---|---|---|
| ĐT 416 (Trung Sơn Trầm – Sơn Lộc) | 546 m, từ trường mới tới ngã tư Sơn Lộc | 110 nhà thêm vào, 13 nhà đoán |
| Phố Tùng Thiện | 474 m, qua trường cũ | |
| Phố Chùa Thông | 2.470 m, từ ngã tư Sơn Lộc tới vườn hoa Quốc lộ 32 | Thêm nhánh rẽ Quốc lộ 32 dài 176 m |
| Phố Thanh Vị | 488 m đầu | Còn lại chưa xem |
| Phan Chu Trinh, Phó Đức Chính, Phạm Ngũ Lão | Cả phố | |
| Nguyễn Thái Học | Cả phố | Ba đoạn ngắn ảnh mờ, nhà đoán: 0–33 m, 200–213 m, 254–261 m |
| Quang Trung | 209 m cuối, giáp thành cổ | 680 m đầu chưa xem |
| Lê Lợi | 296 m cuối, từ gần nhà thờ tới vườn hoa | 1.095 m đầu chưa xem |

Ngoài các đoạn này, nhà lấy theo OpenStreetMap. Chỗ OpenStreetMap không vẽ nhà mà hai bên đường là khu dân cư thì `tools/fill-houses.mjs` điền nhà ống kiểu thường gặp (mặt tiền 3,5–5 m, số tầng 2: 15 %, 3: 35 %, 4: 30 %, từ 5: 20 %; trên đường ở các xã và bên kia sông nhà thấp hơn, 1 tầng: 28 %, 2: 44 %, 3: 23 %, 4: 5 %). Khu quân sự để trống, chỉ có tường và cây.

Hồ Đồng Mô: mặt nước, đảo và đập lấy theo OpenStreetMap. Cây ven hồ, cỏ sậy và bãi cỏ quanh sân golf là phỏng đoán; đập vẽ phẳng. Đường và nhà ở phía nam vĩ độ 21,0934 chưa có dữ liệu.

## 4b. Khu quanh trường mới

OpenStreetMap ở đây thiếu nhiều nhà và lệch tới 9 m, nên trong ô 600 × 600 m quanh trường game dùng số đo từ ảnh vệ tinh, đối chiếu với Street View:

- **ĐT 416:** mặt đường nhựa rộng khoảng 6–6,5 m, tim đường lệch tối đa 1,7 m so với OpenStreetMap, không có vỉa hè, không có vạch kẻ. Vỉa hè trước cổng trường và ba vạch sang đường là của game. Ngoài ô này bản đồ không ghi bề rộng; game từng lấy 11 m, nay cả tuyến 6,5 m như đoạn đã đo (đoạn ngoài ô **chưa đo riêng**).
- **Ngõ 183:** đường bê tông rộng khoảng 3,6 m ở cạnh trường, vào trong hẹp còn 2,3 m.
- **Hồ cạnh trường:** đường bờ theo ảnh vệ tinh. Phần phía tây bắc phủ bèo như trong ảnh; bèo thay đổi theo mùa. Đường bờ của OpenStreetMap (way 1584781571) chạy ngang qua đường và nhà nên không dùng.
- **Đối diện cổng trường:** vườn chuối và cây, không có nhà mặt đường.
- **Trường ba tầng hình chữ U ở phía bắc Ngõ 183:** một trường khác, chưa đọc được tên, dựng khối đơn giản. Phía bắc nữa là Trường Tiểu học Trung Sơn Trầm.
- **Đất quân sự** ở phía tây và quanh bờ hồ bên kia: chỉ có cây, không vẽ nhà.
- Số tầng suy từ bóng nhà trên ảnh vệ tinh và từ Street View; nhà khuất trong ngõ có thể lệch một tầng. Loại cây là đoán theo bề rộng tán lá.
- Các cửa hàng và nhà vào được đặt vào nhà có thật; ngành hàng của một số tiệm là của game.

## 5. Nhà trong làng cổ Đường Lâm

Từ 26/12/2026, khoảng 2.770 nhà dọc các đường cửa ngõ (La Thành, Phú Thịnh, Phú Nhi, Cổng Ô, Quốc lộ 32, đường tránh, Trung Sơn Trầm) cũng được ghi theo Street View (phiếu `tools/survey/d5-*.mjs`, chỗ đoán ở mục Đợt 5 của `TODO-tham-chieu.md`).

Từ 26/12/2026, 953 nhà dọc Đường Chùa Mía, Đường Đường Lâm, bốn ngõ Mông Phụ, đường làng Cam Thịnh, đường ra cổng làng và các ngõ quanh trường học được ghi theo Street View (phiếu `tools/survey/dl-*.mjs`, chỗ đoán ở mục Đợt 4 của `TODO-tham-chieu.md`). Các ngõ còn lại chưa có ảnh; ở đó OpenStreetMap chỉ có đường bao của nhà và đường ngõ. Vì vậy:

- Nhà, ngõ: đúng vị trí trên bản đồ. Không còn nhà ống tự điền trong ngõ làng.
- Tường đá ong hai bên ngõ, cổng nhỏ có mái và cây trong sân: do chương trình đặt theo ranh nhà và ngõ. Kiểu dáng theo ảnh ngõ và nhà cổ Mông Phụ, còn vị trí từng cổng **không phải đo từ thực tế**.
- Khoảng 3,5 % số nhà lớn để kiểu hai tầng hiện đại.

## 5b. Những phần đoán, vì không có ảnh hoặc số liệu

| Chỗ | Phần đoán |
|---|---|
| Chùa Mía | Vị trí biển "Sùng Nghiêm Tự", hoa văn, tường và nhà ở ngõ bên trái, mặt ngoài các tòa phía sau, số tượng và thứ tự ban thờ (18 vị La Hán và 25 pho thay cho 287), cây trong sân |
| Đình Đông Sàng | Toàn bộ phần phía trên mặt bằng |
| Lăng và đền Ngô Quyền | Phù điêu trên bia, chạm khắc bàn thờ, hai nhà bên, bên trong, đường đi và cây; chưa có độ dốc của đồi |
| Đình Mông Phụ, cổng làng | Bên trong đình, câu đối (để trơn), chữ trên cổng (để trống) |
| Đền Và | Câu đối, dáng rồng, cửa hai gác, bên trong, nhà sau, tường bao, vị trí từng cây; chưa dựng quả đồi |
| Nhà thờ Sơn Tây | Hai bên hông, phía sau, tượng trong hốc, họa tiết cửa sổ tròn, bên trong |
| Lối xe quanh Nhà thờ Sơn Lộc | Vòng quanh nhà thờ theo OpenStreetMap (way 951420406); đoạn qua sân trước ra Ngõ 183 là của game |
| Đê sông Hồng | Chiều cao, độ dốc, cọc tiêu, bề rộng mặt đường; đoạn phía đông phố Lê Lợi và phía tây ngã ba Phú Thịnh vẫn phẳng |
| Nhà thờ Sơn Lộc | Phía sau, bên trong, dãy nhà có hành lang bên trái, các chiều cao suy từ tỉ lệ trong ảnh |
| Sân vận động | Cổng và chữ, mặt sau khán đài A, số bậc, màu ghế, khán đài B, đèn |
| Nhà hát, Nhà Thiếu nhi, Nhà thi đấu, trụ sở UBND, hai tòa nhà ba tầng, ngân hàng – bưu điện | Mặt sau, mặt bên, bên trong; số tầng của tòa ngân hàng theo ảnh xa |
| Chợ Nghệ | Bên trong, phần nhà hai đầu, chiều cao tháp |
| Bệnh viện 105 | Bên trong toàn bộ (phòng, khoa, tầng nào có gì), mặt sau và mặt bên, số tầng của tháp, mái che lối cấp cứu |
| Chung cư Thanh Vị | Toàn bộ phần trên mặt bằng: thực tế ở đó không phải chung cư, mà là một tòa nhà khoảng năm tầng |
| Cửa hàng quanh ngã tư | Nhà nào bán gì, bề rộng, màu, bên trong; tên trên biển chỉ là tên ngành hàng |
| Cầu trên phố Chùa Thông | Vòm, trụ, độ cong, đèn; tên cầu chưa rõ nên không ghi |
| Học viện Biên phòng, trạm cấp phát xăng dầu | Mọi thứ sau tường (nhà, cây, sân, màu nhà phía sau), mặt sau của trạm |
| Trường THCS Trung Sơn Trầm | Mặt sau các khối nhà, phần phía nam sân, đồ trong sân |
| Hai cây xăng | Bên trong nhà bán hàng, chữ trên bảng quảng cáo, giá xăng (20.000 đ/lít cho mọi loại) |
| Dải phân cách phố Tùng Thiện | Đèn, bó vỉa đỏ trắng: ngoài thực tế là bê tông trơn, rộng khoảng 2 m |
| Phố chưa xem | Loại gạch vỉa hè, nắp cống, biển báo, cây ở dải phân cách, đồ đạc trước nhà |
| Sông Hồng, ruộng, ao | 14 bãi cát, mép bùn, bèo và sen ở từng ao, ranh từng thửa ruộng |

## 6. Các chỗ nguồn mâu thuẫn và cách xử lý

| Chỗ | Mâu thuẫn | Game làm theo |
|---|---|---|
| Cầu Cửa Tiền | Đề bài: cầu dây văng vòm thép không có thật. Ảnh hiện nay: có | Ảnh: giữ cầu, sửa cho giống |
| Mặt đất | Đề bài: phố bám địa hình. Dữ liệu độ cao: 90 % vùng thấp hơn 34 m, cao nhất 99 m | Mặt đất vẫn phẳng; dáng núi phía xa và độ cao (F3) theo số liệu thật. Chưa đắp đồi; đê mới đắp đoạn Phú Thịnh – phố Lê Lợi |
| Chùa Mía, tam quan | Sách, báo: hai tầng tám mái. Ảnh: tầng dưới có mái trước sau, tầng trên bốn mái nhỏ | Ảnh |
| Đền Và, hồ bán nguyệt | Đề bài có, ảnh và bản đồ không thấy | Không dựng |
| Đình Mông Phụ, năm dựng | 1533 hoặc 1684 | Ghi cả hai trong bảng giới thiệu |
| Cổng làng Mông Phụ, năm dựng | Chỉ một trang du lịch ghi 1833 | Ghi rõ là theo trang du lịch |
| Đền Ngô Quyền, hướng | Một số bài viết: hướng Đông. Mặt bằng: hướng Nam – Tây Nam | OpenStreetMap |
| Đền Ngô Quyền, bề rộng | OpenStreetMap: 10,4 m. Ảnh: khoảng 18 m | Ảnh |
| Nhà thờ Sơn Tây, địa chỉ | Số 5 hoặc số 70 phố Lê Lợi | Không ghi số nhà |
| Thành cổ, cạnh thành | Khoảng 400 m hoặc chu vi khoảng 1.307 m | OpenStreetMap |
| Các phố quanh thành | OpenStreetMap lệch so với ảnh vệ tinh tới 2 m, bề rộng khác thực tế | Phan Chu Trinh rộng 9 m, Phó Đức Chính và Nguyễn Thái Học 9,5 m, Phạm Ngũ Lão 10 m, Quang Trung 8 m, Lê Lợi 9 m; dời tim đường tối đa 2 m |
| Sân trước nhà hát | Bản đồ nông hơn ảnh khoảng 8 m | Bản đồ, để không lấn đường |
| Đường cạnh trường | Đề bài và bản cũ: hai đường 12 m. Ảnh: ĐT 416 rộng khoảng 6–6,5 m, Ngõ 183 (way 737077145) rộng khoảng 3,6 m và cong | Ảnh |
| Hồ cạnh trường | OpenStreetMap (nhận dạng tự động từ vệ tinh) khác hẳn ảnh | Ảnh |
| Trường mới | Biển dự án "Xây dựng trường THPT Tùng Thiện" trên Street View (phía nam Ngõ 183, đúng khu đất trong game) khác bản vẽ dùng trước đây | Theo biển dự án, từ 23/12/2026 |
| Doanh trại | Có trên bản đồ | Không ghi tên, chỉ có tường và cây |
| Bệnh viện 105 | Trước đây để trống; người đặt hàng yêu cầu dựng | Dựng như bệnh viện nhiều khoa thông thường, không có chi tiết riêng của đơn vị |
| Cổng chính Học viện Biên phòng | Tọa độ của một ảnh người dùng lệch khoảng 100 m so với Street View và ảnh vệ tinh | Vị trí theo Street View, lùi về phía tây nam |
| Tên trường ở phố Sơn Lộc | Biển mới năm học 2026–2027: "Trường THCS Tùng Thiện – Phân hiệu Trung Sơn Trầm" | Tên cũ "Trường THCS Trung Sơn Trầm" theo yêu cầu |
| Xe điện | Vài mẫu xe trong game ngoài đời chạy điện | Mọi xe có động cơ đều dùng xăng theo yêu cầu |
| Phố Thanh Vị đoạn vào ngã tư | Ngoài đời đường lượn quanh góc vườn hoa và vỉa hè | Đường thẳng theo yêu cầu, vườn hoa thu lại khoảng 10 m ở mép này |
| Ngã ba Chùa Thông – Cầu Trì | Chưa rõ ngoài đời có đèn giao thông | Có đèn ba hướng theo yêu cầu |
| Lòng đường ở ngã tư Viện 105 | Bản đồ vẽ các đường lệch ảnh vệ tinh 4–6 m và có dải phân cách giữa ngã tư | Ảnh vệ tinh |

## 7. Trang đã đọc để lấy thông tin

Chỉ lấy dữ kiện, viết lại bằng lời của mình.

- Thành cổ: các bài của Nhân Dân, Đại Đoàn Kết, VnExpress, Pháp Luật Việt Nam, Lao Động, Báo Quốc tế, mia.vn và trang du lịch Hà Nội được nêu trong đề bài.
- Đường Lâm, đình Mông Phụ, chùa Mía: special.nhandan.vn (hồn quê Việt ở đất hai vua), nhandan.vn (kho báu tượng phật cổ ở chùa Mía), sggp.org.vn (nơi văn đôi ta về), mia.vn, baovanhoa.vn (cổng mới ở chùa Mía), thuonghieucongluan.com.vn, Wikipedia tiếng Việt và tiếng Anh.
- Đền Và, Lăng Ngô Quyền: Wikipedia tiếng Việt, mia.vn.
- Nhà thờ: gcatholic.org, Wikipedia tiếng Việt (Giáo phận Hưng Hóa, Nhà thờ chính tòa Sơn Lộc).
- Không mở được: vinpearl.com (máy chủ từ chối).
- Đình Đông Sàng: không trang nào có ảnh hoặc số liệu.

## 7b. Bản đồ phím M

Từ Đợt 7 (28/12/2026), phần kéo dài của Sông Hồng, Quốc lộ 32, 21, 2C tới mép khung và vị trí các tên Mông Phụ, Xuân Khanh, Tam Mỹ, Đập Đồng Mô (`client/js/mapedge.js`) đọc bằng mắt trên trang openstreetmap.org, sai số khoảng 50 m. © OpenStreetMap contributors.

## 8. Ghi công

© OpenStreetMap contributors – dữ liệu theo giấy phép [Open Database License](https://www.openstreetmap.org/copyright). Dòng này hiện ở màn hình bắt đầu và ở bản đồ lớn (phím M).

Độ cao: bộ dữ liệu "Terrain Tiles" (Tilezen) trên AWS Open Data, phần này dựng từ số liệu SRTM.

Từ Đợt 6 (28/12/2026), khoảng 3.480 nhà dọc Xuân Khanh, Đá Bạc, Hữu Nghị, Mỹ Trung, ĐT413, ĐT414, ĐT414B, ĐT416 và Đường Đê được ghi theo Google Street View (chỉ nhìn và đo, không chép ảnh; phiếu `tools/survey/d6-*.mjs`). Ảnh từ năm 2022 tới tháng 5/2026 tùy đoạn. Khoảng 570 nhà trong số đó là đoán, xem `TODO-tham-chieu.md`. Ngày 30/12/2026 thêm 3.585 nhà trên 78 đường nhỏ và đường không tên theo cùng cách, khoảng 950 nhà đoán; ảnh từ năm 2017 tới tháng 5/2026 tùy đoạn. 107 đường nhỏ không thấy ảnh ở các điểm đã dò nên vẫn là đoán.
