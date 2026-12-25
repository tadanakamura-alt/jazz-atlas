# media.py のあとに動かす。追加した映画の画像と、Cover Art Archiveにないジャケットの代わり（Apple Musicの画像）を media.js に足す
import json,re,io,urllib.request as R
from PIL import Image
M='../../../media.js';s=open(M,encoding='utf8').read();s=re.sub(r'\nwindow\.AIMG=.*','',s)
g=lambda k:json.loads(re.search(r'window\.'+k+r'=(\{.*?\});\n',s+'\n')[1])
F=g('FIMG');A=json.load(open('it3.json',encoding='utf8'));O=json.load(open('os8.json',encoding='utf8'))
def ap(i):r=A[str(i)];return re.sub(r'/100x100bb\.\w+$','/400x400bb.webp',r[2]),r[3].split('?')[0]
for t,k in {'バビロン':'バビロン','ビヨンド the シー 夢見るように歌えば':'ビヨンド','ターミナル':'ターミナル','ジョン・コルトレーン チェイシング・トレーン':'トレーン','JACO':'JACO','拳銃の報酬':'拳銃','アルフィー':'アルフィー','プリンセスと魔法のキス':'カエル','欲望':'欲望'}.items():F[t]=['*'+O[k][0][0],'サントラ盤',1,1]
F['勝手にしやがれ']=['*19d0e876-a8fc-3795-9a9d-6a35e19445df','サントラ盤',1,1]
for t,m in {'恋のゆくえ ファビュラス・ベイカー・ボーイズ':'c74f911e-4083-32f5-9e37-2d56ca729929','BILLIE ビリー':'ef4b6c73-3a72-497b-b8dd-b343f50cf015'}.items():F[t]=['*'+m,'サントラ盤',1,1]
for t,i,k in [('1975年のケルン・コンサート',1440840566,'題材になったアルバム'),('永遠のジャンゴ',1442318796,'サントラ盤'),('五線譜のラブレター DE-LOVELY',193952945,'サントラ盤'),('ストーミー・ウェザー',497953771,'サントラ盤'),('COWBOY BEBOP 天国の扉',1521444530,'サントラ盤'),('ブエナ・ビスタ・ソシアル・クラブ',1716598034,'題材になったアルバム'),('ザ・ユナイテッド・ステイツvs.ビリー・ホリデイ',1551478039,'サントラ盤'),('クインシーのすべて',1436866850,'サントラ盤'),('情熱の狂想曲',158698765,'映画の曲を集めたアルバム'),('皆殺しのトランペット',1444221299,'映画の曲を集めたアルバム'),('タクシードライバー',174892411,'サントラ盤'),('シカゴ',197899583,'サントラ盤'),('バードマン あるいは（無知がもたらす予期せぬ奇跡）',1500835831,'サントラ盤'),('ラストタンゴ・イン・パリ',865006373,'サントラ盤'),('マイルス・デイヴィス クールの誕生',1483137268,'サントラ盤')]:
    a,l=ap(i);F[t]=[a,k+'（画像：Apple Music）',1,1,l]
for t,f,u in [('ジャズ・シンガー','f101.webp','The_Jazz_Singer_1927_Poster.jpg'),('お熱いのがお好き','f102.webp','Some_Like_It_Hot_(1959_poster).jpg')]:
    b=R.urlopen(R.Request('https://commons.wikimedia.org/wiki/Special:FilePath/'+u+'?width=500',headers={'User-Agent':'jazz-atlas/0.1 (personal research)'}),timeout=30).read()
    im=Image.open(io.BytesIO(b)).convert('RGB');im=im.resize((400,round(im.height*400/im.width)),Image.LANCZOS);im.save('../../../img/'+f,'WEBP',quality=74,method=6);F[t]=['img/'+f,'公開時のポスター',*im.size,'https://commons.wikimedia.org/wiki/File:'+u]
P={v[0]:v for v in g('TIMG').values()}
for t,f in {'カウント・ベイシー':'p80','ビル・エヴァンス タイム・リメンバード':'p3','MONK モンク':'p37','ルイ・アームストロング Black & Blue':'p25','Ornette: Made in America':'p50'}.items():
    v=P[f+'.webp'];F[t]=['img/'+v[0],'題材になった人の写真',400,440,v[4],f'{v[2]}（{v[3]}）'];print(t,v[1])
AI={m:list(ap(i)) for m,i in {'c113d827-f2ce-4135-b8c1-1520f9b976ae':3953002,'8f21fbb8-5dad-4430-abd9-4ea4e77ff4b9':1443746181,'58e816d6-4ed1-47b2-9f7d-21abdd6d13d6':1781139833,'0c5bc023-52f5-4a5b-a0ab-301041cced95':1213783839}.items()}
F.pop('ジャズ・ミー・ブルース',None)
d=lambda v:json.dumps(v,ensure_ascii=False,separators=(',',':'))
s=re.sub(r'window\.FIMG=\{.*?\};\n',lambda _:'window.FIMG='+d(F)+';\n',s).rstrip('\n')+'\nwindow.AIMG='+d(AI)+';\n'
open(M,'w',encoding='utf8',newline='\n').write(s)
X=open('../../../films.js',encoding='utf8').read();T=[r[1] for r in json.loads(X[X.index('=')+1:].rstrip().rstrip(';'))]
print(len(T),'本／画像なし:',[t for t in T if t not in F],'／余り:',[t for t in F if t not in T],AI)
