import assert from 'node:assert/strict';
import {book,drills} from './src/data.js';
import {cases,chapters,interim} from './src/cases.js';
import {actions,diagram} from './src/targets.js';
assert.equal(Object.keys(book).length,12);
assert.equal(cases.length,14);
assert.equal(interim.length,cases.length);
for (let [id,med] of Object.entries(book)){
 assert.equal(actions[id].length,7);
 assert(cases.find(c=>c.id===id));
 assert.equal(drills[id].length,4);
 assert(new URL(med.url).hostname==='base-donnees-publique.medicaments.gouv.fr');
 assert.equal(new Set(med.answers).size,3);
 let before=diagram(id,false),after=diagram(id,true);
 assert(before!==after);
 assert(!/undefined|NaN/.test(before+after));
 assert(after.includes('animateTransform'));
}
for(let c of cases){
 assert.equal(c.v.length,5);
 assert.equal(c.after[2].length,5);
 assert(c.why&&c.rx&&c.chat&&c.obs&&chapters[c.ch]);
 assert.equal(new Set(c.choices).size,3);
 assert.equal(new Set(c.follow).size,3);
 if(c.dose){
   assert.equal(c.id,c.choices[0]);
   assert(c.dose[1]>0&&c.dose[2]);
   c.choices.forEach(key=>assert(book[key]));
 }else assert(c.trap);
 if(interim[c.i])assert(interim[c.i][0]!==c.after[0]);
}
console.log('14 scenarios, 12 monographs, 24 diagram states and 12 numeric drills checked.');

import {lessons,basicCount,reading,order} from './src/lessons.js';
import {model} from './src/synapse.js';
assert.equal(basicCount,8);
assert.equal(lessons.length,20);
assert.equal(lessons.flatMap(l=>l.pages).length,67);
assert.equal(new Set(lessons.map(l=>l.id)).size,20);
assert.deepEqual(order.slice().sort(),Object.keys(book).sort());
for(const l of lessons){
  if(!l.med)assert.ok(reading[l.ref]?.[1].startsWith('https://'));
  for(const p of l.pages){
    for(const i of [0,1,2,3,4,6])assert.ok(typeof p[i]==='string'&&p[i].trim().length>0,l.id);
    assert.equal(p[2].split('|').length,3,l.id);
    if(p[5]){
      assert.equal(p[5].length,3);
      assert.equal(new Set(p[5]).size,3);
      assert.ok(p[5].every(Boolean));
    }else{
      assert.deepEqual(p[7],drills[l.id]);
      assert.ok(p[7][1]>0);
    }
  }
}
for(const id of ['syn',...order]){
  const m=model(id);
  assert.equal(new Set(m.sites).size,3);
  assert.equal(m.notes.length,4);
  assert.ok(m.notes.every(([title,copy])=>title&&copy));
  assert.equal(new Set(m.q).size,4);
  assert.match(m.sites[m.target],/^(D2|D4|GABA-A|SERT|Frein α2|Canal Na⁺|Relais internes)$/);
}
console.log('20 lessons, 67 active steps and 13 three-dimensional missions verified.');

import {practical,tracks,nextIndex,sessions,hints,createPractice} from './src/practical.js';
assert.deepEqual([...tracks].sort((a,b)=>a-b),cases.map(c=>c.i));
assert.equal(practical.length,tracks.length);
const db={};let html='',kind='';
const test=createPractice({db,button:(cmd,txt)=>'<button data-a="'+cmd+'">'+txt+'</button>',show:(title,h,cls,k)=>{html=h;kind=k},save(){}});
test.select();assert.equal(kind,'courseList');
assert.equal((html.match(/data-a="practical:/g)||[]).length,14);
for(const c of cases){
 const i=c.i,copy=practical[i];
 assert.equal(copy.length,9);assert.equal(copy[5].length,3);assert.ok(copy[5].every(Boolean));
 assert.ok(!copy[8]||sessions[copy[8]]);
 assert.notEqual(i,nextIndex(i));
 test.open(i);
 assert.ok(html.includes('bedside:'+i)&&html.includes('writing:'+i)&&html.includes(book[c.id].url));
 assert.ok(!html.includes('undefined'));
 for(const step of ['assess','decide','effect','follow','wrong','finished',...(c.dose?['dose']:[])]){
   const lines=hints(c,step,new Set(),'Correction');
   assert.equal(lines.length,2);
   assert.ok(lines.every(line=>line?.length&&!line.includes('undefined')),i+' '+step);
 }
 for(const s of ['chat','rx','obs']){
   const seen=new Set(['chat','rx','obs'].filter(t=>t!==s));
   const [,extra]=hints(c,'assess',seen);
   assert.ok(extra.includes({chat:'Interroger',rx:'Traitements',obs:'Examiner'}[s]));
   assert.equal(seen.size,2);
 }
}
console.log('14 practical courses, answers, routes and contextual hints verified.');

import {all as journeys,days,check} from './src/programme.js';
import {cabinet} from './src/armoire.js';
import {references} from './src/indexation.js';
import {external,links} from './src/sources.js';
check();
assert.equal(days.length,30);
assert.equal(journeys.length,63);
assert.deepEqual(journeys.filter(c=>c.group==='skin').map(c=>c.id),['heel','dressing']);
assert.equal(journeys.filter(c=>c.group==='psy').length,22);
assert.equal(cabinet.length,55);
assert.equal(Object.keys(references).length,26);
const records={...references,...external};
for(const m of cabinet){
 assert.ok(m.strength>0&&m.step>0&&m.goal>0&&m.dci&&m.form&&m.brand&&m.effect&&m.risk,m.id);
 assert.ok(new URL(m.url).protocol==='https:');
}
for(const c of journeys){
 assert.equal(c.memo.length,3,c.id);
 assert.ok(Object.hasOwn(links,c.source),c.id);
 assert(c.exams.every(k=>Object.hasOwn(records,k)),c.id);
 assert(c.steps.length>=3&&c.steps.every(s=>s.entries||s.items||s.opts||s.n>0||s.value>0),c.id)
}
for(const k of Object.keys(records))assert(journeys.some(c=>c.exams.includes(k)),k);
console.log(journeys.reduce((n,c)=>n+c.steps.length,0),'decisions, 63 cases, 55 medicines, 30 days and all archive links verified.');
import {deck,pool,targetOf,familyOf} from './src/arrows.js';
const memory={};
for(let i=0;i<80;i++){
 const row=deck(memory,a=>a.slice());
 assert.equal(row.length,4);
 for(const fn of [familyOf,targetOf,m=>m.brand,m=>m.dci]){
   assert(row.every(fn));assert.equal(new Set(row.map(fn)).size,4);
 }
 for(const m of row)memory[m.id]={seen:1+(memory[m.id]?.seen||0)};
}
assert.equal(Object.keys(memory).length,pool.length);
for(const c of journeys){
 assert(c.steps.length>=6,c.id);
 for(const k of c.refs||[])assert.ok(links[k]?.startsWith('https:'),k);
 for(const s of c.steps){
  if(s.items){
   assert(s.count>1&&s.items.length>s.count&&s.event,c.id);
   assert.equal(new Set(s.items).size,s.items.length);
  }
  if(s.entries)assert(s.entries.length>=3&&s.entries.every(e=>e.length===3&&e.every(Boolean)));
  if(s.kind==='dose'&&!s.custom)assert(cabinet.some(m=>m.id===s.drug));
  if(['p10','p11','haldrop'].includes(c.id))assert(!['dose','pour','pick'].includes(s.kind));
 }
 if(c.rx){
  const pick=c.steps.findIndex(s=>s.kind==='pick'),select=c.steps.findIndex(s=>s.kind==='select');
  const decision=c.steps.findIndex(s=>s.kind==='decide');
  assert(decision>=0&&decision<select&&select<pick,c.id);
  const m=cabinet.find(m=>m.id===c.drug);
  const visible=[c.title,c.brief,...c.steps.slice(0,select).flatMap(s=>[s.context,s.ask,s.event])].join(' ').toLowerCase();
  assert(!visible.includes(m.dci.toLowerCase())&&!visible.includes(m.brand.toLowerCase()),c.id);
 }
}
console.log(pool.length,'arrow cards and',journeys.filter(c=>c.steps.some(s=>s.items)).length,'cases with lab orders verified.');
