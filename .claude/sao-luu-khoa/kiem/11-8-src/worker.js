const OPT = { spreadMs: 60000, baseMs: 1000, capMs: 30000, stableMs: 30000 };
const GATE = { ratePerSec: 10, burst: 3, maxInflight: 100, retryAfterMs: 2000 };

/* đồng hồ riêng cho lab: hàng đợi ưu tiên theo giờ, chạy đồng bộ */
function clockEnv() {
  let t = 0, seq = 0;
  const heap = [], dead = new Set();
  const less = (a, b) => a.t < b.t || (a.t === b.t && a.id < b.id);
  const env = {
    r: 0.5, rands: 0,
    now: () => t,
    random: () => { env.rands++; return env.r; },
    setTimer(fn, ms) {
      const e = { t: t + Math.max(0, +ms || 0), id: ++seq, fn };
      let i = heap.push(e) - 1;
      while (i) { const p = (i - 1) >> 1; if (less(heap[p], e)) break; heap[i] = heap[p]; i = p; }
      heap[i] = e;
      return e.id;
    },
    clearTimer(id) { dead.add(id); },
    run(until) {
      let steps = 0;
      while (heap.length && heap[0].t <= until) {
        const top = heap[0], l = heap.pop();
        if (heap.length) {
          let i = 0;
          for (;;) {
            let c = 2 * i + 1;
            if (c >= heap.length) break;
            if (c + 1 < heap.length && less(heap[c + 1], heap[c])) c++;
            if (less(l, heap[c])) break;
            heap[i] = heap[c]; i = c;
          }
          heap[i] = l;
        }
        if (dead.has(top.id)) continue;
        if (++steps > 400000) ok(false, "Quá nhiều hẹn giờ: có vòng nối lại chạy liên tục?");
        t = top.t; top.fn();
      }
      t = until;
    },
  };
  return env;
}

/* một client với socket giả do bài kiểm điều khiển */
function one(make, opt = OPT) {
  const env = clockEnv(), socks = [];
  env.connect = h => {
    const s = { h, at: env.now(), closed: 0, close() { s.closed++; h.onClose({}); } };
    socks.push(s);
    return s;
  };
  const client = make(env, { ...opt });
  const last = () => socks[socks.length - 1];
  const fail = info => { const s = last(); s.h.onError({}); s.h.onClose(info || {}); };
  const open = w => last().h.onOpen(w || {});
  const drop = info => last().h.onClose(info || {});
  /* sau một lần đóng: lần nối kế phải tới đúng ms mili giây sau */
  const next = (ms, why) => {
    const n = socks.length, t0 = env.now();
    if (ms > 1) env.run(t0 + ms - 1);
    ok(socks.length === n, why + ": nối quá sớm, sau " + (socks.length > n ? Math.round(last().at - t0) : "?") + " ms thay vì " + ms);
    env.run(t0 + ms + 1);
    ok(socks.length === n + 1, why + (socks.length === n ? ": sau " + ms + " ms vẫn chưa nối lại" : ": một lần đóng mà nối " + (socks.length - n) + " lần"));
  };
  return { env, socks, client, last, fail, open, drop, next };
}

/* server mô hình: bắt tay lần lượt, mỗi giây C cái; client bỏ cuộc sau 5 giây */
function world(make, gateMake, o) {
  const env = clockEnv();
  let seed = 7;
  const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  env.random = rnd;
  const w = { env, rnd, free: 0, open: new Set(), tries: [], wasted: 0, rejected: 0, kill: 0 };
  const gate = gateMake && gateMake(env, { ratePerSec: 100, burst: 100, maxInflight: 200, retryAfterMs: 1000 });
  env.connect = h => {
    let gone = false, ticket = null;
    const s = { close() { if (gone) return; gone = true; w.open.delete(s); h.onClose({}); },
                die() { if (gone) return; gone = true; w.open.delete(s); h.onClose({}); } };
    w.tries.push(env.now());
    if (gate) {
      ticket = gate.admit();
      if (!ticket.ok) {
        w.rejected++;
        env.setTimer(() => { if (gone) return; gone = true; h.onError({}); h.onClose({}); }, 5);
        return s;
      }
    }
    w.free = Math.max(w.free, env.now()) + 1000 / 100;
    const late = w.free - env.now() > 5000;
    if (late) env.setTimer(() => { if (gone) return; gone = true; h.onError({}); h.onClose({}); }, 5000);
    env.setTimer(() => {
      ticket && ticket.done();
      if (late || gone) { w.wasted++; return; }
      w.open.add(s);
      h.onOpen({});
      if (w.kill) env.setTimer(s.die, w.kill);
    }, w.free - env.now());
    return s;
  };
  w.peak = from => {
    const c = {};
    let m = 0;
    for (const t of w.tries) if (t >= from) { const k = Math.floor((t - from) / 1000); m = Math.max(m, c[k] = (c[k] || 0) + 1); }
    return m;
  };
  return w;
}

function gateRig(make, o) {
  const env = clockEnv();
  const gate = make(env, { ...GATE, ...o });
  const take = () => {
    const r = gate.admit();
    ok(r && typeof r.ok === "boolean", "admit() phải trả về { ok, ... }");
    return r;
  };
  const count = n => { let c = 0; for (let i = 0; i < n; i++) if (take().ok) c++; return c; };
  return { env, gate, take, count };
}

function makeEnv(code) {
  return load(code, ["createClient", "createGate", "drain"]);
}

const TESTS = [
  { name: "start() nối ngay, và chỉ một lần", desc: "Mở app là nối ngay. Gọi start() hai lần không tạo hai vòng.", run(L) {
    const a = one(L.createClient);
    a.client.start();
    ok(a.socks.length === 1, "start() phải nối ngay, không chờ hẹn giờ.");
    a.client.start();
    ok(a.socks.length === 1, "Gọi start() lần hai mà mở thêm kết nối.");
    a.open(); a.env.run(100000); a.client.start();
    ok(a.socks.length === 1, "Đang có kết nối sống mà start() vẫn mở thêm.");
  } },
  { name: "Đang khỏe mà rớt: lần nối đầu tiên đã phải rải", desc: "Chờ random() × spreadMs, mỗi lần rút số mới.", run(L) {
    for (const r of [0.5, 0.25, 0.9]) {
      const a = one(L.createClient);
      a.client.start(); a.open(); a.env.run(100000);
      a.env.r = r; a.drop();
      ok(a.socks.length === 1, "Vừa rớt đã nối lại ngay.");
      a.next(r * 60000, "Rớt sau 100 s sống ổn, random() = " + r);
    }
    const b = one(L.createClient);
    b.client.start(); b.open(); b.env.run(40000);
    b.env.r = 0.1; b.drop(); b.next(6000, "Lần rớt thứ nhất");
    b.open(); b.env.run(b.env.now() + 40000);
    b.env.r = 0.7; b.drop(); b.next(42000, "Lần rớt thứ hai (phải rút số ngẫu nhiên mới)");
  } },
  { name: "Nối hỏng liên tiếp: backoff có trần, full jitter", desc: "Cửa sổ 1, 2, 4, 8, 16 rồi dừng ở 30 giây. Một lần đóng chỉ hẹn một lần nối.", run(L) {
    const a = one(L.createClient);
    a.client.start();
    for (const w of [1000, 2000, 4000, 8000, 16000, 30000, 30000]) { a.fail(); a.next(w / 2, "Cửa sổ backoff " + w + " ms"); }
    a.env.r = 0.1; a.fail(); a.next(3000, "random() = 0.1 với cửa sổ 30 s");
    a.env.r = 0; a.fail(); a.next(1, "random() = 0");
  } },
  { name: "Chỉ đặt lại backoff khi kết nối đã sống đủ lâu", desc: "Sống đúng stableMs là ổn. Thiếu 1 ms thì vẫn tính là hỏng.", run(L) {
    const o = { ...OPT, spreadMs: 2000 };
    const a = one(L.createClient, o);
    a.client.start();
    for (const w of [1000, 2000, 4000]) { a.fail(); a.next(w / 2, "Đang tăng backoff, cửa sổ " + w); }
    a.open(); a.env.run(a.env.now() + 29999); a.drop();
    a.next(4000, "Sống 29.999 ms rồi rớt (lần hỏng thứ 4, cửa sổ 8 s)");
    a.open(); a.env.run(a.env.now() + 30000); a.drop();
    a.next(1000, "Sống đúng 30 s rồi rớt (cửa sổ = spreadMs 2 s)");
    a.fail(); a.next(500, "Sau kết nối ổn, lần hỏng đầu quay về cửa sổ 1 s");
    a.fail(); a.next(1000, "Lần hỏng thứ hai, cửa sổ 2 s");
    a.fail(); a.next(2000, "Lần hỏng thứ ba, cửa sổ 4 s (kết nối ổn lúc trước không được tính lại)");
  } },
  { name: "Vừa mở đã rớt: cửa sổ là số lớn hơn giữa spread và backoff", desc: "Server sập lại ngay khi vừa lên thì cả đám lại rớt cùng lúc.", run(L) {
    const a = one(L.createClient);
    a.client.start(); a.open(); a.env.run(2000); a.drop();
    a.next(30000, "Sống 2 s rồi rớt, spreadMs 60 s lớn hơn backoff 1 s");
    const b = one(L.createClient, { ...OPT, spreadMs: 3000 });
    b.client.start();
    for (const w of [1000, 2000, 4000]) { b.fail(); b.next(w / 2, "Cửa sổ " + w); }
    b.open(); b.env.run(b.env.now() + 10); b.drop();
    b.next(4000, "Sống 10 ms, backoff 8 s lớn hơn spreadMs 3 s");
  } },
  { name: "Cửa sổ do server báo lúc chào", desc: "welcome.spreadMs thay cho mặc định, dùng được cả khi server chết đột ngột.", run(L) {
    const a = one(L.createClient);
    a.client.start(); a.open({ spreadMs: 8000 }); a.env.run(50000); a.drop();
    a.next(4000, "Lời chào báo spreadMs = 8000");
    a.open({}); a.env.run(a.env.now() + 50000); a.drop();
    a.next(4000, "Lời chào sau không nhắc spreadMs thì giữ số đã biết");
    a.open({ spreadMs: 200000 }); a.env.run(a.env.now() + 50000); a.drop();
    a.next(100000, "Lời chào mới báo 200 s");
    a.fail(); a.next(500, "Nối hỏng (chưa mở được) thì dùng backoff, không dùng cửa sổ rải");
  } },
  { name: "Gợi ý lúc đóng: chỉ dùng một lần, vẫn cộng ngẫu nhiên", desc: "delay = afterMs + random() × cửa sổ. Gợi ý không dính sang lần sau.", run(L) {
    const a = one(L.createClient);
    a.client.start(); a.open(); a.env.run(50000); a.drop({ spreadMs: 1000 });
    a.next(500, "Đóng có gợi ý spreadMs = 1000");
    a.open(); a.env.run(a.env.now() + 50000); a.drop();
    a.next(30000, "Lần rớt sau không có gợi ý thì quay về 60 s");
    a.open(); a.env.run(a.env.now() + 50000); a.drop({ afterMs: 5000 });
    a.next(35000, "afterMs 5 s cộng phần rải");
    a.fail({ afterMs: 7000 }); a.next(7500, "Bị từ chối, server bảo chờ 7 s: cộng thêm backoff");
    a.fail({ spreadMs: 9000 }); a.next(4500, "Bị từ chối kèm spreadMs 9 s lớn hơn backoff");
    a.fail(); a.next(2000, "Lần hỏng thứ ba không có gợi ý");
  } },
  { name: "stop() dừng hẳn, start() lại chỉ có một vòng", desc: "Đang chờ, đang bắt tay hay đang mở đều dừng được.", run(L) {
    const a = one(L.createClient);
    a.client.start(); a.open(); a.env.run(50000); a.drop(); a.client.stop(); a.env.run(500000);
    ok(a.socks.length === 1, "stop() lúc đang chờ mà vẫn nối lại.");
    const b = one(L.createClient);
    b.client.start(); b.client.stop(); b.env.run(500000);
    ok(b.last().closed === 1, "stop() lúc đang bắt tay phải đóng socket đó.");
    ok(b.socks.length === 1, "stop() lúc đang bắt tay: sự kiện đóng của socket đó làm client nối lại.");
    const c = one(L.createClient);
    c.client.start(); c.open(); c.client.stop(); c.env.run(500000);
    ok(c.last().closed === 1 && c.socks.length === 1, "stop() lúc đang mở phải đóng và không nối lại.");
    const d = one(L.createClient);
    d.client.start(); d.fail(); d.fail(); d.client.stop(); d.client.start();
    ok(d.socks.length === 2, "start() sau stop() phải nối ngay.");
    d.env.run(500000);
    ok(d.socks.length === 2, "Hẹn giờ cũ còn sống sau stop(): giờ có hai vòng nối.");
    d.fail(); d.next(500, "Sau stop() và start(), backoff bắt đầu lại từ đầu");
    const old = d.socks[0];
    old.h.onClose({}); d.env.run(d.env.now() + 500000);
    ok(d.socks.length === 3, "Sự kiện đến muộn từ socket cũ làm client mở thêm kết nối.");
  } },
  { name: "Cổng vào: token bucket", desc: "Cho dồn tối đa burst, sau đó đúng ratePerSec. Từ chối kèm retryAfterMs.", run(L) {
    const g = gateRig(L.createGate);
    ok(g.count(10) === 3, "Lúc đầu chỉ được nhận đúng burst = 3 kết nối.");
    ok(g.take().retryAfterMs === 2000, "Từ chối phải kèm retryAfterMs lấy từ opt.");
    let got = 0;
    for (let t = 30; t <= 990; t += 30) { g.env.run(t); got += g.count(1); }
    ok(got === 9, "Hỏi mỗi 30 ms trong 0,99 giây với 10/giây: phải nhận 9, bạn nhận " + got + ".");
    g.env.run(100000);
    ok(g.count(50) === 3, "Rảnh lâu cũng chỉ tích được tối đa burst token.");
    g.env.run(100150);
    ok(g.count(5) === 1, "150 ms sau khi cạn: đúng 1 token.");
    g.env.run(100200);
    ok(g.count(5) === 1, "Nửa token lẻ từ trước phải được giữ lại.");
  } },
  { name: "Cổng vào: trần số bắt tay đang dở", desc: "Đầy chỗ thì không tốn token. done() gọi hai lần chỉ trả một chỗ.", run(L) {
    const g = gateRig(L.createGate, { maxInflight: 2 });
    const a = g.take(), b = g.take();
    ok(a.ok && b.ok, "Hai kết nối đầu phải được nhận.");
    for (let i = 0; i < 5; i++) ok(!g.take().ok, "Đang có 2 bắt tay dở mà vẫn nhận thêm.");
    a.done();
    const c = g.take();
    ok(c.ok, "Trả một chỗ rồi mà không nhận: lần bị từ chối vì đầy chỗ đã ăn mất token?");
    a.done(); a.done();
    g.env.run(100000);
    ok(!g.take().ok, "done() gọi nhiều lần trả nhiều chỗ.");
    b.done(); c.done();
    ok(g.count(5) === 2, "Trả hết chỗ thì nhận lại đúng 2.");
  } },
  { name: "drain(): đóng rải đều, kèm gợi ý", desc: "Kết nối thứ i đóng ở khoảng i × overMs ÷ n. Danh sách rỗng không lỗi.", run(L) {
    const env = clockEnv(), log = [];
    const conns = Array.from({ length: 100 }, () => ({ close: info => log.push([env.now(), info]) }));
    L.drain(env, conns, { overMs: 20000, spreadMs: 700 });
    env.run(0);
    ok(log.length <= 1, "Vừa gọi drain đã đóng " + log.length + " kết nối.");
    env.run(5000);
    ok(log.length >= 24 && log.length <= 27, "Sau 1/4 thời gian nên đóng khoảng 1/4 số kết nối, bạn đóng " + log.length + ".");
    env.run(20000);
    ok(log.length === 100, "Hết overMs phải đóng đủ 100 kết nối, mỗi cái một lần. Bạn: " + log.length + ".");
    ok(log.every(([, i]) => i && i.spreadMs === 700), "close() phải kèm { spreadMs }.");
    L.drain(env, [], { overMs: 1000, spreadMs: 1 });
    env.run(30000);
  } },
  { name: "3.000 client, server khởi động lại", desc: "Không giây nào quá 100 lần nối, không bắt tay nào bị phí, 90 giây sau về đủ.", run(L) {
    const w = world(L.createClient, null);
    const env = w.env;
    for (let i = 0; i < 3000; i++) { const c = L.createClient(env, { ...OPT }); env.setTimer(() => c.start(), i * 40); }
    env.run(200000);
    ok(w.open.size === 3000, "Trước sự cố phải đủ 3.000 kết nối, đang có " + w.open.size + ".");
    w.wasted = 0;
    [...w.open].forEach(s => s.die());
    env.run(290000);
    w.note = "đỉnh " + w.peak(200000) + " lần nối/giây · " + w.wasted + " bắt tay bị phí · về được " + w.open.size + "/3000";
    this.note = w.note;
    ok(w.peak(200000) <= 100, "Có giây nhận " + w.peak(200000) + " lần nối, quá sức 100/giây.");
    ok(w.wasted === 0, w.wasted + " lần bắt tay làm cho client đã bỏ đi.");
    ok(w.open.size === 3000, "90 giây sau mới về được " + w.open.size + "/3000.");
  } },
  { name: "Server nhận rồi đá ra ngay", desc: "200 client, mỗi kết nối sống 1 giây. Backoff phải tiếp tục lớn lên.", run(L) {
    const w = world(L.createClient, null);
    w.kill = 1000;
    for (let i = 0; i < 200; i++) L.createClient(w.env, { ...OPT, spreadMs: 2000 }).start();
    w.env.run(300000);
    ok(w.tries.length <= 200 * 30, "Trong 300 giây có " + w.tries.length + " lần nối (mỗi client " + Math.round(w.tries.length / 200) + "). Backoff bị đặt lại quá sớm?");
    ok(w.tries.length >= 200 * 10, "Client gần như ngừng thử: " + w.tries.length + " lần nối.");
  } },
  { name: "Client cũ không có jitter, cổng vào phải đỡ", desc: "3.000 client gõ lại sau 1 giây. Không bắt tay nào phí, 60 giây là xong.", run(L) {
    const w = world(null, L.createGate);
    const env = w.env;
    const dumb = () => env.connect({ onOpen() {}, onError() {}, onClose() { env.setTimer(dumb, 1000); } });
    for (let i = 0; i < 3000; i++) env.setTimer(dumb, 0);
    env.run(60000);
    ok(w.wasted === 0, w.wasted + " lần bắt tay làm cho client đã bỏ đi: hàng chờ còn quá dài.");
    ok(w.open.size === 3000, "Sau 60 giây mới nối được " + w.open.size + "/3000. Cổng chặt quá, hoặc chỗ không được trả.");
  } },
];
