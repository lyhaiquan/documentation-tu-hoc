// Một Dynamo thu nhỏ: nhiều nút ngang hàng, không có máy chính. Mạng là giả, chạy trong một tiến trình.
import { createHash } from "node:crypto"
export const bam = s => createHash("md5").update(s).digest().readUInt32BE(0)

/* Vòng băm: mỗi máy rải nhiều điểm. Khóa thuộc về điểm đầu tiên gặp khi đi theo chiều kim đồng hồ */
export class Vong {
  constructor(may = [], soDiem = 64) { this.soDiem = soDiem; this.diem = []; this.them(...may) }
  them(...may) { for (const m of may) for (let i = 0; i < this.soDiem; i++) this.diem.push([bam(`${m}#${i}`), m]); this.diem.sort((a, b) => a[0] - b[0]) }
  bo(m) { this.diem = this.diem.filter(d => d[1] !== m) }
  *di(khoa) {                                       // đi vòng quanh, mỗi máy thật chỉ kể một lần
    const h = bam(khoa); let a = 0, b = this.diem.length, gap = new Set()
    while (a < b) { const g = (a + b) >> 1; if (this.diem[g][0] < h) a = g + 1; else b = g }
    for (let i = 0; i < this.diem.length; i++) { const m = this.diem[(a + i) % this.diem.length][1]; if (!gap.has(m)) { gap.add(m); yield m } }
  }
  lay(khoa, n) { const ra = []; for (const m of this.di(khoa)) { ra.push(m); if (ra.length === n) break } return ra }
}

/* Mỗi bản ghi mang hai thứ: dấu riêng [ai, lần thứ mấy] và đồng hồ "đã biết" {ai: tới lần thứ mấy}.
   Bản y thay được bản x khi người viết y đã nhìn thấy x. Không ai thay được ai thì giữ cả hai */
const thay = (y, x) => (y.biet[x.dau[0]] ?? 0) >= x.dau[1]
const trung = (x, y) => x.dau[0] === y.dau[0] && x.dau[1] === y.dau[1]
export const locBan = ds => ds.filter((x, i) => !ds.some(y => thay(y, x)) && ds.findIndex(y => trung(x, y)) === i)
export const nguCanhCua = ds => { const r = {}; for (const { dau: [ai, n], biet } of ds) for (const [k, v] of [[ai, n], ...Object.entries(biet)]) r[k] = Math.max(r[k] ?? 0, v); return r }

export class Nut {
  constructor(ten, cum) { Object.assign(this, { ten, cum, kho: new Map(), giuHo: [], doi: 1 }) }
  /* vai kẻ giữ dữ liệu */
  nhan(khoa, ds, choAi) {
    if (!choAi) return void this.kho.set(khoa, locBan([...(this.kho.get(khoa) ?? []), ...ds]))
    const h = this.giuHo.find(h => h.khoa === khoa && h.choAi === choAi)
    if (h) h.ds = locBan([...h.ds, ...ds]); else this.giuHo.push({ khoa, ds, choAi })
  }
  doc(khoa) { return locBan([...(this.kho.get(khoa) ?? []), ...this.giuHo.filter(h => h.khoa === khoa).flatMap(h => h.ds)]) }
  traLai() { const truoc = this.giuHo.length; this.giuHo = this.giuHo.filter(h => !this.cum.goi(this.ten, h.choAi, n => n.nhan(h.khoa, h.ds))); if (this.giuHo.length < truoc) this.doi++ }

  /* vai cửa vào: app gọi nút nào cũng được, nút đó chuyển cho máy đầu danh sách còn sống */
  put(khoa, gt, nguCanh = {}) {
    let ra = null
    for (const m of this.cum.long ? this.cum.vong.di(khoa) : this.cum.vong.lay(khoa, this.cum.N)) if (this.cum.goi(this.ten, m, n => { ra = n.dieuPhoi(khoa, gt, nguCanh) })) break
    return ra
  }
  dieuPhoi(khoa, gt, nguCanh) {
    const { N, W, long, vong } = this.cum, chinh = vong.lay(khoa, N), cu = this.doc(khoa)
    const ai = chinh.includes(this.ten) ? this.ten : `${this.ten}.${this.doi}`          // giữ hộ thì dùng tên tạm, trả xong đổi tên khác
    const ban = { gt, biet: nguCanh, dau: [ai, Math.max(nguCanh[ai] ?? 0, nguCanhCua(cu)[ai] ?? 0) + 1] }
    const ds = locBan([...cu, ban]); let duoc = 0; const vang = []
    for (const m of chinh) this.cum.goi(this.ten, m, n => n.nhan(khoa, ds)) ? duoc++ : vang.push(m)
    if (long && vang.length) for (const m of vong.di(khoa)) {                            // máy đúng chỗ vắng mặt: nhờ máy kế tiếp giữ hộ
      if (!vang.length) break
      if (!chinh.includes(m) && this.cum.goi(this.ten, m, n => n.nhan(khoa, ds, vang[0]))) { vang.shift(); duoc++ }
    }
    return duoc >= W ? ban.dau : null
  }
  get(khoa) {
    const { N, R, long, vong } = this.cum, chinh = vong.lay(khoa, N), tra = []
    for (const m of long ? vong.di(khoa) : chinh) { if (tra.length === N) break; let x; if (this.cum.goi(this.ten, m, n => { x = n.doc(khoa) })) tra.push([m, x]) }
    if (tra.length < R) return null
    const moi = locBan(tra.flatMap(t => t[1]))
    for (const [m, x] of tra) if (chinh.includes(m) && moi.some(b => !x.some(y => trung(b, y)))) this.cum.goi(this.ten, m, n => n.nhan(khoa, moi))   // tiện tay sửa cho máy còn cầm bản cũ
    return { ban: moi.map(b => b.gt), nguCanh: nguCanhCua(moi) }
  }
}

export class Cum {
  constructor(soMay, { N = 3, R = 2, W = 2, long = true, soDiem = 64 } = {}) {
    Object.assign(this, { N, R, W, long }); this.chet = new Set(); this.cat = null; this.goiDi = 0
    this.nut = Object.fromEntries(Array.from({ length: soMay }, (_, i) => ["m" + i, new Nut("m" + i, this)])); this.vong = new Vong(Object.keys(this.nut), soDiem)
  }
  toiDuoc(a, b) { return !this.chet.has(a) && !this.chet.has(b) && !(this.cat && this.cat(a) !== this.cat(b)) }
  goi(a, b, f) { if (!this.toiDuoc(a, b)) return false; this.goiDi++; f(this.nut[b]); return true }
}

/* Cây băm: lá là mã của một nhóm khóa, mỗi nút cha là mã của hai con. Hai cây giống gốc là giống hết */
export class CayBam {
  constructor(kho, sau = 12) { this.sau = sau; const la = 1 << sau; this.c = new Uint32Array(2 * la); this.nhom = Array.from({ length: la }, () => [])
    for (const [k, v] of kho) { const i = bam(k) >>> (32 - sau); this.nhom[i].push(k); this.c[la + i] = (this.c[la + i] + bam(k + "=" + v)) >>> 0 }
    for (let i = la - 1; i; i--) this.c[i] = bam(this.c[2 * i] + "," + this.c[2 * i + 1]) }
  khac(kia) { let hang = [1], so = 0; const la = 1 << this.sau, ra = []; while (hang.length) { const sau = []; for (const i of hang) { so++; if (this.c[i] === kia.c[i]) continue; if (i >= la) ra.push(i - la); else sau.push(2 * i, 2 * i + 1) } hang = sau } return { nhom: ra, so } }
}

/* Tin đồn: mỗi lượt, mỗi nút chọn bừa một nút khác rồi hai bên lấy tin mới hơn của nhau */
export function motLuotDon(so, ngau, song = () => true) {
  for (let i = 0; i < so.length; i++) { if (!song(i)) continue; so[i][i]++; const j = Math.floor(ngau() * so.length); if (j === i || !song(j)) continue; for (let k = 0; k < so.length; k++) so[i][k] = so[j][k] = Math.max(so[i][k], so[j][k]) }
}
