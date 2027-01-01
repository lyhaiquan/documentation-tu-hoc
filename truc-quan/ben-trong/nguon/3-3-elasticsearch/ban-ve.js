/* Bản vẽ bài 3.3 Elasticsearch. Nghĩa của từng trường: xem nguon/7-1-stripe/ban-ve.js và BAN-GIAO.md */
const BAI=(()=>{
const ng=d=>{let x=0,y=0;const p=[];for(const[,c,a,b]of d.matchAll(/([MLHV])(-?\d+)(?: (-?\d+))?/g)){if(c=="H")x=+a;else if(c=="V")y=+a;else{x=+a;y=+b}p.push(x+" "+y)}return"M"+p.reverse().join("L")};
const nhieu=(d,k,n,b=.15,t=0,h=1)=>Array.from({length:n},(_,i)=>[d,k,t+i*b,h]);
const A="M196 620H324",B="M456 620H574",C="M706 620H824",TA="M130 484V556",NE="M640 484V556",DE="M890 484V556",DI="M390 806V734",NH="M640 806V734",MA="M390 484V556",TR="M130 806V734";
return{
CHON:"dao",TOAN:[-15,235,1060,850],
/* id: [ký hiệu, tên, nhịp vào, nhịp ra, [[nhịp,x,y]…], lời giải thích, sinh từ bài toán, loại nguồn] */
N:{
 app:["otim","Ô tìm kiếm",0,99,[[0,130,620]],"Người dùng gõ vài chữ, chờ danh sách.","mọi bài toán","Mô tả chung"],
 may:["maytim","Máy tìm",0,99,[[0,390,620]],"Nhận câu hỏi, gom kết quả, trả về mười cái đầu.","mọi bài toán","Tài liệu Elasticsearch"],
 bang:["bangthuong","Bảng",0,2,[[0,640,620]]],
 dao:["bangdao","Bảng đảo",3,99,[[3,640,620]],"Từ nào thì nằm ở những tài liệu nào. Như mục lục cuối sách.","1","Tài liệu Elasticsearch, tự làm"],
 tach:["tachtu","Tách từ",6,99,[[0,130,370]],"Bỏ dấu, chữ thường, cắt thành từ. Lúc ghi và lúc hỏi như nhau.","2","Tự làm"],
 nen:["nendanh","Nén danh sách",9,99,[[0,640,370]],"Ghi khoảng cách thay vì số. Cắt khối để nhảy qua được.","3","Mã nguồn Lucene, tự làm"],
 khuc:["khucbat","Khúc",12,99,[[0,890,620]],"Một bảng đảo nhỏ, dựng xong không sửa nữa. Nhiều quá thì gộp.","4","Tài liệu Elasticsearch"],
 so:["demvaso","Đệm và sổ",15,99,[[0,890,370]],"Ghi vào sổ cho chắc, gom trong RAM, mỗi giây thành một khúc.","5","Tài liệu Elasticsearch"],
 diem:["chamdiem","Chấm điểm",18,99,[[0,390,870]],"Từ hiếm thì nặng, lặp nhiều thì bão hòa, bài dài thì bị trừ.","6","Tài liệu Elasticsearch"],
 nhay:["bokhoi","Bỏ cả khối",21,99,[[0,640,870]],"Khối nào điểm cao nhất cũng không lọt bảng thì khỏi mở.","7","Mã nguồn Lucene, tự làm"],
 manh:["nhieumanh","Nhiều mảnh",24,99,[[0,390,370]],"Chia tài liệu ra nhiều máy, hỏi tất cả, trộn lại.","8","Tài liệu Elasticsearch"],
 trang:["ditiep","Đi tiếp",27,99,[[0,130,870]],"Nhớ dòng cuối của trang trước, hỏi những gì đứng sau nó.","9","Tài liệu Elasticsearch"]},
/* [đường, nhịp vào, nhịp ra, loại] */
E:[[A,0,99,"d"],[B,0,99,"d"],[TA,6,99,"b"],[NE,9,99,"b"],[C,12,99,"d"],[DE,15,99,"b"],[DI,18,99,"b"],[NH,21,99,"b"],[MA,24,99,"b"],[TR,27,99,"b"]],
LOI:{2:[640,620],5:[640,620],8:[640,620],11:[640,620],14:[890,620],17:[390,620],20:[640,620],23:[640,620],26:[390,620]},
CHAY:{0:[[A,"c",0],[B,"c",.5],[ng(B),"g",1.1],[ng(A),"g",1.6]],1:[[A,"c",0],[B,"c",.5],[ng(B),"g",1.1]],2:[[A,"c",0],...nhieu(B,"x",8,.12,.4)],3:[[A,"c",0],[B,"c",.4],[ng(B),"g",.8],[ng(A),"g",1.2]],
4:[[A,"c",0],[B,"c",.5]],5:[[A,"c",0],[B,"c",.5],[ng(B),"x",1],[ng(A),"x",1.4]],6:[[TA,"y",0],[A,"c",.5],[B,"c",1],[ng(B),"g",1.4]],
7:[[A,"c",0],[B,"c",.4],...nhieu(ng(B),"g",3,.2,.8)],8:[[A,"c",0],[B,"c",.3],...nhieu(ng(B),"x",9,.1,.6)],9:[[NE,"y",0],[A,"c",.1],[B,"c",.5],[NE,"y",.6],[ng(B),"g",1]],
10:[[A,"y",0],[B,"y",.5],[A,"y",.8]],11:[[A,"y",0],...nhieu(B,"x",7,.15,.3)],12:[[A,"y",0],[B,"y",.4],[C,"y",.8],[C,"y",1.1]],
13:[[A,"y",0],[B,"y",.4],[C,"y",.8]],14:[...nhieu(A,"y",5,.15),...nhieu(B,"y",5,.15,.2),...nhieu(C,"x",7,.12,.5)],15:[[DE,"y",0],...nhieu(A,"y",5,.15),[DE,"y",.5],[DE,"y",1]],
16:[[A,"c",0],[B,"c",.4],[ng(B),"g",.9],[ng(A),"g",1.3]],17:[[A,"c",0],[B,"c",.3],...nhieu(ng(B),"g",4,.1,.7),[ng(A),"x",1.3],[ng(A),"x",1.5]],18:[[DI,"y",0],[A,"c",.1],[B,"c",.5],[ng(B),"g",.9],[DI,"y",1],[ng(A),"g",1.5]],
19:[[A,"c",0],[B,"c",.5],[ng(B),"g",1]],20:[[A,"c",0],[B,"c",.3],...nhieu(ng(B),"x",9,.1,.6)],21:[[NH,"y",0],[A,"c",.1],[B,"c",.5],[NH,"y",.7],[ng(B),"g",1.2]],
22:[[A,"c",0],[B,"c",.5],[ng(B),"g",1]],23:[...nhieu(A,"c",7,.1),...nhieu(B,"x",7,.15,.3)],24:[[MA,"y",0],[A,"c",.1],[MA,"y",.6],[B,"c",.5],[ng(B),"g",1],[ng(A),"g",1.5]],
25:[[A,"c",0],[B,"c",.5],[ng(B),"g",.9],[ng(A),"g",1.3]],26:[[A,"c",0],[B,"c",.3],...nhieu(ng(B),"x",10,.1,.5)],27:[[TR,"y",0],[A,"c",.4],[B,"c",.8],[ng(B),"g",1.1],[ng(A),"g",1.5]],
28:[[TA,"y",0],[A,"c",.3],[MA,"y",.5],[B,"c",.7],[NE,"y",.8],[NH,"y",.9],[DE,"y",.3],[C,"y",.8],[DI,"y",1.2],...nhieu(ng(B),"g",3,.12,1.1),[ng(A),"g",1.7],[TR,"y",1.9]]},
VUNG:[],
KH:{1:[10,240,1010,790]},
KYHIEU:[["otim","Ô tìm kiếm"],["maytim","Máy tìm"],["bangthuong","Bảng"],["bangdao","Bảng đảo"],["tachtu","Tách từ"],["nendanh","Nén danh sách"],["khucbat","Khúc"],["demvaso","Đệm và sổ"],["chamdiem","Chấm điểm"],["bokhoi","Bỏ cả khối"],["nhieumanh","Nhiều mảnh"],["ditiep","Đi tiếp"]],
hinh:({el,C,D,R,tru,luc})=>({
 otim:g=>{R(g,-54,-18,108,36,18);C(g,-34,-2,8);D(g,"M-28 4L-20 12","n");D(g,"M-8 0H30","n vg");C(g,40,0,4,"d")},
 maytim:g=>{R(g,-44,-44,88,88,6);C(g,-6,-6,20);D(g,"M9 9L28 28","n");C(g,-6,-6,8,"d");D(g,"M20 -30H34M26 -18H34","n vg")},
 bangthuong:g=>{R(g,-46,-42,92,84,4);D(g,"M-46 -20H46M-46 0H46M-46 20H46M-16 -42V42","n");R(g,-46,-42,92,22,4,"d")},
 bangdao:g=>{for(let y=0;y<4;y++){R(g,-54,-44+y*24,34,17,3,"d");D(g,`M-16 ${-35+y*24}H-4`,"n vg");for(let x=0;x<[4,2,3,1][y];x++)R(g,x*14,-42+y*24,10,13,2,"k")}},
 tachtu:g=>{R(g,-50,-42,100,24,12);D(g,"M-34 -30H34","n vg");for(const x of[-50,-14,22])R(g,x,12,28,20,3,"d");D(g,"M-20 -14L-34 8M0 -14V8M20 -14L36 8","n vg")},
 nendanh:g=>{for(let i=0;i<6;i++)R(g,-54+i*18,-36,14,20,2,"k");for(let i=0;i<3;i++)R(g,-34+i*24,20,20,20,2,"d");D(g,"M-44 -10L-28 14M0 -10V14M44 -10L28 14","n vg")},
 khucbat:g=>{for(const[x,y]of[[-34,-26],[10,-26],[-34,18]]){R(g,x-14,y-16,38,32,4,"k");D(g,`M${x-7} ${y-5}H${x+16}M${x-7} ${y+5}H${x+8}`,"n")}R(g,-4,2,48,40,4,"d");D(g,"M6 16H34M6 28H24","n vg")},
 demvaso:g=>{R(g,-50,-40,44,80,4);D(g,"M-42 -24H-14M-42 -8H-14M-42 8H-14M-42 24H-26","n vg");for(let y=0;y<3;y++)R(g,8,16-y*26,42,20,3,y==0?"d":"k");D(g,"M29 -62V-44","n")},
 chamdiem:g=>{for(let i=0;i<3;i++)R(g,-44,-40+i*30,[88,58,32][i],20,3,i==0?"d":"k");D(g,"M26 24L32 12L38 24L50 26L41 34L44 46L32 40L20 46L23 34L14 26Z","n vg")},
 bokhoi:g=>{for(let i=0;i<4;i++)R(g,-54+i*29,-4,22,30,3,i==0||i==3?"d":"k");D(g,"M-43 -12C-30 -46 30 -46 44 -14M35 -22L44 -12L52 -24","n vg");D(g,"M-20 4L-8 18M-8 4L-20 18M9 4L21 18M21 4L9 18","n")},
 nhieumanh:g=>{R(g,-16,-46,32,24,4,"d");for(const x of[-38,0,38]){R(g,x-14,16,28,28,4,"k");D(g,`M${x-7} 26H${x+7}M${x-7} 34H${x+3}`,"n")}D(g,"M-8 -20L-34 12M0 -20V12M8 -20L34 12","n vg")},
 ditiep:g=>{for(let y=0;y<4;y++)R(g,-46,-44+y*22,60,15,2,y==1?"d":"k");D(g,"M20 -14H40V18H24M31 10L22 18L31 26","n vg")}})
}})();
