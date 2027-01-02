/* Bản vẽ bài 1.1 Đọc và vẽ sơ đồ. Nghĩa của từng trường: xem nguon/7-1-stripe/ban-ve.js và BAN-GIAO.md */
const BAI=(()=>{
const ng=d=>{let x=0,y=0;const p=[];for(const[,c,a,b]of d.matchAll(/([MLHV])(-?\d+)(?: (-?\d+))?/g)){if(c=="H")x=+a;else if(c=="V")y=+a;else{x=+a;y=+b}p.push(x+" "+y)}return"M"+p.reverse().join("L")};
const nhieu=(d,k,n,b=.15,t=0,h=1)=>Array.from({length:n},(_,i)=>[d,k,t+i*b,h]);
const A="M196 620H324",B="M456 620H574",YC="M130 484V556",PT="M390 484V556",DP="M640 484V556",SO="M824 620H706",HD="M390 734V806",DU="M130 806V734",NG="M640 806V734",PB="M824 870H706";
return{
CHON:"yc",TOAN:[-15,235,1060,850],
/* id: [ký hiệu, tên, nhịp vào, nhịp ra, [[nhịp,x,y]…], lời giải thích, sinh từ bài toán, loại nguồn] */
N:{
 nguoi:["nguoidung","Người dùng",0,99,[[0,130,620]],"Nơi mọi con số bắt đầu: bao nhiêu người, mỗi người làm gì mấy lần.","mọi bài toán","Mô tả chung"],
 app:["mayapp","App",0,99,[[0,390,620]],"Các máy chạy code của mình. Không giữ gì, nên thêm bớt dễ.","mọi bài toán","Mô tả chung"],
 kho:["khodl","Kho dữ liệu",0,99,[[0,640,620]],"Nơi giữ dữ liệu. Thường là chỗ khó nhân lên nhất.","mọi bài toán","Mô tả chung"],
 vo:["vevoi","Vẽ vội",0,2,[[0,130,370]]],
 yc:["yeucau","Yêu cầu",3,99,[[3,130,370]],"Làm gì, cho bao nhiêu người, nhanh cỡ nào, và không làm gì.","1","Sách của Alex Xu, tự làm"],
 pt:["pheptinh","Phép tính",6,99,[[0,390,370]],"Từ số người ra số lần gọi mỗi giây, lúc cao nhất.","2","Sách của Alex Xu, tự làm"],
 so:["bangso","Bảng số nhớ",9,99,[[0,890,620]],"Vài con số thuộc lòng để biết một khối chịu được cỡ nào.","3","Sách của Alex Xu, tự đo"],
 kh:["chugiai","Chú giải",12,99,[[0,890,370]],"Nằm ở góc, không nối với ai. Nói mỗi hình, mỗi kiểu nét nghĩa là gì.","4","Quy ước của khóa này"],
 hd:["hangcho","Hàng đợi",15,99,[[0,390,870]],"Việc nào người dùng không cần đợi thì bỏ vào đây.","5","Tự làm"],
 du:["duoidai","Cái đuôi",18,99,[[0,130,870]],"Một phần trăm số lần gọi chậm nhất. Trung bình che mất nó.","6","Sách của Kleppmann, tự làm"],
 ng:["kinhlup","Chỗ nghẽn",21,99,[[0,640,870]],"Khối hết sức trước tiên. Mạnh tay ở chỗ khác là phí.","7","Tự làm"],
 dp:["duphong","Bản dự phòng",24,99,[[0,640,370]],"Cái thứ hai, sẵn sàng thay khi cái thứ nhất chết.","8","Tự làm"],
 pb:["phanbien","Phản biện",27,99,[[0,890,870]],"Tự bẻ bản vẽ của mình trước khi người khác bẻ.","9","Tự làm"]},
/* [đường, nhịp vào, nhịp ra, loại] */
E:[[A,0,99,"d"],[B,0,99,"d"],[YC,0,99,"b"],[PT,6,99,"b"],[SO,9,99,"b"],[HD,15,99,"d"],[DU,18,99,"b"],[NG,21,99,"b"],[DP,24,99,"b"],[PB,27,99,"b"]],
LOI:{2:[130,370],5:[390,620],8:[640,620],11:[390,620],14:[390,620],17:[130,620],20:[390,620],23:[640,620],26:[640,620]},
CHAY:{0:[...nhieu(A,"c",3,.4),...nhieu(B,"c",3,.4,.4)],1:[[YC,"y",0],[A,"c",.6],[B,"c",1]],2:[[YC,"x",0],[YC,"x",.5],[A,"x",.8],[B,"x",1.2]],3:[[YC,"y",0],[YC,"y",.4],[A,"g",.9],[B,"g",1.3]],
4:[...nhieu(A,"c",3,.3),...nhieu(B,"c",3,.3,.4)],5:[...nhieu(A,"x",14,.07),...nhieu(B,"x",3,.3,.5)],6:[[PT,"y",0],[PT,"y",.4],...nhieu(A,"c",6,.12,.6),...nhieu(B,"c",6,.12,.9)],
7:[...nhieu(A,"c",4,.2),...nhieu(B,"c",4,.2,.4)],8:[...nhieu(A,"c",5,.15),...nhieu(B,"x",10,.08,.4)],9:[[SO,"y",0],[SO,"y",.4],[SO,"y",.8],...nhieu(B,"g",4,.2,.9)],
10:[[A,"c",0],[B,"c",.4]],11:[[A,"x",0],[B,"x",.4],[ng(B),"x",.9]],12:[[YC,"y",0],[PT,"y",.2],[SO,"y",.4],[A,"g",.7],[B,"g",1.1]],
13:[[A,"c",0],[B,"c",.4],[ng(B),"g",.9],[ng(A),"g",1.4]],14:[[A,"c",0],[B,"c",.4],[ng(B),"g",.8],[B,"c",1.1],[ng(B),"g",1.5],[ng(A),"x",2]],15:[[A,"c",0],[B,"c",.4],[ng(B),"g",.8],[HD,"y",1],[HD,"y",1.15],[HD,"y",1.3],[ng(A),"g",1.1]],
16:[...nhieu(A,"c",4,.25),...nhieu(ng(A),"g",4,.25,.5)],17:[...nhieu(A,"c",4,.25),...nhieu(ng(A),"g",3,.25,.5),[ng(A),"x",1.9]],18:[[DU,"y",0],[DU,"y",.5],...nhieu(A,"c",3,.25,.3),...nhieu(ng(A),"g",3,.25,.9)],
19:[...nhieu(A,"c",5,.15),...nhieu(B,"c",5,.15,.4)],20:[...nhieu(A,"c",10,.08),...nhieu(B,"x",10,.08,.4)],21:[[NG,"y",0],[NG,"y",.4],...nhieu(B,"c",5,.15,.6),...nhieu(ng(B),"g",5,.15,1)],
22:[...nhieu(A,"c",4,.2),...nhieu(B,"c",4,.2,.4)],23:[...nhieu(A,"c",3,.2),...nhieu(B,"x",5,.2,.4)],24:[[DP,"y",0],[DP,"y",.4],...nhieu(B,"c",4,.2,.5),...nhieu(ng(B),"g",4,.2,.9)],
25:[[A,"c",0],[B,"c",.4],[ng(B),"g",.9],[ng(A),"g",1.3]],26:[...nhieu(A,"x",6,.12),...nhieu(B,"x",6,.12,.4)],27:[[PB,"y",0],[PB,"y",.3],[NG,"y",.8],[NG,"y",1.1],[B,"g",1.5]],
28:[[YC,"y",0],[PT,"y",.3],[SO,"y",.6],[DP,"y",.9],...nhieu(A,"c",4,.25,.2),...nhieu(B,"c",4,.25,.5),[HD,"y",1],[PB,"y",1.2],[NG,"y",1.6],[DU,"y",1.4],...nhieu(ng(A),"g",3,.25,1)]},
VUNG:[],
KH:{1:[10,240,1010,790]},
KYHIEU:[["nguoidung","Người dùng"],["mayapp","App"],["khodl","Kho dữ liệu"],["vevoi","Vẽ vội"],["yeucau","Yêu cầu"],["pheptinh","Phép tính"],["bangso","Bảng số nhớ"],["chugiai","Chú giải"],["hangcho","Hàng đợi"],["duoidai","Cái đuôi"],["kinhlup","Chỗ nghẽn"],["duphong","Bản dự phòng"],["phanbien","Phản biện"]],
hinh:({el,C,D,R,tru,luc})=>({
 nguoidung:g=>{C(g,0,-22,18);D(g,"M-36 40C-36 8 36 8 36 40Z","n")},
 mayapp:g=>{for(let y=0;y<3;y++){R(g,-46,-42+y*29,92,24,4);C(g,-32,-30+y*29,4,"d");D(g,`M0 ${-30+y*29}H34`,"n vg")}},
 khodl:g=>{tru(g,0,0,84,88,13)},
 vevoi:g=>{R(g,-46,-36,30,26,2);R(g,16,-30,30,26,2);R(g,-18,12,30,26,2);D(g,"M-16 -22L16 -18M28 -4L8 12M-30 -10L-10 12","n");D(g,"M-52 42L-34 24","n vg")},
 yeucau:g=>{R(g,-36,-46,72,92,5);for(const y of[-26,-4,18]){C(g,-22,y,5,"d");D(g,`M-10 ${y}H24`,"n")}D(g,"M-26 34H24","n vg")},
 pheptinh:g=>{R(g,-36,-46,72,92,7);R(g,-26,-36,52,20,2,"d");for(let y=0;y<3;y++)for(let x=0;x<3;x++)C(g,-20+x*20,-2+y*17,4.5,"k")},
 bangso:g=>{R(g,-46,-42,92,84,4);D(g,"M-46 -14H46M-46 14H46M-6 -42V42","n");for(const[y,w]of[[-28,10],[0,24],[28,40]])D(g,`M2 ${y}H${2+w}`,"n vg")},
 chugiai:g=>{R(g,-48,-42,96,84,4);R(g,-38,-32,18,18,2,"d");C(g,-29,4,9,"k");D(g,"M-38 28H-20","n vg");D(g,"M-8 -23H36M-8 4H36M-8 28H20","n")},
 hangcho:g=>{D(g,"M-46 -24H46M-46 24H46","n");for(let i=0;i<4;i++)R(g,-38+i*21,-15,14,30,2,i==3?"d":"k")},
 duoidai:g=>{D(g,"M-48 36H48","n");D(g,"M-46 34C-36 34 -34 -38 -22 -38C-8 -38 -8 26 48 30","n");D(g,"M26 -14V22M19 14L26 22L33 14","n vg")},
 kinhlup:g=>{C(g,-10,-10,30);D(g,"M12 12L38 38","n");D(g,"M-26 -24L-15 -10L-26 4M6 -24L-5 -10L6 4","n vg")},
 duphong:g=>{tru(g,-22,-4,42,64,9);tru(g,24,6,42,64,9);D(g,"M-22 42V46H24V44","n vg")},
 phanbien:g=>{D(g,"M-46 -36H30V14H-10L-26 30V14H-46Z","n");D(g,"M-18 -22C-16 -32 4 -30 0 -18C-2 -12 -8 -12 -8 -5","n vg");C(g,-8,4,2.5,"d");D(g,"M10 26H46V-8","n")}})
}})();
