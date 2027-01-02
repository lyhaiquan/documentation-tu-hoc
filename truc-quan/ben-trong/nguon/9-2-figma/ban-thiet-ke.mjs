// Lõi của bài 9.2. Một file thiết kế là bảng (mã hình, thuộc tính, giá trị). Ai ghi sau thì thắng, tính riêng từng thuộc tính.

// Chỉ số phân số: một số giữa 0 và 1, ghi bằng chuỗi 95 ký tự in được, bỏ "0." ở đầu. giua(a, b) trả về một chuỗi đứng giữa a và b.
const so = c => c.charCodeAt(0) - 32, ky = n => String.fromCharCode(n + 32);
export function giua(a = '', b = null) {
  if (b) { let n = 0; while (n < b.length && (a[n] ?? ' ') === b[n]) n++; if (n) return b.slice(0, n) + giua(a.slice(n), b.slice(n)) }
  const x = a ? so(a[0]) : 0, y = b ? so(b[0]) : 95;
  if (y - x > 1) return ky(Math.round((x + y) / 2));
  return b && b.length > 1 ? b[0] : ky(x) + giua(a.slice(1));
}

// Cây: cha và vị trí nằm chung trong một thuộc tính 'cho', nên đổi là đổi cả hai
export const taoVong = (file, id, cha) => { for (let k = cha, d = 0; k; k = file.get(k)?.cho?.cha, d++) if (k === id || d > 1e4) return true; return false };
export const con = (file, cha) => [...file].filter(([, h]) => h.cho?.cha === cha).sort((a, b) => a[1].cho.vt < b[1].cho.vt ? -1 : 1).map(([id]) => id);

// Một tiến trình cho mỗi file. Thứ tự tin tới chính là thứ tự, không cần đồng hồ.
export class MayChu { constructor() { this.file = new Map(); this.so = 0; this.nhatKy = [] }
  nhan(t) { const h = this.file.get(t.id); let gt = t.gt;
    if (t.tao) { if (!h) this.file.set(t.id, { ...t.tao }); return this.ghi(t) }
    if (!h) return { ...t, loi: 'hình đã bị xóa' };
    if (t.xoa) { this.file.delete(t.id); return this.ghi(t) }
    if (t.tt === 'cho') { if (taoVong(this.file, t.id, gt.cha)) return { ...t, gt: h.cho, loi: 'tạo vòng' };
      const trung = [...this.file].some(([id, x]) => id !== t.id && x.cho?.cha === gt.cha && x.cho.vt === gt.vt); if (trung) { const sau = con(this.file, gt.cha).map(i => this.file.get(i).cho.vt).find(v => v > gt.vt); gt = { cha: gt.cha, vt: giua(gt.vt, sau) } } }
    h[t.tt] = gt; return this.ghi({ ...t, gt }) }
  ghi(t) { t = { ...t, so: ++this.so }; this.nhatKy.push(t); return t } }

// Máy của một người: sửa là thấy ngay. Thuộc tính nào mình còn đang chờ trả lời thì bỏ qua tin của người khác về nó.
export class May { constructor(ma, file, gui) { this.ma = ma; this.file = file; this.gui = gui; this.dem = 0; this.cho = new Map(); this.lui = []; this.toi = [] }
  ma1() { return this.ma + ':' + ++this.dem }                                    // mã mới, không cần hỏi máy chủ
  dat(id, tt, gt, nho = true) { const h = this.file.get(id); if (!h) return; if (nho) { this.lui.push([id, tt, h[tt]]); this.toi = [] } h[tt] = gt; const k = id + '.' + tt; this.cho.set(k, (this.cho.get(k) ?? 0) + 1); this.gui({ id, tt, gt, ai: this.ma }) }
  nhan(t) { const k = t.id + '.' + t.tt, h = this.file.get(t.id);
    if (t.tao) { if (!h) this.file.set(t.id, { ...t.tao }); return } if (t.xoa) { this.file.delete(t.id); return }
    if (t.ai === this.ma) { const n = this.cho.get(k) - 1; if (n) { this.cho.set(k, n); return } this.cho.delete(k) } else if (this.cho.has(k)) return;
    if (h) h[t.tt] = t.gt }
  // Lúc lùi thì chép giá trị đang có vào danh sách tới, và ngược lại. Nhờ vậy lùi hết rồi tới hết thì file y như cũ.
  doi(tu, sang) { const v = tu.pop(); if (!v) return; const [id, tt, gt] = v; sang.push([id, tt, this.file.get(id)?.[tt]]); this.dat(id, tt, gt, false) }
  hoanTac() { this.doi(this.lui, this.toi) } lamLai() { this.doi(this.toi, this.lui) } }
