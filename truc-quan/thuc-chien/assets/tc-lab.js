/* Bên dưới lớp vỏ: lab chạy ngay trên web.
   Code của người học chạy trong Web Worker (tách khỏi trang, dừng được nếu lặp vô hạn).
   Worker = HARNESS (đồng hồ ảo + bộ chạy kiểm tra) + phần riêng của bài (makeEnv, TESTS, metaOf).

   TC.mountLab({
     el: "#ide", key: "lab-1-1", file: "lab.js",
     start: "...code ban đầu...", solution: "...lời giải...",
     worker: function () { /* thân hàm: định nghĩa makeEnv(code), TESTS = [...], metaOf(env) (tùy chọn) *\/ },
   });
   Trong phần riêng có sẵn: NOW, now(), sleep(ms), ok(điều_kiện, thông_báo), drive(promise). */
(function () {
  function HARNESS() {
    let NOW = 0, SEQ = 0, timers = [];
    const now = () => NOW;
    const sleep = ms => new Promise(r => timers.push({ t: NOW + Math.max(0, +ms || 0), s: SEQ++, r }));
    const ch = new MessageChannel(); let pend = null;
    ch.port1.onmessage = () => { const p = pend; pend = null; p && p(); };
    const tick = () => new Promise(r => { pend = r; ch.port2.postMessage(0); });
    const ok = (c, msg) => { if (!c) throw { fail: msg }; };

    // Chạy một promise trên đồng hồ ảo: nhả microtask, rồi tua tới hẹn giờ kế tiếp
    async function drive(promise, limit = 400000) {
      let done = false, val, err;
      promise.then(v => { done = true; val = v; }, e => { done = true; err = e; });
      let idle = 0;
      for (let i = 0; i < limit; i++) {
        await tick();
        if (done) { if (err) throw err; return val; }
        if (!timers.length) { if (++idle > 3) throw { hang: true }; continue; }
        idle = 0;
        timers.sort((a, b) => a.t - b.t || a.s - b.s);
        const x = timers.shift(); NOW = x.t; x.r();
      }
      throw { loop: true };
    }

    // Nạp code người học thành một hàm: load(code, ["tên_hàm"], {biến_môi_trường})
    function load(code, names, envVars = {}) {
      const keys = Object.keys(envVars);
      const fn = new Function(...keys, '"use strict";\n' + code + "\n;return {" +
        names.map(n => n + ": typeof " + n + ' === "function" ? ' + n + " : null").join(",") + "};");
      const got = fn(...keys.map(k => envVars[k]));
      names.forEach(n => { if (!got[n]) throw new Error("Không tìm thấy hàm " + n + "()."); });
      return got;
    }

    onmessage = async ({ data: code }) => {
      const results = [];
      for (const T of TESTS) {
        NOW = 0; SEQ = 0; timers = [];
        let env;
        try { env = makeEnv(code); }
        catch (x) { postMessage({ fatal: "Code lỗi khi nạp: " + (x && x.message || x) }); return; }
        const r = { name: T.name, desc: T.desc };
        try { await drive(Promise.resolve().then(() => T.run(env))); r.ok = true; }
        catch (x) {
          r.ok = false;
          r.msg = x && x.fail ? x.fail
            : x && x.hang ? "Có lời gọi bị treo mãi: nó chờ một thứ không bao giờ xong."
            : x && x.loop ? "Chạy quá lâu: có vòng lặp không dừng?"
            : "Lỗi khi chạy: " + (x && x.message || String(x));
        }
        try { r.meta = typeof metaOf === "function" ? metaOf(env) : ""; } catch (e) { r.meta = ""; }
        results.push(r);
      }
      postMessage({ results });
    };
  }

  const bodyOf = f => { const s = f.toString(); return s.slice(s.indexOf("{") + 1, s.lastIndexOf("}")); };

  window.TC = window.TC || {};
  TC.mountLab = opt => {
    const host = typeof opt.el === "string" ? document.querySelector(opt.el) : opt.el;
    const n = opt.ntests || "các";
    host.classList.add("ide");
    host.innerHTML = `
      <div class="ide-bar">
        <span class="ide-file">${opt.file || "lab.js"}</span>
        <button class="cbtn run">▶ Chạy kiểm tra</button>
        <button class="cbtn reset">↺ Code ban đầu</button>
        <button class="cbtn sol">Xem lời giải</button>
      </div>
      <div class="ide-ed"><pre class="ln" aria-hidden="true"></pre><textarea spellcheck="false" autocomplete="off" autocapitalize="off" aria-label="Ô viết code"></textarea></div>
      <div class="ide-out"><div class="muted">Bấm <b>▶ Chạy kiểm tra</b> (hoặc Ctrl+Enter) để chạy ${n} bài kiểm tra trên code của bạn.</div></div>`;
    const ta = host.querySelector("textarea"), ln = host.querySelector(".ln"), out = host.querySelector(".ide-out");
    const KEY = opt.key || "lab";
    const src = bodyOf(HARNESS) + "\n" + bodyOf(opt.worker);
    let stored = null; try { stored = sessionStorage.getItem(KEY); } catch (e) {}
    ta.value = stored || opt.start;
    const sync = () => {
      ln.textContent = ta.value.split("\n").map((_, i) => i + 1).join("\n");
      ta.style.height = "auto"; ta.style.height = Math.max(420, ta.scrollHeight) + "px";
      try { sessionStorage.setItem(KEY, ta.value); } catch (e) {}
    };
    ta.addEventListener("input", sync);
    ta.addEventListener("keydown", e => {
      if (e.key === "Tab") { e.preventDefault(); ta.setRangeText("  ", ta.selectionStart, ta.selectionEnd, "end"); sync(); }
      else if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); run(); }
      else if (e.key === "Enter") {
        const a = ta.selectionStart, line = ta.value.slice(0, a).split("\n").pop();
        const ind = line.match(/^\s*/)[0] + (/[{(\[]\s*$/.test(line) ? "  " : "");
        e.preventDefault(); ta.setRangeText("\n" + ind, a, ta.selectionEnd, "end"); sync();
      }
    });
    sync();

    const esc = TC.esc || (x => String(x));
    let worker = null;
    function run() {
      if (worker) worker.terminate();
      out.innerHTML = `<div class="muted">Đang chạy ${n} bài kiểm tra…</div>`;
      worker = new Worker(URL.createObjectURL(new Blob([src], { type: "text/javascript" })));
      const kill = setTimeout(() => {
        worker.terminate(); worker = null;
        out.innerHTML = '<div class="tc bad"><span class="ic">✕</span><span class="nm">Quá 5 giây không xong</span><span class="dt">Code có thể đang lặp vô hạn (ví dụ một vòng <code>while</code> không bao giờ dừng).</span></div>';
      }, 5000);
      worker.onmessage = ({ data }) => {
        clearTimeout(kill); worker.terminate(); worker = null;
        if (data.fatal) { out.innerHTML = `<div class="tc bad"><span class="ic">✕</span><span class="nm">${esc(data.fatal)}</span></div>`; return; }
        const pass = data.results.filter(r => r.ok).length, all = data.results.length;
        out.innerHTML = `<div class="sum">${pass === all ? "🎉 " : ""}Qua ${pass}/${all} bài kiểm tra</div>` +
          data.results.map((r, i) => `<div class="tc ${r.ok ? "ok" : "bad"}"><span class="ic">${r.ok ? "✓" : "✕"}</span>` +
            `<span class="nm">${i + 1}. ${esc(r.name)}</span><span class="dt">${esc(r.ok ? r.desc : r.msg)}</span>` +
            (r.meta ? `<span class="mt">${esc(r.meta)}</span>` : "") + `</div>`).join("");
      };
      worker.onerror = ev => {
        clearTimeout(kill);
        out.innerHTML = `<div class="tc bad"><span class="ic">✕</span><span class="nm">Lỗi cú pháp</span><span class="dt">${esc(ev.message)}</span></div>`;
        ev.preventDefault();
      };
      worker.postMessage(ta.value);
    }
    host.querySelector(".run").onclick = run;
    host.querySelector(".reset").onclick = () => { if (confirm("Xóa code hiện tại và trở về code ban đầu?")) { ta.value = opt.start; sync(); } };
    host.querySelector(".sol").onclick = () => { if (confirm("Thay code hiện tại bằng lời giải mẫu?")) { ta.value = opt.solution; sync(); } };
    return { run, editor: ta, output: out };
  };
})();
