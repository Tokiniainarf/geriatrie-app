/* Les énoncés disponibles, et eux seuls, servent à dater les renvois EVC. */
'use strict';
const fs=require('node:fs'),vm=require('node:vm');
const assert=require('node:assert/strict'),test=require('node:test');
const read=f=>fs.readFileSync(f+'.js','utf8');
const env=vm.createContext({window:{},document:{addEventListener(){}},URL});
for(const f of ['diffusion/evc-pub-annales','evc-series','evc-annales','evc-reperes'])vm.runInContext(read(f),env);
const idx=env.window.EvcReperes;
const course=vm.runInNewContext(read('diffusion/evc-pub-cours')+'\nCoursGeriatrie');
const lib=vm.runInNewContext(read('diffusion/evc-pub-outils')+read('diffusion/evc-pub-scores')+'\nCALCULATEURS');
const run=(id,...args)=>lib.find(d=>d.id===id).compute(args);
test('Les 438 renvois conservent le rang du sujet, le numéro du dossier et une section existante',()=>{
 const seen=new Set();
 for(const track of Object.values(vm.runInContext('ANNALES_TEXTE.collections',env))){
   for(const s of track.sessions){
     let pos=0;
     for(const [d,c] of s.cases.entries())for(const [i,t] of c.items.entries()){
       const row=idx.item(t.id);
       assert(row,t.id);assert.equal(row.rank,++pos);assert.equal(row.year,s.year);assert.equal(row.session,s.id);
       assert.equal(row.label,(s.cases.length>1?'D'+(d+1)+' · ':'')+'Q'+(i+1));
       assert(course[row.ch-1]?.parts[row.section-1]?.heading,t.id);
       assert(idx.get('part:'+row.ch+'-'+row.section).some(r=>r.id===t.id));
       assert(idx.get('ch:'+row.ch).some(r=>r.id===t.id));
       for(const [id] of env.window.EvcAnnals.scales[t.id]||[]){
         assert(lib.some(d=>d.id===id),id);assert(idx.get('score:'+id).some(r=>r.id===t.id));
       }
       seen.add(t.id);
     }
   }
 }
 assert.equal(seen.size,438);
 assert.equal(idx.item('b2F-1-4'),undefined);
});
test('Une question, son contexte, une mention au corrigé et un thème associé restent distincts',()=>{
 const origin=k=>Array.from(idx.get(k),r=>[r.id,r.level]);
 assert.deepEqual(origin('med:Amitriptyline'),[['q2024-1-7',0],['q2024-1-8',0]]);
 assert.deepEqual(origin('score:calcemie'),[['p2009-1-5',2]]);
 assert.deepEqual(origin('score:natremie'),[['p2024-1-4',2],['q2025-1-5',3],['p2014-1-2',3]]);
 assert.deepEqual(origin('score:albumine').slice(0,2),[['p2017-2-8',0],['p2025-4-1',1]]);
 assert.equal(idx.stamp('score:trou_anionique'),'');
 assert.equal(idx.group('score:qsofa'),'');
});
test('Unités, formules au choix et limites d’interprétation du bilan',()=>{
 assert.equal(run('calcemie',2.05,30,0.025).score,'≈ 2,30 mmol/L');
 assert.equal(run('calcemie',2.05,30,0.02).score,'≈ 2,25 mmol/L');
 assert.equal(run('calcemie',2.05,40,0.02).score,'Pas de correction');
 assert.equal(run('albumine',30,1,1).score,'Dénutrition sévère');
 assert.equal(run('albumine',30.1,1,0).score,'Seuil non atteint');
 assert.equal(run('albumine',26,0,1).score,'Diagnostic à établir');
 assert.equal(run('natremie',148,15.7,1.6).score,'≈ 150,9 mmol/L');
 assert.equal(run('natremie',148,15.7,2.4).score,'≈ 152,3 mmol/L');
 assert.equal(run('natremie',148,5.6,2.4).score,'Pas de correction');
 assert.equal(run('trou_anionique',140,104,22,20).score,'19 mmol/L');
 assert.equal(run('tonicite',168,22).score,'358 mOsm/L');
 assert.equal(run('ddimeres',85,1200,1).score,'Seuil 850 ng/mL FEU');
 assert.equal(run('ddimeres',50,230,1).score,'Seuil 500 ng/mL FEU');
 assert.equal(run('ddimeres',85,580,0).score,'Règle non applicable');
});
test('Le Feed se limite aux épreuves enregistrées, sans anticiper les corrigés ni le dossier',()=>{
 const feed=env.window.EvcAnnals.feed,subjects=feed.subjects();
 assert.equal(subjects.length,31);
 let total=0;
 for(const session of subjects){
   assert.match(session.id,/^evc[fp]-\d{4}$/);
   for(const [i,row] of session.rows.entries()){
     const prompt=feed.prompt(session,i);
     assert.match(prompt,/<h2>[^<>]|<h2><strong>/);
     assert.doesNotMatch(prompt,/wrPlan|wrBody|data-mark/);
     assert.match(feed.correction(row.item),/wrPlan/);
     total++;
   }
 }
 assert.equal(total,438);
 const s=subjects.find(s=>s.id==='evcf-2018');
 assert.match(feed.prompt(s,3),/116 mmol/);
 assert.doesNotMatch(feed.prompt(s,3),/base droite|hémolysé/);
 assert.equal(idx.medFlag('Alprazolam'),'');
 assert.equal(idx.medLinks('Alprazolam'),'');
 assert.match(idx.medLinks('Amitriptyline'),/question=7.*question=8/);
 assert.doesNotMatch(idx.medLinks('Amitriptyline'),/target=|<details/);
});
test('Les supports audio et les présentations suivent leur sujet réel',()=>{
 const match=(k)=>idx.get('media:'+k).map(t=>t.id);
 assert(match('nb-ch02-architecture').includes('q2025-1-2'));
 assert(!match('nb-ch02-architecture').includes('q2025-1-5'));
 assert(match('pod-09').includes('q2024-1-11'));
 for(let i=1;i<=27;i++)assert(match('pod-'+String(i).padStart(2,'0')).length,'pod-'+i);
});
