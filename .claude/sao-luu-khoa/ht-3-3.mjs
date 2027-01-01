import fs from "node:fs";
const S = "D:/Temp/claude/s/808512082245/scratchpad";
const src = fs.readFileSync(S + "/bai/ht-3-3.txt", "utf8").replace(/\r/g, "");
const sec = Object.fromEntries(src.split(/^===(\w+)\n/m).slice(1).reduce((a, v, i, l) => (i % 2 ? a : [...a, [v, l[i + 1]]]), []));
const ok = (c, m) => { if (!c) throw { fail: m }; };
const load = (code, names, g = {}) => new Function(...Object.keys(g), '"use strict";\n' + code + "\n;return {" + names.map(n => n + ": typeof " + n + ' === "function" ? ' + n + " : null").join(",") + "};")(...Object.values(g));
const { makeEnv, TESTS } = new Function("ok", "load", sec.worker + "\nreturn { makeEnv, TESTS };")(ok, load);
const run = code => TESTS.flatMap((t, i) => { try { t.run(makeEnv(code)); return []; } catch (x) { return [(i + 1) + ". " + t.name + " — " + (x.fail || x.message)]; } });
const sol = sec.sol;
const bad = {
  "chia thẳng, không nhân nghịch đảo": ["if (weight === 1024) return delta;", "return delta * 1024n / BigInt(weight);"],
  "đảo tử mẫu": ["const inv = HAI32 / BigInt(weight);", "const inv = HAI32 / 1024n; if (weight) return delta * BigInt(weight) / 1024n;"],
  "nice tuyến tính thay trọng số": ["const inv = HAI32 / BigInt(weight);", "const inv = HAI32 / BigInt(weight < 1024 ? weight + 1 : weight);"],
  "quên dịch khi tràn": ["while (fact >= HAI32) { fact >>= 1n; shift--; }", ""],
  "dịch fact nhưng quên giảm shift": ["fact >>= 1n; shift--;", "fact >>= 1n;"],
  "làm tròn inv lên": ["const inv = HAI32 / BigInt(weight);", "const inv = (HAI32 + BigInt(weight) - 1n) / BigInt(weight);"],
  "tổng tính cả task ngủ": ["n.con.filter(song).reduce", "n.con.reduce"],
  "nhóm rỗng vẫn được tính": ["(n.con ? n.con.some(song) : n.chay)", "(n.con ? true : n.chay)"],
  "chỉ nhìn con trực tiếp khi xét ngủ": ["(n.con ? n.con.some(song) : n.chay)", "(n.con ? n.con.some(c => c.con || c.chay) : n.chay)"],
  "trọng số nhóm = tổng con": ["const tong = n.con.filter(song).reduce((s, c) => s + c.weight, 0);", "const w = c => (c.con ? c.con.filter(song).reduce((s, d) => s + w(d), 0) : c.weight); const tong = n.con.filter(song).reduce((s, c) => s + w(c), 0);"],
  "tính tỷ lệ toàn máy": [sol.slice(sol.indexOf("  const song = n"), sol.indexOf("function chayCPU")), "  const ds = []; (function g(n) { n.con ? n.con.forEach(g) : ds.push(n); })(goc); const t = ds.filter(x => x.chay).reduce((s, x) => s + x.weight, 0); return Object.fromEntries(ds.map(x => [x.ten, x.chay ? x.weight / t : 0]));\n}\n\n"],
  "không nhân phần của cha": ["phan * c.weight / tong", "c.weight / tong"],
  "thức muộn mang vruntime 0": ["if (x.thuc === k) x.v = min;", "{}"],
  "thức muộn lấy vruntime lớn nhất": ["(x.v < m ? x.v : m)", "(x.v > m ? x.v : m)"],
  "min tính cả task chưa thức": ["const cu = t.filter(x => x.thuc < k);", "const cu = t.filter(x => x.thuc !== k);"],
  "hòa thì lấy task sau": ["x.v < chon.v", "x.v <= chon.v"],
  "cộng delta thô": ["chon.v += calcDelta(lat, chon.weight);", "chon.v += lat;"],
  "chọn theo trọng số lớn nhất": ["x.v < chon.v", "x.weight > chon.weight"],
  "sửa thẳng ds": ["const t = ds.map(d => ({ ...d, v: 0n, n: 0 }));", "const t = ds.map(d => Object.assign(d, { v: 0n, n: 0 }));"],
};
let fail = 0;
const s = run(sol); console.log("lời giải:", s.length ? "TRƯỢT " + s.join(" | ") : "qua " + TESTS.length); if (s.length) fail++;
const st = run(sec.start); console.log("ban đầu: trượt", st.length + "/" + TESTS.length); if (st.length < TESTS.length - 1) fail++;
for (const [name, [a, b]] of Object.entries(bad)) {
  if (!sol.includes(a)) { console.log("KHÔNG THAY ĐƯỢC:", name); fail++; continue; }
  const r = run(sol.replace(a, b)); console.log(r.length ? "bắt " : "LỌT ", name, r.map(x => x.split(".")[0]).join(",")); if (!r.length) fail++;
}
process.exit(fail ? 1 : 0);
