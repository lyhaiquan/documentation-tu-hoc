/* Bản vẽ bài 7.4 Đặt vé và đặt phòng. Nghĩa của từng trường: xem nguon/7-1-stripe/ban-ve.js và BAN-GIAO.md */
const BAI=(()=>{
const ng=d=>{let x=0,y=0;const p=[];for(const[,c,a,b]of d.matchAll(/([MLHV])(-?\d+)(?: (-?\d+))?/g)){if(c=="H")x=+a;else if(c=="V")y=+a;else{x=+a;y=+b}p.push(x+" "+y)}return"M"+p.reverse().join("L")};
const nhieu=(d,k,n,b=.15,t=0,h=1)=>Array.from({length:n},(_,i)=>[d,k,t+i*b,h]);
const K="M196 620H324",AS="M456 620H574",AN="M390 734V806",
 LI="M640 484V556",DH="M640 806V734",TT="M824 870H706",MA="M196 870H324",SD="M130 484V556",TI="M390 484V556",TK="M824 370H706",BD="M824 620H706";
return{
CHON:"so",TOAN:[-15,235,1060,850],
/* id: [ký hiệu, tên, nhịp vào, nhịp ra, [[nhịp,x,y]…], lời giải thích, sinh từ bài toán, loại nguồn] */
N:{
 khach:["nguoi","Lan",0,99,[[0,130,620]],"Muốn đúng ghế 12, hàng F. Hoặc đúng căn phòng này, từ ngày 3 tới ngày 5.","mọi bài toán","Mô tả chung"],
 app:["maychu","App đặt chỗ",0,99,[[0,390,620]],"Nhận yêu cầu, hỏi sổ chỗ, hỏi ngân hàng, rồi báo lại cho khách.","mọi bài toán","Mô tả chung"],
 nh:["nganhang","Ngân hàng",0,99,[[0,390,870]],"Ở ngoài tầm tay mình. Chậm, có lúc im lặng, và không hủy theo mình được.","mọi bài toán","Mô tả chung"],
 bang:["tru","Bảng vé",0,2,[[0,640,620]]],
 so:["soluat","Sổ có luật",3,99,[[0,640,620]],"Database tự giữ luật: mỗi ghế một vé. App có viết sai cũng không ghi trùng được.","1","Đo thật trên Postgres"],
 lich:["lich","Lịch ngày",6,99,[[0,640,370]],"Cấm hai khoảng ngày chồng nhau trong cùng một phòng.","2","Đo thật trên Postgres"],
 han:["dongho","Giữ có hạn",9,99,[[0,640,870]],"Giữ ghế 10 phút, có số lần giữ. Hết hạn là tự động hết quyền.","3","Đo thật trên Postgres"],
 thu:["thutu","Khóa theo số",12,99,[[0,890,870]],"Lấy nhiều ghế thì luôn khóa từ số nhỏ tới số lớn.","4","Đo thật trên Postgres"],
 ma:["the","Mã lần đặt",15,99,[[0,130,870]],"Một mã cho mỗi lần đặt. Gửi lại bao nhiêu lần cũng chỉ trừ tiền một lần.","5","Airbnb, 2019, đọc qua trích đoạn"],
 sodo:["ghe","Sơ đồ sống",18,99,[[0,130,370]],"Tải cả sơ đồ một lần, sau đó chỉ nhận ghế nào vừa đổi.","6","Mô hình"],
 tim:["luoi","Lịch bằng bit",21,99,[[0,390,370]],"Mỗi đêm một bit. Chỉ dùng để tìm, không dùng để chốt.","7","Đo thật"],
 khac:["nhieutrang","Trang khác",24,99,[[0,890,370]],"Cùng căn phòng đó đăng trên nhiều nơi. Tất cả phải hỏi về một sổ.","8","Mô hình"],
 du:["candoi","Bán dư",27,99,[[0,890,620]],"Cố ý nhận nhiều hơn số phòng, vì biết trước sẽ có người không tới.","9","Mô hình"]},
/* [đường, nhịp vào, nhịp ra, loại] */
E:[[K,0,99,"d"],[AS,0,99,"d"],[AN,0,99,"d"],[LI,6,99,"b"],[DH,9,99,"b"],[TT,12,99,"b"],[MA,15,99,"b"],[SD,18,99,"b"],[TI,21,99,"b"],[TK,24,99,"b"],[BD,27,99,"b"]],
LOI:{2:[640,620],5:[640,620],8:[640,620],11:[640,870],14:[390,870],17:[130,620],20:[390,620],23:[640,370],26:[640,620]},
CHAY:{0:[[K,"g",0],[AS,"g",.6],[AN,"y",1.2]],1:[[K,"g",0],[AS,"g",.6]],2:[[K,"g",0],[K,"g",.08],[AS,"x",.6],[AS,"x",.7]],3:[[AS,"g",0],[AS,"x",.3],[ng(AS),"g",.9],[ng(AS),"x",1.2]],
4:[[AS,"g",0]],5:[[AS,"x",0],[AS,"x",.3]],6:[[LI,"c",0],[AS,"g",.4],[AS,"x",.7],[ng(AS),"x",1.5]],7:[[AS,"g",0],[AN,"y",.8]],8:[[AS,"x",0],[AN,"x",.5],...nhieu(AS,"x",5,.25,1)],
9:[[AS,"g",0],[DH,"c",.5],[ng(AS),"g",1],[AN,"y",1.6],[AS,"g",2.3]],10:[...nhieu(AS,"g",4,.1)],11:[[AS,"x",0],[AS,"x",.1],[ng(DH),"x",.7],[ng(DH),"x",.9]],12:[[TT,"c",0],[DH,"c",.5],...nhieu(AS,"g",4,.12,.9)],
13:[[K,"g",0],[AN,"y",.6]],14:[[AN,"y",0],[ng(AN),"x",.7],[AN,"x",1.4]],15:[[MA,"c",0],[AN,"y",.5],[ng(AN),"x",1.1],[AN,"y",1.6],[ng(AN),"g",2.2]],16:[...nhieu(K,"g",4,.5),...nhieu(ng(K),"g",4,.5,.3)],17:[...nhieu(K,"x",5,.3),...nhieu(ng(K),"x",6,.2,.2)],
18:[[SD,"c",0],[ng(K),"g",.2],[ng(K),"c",1],[ng(K),"c",1.4],[ng(K),"c",1.8]],19:[[K,"g",0],[AS,"g",.5]],20:[...nhieu(AS,"x",8,.15)],21:[[K,"g",0],[ng(TI),"c",.5],[TI,"c",1],[ng(K),"g",1.5]],22:[[AS,"g",0],[ng(LI),"c",.6]],23:[[LI,"x",0],[AS,"x",.1],[ng(LI),"x",1]],
24:[[TK,"c",0],[LI,"c",.5],[ng(LI),"c",1.1],[ng(TK),"g",1.6]],25:[[AS,"g",0],[AS,"g",.3]],26:[[AS,"y",0],[ng(AS),"x",1]],27:[[BD,"c",0],...nhieu(AS,"g",6,.15,.4)],
28:[[SD,"c",0],[K,"g",.3],[TI,"c",.6],[AS,"g",1],[LI,"c",1.3],[DH,"c",1.4],[TT,"c",1],[AN,"y",1.9],[MA,"c",1.6],[TK,"c",1],[BD,"c",1.6],[ng(K),"g",2.6]]},
VUNG:[],
KH:{1:[10,240,1010,790]},
KYHIEU:[["nguoi","Khách"],["maychu","App"],["nganhang","Ngân hàng"],["tru","Bảng thường"],["soluat","Sổ có luật"],["lich","Lịch ngày"],["dongho","Giữ có hạn"],["thutu","Khóa theo số"],["the","Mã lần đặt"],["ghe","Sơ đồ ghế"],["luoi","Lịch bằng bit"],["nhieutrang","Trang khác"],["candoi","Bán dư"]],
hinh:({el,C,D,R,tru,luc})=>({
 nguoi:g=>{C(g,0,-20,18);D(g,"M-36 46C-34 12 34 12 36 46Z");R(g,10,16,30,18,3,"d");D(g,"M20 16V34","n")},
 maychu:g=>{[-46,-14,18].forEach((y,i)=>{R(g,-50,y,100,28,6);C(g,-36,y+14,4,"d");D(g,`M2 ${y+14}H36`,i==1?"n vg":"n")})},
 nganhang:g=>{D(g,"M-50 -20L0 -50L50 -20Z");[-34,-8,18].forEach((x,i)=>R(g,x,-12,16,42,2,i==1?"d":"k"));D(g,"M-52 42H52","n")},
 tru:g=>tru(g,0,0,100,108,14),
 soluat:g=>{tru(g,0,0,100,108,14);D(g,"M-18 8L-4 22L24 -8","n vg")},
 lich:g=>{R(g,-46,-40,92,86,6);D(g,"M-46 -18H46M-24 -50V-32M24 -50V-32","n");R(g,-36,-6,38,14,4,"d");R(g,2,20,34,14,4,"k n2")},
 dongho:g=>{C(g,0,4,42);D(g,"M0 -20V4L18 16","n");D(g,"M-10 -48H10","n");D(g,"M30 -30A46 46 0 0 1 46 6","n vg");C(g,0,4,5,"d")},
 thutu:g=>{[-44,-16,12].forEach((x,i)=>R(g,x,18-i*20,24,26+i*20,3,i==2?"d":"k"));D(g,"M-44 -6L24 -48M10 -48H26V-34","n vg")},
 the:g=>{R(g,-50,-32,100,64,8);D(g,"M-36 -12H6M-36 6H-10","n");[14,22,28,36].forEach((x,i)=>D(g,`M${x} -16V18`,i%2?"n vg":"n"))},
 ghe:g=>{D(g,"M-50 -44H50","n vg");[-22,4,30].forEach((y,i)=>[-44,-22,0,22].forEach((x,j)=>R(g,x+3,y,16,16,4,(i*4+j)%5==1?"d":"k")))},
 luoi:g=>{[0,1,2,3].forEach(i=>[0,1,2,3].forEach(j=>R(g,-44+j*23,-44+i*23,18,18,3,[1,2,6,7,8,13].includes(i*4+j)?"d":"k")))},
 nhieutrang:g=>{[[-50,-46],[-28,-26],[-6,-6]].forEach(([x,y],i)=>{R(g,x,y,58,48,5);D(g,`M${x} ${y+13}H${x+58}`,"n")});R(g,6,16,32,14,3,"d")},
 candoi:g=>{D(g,"M0 -46V40M-24 42H24M-42 -30L42 -38","n");D(g,"M-58 4L-42 -30L-26 4Z");D(g,"M26 -4L42 -38L58 -4Z","n vg");C(g,0,-46,5,"d")}})
}})();
