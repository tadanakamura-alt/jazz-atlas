# MusicBrainzと発売年が違う盤を、英語版Wikipediaの発売日で確かめる → yr.json（見た記事の題名と発売日）
import json,re,time,os,subprocess,urllib.request as R,urllib.parse as P
Y=json.load(open('yr.json')) if os.path.exists('yr.json') else {}
o=subprocess.run(['python3','build.py'],capture_output=True,text=True).stdout
K=[re.match(r'年 (.*) (\d{4}) / (\d+) \S+$',l) for l in o.split('\n')];K=[(m[1],int(m[2]),int(m[3])) for m in K if m]
def w(**q):
    u='https://en.wikipedia.org/w/api.php?'+P.urlencode({'format':'json',**q})
    for k in range(6):
        try:return json.load(R.urlopen(R.Request(u,headers={'User-Agent':'jazz-atlas-personal/1.0'}),timeout=15))
        except Exception as e:time.sleep(int(getattr(e,'headers',{}).get('Retry-After') or 3)+1)
for k,a,b in K:
    if k in Y:continue
    n,t=k.split('|');d=w(action='query',generator='search',gsrsearch=f'{t} {n} album',gsrlimit=4,prop='revisions',rvprop='content',rvslots='main',rvsection=0)
    if not d:continue
    r=[]
    for p in sorted(d.get('query',{}).get('pages',{}).values(),key=lambda p:p['index']):
        x=p['revisions'][0]['slots']['main']['*'];m=re.search(r'\|\s*released\s*=(.*)',x);
        if m and n.split()[-1].lower()[:5] in x.lower():r.append([p['title'],re.sub(r'<ref.*|\{\{(?:start|release) date\|','',m[1],flags=re.I)[:60].strip()])
    Y[k]=r;json.dump(Y,open('yr.json','w',encoding='utf8'),ensure_ascii=False);print(k,a,'/',b,'→',r[:2],flush=True);time.sleep(.6)
