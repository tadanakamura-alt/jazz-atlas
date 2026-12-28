# list.txt のアルバムを MusicBrainz で確かめ、番号・題名・年・名義を mb.json に残す（途中から再開できる。先に ../eras/mb.json を使う）
import json,time,re,os,urllib.request as R,urllib.parse as P,unicodedata as U,sys
J=json.load(open('mb.json',encoding='utf8')) if os.path.exists('mb.json') else {}
E={k:v for k,v in json.load(open('../eras/mb.json',encoding='utf8')).items() if v and v!='x'}
n=lambda s:re.sub(r'\W','',U.normalize('NFKD',s.replace('ø','o').replace('Ø','O').replace('ł','l')).lower());q=lambda s:re.sub(r'(["\\])',r'\\\1',s)
A=[]
for l in open('list.txt',encoding='utf8'):
    if l[0]=='#':continue
    f=l.rstrip('\n').split('|')
    for a in f[3].split(';'):
        t,y=a.rsplit('=',1);A.append((f[0],t,int(y)))
A=list(dict.fromkeys(A));key=lambda a:a[0]+'|'+a[1]
last=[0]
def g(u):
    for k in range(30):
        time.sleep(max(0,1.05-(time.time()-last[0])));last[0]=time.time()
        try:return json.load(R.urlopen(R.Request('https://musicbrainz.org/ws/2/'+u,headers={'User-Agent':'jazz-atlas-personal/1.0'}),timeout=30))
        except Exception as e:time.sleep(2);er=e
    print('ERR',er,flush=True)
def pick(a,rs):
    nm,t,y=a;z=[r for r in rs if n(r['title'])==n(t) or (len(n(t))>5 and (n(t) in n(r['title']) or n(r['title']) in n(t)))]
    ln=n(nm.replace(' Jr.','').replace(', Jr.','').split()[-1]);z=[r for r in z if ln in n(' '.join(c['name']+' '+c['artist']['name']+' '+' '.join(x['name'] for x in c['artist'].get('aliases',[])) for c in r['artist-credit']))]
    z.sort(key=lambda r:(n(r['title'])!=n(t),r.get('primary-type')!='Album',abs(int((r.get('first-release-date') or '3000')[:4])-y),bool(r.get('secondary-types'))))
    if z:r=z[0];return [r['id'],r['title'],r.get('first-release-date','')[:4],[[c['artist']['id'],c['artist']['name'],c.get('joinphrase','')] for c in r['artist-credit']],r.get('primary-type'),r.get('secondary-types',[])]
for a in A:
    if key(a) not in J and key(a) in E:J[key(a)]=E[key(a)]
T=[a for a in A if key(a) not in J];print('残り',len(T),'/',len(A),flush=True)
B=int(sys.argv[1]) if len(sys.argv)>1 else 4 # まとめて聞く数。多いときは見つからなくても確定しない
for i in range(0,len(T),B):
    c=T[i:i+B];d=g('release-group?fmt=json&limit=100&query='+P.quote(' OR '.join(f'(releasegroup:"{q(x[1])}" AND artist:"{q(x[0].split()[-1] if x[0].endswith(("Jr.","III")) is False else x[0].split()[-2].strip(","))}")' for x in c)))
    if d is None:continue
    for x in c:
        r=pick(x,d['release-groups'])
        if r or B<=2:J[key(x)]=r
    json.dump(J,open('mb.json','w',encoding='utf8'),ensure_ascii=False)
print('完了',[k for k,v in J.items() if not v],flush=True)
