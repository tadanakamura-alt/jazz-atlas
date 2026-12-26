// raw(MusicBrainz) + content.js と content2.js を突き合わせて サイト直下の data.js と検査結果 data/audit.json を作る
import fs from 'node:fs';
globalThis.window={}; await import('../../content.js'); await import('../../content2.js'); await import('../../qobuz.js');
// data/wp は公開しないので手元にない盤がある。その分は前の data.js の照合結果を引き継ぐ
const C0=window.CONTENT; await import('../../data.js'); const OLD=window.FACTS.records;
const C=C0, raw={}, wp={};
for(const f of fs.readdirSync('data/raw')) raw[f.slice(0,-5)]=JSON.parse(fs.readFileSync('data/raw/'+f));
for(const f of fs.readdirSync('data/wp')) wp[f.slice(0,-5)]=JSON.parse(fs.readFileSync('data/wp/'+f));
const colors=fs.existsSync('data/colors.json')?JSON.parse(fs.readFileSync('data/colors.json')):{};
// はじめに出たレーベル。MusicBrainzの代表の盤は再発のことがあるので、違うものだけ書く
const LAB=JSON.parse(fs.readFileSync('data/labels.json'));
// ジャケットの代表色をまだ取っていない盤は、アプリの帯の色から割り当てる
const PAL=['#e4573a','#5fabb5','#e6b53d','#98ab62','#e3a19a','#e9dfc9'].map(bg=>({bg,ink:'#14130f'}));
const N=s=>s.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/&/g,'and').replace(/[^a-z0-9]/g,'');
const PERF=/instrument|vocal|performer|orchestra|conductor|producer|programming|dj-mix|mix-DJ/;
const out={}, audit={tracks:[],people:[],missing:[],summary:{}};
let ok2=0,all=0;
for(const [id,c] of Object.entries(C.records)){
  const r=raw[id]; if(!r){audit.missing.push(id);out[id]={};continue}
  const rel=[r.best,...r.others], tracks=[...new Set(rel.flatMap(x=>(x.media||[]).flatMap(m=>(m.tracks||[]).map(t=>t.title))))];
  const mb=new Map();
  for(const x of rel) for(const y of [...(x.relations||[]),...(x.media||[]).flatMap(m=>(m.tracks||[]).flatMap(t=>[...(t.recording.relations||[]),...(t.recording['artist-credit']||[]).map(a=>({type:'performer',artist:a.artist})),...(t['artist-credit']||[]).map(a=>({type:'performer',artist:a.artist}))]))])
    if(y.artist&&PERF.test(y.type)){const e=mb.get(y.artist.id)||{name:y.artist.name,sort:y.artist['sort-name'],roles:new Set()};(y.attributes||[]).concat(y.attributes?.length?[]:[y.type]).forEach(a=>e.roles.add(a));mb.set(y.artist.id,e)}
  const mbN=new Set([...mb.values()].flatMap(e=>[N(e.name),N(e.sort.split(', ').reverse().join(' '))]));
  const wt=N(wp[id]?.text||'');
  const people=c.people.split('; ').map(p=>{const [n,role]=p.split('|');const m=mbN.has(N(n)),w=wp[id]?wt.includes(N(n)):!!OLD[id]?.people?.find(x=>x.n===n)?.w;all++;if(m&&w)ok2++;if(!m&&!w)audit.people.push(id+': '+n);return {n,role,m,w}});
  for(const [t] of c.ear){const base=t.split(' / ').map(N);if(!tracks.some(x=>base.every(b=>N(x).includes(b)))) audit.tracks.push(`${id}: ${t}  << ${tracks.slice(0,14).join(' | ')}`)}
  const y=c.yr?String(c.yr):r.rg['first-release-date']||''; const q=c.qob||r.qobuz[0]||window.QALBUM[r.rg.id]||null;
  out[id]={t:r.rg.title,y:+y.slice(0,4),d:y,mb:r.rg.id,label:LAB[id]||rel.flatMap(x=>(x['label-info']||[]).map(l=>l.label?.name)).find(n=>n&&n!=='[no label]')||'',people,q,qs:c.qob?'search':q?'mb':null,col:colors[id]||(OLD[id]?OLD[id].col:PAL[[...id].reduce((h,x)=>h*31+x.charCodeAt(0)>>>0,7)%PAL.length]),wp:wp[id]&&N(wp[id].text).includes(N(r.rg.title).slice(0,12))?{t:wp[id].title,u:wp[id].url}:!wp[id]&&OLD[id]?.wp||null,n:tracks.length,c:r.rg['artist-credit'].map(a=>[a.artist.id,a.name,a.joinphrase||''])};
}
// 同じ演奏者のつながりを自動計算
const by={};for(const [id,o] of Object.entries(out)) for(const p of o.people||[]) (by[p.n]??=[]).push(id);
const shared=Object.entries(by).filter(([,v])=>v.length>1);
for(const l of C.links) for(const i of l.slice(0,2)) if(!C.records[i]) audit.missing.push('link:'+i);
for(const t of C.tours) for(const [i] of t.s) if(!C.records[i]) audit.missing.push('tour:'+i);
audit.summary={records:Object.keys(out).length,credits:all,confirmedByTwo:ok2,sharedPlayers:shared.length,qobuzDirect:Object.values(out).filter(o=>o.q).length,links:C.links.length};
fs.writeFileSync('data/audit.json',JSON.stringify(audit,null,1));
fs.writeFileSync('../data.js','// tools/build.mjs が生成。手で編集しない\nwindow.FACTS='+JSON.stringify({ids:JSON.parse(fs.readFileSync('data/people_ids.json')),ja:JSON.parse(fs.readFileSync('data/people_ja.json')),records:out,summary:audit.summary,date:new Date().toISOString().slice(0,10)},null,0).replace(/\},"(\w+)":\{"t"/g,'},\n"$1":{"t"')+';\n');
console.log(JSON.stringify(audit,null,1)); console.log(shared.map(([n,v])=>n+': '+v.join(', ')).join('\n'));
