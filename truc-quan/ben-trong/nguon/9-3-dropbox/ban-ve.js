/* Bản vẽ bài 9.3 Dropbox. Nghĩa của từng trường: xem nguon/7-1-stripe/ban-ve.js và BAN-GIAO.md */
const BAI=(()=>{
const ng=d=>{let x=0,y=0;const p=[];for(const[,c,a,b]of d.matchAll(/([MLHV])(-?\d+)(?: (-?\d+))?/g)){if(c=="H")x=+a;else if(c=="V")y=+a;else{x=+a;y=+b}p.push(x+" "+y)}return"M"+p.reverse().join("L")};
const nhieu=(d,k,n,b=.15,t=0,h=1)=>Array.from({length:n},(_,i)=>[d,k,t+i*b,h]);
const K="M196 620H324",KO="M456 620H574",MI="M390 806V734",
 CK="M130 484V556",NK="M390 484V556",XD="M574 370H456",TB="M824 620H706",MC="M890 306V276H390V306",BC="M130 806V734",HG="M574 870H456",TS="M890 806V768H640V734";
return{
CHON:"may",TOAN:[-15,235,1060,850],
/* id: [ký hiệu, tên, nhịp vào, nhịp ra, [[nhịp,x,y]…], lời giải thích, sinh từ bài toán, loại nguồn] */
N:{
 lan:["laptop","Máy Lan",0,99,[[0,130,620]],"Có một thư mục Dropbox. Lan bỏ gì vào đó cũng phải sang máy khác.","mọi bài toán","Dropbox, 2014"],
 may:["maychu","Máy chủ",0,99,[[0,390,620]],"Chỉ giữ thông tin về file: tên, ai được xem, gồm những khối nào. Không giữ nội dung.","mọi bài toán","Dropbox, 2014"],
 minh:["laptophai","Máy Minh",0,99,[[0,390,870]],"Cùng thư mục chia sẻ với Lan, hay mất mạng.","mọi bài toán","Dropbox, 2014"],
 kho:["tru","Kho thuê",0,26,[[0,640,620]]],
 mp:["tudia","Kho tự xây",27,99,[[0,640,620]],"Magic Pocket: tủ đĩa của chính Dropbox, chứa mọi khối.","9","Dropbox, 2016"],
 khoi:["catkhoi","Cắt khối",3,99,[[0,130,370]],"Mỗi file cắt thành khối 4 MB. Khối nào đổi thì gửi khối đó.","1","Dropbox, 2014"],
 ten:["vantay","Tên là băm",6,99,[[0,890,620]],"Khối được gọi bằng SHA-256 của nó. Đã có rồi thì khỏi gửi.","2","Dropbox, 2014"],
 nk:["nhatky","Nhật ký file",9,99,[[0,390,370]],"Chỉ thêm vào cuối. Mỗi máy nhớ mình đã đọc tới dòng nào.","3","Dropbox, 2014"],
 som:["songsong","Tải sớm",12,99,[[0,890,870]],"Máy Minh tải những khối đã lên, không đợi cả file xong.","4","Dropbox, 2014"],
 goc:["haiban","Hai bản",15,99,[[0,640,370]],"Nộp kèm số bản mình đã sửa từ đó. Gốc cũ thì giữ cả hai.","5","Mô hình"],
 cay:["bacay","Ba cây",18,99,[[0,130,870]],"Trên mây, trên đĩa, và lần cuối hai bên khớp nhau.","6","Dropbox, 2020"],
 ma:["the","Mã cố định",21,99,[[0,890,370]],"File có mã riêng, đổi tên hay đổi chỗ vẫn mã đó.","7","Dropbox, 2020"],
 hat:["hat","Hạt giống",24,99,[[0,640,870]],"Kiểm thử ngẫu nhiên mà lặp lại được, mỗi đêm hàng chục triệu lượt.","8","Dropbox, 2020"]},
/* [đường, nhịp vào, nhịp ra, loại] */
E:[[K,0,99,"d"],[KO,0,99,"d"],[MI,0,99,"d"],[CK,3,99,"b"],[TB,6,99,"b"],[NK,9,99,"b"],[TS,12,99,"b"],[XD,15,99,"b"],[BC,18,99,"b"],[MC,21,99,"b"],[HG,24,99,"b"]],
LOI:{2:[130,620],5:[640,620],8:[390,620],11:[390,870],14:[390,620],17:[130,620],20:[390,620],23:[130,620],26:[640,620]},
CHAY:{0:[[K,"g",0],[KO,"g",.6],[ng(KO),"g",1.3],[ng(MI),"g",1.9]],1:[[K,"g",0],[KO,"g",.7]],2:[...nhieu(K,"x",9,.1),...nhieu(KO,"x",9,.1,.3)],3:[[CK,"g",0],[K,"g",.6],[KO,"g",1.2]],
4:[[K,"g",0],[KO,"g",.6],[MI,"g",.3],[KO,"g",1]],5:[...nhieu(K,"x",4,.2),...nhieu(MI,"x",4,.2),...nhieu(KO,"x",8,.12,.4)],6:[[K,"c",0],[ng(K),"y",.6],[TB,"g",.3],[K,"g",1.2],[KO,"g",1.8]],
7:[[MI,"c",0],[ng(MI),"c",.6],[MI,"c",1.3]],8:[...nhieu(MI,"x",7,.15),...nhieu(ng(MI),"x",7,.15,.3)],9:[[NK,"g",0],[ng(MI),"g",.6],[MI,"c",1.1]],
10:[[K,"g",0],[K,"g",.3],[KO,"g",.5],[KO,"g",.8],[ng(MI),"c",1.6]],11:[[K,"g",0],[K,"g",.5],[K,"g",1],[ng(MI),"x",1.9]],12:[[K,"g",0],[K,"g",.5],[TS,"y",.3],[ng(KO),"g",.9],[ng(KO),"g",1.4],[ng(MI),"g",1.2],[ng(MI),"g",1.7]],
13:[[K,"g",0],[MI,"c",.6]],14:[[K,"x",0],[MI,"x",.5],[KO,"x",1.1]],15:[[XD,"y",0],[K,"g",.3],[MI,"c",.4],[ng(K),"c",1.1],[ng(MI),"g",1.1]],
16:[[ng(K),"c",0],[K,"g",.7]],17:[[ng(K),"x",0],[K,"x",.7]],18:[[BC,"y",0],[ng(K),"g",.5],[K,"g",.9]],19:[[K,"x",0],[K,"g",.4],[ng(MI),"g",1]],20:[...nhieu(K,"x",8,.11),...nhieu(ng(MI),"x",8,.11,.4)],21:[[MC,"y",0],[K,"g",.4],[ng(MI),"g",1]],
22:[[K,"g",0],[ng(K),"c",.2],[MI,"c",.3],[ng(MI),"g",.5]],23:[[K,"g",0],[ng(K),"x",.4],[K,"g",.9]],24:[...nhieu(HG,"y",7,.15),[MI,"g",1]],25:[[KO,"g",0],[KO,"g",.4],[ng(KO),"g",.8]],26:nhieu(KO,"x",9,.12),27:[[KO,"g",0],[KO,"g",.4],[ng(KO),"g",.9],[TB,"g",.3]],
28:[[CK,"g",0],[BC,"y",.1],[K,"g",.4],[TB,"g",.5],[KO,"g",.9],[NK,"g",1],[XD,"y",.8],[MC,"y",.3],[TS,"y",1.1],[ng(KO),"g",1.5],[ng(MI),"g",1.9],[HG,"y",.2]]},
VUNG:[],
KH:{1:[10,240,1010,790]},
KYHIEU:[["laptop","Máy Lan"],["laptophai","Máy Minh"],["maychu","Máy chủ"],["tru","Kho thuê"],["tudia","Kho tự xây"],["catkhoi","Cắt khối"],["vantay","Tên là băm"],["nhatky","Nhật ký file"],["songsong","Tải sớm"],["haiban","Hai bản"],["bacay","Ba cây"],["the","Mã cố định"],["hat","Hạt giống"]],
hinh:({el,C,D,R,tru,luc})=>({
 laptop:g=>{R(g,-42,-40,84,60,6);D(g,"M-56 34H56L48 46H-48Z");D(g,"M-22 -18H-6L0 -10H22V8H-22Z","d")},
 laptophai:g=>{R(g,-42,-40,84,60,6);D(g,"M-56 34H56L48 46H-48Z");D(g,"M-22 -18H-6L0 -10H22V8H-22Z");D(g,"M-12 0H12","n vg")},
 maychu:g=>{[-46,-14,18].forEach((y,i)=>{R(g,-50,y,100,28,6);C(g,-36,y+14,4,"d");D(g,`M2 ${y+14}H36`,i==1?"n vg":"n")})},
 tru:g=>tru(g,0,0,100,108,14),
 tudia:g=>{R(g,-50,-50,100,100,6);for(const y of[-34,-10,14])for(const x of[-34,-8,18])R(g,x,y,18,16,2,x==-8&&y==-10?"d":"k");D(g,"M-34 40H34","n vg")},
 catkhoi:g=>{R(g,-50,-26,100,52,4);D(g,"M-25 -26V26M0 -26V26M25 -26V26","n");R(g,2,-24,21,48,2,"d");D(g,"M-14 42H14M8 36L14 42L8 48","n vg")},
 vantay:g=>{D(g,"M-28 -40L-36 40M6 -40L-2 40M-46 -16H30M-50 16H26","n");C(g,34,22,15);D(g,"M27 22L33 28L43 15","n vg")},
 nhatky:g=>{R(g,-36,-50,72,100,5);[-34,-16,2,20].forEach((y,i)=>{C(g,-24,y,4,"d");D(g,`M-14 ${y}H${i%2?14:24}`,i==2?"n vg":"n")});D(g,"M-24 38H24","n vg")},
 songsong:g=>{D(g,"M-48 -30H10M-48 0H30M-48 30H50","n");R(g,-48,-38,34,16,3,"d");R(g,-22,-8,34,16,3,"d");R(g,4,22,34,16,3,"d");D(g,"M34 -36V-12M26 -20L34 -11L42 -20","n vg")},
 haiban:g=>{R(g,-46,-40,46,60,4);R(g,0,-20,46,60,4);D(g,"M-34 -24H-12M-34 -8H-12M12 -4H34M12 12H34","n");D(g,"M12 26H28","n vg");C(g,0,0,6,"d")},
 bacay:g=>{for(const x of[-38,0,38]){C(g,x,-30,7,x?"k":"d");D(g,`M${x} -22V-6M${x-10} 8V-6H${x+10}V8`,x?"n":"n vg");C(g,x-10,16,6);C(g,x+10,16,6)}D(g,"M-38 38H38","n vg")},
 the:g=>{R(g,-50,-32,100,64,8);C(g,-32,0,8,"d");D(g,"M-12 -10H36","n");D(g,"M-12 10H20","n vg")},
 hat:g=>{R(g,-36,-36,72,72,12);for(const[x,y]of[[-17,-17],[17,-17],[0,0],[-17,17],[17,17]])C(g,x,y,6,x||y?"k":"d");D(g,"M44 -20A48 48 0 0 1 44 20M36 14L44 21L51 12","n vg")}})
}})();
