import fs from "fs";
const src = fs.readFileSync("D:/Temp/claude/s/808512082245/scratchpad/bai/14-3.txt", "utf8");
const part = n => src.split(new RegExp("^===" + n + "\\n", "m"))[1].split(/^===/m)[0];
const [start, sol, worker] = ["start", "sol", "worker"].map(part);
const load = (code, names) => new Function('"use strict";\n' + code + "\n;return {" + names.map(n => n + ":" + n).join(",") + "};")();
const ok = (c, m) => { if (!c) throw new Error(m); };
const { makeEnv, TESTS } = new Function("load", "ok", worker + "\nreturn { makeEnv, TESTS };")(load, ok);
const run = code => TESTS.flatMap((T, i) => { try { T.run(makeEnv(code)); return []; } catch (e) { return [i + 1]; } });
const sub = (a, b) => { if (!sol.includes(a)) throw new Error("không thấy: " + a); return sol.replace(a, b); };
const bad = {
  "không so version": sub("if (!cur || ev.ver > cur.ver)", "if (true)"),
  "một version chung cho mọi đối tượng": sub("const cur = map.get(key);\n  if (!cur || ev.ver > cur.ver) map.set(key, ev);", "if (ev.ver >= (map.max || 0)) { map.max = ev.ver; map.set(key, ev); }"),
  "vứt trạng thái khi đơn chưa tới": sub("keepNewest(db.shipments", "if (db.orders.has(ev.orderId)) keepNewest(db.shipments"),
  "xóa không nhớ": sub("!db.erased.has(ev.customerId) && ", ""),
  "xóa giả, chỉ ẩn lúc đọc": sub("if (order.customerId === ev.customerId) db.orders.delete(id);", "if (false) id;").replace(".filter(o => o.customerId === customerId)", ".filter(o => o.customerId === customerId && !db.erased.has(customerId))"),
  "cắt trang trước khi lọc": sub(".filter(r => !status || r.status === status)       // lọc trước\n    .slice(0, limit);", ".slice(0, limit).filter(r => !status || r.status === status);"),
  "sắp theo orderId": sub("b.at - a.at || b.orderId - a.orderId", "b.orderId - a.orderId"),
  "không phá hòa": sub("b.at - a.at || b.orderId - a.orderId", "b.at - a.at"),
  "tên lấy theo catalog": sub("name: o.name,", "name: db.images.get(o.productId)?.name ?? o.name,"),
  "inner join: ẩn đơn chưa có trạng thái": sub(".filter(r => !status || r.status === status)", ".filter(r => r.status && (!status || r.status === status))"),
  "rebuild bỏ danh sách đã xóa": sub('for (const customerId of snapshot.erased) apply(db, { type: "customer_erased", customerId });', ""),
  "rebuild: snapshot ghi đè sau sự kiện, không version": sub("[...snapshot.orders, ...snapshot.shipments, ...snapshot.products, ...events]", "[...snapshot.orders, ...events]") ,
  "rebuild: nạp thẳng snapshot đè lên sau": sub("return db;\n}", "for (const s of snapshot.shipments) db.shipments.set(s.orderId, s);\n  return db;\n}"),
  "khử trùng theo loại+id, quên version": sub("if (!cur || ev.ver > cur.ver)", "if (!cur)"),
  "so version bằng chuỗi >=, đến sau thắng khi ver bằng": sub("ev.ver > cur.ver", "ev.ver <= cur.ver"),
};
const s = run(sol); console.log("lời giải trượt:", s.join(",") || "không");
console.log("code ban đầu trượt:", run(start).join(","));
let fail = s.length || !run(start).length;
for (const [n, c] of Object.entries(bad)) { const r = run(c); console.log(n, "→", r.join(",") || "QUA HẾT (lọt)"); if (!r.length) fail = 1; }
console.log(TESTS.length, "bài;", fail ? "CHƯA ĐẠT" : "ĐẠT");
