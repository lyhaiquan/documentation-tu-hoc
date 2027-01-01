// Lõi của một máy phục vụ mô hình ngôn ngữ, viết lại cho gọn.
//   node phuc-vu.mjs   chạy thử một ví dụ nhỏ

// Bộ nhớ chia thành khối bằng nhau, như trang nhớ của hệ điều hành. Khối giống nhau thì dùng chung
export class KhoKhoi {
  constructor(so, O = 16) { this.O = O; this.ranh = so; this.cay = new Map(); this.gio = 0 }
  // Tìm phần đầu đã từng tính. Khóa của một khối gồm cả mọi khối đứng trước nó
  khop(tok) {
    let k = '', n = 0;
    for (; (n + 1) * this.O <= tok.length; n++) { k = k + '/' + tok.slice(n * this.O, (n + 1) * this.O).join(','); const b = this.cay.get(k); if (!b) break; b.gio = ++this.gio }
    return n * this.O;                                     // chừng này token khỏi tính lại
  }
  cat(tok) {
    let k = '', truoc = null; const giu = this.gio + 1;
    for (let n = 0; (n + 1) * this.O <= tok.length; n++) {
      k = k + '/' + tok.slice(n * this.O, (n + 1) * this.O).join(',');
      let b = this.cay.get(k);
      if (!b) { if (!this.ranh && !this.don(giu)) return; this.ranh--; b = { con: 0, truoc }; this.cay.set(k, b); if (truoc) truoc.con++ }
      b.gio = ++this.gio; truoc = b;
    }
  }
  // Hết chỗ: bỏ khối lâu không ai đụng, và phải là khối lá
  don(giu) {
    let bo = null, kb;
    for (const [k, b] of this.cay) if (!b.con && b.gio < giu && (!bo || b.gio < bo.gio)) { bo = b; kb = k }
    if (!bo) return false;
    this.cay.delete(kb); if (bo.truoc) bo.truoc.con--; this.ranh++; return true;
  }
}

// Một lượt chạy mô hình mất bao lâu (ms). Ít token thì vẫn tốn một lần đọc hết trọng số
export const luot = token => Math.max(20, token * .05);

// Bộ xếp lịch. Mỗi vòng lặp là MỘT token cho mọi người đang chạy, không phải một yêu cầu
//   yc: [{ den, hoi, dap }], đã xếp theo giờ đến. kieu: 'mot' | 'tinh' | 'luot'
//   chua: phần bộ nhớ để trống cho những người đang viết dài thêm
export function phucVu(yc, { kieu = 'luot', toiDa = 64, manh = Infinity, nho = Infinity, giu = 'khoi', O = 16, chua = 0 } = {}) {
  let t = 0, i = 0, chay = [], cho = [], duoi = 0, dinh = 0; const xong = [];
  const can = r => giu === 'max' ? 2048 : Math.ceil((r.da + 1) / O) * O, dung = () => chay.reduce((s, r) => s + can(r), 0);
  while (xong.length < yc.length) {
    while (i < yc.length && yc[i].den <= t) cho.push({ ...yc[i], con: yc[i].hoi, da: 0, ra: 0, luc: [] }), i++;
    if (kieu === 'luot' || !chay.length) while (cho.length && chay.length < (kieu === 'mot' ? 1 : toiDa)
      && dung() + (giu === 'max' ? 2048 : cho[0].con + O) <= nho * (chay.length ? 1 - chua : 1)) chay.push(cho.shift());
    if (!chay.length) { t = Math.max(t, yc[i].den); continue }
    let token = 0; const ra = [];
    for (const r of chay) if (!r.con && r.ra < r.dap) { token++; ra.push(r) }      // người đang trả lời đi trước
    for (const r of chay) if (r.con) {                                            // chỗ còn dư mới đọc câu hỏi
      const n = Math.min(r.con, Math.max(0, manh - token)); r.con -= n; r.da += n; token += n; if (n && !r.con) ra.push(r);
    }
    t += luot(token); dinh = Math.max(dinh, chay.length);
    for (const r of ra) { r.ra++; r.da++; r.luc.push(t) }
    if (kieu !== 'tinh' || chay.every(r => r.ra >= r.dap)) { for (const r of chay) if (r.ra >= r.dap) { r.xong = t; xong.push(r) } chay = chay.filter(r => !r.xong) }
    while (dung() > nho && chay.length > 1) { const r = chay.pop(); r.con = r.da; r.da = 0; cho.unshift(r); duoi++ }   // người đến sau nhường chỗ
  }
  return { xong, t, duoi, dinh };
}

if (import.meta.main) {
  const yc = [{ den: 0, hoi: 100, dap: 5 }, { den: 0, hoi: 100, dap: 50 }, { den: 30, hoi: 100, dap: 5 }];
  for (const kieu of ['mot', 'tinh', 'luot']) console.log(kieu, phucVu(yc, { kieu }).xong.map(r => `${r.hoi}+${r.dap} xong lúc ${r.xong}ms`).join(' | '));
}
