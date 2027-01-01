import fs from "node:fs";
const S = "D:/Temp/claude/s/808512082245/scratchpad";
const src = fs.readFileSync(process.argv[2] || S + "/bai/ht-4-1.txt", "utf8").replace(/\r/g, "");
const sec = Object.fromEntries(src.split(/^===(\w+)\n/m).slice(1).reduce((a, v, i, l) => (i % 2 ? a : [...a, [v, l[i + 1]]]), []));
const ok = (c, m) => { if (!c) throw { fail: m }; };
const load = (code, names) => new Function('"use strict";\n' + code + "\n;return {" + names.map(n => n + ": typeof " + n + ' === "function" ? ' + n + " : null").join(",") + "};")();
const { makeEnv, TESTS } = new Function("ok", "load", sec.worker + "\nreturn { makeEnv, TESTS };")(ok, load);
const run = code => TESTS.flatMap((t, i) => { try { t.run(makeEnv(code)); return []; } catch (x) { return [(i + 1) + ". " + t.name + " — " + (x.fail || x.message)]; } });
const sol = sec.sol;
const bad = {
  "offset trang 2 MB chỉ 12 bit (đi bảng)": ["return { pa: goc + (va & mat) };\n}", "return { pa: goc + (va & 0xfffn) };\n}"],
  "offset trang 2 MB chỉ 12 bit (trúng TLB)": ["return { pa: e.goc + (va & mat) };", "return { pa: e.goc + (va & 0xfffn) };"],
  "quên xả TLB": ["for (const cpu of may.cpus) cpu.tlb.delete(khoa);", ""],
  "chỉ xả CPU đang chạy": ["for (const cpu of may.cpus) cpu.tlb.delete(khoa);", "may.cpus[0].tlb.delete(khoa);"],
  "xả trang 2 MB bằng khóa 4 KB": ['const khoa = s === 12n ? "4k:" + (va >> 12n) : "2m:" + (va >> 21n);', 'const khoa = "4k:" + (va >> 12n);'],
  "dirty cả khi đọc": ["(dc === muc && quyen.ghi ? D : 0n)", "(dc === muc ? D : 0n)"],
  "dirty ở mọi tầng": ["(dc === muc && quyen.ghi ? D : 0n)", "(quyen.ghi ? D : 0n)"],
  "accessed chỉ ở mục lá": ["val | A |", "val | (dc === muc ? A : 0n) |"],
  "trúng TLB rồi ghi mà quên dirty": ["if (quyen.ghi && !e.dirty) {", "if (false) {"],
  "kiểm quyền chỉ ở mục lá": ["ghi = ghi && !!(v & RW);", "ghi = !!(v & RW);"],
  "user chỉ xét ở mục lá": ["user = user && !!(v & US);", "user = !!(v & US);"],
  "trúng TLB không kiểm quyền": ['if (!duocPhep(e, quyen)) return { loi: "khong_quyen" };', ""],
  "đặt dirty trước khi kiểm quyền": ['if (!duocPhep({ ghi, user }, quyen)) return { loi: "khong_quyen" };', 'if (quyen.ghi) cpu.ram.ghi(muc, v | D);\n  if (!duocPhep({ ghi, user }, quyen)) return { loi: "khong_quyen" };'],
  "LRU không làm mới khi trúng": ["    cpu.tlb.delete(k);\n    cpu.tlb.set(k, e);", ""],
  "TLB không giới hạn": ["if (cpu.tlb.size > cpu.soMuc) cpu.tlb.delete(cpu.tlb.keys().next().value);", ""],
  "tầng trên theo quyền mục lá": ["may.ram.cap() | P | RW | US;", "may.ram.cap() | P | (co.ghi ? RW : 0n) | (co.user ? US : 0n);"],
  "không kiểm chính tắc khi dịch": ['if (!chinhTac(va)) return { loi: "khong_chinh_tac" };', ""],
  "chính tắc chỉ nhận nửa thấp": ["(va >> 47n) === 0n || (va >> 47n) === 0x1ffffn", "(va >> 47n) === 0n"],
  "chính tắc xét từ bit 48": ["(va >> 47n) === 0n || (va >> 47n) === 0x1ffffn", "(va >> 48n) === 0n || (va >> 48n) === 0xffffn"],
  "map 4 KB đi xuyên trang 2 MB": ['if (v & PS) return "da_co";', ""],
  "map đè ánh xạ cũ": ['if (may.ram.doc(la) & P) return "da_co";', ""],
  "map không kiểm căn lề pa": ["(va & mat) || (pa & mat)", "(va & mat)"],
  "huge không đọc cờ PS": ["if (s === 21n && (v & PS))", "if (false)"],
};
let fail = 0;
const s = run(sol); console.log("lời giải:", s.length ? "TRƯỢT " + s.join(" | ") : "qua " + TESTS.length); if (s.length) fail++;
const st = run(sec.start); console.log("ban đầu: trượt", st.length + "/" + TESTS.length); if (!st.length) fail++;
for (const [name, [a, b]] of Object.entries(bad)) {
  if (!sol.includes(a)) { console.log("KHÔNG THAY ĐƯỢC:", name); fail++; continue; }
  const r = run(sol.replace(a, b)); console.log(r.length ? "bắt " : "LỌT ", name, r.map(x => x.split(".")[0]).join(",")); if (!r.length) fail++;
}
console.log(fail ? "HỎNG " + fail : "ĐẠT");
process.exit(fail ? 1 : 0);
