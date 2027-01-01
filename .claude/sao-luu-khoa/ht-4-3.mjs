import fs from "node:fs";
const S = "D:/Temp/claude/s/808512082245/scratchpad";
const src = fs.readFileSync(S + "/bai/ht-4-3.txt", "utf8").replace(/\r/g, "");
const sec = Object.fromEntries(src.split(/^===(\w+)\n/m).slice(1).reduce((a, v, i, l) => (i % 2 ? a : [...a, [v, l[i + 1]]]), []));
const ok = (c, m) => { if (!c) throw { fail: m }; };
const load = (code, names) => new Function('"use strict";\n' + code + "\n;return {" + names.map(n => n + ": typeof " + n + ' === "function" ? ' + n + " : null").join(",") + "};")();
const { makeEnv, TESTS } = new Function("ok", "load", sec.worker + "\nreturn { makeEnv, TESTS };")(ok, load);
const run = code => TESTS.flatMap((t, i) => { try { t.run(makeEnv(code)); return []; } catch (x) { return [(i + 1) + ". " + t.name + " — " + (x.fail || x.message)]; } });
const sol = sec.sol;
const bad = {
  "đoán mã lỗi từ bit P": ['if (ghi ? !v.w : !v.r) return "SIGSEGV:ACCERR";', 'if (ghi ? !v.w : !v.r) return ma & 1 ? "SIGSEGV:ACCERR" : "SIGSEGV:MAPERR";'],
  "biên VMA dùng <=": ["addr < v.end", "addr <= v.end"],
  "stack không xét rlimit": ["v.end - moi > mm.stackLimit", "false"],
  "rlimit lệch một trang (>=)": ["v.end - moi > mm.stackLimit", "v.end - moi >= mm.stackLimit"],
  "quên guard gap": ["moi - duoi.end < GUARD", "moi < duoi.end"],
  "guard gap cả vùng PROT_NONE": ["(duoi.r || duoi.w) && ", ""],
  "quên mmap_min_addr": ["moi < MIN_ADDR || ", ""],
  "không căn trang khi nới stack": ["const moi = addr - (addr % PAGE)", "const moi = addr"],
  "trang zero cho ghi": ["else anhXa(mm, vpn, ZERO, false);", "else anhXa(mm, vpn, ZERO, v.w);"],
  "đọc cũng cấp khung": ["else anhXa(mm, vpn, ZERO, false);", "else anhXa(mm, vpn, os.alloc(), false);"],
  "dùng lại mọi khung ref 1 (cả page cache)": ["(cu.anon && cu.ref === 1)", "cu.ref === 1"],
  "quên giảm ref khi COW": ["cu.ref--; ", ""],
  "quên tăng ref": ["mm.os.frames[pfn].ref++;", ""],
  "ghi file riêng ánh xạ thẳng cache": ["else anhXa(mm, vpn, os.copy(pfn), true);", "else anhXa(mm, vpn, pfn, true);"],
  "map chung cũng chép": ["if (v.shared) anhXa(mm, vpn, pfn, true);", "if (false) anhXa(mm, vpn, pfn, true);"],
  "map chung đã có thì chép": ["v.shared || (cu.anon", "(cu.anon"],
  "trả minor dù vừa đọc đĩa": ['pfn = os.readPage(v.file, idx); loai = "major";', "pfn = os.readPage(v.file, idx);"],
  "fault-around đè mục đã có": [" || mm.pt[p]) continue;", ") continue;"],
  "fault-around ra ngoài VMA": ["if (p < dau || p >= v.end / PAGE || mm.pt[p]) continue;", "if (p < dau - 16 || mm.pt[p]) continue;"],
  "fault-around tự đọc đĩa": ["const c = os.cacheGet(v.file, j);\n    if", "const c = os.cacheGet(v.file, j) ?? os.readPage(v.file, j);\n    if"],
  "fault-around cho ghi": ["if (c !== null) anhXa(mm, p, c, false);", "if (c !== null) anhXa(mm, p, c, v.w);"],
  "fault-around không thẳng hàng": ["const from = vpn - (vpn % AROUND);", "const from = vpn;"],
  "quên fault-around": ["if (c !== null) anhXa(mm, p, c, false);", ""],
  "quên pgoff": ["idx = v.pgoff + vpn - dau", "idx = vpn - dau"],
  "SIGBUS lệch một (>)": ["if (idx >= soTrang) return", "if (idx > soTrang) return"],
  "quá EOF trả SEGV": ['return "SIGBUS";', 'return "SIGSEGV:MAPERR";'],
  "swap luôn major": ['let pfn = os.swapCacheGet(pte.swap), loai = "minor";', 'let pfn = os.swapCacheGet(pte.swap), loai = "major";'],
  "swap đọc đĩa lại dù còn cache": ["let pfn = os.swapCacheGet(pte.swap), loai", "let pfn = null, loai"],
  "xử lý swap trước khi kiểm quyền": ['if (ghi ? !v.w : !v.r) return "SIGSEGV:ACCERR";         // hỏi VMA, không hỏi bit P\n  const pte = mm.pt[vpn];', 'const pte = mm.pt[vpn];\n  if (pte && pte.swap !== undefined) { let p = os.swapIn(pte.swap); anhXa(mm, vpn, p, v.w); return "major"; }\n  if (ghi ? !v.w : !v.r) return "SIGSEGV:ACCERR";'],
};
let fail = 0;
const s = run(sol); console.log("lời giải:", s.length ? "TRƯỢT " + s.join(" | ") : "qua " + TESTS.length); if (s.length) fail++;
const st = run(sec.start); console.log("ban đầu: trượt", st.length + "/" + TESTS.length); if (!st.length) fail++;
for (const [name, [a, b]] of Object.entries(bad)) {
  if (!sol.includes(a)) { console.log("KHÔNG THAY ĐƯỢC:", name); fail++; continue; }
  const r = run(sol.replace(a, b)); console.log(r.length ? "bắt " : "LỌT ", name, r.map(x => x.split(".")[0]).join(",")); if (!r.length) fail++;
}
process.exit(fail ? 1 : 0);
