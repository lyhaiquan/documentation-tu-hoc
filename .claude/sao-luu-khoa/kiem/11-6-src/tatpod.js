// node tatpod.js <ngay|dong|cho>   (chỉ cần Node, không cài gì)
// Tiến trình cha đóng vai load balancer kiêm người gọi; mỗi pod là một tiến trình con.
// Cha thay lần lượt 3 pod cũ bằng 3 pod mới, giống một lần deploy.
const { fork } = require("child_process");
const http = require("http");
const sleep = ms => new Promise(r => setTimeout(r, ms));
const LAN_TRUYEN = 2000;   // LB chỉ gỡ pod cũ sau khi ta ra lệnh tắt chừng này ms (số tự đặt)
const CHO = 5000;          // pod "cho" giữ cổng mở thêm chừng này ms

if (process.argv[2] === "pod") {
  const cach = process.argv[3];
  let dangTat = false;
  const server = http.createServer((req, res) => {
    setTimeout(() => {
      if (dangTat) res.setHeader("Connection", "close");   // báo LB: đừng dùng lại kết nối này
      res.end("ok");
    }, +req.url.slice(1));
  });
  server.listen(0, () => process.send(server.address().port));
  const dong = () => server.close(() => process.exit(0));  // ngừng nhận mới, đóng kết nối rảnh, chờ việc dở
  // Lệnh tắt đi qua IPC, đóng vai SIGTERM: trên Windows, kill("SIGTERM") giết luôn, handler không chạy.
  process.on("message", () => {
    if (cach === "ngay") process.exit(143);                // như một app không xử lý SIGTERM
    if (cach === "dong") { dangTat = true; return dong(); }
    dangTat = true;                                        // "cho"
    setTimeout(dong, CHO);
  });
} else {
  main(process.argv[2] || "ngay");
}

async function main(cach) {
  if (!["ngay", "dong", "cho"].includes(cach)) throw new Error("chọn: ngay | dong | cho");
  const taoPod = () => new Promise(r => {
    const con = fork(__filename, ["pod", cach]);
    con.once("message", port => r({ con, port, agent: new http.Agent({ keepAlive: true }) }));
  });
  const pool = [await taoPod(), await taoPod(), await taoPod()];
  const dem = { gui: 0, ok: 0, moi: 0, cu: 0, khac: 0 };
  let n = 0, dangBay = 0;

  function goi() {
    const pod = pool[n % pool.length];
    const ms = n % 20 === 0 ? 1500 : 100;                  // 5% request chậm
    n++; dem.gui++; dangBay++;
    let xong = false;
    const ket = k => { if (!xong) { xong = true; dangBay--; dem[k]++; } };
    const req = http.get({ port: pod.port, path: "/" + ms, agent: pod.agent }, res => {
      res.resume();
      res.on("end", () => ket(res.statusCode === 200 ? "ok" : "khac"));
      res.on("error", () => ket("cu"));
    });
    // lỗi trên kết nối dùng lại, hoặc đứt giữa chừng ("cu"); không mở được kết nối ("moi")
    req.on("error", e => ket(e.code === "ECONNREFUSED" ? "moi" : e.code === "ECONNRESET" || e.code === "EPIPE" ? "cu" : "khac"));
    req.setTimeout(10000, () => { ket("khac"); req.destroy(); });
  }
  const t0 = Date.now();
  const may = setInterval(() => { while (dem.gui < Math.min(Date.now() - t0, 30000) / 5) goi(); }, 5);   // 200 request/giây, trong 30 giây

  await sleep(2000);
  for (const cu of pool.slice()) {
    pool.push(await taoPod());                             // pod mới sẵn sàng trước
    const daThoat = new Promise(r => cu.con.once("exit", r));
    cu.con.send("tat");                                    // rồi mới tắt pod cũ...
    setTimeout(() => pool.splice(pool.indexOf(cu), 1), LAN_TRUYEN);   // ...còn LB biết muộn hơn
    const kill = setTimeout(() => cu.con.kill("SIGKILL"), 30000);
    await daThoat; clearTimeout(kill);
    await sleep(LAN_TRUYEN + 500);                         // đợi LB gỡ xong rồi mới thay pod kế
  }
  await sleep(Math.max(0, 30500 - (Date.now() - t0)));
  clearInterval(may);
  while (dangBay) await sleep(50);
  console.log(`cach=${cach}  gui ${dem.gui}  ok ${dem.ok}  loi ${dem.gui - dem.ok}` +
    `  (khong_noi_duoc ${dem.moi} · dut_ket_noi ${dem.cu} · khac ${dem.khac})`);
  pool.forEach(p => { p.agent.destroy(); p.con.kill(); });
}
