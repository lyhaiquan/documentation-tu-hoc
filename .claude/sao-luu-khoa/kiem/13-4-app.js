const http = require("node:http");
const USERS = Number(process.env.USERS || 100);
let body = "# TYPE demo_requests_total counter\n";
for (let i = 0; i < USERS; i++) body += `demo_requests_total{route="/orders/:id",user_id="${i}"} 1\n`;
http.createServer((req, res) => {
  res.setHeader("Content-Type", "text/plain; version=0.0.4");
  res.end(body);
}).listen(8080);
