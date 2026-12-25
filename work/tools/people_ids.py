"""収録盤の参加者名を、その盤のMusicBrainz生データに現れるartist idへ結びつける（同名別人を避けるため盤ごとに照合）。→ data/people_ids.json"""
import json,os,re,unicodedata
N=lambda s:re.sub(r"[^a-z0-9]","",unicodedata.normalize("NFKD",s).lower().replace("&","and"))
s=open("../data.js",encoding="utf-8").read();F=json.loads(s[s.index("=")+1:].rstrip().rstrip(";"))["records"]
def walk(o,ids):
    if isinstance(o,dict):
        if "sort-name" in o and "id" in o and "name" in o:
            for n in [o["name"]," ".join(reversed(o["sort-name"].split(", ")))]+[a["name"] for a in o.get("aliases") or []]: ids.setdefault(N(n),{})[o["id"]]=o["name"]
        for v in o.values(): walk(v,ids)
    elif isinstance(o,list):
        for v in o: walk(v,ids)
got,al,every={},set(),{}
for i,r in F.items():
    ids={};walk(json.load(open(f"data/raw/{i}.json",encoding="utf-8")),ids);walk(json.load(open(f"data/raw/{i}.json",encoding="utf-8")),every)
    for p in r["people"]:
        al.add(p["n"])
        for k,v in ids.get(N(p["n"]),{}).items() if N(p["n"]) else []: got.setdefault(p["n"],{})[k]=v
for n in al-set(got):
    if N(n) and N(n) in every: got[n]=every[N(n)]
print(len(al),"people",len(got),"with id");print("none:",sorted(al-set(got)));print("ambiguous:",{k:v for k,v in got.items() if len(v)>1})
json.dump({**{k:next(iter(v)) for k,v in sorted(got.items()) if len(v)==1},**json.load(open("data/people_manual.json",encoding="utf-8"))},open("data/people_ids.json","w",encoding="utf-8"),ensure_ascii=False,indent=0)
