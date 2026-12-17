const test = require('node:test');
const assert = require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const read = f=>fs.readFileSync(f,'utf8');
const host={},store=new Map();
const ctx=vm.createContext({
  window:{},URL,console,sw:(view,opts)=>{host.opened={view,...opts}},
  document:{getElementById:()=>host},
  localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)}
});
const run=code=>vm.runInContext(code,ctx);
const load=name=>run(read(name+'.js'));
for(const name of ['annales-authentiques','annales-corrections','annales-texte','evc-annales'])load(name);
const api=ctx.window.EvcAnnals,all=api.catalogue();
const sessions=Array.from(new Set(all.map(x=>x.session)),id=>api.resolve(id));
const total=list=>list.reduce((n,x)=>n+x.rows.length,0);

test('Les écrits restent séparés par épreuve, session et provenance',()=>{
  const ext=sessions.filter(s=>/^evc[fp]-/.test(s.id));
  const f=ext.filter(s=>s.code==='F'),p=ext.filter(s=>s.code==='P');
  assert.deepEqual([f.length,total(f),p.length,total(p)],[16,251,15,187]);
  assert.equal(api.resolve('evcf-2022'),undefined);
  assert.equal(api.resolve('evcp-2021-32').id,'evcp-2020');
  assert.equal(api.resolve('evcp-2021'),undefined);
  assert.equal(api.resolve('evcf-non-date-24').id,'evcf-2020');
  assert.equal(api.resolve('evcp-2024-39').id,'evcp-2024');
  assert.equal(ext.length,sessions.length);
  for(const s of sessions)assert.equal(new URL(s.archive).hostname,'www.cng.sante.fr',s.id);
  for(const id of ['interne-2025','blanc-1-f','social','pharmaco','surprises'])assert.equal(api.resolve(id),undefined);
});

test('Les anciens liens de simulation retrouvent les quatre PDF, sans gonfler les annales',()=>{
  const shell=read('index.html');
  assert.equal((shell.match(/id="practiceNav"/g)||[]).length,1);
  assert.doesNotMatch(shell,/writtenTabs|switchAnnalesMode|annalesContent|evc-series.js|cas corrigés|examens? corrigés?/i);
  assert.match(shell,/Jeu 3D/);
  assert.match(read('workspace.js'),/neurogarde\/index.html/);
  api.papers();
  assert.equal(api.documents.length,4);
  const links=[...host.innerHTML.matchAll(/href="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(links.length,4);
  assert.deepEqual(links,['blanc-1','blanc-2','blanc-3','revisions'].map(k=>'assets/annales/'+k+'.pdf'));
  for(const n of [1,2,3])for(const code of ['f','p']){
    api.open('blanc-'+n+'-'+code,7);
    assert.deepEqual(host.opened,{view:'sujets',paper:'blanc-'+n});
  }
  for(const id of ['social','pharmaco','surprises']){
    api.open(id);
    assert.deepEqual(host.opened,{view:'sujets',paper:'revisions'});
  }
  api.open('evcp-2024',7);
  assert.deepEqual(host.opened,{view:'annales',session:'evcp-2024',index:7});
  api.mount({session:'evcf-2021'});
  assert.match(host.innerHTML,/disabled>Pratique indisponible/);
  host.onchange({target:{dataset:{select:'year'},value:'2020'}});
  assert.match(host.innerHTML,/written-q2020-1-1/);
  host.onchange({target:{dataset:{select:'session'},value:'evcp-2020'}});
  assert.match(host.innerHTML,/written-p2020-1-1/);
  host.onchange({target:{dataset:{select:'year'},value:'2021'}});
  assert.match(host.innerHTML,/written-q2021-1-1/);
});

test('Chaque résultat ouvre sa propre question, avec corrigé et illustration disponibles',()=>{
  assert.equal(all.length,438);
  assert.equal(new Set(all.map(x=>x.id)).size,all.length);
  const sw=read('sw.js');
  let figures=0;
  for(const r of all){
    const s=api.resolve(r.session),t=s.rows[r.index-1].item;
    assert.equal(t.id,r.id);
    assert.ok(t.q.trim()&&t.a.length&&t.a.every(v=>v.trim()),r.id);
    assert.doesNotMatch(r.text,/\bundefined\b|\[object Object\]|\ufffd|drive\.google|file:\/\//i,r.id);
    assert.equal(new URL(t.ref).protocol,'https:',t.id);
    if(t.options)assert.ok(t.correct.every(i=>i>=0&&i<t.options.length));
    if(t.img){
      assert.ok(fs.statSync('assets/annales/'+t.img).size>5000);
      assert.ok(sw.includes('assets/annales/'+t.img));
      figures++;
    }
    api.mount({session:r.session,index:r.index});
    assert.ok(host.innerHTML.includes('id="written-'+r.id+'"'));
    assert.equal((host.innerHTML.match(/Voir le corrigé/g)||[]).length,1);
    assert.ok(host.innerHTML.includes(s.archive));
    assert.match(host.innerHTML,/corrigé non officiel/);
    assert.doesNotMatch(host.innerHTML,/class="wrAnswer" open|data-do="show"/);
    assert.doesNotMatch(host.innerHTML,/\[object Object\]|\bundefined\b|\*\*/);
  }
  assert.equal(figures,6);
  for(const f of ['blanc-1.pdf','blanc-2.pdf','blanc-3.pdf','revisions.pdf']){
    assert.ok(sw.includes('assets/annales/'+f));
    assert.equal(fs.readFileSync('assets/annales/'+f).subarray(0,5).toString(),'%PDF-');
  }
  assert.equal(api.answerHTML('**Test** <b> &'),'<p><strong>Test</strong> &lt;b&gt; &amp;</p>');
});

test('Les consignes numériques restent distinctes de la synthèse et de la note',()=>{
  const item=(year,n)=>api.resolve('evcf-'+year).rows[n-1].item;
  assert.equal(item(2023,2).a.length,4);
  assert.equal(item(2023,3).a.length,5);
  assert.equal(item(2024,10).a.length,6);
  assert.equal(item(2025,2).a.length,5);
  assert.match(item(2025,2).synthese,/préfragile/);
  assert.deepEqual([...run('ANNALES_CORRECTIONS.qcm2025[1].correct')],[1,2,3,4]);
  assert.deepEqual([...run('ANNALES_CORRECTIONS.qcm2025[7].correct')],[0,1,2,3,4]);
});

test('Tous les cas courts ont un titre, un énoncé et un corrigé affichable',()=>{
  load('data-bundle');load('editorial');
  const app=read('app.js');
  run(app.slice(app.indexOf('function hasUnsafeGlycemiaMismatch'),app.indexOf('function getProtoBodySteps')));
  const arrays=read('editorial.js').match(/const archives=(\[[^;]+\]);/)[1];
  const cases=run(arrays+'.flat().filter(a=>a.title&&!a.juryTips&&a.questions?.length)');
  assert.doesNotMatch(read('appsearch.js'),/availableAnnales|navAnnalesFocus/);
  assert.equal(cases.length,111);
  assert.equal(cases.reduce((n,c)=>n+c.questions.length,0),305);
  for(const c of cases){
    assert.ok(c.title.length>2&&!c.juryTips,c.id);
    for(const q of c.questions){
      assert.ok(q.q.trim()&&q.a.trim(),c.id);
      assert.equal(ctx.hasUnsafeGlycemiaMismatch(q.a),false,c.id);
    }
  }
});

test('Le quiz et les sujets internes utilisent la même correction après mélange des choix',()=>{
  ctx.window.addEventListener=()=>{};
  for(const name of ['college-layout','practice-data','college','training','quiz'])load(name);
  const bank=run('Training.bank()'),render=run('QuizMode.correctionHTML');
  assert.equal(bank.length,311);
  for(const q of bank){
    const html=render(q);
    assert.ok(q.why?.trim(),q.id);
    assert.equal((html.match(/<li>/g)||[]).length,q.right.length,q.id);
    assert.doesNotMatch(html,/undefined|NaN|\[object Object\]/);
    assert.notEqual(q.category,'annale');
    if(q.id.startsWith('interne-25-')){
      const i=Number(q.id.split('-').pop());
      assert.deepEqual([...q.right],[...run('ANNALES_CORRECTIONS.qcm2025['+i+'].correct')]);
    }
  }
});
