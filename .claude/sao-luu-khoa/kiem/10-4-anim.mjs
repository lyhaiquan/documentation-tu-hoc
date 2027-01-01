import fs from "fs";
const src = fs.readFileSync("D:/Temp/claude/s/808512082245/scratchpad/bai/10-4.txt", "utf8").replace(/\r/g, "");
const anim = src.split(/^===anim\n/m)[1].split(/^===\w+\n/m)[0];
let opt; const TC = { stepper: o => opt = o };
new Function("TC", "const T=(t,c)=>[t,c];" + anim)(TC);
let n = 0, warn = [];
const g = { box(x, y, w, h, o = {}) { n++; if (x < 3 || x + w > 897 || y + h > 446) warn.push("ngoài khung " + o.title);
    for (const [s, k] of [[o.title, 11.3], [o.sub, 10.7]]) if (s && s.length * k > w - 4) warn.push(`chữ dài: ${s} / ô ${w}`); },
  text(x, y, s, o = {}) { if (s.length * 11.3 > 894) warn.push("dòng dài: " + s); if (String(s).includes("undefined")) warn.push("undefined"); } };
opt.modes.forEach((m, mi) => m.steps.forEach((S, i) => opt.draw(g, S, m, i, mi)));
console.log(opt.modes.map(m => m.name + ":" + m.steps.length).join(" "), n, "ô;", warn.length ? [...new Set(warn)] : "không cảnh báo");
