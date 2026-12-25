# JAZZ×○○ のうち、ジャンル欄だけでは組み合わせが分からない盤を、記事の本文で確かめる
import json,re,sys,time,urllib.request as R,urllib.parse as P
sys.stdout.reconfigure(encoding='utf8')
W=json.load(open('wk.json',encoding='utf8'))
K={"The Bad Plus|These Are the Vistas":'rock|nirvana|blondie|aphex','Nels Cline|Lovers':'rock|sonic youth|mood','Snarky Puppy|We Like It Here':'rock|funk','Minnie Riperton|Come to My Garden':'jazz|ramsey','Tom Misch & Yussef Dayes|What Kinda Music':'jazz|hip','Egberto Gismonti|Dança das Cabeças':'brazil|indigen','Tito Puente|Dance Mania':'jazz','Cal Tjader|Soul Sauce':'latin|cuban','Eddie Palmieri|Palmas':'latin|jazz','Brad Mehldau|After Bach':'jazz|bach','Maria Schneider|Winter Morning Walks':'classical|chamber|upshaw','Wayne Shorter|Emanon':'orchestra|classical','Portico Quartet|Isla':'electron|minimal|ambient|hang','Vijay Iyer|Tirtha':'india|tabla|carnatic','Charles Lloyd|Sangam':'india|tabla','Abdullah Ibrahim|Water From an Ancient Well':'africa','Hugh Masekela|The Promise of a Future':'africa|mbaqanga|township','Randy Weston|Uhuru Afrika':'africa','Art Blakey|The African Beat':'africa','Joni Mitchell|Hejira':'jazz|pastorius','Gary Burton|Tennessee Firebird':'country|nashville','Julian Lage|Arclight':'country|folk|americana|western','Charles Mingus|The Black Saint and the Sinner Lady':'flamenco|spanish','Chick Corea|My Spanish Heart':'flamenco|spanish|latin','Marcus Miller|M²':'funk','Floating Points|Promises':'electronic','The Cinematic Orchestra|Every Day':'jazz'}
T={W[k][0]:v for k,v in K.items() if k in W};print('記事なし',[k for k in K if k not in W])
for k in range(4):
    try:d=json.load(R.urlopen(R.Request('https://en.wikipedia.org/w/api.php',data=P.urlencode(dict(action='query',format='json',prop='revisions',rvprop='content',rvslots='main',titles='|'.join(T))).encode(),headers={'User-Agent':'jazz-atlas-personal/1.0'}),timeout=20));break
    except Exception as e:print(e,flush=True);time.sleep(15)
cl=lambda s:re.sub(r'\s+',' ',re.sub(r"\[\[(?:[^|\]]*\|)?([^\]]*)\]\]|<ref[^>]*/>|<ref.*?</ref>|<[^>]+>|'''?",r'\1',s,flags=re.S))
for p in d['query']['pages'].values():
    c=cl(p['revisions'][0]['slots']['main']['*']);c=c.split('External links')[0];print('■',p['title']);L=-300;n=0
    for x in re.finditer(T[p['title']],c,re.I):
        if x.start()-L>200 and n<3:print('   ~',c[max(0,x.start()-90):x.end()+90]);L=x.start();n+=1
