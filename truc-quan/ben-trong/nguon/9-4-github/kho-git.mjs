import { createHash } from 'node:crypto';
// Lõi của bài 9.4. Kho object, đếm object bằng bitmap, và ba bản ghi cùng một ref.
const ten = (loai, nd) => createHash('sha1').update(`${loai} ${Buffer.byteLength(nd)}\0`).update(nd).digest('hex');      // với nội dung file thì ra đúng mã của Git

// Ba loại object, trỏ vào nhau bằng băm: commit -> cây thư mục -> nội dung file
export class Kho { constructor() { this.o = new Map() }
  cat(loai, nd, tro = []) { const h = ten(loai, nd); if (!this.o.has(h)) this.o.set(h, { loai, nang: Buffer.byteLength(nd), tro }); return h }
  commit(file, cha, loi) { const muc = new Map(); for (const [duong, nd] of Object.entries(file)) { const p = duong.split('/'), d = p.slice(0, -1).join('/'); if (!muc.has(d)) muc.set(d, []); muc.get(d).push([p.at(-1), this.cat('blob', nd)]) }
    const con = [...muc].filter(([d]) => d).map(([d, m]) => [d, this.cat('tree', m.map(x => x.join(' ')).join('\n'), m.map(x => x[1]))]), goc = [...con, ...(muc.get('') ?? [])];
    const cay = this.cat('tree', goc.map(x => x.join(' ')).join('\n'), goc.map(x => x[1])); return this.cat('commit', `${cay} ${cha ?? ''} ${loi}`, cha ? [cay, cha] : [cay]) }
  toi(dau) { const thay = new Set(), h = [dau]; while (h.length) { const x = h.pop(); if (thay.has(x)) continue; thay.add(x); h.push(...this.o.get(x).tro) } return thay } }

// Bitmap: đánh số mọi object, mỗi commit được chọn giữ một dãy bit "từ đây tới được những ai"
export class Bitmap { constructor(kho, chon) { this.so = new Map([...kho.o.keys()].map((h, i) => [h, i])); this.ten = [...kho.o.keys()]; this.kho = kho; this.b = new Map(chon.map(c => { const v = new Uint32Array(Math.ceil(this.ten.length / 32)); for (const h of kho.toi(c)) { const i = this.so.get(h); v[i >>> 5] |= 1 << (i & 31) } return [c, v] })) }
  // object có ở 'muon' mà không có ở 'co': lấy hai dãy bit, phép AND NOT
  thieu(muon, co) { const a = this.b.get(muon), c = co && this.b.get(co); let n = 0; for (let i = 0; i < a.length; i++) { let x = c ? a[i] & ~c[i] : a[i]; while (x) { x &= x - 1; n++ } } return n } }

// Dấu của một bản sao: XOR băm từng cặp (tên ref, giá trị). Đổi một ref thì chỉ tính lại hai cặp.
export const cap = (r, v) => createHash('sha256').update(r + '\0' + v).digest().readBigUInt64LE(0);
export class BanSao { constructor() { this.ref = new Map(); this.dau = 0n; this.khoa = null; this.song = true }
  dat(r, v) { if (this.ref.has(r)) this.dau ^= cap(r, this.ref.get(r)); this.ref.set(r, v); this.dau ^= cap(r, v) } }

// Ghi ba bước: xin khóa và hỏi "ref có đang là giá trị cũ không", đủ đa số đồng ý thì mới ghi thật
export function ghi(ban, ai, r, cu, moi) {
  const dong = ban.filter(b => b.song && b.khoa === null && (b.ref.get(r) ?? null) === cu); dong.forEach(b => b.khoa = ai);
  const du = dong.length > ban.length / 2; if (du) dong.forEach(b => b.dat(r, moi)); dong.forEach(b => b.khoa = null); return du }
