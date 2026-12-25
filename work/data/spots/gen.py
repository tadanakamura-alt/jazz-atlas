import json,re,urllib.parse as P,sys
sys.stdout.reconfigure(encoding='utf8')
PO='北海道 青森県 岩手県 宮城県 秋田県 山形県 福島県 茨城県 栃木県 群馬県 埼玉県 千葉県 東京都 神奈川県 新潟県 富山県 石川県 福井県 山梨県 長野県 岐阜県 静岡県 愛知県 三重県 滋賀県 京都府 大阪府 兵庫県 奈良県 和歌山県 鳥取県 島根県 岡山県 広島県 山口県 徳島県 香川県 愛媛県 高知県 福岡県 佐賀県 長崎県 熊本県 大分県 宮崎県 鹿児島県 沖縄県'.split()
dt={r[0]:r for r in json.load(open('dt.json',encoding='utf8'))}
rsd=json.load(open('rsd3.json',encoding='utf8'));nk=lambda s:re.sub(r'[\s・&＆!！\'’.\-]','',s).lower()
RS={nk(r[1]):r[3] for r in rsd}
# 日付が「開いた日」の自動表示だった店や、店と関係のない日付は根拠にしない
BAD={"Cafe' Jazzmal","Jazz Inn Uncle Tom",'casa de la musica','COCKTAIL Bar SWING','Jazz Club A','JAZZ喫茶 ネイマ','Black&Tan','BOSSA','COFFEE & SESSION PABLO','Zooja'}
GOOD={'JAZZ FIRST','MAGIC BEAT','ジャズ喫茶 いーぐる','Live Juke','ジャズ喫茶ベイシー'}
# 福岡県：2026年の予定や記事を1軒ずつ確認した店
GOOD|={'Jazz Inn New COMBO','JAZZ BAR Trombone Club','JUMP HOUSE','The FIVE Pennies','Live Bar Michael','Space Terra','Butter Note Cafe','Music cafe Burgundy','Music Bar Bridge','CAFE style JAM','Cafe Bar AMUR','ROOMS','スタジオ Deja-vu','もも庵','JAZZ BAR Browny','LIVING STEREO','ライブハウス BIG BAND','Live & Dining Bar Casablanca','Jazz Street 52','六曜舘','ジャズスポット 風土','ELLE EVANS','ジャズ喫茶 ルーレット','TICRO MARKET','アッサンブラージュ'}
def rows(f,shop):
    o=[]
    for l in open(f,encoding='utf8'):
        l=l.rstrip('\n')
        if not l:continue
        p,c,n,k,u,x=l.split('|');r=dt.get(n);ok=n in GOOD or(r and r[1]=='○' and n not in BAD)
        if (p,n)==('静岡県','LIFE TIME'):ok=False
        if shop:
            h=next((v for q,v in RS.items() if nk(n)==q or(len(q)>5 and(q in nk(n) or nk(n) in q))),None)
            if u=='https://recordstoreday.jp/store_list/':
                assert h,n
                u=h
            if h:ok=True
        o.append([PO.index(p),c,n,k,u,x,1 if ok else 0])
    # 同じ県は市ごとにまとめる
    seen=[]
    for r in o:
        if (r[0],r[1]) not in seen:seen.append((r[0],r[1]))
    return sorted(o,key=lambda r:(r[0],seen.index((r[0],r[1]))))
L=rows('live.txt',0);S=rows('shops.txt',1)
d=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':'))
j=lambda l:'[\n'+',\n'.join(map(d,l))+']'
open('../../../spots.js','w',encoding='utf8',newline='\n').write('/* 店の一覧。[県,市区町村,店名,種類,リンク,ひとこと,2026年以降の日付を確認できたか] 種類 L=生演奏 R=レコード B=両方／S=ジャズ中心 G=ほかのジャンルも。2026年12月25日に調査 */\nwindow.PREF='+d(PO)+';\nwindow.VENUES='+j(L)+';\nwindow.SHOPS='+j(S)+';\n')
K={'r':'記録映画','j':'演奏家の物語','s':'ジャズが出てくる物語','m':'音楽が聴きどころ','n':'日本の映画'};F=[]
fl=[l.rstrip('\n').split('|') for f in('films2.txt','films.txt') for l in open(f,encoding='utf8') if l.strip()]
for k,t,y,a,x,u in sorted(fl,key=lambda r:'jrsmn'.index(r[0])):
    if u.isdigit():u=f'https://eiga.com/movie/{u}/'
    if not u.startswith('http'):
        g,q=u.split(':',1);u=f'https://{g}.wikipedia.org/wiki/'+P.quote(q.replace(' ','_'))
    F.append([K[k],t,int(y),a,x,u])
open('../../../films.js','w',encoding='utf8',newline='\n').write('/* ジャズの映画。[分類,題名,年,監督,紹介,典拠] */\nwindow.FILMS='+j(F)+';\n')
print(len(L),sum(r[6] for r in L),len(S),sum(r[6] for r in S),len(F),'店0の県:',[PO[i] for i in range(47) if i not in{r[0] for r in L}],'レコード0:',[PO[i] for i in range(47) if i not in{r[0] for r in S}])
