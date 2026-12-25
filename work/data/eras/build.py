# list.txt + mb.json + wk.json → サイト直下の eras.js
import json,re,sys,urllib.parse as P
sys.stdout.reconfigure(encoding='utf8')
J=json.load(open('mb.json',encoding='utf8'));W=json.load(open('wk.json',encoding='utf8'));FIX=json.load(open('fix.json',encoding='utf8'))
YEAR=json.load(open('year.json',encoding='utf8'))
JA={'秋吉敏子':'Toshiko Akiyoshi','渡辺貞夫':'Sadao Watanabe','日野皓正':'Terumasa Hino','山下洋輔トリオ':'Yosuke Yamashita Trio','菊地雅章':'Masabumi Kikuchi','福居良':'Ryo Fukui','鈴木勲':'Isao Suzuki','山本剛':'Tsuyoshi Yamamoto','上原ひろみ':'Hiromi','高柳昌行':'Masayuki Takayanagi','大友良英':'Otomo Yoshihide','峰厚介':'Kosuke Mine'}
G=[];bad=[]
for l in open('list.txt',encoding='utf8'):
    f=l.rstrip('\n').split('|')
    if l[0]=='#':G.append(dict(k=f[0][1:],id=f[1],t=f[2],y=f[3],d=f[4],m=f[5],u=[['Wikipedia「'+f[6]+'」（英語版）','https://en.wikipedia.org/wiki/'+P.quote(f[6].replace(' ','_'))]],p=[]));continue
    k=f[0]+'|'+f[3];r=FIX.get(k) or J.get(k)
    if r=='x' or not r:bad.append(k);continue
    main=r[3][0]
    al=0
    if f[3]:
        y=int(r[2] or 0)
        if y!=int(f[4]):
            # list.txt の年は発売年。MusicBrainz/Wikidata には録音年や再発の年が入っていることがあるので、YEAR に入れたものだけ相手の年にする
            print('年',k,f[4],'/',y,r[1]);y=YEAR.get(k,int(f[4]))
        al=[r[0],f[3],y,' & '.join(dict.fromkeys(c[1] for c in r[3]))]
        ws=f[0].split(' & ')[0].split(',')[0].split()[-1].lower()
        c=[c for c in r[3] if ws in c[1].lower()];main=(c or r[3])[0]
        if not c:print('名義',k,r[3])
    pid=FIX.get('@'+f[0]) or main[0]
    w=W.get(k);G[-1]['p'].append([pid,f[1],f[2],al,f[5],w[0] if w else '',f[0] if f[0]!=f[1] else JA.get(f[0],main[1])])
open('../../../eras.js','w',encoding='utf8',newline='\n').write('/* ジャズの種類（k=s）と、ほかのジャンルと混ざった音楽（k=x）。data/eras/build.py が list.txt から作る。選び方と紹介文はAIを使って書いたもの。題名・名義・発売年は MusicBrainz、ジャンルは英語版Wikipediaなどで確認 */\nwindow.ERAS=[\n'+',\n'.join(json.dumps(g,ensure_ascii=False,separators=(',',':')) for g in G)+'];\n')
print(len(G),sum(len(g['p']) for g in G),'人',len({p[0] for g in G for p in g['p']}),'盤',len({p[3][0] for g in G for p in g['p'] if p[3]}),'見つからない:',bad)
