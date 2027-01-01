// Lõi của bài 7.2: sổ lệnh, máy khớp một luồng, vòng đệm, nhật ký, giá trần sàn.

// 1. Sổ lệnh. Mỗi mức giá là một ô trong mảng, trong ô là hàng người đến trước đứng trước. Lưu kèm giá mua cao nhất, giá bán thấp nhất.
export class SoLenh {
  constructor(soMuc = 20000) { this.mua = Array.from({ length: soMuc }, () => null); this.ban = this.mua.slice(); this.muaCao = -1; this.banThap = soMuc; this.N = soMuc; this.noi = new Map(); this.khop = 0 }
  dat(id, laMua, gia, sl, ra) {
    const kia = laMua ? this.ban : this.mua;
    while (sl > 0 && (laMua ? this.banThap <= gia : this.muaCao >= gia)) {            // có người chịu bán với giá này
      const p = laMua ? this.banThap : this.muaCao, h = kia[p]; if (!h || h.dau === h.ds.length) { kia[p] = null; laMua ? this.banThap++ : this.muaCao--; if (laMua ? this.banThap >= this.N : this.muaCao < 0) break; continue }
      const d = h.ds[h.dau]; if (d.sl === 0) { h.dau++; continue }                    // lệnh đã hủy, bỏ qua
      const k = Math.min(sl, d.sl); sl -= k; d.sl -= k; this.khop++; ra?.(id, d.id, p, k);
      if (d.sl === 0) { h.dau++; this.noi.delete(d.id) }
    }
    if (sl > 0) { const day = laMua ? this.mua : this.ban, l = { id, sl }; (day[gia] ??= { dau: 0, ds: [] }).ds.push(l); this.noi.set(id, l); if (laMua) { if (gia > this.muaCao) this.muaCao = gia } else if (gia < this.banThap) this.banThap = gia }
  }
  huy(id) { const l = this.noi.get(id); if (l) { l.sl = 0; this.noi.delete(id) } }   // chỉ đánh dấu, không phải tìm
}

// 2. Vòng đệm: một mảng dùng lại mãi. Mỗi khâu chỉ ghi con số của chính nó: "tôi làm tới ô nào rồi". Không có khóa.
export class VongDem {
  constructor(bo, coVong) { this.o = new Int32Array(bo, 1024, coVong); this.so = new Int32Array(bo, 0, 256); this.mat = coVong - 1; this.co = coVong }
  static cho(coVong) { return new SharedArrayBuffer(1024 + 4 * coVong) }
  ghi(n, v) { while (n - Atomics.load(this.so, 64) >= this.co); this.o[n & this.mat] = v }  // đầy thì chờ người đọc
  bao(n) { Atomics.store(this.so, 0, n) }
  doc(n) { let c; while ((c = Atomics.load(this.so, 0)) <= n); return c }                     // trả về tới đâu đã có: đọc luôn cả lô
  xong(n) { Atomics.store(this.so, 64, n) }                                                    // cách nhau 256 byte để không chung dòng cache
}

// 3. Trần sàn động: giá vừa khớp đi quá xa giá tham chiếu thì dừng lại một nhịp.
export class CauDao {
  constructor(bien, nghi) { this.bien = bien; this.nghi = nghi; this.moc = null; this.dungToi = 0 }
  cho(gia, luc) { if (luc < this.dungToi) return false; this.moc ??= gia; if (Math.abs(gia - this.moc) > this.moc * this.bien) { this.dungToi = luc + this.nghi; this.moc = null; return false } this.moc += (gia - this.moc) * .001; return true }
}
