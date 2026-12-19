# Giáo viên, điện thoại, micro

## 1. Điền tên giáo viên
Mở `client/js/teachers-data.js`, điền tên vào trường `name` của từng môn (để trống thì hiện "Cô giáo Toán"…):

```js
{ id: 'toan', subject: 'Toán', title: 'Cô', name: 'Nguyễn Thị Lan', ... }
```
Đổi `title` giữa `'Cô'` / `'Thầy'` thì nhớ đổi luôn `girl: true/false` trong `look` để trang phục khớp.

## Google trong game
Ứng dụng 🌐 Google có trên máy tính phòng Tin học và điện thoại, không cần key. Kết quả Google mở ở thẻ mới (đã bật SafeSearch); phần “Xem nhanh” lấy từ Wikipedia tiếng Việt.

## 2. Gemini AI trong game (giáo viên, máy tính phòng Tin học, điện thoại)
Khi đã bật, Gemini trả lời ở: **giáo viên** (nhấn E), **máy tính phòng Tin học** (ứng dụng ✦ Gemini) và **điện thoại** (ứng dụng ✦ Gemini).
Chưa bật: giáo viên vẫn giải phương trình bậc 1–2, tính khối lượng mol, tra kiến thức, ra bài trắc nghiệm (file `client/js/tutor.js`).

Cách bật:
1. Người từ 18 tuổi trở lên tạo API key ở https://aistudio.google.com (mục API keys).
2. Trên Render → service **tung-thien-study** → **Environment** → thêm biến `GEMINI_API_KEY` = key vừa tạo → Save.
3. (Tùy chọn) `GEMINI_MODEL` = tên mô hình (mặc định `gemini-3.8-flash`); `AI_DAILY_LIMIT` = số câu hỏi tối đa mỗi ngày (mặc định 2000).

Lưu ý:
- Điều khoản Gemini API không cho dùng trong ứng dụng hướng tới hoặc nhiều khả năng có người dưới 18 tuổi dùng. Google có thể khóa key.
- Gói miễn phí: Google dùng câu hỏi để cải thiện sản phẩm và có thể cho người đọc. Gói trả phí thì không dùng để cải thiện sản phẩm.
- Mỗi học sinh hỏi tối đa 1 câu / 2 giây và 40 câu / 10 phút. Không bao giờ đưa key lên GitHub.
## 3. Điện thoại và micro
- Mua điện thoại ở cửa hàng **Điện thoại** trên phố trước cổng → nhấn **P** để mở máy: gọi bạn đang online (gọi bằng giọng nói), gọi giáo viên (hỏi bài), máy tính, máy ảnh, đồng hồ.
- Nhấn **B** để bật/tắt micro: người trong khoảng 30 m nghe được bạn, càng xa càng nhỏ.
- Âm thanh đi thẳng giữa hai máy (WebRTC). Một số mạng chặn kết nối trực tiếp (mạng công ty/trường học khắt khe) thì có thể không nghe được – khi đó cần thêm máy chủ TURN.
