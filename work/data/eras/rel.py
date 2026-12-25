# 年が食い違う盤の発売年を、Wikipediaの記事の欄で確かめる
import json,re,sys,urllib.request as R,urllib.parse as P,time
sys.stdout.reconfigure(encoding='utf8')
W=json.load(open('wk.json',encoding='utf8'));J=json.load(open('mb.json',encoding='utf8'));T={}
for l in open('list.txt',encoding='utf8'):
    a=l.split('|');k=a[0]+'|'+a[3]
    if l[0]!='#' and a[3] and k in W and J.get(k) and J[k][2]!=a[4]:T[W[k][0]]=(k,a[4],J[k][2])
for i in range(6):
    try:d=json.load(R.urlopen(R.Request('https://en.wikipedia.org/w/api.php?'+P.urlencode(dict(action='query',format='json',prop='revisions',rvprop='content',rvslots='main',rvsection=0,titles='|'.join(T))),headers={'User-Agent':'jazz-atlas-personal/1.0'}),timeout=15));break
    except Exception as e:print(e,flush=True);time.sleep(int(getattr(e,'headers',{}).get('Retry-After') or 5)+1)
for p in d['query']['pages'].values():
    s=p['revisions'][0]['slots']['main']['*'];print(T[p['title']],re.findall(r'\|\s*(released|recorded)\s*=\s*(.{0,60})',s))
