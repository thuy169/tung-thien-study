# Bảng lỗi cấu trúc và chỗ khác ảnh thật

Viết bằng `tools/bang-loi.mjs` từ danh sách sửa và hai lần quét cả bản đồ. Toạ độ (x, z) là mét trong game.

## Lỗi sửa trong mã vẽ (áp dụng cho cả bản đồ)

| Tên vật thể / vị trí (x,z) | Lỗi hoặc điểm khác ảnh thật | Cách sửa | Trạng thái |
|---|---|---|---|
| Ngõ bê tông gặp nhau, toàn bản đồ | Các ngõ cùng một độ cao, chỗ giao nhau nhấp nháy khi nhìn xa | Ba mức cao cách nhau 1 mm (`laneHeights`) | Đã sửa |
| Rãnh, bó vỉa, lề đất, ô cây, nắp cống | Nhiều lớp chỉ cách nhau 0,2–0,5 mm | Chia lại thứ tự lớp, cách nhau từ 1 mm | Đã sửa |
| Sân xi măng, sân đất, lối vào nhà | Sân và đất ở cùng độ cao (6.650 chỗ) | Mỗi loại một mức cao | Đã sửa |
| Viền sân và hè nhà cổ ở Mông Phụ, Đường Lâm | Sân nhà này nằm trùng mặt sân nhà kia | Năm mức cao, hai nhà cạnh nhau luôn khác mức | Đã sửa |
| Bãi cỏ, ruộng, hồ và sông chồng mép | Hai mảng cùng độ cao | Mỗi mảng lệch 1–1,5 mm | Đã sửa |
| Mái tôn phía sau nhà ống | Mép mái nằm trùng mặt tường sau (sân thượng cao 4,15 m, 7,95 m…) | Mái nhô ra 0,3 m như ý ban đầu | Đã sửa |
| Tường chắn mái nhà công cộng | Vẽ hai lần ở cùng một chỗ | Bỏ lần vẽ thừa | Đã sửa |
| Mái hai nhà liền nhau cùng chiều cao | Hai mái nằm chung một mặt phẳng | Mỗi nhà lệch tối đa 3–6 cm | Đã sửa |
| Hộp, biển dựng tay chạm nhau | Mặt trùng nhau | Mỗi hộp lệch 1–5 mm | Đã sửa |
| Mép nhìn gần của máy ảnh | 0,05 m ở mọi nơi làm mất độ chính xác khi nhìn xa | 0,15 m ngoài trời; 0,05 m trong phòng, sát tường, khi lái xe góc nhìn thứ nhất | Đã sửa |
| Cột hiên nhà cổ, cột mái tôn vỉa hè | Mọc trong nhà bên cạnh | Không đặt cột và không vươn mái vào nhà khác | Đã sửa |

## So với ảnh thật (E1), 1/1/2027

Nguồn: Google Street View, mở trên mạng để nhìn, không chép vào game. Máy ảnh trong game đặt đúng toạ độ và hướng của Street View, góc rộng 90°.

| Tên vật thể / vị trí | Lỗi hoặc điểm khác ảnh thật | Cách sửa | Trạng thái |
|---|---|---|---|
| ĐT416 trước trường, Sơn Lộc (số 85), phố Chùa Thông (số 449), Lê Lợi (số 209), Xuân Khanh, ngã tư Viện 105 | Khớp về bề rộng đường, dãy nhà, cây, cột, biển. Viện 105 chỉ có ảnh 9/2017 | Không cần sửa | Khớp |
| Cổng trường Tùng Thiện cũ (5/2026) | Khớp: cổng mái ngói, biển xanh, nhà ống bên trái, rào thấp, phượng | Không cần sửa | Khớp |
| Trường THPT Tùng Thiện cơ sở mới | Chưa có ảnh nào chụp trường đã xây xong | Giữ theo phối cảnh trên biển dự án | Cần ảnh |
| Khu đô thị HUD, từng căn nhà | Không có Street View bên trong | Giữ theo ảnh vệ tinh | Cần ảnh |
| Chung cư Thanh Vị | Ảnh 5/2026 là tường rào vàng kín; game là cổng chung cư cho thuê | Giữ: chủ dự án dặn không đổi chung cư thuê | Giữ nguyên |
| Ngõ z453 (-7398, 1227) | Nhà đoán 2 tầng; ảnh 5/2023 là nhà dài một tầng, tường xám, mái ngói | Đổi theo ảnh | Đã sửa |
| Ngõ z452 (-7395, 1188) | Thiếu nhà cũ tường đá ong sát ngõ (9/2023) | Dựng thêm | Đã sửa |
| Ngõ z401 (-2136, -6220) | Nhà đoán 3 tầng; ảnh 4/2026 là nhà một tầng vàng mái xanh | Đổi theo ảnh | Đã sửa |
| Ngõ z447 (-7295, 1200) | Nhà một tầng; ảnh 9/2023 là nhà hai tầng tường xám | Đổi theo ảnh | Đã sửa |
| Ngõ z370, z466, z471, z473, z485 | Khớp: tường, hồ, ruộng, tre, đường đất | Không cần sửa | Khớp |
| Ngõ z464, z476 | Khớp tường và hướng ngõ. z464: cây che nhà trong ảnh, game thấy rõ nhà hai tầng; z476: thiếu nhà mái ngói sau tường trái | Chưa sửa | Khác nhẹ |
| Ngõ z401, tường bên trái | Ảnh là tường trắng; game là tường gạch | Chưa sửa: cây che phần lớn | Khác nhẹ |
| Ngõ z402, bên trái | Ảnh là lán gạch sát ngõ; game là sân có rào và nhà hai tầng lùi sau | Chưa sửa: nhà hai tầng có thật, lán nhỏ | Khác nhẹ |
| Ngõ z469, tường bên phải | Ảnh là tường đá thấp màu nâu; game là tường gạch xám | Chưa sửa | Khác nhẹ |
| Ngõ z444, z450, z454, z478, z483, z488, z368, z373 | Đúng kiểu ngõ, tường, cây. Nhà ở z450 và z454 gần ngõ hơn trong ảnh; z483 thiếu cột điện | Giữ | Khớp phần chính |
| Ngõ đợt z ở phía tây (x khoảng -7000 đến -8500) | Đường trong game lệch 2–6 m so với chỗ Street View đứng | Chưa sửa: dời ngõ phải dời cả nhà, mà toạ độ Street View cũng có sai số vài mét | Đã ghi |

## Số nghi vấn của máy quét, trước và sau

| Loại | Trước khi sửa | Sau khi sửa | Trong đó đã có lý do | Còn phải sửa |
|---|---|---|---|---|
| Va chạm không thấy vật | 2669 | 71 | 71 | 0 |
| Dây, tấm xuyên nhà | 126 | 83 | 83 | 0 |
| Đường bị chắn | 1 | 1 | 1 | 0 |
| Khối lơ lửng | 196 | 58 | 58 | 0 |
| Nhà đè lên nhà | 156 | 0 | 0 | 0 |
| Nhà đi xuyên tường được | 215 | 3 | 3 | 0 |
| Nhà trên mặt nước | 66 | 0 | 0 | 0 |
| Hai mặt trùng nhau (nhấp nháy) | 26920 | 1788 | 1788 | 0 |
| Cột, đèn, cây xuyên nhà | 100 | 47 | 47 | 0 |

## Nghi vấn còn lại và lý do giữ nguyên

| Tên vật thể / vị trí (x,z) | Lỗi hoặc điểm khác ảnh thật | Cách sửa | Trạng thái |
|---|---|---|---|
| 642 chỗ: -9354.3, 337.7 · -8439.1, -3493.1 · -2285.9, -5974.3 · 140.9, 2032 · 78.5, 2175.1 · 22.5, -2477.5 · 95.2, -1767.1 · -5013.7, -3553.1 · -2995.2, -4072.9 · -821.9, 5831.5 · -853.9, -3309.9 · -126.3, -2690.4 … | Hai mặt trùng nhau (nhấp nháy) | Không sửa: mảng nhỏ dưới 1,6 m² | Giữ, có lý do |
| 498 chỗ: -1914.1, 65.9 · -1478.1, -322.1 · -1549.9, -318 · 142.1, -981.7 · -2921.7, 1474.3 · -3509.5, -3102 · -3509.6, -3089.6 · -4465.2, 3493.9 · -4793.6, -3042 · -4994, -3115 · -625.3, -3462.3 · 2386.5, -3053.5 … | Hai mặt trùng nhau (nhấp nháy) | Không sửa: hai mặt gần như cùng màu, mắt không phân biệt được | Giữ, có lý do |
| 430 chỗ: -9446, 834 · -5117.9, -3158 · -425.6, 1914.2 · -3666, 4293.5 · -5045.8, -3570 · -133.4, -2374.2 · -4662.1, 4590.4 · -4602.1, 4601.4 · -4594.1, 4602.4 · -3662.1, 4294.4 · -3658.1, 4294.4 · -3626.1, 4298.4 … | Hai mặt trùng nhau (nhấp nháy) | Không sửa: hai mảng nền cùng vật liệu, lệch màu nhẹ | Giữ, có lý do |
| 144 chỗ: -938.1, -3702.4 · 194, -1023.5 · -939.1, -3728.7 · 178.2, -1005.8 · 209.3, -1024.3 · 178.5, -1029.2 · 75.4, -342.2 · 187.5, -1030.7 · 213.1, -1022.7 · -418, -3757.3 · 260.5, -1166.2 · 269.7, -1212.4 … | Hai mặt trùng nhau (nhấp nháy) | Không sửa: công trình dựng tay: mặt giáp nhau ở mép tường, trần, bậc thềm; ảnh chụp không thấy nhấp nháy | Giữ, có lý do |
| 69 chỗ: -1983.9, -4074.6 · -1951.7, -4100.6 · -1960.4, -4045.4 · -1988.9, -4048.3 · -1980.7, -4106.4 · -1932.6, -4040.7 · -5378.3, 5099.5 · -845.7, -4119.3 · -257.2, -2727.9 · -342.9, -2770.6 · -173.5, -2688 · -221.4, -2723.6 … | Dây, tấm xuyên nhà | Không sửa: mặt sân thượng, mái của chính công trình đó | Giữ, có lý do |
| 66 chỗ: -1076.4, -3360.3 · 16.6, -3808.1 · -1429.9, -4421 · -1378.3, -4472.6 · -1369.8, -4482.1 · -1438.9, -4411.6 · -3822.8, 585.9 · 318, -1386.7 · -498.9, -3455.1 · 11.1, -3818.1 · 142, -1177.5 · -3752.7, 838.4 … | Va chạm không thấy vật | Không sửa: tường chung giữa hai nhà sát nhau, nằm trong nhà, dưới mái | Giữ, có lý do |
| 36 chỗ: 238.3, -1009.7 · 298.2, -3230.8 · 301.3, -3571.6 · -6114.7, 245.9 · -6114.3, 249.9 · -6113.9, 253.9 · -6113.4, 257.9 · -6825.7, 1309.7 · 309.3, -3255.2 · -6827.4, 1322.3 · -4553.4, 2542.3 · -766.4, -3894.8 … | Hai mặt trùng nhau (nhấp nháy) | Không sửa: mép hộp, hàng rào, gờ tường chạm nhau; ảnh chụp không thấy nhấp nháy | Giữ, có lý do |
| 35 chỗ: -7072.9, 3482.4 · -5107.1, 4028.9 · -5175.6, 645.9 · -4829.1, -2385.9 · -3169.6, -2846.1 · -430.2, -3653.6 · 217, -1385.3 · -5782.6, 682.4 · -5718.6, 658 · -5572.6, 634.4 · -3747.3, -1745 · -1925.6, 1718.4 … | Hai mặt trùng nhau (nhấp nháy) | Không sửa: mảng nhỏ dưới 5 m² ở chỗ hai đường hoặc hai bờ ruộng chạm nhau | Giữ, có lý do |
| 34 chỗ: -5237.2, -3295.2 · -5267.4, -3301.8 · -4810.4, -3362.3 · -4778.7, -2968.7 · -5223.1, -3071.8 · -5047.3, -3571.4 · -5097.6, -3542 · -4532.2, -2876.8 · -5155.8, -3058.7 · -4987.4, -2953.7 · -5146.1, -2960.7 · -5114.5, -3213.2 … | Cột, đèn, cây xuyên nhà | Không sửa: cột hiên, cột cổng của chính ngôi nhà đó (nhà nhiều gian, đường bao hình chữ L) | Giữ, có lý do |
| 18 chỗ: -5384.9, 5100.8 · 233.9, -767.3 · 317.2, -978.4 · -147.6, -2700.3 · -153.6, -2702.6 · -171.8, -2699.9 · -164.8, -2696.7 · 297.6, -3304.3 · 316.9, -3244.3 · -6167.5, 2697.5 · -6111.6, -2399.8 · -3897.4, -4888.4 … | Khối lơ lửng | Không sửa: tum, tháp, bảng trên mái nhà, chân nằm trong mái | Giữ, có lý do |
| 17 chỗ: -5157.3, -2834.3 · -7279.9, 861.5 · -5088.8, 6010.8 · -4667.3, 5105.4 · -7796.9, 1078 · -5729.5, 11.5 · -7006.5, 1352.5 · -5018.5, 6009.5 · -5051.3, 6017.5 · -4444.5, 5467.7 · -4448, 5480.9 · -4440.5, 5496.4 … | Khối lơ lửng | Không sửa: bụi cây, dây leo sát đất: thân vẽ bằng vật liệu khác | Giữ, có lý do |
| 13 chỗ: -5315.7, -3105 · -1422.1, 399 · -1421.9, 403 · -5313.9, -3105 · -3563.1, -2448.4 · -98.8, -513.6 · -4689.4, -3015 · -5049.5, -3400.5 · -3666.3, -2621.7 · -101.4, -511.8 · -5048.1, -3399.5 · -3411.3, -2625.6 … | Cột, đèn, cây xuyên nhà | Không sửa: trụ cổng hoặc trụ rào liền với tường nhà | Giữ, có lý do |
| 11 chỗ: 374.6, -621.2 · 3235.5, -3463.2 · -475.1, -3090.7 · 376.6, -615.7 · -3613.6, -2515.3 · 372.4, -793.5 · -1989.6, -2040.4 · -5081.1, -2446.8 · -474.8, -3096.5 · -473.3, -3085.5 · -5193.1, -3209.9 | Dây, tấm xuyên nhà | Không sửa: sàn, gờ tầng của chính công trình đó, nằm trong nhà nên không thấy | Giữ, có lý do |
| 9 chỗ: -1428.2, -4199.9 · -1199.5, 427.1 · -922.9, -4197 · -1499.5, -4860.9 · -862.8, -3600.4 · -1200.8, 5460.6 · 301, -3444.1 · -1505, -5103.5 · -1501.3, -4913.9 | Khối lơ lửng | Không sửa: vật ở mép ô, phần chân thuộc ô bên cạnh | Giữ, có lý do |
| 5 chỗ: -3896.3, -2866.7 · -699.6, -2993.2 · 276.6, 400.4 · 517.2, -5098.6 · 522.7, -5097.1 | Va chạm không thấy vật | Không sửa: khối chặn của mặt nước, để người chơi không đi xuống ao, sông | Giữ, có lý do |
| 5 chỗ: 64, -381.5 · 60.3, -393.5 · 77.8, -352.5 · -3594.3, -2521.4 · -9429, -899 | Khối lơ lửng | Không sửa: tầng trên của nhà có hành lang, đứng trên hàng cột | Giữ, có lý do |
| 4 chỗ: -1512.3, -4926.9 · -1509.3, -4923.6 · -1506.8, -4920.4 · -1504.3, -4917.1 | Khối lơ lửng | Không sửa: ô kính sảnh gắn vào mặt tòa nhà cao tầng | Giữ, có lý do |
| 3 chỗ: -4956.1, -3106.2 · -2145.7, 1707.1 · -1692.1, 1002.5 | Dây, tấm xuyên nhà | Không sửa: dây điện lướt qua góc nhà dưới 3 m² | Giữ, có lý do |
| 3 chỗ: -2945.9, -4201.5 · -2989.8, -4180 · -2693.3, -4336.9 | Khối lơ lửng | Không sửa: biển tên phố, có cột mảnh dưới 5 cm nên máy quét không thấy | Giữ, có lý do |
| 3 chỗ: -4706.7, -3278.3 · -5070.9, -3166.8 · -5059.7, -3270.4 | Nhà đi xuyên tường được | Không sửa: nhà cổ có hiên mở phía trước, không có tường ở hàng hiên | Giữ, có lý do |
| 2 chỗ: -4576.9, -3228.8 · -4572.9, -3229.3 | Khối lơ lửng | Không sửa: dây cờ buộc vào cây hai bên đường; hai đầu là lòng đường nên không dựng cột | Giữ, có lý do |
| 1 chỗ: -5171.1, -3269.8 | Đường bị chắn | Không sửa: ngõ làng cổ hẹp 2,2 m giữa hai tường nhà, người và xe máy vẫn qua được | Giữ, có lý do |
| 1 chỗ: -4361.9, 1545.5 | Hai mặt trùng nhau (nhấp nháy) | Không sửa: chỗ hai ngõ gặp nhau 8 m²; ảnh chụp không thấy nhấp nháy | Giữ, có lý do |
| 1 chỗ: -870.2, -5553.4 | Hai mặt trùng nhau (nhấp nháy) | Không sửa: bờ đất của mương nối vào bờ đất của sông, cùng vật liệu, 5 m² | Giữ, có lý do |
| 1 chỗ: -4281.4, -2757 | Hai mặt trùng nhau (nhấp nháy) | Không sửa: hai thửa ruộng chồng mép 5 m², lúa che mặt ruộng; ảnh chụp không thấy nhấp nháy | Giữ, có lý do |

Danh sách đủ từng toạ độ: `tools/kiem/quet-sau.json`.

## Đã sửa trong dữ liệu bản đồ

### Sửa tay (E6 và các chỗ thấy khi xem ảnh): 15

| Tên vật thể / vị trí (x,z) | Lỗi hoặc điểm khác ảnh thật | Cách sửa | Trạng thái |
|---|---|---|---|
| -378.9, -1286.9 | bảng vàng lơ lửng cách ruộng khoảng 1 m | xoá: không có cột, không có ảnh nào cho thấy bảng này | Đã sửa |
| -260, -1310 | ao đặt sai chỗ, hai nhà đứng trên mặt ao | bỏ nửa ao phía tây: ảnh vệ tinh là bụi cây | Đã sửa |
| -260, -1310 | ao đặt sai chỗ, hai nhà đứng trên mặt ao | vẽ lại bờ ao theo ảnh vệ tinh | Đã sửa |
| -431.7, -3572.1 | bảng treo cách tường 1 m | áp sát vào tường nhà | Đã sửa |
| -429.8, -3572.2 | bảng treo cách tường 1 m | áp sát vào tường nhà | Đã sửa |
| -7201.9, 752 | dầm cổng đỏ hụt một đầu, không tới cột | kéo dầm tới cả hai cột | Đã sửa |
| -256, -398 | mái và tấm biển của dãy ki-ốt nằm trên lòng ngõ | lùi 2,2 m vào lề, sát dãy ki-ốt | Đã sửa |
| 2648, -3075 | mái bạt đen che ngang giữa ngõ | dời 2,3 m về đúng nền đất của nó giữa hai ngõ | Đã sửa |
| 357, -783 | nhà hồng mái bằng đè 158 m² lên dãy nhà mái đỏ dựng tay | bỏ nhà hồng: ảnh vệ tinh chỉ có một dãy mái đỏ | Đã sửa |
| -870.5, -5554.1 | mương vẽ chồng lên sông Hồng, hai bờ mương nhô ra giữa sông | cắt mương ở mép sông | Đã sửa |
| -5160.2, -3635.8 | thân máy màu xanh bị vẽ thành bụi cây, nắp máy lơ lửng phía trên | đổi màu thân máy như các máy cùng dãy | Đã sửa |
| -7398, 1227 | khác ảnh: nhà đoán 2 tầng có ban công; ảnh Street View 5/2023 là nhà dài một tầng, tường xám, mái ngói | đổi theo ảnh | Đã sửa |
| -2136, -6220 | khác ảnh: nhà đoán 3 tầng; ảnh Street View 4/2026 là nhà một tầng tường vàng, mái xanh | đổi theo ảnh | Đã sửa |
| -7295, 1200 | khác ảnh: nhà một tầng; ảnh Street View 9/2023 là nhà hai tầng tường xám | đổi theo ảnh | Đã sửa |
| -7395, 1188 | khác ảnh: thiếu nhà cũ tường gạch đá ong sát ngõ (Street View 9/2023) | dựng thêm nhà một tầng mái ngói | Đã sửa |

### Nhà đè lên nhà: 384

| Tên vật thể / vị trí (x,z) | Lỗi hoặc điểm khác ảnh thật | Cách sửa | Trạng thái |
|---|---|---|---|
| -2179.9, -3970.6 | chồng 18.3 m² lên nhà bên | lùi một cạnh 5.2 m | Đã sửa |
| -4416.9, 2806.1 | chồng 12.9 m² lên nhà bên | lùi một cạnh 1.8 m | Đã sửa |
| -1521.7, -4183.3 | chồng 8.4 m² lên nhà bên | lùi một cạnh 0.6 m | Đã sửa |
| 291.4, -3430 | chồng 8.2 m² lên nhà bên | lùi một cạnh 0.8 m | Đã sửa |
| -4591.8, 2493.1 | chồng 7.8 m² lên nhà bên | lùi một cạnh 0.8 m | Đã sửa |
| 600.9, -1514.8 | chồng 7.6 m² lên nhà bên | lùi một cạnh 1.0 m | Đã sửa |
| -4810.2, 4210.1 | chồng 6.4 m² lên nhà bên | lùi một cạnh 1.4 m | Đã sửa |
| -734.1, -4302.2 | chồng 6.1 m² lên nhà bên | lùi một cạnh 0.6 m | Đã sửa |
| -1259.5, -1086 | chồng 6.1 m² lên nhà bên | lùi một cạnh 2.0 m | Đã sửa |
| -2026.5, 6250.5 | chồng 6.0 m² lên nhà bên | lùi một cạnh 0.6 m | Đã sửa |
| -2616.4, -450.7 | chồng 5.9 m² lên nhà bên | lùi một cạnh 1.4 m | Đã sửa |
| -272.1, -882.5 | chồng 5.8 m² lên nhà bên | lùi một cạnh 2.4 m | Đã sửa |
| -1116.4, -4474.9 | chồng 5.7 m² lên nhà bên | lùi một cạnh 0.8 m | Đã sửa |
| -2313.1, 744.8 | chồng 5.7 m² lên nhà bên | lùi một cạnh 2.0 m | Đã sửa |
| -4723.3, -1904.5 | chồng 5.7 m² lên nhà bên | lùi một cạnh 1.8 m | Đã sửa |
| 26.2, -419.2 | chồng 5.6 m² lên nhà bên | lùi một cạnh 1.0 m | Đã sửa |
| 1507.1, -3447.8 | chồng 5.6 m² lên nhà bên | lùi một cạnh 0.8 m | Đã sửa |
| -2774.2, -1848.9 | chồng 5.6 m² lên nhà bên | lùi một cạnh 1.2 m | Đã sửa |
| -4620.3, 2431.5 | chồng 5.6 m² lên nhà bên | lùi một cạnh 0.6 m | Đã sửa |
| -4801.6, -351.1 | chồng 5.4 m² lên nhà bên | lùi một cạnh 3.2 m | Đã sửa |
| 2535.5, -3727.4 | chồng 5.3 m² lên nhà bên | lùi một cạnh 0.8 m | Đã sửa |
| 2904, 1112 | chồng 5.1 m² lên nhà bên | lùi một cạnh 0.6 m | Đã sửa |
| -3434.1, -1761 | chồng 5.0 m² lên nhà bên | lùi một cạnh 0.6 m | Đã sửa |
| -2366, 1847.8 | chồng 4.8 m² lên nhà bên | lùi một cạnh 2.6 m | Đã sửa |
| -1697.8, 862 | chồng 4.7 m² lên nhà bên | lùi một cạnh 2.2 m | Đã sửa |
| -4177.8, 2185.6 | chồng 4.6 m² lên nhà bên | lùi một cạnh 1.2 m | Đã sửa |
| -1657.8, -272.5 | chồng 4.5 m² lên nhà bên | lùi một cạnh 0.6 m | Đã sửa |
| 2333.6, -3771 | chồng 4.5 m² lên nhà bên | lùi một cạnh 0.8 m | Đã sửa |
| -643.4, -3354.2 | chồng 4.4 m² lên nhà bên | lùi một cạnh 0.8 m | Đã sửa |
| 561.6, -4879.6 | chồng 4.4 m² lên nhà bên | lùi một cạnh 1.4 m | Đã sửa |
| -1037, -3940.7 | chồng 4.3 m² lên nhà bên | lùi một cạnh 1.4 m | Đã sửa |
| -192.3, -4116 | chồng 4.2 m² lên nhà bên | lùi một cạnh 1.2 m | Đã sửa |
| -2146.3, 1603.9 | chồng 4.2 m² lên nhà bên | lùi một cạnh 1.6 m | Đã sửa |
| -6843.3, 929.5 | chồng 4.2 m² lên nhà bên | lùi một cạnh 0.6 m | Đã sửa |
| -3319.1, 2647.1 | chồng 4.1 m² lên nhà bên | lùi một cạnh 1.6 m | Đã sửa |
| -4718.4, -2888.8 | chồng 4.1 m² lên nhà bên | lùi một cạnh 1.4 m | Đã sửa |
| -4433.1, 473.6 | chồng 4.1 m² lên nhà bên | lùi một cạnh 0.8 m | Đã sửa |
| -1827.3, 990.7 | chồng 4.1 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -4396.3, 3829 | chồng 4.1 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -5612.7, 5224.4 | chồng 4.0 m² lên nhà bên | lùi một cạnh 0.8 m | Đã sửa |
| -518, -3486.6 | chồng 3.9 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -9367.3, 318.2 | chồng 3.8 m² lên nhà bên | lùi một cạnh 0.6 m | Đã sửa |
| -290.3, 781.4 | chồng 3.8 m² lên nhà bên | lùi một cạnh 0.6 m | Đã sửa |
| -1498.7, 653.9 | chồng 3.8 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -2464.4, -529.1 | chồng 3.8 m² lên nhà bên | lùi một cạnh 0.6 m | Đã sửa |
| -3205.9, 2567.3 | chồng 3.8 m² lên nhà bên | lùi một cạnh 1.2 m | Đã sửa |
| -4610.8, -3182.7 | chồng 3.8 m² lên nhà bên | lùi một cạnh 1.2 m | Đã sửa |
| -708.8, -4344.2 | chồng 3.7 m² lên nhà bên | lùi một cạnh 0.6 m | Đã sửa |
| -938.5, 104.6 | chồng 3.7 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -109.3, 2833.5 | chồng 3.7 m² lên nhà bên | lùi một cạnh 1.0 m | Đã sửa |
| -4679.4, 2662.2 | chồng 3.7 m² lên nhà bên | lùi một cạnh 0.6 m | Đã sửa |
| -1989.7, 942.5 | chồng 3.6 m² lên nhà bên | lùi một cạnh 1.2 m | Đã sửa |
| -2903.3, 2325.4 | chồng 3.6 m² lên nhà bên | lùi một cạnh 0.6 m | Đã sửa |
| -522.1, -3213.6 | chồng 3.5 m² lên nhà bên | lùi một cạnh 1.4 m | Đã sửa |
| -1810.8, 347.3 | chồng 3.5 m² lên nhà bên | lùi một cạnh 1.2 m | Đã sửa |
| -4994.7, -2663.9 | chồng 3.5 m² lên nhà bên | lùi một cạnh 2.6 m | Đã sửa |
| 2181.3, -3769.3 | chồng 3.5 m² lên nhà bên | lùi một cạnh 2.0 m | Đã sửa |
| -1849.8, -3861.4 | chồng 3.4 m² lên nhà bên | lùi một cạnh 1.0 m | Đã sửa |
| -4569.9, 2665.2 | chồng 3.4 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -7024.1, -3322.1 | chồng 3.4 m² lên nhà bên | lùi một cạnh 0.6 m | Đã sửa |
| 2008, -3333.2 | chồng 3.4 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -2439.9, 1929.2 | chồng 3.4 m² lên nhà bên | lùi một cạnh 0.8 m | Đã sửa |
| -6040.7, 1495.2 | chồng 3.4 m² lên nhà bên | lùi một cạnh 0.6 m | Đã sửa |
| -8352.4, -3514.6 | chồng 3.4 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| 568.9, -574.1 | chồng 3.4 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -383.3, -2498.4 | chồng 3.3 m² lên nhà bên | lùi một cạnh 1.0 m | Đã sửa |
| -1089.8, 269.3 | chồng 3.3 m² lên nhà bên | lùi một cạnh 1.0 m | Đã sửa |
| 143.8, -1810 | chồng 3.3 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -719.1, -298.3 | chồng 3.2 m² lên nhà bên | lùi một cạnh 2.8 m | Đã sửa |
| -596.1, -1481.4 | chồng 3.2 m² lên nhà bên | lùi một cạnh 1.2 m | Đã sửa |
| -102.6, -4002.2 | chồng 3.1 m² lên nhà bên | lùi một cạnh 0.6 m | Đã sửa |
| -4649.7, -580.6 | chồng 3.1 m² lên nhà bên | lùi một cạnh 1.0 m | Đã sửa |
| -5051.3, -2872.4 | chồng 3.1 m² lên nhà bên | lùi một cạnh 0.8 m | Đã sửa |
| -4359.1, 2255.8 | chồng 3.1 m² lên nhà bên | lùi một cạnh 1.2 m | Đã sửa |
| -3893, 248.3 | chồng 3.0 m² lên nhà bên | lùi một cạnh 1.2 m | Đã sửa |
| -4189.3, 2297.7 | chồng 3.0 m² lên nhà bên | lùi một cạnh 1.2 m | Đã sửa |
| 289.6, -3616.5 | chồng 3.0 m² lên nhà bên | lùi một cạnh 1.2 m | Đã sửa |
| 1237, -6123.9 | chồng 3.0 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -1015.9, 150.7 | chồng 2.9 m² lên nhà bên | lùi một cạnh 1.0 m | Đã sửa |
| -406.9, 4197.6 | chồng 2.9 m² lên nhà bên | lùi một cạnh 0.6 m | Đã sửa |
| -3114.4, -3877.9 | chồng 2.9 m² lên nhà bên | lùi một cạnh 1.2 m | Đã sửa |
| -2225.8, 992.1 | chồng 2.9 m² lên nhà bên | lùi một cạnh 1.0 m | Đã sửa |
| -5192.4, -3684.8 | chồng 2.9 m² lên nhà bên | lùi một cạnh 1.0 m | Đã sửa |
| -5826.4, 5246.4 | chồng 2.9 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -41.1, -565.1 | chồng 2.9 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -2978.8, 2397.5 | chồng 2.9 m² lên nhà bên | lùi một cạnh 0.8 m | Đã sửa |
| -8267.6, -3451.9 | chồng 2.9 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -529, -4177.9 | chồng 2.8 m² lên nhà bên | lùi một cạnh 1.4 m | Đã sửa |
| -1447.8, -4781.9 | chồng 2.8 m² lên nhà bên | lùi một cạnh 0.6 m | Đã sửa |
| -1998.9, 942.1 | chồng 2.8 m² lên nhà bên | lùi một cạnh 2.2 m | Đã sửa |
| -4624.5, -3219.7 | chồng 2.8 m² lên nhà bên | lùi một cạnh 0.8 m | Đã sửa |
| -3074.4, -3963.3 | chồng 2.8 m² lên nhà bên | lùi một cạnh 0.8 m | Đã sửa |
| -9414.3, 702.2 | chồng 2.8 m² lên nhà bên | lùi một cạnh 1.4 m | Đã sửa |
| 1214.6, -5783.4 | chồng 2.8 m² lên nhà bên | lùi một cạnh 1.0 m | Đã sửa |
| -1252.8, 484.2 | chồng 2.7 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -163.4, 3011.4 | chồng 2.7 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -5152.5, -2520.3 | chồng 2.7 m² lên nhà bên | lùi một cạnh 1.0 m | Đã sửa |
| -7230.3, 1113.5 | chồng 2.7 m² lên nhà bên | lùi một cạnh 0.6 m | Đã sửa |
| -1058.6, -3702.2 | chồng 2.6 m² lên nhà bên | lùi một cạnh 1.2 m | Đã sửa |
| -183.8, 3312.8 | chồng 2.6 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -2957, -1586.1 | chồng 2.6 m² lên nhà bên | lùi một cạnh 0.6 m | Đã sửa |
| -3698.8, -1652.2 | chồng 2.6 m² lên nhà bên | lùi một cạnh 0.8 m | Đã sửa |
| -4872.8, -1846.8 | chồng 2.6 m² lên nhà bên | lùi một cạnh 1.0 m | Đã sửa |
| -5289.8, -3048.6 | chồng 2.6 m² lên nhà bên | lùi một cạnh 0.8 m | Đã sửa |
| 197.2, -1533.8 | chồng 2.6 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -5038.7, -3623.5 | chồng 2.6 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -5171.1, -3677 | chồng 2.6 m² lên nhà bên | lùi một cạnh 1.4 m | Đã sửa |
| -4339.9, 556.5 | chồng 2.6 m² lên nhà bên | lùi một cạnh 1.0 m | Đã sửa |
| -4674.1, 2664.2 | chồng 2.6 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| -1755.2, -1671.7 | chồng 2.5 m² lên nhà bên | lùi một cạnh 0.6 m | Đã sửa |
| -1551.7, -3979.3 | chồng 2.5 m² lên nhà bên | lùi một cạnh 0.6 m | Đã sửa |
| -1404.6, 590 | chồng 2.5 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -3283.9, -3782.4 | chồng 2.5 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -9491.8, 1025.3 | chồng 2.5 m² lên nhà bên | lùi một cạnh 0.6 m | Đã sửa |
| -81.9, -4523.8 | chồng 2.4 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| -1992.6, -3925.7 | chồng 2.4 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -5185.8, -2488.3 | chồng 2.4 m² lên nhà bên | lùi một cạnh 1.0 m | Đã sửa |
| -3770.5, 438.7 | chồng 2.4 m² lên nhà bên | lùi một cạnh 2.6 m | Đã sửa |
| -4255.5, 2571.8 | chồng 2.4 m² lên nhà bên | lùi một cạnh 0.8 m | Đã sửa |
| -4106.8, 2195.7 | chồng 2.4 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| -2393.9, -351 | chồng 2.4 m² lên nhà bên | lùi một cạnh 1.2 m | Đã sửa |
| -1596.4, -279.8 | chồng 2.3 m² lên nhà bên | lùi một cạnh 0.8 m | Đã sửa |
| -893.2, -2624.7 | chồng 2.3 m² lên nhà bên | lùi một cạnh 0.8 m | Đã sửa |
| -989.9, -4058.5 | chồng 2.3 m² lên nhà bên | lùi một cạnh 0.8 m | Đã sửa |
| -319.3, -3718.7 | chồng 2.3 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -297.6, 759.2 | chồng 2.3 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| -3386.9, -1716 | chồng 2.3 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -3867, 510 | chồng 2.3 m² lên nhà bên | lùi một cạnh 1.4 m | Đã sửa |
| -7178.4, 1352.2 | chồng 2.3 m² lên nhà bên | lùi một cạnh 1.0 m | Đã sửa |
| -6243.8, 490.6 | chồng 2.3 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| 192.4, -1801.4 | chồng 2.3 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| 138.9, 1863 | chồng 2.3 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| -193.9, -258.8 | chồng 2.3 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -532.6, 2015.5 | chồng 2.3 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| -3388.5, -2259.7 | chồng 2.3 m² lên nhà bên | lùi một cạnh 1.4 m | Đã sửa |
| -3102.3, 1243.1 | chồng 2.3 m² lên nhà bên | lùi một cạnh 0.6 m | Đã sửa |
| 631.9, -895 | chồng 2.3 m² lên nhà bên | lùi một cạnh 0.8 m | Đã sửa |
| -702.3, -258.5 | chồng 2.2 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -116, 2832.4 | chồng 2.2 m² lên nhà bên | lùi một cạnh 0.8 m | Đã sửa |
| -2607.3, -457.6 | chồng 2.2 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -3065.4, -5524.4 | chồng 2.2 m² lên nhà bên | lùi một cạnh 1.0 m | Đã sửa |
| -4658.2, -3587.8 | chồng 2.2 m² lên nhà bên | lùi một cạnh 1.4 m | Đã sửa |
| -8340.4, -3513.6 | chồng 2.2 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -1233.7, -2061.4 | chồng 2.1 m² lên nhà bên | lùi một cạnh 1.6 m | Đã sửa |
| -981.9, -4308.3 | chồng 2.1 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -3601.8, -1211.3 | chồng 2.1 m² lên nhà bên | lùi một cạnh 0.8 m | Đã sửa |
| -7194.4, -3349.5 | chồng 2.1 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -7317.1, -1151.9 | chồng 2.1 m² lên nhà bên | lùi một cạnh 0.6 m | Đã sửa |
| -171.2, -2371 | chồng 2.1 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -1546.1, -1947.5 | chồng 2.1 m² lên nhà bên | lùi một cạnh 0.8 m | Đã sửa |
| -298.5, 786.4 | chồng 2.1 m² lên nhà bên | lùi một cạnh 0.6 m | Đã sửa |
| -3599.2, -1204.2 | chồng 2.1 m² lên nhà bên | lùi một cạnh 0.8 m | Đã sửa |
| -3796.2, -2519.6 | chồng 2.1 m² lên nhà bên | lùi một cạnh 0.8 m | Đã sửa |
| -5191.6, -3212.1 | chồng 2.1 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -4713.3, -3601 | chồng 2.1 m² lên nhà bên | lùi một cạnh 0.6 m | Đã sửa |
| 1168.3, -5607.4 | chồng 2.1 m² lên nhà bên | lùi một cạnh 1.0 m | Đã sửa |
| -632, 1996.4 | chồng 2.0 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| -2573.8, -446.6 | chồng 2.0 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -2293.6, -4309.2 | chồng 2.0 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -3242.9, -3875.9 | chồng 2.0 m² lên nhà bên | lùi một cạnh 1.0 m | Đã sửa |
| -1835.3, -3858.9 | chồng 2.0 m² lên nhà bên | lùi một cạnh 1.2 m | Đã sửa |
| -5033.6, -2941.6 | chồng 2.0 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -6809.5, 5038.4 | chồng 2.0 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -7929.2, -652 | chồng 2.0 m² lên nhà bên | lùi một cạnh 0.8 m | Đã sửa |
| 114.8, -1781.1 | chồng 2.0 m² lên nhà bên | lùi một cạnh 0.6 m | Đã sửa |
| 3067.8, 1225.8 | chồng 2.0 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -1032, -2582.1 | chồng 1.9 m² lên nhà bên | lùi một cạnh 1.0 m | Đã sửa |
| -1239, -4168.6 | chồng 1.9 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -1336.7, 540.9 | chồng 1.9 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -1587.1, 604.8 | chồng 1.9 m² lên nhà bên | lùi một cạnh 1.4 m | Đã sửa |
| -1956.3, -4256.7 | chồng 1.9 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| -3468.5, -3727.9 | chồng 1.9 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -2724.5, -3977.4 | chồng 1.9 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -3586.5, 1819 | chồng 1.9 m² lên nhà bên | lùi một cạnh 0.6 m | Đã sửa |
| 2657.7, 933.6 | chồng 1.9 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| -419.4, -4219.8 | chồng 1.9 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -1014.5, -3901.5 | chồng 1.9 m² lên nhà bên | lùi một cạnh 0.8 m | Đã sửa |
| -82.4, 2530.6 | chồng 1.9 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| -1854.4, -3862.1 | chồng 1.9 m² lên nhà bên | lùi một cạnh 1.0 m | Đã sửa |
| -3410.3, 1003.8 | chồng 1.9 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -1239.2, -2256.6 | chồng 1.8 m² lên nhà bên | lùi một cạnh 1.6 m | Đã sửa |
| -3157.7, -3868.7 | chồng 1.8 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -1957.6, -3872.7 | chồng 1.8 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| -2105.4, 453.3 | chồng 1.8 m² lên nhà bên | lùi một cạnh 0.6 m | Đã sửa |
| -3741.6, 1993.1 | chồng 1.8 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -6522.4, 398.1 | chồng 1.8 m² lên nhà bên | lùi một cạnh 1.2 m | Đã sửa |
| -6099.3, 283.9 | chồng 1.8 m² lên nhà bên | lùi một cạnh 1.0 m | Đã sửa |
| 318.7, -3538.7 | chồng 1.8 m² lên nhà bên | lùi một cạnh 0.8 m | Đã sửa |
| 1357.4, -6029.8 | chồng 1.8 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| 3493.3, -3407.4 | chồng 1.8 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -1618.1, -82.3 | chồng 1.8 m² lên nhà bên | lùi một cạnh 0.6 m | Đã sửa |
| -1055.4, -3868 | chồng 1.8 m² lên nhà bên | lùi một cạnh 0.8 m | Đã sửa |
| -3402.6, -1736.6 | chồng 1.8 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| -5173.4, -3194.1 | chồng 1.8 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| 135.6, -1820.7 | chồng 1.8 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| 3444.4, -3402.6 | chồng 1.8 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| 2058.6, -3784.8 | chồng 1.8 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -887.8, 20.7 | chồng 1.7 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| -35.3, -2474.1 | chồng 1.7 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| -1132.5, -1938.2 | chồng 1.7 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -959.5, -4402.3 | chồng 1.7 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| -1038.2, -4432.8 | chồng 1.7 m² lên nhà bên | lùi một cạnh 1.0 m | Đã sửa |
| -1827.1, -3857.7 | chồng 1.7 m² lên nhà bên | lùi một cạnh 1.2 m | Đã sửa |
| -3429.4, -1734.6 | chồng 1.7 m² lên nhà bên | lùi một cạnh 0.8 m | Đã sửa |
| -1861, -3904.9 | chồng 1.7 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| -2090.4, 692 | chồng 1.7 m² lên nhà bên | lùi một cạnh 0.6 m | Đã sửa |
| -2147.5, 175.2 | chồng 1.7 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -3213.8, 2705.9 | chồng 1.7 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| -5072.4, -3325.2 | chồng 1.7 m² lên nhà bên | lùi một cạnh 0.6 m | Đã sửa |
| -6101, -1359 | chồng 1.7 m² lên nhà bên | lùi một cạnh 0.8 m | Đã sửa |
| -7058.4, -3333.2 | chồng 1.7 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| -5418.6, -2903.1 | chồng 1.7 m² lên nhà bên | lùi một cạnh 0.6 m | Đã sửa |
| 64.3, -2630.9 | chồng 1.7 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| 260.2, -1884.9 | chồng 1.7 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| -115.3, -430.8 | chồng 1.6 m² lên nhà bên | lùi một cạnh 0.6 m | Đã sửa |
| -147.9, 1471 | chồng 1.6 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| -3168.1, -1554.8 | chồng 1.6 m² lên nhà bên | lùi một cạnh 0.6 m | Đã sửa |
| -1885.8, -3859 | chồng 1.6 m² lên nhà bên | lùi một cạnh 0.6 m | Đã sửa |
| -5327.4, -3013.6 | chồng 1.6 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -3751.3, 765.1 | chồng 1.6 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -4345.6, 2626.7 | chồng 1.6 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| 1647.4, -3390.7 | chồng 1.6 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| 963.4, -3463.2 | chồng 1.6 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| -343.5, -406.2 | chồng 1.6 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| -61.7, -3623 | chồng 1.6 m² lên nhà bên | lùi một cạnh 0.6 m | Đã sửa |
| -2120.9, -711.5 | chồng 1.6 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| -3621.8, -2568.1 | chồng 1.6 m² lên nhà bên | lùi một cạnh 1.0 m | Đã sửa |
| -2336, -4338 | chồng 1.6 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| -3545.8, -3666.7 | chồng 1.6 m² lên nhà bên | lùi một cạnh 1.0 m | Đã sửa |
| -5285.4, -3039.4 | chồng 1.6 m² lên nhà bên | lùi một cạnh 0.6 m | Đã sửa |
| -5147.9, -3198 | chồng 1.6 m² lên nhà bên | lùi một cạnh 1.0 m | Đã sửa |
| -4643.3, -3445 | chồng 1.6 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -4530.8, 544.9 | chồng 1.6 m² lên nhà bên | lùi một cạnh 1.6 m | Đã sửa |
| -4165.3, 3553.2 | chồng 1.6 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| -5736.6, 5252.4 | chồng 1.6 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -5604.4, 3903.1 | chồng 1.6 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| -8029.3, -697.8 | chồng 1.6 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| 187.8, -366.1 | chồng 1.6 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| 2421, -3045.3 | chồng 1.6 m² lên nhà bên | lùi một cạnh 0.6 m | Đã sửa |
| 2163.1, 690.1 | chồng 1.6 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -188.9, -232.4 | chồng 1.5 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -2235.6, -4000.2 | chồng 1.5 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -1939.1, 995.5 | chồng 1.5 m² lên nhà bên | lùi một cạnh 0.8 m | Đã sửa |
| -3453, 2806 | chồng 1.5 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -5064.4, -3335.7 | chồng 1.5 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -4215.4, 2364.5 | chồng 1.5 m² lên nhà bên | lùi một cạnh 0.6 m | Đã sửa |
| -7547.3, -3388.9 | chồng 1.5 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -163.3, -374 | chồng 1.4 m² lên nhà bên | lùi một cạnh 1.0 m | Đã sửa |
| -532.5, 2011 | chồng 1.4 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| -5112.9, -3285.9 | chồng 1.4 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -5178.8, -3192.1 | chồng 1.4 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -5263.8, -2505 | chồng 1.4 m² lên nhà bên | lùi một cạnh 0.6 m | Đã sửa |
| -8008.2, 604.7 | chồng 1.4 m² lên nhà bên | lùi một cạnh 1.2 m | Đã sửa |
| 57.5, -3578.5 | chồng 1.4 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| 561.3, -4880.2 | chồng 1.4 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| 2441.9, -3046.7 | chồng 1.4 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| -58.3, -386.2 | chồng 1.4 m² lên nhà bên | lùi một cạnh 0.6 m | Đã sửa |
| -1612.9, -4666.1 | chồng 1.4 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| -3262.1, -3865.6 | chồng 1.4 m² lên nhà bên | lùi một cạnh 0.6 m | Đã sửa |
| -1976.1, -3736.1 | chồng 1.4 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| -2086.4, 774.4 | chồng 1.4 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -5106.3, -3018.6 | chồng 1.4 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -5226, -3171.1 | chồng 1.4 m² lên nhà bên | lùi một cạnh 0.6 m | Đã sửa |
| -4963.5, -2654.6 | chồng 1.4 m² lên nhà bên | lùi một cạnh 0.6 m | Đã sửa |
| -4696.3, 2652.2 | chồng 1.4 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| -4677.7, 2638.5 | chồng 1.4 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -6448.1, 5083.4 | chồng 1.4 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| -9374.3, 696.8 | chồng 1.4 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| 710.4, -1374 | chồng 1.4 m² lên nhà bên | lùi một cạnh 0.6 m | Đã sửa |
| 383.5, -1252.1 | chồng 1.4 m² lên nhà bên | lùi một cạnh 9.6 m | Đã sửa |
| -75.5, -2558.6 | chồng 1.3 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| -1071.2, -2195.3 | chồng 1.3 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -334.5, 1941.1 | chồng 1.3 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| -2757.8, -3975.7 | chồng 1.3 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -1867.2, -3866.6 | chồng 1.3 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| -3740.3, -212.3 | chồng 1.3 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -3781.4, -2464.2 | chồng 1.3 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -5163.9, -2502.1 | chồng 1.3 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -5171.8, -3676.9 | chồng 1.3 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -4140.1, 2393.4 | chồng 1.3 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -8015, -109.8 | chồng 1.3 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| 253.5, -478.3 | chồng 1.3 m² lên nhà bên | lùi một cạnh 0.6 m | Đã sửa |
| 301.8, -269.9 | chồng 1.3 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| 91.9, -2064.7 | chồng 1.3 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| 954.1, -6119.3 | chồng 1.3 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| -310.8, -533 | chồng 1.3 m² lên nhà bên | lùi một cạnh 1.0 m | Đã sửa |
| -1660.7, -144.6 | chồng 1.3 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| 24, -2431.7 | chồng 1.3 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| -1429.6, 544.6 | chồng 1.3 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| -1110.5, 295.3 | chồng 1.3 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -1803.9, -1416.7 | chồng 1.3 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| -3553.1, -1676 | chồng 1.3 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| -2066.1, 5992.2 | chồng 1.3 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| -3667.4, -1660.1 | chồng 1.3 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| -4671.5, -3201.1 | chồng 1.3 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -5076.3, -3322.3 | chồng 1.3 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -4226.5, 2633.3 | chồng 1.3 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -6799.7, 1281.9 | chồng 1.3 m² lên nhà bên | lùi một cạnh 0.6 m | Đã sửa |
| -6113.3, 5136.8 | chồng 1.3 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| 831.2, -297.5 | chồng 1.3 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| 832.9, -440.6 | chồng 1.3 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| 180.2, -1394.5 | chồng 1.3 m² lên nhà bên | lùi một cạnh 0.6 m | Đã sửa |
| 190.5, -1467.7 | chồng 1.3 m² lên nhà bên | lùi một cạnh 0.8 m | Đã sửa |
| 2781.8, 1053.6 | chồng 1.3 m² lên nhà bên | lùi một cạnh 0.6 m | Đã sửa |
| -214.5, -413.8 | chồng 1.2 m² lên nhà bên | lùi một cạnh 0.6 m | Đã sửa |
| -702.4, -258.7 | chồng 1.2 m² lên nhà bên | lùi một cạnh 0.6 m | Đã sửa |
| -965.1, -2451.7 | chồng 1.2 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| 10.4, -3901.5 | chồng 1.2 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -1202.3, 458.9 | chồng 1.2 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| -232.5, 3795.2 | chồng 1.2 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -2834.5, -1679.4 | chồng 1.2 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| -3460.6, -3732.1 | chồng 1.2 m² lên nhà bên | lùi một cạnh 0.8 m | Đã sửa |
| -2778.3, -3974.7 | chồng 1.2 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -5096.3, -3304.5 | chồng 1.2 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| -5563.8, 5208.8 | chồng 1.2 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -7282.4, 1171 | chồng 1.2 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -9255.6, 683.9 | chồng 1.2 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| 362.6, -583.6 | chồng 1.2 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| 316.4, -542.4 | chồng 1.2 m² lên nhà bên | lùi một cạnh 0.6 m | Đã sửa |
| 1193.8, -5723.6 | chồng 1.2 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -174.9, -142.8 | chồng 1.1 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| -569.2, -3238 | chồng 1.1 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| -1386.8, -4148.4 | chồng 1.1 m² lên nhà bên | lùi một cạnh 0.8 m | Đã sửa |
| -1033.1, 273.1 | chồng 1.1 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -3515.7, -1519.1 | chồng 1.1 m² lên nhà bên | lùi một cạnh 0.8 m | Đã sửa |
| -3580.7, -1665.9 | chồng 1.1 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| -2724.8, -1926.2 | chồng 1.1 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| -2600.4, -3685.2 | chồng 1.1 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| -3439.5, 2606.8 | chồng 1.1 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -2992.1, 1932.2 | chồng 1.1 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| -4966.4, -563.5 | chồng 1.1 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| -4716.6, -138.4 | chồng 1.1 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| -4670.1, 530.5 | chồng 1.1 m² lên nhà bên | lùi một cạnh 0.6 m | Đã sửa |
| -4662.1, 2303.4 | chồng 1.1 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| -7973.9, -663.4 | chồng 1.1 m² lên nhà bên | lùi một cạnh 0.6 m | Đã sửa |
| 174.6, -229.8 | chồng 1.1 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| -206.3, -261.1 | chồng 1.1 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -215.5, -1872.6 | chồng 1.1 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| -1008, -3269.6 | chồng 1.1 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| -321.4, -4167.7 | chồng 1.1 m² lên nhà bên | lùi một cạnh 0.6 m | Đã sửa |
| -130.7, 2899.4 | chồng 1.1 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| -241.5, 3631.8 | chồng 1.1 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| -1861.2, -1425.5 | chồng 1.1 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| -2343.3, -4191 | chồng 1.1 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| -2076.3, 1692.5 | chồng 1.1 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| -3427.1, 2557.8 | chồng 1.1 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| -4984.9, -667 | chồng 1.1 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| -4932.5, -3150.6 | chồng 1.1 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -5110.1, -3328.6 | chồng 1.1 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -5110.6, -3288.3 | chồng 1.1 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -5111.4, -3048 | chồng 1.1 m² lên nhà bên | lùi một cạnh 1.0 m | Đã sửa |
| -5067.6, -3332.2 | chồng 1.1 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -6080.9, 1573.7 | chồng 1.1 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| 632.4, -692.4 | chồng 1.1 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| 248.6, -203.6 | chồng 1.1 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| 62, -2455.3 | chồng 1.1 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| 233.1, -3650.4 | chồng 1.1 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| 2498.6, -3721.3 | chồng 1.1 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -1075, -1653.2 | chồng 1.0 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -591.7, -2604.8 | chồng 1.0 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -177.3, -2582.3 | chồng 1.0 m² lên nhà bên | lùi một cạnh 1.6 m | Đã sửa |
| 13.4, -2461.7 | chồng 1.0 m² lên nhà bên | lùi một cạnh 0.6 m | Đã sửa |
| -331, -3430 | chồng 1.0 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| -507.5, -4016.8 | chồng 1.0 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -1597.6, -3920.1 | chồng 1.0 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| -1560.9, -3969.1 | chồng 1.0 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -1573, 447.2 | chồng 1.0 m² lên nhà bên | lùi một cạnh 0.8 m | Đã sửa |
| -3060.6, -164.7 | chồng 1.0 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| -3561.6, -3606.1 | chồng 1.0 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| -2638.9, -3557.2 | chồng 1.0 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| -1947.8, 150.8 | chồng 1.0 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| -3382.5, 2730.7 | chồng 1.0 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| -5127.9, -488.6 | chồng 1.0 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| -5034.3, -3414.3 | chồng 1.0 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -4885.9, -2589 | chồng 1.0 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| -5149.1, -2507.9 | chồng 1.0 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| -4423.1, 486.4 | chồng 1.0 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| -3954.7, 3384.2 | chồng 1.0 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| -5135, 4818.1 | chồng 1.0 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| 1091.1, -168.1 | chồng 1.0 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| 93.2, -1773.3 | chồng 1.0 m² lên nhà bên | lùi một cạnh 0.4 m | Đã sửa |
| 533.4, -1425.7 | chồng 1.0 m² lên nhà bên | lùi một cạnh 0.6 m | Đã sửa |
| 230.1, -4139.2 | chồng 1.0 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |
| 2649.7, 939.1 | chồng 1.0 m² lên nhà bên | lùi một cạnh 0.2 m | Đã sửa |

### Nhà trên mặt nước: 86

| Tên vật thể / vị trí (x,z) | Lỗi hoặc điểm khác ảnh thật | Cách sửa | Trạng thái |
|---|---|---|---|
| -1266.7, -1646.5 | nhà đứng 40.1/184 m² trên mặt nước | bờ nước lùi ra quanh nhà | Đã sửa |
| -1387.2, -5007.3 | nhà đoán đứng 15/190 m² trên mặt nước | bỏ nhà đoán | Đã sửa |
| -1348.1, -4920.3 | nhà đoán đứng 46/181 m² trên mặt nước | bỏ nhà đoán | Đã sửa |
| -1267.5, -4912.3 | nhà đứng 0.5/82 m² trên mặt nước | bờ nước lùi ra quanh nhà | Đã sửa |
| -1288.8, -4829.8 | nhà đứng 2.8/69 m² trên mặt nước | bờ nước lùi ra quanh nhà | Đã sửa |
| -1242.9, -4852.8 | nhà đoán đứng 16/65 m² trên mặt nước | bỏ nhà đoán | Đã sửa |
| -1272.7, -4910.4 | nhà đoán đứng 11/45 m² trên mặt nước | bỏ nhà đoán | Đã sửa |
| -1280.8, -4881.6 | nhà đứng 4.4/41 m² trên mặt nước | bờ nước lùi ra quanh nhà | Đã sửa |
| -1281.7, -4887.9 | nhà đoán đứng 14/39 m² trên mặt nước | bỏ nhà đoán | Đã sửa |
| -1269.8, -4920.6 | nhà đoán đứng 4/15 m² trên mặt nước | bỏ nhà đoán | Đã sửa |
| -1303.9, -5332.5 | nhà đứng 7.5/49 m² trên mặt nước | bờ nước lùi ra quanh nhà | Đã sửa |
| -292, 821.4 | nhà đứng 16.1/59 m² trên mặt nước | bờ nước lùi ra quanh nhà | Đã sửa |
| -599.6, 5473.3 | nhà đoán đứng 2.3 m² trên mặt nước | bỏ nhà đoán | Đã sửa |
| -2251, -341.8 | nhà đứng 2.8/72 m² trên mặt nước | bờ nước lùi ra quanh nhà | Đã sửa |
| -2230.7, -309.8 | nhà đoán đứng 21/74 m² trên mặt nước | bỏ nhà đoán | Đã sửa |
| -2564.2, -3561.2 | nhà đứng 98.9/295 m² trên mặt nước | bờ nước lùi ra quanh nhà | Đã sửa |
| -2594.4, -3533.9 | nhà đứng 1.4/152 m² trên mặt nước | bờ nước lùi ra quanh nhà | Đã sửa |
| -2639.3, -3534.7 | nhà đứng 2.1/27 m² trên mặt nước | bờ nước lùi ra quanh nhà | Đã sửa |
| -1903.3, -5015.9 | nhà đứng 0.8/70 m² trên mặt nước | bờ nước lùi ra quanh nhà | Đã sửa |
| -2094.1, 1758.1 | nhà đứng 148.2/172 m² trên mặt nước | bờ nước lùi ra quanh nhà | Đã sửa |
| -1943.3, 1708 | nhà đứng 2.7/20 m² trên mặt nước | bờ nước lùi ra quanh nhà | Đã sửa |
| -2034.3, 1575.2 | nhà đoán đứng 8/24 m² trên mặt nước | bỏ nhà đoán | Đã sửa |
| -2151.9, 1763.6 | nhà đứng 97.5/97 m² trên mặt nước | bờ nước lùi ra quanh nhà | Đã sửa |
| -2112.6, 1740.3 | nhà đứng 0.5/36 m² trên mặt nước | bờ nước lùi ra quanh nhà | Đã sửa |
| -2271.4, 1852.8 | nhà đứng 69.5/75 m² trên mặt nước | bờ nước lùi ra quanh nhà | Đã sửa |
| -2284.2, 1851.9 | nhà đứng 34.2/84 m² trên mặt nước | bờ nước lùi ra quanh nhà | Đã sửa |
| -2278.3, 1852.8 | nhà đứng 51.9/118 m² trên mặt nước | bờ nước lùi ra quanh nhà | Đã sửa |
| -2457.6, 4824.5 | nhà đứng 2.9/1139 m² trên mặt nước | bờ nước lùi ra quanh nhà | Đã sửa |
| -4626.9, -3150.1 | nhà đứng 11.7/43 m² trên mặt nước | bờ nước lùi ra quanh nhà | Đã sửa |
| -3856.6, -5027.7 | nhà đứng 1.1/531 m² trên mặt nước | bờ nước lùi ra quanh nhà | Đã sửa |
| -3685.7, -4255.5 | nhà đứng 0.8/35 m² trên mặt nước | bờ nước lùi ra quanh nhà | Đã sửa |
| -4339.6, 1794.6 | nhà đứng 0.5/98 m² trên mặt nước | bờ nước lùi ra quanh nhà | Đã sửa |
| -4713.4, 1973.8 | nhà đoán đứng 34/211 m² trên mặt nước | bỏ nhà đoán | Đã sửa |
| -4709.6, 2049.1 | nhà đứng 4.5/161 m² trên mặt nước | bờ nước lùi ra quanh nhà | Đã sửa |
| -4542.4, 2054.8 | nhà đoán đứng 22/93 m² trên mặt nước | bỏ nhà đoán | Đã sửa |
| -4680.8, 5215.3 | nhà đứng 3.8/312 m² trên mặt nước | bờ nước lùi ra quanh nhà | Đã sửa |
| -3771, 4234.6 | nhà đứng 3.7/30 m² trên mặt nước | bờ nước lùi ra quanh nhà | Đã sửa |
| -4334.3, 4443.9 | nhà đoán đứng 14/229 m² trên mặt nước | bỏ nhà đoán | Đã sửa |
| -4345.6, 5664.5 | nhà đoán đứng 11/34 m² trên mặt nước | bỏ nhà đoán | Đã sửa |
| -6338.5, 99.2 | nhà đứng 0.8/41 m² trên mặt nước | bờ nước lùi ra quanh nhà | Đã sửa |
| -5685.9, 1940.1 | nhà đoán đứng 23/161 m² trên mặt nước | bỏ nhà đoán | Đã sửa |
| -5687.6, 1955.9 | nhà đoán đứng 29/135 m² trên mặt nước | bỏ nhà đoán | Đã sửa |
| -6428.1, 3769.5 | nhà đoán đứng 9/366 m² trên mặt nước | bỏ nhà đoán | Đã sửa |
| -8967.7, -20 | nhà đoán đứng 14/45 m² trên mặt nước | bỏ nhà đoán | Đã sửa |
| -7771.3, 1683.8 | nhà đoán đứng 5/20 m² trên mặt nước | bỏ nhà đoán | Đã sửa |
| -7762, 1705 | nhà đoán đứng 8/17 m² trên mặt nước | bỏ nhà đoán | Đã sửa |
| -9296.1, -501.5 | nhà đứng 2.9/42 m² trên mặt nước | bờ nước lùi ra quanh nhà | Đã sửa |
| -9303.8, 2441.5 | nhà đoán đứng 15/59 m² trên mặt nước | bỏ nhà đoán | Đã sửa |
| -9131.6, 2377.1 | nhà đứng 5.2/122 m² trên mặt nước | bờ nước lùi ra quanh nhà | Đã sửa |
| -9128.8, 2386.8 | nhà đứng 0.5/78 m² trên mặt nước | bờ nước lùi ra quanh nhà | Đã sửa |
| 1574.8, -236.6 | nhà đứng 5.6/151 m² trên mặt nước | bờ nước lùi ra quanh nhà | Đã sửa |
| 1316.4, -3867.7 | nhà đứng 5.9/436 m² trên mặt nước | bờ nước lùi ra quanh nhà | Đã sửa |
| 1493.7, -4060.6 | nhà đoán đứng 9/113 m² trên mặt nước | bỏ nhà đoán | Đã sửa |
| 79.8, -6073.5 | nhà đứng 8.1/99 m² trên mặt nước | bờ nước lùi ra quanh nhà | Đã sửa |
| 1198.5, -6713.2 | nhà đứng 2.7/69 m² trên mặt nước | bờ nước lùi ra quanh nhà | Đã sửa |
| 1092.3, -6644.8 | nhà đoán đứng 13/48 m² trên mặt nước | bỏ nhà đoán | Đã sửa |
| 1397.5, -6874.9 | nhà đoán đứng 24/53 m² trên mặt nước | bỏ nhà đoán | Đã sửa |
| 1376.3, -6853.4 | nhà đứng 4.2/25 m² trên mặt nước | bờ nước lùi ra quanh nhà | Đã sửa |
| 736, 775.4 | nhà đứng 0.6/55 m² trên mặt nước | bờ nước lùi ra quanh nhà | Đã sửa |
| 1797.7, 2678.9 | nhà đoán đứng 3.3 m² trên mặt nước | bỏ nhà đoán | Đã sửa |
| 2047.4, -514 | nhà đoán đứng 207/758 m² trên mặt nước | bỏ nhà đoán | Đã sửa |
| 2022.2, -542.1 | nhà đứng 3.4/257 m² trên mặt nước | bờ nước lùi ra quanh nhà | Đã sửa |
| 2018.3, -552.2 | nhà đoán đứng 30/193 m² trên mặt nước | bỏ nhà đoán | Đã sửa |
| 2051.5, -527.3 | nhà đứng 1.1/14 m² trên mặt nước | bờ nước lùi ra quanh nhà | Đã sửa |
| 2020.8, -3037.8 | nhà đứng 0.6/24 m² trên mặt nước | bờ nước lùi ra quanh nhà | Đã sửa |
| 2544.2, -7742.8 | nhà đứng 3.2/37 m² trên mặt nước | bờ nước lùi ra quanh nhà | Đã sửa |
| 2494.8, 706.2 | nhà đứng 3.5/19 m² trên mặt nước | bờ nước lùi ra quanh nhà | Đã sửa |
| 2887.2, 668.5 | nhà đứng 0.8/173 m² trên mặt nước | bờ nước lùi ra quanh nhà | Đã sửa |
| 2927.9, 702 | nhà đứng 7.8/64 m² trên mặt nước | bờ nước lùi ra quanh nhà | Đã sửa |
| 2841.7, 839 | nhà đứng 6.9/36 m² trên mặt nước | bờ nước lùi ra quanh nhà | Đã sửa |
| 2983.7, 821.6 | nhà đứng 1.3/26 m² trên mặt nước | bờ nước lùi ra quanh nhà | Đã sửa |
| 1829.9, 1620.5 | nhà đứng 5.6/276 m² trên mặt nước | bờ nước lùi ra quanh nhà | Đã sửa |
| 1825.3, 1585.8 | nhà đứng 4.6/132 m² trên mặt nước | bờ nước lùi ra quanh nhà | Đã sửa |
| 2016.8, 1671.7 | nhà đứng 1.3/66 m² trên mặt nước | bờ nước lùi ra quanh nhà | Đã sửa |
| 2337.6, 1229 | nhà đứng 6.4/66 m² trên mặt nước | bờ nước lùi ra quanh nhà | Đã sửa |
| 2490.5, 1579.3 | nhà đứng 1.3/81 m² trên mặt nước | bờ nước lùi ra quanh nhà | Đã sửa |
| 2444.9, 1205.3 | nhà đoán đứng 16/450 m² trên mặt nước | bỏ nhà đoán | Đã sửa |
| 2772.4, 1489.9 | nhà đứng 2.1/46 m² trên mặt nước | bờ nước lùi ra quanh nhà | Đã sửa |
| 3482.4, 2173.2 | nhà đứng 1.1/1333 m² trên mặt nước | bờ nước lùi ra quanh nhà | Đã sửa |
| 2282.8, 2423.7 | nhà đứng 3.0/200 m² trên mặt nước | bờ nước lùi ra quanh nhà | Đã sửa |
| 2730.6, 1924.1 | nhà đứng 1.7/68 m² trên mặt nước | bờ nước lùi ra quanh nhà | Đã sửa |
| 2677.2, 1837.3 | nhà đứng 0.5/709 m² trên mặt nước | bờ nước lùi ra quanh nhà | Đã sửa |
| 1816.3, 1854.5 | nhà đứng 4.8/104 m² trên mặt nước | bờ nước lùi ra quanh nhà | Đã sửa |
| 2416.4, 5151.9 | nhà đoán đứng 6/16 m² trên mặt nước | bỏ nhà đoán | Đã sửa |
| 3574.5, 3820.1 | nhà đoán đứng 70/222 m² trên mặt nước | bỏ nhà đoán | Đã sửa |
| 4127.1, 1682.8 | nhà đoán đứng 10/88 m² trên mặt nước | bỏ nhà đoán | Đã sửa |

### Cột, đèn, cây xuyên nhà: 88

| Tên vật thể / vị trí (x,z) | Lỗi hoặc điểm khác ảnh thật | Cách sửa | Trạng thái |
|---|---|---|---|
| -843.2, -852.6 | cột điện mọc xuyên nhà | dời tới -843.2, -849.3 | Đã sửa |
| -774.8, -741.4 | cột điện mọc xuyên nhà | dời tới -776.9, -739.3 | Đã sửa |
| -882.9, -2358.1 | cột điện mọc xuyên nhà | dời tới -882.1, -2357.3 | Đã sửa |
| -116.3, 2189.3 | cột điện mọc xuyên nhà | dời tới -115.4, 2189.3 | Đã sửa |
| -322.5, 2018.3 | cột điện mọc xuyên nhà | dời tới -323.9, 2018.9 | Đã sửa |
| -293.5, 3904 | cột điện mọc xuyên nhà | dời tới -292.4, 3904.5 | Đã sửa |
| -1872.4, -2303 | cột điện mọc xuyên nhà | dời tới -1871.6, -2302.7 | Đã sửa |
| -3468.4, -2511 | cột điện mọc xuyên nhà | dời tới -3465.9, -2512.0 | Đã sửa |
| -2435.9, -3968.4 | cột điện mọc xuyên nhà | dời tới -2435.3, -3967.8 | Đã sửa |
| -2168.7, 1668.4 | cột điện mọc xuyên nhà | dời tới -2167.2, 1668.4 | Đã sửa |
| -3612.3, -2588.8 | cột điện mọc xuyên nhà | dời tới -3613.4, -2589.3 | Đã sửa |
| -4996.7, -3015.5 | cột điện mọc xuyên nhà | dời tới -4997.0, -3014.7 | Đã sửa |
| -5236.3, -3195.1 | cột điện mọc xuyên nhà | dời tới -5235.7, -3195.1 | Đã sửa |
| -153.8, -369.6 | cây cau mọc xuyên nhà | dời tới -150.8, -369.6 | Đã sửa |
| -21.7, -3998.2 | cây mọc xuyên nhà | dời tới -23.4, -3998.9 | Đã sửa |
| -19.4, -3992.6 | cây mọc xuyên nhà | bỏ: quanh đó không còn chỗ trống | Đã sửa |
| -21.5, -3993.9 | cây mọc xuyên nhà | dời tới -24.3, -3991.1 | Đã sửa |
| -22.3, -3994 | cây mọc xuyên nhà | dời tới -23.7, -3990.7 | Đã sửa |
| -23.8, -3994.6 | cây mọc xuyên nhà | dời tới -25.7, -3996.5 | Đã sửa |
| -24.5, -3996 | cây mọc xuyên nhà | dời tới -25.3, -3996.8 | Đã sửa |
| -25.7, -3995.8 | cây mọc xuyên nhà | dời tới -26.3, -3995.8 | Đã sửa |
| -135.2, 2888.6 | đèn đường mọc xuyên nhà | dời tới -136.7, 2888.6 | Đã sửa |
| -4983, -2756.2 | cây cau mọc xuyên nhà | dời tới -4983.9, -2756.2 | Đã sửa |
| 413.7, -593.6 | đèn đường mọc xuyên nhà | dời tới 414.3, -593.6 | Đã sửa |
| 323.7, -543.8 | đèn đường mọc xuyên nhà | dời tới 324.5, -544.1 | Đã sửa |
| -169.7, -391.4 | cột mái che đứng trong nhà | bỏ cột: mái tựa vào nhà | Đã sửa |
| -829.7, -926.1 | cột mái che đứng trong nhà | bỏ cột: mái tựa vào nhà | Đã sửa |
| -690.4, -1550.4 | cột mái che đứng trong nhà | bỏ cột: mái tựa vào nhà | Đã sửa |
| -810.6, -1586.1 | cột mái che đứng trong nhà | bỏ cột: mái tựa vào nhà | Đã sửa |
| -989.7, -1625.9 | cột mái che đứng trong nhà | bỏ cột: mái tựa vào nhà | Đã sửa |
| -997.2, -1627.9 | cột mái che đứng trong nhà | bỏ cột: mái tựa vào nhà | Đã sửa |
| -1387.7, -4152 | cột mái che đứng trong nhà | bỏ cột: mái tựa vào nhà | Đã sửa |
| -1384.4, -4148.9 | cột mái che đứng trong nhà | bỏ cột: mái tựa vào nhà | Đã sửa |
| -894.8, -3898.9 | cột mái che đứng trong nhà | bỏ cột: mái tựa vào nhà | Đã sửa |
| -1600.8, -3921.2 | cột mái che đứng trong nhà | bỏ cột: mái tựa vào nhà | Đã sửa |
| -895.7, -3903 | cột mái che đứng trong nhà | bỏ cột: mái tựa vào nhà | Đã sửa |
| -239.3, 617.7 | cột mái che đứng trong nhà | bỏ cột: mái tựa vào nhà | Đã sửa |
| -240, 612.1 | cột mái che đứng trong nhà | bỏ cột: mái tựa vào nhà | Đã sửa |
| -239.9, 612.7 | cột mái che đứng trong nhà | bỏ cột: mái tựa vào nhà | Đã sửa |
| -239.8, 613.2 | cột mái che đứng trong nhà | bỏ cột: mái tựa vào nhà | Đã sửa |
| -239.4, 617.4 | cột mái che đứng trong nhà | bỏ cột: mái tựa vào nhà | Đã sửa |
| -239.4, 616.8 | cột mái che đứng trong nhà | bỏ cột: mái tựa vào nhà | Đã sửa |
| -239.5, 616.3 | cột mái che đứng trong nhà | bỏ cột: mái tựa vào nhà | Đã sửa |
| -239.5, 615.8 | cột mái che đứng trong nhà | bỏ cột: mái tựa vào nhà | Đã sửa |
| -239.6, 615.3 | cột mái che đứng trong nhà | bỏ cột: mái tựa vào nhà | Đã sửa |
| -239.7, 614.7 | cột mái che đứng trong nhà | bỏ cột: mái tựa vào nhà | Đã sửa |
| -239.7, 614.2 | cột mái che đứng trong nhà | bỏ cột: mái tựa vào nhà | Đã sửa |
| -239.8, 613.7 | cột mái che đứng trong nhà | bỏ cột: mái tựa vào nhà | Đã sửa |
| -239.8, 613.2 | cột mái che đứng trong nhà | bỏ cột: mái tựa vào nhà | Đã sửa |
| -114.7, 2183.9 | cột mái che đứng trong nhà | bỏ cột: mái tựa vào nhà | Đã sửa |
| -336, 2119.7 | cột mái che đứng trong nhà | bỏ cột: mái tựa vào nhà | Đã sửa |
| -336.1, 2120 | cột mái che đứng trong nhà | bỏ cột: mái tựa vào nhà | Đã sửa |
| -336.2, 2120.3 | cột mái che đứng trong nhà | bỏ cột: mái tựa vào nhà | Đã sửa |
| -336.3, 2120.5 | cột mái che đứng trong nhà | bỏ cột: mái tựa vào nhà | Đã sửa |
| -2198.9, -4154.9 | cột mái che đứng trong nhà | bỏ cột: mái tựa vào nhà | Đã sửa |
| -1812.5, 965.8 | cột mái che đứng trong nhà | bỏ cột: mái tựa vào nhà | Đã sửa |
| -1817, 971.2 | cột mái che đứng trong nhà | bỏ cột: mái tựa vào nhà | Đã sửa |
| -3665.9, -2621.4 | cột mái che đứng trong nhà | bỏ cột: mái tựa vào nhà | Đã sửa |
| -3665.5, -2621 | cột mái che đứng trong nhà | bỏ cột: mái tựa vào nhà | Đã sửa |
| -3665.2, -2620.7 | cột mái che đứng trong nhà | bỏ cột: mái tựa vào nhà | Đã sửa |
| -3664.2, -2619.7 | cột mái che đứng trong nhà | bỏ cột: mái tựa vào nhà | Đã sửa |
| -3664.5, -2620 | cột mái che đứng trong nhà | bỏ cột: mái tựa vào nhà | Đã sửa |
| -3664.8, -2620.3 | cột mái che đứng trong nhà | bỏ cột: mái tựa vào nhà | Đã sửa |
| -3672.1, -2546.8 | cột mái che đứng trong nhà | bỏ cột: mái tựa vào nhà | Đã sửa |
| -3677.2, -2542 | cột mái che đứng trong nhà | bỏ cột: mái tựa vào nhà | Đã sửa |
| -3944.9, -3429.1 | cột mái che đứng trong nhà | bỏ cột: mái tựa vào nhà | Đã sửa |
| -4702.2, -3161.2 | cột mái che đứng trong nhà | bỏ cột: mái tựa vào nhà | Đã sửa |
| -4795.6, -3021.5 | cột mái che đứng trong nhà | bỏ cột: mái tựa vào nhà | Đã sửa |
| -4795.7, -3021.7 | cột mái che đứng trong nhà | bỏ cột: mái tựa vào nhà | Đã sửa |
| -4795.8, -3021.9 | cột mái che đứng trong nhà | bỏ cột: mái tựa vào nhà | Đã sửa |
| -4795.8, -3022.1 | cột mái che đứng trong nhà | bỏ cột: mái tựa vào nhà | Đã sửa |
| -5030.2, -2742.3 | cột mái che đứng trong nhà | bỏ cột: mái tựa vào nhà | Đã sửa |
| -5156.4, -2520.6 | cột mái che đứng trong nhà | bỏ cột: mái tựa vào nhà | Đã sửa |
| -6494.2, -3450.8 | cột mái che đứng trong nhà | bỏ cột: mái tựa vào nhà | Đã sửa |
| -6100.4, 771.7 | cột mái che đứng trong nhà | bỏ cột: mái tựa vào nhà | Đã sửa |
| -6100.5, 771.6 | cột mái che đứng trong nhà | bỏ cột: mái tựa vào nhà | Đã sửa |
| -6100.7, 771.5 | cột mái che đứng trong nhà | bỏ cột: mái tựa vào nhà | Đã sửa |
| -8417.9, -3493 | cột mái che đứng trong nhà | bỏ cột: mái tựa vào nhà | Đã sửa |
| -8417.5, -3492.6 | cột mái che đứng trong nhà | bỏ cột: mái tựa vào nhà | Đã sửa |
| 410.8, -610.6 | cột mái che đứng trong nhà | bỏ cột: mái tựa vào nhà | Đã sửa |
| 489.4, -647.5 | cột mái che đứng trong nhà | bỏ cột: mái tựa vào nhà | Đã sửa |
| 849.4, -1091.5 | cột mái che đứng trong nhà | bỏ cột: mái tựa vào nhà | Đã sửa |
| 118.3, -1007.6 | cột mái che đứng trong nhà | bỏ cột: mái tựa vào nhà | Đã sửa |
| 208.6, -4688.2 | cột mái che đứng trong nhà | bỏ cột: mái tựa vào nhà | Đã sửa |
| 2178, -3313 | cột mái che đứng trong nhà | bỏ cột: mái tựa vào nhà | Đã sửa |
| 2173.4, -3321.2 | cột mái che đứng trong nhà | bỏ cột: mái tựa vào nhà | Đã sửa |
| 2172.4, -3313.7 | cột mái che đứng trong nhà | bỏ cột: mái tựa vào nhà | Đã sửa |
| 2879.6, 1096.1 | cột mái che đứng trong nhà | bỏ cột: mái tựa vào nhà | Đã sửa |

### Khối lơ lửng: 179

| Tên vật thể / vị trí (x,z) | Lỗi hoặc điểm khác ảnh thật | Cách sửa | Trạng thái |
|---|---|---|---|
| -253.4, -399.8 | biển ở độ cao 2.6 m không có cột | thêm 2 cột thép | Đã sửa |
| -256.5, -400.1 | biển ở độ cao 1.9 m không có cột | thêm 2 cột thép | Đã sửa |
| -838.4, -110.3 | biển ở độ cao 0.6 m không có cột | thêm 2 cột thép | Đã sửa |
| -821.9, -80.5 | biển ở độ cao 1.7 m không có cột | thêm 2 cột thép | Đã sửa |
| -815.2, -382.6 | biển ở độ cao 0.5 m không có cột | thêm 2 cột thép | Đã sửa |
| -802.7, -393.8 | biển ở độ cao 0.6 m không có cột | thêm 2 cột thép | Đã sửa |
| -1241.1, -364.2 | dầm ở độ cao 23 m không tựa vào cột tháp | thêm 2 thanh ngang nối bốn cột | Đã sửa |
| -386.5, -2611.4 | biển ở độ cao 0.5 m không có cột | thêm 2 cột thép | Đã sửa |
| -1430.7, -4197.4 | mái che ở độ cao 5.4 m không có cột | thêm 1 cột thép | Đã sửa |
| -929.8, -3877.3 | biển ở độ cao 2.9 m không có cột | thêm 2 cột thép | Đã sửa |
| -1221, -4564.8 | biển ở độ cao 4.7 m không có cột | thêm 1 cột thép | Đã sửa |
| -1221, -4564.8 | biển ở độ cao 4.5 m không có cột | thêm 1 cột thép | Đã sửa |
| -1489.5, -4875.4 | biển ở độ cao 0.5 m không có cột | thêm 2 cột thép | Đã sửa |
| -284.3, -4408.3 | mái che ở độ cao 2.2 m không có cột | thêm 4 cột thép | Đã sửa |
| -254, 1424.6 | biển ở độ cao 0.6 m không có cột | thêm 1 cột thép | Đã sửa |
| -229.8, 1775.8 | biển ở độ cao 0.6 m không có cột | thêm 2 cột thép | Đã sửa |
| -249.1, 1619.5 | biển ở độ cao 0.5 m không có cột | thêm 2 cột thép | Đã sửa |
| -240.6, 1754.4 | biển ở độ cao 0.8 m không có cột | thêm 2 cột thép | Đã sửa |
| -926.4, 5 | biển ở độ cao 0.5 m không có cột | thêm 2 cột thép | Đã sửa |
| -925.3, 3.2 | biển ở độ cao 0.5 m không có cột | thêm 2 cột thép | Đã sửa |
| -1690.6, 18.9 | dầm ở độ cao 25 m không tựa vào cột tháp | thêm 2 thanh ngang nối bốn cột | Đã sửa |
| -52.1, 2505.9 | mái che ở độ cao 0.5 m không có cột | thêm 4 cột thép | Đã sửa |
| -72, 2553.3 | biển ở độ cao 1 m không có cột | thêm 2 cột thép | Đã sửa |
| -266.5, 3763.8 | mái che ở độ cao 2.2 m không có cột | thêm 4 cột thép | Đã sửa |
| -478.2, 4307.5 | mái che ở độ cao 0.7 m không có cột | thêm 4 cột thép | Đã sửa |
| -604.9, 4558.5 | biển ở độ cao 1.2 m không có cột | thêm 2 cột thép | Đã sửa |
| -1089.9, 5304.5 | biển ở độ cao 0.6 m không có cột | thêm 2 cột thép | Đã sửa |
| -1294.9, 5584.9 | biển ở độ cao 0.8 m không có cột | thêm 2 cột thép | Đã sửa |
| -1711.7, 6095.7 | mái che ở độ cao 2.7 m không có cột | thêm 4 cột thép | Đã sửa |
| -1890.6, -1454.7 | biển ở độ cao 1 m không có cột | thêm 2 cột thép | Đã sửa |
| -2145, -4165.1 | biển ở độ cao 1 m không có cột | thêm 2 cột thép | Đã sửa |
| -3217.3, -3837.7 | biển ở độ cao 0.7 m không có cột | thêm 2 cột thép | Đã sửa |
| -3222.5, -3834.1 | biển ở độ cao 0.7 m không có cột | thêm 2 cột thép | Đã sửa |
| -1872.7, -3870.2 | biển ở độ cao 0.7 m không có cột | thêm 2 cột thép | Đã sửa |
| -2181.1, 985.6 | mái che ở độ cao 1.9 m không có cột | thêm 4 cột thép | Đã sửa |
| -3410.2, 2721.2 | mái che ở độ cao 2.6 m không có cột | thêm 4 cột thép | Đã sửa |
| -4595, -2776.9 | mái che ở độ cao 2.9 m không có cột | thêm 4 cột thép | Đã sửa |
| -5155, -2621.5 | mái che ở độ cao 2.6 m không có cột | thêm 4 cột thép | Đã sửa |
| -5219.4, -3671.7 | biển ở độ cao 3 m không có cột | thêm 2 cột thép | Đã sửa |
| -4750.5, 497.5 | mái che ở độ cao 2.3 m không có cột | thêm 4 cột thép | Đã sửa |
| -4317.1, 483.5 | mái che ở độ cao 2.4 m không có cột | thêm 4 cột thép | Đã sửa |
| -4194.5, 2397.4 | biển ở độ cao 0.9 m không có cột | thêm 2 cột thép | Đã sửa |
| -4138.9, 2183.3 | biển ở độ cao 0.9 m không có cột | thêm 2 cột thép | Đã sửa |
| -3970.3, 4442.6 | biển ở độ cao 0.6 m không có cột | thêm 2 cột thép | Đã sửa |
| -4496.3, 3980.5 | mái che ở độ cao 2.4 m không có cột | thêm 4 cột thép | Đã sửa |
| -4695.9, 4205.3 | mái che ở độ cao 3 m không có cột | thêm 4 cột thép | Đã sửa |
| -5772.2, -3561.1 | biển ở độ cao 0.5 m không có cột | thêm 2 cột thép | Đã sửa |
| -6098.2, 1540.7 | biển ở độ cao 0.8 m không có cột | thêm 2 cột thép | Đã sửa |
| -6047.5, 1148.9 | biển ở độ cao 0.9 m không có cột | thêm 2 cột thép | Đã sửa |
| -6502.7, 403.2 | mái che ở độ cao 2.2 m không có cột | thêm 4 cột thép | Đã sửa |
| -6501, 399.6 | mái che ở độ cao 2.2 m không có cột | thêm 4 cột thép | Đã sửa |
| -6732.8, 3582.6 | biển ở độ cao 0.9 m không có cột | thêm 2 cột thép | Đã sửa |
| -6382.4, 2242 | mái che ở độ cao 1.5 m không có cột | thêm 6 cột thép | Đã sửa |
| -6378.7, 2263.7 | mái che ở độ cao 1.5 m không có cột | thêm 6 cột thép | Đã sửa |
| -6375, 2285.4 | mái che ở độ cao 1.5 m không có cột | thêm 3 cột thép | Đã sửa |
| -6371.3, 2307.1 | mái che ở độ cao 1.5 m không có cột | thêm 4 cột thép | Đã sửa |
| -6389.3, 2243.2 | mái che ở độ cao 2.2 m không có cột | thêm 4 cột thép | Đã sửa |
| -6385.6, 2264.9 | mái che ở độ cao 2.2 m không có cột | thêm 6 cột thép | Đã sửa |
| -6381.9, 2286.6 | mái che ở độ cao 2.2 m không có cột | thêm 6 cột thép | Đã sửa |
| -6378.2, 2308.3 | mái che ở độ cao 2.2 m không có cột | thêm 6 cột thép | Đã sửa |
| -6396.2, 2244.4 | mái che ở độ cao 2.9 m không có cột | thêm 6 cột thép | Đã sửa |
| -6392.5, 2266.1 | mái che ở độ cao 2.9 m không có cột | thêm 6 cột thép | Đã sửa |
| -6388.8, 2287.8 | mái che ở độ cao 2.9 m không có cột | thêm 6 cột thép | Đã sửa |
| -6385.1, 2309.5 | mái che ở độ cao 2.9 m không có cột | thêm 6 cột thép | Đã sửa |
| -6661.6, 4006.1 | biển ở độ cao 0.8 m không có cột | thêm 2 cột thép | Đã sửa |
| -7573.3, -3395.8 | biển ở độ cao 3 m không có cột | thêm 2 cột thép | Đã sửa |
| -7687.8, -3411.8 | biển ở độ cao 4 m không có cột | thêm 2 cột thép | Đã sửa |
| -8604.2, -3490.2 | biển ở độ cao 2.6 m không có cột | thêm 2 cột thép | Đã sửa |
| -8883.6, -3509 | biển ở độ cao 2.6 m không có cột | thêm 2 cột thép | Đã sửa |
| -7713.8, 4898.5 | biển ở độ cao 1.2 m không có cột | thêm 2 cột thép | Đã sửa |
| -9277.8, -1327.5 | biển ở độ cao 0.7 m không có cột | thêm 2 cột thép | Đã sửa |
| -9083.2, -3522.5 | biển ở độ cao 2.6 m không có cột | thêm 2 cột thép | Đã sửa |
| -9182.9, -3530.3 | biển ở độ cao 2.6 m không có cột | thêm 2 cột thép | Đã sửa |
| -9218.8, -3532.1 | biển ở độ cao 1.4 m không có cột | thêm 2 cột thép | Đã sửa |
| -9325.2, 436.2 | mái che ở độ cao 1.6 m không có cột | thêm 4 cột thép | Đã sửa |
| 1275.2, -81.4 | biển ở độ cao 1.1 m không có cột | thêm 2 cột thép | Đã sửa |
| 25.4, -586.9 | bóng đèn tròn không có cột, ở trên lòng đường | dời 3.2 m vào dải phân cách, thêm cột | Đã sửa |
| 768.9, -814.6 | mái che ở độ cao 2.8 m không có cột | thêm 4 cột thép | Đã sửa |
| 38.5, -2364.5 | biển ở độ cao 0.5 m không có cột | thêm 3 cột thép | Đã sửa |
| 774.4, -3493 | mái che ở độ cao 0.5 m không có cột | thêm 4 cột thép | Đã sửa |
| 1427.5, -3459.5 | biển ở độ cao 3.2 m không có cột | thêm 2 cột thép | Đã sửa |
| 1467.8, 76.6 | mái che ở độ cao 0.5 m không có cột | thêm 4 cột thép | Đã sửa |
| 1444, 104.9 | biển ở độ cao 0.9 m không có cột | thêm 2 cột thép | Đã sửa |
| 1566.7, 145.8 | mái che ở độ cao 0.5 m không có cột | thêm 4 cột thép | Đã sửa |
| 1569.5, 142.9 | mái che ở độ cao 0.9 m không có cột | thêm 4 cột thép | Đã sửa |
| 1569.7, 148.6 | mái che ở độ cao 0.5 m không có cột | thêm 4 cột thép | Đã sửa |
| 1572.4, 145.6 | mái che ở độ cao 0.9 m không có cột | thêm 4 cột thép | Đã sửa |
| 1572.6, 151.3 | mái che ở độ cao 0.5 m không có cột | thêm 4 cột thép | Đã sửa |
| 1575.3, 148.3 | mái che ở độ cao 0.9 m không có cột | thêm 4 cột thép | Đã sửa |
| 1575.6, 154 | mái che ở độ cao 0.5 m không có cột | thêm 4 cột thép | Đã sửa |
| 1578.3, 151 | mái che ở độ cao 0.9 m không có cột | thêm 4 cột thép | Đã sửa |
| 1578.5, 156.7 | mái che ở độ cao 0.5 m không có cột | thêm 4 cột thép | Đã sửa |
| 1581.3, 153.7 | mái che ở độ cao 0.9 m không có cột | thêm 4 cột thép | Đã sửa |
| 1581.5, 159.4 | mái che ở độ cao 0.5 m không có cột | thêm 4 cột thép | Đã sửa |
| 1584.2, 156.4 | mái che ở độ cao 0.9 m không có cột | thêm 4 cột thép | Đã sửa |
| 1584.4, 162.1 | mái che ở độ cao 0.5 m không có cột | thêm 4 cột thép | Đã sửa |
| 1587.1, 159.1 | mái che ở độ cao 0.9 m không có cột | thêm 4 cột thép | Đã sửa |
| 2647.2, -3072.9 | mái che ở độ cao 2.3 m không có cột | thêm 4 cột thép | Đã sửa |
| 1997.5, -3387.5 | mái che ở độ cao 3 m không có cột | thêm 9 cột thép | Đã sửa |
| 1997.5, -3387.5 | mái che ở độ cao 3.6 m không có cột | thêm 4 cột thép | Đã sửa |
| 1978.1, -3390.5 | mái che ở độ cao 3 m không có cột | thêm 9 cột thép | Đã sửa |
| 1978.1, -3390.5 | mái che ở độ cao 3.6 m không có cột | thêm 4 cột thép | Đã sửa |
| 2109, 665.1 | biển ở độ cao 0.5 m không có cột | thêm 2 cột thép | Đã sửa |
| 2154.6, 719 | biển ở độ cao 0.5 m không có cột | thêm 2 cột thép | Đã sửa |
| 2160.9, 722.3 | biển ở độ cao 0.5 m không có cột | thêm 2 cột thép | Đã sửa |
| 2355.8, 826.1 | biển ở độ cao 1.6 m không có cột | thêm 2 cột thép | Đã sửa |
| 2387.7, 840.9 | biển ở độ cao 0.5 m không có cột | thêm 2 cột thép | Đã sửa |
| 2390.3, 842.3 | biển ở độ cao 0.5 m không có cột | thêm 2 cột thép | Đã sửa |
| 2393.2, 824.1 | biển ở độ cao 0.5 m không có cột | thêm 2 cột thép | Đã sửa |
| 3000, 1135.5 | biển ở độ cao 0.5 m không có cột | thêm 1 cột thép | Đã sửa |
| 3225.3, 1390.2 | biển ở độ cao 0.5 m không có cột | thêm 2 cột thép | Đã sửa |
| 3265.1, 1464.9 | biển ở độ cao 0.5 m không có cột | thêm 2 cột thép | Đã sửa |
| 3323.2, 1605.3 | biển ở độ cao 0.5 m không có cột | thêm 2 cột thép | Đã sửa |
| 3422.7, 1751.4 | biển ở độ cao 0.5 m không có cột | thêm 2 cột thép | Đã sửa |
| 3412.4, 1769.4 | biển ở độ cao 0.5 m không có cột | thêm 2 cột thép | Đã sửa |
| 3451.9, 1806.2 | biển ở độ cao 0.5 m không có cột | thêm 2 cột thép | Đã sửa |
| 3553.1, 1997 | biển ở độ cao 0.5 m không có cột | thêm 2 cột thép | Đã sửa |
| 3564.2, 2055.8 | biển ở độ cao 4.4 m không có cột | thêm 2 cột thép | Đã sửa |
| -965.1, -4416.8 | dây cờ 5 mảnh không có dây, không có cột | thêm dây và 2 cột | Đã sửa |
| -1062.1, -3888.8 | dây cờ 2 mảnh không có dây, không có cột | thêm dây và 2 cột | Đã sửa |
| -2202, -3907.2 | mảnh nhỏ treo lơ lửng một mình | bỏ | Đã sửa |
| -2799.2, -3970.2 | dây cờ 2 mảnh không có dây, không có cột | thêm dây và 2 cột | Đã sửa |
| -4585.4, -3223.2 | dây cờ 8 mảnh không có dây, không có cột | thêm dây và 2 cột | Đã sửa |
| -4576.5, -3228.8 | dây cờ 14 mảnh không có dây, không có cột | hai đầu là lòng đường; dây treo giữa các cây hai bên | Chưa sửa |
| -1609.5, -191.1 | khối thấp hở chân 38 cm | thêm hai chân ghế | Đã sửa |
| -1611.5, -184.3 | khối thấp hở chân 38 cm | thêm hai chân ghế | Đã sửa |
| -1599.7, -103.3 | khối thấp hở chân 38 cm | thêm hai chân ghế | Đã sửa |
| -284.8, -1038.2 | khối thấp hở chân 55 cm | thêm hai chân ghế | Đã sửa |
| -168.5, -257.5 | khối thấp hở chân 40 cm | thêm hai chân ghế | Đã sửa |
| -531.8, -3173.4 | khối thấp hở chân 35 cm | hạ đáy xuống mặt đất | Đã sửa |
| -310.7, -4363.2 | khối thấp hở chân 30 cm | hạ đáy xuống mặt đất | Đã sửa |
| -1420.8, -4125 | khối thấp hở chân 40 cm | thêm hai chân ghế | Đã sửa |
| -1102.5, -3699.8 | khối thấp hở chân 25 cm | hạ đáy xuống mặt đất | Đã sửa |
| -1114.3, -3711.2 | khối thấp hở chân 25 cm | hạ đáy xuống mặt đất | Đã sửa |
| -1155.7, -3751.5 | khối thấp hở chân 40 cm | thêm hai chân ghế | Đã sửa |
| -971.3, -3642.3 | khối thấp hở chân 30 cm | hạ đáy xuống mặt đất | Đã sửa |
| -974.8, -3641.5 | khối thấp hở chân 30 cm | hạ đáy xuống mặt đất | Đã sửa |
| -1198.8, -4500.6 | khối thấp hở chân 20 cm | hạ đáy xuống mặt đất | Đã sửa |
| -71, 2546.7 | khối thấp hở chân 20 cm | hạ đáy xuống mặt đất | Đã sửa |
| -154.3, 2949.3 | khối thấp hở chân 20 cm | hạ đáy xuống mặt đất | Đã sửa |
| -154.7, 2951.7 | khối thấp hở chân 20 cm | hạ đáy xuống mặt đất | Đã sửa |
| -155.1, 2953.8 | khối thấp hở chân 20 cm | hạ đáy xuống mặt đất | Đã sửa |
| -144.9, 3130.9 | khối thấp hở chân 40 cm | hạ đáy xuống mặt đất | Đã sửa |
| -158.5, 3125.1 | khối thấp hở chân 35 cm | thêm hai chân ghế | Đã sửa |
| -264.1, 3807 | khối thấp hở chân 20 cm | hạ đáy xuống mặt đất | Đã sửa |
| -243.2, 3707.6 | khối thấp hở chân 20 cm | hạ đáy xuống mặt đất | Đã sửa |
| -2161, -4165.3 | khối thấp hở chân 38 cm | thêm hai chân ghế | Đã sửa |
| -2172.3, -4157.4 | khối thấp hở chân 38 cm | thêm hai chân ghế | Đã sửa |
| -2272.1, -4101.9 | khối thấp hở chân 30 cm | hạ đáy xuống mặt đất | Đã sửa |
| -2265.3, -4093.7 | khối thấp hở chân 38 cm | thêm hai chân ghế | Đã sửa |
| -2264.8, -4092.9 | khối thấp hở chân 38 cm | thêm hai chân ghế | Đã sửa |
| -2316.6, -4056.9 | khối thấp hở chân 40 cm | thêm hai chân ghế | Đã sửa |
| -2978.2, -3957.5 | khối thấp hở chân 30 cm | hạ đáy xuống mặt đất | Đã sửa |
| -2787.9, -3969.2 | khối thấp hở chân 35 cm | thêm hai chân ghế | Đã sửa |
| -2422.2, -5854.5 | khối thấp hở chân 30 cm | hạ đáy xuống mặt đất | Đã sửa |
| -2420.5, -5856.2 | khối thấp hở chân 30 cm | hạ đáy xuống mặt đất | Đã sửa |
| -2090.3, 1491.9 | khối thấp hở chân 40 cm | thêm hai chân ghế | Đã sửa |
| -2091.7, 1493.7 | khối thấp hở chân 40 cm | thêm hai chân ghế | Đã sửa |
| -2485.1, 1822.8 | khối thấp hở chân 36 cm | thêm hai chân ghế | Đã sửa |
| -5224.9, -3209.3 | khối thấp hở chân 20 cm | hạ đáy xuống mặt đất | Đã sửa |
| -5054.6, -2532.1 | khối thấp hở chân 40 cm | hạ đáy xuống mặt đất | Đã sửa |
| -5025.2, -2781.4 | khối thấp hở chân 55 cm | hạ đáy xuống mặt đất | Đã sửa |
| -5139.6, -3639.9 | khối thấp hở chân 25 cm | hạ đáy xuống mặt đất | Đã sửa |
| -5141.4, -3638.5 | khối thấp hở chân 25 cm | hạ đáy xuống mặt đất | Đã sửa |
| -5158.4, -3637.3 | khối thấp hở chân 25 cm | hạ đáy xuống mặt đất | Đã sửa |
| -5160.2, -3635.8 | khối thấp hở chân 25 cm | hạ đáy xuống mặt đất | Đã sửa |
| -5162.8, -3636.6 | khối thấp hở chân 25 cm | hạ đáy xuống mặt đất | Đã sửa |
| -5165.2, -3635.1 | khối thấp hở chân 25 cm | hạ đáy xuống mặt đất | Đã sửa |
| -5168.3, -3635.9 | khối thấp hở chân 25 cm | hạ đáy xuống mặt đất | Đã sửa |
| -5170.7, -3634.3 | khối thấp hở chân 25 cm | hạ đáy xuống mặt đất | Đã sửa |
| -5173.3, -3635.2 | khối thấp hở chân 25 cm | hạ đáy xuống mặt đất | Đã sửa |
| -6092.9, -3535.4 | khối thấp hở chân 30 cm | hạ đáy xuống mặt đất | Đã sửa |
| -6071.5, -3958 | khối thấp hở chân 30 cm | hạ đáy xuống mặt đất | Đã sửa |
| -6568.8, 795.1 | khối thấp hở chân 30 cm | hạ đáy xuống mặt đất | Đã sửa |
| -7123.3, 4922.7 | khối thấp hở chân 30 cm | hạ đáy xuống mặt đất | Đã sửa |
| -7359.1, -3374.6 | khối thấp hở chân 20 cm | hạ đáy xuống mặt đất | Đã sửa |
| 409.4, -610.5 | khối thấp hở chân 20 cm | hạ đáy xuống mặt đất | Đã sửa |
| 174, -447.1 | khối thấp hở chân 60 cm | hạ đáy xuống mặt đất | Đã sửa |
| 544.7, -3555.8 | khối thấp hở chân 20 cm | hạ đáy xuống mặt đất | Đã sửa |

### Dây, tấm xuyên nhà: 55

| Tên vật thể / vị trí (x,z) | Lỗi hoặc điểm khác ảnh thật | Cách sửa | Trạng thái |
|---|---|---|---|
| 11.8, -401.9 | dây điện chạy xuyên nhà 5.5 m | cắt đoạn dây này | Đã sửa |
| -1008.4, -435.1 | dây điện chạy xuyên nhà 8.0 m | cắt đoạn dây này | Đã sửa |
| -1665.1, -581.3 | dây điện chạy xuyên nhà 12.5 m | cắt đoạn dây này | Đã sửa |
| -1588.3, -865.1 | dây điện chạy xuyên nhà 5.0 m | cắt đoạn dây này | Đã sửa |
| -1193.8, -1126.3 | dây điện chạy xuyên nhà 13.5 m | cắt đoạn dây này | Đã sửa |
| -7.5, -1562 | dây điện chạy xuyên nhà 5.5 m | cắt đoạn dây này | Đã sửa |
| -942.4, -1557 | dây điện chạy xuyên nhà 29.5 m | cắt đoạn dây này | Đã sửa |
| -914.5, -1482.6 | dây điện chạy xuyên nhà 31.0 m | cắt đoạn dây này | Đã sửa |
| -1572.7, -1530.5 | dây điện chạy xuyên nhà 10.0 m | cắt đoạn dây này | Đã sửa |
| -1535.2, -1621.6 | dây điện chạy xuyên nhà 20.5 m | cắt đoạn dây này | Đã sửa |
| -1062.6, -788.8 | dây điện chạy xuyên nhà 4.0 m | cắt đoạn dây này | Đã sửa |
| -1541.9, -1675.2 | dây điện chạy xuyên nhà 4.5 m | cắt đoạn dây này | Đã sửa |
| -1573.7, -1580.1 | dây điện chạy xuyên nhà 10.0 m | cắt đoạn dây này | Đã sửa |
| -1146.6, -2558.2 | dây điện chạy xuyên nhà 7.5 m | cắt đoạn dây này | Đã sửa |
| -1225.3, -2386.1 | dây điện chạy xuyên nhà 14.0 m | cắt đoạn dây này | Đã sửa |
| -950.3, -2376.3 | dây điện chạy xuyên nhà 19.5 m | cắt đoạn dây này | Đã sửa |
| -1055.6, -2406.8 | dây điện chạy xuyên nhà 2.5 m | cắt đoạn dây này | Đã sửa |
| -1345.3, -1821.7 | dây điện chạy xuyên nhà 6.5 m | cắt đoạn dây này | Đã sửa |
| -1479.7, -1492.9 | dây điện chạy xuyên nhà 14.0 m | cắt đoạn dây này | Đã sửa |
| -1685.2, -2164.9 | dây điện chạy xuyên nhà 6.0 m | cắt đoạn dây này | Đã sửa |
| -526.8, -4257.8 | dây điện chạy xuyên nhà 5.5 m | cắt đoạn dây này | Đã sửa |
| -1772.5, 1045.3 | dây điện chạy xuyên nhà 19.5 m | cắt đoạn dây này | Đã sửa |
| -1733.8, 1024 | dây điện chạy xuyên nhà 1.5 m | cắt đoạn dây này | Đã sửa |
| -1706.9, 1009.7 | dây điện chạy xuyên nhà 4.0 m | cắt đoạn dây này | Đã sửa |
| -76.6, 2136.6 | dây điện chạy xuyên nhà 14.5 m | cắt đoạn dây này | Đã sửa |
| -344.3, 1962.4 | dây điện chạy xuyên nhà 7.0 m | cắt đoạn dây này | Đã sửa |
| -379.8, 1957.8 | dây điện chạy xuyên nhà 6.0 m | cắt đoạn dây này | Đã sửa |
| -2389.8, -459.7 | dây điện chạy xuyên nhà 10.5 m | cắt đoạn dây này | Đã sửa |
| -1875.3, -1297.5 | dây điện chạy xuyên nhà 8.5 m | cắt đoạn dây này | Đã sửa |
| -1924, -534.6 | dây điện chạy xuyên nhà 7.0 m | cắt đoạn dây này | Đã sửa |
| -1927.9, -535.8 | dây điện chạy xuyên nhà 6.0 m | cắt đoạn dây này | Đã sửa |
| -3394.6, -1707.6 | dây điện chạy xuyên nhà 6.5 m | cắt đoạn dây này | Đã sửa |
| -2372.7, -1654.2 | dây điện chạy xuyên nhà 16.5 m | cắt đoạn dây này | Đã sửa |
| -1784.2, -2103.4 | dây điện chạy xuyên nhà 14.5 m | cắt đoạn dây này | Đã sửa |
| -3483.3, -2466.6 | dây điện chạy xuyên nhà 8.0 m | cắt đoạn dây này | Đã sửa |
| -2417.1, -3981.9 | dây điện chạy xuyên nhà 13.0 m | cắt đoạn dây này | Đã sửa |
| -2606.8, -3945.2 | dây điện chạy xuyên nhà 3.5 m | cắt đoạn dây này | Đã sửa |
| -2483.7, 1835.6 | dây điện chạy xuyên nhà 9.0 m | cắt đoạn dây này | Đã sửa |
| -2582.5, 1906.5 | dây điện chạy xuyên nhà 14.0 m | cắt đoạn dây này | Đã sửa |
| -3683.1, -1666.4 | dây điện chạy xuyên nhà 7.0 m | cắt đoạn dây này | Đã sửa |
| -3672.5, -1583.8 | dây điện chạy xuyên nhà 12.0 m | cắt đoạn dây này | Đã sửa |
| -3827.6, -1599.3 | dây điện chạy xuyên nhà 7.0 m | cắt đoạn dây này | Đã sửa |
| -3719, -1643.2 | dây điện chạy xuyên nhà 3.0 m | cắt đoạn dây này | Đã sửa |
| -3609.9, -2487 | dây điện chạy xuyên nhà 6.5 m | cắt đoạn dây này | Đã sửa |
| -4762.7, -3017.2 | dây điện chạy xuyên nhà 5.5 m | cắt đoạn dây này | Đã sửa |
| -4783.1, -3019.8 | dây điện chạy xuyên nhà 1.5 m | cắt đoạn dây này | Đã sửa |
| -5243.4, -3186.7 | dây điện chạy xuyên nhà 7.5 m | cắt đoạn dây này | Đã sửa |
| -5160.9, -3258 | dây điện chạy xuyên nhà 2.0 m | cắt đoạn dây này | Đã sửa |
| -4745, -3330 | dây điện chạy xuyên nhà 5.5 m | cắt đoạn dây này | Đã sửa |
| -4913.5, -2836.3 | dây điện chạy xuyên nhà 4.0 m | cắt đoạn dây này | Đã sửa |
| -4909.4, -2943.8 | dây điện chạy xuyên nhà 7.0 m | cắt đoạn dây này | Đã sửa |
| -5830.3, -2151.3 | dây điện chạy xuyên nhà 5.0 m | cắt đoạn dây này | Đã sửa |
| -5473.7, 833.9 | dây điện chạy xuyên nhà 2.0 m | cắt đoạn dây này | Đã sửa |
| -5586.2, 5465.5 | dây điện chạy xuyên nhà 10.5 m | cắt đoạn dây này | Đã sửa |
| -7349.9, 1216.6 | dây điện chạy xuyên nhà 4.5 m | cắt đoạn dây này | Đã sửa |

