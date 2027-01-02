// Một ClickHouse thu nhỏ: mỗi cột một file nén, sắp theo khóa, index thưa, chạy theo khối, khúc được gộp dần.
import fs from "node:fs"
import path from "node:path"
import { createHash } from "node:crypto"
import { zstdCompressSync, zstdDecompressSync } from "node:zlib"

export const HAT = 8192                                                                    // một hạt: đơn vị nhỏ nhất được đọc
export const dem = { doc: 0, hat: 0, dong: 0 }
const nen = b => zstdCompressSync(b), byte = a => Buffer.from(a.buffer, a.byteOffset, a.byteLength)

/* Nén một hạt số: thử ghi thẳng và ghi khoảng cách, cái nào nhỏ hơn thì lấy */
function nenHat(a) { const k = new Int32Array(a.length); for (let i = 0, t = 0; i < a.length; i++) { k[i] = a[i] - t; t = a[i] } const x = nen(byte(a)), y = nen(byte(k)); return y.length < x.length ? [1, y] : [0, x] }
function moHat(kieu, b) { const r = zstdDecompressSync(b), a = new Int32Array(r.buffer.slice(r.byteOffset, r.byteOffset + r.length)); if (kieu) for (let i = 1; i < a.length; i++) a[i] += a[i - 1]; return a }

/* Ghi một khúc: thư mục tạm, xong hết mới đổi tên. cot: { tên: Int32Array hoặc mảng chữ }, đã sắp theo khóa */
function ghiKhuc(thuMuc, ten, khoa, cot) {
  const tam = path.join(thuMuc, "tam-" + ten), n = Object.values(cot)[0].length, meta = { n, khoa, cot: {} }; fs.rmSync(tam, { recursive: true, force: true }); fs.mkdirSync(tam)
  for (const [c, goc] of Object.entries(cot)) {
    let a = goc, tu; if (!(a instanceof Int32Array)) { const m = new Map(); a = Int32Array.from(goc, x => { let i = m.get(x); if (i === undefined) m.set(x, i = m.size); return i }); tu = [...m.keys()] }   // chữ lặp lại nhiều: thay bằng số
    const hat = [], ra = []; let p = 0; for (let i = 0; i < n; i += HAT) { const h = a.subarray(i, i + HAT); let lo = Infinity, hi = -Infinity; for (const x of h) { if (x < lo) lo = x; if (x > hi) hi = x } const [kieu, b] = nenHat(h); hat.push([p, b.length, kieu, lo, hi, h[0], h.at(-1)]); p += b.length; ra.push(b) }
    fs.writeFileSync(path.join(tam, c), Buffer.concat(ra)); meta.cot[c] = { hat, tu }
  }
  fs.writeFileSync(path.join(tam, "meta"), JSON.stringify(meta)); fs.renameSync(tam, path.join(thuMuc, ten)); return moKhuc(thuMuc, ten)
}
const moKhuc = (thuMuc, ten) => ({ ten, duong: path.join(thuMuc, ten), ...JSON.parse(fs.readFileSync(path.join(thuMuc, ten, "meta"), "utf8")), tu: +ten.split("-")[0], den: +ten.split("-")[1] })
function docHat(k, c, i) { k.fd ??= {}; k.fd[c] ??= fs.openSync(path.join(k.duong, c)); const [p, dai, kieu] = k.cot[c].hat[i], b = Buffer.allocUnsafe(dai); fs.readSync(k.fd[c], b, 0, dai, p); dem.doc += dai; return moHat(kieu, b) }
const dongKhuc = k => { for (const f of Object.values(k.fd ?? {})) fs.closeSync(f); k.fd = undefined }

export class Bang {
  /* khoa: các cột để sắp. cong: các cột được cộng dồn khi hai dòng trùng khóa (bảng gộp sẵn) */
  constructor(thuMuc, khoa, cong) {
    Object.assign(this, { thuMuc, khoa, cong, theo: [], dau: [], chep: 0 }); fs.mkdirSync(thuMuc, { recursive: true })
    const ds = []; for (const t of fs.readdirSync(thuMuc)) if (t.startsWith("tam-")) fs.rmSync(path.join(thuMuc, t), { recursive: true }); else ds.push(moKhuc(thuMuc, t))
    this.khuc = ds.filter(k => !ds.some(x => x !== k && x.tu <= k.tu && x.den >= k.den) || (fs.rmSync(k.duong, { recursive: true }), false)).sort((a, b) => a.tu - b.tu); this.so = Math.max(0, ...this.khuc.map(k => k.den + 1))
  }
  /* Mỗi lần chèn là một khúc mới, đã sắp sẵn. Mớ nào vừa chèn rồi thì bỏ qua */
  chen(cot) { const d = createHash("md5"); for (const a of Object.values(cot)) d.update(a instanceof Int32Array ? byte(a) : JSON.stringify(a)); const h = d.digest("hex"); if (this.dau.includes(h)) return false; this.dau.push(h); if (this.dau.length > 100) this.dau.shift(); const s = this.so++; this.khuc.push(ghiKhuc(this.thuMuc, `${s}-${s}`, this.khoa, this.sap(cot))); this.chep += this.khuc.at(-1).n; for (const f of this.theo) f(cot); return true }
  sap(cot) {
    const ten = Object.keys(cot), n = cot[ten[0]].length, K = this.khoa.map(c => cot[c]), t = Uint32Array.from({ length: n }, (_, i) => i), so = (a, b) => { for (const k of K) if (k[a] !== k[b]) return k[a] < k[b] ? -1 : 1; return a - b }; t.sort(so)
    let giu = t, tong; if (this.cong) { const g = []; tong = {}; for (const c of this.cong) tong[c] = []; for (const i of t) { const moi = !g.length || K.some(k => k[i] !== k[g.at(-1)]); if (moi) { g.push(i); for (const c of this.cong) tong[c].push(cot[c][i]) } else for (const c of this.cong) tong[c][g.length - 1] += cot[c][i] } giu = g }
    return Object.fromEntries(ten.map(c => [c, tong?.[c] ? Int32Array.from(tong[c]) : cot[c] instanceof Int32Array ? Int32Array.from(giu, i => cot[c][i]) : Array.from(giu, i => cot[c][i])]))
  }
  /* Gộp m khúc đứng cạnh nhau thành một. Khúc cũ chỉ bị xóa khi khúc mới đã nằm đúng chỗ */
  gop(m = 8) { let i = -1; for (let j = 0; j + m <= this.khuc.length; j++) { const g = this.khuc.slice(j, j + m).map(k => k.n); if (Math.max(...g) <= 4 * Math.min(...g)) { i = j; break } } if (i < 0) return false; this.nhap(i, m); return true }
  nhap(i, m) { const g = this.khuc.slice(i, i + m), cot = {}; for (const c of Object.keys(g[0].cot)) { const ds = g.map(k => this.caCot(k, c)); cot[c] = g[0].cot[c].tu ? ds.flat() : Int32Array.from(ds.flatMap(x => [...x])) } const k = ghiKhuc(this.thuMuc, `${g[0].tu}-${g.at(-1).den}`, this.khoa, this.sap(cot)); this.khuc.splice(i, m, k); this.chep += k.n; for (const x of g) { dongKhuc(x); fs.rmSync(x.duong, { recursive: true }) } }
  caCot(k, c) { const ra = []; for (let i = 0; i < k.cot[c].hat.length; i++) ra.push(docHat(k, c, i)); const t = k.cot[c].tu; return t ? ra.flatMap(a => Array.from(a, x => t[x])) : Int32Array.from(ra.flatMap(a => [...a])) }

  /* loc: { cột: [từ, đến] hoặc "chữ" }, nhom: cột để nhóm, tong: cột để cộng. Trả về TRẠNG THÁI: nhóm -> [số dòng, tổng] */
  tinh({ loc = {}, nhom, tong, phan = 0, tren = 1, boQua = true }) {
    const ra = new Map(); let stt = 0
    for (const k of this.khuc) {
      const L = Object.entries(loc).map(([c, v]) => { const t = k.cot[c].tu; if (!t) return [c, v[0], v[1]]; const i = t.indexOf(v); return [c, i, i] }); if (L.some(([, a]) => a === -1)) continue
      const tu = nhom && k.cot[nhom].tu, N = tu ? new Float64Array(tu.length) : null, T = tu ? new Float64Array(tu.length) : null, M = new Map()
      for (let i = 0; i * HAT < k.n; i++) {
        if (boQua && L.some(([c, a, b]) => k.cot[c].hat[i][3] > b || k.cot[c].hat[i][4] < a)) continue                     // hạt này chắc chắn không có gì
        if (stt++ % tren !== phan) continue; dem.hat++; const n = Math.min(HAT, k.n - i * HAT); dem.dong += n
        let chon = null, m = n; for (const [c, a, b] of L) { const h = docHat(k, c, i), moi = new Uint32Array(m); let q = 0; if (chon) for (let j = 0; j < m; j++) { const x = chon[j]; moi[q] = x; q += h[x] >= a & h[x] <= b } else for (let j = 0; j < n; j++) { moi[q] = j; q += h[j] >= a & h[j] <= b } chon = moi; m = q; if (!m) break }
        if (!m) continue                                                                                            // lọc xong hết sạch thì khỏi mở các cột còn lại
        const g = nhom ? docHat(k, nhom, i) : null, s = tong ? docHat(k, tong, i) : null
        if (tu) { if (chon) for (let j = 0; j < m; j++) { const x = chon[j], y = g[x]; N[y]++; if (s) T[y] += s[x] } else for (let j = 0; j < n; j++) { const y = g[j]; N[y]++; if (s) T[y] += s[j] } }
        else for (let j = 0; j < m; j++) { const x = chon ? chon[j] : j, y = g ? g[x] : "tất cả"; let o = M.get(y); if (!o) M.set(y, o = [0, 0]); o[0]++; if (s) o[1] += s[x] }
      }
      if (tu) for (let y = 0; y < tu.length; y++) if (N[y]) M.set(tu[y], [N[y], T[y]]); tron(ra, M)
    }
    return ra
  }
  get bytes() { return this.khuc.reduce((a, k) => a + Object.values(k.cot).reduce((b, c) => b + c.hat.at(-1)[0] + c.hat.at(-1)[1], 0), 0) }
  dong() { this.khuc.forEach(dongKhuc) }
}
/* Trộn hai trạng thái. Nhờ hàm này mà nhiều khúc, nhiều nhân, nhiều máy đều làm như nhau */
export function tron(vao, them) { for (const [k, [n, t]] of them) { const o = vao.get(k); if (o) { o[0] += n; o[1] += t } else vao.set(k, [n, t]) } return vao }
