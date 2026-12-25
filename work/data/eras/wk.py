# アルバムの英語版Wikipedia記事を探し、ジャンル欄とカテゴリーを wk.json に残す
import json,re,sys,time,urllib.request as R,urllib.parse as P,unicodedata as U
from concurrent.futures import ThreadPoolExecutor as T
sys.stdout.reconfigure(encoding='utf8')
def j(d):
    time.sleep(1.5)
    for k in range(8):
        try:return json.load(R.urlopen(R.Request('https://en.wikipedia.org/w/api.php?'+P.urlencode(dict(d,format='json',action='query')),headers={'User-Agent':'jazz-atlas-personal/1.0'}),timeout=12))
        except Exception as e:print('再試行',str(e)[:60],flush=True);time.sleep(int(getattr(e,'headers',{}).get('Retry-After') or 5)+1)
    return {}
n=lambda s:re.sub(r'\W','',U.normalize('NFKD',s).lower())
A=[l.rstrip('\n').split('|') for l in open('list.txt',encoding='utf8') if l[0]!='#'];A=[a for a in A if a[3]]
def cands(a):
    t,b=a[3],a[0];return [t,t+' (album)',f'{t} ({b} album)',f'{t} ({b.replace("The ","")} album)']
C={};names=sorted({c for a in A for c in cands(a)});B=[names[i:i+50] for i in range(0,len(names),50)]
def get(b):
    d=j(dict(prop='revisions',rvprop='content',rvslots='main',rvsection=0,redirects=1,titles='|'.join(b)));q=d.get('query',{});m={x['from']:x['to'] for x in q.get('normalized',[])+q.get('redirects',[])};pg={p['title']:p.get('revisions',[{}])[0].get('slots',{}).get('main',{}).get('*','') for p in q.get('pages',{}).values() if 'missing' not in p}
    o={}
    for x in b:
        y=m.get(x,x);y=m.get(y,y)
        if y in pg:o[x]=(y,pg[y])
    return o
with T(1) as p:
    for o in p.map(get,B):C.update(o)
G=lambda s:re.sub(r'\s+',' ',re.sub(r'\[\[(?:[^|\]]*\|)?([^\]]*)\]\]|<[^>]+>|\{\{|\}\}',r'\1',(re.search(r'\|\s*genre\s*=(.*?)\n\s*\|',s,re.S) or ['',''])[1]))[:200]
W={};miss=[]
def ok(a,s):return re.search(r'infobox (album|soundtrack)',s,re.I) and any(n(w) in n(s) for w in [a[0]]+a[0].replace(',','').split(' & ')+[a[0].split()[-1]])
for a in A:
    for c in reversed(cands(a)):
        if c in C and ok(a,C[c][1]):W[a[0]+'|'+a[3]]=[C[c][0],G(C[c][1]),C[c][1][:3000]];break
    else:miss.append(a)
sv=lambda:json.dump({k:v[:2] for k,v in W.items()},open('wk.json','w',encoding='utf8'),ensure_ascii=False)
sv();print('題名で一致',len(W),'検索へ',len(miss),flush=True)
def se(a):
    r=j(dict(list='search',srsearch=f'{a[3]} {a[0]} album',srlimit=3)).get('query',{}).get('search',[]);
    for x in r:
        o=get([x['title']])
        if x['title'] in o and ok(a,o[x['title']][1]) and (n(a[3])[:12] in n(x['title']) or n(x['title'].split(' (')[0]) in n(a[3])):return a,[o[x['title']][0],G(o[x['title']][1]),'']
    return a,None
with T(1) as p:
    for a,r in p.map(se,miss):
        if r:W[a[0]+'|'+a[3]]=r;sv()
json.dump({k:v[:2] for k,v in W.items()},open('wk.json','w',encoding='utf8'),ensure_ascii=False)
print(len(A),len(W));s=''
for l in open('list.txt',encoding='utf8'):
    if l[0]=='#':print('##',l.split('|')[1]);continue
    a=l.split('|')
    if a[3]:w=W.get(a[0]+'|'+a[3]);print(a[0][:22],'|',a[3][:34],'→',(w[1][:90] or '(欄なし)')+' @'+w[0][:40] if w else '記事なし')
