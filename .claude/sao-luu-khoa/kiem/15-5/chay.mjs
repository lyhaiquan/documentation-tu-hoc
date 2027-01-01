import http from "node:http";
import { kiem, goi, taiAnh } from "./tai-anh.mjs";
for (const u of ["http://127.0.0.1/", "http://localhost/", "http://[::1]/", "http://2130706433/", "http://169.254.169.254/", "http://[::ffff:10.0.0.1]/", "file:///x", "http://8.8.8.8:81/", "http://8.8.8.8/", "http://[2606:4700::1111]/"])
  console.log(u, await kiem(u).then(r => "cho qua " + r.ip.address, e => e.message));
const s = http.createServer((q, r) => { r.writeHead(200, { "content-type": q.url === "/a" ? "image/png" : "text/html" }); r.end("x " + q.headers.host); }).listen(0, "127.0.0.1", async () => {
  const at = p => goi({ u: new URL(`http://ten-gia.example:${s.address().port}${p}`), ip: { address: "127.0.0.1", family: 4 } }).then(r => r.body.toString(), e => e.message);
  console.log(await at("/a"), "|", await at("/b")); s.close();
});
