/* Bản vẽ bài 10.3 phục vụ LLM. Nghĩa của từng trường: xem nguon/7-1-stripe/ban-ve.js và BAN-GIAO.md */
const BAI=(()=>{
const ng=d=>{let x=0,y=0;const p=[];for(const[,c,a,b]of d.matchAll(/([MLHV])(-?\d+)(?: (-?\d+))?/g)){if(c=="H")x=+a;else if(c=="V")y=+a;else{x=+a;y=+b}p.push(x+" "+y)}return"M"+p.reverse().join("L")};
const nhieu=(d,k,n,b=.15,t=0,h=1)=>Array.from({length:n},(_,i)=>[d,k,t+i*b,h]);
const A="M196 620H324",B="M456 620H574",KV="M824 620H706",GO="M390 484V556",XE="M640 484V556",TR="M890 806V734",NH="M706 870H824",CA="M390 806V734",TA="M890 484V556",DC="M640 806V734",RT="M196 370H324";
return{
CHON:"gpu",TOAN:[-15,235,1060,850],
/* id: [ký hiệu, tên, nhịp vào, nhịp ra, [[nhịp,x,y]…], lời giải thích, sinh từ bài toán, loại nguồn] */
N:{
 khach:["nguoi","Lan",0,99,[[0,130,620]],"Gửi câu hỏi, rồi đọc câu trả lời hiện ra từng chữ.","mọi bài toán","Mô tả chung"],
 may:["hangdoi","Xếp lịch",0,99,[[0,390,620]],"Quyết định lượt tới GPU làm việc cho ai.","mọi bài toán","Orca, 2022"],
 gpu:["gpu","GPU",0,99,[[0,640,620]],"Mỗi lượt chạy cả mô hình, cho ra một token mỗi người.","mọi bài toán","vLLM, 2023"],
 kv:["khokv","Kho K và V",3,99,[[0,890,620]],"Nhớ những gì đã tính cho từng token cũ.","1","vLLM, 2023"],
 gop:["gop","Gộp người",6,99,[[0,390,370]],"Một lượt chạy phục vụ nhiều người cùng lúc.","2","vLLM, 2023"],
 xep:["vonglap","Từng lượt",9,99,[[0,640,370]],"Sau mỗi token, ai xong thì ra, ai chờ thì vào.","3","Orca, 2022"],
 trang:["trangnho","Chia khối",12,99,[[0,890,870]],"Bộ nhớ chia thành khối 16 token, cần tới đâu cấp tới đó.","4","vLLM, 2023"],
 nhuong:["nhuong","Nhường chỗ",15,99,[[0,640,870]],"Hết bộ nhớ thì người đến sau lùi lại, tính lại sau.","5","vLLM, 2023"],
 cat:["keo","Cắt câu dài",18,99,[[0,390,870]],"Đọc câu hỏi dài từng đoạn, xen với việc viết.","6","Sarathi, 2024"],
 tach:["tachdoi","Tách đọc viết",21,99,[[0,890,370]],"Máy này chuyên đọc câu hỏi, máy kia chuyên viết.","7","DistServe, 2024"],
 cay:["cay","Cây chung",24,99,[[0,130,870]],"Các câu hỏi có phần đầu giống nhau thì dùng chung.","8","SGLang, 2024"],
 duong:["dinhtuyen","Chọn máy",27,99,[[0,130,370]],"Đưa Lan về máy còn nhớ cuộc nói chuyện của Lan.","9","SGLang, 2024"]},
/* [đường, nhịp vào, nhịp ra, loại] */
E:[[A,0,99,"d"],[B,0,99,"d"],[KV,3,99,"b"],[GO,6,99,"b"],[XE,9,99,"b"],[TR,12,99,"b"],[NH,15,99,"b"],[CA,18,99,"b"],[TA,21,99,"b"],["M130 806V734",24,99,"b"],["M130 484V556",27,99,"b"]],
LOI:{2:[640,620],5:[640,620],8:[390,620],11:[890,620],14:[890,870],17:[640,620],20:[640,620],23:[640,620],26:[390,620]},
CHAY:{0:[[A,"c",0],[B,"c",.5],...nhieu(ng(B),"g",4,.25,1),...nhieu(ng(A),"g",4,.25,1.3)],1:[[A,"c",0],[B,"c",.5],[ng(B),"g",1],[B,"c",1.4]],2:[...nhieu(B,"x",10,.14),[ng(B),"g",1.2]],3:[[B,"c",0],[KV,"g",.5],[ng(KV),"g",.9],[ng(B),"g",1.3],[ng(A),"g",1.8]],
4:[[A,"c",0],[B,"c",.5],[ng(B),"g",1]],5:[...nhieu(A,"x",9,.14),[B,"c",.3]],6:[[GO,"y",0],...nhieu(A,"c",3,.1,.2),...nhieu(B,"c",3,.1,.7),...nhieu(ng(B),"g",3,.1,1.3)],
7:[...nhieu(B,"c",4,.1),...nhieu(ng(B),"g",4,.1,.8)],8:[...nhieu(A,"x",8,.16),[ng(B),"g",.6]],9:[[XE,"y",0],[B,"c",.5],[ng(B),"g",.9],[ng(A),"g",1.2],[A,"c",1.3],[B,"c",1.7]],
10:[[ng(KV),"c",0],[ng(KV),"c",.4]],11:nhieu(ng(KV),"x",8,.18),12:[[TR,"y",0],[TR,"g",.4],[TR,"g",.8],[KV,"g",1]],
13:[...nhieu(A,"c",3,.2),...nhieu(B,"c",3,.2,.4)],14:[...nhieu(ng(TR),"x",9,.15)],15:[[NH,"y",0],[ng(NH),"c",.6],[TR,"g",1]],
16:[[A,"c",0],[B,"c",.5]],17:[...nhieu(B,"x",14,.07),[ng(B),"x",1.6]],18:[[CA,"y",0],[B,"c",.5],[ng(B),"g",.7],[B,"c",1],[ng(B),"g",1.2],[B,"c",1.5],[ng(B),"g",1.7]],
19:[[B,"c",0],[ng(B),"g",.5],[B,"c",.8],[ng(B),"g",1.3]],20:[...nhieu(B,"x",6,.2),...nhieu(ng(B),"x",4,.35,.2)],21:[[TA,"y",0],[B,"c",.5],[ng(KV),"g",1],...nhieu(ng(B),"g",3,.2,1.3)],
22:[[A,"c",0],[A,"c",.3],[A,"c",.6],[B,"c",.5],[B,"c",.8]],23:[...nhieu(A,"x",7,.14),...nhieu(B,"x",7,.14,.5)],24:[["M130 806V734","y",0],[A,"c",.6],[B,"c",1.1],[ng(B),"g",1.5]],
25:[[A,"c",0],[B,"c",.5]],26:[...nhieu(A,"x",6,.2),...nhieu(B,"x",6,.2,.4)],27:[["M130 484V556","y",0],[A,"c",.6],[B,"c",1.1],[ng(B),"g",1.5],[ng(A),"g",2]],
28:[["M130 484V556","y",0],["M130 806V734","y",.1],[A,"c",.5],[GO,"y",.6],[CA,"y",.7],[B,"c",1],[XE,"y",.9],[TA,"y",1],[KV,"g",1.2],[TR,"g",1],...nhieu(ng(B),"g",4,.2,1.5),...nhieu(ng(A),"g",4,.2,1.8)]},
VUNG:[],
KH:{1:[10,240,1010,790]},
KYHIEU:[["nguoi","Lan"],["hangdoi","Xếp lịch"],["gpu","GPU"],["khokv","Kho K và V"],["gop","Gộp người"],["vonglap","Từng lượt"],["trangnho","Chia khối"],["nhuong","Nhường chỗ"],["keo","Cắt câu dài"],["tachdoi","Tách đọc viết"],["cay","Cây chung"],["dinhtuyen","Chọn máy"]],
hinh:({el,C,D,R,tru,luc})=>({
 nguoi:g=>{C(g,0,-22,18);D(g,"M-34 44V34C-34 12 34 12 34 34V44Z");D(g,"M24 -40H50V-20H38L30 -12V-20H24Z","n vg")},
 hangdoi:g=>{for(let i=0;i<4;i++)R(g,-50+i*22,-16,17,32,3,i==3?"d":"k");D(g,"M-50 -30H42M-50 30H42","n");D(g,"M40 0H56M49 -7L57 0L49 7","n vg")},
 gpu:g=>{R(g,-36,-36,72,72,6);for(let y=0;y<3;y++)for(let x=0;x<3;x++)R(g,-25+x*18,-25+y*18,14,14,2,(x+y)%2?"k":"d");D(g,"M-20 -36V-48M0 -36V-48M20 -36V-48M-20 36V48M0 36V48M20 36V48M-36 -20H-48M-36 0H-48M-36 20H-48M36 -20H48M36 0H48M36 20H48","n")},
 khokv:g=>{tru(g,0,0,100,108,14);R(g,-34,0,28,16,3,"d");R(g,6,0,28,16,3,"k");R(g,-34,24,28,16,3,"k");R(g,6,24,28,16,3,"d")},
 gop:g=>{for(const y of[-34,-11,12,35]){C(g,-42,y,7,"d");D(g,`M-33 ${y}C-12 ${y} -14 0 4 0`,"n")}R(g,6,-18,42,36,6);D(g,"M16 0H38M31 -7L38 0L31 7","n vg")},
 vonglap:g=>{D(g,"M-36 -8A38 38 0 0 1 32 -20M36 8A38 38 0 0 1 -32 20","n");D(g,"M34 -36L33 -19L17 -23M-34 36L-33 19L-17 23","n vg");R(g,-12,-12,24,24,4,"d")},
 trangnho:g=>{for(let y=0;y<4;y++)for(let x=0;x<5;x++)R(g,-50+x*21,-42+y*22,17,18,2,(x*2+y*3)%5<2?"d":(x+y)%4==0?"k":"n")},
 nhuong:g=>{R(g,-50,-34,44,26,4,"d");R(g,-50,8,44,26,4);D(g,"M6 21H44V-21H14M22 -29L13 -21L22 -13","n vg")},
 keo:g=>{R(g,-54,-12,108,24,3);D(g,"M-27 -24V24M0 -24V24M27 -24V24","n vg");R(g,-51,-9,21,18,2,"d");D(g,"M-16 0H-10M10 0H16M38 0H44","n")},
 tachdoi:g=>{R(g,-52,-30,42,60,6);R(g,10,-30,42,60,6);D(g,"M-42 -14H-20M-42 0H-20M-42 14H-28","n");D(g,"M20 14L36 -10L42 -5L26 18Z","d");D(g,"M-10 -40H10M4 -46L11 -40L4 -34","n vg")},
 cay:g=>{D(g,"M0 -30V-6M0 -6L-30 14M0 -6L30 14M-30 14V34M30 14L16 36M30 14L44 36","n");C(g,0,-38,9,"d");C(g,0,-6,8,"d");C(g,-30,16,8);C(g,30,16,8);C(g,-30,40,7,"k");C(g,14,40,7,"k");C(g,46,40,7,"k")},
 dinhtuyen:g=>{C(g,0,0,40);D(g,"M-24 0H24M-8 -14L-24 0L-8 14M8 -14L24 0L8 14","n");D(g,"M0 -40V-24M0 24V40","n vg")}})
}})();
