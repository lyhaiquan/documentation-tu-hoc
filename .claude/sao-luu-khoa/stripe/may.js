const $=q=>document.querySelector(q),NS="http://www.w3.org/2000/svg",S=$("#s");
const el=(t,a,p)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);p.appendChild(e);return e};
const kep=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),tron=x=>{x=kep(x);return x*x*(3-2*x)},noi=(a,b,t)=>a+(b-a)*t;
/* ---- ký hiệu: mỗi loại một hình, tâm (0,0), nằm trong khung 124 x 116 ---- */
const R=(g,x,y,w,h,r,c="k")=>el("rect",{x,y,width:w,height:h,rx:r,class:c},g),C=(g,x,y,r,c="k")=>el("circle",{cx:x,cy:y,r,class:c},g),D=(g,d,c="k")=>el("path",{d,class:c},g);
const tru=(g,x,y,w,h,e=12)=>{D(g,`M${x-w/2} ${y-h/2+e}V${y+h/2-e}A${w/2} ${e} 0 0 0 ${x+w/2} ${y+h/2-e}V${y-h/2+e}`);el("ellipse",{cx:x,cy:y-h/2+e,rx:w/2,ry:e,class:"k"},g)};
const luc=g=>D(g,"M-34 -54H34Q40 -54 43 -49L62 -5Q64 0 62 5L43 49Q40 54 34 54H-34Q-40 54 -43 49L-62 5Q-64 0 -62 -5L-43 -49Q-40 -54 -34 -54Z");
const rack=(g,x,y,w=92)=>{for(let i=0;i<3;i++){R(g,x-w/2,y-50+i*35,w,30,7);C(g,x-w/2+15,y-35+i*35,4.5,"d");D(g,`M${x} ${y-35+i*35}H${x+w/2-14}`,"n")}};
const HINH={
 nguoi:g=>{D(g,"M-42 50C-42 12 -24 4 0 4S42 12 42 50Z");C(g,0,-26,24)},
 maychu:g=>rack(g,0,0), cum:g=>{R(g,-26,-56,84,96,8,"k mo2");R(g,-38,-50,84,96,8,"k mo2");rack(g,-10,6,88)},
 cong:g=>{R(g,-56,-44,112,88,10);D(g,"M-56 -20H56","n");D(g,"M-30 14H24M8 -2L26 14L8 30","n")},
 lb:g=>{C(g,0,0,56);D(g,"M-38 0H-8M-8 0L26 -28M-8 0H32M-8 0L26 28M14 -30L28 -30L24 -16M22 -9L34 0L22 9M24 16L28 30L14 30","n")},
 khien:g=>{D(g,"M0 -56L48 -38V-4C48 28 26 46 0 57C-26 46 -48 28 -48 -4V-38Z");D(g,"M-20 -16H20L15 20H-15ZM-24 -16H24","n");C(g,0,-32,5,"d")},
 tokenizer:g=>{luc(g);R(g,-38,-18,38,26,4,"k n2");D(g,"M-38 -8H0","n");D(g,"M8 0H20M14 -6L20 0L14 6","n");C(g,36,0,10,"d")},
 thanhtoan:g=>{luc(g);[[-32,0],[0,0],[32,0]].forEach(([x],i)=>C(g,x,0,10,i==2?"d":"k n2"));D(g,"M-21 0H-11M11 0H21","n")},
 bonoi:g=>{luc(g);D(g,"M-46 0H-22M-22 -18V18H-4C10 18 16 8 16 0S10 -18 -4 -18ZM16 -9H32M16 9H32","n")},
 version:g=>{luc(g);R(g,-26,-26,40,26,4,"k n2");R(g,-18,-12,40,26,4,"k n2");R(g,-10,2,40,26,4,"k n2")},
 proxy:g=>{luc(g);D(g,"M-40 0H-12M-12 0L16 -20H34M-12 0H34M-12 0L16 20H34","n");C(g,-12,0,6,"d")},
 db:g=>{tru(g,0,0,84,108,15);D(g,"M-42 -14A42 15 0 0 0 42 -14M-42 14A42 15 0 0 0 42 14","n")},
 shard:g=>{tru(g,-38,0,42,84,9);tru(g,38,0,42,84,9);tru(g,0,10,46,92,10)},
 khothe:g=>{tru(g,0,0,92,110,15);D(g,"M-12 4V-6A12 12 0 0 1 12 -6V4","n");R(g,-18,4,36,28,5,"d")},
 bangkhoa:g=>{tru(g,0,0,84,104,14);C(g,-14,10,11,"k n2");D(g,"M-3 10H26M16 10V20M25 10V18","n")},
 redis:g=>{tru(g,0,0,88,104,14);D(g,"M6 -22L-16 12H0L-6 38L18 2H2Z","d")},
 hangdoi:g=>{D(g,"M-52 -32H50A13 32 0 0 1 50 32H-52A13 32 0 0 1 -52 -32Z");el("ellipse",{cx:-51,cy:0,rx:12,ry:32,class:"k"},g);[-22,4,30].forEach((x,i)=>R(g,x-9,-16,18,32,4,i==2?"d":"k n2"))},
 worker:g=>{let d="";for(let i=0;i<8;i++){const a=i*Math.PI/4,p=(r,b)=>`${(r*Math.cos(a+b)).toFixed(1)} ${(r*Math.sin(a+b)).toFixed(1)}`;d+=(i?"L":"M")+p(40,-.26)+"L"+p(55,-.17)+"L"+p(55,.17)+"L"+p(40,.26)}D(g,d+"Z");C(g,0,0,17,"k n2")},
 dongho:g=>{C(g,0,0,54);D(g,"M0 -32V0L22 14M0 -54V-44M0 44V54M-54 0H-44M44 0H54","n")},
 ml:g=>{[-26,0,26].forEach(v=>D(g,`M${v} -56V-42M${v} 42V56M-56 ${v}H-42M42 ${v}H56`,"n"));R(g,-42,-42,84,84,10);[[-22,-16],[-22,16]].forEach(a=>[[4,-22],[4,0],[4,22]].forEach(b=>{D(g,`M${a}L${b}`,"n3");D(g,`M${b}L26 0`,"n3")}));[[-22,-16],[-22,16],[4,-22],[4,0],[4,22]].forEach(([x,y])=>C(g,x,y,6,"k n2"));C(g,26,0,8,"d")},
 nganhang:g=>{D(g,"M-56 -18L0 -54L56 -18Z");[-36,-12,12,36].forEach(x=>R(g,x-7,-10,14,42,2));R(g,-54,36,108,16,4)},
 the:g=>{R(g,-58,-38,116,76,12);R(g,-58,-22,116,16,0,"d");D(g,"M-42 18H-8M22 18H42","n")},
 chuyen:g=>{C(g,0,0,54);D(g,"M-28 -12H26M12 -26L28 -12L12 2M28 16H-26M-12 2L-28 16L-12 30","n")},
 xo:g=>{D(g,"M-48 -36L-34 46Q-32 54 -22 54H22Q32 54 34 46L48 -36");el("ellipse",{cx:0,cy:-36,rx:48,ry:14,class:"k"},g);R(g,-16,-2,14,14,3,"d");C(g,12,22,8,"k n2")},
 so:g=>{R(g,-50,-50,100,100,8);D(g,"M0 -50V50M-40 -28H-10M10 -28H40M-40 -8H-10M10 -8H40M-40 12H-10M10 12H40","n");D(g,"M-40 34H-10M10 34H40","n vg")},
 bang:g=>{R(g,-54,-44,108,88,8);R(g,-54,-44,108,24,8,"d");D(g,"M-54 2H54M-54 24H54M-10 -20V44","n")}};
/* ---- các khối: hình, tên, nhịp vào, nhịp ra, vị trí theo nhịp, lời giải thích ---- */
const N={
 khach:["nguoi","Người mua",0,99,[[0,130,130],[.1,130,130],[.7,390,130],[26,390,130],[27,130,130]],"Trình duyệt chạy Stripe.js. Số thẻ đi thẳng từ đây tới Stripe, không qua shop.","mọi bài toán","Stripe công bố"],
 shop:["maychu","Shop",0,99,[[0,130,620],[.1,130,620],[.7,390,620],[26,390,620],[27,130,620]],"Chỉ giữ token và mã đơn hàng. Gửi kèm Idempotency-Key, và nhận webhook.","1, 2, 5","Stripe công bố"],
 cu:["cong","Cổng cũ",1,1,[[0,780,620]]],
 tok:["tokenizer","Tokenizer",3,99,[[0,640,130]],"Nhận số thẻ, cất vào kho, trả về token.","1","Stripe công bố"],
 kho:["khothe","Kho thẻ",3,99,[[0,890,130]],"Số thẻ mã hóa AES-256, khóa giải mã ở máy khác, môi trường AWS tách riêng. Các server khác chỉ nhờ nó gửi thẻ đi được thôi.","1","Stripe công bố"],
 lb:["lb","Load balancer",27,99,[[0,390,620]],"Chia yêu cầu cho nhiều máy chủ API. Một máy chết thì bỏ qua máy đó.","9","Mình suy luận"],
 rl:["khien","Rate limiter",27,99,[[0,640,620]],"Mỗi shop một xô token. Hết token thì trả 429. Khi nguy cấp thì bỏ bớt việc ít quan trọng trước.","9","Stripe công bố"],
 redis:["redis","Redis",27,99,[[0,640,890]],"Giữ số đếm của các xô token, để mọi máy chủ dùng chung một con số.","9","Stripe công bố"],
 ver:["version","Lớp version",30,99,[[0,640,370]],"Đi lùi qua từng thay đổi để trả về đúng dạng dữ liệu của phiên bản mà shop được ghim.","10","Stripe công bố"],
 api:["maychu","API server",2,99,[[0,890,620]],"Kiểm khóa API, giành idempotency key, rồi gọi dịch vụ bên trong. Không giữ trạng thái nên thêm bao nhiêu máy cũng được.","2, 9","Stripe công bố"],
 idem:["bangkhoa","Bảng khóa",6,99,[[0,890,370]],"Mỗi Idempotency-Key một dòng duy nhất, kèm câu trả lời đầu tiên và chặng đã làm xong.","2, 3","Stripe công bố, vị trí là suy luận"],
 pay:["thanhtoan","Thanh toán",12,99,[[0,1170,620]],"Giữ máy trạng thái PaymentIntent, giống nhau cho mọi cách trả tiền.","4","Stripe công bố, cách chia dịch vụ là suy luận"],
 radar:["ml","Radar",21,99,[[0,1170,370]],"Mạng nơ-ron chấm điểm gian lận từ hơn 1.000 đặc điểm, dưới 100 ms.","7","Stripe công bố"],
 noi:["bonoi","Bộ nối",12,99,[[0,1450,620]],"Dịch yêu cầu chung sang định dạng riêng của từng mạng thẻ và ngân hàng.","4","Mình suy luận"],
 bank:["nganhang","Ngân hàng",0,99,[[0,1760,620],[.1,1760,620],[.7,1170,620],[11.1,1170,620],[11.6,1760,620]],"Giữ tiền thật. Stripe không kiểm soát được nó: có lúc chậm, có lúc báo sai.","3, 4","Stripe công bố"],
 visa:["the","Mạng thẻ",12,99,[[0,1760,400]],"Visa, Mastercard và các mạng khác, đứng giữa Stripe và ngân hàng phát hành thẻ.","4","Stripe công bố"],
 ach:["chuyen","ACH, iDEAL",12,99,[[0,1760,840]],"Các cách trả không dùng thẻ: kết quả tới sau vài ngày, hoặc cần người mua xác nhận ở trang khác.","4","Stripe công bố"],
 don:["dongho","Completer",9,99,[[0,1170,890],[11,1170,890],[12,1450,890]],"Chạy theo giờ, tìm các thanh toán còn dở và làm tiếp từ chặng cuối đã ghi.","3","Người trong nghề kể"],
 px:["proxy","DB proxy",24,99,[[0,1170,890]],"Viết bằng Go. Nhận truy vấn, tra bảng chunk, gửi tới đúng shard, gộp kết quả.","8","Stripe công bố"],
 chunk:["bang","Bảng chunk",24,99,[[0,890,890]],"Ghi chunk nào nằm ở shard nào, kèm số version để đóng cổng lúc chuyển nhà.","8","Stripe công bố"],
 db1:["db","Database",4,23,[[0,1170,1160]]],
 db:["shard","DocDB",24,99,[[0,1170,1160]],"Xây trên MongoDB. Hơn 2.000 shard, mỗi shard có một máy chính và vài máy sao.","8","Stripe công bố"],
 q:["hangdoi","Hàng đợi",15,99,[[0,890,1160]],"Giữ các sự kiện chờ gửi cho shop, để thanh toán không phải đợi shop.","5","Mình suy luận"],
 wk:["worker","Worker",15,99,[[0,640,1160]],"Gửi webhook có chữ ký. Lỗi thì thử lại, giãn dần, tới ba ngày.","5","Stripe công bố, vị trí là suy luận"],
 kafka:["hangdoi","Kafka",18,99,[[0,1450,1160]],"Nhận mọi thay đổi từ các shard (CDC). Nhờ nó việc chép dữ liệu không đè lên shard đang bận.","6, 8","Stripe công bố, đường sang Ledger là suy luận"],
 so:["so","Ledger",18,99,[[0,1760,1275]],"Sổ kép chỉ ghi thêm. Tài khoản trung gian phải về 0, khác 0 là báo động.","6","Stripe công bố"],
 s3:["xo","Object store",24,99,[[0,1760,1060]],"Lưu lâu dài các thay đổi, để chép bù dữ liệu cũ mà không cần hỏi lại shard.","8","Stripe công bố"]};
/* ---- dây: đường, nhịp vào, nhịp ra, loại (d: gọi và chờ, b: gửi rồi thôi, t: số thẻ thật, x: hỏng) ---- */
const E=[["M130 244V556",0,0,"d"],["M390 244V556",1,2,"t"],["M390 244V556",3,26,"d"],["M130 244V556",27,99,"d"],
["M454 620H716",1,1,"t"],["M844 620H1106",1,1,"t"],["M454 620H832",2,2,"t"],["M454 620H832",3,26,"d"],["M950 620H1106",2,2,"t"],["M950 620H1106",3,11,"d"],
["M450 130H572",3,26,"t"],["M190 130H572",27,99,"t"],["M708 130H834",3,99,"t"],["M946 130H1170V556",3,11,"t"],["M946 130H1450V556",12,99,"t"],
["M890 734V1160H1118",4,11,"d"],["M890 556V488",6,99,"d"],["M1170 824V738",9,11,"d"],["M1170 1008V1096",9,11,"d"],["M1450 824V738",12,99,"d"],["M1388 925L1232 1105",12,23,"d"],["M1390 890H1240",24,99,"d"],
["M950 620H1102",12,99,"d"],["M1238 620H1382",12,99,"d"],["M1518 620H1696",12,99,"d"],["M1512 585L1692 425",12,99,"t"],["M1512 655L1692 812",12,99,"d"],["M1170 734V1096",12,23,"d"],["M1170 734V828",24,99,"d"],["M1170 1006V1100",24,99,"d"],
["M832 660H456",14,14,"x"],["M1114 1160H962",15,99,"b"],["M822 1160H702",15,99,"b"],["M578 1160H390V738",15,26,"b"],["M578 1160H130V738",27,99,"b"],
["M1234 1160H1380",18,99,"b"],["M1520 1172H1620V1275H1700",18,99,"b"],["M1520 1148H1620V1060H1698",24,99,"b"],["M1170 556V492",21,99,"d"],["M1102 890H952",24,99,"d"],
["M192 620H326",27,99,"d"],["M454 620H584",27,99,"d"],["M696 620H832",27,99,"d"],["M640 734V828",27,99,"d"],["M836 576L708 398",30,99,"d"]];
const LOI={2:[390,620],5:[1170,620],8:[890,620],11:[890,620],14:[390,620],17:[1170,1160],20:[1760,620],23:[1170,1160],26:[890,620],29:[390,620]};
/* ---- dòng chảy: mỗi nhịp vài chuyến, [đường, loại, trễ, dừng ở] ---- */
const A1="M390 244V556",SA="M454 620H832",AB="M950 620H1106";
const CHAY={0:[["M130 244V556","y",0]],1:[[A1,"t",0],["M454 620H716","t",.9],["M844 620H1106","t",1.6]],2:[[A1,"t",0],[SA,"t",.9],[AB,"t",1.9]],3:[["M450 130H572","t",0],["M708 130H834","t",.5],["M946 130H1170V556","t",1.1],[A1,"y",.9],[SA,"y",1.8]],
4:[[SA,"y",0],[AB,"y",1],["M832 620H454","x",1.6,.5]],5:[[SA,"y",0],[SA,"y",.35],[AB,"y",1.1],[AB,"x",1.45]],6:[[SA,"y",0],["M890 556V488","y",1],[AB,"y",1.4],[SA,"y",1.7],["M890 556V488","g",2.7]],
7:[[AB,"y",0],["M890 734V1160H1118","x",.6,.3]],8:[[AB,"y",0],["M890 734V1160H1118","x",.6,.3]],9:[["M1170 1096V1008","g",0],["M1170 824V738","y",.5],["M1170 1008V1096","g",1.1]],
10:[[AB,"y",0]],11:[[SA,"y",0],[AB,"x",1,.6]],12:[["M950 620H1102","y",0],["M1238 620H1382","y",.5],["M1512 585L1692 425","y",1],["M1518 620H1696","y",1],["M1512 655L1692 812","y",1]],
13:[[SA,"y",0],[SA,"y",.5],[SA,"y",1],[SA,"y",1.5]],14:[["M832 660H456","x",0,.8],["M832 660H456","x",.6,.7]],15:[["M1114 1160H962","g",0],["M822 1160H702","g",.5],["M578 1160H390V738","g",1]],
16:[["M1170 734V1096","y",0]],17:[["M1170 734V1096","x",0],["M1170 734V1096","y",.6]],18:[["M1170 734V1096","y",0],["M1234 1160H1380","g",.9],["M1520 1172H1620V1275H1700","g",1.4]],
19:[["M950 620H1102","y",0],["M1238 620H1382","y",.5],["M1518 620H1696","y",1]],20:[["M950 620H1102","x",0],["M1238 620H1382","x",.5],["M1518 620H1696","x",1]],21:[["M950 620H1102","y",0],["M1170 556V492","y",.5],["M1170 492V556","g",.9],["M1238 620H1382","y",1.3]],
22:[["M1170 734V1096","y",0],["M1170 734V1096","y",.3],["M1170 734V1096","y",.6]],23:[["M1170 734V1096","x",0,.7],["M1170 734V1096","x",.4,.8]],24:[["M1170 734V828","y",0],["M1102 890H952","y",.4],["M1170 1006V1100","y",1],["M1234 1160H1380","g",1.4],["M1520 1148H1620V1060H1698","g",1.9]],
25:[[SA,"x",0],[SA,"x",.2],[SA,"x",.4],[SA,"x",.6],[SA,"x",.8]],26:[[SA,"x",0],[SA,"x",.2],[SA,"x",.4],[SA,"y",.6,.8],[SA,"x",.8]],27:[["M192 620H326","y",0],["M454 620H584","y",.4],["M640 734V828","g",.8],["M696 620H832","y",1.2],["M192 620H326","x",.3],["M454 620H584","x",.7]],
28:[["M454 620H584","y",0],["M696 620H832","y",.5]],29:[["M832 620H696","x",0],["M584 620H454","x",.5]],30:[["M836 576L708 398","y",0],["M708 398L836 576","g",.6],["M832 620H696","g",1.1],["M584 620H454","g",1.5]],
31:[["M190 130H572","t",0],["M708 130H834","t",1],["M130 244V556","y",1],["M192 620H326","y",1.8],["M454 620H584","y",2.2],["M696 620H832","y",2.6],["M890 556V488","y",3],["M950 620H1102","y",3.3],["M1170 556V492","y",3.7],["M1238 620H1382","y",4],["M946 130H1450V556","t",2.6],["M1512 585L1692 425","y",4.5],["M1170 734V828","y",4.9],["M1170 1006V1100","y",5.3],["M1234 1160H1380","g",5.7],["M1520 1172H1620V1275H1700","g",6.1],["M1114 1160H962","g",5.7],["M822 1160H702","g",6.1],["M578 1160H130V738","g",6.5]]};
const VUNG=[["M560 10H988Q1004 10 1004 26V236Q1004 252 988 252H560Q544 252 544 236V26Q544 10 560 10Z","Vùng PCI",560,46,3,"do"],["M1676 288H1868Q1884 288 1884 304V938Q1884 954 1868 954H1676Q1660 954 1660 938V304Q1660 288 1676 288Z","Đối tác",1772,324,12,"chu2"]];
const mui=svg=>{const d=el("defs",{},svg);for(const[k,c]of[["d","chu2"],["b","xanh"],["t","do"],["x","do"]]){const m=el("marker",{id:svg.id+"-"+k,viewBox:"0 0 10 10",refX:8,refY:5,markerWidth:5,markerHeight:5,orient:"auto"},d);el("path",{d:"M0 0L10 5L0 10Z",style:`fill:var(--${c})`},m)}};
const dung=svg=>{mui(svg);const gv=el("g",{},svg),gd=el("g",{},svg),gn=el("g",{},svg),B={n:{},e:[],v:[]};
 VUNG.forEach(([d,s,x,y,a,c])=>{const g=el("g",{},gv);el("path",{d,class:"vung",style:`stroke:var(--${c})`},g);const e=el("text",{x,y,class:"vt","text-anchor":s=="Đối tác"?"middle":"start",style:`--c:28;fill:var(--${c})`},g);e.textContent=s;B.v.push([g,a])});
 E.forEach(([d,a,b,k])=>{const e=el("path",{d,class:"day "+k,"marker-end":`url(#${svg.id}-${k})`},gd);B.e.push([e,a,b])});
 for(const i in N){const[h,t,a,b,p]=N[i],g=el("g",{class:"nut","data-i":i},gn);C(g,0,0,76,"hao");HINH[h](g);const e=el("text",{x:0,y:90,"text-anchor":"middle",class:"ten",style:"--c:28"},g);e.textContent=t;B.n[i]=g}return B};
const B=dung(S);const gl=el("g",{},S);C(gl,0,0,24,"loi");D(gl,"M-9 -9L9 9M9 -9L-9 9","loi2");const gc=el("g",{},S);
const vt=(i,T)=>{const p=N[i][4];let j=0;while(j<p.length-1&&p[j+1][0]<=T)j++;if(j==p.length-1)return[p[j][1],p[j][2]];const f=tron((T-p[j][0])/(p[j+1][0]-p[j][0]));return[noi(p[j][1],p[j+1][1],f),noi(p[j][2],p[j+1][2],f)]};
const song=(T,a,b)=>Math.min(a<=0?1:kep((T-a+.3)/.28),b>=99?1:kep(1-(T-b-.05)/.25));
const TOAN=[-10,-30,1920,1430],CAM=[TOAN];const KH={1:[284,-10,986,800],4:[284,270,986,1010],5:[284,270,986,1010],6:[284,270,986,1010],7:[700,470,800,820],9:[700,270,800,1010],10:[700,250,800,600],12:[1060,270,850,700],13:[284,500,986,780],16:[1070,520,830,860],19:[790,270,1120,700],21:[790,270,800,700],22:[790,760,1110,640],23:[790,760,1110,640],24:[790,760,1110,640],25:[284,400,986,620],27:[22,420,976,620],28:[258,400,1014,620],30:[258,250,1014,620],31:TOAN};
let kc;for(let i=1;i<32;i++){kc=KH[i]||kc;CAM.push(kc)}window.CAM=CAM;const SO=CAM.length;
const HEP={};[19,20].forEach(i=>HEP[i]=[790,270,800,700]);[22,23,24].forEach(i=>HEP[i]=[780,760,800,640]);const hepm=()=>innerWidth<=1000;const may=T=>{const i=Math.min(SO-2,Math.floor(T)),f=T-i,h=hepm(),a=h&&HEP[i]||CAM[i],b=h&&HEP[i+1]||CAM[i+1];if(a===b)return a;const s=tron((f-.1)/.75),g=j=>noi(a[j],b[j],s);return[g(0),g(1),g(2),g(3)]};
let T=0,hop=[1,1];const co=()=>{const b=S.getBoundingClientRect();hop=[b.width,b.height]};
const ve=x=>{T=x;const v=may(x),sc=Math.min(hop[0]/v[2],hop[1]/v[3]);S.setAttribute("viewBox",v.map(q=>q.toFixed(1)).join(" "));const fs=kep(12.3/sc,24,x<1?42:33),an=sc<.36&&x>1||sc<.27,mo=kep(1-(x-.1)/.5),lx=(hop[0]/sc-v[2])/2,ly=(hop[1]/sc-v[3])/2,X0=v[0]-lx,X1=v[0]+v[2]+lx,Y0=v[1]-ly,Y1=v[1]+v[3]+ly;S.style.setProperty("--k",(fs/28).toFixed(3));
 for(const i in N){const g=B.n[i],n=N[i],o=song(x,n[2],n[3]),p=vt(i,x<.5&&n[2]>0?99:x),ma=mo*.16;const tr=x<.5?1:tron((Math.min(p[0]-X0,X1-p[0],p[1]-Y0+36,Y1-p[1])-88)/12),k=Math.max(o,n[3]<99||n[2]==0?0:ma)*(.3+.7*tr);g.lastChild.setAttribute("y",(64+fs*.95).toFixed(1));g.style.opacity=k;g.style.display=k<=.01?"none":"";g.setAttribute("transform",`translate(${p[0].toFixed(1)} ${p[1].toFixed(1)})`);g.lastChild.style.opacity=an||o<.5?0:tr;g.firstChild.style.opacity=x>.5&&n[2]==Math.round(x)&&x<30.6?o:0}
 B.e.forEach(([e,a,b])=>{const o=Math.max(song(x,a,b),b>=99&&a>0?mo*.14:0);e.style.opacity=o;e.style.display=o<=.01?"none":""});
 B.v.forEach(([g,a])=>{const o=song(x,a,99);g.style.opacity=o;g.style.display=o<=.01?"none":"";const e=g.lastChild,ex=+e.getAttribute("x"),ey=+e.getAttribute("y"),gi=e.textContent=="Đối tác";e.style.opacity=an||ex-(gi?70:0)<X0+6||ex+(gi?70:150)>X1||ey-34<Y0?0:1});
 const l=LOI[Math.round(x)],ol=l?kep(1-(Math.abs(x-Math.round(x))-.1)/.2):0;gl.style.opacity=ol;gl.style.display=ol?"":"none";if(l)gl.setAttribute("transform",`translate(${l[0]+56} ${l[1]-54})`)};
/* chấm chạy */
let dangChay=-1,CH=[],vong=4;const nap=i=>{dangChay=i;gc.replaceChildren();CH=(CHAY[i]||[]).map(([d,k,t,h=1])=>{const p=document.createElementNS(NS,"path");p.setAttribute("d",d);const L=p.getTotalLength(),g=el("g",{class:"cham "+k},gc);if(k=="t"){R(g,-17,-12,34,24,5,"");R(g,-17,-6,34,6,0,"v")}else if(k=="g")R(g,-12,-12,24,24,6,"");else C(g,0,0,12,"");return{p,L,t,h,g,dai:Math.max(.35,L/480)}});vong=Math.max(...CH.map(c=>c.t+c.dai*c.h),1)+1};
window.cham=s=>CH.forEach(c=>{const f=(s-c.t)/c.dai,o=f>=0&&f<=c.h;c.g.style.display=o?"":"none";if(o){const q=c.p.getPointAtLength(tron(f)*c.L);c.g.setAttribute("transform",`translate(${q.x.toFixed(1)} ${q.y.toFixed(1)})`)}});window.VONG=()=>vong;window.nap=nap;
/* ---- cuộn ---- */
const it=matchMedia("(prefers-reduced-motion:reduce)").matches,ART=[...document.querySelectorAll(".nhip")];let dich=0,tu=0,bd=0,dai=1,mocCham=0;
const nhipVe=n=>{const f=kep((n-bd)/dai);if(T!=dich)ve(f>=1?dich:noi(tu,dich,Math.abs(dich-tu)>1.01?tron(f):f));if(T==dich){if(dangChay!=dich){nap(dich);mocCham=n}cham(it?CH[0]?CH[0].t+CH[0].dai*.5:0:((n-mocCham)/1000)%vong)}else if(dangChay!=-1){gc.replaceChildren();CH=[];dangChay=-1}if(!window.DUNG)requestAnimationFrame(nhipVe)};
const toi=i=>{ART.forEach((a,j)=>a.classList.toggle("on",j==i));$("#o").textContent=ART[i].dataset.o;$("#dem").textContent=`${i+1} / ${SO}`;$(".lai i").style.setProperty("--p",100*i/(SO-1)+"%");dich=i;tu=T;bd=performance.now();dai=it?1:CAM[i]===CAM[Math.round(T)]?950:1500};
let nay=-1;const cuon=()=>{const y=innerHeight*(hepm()?.77:.5);let m=0,g=1e9;ART.forEach((a,i)=>{const b=a.getBoundingClientRect(),d=y<b.top?b.top-y:y>b.bottom?y-b.bottom:0;if(d<g){g=d;m=i}});if(m!=nay){nay=m;toi(m)}};
const den=i=>{i=kep(i,0,SO-1);const b=ART[i].getBoundingClientRect(),tr=hepm()?innerHeight*.54:0;scrollTo({top:scrollY+b.top-tr-Math.max(0,(innerHeight-tr-b.height)/2),behavior:it?"auto":"smooth"})};
addEventListener("scroll",cuon,{passive:true});addEventListener("resize",()=>{co();ve(T);cuon()});
let hen=0;const dungTu=()=>{clearInterval(hen);hen=0;$("#chay").textContent="Tự chạy"};$("#lui").onclick=()=>{dungTu();den(nay-1)};$("#toi").onclick=()=>{dungTu();den(nay+1)};
$("#chay").onclick=()=>{if(hen)return dungTu();$("#chay").textContent="Dừng";den(nay==SO-1?0:nay+1);hen=setInterval(()=>nay>=SO-1?dungTu():den(nay+1),8000)};addEventListener("wheel",()=>hen&&dungTu(),{passive:true});
addEventListener("keydown",e=>{if(/INPUT|SELECT/.test(e.target.tagName)||e.target.closest&&e.target.closest("#to"))return;const b=$(".hanh").getBoundingClientRect();if(b.bottom<innerHeight*.5||b.top>innerHeight*.5)return;const d=e.key=="ArrowRight"?1:e.key=="ArrowLeft"?-1:0;if(d){dungTu();den(nay+d)}});
/* ---- bảng ký hiệu ---- */
[["nguoi","Người dùng"],["maychu","Máy chủ"],["lb","Load balancer"],["khien","Rate limiter"],["thanhtoan","Dịch vụ (microservice)"],["db","Database"],["shard","Database chia shard"],["redis","Cache trong RAM"],["khothe","Kho mã hóa"],["hangdoi","Hàng đợi, luồng sự kiện"],["worker","Worker chạy nền"],["dongho","Việc chạy theo giờ"],["xo","Object storage"],["so","Sổ cái"],["ml","Mô hình học máy"],["nganhang","Hệ thống bên ngoài"]].forEach(([h,t])=>{const d=document.createElement("div"),s=document.createElementNS(NS,"svg");s.setAttribute("viewBox","-66 -64 132 128");s.setAttribute("aria-hidden","true");HINH[h](s);d.append(s,t);$("#kyhieu").append(d)});
/* ---- bản vẽ đầy đủ ---- */
const V2=$("#to"),B2=dung(V2);V2.setAttribute("viewBox","20 -10 1890 1400");for(const i in N){const g=B2.n[i],p=vt(i,31);if(N[i][3]<99){g.remove();continue}g.setAttribute("transform",`translate(${p[0]} ${p[1]})`);g.firstChild.style.opacity=0;g.setAttribute("tabindex",0);g.setAttribute("role","button");g.setAttribute("aria-label",N[i][1]);const mo=()=>xem(i);g.onclick=mo;g.onkeydown=e=>{if(e.key=="Enter"||e.key==" "){e.preventDefault();mo()}}}B2.e.forEach(([e,a,b])=>b<99&&e.remove());
const xem=i=>{for(const j in B2.n)B2.n[j].firstChild.style.opacity=j==i?1:0;const n=N[i],c=n[7].startsWith("Mình")?"k":"m";$("#tin").innerHTML=`<h3>${n[1]}</h3><p>${n[5]}</p><p>${n[6]=="mọi bài toán"?"Có mặt từ viên gạch đầu tiên.":"Sinh ra từ bài toán "+n[6]+"."} <span class="the ${c}">${n[7]}</span></p>`};B2.v.forEach(([g])=>g.style.opacity=1);xem("idem");
const mau=m=>{document.documentElement.dataset.mau=m;$("#mau").textContent=m=="toi"?"Nền sáng":"Nền tối";try{localStorage.setItem("ben-trong-mau",m)}catch(e){}};$("#mau").onclick=()=>mau(document.documentElement.dataset.mau=="toi"?"sang":"toi");let m0;try{m0=localStorage.getItem("ben-trong-mau")}catch(e){}mau(m0=="sang"?"sang":"toi");
window.ve=ve;window.den=den;
/* cho bộ kiểm: dây cắt chữ, dây xuyên khối lạ, chấm che chữ */
window.KIEM_THEM=T=>{const L=new Set(),m=S.getScreenCTM(),hc=[...S.querySelectorAll(".nut,.vung")].length,X=[...S.querySelectorAll("text")].filter(e=>+(e.style.opacity||1)>.5&&e.parentNode.style.display!=="none"&&+(e.parentNode.style.opacity||1)>.5).map(e=>{const r=e.getBoundingClientRect(),d=r.height*.18;return[r.left-2,r.top+d,r.right+2,r.bottom-d,e.textContent]}),K=Object.keys(N).filter(i=>B.n[i].style.display!=="none"&&+B.n[i].style.opacity>.5).map(i=>[...vt(i,T),N[i][1]]);
 const qua=(d,ten)=>{const p=document.createElementNS(NS,"path");p.setAttribute("d",d);const n=p.getTotalLength();for(let s=0;s<=n;s+=6){const q=p.getPointAtLength(s),x=q.x*m.a+m.e,y=q.y*m.d+m.f;X.forEach(r=>{if(x>r[0]&&x<r[2]&&y>r[1]&&y<r[3])L.add(ten+" cắt chữ: "+r[4])});K.forEach(k=>{if(Math.abs(q.x-k[0])<50&&Math.abs(q.y-k[1])<46)L.add(ten+" xuyên khối: "+k[2])})}};
 B.e.forEach(([e,a,b])=>{if(T>=a&&T<=b)qua(e.getAttribute("d"),"dây")});(CHAY[T]||[]).forEach(c=>{qua(c[0],"chấm");if(!E.some(([d,a,b])=>T>=a&&T<=b&&(d==c[0]||gan(d,c[0]))))L.add("chấm không có dây: "+c[0])});return[...L]};
const gan=(a,b)=>{const q=d=>{const p=document.createElementNS(NS,"path");p.setAttribute("d",d);const n=p.getTotalLength();return[p.getPointAtLength(0),p.getPointAtLength(n)]},[x,y]=q(a),[u,v]=q(b),k=(s,t)=>Math.hypot(s.x-t.x,s.y-t.y)<12;return k(x,v)&&k(y,u)};
co();ve(0);cuon();requestAnimationFrame(nhipVe);
