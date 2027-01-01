    let meta = "";
    function rng(seed) { return () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
    function makeEnv(code) {
      meta = "";
      const { makeCache } = load(code, ["makeCache"]);
      const E = { t: 1000, calls: 0, script: [] };
      E.cache = (o = {}, seed = 7) => {
        const rand = rng(seed);
        const makeDict = () => {
          const at = new Map(), keys = [], vals = [];
          return {
            get size() { return keys.length; },
            has(k) { return at.has(k); },
            get(k) { return at.has(k) ? vals[at.get(k)] : undefined; },
            set(k, v) { if (at.has(k)) vals[at.get(k)] = v; else { at.set(k, keys.length); keys.push(k); vals.push(v); } return this; },
            delete(k) { if (!at.has(k)) return false; const i = at.get(k), lk = keys.pop(), lv = vals.pop(); at.delete(k); if (i < keys.length) { keys[i] = lk; vals[i] = lv; at.set(lk, i); } return true; },
            randomKey() { ok(++E.calls < 200000, "randomKey() bị gọi quá nhiều: có vòng lặp không dừng?"); if (E.script.length && at.has(E.script[0])) return E.script.shift(); return keys.length ? keys[Math.floor(rand() * keys.length)] : undefined; },
          };
        };
        return makeCache({ maxmemory: 100, policy: "allkeys-lru", samples: 5, now: () => E.t, makeDict, ...o });
      };
      return E;
    }
    const oom = (f, what) => { let msg = null; try { f(); } catch (x) { msg = String(x && x.message); } ok(msg !== null, what + ": phải ném lỗi OOM"); ok(msg.includes("OOM"), what + ": thông báo lỗi phải chứa 'OOM', nhận: " + msg); };
    const eq = (got, want, what) => ok(got === want, what + ": nhận " + JSON.stringify(got) + ", phải là " + JSON.stringify(want));
    const stat = (c, want, what) => { const i = c.info(); for (const k in want) eq(i[k], want[k], what + " · info()." + k); };
    const fill = (c, names, size = 1, ttl) => names.forEach(n => c.set(n, "x".repeat(size), ttl));
    const nums = (p, n) => Array.from({ length: n }, (_, i) => p + i);

    function zipfRun(e, samples, seed) {
      const c = e.cache({ maxmemory: 100, samples }, seed), exact = new Map(), rand = rng(seed + 100);
      let hit = 0, best = 0; const N = 6000;
      for (let i = 0; i < N; i++) {
        // key "nóng" chiếm phần lớn lượt đọc, và tập nóng đổi dần theo thời gian
        const rank = Math.floor(Math.pow(1000, rand())) - 1;
        const key = "k" + ((rank + Math.floor(i / 1000) * 150) % 1000);
        const v = c.get(key);
        if (v === undefined) c.set(key, "v"); else { eq(v, "v", "giá trị của " + key); hit++; }
        if (exact.has(key)) { best++; exact.delete(key); }
        else if (exact.size > 100) exact.delete(exact.keys().next().value);
        exact.set(key, 1);
      }
      ok(c.info().keys <= 101, "cache phải giữ tối đa 101 key, đang giữ " + c.info().keys);
      return { got: hit / N, best: best / N };
    }
    const pc = x => (x * 100).toFixed(1) + "%";

    const TESTS = [
      { name: "Đọc, ghi, xóa", desc: "get trả đúng giá trị (cả chuỗi rỗng), không có thì undefined. del trả true/false.",
        run(e) { const c = e.cache(); eq(c.get("a"), undefined, "get key chưa có"); c.set("a", "1"); c.set("b", ""); eq(c.get("a"), "1", "get a"); eq(c.get("b"), "", "get b (chuỗi rỗng)"); eq(c.del("a"), true, "del a"); eq(c.del("a"), false, "del a lần hai"); eq(c.get("a"), undefined, "get sau del"); stat(c, { keys: 1, used: 0 }, "cuối"); } },
      { name: "Hết hạn lười", desc: "Key sống tới trước mốc, từ đúng mốc thì coi như không có. Chưa ai chạm thì nó vẫn chiếm bộ nhớ.",
        run(e) { const c = e.cache(); c.set("a", "xxx", 50); c.set("b", "yy", 50); c.set("c", "z"); e.t += 49; eq(c.get("a"), "xxx", "trước mốc 1 ms"); e.t += 1; stat(c, { keys: 3, used: 6, expired: 0 }, "tới mốc, chưa ai đọc"); eq(c.get("a"), undefined, "đúng mốc hết hạn"); stat(c, { keys: 2, used: 3, expired: 1 }, "sau khi đọc a"); eq(c.del("b"), false, "del key đã hết hạn"); stat(c, { keys: 1, used: 1, expired: 2, evicted: 0 }, "sau del b"); e.t += 1e9; eq(c.get("c"), "z", "key không có TTL"); } },
      { name: "SET thay cả TTL", desc: "Ghi đè không kèm TTL thì key sống mãi. Ghi đè kèm TTL mới thì tính lại từ lúc ghi.",
        run(e) { const c = e.cache(); c.set("a", "1", 100); c.set("b", "1", 100); e.t += 80; c.set("a", "2"); c.set("b", "2", 100); e.t += 80; eq(c.get("a"), "2", "a đã bỏ TTL"); eq(c.get("b"), "2", "b có TTL mới, mới qua 80 ms"); e.t += 20; eq(c.get("b"), undefined, "b hết TTL mới"); eq(c.get("a"), "2", "a vẫn còn"); c.set("a", "3", 10); e.t += 10; eq(c.get("a"), undefined, "a được đặt TTL trở lại"); } },
      { name: "Đếm bộ nhớ đúng", desc: "used là tổng độ dài các giá trị đang giữ. Ghi đè phải trừ bản cũ.",
        run(e) { const c = e.cache(); c.set("a", "x".repeat(30)); c.set("b", "x".repeat(20)); c.set("a", "x".repeat(5)); stat(c, { keys: 2, used: 25 }, "sau ghi đè nhỏ hơn"); c.set("a", "x".repeat(40), 10); stat(c, { keys: 2, used: 60 }, "sau ghi đè lớn hơn"); c.del("b"); stat(c, { keys: 1, used: 40 }, "sau del"); for (let i = 0; i < 20; i++) c.set("a", "x".repeat(40)); stat(c, { keys: 1, used: 40, evicted: 0 }, "ghi đè 20 lần"); } },
      { name: "Dọn chỗ trước khi ghi", desc: "Như Redis: còn used > maxmemory thì đuổi, rồi mới ghi. Bằng đúng maxmemory thì chưa đuổi. Một lần ghi có thể phải đuổi nhiều key.",
        run(e) { const c = e.cache({ maxmemory: 100 }); fill(c, nums("k", 10), 10); stat(c, { keys: 10, used: 100, evicted: 0 }, "vừa đầy"); c.set("big", "x".repeat(80)); stat(c, { keys: 11, used: 180, evicted: 0 }, "lần ghi này được vượt trần"); c.set("s", "x"); ok(c.info().used <= 101, "trước khi ghi 's' phải đuổi cho tới khi used ≤ 100, rồi cộng thêm 1: used đang là " + c.info().used); eq(c.get("s"), "x", "key vừa ghi phải còn"); ok(c.info().evicted >= 1, "phải có key bị đuổi"); const d = e.cache({ maxmemory: 10, samples: 40 }); fill(d, nums("k", 10), 1); d.set("big", "x".repeat(30)); fill(d, ["s"]); ok(d.info().used <= 11, "đuổi một key chưa đủ: used = " + d.info().used + ", phải ≤ 11"); } },
      { name: "Đuổi key cũ nhất trong mẫu", desc: "Nạn nhân là key lâu không dùng nhất trong số các key randomKey() trả về, không phải cũ nhất toàn cache.",
        run(e) { const c = e.cache({ maxmemory: 5, samples: 3 }); fill(c, ["a", "b", "c", "d", "e", "f"]); e.script = ["e", "c", "d"]; c.set("g", "x"); eq(c.get("c"), undefined, "mẫu là e, c, d nên c bị đuổi"); for (const k of ["a", "b", "d", "e", "f", "g"]) eq(c.get(k), "x", k + " phải còn"); stat(c, { keys: 6, evicted: 1 }, "cuối"); } },
      { name: "Đọc và ghi đè làm key trẻ lại", desc: "Thứ tự dùng tính theo lần get trúng và set gần nhất, kể cả khi nhiều lệnh rơi vào cùng một mili giây.",
        run(e) { const c = e.cache({ maxmemory: 4, samples: 3 }); fill(c, ["a", "b", "c", "d"]); eq(c.get("a"), "x", "get a"); c.set("b", "x"); c.set("e", "x"); e.script = ["a", "b", "c"]; c.set("n", "x"); eq(c.get("c"), undefined, "a vừa đọc, b vừa ghi đè: c là cũ nhất trong mẫu"); eq(c.get("a"), "x", "a"); eq(c.get("b"), "x", "b"); } },
      { name: "Đúng samples lần lấy mẫu", desc: "Mỗi lần đuổi gọi randomKey() đúng samples lần, dù cache có 50 hay 2.000 key. Không đuổi thì không gọi.",
        run(e) { for (const [n, s] of [[50, 5], [2000, 5], [200, 12], [30, 1]]) { const c = e.cache({ maxmemory: n - 1, samples: s }); e.calls = 0; fill(c, nums("k", n)); eq(e.calls, 0, n + " key, chưa vượt trần: số lần gọi randomKey"); c.set("one", "x"); eq(e.calls, s, "một lần đuổi với samples = " + s + ": số lần gọi randomKey"); stat(c, { evicted: 1, keys: n }, "samples = " + s); } } },
      { name: "noeviction: ghi lỗi, đọc vẫn chạy", desc: "Vượt trần thì set ném lỗi OOM và không đổi gì. get, del vẫn chạy. Xóa bớt thì ghi lại được.",
        run(e) { const c = e.cache({ maxmemory: 10, policy: "noeviction" }); fill(c, ["a", "b"], 5); c.set("c", "xxx", 1000); oom(() => c.set("d", "x"), "ghi key mới"); oom(() => c.set("a", "y"), "ghi đè"); eq(c.get("a"), "xxxxx", "a không đổi"); eq(c.get("d"), undefined, "d không được ghi"); stat(c, { keys: 3, used: 13, evicted: 0 }, "sau lỗi"); eq(c.del("b"), true, "del vẫn chạy"); c.set("d", "x"); eq(c.get("d"), "x", "ghi lại được sau khi xóa"); } },
      { name: "volatile-lru chỉ đuổi key có TTL", desc: "Một key có TTL lẫn giữa 200 key không TTL vẫn bị chọn. Hết ứng viên thì ghi lỗi như noeviction.",
        run(e) { const c = e.cache({ maxmemory: 200, policy: "volatile-lru" }); fill(c, nums("p", 200)); c.set("t", "x", 100000); c.set("u", "x"); eq(c.get("t"), undefined, "t là key duy nhất có TTL"); eq(c.get("p0"), "x", "p0 không có TTL, phải còn"); stat(c, { evicted: 1, keys: 201 }, "sau một lần đuổi"); oom(() => c.set("v", "x"), "không còn key có TTL"); stat(c, { keys: 201, used: 201 }, "sau lỗi"); } },
      { name: "TTL không để lại rác", desc: "del, đuổi và ghi đè bỏ TTL phải gỡ key khỏi danh sách TTL, nếu không lần lấy mẫu sau trúng key ma.",
        run(e) { const c = e.cache({ maxmemory: 3, policy: "volatile-lru", samples: 4 }); fill(c, nums("g", 4), 1, 100000); c.del("g0"); c.del("g1"); c.set("g2", "x"); c.del("g3"); fill(c, ["a", "b", "c"]); oom(() => c.set("z", "x"), "không key nào còn TTL"); eq(c.get("g2"), "x", "g2 đã bỏ TTL nên không bị đuổi"); c.del("a"); c.set("t", "x", 100000); c.set("w", "x"); eq(c.get("t"), undefined, "t bị đuổi"); e.calls = 0; eq(c.activeExpire(), 0, "activeExpire"); eq(e.calls, 0, "không còn key có TTL thì không lấy mẫu"); } },
      { name: "Quét định kỳ dừng đúng lúc", desc: "Mỗi vòng lấy 20 key có TTL. Quá 10% đã hết hạn thì thêm vòng nữa, tối đa 16 vòng. Key không TTL không bị đụng.",
        run(e) { let c = e.cache({ maxmemory: 10000 }); eq(c.activeExpire(), 0, "cache rỗng"); fill(c, nums("p", 500)); fill(c, nums("t", 100), 1, 5000); e.calls = 0; eq(c.activeExpire(), 0, "chưa key nào hết hạn"); eq(e.calls, 20, "chưa key nào hết hạn: một vòng 20 mẫu"); for (const [dead, rounds] of [[2, 1], [3, 2]]) { c = e.cache({ maxmemory: 10000 }); fill(c, nums("d", dead), 1, 10); fill(c, nums("l", 100), 1, 5000); e.t += 10; const live = nums("l", 100); e.script = [...nums("d", dead), ...live.slice(0, 20 - dead), ...live.slice(20, 40)]; e.calls = 0; eq(c.activeExpire(), dead, dead + " key hết hạn trong mẫu"); eq(e.calls, rounds * 20, dead + "/20 hết hạn: số mẫu đã lấy"); e.script = []; } c = e.cache({ maxmemory: 10000 }); fill(c, nums("d", 1000), 1, 10); fill(c, nums("p", 50)); e.t += 10; eq(c.activeExpire(), 320, "1.000 key hết hạn, tối đa 16 vòng × 20"); stat(c, { keys: 730, used: 730, expired: 320 }, "sau một lượt quét"); fill(c, ["late"], 1, 10); c = e.cache(); fill(c, nums("d", 7), 1, 10); e.t += 10; eq(c.activeExpire(), 7, "chỉ còn 7 key"); stat(c, { keys: 0, used: 0, expired: 7 }, "dọn sạch"); } },
      { name: "Gần bằng LRU chính xác", desc: "6.000 lượt đọc, 1.000 key, cache giữ 101 key, tập nóng đổi dần. samples = 5 kém LRU chính xác không quá 2,5 điểm; samples = 1 kém rõ.",
        run(e) { const five = zipfRun(e, 5, 1), ten = zipfRun(e, 10, 1), one = zipfRun(e, 1, 1); meta = "trúng: chính xác " + pc(five.best) + " · 10 mẫu " + pc(ten.got) + " · 5 mẫu " + pc(five.got) + " · 1 mẫu " + pc(one.got); ok(five.got >= five.best - 0.025, "samples = 5 trúng " + pc(five.got) + ", LRU chính xác " + pc(five.best)); ok(ten.got >= ten.best - 0.02, "samples = 10 trúng " + pc(ten.got) + ", LRU chính xác " + pc(ten.best)); ok(one.got <= one.best - 0.04, "samples = 1 trúng " + pc(one.got) + ": lấy một mẫu mà gần bằng LRU chính xác " + pc(one.best) + " thì samples chưa được dùng"); } },
    ];
    function metaOf() { return meta; }
