/* Bản vẽ bài 2.7 Google Spanner. Nghĩa của từng trường: xem nguon/7-1-stripe/ban-ve.js và BAN-GIAO.md */
const BAI=(()=>{
const ng=d=>{let x=0,y=0;const p=[];for(const[,c,a,b]of d.matchAll(/([MLHV])(-?\d+)(?: (-?\d+))?/g)){if(c=="H")x=+a;else if(c=="V")y=+a;else{x=+a;y=+b}p.push(x+" "+y)}return"M"+p.reverse().join("L")};
const nhieu=(d,k,n,b=.15,t=0,h=1)=>Array.from({length:n},(_,i)=>[d,k,t+i*b,h]);
const A="M196 620H324",B="M456 620H574",C="M706 620H824",CH="M390 484V556",HD="M640 484V556",HP="M390 806V734",TT="M130 806V734",CO="M196 870H324",CP="M130 484V556",GA="M890 806V734",LD="M890 484V556";
return{
CHON:"tt",TOAN:[-15,235,1060,850],
/* id: [ký hiệu, tên, nhịp vào, nhịp ra, [[nhịp,x,y]…], lời giải thích, sinh từ bài toán, loại nguồn] */
N:{
 app:["appgd","App",0,99,[[0,130,620]],"Gửi SQL và giao dịch, như với một database thường.","mọi bài toán","Bài báo 2013"],
 sql:["cuasql","Cửa SQL",0,99,[[0,390,620]],"Biết dòng nào nằm ở nhóm nào, gửi tới đúng trưởng nhóm.","mọi bài toán","Bài báo 2013"],
 my:["mysqlc","MySQL",0,2,[[0,640,620]]],
 nhom:["nhomtablet","Trưởng nhóm",3,99,[[0,640,620]],"Giữ một khúc dữ liệu và bảng khóa của khúc đó.","1","Bài báo 2013"],
 chia:["tuchia","Dời ngầm",3,99,[[0,390,370]],"Cắt và dời từng cụm dòng sang nhóm khác mà không phải dừng.","1","Bài báo 2013"],
 ban:["nambban","Các bản sao",6,99,[[0,890,620]],"Ba hay năm bản ở nhiều nơi. Đa số ghi xong mới tính.","2","Bài báo 2013"],
 hd:["hopdong","Hợp đồng",9,99,[[0,640,370]],"Trưởng được làm trưởng 10 giây, rồi phải xin gia hạn.","3","Bài báo 2013"],
 hp:["haipha","Hai pha",12,99,[[0,390,870]],"Nhiều nhóm cùng chốt một giao dịch, mỗi lời hứa nằm ở đa số.","4","Bài báo 2013"],
 tt:["truetime","TrueTime",15,99,[[0,130,870]],"Không nói mấy giờ. Nói: chắc chắn trong khoảng này.","5","Bài báo 2013"],
 cho:["choqua","Chờ rồi báo",18,99,[[0,640,870]],"Giữ câu trả lời tới khi giờ đã ghi chắc chắn trôi qua.","6","Bài báo 2013"],
 cp:["banchup","Bản chụp",21,99,[[0,130,370]],"Đọc cả database ở đúng một thời điểm, không khóa ai.","7","Bài báo 2013"],
 gan:["bangan","Đọc gần",24,99,[[0,890,870]],"Hỏi bản sao gần nhất, nếu nó đã theo kịp giờ cần đọc.","8","Bài báo 2013"],
 ld:["hengio","Hẹn giờ đổi",27,99,[[0,890,370]],"Mọi nhóm cùng đổi cấu trúc bảng vào một giờ đã hẹn.","9","Bài báo 2013"]},
/* [đường, nhịp vào, nhịp ra, loại] */
E:[[A,0,99,"d"],[B,0,99,"d"],[CH,3,99,"b"],[C,6,99,"d"],[HD,9,99,"b"],[HP,12,99,"b"],[TT,15,99,"b"],["M640 806V734",18,99,"b"],[CP,21,99,"b"],[GA,24,99,"b"],[LD,27,99,"b"]],
LOI:{2:[640,620],5:[640,620],8:[640,620],11:[390,620],14:[640,620],17:[390,620],20:[640,620],23:[890,620],26:[640,620]},
CHAY:{0:[[A,"g",0],[B,"g",.5],[A,"g",.9],[B,"g",1.4]],1:[[A,"g",0],[B,"g",.5],[A,"g",.7],[B,"g",1.2]],2:[...nhieu(A,"g",3,.2),...nhieu(B,"x",7,.15,.3)],3:[[CH,"y",0],[A,"g",.1],[CH,"y",.5],[B,"g",.7],[B,"g",1]],
4:[[A,"g",0],[B,"g",.5],[ng(B),"g",.9]],5:[[A,"g",0],[B,"x",.5],[B,"x",.9],[ng(B),"x",1.3]],6:[[A,"g",0],[B,"g",.5],...nhieu(C,"g",4,.12,.9),...nhieu(ng(C),"c",2,.15,1.5)],
7:[[A,"c",0],[B,"c",.4],[C,"c",.8],[ng(C),"c",1.2]],8:[[A,"c",0],[B,"c",.4],...nhieu(C,"x",3,.2,.8),...nhieu(ng(C),"x",2,.3,1.5)],9:[[HD,"y",0],[A,"c",.1],[B,"c",.5],[ng(B),"g",.9],[HD,"y",1]],
10:[[A,"g",0],[B,"g",.5],[B,"g",.8],[C,"g",1]],11:[[A,"g",0],[B,"g",.4],[B,"x",.9],[B,"x",1.3]],12:[[HP,"y",0],[A,"g",.1],[HP,"y",.5],...nhieu(B,"g",3,.15,.6),...nhieu(C,"g",4,.1,1)],
13:[[A,"g",0],[B,"g",.5],[C,"g",.9]],14:[[A,"g",0],[B,"g",.5],[ng(B),"x",1],[A,"g",.8],[ng(B),"x",1.5]],15:[[TT,"y",0],[TT,"y",.5],[A,"g",.3],[B,"g",.8],[C,"g",1.2]],
16:[[TT,"y",0],[A,"g",.2],[B,"g",.7],[ng(B),"g",1.2]],17:[[A,"g",0],[B,"g",.3],[ng(B),"g",.6],[A,"g",.9],[B,"x",1.2],[ng(B),"x",1.6]],18:[["M640 806V734","y",0],[A,"g",.1],[B,"g",.5],["M640 806V734","y",.8],[ng(B),"g",1.5]],
19:[[A,"c",0],[B,"c",.5],[B,"c",.8]],20:[[A,"c",0],[B,"c",.4],[A,"g",.6],[B,"x",1],[B,"x",1.3]],21:[[CP,"y",0],[A,"c",.2],[B,"c",.6],[A,"g",.8],[B,"g",1.2],[C,"g",1.5]],
22:[[A,"c",0,2],[B,"c",.8,2]],23:[[A,"c",0,2],[B,"c",.5,2],[C,"x",1,2],[ng(C),"x",1.6,2]],24:[[GA,"y",0],[A,"c",.1],[GA,"y",.5],[ng(C),"g",.6],[GA,"y",.9]],
25:[[A,"y",0],[B,"y",.5],[A,"g",.8]],26:[[A,"y",0],...nhieu(B,"x",8,.15,.4)],27:[[LD,"y",0],[LD,"y",.5],[A,"g",.2],[B,"g",.7],[C,"g",1.1]],
28:[[CP,"y",.1],[TT,"y",0],[A,"g",.2],[CH,"y",.5],[HP,"y",.5],[HD,"y",.8],["M640 806V734","y",1.3],...nhieu(B,"g",3,.12,.7),...nhieu(C,"g",4,.1,1),[GA,"y",1.4],[LD,"y",1.4],[ng(B),"g",1.8]]},
VUNG:[],
KH:{1:[10,240,1010,790]},
KYHIEU:[["appgd","App"],["cuasql","Cửa SQL"],["mysqlc","MySQL"],["nhomtablet","Trưởng nhóm"],["tuchia","Dời ngầm"],["nambban","Các bản sao"],["hopdong","Hợp đồng"],["haipha","Hai pha"],["truetime","TrueTime"],["choqua","Chờ rồi báo"],["banchup","Bản chụp"],["bangan","Đọc gần"],["hengio","Hẹn giờ đổi"]],
hinh:({el,C,D,R,tru,luc})=>({
 appgd:g=>{R(g,-50,-38,100,76,6);D(g,"M-50 -20H50","n");C(g,-40,-29,3,"d");D(g,"M-28 -2H22L12 -11M28 18H-22L-12 27","n vg")},
 cuasql:g=>{D(g,"M0 -46L42 0L0 46L-42 0Z","n");D(g,"M-18 0H16M6 -10L16 0L6 10","n vg");C(g,0,-28,4,"d");C(g,0,28,4,"d")},
 mysqlc:g=>{tru(g,0,0,100,108,14);D(g,"M0 -24V40","n vg");D(g,"M-30 8H-10M10 8H30","n")},
 nhomtablet:g=>{tru(g,0,0,100,108,14);for(let y=0;y<3;y++)R(g,-32,-18+y*20,64,13,2,y==1?"d":"k");D(g,"M-20 -12H8M-20 28H8","n vg")},
 tuchia:g=>{R(g,-52,-30,40,60,4);R(g,12,-30,40,60,4);for(let y=0;y<3;y++)R(g,-45,-22+y*17,26,11,2,y==1?"d":"k");R(g,19,-5,26,11,2,"d");D(g,"M-14 44H14M5 36L14 44L5 52","n vg")},
 nambban:g=>{for(const[x,y]of[[0,-32],[32,-8],[20,30],[-20,30],[-32,-8]])C(g,x,y,12,x==0||Math.abs(x)==32?"d":"k");D(g,"M10 -24L22 -16M30 4L25 18M-8 30H8M-25 18L-30 4M-22 -16L-10 -24","n vg")},
 hopdong:g=>{R(g,-34,-46,68,92,5);D(g,"M-22 -30H22M-22 -16H22M-22 -2H6","n");D(g,"M-22 30C-14 14 -8 40 0 26S14 30 22 24","n vg");C(g,18,6,7,"d")},
 haipha:g=>{for(const x of[-34,34]){R(g,x-16,-40,32,26,3);R(g,x-16,14,32,26,3,"d")}D(g,"M-34 -10V10M34 -10V10M-14 -27H14M-14 27H14","n vg");D(g,"M-40 -27L-35 -22L-27 -33M28 -27L33 -22L41 -33","n")},
 truetime:g=>{C(g,0,-8,34);D(g,"M0 -8V-30","n");D(g,"M0 -8L15 -32A28 28 0 0 1 27 -14Z","d");D(g,"M-34 42H34M-34 35V49M34 35V49","n vg")},
 choqua:g=>{D(g,"M-28 -44H28M-28 44H28M-22 -44C-22 -14 -4 -10 -4 0S-22 14 -22 44M22 -44C22 -14 4 -10 4 0S22 14 22 44","n");D(g,"M-12 -24H12L0 -8Z","d");D(g,"M-14 38C-10 24 10 24 14 38Z","d");D(g,"M36 -8L46 0L36 8","n vg")},
 banchup:g=>{R(g,-46,-28,92,64,7);R(g,-16,-40,32,12,3,"k");C(g,0,4,21);C(g,0,4,9,"d");D(g,"M28 -16H36","n vg")},
 bangan:g=>{D(g,"M0 44C-24 14 -32 2 -32 -14A32 32 0 0 1 32 -14C32 2 24 14 0 44Z","n");C(g,0,-14,13,"d");D(g,"M-44 44H-16M16 44H44","n vg")},
 hengio:g=>{R(g,-44,-36,88,76,5);D(g,"M-44 -16H44M-24 -46V-28M24 -46V-28","n");R(g,-32,-6,16,14,2,"k");R(g,-8,-6,16,14,2,"d");R(g,16,-6,16,14,2,"k");D(g,"M-28 26H28M19 18L28 26L19 34","n vg")}})
}})();
