/* Resolver đệ quy có cache, theo bốn bước của RFC 1034 mục 5.3.3. Hỏi thật: node loi.mjs www.vnnic.vn */
import { pathToFileURL } from "node:url"; import { ghep, doc, hoiUDP, KIEU, TEN } from "./dns.mjs";
const trong = (ten, vung) => vung === "." || ten === vung || ten.endsWith("." + vung);
const cha = ten => ten === "." ? null : ten.includes(".") ? ten.slice(ten.indexOf(".") + 1) : ".";

export class Resolver {
  constructor({ goc, gui = hoiUDP, gio = () => Date.now() / 1000, nho = {} }) {
    Object.assign(this, { goc, gui, gio, nho: { dap: 1, ns: 1, khong: 1, ...nho }, kho: new Map(), log: [] });
  }
  cat(khoa, gt, ttl) { this.kho.set(khoa, { gt, het: this.gio() + ttl }); }
  lay(khoa) { const o = this.kho.get(khoa); return o && o.het > this.gio() ? o.gt : undefined; }

  async hoi(ten, kieu = KIEU.A, sau = 0) {
    if (sau > 12) throw Error("đi vòng quá sâu");
    const co = this.lay(ten + "/" + kieu) ?? this.lay(ten + "/khong");       // bước 1: có sẵn trong cache?
    if (co) return co;
    let [vung, may] = this.ganNhat(ten);                                     // bước 2: máy nào biết rõ nhất?
    for (let chang = 0; chang < 12; chang++) {
      const m = await this.hoiMotTrong(may, { ten, kieu }, vung);            // bước 3: hỏi tới khi có máy trả lời
      const soa = m.quyen.find(r => r.kieu === KIEU.SOA);
      if (m.rcode === 3 || (!m.dap.length && soa)) {                         // 4a: tên không có, hoặc có tên mà không có kiểu này
        if (this.nho.khong && soa) this.cat(ten + (m.rcode ? "/khong" : "/" + kieu), [], Math.min(soa.ttl, soa.gt.minimum));
        return [];
      }
      const dap = m.dap.filter(r => r.ten === ten && r.kieu === kieu);
      if (dap.length) { if (this.nho.dap) this.cat(ten + "/" + kieu, dap, Math.min(...dap.map(r => r.ttl))); return dap; }
      const cn = m.dap.find(r => r.ten === ten && r.kieu === KIEU.CNAME);    // 4c: bí danh, hỏi lại bằng tên thật
      if (cn) return [cn, ...await this.hoi(cn.gt, kieu, sau + 1)];
      const ns = m.quyen.filter(r => r.kieu === KIEU.NS && r.ten !== vung && trong(r.ten, vung) && trong(ten, r.ten));
      if (!ns.length) throw Error("không được chỉ đi đâu tiếp");
      const glue = m.them.filter(r => r.kieu === KIEU.A && trong(r.ten, vung) && ns.some(n => n.gt === r.ten));
      may = glue.map(r => r.gt);                                             // 4b: xuống vùng con
      if (!may.length) may = (await this.hoi(ns[0].gt, KIEU.A, sau + 1)).filter(r => r.kieu === 1).map(r => r.gt);
      vung = ns[0].ten;
      if (this.nho.ns) this.cat(vung + "/may", may, Math.min(...ns.map(r => r.ttl)));
    }
    throw Error("quá nhiều chặng");
  }
  ganNhat(ten) { for (let v = ten; v && v !== "."; v = cha(v)) { const m = this.lay(v + "/may"); if (m) return [v, m]; } return [".", this.goc]; }
  async hoiMotTrong(may, hoi, vung) {
    for (const ip of may) try {
      const { b, ms } = await this.gui(ghep({ hoi }), ip), m = doc(b);
      if (m.hoi.ten !== hoi.ten || m.hoi.kieu !== hoi.kieu || ![0, 3].includes(m.rcode)) continue;
      this.log.push({ vung, ip, ms, dai: b.length }); return m;
    } catch { /* hết giờ: thử máy kế tiếp */ }
    throw Error("mọi máy giữ vùng " + vung + " đều im");
  }
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const r = new Resolver({ goc: ["193.0.14.129", "198.41.0.4"] }), ten = process.argv[2];
  for (const lan of [1, 2]) { r.log.length = 0; const t = performance.now(), d = await r.hoi(ten); console.log(`Lần ${lan}: ${d.map(x => TEN[x.kieu] + " " + x.gt).join(", ")}  ${(performance.now() - t).toFixed(1)} ms`); r.log.forEach(x => console.log(`   hỏi máy giữ "${x.vung}"  ${x.ms.toFixed(1)} ms, ${x.dai} byte`)); }
}
