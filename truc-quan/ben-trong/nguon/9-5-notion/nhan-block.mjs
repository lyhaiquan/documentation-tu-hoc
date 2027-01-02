// Lõi của một kho block kiểu Notion, viết lại cho gọn.
//   node nhan-block.mjs   chạy thử một ví dụ nhỏ

// Mỗi thứ là một block: { id, kieu, chu, con: [id...], cha, kg (không gian làm việc), ban (số phiên bản) }

export class Kho {
  b = new Map(); hoi = 0;                                  // hoi: đếm lần hỏi database
  lay(ids) { this.hoi++; return ids.map(id => this.b.get(id)).filter(Boolean) }

  // Tải trang: đi theo mũi tên xuống, mỗi tầng hỏi một lần
  trang(goc) {
    const ra = []; let tang = [goc];
    while (tang.length) { const L = this.lay(tang); ra.push(...L); tang = L.flatMap(x => x.con) }
    return ra;
  }

  // Quyền: đi theo mũi tên lên, gặp nơi đầu tiên có ghi quyền thì dừng
  quyen(id, ai) {
    for (let x = this.b.get(id); x; x = this.b.get(x.cha)) if (x.quyen) return x.quyen[ai] ?? null;
    return null;
  }

  // Một giao dịch gồm nhiều thao tác: được hết, hoặc không được gì
  ghi(ai, ops) {
    const sau = new Map(), xem = id => sau.get(id) ?? structuredClone(this.b.get(id));
    for (const o of ops) {
      const x = o.moi ? { con: [], ban: 0, ...o.moi } : xem(o.id);
      if (!x) return false;
      if (o.dat) Object.assign(x, o.dat);
      if (o.them) { const i = o.sau ? x.con.indexOf(o.sau) + 1 : x.con.length; x.con.splice(i, 0, o.them) }
      if (o.bot) x.con = x.con.filter(c => c !== o.bot);
      x.ban++; sau.set(x.id, x);
    }
    for (const x of sau.values()) {                        // kiểm trên bản "sau", trước khi ghi
      if (x.con.some(c => !sau.has(c) && !this.b.has(c))) return false;     // trỏ vào chỗ trống
      const g = this.b.has(x.id) ? x.id : x.cha;
      if (this.quyen(g, ai) !== 'sửa') return false;
    }
    for (const [id, x] of sau) this.b.set(id, x);
    return true;
  }
}

// Chia nhà: không gian làm việc -> mảnh logic (không bao giờ đổi) -> máy (đổi được)
export const MANH = 480;
export const bam = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; return Math.imul(h, 2246822519) >>> 0 };
export const manh = kg => bam(kg) % MANH;
export const may = (m, soMay) => Math.floor(m * soMay / MANH);

// Chép đồ cũ sang nhà mới trong lúc vẫn có người ghi: cái nào mới hơn thì giữ
export const chep = (moi, x) => { const c = moi.get(x.id); if (!c || c.ban < x.ban) moi.set(x.id, x) };

if (import.meta.main) {
  const k = new Kho(); k.b.set('nha', { id: 'nha', kieu: 'không gian', con: [], cha: null, ban: 1, quyen: { lan: 'sửa', minh: 'đọc' } });
  const them = (ai, id, cha) => k.ghi(ai, [{ moi: { id, kieu: 'chữ', chu: id, cha } }, { id: cha, them: id }]);
  console.log(them('lan', 'trang', 'nha'), them('lan', 'dòng 1', 'trang'), them('minh', 'dòng 2', 'trang'));
  console.log(k.trang('trang').map(x => x.id).join(', '), '| Minh:', k.quyen('dòng 1', 'minh'), '| mảnh', manh('nha'), 'máy', may(manh('nha'), 32));
}
