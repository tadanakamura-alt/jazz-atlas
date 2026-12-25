import requests,time
H={"User-Agent":"JazzAtlasPrototype/0.1 (personal non-commercial prototype)"}
HI='8472f0ce-c57d-46f2-93db-d4a6f6e6473a'
for q in ['releasegroup:(voice OR move OR alive OR spark OR "time control" OR "beyond standard") AND primarytype:album AND artist:hiromi','releasegroup:melodica AND artist:"haruka nakamura"','artist:"pase rock" AND primarytype:album','artist:"funky dl" AND primarytype:album','releasegroup:(mirror OR diorama OR kaleidoscope) AND artist:okawari','releasegroup:"shades of blue" AND artist:madlib','artist:"fat jon" AND primarytype:album']:
    for _ in range(15):
        time.sleep(1.15)
        try:
            r=requests.get("https://musicbrainz.org/ws/2/release-group",params={"fmt":"json","query":q,"limit":15},headers=H,timeout=12)
            if r.ok:
                print('#',q)
                for g in r.json()["release-groups"]:print('  ',g["id"],g["title"],g.get("first-release-date"),g.get("secondary-types") or '',[(c["artist"]["id"],c["name"]) for c in g["artist-credit"]])
                break
        except Exception:pass
    else:print('FAIL',q)
print('END')
