# 画像の一覧を作る。人物・ポスター・店の写真（自由に使えるもの）は縮小して サイト直下の img に置き、店の紹介用画像とジャケットは元の場所から表示する
import json,re,os,io,time,urllib.request as R
from PIL import Image,ImageOps
SC=os.environ['SC'];OUT='../../../img/';os.makedirs(OUT,exist_ok=True)
H={'User-Agent':'jazz-atlas/0.1 (personal research)'}
def save(b,f,w,gray=0,q=72,crop=None):
    im=ImageOps.exif_transpose(Image.open(b)).convert('L' if gray else 'RGB')
    if crop:im=ImageOps.fit(im,crop,centering=(.5,.18))
    if im.width>w:im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
    if gray:im=ImageOps.autocontrast(im,cutoff=1)
    im.save(OUT+f,'WEBP',quality=q,method=6);return im.size
lic=lambda s:{'No restrictions':'権利制限なし','Public domain':'パブリックドメイン'}.get(s,s)
by=lambda s:re.sub(r'\s*(derivativ.*|\bUnknown author.*|AnonymousUnknown.*|\(management.*|-management.*|Distributed by |Photograph by |Photographer uncredited.*|\. Photograph.*|, per a credit.*)','',s).strip(' .,;')[:46] or '撮影者不明'
# 豆知識の番号→人物（話に出てくる人だけ）
T={1:'Miles Davis',2:'Keith Jarrett',3:'Bill Evans',5:'Bud Powell',6:'Rudy Van Gelder',8:'Andy Warhol',9:'John Coltrane',11:'Charles Mingus',13:'Vince Guaraldi',14:'Paul Desmond',15:'Dave Brubeck',16:'Billy Strayhorn',17:'Mongo Santamaría',18:'Erroll Garner',19:'Stan Getz',20:'Astrud Gilberto',21:'George Shearing',22:'Chet Baker',24:'Frank Sinatra',25:'Louis Armstrong',26:'Billie Holiday',28:'Charlie Parker',29:'Coleman Hawkins',30:'Dizzy Gillespie',31:'Sonny Rollins',33:'Sun Ra',34:'Rahsaan Roland Kirk',37:'Thelonious Monk',39:'Art Tatum',40:'Ella Fitzgerald',42:'Herbie Hancock',44:'Lil Hardin Armstrong',45:'Moondog',46:'Alice Coltrane',48:'Buddy Bolden',50:'Ornette Coleman',51:'Django Reinhardt',52:'Horace Parlan',53:'Wes Montgomery',54:'Jimmy Smith',61:'Lester Young',69:'Haruki Murakami',70:'Elvin Jones',73:'渡辺貞夫',74:'穐吉敏子',75:'上原ひろみ',76:'山下洋輔',78:'Roswell Rudd',80:'Count Basie',84:'Willis Conover',85:'Glenn Miller',88:'Clint Eastwood',90:'菅野よう子',92:'Ron Carter',94:'Robert Glasper'}
D=json.load(open('por.json',encoding='utf8'));tr=json.load(open('triv.json',encoding='utf8'));PI={}
JN={'Haruki Murakami':'村上春樹'}
for k,n in T.items():
    f=f'p{k}.webp';save(f'{SC}/por2/{n}.jpg',f,400,1,66,(400,440));d=D[n];PI[tr[k][1]]=[f,JN.get(n,n),by(d['by']),lic(d['lic']),d['pg']]
ph={o['t']:(i,o) for i,o in enumerate(json.load(open('ph.json',encoding='utf8')))}
FI={}
for t,f,k in [('或る殺人','AnatomyMurder2.jpg','公開時のポスター'),('黄金の腕','The Man with the Golden Arm poster.jpg','公開時のポスター'),('成功の甘き香り','Sweet Smell of Success (1957 poster).jpg','公開時のポスター'),('アメリカの影',"John Cassavetes' Shadows - Now at Embassy Theater Broadway.jpg",'公開時のポスター'),('上流社会','High Society (1956 film poster).png','公開時のポスター'),('真夏の夜のジャズ','Kinema-Junpo-1960-August-late-2.jpg','1960年の雑誌広告'),('死刑台のエレベーター','Swing-Journal-1958-September-1.jpg','1958年の雑誌広告')]:
    i,o=ph[f];s=save(f'{SC}/ph/{i}.jpg',f'f{i}.webp',400,0,74);FI[t]=[f'img/f{i}.webp',k,s[0],s[1],o['pg']]
ost=json.load(open('ost.json',encoding='utf8'));osty=json.load(open('osty.json',encoding='utf8'))
P={'ラウンド・ミッドナイト':5,'チコとリタ':3,'ギター弾きの恋':3,'カンザス・シティ':0,'おしゃれキャット':4,'殺られる':0,'裸のランチ':0,'リプリー':0,'BLUE GIANT':0,"Jammin' the Blues":1,'レッツ・ゲット・ロスト':0,'ブルーに生まれついて':0,'ストックホルムでワルツを':0,'グリーンブック':0,'ソウルフル・ワールド':0,'ニューヨーク・ニューヨーク':0,'The Connection':1,'New Orleans':5,'大運河':0,'Mickey One':4,'The Subterraneans':0,'上海バンスキング':0,'略称・連続射殺魔':1,'セロニアス・モンク ストレート・ノー・チェイサー':0,'セッション':0,'コットンクラブ':0,'パリの旅愁':1,'Space Is the Place':2,'スウィングガールズ':1,'ラ・ラ・ランド':0,'スウィング・キッズ':1,'サマー・オブ・ソウル':1,'ビリー・ホリデイ物語／奇妙な果実':2,'5つの銅貨':1,'ベニイ・グッドマン物語':1,'愛情物語':1,'グレン・ミラー物語':0,'坂道のアポロン':2,'バード':0,'MILES AHEAD／マイルス・デイヴィス 空白の5年間':0,"モ'・ベター・ブルース":2}
KD={'The Connection':'音楽を集めたアルバム','大運河':'音楽を集めたアルバム',"Jammin' the Blues":'音楽を収めたアルバム','上海バンスキング':'歌を集めたアルバム'}
for t,i in P.items():m=ost[t][i];FI[t]=['*'+m[0],KD.get(t,'サントラ盤'),1,1];print(t,'|',m[1],m[2][:24],m[3])
FI['Low Down']=['*'+ost['+Low Down'][0][0],'サントラ盤',1,1];FI['マ・レイニーのブラックボトム']=['*'+osty['マ・レイニーのブラックボトム'][0][0],'サントラ盤',1,1]
if osty.get('海2'):FI['海の上のピアニスト']=['*'+osty['海2'][0][0],'サントラ盤',1,1]
if osty.get('危険な関係'):FI['危険な関係']=['*'+osty['危険な関係'][0][0],'サントラ盤',1,1]
b=ph['ジャズ喫茶ベイシー'];save(f'{SC}/ph/{b[0]}.jpg','s9.webp',640,0,72);FI['ジャズ喫茶ベイシー Swiftyの譚詩']=['img/s9.webp','舞台になった店の看板',1,1,b[1]['pg'],f"{b[1]['by']}（{b[1]['lic']}）"]
x=open('../../../spots.js',encoding='utf8').read();g=lambda k:json.loads(re.search(r'window\.'+k+r'=(\[.*?\n?\]);',x,re.S)[1]);V={'V':g('VENUES'),'S':g('SHOPS')}
NO='V14 V27 V36 V41 V42 V67 V72 V89 V94 V105 V112 V152 V161'.split();BG={'V20':'#fff','V123':'#101a33','S6':'#fff','S19':'#bebebe','S23':'#14130f','V33':'#0a0a14','V56':'#1b1a5e','S30':'#fff','S56':'#3f9c93'}
SI={};key=lambda r:r[2]+'|'+r[1]
for o in json.load(open('og.json',encoding='utf8')):
    c=o[0]+str(o[1])
    if o[3]=='OK' and c not in NO:SI[key(V[o[0]][o[1]])]=[o[4],BG.get(c,'')]
for c,t in {'V42':'Blue Note (Tokyo), 2014-09-03.jpg','V46':'Jazz Livehouse NARU.jpg','V55':'JZ Brat-SoundOfTokyo.jpg','V49':'Jazz club PIT INN - lobby.jpg','V9':'ジャズ喫茶ベイシー','S37':'Disk Union Nagoya Store 2026-12 ac (2).jpg','S15':'Disk Union, Shibuya','S35':'Banana-record (13402326734).jpg','S52':'More music - panoramio.jpg'}.items():
    i,o=ph[t];f=f's{c[1:]}.webp' if c=='V9' else f's{c}.webp'
    if c!='V9':save(f'{SC}/ph/{i}.jpg',f,640,0,72)
    y=re.search(r'(19|20)\d\d',o['dt'] or '');y={'S15':'2008','S52':'2010'}.get(c) or (y and y[0]);SI[key(V[c[0]][int(c[1:])])]=['img/'+f,'',re.sub(r'\s+from .*','',o['by']).strip()+f"（{o['lic']}）",o['pg'],y or '']
open('../../../media.js','w',encoding='utf8',newline='\n').write('/* 画像の一覧。data/spots/media.py が書き出す。TIMG=豆知識の写真、FIMG=映画の画像（*はCover Art Archiveの番号）、SIMG=店の画像 */\n'+'\n'.join(f'window.{k}={json.dumps(v,ensure_ascii=False,separators=(",",":"))};' for k,v in(('TIMG',PI),('FIMG',FI),('SIMG',SI)))+'\n')
print(len(PI),len(FI),len(SI),sum(os.path.getsize(OUT+f) for f in os.listdir(OUT))//1024,'KB',os.path.getsize('../../../media.js')//1024)
for k in('V3','V51','V24','V40','V93','V155','V32'):print(k,V['V'][int(k[1:])][2],V['V'][int(k[1:])][4])
print([ (r[1],r[2],r[0]) for r in V['S'] if r[2]=='MORE MUSIC'], sorted(((v[2],k) for k,v in PI.items()))[:60])
