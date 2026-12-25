# 国立国会図書館サーチで本の実在を1件ずつ確かめ、openBDの内容紹介も控える。使い方: read_ndl.py 入力(タイトル|著者) 出力json
import sys,json,time,re,urllib.request,urllib.parse,xml.etree.ElementTree as X,os
q=[l.rstrip('\n').split('|') for l in open(sys.argv[1],encoding='utf8') if l.strip()];o=json.load(open(sys.argv[2],encoding='utf8')) if os.path.exists(sys.argv[2]) else {}
def get(u):
    for k in range(8):
        try:return urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0 book-check'}),timeout=25).read()
        except Exception as e:time.sleep(2+k)
    return None
t0=time.time()
for t,a in q:
    if t+'|'+a in o or time.time()-t0>3000:continue
    p={'title':t,'cnt':12}
    if a:p['creator']=a
    b=get('https://ndlsearch.ndl.go.jp/api/opensearch?'+urllib.parse.urlencode(p));r=[]
    if b is None:print('NG',t);continue
    for it in X.fromstring(b).iter('item'):
        g=lambda n:[e.text or '' for e in it.iter() if e.tag.split('}')[-1]==n]
        ids=[(list(e.attrib.values()) or [''])[0]+' '+(e.text or '') for e in it.iter() if e.tag.split('}')[-1]=='identifier']
        r.append(dict(t=(g('title') or [''])[0],a=g('creator')[:4],p=g('publisher')[:1],d=(g('issued') or g('date') or [''])[0],l=(g('link') or [''])[0],i=[x.split()[-1] for x in ids if 'ISBN' in x][:1],c=g('category')[:2]))
    o[t+'|'+a]=r;json.dump(o,open(sys.argv[2],'w',encoding='utf8'),ensure_ascii=False,indent=0);time.sleep(.6)
