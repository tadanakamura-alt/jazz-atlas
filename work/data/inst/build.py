# list.txt + mb.json + fix.json → サイト直下の insts.js。fix.json は {"名前|題名": [番号,題名,年,[[人の番号,名前]]] か "x"（載せない）, "@名前": 人の番号}、year.json は {"名前|題名": 年}
import json,re,unicodedata as U,urllib.parse as P,os
def ld(f):return json.load(open(f,encoding='utf8')) if os.path.exists(f) else {}
J=ld('mb.json');FIX=ld('fix.json');YEAR=ld('year.json')
n=lambda s:re.sub(r'\W','',U.normalize('NFKD',s.replace('ø','o').replace('Ø','O').replace('ł','l')).lower())
G=[];bad=[];PID={}
def rec(nm,t):
    r=FIX.get(nm+'|'+t) or J.get(nm+'|'+t);return None if r in(None,'x') else r
L=[l.rstrip('\n').split('|') for l in open('list.txt',encoding='utf8')]
for f in L:
    if f[0][0]=='#':continue
    c={}
    for a in f[3].split(';'):
        r=rec(f[0],a.rsplit('=',1)[0])
        if r:
            for x in r[3]:
                if x[0]!='x' and n(x[1])==n(f[0]):c[x[0]]=c.get(x[0],0)+1
    if '@'+f[0] in FIX:PID[f[0]]=FIX['@'+f[0]]
    elif c:
        PID.setdefault(f[0],max(c,key=c.get))
        if len(c)>1:print('同名',f[0],c)
for f in L:
    if f[0][0]=='#':
        G.append(dict(id=f[0][1:],t=f[1],d=f[2],m=f[3],u=[['Wikipedia「'+f[4]+'」（英語版）','https://en.wikipedia.org/wiki/'+P.quote(f[4].replace(' ','_'))]],p=[]));continue
    al=[]
    for a in f[3].split(';'):
        t,y=a.rsplit('=',1);k=f[0]+'|'+t;r=rec(f[0],t);y=int(y)
        if not r:
            if FIX.get(k)!='x':bad.append(k)
            continue
        ry=int(r[2] or 0)
        if n(r[1])!=n(t):print('題名',k,'→',r[1])
        if ry!=y and k not in YEAR:print('年',k,y,'/',ry,r[0])
        s='';
        for i,c in enumerate(r[3]):s+=c[1]+((c[2] if len(c)>2 else '') or (' & ' if i<len(r[3])-1 else ''))
        al.append([r[0],r[1] if n(r[1])==n(t) else t,YEAR.get(k,y),s.strip()])
    if f[0] not in PID:print('番号なし',f[0],[rec(f[0],a.rsplit('=',1)[0]) for a in f[3].split(';')][:1]);continue
    if not al:print('盤なし',f[0]);continue
    G[-1]['p'].append([PID[f[0]],f[1],f[2],al,f[0]])
open('../../../insts.js','w',encoding='utf8',newline='\n').write('/* 楽器ごとの代表的な人と代表作。work/data/inst/build.py が list.txt から作る。選び方と紹介文はAIを使って書いたもの。題名・名義・発売年は MusicBrainz、担当楽器は英語版Wikipediaで確認。p の1件は [人の番号,名前,紹介,[[盤の番号,題名,年,名義],…],英語名] */\nwindow.INSTS=[\n'+',\n'.join(json.dumps(g,ensure_ascii=False,separators=(',',':')) for g in G)+'];\n')
print(len(G),'楽器',len({p[0] for g in G for p in g['p']}),'人',len({a[0] for g in G for p in g['p'] for a in p[3]}),'枚','見つからない',len(bad),bad)
