---
layout: null
permalink: /sw.js
---
/* Cache de l’édition publique. L’ancienne bibliothèque reste sur l’appareil qui l’a téléchargée. */
'use strict';
const version="7cac158139d02440";
const manifest={
  "clinical-assistant.js": "cb1bb0afe6d116454cdc40abf302cb003422c72f6c45b2d16824ac55f583cf00",
  "clinical-pathways.js": "7a7254c4575510c5290fa28c05dc67e07b6f822a8f476fbd2e300807287c3086",
  "diffusion/evc-pub-annales.js": "62a0f58d2fa0409883405223dbb5cd19693ae7fb00272e95a55e9aeaa1e960ba",
  "diffusion/evc-pub-app.webmanifest": "c501d3c568b02ba0362742ae7e0f78bcb7a82804995374157b2d78dde5d49b66",
  "diffusion/evc-pub-application.js": "8206b028e8fb0766ba0013338b14d1a516b03aab03e4aae0a81879e1f5d4143c",
  "diffusion/evc-pub-base.js": "71d9837627f5dbb6e8e9b935bd8afd8668671c94e03669095e3a7e0f444ef3d9",
  "diffusion/evc-pub-cours.js": "8bc4d357651759e31c0d7ffd5eb7f9b8fe433c934f05e6f3d88f443005a4b8c6",
  "diffusion/evc-pub-ecg.png": "c88d4d12d1cb417a6d759d004cc229bc8af89e285f202cbd66a2fb38bf5e799a",
  "diffusion/evc-pub-edition.js": "de63ab242471b0e79a1c835a43d0287511ad62dbc7ee7528e272dd8d1bbf9434",
  "diffusion/evc-pub-icone.svg": "62d3757e8f616c8747c3046852c57ccd9ff23f073d1e15d7d034a0d4b51fbb8d",
  "diffusion/evc-pub-lecture.css": "4d70efcc1d32d2c1cd0b5e7e38b2cd9bb1810e7ee0bfa75d2ce2b1087ce56abd",
  "diffusion/evc-pub-manuel.js": "50e4ac948c3b53926cf32aabe341622da386f6d87bafb66aec3389cb617567fe",
  "diffusion/evc-pub-pharmacie.js": "fcec8c2354f9a105a4ba9c5ea7b569f78708192e41cb1b62d6efa31e8d4ff7e8",
  "diffusion/evc-pub-reperes.js": "03af4640a8f3ad5eddcaafa7707da7eb6ee221a74f9188e61536be9ccf90bef8",
  "diffusion/evc-pub-talon-0.webp": "9fc971b27b94c65e7648f531453342d9240e4286f440ebe60fddb18bc21089d2",
  "diffusion/evc-pub-talon-1.webp": "560faa99dc2473a7e788c05dc802ea7e5cfdb4119315a1e3a93599f0f49b5968",
  "essentiels-a.js": "71d36916d276915e394774f1e54e8e916f2a04d6b3dd73786683592cea8d8d47",
  "essentiels-b.js": "1e43fbc4a8ef5ba41d96554166b8b5495c0cd8a5aa4323b9db86966c72874b1b",
  "essentiels-c.js": "d2468c89a2e2fba5c78602e725b5c5e56de079cb167f90968efd619d61d87eec",
  "essentiels.css": "ac4915ce47c9b68d93ae215e0078a4947064e4af3c4ae4ed0e256503de91756b",
  "evc-annales.css": "8f0b4e3d9f327efe455fee308e9352cea17ee3601183a1cda72616acdb91276c",
  "evc-annales.js": "a7399da8d294d4f2dfb245cb9504f231ec62e1a253daae542f5d6a6bd0371ae2",
  "evc-series.js": "82d9d4cababc6205dd1c3a3ce0130b0820573af7911cd90729e9c6700c955545",
  "fiches.js": "22e7dec3e6790c7572254a69086555b21e5fe4b4234862b1a670eb41e8eb6494",
  "manuel-evc.css": "ef2504bce78e3dc9543d785a22326ffa13a7c14e4b7a8210e810a4bc6b2b0192",
  "mobile.css": "f1bc2219637ec6981c93cf163c4fab56b5fec4cbd0c33ac5b316caa2257f6272",
  "neurogarde/game.js": "4c23b632eae8276c3d73d58153be462abe3e9b4c3a9d6edbde30175984260f8c",
  "neurogarde/nunito-LICENSE.txt": "6632e6c45fcc18cc03909a0a53d84e9775185e06203ff80d6367cf93959b91a8",
  "neurogarde/nunito.woff2": "29e3890496844a9ea81975c52771c587c872b4eb317026422d1995b88d21b57d",
  "neurogarde/outfit-LICENSE.txt": "0e5fcef5d93bfcae273c11c00f0bb453d3b5491860e1ac8b658767b7577c938f",
  "neurogarde/outfit.woff2": "6c18d579fd87c3776be068b762cbc83fde3acb543d49eabd3ade842eb987e887",
  "neurogarde/scene.jpg": "dac77cfb70c239c57a03e24628b6152c3c095805233221623d444967002bce2a",
  "neurogarde/src/pansements.js": "4c71aab23cec46d4aae7284e9630d3f2a725ee6ad14501ec36d31cf5b941406b",
  "neurogarde/src/parcours.js": "2ac15732691c70a5c23b50f05f9b020c210d03b18bb0ec23076303b69d0d163c",
  "neurogarde/style.css": "1ec7f0542a14743759530189a2bccee6faf65018d9aef215fdd15f16e150cd70",
  "neurogarde/three-LICENSE.txt": "4c40a1ef62450b857c3b2aaf294936304cd552d965fbcd9d32d4c5bcf4ba4454",
  "protocoles-evc.css": "b28ed2efe4d56d8ff1ecc9a6fed9d750846581b7c4b3910719d0e9e0a1bda3ce",
  "protocoles-has-officiels.js": "4eb825ef090b7710cfe5d1693b11b03916a18e91ffd8778fdd45c5f6b54ad229",
  "pulse.css": "bc2a7fba841216c214aba69fca52532bd5683b698210ccec958fcee30c3df88b",
  "revision.css": "41672341b1fe6b8bec4b536a0f6be390bee376ab12c8559e3ae75e5bb292db82",
  "style.css": "484fd66b54b408d5cdfde16a6b5a573124960a604c3dc6217dcb269ef91085b8",
  "workspace.css": "db5203b118c0a7ddc539e5496090fbf16d26769b879c28c0984e101a224cb21a",
  "workspace.js": "7c78166a3a3354adeb17e60b25ca399931be24df5140ebc58621b32e8911cc1e",
  "index.html": "9d94cdbd5333abc0c07009a61089531ec8f04a09520297634e0c4f96261e5490",
  "neurogarde/index.html": "3ff4860843d8ed823b0eb36c7bf20f62ab1b0933479b13f2db566106fc0fbb65",
  "actualiser.html": "dc59379e949728f125d62942c1dd7f3b357869588d71787407c32dbb41c52e87"
};
const scope=self.registration.scope;
const prefix='geriatrie-public-'+new URL(scope).pathname+'-';
const cacheName=prefix+version;
const address=f=>new URL(f,scope).href;
const canonical=p=>p.replace(/^(neurogarde\/)?(index)?$/,'$1index.html');
const unavailable=()=>new Response('Ressource indisponible sur cet appareil.',{status:404,headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'}});
async function fetchVerified(f){
  const u=new URL(f,scope);
  u.searchParams.set('edition',manifest[f].slice(0,12));
  const response=await fetch(u,{cache:'reload',redirect:'error',credentials:'omit'});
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
  const files=Object.keys(manifest);
  await Promise.all(Array.from({length:6},async()=>{
    while(files.length){
      const f=files.pop();
      await target.put(address(f),await fetchVerified(f));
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
  if(e.data?.type==='edition')e.waitUntil(existingEdition().then(c=>e.ports[0]?.postMessage({version,personal:!!c})));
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
    else event.respondWith(publicAsset(file));
  }
});
