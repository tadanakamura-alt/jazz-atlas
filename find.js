/* アプリの中の読み物を探す（#find）。検索用の一覧は、初めて検索したときに端末の中で作る。入力した言葉はここから外へは送らない */
window.SRCH=(()=>{
/* 表記ゆれをそろえる：全角と半角、ひらがなとカタカナ、「ヴァ」と「バ」、長音や中黒の有無 */
const nz=s=>String(s).normalize('NFKC').toLowerCase().replace(/[ぁ-ゖ]/g,c=>String.fromCharCode(c.charCodeAt(0)+96)).replace(/ヴァ/g,'バ').replace(/ヴィ/g,'ビ').replace(/ヴェ/g,'ベ').replace(/ヴォ/g,'ボ').replace(/ヴ/g,'ブ').replace(/[ァィゥェォ]/g,c=>String.fromCharCode(c.charCodeAt(0)+1)).replace(/デイビス/g,'デビス').replace(/[\s・ー\-‐–—＝="'’‘“”「」『』、。,.!?()（）]/g,'');
/* 「スヌーピーの記事どこだっけ？」のような話し言葉から、探す言葉だけを残す */
const NO='(?:記事|話|はなし|ページ|やつ|コーナー|情報|こと)';
const clean=s=>{let v=s.normalize('NFKC').replace(/[?!。、？！]+/g,' ').trim(),o;const w=v;
 do{o=v;v=v.replace(/(?:って|は|が|を|の|も)?\s*(?:どこ(?:に)?(?:だっけ|でしたっけ|ですか|だった|あったっけ|あった|ある|あります)?(?:か|かな|の|っけ)?|なんだっけ|何だっけ|(?:に)?(?:あった|あり)?(?:っけ|ましたっけ)|(?:探|さが)して(?:ください|ほしい)?|(?:見|み)せて(?:ください)?|教えて(?:ください)?|(?:読|よ)みたい|(?:見|み)たい|(?:聴|聞|き)きたい|を?検索(?:して)?|ありますか|ある|あった)\s*$/,'').replace(new RegExp(`(?:について|に関する|に関係する|に出てくる|が出てくる|の出てくる|が出てきた|って(?:いう)?|という|の)\\s*(?:${NO})?\\s*$`),'').replace(new RegExp(`(?:の|\\s)${NO}\\s*$`),'').replace(/^(?:あの|えーと|えっと|ええと|あと|ねえ|その)[\s、]*/,'').trim()}while(v!==o);
 return v||w};
/* 言葉に分ける。文字の種類の変わり目で切り、間のひらがな（助詞など）は落とす */
const toks=v=>[...new Set(v.split(/\s+/).flatMap(w=>/[ァ-ヶ一-龠a-z0-9]/i.test(w)?w.match(/[ァ-ヶー・]+|[一-龠々]+|[a-z0-9'’.\-]+/gi)||[]:[w]).map(nz).filter(Boolean))];
/* 別の呼び方。どれか一つで探しても見つかるようにする */
const AL=[['スヌーピー','チャーリー・ブラウン','Charlie Brown'],['サッチモ','ルイ・アームストロング','Louis Armstrong'],['バード','チャーリー・パーカー','Charlie Parker'],['プレズ','レスター・ヤング','Lester Young'],['ジャケ買い','ジャケット'],['枯葉','枯れ葉','Autumn Leaves'],['足','脚'],['ピアノトリオ','ピアノ・トリオ']];
let I=null;
const words=o=>{const a=[],w=x=>{if(typeof x==='string'){if(!/^(https?:|#|Wikipedia「)|^[0-9a-f]{8}-[0-9a-f-]{27}$|\.(webp|jpe?g)$/.test(x)&&/[^\x00-\x40]/.test(x)&&x.length>1)a.push(x)}else if(x&&typeof x==='object')for(const k in x)if(k!=='u'&&k!=='src'&&k!=='id'&&k!=='c')w(x[k])};w(o);return a};
const build=D=>{const L=[],add=(k,t,h,x)=>L.push({k,t,h,x:x.filter(Boolean)});
 D.TV.forEach((t,i)=>add('豆知識',t.t,'read-'+i,[t.x,t.k,...t.p.map(p=>p[1]),...((window.TLINK||{})[t.t]||[]).flatMap(l=>[l[1],l[4]])]));
 for(const t of window.TERMS||[])add('用語集',t[1],'terms-'+t[0],[t[4],t[5],t[2]]);
 for(const f of D.FEAT)add('特集',f.t,'t-'+f.id,[f.d,f.lead,...words(f.s),...(f.nu?words(window.NUJ?.pp):[])]);
 for(const t of D.tours)add('特集',t.t,'t-'+t.id,[t.d,t.lead,...words(t.s)]);
 for(const b of D.BS)add('本棚',b.t,'books-'+b.id,[b.x,b.a,b.e,b.k,...b.p.map(p=>p[1])]);
 D.FM.forEach((f,i)=>add('映画',f[1],'films-'+i,[f[4],f[3],f[0]]));
 for(const g of D.ER)add(g.k==='l'?'レーベル':'時代',(g.k==='x'?'JAZZ×':'')+g.t,'wall-'+g.id,[g.d,g.m,...words(g.p)]);
 for(const g of D.IN)add('楽器',g.t,'wall-'+g.id,words({...g,t:'',id:''}));
 for(const i in D.R){const r=D.R[i];if(D.C[i])add('アルバムの解説',r.t,'r-'+i,[r.by,r.ja,r.note,r.a,...words(r.ear||[])])}
 for(const i in window.EPI||{}){const e=EPI[i],n=D.nm(i);if(n)add('人の話',n,'p-'+i,[e.d,...(e.e||[]).flatMap(x=>[x[0],x[1]])])}
 D.LV.forEach((s,i)=>add('聴ける店',s[2],'spots-'+i,[D.PF[s[0]]+s[1],s[5]]));D.SH.forEach((s,i)=>add('レコード店',s[2],'shops-'+i,[D.PF[s[0]]+s[1],s[5]]));
 /* 名前は、日本語と英語のどちらで探しても見つかるようにする */
 const m={},put=(a,b)=>{if(a.length>3)(m[a]??=new Set).add(b)};for(const [e,j] of D.names)for(const x of j.split(' ').filter(x=>/[^\x00-\x7f]/.test(x))){put(e,x);put(x,e)}
 for(const g of AL)for(const a of g)for(const b of g)if(a!==b)(m[a]??=new Set).add(b);
 const re=new RegExp(Object.keys(m).sort((a,b)=>b.length-a.length).map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|'),'g');
 for(const o of L){const s=[o.t,...o.x].join('\n'),e=new Set;for(const w of s.match(re)||[])for(const b of m[w])e.add(b);o.nt=nz(o.t);const te=[...new Set(o.t.match(re)||[])].flatMap(w=>[...m[w]]);o.na=te.map(nz).join('|');o.nx=o.x.map(nz).join('|');o.ne=[...e].map(nz).join('|')}
 return L};
const find=(v,D)=>{I??=build(D);const c=clean(v),q=nz(c),T=toks(c);if(!q)return[];const out=[],part=[];
 for(const o of I){let s=0;const all=o.nt+'|'+o.nx+'|'+o.ne;
  if(o.nt===q)s=200;else if(o.nt.includes(q))s=100;else if(q.length>1&&o.na.includes(q))s=80;else if(q.length>1&&o.nx.includes(q))s=50+Math.min(20,o.nx.split(q).length*2);else if(q.length>1&&o.ne.includes(q))s=40;
  else if(T.length&&T.every(t=>all.includes(t)))s=T.every(t=>o.nt.includes(t))?90:T.some(t=>t.length>1&&o.nt.includes(t))?45:20;
  if(s)out.push([s,o]);else if(T.length>1){const h=T.filter(t=>t.length>1&&all.includes(t));if(h.length)part.push([h.join('').length+(h.some(t=>o.nt.includes(t))?5:0),o])}}
 const by=(a,b)=>b[0]-a[0];out.sort(by);if(out.length<4)out.push(...part.sort(by).slice(0,12));return out.map(x=>x[1])};
/* 当たった言葉を含む一文 */
const snip=(o,v)=>{const c=clean(v),q=nz(c),T=toks(c),S=o.x.flatMap(x=>x.split(/(?<=。)/)).filter(x=>x.trim());const s=S.find(x=>nz(x).includes(q))||S.find(x=>T.length&&T.every(t=>nz(x).includes(t)))||S.find(x=>T.some(t=>t.length>1&&nz(x).includes(t)))||S[0]||'';return s.length>76?s.slice(0,74)+'…':s};
return{find,snip,clean,nz}})();
