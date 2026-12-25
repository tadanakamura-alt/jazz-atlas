# 日本の人など、別の書き方でないと見つからない盤を、番号の分かる人から引く
import json,sys,time,urllib.request as R,urllib.parse as P
sys.stdout.reconfigure(encoding='utf8')
Q={'秋吉敏子|孤軍':'(releasegroup:Kogun OR releasegroup:"孤軍") AND (artist:Akiyoshi OR artist:Tabackin)','渡辺貞夫|カリフォルニア・シャワー':'(releasegroup:"California Shower" OR releasegroup:"カリフォルニア・シャワー")','日野皓正|Hi-Nology':'releasegroup:"Hi-Nology" OR releasegroup:Hinology OR releasegroup:"ハイノロジー"','山下洋輔トリオ|キアズマ':'(releasegroup:Chiasma OR releasegroup:"キアズマ") AND (artist:Yamashita OR artist:"山下洋輔" OR artist:Yosuke)','上原ひろみ|Spiral':'releasegroup:Spiral AND (artist:Hiromi OR artist:"上原ひろみ")','山本剛|Misty':'releasegroup:Misty AND (artist:Yamamoto OR artist:"山本剛")','鈴木勲|Blow Up':'releasegroup:"Blow Up" AND (artist:Suzuki OR artist:"鈴木勲")','峰厚介|Mine':'releasegroup:Mine AND (artist:Mine OR artist:"峰厚介" OR artist:Kosuke)','Lester Young|':'releasegroup:"Oscar Peterson Trio" AND artist:"Lester Young"','Art Tatum|':'releasegroup:Tatum AND artist:"Ben Webster"','Sonny Stitt|':'releasegroup:Stitt AND artist:"Bud Powell"'}
for k,q in Q.items():
    for i in range(12):
        try:d=json.load(R.urlopen(R.Request('https://musicbrainz.org/ws/2/release-group?fmt=json&limit=12&query='+P.quote(q),headers={'User-Agent':'jazz-atlas-personal/1.0'}),timeout=9));break
        except Exception as e:time.sleep(1.5);d={}
    print('■',k)
    for r in d.get('release-groups',[])[:7]:print('  ',r['id'],r['title'],r.get('first-release-date','')[:4],r.get('primary-type'),r.get('secondary-types',''),[(c['artist']['name'],c['artist']['id']) for c in r['artist-credit']][:3],flush=True)
    time.sleep(1.1)
