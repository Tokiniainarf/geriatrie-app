// Exercise the real decision controller without requesting a WebGL context.
import fs from 'node:fs';
import assert from 'node:assert/strict';
const ui=new Map();
function makeNode(){
  const set=new Set();
  return {innerHTML:'',value:'',classList:{add(...names){names.forEach(n=>set.add(n))},remove(...names){names.forEach(n=>set.delete(n))},contains:k=>set.has(k),toggle(k,v){if(v)set.add(k);else set.delete(k)}},style:{setProperty(){}},querySelector(){return null},after(){},addEventListener(){},showModal(){this.open=true},close(){this.open=false},focus(){}};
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
let count=0;
for(const c of ctl.all){
  ctl.go('play:'+c.id+':new');
  for(const [i,s] of c.steps.entries()){
    assert.equal(ctl.idx,i,c.id);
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
      action('pick:'+ctl.order.indexOf(0));
      for(let n=0;!ctl.reply&&ctl.examStage&&n<10;n++)action('perform');
    }else if(s.kind==='dose'){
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
}
console.log(count,'steps completed, including recovery after incorrect laboratory orders.');
