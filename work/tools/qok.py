# 直接開いてよいQobuzの番号（qobuz.js の QOK）を作る。data/qobuz_area.json は {番号: [その番号のページが見つかった国]}。
# 日本のページがあるか、2か国以上で見つかったものだけ。本人が日本で開けたと確かめたものは data/qobuz_open.txt、開けなかったものは data/qobuz_ng.txt に1行ずつ書く
import json,re
A=json.load(open('data/qobuz_area.json'));rd=lambda f:{l.split()[0] for l in open(f,encoding='utf-8') if l.strip() and l[0]!='#'}
ok,ng=rd('data/qobuz_open.txt'),rd('data/qobuz_ng.txt')
p='../qobuz.js';s=open(p,encoding='utf-8').read();d=open('../data.js',encoding='utf-8').read()+open('../tvlink.js',encoding='utf-8').read()+open('../content.js',encoding='utf-8').read()+open('../features5.js',encoding='utf-8').read()
used=set(re.findall(r"'[0-9a-f-]{36}':'([a-z0-9]+)'",s))|{m for m in A if m in d}|ok
Q=sorted(k for k in used if k not in ng and (k in ok or 'jp-ja' in A.get(k,()) or len(A.get(k,()))>1))
s=re.sub(r'\n/\* 直接開いてよい番号.*\Z','',s.rstrip(),flags=re.S)
h=s[:s.index('window.QALBUM')];N={}
for k,n in re.findall(r"'[0-9a-f-]{36}':(\d+), *// ([^\n（(]+)",h):N[n.strip()]=int(k)
for l in open('data/qobuz_names.txt',encoding='utf-8'):
    if l.strip() and l[0]!='#':k,n=l.rstrip('\n').split('\t');N[n]=int(k)
s+='\n/* 直接開いてよい番号（work/tools/qok.py で作る） */\nwindow.QOK=new Set("'+' '.join(Q)+'".split(" "));\n'
s+='/* 名前から人の番号（同じく qok.py で、上の注釈と data/qobuz_names.txt から作る） */\nwindow.QNAME='+json.dumps(N,ensure_ascii=False,separators=(',',':'))+';\n'
open(p,'w',encoding='utf-8',newline='\n').write(s);print(len(used),'のうち直接開く',len(Q))
