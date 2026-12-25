import requests,time,json,re,sys
lang=sys.argv[1];H={"User-Agent":"JazzAtlasPrototype/0.1 (personal non-commercial prototype)"}
T={'en':["Luv(sic)","Luv (sic)","Hiromi Uehara","Brain (Hiromi album)","Spiral (Hiromi album)","Time Control (album)","Alive (Hiromi album)","Spark (Hiromi album)","Spectrum (Hiromi album)","Silver Lining Suite","Sonicwonderland","Out There (Hiromi album)","Duet (Chick Corea and Hiromi album)","Time Out (album)","Mingus Ah Um","Giant Steps","Moanin' (Art Blakey album)","The Shape of Jazz to Come","Portrait in Jazz","1959 in jazz","Toshiko Akiyoshi","Kogun (album)","Blow Up (Isao Suzuki album)","Isao Suzuki","Fat Jon","CYNE","Substantial (rapper)","Funky DL","J Dilla","Donuts (album)","Madlib","Shades of Blue (Madlib album)"],
'ja':["上原ひろみ","秋吉敏子","鈴木勲","山本剛 (ピアニスト)","森山威男","渡辺貞夫","山下洋輔","日野皓正","菊地雅章","福居良","孤軍 (アルバム)","ブロー・アップ (鈴木勲のアルバム)","BLUE GIANT","日本のジャズ","DJ OKAWARI","FORCE OF NATURE","Shing02","スリー・ブラインド・マイス"]}[lang]
O={};
for t in T:
    for n in range(4):
        try:
            r=requests.get(f"https://{lang}.wikipedia.org/w/api.php",params={"action":"query","prop":"extracts","explaintext":1,"redirects":1,"titles":t,"format":"json","formatversion":2},headers=H,timeout=12)
            if r.ok:break
        except Exception:r=None
        time.sleep(4)
    p=r.json()["query"]["pages"][0] if r is not None and r.ok else {}
    O[t]=p.get("extract") or "";print("##",t,"->",p.get("title"),len(O[t]),"|",re.sub(r"\s+"," ",O[t][:600]));time.sleep(.6)
    json.dump(O,open(f'data/feat/wp2_{lang}.json','w',encoding='utf-8'),ensure_ascii=False)
