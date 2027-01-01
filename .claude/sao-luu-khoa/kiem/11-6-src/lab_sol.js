// Lời giải mẫu
function createShutdown(env, opt) {
  const huy = new AbortController();
  let dangChay = 0, dongCong = false, ketQua = null, lanHai;
  const voi = new Promise(r => (lanHai = r));          // resolve khi shutdown() được gọi lần hai
  let choHet = [];
  const hetViec = () => (dangChay ? new Promise(r => choHet.push(r)) : Promise.resolve());

  async function handle(fn) {
    if (dongCong) throw Object.assign(new Error("đã đóng"), { code: "CLOSED" });
    dangChay++;
    try {
      const value = await fn(huy.signal);
      return { value, close: ketQua !== null };         // xét lúc việc XONG
    } finally {
      if (--dangChay === 0) choHet.splice(0).forEach(r => r());
    }
  }

  async function chay() {
    const t0 = env.now();
    env.setReady(false);
    env.stopFetching();
    await Promise.race([env.sleep(opt.waitMs), voi]);   // đủ thời gian, kể cả khi đang rảnh

    dongCong = true;
    env.stopAccepting();
    env.closeIdle();

    const deDanh = opt.abortMs + opt.closeMs * env.resources.length;
    const han = Math.max(0, Math.min(opt.drainMs, t0 + opt.totalMs - deDanh - env.now()));
    await Promise.race([hetViec(), env.sleep(han), voi]);

    const aborted = dangChay;
    if (aborted) {
      huy.abort();
      await Promise.race([hetViec(), env.sleep(opt.abortMs)]);
    }
    const stuck = dangChay;

    const failed = [];
    for (const r of [...env.resources].reverse()) {
      const xong = await Promise.race([
        new Promise(res => res(r.close())).then(() => true, () => false),
        env.sleep(opt.closeMs).then(() => false),
      ]);
      if (!xong) failed.push(r.name);
    }
    return { aborted, stuck, failed };
  }

  function shutdown() {
    if (ketQua) { lanHai(); return ketQua; }
    ketQua = chay();
    return ketQua;
  }
  return { handle, shutdown };
}
