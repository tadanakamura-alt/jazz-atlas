// 発見の検証：出発点から事実のつながりだけで何歩・何枚・何年届くか
import fs from 'node:fs';globalThis.window={};await import('../../content.js');await import('../../data.js');
const C=window.CONTENT,F=window.FACTS.records,G={},GF={},add=(g,a,b)=>((g[a]??=new Set).add(b),(g[b]??=new Set).add(a));
const by={};for(const i in F)for(const p of F[i].people)(by[p.n]??=[]).push(i);
for(const v of Object.values(by))for(const a of v)for(const b of v)if(a<b){add(G,a,b);add(GF,a,b)}
for(const [a,b,k] of C.links){add(G,a,b);if(k!=='耳')add(GF,a,b)}
const bfs=(g,s)=>{const d={[s]:0},p={},q=[s];while(q.length){const a=q.shift();for(const b of g[a]||[])if(!(b in d)){d[b]=d[a]+1;p[b]=a;q.push(b)}}return{d,p}};
const all=Object.keys(F);console.log('行き止まり(全つながり0):',all.filter(i=>!G[i]),' 扉が1つだけ:',all.filter(i=>G[i]?.size===1));
for(const s of ['modalsoul','antiphon','vinylhunter','blackradio','vanguard','koln']){const f=bfs(GF,s),a=bfs(G,s),within=Object.keys(f.d).filter(i=>f.d[i]>0&&f.d[i]<=3);
 const far=Object.keys(f.d).sort((x,y)=>f.d[y]-f.d[x])[0];let path=[far];while(f.p[path[0]])path.unshift(f.p[path[0]]);
 console.log(`${F[s].t}: 事実だけで${Object.keys(f.d).length-1}枚 / 3歩以内${within.length}枚 / 全体${Object.keys(a.d).length-1}枚 / 年代 ${Math.min(...Object.keys(f.d).map(i=>F[i].y))}-${Math.max(...Object.keys(f.d).map(i=>F[i].y))}\n   最長: ${path.map(i=>F[i].t).join(' → ')}`)}
