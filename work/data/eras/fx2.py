import json,sys,time,urllib.request as R,urllib.parse as P
sys.stdout.reconfigure(encoding='utf8')
F=json.load(open('fix.json',encoding='utf8'))
M={'Benny Carter':0,'Dave Brubeck':0,'Jimmy Giuffre':0,'Art Blakey':0,'Horace Silver':0,'Bill Evans':0,'Gary Bartz':0,'Tomasz Stańko':0,'Bobo Stenson':0,'Roy Hargrove':0,'Brian Blade':0,'Toshiko Akiyoshi':0,'Freddie Hubbard':0,'Miles Davis':0}
q='SELECT ?t ?a WHERE { VALUES ?t {%s} ?s <http://schema.org/name> ?t; <http://schema.org/isPartOf> <https://en.wikipedia.org/>; <http://schema.org/about> ?i. ?i wdt:P434 ?a }'%' '.join(f'"{v}"@en' for v in M)
b=json.load(R.urlopen(R.Request('https://query.wikidata.org/sparql?format=json',data=P.urlencode({'query':q}).encode(),headers={'User-Agent':'jazz-atlas-personal/1.0','Accept':'application/sparql-results+json'}),timeout=40))['results']['bindings']
for x in b:M[x['t']['value']]=x['a']['value']
print(M)
for k,v in M.items():
    if v:F['@'+{'Toshiko Akiyoshi':'秋吉敏子'}.get(k,k)]=v
Q={"Sarah Vaughan|Sarah Vaughan With Clifford Brown":('releasegroup:"Sarah Vaughan" AND artist:"Sarah Vaughan" AND firstreleasedate:[1954 TO 1956]'),"Guru|Guru's Jazzmatazz, Volume 1":'releasegroup:Jazzmatazz AND artist:Guru','Airto Moreira|Fingers':'releasegroup:Fingers AND artist:Airto','Uri Caine|Urlicht / Primal Light':'artist:"Uri Caine" AND (releasegroup:Urlicht OR releasegroup:"Primal Light")'}
for k,q in Q.items():
    for i in range(12):
        try:d=json.load(R.urlopen(R.Request('https://musicbrainz.org/ws/2/release-group?fmt=json&limit=10&query='+P.quote(q),headers={'User-Agent':'jazz-atlas-personal/1.0'}),timeout=9));break
        except Exception as e:time.sleep(1.5);d={}
    print('■',k)
    for r in d.get('release-groups',[]):print('  ',r['id'],r['title'],r.get('first-release-date','')[:4],r.get('primary-type'),r.get('secondary-types',''),[(c['artist']['name'],c['artist']['id']) for c in r['artist-credit']][:3],flush=True)
    time.sleep(1.1)
json.dump(F,open('fix.json','w',encoding='utf8'),ensure_ascii=False)
