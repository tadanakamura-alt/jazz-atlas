# list.txt → mb.json：アルバムの番号を探し、曲が実際に入っている版があるかを確かめる
import json,os,re,time,sys,unicodedata as U,urllib.request as R,urllib.parse as P,urllib.error
last=0
def mb(path,**q):
    global last
    for n in range(25):
        time.sleep(max(0,1.1-(time.time()-last)));last=time.time()
        try:return json.load(R.urlopen(R.Request('https://musicbrainz.org/ws/2/'+path+'?'+P.urlencode({**q,'fmt':'json'}),headers={'User-Agent':'JazzAtlasPrototype/0.1 (personal non-commercial prototype)'}),timeout=20))
        except urllib.error.HTTPError as e:
            if e.code not in(503,429):raise
            time.sleep(2+n%6)
        except OSError:time.sleep(2)
    raise SystemExit('MusicBrainzが応答しません')
nz=lambda s:re.sub(r'[\W_]','',U.normalize('NFKD',re.sub(r'[\u0300-\u036f]','',U.normalize('NFKD',s))).lower())
if __name__=='__main__':
    D=json.load(open('mb.json')) if os.path.exists('mb.json') else {}
    L=[l.rstrip('\n').split('|') for l in open('list.txt',encoding='utf8') if l[0]!='#']
    e=lambda s:s.replace('"','\\"')
    sv=lambda:json.dump(D,open('mb.json','w'),ensure_ascii=False,indent=0)
    FX=json.load(open('fix.json'))
    td=[k for k in dict.fromkeys('|'.join(f[1:3]) for f in L) if k not in D and k not in FX]
    for i in range(0,len(td),6):
        b=td[i:i+6];j=mb('release-group',query=' OR '.join('(releasegroup:"%s" AND artist:"%s")'%(e(k.split('|')[1]),e(k.split('|')[0])) for k in b),limit=100)['release-groups']
        for k in b:
            a,t=k.split('|');y=next(int(f[3] or 0) for f in L if f[1:3]==[a,t])
            m=[g for g in j if nz(t) in nz(g['title']) and any(nz(a) in nz(x['name']+' '+x['artist']['name']+' '+x['artist'].get('sort-name','')) or nz(x['artist']['name']) in nz(a) for x in g['artist-credit'])]
            c=[g for g in m if nz(g['title'])==nz(t)] or m
            c.sort(key=lambda g:(g.get('primary-type')!='Album',bool(g.get('secondary-types')),abs(int((g.get('first-release-date') or '0')[:4] or 0)-y) if y else 0))
            D[k]=dict(c=[[g['id'],g['title'],g.get('first-release-date',''),g.get('primary-type'),g.get('secondary-types',[]),[[x['artist']['id'],x['name']] for x in g['artist-credit']]] for g in c[:4]],s={})
        sv();print('盤',i+len(b),'/',len(td),flush=True)
    for k,v in json.load(open('fix.json')).items():
        if D.get(k,{'c':[]})['c'][:1]!=[v]:D[k]=dict(c=[v],s={})
    td=[(k,s) for k,s in dict.fromkeys(('|'.join(f[1:3]),f[4]) for f in L) if s and D[k]['c'] and s not in D[k]['s']]
    for i in range(0,len(td),6):
        b=td[i:i+6];j=mb('recording',query=' OR '.join('(recording:"%s" AND rgid:%s)'%(e(s),D[k]['c'][0][0]) for k,s in b),limit=100)['recordings']
        for k,s in b:D[k]['s'][s]=list(dict.fromkeys(r['title'] for r in j if (nz(s) in nz(r['title']) or nz(r['title']) in nz(s)) and any(x['release-group']['id']==D[k]['c'][0][0] for x in r.get('releases',[]))))[:3]
        sv();print('曲',i+len(b),'/',len(td),flush=True)
    for k in D:print(k,'|',D[k]['c'][0][1:5]+[x[1] for x in D[k]['c'][0][5]] if D[k]['c'] else 'なし','|',D[k]['s'])
    print('END')
