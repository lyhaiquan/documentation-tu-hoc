/* Bản vẽ bài 7.2 Sàn giao dịch LMAX. Nghĩa của từng trường: xem nguon/7-1-stripe/ban-ve.js và BAN-GIAO.md */
const BAI=(()=>{
const ng=d=>{let x=0,y=0;const p=[];for(const[,c,a,b]of d.matchAll(/([MLHV])(-?\d+)(?: (-?\d+))?/g)){if(c=="H")x=+a;else if(c=="V")y=+a;else{x=+a;y=+b}p.push(x+" "+y)}return"M"+p.reverse().join("L")};
const nhieu=(d,k,n,b=.15,t=0,h=1)=>Array.from({length:n},(_,i)=>[d,k,t+i*b,h]);
const V="M196 620H324",CS="M456 620H574",R0="M706 620H1074",R1="M706 620H824",R2="M956 620H1074",
 LU="M640 484V556",NK="M390 734V806",SC="M324 870H196",AN="M640 734V806",VO="M390 484V556",TI="M196 370H324",CD="M824 370H706";
return{
CHON:"so",TOAN:[-15,235,1310,850],
/* id: [ký hiệu, tên, nhịp vào, nhịp ra, [[nhịp,x,y]…], lời giải thích, sinh từ bài toán, loại nguồn] */
N:{
 lan:["nguoi","Lan đặt mua",0,99,[[0,130,620]],"Gửi lệnh: mua 5 cái, giá cao nhất chịu trả là 100.","mọi bài toán","Mô tả chung"],
 cong:["cong","Cổng vào",0,99,[[0,390,620]],"Nhận lệnh từ mạng, kiểm định dạng, và đóng cho mỗi lệnh một số thứ tự.","mọi bài toán","LMAX, 2011"],
 bang:["tru","Bảng lệnh",0,2,[[0,640,620]]],
 so:["solenh","Sổ lệnh",3,99,[[0,640,620]],"Nằm hẳn trong RAM. Mỗi mức giá một hàng người chờ, ai tới trước đứng trước.","1","Cách làm chung của các sàn; cấu trúc ở đây là của mình"],
 luong:["motluong","Một luồng",6,99,[[0,640,370]],"Mọi lệnh đi qua đúng một luồng, lần lượt từng cái. Không có khóa nào.","2","LMAX, 2011"],
 nk:["cuon","Nhật ký",9,99,[[0,390,870]],"Chép mọi lệnh vào file trước khi xử lý. Chỉ ghi nối vào cuối.","3","LMAX, 2011"],
 anh:["mayanh","Ảnh chụp",12,99,[[0,640,870]],"Mỗi đêm chụp cả sổ lại một lần, để khỏi phát lại từ đầu.","4","LMAX, 2011"],
 hai:["mayhai","Máy phụ",15,99,[[0,130,870]],"Nhận đúng dòng lệnh đó, tính y hệt, nhưng kết quả bị bỏ đi. Máy chính chết thì nó lên thay.","5","LMAX, 2011"],
 vong:["vong","Vòng đệm",18,99,[[0,390,370]],"Nối các khâu với nhau mà không cần khóa. Tên họ đặt là Disruptor.","6","LMAX, 2011"],
 tien:["heo","Giữ tiền trước",21,99,[[0,130,370]],"Kiểm số dư trong RAM và giữ tiền ngay, trước khi lệnh vào sổ.","7","Mình dựng lại"],
 phat:["loa","Phát giá",24,99,[[0,890,620]],"Một gói gửi cho tất cả cùng lúc, có đánh số.","8","LMAX, 2011, và cách làm chung của các sàn"],
 cau:["caudao","Cầu dao",27,99,[[0,890,370]],"Giá đi quá nhanh thì dừng vài giây cho mọi người kịp nhìn.","9","SEC và CFTC, 2010"],
 xem:["nguoi","Người xem",0,99,[[0,1140,620]],"Nhìn giá để quyết định. Thấy trước người khác vài mili giây là có lợi.","8","Mô tả chung"]},
/* [đường, nhịp vào, nhịp ra, loại] */
E:[[V,0,99,"d"],[CS,0,99,"d"],[R0,0,23,"d"],[R1,24,99,"d"],[R2,24,99,"d"],[LU,6,99,"b"],[NK,9,99,"b"],[AN,12,99,"b"],[SC,15,99,"b"],[VO,18,99,"b"],[TI,21,99,"b"],[CD,27,99,"b"]],
LOI:{2:[640,620],5:[640,620],8:[640,620],11:[390,870],14:[640,620],17:[390,620],20:[640,620],23:[1140,620],26:[640,620]},
CHAY:{0:[[V,"g",0],[CS,"g",.6],[R0,"g",1.3]],1:[[V,"g",0],[CS,"g",.6]],2:[...nhieu(V,"g",6,.15),...nhieu(CS,"x",6,.3,.4)],3:[...nhieu(V,"g",8,.1),...nhieu(CS,"g",8,.1,.5)],
4:[...nhieu(CS,"g",4,.02)],5:[...nhieu(CS,"x",5,.35)],6:[[LU,"c",0],...nhieu(CS,"g",12,.08,.3)],7:[...nhieu(CS,"g",5,.12)],8:[[CS,"g",0],[CS,"x",.5],[CS,"x",.9]],
9:[[V,"g",0],[NK,"c",.6],[NK,"c",.7],[NK,"c",.8],[CS,"g",1.3],[CS,"g",1.4],[CS,"g",1.5]],10:[...nhieu(ng(NK),"c",4,.2)],11:[...nhieu(ng(NK),"x",9,.25)],12:[[AN,"c",0],[ng(AN),"c",1.2],[ng(NK),"c",1.8]],
13:[...nhieu(CS,"g",4,.2)],14:[[V,"g",0],[CS,"x",.6],[CS,"x",1.2]],15:[[V,"g",0],[NK,"c",.5],[SC,"c",1],[CS,"g",.9],[V,"g",.8],[NK,"c",1.3],[SC,"c",1.8],[CS,"g",1.7]],16:[...nhieu(V,"g",4,.2),...nhieu(CS,"g",4,.2,.5)],17:[...nhieu(V,"x",7,.15),[CS,"x",1],[CS,"x",1.8]],
18:[[VO,"c",0],...nhieu(V,"g",8,.1,.3),...nhieu(CS,"g",8,.1,.8)],19:[[V,"g",0],[CS,"g",.6]],20:[...nhieu(V,"x",6,.2),[CS,"x",.6]],21:[[TI,"c",0],[VO,"c",.5],...nhieu(CS,"g",6,.12,1)],22:[[CS,"g",0],[R0,"g",.6]],23:[[CS,"g",0],[R0,"g",.6],...nhieu(R0,"x",5,.25,1)],
24:[[CS,"g",0],[R1,"g",.6],[R2,"g",1],[R2,"g",1.05],[R2,"g",1.1]],25:[...nhieu(CS,"g",3,.3),[R1,"g",1],[R2,"g",1.4]],26:[...nhieu(CS,"x",9,.12),...nhieu(R1,"x",7,.14,.4),...nhieu(R2,"x",7,.14,.8)],27:[[CS,"g",0],[CD,"x",.6],[LU,"x",1],[R1,"y",1.4],[R2,"y",1.8]],
28:[[V,"g",0],[TI,"c",0],[VO,"c",.5],[NK,"c",.7],[SC,"c",1.2],[CS,"g",1.1],[LU,"c",1.1],[R1,"g",1.7],[R2,"g",2.1],[AN,"c",2.3],[CD,"c",1.5]]},
VUNG:[],
KH:{1:[10,240,1010,790],22:[245,240,1010,790]},
KYHIEU:[["nguoi","Người mua bán"],["cong","Cổng vào"],["tru","Bảng trong database"],["solenh","Sổ lệnh"],["motluong","Một luồng"],["cuon","Nhật ký"],["mayanh","Ảnh chụp"],["mayhai","Máy song song"],["vong","Vòng đệm"],["heo","Giữ tiền trước"],["loa","Phát giá"],["caudao","Cầu dao"]],
hinh:({el,C,D,R,tru,luc})=>({
 nguoi:g=>{C(g,0,-20,18);D(g,"M-36 46C-34 12 34 12 36 46Z");D(g,"M-16 34L-4 24L6 30L18 18","n vg")},
 cong:g=>{R(g,-46,-44,24,88,4);R(g,22,-44,24,88,4);D(g,"M-14 -20H12M4 -28L12 -20L4 -12M-14 20H12M4 12L12 20L4 28","n vg")},
 tru:g=>tru(g,0,0,100,108,14),
 solenh:g=>{D(g,"M0 -48V48","n");[[-10,-38,34],[-10,-16,24],[-10,6,40],[-10,28,18]].forEach(([x,y,w])=>R(g,x-w,y,w,14,3,"d"));[[10,-38,18],[10,-16,38],[10,6,26],[10,28,34]].forEach(([x,y,w])=>R(g,x,y,w,14,3,"k"))},
 motluong:g=>{D(g,"M-52 0H44M32 -12L46 0L32 12","n");[-38,-14,10].forEach(x=>C(g,x,0,8,"d"));D(g,"M-52 -26H46M-52 26H46","n vg")},
 cuon:g=>{R(g,-38,-50,76,100,6);[-32,-14,4].forEach(y=>D(g,`M-24 ${y}H24`,"n"));D(g,"M-24 24H6","n vg");C(g,16,24,5,"d")},
 mayanh:g=>{D(g,"M-50 -24H-22L-12 -40H12L22 -24H50V38H-50Z");C(g,0,6,20);C(g,0,6,9,"d");D(g,"M32 -10H40","n vg")},
 mayhai:g=>{R(g,-50,-44,66,44,6,"k n2");R(g,-16,-4,66,48,6);C(g,2,12,4,"d");D(g,"M14 12H38M2 30H38","n vg")},
 vong:g=>{C(g,0,0,46);C(g,0,0,24);for(let i=0;i<8;i++){const a=i*Math.PI/4,c=Math.cos(a),s=Math.sin(a);D(g,`M${(24*c).toFixed(1)} ${(24*s).toFixed(1)}L${(46*c).toFixed(1)} ${(46*s).toFixed(1)}`,"n")}[0,1,2].forEach(i=>{const a=(i+.5)*Math.PI/4;C(g,35*Math.cos(a),35*Math.sin(a),6,"d")})},
 heo:g=>{D(g,"M-26 -8V-22A26 26 0 0 1 26 -22V-8","n");R(g,-42,-8,84,52,7);C(g,0,18,14,"d");D(g,"M-30 6V30M30 6V30","n vg")},
 loa:g=>{D(g,"M-46 -14H-22L8 -40V40L-22 14H-46Z");D(g,"M20 -18C30 -8 30 8 20 18M32 -32C52 -14 52 14 32 32","n vg")},
 caudao:g=>{R(g,-36,-48,72,96,7);D(g,"M0 -36V-16M0 20V36","n");C(g,0,20,6,"d");C(g,0,-16,6,"d");D(g,"M0 20L24 -8","n vg")}})
}})();
