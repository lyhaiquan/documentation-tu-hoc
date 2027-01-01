import fs from "node:fs";
import vm from "node:vm";
const KH = "D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien";
const page = fs.readFileSync(KH + "/bai/8-2-vo-hieu-hoa-cache.html", "utf8");
const lib = fs.readFileSync(KH + "/assets/tc-lab.js", "utf8");

// Lấy đúng HARNESS + worker + chuỗi lab từ trang đã dựng
let opt;
const TC = { mountLab: o => (opt = o) };
const labScript = [...page.matchAll(/<script>([\s\S]*?)<\/script>/g)].pop()[1];
vm.runInNewContext(labScript, { TC });
const a = lib.indexOf("function HARNESS()"), b = lib.indexOf("const bodyOf");
const bodyOf = f => { const s = f.toString(); return s.slice(s.indexOf("{") + 1, s.lastIndexOf("}")); };
const HARNESS = lib.slice(a, b).trim();
const src = bodyOf(HARNESS) + "\n" + bodyOf(opt.worker);

function run(code) {
  return new Promise((res, rej) => {
    const ctx = { MessageChannel, console };
    let ports;
    ctx.MessageChannel = function () { const c = new MessageChannel(); ports = c; return c; };
    ctx.postMessage = d => { ports.port1.close(); res(d); };
    vm.createContext(ctx);
    try { vm.runInContext(src, ctx); ctx.onmessage({ data: code }).catch(rej); } catch (e) { rej(e); }
  });
}

const SOL = opt.solution;
const VER = `
const TTL = 3600;
const key = id => "product:" + id;
async function get(id, { cache, db }) {
  const e = await cache.get(key(id));
  if (e && "row" in e) return e.row;
  const row = await db.read(id), v = row ? row.ver : 0;
  await cache.atomic(key(id), c => !c || c.ver < v || (c.ver === v && !("row" in c)) ? { ver: v, row } : undefined, TTL);
  return row;
}
async function update(id, price, { cache, db }) {
  const row = await db.write(id, price);
  await cache.atomic(key(id), c => !c || c.ver < row.ver ? { ver: row.ver, row } : undefined, TTL);
}
async function onChange(ch, { cache }) {
  await cache.atomic(key(ch.id), c => !c || c.ver < ch.ver ? { ver: ch.ver } : undefined, TTL);
}`;
const sub = (s, from, to) => { if (!s.includes(from)) throw new Error("không thấy đoạn: " + from); return s.replace(from, to); };
const FILL = "await cache.atomic(k, cur => cur && cur.lease === token ? { row } : undefined, TTL);";
const TAKE = "entry = await cache.atomic(k, cur => cur ? undefined : { lease: token }, LEASE_TTL);";
const UPD = "await db.write(id, price);              // commit trước\n  await cache.del(key(id));               // xóa cả giá lẫn lease";
const CDCDEL = "await cache.del(key(change.id));";

const good = {
  "lời giải mẫu (lease)": SOL,
  "lời giải phiên bản": VER,
  "lease ghi đè (người sau thắng)": sub(SOL, "cur => cur ? undefined : { lease: token }", "cur => cur && 'row' in cur ? undefined : { lease: token }"),
};
const bad = {
  "code ban đầu": opt.start,
  "xóa trước khi ghi": sub(SOL, UPD, "await cache.del(key(id));\n  await db.write(id, price);"),
  "ghi đè cache khi update": sub(SOL, UPD, "const row = await db.write(id, price);\n  await cache.set(key(id), { row }, TTL);"),
  "update không xóa, chờ CDC": sub(SOL, UPD, "await db.write(id, price);"),
  "không nghe CDC": sub(SOL, CDCDEL, ""),
  "lấy lease sau khi đọc DB": sub(sub(SOL, TAKE, "const early = await db.read(id);\n  " + TAKE), "const row = await db.read(id);", "const row = early;"),
  "đặt không so mã": sub(SOL, "cur && cur.lease === token ?", "cur && cur.lease ?"),
  "kiểm rồi đặt bằng hai lệnh": sub(SOL, FILL, "const c = await cache.get(k);\n    if (c && c.lease === token) await cache.set(k, { row }, TTL);"),
  "đặt thẳng, bỏ qua lease": sub(SOL, FILL, "await cache.set(k, { row }, TTL);"),
  "lease trùng giữa tiến trình": "let n = 0;\n" + sub(SOL, "const token = uid();", "const token = ++n;"),
  "xóa chỉ xóa giá, chừa lease": sub(sub(SOL, "await cache.del(key(id));               // xóa cả giá lẫn lease", "await cache.atomic(key(id), c => c && 'row' in c ? null : undefined);"), CDCDEL, "await cache.atomic(key(change.id), c => c && 'row' in c ? null : undefined);"),
  "lease sống một giờ": sub(SOL, "LEASE_TTL = 10", "LEASE_TTL = 3600"),
  "gia hạn TTL khi hit": sub(SOL, `if (entry && "row" in entry) return entry.row;`, `if (entry && "row" in entry) { await cache.set(k, entry, TTL); return entry.row; }`),
  "không bao giờ cache": sub(SOL, FILL, ""),
  "không cache được kết quả rỗng rồi trả giữ chỗ": sub(SOL, `if (entry && "row" in entry) return entry.row;`, `if (entry) return entry.row || entry;`),
  "CDC đặt giá từ bản tin": sub(SOL, CDCDEL, "await cache.set(key(change.id), { row: change }, TTL);"),
  "phiên bản + DEL khi ghi": sub(sub(VER, "await cache.atomic(key(id), c => !c || c.ver < row.ver ? { ver: row.ver, row } : undefined, TTL);", "await cache.del(key(id));"), "await cache.atomic(key(ch.id), c => !c || c.ver < ch.ver ? { ver: ch.ver } : undefined, TTL);", "await cache.del(key(ch.id));"),
  "phiên bản: mốc chặn luôn dữ liệu cùng số": sub(sub(VER, `|| (c.ver === v && !("row" in c))`, ""), "{ ver: row.ver, row }", "{ ver: row.ver }"),
  "CDC chỉ xóa khi thấy giá cũ hơn": sub(SOL, CDCDEL, "const c = await cache.get(key(change.id)); if (c && c.row && c.row.ver < change.ver) await cache.del(key(change.id));"),
  "không giữ được lease thì trả null": sub(SOL, "const row = await db.read(id);", "if (entry.lease !== token) return null;\n  const row = await db.read(id);"),
  "update chỉ xóa khi cache đang có giá": sub(SOL, "await cache.del(key(id));               // xóa cả giá lẫn lease", "const c = await cache.get(key(id)); if (c && c.row) await cache.del(key(id));"),
  "lease TTL sai đơn vị (ms)": sub(SOL, "LEASE_TTL = 10", "LEASE_TTL = 5000"),
  "update nuốt lỗi: xóa trước commit không await": sub(SOL, UPD, "const w = db.write(id, price);\n  await cache.del(key(id));\n  await w;"),
  "phiên bản: người đọc đặt không so": sub(VER, `c => !c || c.ver < v || (c.ver === v && !("row" in c)) ? { ver: v, row } : undefined`, "c => ({ ver: v, row })"),
  "xóa hai lần có chờ": sub(opt.start, "await db.write(id, price);\n  await cache.del(key(id));", "await cache.del(key(id));\n  await db.write(id, price);\n  await sleep(500);\n  await cache.del(key(id));"),
};

let wrong = 0, t0 = Date.now();
for (const [group, set, wantPass] of [["PHẢI QUA", good, true], ["PHẢI TRƯỢT", bad, false]]) {
  console.log("\n== " + group);
  for (const [name, code] of Object.entries(set)) {
    const t = Date.now(), r = await run(code);
    if (r.fatal) { console.log("FATAL", name, r.fatal); wrong++; continue; }
    const fails = r.results.map((x, i) => x.ok ? null : i + 1).filter(Boolean);
    const okay = wantPass ? !fails.length : fails.length > 0;
    if (!okay) wrong++;
    console.log((okay ? "  đúng " : "  SAI  ") + name + " · trượt [" + fails + "] · " + (Date.now() - t) + " ms");
    if (process.env.V || (wantPass && fails.length)) r.results.forEach(x => console.log("      " + (x.ok ? "✓ " : "✕ ") + x.name + " | " + (x.msg || "") + " " + x.meta));
    if (name === "code ban đầu") r.results.filter(x => !x.ok).slice(0, 3).forEach(x => console.log("      ví dụ: " + x.msg));
    if (name === "lời giải mẫu (lease)") r.results.forEach(x => console.log("      " + x.name + " " + x.meta));
  }
}
console.log("\nsố mục sai:", wrong, "· tổng", Date.now() - t0, "ms");
process.exit(wrong ? 1 : 0);
