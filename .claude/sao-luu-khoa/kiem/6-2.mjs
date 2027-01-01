import fs from "node:fs";
const src = fs.readFileSync("D:/Temp/claude/s/808512082245/scratchpad/bai/6-2.txt", "utf8").replace(/\r/g, "");
const sec = Object.fromEntries(src.split(/^===(\w+)\n/m).slice(1).reduce((a, v, i, l) => (i % 2 ? a : [...a, [v, l[i + 1]]]), []));
const ok = (c, m) => { if (!c) throw { fail: m }; };
const load = (code, names) => new Function('"use strict";\n' + code + "\n;return {" + names.map(n => n + ": typeof " + n + ' === "function" ? ' + n + " : null").join(",") + "};")();
const { makeEnv, TESTS } = new Function("ok", "load", sec.worker + "\nreturn { makeEnv, TESTS };")(ok, load);
const run = code => TESTS.flatMap((t, i) => { try { t.run(makeEnv(code)); return []; } catch (x) { return [(i + 1) + ". " + t.name + " — " + (x.fail || x.message)]; } });
const sol = sec.sol;
const bad = {
  "MCV tính <= thay vì <": ["m[0] < c.value", "m[0] <= c.value"],
  "bỏ chặn MCV nhỏ nhất": ["sel = Math.min(sel, col.mcv", "sel = Math.max(sel * 0, sel, 0 * col.mcv"],
  "quên trừ NULL": ["1 - total - col.nullFrac", "1 - total"],
  "nDistinct không trừ số MCV": ["nd - col.mcv.length", "nd"],
  "nDistinct âm lấy trị tuyệt đối": ["-col.nDistinct * rows", "-col.nDistinct"],
  "ext không tra được cặp thì vẫn đánh dấu": ["if (!hit) continue;\n    sel *= hit[2];", "sel *= hit ? hit[2] : 1;"],
  "ext nhân chồng cả điều kiện đơn": ["if (!used.has(c)) sel", "sel"],
  "ext không kiểm op =": ['c.col === n && c.op === "=" && !used.has(c)', "c.col === n && !used.has(c)"],
  "histogram không nội suy": ["(i + (c.value - h[i]) / (h[i + 1] - h[i])) / k", "i / k"],
  "histogram chia cho số mốc": [") / k;\n    }", ") / h.length;\n    }"],
  "histogram quên nhân phần còn lại": ["sel += frac * rest", "sel += frac"],
  "không min 1 dòng": ["Math.max(1, Math.round(table.rows * sel))", "Math.round(table.rows * sel)"],
  "hash không tràn": ["if (n * outer.width > memBytes)", "if (false)"],
  "tràn tính >=": ["n * outer.width > memBytes", "n * outer.width >= memBytes"],
  "tràn chỉ tính một lượt": ["hash += 2 *", "hash += 1 *"],
  "merge quên outer.sorted": ["outer.sorted ? 0 : sort(n)", "sort(n)"],
  "merge quên sắp bảng trong": ["inner.scanCost + sort(inner.rows)", "inner.scanCost"],
  "lookup null thành 0": ["inner.lookupCost ?? inner.scanCost", "inner.lookupCost"],
  "so tổng actual*loops": ["Math.max(1, node.actualRows);", "Math.max(1, node.actualRows * node.loops);"],
  "lệch một chiều": ["Math.max(a, b) / Math.min(a, b)", "b / a"],
  ">= 10": [/factor > 10/g, "factor >= 10"],
  "lấy nút sâu gặp đầu tiên": ["(!worst || factor > worst.factor)", "!worst"],
  "lấy nút lệch nhất bất kể sâu": ["factor > 10 && !below &&", "factor > 10 &&"],
  "below chỉ xét con trực tiếp": ["return below || factor > 10;", "return factor > 10;"],
  "không chặn dưới 1": ["Math.max(1, node.actualRows)", "node.actualRows"],
};
let fail = 0;
const s = run(sol); console.log("lời giải:", s.length ? "TRƯỢT " + s.join(" | ") : "qua " + TESTS.length); if (s.length) fail++;
const st = run(sec.start); console.log("ban đầu: trượt", st.length + "/" + TESTS.length); if (!st.length) fail++;
for (const [name, [a, b]] of Object.entries(bad)) {
  const code = sol.replace(a, b);
  if (code === sol) { console.log("KHÔNG THAY ĐƯỢC:", name); fail++; continue; }
  const r = run(code); console.log(r.length ? "bắt " : "LỌT ", name, r.map(x => x.split(".")[0]).join(",")); if (!r.length) fail++;
}
process.exit(fail ? 1 : 0);
