/* Bản vẽ bài 8.2 Google Maps. Nghĩa của từng trường: xem nguon/7-1-stripe/ban-ve.js và BAN-GIAO.md */
const BAI=(()=>{
const ng=d=>{let x=0,y=0;const p=[];for(const[,c,a,b]of d.matchAll(/([MLHV])(-?\d+)(?: (-?\d+))?/g)){if(c=="H")x=+a;else if(c=="V")y=+a;else{x=+a;y=+b}p.push(x+" "+y)}return"M"+p.reverse().join("L")};
const nhieu=(d,k,n,b=.15,t=0,h=1)=>Array.from({length:n},(_,i)=>[d,k,t+i*b,h]);
const K="M196 620H324",AS="M456 620H574",AN="M390 734V806",
 VE="M196 870H324",HD="M640 484V556",TA="M824 370H706",LO="M824 620H706",RE="M640 806V734",KH="M890 806V734",DO="M390 484V556",CH="M196 370H324";
return{
CHON:"dothi",TOAN:[-15,235,1060,850],
/* id: [ký hiệu, tên, nhịp vào, nhịp ra, [[nhịp,x,y]…], lời giải thích, sinh từ bài toán, loại nguồn] */
N:{
 khach:["dienthoai","Lan",0,99,[[0,130,620]],"Đang ngồi trong xe, hỏi: đi sân bay mất bao lâu.","mọi bài toán","Mô tả chung"],
 may:["maychu","Dẫn đường",0,99,[[0,390,620]],"Nhận câu hỏi, đưa bản đồ, tìm đường, đoán giờ tới.","mọi bài toán","Mô tả chung"],
 dothi:["dothi","Mạng đường",0,99,[[0,640,620]],"Mỗi ngã tư là một chấm, mỗi đoạn đường là một nét có số giây để đi qua.","mọi bài toán","Mô tả chung"],
 anh:["anhto","Ảnh thế giới",0,2,[[0,390,870]]],
 o:["thapo","Tháp ô",3,99,[[0,390,870]],"Mỗi mức phóng cắt thành ô vuông. Máy Lan chỉ lấy vài ô đang nhìn.","1","Tính từ công thức bản đồ web"],
 vec:["netve","Nét vẽ",6,99,[[0,130,870]],"Gửi tọa độ con đường, không gửi ảnh. Máy Lan tự vẽ.","2","Mô hình"],
 hai:["haidau","Hai đầu",9,99,[[0,640,370]],"Lan ra từ cả chỗ đi lẫn chỗ đến, ưu tiên phía đích.","3","Đo thật"],
 tat:["loitat","Lối tắt",12,99,[[0,890,370]],"Nối thẳng các ngã tư quan trọng, tính sẵn một lần.","4","Nghiên cứu, 2008 và 2015"],
 lop:["hailop","Hai lớp",15,99,[[0,890,620]],"Cắt vùng thì làm một lần. Số giây trong vùng thì tính lại khi kẹt xe.","5","Nghiên cứu, 2015"],
 re:["re","Phí rẽ",18,99,[[0,640,870]],"Rẽ trái tốn thời gian. Có chỗ cấm rẽ.","6","Nghiên cứu, 2015"],
 khop:["khopduong","Khớp đường",21,99,[[0,890,870]],"Ghép chuỗi điểm GPS vào đúng con đường, rồi gộp nhiều xe.","7","Mô hình"],
 doan:["dubao","Đoán giờ",24,99,[[0,390,370]],"Đoán đường sẽ ra sao lúc Lan tới đó, không phải lúc này.","8","DeepMind, 2020"],
 chia:["tachdong","Chia xe",27,99,[[0,130,370]],"Không đẩy hết mọi người sang cùng một đường tránh.","9","Mô hình"]},
/* [đường, nhịp vào, nhịp ra, loại] */
E:[[K,0,99,"d"],[AS,0,99,"d"],[AN,0,99,"d"],[VE,6,99,"b"],[HD,9,99,"b"],[TA,12,99,"b"],[LO,15,99,"b"],[RE,18,99,"b"],[KH,21,99,"b"],[DO,24,99,"b"],[CH,27,99,"b"]],
LOI:{2:[390,870],5:[390,870],8:[640,620],11:[640,620],14:[640,620],17:[640,620],20:[890,620],23:[390,620],26:[390,620]},
CHAY:{0:[[K,"g",0],[AS,"g",.7],[ng(AS),"g",1.5],[ng(K),"g",2.2]],1:[[K,"g",0],[AN,"g",.6],[ng(AN),"c",1.2]],2:[...nhieu(ng(AN),"x",6,.12),...nhieu(ng(K),"x",6,.12,.7)],3:[[K,"g",0],[AN,"g",.5],...nhieu(ng(AN),"g",3,.15,1),...nhieu(ng(K),"g",3,.15,1.6)],
4:[...nhieu(ng(AN),"c",3,.3),...nhieu(ng(K),"c",3,.3,.6)],5:[...nhieu(ng(AN),"x",8,.1)],6:[[VE,"c",0],[ng(AN),"g",.7],[ng(K),"g",1.3]],7:[[K,"g",0],[AS,"g",.6]],8:[...nhieu(AS,"x",9,.1)],9:[[HD,"c",0],[AS,"g",.6],[ng(AS),"g",1.2]],
10:[[AS,"g",0],[HD,"c",.3]],11:[...nhieu(AS,"x",5,.15)],12:[[TA,"c",0],[HD,"c",.5],[AS,"g",1],[ng(AS),"g",1.3]],13:[[TA,"c",0],[AS,"g",.5]],14:[[TA,"x",0],[HD,"x",.5],[ng(AS),"x",1]],15:[[LO,"y",0],[LO,"y",.4],[AS,"g",.8],[ng(AS),"g",1.3]],
16:[[AS,"g",0],[ng(AS),"g",.6],[ng(K),"g",1.2]],17:[[ng(AS),"x",0],[ng(K),"x",.7]],18:[[RE,"c",0],[AS,"g",.6],[ng(AS),"g",1.2]],19:[[K,"c",0],[AS,"c",.5]],20:[[LO,"x",0],[LO,"x",.3]],21:[[KH,"c",0],[KH,"c",.3],[KH,"c",.6],[LO,"y",1.1]],
22:[[LO,"y",0],[ng(AS),"g",.6],[ng(K),"g",1.2]],23:[[ng(AS),"x",0],[ng(K),"x",.6]],24:[[DO,"c",0],[ng(AS),"g",.1],[ng(K),"g",.8]],25:[[ng(AS),"g",0],[ng(K),"g",.6]],26:[...nhieu(ng(K),"x",9,.1)],27:[[CH,"c",0],[DO,"c",.5],...nhieu(ng(K),"g",3,.3,1),...nhieu(ng(K),"y",2,.45,1.15)],
28:[[K,"g",0],[VE,"c",.1],[ng(AN),"g",.5],[ng(K),"g",.9],[AS,"g",.7],[HD,"c",.5],[TA,"c",.2],[RE,"c",.5],[KH,"c",.1],[LO,"y",.6],[ng(AS),"g",1.4],[CH,"c",1.2],[DO,"c",1.6],[ng(K),"g",2.1]]},
VUNG:[],
KH:{1:[10,240,1010,790]},
KYHIEU:[["dienthoai","Điện thoại"],["maychu","Máy chủ"],["dothi","Mạng đường"],["anhto","Ảnh khổng lồ"],["thapo","Tháp ô"],["netve","Nét vẽ"],["haidau","Lan từ hai đầu"],["loitat","Lối tắt"],["hailop","Hai lớp"],["re","Phí rẽ"],["khopduong","Khớp đường"],["dubao","Đoán giờ"],["tachdong","Chia xe"]],
hinh:({el,C,D,R,tru,luc})=>({
 dienthoai:g=>{R(g,-28,-50,56,100,9);D(g,"M-8 42H8","n");D(g,"M0 22C-20 -2 -16 -26 0 -26S20 -2 0 22Z","d");C(g,0,-8,5)},
 maychu:g=>{[-46,-14,18].forEach((y,i)=>{R(g,-50,y,100,28,6);C(g,-36,y+14,4,"d");D(g,`M2 ${y+14}H36`,i==1?"n vg":"n")})},
 dothi:g=>{D(g,"M-42 -30L-4 -40L38 -24L44 16L8 40L-36 26ZM-42 -30L2 2L44 16M-4 -40L2 2L-36 26M2 2L8 40","n");[[-42,-30],[-4,-40],[38,-24],[44,16],[8,40],[-36,26],[2,2]].forEach(([x,y],i)=>C(g,x,y,8,i==6||i==0?"d":"k"))},
 anhto:g=>{R(g,-54,-42,108,84,4);D(g,"M-46 20C-30 -20 -14 8 2 -10S30 -30 46 -4","n");C(g,24,-22,8,"d");D(g,"M-64 -52V52M64 -52V52","n")},
 thapo:g=>{R(g,-14,-50,28,24,2,"d");[-30,2].forEach(x=>R(g,x,-20,28,24,2));[-46,-14,18].forEach((x,i)=>R(g,x,10,28,24,2,i==1?"d":"k"));D(g,"M-46 46H46","n vg")},
 netve:g=>{D(g,"M-48 30C-20 30 -24 -28 4 -28S26 6 48 6","n vg");[[-48,30],[-16,2],[4,-28],[28,-6],[48,6]].forEach(([x,y],i)=>R(g,x-6,y-6,12,12,1,i%2?"d":"k"))},
 haidau:g=>{C(g,-28,0,24);C(g,28,0,24);C(g,-28,0,12);C(g,28,0,12);C(g,-28,0,5,"d");C(g,28,0,5,"d");D(g,"M0 -34V34","n vg")},
 loitat:g=>{[-46,-23,0,23,46].forEach((x,i)=>C(g,x,24,7,i==0||i==4?"d":"k"));D(g,"M-39 24H-30M-16 24H-7M7 24H16M30 24H39","n");D(g,"M-46 12C-34 -44 34 -44 46 12","n vg")},
 hailop:g=>{D(g,"M0 -46L50 -22L0 2L-50 -22Z");D(g,"M-14 -28L8 -18M-4 -12L16 -28","n vg");D(g,"M-50 4L0 28L50 4M-50 22L0 46L50 22","n")},
 re:g=>{D(g,"M24 48V4C24 -20 8 -24 -34 -24","n vg");D(g,"M-18 -42L-38 -24L-18 -6","n vg");D(g,"M-46 48V12M46 48V-46","n");C(g,24,40,6,"d")},
 khopduong:g=>{D(g,"M-50 34C-20 34 -10 -24 50 -30","n");[[-44,20],[-24,38],[-10,4],[6,10],[16,-26],[38,-12]].forEach(([x,y])=>C(g,x,y,5,"d"));D(g,"M-36 -40L-22 -26L2 -50","n vg")},
 dubao:g=>{C(g,-8,2,38);D(g,"M-8 -20V2L8 14","n");D(g,"M34 -28L52 -10L34 8","n vg");C(g,-8,2,5,"d")},
 tachdong:g=>{D(g,"M0 48V14M0 14C0 -10 -34 -8 -34 -42M0 14C0 -10 34 -8 34 -42","n vg");D(g,"M-46 -28L-34 -44L-22 -28M22 -28L34 -44L46 -28","n");C(g,0,40,7,"d");C(g,0,18,7,"d")}})
}})();
