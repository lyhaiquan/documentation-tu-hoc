import pathlib
S=pathlib.Path(__file__).resolve().parent/"11-7-src"
r=lambda n:(S/n).read_text(encoding='utf8')
src=r('head.txt')+r('html.txt')+r('sach.txt')+r('anim.js')+"===start\n"+r('start.js')+"===sol\n"+r('sol.js')+"===worker\n"+r('worker.js')
(S.parent.parent/'bai'/'11-7.txt').write_text(src,encoding='utf8')
