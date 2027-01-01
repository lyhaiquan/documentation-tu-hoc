import fs from "node:fs";
const S = "D:/Temp/claude/s/808512082245/scratchpad";
const src = fs.readFileSync(S + "/bai/ht-6-6.txt", "utf8").replace(/\r/g, "");
const sec = Object.fromEntries(src.split(/^===(\w+)\n/m).slice(1).reduce((a, v, i, l) => (i % 2 ? a : [...a, [v, l[i + 1]]]), []));
const ok = (c, m) => { if (!c) throw { fail: m }; };
const load = (code, names) => new Function('"use strict";\n' + code + "\n;return {" + names.map(n => n + ": typeof " + n + ' === "function" ? ' + n + " : null").join(",") + "};")();
const { makeEnv, TESTS } = new Function("ok", "load", sec.worker + "\nreturn { makeEnv, TESTS };")(ok, load);
const run = code => TESTS.flatMap((t, i) => { try { t.run(makeEnv(code)); return []; } catch (x) { return [[i + 1, t.name, x.fail || x.message]]; } });
const sol = sec.sol;
const bad = {
  "tach không tách": ["const ra = [];\n", "return [bio];\n  const ra = [];\n"],
  "tach bỏ phần dư": ["if (n) dong();\n  return ra;", "return ra;"],
  "tach quên giới hạn đoạn": [" || vec.length === gh.segs", ""],
  "tach không cắt trong đoạn": ["const lay = Math.min(doan, gh.sectors - n);", "if (n + doan > gh.sectors && n) dong();\n      const lay = Math.min(doan, gh.sectors);"],
  "tach đoạn dài hơn trần còn lại": ["Math.min(doan, gh.sectors - n)", "Math.min(doan, gh.sectors)"],
  "tach quên dời sector": ["sector += n; ", ""],
  "tach mất cờ fua": ["ra.push({ op: bio.op, sector, vec, fua: !!bio.fua });", "ra.push({ op: bio.op, sector, vec, fua: false });"],
  "gop quét cả plug": ["const rq = plug[plug.length - 1];", "const rq = plug.find(x => x.sector + x.n === bio.sector || bio.sector + n === x.sector) || plug[plug.length - 1];"],
  "gop không xét chiều": ["rq.op === bio.op && ", ""],
  "gop không xét fua của rq": ["!rq.fua && ", ""],
  "gop không xét fua của bio": ["!bio.fua && ", ""],
  "gop trần dùng <": ["rq.n + n <= gh.sectors", "rq.n + n < gh.sectors"],
  "gop quên trần sector": ["rq.n + n <= gh.sectors && ", ""],
  "gop quên trần đoạn": [" && rq.segs + segs <= gh.segs", ""],
  "gop không front merge": ["if (bio.sector + n === rq.sector) {", "if (false) {"],
  "gop front quên đổi sector": ["rq.sector = bio.sector; ", ""],
  "gop front push cuối": ["rq.bios.unshift(bio)", "rq.bios.push(bio)"],
  "gop gộp khi chồng": ["if (rq.sector + rq.n === bio.sector) {", "if (bio.sector >= rq.sector && bio.sector <= rq.sector + rq.n) {"],
  "gop quên cộng đoạn": ["rq.bios.push(bio); rq.n += n; rq.segs += segs;", "rq.bios.push(bio); rq.n += n;"],
  "them không xếp": ["h.splice(i < 0 ? h.length : i, 0, rq);", "h.push(rq);"],
  "them hạn chung": ["now + s.cfg.expire[rq.op]", "now + s.cfg.expire.r"],
  "hạn không cộng now": ["rq.han = now + s.cfg.expire[rq.op];", "rq.han = s.cfg.expire[rq.op];"],
  "không fifo_batch": [" || s.batch >= s.cfg.fifo_batch", ""],
  "batch lệch một": ["s.batch >= s.cfg.fifo_batch", "s.batch > s.cfg.fifo_batch"],
  "quên đặt lại batch": ["s.batch = 0;\n  }", "\n  }"],
  "quên reset starved": ["d = \"w\"; s.starved = 0;", "d = \"w\";"],
  "đếm starved cả khi không có ghi": ["!(ghi && s.starved++ >= s.cfg.writes_starved)", "!(s.starved++ >= s.cfg.writes_starved && ghi)"],
  "starved dùng >": ["s.starved++ >= s.cfg.writes_starved", "s.starved++ > s.cfg.writes_starved"],
  "đọc luôn thắng": ["!(ghi && s.starved++ >= s.cfg.writes_starved)", "true"],
  "hết sector thì về nhỏ nhất": ["if (cu.han <= now || !rq) rq = cu;", "if (cu.han <= now) rq = cu; else if (!rq) rq = s.sort[d][0];"],
  "quá hạn cắt ngang lô": ["if (!rq || s.batch >= s.cfg.fifo_batch) {", "if (!rq || s.batch >= s.cfg.fifo_batch || s.fifo[d][0].han <= now) {"],
  "bỏ qua hạn": ["cu.han <= now || ", ""],
  "hạn dùng <": ["cu.han <= now", "cu.han < now"],
  "quá hạn thì lấy sector nhỏ nhất": ["if (cu.han <= now || !rq) rq = cu;", "if (cu.han <= now) rq = s.sort[d][0]; else if (!rq) rq = cu;"],
  "không gỡ khỏi fifo": ["s.fifo[d].splice(s.fifo[d].indexOf(rq), 1);", ""],
  "không cập nhật pos": ["s.pos[d] = rq.sector;", ""],
  "pos chung hai chiều": ["x.sector >= s.pos[d]", "x.sector >= s.pos.r"],
  "quên lastDir": ["s.lastDir = d;", ""],
  "quang không cộng n": ["dau = r.sector + r.n;", "dau = r.sector;"],
  "quang có dấu": ["Math.abs(r.sector - dau)", "(r.sector - dau)"],
};
let fail = 0;
let t0 = performance.now(); const s = run(sol); console.log("lời giải:", s.length ? "TRƯỢT " + JSON.stringify(s) : "qua " + TESTS.length, Math.round(performance.now() - t0) + " ms"); if (s.length) fail++;
const st = run(sec.start); console.log("ban đầu: trượt", st.length + "/" + TESTS.length, st.map(x => x[0]).join(",")); if (!st.length) fail++;
for (const [name, [a, b]] of Object.entries(bad)) {
  if (!sol.includes(a)) { console.log("KHÔNG THAY ĐƯỢC:", name); fail++; continue; }
  t0 = performance.now(); const r = run(sol.replace(a, b)); console.log(r.length ? "bắt " : "LỌT ", name, r.map(x => x[0]).join(","), Math.round(performance.now() - t0) + "ms"); if (!r.length) fail++;
}
if (process.argv[2]) { const [a, b] = bad[process.argv[2]]; console.log(run(sol.replace(a, b))); }
process.exit(fail ? 1 : 0);
