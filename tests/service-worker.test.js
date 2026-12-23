const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const source=fs.readFileSync(path.join(__dirname,'../sw.js'),'utf8');
const isPublic=process.env.GITHUB_ACTIONS==='true'||process.env.PUBLIC_PAGES==='1';
const artifact=isPublic?'dist-public':'dist';
const currentCache=source.match(/const CACHE_NAME = '([^']+)'/)[1];
async function asyncOffline(){throw Error('offline');}
function setup({failInstall=false,lookup,online,put,scope='https://example.test/geriatrie/'}={}){
  const handlers={},deleted=[];let skipped=0;const requested=[];
  const cache={put,addAll:async()=>{if(failInstall)throw Error('offline');},match:async key=>{requested.push(key);return lookup?lookup(key):new Response('cached');}};
  const context={URL,Request,Response,Set,caches:{open:async()=>cache,keys:async()=>['geriatrie-v280',currentCache,'other-app-v1'],delete:async key=>deleted.push(key)},
    self:{registration:{scope},location:{origin:'https://example.test'},addEventListener:(name,fn)=>handlers[name]=fn,skipWaiting:()=>{skipped++;},clients:{claim:async()=>{}}},
    fetch:online||asyncOffline};
  context.Request=class extends Request{constructor(url,options){super(new URL(url,context.self.registration.scope),options);}};
  vm.runInNewContext(source,context);
  return {handlers,deleted,requested,get skipped(){return skipped;}};
}
test('failed shell download rejects installation and does not activate',async()=>{
  const env=setup({failInstall:true});let pending;
  env.handlers.install({waitUntil:p=>pending=p});
  await assert.rejects(pending,/offline/);assert.equal(env.skipped,0);
});
test('activation preserves caches belonging to other applications',async()=>{
  const env=setup();let pending;env.handlers.activate({waitUntil:p=>pending=p});await pending;
  assert.deepEqual(env.deleted,['geriatrie-v280']);
});
test('versioned runtime scripts resolve offline against canonical precache keys',async()=>{
  const env=setup();let response;
  env.handlers.fetch({request:new Request('https://example.test/geriatrie/app.js?v=279'),respondWith:p=>response=p});
  assert.equal(await (await response).text(),'cached');
  assert.deepEqual(env.requested,['https://example.test/geriatrie/app.js']);
});
test('external resources and large media are not cached by the shell',()=>{
  const env=setup();let intercepted=false;
  for(const url of ['https://other.test/a.js','https://example.test/geriatrie/audio/a.mp3'])
    env.handlers.fetch({request:new Request(url),respondWith:()=>intercepted=true});
  assert.equal(intercepted,false);
});
test('Illustrations du manuel consultées hors ligne, sans enregistrer les réponses HTML',async()=>{
  const stored=new Map();
  let requests=0;
  const env=setup({
    lookup:key=>stored.get(key)?.clone(),
    put:(key,value)=>stored.set(key,value),
    online:async request=>{
      requests++;
      return new Response('body',{headers:{'Content-Type':request.url.includes('absent')?'text/html':'image/webp'}});
    }
  });
  const image=async path=>{
    let response,saved;
    env.handlers.fetch({
      request:{url:'https://example.test/geriatrie/'+path,destination:'image',method:'GET'},
      respondWith:p=>response=p,waitUntil:p=>saved=p
    });
    await saved;return response;
  };
  const path='images/figures/ch1.webp';
  assert.equal(await (await image(path+'?v=1')).text(),'body');
  assert.equal(await (await image(path)).text(),'body');
  assert.equal(requests,1);
  await image('images/crops/absent.jpg');
  assert.equal(stored.size,1);
  assert.equal(await image('images/autres/fond.png'),undefined);
  assert.equal(await image('video/sequence.mp4'),undefined);
});
test('all dynamically loaded scripts are present in the production output',()=>{
  const root=path.join(__dirname,'..');
  const html=fs.readFileSync(path.join(root,artifact,'index.html'),'utf8');
  const scripts=[...html.matchAll(/src: '([^']+)'/g)].map(m=>m[1].split('?')[0]);
  if(isPublic){
    scripts.push(...Array.from(html.matchAll(/<script src="([^"]+)"/g),m=>m[1].split('?')[0]));
    // La bibliothèque PowerPoint est demandée au premier téléchargement.
    // Vérifier son URL dans le chargeur et son empreinte dans le cache public.
    const loader='diffusion/evc-pub-export.js';
    assert(scripts.includes(loader));
    const code=fs.readFileSync(path.join(root,artifact,loader),'utf8');
    const onDemand=Array.from(code.matchAll(/tag\.src='([^']+)'/g),m=>m[1]);
    assert.deepEqual(onDemand,['diffusion/evc-pub-pptxgen.js']);
    const worker=fs.readFileSync(path.join(root,artifact,'sw.js'),'utf8');
    const manifest=JSON.parse(worker.match(/const manifest=(\{[^;]*\});/)[1]);
    for(const file of onDemand){
      const bytes=fs.readFileSync(path.join(root,artifact,file));
      assert.equal(require('node:crypto').createHash('sha256').update(bytes).digest('hex'),manifest[file]);
    }
    scripts.push(...onDemand);
    assert.deepEqual([...scripts].sort(),require('../tools/prepare-pages.cjs').staticFiles.filter(f=>f.endsWith('.js')&&!f.endsWith('-edition.js')&&!f.endsWith('/game.js')).sort());
    assert.doesNotMatch(html,/data-bundle|assets\/|images\/|drive\.google/);
  }else assert.ok(scripts.length>=20);
  for(const file of [...scripts,'sw.js','workspace.css']) assert.ok(fs.existsSync(path.join(root,artifact,file)),file);
});

test('NeuroGarde opens its own document for each offline entry point', async()=>{
  const env=setup();
  for (const mode of ['suite','fiches','doses','bilan','cours','debut','labo','plan','annales','signes']){
    let response;
    const href='https://example.test/geriatrie/neurogarde/index.html';
    env.handlers.fetch({request:{url:href+'?mode='+mode,mode:'navigate',method:'GET'},respondWith:p=>response=p});
    assert.equal(await (await response).text(),'cached');
    assert.equal(env.requested.at(-1),href);
  }
});
test('NeuroGarde runtime is fully included in the shell and static build',()=>{
  const core=vm.runInNewContext(source.slice(0,source.indexOf('const coreURLs'))+';CORE');
  const root=path.join(__dirname,'..',artifact);
  const home=fs.readFileSync(path.join(root,'index.html'),'utf8');
  for(const name of ['index.html','game.js','style.css','outfit.woff2','nunito.woff2',isPublic?'scene.jpg':'cover.webp']){
    const relative='./neurogarde/'+name;
    assert.ok(core.includes(relative),relative);
    assert.ok(fs.statSync(path.join(root,relative)).size>100,relative);
  }
  assert.doesNotMatch(home,/mode=signes|Observation 3D/);
  for(const mode of ['suite','bilan','cours','debut','plan'])assert.ok(home.includes('neurogarde/index.html?mode='+mode));
  assert.ok(!home.includes('neurogarde/index.html?mode=annales'));
  for (const k of ['conf','fall','dry','nut','skin','ions'])assert.ok(home.includes('neurogarde/index.html#topic:'+k));
  for (const mode of ['fiches','doses','labo'])assert.ok(fs.readFileSync(path.join(root,'neurogarde/game.js'),'utf8').includes(mode));
});
test('Each NeuroGarde scenario, diagram and dosage drill is complete',async()=>{
  await import('../neurogarde/verify.mjs');
});

function navigate(env,url){
  let pending;
  env.handlers.fetch({request:{url,method:'GET',mode:'navigate',redirect:'manual'},respondWith:p=>pending=p});
  return pending;
}
function afterRedirect(url){
  const r=new Response('Game',{headers:{'Content-Type':'text/html','Content-Security-Policy':"object-src 'none'"}});
  return Object.defineProperties(r,{redirected:{value:true},url:{value:url}});
}
test('Chute works after a cached redirect, for both the manual and a GitHub Pages subpath',async()=>{
  for(const base of ['geriatrie','geriatrie-app']){
    const scope='https://example.test/'+base+'/';
    const target=scope+'neurogarde/';
    const env=setup({scope,lookup:()=>afterRedirect(target)});
    for(const part of ['index.html#topic:fall','#topic:fall','index.html?mode=cours','index?mode=annales']){
      const response=await navigate(env,target+part);
      assert.equal(env.requested.at(-1),target+'index.html');
      assert.equal(response.redirected,false);
      assert.equal(response.headers.get('Content-Type'),'text/html');
      assert.equal(response.headers.get('Content-Security-Policy'),"object-src 'none'");
      assert.equal(await response.text(),'Game');
    }
    const manual=setup({scope,lookup:()=>afterRedirect(scope)});
    const annal=await navigate(manual,scope+'index.html?sujet=evcp-2024-39');
    assert.equal(annal.redirected,false);
    assert.equal(manual.requested.at(-1),scope+'index.html');
  }
});
test('storage failures, unrelated redirects and authentication redirects use the network',async()=>{
  const game='https://example.test/geriatrie/neurogarde/index.html#topic:fall';
  for(const lookup of [()=>{throw Error('unavailable cache')},()=>afterRedirect('https://example.test/login'),()=>afterRedirect('https://example.test/geriatrie/'),()=>afterRedirect('https://other.test/geriatrie/neurogarde/')]){
    const env=setup({lookup,online:async req=>new Response(req.url)});
    assert.equal(await (await navigate(env,game)).text(),game);
    assert.equal(navigate(env,'https://example.test/geriatrie/callback'),undefined);
  }
  assert.equal((await navigate(setup({lookup:()=>undefined}),game)).status,503);
});
