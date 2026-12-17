const test = require('node:test');
const assert = require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const read = f=>fs.readFileSync(f,'utf8');
const host={},store=new Map();
const ctx=vm.createContext({
  window:{},URL,console,
  document:{getElementById:()=>host},
  localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)}
});
const run=code=>vm.runInContext(code,ctx);
const load=name=>run(read(name+'.js'));
for(const name of ['annales-authentiques','annales-corrections','annales-texte','evc-series','evc-annales'])load(name);
const api=ctx.window.EvcAnnals,all=api.catalogue();
const sessions=Array.from(new Set(all.map(x=>x.session)),id=>api.resolve(id));
const total=list=>list.reduce((n,x)=>n+x.rows.length,0);

test('Les écrits restent séparés par épreuve, session et provenance',()=>{
  const ext=sessions.filter(s=>/^evc[fp]-/.test(s.id));
  const f=ext.filter(s=>s.code==='F'),p=ext.filter(s=>s.code==='P');
  assert.deepEqual([f.length,total(f),p.length,total(p)],[16,251,15,187]);
  assert.equal(api.resolve('evcf-2022'),undefined);
  assert.equal(api.resolve('evcp-2021-32').id,'evcp-2020');
  assert.match(api.resolve('evcp-2020').warning,/2021/);
  assert.equal(api.resolve('evcf-non-date-24').id,'evcf-2020');
  assert.equal(api.resolve('evcp-2024-39').id,'evcp-2024');
  assert.equal(api.resolve('interne-2025').rows.length,10);
  for(const n of [1,2,3])assert.equal(api.resolve('blanc-'+n+'-f').rows.length,35);
  const practice=sessions.filter(s=>s.mode==='blancs'&&s.code==='P');
  assert.equal(practice.reduce((n,s)=>n+s.cases.length,0),9);
  assert.equal(total(practice),66);
  for(const id of ['social','pharmaco','surprises'])assert.equal(api.resolve(id).rows.length,35);
});

test('Chaque résultat ouvre sa propre question, avec corrigé et illustration disponibles',()=>{
  assert.equal(all.length,724);
  assert.equal(new Set(all.map(x=>x.id)).size,all.length);
  const sw=read('sw.js');
  let figures=0;
  for(const r of all){
    const s=api.resolve(r.session),t=s.rows[r.index-1].item;
    assert.equal(t.id,r.id);
    assert.ok(t.q.trim()&&t.a.length&&t.a.every(v=>v.trim()),r.id);
    assert.doesNotMatch(r.text,/\bundefined\b|\[object Object\]|\ufffd|drive\.google|file:\/\//i,r.id);
    if(s.mode==='authentiques'||s.mode==='revision')assert.equal(new URL(t.ref).protocol,'https:',t.id);
    if(t.options)assert.ok(t.correct.every(i=>i>=0&&i<t.options.length));
    if(t.img){
      assert.ok(fs.statSync('assets/annales/'+t.img).size>5000);
      assert.ok(sw.includes('assets/annales/'+t.img));
      figures++;
    }
    api.mount(s.mode,{session:r.session,index:r.index});
    assert.ok(host.innerHTML.includes('id="written-'+r.id+'"'));
    assert.equal(host.innerHTML.includes('class="wrAnswer" open'),s.mode==='revision');
    assert.doesNotMatch(host.innerHTML,/\[object Object\]|\bundefined\b|\*\*/);
  }
  assert.equal(figures,7);
  for(const f of ['blanc-2.pdf','revisions.pdf']){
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
  assert.deepEqual([...api.resolve('interne-2025').rows[1].item.correct],[1,2,3,4]);
  assert.deepEqual([...api.resolve('interne-2025').rows[7].item.correct],[0,1,2,3,4]);
});

test('Tous les cas courts ont un titre, un énoncé et un corrigé affichable',()=>{
  load('data-bundle');load('editorial');
  const app=read('app.js');
  run(app.slice(app.indexOf('function hasUnsafeGlycemiaMismatch'),app.indexOf('function renderSafeTrainingAnswer')));
  const cases=run(app.slice(app.indexOf('function availableAnnales()'),app.indexOf('function renderAnnales()'))+';availableAnnales()');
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
    if(q.category==='annale'){
      const i=Number(q.id.split('-').pop());
      assert.deepEqual([...q.right],[...api.resolve('interne-2025').rows[i].item.correct]);
    }
  }
});
