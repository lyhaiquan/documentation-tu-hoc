// Lời giải mẫu
function epCtl(k, ep, op, fd, events, data) {
  const file = k.file(fd);
  if (!file) return "EBADF";
  let it = ep.items.find(x => x.file === file && x.fd === fd);    // khóa (file, fd)
  if (op === "ADD") {
    if (it) return "EEXIST";
    it = { file, fd, events: events | k.ERR | k.HUP, data, cho: false };
    ep.items.push(it);
    it.go = file.addWaiter(mask => {                             // ep_poll_callback
      if (!(it.events & ~(k.ET | k.ONESHOT))) return;            // ONESHOT đã tắt
      if (mask && !(mask & it.events)) return;
      xep(ep, it);
    });
    if (file.poll() & it.events) xep(ep, it);                    // đã sẵn sàng từ trước
    return "ok";
  }
  if (!it) return "ENOENT";
  if (op === "DEL") { goMuc(ep, it); return "ok"; }
  it.events = events | k.ERR | k.HUP;
  it.data = data;
  if (file.poll() & it.events) xep(ep, it);
  return "ok";
}

function xep(ep, it) {
  if (!it.cho) { it.cho = true; ep.ready.push(it); }
}

function goMuc(ep, it) {
  it.go();
  ep.items.splice(ep.items.indexOf(it), 1);
  const i = ep.ready.indexOf(it);
  if (i >= 0) ep.ready.splice(i, 1);
}

function epWait(k, ep, maxevents) {
  const lay = ep.ready;
  ep.ready = [];                     // sự kiện tới từ đây vào danh sách mới (vai trò của ovflist)
  const lt = [];
  let i = 0, n = 0;
  for (; i < lay.length && n < maxevents; i++) {
    const it = lay[i];
    it.cho = false;                  // hạ cờ TRƯỚC khi hỏi
    const r = it.file.poll() & it.events;
    if (!r) continue;                // đã hết: không báo, không xếp lại
    k.copyOut({ events: r, data: it.data });
    n++;
    if (it.events & k.ONESHOT) it.events &= k.ET | k.ONESHOT;
    else if (!(it.events & k.ET)) lt.push(it);
  }
  const moi = ep.ready.filter(it => !lt.includes(it));
  ep.ready = [...lay.slice(i), ...moi, ...lt];
  for (const it of lt) it.cho = true;
}

function epRelease(k, ep, file) {
  for (const it of ep.items.filter(x => x.file === file)) goMuc(ep, it);
}

function vong(s, io) {
  for (const fd of io.wait(s.cho.length ? 0 : -1))
    if (!s.cho.includes(fd)) s.cho.push(fd);
  const luot = s.cho;
  s.cho = [];
  for (const fd of luot) {
    let con = true;
    for (let i = 0; i < io.QUOTA; i++) {
      const n = io.read(fd);
      if (n === 1) continue;
      if (n === 0) io.close(fd);
      con = false;
      break;
    }
    if (con) s.cho.push(fd);         // hết hạn mức: tự nhớ, ET sẽ không nhắc
  }
}
