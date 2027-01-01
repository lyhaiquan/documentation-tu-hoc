import fs from "node:fs";
const S = "D:/Temp/claude/s/808512082245/scratchpad";
const src = fs.readFileSync(S + "/bai/ht-4-5.txt", "utf8").replace(/\r/g, "");
const sec = Object.fromEntries(src.split(/^===(\w+)\n/m).slice(1).reduce((a, v, i, l) => (i % 2 ? a : [...a, [v, l[i + 1]]]), []));
const ok = (c, m) => { if (!c) throw { fail: m }; };
const load = (code, names) => new Function('"use strict";\n' + code + "\n;return {" + names.map(n => n + ": typeof " + n + ' === "function" ? ' + n + " : null").join(",") + "};")();
const { makeEnv, TESTS } = new Function("ok", "load", sec.worker + "\nreturn { makeEnv, TESTS };")(ok, load);
const run = code => TESTS.flatMap((t, i) => { try { t.run(makeEnv(code)); return []; } catch (x) { return [(i + 1) + ". " + t.name + " — " + (x.fail || x.message)]; } });
const sol = sec.sol;
const bad = {
  "bỏ nạp lại từ slab.free": ["if (s && s.free === null) {", "if (s) {"],
  "CPU khác trả vào c.free của CPU trả": ["if (s === c.slab) {", "if (s === c.slab || s.frozen) {"],
  "xin buddy trước partial": ["s = cache.partial.shift();", "s = undefined;"],
  "lấy partial từ cuối": ["cache.partial.shift()", "cache.partial.pop()"],
  "slab đầy vào đầu partial": ["cache.partial.push(s)", "cache.partial.unshift(s)"],
  "thêm vào partial mỗi lần trả": ["} else if (truocDay) {", "} else {"],
  "không gỡ khỏi partial khi bỏ slab": ["if (i >= 0) cache.partial.splice(i, 1);", ""],
  "dùng > thay cho >=": [".length >= cache.minPartial", ".length > cache.minPartial"],
  "trả buddy cả slab đang dùng": ['if (s.frozen) return "ok";', 'if (s.frozen && s.inuse > 0) return "ok";'],
  "bỏ qua minPartial": ["&& cache.partial.length >= cache.minPartial", ""],
  "trả hai lần: chỉ kiểm c.free": ['if (obj === s.free) return "tra-hai-lan";', ""],
  "trả hai lần: chỉ kiểm slab.free": ['if (obj === c.free) return "tra-hai-lan";', ""],
  "làm tròn theo trang 4 KB": ["obj - (obj % cache.bytes)", "obj - (obj % 4096)"],
  "không kiểm lệch ô": ["lech % cache.objSize !== 0 || ", ""],
  "next ở đầu ô": [/o \+ cache\.off|obj \+ cache\.off/g, "MATCH0"],
  "FIFO: trả vào cuối c.free": ["cache.mem.set(obj + cache.off, c.free);\n    c.free = obj;", "cache.mem.set(obj + cache.off, null);\n    if (c.free === null) c.free = obj; else { let p = c.free; while (cache.mem.get(p + cache.off) !== null) p = cache.mem.get(p + cache.off); cache.mem.set(p + cache.off, obj); }"],
  "quên bỏ frozen slab đầy": ["s.frozen = false;\n", ""],
  "quên đặt inuse khi nhận chuỗi": ["s.inuse = cache.perSlab;", ""],
  "đường nhanh cũng giảm inuse": ["c.free = obj;\n    return", "c.free = obj; s.inuse--;\n    return"],
  "quên xóa slab.free sau khi nhận": ["s.free = null;\n    s.inuse", "s.inuse"],
  "quên xóa khỏi cache.slabs": ["cache.slabs.delete(s.base);", ""],
};
let fail = 0;
const s = run(sol); console.log("lời giải:", s.length ? "TRƯỢT " + s.join(" | ") : "qua " + TESTS.length); if (s.length) fail++;
const st = run(sec.start); console.log("ban đầu: trượt", st.length + "/" + TESTS.length); if (!st.length) fail++;
for (const [name, [a, b]] of Object.entries(bad)) {
  let code;
  if (a instanceof RegExp) code = sol.replace(a, m => m.split(" ")[0]);
  else code = sol.replace(a, b);
  if (code === sol) { console.log("KHÔNG THAY ĐƯỢC:", name); fail++; continue; }
  const r = run(code); console.log(r.length ? "bắt " : "LỌT ", name, r.map(x => x.split(".")[0]).join(",")); if (!r.length) fail++;
}
console.log(fail ? "CÓ LỖI " + fail : "đạt");
process.exit(fail ? 1 : 0);
