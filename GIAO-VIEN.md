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

## 4. Những thứ mới trong bản Noel

- **Nhà trên phố:** tất cả nhà đều mở cửa, đi vào được. Trong nhà có chủ nhà để nói chuyện (E), hỏi bài, dùng máy tính hoặc chơi nhạc cụ tùy nhà.
- **Quà của ông già Noel:** trả lời đúng câu hỏi mới được quà. Quà dùng được trong game (đội mũ, quàng khăn, ăn bánh, đi nhanh hơn). Nhấn **G** để mở túi quà. Đây là quà trong game, không phải quà gửi về nhà.
- **Bến thuyền:** ở bờ hồ. Đến gần thuyền nhấn **E** để lên, **W/S** tới/lùi, **A/D** bẻ lái, **E** để lên bờ. Mỗi thuyền ngồi được 2 người.
- **Công an giao thông:** ngoài bốn chốt chỉ có ba công an đứng ở Phố Chùa Thông, Phố Tùng Thiện và cổng chính Học viện Biên phòng; đi sai luật trong khoảng 200 m quanh họ hoặc quanh chốt mới bị thổi còi. Đạp xe ngược chiều hoặc đi bộ giữa lòng đường sẽ bị thổi còi nhắc. Vẫn đi sai thì bị đuổi theo, phải trả lời đúng một câu về luật giao thông mới được đi tiếp. Sang đường thì đi ở vạch kẻ. Câu hỏi nằm ở đầu tệp `client/js/police.js`, thầy cô nên xem lại cho khớp luật hiện hành.
- **Dấu trên tuyết:** chân, bánh xe đạp, quả bóng và bóng tuyết đều để lại dấu. Các sân thể thao được quét tuyết để thấy rõ vạch kẻ.
- **Máy yếu:** vào Cài đặt, chọn chất lượng Thấp.