/* Hỏi DNS thật, lưu nguyên gói tin ra một file JSON để phân tích sau: node bat-goi.mjs <file.json> [tên miền]
   Khoảng 50 truy vấn bình thường mỗi lần chạy. Không in, không lưu địa chỉ của máy đang chạy. */
import { writeFileSync } from "node:fs"; import { randomInt } from "node:crypto"; import net from "node:net"; import tls from "node:tls"; import { ghep, doc, hoiUDP, hoiTCP, khung, docKhung, KIEU } from "./dns.mjs";
const [ra, ten = "www.vnnic.vn"] = process.argv.slice(2), K = { ten, goi: {}, ms: {} }, D = { co: 1232, do: true };
const ROOT = "198.41.0.4 170.247.170.2 192.33.4.12 199.7.91.13 192.203.230.10 192.5.5.241 192.112.36.4 198.97.190.53 192.36.148.17 192.58.128.30 193.0.14.129 199.7.83.42 202.12.27.33".split(" ");
const luu = async (k, ip, hoi, o = {}, gui = hoiUDP) => { const q = ghep({ hoi, ...o }); let r; for (let i = 0; i < 2 && !r; i++) r = await gui(q, ip).catch(() => 0); if (!r) { console.log(k, "không trả lời"); return; } K.goi[k] = { hoi: q.toString("hex"), dap: r.b.toString("hex") }; K.ms[k] = +r.ms.toFixed(1); return doc(r.b); };
const A = { ten, kieu: 1 };
/* 1. mười ba tên máy root, mỗi tên một câu */
K.root13 = []; for (const ip of ROOT) { const r = await hoiUDP(ghep({ hoi: { ten: ".", kieu: 2 } }), ip).catch(() => 0); K.root13.push(r ? +r.ms.toFixed(1) : null); }
const gan = ROOT[K.root13.indexOf(Math.min(...K.root13.filter(Boolean)))]; K.gan = "ABCDEFGHIJKLM"[ROOT.indexOf(gan)];
/* 2. đi từ root xuống, 5 lượt để lấy trung vị */
K.chang = []; for (let l = 0; l < 5; l++) { let ip = gan, vung = ".", c = []; for (let i = 0; i < 6; i++) { const q = ghep({ hoi: A }); let r; for (const x of [].concat(ip, ip)) { r = await hoiUDP(q, x, { han: 1500 }).catch(() => { K.hetGio = (K.hetGio || 0) + 1; }); if (r) { ip = x; break; } } const m = doc(r.b); c.push({ vung, hoi: q.length, dap: r.b.length, ms: +r.ms.toFixed(1), ip }); if (!l) K.goi["di" + i] = { hoi: q.toString("hex"), dap: r.b.toString("hex") };
    if (m.dap.length || m.rcode) break; const ns = m.quyen.filter(x => x.kieu === 2), g = m.them.filter(x => x.kieu === 1 && ns.some(n => n.gt === x.ten)).map(x => x.gt); vung = ns[0].ten; if (!g.length) { const p = await hoiUDP(ghep({ hoi: { ten: ns[0].gt, kieu: 1 }, rd: 1 }), "9.9.9.9"); ip = doc(p.b).dap.find(x => x.kieu === 1).gt; K.thieuGlue = vung; } else ip = g; } K.chang.push(c); }
/* 3. cùng câu hỏi, có xin chữ ký; rồi khóa của từng vùng */
const v = K.chang[0]; for (let i = 0; i < v.length; i++) { await luu("ky" + i, v[i].ip, A, { edns: D }); await luu("khoa" + i, v[i].ip, { ten: v[i].vung, kieu: 48 }, { edns: D }, hoiTCP); }
/* 4. câu trả lời của root khi không có EDNS, và khi có */
await luu("ns512", gan, { ten: ".", kieu: 2 }); await luu("ns1232", gan, { ten: ".", kieu: 2 }, { edns: { co: 1232 } }); await luu("soa512", gan, { ten: ".", kieu: 6 });
await luu("khoa512", gan, { ten: ".", kieu: 48 }); await luu("khoa1232", gan, { ten: ".", kieu: 48 }, { edns: D });
/* 5. tên không có */
const la = "khong-co-" + randomInt(1e9) + "."; await luu("khong", gan, { ten: la, kieu: 1 }); await luu("khongky", gan, { ten: la, kieu: 1 }, { edns: D });
/* 6. hỏi resolver công cộng: UDP, rồi DoT. DoT đi qua một trạm chuyển tiếp trên 127.0.0.1 để đếm đúng những byte nằm trên dây */
K.rec = []; for (let i = 0; i < 5; i++) { const r = await hoiUDP(ghep({ hoi: A, rd: 1 }), "1.1.1.1"); K.rec.push([r.b.length, +r.ms.toFixed(1)]); }
const day = [], tram = net.createServer(a => { const b = net.connect(853, "1.1.1.1"); a.on("data", x => { day.push(["đi", x]); b.write(x); }); b.on("data", x => { day.push(["về", x]); a.write(x); }); a.on("error", () => b.destroy()); b.on("error", () => a.destroy()); a.on("close", () => b.destroy()); b.on("close", () => a.destroy()); }).listen(0, "127.0.0.1"); await new Promise(r => tram.once("listening", r));
const t0 = performance.now(), s = tls.connect({ host: "127.0.0.1", port: tram.address().port, servername: "one.one.one.one" }); await new Promise((r, n) => { s.once("secureConnect", r); s.once("error", n); }); K.dot = { bat: +(performance.now() - t0).toFixed(1), batByte: day.reduce((a, x) => a + x[1].length, 0), cau: [], ban: s.getProtocol() };
let xong; docKhung(s, b => xong(b)); for (let i = 0; i < 5; i++) { const n = day.length, t = performance.now(), q = ghep({ hoi: A, rd: 1 }); const b = await new Promise(r => { xong = r; s.write(khung(q)); }); K.dot.cau.push([q.length, b.length, day.slice(n).reduce((a, x) => a + x[1].length, 0), +(performance.now() - t).toFixed(1)]); }
const het = Buffer.concat(day.map(x => x[1])).toString("latin1").toLowerCase(); K.dot.thayTen = ten.split(".").filter(k => k.length > 3 && het.includes(k)).length; K.dot.thayMayChu = het.includes("one.one.one.one"); s.destroy(); tram.close();
K.tong = "xong"; writeFileSync(ra, JSON.stringify(K)); console.log(JSON.stringify({ ...K, goi: Object.keys(K.goi).map(k => k + ":" + K.goi[k].dap.length / 2), chang: K.chang.map(c => c.map(x => [x.vung, x.hoi, x.dap, x.ms].join(" "))) }, null, 0));
