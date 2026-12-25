import json,sys,time,urllib.request as R,urllib.parse as P
sys.stdout.reconfigure(encoding='utf8')
F=json.load(open('fix.json',encoding='utf8'))
al=lambda i,t,y,*a:[i,t,str(y),[list(x) for x in a],'Album',[]]
F.update({
'秋吉敏子|孤軍':al('58e816d6-4ed1-47b2-9f7d-21abdd6d13d6','Kogun',1974,('a05e0d88-f293-47f6-91e3-ac246abb6e4d','Toshiko Akiyoshi–Lew Tabackin Big Band')),
'渡辺貞夫|カリフォルニア・シャワー':al('0a84542e-7518-37b2-8a06-8471420d7ad0','California Shower',1978,('378278bf-9cdd-4b4a-b319-38eddab9f1b1','渡辺貞夫')),
'日野皓正|Hi-Nology':al('6fdb39e9-79c1-43ad-bbe6-4a9836d248c7','Hi-Nology',1969,('65c54d15-1514-4459-81dc-a7ff3e217a92','日野皓正クインテット')),
'山下洋輔トリオ|キアズマ':al('8b6e625e-a173-330d-8c87-e6e7d108d61e','Chiasma',1976,('404e6f08-fc84-4b89-86c6-64a72d57d018','山下洋輔トリオ')),
'上原ひろみ|Spiral':al('d9fa90c7-89a1-3058-80bb-e4de88069e02','Spiral',2005,('8472f0ce-c57d-46f2-93db-d4a6f6e6473a','上原ひろみ')),
'山本剛|Misty':al('a4d201ab-bf93-3682-81ef-ddc706b60e5b','Misty',1974,('d636b8cb-0b14-41ef-aaf7-71e2b9087ae5','山本剛トリオ')),
'鈴木勲|Blow Up':al('db5f1a61-e46c-3dd4-aaa7-d531d38d4cb4','Blow Up',1979,('e47e85f9-ead4-4d1a-bda3-37f80774cf05','鈴木勲トリオ'),('0de9389e-a659-4647-b9bd-bf0c36634075','鈴木勲カルテット')),
'峰厚介|Mine':al('04dfc616-692a-4913-8b0f-448581a7fc5c','Mine',1970,('b7d5f881-d58b-47a0-aeac-e157937d6103','Kosuke Mine Quintet')),
'Lester Young|The President Plays With the Oscar Peterson Trio':al('e2ffd21a-8483-391b-a42a-2a0360ada0eb','',1958,('d613e4ae-093a-49a1-b06a-579480f7f7e8','Lester Young'),('b083ec9b-27e0-4fda-801d-cb40861a0578','The Oscar Peterson Trio')),
'Art Tatum|The Art Tatum - Ben Webster Quartet':al('c2f11370-e2ff-4df3-bb1a-f4905b5cb5a4','',1958,('8832c420-1b8d-483f-9986-01c8dd249235','The Art Tatum / Ben Webster Quartet')),
'Sonny Stitt|Sonny Stitt/Bud Powell/J.J. Johnson':al('512a9c29-706d-3772-aeb1-e76ca592c17b','',1956,('d7828cdd-7d63-49c0-b09b-cf3df7ecaf80','Sonny Stitt'),('dbc5809c-7837-4b6f-961e-340d64fbb41c','Bud Powell'),('33e50556-d4be-421b-a5d1-644bd536ec07','J.J. Johnson')),
'@山本剛':'05e142b4-eb26-4957-863a-16b922c3830c','@鈴木勲':'cf594e51-031b-453b-85cf-95bfef2ecae0','@Art Tatum':'e073f6af-d696-4340-b847-e81fabc4d55b'})
M={'秋吉敏子':'Toshiko Akiyoshi','日野皓正':'Terumasa Hino','峰厚介':'Kosuke Mine'}
for k,v in M.items():
    for i in range(12):
        try:d=json.load(R.urlopen(R.Request('https://musicbrainz.org/ws/2/artist?fmt=json&limit=4&query='+P.quote(f'artist:"{v}" OR alias:"{v}" OR artist:"{k}"'),headers={'User-Agent':'jazz-atlas-personal/1.0'}),timeout=9));break
        except Exception as e:time.sleep(1.5);d={}
    z=[(r['id'],r['name'],r.get('type'),r.get('disambiguation')) for r in d.get('artists',[])];print(k,z)
    z=[r for r in z if r[2]=='Person'];
    if z:F['@'+k]=z[0][0]
    time.sleep(1.1)
json.dump(F,open('fix.json','w',encoding='utf8'),ensure_ascii=False)
