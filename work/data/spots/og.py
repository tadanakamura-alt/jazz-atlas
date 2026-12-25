import json,re,time,ssl,urllib.request as R,urllib.parse as P,html,io,os
from concurrent.futures import ThreadPoolExecutor as T
x=open('../../../spots.js',encoding='utf8').read()
g=lambda k:json.loads(re.search(r'window\.'+k+r'=(\[.*?\n?\]);',x,re.S)[1])
A=[('V',i,r) for i,r in enumerate(g('VENUES'))]+[('S',i,r) for i,r in enumerate(g('SHOPS'))]
OT=re.compile('san-tatsu|hatenablog|openstreetmap|recordstoreday|hokkaido-np|gendai|tottorimagazine|miyazaki-live-house|tabelog|navitime|dive-hiroshima|gourmet-kamo|yamashiro-spa|takanabe-kankou|jazztownkobe|//(x|www.facebook|www.instagram|instagram|twitter).com')
c=ssl.create_default_context()
S=os.environ['SC']+'/og/';os.makedirs(S,exist_ok=True)
H={'User-Agent':'Mozilla/5.0 (compatible; jazz-atlas/0.1)','Accept-Language':'ja'}
from PIL import Image
def f(a):
    k,i,r=a;u=r[4]
    if OT.search(u):return [k,i,r[2],'他サイト']
    try:
        q=R.urlopen(R.Request(u,headers=H),timeout=10,context=c);b=q.read(400000);t=b.decode((re.search(rb'charset=["\']?([\w-]+)',b) or [0,b'utf8'])[1].decode(),'replace')
        m=re.search(r'<meta[^>]+(?:property|name)=["\']og:image(?::url)?["\'][^>]*?content=["\']([^"\']+)',t) or re.search(r'<meta[^>]+content=["\']([^"\']+)["\'][^>]+(?:property|name)=["\']og:image["\']',t)
        if not m:return [k,i,r[2],'指定なし']
        v=P.urljoin(q.geturl(),html.unescape(m[1]))
        if v.startswith('http:'):v='https:'+v[5:]
        v=P.quote(v,safe=":/?&=%~,+;@!$'()*#")
        z=R.urlopen(R.Request(v,headers={**H,'Referer':'https://tadanakamura-alt.github.io/'}),timeout=10,context=c).read(4000000)
        im=Image.open(io.BytesIO(z));w=im.size;im=im.convert('RGB');im.thumbnail((240,180));im.save(f'{S}{k}{i}.jpg');return [k,i,r[2],'OK',v,w,len(z)//1024]
    except Exception as e:return [k,i,r[2],str(e)[:50]]
with T(24) as p:O=list(p.map(f,A))
json.dump(O,open('og.json','w',encoding='utf8'),ensure_ascii=False)
from collections import Counter;print(Counter(o[3] for o in O))
from PIL import ImageDraw
L=[o for o in O if o[3]=='OK'];W=8;n0=48
for s in range(0,len(L),n0):
    G=L[s:s+n0];im=Image.new('RGB',(W*190,((len(G)-1)//W+1)*160),'white');d=ImageDraw.Draw(im)
    for n,o in enumerate(G):
        t=Image.open(f'{S}{o[0]}{o[1]}.jpg');t.thumbnail((185,140));im.paste(t,(n%W*190,n//W*160));d.text((n%W*190,n//W*160+143),f'{o[0]}{o[1]} {o[5][0]}x{o[5][1]} {o[6]}K',fill='red')
    im.save(f'{S}sheet{s//n0}.png')
print(len(L),[(o[0]+str(o[1]),o[2],o[6]) for o in L if o[6]>400])
