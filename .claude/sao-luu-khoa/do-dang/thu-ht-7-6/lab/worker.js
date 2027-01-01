    const stat = { phep: 0 };
    let last = null;
    const PS = 8, EAGAIN = -11;
    function makeEnv(code) {
      const names = ["spliceRead", "spliceWrite", "tee", "sendfile", "proxyStep"];
      const fns = new Function('"use strict";\n' + code + "\n;return {" + names.map(n => n + ": typeof " + n + ' === "function" ? ' + n + " : null").join(",") + "};")();
      names.forEach(n => ok(fns[n], "thiếu hàm " + n));
      return { fns };
    }

    /* ---------- kernel mô phỏng: trang đếm tham chiếu, page cache, ống, socket ---------- */
    function kernel() {
      let id = 0, buoc = 0;
      const trang = [], ong = [], socks = [], files = [];
      const dem = () => ok(++buoc < 20000, "vòng lặp không dừng (quá 20.000 thao tác)");
      const moi = () => { const p = { id: ++id, data: new Uint8Array(PS), ref: 1 }; trang.push(p); return p; };
      const la = p => ok(p && trang.includes(p), "không phải một trang: " + p);
      const k = {
        PS, EAGAIN, chep: 0,
        allocPage() { dem(); k.chep += PS; return moi(); },
        get(p) { dem(); la(p); ok(p.ref > 0, "get() trên trang " + p.id + " đã được giải phóng"); p.ref++; },
        put(p) { dem(); la(p); ok(p.ref > 0, "put() thừa trên trang " + p.id + " (đã về 0)"); if (--p.ref === 0) p.data.fill(0xee); },
        sockPush(so, p, off, len) {
          dem(); la(p); ok(p.ref > 0, "gửi trang " + p.id + " đã được giải phóng");
          ok(Number.isInteger(off) && Number.isInteger(len) && len > 0 && off >= 0 && off + len <= PS, "sockPush: off=" + off + " len=" + len + " ra ngoài trang");
          const n = Math.min(len, so.space);
          if (n) { p.ref++; so.q.push({ page: p, off, len: n }); so.space -= n; }
          return n;
        },
        internalPipe() { const p = k.pipe(4); p.an = true; const cu = k.an; ok(!cu || cu.head === cu.tail, "lần gọi sendfile trước để sót dữ liệu trong ống ẩn"); k.an = p; return p; },
        pipe(n) { const p = { size: n, head: 0, tail: 0, ring: Array.from({ length: n }, () => ({ page: null, off: 0, len: 0, merge: false })) }; ong.push(p); return p; },
        file(bytes) {
          const pages = [];
          for (let i = 0; i < bytes.length; i += PS) { const p = moi(); p.data.set(bytes.slice(i, i + PS)); pages.push(p); }
          let size = bytes.length;
          const f = { pages, goc: bytes.slice(), get size() { dem(); return size; },
            truncate(n) { size = n; f.goc.length = n; const giu = Math.ceil(n / PS); while (pages.length > giu) k.put(pages.pop()); if (n % PS) pages[giu - 1].data.fill(0, n % PS); } };
          files.push(f);
          return f;
        },
        sock(space, vao, dong) { const so = { q: [], space, got: [], vao: (vao || []).slice(), dong: !!dong }; socks.push(so); return so; },
        recv(so, n) {                                   /* bên nhận đọc: LÚC NÀY mới nhìn vào trang */
          while (n > 0 && so.q.length) {
            const f = so.q[0], m = Math.min(n, f.len);
            for (let i = 0; i < m; i++) so.got.push(f.page.data[f.off + i]);
            f.off += m; f.len -= m; n -= m; so.space += m;
            if (!f.len) { so.q.shift(); k.put(f.page); }
          }
        },
        write(p, bytes) {                               /* write() thường vào ống: chép, có gộp nếu slot cho phép */
          let i = 0;
          if (p.head !== p.tail) {
            const s = p.ring[(p.head - 1) % p.size];
            if (s.merge && s.off + s.len < PS) { const m = Math.min(bytes.length, PS - s.off - s.len); s.page.data.set(bytes.slice(0, m), s.off + s.len); s.len += m; i = m; }
          }
          while (i < bytes.length && p.head - p.tail < p.size) {
            const s = p.ring[p.head % p.size], m = Math.min(PS, bytes.length - i);
            s.page = moi(); s.page.data.set(bytes.slice(i, i + m)); s.off = 0; s.len = m; s.merge = true; p.head++; i += m;
          }
          return i;
        },
        spliceFromSock(so, p, len) {
          dem();
          if (!so.vao.length) return so.dong ? 0 : EAGAIN;
          let done = 0;
          while (done < len && so.vao.length && p.head - p.tail < p.size) {
            const s = p.ring[p.head % p.size], m = Math.min(PS, so.vao.length, len - done);
            s.page = moi(); s.page.data.set(so.vao.splice(0, m)); s.off = 0; s.len = m; s.merge = false; p.head++; done += m;
          }
          return done || EAGAIN;
        },
        /* bất biến: ref của mỗi trang = page cache + số slot đang giữ nó + số mảnh skb */
        kiem(noi) {
          const can = new Map(trang.map(p => [p, 0]));
          for (const f of files) for (const p of f.pages) can.set(p, can.get(p) + 1);
          for (const o of ong) {
            ok(o.head >= o.tail && o.head - o.tail <= o.size, noi + ": head/tail sai (head " + o.head + ", tail " + o.tail + ")");
            for (let i = o.tail; i < o.head; i++) { const s = o.ring[i % o.size]; ok(can.has(s.page), noi + ": slot đang dùng mà không trỏ tới trang"); ok(s.len > 0 && s.off >= 0 && s.off + s.len <= PS, noi + ": slot off=" + s.off + " len=" + s.len); can.set(s.page, can.get(s.page) + 1); }
          }
          for (const so of socks) for (const f of so.q) can.set(f.page, can.get(f.page) + 1);
          for (const p of trang) ok(p.ref === can.get(p), noi + ": trang " + p.id + " có ref " + p.ref + ", nhưng đang có " + can.get(p) + " nơi giữ nó");
          for (const f of files) f.pages.forEach((p, i) => { for (let j = 0; j < PS && i * PS + j < f.goc.length; j++) ok(p.data[j] === f.goc[i * PS + j], noi + ": nội dung page cache của file bị đổi (trang " + i + ", byte " + j + ")"); });
        },
      };
      return k;
    }

    const day = (n, tu) => Array.from({ length: n }, (_, i) => (i + (tu || 1)) % 251);
    const bang = (a, b, noi) => ok(a.length === b.length && a.every((v, i) => v === b[i]), noi + ": nhận " + a.length + " byte [" + a.slice(0, 12) + (a.length > 12 ? ",…" : "") + "], đúng phải là " + b.length + " byte [" + b.slice(0, 12) + (b.length > 12 ? ",…" : "") + "]");
    const slot = (p, i) => p.ring[(p.tail + i) % p.size];
    const xaSock = (k, so) => { k.recv(so, 1e9); return so.got; };

    /* ---------- kiểm ngẫu nhiên: so với mô hình byte, rồi rút gọn dãy lỗi ---------- */
    function sinh(seed) {
      let x = seed * 7919 + 13;
      const r = n => (x = (x * 48271) % 2147483647) % n;
      return Array.from({ length: 50 }, () => {
        const c = r(9);
        return c === 0 ? ["sendfile", 1 + r(60)] : c === 1 ? ["recvA", 1 + r(30)] : c === 2 ? ["splice", 1 + r(30)]
          : c === 3 ? ["write", 1 + r(20)] : c === 4 ? ["tee", 1 + r(30)] : c === 5 ? ["writeQ", 1 + r(30)]
          : c === 6 ? ["append", 1 + r(6)] : c === 7 ? ["recvB", 1 + r(40)] : ["space", 1 + r(40)];
      });
    }
    function chayDay(fns, ops) {
      const k = kernel(), f = k.file(day(75)), A = k.sock(20), B = k.sock(20), P = k.pipe(4), Q = k.pipe(3);
      let posF = 0, posS = 0, chu = 0;
      const mA = [], mB = [], mP = [], mQ = [];          // mô hình: byte phải nằm trong A, B, P, Q
      const trong = p => { let s = 0; for (let i = 0; i < p.head - p.tail; i++) s += slot(p, i).len; return s; };
      for (const [op, a] of ops) {
        const noi = op + "(" + a + ")";
        if (op === "sendfile") {
          const space = A.space, muon = Math.min(a, 75 - posF, space);
          const [ret, pos] = fns.sendfile(k, f, A, posF, a);
          const phai = muon ? muon : posF >= 75 ? 0 : EAGAIN;
          ok(ret === phai && pos === posF + muon, noi + " tại vị trí " + posF + ", socket còn " + space + ": trả [" + ret + ", " + pos + "], đúng là [" + phai + ", " + (posF + muon) + "]");
          mA.push(...f.goc.slice(posF, pos)); posF = pos;
        } else if (op === "splice") {
          const trongSlot = P.size - (P.head - P.tail);
          const muon = posS < 75 && trongSlot ? Math.min(a, 75 - posS, trongSlot * PS - posS % PS) : 0;
          const n = fns.spliceRead(k, f, posS, P, a);
          ok(n === muon, noi + " tại vị trí " + posS + ", trống " + trongSlot + " slot: trả " + n + ", đúng là " + muon);
          mP.push(...f.goc.slice(posS, posS + n)); posS += n;
        } else if (op === "write" || op === "writeQ") {
          const p = op === "write" ? P : Q, m = op === "write" ? mP : mQ, space = B.space;
          const co = trong(p), muon = Math.min(a, co, space);
          const n = fns.spliceWrite(k, p, B, a);
          ok(n === (muon || (co ? EAGAIN : 0)), noi + ", ống có " + co + " byte, socket còn " + space + ": trả " + n + ", đúng là " + (muon || (co ? EAGAIN : 0)));
          mB.push(...m.splice(0, muon));
        } else if (op === "tee") {
          let muon = 0;
          for (let i = 0; i < Math.min(P.head - P.tail, Q.size - (Q.head - Q.tail)); i++) muon += slot(P, i).len;
          muon = Math.min(a, muon);
          const n = fns.tee(k, P, Q, a);
          ok(n === muon, noi + ": trả " + n + ", đúng là " + muon);
          mQ.push(...mP.slice(0, muon));
        } else if (op === "append") {
          const b = Array.from({ length: a }, () => 200 + (chu++ % 50));
          const n = k.write(P, b); mP.push(...b.slice(0, n));
        } else if (op === "recvA") k.recv(A, a);
        else if (op === "recvB") k.recv(B, a);
        else B.space += a;
        k.kiem(noi);
      }
      bang(xaSock(k, A), mA, "socket A (sendfile)");
      bang(xaSock(k, B), mB, "socket B (splice)");
      ok(k.chep === 0, "có " + k.chep + " byte bị chép sang trang mới");
      k.kiem("cuối dãy");
    }
    function ngauNhien(fns, seed) {
      let ops = sinh(seed);
      const loi = o => { try { chayDay(fns, o); return null; } catch (e) { return e.fail || e.message || String(e); } };
      let m = loi(ops);
      if (!m) { stat.phep += ops.length; return; }
      for (let lai = true; lai;) {
        lai = false;
        for (let i = ops.length - 1; i >= 0; i--) {
          const thu = ops.slice(0, i).concat(ops.slice(i + 1)), mm = loi(thu);
          if (mm) { ops = thu; m = mm; lai = true; }
        }
      }
      ok(false, "hạt giống " + seed + ", dãy ngắn nhất: " + ops.map(o => o[0] + "(" + o[1] + ")").join(" → ") + ". " + m);
    }

    const TESTS = [
      { name: "spliceRead: đặt trang page cache vào ống, không chép", desc: "Mỗi slot trỏ đúng trang của file, ref tăng 1, byte CPU chép = 0.",
        run(e) { const k = kernel(), f = k.file(day(32)), p = k.pipe(4);
          const n = e.fns.spliceRead(k, f, 0, p, 24);
          ok(n === 24, "trả " + n + ", cần 24"); ok(p.head - p.tail === 3, "phải chiếm 3 slot, đang " + (p.head - p.tail));
          for (let i = 0; i < 3; i++) ok(slot(p, i).page === f.pages[i] && slot(p, i).len === 8, "slot " + i + " phải trỏ đúng trang page cache " + i + " (không phải bản chép)");
          ok(k.chep === 0, "đã chép " + k.chep + " byte"); k.kiem("sau spliceRead"); } },
      { name: "spliceRead: lệch trang và trang cuối ngắn", desc: "File 29 byte, đọc từ byte 5: off và len của từng slot phải đúng, dừng ở cuối file.",
        run(e) { const k = kernel(), f = k.file(day(29)), p = k.pipe(8);
          const n = e.fns.spliceRead(k, f, 5, p, 100);
          ok(n === 24, "từ byte 5 tới hết file 29 byte là 24, trả " + n);
          const th = [[5, 3], [0, 8], [0, 8], [0, 5]];
          ok(p.head - p.tail === 4, "cần 4 slot, đang " + (p.head - p.tail));
          th.forEach(([o, l], i) => ok(slot(p, i).off === o && slot(p, i).len === l, "slot " + i + ": off=" + slot(p, i).off + " len=" + slot(p, i).len + ", đúng là off=" + o + " len=" + l));
          ok(e.fns.spliceRead(k, f, 29, p, 10) === 0, "ở cuối file phải trả 0");
          ok(e.fns.spliceRead(k, f, 2, p, 3) === 3 && slot(p, 4).off === 2 && slot(p, 4).len === 3, "đọc 3 byte từ byte 2: một slot off=2 len=3");
          k.kiem("sau các lần đọc"); } },
      { name: "spliceRead: ống còn ít slot", desc: "Chỉ còn 1 slot thì chỉ đặt được một trang (kể cả phần lệch); ống đầy thì trả 0.",
        run(e) { const k = kernel(), f = k.file(day(40)), p = k.pipe(2);
          ok(e.fns.spliceRead(k, f, 0, p, 8) === 8, "lần đầu 8");
          const n = e.fns.spliceRead(k, f, 11, p, 30);
          ok(n === 5, "còn 1 slot, bắt đầu ở byte 11: chỉ 5 byte, trả " + n);
          ok(e.fns.spliceRead(k, f, 16, p, 8) === 0, "ống đầy phải trả 0");
          ok(p.head - p.tail === 2, "không được vượt số slot"); ok(slot(p, 0).page === f.pages[0] && slot(p, 0).len === 8, "slot cũ bị ghi đè"); k.kiem("ống đầy"); } },
      { name: "Slot dùng lại: write sau splice không được ghi vào trang page cache", desc: "Ống đã từng nhận write (cờ gộp còn đó). Splice vào slot cũ rồi write tiếp: file không được đổi.",
        run(e) { const k = kernel(), f = k.file(day(16)), p = k.pipe(2), so = k.sock(1000);
          k.write(p, [1, 2, 3]); k.write(p, day(8)); e.fns.spliceWrite(k, p, so, 1000); k.recv(so, 1000);
          ok(p.head === p.tail, "spliceWrite phải rút cạn ống");
          e.fns.spliceRead(k, f, 0, p, 3);
          k.write(p, [99, 98]);
          k.kiem("sau write"); so.got.length = 0; e.fns.spliceWrite(k, p, so, 1000);
          bang(xaSock(k, so), [1, 2, 3, 99, 98], "dữ liệu ra khỏi ống"); k.kiem("cuối"); } },
      { name: "spliceWrite: dời tham chiếu sang skb", desc: "Gửi hết: byte đúng, ống cạn, ref về đúng khi bên nhận đọc xong.",
        run(e) { const k = kernel(), f = k.file(day(30)), p = k.pipe(4), so = k.sock(1000);
          e.fns.spliceRead(k, f, 0, p, 30);
          const n = e.fns.spliceWrite(k, p, so, 30);
          ok(n === 30, "trả " + n + ", cần 30"); ok(p.head === p.tail, "ống phải rỗng"); k.kiem("sau gửi, chưa nhận");
          bang(xaSock(k, so), day(30), "bên nhận"); k.kiem("sau nhận"); ok(k.chep === 0, "đã chép " + k.chep + " byte");
          ok(e.fns.spliceWrite(k, p, so, 10) === 0, "ống rỗng phải trả 0"); } },
      { name: "spliceWrite: ghi thiếu giữa một slot", desc: "Socket chỉ còn 11 byte: slot đang dở phải ở lại, giữ tham chiếu, off và len cập nhật.",
        run(e) { const k = kernel(), f = k.file(day(24)), p = k.pipe(4), so = k.sock(11);
          e.fns.spliceRead(k, f, 0, p, 24);
          const n = e.fns.spliceWrite(k, p, so, 24);
          ok(n === 11, "trả " + n + ", cần 11"); ok(p.head - p.tail === 2, "còn 2 slot, đang " + (p.head - p.tail));
          ok(slot(p, 0).off === 3 && slot(p, 0).len === 5, "slot dở: off=3 len=5, đang off=" + slot(p, 0).off + " len=" + slot(p, 0).len);
          k.kiem("ghi thiếu");
          ok(e.fns.spliceWrite(k, p, so, 24) === EAGAIN, "socket đầy, ống còn dữ liệu: phải trả EAGAIN"); k.kiem("EAGAIN");
          k.recv(so, 7); ok(e.fns.spliceWrite(k, p, so, 6) === 6, "len = 6 nhỏ hơn chỗ trống 7: chỉ gửi 6"); k.kiem("gửi 6");
          k.recv(so, 100); ok(e.fns.spliceWrite(k, p, so, 100) === 7, "còn 7 byte"); bang(xaSock(k, so), day(24), "bên nhận"); k.kiem("cuối"); } },
      { name: "tee: nhân tham chiếu, không tiêu thụ", desc: "Hai ống cùng trỏ một trang; đọc cạn ống này không ảnh hưởng ống kia; bị giới hạn bởi len và slot trống.",
        run(e) { const k = kernel(), f = k.file(day(30)), p = k.pipe(4), q = k.pipe(4), a = k.sock(100), b = k.sock(100);
          e.fns.spliceRead(k, f, 2, p, 20);
          ok(e.fns.tee(k, p, q, 9) === 9, "tee 9 byte"); k.kiem("sau tee");
          ok(p.head - p.tail === 3 && slot(p, 0).len === 6 && slot(p, 1).len === 8, "nguồn không được đổi");
          ok(slot(q, 1).page === slot(p, 1).page && slot(q, 1).len === 3, "slot thứ hai của đích: cùng trang, len 3");
          e.fns.spliceWrite(k, p, a, 100); k.kiem("cạn nguồn"); e.fns.spliceWrite(k, q, b, 100);
          bang(xaSock(k, a), day(20, 3), "nhánh gốc"); bang(xaSock(k, b), day(9, 3), "nhánh tee"); k.kiem("cuối"); ok(k.chep === 0, "tee không được chép");
          const r = k.pipe(2); e.fns.spliceRead(k, f, 0, p, 30); ok(e.fns.tee(k, p, r, 100) === 16, "đích chỉ có 2 slot: 16 byte"); k.kiem("đích đầy"); } },
      { name: "tee: bản sao của slot không được gộp", desc: "Nguồn là dữ liệu write (slot cho gộp). Sau tee, write thêm vào đích không được làm đổi trang dùng chung.",
        run(e) { const k = kernel(), p = k.pipe(4), q = k.pipe(4), a = k.sock(100), b = k.sock(100);
          k.write(p, [1, 2, 3]); e.fns.tee(k, p, q, 100);
          k.write(q, [4, 5]); k.write(p, [6]);
          e.fns.spliceWrite(k, p, a, 100); e.fns.spliceWrite(k, q, b, 100);
          bang(xaSock(k, a), [1, 2, 3, 6], "nhánh gốc"); bang(xaSock(k, b), [1, 2, 3, 4, 5], "nhánh tee"); k.kiem("cuối");
          const f = k.file(day(16)), r = k.pipe(2), c = k.sock(100);
          k.write(r, day(16)); e.fns.spliceWrite(k, r, c, 100); k.recv(c, 100);   /* đích đã từng nhận write: slot còn cờ gộp */
          e.fns.spliceRead(k, f, 0, p, 3); e.fns.tee(k, p, r, 100); k.write(r, [7, 7]); k.kiem("write vào đích đã dùng lại"); } },
      { name: "sendfile: trả thiếu rồi lặp tiếp", desc: "Socket nhỏ: mỗi lần trả đúng số đã gửi và vị trí mới, ống ẩn cạn, ghép lại đúng file.",
        run(e) { const k = kernel(), f = k.file(day(77)), so = k.sock(13);
          let pos = 0, lan = 0;
          while (pos < 77) {
            const [ret, moi] = e.fns.sendfile(k, f, so, pos, 77 - pos);
            const can = Math.min(13, 77 - pos);
            ok(ret === can && moi === pos + can, "lần " + (lan + 1) + ": trả [" + ret + ", " + moi + "], đúng là [" + can + ", " + (pos + can) + "]");
            ok(k.an.head === k.an.tail, "ống ẩn còn dữ liệu sau khi sendfile trả về"); k.kiem("lần " + (lan + 1));
            const [r2, m2] = e.fns.sendfile(k, f, so, moi, 77 - moi);
            ok(moi >= 77 ? r2 === 0 : r2 === EAGAIN && m2 === moi, "socket đầy: phải trả [EAGAIN, " + moi + "], đang [" + r2 + ", " + m2 + "]");
            pos = moi; k.recv(so, 100); ok(++lan < 30, "không tiến");
          }
          bang(xaSock(k, so), day(77), "bên nhận"); k.kiem("cuối");
          const s2 = k.sock(100), [r, m] = e.fns.sendfile(k, f, s2, 10, 7); ok(r === 7 && m === 17, "count = 7 từ byte 10: trả [7, 17], đang [" + r + ", " + m + "]"); bang(xaSock(k, s2), day(7, 11), "count nhỏ");
          const s3 = k.sock(1000), [r3, m3] = e.fns.sendfile(k, f, s3, 0, 77);
          ok(r3 === 77 && m3 === 77, "socket còn nhiều chỗ, file dài hơn ống ẩn: một lần gọi phải gửi đủ 77, đang [" + r3 + ", " + m3 + "]"); bang(xaSock(k, s3), day(77), "gửi một lần"); } },
      { name: "sendfile: file bị cắt giữa chừng", desc: "Cắt file giữa hai lần gọi: phải trả phần còn lại rồi trả 0, không lặp mãi.",
        run(e) { const k = kernel(), f = k.file(day(80)), so = k.sock(20);
          const [a, p1] = e.fns.sendfile(k, f, so, 0, 80); ok(a === 20, "lần đầu 20, trả " + a); k.recv(so, 100);
          f.truncate(27);
          const [b, p2] = e.fns.sendfile(k, f, so, p1, 60); ok(b === 7 && p2 === 27, "còn 7 byte: trả [7, 27], đang [" + b + ", " + p2 + "]"); k.recv(so, 100);
          const [c, p3] = e.fns.sendfile(k, f, so, p2, 53); ok(c === 0 && p3 === 27, "hết file: trả [0, 27], đang [" + c + ", " + p3 + "]");
          f.truncate(5); const [d] = e.fns.sendfile(k, f, so, p3, 10); ok(d === 0, "vị trí đã vượt quá cuối file: trả 0, đang " + d);
          bang(so.got, day(27), "bên nhận"); k.kiem("cuối"); } },
      { name: "Proxy: bên nhận chậm, không mất byte", desc: "socket → ống → socket, đích hết chỗ giữa slot. Dữ liệu kẹt phải nằm lại trong ống; chỉ xong khi nguồn đóng và ống cạn.",
        run(e) { const k = kernel(), src = k.sock(0, day(100), true), p = k.pipe(3), dst = k.sock(5);
          let xong = false, vong = 0;
          while (!xong) {
            xong = e.fns.proxyStep(k, src, p, dst); k.kiem("vòng " + vong);
            if (xong) ok(p.head === p.tail && !src.vao.length, "báo xong khi còn " + src.vao.length + " byte chưa đọc và " + (p.head - p.tail) + " slot chưa gửi");
            k.recv(dst, 5); ok(++vong < 100, "không bao giờ xong: đã nhận " + dst.got.length + "/100 byte");
          }
          bang(xaSock(k, dst), day(100), "bên nhận"); k.kiem("cuối"); ok(k.chep === 0, "proxy không được chép"); } },
      { name: "Proxy: nguồn im tạm thời khác với đã đóng", desc: "EAGAIN từ nguồn không phải kết thúc; đích đầy lúc nguồn vừa đóng cũng chưa phải kết thúc.",
        run(e) { const k = kernel(), src = k.sock(0, [], false), p = k.pipe(4), dst = k.sock(0);
          ok(e.fns.proxyStep(k, src, p, dst) === false, "nguồn chưa có gì (EAGAIN): chưa xong");
          src.vao.push(...day(12)); ok(e.fns.proxyStep(k, src, p, dst) === false, "đích không còn chỗ: chưa xong"); k.kiem("đích đầy");
          src.dong = true; ok(e.fns.proxyStep(k, src, p, dst) === false, "nguồn đóng nhưng ống còn 12 byte: chưa xong"); k.kiem("nguồn đóng");
          dst.space = 100; const x = e.fns.proxyStep(k, src, p, dst), y = x || e.fns.proxyStep(k, src, p, dst);
          ok(y, "đích đã có chỗ, gửi hết rồi phải báo xong"); bang(xaSock(k, dst), day(12), "bên nhận"); k.kiem("cuối"); } },
      { name: "Kiểm ngẫu nhiên, 8 hạt giống", desc: "Trộn sendfile, spliceRead, spliceWrite, tee, write, recv. So từng byte và từng tham chiếu; lỗi thì in dãy ngắn nhất.",
        run(e) { for (let s = 1; s <= 8; s++) ngauNhien(e.fns, s); last = stat; } },
    ];
    function metaOf() { return last ? last.phep + " thao tác ngẫu nhiên" : ""; }
