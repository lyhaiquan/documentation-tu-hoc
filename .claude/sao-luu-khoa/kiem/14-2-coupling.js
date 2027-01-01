const fs = require("fs");
const SKIP = new Set([]), MIN = 5;          // ticket bỏ qua; số ticket chung tối thiểu
const tickets = new Map();
for (const line of fs.readFileSync(process.argv[2], "utf8").split("\n")) {
  const [t, s] = line.trim().split(",");
  if (!s || SKIP.has(t)) continue;
  if (!tickets.has(t)) tickets.set(t, new Set());
  tickets.get(t).add(s);
}
const one = {}, two = {}, size = {};
for (const set of tickets.values()) {
  const s = [...set].sort();
  size[s.length] = (size[s.length] || 0) + 1;
  s.forEach((a, i) => {
    one[a] = (one[a] || 0) + 1;
    s.slice(i + 1).forEach(b => two[a + "+" + b] = (two[a + "+" + b] || 0) + 1);
  });
}
const total = Object.values(one).reduce((x, y) => x + y, 0);
console.log(`${tickets.size} ticket, ${total} lượt deploy`);
console.log("số dịch vụ mỗi ticket: ", Object.entries(size).map(([k, v]) => k + ":" + v).join("  "));
console.log("cặp              chung    A đổi → B đổi    B đổi → A đổi");
const pct = x => (Math.round(x * 100) + "%").padStart(4);
for (const [k, n] of Object.entries(two).sort((x, y) => y[1] - x[1] || x[0].localeCompare(y[0]))) {
  if (n < MIN) continue;
  const [a, b] = k.split("+");
  console.log(k.padEnd(17) + String(n).padStart(5) + "         " + pct(n / one[a]) + "             " + pct(n / one[b]));
}