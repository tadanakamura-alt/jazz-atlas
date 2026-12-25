import requests,time,json
S=requests.Session();S.headers["User-Agent"]="JazzAtlasPrototype/0.1 (personal non-commercial prototype)"
N="1595addf-f76b-450a-a097-af852ff35f27";T0=time.time();out={}
def mb(p,**q):
    while time.time()-T0<100:
        time.sleep(1.2)
        try:
            r=S.get("https://musicbrainz.org/ws/2/"+p,params={"fmt":"json",**q},timeout=30)
            if r.ok:return r.json()
        except Exception:pass
o=0
while True:
    d=mb("recording",artist=N,limit=100,offset=o,inc="recording-rels+artist-credits")
    if not d:print("timeout at",o);break
    for r in d["recordings"]:
        for x in r.get("relations",[]):
            if "sample" in x["type"]:out.setdefault((r["title"],x["direction"],x["recording"]["title"]),x["recording"]["id"])
    o+=100
    if o>=d["recording-count"]:break
for k,i in list(out.items()):
    d=mb("recording/"+i,inc="artist-credits");print(k,[(c["artist"]["name"],c["artist"]["id"]) for c in d["artist-credit"]] if d else i)
