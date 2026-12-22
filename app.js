{
const C=window.CONTENT,F=window.FACTS.records,S=window.FACTS.summary,$=s=>document.querySelector(s),app=$('#app');
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const R={};for(const id in C.records)if(F[id]?.t)R[id]={id,...C.records[id],...F[id]};
const ids=Object.keys(R),byYear=ids.slice().sort((a,b)=>R[b].y-R[a].y||(a<b?-1:1));
/* ---- つながり。人=自動計算、それ以外=content.js ---- */
const pl={};for(const id of ids)for(const p of R[id].people)(pl[p.n]??=[]).push(id);
const LABEL={人:'同じ演奏者',標本:'音を引用',曲:'同じ曲・作者',証言:'記録された言葉',場:'同じ時・場所',耳:'耳の見立て'};
const edges=[];
{const m={};for(const n in pl){const v=pl[n];for(let i=0;i<v.length;i++)for(let j=i+1;j<v.length;j++)(m[v[i]+'|'+v[j]]??=[]).push(n)}
 for(const k in m){const [a,b]=k.split('|');edges.push({a,b,k:'人',who:m[k]})}
 for(const [a,b,k,x,src] of C.links)if(R[a]&&R[b])edges.push({a,b,k,x,src:src||[]})}
const nb=id=>edges.filter(e=>e.a===id||e.b===id).map(e=>({...e,to:e.a===id?e.b:e.a}));
const both=(a,b)=>nb(a).filter(e=>e.to===b).sort((x,y)=>(x.k==='耳')-(y.k==='耳')||(x.k==='人')-(y.k==='人'));
const txt=e=>e.k==='人'?`${e.who.slice(0,3).join('、')}${e.who.length>3?` ほか${e.who.length-3}人`:''}が、どちらの盤にもいる。`:e.x;
/* ---- 人。中身は開いたときに LIVE（MusicBrainz）から取る。ここに持つのは番号だけ ---- */
const L=window.LIVE,IDS=window.FACTS.ids,JA=window.FACTS.ja,pid=n=>IDS[n]||null,recOf={},nameOf=Object.fromEntries(Object.entries(IDS).map(([n,i])=>[i,n]));
for(const id of ids){recOf[R[id].mb]=id;for(const [i,n] of R[id].c||[])nameOf[i]??=n}
const who=(n,i)=>i&&!L.VA.has(i)?`<a href="#p-${i}">${E(nameOf[i]||n)}</a>`:E(n),nm=(i,n)=>nameOf[i]||n;
const been=i=>st.vis.includes(i);
/* ---- 保存（この端末のみ） ---- */
const KEY='jazz-atlas-1',FAV=['Nujabes','Shing02','Bill Evans','Alfa Mist','Robert Glasper','Keith Jarrett','Ashley Henry','Uyama Hiroto'],blank=()=>({path:[],r:{},trail:[],vis:[],nm:{},al:{},qa:{},fav:FAV.map(n=>[pid(n),n])});let st=blank();
/* 自分で開いた盤は R に加え、断面にも載せる */
const reg=a=>{R[a.i]??={id:a.i,t:a.t,by:a.by,y:a.y,mb:a.i,people:[],ja:'',live:1}};
try{const v=JSON.parse(localStorage.getItem(KEY));if(v&&Array.isArray(v.path)){st={...st,...v};for(const i in st.al)reg({...st.al[i],i});st.path=st.path.filter(i=>R[i]);st.trail=st.trail.filter(k=>st.nm[k])}}catch{}
const step=(k,n)=>{st.nm[k]=n;const i=st.trail.indexOf(k);if(i>=0)st.trail.length=i;st.trail.push(k);st.trail=st.trail.slice(-30);for(const x in st.nm)if(!st.trail.includes(x))delete st.nm[x];save()};
const nameK=k=>k[0]==='p'?st.nm[k]:'『'+st.nm[k]+'』';
const trail=()=>{const now=location.hash.slice(1),l=st.trail.filter(k=>k!==now).slice(-5);return l.length?`<nav class="trail" aria-label="ここまでの道">${l.map(k=>`<a href="#${k}">${E(nameK(k))}</a>`).join('<i>→</i>')}<i>→</i><b>いまここ</b></nav>`:''};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch{}$('#n').textContent=new Set(st.path).size||''};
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
const qFind=(...x)=>qlink('search/'+qurl(...x),'https://www.qobuz.com/jp-ja/search/albums/'+qurl(...x));
/* 人は番号がわかればアプリのアーティストページへ直行。順に：自分で貼った番号、確認済みの表、MusicBrainzの登録 */
const qnum=u=>(/qobuz\.com\/(?:[^\s?#]*\/)?(?:interpreter\/[^\/\s?#]+|artist)\/(\d+)/.exec(u)||[])[1]||'';
const qid=(i,d)=>st.qa[i]||window.QOBUZ[i]||d?.qa||'';
const qslug=n=>n.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const qweb=n=>/^[\x00-\u024f\u2010-\u2019]+$/.test(n)&&qslug(n)?`https://www.qobuz.com/jp-ja/interpreter/${qslug(n)}/download-streaming-albums`:`https://www.qobuz.com/jp-ja/search/artists/${qurl(n)}`;
const qwho=(i,n,d)=>{const q=qid(i,d);return q?`<a class="btn" ${qlink('artist/'+q,'https://www.qobuz.com/jp-ja/interpreter/-/'+q)}>Qobuzで開く</a>`:`<a class="btn" ${qFind(n)}>Qobuzで探す</a>`};
const qset=(i,n,d)=>`<details class="qs"><summary>${qid(i,d)?'Qobuzで違う人が開くとき':'次からQobuzのこの人のページを直接開く'}</summary><ol><li><a href="${E(qweb(n))}" target="_blank" rel="noopener">Qobuzのページ</a>か、アプリの「シェア」で、この人のリンクをコピーする</li><li>ここに貼って保存する</li></ol><div class="qf"><input id="qv" type="text" inputmode="url" autocomplete="off" placeholder="https://open.qobuz.com/artist/…" aria-label="Qobuzのアーティストのリンク"><button class="btn" data-qs="${i}">保存する</button>${st.qa[i]?`<button class="btn alt" data-qx="${i}">貼ったリンクを消す</button>`:''}</div><p class="sub" id="qm" role="status"></p></details>`;
const qb=(r,alt='')=>`<a class="btn ${alt}" ${r.q?qAlbum(r.q):qFind(r.by,r.t)}>${r.q?'Qobuzで聴く':'Qobuzで探す'}</a>`;
const qn=r=>r.q?'Qobuzに商品ページがあることを確認済み（2026年12月）。日本での配信は開いて確かめてください。':'Qobuzでの配信は未確認です。検索を開きます。';
const react=id=>`<div class="react" data-r="${id}">${[['like','また聴く'],['later','あとで'],['no','いまは違う']].map(([k,l])=>`<button aria-pressed="${st.r[id]===k}" data-k="${k}">${l}</button>`).join('')}</div>`;
const lead=(r,h,extra)=>`<section class="band field" style="${col(r)}"><div class="in lead">${cov(r,500,1)}<div><span class="by">${r.c?r.c.map(([i,n,j])=>who(n,i)+E(j)).join(''):E(r.by)}</span><${h}>${E(r.t)}</${h}><p class="sub">${E(r.ja)}　${r.y}年${r.label?`　${E(r.label)}`:''}</p>${extra}</div></div></section>`;
/* ---- 画面 ---- */
const wk=()=>{const d=new Date();return Math.floor((d-new Date(2026,11,21))/6048e5)};
const WEEK=['easternsounds','sunrise','lowend','officium','maxbrown','exitsigns','displaced','scenery'].filter(i=>R[i]);
function home(){const r=R[WEEK[((wk()%WEEK.length)+WEEK.length)%WEEK.length]];
 return lead(r,'h1',`<p class="q" style="margin-top:28px">${E(C.records[r.id].q)}</p><div class="acts"><a class="btn" href="#r-${r.id}">この一枚を掘る</a></div><p class="sub">今週の一枚。毎週月曜に替わります。</p>`)
 +`<section class="band"><div class="in"><h2>好きな人から掘る</h2>${doors()}<p style="margin-top:20px"><a class="btn" style="--fi:#14130f;--f:#fff" href="#find">アーティストを探して加える</a></p></div></section>`+tours()+`<section class="band"><div class="in"><h2>足もとに、${ids.length}枚が埋まっている</h2><p class="prose" style="margin-top:12px">上ほど新しく、下ほど古い。名前を選ぶと、その人がいる盤だけが残ります。</p>${wallIn()}</div></section>`}
const tours=()=>`<section class="tl" aria-label="音楽の旅">${C.tours.map(t=>{const r=R[t.c];return`<a class="field" style="${col(r)}" href="#t-${t.id}"><div><h2>${E(t.t)}</h2><p style="margin-top:12px;max-width:26em">${E(t.d)}</p></div><div class="mini">${t.s.map(([i])=>cov(R[i])).join('')}</div></a>`}).join('')}</section>`;
const names=()=>Object.entries(pl).filter(([,v])=>v.length>2).sort((a,b)=>b[1].length-a[1].length).slice(0,14).map(x=>x[0]);
function wallIn(){const dec={};byYear.forEach(i=>(dec[Math.floor(R[i].y/10)*10]??=[]).push(i));
 return`<div class="chips" id="chips">${names().map(n=>`<button aria-pressed="false" data-n="${E(n)}">${E(n)}</button>`).join('')}</div><p class="say" id="say" aria-live="polite"></p>${Object.keys(dec).sort((a,b)=>b-a).map(d=>`<div class="str"><b>${d}</b><div class="row">${dec[d].map(i=>`<a href="#r-${i}" data-id="${i}">${cov(R[i])}<span class="cap">${E(R[i].t)}<br>${R[i].y}</span></a>`).join('')}</div></div>`).join('')}`}
const wall=()=>`<section class="band"><div class="in"><h1 style="font-size:clamp(32px,5vw,60px)">地層</h1><p class="prose" style="margin-top:12px">上ほど新しく、下ほど古い。名前を選ぶと、その人がいる盤だけが残ります。</p>${wallIn()}</div></section>`;
function rec(id){const r=R[id],m={};for(const e of nb(id))(m[e.to]??=[]).push(e);
 const D=Object.entries(m).map(([to,es])=>{es.sort((x,y)=>(x.k==='耳')-(y.k==='耳')||(x.k==='人')-(y.k==='人'));return{to,es,y:R[to].y}}).sort((a,b)=>b.y-a.y||(a.es[0].k==='耳')-(b.es[0].k==='耳'));
 const door=d=>`<a class="door" href="#r-${d.to}">${cov(R[d.to])}<div>${tag(d.es[0].k)}<span class="yr">${d.y}</span><span class="t">${E(R[d.to].t)}</span><span class="sub">${E(R[d.to].by)}</span>${d.es.slice(0,2).map(e=>`<p>${E(txt(e))}</p>`).join('')}</div></a>`;
 const up=D.filter(d=>d.y>r.y),eq=D.filter(d=>d.y===r.y),dn=D.filter(d=>d.y<r.y);
 const srcs=[...(r.src||[]),['MusicBrainz',`https://musicbrainz.org/release-group/${r.mb}`],...(r.wp?[['Wikipedia: '+r.wp.t,r.wp.u]]:[]),...nb(id).flatMap(e=>(e.src||[]).map(u=>[new URL(u).hostname.replace('www.','')+'（つながり）',u]))].filter((s,i,a)=>a.findIndex(x=>x[1]===s[1])===i);
 return trail()+lead(r,'h1',`<p class="q" style="margin-top:28px">${E(C.records[id].q)}</p><div class="acts">${qb(r)}<button class="btn alt" id="open" aria-expanded="false" aria-controls="ans">聴いたので、答えを見る</button></div><p class="sub">${qn(r)}</p><p class="ans" id="ans" hidden>${E(C.records[id].a)}</p>`)
 +`<section class="band"><div class="in two"><div><p class="note">${E(r.note)}</p><div class="ear"><h2 style="font-size:22px;margin-bottom:6px">耳の置きどころ</h2><p class="sub" style="margin-bottom:12px">ここは編集部の解釈です。違って聞こえたら、それが正解。</p><ul>${r.ear.map(([t,h])=>`<li><b>${E(t)}</b>${E(h)}</li>`).join('')}</ul></div><div style="margin-top:28px">${react(id)}</div></div>
 <div><h2 style="font-size:22px;margin-bottom:6px">この部屋にいた人</h2><p class="sub" style="margin-bottom:12px">名前を押すと、その人の作品と共演者へ進めます。</p><ul class="ppl">${r.people.map(p=>{const i=pid(p.n),n=(pl[p.n]||[]).length-1;return`<li>${i?`<a class="pn" href="#p-${i}">${E(p.n)}</a>`:`<span class="nm">${E(p.n)}</span>`}<i>${n?`ほか${n}枚`:''}</i><small>${E(p.role)}${p.m&&p.w?'':p.m||p.w?'　（典拠1件）':'　（下記典拠のみ）'}</small></li>`}).join('')}</ul><p class="srcs"><strong>典拠</strong><br>${srcs.map(([n,u])=>`<a href="${E(u)}" target="_blank" rel="noopener">${E(n)}</a>`).join('')}</p></div></div></section>
 <section class="band" style="padding-top:0"><div class="in"><h2>ここから掘る</h2><p class="prose" style="margin-top:10px">上へ行けば未来、下へ行けば過去。塗りの札は確認できた事実、点線の札は編集部の耳です。</p><div class="dig">${up.length?`<div class="layer"><h3>${up.length}枚、この上に積もった</h3><div class="doors">${up.map(door).join('')}</div></div>`:''}<div class="layer now">${r.y}　いまここ：${E(r.t)}</div>${eq.length?`<div class="layer"><h3>同じ年の地面</h3><div class="doors">${eq.map(door).join('')}</div></div>`:''}${dn.length?`<div class="layer"><h3>${dn.length}枚、この下に眠る</h3><div class="doors">${dn.map(door).join('')}</div></div>`:'<div class="layer"><h3>この下は、まだ掘られていません</h3><p class="prose">試作に入っている盤では、ここがいちばん深い地面です。</p></div>'}</div></div></section>`}
const alb=g=>`<li><b>${g.y||'―'}</b><div><a class="t" href="#r-${recOf[g.i]||g.i}">${E(g.t)}</a>${g.k?`<em>${g.k}</em>`:''}${recOf[g.i]?'<em class="has">解説あり</em>':''}<span class="cr">${g.c.map(([i,n,j])=>who(n,i)+E(j)).join('')}</span></div></li>`;
const list=(l,n=8)=>`<ul class="alb">${l.slice(0,n).map(alb).join('')}</ul>${l.length>n?`<details><summary>残り${l.length-n}作を見る</summary><ul class="alb">${l.slice(n).map(alb).join('')}</ul></details>`:''}`;
const pcard=(i,n,t)=>`<a href="#p-${i}"><strong>${E(nm(i,n))}</strong><p>${E(t)}</p></a>`;
const star=(i,n)=>{const on=st.fav.some(f=>f[0]===i);return`<button class="btn alt" data-fav="${i}" data-name="${E(n)}" aria-pressed="${on}">${on?'入口から外す':'入口に加える'}</button>`};
const RT={'member of band1':(a,b)=>`${a}は${b}のメンバー。`,'member of band0':(a,b)=>`${b}は${a}のメンバー。`,'collaboration1':(a,b)=>`${a}は${b}に参加。`,'collaboration0':(a,b)=>`${b}は${a}に参加。`,'teacher1':(a,b)=>`${a}は${b}の師。`,'teacher0':(a,b)=>`${a}は${b}に師事。`,'instrumental supporting musician1':(a,b)=>`${a}は${b}のサポート奏者。`,'instrumental supporting musician0':(a,b)=>`${b}は${a}のサポート奏者。`,'vocal supporting musician1':(a,b)=>`${a}は${b}のサポート歌手。`,'vocal supporting musician0':(a,b)=>`${b}は${a}のサポート歌手。`};
/* 次に掘る人：連名・参加・所属・解説つきの盤での同席を集める。訪ねた人は後ろへ */
function near(d){const m={},me=nm(d.id,d.n),at=(i,n)=>i===d.id||L.VA.has(i)?null:m[i]??={i,n,w:[],on:[],rel:'',room:[],s:0};
 for(const g of d.own)for(const [i,n] of g.c)at(i,n)?.w.push(g);for(const g of d.feat)for(const [i,n] of g.c)at(i,n)?.on.push(g);
 for(const [t,f,i,n] of d.rel){const x=RT[t+f];if(x){const e=at(i,n);if(e)e.rel=x(me,nm(i,n))}}
 for(const id of ids)if(R[id].people.some(p=>pid(p.n)===d.id))for(const p of R[id].people)if(pid(p.n))at(pid(p.n),p.n)?.room.push(id);
 const Y=g=>`『${g.t}』${g.y?`（${g.y}）`:''}`;
 return Object.values(m).map(e=>{const t=[];if(e.rel)t.push(e.rel);if(e.w.length)t.push(`連名の作品${Y(e.w[0])}${e.w.length>1?`ほか${e.w.length-1}作`:''}。`);if(e.on.length&&t.length<2)t.push(`${me}が、この人の${Y(e.on[0])}${e.on.length>1?`ほか${e.on.length-1}枚`:''}に参加。`);if(e.room.length&&t.length<2&&!t.join('').includes(R[e.room[0]].t))t.push(`『${R[e.room[0]].t}』で一緒。`);
  return{...e,t:t.join(''),s:Math.min(5,e.w.length*1.5+e.on.length)+(e.rel?2:0)+Math.min(3,e.room.length*1.5)-(been(e.i)?99:0)}}).sort((a,b)=>b.s-a.s)}
let note='';const load=`<p class="load" role="status">MusicBrainzに問い合わせています</p>`,status=d=>d?.full?'':note||load;
function person(id,d){const n=nm(id,d?.n||''),here=ids.filter(i=>R[i].people.some(p=>pid(p.n)===id)||(R[i].c||[]).some(c=>c[0]===id));
 d??={id,n,own:[],feat:[],rel:[]};const nx=near(d);let land='';try{land=d.cc&&d.cc.length===2&&!/^X/.test(d.cc)?new Intl.DisplayNames(['ja'],{type:'region'}).of(d.cc):''}catch{}
 const life=d.b0?(d.gr?`${d.b0}年結成`:`${d.b0}年生まれ`)+(d.b1?`、${d.b1}年${d.gr?'まで活動':'没'}`:''):'';
 return trail()+`<section class="band ph"><div class="in"><h1>${E(n||'　')}</h1><p class="sub">${E([land,life,d.dis].filter(Boolean).join('　'))}</p><div class="acts" style="margin-top:18px">${qwho(id,n,d)}${n?star(id,n):''}</div>${n?qset(id,n,d):''}${status(d)}</div></section>`
 +(nx.length?`<section class="band go"><div class="in"><h2>次に掘る人</h2><div class="pc">${nx.slice(0,6).map(e=>pcard(e.i,e.n,e.t)).join('')}</div>${nx.length>6?`<details><summary>ほか${nx.length-6}人</summary><div class="pc">${nx.slice(6,60).map(e=>pcard(e.i,e.n,e.t)).join('')}</div></details>`:''}</div></section>`:'')
 +(here.length?`<section class="band"><div class="in"><h2>解説つきの盤</h2><div class="row" style="margin-top:18px">${here.map(i=>`<a href="#r-${i}">${cov(R[i])}<span class="cap">${E(R[i].t)}<br>${R[i].y}</span></a>`).join('')}</div></div></section>`:'')
 +(d.own.length||d.feat.length||d.full?`<section class="band"><div class="in two even"><div><h2>本人の作品</h2>${d.own.length?`<p class="sub" style="margin-top:6px">盤を開くと、参加者を調べられます。</p>${list(d.own)}`:'<p class="prose">本人名義の作品は登録がありません。</p>'}${d.more?`<p class="sub">ほかに${d.more}作の登録があります。</p>`:''}</div><div>${d.feat.length?`<h2>ほかの人の作品に参加</h2>${list(d.feat)}`:''}</div></div><p class="sub in" style="margin-top:28px">いまMusicBrainzに登録されている情報です。抜けや誤りがあるかもしれません。<a href="https://musicbrainz.org/artist/${id}" target="_blank" rel="noopener">MusicBrainzで見る</a></p></section>`:'')}
const ROLE={piano:'ピアノ',bass:'ベース','double bass':'ダブルベース','electric bass guitar':'エレキベース','bass guitar':'ベース','drums (drum set)':'ドラム',drums:'ドラム',guitar:'ギター','electric guitar':'エレキギター','acoustic guitar':'アコースティックギター',saxophone:'サックス','tenor saxophone':'テナーサックス','alto saxophone':'アルトサックス','soprano saxophone':'ソプラノサックス','baritone saxophone':'バリトンサックス',trumpet:'トランペット',trombone:'トロンボーン',flugelhorn:'フリューゲルホルン',cornet:'コルネット',flute:'フルート',clarinet:'クラリネット','bass clarinet':'バスクラリネット',keyboard:'キーボード',synthesizer:'シンセサイザー',organ:'オルガン','Hammond organ':'ハモンドオルガン','Rhodes piano':'ローズピアノ','electric piano':'エレクトリックピアノ',percussion:'パーカッション',congas:'コンガ',vibraphone:'ヴィブラフォン',violin:'ヴァイオリン',viola:'ヴィオラ',cello:'チェロ',harp:'ハープ',tuba:'チューバ',vocal:'歌',vocals:'歌','lead vocals':'リードボーカル','background vocals':'コーラス',producer:'プロデュース',programming:'プログラミング',instrument:'演奏',performer:'演奏',conductor:'指揮','performing orchestra':'楽団',featured:'客演',rap:'ラップ',turntable:'ターンテーブル','turntable(s)':'ターンテーブル'};
function album(id,d){if(!d)return trail()+`<section class="band"><div class="in">${status()}</div></section>`;const by=d.c.map(c=>c[1]+c[2]).join(''),main=new Set(d.c.map(c=>c[0]));
 return trail()+`<section class="band field"><div class="in lead">${cov({mb:id,by,t:d.t},500,1)}<div><span class="by">${d.c.map(([i,n,j])=>who(n,i)+E(j)).join('')}</span><h1>${E(d.t)}</h1><p class="sub">${E([d.y?d.y+'年':'',d.label,d.k].filter(Boolean).join('　'))}</p><div class="acts" style="margin-top:22px">${d.q?`<a class="btn" ${qAlbum(d.q)}>Qobuzで聴く</a>`:`<a class="btn" ${qFind(d.c[0]?.[1]||'',d.t)}>Qobuzで探す</a>`}</div><p class="sub">${d.q?'Qobuzの商品ページが登録されています。日本での配信は開いて確かめてください。':'Qobuzでの配信は未確認です。検索を開きます。'}</p>${status(d)}</div></div></section>`
 +(d.full?`<section class="band"><div class="in two even"><div><h2>この部屋にいた人</h2>${d.p.length?`<p class="sub" style="margin:6px 0 12px">名前を押すと、その人へ進めます。</p><ul class="ppl">${d.p.slice(0,40).map(p=>`<li><a class="pn" href="#p-${p.i}">${E(nm(p.i,p.n))}</a><i></i><small>${E(p.r.map(x=>ROLE[x]||x).join('、'))}</small></li>`).join('')}</ul>`:`<p class="prose" style="margin-top:10px">参加者の登録がありません。名義の人へ進めます。</p><div class="pc">${d.c.filter(c=>!L.VA.has(c[0])).map(c=>pcard(c[0],c[1],'この盤の名義')).join('')}</div>`}</div><div><h2>曲</h2><ol class="tk">${(d.tr||[]).map(([t,c])=>`<li>${E(t)}${c.some(x=>!main.has(x[0]))?`<span class="cr">${c.map(([i,n,j])=>who(n,i)+E(j)).join('')}</span>`:''}</li>`).join('')}</ol></div></div><p class="sub in" style="margin-top:28px">いまMusicBrainzに登録されている情報です。この盤の解説はまだありません。<a href="https://musicbrainz.org/release-group/${id}" target="_blank" rel="noopener">MusicBrainzで見る</a></p></section>`:'')}
const nz=x=>x.normalize('NFKC').replace(/[・\s＝=]/g,'').toLowerCase();
const doors=()=>`<div class="pc">${st.fav.map(([i,n])=>pcard(i,n,been(i)?'訪ねたことがあります':'')).join('')}</div>`;
const find=()=>`<section class="band"><div class="in"><h1 style="font-size:clamp(32px,5vw,60px)">探す</h1><label for="fq" class="sub" style="display:block;margin:14px 0 6px">どんなアーティストや盤でも、その場で調べます</label><input id="fq" type="search" autocomplete="off" enterkeyhint="search" placeholder="例：Hiromi、上原ひろみ"><div id="fr" aria-live="polite">${hits('')}</div></div></section>`;
function hits(v,o,err){const q=nz(v);if(!q)return`<h2>あなたの入口</h2>${doors()}`;
 const lp=Object.keys(IDS).filter(n=>nz(n+' '+(JA[n]||'')).includes(q)).slice(0,6),rc=ids.filter(i=>nz(R[i].t+' '+R[i].ja+' '+R[i].by).includes(q)).slice(0,8),got=new Set(lp.map(pid)),A=(o?.a||[]).filter(x=>!got.has(x.i));
 const row=(i,n,t)=>`<li><div><a class="pn" href="#p-${i}">${E(n)}</a><small>${E(t)}</small></div>${star(i,n)}</li>`;
 return(lp.length||A.length?`<h2>人</h2><ul class="sr">${lp.map(n=>row(pid(n),n,'解説つきの盤に参加')).join('')}${A.map(x=>row(x.i,x.n,[x.cc,x.d].filter(Boolean).join('　'))).join('')}</ul>`:'')+(err||(!o?load:''))
 +(rc.length?`<h2>解説つきの盤</h2><div class="row" style="margin-top:14px">${rc.map(i=>`<a href="#r-${i}">${cov(R[i])}<span class="cap">${E(R[i].t)}<br>${R[i].y}</span></a>`).join('')}</div>`:'')+(o?.g?.length?`<h2>盤</h2><ul class="alb">${o.g.map(alb).join('')}</ul>`:'')+(o?.g&&!lp.length&&!A.length&&!rc.length&&!o.g.length?`<p class="prose" style="margin:20px 0">「${E(v)}」は見つかりませんでした。英語表記でも試してください。</p>`:'')}
function tour(id){const t=C.tours.find(x=>x.id===id),c=R[t.c];
 return`<section class="band field hero-t" style="${col(c)}"><div class="in" style="width:100%"><h1>${E(t.t)}</h1><p>${E(t.lead)}</p></div></section>`+t.s.map(([i,b],k)=>{const r=R[i],e=k?both(t.s[k-1][0],i)[0]:null;
 return`${k?`<div class="band" style="padding-block:20px"><div class="via">${e?tag(e.k)+`<span>${E(txt(e))}</span>`:`<span class="tag ear">編集部の橋</span><span>直接のつながりは確認していません。流れを聴くための並びです。</span>`}</div></div>`:''}<section class="band field" style="${col(r)}"><div class="stop">${cov(r,500)}<div><span class="by">${E(r.by)}　${r.y}</span><strong>${E(r.t)}</strong><p class="b">${E(b)}</p><div class="acts">${qb(r)}<a class="btn alt" href="#r-${i}">この盤を掘る</a></div><p class="sub">${r.q?'商品ページ確認済み':'配信は未確認'}</p></div></div></section>`}).join('')
 +`<section class="band"><div class="in"><h2>旅のつづき</h2><p class="prose" style="margin:10px 0 24px">この旅の盤を、あなたの断面に記録できます。</p><button class="btn" id="keep" style="--fi:#14130f;--f:#fff">5枚以上の道のりを断面に残す</button></div></section>`.replace('5枚以上の道のり',`${t.s.length}枚の道のり`)}
/* 次の一枚：近い・少し先・遠く。1件の評価で偏らないよう、起点は最近の3枚＋「また聴く」。「いまは違う」はその盤だけを外す */
function next(){const seen=new Set(st.path),no=new Set(ids.filter(i=>st.r[i]==='no')),seed=[...new Set([...st.path.slice(-3),...ids.filter(i=>st.r[i]==='like')])];if(!seed.length)return[];
 const dist=Object.fromEntries(seed.map(i=>[i,0])),q=[...seed],from={};while(q.length){const a=q.shift();for(const e of nb(a))if(!(e.to in dist)){dist[e.to]=dist[a]+1;from[e.to]=e;q.push(e.to)}}
 const free=ids.filter(i=>!seen.has(i)&&!no.has(i)),used=new Set(),out=[];
 const pick=(l,why,sc)=>{const p=l.filter(i=>!used.has(i)).sort((a,b)=>sc(b)-sc(a)||(a<b?-1:1))[0];if(p){used.add(p);out.push([p,...why(p)])}};
 const sy=seed.map(i=>R[i].y),far=i=>Math.min(...sy.map(y=>Math.abs(y-R[i].y)));
 pick(free.filter(i=>dist[i]===1),p=>['すぐ隣',txt(from[p])],i=>nb(i).filter(e=>seed.includes(e.to)&&e.k!=='耳').length);
 pick(free.filter(i=>dist[i]===2),p=>['もう一歩先',`『${R[from[p].a===p?from[p].b:from[p].a].t}』を経由して届く盤。${txt(from[p])}`],i=>nb(i).length);
 pick(free,p=>['遠い扉',`あなたの断面から${dist[p]===undefined?'つながりのない':`${dist[p]}枚`}${dist[p]===undefined?'':'離れた'}、${far(p)}年違いの一枚。気に入らなくても構いません。`],i=>(dist[i]??9)*20+far(i));
 return out}
function cut(){if(!st.path.length)return`<section class="band"><div class="in prose"><h1>わたしの断面</h1><p style="margin:18px 0 24px">盤を開くたび、通った年代がここに一本の線で残ります。まだ地面は掘られていません。</p><a class="btn" style="--fi:#14130f;--f:#fff" href="#r-${WEEK[0]}">今週の一枚から始める</a></div></section>`;
 const ys=st.path.map(i=>R[i].y),tot=ys.slice(1).reduce((s,y,k)=>s+Math.abs(y-ys[k]),0);
 return`<section class="band"><div class="in"><h1><span class="big">${tot}年</span>を、${new Set(st.path).size}枚で行き来した</h1><p class="prose" style="margin-top:14px">最も古い地面は${Math.min(...ys)}年、最も新しい地面は${Math.max(...ys)}年です。</p><svg id="plot" role="img" aria-label="通った盤と発売年の折れ線"></svg></div></section>
 <section class="band" style="background:var(--soft)"><div class="in"><h2>次の一枚を、三つの距離から</h2><div class="three">${next().map(([i,h,w])=>`<a href="#r-${i}"><h3>${h}</h3>${cov(R[i],250)}<div><span class="t">${E(R[i].t)}</span><span class="sub">${E(R[i].by)}　${R[i].y}</span><p>${E(w)}</p></div></a>`).join('')}</div></div></section>
 <section class="band"><div class="in"><h2 style="margin-bottom:18px">歩いた順</h2><ol class="log">${st.path.map((i,k)=>`<li>${cov(R[i])}<div><a href="#r-${i}"><strong class="lat">${E(R[i].t)}</strong></a><br><span class="sub">${E(R[i].by)}　${R[i].y}${k&&both(st.path[k-1],i)[0]?`　← ${LABEL[both(st.path[k-1],i)[0].k]}`:''}</span></div>${react(i)}</li>`).join('')}</ol><p style="margin-top:28px"><button class="btn alt" id="reset">断面を消して最初から</button></p></div></section>`}
function plot(){const s=$('#plot');if(!s)return;const w=s.clientWidth,sm=w<600,h=sm?420:480,z=sm?34:54,p=st.path.slice(-(sm?9:18)),ys=p.map(i=>R[i].y),a=Math.min(...ys,1958)-2,b=Math.max(...ys,2020)+2,L=46,x=k=>p.length<2?(w+L)/2:L+z/2+k*(w-L-z)/(p.length-1),y=v=>z/2+(b-v)/(b-a)*(h-z);
 s.setAttribute('viewBox',`0 0 ${w} ${h}`);s.style.height=h+'px';let o='';for(let d=Math.ceil(a/10)*10;d<=b;d+=10)o+=`<line x1="${L}" x2="${w}" y1="${y(d)}" y2="${y(d)}" stroke="#14130f" stroke-opacity=".18"/><text x="0" y="${y(d)+4}">${d}</text>`;
 for(let k=1;k<p.length;k++){const e=both(p[k-1],p[k])[0];o+=`<line x1="${x(k-1)}" y1="${y(ys[k-1])}" x2="${x(k)}" y2="${y(ys[k])}" stroke="#14130f" stroke-width="3" ${!e||e.k==='耳'?'stroke-dasharray="3 7"':''}/>`}
 p.forEach((i,k)=>{const r=R[i];o+=`<a href="#r-${i}"><title>${E(r.by)}『${E(r.t)}』${r.y}</title><rect x="${x(k)-z/2}" y="${y(r.y)-z/2}" width="${z}" height="${z}" fill="${r.col?.bg||'#d9d4c7'}"/>${src(r,250)?`<image href="${src(r,250)}" x="${x(k)-z/2}" y="${y(r.y)-z/2}" width="${z}" height="${z}"/>`:''}</a>`});s.innerHTML=o}
const about=()=>`<section class="band"><div class="in"><h1>この地層の典拠</h1><div class="facts"><p><b class="big">${ids.length}</b>実在する盤</p><p><b class="big">${S.credits}</b>参加クレジット</p><p><b class="big">${Math.round(S.confirmedByTwo/S.credits*100)}%</b>二つの資料で一致</p><p><b class="big">${S.qobuzDirect}</b>Qobuzの商品ページを確認</p></div><div class="prose"><h3>事実と耳を混ぜない</h3><p>「同じ演奏者」「音を引用」「同じ曲・作者」「記録された言葉」「同じ時・場所」は資料で確認したつながりです。「耳の見立て」はAIを含む編集部の解釈で、影響関係の証拠ではありません。</p><h3>人のページと、解説のない盤</h3><p>開くたびにMusicBrainzへ問い合わせ、結果をこの端末に30日控えます。連名、客演、所属、演奏の登録にもとづくつながりで、こちらでは一件ずつ確かめていません。</p><h3>参加者の照合</h3><p>主要な演奏者はMusicBrainzと英語版Wikipediaの両方に当たりました。片方でしか確認できない名前には、その旨を添えています。これは試作のための簡易な照合で、原盤のクレジットとは照合していません。</p><h3>ジャケット</h3><p>画像はCover Art Archive（Internet Archive）から直接表示しています。著作権は各権利者にあります。このアプリには画像を保存していません。</p><h3>Qobuz</h3><p>商品ページのURLはMusicBrainzの登録リンクと検索エンジンの結果で確認したものです。音源の有無や音質は国によって異なります。未確認の盤は検索ページへ案内します。Qobuzはこの試作に関わっていません。</p><h3>基本データ</h3><p>盤・演奏者・発売年はMusicBrainz（CC0）。取得日は${E(window.FACTS.date)}です。</p></div></div></section>`;
/* ---- 動き ---- */
function light(n){const b=[...document.querySelectorAll('#chips button')],on=n&&b.find(x=>x.dataset.n===n&&x.getAttribute('aria-pressed')!=='true');b.forEach(x=>x.setAttribute('aria-pressed',x===on));
 const v=on?pl[n]:null;document.querySelectorAll('.row a').forEach(a=>a.classList.toggle('off',!!v&&!v.includes(a.dataset.id)));
 if(v){const y=v.map(i=>R[i].y);$('#say').innerHTML=`${E(n)}は、この地層の${v.length}枚に、${Math.min(...y)}年から${Math.max(...y)}年まで現れます。${pid(n)?`<a href="#p-${pid(n)}">${E(n)}をさらに掘る</a>`:''}`}else if($('#say'))$('#say').textContent=''}
let turn=0;const FAIL='<p class="load stop" role="alert">MusicBrainzから取得できませんでした。混み合っているか、通信が切れています。<button data-retry>もう一度試す</button></p>';
/* 届いた分だけ描き直す。読んでいる位置と開いた一覧は保つ */
function live(kind,id,draw,seen){const me=++turn,alive=()=>me===turn;note='';let cur,first=1;const paint=()=>{const y=scrollY,op=[...app.querySelectorAll('details')].map(x=>x.open),qv=$('#qv')?.value,qf=document.activeElement?.id==='qv';app.innerHTML=draw(id,cur)+FOOT;app.querySelectorAll('details').forEach((x,i)=>x.open=!!op[i]);if(qv&&$('#qv'))$('#qv').value=qv;if(qf)$('#qv')?.focus();scrollTo(0,y)};
 paint();L[kind](id,alive,d=>{if(!alive())return;cur=d;note='';if(first){first=0;seen(d)}paint()},()=>{if(alive()&&!note){note='<p class="load" role="status">MusicBrainzが混み合っています。順番を待っています</p>';paint()}}).catch(e=>{if(alive()&&!(e instanceof L.Gone)){note=FAIL;paint()}})}
const FOOT='<footer class="foot">JAZZ ATLAS（仮称）構想試作。盤の情報は実在の資料に基づき、解釈は区別して表示しています。<a href="#about">典拠と確かめ方</a></footer>';
const UU=/^[0-9a-f]{8}-[0-9a-f-]{27}$/;
function go(){const h=location.hash.slice(1)||'home',[k,...rest]=h.split('-');let id=rest.join('-'),t='JAZZ ATLAS 試作';turn++;scrollTo(0,0);
 if(k==='r'&&recOf[id])id=recOf[id];
 if(k==='r'&&UU.test(id)){live('album',id,album,d=>{const by=d.c.map(c=>c[1]+c[2]).join('');step('r-'+id,d.t);if(d.y){st.al[id]={t:d.t,by,y:d.y};reg({...st.al[id],i:id});if(st.path.at(-1)!==id)st.path.push(id)}save();document.title=`${d.t} — ${by}`});nav(k,t);return}
 if(k==='p'&&UU.test(id)){live('person',id,person,d=>{const n=nm(id,d.n);if(!been(id))st.vis=[...st.vis,id].slice(-300);step('p-'+id,n);document.title=n});nav(k,nameOf[id]||t);return}
 if(k==='r'&&R[id]){if(st.path.at(-1)!==id)st.path.push(id);step('r-'+id,R[id].t);app.innerHTML=rec(id);t=`${R[id].t} — ${R[id].by}`}
 else if(k==='find'){app.innerHTML=find()}
 else if(k==='t'&&C.tours.some(x=>x.id===id)){app.innerHTML=tour(id);t=C.tours.find(x=>x.id===id).t}
 else if(k==='wall')app.innerHTML=wall();else if(k==='tours')app.innerHTML=tours();else if(k==='cut'){app.innerHTML=cut();plot()}else if(k==='about')app.innerHTML=about();else app.innerHTML=home();
 app.insertAdjacentHTML('beforeend',FOOT);nav(k,t)}
function nav(k,t){document.title=t;document.querySelectorAll('nav a').forEach(a=>a.getAttribute('href')==='#'+k?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));app.focus({preventScroll:true})}
/* 打ち終えて0.6秒で問い合わせる */
let ty;app.addEventListener('input',e=>{if(e.target.id!=='fq')return;const v=e.target.value.trim(),me=++turn,alive=()=>me===turn,put=(o,er)=>{if(alive()&&$('#fr'))$('#fr').innerHTML=hits(v,o,er)};clearTimeout(ty);put();if(v.length>1)ty=setTimeout(()=>L.search(v,alive,put).catch(x=>{if(!(x instanceof L.Gone))put({a:[]},FAIL)}),600)});
app.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.id==='open'){const a=$('#ans'),o=a.hidden;a.hidden=!o;b.setAttribute('aria-expanded',o);b.textContent=o?'答えを閉じる':'聴いたので、答えを見る'}
 else if('retry' in b.dataset){const f=$('#fq');f?f.dispatchEvent(new Event('input',{bubbles:true})):go()}
 else if(b.dataset.fav){const i=b.dataset.fav,on=st.fav.some(f=>f[0]===i);st.fav=on?st.fav.filter(f=>f[0]!==i):[[i,b.dataset.name],...st.fav];save();b.outerHTML=star(i,b.dataset.name)}
 else if(b.dataset.qs){const q=qnum($('#qv').value);if(q){st.qa[b.dataset.qs]=q;save();go()}else $('#qm').textContent='アーティストのリンクではないようです。アドレスに interpreter か artist と、番号が入っているものを貼ってください。'}
 else if(b.dataset.qx){delete st.qa[b.dataset.qx];save();go()}
 else if(b.dataset.n)light(b.dataset.n);
 else if(b.dataset.k){const d=b.parentElement.dataset.r;st.r[d]===b.dataset.k?delete st.r[d]:st.r[d]=b.dataset.k;save();b.parentElement.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',st.r[d]===x.dataset.k));if(location.hash==='#cut'){const y=scrollY;app.innerHTML=cut();plot();scrollTo(0,y)}}
 else if(b.id==='keep'){const t=C.tours.find(x=>'#t-'+x.id===location.hash);for(const [i] of t.s)if(st.path.at(-1)!==i)st.path.push(i);save();location.hash='cut'}
 else if(b.id==='reset'){for(const i in st.al)delete R[i];st={...blank(),fav:st.fav,qa:st.qa};save();go()}});
addEventListener('hashchange',go);let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(plot,120)});
window.ATLAS={R,edges,nb,next,near,get st(){return st}};save();go();
}
