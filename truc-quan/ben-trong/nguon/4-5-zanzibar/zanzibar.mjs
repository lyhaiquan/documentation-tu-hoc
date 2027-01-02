// Lõi của một hệ thống phân quyền kiểu Zanzibar: bộ ba quan hệ có phiên bản, luật suy ra, kiểm quyền song song, cache theo mốc giờ.
const ngu = ms => new Promise(r => setTimeout(r, ms));

export class Kho {                                                     // mỗi dòng: đối tượng#quan hệ @ người, sống từ giờ nào tới giờ nào
  constructor(tre = 0) { this.tre = tre; this.dong = new Map(); this.gio = 0; this.soLanDoc = 0; }
  ghi(them = [], xoa = []) {                                           // ghi một cụm trong một mốc giờ, trả về mốc đó
    const t = ++this.gio;
    for (const s of xoa) { const [k, ai] = s.split("@"); this.dong.get(k)?.forEach(d => { if (d.ai === ai && d.den > t) d.den = t; }); }
    for (const s of them) { const [k, ai] = s.split("@"); if (!this.dong.has(k)) this.dong.set(k, []); this.dong.get(k).push({ ai, tu: t, den: Infinity }); }
    return t;
  }
  async doc(k, t) {                                                    // đọc đúng như lúc t, không lẫn thay đổi sau đó
    this.soLanDoc++; if (this.tre) await ngu(this.tre);
    return (this.dong.get(k) ?? []).filter(d => d.tu <= t && t < d.den).map(d => d.ai);
  }
}

const motTrong = viec => new Promise((ok, hong) => {                   // có một nhánh đúng là trả lời ngay, không chờ nhánh khác
  let con = viec.length, loi; if (!con) ok(false);                     // nhánh hỏng thì cứ chờ: nhánh khác có thể đúng
  const het = () => { if (!--con) loi ? hong(loi) : ok(false); };
  viec.forEach(v => v.then(x => x ? ok(true) : het(), e => { loi = e; het(); }));
});

export class KiemQuyen {
  constructor(kho, luat, { lamTron = 1, nho = true } = {}) { Object.assign(this, { kho, luat, lamTron, nho, cache: new Map(), trung: 0 }); }
  mocGio(ve = 0) {                                                     // ve: mốc giờ tối thiểu mà nội dung đòi hỏi
    const t = Math.floor(this.kho.gio / this.lamTron) * this.lamTron;  // làm tròn xuống để nhiều câu hỏi dùng chung mốc
    return t >= ve ? t : this.kho.gio;
  }
  async duoc(doiTuong, quanHe, ai, ve) { return this.kiem(doiTuong, quanHe, ai, this.mocGio(ve), 0); }
  kiem(dt, qh, ai, t, sau) {
    if (sau > 25) return Promise.reject(new Error("nhóm lồng quá sâu, có thể thành vòng"));   // không biết thì báo lỗi, đừng nói "không"
    const khoa = `${dt}#${qh}@${ai}/${t}`, co = this.cache.get(khoa);
    if (co && (co.xong || co.sau >= sau)) { this.trung++; return co.kq; }   // câu đang tính dở cũng dùng chung, nhưng chỉ chờ câu nằm sâu hơn: nhóm vòng tròn không chờ nhau mãi
    const loai = dt.split(":")[0], la = this.luat[loai]?.[qh] ?? [{ ghi: qh }];
    const kq = motTrong(la.map(l => this.la(l, dt, ai, t, sau)));
    if (this.nho) {
      const o = { kq, sau }; this.cache.set(khoa, o);                  // cất cả lời hứa; hỏng thì bỏ ra
      kq.then(() => { o.xong = true; }, () => { if (this.cache.get(khoa) === o) this.cache.delete(khoa); });
    }
    return kq;
  }
  async la(l, dt, ai, t, sau) {
    if (l.cung) return this.kiem(dt, l.cung, ai, t, sau + 1);          // cùng đối tượng, quan hệ khác: ai sửa được thì xem được
    const ds = await this.kho.doc(dt + "#" + (l.ghi ?? l.qua), t);
    if (l.qua) return motTrong(ds.map(cha => this.kiem(cha, l.roi, ai, t, sau + 1)));   // sang thư mục cha rồi hỏi tiếp ở đó
    if (ds.includes(ai)) return true;
    return motTrong(ds.filter(x => x.includes("#")).map(x => this.kiem(...x.split("#"), ai, t, sau + 1)));   // nhóm trong nhóm
  }
}

export const LUAT = {
  tl: { chu: [{ ghi: "chu" }], sua: [{ ghi: "sua" }, { cung: "chu" }], xem: [{ ghi: "xem" }, { cung: "sua" }, { qua: "nam_trong", roi: "xem" }] },
  tm: { xem: [{ ghi: "xem" }, { qua: "nam_trong", roi: "xem" }] },
};

if (import.meta.main) {
  const kho = new Kho(), q = new KiemQuyen(kho, LUAT);
  kho.ghi(["nhom:ky-thuat#thanh_vien@an", "nhom:ca-cong-ty#thanh_vien@nhom:ky-thuat#thanh_vien", "tm:chung#xem@nhom:ca-cong-ty#thanh_vien", "tl:ke-hoach#nam_trong@tm:chung", "tl:ke-hoach#chu@binh"]);
  for (const [qh, ai] of [["xem", "an"], ["sua", "an"], ["xem", "binh"], ["sua", "binh"], ["xem", "la"]]) console.log(`tl:ke-hoach#${qh}@${ai}`, await q.duoc("tl:ke-hoach", qh, ai) ? "được" : "không");
  const ve = kho.ghi([], ["nhom:ky-thuat#thanh_vien@an"]);
  console.log("bỏ an khỏi nhóm kỹ thuật, rồi hỏi kèm vé", ve + ":", await q.duoc("tl:ke-hoach", "xem", "an", ve) ? "được" : "không");
}
