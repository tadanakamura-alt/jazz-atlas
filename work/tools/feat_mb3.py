import requests,time
H={"User-Agent":"JazzAtlasPrototype/0.1 (personal non-commercial prototype)"}
for q in ['releasegroup:(kogun OR 孤軍)','releasegroup:"blow up" AND artist:(suzuki OR 鈴木)','releasegroup:"california shower"','releasegroup:("midnight sugar" OR misty) AND artist:(yamamoto OR 山本剛 OR 山本剛トリオ)','releasegroup:(susto OR "poo-sun") AND arid:5216d6d4-144f-481b-a38a-364d7e72e4e5','releasegroup:(clay OR chiasma OR キアズマ OR "montreux afterglow") AND artist:(yamashita OR 山下洋輔 OR 山下洋輔トリオ)','releasegroup:"to this union a sun was born"','releasegroup:(diorama OR mirror OR kaleidoscope) AND artist:okawari','releasegroup:"shades of blue" AND artist:madlib','releasegroup:donuts AND artist:dilla','artistname:"fat jon" AND primarytype:album','artist:CYNE AND primarytype:album','artist:"funky dl" AND primarytype:album','releasegroup:"sonicwonder"']:
    for _ in range(12):
        time.sleep(1.15)
        try:
            r=requests.get("https://musicbrainz.org/ws/2/release-group",params={"fmt":"json","query":q,"limit":12},headers=H,timeout=12)
            if r.ok:
                print('#',q)
                for g in r.json()["release-groups"]:print('  ',g["id"],g["title"],g.get("first-release-date"),g.get("primary-type"),g.get("secondary-types") or '',[(c["artist"]["id"],c["name"]) for c in g["artist-credit"]])
                break
        except Exception:pass
    else:print('FAIL',q)
print('END')
