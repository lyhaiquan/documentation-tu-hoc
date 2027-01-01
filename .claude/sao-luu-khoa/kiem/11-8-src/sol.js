function createClient(env, opt) {
  let running = false, sock = null, timer = null;
  let fails = 0, serverSpread = null;

  function connect() {
    timer = null;
    let openedAt = null;                    // riêng cho TỪNG socket
    const me = env.connect({
      onOpen(welcome) {
        if (sock !== me) return;            // socket cũ, bỏ qua
        openedAt = env.now();               // chưa đặt lại fails ở đây
        serverSpread = welcome?.spreadMs ?? serverSpread;
      },
      onError() {},                         // onClose luôn tới sau, xử lý ở đó
      onClose(info) {
        if (sock !== me) return;
        sock = null;
        schedule(openedAt, info || {});
      },
    });
    sock = me;
  }

  function schedule(openedAt, info) {
    const spread = info.spreadMs ?? serverSpread ?? opt.spreadMs;
    const stable = openedAt !== null && env.now() - openedAt >= opt.stableMs;
    let window;
    if (stable) {
      fails = 0;
      window = spread;                      // cả đám vừa rớt cùng lúc
    } else {
      fails++;
      const backoff = Math.min(opt.capMs, opt.baseMs * 2 ** (fails - 1));
      window = Math.max(openedAt !== null ? spread : info.spreadMs ?? 0, backoff);
    }
    timer = env.setTimer(connect, (info.afterMs ?? 0) + env.random() * window);
  }

  return {
    start() {
      if (running) return;                  // chỉ một vòng nối
      running = true;
      fails = 0;
      connect();
    },
    stop() {
      running = false;
      if (timer !== null) env.clearTimer(timer);
      timer = null;
      const s = sock;
      sock = null;                          // bỏ con trỏ trước, để sự kiện đóng bị lờ đi
      s?.close();
    },
  };
}

function createGate(env, opt) {
  let tokens = opt.burst, last = env.now(), inflight = 0;
  return {
    admit() {
      const now = env.now();
      tokens = Math.min(opt.burst, tokens + (now - last) * opt.ratePerSec / 1000);
      last = now;
      if (inflight >= opt.maxInflight || tokens < 1 - 1e-9)   // bị từ chối thì không mất token
        return { ok: false, retryAfterMs: opt.retryAfterMs };
      tokens -= 1;
      inflight++;
      let finished = false;
      return {
        ok: true,
        done() {                            // gọi khi bắt tay xong HOẶC hỏng
          if (finished) return;
          finished = true;
          inflight--;
        },
      };
    },
  };
}

function drain(env, conns, opt) {
  conns.forEach((c, i) => {
    env.setTimer(() => c.close({ spreadMs: opt.spreadMs }), i * opt.overMs / conns.length);
  });
}
