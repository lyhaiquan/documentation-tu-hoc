// that.js: 3.000 client TCP thật nối vào một server một luồng.   node that.js ngay | node that.js rai
const net = require("net"), { fork } = require("child_process");
const PORT = 9118, N = 3000, TON_MS = 2, HET_GIO = 2000, RAI = 12000, CHAY = 16000;   // server: 500 kết nối/giây

if (process.argv[2] === "server") {
  const hang = [], so = { lam: 0, phi: 0 };
  let dangLam = false;
  const lam = () => {
    const s = hang.shift();
    if (!s) return (dangLam = false);
    const t = Date.now(); while (Date.now() - t < TON_MS) {}          // đóng giả TLS + xác thực + nạp trạng thái
    so.lam++; if (s.boDi) so.phi++; else s.write("OK\n");
    setImmediate(lam);
  };
  net.createServer(s => {
    s.on("error", () => {}).on("end", () => (s.boDi = true)).on("close", () => (s.boDi = true)).resume();
    hang.push(s); if (!dangLam) { dangLam = true; setImmediate(lam); }
  }).listen({ port: PORT, backlog: 4096 }, () => process.send("san_sang"));
  process.on("message", () => process.send({ ...so, hang: hang.length }));
} else {
  const cheDo = process.argv[2] || "ngay", server = fork(__filename, ["server"]);
  let da = 0, thu = 0, loi = 0;
  const noi = () => {
    thu++; let xong = false;
    const s = net.connect(PORT, "127.0.0.1");
    const hong = () => { if (xong) return; xong = true; loi++; clearTimeout(h); s.destroy(); setTimeout(noi, 500); };
    const h = setTimeout(hong, HET_GIO);
    s.once("data", () => { xong = true; da++; clearTimeout(h); });
    s.on("error", hong).on("close", hong);
  };
  server.once("message", () => {
    console.log(`che_do=${cheDo}\ngiay   da_noi   so_lan_thu   lan_hong   server_da_lam   server_lam_phi`);
    for (let i = 0; i < N; i++) setTimeout(noi, cheDo === "rai" ? Math.random() * RAI : 0);
    let giay = 0;
    const in_ = setInterval(() => { server.send("?"); giay += 2; }, 2000);
    server.on("message", m => {
      const c = (v, w) => String(v).padStart(w);
      console.log(`${c(giay, 4)}   ${c(da, 6)}   ${c(thu, 10)}   ${c(loi, 8)}   ${c(m.lam, 13)}   ${c(m.phi, 14)}`);
      if (giay * 1000 >= CHAY) { clearInterval(in_); server.kill(); process.exit(0); }
    });
  });
}
