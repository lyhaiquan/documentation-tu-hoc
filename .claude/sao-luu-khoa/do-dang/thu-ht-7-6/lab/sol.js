function spliceRead(k, file, pos, pipe, len) {
  let done = 0;
  while (done < len && pos < file.size && pipe.head - pipe.tail < pipe.size) {
    const off = pos % k.PS;
    const n = Math.min(k.PS - off, len - done, file.size - pos);
    const page = file.pages[Math.floor(pos / k.PS)];
    k.get(page);                                     // ống giữ thêm một tham chiếu, không chép
    const s = pipe.ring[pipe.head % pipe.size];
    s.page = page; s.off = off; s.len = n;
    s.merge = false;                                 // slot dùng lại: gán đủ MỌI trường
    pipe.head++;
    pos += n; done += n;
  }
  return done;
}

function spliceWrite(k, pipe, sock, len) {
  let done = 0;
  while (done < len && pipe.head !== pipe.tail) {
    const s = pipe.ring[pipe.tail % pipe.size];
    const want = Math.min(s.len, len - done);
    const n = k.sockPush(sock, s.page, s.off, want);
    s.off += n; s.len -= n; done += n;
    if (s.len === 0) {                               // hết slot mới trả tham chiếu của ống
      k.put(s.page);
      s.page = null;
      pipe.tail++;
    }
    if (n < want) break;                             // socket đầy
  }
  if (done === 0 && len > 0 && pipe.head !== pipe.tail) return k.EAGAIN;
  return done;
}

function tee(k, src, dst, len) {
  let done = 0;
  for (let i = src.tail; i < src.head && done < len && dst.head - dst.tail < dst.size; i++) {
    const a = src.ring[i % src.size];
    const b = dst.ring[dst.head % dst.size];
    k.get(a.page);
    b.page = a.page; b.off = a.off;
    b.len = Math.min(a.len, len - done);
    b.merge = false;                                 // trang đang dùng chung: cấm nối thêm
    dst.head++;
    done += b.len;
  }
  return done;
}

function sendfile(k, file, sock, pos, count) {
  const pipe = k.internalPipe();
  let total = 0, full = false;
  while (total < count && !full) {
    const n = spliceRead(k, file, pos, pipe, count - total);
    if (n === 0) break;                              // hết file (hoặc file vừa bị cắt)
    const w = spliceWrite(k, pipe, sock, n);
    if (w > 0) { pos += w; total += w; }             // vị trí chỉ tiến theo số ĐÃ GỬI
    if (w < n) full = true;
  }
  while (pipe.head !== pipe.tail) {                  // bỏ phần còn trong ống ẩn
    const s = pipe.ring[pipe.tail % pipe.size];
    k.put(s.page);
    s.page = null;
    pipe.tail++;
  }
  return [total === 0 && full ? k.EAGAIN : total, pos];
}

function proxyStep(k, src, pipe, dst) {
  const n = k.spliceFromSock(src, pipe, 1e9);        // đầy ống hay chưa có gì: EAGAIN
  if (pipe.head !== pipe.tail) spliceWrite(k, pipe, dst, 1e9);
  return n === 0 && pipe.head === pipe.tail;         // nguồn đóng VÀ ống đã cạn
}
