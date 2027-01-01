const http = require("http");
let total = 0;
const burn = ms => {                       // đốt theo CPU đã dùng, không theo đồng hồ treo tường
  const start = process.cpuUsage();
  for (;;) { const d = process.cpuUsage(start); if (d.user + d.system >= ms * 1000) return; }
};
setInterval(() => burn(5), 100);           // việc nền: khoảng 0,05 core dù không có request
http.createServer((req, res) => {
  if (req.url === "/metrics") return res.end(`http_requests_total ${total}\n`);
  burn(20);
  setTimeout(() => { total++; res.end("x".repeat(50000)); }, 180);
}).listen(8080, () => console.log("ready"));