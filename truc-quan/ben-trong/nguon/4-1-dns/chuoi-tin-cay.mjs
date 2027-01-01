/* Kiểm chữ ký DNSSEC từ khóa gốc của IANA xuống tới địa chỉ, trên các gói đã lưu: node chuoi-tin-cay.mjs goi-that.json */
import { readFileSync } from "node:fs"; import { createHash, createPublicKey, verify } from "node:crypto"; import { doc, ghiTen, TEN } from "./dns.mjs";
/* hai khóa gốc đang có hiệu lực, chép từ data.iana.org/root-anchors/root-anchors.xml */
const GOC = { 20326: "E06D44B80B8F1D39A95C0B0D7C65D08458E880409BBC683457104237C7F8EC8D", 38696: "683D2D0ACB8C9B712A1948B27F741219298D0A450D612C483AF444A4C0FB2B16" };
const K = JSON.parse(readFileSync(process.argv[2])), goi = k => doc(Buffer.from(K.goi[k].dap, "hex"));
const the = d => { let s = 0; d.forEach((x, i) => s += i & 1 ? x : x << 8); return (s + (s >> 16 & 65535)) & 65535; };
const bam = (ten, khoa) => createHash("sha256").update(ghiTen(ten)).update(khoa).digest("hex").toUpperCase();
const khoaCong = d => { const a = d[3], k = d.subarray(4), u = b => b.toString("base64url"); if (a === 13) return createPublicKey({ format: "jwk", key: { kty: "EC", crv: "P-256", x: u(k.subarray(0, 32)), y: u(k.subarray(32)) } }); const n = k[0] || k.readUInt16BE(1), o = k[0] ? 1 : 3; return createPublicKey({ format: "jwk", key: { kty: "RSA", e: u(k.subarray(o, o + n)), n: u(k.subarray(o + n)) } }); };
const raw = r => r.kieu === 1 ? Buffer.from(r.gt.split(".").map(Number)) : r.gt;
/* phần được ký = RRSIG bỏ chữ ký + các bản ghi xếp theo thứ tự chuẩn (RFC 4034, mục 3.1.8.1) */
export const kiem = (bo, sig, khoa) => { const s = sig.gt; let i = 18; while (s[i]) i += s[i] + 1; i++; const dau = s.subarray(0, i), ttl = s.subarray(4, 8), chu = s.subarray(i);
  const r = bo.map(raw).sort(Buffer.compare).map(v => Buffer.concat([ghiTen(sig.ten), s.subarray(0, 2), Buffer.from([0, 1]), ttl, Buffer.from([v.length >> 8, v.length & 255]), v]));
  const t = Buffer.concat([dau, ...r]), pk = khoaCong(khoa); return s[2] === 13 ? verify("sha256", t, { key: pk, dsaEncoding: "ieee-p1363" }, chu) : verify("sha256", t, pk, chu); };
const tenKy = s => s.gt.readUInt16BE(16), nhan = s => `RRSIG(${TEN[s.gt.readUInt16BE(0)]}) khóa ${tenKy(s)} thuật toán ${s.gt[2]}, hạn ${new Date(s.gt.readUInt32BE(8) * 1000).toISOString().slice(0, 10)}`;
let ds = Object.entries(GOC).map(([t, h]) => [+t, h]), tong = 0; const vung = K.chang[0].map(x => x.vung);
for (let i = 0; i < vung.length; i++) { const kh = goi("khoa" + i).dap, keys = kh.filter(r => r.kieu === 48), sg = kh.filter(r => r.kieu === 46);
  const ksk = keys.filter(k => ds.some(([t, h]) => t === the(k.gt) && h === bam(vung[i], k.gt))), s = sg.find(x => ksk.some(k => the(k.gt) === tenKy(x))); const k1 = ksk.find(k => the(k.gt) === tenKy(s));
  console.log(`\nVùng ${vung[i]}  có ${keys.length} khóa: ${keys.map(k => the(k.gt) + (k.gt[1] & 1 ? " KSK" : " ZSK")).join(", ")}`); console.log(`  băm khóa ${ksk.map(k => the(k.gt))} khớp ${i ? "DS ở vùng cha" : "khóa gốc IANA"}: ĐÚNG`); console.log(`  ${nhan(s)}: ${kiem(keys, s, k1.gt) ? "ĐÚNG" : "SAI"}`); tong++;
  const tr = goi("ky" + i), ph = i < vung.length - 1 ? tr.quyen : tr.dap, kieu = i < vung.length - 1 ? 43 : 1, bo = ph.filter(r => r.kieu === kieu), s2 = ph.find(r => r.kieu === 46 && r.gt.readUInt16BE(0) === kieu), z = keys.find(k => the(k.gt) === tenKy(s2)); console.log(`  ${nhan(s2)}: ${kiem(bo, s2, z.gt) ? "ĐÚNG" : "SAI"}`); tong++;
  if (kieu === 43) ds = bo.map(r => [r.gt.readUInt16BE(0), r.gt.subarray(4).toString("hex").toUpperCase()]); else { const gia = bo.map(r => ({ ...r, gt: "203.0.113.66" })); console.log(`\nĐịa chỉ ${bo.map(r => r.gt)} tin được sau ${tong} chữ ký.`); console.log(`Sửa địa chỉ thành 203.0.113.66, giữ chữ ký cũ: ${kiem(gia, s2, z.gt) ? "ĐÚNG" : "SAI"}`); } }
