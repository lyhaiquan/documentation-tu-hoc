/* Bản vẽ bài 5.5 Memcache và TAO. Nghĩa của từng trường: xem nguon/7-1-stripe/ban-ve.js và BAN-GIAO.md */
const BAI=(()=>{
const ng=d=>{let x=0,y=0;const p=[];for(const[,c,a,b]of d.matchAll(/([MLHV])(-?\d+)(?: (-?\d+))?/g)){if(c=="H")x=+a;else if(c=="V")y=+a;else{x=+a;y=+b}p.push(x+" "+y)}return"M"+p.reverse().join("L")};
const A="M196 620H324",B="M456 620H574",B2="M456 620H1074",M="M390 556V370H574",PH="M390 734V870H574",CS="M390 734V870H196",GU="M706 370H824",CK="M390 556V235H1390V306",SQ="M1140 556V484",XM="M1140 306V235H640V306",XC="M1206 370H1324",
 RS="M1206 620H1324",WX="M1390 806V734",DX="M1324 870H1206",TD="M706 620H1074",T1="M706 620H824",T2="M956 620H1074";
const nhieu=(d,k,n,b=.15,t=0,h=1)=>Array.from({length:n},(_,i)=>[d,k,t+i*b,h]);
return{
CHON:"mc",TOAN:[-15,215,1540,870],
/* id: [ký hiệu, tên, nhịp vào, nhịp ra, [[nhịp,x,y]…], lời giải thích, sinh từ bài toán, loại nguồn] */
N:{
 khach:["manhinh","Trang của An",0,99,[[0,130,620]],"Trang chủ của một người. Mỗi người thấy một trang khác nhau nên không cất sẵn cả trang được.","mọi bài toán","Mô tả chung"],
 web:["maychu","Web server",0,99,[[0,390,620]],"Ghép trang từ hàng trăm món dữ liệu. Không giữ gì giữa hai yêu cầu.","mọi bài toán","Facebook, 2013"],
 mc:["ram","Memcache",3,99,[[0,640,370]],"Một bảng tra khổng lồ trong RAM, chia ra hàng trăm máy. Mất thì lấy lại từ database.","1, 2","Facebook, 2013"],
 db:["db","MySQL",0,99,[[0,640,620],[15,640,620],[16,1140,620]],"Bản gốc của mọi thứ. Mọi khối khác tồn tại để nó bớt việc.","mọi bài toán","Facebook, 2013"],
 phieu:["phieu","Phiếu",9,99,[[0,640,870]],"Số 64 bit phát cho người đầu tiên hỏi trượt. Chỉ người cầm phiếu còn hạn mới được đặt giá trị vào cache.","3","Facebook, 2013: lease"],
 cs:["cuaso","Cửa sổ hỏi",12,99,[[0,130,870]],"Giới hạn số câu hỏi đang bay cùng lúc, tự nới ra và co lại.","4","Facebook, 2013"],
 gu:["duphong","Máy dự phòng",15,99,[[0,890,370]],"Khoảng 1% số máy, ngồi không. Máy chính chết thì nó đỡ thay trong vài phút.","5","Facebook, 2013: Gutter"],
 ck:["ram","Cụm khác",16,99,[[0,1390,370]],"Một cụm web và cache khác trong cùng vùng, cất bản sao của cùng dữ liệu.","6","Facebook, 2013"],
 sq:["nhatky","Đọc nhật ký",18,99,[[0,1140,370]],"Đọc nhật ký của MySQL, rút ra các khóa cần xóa, gửi cho mọi cụm.","6","Facebook, 2013: mcsqueal"],
 xa:["db","Bản sao xa",19,99,[[0,1390,620]],"Bản sao MySQL ở vùng khác, chỉ đọc, luôn trễ hơn bản chính một chút.","7","Facebook, 2013"],
 wx:["maychu","Web xa",19,99,[[0,1390,870]],"Web server ở vùng khác, phục vụ người ở gần đó.","7","Facebook, 2013"],
 dau:["codau","Dấu",21,99,[[0,1140,870]],"Cắm trước khi ghi. Còn dấu nghĩa là bản sao ở đây có thể cũ, phải hỏi vùng chính.","7","Facebook, 2013: remote marker"],
 tao:["dothi","TAO, lớp đọc",24,99,[[0,640,620]],"Cache hiểu điểm và cạnh. Web server hỏi nó, không tự lo cache nữa.","8","Facebook, 2013: follower"],
 dan:["vuongmien","Lớp dẫn",27,99,[[0,890,620]],"Mọi lượt ghi và lượt đọc trượt đều qua đây. Chỉ nó nói chuyện với MySQL.","9","Facebook, 2013: leader"]},
/* [đường, nhịp vào, nhịp ra, loại] */
E:[[A,0,99,"d"],[B,0,15,"d"],[B2,16,23,"d"],[M,3,99,"d"],[PH,9,99,"b"],[CS,12,99,"b"],[GU,15,99,"b"],[CK,16,17,"b"],[SQ,18,99,"b"],[XM,18,99,"b"],[XC,18,99,"b"],[RS,19,99,"d"],[WX,19,99,"d"],[DX,21,99,"b"],[B,24,99,"d"],[TD,24,26,"d"],[T1,27,99,"d"],[T2,27,99,"d"]],
LOI:{2:[640,620],5:[640,370],8:[640,620],11:[390,620],14:[640,370],17:[1390,370],20:[1390,870],23:[640,370],26:[1140,620]},
/* nhịp: [[đường, loại chấm y|g|t|c|x, trễ giây, dừng ở (0..1)]…] */
CHAY:{0:[[A,"y",0],[B,"y",.5],[ng(B),"g",1],[ng(A),"g",1.5]],1:[[A,"y",0],...nhieu(B,"y",5,.12,.5),...nhieu(ng(B),"g",5,.12,1.1),[ng(A),"g",2.2]],2:[...nhieu(A,"y",4,.2),...nhieu(B,"x",16,.08,.4)],
3:[[A,"y",0],[M,"y",.5],[ng(M),"g",1.1],[ng(A),"g",1.8],[M,"y",.8],[B,"y",1.6],[ng(B),"c",2],[M,"c",2.5]],4:[[A,"y",0],[B,"c",.5],[M,"c",1.1]],5:[[B,"c",0],[B,"y",.25],[M,"y",.8],[M,"x",1.2]],6:[[A,"y",0],[B,"y",.5],[M,"x",1.1]],
7:[[M,"y",0],[ng(M),"x",.6],[B,"y",1.3],[ng(B),"c",1.8],[M,"c",2.3]],8:[...nhieu(M,"y",6,.08),...nhieu(ng(M),"x",6,.08,.7),...nhieu(B,"x",10,.08,1.3)],9:[...nhieu(M,"y",4,.1),[PH,"g",.9],[B,"y",1.5],[ng(B),"c",1.9],[M,"c",2.4],...nhieu(ng(M),"g",3,.12,3.1)],
10:[...nhieu(M,"y",3,.9),...nhieu(ng(M),"g",3,.9,.5)],11:[...nhieu(M,"y",12,.03),...nhieu(ng(M),"x",12,.03,.8)],12:[[CS,"g",0],...nhieu(M,"y",4,.1,.4),...nhieu(ng(M),"g",4,.1,1),...nhieu(M,"y",4,.1,1.7),...nhieu(ng(M),"g",4,.1,2.3)],
13:[...nhieu(M,"y",3,.3),[B,"y",1.4]],14:[...nhieu(M,"x",5,.15),...nhieu(B,"x",10,.1,.7)],15:[...nhieu(M,"y",3,.25),...nhieu(GU,"y",3,.25,.6),...nhieu(ng(GU),"g",3,.25,1.2)],
16:[[B2,"y",0],[M,"x",.8],[CK,"x",.8]],17:[...nhieu(CK,"x",12,.12),[M,"x",.3]],18:[[B2,"y",0],[SQ,"c",1],[XM,"x",1.6],[XC,"x",1.6]],
19:[[B2,"y",0],[RS,"c",1],[WX,"y",1.6],[ng(WX),"g",2.1]],20:[[WX,"y",0],[ng(WX),"x",.5],[RS,"c",1.6]],21:[[DX,"g",0],[ng(RS),"y",.6],[ng(WX),"g",.6],[RS,"c",1.4],[ng(DX),"g",2.1]],
22:[[M,"y",0],...nhieu(ng(M),"c",4,.1,.6),...nhieu(M,"c",4,.1,1.5)],23:[...nhieu(ng(M),"c",8,.08),...nhieu(M,"x",8,.08,1)],24:[[B,"y",0],[ng(B),"g",.5],[TD,"y",1]],
25:[[B,"y",0],[TD,"y",.5],[ng(TD),"g",1.1],[ng(B),"g",1.7]],26:[...nhieu(TD,"x",10,.1),...nhieu(ng(TD),"x",4,.2,1.3)],27:[...nhieu(B,"y",3,.12),[T1,"y",.7],[T2,"y",1.2],[ng(T2),"c",1.7],[ng(T1),"c",2.2],...nhieu(ng(B),"g",3,.12,2.7)],
28:[[A,"y",0],[M,"y",.5],[ng(M),"g",1.1],[B,"y",.5],[T1,"y",1],[T2,"y",1.5],[SQ,"c",2],[XM,"x",2.5],[XC,"x",2.5],[RS,"c",2],[WX,"y",2.6],[DX,"g",2.9],[GU,"y",1.5],[ng(B),"g",2.1],[ng(A),"g",2.7]]},
VUNG:[],
KH:{1:[10,390,760,460],3:[10,240,760,540],9:[10,240,760,760],13:[270,240,760,540],16:[750,195,760,585],17:[750,195,760,585],19:[1010,440,500,560],22:[270,240,760,540],25:[510,240,760,540]},
KYHIEU:[["manhinh","Trang của người dùng"],["maychu","Web server"],["ram","Memcache"],["db","MySQL"],["phieu","Phiếu"],["cuaso","Cửa sổ hỏi"],["duphong","Máy dự phòng"],["nhatky","Đọc nhật ký"],["codau","Dấu"],["dothi","TAO"],["vuongmien","Lớp dẫn"]],
hinh:({el,C,D,R,tru,luc})=>({
 manhinh:g=>{R(g,-54,-46,108,92,8);D(g,"M-54 -24H54","n");C(g,-42,-35,4,"d");R(g,-42,-12,26,26,4,"d");D(g,"M-6 -8H42M-6 6H28","n");D(g,"M-42 30H42","n vg")},
 ram:g=>{R(g,-54,-36,108,60,6);[-36,-12,12,36].forEach((x,i)=>R(g,x-9,-24,18,30,3,i%2?"k n2":"d"));D(g,"M-42 24V40M-26 24V40M-10 24V40M10 24V40M26 24V40M42 24V40","n vg")},
 phieu:g=>{D(g,"M-52 -32H52V-10A12 12 0 0 0 52 14V36H-52V14A12 12 0 0 0 -52 -10Z");D(g,"M18 -32V36","n");D(g,"M-34 -10H4M-34 6H-8","n");C(g,34,2,6,"d")},
 cuaso:g=>{R(g,-52,-44,104,88,8);D(g,"M-38 -22H38M-38 22H38","n");R(g,-20,-14,40,28,4,"d");D(g,"M-28 0H-44M-38 -6L-44 0L-38 6M28 0H44M38 -6L44 0L38 6","n vg")},
 duphong:g=>{R(g,-50,-46,100,40,6);D(g,"M-34 -26H6","n");C(g,34,-26,5,"k n2");D(g,"M-50 14C-50 50 50 50 50 14","n vg");D(g,"M0 2V26M-8 18L0 27L8 18","n");C(g,0,42,4,"d")},
 nhatky:g=>{D(g,"M-44 -50H28L44 -34V50H-44Z");D(g,"M-28 -26H16M-28 -8H26M-28 10H6","n");C(g,18,20,15,"k n2");D(g,"M29 31L42 44","n vg");C(g,18,20,5,"d")},
 codau:g=>{D(g,"M-26 52V-50","n");D(g,"M-26 -48H40L24 -24L40 0H-26Z");D(g,"M-46 52H-4","n vg");C(g,0,-24,7,"d")},
 dothi:g=>{luc(g);[[-24,-16],[22,-22],[28,16],[-10,26]].forEach(([x,y],i)=>D(g,`M0 0L${x} ${y}`,i%2?"n vg":"n"));[[-24,-16],[22,-22],[28,16],[-10,26]].forEach(([x,y])=>C(g,x,y,8));C(g,0,0,9,"d")},
 vuongmien:g=>{luc(g);D(g,"M-28 20L-32 -14L-12 2L0 -24L12 2L32 -14L28 20Z","n");D(g,"M-26 30H26","n vg");C(g,0,10,5,"d")}})
}})();
