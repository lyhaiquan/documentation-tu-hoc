import fs from "node:fs";
const S = "D:/Temp/claude/s/808512082245/scratchpad";
const src = fs.readFileSync(S + "/bai/ht-3-2.txt", "utf8").replace(/\r/g, "");
const sec = Object.fromEntries(src.split(/^===(\w+)\n/m).slice(1).reduce((a, v, i, l) => (i % 2 ? a : [...a, [v, l[i + 1]]]), []));
const ok = (c, m) => { if (!c) throw { fail: m }; };
const load = (code, names) => new Function('"use strict";\n' + code + "\n;return {" + names.map(n => n + ": typeof " + n + ' === "function" ? ' + n + " : null").join(",") + "};")();
const { makeEnv, TESTS } = new Function("ok", "load", sec.worker + "\nreturn { makeEnv, TESTS };")(ok, load);
const run = code => TESTS.flatMap((t, i) => { try { t.run(makeEnv(code)); return []; } catch (x) { return [(i + 1) + ". " + t.name + " — " + (x.fail || x.message)]; } });
const sol = sec.sol;
const bad = {
  "V bỏ sót task đang chạy": ["return rq.tasks.reduce((s, t) => s + t.v, 0) / rq.tasks.length;", "const o = rq.tasks.filter(t => t !== rq.curr); return o.length ? o.reduce((s, t) => s + t.v, 0) / o.length : rq.minv;"],
  "không xét đủ điều kiện": ["      if (t.v > v + 1e-9) continue;                 // đã ăn quá phần\n", ""],
  "đủ điều kiện dùng <": ["if (t.v > v + 1e-9) continue;", "if (t.v >= v - 1e-9 && t.v !== Math.min(...rq.tasks.map(x => x.v))) continue;"],
  "chọn v nhỏ nhất trong các task đủ điều kiện": ["if (!best || t.dl < best.dl) best = t;", "if (!best || t.v < best.v) best = t;"],
  "CFS chọn theo hạn": ["if (!best || t.v < best.v) best = t;\n    } else", "if (!best || t.dl < best.dl) best = t;\n    } else"],
  "gia hạn mỗi lần update": ["if (het) t.dl = t.v + t.slice;", "t.dl = t.v + t.slice;"],
  "không bao giờ gia hạn": ["if (het) t.dl = t.v + t.slice;", ""],
  "gia hạn cộng từ hạn cũ khi vượt > thay vì >=": ["const het = t.v >= t.dl;", "const het = t.v > t.dl;"],
  "minv đi lùi": ["rq.minv = Math.max(rq.minv, Math.min(...rq.tasks.map(t => t.v)));", "rq.minv = Math.min(...rq.tasks.map(t => t.v));"],
  "minv đi theo v lớn nhất": ["Math.min(...rq.tasks.map(t => t.v))", "Math.max(...rq.tasks.map(t => t.v))"],
  "CFS thiếu max, luôn lấy sàn": ["Math.max(t.v, rq.minv - rq.thuong)", "rq.minv - rq.thuong"],
  "CFS giữ nguyên v cũ": ["Math.max(t.v, rq.minv - rq.thuong)", "t.v"],
  "CFS task mới bắt đầu từ 0": [": rq.minv;\n  } else", ": 0;\n  } else"],
  "lag tính sau khi xóa": ["  t.lag = Math.max(-tran, Math.min(tran, V(rq) - t.v));   // t còn trong hàng\n  rq.tasks.splice(rq.tasks.indexOf(t), 1);", "  rq.tasks.splice(rq.tasks.indexOf(t), 1);\n  t.lag = Math.max(-tran, Math.min(tran, V(rq) - t.v));"],
  "không kẹp lag": ["Math.max(-tran, Math.min(tran, V(rq) - t.v))", "V(rq) - t.v"],
  "chỉ kẹp một phía": ["Math.max(-tran, Math.min(tran, V(rq) - t.v))", "Math.min(tran, V(rq) - t.v)"],
  "lag ngược dấu": ["V(rq) - t.v", "t.v - V(rq)"],
  "quên bù V bị kéo": ["t.lag * (n + 1) / n", "t.lag"],
  "xóa lag khi dậy": ["t.lag * (n + 1) / n", "0"],
  "chỉ giữ lag âm": ["t.lag * (n + 1) / n", "Math.min(0, t.lag) * (n + 1) / n"],
  "dùng lag cho task mới": ["vuaDay && n ?", "n ?"],
  "hạn không có lát": ["  t.dl = t.v + t.slice;\n  rq.tasks.push(t);", "  t.dl = t.v + 30;\n  rq.tasks.push(t);"],
  "EEVDF đặt task dậy ở minv": ["t.v = V(rq) - lag;", "t.v = rq.minv - lag;"],
};
let fail = 0;
const s = run(sol); console.log("lời giải:", s.length ? "TRƯỢT " + s.join(" | ") : "qua " + TESTS.length); if (s.length) fail++;
const st = run(sec.start); console.log("ban đầu: trượt", st.length + "/" + TESTS.length, st.map(x => x.split(".")[0]).join(",")); if (!st.length) fail++;
for (const [name, [a, b]] of Object.entries(bad)) {
  if (!sol.includes(a)) { console.log("KHÔNG THAY ĐƯỢC:", name); fail++; continue; }
  const r = run(sol.replace(a, b)); console.log(r.length ? "bắt " : "LỌT ", name, r.map(x => x.split(".")[0]).join(",")); if (!r.length) fail++;
}
process.exit(fail ? 1 : 0);
