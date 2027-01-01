import fs from "node:fs";
import http from "node:http";
const src = fs.readFileSync(new URL("../bai/13-1.txt", import.meta.url), "utf8").replace(/\r/g, "");
const demo = src.match(/```js demo\.js[^\n]*\n([\s\S]*?)\n```/)[1].replace("listen(8000", "listen(0").replace(/\.listen\(0, .*\);$/, ".listen(0); return [server];");
let server;
const fake = { createServer: f => (server = http.createServer(f)) };
new Function("require", demo.replace("http.createServer", "const server = http.createServer"))(n => fake);
server.on("listening", async () => {
  const r = await fetch(`http://127.0.0.1:${server.address().port}/metrics`);
  const txt = await r.text();
  const q = new Function(src.split("===sol\n")[1].split("===worker")[0] + "\nreturn quantile;")();
  const B = [0.1, 0.25, 0.5, 1, 2.5, 5];
  const pods = ["a", "b", "c", "d"].map(p => [...B, "+Inf"].map(le => +txt.split(`demo_seconds_bucket{pod="${p}",le="${le}"} `)[1].split("\n")[0]));
  const sum = pods.reduce((a, p) => a.map((v, i) => v + p[i]));
  const total = k => [...txt.matchAll(new RegExp(`demo_seconds_${k}\\{[^}]*\\} (\\S+)`, "g"))].reduce((a, m) => a + +m[1], 0);
  console.log(r.status, r.headers.get("content-type"), "mean", total("sum") / total("count"), "p99", q(0.99, B, sum), "avg p99", pods.reduce((a, p) => a + q(0.99, B, p), 0) / 4);
  process.exit(0);
});
