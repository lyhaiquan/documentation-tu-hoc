/* Bản vẽ bài 1.2 Từ một máy tới một triệu người. Nghĩa của từng trường: xem nguon/7-1-stripe/ban-ve.js và BAN-GIAO.md */
const BAI=(()=>{
const ng=d=>{let x=0,y=0;const p=[];for(const[,c,a,b]of d.matchAll(/([MLHV])(-?\d+)(?: (-?\d+))?/g)){if(c=="H")x=+a;else if(c=="V")y=+a;else{x=+a;y=+b}p.push(x+" "+y)}return"M"+p.reverse().join("L")};
const nhieu=(d,k,n,b=.15,t=0,h=1)=>Array.from({length:n},(_,i)=>[d,k,t+i*b,h]);
const A="M196 620H324",L="M456 620H824",B="M456 620H574",C="M706 620H824",NL="M130 484V556",PH="M390 734V806",SA="M890 556V484",AN="M196 370H324",HD="M456 650H515V870H574",SH="M890 734V806",VU="M824 370H706";
return{
CHON:"app",TOAN:[-15,235,1060,850],
/* id: [ký hiệu, tên, nhịp vào, nhịp ra, [[nhịp,x,y]…], lời giải thích, sinh từ bài toán, loại nguồn] */
N:{
 nguoi:["nguoidung","Người dùng",0,99,[[0,130,620],[5,130,620],[6,130,370]],"Ban đầu là vài bạn bè. Cuối bài là một triệu.","mọi bài toán","Mô tả chung"],
 may:["motmay","Một máy",0,2,[[0,390,620]]],
 app:["mayapp","Máy app",3,99,[[3,390,620]],"Chạy code. Không giữ gì của riêng mình, nên thêm bớt thoải mái.","1","Sách của Alex Xu, tự đo"],
 db:["khodl","Database",3,99,[[3,890,620]],"Giữ bản gốc của mọi thứ. Có máy riêng, ổ riêng.","1","Sách của Alex Xu, tự đo"],
 lb:["chiatai","Chia tải",6,99,[[6,130,620]],"Nhận lời gọi, đưa cho máy app còn sống.","2","Sách của Alex Xu, tự đo"],
 phien:["thekhach","Phiên",9,99,[[0,390,870]],"Ai đang đăng nhập. Không được nằm trong RAM của riêng máy nào.","3","Sách của Alex Xu, tự đo"],
 cache:["bonho","Cache",12,99,[[0,640,620]],"Câu trả lời vừa tính xong, giữ lại vài chục giây.","4","Sách của Alex Xu, tự đo"],
 sao:["bansao","Bản sao",15,99,[[0,890,370]],"Chép theo database chính. Chỉ cho đọc.","5","Sách của Alex Xu, tự đo"],
 anh:["khoanh","Kho ảnh, CDN",18,99,[[0,390,370]],"Ảnh và file nằm riêng, người dùng lấy thẳng, không qua app.","6","Sách của Alex Xu, tự đo"],
 hang:["hangcho","Hàng đợi",21,99,[[0,640,870]],"Việc chậm nằm đây, có máy khác tới lấy làm.","7","Sách của Alex Xu, tự đo"],
 shard:["chiamanh","Chia mảnh",24,99,[[0,890,870]],"Nhiều database, mỗi cái giữ một phần dữ liệu.","8","Sách của Alex Xu, tự đo"],
 vung:["vunghai","Vùng thứ hai",27,99,[[0,640,370]],"Một bản nữa của cả hệ thống, ở thành phố khác.","9","Sách của Alex Xu, tự đo"]},
/* [đường, nhịp vào, nhịp ra, loại] */
E:[[A,0,99,"d"],[L,3,11,"d"],[B,12,99,"d"],[C,12,99,"d"],[NL,6,99,"d"],[PH,9,99,"b"],[SA,15,99,"b"],[AN,18,99,"d"],[HD,21,99,"d"],[SH,24,99,"d"],[VU,27,99,"b"]],
LOI:{2:[390,620],5:[390,620],8:[390,620],11:[890,620],14:[890,620],17:[390,620],20:[390,620],23:[890,620],26:[890,620]},
CHAY:{0:[[A,"c",0],[ng(A),"g",.7]],1:[[A,"c",0],[ng(A),"g",.6],[A,"c",1],[ng(A),"g",1.6]],2:[...nhieu(A,"c",10,.1),[ng(A),"x",1.2],[ng(A),"x",1.6]],3:[...nhieu(A,"c",4,.25),...nhieu(L,"c",4,.25,.3),...nhieu(ng(L),"g",3,.25,.9)],
4:[...nhieu(A,"c",4,.25),...nhieu(L,"c",4,.25,.3)],5:[...nhieu(A,"x",8,.2)],6:[...nhieu(NL,"c",3,.25),...nhieu(A,"c",5,.2,.3),...nhieu(L,"c",4,.2,.7),[ng(L),"g",1.3]],
7:[[NL,"c",0],[A,"c",.3],[ng(A),"g",.8]],8:[[NL,"c",0],[A,"c",.3],[ng(A),"x",.8],[NL,"c",1],[A,"c",1.3],[ng(A),"x",1.8]],9:[[NL,"c",0],[A,"c",.3],[PH,"y",.6],[ng(PH),"g",.9],[ng(A),"g",1.2],[ng(NL),"g",1.5]],
10:[...nhieu(A,"c",5,.2),...nhieu(L,"c",5,.2,.3)],11:[...nhieu(A,"c",8,.1),...nhieu(L,"x",14,.09,.2)],12:[...nhieu(A,"c",6,.15),...nhieu(B,"c",6,.15,.3),...nhieu(ng(B),"g",6,.15,.7),[C,"c",.9]],
13:[...nhieu(B,"c",5,.2),[C,"c",.8]],14:[...nhieu(B,"c",7,.12),...nhieu(C,"x",7,.12,.4)],15:[...nhieu(SA,"y",4,.25),...nhieu(B,"c",4,.2,.2),...nhieu(C,"c",3,.2,.5),[ng(C),"g",1.3]],
16:[[NL,"c",0],[A,"c",.3],[ng(A),"g",.8]],17:[[NL,"c",0],[A,"c",.3],[ng(A),"x",.8],[NL,"c",1],[A,"c",1.3],[ng(A),"x",1.8]],18:[...nhieu(AN,"c",3,.3),...nhieu(ng(AN),"g",4,.25,.4),[NL,"c",.3],[A,"c",.6]],
19:[[NL,"c",0],[A,"c",.3],[B,"c",.6]],20:[...nhieu(A,"c",8,.1),[ng(A),"x",1.5],[ng(A),"x",1.8]],21:[[NL,"c",0],[A,"c",.3],[HD,"y",.6],[HD,"y",.8],[HD,"y",1],[ng(A),"g",.8],[ng(NL),"g",1.1]],
22:[...nhieu(B,"c",4,.2),...nhieu(C,"c",4,.2,.3)],23:[...nhieu(B,"c",8,.1),...nhieu(C,"x",12,.1,.2)],24:[...nhieu(C,"c",6,.15),...nhieu(SH,"g",6,.15,.4)],
25:[[NL,"c",0],[A,"c",.3],[B,"c",.6],[C,"c",.9],[SA,"y",1.2]],26:[...nhieu(NL,"x",4,.15),...nhieu(A,"x",4,.15,.3),...nhieu(SA,"x",3,.2,.5)],27:[...nhieu(SA,"y",3,.2),...nhieu(VU,"y",4,.2,.5),[NL,"c",.4],[A,"c",.7]],
28:[...nhieu(NL,"c",3,.3),...nhieu(A,"c",4,.25,.3),[PH,"y",.5],[AN,"c",.2],[ng(AN),"g",.7],...nhieu(B,"c",4,.25,.5),[C,"c",1],[HD,"y",.8],[HD,"y",1.3],[SH,"g",1.4],[SA,"y",1.2],[VU,"y",1.6],...nhieu(ng(A),"g",3,.25,1)]},
VUNG:[],
KH:{1:[10,240,1010,790]},
KYHIEU:[["nguoidung","Người dùng"],["motmay","Một máy"],["mayapp","Máy app"],["khodl","Database"],["chiatai","Chia tải"],["thekhach","Phiên"],["bonho","Cache"],["bansao","Bản sao"],["khoanh","Kho ảnh, CDN"],["hangcho","Hàng đợi"],["chiamanh","Chia mảnh"],["vunghai","Vùng thứ hai"]],
hinh:({el,C,D,R,tru,luc})=>({
 nguoidung:g=>{C(g,0,-22,18);D(g,"M-36 40C-36 8 36 8 36 40Z","n")},
 motmay:g=>{R(g,-50,-46,100,92,6);R(g,-40,-36,34,72,3,"d");tru(g,22,0,40,60,8)},
 mayapp:g=>{for(let y=0;y<3;y++){R(g,-46,-42+y*29,92,24,4);C(g,-32,-30+y*29,4,"d");D(g,`M0 ${-30+y*29}H34`,"n vg")}},
 khodl:g=>{tru(g,0,0,84,88,13)},
 chiatai:g=>{luc(g,0,0,46);D(g,"M-24 0H0M0 0L22 -20M0 0H26M0 0L22 20","n vg");C(g,0,0,5,"d")},
 thekhach:g=>{R(g,-46,-32,92,64,7);C(g,-22,-8,10,"d");D(g,"M-38 18C-38 4 -6 4 -6 18","n");D(g,"M10 -12H34M10 4H34","n vg")},
 bonho:g=>{R(g,-40,-30,80,60,5);for(const x of[-26,-9,8,25])D(g,`M${x} -30V-42M${x} 30V42`,"n");D(g,"M6 -20L-12 4H2L-6 22L14 -4H0Z","n vg")},
 bansao:g=>{tru(g,-20,-4,46,66,9);tru(g,26,8,46,66,9);D(g,"M-20 44V50H20","n vg")},
 khoanh:g=>{D(g,"M-34 22C-54 22 -54 -8 -34 -8C-34 -36 4 -42 12 -20C36 -28 50 -2 38 10C46 22 34 24 28 22Z","n");R(g,-20,-6,40,32,3,"d");D(g,"M-14 20L-4 6L4 14L8 9L16 20","n vg")},
 hangcho:g=>{D(g,"M-46 -24H46M-46 24H46","n");for(let i=0;i<4;i++)R(g,-38+i*21,-15,14,30,2,i==3?"d":"k")},
 chiamanh:g=>{for(const x of[-34,0,34])tru(g,x,8,28,60,6);D(g,"M-34 -30V-42H34V-30M0 -42V-30","n vg")},
 vunghai:g=>{D(g,"M-26 42C-44 18 -50 6 -50 -8C-50 -40 -2 -40 -2 -8C-2 6 -8 18 -26 42Z","n");C(g,-26,-9,8,"d");D(g,"M26 42C8 18 2 6 2 -8C2 -40 50 -40 50 -8C50 6 44 18 26 42Z","n vg");C(g,26,-9,8,"d")}})
}})();
