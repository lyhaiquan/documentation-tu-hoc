K='D:/Temp/claude/s/808512082245/scratchpad/kafka/'
s=open(K+'trang.html',encoding='utf8').read().replace('/*IDX*/',open(K+'out/idx.json').read())
open('ben-trong/mau-kafka.html','w',encoding='utf8',newline='\n').write(s)
