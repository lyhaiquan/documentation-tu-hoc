/* Ghép và đọc gói tin DNS (RFC 1035), không dùng thư viện ngoài. Các file đo khác đều gọi file này. */
import dgram from "node:dgram"; import net from "node:net"; import { randomInt } from "node:crypto";
export const KIEU = { A: 1, NS: 2, CNAME: 5, SOA: 6, TXT: 16, AAAA: 28, OPT: 41, DS: 43, RRSIG: 46, NSEC: 47, DNSKEY: 48, NSEC3: 50, IXFR: 251, AXFR: 252 };
export const TEN = Object.fromEntries(Object.entries(KIEU).map(([a, b]) => [b, a]));
const u16 = n => Buffer.from([n >> 8 & 255, n & 255]), u32 = n => { const b = Buffer.alloc(4); b.writeUInt32BE(n >>> 0); return b; };
/* tên → byte. Có bảng nho thì nén: đuôi đã xuất hiện được thay bằng con trỏ 2 byte (11 + 14 bit vị trí) */
export const ghiTen = (ten, nho, tai = 0) => { const k = ten.replace(/\.$/, "").toLowerCase().split(".").filter(Boolean), ra = []; let d = 0;
  for (let i = 0; i < k.length; i++) { const duoi = k.slice(i).join("."); if (nho?.has(duoi)) { ra.push(u16(0xC000 | nho.get(duoi))); return Buffer.concat(ra); }
    if (nho && tai + d < 16384) nho.set(duoi, tai + d); ra.push(Buffer.from([k[i].length]), Buffer.from(k[i])); d += k[i].length + 1; }
  return Buffer.concat([...ra, Buffer.from([0])]); };
export const docTen = (b, i) => { const k = []; let het = -1, nhay = 0; for (;;) { const n = b[i]; if (n >= 192) { if (het < 0) het = i + 2; i = (n & 63) << 8 | b[i + 1]; if (++nhay > 20) throw Error("con trỏ vòng"); } else if (!n) return [k.join(".") || ".", het < 0 ? i + 1 : het]; else { k.push(b.toString("latin1", i + 1, i + 1 + n)); i += n + 1; } } };
const ghiDuLieu = (r, nho, tai) => { const t = r.kieu, v = r.gt; if (Buffer.isBuffer(v)) return v; if (t === 1) return Buffer.from(v.split(".").map(Number)); if (t === 2 || t === 5) return ghiTen(v, nho, tai);
  if (t === 6) { const a = ghiTen(v.mname, nho, tai), b = ghiTen(v.rname, nho, tai + a.length); return Buffer.concat([a, b, ...[v.serial, v.refresh, v.retry, v.expire, v.minimum].map(u32)]); } if (t === 16) return Buffer.concat([Buffer.from([v.length]), Buffer.from(v)]); throw Error("chưa ghi được kiểu " + t); };
/* co: qr aa tc rd ra rcode. edns: {co:1232, do:true} */
export const ghep = ({ id = randomInt(65536), qr = 0, aa = 0, tc = 0, rd = 0, ra = 0, rcode = 0, hoi, dap = [], quyen = [], them = [], edns }) => {
  const phan = [Buffer.concat([u16(id), u16(qr << 15 | aa << 10 | tc << 9 | rd << 8 | ra << 7 | rcode), u16(1), u16(dap.length), u16(quyen.length), u16(them.length + (edns ? 1 : 0))])], nho = new Map(); let d = 12; const day = b => { phan.push(b); d += b.length; };
  day(Buffer.concat([ghiTen(hoi.ten, nho, d), u16(hoi.kieu), u16(1)]));
  for (const r of [...dap, ...quyen, ...them]) { const t = ghiTen(r.ten, nho, d), v = ghiDuLieu(r, nho, d + t.length + 10); day(Buffer.concat([t, u16(r.kieu), u16(1), u32(r.ttl), u16(v.length), v])); }
  if (edns) day(Buffer.concat([Buffer.from([0]), u16(41), u16(edns.co), Buffer.from([0, 0]), u16(edns.do ? 0x8000 : 0), u16(0)])); return Buffer.concat(phan); };
export const doc = b => { const f = b.readUInt16BE(2), n = [4, 6, 8, 10].map(i => b.readUInt16BE(i)); let [ten, i] = docTen(b, 12); const m = { id: b.readUInt16BE(0), qr: f >> 15, aa: f >> 10 & 1, tc: f >> 9 & 1, rd: f >> 8 & 1, ra: f >> 7 & 1, ad: f >> 5 & 1, rcode: f & 15, dai: b.length, hoi: { ten, kieu: b.readUInt16BE(i) } }; i += 4;
  ["dap", "quyen", "them"].forEach((p, j) => { m[p] = []; for (let k = 0; k < n[j + 1]; k++) { const tu = i; let t; [t, i] = docTen(b, i); const kieu = b.readUInt16BE(i), lop = b.readUInt16BE(i + 2), ttl = b.readUInt32BE(i + 4), l = b.readUInt16BE(i + 8), v = i + 10; i = v + l; let gt = b.subarray(v, i);
    if (kieu === 1) gt = [...gt].join("."); else if (kieu === 2 || kieu === 5) gt = docTen(b, v)[0]; else if (kieu === 6) { const [mname, x] = docTen(b, v), [rname, y] = docTen(b, x); gt = { mname, rname, serial: b.readUInt32BE(y), minimum: b.readUInt32BE(y + 16) }; } else if (kieu === 16) gt = b.toString("latin1", v + 1, i);
    m[p].push({ ten: t, kieu, lop, ttl, gt, tu, den: i, v }); } }); return m; };
/* gửi một câu hỏi UDP, mỗi lần một socket mới (cổng nguồn do hệ điều hành chọn), chỉ nhận gói đúng ID */
export const hoiUDP = (goi, ip, { cong = 53, han = 2500 } = {}) => new Promise((ok, no) => { const s = dgram.createSocket("udp4"), t0 = performance.now(), h = setTimeout(() => { s.close(); no(Error("hết giờ")); }, han);
  s.on("error", e => { clearTimeout(h); try { s.close(); } catch {} no(e); }); s.on("message", b => { if (b.readUInt16BE(0) !== goi.readUInt16BE(0)) return; clearTimeout(h); s.close(); ok({ b, ms: performance.now() - t0 }); }); s.connect(cong, ip, () => s.send(goi)); });
/* qua TCP mỗi thông điệp có thêm 2 byte độ dài ở đầu */
export const khung = b => Buffer.concat([u16(b.length), b]);
export const docKhung = (s, moi) => { let d = Buffer.alloc(0); s.on("data", x => { d = Buffer.concat([d, x]); while (d.length >= 2 && d.length >= 2 + d.readUInt16BE(0)) { const n = d.readUInt16BE(0); moi(d.subarray(2, 2 + n)); d = d.subarray(2 + n); } }); };
export const hoiTCP = (goi, ip, { cong = 53, han = 4000 } = {}) => new Promise((ok, no) => { const t0 = performance.now(), s = net.connect(cong, ip, () => s.write(khung(goi))), h = setTimeout(() => { s.destroy(); no(Error("hết giờ")); }, han); s.on("error", e => { clearTimeout(h); no(e); }); docKhung(s, b => { clearTimeout(h); s.destroy(); ok({ b, ms: performance.now() - t0 }); }); });
