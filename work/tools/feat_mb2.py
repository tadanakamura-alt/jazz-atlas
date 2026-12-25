# 特集2回目の分のアルバム番号と人の番号。結果は data/feat/mb2.json（途中から再開できる）
import requests,time,json,os
F='data/feat/mb2.json';D=json.load(open(F,encoding='utf-8')) if os.path.exists(F) else {}
H={"User-Agent":"JazzAtlasPrototype/0.1 (personal non-commercial prototype)"}
HI='8472f0ce-c57d-46f2-93db-d4a6f6e6473a'
Q=[('hiromi','release-group',{'artist':HI,'limit':100,'inc':'artist-credits'}),('luv','release-group',{'query':'releasegroup:"luv(sic)" AND (arid:1595addf-f76b-450a-a097-af852ff35f27 OR arid:e3a263df-90e5-48e2-bcdf-23ae5fecbd5f)','limit':40})]
for t,a in [("Time Out","Dave Brubeck"),("Mingus Ah Um","Mingus"),("Giant Steps","John Coltrane"),("Moanin'","Art Blakey"),("Portrait in Jazz","Bill Evans"),("Blow Up","鈴木勲"),("Kogun","秋吉敏子"),("Midnight Sugar","山本剛"),("East Plants","森山威男"),("Hush-A-Bye","森山威男"),("My Dear Life","渡辺貞夫"),("Sadao Watanabe","渡辺貞夫"),("Chiasma","山下洋輔"),("Clay","山下洋輔"),("Taro's Mood","日野皓正"),("Hi-Nology","日野皓正"),("Poo-Sun","菊地雅章"),("To This Union a Sun Was Born","Substantial"),("Upstairs","Fat Jon"),("Lightweight Heavy","Fat Jon"),("Bullshit as Usual","Pase Rock"),("Evolution Fight","CYNE"),("Donuts","J Dilla"),("Mirror","DJ Okawari"),("Shades of Blue","Madlib"),("Blackcurrent Jazz","Funky DL"),("II","Force of Nature")]:
    Q.append((t+'|'+a,'release-group',{'query':f'releasegroup:"{t}" AND artist:"{a}"','limit':4}))
cr=lambda g:[[c["artist"]["id"],c["name"],c.get("joinphrase","")] for c in g.get("artist-credit",[])]
for k,p,q in Q:
    if k in D:continue
    for _ in range(12):
        time.sleep(1.15)
        try:
            r=requests.get("https://musicbrainz.org/ws/2/"+p,params={"fmt":"json",**q},headers=H,timeout=12)
            if r.ok:
                D[k]=[[g["id"],g["title"],g.get("first-release-date"),g.get("primary-type"),g.get("secondary-types"),cr(g)] for g in r.json()["release-groups"]];json.dump(D,open(F,'w',encoding='utf-8'),ensure_ascii=False)
                print('#',k);[print('  ',g[0],g[1],g[2],g[3],g[4] or '',g[5]) for g in D[k]];break
        except Exception:pass
    else:print('FAIL',k)
print('END',flush=True)
