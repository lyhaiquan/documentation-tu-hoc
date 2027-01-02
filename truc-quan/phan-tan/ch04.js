"use strict";
/* ch04.js: Chương 4, Phát hiện lỗi, thành viên và gossip.
   Mỗi đơn vị (4.1–4.5) có hai bước: bước khái niệm, rồi bước "Lỗi và cách sửa".
   Giao kèo cảnh giống ch03: mix3/seq3/graph3/grid3/chart3 từ pt-3d.js.
   Không đặt tên toàn cục trùng thuộc tính của window (top, name, status, parent, self, location…). */

/* =====================================================================
   4.1 Heartbeat và timeout: sơ đồ thời gian ping/heartbeat, rồi biểu đồ chọn timeout
   ===================================================================== */
const RTT = [40, 55, 48, 300, 52, 45, 610, 50, 47, 60, 44, 58];
const rttBars = (lim, keep) => { const b = {}; RTT.forEach((v, i) => b["r" + i] = [i + 1, v, v > lim ? "red" : keep || "base", v > lim ? "nghi nhầm" : "", 18]); return b; };
const sceneBeat = () => {
  const sq = V3("seq", {lanes:[["A", "giám sát"], ["B", "bị giám sát"]], T:10, X0:120, gap:110, Y0:96});
  const rt = V3("chart", {x:[0, 13], y:[0, 1000], xl:"lần thăm dò →", yl:"↑ thời gian khứ hồi (ms)", xt:[[1, "1"], [6, "6"], [12, "12"]], yt:[[0, "0"], [500, "500"], [1000, "1000"]]});
  return mix3({
    idleTitle:"Còn sống không?", tick: 3000,
    idle:"Chỉ có hai cách biết một tiến trình còn sống: <b>hỏi</b> nó (ping) hoặc <b>chờ</b> nó tự báo (heartbeat). Cả hai đều phải chọn chờ bao lâu.",
    acts:[
      {t:"Ping và ack", view: sq, beats:[
        {msg:[[0, 0.6, 1, 2, "ping", "accent"], [1, 2.4, 0, 3.8, "ack", "green", "", 1]], cap:`A hỏi B định kỳ. B trả lời <b>ack</b>: B còn sống, ít nhất là tới lúc gửi ack.`},
        {msg:[[0, 4.6, 1, 6, "ping", "accent", "lost"]], span:[[0, 4.6, 8.4, "chờ timeout", "amber"]], cap:`Lần này không có ack. A không biết vì sao: gói mất, B chết, B chậm, hay ack đang trên đường.`},
        {vl:[[8.4, "hết timeout", "red"]], ev:[[0, 8.4, "nghi B chết", "red"]], cap:`Hết thời gian chờ, A chỉ có thể <b>nghi</b> B đã chết. Timeout là cách chắc chắn duy nhất để phát hiện lỗi, và nó vẫn chỉ là đoán.`}]},
      {t:"Heartbeat", view: sq, lanes:[["A", "giám sát"], ["B", "tự báo"]], beats:[
        {msg:[[1, 0.6, 0, 2, "♥", "green"], [1, 3, 0, 4.4, "♥", "green", "", 1]], cap:`Ngược lại: B tự gửi <b>heartbeat</b> mỗi chu kỳ. Mỗi lần nhận, A đặt lại đồng hồ chờ.`},
        {span:[[0, 4.4, 9, "không có tin", "amber"]], ev:[[1, 5.4, "B chết", "red", 0, false]], cap:`B chết lúc 5,4. A không thấy gì cả, vì không có tin thì cũng không có gì để thấy.`},
        {vl:[[9, "quá hạn", "red"]], ev:[[0, 9, "B chết?", "red"]], cap:`Quá một khoảng không nghe thấy gì, A đánh dấu B nghi chết. Thời gian phát hiện = chu kỳ + timeout.`}]},
      {t:"Timeout thấp: nghi nhầm", view: rt, beats:[
        {bar:rttBars(2000), cap:`Thời gian khứ hồi đo được qua 12 lần (số minh hoạ). Phần lớn quanh 50 ms, nhưng có lúc vọt lên vì <b>xếp hàng</b> ở switch, CPU bận, máy ảo bị tạm ngưng.`},
        {bar:rttBars(120), hl:{t:[120, "timeout 120 ms", "red"]}, cap:`Đặt timeout 120 ms thì hai lần vọt lên bị coi là B chết, dù B vẫn sống: <b>dương tính giả</b>.`}]},
      {t:"Timeout cao: phát hiện chậm", view: rt, beats:[
        {bar:rttBars(2000, "green"), hl:{t:[900, "timeout 900 ms", "amber"]}, cap:`Đặt 900 ms thì không nghi nhầm lần nào. Nhưng khi B chết thật, A mất gần 1 giây mới biết, và người dùng chờ chừng ấy.`},
        {cap:`Mạng có độ trễ không giới hạn nên không có con số đúng. Kleppmann: nếu gói tin luôn tới trong d và nút luôn xử lý trong r thì 2d + r là đủ, nhưng hệ thống thật không có bảo đảm đó.`}]},
    ]});
};

const sceneBeatFail = () => {
  const sq = V3("seq", {lanes:[["A", "giám sát"], ["B", "đang chạy"], ["C", "dự phòng"]], T:10, X0:120, gap:80});
  const NODES = {n1:[70, 120, "N1", 30], n2:[200, 60, "N2", 30], n3:[330, 120, "N3", 30], n4:[200, 220, "N4", 30, "", false]};
  const cl = V3("graph", {nodes: NODES, edges:[["n1", "n2"], ["n2", "n3"], ["n1", "n4"], ["n3", "n4"]]});
  const pr = V3("graph", {nodes:{A:[60, 160, "A", 28], B:[400, 160, "B", 28], C:[230, 60, "C", 26], D:[230, 270, "D", 26, "", false]}, edges:[["A", "B"], ["A", "C"], ["A", "D"], ["C", "B"], ["D", "B"]],
    e0:{"A-B":{dash:true}}});
  const ad = V3("chart", {x:[0, 13], y:[0, 500], xl:"lần thăm dò →", yl:"↑ khứ hồi (ms)", xt:[[1, "1"], [6, "6"], [12, "12"]], yt:[[0, "0"], [250, "250"], [500, "500"]]});
  const AD = [50, 54, 47, 52, 49, 210, 230, 190, 250, 205, 220, 240];
  const adBars = n => { const b = {}; AD.slice(0, n).forEach((v, i) => b["a" + i] = [i + 1, v, "base", "", 18]); return b; };
  return mix3({
    idleTitle:"Khi đoán sai", tick: 3100,
    idle:"Timeout ngắn thì nghi nhầm nút còn sống. Nghi nhầm không vô hại: việc bị làm hai lần, và tải dồn sang nút khác có thể kéo cả cụm đổ theo.",
    acts:[
      {fail:true, t:"Lỗi 1 · nút sống bị thay", view: sq, beats:[
        {msg:[[0, 0.6, 1, 1.8, "ping", "accent"]], span:[[1, 1.8, 7, "GC dừng 5 s", "red"]], cap:`A ping B đúng lúc B bị GC dừng mọi thứ.`},
        {vl:[[4, "hết timeout", "red"]], msg:[[0, 4.4, 2, 5.8, "nhận việc", "accent"]], ev:[[2, 6.4, "gửi email", "accent", 0, false]],
         cap:`Hết timeout, A tuyên bố B chết và giao việc của B cho C. C gửi email cho khách.`},
        {msg:[[1, 7, 0, 8.4, "ack muộn", "amber"]], ev:[[1, 7.6, "gửi email", "red"]], tg:[[1, 8.8, "email gửi hai lần", "red", 1, -32]],
         cap:`B tỉnh dậy và làm nốt việc dở: gửi email lần nữa. B chưa từng chết, chỉ bị dừng một lúc.`}]},
      {fail:true, t:"Lỗi 2 · đổ dây chuyền", view: cl, n0:{n1:{t:"60%"}, n2:{t:"95%", tone:"amber"}, n3:{t:"60%"}, n4:{t:"60%"}}, beats:[
        {tg:[["n2", "quá tải, trả lời chậm", "amber", 0]], cap:`N2 quá tải nên trả lời chậm. Các nút khác thấy timeout và kết luận N2 chết.`},
        {n:{n2:{t:"✕", tone:"red", dash:true}, n1:{t:"90%", tone:"amber"}, n3:{t:"90%", tone:"amber"}}, pk:[["n2", "n1", "", "amber", 0], ["n2", "n3", "", "amber", 0]],
         cap:`Cụm tự cân bằng lại: dồn phần việc của N2 sang N1 và N3. Thêm cả lưu lượng chuyển dữ liệu.`},
        {n:{n1:{t:"✕", tone:"red", dash:true}, n3:{t:"✕", tone:"red", dash:true}, n4:{t:"100%", tone:"red"}}, tg:[["n4", "chỉ còn một nút", "red", 1, 50]],
         cap:`N1, N3 giờ cũng chậm và cũng bị tuyên bố chết. Lỗi <b>dây chuyền</b>: phát hiện lỗi tự động làm tình hình tệ hơn.`}]},
      {fix:true, t:"Cách 1 · hỏi gián tiếp", view: pr, beats:[
        {pk:[["A", "B", "", "accent", 0, .5]], tg:[["A", "không có ack", "amber", 1]], cap:`Đường A–B nghẽn nên A không nhận được ack. Một mình A không biết lỗi ở B hay ở đường mạng.`},
        {pk:[["A", "C", "", "accent", 0], ["A", "D", "", "accent", 0], ["C", "B", "", "accent", 1], ["D", "B", "", "accent", 1]],
         cap:`Trước khi kết luận, A nhờ C và D thử ping B giúp.`},
        {pk:[["B", "C", "", "green", 0], ["C", "A", "", "green", 1]], n:{B:{tone:"green"}}, tg:[["A", "B sống", "green", 2]],
         cap:`C nhận được ack và báo lại: B vẫn sống. Cái giá: thêm vài tin cho mỗi lần nghi, và chậm hơn một nhịp.`}]},
      {fix:true, t:"Cách 2 · timeout theo đo đạc", view: ad, beats:[
        {bar: adBars(5), hl:{t:[70, "timeout ≈ 70 ms", "green"]}, cap:`Đo khứ hồi liên tục và đặt timeout theo trung bình cộng vài lần độ dao động (jitter).`},
        {bar: adBars(12), hl:{t:[330, "timeout ≈ 330 ms", "green"]}, cap:`Mạng bận lên thì timeout tự nâng theo. Cái giá: vài lần đầu sau khi độ trễ vọt lên vẫn có thể nghi nhầm, và khi mạng tệ thì phát hiện chậm.`}]},
      {fix:true, t:"Cách 3 · chậm lại trước khi dồn tải", view: cl, n0:{n1:{t:"60%"}, n2:{t:"95%", tone:"amber"}, n3:{t:"60%"}, n4:{t:"60%"}}, beats:[
        {n:{n2:{t:"nghi", tone:"amber", hl:"amber"}}, tg:[["n2", "chỉ ngừng gửi việc mới", "amber", 0]],
         cap:`Nghi N2 thì chỉ ngừng gửi yêu cầu mới tới nó, chưa chuyển dữ liệu đi ngay.`},
        {n:{n2:{t:"70%", tone:"green", hl:null}}, cap:`N2 hết quá tải và quay lại. Việc cân bằng lại lớn để con người duyệt, như Kleppmann khuyên. Cái giá: khi nút chết thật thì hồi phục chậm hơn.`}]},
    ]});
};

/* =====================================================================
   4.2 Phi-accrual: cửa sổ khoảng cách heartbeat, rồi đường φ
   ===================================================================== */
const PHI1 = [[0.9, .08], [1, .3], [1.1, .8], [1.2, 1.64], [1.3, 2.87], [1.4, 4.5], [1.5, 6.54], [1.6, 9]];
const PHI3 = [[1, .3], [1.3, .8], [1.6, 1.64], [1.9, 2.87], [2.2, 4.5], [2.5, 6.54], [2.8, 9]];
const PHI05 = [[1, .3], [1.05, .8], [1.1, 1.64], [1.15, 2.87], [1.2, 4.5], [1.25, 6.54], [1.3, 9]];
const PHI2 = [[1, .3], [1.2, .8], [1.4, 1.64], [1.6, 2.87], [1.8, 4.5], [2, 6.54], [2.2, 9]];
const scenePhi = () => {
  const win = V3("chart", {x:[0, 9], y:[0, 1.6], xl:"8 heartbeat gần nhất →", yl:"↑ khoảng cách giữa hai lần (s)", xt:[[1, "1"], [8, "8"]], yt:[[0, "0"], [1, "1 s"]]});
  const ph = V3("chart", {x:[0.8, 3], y:[0, 10], xl:"thời gian từ heartbeat cuối (s) →", yl:"↑ φ (mức nghi ngờ)", xt:[[1, "1"], [2, "2"], [3, "3"]], yt:[[0, "0"], [4, "4"], [8, "8"]]});
  const GAP = [1, .95, 1.1, 1, .9, 1.05, 1, .95];
  const wb = (n, tone) => { const b = {}; GAP.slice(0, n).forEach((v, i) => b["g" + i] = [i + 1, v, tone || "base", "", 20]); return b; };
  return mix3({
    idleTitle:"Mức nghi ngờ thay vì có/không", tick: 3000,
    idle:"Phi-accrual không trả lời “chết” hay “sống”. Nó trả về một số <b>φ</b> nói A nên nghi ngờ tới đâu, dựa trên lịch sử heartbeat của chính B.",
    acts:[
      {t:"Ghi lịch sử", view: win, beats:[
        {bar: wb(4), cap:`A ghi <b>khoảng cách</b> giữa các heartbeat trong một cửa sổ trượt (minh hoạ: 8 lần gần nhất).`},
        {bar: wb(8), hl:{m:[1, "trung bình 1 s, lệch 0,1 s", "accent"]}, cap:`Từ cửa sổ, A ước lượng trung bình và độ lệch chuẩn, coi khoảng cách tuân theo phân phối chuẩn.`}]},
      {t:"φ tăng dần", view: ph, beats:[
        {ln:{a:[PHI1.slice(0, 4), "accent", "", false, true]}, cap:`Đã 1,2 s chưa có heartbeat. Xác suất một heartbeat còn tới muộn thế là 2%, nên φ = −log₁₀(0,02) ≈ <b>1,6</b>.`},
        {ln:{a:[PHI1, "accent", ""]}, hl:{t:[8, "ngưỡng 8", "red"]}, pt:{c:[1.56, 8, "vượt ngưỡng ở 1,56 s", "red", 24]},
         cap:`Càng chờ, φ càng lớn. φ = 8 nghĩa là khả năng nhầm cỡ một phần trăm triệu. Ngưỡng là quyết định của <b>ứng dụng</b>, không phải của bộ phát hiện.`}]},
      {t:"Mạng chập chờn: tự giãn ra", view: ph, ln0:{a:[PHI1, "muted", "mạng êm"]}, hl0:{t:[8, "ngưỡng 8", "red"]}, beats:[
        {ln:{b:[PHI3, "violet", "", false, true]}, pt:{c:[2.7, 8, "σ = 0,3 s: 2,7 s", "violet", 24]},
         cap:`Nếu heartbeat của B thường đến thất thường (σ = 0,3 s), φ tăng chậm hơn: A chỉ nghi sau 2,7 s. Cùng một ngưỡng, nhưng tự hợp với từng đường mạng.`},
        {cap:`Petrov tách bộ phát hiện thành ba phần: <b>theo dõi</b> (ghi heartbeat), <b>diễn giải</b> (tính φ), <b>hành động</b> (vượt ngưỡng thì làm gì). Cassandra và Akka dùng cách này.`}]},
    ]});
};

const scenePhiFail = () => {
  const ph = V3("chart", {x:[0.8, 3], y:[0, 10], xl:"thời gian từ heartbeat cuối (s) →", yl:"↑ φ", xt:[[1, "1"], [2, "2"], [3, "3"]], yt:[[0, "0"], [4, "4"], [8, "8"]]});
  const pr = V3("graph", {nodes:{A:[70, 160, "A", 28], B:[400, 160, "B", 28], C:[235, 60, "C", 26], D:[235, 270, "D", 26, "", false]}, edges:[["A", "B"], ["A", "C"], ["A", "D"], ["C", "B"], ["D", "B"]]});
  return mix3({
    idleTitle:"Chỉnh sai bộ phát hiện", tick: 3100,
    idle:"φ chỉ tốt bằng hai thứ: ngưỡng mà ứng dụng chọn, và lịch sử mà nó học được. Sai một trong hai là lại nghi nhầm.",
    acts:[
      {fail:true, t:"Lỗi 1 · ngưỡng quá thấp", view: ph, beats:[
        {ln:{a:[PHI1, "accent", "σ = 0,1 s"]}, hl:{t:[1, "ngưỡng 1", "red"]}, cap:`Muốn phát hiện thật nhanh, ai đó đặt ngưỡng φ = 1 (nhầm khoảng 1 lần trong 10).`},
        {vl:{h:[1.15, "heartbeat trễ 0,15 s", "amber"]}, pt:{c:[1.12, 1, "đã nghi", "red", -18]},
         cap:`Chỉ cần một heartbeat trễ 0,15 s, chuyện thường ngày trên mạng chung, B đã bị nghi. Với 100 nút, ngày nào cũng có nút bị loại oan.`}]},
      {fail:true, t:"Lỗi 2 · học lúc mạng quá êm", view: ph, hl0:{t:[8, "ngưỡng 8", "red"]}, beats:[
        {ln:{a:[PHI05, "accent", ""]}, cap:`Cụm chạy cả tuần trong mạng rất êm: σ học được chỉ 0,05 s. Đường φ dựng đứng.`},
        {vl:{h:[1.3, "mạng bận", "amber"]}, pt:{c:[1.3, 9, "mọi nút bị nghi", "red", 26]},
         cap:`Một đợt sao lưu làm mọi heartbeat chậm còn 1,3 s. φ vọt lên 9 với <b>tất cả</b> các nút cùng lúc, trước khi cửa sổ kịp học lại.`}]},
      {fix:true, t:"Cách 1 · ngưỡng theo cái giá", view: ph, beats:[
        {ln:{a:[PHI1, "accent", ""]}, hl:{t:[8, "ngưỡng 8", "green"]}, pt:{c:[1.56, 8, "nghi ở 1,56 s", "green", 24]},
         cap:`Chọn ngưỡng theo cái giá của việc nghi nhầm. Cassandra mặc định 8. Cái giá: nút chết thật được phát hiện chậm hơn (1,56 s thay vì 1,12 s).`}]},
      {fix:true, t:"Cách 2 · sàn cho độ lệch", view: ph, ln0:{a:[PHI05, "muted", "σ học được"]}, hl0:{t:[8, "ngưỡng 8", "red"]}, beats:[
        {ln:{b:[PHI2, "green", "σ ≥ 0,2 s", false, true]}, vl:{h:[1.3, "", "amber"]}, pt:{c:[1.3, 1.2, "1,3 s: φ ≈ 1,2", "green", -18]},
         cap:`Đặt mức sàn cho σ (Akka gọi là min-std-deviation): mạng có êm mấy thì đường φ cũng không dựng đứng. Cái giá: nút chết thật được phát hiện sau khoảng 2,1 s.`}]},
      {fix:true, t:"Cách 3 · hỏi nút khác", view: pr, beats:[
        {n:{B:{tone:"amber", sub:"φ = 9 từ A"}}, pk:[["A", "C", "", "accent", 0], ["A", "D", "", "accent", 0], ["C", "B", "", "accent", 1], ["D", "B", "", "accent", 1]],
         cap:`Vượt ngưỡng thì chưa loại ngay: nhờ nút khác kiểm tra (cách của SWIM, mục 4.3).`},
        {n:{B:{tone:"green", sub:"C thấy B sống"}}, pk:[["C", "A", "", "green", 0]], tg:[["A", "C báo B sống", "green", 1]],
         cap:`Một nút trả lời là đủ để A giữ B lại. Cái giá: thêm tin, và thêm thời gian trước khi loại một nút chết thật.`}]},
    ]});
};

/* =====================================================================
   4.3 SWIM: đồ thị thăm dò trực tiếp, gián tiếp, nghi ngờ và bác bỏ
   ===================================================================== */
const SW = {A:[60, 170, "A", 26], B:[180, 60, "B", 26], C:[400, 170, "C", 26], D:[300, 60, "D", 26], E:[230, 280, "E", 26, "", false]};
const sceneSwim = () => graph3({
  nodes: SW, edges:[],
  idleTitle:"SWIM: thăm dò ngẫu nhiên", seg: 700,
  idle:"Năm nút, ai cũng giám sát mọi người. Heartbeat tất cả với tất cả tốn N² tin. SWIM chỉ dùng <b>một</b> lần thăm dò mỗi nút mỗi chu kỳ.",
  acts:[
    {t:"Thăm dò trực tiếp", beats:[
      {pk:[["A", "D", "", "accent", 0], ["D", "A", "ack", "green", 1, .6]], cap:`Mỗi chu kỳ, A chọn <b>ngẫu nhiên</b> một nút (D) và ping. D trả lời ack. Tải mạng chỉ tăng tuyến tính theo số nút.`}]},
    {t:"Thăm dò gián tiếp", beats:[
      {pk:[["A", "C", "", "accent", 0, .55]], tg:[["A", "C không trả lời", "amber", 1]], cap:`Chu kỳ sau A chọn C. Không có ack.`},
      {pk:[["A", "B", "", "amber", 0], ["A", "E", "", "amber", 0]], tg:[["A", "ping-req C", "amber", 0]], cap:`A gửi <b>ping-req</b> cho k nút (ở đây B và E): "ping C giúp tôi".`},
      {pk:[["B", "C", "", "accent", 0], ["E", "C", "", "accent", 0]], cap:`B và E ping C qua đường của riêng chúng.`},
      {pk:[["C", "E", "", "green", 0], ["E", "A", "", "green", 1]], n:{C:{tone:"green"}}, tg:[["A", "C sống", "green", 2]], cap:`C trả lời E, E chuyển lại cho A. C sống, chỉ đường A–C có vấn đề.`}]},
    {t:"Nghi ngờ và bác bỏ", beats:[
      {n:{C:{tone:"amber", sub:"nghi ngờ, hoá thân 3"}}, pk:[["A", "D", "", "amber", 0], ["A", "B", "", "amber", 0]],
       cap:`Nếu cả hỏi gián tiếp cũng thất bại, A không tuyên bố C chết ngay mà đánh dấu <b>nghi ngờ</b> và lan tin đi.`},
      {pk:[["D", "C", "", "amber", 0]], n:{C:{tone:"accent", sub:"tăng lên hoá thân 4"}},
       cap:`Tin tới tai C. C còn sống nên <b>bác bỏ</b>: tăng số hoá thân (incarnation) của mình từ 3 lên 4.`},
      {pk:[["C", "D", "", "green", 0], ["C", "E", "", "green", 0], ["D", "A", "", "green", 1]], n:{C:{tone:"green", sub:"sống, hoá thân 4"}}, tg:[["A", "C sống @4", "green", 2]],
       cap:`"C sống, hoá thân 4" thắng mọi tin cũ về C. Chỉ khi hết thời gian nghi ngờ mà không ai bác bỏ, C mới bị coi là chết.`}]},
    {t:"Tin đi nhờ", beats:[
      {pk:[["B", "E", "", "accent", 0], ["E", "B", "", "green", 1]], tg:[["E", "tin đi kèm ping, ack", "dark", 1, 46]],
       cap:`SWIM không gửi tin thành viên riêng: tin đi <b>kèm</b> (piggyback) trên ping và ack sẵn có. Lan khắp cụm sau cỡ log N chu kỳ.`}]},
  ]});

const sceneSwimFail = () => {
  const sq = V3("seq", {lanes:[["A", "giám sát"], ["C", "bị thăm dò"], ["Cụm", "các nút khác"]], T:10, X0:120, gap:80});
  const tb = V3("grid", {rows:[["B", ""], ["C", ""], ["D", ""]], cols:["trạng thái", "hoá thân", "tin vừa tới"], X0:110, cw:84, size:13, c0:{"0,0":["sống"], "0,1":["2"], "1,0":["sống"], "1,1":["3"], "2,0":["sống"], "2,1":["5"]}});
  const pr = V3("graph", {nodes: SW, edges:[]});
  return mix3({
    idleTitle:"Thành viên dao động", tick: 3100,
    idle:"Hai lỗi của giao thức thành viên ngây thơ: loại nút vì <b>một</b> gói mất, và tin cũ ghi đè tin mới.",
    acts:[
      {fail:true, t:"Lỗi 1 · mất một gói là bị loại", view: sq, beats:[
        {msg:[[0, 0.6, 1, 2.2, "ping", "accent", "lost"]], vl:[[4.2, "hết timeout", "red"]], cap:`Một gói ping bị rơi. Không hỏi ai thêm, A tuyên bố C chết.`},
        {msg:[[0, 4, 2, 5.4, "C chết", "red"]], ev:[[2, 5.4, "xoá C", "red", 0, false]], cap:`A báo cả cụm. Mọi nút xoá C, chuyển dữ liệu của C đi nơi khác.`},
        {msg:[[1, 6.2, 2, 7.6, "tôi đây", "green"]], ev:[[2, 8.4, "thêm lại C", "amber"]], tg:[[2, 8.6, "vào ra liên tục", "red", 1, 32]],
         cap:`C vẫn sống, gửi tin tiếp và được thêm lại. Lặp lại vài lần mỗi giờ: dữ liệu bị chuyển qua chuyển lại.`}]},
      {fail:true, t:"Lỗi 2 · tin cũ đè tin mới", view: tb, beats:[
        {c:{"1,0":["chết", "red"], "1,2":["C chết"]}, cap:`Bảng thành viên của A. A nhận tin "C chết".`},
        {c:{"1,0":["sống", "green"], "1,2":["C sống"]}, cap:`Ngay sau đó tin "C sống" tới. A sửa lại.`},
        {c:{"1,0":["chết", "red"], "1,2":["C chết (cũ)", "red"]}, cap:`Rồi bản sao cũ của tin "C chết", đi đường vòng, tới muộn. Không có cách biết tin nào mới hơn, nên A lại xoá C.`}]},
      {fix:true, t:"Cách 1 · hỏi k nút trước", view: pr, beats:[
        {pk:[["A", "C", "", "accent", 0, .55], ["A", "B", "", "amber", 1], ["A", "E", "", "amber", 1]], cap:`Không có ack thì gửi ping-req qua k nút khác.`},
        {pk:[["B", "C", "", "accent", 0], ["C", "B", "", "green", 1]], n:{C:{tone:"green"}}, cap:`Chỉ cần một đường thông là C được giữ lại. Cái giá: thêm k lượt tin mỗi lần nghi, và chậm hơn một chút.`}]},
      {fix:true, t:"Cách 2 · thời gian nghi ngờ", view: sq, beats:[
        {msg:[[0, 0.6, 1, 2.2, "ping", "accent", "lost"]], span:[[2, 3, 8, "C đang bị nghi ngờ", "amber"]], ev:[[2, 3, "nghi C", "amber", 0, false]],
         cap:`Thay vì xoá ngay, cụm đánh dấu C <b>nghi ngờ</b> trong một khoảng thời gian.`},
        {msg:[[1, 4.4, 2, 6, "bác bỏ", "green"]], ev:[[2, 6, "C sống", "green", 1, false]],
         cap:`C nghe được, bác bỏ trong thời hạn, nên không bị xoá. Cái giá: nút chết thật bị loại muộn hơn đúng bằng khoảng nghi ngờ.`}]},
      {fix:true, t:"Cách 3 · số hoá thân", view: tb, beats:[
        {c:{"1,0":["nghi", "amber"], "1,2":["nghi @3"]}, cap:`Mọi tin về C mang <b>số hoá thân</b> của C. Chỉ C được tăng số đó.`},
        {c:{"1,0":["sống", "green"], "1,1":["4", "green"], "1,2":["sống @4", "green"]}, cap:`C bác bỏ bằng hoá thân 4. Số lớn hơn luôn thắng.`},
        {c:{"1,2":["nghi @3: bỏ", "amber"]}, cap:`Tin cũ "nghi C @3" tới muộn thì bị bỏ, vì 3 &lt; 4. Cái giá: mỗi tin mang thêm một số; cần luật khi hai tin cùng số (chết thắng nghi, nghi thắng sống).`}]},
    ]});
};

/* =====================================================================
   4.4 Gossip: đồ thị lây lan theo vòng, biểu đồ đường chữ S, bảng bộ đếm heartbeat
   ===================================================================== */
const GN = {a:[60, 100, "a", 22], b:[180, 50, "b", 22], c:[300, 60, "c", 22], d:[420, 110, "d", 22], e:[430, 240, "e", 22, "", false], f:[310, 290, "f", 22, "", false], g:[180, 280, "g", 22, "", false], h:[60, 220, "h", 22, "", false]};
const SCURVE = [[0, .1], [2, .4], [4, 1.6], [6, 6.1], [7, 11.4], [8, 21.5], [9, 38.4], [10, 62.1], [11, 85.6], [12, 97.9], [13, 100]];
const sceneGossip = () => {
  const gr = V3("graph", {nodes: GN, edges:[]});
  const sc = V3("chart", {x:[0, 14], y:[0, 100], xl:"vòng →", yl:"↑ số nút đã biết (%)", xt:[[5, "5"], [10, "10"]], yt:[[0, "0"], [50, "50"], [100, "100"]]});
  const tb = V3("grid", {rows:["P1", "P2", "P3"], cols:["đếm P1", "đếm P2", "đếm P3"], X0:110, cw:66, c0:{"0,0":["9"], "0,1":["5"], "0,2":["7"], "1,0":["8"], "1,1":["6"], "1,2":["7"], "2,0":["8"], "2,1":["5"], "2,2":["8"]}});
  const K = id => ({[id]:{tone:"accent"}});
  return mix3({
    idleTitle:"Lan tin như lan bệnh", tick: 3000,
    idle:"Không cần ai biết cả cụm. Mỗi vòng, nút đã có tin kể cho vài nút <b>ngẫu nhiên</b>. Tin lan như dịch bệnh, và tới hết cụm sau cỡ log N vòng.",
    acts:[
      {t:"Vòng 1", view: gr, n0:{a:{tone:"accent", sub:"có tin"}}, beats:[
        {pk:[["a", "c", "", "accent", 0], ["a", "g", "", "accent", 0]], n:{...K("c"), ...K("g")}, cap:`Nút <b>a</b> có tin mới (đang lây). Mỗi vòng nó kể cho f = 2 nút ngẫu nhiên. Số 2 là <b>fanout</b>.`}]},
      {t:"Vòng 2", view: gr, n0:{a:{tone:"accent"}, c:{tone:"accent"}, g:{tone:"accent"}}, beats:[
        {pk:[["a", "h", "", "accent", 0], ["c", "d", "", "accent", 0], ["g", "b", "", "accent", 0], ["g", "f", "", "accent", 0], ["c", "a", "", "red", 0], ["a", "g", "", "red", 0]],
         n:{...K("h"), ...K("d"), ...K("b"), ...K("f")}, tg:[["a", "2 tin thừa", "red", 1, -44]],
         cap:`Ba nút có tin, mỗi nút kể tiếp cho 2 nút. Hai tin rơi vào nút đã biết (đỏ): đó là <b>độ dư thừa</b>, cái giá của việc không cần điều phối.`}]},
      {t:"Vòng 3", view: gr, n0:{a:{tone:"accent"}, b:{tone:"accent"}, c:{tone:"accent"}, d:{tone:"accent"}, f:{tone:"accent"}, g:{tone:"accent"}, h:{tone:"accent"}}, beats:[
        {pk:[["d", "e", "", "accent", 0]], n:{e:{tone:"green"}}, tg:[["e", "đủ 8 nút sau 3 vòng", "green", 1, 46]],
         cap:`Vòng 3, nút cuối cùng nhận tin. 8 nút, 3 vòng = log₂ 8. Tăng gấp đôi số nút chỉ tốn thêm khoảng một vòng.`}]},
      {t:"Đường chữ S", view: sc, beats:[
        {ln:{s:[SCURVE.slice(0, 6), "accent", "", false, true]}, cap:`Với 1000 nút (mô phỏng gần đúng, mỗi vòng mỗi nút trao đổi với một nút): lúc đầu tin lan chậm vì ít người biết.`},
        {ln:{s:[SCURVE, "accent", "100% ở vòng 13"]}, cap:`Giữa chừng tin lan bùng nổ, cuối cùng chậm lại vì hầu hết các nút được chọn đã biết rồi. Cỡ <b>log N</b> vòng.`}]},
      {t:"Gossip để phát hiện lỗi", view: tb, beats:[
        {c:{"0,0":["10"]}, rn:{0:["tự tăng"]}, cap:`Mỗi nút giữ <b>bộ đếm heartbeat</b> của mọi nút và tự tăng ô của mình (van Renesse 1998, theo Petrov).`},
        {pk:[[0, 0, 1, 0, "", "accent", 0]], cp:2, c:{"1,0":["10"], "1,1":["7"]}, rn:{0:[""], 1:["lấy max"]}, cap:`Nút gossip cả bảng cho nhau, mỗi bên lấy giá trị lớn nhất từng ô.`},
        {c:{"2,2":["9"], "0,1":["5", "!red"], "1,1":["7", "!red"], "2,1":["5", "!red"]}, rn:{1:[""]}, cap:`Ô của P2 không tăng ở mọi bảng một thời gian dài: P2 bị coi là chết. Quyết định dựa trên tin của <b>nhiều</b> nút, không phải một đường mạng.`}]},
    ]});
};

const sceneGossipFail = () => {
  const ch = V3("chart", {x:[0, 6], y:[0, 22], xl:"k (mất hứng thú với xác suất 1/k) →", yl:"↑ nút không bao giờ nghe tin (%)", xt:[[1, "1"], [2, "2"], [3, "3"], [4, "4"], [5, "5"]], yt:[[0, "0"], [10, "10"], [20, "20"]]});
  const S = [[1, 20.3], [2, 5.95], [3, 1.98], [4, .7], [5, .25]];
  const sq = V3("seq", {lanes:[["A", ""], ["B", "chưa biết xoá"], ["C", ""]], T:10, X0:120, gap:80});
  const gr = V3("graph", {nodes: GN, edges:[]});
  return mix3({
    idleTitle:"Lan không hết, xoá không xong", tick: 3100,
    idle:"Gossip kiểu <b>tin đồn</b> dừng khi nút thấy ai cũng đã biết. Nhanh, nhưng để sót nút. Và gossip giỏi lan dữ liệu nhưng rất dở trong việc lan một lần <b>xoá</b>.",
    acts:[
      {fail:true, t:"Lỗi 1 · có nút không bao giờ biết", view: ch, beats:[
        {bar:{k1:[1, 20.3, "red", "20%", 30]}, cap:`Kể cho một nút đã biết thì mất hứng thú với xác suất 1/k. Với k = 1, khoảng <b>20%</b> số nút không bao giờ nghe tin.`},
        {bar:{k2:[2, 5.95, "amber", "6%", 30], k3:[3, 1.98, "amber", "2%", 30], k4:[4, .7, "amber", "", 30], k5:[5, .25, "amber", "", 30]},
         cap:`Tanenbaum: tỉ lệ sót s thoả s = e<sup>−(k+1)(1−s)</sup>. Tăng k giảm sót nhưng không bao giờ về 0 (k = 4 vẫn sót gần 0,7%).`}]},
      {fail:true, t:"Lỗi 2 · dữ liệu xoá sống lại", view: sq, ev0:[[0, 0.4, "x có", "accent"], [1, 0.4, "x có", "accent"], [2, 0.4, "x có", "accent"]], beats:[
        {ev:[[0, 2, "xoá x", "amber"]], msg:[[0, 2.4, 2, 4, "", "amber"]], cap:`A xoá x và lan tin cho C. B chưa nhận được.`},
        {ev:[[2, 4, "không có x", "amber", 1, false]], msg:[[1, 5.2, 2, 6.6, "x", "accent"]], cap:`Vòng sau B gossip với C. B có x, C không có x.`},
        {ev:[[2, 6.6, "x có lại", "red", 0, false]], msg:[[2, 7.4, 0, 9, "x", "red"]], tg:[[0, 9, "x sống lại", "red", 1, -32]],
         cap:`Không có dấu vết của lần xoá, C tưởng mình <b>thiếu</b> x và chép lại. Rồi C lan x về A. Lần xoá biến mất.`}]},
      {fix:true, t:"Cách 1 · thêm anti-entropy", view: gr, n0:{a:{tone:"accent"}, b:{tone:"accent"}, c:{tone:"accent"}, d:{tone:"accent"}, e:{tone:"red", sub:"bị sót"}, f:{tone:"accent"}, g:{tone:"accent"}, h:{tone:"accent"}}, beats:[
        {pk:[["e", "f", "", "accent", 0], ["f", "e", "", "green", 1]], n:{e:{tone:"green", sub:"đã đủ"}},
         cap:`Định kỳ mỗi nút chọn ngẫu nhiên một nút và <b>đồng bộ cả hai chiều</b> (push-pull anti-entropy). Nút bị sót sớm muộn cũng kéo được tin về. Cái giá: tốn băng thông so sánh dữ liệu (Chương 8 dùng Merkle tree để giảm).`}]},
      {fix:true, t:"Cách 2 · giấy chứng tử", view: sq, ev0:[[0, 0.4, "x có", "accent"], [1, 0.4, "x có", "accent"], [2, 0.4, "x có", "accent"]], beats:[
        {ev:[[0, 2, "x: đã xoá @7", "amber"]], msg:[[0, 2.4, 2, 4, "", "amber"]], cap:`Xoá không phải bỏ đi mà là ghi một bản ghi đặc biệt: <b>giấy chứng tử</b> (death certificate), có timestamp.`},
        {ev:[[2, 4, "x: đã xoá @7", "amber", 1, false]], msg:[[1, 5.2, 2, 6.6, "x @3", "accent"]], cap:`B gửi bản x cũ (timestamp 3) cho C.`},
        {ev:[[2, 6.6, "7 > 3: giữ xoá", "green", 0, false]], msg:[[2, 7.4, 1, 9, "xoá @7", "green"]],
         cap:`Lần xoá mới hơn nên thắng, và C lan giấy chứng tử sang B. Cái giá: phải giữ giấy chứng tử, nhưng giữ mãi thì tốn chỗ.`}]},
      {fix:true, t:"Cách 3 · chứng tử ngủ đông", view: sq, lanes:[["A", "giữ chứng tử"], ["B", "giữ bản ngủ đông"], ["C", "vừa hồi phục"]], beats:[
        {span:[[0, 0.6, 5, "giữ một thời gian", "amber"]], ev:[[0, 5, "dọn", "green"]], cap:`Thường giấy chứng tử bị dọn sau một thời gian, khi coi như ai cũng đã biết.`},
        {msg:[[2, 6, 1, 7.6, "x @3", "accent"]], ev:[[1, 7.6, "thức dậy", "violet", 0, false]], cap:`Nhưng vài nút giữ lại bản <b>ngủ đông</b> (dormant). C vừa hồi phục sau thời gian dài tắt máy, mang theo bản x cũ...`},
        {msg:[[1, 8.2, 2, 9.6, "xoá", "green"]], cap:`...nút giữ bản ngủ đông đánh thức nó và lan lại lần xoá. Cái giá: vẫn có khoảng hở nếu không nút nào giữ bản ngủ đông đủ lâu.`}]},
    ]});
};

/* =====================================================================
   4.5 Thành viên và tìm dịch vụ: Serf (đồ thị tham gia, bảng trạng thái)
   ===================================================================== */
const MB = {s1:[90, 90, "s1", 28], s2:[250, 60, "s2", 28], s3:[400, 110, "s3", 28], s4:[330, 260, "s4", 28, "", false], s5:[150, 250, "s5", 28, "", false]};
const sceneMember = () => {
  const gr = V3("graph", {nodes: MB, edges:[["s1", "s2"], ["s2", "s3"], ["s1", "s5"]], e0:{"s1-s2":{dash:true}, "s2-s3":{dash:true}, "s1-s5":{dash:true}}});
  const reg = V3("graph", {nodes:{web:[70, 170, "web", 28], zk:[250, 70, "registry", 34, "cụm riêng"], db1:[420, 120, "db1", 26], db2:[420, 240, "db2", 26, "", false]}, edges:[["web", "zk"], ["db1", "zk"], ["db2", "zk"]], directed: true});
  const tb = V3("grid", {rows:["s1", "s2", "s3", "s4"], cols:["trạng thái", "rpc_addr"], X0:110, cw:100, size:13, c0:{"0,0":["Alive"], "0,1":[":8401"], "1,0":["Alive"], "1,1":[":8402"], "2,0":["Alive"], "2,1":[":8403"], "3,0":["Alive"], "3,1":[":8404"]}});
  return mix3({
    idleTitle:"Ai đang ở trong cụm?", tick: 3000,
    idle:"Tìm dịch vụ (service discovery) là giữ một danh sách luôn mới: dịch vụ nào, ở địa chỉ nào, có khoẻ không. Câu hỏi là danh sách đó nằm ở đâu.",
    acts:[
      {t:"Registry riêng", view: reg, beats:[
        {pk:[["db1", "zk", "", "accent", 0], ["db2", "zk", "", "accent", 0]], tg:[["db1", "đăng ký", "accent", 1]], cap:`Cách cũ: chạy một cụm <b>registry</b> riêng (ZooKeeper, Consul, etcd). Dịch vụ đăng ký vào đó.`},
        {pk:[["web", "zk", "", "accent", 0], ["zk", "web", "", "green", 1]], tg:[["web", "db ở đâu?", "accent", 0], ["zk", "phải vận hành thêm một cụm", "amber", 2]],
         cap:`Bên gọi hỏi registry rồi gọi thẳng. Người dùng phải học và vận hành thêm một cụm.`}]},
      {t:"Nhúng vào dịch vụ: tham gia", view: gr, n0:{s1:{tone:"accent"}, s2:{tone:"accent"}, s3:{tone:"accent"}}, beats:[
        {n:{s4:{tone:"amber", sub:"nút mới"}}, pk:[["s4", "s2", "", "amber", 0]], tg:[["s4", "join qua s2", "amber", 1]],
         cap:`Jeffery nhúng <b>Serf</b> vào chính dịch vụ: mỗi máy chủ là một nút Serf. Nút mới chỉ cần biết địa chỉ của <b>một</b> nút cũ (StartJoinAddrs).`},
        {pk:[["s2", "s1", "", "accent", 0], ["s2", "s3", "", "accent", 0], ["s1", "s5", "", "accent", 1]], n:{s4:{tone:"accent", sub:""}, s5:{tone:"accent"}},
         cap:`Gossip lo phần còn lại: s4 biết cả cụm, cả cụm biết s4. Không có máy chủ trung tâm.`}]},
      {t:"Bảng thành viên và sự kiện", view: tb, beats:[
        {rn:{3:["tag"]}, cap:`Mỗi nút chia sẻ <b>tag</b> (ví dụ địa chỉ RPC) để nút khác biết gọi tới đâu.`},
        {c:{"2,0":["Leaving", "amber"]}, rn:{2:["Leave()"], 3:[""]}, cap:`s3 gọi Leave() trước khi tắt: trạng thái <b>Leaving</b> rồi <b>Left</b>. Các nút nhận sự kiện rời và ngừng nhân bản sang s3.`},
        {c:{"2,0":["Left", "!soft"], "3,0":["Failed", "red"]}, rn:{2:["có báo"], 3:["đột ngột", "red"]},
         cap:`s4 chết không báo: phát hiện lỗi đánh dấu <b>Failed</b>. Bộ xử lý của dịch vụ nhận Join/Leave và tự cập nhật (ví dụ thêm, bớt bản sao).`}]},
    ]});
};

const sceneMemberFail = () => {
  const gr = V3("graph", {nodes: MB, edges:[["s1", "s2"], ["s2", "s3"], ["s1", "s5"], ["s3", "s4"], ["s4", "s5"]]});
  const tb = V3("grid", {rows:["nhìn từ s1", "nhìn từ s3"], cols:["s1", "s2", "s3", "s4", "s5"], X0:120, cw:58, size:13,
    c0:{"0,0":["✓"], "0,1":["✓"], "0,2":["✓"], "0,3":["✓"], "0,4":["✓"], "1,0":["✓"], "1,1":["✓"], "1,2":["✓"], "1,3":["✓"], "1,4":["✓"]}});
  const sq = V3("seq", {lanes:[["Khách", ""], ["s3", "sắp tắt"], ["s1", ""]], T:10, X0:120, gap:80});
  return mix3({
    idleTitle:"Danh sách thành viên sai", tick: 3100,
    idle:"Danh sách thành viên đi bằng gossip nên chỉ <b>nhất quán sau cùng</b>. Ba chuyện hay xảy ra: không vào được cụm, hai nửa cụm thấy hai danh sách, và nút tắt không báo.",
    acts:[
      {fail:true, t:"Lỗi 1 · chỉ biết một nút mồi", view: gr, n0:{s2:{tone:"red", t:"✕", dash:true}}, beats:[
        {n:{s4:{tone:"amber", sub:"chỉ biết s2"}}, pk:[["s4", "s2", "join", "amber", 0, .55]], tg:[["s4", "không vào được cụm", "red", 1, 50]],
         cap:`Nút mới chỉ được cấu hình một địa chỉ mồi là s2, mà s2 vừa chết. Nó không vào được cụm, dù bốn nút kia đều sống.`}]},
      {fail:true, t:"Lỗi 2 · mạng chia đôi", view: gr, e0:{"s2-s3":{cut:true}, "s4-s5":{cut:true}}, beats:[
        {n:{s1:{tone:"accent"}, s2:{tone:"accent"}, s5:{tone:"accent"}, s3:{tone:"violet"}, s4:{tone:"violet"}},
         cap:`Mạng chia cụm làm hai nhóm. Mỗi nhóm vẫn gossip trong nội bộ.`}]},
      {fail:true, t:"Lỗi 2 · hai danh sách", view: tb, beats:[
        {c:{"0,2":["✕", "red"], "0,3":["✕", "red"], "1,0":["✕", "red"], "1,1":["✕", "red"], "1,4":["✕", "red"]},
         cap:`Mỗi nhóm đánh dấu nhóm kia là chết. Nếu dùng danh sách này để chọn leader hay chia phân vùng, cả hai nhóm cùng tự nhận việc: <b>split brain</b>.`}]},
      {fail:true, t:"Lỗi 3 · tắt không báo", view: sq, beats:[
        {ev:[[1, 1, "kill -9", "red"]], msg:[[0, 2, 1, 3.4, "gọi", "red", "lost"]], cap:`Triển khai bản mới bằng cách giết tiến trình. Cụm chưa biết s3 đã đi.`},
        {span:[[2, 1, 7, "chờ phát hiện lỗi", "amber"]], msg:[[0, 4.4, 1, 5.8, "gọi", "red", "lost"]], cap:`Cho tới khi bộ phát hiện lỗi kịp đánh dấu Failed, khách vẫn được chỉ tới s3 và lỗi liên tục.`}]},
      {fix:true, t:"Cách 1 · ít nhất ba nút mồi", view: gr, n0:{s2:{tone:"red", t:"✕", dash:true}}, beats:[
        {n:{s4:{tone:"amber", sub:"mồi: s1, s2, s3"}}, pk:[["s4", "s2", "", "amber", 0, .55], ["s4", "s3", "join", "green", 1]],
         cap:`Jeffery khuyên cấu hình <b>ít nhất ba</b> địa chỉ mồi để chịu được một hai nút chết hay mạng gián đoạn. Cái giá: phải giữ danh sách mồi đúng khi cụm đổi.`},
        {n:{s4:{tone:"accent", sub:""}}, pk:[["s3", "s1", "", "accent", 0]], cap:`s3 nhận s4 và gossip lo phần còn lại.`}]},
      {fix:true, t:"Cách 2 · rời có báo", view: sq, beats:[
        {msg:[[1, 1, 2, 2.4, "Leave", "green"]], ev:[[2, 2.4, "s3: Left", "green", 0, false]], cap:`Trước khi tắt, gọi Leave(): cụm biết ngay s3 rời đi có chủ ý.`},
        {msg:[[0, 3.6, 2, 5, "gọi s1", "accent"]], ev:[[1, 6, "tắt", "amber"]], cap:`Khách được chuyển sang nút khác trước khi s3 tắt. Cái giá: phải sửa quy trình triển khai; nút chết đột ngột vẫn phải chờ phát hiện lỗi.`}]},
      {fix:true, t:"Cách 3 · đồng thuận cho việc cần một sự thật", view: gr, e0:{"s2-s3":{cut:true}, "s4-s5":{cut:true}}, beats:[
        {n:{s1:{tone:"green"}, s2:{tone:"green"}, s5:{tone:"green"}, s3:{tone:"soft", sub:"thiểu số: dừng"}, s4:{tone:"soft"}}, tg:[["s2", "đa số 3/5: được quyết", "green", 1]],
         cap:`Gossip để <b>biết</b> ai có mặt; còn việc cần đúng một câu trả lời (ai là leader, ai giữ phân vùng) thì qua đồng thuận: chỉ phía đa số được quyết. Cái giá: phía thiểu số ngừng phục vụ (Chương 11, 12).`}]},
    ]});
};

/* =====================================================================
   Câu hỏi ôn tập
   ===================================================================== */
function quizHTML(el){
  const Q = [
    ["A ping B và không nhận được ack trước timeout. A biết chắc điều gì?", ["B đã chết", "Không biết chắc: gói có thể mất, B có thể chậm hoặc bị dừng", "Đường mạng A–B đã đứt"], 1, "Timeout chỉ cho phép nghi ngờ (DDIA ch.8, Detecting Faults; DBI ch.9)."],
    ["Giảm timeout từ 900 ms xuống 120 ms thì đổi được gì, mất gì?", ["Phát hiện nhanh hơn, nhưng nghi nhầm nhiều hơn", "Ít nghi nhầm hơn", "Không đổi gì"], 0, "Đánh đổi giữa phát hiện nhanh và chính xác; Petrov: không thể vừa chính xác vừa hiệu quả tuyệt đối (DBI ch.9)."],
    ["Vì sao tự động chuyển tải khỏi nút bị nghi có thể làm cả cụm đổ?", ["Vì nút bị nghi thường thật sự đã chết", "Vì tải dồn sang nút khác làm chúng chậm và cũng bị nghi, thành dây chuyền", "Vì gossip quá chậm"], 1, "DDIA ch.6 (Rebalancing) và ch.8 (Timeouts) mô tả lỗi dây chuyền này."],
    ["φ = 8 nghĩa là gì?", ["B đã chết 8 giây", "Xác suất heartbeat còn tới muộn hơn thế cỡ 10⁻⁸", "8 heartbeat bị mất"], 1, "φ = −log₁₀ của xác suất (DBI ch.9, Phi-Accrual)."],
    ["Trong SWIM, A không nhận được ack từ C. Bước tiếp theo?", ["Tuyên bố C chết", "Gửi ping-req cho k nút khác để chúng ping C", "Gửi heartbeat cho mọi nút"], 1, "Thăm dò gián tiếp tách lỗi đường mạng khỏi lỗi nút (DBI ch.9, Outsourced Heartbeats; DS §8.2.4)."],
    ["C bị nghi ở hoá thân 3. C bác bỏ thế nào?", ["Gửi lại tin cũ", "Tăng hoá thân lên 4 và lan tin 'C sống @4'", "Khởi động lại"], 1, "Số hoá thân lớn hơn thắng tin cũ (bài báo SWIM; xem ghi chú nguồn)."],
    ["Gossip với fanout cố định tới hết N nút sau khoảng bao nhiêu vòng?", ["N vòng", "log N vòng", "1 vòng"], 1, "DS §4.5.2; DBI ch.12."],
    ["Vì sao chỉ xoá dữ liệu cục bộ thì gossip làm dữ liệu sống lại?", ["Vì nút khác tưởng nút đã xoá bị thiếu dữ liệu và chép lại", "Vì xoá không được đồng bộ ra đĩa", "Vì gossip không gửi được tin xoá"], 0, "Cần giấy chứng tử (DS §4.5.2, Removing Data)."],
    ["Một nút Serf mới chỉ có một địa chỉ mồi, và nút đó chết. Cách phòng?", ["Tăng timeout", "Cấu hình ít nhất ba địa chỉ mồi", "Tắt gossip"], 1, "DSGO ch.7, StartJoinAddrs."],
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
   Nội dung các bước. Nguồn: DBI = Petrov (Ch.9 Failure Detection, Ch.12 Gossip), DS = Tanenbaum & van Steen 2e,
   DDIA = Kleppmann ấn bản 1 (bản Việt ấn bản 2: Ch.6 → Ch.7, Ch.8 → Ch.9), DSGO = Jeffery Ch.7. Trang là trang PDF.
   ===================================================================== */
const lab = html => note("lab", `<b>Thực hành.</b> ${html}`);
const failBody = ({sym, cause, fixes, after = ""}) =>
  note("fail", `<b>Biểu hiện.</b> ${sym}`) +
  `<h4 class="sec">Nguyên nhân</h4><p>${cause}</p>` +
  `<h4 class="sec">Cách khắc phục</h4><ol class="fixes">${fixes.map(([nm, how, cost], i) => `<li><b>Cách ${i + 1} · ${nm}.</b> ${how}${cost ? `<span class="cost">Cái giá: ${cost}</span>` : ""}</li>`).join("")}</ol>` + after;
const thin = html => note("deep", `<b>Nguồn mỏng.</b> ${html}`);

const STEPS = [
 { short:"Heartbeat, timeout", tag:"4.1 Khái niệm", cls:"", title:"Ping, heartbeat và chọn timeout",
   scene: sceneBeat,
   body:`<p>Phát hiện lỗi là nền của mọi cơ chế chịu lỗi: muốn thay một nút hỏng thì trước hết phải biết nó hỏng. Chỉ có hai cách:</p>
     <ul><li><b>Ping</b>: hỏi "còn sống không?" và chờ trả lời.</li>
       <li><b>Heartbeat</b>: nút tự báo định kỳ; quá hạn không nghe thấy thì nghi.</li></ul>
     <p>Cả hai đều dựa vào <b>timeout</b>, và trong mạng bất đồng bộ không có timeout nào đúng hoàn toàn. Petrov đặt ba tiêu chí cho bộ phát hiện lỗi:</p>
     <ul><li><b>Đầy đủ</b> (completeness): nút chết thì sớm muộn mọi nút sống đều biết.</li>
       <li><b>Hiệu quả</b> (efficiency): biết nhanh.</li>
       <li><b>Chính xác</b> (accuracy): không nghi nhầm nút sống.</li></ul>
     <p>Chandra và Toueg chứng minh không thể vừa chính xác vừa hiệu quả tuyệt đối, nên mọi bộ phát hiện đều là một cách đánh đổi.</p>`
     + note("insight", `<b>Nhanh khi biết chắc.</b> Có lúc ta biết ngay: máy còn sống nhưng không ai nghe cổng thì hệ điều hành trả RST; tiến trình chết thì script trên máy báo luôn. Nhưng không thể trông vào đó, vì phần lớn thời gian ta chẳng nhận được gì.`),
   src:[["DBI",216,"Ch.9 Failure Detection"],["DBI",217,"Ch.9 Heartbeats and Pings"],["DDIA",302,"Ch.8 Detecting Faults",{vi:391, viLabel:"Ch.9"}],["DDIA",303,"Ch.8 Timeouts and Unbounded Delays",{vi:392, viLabel:"Ch.9"}],["DDIA",304,"Ch.8 Network congestion and queueing",{vi:393, viLabel:"Ch.9"}],["DS",354,"§8.2.4 Failure Detection"]] },

 { short:"Lỗi: nghi nhầm", tag:"4.1 Lỗi và cách sửa", cls:"fail", title:"Nghi nhầm nút sống, đổ dây chuyền",
   scene: sceneBeatFail,
   body: failBody({
     sym:`Một việc được làm hai lần (email gửi đôi, đơn hàng xử lý đôi); hoặc một nút chậm kéo theo cả cụm bị đánh dấu chết lần lượt.`,
     cause:`Timeout ngắn coi một lần chậm tạm thời (GC, xếp hàng ở switch, máy ảo bị tạm ngưng) là chết. Nút bị thay vẫn đang chạy và làm nốt việc của nó. Nếu cụm tự chuyển tải đi ngay, nút khác thêm tải, cũng chậm, cũng bị nghi.`,
     fixes:[["Hỏi gián tiếp", `trước khi kết luận, nhờ vài nút khác ping thử; chỉ cần một nút thấy là giữ lại.`, `thêm tin mỗi lần nghi và chậm hơn một nhịp.`],
            ["Timeout theo đo đạc", `đo khứ hồi và độ dao động liên tục, tự nâng hạ timeout theo đó.`, `vài lần đầu sau khi độ trễ vọt lên vẫn nghi nhầm; khi mạng tệ thì phát hiện chậm.`],
            ["Chậm lại trước khi dồn tải", `bị nghi thì chỉ ngừng gửi việc mới; việc chuyển dữ liệu lớn để con người hoặc một bước xác nhận duyệt.`, `nút chết thật được thay chậm hơn.`]],
     after: note("tip", `Làm sao để nút cũ không làm nốt việc của nó sau khi đã bị thay? Đó là fencing token ở Chương 3 (mục 3.2).`) }),
   src:[["DDIA",303,"Ch.8 Timeouts and Unbounded Delays (làm hai lần, dây chuyền)",{vi:392, viLabel:"Ch.9"}],["DDIA",306,"Ch.8 tự chỉnh timeout theo jitter",{vi:395, viLabel:"Ch.9"}],["DDIA",236,"Ch.6 Rebalancing: tự động kèm phát hiện lỗi",{vi:298, viLabel:"Ch.7"}],["DBI",218,"Ch.9 Hình 9-1, 9-2 (ack trễ bị nghi nhầm)"],["DS",355,"§8.2.4 nhờ nút khác kiểm tra"]] },

 { short:"Phi-accrual", tag:"4.2 Cơ chế", cls:"", title:"Phi-accrual: đo mức nghi ngờ",
   scene: scenePhi,
   body:`<p>Thay vì một timeout cố định, bộ phát hiện <b>phi-accrual</b> (Hayashibara và cộng sự) trả về một số liên tục φ:</p>
     <ul><li><b>Theo dõi</b>: ghi thời điểm nhận heartbeat vào một cửa sổ trượt.</li>
       <li><b>Diễn giải</b>: ước lượng phân phối khoảng cách giữa các heartbeat; φ = −log₁₀ P(heartbeat tới muộn hơn thời gian đã chờ).</li>
       <li><b>Hành động</b>: ứng dụng chọn ngưỡng; vượt ngưỡng thì làm gì là việc của ứng dụng.</li></ul>
     <p>Mỗi đường mạng có lịch sử riêng, nên cùng một ngưỡng tự hợp với đường êm lẫn đường thất thường. Cassandra và Akka dùng cách này.</p>`
     + note("deep", `<b>Kỹ thuật cùng họ.</b> Petrov còn kể bộ phát hiện không cần timeout của Aguilera (đếm heartbeat theo đường đi) và bộ "deadline" của Akka. Ý chung: tách việc <b>thu thập</b> bằng chứng khỏi việc <b>quyết định</b>.`),
   src:[["DBI",220,"Ch.9 Phi-Accural Failure Detector"],["DBI",218,"Ch.9 Timeout-Free Failure Detector"],["DDIA",306,"Ch.8 Phi Accrual (Akka, Cassandra)",{vi:395, viLabel:"Ch.9"}]] },

 { short:"Lỗi: φ chỉnh sai", tag:"4.2 Lỗi và cách sửa", cls:"fail", title:"Ngưỡng quá thấp, lịch sử quá êm",
   scene: scenePhiFail,
   body: failBody({
     sym:`Ngày nào cũng có nút bị loại rồi thêm lại; hoặc trong một đợt mạng bận, gần như mọi nút cùng bị đánh dấu nghi một lúc.`,
     cause:`φ chỉ tốt bằng ngưỡng và lịch sử. Ngưỡng thấp biến mỗi heartbeat trễ thành một lần nghi. Còn khi cửa sổ học trong lúc mạng quá êm, độ lệch chuẩn ước lượng rất nhỏ, đường φ dựng đứng và một thay đổi chung của mạng làm mọi nút vượt ngưỡng trước khi cửa sổ kịp học lại.`,
     fixes:[["Ngưỡng theo cái giá", `chọn ngưỡng theo cái giá của nghi nhầm so với phát hiện chậm (Cassandra mặc định 8).`, `phát hiện nút chết thật chậm hơn.`],
            ["Sàn cho độ lệch chuẩn", `không cho σ ước lượng nhỏ hơn một mức (min-std-deviation trong Akka; Cassandra tính φ từ khoảng cách trung bình, không dùng σ).`, `trên mạng thật sự êm, nút chết được phát hiện chậm hơn cần thiết.`],
            ["Hỏi nút khác trước khi loại", `vượt ngưỡng thì cho nút khác kiểm tra, như SWIM.`, `thêm tin và thêm thời gian.`]],
     after: thin(`Hai sách trong kho mô tả φ và ngưỡng, nhưng không nói tới mức sàn cho σ; con số và tên tham số ở cách 2 lấy theo tài liệu cấu hình của Akka.`) }),
   src:[["DBI",220,"Ch.9 Phi-Accural (cửa sổ trượt, ngưỡng)"],["DBI",221,"Ch.9 (Cassandra, Akka)"],["DDIA",306,"Ch.8 Phi Accrual",{vi:395, viLabel:"Ch.9"}]] },

 { short:"SWIM", tag:"4.3 Cơ chế", cls:"", title:"SWIM: thăm dò ngẫu nhiên, gián tiếp, nghi ngờ",
   scene: sceneSwim,
   body:`<p>Heartbeat tất cả với tất cả tốn N² tin mỗi chu kỳ. <b>SWIM</b> (Das, Gupta, Motivala, 2002) tách giám sát khỏi lan tin:</p>
     <ul><li><b>Thăm dò</b>: mỗi chu kỳ mỗi nút ping <b>một</b> nút ngẫu nhiên.</li>
       <li><b>Gián tiếp</b>: không có ack thì gửi ping-req cho k nút để chúng ping hộ (Petrov gọi là outsourced heartbeats).</li>
       <li><b>Nghi ngờ</b>: vẫn không có tin thì đánh dấu nghi ngờ thay vì chết ngay; nút bị nghi có thể <b>bác bỏ</b> bằng số hoá thân lớn hơn.</li>
       <li><b>Lan tin</b>: tin thành viên đi kèm ping và ack sẵn có, không cần tin riêng.</li></ul>
     <p>Serf và Consul (Mục 4.5) dựng trên biến thể của SWIM.</p>`
     + thin(`Kho sách chỉ có phần thăm dò gián tiếp (DBI Hình 9-3, DS §8.2.4). Trạng thái nghi ngờ, số hoá thân và việc lan tin đi kèm lấy theo bài báo SWIM gốc, chưa có trong kho.`),
   src:[["DBI",219,"Ch.9 Outsourced Heartbeats (Hình 9-3)"],["DS",355,"§8.2.4 nhờ nút khác kiểm tra"],["DBI",271,"Ch.12 Gossip Dissemination"]] },

 { short:"Lỗi: dao động", tag:"4.3 Lỗi và cách sửa", cls:"fail", title:"Nút vào ra liên tục, tin cũ đè tin mới",
   scene: sceneSwimFail,
   body: failBody({
     sym:`Một nút sống bị loại rồi thêm lại nhiều lần mỗi giờ; dữ liệu bị chuyển qua chuyển lại; bảng thành viên ở các nút không khớp nhau.`,
     cause:`Giao thức ngây thơ kết luận từ <b>một</b> lần thăm dò của <b>một</b> nút, và không có cách xếp thứ tự các tin về cùng một nút: tin "chết" cũ tới muộn ghi đè tin "sống" mới.`,
     fixes:[["Hỏi k nút trước", `không có ack thì ping-req qua k nút khác.`, `thêm k lượt tin mỗi lần nghi.`],
            ["Thời gian nghi ngờ", `đánh dấu nghi ngờ và chờ một khoảng để nút bác bỏ.`, `nút chết thật bị loại muộn hơn đúng khoảng đó.`],
            ["Số hoá thân", `mọi tin về một nút mang số hoá thân; chỉ nút đó tăng số; số lớn hơn thắng.`, `thêm một trường mỗi tin, và cần luật khi hai tin cùng số.`]],
     after: thin(`Cách 2 và 3 theo bài báo SWIM (không có trong kho).`) }),
   src:[["DBI",219,"Ch.9 Outsourced Heartbeats"],["DBI",218,"Ch.9 Hình 9-2 (nghi nhầm)"],["DS",355,"§8.2.4"]] },

 { short:"Gossip", tag:"4.4 Cơ chế", cls:"", title:"Gossip: lan tin theo kiểu dịch bệnh",
   scene: sceneGossip,
   body:`<p>Gossip (giao thức dịch tễ) lan tin mà không cần ai biết toàn cụm:</p>
     <ul><li>Nút có tin mới là <b>đang lây</b> (infective), chưa có là <b>dễ lây</b> (susceptible), không lan nữa là <b>đã loại</b> (removed).</li>
       <li>Mỗi vòng, nút đang lây kể cho <b>f</b> nút ngẫu nhiên (fanout). Tin tới hết cụm sau cỡ <b>log N</b> vòng.</li>
       <li><b>Anti-entropy</b>: định kỳ chọn một nút và đồng bộ, kiểu push, pull hoặc push-pull. Pull và push-pull làm tốt hơn push khi hầu hết đã có tin.</li>
       <li><b>Tin đồn</b> (rumor mongering): kể cho nút đã biết thì <b>mất hứng thú</b> với xác suất 1/k.</li>
       <li>Gossip cũng dùng để <b>phát hiện lỗi</b>: lan bảng bộ đếm heartbeat, ô nào đứng yên lâu là nút đó chết.</li></ul>`
     + note("deep", `<b>Cây và gossip lai.</b> Lan theo cây phủ (spanning tree) không dư thừa nhưng một cạnh đứt là mất cả nhánh. <b>Plumtree</b> gửi đầy đủ theo cây (eager) và chỉ gửi mã tin qua gossip (lazy) để vá nhánh đứt. <b>HyParView</b> giữ hai danh sách hàng xóm: chủ động (nhỏ, dùng để lan) và thụ động (dự phòng), đổi chỗ khi có nút chết.`),
   src:[["DBI",271,"Ch.12 Gossip Dissemination"],["DBI",272,"Ch.12 Gossip Mechanics (fanout, log N)"],["DBI",274,"Ch.12 Hybrid Gossip (Plumtree)"],["DBI",275,"Ch.12 Partial Views (HyParView)"],["DBI",221,"Ch.9 Gossip and Failure Detection"],["DS",189,"§4.5.2 Information Dissemination Models"],["DDIA",238,"Ch.6 Cassandra, Riak dùng gossip",{vi:300, viLabel:"Ch.7"}]] },

 { short:"Lỗi: sót, xoá sống lại", tag:"4.4 Lỗi và cách sửa", cls:"fail", title:"Nút không nghe tin, dữ liệu xoá sống lại",
   scene: sceneGossipFail,
   body: failBody({
     sym:`Một số nút mãi không biết cấu hình mới; một bản ghi đã xoá cứ xuất hiện lại sau vài phút.`,
     cause:`Tin đồn dừng theo xác suất nên luôn để sót một phần: tỉ lệ sót s thoả s = e<sup>−(k+1)(1−s)</sup>. Còn xoá cục bộ thì không để lại dấu vết, nên nút khác tưởng nút đã xoá bị <b>thiếu</b> và chép lại cho nó.`,
     fixes:[["Thêm anti-entropy định kỳ", `kết hợp tin đồn (nhanh) với push-pull anti-entropy (chắc) để vá các nút bị sót.`, `tốn băng thông so sánh dữ liệu; Merkle tree giảm phần này (Chương 8).`],
            ["Giấy chứng tử", `xoá là ghi một bản ghi đặc biệt có timestamp và lan nó như dữ liệu thường; bản mới hơn thắng.`, `phải giữ giấy chứng tử, giữ mãi thì tốn chỗ.`],
            ["Chứng tử ngủ đông", `dọn giấy chứng tử sau một thời gian, nhưng vài nút giữ bản ngủ đông lâu hơn và đánh thức khi gặp bản cũ.`, `vẫn có khoảng hở nếu không nút nào giữ đủ lâu.`]] }),
   src:[["DS",190,"§4.5.2 Anti-entropy: push, pull, push-pull"],["DS",191,"§4.5.2 Rumor spreading (s = e^−(k+1)(1−s))"],["DS",192,"§4.5.2 Removing Data (death certificates)"],["DBI",276,"Ch.12 Summary"]] },

 { short:"Thành viên, tìm dịch vụ", tag:"4.5 Khái niệm", cls:"", title:"Thành viên cụm và tìm dịch vụ với Serf",
   scene: sceneMember,
   body:`<p><b>Tìm dịch vụ</b> là giữ một danh sách luôn mới: dịch vụ nào, ở đâu, có khoẻ không. Jeffery liệt kê bốn việc: giữ registry, giúp dịch vụ tìm nhau, kiểm tra sức khoẻ và gỡ bản không khoẻ, gỡ đăng ký khi dịch vụ rời đi.</p>
     <ul><li><b>Registry riêng</b> (ZooKeeper, Consul, etcd): đơn giản cho người viết dịch vụ, nhưng người dùng phải vận hành thêm một cụm.</li>
       <li><b>Nhúng vào dịch vụ</b> (thư viện Serf): mỗi máy chủ là một nút gossip; nút mới chỉ cần biết vài địa chỉ mồi.</li>
       <li>Serf báo sự kiện <b>Join, Leave, Failed</b> và trạng thái <b>Alive, Leaving, Left, Failed</b>; tag mang dữ liệu nhỏ như địa chỉ RPC.</li></ul>
     <p>Trong sách, dịch vụ log của Jeffery dùng danh sách này để nhân bản dữ liệu sang nút mới, và ở chương sau để Raft biết ai vừa vào cụm.</p>`
     + note("insight", `<b>Load balancer thì sao?</b> Với gọi giữa các máy chủ, load balancer thêm chi phí, thêm độ trễ, thêm một điểm chết, và phải cập nhật mỗi khi co giãn. Tìm dịch vụ cho phép gọi thẳng.`),
   src:[["DSGO",119,"Ch.7 Why Use Service Discovery?"],["DSGO",120,"Ch.7 Embed Service Discovery"],["DSGO",122,"Ch.7 Discover Services with Serf"],["DSGO",124,"Ch.7 các tham số Serf, StartJoinAddrs"],["DSGO",127,"Ch.7 trạng thái Alive, Leaving, Left, Failed"],["DDIA",236,"Ch.6 Request Routing (service discovery)",{vi:298, viLabel:"Ch.7"}]] },

 { short:"Lỗi: danh sách sai", tag:"4.5 Lỗi và cách sửa", cls:"fail", title:"Không vào được cụm, hai danh sách, tắt không báo",
   scene: sceneMemberFail,
   body: failBody({
     sym:`Nút mới khởi động nhưng không bao giờ vào cụm; khi mạng chia đôi, hai nửa cụm cùng tự nhận một việc; sau mỗi lần triển khai có một tràng lỗi gọi tới máy đã tắt.`,
     cause:`Danh sách thành viên đi bằng gossip nên chỉ nhất quán sau cùng và phụ thuộc phát hiện lỗi. Một địa chỉ mồi là một điểm chết. Khi mạng chia đôi, mỗi nhóm thấy nhóm kia chết. Tắt máy không báo thì cụm phải chờ bộ phát hiện lỗi.`,
     fixes:[["Ít nhất ba địa chỉ mồi", `cấu hình StartJoinAddrs với ít nhất ba nút.`, `phải giữ danh sách mồi đúng khi cụm đổi.`],
            ["Rời có báo", `gọi Leave() trước khi tắt để cụm chuyển khách đi ngay.`, `phải sửa quy trình triển khai; chết đột ngột vẫn phải chờ.`],
            ["Đồng thuận cho việc cần một sự thật", `dùng gossip để biết ai có mặt, còn chọn leader hay gán phân vùng thì qua đồng thuận đa số.`, `phía thiểu số ngừng phục vụ khi mạng chia (Chương 11, 12).`]] }),
   src:[["DSGO",124,"Ch.7 StartJoinAddrs: ít nhất ba địa chỉ"],["DSGO",126,"Ch.7 Leave(), sự kiện rời"],["DSGO",127,"Ch.7 Left và Failed"],["DDIA",238,"Ch.6 gossip (bản Việt: có thể split brain)",{vi:300, viLabel:"Ch.7"}],["DBI",222,"Ch.9 Hình 9-4 và FUSE"]] },

 { short:"Tự kiểm tra", tag:"Ôn tập", cls:"", title:"Tự kiểm tra Chương 4",
   html: quizHTML,
   body:`<p>Chín câu chốt lại chương, mỗi câu gắn với một lỗi đã gặp. Chọn đáp án để xem giải thích và chỗ đọc trong sách.</p>`
     + lab(`Làm theo Chương 7 của Jeffery: dựng ba nút Serf trên máy, gọi Leave() ở một nút rồi kill -9 một nút khác, ghi lại sau bao lâu các nút còn lại thấy Left và Failed. Đổi tham số timeout của memberlist và đo lại.`)
     + note("tip", `<b>Chương sau.</b> Chương 5 dùng những gì vừa học để giải loại trừ lẫn nhau và bầu leader: thuật toán bầu chọn, lease, và vì sao một leader "bị nghi nhầm là chết" là nguồn gốc của split brain.`),
   src:[["DBI",216,"Ch.9 Failure Detection (cả chương)"],["DBI",271,"Ch.12 Gossip Dissemination"],["DS",189,"§4.5 Epidemic Protocols"],["DSGO",119,"Ch.7 Server-to-Server Service Discovery"]] },
];
const LEARN = [["Heartbeat, timeout", 1], ["Phi-accrual", 3], ["SWIM", 5], ["Gossip", 7], ["Thành viên, Serf", 9]];
