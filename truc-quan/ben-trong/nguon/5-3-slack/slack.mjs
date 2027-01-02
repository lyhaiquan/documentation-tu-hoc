// Lõi của một hệ thống chat công ty: vòng băm kênh, cache ở biên, đăng ký theo màn hình, nối lại có lùi bước, co giãn.
export const bam = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h = Math.imul(h ^ h >>> 15, 2246822519); return (h ^ h >>> 13) >>> 0; };

export class VongBam {                                                 // mỗi máy chiếm nhiều điểm trên vòng, khóa thuộc điểm kế tiếp
  constructor(may, ao = 200) { this.diem = may.flatMap(m => Array.from({ length: ao }, (_, i) => [bam(m + "#" + i), m])).sort((a, b) => a[0] - b[0]); }
  tim(khoa) {
    const h = bam(khoa); let a = 0, b = this.diem.length;
    while (a < b) { const m = a + b >> 1; this.diem[m][0] < h ? a = m + 1 : b = m; }
    return this.diem[a % this.diem.length][1];
  }
  thay(cu, moi) { for (const d of this.diem) if (d[1] === cu) d[1] = moi; }                       // máy mới ngồi đúng chỗ máy cũ, kênh khác đứng yên
}

export class CacheBien {                                               // đặt gần người dùng, giữ dữ liệu của những công ty đang nối vào
  constructor(docGoc, sucChua) { Object.assign(this, { docGoc, sucChua, kho: new Map(), hoiGoc: 0 }); }
  lay(congTy, ma) {
    const k = congTy + "/" + ma; let v = this.kho.get(k);
    if (v === undefined) { this.hoiGoc++; v = this.docGoc(congTy, ma); if (this.kho.size >= this.sucChua) this.kho.delete(this.kho.keys().next().value); }
    else this.kho.delete(k);
    this.kho.set(k, v); return v;                                      // đưa về cuối hàng, đầy thì bỏ cái lâu không dùng nhất
  }
  phat(congTy, tin, khach) {                                           // gửi kèm hồ sơ mà máy khách chưa có, đi trước tin
    const thieu = [tin.ai, ...(tin.nhac ?? [])].filter(m => !khach.biet.has(m));
    for (const m of thieu) { khach.nhan({ hoSo: this.lay(congTy, m) }); khach.biet.add(m); }
    khach.nhan(tin); return thieu.length;
  }
}

export class ChamXanh {                                                // chỉ báo cho ai đang nhìn thấy người đó trên màn hình
  constructor() { this.xem = new Map(); }
  nhin(ai, danhSach) { for (const m of danhSach) { if (!this.xem.has(m)) this.xem.set(m, new Set()); this.xem.get(m).add(ai); } }
  thoi(ai, danhSach) { for (const m of danhSach) this.xem.get(m)?.delete(ai); }
  doi(m, gui) { const s = this.xem.get(m) ?? []; for (const ai of s) gui(ai); return s.size ?? 0; }
}

export const choBaoLau = (lan, rnd = Math.random, goc = 1000, tran = 60000) => rnd() * Math.min(tran, goc * 2 ** lan);   // lùi gấp đôi, rồi bốc ngẫu nhiên trong cả khoảng

export const conCho = (dangXep, moiGiay, hanMs) => dangXep < moiGiay * hanMs / 1000 * .8;              // chỉ nhận ai mà mình phục vụ kịp trước khi họ bỏ đi

export const canMay = (dang, { cpu, luong }, dich = { cpu: .6, luong: .5 }) =>                     // tính theo cả hai dấu hiệu, lấy số lớn hơn
  Math.ceil(dang * Math.max(cpu / dich.cpu, luong === undefined ? 0 : luong / dich.luong));
