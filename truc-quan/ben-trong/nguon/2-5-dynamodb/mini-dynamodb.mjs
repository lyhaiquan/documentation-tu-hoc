// Một DynamoDB thu nhỏ: bảng cắt phần, suất dùng, nhóm ba bản có máy chính. Thời gian là giả, tính bằng giây.
import { createHash } from "node:crypto"
import { crc32 } from "node:zlib"
export const bam = s => createHash("md5").update(s).digest().readUInt32BE(0)

/* Xô suất: mỗi giây rót thêm một ít, mỗi lệnh múc ra một ít, hết thì từ chối */
export class Xo {
  constructor(moiGiay, chua = moiGiay) { Object.assign(this, { moiGiay, chua, con: chua, luc: 0 }) }
  rot(t) { this.con = Math.min(this.chua, this.con + (t - this.luc) * this.moiGiay); this.luc = t }
  muc(t, n = 1) { this.rot(t); if (this.con < n) return false; this.con -= n; return true }
}

/* Bảng đồ: mỗi phần giữ một đoạn liền nhau của dải băm. Tìm phần là tìm mốc lớn nhất không vượt quá khóa */
export class Bang {
  constructor() { this.moc = [0]; this.phan = [{ id: 0, khoa: new Map(), dem: new Map() }]; this.soPhan = 1; this.daChep = 0 }
  cho(h) { let a = 0, b = this.moc.length - 1; while (a < b) { const g = (a + b + 1) >> 1; if (this.moc[g] <= h) a = g; else b = g - 1 } return a }
  ghi(k, v, h = bam(k)) { const p = this.phan[this.cho(h)]; p.khoa.set(k, [h, v]); p.dem.set(h, (p.dem.get(h) ?? 0) + 1); return p }
  /* Tách một phần. Theo cỡ thì cắt giữa các khóa, theo lượt dùng thì cắt ở chỗ chia đôi số lượt */
  tach(i, theoLuot = false) {
    const p = this.phan[i], ds = theoLuot ? [...p.dem].sort((a, b) => a[0] - b[0]) : [...p.khoa.values()].map(x => [x[0], 1]).sort((a, b) => a[0] - b[0])
    const tong = ds.reduce((s, x) => s + x[1], 0); let chay = 0, moc = null
    for (const [h, n] of ds) { if (chay > 0 && chay + n / 2 >= tong / 2) { moc = h; break } chay += n }
    if (moc === null || ds.some(x => x[1] > tong * .8)) return false              // một món chiếm gần hết thì tách cũng vô ích
    const moi = { id: this.soPhan++, khoa: new Map(), dem: new Map() }
    for (const [k, x] of p.khoa) if (x[0] >= moc) { moi.khoa.set(k, x); p.khoa.delete(k); this.daChep++ }
    p.dem.clear(); this.moc.splice(i + 1, 0, moc); this.phan.splice(i + 1, 0, moi); return true
  }
}

/* Một nhóm giữ một phần: ba bản sao, một máy chính có hợp đồng thuê. Bản nhật ký chỉ giữ sổ, không giữ cây */
export class Nhom {
  constructor({ thue = 2, chepCay = 200, chepSo = 5, coNhatKy = true } = {}) {
    Object.assign(this, { thue, chepCay, chepSo, coNhatKy, t: 0, ky: 1, chinh: 0, hetThue: thue })
    this.ban = [0, 1, 2].map(() => this.moi("cây")); this.ban.forEach(b => b.san = 0)
  }
  moi(loai) { return { loai, song: true, san: Infinity, so: [], ky: 1 } }
  duSuc(b) { return b.song && b.san <= this.t }
  /* mỗi giây: máy chính gia hạn thuê, ai hỏng thì thay, mất máy chính thì bầu */
  nhip(dt = 1) {
    this.t += dt; const c = this.ban[this.chinh]
    if (c && this.duSuc(c)) { if (this.ban.filter(b => this.duSuc(b)).length >= 2) this.hetThue = this.t + this.thue }
    else if (this.t > this.hetThue) this.bau()                                    // đợi hợp đồng cũ hết hạn rồi mới được lên thay
    const nguon = this.ban[this.chinh]
    if (nguon && this.duSuc(nguon)) for (const [i, b] of this.ban.entries()) {
      if (!b.song) { this.ban[i] = this.moi(this.coNhatKy && b.loai === "cây" ? "sổ" : "cây"); this.ban[i].san = this.t + (this.ban[i].loai === "sổ" ? this.chepSo : this.chepCay) }
      else if (b.san > this.t - dt && b.san <= this.t) { b.so = [...nguon.so]; b.ky = this.ky }                                 // chép xong, vào nhóm
      else if (b.loai === "sổ" && this.t > b.san + this.chepCay) b.loai = "cây"       // có sổ đỡ rồi, cây chép từ từ phía sau
    }
  }
  bau() { const ds = this.ban.map((b, i) => [b, i]).filter(([b]) => this.duSuc(b)); if (ds.length < 2) return        // không đủ hai máy thì không ai được lên
    ds.sort(([a], [b]) => b.ky - a.ky || b.so.length - a.so.length); this.chinh = ds[0][1]; this.ky++; this.hetThue = this.t + this.thue; for (const [b] of ds) { b.so = [...ds[0][0].so]; b.ky = this.ky } }
  /* ghi: máy chính viết sổ, gửi cho hai máy kia, đủ hai trong ba viết xong thì báo */
  ghi(x) {
    const c = this.ban[this.chinh]; if (!this.duSuc(c) || this.t > this.hetThue) return false
    const nhan = this.ban.filter(b => this.duSuc(b)); if (nhan.length < 2) return false
    for (const b of nhan) { b.so.push(x); b.ky = this.ky } return true
  }
  doc() { const c = this.ban[this.chinh]; return this.duSuc(c) && this.t <= this.hetThue ? c.so : null }
}

/* Mỗi dòng nhật ký mang mã kiểm. Sai một bit là biết ngay */
export const dong = s => { const b = Buffer.from(s), r = Buffer.allocUnsafe(b.length + 4); r.writeUInt32LE(crc32(b)); b.copy(r, 4); return r }
export const kiem = r => crc32(r.subarray(4)) === r.readUInt32LE(0)
