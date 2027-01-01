import pathlib
S=pathlib.Path(r'D:/Temp/claude/s/808512082245/scratchpad')
go=(S/'kiem/11-3-go/breaker.go').read_text(encoding='utf8').replace('\t','    ').rstrip()
demo=(S/'kiem/11-3-go/demo.go').read_text(encoding='utf8').replace('\t','    ').rstrip()
src=(S/'kiem/11-3-than.txt').read_text(encoding='utf8').replace('@@BREAKER@@',go).replace('@@DEMO@@',demo)
(S/'bai/11-3.txt').write_text(src,encoding='utf8')
