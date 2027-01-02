// Một Elasticsearch thu nhỏ: bảng đảo nén, khúc bất biến, sổ ghi trước, BM25, nhảy cóc, hỏi nhiều mảnh.
import fs from "node:fs"

/* Câu chữ thành từ: bỏ dấu, chữ thường, tách ở chỗ không phải chữ. Lúc ghi và lúc hỏi phải dùng ĐÚNG một hàm này */
export const tach = s => s.normalize("NFD").replace(/\p{M}/gu, "").replace(/[đĐ]/g, "d").toLowerCase().split(/[^a-z0-9]+/).filter(Boolean)

const K1 = 1.2, B = .75, KHOI = 128
const hop = (tf, dai, tb) => tf / (tf + K1 * (1 - B + B * dai / tb))                          // lặp nhiều thì bão hòa, văn dài thì bị trừ

/* Một khúc: dựng một lần, không bao giờ sửa. Xóa chỉ là đánh dấu ở ngoài */
export class Khuc {
  constructor(vb) {                                                                            // vb: [[id, chữ]…]
    this.vb = vb; this.xoa = new Set(); this.dai = new Uint32Array(vb.length); this.tu = new Map(); const gom = new Map()
    vb.forEach(([, chu], d) => { const t = tach(chu), dem = new Map(); this.dai[d] = t.length; for (const x of t) dem.set(x, (dem.get(x) ?? 0) + 1); for (const [x, n] of dem) { let g = gom.get(x); if (!g) gom.set(x, g = []); g.push(d, n) } })
    for (const [x, g] of gom) this.tu.set(x, this.nen(g)); this.tong = this.dai.reduce((a, b) => a + b, 0)
  }
  /* Danh sách của một từ: cắt khối 128, ghi khoảng cách thay vì số, số nhỏ thì một byte. Mỗi khối kèm một dòng tóm tắt */
  nen(g) {
    const ra = [], khoi = []; let truoc = -1; const so = n => { while (n > 127) { ra.push(n & 127 | 128); n >>>= 7 } ra.push(n) }
    for (let i = 0; i < g.length; i += 2 * KHOI) { const tu = ra.length, dau = truoc, n = Math.min(KHOI, (g.length - i) / 2); let tf = 0, ngan = 1e9; for (let j = i; j < i + 2 * n; j += 2) { so(g[j] - truoc); so(g[j + 1]); truoc = g[j]; tf = Math.max(tf, g[j + 1]); ngan = Math.min(ngan, this.dai[g[j]]) } khoi.push({ tu, dau, n, cuoi: truoc, tf, ngan }) }
    return { so: g.length / 2, khoi, b: Uint8Array.from(ra) }
  }
}

/* Con trỏ đi dọc danh sách của một từ. toi(d) nhảy tới tài liệu đầu tiên >= d, khối nào hết trước d thì không mở */
export const dem = { mo: 0, cham: 0 }
class ConTro {
  constructor(k, x, idf, tb) { Object.assign(this, { k, ds: k.tu.get(x), idf, tb, i: -1, j: 0, d: -1, D: new Uint32Array(KHOI), T: new Uint32Array(KHOI) }); this.toiDa = Math.max(...this.ds.khoi.map(q => this.tran(q))); this.toi(0) }
  tran(q) { return this.idf * hop(q.tf, q.ngan, this.tb) }                                                // điểm cao nhất có thể có trong khối
  khoiCua(d) { let i = Math.max(0, this.i); const q = this.ds.khoi; while (i < q.length && q[i].cuoi < d) i++; return q[i] }
  toi(d) {
    const q = this.ds.khoi; let i = Math.max(0, this.i); while (i < q.length && q[i].cuoi < d) i++; if (i >= q.length) return this.d = Infinity
    if (i !== this.i) { dem.mo++; let p = q[i].tu, t = q[i].dau; const b = this.ds.b, so = () => { let n = 0, s = 0, x; do { x = b[p++]; n |= (x & 127) << s; s += 7 } while (x > 127); return n }; for (let j = 0; j < q[i].n; j++) { this.D[j] = t += so(); this.T[j] = so() } this.i = i; this.j = 0 }
    while (this.D[this.j] < d) this.j++; return this.d = this.D[this.j]
  }
  diem() { dem.cham++; return this.idf * hop(this.T[this.j], this.k.dai[this.d], this.tb) }
}

/* Giữ k kết quả tốt nhất. So điểm trước, bằng điểm thì id nhỏ đứng trước */
export const hon = (a, b) => b[0] - a[0] || (a[1] < b[1] ? -1 : 1)
class Dau { constructor(k, sau) { this.k = k; this.a = []; this.sau = sau } get nguong() { return this.a.length < this.k ? -1 : this.a.at(-1)[0] } them(x) { if (this.sau && hon(this.sau, x) >= 0) return; if (this.a.length === this.k && hon(this.a.at(-1), x) < 0) return; let l = 0, r = this.a.length; while (l < r) { const g = (l + r) >> 1; hon(this.a[g], x) < 0 ? l = g + 1 : r = g } this.a.splice(l, 0, x); if (this.a.length > this.k) this.a.pop() } }

/* Một mảnh: nhiều khúc, một vùng đệm chưa ai thấy, một cuốn sổ ghi trước */
export class Manh {
  constructor(duong, cau = {}) { Object.assign(this, { duong, khuc: [], dem: new Map(), bo: new Set(), chep: 0, tang: 10, ...cau }); if (duong) { if (fs.existsSync(duong + ".khuc")) { const vb = JSON.parse(fs.readFileSync(duong + ".khuc", "utf8")); if (vb.length) this.khuc = [new Khuc(vb)] } if (fs.existsSync(duong)) for (const d of fs.readFileSync(duong, "utf8").split("\n").slice(0, -1)) { const [id, chu] = JSON.parse(d); this.nho(id, chu) } this.fd = fs.openSync(duong, "a"); this.lamMoi() } }
  nho(id, chu) { this.bo.add(id); chu === null ? this.dem.delete(id) : this.dem.set(id, chu) }
  ghi(ds) { if (this.fd) { fs.writeSync(this.fd, ds.map(x => JSON.stringify(x) + "\n").join("")); fs.fsyncSync(this.fd) } for (const [id, chu] of ds) this.nho(id, chu) }  // sổ nằm yên trên đĩa rồi mới báo xong
  /* Làm mới: vùng đệm thành một khúc. Từ lúc này mới tìm thấy */
  lamMoi() {
    if (!this.bo.size) return; for (const k of this.khuc) { k.noi ??= new Map(k.vb.map(([id], d) => [id, d])); for (const id of this.bo) { const d = k.noi.get(id); if (d !== undefined) k.xoa.add(d) } }
    if (this.dem.size) { this.khuc.push(new Khuc([...this.dem])); this.chep += this.dem.size } this.dem = new Map(); this.bo = new Set(); this.gop()
  }
  /* Gộp: đủ 10 khúc cùng cỡ thì nhập thành một, tiện tay bỏ luôn thứ đã xóa */
  gop() { for (;;) { const co = k => Math.floor(Math.log(Math.max(k.vb.length, 1)) / Math.log(this.tang) + 1e-9), nhom = Map.groupBy(this.khuc, co), g = [...nhom.values()].find(x => x.length >= this.tang); if (!g) return; const vb = g.flatMap(k => k.vb.filter((_, d) => !k.xoa.has(d))); this.chep += vb.length; this.khuc = this.khuc.filter(k => !g.includes(k)); if (vb.length) this.khuc.push(new Khuc(vb)) } }
  chot() { this.lamMoi(); fs.writeFileSync(this.duong + ".moi", JSON.stringify(this.khuc.flatMap(k => k.vb.filter((_, d) => !k.xoa.has(d)))), { flush: true }); fs.renameSync(this.duong + ".moi", this.duong + ".khuc"); fs.ftruncateSync(this.fd, 0) }
  soLieu(tu) { let n = 0, tong = 0; const df = tu.map(() => 0); for (const k of this.khuc) { n += k.vb.length; tong += k.tong; tu.forEach((x, i) => df[i] += k.tu.get(x)?.so ?? 0) } return { n, tong, df } }

  /* Tìm: kết quả hợp của các từ, k cái điểm cao nhất. nhay: bỏ qua cả khối nếu điểm tối đa của nó không lọt nổi bảng */
  tim(cau, k = 10, { sau, nhay = true, sl } = {}) {
    const tu = [...new Set(tach(cau))], { n, tong, df } = sl ?? this.soLieu(tu), tb = tong / n || 1, idf = df.map(x => Math.log(1 + (n - x + .5) / (x + .5))), dau = new Dau(k, sau)
    for (const kh of this.khuc) {
      let ct = tu.flatMap((x, i) => kh.tu.has(x) ? [new ConTro(kh, x, idf[i], tb)] : [])
      for (;;) {
        ct = ct.filter(c => c.d !== Infinity).sort((a, b) => a.d - b.d); if (!ct.length) break
        const moc = dau.nguong; let s = 0, p = 0; if (nhay) { while (p < ct.length && (s += ct[p].toiDa) < moc) p++; if (p === ct.length) break } const d = ct[p].d   // trước d thì gom đủ mọi từ cũng không lọt
        if (ct[0].d < d) { for (const c of ct) if (c.d < d) c.toi(d); continue }
        if (nhay) { let t = 0, het = Infinity; for (const c of ct) { if (c.d > d) { het = Math.min(het, c.d - 1); break } const q = c.khoiCua(d); t += c.tran(q); het = Math.min(het, q.cuoi) } if (t < moc) { for (const c of ct) if (c.d <= het) c.toi(het + 1); continue } }
        let diem = 0; for (const c of ct) if (c.d === d) { diem += c.diem() } if (!kh.xoa.has(d)) dau.them([diem, kh.vb[d][0], kh, d]); for (const c of ct) if (c.d === d) c.toi(d + 1)
      }
    }
    return dau.a
  }
}

/* Người điều phối: hỏi mọi mảnh lấy id và điểm, trộn lại, rồi chỉ lấy nội dung của những cái thắng */
export function timNhieuManh(manh, cau, k, { tu = 0, sau, chung = true } = {}) {
  const t = [...new Set(tach(cau))], so = manh.map(m => m.soLieu(t)), sl = chung ? { n: so.reduce((a, x) => a + x.n, 0), tong: so.reduce((a, x) => a + x.tong, 0), df: t.map((_, i) => so.reduce((a, x) => a + x.df[i], 0)) } : undefined
  const ve = manh.map(m => m.tim(cau, tu + k, { sau, sl })); return { mang: ve.reduce((a, x) => a + x.length, 0), kq: ve.flat().sort(hon).slice(tu, tu + k).map(([d, id, kh, i]) => [d, id, kh.vb[i][1]]) }
}
