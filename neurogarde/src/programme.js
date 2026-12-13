import {followUp} from './paliers.js';
import {roundChecks} from './round-checks.js';
import {timeline} from './suite.js';
import {annals} from './annals.js';
import {clinical,topics} from './circuit.js';
import {cabinet} from './armoire.js';
import {revise} from './paths.js';
import {deepen} from './evolution.js';
import {strength} from './strength.js';
import {consult,extras} from './consult.js';
import {additions,bedsideCase} from './bedside-cases.js';
export const all=[...[...clinical,...annals.map(timeline)].map(revise).map(deepen),strength,...extras].map(consult).map(bedsideCase).concat(additions).map(roundChecks).map(followUp);
export const ids=Object.fromEntries(all.map(c=>[c.id,c]));
export const byGroup=k=>all.filter(c=>c.group===k);
export const groups=Object.keys(topics).filter(k=>k!=='psy');
export const days=[
 ['Confusion','p1','quiet'],['Chute','floor','stand'],['Dénutrition','weight','plate'],['Déshydratation','heat','loss'],['Psychotropes','p4','haldrop'],['Escarres','heel','sacrum'],['Troubles ioniques','sodium','potassium'],
 ['Confusion après chirurgie','agitation','stool'],['Après la chute','fear','trauma'],['Nutrition et autonomie','bmi','home'],['Rein et médicaments','kidney','p5'],['Psychotropes et sommeil','p3','p10'],['Urgences infectieuses','lung','sepsis'],['Mémoire et fragilité','memory','frail'],
 ['Malaise','low','murmur'],['Cœur et poumon','fluid','pe'],['Psychotropes et vigilance','p11','bottle'],['Douleur et os','fracture','knee'],['AVC et repas','stroke','swallow'],['Humeur et sodium','p2','p6'],['Souhaits et confort','will','comfort'],
 ['Neuroleptiques','p0','p7'],['Alertes vitales','p12','p13'],['Humeur et peau','p8','p9'],['Erreurs de traitement','anti','patch'],['Rupture de traitement','withdraw','mood'],['Prévention','sip','strength'],['Adapter le traitement','adjust','resist'],['Garde en service','wardfall','dressing'],['Vigilance et confort','mixed','pump']
];
export const key='evc.garde30.1';
export function read(){
 let data={},prior={};
 try{data=JSON.parse(localStorage.getItem(key))||{};prior=JSON.parse(localStorage.getItem('neurogarde.v1'))||{}}catch{}
 let db={runs:{},done:{},miss:{},copies:{},sessions:{},scores:{},doses:{},...data};
 if(!db.imported){
  for(const [i,t] of Object.entries(prior.written||{}))if(t?.answer)db.copies['p'+i]=t;
  db.past=Object.keys(prior.stars||{}).length;db.imported=true
 }
 if(!db.pathVersion||db.pathVersion<3){
  // Remap past work. An old answer may reveal the drug, so restart only active cases.
  const migrate=(id,i)=>ids[id].steps.findIndex(s=>s.old===i);
  const old=db.miss;db.miss={};
  for(const [k,r] of Object.entries(old)){
   if(!Object.hasOwn(ids,r.id)){db.miss[k]=r;continue}
   let i=migrate(r.id,r.i);
   if(i<0)i=0;
   db.miss[r.id+'_'+i]={...r,i,title:ids[r.id].title,txt:ids[r.id].steps[i].ask}
  }
  for(const [id,v] of Object.entries(db.done))if(Object.hasOwn(ids,id))v.missed=(v.missed||[]).map(i=>migrate(id,i)).filter(i=>i>=0);
  for(const [id,r] of Object.entries(db.runs))if(Object.hasOwn(ids,id))db.runs[id]={i:0,correct:0,helped:false,day:r.day,seen:[],missed:[],picked:[],revised:true};
  db.sessions=Object.fromEntries(Object.entries(db.sessions).filter(([k])=>{const [j,id]=k.split('-');return days[j]?.slice(1).includes(id)}));
  db.pathVersion=3;
 }
 if(db.pathVersion===3){
  // Identifiants de décisions déplacés lors de la reprise du dossier de Joseph.
  const map=[0,2,3,4,5,8,10];
  for(const [k,r] of Object.entries(db.miss))if(r.id==='trauma'){
    const i=map[r.i]??0;delete db.miss[k];db.miss['revised_'+k]={...r,i,txt:ids.trauma.steps[i].ask}
  }
  if(db.done.trauma)db.done.trauma.missed=(db.done.trauma.missed||[]).map(i=>map[i]??0);
  for(const [id,run] of Object.entries(db.runs)){
   if(id==='trauma'){run.i=0;run.correct=0;run.revised=true;run.missed=[];run.picked=[]}
   if(['trauma','floor','fracture','fluid','pe','p12','lung'].includes(id)){delete run.collection;delete run.answer}
  }
  for(const [k,r] of Object.entries(db.miss))if(r.id==='p6'){
   const i=r.i+1;delete db.miss[k];db.miss['revised_'+k]={...r,i,txt:ids.p6.steps[i]?.ask||r.txt};
  }
  if(db.done.p6)db.done.p6.missed=(db.done.p6.missed||[]).map(i=>i+1);
  for(const [id,run] of Object.entries(db.runs)){
   if(id==='p6'){run.i=0;run.correct=0;run.revised=true;run.missed=[];run.picked=[]}
   if(id==='p6'||ids[id]?.steps[run.i]?.entries){delete run.answer;delete run.collection}
  }
  db.pathVersion=4;
 }
 if(db.pathVersion===4){
  const starts={p0:9,p6:8,p7:8,p9:8};
  for(const [id,first] of Object.entries(starts)){
   const run=db.runs[id];
   if(run?.i>=first){run.i=first;run.seen=[];delete run.collection;delete run.answer;run.helped=false;run.missed=(run.missed||[]).filter(n=>n<first)}
   for(const [k,r] of Object.entries(db.miss))if(r.id===id&&r.i>=first){delete db.miss[k];r.i++;db.miss[id+'_'+r.i]=r}
   if(db.done[id])db.done[id].missed=(db.done[id].missed||[]).map(n=>n>=first?n+1:n);
  }
  db.pathVersion=5;
 }
 return db;
}
export function today(d=new Date()){return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)}
export function dayIndex(db){return Math.max(0,Math.min(29,db.exam?30-(db.exam-today()):today()-(db.start??today())))}
export function schedule(db,j=dayIndex(db)){return days[j].slice(1).map(id=>ids[id])}
export function incomplete(db,j){return schedule(db,j).find(c=>!db.sessions[j+'-'+c.id])}
export function check(){
 if(new Set(days.flatMap(d=>d.slice(1))).size!==60||days.length!==30||Object.keys(ids).length!==all.length)throw Error('programme');
 for(let d of days)if(d.slice(1).some(id=>!ids[id]))throw Error(d[0]);
 for(let c of all){
  if(!topics[c.group]||!c.patient||!c.steps.length)throw Error(c.id);
  for(let s of c.steps){
   if(!s.ask||!s.why||!s.hint||s.opts&&(s.opts.some(x=>!x)||new Set(s.opts).size!==3))throw Error(c.id+' '+s.ask)
  }
 }
 for(const m of cabinet)if(Math.abs(m.goal/(m.strength*m.step)-Math.round(m.goal/(m.strength*m.step)))>0.00001)throw Error(m.brand)
}
