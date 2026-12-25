# 特集のアルバムと人について、MusicBrainzに登録済みのQobuzリンクだけを拾う（Qobuzには問い合わせない）
import re,requests,time,json,os
F='data/feat/qobuz.json';D=json.load(open(F)) if os.path.exists(F) else {}
I=json.load(open('data/feat/q2_in.json',encoding='utf-8'));H={"User-Agent":"JazzAtlasPrototype/0.1 (personal non-commercial prototype)"}
A=[('artist',x) for x in I['ar']]+[('release',x) for x in I['al']]
for k,i in A:
    if i in D:continue
    for _ in range(12):
        time.sleep(1.15)
        try:
            r=requests.get("https://musicbrainz.org/ws/2/"+(f"release?release-group={i}&limit=100&inc=url-rels" if k=='release' else f"artist/{i}?inc=url-rels"),params={"fmt":"json"},headers=H,timeout=12)
            if r.ok:
                j=r.json();D[i]=[k,sorted({x["url"]["resource"] for y in (j["releases"] if k=='release' else [j]) for x in y.get("relations",[]) if "qobuz" in x.get("url",{}).get("resource","")})];json.dump(D,open(F,'w'));print(k,i,D[i][1],flush=True);break
        except Exception:pass
print("END",len(D),len(A))
