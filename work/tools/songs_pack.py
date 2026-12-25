# data/songs → サイト直下の songs.js（ジャンルが重ならない相手だけ。1人20件まで）
import json,re,os,collections
G=json.loads(re.search(r"const GEN=(\{.*?\});",open("../live.js",encoding="utf-8").read()).group(1))
ROLE=dict(re.findall(r"(?:'([^']+)'|(\w+)):'([^']+)'",'') and [])
src=open("../app.js",encoding="utf-8").read()
for name in("ROLE","RL"):
    m=re.search(r"const %s=\{.*?\};"%name,src,re.S).group(0)
    for a,b,c in re.findall(r"(?:'([^']+)'|(\w+)):'([^']+)'",m):ROLE.setdefault(a or b,c)
ROLE.update(main="アーティスト",remixer="リミックス",producer="プロデュース")
# 同じ「大きな分野」に入る組は、呼び名が違っても意外とはみなさない
FAM={"jazz":"ジャズ ビバップ バップ スウィング フュージョン サード ECM ビッグバンド 室内楽 ボサノヴァ アフロビート","hip":"ヒップホップ ラップ ブーンバップ","soul":"ソウル R&B ファンク ゴスペル","elec":"アンビエント エレクトロニカ 電子 ハウス ブロークン ドラムン ダウンテンポ トリップ","cls":"クラシック 現代音楽 古楽 ポスト・クラシカル","rock":"ロック プログレ サイケ"}
fam=lambda l:{k for g in l for k,v in FAM.items() if any(w in g for w in v.split())}
gen=lambda t:list(dict.fromkeys(G[x.lower()] for x in t if x.lower() in G))
def role(l):
    p=[x for x in l if x!="main"] or l
    if len(p)>1:p=[x for x in p if x not in("instrument","performer","vocal")] or p
    return "、".join(list(dict.fromkeys(ROLE.get(x,"") for x in p if ROLE.get(x)))[:2]) or "演奏"
base=lambda t:re.sub(r"\s*[\(\[（].*$","",t).strip() or t
# 同姓同名の取り違えが混ざるため、人が確かめた組だけを載せる：data/songs_ok.json = [[人, 相手, 確認した根拠], …]
OK={(a,b) for a,b,*_ in json.load(open('data/songs_ok.json',encoding='utf-8'))};wait_=[]
out={};rep={}
for f in sorted(os.listdir("data/songs")):
    d=json.load(open("data/songs/"+f,encoding="utf-8"));i=f[:-5];me=gen(d["g"].get(i,["",[]])[1])
    if not me:rep[d["n"]]="ジャンル未登録";continue
    L=[]
    for b,e in d["b"].items():
        g=gen(d["g"].get(b,["",[]])[1])
        if not g or set(g)&set(me) or fam(g)&fam(me):continue
        best=sorted(e["s"].items(),key=lambda kv:(bool(re.search(r"remix|edit|instrumental|cappella|live|take|mix\b",kv[0],re.I)),-kv[1][2]))[0]
        if (d['n'],d['g'][b][0]) not in OK:wait_.append((d['n'],d['g'][b][0],'/'.join(g[:2]),best[0],role(best[1][0]),role(best[1][1])));continue
        L.append((len(e["s"]),[b,d["g"][b][0],g[:3],base(best[0]),role(best[1][0]),role(best[1][1])]))
    L.sort(key=lambda x:-x[0]);out[i]={"n":d["g"].get(i,[d["n"]])[0],"g":me[:3],"l":[x[1] for x in L[:20]]};rep[d["n"]]=[(x[1][1],"/".join(x[1][2]),x[1][3],x[1][4],x[1][5]) for x in L[:4]]
out={k:v for k,v in out.items() if v["l"]}
pop=json.load(open("data/popular.json",encoding="utf-8"))
js="// tools/songs_pack.py が生成。MusicBrainz（CC0）の曲ごとの担当から、ジャンルが重ならない相手を抜き出したもの\nwindow.SONGS="+json.dumps(out,ensure_ascii=False,separators=(",",":"))+";\n// ListenBrainzで広く聴かれている上位の人（IDの先頭8文字）。「意外なつながり」の聴取側から除く\nwindow.POPULAR='"+" ".join(x[0][:8] for x in pop)+"';\n"
open("../songs.js","w",encoding="utf-8",newline="\n").write(js)
print(len(js)//1024,"KB",len(out),"人");[print("#",k,v) for k,v in rep.items()]
print('--- 未確認');[print(x) for x in wait_]
