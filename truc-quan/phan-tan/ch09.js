/* =====================================================================
   Chương 9 · Phân vùng
   9.1 Phân vùng theo khoá
   ===================================================================== */
const sceneKey = () => {
  const rg = V3("chart", {x:[0, 10], y:[0, 10], xl:"khoá theo thứ tự chữ →", yl:"↑ số bản ghi", xt:[[0, "A"], [3, "G"], [6, "P"], [10, "Z"]], yt:[]});
  const hs = V3("chart", {x:[0, 10], y:[0, 10], xl:"băm(khoá) →", yl:"↑ số bản ghi", xt:[], yt:[]});
  const cmp = V3("grid", {rows:["theo băm", "theo khoảng"], cols:["quét khoảng", "chia đều"], X0:185, cw:130, ch:42, gy:18, Y0:130, size:14});
  return mix3({
    idleTitle:"Khoá nào nằm ở phân vùng nào", tick: 3000,
    idle:"Dữ liệu quá lớn cho một máy thì chia thành các phân vùng, mỗi bản ghi thuộc đúng một phân vùng. Câu hỏi đầu tiên: dựa vào khoá, chọn phân vùng thế nào để dữ liệu và tải chia đều.",
    acts:[
      {t:"Chia theo khoảng khoá", view: rg, beats:[
        {vband:{a:[0, 3, "accent", "P1"], b:[3, 6, "violet", "P2"], c:[6, 10, "green", "P3"]},
         cap:`Kleppmann so với một bộ bách khoa toàn thư nhiều tập: mỗi phân vùng giữ một <b>khoảng liền</b> của khoá. Biết ranh giới là biết ngay khoá nằm ở đâu.`},
        {bar:{p:[1.5, 6, "accent", "", 60], q:[4.5, 6, "violet", "", 60], r:[8, 6, "green", "", 60]},
         cap:`Ranh giới không cần cách đều; chúng được chọn theo dữ liệu để mỗi phân vùng có lượng bản ghi gần bằng nhau. Bigtable, HBase, RethinkDB làm theo cách này.`},
        {pt:{s:[4.5, 7.4, "quét H–K", "violet"]},
         cap:`Trong mỗi phân vùng khoá được giữ theo thứ tự, nên <b>quét một khoảng</b> (mọi khoá từ H tới K) chỉ chạm một hoặc vài phân vùng.`}]},
      {t:"Chia theo băm của khoá", view: hs, beats:[
        {vband:{a:[0, 3.3, "accent", "P1"], b:[3.3, 6.7, "violet", "P2"], c:[6.7, 10, "green", "P3"]},
         cap:`Băm khoá trước, rồi chia <b>khoảng băm</b> cho các phân vùng. MongoDB dùng MD5, Cassandra dùng Murmur3 (bản cũ dùng MD5). Hàm băm phải ổn định: <code>hashCode()</code> của Java cho kết quả khác nhau giữa các tiến trình nên không dùng được.`},
        {pt:{x:[1.2, 4, "Ana", "accent"], y:[5.4, 6.5, "Anh", "violet"], z:[8.6, 3, "Ani", "green"]},
         cap:`Ba khoá liền nhau theo chữ cái rơi vào ba phân vùng khác nhau. Dữ liệu chia đều hơn, kể cả khi khoá bị lệch.`},
        {bar:{p:[1.6, 6, "accent", "", 60], q:[5, 6, "violet", "", 60], r:[8.4, 6, "green", "", 60]},
         cap:`Cái giá: thứ tự khoá mất. Một truy vấn khoảng phải hỏi <b>mọi</b> phân vùng. Cassandra thoả hiệp bằng khoá ghép: phần đầu được băm để chọn phân vùng, phần sau giữ thứ tự trong phân vùng.`}]},
      {t:"Hai cách, hai điểm mạnh", view: cmp, beats:[
        {c:{"1,0":["rẻ", "green"], "1,1":["tuỳ khoá", "amber"]},
         cap:`Theo khoảng: quét rẻ, nhưng tải đều hay không tuỳ vào cách khoá được dùng.`},
        {c:{"0,0":["hỏi hết", "red"], "0,1":["đều", "green"]}, cp:1,
         cap:`Theo băm: tải đều, nhưng mất quét khoảng. Petrov: băm giúp giảm điểm nóng theo khoảng vì hai khoá gần nhau không còn nằm chung chỗ.`}]},
    ]});
};

const HTN = {F1:[90, 60, "đọc", 22], F2:[250, 60, "đọc", 22], F3:[410, 60, "đọc", 22],
             N1:[90, 200, "N1", 28], N2:[250, 200, "N2", 30], N3:[410, 200, "N3", 28]};
const HSN = {N1:[80, 190, "N1", 28], N2:[250, 190, "N2", 28], N3:[420, 190, "N3", 28], K:[250, 60, "khoá nóng", 34], N4:[420, 60, "N4", 28]};
const sceneKeyFail = () => {
  const ts = V3("chart", {x:[0, 10], y:[0, 10], xl:"", yl:"↑ lượt ghi mỗi giây", xt:[], yt:[]});
  const hot = V3("graph", {nodes: HTN, edges:[["F1", "N2"], ["F2", "N2"], ["F3", "N2"]], directed: true});
  const pf = V3("chart", {x:[0, 10], y:[0, 10], xl:"", yl:"↑ lượt ghi mỗi giây", xt:[], yt:[]});
  const sp = V3("grid", {rows:["đọc", "ghi"], cols:["trước", "sau"], X0:150, cw:140, ch:42, gy:18, Y0:130, size:14});
  const dd = V3("graph", {nodes: HSN, edges:[["K", "N2"], ["K", "N4"], ["N1", "N2"], ["N2", "N3"]], directed: false});
  return mix3({
    idleTitle:"Một phân vùng gánh hết tải", tick: 3100,
    idle:"Chia đều số bản ghi chưa đủ: tải có thể dồn vào một phân vùng vì cách khoá được dùng, hoặc vì một khoá duy nhất quá nóng. Phân vùng đó gọi là điểm nóng.",
    acts:[
      {fail:true, t:"Lỗi 1 · khoá thời gian dồn một chỗ", view: ts, beats:[
        {bar:{a:[1.8, 1, "accent", "P1", 70], b:[5, 1, "violet", "P2", 70], c:[8.2, 1, "green", "P3", 70]},
         cap:`Kleppmann: dữ liệu cảm biến lấy <b>dấu thời gian</b> làm khoá, chia theo khoảng, mỗi phân vùng một ngày.`},
        {bar:{c:[8.2, 9, "red", "P3 hôm nay", 70]},
         cap:`Mọi lần ghi đều mang thời gian hiện tại nên đều vào phân vùng của hôm nay. Một máy quá tải, các máy khác ngồi không.`}]},
      {fail:true, t:"Lỗi 2 · một khoá quá nóng", view: hot, beats:[
        {pk:[["F1", "N2", "", "accent", 0], ["F2", "N2", "", "accent", 0], ["F3", "N2", "", "accent", 0]],
         cap:`Một bài đăng của người có hàng triệu người theo dõi: mọi lượt đọc và bình luận đều nhắm cùng một khoá.`},
        {n:{N2:{tone:"red"}}, tg:[["N2", "quá tải", "red", 0]],
         cap:`Băm không giúp được: cùng một khoá thì cùng một giá trị băm, nên cùng một phân vùng.`}]},
      {fix:true, t:"Cách 1 · thêm tiền tố vào khoá", view: pf, beats:[
        {bar:{a:[1.8, 3.4, "green", "P1", 70], b:[5, 3.2, "green", "P2", 70], c:[8.2, 3.4, "green", "P3", 70]},
         cap:`Đặt <b>tên cảm biến</b> trước dấu thời gian. Các cảm biến rải đều trên các phân vùng nên lượt ghi cũng rải đều.`},
        {pt:{q:[5, 8, "đọc 1 giờ: hỏi mọi cảm biến", "amber"]},
         cap:`Cái giá: muốn lấy mọi số liệu trong một khoảng thời gian thì phải chạy một truy vấn khoảng cho <b>từng</b> cảm biến.`}]},
      {fix:true, t:"Cách 2 · chẻ khoá nóng làm 100", view: sp, beats:[
        {c:{"1,0":["1 khoá"], "1,1":["100 khoá", "green"]},
         cap:`Thêm hai chữ số ngẫu nhiên vào cuối khoá nóng: lượt ghi chia ra 100 khoá khác nhau, nằm ở nhiều phân vùng.`},
        {c:{"0,0":["1 khoá"], "0,1":["gộp 100", "red"]}, cp:1,
         cap:`Cái giá: mỗi lượt đọc phải đọc cả 100 khoá rồi gộp. Kleppmann: chỉ làm với số ít khoá nóng, và phải theo dõi khoá nào đang bị chẻ.`}]},
      {fix:true, t:"Cách 3 · cho khoá nóng một máy riêng", view: dd, beats:[
        {e:{"K-N2":{tone:"red"}}, n:{N2:{tone:"red"}},
         cap:`Kleppmann (ấn bản 2): hệ thống chia theo khoảng khoá hoặc khoảng băm có thể đặt riêng một khoá nóng vào một phân vùng.`},
        {e:{"K-N2":{hide:true}, "K-N4":{tone:"green"}}, n:{N2:{tone:"green"}, N4:{tone:"green"}}, tg:[["N4", "máy riêng", "green", 1]],
         cap:`Rồi giao phân vùng đó cho một máy riêng. Cái giá: phải phát hiện khoá nóng, và tải thay đổi theo ngày; DynamoDB tự làm việc này, Amazon gọi là quản lý nhiệt.`}]},
    ]});
};

/* =====================================================================
   9.2 Băm nhất quán
   ===================================================================== */
const CH4 = {s0:[250, 50, "s0", 26], k1:[377, 78, "k1", 16], s1:[430, 145, "s1", 26], k2:[377, 212, "k2", 16],
             s2:[250, 240, "s2", 26], k3:[123, 212, "k3", 16], s3:[70, 145, "s3", 26], k0:[123, 78, "k0", 16]};
const CHE = [["s0", "k1"], ["k1", "s1"], ["s1", "k2"], ["k2", "s2"], ["s2", "k3"], ["k3", "s3"], ["s3", "k0"]];
const CH5 = Object.assign({}, CH4, {s4:[186, 40, "s4", 24]});
const sceneCH = () => {
  const md = V3("grid", {rows:["k3", "k2", "k1", "k0"], cols:["băm", "mod 4", "mod 3"], X0:150, cw:96, ch:36, gy:12, Y0:125, size:14});
  const r4 = V3("graph", {nodes: CH4, edges: CHE.concat([["k0", "s0"]]), directed: false});
  const r5 = V3("graph", {nodes: CH5, edges: CHE.concat([["k0", "s4"], ["s4", "s0"]]), directed: false});
  return mix3({
    idleTitle:"Thêm một máy, chỉ dời một phần", tick: 3000,
    idle:"Lấy băm chia lấy dư cho số máy là cách chia dễ nhất. Nhưng chỉ cần thêm hay bớt một máy là gần như mọi khoá đổi chỗ. Băm nhất quán sửa đúng điều đó.",
    acts:[
      {t:"Băm mod N: bớt một máy là dời hết", view: md, beats:[
        {c:{"3,0":["18"], "2,0":["25"], "1,0":["7"], "0,0":["9"], "3,1":["2"], "2,1":["1"], "1,1":["3"], "0,1":["1"]},
         cap:`Xu: bốn máy, khoá ở máy <code>băm(khoá) % 4</code>. Các giá trị băm ở đây là minh hoạ.`},
        {c:{"3,2":["0", "red"], "2,2":["1", "green"], "1,2":["1", "red"], "0,2":["0", "red"]}, cp:1,
         cap:`Máy 3 hỏng, còn ba máy, tính lại <code>% 3</code>: ba trên bốn khoá đổi máy, kể cả những khoá vốn không nằm ở máy hỏng. Với một bộ đệm, đó là một <b>cơn bão trượt cache</b>.`}]},
      {t:"Vòng băm: đi theo chiều kim đồng hồ", view: r4, beats:[
        {n:{s0:{tone:"accent"}, s1:{tone:"accent"}, s2:{tone:"accent"}, s3:{tone:"accent"}},
         cap:`Không gian băm (SHA-1: 0 tới 2<sup>160</sup> − 1) nối hai đầu thành một <b>vòng</b>. Máy được băm theo tên hoặc địa chỉ IP lên vòng.`},
        {pk:[["k0", "s0", "", "violet", 0], ["k1", "s1", "", "violet", 0], ["k2", "s2", "", "violet", 0], ["k3", "s3", "", "violet", 0]],
         cap:`Khoá cũng được băm lên vòng, rồi đi theo chiều kim đồng hồ tới máy đầu tiên gặp. Không có phép chia lấy dư nào.`}]},
      {t:"Thêm s4: chỉ k0 phải dời", view: r5, beats:[
        {n:{s4:{tone:"green"}}, tg:[["s4", "máy mới", "green", 1]],
         cap:`Thêm s4 nằm giữa k0 và s0.`},
        {pk:[["k0", "s4", "", "green", 0]], tg:[["k0", "chỉ k0 dời", "green", 1]],
         cap:`Đi theo chiều kim đồng hồ từ k0 giờ gặp s4 trước. k1, k2, k3 giữ nguyên máy. Petrov: trung bình chỉ K/n khoá phải dời, với K khoá và n máy.`},
        {n:{s1:{tone:"red", dash:true}}, pk:[["k1", "s2", "", "amber", 0]],
         cap:`Bớt s1 thì chỉ k1 sang máy kế tiếp là s2. Thay đổi chỉ chạm hai láng giềng của máy vừa vào hoặc vừa ra.`}]},
    ]});
};

const CHS = {s0:[250, 50, "s0", 26], s1:[377, 78, "s1", 26], s2:[430, 145, "s2", 26],
             k3:[377, 212, "k", 16], k4:[250, 240, "k", 16], k5:[123, 212, "k", 16], k6:[70, 145, "k", 16], k7:[123, 78, "k", 16]};
const CHSE = [["s0", "s1"], ["s1", "s2"], ["s2", "k3"], ["k3", "k4"], ["k4", "k5"], ["k5", "k6"], ["k6", "k7"], ["k7", "s0"]];
const VNN = {a0:[250, 50, "0a", 22], b0:[377, 78, "1a", 22], a1:[430, 145, "0b", 22], b1:[377, 212, "1b", 22],
             a2:[250, 240, "0c", 22], b2:[123, 212, "1c", 22], a3:[70, 145, "0d", 22], b3:[123, 78, "1d", 22]};
const VNE = [["a0", "b0"], ["b0", "a1"], ["a1", "b1"], ["b1", "a2"], ["a2", "b2"], ["b2", "a3"], ["a3", "b3"], ["b3", "a0"]];
const sceneCHFail = () => {
  const sz = V3("chart", {x:[0, 10], y:[0, 10], xl:"", yl:"↑ phần vòng mỗi máy phụ trách", xt:[], yt:[]});
  const cl = V3("graph", {nodes: CHS, edges: CHSE, directed: false});
  const vn = V3("graph", {nodes: VNN, edges: VNE, directed: false});
  const sd = V3("chart", {x:[0, 250], y:[0, 20], xl:"số nút ảo mỗi máy →", yl:"↑ độ lệch chuẩn, % trung bình", xt:[[100, "100"], [200, "200"]], yt:[[5, "5"], [10, "10"]]});
  return mix3({
    idleTitle:"Vòng băm cơ bản vẫn chia lệch", tick: 3100,
    idle:"Xu chỉ ra hai vấn đề của vòng băm cơ bản: khoảng mỗi máy phụ trách không đều, và khoá có thể dồn về một máy. Cách sửa là cho mỗi máy nhiều vị trí trên vòng.",
    acts:[
      {fail:true, t:"Lỗi 1 · láng giềng gánh gấp đôi", view: sz, beats:[
        {bar:{a:[1.5, 4, "accent", "s0", 60], b:[4, 4, "accent", "s1", 60], c:[6.5, 4, "accent", "s2", 60], d:[9, 4, "accent", "s3", 60]},
         cap:`Bốn máy cách đều trên vòng, mỗi máy phụ trách một phần tư.`},
        {bar:{b:[4, 0.2, "red", "s1 rời", 60], c:[6.5, 8, "red", "s2 gấp đôi", 60]},
         cap:`s1 rời đi: toàn bộ khoảng của s1 về s2. Thêm hay bớt máy thì không thể giữ các khoảng bằng nhau, và tải của máy rời đổ hết lên một láng giềng.`}]},
      {fail:true, t:"Lỗi 2 · khoá dồn về một máy", view: cl, beats:[
        {n:{s0:{tone:"accent"}, s1:{tone:"accent"}, s2:{tone:"accent"}},
         cap:`Vị trí của máy do hàm băm quyết định. Ở đây ba máy rơi sát nhau trên một cung nhỏ.`},
        {pk:[["k7", "s0", "", "red", 0], ["k6", "s0", "", "red", 0], ["k5", "s0", "", "red", 0]], n:{s0:{tone:"red"}}, tg:[["s0", "gần hết khoá", "red", 1]],
         cap:`Mọi khoá trên cung dài còn lại đều đi theo chiều kim đồng hồ tới s0. Xu (Hình 5-11): một máy giữ gần hết dữ liệu, máy khác trống.`}]},
      {fix:true, t:"Cách 1 · nút ảo", view: vn, beats:[
        {n:{a0:{tone:"accent"}, a1:{tone:"accent"}, a2:{tone:"accent"}, a3:{tone:"accent"}},
         cap:`Mỗi máy được băm lên vòng ở <b>nhiều</b> vị trí. Máy 0 có bốn nút ảo 0a, 0b, 0c, 0d.`},
        {n:{b0:{tone:"violet"}, b1:{tone:"violet"}, b2:{tone:"violet"}, b3:{tone:"violet"}},
         cap:`Máy 1 cũng vậy. Mỗi máy giờ phụ trách nhiều khoảng nhỏ rải khắp vòng thay vì một khoảng lớn.`},
        {n:{b1:{tone:"red", dash:true}}, pk:[["b1", "a2", "", "accent", 0]], tg:[["a2", "chia nhau", "green", 1]],
         cap:`Khi máy rời, các khoảng nhỏ của nó chia cho nhiều máy khác nhau, không đổ hết lên một láng giềng.`}]},
      {fix:true, t:"Cách 2 · nhiều nút ảo hơn, lệch ít hơn", view: sd, beats:[
        {pt:{a:[100, 10, "10%", "amber"], b:[200, 5, "5%", "green"]},
         cap:`Xu dẫn một thí nghiệm: 100 nút ảo mỗi máy thì độ lệch chuẩn khoảng 10% so với trung bình, 200 nút ảo thì khoảng 5%.`},
        {ln:{l:[[[100, 10], [200, 5]], "green", "", true, true]},
         cap:`Cái giá: phải lưu và truyền bảng nút ảo lớn hơn. Số nút ảo là một nút chỉnh, chọn theo yêu cầu của hệ thống.`}]},
    ]});
};

/* =====================================================================
   9.3 Chỉ mục phụ
   ===================================================================== */
const sceneIdx = () => {
  const lc = V3("grid", {rows:["shard 1", "shard 0"], cols:["red", "silver"], X0:190, cw:130, ch:42, gy:18, Y0:130, size:13});
  const sg = V3("seq", {lanes:[["Shard 0"], ["Khách"], ["Shard 1"]], T:10, X0:96, gap:92});
  const gl = V3("grid", {rows:["chỉ mục s–z", "chỉ mục a–r"], cols:["term", "danh sách ID"], X0:180, cw:160, ch:42, gy:18, Y0:130, size:12});
  return mix3({
    idleTitle:"Tìm xe đỏ khi dữ liệu chia theo ID", tick: 3000,
    idle:"Dữ liệu chia theo khoá chính. Nhưng người dùng tìm theo màu, theo hãng. Chỉ mục phụ không khớp với cách chia, nên phải chọn: mỗi shard tự lập chỉ mục, hay chia chính chỉ mục.",
    acts:[
      {t:"Chỉ mục cục bộ: mỗi shard lo phần mình", view: lc, beats:[
        {c:{"1,0":["191 306", "accent"], "0,0":["768", "accent"]},
         cap:`Kleppmann (Hình 7-9 bản Việt): trang bán xe cũ, ID 0 đến 499 ở shard 0, 500 đến 999 ở shard 1. Shard 0 giữ xe 191, 214, 306; shard 1 giữ 768, 893 (số minh hoạ).`},
        {c:{"1,1":["214", "violet"], "0,1":["893", "violet"]}, cp:1,
         cap:`Mỗi shard giữ chỉ mục <code>color</code> <b>chỉ cho xe của mình</b>. Ghi một xe chỉ chạm một shard. Còn gọi là chỉ mục chia theo tài liệu.`}]},
      {t:"Đọc: hỏi mọi shard rồi gộp", view: sg, beats:[
        {msg:[[1, 0.4, 0, 1.6, "red?", "accent"], [1, 0.4, 2, 1.6, "red?", "accent"]],
         cap:`Tìm mọi xe đỏ mà không biết khoá phân vùng: phải gửi câu hỏi tới <b>tất cả</b> shard, vì xe đỏ nằm rải rác.`},
        {msg:[[0, 2.6, 1, 3.8, "191 306", "green"], [2, 3.6, 1, 4.8, "768", "green"]], ev:[[1, 6, "gộp", "green", 0]],
         cap:`Khách chờ đủ câu trả lời rồi gộp lại. Cách này gọi là <b>rải ra, gom lại</b> (scatter/gather). MongoDB, Riak, Cassandra, Elasticsearch, SolrCloud, VoltDB dùng chỉ mục cục bộ.`}]},
      {t:"Chỉ mục toàn cục: chia theo term", view: gl, beats:[
        {c:{"1,0":["red"], "1,1":["191 306 768"], "0,0":["silver"], "0,1":["214 893"]},
         cap:`Một chỉ mục phủ mọi shard, nhưng chính nó cũng được chia, lần này theo <b>giá trị được tìm</b> (term): màu bắt đầu bằng a đến r ở một phần, s đến z ở phần kia.`},
        {c:{"1,0":["red", "green"], "1,1":["191 306 768", "green"]}, cp:1,
         cap:`Tìm xe đỏ chỉ cần đọc <b>một</b> phần chỉ mục. Cái giá: ghi một xe có thể chạm nhiều phần chỉ mục, mỗi term một nơi. CockroachDB, TiDB, YugabyteDB dùng chỉ mục toàn cục.`}]},
    ]});
};

const PKN = {C:[250, 60, "Khách", 30], S0:[100, 200, "S0", 28], S1:[250, 200, "S1", 28], S2:[400, 200, "S2", 28]};
const sceneIdxFail = () => {
  const tl = V3("chart", {x:[0, 10], y:[0, 10], xl:"số shard phải hỏi →", yl:"↑ thời gian chờ chậm nhất", xt:[[1, "1"], [5, "5"], [10, "10"]], yt:[]});
  const st = V3("seq", {lanes:[["Shard 1"], ["Khách"], ["Chỉ mục"]], T:10, X0:96, gap:92});
  const lg = V3("grid", {rows:["toàn cục", "cục bộ"], cols:["đọc theo màu", "ghi một xe"], X0:160, cw:140, ch:42, gy:18, Y0:130, size:14});
  const tx = V3("seq", {lanes:[["Shard 1"], ["Khách"], ["Chỉ mục"]], T:10, X0:96, gap:92});
  const pk = V3("graph", {nodes: PKN, edges:[["C", "S0"], ["C", "S1"], ["C", "S2"]], directed: true});
  return mix3({
    idleTitle:"Truy vấn chậm, kết quả thiếu", tick: 3100,
    idle:"Chỉ mục cục bộ làm mỗi lần đọc phải chờ shard chậm nhất. Chỉ mục toàn cục đọc nhanh, nhưng thường được cập nhật sau, nên vừa ghi xong có thể tìm không thấy.",
    acts:[
      {fail:true, t:"Lỗi 1 · đọc chờ shard chậm nhất", view: tl, beats:[
        {ln:{a:[[[1, 2], [3, 3.6], [5, 5], [7, 6.6], [10, 8.4]], "red", "", false, true]},
         cap:`Hỏi song song thì thời gian chờ là của shard <b>chậm nhất</b>. Càng nhiều shard, càng dễ có một shard đang chậm. Kleppmann gọi đây là <b>khuếch đại độ trễ đuôi</b>. Đường cong là minh hoạ.`},
        {pt:{p:[6, 2, "thêm shard: không đọc nhanh hơn", "amber"]},
         cap:`Thêm shard thì chứa được nhiều dữ liệu hơn, nhưng nếu mọi shard đều phải xử lý mọi truy vấn thì số truy vấn mỗi giây không tăng.`}]},
      {fail:true, t:"Lỗi 2 · vừa ghi xong, tìm không thấy", view: st, beats:[
        {msg:[[1, 0.4, 0, 1.6, "xe 999 red", "accent"], [0, 2.6, 1, 3.6, "OK", "green"]],
         cap:`Khách ghi xe 999 màu đỏ vào shard 1 và nhận OK.`},
        {msg:[[1, 4.4, 2, 5.4, "red?", "violet"], [2, 5.8, 1, 6.8, "191 306 768", "red"]],
         cap:`Tìm ngay xe đỏ qua chỉ mục toàn cục: không có 999.`},
        {msg:[[0, 3.2, 2, 8.6, "", "amber", "dash"]], ev:[[2, 9, "thêm 999", "amber", 0]],
         cap:`Cập nhật chỉ mục đi không đồng bộ và tới sau. Kleppmann: DynamoDB cập nhật chỉ mục toàn cục trong một phần giây khi bình thường, lâu hơn khi hạ tầng có lỗi.`}]},
      {fix:true, t:"Cách 1 · chọn loại chỉ mục theo tải", view: lg, beats:[
        {c:{"1,0":["hỏi hết", "red"], "1,1":["1 shard", "green"]},
         cap:`Cục bộ: ghi rẻ, đọc theo chỉ mục đắt.`},
        {c:{"0,0":["1 phần", "green"], "0,1":["nhiều phần", "red"]}, cp:1,
         cap:`Toàn cục: đọc rẻ, ghi đắt. Kleppmann: chỉ mục toàn cục hợp khi đọc nhiều hơn ghi và danh sách ID không quá dài. Tìm theo hai term (màu và hãng) vẫn phải gửi hai danh sách qua mạng để lấy giao.`}]},
      {fix:true, t:"Cách 2 · ghi dữ liệu và chỉ mục cùng lúc", view: tx, beats:[
        {msg:[[1, 1, 0, 2.2, "", "violet"], [1, 1, 2, 2.2, "", "violet"]], ev:[[1, 0.6, "gửi chuẩn bị", "violet", 0]],
         cap:`Dùng một <b>giao dịch phân tán</b> (Chương 10) để cập nhật bản ghi và các phần chỉ mục một cách nguyên tử.`},
        {msg:[[0, 3.4, 1, 4.4, "sẵn sàng", "green"], [2, 3.4, 1, 4.4, "sẵn sàng", "green"], [1, 5.8, 0, 7, "chốt", "green"], [1, 5.8, 2, 7, "chốt", "green"]],
         cap:`Đọc chỉ mục ngay sau đó sẽ thấy xe mới. Cái giá: mỗi lần ghi thêm hai vòng mạng và phải chờ mọi bên; không phải hệ nào cũng hỗ trợ.`}]},
      {fix:true, t:"Cách 3 · truy vấn mang khoá phân vùng", view: pk, beats:[
        {pk:[["C", "S0", "", "dim", 0], ["C", "S1", "", "dim", 0], ["C", "S2", "", "dim", 0]],
         cap:`Không có khoá phân vùng thì phải hỏi cả ba shard.`},
        {e:{"C-S0":{hide:true}, "C-S2":{hide:true}}, pk:[["C", "S1", "", "green", 0]], n:{S1:{tone:"green"}}, tg:[["S1", "chỉ shard này", "green", 1]],
         cap:`Kleppmann: nếu đã biết khoá phân vùng của bản ghi cần tìm (ví dụ tìm xe đỏ <b>của một người bán</b> khi chia theo người bán), chỉ cần hỏi đúng một shard. Cái giá: phải chọn khoá phân vùng theo truy vấn hay dùng nhất.`}]},
    ]});
};

/* =====================================================================
   9.4 Cân bằng lại
   ===================================================================== */
const sceneReb = () => {
  const fx = V3("grid", {rows:["nút 3 (mới)", "nút 2", "nút 1", "nút 0"], cols:["trước", "sau"], X0:190, cw:110, ch:34, gy:12, Y0:125, size:14});
  const dy = V3("chart", {x:[0, 10], y:[0, 12], xl:"thời gian →", yl:"↑ cỡ một phân vùng", xt:[], yt:[]});
  const st = V3("chart", {x:[0, 10], y:[0, 10], xl:"số nút →", yl:"↑ số phân vùng", xt:[[2, "2"], [8, "8"]], yt:[]});
  return mix3({
    idleTitle:"Thêm máy thì dời phân vùng nào", tick: 3000,
    idle:"Tải tăng, dữ liệu tăng, máy hỏng: dữ liệu phải dời giữa các nút. Cân bằng lại cần giữ tải đều, vẫn phục vụ đọc ghi trong lúc dời, và dời ít nhất có thể.",
    acts:[
      {t:"Số phân vùng cố định, nhiều hơn số nút", view: fx, beats:[
        {c:{"3,0":["4"], "2,0":["4"], "1,0":["4"], "0,0":["0"]},
         cap:`Kleppmann: tạo sẵn nhiều phân vùng hơn hẳn số nút, ví dụ 1000 phân vùng cho 10 nút. Ở đây 12 phân vùng trên 3 nút.`},
        {c:{"3,1":["3", "amber"], "2,1":["3", "amber"], "1,1":["3", "amber"], "0,1":["3", "green"]}, cp:1,
         cap:`Nút mới lấy vài <b>phân vùng nguyên vẹn</b> từ mỗi nút cũ. Khoá không đổi phân vùng; chỉ việc gán phân vùng cho nút thay đổi. Riak, Elasticsearch, Couchbase, Voldemort làm vậy.`}]},
      {t:"Phân vùng động: to thì tách", view: dy, beats:[
        {ln:{a:[[[0, 1], [3, 10]], "accent", "", false, true]}, hl:{h:[10, "10 GB", "red"]},
         cap:`Chia theo khoảng khoá thì ranh giới cố định sẽ sai dần. HBase tách một phân vùng làm đôi khi nó vượt ngưỡng, mặc định 10 GB.`},
        {ln:{b:[[[3, 5], [6, 10]], "accent", "", false, true], c:[[[6, 5], [9, 10]], "accent", "", false, true]}, pt:{s:[3, 5, "tách", "green"], u:[6, 5, "tách", "green"]},
         cap:`Mỗi nửa có thể chuyển sang nút khác. Phân vùng co lại quá nhỏ thì gộp với láng giềng. Số phân vùng tự theo lượng dữ liệu.`}]},
      {t:"Số phân vùng theo số nút", view: st, beats:[
        {ln:{f:[[[1, 6], [9, 6]], "violet", "cố định", false, true]},
         cap:`Cố định: số phân vùng không đổi, cỡ phân vùng lớn dần theo dữ liệu.`},
        {ln:{p:[[[1, 1], [9, 9]], "green", "theo nút", false, true]},
         cap:`Cassandra và Ketama giữ <b>một số phân vùng cho mỗi nút</b>. Nút mới chọn ngẫu nhiên một số phân vùng để tách đôi và lấy một nửa. Đây chính là vòng băm có nút ảo ở 9.2.`}]},
    ]});
};

const PSN = {C:[250, 60, "ghi", 28], N0:[100, 200, "N0", 28], N1:[250, 200, "N1", 28], N2:[400, 200, "N2", 28]};
const sceneRebFail = () => {
  const one = V3("graph", {nodes: PSN, edges:[["C", "N0"], ["C", "N1"], ["C", "N2"]], directed: true});
  const cs = V3("chart", {x:[0, 10], y:[0, 10], xl:"thời gian →", yl:"↑ tải mỗi nút", xt:[], yt:[]});
  const ps = V3("chart", {x:[0, 10], y:[0, 10], xl:"", yl:"↑ lượt ghi mỗi giây", xt:[], yt:[]});
  const hm = V3("grid", {rows:["thực hiện", "duyệt", "đề xuất"], cols:["ai làm"], X0:170, cw:170, ch:38, gy:14, Y0:125, size:14});
  return mix3({
    idleTitle:"Dời dữ liệu cũng có thể gây sự cố", tick: 3100,
    idle:"Cân bằng lại tốn kém: dời nhiều dữ liệu qua mạng trong lúc vẫn phục vụ. Làm sai lúc thì một cơ sở dữ liệu mới dồn hết vào một nút, hoặc một nút chậm kéo cả cụm sụp.",
    acts:[
      {fail:true, t:"Lỗi 1 · cơ sở dữ liệu mới chỉ có một vùng", view: one, beats:[
        {e:{"C-N1":{hide:true}, "C-N2":{hide:true}}, pk:[["C", "N0", "", "red", 0]], n:{N0:{tone:"red"}},
         cap:`Kleppmann: phân vùng động bắt đầu với <b>một</b> phân vùng vì chưa có gì để biết ranh giới. Mọi lần ghi vào N0.`},
        {n:{N1:{tone:"dim"}, N2:{tone:"dim"}}, tg:[["N1", "ngồi không", "dim", 1]],
         cap:`Cho tới khi dữ liệu đủ lớn để tách lần đầu, các nút còn lại không làm gì.`}]},
      {fail:true, t:"Lỗi 2 · tự cân bằng gây sụp dây chuyền", view: cs, beats:[
        {hl:{t:[8, "", "red"]}, pt:{g:[8, 6.6, "ngưỡng nghi chết", "red"]}, ln:{a:[[[0, 5], [3, 9]], "red", "N1", false, true]},
         cap:`N1 quá tải, trả lời chậm. Các nút khác kết luận N1 đã chết.`},
        {ln:{b:[[[0, 5], [3, 5], [6, 9]], "amber", "N2", false, true], c:[[[0, 5], [3, 5.2], [6, 7], [8, 9.4]], "amber", "N3", false, true]},
         cap:`Hệ thống tự cân bằng lại, dời tải và dữ liệu của N1 sang N2, N3. Việc dời làm chúng quá tải, rồi chúng cũng bị nghi là chết. Kleppmann gọi đây là <b>lỗi dây chuyền</b>.`}]},
      {fix:true, t:"Cách 1 · chia trước khi bắt đầu", view: ps, beats:[
        {bar:{a:[1.8, 3.4, "green", "N0", 70], b:[5, 3.2, "green", "N1", 70], c:[8.2, 3.4, "green", "N2", 70]},
         cap:`<b>Chia trước</b> (pre-splitting): HBase và MongoDB cho đặt sẵn một tập phân vùng ban đầu trên cơ sở dữ liệu rỗng.`},
        {pt:{q:[5, 8, "phải đoán phân bố khoá", "amber"]},
         cap:`Cái giá: với chia theo khoảng khoá, phải biết trước khoá sẽ phân bố thế nào; đoán sai thì vẫn lệch.`}]},
      {fix:true, t:"Cách 2 · có người duyệt", view: hm, beats:[
        {c:{"2,0":["hệ thống"]},
         cap:`Couchbase và Riak tự tạo một <b>đề xuất</b> gán phân vùng.`},
        {c:{"1,0":["quản trị viên", "amber"]}, cp:1,
         cap:`Quản trị viên xem và chốt trước khi nó có hiệu lực, nên một nút chậm không tự kéo theo cả cụm.`},
        {c:{"0,0":["hệ thống", "green"]}, cp:1,
         cap:`Cái giá: chậm hơn tự động. Bù lại, người vận hành có thể cân bằng trước một đợt tải đã biết, như ngày giảm giá hay mở bán vé.`}]},
    ]});
};
/* =====================================================================
   9.5 Định tuyến yêu cầu
   ===================================================================== */
const RTN = {K:[250, 50, "Khách", 30], R:[410, 125, "định tuyến", 34],
             N0:[90, 215, "N0", 26], N1:[250, 215, "N1", 26], N2:[410, 215, "N2", 26]};
const ZKN = {Z:[250, 50, "ZooKeeper", 40], R:[90, 125, "định tuyến", 34],
             N0:[160, 215, "N0", 26], N1:[300, 215, "N1", 26], N2:[430, 215, "N2", 26]};
const sceneRoute = () => {
  const three = V3("graph", {nodes: RTN, edges:[["K", "N0"], ["N0", "N1"], ["K", "R"], ["R", "N1"], ["K", "N1"]], directed: true});
  const zk = V3("graph", {nodes: ZKN, edges:[["N0", "Z"], ["N1", "Z"], ["N2", "Z"], ["Z", "R"]], directed: true});
  const sys = V3("grid", {rows:["Couchbase", "Cassandra", "MongoDB", "Espresso"], cols:["bản đồ ở", "ai chuyển"], X0:165, cw:150, ch:34, gy:10, Y0:125, size:12});
  return mix3({
    idleTitle:"Khoá foo nằm ở máy nào", tick: 3000,
    idle:"Dữ liệu đã chia ra nhiều máy, và việc chia còn thay đổi khi cân bằng lại. Khách muốn đọc khoá foo thì phải gửi tới địa chỉ và cổng nào? Ai đó phải luôn nắm bản đồ phân vùng.",
    acts:[
      {t:"Ba cách đưa yêu cầu tới đúng nút", view: three, beats:[
        {pk:[["K", "N0", "", "accent", 0], ["N0", "N1", "", "accent", 1]], tg:[["N0", "chuyển tiếp", "accent", 1]],
         cap:`Cách 1: gửi tới <b>nút bất kỳ</b>, chẳng hạn qua bộ cân bằng tải xoay vòng. Nút đó giữ foo thì tự trả lời, không thì chuyển tiếp tới nút đúng rồi trả kết quả về.`},
        {pk:[["K", "R", "", "violet", 0], ["R", "N1", "", "violet", 1]],
         cap:`Cách 2: mọi yêu cầu đi qua một <b>tầng định tuyến</b>. Tầng này không xử lý dữ liệu, chỉ là bộ cân bằng tải biết phân vùng.`},
        {pk:[["K", "N1", "", "green", 0]], n:{N1:{tone:"green"}},
         cap:`Cách 3: chính <b>khách</b> biết phân vùng nào ở nút nào và gọi thẳng, không qua trung gian.`},
        {tg:[["R", "bản đồ mới?", "amber", 0]],
         cap:`Cả ba cách chung một câu hỏi: bên ra quyết định (một nút, tầng định tuyến hay khách) biết thế nào khi việc gán phân vùng cho nút thay đổi? Mọi bên phải đồng ý, không thì yêu cầu đi sai chỗ.`}]},
      {t:"Một nơi giữ bản đồ chuẩn", view: zk, beats:[
        {pk:[["N0", "Z", "", "accent", 0], ["N1", "Z", "", "accent", 0], ["N2", "Z", "", "accent", 0]],
         cap:`Mỗi nút tự đăng ký với một dịch vụ điều phối như ZooKeeper hay etcd. Dịch vụ này giữ bản đồ có thẩm quyền từ phân vùng sang nút.`},
        {n:{Z:{tone:"violet"}}, pk:[["Z", "R", "", "violet", 0]], tg:[["R", "đã cập nhật", "green", 1]],
         cap:`Tầng định tuyến (hoặc khách) đăng ký theo dõi. Phân vùng đổi chủ hay nút vào ra là ZooKeeper báo ngay. Bản thân nó dùng đồng thuận (Chương 11) nên chịu lỗi và không bị chia đôi não.`}]},
      {t:"Mỗi hệ một kiểu", view: sys, beats:[
        {c:{"3,0":["ZooKeeper", "violet"], "3,1":["tầng riêng"], "2,0":["cấu hình", "violet"], "2,1":["mongos"]},
         cap:`Espresso của LinkedIn dùng Helix (dựa trên ZooKeeper) với một tầng định tuyến; HBase, SolrCloud cũng dựa vào ZooKeeper. MongoDB có máy chủ cấu hình riêng và tiến trình <code>mongos</code> làm tầng định tuyến.`},
        {c:{"1,0":["gossip", "amber"], "1,1":["nút bất kỳ"], "0,0":["các nút"], "0,1":["moxi"]}, cp:1,
         cap:`Cassandra và Riak lan tin thay đổi bằng gossip, gửi vào nút nào cũng được (cách 1): bớt phụ thuộc ngoài, nhưng nhất quán yếu hơn. Couchbase không tự cân bằng lại, tầng <code>moxi</code> học bản đồ từ các nút. Địa chỉ IP của nút ít đổi nên DNS là đủ.`}]},
    ]});
};

const sceneRouteFail = () => {
  const stale = V3("seq", {lanes:[["N cũ"], ["Khách"], ["N mới"]], T:10, X0:96, gap:92});
  const mv = V3("grid", {rows:["dữ liệu ở", "bản đồ chỉ", "đọc foo"], cols:["lúc đầu", "sau bước 1"], X0:170, cw:140, ch:40, gy:14, Y0:125, size:14});
  const zw = V3("graph", {nodes: ZKN, edges:[["Z", "R"], ["R", "N2"]], directed: true});
  const cfg = V3("seq", {lanes:[["N cũ"], ["Khách"], ["N mới"]], T:10, X0:96, gap:92});
  const mv2 = V3("grid", {rows:["dữ liệu ở", "bản đồ chỉ", "đọc foo"], cols:["chép xong", "đổi bản đồ"], X0:170, cw:140, ch:40, gy:14, Y0:125, size:14});
  return mix3({
    idleTitle:"Yêu cầu tới nhầm chỗ", tick: 3100,
    idle:"Khi một phân vùng đang dời từ nút này sang nút khác, có một khoảng thời gian bản đồ trong tay mỗi bên không giống nhau. Yêu cầu gửi theo bản đồ cũ, hoặc bản đồ đổi trước khi dữ liệu tới, đều cho kết quả sai.",
    acts:[
      {fail:true, t:"Lỗi 1 · gửi theo bản đồ cũ", view: stale, beats:[
        {ev:[[0, 1, "foo dời đi", "amber", 0], [2, 1.6, "nhận foo", "green", 0]],
         cap:`Phân vùng chứa foo vừa chuyển từ N cũ sang N mới. Khách chưa nhận được tin.`},
        {msg:[[1, 3, 0, 4.2, "ghi foo", "accent"]], ev:[[0, 5, "vẫn nhận?", "red", 1]],
         cap:`Khách gửi theo bản đồ cũ. Kleppmann gọi đây là giai đoạn <b>chuyển giao</b>: nút mới đã tiếp quản nhưng yêu cầu tới nút cũ vẫn đang trên đường.`},
        {ev:[[0, 7.4, "ghi mất", "red", 0]],
         cap:`N cũ mà vẫn nhận và ghi thì lần ghi đó nằm ở chỗ không ai đọc nữa: dữ liệu mất mà khách tưởng đã xong.`}]},
      {fail:true, t:"Lỗi 2 · đổi bản đồ trước khi dời", view: mv, beats:[
        {c:{"0,0":["N0"], "1,0":["N0"], "2,0":["thấy", "green"]},
         cap:`Lúc đầu foo ở N0 và bản đồ cũng chỉ N0.`},
        {c:{"0,1":["N0"], "1,1":["N1", "red"], "2,1":["không thấy", "red"]}, cp:1,
         cap:`Nếu cập nhật bản đồ trước rồi mới chép dữ liệu, mọi yêu cầu chuyển sang N1 trong khi N1 chưa có gì. Petrov: phải dời dữ liệu <b>trước</b> khi cập nhật siêu dữ liệu cụm và định tuyến sang đích mới.`}]},
      {fix:true, t:"Cách 1 · một nguồn sự thật, báo khi đổi", view: zw, beats:[
        {n:{Z:{tone:"violet"}}, pk:[["Z", "R", "", "violet", 0]], tg:[["Z", "foo ở N2", "violet", 0]],
         cap:`Bản đồ chỉ có một bản chuẩn trong ZooKeeper hoặc etcd. Bên định tuyến đăng ký theo dõi nên nhận tin đổi chủ ngay khi nó xảy ra.`},
        {pk:[["R", "N2", "", "green", 0]], n:{N2:{tone:"green"}},
         cap:`Cái giá: thêm một dịch vụ đồng thuận phải vận hành, và tin vẫn đến chậm một nhịp nên vẫn cần cách 2. Riak dùng gossip thay vào đó: không cần dịch vụ ngoài nhưng có thể chia đôi não, hai phần cụm gán cùng một phân vùng cho hai nút.`}]},
      {fix:true, t:"Cách 2 · yêu cầu mang số cấu hình", view: cfg, beats:[
        {ev:[[0, 0.6, "cấu hình 6", "violet", 0]], msg:[[1, 1.4, 0, 2.6, "cấu hình 5", "accent"]],
         cap:`Mỗi bản đồ có một số thứ tự. Khách gửi kèm số cấu hình mình đang biết.`},
        {msg:[[0, 4.8, 1, 6, "sai nhóm", "red"]], ev:[[1, 6.6, "hỏi bản mới", "violet", 0]],
         cap:`N cũ đang ở cấu hình 6, thấy foo không còn của mình nên <b>từ chối</b> thay vì ghi. Khách hỏi lại cấu hình mới nhất.`},
        {msg:[[1, 7.4, 2, 8.4, "cấu hình 6", "green"], [2, 8.8, 1, 9.8, "OK", "green"]],
         cap:`Gửi lại đúng N mới. Cái giá: thêm một vòng hỏi khi bản đồ đổi, và nút phải biết chắc mình đang ở cấu hình nào. Cách này không có trong ba cuốn sách; đây là cách lab shardkv của MIT 6.5840 làm (mã lỗi <code>ErrWrongGroup</code>).`}]},
      {fix:true, t:"Cách 3 · dời dữ liệu trước, đổi bản đồ sau", view: mv2, beats:[
        {c:{"0,0":["N0 và N1", "accent"], "1,0":["N0"], "2,0":["thấy", "green"]},
         cap:`Chép phân vùng sang N1 trong khi bản đồ vẫn chỉ N0, nên đọc vẫn đúng.`},
        {c:{"0,1":["N1", "green"], "1,1":["N1", "green"], "2,1":["thấy", "green"]}, cp:1,
         cap:`Chép xong mới đổi bản đồ. Cái giá: có lúc hai bản dữ liệu tồn tại cùng lúc, và những lần ghi đến trong lúc chép phải được đưa sang nốt trước khi đổi.`}]},
    ]});
};

/* =====================================================================
   9.6 Bảng băm phân tán Chord
   ===================================================================== */
const CRN = {n1:[286, 47, "1", 18], n4:[381, 74, "4", 18], n9:[433, 163, "9", 18], n11:[400, 205, "11", 18],
             n14:[321, 237, "14", 18], n18:[200, 240, "18", 18], n20:[132, 222, "20", 18], n21:[84, 188, "21", 18], n28:[119, 74, "28", 18]};
const CRE = [["n1", "n4"], ["n4", "n9"], ["n9", "n11"], ["n11", "n14"], ["n14", "n18"], ["n18", "n20"], ["n20", "n21"], ["n21", "n28"], ["n28", "n1"]];
const GEO = {n1:[100, 95, "1", 24], n20:[100, 205, "20", 24], n18:[400, 95, "18", 24], n21:[400, 205, "21", 24]};
const sceneChord = () => {
  const ring = V3("graph", {nodes: CRN, edges: CRE, directed: false});
  const ft = V3("grid", {rows:["i = 1", "i = 2", "i = 3", "i = 4", "i = 5"], cols:["1 + 2^(i−1)", "succ"], X0:150, cw:130, ch:30, gy:8, Y0:120, size:14});
  const fing = V3("graph", {nodes: CRN, edges: CRE.concat([["n1", "n9"], ["n1", "n18"]]), directed: false});
  return mix3({
    idleTitle:"Tìm khoá mà không ai giữ cả bản đồ", tick: 3000,
    idle:"Ở các cách trước, luôn có nơi biết hết bản đồ. Bảng băm phân tán (DHT) như Chord bỏ nơi đó: mỗi nút chỉ biết vài nút khác, vậy mà vẫn tìm ra khoá sau ít bước.",
    acts:[
      {t:"Vòng định danh và succ(k)", view: ring, beats:[
        {n:{n1:{tone:"accent"}, n4:{tone:"accent"}, n9:{tone:"accent"}, n11:{tone:"accent"}, n14:{tone:"accent"}, n18:{tone:"accent"}, n20:{tone:"accent"}, n21:{tone:"accent"}, n28:{tone:"accent"}},
         cap:`Tanenbaum, van Steen (Hình 5-4): nút và khoá cùng nhận định danh trong không gian m bit, ở đây m = 5 nên từ 0 tới 31. Thực tế m là 128 hoặc 160.`},
        {n:{n28:{tone:"green"}}, tg:[["n28", "giữ k = 26", "green", 0]],
         cap:`Khoá k thuộc về nút có định danh nhỏ nhất mà ≥ k, gọi là <b>succ(k)</b>. Không có nút 26 nên k = 26 thuộc nút 28.`},
        {pk:[["n1", "n4", "", "amber", 0], ["n4", "n9", "", "amber", 1]],
         cap:`Cách ngây thơ: mỗi nút chỉ nhớ nút kế tiếp và nút trước, chuyển yêu cầu từng bước quanh vòng. Đúng, nhưng N nút thì mất cỡ N bước.`}]},
      {t:"Bảng ngón tay của nút 1", view: ft, beats:[
        {c:{"0,0":["2"], "1,0":["3"], "2,0":["5"], "3,0":["9"], "4,0":["17"]},
         cap:`Mỗi nút p giữ một <b>bảng ngón tay</b> tối đa m dòng. Dòng i trỏ tới succ(p + 2<sup>i−1</sup>).`},
        {c:{"0,1":["4", "accent"], "1,1":["4", "accent"], "2,1":["9", "accent"], "3,1":["9", "accent"], "4,1":["18", "violet"]}, cp:1,
         cap:`Với p = 1 ra 4, 4, 9, 9, 18. Khoảng cách tăng gấp đôi mỗi dòng nên bảng là những <b>lối tắt</b> ngày càng xa trên vòng.`}]},
      {t:"Tra k = 26 từ nút 1", view: fing, beats:[
        {pk:[["n1", "n18", "", "violet", 0], ["n18", "n20", "", "violet", 1]], n:{n18:{tone:"violet"}},
         cap:`26 lớn hơn mọi lối tắt của nút 1 nên nhảy xa nhất, tới 18. Bảng của 18 có 20 ≤ 26 < 28, nên chuyển tới 20.`},
        {pk:[["n20", "n21", "", "violet", 0], ["n21", "n28", "", "green", 1]], n:{n28:{tone:"green"}},
         cap:`20 chuyển tới 21, 21 chuyển tới 28 là nút giữ khoá. Địa chỉ của 28 được trả về cho nút 1. Mỗi bước rút ngắn khoảng cách còn lại khoảng một nửa nên chỉ mất cỡ <b>O(log N)</b> bước.`}]},
    ]});
};

const sceneChordFail = () => {
  const cost = V3("chart", {x:[0, 10], y:[0, 10], xl:"số nút →", yl:"↑ số bước tra", xt:[[10, "1.000"]], yt:[]});
  const geo = V3("graph", {nodes: GEO, edges:[["n1", "n18"], ["n18", "n20"], ["n20", "n21"]], directed: true});
  const stab = V3("seq", {lanes:[["q"], ["p mới"], ["s"]], T:10, X0:96, gap:92});
  const geo2 = V3("graph", {nodes: GEO, edges:[["n1", "n20"], ["n20", "n21"]], directed: true});
  const cas = V3("grid", {rows:["láng giềng", "đi nút gần", "ID theo mạng"], cols:["được", "giá"], X0:180, cw:130, ch:40, gy:14, Y0:125, size:13});
  return mix3({
    idleTitle:"Vòng logic, mạng thật", tick: 3100,
    idle:"Chord đúng về logic, nhưng vòng định danh không biết gì về mạng bên dưới. Nút vào ra liên tục làm bảng lỗi thời, và một lần tra có thể vượt đại dương nhiều lần.",
    acts:[
      {fail:true, t:"Lỗi 1 · tra từng bước quanh vòng", view: cost, beats:[
        {ln:{a:[[[0, 0], [10, 9.5]], "red", "O(N)", false, true]}, pt:{p:[8, 9.4, "cỡ 500 bước", "red"]},
         cap:`Chỉ nhớ nút kế tiếp thì một lần tra đi trung bình nửa vòng: với 1.000 nút là cỡ 500 bước mạng. Tanenbaum gọi đây là cách không mở rộng được.`},
        {ln:{b:[[[0, 0], [1, 0.4], [3, 0.6], [10, 1]], "green", "O(log N)", false, true]}, pt:{q:[8, 2.2, "cỡ 10 bước", "green"]},
         cap:`Có bảng ngón tay thì log<sub>2</sub> 1.000 ≈ 10. Cái giá là bảng phải được giữ đúng trong khi nút vào ra.`}]},
      {fail:true, t:"Lỗi 2 · vượt đại dương ba lần", view: geo, beats:[
        {tg:[["n1", "Amsterdam", "accent", 0], ["n18", "San Diego", "amber", 0]], pk:[["n1", "n18", "", "red", 1]],
         cap:`Giả sử nút 1 và 20 ở Amsterdam, nút 18 và 21 ở San Diego.`},
        {pk:[["n18", "n20", "", "red", 0], ["n20", "n21", "", "red", 1]],
         cap:`Đường tra k = 26 là 1 → 18 → 20 → 21: <b>ba lần</b> truyền xuyên lục địa, trong khi một lần là đủ. Vòng logic đặt hai nút cạnh nhau dù chúng cách nhau nửa vòng trái đất.`}]},
      {fix:true, t:"Cách 1 · ổn định định kỳ", view: stab, beats:[
        {msg:[[1, 0.6, 2, 1.8, "succ(p+1)?", "accent"]], ev:[[2, 2.6, "pred = p", "green", 0]],
         cap:`Nút p vào vòng: hỏi một nút bất kỳ để tìm succ(p + 1) là s, rồi chen vào giữa q và s.`},
        {msg:[[0, 3.6, 2, 4.8, "pred của bạn?", "violet"], [2, 5.4, 0, 6.6, "", "violet"]], ev:[[0, 7, "FT[1] = p", "green", 1]],
         cap:`q chạy định kỳ: hỏi succ(q + 1) về <b>pred</b> của nó. Câu trả lời là p chứ không phải q, nghĩa là có nút mới chen vào. q sửa dòng 1 bảng ngón tay thành p.`},
        {msg:[[0, 8, 1, 9.2, "tôi là pred", "green"]],
         cap:`q báo cho p biết q là nút đứng trước nó. Các dòng khác được làm mới bằng tra succ(q + 2<sup>i−1</sup>) chạy nền. Cái giá: lưu lượng nền liên tục, và trong lúc chờ vẫn có vài nút sai tạm thời.`}]},
      {fix:true, t:"Cách 2 · giữ r lựa chọn, đi nút gần", view: geo2, beats:[
        {tg:[["n1", "Amsterdam", "accent", 0], ["n18", "San Diego", "amber", 0]], pk:[["n1", "n20", "", "green", 1]],
         cap:`Dòng 5 của nút 1 phủ dải 17 tới 31. Thay vì chỉ nhớ 18, nút 1 nhớ <b>r</b> nút trong dải (18, 20, 21) và chọn nút gần nhất mà vẫn nhỏ hơn khoá: 20, cùng thành phố.`},
        {pk:[["n20", "n21", "", "amber", 0]],
         cap:`Chỉ còn một lần vượt đại dương. Có nhiều đường nên một nút hỏng không làm lần tra thất bại. Cái giá: mỗi dòng giữ và làm mới r mục thay vì một.`}]},
      {fix:true, t:"Cách 3 · ba cách biết đến mạng", view: cas, beats:[
        {c:{"2,0":["bước ngắn", "green"], "2,1":["thủng dải", "red"]},
         cap:`Castro và cộng sự: <b>gán định danh theo vị trí</b>, nút gần nhau có ID gần nhau. Khó ánh xạ một vòng một chiều lên Internet, và cả mạng một công ty sập là thủng một dải ID.`},
        {c:{"1,0":["nút gần", "green"], "1,1":["giữ r nút", "amber"]},
         cap:`<b>Định tuyến theo độ gần</b>: chính là cách 2.`},
        {c:{"0,0":["bảng gần", "green"], "0,1":["khó Chord", "amber"]}, cp:1,
         cap:`<b>Chọn láng giềng gần</b>: dựng bảng từ những nút gần nhất, như Pastry làm khi nút mới nhận thông tin từ nhiều nút. Chỉ có ích khi có nhiều nút để chọn, mà Chord thì thường không.`}]},
    ]});
};
/* =====================================================================
   9.7 Sinh ID duy nhất phân tán
   ===================================================================== */
const sceneID = () => {
  const opt = V3("grid", {rows:["Snowflake", "máy phát vé", "UUID", "nhiều chủ +k"], cols:["theo giờ", "chịu lỗi"], X0:175, cw:130, ch:34, gy:10, Y0:125, size:13});
  const bits = V3("grid", {rows:["dấu", "thời gian", "TT dữ liệu", "máy", "thứ tự"], cols:["số bit", "ý nghĩa"], X0:160, cw:130, ch:30, gy:8, Y0:120, size:14});
  const sq = V3("chart", {x:[0, 4], y:[0, 10], xl:"mili giây →", yl:"↑ số thứ tự", xt:[[0, "0"], [1, "1"], [2, "2"], [3, "3"]], yt:[]});
  return mix3({
    idleTitle:"ID duy nhất mà không cần hỏi ai", tick: 3000,
    idle:"Một máy thì cột tự tăng là xong. Nhiều máy cùng tạo bản ghi thì sao? Yêu cầu của Xu: ID là số, duy nhất, vừa 64 bit, tăng theo thời gian, hơn 10.000 ID mỗi giây.",
    acts:[
      {t:"Bốn cách, ba yêu cầu", view: opt, beats:[
        {c:{"3,0":["không", "red"], "3,1":["có", "green"], "2,0":["không", "red"], "2,1":["có", "green"]},
         cap:`<b>Nhiều chủ</b>: mỗi máy tự tăng nhưng bước nhảy là k (số máy), như máy chẵn máy lẻ. ID không tăng theo giờ giữa các máy, thêm bớt máy là rối. <b>UUID</b>: tự sinh không cần hỏi ai, nhưng dài 128 bit và ngẫu nhiên.`},
        {c:{"1,0":["có", "green"], "1,1":["điểm chết", "red"]},
         cap:`<b>Máy phát vé</b> (Flickr): một máy chủ CSDL tự tăng cho cả hệ. Đơn giản, nhưng nó chết là cả hệ dừng; thêm máy phát vé thì lại phải đồng bộ chúng.`},
        {c:{"0,0":["có", "green"], "0,1":["có", "green"]}, cp:1,
         cap:`<b>Snowflake</b> của Twitter: chẻ 64 bit thành nhiều phần, mỗi máy tự sinh. Kleppmann xếp nó chung nhóm với UUID phiên bản 7, ULID, ObjectID của MongoDB: đặt dấu thời gian ở các bit cao nhất.`}]},
      {t:"Bố cục 64 bit của Snowflake", view: bits, beats:[
        {c:{"0,0":["1"], "1,0":["41", "accent"], "2,0":["5"], "3,0":["5"], "4,0":["12"]},
         cap:`1 bit dấu luôn là 0, 41 bit dấu thời gian, 5 bit trung tâm dữ liệu, 5 bit máy, 12 bit số thứ tự.`},
        {c:{"0,1":["luôn 0"], "1,1":["ms từ mốc", "accent"], "2,1":["0 tới 31"], "3,1":["0 tới 31"], "4,1":["0 tới 4095", "violet"]}, cp:1,
         cap:`Dấu thời gian đếm mili giây từ một mốc riêng (mặc định của Twitter là 4/11/2010): 2<sup>41</sup> ms cỡ 69 năm. 32 trung tâm × 32 máy. Vì thời gian nằm ở bit cao nhất nên ID sắp theo giờ.`}]},
      {t:"Số thứ tự trong một mili giây", view: sq, beats:[
        {ln:{a:[[[0, 0], [0.8, 2], [1, 0], [1.8, 5], [2, 0], [2.8, 1], [3, 0], [3.8, 3]], "violet", "", false, true]},
         cap:`Số thứ tự tăng 1 cho mỗi ID sinh trên cùng máy, và <b>về 0</b> khi sang mili giây mới. Thường nó là 0 vì hiếm khi một máy sinh hai ID trong cùng mili giây.`},
        {hl:{m:[9.5, "4096 mỗi ms", "red"]},
         cap:`12 bit cho tối đa 4096 ID mỗi mili giây trên một máy, tức hơn 4 triệu mỗi giây: dư so với 10.000.`}]},
    ]});
};

const IGD = {G1:[110, 120, "máy 7", 30], G2:[390, 120, "máy 7", 30], D:[250, 210, "CSDL", 28]};
const IGC = {Z:[250, 60, "điều phối", 34], G1:[120, 205, "máy 7", 30], G2:[380, 205, "máy 7", 30]};
const sceneIDFail = () => {
  const clk = V3("chart", {x:[0, 10], y:[0, 10], xl:"", yl:"↑ đồng hồ máy", xt:[], yt:[]});
  const dup = V3("graph", {nodes: IGD, edges:[["G1", "D"], ["G2", "D"]], directed: true});
  const ov = V3("chart", {x:[0, 10], y:[0, 12], xl:"", yl:"↑ ID trong 1 ms", xt:[], yt:[]});
  const wait = V3("seq", {lanes:[["Khách"], ["Bộ sinh"], ["Đồng hồ"]], T:10, X0:96, gap:92});
  const ov2 = V3("chart", {x:[0, 10], y:[0, 12], xl:"mili giây →", yl:"↑ ID trong 1 ms", xt:[[2.5, "ms 1"], [7.5, "ms 2"]], yt:[]});
  const cen = V3("graph", {nodes: IGC, edges:[["Z", "G1"], ["Z", "G2"]], directed: true});
  return mix3({
    idleTitle:"Khi hai ID trùng nhau", tick: 3100,
    idle:"Snowflake chỉ duy nhất nếu ba điều đúng: đồng hồ không chạy lùi, mã máy không trùng, và một máy không sinh quá 4096 ID trong một mili giây.",
    acts:[
      {fail:true, t:"Lỗi 1 · đồng hồ nhảy lùi", view: clk, beats:[
        {ln:{a:[[[0, 1], [5, 6]], "accent", "đồng hồ", false, true]},
         cap:`Dấu thời gian lấy từ đồng hồ thời gian thực của máy.`},
        {ln:{b:[[[5, 4], [10, 9]], "red", "", false, true]}, pt:{j:[5.6, 3.2, "NTP chỉnh lùi", "red"]},
         cap:`Kleppmann: đồng hồ lệch quá xa máy chủ NTP có thể bị đặt lại và <b>nhảy ngược</b> về quá khứ. Sau cú lùi, máy cấp lại những dấu thời gian đã dùng; số thứ tự lại bắt đầu từ 0 nên ID có thể trùng, và ID sau nhỏ hơn ID trước.`}]},
      {fail:true, t:"Lỗi 2 · hai máy cùng một mã", view: dup, beats:[
        {pk:[["G1", "D", "", "accent", 0], ["G2", "D", "", "accent", 0]],
         cap:`Một máy mới được nhân bản từ ảnh của máy cũ, mang theo mã máy 7. Hai máy cùng sinh ID trong cùng mili giây, cùng số thứ tự 0.`},
        {n:{D:{tone:"red"}}, tg:[["D", "trùng khoá", "red", 0]],
         cap:`Hai ID giống hệt. Xu: mã trung tâm và mã máy được chọn lúc khởi động và thường cố định; đổi nhầm là xung đột ID, nên mọi thay đổi phải được duyệt kỹ.`}]},
      {fail:true, t:"Lỗi 3 · quá 4096 ID trong 1 ms", view: ov, beats:[
        {hl:{m:[8.5, "giới hạn 4096", "amber"]}, bar:{a:[5, 8.5, "amber", "", 120]},
         cap:`Một máy nhận đợt yêu cầu dồn dập và đã cấp đủ 4096 ID trong mili giây này.`},
        {bar:{a:[5, 10.5, "red", "ID thứ 4097", 120]},
         cap:`Số thứ tự 12 bit tràn về 0 nếu không được chặn, cho ra ID trùng với ID đầu tiên của mili giây đó. Sách chỉ nêu giới hạn 4096; phần tràn này là suy luận từ bố cục bit.`}]},
      {fix:true, t:"Cách 1 · đồng hồ lùi thì chờ", view: wait, beats:[
        {msg:[[0, 0.6, 1, 1.8, "xin ID", "accent"], [1, 2.2, 2, 3.2, "mấy giờ?", "violet"], [2, 3.6, 1, 4.6, "99", "red"]],
         cap:`Bộ sinh nhớ dấu thời gian lần cuối là 100. Đồng hồ giờ báo 99: đã lùi.`},
        {ev:[[1, 6, "chờ tới 100", "amber", 0]], msg:[[1, 7.6, 0, 8.8, "ID mới", "green"]],
         cap:`Không cấp ID cho tới khi đồng hồ vượt lại mốc cũ; lùi quá xa thì báo lỗi. Cái giá: có lúc phải dừng. Cách chờ này không có trong ba cuốn sách.`}]},
      {fix:true, t:"Cách 2 · hết số thì sang mili giây sau", view: ov2, beats:[
        {bar:{a:[2.5, 10, "green", "4096", 110]}, hl:{m:[10, "", "amber"]},
         cap:`Hết 4096 số trong ms 1 thì yêu cầu kế tiếp chờ sang ms 2, khi số thứ tự về 0.`},
        {bar:{b:[7.5, 2, "green", "tiếp", 110]},
         cap:`Cái giá: yêu cầu đó trễ chưa tới 1 ms. Xu gợi ý chỉnh độ dài các phần: ít bit thứ tự, nhiều bit thời gian cho hệ ít đồng thời nhưng sống lâu.`}]},
      {fix:true, t:"Cách 3 · cấp mã máy từ một nơi", view: cen, beats:[
        {pk:[["Z", "G1", "", "green", 0], ["Z", "G2", "", "green", 0]], n:{G2:{t:"máy 8", tone:"green"}},
         cap:`Khi khởi động, mỗi máy xin mã từ dịch vụ điều phối (ZooKeeper, etcd) thay vì đọc từ tệp cấu hình chép theo ảnh.`},
        {n:{G1:{tone:"green"}},
         cap:`Hai máy chắc chắn khác mã. Cái giá: lúc khởi động phải với tới dịch vụ điều phối; sinh ID sau đó vẫn không cần hỏi ai. Cách này là suy luận, sách chỉ dặn duyệt kỹ mọi thay đổi mã máy.`}]},
    ]});
};

/* =====================================================================
   9.8 KV chia shard với cấu hình thay đổi (MIT 6.5840)
   ===================================================================== */
const SKN = {K:[90, 60, "Khách", 30], C:[330, 55, "điều khiển", 36],
             G1:[110, 205, "G1", 30], G2:[250, 205, "G2", 30], G3:[390, 205, "G3", 30]};
const RFN = {L:[250, 60, "leader", 30], A:[110, 200, "bản 1", 28], B:[250, 205, "bản 2", 28], D:[390, 200, "bản 3", 28]};
const sceneSK = () => {
  const ar = V3("graph", {nodes: SKN, edges:[["K", "C"], ["K", "G1"], ["C", "G1"], ["C", "G2"], ["C", "G3"]], directed: true});
  const cf = V3("grid", {rows:["cấu hình 1", "cấu hình 2"], cols:["s0", "s1", "s2", "s3"], X0:180, cw:80, ch:42, gy:18, Y0:135, size:14});
  const mvq = V3("seq", {lanes:[["G1"], ["Điều khiển"], ["G3"]], T:10, X0:96, gap:92});
  return mix3({
    idleTitle:"Shard đổi chủ khi hệ đang chạy", tick: 3000,
    idle:"Ghép mọi thứ của chương: khoá chia vào các shard, mỗi shard do một nhóm sao chép bằng Raft giữ, và việc gán shard cho nhóm thay đổi khi nhóm vào ra. Đây là bài lab shardkv của MIT 6.5840; ba cuốn sách không có phần này.",
    acts:[
      {t:"Một bộ điều khiển, nhiều nhóm Raft", view: ar, beats:[
        {n:{C:{tone:"violet"}}, tg:[["C", "các cấu hình", "violet", 0]],
         cap:`Bộ điều khiển shard (bản thân là một nhóm Raft) giữ dãy <b>cấu hình</b> đánh số 1, 2, 3, mỗi cấu hình nói shard nào thuộc nhóm nào.`},
        {pk:[["K", "C", "", "accent", 0], ["K", "G1", "", "accent", 1]],
         cap:`Khách hỏi cấu hình mới nhất, tính shard của khoá, rồi gửi tới leader của nhóm giữ shard đó. Đây là cách 3 ở 9.5: khách biết phân vùng.`}]},
      {t:"Cấu hình đổi khi G3 vào", view: cf, beats:[
        {c:{"0,0":["G1"], "0,1":["G1"], "0,2":["G2"], "0,3":["G2"]},
         cap:`Cấu hình 1: hai nhóm, mỗi nhóm hai shard.`},
        {c:{"1,0":["G1"], "1,1":["G3", "violet"], "1,2":["G2"], "1,3":["G3", "violet"]}, cp:1,
         cap:`G3 xin vào. Bộ điều khiển tạo cấu hình 2, chia lại cho đều: s1 từ G1 và s3 từ G2 sang G3. (Muốn dời ít nhất thì một shard là đủ; ở đây dời hai để thấy G3 nhận từ hai nhóm.)`}]},
      {t:"Dời s1 từ G1 sang G3", view: mvq, beats:[
        {msg:[[0, 1.8, 1, 2.8, "có gì mới?", "accent"], [1, 3.2, 0, 4, "cấu hình 2", "violet"]], ev:[[0, 4.2, "thôi giữ s1", "amber", 0]],
         cap:`Các nhóm hỏi bộ điều khiển định kỳ. G1 thấy cấu hình 2 thì ngừng nhận yêu cầu cho s1.`},
        {msg:[[2, 5, 0, 6, "xin s1", "violet"], [0, 6.6, 2, 7.6, "dữ liệu s1", "green"]], ev:[[2, 8.4, "phục vụ s1", "green", 0]],
         cap:`G3 xin dữ liệu s1, kèm theo bảng chống lặp (yêu cầu nào của khách nào đã chạy) để lần gửi lại không bị chạy hai lần. Có đủ rồi G3 mới phục vụ s1.`}]},
    ]});
};

const sceneSKFail = () => {
  const two = V3("seq", {lanes:[["G1"], ["Khách"], ["G3"]], T:10, X0:96, gap:92});
  const skip = V3("grid", {rows:["cấu hình 1", "cấu hình 2", "cấu hình 3"], cols:["s1 thuộc", "G2 tìm ở"], X0:160, cw:130, ch:36, gy:12, Y0:125, size:14});
  const rl = V3("graph", {nodes: RFN, edges:[["L", "A"], ["L", "B"], ["L", "D"]], directed: true});
  const st = V3("grid", {rows:["s1", "s3"], cols:["lúc đầu", "nhận xong s1"], X0:150, cw:140, ch:42, gy:18, Y0:135, size:14});
  const seqc = V3("chart", {x:[0, 10], y:[0, 4], xl:"thời gian →", yl:"↑ cấu hình đang dùng", xt:[], yt:[[1, "1"], [2, "2"], [3, "3"]]});
  return mix3({
    idleTitle:"Hai nhóm cùng nghĩ shard là của mình", tick: 3100,
    idle:"Đổi cấu hình là lúc dễ sai nhất: các bản sao trong một nhóm, và các nhóm với nhau, không đổi cùng một lúc. Toàn bộ mục này lấy từ đề lab shardkv của MIT 6.5840, không từ sách.",
    acts:[
      {fail:true, t:"Lỗi 1 · hai nhóm cùng nhận ghi", view: two, beats:[
        {ev:[[2, 1, "cấu hình 2: có s1", "green", 0]], msg:[[1, 2, 2, 3, "x = 2", "green"]],
         cap:`G3 đã sang cấu hình 2 và nhận ghi x = 2 cho s1.`},
        {msg:[[1, 4.6, 0, 5.6, "x = 1", "accent"]], ev:[[0, 6.4, "vẫn cấu hình 1", "red", 0]],
         cap:`Một khách khác còn cầm cấu hình 1 gửi x = 1 tới G1, mà G1 chưa biết mình đã mất s1 nên nhận.`},
        {ev:[[1, 8.4, "mất x = 1", "red", 0]],
         cap:`Hai nhóm cùng phục vụ s1. Một trong hai lần ghi sẽ không bao giờ được đọc thấy.`}]},
      {fail:true, t:"Lỗi 2 · nhảy cóc cấu hình", view: skip, beats:[
        {c:{"0,0":["G1"], "1,0":["G3"], "2,0":["G2", "violet"]},
         cap:`s1 đi từ G1 sang G3 ở cấu hình 2, rồi sang G2 ở cấu hình 3.`},
        {c:{"2,1":["G1?", "red"]}, cp:1,
         cap:`G2 đang ở cấu hình 1 nhảy thẳng lên 3, so với cấu hình 1 nên tưởng s1 lấy từ G1. Nhưng dữ liệu mới nhất đã ở G3: lấy nhầm bản cũ.`}]},
      {fix:true, t:"Cách 1 · đổi cấu hình qua log Raft", view: rl, beats:[
        {n:{L:{tone:"violet"}}, pk:[["L", "A", "", "violet", 0], ["L", "B", "", "violet", 0], ["L", "D", "", "violet", 0]], tg:[["L", "ghi: cấu hình 2", "violet", 0]],
         cap:`Leader thấy cấu hình mới thì không tự đổi ngay mà ghi <b>“chuyển sang cấu hình 2”</b> vào log Raft như một lệnh thường.`},
        {n:{A:{tone:"green"}, B:{tone:"green"}, D:{tone:"green"}},
         cap:`Mọi bản sao áp dụng lệnh này ở cùng một vị trí trong log, nên cùng ngừng nhận s1 sau đúng những lần ghi đó. Cái giá: mỗi lần đổi tốn một vòng đồng thuận.`}]},
      {fix:true, t:"Cách 2 · nhận đủ shard rồi mới phục vụ", view: st, beats:[
        {c:{"0,0":["đang chờ", "amber"], "1,0":["đang chờ", "amber"]},
         cap:`G3 ở cấu hình 2 nhưng chưa có dữ liệu. Yêu cầu cho s1, s3 bị từ chối để khách thử lại; nhóm cũ cũng từ chối vì đã ở cấu hình 2. Không ai ghi vào s1 lúc này.`},
        {c:{"0,1":["phục vụ", "green"], "1,1":["đang chờ", "amber"]}, cp:1,
         cap:`Nhận xong s1 thì phục vụ s1 ngay, không cần chờ s3. Cái giá: shard đang dời không dùng được trong chốc lát; shard khác không bị ảnh hưởng.`}]},
      {fix:true, t:"Cách 3 · đi từng cấu hình một", view: seqc, beats:[
        {ln:{a:[[[0, 1], [3, 1], [3, 2], [7, 2], [7, 3], [10, 3]], "green", "", false, true]},
         cap:`Một nhóm chỉ lên cấu hình N + 1 sau khi đã gửi và nhận xong mọi shard của cấu hình N.`},
        {pt:{a:[5, 2.4, "dời xong s1", "green"]},
         cap:`Vì vậy ai cũng thấy đủ mọi bước trung gian và biết dữ liệu mới nhất đang ở đâu. Cái giá: nhóm chậm làm cả hệ đổi cấu hình chậm theo.`}]},
    ]});
};
/* =====================================================================
   Ôn tập
   ===================================================================== */
function quizHTML(el){
  const Q = [
    ["Khoá là dấu thời gian, chia theo khoảng, mỗi phân vùng một ngày. Lỗi gì sẽ xảy ra?", ["Không quét được theo khoảng", "Mọi lần ghi dồn vào phân vùng của hôm nay", "Phân vùng bị lệch số bản ghi"], 1, "Đặt tên cảm biến trước dấu thời gian để rải lượt ghi (DDIA tr.224, bản Việt tr.289)."],
    ["Chia theo băm của khoá thì mất điều gì so với chia theo khoảng?", ["Tải đều", "Quét khoảng hiệu quả", "Khả năng thêm máy"], 1, "Khoá liền nhau rơi vào các phân vùng khác nhau; MongoDB chế độ băm phải gửi truy vấn khoảng tới mọi phân vùng (DDIA tr.226)."],
    ["Bốn máy, khoá ở máy băm % 4. Một máy chết, tính lại % 3. Bao nhiêu khoá đổi máy?", ["Chỉ khoá của máy chết", "Phần lớn khoá, kể cả khoá không ở máy chết", "Không khoá nào"], 1, "Đó là bài toán băm lại của Xu; với bộ đệm là bão trượt cache (SDI1 tr.72 đến 74)."],
    ["Trên vòng băm nhất quán, thêm máy s4 giữa k0 và s0. Khoá nào phải dời?", ["Mọi khoá", "Chỉ các khoá nằm giữa máy đứng trước s4 và s4", "Các khoá của s0 và s1"], 1, "Trung bình chỉ K/n khoá dời (DBI tr.292; SDI1 tr.77)."],
    ["Với 100 nút ảo mỗi máy, độ lệch chuẩn tải khoảng 10%. Muốn 5% thì sao?", ["Khoảng 200 nút ảo, đổi lại tốn chỗ lưu siêu dữ liệu", "Bỏ nút ảo", "Dùng mod N"], 0, "SDI1 tr.82."],
    ["Chỉ mục phụ cục bộ (theo tài liệu): đọc theo màu xe tốn gì?", ["Chỉ hỏi một shard", "Hỏi mọi shard rồi gộp, dễ dính độ trễ đuôi", "Không đọc được"], 1, "Scatter/gather (DDIA tr.229, bản Việt tr.302)."],
    ["Chỉ mục toàn cục cập nhật bất đồng bộ. Vừa đăng xe xong tìm không thấy. Cách nào làm cho thấy ngay?", ["Thêm shard", "Cập nhật bản ghi và chỉ mục trong một giao dịch phân tán", "Tăng TTL"], 1, "DynamoDB cập nhật chỉ mục toàn cục trong vài phần giây; CockroachDB, TiDB dùng giao dịch (DDIA tr.231, bản Việt tr.304)."],
    ["Vì sao không dùng băm mod N để gán phân vùng cho nút khi cân bằng lại?", ["Vì N thay đổi thì gần hết khoá đổi nút", "Vì băm chậm", "Vì không đều"], 0, "Dùng số phân vùng cố định nhiều hơn số nút, chỉ dời cả phân vùng (DDIA tr.232, bản Việt tr.291)."],
    ["Một nút quá tải bị coi là chết, hệ tự cân bằng dời tải đi và cả cụm sụp. Kleppmann gợi ý gì?", ["Tắt dò lỗi", "Để người duyệt việc cân bằng lại", "Tăng số phân vùng"], 1, "Lỗi dây chuyền (DDIA tr.236, bản Việt tr.298)."],
    ["Bản đồ phân vùng được cập nhật trước, dữ liệu chép sau. Hậu quả?", ["Không sao", "Đọc ở nút mới không thấy dữ liệu", "Ghi bị lặp"], 1, "Petrov: dời dữ liệu trước khi cập nhật siêu dữ liệu và định tuyến (DBI tr.292)."],
    ["Chord m = 5, nút {1, 4, 9, 11, 14, 18, 20, 21, 28}. Tra k = 26 từ nút 1 đi đường nào?", ["1 → 4 → 9 → … → 28", "1 → 18 → 20 → 21 → 28", "1 → 28"], 1, "Tanenbaum, van Steen Hình 5-4 (DS tr.208)."],
    ["Snowflake: hai máy clone cùng mang mã máy 7. Hậu quả và cách tránh?", ["Không sao vì có dấu thời gian", "Có thể sinh ID trùng; mã máy phải duy nhất, đổi phải duyệt kỹ hoặc cấp từ một nơi", "ID không sắp theo giờ"], 1, "SDI1 tr.115."],
  ];
  let score = 0;
  el.innerHTML = `<div class="qz">${Q.map(([q, o], qi) => `<div class="panel q" data-q="${qi}"><p>${qi+1}. ${q}</p><div class="opts">${o.map((x, i) => `<button data-i="${i}">${String.fromCharCode(65+i)}. ${x}</button>`).join("")}</div><div class="why"></div></div>`).join("")}<div class="score"><b id="sc">0</b> / ${Q.length} câu đúng</div></div>`;
  el.querySelectorAll(".q").forEach(qel => qel.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b || qel.classList.contains("answered")) return;
    const [, , ans, why] = Q[+qel.dataset.q], i = +b.dataset.i;
    qel.classList.add("answered"); qel.querySelectorAll("button")[ans].classList.add("ok"); if (i !== ans) b.classList.add("no"); else score++;
    qel.querySelector(".why").textContent = why; el.querySelector("#sc").textContent = score;
  }));
}

/* =====================================================================
   Nội dung các bước. Nguồn: DDIA = Kleppmann ấn bản 1, Ch.6 Partitioning (bản Việt là ấn bản 2: Ch.7 Sharding);
   DBI = Petrov Ch.13 Database Partitioning; SDI1 = Alex Xu tập 1, Ch.5 Consistent Hashing và Ch.7 Unique ID Generator;
   DS = Tanenbaum & van Steen 2e §5.2.3 Distributed Hash Tables. 9.8 không có trong sách: theo lab shardkv của MIT 6.5840.
   Trang là trang PDF.
   ===================================================================== */
const lab = html => note("lab", `<b>Thực hành.</b> ${html}`);
const failBody = ({sym, cause, fixes, after = ""}) =>
  note("fail", `<b>Biểu hiện.</b> ${sym}`) +
  `<h4 class="sec">Nguyên nhân</h4><p>${cause}</p>` +
  `<h4 class="sec">Cách khắc phục</h4><ol class="fixes">${fixes.map(([nm, how, cost], i) => `<li><b>Cách ${i + 1} · ${nm}.</b> ${how}${cost ? `<span class="cost">Cái giá: ${cost}</span>` : ""}</li>`).join("")}</ol>` + after;
const thin = html => note("deep", `<b>Nguồn mỏng.</b> ${html}`);
const D6 = (p, label, vi) => ["DDIA", p, label, {vi, viLabel:"Ch.7"}];
const D9 = (p, label, vi) => ["DDIA", p, label, {vi, viLabel:"Ch.10"}];
const D8 = (p, label, vi) => ["DDIA", p, label, {vi, viLabel:"Ch.9"}];

const STEPS = [
 { short:"Theo khoá", tag:"9.1 Cơ chế", cls:"", title:"Chia dữ liệu theo khoảng hay theo băm",
   scene: sceneKey,
   body:`<p>Sao chép (Chương 6 đến 8) giữ cùng một dữ liệu trên nhiều máy. Khi dữ liệu hay lượng ghi quá lớn cho một máy, ta phải <b>phân vùng</b> (partition, shard): mỗi bản ghi thuộc đúng một phân vùng, mỗi phân vùng là một cơ sở dữ liệu nhỏ, và mỗi phân vùng vẫn được sao chép như trước. Mục tiêu là chia đều cả dữ liệu lẫn tải. Một phân vùng gánh nhiều hơn hẳn gọi là <b>lệch</b> (skew); tệ nhất là <b>điểm nóng</b>.</p>
     <p><b>Theo khoảng khoá.</b> Mỗi phân vùng giữ một dải khoá liền, như các tập của một bộ bách khoa toàn thư. Ranh giới được chọn theo dữ liệu chứ không cách đều. Trong phân vùng khoá được giữ theo thứ tự, nên quét khoảng rất rẻ. Bigtable, HBase, RethinkDB, MongoDB trước 2.4 dùng cách này.</p>
     <p><b>Theo băm của khoá.</b> Băm khoá rồi chia dải giá trị băm. Hàm băm phải ổn định giữa các tiến trình (MongoDB dùng MD5, Cassandra dùng Murmur3; <code>hashCode()</code> của Java thì không được). Khoá liền nhau bị rải ra nên tải đều, nhưng quét khoảng phải hỏi mọi phân vùng. Cassandra thoả hiệp bằng khoá ghép: phần đầu băm để chọn phân vùng, các cột sau giữ thứ tự trong phân vùng, nên vẫn quét được trong một người dùng.</p>
     <p>Petrov nêu thêm: chọn khoá định tuyến theo mật độ dữ liệu. Mã bưu chính chẳng hạn, vùng đông dân sẽ có nhiều dữ liệu hơn nên nên chẻ nhỏ hơn.</p>`,
   src:[D6(223,"Ch.6 Partitioning of Key-Value Data",287),D6(224,"Ch.6 Partitioning by Key Range",288),D6(225,"Ch.6 Partitioning by Hash of Key",290),D6(226,"Ch.6 khoá ghép của Cassandra",294),["DBI",291,"Ch.13 Database Partitioning"],["DBI",292,"Ch.13 mã bưu chính, băm giảm điểm nóng"]] },

 { short:"Lỗi: điểm nóng", tag:"9.1 Lỗi và cách sửa", cls:"fail", title:"Một phân vùng gánh hết tải",
   scene: sceneKeyFail,
   body: failBody({
     sym:`Một máy CPU 100%, các máy khác gần như nhàn rỗi, dù số bản ghi mỗi phân vùng xấp xỉ nhau.`,
     cause:`Chia đều số bản ghi không có nghĩa là chia đều tải. Với khoá là dấu thời gian và chia theo khoảng, mọi lần ghi đều mang thời gian hiện tại nên dồn vào phân vùng của hôm nay. Với một khoá cực nóng (bài đăng của người nổi tiếng), băm cũng vô ích vì cùng khoá thì cùng giá trị băm.`,
     fixes:[["Thêm tiền tố vào khoá", `đặt tên cảm biến trước dấu thời gian; lượt ghi rải theo cảm biến.`, `truy vấn theo thời gian cho mọi cảm biến phải gửi tới mọi phân vùng.`],
            ["Chẻ khoá nóng", `thêm hai chữ số ngẫu nhiên vào cuối khoá nóng, rải ghi ra 100 khoá.`, `đọc phải gom cả 100 khoá; phải theo dõi khoá nào đang được chẻ, chỉ nên áp cho vài khoá nóng.`],
            ["Máy riêng cho khoá nóng", `Kleppmann (ấn bản 2) nêu thêm: dành hẳn một máy cho khoá nóng nhất, hoặc theo dõi nhiệt và dời tự động.`, `phải biết trước hoặc đo được khoá nào nóng.`]] }),
   src:[D6(224,"Ch.6 dữ liệu cảm biến, tiền tố tên",289),D6(227,"Ch.6 Skewed Workloads, hai chữ số ngẫu nhiên; ấn bản 2 thêm máy riêng cho khoá nóng",296)] },

 { short:"Băm nhất quán", tag:"9.2 Cơ chế", cls:"", title:"Thêm một máy, chỉ dời một phần",
   scene: sceneCH,
   body:`<p>Cách đơn giản nhất để chọn máy là <code>băm(khoá) % N</code>. Chạy tốt khi N cố định. Xu chỉ ra cái hỏng: N đổi (thêm hay bớt một máy) là phần lớn khoá đổi máy, kể cả khoá không liên quan. Với một cụm bộ đệm, đó là cơn bão trượt cache.</p>
     <p><b>Băm nhất quán</b> (Karger và cộng sự): nối không gian băm thành một <b>vòng</b> (Xu dùng SHA-1, 0 tới 2<sup>160</sup> − 1). Máy được băm theo tên hoặc IP lên vòng; khoá được băm lên vòng rồi đi theo chiều kim đồng hồ tới máy đầu tiên gặp. Thêm một máy chỉ lấy các khoá nằm giữa nó và máy đứng trước; bớt một máy chỉ đẩy khoá của nó sang máy kế. Petrov: trung bình chỉ K/n khoá phải dời, với K khoá và n máy; Cassandra và Riak dùng cách này.</p>
     <p>Xu liệt kê nơi dùng: phân vùng của Dynamo và Cassandra, Discord, Akamai, bộ cân bằng tải Maglev.</p>`
     + note("tip", `Kleppmann (ấn bản 1, tr.226) khuyên tránh hẳn chữ "consistent hashing" vì nó dễ nhầm với nhất quán bản sao và vì ranh giới ngẫu nhiên "không chạy tốt lắm cho cơ sở dữ liệu". Ấn bản 2 (bản Việt tr.295) định nghĩa lại băm nhất quán bằng hai tính chất, chia khoá đều và dời ít khoá nhất khi số shard đổi, rồi trình bày nó như một lựa chọn bình thường. Hai ấn bản lệch nhau ở đây; Xu và Petrov đứng về phía dùng nó.`),
   src:[["SDI1",72,"Ch.5 The rehashing problem"],["SDI1",75,"Ch.5 Hash space and hash ring"],["SDI1",77,"Ch.5 Server lookup, add a server"],["SDI1",78,"Ch.5 Remove a server"],["SDI1",85,"Ch.5 Wrap up"],["DBI",292,"Ch.13 Consistent Hashing, K/n"],D6(226,"Ch.6 Consistent Hashing",295)] },

 { short:"Lỗi: vòng lệch", tag:"9.2 Lỗi và cách sửa", cls:"fail", title:"Vòng băm chia không đều",
   scene: sceneCHFail,
   body: failBody({
     sym:`Bớt một máy, máy kế bên đột nhiên gánh gấp đôi. Hoặc ngay từ đầu một máy đã giữ phần lớn khoá.`,
     cause:`Xu nêu hai vấn đề của cách cơ bản. Một: máy vào ra liên tục nên không giữ được các đoạn vòng bằng nhau; một máy rời đi thì cả đoạn của nó dồn sang đúng một láng giềng. Hai: vị trí máy là ngẫu nhiên, nên có thể vài máy đứng sát nhau và một máy nhận cả đoạn vòng lớn.`,
     fixes:[["Nút ảo", `mỗi máy thật có nhiều điểm trên vòng (0a, 0b, 1a…); một máy rời đi thì tải chia cho nhiều máy chứ không một.`, `phải lưu và tra bảng nút ảo; tốn chỗ cho siêu dữ liệu.`],
            ["Tăng số nút ảo", `Xu: 100 nút ảo cho độ lệch chuẩn khoảng 10%, 200 nút ảo khoảng 5%.`, `càng nhiều nút ảo càng tốn bộ nhớ; chỉnh theo nhu cầu.`]],
     after: note("tip", `Muốn biết khoá nào phải dời khi thêm s4: đi ngược chiều kim đồng hồ từ s4 tới máy đứng trước; các khoá trong đoạn đó dời sang s4 (SDI1 tr.82 đến 83). Đó cũng là phần việc khi viết bài thực hành cuối chương.`) }),
   src:[["SDI1",79,"Ch.5 Two issues in the basic approach"],["SDI1",80,"Ch.5 Virtual nodes"],["SDI1",82,"Ch.5 độ lệch chuẩn 10% và 5%"],["SDI1",83,"Ch.5 Find affected keys"],D6(235,"Ch.6 Partitioning proportionally to nodes, 256",295)] },

 { short:"Chỉ mục phụ", tag:"9.3 Cơ chế", cls:"", title:"Tìm theo cột không phải khoá",
   scene: sceneIdx,
   body:`<p>Khoá chính quyết định phân vùng, nhưng người dùng còn muốn tìm "xe màu đỏ". Chỉ mục phụ không khớp gọn với phân vùng. Kleppmann tả hai cách bằng ví dụ trang rao bán xe cũ:</p>
     <ul><li><b>Chỉ mục cục bộ</b> (theo tài liệu): mỗi shard giữ chỉ mục cho riêng xe của nó. Ghi chỉ chạm một shard. Đọc theo màu phải hỏi <b>mọi</b> shard rồi gộp (scatter/gather), nên dính <b>độ trễ đuôi</b>: chờ shard chậm nhất. MongoDB, Riak, Cassandra, Elasticsearch, SolrCloud, VoltDB dùng cách này.</li>
       <li><b>Chỉ mục toàn cục</b> (theo term): chỉ mục được chia riêng theo giá trị, ví dụ màu a tới r ở shard 0, s tới z ở shard 1. Đọc chỉ hỏi một phần; ghi một xe có thể chạm nhiều phần chỉ mục ở các shard khác.</li></ul>
     <p>Bản Việt (ấn bản 2) nêu thêm: tìm theo hai term (đỏ và một hãng) với chỉ mục toàn cục vẫn phải lấy hai danh sách ID qua mạng để giao.</p>`,
   src:[D6(228,"Ch.6 Partitioning Secondary Indexes by Document",301),D6(229,"Ch.6 scatter/gather, tail latency",302),D6(230,"Ch.6 Partitioning Secondary Indexes by Term; ấn bản 2 thêm giao hai danh sách ID",303)] },

 { short:"Lỗi: chỉ mục chậm, cũ", tag:"9.3 Lỗi và cách sửa", cls:"fail", title:"Tìm chậm, hoặc vừa ghi xong tìm không thấy",
   scene: sceneIdxFail,
   body: failBody({
     sym:`Truy vấn theo màu chậm dần khi thêm shard. Hoặc người bán vừa đăng xe xong, tìm theo màu không ra.`,
     cause:`Chỉ mục cục bộ bắt mỗi truy vấn chờ shard chậm nhất; thêm shard không giảm số shard phải hỏi. Chỉ mục toàn cục thường được cập nhật <b>bất đồng bộ</b>: ghi trả lời xong khi chỉ mục ở shard khác chưa kịp đổi (DynamoDB thường trong vài phần giây).`,
     fixes:[["Chọn loại chỉ mục theo tải", `đọc nhiều hơn ghi và danh sách ID không quá dài thì dùng toàn cục; ghi nhiều thì cục bộ.`, `phải biết tải trước; mỗi loại vẫn có điểm yếu.`],
            ["Giao dịch phân tán", `cập nhật bản ghi và các phần chỉ mục nguyên tử (Chương 10). CockroachDB, TiDB, YugabyteDB làm vậy.`, `ghi chậm hơn, thêm vòng mạng; không phải hệ nào cũng có.`],
            ["Truy vấn mang khoá phân vùng", `thiết kế để truy vấn thường gặp đã chứa khoá phân vùng thì chỉ hỏi một shard.`, `chỉ hợp với truy vấn biết trước.`]] }),
   src:[D6(229,"Ch.6 scatter/gather dễ trễ đuôi",302),D6(230,"Ch.6 by term: đọc rẻ, ghi đắt",303),D6(231,"Ch.6 cập nhật chỉ mục toàn cục bất đồng bộ; ấn bản 2 thêm giao dịch phân tán",304)] },

 { short:"Cân bằng lại", tag:"9.4 Cơ chế", cls:"", title:"Dời phân vùng khi thêm máy",
   scene: sceneReb,
   body:`<p>Dữ liệu lớn dần, máy hỏng, máy mới được thêm: phân vùng phải được dời giữa các nút. Yêu cầu: sau đó tải đều; trong lúc dời vẫn đọc ghi được; dời ít nhất có thể. Kleppmann loại ngay <code>băm % N</code> vì N đổi là dời gần hết.</p>
     <ul><li><b>Số phân vùng cố định</b>: tạo nhiều phân vùng hơn số nút ngay từ đầu (ví dụ 1.000 phân vùng cho 10 nút). Thêm nút thì nó "cướp" vài phân vùng của mỗi nút cũ; chỉ dời nguyên phân vùng, khoá không đổi phân vùng. Riak, Elasticsearch, Couchbase, Voldemort. Khó là chọn số ban đầu.</li>
       <li><b>Phân vùng động</b>: phân vùng vượt ngưỡng thì tách đôi (HBase mặc định 10 GB), quá nhỏ thì gộp. Số phân vùng theo lượng dữ liệu.</li>
       <li><b>Tỉ lệ theo số nút</b>: mỗi nút một số phân vùng cố định. Nút mới chẻ ngẫu nhiên vài phân vùng cũ và lấy một nửa. Ấn bản 1 ghi Cassandra mặc định 256 mỗi nút; ấn bản 2 ghi Cassandra 16, ScyllaDB 256.</li></ul>`,
   src:[D6(231,"Ch.6 Rebalancing Partitions",291),D6(232,"Ch.6 How not to do it: hash mod N; fixed number",291),D6(234,"Ch.6 Dynamic partitioning, 10 GB",290),D6(235,"Ch.6 Partitioning proportionally to nodes",295)] },

 { short:"Lỗi: một vùng, dây chuyền", tag:"9.4 Lỗi và cách sửa", cls:"fail", title:"Dời dữ liệu cũng có thể gây sự cố",
   scene: sceneRebFail,
   body: failBody({
     sym:`Cơ sở dữ liệu mới chạy, mọi lượt ghi vào một nút. Hoặc một nút chậm, vài phút sau cả cụm cùng quá tải.`,
     cause:`Phân vùng động bắt đầu từ <b>một</b> phân vùng duy nhất; cho tới lần tách đầu, một nút gánh hết. Cân bằng lại tự động kết hợp với dò lỗi tự động: một nút quá tải trả lời chậm, bị coi là chết, hệ dời tải của nó sang nút khác, làm chính nút đó, các nút khác và mạng thêm tải. Kleppmann gọi đây là <b>lỗi dây chuyền</b>.`,
     fixes:[["Chia trước (pre-splitting)", `tạo sẵn các phân vùng ban đầu cho cơ sở dữ liệu rỗng (HBase, MongoDB cho phép).`, `chia theo khoảng thì phải biết trước phân bố khoá.`],
            ["Có người duyệt", `hệ đề xuất phương án, quản trị viên duyệt rồi mới chạy (Couchbase, Riak, Voldemort).`, `chậm hơn; cần người trực.`]],
     after: note("tip", `Bản Việt (tr.298) kể thêm: tự động cân bằng lại vào đúng lúc tải tăng vọt (Cyber Monday) có thể làm tình hình tệ hơn; nhiều hệ để việc này cho người.`) }),
   src:[D6(234,"Ch.6 pre-splitting",289),D6(235,"Ch.6 Automatic or Manual Rebalancing",297),D6(236,"Ch.6 cascading failure, human in the loop",298)] },

 { short:"Định tuyến", tag:"9.5 Cơ chế", cls:"", title:"Yêu cầu đi tới đúng nút",
   scene: sceneRoute,
   body:`<p>Phân vùng đổi chủ liên tục; khách muốn đọc khoá <code>foo</code> phải biết địa chỉ nào. Đây là một dạng <b>khám phá dịch vụ</b>, khó hơn vì mỗi khoá chỉ một nhóm nút phục vụ được. Ba cách:</p>
     <ol><li>Gửi tới nút bất kỳ; nút đó tự phục vụ hoặc chuyển tiếp.</li>
       <li>Qua một <b>tầng định tuyến</b> biết phân vùng.</li>
       <li>Khách tự biết phân vùng và gọi thẳng.</li></ol>
     <p>Câu hỏi chung: bên quyết định biết thế nào khi bản đồ đổi? Nhiều hệ dùng dịch vụ điều phối riêng như ZooKeeper, etcd (nhờ đồng thuận, Chương 11): nút tự đăng ký, ZooKeeper giữ bản đồ có thẩm quyền, tầng định tuyến đăng ký nhận tin thay đổi. HBase, SolrCloud, Espresso (qua Helix) đi theo hướng này; MongoDB có config server và <code>mongos</code>; Kafka, TiDB, YugabyteDB dùng Raft tích hợp. Cassandra và Riak dùng gossip, gửi vào nút nào cũng được. Địa chỉ IP của nút ít đổi nên DNS là đủ cho phần đó.</p>`,
   src:[D6(236,"Ch.6 Request Routing, ba cách",298),D6(237,"Ch.6 ZooKeeper, Hình 6-8",299),D6(238,"Ch.6 Helix, mongos, gossip, moxi, DNS",300)] },

 { short:"Lỗi: tới nhầm nút", tag:"9.5 Lỗi và cách sửa", cls:"fail", title:"Yêu cầu tới nhầm chỗ khi phân vùng đang dời",
   scene: sceneRouteFail,
   body: failBody({
     sym:`Một lần ghi báo thành công rồi biến mất; hoặc ngay sau khi thêm nút, đọc trả rỗng cho khoá vẫn tồn tại.`,
     cause:`Trong lúc dời có một <b>giai đoạn chuyển giao</b>: nút mới đã tiếp quản nhưng yêu cầu gửi tới nút cũ vẫn đang trên đường, hoặc bên định tuyến vẫn cầm bản đồ cũ. Nếu bản đồ được đổi trước khi dữ liệu tới, mọi yêu cầu chuyển sang một nút chưa có gì. Với gossip, hai phần cụm còn có thể gán cùng một phân vùng cho hai nút.`,
     fixes:[["Một nguồn sự thật, báo khi đổi", `bản đồ chỉ có một bản chuẩn trong ZooKeeper hoặc etcd; bên định tuyến theo dõi và nhận tin ngay.`, `thêm một hệ đồng thuận phải vận hành; tin vẫn tới chậm một nhịp.`],
            ["Yêu cầu mang số cấu hình", `khách gửi kèm số cấu hình; nút thấy không còn giữ shard thì từ chối, khách hỏi bản mới rồi gửi lại.`, `thêm một vòng khi bản đồ đổi.`],
            ["Dời dữ liệu trước, đổi bản đồ sau", `Petrov: phải dời dữ liệu trước khi cập nhật siêu dữ liệu cụm và định tuyến sang đích mới.`, `có lúc hai bản tồn tại; ghi trong lúc chép phải được đưa sang nốt.`]],
     after: thin(`Cách 2 không có trong ba cuốn sách. Nó là cách lab shardkv của MIT 6.5840 làm (mã lỗi <code>ErrWrongGroup</code>), và được làm kỹ hơn ở 9.8. Kleppmann (bản Việt tr.299) chỉ nêu câu hỏi về yêu cầu đang trên đường mà không nói cách xử lý.`) }),
   src:[D6(237,"Ch.6 mọi bên phải đồng ý; ấn bản 2: giai đoạn chuyển giao, yêu cầu đang trên đường",299),D6(238,"Ch.6 gossip của Cassandra, Riak; ấn bản 2: Riak có thể chia đôi não",300),["DBI",292,"Ch.13 dời dữ liệu trước khi cập nhật siêu dữ liệu"]] },

 { short:"Chord", tag:"9.6 Cơ chế", cls:"", title:"Bảng băm phân tán Chord",
   scene: sceneChord,
   body:`<p>Đến đây luôn có một nơi biết cả bản đồ. Bảng băm phân tán (DHT) bỏ nơi đó. Trong <b>Chord</b>, nút và khoá cùng nhận định danh m bit (thực tế 128 hoặc 160). Khoá k thuộc <b>succ(k)</b>: nút có định danh nhỏ nhất ≥ k. Chỉ cần mỗi nút biết nút kế và nút trước là tra được, nhưng mất cỡ N bước.</p>
     <p>Chord cho mỗi nút p một <b>bảng ngón tay</b> tối đa m dòng: dòng i là succ(p + 2<sup>i−1</sup>). Tra khoá k thì chuyển tới dòng xa nhất mà vẫn không vượt k. Hình 5-4 của Tanenbaum: m = 5, các nút {1, 4, 9, 11, 14, 18, 20, 21, 28}; bảng của nút 1 là 4, 4, 9, 9, 18; tra k = 26 đi 1 → 18 → 20 → 21 → 28. Số bước là <b>O(log N)</b>.</p>
     <p>Nút p vào vòng: hỏi một nút bất kỳ tìm succ(p + 1) rồi chen vào. Phần khó là giữ bảng đúng khi nút vào ra.</p>`,
   src:[["DS",207,"§5.2.3 DHT, Chord, succ(k), finger table"],["DS",208,"Hình 5-4, tra k = 26 và k = 12, O(log N)"],["DS",209,"§5.2.3 join"]] },

 { short:"Lỗi: bảng cũ, đi vòng xa", tag:"9.6 Lỗi và cách sửa", cls:"fail", title:"Vòng logic, mạng thật",
   scene: sceneChordFail,
   body: failBody({
     sym:`Tra khoá chậm bất thường dù số bước ít; hoặc sau khi nhiều nút vào ra, có lần tra đi sai hay thất bại.`,
     cause:`Vòng định danh không biết gì về mạng: nút 1 và 20 ở Amsterdam, 18 và 21 ở San Diego thì tra k = 26 vượt đại dương ba lần trong khi một lần là đủ. Bảng ngón tay chỉ đúng nếu được làm mới liên tục khi nút vào ra.`,
     fixes:[["Ổn định định kỳ", `mỗi nút q định kỳ hỏi succ(q + 1) về pred của nó; thấy nút mới chen vào thì sửa dòng 1. Các dòng khác làm mới bằng tra nền. Nút trước chết thì đặt pred là chưa biết.`, `lưu lượng nền liên tục; vài nút vẫn có thể sai tạm thời.`],
            ["Giữ r lựa chọn mỗi dòng (định tuyến gần)", `mỗi dòng nhớ r nút trong dải, chọn nút gần nhất mà vẫn nhỏ hơn khoá; nút hỏng thì còn đường khác.`, `mỗi dòng giữ và làm mới r mục.`],
            ["Gán ID theo mạng, hoặc chọn láng giềng gần", `gán ID để nút gần nhau có ID gần nhau; hoặc dựng bảng từ nút gần nhất (Pastry).`, `gán theo mạng khó với vòng một chiều và làm hỏng theo cụm thành một lỗ ID; chọn láng giềng chỉ có ích khi có nhiều lựa chọn.`]] }),
   src:[["DS",207,"§5.2.3 cách tuyến tính không mở rộng"],["DS",209,"§5.2.3 stabilize, pred(succ(q+1)), Amsterdam và San Diego"],["DS",210,"§5.2.3 ba cách của Castro, r successors, Pastry"]] },

 { short:"Sinh ID", tag:"9.7 Cơ chế", cls:"", title:"ID duy nhất mà không cần hỏi ai",
   scene: sceneID,
   body:`<p>Dữ liệu đã chia shard thì cột tự tăng của một máy không còn dùng được. Yêu cầu Xu đặt ra: ID là số, duy nhất, vừa 64 bit, tăng theo thời gian, hơn 10.000 ID mỗi giây. Các phương án:</p>
     <ul><li><b>Nhiều chủ</b>: mỗi máy tự tăng với bước nhảy k (Kleppmann: máy chẵn, máy lẻ). Không tăng theo giờ giữa các máy.</li>
       <li><b>Khối cấp trước</b>: máy A lấy 1 tới 1.000, máy B lấy 1.001 tới 2.000. Cũng không theo thứ tự.</li>
       <li><b>UUID</b>: 128 bit, tự sinh, ngẫu nhiên nên không cho biết cái nào mới hơn.</li>
       <li><b>Máy phát vé</b> (Flickr): một máy tự tăng cho cả hệ; là điểm chết duy nhất.</li>
       <li><b>Snowflake</b> của Twitter: 1 bit dấu, 41 bit mili giây từ một mốc riêng (đủ khoảng 69 năm), 5 bit trung tâm dữ liệu, 5 bit máy, 12 bit số thứ tự (4096 ID mỗi ms mỗi máy).</li></ul>
     <p>Kleppmann (ấn bản 2) xếp Snowflake cùng nhóm với UUID phiên bản 7, ULID, ObjectID của MongoDB: đặt dấu thời gian ở bit cao. Nhưng thứ tự chỉ gần đúng giữa các máy vì đồng hồ lệch; muốn thứ tự đúng nhân quả cần đồng hồ logic (Lamport, HLC).</p>`,
   src:[["SDI1",111,"Ch.7 yêu cầu"],["SDI1",112,"Ch.7 Multi-master, UUID"],["SDI1",113,"Ch.7 Ticket server"],["SDI1",114,"Ch.7 Twitter snowflake, bố cục 64 bit"],["SDI1",116,"Ch.7 69 năm, 4096 mỗi ms"],D9(366,"Ch.9 Noncausal sequence number generators",464),D9(367,"Ch.9 không nhất quán với nhân quả",465)] },

 { short:"Lỗi: ID trùng", tag:"9.7 Lỗi và cách sửa", cls:"fail", title:"Khi hai ID trùng nhau",
   scene: sceneIDFail,
   body: failBody({
     sym:`Chèn bản ghi lỗi trùng khoá chính, hiếm và không lặp lại được; hoặc ID của bản ghi sau nhỏ hơn bản ghi trước.`,
     cause:`Snowflake duy nhất chỉ khi: đồng hồ không lùi, mã máy không trùng, mỗi máy không vượt 4096 ID mỗi ms. Đồng hồ thời gian thực có thể bị NTP đặt lại và nhảy ngược về quá khứ. Mã máy được chọn lúc khởi động, Xu dặn đổi nhầm là xung đột ID.`,
     fixes:[["Đồng hồ lùi thì chờ", `nhớ dấu thời gian lần cuối; đồng hồ nhỏ hơn thì chờ, lùi quá xa thì báo lỗi. Đồng bộ bằng NTP để giữ độ lệch nhỏ.`, `có lúc ngừng cấp ID.`],
            ["Hết số thì sang ms sau", `đủ 4096 thì yêu cầu kế chờ sang mili giây mới.`, `trễ dưới 1 ms. Xu gợi ý chỉnh độ dài các phần cho hợp tải.`],
            ["Cấp mã máy từ một nơi", `máy xin mã từ ZooKeeper hay etcd lúc khởi động thay vì đọc tệp cấu hình theo ảnh.`, `cần dịch vụ điều phối lúc khởi động.`]],
     after: thin(`Xu chỉ nêu ba điểm bàn thêm: đồng bộ đồng hồ (NTP), chỉnh độ dài các phần, tính sẵn sàng cao; ID trùng khi đổi nhầm mã máy. Cách xử lý đồng hồ lùi, tràn số thứ tự và cấp mã tập trung không có trong ba cuốn sách; chúng là cách làm phổ biến, ghi ở đây như suy luận từ bố cục bit.`) }),
   src:[["SDI1",115,"Ch.7 mã máy cố định, đổi nhầm gây xung đột"],["SDI1",116,"Ch.7 4096 mỗi ms"],["SDI1",117,"Ch.7 Wrap up: đồng bộ đồng hồ, chỉnh độ dài, sẵn sàng"],D8(310,"Ch.8 đồng hồ nhảy ngược khi NTP đặt lại",400)] },

 { short:"KV chia shard", tag:"9.8 Cơ chế", cls:"", title:"Shard đổi chủ khi hệ đang chạy",
   scene: sceneSK,
   body:`<p>Ghép mọi thứ của chương thành một hệ: khoá chia vào các shard, mỗi shard do một <b>nhóm</b> sao chép bằng Raft giữ, một <b>bộ điều khiển shard</b> (cũng là một nhóm Raft) giữ dãy cấu hình đánh số. Mỗi cấu hình nói shard nào thuộc nhóm nào. Nhóm vào ra thì bộ điều khiển tạo cấu hình mới, chia lại cho đều mà dời ít shard nhất.</p>
     <p>Khách hỏi cấu hình mới nhất, tính shard của khoá, gửi tới nhóm giữ shard (cách 3 ở 9.5). Các nhóm hỏi bộ điều khiển định kỳ; thấy mình mất shard thì ngừng phục vụ nó, thấy mình được shard thì xin dữ liệu từ nhóm cũ, kèm bảng chống lặp để một yêu cầu gửi lại không chạy hai lần.</p>`
     + thin(`Ba cuốn sách không có phần này. Nội dung theo đề lab shardkv của MIT 6.5840 (trước là 6.824 Lab 4); đề các năm gần đây thay đổi chi tiết, như việc dời shard do ai điều khiển. Kleppmann (bản Việt tr.299) nêu đúng các câu hỏi mà bài lab buộc phải trả lời: ai quyết định gán shard, bên định tuyến biết thế nào, và xử lý yêu cầu trong lúc chuyển giao ra sao.`),
   src:[D6(236,"Ch.6 Request Routing; ấn bản 2 thêm ba câu hỏi về gán shard và chuyển giao",299),D6(237,"Ch.6 ZooKeeper giữ bản đồ",299)] },

 { short:"Lỗi: đổi cấu hình", tag:"9.8 Lỗi và cách sửa", cls:"fail", title:"Hai nhóm cùng nghĩ shard là của mình",
   scene: sceneSKFail,
   body: failBody({
     sym:`Một lần ghi đã báo OK nhưng không bao giờ đọc thấy; hoặc sau vài lần thêm bớt nhóm, một shard quay về dữ liệu cũ.`,
     cause:`Các bản sao trong một nhóm, và các nhóm với nhau, không đổi cấu hình cùng lúc. Nhóm cũ chưa biết mình mất shard vẫn nhận ghi trong khi nhóm mới đã phục vụ. Một nhóm nhảy cóc từ cấu hình 1 lên 3 sẽ tìm shard ở nhầm chủ cũ.`,
     fixes:[["Đổi cấu hình qua log Raft", `leader ghi "chuyển sang cấu hình N" vào log như một lệnh; mọi bản áp dụng ở cùng một vị trí nên cùng ngừng nhận shard sau đúng những lần ghi đó.`, `mỗi lần đổi tốn một vòng đồng thuận.`],
            ["Nhận đủ shard rồi mới phục vụ", `shard đang chờ dữ liệu thì từ chối yêu cầu (khách thử lại); nhóm cũ cũng từ chối vì đã ở cấu hình mới.`, `shard đang dời tạm không dùng được.`],
            ["Đi từng cấu hình một", `chỉ lên N + 1 khi đã gửi và nhận xong mọi shard của N.`, `nhóm chậm làm cả hệ chậm theo.`]],
     after: thin(`Cả mục lấy từ đề lab shardkv của MIT 6.5840, không từ sách.`) }),
   src:[D6(237,"Ch.6 ZooKeeper; ấn bản 2: chuyển giao, đồng thuận chống chia đôi não",300)] },

 { short:"Tự kiểm tra", tag:"Ôn tập", cls:"", title:"Tự kiểm tra Chương 9",
   html: quizHTML,
   body:`<p>Mười hai câu chốt lại chương, mỗi câu gắn với một lỗi đã gặp. Chọn đáp án để xem giải thích và chỗ đọc trong sách.</p>`
     + lab(`Viết vòng băm nhất quán khoảng 60 dòng (Go hoặc Python), có nút ảo. Rải 100.000 khoá lên 10 máy, đếm số khoá mỗi máy với 1, 100, 200 nút ảo và tính độ lệch chuẩn; rồi thêm một máy và đếm số khoá phải dời, so với <code>băm % N</code>.`)
     + lab(`Dựng MongoDB sharded bằng Docker (config server, hai shard, một <code>mongos</code>). Bật sharding theo băm cho một collection, chèn dữ liệu, xem <code>sh.status()</code>; thêm shard thứ ba và theo dõi chunk được dời. Chạy một truy vấn khoảng và xem <code>explain()</code> gửi tới bao nhiêu shard.`)
     + lab(`Viết bộ sinh ID kiểu Snowflake, chạy 8 luồng sinh một triệu ID và kiểm tra không trùng. Thử đặt đồng hồ lùi (giả lập bằng hàm lấy giờ) để thấy cách chờ hoạt động.`)
     + note("tip", `<b>Chương sau.</b> Chương 10 nói về giao dịch: ACID, các mức cô lập, và giao dịch chạm nhiều shard (hai pha).`),
   src:[D6(223,"Ch.6 Partitioning",282),["DBI",291,"Ch.13 Database Partitioning"],["SDI1",71,"Ch.5 Design Consistent Hashing"],["DS",207,"§5.2.3 Distributed Hash Tables"],["SDI1",110,"Ch.7 Design a Unique ID Generator"]] },
];
const LEARN = [["Phân vùng theo khoá", 1], ["Băm nhất quán", 3], ["Chỉ mục phụ", 5], ["Cân bằng lại", 7], ["Định tuyến", 9], ["Chord", 11], ["Sinh ID", 13], ["KV chia shard", 15]];
