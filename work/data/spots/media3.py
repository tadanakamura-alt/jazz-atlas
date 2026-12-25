# media2.py のあとに動かす。最後まで画像のなかった24本の映画に、写真かサントラ盤の画像を付ける
import json,re,io,os,sys
from PIL import Image
sys.stdout.reconfigure(encoding='utf8')
M='../../../media.js';s=open(M,encoding='utf8').read()
F=json.loads(re.search(r'window\.FIMG=(\{.*?\});\n',s)[1]);TI=json.loads(re.search(r'window\.TIMG=(\{.*?\});\n',s)[1])
P=json.load(open('p24.json',encoding='utf8'));K=list(P);D=os.environ['SC']+'/f24/'
T=[('Ray レイ',0,'題材になったレイ・チャールズの写真'),('叛逆のサウンドトラック',1,'映画に出てくるアビー・リンカーンの写真'),('ミュージック・フォー・ブラック・ピジョン ジャズが生まれる瞬間',2,'題材になったヤコブ・ブロの写真'),('ジェイムズ・ブッカー 愛すべきピアノ・ジャンキー',3,'題材になった人の写真'),('ニーナ・シモン 魂の歌',4,'題材になった人の写真'),('私が殺したリー・モーガン',5,'題材になったリー・モーガンの写真'),('Imagine the Sound',6,'出演したセシル・テイラーの写真'),('僕のスウィング',7,'出演したチャボロ・シュミットの写真'),('私は死にたくない',8,'演奏したジェリー・マリガンの写真'),('黒い太陽',10,'音楽に参加したマックス・ローチの写真'),('酔いどれ天使',11,'出演した三船敏郎の写真'),('ジャズ・ロフト',12,'題材になったユージン・スミス（左）の写真'),('ジャズ大名',13,'原作者の筒井康隆の写真'),('ああ爆弾',14,'撮影現場の岡本喜八監督の写真'),('ジャズ娘誕生',16,'主演の江利チエミの写真'),('白鍵と黒鍵の間に',17,'主演の池松壮亮の写真'),('真夜中まで',18,'主演の真田広之の写真'),('A Great Day in Harlem',19,'集合写真を撮ったアート・ケインの写真'),('ジャズ・ミー・ブルース',20,'題材になったビックス・バイダーベックの写真'),('ブルーノート・レコード ジャズを超えて',25,'創業者アルフレッド・ライオンの名前が付いたベルリンの橋'),('キャバレー',27,'監督の角川春樹と、俳人の岸田稚魚の写真'),('嵐を呼ぶ男',28,'出演した北原三枝と石原裕次郎の写真')]
for t,i,k in T:
    im=Image.open(f'{D}{i}.img').convert('RGB');im=im.resize((400,round(im.height*400/im.width)),Image.LANCZOS);f=f'f2{i:02d}.webp';im.save('../../../img/'+f,'WEBP',quality=72,method=6)
    x=P[K[i]];a='作者不明' if 'nknown' in x[3] else re.sub(r'\s+',' ',x[3]).split(' http')[0]
    l={'Public domain':'パブリックドメイン','No restrictions':'権利制限なし'}.get(x[2],x[2]);F[t]=['img/'+f,k,*im.size,x[5],f'{a}（{l}）']
F['危険な関係']=['https://is1-ssl.mzstatic.com/image/thumb/Music118/v4/eb/3a/3a/eb3a3aaf-64b4-c9b5-5058-75bc44a27f86/00042281201721.rgb.jpg/400x400bb.webp','サントラ盤（画像：Apple Music）',1,1,'https://music.apple.com/jp/album/1442458588']
v=next(v for v in TI.values() if v[0]=='p75.webp');F['劇場版「JAZZ NOT ONLY JAZZ」']=['img/p75.webp','出演した上原ひろみの写真',400,440,v[4],f'{v[2]}（{v[3]}）']
s=re.sub(r'window\.FIMG=\{.*?\};\n',lambda _:'window.FIMG='+json.dumps(F,ensure_ascii=False,separators=(',',':'))+';\n',s);open(M,'w',encoding='utf8',newline='\n').write(s)
# 福岡の店：店のサイトの紹介用画像
s=open(M,encoding='utf8').read();SI=json.loads(re.search(r'window\.SIMG=(\{.*?\});\n',s)[1])
for n,u in {'Cafe Bar AMUR|福岡市':['https://cafebar-amur.com/wp-content/uploads/2025/11/background.jpg',''],'Music Bar Bridge|福岡市':['https://bridge-josui.com/ogp.png','#fff'],'ライブハウス BIG BAND|北九州市':['https://bigband-jazz.com/bbjazz/wp-content/uploads/2017/01/14500391_867513336713513_1094643372002486199_o-300x225.jpg',''],'Live Bar Michael|福岡市':['https://image.jimcdn.com/app/cms/image/transf/dimension=640x10000:format=jpg/path/s89c8cc6427e66fd5/image/i7c78337864d90fef/version/1632827551/image.jpg',''],'ジャズ喫茶 ルーレット|久留米市':['https://roulette-jazz.info/wp-content/uploads/2026/12/roulette-jazz_info.jpg',''],'六曜舘|北九州市':['https://image.jimcdn.com/app/cms/image/transf/dimension=640x10000:format=jpg/path/seaaa09cbbc86b063/image/i631162c09f1188c6/version/1788928330/image.jpg','']}.items():SI[n]=u
s=re.sub(r'window\.SIMG=\{.*?\};\n',lambda _:'window.SIMG='+json.dumps(SI,ensure_ascii=False,separators=(',',':'))+';\n',s);open(M,'w',encoding='utf8',newline='\n').write(s)
X=open('../../../films.js',encoding='utf8').read();N=[r[1] for r in json.loads(X[X.index('=')+1:].rstrip().rstrip(';'))]
print(len(N),'画像なし',[t for t in N if t not in F],'余り',[t for t in F if t not in N])
for t,i,k in T:print(F[t][5],os.path.getsize('../../../'+F[t][0]))
