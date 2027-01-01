// Lõi của một ứng dụng nhắn tin: hộp thư tạm có biên nhận ở máy chủ, khóa bánh cóc ở hai đầu máy, khóa người gửi cho nhóm.
import { createHmac, hkdfSync, diffieHellman, generateKeyPairSync, createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

export class MayChu {                                                  // chỉ thấy phong bì, không đọc được ruột
  constructor() { this.hop = new Map(); this.dangNoi = new Map(); }
  nhan(toi, tin) {                                                     // tin: { ma, ruot }
    if (!this.hop.has(toi)) this.hop.set(toi, new Map());
    this.hop.get(toi).set(tin.ma, tin);                                // cất trước, cùng mã thì chỉ là một tin
    this.dangNoi.get(toi)?.(tin);                                      // đang mở app thì đẩy luôn
    return tin.ma;                                                     // biên nhận cho người gửi: máy chủ đã giữ
  }
  noi(toi, day) { this.dangNoi.set(toi, day); for (const t of this.hop.get(toi)?.values() ?? []) day(t); }
  xacNhan(toi, ma) { this.hop.get(toi)?.delete(ma); }                  // máy nhận đã lưu xong mới được xóa
}

const taoKhoa = () => generateKeyPairSync("x25519"), ten = k => k.export({ type: "spki", format: "der" }).toString("base64");
const buoc = ck => [createHmac("sha256", ck).update("\x02").digest(), createHmac("sha256", ck).update("\x01").digest()];   // [chuỗi kế, khóa tin]
const khoaGoc = (rk, rieng, chung) => { const b = Buffer.from(hkdfSync("sha256", diffieHellman({ privateKey: rieng, publicKey: chung }), rk, "banh-coc", 64)); return [b.subarray(0, 32), b.subarray(32)]; };
export const khoaLai = (k, chu) => { const iv = randomBytes(12), c = createCipheriv("aes-256-gcm", k, iv); return Buffer.concat([iv, c.update(chu), c.final(), c.getAuthTag()]); };
export const moRa = (k, b) => { const d = createDecipheriv("aes-256-gcm", k, b.subarray(0, 12)); d.setAuthTag(b.subarray(-16)); return Buffer.concat([d.update(b.subarray(12, -16)), d.final()]).toString(); };

export class Phien {                                                   // một phiên giữa hai thiết bị
  constructor(goc, { cuaMinh = taoKhoa(), benKia } = {}) {
    Object.assign(this, { goc, cuaMinh, benKia: null, gui: null, nhan: null, soGui: 0, soNhan: 0, truoc: 0, boQua: new Map() });
    if (benKia) { this.benKia = benKia; [this.goc, this.gui] = khoaGoc(goc, cuaMinh.privateKey, benKia); }
  }
  dong(chu) {
    let k; [this.gui, k] = buoc(this.gui);                             // mỗi tin một khóa, dùng xong khóa cũ biến mất
    return { dau: this.cuaMinh.publicKey, so: this.soGui++, truoc: this.truoc, ruot: khoaLai(k, chu) };
  }
  cat(toi) {                                                           // tin trước chưa tới: cất khóa của nó lại để mở sau
    if (toi - this.soNhan > 1000) throw new Error("nhảy quá xa");
    while (this.nhan && this.soNhan < toi) { let k; [this.nhan, k] = buoc(this.nhan); this.boQua.set(ten(this.benKia) + this.soNhan++, k); }
  }
  mo(p) {
    const cu = ten(p.dau) + p.so;
    if (this.boQua.has(cu)) { const k = this.boQua.get(cu); this.boQua.delete(cu); return moRa(k, p.ruot); }
    if (!this.benKia || ten(p.dau) !== ten(this.benKia)) {             // bên kia đổi khóa: quay bánh cóc lớn
      this.cat(p.truoc); this.truoc = this.soGui; this.soGui = this.soNhan = 0; this.benKia = p.dau;
      [this.goc, this.nhan] = khoaGoc(this.goc, this.cuaMinh.privateKey, p.dau);
      this.cuaMinh = taoKhoa(); [this.goc, this.gui] = khoaGoc(this.goc, this.cuaMinh.privateKey, p.dau);
    }
    this.cat(p.so); let k; [this.nhan, k] = buoc(this.nhan); this.soNhan++;
    return moRa(k, p.ruot);
  }
}
export const capPhien = () => { const goc = randomBytes(32), b = taoKhoa(); return [new Phien(goc, { benKia: b.publicKey }), new Phien(goc, { cuaMinh: b })]; };

export class KhoaNhom {                                                // mỗi người gửi một chuỗi khóa, phát cho cả nhóm một lần
  constructor(chuoi = randomBytes(32)) { this.chuoi = chuoi; }
  dong(chu) { let k; [this.chuoi, k] = buoc(this.chuoi); return khoaLai(k, chu); }
  mo(b) { let k; [this.chuoi, k] = buoc(this.chuoi); return moRa(k, b); }
}

if (import.meta.main) {
  const [an, binh] = capPhien(), may = new MayChu();
  may.nhan("binh", { ma: "m1", ruot: an.dong("chào Bình") }); may.nhan("binh", { ma: "m2", ruot: an.dong("tối nay rảnh không") });
  console.log("máy chủ thấy:", may.hop.get("binh").get("m1").ruot.ruot.toString("hex").slice(0, 40) + "...");
  may.noi("binh", t => { console.log("Bình đọc:", binh.mo(t.ruot)); may.xacNhan("binh", t.ma); });
  console.log("còn trong hộp thư:", may.hop.get("binh").size);
}
