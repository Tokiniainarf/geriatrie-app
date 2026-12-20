// Exercise the real decision controller without requesting a WebGL context.
import fs from 'node:fs';
import assert from 'node:assert/strict';
const ui=new Map();
function makeNode(){
  const set=new Set();
  return {innerHTML:'',value:'',classList:{add(...names){names.forEach(n=>set.add(n))},remove(...names){names.forEach(n=>set.delete(n))},contains:k=>set.has(k),toggle(k,v){if(v)set.add(k);else set.delete(k)}},style:{setProperty(){}},querySelector(q){return q==='.eStep'?this:null},setAttribute(){},insertAdjacentHTML(_,html){this.innerHTML+=html},after(){},addEventListener(){},showModal(){this.open=true},close(){this.open=false},focus(){}};
}
const get=id=>{if(!ui.has(id))ui.set(id,makeNode());return ui.get(id)};
const store=new Map();
Object.assign(globalThis,{innerWidth:390,document:{getElementById:id=>get("#"+id),createElement:makeNode,body:makeNode(),querySelector:get,addEventListener(){}},window:{addEventListener(){}},location:{hash:'',pathname:'/',search:''},history:{pushState(){},replaceState(){}},localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)}});
let code=fs.readFileSync(new URL('./src/sprint.js',import.meta.url),'utf8')
  .replace(/^import .* from '\.\/ward\.js';$/m,'const start=()=>{},setState=start,cameraAction=start,showCare=x=>document.querySelector("#pins").innerHTML=x.buttons,bedside=(a,b,c,d,pins)=>document.querySelector("#pins").innerHTML=pins,replay=start;')
  .replace(/from '(\.\/.+\.js)'/g,(_,p)=>"from '"+new URL(p,new URL('./src/',import.meta.url)).href+"'");
code+='\nexport {all,go,db,order,idx,s,reply,examStage,hub,handle,modal,seen,panel,caseData,visit};';
const ctl=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64')).catch(e=>{throw Error(e.message)});
const {med}=await import('./src/armoire.js');
const action=a=>{try{ctl.handle(a)}catch(e){throw Error(a+' '+e.message)}};
const clean=markup=>assert.ok(markup&&!/undefined|NaN|\[object Object\]/.test(markup),ctl.s?.ask);
// Les exercices 3D ne doivent pas recréer une seconde banque d’annales.
const noExamLabels=html=>assert.doesNotMatch(html,/EVC[FP] [0-9]|QCM interne|Annales par année|sujets-concours\.fr|[?]sujet=|[?]evcp=/);
const distinctSources=(html,id)=>{
 const urls=[...html.matchAll(/href="(https:[^"]+)"/g)].map(m=>m[1]);
 assert.ok(urls.length,id);
 assert.equal(urls.length,new Set(urls).size,id+' · même référence affichée plusieurs fois');
};
const target='../index.html?mode=annales';
assert.equal(ctl.hub.innerHTML.split('href="'+target+'"').length,2);
assert.equal((get('#head').innerHTML+ctl.hub.innerHTML).split('data-cmd="bilan"').length,2);
let redirected='';
location.replace=url=>{redirected=url};
ctl.go('archive');
assert.equal(redirected,target);
const caseButtons=[];
for(const group of new Set(ctl.all.map(c=>c.group))){
 ctl.go('topic:'+group);
 noExamLabels(ctl.hub.innerHTML);
 caseButtons.push(...Array.from(ctl.hub.innerHTML.matchAll(/data-cmd="play:([^":]+)"/g),m=>m[1]));
}
assert.deepEqual(caseButtons.sort(),ctl.all.map(c=>c.id).sort());
let count=0,bilans=0,written=0,qcmSeen=0;
const {prepShot:preparedFor}=await import('./src/preparation.js');
const {prescription:prescriptionFor}=await import('./src/prescription.js');
const {writtenCare:answerForCare}=await import('./src/skin-cases.js');
function checkExpected(markup,c,s,i){
  // Confronter les champs de contenu au DOM du jeu puis à celui du bilan.
  // Une proposition courte seule ne peut pas valider le test.
  const text=markup.replace(/<[^>]+>/g,' ').replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&amp;','&');
  const material=preparedFor(c,s,i)||s.calculation||prescriptionFor(c,s);
  const correct=answerForCare(s,0)||examAnswer(c,s)||cartFor(c,i)?.answer||material?.answer;
  const lines=s.evc||(correct?[correct]:s.items?s.items.slice(0,s.count):[synthesis(c,s)]);
  assert(lines.length,keyOf(c,i));
  for(const t of lines){
   assert(t&&text.includes(t),keyOf(c,i)+' · '+t);
   if(s.opts)assert(!/^(?:Je |J’|Tu |Il faut |Réponse [ABC]\b)/.test(t),t);
  }
  if(s.opts)assert(!s.opts.includes(lines.join(' ')),keyOf(c,i));
}
const {writtenByCase}=await import('./src/evc-answers.js');
const keyOf=(c,i)=>c.id+' · '+(i+1);
const containsAnswer=(markup,s)=>s.evc.every(t=>markup.includes(t));
const commands={intros:0,direct:0,inspect:0,interview:0,exam:0,pick:0};
function singleCommand(key){
 const test='data-cmd="'+key+'"';
 assert(!ctl.panel.innerHTML.includes(test),'Le dossier redemande '+key);
 assert.equal(get('#pins').innerHTML.split(test).length-1,1,ctl.s.ask+' · '+key);
}
const films=new Set();
const {cartFor,cartSteps}=await import('./src/bedside-tools.js');
const careSteps=Object.keys(cartSteps).filter(id=>id!=='sacrum').flatMap(id=>Object.values(cartSteps[id]));
const trays=new Set();
const wounds={steps:0,mistakes:0,materials:new Set(),unwrapped:0};
let visits=0,questions=0;
const {questions:followups}=await import('./src/encounter.js');
const {examAnswer}=await import('./src/instruments.js');
const {synthesis}=await import('./src/transmissions.js');
function closeVisit(){
 const cmd=()=>ctl.panel.innerHTML.match(/data-cmd="((?:ask|overview):[^"]+)"/)?.[1];
 visits++;
 while(cmd()?.startsWith('ask:')){
   const act=cmd(),v=ctl.visit();
   const [q,a,respondent='patient']=followups(ctl.caseData.id,ctl.s,v.n)[v.k];
   assert.equal(v.next,q);
   // Une donnée acquise en interrogeant la personne ne figure ni dans le
   // constat initial, ni dans le dossier avant que la question soit posée.
   action('file');
   assert(!(ctl.modal.innerHTML+ctl.panel.innerHTML+get('#feedback').innerHTML).includes(a),q);
   action('close');
   const seen=ctl.seen.slice(),oldPoints=ctl.db.runs[ctl.caseData.id]?.xp;
   action(act);questions++;
   assert.equal(ctl.visit().role,respondent);
   assert(get('#feedback').innerHTML.includes(a));
   assert.deepEqual(ctl.seen,seen);
   assert.equal(ctl.db.runs[ctl.caseData.id]?.xp,oldPoints);
   action('file');assert(ctl.modal.innerHTML.includes(a));action('close');
   assert.match(get('#feedback').innerHTML,/class="speech"/);
   const before=ctl.panel.innerHTML;
   action(act);assert.equal(ctl.panel.innerHTML,before,'double clic de dialogue');
 }
 assert.ok(cmd()?.startsWith('overview:'),ctl.s.ask);
 const out=cmd();action(out);action(out);
}
function noSpoiler(s){
 const html=ctl.panel.innerHTML+get('#feedback').innerHTML;
 assert.match(html,/data-cmd="retry"/);
 assert.doesNotMatch(html,/data-cmd="(?:continue|clue)"|Réponse type EVC/);
 for(const text of [s.why,s.event,s.opts?.[0],...s.evc||[]].filter(Boolean)){
  if(text.length>9)assert.ok(!html.includes(text),text);
 }
 assert.equal(ctl.reply.explain,'');
 const old=ctl.idx;
 action('continue');assert.equal(ctl.idx,old);
 action('clue');assert(!ctl.modal.open);
}

for(const c of ctl.all){
  ctl.go('play:'+c.id+':new');
  for(const [i,s] of c.steps.entries()){
    if(s.items){
      bilans++;
      assert(s.report&&s.report.values.length>1);
      const numbers=str=>str.match(/\d+(?: \d{3}|,\d+)*/g)||[];
      const extracted=s.report.values.flatMap(line=>line.slice(1).flatMap(numbers));
      for(const value of extracted)assert(numbers(s.event).includes(value),c.id+' · '+i+' · '+value);
      assert([2,3].includes(s.count));
      assert.equal(s.items.length,new Set(s.items).size);
      assert(!s.ask.includes(s.event));
    }
    assert.equal(ctl.idx,i,c.id);
    if(s.written){
      assert(!s.round&&!s.treatment&&!cartFor(c,i)&&s.opts&&['act','decide'].includes(s.kind),keyOf(c,i));
      assert(!containsAnswer(ctl.panel.innerHTML,s),keyOf(c,i));
      assert(s.evc.length&&s.evc.every(t=>typeof t==='string'&&t.trim()===t&&/[.!?]$/.test(t)));
      assert(!s.opts.includes(s.evc.join(' ')),keyOf(c,i));
      written++;
    }
    if(!i&&s.round?.direct){
      commands.direct++;
      assert(!ctl.panel.innerHTML.includes('eHandover'));
      assert(ctl.panel.innerHTML.includes(s.ask));
      assert(!ctl.panel.innerHTML.includes(s.event));
    }else if(!i&&s.kind==='act'&&!s.treatment&&c.id!=='floor'){
      assert.ok(ctl.panel.innerHTML.includes('eHandover'));
      singleCommand('intro:0');singleCommand('intro:1');commands.intros++;
      action('intro:0');action('intro:1');action('begin');
      assert.ok(!ctl.panel.innerHTML.includes('eHandover'));
    }
    if(ctl.panel.innerHTML.includes('id="signSeek"')){
      assert.ok(!films.has(c.id));films.add(c.id);
      action('signReplay');action('signToggle');
      assert.equal(ctl.idx,i);
    }
    clean(ctl.panel.innerHTML);action('file');clean(ctl.modal.innerHTML);action('close');
    if(c.id==='floor'){
      assert.doesNotMatch(ctl.panel.innerHTML,/data-cmd="(?:pick|observe|lab|object|collected|intro):?/);
      const touch=n=>action('object:'+i+':'+n);
      action('object:'+(i+1)+':0');
      assert(!ctl.reply);
      if(s.entries){
       for(const n of [3,0,2,1]){
        touch(n);
        assert.ok(ctl.panel.innerHTML.includes(s.entries[n][2]));
        touch(n);closeVisit();
       }
       assert.equal(ctl.seen.length,4);
      }else if(s.items){
       touch(3);touch(0);touch(3);touch(1);touch(2);
       assert(!ctl.panel.innerHTML.includes('data-cmd="sendLabs"'));
      }else touch(0);
      assert(ctl.reply.ok);
      assert((ctl.panel.innerHTML+get('#feedback').innerHTML).includes(s.event));
      assert.match(ctl.panel.innerHTML,/Pourquoi et sources/);
      const stored=JSON.stringify(ctl.db.runs.floor);
      touch(1);action('sendLabs');action('retry');action('pick:1');
      assert.equal(JSON.stringify(ctl.db.runs.floor),stored,'pas de deuxième décision');
    }else if(s.entries){
      commands[s.kind]++;
      for(const j of s.entries.keys()){
        singleCommand('observe:'+j);
        if(!j)assert.ok(!ctl.modal.innerHTML.includes(s.entries[j][2]),c.id);
        action('observe:'+j);assert.ok((ctl.panel.innerHTML+get('#feedback').innerHTML).includes(s.entries[j][2]));
        const stored=JSON.stringify(ctl.db.runs[c.id]);
        action('observe:'+j);assert.equal(JSON.stringify(ctl.db.runs[c.id]),stored);
        assert.equal(ctl.seen.length,j+1);closeVisit();
      }
      assert(ctl.reply?.ok,'Observation finale automatique '+c.id);
      assert(!ctl.panel.innerHTML.includes('data-cmd="collected"'));
    }else if(s.items){
      for(const j of s.items.keys())singleCommand('lab:'+j);
      assert(!ctl.panel.innerHTML.includes('data-cmd="sendLabs"'));
      for(let j=1;j<=s.count;j++)action('lab:'+j);
      assert.equal(ctl.reply.ok,false);assert(!ctl.panel.innerHTML.includes(s.event));
      noSpoiler(s);action('retry');
      assert.equal(ctl.seen.length,s.count);action('lab:'+s.count);action('lab:0');
      assert(ctl.panel.innerHTML.includes(s.event));
    }else if(s.treatment){
      const w=s.treatment,id='wound:'+c.id+':'+i+':';
      const choose=n=>action(id+'use:'+ctl.order.indexOf(n));
      wounds.steps++;
      for(const m of w.equipment||[])wounds.materials.add(m);
      if(w.arrival||w.remove){
        wounds.unwrapped++;
        const open=id+(w.arrival?'lift':'open');
        singleCommand(open);
        choose(0);assert(!ctl.reply);
        action(open);action(open);
        assert(!get('#pins').innerHTML.includes('data-cmd="'+open+'"'));
      }
      if(w.before){
        action(id+'before');choose(0);assert(!ctl.reply);
        assert(!ctl.panel.innerHTML.includes('data-cmd="'+id+'use:'));
        action(id+'before');
      }
      assert.equal(new Set(ctl.order).size,s.opts.length);
      const {accepted,writtenCare}=await import('./src/skin-cases.js');
      const slots=[...ctl.order];
      for(const n of ctl.order.filter(n=>!accepted(s,n))){
        wounds.mistakes++;choose(n);assert.equal(ctl.reply?.ok,false,id+n);noSpoiler(s);
        choose(0);assert.equal(ctl.reply?.ok,false);
        action('retry');assert.deepEqual(ctl.order,slots);
        choose(n);assert(!ctl.reply);
      }
      choose(0);assert(ctl.reply.ok);
      assert(ctl.panel.innerHTML.includes(writtenCare(s,0)));
      const saved=JSON.stringify(ctl.db.runs[c.id]);
      choose(0);action(id+'open');action(id+'replay');
      assert.equal(JSON.stringify(ctl.db.runs[c.id]),saved);
    }else if(s.opts){
      const care=cartFor(c,i);
      if(care){
       trays.add(care);
       assert.equal(care.options.length,3);
       assert.equal(new Set(care.options.map(k=>k.label)).size,3);
       assert(!ctl.panel.innerHTML.includes('eChoice'));
       for(const n of [0,1,2])singleCommand('care:'+c.id+':'+i+':'+n);
       action('care:'+c.id+':'+(i+1)+':0');assert(!ctl.reply);
       action('care:autre:'+i+':0');assert(!ctl.reply);
      }
      const select=n=>action((care?'care:'+c.id+':'+i+':':'pick:')+ctl.order.indexOf(n));
      if(s.kind==='select')for(const j of [0,1,2])singleCommand('pick:'+j);
      if(s.kind==='pick'){
        commands.pick++;
        for(const j of [0,1,2])singleCommand('pick:'+j)
      }
      select(1);
      assert.equal(ctl.reply?.ok,false,c.id);
      if(care){
       assert(ctl.panel.innerHTML.includes(care.options[1].observation));
       assert(!ctl.panel.innerHTML.includes(care.answer));
       assert(!ctl.panel.innerHTML.includes(care.options[0].observation));
       select(0);assert.equal(ctl.reply?.ok,false);
      }
      noSpoiler(s);const slots=[...ctl.order];action('retry');
      select(1);assert(!ctl.reply);
      assert.deepEqual(ctl.order,slots);
      if(care){
       select(2);noSpoiler(s);
       assert(ctl.panel.innerHTML.includes(care.options[2].observation));
       action('retry');select(1);select(2);assert(!ctl.reply);
       assert.deepEqual(ctl.order,slots);
      }
      if(s.written){
        assert(!containsAnswer(ctl.panel.innerHTML,s));
        select(2);noSpoiler(s);action('retry');
        assert.deepEqual(ctl.order,slots);
        assert(!containsAnswer(ctl.panel.innerHTML,s));
      }
      select(0);
      if(s.written){
        assert.equal(ctl.reply?.ok,true,keyOf(c,i));
        assert(containsAnswer(ctl.panel.innerHTML,s),keyOf(c,i));
        if(s.evc.length>1)assert(ctl.panel.innerHTML.includes('<ol class="evcLines">'));
        const saved=JSON.stringify(ctl.db.runs[c.id]);
        select(0);assert.equal(JSON.stringify(ctl.db.runs[c.id]),saved);
      }
      if(care&&s.kind!=='exam'){
        assert.equal(ctl.reply?.ok,true);
        const first=ctl.reply;
        select(0);assert.equal(ctl.reply,first);
        assert(ctl.panel.innerHTML.includes(care.answer));
        assert(!get('#pins').innerHTML.includes('carePick'));
      }
      if(s.kind==='exam'){
        commands.exam++;
        const {sequence}=await import('./src/exam-film.js');
        const frames=sequence(c,s);
        assert(frames.length>0&&frames.every(q=>q.title!=='Examen clinique'&&q.detail&&q.length>0),c.id);
        assert.equal(ctl.examStage,frames.at(-1).n,c.id);
        // Le DOM sans animation doit aboutir au résultat en un seul choix.
        assert(ctl.reply?.ok,c.id);
        assert(!get('#pins').innerHTML.includes('data-cmd="perform"'));
        assert(!ctl.panel.innerHTML.includes('data-cmd="endExam:'));
        assert(ctl.panel.innerHTML.includes('data-cmd="examReplay"'));
        assert(ctl.panel.innerHTML.includes('Réponse type EVC'));
        if(ctl.visit()?.protocol)assert(get('#feedback').innerHTML.includes('speech'));
        const done=ctl.reply;
        select(0);assert.equal(ctl.reply,done)
      }
    }else if(s.kind==='dose'){
      get('#doseInput').value=String(s.value+1);action('submit');
      assert.equal(ctl.reply?.ok,false);noSpoiler(s);action('retry');
      get('#doseInput').value=String(s.value).replace('.',',');action('submit');
    }else if(s.kind==='pour'){
      assert.equal((ctl.panel.innerHTML.match(/data-cmd="amount:/g)||[]).length,3);
      action('mixMode');assert.match(ctl.panel.innerHTML,/data-cmd="more"/);
      for(let j=0;j<90&&!ctl.reply;j++){
        action('more');
        if(j+1===Math.round(s.n/med[s.drug].step))break;
      }
      action('submit');
    }
    assert.ok(ctl.reply?.ok,c.id+' '+i+' '+s.ask);clean(ctl.panel.innerHTML);
    assert.match(ctl.panel.innerHTML,/Réponse type EVC/);
    if(s.kind==='exam'){
     const text=examAnswer(c,s);
     assert(text&&ctl.panel.innerHTML.includes(text),'Réponse d’examen '+c.id);
    }
    if(s.entries&&c.id!=='floor')assert(ctl.panel.innerHTML.includes(synthesis(c,s)),c.id);
    checkExpected(ctl.panel.innerHTML,c,s,i);
    if(s.opts)qcmSeen++;
    count++;action('continue');
  }
  assert(ctl.db.done[c.id]);clean(ctl.hub.innerHTML);
  const html=ctl.hub.innerHTML;
  noExamLabels(html);distinctSources(html,c.id);
  for(const [i,s] of c.steps.entries())checkExpected(html,c,s,i);
  assert.equal(html.split('<summary>Corrigé du cas').length,2,c.id);
  assert.doesNotMatch(html,/Mes points à revoir|Correction étape par étape/);
  assert.equal((html.match(/<span class="eTag">À revoir/g)||[]).length,new Set(ctl.db.done[c.id].missed).size,c.id);
}
assert.equal(written,Object.values(writtenByCase).flatMap(Object.keys).length);
assert.equal(written,210);
assert.equal(qcmSeen,577);
console.log(qcmSeen,'QCM et',count-qcmSeen,'autres étapes · mêmes réponses dans le jeu et au bilan.');
console.log(written,'corrigés rédigés vérifiés après deux erreurs, au succès et dans le bilan.');
assert.equal(ctl.db.done.floor.n,9);
assert.equal(Object.keys(ctl.db.done.floor.storyPath).length,10);
const {story,sourcesFloor}=await import('./src/floor-story.js');
const {consequence,floorView}=await import('./src/floor-play.js');
assert.equal(bilans,23);
const floor=ctl.all.find(c=>c.id==='floor');
assert.equal(story.length,floor.steps.length);
for(const [i,spec] of story.entries()){
 const step=floor.steps[i];
 const n=(step.items||step.entries||step.opts).length;
 assert.equal(spec.labels.length,n);
 assert(spec.refs.every(k=>new URL(sourcesFloor[k][1]).protocol==='https:'));
 if(!step.items)assert.equal(new Set(spec.objects).size,n);
 if(step.opts)for(const n of [1,2])assert.equal(consequence(i,{n,ok:false}),spec.risks[n-1]);
 const view=floorView({index:i,step,answer:null,selected:[],order:[2,0,1],labOrder:[5,4,0,2,1,3],btn:(cmd,t,cls,attrs='')=>'<button data-cmd="'+cmd+'" '+attrs+'>'+t+'</button>',glyph:()=>'',progress:()=>''});
 assert.equal((view.pins.match(/data-object=/g)||[]).length,n);
 clean(view.pins);clean(view.html);
}
for(const wrong of [1,2]){
 ctl.go('play:floor:1:new');
 for(const [i,step] of floor.steps.entries()){
  const touch=n=>action('object:'+i+':'+n);
  if(step.entries)for(const n of [2,3,1,0]){touch(n);closeVisit()}
  else if(step.items){
   touch(2);touch(0);ctl.go('topic:fall');ctl.go('play:floor:1');
   assert.deepEqual(ctl.seen,[2,0]);
   touch(4);
  }else touch(wrong);
  assert.equal(ctl.reply.ok,!!step.entries);
  if(!step.entries){
    noSpoiler(step);assert.ok(ctl.db.miss['floor_'+i]);
    const priorOrder=ctl.order.slice();
    action('file');assert.ok(!ctl.modal.innerHTML.includes(story[i].cue));action('close');
    ctl.go('topic:fall');ctl.go('play:floor:1');
    assert.equal(ctl.reply.ok,false);assert.equal(ctl.idx,i);noSpoiler(step);
    action('retry');assert.deepEqual(ctl.order,priorOrder);
    if(step.items){touch(4);touch(1)}
    else{
      touch(wrong);assert(!ctl.reply);
      touch(3-wrong);noSpoiler(step);action('retry');
      touch(0)
    }
    assert.equal(ctl.reply.ok,true);
    assert.equal(ctl.db.runs.floor.storyPath[i].error.ok,false);
  }
  action('continue');
 }
 assert.equal(ctl.db.done.floor.n,0);assert.equal(ctl.db.done.floor.best,9);
 assert.equal(ctl.db.sessions['1-floor'],true);
 assert.equal(ctl.db.done.floor.storyPath[7].error.n,wrong);
 assert.equal(ctl.db.runs.floor,undefined);
}
ctl.go('review:floor_7');action('object:7:0');action('continue');
assert(!ctl.db.miss.floor_7);assert.equal(ctl.db.done.floor.n,0);
console.log('Une nuit au sol · décisions uniques, deux branches par erreur, bilan incomplet, reprise et révision contrôlés.');
console.log(visits,'visites,',questions,'questions posées en plus des entretiens');
assert.equal(trays.size,careSteps.length);
assert.equal(wounds.materials.size,9);
console.log(wounds.steps,'décisions de plaies,',wounds.mistakes,'erreurs puis nouvel essai,',wounds.unwrapped,'ouvertures, 9 produits');
console.log(trays.size,'gestes de soin dans',Object.keys(cartSteps).length,'cas, deux erreurs puis correction sans doublons.');
console.log(count,'steps completed, including recovery after incorrect laboratory orders.');
const {dosage,palierSteps,limitCard}=await import('./src/paliers.js');
assert.equal(Object.keys(dosage).length,55);
for(const [id,m] of Object.entries(med)){
 assert.ok(dosage[id]?.length===5&&dosage[id].every(Boolean));
 assert.ok(limitCard(m).includes('Quand augmenter'));
 ctl.go('drug:'+id);clean(ctl.hub.innerHTML);distinctSources(ctl.hub.innerHTML,id);
}
const answerLevel=()=>{
 const s=ctl.s;
 assert.ok(!ctl.panel.innerHTML.includes('doseGuide'));
 if(s.opts)action('pick:'+ctl.order.indexOf(0));
 else {get('#doseInput').value=String(s.value).replace('.',',');action('submit')}
 assert.equal(ctl.reply?.ok,true,s.ask);
 if(s.opts)assert(s.evc?.[0]&&ctl.panel.innerHTML.includes(s.evc[0]),s.ask);
 assert.ok(ctl.panel.innerHTML.includes('doseGuide'));action('continue')
};
for(let i=0;i<4;i++){
 ctl.go('paliers');
 for(let n=0;n<6;n++)answerLevel();
 clean(ctl.hub.innerHTML)
}
assert.equal(Object.keys(ctl.db.paliers).length,palierSteps.length);
ctl.go('paliers');
const level=ctl.s.level;
if(ctl.s.opts)action('pick:'+ctl.order.indexOf(2));
else {get('#doseInput').value='9999';action('submit')}
assert.equal(ctl.reply.ok,false);action('retry');answerLevel();
assert.ok(ctl.db.miss['pal-'+level]);
ctl.go('review:pal-'+level);assert.equal(ctl.s.level,level);answerLevel();
assert.ok(!ctl.db.miss['pal-'+level]);
console.log(Object.keys(dosage).length,'medication cards,',palierSteps.length,'titration decisions and retry routing checked.');

assert.equal(palierSteps.filter(s=>s.opts&&s.evc?.[0]).length,7);
ctl.go('recall');
for(let i=0;i<6;i++){
 const current=ctl.s,m=med[current.drug];
 assert.equal(current.kind,'name');
 action('pick:'+ctl.order.indexOf(1));noSpoiler(current);
 action('retry');action('pick:'+ctl.order.indexOf(0));
 const response=ctl.panel.innerHTML.match(/<p class="eGiven">([^<]+)<\/p>/)?.[1];
 assert(response?.toLowerCase().includes(m.dci.toLowerCase()),current.ask);
 assert(response.includes(m.brand),current.ask);
 assert(ctl.panel.innerHTML.includes(m.url));
 action('continue')
}
console.log('Marque et substance active réunies dans le corrigé, avec lien vers le produit.');
const path=globalThis.RevisionPath;
assert.equal(path.days.length,30);
assert.equal(path.chapters.length,path.days.length);
assert.equal(new Set(path.days.flatMap(d=>d.slice(1))).size,60);
assert(path.chapters.every(n=>n>=1&&n<=20));
const before=path.stats().total;
assert.equal(path.award('test-unique',3),3);
assert.equal(path.award('test-unique',3),0);
assert.equal(path.stats().total,before+3);
assert.equal(path.rate(9,true).delay,1);
assert.equal(path.rate(9,true).points,0);
const previous=path.read();
previous.notes[9].day--;previous.notes[9].due--;
store.set(path.slot,JSON.stringify(previous));
assert.deepEqual(path.due(),[9]);
assert.equal(path.rate(9,true).delay,3);
assert.deepEqual(path.due(),[]);
assert.equal(path.rate(9,true).delay,3);
assert.equal(path.rate(9,false).delay,1);
ctl.go('plan');clean(ctl.hub.innerHTML);
console.log('Study path, daily points, recall timing and review links verified.');

assert.equal(films.size,12,'Douze scènes intégrées aux décisions sans exercice séparé');

assert.deepEqual(commands,{intros:12,direct:2,inspect:24,interview:24,exam:20,pick:7});
console.log('Une commande dans la scène par geste, question ou boîte',commands);

// Une forte charge du GPU ne doit pas obliger à relancer la scène.
// Le dossier et le passage dans un autre onglet suspendent réellement le geste.
{
 const {screenTime}=await import('./src/screen-time.js');
 const {examPlayer}=await import('./src/exam-film.js');
 let now=0,timer=null,finished=0,steps=[],position=0;
 const saved={setTimeout,clearTimeout},clock=screenTime(()=>now);
 const advance=ms=>{now+=ms;const fn=timer;timer=null;fn?.()};
 try{
   globalThis.setTimeout=fn=>{timer=fn;return fn};
   globalThis.clearTimeout=fn=>{if(fn===timer)timer=null};
   const player=examPlayer([{length:2230},{length:6130}],{
     show:(frame,i)=>steps.push(i),blocked:()=>false,done:()=>finished++,progress:r=>position=r
   },clock);
   player.start();advance(1510);assert.deepEqual(steps,[0]);
   assert(Math.abs(position-1510/2230)<1e-5);
   clock.pause(true);advance(9000);clock.pause(true);advance(1000);
   assert(Math.abs(position-1510/2230)<1e-5);
   clock.pause(false);advance(719);assert.deepEqual(steps,[0]);
   advance(1);assert.deepEqual(steps,[0,1]);
   player.hold();advance(8000);assert.equal(finished,0);
   player.hold();advance(6010);assert.equal(finished,0);
   advance(155);player.finish();advance(480);
   assert.equal(finished,1);assert.equal(timer,null);assert.equal(position,1);
   console.log('Temps visible, rendu lent, dossier et pause · un seul dénouement.');
 }finally{Object.assign(globalThis,saved)}
}

// Toutes les formes de l'armoire, y compris les deux pipettes dont les
// graduations portent des unités différentes. La scène ne cote qu'une fois.
{
 const {prepShot,quantityName}=await import('./src/preparation.js');
 const steps=ctl.all.flatMap(c=>c.steps.map((s,i)=>prepShot(c,s,i))).filter(Boolean);
 assert.equal(steps.filter(s=>s.choices).length,12);
 assert.equal(steps.filter(s=>s.action==='lot').length,7);
 assert(steps.some(s=>s.pump==='rate'));
 assert(steps.some(s=>s.medicine==='sucre'&&s.n===3));
 assert.equal(steps.length,21);
 ctl.db.blind=false;
 for(const m of Object.values(med)){
   ctl.go('calc:'+m.id);
   const p=prepShot(ctl.caseData,ctl.s,0);
   assert.equal(new Set(p.choices).size,3);
   assert.equal(p.choices[0]*m.strength,m.goal);
   for(const v of p.choices){
     assert(v>0&&Number.isInteger(v/m.step));
     assert(ctl.panel.innerHTML.includes(quantityName(m,v)),m.id)
   }
   assert(!ctl.panel.innerHTML.includes('data-cmd="submit"'));
   for(const i of [1,2]){
    action('amount:'+ctl.order.indexOf(i));
    assert.equal(ctl.reply.ok,false);noSpoiler(ctl.s);action('retry');
    action('amount:'+ctl.order.indexOf(i));assert(!ctl.reply);
   }
   const cmd='amount:'+ctl.order.indexOf(0);
   action(cmd);
   assert(ctl.reply.ok&&ctl.db.doses[m.id],m.id);
   assert(ctl.panel.innerHTML.includes(p.answer));
   assert(ctl.panel.innerHTML.includes('data-cmd="roundReplay"'));
   const state=JSON.stringify(ctl.db);
   action(cmd);action('roundReplay');
   assert.equal(JSON.stringify(ctl.db),state,m.id+' · scène déjà comptabilisée')
 }
 console.log('21 décisions en scène et 55 présentations, 110 erreurs, calcul libre et relecture sans second crédit.')
}

// L'unité de la saisie et le calcul affiché doivent rester concordants.
// Les notes d'exercice ne sont pas des prescriptions. Les échelles de
// prévention ont des dénominateurs différents et la motricité du GCS
// correspond à la meilleure réponse.
{
 const entries=ctl.all.flatMap(c=>c.steps.map((s,i)=>[c,s,i])).filter(([,s])=>s.calculation);
 const {prepShot}=await import('./src/preparation.js');
 assert.equal(entries.length,19);
 assert.equal(ctl.all.flatMap(c=>c.steps).filter(s=>s.kind==='dose').length,21);
 for(const [c,s,i] of entries){
   assert.equal(s.kind,'dose');
   assert.equal(prepShot(c,s,i),null);
   const r=s.calculation;
   assert(r.answer&&r.effect&&r.decision&&r.play&&r.duration>0);
   if(r.drug){
     assert.equal(r.drug,med[s.drug||c.drug].dci);
     assert.equal(r.quantity,String(s.value).replace('.',',')+' '+s.unit);
     assert(r.answer.includes(r.quantity.replace('/j','')),c.id+' '+i);
     if(s.unit.endsWith('/j'))assert.match(r.answer,/par jour/,c.id);
     assert.doesNotMatch(s.why,/en milligrammes est correcte|dose est validée/);
   }
   if(s.scale){
     assert.equal(s.value,r.points.reduce((n,[,v])=>n+v,0));
     assert.equal(r.total,c.id==='heel'?'12/20':'11/23')
   }
   if(r.signs)assert.equal(s.value,r.signs.reduce((sum,n)=>sum+n,0));
   if(r.action==='glucose'){
     assert.equal(s.value,15);assert(s.event.includes(r.value+' g/L'));
     assert(cartFor(c,i+1).context.includes(r.value+' g/L'))
   }
 }
 assert.equal(entries.filter(([,s])=>s.calculation.drug).length,11);
 console.log('19 calculs en situation, 11 doses, cohérence des unités, scores et glycémie de contrôle.')
}
