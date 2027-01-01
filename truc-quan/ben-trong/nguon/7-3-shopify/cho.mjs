// Lõi của bài 7.3: bảng tra pod, xô thủng, hàng đợi công bằng không cần nhớ ai, và câu SQL giữ hàng.

// 1. Shop nào ở pod nào: tra bảng, không tính bằng công thức. Nhờ vậy dời được từng shop một.
export class BangTra {
  constructor() { this.b = new Map(); this.giu = new Map() }
  async tim(shop) { const g = this.giu.get(this.b.get(shop)); if (g) await g; return this.b.get(shop) }   // pod đang dời thì giữ câu hỏi lại một chút
  doi(pod, viec) { const g = viec().finally(() => this.giu.delete(pod)); this.giu.set(pod, g); return g }
}

// 2. Xô thủng ở cửa: mỗi chu kỳ 5 giây chỉ cho vào đúng số người mà phía sau chịu nổi.
export class XoThung {
  constructor(suc, chuKy = 5) { this.suc = suc; this.ck = chuKy; this.o = -1; this.da = 0 }
  cho(luc) { const o = Math.floor(luc / this.ck); if (o !== this.o) { this.o = o; this.da = 0 } return this.da < this.suc && !!++this.da }
}

// 3. Công bằng mà không giữ danh sách: giờ vào hàng nằm trong cookie có ký của khách. Cửa chỉ nhớ một con số: ngưỡng.
export class HangDoi {
  constructor(suc, chuKy = 5, k = 1) { this.xo = new XoThung(suc, chuKy); this.suc = suc; this.ck = chuKy; this.k = k; this.nguong = Infinity; this.qua = 0; this.o = -1; this.cu = Infinity }
  hoi(gioVaoHang, luc) {
    const o = Math.floor(luc / this.ck);
    if (o !== this.o) {                                                   // hết một chu kỳ: chỉnh ngưỡng theo chỗ còn trống
      const thieu = (this.suc - this.qua) / this.suc;
      if (this.nguong === Infinity) { if (thieu <= 0) this.nguong = this.cu }
      else this.nguong += Math.max(0, thieu) * this.k * this.ck;         // còn chỗ trống bao nhiêu thì nới bấy nhiêu, đầy thì đứng yên
      this.o = o; this.qua = 0;
    }
    if (gioVaoHang > this.nguong) return false;                           // tới sau, chờ tiếp
    this.qua++; const ok = this.xo.cho(luc); if (ok && this.nguong === Infinity) this.cu = gioVaoHang; return ok;
  }
}

// 4. Giữ hàng. Mỗi món là một dòng. Dòng nào đang có người giữ thì bỏ qua, lấy dòng khác, không đứng chờ.
export const GIU = `WITH x AS (DELETE FROM mon WHERE id = (SELECT id FROM mon WHERE sku = 1 LIMIT 1 FOR UPDATE SKIP LOCKED) RETURNING id)
INSERT INTO giu(mon, han) SELECT id, now() + interval '10 minutes' FROM x;`;
