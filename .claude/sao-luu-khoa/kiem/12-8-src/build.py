import pathlib
S = pathlib.Path(__file__).parent
sim = (S/'mophong.js').read_text(encoding='utf8').rstrip()
thu = (S/'thu.mjs').read_text(encoding='utf8').rstrip()
sol = (S/'sol.js').read_text(encoding='utf8').rstrip()
src = (S/'than.txt').read_text(encoding='utf8')
src = src.replace('<<SIM>>', sim).replace('<<THU>>', thu).replace('<<SOL>>', sol)
(S.parent.parent/'bai'/'12-8.txt').write_text(src, encoding='utf8', newline='\n')
