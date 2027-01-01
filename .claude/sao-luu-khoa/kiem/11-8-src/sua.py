p='bai/11-8.txt'; s=open(p,encoding='utf8').read()
def sub(a,b):
    global s
    assert s.count(a)==1,a; s=s.replace(a,b)
i=s.index("```js bao.js"); j=s.index("```js that.js")
bao=open('kiem/11-8-src/bao.js',encoding='utf8').read()
bao=bao.replace("  cua:     { rai: 0,  backoff: false, cua: 2000 },  // chỉ sửa server: tối đa 2.000 kết nối đang chờ bắt tay\n  cahai:   { rai: 60, backoff: true,  cua: 2000 },",
"  cua:     { rai: 0,  backoff: false, cua: 1000 },  // chỉ sửa server: tối đa 1.000 bắt tay đang chờ\n  cua2000: { rai: 0,  backoff: false, cua: 2000 },  // trần gấp đôi: xem nó hỏng thế nào\n  cahai:   { rai: 60, backoff: true,  cua: 1000 },")
open('kiem/11-8-src/bao.js','w',encoding='utf8',newline='\n').write(bao)
s=s[:i]+"```js bao.js · mô phỏng 30.000 client, chạy: node bao.js ngay | backoff | rai | cua | cua2000 | cahai\n"+bao+"```\n"+s[j:]

a=s.index("```text\nche_do=cua "); b=s.index("@@ d. Tắt rải dần")
s=s[:a]+'''```text
che_do=cua        (client vẫn gõ lại sau 1 giây; server giữ tối đa 1.000 bắt tay chờ)
giay        thu_noi   noi_xong   lam_phi   tu_choi   cho_lau_nhat
  0-10       280506       3080         0    276769      3.9 s   da_noi=3080
 40-50        77187       8272         0     69117      1.5 s   da_noi=26806
sau 120 s: [[30000/30000]], xong hết ở giây 53
```
Không sập, không phí công. Nhưng xem cột `tu_choi`: mô hình tính mỗi lần từ chối 0,1 ms CPU, và gần 277.000 lần trong 10 giây ăn khoảng 70% máy. Chỉ còn chừng 300 bắt tay mỗi giây.
Vì vậy đừng tính trần theo công suất lúc rảnh. 2.000 chỗ ở 1.000/giây trông như chỉ chờ 2 giây, dưới timeout 5 giây. Chạy thử:
```text
che_do=cua2000
giay        thu_noi   noi_xong   lam_phi   tu_choi   cho_lau_nhat
  0-10       272928       1682      1626    267658      6.7 s   da_noi=1682
 30-40       262379          0      3528    258850      5.9 s   da_noi=1763
110-120      262379          0      3528    258850      5.9 s   da_noi=1763
sau 120 s: [[1763/30000]]
```
2.000 chỗ chia cho khoảng 350/giây là gần 6 giây: quá timeout, nên có cổng mà vẫn sập. Trần phải chừa phần cho việc từ chối, và phải thử bằng tải. Cổng là lưới đỡ, không thay được jitter ở client.
Chặn trước TLS thì **không gửi được lời nhắn nào**: chưa có HTTP để trả `Retry-After`, và JavaScript trong trình duyệt cũng không đọc được status của một lần nâng cấp WebSocket hỏng. Gợi ý chỉ đi được trên kết nối đã mở. Giá trị `retryAfterMs` mà cổng trong lab trả về chỉ dùng được khi cổng đứng sau TLS và client đọc được câu trả lời, ví dụ app di động.
'''+s[b:]

sub("kèm mã đóng `1012` (Service Restart) và cửa sổ ngắn như 1 giây: tốc độ đã do server điều khiển.","kèm mã đóng `1012` (Service Restart). Ghi cửa sổ ngắn như 1 giây vào chuỗi lý do đóng, ví dụ `spread=1000`, để client đọc ra: tốc độ đã do server điều khiển.")
sub("So dòng `tps` và `average connection time`.","So chủ yếu dòng `tps`. Lần chạy có `-C` còn in thêm `average connection time`.")
sub("Đổi `RAI` thành 3000 rồi 6000. Dự đoán","Đổi `RAI` thành 3000 rồi 6000, mỗi lần chạy cách nhau 3 phút. Dự đoán")

# accept.go
a=s.index("lim := rate.NewLimiter"); b=s.index("===sach")
s=s[:a]+'''lim := rate.NewLimiter(rate.Limit(800), 200) // kết nối mới mỗi giây, và độ dồn cho phép
slots := make(chan struct{}, 1000)           // đang dựng kết nối; nhớ chừa CPU cho việc từ chối

for {
    c, err := ln.Accept() // ln là listener TCP thường, CHƯA phải TLS
    if err != nil {
        return err
    }
    select {
    case slots <- struct{}{}:
    default: // đầy chỗ: đóng ngay, không tốn token, không làm TLS
        c.Close()
        continue
    }
    if !lim.Allow() {
        <-slots
        c.Close()
        continue
    }
    go func() {
        s, err := setup(c) // TLS, xác thực, nạp trạng thái: trọn phần 4 ms
        <-slots            // trả chỗ đúng một lần, cả khi hỏng
        if err != nil {
            c.Close()
            return
        }
        s.run() // vòng sống dài, không giữ chỗ
    }()
}

func setup(c net.Conn) (*Session, error) {
    // hạn ngắn hơn timeout của client: đừng làm cho người sắp bỏ đi
    ctx, cancel := context.WithTimeout(context.Background(), 4*time.Second)
    defer cancel()
    tc := tls.Server(c, tlsConf)
    deadline, _ := ctx.Deadline()
    tc.SetDeadline(deadline)
    if err := tc.HandshakeContext(ctx); err != nil {
        return nil, err
    }
    s, err := loadSession(ctx, tc) // đọc yêu cầu nâng cấp, kiểm token, nạp phòng
    if err == nil {
        tc.SetDeadline(time.Time{})
    }
    return s, err
}
```
'''+s[b:]

# animation
sub("cua: { xong: [6000,4635,5365,7071,6929,0,0,0,0,0,0,0],","cua: { xong: [3080,3944,5048,6462,8272,3194,0,0,0,0,0,0],")
sub("tc: [249123,199841,150805,89673,16624,0,0,0,0,0,0,0], cho: [4.3,4.2,3.9,3,2.3,0,0,0,0,0,0,0] },","tc: [276769,242254,198072,141515,69117,3723,0,0,0,0,0,0], cho: [3.9,2.9,2.6,1.8,1.5,1.1,0,0,0,0,0,0] },")
a=s.index('      [0, "Client vẫn nối ngay'); b=s.index('    ]) },\n    { name: "Một kết nối"')
s=s[:a]+'''      [0, "Client vẫn nối ngay và gõ lại sau 1 giây. Server chỉ giữ tối đa 1.000 bắt tay đang chờ, thừa thì đóng ngay trước TLS. Không còn bắt tay phí công.", [["0-10 s: xong 3.080, từ chối 276.769", "warn"]]],
      [1, "Từ chối rẻ nhưng không miễn phí: gần 277.000 lần trong 10 giây ăn khoảng 70% CPU. Nếu đặt trần 2.000 chỗ, thời gian chờ vượt 5 giây và server vẫn sập.", [["0-10 s: chờ lâu nhất 3,9 s (timeout 5 s)", "warn"]]],
      [5, "Số client còn lại giảm dần nên việc từ chối bớt đi, tốc độ tăng lại. Xong hết ở giây 53. Cổng cứu được server, còn client sửa thì cứu cả hai.", [["53 s: đủ 30.000, 931.450 lần từ chối", "ok"]]],
'''+s[b:]
sub('R.cho[S.t] >= 4 ?','R.cho[S.t] >= 3.5 ?')
sub('["ký TLS cho việc cũ", 2, 1, "bad", "9 s"]], v: "Server trả 2 ms CPU cho một người đã đi"','["ký TLS cho việc cũ", 2, 1, "bad", "9 s"]], v: "Server trả 4 ms CPU cho một người đã đi"')
sub('key: "p" + k + t + s + on });','key: "p" + k + t + s });')
sub('key: "r" + (S.hl < 0) });','key: "r" });')
sub('S.pg ? "chi phí tính cho một kết nối" : "4 core: 4 ms mỗi kết nối là 1.000 kết nối/giây"','S.cap')
sub('{ hl: 4, ms: "4 ms CPU",','{ hl: 4, ms: "4 ms CPU", cap: "4 core ÷ 4 ms = 1.000 kết nối mỗi giây",')
sub('{ hl: -1, ms: "0,2 ms CPU",','{ hl: -1, ms: "0,2 ms CPU", cap: "4 core ÷ 0,2 ms = 20.000 tin mỗi giây",')
sub('{ hl: 4, res: 1, ms: "1,5 ms CPU",','{ hl: 4, res: 1, ms: "1,5 ms CPU", cap: "4 core ÷ 1,5 ms ≈ 2.667 kết nối mỗi giây",')
sub('{ pg: 1, hl: 4, ms: "1 process",','{ pg: 1, hl: 4, ms: "1 process", cap: "chi phí tính cho một kết nối",')
open(p,'w',encoding='utf8',newline='\n').write(s)

k='kiem/11-8.mjs'; t=open(k,encoding='utf8').read()
t=t.replace('["ngay", "backoff", "rai", "cua", "cahai"]','["ngay", "backoff", "rai", "cua", "cua2000", "cahai"]').replace('R.cua.dong.reduce((s, r) => s + r.tu_choi, 0)','R.cua.dong.reduce((s, r) => s + r.tu_choi, 0), R.cua.t_het')
open(k,'w',encoding='utf8',newline='\n').write(t)
