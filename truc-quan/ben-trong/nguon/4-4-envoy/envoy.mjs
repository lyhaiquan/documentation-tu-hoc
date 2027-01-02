// Phần lõi của một proxy kiểu Envoy: chọn máy, đuổi máy hỏng, thử lại có ngân sách, ngắt mạch, đổi cấu hình khi đang chạy.
const ngu = ms => new Promise(r => setTimeout(r, ms));
const MAC_DINH = { chon: "p2c", loiLienTiep: 5, duoiMs: 30000, duoiToiDa: 0.1, hoangLoan: 0.5, toiDa: 1024, thuLai: 0, nganSach: 0.2, hanMs: 15000 };

export class Cum {                                                     // một cụm: nhiều máy cùng làm một việc
  constructor(may, gui, luat = {}) {
    Object.assign(this, MAC_DINH, luat, { gui, dang: 0, dangThuLai: 0, luot: 0 });
    this.may = may.map(ten => ({ ten, dang: 0, loi: 0, lanDuoi: 0, duoiToi: 0 }));
  }
  chonMay() {
    const gio = Date.now(); let ds = this.may.filter(m => m.duoiToi <= gio);
    if (ds.length < this.may.length * this.hoangLoan) ds = this.may;    // còn quá ít máy khỏe: thôi tin, chia cho tất cả
    if (!ds.length) return null;
    if (this.chon === "xoay") return ds[this.luot++ % ds.length];
    const i = Math.random() * ds.length | 0, j = (i + 1 + Math.random() * (ds.length - 1) | 0) % ds.length;
    return ds[i].dang <= ds[j].dang ? ds[i] : ds[j];                   // bốc hai máy, lấy máy đang ít việc hơn
  }
  ghiNhan(m, ok) {
    if (ok) { m.loi = 0; return; }
    if (++m.loi < this.loiLienTiep) return;
    const gio = Date.now(), daDuoi = this.may.filter(x => x.duoiToi > gio).length;
    if (m.duoiToi > gio || daDuoi + 1 > Math.max(1, this.may.length * this.duoiToiDa)) return;
    m.duoiToi = gio + this.duoiMs * ++m.lanDuoi; m.loi = 0;            // tái phạm thì bị đuổi lâu hơn
  }
  async goi(yc) {
    if (this.dang >= this.toiDa) return { ma: 503, vi: "ngắt mạch" };   // đầy rồi thì từ chối ngay, không xếp hàng
    this.dang++;
    try {
      for (let lan = 0; ; lan++) {
        const m = this.chonMay(); let hen;
        if (!m) return { ma: 503, vi: "không còn máy nào" };
        m.dang++;
        const r = await Promise.race([this.gui(m.ten, yc), new Promise(x => hen = setTimeout(x, this.hanMs, { ma: 504, vi: "hết giờ" }))])
          .catch(() => ({ ma: 503, vi: "không nối được" }));
        clearTimeout(hen); m.dang--; this.ghiNhan(m, r.ma < 500);
        const duocPhep = this.dangThuLai < Math.max(3, this.dang * this.nganSach);   // tối đa 20% số yêu cầu đang chạy
        if (r.ma < 500 || lan >= this.thuLai || !duocPhep) return r;
        this.dangThuLai++; await ngu(Math.random() * 25 * 2 ** lan); this.dangThuLai--;
      }
    } finally { this.dang--; }
  }
}

export class Proxy {
  datCauHinh({ cum, duong }) { this.ch = Object.freeze({ cum, duong }); }   // thay cả bộ trong một lệnh gán
  async xuLy(yc) {
    const ch = this.ch;                                                // yêu cầu đang chạy giữ bản cũ tới lúc xong
    const d = ch.duong.find(d => yc.url.startsWith(d.dau));
    if (!d) return { ma: 404, vi: "không có đường" };
    const c = ch.cum[d.toi];
    return c ? c.goi(yc) : { ma: 503, vi: "đường trỏ tới cụm chưa có" };
  }
}
