// Một máy chủ biên: proxy ngược có cache. Chỉ dùng module có sẵn của Node.
import http from "node:http";

const GIU = /\.(css|js|png|jpg|webp|svg|woff2|pdf|txt)$/;                     // mặc định chỉ giữ file tĩnh
export const khoaCache = (host, url, bo = []) => {                            // khóa: host + đường dẫn + tham số đã lọc, đã xếp
  const u = new URL(url, "http://" + host);
  for (const t of bo) u.searchParams.delete(t);
  u.searchParams.sort();
  return host + u.pathname + u.search;
};
export const songBaoLau = (duong, h) => {                                     // giữ được bao nhiêu giây? 0 là không giữ
  const cc = h["cache-control"] ?? "", so = ten => +(cc.match(new RegExp("(?:^|[ ,])" + ten + "=(\\d+)"))?.[1] ?? NaN);
  if (/private|no-store|no-cache/.test(cc) || h["set-cookie"]) return 0;      // của riêng một người
  for (const g of [so("s-maxage"), so("max-age")]) if (!Number.isNaN(g)) return g;
  return GIU.test(duong) ? 7200 : 0;
};

export class Bien {
  constructor({ goc, bo = [], gom = true, gio = () => Date.now() / 1000 }) {
    Object.assign(this, { goc, bo, gom, gio, kho: new Map(), dang: new Map(), xoaLuc: new Map(), dem: {} });
    this.noi = new http.Agent({ keepAlive: true, maxSockets: 2000 });
  }
  async xuLy(req, res) {
    const khoa = khoaCache(req.headers.host, req.url, this.bo), cu = this.kho.get(khoa);
    if (req.method !== "GET") return this.tra(res, await this.layGoc(req), "DYNAMIC");
    if (cu && cu.het > this.gio()) return this.tra(res, cu, "HIT");
    if (this.gom && this.dang.has(khoa)) {                                    // đã có người đi lấy: đợi header rồi xem ké
      const m = await this.dang.get(khoa);
      if (m.ma === 304 && cu) return this.tra(res, cu, "HIT");                // gốc bảo bản cũ vẫn đúng: đưa bản cũ, đừng đưa câu 304 rỗng
      if (m.song > 0) return this.tra(res, m, "HIT");                         // của chung thì chia, của riêng thì tự đi lấy
    }
    const luc = this.gio(), di = this.layGoc(req, cu?.h.etag);
    this.dang.set(khoa, di);
    const m = await di;
    if (m.ma === 304 && cu) { cu.het = this.gio() + cu.song; this.dang.delete(khoa); return this.tra(res, cu, "REVALIDATED"); }
    m.song = m.ma === 200 ? m.song : 0;
    m.nhan = (m.h["cache-tag"] ?? "").split(",").filter(Boolean);
    m.xong.then(() => {
      if (this.dang.get(khoa) === di) this.dang.delete(khoa);
      const biXoa = [khoa, ...m.nhan].some(k => this.xoaLuc.get(k) >= luc);    // có lệnh xóa tới giữa lúc đang lấy: bỏ
      if (m.song > 0 && !biXoa) this.kho.set(khoa, Object.assign(m, { het: luc + m.song }));
    });
    return this.tra(res, m, cu ? "EXPIRED" : "MISS");
  }
  layGoc(req, etag) {
    return new Promise((ok, hong) => {
      const { connection, "keep-alive": _, ...h } = req.headers;                 // hai header này chỉ nói về kết nối với khách
      const headers = { ...h, ...(etag && { "if-none-match": etag }) };
      req.pipe(http.request({ ...this.goc, agent: this.noi, method: req.method, path: req.url, headers }, r => {
        const m = { ma: r.statusCode, h: r.headers, khuc: [], nghe: new Set(), het: 0, song: songBaoLau(req.url.split("?")[0], r.headers) };
        m.xong = new Promise(x => r.on("data", d => { m.khuc.push(d); m.nghe.forEach(s => s.write(d)); })
          .on("end", () => { m.du = true; m.nghe.forEach(s => s.end()); x(); }));
        ok(m);
      }).on("error", hong));
    });
  }
  tra(res, m, kieu) {
    this.dem[kieu] = (this.dem[kieu] ?? 0) + 1;
    res.writeHead(m.ma, { ...m.h, "x-cache": kieu });
    m.khuc.forEach(d => res.write(d));                                        // phần đã có gửi ngay, phần sau tới đâu gửi tới đó
    m.du ? res.end() : m.nghe.add(res);
  }
  xoa(dau) { this.xoaLuc.set(dau, this.gio()); for (const [k, m] of this.kho) if (k === dau || m.nhan.includes(dau)) this.kho.delete(k); }
}
