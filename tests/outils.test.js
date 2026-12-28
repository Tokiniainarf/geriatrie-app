/* Contrôle de calcul et de continuité du catalogue, distinct d’une validation clinique. */
'use strict';
const fs=require('node:fs'),vm=require('node:vm');
const assert=require('node:assert/strict'),test=require('node:test');
const {CALCULATEURS:personal}=require('../calculateurs.js');
const build=require('../tools/scores-pages.cjs');
const source=fs.readFileSync('diffusion/evc-pub-outils.js','utf8');
const lib=vm.runInNewContext(source+fs.readFileSync('diffusion/evc-pub-scores.js','utf8')+'\nCALCULATEURS');
const get=id=>lib.find(d=>d.id===id);
const run=(id,...args)=>get(id).compute(args);
test('Catalogue public, identifiants historiques et champs bornés',()=>{
 assert.equal(source,build());
 assert.equal(lib.length,78);
 assert.deepEqual(Array.from(lib.slice(0,57),d=>d.id),personal.map(d=>d.id));
 assert.deepEqual(Array.from(lib.filter(d=>!d.automatic),d=>d.id),['grace','frax']);
 for(const d of lib){
   assert(d.chapters.every(n=>n>0&&n<=20),d.id);
   if(!d.automatic){assert(d.source[1].startsWith('https://'));continue}
   for(const k of ['min','max']){
     const v=d.fields.map(f=>f.choices?f.choices.at(k==='min'?0:-1)[0]:f[k]);
     const res=d.compute(v);
     assert(res?.score&&res.explanation&&!/NaN|undefined|Infinity/.test(JSON.stringify(res)),d.id);
   }
 }
});
test('Bornes et interprétation, nutrition, escarre, cognition et fonction',()=>{
 assert.equal(run('braden',4,4,4,4,4,3).score,'23 / 23');
 assert.match(run('braden',1,1,1,1,1,1).explanation,/très élevé/);
 assert.equal(run('mna_complet',...get('mna_complet').fields.map(f=>f.choices.at(-1)[0])).score,'30 / 30');
 assert.match(run('mna_sf',1,2,2,2,2,2).explanation,/Risque de dénutrition/);
 assert.equal(run('aggir',...Array(10).fill(1)).score,'GIR 6');
 assert.equal(run('aggir',...Array(10).fill(3)).score,'GIR 1');
 assert.equal(run('cam',1,1,0,1).score,'CAM positive');
 assert.notEqual(run('cam',1,0,1,1).score,'CAM positive');
 assert.equal(run('moca',1,1,3,3,2,1,5,2,1,2,5,6,1).score,'30 / 30');
 assert.match(run('four_at',0,0,0,4).explanation,/confusionnel/);
 assert.equal(run('glasgow',4,5,6).score,'15 / 15');
 assert.equal(run('eva_en',0,11),null);
 assert.equal(run('eva_en',1,90).score,'90 / 100');
 assert.equal(run('tug',13.5).score,'13,5 s');
 assert.equal(run('sarcopenie',1,1,1).score,'Sarcopénie sévère');
 assert.equal(run('sarcopenie',1,2,1).score,'Sarcopénie probable');
 assert.equal(run('imc',60,150).score,'26,67 kg/m²');
});
test('Tests de calcul cardiovasculaire, respiratoire et vigilance',()=>{
 assert.equal(run('news2',16,97,0,120,72,0,37).score,'0 / 20');
 assert.match(run('news2',25,97,0,120,72,0,37).explanation,/paramètre vaut 3/);
 assert.match(run('news2',25,91,2,120,72,0,37).explanation,/urgence/);
 assert.equal(run('wells_tvp',...Array(9).fill(0),-2).score,'-2 points');
 assert.match(run('wells_ep',3,0,0,0,0,0,1).explanation,/peu probable/);
 assert.match(run('wells_ep',3,0,1.5,0,0,0,0).explanation,/EP probable/);
 assert.equal(run('cha2ds2vasc',1,1,2,1,2,1,1).score,'9 / 9');
 assert.match(run('cha2ds2vasc',1,1,2,1,2,1,1).explanation,/8 \/ 8/);
 assert.equal(run('meld',1,1,1,132,0).score,'MELD-Na 6');
 assert.equal(run('psi_port',40,...Array(19).fill(0)).score,'Classe I');
 assert.match(run('psi_port',72,...Array(19).fill(0)).score,/Classe III/);
});

test('Les observations restent lisibles sans connaître les points',()=>{
 for(const d of lib.filter(d=>d.automatic)){
   assert.equal(d.grid,undefined,d.id);
   assert.doesNotMatch(d.hint||'',/report[eé].*(point|cotat)|produit fréquence|résultats disponibles/i);
   for(const [i,f] of d.fields.entries()){
     assert.doesNotMatch(f.label,/^(?:points|item \d|domaine \d|réponses cotées|niveau relevé|nombre de traitements cotés)/i);
     assert(!f.when||f.when[0]<i,d.id);
     if(f.choices){
       assert(!f.choices.some(([,s])=>/^[-\d.,]+$/.test(s)),d.id);
       assert.equal(new Set(f.choices.map(([v])=>v)).size,f.choices.length,d.id);
     }
   }
 }
});
test('Les pondérations viennent des réponses et les branches inactives sont exclues',()=>{
 const response=(id,i,label)=>get(id).fields[i].choices.find(([,s])=>s===label)[0];
 const all=(id,label)=>get(id).fields.map((f,i)=>response(id,i,label));
 assert.equal(run('gds15',...all('gds15','Non')).score,'5 / 15');
 assert.equal(run('gds30',...all('gds30','Oui')).score,'20 / 30');
 assert.equal(run('adl',...all('adl','Oui')).score,'6 / 6');
 assert.equal(run('algoplus',1,1,0,0,0).score,'2 / 5');
 assert.equal(run('glasgow',4,0,6).score,'Total non calculable');
 assert.match(run('glasgow',4,0,6).explanation,/VNT/);
 assert.equal(run('g8',2,3,2,2,3,1,2,2).score,'17 / 17');
 assert.equal(run('mna_sf',2,3,2,2,2,4).score,'11 / 14');
 assert.equal(run('mna_sf',2,3,2,2,2,5).score,'14 / 14');
 assert.equal(run('sppb',3,4,1).score,'8 / 12');
 assert.match(run('sppb',3,4,1).explanation,/basse/);
 assert.equal(run('npi',0,3,2,3,...Array(20).fill(0)).score,'6 / 144');
 assert.equal(run('npi',...Array(12).fill([4,3]).flat()).score,'144 / 144');
 assert.equal(run('audit',0,4,4,4,4,4,4,4,0,0).score,'0 / 40');
 assert.equal(run('audit',...Array(10).fill(4)).score,'40 / 40');
 const poma=get('tinetti').fields.map(f=>f.choices.at(-1)[0]);
 assert.equal(run('tinetti',...poma).score,'28 / 28');
 poma[10]=0;assert.equal(run('tinetti',...poma).score,'16 / 16');
 const joint=get('lequesne').fields.map(f=>f.choices.at(-1)[0]);
 assert.equal(run('lequesne',...joint).score,'24 / 24');
 joint[0]=0;assert.equal(run('lequesne',...joint).score,'24 / 24');
});
test('Cas limites, vigilance, nutrition, cognition et somme des composantes du sommeil',()=>{
 assert.equal(run('cdr',0,0,0,0,0,0).score,'CDR 0');
 assert.equal(run('cdr',0,1,1,0,0,0).score,'CDR 0,5');
 assert.equal(run('cdr',.5,2,2,3,0,0).score,'CDR 1');
 assert.equal(run('cdr',3,1,1,2,2,3).score,'CDR 2');
 assert.equal(run('cdr',1,0,0,0,2,3).score,'CDR 1');
 assert.equal(run('cdr',1,0,0,0,0,0).score,'CDR 0,5');
 assert.equal(run('moca',1,1,3,3,2,1,1,2,1,2,5,6,0).score,'28 / 30');
 assert.equal(run('mms',5,5,3,5,3,2,1,3,1,1,1).score,'30 / 30');
 assert.equal(run('nihss',...Array(15).fill(0)).score,'0 / 42');
 assert.equal(run('nihss',3,2,2,2,3,3,4,4,4,4,2,2,3,2,2).score,'42 / 42');
 assert.equal(run('psqi',0,10,0,8,8,...Array(12).fill(0)).score,'0 / 21');
 assert.equal(run('psqi',3,90,3,4,9,...Array(12).fill(3)).score,'21 / 21');
 assert.equal(run('psqi',0,10,0,9,8,...Array(12).fill(0)).invalid,4);
 assert.match(run('phq9',...Array(8).fill(0),1).explanation,/immédiatement/);
});

test('Le SOFA calcule lui-même le Glasgow et les mesures rapides interprètent la variation',()=>{
 assert.equal(run('sofa',0,0,0,0,0,4,5,6).score,'0 / 24');
 assert.equal(run('sofa',0,0,0,0,0,3,4,5).score,'2 / 24');
 assert.equal(run('sofa',4,4,4,4,4,1,1,1).score,'24 / 24');
 assert.equal(run('sofa',0,0,0,0,0,4,0,6).score,'Total non calculable');
 assert.match(run('pression',138,118).explanation,/remplit/);
 assert.match(run('pression',138,119).explanation,/Pas de baisse systolique de 20/);
 assert.match(run('poids',60,54).explanation,/seuil de 10 % est atteint/);
 assert.match(run('imc',54,160).explanation,/critère phénotypique/);
});

test('Éléments accessibles dès l’ouverture pour les scores, les échelles et les mesures',()=>{
 for(const d of lib){
   const rows=d.elements();
   assert(d.reading&&rows.length,d.id);
   if(d.automatic)assert.equal(rows.length,d.fields.length,d.id);
   for(const row of rows){
     assert(row.title&&!row.title.includes('?'),d.id);
     assert(!/undefined|réussites? réussite|NaN/.test(JSON.stringify(row)),d.id);
     if(row.grades)assert(row.grades.every(([value,text])=>String(value)&&text),d.id);
   }
 }
 const grades=(id,i)=>Array.from(get(id).elements()[i].grades,([v])=>String(v));
 assert.deepEqual(grades('braden',5),['1','2','3']);
 assert.deepEqual(grades('gds15',0),['1','0']);
 assert.deepEqual(grades('four_at',0),['0','4']);
 assert.deepEqual(grades('aggir',0),['A','B','C']);
 assert.deepEqual(grades('nyha',0),['I','II','III','IV']);
 assert.deepEqual(grades('mna_sf',5),['0','1','2','3','0','3']);
 assert.deepEqual(grades('moca',6),['0','1','2','2','3','3']);
 assert.equal(grades('glasgow',0).at(-1),'NT');
 assert.equal(grades('nihss',6).at(-1),'NT');
 assert.equal(get('mna_complet').elements()[11].grades,undefined);
 assert.match(get('mna_complet').elements()[10].note,/0,5/);
 assert.equal(get('cam').elements()[1].title,'Inattention');
 assert.match(get('cam').reading,/1 et 2.*3 ou le 4/);
});

test('Repères des annales et du Blanc 2 · seuils et sens de la cotation',()=>{
 assert.equal(get('fried').elements().length,5);
 for(let mask=0;mask<32;mask++){
   const v=Array.from({length:5},(_,i)=>(mask>>i)&1);
   const n=v.reduce((s,x)=>s+x,0),r=run('fried',...v);
   assert.equal(r.score,n+' / 5');
   assert.match(r.explanation,n===0?/^Robuste/:n<3?/^Préfragile/:/^Fragile/);
 }
 assert.equal(run('spesi',1,0,1,1,0,1).score,'4 / 6');
 assert.equal(run('iadl4',1,1,0,0).score,'2 activités avec aide sur 4');
 assert.equal(run('cockcroft',1.04,90,61,152).score,'20,87 mL/min');
 assert.equal(run('cst',4,80).score,'5 %');
 assert.equal(run('cst',81,80).invalid,1);
 assert.equal(run('eau',.45,70,160).score,'≈ 4,5 L');
 assert.match(run('unipodal',5).explanation,/au moins/);
 assert.match(run('unipodal',4.9).explanation,/accru/);
 assert.match(run('marche4',5).explanation,/Performance basse/);
 assert.match(run('levers5',15.1).explanation,/Force basse/);
 assert.equal(run('mots5',5,4).score,'9 / 10');
 assert.match(run('horloge',1,1,0).explanation,/aiguilles/);
 assert.match(run('pression',130,120,75,65).explanation,/critère diastolique est atteint/);
 assert.equal(run('pression',130,110,75,111).invalid,3);
 assert.equal(run('denutrition',0,0,0,1,0,0,2).score,'Diagnostic non établi');
 assert.equal(run('denutrition',0,1,0,0,0,0,2).score,'Diagnostic non établi');
 assert.equal(run('denutrition',1,0,0,0,0,1,1).score,'Dénutrition modérée');
 assert.equal(run('denutrition',1,0,0,0,0,1,0).score,'Dénutrition établie');
 assert.equal(run('denutrition',1,1,0,0,0,1,2).score,'Dénutrition sévère');
 assert.equal(run('denutrition',1,2,0,0,0,1,0).score,'Dénutrition sévère');
});
test('Les liens des corrigés ne pointent que vers des questions et des outils existants',()=>{
 const js=fs.readFileSync('evc-annales.js','utf8');
 const links=vm.runInNewContext('('+js.match(/const scales=(\{[^;]+\});/)[1]+')');
 const source=['annales-texte.js','evc-series.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n');
 for(const [question,tools] of Object.entries(links)){
   assert(source.includes('"id":"'+question+'"'),question);
   for(const [id,title] of tools)assert(title&&get(id),question+' → '+id);
 }
 for(const id of ['q2025-1-2','q2023-1-2','q2021-1-22','b1F-1-2','b2F-1-28','p2009-1-4']){
   assert(links[id].some(([key])=>key==='fried'));
 }
});
