# Tùng Thiện Study – game 3D học nhóm co-op

Game 3D nhiều người chơi: học sinh vào chung một phòng trong khuôn viên trường THPT Tùng Thiện (Sơn Tây, Hà Nội) và cùng giải câu hỏi ôn thi.

> Khuôn viên được dựng theo **mặt bằng và phối cảnh trên biển dự án** *Xây dựng Trường THPT Tùng Thiện* (hai dãy lớp học gấp khúc đối xứng, nhà hiệu bộ mặt cong có sân trong, khối bộ môn, nhà đa năng, sân bóng, vườn, cổng 1 và C, nhà xe). Kích thước đo bằng mắt từ biển nên chỉ gần đúng; số liệu bố cục nằm ở `client/js/campusplan.js`, nguồn và chỗ tự chọn ghi trong `MAP-NGUON-DU-LIEU.md`.

## Công nghệ

| Phần | Công nghệ | Lý do |
|---|---|---|
| Đồ họa 3D | three.js r170 (WebGL2), PBR, ACES tone mapping, shadow map, GTAO + Bloom | Chạy trên trình duyệt lẫn Electron, nhẹ với laptop tầm trung |
| Công thức toán | KaTeX | Hiển thị LaTeX nhanh, không cần mạng |
| Máy chủ | Node.js + `ws` (WebSocket) | Server quyết định đáp án, điểm, giờ; client không thể gian lận đáp án |
| Bản cài đặt | Electron + electron-builder (NSIS → `Setup.exe`) | Tải về, cài đặt, chơi online |
| Âm thanh | Web Audio tự tổng hợp | Không cần file âm thanh |
| Texture | Vẽ thủ tục bằng canvas (gỗ, gạch men, sơn, bảng phấn…) | Không cần file ảnh, dung lượng nhỏ |

## Cấu trúc thư mục

```
tung-thien-study/
├─ server/server.js          Máy chủ phòng chơi (HTTP tĩnh + WebSocket /ws)
├─ client/                   Toàn bộ game (chạy trên web hoặc bên trong exe)
│  ├─ index.html, css/hud.css
│  ├─ js/main.js             Khởi động, vòng lặp, nối mạng ↔ HUD
│  ├─ js/geo.js              Đổi kinh vĩ độ ↔ tọa độ trong game (chỗ duy nhất)
│  ├─ js/campusplan.js       Mặt bằng khuôn viên: các khối nhà, sân, vườn
│  ├─ js/world.js            Vật liệu, nội thất từng phòng, bóng, cổng và hàng rào
│  ├─ js/campus*.js          Chi tiết khuôn viên: cây theo loài, cổng – hàng rào, sảnh chính, sân – vườn, hành lang – lớp học, phòng chức năng, sân thể thao, nhà xe – khán đài
│  ├─ js/region.js, town.js  Nạp từng ô bản đồ Sơn Tây quanh người chơi và dựng đường, vỉa hè, nhà, cây
│  ├─ js/housebits.js, housetiles.js, streetbits.js   Nhà ống, mặt tiền, vỉa hè, cột điện
│  ├─ js/openland.js, landuse.js   Đất trống: màu đất, vườn quanh nhà, luống rau, bụi, sân và lối ra cổng (đoán)
│  ├─ js/citadel.js, village.js, landmarks.js, heritage/   Thành cổ, làng Đường Lâm, đình, chùa, nhà thờ, bến xe, chợ
│  ├─ js/nt/                Ngã tư Viện 105: mặt đường, đèn và xe, cửa hàng vào được, bệnh viện, chung cư cho thuê, cầu cong, dải phân cách, hai cây xăng, tường và cổng Học viện, trường Trung Sơn Trầm (số đo ở plan.js, acadplan.js), bốn chốt CSGT và ba công an đi tuần (vị trí ở chotplan.js)
│  ├─ js/fuelcfg.js, fuel.js  Xăng: mọi con số (giá, bình, mức cảnh báo) ở fuelcfg.js; đồng hồ, bơm, gọi cứu hộ ở fuel.js
│  ├─ js/carcfg.js           Va chạm, đền tiền: mọi con số (giá, thời gian đuổi, tỉ lệ tài xế ẩu)
│  ├─ js/crash.js, bodies.js, heed.js, narrow.js  Xe đâm nhau, đâm người, đứng lên xe (claims.js: bắt được mới phải đền); xe tự chạy nhìn đường, vòng qua xe đỗ, nhường nhau ở chỗ hẹp (narrow.js: ĐT416)
│  ├─ js/badminton.js        Cầu lông ở nhà thi đấu (Trung tâm Văn hóa – Thể thao): đường cầu bay, luật tính điểm, máy chơi ba mức, đấu hai người (người chờ sân là trọng tài, server chỉ kiểm tra và chuyển tin `bd`)
│  ├─ js/carpark.js          Xe đỗ đâu nằm đó, gọi là xe hiện ra ngay
│  ├─ js/daytime.js          Ngày đêm: 24 phút = 1 ngày (16 phút sáng, 8 phút tối), ai cũng thấy cùng một giờ
│  ├─ js/headlights.js       Đèn xe ban đêm: đèn pha, đèn hậu, vệt sáng trên mặt đường (không thêm nguồn sáng nào của three.js; xe đỗ không sáng)
│  ├─ js/water.js, fields.js, trees.js, weather.js, season.js, haze.js, horizon.js   Sông hồ, ruộng, cây, thời tiết, đường chân trời
│  ├─ js/dike.js, dikeland.js  Đê sông Hồng: thân đê, đường trên mặt đê, dốc lên đê; dikeland.js cho biết mặt đất cao bao nhiêu
│  ├─ js/places.js, arrival.js, minimap.js   Điểm dịch chuyển, chỗ đứng khi tới nơi, bản đồ nhỏ
│  ├─ js/refcam.js           Phím F9: phủ ảnh chụp thật lên khung hình để so
│  ├─ data/region/           Dữ liệu bản đồ đã xử lý, chia ô (OpenStreetMap, ODbL)
│  ├─ js/buildings.js        Bộ dựng dãy nhà 4 tầng (hành lang, phòng, cầu thang, mái, lam)
│  ├─ js/kit.js              Gộp hình học, instancing, va chạm OBB, sàn nhiều tầng/cầu thang
│  ├─ js/map.js              Bản đồ tổng mặt bằng (phím M) + dịch chuyển nhanh
│  ├─ js/mapedge.js          Cho bản đồ phím M: phần sông và quốc lộ kéo tới mép khung, vị trí đúng của ba tên làng, Đập Đồng Mô
│  ├─ js/lighting.js         Bầu trời, nắng, tia nắng, bụi; ngày đêm tự luân phiên theo js/daytime.js (24 phút = 1 ngày)
│  ├─ js/graphics.js         Renderer + preset Thấp/Trung bình/Cao/Rất cao
│  ├─ js/player.js           Di chuyển, va chạm, ngồi ghế, góc nhìn 1/3
│  ├─ js/avatars.js          Nhân vật hình nhân xanh bóng, bảng tên, biểu cảm
│  ├─ js/study.js            Bảng học tập (thiết lập, câu hỏi, giải thích, tổng kết)
│  ├─ js/scratchpad.js       Ghi chú chung + bảng nháp vẽ chung
│  ├─ js/net.js, audio.js, mathtext.js, textures.js, config.js
│  ├─ shared/questionSchema.js   Kiểm tra bộ câu hỏi, chấm đáp án (dùng chung client + server)
│  ├─ questions/sample-pack.json Bộ câu hỏi mẫu
│  └─ vendor/                (tự sinh khi npm install: three + katex)
├─ desktop/                  (bước tiếp theo) Electron main process
├─ tools/                    Tạo dữ liệu bản đồ (xem mục "Bản đồ Sơn Tây")
├─ reference/                Chỗ bỏ ảnh chụp thật để so với game
└─ scripts/vendor.mjs
```

## Bản đồ Sơn Tây

Đường, nhà, hồ ao và tên gọi: © OpenStreetMap contributors (ODbL). Nguồn của từng công trình nằm trong [MAP-NGUON-DU-LIEU.md](MAP-NGUON-DU-LIEU.md), chỗ còn thiếu ảnh nằm trong [TODO-tham-chieu.md](TODO-tham-chieu.md).

Game chỉ đọc tệp tĩnh trong `client/data/region/`. Muốn tạo lại từ đầu:

```powershell
node tools/fetch-osm.js
node tools/bake-region.mjs data/osm client/data/region
node tools/clear-roads.mjs client/data/region
node tools/apply-survey.mjs client/data/region
node tools/fill-houses.mjs data/osm client/data/region
node tools/fix-roads.mjs client/data/region
node tools/dike.mjs client/data/region
node tools/real-houses.mjs data/osm client/data/region <các tệp đường viền nhà>
node tools/road-looks.mjs client/data/region
node tools/fit-roads.mjs client/data/region
node tools/dung-tay.mjs client/data/region
node tools/sua-ban-do.mjs client/data/region
node tools/nosv.mjs client/data/region <thư mục sua-ban-do> --ghi
node tools/sua-cau-truc.mjs client/data/region
```

`fix-roads`, `dike`, `road-looks` và `fit-roads` chỉ cần thư mục `client/data/region/`, chạy nhiều lần vẫn ra một kết quả. **Cứ thêm phố, nhà hay dãy nhà vào dữ liệu thì chạy lại các bước từ `fix-roads` trở đi**, theo đúng thứ tự:

- `tools/fix-roads.mjs`: ĐT 416 rộng 6,5 m (hai làn) trên cả tuyến; nối hai ngõ quanh Nhà thờ Sơn Lộc.
- `tools/dike.mjs`: đắp đê sông Hồng từ Phú Thịnh tới phố Lê Lợi, kèm dốc cho từng phố lên đê; ghi mặt cắt vào `client/data/dike.json`. Nhà tự điền và tường rào nằm trong thân đê được bỏ đi, nhà có trên bản đồ thì mái đê thu hẹp để tránh.

- `tools/real-houses.mjs`: bỏ mọi nhà tự điền, đặt nhà vào đúng chỗ có mái nhà trên đường viền Google Open Buildings; số tầng, màu, cửa là đoán.
- `tools/dung-tay.mjs`: những chỗ dựng tay theo `sua-ban-do/PROMPT.md` (mỗi phần một tệp trong `tools/dung/`). Bước này thêm đồ vào dữ liệu, nên chỉ chạy một lần trên dữ liệu vừa ra khỏi `fit-roads`.
- `tools/sua-cau-truc.mjs`: chạy sau cùng. Tách nhà chồng nhau, dời bờ ao khỏi nhà, thêm cột cho biển và mái lơ lửng, bỏ vật mọc trong nhà, cắt dây xuyên nhà. Kiểm tra bằng `tools/quet-cau-truc.mjs`, lập bảng bằng `tools/bang-loi.mjs`.
- `tools/sua-ban-do.mjs`: Dời cột, đèn, cây, vật ra khỏi lòng đường, cắt tường, bỏ nhà chồng nhau, vuốt chỗ đổi bề rộng; ghi mọi thay đổi vào `tools/kiem/ds-sua.json`. Kiểm tra lại bằng `tools/kiem/kiem-tra.mjs`.
- `tools/fit-roads.mjs`: bề rộng đường đo ở một chỗ được dùng cho cả phố; đoạn nào nhà đứng sát hơn thì đường thu lại, nhà đoán còn chạm đường, nước hay nhà khác thì thu nhỏ hoặc bỏ.

Nếu chỉ sửa một khu: tạo lại vào thư mục khác rồi chạy `node tools/keep-rows.mjs <bản cũ> <bản mới> <nơi ghi>` để các dãy nhà ở nơi khác giữ nguyên.

- `tools/survey/*.mjs`: từng ngôi nhà trên các phố đã xem trong Street View, và các công trình dựng riêng.
- Phím **F3** hiện số khung hình mỗi giây, số lệnh vẽ, tọa độ. Phím **F9** phủ ảnh trong `reference/` lên khung hình để so; cách đặt tên ảnh xem [reference/README.md](reference/README.md).

### Diện mạo đường phố (cây, vỉa hè, vạch, đèn, dải phân cách, rào, đất hai bên)

Danh sách ở `tools/road-looks.json`, ghi vào ô bản đồ bằng `node tools/road-looks.mjs client/data/region` (chạy sau `real-houses.mjs`, trước `fit-roads.mjs`, chạy lại bao nhiêu lần cũng ra một kết quả; mỗi lần chạy nó gỡ hết những gì mình đã ghi rồi ghi lại). Đường nào không có trong danh sách thì `looks()` trong `client/js/streetbits.js` tự chọn: trong nội thị lát gạch xi măng cũ, ngoài nội thị là lề đất (có nhà) hoặc lề cỏ (không nhà), không bó vỉa.

Mỗi dòng là `[chỗ nào, diện mạo]`, dòng sau đè lên dòng trước, từng chữ một. Dòng chỉ có chữ là ghi chú.

| Chỗ nào | Nghĩa |
|---|---|
| `"Phố Lê Lợi"` | cả phố |
| `{ "name": "Phố Cổng Ô", "at": [vĩ độ, kinh độ, bán kính m] }` | chỉ đoạn trong vòng tròn; bỏ `name` thì lấy mọi đường rộng từ `min` mét (mặc định 5) |
| `{ "name": "…", "area": [[vĩ độ, kinh độ], …] }` | chỉ đoạn trong hình vẽ |
| `{ "name": "", "via": [[vĩ độ, kinh độ], …] }` | đường **không tên**: lối ngắn nhất qua các điểm này, đoạn thừa ở hai đầu được cắt ra. `"name": ""` đi với `at` hay `area` thì lấy mọi đường không tên trong đó; thêm `"h": hướng` để chỉ lấy đường chạy theo hướng ấy, `"wide": [từ, đến]` để chỉ lấy đường rộng chừng đó trên bản đồ |
| `"camp"`, `{ "area": [[…], …] }` | đất quân đội: chỉ có cỏ và cây, không ruộng, không vườn |
| `"fence"`, `{ "k", "h", "c", "line": [[vĩ độ, kinh độ], …] }` | một đoạn rào đứng riêng |
| `"land"`, `{ "k", "area": [[…], …] }` | một mảnh đất (loại như `ld`) |
| `"plant"`, `{ "k": loài, "s": cỡ, "y": cao chân, "at": [[…], …] }` | cây lẻ |
| `"lamp"`, `{ "k": "one" hoặc "two", "h": hướng la bàn của cần đèn, "at": [[…], …] }` | đèn lẻ |

Chữ dùng trong diện mạo. Trong ô bản đồ chúng nằm ở `r.sf` của từng đường. Chữ có dấu ★ nhận một giá trị cho cả hai bên, hoặc `[trái, phải]` nhìn theo chiều đường; trong danh sách viết `chữ@N`, `@E`, `@S`, `@W` để chỉ bên quay về hướng bắc, đông, nam, tây. Đường đôi: mỗi nửa chỉ có bên phải (phía ngoài).

| Chữ | Giá trị | Bỏ trống thì |
|---|---|---|
| `pv` ★ vỉa hè | `paver` gạch xi măng cũ xám–đỏ nhạt · `brick` gạch đỏ cũ · `worm` gạch con sâu · `terrazzo` · `stone` đá xám · `concrete` bê tông · `checker` ô đỏ trắng (chỉ nơi có thật) · `asphalt` nhựa tràn ra · `earth` lề đất · `grass` lề cỏ · `none` | như trên |
| `vw` ★ | bề rộng vỉa hè hay lề, mét | 2,35 · đất 2,6 · cỏ 0,9 |
| `w` | bề rộng mặt đường, mét (bề rộng cũ giữ ở `w0`) | như bản đồ |
| `su` mặt đường | `asphalt` nhựa · `concrete` bê tông · `earth` đường đất hai vệt bánh, cỏ ở giữa | bê tông ở ngõ và đường không tên từ 5,5 m trở xuống, còn lại là nhựa |
| `ln` | tổng số làn vẽ vạch | đường đôi: rộng/3,5; từ 14 m: 4; còn lại 2 |
| `cl` vạch giữa | `y` vàng đứt · `yy` vàng đôi liền · `ys` vàng liền · `w` trắng đứt · `0` không | `y` từ 8 m, `yy` từ 14 m |
| `ed` | `1` vạch trắng sát mép | `1` ở đường ngoài nội thị từ 9 m |
| `sp` | `[[vĩ độ, kinh độ], …]` cụm gờ giảm tốc vàng (7 vạch) | không |
| `zb`, `za` | `[[vĩ độ, kinh độ], …]` vạch sang đường đúng chỗ; `za: 0` bỏ các vạch tự đặt ở ngã ba, ngã tư | tự đặt |
| `tr` ★ cây | tên loài, nhiều loài cách nhau dấu phẩy, `0` không trồng | cách 17 m so le, mỗi phố một loài |
| `td` ★, `ts` ★, `to` | khoảng cách cây, cỡ cây, cây cách mép đường bao nhiêu mét | 9 · 1,15 · 1,15 (lề đất 1,7) |
| `lp`, `ls` | `one` cột một cần · `two` đèn hai nhánh ở dải phân cách · `foot` như `two`, chân cột đúc nở · `pole` cần đèn trên cột điện · `0`; khoảng cách | đường đôi `two`, phố thường `pole`; 34 m |
| `pw` cột điện | `0` không · `1` thường · `2` nhiều bó cáp · `3` cột cao 11,5 m | `1` |
| `md` dải phân cách, cách nhau dấu phẩy | cây: `hedge` hàng rào cắt thấp, `round` bụi tròn, `flower` bụi hoa, `cycad` vạn tuế, `palm` cụm cọ · nền: `grass`, `earth`, `stone` · bó vỉa đỏ trắng: `rw` · chỉ khối bê tông đỏ trắng: `block` · hai hàng rào thấp, đất trống ở giữa: `rows` · mép lá cao bao nhiêu cm so với mặt đường: `h35`…`h60` · bó vỉa đỏ trắng chỉ ở 7 m cuối: `rwe` · bụi cắt tròn xanh: `clip`, đỏ sẫm: `red` | `hedge,round,flower` |
| `fc` ★ rào dọc đường | `camp` tường vàng doanh trại · `brick` gạch trần · `bougain` hoa giấy · `site` tôn công trường · `barrier` khối đỏ trắng · `arrows` khối đỏ trắng có biển mũi tên xanh (cho thêm màu riêng: khối xi măng trơn, khối nào cũng có biển) · `laterite` đá ong thấp · `rail` tường thấp song sắt · `gate` cổng sắt xanh · `blocks` gạch xi măng trần · `bricks` gạch · `net` lưới thép · `vine` dây leo (không chặn người). Tự chừa chỗ có nhà và lối rẽ | không |
| `fo` ★, `fh` ★, `fk` ★ | rào cách mép đường, cao, màu | sát vỉa hè, cỡ và màu riêng của từng loại |
| `ld` ★, `lw` ★ | đất sau lề: `veg` luống rau · `rice` ruộng nước · `scrub` bụi rậm · `banana` · `papaya` · `garden` vườn lẫn · `wood` cây rậm · `earth` sân đất · `grass` · hoặc tên một loài cây; sâu bao nhiêu mét. Tự chừa nhà và đường | không · 14 |

Loài cây: `sau` sấu, `xacu` xà cừ, `bang` bàng (xanh quanh năm), `bangdo` bàng đỏ lá mùa đông, `phuong` phượng (hoa đỏ tháng 5–7), `muong` muồng, `hoangyen` muồng hoàng yến (rộ tháng 5–7, quanh năm có vài chùm), `keo`, `bachtan` bách tán, `tung`, `lim`, `da`, `tre`, `nhan`, `vai`, `mit`, `xoai`, `banglang`, `chuoi`, `dudu`, `cau`, `cauvua`, `co` cụm cọ 3 thân, `co2` cụm 2 thân, `cauvang` cau cảnh, `troila` cây trụi lá, `caynon` cây non có cọc chống, `vantue`, `buitron`, `buihoa`, `bui`, `hoagiay`, `giay` cây hoa giấy lớn, `buicat` bụi cắt tròn, `buido` bụi cắt tròn đỏ sẫm. Thêm loài mới thì nhớ tấm ảnh cây ở xa chỉ chứa 40 loài.

Ngoài `r.sf`, công cụ còn ghi vào từng ô: `fn` rào `[loại, cao, màu, x, z, x, z…]`, `ld` mảnh đất và `lr` đất dọc đường đã cắt nhỏ `[loại, [x, z], …]`, `pl` cây lẻ `[x, z, loài, cỡ, cao chân]`, `us` đất trống, `lt` đèn lẻ `[x, z, góc, loại]` (tọa độ tính bằng phần mười mét).

**Đường không tên** mà danh sách không nói bề rộng thì công cụ tự đặt theo luật chung, rút từ khoảng ba mươi chỗ đã nhìn: ngoài nội thị đường 5,5 m trên bản đồ thành ngõ bê tông 3,4 m, đường 9 và 11 m thành 5 m, đường mòn 3 m xa nhà thành đường đất. Đây là **đoán** cho từng ngõ cụ thể; bề rộng cũ vẫn giữ ở `w0`.

**Đất trống** (nơi bản đồ và khảo sát đều không nói gì): công cụ chia mỗi ô 300 m thành 15 × 15 ô vuông 20 m và ghi một chữ cho mỗi ô vuông vào `us` (`client/js/landuse.js`), tính từ ruộng, rừng, ao đã vẽ, khoảng cách tới nhà gần nhất, độ cao và đất quân đội: `g` vườn quanh nhà làng, `h` vài cây quanh nhà đứng giữa đồng, `f` ruộng, `s` cỏ và bụi, `w` rừng thưa trên đồi, `t` sân vườn trong phố, `l` đất trống trong phố, `y` đất quân đội, `.` đã có thứ khác. `client/js/openland.js` dựng cây, luống rau, sân, lối ra cổng và màu đất theo các chữ đó. Tất cả là **đoán theo vị trí**, mọi người chơi thấy như nhau, và không đặt lên đường, nhà, nước, quảng trường, sân bóng, chỗ đã khảo sát hay khuôn viên trường. Muốn một đoạn đường đúng như ngoài đời thì ghi `ld` cho đường đó: phần đoán tự lùi ra.

Trong phiếu khảo sát (`tools/survey/*.mjs`), rào lấy từ `survey-kit.mjs`: `...fence('camp', 0, 140, 9.2, { gates: [[60, 66]] })` trong `boxes`, hoặc `campWall`, `brickWall`, `flowerWall`, `siteFence`, `barriers`, `lateriteWall`, `ironGate`.

Mới trong phiếu khảo sát từ Đợt 2 (nghĩa đầy đủ ở đầu `tools/apply-survey.mjs`; gõ sai tên lựa chọn của nhà thì công cụ dừng lại và báo):

- `poles`: cột điện đứng đúng chỗ đã thấy, có dây nối; phố đó phải đặt `pw: 0` và ghi đủ mọi cột.
- Giá trị thứ năm trong `med`, `strips`: `{ shut: 1 }` không bao giờ hở, `{ open: 1 }` chỗ hở thật, `{ head: … }` biển ở đầu dải.
- `mouths`: bề rộng thật của miệng ngõ `[bên, mét, rộng, dời tới?]`.
- Nhà: phần `{ … }` cuối dòng có thêm `rail` lan can, `flank` tường hông, `gab` đầu hồi, `top` sân thượng, `bal` ban công, `h` chiều cao tầng, `low` màu tầng trệt.

Từ Đợt 4, cho làng cổ Đường Lâm:

- Nhà: `old: 'ong' | 'gach' | 'wash'` là nhà ngói cổ một tầng (đá ong, gạch trần, trát vôi), thêm được `{ h, slope, porch, door, win }`.
- `lanewalls`: tường dọc ngõ `[mét đầu, mét cuối, cách tim, loại, cao, { col, cope, e1 }]`; `yardgates`: cổng nhỏ của từng nhà. Đoạn nào có hai mục này thì tường, cổng, cây do máy tự xếp ở đó tự mất.
- `su: 'brick'` trong `tools/road-looks.json`: mặt ngõ lát gạch. Vỉa hè (`pave`) không vẽ trong các ô làng.
- Khi nhảy tới nơi mới, card đồ họa soạn xong cách vẽ rồi màn chờ mới mở (`compiled` trong `graphics.js`, gọi ở cuối `ensureAround` trong `region.js`).

Từ Đợt 5, cho các đường cửa ngõ:

- Đường có dải phân cách (mỗi chiều là một đường một chiều trong bản đồ): số làn tính theo bề rộng thật, 7 m là 2 làn (`ln` trong `client/js/streetbits.js`), dù OpenStreetMap ghi 4 làn cho cả hai chiều.
- Phiếu trong `tools/survey/` đọc theo thứ tự tên tệp; ô `drop` của tệp đọc sau xóa cả nhà do tệp đọc trước viết. Vì vậy căn nhà ở góc La Thành – Trưng Vương nằm riêng trong `pho-trung-vuong_goc-la-thanh.mjs`.

Từ Đợt 6, các đường vùng ngoài nằm ở `tools/survey/d6-*.mjs`. Đoạn mã `LANES6` cuối vài tệp chừa lối cho ngõ đi qua tường; `tools/fit-roads.mjs` bỏ cột đèn cũ đứng trên mặt đường. Các đường nhỏ và không tên (30/12/2026) nằm trong các tệp `d6-<chữ><số>-*.mjs`, ví dụ `d6-q01-1.mjs`; tệp có `-tim`, `-ngo` hay `-0-` trong tên giữ tim đường dùng chung, phải đi cùng các tệp còn lại.

Từ Đợt 7, cho bản đồ phím M:

- Khung toàn vùng cố định, tính bằng mét quanh trường. Canvas vẽ theo cỡ hiển thị nhân mật độ điểm ảnh, chữ từ 12 px.
- Các chấm sát nhau gom thành vòng tròn có số; bấm vào thì phóng to. Bấm chữ của một nơi thì tới nơi đó.
- Tên dài có ô `short` trong `client/js/places.js` để hiện trên bản đồ.
- `client/js/mapedge.js` chỉ dùng để vẽ bản đồ, không dựng gì trong thế giới 3D.

## Đồng bộ nhiều người chơi

- **Server quyết định** phòng, chủ phòng, bộ câu hỏi, phiên học, phiếu bầu, điểm và đồng hồ. Trong lúc trả lời, client chỉ nhận câu hỏi đã bỏ đáp án (`publicQuestion`). Đáp án và lời giải chỉ được gửi xuống khi công bố kết quả.
- **Vị trí nhân vật**: client gửi `st` (vị trí, hướng nhìn, ghế đang ngồi) khi có thay đổi. Server gom lại và phát cho cả phòng 15 lần/giây. Client làm mượt chuyển động bằng nội suy.
- **Đáp án của đội** là phương án có nhiều phiếu nhất; nếu hòa thì lấy phương án được chọn trước. Server tự chốt khi mọi người đã chọn, khi hết giờ, hoặc khi chủ phòng bấm chốt.
- Các gói tin chính: `hello`, `welcome`, `join`, `leave`, `host`, `st`, `emote`, `pack`, `start`, `vote`, `hint`, `lock`, `next`, `end`, `reset`, `session`, `note`, `stroke`, `clearBoard`.

## Xăng

- Mọi xe trừ xe đạp dùng xăng. Dưới 20 % hiện cảnh báo, dưới 5 % đồng hồ nhấp nháy, hết xăng thì xe trôi rồi dừng.
- Đỗ cạnh trụ bơm ở cây xăng, bấm **E** để đổ đầy hoặc đổ theo số tiền. Hết xăng giữa đường thì gọi cứu hộ (50.000 đ, không đủ tiền thì miễn phí).
- Mức xăng của từng xe lưu cùng tài khoản. Xe có từ trước bắt đầu với bình đầy.

## Đâm xe và đền tiền
- Xe không hỏng. Ai đâm thì phải đền, nhưng **bắt được mới phải đền**.
- Bạn đâm xe tự chạy: tài xế xuống xe chạy bộ đuổi theo. Đứng lại hoặc đi chậm là bị bắt và phải đền, chạy xa khoảng 55 m là thoát.
- Xe tự chạy đâm bạn, hoặc đâm xe bạn đang đỗ: xe đó đứng lại vài giây rồi chạy mất. Xuống xe, chạy lại chỗ có dấu **!** nhấn **E** để bắt đền. Khoảng một phần tư tài xế chạy ẩu, dễ đâm vào người chơi.
- Người chơi đâm nhau cũng theo luật này: người bị đâm có 90 giây để xuống xe đuổi kịp.
- Xe đỗ đâu nằm đó, tải lại trang vẫn còn. Mở **Xe của bạn (X)** bấm **Gọi xe** là xe hiện ra ngay chỗ bạn đứng. Mỗi người chỉ có một xe ngoài đường: gọi xe khác thì xe cũ tự cất đi. Chỗ đỗ lưu cùng tài khoản.
- Nhảy lên đứng được trên nắp ca-pô, nóc xe, kể cả xe đang chạy.

## Chạy thử

```powershell
npm install
npm start
```

Mở http://localhost:3000. Người chơi cùng mạng Wi-Fi/LAN vào bằng `http://<IP-máy-chủ>:3000`.

Bản desktop (Electron, có sẵn máy chủ bên trong):

```powershell
npm run electron:install
npm run desktop
```

Tạo file cài đặt `dist\TungThienStudy-Setup-<phiên bản>.exe` bằng `npm run dist`. Cách đưa máy chủ lên mạng và gắn vào bản `.exe`: xem [DEPLOY.md](DEPLOY.md).

## Bộ câu hỏi

### Đề theo khối (10 / 11 / 12)

Màn hình bắt đầu có ô **Khối lớp**. Mỗi khối dùng một file riêng:

| Khối | File |
|---|---|
| 10 | `client/questions/khoi-10.json` |
| 11 | `client/questions/khoi-11.json` |
| 12 | `client/questions/khoi-12.json` |
| Tất cả | `client/questions/sample-pack.json` |

Để thêm đề của bạn, thêm câu vào mảng `"questions"` của file đúng khối, ghi `"grade": 10/11/12`, và khai báo môn mới trong `"subjects"`. Bản đã cài bằng Setup.exe: các file này nằm ở `<thư mục cài>\resources\app\client\questions\`. Máy tính phòng Tin (ngồi vào ghế → E) tra cứu được toàn bộ câu hỏi của cả 3 khối.

Trong game: bảng học tập → **Nạp / sửa bộ câu hỏi**. Có thể mở file JSON, sửa trực tiếp, kiểm tra lỗi, tải về và áp dụng cho phòng. Cấu trúc JSON xem `client/questions/sample-pack.json` và `client/shared/questionSchema.js`. Hỗ trợ các loại câu: `single`, `multiple`, `numeric` (có sai số), `text`, `boolean`; kèm gợi ý, lời giải từng bước và giới hạn thời gian.
