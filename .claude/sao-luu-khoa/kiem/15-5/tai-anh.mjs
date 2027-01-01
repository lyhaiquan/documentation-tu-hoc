import http from "node:http";
import https from "node:https";
import net from "node:net";
import { lookup } from "node:dns/promises";

const cam4 = new net.BlockList();
for (const [a, n] of [["0.0.0.0", 8], ["10.0.0.0", 8], ["100.64.0.0", 10], ["127.0.0.0", 8],
  ["169.254.0.0", 16], ["172.16.0.0", 12], ["192.0.0.0", 24], ["192.0.2.0", 24], ["192.168.0.0", 16],
  ["198.18.0.0", 15], ["198.51.100.0", 24], ["203.0.113.0", 24], ["224.0.0.0", 3]]) cam4.addSubnet(a, n, "ipv4");
const global6 = new net.BlockList();
global6.addSubnet("2000::", 3, "ipv6");
const cam6 = new net.BlockList();
for (const [a, n] of [["2001::", 23], ["2001:db8::", 32], ["2002::", 16]]) cam6.addSubnet(a, n, "ipv6");

const congKhai = ({ address, family }) => family === 4
  ? !cam4.check(address, "ipv4")
  : global6.check(address, "ipv6") && !cam6.check(address, "ipv6");

async function kiem(chuoi) {
  const u = new URL(chuoi);
  if (!["http:", "https:"].includes(u.protocol) || u.port || u.username || u.password) throw new Error("url_khong_hop_le");
  const ds = await lookup(u.hostname.replace(/^\[|\]$/g, ""), { all: true });
  if (!ds.length || !ds.every(congKhai)) throw new Error("dia_chi_khong_cong_khai");
  return { u, ip: ds[0] };
}

// một request tới đúng ip; tên gốc vẫn dùng cho Host và kiểm chứng chỉ TLS
const goi = ({ u, ip }) => new Promise((xong, loi) => {
  const lib = u.protocol === "https:" ? https : http;
  const req = lib.get(u, {
    agent: false, signal: AbortSignal.timeout(5000),
    lookup: (ten, o, cb) => o.all ? cb(null, [ip]) : cb(null, ip.address, ip.family),
  }, res => {
    if (res.statusCode !== 200) { res.resume(); return xong({ status: res.statusCode, location: res.headers.location }); }
    if (!/^image\/(jpeg|png|webp)/.test(res.headers["content-type"] ?? "")) { req.destroy(); return loi(new Error("khong_phai_anh")); }
    const phan = []; let co = 0;
    res.on("data", c => { co += c.length; if (co > 5e6) req.destroy(new Error("qua_lon")); else phan.push(c); });
    res.on("end", () => xong({ status: 200, body: Buffer.concat(phan) }));
    res.on("error", loi);
  });
  req.on("error", loi);
});

export async function taiAnh(url) {
  for (let lan = 0; lan <= 3; lan++) {
    const dich = await kiem(url);                       // kiểm lại ở MỖI bước
    const r = await goi(dich);
    if (r.status === 200) return r.body;
    if (![301, 302, 303, 307, 308].includes(r.status) || !r.location) throw new Error("tai_that_bai");
    url = new URL(r.location, dich.u).href;
  }
  throw new Error("chuyen_huong_qua_nhieu");
}
export { kiem, goi };
