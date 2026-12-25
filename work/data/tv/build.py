# list.txt + mb.json + qobuz.json → サイト直下の tvlink.js。曲が盤に入っていると確かめられないものは載せない
import json,re
D=json.load(open('mb.json'));Q=json.load(open('qobuz.json'))
T=re.findall(r"^\[[A-Z],'((?:[^'\\]|\\.)*)'",open('../../../read.js',encoding='utf8').read().split('window.BOOKS')[0],re.M)
o={};bad=[]
for l in open('list.txt',encoding='utf8'):
    if l[0]=='#' or not l.strip():continue
    k,a,b,y,s,n=(l.rstrip('\n').split('|')+['']*6)[:6]
    t=[x for x in T if k in x]
    if len(t)!=1:bad.append(('題名',k,len(t)));continue
    d=D.get(a+'|'+b)
    if not d or not d['c']:bad.append(('盤',a,b));continue
    g=d['c'][0]
    if s and not d['s'].get(s):bad.append(('曲',a,b,s));continue
    if y and g[2] and abs(int(g[2][:4])-int(y))>1:print('年の違い',a,b,y,g[1],g[2])
    if not (y or g[2]):bad.append(('年',a,b));continue
    o.setdefault(t[0].replace("\\'","'"),[]).append([g[0],b,int(y or g[2][:4]),g[5],s,n,Q.get(a+'|'+b,'')])
open('../../../tvlink.js','w',encoding='utf8',newline='\n').write('/* 豆知識に出てくる曲とアルバム。work/data/tv/build.py が list.txt から作る。盤の番号と曲の収録は MusicBrainz で確認 */\nwindow.TLINK={\n'+',\n'.join(json.dumps(t,ensure_ascii=False)+':'+json.dumps(v,ensure_ascii=False,separators=(',',':')) for t,v in o.items())+'};\n')
print(len(o),'話 /',len(T),'音楽',sum(map(len,o.values())));print(*bad,sep='\n')
