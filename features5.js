/* 特集の続き（生演奏）。形は features.js と同じ。加えて
   v：聴き比べの段 [見出し, 曲名, 盤, 演奏者, {yt:動画, tx:ボタンの文字, sv:配信, ym:YouTube Musicの番号, sq:配信で探す言葉}]、yt：YouTubeのボタン [文字, URL]、sv：配信のリンク [名前, URL]、n0：番号を付けない
   OMAの動画の番号と始まる時間は、YouTubeの公開ページの説明欄で確かめたもの（2026-12-27） */
{const W=t=>[`Wikipedia「${t}」（英語版）`,'https://en.wikipedia.org/wiki/'+encodeURIComponent(t.replace(/ /g,'_'))],MB=i=>['MusicBrainz','https://musicbrainz.org/release-group/'+i],
Y=(v,t)=>'https://www.youtube.com/watch?v='+v+(t?`&t=${t}s`:''),
NU=['1595addf-f76b-450a-a097-af852ff35f27','Nujabes'],S2=['e3a263df-90e5-48e2-bcdf-23ae5fecbd5f','Shing02'],OM=['98aa0386-0d2c-4d3e-a90d-4efcc1fd0489','OMA'],
LV=['5c454b81-4459-4ecc-94f5-ae3f2439a48c','Luv(sic) Hexalogy (OMA & Shing02 Live at Liquidroom)',2024,'OMA & Shing02'],
NM=['2b72b6a8-34cb-4bd4-98f4-fe596f56a484','The Nujabes Mix',2025,'OMA'],
SL=[['Apple Music','https://music.apple.com/jp/album/1836358657'],['Spotify','https://open.spotify.com/album/0HKtySQEK9hAAc0HZkpQbW'],['Bandcamp','https://omauk.bandcamp.com/album/luv-sic-hexalogy-oma-shing02-live-at-liquidroom']],
SM=[['Apple Music','https://music.apple.com/jp/album/1863987214'],['Spotify','https://open.spotify.com/album/0OFunSjADcz0qY1nMIefEr'],['Bandcamp','https://omauk.bandcamp.com/album/the-nujabes-mix']],
FULL='NzNIkS4NDWg',MIX='f6jBSMP7uc8',
WB=['The Word Is Bond「Nujabes – Samples」（英語）','https://www.thewordisbond.com/feature-nujabes-samples/'],MM=W('Metaphorical Music'),
ML=['MusicBrainz（OMAとShing02のライブ盤）','https://musicbrainz.org/release-group/'+LV[0]],MN=['MusicBrainz（The Nujabes Mix）','https://musicbrainz.org/release-group/'+NM[0]],
O='元の曲',N='Nujabes',G='OMAの生演奏',
lv=(t,s,ym)=>[G,t,LV,'OMA & Shing02',{yt:Y(FULL,s),ym,sq:['OMA Shing02','Luv(sic) Hexalogy'],sv:SL}],mx=(t,v)=>[G,t,NM,'OMA',{...v?{yt:Y(v),ym:v}:{yt:Y(MIX),tx:'YouTubeで全曲の動画を見る'},sq:['OMA','The Nujabes Mix'],sv:SM}],
FS=['Flow State「OMA」（英語）','https://www.flowstate.fm/p/oma'],Q15=['15 Questions「OMA」（英語）','https://15questions.net/interview/oma-about-directions-hip-hop/page-1/'];

window.FEAT.unshift(
{id:'nujabes-live',k:'聴き比べ',c:'easternsounds',n:'9曲',t:'元の曲・Nujabes・生演奏を聴き比べる',d:'Nujabesがサンプリングした曲と、できあがった曲、それをバンドのOMAが生で演奏したもの。同じメロディーを3回楽しめます。',
lead:'OMAは、イギリスのマンチェスターで生まれた4人組のバンドです。ヒップホップの曲を、楽器の生演奏でカバーしています。Nujabesは、ジャズやブラジル音楽の録音の一部を使って曲を作りました。それをOMAが、もう一度楽器の演奏に戻しています。上から順番に聴いてみてください。',s:[
{h:'Shing02と一緒に演奏した曲',t:'Luv(sic) Part 3',p:[NU,S2,OM],v:[[O,'Tens (Calmaria)',['dd69030b-c883-439c-b37e-96036672604e','Nana Caymmi',1975,'Nana Caymmi'],'Nana Caymmi'],[N,'Luv(sic) Part 3','modalsoul','Nujabes feat. Shing02'],lv('Luv(sic) pt3',1423,'4R_vgi1oq9A')],
b:'ブラジルの歌手の録音がもとになっています。元の曲では歌、あとの二つではShing02のラップが中心です。生演奏では、同じ人のラップが、バンドの音でどう聞こえるかに注目してみてください。',u:[WB,ML]},
{t:'Luv(sic) Part 2',p:[NU,S2,OM],v:[[O,'Qualquer Dia',['595d0254-4a98-43a5-b823-439e3aa2a3d6','Somos todos iguais nesta noite',1977,'Ivan Lins'],'Ivan Lins'],[N,'Luv(sic) Part Two',['67fe48ed-458b-4c6f-ad13-053cfac1b0ea','Luv(sic) Part Two',2002,'Nujabes & Shing02'],'Nujabes & Shing02'],lv('Luv(sic) pt2',1031,'oqHBNB8-0mM')],
b:'ブラジルのIvan Linsの曲が、もとになったとされています。Part 3と続けて聴くと、どちらもブラジルの曲から始まっていることがわかります。',u:[WB,ML]},
{t:'F.I.L.O.',p:[NU,S2,OM],v:[[O,'Deixa',['12b0c0ef-cd31-4739-ba8b-2c0bb95824fc','A bossa do Toquinho',1966,'Toquinho'],'Toquinho'],[N,'F.I.L.O.','metaphorical','Nujabes feat. Shing02'],lv('F.I.L.O.',538)],
b:'Toquinhoがギターで弾いた「Deixa」がもとです。ライブでは「Luv(sic)」が始まる直前に演奏されています。',u:[MM,ML]},
{h:'OMAが演奏だけで聴かせる曲',t:'The Final View',p:[NU,OM],v:[[O,'Love Theme from Spartacus','easternsounds','Yusef Lateef'],[N,'The Final View','metaphorical','Nujabes'],mx('The Final View','qxLv7A5zWlE')],
b:'映画『スパルタカス』の愛のテーマを、ジャズのYusef Lateefが演奏したものがもとです。三つとも歌やラップが入らないので、メロディーの受け渡しがいちばんわかりやすい曲だと思います。',u:[WB,MN]},
{t:'Feather',p:[NU,OM],v:[[O,'Love Theme from The Robe','easternsounds','Yusef Lateef'],[N,'Feather','modalsoul','Nujabes feat. Cise Starr & Akin'],mx('Feather','P66LmfIFMyg')],
b:'「The Final View」と同じアルバムの、別の曲がもとです。使われているのはピアノの音です。Nujabesの曲にはラップが入り、OMAは演奏だけで聴かせます。',u:[WB,MN]},
{t:'Aruarian Dance',p:[NU,OM],v:[[O,'The Lamp Is Low',['5bd71af9-64a9-4bd9-8211-ee8d604b5fa1','Classical Current',1969,'Laurindo Almeida'],'Laurindo Almeida'],[N,'aruarian dance',['109bed29-720c-3a93-88ae-af83a464e5ed','samurai champloo music record: departure',2004,'Nujabes / Fat Jon'],'Nujabes'],mx('aruarian dance','AqeQs3j1InE')],
b:'ギターの録音がもとです。アニメ『サムライチャンプルー』の音楽として発表されました。三つとも、ギターのメロディーを追いかけて聴いてみてください。',u:[['MusicBrainz（Laurindo Almeida）','https://musicbrainz.org/artist/c23280a8-abc8-4435-ab44-43762ce0c89c/relationships'],MN]},
{t:'Lady Brown',p:[NU,OM],v:[[O,'The Shade of the Mango Tree',['c113d827-f2ce-4135-b8c1-1520f9b976ae','Brazil',1981,'Luiz Bonfá / Don Burrows'],'Luiz Bonfá'],[N,'Lady Brown','metaphorical','Nujabes feat. Cise Starr'],mx('Lady Brown','YTZLPITPaRg')],
b:'映画『黒いオルフェ』の音楽で知られるギタリスト、Luiz Bonfáの曲がもとです。ラップが入る曲ですが、OMAは演奏だけで聴かせます。',u:[MM,MN]},
{t:'Horn in the Middle',p:[NU,OM],v:[[O,'Joshua','sevensteps','Miles Davis'],[N,'Horn in the Middle','metaphorical','Nujabes'],mx('Horn in the middle')],
b:'Miles Davisの演奏がもとです。OMAの4人の楽器は、鍵盤、ギター、ベース、ドラムです。トランペットの曲を、管楽器のいないバンドがどう演奏するかが聴きどころです。',u:[MM,FS,MN]},
{t:'Counting Stars',p:[NU,OM],v:[[O,'Affirmation',['4b7d7bff-014b-4328-b714-34d5acb92320','Just Wanna Rock ’n’ Roll',1975,'José Feliciano'],'José Feliciano'],[N,'Counting Stars',['538d9a87-fb36-3d06-a499-97594324fda9','Hydeout Productions: 2nd Collection',2007,'Various Artists'],'Nujabes'],mx('Counting Stars')],
b:'José Felicianoの「Affirmation」がもとになったとされています。同じ曲は、ジャズのGeorge Bensonも演奏しています。',u:[WB,MN]}]},

{id:'live-hiphop',k:'次に聴く人',c:'blackradio',n:'9組',t:'ヒップホップを生演奏するバンド',d:'レコードの音をつないで作られた曲を、人が楽器で演奏します。OMAが好きな人に聴いてほしい9組です。',
lead:'ヒップホップの曲の多くは、ほかの人の録音を使って作られています。それを楽器で演奏し直すバンドや、はじめから生演奏でヒップホップを作るバンドを集めました。前半は有名な曲をカバーした5組、後半は自分たちの曲を生演奏で作る4組です。OMAとほかの8組を並べたのは、音楽の方向が近いと考えたからです。一緒に活動しているという意味ではありません。',s:[
{h:'ヒップホップの曲を演奏し直す',al:NM,p:[OM],r:[['まずこの曲','The Final View']],yt:[['YouTubeで全曲の動画を見る',Y(MIX)]],sv:SM,
b:'マンチェスターで結成された4人組です。鍵盤のCorben Lamb、ギターのChris Larcombe、ベースのJames Harper、ドラムのSam Heeleyがいます。友人からアニメとNujabesを教わり、のちにShing02とも親しくなりました。MF DOOM、J Dilla、Kendrick Lamarなどの曲を演奏したアルバムもあります。',u:[FS,Q15,MN]},
{al:['0778c20f-62e4-4197-99d5-8be3745aef4a','Enter the 37th Chamber',2009,'El Michels Affair'],p:[['dbf0a5c5-3665-4495-b13b-99438a6a0900','El Michels Affair']],r:[['演奏している曲','Wu-Tang Clanの曲'],['まずこの曲','C.R.E.A.M.']],
b:'Wu-Tang ClanのRaekwonとライブで共演したことをきっかけに、Wu-Tang Clanの曲を演奏するようになりました。題名は、Wu-Tang Clanのアルバム『Enter the Wu-Tang (36 Chambers)』をもじったものです。古いソウルのレコードのような音がします。',u:W('El Michels Affair')},
{al:['ac27762d-ee71-47b9-a91d-edbbe4d01aee','Dilla',2017,'Abstract Orchestra'],p:[['6f45f514-a46b-4153-808b-731fccd3da74','Abstract Orchestra']],r:[['演奏している曲','J Dillaの曲']],
b:'サックス奏者のRob Mitchellが2011年に作った、イギリスのビッグバンドです。J Dillaの曲を、管楽器がたくさんいる編成で演奏しています。MadlibとMF DOOMの『Madvillainy』をもとにしたアルバムもあります。',u:W('Abstract Orchestra')},
{al:['dc903eba-8525-41ee-8714-9b6faa2bded0','Timeless: Suite for Ma Dukes',2010,'Miguel Atwood-Ferguson'],p:[['7a313730-0a45-46ae-9ac1-ee8ff700dd7c','Miguel Atwood-Ferguson']],r:[['演奏している曲','J Dillaの曲'],['録音','2009年2月、ロサンゼルスのコンサート']],
b:'J Dillaの曲を、オーケストラで演奏したコンサートの録音です。「Ma Dukes」は、J Dillaの母、Maureen Yanceyの愛称です。会場には本人も来ていました。',u:[W('Miguel Atwood-Ferguson'),['LA Weekly（英語）','https://blogs.laweekly.com/westcoastsound/j-dillas-legacy-honored-at-luc/']]},
{al:['463203e7-5d4d-475d-b86f-e4db8188561a','BBNG2',2012,'BADBADNOTGOOD'],p:[['754294d5-d7d2-4ea2-8184-1dcaaf55a56f','BADBADNOTGOOD']],r:[['演奏している曲','Kanye West、Earl Sweatshirtなど'],['録音','10時間で全曲']],
b:'カナダのバンドの2枚目です。自分たちの曲に、ヒップホップやロックのカバーを混ぜています。ここで紹介する中では、特に音が激しいアルバムです。「このアルバムの制作に、21歳を超えた人は関わっていない」と書き添えて発表しました。',u:W('BBNG2')},
{h:'はじめから生演奏で作る',al:['8db4c09a-eeaf-3887-96fa-144ac1723651','Do You Want More?!!!??!',1995,'The Roots'],p:[['80b3cf5e-18fe-4c59-98c7-e5bb87210710','The Roots']],
b:'ラッパーのBlack ThoughtとドラムのQuestloveが、1987年にフィラデルフィアで始めたバンドです。ヒップホップを生の楽器で演奏するバンドとして、まず名前が挙がります。この2枚目のアルバムは、ジャズとラップを合わせた名盤とされています。',u:[W('The Roots'),W('Do You Want More?!!!??!')]},
{al:'blackradio',p:[['0ec3c9dc-45e7-4bc1-9813-a866acaae772','Robert Glasper Experiment']],
b:'ジャズピアニストのRobert Glasperが率いるバンドです。曲ごとに歌手やラッパーを迎えています。ジャズの側からヒップホップに近づいた音楽として聴いてみてください。',u:W('Black Radio (album)')},
{al:['7bce4c0f-8925-4a7c-b620-86c7e781ff9f','#KingButch',2020,'Butcher Brown'],p:[['c0937ba4-6869-456b-afd0-10335ae50245','Butcher Brown']],
b:'アメリカのリッチモンドで2009年に結成された5人組です。ジャズ、ヒップホップ、ソウル、ファンクを混ぜた音楽です。影響を受けた相手として、The RootsとRobert Glasper Experimentの名前も挙げています。',u:W('Butcher Brown')},
{al:['3ea1d56e-eda3-4311-a4e2-5cfbc503ae92','Ovall',2019,'Ovall'],p:[['ed917690-6ce8-4224-a154-f55878a5b600','Ovall']],
b:'日本の3人組です。ベースのShingo Suzuki、ドラムのmabanua、ギターの関口シンゴは、それぞれプロデューサーとしても活動しています。サンプリングと生演奏を、境目がわからないように合わせるのが特徴です。',u:['Wikipedia「Ovall」','https://ja.wikipedia.org/wiki/Ovall']}]});

/* 「Luv(sic)」の特集に、OMAとShing02のライブを足す。順番は features2.js の Part 1〜6 と同じ */
const L6=window.FEAT.find(f=>f.id==='luvsic');[763,1031,1423,1783,2190,2655].forEach((s,i)=>L6.s[i].yt=[[`ライブのPart ${i+1}を見る`,Y(FULL,s)]]);
Object.assign(L6,{d:'2001年に始まり、Nujabesが亡くなったあとに完成した、Shing02との連作です。OMAとの生演奏も、部ごとに見られます。'});
L6.lead+='はじめに、全6部を生演奏で通したライブを紹介します。そのあと部ごとに、バンドのOMAとShing02が東京のLIQUIDROOMで演奏したライブの、同じ曲から見られるボタンも付けました。';
L6.s.unshift({n0:1,h:'まず、生演奏で全6部を通して',al:LV,p:[OM,S2],r:[['一緒に演奏した人','SPIN MASTER A-1、Uyama Hiroto']],yt:[['LIQUIDROOMのライブを見る',Y(FULL,763)],['OMAの「Luv(sic) Hexalogy」の動画を見る',Y('FGOEMvymSIE')]],sv:SL,
b:'OMAとShing02が、「Luv(sic)」の全6部をサンプリングなしの生演奏で通したライブです。Part 6は、Nujabesの作品に何度も参加したUyama Hirotoの版で演奏しています。1本目の動画は、Part 1が始まるところから開きます。アルバムには、ほかの曲も入っています。',u:[ML,['Wild Groove（2025年の台北公演の案内）','https://wildgroove.kktix.cc/events/07615383']]});
/* l：合わせて見る特集 */
const LK={luvsic:['nujabes-live','live-hiphop'],'nujabes-live':['luvsic','nujabes-samples','live-hiphop'],'live-hiphop':['luvsic','nujabes-live'],'nujabes-samples':['nujabes-live','luvsic'],'after-nujabes':['live-hiphop','nujabes-live']};
for(const f of window.FEAT)if(LK[f.id])f.l=LK[f.id];}
