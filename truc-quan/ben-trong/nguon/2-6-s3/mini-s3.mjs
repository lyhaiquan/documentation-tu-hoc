// Một S3 thu nhỏ: cắt vật thành mảnh có dư, rải ra nhiều ổ, mỗi ổ là một file chỉ viết nối.
import fs from "node:fs"
import { crc32 } from "node:zlib"

/* Số học trên 256 giá trị của một byte: cộng là XOR, nhân tra bảng. Nhờ vậy mọi kết quả vẫn vừa một byte */
const mu = new Uint8Array(512), lo = new Uint8Array(256)
for (let i = 0, x = 1; i < 255; i++) { mu[i] = mu[i + 255] = x; lo[x] = i; x = x << 1 ^ (x & 128 ? 0x11d : 0) }
const nhan = (a, b) => a && b ? mu[lo[a] + lo[b]] : 0, nghich = a => mu[255 - lo[a]]
const bangNhan = Array.from({ length: 256 }, (_, c) => Uint8Array.from({ length: 256 }, (_, x) => nhan(c, x)))

/* Mã xóa: k mảnh thật, m mảnh dư. Còn k mảnh bất kỳ trong k + m là dựng lại được */
export class MaXoa {
  constructor(k, m) { this.k = k; this.m = m; this.hang = Array.from({ length: k + m }, (_, i) => Array.from({ length: k }, (_, j) => i < k ? +(i === j) : nghich(i ^ j))) }
  tron(he, manh) { const ra = Buffer.alloc(manh[0].length); he.forEach((c, j) => { if (!c) return; const b = bangNhan[c], x = manh[j]; for (let p = 0; p < ra.length; p++) ra[p] ^= b[x[p]] }); return ra }
  cat(du) { const { k, m } = this, d = Math.ceil(du.length / k) || 1, dem = Buffer.alloc(d * k); du.copy(dem); const that = Array.from({ length: k }, (_, i) => dem.subarray(i * d, (i + 1) * d)); return [...that, ...Array.from({ length: m }, (_, i) => this.tron(this.hang[k + i], that))] }
  /* manh: mảng k + m phần tử, mảnh mất thì là null */
  ghep(manh, dai) {
    const { k } = this, co = manh.map((x, i) => x && i).filter(x => x !== null).slice(0, k)
    if (co.length < k) return null
    if (co.every((x, i) => x === i)) return Buffer.concat(manh.slice(0, k)).subarray(0, dai)
    const A = co.map((h, r) => [...this.hang[h], ...co.map((_, c) => +(r === c))])                // giải hệ phương trình: đảo ma trận
    for (let c = 0; c < k; c++) { const p = A.findIndex((h, r) => r >= c && h[c]); [A[c], A[p]] = [A[p], A[c]]; const n = nghich(A[c][c]); A[c] = A[c].map(x => nhan(x, n)); A.forEach((h, r) => { if (r !== c && h[c]) { const f = h[c]; A[r] = h.map((x, j) => x ^ nhan(f, A[c][j])) } }) }
    const nguon = co.map(i => manh[i]); return Buffer.concat(A.map(h => this.tron(h.slice(k), nguon))).subarray(0, dai)
  }
}

/* Một ổ: chỉ viết nối. Mỗi bản ghi: [mã kiểm][độ dài tên][độ dài dữ liệu, -1 là đã xóa][tên][dữ liệu] */
export class O {
  constructor(duong) { this.duong = duong; this.fd = fs.openSync(duong, "a+"); this.cho = new Map(); this.hong = false; this.docLai() }
  docLai() {                                                       // mở lại: đọc từ đầu, gặp bản ghi dở dang thì cắt ở đó
    const b = fs.readFileSync(this.duong); let p = 0
    while (p + 12 <= b.length) { const tl = b.readUInt32LE(p + 4), dl = b.readInt32LE(p + 8), het = p + 12 + tl + Math.max(dl, 0); if (het > b.length || crc32(b.subarray(p + 4, het)) !== b.readUInt32LE(p)) break; const t = b.toString("utf8", p + 12, p + 12 + tl); dl < 0 ? this.cho.delete(t) : this.cho.set(t, [p, het - p]); p = het }
    if (p < b.length) fs.ftruncateSync(this.fd, p); this.cuoi = p
  }
  viet(ten, du) { if (this.hong) return false; const t = Buffer.from(ten), b = Buffer.alloc(12 + t.length + (du?.length ?? 0)); b.writeUInt32LE(t.length, 4); b.writeInt32LE(du ? du.length : -1, 8); t.copy(b, 12); du?.copy(b, 12 + t.length); b.writeUInt32LE(crc32(b.subarray(4)), 0); fs.writeSync(this.fd, b); du ? this.cho.set(ten, [this.cuoi, b.length]) : this.cho.delete(ten); this.cuoi += b.length; return true }
  doc(ten) { const c = this.cho.get(ten); if (this.hong || !c) return null; const b = Buffer.alloc(c[1]); fs.readSync(this.fd, b, 0, c[1], c[0]); return crc32(b.subarray(4)) === b.readUInt32LE(0) ? b.subarray(12 + b.readUInt32LE(4)) : null }   // sai mã kiểm thì coi như mất
  don() { const moi = this.duong + ".moi", fd = fs.openSync(moi, "w"); let p = 0; for (const [t, [o, n]] of this.cho) { const b = Buffer.alloc(n); fs.readSync(this.fd, b, 0, n, o); fs.writeSync(fd, b); this.cho.set(t, [p, n]); p += n } fs.closeSync(fd); fs.closeSync(this.fd); fs.renameSync(moi, this.duong); this.fd = fs.openSync(this.duong, "a+"); this.cuoi = p }
}

export class Kho {
  constructor(o, k = 5, m = 4, ngau = Math.random) { Object.assign(this, { o, ma: new MaXoa(k, m), ngau, mucLuc: new Map(), so: 0 }) }
  /* mỗi mảnh: bốc hai ổ, chọn ổ vơi hơn. Các mảnh của một vật không bao giờ chung ổ */
  chon(n, tranh = []) { const ra = []; while (ra.length < n) { const b = () => { for (;;) { const i = Math.floor(this.ngau() * this.o.length); if (!this.o[i].hong && !ra.includes(i) && !tranh.includes(i)) return i } }; const x = b(), y = b(); ra.push(this.o[x].cuoi <= this.o[y].cuoi ? x : y) } return ra }
  put(khoa, du) {
    const id = "v" + ++this.so, manh = this.ma.cat(du), noi = this.chon(manh.length)
    manh.forEach((x, i) => this.o[noi[i]].viet(`${id}.${i}`, x))                                   // ghi dữ liệu trước (bản thật phải fsync rồi mới đổi mục lục)
    const cu = this.mucLuc.get(khoa); this.mucLuc.set(khoa, { id, noi, dai: du.length }); if (cu) this.bo(cu)   // rồi mới đổi mục lục: một bước, không có lúc nửa chừng
  }
  bo({ id, noi }) { noi.forEach((o, i) => this.o[o].viet(`${id}.${i}`, null)) }
  get(khoa) { const v = this.mucLuc.get(khoa); if (!v) return null; const manh = Array(v.noi.length).fill(null); let co = 0; for (let i = 0; i < manh.length && co < this.ma.k; i++) if (manh[i] = this.o[v.noi[i]].doc(`${v.id}.${i}`)) co++; return this.ma.ghep(manh, v.dai) }
  xoa(khoa) { const v = this.mucLuc.get(khoa); if (v) { this.mucLuc.delete(khoa); this.bo(v) } }
  /* việc nền: đọc mọi mảnh, mảnh nào mất hay sai thì dựng lại ở ổ khác */
  quet() { let sua = 0, mat = 0; for (const v of this.mucLuc.values()) { const manh = v.noi.map((o, i) => this.o[o].doc(`${v.id}.${i}`)), thieu = manh.map((x, i) => x ? -1 : i).filter(i => i >= 0); if (!thieu.length) continue; const du = this.ma.ghep(manh, v.dai); if (!du) { mat++; continue } const lai = this.ma.cat(du), moi = this.chon(thieu.length, v.noi); thieu.forEach((i, j) => { this.o[v.noi[i]].viet(`${v.id}.${i}`, null); this.o[moi[j]].viet(`${v.id}.${i}`, lai[i]); v.noi[i] = moi[j]; sua++ }) } return { sua, mat } }
}
