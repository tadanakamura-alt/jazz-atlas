# 特集で使う曲・アルバムのMusicBrainz番号を集める。結果は data/feat/mb.json（途中から再開できる）
import requests,time,json,os,sys
F='data/feat/mb.json';D=json.load(open(F,encoding='utf-8')) if os.path.exists(F) else {}
H={"User-Agent":"JazzAtlasPrototype/0.1 (personal non-commercial prototype)"}
R=[("The Shade of the Mango Tree","f926459e-1bd2-42a6-a174-8994ad950591"),("Clouds","963e93e1-3161-4d1d-9366-1be0e6c910a2"),("Vivre pour vivre","ddec1c79-0653-4d7a-a92a-ceaabc60748f"),("The Lamp Is Low","c23280a8-abc8-4435-ab44-43762ce0c89c"),("Tens","c5597943-f7bc-48de-b00e-4b34c9f8558c"),("Qualquer Dia","2f31098d-1258-4f8f-af5f-95815b02f2d2"),("Deixa","390ff98c-0614-4927-8b94-db7b40a92bbe"),("Affirmation","3c004c98-aab6-4b63-a2df-e07c98e73b0a"),("September Fifteenth","7daac7f9-8fcc-485f-a14f-f8091d98cf25"),("Julia","fe19b809-e86c-4736-882a-53b72e23171b"),("She Was Too Good to Me","1ba1d493-7114-45e2-b163-a36d49a0c065"),("Save Our Children","b3a0912a-a62a-4388-9368-7cb21ed5caf9")]
G=[("Deep in the Blues","James Cotton"),("Ringo Rama","Ringo Starr"),("Odelay","Beck"),("Yoko Ono/Plastic Ono Band","Yoko Ono"),("New Gold Dream","Simple Minds"),("She's the Boss","Mick Jagger"),("Doo-Bop","Miles Davis"),("A Different Kind of Blues","Itzhak Perlman"),("Music of Bill Evans","Kronos Quartet"),("Christmas and the Beads of Sweat","Laura Nyro"),("Distant Relatives","Nas"),("Lahai","Sampha"),("Teatro","Willie Nelson"),("Wise Up Ghost","Elvis Costello"),("Extraordinary Machine","Fiona Apple"),("Matthew and Son","Cat Stevens")]
def get(p,q):
    for _ in range(25):
        time.sleep(1.15)
        try:
            r=requests.get("https://musicbrainz.org/ws/2/"+p,params={"fmt":"json",**q},headers=H,timeout=12)
            if r.ok:return r.json()
        except Exception:pass
cr=lambda x:"".join(c["name"]+c.get("joinphrase","") for c in x.get("artist-credit",[]))
for t,a in R:
    if t in D:continue
    j=get("recording",{"query":f'recording:"{t}" AND arid:{a}',"limit":40})
    if not j:continue
    o={}
    for x in j["recordings"]:
        for y in x.get("releases",[]):
            g=y["release-group"];e=o.setdefault(g["id"],[g.get("title") or y["title"],"9999",g.get("primary-type"),g.get("secondary-types"),x["title"],cr(y) or cr(x)]);e[1]=min(e[1],y.get("date") or "9999")
    D[t]=sorted(([k,*v] for k,v in o.items()),key=lambda v:v[2])[:7];json.dump(D,open(F,'w',encoding='utf-8'),ensure_ascii=False,indent=0);print(t,D[t][:4],flush=True)
for t,a in G:
    if t in D:continue
    j=get("release-group",{"query":f'releasegroup:"{t}" AND artist:"{a}"',"limit":4})
    if not j:continue
    D[t]=[[g["id"],g["title"],g.get("first-release-date"),g.get("primary-type"),g.get("secondary-types"),"",cr(g)] for g in j["release-groups"]];json.dump(D,open(F,'w',encoding='utf-8'),ensure_ascii=False,indent=0);print(t,D[t][:2],flush=True)
print("END",len(D))
