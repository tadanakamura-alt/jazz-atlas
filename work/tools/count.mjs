// アプリで紹介している人とアルバムを、重複を除いて数える。使い方: node work/tools/count.mjs（リポジトリの直下で）
import fs from 'node:fs';
globalThis.window=globalThis;
for(const m of fs.readFileSync('index.html','utf8').matchAll(/([\w-]+\.js)\?v/g)) if(!/^(app|live|sw|media)\.js/.test(m[1])) (0,eval)(fs.readFileSync(m[1],'utf8'));
const U=/^[0-9a-f]{8}-[0-9a-f-]{27}$/,P=new Map(),A=new Map(),R=FACTS.records,odd=[];
const p=(i,n)=>i&&P.set(i,P.get(i)||n),a=(i,t)=>i&&A.set(i,A.get(i)||t);
const ids=FACTS.ids,noId=new Set();
for(const o of Object.values(R)){a(o.mb,o.t);(o.c||[]).forEach(([i,n])=>p(i,n));(o.people||[]).forEach(x=>{const i=x.i||ids[x.n];i?p(i,x.n):noId.add(x.n)})}
for(const [i,n] of Object.entries(ids))p(n,i);
const rec=k=>R[k]&&a(R[k].mb,R[k].t);
for(const e of ERAS)for(const x of e.p||[]){p(x[0],x[1]);if(x[3])a(x[3][0],x[3][1])}
for(const g of INSTS)for(const x of g.p){p(x[0],x[4]);x[3].forEach(y=>a(y[0],y[1]))}
for(const t of TRIVIA)t.p.forEach(x=>p(x[0],x[1]));
for(const l of Object.values(TLINK))for(const x of l){a(x[0],x[1]);x[3].forEach(y=>p(y[0],y[1]))}
for(const l of Object.values(FIRST))for(const [k] of l)typeof k=='string'?rec(k):a(k.i,k.t);
for(const f of FEAT)for(const s of f.s||[]){if(typeof s.al=='string')rec(s.al);else if(s.al)a(s.al[0],s.al[1]);(s.als||[]).forEach(l=>a(l[0],l[1]));(s.v||[]).forEach(([,,l])=>typeof l=='string'?rec(l):a(l[0],l[1]));(s.p||[]).forEach(x=>p(x[0],x[1]))}
for(const [i,s] of Object.entries(SONGS)){p(i,s.n);s.l.forEach(x=>p(x[0],x[1]))}
for(const x of KIN)p(x[1],x[2]);
for(const b of BOOKS)b.p.forEach(x=>p(x[0],x[1]));
const nz=s=>s.normalize('NFKD').toLowerCase().replace(/[^\p{L}\p{N}]/gu,''),names=new Set([...P.values()].map(nz));
const extra=[...noId].filter(n=>!names.has(nz(n)));
console.log('人とグループ',P.size+extra.length,'（番号あり',P.size,'・名前だけ',extra.length+'）','アルバム',A.size,'豆知識',TRIVIA.length);
if(process.argv[2])console.log([...P.values()].sort().join(' / '),'\n\n',[...A.values()].sort().join(' / '));
