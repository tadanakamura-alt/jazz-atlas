# list.txt の人とアルバムを MusicBrainz で確かめ、番号と発売年を mb.json に残す（途中から再開できる）
import json,time,re,os,urllib.request as R,urllib.parse as P,unicodedata as U,sys
sys.stdout.reconfigure(encoding='utf8')
J=json.load(open('mb.json',encoding='utf8')) if os.path.exists('mb.json') else {}
n=lambda s:re.sub(r'\W','',U.normalize('NFKD',s).lower());q=lambda s:re.sub(r'(["\\])',r'\\\1',s)
last=[0]
def g(u):
    for k in range(12):
        time.sleep(max(0,1.05-(time.time()-last[0])));last[0]=time.time()
        try:return json.load(R.urlopen(R.Request('https://musicbrainz.org/ws/2/'+u,headers={'User-Agent':'jazz-atlas-personal/1.0 (https://tadanakamura-alt.github.io/jazz-atlas/)'}),timeout=12))
        except Exception as e:time.sleep(2);er=e
    print('ERR',er);return {}
A=[l.rstrip('\n').split('|') for l in open('list.txt',encoding='utf8') if l[0]!='#'];key=lambda a:a[0]+'|'+a[3]
b0=lambda a:re.split(r' & |, (?=Al Di)',a)[0] if ' & ' in a and 'Tears' not in a and 'Wood' not in a else a
def save():json.dump(J,open('mb.json','w',encoding='utf8'),ensure_ascii=False)
def pick(a,rs):
    t,y=a[3],int(a[4]);z=[r for r in rs if n(r['title'])==n(t) or (len(n(t))>5 and (n(t) in n(r['title']) or n(r['title']) in n(t)))]
    z=[r for r in z if any(n(b0(a[0]).replace('The ','')) in n(c['artist']['name']+' '+' '.join(x['name'] for x in c['artist'].get('aliases',[]))+c.get('name','')) for c in r['artist-credit']) or len(rs)<4]
    z.sort(key=lambda r:(n(r['title'])!=n(t),r.get('primary-type')!='Album',abs(int((r.get('first-release-date') or '3000')[:4])-y),bool(r.get('secondary-types'))))
    if z:r=z[0];return [r['id'],r['title'],r.get('first-release-date','')[:4],[[c['artist']['id'],c['artist']['name']] for c in r['artist-credit']],r.get('primary-type'),r.get('secondary-types',[])]
T=[a for a in A if a[3] and not J.get(key(a))]
for i in range(0,len(T),2):
    c=T[i:i+2];q1=' OR '.join(f'(releasegroup:"{q(a[3])}" AND artist:"{q(b0(a[0]))}")' for a in c)
    rs=g('release-group?fmt=json&limit=40&query='+P.quote(q1)).get('release-groups',[])
    for a in c:J[key(a)]=pick(a,rs)
    save();print(i,len(rs),flush=True)
T=[a for a in A if not a[3] and not J.get(key(a))]
for i in range(0,len(T),2):
    c=T[i:i+2];rs=g('artist?fmt=json&limit=60&query='+P.quote(' OR '.join(f'artist:"{q(a[0])}"' for a in c))).get('artists',[])
    for a in c:
        z=[r for r in rs if n(a[0]) in [n(r['name'])]+[n(x['name']) for x in r.get('aliases',[])]];J[key(a)]=['','','',[[z[0]['id'],z[0]['name'],z[0].get('disambiguation','')]],'',''] if z else None
    save()
print('done',len(J),[k for k,v in J.items() if not v])
