// Lõi của một hệ thống phòng chat đông người: guild xếp thứ tự, relay rải tin, phiên bị động, kho chia ngăn, gộp truy vấn.
export class Relay {                                                   // lo một phần số phiên: kiểm quyền và rải tin thay guild
  constructor() { this.phien = new Map(); }
  them(id, p) { this.phien.set(id, p); }                               // p: { dangXem, quyen: Set(kênh), day(tin) }
  rai(tin) {
    let n = 0;
    for (const p of this.phien.values()) {
      if (!p.quyen.has(tin.kenh)) continue;
      if (!p.dangXem && !tin.nhac?.includes(p.ten)) { p.coMoi = true; continue; }   // không nhìn thì chỉ đánh dấu, khỏi gửi
      p.day(tin); n++;
    }
    return n;
  }
}

export class Guild {                                                   // mỗi guild đúng một người xếp thứ tự
  constructor(moiRelay = 15000) { Object.assign(this, { moiRelay, so: 0, relay: [], dem: 0 }); }
  vao(id, p) {
    if (this.dem++ % this.moiRelay === 0) this.relay.push(new Relay());
    this.relay.at(-1).them(id, p);
  }
  dang(tin) { const t = { ...tin, so: ++this.so }; let n = 0; for (const r of this.relay) n += r.rai(t); return n; }
}

const NGAN = 10 * 864e5;                                               // mỗi ngăn 10 ngày
export class KhoTin {
  constructor() { this.o = new Map(); this.trong = new Map(); this.doc = 0; }
  khoa(kenh, luc) { return kenh + ":" + Math.floor(luc / NGAN); }
  ghi(kenh, luc, chu) { const k = this.khoa(kenh, luc); if (!this.o.has(k)) this.o.set(k, []); this.o.get(k).push({ luc, chu }); this.trong.get(kenh)?.delete(Math.floor(luc / NGAN)); }
  xoa(kenh, luc) { const t = this.o.get(this.khoa(kenh, luc))?.find(t => t.luc === luc); if (t) t.chu = null; }   // xóa là ghi một bia mộ
  moiNhat(kenh, tu, den, can = 50, nhoTrong = true) {                  // lùi từng ngăn từ hôm nay tới khi đủ tin
    const ra = [], trong = this.trong.get(kenh) ?? new Set();
    for (let n = Math.floor(den / NGAN); n >= Math.floor(tu / NGAN) && ra.length < can; n--) {
      if (nhoTrong && trong.has(n)) continue;
      const o = this.o.get(kenh + ":" + n) ?? []; let con = 0;
      for (let i = o.length - 1; i >= 0 && ra.length < can; i--) { this.doc++; if (o[i].chu !== null) { ra.push(o[i]); con++; } }
      if (!con) { trong.add(n); this.trong.set(kenh, trong); }         // ngăn toàn bia mộ: lần sau khỏi mở
    }
    return ra;
  }
}

export class DichVuDuLieu {                                            // ai hỏi cùng một thứ thì chung một lần đọc kho
  constructor(docKho) { this.docKho = docKho; this.dangDoc = new Map(); }
  lay(khoa) {
    let p = this.dangDoc.get(khoa);
    if (!p) { p = this.docKho(khoa).finally(() => this.dangDoc.delete(khoa)); this.dangDoc.set(khoa, p); }
    return p;
  }
}
export const chonMay = (khoa, n) => { let h = 2166136261; for (const c of String(khoa)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; return (Math.imul(h, 2246822519) >>> 0) % n; };   // cùng kênh thì cùng máy
