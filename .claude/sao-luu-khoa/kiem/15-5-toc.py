import json,re
d=json.load(open('D:/documentation-tu-hoc/nguon-giao-an/toc.json',encoding='utf-8'))
for k,v in d.items():
    for t in v['toc']:
        if re.search(r'SQL|[Ii]njection|SSRF|[Aa]uthori[sz]ation|[Aa]ccess [Cc]ontrol|[Ff]irewall|[Ee]gress|Network Polic|[Pp]rivilege|[Rr]edirect|IPv4.[Mm]apped|[Ll]ink.[Ll]ocal|[Pp]rivate [Aa]ddress|DNS [Ss]poof|[Pp]repared|Security of Web|[Cc]ross.[Ss]ite',t[1]):
            print(k,'|',v['path'].split('/')[-1][:60],'|',t[1],'|',t[2])
