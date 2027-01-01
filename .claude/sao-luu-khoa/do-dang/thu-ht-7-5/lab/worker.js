    const K = { IN: 1, OUT: 4, ERR: 8, HUP: 16, RDHUP: 0x2000, ET: 1 << 28, ONESHOT: 1 << 29 };
    const RIENG = K.ET | K.ONESHOT;
    const rand = seed => { let x = seed >>> 0 || 1; return () => (x = (Math.imul(x, 1664525) + 1013904223) >>> 0) >>> 8; };
    const tenBit = m => ["IN", "OUT", "ERR", "HUP", "RDHUP", "ET", "ONESHOT"].filter(n => m & K[n]).join("|") || "0";
    const trangThai = f => (f.vao > 0 || f.rdhup || f.hup ? K.IN : 0) | (f.day ? 0 : K.OUT) | (f.rdhup ? K.RDHUP : 0) | (f.hup ? K.HUP : 0) | (f.err ? K.ERR : 0);
    const fileMoi = id => ({ id, vao: 0, day: false, rdhup: false, hup: false, err: false, refs: 0 });
    let dem = 0;

    /* ---- thế giới thật (code người học chạy trên đó) và mô hình đối chiếu ---- */
    function theGioi(fns) {
      const R = new Map(), M = new Map(), fdt = new Map(), log = [];
      const ep = { items: [], ready: [] };
      const mon = [];              // mô hình: danh sách mục
      let mReady = [], soFile = 0, soData = 0, trongCho = null, ra = null;
      const k = Object.assign({}, K, {
        file: fd => (fdt.has(fd) ? R.get(fdt.get(fd)) : null),
        copyOut(ev) {
          ok(trongCho, "copyOut chỉ được gọi trong epWait");
          ok(ev && typeof ev.events === "number", "copyOut cần { events, data }");
          ra.push(ev.data + ":" + tenBit(ev.events));
          ok(ra.length <= trongCho.max, "epWait báo nhiều hơn maxevents = " + trongCho.max);
          const h = trongCho.sauChep[ra.length];
          if (h) { delete trongCho.sauChep[ra.length]; h(R, danhThuc); }
        },
      });
      const danhThuc = (file, mask) => { for (const w of [...file.waiters]) if (file.waiters.has(w)) w.fn(mask); };
      const mThuc = (fid, mask, xep) => { for (const it of mon) if (it.fid === fid && (it.ev & ~RIENG) && (!mask || (mask & it.ev))) xep(it); };
      const mXep = it => { if (!mReady.includes(it)) mReady.push(it); };
      const taoFile = () => {
        const id = ++soFile, f = fileMoi(id);
        f.waiters = new Set();
        f.addWaiter = fn => { ok(typeof fn === "function", "addWaiter cần một hàm"); const w = { fn }; f.waiters.add(w); return () => f.waiters.delete(w); };
        f.poll = () => {
          ok(f.refs > 0, "gọi poll() trên file đã đóng hẳn (file " + id + ")");
          const m = trangThai(f);
          if (trongCho && trongCho.sauHoi[id]) { const h = trongCho.sauHoi[id]; delete trongCho.sauHoi[id]; h(R, danhThuc); }
          return m;                  // sự kiện tới ngay SAU lúc xem trạng thái
        };
        R.set(id, f); M.set(id, fileMoi(id));
        return id;
      };
      /* sự kiện từ bên ngoài: đổi trạng thái rồi gọi callback */
      const SK = {
        nhan: f => { f.vao++; return K.IN; },
        doc: f => { f.vao = Math.max(0, f.vao - 1); return 0; },
        hutSach: f => { f.vao = 0; return 0; },
        daySach: f => { f.day = true; return 0; },
        thongGui: f => { if (!f.day) return 0; f.day = false; return K.OUT; },
        dongGhi: f => { f.rdhup = true; return K.IN | K.RDHUP; },
        rst: f => { f.err = true; f.hup = true; return K.ERR | K.HUP | K.IN; },
      };
      const w = {
        k, ep, fdt, log,
        fid: fd => fdt.get(fd),
        mo(fd) { const id = taoFile(); fdt.set(fd, id); R.get(id).refs = 1; M.get(id).refs = 1; log.push("open → fd " + fd); return id; },
        dup(fd, moi) { log.push("dup2(" + fd + ", " + moi + ")"); const id = fdt.get(fd); if (id === undefined || fdt.has(moi)) return; fdt.set(moi, id); R.get(id).refs++; M.get(id).refs++; },
        close(fd) {
          log.push("close(" + fd + ")");
          const id = fdt.get(fd); if (id === undefined) return;
          fdt.delete(fd); M.get(id).refs--; const f = R.get(id); f.refs--;
          if (f.refs === 0) {
            for (let i = mon.length - 1; i >= 0; i--) if (mon[i].fid === id) { const j = mReady.indexOf(mon[i]); if (j >= 0) mReady.splice(j, 1); mon.splice(i, 1); }
            fns.epRelease(k, ep, f);
            kiemWaiter("sau khi đóng fd cuối của file " + id);
          }
        },
        sk(fd, ten) {
          log.push(ten + "(fd " + fd + ")");
          const id = fdt.get(fd); if (id === undefined) return;
          const m1 = SK[ten](M.get(id)), m2 = SK[ten](R.get(id));
          if (m1) mThuc(id, m1, mXep);
          if (m2) danhThuc(R.get(id), m2);
        },
        ctl(op, fd, ev) {
          const data = ++soData;
          const chu = "ctl(" + op + ", fd " + fd + (op === "DEL" ? "" : ", " + tenBit(ev) + ", data " + data) + ")";
          log.push(chu);
          const id = fdt.get(fd);
          let can;
          if (id === undefined) can = "EBADF";
          else {
            const i = mon.findIndex(x => x.fid === id && x.fd === fd), it = mon[i], e2 = ev | K.ERR | K.HUP;
            if (op === "ADD") {
              if (it) can = "EEXIST";
              else { const moi = { fid: id, fd, ev: e2, data }; mon.push(moi); if (trangThai(M.get(id)) & e2) mXep(moi); can = "ok"; }
            } else if (!it) can = "ENOENT";
            else if (op === "DEL") { mon.splice(i, 1); const j = mReady.indexOf(it); if (j >= 0) mReady.splice(j, 1); can = "ok"; }
            else { it.ev = e2; it.data = data; if (trangThai(M.get(id)) & e2) mXep(it); can = "ok"; }
          }
          const co = fns.epCtl(k, ep, op, fd, ev, data);
          ok(co === can, chu + ": phải trả \"" + can + "\", đang trả " + JSON.stringify(co));
          kiemWaiter("sau " + chu);
          return data;
        },
        /* chen: { sauHoi: {fid: hàm}, sauChep: {thứ_tự: hàm} }, hàm nhận (files, danhThức) */
        wait(max, chen, ghiChu) {
          const chu = "wait(max " + max + ")" + (ghiChu ? " " + ghiChu : "");
          log.push(chu);
          /* mô hình */
          const sauHoi = Object.assign({}, chen && chen.sauHoi), sauChep = Object.assign({}, chen && chen.sauChep);
          const lay = mReady; mReady = [];
          const lt = [], can = []; let i = 0;
          const xep = x => { if (!mReady.includes(x) && !lt.includes(x) && !lay.slice(i + 1).includes(x)) mReady.push(x); };
          const thucM = (file, mask) => mThuc(file.id, mask, xep);
          for (; i < lay.length && can.length < max; i++) {
            const it = lay[i], f = M.get(it.fid);
            const r = trangThai(f) & it.ev;
            if (sauHoi[it.fid]) { const h = sauHoi[it.fid]; delete sauHoi[it.fid]; h(M, thucM); }
            if (!r) continue;
            can.push(it.data + ":" + tenBit(r));
            if (it.ev & K.ONESHOT) it.ev &= RIENG;
            else if (!(it.ev & K.ET)) lt.push(it);
            if (sauChep[can.length]) { const h = sauChep[can.length]; delete sauChep[can.length]; h(M, thucM); }
          }
          mReady = [...lay.slice(i), ...mReady.filter(x => !lt.includes(x)), ...lt];
          /* code người học */
          ra = []; trongCho = { max, sauHoi: Object.assign({}, chen && chen.sauHoi), sauChep: Object.assign({}, chen && chen.sauChep) };
          fns.epWait(k, ep, max);
          trongCho = null;
          ok(ra.join(" ") === can.join(" "), chu + ": phải báo [" + can.join(", ") + "], đang báo [" + ra.join(", ") + "]");
          dem++;
          return can;
        },
      };
      function kiemWaiter(khi) {
        for (const [id, f] of R) {
          const can = mon.filter(x => x.fid === id).length;
          ok(f.waiters.size === can, khi + ": file " + id + " phải có " + can + " waiter (mỗi mục một cái), đang có " + f.waiters.size);
        }
      }
      return w;
    }

    /* ---- chạy một dãy thao tác ngẫu nhiên; khi sai thì rút ngắn ---- */
    const CO = [K.IN, K.IN | K.ET, K.IN | K.ONESHOT, K.IN | K.ET | K.ONESHOT, K.IN | K.OUT, K.IN | K.OUT | K.ET, K.IN | K.RDHUP];
    function sinhDay(R, dai) {
      const ds = [];
      for (let i = 0; i < dai; i++) {
        const x = R() % 100, fd = 3 + (R() % 3), co = CO[R() % CO.length];
        if (x < 17) ds.push(["ctl", "ADD", fd, co]);
        else if (x < 24) ds.push(["ctl", "MOD", fd, co]);
        else if (x < 29) ds.push(["ctl", "DEL", fd, 0]);
        else if (x < 48) ds.push(["sk", fd, ["nhan", "nhan", "nhan", "doc", "hutSach", "daySach", "thongGui", "dongGhi", "rst"][R() % 9]]);
        else if (x < 54) ds.push(["dup", fd, 3 + (R() % 3)]);
        else if (x < 62) ds.push(["close", fd]);
        else if (x < 66) ds.push(["mo", fd]);
        else if (x < 86) ds.push(["wait", 1 + (R() % 3)]);
        else ds.push(["waitChen", 1 + (R() % 3), R() % 2, 3 + (R() % 3), ["nhan", "hutSach", "thongGui"][R() % 3], 1 + (R() % 2), 3 + (R() % 3)]);
      }
      return ds;
    }
    function chayDay(fns, ds) {
      const w = theGioi(fns);
      w.mo(3); w.mo(4);
      try {
        for (const t of ds) {
          if (t[0] === "ctl") w.ctl(t[1], t[2], t[3]);
          else if (t[0] === "sk") w.sk(t[1], t[2]);
          else if (t[0] === "dup") w.dup(t[1], t[2]);
          else if (t[0] === "close") w.close(t[1]);
          else if (t[0] === "mo") { if (w.fid(t[1]) === undefined) w.mo(t[1]); }
          else if (t[0] === "wait") w.wait(t[1]);
          else {
            const [, max, kieu, fdHoi, sk, thu, fdDich] = t, idHoi = w.fid(fdHoi), idDich = w.fid(fdDich);
            const viec = (files, thuc) => {
              if (idDich === undefined) return;
              const f = files.get(idDich); if (!f.refs) return;
              const m = sk === "nhan" ? (f.vao++, K.IN) : sk === "hutSach" ? ((f.vao = 0), 0) : f.day ? ((f.day = false), K.OUT) : 0;
              if (m) thuc(f, m);
            };
            const chen = kieu ? { sauChep: { [thu]: viec } } : idHoi === undefined ? {} : { sauHoi: { [idHoi]: viec } };
            w.wait(max, chen, "trong lúc đó: " + sk + "(fd " + fdDich + ") " + (kieu ? "sau lần chép thứ " + thu : "ngay sau khi hỏi fd " + fdHoi));
          }
        }
        return null;
      } catch (x) { return { loi: x.fail || x.message, log: w.log }; }
    }
    function ngauNhien(fns) {
      let tong = 0;
      for (const seed of [3, 17, 101, 2024, 65537]) {
        const R = rand(seed);
        for (let lan = 0; lan < 500; lan++) {
          let ds = sinhDay(R, 3 + Math.floor(lan / 25));
          let e = chayDay(fns, ds); tong++;
          if (!e) continue;
          for (let doi = true; doi;) {                   // bỏ dần từng thao tác mà vẫn còn sai
            doi = false;
            for (let i = ds.length - 1; i >= 0; i--) { const thu = ds.slice(0, i).concat(ds.slice(i + 1)); const e2 = chayDay(fns, thu); if (e2) { ds = thu; e = e2; doi = true; } }
          }
          ok(false, "dãy ngắn nhất tìm được: " + e.log.join(" → ") + ". Lỗi: " + e.loi);
        }
      }
    }

    /* ---- phần 2: vòng server edge-triggered ---- */
    function sanKhauIO(fns, quota, conns) {
      const c = new Map(), bao = new Set(), s = { cho: [] };
      for (const [fd, o] of Object.entries(conns)) { c.set(+fd, { con: 0, eof: false, dong: false, lu: false, daDoc: 0, ...o }); if (o.con || o.eof || o.lu) bao.add(+fd); }
      let luot = 0, docLuot = new Map();
      const conViec = x => !x.dong && (x.lu || x.con > 0 || x.eof);
      const io = {
        QUOTA: quota,
        wait(t) {
          ok(t === 0 || t === -1, "io.wait nhận 0 (không ngủ) hoặc -1 (ngủ tới khi có sự kiện)");
          if (t === -1 && !bao.size) for (const [fd, x] of c) ok(!conViec(x), "vòng " + luot + ": gọi wait(-1) trong khi fd " + fd + " còn dữ liệu chưa đọc. Kết nối này không được báo lại, server ngủ mãi");
          if (t === -1 && !bao.size) io.ngu++;
          if (t === 0 && !bao.size && ![...c.values()].some(conViec)) io.quay++;
          const ds = [...bao]; bao.clear(); return ds;
        },
        read(fd) {
          const x = c.get(fd);
          ok(x && !x.dong, "read(fd " + fd + ") trên kết nối đã đóng");
          const n = (docLuot.get(fd) || 0) + 1; docLuot.set(fd, n);
          ok(n <= quota, "vòng " + luot + ": fd " + fd + " được đọc " + n + " lần, hạn mức là " + quota + " lần mỗi vòng");
          if (x.lu || x.con > 0) { if (!x.lu) x.con--; x.daDoc++; return 1; }
          return x.eof ? 0 : -1;
        },
        close(fd) { const x = c.get(fd); ok(x && !x.dong, "close(fd " + fd + ") hai lần"); x.dong = true; bao.delete(fd); },
        ngu: 0, quay: 0,
      };
      return {
        io, c, s,
        nhan(fd, n) { const x = c.get(fd); x.con += n; bao.add(fd); },
        eof(fd) { c.get(fd).eof = true; bao.add(fd); },
        vong(n = 1) { for (let i = 0; i < n; i++) { luot++; docLuot = new Map(); fns.vong(s, io); } },
      };
    }

    function makeEnv(code) {
      const fns = load(code, ["epCtl", "epWait", "epRelease", "vong"]);
      return { fns, w: () => theGioi(fns), io: (q, c) => sanKhauIO(fns, q, c) };
    }

    const TESTS = [
      { name: "ADD: hỏi trạng thái ngay, trả lỗi đúng", desc: "File đã có dữ liệu lúc ADD phải được báo. EEXIST, EBADF, ENOENT.",
        run(e) { const w = e.w(); w.mo(3); w.mo(4); w.sk(3, "nhan"); w.ctl("ADD", 3, K.IN | K.ET); w.ctl("ADD", 4, K.IN); w.wait(8); w.ctl("ADD", 3, K.IN); w.ctl("ADD", 9, K.IN); w.ctl("MOD", 9, K.IN); w.ctl("DEL", 9, 0); w.mo(5); w.ctl("MOD", 5, K.IN); w.ctl("DEL", 5, 0); } },
      { name: "LT báo lại tới khi hết", desc: "Còn dữ liệu thì lần wait sau vẫn báo; đọc hết thì thôi.",
        run(e) { const w = e.w(); w.mo(3); w.ctl("ADD", 3, K.IN); w.wait(8); w.sk(3, "nhan"); w.sk(3, "nhan"); w.wait(8); w.wait(8); w.sk(3, "doc"); w.wait(8); w.sk(3, "doc"); w.wait(8); w.wait(8); } },
      { name: "ET: chỉ báo khi có sự kiện mới", desc: "Đọc dở thì không báo lại; có dữ liệu mới thì báo, dù dữ liệu cũ còn.",
        run(e) { const w = e.w(); w.mo(3); w.ctl("ADD", 3, K.IN | K.ET); w.sk(3, "nhan"); w.sk(3, "nhan"); w.wait(8); w.wait(8); w.sk(3, "doc"); w.wait(8); w.sk(3, "nhan"); w.wait(8); w.wait(8); } },
      { name: "Hỏi lại trước khi báo", desc: "Callback đã chạy nhưng dữ liệu bị đọc mất trước epWait: không báo gì.",
        run(e) { for (const co of [K.IN, K.IN | K.ET]) { const w = e.w(); w.mo(3); w.mo(4); w.ctl("ADD", 3, co); w.ctl("ADD", 4, co); w.sk(3, "nhan"); w.sk(4, "nhan"); w.sk(3, "hutSach"); w.wait(8); w.sk(4, "hutSach"); w.wait(8); } } },
      { name: "Lọc theo mặt nạ; ERR, HUP luôn bật", desc: "Callback OUT không đánh thức người chỉ chờ IN. ERR và HUP được báo dù không xin.",
        run(e) { const w = e.w(); w.mo(3); w.ctl("ADD", 3, K.IN | K.ET); w.sk(3, "nhan"); w.wait(8); w.sk(3, "daySach"); w.sk(3, "thongGui"); w.wait(8); w.sk(3, "rst"); w.wait(8); const v = e.w(); v.mo(3); v.ctl("ADD", 3, K.OUT | K.ET); v.wait(8); v.sk(3, "rst"); v.wait(8); v.ctl("MOD", 3, K.OUT | K.ET); v.wait(8); } },
      { name: "MOD và ONESHOT", desc: "ONESHOT báo một lần rồi tắt, mục vẫn còn (ADD lại là EEXIST). MOD bật lại và hỏi trạng thái ngay.",
        run(e) { const w = e.w(); w.mo(3); w.ctl("ADD", 3, K.IN | K.ONESHOT); w.sk(3, "nhan"); w.wait(8); w.sk(3, "nhan"); w.wait(8); w.ctl("ADD", 3, K.IN); w.ctl("MOD", 3, K.IN | K.ONESHOT); w.wait(8); w.wait(8); w.sk(3, "rst"); w.wait(8); const v = e.w(); v.mo(3); v.ctl("ADD", 3, K.IN | K.ET); v.sk(3, "nhan"); v.wait(8); v.wait(8); v.ctl("MOD", 3, K.IN | K.ET); v.wait(8); v.sk(3, "hutSach"); v.ctl("MOD", 3, K.IN); v.wait(8); } },
      { name: "maxevents và xoay vòng", desc: "Thứ tự sau mỗi lần wait: phần chưa xét, rồi sự kiện mới tới, rồi các mục LT vừa báo.",
        run(e) { const w = e.w(); for (let fd = 3; fd < 8; fd++) { w.mo(fd); w.ctl("ADD", fd, K.IN); } for (let fd = 3; fd < 8; fd++) w.sk(fd, "nhan"); for (let i = 0; i < 6; i++) w.wait(2); w.sk(4, "hutSach"); w.sk(5, "hutSach"); w.wait(2); w.wait(2); w.wait(8); } },
      { name: "DEL gỡ sạch", desc: "Mục đã DEL không còn trong danh sách sẵn sàng, không còn waiter trên file.",
        run(e) { const w = e.w(); w.mo(3); w.mo(4); w.ctl("ADD", 3, K.IN); w.ctl("ADD", 4, K.IN | K.ET); w.sk(3, "nhan"); w.sk(4, "nhan"); w.ctl("DEL", 3, 0); w.ctl("DEL", 3, 0); w.wait(8); w.ctl("DEL", 4, 0); w.sk(4, "nhan"); w.wait(8); w.ctl("ADD", 3, K.IN); w.wait(8); } },
      { name: "Khóa là (file, fd): dup và close", desc: "close một fd khi còn bản sao thì mục vẫn sống và không DEL được. Đóng fd cuối mới tự gỡ.",
        run(e) { const w = e.w(); w.mo(3); w.ctl("ADD", 3, K.IN); w.dup(3, 7); w.close(3); w.sk(7, "nhan"); w.wait(8); w.ctl("DEL", 3, 0); w.ctl("DEL", 7, 0); w.mo(3); w.ctl("DEL", 3, 0); w.ctl("ADD", 3, K.IN); w.sk(3, "nhan"); w.wait(8); w.ctl("ADD", 7, K.IN); w.wait(8); w.ctl("DEL", 7, 0); w.wait(8); w.dup(7, 8); w.close(7); w.wait(8); w.close(8); w.wait(8); } },
      { name: "Sự kiện tới giữa lúc đang chép", desc: "Duyệt mọi thời điểm chen một gói vào giữa epWait: không được mất, không được xếp trùng.",
        run(e) {
          for (const co of [K.IN | K.ET, K.IN]) for (const max of [1, 2, 8]) for (let dich = 3; dich < 6; dich++) for (let luc = 0; luc < 5; luc++) {
            const w = e.w(); for (let fd = 3; fd < 6; fd++) { w.mo(fd); w.ctl("ADD", fd, co); } w.sk(3, "nhan"); w.sk(4, "nhan");
            const id = w.fid(dich), viec = (files, thuc) => { const f = files.get(id); f.vao++; thuc(f, K.IN); };
            const chen = luc < 3 ? { sauHoi: { [w.fid(3 + luc)]: viec } } : { sauChep: { [luc - 2]: viec } };
            w.wait(max, chen, "trong lúc đó: nhan(fd " + dich + ")"); w.wait(8); w.wait(8);
          }
          for (const luc of [0, 1]) { const w = e.w(); w.mo(3); w.ctl("ADD", 3, K.IN | K.ET); w.sk(3, "nhan"); w.sk(3, "hutSach"); const id = w.fid(3), viec = (files, thuc) => { const f = files.get(id); f.vao++; thuc(f, K.IN); }; w.wait(8, luc ? { sauChep: { 1: viec } } : { sauHoi: { [id]: viec } }, "gói tới ngay sau khi hỏi thấy rỗng"); w.wait(8); w.wait(8); }
        } },
      { name: "Ngẫu nhiên 2500 dãy, rút ngắn dãy lỗi", desc: "Năm hạt giống: ADD, MOD, DEL, dup, close, sự kiện, wait và sự kiện chen giữa wait.",
        run(e) { ngauNhien(e.fns); } },
      { name: "Server: đọc hết, đóng đúng một lần", desc: "ET: còn dữ liệu thì không được ngủ. Gặp EOF thì close.",
        run(e) { const t = e.io(3, { 5: { con: 10 }, 6: { con: 2, eof: true }, 7: {} }); t.vong(3); t.nhan(7, 7); t.vong(5); t.eof(5); t.eof(7); t.vong(4); for (const [fd, x] of t.c) { ok(x.con === 0, "fd " + fd + " còn " + x.con + " khối chưa đọc"); if (x.eof) ok(x.dong, "fd " + fd + " đã EOF mà chưa close"); } } },
      { name: "Server: kết nối ồn không bỏ đói kết nối khác", desc: "Một fd gửi không ngừng. Mỗi vòng tối đa QUOTA lần read cho một fd, kể cả khi fd đó vừa được báo lại.",
        run(e) { const t = e.io(4, { 5: { lu: true }, 6: {} }); t.vong(3); t.nhan(6, 1); t.vong(1); ok(t.c.get(6).daDoc === 1, "fd 6 có dữ liệu mà một vòng sau vẫn chưa được đọc"); t.nhan(5, 1); t.vong(1); t.nhan(5, 1); t.nhan(6, 2); t.vong(1); ok(t.c.get(6).daDoc === 3, "fd 6 chưa được đọc hết"); ok(t.c.get(5).daDoc === 6 * 4, "fd ồn phải được đọc đủ QUOTA ở mỗi vòng, mới đọc " + t.c.get(5).daDoc + "/24 khối"); } },
      { name: "Server: hết việc thì ngủ", desc: "Không còn gì dở dang thì wait(-1), không quay vòng đốt CPU. Còn dở thì wait(0).",
        run(e) { const t = e.io(2, { 5: { con: 5 } }); t.vong(8); ok(t.io.quay === 0, "gọi wait(0) " + t.io.quay + " lần khi không còn việc gì: vòng lặp bận"); ok(t.io.ngu > 0, "hết việc mà không lần nào wait(-1)"); ok(t.c.get(5).con === 0, "fd 5 còn dữ liệu"); t.nhan(5, 2); t.vong(3); ok(t.c.get(5).con === 0, "dữ liệu mới của fd 5 chưa được đọc"); } },
    ];
    function metaOf() { return dem ? dem + " lần epWait" : ""; }
