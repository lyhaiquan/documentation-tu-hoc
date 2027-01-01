import { readFileSync } from "node:fs";
const src = readFileSync("D:/Temp/claude/s/808512082245/scratchpad/bai/6-8.txt", "utf8").replace(/\r\n/g, "\n");
const parts = src.split(/^===(\w+)\n/m), X = {};
for (let i = 1; i < parts.length; i += 2) X[parts[i]] = parts[i + 1];

const ok = (c, m) => { if (!c) throw { fail: m }; };
function load(code, names, env = {}) {
  const k = Object.keys(env);
  return new Function(...k, '"use strict";\n' + code + "\n;return {" + names.map(n => `${n}: typeof ${n}==="function"?${n}:null`).join(",") + "};")(...k.map(x => env[x]));
}
const { makeEnv, TESTS } = new Function("load", "ok", X.worker + "\nreturn { makeEnv, TESTS };")(load, ok);
function run(code) {
  return TESTS.map(T => { try { T.run(makeEnv(code)); return null; } catch (x) { return T.name + " :: " + (x.fail || x.message); } }).filter(Boolean);
}
const sol = X.sol;
const sub = (...pairs) => pairs.reduce((c, [a, b]) => { if (!c.includes(a)) throw new Error("không thấy đoạn: " + a); return c.replace(a, b); }, sol);
const BAD = {
  "get bỏ qua tombstone rồi tìm tiếp": sub(["if (v !== undefined) return live(v);", "if (v !== undefined && v !== TOMB) return v;"]),
  "nén: bản cũ thắng": sub(["merged.set(k, v);", "{ merged.delete(k); merged.set(k, v); }"], ["let i = start + count - 1; i >= start; i--", "let i = start; i < start + count; i++"]),
  "luôn bỏ tombstone": sub(["!(reachesOldest && v === TOMB)", "v !== TOMB"]),
  "không bao giờ bỏ tombstone": sub(["!(reachesOldest && v === TOMB)", "true"]),
  "kiểm giá trị bằng truthiness": sub(["if (v !== undefined) return live(v);", "if (v) return live(v);"]),
  "file nén đặt lên mới nhất": sub(["disk.replace(start, count, out);", "disk.replace(start, count, []); if (out.length) disk.write(out);"]),
  "del chỉ xóa trong memtable": sub(["del: key => write(key, TOMB)", "del: key => { mem.delete(key); }"]),
  "flush không sắp": sub(["disk.write([...mem].sort(byKey));", "disk.write([...mem]);"]),
  "dừng ở bloom báo nhầm": sub(["if (v !== undefined) return live(v);", "return live(v);"]),
  "không dùng bloom": sub(["if (!t.mayContain(key)) continue;", ""]),
  "bỏ WAL trước khi ghi file": sub(["disk.write([...mem].sort(byKey));           // file bền trước…\n    disk.clearLog();", "disk.clearLog();\n    disk.write([...mem].sort(byKey));"]),
  "không phát lại WAL": sub(["new Map(disk.readLog())", "new Map()"]),
  "memtable trước, WAL sau": sub(["disk.log(key, value);                       // WAL trước, memtable sau\n    mem.set(key, value);", "mem.set(key, value);\n    disk.log(key, value);"]),
  "điều kiện bỏ: start === 0": sub(["const reachesOldest = start + count === tables.length;", "const reachesOldest = start === 0;"]),
  "bỏ tombstone khi nén >1 file": sub(["const reachesOldest = start + count === tables.length;", "const reachesOldest = count > 1;"]),
  "phát lại WAL bỏ qua lệnh xóa": sub(["new Map(disk.readLog())", "new Map(disk.readLog().filter(([, v]) => v !== TOMB))"]),
  "đếm số lệnh thay vì số khóa": sub(["const mem = new Map(disk.readLog());", "let ops = 0; const mem = new Map(disk.readLog());"], ["if (mem.size >= memLimit) flush();", "if (++ops % memLimit === 0) flush();"]),
  "bỏ tombstone ngay lúc flush": sub(["disk.write([...mem].sort(byKey));", "const es = [...mem].filter(e => e[1] !== TOMB).sort(byKey); if (es.length) disk.write(es);"]),
  "put đọc trước khi ghi": sub(["disk.log(key, value);", "for (const t of disk.tables()) if (t.mayContain(key)) t.get(key);\n    disk.log(key, value);"]),
  "nuốt lỗi WAL": sub(["disk.log(key, value);", "try { disk.log(key, value); } catch (e) { return; }"]),
  "?? thay cho kiểm undefined, get memtable dùng ||": sub(["if (mem.has(key)) return live(mem.get(key));", "if (mem.get(key)) return live(mem.get(key));"]),
};
let bad = 0;
/* các cách làm đúng khác: phải qua hết */
const VALID = {
  "bỏ tombstone theo từng khóa (bloom các file cũ hơn)": sub(["!(reachesOldest && v === TOMB)", "!(v === TOMB && !tables.slice(start + count).some(t => t.mayContain(k)))"], ["filter(([, v]) =>", "filter(([k, v]) =>"]),
  "bỏ tombstone theo từng khóa (đọc các file cũ hơn)": sub(["!(reachesOldest && v === TOMB)", "!(v === TOMB && !tables.slice(start + count).some(t => t.mayContain(k) && ![undefined, TOMB].includes(t.get(k))))"], ["filter(([, v]) =>", "filter(([k, v]) =>"]),
};
for (const [n, c] of Object.entries(VALID)) { const r = run(c); console.log("cách đúng khác:", n, r.length ? r : `qua ${TESTS.length}/${TESTS.length}`); if (r.length) bad++; }
const s = run(sol); console.log("lời giải:", s.length ? s : `qua ${TESTS.length}/${TESTS.length}`); if (s.length) bad++;
const st = run(X.start); console.log("code ban đầu: trượt", st.length); if (!st.length) bad++;
for (const [n, c] of Object.entries(BAD)) { const r = run(c); console.log(r.length ? "  bắt được" : "  LỌT     ", n, "·", r.length, "·", (r[0] || "").slice(0, 110)); if (!r.length) bad++; }

/* animation: stub TC.stepper, vẽ mọi bước, ước lượng bề rộng chữ ở khung hẹp */
let opt;
new Function("TC", "const T = (t, c) => [t, c];\n" + X.anim)({ stepper: o => (opt = o) });
const issues = [];
for (const m of opt.modes) m.steps.forEach((S, i) => {
  const at = `${m.name} bước ${i + 1}`;
  const fit = (t, max, per, what) => { if (t && String(t).length * per > max) issues.push(`${at}: ${what} dài "${t}" (${String(t).length})`); };
  const inside = (...p) => { if (p.some(([x, y]) => x < 0 || x > 900 || y < 0 || y > 440)) issues.push(at + ": đường ngoài khung"); };
  opt.draw({
    arrow: (a, b) => inside(a, b), line: (a, b) => inside(a, b),
    text: (x, y, t, o = {}) => { fit(t, o.anchor === "middle" ? 896 : 900 - x, 11.3, "text"); if (y < 0 || y > 440) issues.push(at + ": text ngoài khung"); },
    box: (x, y, w, h, o) => { if (x + w > 900 || y + h > 440) issues.push(at + ": ô ngoài khung"); if (o.title && o.sub && h < 56) issues.push(at + ": ô thấp"); fit(o.title, w - 4, o.mono ? 11.7 : 11.3, "title"); fit(o.sub, w - 4, 10.7, "sub"); },
  }, S, m, i, opt.modes.indexOf(m));
  if (!S.n) issues.push(at + ": thiếu n");
});
console.log("animation:", opt.modes.length, "chế độ,", opt.modes.reduce((a, m) => a + m.steps.length, 0), "bước;", issues.length ? issues : "không tràn");

/* cú pháp các script trong trang đã dựng */
const page = "D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien/bai/6-8-lsm-tree.html";
const scripts = [...readFileSync(page, "utf8").matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x => x[1]);
for (const c of scripts) new Function(c);
console.log("cú pháp trang:", scripts.length, "script ổn");
let L; new Function("TC", scripts[1])({ mountLab: o => (L = o) });
if (L.solution.trim() !== sol.trim() || L.ntests !== TESTS.length) { console.log("LỆCH lời giải hoặc số bài kiểm trong trang"); bad++; }
process.exit(bad || issues.length ? 1 : 0);
