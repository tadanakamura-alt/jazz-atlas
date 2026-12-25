import requests,time,re,sys
H={"User-Agent":"JazzAtlasPrototype/0.1 (personal non-commercial prototype)"}
def g(lang,t):
    for n in range(5):
        try:
            r=requests.get(f"https://{lang}.wikipedia.org/w/api.php",params={"action":"query","prop":"extracts","explaintext":1,"redirects":1,"titles":t,"format":"json","formatversion":2},headers=H,timeout=10)
            if r.ok:return r.json()["query"]["pages"][0].get("extract") or ""
        except Exception:pass
        time.sleep(5)
    return "ERR"
A={'en1':{"Nujabes":"Luv|Shing02","Shing02":"Luv|Nujabes","Time Out (Dave Brubeck album)":"Take Five|meter|Turk|platinum","Mingus Ah Um":"Lester|Faubus|gospel","Giant Steps":"Naima|1959|Flanagan","Moanin'":"Timmons|1958|Blakey","Moanin' (Art Blakey and the Jazz Messengers album)":"Timmons|1958","Portrait in Jazz":"1959|LaFaro","Toshiko Akiyoshi":"Kogun|Long Yellow|noh|Berklee|Peterson","Kogun":"soldier|Kogun","Isao Suzuki":"Blow Up|Blakey","Ryo Fukui":"Scenery"},
'en2':{"Fat Jon":"Five Deez|Nujabes|Champloo","CYNE":"Cise|Nujabes|Florida","Substantial (musician)":"Nujabes","Funky DL":"Nujabes|Japan","J Dilla":"jazz|Donuts|1974|died","Donuts (album)":"hospital|birthday|sample","Madlib":"Blue Note|jazz","Shades of Blue (Madlib album)":"Blue Note","Tsuyoshi Yamamoto":"Midnight","Time Control (Hiromi album)":"Fiuczynski","Voice (Hiromi album)":"Trio"},
'ja':{"上原ひろみ":"Another|Brain|Spiral|Time Control|トリオ|弦楽|Sonicwonder|BLUE|チック|Beyond|OUT THERE|オスカー","穐吉敏子":"孤軍|小野田|バークリー|ピーターソン|NEA","渡辺貞夫":"カリフォルニア|マイ・ディア|ボサ|アフリカ","山下洋輔":"キアズマ|クレイ|トリオ|炎上","BLUE GIANT":"上原","菊地雅章":"ススト|POO|マイルス"}}
for t,p in A[sys.argv[1]].items():
    x=g(sys.argv[1][:2],t);s=[s.strip() for s in re.split(r"(?<=[.!?])\s+|(?<=。)|\n",x) if re.search(p,s)]
    print(f"## {t} ({len(x)}) "+re.sub(r'\s+',' ',x[:220]));[print("  -",y[:240]) for y in s[:14]];time.sleep(.8)
print("END")
