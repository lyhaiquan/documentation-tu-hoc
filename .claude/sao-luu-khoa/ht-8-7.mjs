import fs from "node:fs";
const S = "D:/Temp/claude/s/808512082245/scratchpad";
const src = !process.env.RAW && fs.existsSync(S + "/bai/ht-8-7.txt") ? fs.readFileSync(S + "/bai/ht-8-7.txt", "utf8").replace(/\r/g, "") : null;
const rd = f => fs.readFileSync(S + "/thu-ht-8-7/" + f, "utf8").replace(/\r/g, "");
const sec = src ? Object.fromEntries(src.split(/^===(\w+)\n/m).slice(1).reduce((a, v, i, l) => (i % 2 ? a : [...a, [v, l[i + 1]]]), []))
  : { sol: rd("sol.js"), start: rd("start.js"), worker: rd("worker.js") };
const ok = (c, m) => { if (!c) throw { fail: m }; };
const load = (code, names) => new Function('"use strict";\n' + code + "\n;return {" + names.map(n => n + ": typeof " + n + ' === "function" ? ' + n + " : null").join(",") + "};")();
const { makeEnv, TESTS } = new Function("ok", "load", sec.worker + "\nreturn { makeEnv, TESTS };")(ok, load);
const run = code => TESTS.flatMap((t, i) => { try { t.run(makeEnv(code)); return []; } catch (x) { return [{ i: i + 1, m: (i + 1) + ". " + t.name + " — " + (x.fail || x.message) }]; } });
const sol = sec.sol;
const bad = {
  "poison: làm tròn xuống": ["const end = (addr + size + 7) >> 3;", "const end = (addr + size) >> 3;"],
  "poison: dư một granule": ["g < end; g++) sh[g] = code;", "g <= end && g < sh.length; g++) sh[g] = code;"],
  "unpoison: bỏ granule lẻ": ["if (size & 7) sh[g + full] = size & 7;", ""],
  "unpoison: granule lẻ mở cả 8": ["if (size & 7) sh[g + full] = size & 7;", "if (size & 7) sh[g + full] = 0;"],
  "unpoison: ghi số byte bị cấm": ["sh[g + full] = size & 7;", "sh[g + full] = 8 - (size & 7);"],
  "unpoison: bội của 8 vẫn ghi granule kế": ["if (size & 7) sh[g + full] = size & 7;", "sh[g + full] = size & 7;"],
  "check: chỉ byte đầu": ["a < addr + len; a++", "a < addr + 1; a++"],
  "check: chỉ byte cuối": ["let a = addr; a < addr + len", "let a = addr + len - 1; a < addr + len"],
  "check: chỉ byte đầu và cuối": ["a < addr + len; a++) {", "a < addr + len; a += Math.max(1, len - 1)) {"],
  "check: lệch một (>)": ["(a & 7) >= s)", "(a & 7) > s)"],
  "check: shadow có dấu bị coi là số dương": ["if (s >= 8 || (a & 7) >= s)", "if ((a & 7) >= s)"],
  "check: mọi shadow khác 0 đều cấm": ["if (s >= 8 || (a & 7) >= s)", "if (true)"],
  "check: trả địa chỉ đầu vùng": ["(a & 7) >= s) return a;", "(a & 7) >= s) return addr;"],
  "kmalloc: lấy ô rảnh kiểu FIFO": ["k.slots[k.free.pop()]", "k.slots[k.free.shift()]"],
  "kmalloc: không đặt lại redzone": ["poison(k.sh, s.addr, k.stride, FC);", ""],
  "kmalloc: chỉ đặt redzone trong phần vật": ["poison(k.sh, s.addr, k.stride, FC);", "poison(k.sh, s.addr, size, FC);"],
  "kmalloc: quên xóa nơi trả cũ": ["s.alloc = who; s.freed = null;", "s.alloc = who;"],
  "kfree: không cách ly": ["k.quar.push(i); k.qbytes += k.stride;", "s.state = 'free'; k.free.push(i);"],
  "kfree: không bắt trả hai lần": ['if (s.state !== "live") return "double-free";', ""],
  "kfree: chỉ bắt trả hai lần khi còn cách ly": ['if (s.state !== "live")', 'if (s.state === "quar")'],
  "kfree: con trỏ giữa vật vẫn nhận": ["if (!s || s.addr !== p)", "if (!s)"],
  "kfree: chỉ đánh độc phần đã xin": ["poison(k.sh, p, k.objSize, FB);", "poison(k.sh, p, s.size, FB);"],
  "kfree: đánh độc cả redzone": ["poison(k.sh, p, k.objSize, FB);", "poison(k.sh, p, k.stride, FB);"],
  "cách ly: đẩy ô MỚI nhất (LIFO)": ["const old = k.quar.shift();", "const old = k.quar.pop();"],
  "cách ly: đẩy khi vừa chạm hạn mức": ["while (k.qbytes > k.limit)", "while (k.qbytes >= k.limit && k.qbytes > 0)"],
  "cách ly: mở khóa bộ nhớ khi rời": ['k.slots[old].state = "free";', 'k.slots[old].state = "free"; unpoison(k.sh, k.slots[old].addr, k.objSize);'],
  "cách ly: ô rảnh nhét vào đầu": ["k.free.push(old);", "k.free.unshift(old);"],
  "report: loại lỗi theo trạng thái ô": ['c === FA || c === FB ? "use-after-free"', 's.state !== "live" ? "use-after-free"'],
  "report: quên FA": ["c === FA || c === FB", "c === FB"],
  "symbolize: không trừ KASLR": ["const a = where - slide;", "const a = where;"],
  "symbolize: cộng KASLR": ["const a = where - slide;", "const a = where + slide;"],
  "symbolize: cuối hàm tính cả start+size": ["a < x.start + x.size);\n    if", "a <= x.start + x.size);\n    if"],
  "symbolize: không so size": ["parseInt(m[3], 16) !== s.size || ", ""],
  "symbolize: cho off = size": [" || off >= s.size) return null;", " || off > s.size) return null;"],
  "symbolize: đọc offset hệ 10": ["off = parseInt(m[2], 16);", "off = parseInt(m[2], 10);"],
  "symbolize: cắt đuôi .constprop": ["s = syms.find(x => x.name === m[1]);", "s = syms.find(x => x.name.split('.')[0] === m[1].split('.')[0]);\n    if (s && s.name.includes('.')) s = syms.find(x => x.name === m[1].split('.')[0]);"],
  "symbolize: dòng kế tiếp (<)": ["if (o <= off) line = l;", "if (o < off) line = l;"],
  "field: chỉ khớp đúng offset": ["cr2 >= x.off && cr2 < x.off + x.size", "cr2 === x.off"],
  "field: ranh giới <=": ["cr2 < x.off + x.size", "cr2 <= x.off + x.size"],
  "field: không loại địa chỉ lớn": ["if (cr2 >= 4096) return null;", ""],
  "trace: giữ dòng ?": ["/^\\s*(", "/^\\s*(?:\\? )?("],
  "trace: rơi tên module": ['m[2] ? m[1] + " [" + m[2] + "]" : m[1]', "m[1]"],
  "trace: bỏ trùng": ["if (m) out.push(", "if (m && !out.includes(m[1])) out.push("],
};
let fail = 0, t0 = Date.now();
const s = run(sol); console.log("lời giải:", s.length ? "TRƯỢT " + s.map(x => x.m).join(" | ") : "qua " + TESTS.length, (Date.now() - t0) + " ms"); if (s.length) fail++;
const st = run(sec.start); console.log("ban đầu: trượt", st.length + "/" + TESTS.length); if (!st.length) fail++;
let n = 0;
for (const [name, [a, b]] of Object.entries(bad)) {
  const code = sol.replace(a, () => b);
  if (code === sol) { console.log("KHÔNG THAY ĐƯỢC:", name); fail++; continue; }
  const r = run(code); n++; console.log(r.length ? "bắt " : "LỌT ", name, r.map(x => x.i).join(",")); if (!r.length) fail++;
}
if (process.env.XEM) { const [a, b] = bad[process.env.XEM]; run(sol.replace(a, () => b)).forEach(x => console.log(x.m)); }
console.log(n, "bản sai;", fail ? "CÓ LỖI " + fail : "đạt");
process.exit(fail ? 1 : 0);
