// Lõi của một kho dữ liệu kiểu PostgreSQL, viết lại cho gọn.
//   node kho-trang.mjs   chạy thử một ví dụ nhỏ

// Ổ đĩa giả: ghi theo nửa trang, và có thể mất điện ở bất kỳ lần ghi nào
export class Dia {
  constructor(soTrang) { this.trang = Array.from({ length: soTrang }, () => [{}, {}]); this.nhatKy = []; this.con = Infinity }
  dien() { if (this.con-- <= 0) throw new Error('mất điện') }
  ghiTrang(i, t) { this.dien(); this.trang[i][0] = { ...t[0] }; this.dien(); this.trang[i][1] = { ...t[1] } }
  ghiNhatKy(ds) { this.dien(); this.nhatKy.push(...structuredClone(ds)) }
}

// kieu: 'thang' ghi thẳng vào trang | 'wal' nhật ký trước | 'wal+anh' nhật ký kèm ảnh nguyên trang
export class Kho {
  constructor(dia, kieu) { Object.assign(this, { dia, kieu }); this.ram = structuredClone(dia.trang); this.ban = new Set(); this.daChup = new Set() }
  // Mỗi trang có hai nửa; sua: [[trang, nửa, khóa, giá trị]…]. Cả danh sách là MỘT giao dịch
  giaoDich(sua) {
    const nk = [];
    for (const [t, n, k, v] of sua) {
      if (this.kieu === 'wal+anh' && !this.daChup.has(t)) { nk.push({ anh: t, trang: this.ram[t] }); this.daChup.add(t) }
      const cu = this.ram[t][n][k] ?? 0; this.ram[t][n][k] = v; this.ram[t][n].so = (this.ram[t][n].so ?? 0) + 1;
      nk.push({ t, n, k, cong: v - cu, so: this.ram[t][0].so + (this.ram[t][1].so ?? 0) }); this.ban.add(t);
    }
    if (this.kieu === 'thang') this.xaTrang();
    else this.dia.ghiNhatKy([...structuredClone(nk), { chot: true }]);               // tới đây là AN TOÀN, trang ghi sau cũng được
  }
  xaTrang() { for (const t of this.ban) this.dia.ghiTrang(t, this.ram[t]); this.ban.clear() }
  // Checkpoint: trang đã xuống đĩa hết thì nhật ký cũ không cần nữa
  checkpoint() { this.daChup.clear(); this.xaTrang(); this.dia.dien(); this.dia.nhatKy = [] }
  static hoiPhuc(dia, kieu) {
    dia.con = Infinity; const het = dia.nhatKy.findLastIndex(x => x.chot);
    for (const x of dia.nhatKy.slice(0, het + 1)) {
      if (x.anh !== undefined) dia.trang[x.anh] = structuredClone(x.trang);          // ảnh nguyên trang: đè lên, khỏi cần biết trang rách hay không
      else if (x.t !== undefined) {
        const p = dia.trang[x.t], so = (p[0].so ?? 0) + (p[1].so ?? 0);
        if (so < x.so) { p[x.n][x.k] = (p[x.n][x.k] ?? 0) + x.cong; p[x.n].so = (p[x.n].so ?? 0) + 1 }   // trang đã mới hơn thì bỏ qua
      }
    }
    return new Kho(dia, kieu);
  }
}

// Nhiều phiên bản: mỗi dòng ghi lại ai tạo ra và ai xóa nó. Người đọc mang theo một tấm ảnh chụp
export class NhieuBan {
  ban = []; xid = 1; dangChay = new Map();                                     // ai đang chạy -> ảnh chụp của họ
  batDau() { const x = { id: ++this.xid, chup: { toi: this.xid, dang: new Set(this.dangChay.keys()) } }; this.dangChay.set(x.id, x.chup); return x }
  xong(x) { this.dangChay.delete(x.id) }
  thay(x, id) { return id === x.id || (id < x.chup.toi && !x.chup.dang.has(id)) }
  doc(x, k) { return this.ban.find(b => b.k === k && this.thay(x, b.xmin) && !(b.xmax && this.thay(x, b.xmax)))?.v }
  sua(x, k, v) { const cu = this.ban.find(b => b.k === k && !b.xmax); if (cu) cu.xmax = x.id; this.ban.push({ k, v, xmin: x.id, xmax: 0 }) }
  // Dọn: chỉ bỏ bản mà không ai đang chạy còn có thể nhìn thấy. Xét theo ảnh chụp: người sửa chốt rồi, nhưng ai chụp lúc họ còn chạy thì vẫn cần bản cũ
  don() {
    const cuNhat = Math.min(this.xid + 1, ...[...this.dangChay.values()].flatMap(c => [c.toi, ...c.dang])), n = this.ban.length;
    this.ban = this.ban.filter(b => !b.xmax || b.xmax >= cuNhat); return n - this.ban.length;
  }
}

if (import.meta.main) {
  const m = new NhieuBan(); let a = m.batDau(); m.sua(a, 'Lan', 100); m.xong(a);
  const doc = m.batDau(), ghi = m.batDau(); m.sua(ghi, 'Lan', 70); m.xong(ghi); const moi = m.batDau();
  console.log('Người đọc từ trước:', m.doc(doc, 'Lan'), '| người mới tới:', m.doc(moi, 'Lan'), '| số bản:', m.ban.length, '| dọn được:', m.don());
  m.xong(doc); m.xong(moi); console.log('Người đọc cũ đi rồi, dọn được:', m.don());
}
