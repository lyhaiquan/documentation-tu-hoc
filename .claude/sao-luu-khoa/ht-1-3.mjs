import fs from "node:fs";
const S = "D:/Temp/claude/s/808512082245/scratchpad";
const src = fs.readFileSync(S + "/bai/ht-1-3.txt", "utf8").replace(/\r/g, "");
const sec = Object.fromEntries(src.split(/^===(\w+)\n/m).slice(1).reduce((a, v, i, l) => (i % 2 ? a : [...a, [v, l[i + 1]]]), []));
const ok = (c, m) => { if (!c) throw { fail: m }; };
const load = (code, names) => new Function('"use strict";\n' + code + "\n;return {" + names.map(n => n + ": typeof " + n + ' === "function" ? ' + n + " : null").join(",") + "};")();
const { makeEnv, TESTS } = new Function("ok", "load", sec.worker + "\nreturn { makeEnv, TESTS };")(ok, load);
const run = code => TESTS.flatMap((t, i) => { try { t.run(makeEnv(code)); return []; } catch (x) { return [(i + 1) + ". " + t.name + " — " + (x.fail || x.message)]; } });
const sol = sec.sol;
const okA = "return n <= k.LIMIT && addr <= k.LIMIT - n;       // trừ, không cộng";
const bad = {
  "không kiểm dải": [okA, "return true;"],
  "cộng tràn": [okA, "return k.add(addr, n) <= k.LIMIT;"],
  "cộng tràn, chỉ kiểm đầu": [okA, "return addr < k.LIMIT && k.add(addr, n) <= k.LIMIT;"],
  "chỉ kiểm địa chỉ đầu": [okA, "return addr < k.LIMIT;"],
  "biên lố một (<)": [okA, "return n < k.LIMIT && addr < k.LIMIT - n;"],
  "biên thừa một byte": [okA, "return n <= k.LIMIT && addr <= k.LIMIT - n + 1;"],
  "trừ mà không kiểm n": [okA, "return addr <= k.LIMIT - n || addr < n - k.LIMIT + 0x10000 && n > k.LIMIT;"],
  "không điền 0 đuôi": ["if (left) kbuf.fill(0, n - left, n);", ""],
  "điền 0 cả bộ đệm": ["kbuf.fill(0, n - left, n)", "kbuf.fill(0)"],
  "bị từ chối thì trả 0": ["let left = n;", "if (!access_ok(k, uaddr, n)) return 0;\n  let left = n;"],
  "quên clac": ["    k.clac();\n", ""],
  "quên stac": ["    k.stac();\n", ""],
  "coi trả về < 0 là lỗi": ["if (copy_from_user(k, kbuf, uptr, len)) return EFAULT;", "if (copy_from_user(k, kbuf, uptr, len) < 0) return EFAULT;"],
  "coi trả về là số byte đã chép": ["if (copy_from_user(k, kbuf, uptr, len)) return EFAULT;", "if (copy_from_user(k, kbuf, uptr, len) === len) return EFAULT;"],
  "coi trả về là đã chép (0 = lỗi)": ["if (copy_from_user(k, kbuf, uptr, len)) return EFAULT;", "if (!copy_from_user(k, kbuf, uptr, len)) return EFAULT;"],
  "đọc hai lần, dùng n lần hai": ["  const kbuf = k.kmalloc(len);\n", "  const h = k.kmalloc(1);\n  if (copy_from_user(k, h, uptr, 1)) return EFAULT;\n  if (h[0] > len - 1) return EINVAL;\n  const kbuf = k.kmalloc(len);\n"],
  "đọc lại header sau khi chép": ["const n = kbuf[0];                                // đọc từ BẢN CHÉP", "const h = k.kmalloc(1);\n  copy_from_user(k, h, uptr, 1);\n  const n = h[0];"],
  "đọc hai lần, giữ n đầu": ["  const n = kbuf[0];", "  const h = k.kmalloc(1);\n  if (copy_from_user(k, h, uptr, 1)) return EFAULT;\n  const n = h[0];"],
  "chép header rồi chỉ n byte": ["  const kbuf = k.kmalloc(len);\n  if (copy_from_user(k, kbuf, uptr, len)) return EFAULT;   // khác 0 là thiếu\n  const n = kbuf[0];                                // đọc từ BẢN CHÉP\n  if (n > len - 1) return EINVAL;\n", "  const h = k.kmalloc(1);\n  if (copy_from_user(k, h, uptr, 1)) return EFAULT;\n  const n = h[0];\n  if (n > len - 1) return EINVAL;\n  const kbuf = k.kmalloc(n + 1);\n  if (copy_from_user(k, kbuf.subarray(1), uptr + 1, n)) return EFAULT;\n"],
  "không kiểm n": ["  if (n > len - 1) return EINVAL;\n", ""],
  "kiểm n sai một": ["n > len - 1", "n > len"],
  "không chặn len": ["len < 1 || len > 33", "len < 1"],
  "quên xóa trả lời": ["  rep.fill(0);                                      // xóa rác trước khi gán\n", ""],
  "chỉ xóa vài byte đệm": ["rep.fill(0);", "rep.fill(0, 1, 4);"],
  "bỏ qua lỗi copy_to_user": ["if (k.copy_to_user(uret, rep, 8)) return EFAULT;", "k.copy_to_user(uret, rep, 8);"],
  "coi copy_to_user < 0 là lỗi": ["if (k.copy_to_user(uret, rep, 8)) return EFAULT;", "if (k.copy_to_user(uret, rep, 8) < 0) return EFAULT;"],
  "ghi trước khi kiểm n": ["  if (n > len - 1) return EINVAL;\n  k.ghi(kbuf.slice(1, 1 + n));", "  k.ghi(kbuf.slice(1, 1 + n));\n  if (n > len - 1) return EINVAL;"],
};
let fail = 0;
const s = run(sol); console.log("lời giải:", s.length ? "TRƯỢT " + s.join(" | ") : "qua " + TESTS.length); if (s.length) fail++;
const st = run(sec.start); console.log("ban đầu: trượt", st.length + "/" + TESTS.length, st.map(x => x.split(".")[0]).join(",")); if (!st.length) fail++;
for (const [name, [a, b]] of Object.entries(bad)) {
  if (!sol.includes(a)) { console.log("KHÔNG THAY ĐƯỢC:", name); fail++; continue; }
  const r = run(sol.replace(a, b)); console.log(r.length ? "bắt " : "LỌT ", name, r.map(x => x.split(".")[0]).join(",")); if (!r.length) fail++;
}
/* cách viết đúng khác phải được nhận */
const alt = {
  "so tổng và không quay vòng": [okA, "const s = k.add(addr, n); return n <= 0xffff && s >= addr && s <= k.LIMIT;"],
  "header rồi phần thân": ["  const kbuf = k.kmalloc(len);\n  if (copy_from_user(k, kbuf, uptr, len)) return EFAULT;   // khác 0 là thiếu\n  const n = kbuf[0];                                // đọc từ BẢN CHÉP\n  if (n > len - 1) return EINVAL;\n  k.ghi(kbuf.slice(1, 1 + n));",
    "  const h = k.kmalloc(1);\n  if (copy_from_user(k, h, uptr, 1)) return EFAULT;\n  const kbuf = k.kmalloc(len - 1);\n  if (copy_from_user(k, kbuf, uptr + 1, len - 1)) return EFAULT;\n  const n = h[0];\n  if (n > len - 1) return EINVAL;\n  k.ghi(kbuf.slice(0, n));"],
};
for (const [name, [a, b]] of Object.entries(alt)) {
  if (!sol.includes(a)) { console.log("KHÔNG THAY ĐƯỢC:", name); fail++; continue; }
  const r = run(sol.replace(a, b)); console.log(r.length ? "TỪ CHỐI NHẦM " + r.join(" | ") : "nhận", name); if (r.length) fail++;
}
process.exit(fail ? 1 : 0);
