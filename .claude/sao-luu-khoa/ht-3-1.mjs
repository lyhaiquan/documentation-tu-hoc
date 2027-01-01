import fs from "node:fs";
const S = "D:/Temp/claude/s/808512082245/scratchpad";
const src = fs.readFileSync(S + "/bai/ht-3-1.txt", "utf8").replace(/\r/g, "");
const sec = Object.fromEntries(src.split(/^===(\w+)\n/m).slice(1).reduce((a, v, i, l) => (i % 2 ? a : [...a, [v, l[i + 1]]]), []));
const ok = (c, m) => { if (!c) throw { fail: m }; };
const load = (code, names) => new Function('"use strict";\n' + code + "\n;return {" + names.map(n => n + ": typeof " + n + ' === "function" ? ' + n + " : null").join(",") + "};")();
const { makeEnv, TESTS } = new Function("ok", "load", sec.worker + "\nreturn { makeEnv, TESTS };")(ok, load);
const run = code => TESTS.flatMap((t, i) => { try { t.run(makeEnv(code)); return []; } catch (x) { return [(i + 1) + ". " + t.name + " — " + (x.fail || x.message)]; } });
const sol = sec.sol;
const bad = {
  "đổi rsp trước khi cất": ["for (const r of GIU) cpu.push(cpu.regs[r]);       // lên stack của prev\n  prev.sp = cpu.rsp;                                // nhớ prev dừng ở đâu\n  cpu.rsp = next.sp;                                // từ đây là stack của next", "prev.sp = cpu.rsp;\n  cpu.rsp = next.sp;\n  for (const r of GIU) cpu.push(cpu.regs[r]);"],
  "ghi prev.sp trước khi push": ["for (const r of GIU) cpu.push(cpu.regs[r]);       // lên stack của prev\n  prev.sp = cpu.rsp;", "prev.sp = cpu.rsp;\n  for (const r of GIU) cpu.push(cpu.regs[r]);"],
  "quên r15": ['const GIU = ["rbp", "rbx", "r12", "r13", "r14", "r15"];', 'const GIU = ["rbp", "rbx", "r12", "r13", "r14"];'],
  "pop cùng thứ tự push": ["for (const r of [...GIU].reverse()) cpu.regs[r]", "for (const r of GIU) cpu.regs[r]"],
  "cất nhầm vào next.sp": ["prev.sp = cpu.rsp;                                // nhớ prev dừng ở đâu", "next.sp = cpu.rsp;"],
  "quên cpu.current": ["cpu.current = next;\n", "\n"],
  "quên topOfStack": ["cpu.topOfStack = next.stackTop;", ""],
  "trả next": ["return prev;                                      // next nhận được \"last\"", "return next;"],
  "luôn ghi CR3": ["if (cpu.loadedMm !== next.mm) {", "if (true) {"],
  "so prev.mm thay vì CR3 đã nạp": ["cpu.loadedMm !== next.mm", "prev.mm !== next.mm"],
  "luôn xả TLB": ["cpu.writeCr3(next.mm, asid, flush);", "cpu.writeCr3(next.mm, asid, true);"],
  "không bao giờ xả": ["cpu.writeCr3(next.mm, asid, flush);", "cpu.writeCr3(next.mm, asid, false);"],
  "kernel thread không mượn": ["next.activeMm = prev.activeMm;                  // mượn, CR3 đứng yên", ""],
  "mượn prev.mm": ["next.activeMm = prev.activeMm;", "next.activeMm = prev.mm;"],
  "kernel thread không trả": ["if (prev.mm === null) prev.activeMm = null;       // kernel thread trả đồ mượn", ""],
  "trả trước khi chuyền": ["  if (next.mm === null) {", "  if (prev.mm === null) prev.activeMm = null;\n  if (next.mm === null) {"],
  "luôn cất FPU (bỏ cờ)": ["!prev.kthread && !prev.needFpuLoad", "!prev.kthread"],
  "không cất FPU": ["cpu.xsave(prev);", ""],
  "quên cờ needFpuLoad": ["next.needFpuLoad = true;", ""],
  "đặt cờ cho prev": ["next.needFpuLoad = true;", "prev.needFpuLoad = true;"],
  "nạp FPU ngay khi đổi": ["next.needFpuLoad = true;                          // chưa nạp, đợi lúc về user", "if (!next.kthread) cpu.xrstor(next);"],
  "veUser luôn nạp": ["if (cpu.fpuOwner !== task) cpu.xrstor(task);", "cpu.xrstor(task);"],
  "veUser quên hạ cờ": ["task.needFpuLoad = false;\n", "\n"],
  "không nạp bao giờ": ["if (cpu.fpuOwner !== task) cpu.xrstor(task);      // còn nguyên trong CPU thì thôi", ""],
};

let fail = 0;
const s = run(sol); console.log("lời giải:", s.length ? "TRƯỢT " + s.join(" | ") : "qua " + TESTS.length); if (s.length) fail++;
const st = run(sec.start); console.log("ban đầu: trượt", st.length + "/" + TESTS.length); if (!st.length) fail++;
for (const [name, [a, b]] of Object.entries(bad)) {
  if (!sol.includes(a)) { console.log("KHÔNG THAY ĐƯỢC:", name); fail++; continue; }
  const r = run(sol.replace(a, () => b)); console.log(r.length ? "bắt " : "LỌT ", name, r.map(x => x.split(".")[0]).join(",")); if (!r.length) fail++;
}
console.log(Object.keys(bad).length, "bản sai;", fail ? "CÓ LỖI" : "đạt");
process.exit(fail ? 1 : 0);
