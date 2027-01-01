/* Bản vẽ bài 8.1 Uber. Nghĩa của từng trường: xem nguon/7-1-stripe/ban-ve.js và BAN-GIAO.md */
const BAI=(()=>{
const ng=d=>{let x=0,y=0;const p=[];for(const[,c,a,b]of d.matchAll(/([MLHV])(-?\d+)(?: (-?\d+))?/g)){if(c=="H")x=+a;else if(c=="V")y=+a;else{x=+a;y=+b}p.push(x+" "+y)}return"M"+p.reverse().join("L")};
const nhieu=(d,k,n,b=.15,t=0,h=1)=>Array.from({length:n},(_,i)=>[d,k,t+i*b,h]);
const K="M196 620H324",AS="M456 620H574",XE="M824 620H706",
 RA="M640 484V556",MAY="M640 806V734",DU="M390 806V734",GO="M390 484V556",TT="M196 870H324",GI="M196 370H324",NO="M824 870H706",LG="M824 370H706";
return{
CHON:"luoi",TOAN:[-15,235,1060,850],
/* id: [ký hiệu, tên, nhịp vào, nhịp ra, [[nhịp,x,y]…], lời giải thích, sinh từ bài toán, loại nguồn] */
N:{
 khach:["nguoi","Lan",0,99,[[0,130,620]],"Đứng trên vỉa hè, trời sắp mưa, muốn có xe ngay.","mọi bài toán","Mô tả chung"],
 ghep:["maychu","Ghép xe",0,99,[[0,390,620]],"Nhận lời gọi của khách, hỏi xe nào ở gần, chọn một xe rồi mời tài xế.","mọi bài toán","Mô tả chung"],
 xe:["xehoi","Tài xế",0,99,[[0,890,620]],"Điện thoại của tài xế báo vị trí khoảng 4 giây một lần.","mọi bài toán","Uber, 2015, đọc qua trích đoạn"],
 bang:["tru","Bảng xe",0,2,[[0,640,620]]],
 luoi:["luoivuong","Lưới ô",3,99,[[0,640,620]],"Chia thành phố thành ô. Tìm xe thì chỉ nhìn vài ô quanh khách.","1","Đo thật"],
 ram:["ram","Nằm trong RAM",6,99,[[0,640,370]],"Mỗi xe chỉ nhớ chỗ mới nhất, ghi đè lên chỗ cũ. Mất thì vài giây sau xe báo lại.","2","Đo thật"],
 luc:["lucgiac","Lục giác",9,99,[[0,890,370]],"Ô sáu cạnh: cả sáu hàng xóm đều cách đều nhau.","3","Tài liệu H3 của Uber"],
 may:["nhieumay","Chia theo ô",12,99,[[0,640,870]],"Mỗi máy giữ một vùng đất, không phải một nhóm tài xế.","4","Uber, 2015, và mô hình"],
 duong:["duong","Đường thật",15,99,[[0,390,870]],"Lấy vài xe gần theo chim bay, rồi tính lại theo đường đi.","5","Mô hình"],
 gom:["gomdot","Gom đợt",18,99,[[0,390,370]],"Chờ vài giây, rồi ghép cả nhóm khách với cả nhóm xe một lần.","6","Uber công bố"],
 tt:["trangthai","Trạng thái",21,99,[[0,130,870]],"Chuyến đi chỉ được đi theo những mũi tên cho phép.","7","Uber, 2021, đọc qua trích đoạn"],
 gia:["giatang","Giá theo ô",24,99,[[0,130,370]],"Xe rảnh sắp cạn thì giá trong ô đó tăng lên.","8","Castillo và cộng sự, và mô hình"],
 noi:["noichuyen","Sắp rảnh",27,99,[[0,890,870]],"Tính cả xe sắp trả khách ở gần đó.","9","Uber, 2015, và mô hình"]},
/* [đường, nhịp vào, nhịp ra, loại] */
E:[[K,0,99,"d"],[AS,0,99,"d"],[XE,0,99,"d"],[RA,6,99,"b"],[LG,9,99,"b"],[MAY,12,99,"b"],[DU,15,99,"b"],[GO,18,99,"b"],[TT,21,99,"b"],[GI,24,99,"b"],[NO,27,99,"b"]],
LOI:{2:[640,620],5:[640,620],8:[640,620],11:[640,620],14:[390,620],17:[390,620],20:[390,620],23:[390,620],26:[640,620]},
CHAY:{0:[[XE,"c",0],[XE,"c",.4],[K,"g",.6],[AS,"g",1.2],[ng(AS),"g",1.9]],1:[[K,"g",0],[AS,"g",.6],[XE,"c",.2]],2:[...nhieu(AS,"x",5,.2)],3:[[K,"g",0],[AS,"g",.5],[ng(AS),"g",1]],
4:[...nhieu(XE,"c",4,.4)],5:[...nhieu(XE,"x",9,.13)],6:[[RA,"c",0],...nhieu(XE,"g",10,.12,.3)],7:[[AS,"g",0],[ng(AS),"g",.6]],8:[[AS,"x",0],[ng(AS),"x",.6]],9:[[LG,"c",0],[AS,"g",.7],[ng(AS),"g",1.3]],
10:[[AS,"g",0],...nhieu(XE,"c",4,.25)],11:[...nhieu(AS,"x",7,.1)],12:[[MAY,"c",0],[AS,"g",.7],[ng(AS),"g",1.3]],13:[[K,"g",0],[AS,"g",.5],[ng(AS),"g",1.1]],14:[[ng(AS),"x",0],[ng(K),"x",.8]],15:[[ng(AS),"g",0],[DU,"c",.7],[ng(K),"g",1.5]],
16:[[K,"g",0],[ng(K),"g",.7]],17:[...nhieu(K,"x",4,.3),...nhieu(ng(K),"x",3,.4,.5)],18:[...nhieu(K,"g",5,.15),[GO,"c",.9],...nhieu(ng(K),"g",5,.05,1.6)],19:[[K,"g",0],[ng(AS),"g",.5]],20:[[K,"x",0],[ng(AS),"x",.1]],21:[[TT,"c",0],[K,"x",.3],[ng(AS),"g",.5]],
22:[...nhieu(K,"g",7,.15)],23:[...nhieu(K,"x",10,.12),...nhieu(AS,"x",4,.3)],24:[[GI,"y",0],[ng(K),"y",.6],...nhieu(K,"g",3,.35,1.2)],25:[[AS,"g",0],[ng(AS),"g",.7]],26:[[AS,"x",0],[AS,"x",.3],[ng(AS),"x",1]],27:[[NO,"c",0],[ng(AS),"g",.7],[ng(K),"g",1.3]],
28:[...nhieu(XE,"c",5,.4),[RA,"c",.2],[LG,"c",.4],[K,"g",.3],[GI,"y",.5],[GO,"c",.8],[AS,"g",1],[MAY,"c",1.1],[NO,"c",1.3],[ng(AS),"g",1.7],[DU,"c",1.9],[TT,"c",2.2],[ng(K),"g",2.6]]},
VUNG:[],
KH:{1:[10,240,1010,790]},
KYHIEU:[["nguoi","Khách"],["maychu","Dịch vụ ghép"],["xehoi","Tài xế"],["tru","Bảng thường"],["luoivuong","Lưới ô"],["ram","RAM"],["lucgiac","Lục giác"],["nhieumay","Chia theo ô"],["duong","Đường thật"],["gomdot","Gom đợt"],["trangthai","Máy trạng thái"],["giatang","Giá theo ô"],["noichuyen","Xe sắp rảnh"]],
hinh:({el,C,D,R,tru,luc})=>{const lg=(g,x,y,r,l="k")=>D(g,"M"+[0,1,2,3,4,5].map(i=>{const a=Math.PI/3*i+Math.PI/6;return(x+r*Math.cos(a)).toFixed(1)+" "+(y+r*Math.sin(a)).toFixed(1)}).join("L")+"Z",l);return{
 nguoi:g=>{C(g,0,-20,18);D(g,"M-36 46C-34 12 34 12 36 46Z");D(g,"M-12 28L-3 37L14 20","n vg")},
 maychu:g=>{[-46,-14,18].forEach((y,i)=>{R(g,-50,y,100,28,6);C(g,-36,y+14,4,"d");D(g,`M2 ${y+14}H36`,i==1?"n vg":"n")})},
 xehoi:g=>{D(g,"M-52 22V-2L-36 -8L-22 -32H20L38 -8L52 -2V22Z");D(g,"M-28 -8H30M0 -32V-8","n");C(g,-28,24,11,"d");C(g,28,24,11,"d")},
 tru:g=>tru(g,0,0,100,108,14),
 luoivuong:g=>{[0,1,2].forEach(i=>[0,1,2].forEach(j=>R(g,-48+j*33,-48+i*33,30,30,3,i==1&&j==1?"d":"k")));C(g,-34,-34,4,"d");C(g,30,24,4,"d");C(g,-12,32,4,"d")},
 ram:g=>{R(g,-52,-24,104,42,5);[-40,-16,8,32].forEach((x,i)=>R(g,x-4,-14,16,20,2,i==1?"d":"k"));D(g,"M-42 18V32M-26 18V32M-10 18V32M6 18V32M22 18V32M38 18V32","n vg")},
 lucgiac:g=>{lg(g,0,0,18,"d");[0,1,2,3,4,5].forEach(i=>{const a=Math.PI/3*i;lg(g,34*Math.cos(a),34*Math.sin(a),18)})},
 nhieumay:g=>{[[-50,-44],[4,-44],[-50,6],[4,6]].forEach(([x,y],i)=>{R(g,x,y,46,40,5);C(g,x+12,y+20,4,"d");D(g,`M${x+22} ${y+20}H${x+38}`,i==2?"n vg":"n")})},
 duong:g=>{D(g,"M-52 -4C-28 -16 -20 10 4 0S36 -14 52 -2","n");D(g,"M-52 10C-28 -2 -20 24 4 14S36 0 52 12","n");D(g,"M-34 46V30H22V-34H38","n vg");C(g,-34,46,6,"d");C(g,42,-34,6,"d")},
 gomdot:g=>{[-34,0,34].forEach((y,i)=>{C(g,-40,y,9,i==1?"d":"k");R(g,30,y-9,20,18,3,i==1?"d":"k")});D(g,"M-28 -32L26 -2M-28 -2L26 32M-28 32L26 -30","n vg")},
 trangthai:g=>{C(g,-36,-28,13);C(g,34,-28,13,"d");C(g,0,34,13);D(g,"M-20 -28H14M26 -14L8 20M-28 -14L-8 20","n vg")},
 giatang:g=>{D(g,"M-46 42H48M-46 42V-44","n");D(g,"M-34 26L-10 8L8 16L40 -30M22 -32H42V-12","n vg");C(g,-10,8,5,"d");C(g,8,16,5,"d")},
 noichuyen:g=>{D(g,"M-50 26H-20C4 26 -4 -22 20 -22H46","n");D(g,"M34 -34L48 -22L34 -10","n vg");C(g,-44,26,9,"d");R(g,-10,-8,20,20,4);C(g,0,2,4,"d")}}}
}})();
