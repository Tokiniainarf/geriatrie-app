// A release is installed only when its complete shell is available.
const CACHE_NAME = 'geriatrie-v315';
const CORE = [
  './evc-series.js', './evc-annales.js',
  './assets/annales/ecg-blanc-2.png',
  './evc-annales.css',
  './quiz-corrections.css',
  './assets/annales/blanc-1.pdf',
  './assets/annales/blanc-2.pdf',
  './assets/annales/blanc-3.pdf',
  './assets/annales/p2017-1-3.png',
  './assets/annales/p2019-1-6.png',
  './assets/annales/p2023-1-7.jpg',
  './assets/annales/p2023-1-8.jpg',
  './assets/annales/p2025-1-1.jpg',
  './assets/annales/p2025-3-2.jpg',
  './assets/annales/revisions.pdf',

  './essentiels-a.js','./essentiels-b.js','./essentiels-c.js','./essentiels.css',
  './manuel-evc.css','./protocoles-evc.css','./presentations.css',
  './','./index.html','./style.css','./workspace.css','./pulse.css','./mobile.css','./revision.css','./fiches.js','./medicaments.js','./college-layout.js','./pocket.js','./editorial.js','./training.js','./workspace.js','./manifest.json',
  './neurogarde/index.html',
  './neurogarde/game.js',
  './neurogarde/src/programme.js','./neurogarde/src/floor-story.js','./neurogarde/src/parcours.js',
  './neurogarde/src/paliers.js',
  './neurogarde/src/round-checks.js',
  './neurogarde/src/suite.js',
  './neurogarde/src/annals.js',
  './neurogarde/src/circuit.js',
  './neurogarde/src/armoire.js',
  './neurogarde/src/paths.js',
  './neurogarde/src/evolution.js',
  './neurogarde/src/strength.js',
  './neurogarde/src/consult.js',
  './neurogarde/src/bedside-cases.js',
  './neurogarde/src/indexation.js',
  './neurogarde/src/sources.js',
  './neurogarde/src/cases.js',
  './neurogarde/src/practical.js',
  './neurogarde/src/data.js',
  './neurogarde/src/rounds.js',
  './neurogarde/src/icons.js',

  './neurogarde/style.css',
  './neurogarde/cover.webp', './neurogarde/scene.jpg',
  './neurogarde/outfit.woff2',
  './neurogarde/nunito.woff2',
  './neurogarde/outfit-LICENSE.txt',
  './neurogarde/nunito-LICENSE.txt',
  './neurogarde/three-LICENSE.txt',
  './data-bundle.js','./college.js','./practice-data.js','./annales-authentiques.js','./annales-texte.js',
  './annales-corrections.js','./protocoles-has-officiels.js','./clinical-pathways.js',
  './notebook-decks-data.js','./podcasts-data.js','./podcasts-app.js','./podcasts.css',
  './notebook-interactive.js','./calculateurs.js','./clinical-entretien.js','./clinical-entretien.css','./clinical-assistant.js','./quiz.js',
  './dashboard.js','./appsearch.js','./erreurs-journal.js','./graph.js','./brainfeed.js',
  './app.js','./icons/icon-192.png','./icons/icon-512.png'
];
const coreURLs = new Set(CORE.map(path => new URL(path, self.registration.scope).href));
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME)
    .then(cache => cache.addAll(CORE.map(path => new Request(path,{cache:'reload'}))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(key => /^geriatrie-v\d+$/.test(key) && key !== CACHE_NAME)
    .map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('message', event => {
  if(event.data?.type === 'SKIP_WAITING') self.skipWaiting();
});
// A host may serve /neurogarde/index.html as /neurogarde/.
// Both paths load the game, including when a user opens a bookmarked case offline.
const scope=self.registration.scope;
const docs=new Map();
for(const prefix of ['', 'neurogarde/']){
  const file=new URL(prefix+'index.html',scope).href;
  for(const name of ['','index','index.html']) docs.set(new URL(prefix+name,scope).href,file);
}
function keyFor(input){
  const u=new URL(input);
  u.search='';u.hash='';
  return docs.get(u.href)||u.href;
}
async function fromCache(key){
  const cache=await caches.open(CACHE_NAME);
  const cached=await cache.match(key);
  if(!cached?.redirected) return cached;
  // Never replay a login, an external redirect, or the wrong app shell.
  if(!cached.url||keyFor(cached.url)!==key||!cached.ok)return null;
  // A navigation with redirect mode "manual" rejects a response that has
  // already followed a redirect. Keep the content without the redirect history.
  return new Response(cached.body,{status:cached.status,statusText:cached.statusText,headers:cached.headers});
}
self.addEventListener('fetch', event => {
  const request=event.request;
  if(request.method!=='GET')return;
  const url=new URL(request.url);
  if(url.origin!==self.location.origin)return;
  const key=keyFor(url);
  if(!coreURLs.has(key)){
    // Only keep the book illustrations the reader has actually used.
    const relative=key.startsWith(scope)?key.slice(scope.length):'';
    if(request.destination==='image'&&/^images\/(?:figures\/|crops\/|chapters\/|p\d+_)[^?]+\.(?:jpg|jpeg|png|webp)$/i.test(relative)){
      const pending=(async()=>{
        const cached=await fromCache(key).catch(()=>null);
        if(cached)return {response:cached};
        const response=await fetch(request);
        if(!response.ok||response.redirected||!response.headers.get('content-type')?.startsWith('image/'))return {response};
        const copy=response.clone();
        const saved=caches.open(CACHE_NAME).then(c=>c.put(key,copy)).catch(()=>{});
        return {response,saved};
      })();
      event.respondWith(pending.then(r=>r.response));
      event.waitUntil(pending.then(r=>r.saved).catch(()=>{}));
    }
    return;
  }
  event.respondWith((async()=>{
    try {
      const cached=await fromCache(key);
      if(cached)return cached;
    } catch { /* Browser storage can be disabled or deleted during an update. */ }
    try {return await fetch(request);}
    catch {return new Response('Contenu indisponible hors ligne. Reconnectez-vous pour terminer le téléchargement.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});}
  })());
});
