# Giáo viên, điện thoại, micro

## 1. Điền tên giáo viên
Mở `client/js/teachers-data.js`, điền tên vào trường `name` của từng môn (để trống thì hiện "Cô giáo Toán"…):

```js
{ id: 'toan', subject: 'Toán', title: 'Cô', name: 'Nguyễn Thị Lan', ... }
```
Đổi `title` giữa `'Cô'` / `'Thầy'` thì nhớ đổi luôn `girl: true/false` trong `look` để trang phục khớp.

## 2. Claude AI trong game (giáo viên, máy tính phòng Tin học, điện thoại)
Khi đã bật (bước dưới), Claude trả lời ở mọi nơi:
- **Giáo viên**: nhấn E để trò chuyện, hỏi bất cứ điều gì (cả ngoài môn).
- **Máy tính phòng Tin học**: ngồi vào máy, mở ứng dụng **✳ Claude** (mở sẵn) – hỏi đáp, giải bài từng bước, viết văn, lập trình,
  hiện công thức, bảng, mã nguồn; có lịch sử trò chuyện; tự tra cứu web nếu tài khoản API cho phép (kèm nguồn).
- **Điện thoại**: ứng dụng **✳ Claude** trên màn hình chính (dùng chung lịch sử với máy tính).

## Cách bật Claude
Không cấu hình gì: giáo viên vẫn trò chuyện, giải phương trình bậc 1–2, tính khối lượng mol, tra kiến thức theo môn,
tìm bài có lời giải trong bộ đề và ra bài trắc nghiệm (file `client/js/tutor.js`).

Muốn giáo viên trả lời **mọi câu hỏi** (bằng Claude):
1. Tạo API key ở https://platform.claude.com (mục API keys) và nạp credit.
2. Trên Render → service **tung-thien-study** → **Environment** → thêm biến `ANTHROPIC_API_KEY` = key vừa tạo → Save (Render tự khởi động lại).
3. (Tùy chọn) `AI_DAILY_LIMIT` = số câu hỏi tối đa mỗi ngày cho cả trường (mặc định 2000).

Mỗi học sinh hỏi tối đa 1 câu / 2 giây và 40 câu / 10 phút. Không bao giờ đưa key lên GitHub.

## 3. Điện thoại và micro
- Mua điện thoại ở cửa hàng **Điện thoại** trên phố trước cổng → nhấn **P** để mở máy: gọi bạn đang online (gọi bằng giọng nói), gọi giáo viên (hỏi bài), máy tính, máy ảnh, đồng hồ.
- Nhấn **B** để bật/tắt micro: người trong khoảng 30 m nghe được bạn, càng xa càng nhỏ.
- Âm thanh đi thẳng giữa hai máy (WebRTC). Một số mạng chặn kết nối trực tiếp (mạng công ty/trường học khắt khe) thì có thể không nghe được – khi đó cần thêm máy chủ TURN.
