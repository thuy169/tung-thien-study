// Sự kiện Noel: tự bật từ 1/12 đến hết 10/1 hằng năm.
// Muốn luôn bật / luôn tắt: đổi MODE thành 'on' hoặc 'off'. Thử nhanh: thêm ?noel=1 hoặc ?noel=0 vào địa chỉ.
const MODE = 'auto';

export const NOEL = (() => {
  const q = /[?&]noel=([01])/.exec(location.search);
  if (q) return q[1] === '1';
  if (MODE !== 'auto') return MODE === 'on';
  const d = new Date();
  return d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 10);
})();
