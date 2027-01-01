// Một RocksDB thu nhỏ, ghi ra file thật. Không có: nhiều luồng, nén, bộ nhớ đệm khối, giao dịch.
import fs from "node:fs"
import path from "node:path"

const bam = (s, h) => { for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h ^= h >>> 15; h = Math.imul(h, 0x85ebca6b); return (h ^ (h >>> 13)) >>> 0 }

/* Bloom: trả lời "chắc chắn không có" hoặc "có thể có" */
export class Bloom {
  constructor(n, bit, mang) { this.m = Math.max(64, Math.ceil(n * bit)); this.k = Math.max(1, Math.round(bit * 0.69)); this.a = mang ?? new Uint8Array((this.m >> 3) + 1) }
  *cho(khoa) { const a = bam(khoa, 2166136261), b = bam(khoa, 40503) | 1; for (let i = 0; i < this.k; i++) yield ((a + Math.imul(i, b)) >>> 0) % this.m }
  them(khoa) { for (const i of this.cho(khoa)) this.a[i >> 3] |= 1 << (i & 7) }
  coThe(khoa) { for (const i of this.cho(khoa)) if (!(this.a[i >> 3] & (1 << (i & 7)))) return false; return true }
}

/* Một mục trên đĩa: [độ dài khóa][độ dài giá trị, -1 là bia mộ][khóa][giá trị] */
const goi = (k, v) => { const a = Buffer.from(k), n = v === null ? 0 : v.length, b = Buffer.allocUnsafe(6 + a.length + n); b.writeUInt16LE(a.length, 0); b.writeInt32LE(v === null ? -1 : n, 2); a.copy(b, 6); if (n) v.copy(b, 6 + a.length); return b }
function* mo(b) { for (let p = 0; p + 6 <= b.length;) { const kl = b.readUInt16LE(p), vl = b.readInt32LE(p + 2), q = p + 6 + kl, het = q + Math.max(vl, 0); if (het > b.length) return; yield [b.toString("utf8", p + 6, q), vl < 0 ? null : b.subarray(q, het)]; p = het } }

/* SST: các khối khoảng 4 KB, khóa tăng dần, không bao giờ sửa. Cuối file là mục lục và Bloom */
class SST {
  constructor(kho, ten, tin) { Object.assign(this, tin, { kho, ten }); this.fd = fs.openSync(path.join(kho.dir, ten), "r"); this.bloom = tin.bloom && new Bloom(tin.n, kho.o.bit, tin.bloom) }
  static viet(kho, muc) {
    const ten = `${String(++kho.soFile).padStart(6, "0")}.sst`, fd = fs.openSync(path.join(kho.dir, ten), "w")
    const mucLuc = [], khoa = []; let khoi = [], dai = 0, off = 0, dau, cuoi
    const day = () => { if (!dai) return; const b = Buffer.concat(khoi, dai); fs.writeSync(fd, b); mucLuc.push([dau, off, dai]); off += dai; khoi = []; dai = 0 }
    for (const [k, v] of muc) { if (!dai) dau = k; const b = goi(k, v); khoi.push(b); dai += b.length; cuoi = k; khoa.push(k); if (dai >= kho.o.khoi) day() }
    day()
    let bloom = null
    if (kho.o.bit) { const bl = new Bloom(khoa.length, kho.o.bit); for (const k of khoa) bl.them(k); bloom = bl.a }
    const duoi = Buffer.from(JSON.stringify({ n: khoa.length, mucLuc, cuoi, co: off, bloom: bloom && Buffer.from(bloom).toString("base64") }))
    const so = Buffer.alloc(8); so.writeDoubleLE(off); fs.writeSync(fd, duoi); fs.writeSync(fd, so)
    if (kho.o.ep) fs.fdatasyncSync(fd)
    fs.closeSync(fd); kho.do.ghi += off + duoi.length + 8
    return SST.mo(kho, ten, { n: khoa.length, mucLuc, cuoi, co: off, bloom })
  }
  static mo(kho, ten, tin) {
    if (!tin) { const b = fs.readFileSync(path.join(kho.dir, ten)), off = b.readDoubleLE(b.length - 8); tin = JSON.parse(b.subarray(off, -8)); if (tin.bloom) tin.bloom = Buffer.from(tin.bloom, "base64") }
    return new SST(kho, ten, { ...tin, dau: tin.mucLuc[0][0] })
  }
  doc(i) { const [, off, dai] = this.mucLuc[i], b = Buffer.allocUnsafe(dai); fs.readSync(this.fd, b, 0, dai, off); this.kho.do.doc++; return b }
  tim(k) {
    if (k < this.dau || k > this.cuoi) return undefined
    if (this.bloom && !this.bloom.coThe(k)) { this.kho.do.bloomChan++; return undefined }
    let a = 0, b = this.mucLuc.length - 1
    while (a < b) { const g = (a + b + 1) >> 1; if (this.mucLuc[g][0] <= k) a = g; else b = g - 1 }
    for (const [x, v] of mo(this.doc(a))) if (x === k) return v
    return undefined
  }
  *het() { for (let i = 0; i < this.mucLuc.length; i++) yield* mo(this.doc(i)) }
  bo() { fs.closeSync(this.fd); fs.unlinkSync(path.join(this.kho.dir, this.ten)) }
}

/* Trộn nhiều dãy đã sắp. Dãy đứng trước là mới hơn: cùng khóa thì bản mới thắng */
function* tron(day, boBia) {
  const dang = day.map(d => d[Symbol.iterator]()), dau = dang.map(d => d.next())
  for (;;) {
    let min = -1
    for (let i = 0; i < dau.length; i++) if (!dau[i].done && (min < 0 || dau[i].value[0] < dau[min].value[0])) min = i
    if (min < 0) return
    const [k, v] = dau[min].value
    for (let i = 0; i < dau.length; i++) if (!dau[i].done && dau[i].value[0] === k) dau[i] = dang[i].next()
    if (v !== null || !boBia) yield [k, v]
  }
}

export class MiniRocks {
  constructor(dir, o = {}) {
    this.dir = dir; this.o = { ram: 256e3, khoi: 4096, bit: 10, kieu: "tầng", l0: 4, l1: 1e6, nhan: 10, file: 512e3, soNhat: true, ep: false, blob: Infinity, ...o }
    this.do = { dua: 0, ghi: 0, nhat: 0, doc: 0, bloomChan: 0, don: 0, docBlob: 0 }; this.soFile = 0; this.tang = [[]]; this.luot = []
    fs.mkdirSync(dir, { recursive: true }); this.bang = new Map(); this.coBang = 0
    const mf = path.join(dir, "MANIFEST")
    if (fs.existsSync(mf)) { const m = JSON.parse(fs.readFileSync(mf)); this.soFile = m.soFile; this.tang = m.tang.map(t => t.map(x => SST.mo(this, x))) }
    const wal = path.join(dir, "WAL")
    if (fs.existsSync(wal)) for (const [k, v] of mo(fs.readFileSync(wal))) { this.bang.set(k, v && Buffer.from(v)); this.coBang += k.length + 6 + (v?.length ?? 0) }
    this.wal = fs.openSync(wal, "a"); this.blobFd = fs.openSync(path.join(dir, "BLOB"), "a+"); this.blobOff = fs.fstatSync(this.blobFd).size
  }
  put(k, v) {
    const b = goi(k, v)
    if (this.o.soNhat) { fs.writeSync(this.wal, b); if (this.o.ep) fs.fdatasyncSync(this.wal); this.do.nhat += b.length }   // 1. nhật ký trước
    this.bang.set(k, v); this.coBang += b.length; this.do.dua += b.length                                                     // 2. rồi mới vào RAM
    if (this.coBang >= this.o.ram) this.xa()
  }
  del(k) { this.put(k, null) }                       // xóa là ghi thêm một tấm bia
  get(k) {
    if (this.bang.has(k)) return this.bang.get(k) ?? undefined
    for (const [i, t] of this.tang.entries()) {      // từ mới tới cũ
      const xem = i && this.o.kieu === "tầng" ? [this.trong(t, k)] : [...t].reverse()
      for (const f of xem) { const v = f?.tim(k); if (v !== undefined) return v === null ? undefined : this.layBlob(v) }
    }
  }
  xa() {                                             // RAM đầy: sắp thứ tự, viết một mạch
    if (!this.bang.size) return
    const muc = [...this.bang].sort((a, b) => a[0] < b[0] ? -1 : 1).map(([k, v]) => [k, this.tachBlob(v)])
    this.tang[0].push(SST.viet(this, muc)); this.ghiManifest()
    fs.ftruncateSync(this.wal); this.bang = new Map(); this.coBang = 0
    if (this.o.tuDon !== false) this.don()
  }
  trong(t, k) { let a = 0, b = t.length - 1; while (a < b) { const g = (a + b + 1) >> 1; if (t[g].dau <= k) a = g; else b = g - 1 } return t[a] }
  tachBlob(v) { if (v === null || v.length < this.o.blob) return v && (this.o.blob < Infinity ? Buffer.concat([Buffer.from([0]), v]) : v); const c = Buffer.alloc(13); c[0] = 1; c.writeDoubleLE(this.blobOff, 1); c.writeUInt32LE(v.length, 9); fs.writeSync(this.blobFd, v); this.blobOff += v.length; this.do.ghi += v.length; return c }
  layBlob(v) { if (this.o.blob === Infinity) return v; if (!v[0]) return v.subarray(1); const n = v.readUInt32LE(9), b = Buffer.allocUnsafe(n); fs.readSync(this.blobFd, b, 0, n, v.readDoubleLE(1)); this.do.docBlob++; return b }
  ghiManifest() { const f = path.join(this.dir, "MANIFEST"); fs.writeFileSync(f + ".moi", JSON.stringify({ soFile: this.soFile, tang: this.tang.map(t => t.map(x => x.ten)) })); fs.renameSync(f + ".moi", f) }
  /* Viết dãy mục ra một hay nhiều file, mỗi file không quá o.file */
  viet(muc, motFile) {
    const ra = [], it = muc[Symbol.iterator](); let x = it.next(); const o = this.o
    while (!x.done) { let co = 0; ra.push(SST.viet(this, (function* () { while (!x.done && (motFile || co < o.file)) { const m = x.value; co += m[0].length + 6 + (m[1]?.length ?? 0); yield m; x = it.next() } })())) }
    return ra
  }
  thay(cu, i, moi) { for (const t of this.tang) for (const f of cu) { const j = t.indexOf(f); if (j >= 0) t.splice(j, 1) } (this.tang[i] ??= []).push(...moi); if (this.o.kieu === "tầng" && i) this.tang[i].sort((a, b) => a.dau < b.dau ? -1 : 1); this.ghiManifest(); for (const f of cu) f.bo(); this.do.don++ }
  hanMuc(i) { return this.o.l1 * this.o.nhan ** (i - 1) }
  don() {
    const { kieu, l0 } = this.o
    if (kieu === "không") return
    if (kieu === "hết") { const cu = this.tang[0]; if (cu.length > 1) this.thay([...cu], 0, this.viet(tron([...cu].reverse().map(f => f.het()), true), true)); return }
    if (kieu === "lớp") { for (let i = 0; i < this.tang.length; i++) if (this.tang[i].length >= l0) { const cu = [...this.tang[i]], cuoi = !this.tang.slice(i + 1).some(t => t.length); this.thay(cu, i + 1, this.viet(tron(cu.reverse().map(f => f.het()), cuoi), true)) } return }
    for (;;) {                                                       // dọn theo tầng
      let i = this.tang[0].length >= l0 ? 0 : this.tang.findIndex((t, j) => j && t.reduce((s, f) => s + f.co, 0) > this.hanMuc(j))
      if (i < 0) return
      const t = this.tang[i]                                         // tầng 0 chồng nhau nên lấy hết, tầng dưới lấy một file
      const lay = i ? [t.find(f => f.dau > (this.luot[i] ?? "")) ?? t[0]] : [...t].reverse()
      if (i) this.luot[i] = lay[0].dau
      const dau = lay.reduce((m, f) => f.dau < m ? f.dau : m, lay[0].dau), cuoi = lay.reduce((m, f) => f.cuoi > m ? f.cuoi : m, "")
      const duoi = (this.tang[i + 1] ?? []).filter(f => f.cuoi >= dau && f.dau <= cuoi)
      const day = !this.tang.slice(i + 2).some(x => x.length)        // không còn gì bên dưới thì mới được bỏ bia mộ
      this.thay([...lay, ...duoi], i + 1, this.viet(tron([...lay, ...duoi].map(f => f.het()), day)))
    }
  }
  *quet(tu = "", den = "\uffff") { const day = [[...this.bang].sort((a, b) => a[0] < b[0] ? -1 : 1)]; for (const t of this.tang) for (const f of [...t].reverse()) day.push(f.het()); for (const [k, v] of tron(day, true)) if (k >= tu && k < den) yield [k, v] }
  soFileSST() { return this.tang.reduce((s, t) => s + t.length, 0) }
  coDia() { return this.tang.flat().reduce((s, f) => s + f.co, 0) }
  dong() { for (const f of this.tang.flat()) fs.closeSync(f.fd); fs.closeSync(this.wal); fs.closeSync(this.blobFd) }
}
