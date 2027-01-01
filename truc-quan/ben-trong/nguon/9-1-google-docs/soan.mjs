// Lõi của bài 9.1. Một lần sửa là danh sách đi từ đầu văn bản tới cuối: số dương là bỏ qua bấy nhiêu chữ, số âm là xóa, chuỗi là chèn.
// Ví dụ với "xin chao": [3, " mời", 5] hoặc [4, -4, "chào"]. Tổng phải đi hết văn bản.
const them = (r, x) => { if (x === 0 || x === '') return; const c = r[r.length - 1]; if (typeof x === 'string') { if (typeof c === 'string') r[r.length - 1] += x; else if (c < 0) { if (typeof r[r.length - 2] === 'string') r[r.length - 2] += x; else r.splice(r.length - 1, 0, x) } else r.push(x) } else if (typeof c === 'number' && (c > 0) === (x > 0)) r[r.length - 1] += x; else r.push(x) };
export const chen = (d, i, s) => { const r = []; them(r, i); them(r, s); them(r, d - i); return r };
export const xoa = (d, i, n) => { const r = []; them(r, i); them(r, -n); them(r, d - i - n); return r };
export const lam = (t, op) => { let i = 0, r = ''; for (const x of op) if (typeof x === 'string') r += x; else if (x > 0) { r += t.slice(i, i + x); i += x } else i -= x; if (i !== t.length) throw Error('lệch độ dài'); return r };
export const nguoc = (t, op) => { let i = 0; const r = []; for (const x of op) if (typeof x === 'string') them(r, -x.length); else if (x > 0) { them(r, x); i += x } else { them(r, t.slice(i, i - x)); i -= x } return r };

// Biến đổi: a và b cùng viết trên một văn bản. Trả về a', b' sao cho a rồi b' ra cùng kết quả với b rồi a'. Cùng chỗ thì chữ của a đứng trước.
export function bien(a, b) {
  const A = [], B = []; let i = 0, j = 0, x = a[i++], y = b[j++];
  while (x !== undefined || y !== undefined) {
    if (typeof x === 'string') { them(A, x); them(B, x.length); x = a[i++]; continue } if (typeof y === 'string') { them(A, y.length); them(B, y); y = b[j++]; continue }
    const n = Math.min(Math.abs(x), Math.abs(y)); if (x > 0 && y > 0) { them(A, n); them(B, n) } else if (x < 0 && y > 0) them(A, -n); else if (x > 0 && y < 0) them(B, -n);
    x = Math.abs(x) === n ? a[i++] : x - Math.sign(x) * n; y = Math.abs(y) === n ? b[j++] : y - Math.sign(y) * n }
  return [A, B];
}
// Gộp: làm a rồi làm b, viết thành một lần sửa
export function gop(a, b) {
  const R = []; let i = 0, j = 0, x = a[i++], y = b[j++];
  while (x !== undefined || y !== undefined) {
    if (typeof x === 'number' && x < 0) { them(R, x); x = a[i++]; continue } if (typeof y === 'string') { them(R, y); y = b[j++]; continue }
    const lx = typeof x === 'string' ? x.length : x, n = Math.min(lx, Math.abs(y)); if (y > 0) them(R, typeof x === 'string' ? x.slice(0, n) : n); else if (typeof x === 'number') them(R, -n);
    x = lx === n ? a[i++] : typeof x === 'string' ? x.slice(n) : x - n; y = Math.abs(y) === n ? b[j++] : y - Math.sign(y) * n }
  return R;
}

// Máy chủ: một hàng duy nhất. Sửa tới trễ thì biến đổi qua mọi lần sửa nó chưa biết, rồi nhận số kế tiếp.
export class MayChu { constructor(t = '') { this.t = t; this.ky = [] }
  nhan(so, op) { for (let i = so; i < this.ky.length; i++) op = bien(op, this.ky[i])[0]; this.t = lam(this.t, op); this.ky.push(op); return op } }
// Người gõ: thấy chữ của mình ngay. Mỗi lúc chỉ một gói đang bay, phần gõ thêm thì gộp lại chờ.
export class NguoiGo { constructor(t, gui) { this.t = t; this.so = 0; this.bay = null; this.cho = null; this.gui = gui }
  go(op) { this.t = lam(this.t, op); if (this.bay) this.cho = this.cho ? gop(this.cho, op) : op; else { this.bay = op; this.gui(this.so, op) } }
  xacNhan() { this.so++; this.bay = this.cho; this.cho = null; if (this.bay) this.gui(this.so, this.bay) }
  tuNguoiKhac(op) { this.so++; if (this.bay) [this.bay, op] = bien(this.bay, op); if (this.cho) [this.cho, op] = bien(this.cho, op); this.t = lam(this.t, op); return op } }
