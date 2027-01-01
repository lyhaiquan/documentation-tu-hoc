import fs from "node:fs";
const S = "D:/Temp/claude/s/808512082245/scratchpad";
const src = fs.existsSync(S + "/bai/ht-8-3.txt") && !process.env.RAW ? fs.readFileSync(S + "/bai/ht-8-3.txt", "utf8").replace(/\r/g, "") : null;
const rd = f => fs.readFileSync(S + "/thu-ht-8-3/lab/" + f, "utf8").replace(/\r/g, "");
const sec = src ? Object.fromEntries(src.split(/^===(\w+)\n/m).slice(1).reduce((a, v, i, l) => (i % 2 ? a : [...a, [v, l[i + 1]]]), []))
  : { sol: rd("sol.js"), start: rd("start.js"), worker: rd("worker.js") };
const ok = (c, m) => { if (!c) throw { fail: m }; };
const load = (code, names) => new Function('"use strict";\n' + code + "\n;return {" + names.map(n => n + ": typeof " + n + ' === "function" ? ' + n + " : null").join(",") + "};")();
const { makeEnv, TESTS } = new Function("ok", "load", sec.worker + "\nreturn { makeEnv, TESTS };")(ok, load);
const run = code => TESTS.flatMap((t, i) => { try { t.run(makeEnv(code)); return []; } catch (x) { return [{ i: i + 1, m: (i + 1) + ". " + t.name + " — " + (x.fail || x.message) }]; } });
const sol = sec.sol;
const bad = {
  "ioc: dịch có dấu": ["dir: cmd >>> 30", "dir: (cmd | 0) >> 30"],
  "ioc: size chỉ 8 bit": ["& 0x3fff", "& 0xff"],
  "ioc: lẫn type và nr": ["type: (cmd >>> 8) & 0xff, nr: cmd & 0xff", "type: cmd & 0xff, nr: (cmd >>> 8) & 0xff"],
  "cục: u64 căn 8 trên 32 bit": ['const a = t === "u64" ? tu : CO[t];', "const a = CO[t];"],
  "cục: quên đệm đuôi": ["const size = len(at, max);", "const size = at;"],
  "cục: long luôn 8": ["long: tu, ptr: tu", "long: 8, ptr: 8"],
  "cục: đuôi luôn tròn theo từ máy": ["const size = len(at, max);", "const size = len(at, tu);"],
  "cục: lo chỉ tính đệm giữa": ["lo: size - dung", "lo: at - dung"],
  "set: size 24 bị coi là cụt": ["usize < 24", "usize <= 24"],
  "set: không chặn quá một trang": ['if (usize > 4096) return "E2BIG";', ""],
  "set: không soi phần lạ": ['for (let i = 32; i < usize; i++) if (mem[i]) return "E2BIG";', ""],
  "set: chỉ soi byte lạ đầu": ['for (let i = 32; i < usize; i++) if (mem[i]) return "E2BIG";', 'if (usize > 32 && mem[32]) return "E2BIG";'],
  "set: phần thiếu không xóa": ["a.set(mem.subarray(0, Math.min(usize, 32)));", "a.set(mem.subarray(0, 32));"],
  "set: chỉ nhận đúng 32": ["if (usize < 24)", 'if (usize !== 32) return "EINVAL"; if (usize < 24)'],
  "set: cờ lạ lọt": ["(u32(a, 0) & ~1) !== 0 || ", ""],
  "set: chỉ xét cờ byte thấp": ["(u32(a, 0) & ~1) !== 0", "(a[0] & ~1) !== 0"],
  "set: đệm không xét": [" || u32(a, 20) !== 0", ""],
  "set: key_len 16 lọt": ["keyLen >= 16", "keyLen > 16"],
  "set: key_len 0 lọt": ["keyLen === 0 || ", ""],
  "set: không xét nr": [" || c.nr !== 2", ""],
  "set: không xét hướng": [" || c.dir !== 1", ""],
  "set: cờ xét trước phần lạ": ['for (let i = 32; i < usize; i++)', 'if (usize >= 24 && u32(mem, 0) > 1) return "EINVAL";\n  for (let i = 32; i < usize; i++)'],
  "seq: không reset khi pos 0": ['if (f.pos === 0) { f.at = 0; f.rest = ""; }', ""],
  "seq: reset con trỏ, giữ phần dư": ['{ f.at = 0; f.rest = ""; }', "{ f.at = 0; }"],
  "seq: con trỏ là chỉ số": ["for (const r of bang) {                     // 2. in bản ghi mới từ con trỏ\n      if (r.id < f.at) continue;", "for (const [i, r] of bang.entries()) {\n      if (i < f.at) continue;\n      const _r = 1;"],
  "seq: vứt phần dư": ["f.rest = buf.slice(can);", 'f.rest = "";'],
  "seq: xả xong là trả ngay": ['if (f.rest === "") {', 'if (f.rest === "" && out === "") {'],
  "seq: đủ byte thì không in thêm": ['if (f.rest === "") {', 'if (f.rest === "" && out.length < cnt) {'],
  "seq: vừa khít đệm không gấp đôi": ["r.text.length >= f.size) f.size", "r.text.length > f.size) f.size"],
  "seq: bản ghi sau vừa khít vẫn nhận": ["buf.length + r.text.length >= f.size", "buf.length + r.text.length > f.size"],
  "seq: bản ghi sau cũng làm đệm lớn": ["buf.length + r.text.length >= f.size) break;", "false) break;\n        while (buf.length + r.text.length >= f.size) f.size *= 2;"],
  "seq: tiến con trỏ cả khi bỏ": ["if (buf.length >= can || buf.length + r.text.length >= f.size) break;", "if (buf.length >= can) break;\n        if (buf.length + r.text.length >= f.size) { f.at = r.id + 1; break; }"],
  "seq: quên cỡ đệm đã lớn": ["let buf = \"\";", 'let buf = ""; f.size = 16;'],
  "seq: bản ghi rỗng làm dừng": ["buf += r.text;", 'if (r.text === "") break;\n      buf += r.text;'],
  "seq: in hết mọi bản ghi": ["buf.length >= can || ", ""],
  "seq: pos chỉ tính phần mới": ["f.pos += out.length;", "f.pos = out.length;"],
};
let fail = 0, t0 = Date.now();
const s = run(sol); console.log("lời giải:", s.length ? "TRƯỢT " + s.map(x => x.m).join(" | ") : "qua " + TESTS.length, (Date.now() - t0) + " ms"); if (s.length) fail++;
const st = run(sec.start); console.log("ban đầu: trượt", st.length + "/" + TESTS.length); if (!st.length) fail++;
for (const [name, [a, b]] of Object.entries(bad)) {
  const code = sol.replace(a, () => b);
  if (code === sol) { console.log("KHÔNG THAY ĐƯỢC:", name); fail++; continue; }
  const r = run(code); console.log(r.length ? "bắt " : "LỌT ", name, r.map(x => x.i).join(",")); if (!r.length) fail++;
}
if (process.env.XEM) { const [a, b] = bad[process.env.XEM]; run(sol.replace(a, () => b)).forEach(x => console.log(x.m)); }
console.log(Object.keys(bad).length + " bản sai;", fail ? "CÓ LỖI " + fail : "đạt");
process.exit(fail ? 1 : 0);
