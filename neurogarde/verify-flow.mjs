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
  .replace(/^import .* from '\.\/ward\.js';$/m,'const start=()=>{},setState=start,tray=start,cameraAction=start,bedside=start,replay=start;')
  .replace(/from '(\.\/.+\.js)'/g,(_,p)=>"from '"+new URL(p,new URL('./src/',import.meta.url)).href+"'");
code+='\nexport {all,go,db,order,idx,s,reply,examStage,hub,handle,modal,seen,panel};';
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
let count=0;
const films=new Set();
for(const c of ctl.all){
  ctl.go('play:'+c.id+':new');
  for(const [i,s] of c.steps.entries()){
    assert.equal(ctl.idx,i,c.id);
    if(!i&&s.kind==='act'){
      assert.ok(ctl.panel.innerHTML.includes('eHandover'));
      action('intro:0');action('intro:1');action('begin');
      assert.ok(!ctl.panel.innerHTML.includes('eHandover'));
    }
    if(ctl.panel.innerHTML.includes('id="signSeek"')){
      assert.ok(!films.has(c.id));films.add(c.id);
      action('signReplay');action('signToggle');
      assert.equal(ctl.idx,i);
    }
    clean(ctl.panel.innerHTML);action('file');clean(ctl.modal.innerHTML);action('close');
    if(s.entries){
      for(const j of s.entries.keys()){
        if(!j)assert.ok(!ctl.modal.innerHTML.includes(s.entries[j][2]),c.id);
        action('observe:'+j);assert.ok(ctl.panel.innerHTML.includes(s.entries[j][2]));
      }
      action('collected');
    }else if(s.items){
      for(let j=1;j<=s.count;j++)action('lab:'+j);
      action('sendLabs');assert.equal(ctl.reply.ok,false);assert(!ctl.panel.innerHTML.includes(s.event));
      action('clue');clean(ctl.modal.innerHTML);action('close');action('retry');
      for(let j=0;j<s.count;j++)action('lab:'+j);
      action('sendLabs');assert(ctl.panel.innerHTML.includes(s.event));
    }else if(s.opts){
      action('pick:'+ctl.order.indexOf(1));
      assert.equal(ctl.reply?.ok,false,c.id);
      action('retry');
      action('pick:'+ctl.order.indexOf(0));
      if(s.kind==='exam')assert.equal(ctl.examStage,1,c.id);
      for(let n=0;!ctl.reply&&ctl.examStage&&n<10;n++)action('perform');
    }else if(s.kind==='dose'){
      get('#doseInput').value=String(s.value+1);action('submit');
      assert.equal(ctl.reply?.ok,false);action('retry');
      get('#doseInput').value=String(s.value).replace('.',',');action('submit');
    }else if(s.kind==='pour'){
      for(let j=0;j<90&&!ctl.reply;j++){
        action('more');
        if(j+1===Math.round(s.n/med[s.drug].step))break;
      }
      action('submit');
    }
    assert.ok(ctl.reply?.ok,c.id+' '+i+' '+s.ask);clean(ctl.panel.innerHTML);
    count++;action('continue');
  }
  assert(ctl.db.done[c.id]);clean(ctl.hub.innerHTML);
  const html=ctl.hub.innerHTML;
  noExamLabels(html);distinctSources(html,c.id);
  assert.equal(html.split('<summary>Corrigé du cas').length,2,c.id);
  assert.doesNotMatch(html,/Mes points à revoir|Correction étape par étape/);
  assert.equal((html.match(/<span class="eTag">À revoir/g)||[]).length,new Set(ctl.db.done[c.id].missed).size,c.id);
}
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
