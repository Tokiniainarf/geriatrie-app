/* Cache de l’édition publique. L’ancienne bibliothèque reste sur l’appareil qui l’a téléchargée. */
'use strict';
const version='VERSION_PUBLIC';
const manifest=/* ASSETS */{};
const scope=self.registration.scope;
const prefix='geriatrie-public-'+new URL(scope).pathname+'-';
const cacheName=prefix+version;
const address=f=>new URL(f,scope).href;
const canonical=p=>p.replace(/^(neurogarde\/)?(index)?$/,'$1index.html');
const unavailable=()=>new Response('Ressource indisponible sur cet appareil.',{status:404,headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'}});
const reader=['diffusion/evc-pub-annales.js','evc-annales.js','diffusion/evc-pub-scores.js'].map(f=>manifest[f].slice(0,12)).join(':');
async function fetchVerified(f){
  const u=new URL(f,scope);
  u.searchParams.set('edition',manifest[f].slice(0,12));
  const response=await fetch(u,{cache:'reload',redirect:'error',credentials:'omit'});
  return verified(f,response);
}
async function verified(f,response){
  if(!response.ok)throw Error('Absent · '+f);
  const bytes=await response.arrayBuffer();
  const actual=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
  if(actual!==manifest[f])throw Error('Mise à jour incomplète · '+f);
  const headers=new Headers(response.headers);
  for(const name of ['Content-Encoding','Content-Length','Transfer-Encoding'])headers.delete(name);
  return new Response(bytes,{headers});
}
async function install(){
  const target=await caches.open(cacheName);
  // Only reuse a file from this public edition after checking it against
  // the NEW digest. Personal downloads are never candidates.
  const prior=(await caches.keys()).filter(k=>k!==cacheName&&k.startsWith(prefix)&&/^[a-f0-9]{16}$/.test(k.slice(prefix.length))).pop();
  const previous=prior&&await caches.open(prior);
  const files=Object.keys(manifest);
  await Promise.all(Array.from({length:6},async()=>{
    while(files.length){
      const f=files.pop();
      let reuse;
      if(previous){
        try{
          const saved=await previous.match(address(f));
          if(saved)reuse=await verified(f,saved);
        }catch{/* Corrupt or outdated. Fetch and check a new copy below. */}
      }
      await target.put(address(f),reuse||await fetchVerified(f));
    }
  }));
  await self.skipWaiting();
}
self.addEventListener('install',event=>event.waitUntil(install()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  await self.clients.claim();
  for(const key of await caches.keys()){
    if(key.startsWith(prefix)&&key!==cacheName)await caches.delete(key);
  }
})()));
let personal;
async function existingEdition(){
  if(personal)return personal;
  const old=(await caches.keys()).filter(k=>/^geriatrie-v\d+$/.test(k)).sort((a,b)=>Number(b.split('-v')[1])-Number(a.split('-v')[1]));
  for(const key of old){
    const c=await caches.open(key);
    if(await c.match(address('index.html'))&&await c.match(address('data-bundle.js'))){personal=c;return c}
  }
}
self.addEventListener('message',e=>{
  if(e.data?.type==='SKIP_WAITING')return e.waitUntil(self.skipWaiting());
  if(e.data?.type==='edition')e.waitUntil(existingEdition().then(c=>e.ports[0]?.postMessage({version,reader,personal:!!c})));
});
async function localEdition(file){
  // Read only. No fallback to a network, no copy into the public cache.
  if(!file||file==='index')file='index.html';
  if(file==='sw.js'||file==='clear-cache.html'||file.includes('..'))return unavailable();
  const c=await existingEdition();
  const response=await c?.match(address(file));
  if(!response?.ok)return unavailable();
  const headers=new Headers(response.headers);
  headers.set('Cache-Control','no-store');
  for(const h of ['content-length','content-encoding','transfer-encoding'])headers.delete(h);
  if(file==='index.html'){
    const html=(await response.text()).replace('</head>','<link rel="stylesheet" href="../diffusion/evc-pub-lecture.css"><script defer src="../diffusion/evc-pub-edition.js"></script></head>');
    headers.set('Content-Security-Policy',"default-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'self'; form-action 'none'");
    return new Response(html,{headers});
  }
  return new Response(response.body,{headers});
}
async function publicAsset(file){
  const c=await caches.open(cacheName),key=address(file);
  const cached=await c.match(key);
  if(cached)return cached;
  const fresh=await fetchVerified(file);
  await c.put(key,fresh.clone());
  return fresh;
}
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET'||!event.request.url.startsWith(scope))return;
  const url=new URL(event.request.url);
  const file=canonical(url.pathname.slice(new URL(scope).pathname.length));
  if(file.startsWith('edition-locale/')){
    event.respondWith(localEdition(file.slice('edition-locale/'.length)));
  }else if(Object.hasOwn(manifest,file)){
    // An online update must reach the current network copy.
    if(file==='actualiser.html')event.respondWith(fetch(event.request,{cache:'no-store'}).catch(()=>publicAsset(file)));
    else if(file.endsWith('.mp3')&&event.request.headers.has('Range'))event.respondWith(partialSound(file,event.request.headers.get('Range')));
    else event.respondWith(publicAsset(file));
  }
});

// Lecture partielle hors connexion, y compris sur Safari mobile.
async function partialSound(file,range){
 const r=await publicAsset(file),m=/^bytes=(\d*)-(\d*)$/i.exec(range);
 if(!r.ok||!m||(!m[1]&&!m[2]))return r;
 const b=await r.arrayBuffer(),n=b.byteLength;
 const a=m[1]?Number(m[1]):Math.max(0,n-Number(m[2]));
 const z=m[1]&&m[2]?Math.min(n-1,Number(m[2])):n-1;
 if(a>z||a>=n)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+n}});
 return new Response(b.slice(a,z+1),{status:206,headers:{'Content-Type':'audio/mpeg','Content-Length':String(z-a+1),'Content-Range':'bytes '+a+'-'+z+'/'+n,'Accept-Ranges':'bytes'}});
}
