// Một Flink thu nhỏ: nguồn đọc lại được, cửa sổ theo giờ sự kiện, watermark, chụp ảnh bằng rào chắn, ghi ra hai pha.
import { createHash } from "node:crypto"

export const NHOM = 128                                                                    // số nhóm khóa, cố định suốt đời công việc
export const nhomCua = k => createHash("md5").update(String(k)).digest().readUInt32LE(0) % NHOM
export const thoCua = (g, W) => Math.floor(g * W / NHOM)                                     // nhóm khóa nào do thợ nào giữ: theo dải liền nhau

/* Thế giới bên ngoài: chỉ có hai thứ này sống sót khi cả cụm chết */
export class KhoAnh { xong = null; tam = new Map() }                                       // ảnh chụp hoàn chỉnh gần nhất, và các ảnh đang chụp dở
export class NoiNhan {                                                                    // ví dụ Kafka có giao dịch
  cho = new Map(); that = []; da = new Set()
  chuanBi(id, ds) { this.cho.set(id, ds) }
  chot(id) { if (this.da.has(id)) return; this.da.add(id); this.that.push(...this.cho.get(id) ?? []); this.cho.delete(id) }   // chốt hai lần cũng như một
  bo(giu) { for (const id of this.cho.keys()) if (!giu.has(id)) this.cho.delete(id) }
}

export class CongViec {
  /* phan: các phân mảnh nguồn, mỗi cái là mảng { k, t, v }. tre: chấp nhận đảo thứ tự tới đâu. cho: giữ cửa sổ thêm bao lâu cho kẻ tới muộn */
  constructor({ phan, W = 2, cuaSo = 60, tre = 5, cho = 0, suc = 50, khongDoi = false, im = Infinity }, kho, noi) {
    Object.assign(this, { phan, W, cuaSo, tre, cho, suc, khongDoi, im, kho, noi, so: 0, lech: [], chup: new Map() })
    const a = kho.xong; this.so = a?.so ?? 0
    this.nguon = phan.map((_, p) => ({ vi: a?.nguon[p].vi ?? 0, max: a?.nguon[p].max ?? -Infinity, wm: a?.nguon[p].wm ?? -Infinity, nghi: 0 }))
    this.tho = Array.from({ length: W }, () => ({ o: new Map(), kenh: phan.map((_, p) => ({ q: [], wm: this.nguon[p].wm, chan: false, im: false })), wm: -Infinity, ra: [] }))
    if (a) {
      for (const [g, ds] of a.o) { const w = this.tho[thoCua(g, W)]; for (const [id, s] of ds) w.o.set(id, { ...s }) }          // số thợ có thể đã đổi
      if (a.bay.length && a.W !== W) throw new Error("ảnh có sự kiện đang bay thì phải giữ nguyên số thợ")
      for (const [w, p, ds, wm] of a.bay) { this.tho[w].kenh[p].q.push(...ds); this.tho[w].kenh[p].wm = wm }
      for (const id of a.gd) noi.chot(id)                                                                       // ảnh đã xong mà chưa kịp chốt thì chốt nốt
      for (const w of this.tho) w.wm = Math.min(...w.kenh.map(c => c.wm))
    }
    kho.tam.clear(); noi.bo(new Set())                                                                       // ảnh chụp dở và kết quả chưa chốt: bỏ hết
  }
  /* NGUỒN: đọc một sự kiện, gửi tới thợ giữ khóa đó. Hàng đợi đầy thì đứng yên: sức ép dội ngược về tới đây */
  doc(p) {
    const n = this.nguon[p], e = this.phan[p][n.vi]; if (!e || e.den > this.gio) { if (++n.nghi === this.im) for (const w of this.tho) w.kenh[p].q.push({ im: true }); return false }
    const w = this.tho[thoCua(nhomCua(e.k), this.W)]; if (this.tho.some(x => x.kenh[p].q.length >= this.suc)) return false
    n.vi++; n.nghi = 0; w.kenh[p].q.push(e); n.max = Math.max(n.max, e.t); if (n.max - this.tre >= n.wm + .2) { n.wm = n.max - this.tre; for (const x of this.tho) x.kenh[p].q.push({ wm: n.wm }) } return true
  }
  hetNguon() { for (const w of this.tho) w.kenh.forEach(c => c.q.push({ wm: Infinity })) }

  /* THỢ: lấy một thứ từ một kênh không bị chặn */
  lam(i, p) {
    const w = this.tho[i], c = w.kenh[p]; if (c.chan || !c.q.length) return false; const e = c.q.shift()
    if (e.rao) { c.chan = e.rao; if (w.kenh.every(x => x.chan === e.rao)) { this.chupTho(i, e.rao, []); for (const x of w.kenh) x.chan = false } return true }       // đủ rào của mọi kênh mới chụp
    if (e.im) { c.im = true; this.dongHo(w); return true }
    if (e.wm !== undefined) { c.wm = Math.max(c.wm, e.wm); c.im = false; this.dongHo(w); return true }
    c.im = false; const dau = Math.floor(e.t / this.cuaSo) * this.cuaSo, het = dau + this.cuaSo
    if (het + this.cho <= w.wm) { this.lech.push(e); return true }                                                      // quá muộn: cho ra ngã rẽ, không âm thầm vứt
    const id = e.k + "|" + dau; let s = w.o.get(id); if (!s) w.o.set(id, s = { k: e.k, dau, n: 0, tong: 0 }); s.n++; s.tong += e.v
    if (het <= w.wm) w.ra.push({ ...s, sua: true }); return true                                                         // muộn vừa: phát bản sửa
  }
  /* Đồng hồ của thợ là kênh CHẬM NHẤT. Nó qua mép cửa sổ nào thì cửa sổ đó được công bố */
  dongHo(w) {
    const ds = w.kenh.filter(c => !c.im), moi = ds.length ? Math.min(...ds.map(c => c.wm)) : w.wm; if (moi <= w.wm) return; const cu = w.wm; w.wm = moi
    for (const [id, s] of w.o) { const het = s.dau + this.cuaSo; if (het <= moi && het > cu) w.ra.push({ ...s }); if (het + this.cho <= moi) w.o.delete(id) }
  }

  /* CHỤP ẢNH: nguồn ghi vị trí rồi thả một rào vào mọi kênh. Không ai phải dừng */
  batDau() {
    const so = ++this.so; this.kho.tam.set(so, { so, W: this.W, nguon: this.nguon.map(n => ({ vi: n.vi, max: n.max, wm: n.wm })), o: new Map(), bay: [], gd: [], xong: 0 })
    for (const [i, w] of this.tho.entries()) { if (!this.khongDoi) { w.kenh.forEach(c => c.q.push({ rao: so })); continue } this.chupTho(i, so, w.kenh.map((c, p) => [i, p, c.q.slice(), c.wm])) }   // không đợi: rào vượt lên trước, sự kiện đang bay chụp kèm
    return so
  }
  chupTho(i, so, bay) {
    const a = this.kho.tam.get(so), w = this.tho[i]; if (!a) return
    for (const [id, s] of w.o) { const g = nhomCua(s.k); if (!a.o.has(g)) a.o.set(g, []); a.o.get(g).push([id, { ...s }]) }
    const gd = `${so}-${i}`; this.noi.chuanBi(gd, w.ra); w.ra = []; a.gd.push(gd); a.bay.push(...bay)                                   // pha 1: kết quả đã nằm bên kia, nhưng chưa ai thấy
    if (++a.xong === this.W) { this.kho.xong = a; this.kho.tam.clear(); if (!this.chetTruocChot) for (const id of a.gd) this.noi.chot(id) }   // pha 2: ảnh trọn vẹn rồi mới chốt
  }
  get hetViec() { return this.nguon.every((n, p) => n.vi >= this.phan[p].length) && this.tho.every(w => w.kenh.every(c => !c.q.length)) }
}
