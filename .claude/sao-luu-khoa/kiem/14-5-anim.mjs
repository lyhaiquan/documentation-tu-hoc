// Chạy mọi bước của animation với g giả: bắt lỗi JS, ước lượng chữ tràn ô / đè nhau ở cỡ chữ 19,5.
import fs from "fs";
const src = fs.readFileSync("D:/Temp/claude/s/808512082245/scratchpad/bai/14-5.txt", "utf8").replace(/\r\n/g, "\n");
const anim = src.split("===anim\n")[1].split("\n===start")[0];
let cfg;
new Function("TC", "T", anim)({ stepper: o => (cfg = o) }, (t, c) => [t, c]);
const issues = [];
cfg.modes.forEach((M, m) => M.steps.forEach((S, i) => {
  const texts = [];
  const g = {
    box(x, y, w, h, o) {
      if (x < 3 || x + w > 897 || y + h > cfg.vb[1]) issues.push([m, i, "ô ngoài khung", o.title]);
      for (const [t, k] of [[o.title, 11.3], [o.sub, 10.7]]) if (t && t.length * k > w - 4) issues.push([m, i, "tràn ô", t, w]);
      if (o.sub && h < 60) issues.push([m, i, "ô thấp", o.title]);
      texts.push(o.title);
    }, arrow() {}, line() {}, text() {}, dot() {},
  };
  cfg.draw(g, S, M, i, m);
  if (!S.n || (i === 0 && !S.term)) issues.push([m, i, "thiếu n/term"]);
}));
console.log(cfg.modes.length, "chế độ,", cfg.modes.reduce((s, M) => s + M.steps.length, 0), "bước; lỗi:", issues.length ? issues : "không");
