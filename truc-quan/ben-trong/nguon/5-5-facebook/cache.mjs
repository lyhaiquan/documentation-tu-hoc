// Lõi của bài 5.5: cache có phiếu (lease), cửa sổ hỏi, chọn máy khi hỏng, dấu vùng xa, danh sách cạnh kiểu TAO.

// Trượt thì được phát một phiếu. Chỉ ai cầm phiếu còn hạn mới được đặt giá trị vào.
export class CachePhieu {
  constructor(gian = 10000) { this.o = new Map(); this.phieu = new Map(); this.gian = gian; this.so = 0 }
  lay(k, gio) {
    if (this.o.has(k)) return { co: this.o.get(k) };
    const p = this.phieu.get(k);
    if (p && gio - p.luc < this.gian) return { cho: true };          // có người đang đi lấy rồi, lát hỏi lại
    this.phieu.set(k, { ma: ++this.so, luc: gio }); return { phieu: this.so };
  }
  dat(k, v, ma) {
    if (this.phieu.get(k)?.ma !== ma) return false;                   // phiếu đã bị hủy: giá trị này có thể cũ
    this.phieu.delete(k); this.o.set(k, v); return true;
  }
  xoa(k) { this.o.delete(k); this.phieu.delete(k) }                   // xóa giá trị, hủy luôn phiếu đang cấp
}

// Số câu hỏi được phép bay cùng lúc: nhận đủ thì nới thêm một, rơi thì cắt nửa.
export class CuaSo {
  constructor(dau = 2, tran = 1000) { this.w = dau; this.tran = tran }
  nhan() { this.w = Math.min(this.tran, this.w + 1 / this.w) }
  roi() { this.w = Math.max(1, this.w / 2) }
}

// Máy chết thì hỏi máy dự phòng, KHÔNG chia lại khóa cho các máy còn sống.
export const chonMay = (khoa, n, chet, bam) => { const m = bam(khoa) % n; return chet.has(m) ? 'du-phong' : m };

// Ghi từ vùng xa: cắm dấu, ghi về vùng chính, xóa ở đây. Đọc trượt mà thấy dấu thì hỏi vùng chính.
export const hoiDau = (k, dau) => dau.has(k) ? 'vung-chinh' : 'ban-sao-gan-day';

// Cạnh của đồ thị: (từ, loại) -> danh sách { tới, lúc }, mới nhất đứng đầu.
export class Canh {
  constructor() { this.ds = new Map(); this.dem = new Map() }
  #cho(tu, loai, lui) {
    const k = tu + ':' + loai, co = this.ds.get(k) ?? []; this.ds.set(k, co);
    let a = 0, b = co.length; while (a < b) { const g = (a + b) >> 1; co[g].luc > lui ? a = g + 1 : b = g } return [k, co, a];
  }
  them(tu, loai, toi, luc, nguoc) {
    const [k, co, i] = this.#cho(tu, loai, luc); co.splice(i, 0, { toi, luc }); this.dem.set(k, (this.dem.get(k) ?? 0) + 1);
    if (nguoc) this.them(toi, nguoc, tu, luc);                        // thích -> được thích bởi
  }
  khoang(tu, loai, truoc = Infinity, lay = 50) { const [, co, i] = this.#cho(tu, loai, truoc); return co.slice(i, i + lay) }
  so(tu, loai) { return this.dem.get(tu + ':' + loai) ?? 0 }
}
