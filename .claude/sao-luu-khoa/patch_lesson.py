import re, sys
p = sys.argv[1]
s = open(p, encoding='utf8').read()

def between(s, a, b, new):
    i = s.index(a); j = s.index(b, i)
    return s[:i] + new + s[j:]

PROBLEM = '''<h2><span class="no">①</span>Vấn đề</h2>
<p>Trang chủ của một trang tin hiển thị bài nổi bật <code>post:42</code>. Bài này được đọc từ <span class="k ent">cache</span> (Redis) với TTL 60 giây theo mẫu quen thuộc <em>cache-aside</em>: đọc cache trước, nếu không có thì hỏi database rồi ghi lại vào cache. Khi key còn hạn, mọi <span class="k hit">request</span> đều <em>hit</em> và nhận kết quả trong khoảng 1 ms. Lúc đó <span class="k ent">database</span> gần như không phải làm gì: nó chỉ trả lời một truy vấn mỗi phút.</p>
<p>Giây thứ 60, key hết hạn. Request kế tiếp <span class="k miss">miss</span> và đi hỏi database. Truy vấn tốn 200 ms vì phải join bài viết với tác giả, thẻ và số bình luận. Trong 200 ms đó cache vẫn trống. Nếu trang nhận 1.000 request mỗi giây thì khoảng <b>200 request</b> khác cũng miss, và cả 200 cùng chạy <em>đúng một câu truy vấn giống hệt nhau</em>.</p>
<p>Điều tệ nhất là hiện tượng này <b>tự khuếch đại</b>:</p>
<ol>
<li>Database phải chia CPU, I/O và connection pool cho 200 truy vấn, nên mỗi truy vấn chậm đi, ví dụ từ 200 ms lên 2 giây.</li>
<li>Truy vấn chậm thì cache càng lâu mới được lấp lại.</li>
<li>Cache trống càng lâu thì càng nhiều request miss. 2 giây ứng với khoảng 2.000 truy vấn.</li>
<li>Connection pool cạn, request bắt đầu <span class="k fail">timeout</span>. Client thử lại (retry), làm số truy vấn tăng thêm.</li>
</ol>
<p>Có một chi tiết hay bị bỏ qua. Khi client timeout, truy vấn đã gửi tới database <b>vẫn chạy tiếp</b>, vì database không biết người hỏi đã bỏ đi. Đó là các <span class="k orphan">truy vấn mồ côi</span>: tốn tài nguyên mà không ai dùng kết quả.</p>
<div class="callout"><b>Stampede hay xảy ra khi nào?</b>
<ul>
<li><b>Key nóng hết hạn:</b> bài trang chủ, cấu hình chung, bảng xếp hạng.</li>
<li><b>Cache vừa khởi động lại hoặc vừa bị xóa sạch</b> (cold start): <em>mọi</em> key đều miss cùng lúc.</li>
<li><b>Nhiều key hết hạn cùng một giây:</b> chúng được nạp cùng lúc với cùng một TTL, ví dụ một job nạp sẵn 10.000 sản phẩm lúc 0:00 với TTL 1 giờ.</li>
</ul></div>
<p>Hãy xem toàn bộ quá trình. Chạy cảnh <b>Không xử lý</b> và để ý ba thứ: thanh TTL trong cache, ô “Truy vấn DB đang chạy”, và các dấu <span class="k fail">✕</span> xuất hiện cạnh người dùng.</p>

'''

REST = '''<p>Mỗi chấm là 50 request thật. Trong cảnh <b>Không xử lý</b>, số truy vấn đang chạy vọt lên ngay khi thanh TTL chạy hết. Truy vấn đầu tiên lẽ ra chỉ mất nửa giây, nhưng phải chia sức với vài chục truy vấn khác nên lâu hơn hẳn. Đến khi nó xong, người hỏi nó đã timeout, nhưng kết quả vẫn được ghi vào cache. Các chấm xám còn chạy thêm một lúc nữa. Đó là database đang làm việc thừa.</p>

<h2><span class="no">②</span>Giải pháp ban đầu: chỉ cho một request đi lấy</h2>
<p>Gốc của vấn đề là <b>N request cùng làm một việc giống hệt nhau</b>. Vậy cách đơn giản nhất là chỉ để một request làm việc đó, những request còn lại chờ và dùng chung kết quả. Kỹ thuật này gọi là <em>request coalescing</em>, hay <em>single-flight</em>, theo tên package của Go.</p>
<p>Diễn biến từng bước, như cảnh <b>Khóa một người đi lấy</b> ở trên:</p>
<ol>
<li>Request A miss. A kiểm tra xem đã có ai đang đi lấy <code>post:42</code> chưa. Chưa có, nên A tự đánh dấu <span class="k wait">“đang lấy”</span> 🔒 rồi hỏi database.</li>
<li>Request B, C, D… cũng miss. Chúng thấy dấu “đang lấy” nên không hỏi database mà <b>đăng ký chờ</b> kết quả của A.</li>
<li>A nhận dữ liệu, ghi vào cache, gỡ dấu “đang lấy”, rồi trả cùng một kết quả cho A và cả hàng chờ.</li>
<li>Nếu A gặp lỗi, cả hàng chờ cùng nhận lỗi đó. Dấu “đang lấy” <b>phải được gỡ</b> để lần gọi sau thử lại. Đây là lỗi hay gặp nhất khi tự cài đặt, và lab bên dưới sẽ kiểm tra đúng chỗ này.</li>
</ol>
<p>Trong một tiến trình, “dấu đang lấy” chỉ là một <code>map[key] → lời hứa kết quả</code>. Trong Go đó là <code>singleflight.Group</code>, trong JavaScript là <code>Map&lt;string, Promise&gt;</code>. Database nhận <b>1 truy vấn thay vì 200</b>.</p>
<div class="callout"><b>Hai giới hạn của single-flight:</b>
<ol>
<li><b>Vẫn có người phải chờ.</b> Cả hàng chờ đợi đúng bằng thời gian một truy vấn. Nếu truy vấn mất 2 giây thì ai cũng chờ 2 giây.</li>
<li><b>Chỉ gộp trong một tiến trình.</b> Với 20 máy chủ ứng dụng, mỗi máy có hàng chờ riêng, nên database vẫn nhận 20 truy vấn. Thường như vậy là chấp nhận được. Nếu không, cần một <b>khóa phân tán</b>: <code>SET lock:post:42 &lt;token&gt; NX PX 3000</code> trong Redis. Ai đặt được khóa thì đi lấy, những máy còn lại chờ rồi đọc lại cache. Khóa phải có hạn (<code>PX</code>) để nếu người giữ khóa chết giữa chừng, khóa tự mở.</li>
</ol></div>

<h2><span class="no">③</span>Giải pháp nâng cao: đừng để key hết hạn trước mặt người dùng</h2>
<p>Single-flight làm giảm thiệt hại <em>sau khi</em> key đã hết hạn. Cách tốt hơn là không để người dùng gặp lúc key hết hạn. Có ba kỹ thuật thường dùng cùng nhau.</p>
<h3>a. Phục vụ bản cũ trong lúc làm mới (stale-while-revalidate)</h3>
<p>Lưu thêm thời điểm “nên làm mới” bên cạnh thời điểm hết hạn thật, ví dụ nên làm mới sau 60 giây, thật sự xóa sau 90 giây. Qua mốc 60 giây, request vẫn nhận bản hiện có ngay lập tức. Riêng request đầu tiên vượt mốc sẽ kích hoạt một lần <span class="k refresh">làm mới nền</span>, có khóa để chỉ một người làm. Người dùng không bao giờ phải chờ database. Đánh đổi là dữ liệu có thể cũ thêm vài giây.</p>
<h3>b. Làm mới sớm theo xác suất (XFetch)</h3>
<p>Không cần khóa mà vẫn gần như chỉ một người làm mới, nhờ xác suất. Càng gần hạn, mỗi request càng có xác suất cao tự đứng ra làm mới. Khi lưu lượng lớn, gần như chắc chắn có một request làm việc đó trước hạn vài giây, còn các request khác chưa kịp rút trúng thì bản mới đã về. Cách này được chứng minh là tối ưu trong bài báo VLDB 2015 (xem phần Đọc sâu). Chuyển cảnh mô phỏng sang <b>Làm mới sớm</b> để xem.</p>
<h3>c. Rải TTL (jitter) và nạp sẵn</h3>
<p>Để tránh nhiều key cùng hết hạn một lúc, cộng thêm một khoảng ngẫu nhiên vào TTL, ví dụ 60 giây + rand(0, 10 giây), để các key hết hạn rải rác. Sau mỗi lần deploy hoặc khởi động lại cache, chạy một job <b>nạp sẵn</b> (warm-up) các key nóng trước khi mở lưu lượng thật.</p>

<h2><span class="no">④</span>Cơ chế chi tiết</h2>
<p>So sánh ba cách trên cùng một trục thời gian:</p>
<pre class="tl">thời gian ─────────────────────────────────────────▶
                                    ▼ key hết hạn
Không xử lý   hit hit hit hit hit │ miss miss miss miss miss … (N truy vấn, chậm dần) │ hit
single-flight hit hit hit hit hit │ miss ⋯ chờ ⋯ chờ ⋯ chờ (1 truy vấn)              │ hit
XFetch        hit hit hit ↻ hit hit hit hit hit hit hit hit hit hit hit hit hit hit hit
                          └ làm mới nền trước hạn, không ai chờ</pre>
<p><b>Công thức XFetch.</b> Mỗi mục trong cache lưu ba thứ: giá trị, <code>expiry</code> (lúc hết hạn) và <code>Δ</code> (lần tính lại gần nhất mất bao lâu). Khi đọc được một mục, request tự hỏi:</p>
<pre><span class="kw">nếu</span>  now − Δ · β · ln(rand())  ≥  expiry   <span class="kw">thì</span> tự làm mới (rồi vẫn trả bản hiện có)</pre>
<p>Giải thích từng phần:</p>
<ul>
<li><code>rand()</code> nằm trong (0, 1], nên <code>ln(rand())</code> ≤ 0, và <code>−Δ·β·ln(rand())</code> là một khoảng <b>dương ngẫu nhiên</b>. Phần lớn lần rút ra số nhỏ, thỉnh thoảng ra số lớn (phân phối mũ).</li>
<li>Request coi như mình “nhìn trước” một khoảng ngẫu nhiên vào tương lai. Nếu nhìn trước mà đã chạm hạn thì làm mới luôn.</li>
<li><code>Δ</code> lớn, tức tính lại tốn thời gian, thì phải bắt đầu sớm hơn. Hợp lý, vì việc nặng cần khởi động sớm.</li>
<li><code>β</code> là độ háo hức. <code>β = 1</code> là mặc định tối ưu. <code>β &gt; 1</code> làm mới sớm hơn, an toàn hơn nhưng tốn thêm truy vấn.</li>
</ul>
<p><b>Ví dụ số:</b> Δ = 0,2 giây, β = 1. Còn 1 giây đến hạn, mỗi request có xác suất e<sup>−1/0,2</sup> ≈ 0,7% rút trúng. Với 1.000 request/giây, gần như chắc chắn có người làm mới ngay trong giây đó, mà trung bình chỉ khoảng 1–2 người. Còn 10 giây đến hạn thì xác suất là e<sup>−50</sup> ≈ 0, không ai làm mới quá sớm.</p>
<table>
<tr><th>Cách</th><th>Truy vấn DB khi hết hạn</th><th>Người dùng phải chờ?</th><th>Chi phí và rủi ro</th></tr>
<tr><td>Không xử lý</td><td>Hàng trăm, tự khuếch đại</td><td>Có, và có thể timeout</td><td>Không có</td></tr>
<tr><td>single-flight</td><td>1 mỗi tiến trình</td><td>Chờ 1 truy vấn</td><td>Vài dòng code; phải gỡ dấu khi lỗi</td></tr>
<tr><td>Khóa phân tán</td><td>1 cho cả cụm</td><td>Chờ 1 truy vấn và thời gian chờ khóa</td><td>Thêm một vòng gọi Redis; khóa phải có hạn</td></tr>
<tr><td>Stale-while-revalidate</td><td>1, chạy nền</td><td>Không</td><td>Dữ liệu cũ thêm vài giây; phải lưu hai mốc thời gian</td></tr>
<tr><td>XFetch</td><td>Thường là 1, trước hạn</td><td>Không</td><td>Đôi khi làm mới thừa; phải lưu <code>Δ</code></td></tr>
<tr><td>Jitter TTL + nạp sẵn</td><td>Rải đều theo thời gian</td><td>Không</td><td>Gần như miễn phí; nên luôn dùng</td></tr>
</table>
<p><b>Chọn cách nào trong thực tế?</b> Luôn dùng jitter. Thêm single-flight cho mọi đường đọc cache, vì gần như miễn phí. Với vài key thật sự nóng, thêm stale-while-revalidate hoặc XFetch. Chỉ dùng khóa phân tán khi đo thấy N truy vấn từ N máy vẫn là quá nhiều.</p>

<h2><span class="no">⑤</span>Lab: tự viết lớp cache chống stampede</h2>
<p>Bạn sẽ viết hàm <code>getPost(id)</code> theo mẫu cache-aside, rồi nâng cấp để nó chịu được stampede. Code chạy <b>ngay trong trình duyệt</b> trên một môi trường giả lập có sẵn cache, database và <b>đồng hồ ảo</b>: 60 giây chờ TTL hết hạn trôi qua trong tích tắc. Database giả lập chậm dần khi có nhiều truy vấn cùng lúc, giống database thật.</p>
<p>Lab viết bằng JavaScript vì trình duyệt chạy được trực tiếp. <code>async/await</code> và <code>Promise</code> ở đây đóng vai goroutine và channel. Bản Go của cùng ý tưởng nằm ở mục ⑥.</p>
<table class="api">
<tr><th>Bạn được dùng</th><th>Làm gì</th></tr>
<tr><td><code>await cache.get(key)</code></td><td>Trả về giá trị, hoặc <code>undefined</code> nếu không có hoặc đã hết hạn. Tốn 1 ms.</td></tr>
<tr><td><code>await cache.set(key, value, ttlMs)</code></td><td>Lưu với TTL tính bằng mili giây</td></tr>
<tr><td><code>await db.loadPost(id)</code></td><td>Truy vấn database. Khoảng 80 ms, càng nhiều truy vấn cùng lúc càng chậm. <b>Có thể ném lỗi.</b></td></tr>
<tr><td><code>await sleep(ms)</code>, <code>now()</code></td><td>Ngủ và đọc giờ trên đồng hồ ảo</td></tr>
</table>
<p><b>Yêu cầu:</b> làm lần lượt 3 TODO trong code. Bấm <b>Chạy kiểm tra</b> sau mỗi TODO để xem bài kiểm nào đã qua.</p>
<ol>
<li><b>TODO 1–2 (cache-aside):</b> có trong cache thì trả luôn. Không có thì hỏi database, ghi vào cache với TTL 60 giây (<code>60_000</code> ms), rồi trả về.</li>
<li><b>TODO 3 (chống stampede):</b> nếu đang có một lời gọi khác hỏi database cho cùng key thì không hỏi thêm, mà chờ chung kết quả của lời gọi đó.</li>
<li><b>Đừng để lỗi bị dính:</b> nếu lần hỏi database đó lỗi, mọi người đang chờ đều nhận lỗi, và lần gọi <em>sau</em> phải được hỏi lại database, không bị kẹt lỗi cũ.</li>
</ol>

<div class="ide" id="ide">
  <div class="ide-bar">
    <span class="ide-file">lab.js</span>
    <button class="cbtn run" id="labRun">▶ Chạy kiểm tra</button>
    <button class="cbtn" id="labReset">↺ Code ban đầu</button>
    <button class="cbtn" id="labSol">Xem lời giải</button>
  </div>
  <div class="ide-ed"><pre class="ln" id="labLn" aria-hidden="true"></pre><textarea id="labCode" spellcheck="false" autocomplete="off" autocapitalize="off"></textarea></div>
  <div class="ide-out" id="labOut"><div class="muted">Bấm <b>▶ Chạy kiểm tra</b> (hoặc Ctrl+Enter) để chạy 5 bài kiểm tra trên code của bạn.</div></div>
</div>

<details class="hint"><summary>Gợi ý 1: TODO 1–2</summary>
<p><code>const hit = await cache.get(key); if (hit !== undefined) return hit;</code>. Sau đó gọi <code>db.loadPost(id)</code>, rồi <code>cache.set(key, post, 60_000)</code>.</p></details>
<details class="hint"><summary>Gợi ý 2: TODO 3, giữ lời hứa thay vì giữ kết quả</summary>
<p>Tạo một <code>Map</code> <b>bên ngoài</b> hàm: <code>const inflight = new Map()</code>. Khi miss, nếu <code>inflight</code> đã có key thì <code>return inflight.get(key)</code>, tức là trả về <em>Promise</em> mà người khác đang chờ. Nếu chưa có, tạo Promise cho việc “hỏi DB rồi ghi cache”, lưu nó vào <code>inflight</code> <b>trước</b> khi chờ nó, rồi trả về.</p></details>
<details class="hint"><summary>Gợi ý 3: lỗi bị dính</summary>
<p>Nếu Promise trong <code>inflight</code> bị reject mà bạn không xóa nó, mọi lần gọi sau sẽ nhận lại đúng lỗi cũ mãi mãi. Hãy xóa key khỏi <code>inflight</code> trong <code>finally</code> để thành công hay lỗi đều được dọn.</p></details>
<p><b>Thử thách thêm</b> (chưa có bài kiểm tự động): cài <em>stale-while-revalidate</em>. Lưu <code>{value, refreshAt}</code> với TTL dài hơn, quá <code>refreshAt</code> thì trả bản cũ và làm mới nền. Sau đó cài XFetch thay cho <code>refreshAt</code> cố định.</p>

<h3>Làm lại với hệ thống thật (tùy chọn, 30 phút)</h3>
<div class="lab">
<ol>
<li>Chạy <code>docker compose up</code> với Postgres và Redis. Thêm <code>pg_sleep(0.2)</code> vào truy vấn để giả lập truy vấn nặng.</li>
<li>Viết handler <code>GET /post/42</code> bằng Go theo mẫu cache-aside, TTL 5 giây.</li>
<li>Bắn tải bằng <code>hey -z 30s -c 200 http://localhost:8080/post/42</code>. Cứ mỗi giây đếm số truy vấn đang chạy: <code>SELECT count(*) FROM pg_stat_activity WHERE state = 'active'</code>.</li>
<li>Ghi lại đỉnh truy vấn và p99 mỗi lần key hết hạn. Bật <code>singleflight</code> rồi đo lại. Chạy 3 bản sao server sau Nginx và quan sát: đỉnh sẽ là 3, không phải 1.</li>
</ol>
</div>

<h2><span class="no">⑥</span>Code</h2>
<div class="file">post.go · single-flight trong một tiến trình (golang.org/x/sync/singleflight)</div>
<pre><span class="kw">var</span> group singleflight.Group

<span class="kw">func</span> <span class="f">GetPost</span>(ctx context.Context, id <span class="kw">string</span>) (*Post, <span class="kw">error</span>) {
    key := <span class="s">"post:"</span> + id
    <span class="kw">if</span> p, ok := cache.<span class="f">Get</span>(key); ok {
        <span class="kw">return</span> p, <span class="kw">nil</span> <span class="c">// hit</span>
    }
    v, err, _ := group.<span class="f">Do</span>(key, <span class="kw">func</span>() (any, <span class="kw">error</span>) {
        p, err := db.<span class="f">LoadPost</span>(ctx, id) <span class="c">// chỉ MỘT goroutine chạy dòng này</span>
        <span class="kw">if</span> err == <span class="kw">nil</span> {
            cache.<span class="f">Set</span>(key, p, <span class="f">jitter</span>(<span class="s">60</span>*time.Second))
        }
        <span class="kw">return</span> p, err <span class="c">// Do tự gỡ key khi hàm trả về, kể cả khi lỗi</span>
    })
    <span class="kw">if</span> err != <span class="kw">nil</span> {
        <span class="kw">return nil</span>, err
    }
    <span class="kw">return</span> v.(*Post), <span class="kw">nil</span>
}

<span class="c">// jitter cộng thêm 0–10s ngẫu nhiên để các key không hết hạn cùng lúc</span>
<span class="kw">func</span> <span class="f">jitter</span>(d time.Duration) time.Duration {
    <span class="kw">return</span> d + time.<span class="f">Duration</span>(rand.<span class="f">Int64N</span>(<span class="kw">int64</span>(<span class="s">10</span>*time.Second)))
}</pre>
<p>Lưu ý: trong Go, <code>ctx</code> của goroutine <em>đầu tiên</em> được dùng cho cả nhóm. Nếu người đó hủy request thì cả nhóm nhận lỗi <code>context canceled</code>. Bản cẩn thận hơn dùng <code>context.WithoutCancel(ctx)</code> bên trong <code>Do</code>.</p>
<div class="file">lock.go · khóa phân tán bằng Redis (go-redis v9)</div>
<pre><span class="c">// Đặt khóa: chỉ thành công nếu chưa ai giữ; tự hết hạn sau 3s nếu người giữ chết</span>
token := uuid.<span class="f">NewString</span>()
ok, err := rdb.<span class="f">SetNX</span>(ctx, <span class="s">"lock:"</span>+key, token, <span class="s">3</span>*time.Second).<span class="f">Result</span>()

<span class="c">// Mở khóa: chỉ xóa nếu khóa vẫn là của mình (so token), làm nguyên tử bằng Lua</span>
<span class="kw">var</span> unlock = redis.<span class="f">NewScript</span>(<span class="s">`
  if redis.call("GET", KEYS[1]) == ARGV[1] then
    return redis.call("DEL", KEYS[1])
  end
  return 0`</span>)
unlock.<span class="f">Run</span>(ctx, rdb, []<span class="kw">string</span>{<span class="s">"lock:"</span> + key}, token)</pre>
<div class="file">xfetch.go · làm mới sớm theo xác suất</div>
<pre><span class="kw">type</span> Entry <span class="kw">struct</span> {
    Value  []<span class="kw">byte</span>
    Delta  time.Duration <span class="c">// lần tính lại gần nhất mất bao lâu</span>
    Expiry time.Time
}

<span class="kw">func</span> <span class="f">shouldRefresh</span>(e Entry, beta <span class="kw">float64</span>) <span class="kw">bool</span> {
    r := <span class="s">1</span> - rand.<span class="f">Float64</span>()                        <span class="c">// (0, 1], tránh ln(0)</span>
    early := -<span class="kw">float64</span>(e.Delta) * beta * math.<span class="f">Log</span>(r)  <span class="c">// luôn ≥ 0, tính bằng ns</span>
    <span class="kw">return</span> time.<span class="f">Now</span>().<span class="f">Add</span>(time.<span class="f">Duration</span>(early)).<span class="f">After</span>(e.Expiry)
}</pre>

<p class="read"><b>Đọc sâu:</b> Vattani, Chierichetti, Lowenstein, <em>Optimal Probabilistic Cache Stampede Prevention</em> (VLDB 2015), là bài báo gốc của XFetch. Tài liệu <code>stale-while-revalidate</code> trong RFC 5861. Trong kho sách: <em>System Design Interview</em> Vol 1, chương về cache.</p>
'''

s = between(s, '<h2><span class="no">①</span>Vấn đề</h2>', '<div class="demo" id="demo">', PROBLEM)
s = between(s, '<p>Mỗi chấm là 50 request thật.', '</main>', REST)

CSS = '''
h3{font-family:var(--head);font-weight:var(--hw);font-size:20px;margin:26px 0 6px}
ol,ul{margin:0 0 16px;padding-left:24px} li{margin:4px 0}
.callout ul,.callout ol{margin:6px 0 0}
pre.tl{color:var(--text);background:var(--panel);border:1px solid var(--line);font-size:13px}
/* ---------- lab trên web ---------- */
.ide{border:1px solid var(--line);border-radius:12px;overflow:hidden;margin:18px -90px;background:var(--code)}
@media (max-width:960px){.ide{margin:18px 0}}
.ide-bar{display:flex;gap:8px;align-items:center;padding:8px 10px;background:var(--panel2);border-bottom:1px solid var(--line);flex-wrap:wrap}
.ide-file{font:600 13px var(--mono);color:var(--muted);margin-right:auto}
.cbtn.run{background:var(--accent);border-color:var(--accent);color:#fff}
.ide-ed{display:flex;max-height:520px;overflow:auto;background:var(--code)}
.ide-ed .ln{margin:0;padding:14px 8px 14px 12px;background:transparent;color:#6d655c;text-align:right;user-select:none;border-radius:0;font:14px/1.6 var(--mono);min-width:44px;overflow:visible}
.ide-ed textarea{flex:1;border:0;outline:0;resize:none;background:transparent;color:#ece5da;font:14px/1.6 var(--mono);padding:14px 14px 14px 6px;white-space:pre;overflow:hidden;tab-size:2;min-height:420px}
.ide-out{border-top:1px solid var(--line);background:var(--panel);padding:12px 16px;font-size:15px;max-height:420px;overflow:auto}
.ide-out .muted{color:var(--muted)}
.tc{display:grid;grid-template-columns:24px 1fr;gap:2px 8px;padding:8px 0;border-bottom:1px solid var(--line)}
.tc:last-child{border-bottom:0}
.tc .ic{font-weight:700}.tc.ok .ic{color:var(--hit)}.tc.bad .ic{color:var(--fail)}
.tc .nm{font-weight:600}.tc .dt{grid-column:2;color:var(--muted);font-size:14px}
.tc .mt{grid-column:2;font:13px var(--mono);color:var(--muted)}
.sum{font-weight:700;margin-bottom:4px}
.hint{background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:8px 14px;margin:8px 0}
.hint summary{cursor:pointer;font-weight:600}
.hint p{margin:8px 0 4px}
table.api td:first-child{white-space:nowrap}
'''
s = s.replace('</style>', CSS + '</style>', 1)

LABJS = open(sys.argv[2], encoding='utf8').read()
s = s.replace('</body>', '<script>\n' + LABJS + '\n</script>\n</body>', 1)
open(p, 'w', encoding='utf8').write(s)
print('ok', len(s))
