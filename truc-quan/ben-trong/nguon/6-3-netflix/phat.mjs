// Lõi của bài 6.3: xếp phim lên các máy, chọn máy để phát, ngắt mạch có đường lui, tính sức dự phòng theo vùng.

const bam = (a, b) => { let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 1, 0xc2b2ae35); h = Math.imul(h ^ h >>> 15, 0x2c1b3c6d); h = Math.imul(h ^ h >>> 12, 0x297a2d39); return (h ^ h >>> 15) >>> 0 };

// Phim này nằm ở những máy nào? Mỗi máy bốc một số từ (phim, máy), ai số lớn thì giữ. Thêm bớt máy chỉ dời rất ít phim.
export const mayGiu = (phim, may, ban) => may.map(m => [bam(phim, m), m]).sort((a, b) => b[0] - a[0]).slice(0, ban).map(x => x[1]);

// Xếp phim cho đêm nay. doan: phim -> lượt xem đoán cho ngày mai. Phim càng đông người thì càng nhiều bản.
export function xepPhim(doan, may, suc, taiMax) {
  const kho = new Map(may.map(m => [m, new Set()])), noi = new Map(), tong = doan.reduce((a, p) => a + p.xem, 0);
  for (const p of [...doan].sort((a, b) => b.xem - a.xem)) {
    const ban = Math.min(may.length, Math.max(1, Math.ceil(p.xem / tong * may.length / taiMax)));
    const giu = mayGiu(p.id, may, may.length).filter(m => kho.get(m).size < suc).slice(0, ban);
    if (!giu.length) break; giu.forEach(m => kho.get(m).add(p.id)); noi.set(p.id, giu);
  }
  return noi;
}

// Chọn máy cho một người xem: có file, còn khỏe, chưa đầy tải, rồi gần nhất. Trả về vài link để máy khách tự nhảy.
export const chonMay = (phim, nguoi, may, noi) => (noi.get(phim) ?? []).map(id => may.get(id)).filter(m => m.khoe && m.tai < .9)
  .sort((a, b) => a.chang(nguoi) - b.chang(nguoi) || a.tai - b.tai).slice(0, 3);

// Ngắt mạch: lỗi nhiều quá thì thôi không gọi nữa, trả đường lui ngay; lâu lâu thử lại một câu.
export class NgatMach {
  constructor({ cua = 20, nguong = .5, nghi = 5000 } = {}) { Object.assign(this, { cua, nguong, nghi, kq: [], mo: 0 }) }
  choGoi(gio) { return !this.mo || gio - this.mo >= this.nghi && (this.mo = gio, true) }
  ghi(ok, gio) { if (this.mo) { if (ok) this.mo = 0, this.kq = []; else this.mo = gio; return } this.kq.push(ok); if (this.kq.length > this.cua) this.kq.shift(); if (this.kq.length === this.cua && this.kq.filter(x => !x).length / this.cua >= this.nguong) this.mo = gio }
}

// Có n vùng chia đều khách. Một vùng chết, khách của nó chia đều cho các vùng còn lại: mỗi vùng phải dư bao nhiêu?
export const duPhong = n => 1 / (n - 1);
