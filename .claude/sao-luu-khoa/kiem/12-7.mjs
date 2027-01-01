import fs from "node:fs";
import vm from "node:vm";
const KH = "D:/documentation-tu-hoc/.claude/worktrees/status-check-6b82d6/truc-quan/thuc-chien";
const src = fs.readFileSync("D:/Temp/claude/s/808512082245/scratchpad/bai/12-7.txt", "utf8").replace(/\r/g, "");
const sec = n => src.split(new RegExp("^===" + n + "\\n", "m"))[1].split(/^===\w+\n/m)[0];
const START = sec("start"), SOL = sec("sol"), W = sec("worker");
const ok = (c, m) => { if (!c) throw new Error(m); };
const load = (code, names, env = {}) => new Function(...Object.keys(env), '"use strict";\n' + code + "\nreturn {" + names.join(",") + "};")(...Object.values(env));
const run = code => new Function("ok", "load", W + "\nreturn {makeEnv,TESTS};")(ok, load);
function test(code) {
  const { makeEnv, TESTS } = run();
  return TESTS.flatMap(T => { try { T.run(makeEnv(code)); return []; } catch (x) { return [T.name + " → " + x.message.slice(0, 90)]; } });
}
let bad = 0;
const sol = test(SOL); console.log("LỜI GIẢI trượt:", sol.length, sol); if (sol.length) bad++;
const st = test(START); console.log("CODE BAN ĐẦU trượt:", st.length); if (!st.length) bad++;
const M = {
  "khóa không chứa bước trước": ['JSON.stringify([parent, s.op, part])', 'JSON.stringify([s.op, part])'],
  "tính cả mtime": ['ctx.files[f].content]', 'ctx.files[f].content, ctx.files[f].mtime]'],
  "không sắp file": ['        .sort()\n', '\n'],
  "quên tên file": ['.map(f => [f, ctx.files[f].content])', '.map(f => ctx.files[f].content)'],
  "nối chuỗi không phân cách": ['part = [s.src, files];', 'part = [s.src, files.map(x => x[1]).join("")];'],
  "ignore dùng startsWith": ['!ctx.ignore.some(p => match(f, p))', '!ctx.ignore.some(p => f.startsWith(p))'],
  "bỏ qua ignore": ['!ctx.ignore.some(p => match(f, p)) && ', ''],
  "chỉ nhớ lần build trước": [['  let parent = "", seconds = 0;', '  const prev = cache.prev || new Set(), cur = new Set(); cache.prev = cur;\n  let parent = "", seconds = 0;'], ['const hit = cache.has(key);', 'const hit = cache.has(key) && prev.has(key); cur.add(key);']],
  "bản mới nhất theo thứ tự registry": [['.filter(v => fits(v, range)).sort(compare);', '.filter(v => fits(v, range));']],
  "chỉ nối cha khi trượt": [['      seconds += s.sec;\n    }', '      seconds += s.sec;\n      parent = key;\n    }'], ['    parent = key;\n  }', '  }']],
  "chỉ kiểm hash gói đầu": [['if ((registry[name] || {})[entry.version] !== entry.hash)', 'if (name === Object.keys(manifest)[0] && (registry[name] || {})[entry.version] !== entry.hash)']],
  "ignore chỉ khớp đúng tên": [['!ctx.ignore.some(p => match(f, p))', '!ctx.ignore.includes(f)']],
  "sort theo content": [['        .sort()\n        .map(f => [f, ctx.files[f].content]);', '        .map(f => [f, ctx.files[f].content]);\n      files.sort((a, b) => a[1] < b[1] ? -1 : 1);']],
  "world vào khóa RUN": ['part = s.cmd;   ', 'part = [s.cmd, world.run(s.cmd)];   '],
  "trúng vẫn chạy lại lệnh": ['out.push({ key, hit, result: cache.get(key) });', 'out.push({ key, hit, result: s.op === "RUN" ? world.run(s.cmd) : cache.get(key) });'],
  "FROM khóa theo chữ ref": ['      part = digest;', '      part = s.ref;'],
  "ghim vẫn hỏi tag": ['s.ref.includes("@") ? s.ref.split("@")[1] : world.resolveTag(s.ref)', 'world.resolveTag(s.ref)'],
  "COPY bỏ src": ['part = [s.src, files];', 'part = files;'],
  "cộng giây cả khi trúng": ['      seconds += s.sec;\n    }', '    }\n    seconds += s.sec;'],
  "so phiên bản theo chuỗi": ['.sort(compare);', '.sort();'],
  "không kiểm hash": ['if ((registry[name] || {})[entry.version] !== entry.hash)', 'if (!(entry.version in (registry[name] || {})))'],
  "lock lệch thì tự giải lại": ['if (!entry || !fits(entry.version, range)) throw new Error("lock lệch manifest: " + name);', 'if (!entry || !fits(entry.version, range)) { picked[name] = Object.keys(registry[name]).filter(v => fits(v, range)).sort(compare).pop(); continue; }'],
  "không kiểm lock thừa": ['if (lock) for (const name in lock)', 'if (0) for (const name in lock)'],
  "^ bỏ cận dưới": [' && compare(v, range.slice(1)) >= 0;', ';'],
  "^ không chặn major": ['num(v)[0] === num(range.slice(1))[0] && ', ''],
};
for (const [n, v] of Object.entries(M)) {
  let code = SOL;
  for (const [a, b] of Array.isArray(v[0]) ? v : [v]) { ok(code.includes(a), "mẫu thay không khớp: " + n); code = code.replace(a, b); }
  const f = test(code);
  console.log((f.length ? "bắt " : "LỌT ") + n + ": " + f.length); if (!f.length) bad++;
}
/* bố cục: g giả, chữ phóng to 19,5 đơn vị */
let opt; const TC = { stepper: o => opt = o };
vm.runInNewContext("const T=(t,c)=>[t,c];\n" + sec("anim"), { TC });
const [VW, VH] = opt.vb, issues = [];
opt.modes.forEach((M, m) => M.steps.forEach((S, i) => {
  const texts = [], boxes = [];
  const add = (x, y, s, anchor, per) => { const w = [...String(s)].length * per, x0 = anchor === "middle" ? x - w / 2 : x; texts.push({ s, x0, x1: x0 + w, y });
    if (x0 < 0 || x0 + w > VW || y > VH - 3) issues.push(`${m}.${i} tràn khung: ${s}`); };
  const g = { c: n => n,
    text: (x, y, s, o = {}) => add(x, y, s, o.anchor, o.mono ? 11.7 : o.weight >= 600 ? 11.3 : 10.7),
    box: (x, y, w, h, o = {}) => { if (x < 3 || x + w > VW - 3 || y + h > VH) issues.push(`${m}.${i} ô sát mép ${o.title}`);
      const own = boxes.push(1); const pad = o.pad ?? 14, cx = o.center ? x + w / 2 : x + pad, an = o.center ? "middle" : "start";
      const room = o.center ? w - 4 : w - 2 * pad;
      const put = (s, yy, per) => { add(cx, yy, s, an, per); texts.at(-1).box = own; if (s.length * per > room) issues.push(`${m}.${i} chữ tràn ô (${Math.round(s.length * per)}>${room}): ${s}`); };
      if (o.title && o.sub) { put(o.title, y + h / 2 - 6, 11.3); put(o.sub, y + h / 2 + 20, 10.7); } else if (o.title) put(o.title, y + h / 2 + 6, o.mono ? 11.7 : 11.3); },
    arrow: (a, b, l) => { if (l) add((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 10, l, "middle", 11.3); }, line() {}, dot() {} };
  opt.draw(g, S, M, i, m);
  for (let a = 0; a < texts.length; a++) for (let b = a + 1; b < texts.length; b++) {
    const p = texts[a], q = texts[b];
    if (Math.abs(p.y - q.y) < 30 && !(p.box && p.box === q.box) && p.x0 < q.x1 && q.x0 < p.x1) issues.push(`${m}.${i} chữ đè: ${p.s} | ${q.s}`);
  }
}));
console.log("BỐ CỤC:", issues.length); console.log([...new Set(issues)].slice(0, 30).join("\n"));
process.exit(bad || issues.length ? 1 : 0);
