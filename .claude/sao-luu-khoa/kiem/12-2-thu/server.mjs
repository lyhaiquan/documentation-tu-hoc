import http from "node:http";
import { readFile } from "node:fs/promises";
import { createFlags } from "./flags.mjs";

const port = Number(process.argv[2] || 3001);
const flags = createFlags({ "ship-v2": false });

async function poll() {
  try {
    const next = JSON.parse(await readFile("flags.json", "utf8"));
    if (flags.update(next)) console.log("nhận bản luật v" + next.version);
    else if (next.version !== flags.version()) console.log("từ chối v" + next.version);
  } catch (err) {
    console.log("không đọc được, giữ v" + flags.version(), err.code || err.name);
  }
}
await poll();
setInterval(poll, 5000);

http.createServer((req, res) => {
  const id = new URL(req.url, "http://localhost").searchParams.get("user");
  const f = flags.forRequest({ id });                     // một bản chụp cho cả request
  res.end(`v${flags.version()} ship-v2=${f.isOn("ship-v2")}\n`);
}).listen(port, () => console.log("nghe cổng " + port));
