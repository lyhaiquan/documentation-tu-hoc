import fs from "node:fs";
const S = "D:/Temp/claude/s/808512082245/scratchpad";
const src = fs.readFileSync(S + "/bai/ht-2-1.txt", "utf8").replace(/\r/g, "");
const sec = Object.fromEntries(src.split(/^===(\w+)\n/m).slice(1).reduce((a, v, i, l) => (i % 2 ? a : [...a, [v, l[i + 1]]]), []));
const ok = (c, m) => { if (!c) throw { fail: m }; };
const load = (code, names) => new Function('"use strict";\n' + code + "\n;return {" + names.map(n => n + ": typeof " + n + ' === "function" ? ' + n + " : null").join(",") + "};")();
const { makeEnv, TESTS } = new Function("ok", "load", sec.worker + "\nreturn { makeEnv, TESTS };")(ok, load);
const run = code => TESTS.flatMap((t, i) => { try { t.run(makeEnv(code)); return []; } catch (x) { return [(i + 1) + ". " + t.name + " — " + (x.fail || x.message)]; } });
const sol = sec.sol;
const bad = {
  "quên gỡ quyền ghi ở cha": ["pte.w = false;   // gỡ quyền ở CHA trước khi chép mục\n    child.pt[vpn] = { pfn: pte.pfn, w: pte.w };", "{}\n    child.pt[vpn] = { pfn: pte.pfn, w: vmaOf(parent, +vpn).shared && pte.w };"],
  "quên gỡ quyền ghi ở con": ["pte.w = false;   // gỡ quyền ở CHA trước khi chép mục\n    child.pt[vpn] = { pfn: pte.pfn, w: pte.w };", "{}\n    child.pt[vpn] = { pfn: pte.pfn, w: pte.w };\n    if (!vmaOf(parent, +vpn).shared) pte.w = false;"],
  "quên xả TLB": ["k.flushTlb(parent);", ""],
  "xả nhầm TLB của con": ["k.flushTlb(parent);", "k.flushTlb(child);"],
  "cha con dùng chung object mục": ["child.pt[vpn] = { pfn: pte.pfn, w: pte.w };", "child.pt[vpn] = pte;"],
  "đặt ref = 2 thay vì ++": ["k.frames[pte.pfn].ref++;", "k.frames[pte.pfn].ref = 2;"],
  "quên tăng ref": ["k.frames[pte.pfn].ref++;", ""],
  "chép tham chiếu data": ["[...old.data]", "old.data"],
  "quên chép data": ["k.frames[pfn].data = [...old.data];", ""],
  "quên giảm ref khung cũ": ["    old.ref--;\n", ""],
  "giảm ref trước khi xin khung": [sol.slice(sol.indexOf("    const pfn = k.allocFrame();"), sol.indexOf("    pte.pfn = pfn;")), "    old.ref--;\n    const pfn = k.allocFrame();\n    if (pfn === null) return \"oom\";\n    k.frames[pfn].data = [...old.data];\n"],
  "bật w trước khi biết có khung": ["  const old = k.frames[pte.pfn];\n", "  const old = k.frames[pte.pfn];\n  pte.w = true;\n"],
  "luôn chép dù ref = 1": ["if (old.ref > 1) {", "if (old.ref > 0) {"],
  "xét ref trước VMA": ["if (!vma || !vma.writable || !pte) return \"segv\";    // hỏi VMA trước\n  const old = k.frames[pte.pfn];", "const old = k.frames[pte.pfn];\n  if (old.ref === 1) { pte.w = true; return \"ok\"; }\n  if (!vma.writable) return \"segv\";"],
  "không xét VMA": ["!vma.writable || ", ""],
  "COW cả vùng shared": ["if (!vmaOf(parent, +vpn).shared) pte.w = false;", "pte.w = false;"],
  "biên vùng dùng <=": ["vpn < v.end", "vpn <= v.end"],
  "quên bật w khi dùng lại": ["pte.w = true;                                        // chỉ còn mình: dùng lại", "if (old.ref > 1) pte.w = true;"],
  "oom trả ok": ["return \"oom\";", "return \"ok\";"],
  "exit đặt ref = 0": ["k.frames[proc.pt[vpn].pfn].ref--;", "k.frames[proc.pt[vpn].pfn].ref = 0;"],
  "exit không giảm trang chỉ đọc/shared": ["k.frames[proc.pt[vpn].pfn].ref--;", "if (proc.pt[vpn].w) k.frames[proc.pt[vpn].pfn].ref--;"],
  "exit quên xóa bảng trang": ["  proc.pt = {};\n", ""],
  "dùng chung mảng vmas": ["parent.vmas.map(v => ({ ...v }))", "parent.vmas"],
  "chỉ chép nông mảng vmas": ["parent.vmas.map(v => ({ ...v }))", "[...parent.vmas]"],
  "fork quên chép vmas": ["child.vmas = parent.vmas.map(v => ({ ...v }));", ""],
};
let fail = 0;
const s = run(sol); console.log("lời giải:", s.length ? "TRƯỢT " + s.join(" | ") : "qua " + TESTS.length); if (s.length) fail++;
const st = run(sec.start); console.log("ban đầu: trượt", st.length + "/" + TESTS.length, st.map(x => x.split(".")[0]).join(",")); if (!st.length) fail++;
for (const [name, [a, b]] of Object.entries(bad)) {
  if (!sol.includes(a)) { console.log("KHÔNG THAY ĐƯỢC:", name); fail++; continue; }
  const r = run(sol.replace(a, b)); console.log(r.length ? "bắt " : "LỌT ", name, r.map(x => x.split(".")[0]).join(",")); if (!r.length) fail++;
}

/* ---------- animation: chạy draw mọi chế độ, mọi bước; kiểm hình học ở cỡ chữ khung hẹp ---------- */
let opt;
