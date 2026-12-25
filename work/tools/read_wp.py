# 豆知識の候補を、Wikipediaの本文から該当する文を抜き出して確かめる。1回の問い合わせで最大40記事をまとめて取る
import sys,json,re,os,time,html,urllib.request,urllib.parse
c=json.load(open('wp.json',encoding='utf8')) if os.path.exists('wp.json') else {}
rows=[l.strip().split('|') for l in open(sys.argv[1],encoding='utf8') if l.strip()]
def clean(x):
    x=re.sub(r'(?s)<!--.*?-->|<ref[^>]*/>|<ref.*?</ref>','',x)
    for _ in range(6):x=re.sub(r"\{\{(?:lang\|[^|{}]*|nihongo|Lang\|[^|{}]*|読み仮名|ruby)\|([^|{}]*)[^{}]*\}\}",r'\1',x);x=re.sub(r'\{\{[^{}]*\}\}','',x)
    x=re.sub(r'\[\[(?:File|Image|ファイル|画像):.*?\]\]\n','',x);x=re.sub(r'\[\[(?:[^\]|]*\|)?([^\]]*)\]\]',r'\1',x);return html.unescape(re.sub(r"'{2,}|<[^>]+>",'',x))
for L in ('en','ja'):
    ts=[r[1] for r in rows if r[0]==L and L+':'+r[1] not in c]
    for i in range(0,len(ts),20):
        g=ts[i:i+20];d=urllib.parse.urlencode(dict(action='query',prop='revisions',rvprop='content',rvslots='main',redirects=1,format='json',formatversion=2,titles='|'.join(g))).encode()
        for k in range(4):
            try:q=json.load(urllib.request.urlopen(urllib.request.Request(f'https://{L}.wikipedia.org/w/api.php',d,{'User-Agent':'jazz-reading-check/1.0'}),timeout=40))['query'];break
            except urllib.error.HTTPError as e:print('wait',e.code,file=sys.stderr);time.sleep(int(e.headers.get('retry-after') or 10)+1)
        m={}
        for z in ('normalized','redirects'):
            for y in q.get(z,[]):m[y['from']]=y['to']
        P={p['title']:p for p in q['pages']}
        for t in g:
            u=t
            while u in m and m[u]!=u:u=m[u]
            p=P.get(u,{});c[L+':'+t]=[u,clean(p['revisions'][0]['slots']['main']['content']) if 'revisions' in p else '']
        json.dump(c,open('wp.json','w',encoding='utf8'),ensure_ascii=False);time.sleep(1)
for r in rows:
    t,x=c.get(r[0]+':'+r[1],['?','']);print('##',r[1],'→',t,len(x));n=0
    for s in re.split(r'(?<=[.!?])\s+|\n|(?<=。)',x):
        if n<5 and len(s)>25 and any(re.search(w,s) for w in r[2:]):print('  -',s.strip()[:330]);n+=1
