// ep = { items: [], ready: [] } (được thêm trường tùy ý)
// k.file(fd) → file | null;  file.poll() → mặt nạ hiện tại;  file.addWaiter(fn) → hàm gỡ
// Bản này khóa theo fd, không hỏi poll(), không xếp lại LT.
function epCtl(k, ep, op, fd, events, data) {
  const file = k.file(fd);
  if (!file) return "EBADF";
  let it = ep.items.find(x => x.fd === fd);
  if (op === "ADD") {
    if (it) return "EEXIST";
    it = { file, fd, events, data };
    ep.items.push(it);
    it.go = file.addWaiter(() => ep.ready.push(it));
    return "ok";
  }
  if (!it) return "ENOENT";
  if (op === "DEL") {
    ep.items.splice(ep.items.indexOf(it), 1);
    return "ok";
  }
  it.events = events;
  it.data = data;
  return "ok";
}

function epWait(k, ep, maxevents) {
  const lay = ep.ready.splice(0, maxevents);
  for (const it of lay) k.copyOut({ events: k.IN, data: it.data });
}

function epRelease(k, ep, file) {
}

// Server ET: io.wait(timeout) → [fd]; io.read(fd) → 1 (được một khối) | 0 (EOF) | -1 (EAGAIN)
// io.close(fd); io.QUOTA: số lần read tối đa cho một fd trong một vòng. s = { cho: [] }
function vong(s, io) {
  for (const fd of io.wait(-1)) {
    if (io.read(fd) === 0) io.close(fd);
  }
}
