import json,urllib.request as R,io,os
from concurrent.futures import ThreadPoolExecutor as T
d=json.load(open('ost.json',encoding='utf8'));print(len(d),[k for k in ('愛情物語','坂道のアポロン','グレン・ミラー物語',"マ・レイニーのブラックボトム",'Low Down','MILES AHEAD／マイルス・デイヴィス 空白の5年間','バード',"モ'・ベター・ブルース",'嵐を呼ぶ男','ジャズ娘誕生') if k not in d])
for k in ('愛情物語','坂道のアポロン','グレン・ミラー物語',"マ・レイニーのブラックボトム",'Low Down','MILES AHEAD／マイルス・デイヴィス 空白の5年間','バード',"モ'・ベター・ブルース",'嵐を呼ぶ男','ジャズ娘誕生'):
    if k in d:print('#',k,[(i,x[1][:45],x[2][:20],x[3],x[4][:5]) for i,x in enumerate(d[k])])
P={'真夏の夜のジャズ':[1,2,3,4],'ラウンド・ミッドナイト':[5,4],'チコとリタ':[3],'ギター弾きの恋':[3],'カンザス・シティ':[0],'おしゃれキャット':[2,4,1],'死刑台のエレベーター':[0,1,2],'危険な関係':[0],'殺られる':[0,1],'或る殺人':[0,1],'裸のランチ':[0],'リプリー':[0],'BLUE GIANT':[0],"Jammin' the Blues":[2,1],'レッツ・ゲット・ロスト':[0],'ブルーに生まれついて':[0],'ストックホルムでワルツを':[0],'グリーンブック':[0],'ソウルフル・ワールド':[0],'ニューヨーク・ニューヨーク':[0],'The Connection':[1,0],'New Orleans':[4,5],'大運河':[1,0],'アメリカの影':[2],'Mickey One':[4],'The Subterraneans':[0],'上流社会':[1,0],'上海バンスキング':[0],'略称・連続射殺魔':[1],'セロニアス・モンク ストレート・ノー・チェイサー':[0],'セッション':[0],'コットンクラブ':[0],'パリの旅愁':[1],'Space Is the Place':[2,0],'黄金の腕':[0],'スウィングガールズ':[1],'ラ・ラ・ランド':[0],'スウィング・キッズ':[1],'成功の甘き香り':[4],'サマー・オブ・ソウル':[1],'ビリー・ホリデイ物語／奇妙な果実':[2],'5つの銅貨':[1],'ベニイ・グッドマン物語':[1,2,0],'愛情物語':[0,1,5,2],'グレン・ミラー物語':[0,5,1],'坂道のアポロン':[1,2,3]}
S=os.environ['SC']+'/cov/';os.makedirs(S,exist_ok=True)
def f(a):
    k,i=a
    if k not in d or i>=len(d[k]):return k,i,'-'
    m=d[k][i][0]
    try:
        b=R.urlopen(R.Request(f'https://coverartarchive.org/release-group/{m}/front-250',headers={'User-Agent':'jazz-atlas/0.1 ( personal research )'}),timeout=30).read();open(S+m+'.jpg','wb').write(b);return k,i,m
    except Exception as e:return k,i,str(e)[:22]
J=[(k,i) for k,v in P.items() for i in v]
with T(6) as p:r=list(p.map(f,J))
ok={}
for k,i,m in r:
    if len(m)==36:ok.setdefault(k,[]).append((i,m))
print('なし',[k for k in P if k not in ok],[x for x in r if len(x[2])!=36])
json.dump(ok,open('covok.json','w',encoding='utf8'),ensure_ascii=False)
from PIL import Image,ImageDraw
L=[(k,i,m) for k,v in ok.items() for i,m in v];W=9
im=Image.new('RGB',(W*170,(len(L)//W+1)*190),'white');dr=ImageDraw.Draw(im)
for n,(k,i,m) in enumerate(L):
    x,y=n%W*170,n//W*190;c=Image.open(S+m+'.jpg').convert('RGB');c.thumbnail((165,165));im.paste(c,(x,y));dr.text((x,y+168),f'{n} {d[k][i][1][:24]}',fill='black')
im.save(S+'sheet.png');print([(n,k,i) for n,(k,i,m) in enumerate(L)])
