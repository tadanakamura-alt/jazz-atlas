{
const C=window.CONTENT,F=window.FACTS.records,S=window.FACTS.summary,$=s=>document.querySelector(s),app=$('#app');
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const R={};for(const id in C.records)if(F[id]?.t)R[id]={id,...C.records[id],...F[id]};
const ids=Object.keys(R),byYear=ids.slice().sort((a,b)=>R[b].y-R[a].y||(a<b?-1:1));
/* ---- つながり。人=自動計算、それ以外=content.js ---- */
const pl={};for(const id of ids)for(const p of R[id].people)(pl[p.n]??=[]).push(id);
const LABEL={人:'共通の参加者',標本:'サンプリング',曲:'曲のつながり',証言:'発言・記録',場:'時代・場所',耳:'推測'};
const edges=[];
{const m={};for(const n in pl){const v=pl[n];for(let i=0;i<v.length;i++)for(let j=i+1;j<v.length;j++)(m[v[i]+'|'+v[j]]??=[]).push(n)}
 for(const k in m){const [a,b]=k.split('|');edges.push({a,b,k:'人',who:m[k]})}
 for(const [a,b,k,x,src] of C.links)if(R[a]&&R[b])edges.push({a,b,k,x,src:src||[]})}
const nb=id=>edges.filter(e=>e.a===id||e.b===id).map(e=>({...e,to:e.a===id?e.b:e.a}));
const both=(a,b)=>nb(a).filter(e=>e.to===b).sort((x,y)=>(x.k==='耳')-(y.k==='耳')||(x.k==='人')-(y.k==='人'));
const txt=e=>e.k==='人'?`${e.who.slice(0,3).join('、')}${e.who.length>3?` ほか${e.who.length-3}人`:''}が、両方のアルバムに参加しています。`:e.x;
/* ---- 人。中身は開いたときに LIVE（MusicBrainz）から取る。ここに持つのは番号だけ ---- */
const L=window.LIVE,IDS=window.FACTS.ids,JA=window.FACTS.ja,pid=n=>IDS[n]||null,recOf={},nameOf=Object.fromEntries(Object.entries(IDS).map(([n,i])=>[i,n]));
for(const id of ids){recOf[R[id].mb]=id;for(const [i,n] of R[id].c||[])nameOf[i]??=n}
const who=(n,i)=>(i&&(seenN[i]??=n),i)&&!L.VA.has(i)?`<a href="#p-${i}">${E(nameOf[i]||n)}</a>`:E(n),seenN={},nm=(i,n)=>nameOf[i]||n||seenN[i]||'';
const been=i=>st.vis.includes(i);
/* ---- 保存（この端末のみ） ---- */
const KEY='jazz-atlas-1',FAV=['Nujabes','Shing02','Bill Evans','Alfa Mist','Robert Glasper','Keith Jarrett','Ashley Henry','Uyama Hiroto'],blank=()=>({path:[],r:{},trail:[],vis:[],va:{},nm:{},al:{},qa:{},why:{},skip:[],bk:{},fav:FAV.map(n=>[pid(n),n])});let st=blank();
/* 自分で開いた盤は R に加え、断面にも載せる */
const reg=a=>{R[a.i]??={id:a.i,t:a.t,by:a.by,y:a.y,mb:a.i,people:[],ja:'',live:1}};
try{const v=JSON.parse(localStorage.getItem(KEY));if(v&&Array.isArray(v.path)){st={...st,...v};for(const i in st.al)reg({...st.al[i],i});st.path=st.path.filter(i=>R[i]);st.trail=st.trail.filter(k=>st.nm[k])}}catch{}
const step=(k,n)=>{st.nm[k]=n;const i=st.trail.indexOf(k);if(i>=0)st.trail.length=i;st.trail.push(k);st.trail=st.trail.slice(-30);for(const x in st.nm)if(!st.trail.includes(x))delete st.nm[x];save()};
const nameK=k=>k[0]==='p'?st.nm[k]:'『'+st.nm[k]+'』';
/* たどってきたアーティストを順に並べ、最後に今のページを置く。メニューのページを開くと空に戻る（go） */
const trail=()=>{const now=location.hash.slice(1),at=st.trail.lastIndexOf(now),l=(at<0?st.trail:st.trail.slice(0,at)).filter(k=>k!==now&&k[0]==='p');return l.length?`<nav class="trail" aria-label="たどってきたアーティスト">${l.map(k=>`<a href="#${k}">${E(nameK(k))}</a><i>→</i>`).join('')}<b aria-current="page">${at<0?'このページ':E(nameK(now))}</b></nav>`:''};
const trailEnd=()=>{const t=$('.trail');if(t)t.scrollLeft=t.scrollWidth};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch{}$('#n').textContent=new Set(st.path).size+st.vis.length||''};
/* ---- 部品 ---- */
const col=r=>`--f:${r.col?.bg||'#d9d4c7'};--fi:${r.col?.ink||'#14130f'}`;
const src=(r,s)=>`https://coverartarchive.org/release-group/${r.mb}/front-${s}`;
const cov=(r,s=250,eager)=>`<div class="cov" style="${col(r)}"><span>${E(r.by)}<br>${E(r.t)}</span>${src(r,s)?`<img src="${src(r,s)}" alt="${E(r.by)}『${E(r.t)}』のジャケット" ${eager?'':'loading="lazy"'} onerror="this.remove()">`:''}</div>`;
const tag=k=>`<span class="tag ${k==='耳'?'ear':'fact'}">${LABEL[k]}</span>`;
/* Qobuz。アプリが受け取るのは open.qobuz.com だけ（www は対象外）。Androidではアプリを名指しし、無ければ今までのWebページへ戻す */
/* 折りたたみを開くと「PC版サイト」のLinuxと名乗ることがあるため、タッチの有無でも見分ける */
const DROID=/Android/i.test(navigator.userAgent)||(/Linux/.test(navigator.userAgent)&&navigator.maxTouchPoints>1),qurl=(...x)=>encodeURIComponent(x.join(' ').replace(/[/&]/g,' ').replace(/\s+/g,' ').trim());
const qlink=(path,web)=>DROID?`href="${E(`intent://open.qobuz.com/${path}#Intent;scheme=https;package=com.qobuz.music;S.browser_fallback_url=${encodeURIComponent(web)};end`)}"`:`href="${E(web)}" target="_blank" rel="noopener"`;
const qAlbum=u=>{const id=u.split(/[?#]/)[0].replace(/\/$/,'').split('/').pop();return qlink('album/'+id,/^https:\/\/www\./.test(u)?u:'https://www.qobuz.com/jp-ja/album/-/'+id)};
/* アプリは検索語つきのリンクを受け取らず「見つける」を開く。空の検索画面は開けるので、語は押した瞬間にコピーして渡す */
const qword=(...x)=>x.join(' ').replace(/\s+/g,' ').trim();
const qFind=(...x)=>qlink('search','https://www.qobuz.com/jp-ja/search/albums/'+qurl(...x))+(DROID?` data-copy="${E(qword(...x))}"`:'');
const qhint=(...x)=>DROID?`「${E(qword(...x))}」をコピーして、Qobuzの検索画面を開きます。前に検索した言葉が残っていたら、消してから貼り付けてください。`:'Qobuzの検索結果を開きます。';
/* 人は番号がわかればアプリのアーティストページへ直行。順に：自分で貼った番号、確認済みの表、MusicBrainzの登録 */
const qnum=u=>(/qobuz\.com\/(?:[^\s?#]*\/)?(?:interpreter\/[^\/\s?#]+|artist)\/(\d+)/.exec(u)||[])[1]||'';
const qalb=u=>(/qobuz\.com\/(?:[^\s?#]*\/)?album\/(?:[^\/\s?#]+\/)?([a-z0-9]+)(?=$|[\s?#\/])/.exec(u)||[])[1]||'';
const qid=(i,d)=>st.qa[i]||window.QOBUZ[i]||d?.qa||'';
const qslug=n=>n.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const qweb=n=>/^[\x00-\u024f\u2010-\u2019]+$/.test(n)&&qslug(n)?`https://www.qobuz.com/jp-ja/interpreter/${qslug(n)}/download-streaming-albums`:`https://www.qobuz.com/jp-ja/search/artists/${qurl(n)}`;
/* Webなら検索語つきで結果まで届く */
const qsee=u=>DROID?`<a class="btn alt" href="${E(u)}" target="_blank" rel="noopener">Webで結果を見る</a>`:'';
const qwho=(i,n,d)=>{const q=qid(i,d);return q?`<a class="btn" ${qlink('artist/'+q,'https://www.qobuz.com/jp-ja/interpreter/-/'+q)}>Qobuzで開く</a>`:`<a class="btn" ${qFind(n)}>Qobuzで探す</a>${qsee(qweb(n))}`};
const qpaste=(i,k)=>`<div class="qf"><button class="btn" data-qp>コピーしたリンクで登録する</button></div><p class="sub" style="margin:10px 0 4px">うまくいかないときは、ここに貼り付けてください。</p><div class="qf"><input id="qv" type="text" inputmode="url" autocomplete="off" placeholder="https://open.qobuz.com/${k}/…" aria-label="Qobuzのリンク"><button class="btn alt" data-qs="${i}" data-kind="${k}">保存する</button>${st.qa[i]?`<button class="btn alt" data-qx="${i}">登録を消す</button>`:''}</div><p class="sub" id="qm" role="status"></p>`;
/* 盤のボタン一式。自分で登録した番号を優先 */
const aq=(i,q)=>{const n=st.qa[i]||q||(window.QALBUM||{})[i]||'';return n&&!/^https/.test(n)?'https://open.qobuz.com/album/'+n:n};
/* アルバムのリンクがなくても、主役の番号がわかればその人のページへ直行できる */
const qaOf={},qby=c=>{for(const [i,n] of c||[]){const q=qid(i)||qaOf[i];if(q&&!L.VA.has(i))return`<a class="btn" ${qlink('artist/'+q,'https://www.qobuz.com/jp-ja/interpreter/-/'+q)}>Qobuzで${E(nm(i,n))}を開く</a>`}return''};
/* ほかの配信サービス。基本は検索結果を開く。x.am / x.ym はMusicBrainzに登録された直接のリンク（開いたページの分だけ） */
const olink=(web,pkg)=>DROID?`href="${E(`intent://${web.slice(8)}#Intent;scheme=https;package=${pkg};S.browser_fallback_url=${encodeURIComponent(web)};end`)}"`:`href="${E(web)}" target="_blank" rel="noopener"`;
const other=(x,...w)=>`<div class="oa"><span>ほかのアプリ</span><a ${olink(x?.am||'https://music.amazon.co.jp/search/'+qurl(...w),'com.amazon.mp3')}>Amazon Music</a><a ${olink(x?.ym||'https://music.youtube.com/search?q='+qurl(...w),'com.google.android.apps.youtube.music')}>YouTube Music</a></div>`;
const abtn=(i,by,t,q0,alt='',c,x)=>qbtn(i,by,t,q0,alt,c)+other(x,by,t);
const qbtn=(i,by,t,q0,alt='',c)=>{const q=aq(i,q0),b=q?'':qby(c);if(b)return b+`<a class="btn alt" ${qFind(by,t)}>アルバムを検索する</a>`;return`<a class="btn ${alt}" ${q?qAlbum(q):qFind(by,t)}>${q?'Qobuzで聴く':'Qobuzで探す'}</a>${q?'':qsee('https://www.qobuz.com/jp-ja/search/albums/'+qurl(by,t)).replace('btn alt','btn alt '+alt)}`};
const anote=(i,by,t,q0,c)=>`<p class="sub">${aq(i,q0)?'Qobuzのアルバムページを開きます。日本で配信されていない場合は表示されません。':qby(c)?'このアルバムのリンクは未登録なので、アーティストのページを開きます。そこからアルバムを選べます。':qhint(by,t)}</p><details class="qs"><summary>${aq(i,q0)?'Qobuzで違うアルバムが開いたとき':'Qobuzのアルバムページを登録する'}</summary><ol><li>Qobuzのアプリか「Webで結果を見る」でこのアルバムを開き、リンクをコピーします</li><li>この画面に戻って、下のボタンを押します。次から直接開けます</li></ol>${qpaste(i,'album')}</details>`;
const qset=(i,n,d)=>`${qid(i,d)?'':`<p class="sub" style="margin-top:10px">${qhint(n)}</p>`}<details class="qs"><summary>${qid(i,d)?'Qobuzで別の人が開いたとき':'Qobuzのアーティストページを登録する'}</summary><ol><li><a href="${E(qweb(n))}" target="_blank" rel="noopener">QobuzのWebページ</a>か、アプリの「シェア」から、この人のページのリンクをコピーします</li><li>この画面に戻って、下のボタンを押します。次から直接開けます</li></ol>${qpaste(i,'artist')}</details>`;
const qb=(r,alt='')=>abtn(r.id,r.by,r.t,r.q,alt);
const react=id=>`<div class="react" data-r="${id}">${[['like','また聴く'],['later','あとで聴く'],['no','好みではない']].map(([k,l])=>`<button aria-pressed="${st.r[id]===k}" data-k="${k}">${l}</button>`).join('')}</div>`;
const lead=(r,h,extra)=>`<section class="band field" style="${col(r)}"><div class="in lead">${cov(r,500,1)}<div><span class="by">${r.c?r.c.map(([i,n,j])=>who(n,i)+E(j)).join(''):E(r.by)}</span><${h}>${E(r.t)}</${h}><p class="sub">${E(r.ja)}　${r.y}年${r.label?`　${E(r.label)}`:''}</p>${extra}</div></div></section>`;
/* ---- 画面 ---- */
const wk=()=>{const d=new Date();return Math.floor((d-new Date(2026,11,21))/6048e5)};
const WEEK=['easternsounds','sunrise','lowend','officium','maxbrown','exitsigns','displaced','scenery'].filter(i=>R[i]);
/* おすすめ：お気に入り一人ずつの「近いアーティスト」を重ね、複数の人から近い人を上に。見た人、お気に入り、興味なし、誰にでも聴かれている人は除く */
const RS={};let recBusy=0,recErr=0,recNow=null;
function recList(){const own=st.fav.flatMap(([i,n])=>[n,nm(i,n)]).filter(n=>n.length>4).map(n=>n.toLowerCase()),m=new Map(),fav=new Set(st.fav.map(f=>f[0])),skip=new Set(st.skip),pop=window.POPULAR||'';
 for(const [f,fn] of st.fav){const l=RS[f]?.l;if(!l?.length)continue;const S=Math.max(...l.map(x=>x.s))||1;
  for(const x of l){if(fav.has(x.i)||skip.has(x.i)||been(x.i)||pop.includes(x.i.slice(0,8))||own.some(n=>x.n.toLowerCase().startsWith(n+' ')))continue;const e=m.get(x.i)||{i:x.i,n:x.n,g:[],by:[],s:0};const v=.6*Math.sqrt(x.s/S)+.4*Math.min(1,x.m||0);e.s+=v;e.by.push([v,nm(f,fn)]);for(const g of x.c||[])if(!e.g.includes(g))e.g.push(g);m.set(x.i,e)}}
 const l=[...m.values()];for(const e of l){e.by.sort((a,b)=>b[0]-a[0]);e.s*=1+.35*(e.by.length-1)}
 /* 同じ人から近い候補ばかり並ばないよう、出るたびに少し下げる */
 const out=[],used={};while(l.length&&out.length<18){let k=0,b=-1;l.forEach((e,i)=>{const s=e.s*.75**(used[e.by[0][1]]||0);if(s>b){b=s;k=i}});const e=l.splice(k,1)[0];used[e.by[0][1]]=(used[e.by[0][1]]||0)+1;out.push(e)}return out}
const recCard=e=>{const w=e.by.slice(0,3).map(x=>x[1]);seenN[e.i]??=e.n;return`<div class="rc"><a href="#p-${e.i}"><strong>${E(nm(e.i,e.n))}</strong><p>${E(w.join('、'))}を聴いた人が、続けてよく聴いています。${e.g.length?`共通のジャンルは${E(e.g.slice(0,3).join('、'))}です。`:''}</p></a><button data-skip="${e.i}" aria-label="${E(nm(e.i,e.n))}を今後おすすめに出さない">興味がない</button></div>`};
function recBox(){if(!recBusy||!recNow?.length)recNow=st.fav.length?recList():[];const l=recNow.filter(e=>!st.skip.includes(e.i)),n=st.fav.filter(f=>RS[f[0]]?.g).length;
 return`<div class="in"><h2>あなたへのおすすめ</h2><p class="prose" style="margin-top:12px">${st.fav.length?'お気に入りの人に近く、まだページを開いていないアーティストです。':'お気に入りのアーティストを追加すると、近いアーティストが出てきます。'}</p>${l.length?`<div class="pc">${l.slice(0,6).map(recCard).join('')}</div>${l.length>6?`<details data-k="rec"><summary>ほかの${l.length-6}人を表示</summary><div class="pc">${l.slice(6).map(recCard).join('')}</div></details>`:''}`:''}${recBusy?`<p class="load" role="status">お気に入り${st.fav.length}人のうち、${n}人分を調べました</p>`:recErr?`<p class="load stop" role="alert">${l.length?'一部のお気に入りについて、':''}近いアーティストの情報を取得できませんでした。<button data-rec>もう一度試す</button></p>`:st.fav.length&&!l.length?'<p class="prose">新しい候補は見つかりませんでした。お気に入りを増やすと、候補も増えます。</p>':''}${st.skip.length?`<p class="sub"><button class="lnk" data-unskip>「興味がない」にした${st.skip.length}人を、もう一度候補に入れる</button></p>`:''}</div>`}
const recPut=()=>{const x=$('#rec');if(!x)return;const o=x.querySelector('details')?.open;x.innerHTML=recBox();if(o&&x.querySelector('details'))x.querySelector('details').open=true};
async function recLoad(){const me=turn,alive=()=>me===turn;recBusy=1;recErr=0;recPut();for(const [f] of st.fav.slice()){if(!alive())return;if(!RS[f]?.g)try{await L.similar(f,alive,d=>{RS[f]=d})}catch(e){if(e instanceof L.Gone)return;recErr=1}if(!alive())return;recPut()}recBusy=0;recPut()}
function home(){recNow=null;recBusy=0;const r=R[WEEK[((wk()%WEEK.length)+WEEK.length)%WEEK.length]];
 return lead(r,'h1',`<p class="q" style="margin-top:28px">${E(C.records[r.id].q)}</p><div class="acts"><a class="btn" href="#r-${r.id}">このアルバムを詳しく見る</a></div><p class="sub">今週の1枚です。毎週月曜日に替わります。</p>`)
 +`<section class="band" id="rec">${recBox()}</section>`+rHome()
 +`<section class="band"><div class="in"><h2>お気に入りのアーティスト</h2>${doors()}<p style="margin-top:20px"><a class="btn" style="--fi:#14130f;--f:#fff" href="#find">アーティストを探して追加する</a></p></div></section>`+tours3()+`<section class="band"><div class="in"><h2>解説のある${ids.length}枚</h2><p class="prose" style="margin-top:12px">新しい順に並んでいます。名前を選ぶと、その人が参加したアルバムだけが目立つようになります。</p>${wallIn()}</div></section>`}
/* 特集。C.tours は盤を順に紹介する前からの形、FEAT は曲や人も紹介できる形 */
const FEAT=window.FEAT||[],alOf=x=>typeof x.al==='string'?R[x.al]:x.al&&{id:x.al[0],mb:x.al[0],t:x.al[1],y:x.al[2],by:x.al[3]};
const ALLT=[...FEAT.map(f=>({id:f.id,k:f.k,t:f.t,d:f.d,n:f.n,c:R[f.c],m:f.s.map(alOf).filter(Boolean)})),...C.tours.map(t=>({id:t.id,k:'つながりをたどる',t:t.t,d:t.d,n:t.min,c:R[t.c],m:t.s.map(([i])=>R[i])}))];
let tk='';const tile=t=>`<a class="field" style="${col(t.c)}" href="#t-${t.id}"><div><p class="tkd">${E(t.k)}　${E(t.n)}</p><h2>${E(t.t)}</h2><p style="margin-top:12px;max-width:26em">${E(t.d)}</p></div><div class="mini">${t.m.slice(0,5).map(r=>cov(r)).join('')}</div></a>`;
const tours=()=>`<section class="band"><div class="in"><h1 style="font-size:clamp(32px,5vw,60px)">特集</h1><p class="prose" style="margin-top:12px">テーマを決めて、アルバムや曲、アーティストをまとめて紹介しています。</p><p style="margin:18px 0 26px"><a class="btn" style="--fi:#14130f;--f:#fff" href="#t-mine">あなた専用の特集を開く</a></p><div class="tabs ct" role="group" aria-label="特集の種類">${['',...new Set(ALLT.map(t=>t.k))].map(k=>`<button data-tk="${E(k)}" aria-pressed="${k===tk}">${k?E(k):'すべて'}</button>`).join('')}</div></div></section><section class="tl" aria-label="特集">${ALLT.filter(t=>!tk||t.k===tk).map(tile).join('')}</section>`;
/* トップには3本だけ出し、毎週入れ替える */
const tours3=()=>{const n=ALLT.length,w=((wk()%n)+n)%n;return`<section class="tl" aria-label="特集">${[0,1,2].map(i=>tile(ALLT[(w*3+i)%n])).join('')}</section><section class="band"><div class="in"><a class="btn" style="--fi:#14130f;--f:#fff" href="#tours">特集をすべて見る（${n}本）</a> <a class="btn" style="--fi:#14130f;--f:#fff" href="#t-mine">あなた専用の特集を開く</a></div></section>`};
const moreT=id=>{const i=ALLT.findIndex(t=>t.id===id),n=ALLT.length;return`<section class="tl pair" aria-label="ほかの特集">${[1,2].map(k=>tile(ALLT[(i+k)%n])).join('')}</section>`};
/* あなた専用の特集。お気に入りの1人をテーマに、週替わりで組み立てる。通信は近いアーティストの取得だけ（ホームと共通で、一度取れば端末に残る） */
let mineF='',mineS=0;const roll=(l,n)=>l.length<=n?l:Array.from({length:n},(_,i)=>l[(((wk()*n+i)%l.length)+l.length)%l.length]);
const mineId=()=>st.fav.some(f=>f[0]===mineF)?mineF:st.fav.length?st.fav[((wk()%st.fav.length)+st.fav.length)%st.fav.length][0]:'';
const mineFirst=i=>(window.FIRST||{})[i]?.map(([k,why])=>typeof k==='string'?{i:R[k].mb,r:k,t:R[k].t,y:R[k].y,by:R[k].by,q:R[k].q,why}:{...k,why})||[];
function mine(){const f=mineId();if(!f)return`<section class="band"><div class="in"><h1>あなた専用の特集</h1><p class="prose" style="margin-top:12px">お気に入りのアーティストを追加すると、その人をテーマにした特集ができます。</p><p style="margin-top:20px"><a class="btn" style="--fi:#14130f;--f:#fff" href="#find">アーティストを探して追加する</a></p></div></section>`;
 const n=nm(f,st.fav.find(x=>x[0]===f)[1]),N=E(n),fa=mineFirst(f),got=new Set(fa.map(a=>a.r)),seen=new Set([f]),
 ln=roll([...(window.PAIR||[]).map(p=>[p[0],p[1],'',p[2],p[3],p[4]]),...(window.KIN||[]).map(k=>[k[0],k[1],k[2],k[4],k[5],k[6]])].filter(p=>p[0]===f||p[1]===f).map(p=>{const o=p[0]===f?p[1]:p[0];return{i:o,n:nm(o,o===p[1]?p[2]:''),x:p[3],u:[p[4],p[5]]}}).filter(e=>e.n&&!seen.has(e.i)&&seen.add(e.i)),3),
 al=roll(ids.filter(i=>!got.has(i)&&(R[i].people.some(p=>pid(p.n)===f)||(R[i].c||[]).some(c=>c[0]===f))),4),
 fav=new Set(st.fav.map(x=>x[0])),top=Math.max(1,...(RS[f]?.l||[]).map(x=>x.s)),sc=x=>.6*Math.sqrt(x.s/top)+.4*Math.min(1,x.m||0),own=st.fav.flatMap(([i,m])=>[m,nm(i,m)]).filter(Boolean).map(m=>m.toLowerCase()+' '),sm=(RS[f]?.l||[]).filter(x=>!fav.has(x.i)&&!seen.has(x.i)&&!st.skip.includes(x.i)&&!(window.POPULAR||'').includes(x.i.slice(0,8))&&!own.some(m=>x.n.toLowerCase().startsWith(m))).sort((a,b)=>been(a.i)-been(b.i)||sc(b)-sc(a)).slice(0,4);
 const alb=a=>`<article class="lkc"><a href="#r-${a.r||a.i}" tabindex="-1" aria-hidden="true">${cov({mb:a.i,by:a.by,t:a.t})}</a><div><h3><a href="#r-${a.r||a.i}">${E(a.t)}</a></h3><p class="sub">${a.y}年</p><p>${E(a.why)}</p><div class="acts">${abtn(a.r||a.i,a.by,a.t,a.q||'','alt',[[f,n,'']])}</div></div></article>`;
 const sec=(h,s,b)=>`<section class="band"><div class="in"><h2>${h}</h2>${s?`<p class="sub" style="margin-top:6px">${s}</p>`:''}${b}</div></section>`;
 return`<section class="band field hero-t" style="${col(R[al[0]||fa[0]?.r]||{})}"><div class="in" style="width:100%"><p class="tkd">あなた専用</p><h1>${mineF===f?'テーマは':'今週のテーマは'}${N}</h1><p>お気に入りのアーティストの中から1人を選び、最初に聴くアルバムと、つながりのある人、近いアーティストをまとめました。テーマは毎週変わります。</p></div></section>`
 +(st.fav.length>1?sec('テーマを変える','',`<div class="tabs ct" role="group" aria-label="テーマにするアーティスト">${st.fav.map(([i,m])=>`<button data-mine="${i}" aria-pressed="${i===f}">${E(nm(i,m))}</button>`).join('')}</div>`):'')
 +sec(`まず${N}を聴く`,fa.length?'AIを使って選んだおすすめです。':'',fa.length?`<div class="lkl">${fa.map(alb).join('')}</div>`:`<p style="margin-top:12px"><a class="btn" style="--fi:#14130f;--f:#fff" href="#p-${f}">${N}のページで、最初に聴く1枚を見る</a></p>`)
 +(ln.length?sec(`${N}とつながりのある人`,'資料で確認できたつながりです。',ln.map(e=>`<article class="mi"><h3>${who(e.n,e.i)}</h3><p>${E(e.x)}</p><p class="sub">典拠：<a href="${E(e.u[1])}" target="_blank" rel="noopener">${E(e.u[0])}</a></p></article>`).join('')):'')
 +sec(`${N}に近いアーティスト`,sm.length?`${N}を聴いた人が、続けてよく聴いているアーティストです（ListenBrainzの記録）。`:'',sm.length?`<div class="pc">${sm.map(x=>{const a=mineFirst(x.i)[0];return pcard(x.i,x.n,a?`最初に聴くなら『${a.t}』`:been(x.i)?'見たことがあります':(x.c||[]).slice(0,3).join('、'))}).join('')}</div>`:mineS===1?'<p class="load" role="status">近いアーティストを調べています</p>':mineS===2?'<p class="load stop" role="alert">近いアーティストの情報を取得できませんでした。<button data-mine-again>もう一度試す</button></p>':'<p class="prose" style="margin-top:10px">近いアーティストの記録が見つかりませんでした。</p>')
 +(al.length?sec(`${N}が参加したアルバム`,'解説を読めるものを選びました。',`<div class="row" style="margin-top:18px">${al.map(i=>`<a href="#r-${i}">${cov(R[i])}<span class="cap">${E(R[i].t)}<br>${R[i].y}</span></a>`).join('')}</div>`):'')}
const minePut=()=>{const y=scrollY;app.innerHTML=mine()+FOOT;scrollTo(0,y)};
async function mineLoad(){const f=mineId(),me=turn,ok=()=>me===turn&&mineId()===f;if(!f)return;if(RS[f]?.l&&RS[f].g){mineS=0;return}mineS=1;minePut();try{await L.similar(f,ok,d=>{RS[f]=d;if(ok())minePut()});if(ok())mineS=0}catch(e){if(e instanceof L.Gone||!ok())return;mineS=2}if(ok())minePut()}
function feat(f){const c=R[f.c];let o=0;
 return`<section class="band field hero-t" style="${col(c)}"><div class="in" style="width:100%"><p class="tkd">${E(f.k)}　${E(f.n)}</p><h1>${E(f.t)}</h1><p>${E(f.lead)}</p></div></section><section class="band"><div class="in"><p class="sub">${f.ai?'アルバムの選び方と紹介文は、AIを使って書いた解釈です。':'聴きどころは、AIを使って書いた解釈です。それ以外の事実は、それぞれの典拠で確認しています。'}</p>${f.s.map(x=>{const a=alOf(x),h=a&&(recOf[a.mb]||a.id),ps=x.p||[];
 return`${x.h?`<h2 class="fh">${E(x.h)}</h2>`:''}<article class="fi">${a?`<a href="#r-${h}" tabindex="-1" aria-hidden="true">${cov(a)}</a>`:'<div class="cov nocv"></div>'}<div><p class="fn">${++o}</p><p class="fp">${ps.map(([i,n])=>who(n,i)).join('　×　')}</p>${a?`<h3><a href="#r-${h}">${E(a.t)}</a></h3><p class="sub">${ps.length===1&&nm(...ps[0])===a.by?'':E(a.by)+'　'}${a.y}年</p>`:''}${x.r?`<dl>${x.r.map(([k,v])=>`<div><dt>${E(k)}</dt><dd>${E(v)}</dd></div>`).join('')}</dl>`:''}<p>${E(x.b)}</p>${a?`<div class="acts">${abtn(h,a.by,a.t,a.q||'','alt',(p=>[[p[0],p[1],'']])(ps.find(([,n])=>a.by.includes(n))||ps.at(-1)))}</div>`:''}${x.u?`<p class="sub">典拠：${(Array.isArray(x.u[0])?x.u:[x.u]).map(u=>`<a href="${E(u[1])}" target="_blank" rel="noopener">${E(u[0])}</a>`).join('、')}</p>`:''}</div></article>`}).join('')}</div></section><section class="band" style="padding-bottom:20px"><div class="in"><h2>ほかの特集</h2></div></section>${moreT(f.id)}`}
/* 読み物。豆知識（TRIVIA）と本棚（BOOKS）は read.js に持つので、通信はしない */
const TV=window.TRIVIA||[],BS=window.BOOKS||[],DK='style="--fi:#14130f;--f:#fff"',mod=(a,n)=>((a%n)+n)%n;let tvk='',tvn=-1,bkk='';
const srcs=u=>`<p class="sub">典拠：${u.map(([n,h])=>`<a href="${E(h)}" target="_blank" rel="noopener">${E(n)}</a>`).join('、')}</p>`,whos=p=>p.length?`<p class="tvp">${p.map(([i,n])=>who(n,i)).join('　')}</p>`:'';
const today=()=>{const d=new Date();return mod(Math.floor((d-d.getTimezoneOffset()*6e4)/864e5)*37,TV.length)};
const tvBody=t=>`<p>${E(t.x)}</p>${whos(t.p)}${srcs(t.u)}`,tvRow=t=>`<details class="tv"><summary>${E(t.t)}</summary>${tvBody(t)}</details>`;
const tvBox=()=>{const t=TV[tvn<0?today():tvn];return t?`<div class="epi" id="tvb"><h3><small>${tvn<0?'今日の豆知識':E(t.k)}</small>${E(t.t)}</h3>${tvBody(t)}<div class="acts" style="margin-top:14px"><button class="btn" ${DK} data-tv>別の話を読む</button></div></div>`:''};
const bState=b=>`<div class="bst" role="group" aria-label="${E(b.t)}の印">${[['want','読みたい'],['done','読んだ']].map(([k,l])=>`<button data-bm="${k}" data-b="${b.id}" aria-pressed="${st.bk[b.id]===k}">${l}</button>`).join('')}</div>`;
const bCov=b=>{const c=(window.COVERS||{})[b.id],t=`<b>${E(b.t.split(/　| 特集/)[0])}</b>`,n=mod(BK_.indexOf(b.k),8);if(!c)return`<div class="bcv" data-c="${n}" aria-hidden="true">${t}</div>`;
 return`<div><a class="bcv has" data-c="${n}" style="aspect-ratio:128/${c[1]}" href="https://books.google.com/books?id=${c[0]}" target="_blank" rel="noopener" aria-label="${E(b.t)}をGoogleブックスで見る">${t}<img src="https://books.google.com/books/content?id=${c[0]}&amp;printsec=frontcover&amp;img=1&amp;zoom=1" alt="" loading="lazy" decoding="async" onerror="this.remove()"></a>${c[2]?`<p class="bcn">画像は${E(c[2])}</p>`:''}</div>`};
const bCard=b=>{const q=encodeURIComponent(b.s||(b.t.split('　')[0]+' '+b.a.split(/[、・]/)[0]));return`<article class="bkc" id="b-${b.id}">${bCov(b)}<div><p class="tkd">${E(b.k)}</p><h3>${E(b.t)}</h3><p class="sub">${E(b.a)}<br>${E(b.e)}</p><p>${E(b.x)}</p>${whos(b.p)}${bState(b)}<p class="bln">${b.k==='雑誌の特集'?'':`<a href="https://calil.jp/search?q=${q}" target="_blank" rel="noopener">図書館で探す</a>`}<a href="https://www.amazon.co.jp/s?k=${q}&amp;i=stripbooks" target="_blank" rel="noopener">Amazonで探す</a><a href="https://www.kosho.or.jp/search/${q}" target="_blank" rel="noopener">古本を探す</a>${(window.COVERS||{})[b.id]?`<a href="https://books.google.com/books?id=${COVERS[b.id][0]}" target="_blank" rel="noopener">Googleブックスで見る</a>`:''}</p>${srcs(b.u)}</div></article>`};
const BK_=[...new Set(BS.map(b=>b.k))],bWeek=()=>BS[mod(wk()*29,BS.length)];
const rTabs=k=>`<h1 style="font-size:clamp(32px,5vw,60px)">読み物</h1><nav class="tabs ct rt" aria-label="読み物の種類"><a href="#read"${k?'':' aria-current="page"'}>豆知識（${TV.length}話）</a><a href="#books"${k?' aria-current="page"':''}>本棚（${BS.length}冊）</a></nav>`;
const chip=(a,l,cur)=>`<div class="tabs ct sm" role="group" aria-label="種類">${l.map(([k,t])=>`<button data-${a}="${E(k)}" aria-pressed="${k===cur}">${E(t)}</button>`).join('')}</div>`;
const read=()=>`<section class="band"><div class="in">${rTabs(0)}${tvBox()}<h2>豆知識の一覧</h2><p class="sub" style="margin-top:6px">題名を押すと、続きを読めます。</p>${chip('tvk',[['','すべて'],...[...new Set(TV.map(t=>t.k))].map(k=>[k,k])],tvk)}<div class="tvl">${TV.filter(t=>!tvk||t.k===tvk).map(tvRow).join('')}</div></div></section>`;
const books=()=>{const l=BS.filter(b=>!bkk||(bkk==='want'||bkk==='done'?st.bk[b.id]===bkk:b.k===bkk)),n=k=>BS.filter(b=>st.bk[b.id]===k).length;return`<section class="band"><div class="in">${rTabs(1)}<p class="prose" style="margin-top:18px">ジャズの解説書だけでなく、小説や漫画、雑誌の特集も集めました。選び方と紹介文は、典拠を参考にAIを使って書いたものです。古い本や雑誌には、書店で手に入らないものもあります。</p><p class="pwg">表紙の画像はGoogleブックスのものです。<img src="https://books.google.com/googlebooks/images/poweredby.png" alt="Powered by Google" loading="lazy" onerror="this.replaceWith(this.alt)"></p>${chip('bkk',[['','すべて'],...BK_.map(k=>[k,k]),['want',`読みたい（${n('want')}）`],['done',`読んだ（${n('done')}）`]],bkk)}<div class="bkl">${l.map(bCard).join('')||'<p class="prose">まだ印を付けた本はありません。気になる本の「読みたい」を押すと、ここに並びます。</p>'}</div></div></section>`};
const rHome=()=>{const b=bWeek();return TV.length&&b?`<section class="band lk"><div class="in"><h2>読み物</h2><div class="two even" style="margin-top:6px"><div>${tvBox()}</div><div class="epi"><h3><small>今週の1冊</small>${E(b.t)}</h3><p class="sub">${E(b.a)}　${E(b.e)}</p><p>${E(b.x)}</p><div class="acts" style="margin-top:14px"><a class="btn" ${DK} href="#books-${b.id}">この本を詳しく見る</a></div></div></div><p style="margin-top:12px"><a class="btn alt" href="#read">豆知識をもっと読む</a> <a class="btn alt" href="#books">本棚を見る</a></p></div></section>`:''};
const rPerson=(id,N)=>{const t=TV.filter(x=>x.p.some(p=>p[0]===id)),b=BS.filter(x=>x.p.some(p=>p[0]===id));return t.length||b.length?`<section class="band pt"><div class="in">${t.length?`<h2>${N}の豆知識</h2><div class="tvl">${t.map(tvRow).join('')}</div>`:''}${b.length?`<h2${t.length?' style="margin-top:36px"':''}>${N}が出てくる本</h2><ul class="bks">${b.map(x=>`<li><a href="#books-${x.id}">${E(x.t)}</a><small>${E(x.a)}</small></li>`).join('')}</ul>`:''}</div></section>`:''};
const names=()=>Object.entries(pl).filter(([,v])=>v.length>2).sort((a,b)=>b[1].length-a[1].length).slice(0,14).map(x=>x[0]);
function wallIn(){const dec={};byYear.forEach(i=>(dec[Math.floor(R[i].y/10)*10]??=[]).push(i));
 return`<div class="chips" id="chips">${names().map(n=>`<button aria-pressed="false" data-n="${E(n)}">${E(n)}</button>`).join('')}</div><p class="say" id="say" aria-live="polite"></p>${Object.keys(dec).sort((a,b)=>b-a).map(d=>`<div class="str"><b>${d}</b><div class="row">${dec[d].map(i=>`<a href="#r-${i}" data-id="${i}">${cov(R[i])}<span class="cap">${E(R[i].t)}<br>${R[i].y}</span></a>`).join('')}</div></div>`).join('')}`}
const wall=()=>`<section class="band"><div class="in"><h1 style="font-size:clamp(32px,5vw,60px)">年代順</h1><p class="prose" style="margin-top:12px">新しい順に並んでいます。名前を選ぶと、その人が参加したアルバムだけが目立つようになります。</p>${wallIn()}</div></section>`;
function rec(id){const r=R[id],m={};for(const e of nb(id))(m[e.to]??=[]).push(e);
 const D=Object.entries(m).map(([to,es])=>{es.sort((x,y)=>(x.k==='耳')-(y.k==='耳')||(x.k==='人')-(y.k==='人'));return{to,es,y:R[to].y}}).sort((a,b)=>b.y-a.y||(a.es[0].k==='耳')-(b.es[0].k==='耳'));
 const door=d=>`<a class="door" href="#r-${d.to}">${cov(R[d.to])}<div>${tag(d.es[0].k)}<span class="yr">${d.y}</span><span class="t">${E(R[d.to].t)}</span><span class="sub">${E(R[d.to].by)}</span>${d.es.slice(0,2).map(e=>`<p>${E(txt(e))}</p>`).join('')}</div></a>`;
 const up=D.filter(d=>d.y>r.y),eq=D.filter(d=>d.y===r.y),dn=D.filter(d=>d.y<r.y);
 const srcs=[...(r.src||[]),['MusicBrainz',`https://musicbrainz.org/release-group/${r.mb}`],...(r.wp?[['Wikipedia: '+r.wp.t,r.wp.u]]:[]),...nb(id).flatMap(e=>(e.src||[]).map(u=>[new URL(u).hostname.replace('www.','')+'（関連）',u]))].filter((s,i,a)=>a.findIndex(x=>x[1]===s[1])===i);
 return trail()+lead(r,'h1',`<p class="q" style="margin-top:28px">${E(C.records[id].q)}</p><div class="acts">${qb(r)}<button class="btn alt" id="open" aria-expanded="false" aria-controls="ans">答えを見る</button></div>${anote(id,r.by,r.t,r.q)}<p class="ans" id="ans" hidden>${E(C.records[id].a)}</p>`)
 +`<section class="band"><div class="in two"><div><p class="note">${E(r.note)}</p><div class="ear"><h2 style="font-size:22px;margin-bottom:6px">聴きどころ</h2><p class="sub" style="margin-bottom:12px">AIを使って書いた解釈です。感じ方は人それぞれなので、目安としてお読みください。</p><ul>${r.ear.map(([t,h])=>`<li><b>${E(t)}</b>${E(h)}</li>`).join('')}</ul></div><div style="margin-top:28px">${react(id)}</div></div>
 <div><h2 style="font-size:22px;margin-bottom:6px">参加ミュージシャン</h2><p class="sub" style="margin-bottom:12px">名前を押すと、その人の作品や共演者を見られます。</p><ul class="ppl">${r.people.map(p=>{const i=pid(p.n),n=(pl[p.n]||[]).length-1;return`<li>${i?`<a class="pn" href="#p-${i}">${E(p.n)}</a>`:`<span class="nm">${E(p.n)}</span>`}<i>${n?`ほか${n}枚`:''}</i><small>${E(p.role)}${p.m&&p.w?'':p.m||p.w?'　（資料1件で確認）':'　（下の資料で確認）'}</small></li>`}).join('')}</ul><p class="srcs"><strong>参考資料</strong><br>${srcs.map(([n,u])=>`<a href="${E(u)}" target="_blank" rel="noopener">${E(n)}</a>`).join('')}</p></div></div></section>
 <div id="wk"></div>
 <section class="band"><div class="in"><h2>つながりのあるアルバム</h2><p class="prose" style="margin-top:10px">新しい順に並んでいます。黒いラベルは資料で確認できたつながり、点線の「推測」は、資料では確認できていないものです。</p><div class="dig">${up.length?`<div class="layer"><h3>これより新しいアルバム（${up.length}枚）</h3><div class="doors">${up.map(door).join('')}</div></div>`:''}<div class="layer now">${r.y}　このアルバム：${E(r.t)}</div>${eq.length?`<div class="layer"><h3>同じ年のアルバム</h3><div class="doors">${eq.map(door).join('')}</div></div>`:''}${dn.length?`<div class="layer"><h3>これより古いアルバム（${dn.length}枚）</h3><div class="doors">${dn.map(door).join('')}</div></div>`:''}</div></div></section>`}
const alb=g=>`<li><b>${g.y||'―'}</b><div><a class="t" href="#r-${recOf[g.i]||g.i}">${E(g.t)}</a>${g.k?`<em>${g.k}</em>`:''}${recOf[g.i]?'<em class="has">解説あり</em>':''}<span class="cr">${g.c.map(([i,n,j])=>who(n,i)+E(j)).join('')}</span></div></li>`;
const list=(l,n=8)=>`<ul class="alb">${l.slice(0,n).map(alb).join('')}</ul>${l.length>n?`<details><summary>残り${l.length-n}作を表示</summary><ul class="alb">${l.slice(n).map(alb).join('')}</ul></details>`:''}`;
const pcard=(i,n,t,v)=>(seenN[i]??=n,`<a href="#p-${i}"><strong>${E(nm(i,n))}</strong>${v?'<em class="vd">見たことがあります</em>':''}<p>${E(t)}</p></a>`);
const star=(i,n)=>{const on=st.fav.some(f=>f[0]===i);return`<button class="btn alt" data-fav="${i}" data-name="${E(n)}" aria-pressed="${on}">${on?'お気に入りから外す':'お気に入りに追加'}</button>`};
const RT={'member of band1':(a,b)=>`${a}が所属するグループです。`,'member of band0':(a,b)=>`${a}のメンバーです。`,'collaboration1':(a,b)=>`${a}が${b}に参加しています。`,'collaboration0':(a,b)=>`${b}が${a}に参加しています。`,'teacher1':(a,b)=>`${a}の教え子です。`,'teacher0':(a,b)=>`${a}の先生です。`,'instrumental supporting musician1':(a,b)=>`${a}がサポートで演奏しています。`,'instrumental supporting musician0':(a,b)=>`${a}のサポートで演奏しています。`,'vocal supporting musician1':(a,b)=>`${a}がサポートで歌っています。`,'vocal supporting musician0':(a,b)=>`${a}のサポートで歌っています。`};
/* 次に掘る人：連名・参加・所属・解説つきの盤での同席を集める。訪ねた人も順番は変えず、印をつける */
function near(d){const m={},me=nm(d.id,d.n),at=(i,n)=>i===d.id||L.VA.has(i)?null:m[i]??={i,n,w:[],on:[],rel:'',room:[],s:0};
 for(const g of d.own)for(const [i,n] of g.c)at(i,n)?.w.push(g);for(const g of d.feat)for(const [i,n] of g.c)at(i,n)?.on.push(g);
 for(const [t,f,i,n] of d.rel){const x=RT[t+f];if(x){const e=at(i,n);if(e)e.rel=x(me,nm(i,n))}}
 for(const id of ids)if(R[id].people.some(p=>pid(p.n)===d.id))for(const p of R[id].people)if(pid(p.n))at(pid(p.n),p.n)?.room.push(id);
 const Y=g=>`『${g.t}』${g.y?`（${g.y}年）`:''}`;
 return Object.values(m).map(e=>{const t=[];if(e.rel)t.push(e.rel);if(e.w.length)t.push(`${Y(e.w[0])}${e.w.length>1?`など${e.w.length}作`:''}を一緒に発表しています。`);if(e.on.length&&t.length<2)t.push(`この人の${Y(e.on[0])}${e.on.length>1?`など${e.on.length}作`:''}に、${me}が参加しています。`);if(e.room.length&&t.length<2&&!t.join('').includes(R[e.room[0]].t))t.push(`『${R[e.room[0]].t}』に二人とも参加しています。`);
  return{...e,t:t.join(''),s:Math.min(5,e.w.length*1.5+e.on.length)+(e.rel?2:0)+Math.min(3,e.room.length*1.5)}}).sort((a,b)=>b.s-a.s)}
let note='';const load=`<p class="load" role="status">読み込んでいます</p>`,status=d=>d?.full?'':note||load;
/* 次に掘る人：音楽が近い／よく一緒に聴かれている／共演した人。前の二つからは共演者と本人名義のグループを除く */
let sim=null,redraw=null,again=null,tapped=false;const TABS=[['mus','音楽が近い'],['lis','よく一緒に聴かれている'],['co','共演した人'],['odd','意外なつながり']];
/* 意外なつながり：ジャンルは重ならないのに縁がある人。先に調べた曲の一覧（SONGS）、読み込み済みの共演、聴取の順。通信は増やさない */
const FAM=[/ジャズ|バップ|スウィング|フュージョン|サード|ECM|ビッグバンド|ボサノヴァ/,/ヒップホップ|ラップ|ブーンバップ/,/ソウル|R&B|ファンク|ゴスペル/,/アンビエント|エレクトロニカ|電子|ハウス|ブロークン|ドラムン|ダウンテンポ|トリップ/,/クラシック|現代音楽|古楽/,/ロック|サイケ/],fam=l=>FAM.map((r,i)=>l.some(g=>r.test(g))?i:-1).filter(i=>i>=0);
function oddOf(id,N,d,nx,s,ok){const o=new Map(),T=window.SONGS||{},gt=l=>l.slice(0,3).join('、');
 const put=(i,n,g,t,a,b,k)=>{if(i!==id&&!o.has(i))o.set(i,{i,n,x:`${b==='アーティスト'?`${nm(i,n)}の「${t}」に、${N}が${a}で参加しています。`:a==='アーティスト'?`${N}の「${t}」に、${nm(i,n)}が${b}で参加しています。`:`「${t}」に、${N}が${a}、${nm(i,n)}が${b}で関わっています。`}${g.length?`${nm(i,n)}のジャンルは${gt(g)}です。`:''}`,k})};
 for(const [i,n,g,t,a,b] of T[id]?.l||[])put(i,n,g,t,a,b,3);
 for(const a in T)if(a!==id)for(const [i,,,t,ra,rb] of T[a].l)if(i===id)put(a,T[a].n,T[a].g,t,rb,ra,3);
 for(const [a,b,n2,x,y] of window.KIN||[]){if(a===id&&!o.has(b))o.set(b,{i:b,n:n2,x,k:2.5});else if(b===id&&!o.has(a))o.set(a,{i:a,n:nm(a),x:y,k:2.5})}
 if(s?.g&&s.me?.length){const mf=fam(s.me),far=s.l.filter(x=>x.g.length&&!x.c.length&&!fam(x.g).some(f=>mf.includes(f))),co=new Map(nx.map(e=>[e.i,e]));
  for(const x of far){const e=co.get(x.i);if(e&&!o.has(x.i))o.set(x.i,{i:x.i,n:x.n,x:`${e.t}${nm(x.i,x.n)}のジャンルは${gt(x.g)}です。`,k:2})}
  for(const x of far)if(!o.has(x.i)&&ok(x)&&!(window.POPULAR||'').includes(x.i.slice(0,8)))o.set(x.i,{i:x.i,n:x.n,x:`${N}を聴いた人が、続けてよく聴いています。ジャンルは${gt(x.g)}です。`,k:1})}
 return[...o.values()].sort((a,b)=>b.k-a.k).slice(0,30)}
function nextBox(id,N,n,d,nx,end){const co=new Set(nx.map(e=>e.i)),z=nz(n||'-'),s=sim?.d,ok=x=>!co.has(x.i)&&!nz(x.n).startsWith(z);
 const lis=s&&end?s.l.filter(ok).sort((a,b)=>b.s-a.s).slice(0,40):[],mus=s?.g&&end?s.l.filter(x=>ok(x)&&x.m>.12).sort((a,b)=>b.m-a.m).slice(0,30):[];
 const wait2=sim&&!sim.err&&!s?.g,L3={mus,lis,co:nx,odd:oddOf(id,n||'この人',d,end?nx:[],s,ok)};let t=TABS.some(x=>x[0]===st.tab)?st.tab:'mus';if(end&&!wait2&&!tapped&&!sim?.err&&!L3[t].length)t=['mus','lis','co'].find(k=>L3[k].length)||t;
 const say={mus:`${N}とジャンルの傾向が近いアーティストです。`,lis:`${N}を聴いた人が、続けてよく聴いているアーティストです。`,co:`${N}と共演した人や、同じグループの人です。`,odd:`${N}とは音楽のジャンルが違うのに、つながりのある人です。`}[t];
 const line=e=>t==='odd'?e.x:t==='co'?e.t:t==='mus'?`共通のジャンル：${e.c.slice(0,3).join('、')}`:e.g.slice(0,3).join('、');
 const l=L3[t];/* まだ見ていない人が8人入るところまで最初に見せる */let cut=0;for(let u=0;cut<l.length&&u<8&&cut<20;cut++)if(!been(l[cut].i))u++;
 const loading=!end||((t==='mus'||t==='odd')&&wait2)||(t==='lis'&&!s&&!sim?.err);
 const body=l.length?`<div class="pc">${l.slice(0,cut).map(e=>pcard(e.i,e.n,line(e),been(e.i))).join('')}</div>${l.length>cut?`<details><summary>ほかの${Math.min(60,l.length)-cut}人を表示</summary><div class="pc">${l.slice(cut,60).map(e=>pcard(e.i,e.n,line(e),been(e.i))).join('')}</div></details>`:''}`
  :loading?busy(t==='co'?'共演した人を調べています':'近いアーティストを調べています'):sim?.err&&t!=='co'&&t!=='odd'?'<p class="load stop" role="alert">近いアーティストの情報を取得できませんでした。<button data-again>もう一度試す</button></p>':'<p class="prose" style="margin-top:14px">見つかりませんでした。</p>';
 return`<section class="band go"><div class="in"><h2>次に掘る人</h2><div class="tabs" role="group" aria-label="探し方">${TABS.map(([k,v])=>`<button data-tab="${k}" aria-pressed="${k===t}">${v}</button>`).join('')}</div><p class="sub" style="color:inherit;margin-top:12px">${say}</p>${body}</div></section>`}
const busy=t=>note===FAIL?'':`<p class="load" role="status">${t}</p>`;
/* 上から：本人のアルバム → 次に掘る人 → そのほかの作品 → 参加作品 → 解説。前の人と見分けがつくよう、見出しに名前を入れ、固有の作品を先に出す */
/* 説明：手書きの紹介とエピソード（EPI）＋Wikipediaの抜粋。画面全体は描き直さず #wk だけ差し替える */
const HD={'early life':'生い立ち','life and career':'生涯と活動','biography':'経歴','career':'活動','early life and education':'生い立ちと学歴','early life and career':'生い立ちと初期の活動','personal life':'私生活','death':'死去','legacy':'後世への影響','musical style':'音楽性','artistry':'音楽性','style':'音楽性','style and influences':'音楽性と影響','influences':'影響','background':'背景','recording':'録音','composition':'楽曲','music':'音楽','music and lyrics':'音楽と歌詞','reception':'評価','critical reception':'評価','release':'発売','history':'歴史','awards':'受賞','awards and honors':'受賞','awards and nominations':'受賞とノミネート','overview':'概要','track listing':'収録曲','production':'制作','recording and production':'録音と制作','release and reception':'発売と評価','teaching':'教育活動','later life':'晩年','later career':'後年の活動','education':'学歴'};
let wkk=null;const wbox=()=>{if(!wkk)return'';const{id,kind,d,err,name}=wkk,e=kind==='person'?(window.EPI||{})[id]:null,ps=(x,l)=>x.split('\n').filter(Boolean).map(y=>y[0]==='■'?`<h4 lang="${l}">${E(y.slice(1))}</h4>`:`<p lang="${l}">${E(y)}</p>`).join('');
 const has=d?.t,en=d?.lang==='en';
 const T=wkk.ja||{},jp=(k,src)=>{const v=T[k];return v?.x?ps(v.x,'ja')+`${v.m?`<p class="sub">いつもの翻訳サービスが使えなかったため、精度の低い翻訳を表示しています。</p><p class="load stop"><button data-tr="${k}">翻訳し直す</button></p>`:''}<details data-k="en-${k}"><summary>英語の原文を表示</summary>${ps(src,'en')}</details>`:(v?.err?'<p class="load stop" role="alert">日本語に翻訳できませんでした。<button data-tr="'+k+'">もう一度試す</button></p>':busy('日本語に翻訳しています'))+ps(src,'en')};
 const w=has?`${en?(e?.d?`<details data-k="wl" data-tk="l"><summary>Wikipediaの説明を表示</summary>${jp('l',d.lead[0])}</details>`:jp('l',d.lead[0])):ps(d.lead[0],d.lang)}${d.secs.map(([h,x,m],i)=>`<details data-k="w-${i}"${en?` data-tk="${i}"`:''}><summary lang="${en?'ja':d.lang}">${E(en?HD[h.toLowerCase()]||T[i]?.h||h:h)}</summary>${en?jp(i,x):ps(x,d.lang)}${m?`<p class="sub"><a href="${E(d.u)}" target="_blank" rel="noopener">続きをWikipediaで読む</a></p>`:''}</details>`).join('')}<p class="sub wsrc">${en?'日本語の記事がないため、英語版を自動で翻訳しています。固有名詞などに誤訳が含まれることがあります。<br>':''}出典：<a href="${E(d.u)}" target="_blank" rel="noopener">Wikipedia「${E(d.t)}」</a>から抜粋${en?'・翻訳':''}（<a href="https://creativecommons.org/licenses/by-sa/4.0/deed.ja" target="_blank" rel="noopener">CC BY-SA 4.0</a>）</p>`
  :err?'<p class="load stop" role="alert">説明を取得できませんでした。<button data-wk>もう一度試す</button></p>':!d?busy('説明を探しています'):e?'':`<p class="sub">Wikipediaに記事が見つかりませんでした。${name?`<a href="https://www.google.com/search?q=${qurl(name)}" target="_blank" rel="noopener">Webで調べる</a>`:''}</p>`;
 if(kind==='album'&&recOf[id]&&(err||d&&!has))return'';
 return`<section class="band wk"><div class="in prose"><h2>${kind==='person'?'プロフィール':'このアルバムについて'}</h2>${e?.d?`<p>${E(e.d)}</p>`:''}${(e?.e||[]).map(([t,x,sn,u])=>`<div class="epi"><h3><small>エピソード</small>${E(t)}</h3><p>${E(x)}</p><p class="sub">参考：<a href="${E(u)}" target="_blank" rel="noopener">${E(sn)}</a></p></div>`).join('')}${w}</div></section>`};
const wput=()=>{const x=$('#wk');if(x){const op=new Set([...x.querySelectorAll('details[open]')].map(y=>y.dataset.k));x.innerHTML=wbox();x.querySelectorAll('details').forEach(y=>y.open=op.has(y.dataset.k))}};
/* 冒頭はすぐ、項目は開いたときに訳す */
function wtr(k,again){const me=wkk;if(!me?.d?.t||me.d.lang!=='en'||me.ja[k])return;me.ja[k]={};L.trans(me.id,k,()=>wkk===me,again).then(v=>{me.ja[k]=v}).catch(()=>{me.ja[k]={err:1}}).then(()=>{if(wkk===me)wput()})}
app.addEventListener('toggle',e=>{const k=e.target.dataset?.tk;if(k&&e.target.open)wtr(k)},true);
function wload(kind,id,name){const me=wkk={kind,id,name},ok=()=>wkk===me;wput();L.wiki(kind,id,ok).then(d=>{if(ok()){me.d=d;me.ja={...d.ja};if(d.lang==='en'&&!(kind==='person'&&(window.EPI||{})[id]?.d))wtr('l');wput()}}).catch(()=>{if(ok()){me.err=1;wput()}})}
/* つながり：直前に見ていた人やアルバムと、この人を結ぶ作品を上に出す */
let lk=null,jump=null,curAl=[];
const RL={...{composer:'作曲',lyricist:'作詞',writer:'作詞・作曲',arranger:'編曲',producer:'プロデュース',main:'この曲のアーティスト',remixer:'リミックス',mix:'ミックス','other vocals':'歌',librettist:'作詞','mix-DJ':'DJミックス',editor:'編集',recording:'録音',performer:'演奏',instrument:'演奏'}};
const rl=l=>{let x=l.filter(y=>!/^(mix|recording|mastering|editor|engineer|balance|programming)$/.test(y));if(!x.length)x=l;if(x.length>1)x=x.filter(y=>!/^(instrument|performer|vocal)$/.test(y)||x.every(z=>/^(instrument|performer|vocal|main)$/.test(z)));if(x.some(y=>!/^(main|composer|lyricist|writer|arranger|librettist)$/.test(y)))x=x.filter(y=>y!=='main');return[...new Set(x.map(y=>RL[y]||ROLE[y]||y))].slice(0,3).join('、')};
const pairOf=(a,b)=>[...(window.PAIR||[]),...(window.KIN||[]).map(k=>[k[0],k[1],...k.slice(4)])].find(p=>(p[0]===a&&p[1]===b)||(p[0]===b&&p[1]===a));
function lbox(id,N,d){if(!lk||lk.b!==id)return'';const{a,an,x,d:D,A,m,err}=lk,An=E(an||''),items={},at=(i,g)=>items[i]??={i,t:g.t,y:g.y,k:g.k||'',c:g.c||[],s:0,why:[],songs:[]};
 const has=(g,i)=>(g.c||[]).some(c=>c[0]===i),src={};
 if(a){for(const [l,o,f] of [[d.own,a,`${N}と${An}の連名の作品です。`],[A?.own||[],id,`${N}と${An}の連名の作品です。`]])for(const g of l)if(has(g,o)){const e=at(g.i,g);if(!e.why.length){e.why.push(f);e.s+=6}}
  for(const g of d.feat)if(has(g,a)){const e=at(g.i,g);if(!e.why.length){e.why.push(`${An}の作品に、${N}が参加しています。`);e.s+=5}}
  for(const g of A?.feat||[])if(has(g,id)){const e=at(g.i,g);if(!e.why.length){e.why.push(`${N}の作品に、${An}が参加しています。`);e.s+=5}}
  const own=new Set([...d.own,...d.feat].map(g=>g.i)),Ao=new Set([...(A?.own||[]),...(A?.feat||[])].map(g=>g.i));
  for(const g of [...d.feat,...d.own])if(Ao.has(g.i)&&own.has(g.i)){const e=at(g.i,g);e.s+=3;if(!e.why.length)e.why.push('二人の名前がクレジットされています。')}
  for(const g of D?.al||[]){const e=at(g.i,g);e.songs=g.s;e.y||=g.y;e.s+=Math.min(4,1+g.s.length*.5)}
  for(const r of ids){const q=R[r],pa=q.people.find(p=>pid(p.n)===a),pb=q.people.find(p=>pid(p.n)===id);if(pa&&pb){const e=at(q.mb,{t:q.t,y:q.y,c:q.c});e.s+=4;e.rec=r;e.why=[`${An}は${E(pa.role)}、${N}は${E(pb.role)}を担当しています。`]}}}
 const L4=Object.values(items).map(e=>({...e,s:e.s-(/編集|ライブ|EP|シングル/.test(e.k)?2:0)-(has(e,a)||has(e,id)||e.rec?0:3)})).sort((p,q)=>q.s-p.s||(p.y||9999)-(q.y||9999)),song={};for(const z of D?.s||[])song[z.t]=z;
 const used=new Set(),line=t=>{const z=song[t];return z?`<li><b>「${E(t)}」</b>${z.a.concat(z.b).every(y=>y==='main')?'二人の連名の曲です。</li>':`${An}：${E(rl(z.a))}　${N}：${E(rl(z.b))}</li>`}`:''};
 const card=e=>{const f=e.songs.filter(t=>!used.has(t)).slice(0,4),l=(f.length?f:e.songs.slice(0,2));l.forEach(t=>used.add(t));const w=lk.w?.[e.i],n=e.rec?R[e.rec].note:'';
  return`<article class="lkc"><a href="#r-${recOf[e.i]||e.i}" tabindex="-1" aria-hidden="true">${cov({mb:e.i,by:e.c.map(c=>c[1]+(c[2]||'')).join(''),t:e.t})}</a><div><h3><a href="#r-${recOf[e.i]||e.i}">${E(e.t)}</a></h3><p class="sub">${[e.y?e.y+'年':'',e.k].filter(Boolean).join('　')}</p>${e.why[0]?`<p>${e.why[0]}</p>`:''}${l.length?`<ul>${l.map(line).join('')}</ul>${e.songs.length>l.length?`<p class="sub">二人が関わった曲は、わかっているだけで${e.songs.length}曲入っています。</p>`:''}`:''}${n?`<p>${E(n)}</p>`:w?.lang==='ja'?`<p>${E(w.lead[0].length>170?w.lead[0].slice(0,w.lead[0].lastIndexOf('。',170)+1||170):w.lead[0])}</p><p class="sub"><a href="${E(w.u)}" target="_blank" rel="noopener">Wikipedia「${E(w.t)}」</a>から抜粋（CC BY-SA 4.0）</p>`:''}</div></article>`};
 lk.top=L4.slice(0,3).filter(e=>!e.rec).map(e=>e.i);
 const pr=a&&pairOf(a,id),rel=a?d.rel.map(([t,f,i])=>i===a&&RT[t+f]?.(N,An)).find(Boolean):'',done=!a||D?.full||err,loose=(D?.s||[]).filter(z=>!L4.some(e=>e.songs.includes(z.t)));
 const from=x?`<p>『<a href="#${E(x.h)}">${E(x.t)}</a>』${x.r?`で${N}は${E(x.r)}を担当しています。`:`に${N}が参加しています。`}</p>`:'';
 const none=!L4.length&&!loose.length&&a,z0=none&&m?.l?.find(y=>y.i===id),zt=z0?`<p>${z0.c?.length?`${E(z0.c.slice(0,3).join('、'))}という共通のジャンルがあります。`:''}${An}を聴いた人が、続けてよく聴いているアーティストです。</p>`:'';
 const near2=done&&none?(()=>{const P2=q=>{const o={};for(const g of [...(q?.own||[]),...(q?.feat||[])])for(const c of g.c)if(!L.VA.has(c[0]))o[c[0]]=c[1];for(const r of q?.rel||[])o[r[2]]=r[3];return o},pa=P2(A),pb=P2(d),br=Object.keys(pa).filter(i=>pb[i]&&i!==a&&i!==id).slice(0,4);
  return`${rel?'':`<p>二人が一緒に参加した作品は、MusicBrainzでは見つかりませんでした。</p>`}${br.length?`<p>二人とも共演した人：${br.map(i=>who(pb[i],i)).join('、')}</p>`:''}`})():'';
 const shown=L4.slice(0,3).map(card).join(''),more=L4.slice(3,13);
 return`<section class="band lk"><div class="in"><h2>${a?`${An}とのつながり`:'ここまでのつながり'}</h2><div class="prose">${from}${pr?`<p>${E(pr[2])}</p><p class="sub">参考：<a href="${E(pr[4])}" target="_blank" rel="noopener">${E(pr[3])}</a></p>`:''}${rel?`<p>${rel}</p>`:''}${zt}${near2}</div>${shown?`<div class="lkl">${shown}</div>`:''}${!shown&&loose.length?`<ul class="lks">${loose.slice(0,5).map(z=>line(z.t)).join('')}</ul>`:''}${more.length?`<details data-k="lk"><summary>ほかの${more.length}作を表示</summary><div class="lkl">${more.map(card).join('')}</div></details>`:''}${done?(err&&!L4.length?'<p class="sub">曲ごとの情報は取得できませんでした。</p>':''):'<p class="load" role="status">二人がかかわった曲を調べています</p>'}</div></section>`}
/* どこから来たか。リンクを押したときだけ更新し、戻る操作や再読み込みでは前の理由を保つ */
function whence(id){const j=jump;jump=null;if(j&&j.to==='p-'+id){const[k,...q]=j.from.split('-'),i=q.join('-');let a='',x=null;
  if(k==='p')a=i;else if(k==='r'){const r=R[recOf[i]||i],c=r?.c||j.c||[],at=j.tr.lastIndexOf(j.from),pv=at>0?j.tr[at-1]:'';x={h:j.from,t:st.nm[j.from]||r?.t||'',r:j.role||''};a=c.find(z=>z[0]!==id&&!L.VA.has(z[0]))?.[0]||(pv.startsWith('p-')?pv.slice(2):'');if(c.some(z=>z[0]===id))x=null}
  if(a!==id){if(a||x)st.why[id]={a,n:nm(a,seenN[a])||st.nm['p-'+a]||'',x};else delete st.why[id];const l=Object.keys(st.why);if(l.length>200)delete st.why[l[0]];save()}}
 const w=st.why[id];if(!w)return null;return{b:id,a:w.a,an:nm(w.a,w.n),x:w.x,w:{}}}
function lgo(id){const me=lk=whence(id);if(!me?.a)return;const ok=()=>lk===me,up=()=>{if(ok())redraw?.()},desc=async()=>{for(const i of me.top||[])if(ok()&&!(i in me.w)){me.w[i]=null;L.wiki('album',i,ok).then(d=>{me.w[i]=d.t?d:null;if(d.t)up()}).catch(()=>{})}};
 L.peek('p-'+me.a).then(d=>{me.A=d;up()});L.peek('m-'+me.a).then(d=>{me.m=d;up()});
 L.link(me.a,id,ok,d=>{if(ok()){me.d=d;up();if(d.full)desc()}}).catch(e=>{if(ok()&&!(e instanceof L.Gone)){me.err=1;up();desc()}})}
/* 最初に聴く1枚：手で選んだもの（FIRST）。無ければMusicBrainzの利用者の評価、それも無ければ最初のアルバム */
function firstBox(id,N,d){const h=(window.FIRST||{})[id];let l=[],auto=0;
 if(h)l=h.map(([k,why])=>typeof k==='string'?{i:R[k].mb,r:k,t:R[k].t,y:R[k].y,by:R[k].by,c:R[k].c||[],q:R[k].q,why}:{...k,c:[],why});
 else if(d.got){const a=d.own.filter(g=>!g.k&&g.y&&g.c.some(c=>c[0]===id));if(a.length<2)return'';const z=g=>(g.v*g.s+9.9)/(g.v+3),b=a.filter(g=>g.v&&g.s>=3.5).sort((x,y)=>z(y)-z(x)||x.y-y.y)[0],g=b||a.slice().sort((x,y)=>x.y-y.y)[0];auto=1;
  l=[{i:g.i,r:recOf[g.i],t:g.t,y:g.y,by:g.c.map(c=>c[1]+c[2]).join(''),c:g.c,why:b?`MusicBrainzの利用者の評価をもとに、自動で選びました（${g.v}人が評価、5点満点で平均${(+g.s).toFixed(1)}点）。${g.v<3?'評価した人が少ないので、参考程度にご覧ください。':''}`:'評価の記録がないため、いちばん古いアルバムを出しています。'}]}
 if(!l.length)return'';
 return`<section class="band fst"><div class="in"><h2>最初に聴く1枚</h2>${auto?'':`<p class="sub" style="margin-top:6px">AIを使って選んだおすすめです。目安としてお使いください。</p>`}<div class="lkl">${l.map((g,n)=>`<article class="lkc"><a href="#r-${g.r||g.i}" tabindex="-1" aria-hidden="true">${cov({mb:g.i,by:g.by,t:g.t})}</a><div>${n===1?'<p class="sub nx">次に聴くなら</p>':''}<h3><a href="#r-${g.r||g.i}">${E(g.t)}</a></h3><p class="sub">${g.y}年</p><p>${E(g.why)}</p><div class="acts">${abtn(g.r||g.i,g.by,g.t,g.q||'','alt',g.c)}</div></div></article>`).join('')}</div></div></section>`}
function person(id,d){const n=nm(id,d?.n),N=E(n||'この人'),here=ids.filter(i=>R[i].people.some(p=>pid(p.n)===id)||(R[i].c||[]).some(c=>c[0]===id));
 d??={id,n,own:[],feat:[],rel:[]};const end=d.full||note===FAIL,nx=end?near(d):[];let land='';try{land=d.cc&&d.cc.length===2&&!/^X/.test(d.cc)?new Intl.DisplayNames(['ja'],{type:'region'}).of(d.cc):''}catch{}
 const life=d.b0?(d.gr?`${d.b0}年結成`:`${d.b0}年生まれ`)+(d.b1?`、${d.b1}年${d.gr?'まで活動':'没'}`:''):'';
 const rank=g=>(g.c[0]?.[0]===id?0:2)+(g.c.length>1?1:0),al=d.own.filter(g=>!g.k),top=(al.length?al:d.own).slice().sort((a,b)=>rank(a)-rank(b)||b.y-a.y).slice(0,6),rest=d.own.filter(g=>!top.includes(g));
 const role=i=>R[i].people.find(p=>pid(p.n)===id)?.role||'';
 return trail()+`<section class="band ph"><div class="in"><h1>${E(n||'　')}</h1><p class="sub">${E([land,life].filter(Boolean).join('　'))}</p><div class="acts" style="margin-top:18px">${n||qid(id,d)?qwho(id,n,d):''}${n?star(id,n):''}${n?other(d,id==='8472f0ce-c57d-46f2-93db-d4a6f6e6473a'?'上原ひろみ':n):''}</div>${n?qset(id,n,d):''}${note||''}</div></section>${lbox(id,N,d)}${firstBox(id,N,d)}<div id="wk">${wbox()}</div>`+rPerson(id,N)
 +`<section class="band pt"><div class="in"><h2>${N}の${al.length||!d.got?'アルバム':'作品'}</h2>${top.length?`<div class="row big6">${top.map(g=>`<a href="#r-${recOf[g.i]||g.i}">${cov({mb:g.i,by:g.c.map(c=>c[1]+c[2]).join(''),t:g.t})}<span class="cap">${E(g.t)}<br>${g.y||''}</span></a>`).join('')}</div>`:d.got?'<p class="prose">この人の名義で登録されている作品はありません。</p>':busy('作品を読み込んでいます')}</div></section>`
 +nextBox(id,N,n,d,nx,end)
 +(rest.length||d.feat.length?`<section class="band"><div class="in two even">${rest.length?`<div><h2>${N}のそのほかの作品</h2>${list(rest)}${d.more?`<p class="sub">ほかに${d.more}作が登録されています。</p>`:''}</div>`:''}${d.feat.length?`<div><h2>${N}が参加した、ほかの人の作品</h2>${list(d.feat)}</div>`:''}</div></section>`:'')
 +(here.length&&(d.got||end)?`<section class="band"${rest.length||d.feat.length?' style="padding-top:0"':''}><div class="in"><h2>解説のあるアルバム</h2><p class="sub" style="margin-top:6px">${N}が参加していて、解説を読めるものです。</p><div class="row" style="margin-top:18px">${here.map(i=>`<a href="#r-${i}">${cov(R[i])}<span class="cap">${E(R[i].t)}<br>${R[i].y}${role(i)?`<br><small>${E(role(i))}</small>`:''}</span></a>`).join('')}</div></div></section>`:'')
 +(d.full?`<section class="band" style="padding-top:0"><p class="sub in">MusicBrainzに登録されている情報です。抜けや誤りがあるかもしれません。<a href="https://musicbrainz.org/artist/${id}" target="_blank" rel="noopener">MusicBrainzで見る</a></p></section>`:'')}
const ROLE={piano:'ピアノ',bass:'ベース','double bass':'ダブルベース','electric bass guitar':'エレキベース','bass guitar':'ベース','drums (drum set)':'ドラム',drums:'ドラム',guitar:'ギター','electric guitar':'エレキギター','acoustic guitar':'アコースティックギター',saxophone:'サックス','tenor saxophone':'テナーサックス','alto saxophone':'アルトサックス','soprano saxophone':'ソプラノサックス','baritone saxophone':'バリトンサックス',trumpet:'トランペット',trombone:'トロンボーン',flugelhorn:'フリューゲルホルン',cornet:'コルネット',flute:'フルート',clarinet:'クラリネット','bass clarinet':'バスクラリネット',keyboard:'キーボード',synthesizer:'シンセサイザー',organ:'オルガン','Hammond organ':'ハモンドオルガン','Rhodes piano':'ローズピアノ','electric piano':'エレクトリックピアノ',percussion:'パーカッション',congas:'コンガ',vibraphone:'ヴィブラフォン',violin:'ヴァイオリン',viola:'ヴィオラ',cello:'チェロ',harp:'ハープ',tuba:'チューバ',vocal:'歌',vocals:'歌','lead vocals':'リードボーカル','background vocals':'コーラス',producer:'プロデュース',programming:'プログラミング',instrument:'演奏',performer:'演奏',conductor:'指揮','performing orchestra':'楽団',featured:'客演',rap:'ラップ',turntable:'ターンテーブル','turntable(s)':'ターンテーブル'};
function album(id,d){if(!d)return trail()+`<section class="band"><div class="in">${status()}</div></section>`;const by=d.c.map(c=>c[1]+c[2]).join(''),main=new Set(d.c.map(c=>c[0]));
 return trail()+`<section class="band field"><div class="in lead">${cov({mb:id,by,t:d.t},500,1)}<div><span class="by">${d.c.map(([i,n,j])=>who(n,i)+E(j)).join('')}</span><h1>${E(d.t)}</h1><p class="sub">${E([d.y?d.y+'年':'',d.label,d.k].filter(Boolean).join('　'))}</p><div class="acts" style="margin-top:22px">${abtn(id,d.c[0]?.[1]||'',d.t,d.q,'',d.full?d.c:0,d)}</div>${anote(id,d.c[0]?.[1]||'',d.t,d.q,d.full?d.c:0)}${status(d)}</div></div></section><div id="wk">${wbox()}</div>`
 +(d.full?`<section class="band"><div class="in two even"><div><h2>参加ミュージシャン</h2>${d.p.length?`<p class="sub" style="margin:6px 0 12px">名前を押すと、その人の作品や共演者を見られます。</p><ul class="ppl">${d.p.slice(0,40).map(p=>`<li><a class="pn" href="#p-${p.i}">${E(nm(p.i,p.n))}</a><i></i><small>${E(p.r.map(x=>ROLE[x]||x).join('、'))}</small></li>`).join('')}</ul>`:`<p class="prose" style="margin-top:10px">参加ミュージシャンは登録されていません。</p><div class="pc">${d.c.filter(c=>!L.VA.has(c[0])).map(c=>pcard(c[0],c[1],'このアルバムのアーティスト')).join('')}</div>`}</div><div><h2>曲</h2><ol class="tk">${(d.tr||[]).map(([t,c])=>`<li>${E(t)}${c.some(x=>!main.has(x[0]))?`<span class="cr">${c.map(([i,n,j])=>who(n,i)+E(j)).join('')}</span>`:''}</li>`).join('')}</ol></div></div><p class="sub in" style="margin-top:28px">MusicBrainzに登録されている情報です。<a href="https://musicbrainz.org/release-group/${id}" target="_blank" rel="noopener">MusicBrainzで見る</a></p></section>`:'')}
const nz=x=>x.normalize('NFKC').replace(/[・\s＝=]/g,'').toLowerCase();
const doors=()=>`<div class="pc">${st.fav.map(([i,n])=>pcard(i,n,been(i)?'見たことがあります':'')).join('')}</div>`;
const find=()=>`<section class="band"><div class="in"><h1 style="font-size:clamp(32px,5vw,60px)">探す</h1><label for="fq" class="sub" style="display:block;margin:14px 0 6px">アーティスト名かアルバム名を入れてください</label><input id="fq" type="search" autocomplete="off" enterkeyhint="search" placeholder="例：Hiromi、上原ひろみ"><div id="fr" aria-live="polite">${hits('')}</div></div></section>`;
function hits(v,o,err){const q=nz(v);if(!q)return`<h2>お気に入り</h2>${doors()}`;
 const lp=Object.keys(IDS).filter(n=>nz(n+' '+(JA[n]||'')).includes(q)).slice(0,6),rc=ids.filter(i=>nz(R[i].t+' '+R[i].ja+' '+R[i].by).includes(q)).slice(0,8),got=new Set(lp.map(pid)),A=(o?.a||[]).filter(x=>!got.has(x.i));
 const row=(i,n,t)=>`<li><div><a class="pn" href="#p-${i}">${E(n)}</a><small>${E(t)}</small></div>${star(i,n)}</li>`;
 return(lp.length||A.length?`<h2>アーティスト</h2><ul class="sr">${lp.map(n=>row(pid(n),n,'解説のあるアルバムに参加')).join('')}${A.map(x=>row(x.i,x.n,[x.cc,x.d].filter(Boolean).join('　'))).join('')}</ul>`:'')+(err||(!o?load:''))
 +(rc.length?`<h2>解説のあるアルバム</h2><div class="row" style="margin-top:14px">${rc.map(i=>`<a href="#r-${i}">${cov(R[i])}<span class="cap">${E(R[i].t)}<br>${R[i].y}</span></a>`).join('')}</div>`:'')+(o?.g?.length?`<h2>アルバム</h2><ul class="alb">${o.g.map(alb).join('')}</ul>`:'')+(o?.g&&!lp.length&&!A.length&&!rc.length&&!o.g.length?`<p class="prose" style="margin:20px 0">「${E(v)}」は見つかりませんでした。英語の表記でも試してみてください。</p>`:'')}
function tour(id){const t=C.tours.find(x=>x.id===id),c=R[t.c];
 return`<section class="band field hero-t" style="${col(c)}"><div class="in" style="width:100%"><h1>${E(t.t)}</h1><p>${E(t.lead)}</p></div></section>`+t.s.map(([i,b],k)=>{const r=R[i],e=k?both(t.s[k-1][0],i)[0]:null;
 return`${k?`<div class="band" style="padding-block:20px"><div class="via">${e?tag(e.k)+`<span>${E(txt(e))}</span>`:`<span class="tag ear">おすすめの順</span><span>前のアルバムとの直接のつながりは確認できていません。</span>`}</div></div>`:''}<section class="band field" style="${col(r)}"><div class="stop">${cov(r,500)}<div><span class="by">${E(r.by)}　${r.y}</span><strong>${E(r.t)}</strong><p class="b">${E(b)}</p><div class="acts">${qb(r)}<a class="btn alt" href="#r-${i}">詳しく見る</a></div>${aq(i,r.q)?'':`<p class="sub">${qhint(r.by,r.t)}</p>`}</div></div></section>`}).join('')
 +`<section class="band"><div class="in"><h2>この特集を履歴に残す</h2><p class="prose" style="margin:10px 0 24px">紹介したアルバムを、まとめて履歴に追加できます。</p><button class="btn" id="keep" style="--fi:#14130f;--f:#fff">${t.s.length}枚を履歴に追加する</button></div></section><section class="band" style="padding-block:0 20px"><div class="in"><h2>ほかの特集</h2></div></section>${moreT(id)}`}
/* 次の一枚：近い・少し先・遠く。1件の評価で偏らないよう、起点は最近の3枚＋「また聴く」。「いまは違う」はその盤だけを外す */
function next(){const seen=new Set(st.path),no=new Set(ids.filter(i=>st.r[i]==='no')),seed=[...new Set([...st.path.slice(-3),...ids.filter(i=>st.r[i]==='like')])];if(!seed.length)return[];
 const dist=Object.fromEntries(seed.map(i=>[i,0])),q=[...seed],from={};while(q.length){const a=q.shift();for(const e of nb(a))if(!(e.to in dist)){dist[e.to]=dist[a]+1;from[e.to]=e;q.push(e.to)}}
 const free=ids.filter(i=>!seen.has(i)&&!no.has(i)),used=new Set(),out=[];
 const pick=(l,why,sc)=>{const p=l.filter(i=>!used.has(i)).sort((a,b)=>sc(b)-sc(a)||(a<b?-1:1))[0];if(p){used.add(p);out.push([p,...why(p)])}};
 const sy=seed.map(i=>R[i].y),far=i=>Math.min(...sy.map(y=>Math.abs(y-R[i].y)));
 pick(free.filter(i=>dist[i]===1),p=>['近いアルバム',txt(from[p])],i=>nb(i).filter(e=>seed.includes(e.to)&&e.k!=='耳').length);
 pick(free.filter(i=>dist[i]===2),p=>['少し離れたアルバム',`『${R[from[p].a===p?from[p].b:from[p].a].t}』を通じてつながっています。${txt(from[p])}`],i=>nb(i).length);
 pick(free,p=>['まったく違うアルバム',`最近見たアルバムとは${far(p)}年離れています。普段と違うものを聴きたいときにどうぞ。`],i=>(dist[i]??9)*20+far(i));
 return out}
/* バックアップ：この端末にしかない記録（履歴、評価、お気に入り、登録したQobuzのリンク）をファイルにする */
const BK=KEY+'-bk',OLD=KEY+'-old';let pend=null;
const bkData=()=>{const {trail,why,nm,...o}=st;return JSON.stringify({app:'jazz-atlas',v:1,at:new Date().toISOString(),data:o})};
const bkFile=x=>new File([bkData()],`jazz-atlas-${new Date().toLocaleDateString('sv')}.${x}`,{type:x==='txt'?'text/plain':'application/json'});
const bkDone=()=>{try{localStorage.setItem(BK,Date.now())}catch{}};
const say=t=>{const m=$('#bm');if(m)m.innerHTML=t};
const day=t=>new Date(t).toLocaleDateString('ja-JP',{year:'numeric',month:'long',day:'numeric'});
/* 読み込むファイルは中身を信用せず、知っている形のものだけ受け取る */
function bkRead(t){const j=JSON.parse(t);if(j?.app!=='jazz-atlas'||!Array.isArray(j.data?.path))throw new Error('form');const d=j.data,s=x=>typeof x==='string'?x.slice(0,300):'',id=x=>typeof x==='string'&&/^[\w-]{1,60}$/.test(x),ob=x=>x&&typeof x==='object'&&!Array.isArray(x)?Object.entries(x).filter(([k])=>id(k)&&k!=='__proto__'):[],li=x=>Array.isArray(x)?x:[];
 return{at:Date.parse(j.at)||0,st:{...blank(),path:li(d.path).filter(id),r:Object.fromEntries(ob(d.r).filter(([,v])=>['like','later','no'].includes(v))),vis:[...new Set(li(d.vis).filter(id))].slice(-1000),va:Object.fromEntries(ob(d.va).filter(([k,v])=>UU.test(k)&&Array.isArray(v)&&s(v[0])).map(([k,v])=>[k,[s(v[0]),+v[1]>0&&+v[1]<=Date.now()?+v[1]:0]])),al:Object.fromEntries(ob(d.al).filter(([k,v])=>UU.test(k)&&v&&+v.y).map(([k,v])=>[k,{t:s(v.t),by:s(v.by),y:+v.y}])),qa:Object.fromEntries(ob(d.qa).filter(([,v])=>/^[a-z0-9]{1,30}$/i.test(String(v))).map(([k,v])=>[k,String(v)])),skip:li(d.skip).filter(id).slice(-500),bk:Object.fromEntries(ob(d.bk).filter(([,v])=>['want','done'].includes(v))),fav:li(d.fav).filter(f=>Array.isArray(f)&&UU.test(f[0])&&s(f[1])).map(f=>[f[0],s(f[1])]),...(TABS.some(x=>x[0]===d.tab)?{tab:d.tab}:{})}}}
const bkSet=n=>{for(const i in st.al)delete R[i];st=n;for(const i in st.al)reg({...st.al[i],i});st.path=st.path.filter(i=>R[i]);save()};
const bkBox=()=>{let b=0,o=0;try{b=+localStorage.getItem(BK);o=!!localStorage.getItem(OLD)}catch{}let sh=false;try{sh=!!navigator.canShare?.({files:[new File(['x'],'x.txt',{type:'text/plain'})]})}catch{}
 return`<section class="band" id="bk"><div class="in prose"><h2>バックアップ</h2><p>履歴、アルバムの評価、お気に入り、登録したQobuzのリンク、「読みたい」「読んだ」の印は、この端末の中だけに保存されています。ときどきファイルに書き出しておくと、機種変更をしたときや、データが消えたときに戻せます。</p><div class="acts" style="margin-top:18px">${sh?'<button class="btn" data-bk="share">Googleドライブなどに送る</button>':''}<button class="btn ${sh?'alt':''}" data-bk="save">この端末に保存する</button></div><p class="sub">${b?`前回の書き出し：${day(b)}`:'まだ書き出していません。'}</p><h3>ファイルから戻す</h3><p>書き出したファイルを選びます。今の記録は、ファイルの内容に置き換わります。</p><p><label class="btn alt bkf">ファイルを選ぶ<input type="file" id="bf"></label></p><div id="bm" role="status"></div>${o?'<p><button class="btn alt" data-bk="undo">戻す前の記録に戻す</button></p>':''}</div></section>`};
/* 履歴。アーティストは最後に開いた日ごと、アルバムは開いた順 */
const saw=(id,n)=>{st.vis=[...st.vis.filter(i=>i!==id),id].slice(-1000);st.va[id]=[n,Date.now()];if(Object.keys(st.va).length>st.vis.length)for(const i in st.va)if(!been(i))delete st.va[i]};
let cutTab='p',nameErr=0;
const dayOf=t=>{if(!t)return'これより前（日付の記録なし）';const d=x=>new Date(x).setHours(0,0,0,0),n=Math.round((d(Date.now())-d(t))/864e5);return n<=0?'今日':n===1?'昨日':day(t)};
function cutP(){if(!st.vis.length)return`<p class="prose" style="margin:18px 0 24px">開いたアーティストがここに記録されます。まだ記録はありません。</p><a class="btn" style="--fi:#14130f;--f:#fff" href="#find">アーティストを探す</a>`;
 const fav=new Set(st.fav.map(f=>f[0])),l=st.vis.slice().reverse().sort((a,b)=>(st.va[b]?.[1]||0)-(st.va[a]?.[1]||0)),grp=x=>{let h='',o='';for(const i of x){const n=nm(i,st.va[i]?.[0]),g=dayOf(st.va[i]?.[1]);if(g!==h){if(h)o+='</ul>';h=g;o+=`<h2 class="hd">${g}</h2><ul class="hp">`}if(n)seenN[i]??=n;o+=`<li><a href="#p-${i}"><strong>${E(n||(nameErr?'名前を取得できませんでした':'名前を確認しています'))}</strong>${fav.has(i)?'<em class="vd">お気に入り</em>':''}</a><button data-unsee="${i}" aria-label="${E(n||'この人')}を履歴から消す">消す</button></li>`}return o+'</ul>'};
 return`<p class="prose" style="margin-top:14px">これまでに${l.length}人のページを開きました。最後に開いた順に並んでいます。履歴から消した人は、もう一度おすすめに出ることがあります。</p>${grp(l.slice(0,50))}${l.length>50?`<details data-k="hp"><summary>残り${l.length-50}人を表示</summary>${grp(l.slice(50))}</details>`:''}`}
const cutTabs=()=>`<div class="tabs ct" role="group" aria-label="履歴の種類">${[['p','アーティスト',st.vis.length],['r','アルバム',new Set(st.path).size]].map(([k,v,n])=>`<button data-ct="${k}" aria-pressed="${k===cutTab}">${v}（${n}）</button>`).join('')}</div>`;
function cut(){return(cutTab==='p'?`<section class="band"><div class="in"><h1>履歴</h1>${cutTabs()}${cutP()}${st.vis.length?'<p style="margin-top:28px"><button class="btn alt" id="reset">履歴をすべて消す</button></p>':''}</div></section>`:cut0().replace('<h1>履歴</h1>',()=>'<h1>履歴</h1>'+cutTabs()))+bkBox()}
const cutPut=()=>{const y=scrollY,o=$('.in details[data-k=hp]')?.open;app.innerHTML=cut()+FOOT;if(o&&$('.in details[data-k=hp]'))$('.in details[data-k=hp]').open=true;plot();scrollTo(0,y)};
/* 名前を控えていなかった分は、端末に保存済みの情報から補う */
async function cutFill(){nameErr=0;const me=turn,l=st.vis.filter(i=>!st.va[i]);if(!l.length)return;for(const i of l){const n=nm(i)||(await L.peek('p-'+i))?.n;if(n)st.va[i]??=[n,0]}const show=()=>{save();if(me===turn&&location.hash==='#cut'&&cutTab==='p')cutPut()};show();
 const r=l.filter(i=>!st.va[i]&&UU.test(i));if(r.length&&me===turn)try{const o=await L.names(r,()=>me===turn);for(const i of r)if(o[i]&&been(i))st.va[i]??=[o[i],0];nameErr=1;show()}catch(e){if(!(e instanceof L.Gone)){nameErr=1;show()}}}
function cut0(){if(!st.path.length)return`<section class="band"><div class="in prose"><h1>履歴</h1><p style="margin:18px 0 24px">開いたアルバムがここに記録されます。まだ記録はありません。</p><a class="btn" style="--fi:#14130f;--f:#fff" href="#r-${WEEK[0]}">今週の1枚を見る</a></div></section>`;
 const ys=st.path.map(i=>R[i].y);
 return`<section class="band"><div class="in"><h1>履歴</h1><p class="prose" style="margin-top:14px">これまでに${new Set(st.path).size}枚のアルバムを開きました。グラフは、開いた順に発売年を並べたものです（最も古いのは${Math.min(...ys)}年、最も新しいのは${Math.max(...ys)}年）。</p><svg id="plot" role="img" aria-label="開いたアルバムの発売年のグラフ"></svg></div></section>
 <section class="band" style="background:var(--soft)"><div class="in"><h2>次に聴くなら</h2><div class="three">${next().map(([i,h,w])=>`<a href="#r-${i}"><h3>${h}</h3>${cov(R[i],250)}<div><span class="t">${E(R[i].t)}</span><span class="sub">${E(R[i].by)}　${R[i].y}</span><p>${E(w)}</p></div></a>`).join('')}</div></div></section>
 <section class="band"><div class="in"><h2 style="margin-bottom:18px">開いた順</h2><ol class="log">${st.path.map((i,k)=>`<li>${cov(R[i])}<div><a href="#r-${i}"><strong class="lat">${E(R[i].t)}</strong></a><br><span class="sub">${E(R[i].by)}　${R[i].y}${k&&both(st.path[k-1],i)[0]?`　← ${LABEL[both(st.path[k-1],i)[0].k]}`:''}</span></div>${react(i)}</li>`).join('')}</ol><p style="margin-top:28px"><button class="btn alt" id="reset">履歴をすべて消す</button></p></div></section>`}
function plot(){const s=$('#plot');if(!s)return;const w=s.clientWidth,sm=w<600,h=sm?420:480,z=sm?34:54,p=st.path.slice(-(sm?9:18)),ys=p.map(i=>R[i].y),a=Math.min(...ys,1958)-2,b=Math.max(...ys,2020)+2,L=46,x=k=>p.length<2?(w+L)/2:L+z/2+k*(w-L-z)/(p.length-1),y=v=>z/2+(b-v)/(b-a)*(h-z);
 s.setAttribute('viewBox',`0 0 ${w} ${h}`);s.style.height=h+'px';let o='';for(let d=Math.ceil(a/10)*10;d<=b;d+=10)o+=`<line x1="${L}" x2="${w}" y1="${y(d)}" y2="${y(d)}" stroke="#14130f" stroke-opacity=".18"/><text x="0" y="${y(d)+4}">${d}</text>`;
 for(let k=1;k<p.length;k++){const e=both(p[k-1],p[k])[0];o+=`<line x1="${x(k-1)}" y1="${y(ys[k-1])}" x2="${x(k)}" y2="${y(ys[k])}" stroke="#14130f" stroke-width="3" ${!e||e.k==='耳'?'stroke-dasharray="3 7"':''}/>`}
 p.forEach((i,k)=>{const r=R[i];o+=`<a href="#r-${i}"><title>${E(r.by)}『${E(r.t)}』${r.y}</title><rect x="${x(k)-z/2}" y="${y(r.y)-z/2}" width="${z}" height="${z}" fill="${r.col?.bg||'#d9d4c7'}"/>${src(r,250)?`<image href="${src(r,250)}" x="${x(k)-z/2}" y="${y(r.y)-z/2}" width="${z}" height="${z}"/>`:''}</a>`});s.innerHTML=o}
const about=()=>`<section class="band"><div class="in"><h1>情報の出どころ</h1><div class="facts"><p><b class="big">${ids.length}</b>解説のあるアルバム</p><p><b class="big">${S.credits}</b>参加ミュージシャンの記録</p><p><b class="big">${Math.round(S.confirmedByTwo/S.credits*100)}%</b>2つの資料で一致</p><p><b class="big">${S.qobuzDirect}</b>Qobuzの商品ページを確認</p></div><div class="prose"><h3>事実と推測の区別</h3><p>「共通の参加者」「サンプリング」「曲のつながり」「発言・記録」「時代・場所」は、資料で確認したつながりです。「推測」は、AIを使って考えた見立てで、影響関係を示す証拠はありません。「聴きどころ」もAIを使って書いた解釈です。</p><h3>アーティストのページと、解説のないアルバム</h3><p>開いたときにMusicBrainzから情報を取得し、この端末に30日間保存します。内容は一件ずつ確認していません。</p><h3>プロフィールとアルバムの説明</h3><p>Wikipediaの記事から一部を抜き出しています（CC BY-SA 4.0）。日本語の記事がないときは、英語版を自動で翻訳して表示します。誰でも編集できる資料なので、誤りが含まれることがあります。「エピソード」は、参考欄の資料をもとに、AIを使って書いたものです。</p><h3>豆知識と本棚</h3><p>豆知識は、典拠の記事をもとに、AIを使って書いたものです。典拠の多くは、誰でも編集できるWikipediaです。本と雑誌は、国立国会図書館や出版社、書店などのページで、実際にあることを確かめています。在庫や、図書館に置いてあるかどうかは確認していません。表紙の画像は、Googleブックスから直接表示しています。画像が見つからない本と雑誌には、題名だけを出しています。</p><h3>つながり</h3><p>人のページの上に出る「つながり」は、直前に見ていた人やアルバムとの関係です。二人の担当（作曲や歌など）は、MusicBrainzの曲ごとの記録を突き合わせたものです。記録にない共演は表示されません。</p><h3>近いアーティスト</h3><p>「よく一緒に聴かれている」は、ListenBrainzが公開している聴取履歴の集計です。「音楽が近い」は、その中からMusicBrainzのジャンル情報が似ている人を選んでいます。どちらも傾向を示すもので、影響関係や交流があったことを示すものではありません。</p><p>「意外なつながり」は、MusicBrainzに登録されたジャンルが重ならないのに、同じ曲に関わった人や、よく一緒に聴かれている人です。Nujabesのページには、サンプリングした曲の演奏者も入れています。登録されているジャンルは大まかなので、実際には近い音楽の人が混ざることもあります。</p><h3>日本語への自動翻訳</h3><p>日本語の記事がないときは、英語版Wikipediaの文章を無料の翻訳サービス（MyMemory、Wikimediaの翻訳サービス）に送って訳しています。送るのは記事の文章だけです。</p><h3>おすすめと「最初に聴く1枚」</h3><p>おすすめは、お気に入りの人ごとに、よく続けて聴かれている人（ListenBrainz）とジャンルの近さ（MusicBrainz）を調べて、点数の高い順に並べています。お気に入りの情報を外部に登録することはありません。「最初に聴く1枚」は、主なアーティストの分をAIを使って選び、ほかの人はMusicBrainzの利用者の評価から自動で選んでいます。</p><h3>オフラインのとき</h3><p>一度開いたページは端末に保存され、電波がなくても読めます。初めて開くアーティストやアルバムの情報は、通信がないと表示できません。</p><h3>参加ミュージシャンの確認</h3><p>解説のあるアルバムは、主な参加ミュージシャンをMusicBrainzと英語版Wikipediaの両方で確認しました。片方でしか確認できなかった人には、その旨を書いています。レコードやCDのクレジットとは照合していません。</p><h3>ジャケット画像</h3><p>Cover Art Archive（Internet Archive）の画像を直接表示しています。著作権は各権利者にあります。このサイトには画像を保存していません。</p><h3>Qobuz</h3><p>商品ページのリンクは、MusicBrainzの登録情報と検索結果で確認しました。配信の有無や音質は国によって違います。リンクがわからないアルバムは、Qobuzの検索を開きます。このサイトはQobuzとは関係ありません。</p><h3>Amazon MusicとYouTube Music</h3><p>アーティスト名とアルバム名の検索結果を開きます。MusicBrainzに直接のリンクが登録されている場合は、そのページを開くことがあります。配信されているかどうかは確認していません。このサイトは、どちらのサービスとも関係ありません。</p><h3>基本データ</h3><p>アルバム、演奏者、発売年の情報はMusicBrainz（CC0）のものです。解説のあるアルバムのデータは${E(window.FACTS.date)}に取得しました。</p></div></div></section>`;
/* ---- 動き ---- */
function light(n){const b=[...document.querySelectorAll('#chips button')],on=n&&b.find(x=>x.dataset.n===n&&x.getAttribute('aria-pressed')!=='true');b.forEach(x=>x.setAttribute('aria-pressed',x===on));
 const v=on?pl[n]:null;document.querySelectorAll('.row a').forEach(a=>a.classList.toggle('off',!!v&&!v.includes(a.dataset.id)));
 if(v){const y=v.map(i=>R[i].y);$('#say').innerHTML=`${E(n)}が参加しているのは${v.length}枚です（${Math.min(...y)}年〜${Math.max(...y)}年）。${pid(n)?`<a href="#p-${pid(n)}">${E(n)}のページを見る</a>`:''}`}else if($('#say'))$('#say').textContent=''}
let turn=0;const FAIL='<p class="load stop" role="alert">情報を取得できませんでした。MusicBrainzが混み合っているか、通信が切れています。<button data-retry>もう一度試す</button></p>';
/* 届いた分だけ描き直す。読んでいる位置と開いた一覧は保つ */
function live(kind,id,draw,seen){const me=++turn,alive=()=>me===turn;note='';let cur,first=1,fresh=1;const paint=()=>{const y=scrollY,dk=x=>x.dataset.k||x.closest('section')?.querySelector('h2')?.textContent+x.className+(x.previousElementSibling?.tagName||''),op=new Set([...app.querySelectorAll('details[open]')].map(dk)),qv=$('#qv')?.value,qf=document.activeElement?.id==='qv';app.innerHTML=draw(id,cur)+FOOT;app.querySelectorAll('details').forEach(x=>x.open=!fresh&&op.has(dk(x)));fresh=0;if(qv&&$('#qv'))$('#qv').value=qv;if(qf)$('#qv')?.focus();trailEnd();scrollTo(0,y)};
 L.drop();sim=null;tapped=false;redraw=paint;again=null;
 if(kind==='person'){again=()=>{sim={};paint();const s=sim;L.similar(id,alive,x=>{if(alive()){s.d=x;paint()}}).catch(e=>{if(alive()&&!(e instanceof L.Gone)){s.err=1;if(s.d)s.d={...s.d,g:s.d.g||0};paint()}})};again()}else paint();
 L[kind](id,alive,d=>{if(!alive())return;cur=d;note='';if(first&&(kind!=='person'||nm(id,d.n))){first=0;seen(d)}paint()},()=>{if(alive()&&!note){note='<p class="load" role="status">MusicBrainzが混み合っています。もう少しお待ちください</p>';paint()}}).catch(e=>{if(alive()&&!(e instanceof L.Gone)){note=FAIL;paint()}})}
const FOOT='<footer class="foot">JAZZ ATLAS（仮称）の試作版です。<a href="#about">情報の出どころ</a></footer>';
const UU=/^[0-9a-f]{8}-[0-9a-f-]{27}$/;
function go(){const h=location.hash.slice(1)||'home',[k,...rest]=h.split('-');let id=rest.join('-'),t='JAZZ ATLAS 試作';turn++;redraw=again=wkk=lk=null;L.drop();scrollTo(0,0);
 if(k!=='p'&&k!=='r'){st.trail=[];st.why={};jump=null;save()}
 if(k==='r'&&recOf[id])id=recOf[id];
 if(k==='r'&&UU.test(id)){curAl=[];wload('album',id);live('album',id,album,d=>{curAl=d.c;for(const [i] of d.c)if(!qid(i)&&!qaOf[i])L.peek('p-'+i).then(p=>{if(p?.qa){qaOf[i]=p.qa;redraw?.()}});const by=d.c.map(c=>c[1]+c[2]).join('');step('r-'+id,d.t);if(d.y){st.al[id]={t:d.t,by,y:d.y};reg({...st.al[id],i:id});if(st.path.at(-1)!==id)st.path.push(id)}save();document.title=`${d.t} — ${by}`;if(wkk&&!wkk.name){wkk.name=by+' '+d.t;wput()}});nav(k,t);return}
 if(k==='p'&&UU.test(id)){lk=null;const kn=nm(id,seenN[id]);if(kn){saw(id,kn);step('p-'+id,kn)}wload('person',id,nm(id));live('person',id,person,d=>{const n=nm(id,d.n);if(n)saw(id,n);step('p-'+id,n);document.title=n;if(wkk&&!wkk.name){wkk.name=n;wput()}});lgo(id);nav(k,nm(id)||t);return}
 if(k==='r'&&R[id]){if(st.path.at(-1)!==id)st.path.push(id);step('r-'+id,R[id].t);app.innerHTML=rec(id);wload('album',R[id].mb,R[id].by+' '+R[id].t);t=`${R[id].t} — ${R[id].by}`}
 else if(k==='find'){app.innerHTML=find()}
 else if(k==='t'&&id==='mine'){app.innerHTML=mine();t='あなた専用の特集';mineLoad()}
 else if(k==='t'&&FEAT.some(f=>f.id===id)){const f=FEAT.find(x=>x.id===id);app.innerHTML=feat(f);t=f.t}
 else if(k==='t'&&C.tours.some(x=>x.id===id)){app.innerHTML=tour(id);t=C.tours.find(x=>x.id===id).t}
 else if(k==='read'){tvn=-1;app.innerHTML=read();t='読み物'}
 else if(k==='books'){if(id)bkk='';app.innerHTML=books();t='本棚'}
 else if(k==='wall')app.innerHTML=wall();else if(k==='tours')app.innerHTML=tours();else if(k==='cut'){app.innerHTML=cut();plot();cutFill()}else if(k==='about')app.innerHTML=about();else{tvn=-1;app.innerHTML=home();recLoad()}
 app.insertAdjacentHTML('beforeend',FOOT);trailEnd();nav(k==='books'?'read':k,t);if(k==='books'&&id)$('#b-'+CSS.escape(id))?.scrollIntoView()}
function nav(k,t){document.title=t;document.querySelectorAll('#top nav a').forEach(a=>a.getAttribute('href')==='#'+k?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));app.focus({preventScroll:true})}
/* 打ち終えて0.6秒で問い合わせる */
let ty;app.addEventListener('input',e=>{if(e.target.id!=='fq')return;const v=e.target.value.trim(),me=++turn,alive=()=>me===turn,put=(o,er)=>{if(alive()&&$('#fr'))$('#fr').innerHTML=hits(v,o,er)};clearTimeout(ty);put();if(v.length>1)ty=setTimeout(()=>L.search(v,alive,put).catch(x=>{if(!(x instanceof L.Gone))put({a:[]},FAIL)}),600)});
/* アプリへ移る前に確実に終わるよう、同期のコピーを使う */
const copy=t=>{const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;top:0;opacity:0';document.body.append(a);a.select();let ok=false;try{ok=document.execCommand('copy')}catch{}a.remove();return ok};
app.addEventListener('click',e=>{const tb=e.target.closest('[data-tr]');if(tb&&wkk){delete wkk.ja[tb.dataset.tr];wtr(tb.dataset.tr,1);wput();return}const pl2=e.target.closest('a[href^="#p-"]');if(pl2&&!pl2.closest('.trail')&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey)jump={from:location.hash.slice(1)||'home',to:pl2.getAttribute('href').slice(1),role:pl2.closest('.ppl li')?.querySelector('small')?.textContent.replace(/　（.*$/,'')||'',c:curAl,tr:[...st.trail]};
 const l=e.target.closest('a[data-copy]');if(l)copy(l.dataset.copy);const b=e.target.closest('button');if(!b)return;
 if(b.id==='open'){const a=$('#ans'),o=a.hidden;a.hidden=!o;b.setAttribute('aria-expanded',o);b.textContent=o?'答えを閉じる':'答えを見る'}
 else if('retry' in b.dataset){const f=$('#fq');f?f.dispatchEvent(new Event('input',{bubbles:true})):go()}
 else if(b.dataset.fav){const i=b.dataset.fav,on=st.fav.some(f=>f[0]===i);st.fav=on?st.fav.filter(f=>f[0]!==i):[[i,b.dataset.name],...st.fav];save();b.outerHTML=star(i,b.dataset.name)}
 else if('wk' in b.dataset)wkk&&wload(wkk.kind,wkk.id,wkk.name)
 else if('qp' in b.dataset){const go2=t=>{$('#qv').value=t;document.querySelector('[data-qs]').click()},no=()=>{$('#qm').textContent='コピーした内容を読み取れませんでした。下の欄に貼り付けてください。'};navigator.clipboard?.readText?navigator.clipboard.readText().then(go2,no):no()}
 else if(b.dataset.tab){st.tab=b.dataset.tab;tapped=true;save();redraw?.()}
 else if('again' in b.dataset)again?.()
 else if(b.dataset.qs){const al=b.dataset.kind==='album',q=(al?qalb:qnum)($('#qv').value);if(q){st.qa[b.dataset.qs]=q;save();go()}else $('#qm').textContent=`${al?'アルバム':'アーティスト'}のリンクではないようです。Qobuzの${al?'アルバム':'アーティスト'}ページのリンクを貼り付けてください。`}
 else if(b.dataset.qx){delete st.qa[b.dataset.qx];save();go()}
 else if(b.dataset.n)light(b.dataset.n);
 else if(b.dataset.k){const d=b.parentElement.dataset.r;st.r[d]===b.dataset.k?delete st.r[d]:st.r[d]=b.dataset.k;save();b.parentElement.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',st.r[d]===x.dataset.k));if(location.hash==='#cut')cutPut()}
 else if(b.id==='keep'){const t=C.tours.find(x=>'#t-'+x.id===location.hash);for(const [i] of t.s)if(st.path.at(-1)!==i)st.path.push(i);save();cutTab='r';location.hash='cut'}
 else if('tk'in b.dataset){tk=b.dataset.tk;const y=scrollY;app.innerHTML=tours()+FOOT;scrollTo(0,y)}
 else if('tv'in b.dataset){let n;do n=Math.floor(Math.random()*TV.length);while(n===tvn||TV.length>1&&tvn<0&&n===today());tvn=n;$('#tvb').outerHTML=tvBox();$('[data-tv]')?.focus({preventScroll:true})}
 else if('tvk'in b.dataset||'bkk'in b.dataset){const y=scrollY;if('tvk'in b.dataset){tvk=b.dataset.tvk;app.innerHTML=read()+FOOT}else{bkk=b.dataset.bkk;app.innerHTML=books()+FOOT}scrollTo(0,y)}
 else if(b.dataset.bm){const i=b.dataset.b,v=b.dataset.bm;st.bk[i]===v?delete st.bk[i]:st.bk[i]=v;save();b.parentElement.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',st.bk[i]===x.dataset.bm));for(const k of['want','done']){const c=$(`[data-bkk=${k}]`);if(c)c.textContent=c.textContent.replace(/\d+/,BS.filter(x=>st.bk[x.id]===k).length)}}
 else if(b.dataset.ct){cutTab=b.dataset.ct;cutPut()}
 else if(b.dataset.unsee){const i=b.dataset.unsee;st.vis=st.vis.filter(x=>x!==i);delete st.va[i];save();cutPut()}
 else if(b.dataset.skip){st.skip=[...st.skip.filter(i=>i!==b.dataset.skip),b.dataset.skip].slice(-500);save();recPut()}
 else if('unskip'in b.dataset){st.skip=[];save();recPut()}
 else if('rec'in b.dataset)recLoad();
 else if('mineAgain'in b.dataset)mineLoad();
 else if('mine'in b.dataset){mineF=b.dataset.mine;mineS=0;minePut();mineLoad()}
 else if(b.dataset.bk){const k=b.dataset.bk;
  if(k==='save'){const f=bkFile('json'),a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9e3);bkDone();say(`<p>「${E(f.name)}」を保存しました。端末の「ダウンロード」に入っています。</p>`)}
  else if(k==='share')navigator.share({files:[bkFile('txt')],title:'JAZZ ATLASのバックアップ'}).then(()=>{bkDone();say('<p>ファイルを渡しました。送り先に保存されているか確かめてください。</p>')}).catch(e=>{if(e.name!=='AbortError')say('<p>送れませんでした。「この端末に保存する」を使ってください。</p>')});
  else if(k==='do'&&pend){try{localStorage.setItem(OLD,JSON.stringify(st))}catch{}bkSet(pend.st);pend=null;go();$('#bk')?.scrollIntoView();say('<p>記録を戻しました。</p>')}
  else if(k==='no'){pend=null;say('')}
  else if(k==='undo'){try{const o=JSON.parse(localStorage.getItem(OLD));if(o){bkSet({...blank(),...o});localStorage.removeItem(OLD)}}catch{}go();$('#bk')?.scrollIntoView();say('<p>戻す前の記録に戻しました。</p>')}}
 else if(b.id==='reset'){if(!confirm('アーティストとアルバムの履歴、アルバムの評価をすべて消します。元に戻せません。よろしいですか？'))return;for(const i in st.al)delete R[i];st={...blank(),fav:st.fav,qa:st.qa,skip:st.skip,bk:st.bk};save();go()}});
app.addEventListener('change',e=>{if(e.target.id!=='bf')return;const f=e.target.files[0];e.target.value='';if(!f)return;(f.size>5e6?Promise.reject(new Error('size')):f.text()).then(t=>{pend=bkRead(t);const n=pend.st;say(`<p><b>${pend.at?day(pend.at)+'に書き出した記録です。':'書き出した日がわからない記録です。'}</b><br>開いたアーティスト${n.vis.length}人、アルバム${new Set(n.path).size}枚、お気に入り${n.fav.length}人、登録したQobuzのリンク${Object.keys(n.qa).length}件、本の印${Object.keys(n.bk).length}冊が入っています。</p><div class="acts"><button class="btn" data-bk="do">この内容に置き換える</button><button class="btn alt" data-bk="no">やめる</button></div>`)}).catch(()=>{pend=null;say('<p>このファイルは読み込めませんでした。JAZZ ATLASで書き出したファイルを選んでください。</p>')})});
/* オフライン */
const net=()=>{let x=$('#off');if(navigator.onLine===false){if(!x){x=document.createElement('p');x.id='off';x.setAttribute('role','status');x.textContent='オフラインです。前に見た内容を表示しています。';document.querySelector('#top').after(x)}}else x?.remove()};
addEventListener('offline',net);addEventListener('online',()=>{net();if($('[data-retry]'))go()});net();
navigator.storage?.persist?.().catch(()=>{});
if('serviceWorker'in navigator&&(location.hostname!=='localhost'||/[?&]sw/.test(location.search)))navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).catch(()=>{});
addEventListener('hashchange',go);let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(plot,120)});
window.ATLAS={R,edges,nb,next,near,get st(){return st}};save();go();
}
