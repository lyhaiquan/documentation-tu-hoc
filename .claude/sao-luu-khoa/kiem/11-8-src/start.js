// Bản ban đầu: chạy được, nhưng server khởi động lại là cả đám ập vào.
function createClient(env, opt) {
  let sock = null;
  function connect() {
    sock = env.connect({
      onOpen(welcome) {},
      onError() {},
      onClose(info) { env.setTimer(connect, 1000); },
    });
  }
  return {
    start() { connect(); },
    stop() { sock.close(); },
  };
}

function createGate(env, opt) {
  return {
    admit() { return { ok: true, done() {} }; },
  };
}

function drain(env, conns, opt) {
  conns.forEach(c => c.close());
}
