# ジャケットの有無を Cover Art Archive で見る（cover.json に残す）
import json,os,sys,urllib.request as R
from concurrent.futures import ThreadPoolExecutor as T
sys.stdout.reconfigure(encoding='utf8')
s=open('../../../eras.js',encoding='utf8').read();E=json.loads(s[s.index('['):].rstrip().rstrip(';'))
C=json.load(open('cover.json')) if os.path.exists('cover.json') else {}
class N(R.HTTPRedirectHandler):
    def redirect_request(*a):return None
O=R.build_opener(N)
def f(p):
    i=p[3][0]
    if C.get(i)==1:return
    try:O.open(R.Request(f'https://coverartarchive.org/release-group/{i}/front-250',method='HEAD',headers={'User-Agent':'jazz-atlas/1'}),timeout=15);C[i]=1
    except Exception as e:C[i]=1 if getattr(e,'code',0) in(302,307) else getattr(e,'code',0)
P={p[3][0]:p for g in E for p in g['p'] if p[3]}
with T(6) as t:list(t.map(f,P.values()))
json.dump(C,open('cover.json','w'))
print(len(P),[(p[6],p[3][1],C[i]) for i,p in P.items() if C[i]!=1])
