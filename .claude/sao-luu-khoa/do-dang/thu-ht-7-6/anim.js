/* Sân khấu: ba trang page cache thành khối (tầng trên), slot ống và skb chỉ vào trang (hai tầng giữa), bên nhận (đáy). */
const X = [290, 460, 630];
const T = (s, c) => [s, c || "p"];
const Tr = (ch, ref, k) => ({ ch, ref, ...k });
const BA = (ch, ref) => [Tr(ch[0], ref), Tr(ch[1], ref), Tr(ch[2], ref)];
HT.scene({
  el: "#demo", vb: [960, 600], aria: "So đường đi của byte: read và write chép hai lần; sendfile chỉ đặt tham chiếu trang; proxy qua ống và tee; sửa file khi trang còn trong hàng gửi",
  legend: [["kem", "trang page cache"], ["coban", "slot ống"], ["bo", "skb, hàng gửi"], ["cam", "bản chép"], ["loi", "sai hoặc bị đổi"]],
  term: true,
  modes: [
    { name: "read + write", sub: "CPU chép hai lần", steps: [
      { k: 1, p: BA("CCC", 1), dia: 1, cpu: 0, v: "Đĩa → page cache: DMA, CPU không chép", n: "File nằm trên đĩa được thiết bị chép thẳng vào page cache. Lần sau đã có sẵn thì bước này cũng không cần.", term: [T("cat f200 > /dev/null   # đã nằm trong page cache")] },
      { k: 1, p: BA("CCC", 1), u: 1, cpu: 1, v: "read(): CPU chép trang ra đệm của bạn", n: "read trả về một bản riêng trong user space. Đây là lần chép thứ nhất, và chương trình sẽ không nhìn vào nó.", term: [T("read(file, buf, 65536) = 65536")] },
      { k: 1, p: BA("CCC", 1), u: 1, s: 1, cpu: 2, v: "write(): CPU chép đệm vào socket", n: "Kernel không được giữ con trỏ tới đệm của bạn, vì write trả về là bạn được sửa nó. Nên nó chép thêm lần nữa vào sk_buff.", term: [T("write(sock, buf, 65536) = 65536")] },
      { k: 1, p: BA("CCC", 1), s: 1, card: 1, cpu: 2, v: "Card đọc skb bằng DMA", n: "Từ hàng gửi trở đi CPU không phải chép nữa. Hai lần chép ở trên là phần thừa.", term: [T("gói rời card (loopback thì tới thẳng bên nhận)")] },
      { k: 1, p: BA("CCC", 1), u: 1, s: 1, cpu: 2, nhieu: 1, bad: 1, v: "1 GB gửi đi là 2 GB CPU phải chép", n: "Đo ở khối 64 KB: bên gửi tốn 371 ms CPU cho 1 GB, toàn là sys. Đệm to hơn chỉ bớt syscall, không bớt lần chép nào.", term: [T("rw64k  gửi sys 0.371 | 2.83 GB/s", "warn")] },
    ] },
    { name: "sendfile", sub: "chỉ đặt tham chiếu", steps: [
      { k: 2, p: BA("CCC", 1), sl: [0, 0, 0], cpu: 0, v: "Ống ẩn 16 slot, chưa có gì", n: "sendfile vào socket mượn một ống giấu trong task_struct. Một slot chỉ là (trang, offset, len).", term: [T("sendfile(sock, file, &off, 12288)")] },
      { k: 2, p: BA("CCC", 2), sl: [1, 1, 1], cpu: 0, v: "Slot trỏ vào trang: ref 1 → 2", n: "filemap_splice_read tìm trang trong page cache rồi tăng số tham chiếu. Không byte nào đổi chỗ.", term: [T("filemap_splice_read → folio_get")] },
      { k: 2, p: BA("CCC", 3), sl: [1, 1, 1], sk: [1, 1, 1], cpu: 0, v: "skb nhận trang làm frag: ref 3", n: "splice_to_socket gửi các slot với MSG_SPLICE_PAGES. TCP gắn chính trang đó vào sk_buff và tự giữ tham chiếu.", term: [T("tcp_sendmsg_locked → skb_splice_from_iter")] },
      { k: 2, p: BA("CCC", 2), sl: [0, 0, 0], sk: [1, 1, 1], day: 1, cpu: 0, v: "Ống nhả ref, skb còn giữ", n: "Slot rỗng lại cho vòng sau. Trang giờ được giữ bởi page cache và bởi hàng gửi.", term: [T("sendfile trả 12288", "ok")] },
      { k: 2, p: BA("CCC", 2), sk: [1, 1, 1], day: 1, card: 1, cpu: 0, good: 1, v: "Card đọc thẳng từ page cache", n: "Card có scatter-gather ghép header với các mảnh trang và tự tính checksum. Đoạn này là đọc mã: máy đo không có card thật.", term: [T("sendfile  gửi sys 0.033 | 7.71 GB/s", "ok")] },
      { k: 2, p: BA("CCC", 1), cpu: 0, v: "ACK về: skb được giải phóng, ref 1", n: "TCP phải giữ trang tới khi đối phương xác nhận, vì còn có thể truyền lại. Sau ACK chỉ còn page cache giữ.", term: [T("ACK → put_page")] },
      { k: 2, p: [Tr("C", 2), Tr("C", 2), Tr("C", 1)], sk: [1, 1, 0], day: 1, sl: [0, 0, 2], cpu: 0, bad: 1, v: "Socket đầy: bỏ slot thừa, lùi vị trí", n: "Chỉ hai trang được nhận. Slot còn lại bị bỏ, vị trí file dừng sau byte đã gửi. Lần gọi sau đọc lại trang đó, không mất gì.", term: [T("sendfile = 8192, offset = 8192", "warn"), T("gọi tiếp: EAGAIN", "err")] },
    ] },
    { name: "Proxy + tee", sub: "socket → ống → socket", steps: [
      { k: 3, o: [1, 1, 1], lg: [0, 0, 0], v: "splice vào: dữ liệu nằm trong ống", n: "Proxy không cần thấy nội dung, nên chuyển từ socket vào ống. Byte đã ra khỏi socket nguồn, giờ chỉ còn ở trong ống.", term: [T("splice(vao, ong[1], 65536) = 12288")] },
      { k: 3, o: [1, 1, 1], lg: [1, 1, 1], v: "tee: ống log trỏ cùng các trang", n: "tee nhân tham chiếu, không tiêu thụ. Slot sao ra không được mang cờ cho gộp, nếu không write sau đó sửa vào trang đang dùng chung.", term: [T("tee(ong, log, 12288) = 12288")] },
      { k: 3, o: [0, 2, 1], lg: [1, 1, 1], ra: 1, v: "Đích chậm: chỉ nhận một phần", n: "splice ra trả ít hơn số trong ống. Slot dở ghi lại offset và len mới, giữ tham chiếu.", term: [T("splice(ong[0], ra, 12288) = 6144", "warn")] },
      { k: 3, o: [0, 0, 0], lg: [1, 1, 1], ra: 1, mat: 1, bad: 1, v: "Sai: đóng ống lúc EAGAIN là mất byte", n: "6144 byte còn lại đã rời socket nguồn. Không tua lại socket được như file, nên bỏ ống là mất hẳn.", term: [T("close(ong) → bên đích thiếu 6144 byte", "err")] },
      { k: 3, o: [0, 0, 0], lg: [1, 1, 1], ra: 2, good: 1, v: "Đúng: chờ EPOLLOUT rồi splice tiếp", n: "Giữ nguyên ống, đăng ký chờ đích ghi được. Chỉ coi là xong khi nguồn đã đóng và ống đã cạn.", term: [T("splice(ong[0], ra, 6144) = 6144", "ok")] },
      { k: 3, o: [0, 0, 0], lg: [0, 0, 0], ra: 2, ghi: 1, v: "Ống log cạn: trang hết người giữ", n: "Người giữ cuối cùng nhả ra thì trang được trả. Từ đầu tới cuối CPU không chép dữ liệu trong kernel.", term: [T("splice(log[0], file_log, 12288) = 12288", "ok")] },
    ] },
    { name: "Sửa file đang gửi", sub: "trang còn bay", steps: [
      { k: 4, p: BA("CCC", 2), sk: [1, 1, 1], nh: "???", v: "sendfile đã trả, bên nhận chưa đọc", n: "Chương trình gửi tưởng đã xong. Thực ra hàng gửi và hàng nhận mới chỉ trỏ vào trang của file.", term: [T("sendfile trả 20000")] },
      { k: 4, p: [Tr("C", 2), Tr("M", 2, { sua: 1 }), Tr("C", 2)], sk: [1, 1, 1], nh: "???", bad: 1, v: "pwrite sửa ngay trên trang đó", n: "Ghi qua page cache chép byte mới vào chính trang đang được skb trỏ tới.", term: [T("pwrite(file, \"MMMM…\", 4096, 4096)", "warn")] },
      { k: 4, p: [Tr("C", 1), Tr("M", 1, { sua: 1 }), Tr("C", 1)], nh: "CMC", bad: 1, v: "Bên nhận thấy bản lai C · M · C", n: "Không phải bản lúc gọi sendfile, cũng không phải bản mới hoàn chỉnh. Đo thật trên loopback và veth.", term: [T("[4096, 8192) = 'M'", "err")] },
      { k: 4, p: [Tr("C", 2), Tr("0", 2, { sua: 1 }), Tr("C", 1, { roi: 1 })], sk: [1, 1, 1], nh: "???", bad: 1, v: "ftruncate: nửa trang thành 0, trang sau rời cache", n: "Trang bị cắt dở được điền 0 tại chỗ. Trang bị bỏ trọn không còn thuộc file nhưng skb vẫn giữ, nên nội dung cũ còn nguyên.", term: [T("ftruncate(file, 6000)", "warn"), T("nhận: C | byte 0 ở [6000, 8192) | C", "err")] },
      { k: 4, p: BA("CCC", 1), sk: [1, 1, 1], moi: 1, nh: "CCC", good: 1, v: "rename: inode mới, trang cũ không ai đụng", n: "File mới có trang riêng. Hàng gửi vẫn giữ trang của inode cũ cho tới khi ACK.", term: [T("ghi moi.tmp; rename(moi.tmp, thu.dat)", "ok")] },
      { k: 4, p: [Tr("C", 1), Tr("M", 1, { sua: 1 }), Tr("C", 1)], sk: [2, 2, 2], nh: "CCC", cpu: 1, v: "Card không có SG: kernel đã chép", n: "Ngay trước driver, kernel gom mảnh vào đệm riêng. Bên nhận thấy bản cũ, và CPU lại phải chép.", term: [T("ethtool -K v0 sg off", "warn"), T("nhận: toàn 'C'")] },
    ] },
  ],
  draw(g, S) {
    const nhan = (key, x, y, t) => g.text(key, x, y, t, { size: 19, weight: 700 });
    if (S.k === 3) {
      g.plate("pa", 92, 192, 72, { tone: "mo" }); g.block("A", 92, 180, { r: 56, h: 54, text: "vào", ts: 22, tone: "bo" });
      g.plate("pb", 868, 192, 72, { tone: "mo" }); g.block("B", 868, 180, { r: 56, h: 54, text: "ra", ts: 22, tone: S.mat ? "loi" : "bo" });
      nhan("o", 460, 80, "ống của proxy"); nhan("l", 460, 318, "ống log (tee)");
      for (let i = 0; i < 3; i++) {
        const x = X[i];
        g.plate("so" + i, x, 192, 66, { tone: "mo" });
        g.plate("sl" + i, x, 424, 66, { tone: "mo" });
        if (S.o[i]) g.block("d" + i, x, 180, { r: 56, h: S.o[i] === 2 ? 26 : 52, text: S.o[i] === 2 ? "2K" : "4K", ts: 20, tone: "coban", from: "A", lift: 70 });
        if (S.lg[i]) g.block("t" + i, x, 412, { r: 56, h: 52, text: "4K", ts: 20, tone: "coban", from: "d" + i, lift: 6 });
        g.text("rf" + i, x, 260, "ref " + ((S.o[i] ? 1 : 0) + (S.lg[i] ? 1 : 0)), { size: 19, tone: "mo", weight: 700 });
      }
      if (S.ra) g.slab("gui", 790, 240, 156, 56, { text: "đã gửi", sub: S.ra === 2 ? "12288" : "6144", tone: S.mat ? "loi" : "bo" });
      if (S.ghi) g.slab("fl", 790, 390, 156, 56, { text: "file log", sub: "12288", tone: "ok" });
      if (S.mat) { g.text("mm", 868, 340, "mất 6144", { size: 22, weight: 800, tone: "loi" }); g.shock("B", { at: [.3, .8] }); }
      if (!S.ra) g.wire("wa", "A:r", [222, 172], { tone: "bo" });
      if (S.ra) g.wire("wb", [700, 172], "B:l", { tone: "bo", flow: S.mat ? 0 : 1 });
      if (S.good) g.pulse("wb", { text: "6K", at: [.1, .7] });
      g.text("kl", 460, 510, S.mat ? "byte trong ống không còn bản nào khác" : "kernel chỉ chuyển tham chiếu trang", { size: 19, tone: S.mat ? "loi" : "mo" });
      return;
    }
    g.text("lpc", 100, 120, "page cache", { size: 19, weight: 700 });
    for (let i = 0; i < 3; i++) {
      const x = X[i], p = S.p[i];
      g.plate("pl" + i, x, 162, 66, { tone: "mo" });
      g.block("P" + i, x, 148, { r: 56, h: 50, text: p.ch === "0" ? "C | 0" : p.ch.repeat(3), ts: 21, tone: p.sua ? "loi" : p.roi ? "cam" : "kem", lift: 0 });
      g.text("rf" + i, x, 218, "ref " + p.ref + (p.roi ? " · rời cache" : ""), { size: 19, tone: p.roi ? "loi" : "mo", weight: 700 });
    }
    const hang = (y, ten) => g.text("h" + y, 100, y + 30, ten, { size: 19, weight: 700 });
    if (S.k === 1) {
      if (S.dia) { g.disk("dia", 860, 168, { r: 52, h: 58, name: "đĩa", tone: "socola" }); g.wire("wd", "dia:l", "P2:r", { tone: "coban" }); g.pulse("wd", { tone: "coban", at: [.1, .7] }); }
      if (S.u) { hang(270, "đệm của bạn"); X.forEach((x, i) => g.slab("u" + i, x - 70, 270, 140, 54, { text: "bản chép", tone: "cam" })); }
      if (S.u && !S.s) X.forEach((x, i) => g.wire("cu" + i, "P" + i + ":b", "u" + i + ":t", { tone: "bo" }));
      if (S.s) { hang(390, "hàng gửi"); X.forEach((x, i) => g.slab("s" + i, x - 70, 390, 140, 54, { text: "skb (chép)", tone: "bo" })); }
      if (S.s && S.u && !S.nhieu) X.forEach((x, i) => g.wire("cs" + i, "u" + i + ":b", "s" + i + ":t", { tone: "bo" }));
    } else {
      if (S.sl) { hang(270, "slot ống ẩn"); S.sl.forEach((v, i) => g.slab("u" + i, X[i] - 70, 270, 140, 54, { text: v === 2 ? "bỏ" : v ? "→ trang " + i : "trống", tone: v === 2 ? "loi" : v ? "coban" : "mo" })); }
      if (S.sk) { hang(390, "hàng gửi"); S.sk.forEach((v, i) => g.slab("s" + i, X[i] - 70, 390, 140, 54, { text: v === 2 ? "bản chép" : v ? "frag → " + i : "hết chỗ", tone: v === 2 ? "cam" : v ? "bo" : "mo" })); }
      if (S.sl && !S.sk) S.sl.forEach((v, i) => v && g.wire("a" + i, "u" + i + ":t", [X[i], 232], { tone: "coban" }));
      if (S.sk && S.day) S.sk.forEach((v, i) => v && g.pulse("w" + i, { at: [.1, .6] }));
      if (S.sk && !S.sl) S.sk.forEach((v, i) => v === 1 && g.wire("z" + i, "s" + i + ":t", [X[i], 234], { tone: "bo" }));
      if (S.sk && S.sl) S.sk.forEach((v, i) => S.sl[i] === 1 && g.wire("k" + i, "u" + i + ":b", "s" + i + ":t", { tone: "coban" }));
    }
    if (S.card) {
      g.plate("pc", 858, 432, 78, { tone: "mo" }); g.block("card", 858, 418, { r: 62, h: 58, text: "card", ts: 22, tone: "coban" });
      g.wire("dma", "s2:r", "card:l", { tone: "coban" }); g.pulse("dma", { text: "DMA", tone: "coban", at: [.2, .8] });
    }
    if (S.cpu !== undefined) g.slab("cpu", 752, 24, 192, 58, { text: "CPU chép", sub: S.nhieu ? "2 GB cho 1 GB" : S.cpu + " lần", tone: S.cpu ? "cam" : "ok" });
    if (S.moi) { g.slab("moi", 752, 112, 192, 58, { text: "inode mới", sub: "trang MMM", tone: "coban" }); g.text("ten", 848, 200, "tên trỏ sang", { size: 19, tone: "mo" }); }
    if (S.nh) {
      hang(478, "bên nhận đọc");
      [0, 1, 2].forEach(i => g.slab("n" + i, X[i] - 70, 480, 140, 54, { text: S.nh === "???" ? "chưa đọc" : S.nh[i].repeat(3), tone: S.nh === "???" ? "mo" : S.nh[i] === "M" ? "loi" : "ok" }));
    }
    if (S.bad && S.k === 2) g.shock("u2", { at: [.4, .9] });
    if (S.bad && S.k === 4) g.shock("P1", { at: [.3, .8] });
  },
});
