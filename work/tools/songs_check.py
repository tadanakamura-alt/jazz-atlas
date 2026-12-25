# 候補の組を英語版Wikipediaのアルバム記事と照合。二人の名前と担当が読めたものだけ songs_ok.json に足す
import requests,time,re,json
C=[l.split("|") for l in """Charlie Haden|Ringo Starr|Ringo Rama|Haden|Ringo
Charlie Haden|Beck|Odelay|Haden|Beck
Charlie Haden|Rickie Lee Jones|Pop Pop (album)|Haden|Jones
Charlie Haden|James Cotton|Deep in the Blues|Haden|Cotton
Ornette Coleman|Lou Reed|The Raven (Lou Reed album)|Ornette|Reed
Ornette Coleman|Howard Shore|Naked Lunch (soundtrack)|Ornette|Shore
Ornette Coleman|Jerry Garcia|Virgin Beauty|Ornette|Garcia
Ornette Coleman|Plastic Ono Band|Yoko Ono/Plastic Ono Band|Ornette|Plastic Ono Band
Herbie Hancock|Simple Minds|New Gold Dream (81–82–83–84)|Hancock|Simple Minds
Herbie Hancock|Mick Jagger|She's the Boss|Hancock|Jagger
Herbie Hancock|Leonard Cohen|River: The Joni Letters|Hancock|Cohen
Herbie Hancock|Tinariwen|The Imagine Project|Hancock|Tinariwen
Herbie Hancock|Paul Simon|Possibilities (Herbie Hancock album)|Hancock|Paul Simon
Pharoah Sanders|Floating Points|Promises (Floating Points, Pharoah Sanders and the London Symphony Orchestra album)|Sanders|Floating Points
Pharoah Sanders|London Symphony Orchestra|Promises (Floating Points, Pharoah Sanders and the London Symphony Orchestra album)|Sanders|London Symphony
Alice Coltrane|Laura Nyro|Christmas and the Beads of Sweat|Alice Coltrane|Nyro
Shabaka Hutchings|André 3000|Perceive Its Beauty, Acknowledge Its Grace|Shabaka|André 3000
Mulatu Astatqé|Damian “Jr. Gong” Marley|As We Enter|Mulatu|Marley
Kendrick Lamar|Beth Gibbons|Mr. Morale & the Big Steppers|Lamar|Beth Gibbons
Terrace Martin|Florence + the Machine|High as Hope|Terrace Martin|Florence
Yussef Dayes|Sampha|Lahai|Dayes|Sampha
Brad Mehldau|Willie Nelson|Teatro (Willie Nelson album)|Mehldau|Nelson
Brad Mehldau|Ian Bostridge|The Folly of Desire|Mehldau|Bostridge
Jan Garbarek|Agnes Buen Garnås|Rosensfole|Garbarek|Garnås
Questlove|Amy Winehouse|Lioness: Hidden Treasures|Questlove|Winehouse
Questlove|Elvis Costello|Wise Up Ghost|Questlove|Costello
Questlove|John Mayer|Heavier Things|Questlove|Mayer
Questlove|Fiona Apple|Extraordinary Machine|Questlove|Apple
Jeff Parker|Yo La Tengo|Fade (Yo La Tengo album)|Jeff Parker|Yo La Tengo""".split("\n")]
S=requests.Session();S.headers["User-Agent"]="JazzAtlasPrototype/0.1 (personal non-commercial prototype)";W={}
p="data/songs_ok.json";ok=json.load(open(p,encoding="utf-8"));have={(x[0],x[1]) for x in ok}
for a,b,t,ra,rb in C:
    if t not in W:
        for _ in range(4):
            time.sleep(1.2);r=S.get("https://en.wikipedia.org/w/api.php",params={"action":"query","prop":"extracts","explaintext":1,"redirects":1,"titles":t,"format":"json","formatversion":2},timeout=20)
            if r.ok:break
            time.sleep(6)
        W[t]=r.json()["query"]["pages"][0] if r.ok else {}
    x=W[t].get("extract") or "";l=[s.strip()[:150] for s in re.split(r"(?<=[.])\s+|\n+",x) if re.search(ra,s)]
    good=bool(l) and re.search(rb,x+W[t].get("title",""));print("OK" if good else "--",a,"×",b,"|",W[t].get("title"),len(x),l[:2] if good else l[:1])
    if good and (a,b) not in have:ok.append([a,b,"英語版Wikipedia "+W[t]["title"]])
json.dump(ok,open(p,"w",encoding="utf-8"),ensure_ascii=False,indent=0)
