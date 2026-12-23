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
const search=async(v,alive,show,busy)=>{const q=encodeURIComponent(v),k='s-'+v.toLowerCase();const c=mem.get(k);if(c)return show(c);
 const a=await get(`artist?query=${q}&dismax=true&limit=12`,alive,busy),o={a:a.artists.filter(x=>x.score>45&&!VA.has(x.id)).map(x=>({i:x.id,n:x.name,d:x.disambiguation||'',cc:x.country||'',s:x.score,al:(x.aliases||[]).map(z=>z.name)}))};show(o);
 const g=await get(`release-group?query=${q}&dismax=true&limit=12`,alive,busy);o.g=g['release-groups'].filter(x=>x.score>45).map(x=>rg(x,cr(x)));mem.set(k,o);show(o)};
return{drop,person,album,search,Gone,stats,VA,clear:()=>{mem.clear();return db().then(d=>d?.transaction('c','readwrite').objectStore('c').clear())}}})();
