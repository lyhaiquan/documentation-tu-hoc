// Có sẵn: k.PS (8 byte một trang), k.EAGAIN, k.get(page), k.put(page),
//   file.size, file.pages[i] = trang page cache { data, ref }
//   pipe = { ring, size, head, tail }: slot thứ i là pipe.ring[i % pipe.size] = { page, off, len, merge }
//   k.sockPush(sock, page, off, len) → số byte socket nhận (0..len); skb tự giữ tham chiếu của nó
//   k.spliceFromSock(sock, pipe, len) → số byte, 0 = đầu kia đã đóng, k.EAGAIN = chưa có gì
//   k.internalPipe() → ống ẩn, đang rỗng; k.allocPage() → trang mới (ref = 1)
// Bản ngây thơ: chép mọi thứ, không xử lý ghi thiếu. Viết lại cho đúng.

function spliceRead(k, file, pos, pipe, len) {
  let done = 0;
  while (done < len && pos + done < file.size) {
    const page = k.allocPage();                      // chép sang trang mới
    const src = file.pages[Math.floor((pos + done) / k.PS)];
    page.data.set(src.data);
    const n = Math.min(k.PS, len - done);
    const s = pipe.ring[pipe.head % pipe.size];
    s.page = page; s.off = 0; s.len = n;
    pipe.head++;
    done += n;
  }
  return done;
}

function spliceWrite(k, pipe, sock, len) {
  let done = 0;
  while (done < len && pipe.head !== pipe.tail) {
    const s = pipe.ring[pipe.tail % pipe.size];
    done += k.sockPush(sock, s.page, s.off, s.len);
    k.put(s.page);
    pipe.tail++;
  }
  return done;
}

function tee(k, src, dst, len) {
  return 0;
}

function sendfile(k, file, sock, pos, count) {       // trả [số byte hoặc k.EAGAIN, vị trí mới]
  const pipe = k.internalPipe();
  const n = spliceRead(k, file, pos, pipe, count);
  spliceWrite(k, pipe, sock, n);
  return [n, pos + n];
}

function proxyStep(k, src, pipe, dst) {              // một vòng epoll; trả true khi đã xong hẳn
  const n = k.spliceFromSock(src, pipe, 1e9);
  spliceWrite(k, pipe, dst, 1e9);
  return n <= 0;
}
