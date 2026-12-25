# 主なアーティストについて、曲ごとの担当から「ほかの人とのつながり」を先に調べておく。毎秒1回以下。取得分は data/songs に控える
import requests,time,json,re,sys,os,math,collections
S=requests.Session();S.headers["User-Agent"]="JazzAtlasPrototype/0.1 (personal non-commercial prototype)"
T0=time.time();LIM=int(sys.argv[1]) if len(sys.argv)>1 else 560
def mb(p,**q):
    q["fmt"]="json"
    for k in range(12):
        if time.time()-T0>LIM: return None
        time.sleep(1.2)
        try:
            r=S.get("https://musicbrainz.org/ws/2/"+p,params=q,timeout=45)
            if r.ok:return r.json()
        except Exception:pass
    return None
G=json.loads(re.search(r"const GEN=(\{.*?\});",open("../live.js",encoding="utf-8").read()).group(1))
s=open("../data.js",encoding="utf-8").read();j=json.loads(s[s.index("{"):s.rindex("}")+1])
P=json.load(open("data/people_ids.json",encoding="utf-8"));A={}
for r in j["records"].values():
    for c in r["c"]:A.setdefault(c[0],c[1])
for n in("Shing02","Uyama Hiroto","Shabaka Hutchings","Yussef Dayes","Kamaal Williams","Jeff Parker","Ahmad Jamal","Masabumi Kikuchi","Moses Boyd","Charles Mingus","John Coltrane","Bilal","Questlove","Terrace Martin","Paul Motian","Substantial","Fat Jon"):
    if P.get(n):A.setdefault(P[n],n)
A["8472f0ce-c57d-46f2-93db-d4a6f6e6473a"]="上原ひろみ";A["0a2d8d95-9cb1-48da-927c-613b4e12ae72"]="MINMI"
VA={'89ad4ac3-39f7-470e-963a-56509c546377','125ec42a-7229-4250-afc5-e057484327fe'}
TECH={"mix","recording","mastering","editor","engineer","mix-DJ","sound","audio","balance","misc","phonographic copyright","copyright","tribute","programming"}
for i,n in A.items():
    f=f"data/songs/{i}.json"
    if os.path.exists(f):continue
    a=mb("artist/"+i,inc="recording-rels+artist-credits");w=mb("work",query=f"arid:{i}",limit=100) if a else None
    if not a or w is None:print("todo",n);continue
    B={}
    def add(b,name,title,ra,rb):
        if b==i or b in VA:return
        e=B.setdefault(b,{"n":name,"s":{}});x=e["s"].setdefault(title,[set(),set(),0]);x[0]|=set(ra);x[1]|=set(rb);x[2]+=1
    for x in a.get("relations",[]):
        t=x.get("recording")
        if not t or x["type"] in TECH:continue
        at=[z for z in x.get("attributes",[]) if z not in("guest","additional","solo","minor","co","executive","associate","assistant")] or [x["type"]]
        for c in t.get("artist-credit",[]):add(c["artist"]["id"],c["artist"]["name"],t["title"],at,["main"])
    for x in w.get("works",[]):
        R=[(r["artist"]["id"],r["artist"]["name"],r["type"]) for r in x.get("relations",[]) if r.get("artist") and r["type"] in("composer","lyricist","writer","arranger")]
        me=[t for b,_,t in R if b==i]
        if me and len({b for b,_,_ in R})<=5:
            for b,nm,t in R:add(b,nm,x["title"],me,[t])
    ids=list(B)[:300];g={}
    for k in range(0,len(ids)+1,90):
        q=[i]+ids[k:k+90];r=mb("artist",query="arid:("+" OR ".join(q)+")",limit=100)
        if r is None:break
        for y in r["artists"]:g[y["id"]]=[y["name"],[t["name"] for t in sorted(y.get("tags",[]),key=lambda t:-t["count"]) if t["count"]>0]]
    else:
        json.dump({"n":n,"g":g,"b":{b:{"n":e["n"],"s":{t:[sorted(v[0]),sorted(v[1]),v[2]] for t,v in e["s"].items()}} for b,e in B.items()}},open(f,"w",encoding="utf-8"),ensure_ascii=False)
        print(n,len(B),flush=True)
print("done",len(os.listdir("data/songs")),"/",len(A))
