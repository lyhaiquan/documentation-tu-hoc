"use strict";
/* ch06.js: Chương 6, Nhân bản (replication).
   Mỗi đơn vị (6.1–6.11) có hai bước: bước khái niệm, rồi bước "Lỗi và cách sửa".
   Giao kèo cảnh giống ch05: mix3 với V3("seq"|"chart"|"grid"|"graph", …) từ pt-3d.js.
   Quy tắc điện thoại (QA-RULES, ch05): tên làn ngắn, không dòng phụ; hai nhãn tin cách nhau ≥ 2 đơn vị thời gian;
   tin toả ra cùng lúc chỉ ghi chữ một tin; so sánh nhiều mục dùng bảng; không dùng rn dài.
   Không đặt tên toàn cục trùng thuộc tính của window (top, name, status, parent, self, location…). */

/* =====================================================================
   6.1 Leader và follower: luồng ghi, đồng bộ hay bất đồng bộ
   ===================================================================== */
const LF = {K:[60, 165, "khách", 22], L:[220, 165, "L", 32, "leader"], F1:[400, 70, "F1", 26], F2:[400, 260, "F2", 26, "", false], R:[220, 300, "đọc", 20, "", false]};
const LFE = [["K", "L"], ["L", "F1"], ["L", "F2"], ["R", "F2"]];
const sceneLF = () => {
  const g = V3("graph", {nodes: LF, edges: LFE, directed: true});
  const sq = V3("seq", {lanes:[["Khách", ""], ["L", ""], ["F1", ""], ["F2", ""]], T:10, X0:80, gap:70, Y0:84});
  const md = V3("grid", {rows:["đồng bộ", "bán ĐB", "bất ĐB"], cols:["chờ ai", "mất ghi?", "F chết"], X0:150, cw:88, ch:34, gy:10, size:13});
  const lt = V3("chart", {x:[0, 10], y:[0, 100], xl:"thời gian →", yl:"↑ thời gian chờ OK (ms)", xt:[[5, "5"], [10, "10"]], yt:[[0, "0"], [50, "50"], [100, "100"]]});
  return mix3({
    idleTitle:"Một nơi nhận ghi, nhiều nơi giữ bản sao", tick: 3000,
    idle:"Mỗi nút giữ một bản sao gọi là <b>replica</b>. Mọi lần ghi phải tới được mọi replica, nếu không các bản sao sẽ lệch nhau.",
    acts:[
      {t:"Ghi ở leader, đọc ở đâu cũng được", view: g, beats:[
        {pk:[["K", "L", "", "accent", 0], ["L", "F1", "", "accent", 1], ["L", "F2", "", "accent", 1]], tg:[["L", "chỉ leader nhận ghi", "accent", 2, 52]],
         cap:`Khách gửi lệnh ghi tới <b>leader</b>. Leader ghi vào bản của mình rồi gửi thay đổi cho các <b>follower</b> qua luồng nhân bản (replication log).`},
        {pk:[["F2", "R", "", "green", 0]], tg:[["R", "đọc ở follower", "green", 1]],
         cap:`Đọc thì hỏi leader hay follower nào cũng được. Follower áp thay đổi theo đúng thứ tự leader đã ghi. PostgreSQL, MySQL, MongoDB, Kafka đều chạy kiểu này.`}]},
      {t:"Đồng bộ và bất đồng bộ", view: sq, beats:[
        {msg:[[0, 0.4, 1, 1.8, "ghi", "accent"], [1, 2.2, 2, 3, "", "accent", "", 1], [1, 2.2, 3, 3.6, "", "accent", "", 1]],
         cap:`Leader nhận ghi và gửi thay đổi cho cả hai follower cùng lúc.`},
        {msg:[[2, 3.4, 1, 4.6, "ok", "green"], [1, 5, 0, 6.4, "OK", "green", "", 1]], tg:[[2, 3.4, "F1 đồng bộ", "green", 0, 34]],
         cap:`F1 là follower <b>đồng bộ</b>: leader chờ F1 xác nhận rồi mới báo OK cho khách.`},
        {msg:[[3, 7.4, 1, 8.8, "ok", "amber"]], tg:[[3, 7.4, "F2 bất đồng bộ", "amber", 0, 34]],
         cap:`F2 là follower <b>bất đồng bộ</b>: leader không chờ. F2 xác nhận muộn, có khi muộn vài phút nếu đang phục hồi hay mạng có vấn đề.`}]},
      {t:"Ba cách chờ", view: md, beats:[
        {c:{"0,0":["mọi F"], "1,0":["1 F"], "2,0":["không ai"]},
         cap:`Đồng bộ hoàn toàn chờ mọi follower. <b>Bán đồng bộ</b> chỉ chờ một follower, các follower khác bất đồng bộ. Bất đồng bộ hoàn toàn không chờ ai.`},
        {c:{"0,1":["không", "green"], "1,1":["không", "green"], "2,1":["có thể", "red"], "0,2":["dừng", "red"], "1,2":["chạy", "green"], "2,2":["chạy", "green"]}, cp:1,
         cap:`Cái giá đổi chiều nhau: càng chờ nhiều thì càng ít mất ghi, nhưng một follower chết là ghi phải dừng. Bất đồng bộ phổ biến nhất, nhất là khi follower ở xa.`}]},
      {t:"Đồng bộ chậm theo follower chậm nhất", view: lt, beats:[
        {ln:{a:[[[0, 8], [10, 8]], "green"]}, pt:{pa:[3, 8, "bất đồng bộ", "green", -16]},
         cap:`Bất đồng bộ: leader trả OK ngay, thời gian chờ thấp và đều.`},
        {ln:{s:[[[0, 15], [3, 16], [4, 70], [6, 90], [7, 18], [10, 16]], "red", "", false, true]}, vband:{gc:[4, 7, "amber", "F1 bị dừng"]}, pt:{ps:[6, 90, "đồng bộ", "red", 18]},
         cap:`Đồng bộ: mỗi lần ghi chờ thêm một vòng mạng, và khi follower đồng bộ bị dừng (GC, đĩa chậm) thì mọi lần ghi chờ theo. Số liệu minh hoạ.`}]},
    ]});
};

const sceneLFFail = () => {
  const sq = V3("seq", {lanes:[["Khách", ""], ["L", ""], ["F1", ""]], T:10, X0:80, gap:90});
  const g = V3("graph", {nodes: LF, edges: LFE, directed: true});
  const lg = V3("chart", {x:[0, 10], y:[0, 60], xl:"thời gian →", yl:"↑ độ trễ nhân bản (s)", xt:[[5, "5"], [10, "10"]], yt:[[0, "0"], [30, "30"], [60, "60"]]});
  return mix3({
    idleTitle:"Mất ghi, hoặc ghi bị kẹt", tick: 3100,
    idle:"Chọn đồng bộ hay bất đồng bộ là chọn giữa hai kiểu hỏng: mất ghi đã báo OK, hoặc không ghi được gì.",
    acts:[
      {fail:true, t:"Lỗi 1 · bất đồng bộ, leader chết", view: sq, beats:[
        {msg:[[0, 0.4, 1, 1.8, "ghi x", "accent"], [1, 2.2, 0, 3.6, "OK", "green", "", 1]],
         cap:`Leader ghi x vào bản của mình và báo OK ngay, chưa gửi cho F1.`},
        {ev:[[1, 4.4, "chết", "red"]], msg:[[1, 4, 2, 5.2, "", "accent", "lost"]],
         cap:`Leader chết trước khi thay đổi kịp tới F1.`},
        {ev:[[2, 7, "lên leader", "amber", 0, false]], tg:[[0, 8.4, "x đã mất", "red", 0, 34]],
         cap:`F1 được nâng lên leader nhưng không có x. Lần ghi khách đã được báo thành công thì biến mất: tính bền (durability) không còn.`}]},
      {fail:true, t:"Lỗi 2 · đồng bộ, một follower chết", view: g, n0:{F1:{t:"✕", tone:"red", dash:true}}, beats:[
        {pk:[["K", "L", "", "accent", 0], ["L", "F1", "", "accent", 1]], tg:[["L", "chờ F1 mãi", "red", 2, 52]],
         cap:`Mọi follower đều đồng bộ. F1 chết, leader phải chờ F1 xác nhận.`},
        {pk:[["K", "L", "", "accent", 0]], n:{L:{tone:"red", sub:"ghi bị chặn"}},
         cap:`Mọi lần ghi sau cũng kẹt. Một nút chết làm cả hệ thống không ghi được: vì thế không ai cho mọi follower đồng bộ.`}]},
      {fix:true, t:"Cách 1 · bán đồng bộ", view: sq, beats:[
        {msg:[[0, 0.4, 1, 1.8, "ghi x", "accent"], [1, 2.2, 2, 3.6, "x", "accent", "", 1]],
         cap:`Một follower đồng bộ, các follower còn lại bất đồng bộ.`},
        {msg:[[2, 4, 1, 5.4, "ok", "green"], [1, 5.8, 0, 7.2, "OK", "green", "", 1]], tg:[[2, 4, "x có ở 2 nơi", "green", 0, 34]],
         cap:`Khi báo OK thì x đã nằm ở ít nhất hai nút. Cái giá: mỗi lần ghi chờ thêm một vòng mạng.`}]},
      {fix:true, t:"Cách 2 · thay follower đồng bộ", view: g, n0:{F1:{t:"✕", tone:"red", dash:true}}, beats:[
        {n:{F2:{tone:"green", sub:"đồng bộ mới"}}, e:{"L-F2":{tone:"green"}}, tg:[["F2", "nâng lên đồng bộ", "green", 1]],
         cap:`Follower đồng bộ chết hay chậm thì leader chọn một follower bất đồng bộ lên thay.`},
        {pk:[["K", "L", "", "accent", 0], ["L", "F2", "", "green", 1]], n:{L:{tone:"base", sub:"leader"}},
         cap:`Ghi chạy tiếp. Cái giá: cần đủ follower dự phòng; đổi follower đồng bộ là thêm một quyết định có thể sai.`}]},
      {fix:true, t:"Cách 3 · đo độ trễ nhân bản", view: lg, beats:[
        {hl:{lim:[30, "ngưỡng báo động", "red"]}, ln:{f:[[[0, 1], [3, 2], [5, 8], [7, 40], [9, 55]], "amber", "", false, true]}, pt:{pf:[9, 55, "F2 tụt lại", "amber", 22]},
         cap:`Đo khoảng cách giữa vị trí log của leader và của từng follower. Với bất đồng bộ, đây là lượng ghi sẽ mất nếu leader chết lúc này.`},
        {vband:{al:[6.6, 10, "red", "báo động"]},
         cap:`Vượt ngưỡng thì báo động hoặc ngừng đọc từ follower đó. Cái giá: chỉ biết, không ngăn được mất ghi; ngưỡng đặt sai thì báo động liên tục.`}]},
    ]});
};

/* =====================================================================
   6.2 Thêm follower và failover
   ===================================================================== */
const FO = {L:[90, 165, "L", 30, "leader"], F1:[300, 70, "F1", 26], F2:[300, 260, "F2", 26, "", false], K:[440, 165, "khách", 22]};
const FOE = [["L", "F1"], ["L", "F2"], ["F1", "F2"], ["K", "L"], ["K", "F1"]];
const sceneFailover = () => {
  const sq = V3("seq", {lanes:[["L", ""], ["F3", ""]], T:10, X0:80, gap:110, Y0:110});
  const cu = V3("chart", {x:[0, 10], y:[0, 200], xl:"thời gian →", yl:"↑ vị trí log", xt:[[5, "5"], [10, "10"]], yt:[[100, "100"], [200, "200"]]});
  const g = V3("graph", {nodes: FO, edges: FOE, e0:{"K-F1":{hide:true}, "F1-F2":{hide:true}}});
  return mix3({
    idleTitle:"Thay người mà không dừng máy", tick: 3000,
    idle:"Hệ thống chạy liên tục vẫn phải thêm follower mới và thay leader chết. Cả hai đều dựa vào một thứ: <b>vị trí trong log</b>.",
    acts:[
      {t:"Thêm follower mới", view: sq, beats:[
        {msg:[[0, 0.4, 1, 2.6, "snapshot", "accent"]], tg:[[0, 0.4, "vị trí 120", "dark", 0, 34]],
         cap:`Leader chụp một snapshot nhất quán (không khoá cả cơ sở dữ liệu) và ghi lại vị trí log lúc chụp, ví dụ 120. PostgreSQL gọi là LSN, MySQL gọi là binlog coordinates.`},
        {span:[[1, 2.6, 5.2, "nạp", "accent"]], msg:[[1, 5.6, 0, 7, "từ 121", "accent"]],
         cap:`Follower mới nạp snapshot rồi xin mọi thay đổi kể từ vị trí 121.`},
        {msg:[[0, 7.4, 1, 8.8, "121…", "green"]], tg:[[1, 8.8, "đã bắt kịp", "green", 1, 34]],
         cap:`Áp xong phần còn thiếu là bắt kịp (caught up), từ đó nhận luồng thay đổi như mọi follower.`}]},
      {t:"Đuổi theo leader", view: cu, beats:[
        {ln:{l:[[[0, 120], [10, 190]], "accent"]}, pt:{pl:[10, 190, "leader", "accent", 22]},
         cap:`Leader vẫn nhận ghi trong lúc follower mới nạp snapshot, nên vị trí log tiếp tục tăng.`},
        {ln:{f:[[[2, 120], [5, 120], [8, 175], [10, 190]], "green", "", false, true]}, pt:{pf:[5, 120, "nạp xong", "green", 22]},
         cap:`Follower đứng ở 120 trong lúc nạp, rồi áp thay đổi nhanh hơn tốc độ ghi mới nên đuổi kịp. Follower chết rồi sống lại cũng làm y như vậy, từ vị trí cuối nó đã xử lý.`}]},
      {t:"Failover: thay leader", view: g, beats:[
        {n:{L:{t:"✕", tone:"red", dash:true, sub:"không trả lời"}}, tg:[["F1", "hết timeout", "red", 0]],
         cap:`Bước 1: xác định leader đã chết. Không có cách nào chắc chắn, nên dùng timeout, thường khoảng 30 giây.`},
        {n:{F1:{tone:"green", sub:"leader mới"}}, e:{"F1-F2":{hide:false, tone:"green"}, "L-F2":{dash:true}, "L-F1":{dash:true}}, tg:[["F1", "cập nhật nhất", "green", 1]],
         cap:`Bước 2: chọn leader mới, tốt nhất là follower có dữ liệu mới nhất, bằng bầu chọn hay do một bộ điều khiển chỉ định.`},
        {e:{"K-L":{hide:true}, "K-F1":{hide:false, tone:"green"}}, pk:[["K", "F1", "", "green", 0]],
         cap:`Bước 3: đổi cấu hình để khách gửi ghi tới leader mới. Leader cũ quay lại thì phải chịu làm follower.`}]},
    ]});
};

const sceneFailoverFail = () => {
  const gt = V3("grid", {rows:["L cũ", "L mới", "Redis"], cols:["id 101", "id 102"], X0:110, cw:100, size:13});
  const ch = V3("chart", {x:[0, 10], y:[0, 60], xl:"thời gian →", yl:"↑ thời gian trả lời (s)", xt:[[5, "5"], [10, "10"]], yt:[[0, "0"], [30, "30"], [60, "60"]]});
  const pick = V3("grid", {rows:["F1", "F2"], cols:["vị trí log", "chọn"], X0:110, cw:100, size:13, c0:{"0,0":["118"], "1,0":["120"]}});
  const g = V3("graph", {nodes: FO, edges: FOE, e0:{"K-L":{hide:true}}, n0:{F1:{tone:"green", sub:"leader, nhiệm kỳ 8"}}});
  return mix3({
    idleTitle:"Failover làm hỏng nhiều hơn nó sửa", tick: 3100,
    idle:"Failover tự động nghe đơn giản, nhưng mỗi bước của nó đều có chỗ sai. Nhiều đội vận hành vẫn chọn failover bằng tay.",
    acts:[
      {fail:true, t:"Lỗi 1 · leader mới thiếu dữ liệu", view: gt, beats:[
        {c:{"0,0":["An"], "0,1":["Bình"], "2,0":["An"], "2,1":["Bình"]},
         cap:`Leader MySQL cũ cấp id 101, 102 cho An và Bình, và Redis lưu bản sao theo id. Hai dòng đó chưa kịp tới follower.`},
        {c:{"0,0":["An", "muted"], "0,1":["Bình", "muted"], "1,0":["Chi"], "1,1":["Dũng"], "2,0":["An", "red"], "2,1":["Bình", "red"]}, cp:1,
         cap:`Follower lên leader, cấp lại id 101, 102 cho người khác. Redis vẫn giữ dữ liệu cũ theo id: người này thấy dữ liệu của người kia. Kleppmann kể sự cố này ở GitHub.`}]},
      {fail:true, t:"Lỗi 2 · timeout quá ngắn", view: ch, beats:[
        {hl:{to:[30, "timeout", "red"]}, ln:{r:[[[0, 5], [3, 6], [5, 25], [6, 35]], "amber", "", false, true]}, pt:{pr:[6, 35, "tải cao", "amber", 22]},
         cap:`Tải tăng đột ngột, leader trả lời chậm dần và vượt timeout dù vẫn sống.`},
        {ln:{r2:[[[6, 35], [7, 50], [9, 58], [10, 58]], "red"]}, vband:{fo:[6, 10, "red", "failover"]},
         cap:`Hệ thống tưởng leader chết, làm failover. Chuyển giao làm tải nặng thêm, mọi thứ chậm hơn nữa. Failover không cần thiết làm tình hình tệ đi.`}]},
      {fix:true, t:"Cách 1 · chọn follower mới nhất", view: pick, beats:[
        {cp:1, cap:`So vị trí log của các follower còn sống.`},
        {c:{"1,1":["F2", "green"], "0,1":["", ""]}, cap:`Chọn F2 vì mất ít ghi nhất. Cái giá: với bất đồng bộ vẫn có thể mất ghi; bỏ ghi chưa nhân bản của leader cũ là cách thường dùng, và nó phá cam kết bền với khách.`}]},
      {fix:true, t:"Cách 2 · số nhiệm kỳ cho leader cũ", view: g, beats:[
        {n:{L:{tone:"amber", sub:"nhiệm kỳ 7"}}, pk:[["L", "F2", "", "amber", 0]], tg:[["L", "vẫn tưởng là leader", "amber", 1]],
         cap:`Leader cũ sống lại và gửi thay đổi như chưa có gì. Nguy cơ hai leader cùng ghi.`},
        {n:{L:{tone:"base", sub:"thành follower"}}, tg:[["F2", "7 < 8: từ chối", "green", 0]],
         cap:`Mỗi lần failover tăng số nhiệm kỳ (epoch). Nút thấy số lớn hơn thì tự lui làm follower; tin mang số cũ bị từ chối. Cái giá: cần đồng thuận để cấp số (Chương 11, 12), và fencing như Chương 5.`}]},
      {fix:true, t:"Cách 3 · timeout hợp lý, hoặc làm bằng tay", view: ch, beats:[
        {hl:{to:[50, "timeout dài hơn", "green"]}, ln:{r:[[[0, 5], [3, 6], [5, 25], [6, 35], [8, 30], [10, 8]], "amber", "", false, true]},
         cap:`Timeout dài hơn đỉnh tải bình thường thì cơn tải qua đi mà không failover.`},
        {pt:{pz:[8, 30, "người quyết", "green", 22]},
         cap:`Hoặc để người vận hành quyết định failover. Cái giá: leader chết thật thì hệ thống ngừng ghi lâu hơn.`}]},
    ]});
};

/* =====================================================================
   6.3 Hiện thực replication log: câu lệnh, WAL, logic, trigger
   ===================================================================== */
const CDC = {L:[90, 165, "L", 30, "leader"], F:[300, 60, "F", 24], S:[400, 165, "tìm kiếm", 24], W:[300, 275, "kho", 24, "", false]};
const sceneLog = () => {
  const kinds = V3("grid", {rows:["câu lệnh", "WAL", "logic", "trigger"], cols:["gửi gì", "điểm yếu"], X0:110, cw:104, ch:34, gy:10, size:13});
  const sq = V3("seq", {lanes:[["L", ""], ["F1", ""], ["F2", ""]], T:10, X0:80, gap:90});
  const g = V3("graph", {nodes: CDC, edges:[["L", "F"], ["L", "S"], ["L", "W"]], directed: true});
  return mix3({
    idleTitle:"Leader gửi đi cái gì?", tick: 3000,
    idle:"Một câu <code>UPDATE</code> có thể được gửi cho follower theo bốn cách. Cách chọn quyết định follower có ra đúng kết quả không, và có nâng cấp được mà không dừng máy không.",
    acts:[
      {t:"Bốn kiểu log", view: kinds, beats:[
        {c:{"0,0":["câu SQL"], "1,0":["byte đĩa"], "2,0":["giá trị dòng"], "3,0":["bảng phụ"]},
         cap:`<b>Câu lệnh</b>: gửi nguyên câu SQL. <b>WAL</b>: gửi chính nhật ký ghi trước, mức byte trong trang đĩa. <b>Logic</b> (theo dòng): gửi giá trị mới của từng dòng bị sửa. <b>Trigger</b>: code của ứng dụng chép thay đổi vào bảng phụ.`},
        {c:{"0,1":["NOW lệch", "red"], "1,1":["cùng bản", "amber"], "2,1":["ít", "green"], "3,1":["chậm, dễ lỗi", "amber"]},
         cap:`Mỗi kiểu một điểm yếu. PostgreSQL và Oracle gửi WAL; MySQL binlog có chế độ theo dòng; VoltDB chạy câu lệnh nhưng bắt chúng phải tất định.`}]},
      {t:"Câu lệnh chạy lại ở nơi khác", view: sq, beats:[
        {ev:[[0, 0.8, "10:00:01", "accent"]], msg:[[0, 1.2, 1, 2.6, "UPDATE…", "accent"], [0, 1.2, 2, 4.6, "", "accent"]],
         cap:`Leader chạy <code>UPDATE t SET at = NOW()</code> lúc 10:00:01 rồi gửi nguyên câu cho hai follower.`},
        {ev:[[1, 2.6, "10:00:02", "amber", 0, false], [2, 4.6, "10:00:04", "red", 0, false]],
         cap:`Mỗi follower chạy câu lệnh khi nó tới: NOW() ra ba giá trị khác nhau. Các bản sao đã lệch nhau.`}]},
      {t:"Log logic nuôi hệ thống khác", view: g, beats:[
        {pk:[["L", "F", "", "accent", 0], ["L", "S", "", "accent", 0], ["L", "W", "", "accent", 0]], tg:[["L", "id 42: x = 5", "dark", 1, 52]],
         cap:`Log logic tách khỏi cách lưu trên đĩa, nên ngoài follower còn gửi được cho chỉ mục tìm kiếm, kho dữ liệu phân tích. Kỹ thuật này gọi là change data capture (CDC).`},
        {n:{S:{tone:"green"}, W:{tone:"green"}}, cap:`Hệ thống bên ngoài đọc định dạng này dễ hơn nhiều so với WAL mức byte.`}]},
    ]});
};

const sceneLogFail = () => {
  const nd = V3("grid", {rows:["L", "F1"], cols:["NOW()", "RAND()", "id tự tăng"], X0:80, cw:96, size:13});
  const up = V3("seq", {lanes:[["L", ""], ["F", ""]], T:10, X0:80, gap:110, Y0:110});
  const row = V3("grid", {rows:["#1", "#2", "#3"], cols:["loại", "dòng", "giá trị"], X0:80, cw:84, size:13});
  return mix3({
    idleTitle:"Bản sao lệch, nâng cấp phải dừng máy", tick: 3100,
    idle:"Hai lỗi kinh điển: log mang theo thứ không tất định, và log gắn chặt vào phiên bản phần mềm.",
    acts:[
      {fail:true, t:"Lỗi 1 · câu lệnh không tất định", view: nd, beats:[
        {c:{"0,0":["10:00:01"], "0,1":["0.42"], "0,2":["101"]},
         cap:`Leader chạy câu lệnh có NOW(), RAND(), và chèn dòng với id tự tăng.`},
        {c:{"1,0":["10:00:04", "red"], "1,1":["0.87", "red"], "1,2":["102", "red"]},
         cap:`Follower chạy lại ra kết quả khác. Id tự tăng còn phụ thuộc thứ tự: các giao dịch chạy song song ở leader mà follower chạy khác thứ tự thì id lệch.`}]},
      {fail:true, t:"Lỗi 2 · WAL gắn với phiên bản", view: up, beats:[
        {span:[[1, 0.4, 3, "nâng v15", "accent"]], ev:[[0, 0.6, "v14", "dark"]],
         cap:`Muốn nâng cấp không dừng máy thì nâng follower trước, rồi failover.`},
        {msg:[[0, 3.6, 1, 5, "WAL v14", "accent"]], ev:[[1, 5, "không đọc được", "red", 0, false]],
         cap:`WAL mô tả byte nào trong khối đĩa nào bị đổi. Bản mới đổi định dạng thì leader và follower không thể chạy hai phiên bản khác nhau: nâng cấp buộc phải dừng máy.`}]},
      {fix:true, t:"Cách 1 · leader thay giá trị cố định", view: nd, beats:[
        {c:{"0,0":["10:00:01"], "0,1":["0.42"], "0,2":["101"]}, cap:`Leader tính các giá trị không tất định trước.`},
        {c:{"1,0":["10:00:01", "green"], "1,1":["0.42", "green"], "1,2":["101", "green"]},
         cap:`Rồi viết chúng thẳng vào câu lệnh gửi đi. Cái giá: còn nhiều trường hợp lắt léo (trigger, hàm do người dùng viết), nên phần lớn hệ thống bỏ hẳn kiểu này.`}]},
      {fix:true, t:"Cách 2 · log logic theo dòng", view: row, beats:[
        {c:{"0,0":["chèn"], "0,1":["id 42"], "0,2":["mọi cột"], "1,0":["sửa"], "1,1":["id 42"], "1,2":["x = 5"]},
         cap:`Mỗi bản ghi trong log là một dòng: chèn thì đủ mọi cột, sửa thì cột mới.`},
        {c:{"2,0":["xoá"], "2,1":["id 7"], "2,2":["khoá chính"]}, cp:2,
         cap:`Xoá thì chỉ cần khoá chính. Giá trị đã tính sẵn nên không còn chuyện tất định, và không gắn với định dạng đĩa. Cái giá: log to hơn câu lệnh khi một câu sửa nhiều dòng.`}]},
      {fix:true, t:"Cách 3 · nâng cấp cuốn chiếu", view: up, beats:[
        {span:[[1, 0.4, 3, "nâng v15", "accent"]], msg:[[0, 3.6, 1, 5, "log logic", "green"]], ev:[[1, 5, "đọc được", "green", 0, false]],
         cap:`Với log logic, follower phiên bản mới đọc được log của leader phiên bản cũ.`},
        {ev:[[1, 6.6, "lên leader", "green"]], span:[[0, 7, 9.6, "nâng v15", "accent"]],
         cap:`Failover sang follower đã nâng, rồi nâng nút cũ. Không dừng máy lúc nào. Cái giá: vẫn có một lần failover, với mọi rủi ro của nó (6.2).`}]},
    ]});
};

/* =====================================================================
   6.4 Độ trễ nhân bản và các đảm bảo phía khách
   ===================================================================== */
const RS = {L:[90, 165, "L", 30, "leader"], F1:[260, 50, "F1", 24], F2:[300, 165, "F2", 24], F3:[260, 280, "F3", 24, "", false], U:[440, 165, "đọc", 22]};
const sceneLag = () => {
  const lag = V3("chart", {x:[0, 10], y:[0, 60], xl:"thời gian →", yl:"↑ độ trễ nhân bản (s)", xt:[[5, "5"], [10, "10"]], yt:[[0, "0"], [30, "30"], [60, "60"]]});
  const g = V3("graph", {nodes: RS, edges:[["L", "F1"], ["L", "F2"], ["L", "F3"], ["U", "F1"], ["U", "F2"], ["U", "F3"]], e0:{"U-F1":{dash:true}, "U-F2":{dash:true}, "U-F3":{dash:true}}});
  const gu = V3("grid", {rows:["RYW", "đọc ĐĐ", "tiền tố", "ghi ĐĐ", "WFR"], cols:["hứa gì"], X0:120, cw:170, ch:30, gy:8, size:13});
  return mix3({
    idleTitle:"Follower đi sau leader", tick: 3000,
    idle:"Với bất đồng bộ, follower luôn đi sau leader một chút. Ngừng ghi thì follower sẽ bắt kịp: đó là <b>nhất quán sau cùng</b> (eventual consistency). Khoảng cách gọi là <b>độ trễ nhân bản</b>.",
    acts:[
      {t:"Độ trễ thường nhỏ, đôi khi rất lớn", view: lag, beats:[
        {ln:{a:[[[0, 1], [10, 1]], "green"]}, pt:{pa:[2, 1, "F1", "green", 22]},
         cap:`Bình thường follower chỉ chậm vài phần nhỏ của giây, không ai để ý.`},
        {ln:{b:[[[0, 1], [4, 2], [6, 30], [8, 50], [10, 20]], "red", "", false, true]}, pt:{pb:[8, 50, "F2", "red", -16]},
         cap:`Khi hệ thống gần quá tải hay mạng có vấn đề, độ trễ lên vài giây, vài phút. Khi đó sự lệch không còn là lý thuyết.`}]},
      {t:"Mở rộng đọc bằng nhiều follower", view: g, beats:[
        {pk:[["F1", "U", "", "green", 0], ["F2", "U", "", "green", 0], ["F3", "U", "", "green", 0]], tg:[["U", "đọc chia đều", "green", 1]],
         cap:`Ứng dụng đọc nhiều ghi ít thì thêm follower và chia đọc cho chúng (read scaling).`},
        {n:{F2:{tone:"amber", sub:"chậm 30 s"}}, pk:[["F2", "U", "", "amber", 0]],
         cap:`Kiểu này chỉ chạy được với bất đồng bộ (đồng bộ với hàng chục follower thì một nút chết là ghi dừng), và vì thế ai đọc trúng follower chậm sẽ thấy dữ liệu cũ.`}]},
      {t:"Các đảm bảo phía khách", view: gu, beats:[
        {c:{"0,0":["thấy ghi mình"], "1,0":["không lùi"], "2,0":["nhân trước quả"]},
         cap:`Kleppmann nêu ba đảm bảo: đọc lại được cái mình vừa ghi (read-after-write), đọc đơn điệu (monotonic reads), đọc tiền tố nhất quán (consistent prefix).`},
        {c:{"3,0":["đúng thứ tự"], "4,0":["sau cái đã đọc"]}, cp:0,
         cap:`Tanenbaum gọi chung là nhất quán lấy khách làm tâm (client-centric) và thêm hai đảm bảo về ghi: ghi đơn điệu (monotonic writes) và ghi theo đọc (writes follow reads).`}]},
    ]});
};

const sceneLagFail = () => {
  const ryw = V3("seq", {lanes:[["Bạn", ""], ["L", ""], ["F", ""]], T:10, X0:80, gap:90});
  const mr = V3("seq", {lanes:[["Bạn", ""], ["F1", ""], ["F2", ""]], T:10, X0:80, gap:90});
  const pre = V3("seq", {lanes:[["A", ""], ["B", ""], ["Xem", ""]], T:10, X0:80, gap:90});
  const g = V3("graph", {nodes: RS, edges:[["L", "F1"], ["L", "F2"], ["L", "F3"], ["U", "F1"], ["U", "F2"], ["U", "F3"]], e0:{"U-F1":{dash:true}, "U-F2":{dash:true}, "U-F3":{dash:true}}});
  return mix3({
    idleTitle:"Bình luận vừa đăng đã biến mất", tick: 3100,
    idle:"Ba bất thường quen thuộc khi đọc từ follower bất đồng bộ, và cách che chúng khỏi người dùng.",
    acts:[
      {fail:true, t:"Lỗi 1 · không thấy cái mình vừa ghi", view: ryw, beats:[
        {msg:[[0, 0.4, 1, 1.8, "đăng", "accent"], [1, 2.2, 0, 3.6, "OK", "green", "", 1]],
         cap:`Bạn đăng bình luận. Lệnh ghi tới leader và được báo OK.`},
        {msg:[[0, 4.4, 2, 5.6, "F5", "accent"], [2, 6, 0, 7.2, "chưa có", "red", "", 1]],
         cap:`Bạn tải lại trang, lần đọc rơi vào follower chưa nhận thay đổi. Bình luận như đã mất.`},
        {msg:[[1, 2.2, 2, 8.6, "", "accent"]], tg:[[2, 8.6, "giờ mới tới", "amber", 1, 34]],
         cap:`Một lúc sau thay đổi mới tới follower. Dữ liệu không mất, nhưng với người dùng thì đã mất.`}]},
      {fail:true, t:"Lỗi 2 · thời gian chạy ngược", view: mr, beats:[
        {msg:[[0, 0.4, 1, 1.8, "đọc", "accent"], [1, 2.2, 0, 3.6, "3 bình luận", "green", "", 1]],
         cap:`Lần đọc thứ nhất rơi vào F1 đã cập nhật: thấy 3 bình luận.`},
        {msg:[[0, 4.6, 2, 6, "đọc", "accent"], [2, 6.4, 0, 7.8, "2 bình luận", "red", "", 1]],
         cap:`Lần đọc sau rơi vào F2 chậm hơn: chỉ còn 2. Người dùng thấy thời gian chạy lùi.`}]},
      {fail:true, t:"Lỗi 3 · trả lời trước câu hỏi", view: pre, beats:[
        {msg:[[0, 0.4, 2, 7.6, "hỏi", "accent"]], tg:[[0, 0.4, "phân vùng chậm", "dark", 0, 34]],
         cap:`A hỏi, câu hỏi nằm ở một phân vùng nhân bản chậm.`},
        {msg:[[1, 2.6, 2, 4.4, "trả lời", "green"]], tg:[[2, 4.4, "thấy trả lời trước", "red", 1, 34]],
         cap:`B trả lời, câu trả lời nằm ở phân vùng nhanh. Người xem thấy câu trả lời trước câu hỏi: nhân quả bị đảo.`}]},
      {fix:true, t:"Cách 1 · đọc cái mình sửa từ leader", view: ryw, beats:[
        {msg:[[0, 0.4, 1, 1.8, "đăng", "accent"], [1, 2.2, 0, 3.6, "OK", "green", "", 1]], tg:[[0, 3.6, "nhớ: vừa ghi", "dark", 2, 34]],
         cap:`Khách nhớ mình vừa ghi lúc nào.`},
        {msg:[[0, 4.4, 1, 5.6, "F5", "accent"], [1, 6, 0, 7.2, "có", "green", "", 1]],
         cap:`Trong một phút sau khi ghi, hay với những thứ chỉ mình sửa được (hồ sơ của mình), thì đọc từ leader. Cái giá: leader gánh thêm đọc; mở trên nhiều thiết bị thì thiết bị kia không biết bạn vừa ghi.`}]},
      {fix:true, t:"Cách 2 · mỗi người đọc một replica", view: g, beats:[
        {e:{"U-F2":{dash:false, tone:"green"}}, pk:[["F2", "U", "", "green", 0]], tg:[["U", "băm id người dùng", "green", 1]],
         cap:`Chọn replica theo băm id người dùng: cùng người thì luôn đọc cùng một replica. Thời gian không chạy lùi nữa (đọc đơn điệu).`},
        {n:{F2:{t:"✕", tone:"red", dash:true}}, e:{"U-F2":{tone:"faint", dash:true}, "U-F3":{dash:false, tone:"amber"}}, pk:[["F3", "U", "", "amber", 0]],
         cap:`Cái giá: replica đó chết thì phải chuyển sang replica khác, và lần đó vẫn có thể thấy lùi.`}]},
      {fix:true, t:"Cách 3 · nhớ vị trí log của lần ghi", view: ryw, beats:[
        {msg:[[0, 0.4, 1, 1.8, "đăng", "accent"], [1, 2.2, 0, 3.6, "OK @ 120", "green", "", 1]],
         cap:`Leader trả kèm vị trí log của lần ghi (hoặc timestamp logic). Khách giữ con số này.`},
        {msg:[[0, 4.4, 2, 5.6, "đọc ≥ 120", "accent"]], span:[[2, 5.6, 7.6, "chờ", "amber"]],
         cap:`Khách đọc kèm điều kiện "ít nhất tới 120". Follower chưa tới thì chờ, hoặc chuyển cho replica khác.`},
        {msg:[[2, 7.8, 0, 9.2, "có", "green"]],
         cap:`Cái giá: đọc có thể chậm hơn; nhiều thiết bị thì phải đồng bộ con số này qua máy chủ. Còn lỗi 3 thì sửa bằng cách ghi các thứ có quan hệ nhân quả vào cùng một phân vùng.`}]},
    ]});
};

/* =====================================================================
   6.5 Nhiều leader: mỗi trung tâm dữ liệu một leader, xung đột ghi, kiểu nối
   ===================================================================== */
const ML = {K1:[50, 90, "khách", 20], L1:[180, 90, "L1", 30, "DC Hà Nội"], F1:[180, 260, "F", 22, "", false],
            L2:[380, 90, "L2", 30, "DC Sài Gòn"], F2:[380, 260, "F", 22, "", false], K2:[490, 260, "khách", 20, "", false]};
const MLE = [["K1", "L1"], ["L1", "F1"], ["L1", "L2"], ["L2", "F2"], ["K2", "L2"]];

const sceneML = () => {
  const g = V3("graph", {nodes: ML, edges: MLE, directed: true});
  const sq = V3("seq", {lanes:[["A", ""], ["L1", ""], ["L2", ""], ["B", ""]], T:10, X0:80, gap:70, Y0:84});
  const cmp = V3("grid", {rows:["trễ ghi", "DC chết", "mạng WAN", "xung đột"], cols:["1 leader", "nhiều leader"], X0:120, cw:112, ch:34, gy:10, size:13});
  const off = V3("graph", {nodes:{P:[110, 165, "điện thoại", 30], M:[400, 165, "laptop", 30], S:[255, 60, "máy chủ", 26]},
                           edges:[["P", "S"], ["M", "S"], ["P", "M"]], e0:{"P-M":{dash:true}}});
  return mix3({
    idleTitle:"Mỗi nơi một leader", tick: 3000,
    idle:"Một leader thì mọi lần ghi phải đi qua nó. Ở nhiều trung tâm dữ liệu, ta cho mỗi nơi một leader: ghi ở gần, rồi các leader chép cho nhau.",
    acts:[
      {t:"Ghi tại chỗ, chép chéo giữa các DC", view: g, beats:[
        {pk:[["K1", "L1", "", "accent", 0], ["L1", "F1", "", "accent", 1]], tg:[["L1", "ghi ở gần", "accent", 1]],
         cap:`Khách ở Hà Nội ghi vào L1, như nhân bản một leader bình thường bên trong DC đó.`},
        {pk:[["L1", "L2", "", "violet", 0], ["L2", "F2", "", "violet", 1]], e:{"L1-L2":{tone:"violet"}}, tg:[["L2", "nhận bất đồng bộ", "violet", 1]],
         cap:`L1 chuyển thay đổi cho L2 <b>bất đồng bộ</b> qua mạng diện rộng. Mỗi leader cũng là follower của leader kia.`}]},
      {t:"Hai người sửa cùng lúc", view: sq, beats:[
        {msg:[[0, 0.4, 1, 1.6, "= B", "accent"], [1, 2.4, 0, 3.6, "OK", "green", "", 1]],
         cap:`A sửa tiêu đề trang wiki thành B, ở L1. L1 báo OK ngay.`},
        {msg:[[3, 4.2, 2, 5.4, "= C", "violet"], [2, 6.2, 3, 7.4, "OK", "green", "", 1]],
         cap:`Gần như cùng lúc, B sửa tiêu đề thành C, ở L2. L2 cũng báo OK.`},
        {msg:[[1, 2.4, 2, 7.8, "", "accent"], [2, 6.2, 1, 8.8, "", "violet"]], vl:[[9.2, "xung đột", "red", 1]],
         cap:`Chỉ khi chép chéo, mỗi leader mới thấy có một lần ghi khác vào cùng chỗ. Xung đột bị phát hiện <b>sau</b> khi cả hai khách đã nhận OK.`}]},
      {t:"So với một leader", view: cmp, beats:[
        {c:{"0,0":["qua WAN", "amber"], "1,0":["failover", "amber"], "2,0":["nhạy", "amber"], "3,0":["không", "green"]},
         cap:`Một leader: ghi phải chạy tới DC của leader; DC đó chết thì phải failover; mạng giữa các DC chập chờn là ghi chậm theo.`},
        {c:{"0,1":["tại chỗ", "green"], "1,1":["DC khác chạy", "green"], "2,1":["chịu được", "green"], "3,1":["phải xử lý", "red"]}, cp:0,
         cap:`Nhiều leader: ghi nhanh, mỗi DC chạy độc lập, chịu được mạng xấu. Cái giá lớn: hai nơi có thể sửa cùng dữ liệu, nên <b>phải giải xung đột</b>.`}]},
      {t:"Thiết bị ngoại tuyến cũng là một leader", view: off, beats:[
        {n:{P:{tone:"amber", sub:"mất mạng"}}, tg:[["P", "vẫn sửa lịch", "amber", 1]],
         cap:`Ứng dụng lịch trên điện thoại vẫn cho sửa khi mất mạng. Mỗi thiết bị có kho cục bộ đóng vai một leader.`},
        {n:{P:{tone:"base", sub:""}}, pk:[["P", "S", "", "accent", 0], ["S", "M", "", "accent", 1]],
         cap:`Có mạng lại thì đồng bộ. Đây là nhân bản nhiều leader, chỉ khác là độ trễ có thể tới vài ngày. Soạn thảo cùng lúc (Google Docs) cũng là bài toán này, với mỗi phím là một lần ghi.`}]},
    ]});
};

const RING = {A:[255, 60, "L1", 28], B:[420, 230, "L2", 28], C:[90, 230, "L3", 28]};
const sceneMLFail = () => {
  const sq = V3("seq", {lanes:[["L1", ""], ["L2", ""]], T:10, X0:80, gap:120, Y0:110});
  const ring = V3("graph", {nodes: RING, edges:[["A", "B"], ["B", "C"], ["C", "A"]], directed: true});
  const ov = V3("seq", {lanes:[["A", ""], ["L1", ""], ["L2", ""], ["L3", ""]], T:10, X0:80, gap:70, Y0:84});
  const home = V3("grid", {rows:["An", "Bình", "Chi"], cols:["DC nhà", "ghi tại"], X0:100, cw:120, ch:34, gy:10, size:13});
  const lww = V3("grid", {rows:["L1", "L2"], cols:["trước", "LWW", "gộp"], X0:80, cw:96, size:13});
  const all = V3("graph", {nodes: RING, edges:[["A", "B"], ["B", "C"], ["C", "A"], ["B", "A"], ["C", "B"], ["A", "C"]], directed: true});
  return mix3({
    idleTitle:"Hai bản sao không bao giờ khớp lại", tick: 3100,
    idle:"Nhân bản nhiều leader hỏng theo ba kiểu: bản sao lệch vĩnh viễn, thay đổi kẹt trên vòng, và thay đổi tới sai thứ tự.",
    acts:[
      {fail:true, t:"Lỗi 1 · mỗi bên áp lần ghi tới sau", view: sq, beats:[
        {ev:[[0, 0.6, "= B", "accent"], [1, 0.6, "= C", "violet", 1, false]],
         cap:`L1 nhận tiêu đề = B, L2 nhận tiêu đề = C, cùng lúc.`},
        {msg:[[0, 1.4, 1, 4, "B", "accent"], [1, 1.4, 0, 4, "", "violet"]],
         cap:`Mỗi bên chép thay đổi của mình cho bên kia.`},
        {ev:[[0, 5, "cuối: C", "red"], [1, 5, "cuối: B", "red", 1, false]],
         cap:`Nếu mỗi leader cứ áp lần ghi tới sau, L1 ra C còn L2 ra B. Hai bản sao lệch mãi mãi. Hệ thống phải <b>hội tụ</b>: mọi replica phải cùng ra một giá trị cuối.`}]},
      {fail:true, t:"Lỗi 2 · một nút chết làm đứt vòng", view: ring, beats:[
        {pk:[["A", "B", "", "accent", 0], ["B", "C", "", "accent", 1]],
         cap:`Kiểu nối <b>vòng</b> (mặc định của MySQL): mỗi nút chuyển thay đổi cho nút kế tiếp. Mỗi thay đổi mang mã các nút đã đi qua để khỏi lặp vô hạn.`},
        {n:{B:{t:"✕", tone:"red", dash:true}}, e:{"A-B":{tone:"red", cut:true}}, tg:[["C", "không nhận được", "red", 1]],
         cap:`L2 chết. Thay đổi từ L1 không đi tiếp tới L3 được nữa cho tới khi có người cấu hình lại vòng. Kiểu <b>sao</b> cũng vậy nếu nút giữa chết.`}]},
      {fail:true, t:"Lỗi 3 · thay đổi vượt mặt nhau", view: ov, beats:[
        {msg:[[0, 0.4, 1, 1.4, "thêm x", "accent"], [1, 1.8, 3, 3.2, "", "accent"]],
         cap:`A thêm bản ghi x ở L1. L1 chép sang L3 nhanh.`},
        {msg:[[3, 4.4, 2, 5.6, "sửa x", "violet"]], tg:[[3, 4.4, "đã có x", "dark", 0, 34]],
         cap:`Có người sửa x ở L3. Thay đổi "sửa x" tới L2.`},
        {msg:[[1, 1.8, 2, 8.4, "", "accent"]], tg:[[2, 5.6, "sửa cái chưa có", "red", 1, 34]],
         cap:`Còn "thêm x" từ L1 tới L2 muộn, sau "sửa x". Kiểu <b>nối tất cả với tất cả</b> chịu lỗi tốt hơn, nhưng đường nhanh chậm khác nhau làm thay đổi tới sai thứ tự. Gắn timestamp không đủ, vì đồng hồ lệch (Chương 4).`}]},
      {fix:true, t:"Cách 1 · tránh xung đột: mỗi bản ghi một DC nhà", view: home, beats:[
        {c:{"0,0":["Hà Nội"], "1,0":["Sài Gòn"], "2,0":["Hà Nội"]},
         cap:`Gán mỗi người dùng (hay mỗi bản ghi) cho một DC nhà.`},
        {c:{"0,1":["L1", "green"], "1,1":["L2", "green"], "2,1":["L1", "green"]}, cp:0,
         cap:`Mọi lần ghi của một bản ghi đều qua leader của DC nhà. Với bản ghi đó, nó giống hệt một leader: không bao giờ xung đột. Đây là cách Kleppmann khuyên dùng trước tiên. Cái giá: DC nhà chết hay người dùng chuyển vùng thì phải đổi DC nhà, và lúc đổi vẫn có thể xung đột.`}]},
      {fix:true, t:"Cách 2 · hội tụ: ghi cuối thắng, hoặc gộp", view: lww, beats:[
        {c:{"0,0":["B"], "1,0":["C"]},
         cap:`Hai bản sao đang lệch.`},
        {c:{"0,1":["C", "green"], "1,1":["C", "green"]}, cp:0,
         cap:`<b>Ghi cuối thắng</b> (LWW): mỗi lần ghi có một mã duy nhất (timestamp, số ngẫu nhiên), mã lớn hơn thắng. Hội tụ, nhưng lần ghi B mất mà không ai biết.`},
        {c:{"0,2":["B/C", "violet"], "1,2":["B/C", "violet"]}, cp:0,
         cap:`Hoặc gộp cả hai (B/C), hoặc giữ cả hai rồi để code của ứng dụng hay người dùng chọn sau. CouchDB làm vậy. Còn CRDT gộp tự động, ở Chương 8. Cái giá: ứng dụng phải viết code gộp.`}]},
      {fix:true, t:"Cách 3 · nối tất cả, sắp thứ tự bằng vector phiên bản", view: all, beats:[
        {pk:[["A", "B", "", "accent", 0], ["A", "C", "", "accent", 0]], tg:[["A", "gửi thẳng tới mọi nút", "accent", 1]],
         cap:`Mỗi leader gửi thẳng cho mọi leader khác. Một nút chết không chặn đường của nút khác.`},
        {pk:[["C", "B", "", "violet", 0]], tg:[["B", "chờ đủ phụ thuộc", "green", 1]],
         cap:`Mỗi thay đổi mang <b>vector phiên bản</b> (6.8). L2 thấy "sửa x" phụ thuộc "thêm x" chưa tới thì giữ lại chờ. Cái giá: metadata lớn theo số leader, và nhiều hệ chưa làm điều này đúng; Kleppmann khuyên kiểm thử kỹ.`}]},
    ]});
};

/* =====================================================================
   6.6 Không leader: ghi song song vào n bản sao, đọc song song, quorum
   ===================================================================== */
const LL = {K:[70, 165, "khách", 24], R1:[330, 55, "R1", 26], R2:[380, 165, "R2", 26], R3:[330, 275, "R3", 26, "", false]};
const LLE = [["K", "R1"], ["K", "R2"], ["K", "R3"]];

const sceneQuorum = () => {
  const g = V3("graph", {nodes: LL, edges: LLE, directed: true});
  const qg = V3("grid", {rows:["w2 r2", "w3 r1", "w1 r3", "w1 r1"], cols:["w+r>3?", "chịu chết"], X0:110, cw:110, ch:34, gy:10, size:13});
  const lat = V3("chart", {x:[0, 4], y:[0, 100], xl:"w →", yl:"↑ độ trễ ghi p99 (ms)", xt:[[1, "1"], [2, "2"], [3, "3"]], yt:[[50, "50"], [100, "100"]]});
  return mix3({
    idleTitle:"Không ai làm leader", tick: 3000,
    idle:"Dynamo, Cassandra, Riak, ScyllaDB bỏ hẳn leader: khách gửi ghi tới nhiều bản sao cùng lúc, và đọc từ nhiều bản sao cùng lúc.",
    acts:[
      {t:"Ghi tới cả ba, một nút đang chết", view: g, beats:[
        {n:{R3:{t:"✕", tone:"red", dash:true}}, pk:[["K", "R1", "", "accent", 0], ["K", "R2", "", "accent", 0], ["K", "R3", "", "accent", 0, 1]],
         cap:`n = 3 bản sao. Khách gửi ghi v7 tới cả ba. R3 đang khởi động lại nên không nhận.`},
        {n:{R1:{sub:"v7", tone:"green"}, R2:{sub:"v7", tone:"green"}}, tg:[["K", "2 OK: thành công", "green", 1]],
         cap:`Hai bản xác nhận, đủ <b>w = 2</b>, nên lần ghi thành công. Không có failover, vì không có leader để failover.`},
        {n:{R3:{t:"R3", tone:"amber", dash:false, sub:"v6"}}, pk:[["R1", "K", "", "green", 0], ["R2", "K", "", "green", 0], ["R3", "K", "", "amber", 0]], tg:[["K", "lấy v7 mới hơn", "green", 1]],
         cap:`R3 sống lại, vẫn giữ v6 cũ. Khách đọc từ cả ba, nhận đủ <b>r = 2</b> câu trả lời trở lên, so số phiên bản và lấy v7.`}]},
      {t:"Quorum: w + r > n", view: qg, beats:[
        {c:{"0,0":["có", "green"], "1,0":["có", "green"], "2,0":["có", "green"], "3,0":["không", "red"]},
         cap:`Nếu w + r > n thì tập đọc và tập ghi luôn có ít nhất một nút chung, nên lần đọc thấy ít nhất một bản mới nhất. Gifford gọi đây là giao thức dựa trên quorum.`},
        {c:{"0,1":["1 nút", "green"], "1,1":["ghi: 0", "amber"], "2,1":["đọc: 0", "amber"], "3,1":["2 nút", "amber"]}, cp:0,
         cap:`Hay dùng n lẻ, w = r = (n + 1)/2. w = n thì một nút chết là ghi dừng; r = n thì một nút chết là đọc dừng. w = r = 1 chịu chết tốt nhất nhưng hay đọc ra giá trị cũ.`}]},
      {t:"Đợi ít bản thì nhanh hơn", view: lat, beats:[
        {bar:{a:[1, 12, "green", "12", 34], b:[2, 20, "accent", "20", 34]},
         cap:`Ghi chỉ chờ w bản nhanh nhất. w nhỏ thì không bị nút chậm kéo xuống. Số liệu minh hoạ.`},
        {bar:{c:[3, 85, "red", "85", 34]},
         cap:`w = n thì phải chờ cả nút chậm nhất. Cassandra cho chọn mức này theo từng câu lệnh (ONE, QUORUM, ALL): nhất quán có thể chỉnh (tunable consistency).`}]},
    ]});
};

const sceneQuorumFail = () => {
  const sq = V3("seq", {lanes:[["R2, R3", ""], ["R1", ""], ["K", ""]], T:10, X0:90, gap:95, Y0:100});
  const g = V3("graph", {nodes: LL, edges: LLE, directed: true, n0:{R1:{sub:"v7"}, R2:{sub:"v7"}, R3:{sub:"v6"}}});
  const rr = V3("graph", {nodes: LL, edges: LLE, directed: true, n0:{R1:{sub:"v7"}, R2:{sub:"v7"}, R3:{sub:"v6", tone:"amber"}}});
  const mk = V3("grid", {rows:["gốc", "trái", "phải"], cols:["R1", "R3"], X0:90, cw:110, ch:34, gy:10, size:13});
  const ps = V3("chart", {x:[0, 10], y:[0, 100], xl:"thời gian sau khi ghi (ms) →", yl:"↑ % đọc ra bản mới", xt:[[5, "50"], [10, "100"]], yt:[[50, "50"], [100, "100"]]});
  return mix3({
    idleTitle:"w + r > n mà vẫn đọc ra giá trị cũ", tick: 3100,
    idle:"Quorum không bảo đảm đọc được giá trị mới nhất trong mọi trường hợp. Kleppmann liệt kê các kẽ hở; hai kẽ hở dưới đây hay gặp nhất.",
    acts:[
      {fail:true, t:"Lỗi 1 · ghi báo lỗi nhưng không rút lại", view: sq, beats:[
        {msg:[[2, 0.4, 1, 1.6, "v7", "accent"]],
         cap:`Khách ghi v7 với w = 2. Chỉ R1 nhận được.`},
        {msg:[[1, 2.4, 2, 3.6, "1/2", "red"]], ev:[[2, 5, "lỗi", "red", 1, false]],
         cap:`Không đủ 2 xác nhận, khách nhận lỗi. Nhưng R1 không rút lại v7.`},
        {msg:[[2, 6.4, 1, 7.4, "đọc", "accent"], [1, 7.8, 2, 9, "v7", "amber"]],
         cap:`Lần đọc sau trúng R1, thấy v7, giá trị của một lần ghi đã báo thất bại. Lần khác lại thấy v6. Ghi đang dở cũng gây ra cảnh này.`}]},
      {fail:true, t:"Lỗi 2 · nút giữ bản mới chết, khôi phục từ bản cũ", view: g, beats:[
        {n:{R1:{t:"✕", tone:"red", dash:true}}, tg:[["R1", "mất đĩa", "red", 1]],
         cap:`v7 nằm ở R1 và R2. R1 hỏng đĩa.`},
        {n:{R1:{t:"R1", tone:"amber", dash:false, sub:"v6"}}, pk:[["R3", "K", "", "amber", 0]], tg:[["K", "chỉ 1 bản v7", "red", 1]],
         cap:`R1 được dựng lại từ R3, bản v6. Giờ chỉ còn một bản v7, ít hơn w. Một lần đọc r = 2 trúng R1 và R3 sẽ thấy v6.`}]},
      {fix:true, t:"Cách 1 · sửa khi đọc (read repair)", view: rr, beats:[
        {pk:[["R1", "K", "", "green", 0], ["R3", "K", "", "amber", 0]], tg:[["K", "R3 cũ", "amber", 1]],
         cap:`Khách đọc, thấy R3 trả v6 cũ.`},
        {pk:[["K", "R3", "", "green", 0, 1]], n:{R3:{sub:"v7", tone:"green"}},
         cap:`Khách ghi v7 ngược lại vào R3. Cái giá: chỉ những giá trị hay được đọc mới được sửa; giá trị ít ai đọc có thể cũ rất lâu.`}]},
      {fix:true, t:"Cách 2 · chống entropy bằng cây Merkle", view: mk, beats:[
        {c:{"0,0":["h=91"], "0,1":["h=4c", "red"]},
         cap:`Tiến trình nền so hai bản. So cả bảng thì tốn, nên mỗi bên giữ một cây băm (Merkle): băm gốc khác nhau thì có chỗ lệch.`},
        {c:{"1,0":["a1"], "1,1":["a1", "green"], "2,0":["7e"], "2,1":["30", "red"]}, cp:0,
         cap:`Đi xuống: nửa trái khớp, bỏ qua. Nửa phải lệch, đi tiếp cho tới đúng vùng khoá cần chép. Cái giá: tốn băng thông nền, và chép không theo thứ tự nào; dựng lại cây khi dữ liệu đổi cũng tốn.`}]},
      {fix:true, t:"Cách 3 · đo độ cũ thay vì đoán", view: ps, beats:[
        {ln:{w1:[[[0, 30], [2, 70], [5, 93], [10, 99]], "amber", "", false, true]}, pt:{p1:[2, 70, "w=r=1", "amber", 22]},
         cap:`Không có leader thì không có vị trí log để đo độ trễ. Có thể đo xác suất đọc ra bản mới theo thời gian sau khi ghi (Bailis gọi là PBS). Số liệu minh hoạ.`},
        {ln:{q:[[[0, 100], [10, 100]], "green"]}, pt:{pq:[6, 100, "quorum", "green", 18]},
         cap:`Biết được hệ thống cũ tới đâu thì mới chọn w, r cho đúng. Cái giá: quorum chặt vẫn không cho tuyến tính hoá (linearizable). Cần bảo đảm đó thì dùng đồng thuận, ở Chương 11.`}]},
    ]});
};

/* =====================================================================
   6.7 Quorum lỏng và trao lại có ghi chú (sloppy quorum, hinted handoff)
   ===================================================================== */
const SL = {K:[60, 165, "khách", 22], A:[230, 55, "A", 26, "nhà"], B:[400, 110, "B", 26, "nhà"], C:[400, 240, "C", 26, "nhà", false],
            D:[230, 280, "D", 26, "", false]};
const SLE = [["K", "A"], ["K", "B"], ["K", "C"], ["K", "D"]];

const sceneSloppy = () => {
  const g = V3("graph", {nodes: SL, edges: SLE, directed: true, e0:{"K-D":{dash:true}}});
  const sq = V3("seq", {lanes:[["K", ""], ["A", ""], ["B", ""], ["D", ""]], T:10, X0:80, gap:70, Y0:84});
  const cmp = V3("grid", {rows:["mạng đứt", "đọc mới?", "dùng ở"], cols:["chặt", "lỏng"], X0:140, cw:120, ch:34, gy:10, size:13});
  return mix3({
    idleTitle:"Không tới được nút nhà thì ghi tạm chỗ khác", tick: 3000,
    idle:"Mỗi khoá có n nút “nhà”. Khi mạng cắt khách khỏi một số nút nhà, ta có thể từ chối ghi, hoặc ghi tạm vào nút khác.",
    acts:[
      {t:"Mạng đứt, ghi tạm vào D", view: g, beats:[
        {e:{"K-B":{tone:"red", cut:true}, "K-C":{tone:"red", cut:true}}, tg:[["K", "chỉ tới được A", "red", 1]],
         cap:`n = 3, w = 2. Mạng đứt, khách chỉ tới được nút nhà A. Theo quorum chặt, lần ghi này thất bại.`},
        {e:{"K-D":{dash:false, tone:"amber"}}, pk:[["K", "A", "", "accent", 0], ["K", "D", "", "amber", 0]], n:{D:{sub:"giữ hộ B", tone:"amber"}},
         cap:`<b>Quorum lỏng</b>: vẫn nhận ghi, cho vào A và vào D, một nút không phải nhà nhưng còn tới được. D ghi chú "bản này của B".`}]},
      {t:"Trao lại khi nút nhà về", view: sq, beats:[
        {msg:[[0, 0.4, 1, 1.6, "v7", "accent"], [0, 0.4, 3, 1.6, "", "amber"]], ev:[[2, 1, "mất mạng", "red", 1, false]],
         cap:`Khách ghi v7 vào A và D. B đang ngoài vùng.`},
        {ev:[[2, 4.6, "về lại", "green", 1, false]], msg:[[3, 5.4, 2, 6.8, "trao v7", "green"]],
         cap:`B có mạng lại. D gửi bản giữ hộ cho B rồi xoá bản của mình: <b>trao lại có ghi chú</b> (hinted handoff).`}]},
      {t:"Chặt hay lỏng", view: cmp, beats:[
        {c:{"0,0":["từ chối", "amber"], "1,0":["có", "green"], "2,0":["mặc định", "dark"]},
         cap:`Quorum chặt: mạng đứt thì không ghi được, đổi lại w + r > n vẫn giữ.`},
        {c:{"0,1":["vẫn ghi", "green"], "1,1":["chưa chắc", "red"], "2,1":["Riak", "dark"]}, cp:0,
         cap:`Quorum lỏng tăng khả năng ghi, nhưng không còn là quorum: chỉ hứa dữ liệu nằm ở đâu đó trên w nút. Riak bật mặc định; Cassandra và Voldemort tắt mặc định.`}]},
    ]});
};

const sceneSloppyFail = () => {
  const g = V3("graph", {nodes: SL, edges: SLE, directed: true, n0:{A:{sub:"v7"}, B:{sub:"v6"}, C:{sub:"v6"}, D:{sub:"giữ v7"}}, e0:{"K-D":{dash:true}}});
  const sq = V3("seq", {lanes:[["K", ""], ["A", ""], ["B", ""], ["D", ""]], T:10, X0:80, gap:70, Y0:84});
  const cl = V3("grid", {rows:["ANY", "ONE", "QUORUM"], cols:["tính hint?", "chịu được"], X0:110, cw:120, ch:34, gy:10, size:13});
  const off = V3("graph", {nodes: SL, edges: SLE, directed: true, e0:{"K-D":{hide:true}}});
  const hw = V3("chart", {x:[0, 10], y:[0, 100], xl:"giờ B chết →", yl:"↑ số hint D giữ", xt:[[3, "3 giờ"], [8, "8 giờ"]], yt:[[50, "50"], [100, "100"]]});
  return mix3({
    idleTitle:"Ghi đã OK mà đọc quorum vẫn ra bản cũ", tick: 3100,
    idle:"Quorum lỏng đổi bảo đảm lấy khả năng ghi. Hai lỗi dưới đây là cái giá đó, và ba cách giới hạn nó.",
    acts:[
      {fail:true, t:"Lỗi 1 · r = 2 trúng hai nút cũ", view: g, beats:[
        {pk:[["B", "K", "", "amber", 0], ["C", "K", "", "amber", 0]], tg:[["K", "v6", "red", 1]],
         cap:`B và C đã có mạng lại nhưng D chưa kịp trao v7. Lần đọc r = 2 trúng B và C.`},
        {tg:[["D", "v7 còn nằm đây", "amber", 0]],
         cap:`Cả hai trả v6. w + r > n trên giấy, nhưng nút có v7 (D) không nằm trong n nút nhà mà lần đọc hỏi.`}]},
      {fail:true, t:"Lỗi 2 · nút giữ hộ chết trước khi trao", view: sq, beats:[
        {msg:[[0, 0.4, 1, 1.6, "v7", "accent"], [0, 0.4, 3, 1.6, "", "amber"]], ev:[[2, 1, "mất mạng", "red", 1, false]],
         cap:`v7 nằm ở A và ở D (giữ hộ B).`},
        {ev:[[3, 4, "D chết", "red"]],
         cap:`D mất đĩa trước khi kịp trao lại.`},
        {ev:[[1, 6.8, "A chết", "red"], [2, 6.8, "v6", "amber", 1, false]],
         cap:`Giờ chỉ còn A giữ v7. A chết nữa thì v7 mất hẳn dù khách đã được báo OK với w = 2.`}]},
      {fix:true, t:"Cách 1 · chọn mức nhất quán không tính bản giữ hộ", view: cl, beats:[
        {c:{"0,0":["có", "red"], "1,0":["không", "green"], "2,0":["không", "green"]},
         cap:`Cassandra có mức <code>ANY</code>: chỉ cần một hint là báo OK. <code>ONE</code> và <code>QUORUM</code> đếm nút thật.`},
        {c:{"0,1":["tất cả", "amber"], "1,1":["n − 1 chết", "green"], "2,1":["n/2 chết", "green"]}, cp:0,
         cap:`Cần chắc thì dùng QUORUM cho cả đọc lẫn ghi. Cái giá: lúc mạng đứt sẽ có lần ghi bị từ chối.`}]},
      {fix:true, t:"Cách 2 · tắt quorum lỏng: từ chối ghi", view: off, beats:[
        {e:{"K-B":{tone:"red", cut:true}, "K-C":{tone:"red", cut:true}}, pk:[["K", "A", "", "accent", 0]], tg:[["K", "1/2: lỗi", "red", 1]],
         cap:`Không tới được w nút nhà thì báo lỗi cho khách, không ghi tạm.`},
        {tg:[["K", "khách tự thử lại", "amber", 0]],
         cap:`Bảo đảm w + r > n giữ nguyên. Cái giá: trong lúc mạng đứt, có khách không ghi được.`}]},
      {fix:true, t:"Cách 3 · hint có hạn, sau đó sửa bằng chống entropy", view: hw, beats:[
        {ln:{h:[[[0, 0], [3, 60], [3, 60]], "amber", "", false, true]}, vl:{w:[3, "hết hạn hint", "amber"]},
         cap:`Nút chết lâu thì hint chồng chất. Cassandra chỉ giữ hint trong một cửa sổ, mặc định 3 giờ. Số liệu minh hoạ.`},
        {ln:{h2:[[[3, 60], [10, 60]], "muted", "", true]}, vband:{r:[8, 10, "green", "repair"]},
         cap:`Quá cửa sổ thì ngừng giữ hint; khi nút về phải chạy sửa chống entropy (cây Merkle, 6.6) để đồng bộ phần còn thiếu. Cái giá: repair tốn băng thông, và trước khi chạy xong thì đọc vẫn có thể ra bản cũ.`}]},
    ]});
};

/* =====================================================================
   6.8 Phát hiện ghi đồng thời: ghi cuối thắng, xảy ra trước, vector phiên bản
   ===================================================================== */
const sceneConc = () => {
  const sq = V3("seq", {lanes:[["A", ""], ["R1", ""], ["R2", ""], ["B", ""]], T:10, X0:80, gap:70, Y0:84});
  const hb = V3("grid", {rows:["thêm/sửa", "A và B"], cols:["biết nhau?", "quan hệ"], X0:140, cw:130, ch:34, gy:10, size:13});
  const cart = V3("grid", {rows:["+sữa", "+trứng", "+bột @v1", "+thịt @v3"], cols:["máy chủ giữ"], X0:130, cw:200, ch:32, gy:8, size:13});
  const vv = V3("graph", {nodes:{R1:[110, 90, "R1", 28], R2:[400, 90, "R2", 28], R3:[255, 270, "R3", 28, "", false]},
                          edges:[["R1", "R2"], ["R2", "R3"], ["R3", "R1"]]});
  return mix3({
    idleTitle:"Hai lần ghi cùng khoá, mỗi bản sao nhận một thứ tự", tick: 3000,
    idle:"Không có leader thì không ai sắp thứ tự cho các lần ghi. Mạng trễ khác nhau làm mỗi bản sao nhận một thứ tự khác.",
    acts:[
      {t:"Mỗi bản sao thấy một thứ tự", view: sq, beats:[
        {msg:[[0, 0.4, 1, 1.4, "x=1", "accent"], [0, 0.4, 2, 5.4, "", "accent"]],
         cap:`A ghi x = 1. Tới R1 nhanh, tới R2 chậm.`},
        {msg:[[3, 1, 2, 2.4, "x=2", "violet"], [3, 1, 1, 6.6, "", "violet"]],
         cap:`B ghi x = 2 gần như cùng lúc. Tới R2 nhanh, tới R1 chậm.`},
        {ev:[[1, 8, "x = 2", "red"], [2, 8, "x = 1", "red", 1, false]],
         cap:`Nếu mỗi nút cứ ghi đè bằng cái tới sau, R1 ra 2 còn R2 ra 1. Phải có cách quyết định thống nhất.`}]},
      {t:"Xảy ra trước hay đồng thời", view: hb, beats:[
        {c:{"0,0":["có", "green"], "0,1":["trước, sau", "green"]},
         cap:`B sửa giá trị mà A vừa thêm: lần sửa <b>phụ thuộc</b> lần thêm. Lần thêm <b>xảy ra trước</b> (happens-before) lần sửa.`},
        {c:{"1,0":["không", "amber"], "1,1":["đồng thời", "amber"]}, cp:0,
         cap:`Hai lần ghi là <b>đồng thời</b> khi không lần nào biết lần kia, dù chúng cách nhau bao lâu theo đồng hồ. Đồng thời thì mới có xung đột cần giải.`}]},
      {t:"Giỏ hàng: số phiên bản và các bản anh em", view: cart, beats:[
        {c:{"0,0":["v1: sữa", "green"], "1,0":["v2: sữa | trứng", "amber"]},
         cap:`Khách 1 thêm sữa: máy chủ cho v1. Khách 2 chưa thấy v1, thêm trứng: máy chủ cho v2 và giữ cả hai giá trị là các bản <b>anh em</b> (siblings).`},
        {c:{"2,0":["v3: sữa bột | trứng", "amber"]},
         cap:`Khách 1 gửi [sữa, bột] kèm "dựa trên v1". Máy chủ ghi đè các giá trị tới v1 (bản [sữa]) nhưng giữ [trứng] vì nó đồng thời.`},
        {c:{"3,0":["v4: sữa bột trứng thịt", "green"]},
         cap:`Khách 2 đọc v3, gộp các anh em, thêm thịt, gửi kèm v3. Mọi thứ trước v3 bị ghi đè; giỏ hội tụ.`}]},
      {t:"Nhiều bản sao: vector phiên bản", view: vv, beats:[
        {n:{R1:{sub:"[2,1,0]", tone:"accent"}, R2:{sub:"[1,1,0]"}, R3:{sub:"[0,0,1]", tone:"violet"}},
         cap:`Mỗi bản sao đếm số lần ghi của riêng nó. Tập các số đếm là <b>vector phiên bản</b>.`},
        {pk:[["R2", "R1", "", "dark", 0]], tg:[["R1", "[2,1,0] ≥ [1,1,0]", "green", 1]],
         cap:`Một vector lớn hơn hoặc bằng ở mọi vị trí thì xảy ra sau, ghi đè được.`},
        {pk:[["R3", "R1", "", "violet", 0]], tg:[["R1", "đồng thời: giữ cả hai", "amber", 1]],
         cap:`[2,1,0] và [0,0,1] không cái nào lớn hơn: đồng thời, giữ cả hai làm anh em. Riak dùng biến thể vector phiên bản dạng chấm (dotted version vector).`}]},
    ]});
};

const sceneConcFail = () => {
  const sq = V3("seq", {lanes:[["A", ""], ["R", ""], ["B", ""]], T:10, X0:80, gap:100, Y0:100});
  const del = V3("grid", {rows:["#1", "#2", "hợp"], cols:["giỏ", "sữa?"], X0:80, cw:150, ch:34, gy:10, size:13});
  const tomb = V3("grid", {rows:["#1", "#2", "gộp"], cols:["giỏ", "sữa?"], X0:80, cw:150, ch:34, gy:10, size:13});
  const vv = V3("graph", {nodes:{R1:[110, 90, "R1", 28], R2:[400, 90, "R2", 28], K:[255, 270, "khách", 24, "", false]},
                          edges:[["R1", "K"], ["R2", "K"]], directed: true});
  const uk = V3("grid", {rows:["A ghi", "B ghi"], cols:["khoá", "còn?"], X0:100, cw:130, ch:34, gy:10, size:13});
  return mix3({
    idleTitle:"Lần ghi đã OK lặng lẽ biến mất", tick: 3100,
    idle:"Hai cách giải xung đột dễ nhất đều có thể làm mất dữ liệu mà không báo ai.",
    acts:[
      {fail:true, t:"Lỗi 1 · ghi cuối thắng theo đồng hồ lệch", view: sq, beats:[
        {msg:[[0, 0.4, 1, 1.6, "x=1 @05", "accent"], [1, 2, 0, 3, "OK", "green", "", 1]], tg:[[0, 0.4, "đồng hồ nhanh", "amber", 0, 34]],
         cap:`A ghi x = 1, đồng hồ A nhanh nên gắn timestamp 10:00:05.`},
        {msg:[[2, 4.4, 1, 5.6, "x=2 @03", "violet"], [1, 6, 2, 7, "OK", "green", "", 1]],
         cap:`Một lúc sau (thật), B ghi x = 2. Đồng hồ B gắn 10:00:03.`},
        {ev:[[1, 8.4, "giữ x = 1", "red"]],
         cap:`Ghi cuối thắng (LWW) giữ timestamp lớn nhất: x = 1. Lần ghi B tới sau thật sự bị bỏ, dù B đã nhận OK. Cassandra và Riak (tuỳ chọn) dùng LWW.`}]},
      {fail:true, t:"Lỗi 2 · gộp bằng hợp làm món đã xoá sống lại", view: del, beats:[
        {c:{"0,0":["sữa, trứng"], "1,0":["trứng"], "0,1":["có"], "1,1":["đã xoá", "amber"]},
         cap:`Một khách xoá sữa khỏi giỏ, trong khi bản anh em kia vẫn còn sữa.`},
        {c:{"2,0":["sữa, trứng", "red"], "2,1":["sống lại", "red"]}, cp:0,
         cap:`Gộp bằng phép hợp thì sữa quay lại. Amazon từng gặp: món đã bỏ khỏi giỏ lại hiện ra.`}]},
      {fix:true, t:"Cách 1 · xoá bằng bia mộ", view: tomb, beats:[
        {c:{"0,0":["sữa, trứng"], "1,0":["trứng, †sữa"], "0,1":["có"], "1,1":["bia mộ", "dark"]},
         cap:`Xoá không bỏ hẳn giá trị mà để lại một dấu <b>bia mộ</b> (tombstone) mang phiên bản.`},
        {c:{"2,0":["trứng", "green"], "2,1":["không", "green"]}, cp:0,
         cap:`Khi gộp, bia mộ mới hơn thắng bản có sữa. Cái giá: bia mộ chiếm chỗ cho tới khi dọn được, và dọn sớm quá thì món xoá lại sống.`}]},
      {fix:true, t:"Cách 2 · phát hiện đồng thời, giữ anh em, để ứng dụng gộp", view: vv, beats:[
        {n:{R1:{sub:"[1,0]", tone:"accent"}, R2:{sub:"[0,1]", tone:"violet"}}, pk:[["R1", "K", "", "accent", 0], ["R2", "K", "", "violet", 0]],
         cap:`Hai bản có vector phiên bản không so được: đồng thời. Hệ thống không chọn bừa mà trả cả hai.`},
        {n:{K:{sub:"gộp → [1,1]", tone:"green"}}, tg:[["K", "ghi lại bản gộp", "green", 1]],
         cap:`Ứng dụng gộp rồi ghi lại kèm vector đã thấy. Không mất ghi. Cái giá: ứng dụng phải viết code gộp, và gộp sai thì lỗi như lỗi 2. CRDT tự gộp đúng là chủ đề Chương 8.`}]},
      {fix:true, t:"Cách 3 · mỗi lần ghi một khoá riêng", view: uk, beats:[
        {c:{"0,0":["x:uuid-a1"], "1,0":["x:uuid-b7"]},
         cap:`Nếu dữ liệu chỉ thêm, không sửa (sự kiện, tin nhắn), gắn mỗi lần ghi một khoá UUID mới.`},
        {c:{"0,1":["có", "green"], "1,1":["có", "green"]}, cp:0,
         cap:`Không hai lần ghi nào trùng khoá, nên LWW không bỏ gì. Cassandra khuyên dùng cách này với LWW. Cái giá: chỉ hợp với dữ liệu bất biến, và đọc phải tự gom các khoá.`}]},
    ]});
};

/* =====================================================================
   6.9 Giao thức nhất quán: primary-backup, ghi tại chỗ, nhân bản chủ động, bỏ phiếu
   ===================================================================== */
const PB = {K:[60, 165, "khách", 22], P:[230, 165, "P", 30, "primary"], B1:[420, 70, "B1", 26], B2:[420, 260, "B2", 26, "", false]};
const PBE = [["K", "P"], ["P", "B1"], ["P", "B2"]];
const LW = {P1:[100, 90, "P1", 28], P2:[400, 90, "P2", 28], P3:[250, 270, "P3", 28, "", false]};

const sceneProto = () => {
  const g = V3("graph", {nodes: PB, edges: PBE, directed: true});
  const lw = V3("graph", {nodes: LW, edges:[["P1", "P2"], ["P2", "P3"], ["P3", "P1"]], n0:{P2:{sub:"giữ bản chính", tone:"accent"}}});
  const sq = V3("seq", {lanes:[["K1", ""], ["R1", ""], ["R2", ""], ["K2", ""]], T:10, X0:80, gap:70, Y0:84});
  const vt = V3("grid", {rows:["(a)", "(b)", "(c)"], cols:["r, w", "đúng?"], X0:80, cw:140, ch:34, gy:10, size:13});
  return mix3({
    idleTitle:"Tanenbaum: ai được ghi, ghi xong báo khi nào", tick: 3000,
    idle:"Tanenbaum xếp các giao thức nhất quán theo một câu hỏi: lần ghi đi qua một bản chính (primary), hay được làm ở nhiều bản cùng lúc.",
    acts:[
      {t:"Ghi từ xa qua primary (primary-backup)", view: g, beats:[
        {pk:[["K", "P", "", "accent", 0], ["P", "B1", "", "accent", 1], ["P", "B2", "", "accent", 1]],
         cap:`Mỗi mục dữ liệu có một primary cố định. Lần ghi được chuyển tới primary, primary ghi rồi chuyển cho các bản dự phòng.`},
        {pk:[["B1", "P", "", "green", 0], ["B2", "P", "", "green", 0], ["P", "K", "", "green", 1]], tg:[["K", "chờ đủ mọi bản", "amber", 2]],
         cap:`Các bản dự phòng xác nhận, primary mới báo cho khách. Đây là kiểu chặn (blocking): chắc chắn, nhưng chậm. Đây chính là leader và follower đồng bộ ở 6.1.`}]},
      {t:"Ghi tại chỗ: bản chính đi theo người ghi", view: lw, beats:[
        {pk:[["P2", "P1", "", "accent", 0]], n:{P1:{sub:"giữ bản chính", tone:"accent"}, P2:{sub:"", tone:"base"}}, tg:[["P1", "ghi liên tiếp tại chỗ", "accent", 1]],
         cap:`P1 muốn ghi thì kéo bản chính về mình, rồi ghi nhiều lần ngay tại chỗ. Người khác vẫn đọc bản cục bộ của họ.`},
        {pk:[["P1", "P2", "", "dark", 0], ["P1", "P3", "", "dark", 0]],
         cap:`Ghi xong mới lan cập nhật đi (không chặn). Máy tính xách tay sắp mất mạng có thể nhận bản chính trước, làm việc ngoại tuyến, rồi đồng bộ khi nối lại.`}]},
      {t:"Nhân bản chủ động: gửi thao tác tới mọi bản", view: sq, beats:[
        {msg:[[0, 0.4, 1, 1.4, "x+1", "accent"], [0, 0.4, 2, 1.8, "", "accent"]],
         cap:`Mỗi bản có một tiến trình tự chạy thao tác. K1 gửi thao tác x + 1 tới cả hai bản.`},
        {msg:[[3, 3.6, 2, 4.6, "x×2", "violet"], [3, 3.6, 1, 5, "", "violet"]],
         cap:`K2 gửi x × 2 tới cả hai bản. Mọi bản phải chạy các thao tác theo <b>cùng một thứ tự</b>: cần multicast có thứ tự toàn phần.`}]},
      {t:"Bỏ phiếu theo Gifford, N = 12", view: vt, beats:[
        {c:{"0,0":["r3 w10"], "1,0":["r7 w6"], "2,0":["r1 w12"]},
         cap:`Đọc cần tập r bản, ghi cần tập w bản, mỗi bản mang số phiên bản. Hai ràng buộc: r + w &gt; N (chống xung đột đọc-ghi) và w &gt; N/2 (chống xung đột ghi-ghi).`},
        {c:{"0,1":["đúng", "green"], "1,1":["ghi-ghi", "red"], "2,1":["ROWA", "green"]}, cp:0,
         cap:`(a) đúng. (b) w = 6 không quá N/2: hai tập ghi rời nhau cùng được nhận. (c) đọc một, ghi tất cả (ROWA): đọc rẻ nhất, nhưng một bản chết là không ghi được.`}]},
    ]});
};

const sceneProtoFail = () => {
  const sq = V3("seq", {lanes:[["K1", ""], ["R1", ""], ["R2", ""], ["K2", ""]], T:10, X0:80, gap:70, Y0:84});
  const ww = V3("grid", {rows:["K1", "K2"], cols:["tập ghi", "nhận?"], X0:80, cw:140, ch:34, gy:10, size:13});
  const seqr = V3("seq", {lanes:[["K1", ""], ["S", ""], ["R1", ""], ["R2", ""]], T:10, X0:80, gap:70, Y0:84});
  const fixw = V3("grid", {rows:["K1", "K2"], cols:["tập ghi", "nhận?"], X0:80, cw:140, ch:34, gy:10, size:13});
  const nb = V3("graph", {nodes: PB, edges: PBE, directed: true});
  return mix3({
    idleTitle:"Các bản sao ra kết quả khác nhau", tick: 3100,
    idle:"Hai cách hỏng kinh điển của giao thức nhất quán: thứ tự không thống nhất, và quorum ghi quá nhỏ.",
    acts:[
      {fail:true, t:"Lỗi 1 · mỗi bản chạy theo thứ tự tin tới", view: sq, beats:[
        {msg:[[0, 0.4, 1, 1.4, "x+1", "accent"], [0, 0.4, 2, 6.6, "", "accent"]],
         cap:`x = 1 ở mọi bản. Thao tác x + 1 của K1 tới R1 nhanh, tới R2 chậm.`},
        {msg:[[3, 2.2, 2, 3.6, "x×2", "violet"], [3, 2.2, 1, 4.8, "", "violet"]],
         cap:`Thao tác x × 2 của K2 tới R2 trước, tới R1 sau.`},
        {ev:[[1, 8.2, "(1+1)×2 = 4", "red"], [2, 8.2, "1×2+1 = 3", "red", 1, false]],
         cap:`R1 ra 4, R2 ra 3. Nhân bản chủ động chỉ đúng khi mọi bản chạy cùng thứ tự.`}]},
      {fail:true, t:"Lỗi 2 · w ≤ N/2: hai lần ghi cùng được nhận", view: ww, beats:[
        {c:{"0,0":["A–C, E–G"], "1,0":["D, H–L"]},
         cap:`N = 12, w = 6. Hai khách chọn hai tập ghi không có nút chung.`},
        {c:{"0,1":["có", "red"], "1,1":["có", "red"]}, cp:0,
         cap:`Cả hai được nhận, cùng lên phiên bản 9 với hai giá trị khác nhau, và không ai phát hiện xung đột.`}]},
      {fix:true, t:"Cách 1 · một bộ sắp thứ tự (sequencer)", view: seqr, beats:[
        {msg:[[0, 0.4, 1, 1.6, "x+1", "accent"], [1, 2, 2, 3, "#1", "accent"], [1, 2, 3, 3.4, "", "accent"]],
         cap:`Mọi thao tác đi qua bộ sắp thứ tự S trước. S gắn số thứ tự toàn cục rồi gửi đi.`},
        {ev:[[2, 6, "chạy #1, #2", "green"], [3, 7.6, "cùng thứ tự", "green"]],
         cap:`Bản nhận #2 trước #1 thì giữ lại chờ, nên mọi bản chạy cùng thứ tự. Cái giá: S là điểm nghẽn và điểm chết; Tanenbaum nói rõ sequencer không giải được bài toán mở rộng.`}]},
      {fix:true, t:"Cách 2 · buộc w > N/2", view: fixw, beats:[
        {c:{"0,0":["7 nút"], "1,0":["7 nút"]},
         cap:`Với w = 7, hai tập ghi bất kỳ có chung ít nhất hai nút.`},
        {c:{"0,1":["có", "green"], "1,1":["từ chối", "amber"]}, cp:0,
         cap:`Nút chung thấy lần ghi thứ hai dựa trên phiên bản cũ và từ chối. Cái giá: ghi cần nhiều nút hơn, chậm hơn và dễ không đủ nút hơn.`}]},
      {fix:true, t:"Cách 3 · primary-backup không chặn, nếu chịu mất", view: nb, beats:[
        {pk:[["K", "P", "", "accent", 0], ["P", "K", "", "green", 1]], tg:[["K", "OK ngay", "green", 2]],
         cap:`Một hướng khác: primary ghi xong là báo OK, rồi mới chuyển cho bản dự phòng. Không phải chờ bản chậm.`},
        {pk:[["P", "B1", "", "dark", 0], ["P", "B2", "", "dark", 0]], n:{P:{t:"✕", tone:"red", dash:true}}, tg:[["B1", "có thể chưa nhận", "red", 1]],
         cap:`Cái giá: primary chết trước khi chuyển xong thì mất lần ghi đã báo OK, đúng như bất đồng bộ ở 6.1.`}]},
    ]});
};

/* =====================================================================
   6.10 Nhân bản chuỗi và CRAQ (nguồn mỏng)
   ===================================================================== */
const CH = {K:[50, 50, "khách", 22], H:[160, 120, "đầu", 26], M:[290, 190, "giữa", 26], T:[420, 260, "đuôi", 26, "", false], D:[440, 90, "đọc", 20]};
const CHE = [["K", "H"], ["H", "M"], ["M", "T"], ["D", "T"]];

const sceneChain = () => {
  const g = V3("graph", {nodes: CH, edges: CHE, directed: true});
  const sq = V3("seq", {lanes:[["K", ""], ["Đầu", ""], ["Giữa", ""], ["Đuôi", ""]], T:10, X0:80, gap:70, Y0:84});
  const th = V3("chart", {x:[0, 4], y:[0, 100], xl:"số nút trong chuỗi →", yl:"↑ lượt đọc mỗi giây (tương đối)", xt:[[1, "1"], [2, "2"], [3, "3"]], yt:[[50, "50"], [100, "100"]]});
  return mix3({
    idleTitle:"Xếp các bản sao thành một hàng", tick: 3000,
    idle:"Nhân bản chuỗi (van Renesse và Schneider, 2004) là một biến thể đồng bộ: các bản sao xếp thành chuỗi, ghi vào đầu, đọc ở đuôi.",
    acts:[
      {t:"Ghi chảy xuôi, đọc ở đuôi", view: g, beats:[
        {pk:[["K", "H", "", "accent", 0], ["H", "M", "", "accent", 1], ["M", "T", "", "accent", 2]],
         cap:`Lần ghi vào nút đầu, đi lần lượt qua từng nút tới đuôi.`},
        {pk:[["T", "D", "", "green", 0]], tg:[["T", "đã cam kết", "green", 1]],
         cap:`Đuôi có nghĩa là mọi nút đã có lần ghi đó. Đọc chỉ hỏi đuôi, nên luôn thấy dữ liệu đã cam kết.`}]},
      {t:"Đuôi trả lời", view: sq, beats:[
        {msg:[[0, 0.4, 1, 1.4, "ghi", "accent"], [1, 1.8, 2, 2.8, "", "accent"], [2, 3.2, 3, 4.2, "", "accent"]],
         cap:`Mỗi nút chỉ gửi cho đúng một nút kế. Đầu không phải gửi cho cả nhóm như leader ở 6.1.`},
        {msg:[[3, 5, 0, 7, "OK", "green"]],
         cap:`Đuôi báo OK cho khách. Mỗi nút làm một phần việc, nên băng thông được chia đều dọc chuỗi.`}]},
      {t:"CRAQ: đọc ở mọi nút", view: th, beats:[
        {bar:{a:[1, 30, "amber", "chuỗi", 40]},
         cap:`Chuỗi thường: mọi lượt đọc dồn vào đuôi. Thêm nút cũng không đọc nhanh hơn. Số liệu minh hoạ.`},
        {bar:{b:[2, 60, "green", "", 40], c:[3, 90, "green", "CRAQ", 40]},
         cap:`CRAQ (Terrace và Freedman, 2009) cho đọc ở mọi nút mà vẫn nhất quán mạnh, nên lượt đọc tăng gần tuyến tính theo số nút khi việc ghi ít.`}]},
    ]});
};

const sceneChainFail = () => {
  const g = V3("graph", {nodes: CH, edges: CHE, directed: true});
  const fx = V3("graph", {nodes:{...CH, C:[110, 270, "cấu hình", 24, "", false]}, edges:[...CHE, ["H", "T"], ["C", "H"], ["C", "T"]], directed: true,
                          e0:{"H-T":{hide:true}, "C-H":{dash:true}, "C-T":{dash:true}}});
  const cq = V3("grid", {rows:["đầu", "giữa", "đuôi"], cols:["bản v8", "đọc ra"], X0:100, cw:130, ch:34, gy:10, size:13});
  return mix3({
    idleTitle:"Một nút giữa chết, cả chuỗi đứng", tick: 3100,
    idle:"Chuỗi nối tiếp nên rất nhạy với một nút chết hay chậm, và đuôi thành điểm nóng.",
    acts:[
      {fail:true, t:"Lỗi 1 · nút giữa chết", view: g, beats:[
        {pk:[["K", "H", "", "accent", 0], ["H", "M", "", "accent", 1, 1]], n:{M:{t:"✕", tone:"red", dash:true}},
         cap:`Nút giữa chết. Lần ghi tới đầu rồi kẹt.`},
        {e:{"H-M":{tone:"red", cut:true}}, tg:[["K", "chờ mãi", "red", 1]],
         cap:`Chuỗi tự nó không biết nối lại. Khách chờ cho tới khi có ai sửa cấu hình. Một nút chậm cũng làm mọi lần ghi chậm theo.`}]},
      {fix:true, t:"Cách 1 · một dịch vụ cấu hình nối lại chuỗi", view: fx, beats:[
        {n:{M:{t:"✕", tone:"red", dash:true}}, e:{"C-H":{dash:false, tone:"violet"}, "C-T":{dash:false, tone:"violet"}}, tg:[["C", "bỏ nút giữa", "violet", 1]],
         cap:`Một dịch vụ cấu hình riêng (thường chạy đồng thuận, Chương 11) phát hiện nút chết và báo cấu hình mới cho đầu và đuôi.`},
        {e:{"H-T":{hide:false, tone:"green"}}, pk:[["H", "T", "", "green", 0]],
         cap:`Đầu gửi lại những lần ghi chưa tới đuôi. Cái giá: phải có thêm một hệ đồng thuận; trong lúc cấu hình lại thì ghi dừng.`}]},
      {fix:true, t:"Cách 2 · CRAQ: bản sạch và bản bẩn", view: cq, beats:[
        {c:{"0,0":["bẩn", "amber"], "1,0":["bẩn", "amber"], "2,0":["sạch", "green"]},
         cap:`Mỗi nút giữ bản v8 đang đi xuôi chuỗi là <b>bẩn</b> cho tới khi đuôi xác nhận ngược về thì mới thành <b>sạch</b>.`},
        {c:{"0,1":["hỏi đuôi: v7", "amber"], "1,1":["hỏi đuôi: v7", "amber"], "2,1":["v8", "green"]}, cp:0,
         cap:`Đọc ở nút có bản sạch thì trả ngay. Có bản bẩn thì hỏi đuôi số phiên bản đã cam kết (chỉ một con số nhỏ). Cái giá: khi ghi nhiều, nhiều lượt đọc vẫn phải hỏi đuôi.`}]},
    ]});
};

/* =====================================================================
   6.11 Bản sao nhân chứng (witness replica)
   ===================================================================== */
const WT = {K:[60, 165, "khách", 22], C1:[300, 55, "1c", 26, "bản đủ"], C2:[400, 165, "2c", 26, "bản đủ"], W3:[300, 275, "3w", 26, "nhân chứng", false]};
const WTE = [["K", "C1"], ["K", "C2"], ["K", "W3"]];

const sceneWitness = () => {
  const st = V3("grid", {rows:["5 bản đủ", "3 đủ, 2 chứng"], cols:["lưu", "chịu chết"], X0:150, cw:110, ch:34, gy:10, size:13});
  const g = V3("graph", {nodes: WT, edges: WTE, directed: true});
  const rd = V3("graph", {nodes: WT, edges: WTE, directed: true, n0:{C1:{sub:"v7"}, C2:{sub:"v6"}, W3:{sub:"giữ v7", tone:"amber"}}});
  return mix3({
    idleTitle:"Có cần năm bản đủ không?", tick: 3000,
    idle:"Quorum đa số cần nhiều bản sao, và mỗi bản lưu đủ dữ liệu là tốn đĩa. Petrov mô tả cách tách bản sao thành bản đủ và bản nhân chứng.",
    acts:[
      {t:"Tiết kiệm chỗ lưu", view: st, beats:[
        {c:{"0,0":["5 ×", "amber"], "0,1":["2 nút"]},
         cap:`Hệ số nhân bản 5 thì lưu 5 bản dữ liệu.`},
        {c:{"1,0":["3 ×", "green"], "1,1":["2 nút", "green"]}, cp:0,
         cap:`Nhân chứng bình thường chỉ lưu ghi nhận rằng một lần ghi đã xảy ra, không lưu dữ liệu. Petrov: n bản đủ và m nhân chứng chịu chết như n + m bản đủ, nếu theo đúng hai quy tắc.`}]},
      {t:"Ghi khi một bản đủ vắng mặt", view: g, beats:[
        {n:{C2:{t:"✕", tone:"red", dash:true}}, pk:[["K", "C1", "", "accent", 0], ["K", "W3", "", "amber", 0]],
         cap:`[1c, 2c, 3w]. Ghi v7, 2c đang tạm vắng.`},
        {n:{C1:{sub:"v7", tone:"green"}, W3:{sub:"tạm giữ v7", tone:"amber"}},
         cap:`Nhân chứng 3w được nâng lên tạm giữ bản ghi thay 2c. Đủ đa số 2/3, lần ghi thành công.`}]},
      {t:"Đọc và trả về cấu hình cũ", view: rd, beats:[
        {n:{C1:{t:"✕", tone:"red", dash:true}, C2:{t:"2c", tone:"base"}}, pk:[["C2", "K", "", "amber", 0], ["W3", "K", "", "green", 0]], tg:[["K", "lấy v7 từ 3w", "green", 1]],
         cap:`Sau đó 1c chết, chỉ còn [2c, 3w]. Đa số vẫn đủ; bản mới nhất lấy từ nhân chứng.`},
        {pk:[["K", "C2", "", "green", 0]], n:{C2:{sub:"v7", tone:"green"}, W3:{sub:"nhân chứng", tone:"base"}},
         cap:`Chép v7 sang 2c rồi xoá bản tạm khỏi 3w. Nhân chứng lại nhẹ như cũ.`}]},
    ]});
};

const WF = {C1:[100, 70, "1c", 24], C2:[100, 260, "2c", 24, "", false], W3:[260, 165, "3w", 24], W4:[410, 70, "4w", 24], W5:[410, 260, "5w", 24, "", false]};
const sceneWitnessFail = () => {
  const g = V3("graph", {nodes: WF, edges:[["C1", "W3"], ["C2", "W3"], ["W3", "W4"], ["W3", "W5"]], n0:{C1:{sub:"v7"}, C2:{sub:"v7"}}});
  const rule = V3("grid", {rows:["{3w,4w,5w}", "{1c,4w,5w}", "{2c,3w,4w}"], cols:["đa số", "có bản đủ"], X0:175, cw:110, ch:34, gy:10, size:13});
  const up = V3("graph", {nodes: WF, edges:[["C1", "W3"], ["C2", "W3"], ["W3", "W4"], ["W3", "W5"]], n0:{C1:{sub:"v7"}, C2:{sub:"v7"}}});
  return mix3({
    idleTitle:"Đa số toàn nhân chứng, không ai có dữ liệu", tick: 3100,
    idle:"Đa số vẫn là đa số, nhưng nếu trong đó không có bản đủ nào thì không ai đọc được giá trị.",
    acts:[
      {fail:true, t:"Lỗi · quorum chỉ có nhân chứng", view: g, beats:[
        {n:{C1:{t:"✕", tone:"red", dash:true}, C2:{t:"✕", tone:"red", dash:true}},
         cap:`[1c, 2c, 3w, 4w, 5w]. Hai bản đủ cùng chết.`},
        {n:{W3:{tone:"amber"}, W4:{tone:"amber"}, W5:{tone:"amber"}}, tg:[["W3", "3/5 nhưng không có v7", "red", 1]],
         cap:`Ba nhân chứng còn lại là đa số, biết v7 đã được ghi, nhưng không ai giữ dữ liệu v7. Đọc không trả được giá trị.`}]},
      {fix:true, t:"Cách 1 · quorum phải có ít nhất một bản đủ", view: rule, beats:[
        {c:{"0,0":["có", "green"], "1,0":["có", "green"], "2,0":["có", "green"]},
         cap:`Quy tắc 1 của Petrov: đọc và ghi bằng đa số, N/2 + 1 thành viên.`},
        {c:{"0,1":["không", "red"], "1,1":["có", "green"], "2,1":["có", "green"]}, cp:0,
         cap:`Quy tắc 2: trong quorum phải có ít nhất một bản đủ. Tập chỉ có nhân chứng thì từ chối phục vụ. Cái giá: có lúc đa số còn sống mà vẫn không đọc được.`}]},
      {fix:true, t:"Cách 2 · nâng nhân chứng lên khi bản đủ hỏng", view: up, beats:[
        {n:{C2:{t:"✕", tone:"red", dash:true}}, pk:[["C1", "W3", "", "amber", 0]], tg:[["W3", "nâng lên: giữ v7", "amber", 1]],
         cap:`Ngay khi một bản đủ chết hay ghi quá hạn, chép dữ liệu sang một nhân chứng, cho nó tạm làm bản đủ.`},
        {n:{C2:{t:"2c", tone:"green", dash:false, sub:"v7"}, W3:{sub:"", tone:"base"}}, tg:[["W3", "trả về nhân chứng", "green", 1]],
         cap:`Bản đủ hồi phục thì nhân chứng trở lại như cũ, hoặc bản vừa hồi phục làm nhân chứng. Cái giá: chép dữ liệu lúc đang có sự cố, và phải có cơ chế sửa (6.6) chạy đúng. Spanner và Cassandra có triển khai kiểu này.`}]},
    ]});
};

function quizHTML(el){
  const Q = [
    ["Leader bất đồng bộ báo OK cho khách rồi chết trước khi follower nhận thay đổi. Chuyện gì xảy ra với lần ghi đó khi follower được nâng lên?", ["Follower tự lấy lại từ khách", "Lần ghi mất, dù khách đã nhận OK", "Lần ghi được giữ trong log của follower"], 1, "Bất đồng bộ đổi độ bền lấy tốc độ (DDIA ch.5 Synchronous Versus Asynchronous; bản Việt ch.6)."],
    ["Vì sao gần như không ai cho mọi follower đều đồng bộ?", ["Vì tốn đĩa", "Vì một follower chết hay chậm là mọi lần ghi phải dừng", "Vì follower không đọc được"], 1, "Thực tế dùng bán đồng bộ: một follower đồng bộ, còn lại bất đồng bộ (DDIA ch.5)."],
    ["Sau failover, leader mới tái dùng id tự tăng 101, 102 mà leader cũ đã cấp và Redis vẫn giữ. Nguyên nhân gốc là gì?", ["Redis lỗi", "Leader mới thiếu các lần ghi chưa nhân bản của leader cũ, và hệ thống ngoài đã dựa vào chúng", "Đồng hồ lệch"], 1, "Sự cố GitHub mà Kleppmann kể (DDIA ch.5 Leader failure: Failover)."],
    ["Câu lệnh <code>UPDATE ... SET t = NOW()</code> được nhân bản theo kiểu gửi câu lệnh. Rủi ro là gì?", ["Không có", "Mỗi follower tính NOW() riêng, các bản sao lệch nhau", "Follower không chạy được câu lệnh"], 1, "Câu lệnh không tất định; leader phải thay bằng giá trị cố định, hoặc dùng log logic (DDIA ch.5 Statement-based replication)."],
    ["Bạn đăng bình luận, tải lại trang và không thấy nó. Đảm bảo nào bị vi phạm?", ["Đọc đơn điệu", "Đọc lại được cái mình vừa ghi", "Tiền tố nhất quán"], 1, "Read-after-write, hay read-your-writes (DDIA ch.5; DS §7.3.4)."],
    ["Hai DC, mỗi DC một leader. Hai người sửa cùng tiêu đề, mỗi người ở một DC. Khi nào hệ thống phát hiện xung đột?", ["Ngay khi ghi, trước khi báo OK", "Sau, khi hai leader chép thay đổi cho nhau", "Không bao giờ"], 1, "Nhân bản nhiều leader phát hiện xung đột bất đồng bộ (DDIA ch.5 Handling Write Conflicts)."],
    ["n = 3, w = 2, r = 2. Một lần ghi chỉ tới được một nút và khách nhận lỗi. Lần đọc sau có thể ra gì?", ["Luôn giá trị cũ", "Có lúc giá trị mới, có lúc giá trị cũ", "Luôn giá trị mới"], 1, "Ghi thất bại không được rút lại (DDIA ch.5 Limitations of Quorum Consistency; DBI ch.12 Quorums)."],
    ["Quorum lỏng nhận ghi vào nút D thay cho nút nhà B. Vì sao w + r > n không còn đủ?", ["Vì D chậm", "Vì lần đọc hỏi các nút nhà, có thể không ai trong đó giữ bản mới", "Vì r phải bằng n"], 1, "Quorum lỏng chỉ hứa dữ liệu nằm đâu đó trên w nút (DDIA ch.5 Sloppy Quorums; DBI ch.12 Hinted Handoff)."],
    ["Ghi cuối thắng (LWW) theo timestamp đồng hồ máy. Rủi ro lớn nhất?", ["Chậm", "Lần ghi tới sau thật sự có thể bị bỏ âm thầm nếu đồng hồ lệch", "Không hội tụ"], 1, "LWW hội tụ nhưng mất ghi; an toàn chỉ khi mỗi lần ghi một khoá riêng (DDIA ch.5 Last write wins)."],
    ["Vector phiên bản [2,1,0] và [0,0,1]. Quan hệ của hai lần ghi?", ["[2,1,0] xảy ra sau", "Đồng thời, phải giữ cả hai", "[0,0,1] xảy ra sau"], 1, "Không vector nào lớn hơn hoặc bằng ở mọi vị trí (DDIA ch.5 Version vectors; DBI ch.12 Vector Clocks)."],
    ["Bỏ phiếu Gifford với N = 12, r = 7, w = 6. Lỗi gì có thể xảy ra?", ["Đọc ra giá trị cũ", "Hai lần ghi cùng được nhận mà không phát hiện xung đột", "Không ghi được"], 1, "Cần w > N/2 để chống xung đột ghi-ghi (DS §7.5.3, Hình 7-22b)."],
    ["Năm bản sao gồm 2 bản đủ và 3 nhân chứng. Quorum {3w, 4w, 5w} có dùng được không?", ["Có, vì là đa số", "Không, quorum phải có ít nhất một bản đủ", "Có, nếu đọc lại từ nhân chứng"], 1, "Quy tắc thứ hai của Petrov (DBI ch.11 Witness Replicas)."],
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
   Nội dung các bước. Nguồn: DDIA = Kleppmann ấn bản 1, Ch.5 Replication (bản Việt là ấn bản 2: Ch.6);
   DS = Tanenbaum & van Steen 2e §7.3 (client-centric), §7.5 (consistency protocols); DBI = Petrov Ch.11–12;
   DSGO = Jeffery Ch.7. Trang là trang PDF.
   ===================================================================== */
const lab = html => note("lab", `<b>Thực hành.</b> ${html}`);
const failBody = ({sym, cause, fixes, after = ""}) =>
  note("fail", `<b>Biểu hiện.</b> ${sym}`) +
  `<h4 class="sec">Nguyên nhân</h4><p>${cause}</p>` +
  `<h4 class="sec">Cách khắc phục</h4><ol class="fixes">${fixes.map(([nm, how, cost], i) => `<li><b>Cách ${i + 1} · ${nm}.</b> ${how}${cost ? `<span class="cost">Cái giá: ${cost}</span>` : ""}</li>`).join("")}</ol>` + after;
const thin = html => note("deep", `<b>Nguồn mỏng.</b> ${html}`);
const V6 = (p, label, vi) => ["DDIA", p, label, {vi, viLabel:"Ch.6"}];

const STEPS = [
 { short:"Leader, follower", tag:"6.1 Cơ chế", cls:"", title:"Một nút nhận ghi, các nút khác chép theo",
   scene: sceneLF,
   body:`<p>Nhân bản là giữ cùng dữ liệu trên nhiều máy, vì ba lý do: để dữ liệu ở gần người dùng, để hệ thống chạy tiếp khi một máy chết, và để có nhiều máy cùng phục vụ đọc. Phần khó không nằm ở việc chép dữ liệu một lần, mà ở việc <b>xử lý các thay đổi</b>.</p>
     <p>Cách phổ biến nhất là <b>leader và follower</b> (còn gọi là primary-backup, master-slave):</p>
     <ul><li>Một replica là leader. Mọi lần ghi phải gửi tới leader.</li>
       <li>Leader ghi vào bản của mình rồi gửi thay đổi cho các follower qua <b>luồng nhân bản</b> (replication log), theo đúng thứ tự.</li>
       <li>Đọc thì hỏi leader hay follower nào cũng được.</li></ul>
     <p>Câu hỏi quan trọng nhất là leader có chờ follower không:</p>
     <ul><li><b>Đồng bộ</b>: chờ follower xác nhận rồi mới báo OK. Follower chắc chắn có bản mới nhất, nhưng một follower chết là ghi dừng.</li>
       <li><b>Bất đồng bộ</b>: báo OK ngay. Nhanh và chịu được follower chết, nhưng leader chết thì các lần ghi chưa chép bị mất.</li>
       <li><b>Bán đồng bộ</b>: đúng một follower đồng bộ, còn lại bất đồng bộ. Luôn có ít nhất hai nút giữ bản mới nhất.</li></ul>`
     + note("insight", `<b>Tanenbaum gọi đây là giao thức primary-backup ghi từ xa</b> (remote-write, §7.5.2): cùng một ý, nhìn từ phía lý thuyết nhất quán. Kiểu chặn của Tanenbaum chính là đồng bộ của Kleppmann. Bước 6.9 quay lại góc nhìn này.`),
   src:[V6(174,"Ch.5 Leaders and Followers",226),V6(175,"Ch.5 Synchronous Versus Asynchronous Replication",228),V6(176,"Ch.5 bán đồng bộ",228),["DS",327,"§7.5.2 Primary-Based Protocols, Hình 7-20"],["DSGO",129,"Ch.7 replicating logs"]] },

 { short:"Lỗi: mất ghi, kẹt ghi", tag:"6.1 Lỗi và cách sửa", cls:"fail", title:"Mất ghi đã báo OK, hoặc không ghi được gì",
   scene: sceneLFFail,
   body: failBody({
     sym:`Khách được báo ghi thành công, sau một lần leader chết thì dữ liệu đó không còn. Hoặc ngược lại: một follower treo làm mọi lần ghi treo theo.`,
     cause:`Đồng bộ hay bất đồng bộ là chọn giữa hai kiểu hỏng. Bất đồng bộ không bền: OK được báo trước khi có bản thứ hai. Đồng bộ hoàn toàn không sẵn sàng: mỗi lần ghi phụ thuộc vào nút chậm nhất.`,
     fixes:[["Bán đồng bộ", `một follower đồng bộ, các follower khác bất đồng bộ.`, `vẫn chờ một vòng mạng mỗi lần ghi; nếu chính follower đồng bộ chậm thì ghi chậm theo cho tới khi đổi người.`],
            ["Đổi follower đồng bộ khi nó chết", `follower đồng bộ chết hay chậm thì nâng một follower bất đồng bộ lên thay.`, `phải phát hiện chậm cho đúng; trong lúc đổi, chỉ còn một bản mới nhất.`],
            ["Theo dõi độ trễ nhân bản", `đo khoảng cách vị trí log giữa leader và từng follower, báo động khi vượt ngưỡng.`, `chỉ giúp biết, không ngăn được mất ghi; với bất đồng bộ, con số này chính là lượng ghi sẽ mất nếu leader chết lúc đó.`]],
     after: note("tip", `Kleppmann nhắc chain replication là một hướng nghiên cứu để có nhân bản đồng bộ mà vẫn nhanh và sẵn sàng; xem 6.10.`) }),
   src:[V6(175,"Ch.5 đồng bộ: một nút chết thì ghi dừng",228),V6(176,"Ch.5 bất đồng bộ: ghi đã xác nhận có thể mất",229),V6(177,"Ch.5 Research on Replication",229),V6(183,"Ch.5 độ trễ nhân bản",237)] },

 { short:"Follower mới, failover", tag:"6.2 Cơ chế", cls:"", title:"Thêm follower và thay leader mà không dừng máy",
   scene: sceneFailover,
   body:`<p><b>Thêm follower mới.</b> Chép thẳng file dữ liệu thì không được, vì dữ liệu đang đổi. Cách làm:</p>
     <ol><li>Chụp một snapshot nhất quán của leader, gắn với một <b>vị trí chính xác trong log</b> (PostgreSQL gọi là log sequence number, MySQL gọi là binlog coordinates).</li>
       <li>Chép snapshot sang follower mới.</li>
       <li>Follower xin leader mọi thay đổi kể từ vị trí đó và áp dần cho tới khi bắt kịp.</li></ol>
     <p><b>Follower chết.</b> Nó nhớ vị trí log cuối cùng đã áp, khởi động lại thì xin tiếp từ đó (catch-up recovery).</p>
     <p><b>Leader chết: failover</b>, ba bước:</p>
     <ol><li><b>Xác định leader đã chết</b>, thường bằng timeout vì không có cách nào chắc hơn.</li>
       <li><b>Chọn leader mới</b>: bầu, hoặc một nút điều khiển chỉ định. Ứng viên tốt nhất là follower có bản mới nhất.</li>
       <li><b>Cấu hình lại</b> để khách ghi vào leader mới, và để leader cũ khi sống lại biết mình đã thành follower.</li></ol>`,
   src:[V6(177,"Ch.5 Setting Up New Followers",229),V6(178,"Ch.5 Follower failure: Catch-up recovery",232),V6(179,"Ch.5 Leader failure: Failover",233)] },

 { short:"Lỗi: failover hỏng", tag:"6.2 Lỗi và cách sửa", cls:"fail", title:"Failover làm hỏng nhiều hơn nó sửa",
   scene: sceneFailoverFail,
   body: failBody({
     sym:`Sau khi đổi leader, khoá chính bị cấp trùng, dữ liệu ở hệ thống khác không khớp, hoặc có hai nút cùng tin mình là leader. Có khi failover xảy ra chỉ vì tải cao, rồi làm tải cao hơn.`,
     cause:`Leader mới có thể thiếu các lần ghi bất đồng bộ cuối của leader cũ. Ở GitHub, một follower MySQL thiếu dữ liệu được nâng lên và cấp lại các id tự tăng mà Redis vẫn đang giữ; một số dữ liệu riêng tư lộ sang người dùng khác. Leader cũ sống lại có thể vẫn nhận ghi (split brain). Timeout ngắn thì failover không cần thiết khi mạng chỉ chậm.`,
     fixes:[["Chọn follower mới nhất", `so vị trí log, nâng follower mất ít ghi nhất.`, `bất đồng bộ thì vẫn có thể mất; thường phải bỏ hẳn các lần ghi chưa chép của leader cũ, phá cam kết độ bền với khách.`],
            ["Số nhiệm kỳ (epoch) và fencing", `mỗi leader mang một số nhiệm kỳ tăng dần; nút nào thấy số lớn hơn thì từ chối leader cũ và leader cũ phải lui.`, `cần một nơi cấp số đáng tin cậy, thường là dịch vụ đồng thuận (Chương 5, Chương 12).`],
            ["Timeout hợp lý, hoặc làm bằng tay", `timeout dài hơn để khỏi đổi leader khi chỉ là tải cao; nhiều đội vận hành chọn failover bằng tay.`, `leader chết thật thì khôi phục lâu hơn.`]] }),
   src:[V6(180,"Ch.5 failover: ghi bị bỏ, sự cố GitHub",233),V6(180,"Ch.5 split brain, chọn timeout",234),["DSGO",147,"Ch.8 nhiệm kỳ trong Raft"]] },

 { short:"Log nhân bản", tag:"6.3 Cơ chế", cls:"", title:"Leader gửi cho follower cái gì",
   scene: sceneLog,
   body:`<p>Có bốn cách hiện thực luồng nhân bản:</p>
     <ul><li><b>Theo câu lệnh</b> (statement-based): gửi nguyên câu INSERT, UPDATE, DELETE. Gọn, nhưng câu lệnh không tất định (<code>NOW()</code>, <code>RAND()</code>), câu phụ thuộc dữ liệu có sẵn (id tự tăng, <code>UPDATE ... WHERE</code>) và câu có tác dụng phụ (trigger, hàm) cho kết quả khác nhau ở mỗi replica. MySQL dùng trước 5.1; VoltDB dùng nhưng bắt giao dịch phải tất định.</li>
       <li><b>Gửi nhật ký ghi trước</b> (WAL shipping): gửi chính chuỗi byte mà công cụ lưu trữ ghi xuống đĩa. PostgreSQL và Oracle làm vậy. Điểm yếu: gắn chặt với định dạng lưu trữ, leader và follower thường phải cùng phiên bản phần mềm.</li>
       <li><b>Log logic theo dòng</b> (row-based): mỗi lần sửa ghi giá trị mới của từng dòng. MySQL binlog ở chế độ dòng. Tách khỏi định dạng đĩa, và dễ cho hệ thống ngoài đọc: đây là nền của <b>change data capture</b> (CDC).</li>
       <li><b>Theo trigger</b>: code của ứng dụng chép thay đổi vào bảng phụ, một tiến trình ngoài đọc bảng đó. Linh hoạt nhất, nhưng chậm và dễ lỗi hơn.</li></ul>`
     + note("insight", `<b>Bản tiếng Việt (ấn bản 2)</b> bỏ phần nhân bản theo trigger và đẩy CDC sang chương về luồng sự kiện; ba kiểu còn lại giữ nguyên ý.`),
   src:[V6(180,"Ch.5 Implementation of Replication Logs: statement-based",234),V6(181,"Ch.5 Write-ahead log shipping",235),V6(182,"Ch.5 Logical (row-based) log replication",236),["DDIA",183,"Ch.5 Trigger-based replication (ấn bản 1)"]] },

 { short:"Lỗi: log lệch, kẹt nâng cấp", tag:"6.3 Lỗi và cách sửa", cls:"fail", title:"Bản sao lệch âm thầm, nâng cấp phải dừng máy",
   scene: sceneLogFail,
   body: failBody({
     sym:`Follower có cùng dãy câu lệnh với leader mà giá trị khác. Hoặc không nâng cấp phần mềm cơ sở dữ liệu được nếu không dừng cả hệ thống.`,
     cause:`Câu lệnh được chạy lại ở nơi khác, với đồng hồ, bộ sinh số ngẫu nhiên và trạng thái khác. WAL thì ngược lại: chính xác tới từng byte, nhưng follower phải hiểu đúng định dạng byte đó.`,
     fixes:[["Leader thay giá trị cố định", `leader tính <code>NOW()</code>, <code>RAND()</code>, id tự tăng rồi gửi kết quả thay cho lời gọi hàm.`, `có quá nhiều trường hợp ngoại lệ; Kleppmann nói các kiểu khác thường được ưa hơn.`],
            ["Log logic theo dòng", `gửi "chèn dòng id 42 với các cột", "sửa dòng 42: x = 5".`, `log to hơn với câu lệnh sửa nhiều dòng; không chép được logic như trigger.`],
            ["Nâng cấp cuốn chiếu", `với log tương thích hai chiều, nâng follower trước, rồi failover để nâng leader.`, `cần log logic hoặc giao thức nhân bản cho phép khác phiên bản; vẫn có một lần failover.`]] }),
   src:[V6(181,"Ch.5 câu lệnh không tất định",235),V6(181,"Ch.5 WAL gắn với phiên bản, nâng cấp",236),V6(182,"Ch.5 log logic: tương thích ngược, CDC",236)] },

 { short:"Độ trễ nhân bản", tag:"6.4 Cơ chế", cls:"", title:"Follower luôn đi sau một chút",
   scene: sceneLag,
   body:`<p>Đọc nhiều ghi ít thì thêm nhiều follower và chia đọc cho chúng (read scaling). Kiểu này chỉ chạy được với bất đồng bộ, vì thế ai đọc trúng follower đi sau sẽ thấy dữ liệu cũ. Ngừng ghi một lúc thì follower bắt kịp: đó là <b>nhất quán sau cùng</b> (eventual consistency). "Sau cùng" là bao lâu thì không có giới hạn: bình thường vài phần nhỏ của giây, lúc quá tải có thể vài phút.</p>
     <p>Hai nhóm tác giả mô tả cùng một ý theo hai cách:</p>
     <ul><li><b>Kleppmann</b> nêu ba bất thường và ba đảm bảo che chúng: đọc lại được cái mình vừa ghi (read-after-write), đọc đơn điệu (monotonic reads), đọc tiền tố nhất quán (consistent prefix).</li>
       <li><b>Tanenbaum</b> gọi chung là <b>nhất quán lấy khách làm tâm</b> (client-centric) với bốn đảm bảo cho một khách di động: đọc đơn điệu, ghi đơn điệu (monotonic writes), đọc lại cái mình ghi (read your writes), ghi theo đọc (writes follow reads).</li></ul>
     <p>Các đảm bảo này chỉ nói về <b>một khách</b>, không nói gì về những gì khách khác thấy. Chương 7 sẽ đặt chúng cạnh các mô hình nhất quán mạnh hơn.</p>`,
   src:[V6(183,"Ch.5 Problems with Replication Lag",237),V6(184,"Ch.5 Reading Your Own Writes",239),V6(186,"Ch.5 Monotonic Reads",241),V6(187,"Ch.5 Consistent Prefix Reads",242),["DS",309,"§7.3.1 Eventual Consistency"],["DS",310,"§7.3.2 Monotonic Reads"],["DS",311,"§7.3.3 Monotonic Writes"],["DS",313,"§7.3.4 Read Your Writes"],["DS",314,"§7.3.5 Writes Follow Reads"],["DBI",254,"Ch.11 Session Models"]] },

 { short:"Lỗi: đọc ra dữ liệu cũ", tag:"6.4 Lỗi và cách sửa", cls:"fail", title:"Bình luận vừa đăng đã biến mất",
   scene: sceneLagFail,
   body: failBody({
     sym:`Người dùng không thấy cái mình vừa đăng; tải lại thì số bình luận giảm; câu trả lời hiện ra trước câu hỏi.`,
     cause:`Các lần đọc liên tiếp rơi vào các follower ở các mức trễ khác nhau. Với dữ liệu đã phân vùng (Chương 9), các phân vùng nhân bản độc lập nên thứ tự giữa chúng không được giữ.`,
     fixes:[["Đọc cái mình sửa từ leader", `những gì chỉ chính người dùng sửa được (hồ sơ của mình), hoặc mọi thứ trong một phút sau khi ghi, thì đọc từ leader.`, `leader gánh thêm đọc; nhiều thiết bị thì thiết bị kia không biết bạn vừa ghi; ở nhiều DC thì phải định tuyến về DC của leader.`],
            ["Mỗi người đọc một replica", `chọn replica theo băm id người dùng: đọc đơn điệu.`, `replica đó chết thì phải đổi, và lần đổi đó vẫn có thể thấy lùi.`],
            ["Nhớ vị trí log của lần ghi", `khách giữ timestamp logic hay vị trí log của lần ghi cuối; replica chưa tới vị trí đó thì chờ hoặc chuyển yêu cầu.`, `đọc có thể chậm hơn; nhiều thiết bị thì phải đồng bộ con số này qua máy chủ. Câu trả lời trước câu hỏi thì sửa bằng cách ghi các thứ có quan hệ nhân quả vào cùng một phân vùng.`]],
     after: note("tip", `Kleppmann kết: giả vờ nhân bản là đồng bộ trong khi nó bất đồng bộ là công thức cho rắc rối về sau. Nếu ứng dụng cần đảm bảo mạnh, hãy để cơ sở dữ liệu lo, đó là lý do của giao dịch (Chương 10).`) }),
   src:[V6(184,"Ch.5 Reading Your Own Writes: các cách sửa",239),V6(186,"Ch.5 Monotonic Reads: băm id người dùng",241),V6(187,"Ch.5 Consistent Prefix Reads",242),V6(189,"Ch.5 Solutions for Replication Lag",244),["DS",313,"§7.3.4 Read Your Writes (web cache)"]] },

 { short:"Nhiều leader", tag:"6.5 Cơ chế", cls:"", title:"Mỗi nơi một leader",
   scene: sceneML,
   body:`<p>Nhân bản <b>nhiều leader</b> (multi-leader, master-master) cho nhiều nút cùng nhận ghi. Mỗi leader đồng thời là follower của các leader khác. Trong một DC thì hiếm khi đáng làm; nó có ý nghĩa ở ba tình huống:</p>
     <ul><li><b>Nhiều trung tâm dữ liệu</b>: mỗi DC một leader. Ghi xử lý tại chỗ, DC chết thì DC khác chạy tiếp, mạng giữa các DC chập chờn không làm ghi treo.</li>
       <li><b>Khách chạy ngoại tuyến</b>: lịch trên điện thoại, laptop. Mỗi thiết bị có kho cục bộ là một leader; "độ trễ nhân bản" có thể là vài ngày. Ấn bản 2 gọi nhóm này là sync engine và phần mềm local-first.</li>
       <li><b>Soạn thảo cùng lúc</b> (Google Docs): mỗi lần gõ phím là một lần ghi vào bản cục bộ rồi được đồng bộ.</li></ul>
     <p>Cái giá chung: hai leader có thể nhận hai lần ghi xung đột vào cùng dữ liệu, và xung đột chỉ được phát hiện <b>sau</b> khi cả hai đã báo OK. Vì vậy nhân bản nhiều leader thường bị xem là khu vực nguy hiểm, nên tránh nếu được.</p>`,
   src:[V6(190,"Ch.5 Multi-Leader Replication",245),V6(190,"Ch.5 Multi-datacenter operation, Hình 5-6",246),V6(192,"Ch.5 Clients with offline operation, collaborative editing",250),V6(192,"Ch.5 Handling Write Conflicts, Hình 5-7",253)] },

 { short:"Lỗi: xung đột ghi", tag:"6.5 Lỗi và cách sửa", cls:"fail", title:"Hai bản sao không bao giờ khớp lại",
   scene: sceneMLFail,
   body: failBody({
     sym:`Hai DC giữ hai giá trị khác nhau mãi mãi; một thay đổi ở DC này không tới DC kia; follower báo lỗi "sửa một dòng không tồn tại".`,
     cause:`Không có thứ tự toàn cục giữa các lần ghi ở các leader khác nhau. Áp "cái tới sau" làm mỗi nơi ra một kết quả. Kiểu nối <b>vòng</b> và <b>sao</b> phụ thuộc vào nút trung chuyển; kiểu <b>tất cả với tất cả</b> chịu lỗi tốt hơn nhưng các đường nhanh chậm khác nhau làm thay đổi vượt mặt nhau.`,
     fixes:[["Tránh xung đột", `mọi lần ghi của một bản ghi đi qua cùng một leader (DC nhà của người dùng).`, `đổi DC nhà khi DC chết hay người dùng chuyển vùng thì vẫn có thể xung đột.`],
            ["Hội tụ về một giá trị", `ghi cuối thắng theo một mã duy nhất, hoặc gộp giá trị, hoặc giữ mọi phiên bản cho code ứng dụng giải (khi ghi hay khi đọc, như CouchDB).`, `LWW làm mất ghi; gộp đòi code riêng. CRDT, cấu trúc tự gộp đúng, là chủ đề Chương 8.`],
            ["Nối tất cả với tất cả, sắp thứ tự bằng vector phiên bản", `mỗi thay đổi mang vector phiên bản; nút nhận giữ lại thay đổi chưa đủ phụ thuộc.`, `metadata lớn theo số leader; Kleppmann lưu ý nhiều hệ chưa làm đúng, nên kiểm thử kỹ.`]] }),
   src:[V6(194,"Ch.5 Conflict avoidance",254),V6(194,"Ch.5 Converging toward a consistent state",255),V6(195,"Ch.5 Custom conflict resolution logic",256),V6(196,"Ch.5 Automatic Conflict Resolution",257),V6(197,"Ch.5 Multi-Leader Replication Topologies, Hình 5-8",248),V6(198,"Ch.5 thay đổi vượt mặt, Hình 5-9",249)] },

 { short:"Không leader, quorum", tag:"6.6 Cơ chế", cls:"", title:"Ghi vào nhiều bản, đọc từ nhiều bản",
   scene: sceneQuorum,
   body:`<p>Amazon Dynamo (2007) phổ biến lại kiểu <b>không leader</b>: Riak, Cassandra, Voldemort, ScyllaDB theo mô hình này. Khách (hoặc một nút điều phối thay mặt khách) gửi ghi tới mọi replica của khoá cùng lúc, không có thứ tự nào được áp đặt.</p>
     <p>Với n replica, chờ <b>w</b> xác nhận khi ghi và hỏi <b>r</b> nút khi đọc. Nếu <b>w + r &gt; n</b> thì tập ghi và tập đọc giao nhau, nên lần đọc thấy ít nhất một bản mới nhất; số phiên bản cho biết bản nào mới.</p>
     <ul><li>Thường chọn n lẻ (3 hoặc 5), w = r = (n + 1)/2.</li>
       <li>w = n, r = 1: đọc rẻ, nhưng một nút chết là ghi dừng.</li>
       <li>w = 1, r = n: ghi rẻ, nhưng một nút chết là đọc dừng.</li></ul>
     <p>Nút chết không cần failover. Khi nó sống lại, có hai cơ chế đưa nó về đúng:</p>
     <ul><li><b>Sửa khi đọc</b> (read repair): khách thấy một bản cũ thì ghi bản mới ngược lại.</li>
       <li><b>Chống entropy</b> (anti-entropy): tiến trình nền so các replica và chép phần thiếu.</li></ul>`
     + note("insight", `<b>Petrov gọi đây là nhất quán có thể chỉnh</b> (tunable consistency): Cassandra cho chọn ONE, QUORUM, ALL theo từng câu lệnh. Gifford đưa ra ý bỏ phiếu này từ 1979; Tanenbaum trình bày ở §7.5.3.`),
   src:[V6(199,"Ch.5 Leaderless Replication",260),V6(199,"Ch.5 Writing to the Database When a Node Is Down, Hình 5-10",261),V6(200,"Ch.5 Read repair and anti-entropy",262),V6(201,"Ch.5 Quorums for reading and writing, Hình 5-11",263),["DBI",256,"Ch.11 Tunable Consistency"],["DBI",257,"Ch.11 Quorums: ⌊N/2⌋ + 1"],["DS",330,"§7.5.3 Quorum-Based Protocols"]] },

 { short:"Lỗi: quorum vẫn cũ", tag:"6.6 Lỗi và cách sửa", cls:"fail", title:"w + r > n mà vẫn đọc ra giá trị cũ",
   scene: sceneQuorumFail,
   body: failBody({
     sym:`Hai lần đọc liên tiếp ra hai giá trị khác nhau; một lần ghi đã báo lỗi vẫn hiện ra; một giá trị mới biến mất sau khi một nút được dựng lại.`,
     cause:`Kleppmann liệt kê các kẽ hở: quorum lỏng (6.7); hai lần ghi đồng thời; ghi và đọc đồng thời (lần ghi mới chỉ tới vài nút); ghi thất bại ở một số nút nhưng không được rút lại ở các nút đã nhận; nút mang bản mới chết rồi được khôi phục từ bản cũ; và các tình huống thời điểm. Petrov thêm: quorum không bảo đảm đọc đơn điệu khi ghi dở dang.`,
     fixes:[["Sửa khi đọc", `ghi bản mới ngược vào replica cũ mà lần đọc gặp. Petrov: sửa khi đọc kiểu chặn (blocking read repair) cho đọc đơn điệu, đổi lại kém sẵn sàng hơn.`, `giá trị ít được đọc thì có thể cũ rất lâu.`],
            ["Chống entropy bằng cây Merkle", `so băm theo từng nhánh để chỉ chép vùng khoá lệch.`, `tốn băng thông nền; không theo thứ tự nào; dựng lại cây khi dữ liệu đổi cũng tốn.`],
            ["Đo độ cũ", `với leader thì đo vị trí log; không leader thì đo xác suất đọc ra bản mới theo thời gian sau khi ghi.`, `chỉ cho biết; cần tuyến tính hoá thì phải dùng đồng thuận (Chương 11).`]],
     after: thin(`Mô hình xác suất độ cũ (PBS) của Bailis chỉ được Kleppmann nhắc tên, không có trên kệ; số liệu ở biểu đồ là minh hoạ.`) }),
   src:[V6(203,"Ch.5 Limitations of Quorum Consistency",265),V6(204,"Ch.5 Monitoring staleness",266),["DBI",257,"Ch.11 quorum không đơn điệu khi ghi dở"],["DBI",266,"Ch.12 Read Repair"],["DBI",268,"Ch.12 Merkle Trees"]] },

 { short:"Quorum lỏng", tag:"6.7 Cơ chế", cls:"", title:"Không tới được nút nhà thì ghi tạm chỗ khác",
   scene: sceneSloppy,
   body:`<p>Trong một cụm lớn, mỗi khoá chỉ có n nút "nhà". Khi mạng cắt khách khỏi đủ số nút nhà, có hai lựa chọn: báo lỗi, hoặc nhận ghi vào các nút còn tới được dù chúng không phải nhà của khoá đó.</p>
     <ul><li><b>Quorum lỏng</b> (sloppy quorum): vẫn đủ w và r xác nhận, nhưng có thể gồm cả nút không phải nhà.</li>
       <li><b>Trao lại có ghi chú</b> (hinted handoff): nút giữ hộ ghi chú "bản này của B", và khi B về thì gửi lại cho B.</li></ul>
     <p>Quorum lỏng tăng khả năng ghi, nhưng không còn là quorum theo nghĩa 6.6: nó chỉ hứa dữ liệu nằm đâu đó trên w nút. Riak bật mặc định; Cassandra và Voldemort tắt mặc định. Petrov thêm: trong Cassandra, trừ khi dùng mức ANY, các bản giữ hộ không được tính vào số xác nhận, vì dữ liệu trong log hint không đọc được.</p>`,
   src:[V6(205,"Ch.5 Sloppy Quorums and Hinted Handoff",268),V6(206,"Ch.5 Multi-datacenter operation (không leader)",268),["DBI",267,"Ch.12 Hinted Handoff"]] },

 { short:"Lỗi: quorum lỏng", tag:"6.7 Lỗi và cách sửa", cls:"fail", title:"Ghi đã OK mà đọc quorum vẫn ra bản cũ",
   scene: sceneSloppyFail,
   body: failBody({
     sym:`Lần đọc r nút trả giá trị cũ dù lần ghi w nút đã thành công; hoặc một lần ghi đã OK biến mất sau vài sự cố liên tiếp.`,
     cause:`Bản mới nằm ở nút giữ hộ, không thuộc n nút mà lần đọc hỏi. Bản giữ hộ cũng là một bản sao tạm: nếu nút giữ hộ chết trước khi trao, số bản thật của lần ghi ít hơn w.`,
     fixes:[["Mức nhất quán không tính bản giữ hộ", `dùng ONE hay QUORUM thay vì ANY.`, `lúc mạng đứt sẽ có lần ghi bị từ chối.`],
            ["Tắt quorum lỏng", `không đủ nút nhà thì báo lỗi.`, `kém sẵn sàng khi mạng đứt.`],
            ["Hint có hạn, rồi chạy repair", `chỉ giữ hint trong một cửa sổ thời gian; nút vắng lâu hơn thì về phải chạy chống entropy.`, `repair tốn băng thông; trước khi xong thì đọc vẫn có thể cũ.`]],
     after: thin(`Cửa sổ giữ hint mặc định 3 giờ là thông số của Cassandra, lấy từ tài liệu Cassandra, không có trong bốn cuốn sách.`) }),
   src:[V6(205,"Ch.5 quorum lỏng không bảo đảm đọc mới",268),["DBI",267,"Ch.12 Hinted Handoff: ANY"],["DBI",268,"Ch.12 Merkle Trees"]] },

 { short:"Ghi đồng thời", tag:"6.8 Cơ chế", cls:"", title:"Phát hiện hai lần ghi đồng thời",
   scene: sceneConc,
   body:`<p>Không leader (và nhiều leader) thì các lần ghi cùng khoá tới mỗi replica theo thứ tự khác nhau. Muốn hội tụ, phải biết hai lần ghi có quan hệ gì:</p>
     <ul><li>A <b>xảy ra trước</b> B (happens-before) nếu B biết A, phụ thuộc A, hay dựa trên A.</li>
       <li>A và B <b>đồng thời</b> nếu không lần nào biết lần kia, dù cách nhau bao lâu theo đồng hồ.</li></ul>
     <p>Nếu B xảy ra sau thì B ghi đè A. Nếu đồng thời thì có xung đột cần giải.</p>
     <p><b>Với một replica</b>: máy chủ giữ số phiên bản cho mỗi khoá. Khách phải đọc trước khi ghi và gửi kèm số phiên bản đã đọc. Máy chủ ghi đè mọi giá trị tới phiên bản đó, giữ các giá trị có phiên bản cao hơn: chúng là <b>anh em</b> (siblings) đồng thời. Khách lần sau đọc, gộp anh em, rồi ghi lại.</p>
     <p><b>Với nhiều replica</b>: mỗi replica có số phiên bản riêng; tập các số là <b>vector phiên bản</b>. So từng thành phần cho biết trước, sau hay đồng thời. Riak dùng biến thể vector phiên bản dạng chấm.</p>`
     + note("insight", `<b>Vector phiên bản khác đồng hồ vector</b> một chút: Kleppmann lưu ý hai thứ giống nhau nhưng không hoàn toàn trùng. Đồng hồ vector của Chương 3 đếm sự kiện của tiến trình; vector phiên bản đếm phiên bản của dữ liệu trên replica.`),
   src:[V6(206,"Ch.5 Detecting Concurrent Writes, Hình 5-12",269),V6(209,"Ch.5 The happens-before relationship and concurrency",270),V6(209,"Ch.5 Capturing the happens-before relationship, Hình 5-13",272),V6(212,"Ch.5 Merging concurrently written values",273),V6(213,"Ch.5 Version vectors",274),["DBI",252,"Ch.11 Vector Clocks"]] },

 { short:"Lỗi: mất ghi khi gộp", tag:"6.8 Lỗi và cách sửa", cls:"fail", title:"Lần ghi đã OK lặng lẽ biến mất",
   scene: sceneConcFail,
   body: failBody({
     sym:`Một lần ghi đã báo thành công không còn trong dữ liệu; hoặc một món đã xoá khỏi giỏ hàng quay lại.`,
     cause:`Ghi cuối thắng ép một thứ tự lên các lần ghi vốn đồng thời và bỏ mọi lần ghi trừ một; với timestamp đồng hồ máy, đồng hồ lệch làm lần ghi tới sau thật sự bị bỏ. Gộp bằng phép hợp không biết đâu là xoá, nên món đã xoá sống lại; Amazon từng gặp đúng chuyện này với giỏ hàng.`,
     fixes:[["Xoá bằng bia mộ", `để lại dấu xoá có phiên bản thay vì bỏ hẳn giá trị.`, `bia mộ chiếm chỗ cho tới khi dọn được; dọn sớm quá thì món xoá lại sống.`],
            ["Giữ anh em, ứng dụng gộp", `phát hiện đồng thời bằng vector phiên bản, trả mọi bản để ứng dụng gộp rồi ghi lại.`, `ứng dụng phải viết code gộp; gộp sai thì như lỗi 2. CRDT tự gộp đúng ở Chương 8.`],
            ["Mỗi lần ghi một khoá riêng", `với dữ liệu chỉ thêm không sửa, gắn mỗi lần ghi một khoá UUID.`, `chỉ hợp dữ liệu bất biến; đọc phải gom nhiều khoá.`]] }),
   src:[V6(208,"Ch.5 Last write wins (discarding concurrent writes)",270),V6(212,"Ch.5 xoá cần tombstone",273),V6(208,"Ch.5 Cassandra: khoá UUID cho mỗi lần ghi",270),["DDIA",313,"Ch.8 Timestamps for ordering events (đồng hồ lệch)"]] },

 { short:"Giao thức nhất quán", tag:"6.9 Cơ chế", cls:"", title:"Tanenbaum: bốn giao thức hiện thực nhất quán",
   scene: sceneProto,
   body:`<p>Tanenbaum nhìn nhân bản từ câu hỏi "giao thức nào hiện thực được một mô hình nhất quán". Bốn họ chính:</p>
     <ul><li><b>Primary-backup ghi từ xa</b>: mỗi mục có một primary cố định; ghi được chuyển tới đó. Kiểu chặn chờ mọi bản dự phòng; kiểu không chặn báo OK ngay. Đây là leader và follower ở 6.1.</li>
       <li><b>Primary-backup ghi tại chỗ</b> (local-write): bản chính di chuyển tới tiến trình muốn ghi, để nhiều lần ghi liên tiếp làm ngay tại chỗ. Hợp với máy di động làm việc ngoại tuyến.</li>
       <li><b>Nhân bản chủ động</b> (active replication): gửi thao tác tới mọi bản, mỗi bản tự chạy. Cần multicast có thứ tự toàn phần, dùng đồng hồ Lamport (không mở rộng tốt) hoặc một bộ sắp thứ tự trung tâm.</li>
       <li><b>Bỏ phiếu theo quorum</b> (Gifford): đọc cần N<sub>R</sub> bản, ghi cần N<sub>W</sub> bản, với N<sub>R</sub> + N<sub>W</sub> &gt; N và N<sub>W</sub> &gt; N/2. Đây là gốc của w + r &gt; n ở 6.6. ROWA (đọc một, ghi tất cả) là trường hợp N<sub>R</sub> = 1.</li></ul>`,
   src:[["DS",327,"§7.5.2 Remote-Write Protocols, Hình 7-20"],["DS",329,"§7.5.2 Local-Write Protocols, Hình 7-21"],["DS",330,"§7.5.3 Active Replication"],["DS",331,"§7.5.3 Quorum-Based Protocols, Hình 7-22"]] },

 { short:"Lỗi: thứ tự, phiếu", tag:"6.9 Lỗi và cách sửa", cls:"fail", title:"Các bản sao ra kết quả khác nhau",
   scene: sceneProtoFail,
   body: failBody({
     sym:`Mọi bản nhận cùng các thao tác mà ra giá trị khác nhau; hoặc hai lần ghi xung đột cùng được nhận, cùng một số phiên bản.`,
     cause:`Nhân bản chủ động chỉ đúng khi các thao tác chạy cùng thứ tự ở mọi bản; mạng không bảo đảm điều đó. Với bỏ phiếu, nếu N<sub>W</sub> ≤ N/2 thì có hai tập ghi rời nhau.`,
     fixes:[["Bộ sắp thứ tự", `mọi thao tác qua một sequencer gắn số thứ tự toàn cục.`, `điểm nghẽn và điểm chết; Tanenbaum nói rõ sequencer không giải bài toán mở rộng.`],
            ["Buộc N<sub>W</sub> &gt; N/2", `hai tập ghi bất kỳ luôn có nút chung, nút đó thấy xung đột.`, `ghi cần nhiều nút hơn, chậm và dễ không đủ nút.`],
            ["Primary-backup không chặn", `chỉ primary sắp thứ tự, báo OK ngay khi ghi xong tại chỗ.`, `primary chết trước khi chuyển xong thì mất ghi.`]],
     after: note("tip", `Ba cách này cùng một gốc: cần <b>một nơi quyết định thứ tự</b>. Leader, sequencer, quorum đa số đều là các dạng của ý đó, và nhật ký đồng thuận ở Chương 11–12 là dạng chịu lỗi của nó.`) }),
   src:[["DS",330,"§7.5.3 thứ tự toàn phần, sequencer"],["DS",331,"§7.5.3 xung đột ghi-ghi, Hình 7-22b"],["DS",328,"§7.5.2 primary-backup không chặn"]] },

 { short:"Nhân bản chuỗi", tag:"6.10 Cơ chế", cls:"deep", title:"Xếp các bản sao thành một hàng",
   scene: sceneChain,
   body:`<p><b>Nhân bản chuỗi</b> (chain replication) xếp các replica thành một chuỗi:</p>
     <ul><li>Ghi vào <b>đầu</b> chuỗi, đi lần lượt qua từng nút, tới <b>đuôi</b> thì coi là đã cam kết; đuôi báo OK.</li>
       <li>Đọc chỉ hỏi đuôi, nên luôn thấy dữ liệu đã cam kết: nhất quán mạnh.</li>
       <li>Mỗi nút chỉ gửi cho một nút kế, nên đầu không phải gửi cho cả nhóm như leader.</li></ul>
     <p><b>CRAQ</b> (Chain Replication with Apportioned Queries) cho đọc ở mọi nút: nút đang có bản chưa được đuôi xác nhận thì hỏi đuôi số phiên bản đã cam kết. Với tải đọc nhiều, lượt đọc tăng gần theo số nút.</p>
     <p>Kleppmann xếp nhân bản chuỗi vào "nghiên cứu về nhân bản": một biến thể đồng bộ không mất dữ liệu mà vẫn tốt về hiệu năng và sẵn sàng, đã dùng trong Microsoft Azure Storage. Ở Chương 9 ấn bản 1, ông dùng nó làm ví dụ cho cách đọc tuyến tính hoá: đọc từ replica được cập nhật đồng bộ.</p>`
     + thin(`Bài báo gốc của van Renesse và Schneider (OSDI 2004) và bài CRAQ của Terrace và Freedman (USENIX ATC 2009) không có trên kệ; Kleppmann chỉ nhắc tên trong hai đoạn ngắn, và bản tiếng Việt (ấn bản 2) bỏ cả hai đoạn đó. Cơ chế đầu, đuôi, bản sạch, bản bẩn ở bước này tóm theo hai bài báo; số liệu ở biểu đồ là minh hoạ.`),
   src:[["DDIA",177,"Ch.5 Research on Replication: chain replication, Azure Storage (ấn bản 1)"],["DDIA",373,"Ch.9 đọc từ replica cập nhật đồng bộ (ấn bản 1)"]] },

 { short:"Lỗi: chuỗi đứt", tag:"6.10 Lỗi và cách sửa", cls:"fail", title:"Một nút giữa chết, cả chuỗi đứng",
   scene: sceneChainFail,
   body: failBody({
     sym:`Mọi lần ghi treo; hoặc chậm theo nút chậm nhất trong chuỗi; đuôi quá tải vì mọi lượt đọc dồn vào nó.`,
     cause:`Ghi đi nối tiếp qua mọi nút, nên độ trễ ghi là tổng các chặng và mỗi nút là một điểm có thể chặn. Chuỗi tự nó không biết nối lại khi một nút chết.`,
     fixes:[["Dịch vụ cấu hình nối lại chuỗi", `một dịch vụ riêng, thường chạy đồng thuận, theo dõi các nút và phát cấu hình chuỗi mới; đầu gửi lại các lần ghi chưa tới đuôi.`, `phải có thêm một hệ đồng thuận; ghi dừng trong lúc cấu hình lại.`],
            ["CRAQ chia tải đọc", `bản sạch thì đọc tại chỗ, bản bẩn thì hỏi đuôi số phiên bản.`, `khi ghi nhiều, nhiều lượt đọc vẫn phải hỏi đuôi.`]],
     after: thin(`Cùng nguồn như bước trước: tóm theo hai bài báo không có trên kệ.`) }),
   src:[["DDIA",177,"Ch.5 Research on Replication (ấn bản 1)"]] },

 { short:"Bản sao nhân chứng", tag:"6.11 Cơ chế", cls:"", title:"Đa số mà không cần mọi bản đều lưu đủ",
   scene: sceneWitness,
   body:`<p>Quorum đa số giữ được nhất quán, nhưng hệ số nhân bản 5 là lưu 5 bản dữ liệu. Petrov mô tả cách tách replica thành hai loại:</p>
     <ul><li><b>Bản đủ</b> (copy replica): giữ dữ liệu như bình thường.</li>
       <li><b>Nhân chứng</b> (witness replica): bình thường chỉ lưu ghi nhận rằng lần ghi đã xảy ra. Khi bản đủ chết hay ghi quá hạn, nhân chứng được nâng lên tạm giữ dữ liệu; bản đủ về thì nhân chứng trở lại như cũ.</li></ul>
     <p>Ví dụ [1c, 2c, 3w]: 2c vắng thì lần ghi lưu tạm ở 3w. Đọc từ [2c, 3w] thì lấy bản mới từ 3w, chép sang 2c rồi xoá khỏi 3w.</p>
     <p>Petrov: n bản đủ và m nhân chứng có cùng mức sẵn sàng như n + m bản đủ, nếu giữ hai quy tắc: đọc và ghi bằng đa số (N/2 + 1), và trong quorum luôn có ít nhất một bản đủ. Spanner và Cassandra có triển khai kiểu này.</p>`,
   src:[["DBI",257,"Ch.11 Witness Replicas"],["DBI",258,"Ch.11 ví dụ [1c, 2c, 3w], hai quy tắc"]] },

 { short:"Lỗi: quorum nhân chứng", tag:"6.11 Lỗi và cách sửa", cls:"fail", title:"Đa số toàn nhân chứng, không ai có dữ liệu",
   scene: sceneWitnessFail,
   body: failBody({
     sym:`Đa số replica còn sống, cụm vẫn nhận phiếu, nhưng lần đọc không trả được giá trị đã ghi.`,
     cause:`Nhân chứng biết lần ghi đã xảy ra nhưng không giữ dữ liệu. Một đa số chỉ gồm nhân chứng thì không ai đưa ra được giá trị.`,
     fixes:[["Quorum phải có bản đủ", `từ chối quorum không có bản đủ nào.`, `có lúc đa số còn sống mà vẫn không phục vụ được.`],
            ["Nâng nhân chứng khi bản đủ hỏng", `chép dữ liệu sang nhân chứng ngay khi bản đủ chết hay ghi quá hạn; trả về như cũ khi bản đủ hồi phục.`, `chép dữ liệu lúc đang có sự cố; cần cơ chế sửa (6.6) chạy đúng.`]] }),
   src:[["DBI",258,"Ch.11 hai quy tắc của bản nhân chứng"]] },

 { short:"Tự kiểm tra", tag:"Ôn tập", cls:"", title:"Tự kiểm tra Chương 6",
   html: quizHTML,
   body:`<p>Mười hai câu chốt lại chương, mỗi câu gắn với một lỗi đã gặp. Chọn đáp án để xem giải thích và chỗ đọc trong sách.</p>`
     + lab(`Dựng PostgreSQL một primary và một replica bằng Docker (streaming replication). Xem <code>pg_stat_replication</code> để thấy độ trễ theo byte; tạm dừng replica bằng <code>docker pause</code>, ghi tiếp ở primary và thấy độ trễ tăng; bật <code>synchronous_standby_names</code> rồi lặp lại để thấy ghi treo. Sau đó dựng Cassandra 3 nút, chép ba bản. Tắt ghi hộ (<code>nodetool disablehandoff</code>), không thì hai nút kia được bù trước khi bạn kịp đọc. Ghi với <code>CONSISTENCY ONE</code> khi tắt hai nút, bật lại, rồi <code>TRACING ON</code> và đọc với <code>CONSISTENCY ALL</code> để thấy sửa khi đọc.`)
     + note("tip", `<b>Chương sau.</b> Chương 7 đặt các đảm bảo của chương này lên một thang: tuyến tính hoá, nhất quán tuần tự, nhân quả, và các mô hình lấy khách làm tâm. "Đọc ra giá trị cũ" sẽ có định nghĩa chính xác.`),
   src:[V6(173,"Ch.5 Replication",224),V6(214,"Ch.5 Summary",275),["DS",292,"§7 Consistency and Replication"],["DBI",236,"Ch.11 Replication and Consistency"],["DSGO",129,"Ch.7 replicating logs"]] },
];
const LEARN = [["Leader, follower", 1], ["Failover", 3], ["Log nhân bản", 5], ["Độ trễ nhân bản", 7], ["Nhiều leader", 9], ["Quorum", 11], ["Quorum lỏng", 13], ["Ghi đồng thời", 15], ["Giao thức nhất quán", 17], ["Nhân bản chuỗi", 19], ["Nhân chứng", 21]];
