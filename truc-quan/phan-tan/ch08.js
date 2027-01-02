/* =====================================================================
   Chương 8 · Nhất quán cuối cùng, chống entropy và CRDT
   8.1 Sửa khi đọc và đọc băm
   ===================================================================== */
const sceneRR = () => {
  const dr = V3("seq", {lanes:[["R1"], ["Đ.phối"], ["R2"]], T:10, X0:86, gap:92});
  const by = V3("chart", {x:[0, 4], y:[0, 10], xl:"", yl:"↑ dữ liệu truyền qua mạng", xt:[], yt:[]});
  const bk = V3("grid", {rows:["chặn", "không chặn"], cols:["khách chờ", "đọc đơn điệu"], X0:150, cw:135, ch:40, gy:16, Y0:130, size:14});
  return mix3({
    idleTitle:"Sửa bản lệch ngay lúc đọc", tick: 3000,
    idle:"Chương 6 đã gặp sửa khi đọc như một cách vá. Ở đây xem kỹ: điều phối đọc thế nào cho rẻ, biết bản nào cũ ra sao, và sửa xong mới trả lời hay trả lời trước.",
    acts:[
      {t:"Đọc đủ một bản, hỏi băm bản kia", view: dr, beats:[
        {msg:[[1, 0.3, 0, 1.3, "đọc đủ", "accent"], [1, 0.3, 2, 1.3, "hỏi băm", "violet"]],
         cap:`Petrov: điều phối không cần đọc đầy đủ ở mọi bản. Nó đọc đủ ở <b>một</b> bản (R1), các bản còn lại chỉ phải trả <b>băm</b> của dữ liệu, gọi là <b>đọc digest</b>.`},
        {msg:[[0, 2.2, 1, 3.2, "v7", "accent"], [2, 2.2, 1, 3.2, "#a1", "violet"]], ev:[[1, 3.6, "băm khác", "red", 1, false]],
         cap:`Điều phối tự băm v7 rồi so với băm R2 gửi về. Khác nhau. Nhưng băm không cho biết <b>bản nào mới hơn</b>.`},
        {msg:[[1, 4.4, 2, 5.4, "đọc đủ", "amber"], [2, 6.4, 1, 7.4, "v6", "amber"]],
         cap:`Nên điều phối phải đọc đầy đủ ở bản có băm khác, so phiên bản: R2 đang giữ v6.`},
        {msg:[[1, 8, 2, 9, "ghi v7", "green"]], ev:[[2, 9.4, "đã sửa", "green", 1, false]],
         cap:`Điều phối ghi v7 ngược vào R2. Đó là <b>sửa khi đọc</b> (read repair), cách Dynamo đặt ra. Với N = 3, bản thứ ba cũng được hỏi băm như R2.`}]},
      {t:"Đọc băm tiết kiệm bao nhiêu", view: by, beats:[
        {bar:{a:[1, 9, "accent", "đọc đủ ×3", 70]},
         cap:`Đọc đầy đủ ở cả ba bản thì giá trị đi qua mạng ba lần.`},
        {bar:{b:[3, 3.6, "green", "1 đủ, 2 băm", 70]},
         cap:`Một lần đọc đủ và hai băm nhỏ. Petrov: băm này không cần chống giả mạo nên chọn hàm nhanh (sách nêu MD5); va chạm hiếm, và cơ chế chống entropy khác sẽ bắt lại.`},
        {bar:{b:[3, 6.6, "amber", "khi băm lệch", 70]},
         cap:`Khi băm lệch thì phải đọc đủ thêm, chi phí tăng lại. Cách này rẻ vì giả định các bản <b>thường</b> đã khớp nhau.`}]},
      {t:"Sửa xong mới trả, hay trả trước", view: bk, beats:[
        {c:{"0,0":["có", "amber"], "0,1":["giữ", "green"]},
         cap:`<b>Sửa chặn</b>: khách chờ tới khi bản lệch xác nhận đã sửa. Petrov: với đọc quorum, cách này giữ được <b>đọc đơn điệu</b>, vì lần đọc sau gặp ít nhất một bản đã sửa.`},
        {c:{"1,0":["không", "green"], "1,1":["mất", "red"]}, cp:1,
         cap:`<b>Sửa không chặn</b>: trả kết quả trước, sửa sau như một việc nền. Nhanh hơn, nhưng lần đọc sau có thể gặp đúng bản chưa kịp sửa.`}]},
    ]});
};

const HHN = {A:[70, 160, "A", 28, "điều phối"], B:[250, 70, "B", 28], C:[430, 160, "C", 28], D:[170, 250, "D", 28], E:[340, 250, "E", 28]};
const HHE = [["A", "B"], ["B", "C"], ["C", "E"], ["E", "D"], ["D", "A"]];
const AEN = {R1:[90, 90, "R1", 30], R2:[410, 90, "R2", 30], R3:[250, 250, "R3", 30]};
const sceneRRFail = () => {
  const cold = V3("chart", {x:[0, 10], y:[0, 3], xl:"thời gian →", yl:"↑ số bản còn cũ", xt:[[5, "5"], [10, "10"]], yt:[[1, "1"], [2, "2"]]});
  const sl = V3("seq", {lanes:[["Khách"], ["Đ.phối"], ["R3", "chậm"]], T:10, X0:86, gap:92});
  const hh = V3("graph", {nodes: HHN, edges: HHE, directed: false});
  const ae = V3("graph", {nodes: AEN, edges:[["R1", "R2"], ["R2", "R3"], ["R1", "R3"]], directed: false});
  return mix3({
    idleTitle:"Khoá ít đọc thì không ai sửa", tick: 3100,
    idle:"Sửa khi đọc chỉ sửa đúng khoá vừa được đọc. Khoá không ai đọc thì lệch mãi, và sửa chặn kéo độ trễ của khách theo bản chậm nhất.",
    acts:[
      {fail:true, t:"Lỗi 1 · khoá lạnh lệch mãi", view: cold, beats:[
        {ln:{h:[[[0, 2], [1, 1], [2, 0], [10, 0]], "green", "nóng", false, true], c:[[[0, 2], [10, 2]], "red", "lạnh", false, true]},
         cap:`Hai khoá cùng lỡ một lần ghi ở hai bản. Khoá nóng được đọc liên tục nên vài lần đọc là sửa xong. Khoá lạnh không ai đọc, hai bản cứ cũ.`},
        {vl:{d:[6, "bản mới chết", "red"]},
         cap:`Kleppmann: không có tiến trình chống entropy thì giá trị ít đọc có thể chỉ nằm trên một bản. Bản đó chết là giá trị mất, dù hệ thống hứa N = 3.`}]},
      {fail:true, t:"Lỗi 2 · sửa chặn chờ bản chậm", view: sl, beats:[
        {msg:[[0, 0.3, 1, 1.1, "đọc", "accent"], [1, 1.6, 2, 2.6, "sửa", "amber"]],
         cap:`Điều phối thấy R3 lệch và sửa theo kiểu chặn.`},
        {span:[[0, 1.2, 8.6, "", "red"]], ev:[[2, 7.4, "xong", "amber", 0, false]], msg:[[2, 7.6, 1, 8.3, "", "amber"], [1, 8.6, 0, 9.4, "v7", "accent"]],
         cap:`R3 đang quá tải nên mãi mới xác nhận. Khách chờ suốt khoảng tô đỏ. Petrov: sửa chặn đổi tính sẵn sàng lấy đọc đơn điệu.`}]},
      {fix:true, t:"Cách 1 · giữ hộ khi ghi (hint)", view: hh, beats:[
        {n:{B:{tone:"red", sub:"chết"}}, pk:[["A", "D", "", "accent", 0]], tg:[["D", "giữ hộ B", "amber", 1]],
         cap:`Sửa từ phía ghi: ghi cho B mà B không trả lời thì D giữ bản ghi kèm một <b>gợi ý</b> "của B" (hinted handoff).`},
        {n:{B:{tone:"green", sub:"đã về"}}, pk:[["D", "B", "", "green", 0]],
         cap:`B sống lại thì D gửi bù rồi xoá gợi ý. Kleppmann: cách này đưa bản sao về đúng cả với khoá không bao giờ được đọc. Cái giá: gợi ý không đếm vào quorum đọc, và mất nếu D cũng chết.`}]},
      {fix:true, t:"Cách 2 · chống entropy chạy nền", view: ae, beats:[
        {pk:[["R1", "R2", "", "violet", 0], ["R2", "R3", "", "violet", 1]], tg:[["R1", "so cây băm", "violet", 1]],
         cap:`Một tiến trình nền lần lượt cho từng cặp bản so dữ liệu và chép phần thiếu, kể cả khoá không ai đọc. Cây Merkle (8.2) làm việc so này rẻ.`},
        {n:{R3:{tone:"green"}}, pk:[["R1", "R3", "", "green", 0]],
         cap:`Cái giá: chép không theo thứ tự nào và có thể chậm khá lâu; tốn đọc đĩa và băng thông. Voldemort lúc đó không có tiến trình này.`}]},
      {fix:true, t:"Cách 3 · sửa không chặn", view: sl, beats:[
        {msg:[[0, 0.3, 1, 1.1, "đọc", "accent"], [1, 2.2, 0, 3.0, "v7", "accent"]],
         cap:`Trả v7 cho khách ngay khi đủ quorum.`},
        {msg:[[1, 3.6, 2, 4.6, "sửa", "amber"]], ev:[[2, 7.4, "đã sửa", "green", 0, false]],
         cap:`Việc sửa R3 chạy sau. Khách không còn chờ bản chậm. Cái giá: lần đọc ngay sau đó có thể vẫn gặp R3 cũ, mất đọc đơn điệu.`}]},
    ]});
};

/* =====================================================================
   8.2 Cây Merkle
   ===================================================================== */
const MKN = {R:[250, 50, "gốc", 28], H1:[140, 128, "H1", 26], H2:[360, 128, "H2", 26],
             L1:[60, 210, "1–3", 26], L2:[195, 210, "4–6", 26], L3:[305, 210, "7–9", 26], L4:[440, 210, "10–12", 28]};
const MKE = [["R", "H1"], ["R", "H2"], ["H1", "L1"], ["H1", "L2"], ["H2", "L3"], ["H2", "L4"]];
const sceneMerkle = () => {
  const bd = V3("graph", {nodes: MKN, edges: MKE, directed: false});
  const cp = V3("graph", {nodes: MKN, edges: MKE, directed: false});
  const tr = V3("chart", {x:[0, 10], y:[0, 10], xl:"số bucket →", yl:"↑ chi phí", xt:[[1, "ít"], [9, "nhiều"]], yt:[]});
  return mix3({
    idleTitle:"So hai bản bằng cây băm", tick: 3000,
    idle:"Chống entropy phải tìm khoá lệch giữa hai bản mà không gửi cả bảng qua mạng. Cây Merkle tóm cả bảng thành một cây băm: so từ gốc xuống là ra đúng vùng lệch.",
    acts:[
      {t:"Dựng cây từ dưới lên", view: bd, beats:[
        {n:{L1:{tone:"accent", t:"#3f"}, L2:{tone:"accent", t:"#91"}, L3:{tone:"accent", t:"#c2"}, L4:{tone:"accent", t:"#07"}},
         cap:`Alex Xu: chia không gian khoá 1 đến 12 thành 4 <b>bucket</b>, băm từng khoá, rồi băm cả bucket thành một nút lá.`},
        {n:{H1:{tone:"accent", t:"#5d"}, H2:{tone:"accent", t:"#e8"}}, e:{"H1-L1":{tone:"accent"}, "H1-L2":{tone:"accent"}, "H2-L3":{tone:"accent"}, "H2-L4":{tone:"accent"}},
         cap:`Mỗi nút trên là băm của các con. H1 tóm khoá 1 đến 6, H2 tóm khoá 7 đến 12.`},
        {n:{R:{tone:"accent", t:"#b4"}}, e:{"R-H1":{tone:"accent"}, "R-H2":{tone:"accent"}},
         cap:`Gốc tóm cả bảng. Hai bản có gốc giống nhau thì gần như chắc chắn dữ liệu giống nhau.`}]},
      {t:"So từ gốc xuống", view: cp, beats:[
        {n:{R:{tone:"red"}}, tg:[["R", "gốc khác", "red", 1, 0]],
         cap:`R1 và R3 trao băm gốc. Khác nhau: có chỗ lệch, nhưng chưa biết ở đâu.`},
        {n:{H1:{tone:"green"}, H2:{tone:"red"}}, e:{"R-H2":{tone:"red"}},
         cap:`Đi xuống một tầng. Nhánh trái khớp nên bỏ qua cả nửa bảng. Nhánh phải khác.`},
        {n:{L3:{tone:"green"}, L4:{tone:"red"}}, e:{"H2-L4":{tone:"red"}}, tg:[["L4", "chỉ chép đây", "red", 1]],
         cap:`Tới lá: chỉ bucket khoá 10 đến 12 lệch. Hai bản chỉ chép bucket đó. Dữ liệu phải chép tỉ lệ với chỗ khác nhau, không với kích thước bảng.`}]},
      {t:"Bucket to hay nhỏ", view: tr, beats:[
        {ln:{s:[[[0.5, 0.6], [3, 1.4], [6, 3.4], [9.5, 9]], "accent", "cỡ cây", false, true]},
         cap:`Nhiều bucket thì cây to: nhiều băm phải giữ, tính lại và gửi khi so.`},
        {ln:{w:[[[0.5, 9], [3, 4], [6, 1.6], [9.5, 0.5]], "amber", "chép thừa", false, true]},
         cap:`Ít bucket thì mỗi bucket to: một khoá lệch kéo theo chép cả bucket. Petrov gọi đây là đánh đổi giữa kích thước cây và độ chính xác.`},
        {pt:{p:[4.6, 2.5, "1000 khoá/bucket", "green", 24]},
         cap:`Alex Xu đưa một cấu hình: một triệu bucket cho một tỉ khoá, mỗi bucket chừng 1000 khoá. Ngoài ra, sửa một khoá phải tính lại cả đường từ lá lên gốc.`}]},
    ]});
};

const sceneMerkleFail = () => {
  const dl = V3("seq", {lanes:[["Khách"], ["R1"], ["R2"]], T:10, X0:86, gap:92});
  const cs = V3("chart", {x:[0, 10], y:[0, 10], xl:"", yl:"↑ khoá phải chép khi 1 khoá lệch", xt:[], yt:[]});
  const dc = V3("chart", {x:[0, 10], y:[0, 10], xl:"thời gian →", yl:"↑ số chứng tử đang giữ", xt:[[5, "5"], [10, "10"]], yt:[]});
  const bz = V3("grid", {rows:["số bucket", "khoá/bucket", "chép thừa"], cols:["thô", "vừa", "mịn"], X0:190, cw:94, ch:38, gy:14, Y0:130, size:13});
  return mix3({
    idleTitle:"Khoá đã xoá sống lại", tick: 3100,
    idle:"Chống entropy chép cái gì thiếu. Một khoá bị xoá hẳn trông y như một khoá bị thiếu, nên nó được chép về lại. Và cây quá thô thì một khoá lệch kéo theo chép cả đống.",
    acts:[
      {fail:true, t:"Lỗi 1 · xoá rồi sống lại", view: dl, beats:[
        {span:[[2, 0, 4.2, "", "red"]], msg:[[0, 0.4, 1, 1.4, "xoá x", "accent"]], ev:[[1, 2.2, "bỏ hẳn x", "dark", 0, false], [2, 2.2, "đang tắt", "red", 0]],
         cap:`R2 đang tắt. Khách xoá x ở R1, và R1 bỏ hẳn x khỏi đĩa.`},
        {ev:[[2, 5, "vẫn có x", "amber", 0]], msg:[[1, 5.6, 2, 6.6, "so cây", "violet"]],
         cap:`R2 về. Chống entropy so hai cây: R2 có x, R1 không có gì. Với nó, R1 đang <b>thiếu</b> x.`},
        {msg:[[2, 7.4, 1, 8.4, "", "red"]], ev:[[1, 8.8, "x sống lại", "red", 1, false]],
         cap:`x được chép về R1. Tanenbaum: xoá một mục là xoá luôn mọi thông tin về nó, nên bản cũ tới sau bị hiểu là dữ liệu mới.`}]},
      {fail:true, t:"Lỗi 2 · bucket quá to", view: cs, beats:[
        {bar:{a:[2.5, 1, "green", "bucket 10 khoá", 80]},
         cap:`Một khoá lệch trong bucket 10 khoá: chép 10 khoá.`},
        {bar:{b:[7.5, 9, "red", "bucket 1 triệu", 80]},
         cap:`Cùng một khoá lệch trong bucket một triệu khoá: chép cả triệu. Lệch rải rác khắp bảng thì gần như chép lại toàn bộ.`}]},
      {fix:true, t:"Cách 1 · ghi việc xoá thành bia mộ", view: dl, beats:[
        {span:[[2, 0, 4.2, "", "red"]], msg:[[0, 0.4, 1, 1.4, "xoá x", "accent"]], ev:[[1, 2.2, "x: bia mộ v9", "dark", 0, false]],
         cap:`Không bỏ hẳn x. R1 ghi một <b>bia mộ</b> (tombstone) có phiên bản, như mọi lần ghi khác. Tanenbaum gọi là <b>giấy chứng tử</b>.`},
        {msg:[[1, 5.6, 2, 6.6, "bia mộ", "violet"]], ev:[[2, 7.4, "v9 > v5: xoá x", "green", 1, false]],
         cap:`Chống entropy so phiên bản: bia mộ v9 mới hơn x v5 trên R2, nên R2 xoá x. Cái giá: bia mộ chiếm chỗ, phải có lúc dọn.`}]},
      {fix:true, t:"Cách 2 · dọn bia mộ sau hạn lan", view: dc, beats:[
        {ln:{t:[[[0, 0], [3, 6], [6, 8], [6.1, 1], [10, 2]], "accent", "", false, true]}, vl:{g:[6, "hạn lan", "dark"]},
         cap:`Mỗi chứng tử có dấu thời gian. Nếu ghi lan tới mọi nút trong một hạn biết trước thì sau hạn đó xoá được chứng tử.`},
        {pt:{r:[8, 4, "nút về muộn", "red", 24]},
         cap:`Nút tắt lâu hơn hạn đó về với x cũ: chứng tử đã bị dọn, x lại sống.`},
        {pt:{d:[8.8, 7.2, "chứng tử ngủ", "green"]},
         cap:`Tanenbaum: vài nút giữ <b>chứng tử ngủ</b> không bao giờ xoá. Gặp x cũ là phát tán lại chứng tử. Cái giá: vài nút giữ lịch sử xoá mãi.`}]},
      {fix:true, t:"Cách 3 · chọn cỡ bucket", view: bz, beats:[
        {c:{"0,0":["10³"], "1,0":["10⁶"], "2,0":["nhiều", "red"]},
         cap:`Một tỉ khoá. Thô: một nghìn bucket, mỗi bucket một triệu khoá. Cây nhỏ nhưng chép thừa rất nhiều.`},
        {c:{"0,2":["10⁹"], "1,2":["1"], "2,2":["không", "green"]}, cp:1,
         cap:`Mịn: mỗi khoá một bucket. Không chép thừa nhưng cây lớn như chính bảng.`},
        {c:{"0,1":["10⁶"], "1,1":["10³"], "2,1":["ít", "green"]}, cp:1,
         cap:`Alex Xu chọn ở giữa: một triệu bucket, 1000 khoá mỗi bucket. Cái giá: vẫn chép thừa đôi chút; chọn lại cỡ thì phải dựng lại cây.`}]},
    ]});
};

/* =====================================================================
   8.3 Vector phiên bản dạng bitmap
   ===================================================================== */
const sceneBVV = () => {
  const cols8 = ["", "", "", "", "", "", "", ""];
  const tb = V3("grid", {rows:["P3", "P1", "P2"], cols: cols8, X0:62, cw:42, gx:6, ch:38, gy:16, Y0:120, size:14});
  const cf = V3("grid", {rows:["P3", "P1", "P2"], cols:["liền tới", "bitmap"], X0:90, cw:150, ch:40, gy:16, Y0:120, size:15});
  const ex = V3("seq", {lanes:[["P1"], ["P2"]], T:10, X0:80, gap:130, Y0:100});
  const no = "–";
  return mix3({
    idleTitle:"Biết chính xác bản kia thiếu gì", tick: 3000,
    idle:"Cây Merkle chỉ ra vùng khoá lệch. Vector phiên bản dạng bitmap (Gonçalves và cộng sự, qua Petrov) đi xa hơn: mỗi nút biết chính xác từng lần ghi nào mình đã thấy và bản kia còn thiếu lần ghi nào.",
    acts:[
      {t:"P2 ghi lại các lần ghi đã thấy", view: tb, beats:[
        {c:{"2,0":["1"], "2,1":["2"], "2,2":["3"], "2,3":["4"], "2,4":["5"], "2,5":["6"]},
         cap:`Mỗi lần ghi là một <b>chấm</b> (i, n): lần ghi thứ i do nút n điều phối. Mỗi ô ghi số thứ tự i của lần ghi đã thấy. Hàng P2 là các lần ghi P2 tự điều phối: liền một mạch, không có lỗ.`},
        {c:{"1,0":["1"], "1,1":["2"], "1,2":["3"], "1,3":[no, "red"], "1,4":["5"], "1,5":["6"], "1,6":[no, "red"], "1,7":["8"]}, cp:1,
         cap:`Hàng P1 là các lần ghi của P1 mà P2 đã nhận qua nhân bản. Có <b>lỗ</b> ở 4 và 7: hai lần ghi đó chưa tới P2.`},
        {c:{"0,0":["1"], "0,1":["2"], "0,2":[no, "red"], "0,3":["4"]}, cp:1,
         cap:`Hàng P3 thiếu lần ghi thứ 3. Bảng này là đồng hồ logic của P2: mỗi lần P2 ghi hay nhận một bản sao thì cập nhật.`}]},
      {t:"Nén thành (liền tới, bitmap)", view: cf, beats:[
        {c:{"2,0":["6"], "2,1":["–"]},
         cap:`Khi gửi đi, P2 nén mỗi hàng thành một cặp: số lần ghi liền nhau đã thấy, và một bitmap cho các lần ghi lẻ sau đó. Hàng P2 liền tới 6, không cần bitmap.`},
        {c:{"1,0":["3"], "1,1":["01101"]}, cp:1,
         cap:`Hàng P1: liền tới 3, sau đó bitmap 01101 cho các vị trí 4 đến 8, tức đã thấy 5, 6 và 8. Petrov viết là (3, 01101₂).`},
        {c:{"0,0":["2"], "0,1":["01"]}, cp:1,
         cap:`Hàng P3: liền tới 2, rồi 01 cho vị trí 3 và 4: thiếu 3, có 4. Dữ liệu của từng chấm nằm trong một <b>bộ chứa nhân quả có chấm</b> (DCC) theo từng khoá.`}]},
      {t:"Trao đồng hồ, chép đúng chấm thiếu", view: ex, beats:[
        {msg:[[1, 0.4, 0, 1.6, "P1: (3, 01101)", "violet"]],
         cap:`Khi chống entropy, P2 gửi đồng hồ nén của mình cho P1.`},
        {ev:[[0, 2.4, "P2 thiếu 4, 7", "red", 0]], msg:[[0, 3.6, 1, 5, "chấm 4, 7", "accent"]],
         cap:`P1 so với log của mình: P2 thiếu đúng hai chấm (4, P1) và (7, P1). P1 chỉ gửi hai lần ghi đó.`},
        {ev:[[1, 6, "P1: liền tới 8", "green", 0, false]], vl:[[8.2, "cắt log tới 8", "green"]],
         cap:`Hàng P1 của P2 giờ liền tới 8. Khi mọi nút đều liền tới một chỉ số i thì có thể <b>cắt</b> log tới i. Ưu điểm: biết đúng chấm nào thiếu, và giữ được quan hệ nhân quả giữa các lần ghi.`}]},
    ]});
};

const BVN = {P1:[90, 90, "P1", 30], P2:[410, 90, "P2", 30], P3:[250, 250, "P3", 30]};
const sceneBVVFail = () => {
  const lg = V3("chart", {x:[0, 10], y:[0, 10], xl:"thời gian →", yl:"↑ log phải giữ", xt:[[5, "5"], [10, "10"]], yt:[]});
  const vs = V3("chart", {x:[0, 10], y:[0, 10], xl:"số khách →", yl:"↑ độ dài vector", xt:[[5, "50"], [10, "100"]], yt:[]});
  const mk = V3("graph", {nodes: BVN, edges:[["P1", "P2"], ["P2", "P3"], ["P1", "P3"]], directed: false});
  const pr = V3("grid", {rows:["s0", "s1"], cols:["X", "Y"], X0:150, cw:120, ch:40, gy:16, Y0:130, size:15});
  return mix3({
    idleTitle:"Log không cắt được, vector phình", tick: 3100,
    idle:"Biết chính xác từng lần ghi thì phải giữ log cho tới khi mọi nút đã thấy. Một nút tắt lâu là log của cả cụm phình theo. Vector phiên bản cũng phình nếu đếm theo khách.",
    acts:[
      {fail:true, t:"Lỗi 1 · nút tắt lâu, log phình", view: lg, beats:[
        {ln:{a:[[[0, 1], [1, 3], [1.1, 1], [2, 3], [2.1, 1], [3, 3], [3.1, 1]], "green", "", false, true]},
         cap:`Bình thường log được cắt đều đặn, vì mọi nút sớm liền tới cùng một chỉ số.`},
        {ln:{b:[[[3.1, 1], [5, 4], [7, 6.5], [9.5, 9]], "red", "", false, true]}, vband:{d:[3.1, 9.5, "red", "P3 tắt"]},
         cap:`P3 tắt. Petrov: các nút khác không thể cắt log, vì dữ liệu vẫn phải chép cho P3 khi nó về. Tắt càng lâu log càng lớn.`}]},
      {fail:true, t:"Lỗi 2 · vector đếm theo khách", view: vs, beats:[
        {ln:{c:[[[0, 0.3], [10, 9.6]], "red", "theo khách", false, true]},
         cap:`Nếu vector có một ô cho mỗi khách đã ghi (hay mỗi máy chủ từng điều phối), nó dài ra theo số khách. Alex Xu: các cặp [máy, phiên bản] có thể tăng rất nhanh.`}]},
      {fix:true, t:"Cách 1 · về muộn thì dùng Merkle", view: mk, beats:[
        {n:{P3:{tone:"red"}}, tg:[["P1", "cắt log", "green", 0], ["P2", "cắt log", "green", 0], ["P3", "tắt quá hạn", "red", 0]],
         cap:`Đặt hạn: quá hạn thì không chờ P3 nữa, P1 và P2 cắt log.`},
        {n:{P3:{tone:"green"}}, pk:[["P1", "P3", "", "violet", 0]], tg:[["P3", "so cây Merkle", "violet", 1]],
         cap:`P3 về thì không dùng chấm nữa mà đồng bộ lại bằng cây Merkle (8.2). Petrov: các cơ sở dữ liệu thường dùng nhiều cơ chế chống entropy cùng lúc. Cái giá: lần đồng bộ đó thô và tốn hơn.`}]},
      {fix:true, t:"Cách 2 · một ô cho mỗi bản sao", view: vs, beats:[
        {ln:{c:[[[0, 0.3], [10, 9.6]], "red", "theo khách"], r:[[[0, 2.6], [10, 2.6]], "green", "", false, true]}, pt:{g:[6, 2.6, "theo bản sao", "green"]},
         cap:`Kleppmann: một số phiên bản <b>cho mỗi bản sao</b> và mỗi khoá, không cho mỗi khách. N = 3 thì vector có 3 ô dù có triệu khách. Cái giá: cần thêm chấm để phân biệt hai khách ghi cùng một bản.`}]},
      {fix:true, t:"Cách 3 · cắt cặp cũ nhất", view: pr, beats:[
        {c:{"0,0":["3"], "1,0":["1"], "0,1":["3"], "1,1":["2"]},
         cap:`Alex Xu: đặt ngưỡng độ dài, vượt thì bỏ cặp cũ nhất. Đây X = [s0:3, s1:1], Y = [s0:3, s1:2]. Mọi ô của Y lớn hơn hoặc bằng X, nên Y kế thừa X.`},
        {c:{"0,1":["đã cắt", "red"]}, cp:1,
         cap:`Y vượt ngưỡng và bị cắt cặp s0. Giờ X có s0:3 mà Y không có, nên trông như hai bản <b>đồng thời</b>: một xung đột giả, ứng dụng phải gộp. Dynamo chấp nhận vì hiếm gặp trong thực tế.`}]},
    ]});
};

/* =====================================================================
   8.4 Nhất quán cuối cùng mạnh và CRDT
   ===================================================================== */
const MGN = {A:[90, 80, "[1,0,0]", 40, "nút 1"], B:[90, 250, "[0,0,1]", 40, "nút 3"], M:[330, 165, "[1,0,1]", 42]};
const sceneCRDT = () => {
  const gc = V3("grid", {rows:["Nút 1", "Nút 2", "Nút 3"], cols:["ô 1", "ô 2", "ô 3"], X0:110, cw:80, ch:40, gy:16, Y0:118, size:15,
                         c0:{"0,0":["0"], "0,1":["0"], "0,2":["0"], "1,0":["0"], "1,1":["0"], "1,2":["0"], "2,0":["0"], "2,1":["0"], "2,2":["0"]}});
  const mg = V3("graph", {nodes: MGN, edges:[["A", "M"], ["B", "M"]], directed: true});
  const tx = V3("seq", {lanes:[["Bản A"], ["Bản B"]], T:10, X0:90, gap:130, Y0:100});
  return mix3({
    idleTitle:"Gộp đúng mà không cần hỏi ai", tick: 3000,
    idle:"Ở giữa nhất quán mạnh và nhất quán cuối cùng là <b>nhất quán cuối cùng mạnh</b>: các bản nhận cập nhật muộn và lộn xộn, nhưng khi đã nhận đủ thì gộp ra cùng một trạng thái. CRDT là các cấu trúc dữ liệu làm được việc đó.",
    acts:[
      {t:"Bộ đếm chỉ tăng (G-Counter)", view: gc, beats:[
        {c:{"0,0":["1"], "2,2":["1"]},
         cap:`Petrov: mỗi nút giữ một vector, mỗi nút <b>chỉ được sửa ô của mình</b>. Nút 1 và nút 3 mỗi nút tăng một lần, trong lúc không nói chuyện với nhau.`},
        {c:{"0,2":["1"], "1,0":["1"], "1,2":["1"], "2,0":["1"]}, cp:1,
         cap:`Khi trao trạng thái, hàm gộp lấy <b>giá trị lớn nhất</b> ở từng ô. Mọi nút thành [1, 0, 1].`},
        {rn:{0:["= 2", "green"], 1:["= 2", "green"], 2:["= 2", "green"]},
         cap:`Giá trị bộ đếm là tổng các ô: 2. Không lần tăng nào bị mất, không cần phối hợp. Muốn cả giảm thì dùng hai vector P và N (<b>PN-Counter</b>): giá trị là tổng P trừ tổng N.`}]},
      {t:"Gộp theo thứ tự nào cũng ra một", view: mg, beats:[
        {pk:[["A", "M", "", "accent", 0], ["B", "M", "", "violet", 1]], tg:[["M", "max từng ô", "dark", 2]],
         cap:`Nút 2 nhận trạng thái của nút 1 trước rồi của nút 3.`},
        {pk:[["B", "M", "", "violet", 0], ["A", "M", "", "accent", 1]], n:{M:{tone:"green"}}, tg:[["M", "vẫn [1,0,1]", "green", 2]],
         cap:`Đảo thứ tự: kết quả y hệt, vì max có tính <b>giao hoán</b>. Nhận lại cùng một trạng thái hai lần cũng không đổi gì. Nên mạng giao trễ, lộn xộn hay lặp đều không sao.`}]},
      {t:"Văn bản cùng sửa: mỗi ký tự một mã", view: tx, beats:[
        {ev:[[0, 0.6, "ice → nice", "accent", 0], [1, 0.6, "ice → ice!", "violet", 0, false]],
         cap:`Kleppmann (ấn bản 2, Hình 6-11): hai bản cùng có "ice". A chèn n vào đầu, B chèn ! vào cuối, cùng lúc.`},
        {msg:[[0, 2.4, 1, 4.6, "n sau đầu", "accent"], [1, 2.4, 0, 4.6, "! sau e", "violet"]],
         cap:`CRDT gán cho mỗi ký tự một mã không đổi (i là 1A, c là 2A, e là 3A). Lệnh chèn nói "sau ký tự có mã X", không nói vị trí số.`},
        {ev:[[0, 6.4, "nice!", "green", 0], [1, 6.4, "nice!", "green", 0, false]],
         cap:`Cả hai bản ra "nice!" mà không phải biến đổi gì. OT thì ghi vị trí số và phải đổi vị trí của ! từ 3 thành 4. Google Docs dùng OT; Redis Enterprise, Riak, Cosmos DB, Automerge, Yjs dùng CRDT.`}]},
    ]});
};

const SLN = {N1:[70, 90, "N1", 28], K:[250, 170, "kho", 34, "tuyến tính"], N2:[430, 90, "N2", 28]};
const sceneCRDTFail = () => {
  const ct = V3("grid", {rows:["máy 1", "máy 2", "gộp hợp"], cols:["Soap", "Book", "DVD"], X0:140, cw:96, ch:40, gy:16, Y0:118, size:14,
                         c0:{"0,0":["có"], "0,1":["có"], "0,2":["có"], "1,0":["có"], "1,1":["có"], "1,2":["có"]}});
  const st = V3("chart", {x:[0, 10], y:[-2, 3], xl:"thời gian →", yl:"↑ vé còn lại", xt:[], yt:[[0, "0"], [1, "1"]]});
  const ts = V3("grid", {rows:["đã thêm", "đã xoá", "kết quả"], cols:["Soap", "Book", "DVD"], X0:130, cw:96, ch:40, gy:16, Y0:118, size:14});
  const cs = V3("graph", {nodes: SLN, edges:[["N1", "K"], ["N2", "K"]], directed: true});
  const mv = V3("seq", {lanes:[["Khách 1"], ["Kho"], ["Khách 2"]], T:10, X0:96, gap:92});
  return mix3({
    idleTitle:"Gộp tự động vẫn có thể sai", tick: 3100,
    idle:"Hàm gộp viết tay dễ làm đồ xoá sống lại. Và không hàm gộp nào giữ được một bất biến cần cả cụm cùng nhìn, như số vé không được âm.",
    acts:[
      {fail:true, t:"Lỗi 1 · giỏ hàng: đồ đã xoá quay lại", view: ct, beats:[
        {c:{"0,1":["xoá", "red"], "1,2":["xoá", "red"]},
         cap:`Kleppmann (Hình 6-10): giỏ có Soap, Book, DVD. Máy 1 xoá Book, cùng lúc máy 2 xoá DVD.`},
        {c:{"2,0":["có"], "2,1":["có", "red"], "2,2":["có", "red"]}, cp:1,
         cap:`Hàm gộp lấy <b>hợp</b> các giỏ: Book còn trong giỏ của máy 2, DVD còn trong giỏ của máy 1, nên cả hai quay lại. Amazon từng gặp đúng chuyện này.`}]},
      {fail:true, t:"Lỗi 2 · bộ đếm phá bất biến", view: st, beats:[
        {pt:{a:[2.4, 1, "còn 1 vé", "accent"]}, vband:{p:[3, 6.5, "amber", "đứt mạng"]},
         cap:`Còn 1 vé. Mạng giữa hai nút đứt.`},
        {pt:{b:[4.2, 0, "N1 bán", "amber", 24], c:[5.6, 0, "N2 bán", "amber", -16]},
         cap:`Mỗi nút thấy còn 1 vé nên bán. Mỗi bên giảm bộ đếm PN của mình, hợp lệ ở từng nút.`},
        {pt:{d:[8, -1, "gộp: −1", "red", 24]}, hl:{z:[0, "", "red"]},
         cap:`Gộp lại: −1 vé. Bộ đếm hội tụ đúng như hứa, nhưng bất biến "không âm" bị phá. Kleppmann: tự gộp có giới hạn; danh sách tối đa 5 mục cũng không giữ được.`}]},
      {fix:true, t:"Cách 1 · ghi lại việc xoá", view: ts, beats:[
        {c:{"0,0":["có"], "0,1":["có"], "0,2":["có"]},
         cap:`Tập hai pha: một tập <b>đã thêm</b> và một tập <b>đã xoá</b> (bia mộ). Petrov: chỉ phần tử đã có trong tập thêm mới được vào tập xoá.`},
        {c:{"1,1":["có", "red"], "1,2":["có", "red"]}, cp:1,
         cap:`Xoá Book ở máy 1, xoá DVD ở máy 2: mỗi việc xoá là một phần tử của tập xoá. Gộp hai tập xoá cũng bằng hợp.`},
        {c:{"2,0":["có", "green"], "2,1":["–"], "2,2":["–"]}, cp:1,
         cap:`Kết quả là tập thêm trừ tập xoá: chỉ còn Soap. Cái giá: bia mộ phải giữ; ở tập hai pha cơ bản, phần tử đã xoá không thêm lại được (OR-Set gắn mã riêng cho mỗi lần thêm để làm được).`}]},
      {fix:true, t:"Cách 2 · bất biến đi qua một chỗ", view: cs, beats:[
        {pk:[["N1", "K", "", "accent", 0], ["N2", "K", "", "accent", 0]], tg:[["K", "CAS: còn > 0?", "dark", 1]],
         cap:`Thao tác cần bất biến (bán vé) đi qua kho tuyến tính hoá bằng so sánh và gán (Chương 7). Một trong hai lần bán bị từ chối.`},
        {n:{N1:{tone:"green"}}, tg:[["N1", "thích: CRDT", "green", 0], ["N2", "bị từ chối", "red", 0]],
         cap:`Những thứ chịu được gộp (lượt thích, giỏ hàng) vẫn dùng CRDT. Cái giá: thao tác qua kho chung chậm và dừng khi đứt mạng.`}]},
      {fix:true, t:"Cách 3 · giữ mọi giá trị, ứng dụng chọn", view: mv, beats:[
        {msg:[[0, 0.4, 1, 1.6, "ghi A", "accent"], [2, 0.4, 1, 1.6, "ghi B", "violet"]],
         cap:`Hai khách ghi đồng thời cùng một khoá.`},
        {ev:[[1, 2.6, "{A, B}", "amber", 0]], msg:[[1, 3.6, 0, 4.8, "A và B", "amber"]],
         cap:`Petrov: <b>thanh ghi nhiều giá trị</b> giữ cả hai (Riak gọi là các <b>sibling</b>) thay vì để LWW vứt một giá trị.`},
        {msg:[[0, 6, 1, 7.2, "ghi C", "green"]], ev:[[1, 8, "C", "green", 0]],
         cap:`Ứng dụng đọc cả hai, tự gộp theo nghĩa nghiệp vụ, rồi ghi lại. Cái giá: mọi chỗ đọc phải biết xử lý nhiều giá trị.`}]},
    ]});
};
/* =====================================================================
   8.5 Ghép lại: kho khoá giá trị kiểu Dynamo
   ===================================================================== */
const KRN = {s0:[250, 50, "s0", 24], s1:[377, 78, "s1", 24], s2:[430, 145, "s2", 24], s3:[377, 212, "s3", 24],
             s4:[250, 240, "s4", 24], s5:[123, 212, "s5", 24], s6:[70, 145, "s6", 24], s7:[123, 78, "s7", 24],
             k:[298, 100, "k0", 17]};
const KRE = [["s0", "s1"], ["s1", "s2"], ["s2", "s3"], ["s3", "s4"], ["s4", "s5"], ["s5", "s6"], ["s6", "s7"], ["s7", "s0"]];
const KPN = {Q:[70, 140, "ghi", 30], L:[240, 60, "log", 30], M:[240, 190, "mem", 30],
             B:[425, 60, "bloom", 32], S:[425, 190, "SST", 30]};
const sceneKV = () => {
  const ring = V3("graph", {nodes: KRN, edges: KRE, directed: false});
  const sum = V3("grid", {rows:["dò lỗi", "lỗi lâu", "lỗi tạm", "xung đột", "nhất quán", "phân vùng"], cols:["kỹ thuật"],
                          X0:180, cw:190, ch:30, gy:9, Y0:118, size:14});
  const path = V3("graph", {nodes: KPN, edges:[["Q", "L"], ["Q", "M"], ["M", "S"], ["M", "B"], ["B", "S"]], directed: true});
  return mix3({
    idleTitle:"Một kho khoá giá trị từ các mảnh", tick: 3100,
    idle:"Alex Xu dựng một kho khoá giá trị chỉ có get và put, dựa trên Dynamo, Cassandra và BigTable. Mỗi mảnh là một kỹ thuật đã gặp ở các chương trước; ở đây xem chúng khớp vào nhau thế nào.",
    acts:[
      {t:"Vòng băm chọn ai giữ khoá", view: ring, beats:[
        {n:{k:{tone:"violet"}}, tg:[["k", "băm khoá", "violet", 1]],
         cap:`Tám máy s0 đến s7 nằm trên một <b>vòng băm</b> (băm nhất quán, Chương 9 nói kỹ). Khoá k0 cũng được băm ra một điểm trên vòng.`},
        {n:{s1:{tone:"accent"}}, pk:[["k", "s1", "", "violet", 0]],
         cap:`Đi theo chiều kim đồng hồ từ điểm của khoá, máy đầu tiên gặp là s1. s1 giữ k0.`},
        {n:{s2:{tone:"green"}, s3:{tone:"green"}}, pk:[["s1", "s2", "", "green", 0], ["s2", "s3", "", "green", 0]], tg:[["s3", "N = 3", "green", 0]],
         cap:`Với N = 3, đi tiếp và lấy thêm hai máy: k0 nằm ở s1, s2, s3. Xu: khi có nút ảo thì chỉ chọn máy <b>thật khác nhau</b>, và nên đặt các bản ở các trung tâm dữ liệu khác nhau.`}]},
      {t:"Mỗi mục tiêu một kỹ thuật", view: sum, beats:[
        {c:{"5,0":["vòng băm", "accent"], "4,0":["quorum", "accent"]},
         cap:`Chia dữ liệu bằng vòng băm. Nhất quán chỉnh bằng N, W, R (Chương 6): W + R > N thì tập đọc và tập ghi giao nhau, thường N = 3, W = R = 2.`},
        {c:{"3,0":["vector", "violet"], "2,0":["gợi ý", "amber"]}, cp:1,
         cap:`Hai lần ghi đồng thời được phát hiện bằng <b>đồng hồ vector</b> và để khách gộp (8.3, 8.4). Lỗi tạm dùng quorum lỏng cùng <b>giữ hộ</b> (8.1).`},
        {c:{"1,0":["cây Merkle", "green"], "0,0":["gossip", "green"]}, cp:1,
         cap:`Bản sao mất lâu thì chống entropy bằng <b>cây Merkle</b> (8.2). Máy nào chết được phát hiện bằng <b>gossip</b> nhịp tim (Chương 4). Không có máy nào đặc biệt: mọi nút làm cùng các việc này.`}]},
      {t:"Đường ghi và đường đọc", view: path, beats:[
        {pk:[["Q", "L", "", "accent", 0], ["Q", "M", "", "accent", 0]], tg:[["L", "1 nối log", "accent", 1]],
         cap:`Xu, theo kiến trúc Cassandra: lệnh ghi trước hết được nối vào <b>commit log</b> trên đĩa, rồi đặt vào bảng trong bộ nhớ (memtable).`},
        {pk:[["M", "S", "", "amber", 0]], tg:[["S", "xả khi đầy", "amber", 1]],
         cap:`Memtable đầy thì được xả xuống đĩa thành một <b>SSTable</b>, danh sách cặp khoá giá trị đã sắp xếp (memtable, các SSTable và việc gộp chúng hợp thành cây LSM, Chương 3 của DDIA).`},
        {n:{Q:{t:"đọc", tone:"violet"}}, pk:[["M", "B", "", "violet", 0], ["B", "S", "", "violet", 0]], tg:[["B", "SST nào có thể có?", "violet", 1]],
         cap:`Đọc: có trong memtable thì trả ngay. Không có thì hỏi <b>bộ lọc Bloom</b> xem SSTable nào <b>có thể</b> chứa khoá, chỉ đọc những bảng đó.`}]},
    ]});
};

const QSN = {A:[70, 160, "A", 28, "điều phối"], B:[250, 70, "B", 28], C:[430, 160, "C", 28], D:[170, 250, "D", 28], E:[340, 250, "E", 28]};
const QSE = [["A", "B"], ["B", "C"], ["C", "E"], ["E", "D"], ["D", "A"], ["A", "C"]];
const sceneKVFail = () => {
  const sq = V3("graph", {nodes: QSN, edges: QSE, directed: false});
  const pl = V3("grid", {rows:["bản 3", "bản 2", "bản 1"], cols:["máy", "trung tâm"], X0:150, cw:120, ch:40, gy:16, Y0:130, size:14});
  const st = V3("graph", {nodes: QSN, edges: QSE, directed: false});
  const mk = V3("chart", {x:[0, 10], y:[0, 10], xl:"thời gian →", yl:"↑ khoá lệch giữa các bản", xt:[], yt:[]});
  const dc = V3("grid", {rows:["bản 3", "bản 2", "bản 1"], cols:["máy", "trung tâm"], X0:150, cw:120, ch:40, gy:16, Y0:130, size:14});
  return mix3({
    idleTitle:"Ghép đúng mảnh vẫn đọc ra giá trị cũ", tick: 3100,
    idle:"Mỗi mảnh đúng một mình, nhưng ghép lại vẫn có kẽ hở: quorum lỏng làm W + R > N mất ý nghĩa, và ba bản sao có thể nằm chung một chỗ để cùng chết.",
    acts:[
      {fail:true, t:"Lỗi 1 · quorum lỏng: đọc không thấy ghi", view: sq, beats:[
        {n:{A:{tone:"accent"}, B:{tone:"accent"}, C:{tone:"accent"}}, tg:[["B", "chủ: A, B, C", "accent", 1]],
         cap:`Petrov: cụm năm nút {A, B, C, D, E}, khoá có ba bản chủ {A, B, C}. N = 3, W = R = 2, nên W + R > N.`},
        {e:{"A-B":{cut:true}, "A-C":{cut:true}, "D-A":{tone:"amber"}}, n:{D:{tone:"amber"}, E:{tone:"amber"}, B:{tone:"red"}, C:{tone:"red"}},
         pk:[["A", "D", "", "amber", 0]], tg:[["E", "ghi v2", "amber", 1]],
         cap:`Mạng tách {B, C} khỏi phần còn lại. Ghi kiểu quorum lỏng vẫn thành công, nhưng trên {A, D, E}: D và E chỉ giữ hộ.`},
        {n:{A:{tone:"dim"}, D:{tone:"dim"}, E:{tone:"dim"}, B:{tone:"red", sub:"v1"}, C:{tone:"red", sub:"v1"}}, tg:[["B", "đọc: v1 cũ", "red", 1]],
         cap:`Ngay sau đó một lần đọc rơi vào {B, C}: đủ R = 2 mà không bản nào có v2. Petrov: quorum lỏng đổi nhất quán lấy tính sẵn sàng. Xu viết W + R > N "đảm bảo nhất quán mạnh"; Kleppmann (Chương 5) chỉ ra các ngoại lệ như thế này.`}]},
      {fail:true, t:"Lỗi 2 · ba bản cùng chết một lúc", view: pl, beats:[
        {c:{"2,0":["máy A"], "1,0":["máy B"], "0,0":["máy A", "amber"]},
         cap:`Xu: khi dùng nút ảo, ba điểm kế tiếp trên vòng có thể thuộc ít hơn ba máy thật. Ở đây bản 1 và bản 3 cùng nằm trên máy A.`},
        {c:{"2,1":["DC1"], "1,1":["DC1"], "0,1":["DC1"]}, cp:1,
         cap:`Kể cả ba máy khác nhau, nếu cả ba ở cùng một trung tâm dữ liệu thì mất điện hay đứt mạng ở đó là mất cả ba.`},
        {c:{"2,0":["chết", "red"], "1,0":["chết", "red"], "0,0":["chết", "red"], "2,1":["DC1", "red"], "1,1":["DC1", "red"], "0,1":["DC1", "red"]}, cp:1,
         cap:`DC1 sập: không còn bản nào để đọc, gợi ý và cây Merkle cũng không cứu được vì không còn nguồn để chép.`}]},
      {fix:true, t:"Cách 1 · quorum chặt khi cần đúng", view: st, beats:[
        {e:{"A-B":{cut:true}, "A-C":{cut:true}}, n:{B:{tone:"dim"}, C:{tone:"dim"}, A:{tone:"accent"}},
         cap:`Cùng cảnh tách mạng. Với quorum chặt, chỉ các bản <b>chủ</b> {A, B, C} mới được tính vào W.`},
        {n:{A:{tone:"red"}}, tg:[["A", "từ chối ghi", "red", 1]],
         cap:`Phía A chỉ chạm được một bản chủ, chưa đủ W = 2, nên lần ghi bị từ chối. Đọc sau đó trên {B, C} sẽ không gặp giá trị bị giấu.`},
        {n:{D:{tone:"dim"}, E:{tone:"dim"}}, tg:[["E", "không giữ hộ", "dim", 1]],
         cap:`Cái giá: khi đứt mạng thì một phía không ghi được. Cassandra cho chọn mức này cho từng truy vấn; Petrov: lần ghi giữ hộ không được tính vào số bản trừ khi dùng mức ANY.`}]},
      {fix:true, t:"Cách 2 · Merkle chạy sau khi mạng lành", view: mk, beats:[
        {vband:{p:[1, 4, "amber", ""]}, pt:{s:[2.5, 1.2, "tách mạng", "amber"]}, ln:{a:[[[0, 0], [1, 0], [4, 7]], "red", "", false, true]},
         cap:`Trong lúc tách mạng, các khoá lệch giữa {B, C} và {A, D, E} tăng dần.`},
        {vl:{h:[4, "mạng lành", "green"]}, ln:{b:[[[4, 7], [5, 5.5], [7, 2], [8, 0.5], [10, 0]], "green", "", false, true]}, pt:{g:[6.2, 4, "gợi ý + Merkle", "green"]},
         cap:`Mạng lành: D, E gửi gợi ý về B, C; chống entropy bằng cây Merkle bắt nốt những khoá gợi ý bị mất. Số khoá lệch về 0.`},
        {pt:{w:[2.6, 6.5, "đọc có thể cũ", "red"]},
         cap:`Cái giá: hệ thống chỉ <b>cuối cùng</b> nhất quán. Trong khoảng tô vàng, đọc vẫn có thể ra giá trị cũ; cách này rút ngắn khoảng đó chứ không xoá nó.`}]},
      {fix:true, t:"Cách 3 · rải bản sao qua nhiều nơi", view: dc, beats:[
        {c:{"2,0":["máy A"], "1,0":["máy B"], "0,0":["máy C"]},
         cap:`Khi đi trên vòng, bỏ qua nút ảo của máy đã có bản: ba bản trên ba máy thật khác nhau.`},
        {c:{"2,1":["DC1"], "1,1":["DC2"], "0,1":["DC3"]}, cp:1,
         cap:`Xu: đặt các bản ở các trung tâm dữ liệu khác nhau, nối bằng mạng tốc độ cao.`},
        {c:{"2,0":["chết", "red"], "2,1":["DC1", "red"], "1,0":["còn", "green"], "0,0":["còn", "green"]}, cp:1,
         cap:`DC1 sập, khách vẫn đọc ghi qua DC2 và DC3. Cái giá: chép qua trung tâm xa thì chậm, nên nhiều hệ đặt vài bản ở mỗi trung tâm, chỉ chờ quorum trong trung tâm của mình và chép sang nơi khác không đồng bộ.`}]},
    ]});
};

/* =====================================================================
   Ôn tập
   ===================================================================== */
function quizHTML(el){
  const Q = [
    ["Điều phối đọc đủ ở R1, hỏi băm ở R2 và thấy băm khác. Bước tiếp theo là gì?", ["Ghi giá trị của R1 sang R2 ngay", "Đọc đủ ở R2, so phiên bản, rồi ghi bản mới vào bản cũ", "Bỏ qua, vì băm có thể va chạm"], 1, "Băm khác chỉ cho biết có lệch, không cho biết ai mới hơn (DBI tr.267 Digest Reads)."],
    ["Sửa khi đọc kiểu chặn giữ được gì mà kiểu không chặn không có?", ["Đọc đơn điệu với đọc quorum", "Tuyến tính hoá", "Không mất dữ liệu khi nút chết"], 0, "Lần đọc sau gặp ít nhất một bản đã sửa (DBI tr.266 Read Repair)."],
    ["Một khoá được ghi rồi không ai đọc nữa; hai trong ba bản lỡ lần ghi. Cơ chế nào sửa được?", ["Sửa khi đọc", "Chống entropy nền, ví dụ so cây Merkle", "Đọc băm"], 1, "Sửa khi đọc chỉ sửa khoá đang được đọc (DDIA tr.200, bản Việt tr.262; DBI tr.268)."],
    ["Hai bản có gốc cây Merkle khác nhau. Việc so dừng lại ở đâu?", ["Ở gốc, rồi chép hết", "Đi xuống nhánh có băm khác cho tới các bucket lệch, chỉ chép các bucket đó", "Ở lá đầu tiên"], 1, "Lượng chép tỉ lệ với phần khác, không với kích thước dữ liệu (SDI1 tr.103; DBI tr.269)."],
    ["Xoá một khoá trên hai bản, bản thứ ba đang chết. Chống entropy chạy sau đó làm khoá sống lại. Thiếu gì?", ["Bia mộ (giấy chứng tử) cho việc xoá", "Thêm một bản sao", "Quorum chặt"], 0, "Xoá phải được ghi lại thành một bản ghi lan đi như dữ liệu (DS tr.192; DDIA tr.213)."],
    ["Vector bitmap (3, 01101₂) của P1 nghĩa là gì?", ["P1 có 3 bản ghi", "Có liền mọi lần ghi tới 3, rồi có 5 và 6, thiếu 4 và 7", "Thiếu 3 lần ghi"], 1, "Số đầu là tiền tố liền, bitmap đánh dấu các chấm rời (DBI tr.270 Hình 12-3)."],
    ["Vì sao Kleppmann giữ một số phiên bản cho mỗi bản sao thay vì cho mỗi khách?", ["Để vector không phình theo số khách", "Để không cần chấm", "Để dùng LWW"], 0, "N = 3 thì vector có 3 ô dù có triệu khách (DDIA tr.213, bản Việt tr.274)."],
    ["Ba nút G-Counter có [1,0,0], [0,0,1], [0,1,0]. Gộp theo thứ tự khác nhau thì sao?", ["Ra kết quả khác nhau", "Luôn ra [1,1,1], tổng 3", "Phải gộp theo thứ tự thời gian"], 1, "Gộp lấy max từng ô, có tính giao hoán (DBI tr.260)."],
    ["Giỏ hàng gộp bằng phép hợp: máy 1 xoá Book, máy 2 xoá DVD. Kết quả?", ["Chỉ còn Soap", "Book và DVD quay lại", "Giỏ rỗng"], 1, "Hợp không biết việc xoá; cần ghi lại việc xoá (DDIA tr.212, bản Việt Hình 6-10)."],
    ["Vé còn 1, mạng đứt, hai nút đều bán bằng bộ đếm PN. Điều gì xảy ra khi gộp?", ["Bộ đếm hội tụ về −1, bất biến bị phá", "Một lần bán tự huỷ", "Không gộp được"], 0, "CRDT hội tụ nhưng không giữ bất biến cần nhìn toàn cục; thao tác đó phải qua kho tuyến tính hoá (DDIA bản Việt tr.257)."],
    ["N = 3, W = R = 2, dùng quorum lỏng. Ghi rơi vào {A, D, E}, đọc rơi vào {B, C}. Đọc ra gì?", ["Giá trị mới, vì W + R > N", "Có thể là giá trị cũ", "Lỗi"], 1, "Quorum lỏng không còn là quorum; chỉ đảm bảo bền (DBI tr.268; DDIA tr.205, bản Việt tr.268)."],
    ["Ba bản sao chọn bằng cách đi trên vòng băm có nút ảo. Rủi ro là gì và sửa thế nào?", ["Không có rủi ro", "Hai bản có thể nằm trên cùng máy; chỉ chọn máy thật khác nhau và rải qua nhiều trung tâm", "Vòng lệch tải; tăng số nút ảo"], 1, "SDI1 tr.94 và tr.103."],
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
   Nội dung các bước. Nguồn: DBI = Petrov Ch.12 Anti-Entropy and Dissemination và Ch.11 (CRDT);
   DDIA = Kleppmann ấn bản 1, Ch.5 Replication (bản Việt là ấn bản 2: Ch.6); DS = Tanenbaum & van Steen 2e §4.5.2;
   SDI1 = Alex Xu tập 1, Ch.6 Design a Key-Value Store. Trang là trang PDF.
   ===================================================================== */
const lab = html => note("lab", `<b>Thực hành.</b> ${html}`);
const failBody = ({sym, cause, fixes, after = ""}) =>
  note("fail", `<b>Biểu hiện.</b> ${sym}`) +
  `<h4 class="sec">Nguyên nhân</h4><p>${cause}</p>` +
  `<h4 class="sec">Cách khắc phục</h4><ol class="fixes">${fixes.map(([nm, how, cost], i) => `<li><b>Cách ${i + 1} · ${nm}.</b> ${how}${cost ? `<span class="cost">Cái giá: ${cost}</span>` : ""}</li>`).join("")}</ol>` + after;
const thin = html => note("deep", `<b>Nguồn mỏng.</b> ${html}`);
const D5 = (p, label, vi) => ["DDIA", p, label, {vi, viLabel:"Ch.6"}];

const STEPS = [
 { short:"Sửa khi đọc", tag:"8.1 Cơ chế", cls:"", title:"Sửa bản lệch ngay lúc đọc",
   scene: sceneRR,
   body:`<p>Nhất quán cuối cùng chỉ hứa: ngừng ghi đủ lâu thì các bản giống nhau. Muốn hứa đó thành thật, hệ thống phải có cơ chế <b>chống entropy</b> (anti-entropy) kéo các bản lệch về cùng một trạng thái. Petrov chia làm hai loại:</p>
     <ul><li><b>Tiền cảnh</b>: chạy kèm một lần đọc hay ghi (sửa khi đọc, giữ hộ khi ghi).</li>
       <li><b>Hậu cảnh</b>: chạy định kỳ, độc lập với truy vấn (cây Merkle, tin đồn).</li></ul>
     <p><b>Sửa khi đọc</b> (read repair): điều phối đọc ở nhiều bản, thấy bản nào cũ thì ghi bản mới vào. Để rẻ, nó dùng <b>đọc băm</b> (digest read): đọc đầy đủ ở một bản, các bản còn lại chỉ trả băm. Băm khớp thì xong; băm lệch mới phải đọc đầy đủ thêm để biết ai mới hơn.</p>
     <p>Sửa xong mới trả lời gọi là <b>sửa chặn</b>; với đọc quorum nó giữ được đọc đơn điệu. Trả lời trước rồi sửa sau là <b>sửa không chặn</b>, nhanh hơn nhưng lần đọc sau có thể gặp đúng bản chưa sửa. Cassandra làm sửa chặn bằng các iterator chuyên dụng gộp kết quả từ các bản.</p>`,
   src:[["DBI",264,"Ch.12 Anti-Entropy and Dissemination, Hình 12-1"],["DBI",265,"Ch.12 entropy, tiền cảnh và hậu cảnh"],["DBI",266,"Ch.12 Read Repair, chặn và không chặn"],["DBI",267,"Ch.12 Digest Reads"],D5(200,"Ch.5 Read repair and anti-entropy",262)] },

 { short:"Lỗi: khoá lạnh, sửa chậm", tag:"8.1 Lỗi và cách sửa", cls:"fail", title:"Khoá ít đọc thì không ai sửa",
   scene: sceneRRFail,
   body: failBody({
     sym:`Một giá trị hiếm khi đọc chỉ còn trên một bản; bản đó chết là mất, dù cấu hình N = 3. Hoặc độ trễ đọc tăng vọt mỗi khi một bản sao quá tải.`,
     cause:`Sửa khi đọc chỉ sửa đúng khoá vừa được đọc. Kleppmann: chỉ có sửa khi đọc thì giá trị ít đọc có thể thiếu ở vài bản, nên kém bền. Sửa chặn thì khách phải chờ bản chậm nhất xác nhận.`,
     fixes:[["Giữ hộ khi ghi (hinted handoff)", `bản đích không trả lời thì điều phối hoặc một nút khác giữ một <b>gợi ý</b> (hint), phát lại khi bản đích sống lại.`, `gợi ý không đọc được; ở Cassandra nó không tính vào số bản trừ khi dùng mức ANY.`],
            ["Chống entropy nền", `một tiến trình chạy định kỳ so các bản và chép phần thiếu, không cần ai đọc (8.2).`, `tốn băng thông và CPU dù không có lỗi; cần cách so rẻ.`],
            ["Sửa không chặn", `trả lời khách trước, sửa như việc nền.`, `mất đọc đơn điệu.`]] }),
   src:[["DBI",266,"Ch.12 sửa chặn và đọc đơn điệu"],["DBI",267,"Ch.12 Hinted Handoff"],D5(200,"Ch.5 giá trị ít đọc kém bền",262),D5(205,"Ch.5 hinted handoff",268)] },

 { short:"Cây Merkle", tag:"8.2 Cơ chế", cls:"", title:"So hai bản mà không gửi hết dữ liệu",
   scene: sceneMerkle,
   body:`<p>So từng dòng giữa hai bản thì đắt không chịu được. <b>Cây Merkle</b> (cây băm) gói dữ liệu thành một cây nhỏ:</p>
     <ol><li>Chia không gian khoá thành các <b>bucket</b> (Xu: khoá 1 đến 12 chia làm 4 bucket).</li>
       <li>Băm từng khoá, rồi băm gộp mỗi bucket thành một lá.</li>
       <li>Mỗi nút trong là băm của các con, lên tới gốc.</li></ol>
     <p>Hai bản so gốc trước. Gốc khớp thì dữ liệu giống nhau, xong. Gốc khác thì so tiếp hai con, chỉ đi xuống nhánh lệch, tới các bucket lệch thì chép đúng các bucket đó. Lượng dữ liệu phải gửi tỉ lệ với <b>phần khác</b>, không với kích thước dữ liệu.</p>
     <p>Kích thước cây là một sự đánh đổi. Petrov: cây nhỏ thì rẻ nhưng mỗi lá phủ nhiều khoá, lệch một khoá là chép cả dải. Xu đưa một cấu hình thực tế: một triệu bucket cho một tỉ khoá, mỗi bucket khoảng 1000 khoá. Cây còn phải tính lại khi dữ liệu đổi.</p>`,
   src:[["DBI",268,"Ch.12 Merkle Trees"],["DBI",269,"Ch.12 Hình 12-2, kích thước và độ chính xác"],["SDI1",102,"Ch.6 Handling permanent failures, các bước dựng cây"],["SDI1",103,"Ch.6 so cây, 1 triệu bucket"]] },

 { short:"Lỗi: đồ xoá sống lại", tag:"8.2 Lỗi và cách sửa", cls:"fail", title:"Chống entropy làm khoá đã xoá quay lại",
   scene: sceneMerkleFail,
   body: failBody({
     sym:`Khoá đã xoá xuất hiện lại sau một lần chống entropy. Hoặc mỗi lần đồng bộ chép rất nhiều dữ liệu dù chỉ lệch vài khoá.`,
     cause:`Xoá thật sự làm khoá biến mất, nên với bản đang chết thì "không có khoá" trông như "chưa nhận khoá"; khi so, bản đó có khoá còn hai bản kia không, và khoá được chép ngược lại. Ở lỗi thứ hai, bucket quá to so với số khoá lệch.`,
     fixes:[["Bia mộ", `xoá được ghi thành một bản ghi đặc biệt (Tanenbaum gọi là <b>giấy chứng tử</b>), lan đi như một lần ghi bình thường.`, `bia mộ chiếm chỗ cho tới khi được dọn.`],
            ["Hạn cho giấy chứng tử", `dọn bia mộ sau một thời gian đủ để nó lan hết. Tanenbaum: giữ vài <b>giấy chứng tử ngủ</b> ở một số nút để chặn bản về rất muộn.`, `nút về muộn hơn hạn vẫn làm khoá sống lại.`],
            ["Chọn kích thước bucket", `nhiều bucket nhỏ hơn thì chép thừa ít hơn.`, `cây to hơn, tính và gửi tốn hơn.`]] }),
   src:[["DS",192,"§4.5.2 Removing Data, giấy chứng tử"],D5(213,"Ch.5 tombstone",274),["DBI",269,"Ch.12 kích thước cây"],["SDI1",103,"Ch.6 1 triệu bucket cho 1 tỉ khoá"]] },

 { short:"Vector bitmap", tag:"8.3 Cơ chế", cls:"", title:"Biết bản kia thiếu đúng lần ghi nào",
   scene: sceneBVV,
   body:`<p>Cây Merkle chỉ nói dải khoá nào lệch. Muốn biết chính xác bản kia thiếu <b>những lần ghi nào</b>, Petrov mô tả <b>vector phiên bản bitmap</b> (bitmap version vector):</p>
     <ul><li>Mỗi lần ghi được gắn một <b>chấm</b> (dot): mã nút điều phối và số thứ tự của nút đó.</li>
       <li>Mỗi nút giữ một <b>đồng hồ logic</b>: với từng nút khác, số lần ghi <b>liền</b> đã nhận, cộng một bitmap cho những lần nhận rời. Dữ liệu của từng chấm nằm riêng trong <b>bộ chứa nhân quả có chấm</b> (DCC) theo từng khoá.</li>
       <li>Ví dụ (3, 01101₂): có liền tới 3, sau đó có 5 và 6, thiếu 4 và 7.</li></ul>
     <p>Hai nút trao đổi đồng hồ logic là biết ngay nhau thiếu chấm nào và chỉ gửi những bản ghi đó. Khi mọi nút đã có liền tới một số, phần log trước số đó có thể <b>cắt</b>.</p>
     <p>Kleppmann dùng cùng ý tưởng để <b>phát hiện ghi đồng thời</b>: mỗi khoá giữ một vector phiên bản, mỗi ô cho một bản sao; hai giá trị không có cái nào "biết" cái kia là đồng thời và phải giữ cả hai.</p>`
     + thin(`Bài báo về vector bitmap (Gonçalves và cộng sự) không có trên kệ; chỉ DBI mô tả, trong khoảng hai trang.`),
   src:[["DBI",269,"Ch.12 Bitmap Version Vectors, chấm"],["DBI",270,"Ch.12 DCC, Hình 12-3, cắt log"],D5(213,"Ch.5 Version vectors",274)] },

 { short:"Lỗi: vector phình", tag:"8.3 Lỗi và cách sửa", cls:"fail", title:"Log không cắt được, vector dài theo số khách",
   scene: sceneBVVFail,
   body: failBody({
     sym:`Log ở mọi nút cứ lớn dần trong lúc một nút chết lâu. Hoặc siêu dữ liệu của mỗi khoá lớn hơn chính giá trị.`,
     cause:`Petrov: chỉ cắt được log tới số mà <b>mọi</b> nút đã có, nên một nút chết lâu giữ chân cả cụm. Nếu vector có một ô cho mỗi khách thay vì mỗi bản sao, nó dài theo số khách.`,
     fixes:[["Về muộn thì dùng Merkle", `nút chết quá lâu bị loại khỏi phép cắt; khi về nó đồng bộ bằng cây Merkle thay vì đọc log.`, `một lần đồng bộ lớn, thô hơn.`],
            ["Một ô cho mỗi bản sao", `Kleppmann: số phiên bản cho mỗi bản sao và mỗi khoá. N = 3 thì 3 ô.`, `cần chấm để phân biệt hai khách ghi cùng một bản.`],
            ["Cắt bớt ô cũ", `Xu: khi vector vượt một ngưỡng thì bỏ ô cũ nhất.`, `mất thông tin nhân quả, có thể báo xung đột giả; Xu ghi Amazon chưa gặp vấn đề này trong thực tế.`]] }),
   src:[["DBI",270,"Ch.12 nhược điểm khi nút chết lâu"],D5(213,"Ch.5 vector cho mỗi bản sao",274),["SDI1",99,"Ch.6 nhược điểm vector clock, cắt theo ngưỡng"]] },

 { short:"CRDT", tag:"8.4 Cơ chế", cls:"", title:"Gộp đúng mà không cần hỏi ai",
   scene: sceneCRDT,
   body:`<p><b>CRDT</b> (kiểu dữ liệu sao chép không xung đột) là kiểu dữ liệu mà ai cũng sửa được ở bản của mình, và các bản luôn gộp được về cùng một kết quả. Petrov gọi đảm bảo này là <b>nhất quán cuối cùng mạnh</b> (SEC): hai bản đã nhận cùng các cập nhật thì có cùng trạng thái, theo bất kỳ thứ tự nào.</p>
     <p>Ví dụ đơn giản nhất là <b>bộ đếm chỉ tăng</b> (G-Counter):</p>
     <ul><li>Mỗi nút giữ một vector, mỗi nút chỉ tăng ô của mình.</li>
       <li>Gộp là lấy <b>max từng ô</b>; giá trị là tổng các ô.</li>
       <li>Max không phụ thuộc thứ tự, nên gộp kiểu gì cũng ra một kết quả.</li></ul>
     <p>Từ đó có bộ đếm tăng giảm (PN-Counter: hai G-Counter, một cho tăng một cho giảm), thanh ghi LWW, thanh ghi nhiều giá trị, tập chỉ thêm (G-Set), tập hai pha, và cả JSON. Với văn bản cùng sửa, CRDT gán mỗi ký tự một mã không đổi; Google Docs thì dùng cách khác là OT (biến đổi thao tác).</p>`
     + note("insight", `<b>Hai cách chuyển.</b> CmRDT gửi thao tác, cần thao tác giao hoán và đến theo thứ tự nhân quả. CvRDT gửi cả trạng thái và gộp. Petrov: thao tác phải không có tác dụng phụ và giao hoán.`)
     + thin(`DBI chỉ nêu tính giao hoán; tính kết hợp và luỹ đẳng của phép gộp trạng thái (bài của Shapiro và cộng sự) không có trên kệ.`),
   src:[["DBI",259,"Ch.11 SEC, CRDT, CmRDT"],["DBI",260,"Ch.11 G-Counter, PN-Counter, thanh ghi"],["DBI",261,"Ch.11 G-Set, tập hai pha, JSON"],D5(196,"Ch.5 Automatic Conflict Resolution",257),["DDIA",196,"Ch.5 CRDT, OT",{vi:258,viLabel:"Ch.6 Hình 6-11"}]] },

 { short:"Lỗi: gộp sai, phá bất biến", tag:"8.4 Lỗi và cách sửa", cls:"fail", title:"Gộp tự động vẫn có thể sai",
   scene: sceneCRDTFail,
   body: failBody({
     sym:`Đồ đã xoá khỏi giỏ hàng quay lại. Hoặc số vé còn lại thành số âm sau khi mạng nối lại.`,
     cause:`Gộp bằng phép hợp không biết việc xoá. Và mọi CRDT chỉ hứa hội tụ; một bất biến cần cả cụm cùng nhìn (không âm, tối đa 5 mục) không giữ được khi mỗi bên quyết định riêng.`,
     fixes:[["Ghi lại việc xoá", `tập hai pha: một tập đã thêm, một tập đã xoá; kết quả là hiệu.`, `bia mộ phải giữ; phần tử đã xoá không thêm lại được.`],
            ["Bất biến đi qua một chỗ", `thao tác cần bất biến dùng so sánh và gán trên kho tuyến tính hoá (Chương 7); phần còn lại vẫn dùng CRDT.`, `chậm hơn và dừng khi đứt mạng.`],
            ["Giữ mọi giá trị, ứng dụng chọn", `thanh ghi nhiều giá trị (Riak gọi là sibling); ứng dụng đọc cả hai và gộp theo nghiệp vụ.`, `mọi chỗ đọc phải xử lý nhiều giá trị.`]],
     after: thin(`OR-Set (tập gắn mã cho mỗi lần thêm để xoá rồi thêm lại được) chỉ được nhắc; DBI chỉ mô tả tập hai pha.`) }),
   src:[D5(212,"Ch.5 Merging concurrently written values, giỏ hàng",256),["DDIA",196,"Ch.5 giới hạn của tự gộp",{vi:257,viLabel:"Ch.6"}],["DBI",261,"Ch.11 tập hai pha"],["DBI",260,"Ch.11 thanh ghi nhiều giá trị"],D5(212,"Ch.5 siblings",272)] },

 { short:"KV kiểu Dynamo", tag:"8.5 Cơ chế", cls:"", title:"Ghép lại thành một kho khoá giá trị",
   scene: sceneKV,
   body:`<p>Xu dựng một kho khoá giá trị chỉ có <code>get(key)</code> và <code>put(key, value)</code>, dựa trên Dynamo, Cassandra và BigTable. Mỗi mục tiêu có một kỹ thuật:</p>
     <ul><li><b>Chia dữ liệu</b>: vòng băm nhất quán; khoá thuộc máy đầu tiên theo chiều kim đồng hồ (Chương 9).</li>
       <li><b>Nhân bản</b>: lấy N máy thật khác nhau kế tiếp trên vòng, rải qua nhiều trung tâm dữ liệu.</li>
       <li><b>Nhất quán</b>: quorum N, W, R; thường N = 3, W = R = 2 (Chương 6).</li>
       <li><b>Xung đột</b>: đồng hồ vector, để khách gộp (8.3, 8.4).</li>
       <li><b>Lỗi tạm</b>: quorum lỏng và giữ hộ (8.1). <b>Lỗi lâu</b>: cây Merkle (8.2). <b>Dò lỗi</b>: gossip (Chương 4).</li></ul>
     <p>Không có nút đặc biệt: mọi nút đều làm điều phối, giữ dữ liệu, dò lỗi. Trong một nút, theo kiểu Cassandra: ghi nối vào commit log rồi vào memtable; memtable đầy thì xả thành SSTable. Đọc xem memtable trước, không có thì hỏi bộ lọc Bloom để biết SSTable nào có thể chứa khoá.</p>`,
   src:[["SDI1",93,"Ch.6 Data partition"],["SDI1",94,"Ch.6 Data replication, máy thật khác nhau, nhiều trung tâm"],["SDI1",95,"Ch.6 Consistency, N, W, R"],["SDI1",101,"Ch.6 Handling temporary failures"],["SDI1",104,"Ch.6 System architecture"],["SDI1",105,"Ch.6 Write path"],["SDI1",106,"Ch.6 Read path"],["SDI1",108,"Ch.6 Summary"]] },

 { short:"Lỗi: quorum lỏng, chung chỗ", tag:"8.5 Lỗi và cách sửa", cls:"fail", title:"Ghép đúng mảnh vẫn đọc ra giá trị cũ",
   scene: sceneKVFail,
   body: failBody({
     sym:`Ghi báo thành công, đọc ngay sau với W + R > N vẫn ra giá trị cũ. Hoặc một sự cố ở một trung tâm dữ liệu làm mất cả ba bản của một khoá.`,
     cause:`Quorum lỏng nhận ghi ở các nút ngoài tập chủ, nên tập đọc và tập ghi không còn chắc giao nhau. Kleppmann: quorum lỏng thực ra không phải quorum, chỉ là bảo đảm dữ liệu nằm ở W nút nào đó. Với nút ảo, N điểm kế tiếp trên vòng có thể thuộc ít hơn N máy thật; và máy trong cùng trung tâm thường chết cùng lúc.`,
     fixes:[["Quorum chặt khi cần đúng", `chỉ tính các bản chủ vào W và R; Riak bật quorum lỏng mặc định, Cassandra và Voldemort tắt mặc định.`, `khi đứt mạng một phía không ghi được.`],
            ["Merkle sau khi mạng lành", `gợi ý về chủ, chống entropy bắt phần sót.`, `vẫn có khoảng thời gian đọc ra giá trị cũ.`],
            ["Rải qua nhiều nơi", `chọn máy thật khác nhau, ở nhiều trung tâm. Kleppmann: Cassandra cho đặt số bản ở mỗi trung tâm; có vài bản mỗi nơi thì khách chỉ chờ quorum trong trung tâm của mình.`, `chép xa thì chậm, thường làm không đồng bộ.`]],
     after: note("tip", `Xu viết W + R > N "đảm bảo nhất quán mạnh". Kleppmann (bản Việt tr.265) liệt kê các trường hợp biên làm điều đó sai, trong đó có quorum lỏng; nên coi N, W, R là núm chỉnh xác suất, không phải bảo đảm.`) }),
   src:[["DBI",268,"Ch.12 ví dụ {A, D, E} và {B, C}"],["DBI",256,"Ch.11 Tunable Consistency"],D5(203,"Ch.5 Limitations of Quorum Consistency",265),D5(205,"Ch.5 Sloppy Quorums and Hinted Handoff",268),D5(206,"Ch.5 Multi-datacenter operation",268),["SDI1",94,"Ch.6 nút ảo, trung tâm dữ liệu"],["SDI1",103,"Ch.6 Handling data center outage"]] },

 { short:"Tự kiểm tra", tag:"Ôn tập", cls:"", title:"Tự kiểm tra Chương 8",
   html: quizHTML,
   body:`<p>Mười hai câu chốt lại chương, mỗi câu gắn với một lỗi đã gặp. Chọn đáp án để xem giải thích và chỗ đọc trong sách.</p>`
     + lab(`Dựng Cassandra ba nút bằng Docker, keyspace với hệ số sao chép 3. Dừng một nút, ghi vài nghìn dòng với <code>CONSISTENCY ONE</code>, xem <code>nodetool listpendinghints</code> trên nút còn sống; bật nút lại và thấy gợi ý được phát. Sau đó dừng nút lâu hơn hạn gợi ý, bật lại, đọc với <code>CONSISTENCY ONE</code> ở nút đó để thấy dữ liệu thiếu, rồi chạy <code>nodetool repair</code> (so cây Merkle) và đọc lại.`)
     + lab(`Viết một G-Counter khoảng 30 dòng (Go hoặc Python): ba bản, mỗi bản tăng ngẫu nhiên, gộp theo mọi thứ tự hoán vị và kiểm tra cùng kết quả. Rồi viết một PN-Counter, mô phỏng hai bên cùng bán vé cuối khi đứt mạng để thấy số âm.`)
     + note("tip", `<b>Chương sau.</b> Chương 9 nói về phân vùng: chia dữ liệu theo khoảng hay theo băm, băm nhất quán và nút ảo, chỉ mục phụ, cân bằng lại và định tuyến yêu cầu.`),
   src:[["DBI",264,"Ch.12 Anti-Entropy and Dissemination"],["DBI",259,"Ch.11 CRDT"],D5(199,"Ch.5 Leaderless Replication",259),["DS",189,"§4.5 Epidemic Protocols, chống entropy đẩy, kéo"],["SDI1",87,"Ch.6 Design a Key-Value Store"]] },
];
const LEARN = [["Sửa khi đọc", 1], ["Cây Merkle", 3], ["Vector bitmap", 5], ["CRDT", 7], ["KV kiểu Dynamo", 9]];
