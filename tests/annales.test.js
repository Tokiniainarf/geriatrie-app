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
  assert.equal(api.resolve('evcp-2021'),undefined);
  assert.equal(api.resolve('evcf-non-date-24').id,'evcf-2020');
  assert.equal(api.resolve('evcp-2024-39').id,'evcp-2024');
  assert.equal(ext.length,sessions.length);
  for(const s of sessions)assert.equal(new URL(s.archive).hostname,'www.cng.sante.fr',s.id);
  for(const id of ['interne-2025','absent'])assert.equal(api.resolve(id),undefined);
});

test('Les entraînements sont intégrés, séparés des annales et accessibles par les anciens liens',()=>{
  const shell=read('index.html');
  for(const view of ['annales','sujets'])assert.equal(shell.split('data-practice="'+view+'"').length-1,1);
  assert.ok(shell.indexOf('evc-series.js')>0&&shell.indexOf('evc-series.js')<shell.indexOf('evc-annales.js'));
  assert.match(shell,/Jeu 3D/);
  assert.match(read('workspace.js'),/neurogarde\/index.html/);
  const training=api.trainingCatalogue();
  assert.equal(training.length,276);
  assert.equal(new Set(all.concat(training).map(r=>r.id)).size,714);
  assert.deepEqual(Array.from(api.documents,d=>d.rows.length),[57,55,59,35,35,35]);
  for(const doc of api.documents){
    api.papers(doc.id);
    assert.equal((host.innerHTML.match(/class="wrArticle"/g)||[]).length,doc.rows.length);
    assert.equal((host.innerHTML.match(/Voir le corrigé/g)||[]).length,doc.rows.length);
    assert.doesNotMatch(host.innerHTML,/CNG|Tout lire|Précédente|Suivante|class="wrAnswer" open|undefined|\*\*/);
    assert.ok(host.innerHTML.includes(doc.href));
    for(const {item:t} of doc.rows){
      assert.ok(t.q.trim()&&t.a.every(v=>v.trim())&&host.innerHTML.includes('written-'+t.id));
    }
  }
  for(const n of [1,2,3])for(const code of ['f','p']){
    const id='blanc-'+n+'-'+code;
    api.open(id,7);
    assert.deepEqual(host.opened,{view:'sujets',paper:id,index:7});
  }
  api.papers('blanc-2-p',4);
  assert.match(host.innerHTML,/<progress [^>]*value="39" max="55"/);
  assert.doesNotMatch(host.innerHTML,/data-select="jump"/);
  assert.match(host.innerHTML,/Bilan et accès par numéro/);
  assert.match(host.innerHTML,/ecg-blanc-2.png/);
  assert.match(host.innerHTML,/href="\?fiche=11"/);
  assert.match(host.innerHTML,/href="\?fiche=14"/);
  assert.match(host.innerHTML,/Astuce EVC/);
  assert.match(read('sw.js'),/assets\/annales\/ecg-blanc-2.png/);
  assert.match(read('sw.js'),/evc-series.js/);
  assert.equal(api.resolve('blanc-2').rows[38].item.id,'b2P-1-4');
  assert.equal(api.resolve('blanc-2').rows[54].item.id,'b2P-2-9');
  assert.equal(api.resolve('blanc-2').rows[5].item.a.length,2);
  for(const id of ['social','pharmaco','surprises']){
    api.open(id,5);
    assert.deepEqual(host.opened,{view:'sujets',paper:id,index:5});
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
    assert.equal((host.innerHTML.match(/Voir le corrigé/g)||[]).length,s.rows.length);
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

test('Pages affiche les 251 fondamentales et 187 pratiques, sans renvoi obligatoire ni correction anticipée',()=>{
  const sheet={};
  const page=vm.createContext({
    window:{},URL,EvcPublic:{},document:{getElementById:()=>sheet},
    localStorage:{getItem:()=>null,setItem(){},removeItem(){}}
  });
  for(const name of ['diffusion/evc-pub-annales','evc-series','evc-annales'])
    vm.runInContext(read(name+'.js'),page);
  const reader=page.window.EvcAnnals;
  const counters={F:[],P:[]};
  let documents=0;
  assert.equal(reader.catalogue().length,438);
  assert.equal(reader.resolve('evcf-2022'),undefined);
  for(const original of sessions){
    const published=reader.resolve(original.id);
    reader.mount({session:original.id});
    counters[original.code].push([published.year,published.rows.length]);
    assert.equal(published.rows.length,original.rows.length);
    assert.ok(sheet.innerHTML.includes('Annales '+(published.code==='F'?'fondamentales':'pratiques')+' · '+published.year));
    assert.ok(sheet.innerHTML.includes(published.rows.length+' questions ·'));
    assert.equal(Boolean(published.warning),Boolean(original.warning));
    assert.equal(Boolean(published.instruction),Boolean(original.instruction));
    if(original.code==='F')assert.doesNotMatch(sheet.innerHTML,/<option value="2021"[^>]*disabled/);
    assert.equal(published.cases.length,original.cases.length);
    assert.doesNotMatch(sheet.innerHTML,/publicArchive|Ouvrir le sujet du CNG|Document à consulter/);
    const cards=sheet.innerHTML.split('<article id="written-').slice(1);
    assert.equal(cards.length,original.rows.length);
    for(const [i,row] of published.rows.entries()){
      const t=row.item,src=original.rows[i].item,card=cards[i];
      assert.equal(t.id,src.id);
      assert.equal(JSON.stringify(t.a),JSON.stringify(src.a));
      const bundled=['q2019-2-7','q2011-1-7'].includes(t.id);
      assert.equal(Boolean(t.before),Boolean(src.before)||bundled);
      assert.equal(Boolean(t.document),Boolean(src.img));
      assert.equal(t.img,undefined);
      assert.ok(t.q.length>10&&!/^Question [0-9]+$/.test(t.q),t.id);
      assert.equal(t.repere,undefined);
      assert.equal(Boolean(row.c.intro),Boolean(original.rows[i].c.intro));
      assert.equal(Boolean(row.c.focus),Boolean(row.c.intro));
      assert.doesNotMatch(card,/wrDraft|Ma réponse|textarea/);
      assert.ok(card.startsWith(t.id+'"'));
      assert.match(card,/<h2>.+<\/h2>/);
      assert.match(card,/<details class="wrAnswer">/);
      assert.ok(card.indexOf('<h2>')<card.indexOf('<details class="wrAnswer">'));
      if(!row.c.intro)assert.doesNotMatch(card,/wrCase|wrHistory|wrSynopsis/);
      else if(row.k)assert.match(card,/Relire l’énoncé/);
      else assert.match(card,/class="wrCase"/);
      if(t.document)documents++;
    }
  }
  assert.deepEqual(counters.F,[[2025,35],[2024,23],[2023,35],[2021,23],[2020,15],[2019,17],[2018,28],[2017,16],[2016,6],[2015,10],[2014,10],[2013,6],[2012,5],[2011,10],[2010,8],[2009,4]]);
  assert.deepEqual(counters.P,[[2025,25],[2024,18],[2023,20],[2020,9],[2019,10],[2018,27],[2017,18],[2016,7],[2015,7],[2014,9],[2013,9],[2012,5],[2011,10],[2010,8],[2009,5]]);
  assert.equal(documents,6);
  reader.mount({session:'evcf-2018'});
  const fourth=sheet.innerHTML.split('id="written-q2018-1-4"')[1].split('class="wrAnswer"')[0];
  assert.match(fourth,/116 mmol/);
  assert.match(fourth,/hydrochlorothiazide/);
  assert.doesNotMatch(fourth,/hémolysé|base droite/);
  reader.mount({session:'evcf-2019'});
  const last=sheet.innerHTML.split('id="written-q2019-2-8"')[1].split('class="wrAnswer"')[0];
  assert.match(last,/62 kg/);
  assert.match(last,/32 g\/L/);
  assert.doesNotMatch(last,/dénutrition sévère/);
  reader.mount({session:'evcf-2021'});
  assert.match(sheet.innerHTML,/<option value="evcp-2021"[^>]*disabled/);
  reader.mount({session:'evcp-2024'});
  const six=sheet.innerHTML.split('id="written-p2024-1-6"')[1].split('</article>')[0];
  assert.match(six,/CRP 75/);
  assert.match(six,/26\/min/);
  assert.match(six,/89 % en air ambiant/);
  assert.match(six,/<h2>Quels examens complémentaires/);
  assert.doesNotMatch(six.split('class="wrAnswer"')[0],/J3|halopéridol|Radiographie thoracique/);
});

test('Feed et écrits partagent 300 questions ChatGPT et les 171 questions Gemini sans modifier les annales',()=>{
  const sheet={},local=new Map();
  const app=vm.createContext({
    window:{},URL,EvcPublic:{},document:{getElementById:()=>sheet},
    localStorage:{getItem:k=>local.get(k),setItem:(k,v)=>local.set(k,v),removeItem:k=>local.delete(k)}
  });
  for(const name of ['diffusion/evc-pub-annales','evc-series','diffusion/evc-pub-blancs-chatgpt','diffusion/evc-pub-reperes-blancs','diffusion/evc-pub-priorite','evc-annales'])
    vm.runInContext(read(name+'.js'),app);
  const api=app.window.EvcAnnals,feed=api.feed,[priority,...mocks]=feed.mocks(),seen=new Set();
  assert.equal(feed.subjects().length,31);
  assert.equal(api.catalogue().length,438);
  assert.equal(api.trainingCatalogue().length,576);
  assert.deepEqual(Array.from(mocks,s=>s.rows.length).sort((a,b)=>a-b),[55,57,59,60,60,60,60,60]);
  assert.ok(mocks.every((s,i)=>!i||mocks[i-1].priority.all>=s.priority.all));
  assert.equal(mocks[0].id,'chatgpt-4');
  assert.equal(mocks[0].priority.score,'19,4 %');
  const originals=vm.runInContext('EVC_SERIES.blancs.flatMap(s=>s.cases.flatMap(c=>c.items))',app);
  for(const s of mocks){
    for(const [code,start,count] of [['F',1,35],['P',36,s.rows.length-35]]){
      const view=feed.splitPaper(s,start);
      assert.equal(view.rank,1);
      const scores=view.paper.rows.map(r=>parseFloat(r.item.forecast.p.replace(',','.')));
      assert.ok(Math.abs(scores.reduce((sum,n)=>sum+n,0)/count-parseFloat(s.priority[code].replace(',','.')))<.101);
      assert.ok(feed.mockName(s).includes(s.priority.score));
      assert.equal(view.paper.track,code);
      assert.equal(view.paper.rows.length,count);
      assert(view.paper.rows.every(row=>row.code===code));
      assert.equal(feed.absolute(view.paper,count),start+count-1);
      api.papers(s.id,start);
      assert.ok(sheet.innerHTML.includes('data-track="'+code+'" aria-pressed="true"'));
      for(const subject of mocks)assert.ok(sheet.innerHTML.includes(feed.mockName(subject)));
      assert.ok(sheet.innerHTML.includes(s.priority[code]));
      assert.equal((sheet.innerHTML.match(/class="wrMockScore"/g)||[]).length,count);
      assert.equal((sheet.innerHTML.match(/class="wrAnswer"/g)||[]).length,count);
      assert.equal((sheet.innerHTML.match(/class="wrAnswer" open/g)||[]).length,0);
      feed.rememberMock(view.paper,count);
    }
    assert.equal(feed.splitPaper(s,undefined,'F').rank,35);
    assert.equal(feed.splitPaper(s,undefined,'P').rank,s.rows.length-35);
    assert.equal(feed.splitPaper(s,36).rank,1);
    if(s.creator==='ChatGPT'){
      assert.ok(sheet.innerHTML.includes(s.href));
      assert.equal(fs.readFileSync(s.href).subarray(0,5).toString(),'%PDF-');
    }
    for(const [i,row] of s.rows.entries()){
      const {item:t,code}=row,f=t.forecast;
      const visual=app.EvcVisuals.items[t.id];
      assert(visual?.title&&visual.icon&&visual.keys.length,t.id);
      assert.equal(visual.lines.length,t.a.length,t.id);
      assert(!seen.has(t.id));seen.add(t.id);
      if(s.creator==='Gemini'){
        const original=originals.find(o=>o.id===t.id);
        assert.equal(t.q,original.q);assert.deepEqual(t.a,original.a);
      }else{
        assert.ok(t.synthese&&t.points&&t.a.length);
        assert.equal(t.a.reduce((sum,v)=>sum+Number(v.match(/^\*\*(\d+) pt/)[1]),0),t.points);
        if(t.img)assert.ok(fs.existsSync('diffusion/'+t.img));
      }
      const rate=code==='F'?0.06616961789375582:0.07219251336898395;
      assert.equal(f.r,f.y.filter(y=>y>=(code==='F'?2021:2020)).length);
      assert.equal(f.p,(100*(f.y.length+f.r+4*rate)/(8+(code==='F'?16:15))).toFixed(1).replace('.',',')+' %');
      const ask=feed.prompt(s,i,true),answer=feed.correction(t);
      assert.ok(ask.includes(f.p+(f.y.length?'':'*')));
      assert.equal(ask.includes('wrMockPDF'),s.creator==='ChatGPT');
      assert.doesNotMatch(ask,/wrBody|wrWhy|wrAnswer|undefined/);
      assert.ok(answer.includes('wrWhy')&&answer.includes('wrMark'));
      assert.ok(feed.caseParts(row).every(p=>p.key<=row.k));
    }
  }
  assert.equal(seen.size,471);
  assert.equal(priority.id,'priorite');
  assert.equal(priority.priority.score,'20,8 %');
  assert.equal(priority.rows.length,55);
  assert.equal(new Set(priority.rows.map(r=>r.item.id)).size,55);
  assert.equal(new Set(priority.rows.map(r=>r.item.q)).size,55);
  assert.equal(new Set(priority.rows.map(r=>r.item.forecast.skill)).size,55);
  const sources=new Map(mocks.flatMap(s=>s.rows.map(r=>[r.item.id,[s,r]])));
  assert.equal(new Set(priority.rows.map(r=>sources.get(r.item.id)[0].id)).size,8);
  for(const [code,start,count] of [['F',1,35],['P',36,20]]){
    const view=feed.splitPaper(priority,start);
    const rows=view.paper.rows;
    assert.equal(view.rank,1);
    assert.equal(view.paper.track,code);
    assert.equal(rows.length,count);
    assert.equal(feed.absolute(view.paper,count),start+count-1);
    api.papers(priority.id,start);
    assert.equal((sheet.innerHTML.match(/class="wrAnswer"/g)||[]).length,count);
    assert(!sheet.innerHTML.includes('wrMockPDF'));
    const number=r=>Number.parseFloat(r.item.forecast.p.replace(',','.'));
    const pool=mocks.flatMap(s=>s.rows).filter(r=>r.code===code).sort((a,b)=>number(b)-number(a));
    const top=Array.from(new Map(pool.map(r=>[r.item.forecast.skill,number(r)])).values()).slice(0,count);
    assert.deepEqual(Array.from(rows,number),top);
    for(const [i,row] of rows.entries()){
      const {item:t,c}=row,[paper,original]=sources.get(t.id);
      assert.equal(original.code,code);
      assert.equal(t.q,original.item.q);
      assert.equal(t.a,original.item.a);
      assert.equal(t.forecast,original.item.forecast);
      assert.equal(t.creator,paper.creator);
      assert.ok(t.reference.startsWith(t.creator));
      if(code==='P')assert.ok(c.intro&&c.items.length===1&&!t.before);
      assert.doesNotMatch(feed.prompt(view.paper,i,true),/wrBody|wrWhy|wrAnswer|undefined/);
      assert.ok(feed.correction(t).includes(t.reference));
    }
  }
  const first=priority.rows[0].item.id;
  assert.equal(feed.mark(first,'retry'),'retry');
  assert.equal(feed.status(first),'À revoir');
  assert.equal(api.trainingCatalogue().filter(r=>r.id===first).length,1);
  feed.mark(first,'retry');
  assert.equal(feed.mark('cg-s1F1','retry'),'retry');
  assert.equal(feed.mark('b1F-1-1','ok'),'ok');
  assert.deepEqual(JSON.parse(local.get('evc.ecrits.marks.v1')),{'cg-s1F1':'retry','b1F-1-1':'ok'});
});
