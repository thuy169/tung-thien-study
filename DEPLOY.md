# Phát hành Tùng Thiện Study: file cài đặt + máy chủ online

Game gồm 2 phần:

| Phần | Là gì | Ai dùng |
|---|---|---|
| `TungThienStudy-Setup-x.y.z.exe` | Bộ cài Windows (game chạy trên máy người chơi) | Người chơi tải về, cài, chơi |
| Máy chủ (`server/`) | Quản lý phòng, câu hỏi, đồng bộ người chơi | Chạy 1 bản trên mạng cho mọi người |

Bản `.exe` **luôn có sẵn một máy chủ bên trong**, nên dù chưa đưa server lên mạng vẫn chơi được:

- **Chơi một mình / cùng Wi-Fi (LAN):** mở game → Tạo phòng. Bạn bè cùng mạng mở mục **Máy chủ** trong menu, nhập địa chỉ hiện ở đó (vd `ws://192.168.1.10:3000/ws`) rồi nhập mã phòng. Lần đầu Windows hỏi tường lửa → chọn **Cho phép (Private network)**.
- **Chơi qua Internet (khác nhà, khác mạng):** cần đưa máy chủ lên mạng như hướng dẫn dưới đây.

---

## 1. Tạo lại file cài đặt

```powershell
npm install
npm run electron:install
npm run dist
```

Kết quả: `dist\TungThienStudy-Setup-0.2.0.exe`. Gửi file này cho người chơi (Google Drive, OneDrive, trang web…).

> Windows có thể hiện **"Windows protected your PC"** vì file chưa có chữ ký số. Người chơi bấm **More info → Run anyway**. Muốn hết cảnh báo phải mua chứng chỉ ký mã (code signing certificate) và cấu hình `win.certificateFile` trong `package.json`.

## 2. Đưa máy chủ lên mạng

### Cách A — Render.com (miễn phí, dễ nhất)

1. Tạo tài khoản GitHub, đưa thư mục dự án lên một repository (bỏ qua `node_modules`, `dist`).
2. Vào <https://render.com> → đăng nhập bằng GitHub → **New → Blueprint** → chọn repository. Render đọc `render.yaml` và tự build theo `Dockerfile`.
3. Đợi build xong, Render cho địa chỉ dạng `https://tung-thien-study.onrender.com`.
   - Mở địa chỉ đó bằng trình duyệt là chơi được bản web ngay.
   - Địa chỉ máy chủ cho bản `.exe` là `wss://tung-thien-study.onrender.com/ws`.

Lưu ý gói miễn phí: máy chủ **ngủ sau ~15 phút không ai chơi**; người vào đầu tiên phải đợi ~30–60 giây để nó thức dậy. Gói trả phí (Starter) không bị ngủ.

### Cách B — Fly.io / Railway

Cả hai đều nhận `Dockerfile` có sẵn: tạo app từ repository, để cổng **3000**, đợi deploy, lấy địa chỉ `https://…` rồi đổi thành `wss://…/ws`.

### Cách C — VPS riêng (ổn định nhất, ~100–150k/tháng)

Trên VPS Ubuntu:

```bash
sudo apt install -y docker.io
git clone <repo của bạn> tts && cd tts
sudo docker build -t tts .
sudo docker run -d --restart=always -p 3000:3000 --name tts tts
```

Nên đặt tên miền + HTTPS (Caddy làm việc này tự động):

```bash
sudo apt install -y caddy
echo 'game.ten-mien-cua-ban.vn {
  reverse_proxy localhost:3000
}' | sudo tee /etc/caddy/Caddyfile
sudo systemctl reload caddy
```

Địa chỉ máy chủ: `wss://game.ten-mien-cua-ban.vn/ws`.

## 3. Gắn máy chủ online vào bản `.exe`

Mở `client/js/config.js`, điền địa chỉ:

```js
export const DEFAULT_ONLINE_SERVER = 'wss://tung-thien-study.onrender.com/ws';
```

Rồi build lại (`npm run dist`) và phát hành file `.exe` mới. Từ đó mọi người cài game sẽ tự vào máy chủ chung. Người chơi vẫn có thể đổi máy chủ trong mục **Máy chủ** ở menu (vd để chơi LAN).

## 4. Cập nhật phiên bản

1. Tăng `"version"` trong `package.json` (vd `0.2.0` → `0.3.0`).
2. Sửa máy chủ → đẩy code lên GitHub, Render/Fly tự deploy lại.
3. Sửa game → `npm run dist`, gửi file `.exe` mới; người chơi cài đè lên bản cũ.

Khi thay đổi cách trao đổi dữ liệu giữa game và máy chủ, hãy cập nhật cả hai cùng lúc để người dùng bản cũ không bị lỗi.
