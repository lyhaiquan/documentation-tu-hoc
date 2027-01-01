/* Bản vẽ bài 9.4 GitHub. Nghĩa của từng trường: xem nguon/7-1-stripe/ban-ve.js và BAN-GIAO.md */
const BAI=(()=>{
const ng=d=>{let x=0,y=0;const p=[];for(const[,c,a,b]of d.matchAll(/([MLHV])(-?\d+)(?: (-?\d+))?/g)){if(c=="H")x=+a;else if(c=="V")y=+a;else{x=+a;y=+b}p.push(x+" "+y)}return"M"+p.reverse().join("L")};
const nhieu=(d,k,n,b=.15,t=0,h=1)=>Array.from({length:n},(_,i)=>[d,k,t+i*b,h]);
const K="M196 620H324",KO="M456 620H574",MI="M390 806V734",
 DB="M130 484V556",BM="M390 484V556",FK="M640 484V556",GO="M824 620H706",DN="M890 484V556",BS="M640 806V734",DS="M824 870H706",KR="M130 806V734";
return{
CHON:"kho",TOAN:[-15,235,1060,850],
/* id: [ký hiệu, tên, nhịp vào, nhịp ra, [[nhịp,x,y]…], lời giải thích, sinh từ bài toán, loại nguồn] */
N:{
 lan:["nguoi","Lan",0,99,[[0,130,620]],"Viết code, đẩy commit lên.","mọi bài toán","Mô tả chung"],
 cua:["maychu","Máy chủ Git",0,99,[[0,390,620]],"Nhận commit đẩy lên, gói object gửi về cho người lấy.","mọi bài toán","Mô tả chung"],
 ci:["banhrang","Máy chạy thử",0,99,[[0,390,870]],"Lấy code về để dựng và kiểm thử, mỗi commit một lần.","mọi bài toán","Mô tả chung"],
 chep:["thumuc","Bản chép",0,2,[[0,640,620]]],
 kho:["dothi","Kho object",3,99,[[0,640,620]],"Mỗi nội dung file, thư mục, commit là một object, gọi tên bằng băm của nó.","1","Tài liệu Git"],
 goi:["goi","Gói",6,99,[[0,890,620]],"Nhiều object trong một file. Cái giống nhau thì chỉ lưu phần khác.","2","Tài liệu Git"],
 bit:["bitmap","Bitmap",9,99,[[0,390,370]],"Tính sẵn: từ commit này tới được những object nào.","3","GitHub, 2015 và 2021"],
 fork:["rebanh","Fork dùng chung",12,99,[[0,640,370]],"Bản fork mượn object của kho gốc, chỉ giữ phần của mình.","4","Tài liệu Git"],
 don:["bac","Dọn theo bậc",15,99,[[0,890,370]],"Chỉ gộp các gói nhỏ. Gói to để yên.","5","GitHub, 2021"],
 ba:["banba","Nhiều bản",18,99,[[0,640,870]],"Mỗi repo nằm trên ba máy khác nhau, về sau đa số là năm.","6","GitHub, 2016 và 2026"],
 da:["bophieu","Đa số",21,99,[[0,890,870]],"Quá nửa số bản đồng ý thì lần đẩy lên mới được tính.","7","GitHub, 2017"],
 ref:["khoanhanh","Khóa nhánh",24,99,[[0,130,870]],"Hai người đẩy vào hai nhánh thì không phải chờ nhau.","8","GitHub, 2026"],
 sql:["tru","Một MySQL",25,26,[[0,130,370]]],
 mien:["mien","Tách miền",27,99,[[0,130,370]],"Issue, người dùng, thông báo nằm ở những cụm database riêng.","9","GitHub, 2021"]},
/* [đường, nhịp vào, nhịp ra, loại] */
E:[[K,0,99,"d"],[KO,0,99,"d"],[MI,0,99,"d"],[GO,6,99,"b"],[BM,9,99,"b"],[FK,12,99,"b"],[DN,15,99,"b"],[BS,18,99,"b"],[DS,21,99,"b"],[KR,24,99,"b"],[DB,25,99,"b"]],
LOI:{2:[640,620],5:[640,620],8:[390,620],11:[640,620],14:[890,620],17:[640,620],20:[640,870],23:[390,620],26:[130,370]},
CHAY:{0:[[K,"g",0],[KO,"g",.6],[MI,"c",1.1],[ng(KO),"g",1.5],[ng(MI),"g",2]],1:[[K,"g",0],[KO,"g",.6]],2:nhieu(KO,"x",10,.11),3:[[K,"g",0],[KO,"g",.6],[KO,"g",.8]],
4:[[K,"g",0],[KO,"g",.6],[ng(KO),"g",1.2]],5:[...nhieu(ng(KO),"x",10,.09),...nhieu(KO,"x",5,.2,.2)],6:[[GO,"g",0],[ng(KO),"g",.6],[ng(MI),"g",1.1]],
7:[[MI,"c",0],[KO,"c",.5],[ng(KO),"g",1],[ng(MI),"g",1.5]],8:[...nhieu(MI,"x",4,.2),...nhieu(KO,"x",8,.11,.3),...nhieu(ng(KO),"x",8,.11,.6)],9:[[MI,"c",0],[BM,"y",.4],[KO,"c",.8],[ng(KO),"g",1.2],[ng(MI),"g",1.6]],
10:[[K,"c",0],[KO,"c",.5]],11:nhieu(KO,"x",9,.12),12:[[K,"c",0],[FK,"g",.5],[KO,"g",.8]],13:[[GO,"g",0],[KO,"g",.4]],14:[...nhieu(GO,"x",8,.12),...nhieu(ng(GO),"x",8,.12,.3)],15:[[DN,"g",0],[GO,"g",.6],[KO,"g",.9]],
16:[[K,"g",0],[KO,"g",.6]],17:[[KO,"x",0],[ng(KO),"x",.7]],18:[[KO,"g",0],[BS,"g",.5],[ng(BS),"g",1]],19:[[K,"g",0],[KO,"g",.5],[ng(BS),"g",1]],20:[[KO,"g",0],[ng(BS),"g",.5],[ng(BS),"x",.8],[BS,"x",1.4]],21:[[K,"g",0],[KO,"g",.5],[ng(DS),"c",.9],[DS,"g",1.5]],
22:[[K,"g",0],[K,"g",.3],[MI,"c",.2],[KO,"g",.8]],23:[...nhieu(K,"x",9,.1),[KO,"g",1]],24:[[KR,"g",0],[K,"g",.3],[K,"g",.5],[K,"c",.7],[KO,"g",.8],[KO,"g",1],[KO,"c",1.2]],
25:[[DB,"g",0],[DB,"c",.5]],26:nhieu(DB,"x",9,.11),27:[[DB,"g",0],[DB,"c",.35],[DB,"y",.7]],
28:[[KR,"g",0],[DB,"c",.3],[K,"g",.4],[KO,"g",.9],[ng(DS),"c",1],[DS,"g",1.5],[ng(BS),"g",1.2],[DN,"g",.6],[GO,"g",1],[FK,"g",.7],[MI,"c",1.6],[BM,"y",1.8],[ng(KO),"g",2],[ng(MI),"g",2.3]]},
VUNG:[],
KH:{1:[10,240,1010,790]},
KYHIEU:[["nguoi","Lan"],["banhrang","Máy chạy thử"],["maychu","Máy chủ Git"],["thumuc","Bản chép"],["dothi","Kho object"],["goi","Gói"],["bitmap","Bitmap"],["rebanh","Fork dùng chung"],["bac","Dọn theo bậc"],["banba","Nhiều bản"],["bophieu","Đa số"],["khoanhanh","Khóa nhánh"],["tru","Một MySQL"],["mien","Tách miền"]],
hinh:({el,C,D,R,tru,luc})=>({
 nguoi:g=>{C(g,-10,-26,16);D(g,"M-44 32C-42 2 22 2 24 32Z");D(g,"M26 -24L14 -12L26 0M40 -24L52 -12L40 0","n vg");C(g,-10,18,5,"d")},
 banhrang:g=>{C(g,0,0,26);for(let i=0;i<8;i++){const a=i*Math.PI/4;D(g,`M${Math.round(28*Math.cos(a))} ${Math.round(28*Math.sin(a))}L${Math.round(42*Math.cos(a))} ${Math.round(42*Math.sin(a))}`,"n")}D(g,"M-6 -11L12 0L-6 11Z","d")},
 maychu:g=>{[-46,-14,18].forEach((y,i)=>{R(g,-50,y,100,28,6);C(g,-36,y+14,4,"d");D(g,`M2 ${y+14}H36`,i==1?"n vg":"n")})},
 thumuc:g=>{for(const o of[14,0])D(g,`M${-46+o} ${-30-o+14}H${-14+o}L${-6+o} ${-20-o+14}H${34+o}V${30-o+14}H${-46+o}Z`);D(g,"M-34 14H10","n vg");C(g,-34,30,4,"d")},
 dothi:g=>{D(g,"M-34 -32L0 -8M0 -8L34 -32M0 -8V28M-34 -32V24M34 -32V24M0 28L-34 24","n");C(g,-34,-32,11);C(g,34,-32,11,"d");C(g,0,-8,11);C(g,0,30,11);C(g,-34,26,11,"d");C(g,34,26,11);D(g,"M-20 46H20","n vg")},
 goi:g=>{D(g,"M0 -46L42 -24V22L0 46L-42 22V-24Z");D(g,"M-42 -24L0 -2L42 -24M0 -2V46","n");D(g,"M-22 -35L20 -13","n vg");C(g,22,10,6,"d")},
 bitmap:g=>{R(g,-50,-38,100,76,6);for(let y=0;y<3;y++)for(let x=0;x<5;x++)R(g,-42+x*17.5,-30+y*22,13,16,2,(x*7+y*5)%3==0?"d":"k");D(g,"M-36 46H36","n vg")},
 rebanh:g=>{C(g,-28,-32,10,"d");C(g,-28,32,10);C(g,30,-10,10);D(g,"M-28 -22V22M-28 14C-28 -2 30 16 30 0","n");D(g,"M30 -44V-28M22 -36H38","n vg")},
 bac:g=>{R(g,-50,10,46,34,4);R(g,-50,-14,0,0,0);R(g,4,24,24,20,3,"d");R(g,36,32,14,12,2);D(g,"M-46 -6C-20 -34 14 -24 34 8","n");D(g,"M24 4L35 10L40 -2","n vg")},
 banba:g=>{tru(g,-32,-14,40,46,7);tru(g,32,-14,40,46,7);tru(g,0,24,40,46,7);D(g,"M-10 30H10","n vg")},
 bophieu:g=>{for(const[x,o]of[[-36,1],[0,1],[36,0]]){C(g,x,-22,14,o?"k":"k");o?D(g,`M${x-6} -22L${x-1} -16L${x+7} -28`,"n vg"):D(g,`M${x-5} -27L${x+5} -17M${x+5} -27L${x-5} -17`,"n")}D(g,"M-46 10H46M0 10V26","n");R(g,-26,26,52,18,4,"d")},
 khoanhanh:g=>{D(g,"M-46 -28H10M-46 4H10M-46 36H10","n");for(const[y,c]of[[-28,"d"],[4,"k"],[36,"d"]]){R(g,14,y-9,30,20,4,c);D(g,`M21 ${y-9}V${y-14}C21 ${y-22} 37 ${y-22} 37 ${y-14}V${y-9}`,"n")}D(g,"M-46 46H-20","n vg")},
 tru:g=>tru(g,0,0,100,108,14),
 mien:g=>{tru(g,-34,-20,36,40,6);tru(g,34,-20,36,40,6);tru(g,-34,30,36,40,6);tru(g,34,30,36,40,6);D(g,"M0 -46V50M-50 6H50","n vg");C(g,-34,-14,5,"d")}})
}})();
