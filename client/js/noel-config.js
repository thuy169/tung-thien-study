// Trang trí Noel (cây thông, đèn, người tuyết, ông già Noel, tuyết rơi nhẹ): mặc định TẮT, bật trong Cài đặt → “Trang trí Noel”.
// Thử nhanh không cần lưu: thêm ?noel=1 hoặc ?noel=0 vào địa chỉ. Đổi lựa chọn có tác dụng ở lần mở trang sau.
import { loadSettings } from './config.js';
export const NOEL = (() => { const q = /[?&]noel=([01])/.exec(location.search); return q ? q[1] === '1' : loadSettings().noel === true; })();
