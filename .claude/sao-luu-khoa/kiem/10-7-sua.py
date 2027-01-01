p='bai/10-7.txt'; s=open(p,encoding='utf8').read()
def sub(a,b):
    global s; assert s.count(a)==1,a; s=s.replace(a,b)
def between(a,b,new):
    global s; i=s.index(a); j=s.index(b); s=s[:i]+new+s[j:]

between('Microbenchmark gọi một hàm rồi vứt kết quả.','@@ d. Máy ồn','''Microbenchmark gọi một hàm rồi vứt kết quả. Nếu trình biên dịch inline được hàm và thấy nó không có tác dụng phụ, nó được phép bỏ phần tính toán (**dead code elimination**). Bỏ được tới đâu là tùy trình biên dịch và tùy hàm.
```go
func mix(x uint64) uint64 {                    // trộn bit: vài phép xor, dịch, nhân
    x ^= x >> 30
    x *= 0xbf58476d1ce4e5b9
    x ^= x >> 27
    x *= 0x94d049bb133111eb
    return x ^ x>>31
}
var sink uint64
var inputs = [4]uint64{42, 1007, 99999, 123456789}

func BenchmarkBad(b *testing.B) {              // kết quả không ai dùng
    for i := 0; i < b.N; i++ { mix(42) }
}
func BenchmarkConst(b *testing.B) {            // có sink, nhưng đầu vào là hằng số
    var s uint64
    for i := 0; i < b.N; i++ { s += mix(42) }
    sink = s
}
func BenchmarkGood(b *testing.B) {
    var s uint64
    for i := 0; i < b.N; i++ { s += mix(inputs[i&3]) }
    sink = s
}
```
```text
BenchmarkBad      ~0.2 ns/op     [[← vòng lặp rỗng, mix() đã biến mất]]
BenchmarkConst    ~0.5 ns/op     [[← chỉ còn phép cộng một hằng số tính sẵn]]
BenchmarkGood     ~1.5 ns/op     [[← mix() chạy thật]]
```
Số đo trên một laptop x86 với Go 1.26; máy bạn sẽ khác. Muốn biết chắc vòng lặp còn gì thì xem mã máy: `go test -c -gcflags=-S`.
- Kết quả phải được **dùng**: gán vào biến cấp package (sink). Go 1.24 trở lên có `for b.Loop()`, được thiết kế để lời gọi trong thân vòng không bị bỏ. JMH (Java) dùng `Blackhole.consume(x)` hoặc `return x`.
- Đầu vào không được là hằng số: trình biên dịch tính sẵn kết quả từ lúc biên dịch, và sink không cứu được chuyện đó.
- Số cỡ dưới 1 ns/op cho một việc không tầm thường là dấu hiệu phải xem lại.
''')

between('@@ f. Công cụ tạo tải cũng là một chương trình','Công cụ còn có thể đo thiếu','') if False else None
between('```text\n(minh họa)            A req/s','Hàng đầu nói','''Ví dụ sau là một cặp bản khác, không phải A và B của trang sản phẩm:
```text
(minh họa)         A req/s   CPU bắn / server     B req/s   CPU bắn / server
một máy bắn tải    11.800    [[100%]] / 80%            12.100    [[100%]] / 55%
hai máy bắn tải    14.000    59% / 95%            21.000    87% / 95%
```
''')

i=s.index('```sh go-ab.sh'); j=s.index('===sach')
s=s[:i]+'''```sh go-ab.sh · so hai commit của một microbenchmark Go, xen kẽ
# build sẵn hai file test: ở commit cũ chạy `go test -c -o old.test`, ở commit mới `go test -c -o new.test`
# chạy trong thư mục của package, vì test có thể đọc testdata/
run() { ./$1.test -test.run '^$' -test.bench . >> $1.txt; }
rm -f old.txt new.txt
for i in $(seq 10); do
  if [ $((i % 2)) = 1 ]; then run old; run new; else run new; run old; fi
done
benchstat old.txt new.txt        # go install golang.org/x/perf/cmd/benchstat@latest
```
!! `go test -count=10` và `hyperfine` chạy hết các lượt của một bên rồi mới sang bên kia. Muốn xen kẽ thì tự viết vòng lặp như trên. Với `hyperfine`, `--warmup 3` chạy nháp 3 lần trước khi đo.
'''+s[j:]

sub('Giây 4 và 5 vẫn còn xuống. Nhìn riêng hai ô kề nhau lúc này dễ tưởng đã phẳng, nhưng 0,41 còn cách mức cuối gần 8%.','Giây 4 và 5 vẫn còn xuống. Giây 5 trông đã gần đáy, nhưng 0,41 vẫn cách mức cuối gần 8%, nằm ngoài dải 5% mà bài dùng.')

a=s.index('{ name: "Code bị xóa"'); b=s.index('{ name: "Máy ồn"')
s=s[:a]+'''{ name: "Code bị xóa", sub: "dead code", steps: [
      { n: "Microbenchmark quen thuộc: gọi hàm trong vòng lặp rồi vứt kết quả. Người viết nghĩ mình đang đo hàm mix, một phép trộn bit ngắn.",
        a: ["for i < b.N", "mix(42)", "kết quả: bỏ"], st: ["", "hl", ""], term: [T("go test -bench .", "p")] },
      { n: "Hàm ngắn nên được inline. Trình biên dịch thấy phép tính không ghi gì ra ngoài và không ai đọc kết quả, nên bỏ luôn. Chương trình vẫn cư xử y như cũ.",
        a: ["for i < b.N", "(đã xóa)", ""], st: ["", "ghost", "ghost"], term: [T("BenchmarkBad: ~0.2 ns/op", "err")], v: "Đang đo một vòng lặp rỗng" },
      { n: "Gán kết quả vào biến cấp package. Nhưng đầu vào vẫn là hằng số: trình biên dịch tính mix(42) ngay lúc biên dịch, trong vòng chỉ còn phép cộng hằng đó.",
        a: ["for i < b.N", "s += (hằng số)", "sink = s"], st: ["", "warn", "ok"], term: [T("BenchmarkConst: ~0.5 ns/op", "warn")], v: "Có sink mà mix vẫn không chạy" },
      { n: "Đầu vào lấy từ mảng chỉ đọc được lúc chạy, kết quả đi ra ngoài. Trình biên dịch buộc phải làm phép trộn thật. Số ns/op giờ phản ánh công việc.",
        a: ["for i < b.N", "s += mix(inputs[i&3])", "sink = s"], st: ["", "ok", "ok"], term: [T("BenchmarkGood: ~1.5 ns/op", "ok")], v: "Đo đúng hàm cần đo", good: 1 },
    ] },
    '''+s[b:]
sub('Learning Go 2nd Ed (Jon Bodner).pdf|417|','Learning Go 2nd Ed (Jon Bodner).pdf|419|')
open(p,'w',encoding='utf8',newline='').write(s)
