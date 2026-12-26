// Exécuter avec Node, sans microphone, navigateur, synthèse vocale ni réseau.
import assert from 'node:assert/strict';
import {all} from './src/programme.js';
import {questions} from './src/encounter.js';
import {testimony} from './src/instruments.js';
import {story} from './src/floor-story.js';
import {acteur,indexVoix,voixLocale} from './src/voix.js';
import catalogue from './son/repliques.json' with {type:'json'};

const hommes=new Set('p1 p3 p12 p5 p7 p9 p11 stool stand trauma weight loss potassium sepsis kidney low stroke will haldrop bottle mood pump wardfall metformin footDM'.split(' '));
const phrases=catalogue.filter(r=>r.case),clip=indexVoix(phrases), lus=new Set();
let total=0,avecPiste=0;
const personnages=['Patient','Patiente','Soignante','Proche'];
for(const p of phrases){
 assert.ok(personnages.includes(p.label));
 assert.equal(clip(p.case,p.label,p.orig),p.file);
 for(const other of personnages)if(other!==p.label)assert.notEqual(clip(p.case,other,p.orig),p.file);
}
for(const c of all){
 const attendu=hommes.has(c.id)?'Patient':'Patiente';
 function dialogue(role,line){
   if(!line)return;
   const who=acteur(role,c.avatar);
   assert.ok(who,c.id+' '+role);
   assert.equal(who,({ide:'Soignante',équipe:'Soignante',fam:'Proche',proche:'Proche'})[role]||attendu,c.id);
   total++;
   const file=clip(c.id,who,line);
   if(file){lus.add(file);avecPiste++}
   for(const role2 of personnages)if(role2!==who)assert.equal(clip(c.id,role2,line),undefined,c.id+' '+who+' / '+line);
 }
 assert.equal(acteur('patient',c.avatar),attendu,c.id);
 for(const s of c.steps){
   const r=s.round;
   if(r){
    if(['p','ide','fam'].includes(r.voice))dialogue(r.voice,r.cue);
    if(['p','ide','fam'].includes(r.action))dialogue(r.action,s.event||r.effect);
   }
   for(const [i,[spot,,obs]] of (s.entries||[]).entries()){
     if(s.kind==='interview')dialogue(spot,obs);
     for(const [,line,role='patient'] of questions(c.id,s,i))dialogue(role,line);
   }
   const v=testimony(c,s);
   if(v)dialogue(v.role,v.line);
   if(s.treatment?.speech)dialogue('patient',s.treatment.speech);
 }
 if(c.id==='floor'){dialogue('patient','J’ai mal à la hanche…');dialogue('proche',story[8].cue)}
 if(c.id==='heel')dialogue('patient','Ça me brûle derrière le talon gauche, surtout quand je reste couchée.');
}
const fr=(name,localService=true,lang='fr-FR')=>({name,localService,lang});
const dispo=[fr('Thomas'),fr('Audrey'),fr('Hortense'),fr('Amélie')];
for(const [who,name] of Object.entries({Patient:'Thomas',Patiente:'Hortense',Soignante:'Audrey',Proche:'Amélie'})){
 for(const voices of [dispo,[...dispo].reverse()])assert.equal(voixLocale(voices,who)?.name,name);
 assert.equal(voixLocale([fr('Français'),fr('voix par défaut'),fr(name,false),fr(name,true,'en-US'),fr(who==='Patient'?'Audrey':'Thomas')],who),undefined);
}
assert.equal(acteur('patient',undefined),null);
assert.equal(acteur('inconnu',1),null);
assert.equal(voixLocale(dispo,null),undefined);
console.log(all.length+' cas, '+total+' interventions, '+avecPiste+' avec enregistrement, '+lus.size+' pistes différentes. Rôles et voix locales vérifiés.');
assert.deepEqual(phrases.filter(p=>!lus.has(p.file)).map(p=>p.case+'/'+p.file),[]);
