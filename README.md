# Tùng Thiện Study – game 3D học nhóm co-op

Game 3D nhiều người chơi: học sinh vào chung một phòng trong khuôn viên trường THPT Tùng Thiện (Sơn Tây, Hà Nội) và cùng giải câu hỏi ôn thi.

> Khuôn viên được dựng theo **Tổng mặt bằng** và phối cảnh dự án *Xây dựng Trường THPT Tùng Thiện* (khối 2, 3, 4, 5, 6, sảnh tròn, sân S, sân bóng T, vườn H, hồ, cổng 1 và C, nhà xe 8, 9). Đây là bản dựng thủ tục từ ảnh phối cảnh nên tỉ lệ và chi tiết chỉ gần đúng; số liệu bố cục nằm ở đầu `client/js/world.js` (`B4`, `NORTH`, `B2`, `B6`, `PITCH`…).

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
│  ├─ js/world.js            Toàn bộ khuôn viên: các khối nhà, sảnh tròn, sân, hồ, nội thất, bóng, bản đồ
│  ├─ js/buildings.js        Bộ dựng dãy nhà 4 tầng (hành lang, phòng, cầu thang, mái, lam)
│  ├─ js/kit.js              Gộp hình học, instancing, va chạm OBB, sàn nhiều tầng/cầu thang
│  ├─ js/map.js              Bản đồ tổng mặt bằng (phím M) + dịch chuyển nhanh
│  ├─ js/lighting.js         Bầu trời, nắng, tia nắng, bụi, 3 preset ánh sáng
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
└─ scripts/vendor.mjs
```

## Đồng bộ nhiều người chơi

- **Server quyết định** phòng, chủ phòng, bộ câu hỏi, phiên học, phiếu bầu, điểm và đồng hồ. Trong lúc trả lời, client chỉ nhận câu hỏi đã bỏ đáp án (`publicQuestion`). Đáp án và lời giải chỉ được gửi xuống khi công bố kết quả.
- **Vị trí nhân vật**: client gửi `st` (vị trí, hướng nhìn, ghế đang ngồi) khi có thay đổi. Server gom lại và phát cho cả phòng 15 lần/giây. Client làm mượt chuyển động bằng nội suy.
- **Đáp án của đội** là phương án có nhiều phiếu nhất; nếu hòa thì lấy phương án được chọn trước. Server tự chốt khi mọi người đã chọn, khi hết giờ, hoặc khi chủ phòng bấm chốt.
- Các gói tin chính: `hello`, `welcome`, `join`, `leave`, `host`, `st`, `emote`, `pack`, `start`, `vote`, `hint`, `lock`, `next`, `end`, `reset`, `session`, `note`, `stroke`, `clearBoard`.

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
