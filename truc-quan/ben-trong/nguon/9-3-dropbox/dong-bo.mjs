import { createHash } from 'node:crypto';
// Lõi của bài 9.3, ba mảnh: cắt khối và gửi phần khác, máy chủ với nhật ký file, và bộ lập kế hoạch dùng ba cây.
export const KHOI = 4 << 20, bam = b => createHash('sha256').update(b).digest('hex');
export const catKhoi = (b, k = KHOI) => { const r = []; for (let i = 0; i < b.length; i += k) r.push(b.subarray(i, i + k)); return r };

// Kiểu rsync: bên nhận gửi dấu của từng mẩu cũ. Bên gửi trượt từng byte trên bản mới, thấy mẩu quen thì gửi số mẩu, không thì gửi byte.
export function phanKhac(cu, moi, n = 2048) {
  const M = 65521, dau = new Map(); const tinh = (b, i) => { let a = 0, s = 0; for (let k = 0; k < n; k++) { a += b[i + k]; s += (n - k) * b[i + k] } return [a % M, s % M] };
  for (let i = 0; i + n <= cu.length; i += n) { const [a, s] = tinh(cu, i), k = a * 65536 + s; if (!dau.has(k)) dau.set(k, []); dau.get(k).push(i) }
  const ra = []; let tu = 0, i = 0, a = 0, s = 0, moiTinh = true;
  while (i + n <= moi.length) {
    if (moiTinh) { [a, s] = tinh(moi, i); moiTinh = false }
    const c = dau.get(a * 65536 + s)?.find(j => moi.subarray(i, i + n).equals(cu.subarray(j, j + n)));       // rsync thật so bằng băm mạnh
    if (c !== undefined) { if (i > tu) ra.push(moi.subarray(tu, i)); ra.push(c); i += n; tu = i; moiTinh = true }
    else { a = (a - moi[i] + moi[i + n] + M) % M; s = (((s - n * moi[i] + a) % M) + M) % M; i++ } }
  if (tu < moi.length) ra.push(moi.subarray(tu)); return ra }
export const rap = (cu, d, n = 2048) => Buffer.concat(d.map(x => typeof x === 'number' ? cu.subarray(x, x + n) : x));

// Máy chủ: kho khối theo tên là băm, và nhật ký file chỉ thêm vào cuối. Ai cũng chỉ cần nhớ mình đã đọc tới dòng nào.
export class MayChu { constructor() { this.khoi = new Map(); this.nhatKy = []; this.moiNhat = new Map() }
  chot(duong, ds, goc, ai) { const thieu = ds.filter(h => !this.khoi.has(h)); if (thieu.length) return { thieu: [...new Set(thieu)] };
    const nay = this.moiNhat.get(duong); if ((nay?.so ?? 0) !== goc) duong = duong.replace(/(\.[^.]*)?$/, ` (bản xung đột của ${ai})$1`);      // gốc đã cũ: giữ cả hai
    const d = { so: this.nhatKy.length + 1, duong, ds, ai }; this.nhatKy.push(d); this.moiNhat.set(duong, d); return d }
  cat(khoi) { this.khoi.set(bam(khoi), khoi) }
  tu(so) { return this.nhatKy.slice(so) } }

// Ba cây, mỗi cây là Map mã -> { cha, ten, nd }. Gốc là cây lúc hai bên khớp nhau lần cuối. Trả về việc phải làm ở mỗi bên.
const khac = (a, b) => !a !== !b || (a && (a.cha !== b.cha || a.ten !== b.ten || a.nd !== b.nd));
export function keHoach(xa, gan, goc) { const viec = [];
  for (const ma of new Set([...xa.keys(), ...gan.keys(), ...goc.keys()])) { const x = xa.get(ma), g = gan.get(ma), o = goc.get(ma), dx = khac(x, o), dg = khac(g, o);
    if (dx && !dg) viec.push(['gan', ma, x]); else if (dg && !dx) viec.push(['xa', ma, g]); else if (dx && dg && khac(x, g)) { if (!x) viec.push(['xa', ma, g]); else if (!g) viec.push(['gan', ma, x]);
      else { const t = { cha: x.cha !== o?.cha ? x.cha : g.cha, ten: x.ten !== o?.ten ? x.ten : g.ten, nd: x.nd !== o?.nd ? x.nd : g.nd }; viec.push(['gan', ma, t], ['xa', ma, t]); if (x.nd !== o?.nd && g.nd !== o?.nd && x.nd !== g.nd) { const b = { ...g, ten: g.ten + ' (bản xung đột)' }; viec.push(['gan', ma + "'", b], ['xa', ma + "'", b]) } } } }
  return viec }
export const lam = (xa, gan, goc) => { for (const [ben, ma, v] of keHoach(xa, gan, goc)) { const c = ben === 'xa' ? xa : gan; v ? c.set(ma, { ...v }) : c.delete(ma) } goc.clear(); for (const [k, v] of xa) goc.set(k, { ...v }) };
