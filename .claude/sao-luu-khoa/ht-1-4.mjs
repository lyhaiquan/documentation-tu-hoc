import fs from "node:fs";
const S = "D:/Temp/claude/s/808512082245/scratchpad";
const src = fs.readFileSync(S + "/bai/ht-1-4.txt", "utf8").replace(/\r/g, "");
const sec = Object.fromEntries(src.split(/^===(\w+)\n/m).slice(1).reduce((a, v, i, l) => (i % 2 ? a : [...a, [v, l[i + 1]]]), []));
const ok = (c, m) => { if (!c) throw { fail: m }; };
const load = (code, names) => new Function('"use strict";\n' + code + "\n;return {" + names.map(n => n + ": typeof " + n + ' === "function" ? ' + n + " : null").join(",") + "};")();
const { makeEnv, TESTS } = new Function("ok", "load", sec.worker + "\nreturn { makeEnv, TESTS };")(ok, load);
const run = code => TESTS.flatMap((t, i) => { try { t.run(makeEnv(code)); return []; } catch (x) { return [(i + 1) + ". " + t.name + " — " + (x.fail || x.message)]; } });
const sol = sec.sol;
const bad = {
  "dừng ở handler đầu tiên nhận": ["ret |= a.handler(irq, a.devId);", "{ ret = a.handler(irq, a.devId); if (ret) break; }"],
  "chỉ lấy kết quả handler cuối": ["ret |= a.handler", "ret = a.handler"],
  "cất con trỏ thanh ghi": ["regs: { ...m.cpu.regs }", "regs: m.cpu.regs"],
  "không tắt IF khi vào": ["    m.cpu.if = false;\n    m.ack(v);", "    m.ack(v);"],
  "deliver không xét IF": ["while (m.cpu.if && ", "while ("],
  "luôn eoi trước": ["if (d.type === \"edge\") m.eoi(v);", "m.eoi(v);"],
  "luôn eoi sau": ["if (d.type === \"edge\") m.eoi(v);\n      handleIrq(m, v);\n      if (d.type === \"level\") m.eoi(v);", "handleIrq(m, v);\n      m.eoi(v);"],
  "đường tắt không eoi": ["if (d.disabled) m.eoi(v);", "if (d.disabled) {}"],
  "đường tắt vẫn gọi handler": ["if (d.disabled) m.eoi(v);", "if (false) {}"],
  "irqRestore luôn bật": ["m.cpu.if = flags;\n  if (flags) deliver(m);", "m.cpu.if = true;\n  deliver(m);"],
  "irqRestore quên giao ngắt chờ": ["\n  if (flags) deliver(m);", ""],
  "irqSave trả hằng true": ["return flags;", "return true;"],
  "ngưỡng >= 90": ["d.unhandled > 90", "d.unhandled >= 90"],
  "không xóa bộ đếm": ["d.count = d.unhandled = 0;", "d.count = 0;"],
  "quên none": ["d.unhandled++; d.none++;", "d.unhandled++;"],
  "-16 chỉ xét người mới": ["!(flags & d.actions[0].flags & IRQF_SHARED)", "!(flags & IRQF_SHARED)"],
  "-16 chỉ xét người cũ": ["!(flags & d.actions[0].flags & IRQF_SHARED)", "!(d.actions[0].flags & IRQF_SHARED)"],
  "thiếu devId xét giả": ["(devId === null || devId === undefined)", "!devId"],
  "một lần không lặp": ["while (m.cpu.if && (v = m.next()) !== null) {", "if (m.cpu.if && (v = m.next()) !== null) {"],
};
let fail = 0;
const s = run(sol); console.log("lời giải:", s.length ? "TRƯỢT " + s.join(" | ") : "qua " + TESTS.length); if (s.length) fail++;
const st = run(sec.start); console.log("ban đầu: trượt", st.length + "/" + TESTS.length, st.map(x => x.split(".")[0]).join(",")); if (!st.length) fail++;
for (const [name, [a, b]] of Object.entries(bad)) {
  if (!sol.includes(a)) { console.log("KHÔNG THAY ĐƯỢC:", name); fail++; continue; }
  const r = run(sol.replace(a, b)); console.log(r.length ? "bắt " : "LỌT ", name, r.map(x => x.split(".")[0]).join(",")); if (!r.length) fail++;
}
process.exit(fail ? 1 : 0);
