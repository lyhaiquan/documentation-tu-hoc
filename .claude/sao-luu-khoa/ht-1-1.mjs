import fs from "node:fs";
const S = "D:/Temp/claude/s/808512082245/scratchpad";
const src = fs.readFileSync(S + "/bai/ht-1-1.txt", "utf8").replace(/\r/g, "");
const sec = Object.fromEntries(src.split(/^===(\w+)\n/m).slice(1).reduce((a, v, i, l) => (i % 2 ? a : [...a, [v, l[i + 1]]]), []));
const ok = (c, m) => { if (!c) throw { fail: m }; };
const load = (code, names) => new Function('"use strict";\n' + code + "\n;return {" + names.map(n => n + ": typeof " + n + ' === "function" ? ' + n + " : null").join(",") + "};")();
const { makeEnv, TESTS } = new Function("ok", "load", sec.worker + "\nreturn { makeEnv, TESTS };")(ok, load);
const run = code => TESTS.flatMap((t, i) => { try { t.run(makeEnv(code)); return []; } catch (x) { return [(i + 1) + ". " + t.name + " — " + (x.fail || x.message)]; } });
const sol = sec.sol;
const COND = "nr >>> 0 < kernel.table.length && kernel.table[nr]";
const RESTORE = "for (const k in cpu.r) cpu.r[k] = pt[k];";
const bad = {
  "quên đổi stack": [["cpu.r.rsp = pc.top;", ""]],
  "quên swapgs lúc vào": [["  cpu.swapgs();                                  // chưa", "  // chưa"], ["  cpu.swapgs();\n  cpu.sysret();", "  cpu.sysret();"]],
  "quên swapgs lúc ra": [["  cpu.swapgs();\n  cpu.sysret();", "  cpu.sysret();"]],
  "không kiểm biên": [[COND, "kernel.table[nr]"]],
  "không kiểm biên, dùng ?.": [["if (" + COND + ") {\n    pt.rax = kernel.table[nr](pt);", "if (true) {\n    pt.rax = kernel.table[nr]?.(pt) ?? -38;"]],
  "chỉ chặn trên (số âm lọt)": [[COND, "nr < kernel.table.length && kernel.table[nr]"]],
  "lệch một (<=)": [[COND, "nr >>> 0 <= kernel.table.length && kernel.table[nr]"]],
  "quên ô trống": [[COND, "nr >>> 0 < kernel.table.length"]],
  "không cắt 32 bit": [["cpu.r.rax | 0;", "cpu.r.rax;"]],
  "RAX không đặt sẵn -38": [["rax: -38 });", "});"]],
  "lưu RSP kernel vào pt_regs": [["rsp: pc.scratch, ", ""]],
  "lấy RSP từ ô tạm lúc ra": [[RESTORE, RESTORE + "\n  cpu.r.rsp = pc.scratch;"]],
  "RSP lưu ở biến toàn cục": [["function entry(cpu, kernel) {", "let saved;\nfunction entry(cpu, kernel) {"], ["pc.scratch = cpu.r.rsp;", "saved = cpu.r.rsp; pc.scratch = cpu.r.rsp;"], [RESTORE, RESTORE + "\n  cpu.r.rsp = saved;"]],
  "quên khôi phục RCX": [[RESTORE, "for (const k in cpu.r) if (k !== \"rcx\") cpu.r[k] = pt[k];"]],
  "quên khôi phục R11": [[RESTORE, "for (const k in cpu.r) if (k !== \"r11\") cpu.r[k] = pt[k];"]],
  "rò thanh ghi: chỉ khôi phục callee-saved": [[RESTORE, "for (const k of [\"rax\",\"rbx\",\"rbp\",\"rsp\",\"rcx\",\"r11\",\"r12\",\"r13\",\"r14\",\"r15\"]) cpu.r[k] = pt[k];"]],
  "quên đưa kết quả vào RAX": [[RESTORE, "for (const k in cpu.r) if (k !== \"rax\") cpu.r[k] = pt[k];"]],
  "đưa cpu.r cho handler": [["kernel.table[nr](pt)", "kernel.table[nr](cpu.r)"]],
  "không dùng push": [["cpu.push({ ...cpu.r, rsp: pc.scratch, rax: -38 })", "{ ...cpu.r, rsp: pc.scratch, rax: -38 }"]],
  "kernel tự đổi lỗi thành -1": [["pt.rax = kernel.table[nr](pt);", "pt.rax = Math.max(-1, kernel.table[nr](pt));"]],
  "libc: mọi số âm là lỗi": [["rax < 0 && rax >= -4095", "rax < 0"]],
  "libc: lệch biên 4095": [["rax >= -4095", "rax > -4095"]],
  "libc: errno âm": [["errno: -rax", "errno: rax"]],
  "libc: errno = 0 khi ổn": [["return { value: rax, errno: null };", "return { value: rax, errno: 0 };"]],
};
let fail = 0;
const s = run(sol); console.log("lời giải:", s.length ? "TRƯỢT " + s.join(" | ") : "qua " + TESTS.length); if (s.length) fail++;
const st = run(sec.start); console.log("ban đầu: trượt", st.length + "/" + TESTS.length); if (!st.length) fail++;
for (const [name, reps] of Object.entries(bad)) {
  let code = sol, miss = false;
  for (const [a, b] of reps) { if (!code.includes(a)) miss = true; code = code.replace(a, b); }
  if (miss) { console.log("KHÔNG THAY ĐƯỢC:", name); fail++; continue; }
  const r = run(code); console.log(r.length ? "bắt " : "LỌT ", name, "|", r.map(x => x.split(".")[0]).join(","), "|", (r[0] || "").split("— ")[1]?.slice(0, 90)); if (!r.length) fail++;
}
process.exit(fail ? 1 : 0);
