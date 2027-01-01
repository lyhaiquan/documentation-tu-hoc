import fs from "node:fs";
import vm from "node:vm";
const KH = "D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien";
const page = fs.readFileSync(KH + "/bai/9-2-outbox.html", "utf8").replace(/\r\n/g, "\n");
const lib = fs.readFileSync(KH + "/assets/tc-lab.js", "utf8");
const inner = s => s.slice(s.indexOf("{") + 1, s.lastIndexOf("}"));
const harness = inner(lib.slice(lib.indexOf("function HARNESS()"), lib.indexOf("const bodyOf")));
const scripts = [...page.matchAll(/<script>\r?\n([\s\S]*?)<\/script>/g)].map(m => m[1]);

/* ---------- lab ---------- */
let lab;
vm.runInNewContext(scripts[1], { TC: { mountLab: o => (lab = o) } });
const src = harness + "\n" + inner(lab.worker.toString());
const run = code => new Promise((res, rej) => {
  const ctx = { MessageChannel, console, postMessage: d => res(d) };
  vm.createContext(ctx);
  vm.runInContext(src, ctx);
  ctx.onmessage({ data: code }).catch(rej);
});

const S = lab.solution;
const sub = (from, to, base = S) => { if (!base.includes(from)) throw new Error("không thấy đoạn: " + from); return base.replace(from, () => to); };
const PUB = "await broker.publish({ id: r.eventId, orderId: r.orderId, type: r.type });";
const TRY = `      try {
        ${PUB}
      } catch (e) {
        break;                          // dừng lô, vẫn commit các dấu đã đánh
      }
`;
const INS = `    await tx.insertOrder(order);
    await tx.insertOutbox({ orderId: order.id, type: "order.created" });
  });`;
const PLAIN = `{ id: "m" + order.id, orderId: order.id, type: "order.created" }`;

const bad = {
  "gửi trong transaction, trước commit": sub(INS, `    await tx.insertOrder(order);
    await broker.publish(${PLAIN});
  });`),
  "gửi sau commit, không outbox": sub(INS, `    await tx.insertOrder(order);
  });
  await broker.publish(${PLAIN});`),
  "outbox ở transaction riêng (sau)": sub(INS, `    await tx.insertOrder(order);
  });
  await db.transaction(async tx => { await tx.insertOutbox({ orderId: order.id, type: "order.created" }); });`),
  "outbox ở transaction riêng (trước)": sub(INS, `    await tx.insertOutbox({ orderId: order.id, type: "order.created" });
  });
  await db.transaction(async tx => { await tx.insertOrder(order); });`),
  "outbox + gửi thẳng luôn (nuốt lỗi)": sub(INS, INS + `
  try { await broker.publish(${PLAIN}); } catch (e) {}`),
  "đánh dấu trước khi gửi, transaction riêng": sub("async function relay(db, broker) {", `async function relay(db, broker) {
  const rows = await db.transaction(async tx => {
    const rs = await tx.selectOutbox({ where: r => r.sentAt === null, limit: 100, forUpdate: true, skipLocked: true });
    for (const r of rs) await tx.markSent(r.id);
    return rs;
  });
  for (const r of rows) ${PUB}
}
async function unused(db, broker) {`),
  "đánh dấu cả khi gửi lỗi": sub("        break;                          // dừng lô, vẫn commit các dấu đã đánh\n", ""),
  "lỗi thì bỏ qua, gửi tiếp": sub("break;                          // dừng lô", "continue;                       // bỏ qua"),
  "lỗi làm rollback cả dấu đã đánh": sub(TRY, `      ${PUB}\n`),
  "không await publish": sub(PUB, PUB.replace("await ", "")),
  "gửi song song cả lô": sub(S.slice(S.indexOf("    for (const r of rows) {"), S.lastIndexOf("  });\n}")), `    await Promise.all(rows.map(async r => {
      try { ${PUB} } catch (e) { return; }
      await tx.markSent(r.id);
    }));
`),
  "nhả khóa trước khi gửi": sub("async function relay(db, broker) {", `async function relay(db, broker) {
  const rows = await db.transaction(async tx => tx.selectOutbox({ where: r => r.sentAt === null, limit: 100, forUpdate: true, skipLocked: true }));
  for (const r of rows) { ${PUB} await db.transaction(async tx => tx.markSent(r.id)); }
}
async function unused(db, broker) {`),
  "không skipLocked": sub("      skipLocked: true,\n", ""),
  "không forUpdate": sub("      forUpdate: true,\n", ""),
  "không limit": sub("      limit: 100,\n", ""),
  "con trỏ id trong bộ nhớ": "let lastId = 0;\n" + sub("await tx.markSent(r.id);          // chỉ sau khi broker xác nhận", "lastId = r.id;", sub("r => r.sentAt === null,", "r => r.id > lastId,")),
  "con trỏ lưu bền (id lớn nhất đã gửi)": sub("    const rows = await tx.selectOutbox({", `    const all = await tx.selectOutbox({ where: r => r.sentAt !== null });
    const last = all.length ? all[all.length - 1].id : 0;
    const rows = await tx.selectOutbox({`, sub("r => r.sentAt === null,", "r => r.id > last,")),
  "id tin mới mỗi lần gửi": sub("id: r.eventId,", "id: Math.random(),"),
  "id tin theo đơn": sub("id: r.eventId,", "id: r.orderId,"),
  "chỉ đánh dấu tin cuối lô": sub("      await tx.markSent(r.id);          // chỉ sau khi broker xác nhận\n    }", "      last = r;\n    }\n    if (last) await tx.markSent(last.id);", sub("    for (const r of rows) {", "    let last;\n    for (const r of rows) {")),
};
bad["placeOrder nuốt lỗi commit"] = sub(INS, INS + " } catch (e) {}", sub("  await db.transaction(async tx => {\n    await tx.insertOrder", "  try { await db.transaction(async tx => {\n    await tx.insertOrder"));
bad["đánh dấu bằng transaction lồng"] = sub("await tx.markSent(r.id);          // chỉ sau khi broker xác nhận", "await db.transaction(async t2 => t2.markSent(r.id));");
const good = {
  "mỗi dòng một transaction": sub("async function relay(db, broker) {", `async function relay(db, broker) {
  for (let i = 0; i < 100; i++) {
    const more = await db.transaction(async tx => {
      const [r] = await tx.selectOutbox({ where: r => r.sentAt === null, limit: 1, forUpdate: true, skipLocked: true });
      if (!r) return false;
      try { ${PUB} } catch (e) { return false; }
      await tx.markSent(r.id);
      return true;
    });
    if (!more) break;
  }
}
async function unused(db, broker) {`),
  "ném lỗi ra ngoài sau khi commit dấu": sub("async function relay(db, broker) {\n  await", "async function relay(db, broker) {\n  let err;\n  await").replace("        break;  ", "        err = e; break;  ").replace(/    }\n  }\);\n}$/m, "    }\n  });\n  if (err) throw err;\n}"),
};

const t0 = Date.now();
let fail = 0;
const show = async (name, code, wantPass) => {
  const d = await run(code);
  if (d.fatal) { console.log("✕", name, d.fatal); fail++; return; }
  const bads = d.results.map((r, i) => (r.ok ? null : i + 1)).filter(Boolean);
  const good = wantPass ? !bads.length : bads.length > 0;
  if (!good) fail++;
  console.log(good ? "✓" : "✕", name.padEnd(46), "trượt:", bads.join(",") || "không");
  if (wantPass && bads.length) d.results.filter(r => !r.ok).forEach(r => console.log("     ", r.name, "→", r.msg));
  if (name.includes("lồng")) console.log("      thông báo:", d.results.find(r => !r.ok)?.msg);
};
await show("LỜI GIẢI", S, true);
for (const [n, c] of Object.entries(good)) await show("đúng kiểu khác: " + n, c, true);
await show("CODE BAN ĐẦU", lab.start, false);
for (const [n, c] of Object.entries(bad)) await show(n, c, false);
console.log("thời gian", Date.now() - t0, "ms · sai kỳ vọng:", fail);

/* ---------- animation: chạy mọi bước, ước lượng tràn chữ ---------- */
let opt;
vm.runInNewContext(scripts[0], { TC: { stepper: o => (opt = o) } });
const issues = [];
opt.modes.forEach((M, m) => M.steps.forEach((St, i) => {
  const where = M.name + " #" + (i + 1), [W, H] = opt.vb;
  const boxes = [];
  const g = {
    box(x, y, w, h, o = {}) {
      for (const [t, per] of [[o.title, 11.3], [o.sub, 10.7]]) if (t && t.length * per > w - 4) issues.push(`${where}: ô hẹp "${t}" ${w}`);
      if (x < 0 || x + w > W || y + h > H) issues.push(`${where}: ô tràn khung`);
      boxes.push([x, y, w, h]);
    },
    text(x, y, s, o = {}) { const len = s.length * (o.weight >= 700 ? 11.3 : 10.7); const l = o.anchor === "middle" ? x - len / 2 : x; if (l < 0 || l + len > W || y > H) issues.push(`${where}: chữ tràn "${s}"`); },
    line() {}, dot() {},
    arrow(a, b, label) { const len = (label || "").length * 11.3, x = (a[0] + b[0]) / 2; if (x - len / 2 < 0 || x + len / 2 > W) issues.push(`${where}: nhãn tràn ${label}`); if (label && len > Math.abs(b[0] - a[0]) + 20) issues.push(`${where}: nhãn dài hơn mũi tên "${label}" ${Math.round(len)}/${Math.abs(b[0] - a[0])}`); },
  };
  opt.draw(g, St, M, i, m);
}));
console.log("animation:", opt.modes.length, "chế độ,", opt.modes.reduce((s, M) => s + M.steps.length, 0), "bước · vấn đề:", [...new Set(issues)]);
process.exit(fail || issues.length ? 1 : 0);
