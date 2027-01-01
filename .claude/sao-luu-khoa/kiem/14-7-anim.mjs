import fs from "fs";
const h = fs.readFileSync("bai/14-7-blast-radius.html".replace(/^/, process.cwd() + "/"), "utf8");
const code = h.split("/* ---------- animation ---------- */")[1].split("</script>")[0];
let cfg; const TC = { stepper: c => cfg = c };
new Function("TC", code)(TC);
let n = 0;
cfg.modes.forEach((M, m) => M.steps.forEach((S, i) => {
  const chk = (x, w) => { if (x < 3 || x + w > 897) throw new Error(`ngoài khung ${m}/${i}: ${x} ${w}`); };
  cfg.draw({ box: (x, y, w) => chk(x, w), text() {}, line() {}, arrow() {} }, S, M, i, m); n++;
  if (!S.n || (i === 0 && !S.term)) throw new Error("thiếu n/term " + m + "/" + i);
}));
console.log("animation ok:", cfg.modes.length, "chế độ,", n, "bước");
