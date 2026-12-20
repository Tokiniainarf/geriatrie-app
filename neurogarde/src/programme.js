import {writtenAnswers} from './evc-answers.js';
import {measured} from './calculations.js';
import {workup} from './workup.js';
import {append} from './round.js';
import {reviseVisits} from './round-revisions.js';
import {showActions} from './round-acts.js';
import {clinicalRounds} from './round-clinical.js';
import {mentalRounds} from './round-mental.js';
import {wishesRounds} from './round-wishes.js';
import {sleepRounds} from './round-sleep.js';
import {toxicityRounds} from './round-toxicity.js';
import {acuteRounds} from './round-acute.js';
import {diabetesRounds} from './round-diabetes.js';
import {nutritionRounds} from './round-nutrition.js';
import {mobility} from './round-mobility.js';
import {skinCases,upgradeSkin} from './skin-cases.js';
import {enrichFloor} from "./floor-story.js";
import './parcours.js';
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
const followups={...mobility,...clinicalRounds,...nutritionRounds,...diabetesRounds,...acuteRounds,...toxicityRounds,...sleepRounds,...mentalRounds,...wishesRounds};
const original=[...[...clinical,...annals.map(timeline)].map(revise).map(deepen),strength,...extras].map(consult).map(bedsideCase).concat(additions).map(roundChecks).map(followUp).map(enrichFloor).map(skinCases).map(showActions).map(c=>append(c,followups)).map(workup).map(measured).map(reviseVisits).map(writtenAnswers);
export const all=original.filter(c=>c.id!=='sacrum');
export const ids=Object.fromEntries(all.map(c=>[c.id,c]));
// Uniquement pour rouvrir l'ancienne partie, ses erreurs ou son texte libre.
Object.defineProperty(ids,'sacrum',{value:original.find(c=>c.id==='sacrum')});
export const byGroup=k=>all.filter(c=>c.group===k);
export const groups=Object.keys(topics).filter(k=>k!=='psy');
export const days=globalThis.RevisionPath.days;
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
 if(!db.hipEdition){
  const run=db.runs.fracture;
  if(run&&(run.i>3||run.i===3&&(run.answer||run.attempt)))run.occultHip=true;
  for(const entry of Object.values(db.miss))if(entry.id==='fracture')entry.occultHip=true;
  db.hipEdition=1;
 }
 return upgradeSkin(db,ids);
}
export function today(d=new Date()){return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)}
export function dayIndex(db){return globalThis.RevisionPath.calendar(db).j}
export function schedule(db,j=dayIndex(db)){return days[j].slice(1).map(id=>ids[id])}
export function incomplete(db,j){return schedule(db,j).find(c=>!globalThis.RevisionPath.sessionDone(db,j,c.id))}
export function check(){
 if(new Set(days.flatMap(d=>d.slice(1))).size!==60||days.length!==30||Object.keys(ids).length!==all.length)throw Error('programme');
 for(let d of days)if(d.slice(1).some(id=>!ids[id]))throw Error(d[0]);
 for(let c of all){
  if(!topics[c.group]||!c.patient||!c.steps.length)throw Error(c.id);
  for(let s of c.steps){
   if(!s.ask||!s.why||!s.hint||s.opts&&(s.opts.some(x=>!x)||new Set(s.opts).size!==s.opts.length||s.opts.length<3||(!s.treatment&&s.opts.length!==3)))throw Error(c.id+' '+s.ask)
  }
 }
 for(const m of cabinet)if(Math.abs(m.goal/(m.strength*m.step)-Math.round(m.goal/(m.strength*m.step)))>0.00001)throw Error(m.brand)
}
