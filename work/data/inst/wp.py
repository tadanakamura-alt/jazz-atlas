# 担当楽器を、英語版Wikipediaの冒頭と情報欄で確かめる → wp.json
import json,re,time,urllib.request as R,urllib.parse as P
S={};cur=''
for l in open('list.txt',encoding='utf8'):
    f=l.rstrip('\n').split('|')
    if l[0]=='#':cur=f[0][1:];continue
    S.setdefault(f[0],[]).append(cur)
T={'Sadao Watanabe':'Sadao Watanabe (musician)','Steve Lacy':'Steve Lacy (saxophonist)','John McLaughlin':'John McLaughlin (musician)','Dave Holland':'Dave Holland (bassist)','Ryo Fukui':'Ryo Fukui','Bill Evans':'Bill Evans','Avishai Cohen':'Avishai Cohen (bassist)','Hiromi':'Hiromi Uehara','John Patton':'Big John Patton','Joe Williams':'Joe Williams (jazz singer)','Kenny Garrett':'Kenny Garrett','Michael Brecker':'Michael Brecker','Tony Williams':'Tony Williams (drummer)','Roland Kirk':'Rahsaan Roland Kirk','Joel Ross':'Joel Ross (musician)','Ray Brown':'Ray Brown (musician)','Mark Murphy':'Mark Murphy (singer)','Paul Chambers':'Paul Chambers','Jim Hall':'Jim Hall (musician)','Dave Pike':'Dave Pike','Lee Morgan':'Lee Morgan','Roy Haynes':'Roy Haynes','Charles Mingus':'Charles Mingus','Stanley Clarke':'Stanley Clarke','Peggy Lee':'Peggy Lee','John Scofield':'John Scofield','Cory Henry':'Cory Henry','Samara Joy':'Samara Joy','Nicole Mitchell':'Nicole Mitchell (musician)','Jimmy Smith':'Jimmy Smith (musician)','Larry Young':'Larry Young (musician)','Jack McDuff':'Jack McDuff','Gary Burton':'Gary Burton','Eddie Daniels':'Eddie Daniels','Regina Carter':'Regina Carter','Julian Lage':'Julian Lage','Antonio Sánchez':'Antonio Sánchez (drummer)','Jimmy Scott':'Jimmy Scott','Tony Bennett':'Tony Bennett','Ron Carter':'Ron Carter','Paul Desmond':'Paul Desmond','Buddy Rich':'Buddy Rich','Elvin Jones':'Elvin Jones','Kenny Burrell':'Kenny Burrell','Bob Brookmeyer':'Bob Brookmeyer','John Surman':'John Surman','Shirley Scott':'Shirley Scott','Brian Blade':'Brian Blade','Art Farmer':'Art Farmer'}
X={'piano':'pian','female':'vocal|sing','male':'vocal|sing','trumpet':'trumpet','alto':'alto|saxoph','tenor':'tenor|saxoph','sax2':'soprano|baritone|saxoph','trombone':'trombon','guitar':'guitar','bass':'bass','drums':'drum|percuss|conga','vibes':'vibra','organ':'organ','wood':'clarinet|flut','strings':'violin|harp|harmonica|accordion|banjo'}
import os
D=json.load(open('wp.json',encoding='utf8')) if os.path.exists('wp.json') else {};N=[x for x in S if x not in D]
for i in range(0,len(N),20):
    c=N[i:i+20];u='https://en.wikipedia.org/w/api.php?'+P.urlencode({'action':'query','format':'json','redirects':1,'prop':'revisions','rvprop':'content','rvslots':'main','rvsection':0,'titles':'|'.join(T.get(x,x) for x in c)})
    for k in range(8):
        try:d=json.load(R.urlopen(R.Request(u,headers={'User-Agent':'jazz-atlas-personal/1.0'}),timeout=20));break
        except Exception as e:time.sleep(int(getattr(e,'headers',{}).get('Retry-After') or 9)+2);d=None;er=e
    if not d:print('ERR',er);continue
    q=d['query'];m={x['from']:x['to'] for x in q.get('normalized',[])};r={x['from']:x['to'] for x in q.get('redirects',[])}
    pg={p['title']:p for p in q['pages'].values()}
    for x in c:
        t=T.get(x,x);t=m.get(t,t);t=r.get(t,t);p=pg.get(t,{});w=(p.get('revisions') or [{'slots':{'main':{'*':''}}}])[0]['slots']['main']['*']
        D[x]=t;bi=re.search(r'\|\s*instruments?\s*=(.*?)\n\s*\|\s*\w+\s*=',w,re.S|re.I);inst=(bi[1] if bi else '')
        intro=re.sub(r'\[\[(?:[^|\]]*\|)?([^\]]*)\]\]',r'\1',w[w.rfind("'''"+x.split()[0]) if "'''"+x.split()[0] in w else 0:])
        for s in S[x]:
            if not w or 'may refer to' in w:print('記事なし',x,t)
            elif not re.search(X[s],inst+' '+intro[-2500:],re.I):print('要確認',s,x,t,inst[:120].replace('\n',' '))
    json.dump(D,open('wp.json','w',encoding='utf8'),ensure_ascii=False);time.sleep(3)
json.dump(D,open('wp.json','w',encoding='utf8'),ensure_ascii=False)
print(len(D))
