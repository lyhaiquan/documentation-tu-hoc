"use strict";
/* ch05.js: Chương 5, Loại trừ tương hỗ, bầu lãnh đạo, lease.
   Mỗi đơn vị (5.1–5.5) có hai bước: bước khái niệm, rồi bước "Lỗi và cách sửa".
   Giao kèo cảnh giống ch04: mix3/seq3/graph3/grid3/chart3 từ pt-3d.js.
   Không đặt tên toàn cục trùng thuộc tính của window (top, name, status, parent, self, location…). */

/* =====================================================================
   5.1 Loại trừ tương hỗ: tập trung, Ricart–Agrawala, vòng token, so số tin
   ===================================================================== */
const MX = {P1:[70, 80, "P1", 26], P2:[70, 250, "P2", 26], P3:[200, 300, "P3", 24, "", false], C:[300, 165, "C", 32, "điều phối"]};
const RG = {t0:[240, 50, "0", 22], t1:[390, 108, "1", 22], t2:[390, 226, "2", 22, "", false], t3:[240, 284, "3", 22, "", false], t4:[90, 226, "4", 22, "", false], t5:[90, 108, "5", 22]};
const RGE = [["t0", "t1"], ["t1", "t2"], ["t2", "t3"], ["t3", "t4"], ["t4", "t5"], ["t5", "t0"]];
const sceneMutex = () => {
  const ce = V3("graph", {nodes: MX, edges:[["P1", "C"], ["P2", "C"], ["P3", "C"]]});
  const ra = V3("seq", {lanes:[["P0", "muốn vào"], ["P1", "không cần"], ["P2", "muốn vào"]], T:10, X0:110, gap:84});
  const ring = V3("graph", {nodes: RG, edges: RGE, directed: true});
  const cmp = V3("grid", {rows:["tập trung", "bỏ phiếu", "R–A", "token"], cols:["số tin", "độ trễ", "n = 8"], X0:110, cw:80, ch:34, gy:10, size:13});
  return mix3({
    idleTitle:"Một người một lúc", tick: 3000,
    idle:"Nhiều tiến trình cùng muốn ghi một tài nguyên. Không có bộ nhớ chung để đặt khoá, nên quyền vào <b>vùng găng</b> phải đi bằng tin nhắn.",
    acts:[
      {t:"Tập trung: hỏi một điều phối viên", view: ce, beats:[
        {pk:[["P1", "C", "", "accent", 0], ["C", "P1", "", "green", 1]], n:{P1:{tone:"green", sub:"trong vùng găng"}}, tg:[["P1", "được cấp", "green", 2]],
         cap:`P1 xin quyền, C thấy tài nguyên trống nên cấp. P1 vào vùng găng.`},
        {pk:[["P2", "C", "", "amber", 0]], n:{C:{sub:"hàng đợi: P2"}}, tg:[["P2", "chờ, chưa có trả lời", "amber", 2]],
         cap:`P2 xin quyền. C không trả lời mà xếp P2 vào hàng đợi.`},
        {pk:[["P1", "C", "", "accent", 0], ["C", "P2", "", "green", 1]], n:{P1:{tone:"base", sub:""}, P2:{tone:"green", sub:"trong vùng găng"}, C:{sub:"điều phối"}},
         cap:`P1 trả quyền, C cấp cho người đầu hàng. Ba tin mỗi lần: <b>xin, cấp, trả</b>. Công bằng, không ai đói.`}]},
      {t:"Ricart–Agrawala: hỏi tất cả", view: ra, beats:[
        {msg:[[0, 0.5, 1, 1.7, "", "accent"], [0, 0.5, 2, 2.2, "", "accent"], [2, 0.8, 1, 1.9, "", "violet"], [2, 0.8, 0, 2.4, "", "violet"]],
         tg:[[0, 0.5, "xin, nhãn 8", "accent", 0], [2, 0.8, "xin, nhãn 12", "violet", 0, 34]],
         cap:`P0 và P2 cùng muốn vào. Mỗi bên gửi yêu cầu cho mọi tiến trình, kèm nhãn thời gian Lamport: 8 và 12.`},
        {msg:[[1, 2.6, 0, 3.6, "OK", "green"], [1, 2.6, 2, 3.6, "OK", "green"], [2, 3, 0, 4.2, "OK", "green", "", 1]],
         tg:[[0, 4.2, "giữ yêu cầu của P2", "dark", 2]],
         cap:`P1 không cần nên OK cho cả hai. P2 so nhãn: 8 nhỏ hơn 12 nên P2 nhường, gửi OK cho P0. P0 thắng và giữ yêu cầu của P2 lại.`},
        {span:[[0, 4.5, 7, "vùng găng", "green"]], msg:[[0, 7.2, 2, 8.2, "OK", "green", "", 1]], ev:[[2, 8.2, "vào", "green", 2]],
         cap:`Đủ OK thì P0 vào. Xong việc, P0 gửi OK cho những ai đang chờ trong hàng. Mỗi lần vào tốn <b>2(n−1)</b> tin.`}]},
      {t:"Vòng token", view: ring, n0:{t0:{tone:"accent", sub:"có token"}}, beats:[
        {pk:[["t0", "t1", "", "accent", 0], ["t1", "t2", "", "accent", 1]], n:{t0:{tone:"base", sub:""}, t2:{tone:"green", sub:"dùng tài nguyên"}},
         cap:`Các tiến trình xếp thành vòng logic. Một <b>token</b> chạy vòng. Ai cầm token mà cần thì vào, không cần thì chuyền tiếp.`},
        {pk:[["t2", "t3", "", "accent", 0], ["t3", "t4", "", "accent", 1], ["t4", "t5", "", "accent", 2]], n:{t2:{tone:"base", sub:""}, t5:{tone:"accent", sub:"có token"}},
         cap:`Dùng xong mới chuyền, và không được dùng lại ngay token vừa có. Chỉ có một token nên chỉ một người vào; đi vòng nên không ai đói.`}]},
      {t:"So bốn thuật toán", view: cmp, beats:[
        {c:{"0,0":["3", "green"], "1,0":["3mk", "amber"], "2,0":["2(n−1)", "amber"], "3,0":["1 … ∞", "accent"]},
         cap:`Số tin cho một lần vào và ra. Bỏ phiếu cần 3mk tin (m điều phối viên, k lần thử); Ricart–Agrawala (R–A) cần 2(n−1); vòng token 1 tin nếu ai cũng cần, vô hạn nếu không ai cần.`},
        {c:{"0,1":["2", "green"], "1,1":["2m", "amber"], "2,1":["2(n−1)", "amber"], "3,1":["0 … n−1", "accent"]},
         cap:`Độ trễ trước khi được vào, tính bằng số lượt tin. Tập trung nhanh nhất; Tanenbaum: thuật toán đơn giản nhất cũng là hiệu quả nhất.`},
        {c:{"0,2":["3 tin", "green"], "1,2":["15 tin", "amber"], "2,2":["14 tin", "amber"], "3,2":["1 … ∞", "accent"]}, cp:2,
         cap:`Thay số với n = 8 tiến trình, m = 5, k = 1. Điểm yếu riêng: tập trung chết theo điều phối viên, bỏ phiếu đói khi đông, R–A có n điểm chết, token có thể mất.`}]},
    ]});
};

const sceneMutexFail = () => {
  const sq = V3("seq", {lanes:[["P1", ""], ["C", ""], ["P2", ""]], T:10, X0:90, gap:90});
  const four = {Q0:[90, 80, "P0", 26], Q1:[390, 80, "P1", 26], Q2:[390, 250, "P2", 26], Q3:[90, 250, "P3", 26]};
  const ra = V3("graph", {nodes: four, edges:[["Q0", "Q1"], ["Q0", "Q2"], ["Q0", "Q3"], ["Q1", "Q2"], ["Q2", "Q3"], ["Q1", "Q3"]]});
  return mix3({
    idleTitle:"Khi ai đó chết", tick: 3100,
    idle:"Cả ba thuật toán đều giả định không ai chết và tin không mất. Bỏ giả định đó đi, im lặng trở nên nguy hiểm.",
    acts:[
      {fail:true, t:"Lỗi 1 · chết hay từ chối?", view: sq, beats:[
        {msg:[[0, 0.4, 1, 1.8, "xin", "accent"], [1, 2.4, 0, 3.8, "cấp", "green", "", 1]], span:[[0, 3.8, 7, "vùng găng", "green"]],
         cap:`P1 xin C (điều phối viên), được cấp quyền và đang làm việc.`},
        {msg:[[2, 3.6, 1, 5, "xin", "accent"]], ev:[[1, 5, "xếp hàng", "accent", 0, false], [1, 6.6, "C chết", "red", 1]],
         cap:`P2 xin quyền và được xếp hàng. Rồi C chết.`},
        {msg:[[0, 7.4, 1, 8.6, "trả", "accent", "lost"]], span:[[2, 5.4, 10, "chờ mãi", "red"]], tg:[[2, 8, "chết hay từ chối?", "red", 1, 36]],
         cap:`P1 trả quyền nhưng không ai nhận. P2 chờ mãi: im lặng có thể là "chưa tới lượt" mà cũng có thể là "C đã chết". P2 không phân biệt được.`}]},
      {fail:true, t:"Lỗi 2 · n điểm chết", view: ra, n0:{Q3:{t:"✕", tone:"red", dash:true, sub:"đã chết"}}, beats:[
        {pk:[["Q0", "Q1", "", "accent", 0], ["Q0", "Q2", "", "accent", 0], ["Q0", "Q3", "", "accent", 0]],
         cap:`P0 xin phép theo Ricart–Agrawala: cần OK của <b>mọi</b> tiến trình. P3 đã chết.`},
        {pk:[["Q1", "Q0", "", "green", 0], ["Q2", "Q0", "", "green", 0]], tg:[["Q0", "2/3 OK, chờ P3 mãi", "red", 2]],
         cap:`P3 im lặng, bị hiểu là chưa cho phép. P0 kẹt, và mọi ai xin sau cũng kẹt. Một điểm chết đã thành <b>n</b> điểm chết, mỗi điểm đều làm cả hệ thống đứng.`}]},
      {fix:true, t:"Cách 1 · luôn trả lời, có timeout", view: sq, beats:[
        {msg:[[2, 0.4, 1, 1.8, "xin", "accent"], [1, 2.6, 2, 4, "đợi đã", "amber", "", 1]], ev:[[2, 4, "biết C sống", "green", 2, false]],
         cap:`Điều phối viên luôn trả lời, kể cả khi từ chối. Im lặng giờ chỉ còn một nghĩa.`},
        {ev:[[1, 5, "C chết", "red", 0]], msg:[[2, 5.6, 1, 7, "còn đó?", "accent", "lost"]], vl:[[8.4, "hết timeout", "red", 1]], tg:[[2, 8.4, "bầu C mới", "accent", 2, 36]],
         cap:`Hết timeout mà không có trả lời thì kết luận C chết và bầu điều phối viên mới. Cái giá: thêm một tin mỗi lần, và vẫn cần phát hiện lỗi với bầu chọn.`}]},
      {fix:true, t:"Cách 2 · chỉ cần đa số", view: ra, n0:{Q3:{t:"✕", tone:"red", dash:true, sub:"đã chết"}}, beats:[
        {pk:[["Q0", "Q1", "", "accent", 0], ["Q0", "Q2", "", "accent", 0], ["Q0", "Q3", "", "accent", 0]], cap:`Vẫn gửi cho tất cả, nhưng không chờ đủ.`},
        {pk:[["Q1", "Q0", "", "green", 0], ["Q2", "Q0", "", "green", 0]], n:{Q0:{tone:"green", sub:"trong vùng găng"}}, tg:[["Q0", "2/3 là đa số: vào", "green", 2]],
         cap:`Đa số đồng ý là đủ. Cái giá: ai đã OK cho P0 thì không được OK cho người khác tới khi P0 xong; đa số chết thì vẫn kẹt.`}]},
      {fix:true, t:"Cách 3 · quyền có hạn (lease)", view: sq, beats:[
        {msg:[[0, 0.4, 1, 1.8, "xin", "accent"], [1, 2.4, 0, 3.8, "10 s", "green", "", 1]], span:[[0, 3.8, 7.6, "còn hạn", "green"]],
         ev:[[0, 5.6, "P1 chết", "red", 2]], cap:`C cấp quyền kèm <b>hạn dùng</b> 10 giây. P1 chết khi đang giữ.`},
        {msg:[[2, 4.2, 1, 5.6, "xin", "accent"]], vl:[[7.6, "hết hạn", "amber", 1]], ev:[[1, 5.6, "xếp hàng", "accent", 0, false]],
         cap:`P2 xin và được xếp hàng như thường.`},
        {msg:[[1, 8, 2, 9.2, "cấp", "green"]], ev:[[2, 9.2, "vào", "green", 1, false]],
         cap:`Hết hạn, C tự thu quyền và cấp cho P2 mà không cần P1 trả. Cái giá: nếu P1 chỉ bị dừng lâu hơn 10 giây, hai bên cùng tưởng mình có quyền; cần fencing token (5.4).`}]},
    ]});
};

/* =====================================================================
   5.2 Bầu lãnh đạo: bully (sơ đồ thời gian), vòng, next-in-line, so số tin
   ===================================================================== */
const RB = {r1:[240, 50, "1", 22], r2:[390, 108, "2", 22], r3:[390, 226, "3", 22, "", false], r4:[240, 284, "4", 22, "", false], r5:[90, 226, "5", 22, "", false], r6:[90, 108, "6", 22]};
const RBE = [["r1", "r2"], ["r2", "r3"], ["r3", "r4"], ["r4", "r5"], ["r5", "r6"], ["r6", "r1"], ["r5", "r1", 0]];
const SIX = {p1:[70, 90, "1", 24], p2:[180, 50, "2", 24], p3:[300, 50, "3", 24], p4:[410, 90, "4", 24], p5:[350, 250, "5", 26, "", false], p6:[130, 250, "6", 26, "", false]};
const sceneElect = () => {
  const bl = V3("seq", {lanes:[["P3", "phát hiện"], ["P4", ""], ["P5", ""], ["P6", "leader cũ"]], T:10, X0:110, gap:66, Y0:84});
  const ring = V3("graph", {nodes: RB, edges: RBE, directed: true, e0:{"r5-r1":{hide:true}}});
  const nl = V3("graph", {nodes: SIX, edges:[]});
  const cmp = V3("chart", {x:[0, 4], y:[0, 32], xl:"thuật toán (n = 6)", yl:"↑ số tin, trường hợp xấu", xt:[[1, "bully"], [2, "vòng"], [3, "kế vị"]], yt:[[0, "0"], [15, "15"], [30, "30"]]});
  return mix3({
    idleTitle:"Ai làm leader?", tick: 3000,
    idle:"Nhiều thuật toán cần một tiến trình đứng ra điều phối. Leader nào cũng sẽ chết, nên phải có cách chọn người thay, và mọi người phải biết người thay là ai.",
    acts:[
      {t:"Bully: số lớn nhất thắng", view: bl, ev0:[[3, 0.3, "chết", "red", 0, false]], beats:[
        {msg:[[0, 0.8, 1, 2.2, "bầu", "accent"], [0, 0.8, 2, 2.4, "", "accent"], [0, 0.8, 3, 2.6, "", "accent", "lost"]],
         cap:`P3 thấy leader 6 không trả lời. P3 gửi tin bầu cho mọi tiến trình <b>số lớn hơn</b> mình.`},
        {msg:[[1, 3, 0, 4.2, "sống", "green"], [2, 3.2, 0, 4.4, "", "green"]],
         cap:`4 và 5 trả lời: "tôi còn sống, tôi lớn hơn". P3 biết mình không thắng.`},
        {msg:[[0, 4.8, 2, 6, "bạn lên", "accent"]],
         cap:`Theo bản rút gọn trong Petrov, P3 báo thẳng cho nút lớn nhất đã trả lời là 5.`},
        {msg:[[2, 7.4, 0, 8.8, "", "green"], [2, 7.4, 1, 8.4, "", "green"]], ev:[[2, 7.4, "leader", "green", 0, false]], tg:[[0, 8.8, "leader là 5", "green", 1, 34]],
         cap:`5 không nghe thấy ai lớn hơn nên tự nhận và báo cho mọi nút nhỏ hơn. Tên "bully" vì nút lớn nhất luôn ép được người khác.`}]},
      {t:"Vòng: gom danh sách", view: ring, n0:{r6:{t:"✕", tone:"red", dash:true}}, beats:[
        {pk:[["r3", "r4", "", "accent", 0], ["r4", "r5", "", "accent", 1]], tg:[["r4", "{3, 4}", "dark", 1], ["r5", "{3, 4, 5}", "dark", 2]],
         cap:`Các nút xếp thành vòng. P3 khởi xướng, gửi tin cho nút kế tiếp; mỗi nút thêm số của mình vào danh sách.`},
        {e:{"r5-r6":{cut:true}, "r5-r1":{hide:false, tone:"accent"}}, pk:[["r5", "r1", "", "accent", 0], ["r1", "r2", "", "accent", 1]], tg:[["r2", "{3, 4, 5, 1, 2}", "dark", 2]],
         cap:`5 không tới được 6 nên <b>bỏ qua</b>, đưa thẳng cho 1. Tin đi tiếp quanh vòng.`},
        {pk:[["r2", "r3", "", "accent", 0]], n:{r5:{tone:"green", sub:"leader"}}, tg:[["r3", "lớn nhất là 5", "green", 1]],
         cap:`Tin về lại P3. Số lớn nhất trong danh sách là 5. P3 cho tin đi thêm một vòng nữa để báo leader mới.`}]},
      {t:"Danh sách kế vị", view: nl, n0:{p6:{sub:"kế vị: 5, 4"}}, beats:[
        {n:{p6:{t:"✕", tone:"red", dash:true}}, pk:[["p3", "p5", "", "accent", 0]], tg:[["p3", "hỏi thẳng 5", "accent", 1]],
         cap:`Leader 6 đã để lại danh sách người kế vị {5, 4}. P3 thấy 6 chết thì hỏi thẳng người đầu danh sách.`},
        {pk:[["p5", "p3", "", "green", 0], ["p5", "p1", "", "green", 1], ["p5", "p2", "", "green", 1], ["p5", "p4", "", "green", 1]], n:{p5:{tone:"green", sub:"leader"}},
         cap:`5 còn sống, trả lời để P3 khỏi hỏi người sau, rồi báo mọi người. Không phải chạy một vòng bầu đầy đủ.`}]},
      {t:"So số tin", view: cmp, beats:[
        {bar:{a:[1, 29, "amber", "29 ≈ n²"], b:[2, 10, "accent", "10 = 2n"], c:[3, 6, "green", "6 ≈ n"]},
         cap:`n = 6, leader 6 chết, nút nhỏ nhất khởi xướng (số đếm tay theo mô tả thuật toán). Bully tệ nhất cỡ n², vòng đi hai vòng, kế vị ít nhất nếu người kế vị còn sống.`}]},
    ]});
};

const sceneElectFail = () => {
  const fl = V3("chart", {x:[0, 60], y:[0, 7], xl:"thời gian (s) →", yl:"↑ leader là nút số", xt:[[0, "0"], [30, "30"], [60, "60"]], yt:[[5, "5"], [6, "6"]]});
  const pt = V3("graph", {nodes: SIX, edges:[["p1", "p2"], ["p2", "p3"], ["p3", "p4"], ["p4", "p5"], ["p5", "p6"], ["p6", "p1"], ["p2", "p6"], ["p3", "p5"]]});
  const st = V3("seq", {lanes:[["P6", ""], ["P5", "leader"], ["P4", ""]], T:10, X0:100, gap:90});
  return mix3({
    idleTitle:"Hai leader, hoặc không ai", tick: 3100,
    idle:"Các thuật toán bầu cổ điển giả định mạng không chia cắt và nút lớn nhất là nút tốt nhất. Cả hai giả định đều sai trong thực tế.",
    acts:[
      {fail:true, t:"Lỗi 1 · leader chập chờn", view: fl, beats:[
        {ln:{a:[[[0, 6], [10, 6]], "green"]}, cap:`Nút 6 là số lớn nhất nên luôn thắng. Nhưng máy 6 hay chết.`},
        {vband:{e1:[10, 14, "red", "bầu"]}, ln:{b:[[[14, 6], [22, 6]], "green"]}, cap:`6 chết, cả cụm bầu lại. 6 khởi động lại, tổ chức bầu, và thắng vì là số lớn nhất.`},
        {vband:{e2:[22, 26, "red", ""], e3:[34, 38, "red", ""], e4:[46, 50, "red", ""]}, ln:{c:[[[26, 6], [34, 6]], "green"], d:[[[38, 6], [46, 6]], "green"], e:[[[50, 6], [58, 6]], "green"]}, pt:{p:[30, 1.2, "bầu đi bầu lại", "red", 0]},
         cap:`Rồi lại chết, lại thắng. Cụm dành phần lớn thời gian để bầu. Petrov gọi đây là trạng thái bầu lại vĩnh viễn.`}]},
      {fail:true, t:"Lỗi 2 · mạng chia đôi, hai leader", view: pt, n0:{p6:{tone:"green", sub:"leader"}}, beats:[
        {e:{"p2-p3":{cut:true}, "p6-p1":{cut:true}, "p2-p6":{cut:true}}, tg:[["p2", "không thấy 6", "amber", 1]],
         cap:`Mạng tách {1, 2} khỏi {3, 4, 5, 6}. Phía trái không còn nghe thấy leader 6.`},
        {n:{p2:{tone:"amber", sub:"leader"}}, tg:[["p2", "tự lên leader", "amber", 1], ["p6", "vẫn là leader", "green", 1]],
         cap:`Phía trái tự bầu: 2 là số lớn nhất bên đó nên lên leader. Phía phải vẫn có 6.`},
        {tg:[["p2", "nhận ghi", "red", 0], ["p6", "nhận ghi", "red", 0]],
         cap:`Hai leader cùng nhận ghi mà không biết nhau: <b>split brain</b>. Bully, vòng, kế vị, mời gọi đều mắc lỗi này.`}]},
      {fix:true, t:"Cách 1 · tính cả độ ổn định", view: fl, beats:[
        {ln:{a:[[[0, 6], [10, 6]], "green"]}, vband:{e1:[10, 14, "red", "bầu"]}, cap:`6 chết lần đầu như trước.`},
        {ln:{b:[[[14, 5], [58, 5]], "green"]}, pt:{p:[36, 5, "5 giữ ổn định", "green", 26]},
         cap:`Lần này các nút lan cả chỉ số sức khoẻ (số lần chết gần đây). 6 bị trừ điểm, 5 thắng và giữ được. Cái giá: phải đo và lan chỉ số; leader chưa chắc là máy mạnh nhất.`}]},
      {fix:true, t:"Cách 2 · phải được đa số", view: pt, n0:{p6:{tone:"green", sub:"leader"}}, e0:{"p2-p3":{cut:true}, "p6-p1":{cut:true}, "p2-p6":{cut:true}}, beats:[
        {tg:[["p2", "2/6 phiếu: không đủ", "amber", 1], ["p6", "4/6 phiếu: giữ", "green", 1]],
         cap:`Đòi đa số toàn cụm (4 trên 6). Phía trái chỉ có 2 phiếu nên không bầu được ai.`},
        {n:{p1:{tone:"soft"}, p2:{tone:"soft"}}, tg:[["p2", "từ chối ghi", "amber", 0]],
         cap:`Chỉ còn một leader. Cái giá: phía thiểu số ngừng phục vụ cho tới khi mạng nối lại; nếu chia 3 và 3 thì không bên nào có leader.`}]},
      {fix:true, t:"Cách 3 · leader ổn định, không giành lại", view: st, beats:[
        {ev:[[0, 1.4, "hồi phục", "accent"]], msg:[[0, 2.2, 1, 4, "leader là ai?", "accent"], [1, 4, 0, 5.6, "tôi, vòng 7", "green", "", 1]],
         cap:`6 hồi phục. Thay vì bầu ngay để giành lại, 6 hỏi trước.`},
        {ev:[[0, 6.6, "theo 5", "green"]], msg:[[1, 7.2, 0, 8.4, "♥", "green"], [1, 7.2, 2, 8.4, "♥", "green"]],
         cap:`Leader 5 giữ vị trí chừng nào còn sống và liên lạc được (leader ổn định của Aguilera). Raft làm tương tự bằng số nhiệm kỳ (term). Cái giá: cần phát hiện lỗi bằng timeout; leader không luôn là nút số lớn nhất.`}]},
    ]});
};

/* =====================================================================
   5.3 Split brain và đa số: lỗi bất đối xứng, GC một phút, bảng đa số, mạng chia
   ===================================================================== */
const PN = {A:[80, 100, "A", 26], B:[240, 50, "B", 26], C:[400, 100, "C", 26], D:[350, 270, "D", 26, "", false], E:[130, 270, "E", 26, "", false]};
const PNE = [["A", "B"], ["B", "C"], ["C", "D"], ["D", "E"], ["E", "A"]];
const sceneMajority = () => {
  const g = V3("graph", {nodes: PN, edges: PNE});
  const sq = V3("seq", {lanes:[["N1", ""], ["N2", ""], ["N3", ""]], T:10, X0:90, gap:90});
  const tb = V3("grid", {rows:["3 nút", "4 nút", "5 nút", "6 nút", "7 nút"], cols:["đa số", "chịu được"], X0:110, cw:84, ch:34, gy:10, size:13, Y0:86});
  return mix3({
    idleTitle:"Sự thật do đa số quyết", tick: 3000,
    idle:"Một nút chỉ biết những gì tin nhắn cho nó biết. Nó không thể tự tin vào phán đoán của chính mình về chuyện mình còn sống hay còn là leader.",
    acts:[
      {t:"Lỗi bất đối xứng", view: g, beats:[
        {pk:[["A", "C", "", "accent", 0], ["B", "C", "", "accent", 0], ["C", "B", "", "red", 1, .5]], tg:[["C", "nhận được, gửi không ra", "amber", 2]],
         cap:`C nhận được mọi tin, nhưng tin C gửi đi đều rơi. C vẫn chạy tốt.`},
        {n:{C:{tone:"red", sub:"bị tuyên bố chết"}}, tg:[["C", "Tôi chưa chết!", "red", 1]],
         cap:`Hết timeout, các nút khác tuyên bố C chết. C hét lên nhưng không ai nghe thấy. Kleppmann ví như bị khiêng đi chôn khi còn sống.`}]},
      {t:"Một phút GC", view: sq, beats:[
        {span:[[0, 0.6, 6.2, "GC dừng", "red"]], msg:[[1, 1, 0, 2.2, "", "accent"], [2, 1.4, 0, 2.6, "", "accent"]], vl:[[4, "hết timeout", "red", 1]],
         cap:`N1 là leader và bị GC dừng mọi luồng một phút. Tin tới N1 không được trả lời.`},
        {msg:[[1, 4.6, 2, 5.8, "tôi lên", "accent"]], ev:[[1, 4.6, "leader mới", "green"]],
         cap:`N2 và N3 kết luận N1 chết, N2 lên leader.`},
        {ev:[[0, 6.6, "chạy tiếp", "amber"]], tg:[[0, 8.4, "vẫn tưởng là leader", "red", 1, 36]],
         cap:`GC xong, N1 chạy tiếp như chưa có gì. Theo N1 thì gần như không có thời gian nào trôi qua.`}]},
      {t:"Đa số là bao nhiêu", view: tb, beats:[
        {c:{"0,0":["2"], "0,1":["1 lỗi"], "1,0":["3"], "1,1":["1 lỗi", "amber"]}, rn:{1:["như 3 nút", "amber"]},
         cap:`Đa số là <b>hơn một nửa</b>. 3 nút cần 2 phiếu, chịu được 1 nút lỗi. 4 nút cần 3, vẫn chỉ chịu được 1.`},
        {c:{"2,0":["3"], "2,1":["2 lỗi"], "3,0":["4"], "3,1":["2 lỗi", "amber"], "4,0":["4"], "4,1":["3 lỗi"]}, rn:{3:["như 5 nút", "amber"]},
         cap:`Số nút chẵn không thêm khả năng chịu lỗi. Vì thế cụm đồng thuận thường có 3 hoặc 5 nút (Jeffery: chịu được (N−1)/2 lỗi).`}]},
      {t:"Chỉ có một đa số", view: g, beats:[
        {e:{"C-D":{cut:true}, "E-A":{cut:true}}, tg:[["B", "3/5: quyết được", "green", 1], ["E", "2/5: không quyết", "amber", 1]],
         cap:`Mạng tách {A, B, C} khỏi {D, E}. Bên ba nút có đa số, bên hai nút thì không.`},
        {n:{D:{tone:"soft"}, E:{tone:"soft"}}, cap:`Hai đa số luôn có chung ít nhất một nút, nên không thể có hai quyết định trái nhau cùng lúc. Nút nào bị đa số tuyên bố chết thì phải chấp nhận và lui xuống.`}]},
    ]});
};

const sceneMajorityFail = () => {
  const g = V3("graph", {nodes: PN, edges: PNE});
  const dc = V3("grid", {rows:["DC1", "DC2"], cols:["n1", "n2", "n3"], X0:110, cw:70, size:13, c0:{"0,0":["sống"], "0,1":["sống"], "0,2":["sống"], "1,0":["sống"], "1,1":["sống"], "1,2":["sống"]}});
  const dc3 = V3("grid", {rows:["DC1", "DC2", "DC3"], cols:["n1", "n2"], X0:110, cw:70, size:13, c0:{"0,0":["sống"], "0,1":["sống"], "1,0":["sống"], "1,1":["sống"], "2,0":["sống"], "2,1":["", "!soft"]}});
  const sq = V3("seq", {lanes:[["L", "leader"], ["F1", ""], ["F2", ""]], T:10, X0:110, gap:84});
  return mix3({
    idleTitle:"Leader cũ, đa số giả", tick: 3100,
    idle:"Biết luật đa số chưa đủ. Leader cũ có thể không biết mình đã bị thay, và cách đặt máy có thể khiến không bên nào có đa số.",
    acts:[
      {fail:true, t:"Lỗi 1 · leader cũ vẫn nhận ghi", view: g, n0:{A:{tone:"green", sub:"leader"}}, beats:[
        {e:{"A-B":{cut:true}, "D-E":{cut:true}}, tg:[["A", "mạng tách {A, E}", "amber", 1]], cap:`Mạng tách {A, E} khỏi {B, C, D}. A là leader.`},
        {n:{C:{tone:"green", sub:"leader mới"}, A:{tone:"amber", sub:"leader cũ"}}, tg:[["A", "vẫn nhận ghi", "red", 1], ["C", "nhận ghi", "green", 1]],
         cap:`Bên đa số bầu C. A không biết, vẫn nhận ghi từ khách ở phía mình và trả lời OK.`},
        {e:{"A-B":{}, "D-E":{}}, n:{A:{tone:"base", sub:"follower"}}, tg:[["A", "ghi đã báo OK bị bỏ", "red", 1]],
         cap:`Mạng nối lại, A thành follower. Cách thường gặp nhất là bỏ các ghi chưa nhân bản của leader cũ: khách đã nhận OK mà dữ liệu mất.`}]},
      {fail:true, t:"Lỗi 2 · chia đúng giữa", view: dc, beats:[
        {rn:{0:["3/6"], 1:["3/6"]}, cap:`Sáu nút chia đều hai trung tâm dữ liệu. Đa số cần 4.`},
        {c:{"0,0":["dừng", "amber"], "0,1":["dừng", "amber"], "0,2":["dừng", "amber"], "1,0":["dừng", "amber"], "1,1":["dừng", "amber"], "1,2":["dừng", "amber"]}, rn:{0:["3 < 4", "red"], 1:["3 < 4", "red"]},
         cap:`Đường nối giữa hai nơi đứt. Mỗi bên có 3, không bên nào đủ 4. Cả hệ thống ngừng, dù 6 máy vẫn sống.`}]},
      {fix:true, t:"Cách 1 · leader tự lui khi mất đa số", view: sq, beats:[
        {msg:[[0, 0.5, 1, 1.5, "", "green"], [0, 0.5, 2, 1.5, "", "green"], [1, 1.7, 0, 2.7, "", "green", "", 1], [2, 1.7, 0, 2.7, "", "green", "", 1]], tg:[[0, 2.7, "2/2 xác nhận", "green", 2]],
         cap:`Leader gửi heartbeat và đếm xác nhận. Còn nghe được đa số thì còn làm leader.`},
        {msg:[[0, 3.6, 1, 4.6, "", "accent", "lost"], [0, 3.6, 2, 4.6, "", "accent", "lost"]], span:[[0, 3.6, 7, "không đủ xác nhận", "amber"]], vl:[[7, "hết hạn", "red", 1]], ev:[[0, 7.4, "tự lui", "amber", 2]],
         cap:`Mất liên lạc với đa số quá một khoảng thời gian, leader tự lui và từ chối ghi. Cái giá: một khoảng ngắn không ai nhận ghi; khoảng chờ phải ngắn hơn thời gian bên kia bầu xong.`}]},
      {fix:true, t:"Cách 2 · số lẻ, rải ba nơi", view: dc3, beats:[
        {rn:{0:["2"], 1:["2"], 2:["1"]}, cap:`Năm nút rải ở ba nơi: 2, 2 và 1. Đa số cần 3.`},
        {c:{"0,0":["mất", "red"], "0,1":["mất", "red"]}, rn:{0:["mất", "red"], 1:["còn 3/5", "green"], 2:[""]},
         cap:`Mất trọn một nơi vẫn còn 3/5. Cái giá: thêm một nơi đặt máy, và mỗi lần ghi phải chờ xác nhận qua đường dài giữa các nơi.`}]},
      {fix:true, t:"Cách 3 · ghi chỉ thành công khi đa số nhận", view: g, n0:{A:{tone:"amber", sub:"leader cũ"}}, e0:{"A-B":{cut:true}, "D-E":{cut:true}}, beats:[
        {pk:[["A", "E", "", "accent", 0], ["A", "B", "", "red", 0, .5]], cap:`A thử ghi: gửi cho các bản sao và chờ đa số (3/5) xác nhận.`},
        {pk:[["E", "A", "", "green", 0]], tg:[["A", "2/5 < 3: báo lỗi", "amber", 1]],
         cap:`Chỉ có A và E: không đủ 3. A trả lỗi cho khách thay vì OK giả. Cái giá: mỗi lần ghi chờ thêm một vòng tin; phía thiểu số không ghi được (Chương 6 nói kỹ quorum).`}]},
    ]});
};

/* =====================================================================
   5.4 Lease và fencing token: cấp và gia hạn, lease dựa vào đồng hồ, fencing nhiều bản sao
   ===================================================================== */
const sceneLease = () => {
  const sq = V3("seq", {lanes:[["Khách", ""], ["Khoá", ""], ["Kho", ""]], T:10, X0:90, gap:90});
  const ck = V3("chart", {x:[0, 20], y:[0, 3], xl:"thời gian (s) →", yl:"↑ ai giữ lease", xt:[[0, "0"], [10, "10"], [20, "20"]], yt:[[1, "nút B"], [2, "nút A"]]});
  const rp = V3("grid", {rows:["R1", "R2", "R3"], cols:["giá trị", "timestamp", "ghi chú"], X0:90, cw:88, size:13, c0:{"0,0":["x = 0"], "0,1":["32·0400"], "1,0":["x = 0"], "1,1":["32·0400"], "2,0":["x = 0"], "2,1":["32·0400"]}});
  return mix3({
    idleTitle:"Khoá có hạn dùng", tick: 3000,
    idle:"Khoá phân tán thường là một <b>lease</b>: khoá tự hết hạn để khách chết không giữ mãi. Chương 3 đã thấy lease hỏng khi tiến trình bị dừng; ở đây xem lease được cấp, gia hạn và rào chắn thế nào.",
    acts:[
      {t:"Cấp, dùng, gia hạn", view: sq, beats:[
        {msg:[[0, 0.4, 1, 1.8, "xin", "accent"], [1, 2.4, 0, 3.8, "10 s", "green", "", 1]], tg:[[0, 3.8, "token 33", "accent", 2, 34]],
         cap:`Dịch vụ khoá cấp lease 10 giây lease kèm một <b>fencing token</b>: số tăng mỗi lần cấp. Chubby gọi là sequencer, Kafka gọi là epoch, Paxos và Raft có số ballot, số term cùng mục đích.`},
        {msg:[[0, 4.4, 2, 5.8, "ghi, 33", "accent"]], ev:[[2, 5.8, "thấy 33", "accent", 0, false]],
         cap:`Mỗi lần ghi, khách gửi kèm token. Kho nhớ token lớn nhất đã thấy.`},
        {msg:[[0, 6.8, 1, 8, "gia hạn", "accent"], [1, 8.4, 0, 9.6, "10 s", "green", "", 1]], span:[[0, 3.8, 6.6, "giữ", "green"]],
         cap:`Muốn giữ thì phải gia hạn trước khi hết. Khách chết thì thôi gia hạn, lease tự hết và người khác lấy được.`}]},
      {t:"Lease dựa vào đồng hồ", view: ck, beats:[
        {ln:{a:[[[0, 2], [10, 2]], "green"], b:[[[0, 1.9], [8, 1.9]], "accent", "", true]}, pt:{pa:[10, 2, "A: còn tới 10 s", "green", -16], pb:[8, 1.9, "B: A hết ở 8 s", "accent", 26]},
         cap:`A giữ lease 10 giây theo đồng hồ của A. Đồng hồ của B chạy nhanh hơn 20%, nên theo B thì lease của A hết ở giây thứ 8.`},
        {ln:{c:[[[8, 1], [18, 1]], "amber"]}, vband:{ov:[8, 10, "red", "hai leader"]}, pt:{pc:[18, 1, "B giữ", "amber", -16]},
         cap:`B lấy lease từ giây 8. Từ 8 tới 10, cả A lẫn B đều tin mình là leader. Petrov: lease chỉ là tối ưu hiệu năng (đọc từ leader khỏi hỏi quorum), độ an toàn dựa vào việc đồng hồ không lệch quá.`}]},
      {t:"Fencing khi có nhiều bản sao", view: rp, beats:[
        {c:{"0,0":["x = 2"], "0,1":["34·0007"], "1,0":["x = 2"], "1,1":["34·0007"], "2,2":["không tới", "amber"]},
         cap:`Kho không leader, mỗi bản sao giữ bản ghi có timestamp lớn nhất. Đặt token vào <b>các chữ số đầu</b> của timestamp: khách 2 (token 34) ghi vào R1, R2; R3 không tới được.`},
        {c:{"2,0":["x = 1", "amber"], "2,1":["33·0912", "amber"], "0,2":["bỏ 33"], "1,2":["bỏ 33"], "2,2":["nhận 33", "amber"]}, 
         cap:`Zombie khách 1 (token 33) ghi muộn. R1, R2 bỏ qua vì 33·… nhỏ hơn 34·…. R3 nhận vì chưa thấy 34.`},
        {c:{"2,0":["x = 2", "green"], "2,1":["34·0007", "green"], "0,2":[""], "1,2":[""], "2,2":["sửa", "green"]},
         cap:`Không sao: đọc theo quorum sẽ chọn 34·…, rồi read repair hoặc anti-entropy ghi đè R3. Ghi của chủ lease mới luôn thắng ghi của chủ cũ.`}]},
    ]});
};

const sceneLeaseFail = () => {
  const sq = V3("seq", {lanes:[["K1", ""], ["Khoá", ""], ["Kho", ""], ["K2", ""]], T:10, X0:80, gap:70, Y0:84});
  const tw = V3("grid", {rows:["Kho A", "Kho B"], cols:["kiểm?", "ghi tới", "kết quả"], X0:110, cw:84, size:13, c0:{"0,0":["có", "green"], "1,0":["không", "amber"]}});
  const st = V3("graph", {nodes:{L:[240, 60, "khoá", 30], K1:[80, 190, "K1", 26, "zombie"], K2:[400, 190, "K2", 26], S:[240, 290, "kho", 30, "", false]}, edges:[["L", "K1"], ["L", "K2"], ["K1", "S"], ["K2", "S"]]});
  const cas = V3("grid", {rows:["Khách 1", "Khách 2"], cols:["đọc ở bản", "bản trong kho", "kết quả"], X0:120, cw:92, size:13});
  return mix3({
    idleTitle:"Zombie và tin đến trễ", tick: 3100,
    idle:"Zombie là kẻ từng giữ lease mà chưa biết mình đã mất nó. Không loại được zombie, nên phải làm cho nó vô hại.",
    acts:[
      {fail:true, t:"Lỗi 1 · tin ghi đến trễ", view: sq, beats:[
        {span:[[0, 0.3, 4.4, "lease K1", "green"]], ev:[[0, 0.8, "", "accent"], [0, 3.2, "chết", "red", 1]],
         cap:`Khách 1 (K1) gửi lệnh ghi rồi chết ngay. Không có GC nào cả. Gói tin kẹt lại trong mạng.`},
        {vl:[[4.4, "lease hết", "red"]], msg:[[3, 4.6, 1, 5.4, "", "accent"], [1, 5.6, 3, 6.6, "lease", "green", "", 1], [3, 7.2, 2, 8, "x = 2", "green", "", 2]],
         cap:`Lease của K1 hết. Khách 2 (K2) xin và lấy lease và ghi x = 2.`},
        {msg:[[0, 0.8, 2, 8.8, "x = 1, trễ", "red"]], tg:[[2, 8.8, "x = 2 bị đè", "red", 1, -32]],
         cap:`Gói tin cũ của khách 1 tới nơi. Kho ghi theo: x = 1 đè lên x = 2. Bản Việt (ấn bản 2) của Kleppmann thêm đúng tình huống này.`}]},
      {fail:true, t:"Lỗi 2 · chỉ khách tự kiểm", view: tw, beats:[
        {c:{"0,1":["33"], "1,1":["33"]}, cp:1, cap:`Cả hai kho đã thấy token 34 của chủ lease mới. Kho A kiểm token, kho B không. Zombie gửi ghi kèm token 33 tới hai kho. Bản thân zombie tin lease còn hạn, nên tự kiểm cũng thấy "hợp lệ".`},
        {c:{"0,2":["từ chối", "green"], "1,2":["ghi đè", "red"]},
         cap:`Kho A nhớ đã thấy 34 nên từ chối. Kho B không kiểm, ghi đè. Fencing chỉ có tác dụng khi chính <b>tài nguyên</b> kiểm token.`}]},
      {fix:true, t:"Cách 1 · kho kiểm token", view: sq, beats:[
        {span:[[0, 0.3, 4.4, "token 33", "green"]], ev:[[0, 0.8, "", "accent"], [0, 3.2, "chết", "red", 1]], cap:`Như trước, gói ghi của khách 1 kẹt trong mạng.`},
        {msg:[[3, 4.6, 1, 5.4, "", "accent"], [1, 5.6, 3, 6.6, "34", "green", "", 1], [3, 7.2, 2, 8, "ghi 34", "green", "", 2]],
         cap:`Khách 2 nhận token 34 và ghi <b>ngay</b> một lần để chốt: kho ghi nhận đã thấy 34, từ đó mọi zombie bị chặn.`},
        {msg:[[0, 0.8, 2, 8.8, "ghi 33", "red"]], tg:[[2, 8.8, "33 < 34: từ chối", "green", 1, -32]],
         cap:`Gói cũ tới, kho từ chối vì 33 nhỏ hơn 34. Cái giá: kho phải lưu token và kiểm mọi lần ghi; khách mới phải ghi ngay sau khi lấy lease.`}]},
      {fix:true, t:"Cách 2 · STONITH: tắt hẳn zombie", view: st, beats:[
        {pk:[["L", "K1", "", "red", 0]], n:{K1:{t:"✕", tone:"red", dash:true}}, tg:[["K1", "ngắt điện", "red", 1]],
         cap:`Một số hệ thống tắt hẳn nút cũ: ngắt mạng, tắt máy ảo, thậm chí cắt điện ("bắn vào đầu nút kia").`},
        {pk:[["K1", "S", "", "red", 0]], tg:[["S", "gói cũ vẫn tới", "red", 2]],
         cap:`Nhưng gói đã gửi trước khi tắt vẫn tới. Cái giá: không chặn được tin trễ; hai nút có thể bắn lẫn nhau và cả hai cùng tắt; phát hiện ra zombie thì có khi dữ liệu đã hỏng.`}]},
      {fix:true, t:"Cách 3 · ghi có điều kiện", view: cas, beats:[
        {c:{"0,0":["7"], "1,0":["7"]}, cap:`Cả hai khách đọc đối tượng ở phiên bản 7.`},
        {c:{"1,1":["7"], "1,2":["lên 8", "green"]}, cap:`Khách 2 ghi "chỉ khi còn là bản 7". Thành công, kho lên bản 8.`},
        {c:{"0,1":["8"], "0,2":["từ chối", "red"]},
         cap:`Khách 1 ghi muộn với điều kiện bản 7: thất bại. S3 gọi là conditional writes, Google Cloud Storage gọi là request preconditions. Cái giá: kho phải hỗ trợ; ghi nhiều kho thì vẫn cần token.`}]},
    ]});
};

/* =====================================================================
   5.5 Dịch vụ điều phối: cụm nhỏ phục vụ cụm lớn, session và nút tạm, các tính năng
   ===================================================================== */
const ZK = {z1:[200, 150, "zk1", 24], z2:[280, 150, "zk2", 24], z3:[240, 220, "zk3", 24, "", false],
  a1:[60, 70, "app", 22], a2:[420, 70, "app", 22], a3:[60, 270, "app", 22, "", false], a4:[420, 270, "app", 22, "", false], a5:[240, 50, "app", 22]};
const sceneCoord = () => {
  const g = V3("graph", {nodes: ZK, edges:[["z1", "z2"], ["z2", "z3"], ["z1", "z3"], ["a1", "z1"], ["a2", "z2"], ["a3", "z3"], ["a4", "z3"], ["a5", "z2"]], e0:{"a1-z1":{dash:true}, "a2-z2":{dash:true}, "a3-z3":{dash:true}, "a4-z3":{dash:true}, "a5-z2":{dash:true}}});
  const sq = V3("seq", {lanes:[["A", ""], ["ZK", ""], ["B", ""]], T:10, X0:80, gap:90});
  const ft = V3("grid", {rows:["CAS", "thứ tự", "dò lỗi", "thông báo"], cols:["dùng cho", "đồng thuận?"], X0:130, cw:100, ch:36, gy:10, size:13});
  return mix3({
    idleTitle:"Thuê ngoài việc đồng thuận", tick: 3000,
    idle:"ZooKeeper, etcd, Consul trông như kho key-value nhỏ. Thứ chúng thật sự bán là đồng thuận, thứ tự và phát hiện lỗi, đóng gói sẵn để ứng dụng khỏi tự viết.",
    acts:[
      {t:"Cụm nhỏ, nhiều khách", view: g, n0:{z1:{tone:"accent"}, z2:{tone:"accent"}, z3:{tone:"accent"}}, beats:[
        {tg:[["z3", "3 hoặc 5 nút, bỏ phiếu đa số", "accent", 0, 52]], pk:[["z1", "z2", "", "accent", 1], ["z1", "z3", "", "accent", 1]],
         cap:`Cụm điều phối chỉ có 3 hoặc 5 nút và bỏ phiếu đa số giữa chúng, dù hệ thống dùng nó có hàng nghìn nút.`},
        {pk:[["a1", "z1", "", "green", 0], ["a2", "z2", "", "green", 0], ["a3", "z3", "", "green", 0], ["a4", "z3", "", "green", 0], ["a5", "z2", "", "green", 0]],
         cap:`Ứng dụng chỉ là khách. Dữ liệu nhỏ, đổi chậm: "nút 10.1.1.23 là leader của phân vùng 7". Kubernetes dựa vào etcd; HBase, Kafka (bản cũ) dựa vào ZooKeeper.`}]},
      {t:"Session và nút tạm", view: sq, beats:[
        {msg:[[0, 0.4, 1, 2, "tạo /leader", "accent"], [2, 2.8, 1, 4.4, "watch", "violet", "", 1]], ev:[[1, 2, "A là leader", "green", 1, false]],
         cap:`A tạo nút <b>tạm</b> (ephemeral) /leader trên ZooKeeper (ZK), gắn với session của A. B đăng ký <b>theo dõi</b> (watch) nút đó.`},
        {msg:[[0, 4.6, 1, 5.2, "", "green"]], ev:[[0, 5.6, "chết", "red", 0]], span:[[1, 5.6, 8, "chờ", "amber"]], vl:[[8, "hết session", "red", 1]],
         cap:`A gửi heartbeat đều đặn. A chết, heartbeat ngừng. Quá thời hạn session, ZooKeeper tuyên bố session chết.`},
        {ev:[[1, 8.2, "xoá", "red"]], msg:[[1, 8.3, 2, 9.4, "báo", "green"]], tg:[[2, 9.4, "B tạo /leader", "green", 1, 34]],
         cap:`Nút tạm của A tự biến mất, B được báo ngay mà không phải hỏi đi hỏi lại. B tạo /leader và lên thay.`}]},
      {t:"Cái gì cần đồng thuận", view: ft, beats:[
        {c:{"0,0":["khoá, bầu"], "0,1":["cần", "green"], "1,0":["fencing"], "1,1":["cần", "green"]},
         cap:`Thao tác compare-and-set (CAS) nguyên tử và tuyến tính hoá cho phép khoá và bầu chọn. Thứ tự toàn phần cho số zxid tăng dần, dùng làm fencing token.`},
        {c:{"2,0":["nút tạm"], "2,1":["không", "amber"], "3,0":["watch"], "3,1":["không", "amber"]},
         cap:`Phát hiện lỗi (dò lỗi) qua session và thông báo thay đổi không cần đồng thuận, nhưng ghép với hai thứ trên mới thành bộ công cụ điều phối hữu ích (bản Việt ấn bản 2 ghi rõ điểm này).`}]},
    ]});
};

const sceneCoordFail = () => {
  const HD = {z:[240, 170, "zk", 30], c1:[80, 70, "c1", 22], c2:[240, 45, "c2", 22], c3:[400, 70, "c3", 22], c4:[400, 270, "c4", 22, "", false], c5:[240, 295, "c5", 22, "", false], c6:[80, 270, "c6", 22, "", false]};
  const herd = V3("graph", {nodes: HD, edges:[["c1", "z"], ["c2", "z"], ["c3", "z"], ["c4", "z"], ["c5", "z"], ["c6", "z"]]});
  const ld = V3("chart", {x:[0, 10], y:[0, 100], xl:"thời gian →", yl:"↑ nghìn lần ghi mỗi giây", xt:[[5, "5"], [10, "10"]], yt:[[0, "0"], [50, "50"], [100, "100"]]});
  const ch = V3("grid", {rows:["n_01", "n_02", "n_03"], cols:["của", "theo dõi", "vai trò"], X0:90, cw:84, size:13, c0:{"0,0":["A"], "0,1":["–"], "1,0":["B"], "1,1":["n_01"], "2,0":["C"], "2,1":["n_02"]}});
  const ob = V3("graph", {nodes:{v1:[170, 150, "zk1", 24], v2:[250, 150, "zk2", 24], v3:[210, 220, "zk3", 24, "", false], o1:[390, 80, "obs", 24, "chỉ đọc"], r1:[60, 80, "app", 20], r2:[60, 250, "app", 20, "", false], r3:[420, 250, "app", 20, "", false]},
    edges:[["v1", "v2"], ["v2", "v3"], ["v1", "v3"], ["v2", "o1"], ["r1", "v1"], ["r2", "v3"], ["r3", "o1"]], e0:{"v2-o1":{dash:true}}});
  return mix3({
    idleTitle:"Dùng sai cụm điều phối", tick: 3100,
    idle:"Dịch vụ điều phối giải bài khó giúp ta, nhưng có giới hạn rõ: ít nút, dữ liệu nhỏ, và mỗi thông báo có giá.",
    acts:[
      {fail:true, t:"Lỗi 1 · cả bầy cùng lao vào", view: herd, n0:{z:{sub:"/lock"}}, beats:[
        {tg:[["c3", "cả 6 cùng theo dõi /lock", "dark", 0]], cap:`Sáu khách cùng chờ khoá, và cả sáu cùng theo dõi một nút /lock.`},
        {pk:[["z", "c1", "", "amber", 0], ["z", "c2", "", "amber", 0], ["z", "c3", "", "amber", 0], ["z", "c4", "", "amber", 0], ["z", "c5", "", "amber", 0], ["z", "c6", "", "amber", 0],
             ["c1", "z", "", "red", 1], ["c2", "z", "", "red", 1], ["c3", "z", "", "red", 1], ["c4", "z", "", "red", 1], ["c5", "z", "", "red", 1], ["c6", "z", "", "red", 1]],
         n:{z:{tone:"red"}}, tg:[["z", "6 yêu cầu, 5 thất bại", "red", 2, 52]],
         cap:`Khoá được nhả: cả sáu được đánh thức và cùng lao vào giành. Một người thắng, năm người chỉ tạo tải. Với hàng trăm khách, cụm điều phối bị dồn tải theo từng đợt.`}]},
      {fail:true, t:"Lỗi 2 · nhét dữ liệu nóng vào", view: ld, beats:[
        {hl:{cap:[40, "sức chịu của cụm", "red"]}, ln:{w:[[[0, 5], [3, 8], [5, 20], [7, 55], [9, 90]], "amber", "", false, true]}, pt:{q:[9, 90, "ghi/giây đòi hỏi", "amber", 26]},
         cap:`Ứng dụng bắt đầu lưu trạng thái chạy (bộ đếm, phiên người dùng) vào ZooKeeper. Mỗi lần ghi phải qua đồng thuận.`},
        {vband:{x:[6.4, 10, "red", "session hết hạn hàng loạt"]},
         cap:`Vượt sức chịu thì độ trễ vọt lên, heartbeat của session trễ theo, nút tạm biến mất: leader và khoá đổi chủ loạn xạ. Số liệu minh hoạ.`}]},
      {fix:true, t:"Cách 1 · chỉ theo dõi người đứng trước", view: ch, beats:[
        {c:{"0,2":["giữ khoá", "green"], "1,2":["chờ"], "2,2":["chờ"]}, cap:`Mỗi khách tạo một nút tạm <b>có số thứ tự</b>. Số nhỏ nhất giữ khoá; mỗi khách chỉ theo dõi nút đứng ngay trước mình.`},
        {c:{"0,0":["(xoá)", "red"], "0,1":[""], "0,2":[""], "1,2":["giữ khoá", "green"]},
         cap:`A nhả khoá: n_01 biến mất. Chỉ B được báo, C vẫn ngủ. Cái giá: công thức phức tạp hơn, nên dùng thư viện sẵn như Apache Curator thay vì tự viết.`}]},
      {fix:true, t:"Cách 2 · chỉ giữ dữ liệu đổi chậm", view: ld, beats:[
        {hl:{cap:[40, "sức chịu của cụm", "red"]}, ln:{w:[[[0, 5], [3, 8], [5, 20], [7, 55], [9, 90]], "amber", "", true]}, cap:`Dữ liệu đổi hàng nghìn lần mỗi giây không thuộc về đây.`},
        {ln:{z:[[[0, 3], [3, 3], [5, 4], [7, 4], [9, 4]], "green", "", false, true]}, pt:{q:[9, 4, "chỉ còn ai là leader", "green", -18]},
         cap:`Chuyển trạng thái chạy sang kho khác (Kleppmann nêu BookKeeper), để lại thông tin đổi theo phút hay giờ. Cái giá: thêm một hệ thống phải vận hành.`}]},
      {fix:true, t:"Cách 3 · bản sao chỉ đọc", view: ob, n0:{v1:{tone:"accent"}, v2:{tone:"accent"}, v3:{tone:"accent"}}, beats:[
        {pk:[["v2", "o1", "", "accent", 0]], tg:[["o1", "nhận log, không bỏ phiếu", "dark", 1]],
         cap:`ZooKeeper có <b>observer</b>: bản sao nhận log nhưng không bỏ phiếu, nên không làm chậm đồng thuận.`},
        {pk:[["r3", "o1", "", "green", 0], ["o1", "r3", "", "green", 1]],
         cap:`Đọc như tìm dịch vụ đi vào observer, tăng sức đọc. Cái giá: đọc ở observer có thể cũ, không tuyến tính hoá.`}]},
    ]});
};

function quizHTML(el){
  const Q = [
    ["Trong thuật toán tập trung, P2 xin quyền và không nhận được gì. P2 biết gì?", ["Điều phối viên đã chết", "Không phân biệt được: có thể đang xếp hàng, có thể điều phối viên đã chết", "Tài nguyên đang trống"], 1, "DS §6.3.2: im lặng vừa có thể là từ chối vừa có thể là chết; cách sửa là luôn trả lời."],
    ["Ricart–Agrawala cần bao nhiêu tin cho một lần vào vùng găng với n tiến trình?", ["3", "2(n−1)", "n²"], 1, "n−1 yêu cầu và n−1 OK (DS §6.3.4, §6.3.6)."],
    ["Vì sao Ricart–Agrawala kém chịu lỗi hơn thuật toán tập trung?", ["Vì dùng nhãn Lamport", "Vì cần OK của mọi tiến trình, nên bất kỳ ai chết cũng làm cả hệ thống kẹt", "Vì token có thể mất"], 1, "Một điểm chết thành n điểm chết (DS §6.3.4)."],
    ["Bully: leader 6 chết, P3 phát hiện. P3 gửi tin bầu cho ai?", ["Mọi tiến trình", "Các tiến trình số lớn hơn 3", "Chỉ tiến trình 4"], 1, "DS §6.5.1; DBI ch.10."],
    ["Mạng tách cụm 6 nút thành {1, 2} và {3, 4, 5, 6}. Bully chạy ở cả hai bên. Chuyện gì xảy ra?", ["Không bên nào có leader", "Mỗi bên một leader: split brain", "Chỉ bên lớn có leader"], 1, "Mọi thuật toán bầu trong DBI ch.10 đều mắc split brain nếu không đòi đa số."],
    ["Cụm 4 nút chịu được bao nhiêu nút lỗi mà vẫn có đa số?", ["1", "2", "3"], 0, "Đa số của 4 là 3, nên chỉ chịu được 1, như cụm 3 nút (DSGO ch.8; DDIA ch.8)."],
    ["Lease của A theo đồng hồ A còn 2 giây, nhưng đồng hồ B chạy nhanh. Rủi ro là gì?", ["Không có rủi ro", "B cho rằng lease đã hết và lên leader trong khi A vẫn tin mình là leader", "A tự gia hạn được"], 1, "Lease dựa vào việc đồng hồ không lệch quá (DBI ch.14, Multi-Paxos leases)."],
    ["Gói ghi của khách 1 bị kẹt trong mạng rồi tới sau khi khách 2 đã có lease và ghi. Cái gì chặn được nó?", ["STONITH tắt khách 1", "Kho kiểm fencing token và từ chối token nhỏ hơn", "Khách 1 tự kiểm lease"], 1, "STONITH không chặn được tin đã gửi (DDIA bản Việt ch.9, Fencing off zombie)."],
    ["Trong ZooKeeper, vì sao mỗi khách chỉ nên theo dõi nút đứng ngay trước mình khi xếp hàng chờ khoá?", ["Để tiết kiệm bộ nhớ", "Để khi khoá nhả chỉ một khách bị đánh thức, tránh cả bầy cùng lao vào", "Vì ZooKeeper chỉ cho một watch"], 1, "Công thức khoá của ZooKeeper (xem ghi chú nguồn mỏng ở 5.5)."],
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
   Nội dung các bước. Nguồn: DS = Tanenbaum & van Steen 2e (§6.3, §6.5), DBI = Petrov (Ch.10 Leader Election, Ch.14 Multi-Paxos),
   DDIA = Kleppmann ấn bản 1 (bản Việt ấn bản 2: Ch.5 → Ch.6, Ch.8 → Ch.9, Ch.9 → Ch.10), DSGO = Jeffery Ch.8. Trang là trang PDF.
   ===================================================================== */
const lab = html => note("lab", `<b>Thực hành.</b> ${html}`);
const failBody = ({sym, cause, fixes, after = ""}) =>
  note("fail", `<b>Biểu hiện.</b> ${sym}`) +
  `<h4 class="sec">Nguyên nhân</h4><p>${cause}</p>` +
  `<h4 class="sec">Cách khắc phục</h4><ol class="fixes">${fixes.map(([nm, how, cost], i) => `<li><b>Cách ${i + 1} · ${nm}.</b> ${how}${cost ? `<span class="cost">Cái giá: ${cost}</span>` : ""}</li>`).join("")}</ol>` + after;
const thin = html => note("deep", `<b>Nguồn mỏng.</b> ${html}`);
const V9 = (p, label, vi) => ["DDIA", p, label, {vi, viLabel:"Ch.9"}];
const V10 = (p, label, vi) => ["DDIA", p, label, {vi, viLabel:"Ch.10"}];

const STEPS = [
 { short:"Loại trừ tương hỗ", tag:"5.1 Cơ chế", cls:"", title:"Bốn cách để chỉ một người vào vùng găng",
   scene: sceneMutex,
   body:`<p>Nhiều tiến trình cùng dùng một tài nguyên thì cần <b>loại trừ tương hỗ</b>: tại mỗi lúc chỉ một tiến trình được vào vùng găng. Tanenbaum chia làm hai họ:</p>
     <ul><li><b>Dựa trên token</b>: chỉ ai cầm token mới được vào. Dễ tránh đói và deadlock; khó khi token mất.</li>
       <li><b>Dựa trên xin phép</b>: phải được người khác đồng ý.</li></ul>
     <p>Bốn thuật toán tiêu biểu:</p>
     <ul><li><b>Tập trung</b>: một điều phối viên, ba tin mỗi lần (xin, cấp, trả).</li>
       <li><b>Phi tập trung, bỏ phiếu</b> (Lin và cộng sự): tài nguyên có n bản, mỗi bản một điều phối viên; cần m &gt; n/2 phiếu.</li>
       <li><b>Ricart–Agrawala</b>: hỏi tất cả, nhãn Lamport nhỏ hơn thắng khi tranh chấp.</li>
       <li><b>Vòng token</b>: token chạy theo vòng logic.</li></ul>`
     + note("insight", `<b>Khoá khác bầu leader.</b> Petrov: giữ khoá thì người khác không cần biết ai đang giữ, chỉ cần khoá sớm muộn được nhả. Leader thì phải được mọi người biết, và leader sống lâu là điều tốt. Thuật toán khoá thiên vị ai đó sẽ làm người khác đói.`),
   src:[["DS",271,"§6.3.1 Overview"],["DS",272,"§6.3.2 A Centralized Algorithm"],["DS",273,"§6.3.3 A Decentralized Algorithm"],["DS",274,"§6.3.4 A Distributed Algorithm (Ricart–Agrawala)"],["DS",277,"§6.3.5 A Token Ring Algorithm"],["DS",278,"§6.3.6 So sánh bốn thuật toán"],["DBI",227,"Ch.10 bầu leader khác khoá phân tán"]] },

 { short:"Lỗi: kẹt khoá", tag:"5.1 Lỗi và cách sửa", cls:"fail", title:"Im lặng bị hiểu là từ chối, một nút chết kéo cả nhóm",
   scene: sceneMutexFail,
   body: failBody({
     sym:`Một tiến trình chờ quyền mãi không được; hoặc một máy chết làm mọi tiến trình khác cùng đứng, dù chúng vẫn sống.`,
     cause:`Các thuật toán cổ điển giả định tin không mất và không ai chết. Khi điều phối viên chỉ im lặng để từ chối, người chờ không phân biệt được "chưa tới lượt" với "điều phối viên đã chết". Ricart–Agrawala cần OK của mọi người nên mỗi tiến trình thành một điểm chết. Vòng token thì khó biết token đã mất hay chỉ đang được dùng lâu.`,
     fixes:[["Luôn trả lời, có timeout", `điều phối viên trả lời cả khi từ chối; quá hạn không có tin thì coi là chết và bầu người mới.`, `thêm một tin; vẫn cần phát hiện lỗi và bầu chọn.`],
            ["Chỉ cần đa số", `đủ OK của đa số là vào; người đã OK thì giữ phiếu tới khi người kia xong.`, `đa số chết thì vẫn kẹt; khi nhiều người tranh nhau, có thể không ai đủ phiếu.`],
            ["Quyền có hạn (lease)", `cấp quyền kèm hạn dùng; người giữ chết thì quyền tự hết.`, `người giữ chỉ bị dừng lâu cũng mất quyền mà không biết; cần fencing token (5.4).`]],
     after: note("tip", `Tanenbaum kết luận: trong hệ thống cần chịu lỗi, không thuật toán nào trong bốn thuật toán đủ dùng nếu để nguyên. Hệ thống thật dùng khoá có hạn đặt trên một dịch vụ đồng thuận (5.5).`) }),
   src:[["DS",273,"§6.3.2 điểm chết duy nhất, chết hay từ chối"],["DS",276,"§6.3.4 n điểm chết; luôn trả lời; đa số"],["DS",278,"§6.3.5 token mất, nút chết trong vòng"],["DS",279,"§6.3.6 không thuật toán nào hợp hệ thống chịu lỗi"],V10(392,"Ch.9 khoá phân tán thường là lease",486)] },

 { short:"Bầu leader", tag:"5.2 Cơ chế", cls:"", title:"Bully, vòng và người kế vị",
   scene: sceneElect,
   body:`<p>Leader giảm số tin phải trao đổi: thay vì mọi người bàn với nhau, một người quyết. Leader nào cũng sẽ chết, nên cần <b>bầu lại</b>. Mỗi tiến trình có một số định danh; thuật toán tìm số lớn nhất còn sống:</p>
     <ul><li><b>Bully</b> (Garcia-Molina): gửi tin bầu cho mọi người số lớn hơn; không ai trả lời thì mình thắng.</li>
       <li><b>Vòng</b>: tin bầu đi quanh vòng, gom danh sách nút sống, bỏ qua nút chết; về tới chỗ cũ thì chọn số lớn nhất.</li>
       <li><b>Danh sách kế vị</b> (next-in-line): leader để sẵn danh sách người thay, hỏi thẳng người đầu tiên.</li>
       <li><b>Ứng viên và thường dân</b>: chỉ một nhóm ứng viên được làm leader; mỗi nút có độ trễ riêng δ để tránh nhiều cuộc bầu cùng lúc.</li>
       <li><b>Mời gọi</b> (invitation): mỗi nút bắt đầu là leader của nhóm riêng, rồi mời nhau gộp nhóm.</li></ul>`
     + note("deep", `<b>Bầu chọn có phải đồng thuận?</b> Để mọi người đồng ý ai là leader thì phải đạt đồng thuận về danh tính leader; làm được thế thì cũng đồng thuận được mọi thứ khác. Multi-Paxos và Raft dùng leader nhưng có cách bầu riêng (Chương 11, 12).`),
   src:[["DBI",226,"Ch.10 Leader Election"],["DBI",228,"Ch.10 Bully Algorithm"],["DBI",229,"Ch.10 Next-In-Line Failover"],["DBI",230,"Ch.10 Candidate/Ordinary Optimization"],["DBI",231,"Ch.10 Invitation Algorithm"],["DBI",232,"Ch.10 Ring Algorithm"],["DS",283,"§6.5.1 The Bully Algorithm"],["DS",285,"§6.5.1 A Ring Algorithm"]] },

 { short:"Lỗi: hai leader", tag:"5.2 Lỗi và cách sửa", cls:"fail", title:"Leader chập chờn và split brain",
   scene: sceneElectFail,
   body: failBody({
     sym:`Cụm liên tục bầu lại, hoặc sau một sự cố mạng có hai nơi cùng nhận ghi và dữ liệu hai bên mâu thuẫn.`,
     cause:`Bully luôn ưu tiên số lớn nhất, nên một máy số lớn mà không ổn định sẽ chết, quay lại, giành lại, chết tiếp. Mọi thuật toán trong chương của Petrov đều chỉ cần nghe được những nút <b>còn liên lạc được</b>, nên khi mạng chia, mỗi phần bầu leader riêng.`,
     fixes:[["Tính cả độ ổn định", `lan chỉ số sức khoẻ của từng máy và cân nhắc khi bầu.`, `phải đo và lan chỉ số; leader chưa chắc là máy mạnh nhất.`],
            ["Phải được đa số", `chỉ ai được đa số toàn cụm chấp nhận mới làm leader.`, `phía thiểu số ngừng phục vụ khi mạng chia.`],
            ["Leader ổn định", `nút quay lại không tự bầu để giành; leader giữ vị trí khi còn sống và liên lạc được (Aguilera), như số term trong Raft.`, `cần phát hiện lỗi bằng timeout; leader không luôn là số lớn nhất.`]] }),
   src:[["DBI",229,"Ch.10 split brain; nút số lớn không ổn định"],["DBI",233,"Ch.10 Summary: cần đa số để tránh split brain"],["DBI",234,"Ch.10 stable leader election, term trong Raft"],["DS",284,"§6.5.1 tiến trình 7 quay lại thì bắt nạt"],["DSGO",147,"Ch.8 Raft: term và bầu theo đa số"]] },

 { short:"Đa số, split brain", tag:"5.3 Mô hình", cls:"deep", title:"Sự thật do đa số quyết",
   scene: sceneMajority,
   body:`<p>Một nút không thể tin vào phán đoán của chính mình. Kleppmann kể ba cảnh:</p>
     <ul><li>Nút nhận được tin nhưng tin gửi đi bị rơi: nó chạy tốt mà vẫn bị tuyên bố chết.</li>
       <li>Nút biết tin mình không được xác nhận, nhưng không làm gì được.</li>
       <li>Nút dừng một phút vì GC, tỉnh dậy và tiếp tục như chưa có gì, trong khi người khác đã thay nó.</li></ul>
     <p>Vì vậy quyết định, kể cả quyết định "nút X đã chết", phải do <b>quorum</b> đưa ra, thường là đa số tuyệt đối. Chỉ có thể có một đa số tại một lúc, nên không thể có hai quyết định trái nhau. Nút bị đa số tuyên bố chết phải chấp nhận và lui xuống.</p>
     <p><b>Split brain</b> là khi hai nút cùng tin mình là leader. Nếu cả hai nhận ghi mà không có cách giải xung đột, dữ liệu sẽ mất hoặc hỏng.</p>`
     + note("insight", `<b>Vì sao 3 hoặc 5?</b> Cụm N nút chịu được (N−1)/2 lỗi làm tròn xuống. Thêm nút thứ tư không chịu thêm được lỗi nào mà còn làm đa số lớn hơn.`),
   src:[V9(322,"Ch.8 The Truth Is Defined by the Majority",414),V9(323,"Ch.8 quorum quyết định nút chết",415),["DDIA",180,"Ch.5 Handling Node Outages: split brain",{vi:233, viLabel:"Ch.6"}],["DSGO",148,"Ch.8 số nút lẻ, chịu (N−1)/2 lỗi"],["DBI",233,"Ch.10 cần đa số toàn cụm"]] },

 { short:"Lỗi: leader cũ", tag:"5.3 Lỗi và cách sửa", cls:"fail", title:"Leader cũ vẫn nhận ghi, cụm chia đều mất đa số",
   scene: sceneMajorityFail,
   body: failBody({
     sym:`Khách nhận OK cho một lần ghi, nhưng sau sự cố mạng dữ liệu đó biến mất; hoặc một đường nối giữa hai trung tâm dữ liệu đứt làm cả hệ thống ngừng dù mọi máy vẫn sống.`,
     cause:`Bên đa số bầu leader mới, nhưng leader cũ ở phía thiểu số không biết, vẫn trả OK; khi mạng nối lại, ghi chưa nhân bản của nó bị bỏ. Còn nếu đặt số nút bằng nhau ở hai nơi, đứt đường nối thì không bên nào đủ đa số.`,
     fixes:[["Leader tự lui khi mất đa số", `leader đếm xác nhận heartbeat; quá hạn không nghe được đa số thì tự từ chối ghi.`, `một khoảng ngắn không ai nhận ghi; phải chỉnh thời hạn khớp với thời gian bầu.`],
            ["Số lẻ, rải ba nơi", `ví dụ 2 + 2 + 1 nút ở ba nơi, mất trọn một nơi vẫn còn đa số.`, `thêm một nơi đặt máy; mỗi lần ghi chờ qua đường dài.`],
            ["Ghi thành công khi đa số nhận", `chỉ trả OK khi đa số bản sao đã nhận, nên leader cũ không thể trả OK giả.`, `ghi chậm hơn; phía thiểu số không ghi được.`]] }),
   src:[["DDIA",179,"Ch.5 Handling Node Outages: bỏ ghi của leader cũ",{vi:233, viLabel:"Ch.6"}],V9(323,"Ch.8 nút phải lui khi quorum quyết",415),V9(324,"Ch.8 The leader and the lock",416),["DDIA",201,"Ch.5 Quorums for reading and writing",{vi:262, viLabel:"Ch.6"}],["DSGO",148,"Ch.8 số nút lẻ"]] },

 { short:"Lease, fencing", tag:"5.4 Cơ chế", cls:"", title:"Lease, fencing token và nhiều bản sao",
   scene: sceneLease,
   body:`<p>Khoá phân tán thường là <b>lease</b>: khoá có hạn dùng, người giữ phải gia hạn. Chương 3 (mục 3.2) đã cho thấy lease hỏng khi tiến trình bị dừng và giới thiệu fencing token. Ở đây đi tiếp ba ý:</p>
     <ul><li><b>Tên khác của fencing token</b>: sequencer trong Chubby, epoch trong Kafka, số ballot trong Paxos, số term trong Raft. ZooKeeper dùng zxid hoặc cversion; etcd dùng revision và lease ID.</li>
       <li><b>Lease dựa vào đồng hồ</b>: Petrov nói rõ lease của leader trong Multi-Paxos chỉ là tối ưu hiệu năng, cho đọc từ leader mà khỏi hỏi quorum; độ an toàn dựa vào giới hạn lệch đồng hồ.</li>
       <li><b>Nhiều bản sao</b>: với kho không leader giải xung đột bằng timestamp lớn nhất, đặt token vào các chữ số đầu của timestamp thì ghi của chủ lease mới luôn thắng.</li></ul>`
     + note("deep", `<b>Ấn bản khác nhau.</b> Ý "nhiều bản sao" và tên gọi sequencer, epoch chỉ có trong ấn bản 2 (bản Việt). Bản gốc ấn bản 1 dừng ở một kho, một token.`),
   src:[V9(317,"Ch.8 Process Pauses: lease",408),V9(325,"Ch.8 Fencing tokens (bản Việt thêm sequencer, epoch, etcd)",418),V9(325,"bản Việt ấn bản 2: Fencing với nhiều replica",419),["DBI",312,"Ch.14 Multi-Paxos: lease dựa vào đồng hồ"],["DBI",248,"Ch.13 RIFL: lease hết hạn thì thao tác không được commit"],V10(392,"Ch.9 lock là lease, zxid làm token",486)] },

 { short:"Lỗi: zombie", tag:"5.4 Lỗi và cách sửa", cls:"fail", title:"Tin ghi đến trễ, kho không kiểm token",
   scene: sceneLeaseFail,
   body: failBody({
     sym:`Dữ liệu bị đè bằng giá trị cũ dù đã dùng khoá; lỗi xảy ra hiếm, không tái hiện được, thường sau một sự cố mạng.`,
     cause:`Ngay cả khi không ai bị dừng, một gói ghi gửi trước khi khách chết vẫn có thể kẹt trong mạng và tới sau khi khách khác đã lấy lease. Và nếu chỉ khách tự kiểm lease, zombie luôn thấy mình hợp lệ.`,
     fixes:[["Kho kiểm token", `kho nhớ token lớn nhất, từ chối ghi có token nhỏ hơn; chủ lease mới ghi ngay một lần để chốt.`, `kho phải hỗ trợ; mọi tài nguyên được bảo vệ đều phải kiểm.`],
            ["STONITH", `tắt hẳn nút cũ: ngắt mạng, tắt máy ảo, cắt điện.`, `không chặn được gói đã gửi; hai nút có thể tắt lẫn nhau; phát hiện ra thì có khi đã muộn.`],
            ["Ghi có điều kiện", `kho chỉ nhận ghi nếu đối tượng chưa đổi từ lúc đọc (S3 conditional writes, Azure conditional headers, GCS preconditions).`, `chỉ đủ khi ghi một kho; nhiều kho thì vẫn cần token.`]],
     after: note("tip", `Fencing chặn được nút <b>vô tình</b> sai. Nút cố ý nói dối (gửi token giả) là lỗi Byzantine, nằm ngoài phạm vi chương này.`) }),
   src:[V9(324,"bản Việt ấn bản 2: Hình 9-5, tin của leaseholder cũ đến trễ",416),V9(324,"bản Việt ấn bản 2: Fencing off zombie, STONITH",417),["DDIA",180,"Ch.5 chú thích STONITH, cả hai nút bị tắt",{vi:233, viLabel:"Ch.6"}],V9(325,"Ch.8 tài nguyên phải tự kiểm token",418),V9(325,"bản Việt ấn bản 2: conditional writes",419),V9(326,"Ch.8 Byzantine Faults",420)] },

 { short:"Dịch vụ điều phối", tag:"5.5 Hệ thống", cls:"", title:"ZooKeeper, etcd: thuê ngoài việc đồng thuận",
   scene: sceneCoord,
   body:`<p>ZooKeeper (theo mẫu Chubby của Google), etcd và Consul giữ một lượng dữ liệu nhỏ nằm vừa bộ nhớ, nhân bản bằng thuật toán đồng thuận. Thứ chúng cung cấp:</p>
     <ul><li><b>Thao tác nguyên tử tuyến tính hoá</b> (compare-and-set): dựng khoá, bầu leader.</li>
       <li><b>Thứ tự toàn phần</b>: mỗi thao tác có zxid tăng dần, dùng làm fencing token.</li>
       <li><b>Phát hiện lỗi</b>: session có heartbeat; hết hạn thì các nút <b>tạm</b> (ephemeral) của session bị xoá.</li>
       <li><b>Thông báo thay đổi</b> (watch): biết ai vào, ai chết mà không phải hỏi liên tục.</li></ul>
     <p>Ứng dụng dùng chúng để chọn leader, gán phân vùng cho nút, và tìm dịch vụ. Tìm dịch vụ không thật sự cần đồng thuận (DNS cũng đủ), nhưng bầu leader thì cần.</p>`
     + thin(`Bài báo ZooKeeper và Chubby không có trên kệ. Phần này dựa vào Kleppmann; công thức khoá bằng nút tạm có số thứ tự ở bước sau lấy theo tài liệu công thức của ZooKeeper, không có trong sách.`),
   src:[V10(392,"Ch.9 Membership and Coordination Services",486),V10(393,"Ch.9 phát hiện lỗi, thông báo; Allocating work to nodes",487),V10(394,"Ch.9 3 hoặc 5 nút; Service discovery",488),["DSGO",147,"Ch.8 Raft sau etcd, Consul"],["DBI",227,"Ch.10 leader theo phân vùng"]] },

 { short:"Lỗi: dùng sai", tag:"5.5 Lỗi và cách sửa", cls:"fail", title:"Cả bầy cùng lao vào, nhét dữ liệu nóng",
   scene: sceneCoordFail,
   body: failBody({
     sym:`Mỗi lần khoá được nhả thì cụm điều phối tăng tải vọt lên; hoặc leader và khoá đổi chủ liên tục vì session hết hạn hàng loạt.`,
     cause:`Nếu mọi khách cùng theo dõi một nút, mỗi thay đổi đánh thức tất cả cùng lúc. Và cụm điều phối chỉ có vài nút, mỗi lần ghi phải qua đồng thuận; dùng nó để lưu trạng thái đổi hàng nghìn lần mỗi giây thì quá tải, heartbeat trễ, session hết hạn.`,
     fixes:[["Chỉ theo dõi người đứng trước", `mỗi khách tạo nút tạm có số thứ tự và chỉ theo dõi nút ngay trước mình; dùng thư viện như Apache Curator.`, `công thức phức tạp hơn; tự viết dễ sai.`],
            ["Chỉ giữ dữ liệu đổi chậm", `cụm điều phối giữ thông tin đổi theo phút hay giờ; trạng thái chạy để ở kho khác (ví dụ BookKeeper).`, `thêm một hệ thống phải vận hành.`],
            ["Bản sao chỉ đọc", `observer nhận log mà không bỏ phiếu, gánh các lần đọc như tìm dịch vụ.`, `đọc ở observer có thể cũ, không tuyến tính hoá.`]],
     after: thin(`Hiện tượng "cả bầy" (herd effect) và công thức theo dõi người đứng trước lấy theo tài liệu ZooKeeper, không có trong bốn cuốn sách. Số liệu ở biểu đồ là minh hoạ.`) }),
   src:[V10(393,"Ch.9 Apache Curator",488),V10(394,"Ch.9 không lưu trạng thái chạy; BookKeeper",488),V10(394,"bản Việt ấn bản 2: observer",489),["DSGO",147,"Ch.8 Raft trong etcd, Consul"]] },

 { short:"Tự kiểm tra", tag:"Ôn tập", cls:"", title:"Tự kiểm tra Chương 5",
   html: quizHTML,
   body:`<p>Chín câu chốt lại chương, mỗi câu gắn với một lỗi đã gặp. Chọn đáp án để xem giải thích và chỗ đọc trong sách.</p>`
     + lab(`Chạy một cụm etcd 3 nút bằng Docker. Dùng <code>etcdctl lock</code> từ hai cửa sổ để thấy cửa sổ thứ hai chờ; kill cửa sổ thứ nhất và đo sau bao lâu khoá chuyển. Rồi dùng <code>etcdctl elect</code> và tắt một nút etcd để thấy cụm vẫn bầu được khi còn đa số.`)
     + note("tip", `<b>Chương sau.</b> Chương 6 bàn về sao chép dữ liệu: leader và follower, độ trễ sao chép, failover, và các lỗi đọc dữ liệu cũ. Đa số và leader ở chương này là nền cho phần đó.`),
   src:[["DS",271,"§6.3 Mutual Exclusion"],["DS",282,"§6.5 Election Algorithms"],["DBI",226,"Ch.10 Leader Election"],V9(322,"Ch.8 Knowledge, Truth, and Lies",414),V10(392,"Ch.9 Coordination Services",486)] },
];
const LEARN = [["Loại trừ tương hỗ", 1], ["Bầu leader", 3], ["Đa số, split brain", 5], ["Lease, fencing", 7], ["Dịch vụ điều phối", 9]];
