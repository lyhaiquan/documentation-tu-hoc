import fs from "node:fs"; import vm from "node:vm";
const src = fs.readFileSync(new URL("../bai/ct-2-3.txt", import.meta.url), "utf8").replace(/\r/g, ""), a = src.split(/^===(\w+)\n/m), sec = {}; for (let i = 1; i < a.length; i += 2) sec[a[i]] = a[i + 1];
// dùng đúng HARNESS (đồng hồ ảo + bộ chạy) của tc-lab.js
const lab = fs.readFileSync("D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien/assets/tc-lab.js", "utf8");
const h = lab.slice(lab.indexOf("function HARNESS()"), lab.indexOf("const bodyOf")).trim().replace(/^function HARNESS\(\) \{/, "").replace(/\}$/, "");
const run = code => new Promise(res => {
  const ctx = vm.createContext({ MessageChannel, postMessage: m => { ch.forEach(c => c.port1.close()); res(m.fatal ? [m.fatal] : m.results.map((r, i) => r.ok ? null : i + 1 + ". " + r.msg).filter(Boolean)); } });
  const ch = []; ctx.MessageChannel = class extends MessageChannel { constructor() { super(); ch.push(this); } };
  vm.runInContext("var onmessage;\n" + h + "\n" + sec.worker, ctx); ctx.onmessage({ data: code });
});
const L = await run(sec.sol); console.log("lời giải:", L.length ? L : "qua hết"); console.log("ban đầu trượt:", (await run(sec.start)).length);
const bad = {
  "không coi localhost": ['if (ten === "localhost") return', 'if (0) return'], "xét mọi mạng": ["const mangTu = Object.keys(may.containers.find(c => c.ten === tu).mang);", "const mangTu = [...new Set(may.containers.flatMap(c => Object.keys(c.mang)))];"],
  "bỏ alias": [" || (e.alias || []).includes(goc)", ""], "bỏ tên service": [" || c.service === goc", ""], "bỏ tên container": ["c.ten === goc || ", ""],
  "quên lọc container chết": ["c.chay && e", "e"], "chỉ một IP": ["if (ips.length) return ips;", "if (ips.length) return [ips[0]];"], "lấy mọi IP của container": ["ips.push(e.ip);", "Object.values(c.mang).forEach(x => ips.push(x.ip));"], "gộp mọi mạng": ["if (ips.length) return ips;", "may._g = (may._k === tu + ten ? may._g : []).concat(ips); may._k = tu + ten; if (m === mangTu[mangTu.length - 1] && may._g.length) { may._k = null; return [...new Set(may._g)]; }"],
  "bỏ dạng tên.mạng": ["if (ten.endsWith(\".\" + m))", "if (0)"], "tên.mạng tìm mọi mạng": [" || (chiMang && m !== chiMang)", ""],
  "bridge mặc định có DNS": ["m === \"bridge\" || ", ""], "internal vẫn hỏi ngoài": ["if (mangTu.every(m => may.noiBo.has(m))) return null;", ""],
  "không soát vòng": ["Object.keys(services).forEach(soat);                  // soát trước khi bật gì", ""], "soát vòng không báo": ["if (xem[ten] === 1) throw", "if (xem[ten] === 1) return; if (0) throw"],
  "không nhớ Promise": ["if (!hua.has(ten)) hua.set", "hua.set"], "started đợi khỏe": ["if (dk === \"service_started\") return true;", "if (dk === \"service_started\") { if (h.khoe) await h.khoe; return true; }"],
  "healthy không đợi": ["return h.khoe ? Promise.race([h.khoe, h.xong.then(() => false)]) : false;", "return true;"], "healthy: null coi là khỏe": [": false;\n        return (await", ": true;\n        return (await"],
  "healthy không xem thoát": ["Promise.race([h.khoe, h.xong.then(() => false)])", "h.khoe"], "completed bỏ mã": ["(await h.xong) === 0", "(await h.xong) !== undefined"],
  "hỏng không lan": ["if (!h) return false;", "if (!h) return true;"], "đợi tuần tự": ["const cho = Object.entries(services[ten].depends_on || {}).map(async ([d, dk]) => {", "const cho = []; for (const [d, dk] of Object.entries(services[ten].depends_on || {})) cho.push(await (async () => {"],
};
bad["đợi tuần tự"] = ["await Promise.all(Object.keys(services).map(async ten => { kq[ten] = (await bat(ten)) ? \"chay\" : \"khong\"; }));", "for (const ten of Object.keys(services)) kq[ten] = (await bat(ten)) ? \"chay\" : \"khong\";"];
let sot = 0; for (const [n, [x, y]] of Object.entries(bad)) { if (sec.sol.split(x).length !== 2) { console.log("KHÔNG KHỚP", n); sot++; continue; } const r = await run(sec.sol.replace(x, () => y)); if (!r.length) sot++; console.log(r.length ? "bắt" : "LỌT", n, "|", (r[0] || "").slice(0, 110)); } console.log("số biến thể:", Object.keys(bad).length, "bỏ sót:", sot);
process.exit(0);
