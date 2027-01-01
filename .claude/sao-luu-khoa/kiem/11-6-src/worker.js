    let last = "";
    const OPT = { waitMs: 5000, drainMs: 20000, abortMs: 1000, closeMs: 1000, totalMs: 28000 };
    function makeEnv(code) {
      const { createShutdown } = load(code, ["createShutdown"]);
      const log = [];
      const note = what => log.push([now(), what]);
      return {
        log,
        // res: tên, hoặc { name, ms, hang, boom: "throw" | "reject" }
        make(extra = {}, res = ["db", "kafka"]) {
          const resources = res.map(x => typeof x === "string" ? { name: x } : x).map(c => ({
            name: c.name,
            close() {
              note("close " + c.name);
              if (c.boom === "throw") throw new Error("boom");
              if (c.boom === "reject") return Promise.reject(new Error("boom"));
              if (c.hang) return new Promise(() => {});
              return sleep(c.ms || 0).then(() => { note("closed " + c.name); });
            },
          }));
          const env = { now, sleep, resources,
            setReady: v => note("ready " + v), stopFetching: () => note("stopFetching"),
            stopAccepting: () => note("stopAccepting"), closeIdle: () => note("closeIdle") };
          const sd = createShutdown(env, { ...OPT, ...extra });
          ok(sd && typeof sd.handle === "function" && typeof sd.shutdown === "function", "createShutdown() phải trả về { handle, shutdown }");
          return sd;
        },
        // một việc mất ms; bị hủy thì dừng sau rollback ms (o.deaf: lờ lệnh hủy)
        job(ms, o = {}) {
          const st = { called: false, abortedAt: null };
          st.fn = async signal => {
            st.called = true;
            if (o.deaf) { await sleep(ms); return "xong"; }
            const cancel = new Promise(r => {
              const f = () => { st.abortedAt = now(); r("abort"); };
              signal.aborted ? f() : signal.addEventListener("abort", f);
            });
            if (await Promise.race([sleep(ms).then(() => "done"), cancel]) === "abort") { await sleep(o.rollback || 0); throw new Error("aborted"); }
            return "xong";
          };
          return st;
        },
        at: t => sleep(t - now()),
      };
    }
    // bọc promise để không có lỗi nào bị bỏ rơi
    const track = p => { const s = { done: false }; s.p = Promise.resolve(p).then(v => { s.done = true; s.v = v; s.t = now(); return s; }, e => { s.done = true; s.e = e; s.t = now(); return s; }); return s; };
    const times = (e, what) => e.log.filter(x => x[1] === what).map(x => x[0]);
    const when = (e, what, t, label) => {
      const got = times(e, what);
      ok(got.length === 1, label + ": “" + what + "” phải được gọi đúng 1 lần, thực tế " + got.length + " lần");
      ok(Math.abs(got[0] - t) <= 60, label + ": “" + what + "” phải ở mốc " + t + " ms, thực tế " + got[0] + " ms");
    };
    const report = (s, aborted, stuck, failed) => {
      ok(!s.e, "shutdown() bị reject: " + (s.e && s.e.message));
      const r = s.v; last = JSON.stringify(r);
      ok(r && r.aborted === aborted && r.stuck === stuck && JSON.stringify(r.failed) === JSON.stringify(failed),
        "kết quả phải là " + JSON.stringify({ aborted, stuck, failed }) + ", nhận " + JSON.stringify(r));
    };
    const TESTS = [
      { name: "Báo trước, đóng sau", desc: "Không có việc nào: vẫn chờ đủ 5 giây rồi mới đóng cổng. Đóng kafka xong mới đóng db.",
        async run(e) { const sd = e.make({}, [{ name: "db", ms: 300 }, { name: "kafka", ms: 300 }]); const s = await track(sd.shutdown()).p;
          when(e, "ready false", 0, "lúc bắt đầu"); when(e, "stopFetching", 0, "lúc bắt đầu");
          when(e, "stopAccepting", 5000, "sau khi chờ"); when(e, "closeIdle", 5000, "sau khi chờ");
          when(e, "close kafka", 5000, "tài nguyên mở sau đóng trước"); when(e, "close db", 5300, "db sau cùng");
          report(s, 0, 0, []); } },
      { name: "Đến trong lúc lan truyền", desc: "Việc tới ở 4,8 giây vẫn được làm, có close = true, và được chờ xong. Trước khi tắt thì close = false.",
        async run(e) { const sd = e.make(); const a = await track(sd.handle(e.job(100).fn)).p;
          ok(!a.e && a.v.value === "xong" && a.v.close === false, "trước khi tắt: handle phải trả { value: \"xong\", close: false }");
          const s = track(sd.shutdown()); await e.at(4800); const j = e.job(700); const h = track(sd.handle(j.fn));
          await h.p; ok(!h.e && h.v.value === "xong", "việc đến trong lúc chờ phải được phục vụ, lại nhận lỗi: " + (h.e && h.e.message));
          ok(h.v.close === true, "đang tắt thì close phải là true"); await s.p; report(s, 0, 0, []);
          when(e, "close kafka", 5500, "chờ việc này xong"); } },
      { name: "Đóng cổng rồi thì từ chối", desc: "Sau 5 giây, việc mới bị reject với code CLOSED và không được chạy, cả khi còn đang xử nốt lẫn khi đã tắt xong.",
        async run(e) { const sd = e.make(); const long = track(sd.handle(e.job(9000).fn)); const s = track(sd.shutdown());
          for (const t of [5200, 12000]) { await e.at(t); const j = e.job(100); const h = track(sd.handle(j.fn)); await h.p;
            ok(h.e && h.e.code === "CLOSED", "lúc " + t + " ms: phải reject với code \"CLOSED\""); ok(!j.called, "lúc " + t + " ms: không được gọi fn"); }
          await s.p; await long.p; report(s, 0, 0, []); } },
      { name: "Chờ việc dở, xong là đi", desc: "Hai việc xong ở 8 và 12 giây: đóng tài nguyên lúc 12 giây, không sớm hơn, không đợi tới hết hạn.",
        async run(e) { const sd = e.make(); const x = e.job(8000), y = e.job(12000); const a = track(sd.handle(x.fn)), b = track(sd.handle(y.fn));
          const s = await track(sd.shutdown()).p; await a.p; await b.p; report(s, 0, 0, []);
          when(e, "close kafka", 12000, "ngay khi hết việc"); ok(x.abortedAt === null && y.abortedAt === null, "không việc nào được bị hủy");
          ok(!b.e && b.v.close === true, "việc bắt đầu trước nhưng xong khi đang tắt: close phải là true"); } },
      { name: "Việc lỗi vẫn đếm xong", desc: "fn ném lỗi ngay hoặc reject: lỗi giữ nguyên, bộ đếm vẫn giảm, không phải chờ tới hết hạn.",
        async run(e) { const sd = e.make(); const boom = new Error("hỏng");
          const a = track(sd.handle(() => { throw boom; })); const b = track(sd.handle(async () => { await sleep(7000); throw boom; }));
          const s = await track(sd.shutdown()).p; await a.p; await b.p;
          ok(a.e === boom && b.e === boom, "handle phải reject đúng lỗi mà fn ném ra"); report(s, 0, 0, []); when(e, "close kafka", 7000, "sau khi việc lỗi kết thúc"); } },
      { name: "Hết hạn thì hủy", desc: "Việc 60 giây bị hủy ở 25 giây (5 chờ + 20 xử nốt). Việc 12 giây vẫn xong bình thường.",
        async run(e) { const sd = e.make(); const slow = e.job(60000), fast = e.job(12000); const a = track(sd.handle(slow.fn)), b = track(sd.handle(fast.fn));
          const s = await track(sd.shutdown()).p; await a.p; await b.p; report(s, 1, 0, []);
          ok(slow.abortedAt !== null && Math.abs(slow.abortedAt - 25000) <= 60, "phải hủy ở mốc 25000 ms, thực tế " + slow.abortedAt);
          ok(fast.abortedAt === null && !b.e, "việc xong kịp hạn không được hỏng"); when(e, "close kafka", 25000, "việc đã dừng là đóng ngay"); } },
      { name: "drainMs tính từ lúc đóng cổng", desc: "drainMs = 8000: hạn xử nốt là 5 + 8 = 13 giây.",
        async run(e) { const sd = e.make({ drainMs: 8000 }); const j = e.job(60000); const a = track(sd.handle(j.fn)); const s = await track(sd.shutdown()).p; await a.p;
          report(s, 1, 0, []); ok(j.abortedAt !== null && Math.abs(j.abortedAt - 13000) <= 60, "phải hủy ở mốc 13000 ms, thực tế " + j.abortedAt); } },
      { name: "Chờ rollback rồi mới đóng", desc: "Việc cần 600 ms để dừng sau khi bị hủy: tài nguyên chỉ được đóng sau đó.",
        async run(e) { const sd = e.make(); const a = track(sd.handle(e.job(60000, { rollback: 600 }).fn)); const s = await track(sd.shutdown()).p; await a.p;
          report(s, 1, 0, []); when(e, "close kafka", 25600, "sau khi rollback xong"); } },
      { name: "Việc không nghe lời", desc: "Việc lờ lệnh hủy: chờ thêm đúng abortMs rồi vẫn đóng, báo stuck = 1.",
        async run(e) { const sd = e.make(); track(sd.handle(e.job(90000, { deaf: true }).fn)); const s = await track(sd.shutdown()).p;
          report(s, 1, 1, []); when(e, "close kafka", 26000, "hết abortMs"); } },
      { name: "Trần cho cả quá trình", desc: "waitMs = 15000 thì chỉ còn xử nốt tới 25 giây. Ba tài nguyên thì phải dừng ở 24 giây.",
        async run(e) { let sd = e.make({ waitMs: 15000 }); let j = e.job(90000); let a = track(sd.handle(j.fn)); let s = await track(sd.shutdown()).p; await a.p;
          report(s, 1, 0, []); ok(j.abortedAt !== null && Math.abs(j.abortedAt - 25000) <= 60, "waitMs 15000: phải hủy ở 25000 ms, thực tế " + j.abortedAt);
          const t0 = now(); sd = e.make({ waitMs: 15000 }, ["db", "redis", "kafka"]); j = e.job(90000); a = track(sd.handle(j.fn)); s = await track(sd.shutdown()).p; await a.p;
          report(s, 1, 0, []); ok(j.abortedAt !== null && Math.abs(j.abortedAt - t0 - 24000) <= 60, "3 tài nguyên: phải hủy sau 24000 ms, thực tế " + (j.abortedAt - t0)); } },
      { name: "Tài nguyên hỏng không chặn cái khác", desc: "Một cái treo, một cái ném lỗi, một cái reject: cái còn lại vẫn được đóng, tên ghi theo thứ tự đóng.",
        async run(e) { const sd = e.make({}, ["db", { name: "es", boom: "reject" }, { name: "redis", boom: "throw" }, { name: "kafka", hang: true }]); const s = await track(sd.shutdown()).p;
          report(s, 0, 0, ["kafka", "redis", "es"]); when(e, "close kafka", 5000, "mở sau cùng đóng trước"); when(e, "close redis", 6000, "bỏ cuộc sau closeMs"); when(e, "close db", 6000, "db vẫn được đóng"); } },
      { name: "SIGTERM lần hai khi đang chờ", desc: "Gọi lại ở 2 giây: đóng cổng và hủy ngay, vẫn chờ rollback, đóng mỗi thứ một lần, hai lời gọi cùng kết quả.",
        async run(e) { const sd = e.make(); const j = e.job(90000, { rollback: 400 }); const a = track(sd.handle(j.fn)); const s1 = track(sd.shutdown());
          await e.at(2000); const s2 = track(sd.shutdown()); await s1.p; await s2.p; await a.p; report(s1, 1, 0, []); report(s2, 1, 0, []);
          when(e, "ready false", 0, "không chạy lại từ đầu"); when(e, "stopFetching", 0, "không chạy lại từ đầu"); when(e, "stopAccepting", 2000, "thôi chờ");
          ok(j.abortedAt !== null && Math.abs(j.abortedAt - 2000) <= 60, "phải hủy ngay ở 2000 ms, thực tế " + j.abortedAt); when(e, "close kafka", 2400, "sau rollback"); when(e, "close db", 2400, "đóng một lần"); } },
      { name: "SIGTERM lần hai khi đang xử nốt", desc: "Gọi lại ở 9 giây: hủy ngay, việc lờ lệnh hủy được chờ thêm abortMs rồi bỏ.",
        async run(e) { const sd = e.make(); const j = e.job(90000); const a = track(sd.handle(j.fn)); track(sd.handle(e.job(90000, { deaf: true }).fn)); const s1 = track(sd.shutdown());
          await e.at(9000); const s2 = track(sd.shutdown()); await s1.p; await s2.p; report(s1, 2, 1, []); report(s2, 2, 1, []);
          ok(j.abortedAt !== null && Math.abs(j.abortedAt - 9000) <= 60, "phải hủy ngay ở 9000 ms, thực tế " + j.abortedAt);
          when(e, "stopAccepting", 5000, "pha trước giữ nguyên"); when(e, "close kafka", 10000, "hết abortMs"); when(e, "close db", 10000, "đóng một lần"); } },
    ];
    function metaOf() { const s = last; last = ""; return s; }
