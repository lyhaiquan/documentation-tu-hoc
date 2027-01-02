// Một app nhỏ nhưng thật: HTTP, Postgres thật, Redis thật. Bật tắt từng khối bằng một biến cấu hình.
import http from "node:http"
import net from "node:net"
import fs from "node:fs"
import { createHmac, scryptSync, randomBytes } from "node:crypto"

/* Nói chuyện với Postgres bằng đúng giao thức của nó. Mỗi kết nối làm một câu một lúc, nhiều kết nối thành một bể */
class KetNoi {
  constructor(noi) { this.s = net.connect(noi); this.b = Buffer.alloc(0); this.dong = []; this.xong = new Promise((ok, loi) => { this.ok = ok; this.loi = loi }); const t = Buffer.from("user\0postgres\0database\0postgres\0\0"), h = Buffer.alloc(8); h.writeInt32BE(8 + t.length); h.writeInt32BE(196608, 4); this.s.on("connect", () => this.s.write(Buffer.concat([h, t]))); this.s.on("data", d => this.nhan(d)); this.s.on("error", e => this.hong(e)); this.s.on("close", () => this.hong(new Error("mất kết nối"))) }
  hong(e) { this.chet = true; this.loi(e); this.khiChet?.() }
  nhan(d) {
    this.b = Buffer.concat([this.b, d])
    while (this.b.length >= 5) { const n = this.b.readInt32BE(1) + 1; if (this.b.length < n) return; const m = this.b.subarray(0, n), k = String.fromCharCode(m[0]); this.b = this.b.subarray(n)
      if (k === "D") { const c = []; for (let i = 0, p = 7; i < m.readInt16BE(5); i++) { const l = m.readInt32BE(p); p += 4; c.push(l < 0 ? null : m.toString("utf8", p, p + l)); if (l > 0) p += l } this.dong.push(c) }
      else if (k === "E") this.sai = new Error(m.toString("utf8", 5).replaceAll("\0", " ")); else if (k === "Z") { const s = this.sai; this.sai = undefined; s ? this.loi(s) : this.ok(this.dong) } }
  }
  hoi(sql) { this.dong = []; this.xong = new Promise((ok, loi) => { this.ok = ok; this.loi = loi }); const b = Buffer.from(sql + "\0"), h = Buffer.alloc(5); h[0] = 81; h.writeInt32BE(b.length + 4, 1); this.s.write(Buffer.concat([h, b])); return this.xong }
}
export class Be {                                                                          // bể kết nối: hết chỗ thì xếp hàng
  constructor(noi, so = 8) { Object.assign(this, { noi, so, ranh: [], dang: 0, cho: [] }) }
  async hoi(sql) {
    let k = this.ranh.pop(); if (!k) { if (this.dang < this.so) { this.dang++; k = new KetNoi(this.noi); k.khiChet = () => { if (!k.tinh) { k.tinh = true; this.dang-- } }; await k.xong } else k = await new Promise(x => this.cho.push(x)) }
    try { return await k.hoi(sql) } finally { if (!k.chet) { const c = this.cho.shift(); c ? c(k) : this.ranh.push(k) } }
  }
  dong() { for (const k of this.ranh) k.s.destroy() }
}
/* Redis: gửi lệnh nào thì trả lời theo đúng thứ tự đó */
export class Redis {
  constructor(cong) { this.s = net.connect(cong, "127.0.0.1"); this.s.setNoDelay(true); this.b = ""; this.cho = []; this.s.setEncoding("latin1"); this.s.on("data", d => { this.b += d; for (;;) { const i = this.b.indexOf("\r\n"); if (i < 0) return; const k = this.b[0]; let v = this.b.slice(1, i), het = i + 2; if (k === "$" && v !== "-1") { het = i + 4 + +v; if (this.b.length < het) return; v = Buffer.from(this.b.slice(i + 2, i + 2 + +v), "latin1").toString() } else if (k === "$") v = null; this.b = this.b.slice(het); this.cho.shift()(v) } }) }
  goi(...a) { return new Promise(x => { this.cho.push(x); this.s.write(`*${a.length}\r\n` + a.map(v => `$${Buffer.byteLength(String(v))}\r\n${v}\r\n`).join("")) }) }
}

/* Việc nặng: thu nhỏ một tấm ảnh. Ở đây giả bằng một phép băm tốn CPU cỡ đó */
export const thuNho = () => scryptSync("ảnh", "muối", 32)
const ky = v => v + "." + createHmac("sha256", "bí mật của app").update(v).digest("hex").slice(0, 24)

/* c: { cong, chinh, phu, shard, redis, cache, phien: "ram" | "redis" | "ky", hang, o: thư mục để ảnh } */
export function moApp(c) {
  const chinh = new Be(c.chinh), phu = c.phu && new Be(c.phu), manh = c.shard?.map(n => new Be(n)), r = c.redis && new Redis(c.redis), ram = new Map(), anh = Buffer.alloc(200000, "a"); let dang = new Map()
  const docBai = async id => { const [[ten, than]] = await (phu ?? chinh).hoi(`SELECT ten, than FROM bai WHERE id=${id}`), l = await (phu ?? chinh).hoi(`SELECT ai, chu FROM loi WHERE bai=${id} ORDER BY id DESC LIMIT 20`), [[n]] = await (phu ?? chinh).hoi(`SELECT count(*) FROM loi WHERE bai=${id}`); return { ten, than, l, n } }
  const coCache = async id => { const k = "bai:" + id, s = await r.goi("GET", k); if (s) return JSON.parse(s); if (!dang.has(id)) dang.set(id, docBai(id).then(async x => { await r.goi("SET", k, JSON.stringify(x), "EX", 60); return x }).finally(() => dang.delete(id))); return dang.get(id) }   // nhiều người cùng hụt: một người đi hỏi
  const ve = x => { let h = `<h1>${x.ten}</h1><p>${x.than}</p><p>${x.n} lời</p><ul>`; for (const [a, t] of x.l) h += `<li><b>${a}</b> ${t.replace(/[<>&]/g, "_")}</li>`; return h + "</ul>" }
  const ai = async q => { const v = /p=([^;]+)/.exec(q.headers.cookie ?? "")?.[1]; if (!v) return null; if (c.phien === "ky") { const t = v.slice(0, v.lastIndexOf(".")); return ky(t) === v ? t : null } return c.phien === "redis" ? r.goi("GET", "p:" + v) : ram.get(v) ?? null }
  return http.createServer(async (q, s) => {
    try {
      const [, a, b] = q.url.split("/"); let ra = "ok"
      if (a === "bai") ra = ve(await (c.cache ? coCache(+b) : docBai(+b)))
      else if (a === "luu") fs.writeFileSync(c.o + "/" + +b, anh)
      else if (a === "anh") { try { ra = c.o ? fs.readFileSync(c.o + "/" + +b) : anh } catch { s.statusCode = 404; ra = "không có ảnh này" } }
      else if (a === "loi") { await (manh ? manh[+b % manh.length] : chinh).hoi(`INSERT INTO loi(bai, ai, chu) VALUES (${+b}, 'Lan', 'hay quá')`); if (c.cache) await r.goi("DEL", "bai:" + +b) }
      else if (a === "dang") { if (c.hang) await r.goi("LPUSH", "viec", b); else thuNho() }                          // làm luôn, hoặc bỏ vào hàng rồi đi
      else if (a === "vao") { const v = c.phien === "ky" ? ky(b) : randomBytes(9).toString("hex"); if (c.phien === "redis") await r.goi("SET", "p:" + v, b); else if (c.phien === "ram") ram.set(v, b); s.setHeader("set-cookie", "p=" + v) }
      else if (a === "toi") { ra = await ai(q); if (!ra) { s.statusCode = 401; ra = "ai đó?" } }
      s.end(ra)
    } catch (e) { s.statusCode = 500; s.end(String(e.message)) }
  }).listen(c.cong, "127.0.0.1", () => process.send?.("xong"))
}
/* Người làm việc nền: lấy việc từ hàng, làm, rồi lấy tiếp */
export async function moNen(c) { const r = new Redis(c.redis); process.send?.("xong"); for (;;) { const v = await r.goi("RPOP", "viec"); if (v) { thuNho(); await r.goi("INCR", "xong") } else await new Promise(x => setTimeout(x, 20)) } }

/* Bộ chia tải: lần lượt từng máy, máy nào không trả lời thì bỏ ra một lúc */
export class ChiaTai {
  constructor(may, kham = true) { Object.assign(this, { may, kham, i: 0, om: new Map() }) }
  chon() { for (let k = 0; k < this.may.length; k++) { const m = this.may[this.i++ % this.may.length]; if (!this.kham || (this.om.get(m) ?? 0) < Date.now()) return m } return this.may[0] }
  hong(m) { if (this.kham) this.om.set(m, Date.now() + 2000) }
}
if (process.argv[2] === "chay") { const c = JSON.parse(process.argv[3]); c.nen ? moNen(c) : moApp(c) }
