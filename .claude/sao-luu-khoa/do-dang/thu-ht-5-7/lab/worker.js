    let soLich = 0;
    const goi = (l, p) => l * 2 + p, soLong = v => Math.floor(v / 2), phaCua = v => ((v % 2) + 2) % 2;
    const TEN = ["∅", "A", "B", "C", "D", "E"];
    const GIA = [0, 10, 20, 30, 40, 50];
    const NAMES = ["docBatDau", "docKetThuc", "gan", "dongBo", "goiSau", "xuLy", "themSau", "go"];

    function makeEnv(code) { return { fns: load(code, NAMES, { goi, soLong, phaCua }) }; }

    /* ---------- máy: mỗi lệnh là một "phiếu", bộ lập lịch mới thật sự chạy nó ---------- */
    function mayMoi(soCpu, ds) {
      const mem = new Map([["pha", 0]]), cho = [];
      for (let c = 0; c < soCpu; c++) mem.set("doc" + c, 0);
      let t = 0;
      for (const n of [...ds, 0]) { mem.set("next" + t, n); if (n) mem.set("val" + n, GIA[n]); t = n; }
      const laO = o => ok(typeof o === "string" && /^(pha|doc\d|next\d|val\d)$/.test(o), "không có ô tên " + String(o));
      const laSo = (v, gi) => ok(typeof v === "number" && Number.isFinite(v), gi + " phải là số, đang là " + (v && v.op ? "một lệnh chưa yield" : String(v)));
      const p = x => { x.phieu = 1; cho.push(x); return x; };
      const m = {
        soCpu,
        load: o => (laO(o), p({ op: "load", o })),
        store: (o, v) => (laO(o), laSo(v, "giá trị ghi vào " + o), p({ op: "store", o, v })),
        storeRelease: (o, v) => (laO(o), laSo(v, "giá trị ghi vào " + o), p({ op: "release", o, v })),
        doiDen: (o, dk) => (laO(o), ok(typeof dk === "function", "doiDen cần một hàm điều kiện"), p({ op: "doi", o, dk })),
        khoa: () => p({ op: "khoa" }), mo: () => p({ op: "mo" }),
        xep: n => (laSo(n, "callback"), p({ op: "xep", n })),
        layHet: () => p({ op: "lay" }),
        giaiPhong: n => (laSo(n, "nút cần giải phóng"), p({ op: "free", n })),
        choViec: () => p({ op: "viec" }),
      };
      return { m, mem, cho, chu: -1, hang: [], da: [], phong: new Set(), cong: new Set(ds) };
    }
    const tenO = o => (/^next0$/.test(o) ? "đầu" : /^(next|val)/.test(o) ? o.replace(/\d/, "[" + TEN[+o.slice(-1)] + "]") : o);
    const hienO = (o, v) => (/^doc/.test(o) ? "lồng " + soLong(v) + " pha " + phaCua(v) : /^next/.test(o) ? TEN[v] || String(v) : String(v));
    const danhSach = may => { const ds = []; for (let n = may.mem.get("next0"); n && ds.length < 8; n = may.mem.get("next" + n)) ds.push(n); return ds; };

    function chayDuoc(st, c) {
      const p = c.cho, may = st.may;
      if (p.op === "doi") return !!p.dk(may.mem.get(p.o) || 0);
      if (p.op === "khoa") return may.chu < 0;
      if (p.op === "viec") return may.hang.length > 0 || st.conViet() === false;
      return true;
    }
    function thucHien(st, c) {
      const may = st.may, p = c.cho, bao = st.bao;
      const ghi = s => st.log.push(c.ten + " " + s);
      const nut = o => (/^(next|val)[1-9]$/.test(o) ? +o.slice(-1) : 0);
      if (p.op === "load" || p.op === "doi") {
        const n = nut(p.o);
        if (n && may.phong.has(n)) bao("dùng sau giải phóng: " + c.ten + " đọc " + tenO(p.o) + " khi nút " + TEN[n] + " đã free");
        if (n && !may.mem.has(p.o)) bao(c.ten + " thấy nút " + TEN[n] + " nhưng nó CHƯA khởi tạo xong (" + tenO(p.o) + " còn là rác)");
        const v = may.mem.get(p.o) || 0;
        ghi((p.op === "doi" ? "đợi xong " : "đọc ") + tenO(p.o) + " = " + hienO(p.o, v));
        return v;
      }
      if (p.op === "store" || p.op === "release") {
        const n = nut(p.o);
        if (n && may.phong.has(n)) bao(c.ten + " ghi vào nút " + TEN[n] + " đã free");
        if (/^next/.test(p.o) && p.v && !may.cong.has(p.v)) {
          if (p.op === "store") bao("con trỏ tới nút mới " + TEN[p.v] + " được ghi bằng store thường: CPU khác được phép thấy con trỏ trước dữ liệu (bài 5.6). Dùng storeRelease");
          may.cong.add(p.v);
        }
        may.mem.set(p.o, p.v);
        ghi((p.op === "release" ? "xuất bản " : "ghi ") + tenO(p.o) + " = " + hienO(p.o, p.v));
        return;
      }
      if (p.op === "khoa") { may.chu = c.id; ghi("lấy khóa grace period"); return; }
      if (p.op === "mo") { if (may.chu !== c.id) bao(c.ten + " mở khóa mà nó không giữ"); may.chu = -1; ghi("nhả khóa"); return; }
      if (p.op === "xep") { may.hang.push(p.n); ghi("call_rcu(" + TEN[p.n] + ")"); return; }
      if (p.op === "lay") { const lo = may.hang.splice(0); ghi("chốt lô [" + lo.map(n => TEN[n]).join(" ") + "]"); return lo; }
      if (p.op === "viec") { return may.hang.length > 0; }
      if (p.op === "free") {
        if (may.phong.has(p.n)) bao("nút " + TEN[p.n] + " bị giải phóng hai lần");
        if (danhSach(may).includes(p.n)) bao("free nút " + TEN[p.n] + " khi nó còn nằm trong danh sách");
        may.phong.add(p.n); may.da.push(p.n); ghi("free(" + TEN[p.n] + ")");
      }
    }

    /* Một lượt chạy. chon(i, dsChayDuoc, truoc, st) trả số luồng chạy bước i. */
    function motLan(kb, chon) {
      const may = mayMoi(kb.soCpu || 1, kb.ds || [1, 2, 3]), st = { may, log: [], conLai: new Set(kb.ds || [1, 2, 3]), cpus: [] };
      st.bao = msg => ok(false, msg + (st.log.length ? " || Lịch gây lỗi: " + st.log.slice(-34).join(" · ") : ""));
      st.conViet = () => st.cpus.some(c => c.viet && !c.xong);
      const tienToi = (c, gui) => {
        let r;
        try { r = c.g.next(gui); }
        catch (x) { if (x && x.fail) st.bao(x.fail); throw x; }
        if (may.cho.length !== (r.done ? 0 : 1) || (!r.done && may.cho[0] !== r.value))
          st.bao("có lệnh m.… được gọi mà không yield, hoặc yield thứ không phải lệnh");
        may.cho.length = 0;
        if (r.done) c.xong = true; else c.cho = r.value;
      };
      try {
        st.trong = new Set();
        kb.luong.forEach((l, id) => st.cpus.push({ id, ten: l.ten, viet: l.viet, voTan: l.voTan, g: l.f(may.m, st, id), xong: false }));
        for (const c of st.cpus) { ok(c.g && typeof c.g.next === "function", "mọi hàm trong lab phải khai báo bằng function*"); tienToi(c); }
        let truoc = -1;
        for (let i = 0; ; i++) {
          if (st.cpus.every(c => c.xong || c.voTan)) break;
          const ds = st.cpus.filter(c => !c.xong && chayDuoc(st, c)).map(c => c.id);
          if (!ds.length) st.bao("chờ mãi: " + st.cpus.filter(c => !c.xong).map(c => c.ten).join(", ") + " đều đứng đợi nhau, không ai chạy được");
          if (i >= (kb.tran || 250)) st.bao(kb.quaTran || "chạy quá lâu mà không xong: có vòng lặp chờ?");
          const id = chon(i, ds, truoc, st), c = st.cpus[id];
          truoc = id;
          const v = thucHien(st, c);
          tienToi(c, v);
        }
        const e = kb.kiem && kb.kiem(st);
        if (e) st.bao(e);
      } catch (x) {
        if (x && x.fail) throw x;
        st.bao("lỗi khi chạy: " + ((x && x.message) || x));
      }
    }

    /* Thử mọi cách xen kẽ có tối đa `muc` lần cắt ngang một luồng đang chạy được. */
    function moiLich(kb, muc) {
      for (let tran = 0; tran <= muc; tran++) {
        let tien = [], dem = 0;
        for (;;) {
          const nhanh = [];
          let cat = 0;
          motLan(kb, (i, ds, truoc) => {
            const con = ds.includes(truoc);
            const xep = !con ? ds : cat >= tran ? [truoc] : [truoc, ...ds.filter(x => x !== truoc)];
            const k = i < tien.length ? tien[i] : 0;
            nhanh.push([k, xep.length]);
            if (con && xep[k] !== truoc) cat++;
            return xep[k];
          });
          soLich++;
          ok(++dem < 60000, "quá nhiều cách xen kẽ: code có thao tác thừa?");
          let j = nhanh.length - 1;
          while (j >= 0 && nhanh[j][0] + 1 >= nhanh[j][1]) j--;
          if (j < 0) break;
          tien = nhanh.slice(0, j).map(x => x[0]).concat(nhanh[j][0] + 1);
        }
      }
    }
    function nhieuLich(kb, lan, hat) {
      let s = hat;
      const R = n => ((s = (Math.imul(s, 1103515245) + 12345) >>> 0) >>> 16) % n;
      for (let i = 0; i < lan; i++) {
        let cur = -1;
        motLan(kb, (j, ds) => { if (!ds.includes(cur) || R(4) === 0) cur = ds[R(ds.length)]; return cur; });
        soLich++;
      }
    }
    const tuanTu = kb => { motLan(kb, (i, ds) => ds[0]); soLich++; };

    /* ---------- các vai ---------- */
    function* duyet(e, m, st, cpu, ten, long) {         // một phiên đọc: đi hết danh sách
      yield* e.fns.docBatDau(m, cpu);
      const phai = [...st.conLai], thay = [];       // những nút phải thấy, trừ nút bị gỡ giữa chừng
      let n = yield m.load("next0");
      for (let buoc = 0; n; buoc++) {
        ok(buoc < 8 && TEN[n], "danh sách bị vòng hoặc trỏ lung tung");
        if (long) { yield* e.fns.docBatDau(m, cpu); yield* e.fns.docKetThuc(m, cpu); }
        const v = yield m.load("val" + n);
        ok(v === GIA[n], ten + " đọc val của nút " + TEN[n] + " ra " + v + ", đúng là " + GIA[n]);
        thay.push(n);
        n = yield m.load("next" + n);
      }
      const thieu = phai.filter(x => st.conLai.has(x) && !thay.includes(x));
      ok(!thieu.length, ten + " bỏ sót nút " + thieu.map(x => TEN[x]).join(" ") + " dù nút đó nằm trong danh sách suốt phiên đọc");
      yield* e.fns.docKetThuc(m, cpu);
    }
    const nguoiDoc = (e, cpu, o = {}) => ({
      ten: "đọc" + cpu,
      f: function* (m, st) { for (let i = 0; i < (o.lan || 1); i++) yield* duyet(e, m, st, cpu, "đọc" + cpu, o.long); },
    });
    const nguoiGhi = (e, ten, viec) => ({                // viec: ["go",0,1] ["them",1,4] ["doi"] ["free",1] ["goi",1]
      ten, viet: true,
      f: function* (m, st) {
        for (const [v, a, b] of viec) {
          if (v === "go") { st.conLai.delete(b); yield* e.fns.go(m, a, b); }
          if (v === "them") yield* e.fns.themSau(m, a, b, GIA[b]);
          if (v === "doi") yield* e.fns.dongBo(m);
          if (v === "free") yield m.giaiPhong(a);
          if (v === "goi") yield* e.fns.goiSau(m, a);
        }
      },
    });
    const luongRCU = e => ({ ten: "rcu", f: function* (m) { while (yield m.choViec()) yield* e.fns.xuLy(m); } });
    const dsCuoi = can => st => { const s = danhSach(st.may).map(n => TEN[n]).join(""); return s === can ? "" : "cuối cùng danh sách phải là " + can + ", đang là " + (s || "rỗng"); };
    const daFree = can => st => { const s = st.may.da.map(n => TEN[n]).join(""); return s === can ? "" : "phải giải phóng đúng " + (can || "không nút nào") + " (theo thứ tự xếp hàng, luật của lab), đang là " + (s || "không nút nào"); };
    const ca = (...f) => st => { for (const g of f) { const x = g(st); if (x) return x; } return ""; };

    /* Người đọc mới tới liên tục: người ghi chỉ được chạy lúc MỌI người đọc đang ở trong một phiên. */
    function khongDoiMai(e, soCpu) {
      const docMai = cpu => ({ ten: "đọc" + cpu, voTan: true, f: function* (m, st) {
        for (;;) {
          yield* e.fns.docBatDau(m, cpu);
          st.trong.add(cpu);
          yield m.load("next0");
          st.trong.delete(cpu);
          yield* e.fns.docKetThuc(m, cpu);
        }
      } });
      let xoay = 0;
      motLan({
        soCpu, tran: 600,
        quaTran: "chờ mãi: người đọc mới cứ tới và dongBo không bao giờ xong. Chỉ được đợi người đọc bắt đầu từ trước",
        luong: [...Array.from({ length: soCpu }, (_, c) => docMai(c)), nguoiGhi(e, "ghi", [["go", 0, 1], ["doi"], ["free", 1], ["go", 0, 2], ["doi"], ["free", 2]])],
        kiem: daFree("AB"),
      }, (i, ds, truoc, st) => {
        for (let c = 0; c < soCpu; c++) if (!st.trong.has(c)) return c;
        return ds.includes(soCpu) ? soCpu : xoay++ % soCpu;
      });
      soLich++;
    }

    const xoa = (n, truoc = 0) => [["go", truoc, n], ["doi"], ["free", n]];
    function metaOf() { return soLich ? "đã thử " + soLich + " lịch chạy (cộng dồn)" : ""; }

    const TESTS = [
      { name: "một luồng: đọc, thêm, gỡ", desc: "Không ai chen. themSau nối nút sau nút cho trước; go bỏ nút khỏi danh sách.",
        run(e) {
          const kb = { luong: [nguoiDoc(e, 0), nguoiGhi(e, "ghi", [["them", 1, 4], ["go", 1, 4], ["go", 1, 2], ["them", 0, 5]])], kiem: dsCuoi("EAC") };
          tuanTu(kb);
        } },
      { name: "themSau đối đầu người đọc", desc: "Người đọc không bao giờ được thấy nút mới khi nó chưa khởi tạo xong.",
        run(e) {
          moiLich({ luong: [nguoiDoc(e, 0), nguoiGhi(e, "ghi", [["them", 1, 4]])], kiem: dsCuoi("ADBC") }, 3);
          moiLich({ luong: [nguoiDoc(e, 0), nguoiGhi(e, "ghi", [["them", 0, 4]])], kiem: dsCuoi("DABC") }, 2);
        } },
      { name: "go đối đầu người đọc", desc: "Người đang đứng ở nút bị gỡ vẫn phải đi tiếp tới hết danh sách.",
        run(e) {
          moiLich({ luong: [nguoiDoc(e, 0), nguoiGhi(e, "ghi", [["go", 1, 2]])], kiem: dsCuoi("AC") }, 3);
          moiLich({ luong: [nguoiDoc(e, 0), nguoiGhi(e, "ghi", [["go", 0, 1]])], kiem: dsCuoi("BC") }, 2);
        } },
      { name: "gỡ, đợi, free: một người đọc", desc: "dongBo xong thì không ai còn giữ nút đã gỡ.",
        run(e) {
          moiLich({ luong: [nguoiDoc(e, 0), nguoiGhi(e, "ghi", xoa(2, 1))], kiem: ca(dsCuoi("AC"), daFree("B")) }, 3);
          moiLich({ luong: [nguoiDoc(e, 0), nguoiGhi(e, "ghi", xoa(1))], kiem: daFree("A") }, 3);
        } },
      { name: "hai người đọc, hai CPU", desc: "Phải đợi ô của MỌI CPU, không chỉ CPU đầu.",
        run(e) {
          moiLich({ soCpu: 2, luong: [nguoiDoc(e, 0), nguoiDoc(e, 1), nguoiGhi(e, "ghi", xoa(1))], kiem: daFree("A") }, 2);
        } },
      { name: "hai grace period liên tiếp", desc: "Một người đọc bị cắt ngang ngay trong docBatDau, người ghi xóa hai nút nối tiếp.",
        run(e) {
          moiLich({ luong: [nguoiDoc(e, 0), nguoiGhi(e, "ghi", [...xoa(1), ...xoa(2)])], kiem: ca(dsCuoi("C"), daFree("AB")) }, 3);
        } },
      { name: "phiên đọc lồng nhau", desc: "rcu_read_lock gọi lồng: chỉ lần mở ngoài cùng quyết định, chỉ lần đóng ngoài cùng kết thúc.",
        run(e) {
          moiLich({ luong: [nguoiDoc(e, 0, { long: true }), nguoiGhi(e, "ghi", xoa(1))], kiem: daFree("A") }, 3);
          nhieuLich({ luong: [nguoiDoc(e, 0, { long: true }), nguoiGhi(e, "ghi", [...xoa(1), ...xoa(2)])], kiem: daFree("AB") }, 6000, 11);
        } },
      { name: "người đọc mới tới liên tục", desc: "Người đọc bắt đầu SAU dongBo không được làm nó chờ mãi.",
        run(e) { khongDoiMai(e, 1); khongDoiMai(e, 2); } },
      { name: "hai người cùng gọi dongBo", desc: "Hai grace period lật chung một biến pha thì phải xếp hàng.",
        run(e) {
          const kb = { luong: [nguoiDoc(e, 0), nguoiGhi(e, "ghi1", xoa(1)), nguoiGhi(e, "ghi2", [["doi"], ["doi"]])], kiem: daFree("A"), tran: 500 };
          moiLich(kb, 2);
          nhieuLich(kb, 8000, 1);
        } },
      { name: "goiSau trong phiên đọc", desc: "call_rcu chỉ xếp hàng rồi về ngay; không được đợi.",
        run(e) {
          const v = { ten: "đọc0", viet: true, f: function* (m) {
            yield* e.fns.docBatDau(m, 0);
            yield* e.fns.go(m, 0, 1);
            yield* e.fns.goiSau(m, 1);
            yield m.load("val1");                  // vẫn đang trong phiên: A phải còn
            yield* e.fns.docKetThuc(m, 0);
          } };
          moiLich({ luong: [v, luongRCU(e)], kiem: daFree("A") }, 3);
        } },
      { name: "call_rcu: thứ tự, không sót, không sớm", desc: "Callback chạy đúng một lần, theo thứ tự xếp hàng, và chỉ sau grace period bắt đầu SAU lúc xếp.",
        run(e) {
          const kb = { luong: [nguoiDoc(e, 0), nguoiGhi(e, "ghi", [["go", 0, 1], ["goi", 1], ["go", 0, 2], ["goi", 2], ["go", 0, 3], ["goi", 3]]), luongRCU(e)], kiem: ca(daFree("ABC"), st => (st.may.hang.length ? "còn callback nằm trong hàng" : "")) };
          tuanTu(kb);
          moiLich(kb, 2);
          nhieuLich(kb, 4000, 23);
        } },
      { name: "trộn ngẫu nhiên", desc: "Hai người đọc (một lồng), một người thêm và gỡ, một luồng RCU: 5000 lịch có hạt giống.",
        run(e) {
          nhieuLich({ soCpu: 2, luong: [nguoiDoc(e, 0, { lan: 2 }), nguoiDoc(e, 1, { long: true }),
            nguoiGhi(e, "ghi", [["them", 1, 4], ["go", 4, 2], ["goi", 2], ["go", 0, 1], ["goi", 1], ["them", 0, 5]]), luongRCU(e)],
            kiem: ca(dsCuoi("EDC"), daFree("BA")) }, 5000, 2026);
        } },
    ];
