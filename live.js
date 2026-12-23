/* MusicBrainzへその場で問い合わせる層。毎秒1回以下・直列。混雑(503)は待って再試行。結果は端末に30日控える */
window.LIVE=(()=>{
const B='https://musicbrainz.org/ws/2/',GAP=1100,KEEP=30*864e5,VA=new Set(['89ad4ac3-39f7-470e-963a-56509c546377','125ec42a-7229-4250-afc5-e057484327fe']);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
/* 控え：IndexedDB。使えない環境ではメモリだけ */
const mem=new Map();let dbp;const db=()=>dbp??=new Promise(r=>{try{const q=indexedDB.open('jazz-atlas',1);q.onupgradeneeded=()=>q.result.createObjectStore('c');q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)}catch{r(null)}});
const load=async k=>{if(mem.has(k))return mem.get(k);const d=await db();if(!d)return;return new Promise(r=>{try{const q=d.transaction('c').objectStore('c').get(k);q.onsuccess=()=>{if(q.result)mem.set(k,q.result);r(q.result)};q.onerror=()=>r()}catch{r()}})};
const keep=async(k,v)=>{mem.set(k,v);const d=await db();try{d?.transaction('c','readwrite').objectStore('c').put(v,k)}catch{}};
/* 順番待ち。画面を移ったら、前の画面のための問い合わせは捨てる */
let line=Promise.resolve(),last=0;const stats={req:0,busy:0};
class Gone extends Error{}
let now=null;const drop=()=>{if(now&&!now.alive())now.c.abort()};
const get=(path,alive,onBusy)=>{const job=line.then(async()=>{for(let n=0;n<14;n++){if(!alive())throw new Gone();await wait(Math.max(0,GAP-(Date.now()-last)));if(!alive())throw new Gone();last=Date.now();stats.req++;
  const c=new AbortController(),t=setTimeout(()=>c.abort(),20000);now={c,alive};
  try{const r=await fetch(B+path+(path.includes('?')?'&':'?')+'fmt=json',{signal:c.signal});if(r.ok)return await r.json();if(r.status!==503&&r.status<500)throw Object.assign(new Error('HTTP '+r.status),{fatal:1})}catch(e){if(e.fatal)throw e}finally{clearTimeout(t);now=null}
  if(!alive())throw new Gone();stats.busy++;if(n>1)onBusy?.(n);await wait(Math.min(4000,300*n))}throw new Error('busy')});line=job.catch(()=>{});return job};
const cr=x=>(x['artist-credit']||[]).map(a=>[a.artist.id,a.name||a.artist.name,a.joinphrase||'']);
const kind=g=>{const s=g['secondary-types']||[];return s.some(x=>/Compilation|DJ-mix/.test(x))?'編集盤':s.includes('Live')?'ライブ':g['primary-type']==='EP'?'EP':g['primary-type']==='Single'?'シングル':''};
const talk=g=>(g['secondary-types']||[]).some(x=>/Interview|Audio|Spoken/.test(x));
const rg=(g,c)=>({i:g.id,t:g.title,y:+(g['first-release-date']||'').slice(0,4)||0,k:kind(g),c});
const sort=l=>{const s=new Set();return l.filter(g=>{const k=g.t.toLowerCase()+'|'+g.k+'|'+(g.c[0]||[])[0];return s.has(k)?0:s.add(k)}).sort((a,b)=>b.y-a.y)};
/* 人：届いたところから順に渡す */
async function person(id,alive,show,busy){const k='p-'+id;let d=await load(k);if(d?.full){show(d);if(Date.now()-d.at<KEEP&&d.qa!=null)return}
 d={id,n:d?.n||'',got:d?.got||d?.full,own:d?.own||[],feat:d?.feat||[],rel:d?.rel||[],at:Date.now()};
 const q=`release-group?artist=${id}&limit=100&inc=artist-credits&release-group-status=website-default`;let o=await get(q,alive,busy),l=o['release-groups'],n=o['release-group-count'];
 if(n>100){const al=await get(q+'&type=album',alive,busy);const s=new Set(l.map(g=>g.id));l=l.concat(al['release-groups'].filter(g=>!s.has(g.id)))}
 d.own=sort(l.filter(g=>!talk(g)).map(g=>rg(g,cr(g))).filter(g=>!g.c.some(c=>VA.has(c[0]))));d.more=Math.max(0,n-l.length);d.got=1;d.n||=l.flatMap(cr).find(c=>c[0]===id)?.[1]||'';show(d);
 const a=await get(`artist/${id}?inc=artist-rels+url-rels`,alive,busy);Object.assign(d,{n:a.name,cc:a.country||'',b0:(a['life-span']?.begin||'').slice(0,4),b1:(a['life-span']?.end||'').slice(0,4),gr:a.type==='Group',dis:a.disambiguation||'',qa:(a.relations||[]).map(r=>/qobuz\.com\/(?:.*\/)?(?:interpreter\/[^\/]+|artist)\/(\d+)/.exec(r.url?.resource||'')?.[1]).find(Boolean)||'',rel:(a.relations||[]).filter(r=>r.artist).map(r=>[r.type,r.direction==='forward'?1:0,r.artist.id,r.artist.name])});show(d);
 const t=await get(`release?track_artist=${id}&status=official&limit=100&inc=release-groups+artist-credits`,alive,busy),m={};
 for(const r of t.releases){const g=r['release-group'],c=cr(r);if(g&&!talk(g)&&!c.some(x=>VA.has(x[0])||x[0]===id)&&!m[g.id])m[g.id]=rg(g,c)}
 d.feat=sort(Object.values(m));d.featMore=Math.max(0,t['release-count']-t.releases.length);d.full=1;await keep(k,d);show(d)}
/* 盤：参加者がいちばん詳しい版を選ぶ */
const PERF=/^(instrument|vocal|performer|performing orchestra|conductor|producer|programming)$/;
async function album(id,alive,show,busy){const k='a-'+id;let d=await load(k);if(d){show(d);if(Date.now()-d.at<KEEP&&(d.q||d.qx))return}
 const g=await get(`release-group/${id}?inc=artist-credits+url-rels`,alive,busy);d={id,...rg(g,cr(g)),at:Date.now()};show(d);
 const x=await get(`release?release-group=${id}&status=official&limit=6&inc=recordings+artist-credits+artist-rels+recording-level-rels+recording-rels+labels+url-rels`,alive,busy);
 const rels=r=>[...(r.relations||[]).map(y=>[y,0]),...(r.media||[]).flatMap(m=>(m.tracks||[]).flatMap(t=>(t.recording?.relations||[]).map(y=>[y,t.position]))) ].filter(([y])=>y.artist&&PERF.test(y.type)),R=x.releases.map(r=>[r,rels(r)]).sort((a,b)=>b[1].length-a[1].length);
 const p={};if(R[0]){const [r,l]=R[0];for(const [y] of l){const e=p[y.artist.id]??={i:y.artist.id,n:y.artist.name,r:new Set(),c:0};e.c++;for(const z of y.attributes?.length?y.attributes:[y.type])if(!/^(guest|additional|solo|minor)$/.test(z))e.r.add(z)}
  const main=new Set(d.c.map(c=>c[0]));for(const m of r.media||[])for(const t of m.tracks||[])for(const [i,n] of cr(t))if(!main.has(i)&&!VA.has(i)){const e=p[i]??={i,n,r:new Set(),c:0};e.c++;if(!e.r.size)e.r.add('featured')}
  d.label=(r['label-info']||[]).map(l=>l.label?.name).find(n=>n&&n!=='[no label]')||'';d.tr=(r.media||[]).flatMap(m=>(m.tracks||[]).map(t=>[t.title,cr(t)])).slice(0,60)}
 d.p=Object.values(p).map(e=>({...e,r:[...e.r]})).sort((a,b)=>b.c-a.c);
 const qz=l=>l.flatMap(r=>r.relations||[]).map(y=>y.url?.resource).find(u=>/^https:\/\/(www|open|play)\.qobuz\.com\/(.*\/)?album\//.test(u||''))||'';
 d.q=qz([...x.releases,g]);d.full=1;show(d);
 /* 先の6版にQobuzのリンクが無ければ、ほかの版も見る */
 if(!d.q){const y=await get(`release?release-group=${id}&limit=100&inc=url-rels`,alive,busy).catch(e=>{if(e instanceof Gone)throw e});if(y)d.q=qz(y.releases);d.qx=y?1:0}
 await keep(k,d);show(d)}
/* 近いアーティスト。ListenBrainz（聴取履歴で続けて聴かれた組の集計）＋ MusicBrainzのジャンル。取得先が不安定なので数回試し、取れたら控える */
const GEN={"jazz":"ジャズ","bebop":"ビバップ","bop":"ビバップ","hard bop":"ハード・バップ","post-bop":"ポスト・バップ","post bop":"ポスト・バップ","modal jazz":"モード・ジャズ","modal music":"モード・ジャズ","cool jazz":"クール・ジャズ","west coast jazz":"クール・ジャズ","free jazz":"フリー・ジャズ","avant-garde jazz":"フリー・ジャズ","free improvisation":"フリー・ジャズ","spiritual jazz":"スピリチュアル・ジャズ","soul jazz":"ソウル・ジャズ","jazz-funk":"ジャズ・ファンク","jazz funk":"ジャズ・ファンク","jazz fusion":"フュージョン","fusion":"フュージョン","jazz-rock":"フュージョン","jazz rock":"フュージョン","contemporary jazz":"現代ジャズ","nu jazz":"ニュー・ジャズ","future jazz":"ニュー・ジャズ","electro-jazz":"ニュー・ジャズ","uk jazz":"UKジャズ","british jazz":"UKジャズ","acid jazz":"アシッド・ジャズ","smooth jazz":"スムース・ジャズ","latin jazz":"ラテン・ジャズ","afro-cuban jazz":"ラテン・ジャズ","vocal jazz":"ジャズ・ボーカル","jazz vocal":"ジャズ・ボーカル","piano jazz":"ピアノ・ジャズ","jazz piano":"ピアノ・ジャズ","jazz pianist":"ピアノ・ジャズ","big band":"ビッグバンド","swing":"スウィング","chamber jazz":"室内楽的なジャズ","third stream":"サード・ストリーム","ecm style jazz":"ECM風のジャズ","ethio-jazz":"エチオ・ジャズ","ethio jazz":"エチオ・ジャズ","hip hop":"ヒップホップ","hip-hop":"ヒップホップ","rap":"ヒップホップ","hip hop/rap":"ヒップホップ","jazz rap":"ジャズ・ラップ","jazz hip hop":"ジャズ・ラップ","jazzy hip-hop":"ジャズ・ラップ","instrumental hip hop":"インスト・ヒップホップ","instrumental hip-hop":"インスト・ヒップホップ","lo-fi hip hop":"ローファイ・ヒップホップ","lofi hip hop":"ローファイ・ヒップホップ","lo-fi":"ローファイ・ヒップホップ","chillhop":"ローファイ・ヒップホップ","alternative hip hop":"オルタナティブ・ヒップホップ","underground hip hop":"オルタナティブ・ヒップホップ","abstract hip hop":"オルタナティブ・ヒップホップ","experimental hip hop":"オルタナティブ・ヒップホップ","conscious hip hop":"コンシャス・ヒップホップ","political hip hop":"コンシャス・ヒップホップ","japanese hip hop":"日本語ラップ","japanese hip-hop":"日本語ラップ","j-rap":"日本語ラップ","boom bap":"ブーンバップ","east coast hip hop":"ブーンバップ","trip hop":"トリップホップ","trip-hop":"トリップホップ","downtempo":"ダウンテンポ","chillout":"ダウンテンポ","soul":"ソウル","southern soul":"ソウル","psychedelic soul":"ソウル","neo soul":"ネオ・ソウル","neo-soul":"ネオ・ソウル","r&b":"R&B","contemporary r&b":"R&B","rhythm and blues":"R&B","alternative r&b":"R&B","rnb":"R&B","funk":"ファンク","blues":"ブルース","gospel":"ゴスペル","ambient":"アンビエント","ambient music":"アンビエント","electronica":"エレクトロニカ","idm":"エレクトロニカ","glitch":"エレクトロニカ","electronic":"電子音楽","house":"ハウス","deep house":"ハウス","broken beat":"ブロークンビート","bruk":"ブロークンビート","drum and bass":"ドラムンベース","jungle":"ドラムンベース","dub":"ダブ","reggae":"レゲエ","afrobeat":"アフロビート","afro-funk":"アフロビート","mpb":"ブラジル音楽","samba":"ブラジル音楽","brazilian":"ブラジル音楽","bossa nova":"ボサノヴァ","latin":"ラテン","world":"ワールド・ミュージック","world fusion":"ワールド・ミュージック","world music":"ワールド・ミュージック","classical":"クラシック","western classical":"クラシック","modern classical":"現代音楽","contemporary classical":"現代音楽","minimalism":"現代音楽","neoclassical":"ポスト・クラシカル","neo-classical":"ポスト・クラシカル","post-classical":"ポスト・クラシカル","early music":"古楽・聖歌","renaissance":"古楽・聖歌","medieval":"古楽・聖歌","choral":"古楽・聖歌","post-rock":"ポストロック","progressive rock":"プログレッシブ・ロック","psychedelic rock":"サイケデリック","psychedelic":"サイケデリック","rock":"ロック","alternative rock":"オルタナティブ・ロック","indie rock":"オルタナティブ・ロック","folk":"フォーク","singer-songwriter":"シンガーソングライター","j-pop":"J-POP","shibuya-kei":"渋谷系","city pop":"シティ・ポップ","pop":"ポップ"};
const LB='https://labs.api.listenbrainz.org/similar-artists/json?algorithm=session_based_days_7500_session_300_contribution_5_threshold_10_limit_100_filter_True_skip_30&artist_mbids=';
async function similar(id,alive,show){const k='m-'+id;let d=await load(k);if(d){show(d);if(d.g&&Date.now()-d.at<KEEP)return}
 if(!d){let l;for(let n=0;n<6&&!l;n++){if(!alive())throw new Gone();const c=new AbortController(),t=setTimeout(()=>c.abort(),15000);
   try{const r=await fetch(LB+id,{signal:c.signal});if(r.ok)l=await r.json()}catch{}finally{clearTimeout(t)}if(!l)await wait(800*(n+1))}
  if(!Array.isArray(l))throw new Error('lb');d={at:Date.now(),l:l.filter(x=>x.artist_mbid!==id&&!VA.has(x.artist_mbid)).slice(0,80).map(x=>({i:x.artist_mbid,n:x.name,s:x.score,g:[]}))};await keep(k,d);if(!alive())throw new Gone();show(d)}
 if(!d.l.length){d.g=1;await keep(k,d);return show(d)}
 const r=await get(`artist?limit=100&query=${encodeURIComponent('arid:('+[id,...d.l.map(x=>x.i)].join(' OR ')+')')}`,alive),T={};
 for(const a of r.artists)T[a.id]=[...new Set((a.tags||[]).filter(t=>t.count>0).sort((x,y)=>y.count-x.count).map(t=>GEN[t.name.toLowerCase()]).filter(Boolean))];
 /* 珍しいジャンルの一致ほど重く見る */
 const all=Object.values(T),df={};all.flat().forEach(g=>df[g]=(df[g]||0)+1);const w=g=>Math.log(1+all.length/df[g])**2,sum=l=>l.reduce((a,g)=>a+w(g),0),me=T[id]||[];
 d={...d,me,g:1,l:d.l.map(x=>{const g=T[x.i]||[],c=me.filter(y=>g.includes(y)).sort((a,b)=>df[a]-df[b]);return{...x,g,c,m:c.length?sum(c)/Math.sqrt(sum(me)*sum(g)):0}})};await keep(k,d);show(d)}
/* 説明文。Wikidataで対応する記事を引き、Wikipedia（日本語、無ければ英語）から抜き出す。MusicBrainzの順番待ちとは別に動く */
const wj=async(u,alive)=>{for(let n=0;n<3;n++){if(!alive())throw new Gone();const c=new AbortController(),t=setTimeout(()=>c.abort(),12000);try{const r=await fetch(u+'&format=json&formatversion=2&origin=*',{signal:c.signal});if(r.ok)return await r.json()}catch{}finally{clearTimeout(t)}await wait(1500*(n+1))}throw new Error('wiki')};
const SKIP=/ディスコ|脚注|関連|外部|注釈|出典|参考|曲目|収録|トラック|パーソネル|クレジット|演奏者|メンバー|チャート|参加|映像|書籍|文献|作品|シングル|アルバム|リリース|CM|出演|受賞|セールス|カバー|discograph|references|external|see also|notes|further|track list|personnel|charts|awards|certific|filmograph|bibliograph|sources|citations|members|release history|works|tours/i;
const FIRST=/エピソード|逸話|人物|人柄|背景|制作|概要|anecdote|background|recording|personal/i;
const tidy=x=>x.replace(/（[、,\s]*）|\([,;\s]*\)/g,'').replace(/\[\d+\]/g,'').replace(/\n{2,}/g,'\n').trim();
const cutAt=(x,n,ja)=>{if(x.length<=n)return[x,0];const c=x.slice(0,n),i=ja?c.lastIndexOf('。')+1:c.lastIndexOf('. ')+1;return[i>n*.4?c.slice(0,i):c+'…',1]};
async function wiki(kind,id,alive){const k='w-'+id;let d=await load(k);if(d&&Date.now()-d.at<KEEP)return d;
 d={at:Date.now()};const q=(await wj('https://www.wikidata.org/w/api.php?action=query&list=search&srlimit=1&srsearch='+encodeURIComponent(`haswbstatement:${kind==='person'?'P434':'P436'}=${id}`),alive)).query.search[0]?.title;
 const sl=q&&(await wj('https://www.wikidata.org/w/api.php?action=wbgetentities&props=sitelinks&sitefilter=jawiki|enwiki&ids='+q,alive)).entities[q]?.sitelinks,ja=!!sl?.jawiki,t=(sl?.jawiki||sl?.enwiki)?.title;
 if(t){const lang=ja?'ja':'en',x=(await wj(`https://${lang}.wikipedia.org/w/api.php?action=query&prop=extracts&explaintext=1&exsectionformat=wiki&redirects=1&titles=${encodeURIComponent(t)}`,alive)).query.pages[0]?.extract||'';
  const parts=x.split(/^== (.+?) ==$/m),lead=cutAt(tidy(parts[0]),ja?500:900,ja),secs=[];
  for(let i=1;i<parts.length;i+=2){const h=parts[i].trim();if(SKIP.test(h))continue;
   /* 小見出しは残し、表や一覧だけの部分は落とす */
   const sub=parts[i+1].split(/^===+ (.+?) ===+$/m);let b=tidy(sub[0]);for(let j=1;j<sub.length;j+=2){const y=tidy(sub[j+1]);if(!SKIP.test(sub[j])&&y.length>60)b+=`\n■${sub[j]}\n${y}`}
   b=b.trim();if(b.length<60||(b.match(ja?/。/g:/\. |\.$/g)||[]).length<2)continue;secs.push([h,...cutAt(b,ja?1200:2000,ja)])}
  if(lead[0])Object.assign(d,{t,lang,u:`https://${lang}.wikipedia.org/wiki/${encodeURIComponent(t.replace(/ /g,'_'))}`,lead,secs:secs.map((v,i)=>[v,i]).sort((a,b)=>FIRST.test(b[0][0])-FIRST.test(a[0][0])||a[1]-b[1]).map(v=>v[0]).slice(0,6)})}
 await keep(k,d);return d}
const search=async(v,alive,show,busy)=>{const q=encodeURIComponent(v),k='s-'+v.toLowerCase();const c=mem.get(k);if(c)return show(c);
 const a=await get(`artist?query=${q}&dismax=true&limit=12`,alive,busy),o={a:a.artists.filter(x=>x.score>45&&!VA.has(x.id)).map(x=>({i:x.id,n:x.name,d:x.disambiguation||'',cc:x.country||'',s:x.score,al:(x.aliases||[]).map(z=>z.name)}))};show(o);
 const g=await get(`release-group?query=${q}&dismax=true&limit=12`,alive,busy);o.g=g['release-groups'].filter(x=>x.score>45).map(x=>rg(x,cr(x)));mem.set(k,o);show(o)};
return{drop,similar,wiki,person,album,search,Gone,stats,VA,clear:()=>{mem.clear();return db().then(d=>d?.transaction('c','readwrite').objectStore('c').clear())}}})();
