// Một Spanner thu nhỏ: nhóm Paxos, hai pha trên Paxos, TrueTime, chờ rồi mới báo, đọc không khóa.

/* Thế giới giả: thời gian thật chỉ chương trình này biết, các máy bên trong thì không */
export class TheGioi {
  t = 0; viec = []; so = 0
  ngu(ms) { return new Promise(xong => this.hen(ms, xong)) }
  hen(ms, lam) { const v = [this.t + Math.max(0, ms), ++this.so, lam], h = this.viec; let i = h.push(v) - 1; for (; i && so(h[i], h[(i - 1) >> 1]) < 0; i = (i - 1) >> 1) [h[i], h[(i - 1) >> 1]] = [h[(i - 1) >> 1], h[i]] }
  lay() { const h = this.viec, dau = h[0], cuoi = h.pop(); if (h.length) { h[0] = cuoi; for (let i = 0; ;) { let c = 2 * i + 1; if (c >= h.length) break; if (c + 1 < h.length && so(h[c + 1], h[c]) < 0) c++; if (so(h[i], h[c]) <= 0) break; [h[i], h[c]] = [h[c], h[i]]; i = c } } return dau }
  async chay(toi) { await new Promise(setImmediate); while (this.viec.length && this.viec[0][0] <= toi) { const [t, , lam] = this.lay(); this.t = t; lam(); await new Promise(setImmediate) } this.t = toi }
}
const so = (a, b) => a[0] - b[0] || a[1] - b[1]

/* Đồng hồ của một máy. Nó không nói "bây giờ là 12:00", nó nói "bây giờ nằm trong khoảng này" */
export class DongHo {
  constructor(tg, lech, e) { Object.assign(this, { tg, lech, e }) }
  gio() { return this.tg.t + this.lech }
  now() { const g = this.gio(); return { som: g - this.e, muon: g + this.e } }
}

/* Một nhóm: nhiều bản sao ở nhiều nơi, một bản làm trưởng. tre[i] là thời gian đi về từ trưởng tới bản i */
export class Nhom {
  constructor(tg, dh, tre) { Object.assign(this, { tg, dh, tre, ban: tre.map(() => ({ du: new Map(), toi: 0, cho: [] })), cuoi: 0, khoa: new Map(), dangDo: new Map() }) }
  /* Paxos: đa số đã ghi là xong. Bản ở xa nhận sau, nhưng luôn đúng thứ tự */
  async paxos(ghi) { this.tre.forEach((r, i) => this.tg.hen(r / 2, () => this.nhan(this.ban[i], ghi))); await this.tg.ngu([...this.tre].sort((a, b) => a - b)[this.tre.length >> 1]) }
  nhan(b, { ts, sua, toi }) { for (const [k, v] of sua ?? []) { const d = b.du.get(k) ?? []; d.push([ts, v]); b.du.set(k, d) } b.toi = Math.max(b.toi, toi); b.cho = b.cho.filter(([s, xong]) => b.toi < s || (xong(), false)) }
  moc(toiThieu = 0) { return this.cuoi = Math.max(this.cuoi + 1e-6, toiThieu) }                    // dấu giờ luôn tăng
  anToan() { return Math.min(this.cuoi, ...[...this.dangDo.values()].map(x => x - 1e-6)) }              // dưới mốc này không còn gì thay đổi
  nhip() { this.moc(this.dh.now().som); this.paxos({ toi: this.anToan() }) }                           // rảnh cũng phải báo: "tới giờ này không có gì mới"
  doc(b, k, s) { const d = this.ban[b].du.get(k) ?? []; let ra; for (const [ts, v] of d) if (ts <= s) ra = v; return ra }
  docMoi(k) { return this.ban[0].du.get(k)?.at(-1)?.[1] }
  doi(b, s) { return this.ban[b].toi >= s ? null : new Promise(xong => this.ban[b].cho.push([s, xong])) }
  /* Khóa: người đến trước đuổi người đến sau, người đến sau thì đợi người đến trước. Không bao giờ thành vòng */
  async giu(k, gd) { for (;;) { if (gd.biDuoi) throw "bị đuổi"; const c = this.khoa.get(k); if (!c || c === gd) { this.khoa.set(k, gd); return } if (gd.tuoi < c.tuoi && !c.daChot) c.biDuoi = true; await this.tg.ngu(.5) } }
  nha(gd) { for (const [k, c] of this.khoa) if (c === gd) this.khoa.delete(k) }
}

let tuoi = 0
/* viec: [[nhóm, khóa]…], tinh: nhận giá trị cũ, trả giá trị mới. Trả về dấu giờ của giao dịch */
export async function giaoDich(tg, viec, tinh, { cho = true } = {}) {
  const t0 = ++tuoi, nhom = [...new Set(viec.map(v => v[0]))]
  for (;;) {
    const gd = { tuoi: t0, biDuoi: false, daChot: false }
    try {
      for (const [n, k] of viec) await n.giu(k, gd)
      const moi = tinh(viec.map(([n, k]) => n.docMoi(k))), sua = new Map(nhom.map(n => [n, []])); viec.forEach(([n, k], i) => sua.get(n).push([k, moi[i]]))
      if (gd.biDuoi) throw "bị đuổi"; gd.daChot = true
      const [dau, ...khac] = nhom                                                                        // nhóm đầu làm người điều phối
      await Promise.all(khac.map(async n => { n.dangDo.set(gd, n.moc()); await n.paxos({ toi: n.anToan() }) }))   // pha 1: hứa, và lời hứa nằm ở đa số
      const s = dau.moc(Math.max(dau.dh.now().muon, ...khac.map(n => n.dangDo.get(gd)))); dau.dangDo.set(gd, s)
      const ghi = dau.paxos({ toi: dau.anToan() })                                                       // pha 2: quyết định cũng nằm ở đa số
      if (cho) while (dau.dh.now().som <= s) await tg.ngu(s - dau.dh.now().som + 1e-3)                    // chờ tới khi s CHẮC CHẮN đã qua
      await ghi
      await Promise.all(nhom.map(async n => { n.moc(s); n.dangDo.delete(gd); await n.paxos({ ts: s, sua: sua.get(n), toi: n.anToan() }); n.nha(gd) }))
      return s
    } catch (e) { if (e !== "bị đuổi") throw e; nhom.forEach(n => n.nha(gd)); await tg.ngu(2) }
  }
}

/* Đọc một bản chụp: không khóa, hỏi bản sao nào cũng được, miễn là nó đã theo kịp giờ s */
export async function docChup(viec, dh, ban = 0, s = dh.now().muon) { await Promise.all(viec.map(([n]) => n.doi(ban, s))); return viec.map(([n, k]) => n.doc(ban, k, s)) }
