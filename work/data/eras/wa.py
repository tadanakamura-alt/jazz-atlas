import json,sys,urllib.request as R,urllib.parse as P
sys.stdout.reconfigure(encoding='utf8')
M={'King Oliver':'King Oliver','Original Dixieland Jass Band':'Original Dixieland Jass Band','Artie Shaw':'Artie Shaw','Glenn Miller':'Glenn Miller','Charles Tolliver':'Charles Tolliver','Sérgio Mendes':'Sérgio Mendes','Jacques Loussier Trio':'Jacques Loussier','高柳昌行':'Masayuki Takayanagi','大友良英':'Otomo Yoshihide','Johnny Hartman':'Johnny Hartman','Max Roach':'Max Roach'}
q='SELECT ?t ?a ?x WHERE { VALUES ?t {%s} ?s <http://schema.org/name> ?t; <http://schema.org/isPartOf> <https://en.wikipedia.org/>; <http://schema.org/about> ?i. ?i wdt:P434 ?a }'%' '.join(f'"{v}"@en' for v in M.values())
b=json.load(R.urlopen(R.Request('https://query.wikidata.org/sparql?format=json',data=P.urlencode({'query':q}).encode(),headers={'User-Agent':'jazz-atlas-personal/1.0','Accept':'application/sparql-results+json'}),timeout=40))['results']['bindings']
I={x['t']['value']:x['a']['value'] for x in b};F=json.load(open('fix.json',encoding='utf8'))
for k,v in M.items():
    if v not in I:print('なし',k);continue
    if k in('Johnny Hartman','Max Roach'):F['@'+k]=I[v]
    else:F[k+'|']=['','','',[[I[v],v]],'','']
json.dump(F,open('fix.json','w',encoding='utf8'),ensure_ascii=False);print(F)
