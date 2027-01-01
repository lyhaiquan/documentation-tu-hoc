/* Bản vẽ bài 5.4 Dòng thời gian. Nghĩa của từng trường: xem nguon/7-1-stripe/ban-ve.js và BAN-GIAO.md */
const BAI=(()=>{
const ng=d=>{let x=0,y=0;const p=[];for(const[,c,a,b]of d.matchAll(/([MLHV])(-?\d+)(?: (-?\d+))?/g)){if(c=="H")x=+a;else if(c=="V")y=+a;else{x=+a;y=+b}p.push(x+" "+y)}return"M"+p.reverse().join("L")};
const A="M196 620H324",B="M456 620H574",G="M824 620H706",K0="M956 620H1074",H="M1074 620H956",Q="M1324 620H1206",CD0="M890 484V556",CD="M1390 484V556",KT="M1324 585H1270V370H1206",TD="M890 484V556",ND="M390 556V235H1140V306",
 SN="M1390 806V734",CO="M890 806V734",SAO="M430 556V370H574",CT="M130 556V484",LO="M390 734V870H574",PH="M390 734V870H196";
const nhieu=(d,k,n,b=.15,t=0,h=1)=>Array.from({length:n},(_,i)=>[d,k,t+i*b,h]);
return{
CHON:"hop",TOAN:[-10,215,1530,870],
/* id: [ký hiệu, tên, nhịp vào, nhịp ra, [[nhịp,x,y]…], lời giải thích, sinh từ bài toán, loại nguồn] */
N:{
 binh:["dienthoai","Máy Bình",0,99,[[0,130,620]],"Người đọc. Mở app là muốn thấy ngay 20 tin đáng xem.","mọi bài toán","Mô tả chung"],
 doc:["maychu","Dịch vụ đọc",0,99,[[0,390,620]],"Đọc hộp, trộn ngôi sao, lấy nội dung, lọc, chấm điểm rồi trả về.","1","DDIA; X, 2023: Home Mixer"],
 hop:["hop","Hộp của Bình",3,99,[[0,640,620]],"Danh sách tối đa 800 mã tin, nằm trong Redis, ba bản. Mất thì dựng lại được.","1, 3","DDIA; ghi lại từ bài nói 2012"],
 phat:["mayphat","Máy phát",6,99,[[0,890,620]],"Lấy từng khúc người theo dõi rồi chép mã tin vào hộp của họ.","2","DDIA, cách cắt khúc mình dựng lại"],
 hang:["hangdoi","Hàng đợi",6,99,[[0,1140,620]],"Giữ những việc chép chưa làm, để người đăng khỏi phải đợi.","2","Mình dựng lại"],
 dang:["maychu","Dịch vụ đăng",3,99,[[0,890,620],[5,890,620],[6,1390,620]],"Xin mã, ghi tin vào kho, bỏ việc vào hàng đợi, rồi báo xong.","mọi bài toán","Mô tả chung"],
 chi:["dienthoai","Máy Chi",3,99,[[0,890,370],[5,890,370],[6,1390,370]],"Người đăng tin. Có 75 người theo dõi, như mức trung bình năm 2012.","mọi bài toán","Mô tả chung"],
 kho:["khotin","Kho tin",0,99,[[0,640,620],[2,640,620],[3,1140,620],[5,1140,620],[6,1140,370]],"Bản gốc của mọi tin. Mỗi tin nằm đúng một chỗ, xóa thì đánh dấu ở đây.","1, 3, 8","DDIA"],
 theo:["dothi","Ai theo ai",6,99,[[0,890,370]],"Hỏi một người thì trả về danh sách những người theo dõi họ.","2","DDIA"],
 con:["condung","Ai còn dùng",12,99,[[0,890,870]],"Chỉ người mở app trong 30 ngày qua mới được giữ hộp.","4","Ghi lại từ bài nói 2012"],
 sao:["ngoisao","Tin ngôi sao",15,99,[[0,640,370]],"Mỗi người nổi tiếng một danh sách riêng, không chép đi đâu, cache thật khỏe.","5","DDIA"],
 ma:["dongho","Snowflake",18,99,[[0,1390,870]],"Cấp mã 64 bit từ giờ, số máy và số đếm, không hỏi máy nào khác.","6","Twitter, 2010"],
 tro:["contro","Con trỏ",21,99,[[0,130,370]],"Mã của tin cuối cùng đã thấy. Trang sau là những tin cũ hơn nó.","7","Snowflake 2010 nói tới cách hỏi theo mã"],
 loc:["boloc","Bộ lọc",24,99,[[0,640,870]],"Bỏ tin đã xóa, người bị chặn, tin riêng tư, ngay trước khi trả về.","8","X, 2023: visibility filters"],
 xep:["pheu","Xếp hạng",27,99,[[0,130,870]],"Mô hình nhẹ bỏ bớt, mô hình nặng chấm phần còn lại.","9","X, 2023: light ranker, heavy ranker"]},
/* [đường, nhịp vào, nhịp ra, loại] */
E:[[A,0,99,"d"],[B,0,99,"d"],[G,3,99,"d"],[K0,3,5,"d"],[CD0,3,5,"d"],[TD,6,99,"b"],[H,6,99,"d"],[Q,6,99,"d"],[CD,6,99,"d"],[KT,6,99,"d"],[ND,9,99,"b"],[CO,12,99,"b"],[SAO,15,99,"b"],[SN,18,99,"b"],[CT,21,99,"b"],[LO,24,99,"b"],[PH,27,99,"b"]],
LOI:{2:[640,620],5:[890,620],8:[640,620],11:[640,620],14:[890,620],17:[1390,620],20:[130,620],23:[640,620],26:[390,620]},
/* nhịp: [[đường, loại chấm y|g|t|c|x, trễ giây, dừng ở (0..1)]…] */
CHAY:{0:[[A,"y",0],[B,"y",.5],[ng(B),"g",1.1],[ng(A),"g",1.6]],1:[[A,"y",0],[B,"y",.5],[ng(B),"g",1.1],[ng(A),"g",1.6]],2:[[A,"y",0],...nhieu(B,"x",12,.08,.5),[ng(A),"g",2.2]],
3:[[CD0,"y",0],[K0,"y",.4],[G,"c",.5],[A,"y",1.4],[B,"y",1.7],[ng(B),"g",2],[ng(A),"g",2.4]],4:[[CD0,"y",0],[K0,"y",.4],...nhieu(G,"c",4,.12,.5),[ng(CD0),"g",1.6]],5:[[CD0,"y",0],...nhieu(G,"x",16,.11,.4)],
6:[[CD,"y",0],[Q,"y",.5],[ng(CD),"g",.6],[TD,"c",1],[H,"y",1],...nhieu(G,"c",5,.12,1.5)],7:[[H,"y",0],...nhieu(G,"y",4,.15,.5)],8:[...nhieu(G,"x",12,.13)],
9:[[A,"y",0],[B,"y",.4],[ng(B),"c",.8],[ND,"c",1.2],[ng(ND),"g",2.2],[ng(A),"g",3.2]],10:[...nhieu(G,"c",6,.2)],11:[...nhieu(G,"x",10,.14)],12:[[CO,"g",0],[TD,"c",.1],...nhieu(G,"c",3,.25,.7)],
13:[[H,"y",0],...nhieu(G,"c",8,.1,.5)],14:[[TD,"x",0],...nhieu(G,"x",14,.09,.3)],15:[[A,"y",0],[B,"y",.4],[SAO,"c",.4],[ng(B),"c",1],[ng(SAO),"c",1.1],[ng(A),"g",1.9]],
16:[[CD,"y",0],[KT,"y",.5]],17:[...nhieu(CD,"x",8,.13),...nhieu(KT,"x",2,.5,.6)],18:[[CD,"y",0],[SN,"g",.3],[KT,"y",.9],[Q,"y",.9]],
19:[[A,"y",0],[B,"y",.4],[ng(B),"c",.8],[ng(A),"g",1.3]],20:[...nhieu(G,"y",3,.2),[A,"y",.6],[ng(B),"x",1],[ng(A),"x",1.4],[ng(A),"x",1.6]],21:[[CT,"g",0],[A,"c",.5],[B,"c",.9],[ng(B),"c",1.3],[ng(A),"g",1.7]],
22:[...nhieu(G,"c",5,.2)],23:[...nhieu(G,"x",12,.12)],24:[[ng(B),"c",0],[ng(B),"x",.2],[LO,"c",.6],[LO,"x",.8],[ng(LO),"g",1.7],[ng(A),"g",2.5]],
25:[[ng(B),"c",0],[ng(A),"g",.5]],26:[...nhieu(ng(B),"x",10,.1),[ng(A),"x",1.6]],27:[...nhieu(ng(B),"c",6,.08),...nhieu(PH,"c",4,.1,.6),[ng(PH),"g",1.9],[ng(A),"g",2.8]],
28:[[CD,"y",0],[SN,"g",.1],[KT,"y",.6],[Q,"y",.6],[H,"y",1.1],[TD,"c",1.1],[CO,"g",1.1],...nhieu(G,"c",3,.15,1.6),[A,"y",2.2],[B,"y",2.6],[SAO,"c",2.6],[ND,"c",3],[LO,"c",3.4],[PH,"c",3.6],[ng(A),"g",4.6]]},
VUNG:[],
KH:{1:[10,390,760,460],3:[270,240,990,540],4:[510,240,760,540],6:[750,240,760,540],7:[510,240,760,540],9:[10,200,1010,560],10:[510,440,760,560],13:[510,240,760,540],15:[10,240,1010,540],16:[1010,240,500,760],19:[10,240,760,540],22:[270,440,760,560],24:[270,440,760,560],25:[10,440,760,560]},
KYHIEU:[["dienthoai","Điện thoại"],["maychu","Dịch vụ"],["hop","Hộp mã tin"],["mayphat","Máy phát"],["hangdoi","Hàng đợi"],["khotin","Kho tin"],["dothi","Ai theo ai"],["condung","Ai còn dùng"],["ngoisao","Tin ngôi sao"],["dongho","Snowflake"],["contro","Con trỏ"],["boloc","Bộ lọc"],["pheu","Xếp hạng"]],
hinh:({el,C,D,R,tru,luc})=>({
 dienthoai:g=>{R(g,-32,-54,64,108,12);D(g,"M-10 -43H10","n");R(g,-20,-28,40,12,3,"d");D(g,"M-20 -4H20M-20 10H12","n");D(g,"M-20 26H20","n vg");C(g,0,42,3,"d")},
 hop:g=>{R(g,-54,-44,108,88,8);D(g,"M-54 -14H54M-54 14H54","n");[-29,0,29].forEach((y,i)=>{R(g,-42,y-7,14,14,3,i?"k n2":"d");D(g,`M-16 ${y}H${38-i*10}`,i?"n":"n vg")})},
 mayphat:g=>{C(g,-30,0,18,"d");[[-34],[0],[34]].forEach(([y])=>{D(g,`M-12 0L26 ${y}`,"n");R(g,26,y-11,26,22,4)})},
 khotin:g=>{tru(g,-8,0,76,84,12);R(g,14,4,42,36,6);D(g,"M22 16H48M22 28H40","n vg")},
 dothi:g=>{[[0,-36],[40,-4],[24,40],[-24,40],[-40,-4]].forEach(([x,y],i)=>{D(g,`M0 4L${x} ${y}`,i%2?"n vg":"n")});[[0,-36],[40,-4],[24,40],[-24,40],[-40,-4]].forEach(([x,y])=>C(g,x,y,10));C(g,0,4,13,"d")},
 condung:g=>{R(g,-50,-42,100,88,8);D(g,"M-50 -18H50M-24 -52V-34M24 -52V-34","n");[[-30,0],[-10,0],[10,0],[30,0],[-30,24],[-10,24]].forEach(([x,y],i)=>R(g,x-6,y-6,12,12,2,i<4?"k n2":"d"));D(g,"M10 24L18 32L36 14","n vg")},
 ngoisao:g=>{const p=[];for(let i=0;i<10;i++){const r=i%2?22:50,a=-Math.PI/2+i*Math.PI/5;p.push((r*Math.cos(a)).toFixed(1)+" "+(r*Math.sin(a)+4).toFixed(1))}D(g,"M"+p.join("L")+"Z");C(g,0,4,9,"d")},
 contro:g=>{R(g,-50,-46,100,92,8);D(g,"M-34 -28H34M-34 -10H34","n");D(g,"M-50 8H50","n vg");D(g,"M-34 26H34","n");D(g,"M62 8L50 0V16Z","n");C(g,-38,8,6,"d")},
 boloc:g=>{R(g,-52,-46,104,92,10);D(g,"M-52 -16H52M-52 16H52","n");[[-31,1],[0,0],[31,1]].forEach(([y,t])=>{if(t)D(g,`M-34 ${y}L-27 ${y+7}L-14 ${y-7}`,"n vg");else D(g,`M-32 ${y-6}L-18 ${y+6}M-18 ${y-6}L-32 ${y+6}`,"n");D(g,`M0 ${y}H36`,"n")})},
 pheu:g=>{D(g,"M-52 -46H52L16 0V30L-16 46V0Z");D(g,"M-34 -24H34","n vg");C(g,-20,-36,4,"d");C(g,0,-36,4,"d");C(g,20,-36,4,"d");C(g,0,14,6,"d")}})
}})();
