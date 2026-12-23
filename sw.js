/* オフライン対応。ページは毎回ネットから取り、4秒で届かなければ保存分を出す。?v= つきのファイルは中身が変わらないので保存分を先に使う。
   MusicBrainzなどの情報は live.js が IndexedDB に控えるので、ここでは扱わない */
const APP='atlas-app',IMG='atlas-img',MAX=400,HOME=new URL('./',self.registration.scope).href;
const parts=t=>[...t.matchAll(/(?:src|href)="([^"#:]+\?v=\d+|manifest\.json|icon-192\.png)"/g)].map(m=>new URL(m[1],HOME).href);
/* 新しいページに要るファイルが全部そろってから、ページを差し替える。途中で切れても前の版が残る */
async function store(res){const c=await caches.open(APP),t=await res.clone().text(),need=parts(t),css=/https:\/\/fonts\.googleapis\.com\/css2[^"]+/.exec(t)?.[0].replace(/&amp;/g,'&');
 if(css&&!await c.match(css))await fetch(css,{mode:'cors',credentials:'omit'}).then(r=>r.ok&&c.put(css,r)).catch(()=>{});
 if(!need.some(u=>/app\.js\?v=/.test(u)))return;
 for(const u of need)if(!await c.match(u)){const r=await fetch(u);if(!r.ok)throw new Error(u);await c.put(u,r)}
 await c.put(HOME,res);const ok=new Set([HOME,...need]);for(const q of await c.keys())if(q.url.startsWith(HOME)&&!ok.has(q.url))await c.delete(q)}
const page=()=>fetch(HOME,{cache:'no-cache'});
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(page().then(r=>{if(!r.ok)throw new Error('page');return store(r)}))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
async function nav(e){const net=page().then(r=>{if(!r.ok)throw new Error('page');const k=r.clone();e.waitUntil(store(k).catch(()=>{}));return r}),old=()=>caches.match(HOME);
 net.catch(()=>{});
 try{return await Promise.race([net,new Promise((_,n)=>setTimeout(()=>n(new Error('slow')),4000))])}catch{return await old()||net}}
async function asset(q){const h=await caches.match(q.url);if(h)return h;const r=await fetch(q);return r}
/* 書体。CORSで取り直して保存する */
async function font(q){const h=await caches.match(q.url);if(h)return h;const r=await fetch(q.url,{mode:'cors',credentials:'omit'}).catch(()=>null);if(!r?.ok)return fetch(q);(await caches.open(APP)).put(q.url,r.clone()).catch(()=>{});return r}
/* ジャケット。古い順に消して400枚まで */
async function img(e){const q=e.request,c=await caches.open(IMG),h=await c.match(q.url);if(h)return h;
 const r=await fetch(q.url,{mode:'cors',credentials:'omit'}).catch(()=>null);if(!r)return fetch(q);
 if(r.ok)e.waitUntil(c.put(q.url,r.clone()).then(async()=>{const k=await c.keys();for(const x of k.slice(0,Math.max(0,k.length-MAX)))await c.delete(x)}).catch(()=>{}));return r}
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET')return;
 if(q.mode==='navigate'){if(u.href.split(/[?#]/)[0].replace(/index\.html$/,'')===HOME)e.respondWith(nav(e))}
 else if(u.origin===location.origin)e.respondWith(asset(q));
 else if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.host))e.respondWith(font(q));
 else if(u.host==='coverartarchive.org'&&q.destination==='image')e.respondWith(img(e))});
