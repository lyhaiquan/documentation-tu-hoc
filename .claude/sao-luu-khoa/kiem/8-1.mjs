// Kiểm lab và animation bài 8.1. Chạy: node 8-1.mjs
import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const KH = "D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien";
const SRC = path.join(HERE, "../bai/8-1.txt");
const src = fs.readFileSync(SRC, "utf8").replace(/\r/g, "");
const parts = src.split(/^===(\w+)\n/m);
const S = {}; for (let i = 1; i < parts.length; i += 2) S[parts[i]] = parts[i + 1];
process.on("unhandledRejection", () => {});

const tc = fs.readFileSync(KH + "/assets/tc-lab.js", "utf8").replace(/\r/g, "");
const h = tc.slice(tc.indexOf("function HARNESS()"), tc.indexOf("const bodyOf"));
const body = f => f.slice(f.indexOf("{") + 1, f.lastIndexOf("}"));
const workerSrc = body(h) + "\n" + S.worker;

function run(code) {
  return new Promise(res => {
    let done = false;
    const ctx = vm.createContext({ MessageChannel, BigInt });
    const finish = v => { if (!done) { done = true; clearTimeout(t); res(v); } };
    const t = setTimeout(() => finish({ fatal: "treo quá 5 giây" }), 5000);
    ctx.postMessage = finish;
    vm.runInContext(workerSrc, ctx);
    ctx.onmessage({ data: code });
  });
}
const sol = S.sol, sub = (a, b) => { if (!sol.includes(a)) throw new Error("không thấy đoạn: " + a); return sol.replace(a, () => b); };
const SET = "cap(cache.set(id, value, value === null ? emptyTtlMs : ttlMs)).catch(() => {});";
const bad = {
  "if (hit)": sub("if (hit !== undefined) return hit;", "if (hit) return hit;"),
  "coi null là miss": sub("if (hit !== undefined) return hit;", "if (hit != null) return hit;"),
  "không cache kết quả rỗng": sub(SET, "if (value !== null) " + SET),
  "rỗng dùng TTL dài": sub("value === null ? emptyTtlMs : ttlMs", "ttlMs"),
  "xóa cache trước khi ghi database": sub("await db.write(id, value);                  // database trước", "try { await cap(cache.del(id)); } catch (e) {}\n      await db.write(id, value); return;"),
  "update set thẳng vào cache": sub("try { await cap(cache.del(id)); }", "try { await cap(cache.set(id, value, ttlMs)); }"),
  "không timeout": sub("const hit = await cap(cache.get(id));", "const hit = await cache.get(id);"),
  "del lỗi làm update lỗi": sub("catch (e) { /* đã ghi xong; bản cũ sống tối đa hết TTL (bài 8.2) */ }", "catch (e) { throw e; }"),
  "nuốt lỗi ghi database": sub("await db.write(id, value);                  // database trước", "try { await db.write(id, value); } catch (e) {}"),
  "await cache.set (có timeout)": sub(SET, "try { await " + SET.replace(".catch(() => {});", "; } catch (e) {}")),
  "lỗi database thành rỗng": sub("try { value = await db.read(id); }          // lỗi database thì ném ra, không cache\n      finally", "try { value = await db.read(id); }\n      catch (e) { value = null; }\n      finally"),
  "không giới hạn database": sub("if (inDb >= maxDb)", "if (false)"),
  "quên trả chỗ khi lỗi": sub("try { value = await db.read(id); }          // lỗi database thì ném ra, không cache\n      finally { inDb--; }", "value = await db.read(id); inDb--;"),
  "giới hạn cả hit": sub("async get(id) {", "async get(id) {\n      if (inDb >= maxDb) throw new Error(\"x\"); inDb++; try { return await this.inner(id); } finally { inDb--; }\n    },\n    async inner(id) {").replace("if (inDb >= maxDb) throw new Error(\"quá tải: từ chối ngay\");\n      inDb++;", "").replace("finally { inDb--; }\n\n      // không", "finally {}\n\n      // không"),
  "set ghi thẳng database": sub("await cache.putDirty(id, value);            // trả lời ngay, không đợi database", "await cache.putDirty(id, value); await db.writeMany([{ id, value }]);"),
  "xả từng dòng": sub("await db.writeMany(dirty.map(({ id, value }) => ({ id, value })));", "for (const { id, value } of dirty) await db.writeMany([{ id, value }]);"),
  "đánh dấu sạch trước khi ghi": sub("await db.writeMany(dirty.map(({ id, value }) => ({ id, value })));   // ném lỗi: vẫn còn dirty\n    for (const d of dirty) await cache.ackDirty(d.id, d.version);        // ghi xong mới đánh dấu sạch", "for (const d of dirty) await cache.ackDirty(d.id, d.version);\n    await db.writeMany(dirty.map(({ id, value }) => ({ id, value })));"),
  "lấy version sau khi ghi": sub("for (const d of dirty) await cache.ackDirty(d.id, d.version);", "for (const d of await cache.listDirty()) await cache.ackDirty(d.id, d.version);"),
  "không nối hàng các lượt xả": sub("const run = chain.then(flushOnce);", "const run = flushOnce();"),
  "lượt sau dùng ké lượt đang chạy": sub("const run = chain.then(flushOnce);\n      chain = run.catch(() => {});                // một lượt lỗi không làm kẹt lượt sau\n      return run;", "if (!this.busy) this.busy = flushOnce().finally(() => { this.busy = null; });\n      return this.busy;"),
  "một lần lỗi kẹt mãi": sub("chain = run.catch(() => {});", "chain = run;"),
  "nuốt lỗi flush": sub("return run;", "return run.catch(() => {});"),
  "set nuốt lỗi cache": sub("await cache.putDirty(id, value);            // trả lời ngay, không đợi database", "try { await cache.putDirty(id, value); } catch (e) {}"),
  "dirty giữ trong RAM tiến trình": sub("let chain = Promise.resolve();", "let chain = Promise.resolve(); const mem = new Map();").replace("const dirty = await cache.listDirty();\n    if (!dirty.length) return;", "const dirty = [...mem].map(([id, value]) => ({ id, value }));\n    if (!dirty.length) return;").replace("for (const d of dirty) await cache.ackDirty(d.id, d.version);", "for (const d of dirty) if (mem.get(d.id) === d.value) mem.delete(d.id);").replace("await cache.putDirty(id, value);            // trả lời ngay, không đợi database", "mem.set(id, value);"),
  "RAM lai: ghi cả hai, xả từ RAM": sub("let chain = Promise.resolve();", "let chain = Promise.resolve(); const mem = new Map();").replace("const dirty = await cache.listDirty();\n    if (!dirty.length) return;", "const dirty = [...mem].map(([id, d]) => ({ id, value: d.value, version: d.version }));\n    if (!dirty.length) return;").replace("for (const d of dirty) await cache.ackDirty(d.id, d.version);", "for (const d of dirty) { if (mem.get(d.id).version === d.version) mem.delete(d.id); await cache.ackDirty(d.id, d.version); }").replace("await cache.putDirty(id, value);            // trả lời ngay, không đợi database", "const version = await cache.putDirty(id, value); mem.set(id, { value, version });"),
};

let fail = 0;
const show = async (name, code, wantPass) => {
  const out = await run(code);
  if (out.fatal) { console.log((wantPass ? "SAI " : "ok  ") + name + ": " + out.fatal); if (wantPass) fail++; return; }
  const red = out.results.filter(r => !r.ok);
  const good = wantPass ? red.length === 0 : red.length > 0;
  if (!good) fail++;
  console.log((good ? "ok  " : "SAI ") + name + ": qua " + (out.results.length - red.length) + "/" + out.results.length + (red.length ? " · trượt: " + red.map(r => r.name).join("; ") : ""));
  if (wantPass) red.forEach(r => console.log("     ", r.name, "|", r.msg));
};
await show("LỜI GIẢI", sol, true);
await show("code ban đầu", S.start, false);
for (const [n, c] of Object.entries(bad)) await show(n, c, false);
/* ---------- animation: g giả, ước lượng chữ ở khung hẹp ---------- */
const built = fs.readFileSync(KH + "/bai/8-1-cac-mau-cache.html", "utf8");
const script = built.split("<script>")[1].split("</script>")[0];
let opt; vm.runInNewContext(script, { TC: { stepper: o => (opt = o) }, window: {} });
const [W, H] = opt.vb, width = (s, mono, bold) => s.length * (mono ? 11.7 : bold ? 11.3 : 10.7);
const issues = [];
opt.modes.forEach((M, mi) => M.steps.forEach((st, i) => {
  const boxes = [], texts = [], where = `${M.name} b${i + 1}`;
  const g = {
    box(x, y, w, h, o = {}) {
      if (o.title) boxes.push([x, y, w, h, o.title]);
      for (const [t, bold] of [[o.title, true], [o.sub, false]]) if (t && width(t, o.mono, bold) > w - 4) issues.push(`${where}: "${t}" rộng quá ô ${w}`);
      if (o.title && o.sub && h < 56) issues.push(`${where}: ô hai dòng thấp ${o.title}`);
    },
    text(x, y, s, o = {}) {
      const w = width(s, o.mono, o.weight >= 600), a = o.anchor === "middle" ? x - w / 2 : o.anchor === "end" ? x - w : x;
      if (a < 0 || a + w > W || y > H - 2) issues.push(`${where}: chữ tràn khung "${s}"`);
      texts.push([a, y - 15, w, 19, s]);
    },
    arrow(a, b, label) {
      if (!label) return;
      const w = width(label, false, true), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 - 10;
      if (w > Math.abs(b[0] - a[0]) - 8) issues.push(`${where}: nhãn dài hơn mũi tên "${label}"`);
      texts.push([mx - w / 2, my - 15, w, 19, label]);
    },
    line() {}, dot() {}, c: n => n,
  };
  opt.draw(g, st, M, i, mi);
  const hit = (p, q) => p[0] < q[0] + q[2] && q[0] < p[0] + p[2] && p[1] < q[1] + q[3] && q[1] < p[1] + p[3];
  boxes.forEach((p, k) => boxes.slice(k + 1).forEach(q => hit(p, q) && issues.push(`${where}: ô đè ô ${p[4]} / ${q[4]}`)));
  texts.forEach((p, k) => {
    texts.slice(k + 1).forEach(q => hit(p, q) && issues.push(`${where}: chữ đè chữ "${p[4]}" / "${q[4]}"`));
    boxes.forEach(b => hit(p, b) && issues.push(`${where}: chữ đè ô "${p[4]}" / ${b[4]}`));
  });
}));
console.log("animation:", opt.modes.map(m => m.name + " " + m.steps.length).join(", "));
console.log(issues.length ? issues.join("\n") : "animation: không có lỗi bố cục theo ước lượng");
console.log("sai:", fail);
process.exit(fail || issues.length ? 1 : 0);
