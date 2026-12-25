"""英語版Wikipediaの盤記事を照合用に取得（本文は表示に使わず、事実確認にのみ使う）。429を避けるため直列。"""
import json,sys,urllib.request,urllib.parse,pathlib,time
UA="JazzAtlasPrototype/0.1 (personal non-commercial prototype)"
seeds=json.load(open(sys.argv[1],encoding="utf-8")); out=pathlib.Path(sys.argv[2]); out.mkdir(parents=True,exist_ok=True)
def api(**q):
    q["format"]="json"
    for a in range(4):
        try: return json.load(urllib.request.urlopen(urllib.request.Request("https://en.wikipedia.org/w/api.php?"+urllib.parse.urlencode(q),headers={"User-Agent":UA}),timeout=20))
        except Exception as e: time.sleep(2*(a+1)); err=e
    raise err
def one(s):
    f=out/(s["id"]+".json")
    if f.exists(): return s["id"],"cached"
    r=api(action="query",generator="search",gsrsearch=f'{s["title"]} {s["artist"]} album',gsrlimit=1,prop="extracts|info",explaintext=1,inprop="url")
    if "query" not in r: return s["id"],"MISS"
    p=list(r["query"]["pages"].values())[0]
    f.write_text(json.dumps({"title":p["title"],"url":p["fullurl"],"rev":p["lastrevid"],"text":p.get("extract","")},ensure_ascii=False),encoding="utf-8")
    time.sleep(.6); return s["id"],p["title"]
for s in seeds:
    try: print(*one(s),flush=True)
    except Exception as e: print("ERR",s["id"],e,flush=True)
