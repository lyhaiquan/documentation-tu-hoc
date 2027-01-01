// Tạo log.txt (chạy trong repo):
//   git -c core.quotepath=false log --no-merges --since="6 months ago" --date=short --pretty=format:"@%ae|%ad|%h|%s" --name-only > log.txt
import { readFileSync, existsSync, statSync } from "node:fs";

// Lời giải mẫu
function componentOf(path) {
  const dirs = path.split("/").slice(0, -1);
  return dirs.length ? dirs.slice(0, 2).join("/") : "(gốc)";
}

function matches(pattern, path) {
  if (pattern === "*") return true;
  if (pattern.startsWith("*.")) return path.endsWith(pattern.slice(1));
  const p = pattern.slice(1);                       // bỏ "/" ở đầu
  return pattern.endsWith("/") ? path.startsWith(p) : path === p;
}

function ownersOf(path, rules) {
  let owners = [];
  for (const r of rules) if (matches(r.pattern, path)) owners = r.owners;   // dòng sau thắng
  return owners;
}

function teamOf(history, day) {
  let team = null;
  for (const h of history || []) if (h.from <= day) team = h.team;
  return team;
}

function analyze(commits, rules, people) {
  const tickets = new Map();                        // ticket → tập đội chủ
  const dirs = new Map();                           // thư mục → chủ, mồ côi, ai sửa
  for (const c of commits) {
    if (!tickets.has(c.ticket)) tickets.set(c.ticket, new Set());
    const touched = new Set();
    for (const file of c.files) {
      const name = componentOf(file);
      if (!dirs.has(name)) dirs.set(name, { owners: new Set(), orphan: false, edits: new Map() });
      const d = dirs.get(name), owners = ownersOf(file, rules);
      if (!owners.length) d.orphan = true;
      for (const team of owners) { d.owners.add(team); tickets.get(c.ticket).add(team); }
      touched.add(d);
    }
    const by = teamOf(people[c.author], c.day);     // đội TẠI ngày commit
    if (by) for (const d of touched) d.edits.set(by, (d.edits.get(by) || 0) + 1);
  }

  let cross = 0;
  const count = new Map();
  for (const set of tickets.values()) {
    const teams = [...set].sort();
    if (teams.length >= 2) cross++;
    for (let i = 0; i < teams.length; i++)
      for (let j = i + 1; j < teams.length; j++) {
        const key = teams[i] + "+" + teams[j];
        count.set(key, (count.get(key) || 0) + 1);
      }
  }
  const pairs = [...count].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));

  const orphans = [], shared = [], drift = [];
  for (const name of [...dirs.keys()].sort()) {
    const d = dirs.get(name);
    if (d.orphan) orphans.push(name);
    if (d.owners.size >= 2) shared.push(name);
    if (d.owners.size !== 1) continue;
    const [owner] = d.owners;
    let editor = null, most = d.edits.get(owner) || 0;   // phải HƠN HẲN đội chủ
    for (const team of [...d.edits.keys()].sort())
      if (d.edits.get(team) > most) { editor = team; most = d.edits.get(team); }
    if (editor) drift.push({ component: name, owner, editor });
  }
  return { tickets: tickets.size, cross, rate: tickets.size ? cross / tickets.size : 0, pairs, orphans, shared, drift };
}


const commits = [];
for (const line of readFileSync("log.txt", "utf8").split(/\r?\n/)) {
  if (line.startsWith("@")) {
    const [author, day, hash, ...subject] = line.slice(1).split("|");
    const ticket = subject.join("|").match(/[A-Z][A-Z0-9]+-\d+/)?.[0] ?? hash;
    commits.push({ ticket, author, day, files: [] });
  } else if (line) commits.at(-1).files.push(line);
}
const file = [".github/CODEOWNERS", "CODEOWNERS", "docs/CODEOWNERS"].find(f => existsSync(f));
const rules = readFileSync(file, "utf8").split(/\r?\n/)
  .map(l => l.replace(/(^|\s)#.*/, "").trim()).filter(Boolean)
  .map(l => { const [pattern, ...owners] = l.split(/\s+/); return { pattern, owners }; });

// Lab chỉ hiểu 4 dạng mẫu: báo ra những dòng nằm ngoài, đừng im lặng bỏ qua
const isDir = p => existsSync(p) && statSync(p).isDirectory();
const lạ = rules.filter(r => !/^(\*|\*\.\w+|\/[^*?]+)$/.test(r.pattern)
  || (!r.pattern.endsWith("/") && isDir(r.pattern.slice(1))));   // "/dir" thiếu "/" cuối
if (lạ.length) console.warn("mẫu chưa hỗ trợ:", lạ.map(r => r.pattern));

const people = JSON.parse(readFileSync("people.json", "utf8"));
console.log(analyze(commits, rules, people));