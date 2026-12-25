import json,sys,urllib.request as R,urllib.parse as P,time
sys.stdout.reconfigure(encoding='utf8')
W=json.load(open('wk.json',encoding='utf8'));J={k:v for k,v in json.load(open('mb.json',encoding='utf8')).items() if v}
def sq(q):
    for k in range(4):
        try:return json.load(R.urlopen(R.Request('https://query.wikidata.org/sparql?format=json',data=P.urlencode({'query':q}).encode(),headers={'User-Agent':'jazz-atlas-personal/1.0','Accept':'application/sparql-results+json'}),timeout=40))['results']['bindings']
        except Exception as e:print(str(e)[:80],flush=True);time.sleep(int(getattr(e,'headers',{}).get('Retry-After') or 4)+1)
    return []
K=[k for k in W];D={}
for i in range(0,len(K),70):
    t=' '.join('"%s"@en'%W[k][0].replace('\\','\\\\').replace('"','\\"') for k in K[i:i+70])
    for b in sq('SELECT ?t ?rg ?y ?a ?an WHERE { VALUES ?t {%s} ?s <http://schema.org/name> ?t; <http://schema.org/isPartOf> <https://en.wikipedia.org/>; <http://schema.org/about> ?i. OPTIONAL{?i wdt:P436 ?rg} OPTIONAL{?i wdt:P577 ?d. BIND(YEAR(?d) AS ?y)} OPTIONAL{?i wdt:P175 ?p. ?p wdt:P434 ?a. ?p rdfs:label ?an. FILTER(LANG(?an)="en")} }'%t):
        D.setdefault(b['t']['value'],[]).append([b.get(x,{}).get('value','') for x in('rg','y','a','an')])
    time.sleep(1)
n=0
for k in K:
    r=D.get(W[k][0],[]);rg=[x for x in r if x[0]]
    if J.get(k):
        if rg and J[k][0] not in{x[0] for x in rg}:print('違い',k,J[k][:3],rg[0])
        continue
    if rg and any(x[2] for x in rg):
        g=rg[0][0];ar=[];ys=sorted(x[1] for x in rg if x[1])
        for x in rg:
            if x[0]==g and x[2] and [x[2],x[3]] not in ar:ar.append([x[2],x[3]])
        J[k]=[g,k.split('|')[1],ys[0] if ys else '',ar,'wd',len({x[0] for x in rg})];n+=1
json.dump(J,open('mb.json','w',encoding='utf8'),ensure_ascii=False)
print('Wikidataから',n,'計',len(J))
