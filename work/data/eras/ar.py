# アルバムの記事がない人について、人の記事の冒頭とアルバムに触れた文を取り、ジャンルを確かめる
import json,re,sys,time,urllib.request as R,urllib.parse as P
sys.stdout.reconfigure(encoding='utf8')
T={"Guru's Jazzmatazz, Vol. 1":'Jazzmatazz','Donny McCaslin':'Beyond Now','Azymuth (band)':'Light as a Feather','Azymuth':'Light as a Feather','Machito':'Kenya','Mongo Santamaría':'Watermelon Man','Irakere':'Grammy','Chucho Valdés':'Border-Free','Gonzalo Rubalcaba':'The Blessing','Danilo Pérez':'Panamonk','Sérgio Mendes':'Mas que Nada','Jacques Loussier':'Bach','Bill Evans Trio with Symphony Orchestra':'Bach','Bugge Wesseltoft':'New Conception','BadBadNotGood':'IV','IV (BadBadNotGood album)':'jazz','Joe Harriott':'Indo-Jazz','Rudresh Mahanthappa':'Kinsmen','Trilok Gurtu':'Usfret','Mulatu Astatke':'Mulatu of Ethiopia','Mulatu of Ethiopia':'jazz','Soul Makossa':'jazz','Manu Dibango':'Makossa','Kokoroko':'Could We Be More','Nduduzo Makhathini':'Modes of Communication','Beyond the Missouri Sky (Short Stories)':'folk','Brian Blade':'Fellowship','Brian Blade Fellowship':'pedal steel','Pedro Iturralde':'flamenco','Chano Domínguez':'Flamenco Sketches','Biréli Lagrène':'Gipsy Project','Rosenberg Trio':'Seresta','The Rosenberg Trio':'Seresta','Kenya (album)':'jazz'}
for k in range(5):
    try:d=json.load(R.urlopen(R.Request('https://en.wikipedia.org/w/api.php',data=P.urlencode(dict(action='query',format='json',prop='revisions',rvprop='content',rvslots='main',redirects=1,titles='|'.join(T))).encode(),headers={'User-Agent':'jazz-atlas-personal/1.0'}),timeout=20));break
    except Exception as e:print(e,flush=True);time.sleep(min(20,int(getattr(e,'headers',{}).get('Retry-After') or 5)+1))
q=d['query'];back={}
for x in q.get('redirects',[])+q.get('normalized',[]):back[x['to']]=x['from']
cl=lambda s:re.sub(r'\s+',' ',re.sub(r"\[\[(?:[^|\]]*\|)?([^\]]*)\]\]|<ref.*?(?:/>|</ref>)|<[^>]+>|'''?|\{\{|\}\}",r'\1',s,flags=re.S))
for p in q['pages'].values():
    if 'missing' in p:print('×',p['title']);continue
    s=p['revisions'][0]['slots']['main']['*'];w=T.get(p['title']) or T.get(back.get(p['title']),'')
    g=re.search(r'\|\s*genre\s*=(.*?)\n\s*\|',s,re.S);c=cl(s);i=c.find(' is a');m=[c[max(0,x.start()-110):x.end()+130] for x in re.finditer(re.escape(w),c)][:3]
    print('■',p['title'],'|',cl(g[1])[:110] if g else '-');print('   ',c[max(0,i-20):i+170] if i>0 else '');[print('   ~',x) for x in m]
