"""MusicBrainzから盤・参加者・外部リンクを取得しキャッシュする。
毎秒1回の制限を守り直列。検索は全盤まとめて数回、詳細は盤ごとに1リクエスト。503はRetry-After:1に従い再試行。
usage: python fetch_mb.py seeds.json raw_dir   （途中で止めても再実行で続きから）"""
import http.client,json,sys,time,urllib.request,urllib.parse,urllib.error,pathlib,re,unicodedata
UA="JazzAtlasPrototype/0.1 (personal non-commercial prototype)"
B="https://musicbrainz.org/ws/2/"; last=0; stat={"req":0,"busy":0}
def get(path,**q):
    global last
    q["fmt"]="json"; u=B+path+"?"+urllib.parse.urlencode(q,safe="+")
    for a in range(25):
        time.sleep(max(0,1.1-(time.time()-last))); last=time.time(); stat["req"]+=1
        try: return json.load(urllib.request.urlopen(urllib.request.Request(u,headers={"User-Agent":UA}),timeout=40))
        except urllib.error.HTTPError as e:
            if e.code!=503: raise RuntimeError(f"{e.code} {e.read()[:200]}")
            stat["busy"]+=1
        except (urllib.error.URLError,TimeoutError,http.client.HTTPException): q["limit"]=max(4,int(q.get("limit",8))//3); u=B+path+"?"+urllib.parse.urlencode(q,safe="+")
    raise RuntimeError("busy "+path)
norm=lambda s:re.sub(r"\W","",unicodedata.normalize("NFKD",s).encode("ascii","ignore").decode().lower())
seeds=json.load(open(sys.argv[1],encoding="utf-8")); out=pathlib.Path(sys.argv[2]); out.mkdir(parents=True,exist_ok=True)
todo=[s for s in seeds if not (out/(s["id"]+".json")).exists()]
for k in range(0,len(todo),9):
    part=todo[k:k+9]
    hits=get("release-group",query=" OR ".join(f'({"rgid:"+s["rgid"] if s.get("rgid") else f"""releasegroup:"{s["title"]}" AND artist:"{s["artist"]}" AND primarytype:album"""})' for s in part),limit=100)["release-groups"]
    for s in part:
        c=[g for g in hits if norm(s["artist"]).replace("trio","")[:9] in norm("".join(a["name"] for a in g["artist-credit"]))]
        ex=[g for g in hits if g["id"]==s.get("rgid")] or [g for g in c if norm(g["title"])==norm(s["title"]) and not g.get("secondary-types")] or [g for g in c if norm(g["title"]).startswith(norm(s["title"]))]
        if not ex: print("MISS",s["id"],[g["title"] for g in c][:4],flush=True); continue
        g=ex[0]
        try:
            rs=get("release",**{"release-group":g["id"],"inc":"recordings+artist-credits+artist-rels+recording-level-rels+recording-rels+labels+place-rels+url-rels","limit":25})["releases"]
            na=lambda x:sum("artist" in y for y in x.get("relations",[]))
            n=lambda r:na(r)+sum(na(t["recording"]) for m in r.get("media",[]) for t in m.get("tracks",[]))
            rs.sort(key=lambda r:-n(r))
            qob=sorted({x["url"]["resource"] for r in rs for x in r.get("relations",[]) if "url" in x and "qobuz" in x["url"]["resource"]})
            (out/(s["id"]+".json")).write_text(json.dumps({"seed":s,"rg":g,"best":rs[0],"others":rs[1:4],"qobuz":qob},ensure_ascii=False),encoding="utf-8")
            print("OK",s["id"],"|",g["title"],g.get("first-release-date"),"rel",n(rs[0]),"qobuz",len(qob),stat,flush=True)
        except Exception as e: print("ERR",s["id"],repr(e)[:300],flush=True)
