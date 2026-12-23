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
 assert.equal(lib.length,60);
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
 assert.equal(run('moca',5,3,6,3,2,5,6,1).score,'30 / 30');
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
