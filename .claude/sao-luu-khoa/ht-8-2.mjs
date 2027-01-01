import fs from "node:fs";
const S = "D:/Temp/claude/s/808512082245/scratchpad";
const rd = f => fs.readFileSync(S + "/thu-ht-8-2/" + f, "utf8").replace(/\r/g, "");
const src = fs.existsSync(S + "/bai/ht-8-2.txt") && !process.env.RAW ? fs.readFileSync(S + "/bai/ht-8-2.txt", "utf8").replace(/\r/g, "") : null;
const sec = src ? Object.fromEntries(src.split(/^===(\w+)\n/m).slice(1).reduce((a, v, i, l) => (i % 2 ? a : [...a, [v, l[i + 1]]]), []))
  : { sol: rd("sol.js"), start: rd("start.js"), worker: rd("worker.js") };
const ok = (c, m) => { if (!c) throw { fail: m }; };
const load = (code, names, envVars = {}) => { const k = Object.keys(envVars); return new Function(...k, '"use strict";\n' + code + "\n;return {" + names.map(n => n + ": typeof " + n + ' === "function" ? ' + n + " : null").join(",") + "};")(...k.map(x => envVars[x])); };
const sleep = () => new Promise(r => setImmediate(r));
const { makeEnv, TESTS } = new Function("ok", "load", "sleep", sec.worker + "\nreturn { makeEnv, TESTS };")(ok, load, sleep);
const one = async (t, code) => {
  let timer;
  try {
    await Promise.race([Promise.resolve().then(() => t.run(makeEnv(code))), new Promise((_, j) => (timer = setTimeout(() => j({ fail: "treo" }), 3000)))]);
    return null;
  } catch (x) { return x.fail || x.message; } finally { clearTimeout(timer); }
};
const run = async code => { const out = []; for (let i = 0; i < TESTS.length; i++) { const m = await one(TESTS[i], code); if (m) out.push({ i: i + 1, m: i + 1 + ". " + TESTS[i].name + " — " + m }); } return out; };
const sol = sec.sol;
const bad = {
  "open: không nhớ i_cdev": ["  inode.i_cdev = p;                          // lần sau khỏi tra\n", "  if (!inode.i_cdev) inode.i_cdev = null;\n"],
  "open: luôn tra cdev_map": ["inode.i_cdev || k.cdev_map.get(inode.i_rdev)", "k.cdev_map.get(inode.i_rdev)"],
  "open: chỉ giữ module của fops": ["if (!try_module_get(p.owner)) return -ENXIO;\n  if (!try_module_get(p.ops.owner)) { module_put(p.owner); return -ENXIO; }", "if (!try_module_get(p.ops.owner)) return -ENXIO;\n  if (!try_module_get(p.ops.owner)) return -ENXIO;"],
  "open: không trả cdev khi fops hỏng": ["{ module_put(p.owner); return -ENXIO; }", "return -ENXIO;"],
  "open: ops.open lỗi mà giữ refcount": ["if (ret) { module_put(p.ops.owner); module_put(p.owner); }", ""],
  "fput: release ở mỗi close": ["if (--file.f_count > 0) return;", "file.f_count--;"],
  "fput: quên trả module của cdev": ["  module_put(file.inode.i_cdev.owner);\n", ""],
  "write: chép thiếu vẫn chạy lệnh": ["if (left) return -EFAULT;", "if (left === count) return -EFAULT;"],
  "write: cắt lệnh quá dài thay vì từ chối": ["if (val.length > VAL_MAX) return -EMSGSIZE;", "val = val.slice(0, VAL_MAX);"],
  "write: giới hạn lệch một (key)": ["key.length >= KEY_MAX", "key.length > KEY_MAX"],
  "write: giới hạn lệch một (giá trị)": ["val.length > VAL_MAX", "val.length >= VAL_MAX"],
  "write: chép trước, kiểm độ dài sau": ["  if (count > CMD_MAX) return -EMSGSIZE;\n  const [cmd, left] = copy_from_user(ubuf, count);\n  if (left) return -EFAULT;", "  const [cmd, left] = copy_from_user(ubuf, count);\n  if (left) return -EFAULT;\n  if (count > CMD_MAX) return -EMSGSIZE;"],
  "write: kho đầy chặn cả sửa key cũ": ["!kv.map.has(key) && kv.map.size >= kv.max", "kv.map.size >= kv.max"],
  "write: cắt giá trị ở dấu cách": ['if (sp >= 0) { val = key.slice(sp + 1); key = key.slice(0, sp); }', 'if (sp >= 0) { val = key.split(" ")[1]; key = key.slice(0, sp); }'],
  "write: GET không đưa ppos về 0": ["  ppos.v = 0;\n", ""],
  "write: GET giữ bản chụp cũ khi cùng key": ["fd.key = key;\n  fd.snap = null;", "if (fd.key !== key) fd.snap = null;\n  fd.key = key;"],
  "write: SET không đánh thức": ["kv.gen++;\n    wake_up(kv.wq);", "kv.gen++;"],
  "write: GET không đánh thức": ["wake_up(kv.wq);                            // fd", "// fd"],
  "write: SET quên tăng gen": ["    kv.gen++;\n", ""],
  "write: tăng ppos theo count": ["  return count;\n}\n// ── 3", "  ppos.v += count;\n  return count;\n}\n// ── 3"],
  "read: trạng thái chung cho mọi fd": ["const fd = file.private_data;\n  for", "const fd = (kv.chung ||= file.private_data);\n  for"],
  "read: không chụp, đọc thẳng kho": ["if (fd.snap !== null) break;\n    if (kv.map.has(fd.key))", "if (kv.map.has(fd.key))"],
  "read: không kiểm lại sau khi dậy": ["return -ERESTARTSYS;\n  }", "return -ERESTARTSYS;\n    fd.snap = kv.map.get(fd.key) ?? \"\"; break;\n  }"],
  "read: trả -EINTR": ["return -ERESTARTSYS;", "return -EINTR;"],
  "read: bỏ qua giá trị trả về của wait": ["if (await wait_event_interruptible(kv.wq, () => kv.gen !== gen)) return -ERESTARTSYS;", "await wait_event_interruptible(kv.wq, () => kv.gen !== gen);"],
  "read: bỏ qua O_NONBLOCK": ["if (file.f_flags & O_NONBLOCK) return -EAGAIN;\n", ""],
  "read: O_NONBLOCK xét trước khi xét key": ["if (fd.key === null) return -EINVAL;", "if (file.f_flags & O_NONBLOCK && !kv.map.has(fd.key)) return -EAGAIN;\n    if (fd.key === null) return -EINVAL;"],
  "read: ppos tăng theo số xin": ["ppos.v += n - left;", "ppos.v += count;"],
  "read: ppos tăng cả phần chưa chép": ["ppos.v += n - left;", "ppos.v += n;"],
  "read: chép thiếu trả đủ n": ["return n - left;\n}", "return n;\n}"],
  "read: chép thiếu trả EFAULT": ["if (n && left === n) return -EFAULT;", "if (left) return -EFAULT;"],
  "read: hết giá trị trả EFAULT": ["if (n && left === n) return -EFAULT;", "if (left === n) return -EFAULT;"],
  "read: không nhìn ppos khi cắt": ["fd.snap.slice(ppos.v, ppos.v + n)", "fd.snap.slice(0, n)"],
  "poll: quên poll_wait": ["  poll_wait(file, kv.wq, wait);              // đăng ký trước, kiểm sau\n", ""],
  "poll: chỉ đăng ký khi chưa đọc được": ["  poll_wait(file, kv.wq, wait);              // đăng ký trước, kiểm sau\n  const fd = file.private_data;\n", "  const fd = file.private_data;\n  if (!(fd.key === null || fd.snap !== null || kv.map.has(fd.key))) poll_wait(file, kv.wq, wait);\n"],
  "poll: hết giá trị thì báo không đọc được": ["fd.snap !== null || kv.map.has(fd.key)", "(fd.snap !== null ? (file.ppos?.v ?? 0) < fd.snap.length : kv.map.has(fd.key))"],
  "poll: chỉ nhìn kho, quên bản chụp": ["fd.snap !== null || kv.map.has(fd.key)", "kv.map.has(fd.key)"],
  "poll: chưa GET thì không đọc được": ["fd.key === null || fd.snap !== null", "fd.snap !== null"],
};
let fail = 0, t0 = Date.now();
const s = await run(sol); console.log("lời giải:", s.length ? "TRƯỢT " + s.map(x => x.m).join(" | ") : "qua " + TESTS.length, Date.now() - t0 + " ms"); if (s.length) fail++;
const st = await run(sec.start); console.log("ban đầu: trượt", st.length + "/" + TESTS.length); if (!st.length) fail++;
for (const [name, [a, b]] of Object.entries(bad)) {
  const code = sol.replace(a, () => b);
  if (code === sol) { console.log("KHÔNG THAY ĐƯỢC:", name); fail++; continue; }
  const r = await run(code); console.log(r.length ? "bắt " : "LỌT ", name, r.map(x => x.i).join(",")); if (!r.length) fail++;
}
if (process.env.XEM) { const [a, b] = bad[process.env.XEM]; (await run(sol.replace(a, () => b))).forEach(x => console.log(x.m)); }
console.log(Object.keys(bad).length, "bản sai;", fail ? "CÓ LỖI " + fail : "đạt");
process.exit(fail ? 1 : 0);
