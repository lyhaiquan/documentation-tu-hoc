    /* ---------- lệnh bộ nhớ: mỗi lệnh chỉ là một "phiếu", bộ liệt kê mới chạy nó ---------- */
    const op = (k, a, v) => ({ phieu: 1, k, a, v });
    const kiemO = a => ok(typeof a === "string", "địa chỉ phải là chuỗi như \"co\", \"seq\", \"flag\" + i; đang là " + String(a));
    const kiemV = v => ok(typeof v === "number" && Number.isFinite(v), "giá trị ghi phải là một số, đang là " + (v && v.phieu ? "một lệnh chưa yield (thiếu yield?)" : String(v)));
    const API = {
      load: a => (kiemO(a), op("load", a)), loadAcq: a => (kiemO(a), op("loadAcq", a)),
      store: (a, v) => (kiemO(a), kiemV(v), op("store", a, v)), storeRel: (a, v) => (kiemO(a), kiemV(v), op("storeRel", a, v)),
      mb: () => op("mb"), rmb: () => op("rmb"), wmb: () => op("wmb"),
    };
    const TEN = ["send", "recv", "seqWrite", "seqRead", "lock", "unlock"];
    let soTT = 0;
    function makeEnv(code) { return { fns: load(code, TEN, API) }; }

    /* ---------- liệt kê mọi kết quả ----------
       yeu = false: x86-TSO (store buffer xả đúng thứ tự, không đọc bản cũ).
       yeu = true : máy yếu (xả không theo thứ tự; lệnh xóa bản cũ trong cache tới trễ). */
    const chep = s => ({ mem: { ...s.mem }, buf: s.buf.map(b => b.slice()), ep: s.ep.slice(), cu: s.cu.map(c => ({ ...c })), h: s.h.map(x => x.slice()), cs: s.cs });
    const dauTT = (n, mem) => ({ mem: { ...mem }, buf: Array.from({ length: n }, () => []), ep: Array(n).fill(0), cu: Array.from({ length: n }, () => ({})), h: Array.from({ length: n }, () => []), cs: 0 });
    const doc = (o, a) => (a in o ? o[a] : 0);
    const xaDuoc = (b, k, yeu) => {
      if (k === 0) return true;
      if (!yeu) return false;
      const x = b[k];
      if (x.r) return false;                                  // storeRel chờ mọi lệnh ghi trước nó
      for (let j = 0; j < k; j++) if (b[j].a === x.a || b[j].e < x.e) return false;   // cùng ô; hoặc đứng trước wmb
      return true;
    };
    function xa(s, i, k, yeu) {
      const t = chep(s), x = t.buf[i].splice(k, 1)[0], truoc = doc(t.mem, x.a);
      t.mem[x.a] = x.v;
      delete t.cu[i][x.a];
      if (yeu && truoc !== x.v) t.cu.forEach((c, j) => { if (j !== i && !(x.a in c)) c[x.a] = truoc; });
      if (!t.buf[i].length) t.ep[i] = 0;
      return [t, "CPU" + i + " xả " + x.a + "=" + x.v + " vào RAM"];
    }
    /* mọi cách CPU i làm lệnh p: [trạng thái mới, dòng mô tả] */
    function lam(s, i, p, yeu) {
      const ten = "CPU" + i + " ";
      if (p.k === "load" || p.k === "loadAcq") {
        const ra = (v, ghiChu, xoaCu) => {
          const t = chep(s);
          if (xoaCu) delete t.cu[i][p.a];
          if (p.k === "loadAcq") t.cu[i] = {};
          t.h[i].push(v);
          return [t, ten + p.k + " " + p.a + " → " + v + ghiChu];
        };
        const b = s.buf[i];
        for (let k = b.length - 1; k >= 0; k--) if (b[k].a === p.a) return [ra(b[k].v, " (từ store buffer của mình)")];
        if (p.a in s.cu[i]) return [ra(s.cu[i][p.a], " (BẢN CŨ)"), ra(doc(s.mem, p.a), "", true)];
        return [ra(doc(s.mem, p.a), "")];
      }
      const t = chep(s);
      t.h[i].push(".");
      if (p.k === "store" || p.k === "storeRel") {
        t.buf[i].push({ a: p.a, v: p.v, e: t.ep[i], r: p.k === "storeRel" ? 1 : 0 });
        return [[t, ten + p.k + " " + p.a + "=" + p.v + " (vào store buffer)"]];
      }
      if (p.k === "mb") { if (t.buf[i].length) return []; t.cu[i] = {}; }
      else if (p.k === "rmb") t.cu[i] = {};
      else if (p.k === "wmb") { if (yeu && t.buf[i].length) t.ep[i]++; }
      else if (p.k === "vao") { t.cs++; return [[t, ten + "VÀO vùng găng"]]; }
      else if (p.k === "ra") { t.cs--; return [[t, ten + "ra khỏi vùng găng"]]; }
      return [[t, ten + p.k + "()"]];
    }
    function boChay(prog) {
      const nho = new Map();
      return (i, h) => {                                      // lệnh đang chờ của CPU i sau khi đã nhận các giá trị h
        const key = i + ":" + h.join(",");
        let r = nho.get(key);
        if (!r) {
          const g = prog[i]();
          ok(g && typeof g.next === "function", "các hàm phải khai báo bằng function* (generator)");
          r = g.next();
          for (const v of h) r = g.next(v === "." ? undefined : v);
          if (!r.done) ok(r.value && r.value.phieu, "chỉ được yield một lệnh bộ nhớ (load, store, loadAcq, storeRel, mb, rmb, wmb); thiếu yield* hay yield sai thứ?");
          nho.set(key, r);
        }
        return r;
      };
    }
    /* Duyệt theo chiều rộng mọi trạng thái, nên lịch lỗi tìm được là lịch ngắn nhất.
       tran: số lệnh tối đa mỗi CPU (vòng chờ quay quá số đó thì bỏ nhánh, không tính là lỗi). */
    function lietKe(prog, { yeu = true, mem = {}, tran = 16, cuoi, ghiKetQua } = {}) {
      const lenh = boChay(prog), n = prog.length, goc = dauTT(n, mem), thay = new Set(), kq = new Set();
      const q = [[goc, null, ""]];
      const vet = node => { const d = []; while (node && node[1]) { d.push(node[2]); node = node[1]; } return d.reverse().join(" · "); };
      thay.add(JSON.stringify(goc));
      for (let dau = 0; dau < q.length; dau++) {
        const node = q[dau], s = node[0];
        ok(q.length < 200000, "quá nhiều trạng thái: code có lệnh ghi hay vòng lặp thừa?");
        const ds = [];
        let xong = true;
        for (let i = 0; i < n; i++) {
          const r = lenh(i, s.h[i]);
          if (!r.done) {
            xong = false;
            const p = r.value;
            if (p.k === "sai") return { loi: p.a, lich: vet(node) };
            if (p.k === "vao" && s.cs > 0) return { loi: "hai CPU cùng ở trong vùng găng", lich: vet([null, node, "CPU" + i + " VÀO vùng găng"]) };
            if (s.h[i].length < (tran[i] || tran)) ds.push(...lam(s, i, p, yeu));
          }
          s.buf[i].forEach((_, k) => { if (xaDuoc(s.buf[i], k, yeu)) ds.push(xa(s, i, k, yeu)); });
        }
        if (xong && s.buf.every(b => !b.length)) {
          if (ghiKetQua) kq.add(ghiKetQua(Array.from({ length: n }, (_, i) => lenh(i, s.h[i]).value), s.mem));
          if (cuoi) { const e = cuoi(s.mem); if (e) return { loi: e, lich: vet(node) }; }
        }
        for (const [t, mo] of ds) {
          const key = JSON.stringify(t);
          if (!thay.has(key)) { thay.add(key); q.push([t, node, mo]); }
        }
      }
      soTT += thay.size;
      return { kq: [...kq].sort(), soTrangThai: thay.size };
    }
    /* chạy nhiều lịch ngẫu nhiên tới cùng: phát hiện code treo */
    function tienBo(prog, mem) {
      const lenh = boChay(prog), n = prog.length;
      for (let hat = 1; hat <= 60; hat++) {
        let x = hat * 7919;
        const R = m => ((x = (Math.imul(x, 1103515245) + 12345) >>> 0) >>> 16) % m;
        let s = dauTT(n, mem);
        for (let buoc = 0; ; buoc++) {
          const ds = [];
          let xong = true;
          for (let i = 0; i < n; i++) {
            const r = lenh(i, s.h[i]);
            if (!r.done && r.value.k !== "sai") { xong = false; ds.push(...lam(s, i, r.value, true)); }
            s.buf[i].forEach((_, k) => { if (xaDuoc(s.buf[i], k, true)) ds.push(xa(s, i, k, true)); });
          }
          if (xong) break;
          ok(buoc < 250 && ds.length, "có lịch chạy không bao giờ xong: vòng chờ không thấy điều nó đợi (điều kiện chờ sai?)");
          s = ds[R(ds.length)][0];
        }
      }
    }

    /* ---------- chương trình kiểm: ba bài tập ---------- */
    const sai = m => ({ phieu: 1, k: "sai", a: m }), VAO = op("vao"), RA = op("ra");
    const kbGui = f => ({
      prog: [function* () { yield* f.send(42); }, function* () { const v = yield* f.recv(); if (v !== 42) yield sai("recv() trả " + v + " dù cờ đã báo có dữ liệu; phải là 42"); }],
      tran: 8,
    });
    const kbSeq = (f, lan) => ({
      prog: [
        function* () { for (let v = 1; v <= lan; v++) yield* f.seqWrite(v, v); },
        function* () { const r = yield* f.seqRead(); if (!Array.isArray(r) || r[0] !== r[1]) yield sai("seqRead() trả bản rách: a = " + (r && r[0]) + ", b = " + (r && r[1])); },
      ],
      tran: lan === 1 ? [9, 14] : [14, 10],
    });
    const kbPet = f => ({
      prog: [0, 1].map(i => function* () {
        yield* f.lock(i);
        yield VAO;
        const c = yield op("load", "dem");
        yield op("store", "dem", c + 1);
        yield RA;
        yield* f.unlock(i);
      }),
      tran: 15,
      cuoi: m => (doc(m, "dem") === 2 ? "" : "dem = " + doc(m, "dem") + " sau hai lần cộng trong vùng găng: CPU vào sau đọc dem cũ"),
    });
    function kiem(kb, yeu) {
      const r = lietKe(kb.prog, { yeu, tran: kb.tran, cuoi: kb.cuoi });
      ok(!r.loi, (yeu ? "máy yếu: " : "x86-TSO: ") + r.loi + " || Lịch gây lỗi: " + r.lich);
    }
    /* chạy một mình, không ai chen: đếm giá rào của một lời gọi */
    function motMinh(g, mem) {
      let v, gia = 0;
      for (let k = 0; k < 40; k++) {
        const r = g.next(v);
        if (r.done) return { kq: r.value, gia };
        const p = r.value;
        ok(p && p.phieu, "chỉ được yield một lệnh bộ nhớ");
        gia += { mb: 3, rmb: 1, wmb: 1, loadAcq: 1, storeRel: 1 }[p.k] || 0;
        v = p.k === "load" || p.k === "loadAcq" ? doc(mem, p.a) : undefined;
        if (p.k === "store" || p.k === "storeRel") mem[p.a] = p.v;
      }
      ok(false, "chạy một mình mà không xong: vòng chờ không bao giờ thoát");
    }
    function giaRao(f) {
      const m = {}, l = [];
      const chay = (ten, g, tran) => { const r = motMinh(g, m); l.push([ten, r.gia, tran]); return r.kq; };
      chay("send", f.send(42), 1);
      ok(chay("recv", f.recv(), 1) === 42, "recv() chạy sau send(42) phải trả 42");
      chay("seqWrite", f.seqWrite(1, 1), 2);
      const r = chay("seqRead", f.seqRead(), 2);
      ok(Array.isArray(r) && r[0] === 1 && r[1] === 1, "seqRead() sau seqWrite(1, 1) phải trả [1, 1]");
      chay("lock", f.lock(0), 5);
      chay("unlock", f.unlock(0), 1);
      return l;
    }
    function metaOf() { return soTT ? "đã duyệt " + soTT + " trạng thái (cộng dồn)" : ""; }

    const TESTS = [
      { name: "chạy một mình", desc: "Không ai chen: recv thấy 42, seqRead thấy [1, 1], khóa lấy và nhả được.",
        run(e) { giaRao(e.fns); } },
      { name: "send/recv trên x86-TSO", desc: "Thấy cờ thì phải thấy dữ liệu.",
        run(e) { kiem(kbGui(e.fns), false); } },
      { name: "send/recv trên máy yếu", desc: "Cả người ghi lẫn người đọc đều phải giữ thứ tự.",
        run(e) { kiem(kbGui(e.fns), true); } },
      { name: "seqlock trên x86-TSO", desc: "Người đọc không bao giờ trả bản rách.",
        run(e) { kiem(kbSeq(e.fns, 1), false); kiem(kbSeq(e.fns, 2), false); } },
      { name: "seqlock trên máy yếu: một lần ghi", desc: "seq lẻ phải tới trước dữ liệu, dữ liệu trước seq chẵn; hai lần đọc seq phải kẹp được dữ liệu.",
        run(e) { kiem(kbSeq(e.fns, 1), true); } },
      { name: "seqlock trên máy yếu: hai lần ghi", desc: "Người ghi quay lại ngay sau khi vừa xong.",
        run(e) { kiem(kbSeq(e.fns, 2), true); } },
      { name: "Peterson trên x86-TSO", desc: "Loại trừ lẫn nhau, và dem = 2.",
        run(e) { kiem(kbPet(e.fns), false); } },
      { name: "Peterson trên máy yếu", desc: "Vào vùng găng phải thấy đủ việc người trước đã làm.",
        run(e) { kiem(kbPet(e.fns), true); } },
      { name: "không treo", desc: "60 lịch ngẫu nhiên cho mỗi bài đều chạy tới cùng.",
        run(e) { for (const kb of [kbGui(e.fns), kbSeq(e.fns, 2), kbPet(e.fns)]) tienBo(kb.prog, {}); } },
      { name: "không thừa rào", desc: "Giá rào mỗi lời gọi: mb = 3; rmb, wmb, loadAcq, storeRel = 1.",
        run(e) {
          const thua = giaRao(e.fns).filter(x => x[1] > x[2]).map(x => x[0] + " tốn " + x[1] + ", chỉ cần " + x[2]);
          ok(!thua.length, "thừa rào: " + thua.join("; "));
        } },
    ];
