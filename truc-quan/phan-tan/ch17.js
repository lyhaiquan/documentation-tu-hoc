"use strict";
/* ch17.js: Chương 17, Thiết kế hệ thống phân tán (tổng hợp).
   Mỗi đơn vị (17.1–17.6) có hai bước: bước khái niệm, rồi bước "Lỗi và cách sửa".
   Nguồn chính: SDI1 = Alex Xu, System Design Interview tập 1, Ch.1, 2, 4, 10, 11, 12 (bản Việt, song ngữ trùng trang);
   DDIA = Kleppmann ấn bản 1, Ch.10 Batch Processing (bản Việt ấn bản 2 viết lại thành Ch.11, chỉ ghi trang Việt cho mục còn có);
   DBI = Petrov Ch.13 (Spanner). Trang sách là trang PDF.
   Không nhắc lại phần đã dạy: khoá nóng và băm nhất quán (9.1, 9.2), sinh ID (9.7), ngữ nghĩa giao tin (2.3, 14.5),
   heartbeat (4.1), ZooKeeper (5.5), TrueTime (3.6), 2PC trên nhóm Paxos (10.8).
   Không đặt tên toàn cục trùng thuộc tính của window (top, name, status, parent, self, location…). */

/* =====================================================================
   17.1 Từ một máy tới hàng triệu người dùng
   ===================================================================== */
const SC1 = {U:[80, 170, "người dùng", 32], D:[260, 60, "DNS", 26], W:[260, 250, "web", 26], B:[440, 250, "CSDL", 28]};
const SC2 = {U:[60, 170, "người dùng", 30], LB:[180, 170, "LB", 24], W1:[310, 80, "web 1", 26], W2:[310, 260, "web 2", 26],
             M:[450, 80, "chủ", 26], S:[450, 260, "phụ", 26]};
const SC3 = {U:[70, 170, "người dùng", 30], CDN:[230, 55, "CDN", 26], W:[240, 250, "web", 26], C:[420, 140, "cache", 26], B:[430, 280, "CSDL", 26]};
const sceneScale = () => {
  const one = V3("graph", {nodes: SC1, edges:[["U", "D"], ["U", "W"], ["W", "B"]], directed: true});
  const two = V3("graph", {nodes: SC2, edges:[["U", "LB"], ["LB", "W1"], ["LB", "W2"], ["W1", "M"], ["W2", "S"], ["M", "S"]], directed: true});
  const three = V3("graph", {nodes: SC3, edges:[["U", "CDN"], ["U", "W"], ["W", "C"], ["W", "B"]], directed: true});
  return mix3({
    idleTitle:"Lớn dần từng bước", tick: 3000,
    idle:"Alex Xu (SDI1 Ch.1) đi từ một máy chủ chạy tất cả, rồi thêm từng mảnh khi người dùng tăng. Mỗi mảnh là một cơ chế đã học ở các chương trước.",
    acts:[
      {t:"Một máy, rồi tách CSDL", view: one, beats:[
        {pk:[["U", "D", "", "accent", 0], ["D", "U", "", "accent", 1]], e:{"U-D":{tone:"accent", text:"hỏi IP"}},
         cap:`Người dùng hỏi DNS để đổi tên miền ra địa chỉ IP. DNS thường là dịch vụ thuê ngoài.`},
        {pk:[["U", "W", "", "accent", 0], ["W", "B", "", "violet", 1]], n:{B:{tone:"green"}}, e:{"U-W":{tone:"accent", text:"HTTP"}},
         cap:`Yêu cầu HTTP tới thẳng máy web. Khi đông lên, tách CSDL ra máy riêng: tầng web và tầng dữ liệu mở rộng độc lập.`}]},
      {t:"Cân bằng tải và nhân bản CSDL", view: two, beats:[
        {pk:[["U", "LB", "", "accent", 0], ["LB", "W1", "", "accent", 1], ["LB", "W2", "", "accent", 1]],
         cap:`Thêm bộ cân bằng tải (LB). Người dùng chỉ thấy IP công khai của LB; các máy web nói chuyện bằng IP nội bộ.`},
        {pk:[["W1", "M", "", "violet", 0], ["W2", "S", "", "green", 0], ["M", "S", "", "violet", 1]], e:{"W1-M":{tone:"violet", text:"ghi"}, "W2-S":{tone:"green", text:"đọc"}, "M-S":{tone:"violet", text:"chép"}},
         cap:`CSDL chủ nhận mọi lần ghi, các bản phụ nhận bản chép và phục vụ đọc. Đọc nhiều hơn ghi nên thường có nhiều bản phụ (Chương 6).`},
        {n:{W1:{tone:"red", t:"✕"}}, e:{"LB-W1":{cut:true}}, pk:[["LB", "W2", "", "green", 0]],
         cap:`Web 1 sập: LB dồn hết sang web 2. Thêm máy thì chỉ việc cho vào nhóm, LB tự chia.`}]},
      {t:"Cache, CDN, web không trạng thái", view: three, beats:[
        {pk:[["U", "CDN", "", "accent", 0]], e:{"U-CDN":{tone:"accent", text:"ảnh, JS"}},
         cap:`Tệp tĩnh (ảnh, JS, CSS) đi từ máy CDN gần người dùng nhất. CDN chưa có thì lấy từ máy gốc rồi giữ tới khi hết TTL.`},
        {pk:[["U", "W", "", "accent", 0], ["W", "C", "", "amber", 1], ["W", "B", "", "violet", 2]], e:{"W-C":{tone:"amber", text:"trượt"}, "W-B":{tone:"violet", text:"đọc"}},
         cap:`Cache-aside (sách của Xu gọi là read-through): máy web hỏi cache trước; trượt thì đọc CSDL rồi ghi vào cache cho lần sau.`},
        {n:{C:{tone:"green"}}, tg:[["W", "không giữ phiên", "green", 1]],
         cap:`Phiên đăng nhập để ở kho chung, không nằm trên máy web. Máy web nào cũng phục vụ được mọi người, nên tự thêm bớt máy theo tải.`}]},
    ]});
};

const SF1 = {U:[70, 170, "khách A", 30], LB:[200, 170, "LB", 24], W1:[350, 80, "web 1", 26], W2:[350, 260, "web 2", 26]};
const SF2 = {...SF1, P:[470, 170, "kho phiên", 30]};
const SF3 = {W:[80, 170, "web", 26], C:[260, 80, "cache", 26], B:[420, 220, "CSDL", 28]};
const SF4 = {W:[80, 170, "web", 26], C1:[250, 60, "cache 1", 28], C2:[250, 280, "cache 2", 28], B:[430, 170, "CSDL", 28]};
const sceneScaleFail = () => {
  const sticky = V3("graph", {nodes: SF1, edges:[["U", "LB"], ["LB", "W1"], ["LB", "W2"]], directed: true});
  const shared = V3("graph", {nodes: SF2, edges:[["U", "LB"], ["LB", "W1"], ["LB", "W2"], ["W1", "P"], ["W2", "P"]], directed: true});
  const hot = V3("chart", {x:[0, 6], y:[0, 10], xl:"shard →", yl:"↑ lượt đọc mỗi giây", xt:[[1, "0"], [2, "1"], [3, "2"], [4, "3"]], yt:[]});
  const oneC = V3("graph", {nodes: SF3, edges:[["W", "C"], ["W", "B"]], directed: true});
  const twoC = V3("graph", {nodes: SF4, edges:[["W", "C1"], ["W", "C2"], ["W", "B"]], directed: true});
  return mix3({
    idleTitle:"Mở rộng mà vẫn kẹt", tick: 3100,
    idle:"Ba chỗ hay kẹt khi hệ lớn lên: phiên nằm trên một máy web, một shard gánh người nổi tiếng, và một máy cache duy nhất.",
    acts:[
      {fail:true, t:"Lỗi 1 · phiên nằm trên máy web", view: sticky, beats:[
        {pk:[["U", "LB", "", "accent", 0], ["LB", "W1", "", "accent", 1]], tg:[["W1", "phiên của A", "accent", 1]],
         cap:`A đăng nhập qua web 1, phiên lưu trong bộ nhớ web 1. LB phải gửi mọi yêu cầu của A tới web 1 (sticky session).`},
        {n:{W1:{tone:"red", t:"✕"}}, e:{"LB-W1":{cut:true}}, pk:[["LB", "W2", "", "red", 0]], tg:[["W2", "không biết A", "red", 1]],
         cap:`Web 1 sập. Yêu cầu sang web 2, mà web 2 không có phiên của A: A bị đăng xuất. Thêm bớt máy cũng khó vì phiên dính vào máy.`}]},
      {fix:true, t:"Cách 1 · phiên vào kho chung", view: shared, beats:[
        {n:{W1:{tone:"red", t:"✕"}}, e:{"LB-W1":{cut:true}}, pk:[["LB", "W2", "", "green", 0], ["W2", "P", "", "green", 1]], tg:[["W2", "đọc phiên A", "green", 2]],
         cap:`Phiên để ở kho chung (Redis, NoSQL). Máy web nào cũng đọc được phiên của A. Cái giá: mỗi yêu cầu thêm một lần đọc kho, và kho phiên phải nhân bản.`}]},
      {fail:true, t:"Lỗi 2 · shard của người nổi tiếng", view: hot, beats:[
        {bar:{a:[1, 2, "accent", "", 30], b:[2, 2.4, "accent", "", 30], c:[3, 9.4, "red", "quá tải", 30], d:[4, 2.2, "accent", "", 30]}, hl:{cap:[6, "sức chịu", "amber"]},
         cap:`Chia theo user_id % 4. Ba người nổi tiếng rơi cùng shard 2: lượt đọc dồn vào đó, vượt sức chịu của máy.`}]},
      {fix:true, t:"Cách 2 · tách shard cho khoá nóng", view: hot, beats:[
        {bar:{a:[1, 2.4, "accent", "", 30], b:[2, 2.6, "accent", "", 30], c:[3, 3, "green", "", 30], d:[4, 2.4, "accent", "", 30], e:[5, 5.2, "green", "riêng", 30]}, hl:{cap:[6, "", "amber"]},
         cap:`Tách người nổi tiếng ra shard riêng, có khi mỗi người một shard và chia tiếp. Cái giá: phải biết trước khoá nào nóng (9.1).`}]},
      {fail:true, t:"Lỗi 3 · một máy cache duy nhất", view: oneC, beats:[
        {pk:[["W", "C", "", "green", 0]], e:{"W-C":{tone:"green", text:"trúng"}},
         cap:`Đa số lượt đọc trúng cache, CSDL nhàn.`},
        {n:{C:{tone:"red", t:"✕"}}, e:{"W-C":{cut:true, text:""}}, pk:[["W", "B", "", "red", 0]], tg:[["B", "ngập đọc", "red", 1]],
         cap:`Máy cache sập, mất sạch dữ liệu trong RAM. Mọi lượt đọc đổ thẳng vào CSDL: cache là điểm hỏng duy nhất.`}]},
      {fix:true, t:"Cách 3 · nhiều cache, dư bộ nhớ", view: twoC, beats:[
        {n:{C1:{tone:"red", t:"✕"}}, e:{"W-C1":{cut:true}}, pk:[["W", "C2", "", "green", 0]], e:{"W-C2":{tone:"green", text:"trúng"}},
         cap:`Nhiều máy cache, đặt ở nhiều trung tâm dữ liệu, và cấp dư bộ nhớ vài phần trăm. Mất một máy chỉ mất một phần. Cái giá: thêm máy, và giữ cache khớp CSDL khó hơn.`}]},
    ]});
};

/* =====================================================================
   17.2 Ước lượng nhanh
   ===================================================================== */
const sceneEst = () => {
  const lat = V3("chart", {x:[0, 6], y:[0, 9], xl:"thao tác →", yl:"↑ thời gian (thang log)",
                           xt:[], yt:[[3, "1 µs"], [6, "1 ms"], [9, "1 s"]]});
  const tw = V3("grid", {rows:["DAU", "QPS", "QPS đỉnh", "media/ngày", "5 năm"], cols:["kết quả"], X0:240, cw:150, ch:30, gy:8, Y0:100, size:13});
  const nines = V3("grid", {rows:["99%", "99,9%", "99,99%", "99,999%"], cols:["mất/năm"], X0:240, cw:150, ch:32, gy:10, Y0:110, size:13});
  return mix3({
    idleTitle:"Tính nhẩm trước khi vẽ", tick: 3000,
    idle:"Jeff Dean: ước lượng trên mặt sau phong bì dùng thí nghiệm trong đầu và vài con số hiệu năng quen thuộc, để biết thiết kế nào đáp ứng được yêu cầu (SDI1 Ch.2).",
    acts:[
      {t:"Con số độ trễ cần thuộc", view: lat, beats:[
        {bar:{a:[1, 0.3, "accent", "L1", 30], b:[2, 2, "accent", "RAM", 30], c:[3, 5.4, "accent", "1 MB", 30]},
         cap:`Bảng 2-2 (số năm 2010). Tham chiếu cache L1 0,5 ns; đọc RAM 100 ns; đọc tuần tự 1 MB trong RAM 250 µs.`},
        {bar:{d:[4, 7, "red", "seek", 30], e:[5, 8.2, "red", "CA→NL", 30]},
         cap:`Một lần seek đĩa 10 ms; gói đi California–Hà Lan rồi về 150 ms. Mỗi vạch là gấp 1000 lần: RAM nhanh, đĩa chậm, xa thì chậm.`}]},
      {t:"Ước lượng QPS và dung lượng", view: tw, beats:[
        {c:{"0,0":["150 triệu", "accent"]},
         cap:`Giả định (số tập): 300 triệu người dùng mỗi tháng, 50% vào mỗi ngày, mỗi người 2 tweet, 10% có ảnh 1 MB, giữ 5 năm.`},
        {c:{"1,0":["≈ 3 500", "violet"], "2,0":["≈ 7 000", "violet"]}, cp:1,
         cap:`QPS = 150 triệu × 2 / 24 giờ / 3600 giây ≈ 3 500. Đỉnh lấy gấp đôi: ≈ 7 000.`},
        {c:{"3,0":["30 TB", "green"], "4,0":["≈ 55 PB", "green"]}, cp:1,
         cap:`Ảnh: 150 triệu × 2 × 10% × 1 MB = 30 TB mỗi ngày; nhân 365 × 5 ≈ 55 PB.`}]},
      {t:"Mấy số 9 là bao nhiêu phút", view: nines, beats:[
        {c:{"0,0":["3,65 ngày", "red"], "1,0":["8,77 giờ", "amber"]},
         cap:`Độ sẵn sàng đo bằng số chữ số 9. 99% nghĩa là mất 3,65 ngày mỗi năm; 99,9% còn 8,77 giờ. SLA của các nhà cung cấp đám mây từ 99,9% trở lên.`},
        {c:{"2,0":["52,6 phút", "accent"], "3,0":["5,26 phút", "green"]}, cp:1,
         cap:`Thêm mỗi số 9, thời gian chết chia 10: 99,99% còn 52,6 phút, 99,999% còn 5,26 phút mỗi năm.`}]},
    ]});
};

const sceneEstFail = () => {
  const day = V3("chart", {x:[0, 24], y:[0, 10], xl:"giờ trong ngày →", yl:"↑ yêu cầu mỗi giây", xt:[[0, "0h"], [12, "12h"]], yt:[]});
  const unit = V3("grid", {rows:["một ảnh", "số ảnh", "tổng"], cols:["ghi", "đúng"], X0:200, cw:100, ch:34, gy:10, Y0:115, size:13});
  const calc = V3("grid", {rows:["đề", "làm tròn", "kết quả"], cols:["phép tính"], X0:240, cw:150, ch:34, gy:10, Y0:115, size:13});
  const DAY = [[0, 2], [3, 1.4], [6, 2.2], [9, 5], [12, 6], [15, 5.2], [18, 6.6], [20, 8], [22, 5], [24, 2.4]];
  return mix3({
    idleTitle:"Tính đúng mà vẫn hỏng", tick: 3100,
    idle:"Ba cách làm hỏng một phép ước lượng mà SDI1 nhắc: chỉ lấy số trung bình, quên ghi đơn vị, và mất thời gian tính chính xác từng chữ số.",
    acts:[
      {fail:true, t:"Lỗi 1 · chỉ tính QPS trung bình", view: day, beats:[
        {ln:{a:[DAY, "accent", "", false, true]}, hl:{m:[4.2, "đủ cho TB", "red"]},
         cap:`Đặt máy vừa đủ cho QPS trung bình. Tải trong ngày không đều.`},
        {pt:{p:[20, 8, "nghẽn", "red", -18]},
         cap:`Buổi tối lượng truy cập gần gấp đôi trung bình. Hệ nghẽn đúng giờ đông người nhất.`}]},
      {fix:true, t:"Cách 1 · tính cả QPS đỉnh", view: day, beats:[
        {ln:{a:[DAY, "accent", "", false, false]}, hl:{m:[8.6, "đỉnh ≈ 2 × TB", "green"]},
         cap:`Ước lượng cả QPS đỉnh (SDI1 lấy gấp đôi) và chọn số máy theo đỉnh. Cái giá: phần lớn thời gian máy chạy dưới sức.`}]},
      {fail:true, t:"Lỗi 2 · quên ghi đơn vị", view: unit, beats:[
        {c:{"0,0":["5", "red"], "1,0":["30 tr", "accent"], "2,0":["150 ?", "red"]},
         cap:`Ghi "5" mà không rõ 5 KB hay 5 MB. Ba bước sau, tổng ra "150" mà không biết là gì.`}]},
      {fix:true, t:"Cách 2 · số nào cũng kèm đơn vị", view: unit, beats:[
        {c:{"0,0":["5", "red"], "1,0":["30 tr", "accent"], "2,0":["150 ?", "red"], "0,1":["5 MB", "green"], "1,1":["30 tr", "green"], "2,1":["150 TB", "green"]},
         cap:`Viết "5 MB" ngay từ đầu, và viết giả định ra giấy để đối chiếu. 30 triệu × 5 MB = 150 TB. Cái giá: chậm hơn vài giây.`}]},
      {fail:true, t:"Lỗi 3 · tính chi li từng chữ số", view: calc, beats:[
        {c:{"0,0":["99987/9,1", "red"]},
         cap:`Ngồi chia 99987 cho 9,1 cho thật đúng. Mất thời gian, dễ sai, mà chẳng ai cần độ chính xác đó.`}]},
      {fix:true, t:"Cách 3 · làm tròn rồi mới tính", view: calc, beats:[
        {c:{"0,0":["99987/9,1", "accent"], "1,0":["10⁵ / 10", "green"], "2,0":["≈ 10 000", "green"]},
         cap:`Làm tròn thành 100 000 / 10. Quá trình quan trọng hơn kết quả. Cái giá: sai số vài chục phần trăm, đủ để chọn thiết kế.`}]},
    ]});
};

/* =====================================================================
   17.3 Rate limiter phân tán
   ===================================================================== */
const RLN = {K:[70, 170, "khách", 28], M:[240, 170, "giới hạn", 30], R:[240, 40, "Redis", 26], A:[430, 170, "API", 28]};
const sceneRL = () => {
  const tb = V3("chart", {x:[0, 2.3], y:[0, 5], xl:"phút →", yl:"↑ số token trong thùng", xt:[[1, "1"], [2, "2"]], yt:[[4, "4"]]});
  const algos = V3("grid", {rows:["token", "rò rỉ", "cửa sổ cố", "nhật ký", "đếm trượt"], cols:["mạnh ở"], X0:240, cw:150, ch:30, gy:8, Y0:100, size:13});
  const arch = V3("graph", {nodes: RLN, edges:[["K", "M"], ["M", "R"], ["M", "A"]], directed: true});
  const T1 = [[0, 4], [0.17, 4], [0.17, 1], [0.33, 1], [0.33, 0]], T2 = T1.concat([[1, 0], [1, 4], [1.17, 4], [1.17, 3], [2, 3]]);
  return mix3({
    idleTitle:"Chặn bớt yêu cầu thừa", tick: 3000,
    idle:"Rate limiter giới hạn số yêu cầu một khách gửi trong một khoảng thời gian, chặn phần vượt. Mục đích: chống DoS, giảm chi phí, giữ máy chủ khỏi quá tải (SDI1 Ch.4).",
    acts:[
      {t:"Thùng token: cạn dần, đầy lại", view: tb, beats:[
        {ln:{a:[T1, "accent", "", false, true]}, hl:{cap:[4, "sức chứa 4", "amber"]},
         cap:`Thùng chứa tối đa 4 token, mỗi phút được nạp 4. Mỗi yêu cầu lấy một token. Ba yêu cầu tới cùng lúc: còn 1.`},
        {pt:{x:[0.33, 0, "bị chặn", "red", -18]},
         cap:`Hai yêu cầu nữa: một qua, một bị chặn vì thùng rỗng, trả về HTTP 429.`},
        {ln:{a:[T2, "accent", "", false, false]},
         cap:`Hết phút, thùng được nạp đầy lại. Còn token là cho qua, nên cho phép bùng ngắn. Amazon và Stripe dùng thuật toán này.`}]},
      {t:"Năm thuật toán", view: algos, beats:[
        {c:{"0,0":["cho bùng", "accent"], "1,0":["ra đều", "accent"]},
         cap:`Thùng token cho bùng ngắn. Thùng rò rỉ là hàng đợi FIFO xả với tốc độ cố định: đầu ra đều, Shopify dùng.`},
        {c:{"2,0":["dễ, gọn", "violet"], "3,0":["chính xác", "violet"]}, cp:1,
         cap:`Cửa sổ cố định đếm theo từng phút tròn: gọn nhưng lọt ở mép. Nhật ký cửa sổ trượt lưu từng mốc thời gian: chính xác, tốn bộ nhớ.`},
        {c:{"4,0":["gọn, mượt", "green"]}, cp:1,
         cap:`Đếm cửa sổ trượt ước lượng: yêu cầu phút này + phút trước × phần chồng. Cloudflare đo: chỉ 0,003% trong 400 triệu yêu cầu bị xử sai.`}]},
      {t:"Kiến trúc: middleware và Redis", view: arch, beats:[
        {pk:[["K", "M", "", "accent", 0], ["M", "R", "", "violet", 1]], e:{"M-R":{tone:"violet", text:"INCR"}},
         cap:`Bộ đếm để trong Redis: nhanh, có hết hạn. INCR tăng bộ đếm, EXPIRE đặt thời gian sống. Quy tắc nằm trong tệp cấu hình, worker nạp vào cache.`},
        {pk:[["M", "A", "", "green", 0]],
         cap:`Chưa tới ngưỡng thì chuyển tới API.`},
        {pk:[["M", "K", "", "red", 0]], tg:[["K", "429", "red", 1]],
         cap:`Vượt ngưỡng: trả 429 kèm header X-Ratelimit-Remaining, -Limit, -Retry-After để khách biết khi nào thử lại.`}]},
    ]});
};

const RLF = {K1:[80, 170, "khách 1", 28], L1:[280, 70, "bộ 1", 26], L2:[280, 270, "bộ 2", 26]};
const RLX = {...RLF, R:[460, 170, "Redis", 28]};
const sceneRLFail = () => {
  const win = V3("chart", {x:[0, 2.3], y:[0, 2], xl:"thời gian →", yl:"↑ yêu cầu", xt:[[0, "2:00"], [1, "2:01"], [2, "2:02"]], yt:[]});
  const race = V3("seq", {lanes:[["Luồng 1"], ["Redis"], ["Luồng 2"]], T:10, X0:110, gap:92});
  const sync = V3("graph", {nodes: RLF, edges:[["K1", "L1"], ["K1", "L2"]], directed: true});
  const cent = V3("graph", {nodes: RLX, edges:[["K1", "L1"], ["K1", "L2"], ["L1", "R"], ["L2", "R"]], directed: true});
  const B1 = {}, B2 = {}, B3 = {};
  [0.6, 0.67, 0.74, 0.81, 0.88].forEach((x, i) => { B1["a" + i] = [x, 1, "accent", "", 8]; });
  [1.08, 1.15, 1.22, 1.29, 1.36].forEach((x, i) => { B2["b" + i] = [x, 1, "red", "", 8]; B3["b" + i] = [x, 0.5, "red", "", 8]; });
  return mix3({
    idleTitle:"Đếm sai thì chặn sai", tick: 3100,
    idle:"Ba cách một bộ giới hạn đếm sai: lọt ở mép cửa sổ, hai luồng cùng đọc bộ đếm, và nhiều bộ giới hạn đếm riêng mà không đồng bộ.",
    acts:[
      {fail:true, t:"Lỗi 1 · cửa sổ cố định lọt ở mép", view: win, beats:[
        {bar:{...B1}, vl:{m:[1, "", "amber"]},
         cap:`Giới hạn 5 yêu cầu mỗi phút, đếm lại từ đầu lúc 2:01. Năm yêu cầu dồn vào cuối phút trước.`},
        {bar:{...B1, ...B2}, vband:{w:[0.5, 1.5, "red", "10 trong 1 phút"]},
         cap:`Năm yêu cầu nữa ngay đầu phút sau. Trong một phút bất kỳ từ 2:00:30 tới 2:01:30 có 10 yêu cầu lọt qua, gấp đôi giới hạn.`}]},
      {fix:true, t:"Cách 1 · đếm theo cửa sổ trượt", view: win, beats:[
        {bar:{...B1, ...B3}, vband:{w:[0.36, 1.36, "green", "1 phút gần nhất"]},
         cap:`Nhật ký cửa sổ trượt: xét một phút gần nhất tính từ mỗi yêu cầu. Đã đủ 5 nên năm yêu cầu sau bị chặn. Cái giá: lưu mốc thời gian của mọi yêu cầu, tốn bộ nhớ.`}]},
      {fail:true, t:"Lỗi 2 · hai luồng cùng đọc 3", view: race, beats:[
        {msg:[[0, 1.2, 1, 2.0, "đọc", "accent"], [2, 1.6, 1, 2.4, "đọc", "accent"], [1, 3.0, 0, 3.8, "3", "accent"], [1, 3.4, 2, 4.2, "3", "accent"]],
         cap:`Bộ đếm đang là 3. Hai luồng cùng đọc trước khi bên nào kịp ghi.`},
        {msg:[[0, 5.4, 1, 6.2, "ghi 4", "red"], [2, 5.8, 1, 6.6, "ghi 4", "red"]], tg:[[1, 7.2, "4, đúng ra 5", "red", 1]],
         cap:`Mỗi luồng tự cộng 1 rồi ghi 4. Mất một lần đếm: đọc, kiểm, ghi là ba bước tách rời.`}]},
      {fix:true, t:"Cách 2 · tăng, kiểm trong một lệnh", view: race, beats:[
        {msg:[[0, 1.4, 1, 2.2, "script", "green"], [1, 3.0, 0, 3.8, "4 ✓", "green"]],
         cap:`Gói đọc, kiểm, tăng vào một script Lua chạy nguyên khối trong Redis (hoặc dùng sorted set).`},
        {msg:[[2, 4.6, 1, 5.4, "script", "green"], [1, 6.2, 2, 7.0, "5 ✓", "green"]],
         cap:`Luồng 2 thấy kết quả của luồng 1. Không dùng khoá vì khoá làm chậm cả hệ. Cái giá: logic giới hạn phải viết bằng Lua.`}]},
      {fail:true, t:"Lỗi 3 · mỗi bộ giới hạn đếm riêng", view: sync, beats:[
        {pk:[["K1", "L1", "", "accent", 0]], tg:[["L1", "khách 1: 1", "accent", 1]],
         cap:`Có hai máy giới hạn. Tầng web không trạng thái nên yêu cầu của khách 1 có thể tới bất kỳ máy nào.`},
        {pk:[["K1", "L2", "", "red", 0]], tg:[["L2", "khách 1: 1", "red", 1]],
         cap:`Bộ 2 không biết khách 1 đã gửi gì ở bộ 1. Mỗi bộ đếm một nửa, khách gửi được gấp đôi giới hạn.`}]},
      {fix:true, t:"Cách 3 · bộ đếm để ở kho chung", view: cent, beats:[
        {pk:[["K1", "L1", "", "accent", 0], ["L1", "R", "", "green", 1]],
         cap:`Không dùng sticky session (không mở rộng được). Mọi máy giới hạn đọc ghi cùng một Redis.`},
        {pk:[["K1", "L2", "", "accent", 0], ["L2", "R", "", "green", 1]], tg:[["R", "khách 1: 2", "green", 2]],
         cap:`Bộ 2 thấy đúng số 2. Cái giá: mỗi yêu cầu thêm một lượt mạng tới Redis; ở nhiều trung tâm dữ liệu thì đồng bộ theo nhất quán cuối cùng.`}]},
    ]});
};

/* =====================================================================
   17.4 Chat và thông báo
   ===================================================================== */
const CHN = {A:[60, 60, "A", 24], C1:[190, 60, "chat 1", 28], C2:[330, 60, "chat 2", 28], B:[460, 60, "B", 24],
             ID:[110, 230, "cấp ID", 28], Q:[260, 200, "hàng đợi", 30], KV:[260, 300, "KV", 24], PN:[420, 230, "push", 26]};
const sceneChat = () => {
  const proto = V3("seq", {lanes:[["Khách"], ["Máy chủ"]], T:10, X0:110, gap:110});
  const flow = V3("graph", {nodes: CHN, edges:[["A", "C1"], ["C1", "ID"], ["C1", "Q"], ["Q", "KV"], ["Q", "C2"], ["C2", "B"], ["Q", "PN"]], directed: true, cam:{pitch: 1.3}});
  const fan = V3("grid", {rows:["đẩy khi ghi", "kéo khi đọc"], cols:["đọc feed", "sao lớn"], X0:200, cw:100, ch:34, gy:14, Y0:140, size:13});
  return mix3({
    idleTitle:"Máy chủ chủ động gửi tin", tick: 3000,
    idle:"HTTP do khách khởi xướng, nên bên nhận tin là phần khó. SDI1 Ch.12 so ba cách, rồi dựng luồng tin chat; Ch.10, 11 bàn thông báo và fan-out.",
    acts:[
      {t:"Hỏi dần, chờ lâu, WebSocket", view: proto, beats:[
        {msg:[[0, 0.6, 1, 1.2, "có gì?", "accent"], [1, 1.4, 0, 2.0, "không", "amber"], [0, 2.4, 1, 3.0, "", "accent"]],
         cap:`Polling: khách hỏi lại định kỳ. Phần lớn câu trả lời là "không", tốn tài nguyên máy chủ.`},
        {msg:[[0, 3.8, 1, 4.4, "chờ", "accent"], [1, 6.0, 0, 6.6, "tin", "green"]], span:[[1, 4.4, 6.0, "giữ kết nối", "amber"]],
         cap:`Long polling: máy chủ giữ kết nối tới khi có tin hoặc hết thời gian. Vẫn mở lại kết nối liên tục khi người dùng ít chat.`},
        {ev:[[0, 7.2, "nâng cấp", "violet"]], msg:[[1, 8.0, 0, 8.6, "tin", "green"], [0, 9.0, 1, 9.6, "tin", "green"]],
         cap:`WebSocket: bắt đầu là HTTP rồi nâng cấp, thành kết nối hai chiều giữ lâu, qua cổng 80 hoặc 443. Dùng cho cả gửi lẫn nhận.`}]},
      {t:"Một tin 1-1 đi qua đâu", view: flow, beats:[
        {pk:[["A", "C1", "", "accent", 0], ["C1", "ID", "", "violet", 1]],
         cap:`A gửi tin qua WebSocket tới máy chat 1. Máy chat xin một message_id tăng dần.`},
        {pk:[["C1", "Q", "", "accent", 0], ["Q", "KV", "", "violet", 1]], e:{"Q-KV":{tone:"violet", text:"lưu"}},
         cap:`Tin vào hàng đợi đồng bộ và được lưu vào kho key-value (lịch sử giữ mãi, đọc ghi xấp xỉ 1:1).`},
        {pk:[["Q", "C2", "", "green", 0], ["C2", "B", "", "green", 1]],
         cap:`B đang online: tin tới máy chat 2, nơi B giữ WebSocket. Dịch vụ tìm máy (ZooKeeper) đã chọn máy chat cho mỗi khách lúc đăng nhập.`},
        {n:{B:{tone:"muted", dash:true}}, e:{"C2-B":{cut:true}}, pk:[["Q", "PN", "", "amber", 0]], tg:[["PN", "đẩy thông báo", "amber", 1]],
         cap:`B offline: gửi thông báo đẩy. Lần sau B vào, mỗi thiết bị lấy các tin có ID lớn hơn cur_max_message_id của nó.`}]},
      {t:"Fan-out: đẩy hay kéo", view: fan, beats:[
        {c:{"0,0":["nhanh", "green"], "0,1":["nổ tải", "red"]},
         cap:`Đẩy khi ghi (push): bài mới chép ngay vào feed của từng người theo dõi. Đọc nhanh, nhưng người có hàng triệu người theo dõi làm nổ tải.`},
        {c:{"1,0":["chậm", "red"], "1,1":["nhẹ", "green"]}, cp:1,
         cap:`Kéo khi đọc (pull): dựng feed lúc người dùng mở trang. Không phí công cho người ít vào, nhưng đọc chậm. Thực tế lai: đẩy cho số đông, kéo cho người nổi tiếng.`}]},
    ]});
};

const FAN = {P:[250, 40, "sao", 30], W:[250, 150, "fanout", 30], F1:[70, 280, "", 18], F2:[160, 290, "", 18], F3:[250, 295, "", 18], F4:[340, 290, "", 18], F5:[430, 280, "", 18]};
const sceneChatFail = () => {
  const dup = V3("seq", {lanes:[["Dịch vụ"], ["Thông báo"], ["Điện thoại"]], T:10, X0:110, gap:92});
  const pres = V3("seq", {lanes:[["Điện thoại"], ["Presence"]], T:10, X0:110, gap:110});
  const fan = V3("graph", {nodes: FAN, edges:[["P", "W"], ["W", "F1"], ["W", "F2"], ["W", "F3"], ["W", "F4"], ["W", "F5"]], directed: true});
  const ALLF = ["F1", "F2", "F3", "F4", "F5"];
  return mix3({
    idleTitle:"Trùng, nhấp nháy, nổ fan-out", tick: 3100,
    idle:"Ba lỗi hay gặp: một thông báo tới hai lần, chấm online nhấp nháy khi mạng chập chờn, và một bài của người nổi tiếng làm nổ tầng fan-out.",
    acts:[
      {fail:true, t:"Lỗi 1 · thông báo tới hai lần", view: dup, beats:[
        {msg:[[0, 1.2, 1, 2.0, "#7", "accent"], [1, 2.6, 2, 3.4, "#7", "accent"]],
         cap:`Dịch vụ hoá đơn gửi sự kiện #7. Hệ thông báo chuyển tới điện thoại.`},
        {msg:[[0, 5.2, 1, 6.0, "#7 lại", "amber"], [1, 6.6, 2, 7.4, "#7", "red"]], tg:[[2, 7.4, "hai lần", "red", 1]],
         cap:`Dịch vụ không nhận được xác nhận nên gửi lại. Người dùng nhận cùng một thông báo hai lần. Hệ phân tán không hứa "đúng một lần" (2.3).`}]},
      {fix:true, t:"Cách 1 · khử trùng theo event ID", view: dup, beats:[
        {msg:[[0, 1.2, 1, 2.0, "#7", "accent"], [1, 2.6, 2, 3.4, "#7", "accent"], [0, 5.2, 1, 6.0, "#7 lại", "amber"]], ev:[[1, 6.6, "đã thấy #7", "green", 0, false]],
         cap:`Khi sự kiện tới, kiểm event ID đã thấy chưa; thấy rồi thì bỏ. Cái giá: phải lưu các ID đã thấy; vẫn còn ca hiếm bị trùng.`}]},
      {fail:true, t:"Lỗi 2 · chấm online nhấp nháy", view: pres, beats:[
        {ev:[[1, 1.4, "online", "green"], [1, 3.0, "offline", "red", 0, false], [1, 4.6, "online", "green"], [1, 6.2, "offline", "red", 0, false], [1, 7.8, "online", "green"]],
         cap:`Đánh dấu offline mỗi khi mất kết nối, online khi nối lại. Đi qua đường hầm, mạng chập chờn: bạn bè thấy chấm xanh tắt bật liên tục.`}]},
      {fix:true, t:"Cách 2 · heartbeat, 30 s mới tắt", view: pres, beats:[
        {msg:[[0, 1.0, 1, 1.6, "♥", "green"], [0, 2.4, 1, 3.0, "♥", "green"], [0, 3.8, 1, 4.4, "♥", "green"]],
         cap:`Điện thoại gửi heartbeat mỗi 5 giây. Mất kết nối ngắn thì vẫn coi là online.`},
        {span:[[1, 4.4, 9.0, "không có ♥ trong 30 s", "amber"]], ev:[[1, 9.4, "offline", "red"]],
         cap:`Không có heartbeat trong x = 30 giây mới đổi sang offline. Cái giá: trạng thái trễ tới 30 giây (heartbeat và timeout ở 4.1).`}]},
      {fail:true, t:"Lỗi 3 · người nổi tiếng đăng bài", view: fan, beats:[
        {pk:[["P", "W", "", "accent", 0]].concat(ALLF.map(f => ["W", f, "", "red", 1])), tg:[["P", "hàng triệu bản chép", "red", 2]],
         cap:`Đẩy khi ghi cho mọi người theo dõi. Một bài của người có hàng triệu người theo dõi thành hàng triệu lần ghi feed: khoá nóng.`}]},
      {fix:true, t:"Cách 3 · người nổi tiếng: kéo", view: fan, beats:[
        {pk:ALLF.map(f => [f, "P", "", "green", 0]), tg:[["P", "kéo khi đọc", "green", 1]],
         cap:`Không đẩy bài của người nổi tiếng. Người theo dõi kéo bài khi mở feed rồi trộn với phần đã đẩy. Cái giá: đọc feed chậm hơn một chút.`}]},
    ]});
};

/* =====================================================================
   17.5 Xử lý theo lô
   ===================================================================== */
const MR = {M1:[90, 60, "m1", 24], M2:[90, 170, "m2", 24], M3:[90, 280, "m3", 24], R1:[410, 60, "r1", 24], R2:[410, 170, "r2", 24], R3:[410, 280, "r3", 24]};
const MRE = [];
["M1", "M2", "M3"].forEach(m => ["R1", "R2", "R3"].forEach(r => MRE.push([m, r])));
const BC = {U:[250, 50, "users nhỏ", 34], M1:[90, 250, "m1", 24], M2:[250, 270, "m2", 24], M3:[410, 250, "m3", 24]};
const sceneBatch = () => {
  const mr = V3("graph", {nodes: MR, edges: MRE, directed: true, cam:{pitch: 1.3}});
  const join = V3("grid", {rows:["u104", "u104", "u104", "u173", "u173"], cols:["từ", "giá trị"], X0:200, cw:100, ch:30, gy:8, Y0:100, size:13});
  const bc = V3("graph", {nodes: BC, edges:[["U", "M1"], ["U", "M2"], ["U", "M3"]], directed: true});
  return mix3({
    idleTitle:"Một job đọc hết, ghi ra mới", tick: 3000,
    idle:"Xử lý theo lô (DDIA Ch.10): đầu vào lớn, cố định, không bị sửa; đầu ra là dữ liệu mới suy ra từ đầu vào. MapReduce là ví dụ dễ hiểu nhất.",
    acts:[
      {t:"Map, shuffle, reduce", view: mr, beats:[
        {n:{M1:{tone:"accent"}, M2:{tone:"accent"}, M3:{tone:"accent"}}, tg:[["M1", "đọc khối 1", "accent", 1]],
         cap:`Mỗi khối tệp trên HDFS có một map task, chạy ngay trên máy giữ khối đó. Mapper tách mỗi bản ghi thành cặp khoá, giá trị.`},
        {pk:MRE.map(([m, r]) => [m, r, "", "violet", 0]),
         cap:`Băm khoá để chọn reducer. Mỗi mapper ghi một tệp đã sắp xếp cho từng reducer; reducer tải các tệp đó về. Đó là shuffle.`},
        {n:{R1:{tone:"green"}, R2:{tone:"green"}, R3:{tone:"green"}}, tg:[["R2", "trộn, reduce", "green", 1]],
         cap:`Reducer trộn các tệp đã sắp, nên mọi giá trị cùng khoá nằm liền nhau. Hàm reduce chạy một lần cho mỗi khoá, ghi kết quả lại HDFS.`}]},
      {t:"Join sắp-trộn theo user ID", view: join, beats:[
        {c:{"0,0":["hồ sơ", "violet"], "1,0":["xem", "accent"], "2,0":["xem", "accent"], "3,0":["hồ sơ", "violet"], "4,0":["xem", "accent"]},
         cap:`Một mapper đọc nhật ký lượt xem, một mapper đọc bản chép CSDL người dùng. Cả hai lấy user ID làm khoá.`},
        {c:{"0,1":["1990", "violet"], "1,1":["/a", "accent"], "2,1":["/b", "accent"], "3,1":["2001", "violet"], "4,1":["/a", "accent"]}, cp:1,
         cap:`Shuffle đưa mọi bản ghi cùng user tới cùng một lần gọi reduce; sắp phụ để hồ sơ đứng đầu. Reducer giữ năm sinh, ghép vào từng lượt xem.`}]},
      {t:"Broadcast hash join", view: bc, beats:[
        {pk:[["U", "M1", "", "violet", 0], ["U", "M2", "", "violet", 0], ["U", "M3", "", "violet", 0]],
         cap:`Nếu bảng người dùng đủ nhỏ để nằm trong RAM: mỗi mapper của bảng lớn nạp cả bảng nhỏ vào một bảng băm.`},
        {tg:[["M1", "tra băm", "green", 1], ["M3", "tra băm", "green", 1]], n:{M1:{tone:"green"}, M2:{tone:"green"}, M3:{tone:"green"}},
         cap:`Rồi duyệt bảng lớn và tra bảng băm. Không cần reducer, không cần sắp xếp. Nếu hai bên chia phân vùng giống nhau thì mỗi mapper chỉ nạp một phân vùng.`}]},
    ]});
};

const SK = {M1:[90, 80, "map", 26], M2:[90, 260, "map", 26], P:[260, 170, "CSDL", 30], WB:[440, 170, "web", 26]};
const SK2 = {M1:[70, 70, "map", 26], M2:[70, 270, "map", 26], F:[230, 170, "tệp mới", 30], P:[410, 170, "CSDL", 30], WB:[410, 300, "web", 26]};
const sceneBatchFail = () => {
  const skew = V3("chart", {x:[0, 6], y:[0, 10], xl:"reducer →", yl:"↑ thời gian chạy", xt:[[1, "r1"], [2, "r2"], [3, "r3"], [4, "r4"], [5, "r5"]], yt:[]});
  const direct = V3("graph", {nodes: SK, edges:[["M1", "P"], ["M2", "P"], ["WB", "P"]], directed: true});
  const bulk = V3("graph", {nodes: SK2, edges:[["M1", "F"], ["M2", "F"], ["F", "P"], ["WB", "P"]], directed: true});
  const det = V3("grid", {rows:["lần đầu", "tính lại"], cols:["mẫu chọn"], X0:240, cw:150, ch:34, gy:14, Y0:140, size:13});
  return mix3({
    idleTitle:"Job chạy mãi, ghi bẩn, tính lệch", tick: 3100,
    idle:"Ba lỗi của job theo lô: một khoá nóng giữ cả job, ghi thẳng vào CSDL đang phục vụ, và tính lại ra kết quả khác lần trước.",
    acts:[
      {fail:true, t:"Lỗi 1 · khoá nóng giữ cả job", view: skew, beats:[
        {bar:{a:[1, 2, "accent", "", 30], b:[2, 2.4, "accent", "", 30], c:[3, 9.2, "red", "người nổi tiếng", 30], d:[4, 2.2, "accent", "", 30], e:[5, 1.8, "accent", "", 30]},
         cap:`Mọi bản ghi cùng khoá về một reducer. Khoá của người nổi tiếng có hàng triệu bản ghi; job chỉ xong khi reducer chậm nhất xong.`}]},
      {fix:true, t:"Cách 1 · rải khoá nóng", view: skew, beats:[
        {bar:{a:[1, 3.4, "accent", "", 30], b:[2, 3.6, "green", "", 30], c:[3, 3.6, "green", "", 30], d:[4, 3.4, "green", "", 30], e:[5, 3, "accent", "", 30]},
         cap:`Skewed join: lấy mẫu tìm khoá nóng, gửi bản ghi của nó tới reducer ngẫu nhiên. Cái giá: phía kia của join phải chép tới các reducer đó.`}]},
      {fail:true, t:"Lỗi 2 · mapper ghi thẳng vào CSDL", view: direct, beats:[
        {pk:[["M1", "P", "", "red", 0], ["M2", "P", "", "red", 0], ["WB", "P", "", "accent", 0]], n:{P:{tone:"red"}},
         cap:`Mỗi bản ghi một lần gọi mạng, hàng trăm task cùng ghi: CSDL quá tải, web đọc chậm theo.`},
        {n:{M2:{tone:"red", t:"✕"}}, tg:[["P", "kết quả dở", "red", 1]],
         cap:`Job lỗi giữa chừng. Một nửa kết quả đã lộ ra cho người dùng, không rút lại được. Task chạy lại còn ghi trùng.`}]},
      {fix:true, t:"Cách 2 · dựng tệp mới, nạp cả khối", view: bulk, beats:[
        {pk:[["M1", "F", "", "accent", 0], ["M2", "F", "", "accent", 0]], tg:[["F", "trên HDFS", "accent", 1]],
         cap:`Job dựng một CSDL mới thành tệp trong thư mục đầu ra. Job lỗi thì bỏ tệp, không ai thấy gì.`},
        {pk:[["F", "P", "", "green", 0]], e:{"F-P":{tone:"green", text:"nạp"}}, tg:[["P", "đổi sang tệp mới", "green", 1]],
         cap:`Máy phục vụ chép tệp về, vẫn trả lời bằng tệp cũ, chép xong thì đổi nguyên khối; hỏng thì quay về tệp cũ (Voldemort). Cái giá: dữ liệu chỉ mới tới lần chạy gần nhất.`}]},
      {fail:true, t:"Lỗi 3 · tính lại ra kết quả khác", view: det, beats:[
        {c:{"0,0":["A, C, F", "accent"]},
         cap:`Một bước lấy mẫu ngẫu nhiên, kết quả đã gửi cho bước sau. Máy chạy bước đó chết, dữ liệu trung gian mất, Spark tính lại.`},
        {c:{"1,0":["B, C, E", "red"]}, cp:1,
         cap:`Lần tính lại chọn mẫu khác. Bước sau đang giữ dữ liệu cũ, giờ nhận thêm dữ liệu mới mâu thuẫn với nó.`}]},
      {fix:true, t:"Cách 3 · toán tử tất định", view: det, beats:[
        {c:{"0,0":["A, C, F", "accent"], "1,0":["A, C, F", "green"]},
         cap:`Lấy số ngẫu nhiên từ seed cố định; không dựa vào thứ tự duyệt bảng băm hay đồng hồ hệ thống. Cái giá: phải tìm ra mọi nguồn không tất định (16.3).`}]},
    ]});
};

/* =====================================================================
   17.6 Đọc một hệ thật
   ===================================================================== */
const HD = {NN:[250, 60, "NameNode", 34], C:[450, 60, "khách", 26], D1:[90, 250, "máy 1", 26], D2:[250, 270, "máy 2", 26], D3:[410, 250, "máy 3", 26]};
const HDE = [["NN", "D1"], ["NN", "D2"], ["NN", "D3"], ["C", "NN"], ["C", "D3"]];
const SP = {TC:[250, 60, "điều phối", 32], G1:[100, 240, "nhóm 1", 30], G2:[400, 240, "nhóm 2", 30]};
const sceneCase = () => {
  const hdfs = V3("graph", {nodes: HD, edges: HDE, directed: true, cam:{pitch: 1.3}});
  const map = V3("grid", {rows:["HDFS", "ZooKeeper", "Spanner", "Kafka"], cols:["ghép từ"], X0:240, cw:150, ch:32, gy:10, Y0:110, size:13});
  const sp = V3("graph", {nodes: SP, edges:[["TC", "G1"], ["TC", "G2"]], directed: true});
  return mix3({
    idleTitle:"Hệ thật ghép từ các mảnh", tick: 3000,
    idle:"Một hệ phân tán thật hiếm khi có cơ chế mới hoàn toàn. Nó ghép các mảnh của khoá này: nhân bản, đồng thuận, đồng hồ, phân vùng.",
    acts:[
      {t:"HDFS: một hệ tệp từ nhiều đĩa", view: hdfs, beats:[
        {tg:[["D1", "khối 7", "accent", 1], ["D3", "khối 7", "accent", 1]], n:{NN:{tone:"violet"}},
         cap:`Mỗi máy chạy một tiến trình phục vụ đĩa của nó. NameNode nhớ khối nào nằm trên máy nào. Mỗi khối có nhiều bản trên nhiều máy.`},
        {pk:[["C", "NN", "", "accent", 0], ["NN", "C", "", "violet", 1]], tg:[["C", "máy 1, 3", "violet", 2]],
         cap:`Khách hỏi NameNode chỗ của khối, rồi đọc thẳng từ máy giữ khối. Không cần phần cứng đặc biệt, chỉ cần mạng trung tâm dữ liệu thường.`},
        {pk:[["C", "D3", "", "green", 0]],
         cap:`HDFS là bản mã nguồn mở viết lại Google File System. Cụm lớn nhất có hàng chục nghìn máy, hàng trăm petabyte.`}]},
      {t:"Mỗi hệ ghép từ chương nào", view: map, beats:[
        {c:{"0,0":["6 + 17.5", "accent"], "1,0":["5 + 11", "violet"]},
         cap:`HDFS: nhân bản khối (Chương 6), là nền của job theo lô (17.5). ZooKeeper: phát tán thứ tự toàn phần (11.2), khoá, lease, fencing token (5.4, 5.5).`},
        {c:{"2,0":["3, 10, 11", "green"], "3,0":["14", "amber"]}, cp:1,
         cap:`Spanner: TrueTime (3.6), 2PC (10.5, 10.8), nhóm Paxos (11). Kafka: nhật ký phân vùng, nhân bản ISR (14.2).`}]},
      {t:"Spanner: 2PC trên các nhóm Paxos", view: sp, beats:[
        {pk:[["TC", "G1", "", "accent", 0], ["TC", "G2", "", "accent", 0]], tg:[["G1", "ghi qua Paxos", "violet", 1], ["G2", "ghi qua Paxos", "violet", 1]],
         cap:`Giao dịch nhiều shard: leader các nhóm Paxos làm 2PC với nhau, khoá hai pha để cô lập. Mỗi bước prepare, commit được ghi qua Paxos.`},
        {tg:[["TC", "chờ hết ε", "amber", 1]], pk:[["TC", "G1", "", "green", 2], ["TC", "G2", "", "green", 2]],
         cap:`Điều phối chọn mốc commit, chờ cho mốc đó chắc chắn đã qua (TrueTime) rồi mới báo. Nhóm Paxos thay cho từng nút nên 2PC không treo khi vài nút chết.`}]},
    ]});
};

const sceneCaseFail = () => {
  const lost = V3("graph", {nodes: HD, edges: HDE.concat([["D1", "D2"]]), directed: true, cam:{pitch: 1.3}, e0:{"D1-D2":{hide:true}}});
  const ec = V3("grid", {rows:["chép 3 bản", "mã xoá"], cols:["đĩa", "đọc"], X0:200, cw:100, ch:34, gy:14, Y0:140, size:13});
  const ec2 = V3("grid", {rows:["chép 3 bản", "mã xoá"], cols:["dùng cho"], X0:240, cw:150, ch:34, gy:14, Y0:140, size:13});
  return mix3({
    idleTitle:"Máy chết, mạng thành nút cổ chai", tick: 3100,
    idle:"Hai lỗi khi dùng hệ tệp phân tán: máy giữ khối chết giữa lúc đọc, và đổi sang mã xoá để tiết kiệm đĩa rồi mất lợi thế đọc tại chỗ.",
    acts:[
      {fail:true, t:"Lỗi 1 · máy giữ khối chết", view: lost, beats:[
        {pk:[["C", "D3", "", "accent", 0]], tg:[["D3", "khối 7", "accent", 1]],
         cap:`Khách đang đọc khối 7 từ máy 3.`},
        {n:{D3:{tone:"red", t:"✕"}}, e:{"C-D3":{cut:true}, "NN-D3":{cut:true}},
         cap:`Máy 3 chết, đĩa của nó không còn với tới được. Nếu khối chỉ có một bản thì phần tệp đó mất.`}]},
      {fix:true, t:"Cách 1 · đọc bản khác, chép bù", view: lost, n0:{D3:{tone:"red", t:"✕"}}, e0:{"C-D3":{cut:true}, "NN-D3":{cut:true}, "D1-D2":{hide:true}}, beats:[
        {pk:[["C", "D1", "", "green", 0]], tg:[["D1", "khối 7", "green", 1]],
         cap:`Khối có bản trên máy 1: khách đọc từ đó.`},
        {e:{"D1-D2":{hide:false, tone:"green", text:"chép"}}, pk:[["D1", "D2", "", "green", 0]], tg:[["D2", "bản mới", "green", 1]],
         cap:`Chép thêm một bản sang máy 2 cho đủ số bản. Cái giá: lưu ba bản là ba lần dung lượng, và chép bù tốn băng thông.`}]},
      {fail:true, t:"Lỗi 2 · mã xoá, mất đọc tại chỗ", view: ec, beats:[
        {c:{"0,0":["× 3", "amber"], "0,1":["cục bộ", "green"]},
         cap:`Chép 3 bản tốn gấp ba đĩa, nhưng task chạy ngay trên máy có bản sao và đọc đĩa cục bộ.`},
        {c:{"1,0":["ít hơn", "green"], "1,1":["mạng", "red"]}, cp:1,
         cap:`Đổi sang mã xoá (Reed–Solomon) để tiết kiệm đĩa. Giờ muốn đọc phải gom mảnh từ nhiều máy: mất lợi thế cục bộ, mạng thành nút cổ chai.`}]},
      {fix:true, t:"Cách 2 · chọn theo chỗ nghẽn", view: ec2, beats:[
        {c:{"0,0":["hay đọc", "green"], "1,0":["lưu lâu", "green"]},
         cap:`Dữ liệu job đọc nhiều thì chép bản để đọc tại chỗ; dữ liệu lưu lâu, ít đọc thì dùng mã xoá. Cái giá: hai cách lưu, phải quản lý chuyển giữa chúng.`}]},
    ]});
};

/* =====================================================================
   Ôn tập
   ===================================================================== */
function quizHTML(el){
  const Q = [
    ["Vì sao nên đưa phiên đăng nhập ra khỏi máy web?", ["Để tiết kiệm RAM", "Để máy web nào cũng phục vụ được mọi người: thêm bớt máy dễ, một máy chết không đăng xuất ai", "Để bỏ được bộ cân bằng tải"], 1, "SDI1 tr.20 đến 22: tầng web không trạng thái, tránh sticky session."],
    ["Ba người nổi tiếng rơi cùng một shard theo user_id % 4. Đây là vấn đề gì?", ["Bão trượt cache", "Khoá nóng (celebrity problem): một shard quá tải", "Mất dữ liệu"], 1, "SDI1 tr.30. Cách xử lý khoá nóng ở 9.1."],
    ["300 triệu người dùng mỗi tháng, 50% vào mỗi ngày, mỗi người 2 tweet. QPS khoảng bao nhiêu?", ["350", "3 500", "35 000"], 1, "150 triệu × 2 / 86 400 ≈ 3 500; đỉnh khoảng 7 000 (SDI1 tr.39)."],
    ["Độ sẵn sàng 99,99% cho phép mất bao lâu mỗi năm?", ["8,77 giờ", "52,6 phút", "5,26 phút"], 1, "SDI1 tr.38, Bảng 2-3."],
    ["Một lần seek đĩa so với một lần đọc RAM chậm hơn khoảng bao nhiêu?", ["10 lần", "1 000 lần", "100 000 lần"], 2, "10 ms so với 100 ns (SDI1 tr.36, Bảng 2-2)."],
    ["Giới hạn 5 yêu cầu mỗi phút, đếm theo phút tròn. Trong một phút bất kỳ có thể lọt bao nhiêu?", ["5", "10", "Không giới hạn"], 1, "SDI1 tr.59, Hình 4-9: lọt gấp đôi ở mép cửa sổ."],
    ["Hai luồng cùng đọc bộ đếm 3 rồi cùng ghi 4. Sửa thế nào mà không dùng khoá?", ["Thêm máy giới hạn", "Đọc, kiểm, tăng trong một script Lua chạy nguyên khối trong Redis (hoặc sorted set)", "Dùng sticky session"], 1, "SDI1 tr.66."],
    ["Có nhiều máy rate limiter. Vì sao không nên dùng sticky session để đếm đúng?", ["Vì sticky session không mở rộng được và không linh hoạt; nên để bộ đếm ở kho chung như Redis", "Vì sticky session chậm hơn Redis", "Vì Redis không hỗ trợ INCR"], 0, "SDI1 tr.66 đến 67, Hình 4-16."],
    ["Long polling sau bộ cân bằng tải round robin gặp vấn đề gì?", ["Không có vấn đề", "Máy nhận tin có thể không phải máy đang giữ kết nối với người nhận", "Không qua được tường lửa"], 1, "SDI1 tr.182. WebSocket cộng dịch vụ tìm máy chat giải quyết việc này."],
    ["Vì sao không dùng created_at để xếp thứ tự tin chat?", ["Vì hai tin có thể tạo cùng thời điểm; cần message_id duy nhất và tăng theo thời gian", "Vì created_at chiếm nhiều chỗ", "Vì KV không lưu được thời gian"], 0, "SDI1 tr.187 đến 189. ID cục bộ trong từng kênh là đủ; sinh ID toàn cục ở 9.7."],
    ["Join hai bảng lớn bằng MapReduce mà không gọi mạng cho từng bản ghi:", ["Mapper tra CSDL từ xa cho mỗi sự kiện", "Hai mapper cùng lấy user ID làm khoá; shuffle đưa hồ sơ và sự kiện cùng user về một lần gọi reduce", "Nạp cả hai bảng vào RAM"], 1, "DDIA tr.427 đến 428: sort-merge join, sắp phụ để hồ sơ đứng đầu."],
    ["Vì sao job theo lô không nên ghi thẳng vào CSDL production?", ["Vì CSDL không nhận ghi", "Chậm, làm quá tải CSDL, và job lỗi để lộ kết quả dở; nên dựng tệp mới rồi nạp và đổi nguyên khối", "Vì HDFS cấm"], 1, "DDIA tr.434 đến 435."],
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
   Nội dung các bước. SDI1 = Alex Xu tập 1 (bản Việt, song ngữ trùng trang).
   DDIA = Kleppmann ấn bản 1 Ch.10 (bản Việt ấn bản 2, Ch.11; mục không còn ở ấn bản 2 thì không ghi trang Việt).
   DBI = Petrov Ch.13. Trang sách là trang PDF.
   ===================================================================== */
const lab = html => note("lab", `<b>Thực hành.</b> ${html}`);
const failBody = ({sym, cause, fixes, after = ""}) =>
  note("fail", `<b>Biểu hiện.</b> ${sym}`) +
  `<h4 class="sec">Nguyên nhân</h4><p>${cause}</p>` +
  `<h4 class="sec">Cách khắc phục</h4><ol class="fixes">${fixes.map(([nm, how, cost], i) => `<li><b>Cách ${i + 1} · ${nm}.</b> ${how}${cost ? `<span class="cost">Cái giá: ${cost}</span>` : ""}</li>`).join("")}</ol>` + after;
const thin = html => note("deep", `<b>Nguồn mỏng.</b> ${html}`);
const D11 = (p, label, vi) => vi ? ["DDIA", p, label, {vi, viLabel:"Ch.11"}] : ["DDIA", p, label];
const X1 = (p, label) => ["SDI1", p, label];

const STEPS = [
 { short:"Từ 0 tới triệu", tag:"17.1 Kiến trúc", cls:"", title:"Từ một máy tới hàng triệu người dùng",
   scene: sceneScale,
   body:`<p>Alex Xu dựng một hệ từ một máy chủ chạy tất cả, rồi lần lượt thêm: tách <b>CSDL</b> khỏi máy web; <b>bộ cân bằng tải</b> trước nhiều máy web; <b>nhân bản CSDL</b> chủ, phụ (ghi vào chủ, đọc ở phụ); <b>cache</b> kiểu cache-aside (Xu gọi là read-through); <b>CDN</b> cho tệp tĩnh; tầng web <b>không trạng thái</b>; <b>nhiều trung tâm dữ liệu</b> với geoDNS; <b>hàng đợi tin</b> để tách các thành phần; nhật ký, số đo, tự động hoá; cuối cùng <b>chia shard</b> CSDL.</p>
     <p>Bản tóm tắt của chương: giữ tầng web không trạng thái; dư thừa ở mọi tầng; cache nhiều nhất có thể; hỗ trợ nhiều trung tâm dữ liệu; tệp tĩnh lên CDN; chia shard tầng dữ liệu; tách tầng thành các dịch vụ riêng; theo dõi hệ và tự động hoá.</p>
     <p>Mỗi bước là một chương đã học: nhân bản ở Chương 6, phân vùng và băm nhất quán ở Chương 9, hàng đợi ở 2.7 và Chương 14, nhiều leader ở nhiều trung tâm dữ liệu ở 6.5. Chương này nhìn chúng như các khối lắp ghép.</p>`
     + note("tip", `<b>Cache cần quyết bốn điều:</b> khi nào dùng (đọc nhiều, sửa ít), thời gian hết hạn (ngắn quá thì nạp lại liên tục, dài quá thì cũ), giữ khớp với CSDL (không cùng một giao dịch), và chính sách đuổi (LRU, LFU, FIFO).`),
   src:[X1(6,"Ch.1 Single server setup"),X1(8,"Ch.1 Database"),X1(10,"Ch.1 Load balancer"),X1(12,"Ch.1 Database replication"),X1(15,"Ch.1 Cache, các lưu ý"),X1(17,"Ch.1 CDN"),X1(20,"Ch.1 Stateless web tier"),X1(23,"Ch.1 Data centers"),X1(25,"Ch.1 Message queue"),X1(28,"Ch.1 Database scaling, sharding"),X1(32,"Ch.1 Millions of users and beyond")] },

 { short:"Lỗi: kẹt khi lớn", tag:"17.1 Lỗi và cách sửa", cls:"fail", title:"Mở rộng mà vẫn kẹt",
   scene: sceneScaleFail,
   body: failBody({
     sym:`Một máy web sập là một nhóm người bị đăng xuất; một shard quá tải trong khi các shard khác nhàn; một máy cache sập kéo CSDL sập theo.`,
     cause:`Trạng thái nằm trên một máy cụ thể thì máy đó không thay được (phiên dính máy web). Hàm chia shard rải đều khoá nhưng không rải đều tải: vài khoá nhận phần lớn lượt đọc. Cache một máy là điểm hỏng duy nhất, và dữ liệu cache nằm trong RAM nên khởi động lại là mất sạch.`,
     fixes:[["Đưa phiên ra kho chung", `máy web chỉ xử lý; phiên ở Redis, NoSQL hay CSDL. Máy web nào cũng phục vụ được, tự thêm bớt theo tải.`, `thêm một lượt đọc mỗi yêu cầu; kho phiên phải nhân bản.`],
            ["Shard riêng cho khoá nóng", `tách người nổi tiếng ra shard riêng, có thể chia tiếp. Khi phải chia lại shard thì dùng băm nhất quán (9.2).`, `phải biết trước khoá nào nóng; truy vấn nhiều shard và join khó hơn, thường phải phi chuẩn hoá.`],
            ["Nhiều cache, dư bộ nhớ", `nhiều máy cache ở nhiều trung tâm dữ liệu, cấp dư bộ nhớ vài phần trăm.`, `thêm máy; giữ cache khớp CSDL qua nhiều vùng càng khó.`]] }),
   src:[X1(20,"Ch.1 Stateful architecture, sticky session"),X1(21,"Ch.1 Stateless architecture"),X1(30,"Ch.1 resharding, celebrity problem, join"),X1(16,"Ch.1 cache là SPOF, dư bộ nhớ"),X1(15,"Ch.1 Consistency giữa cache và CSDL"),X1(13,"Ch.1 đẩy bản phụ lên làm chủ")] },

 { short:"Ước lượng", tag:"17.2 Mô hình", cls:"deep", title:"Ước lượng nhanh: độ trễ, QPS, dung lượng",
   scene: sceneEst,
   body:`<p>Trước khi chọn thiết kế, ước lượng xem cần bao nhiêu. Ba bộ số cần thuộc: <b>lũy thừa của 2</b> (KB, MB, GB, TB, PB), <b>độ trễ</b> các thao tác, và <b>độ sẵn sàng</b> tính bằng số chữ số 9.</p>
     <p>Bảng độ trễ của Jeff Dean (2010) có vài số đã cũ, nhưng tỷ lệ giữa chúng vẫn đúng. Kết luận: RAM nhanh, đĩa chậm; tránh seek đĩa; nén đơn giản thì nhanh, nên nén trước khi gửi qua Internet; gửi giữa các vùng mất thời gian.</p>
     <p>Các phép ước lượng hay gặp: QPS, QPS đỉnh, dung lượng lưu trữ, cache, số máy. Mẹo: làm tròn, viết giả định ra, ghi đơn vị cho mọi con số.</p>`
     + lab(`Ước lượng cho hệ chat ở 17.4: 50 triệu người dùng mỗi ngày, mỗi người 40 tin, mỗi tin 100 byte. Tính QPS, QPS đỉnh và dung lượng mỗi năm. Rồi tính bộ nhớ giữ kết nối: 1 triệu người online, mỗi kết nối 10 KB (SDI1 tr.185 ra khoảng 10 GB).`),
   src:[X1(34,"Ch.2 Back-of-the-envelope estimation"),X1(36,"Ch.2 Bảng 2-2 độ trễ"),X1(37,"Ch.2 kết luận từ bảng độ trễ"),X1(38,"Ch.2 Bảng 2-3 độ sẵn sàng"),X1(39,"Ch.2 ví dụ Twitter QPS và dung lượng"),X1(40,"Ch.2 Tips")] },

 { short:"Lỗi: ước lượng", tag:"17.2 Lỗi và cách sửa", cls:"fail", title:"Tính đúng mà vẫn hỏng",
   scene: sceneEstFail,
   body: failBody({
     sym:`Hệ đủ máy theo tính toán mà vẫn nghẽn mỗi tối; kết quả cuối không biết là KB hay TB; hết giờ mà mới tính xong một phép chia.`,
     cause:`Ước lượng theo trung bình bỏ qua đỉnh. Không ghi đơn vị thì nhầm lẫn dồn qua từng bước. Mục đích của ước lượng là chọn thiết kế, không phải ra số chính xác, nên tính chi li là phí công.`,
     fixes:[["Tính cả QPS đỉnh", `ước lượng đỉnh (SDI1 lấy gấp đôi trung bình) và chọn số máy theo đỉnh.`, `máy chạy dưới sức phần lớn thời gian.`],
            ["Ghi đơn vị và giả định", `mọi con số kèm đơn vị; viết danh sách giả định để đối chiếu.`, `thêm vài giây mỗi bước.`],
            ["Làm tròn", `99987 / 9,1 thành 100 000 / 10.`, `sai số vài chục phần trăm, chấp nhận được ở bước chọn thiết kế.`]] }),
   src:[X1(39,"Ch.2 Peek QPS = 2 × QPS"),X1(40,"Ch.2 Tips: làm tròn, giả định, đơn vị")] },

 { short:"Rate limiter", tag:"17.3 Cơ chế", cls:"", title:"Rate limiter phân tán",
   scene: sceneRL,
   body:`<p>Rate limiter chặn yêu cầu vượt ngưỡng, ví dụ tối đa 2 bài mỗi giây, 10 tài khoản mỗi ngày từ một IP. Đặt ở phía khách thì không tin được (khách giả mạo được), nên đặt ở máy chủ hoặc ở <b>API gateway</b> (15.6).</p>
     <p>Năm thuật toán: <b>thùng token</b> (sức chứa, tốc độ nạp; cho bùng ngắn), <b>thùng rò rỉ</b> (hàng đợi FIFO xả đều), <b>cửa sổ cố định</b> (gọn, lọt ở mép), <b>nhật ký cửa sổ trượt</b> (chính xác, tốn bộ nhớ), <b>đếm cửa sổ trượt</b> (ước lượng, gọn). Cần bao nhiêu thùng tuỳ quy tắc: mỗi API một thùng, mỗi IP một thùng, hoặc một thùng chung cho cả hệ.</p>
     <p>Bộ đếm để trong cache như Redis (<code>INCR</code>, <code>EXPIRE</code>), không để trong CSDL vì đĩa chậm. Quy tắc viết trong tệp cấu hình (ví dụ của Lyft). Bị chặn thì trả <b>429</b> và các header <code>X-Ratelimit-Remaining</code>, <code>-Limit</code>, <code>-Retry-After</code>; yêu cầu bị chặn có thể bỏ hoặc đưa vào hàng đợi xử lý sau. Còn có giới hạn cứng và mềm, và giới hạn ở tầng IP bằng iptables.</p>`
     + lab(`Viết thùng token bằng Go cho một máy, rồi chuyển bộ đếm sang Redis bằng một script Lua. Chạy hai bản giới hạn sau một bộ cân bằng tải round robin và bắn 1 000 yêu cầu song song: đếm số yêu cầu lọt qua trước và sau khi dùng Redis.`)
     + thin(`Bản đặc tả Ouroboros ghi Gateway giới hạn tốc độ bằng thùng token, nhưng mã <code>cloud/gateway</code> và các bài kiểm ratelimit không có trong bản sao đang làm.`),
   src:[X1(51,"Ch.4 Design a Rate Limiter, lợi ích"),X1(53,"Ch.4 đặt ở đâu, 429"),X1(55,"Ch.4 Token bucket"),X1(57,"Ch.4 số thùng, ưu nhược"),X1(58,"Ch.4 Leaking bucket, Fixed window"),X1(60,"Ch.4 Sliding window log"),X1(61,"Ch.4 Sliding window counter"),X1(62,"Ch.4 kiến trúc, Redis INCR, EXPIRE"),X1(64,"Ch.4 quy tắc, header"),X1(69,"Ch.4 Wrap up: cứng, mềm, tầng 3")] },

 { short:"Lỗi: đếm sai", tag:"17.3 Lỗi và cách sửa", cls:"fail", title:"Đếm sai thì chặn sai",
   scene: sceneRLFail,
   body: failBody({
     sym:`Khách gửi được gấp đôi giới hạn ở quanh mốc phút tròn; bộ đếm thấp hơn số yêu cầu thật khi tải cao; thêm máy giới hạn thì giới hạn lỏng ra.`,
     cause:`Cửa sổ cố định đặt lại bộ đếm ở mốc cố định, không nhìn khoảng một phút bất kỳ. Đọc, kiểm, ghi bộ đếm là ba bước tách rời nên hai luồng chen nhau. Mỗi máy giới hạn đếm trong bộ nhớ riêng, mà tầng web không trạng thái nên một khách tới nhiều máy.`,
     fixes:[["Cửa sổ trượt", `nhật ký mốc thời gian (Redis sorted set) hoặc đếm ước lượng: phút này + phút trước × phần chồng; Cloudflare đo chỉ 0,003% bị xử sai.`, `nhật ký tốn bộ nhớ; bản ước lượng giả định yêu cầu phút trước rải đều.`],
            ["Tăng và kiểm nguyên khối", `script Lua chạy trong Redis hoặc sorted set; không dùng khoá vì khoá làm chậm cả hệ.`, `logic giới hạn viết bằng Lua, khó kiểm thử hơn.`],
            ["Bộ đếm ở kho chung", `mọi máy giới hạn dùng chung một Redis, không dùng sticky session. Nhiều trung tâm dữ liệu thì đặt ở máy biên gần khách và đồng bộ theo nhất quán cuối cùng.`, `thêm một lượt mạng; giữa các vùng có thể lọt quá chút ít.`]] }),
   src:[X1(59,"Ch.4 Fixed window: mép cửa sổ, Hình 4-9"),X1(61,"Ch.4 Sliding window log và counter"),X1(62,"Ch.4 0,003% của Cloudflare"),X1(66,"Ch.4 Race condition, Lua, sorted set"),X1(67,"Ch.4 Synchronization, Redis chung, máy biên"),X1(68,"Ch.4 nhất quán cuối cùng, theo dõi")] },

 { short:"Chat, thông báo", tag:"17.4 Kiến trúc", cls:"", title:"Chat, thông báo và fan-out",
   scene: sceneChat,
   body:`<p><b>Chat.</b> Bên gửi dùng HTTP cũng được, bên nhận mới khó vì HTTP do khách khởi xướng. Polling tốn, long polling vẫn mở lại liên tục; <b>WebSocket</b> là kết nối hai chiều giữ lâu. Hệ chia thành dịch vụ không trạng thái (đăng nhập, hồ sơ), dịch vụ có trạng thái (máy chat giữ kết nối), và tích hợp ngoài (thông báo đẩy). Lịch sử tin để ở kho <b>key-value</b> (Facebook Messenger dùng HBase, Discord dùng Cassandra). Tin xếp theo <b>message_id</b> tăng dần trong mỗi kênh. Nhóm nhỏ thì chép tin vào hộp thư của từng thành viên; WeChat giới hạn nhóm 500 người.</p>
     <p><b>Thông báo.</b> Ba loại: đẩy (APNs, FCM), SMS, email, đều qua dịch vụ bên thứ ba. Thiết kế cải tiến: máy thông báo kiểm tra đầu vào, lấy dữ liệu từ cache, đẩy sự kiện vào <b>mỗi loại một hàng đợi</b> để một bên thứ ba sập không chặn loại khác; worker lấy ra gửi đi, lỗi thì đưa lại hàng đợi để thử lại. Thông báo có thể trễ, đổi thứ tự, nhưng không được mất: lưu nhật ký thông báo. Tôn trọng cài đặt từ chối nhận, và giới hạn số thông báo mỗi người (17.3).</p>
     <p><b>Fan-out</b> của news feed: đẩy khi ghi hay kéo khi đọc. Feed chỉ lưu cặp ID trong cache, giới hạn độ dài vì ít ai cuộn tới hàng nghìn bài.</p>`
     + lab(`Dựng máy chat Go với WebSocket: mỗi kênh một bộ đếm message_id, tin lưu vào kho KV của bạn. Mở hai tab, ngắt mạng một tab rồi nối lại; tab đó phải lấy đủ các tin có ID lớn hơn ID lớn nhất nó đang có.`),
   src:[X1(180,"Ch.12 polling"),X1(182,"Ch.12 long polling, WebSocket"),X1(184,"Ch.12 stateless, stateful"),X1(185,"Ch.12 tích hợp ngoài, 1 triệu kết nối"),X1(187,"Ch.12 lưu trữ KV, bảng tin"),X1(189,"Ch.12 message_id"),X1(190,"Ch.12 service discovery"),X1(191,"Ch.12 luồng tin 1-1"),X1(192,"Ch.12 đồng bộ nhiều thiết bị"),X1(193,"Ch.12 nhóm nhỏ, hộp thư"),X1(157,"Ch.10 vấn đề của thiết kế đầu"),X1(159,"Ch.10 mỗi loại một hàng đợi, worker"),X1(172,"Ch.11 fanout on write, on read, lai"),X1(173,"Ch.11 fanout service, cache ID")] },

 { short:"Lỗi: trùng, nhấp nháy", tag:"17.4 Lỗi và cách sửa", cls:"fail", title:"Trùng, nhấp nháy, nổ fan-out",
   scene: sceneChatFail,
   body: failBody({
     sym:`Người dùng nhận cùng một thông báo hai lần; chấm online của bạn bè tắt bật liên tục; mỗi lần người nổi tiếng đăng bài thì hàng đợi fan-out tắc hàng giờ.`,
     cause:`Gửi lại khi không nhận xác nhận thì bên nhận có thể nhận hai lần: không có giao nhận đúng một lần. Đổi trạng thái theo từng lần mất kết nối thì bám theo mọi chập chờn của mạng di động. Đẩy khi ghi biến một bài thành số lần ghi bằng số người theo dõi.`,
     fixes:[["Khử trùng theo event ID", `kiểm ID đã thấy chưa trước khi gửi; thấy rồi thì bỏ (giống bên nhận idempotent ở 2.3, 14.5).`, `lưu ID đã thấy; vẫn còn ca hiếm bị trùng.`],
            ["Heartbeat", `khách gửi heartbeat mỗi 5 giây; quá x = 30 giây không có thì mới offline. Nhóm lớn (100 000 người) thì chỉ lấy trạng thái khi mở nhóm, không đẩy mỗi thay đổi.`, `trạng thái trễ tới x giây.`],
            ["Lai đẩy và kéo", `đẩy cho số đông; bài của người nổi tiếng thì người theo dõi kéo khi đọc. Băm nhất quán rải tải khoá nóng.`, `đọc feed chậm hơn, phải trộn hai nguồn.`]] }),
   src:[X1(160,"Ch.10 không có đúng một lần, khử trùng"),X1(161,"Ch.10 thử lại, giới hạn số thông báo"),X1(195,"Ch.12 User disconnection, heartbeat"),X1(196,"Ch.12 Online status fanout"),X1(197,"Ch.12 nhóm 100 000 người"),X1(172,"Ch.11 hotkey, mô hình lai")] },

 { short:"Xử lý theo lô", tag:"17.5 Cơ chế", cls:"", title:"MapReduce, shuffle và join phân tán",
   scene: sceneBatch,
   body:`<p>Xử lý theo lô đọc một lượng dữ liệu cố định, không sửa đầu vào, ghi ra dữ liệu mới. MapReduce giống các lệnh Unix nối nhau, nhưng chạy trên hàng nghìn máy và đọc ghi tệp trên <b>hệ tệp phân tán</b> (HDFS). Lập trình viên chỉ viết hai hàm: <b>mapper</b> tách khoá, giá trị từ mỗi bản ghi; <b>reducer</b> xử lý mọi giá trị cùng khoá. Bước sắp xếp ở giữa thì framework tự làm.</p>
     <p><b>Shuffle</b>: mỗi mapper chia đầu ra theo băm của khoá, ghi một tệp đã sắp cho từng reducer; reducer tải các tệp đó về và trộn. Shuffle không ngẫu nhiên: nó tạo thứ tự đã sắp. Task map chạy trên máy giữ khối đầu vào, để đỡ chép qua mạng.</p>
     <p><b>Join</b>: gọi CSDL từ xa cho từng bản ghi thì chậm và job thành không tất định. Thay vào đó chép CSDL vào HDFS rồi <b>sort-merge join</b>: hai mapper cùng lấy khoá join, shuffle gom về một lần gọi reduce. Bảng nhỏ vừa RAM thì <b>broadcast hash join</b>; hai bên chia phân vùng giống nhau thì <b>partitioned hash join</b>. Nhiều job nối thành workflow qua thư mục đầu ra; job chỉ có kết quả khi chạy xong trọn vẹn.</p>
     <p><b>Dataflow engine</b> (Spark, Tez, Flink). MapReduce ghi mọi trạng thái trung gian ra HDFS rồi job sau mới đọc, giống ghi mỗi lệnh ra tệp tạm. Dataflow engine coi cả workflow là một job: chỉ sắp xếp ở chỗ thật sự cần, gộp các toán tử liền nhau, giữ dữ liệu trung gian trong RAM hay đĩa cục bộ, cho toán tử chạy ngay khi có đầu vào như ống Unix, và dùng lại tiến trình JVM. Đổi lại, mất một máy là mất dữ liệu trung gian, nên phải tính lại: Spark theo dõi dữ liệu được tính từ đâu (RDD), Flink chụp checkpoint trạng thái toán tử. Đầu vào và đầu ra cuối vẫn nằm trên HDFS.</p>`
     + lab(`Viết MapReduce đếm URL bằng Go trên một máy: mapper đọc nhật ký truy cập, chia đầu ra thành R tệp theo băm của URL và sắp từng tệp; reducer trộn rồi đếm. Thêm một job thứ hai join lượt xem với bảng người dùng theo user ID và tính phân bố tuổi cho mỗi URL.`)
     + thin(`Paper MapReduce (2004), paper GFS (2003) và lab MapReduce của MIT 6.5840 không có trong kho. Phần này dựa vào DDIA Ch.10.`),
   src:[D11(412,"Ch.10 Batch Processing"),D11(420,"Ch.10 HDFS, NameNode",507),D11(421,"Ch.10 MapReduce Job Execution",516),D11(422,"Ch.10 mapper, reducer, chạy gần dữ liệu",517),D11(423,"Ch.10 chia theo băm khoá, Hình 10-1",520),D11(424,"Ch.10 shuffle, reducer trộn",521),D11(424,"Ch.10 MapReduce workflows",513),D11(426,"Ch.10 join với nhật ký hoạt động",522),D11(427,"Ch.10 Sort-merge joins",522),D11(428,"Ch.10 secondary sort, GROUP BY",523),D11(431,"Ch.10 Broadcast, partitioned hash joins"),D11(441,"Ch.10 Materialization of Intermediate State"),D11(443,"Ch.10 Dataflow engines",518),D11(444,"Ch.10 tính lại từ RDD, checkpoint của Flink",515),D11(445,"Ch.10 pipelining như ống Unix")] },

 { short:"Lỗi: job lô", tag:"17.5 Lỗi và cách sửa", cls:"fail", title:"Job chạy mãi, ghi bẩn, tính lệch",
   scene: sceneBatchFail,
   body: failBody({
     sym:`Job xong 99% task trong mười phút rồi chờ một reducer thêm hai giờ; CSDL phục vụ người dùng chậm hẳn mỗi khi job chạy, và có kết quả dở; tính lại sau sự cố ra kết quả khác lần trước.`,
     cause:`Gom mọi bản ghi cùng khoá về một chỗ sẽ hỏng khi một khoá có quá nhiều bản ghi. Ghi từ trong job ra hệ ngoài là tác dụng phụ mà framework không giấu được khi task chạy lại hay job lỗi. Khi máy chết, Spark và Flink tính lại dữ liệu trung gian; ở Google, task một giờ có khoảng 5% khả năng bị giết để nhường chỗ (preemption), nên tính lại là chuyện thường. Toán tử không tất định thì lần tính lại khác lần đầu.`,
     fixes:[["Rải khoá nóng", `lấy mẫu tìm khoá nóng, gửi bản ghi của nó tới reducer ngẫu nhiên và chép phía kia của join tới các reducer đó; gom nhóm theo khoá nóng thì làm hai giai đoạn.`, `chép thêm dữ liệu; thêm một job lấy mẫu.`],
            ["Dựng tệp, nạp nguyên khối", `job ghi CSDL mới thành tệp bất biến; máy phục vụ chép về rồi đổi nguyên khối, lỗi thì quay về tệp cũ.`, `dữ liệu chỉ mới tới lần chạy gần nhất.`],
            ["Toán tử tất định", `seed cố định cho số ngẫu nhiên; không dựa vào thứ tự duyệt bảng băm hay đồng hồ. Không được thì giết và chạy lại cả các bước sau.`, `phải tìm hết nguồn không tất định; chạy lại bước sau tốn thời gian.`]] }),
   src:[D11(429,"Ch.10 Handling skew, hot keys"),D11(430,"Ch.10 skewed join, gom nhóm hai giai đoạn"),D11(434,"Ch.10 ghi thẳng vào CSDL là ý tồi",531),D11(435,"Ch.10 dựng tệp, Voldemort đổi nguyên khối"),D11(440,"Ch.10 preemption 5%"),D11(444,"Ch.10 Fault tolerance, tính lại",515),D11(445,"Ch.10 toán tử tất định, seed cố định")] },

 { short:"Hệ thật", tag:"17.6 Hệ thống", cls:"", title:"Đọc một hệ thật bằng các mảnh đã học",
   scene: sceneCase,
   body:`<p>Bài cuối nhìn lại cả khoá bằng ba hệ có trong sách. <b>HDFS</b> (bản mở của Google File System): mỗi máy phục vụ đĩa của nó, <b>NameNode</b> nhớ khối nằm ở đâu, khối được nhân bản hoặc mã xoá trên nhiều máy, không cần phần cứng lưu trữ riêng. Đây là nền của 17.5.</p>
     <p><b>ZooKeeper</b> (theo mô hình Chubby của Google): giữ ít dữ liệu, vừa RAM, nhân bản bằng phát tán thứ tự toàn phần. Nó cho thao tác nguyên tử tuyến tính hoá, thứ tự toàn phần (zxid làm fencing token), phát hiện lỗi qua phiên, và thông báo thay đổi. Chỉ phần thao tác nguyên tử thật sự cần đồng thuận. Chi tiết ở 5.5.</p>
     <p><b>Spanner</b>: 2PC giữa leader các nhóm Paxos, khoá hai pha, mốc commit từ TrueTime và chờ hết khoảng bất định (3.6, 10.8). Đọc chỉ đọc thì không khoá, đọc ở bản sao nào cũng được.</p>`
     + note("tip", `<b>Cách đọc một hệ lạ.</b> Hỏi lần lượt: dữ liệu chia thế nào (Chương 9), mỗi phần có mấy bản và ai nhận ghi (6), thứ tự do ai quyết (5, 11, 12), đồng hồ dùng vào đâu (3), giao dịch nhiều phần làm sao (10, 15), và nó hứa gì khi mạng chia đôi (7, 8).`)
     + thin(`Kho không có paper GFS, Spanner, ZooKeeper, Aurora, FaRM và bài giảng MIT 6.5840. Aurora và FaRM không có trong cuốn sách nào của khoá (đã tra cả 11 cuốn) nên trang không dạy. Phần này chỉ dùng những gì DDIA và DBI viết về HDFS, ZooKeeper, Spanner.`),
   src:[D11(420,"Ch.10 HDFS, NameNode, nhân bản và mã xoá",507),D11(421,"Ch.10 quy mô HDFS"),["DDIA",392,"Ch.9 Membership and Coordination Services",{vi:486, viLabel:"Ch.10"}],["DDIA",393,"Ch.9 phát hiện lỗi, thông báo thay đổi",{vi:487, viLabel:"Ch.10"}],["DBI",289,"Ch.13 Distributed Transactions with Spanner"],["DBI",290,"Ch.13 nhóm Paxos, 2PC giữa các leader"]] },

 { short:"Lỗi: hệ tệp", tag:"17.6 Lỗi và cách sửa", cls:"fail", title:"Máy chết, mạng thành nút cổ chai",
   scene: sceneCaseFail,
   body: failBody({
     sym:`Đang đọc tệp thì một máy chết và lệnh đọc lỗi; sau khi đổi sang mã xoá để tiết kiệm đĩa, các job theo lô chạy chậm hẳn.`,
     cause:`Ở hàng chục nghìn máy thì ngày nào cũng có máy hỏng; khối chỉ có một bản là khối sẽ mất. Mã xoá dựng lại dữ liệu từ mảnh trên nhiều máy, nên task không còn đọc được từ đĩa cục bộ.`,
     fixes:[["Đọc bản khác, chép bù", `khối có nhiều bản trên nhiều máy; mất một máy thì đọc bản khác và chép thêm cho đủ số bản (như RAID nhưng qua mạng).`, `lưu nhiều bản tốn đĩa; chép bù tốn băng thông.`],
            ["Chọn cách lưu theo chỗ nghẽn", `dữ liệu job đọc nhiều thì chép bản để đọc tại chỗ; dữ liệu lưu lâu, ít đọc thì dùng mã xoá.`, `quản lý hai cách lưu và việc chuyển giữa chúng.`]] }),
   src:[D11(420,"Ch.10 nhân bản khối, mã xoá, mất đọc tại chỗ",508),D11(422,"Ch.10 putting the computation near the data",510)] },

 { short:"Tự kiểm tra", tag:"Ôn tập", cls:"", title:"Tự kiểm tra Chương 17",
   html: quizHTML,
   body:`<p>Mười hai câu chốt lại chương. Chọn đáp án để xem giải thích và chỗ đọc.</p>`
     + lab(`Bài tổng hợp: thiết kế dịch vụ rút gọn URL (SDI1 Ch.8). Ước lượng QPS và dung lượng (17.2); chọn cách sinh ID (9.7); vẽ đường đi qua LB, cache, CSDL chia shard (17.1); thêm rate limiter cho API tạo link (17.3); viết job theo lô đếm lượt bấm mỗi ngày (17.5). Mỗi lựa chọn ghi một dòng: dùng gì, cái giá là gì.`)
     + note("tip", `<b>Hết khoá.</b> Mười bảy chương đi từ hai máy nói chuyện qua mạng không tin được (Chương 1, 2) tới một hệ hàng triệu người dùng. Ý xuyên suốt: mọi cơ chế đều có cái giá, và mỗi lỗi ở các bước "Lỗi và cách sửa" đã từng xảy ra ở hệ thật. Muốn đi sâu hơn, phần còn thiếu của kho là paper Raft bản đầy đủ, các paper kinh điển và lab MIT 6.5840 (xem GIAO-TRINH.md).`),
   src:[X1(32,"Ch.1 tóm tắt"),X1(69,"Ch.4 Wrap up"),X1(198,"Ch.12 Wrap up"),D11(451,"Ch.10 Summary"),D11(452,"Ch.10 Summary: các kiểu join")] },
];
const LEARN = [["Từ 0 tới triệu", 1], ["Ước lượng", 3], ["Rate limiter", 5], ["Chat, thông báo", 7], ["Xử lý theo lô", 9], ["Hệ thật", 11]];
