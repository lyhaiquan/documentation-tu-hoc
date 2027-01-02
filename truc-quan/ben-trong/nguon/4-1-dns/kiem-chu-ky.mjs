/* Kiểm một chữ ký RRSIG bằng một khóa DNSKEY. Hỗ trợ thuật toán 8 (RSA/SHA-256) và 13 (ECDSA P-256). */
import { createPublicKey, verify } from "node:crypto"; import { ghiTen } from "./dns.mjs";
const khoaCong = d => { const a = d[3], k = d.subarray(4), u = b => b.toString("base64url"); if (a === 13) return createPublicKey({ format: "jwk", key: { kty: "EC", crv: "P-256", x: u(k.subarray(0, 32)), y: u(k.subarray(32)) } }); const n = k[0] || k.readUInt16BE(1), o = k[0] ? 1 : 3; return createPublicKey({ format: "jwk", key: { kty: "RSA", e: u(k.subarray(o, o + n)), n: u(k.subarray(o + n)) } }); };
const raw = r => r.kieu === 1 ? Buffer.from(r.gt.split(".").map(Number)) : r.gt;
/* phần được ký = RRSIG bỏ chữ ký + các bản ghi xếp theo thứ tự chuẩn (RFC 4034, mục 3.1.8.1) */
export const kiem = (bo, sig, khoa) => { const s = sig.gt; let i = 18; while (s[i]) i += s[i] + 1; i++; const dau = s.subarray(0, i), ttl = s.subarray(4, 8), chu = s.subarray(i);
  const r = bo.map(raw).sort(Buffer.compare).map(v => Buffer.concat([ghiTen(sig.ten), s.subarray(0, 2), Buffer.from([0, 1]), ttl, Buffer.from([v.length >> 8, v.length & 255]), v]));
  const t = Buffer.concat([dau, ...r]), pk = khoaCong(khoa); return s[2] === 13 ? verify("sha256", t, { key: pk, dsaEncoding: "ieee-p1363" }, chu) : verify("sha256", t, pk, chu); };
