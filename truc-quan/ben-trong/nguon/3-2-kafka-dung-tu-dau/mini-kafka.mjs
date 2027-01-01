// Một Kafka thu nhỏ: log trên đĩa, số thứ tự chống trùng, nhóm người đọc, giao dịch, gọn log.
import fs from "node:fs"
import path from "node:path"
import { crc32 } from "node:zlib"

/* Một phân vùng = một thư mục, mỗi file là một khúc, tên file là số thứ tự đầu tiên trong nó.
   Một lô trên đĩa: [độ dài][mã kiểm][nội dung]. Nội dung: { pid, doi, seq, tx, dau, tin: [[số thứ tự, khóa, giá trị]…] } */
export class Log {
  constructor(thuMuc, toiDa = 1 << 20) {
    Object.assign(this, { thuMuc, toiDa, khuc: [], ke: 0, nguoiGui: new Map(), mo: new Map(), huy: [] }); fs.mkdirSync(thuMuc, { recursive: true })
    for (const f of fs.readdirSync(thuMuc).filter(f => f.endsWith(".log")).sort()) {           // mở lại: đi qua mọi lô, dựng lại trí nhớ
      const k = this.themKhuc(+f.slice(0, -4)), b = fs.readFileSync(k.duong); let p = 0
      for (let r; r = lo(b, p); p = r.het) this.nho(r.lo, k, p); if (p < b.length) fs.ftruncateSync(k.fd, p); k.dai = p
    }
    if (!this.khuc.length) this.themKhuc(0)
  }
  themKhuc(dau) { const duong = path.join(this.thuMuc, String(dau).padStart(12, "0") + ".log"), k = { dau, duong, fd: fs.openSync(duong, "a+"), dai: 0, lo: [] }; this.khuc.push(k); return k }
  nho(l, k, p) {
    k.lo.push([l.tin[0][0], p]); this.ke = Math.max(this.ke, l.cuoi + 1)
    if (l.seq !== undefined) this.nguoiGui.set(l.pid, { doi: l.doi, seq: l.seq, noi: l.tin[0][0] })
    if (l.dau) { const tu = this.mo.get(l.tx); this.mo.delete(l.tx); if (l.dau === "hủy" && tu !== undefined) this.huy.push([l.tx, tu, l.tin[0][0]]) } else if (l.tx && !this.mo.has(l.tx)) this.mo.set(l.tx, l.tin[0][0])
  }
  /* Nối một lô vào cuối. Cùng người gửi, cùng số thứ tự lô thì đó là gửi lại: trả về chỗ cũ, không ghi nữa */
  noi(tin, { pid, doi = 0, seq, tx, dau } = {}) {
    const g = this.nguoiGui.get(pid); if (g && doi < g.doi) throw Error("người gửi đời cũ"); if (g && seq !== undefined && doi === g.doi && seq <= g.seq) return g.noi
    let k = this.khuc.at(-1); if (k.dai >= this.toiDa) k = this.themKhuc(this.ke)
    const l = { pid, doi, seq, tx, dau, tin: tin.map(([a, b], i) => [this.ke + i, a, b]), cuoi: this.ke + tin.length - 1 }, b = goi(l)
    fs.writeSync(k.fd, b); this.nho(l, k, k.dai); k.dai += b.length; return l.tin[0][0]
  }
  /* chiChot: dừng trước giao dịch đầu tiên còn mở, và bỏ qua tin của giao dịch đã hủy */
  doc(tu, toi = 500, chiChot = false) {
    const het = chiChot ? Math.min(this.ke, ...this.mo.values()) : this.ke, ra = []; let i = this.khuc.findLastIndex(k => k.dau <= tu); if (i < 0) i = 0
    for (; i < this.khuc.length && ra.length < toi; i++) { const k = this.khuc[i], b = fs.readFileSync(k.duong); let t = 0, c = k.lo.length; while (t < c) { const g = (t + c) >> 1; k.lo[g][0] <= tu ? t = g + 1 : c = g } let p = k.lo[Math.max(0, t - 1)]?.[1] ?? 0
      for (let r; (r = lo(b, p)) && ra.length < toi; p = r.het) { const l = r.lo; if (l.tin[0][0] >= het) return { tin: ra, ke: het }; if (l.dau || chiChot && l.tx && this.huy.some(([x, a, z]) => x === l.tx && l.tin[0][0] >= a && l.tin[0][0] < z)) { tu = Math.max(tu, l.cuoi + 1); continue } for (const t of l.tin) if (t[0] >= tu) ra.push(t); tu = Math.max(tu, l.cuoi + 1) } }
    return { tin: ra, ke: Math.min(tu, het) }
  }
  /* Gọn log: mỗi khóa chỉ giữ giá trị cuối. Số thứ tự không đổi, chỉ có chỗ trống. Khúc đang ghi thì để yên */
  gon() {
    const cuoi = new Map(); for (const k of this.khuc) for (const t of tatCa(k)) cuoi.set(t[1], t[0])
    for (const k of this.khuc.slice(0, -1)) { const b = fs.readFileSync(k.duong), ra = []; let p = 0, q = 0; k.lo = []; for (let r; r = lo(b, p); p = r.het) { const l = r.lo; l.tin = l.tin.filter(t => cuoi.get(t[1]) === t[0]); if (!l.tin.length) continue; const x = goi(l); k.lo.push([l.tin[0][0], q]); q += x.length; ra.push(x) } fs.closeSync(k.fd); fs.writeFileSync(k.duong + ".moi", Buffer.concat(ra)); fs.renameSync(k.duong + ".moi", k.duong); k.fd = fs.openSync(k.duong, "a+"); k.dai = q }
  }
  get bytes() { return this.khuc.reduce((a, k) => a + k.dai, 0) }
  dong() { this.khuc.forEach(k => fs.closeSync(k.fd)) }
}
const goi = l => { const n = Buffer.from(JSON.stringify(l)), d = Buffer.alloc(8); d.writeUInt32LE(n.length, 0); d.writeUInt32LE(crc32(n), 4); return Buffer.concat([d, n]) }
const lo = (b, p) => { if (p + 8 > b.length) return null; const het = p + 8 + b.readUInt32LE(p), n = b.subarray(p + 8, het); return het > b.length || crc32(n) !== b.readUInt32LE(p + 4) ? null : { lo: JSON.parse(n), het } }
function* tatCa(k) { const b = fs.readFileSync(k.duong); for (let p = 0, r; r = lo(b, p); p = r.het) if (!r.lo.dau) yield* r.lo.tin }

/* Chia phân vùng cho người đọc: ai đang giữ gì thì để yên, chỉ dời phần dư */
export function chia(nguoi, soPhan, cu = new Map()) {
  const moi = new Map(nguoi.map(n => [n, []])), du = [], san = Math.floor(soPhan / nguoi.length); let thua = soPhan % nguoi.length
  const conGiu = new Set(); for (const n of nguoi) for (const p of cu.get(n) ?? []) { const m = moi.get(n), tran = san + (thua > 0 ? 1 : 0); if (m.length < tran) { m.push(p); conGiu.add(p); if (m.length === san + 1) thua-- } }
  for (let p = 0; p < soPhan; p++) if (!conGiu.has(p)) du.push(p)
  for (const n of nguoi) while (moi.get(n).length < san && du.length) moi.get(n).push(du.pop()); for (const n of nguoi) if (du.length && moi.get(n).length === san) moi.get(n).push(du.pop())
  return moi
}

/* Người điều phối giao dịch. Nó cũng chỉ là một cuốn log: ghi ý định trước, rồi mới đi đóng dấu từng phân vùng */
export class DieuPhoi {
  constructor(so, phan) { this.so = so; this.phan = phan; this.doi = new Map(); this.stt = 0; const tt = new Map(); for (const [, tx, v] of so.doc(0, 1e9).tin) { const x = JSON.parse(v); if (x.doi) this.doi.set(tx, x.doi); if (x.viec) tt.set(x.viec, { ...x, ten: tx }); this.stt++ } for (const x of tt.values()) if (x.la !== "xong") this.dongDau(x, x.la === "chốt" ? "chốt" : "hủy") }
  ghi(ten, x) { this.so.noi([[ten, JSON.stringify(x)]]); this.stt++ }
  vao(ten) { const doi = (this.doi.get(ten) ?? 0) + 1; this.doi.set(ten, doi); this.ghi(ten, { doi }); return { ten, doi } }        // đời mới vào thì đời cũ hết quyền
  mo(ai, noi) { if (this.doi.get(ai.ten) !== ai.doi) throw Error("người gửi đời cũ"); const x = { viec: `${ai.ten}#${this.stt}`, la: "mở", noi, ten: ai.ten }; this.ghi(ai.ten, x); return x }
  ket(ai, x, la, chet = () => {}) { if (this.doi.get(ai.ten) !== ai.doi) throw Error("người gửi đời cũ"); this.ghi(ai.ten, { ...x, la }); chet(); this.dongDau(x, la, chet) }   // dòng này nằm xuống là đã quyết
  dongDau(x, la, chet = () => {}) { for (const p of x.noi) { if (this.phan[p].mo.has(x.viec)) this.phan[p].noi([["", ""]], { tx: x.viec, dau: la }); chet() } this.ghi(x.ten, { ...x, la: "xong" }) }
}
