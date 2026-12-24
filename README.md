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
│  ├─ js/citadel.js, village.js, landmarks.js, heritage/   Thành cổ, làng Đường Lâm, đình, chùa, nhà thờ, bến xe, chợ
│  ├─ js/nt/                Ngã tư Viện 105: mặt đường, đèn và xe, cửa hàng vào được, bệnh viện, chung cư cho thuê, cầu cong, dải phân cách, hai cây xăng, tường và cổng Học viện, trường Trung Sơn Trầm (số đo ở plan.js, acadplan.js), bốn chốt CSGT và ba công an đi tuần (vị trí ở chotplan.js)
│  ├─ js/fuelcfg.js, fuel.js  Xăng: mọi con số (giá, bình, mức cảnh báo) ở fuelcfg.js; đồng hồ, bơm, gọi cứu hộ ở fuel.js
│  ├─ js/carcfg.js           Va chạm, đền tiền: mọi con số (giá, thời gian đuổi, tỉ lệ tài xế ẩu)
│  ├─ js/crash.js, bodies.js, heed.js  Xe đâm nhau, đâm người, đứng lên xe (claims.js: bắt được mới phải đền); xe tự chạy nhìn đường và vòng qua xe đỗ
│  ├─ js/carpark.js          Xe đỗ đâu nằm đó, gọi là xe hiện ra ngay
│  ├─ js/daytime.js          Ngày đêm: 24 phút = 1 ngày (16 phút sáng, 8 phút tối), ai cũng thấy cùng một giờ
│  ├─ js/water.js, fields.js, trees.js, weather.js, season.js, haze.js, horizon.js   Sông hồ, ruộng, cây, thời tiết, đường chân trời
│  ├─ js/places.js, arrival.js, minimap.js   Điểm dịch chuyển, chỗ đứng khi tới nơi, bản đồ nhỏ
│  ├─ js/refcam.js           Phím F9: phủ ảnh chụp thật lên khung hình để so
│  ├─ data/region/           Dữ liệu bản đồ đã xử lý, chia ô (OpenStreetMap, ODbL)
│  ├─ js/buildings.js        Bộ dựng dãy nhà 4 tầng (hành lang, phòng, cầu thang, mái, lam)
│  ├─ js/kit.js              Gộp hình học, instancing, va chạm OBB, sàn nhiều tầng/cầu thang
│  ├─ js/map.js              Bản đồ tổng mặt bằng (phím M) + dịch chuyển nhanh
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
```

Nếu chỉ sửa một khu: tạo lại vào thư mục khác rồi chạy `node tools/keep-rows.mjs <bản cũ> <bản mới> <nơi ghi>` để các dãy nhà ở nơi khác giữ nguyên.

- `tools/survey/*.mjs`: từng ngôi nhà trên các phố đã xem trong Street View, và các công trình dựng riêng.
- Phím **F3** hiện số khung hình mỗi giây, số lệnh vẽ, tọa độ. Phím **F9** phủ ảnh trong `reference/` lên khung hình để so; cách đặt tên ảnh xem [reference/README.md](reference/README.md).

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
