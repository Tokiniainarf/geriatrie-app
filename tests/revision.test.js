const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=file=>fs.readFileSync(file,'utf8');
function context(){
 const data=new Map();
 const env=vm.createContext({
  localStorage:{getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)}
 });
 env.window=env;
 vm.runInContext(source('neurogarde/src/parcours.js'),env);
 return env;
}
test('Date locale, échéance facultative et séances à rattraper',()=>{
 const path=context().RevisionPath;
 const now=path.date(new Date(2030,11,2,23,59));
 const exam=path.parseExam('2031-01-01',now);
 assert.equal(exam-now,30);
 assert.equal(path.parseExam('2031-02-29',now),null);
 assert.equal(path.parseExam('2029-01-01',now),null);
 assert.equal(path.parseExam('12/01/2027',now),null);
 assert.equal(path.calendar({exam},now).j,0);
 assert.equal(path.calendar({exam},exam-1).j,29);
 assert.equal(path.calendar({exam},exam).countdown,'Jour J');
 const day=path.calendar({start:now,sessions:{'0-p1':true}},now+1);
 assert.equal(day.previous.length,1);
 assert.equal(day.previous[0].id,'quiet');
 assert.equal(day.j,1);
});
test('Les 20 fiches alternent deux questions, sans révéler le corrigé ou changer de question sur un échec',()=>{
 const env=context(),path=env.RevisionPath;
 for(const f of ['data-bundle','college-layout','practice-data','college','pocket','fiches'])vm.runInContext(source(f+'.js'),env);
 for(let n=1;n<=20;n++){
  const first=env.Fiches.recall(n);
  assert.match(first,/data-version="0"/);
  assert.equal(path.rate(n,true,0).points,3);
  const second=env.Fiches.recall(n);
  assert.notEqual(first.match(/<p>(.*?)<\/p>/s)[1],second.match(/<p>(.*?)<\/p>/s)[1]);
  assert.match(second,/data-version="1"/);
  assert.doesNotMatch(second,/undefined|<details open/);
  assert.equal(path.rate(n,false,1).points,0);
  assert.equal(env.Fiches.recall(n),second);
 }
});
test('Les douze défis reprennent les patients, sans créditer les dossiers complets',async()=>{
 const {signs,startSigns,scoreSign}=await import('../neurogarde/src/signs.js');
 const {ids}=await import('../neurogarde/src/programme.js');
 const db={},path=context().RevisionPath;
 assert.equal(signs.length,12);
 assert.equal(new Set(signs.map(s=>s.id)).size,12);
 startSigns(db);
 for(const [i,s] of signs.entries()){
  assert.ok(ids[s.id]&&s.description&&s.why);
  assert.equal(new Set(s.options).size,3);
  assert.equal(scoreSign(db,s.id,i===1?2:0,path.award).ok,i!==1);
  assert.equal(scoreSign(db,s.id,0,path.award),undefined);
 }
 assert.equal(db.signRun.xp,55);
 assert.equal(db.done,undefined);
 startSigns(db,true);
 assert.deepEqual(db.signRun.queue,['stroke']);
 scoreSign(db,'stroke',0,path.award);
 assert.deepEqual(db.signMiss,{});
 assert.equal(path.stats().total,60);
});
test('Lecture, pause, reprise et mouvements réduits partagent une horloge déterministe',async()=>{
 const {signs,makePlayback,poseSign}=await import('../neurogarde/src/signs.js');
 const player=makePlayback(signs[0],true,()=>{});
 assert.equal(player.frame(50),1);
 player.toggle();player.frame(100);
 player.frame(5100);
 assert(player.fraction<.02);
 player.toggle();
 const at=player.frame(5250);
 assert.equal(player.frame(9000),at);
 player.seek(.25);
 const pt={body:{scale:{},rotation:{}},arms:[{rotation:{}},{rotation:{}}],openLip:{scale:{}}};
 poseSign('p11',pt,player.fraction);
 const inhale=pt.body.scale.z;
 poseSign('p11',pt,.5);assert(pt.body.scale.z<inhale);
 poseSign('p11',pt,.75);assert.equal(pt.body.scale.z,inhale);
 poseSign('p11',pt,1);assert.equal(pt.body.scale.z,1);
});
test('La copie conserve ses choix et son échéance et ne donne aucun corrigé avant remise',()=>{
 const env=context(),errors=[];
 const el=()=>({style:{},querySelector:()=>({}),querySelectorAll:()=>[]});
 const dom={quizConfig:el(),quizContent:el(),vQuiz:el(),exClock:el()};
 const bank=[0,1].map(n=>({id:'c'+n,category:'cas',question:'Test '+n,source:'Exemple',options:['Oui','Non'],right:[0],why:'Correction cachée'}));
 Object.assign(env,{
  document:{getElementById:id=>dom[id]},scrollTo(){},setInterval:()=>1,clearInterval(){},
  Training:{bank:()=>bank},ErrorJournal:{addEntry:x=>errors.push(x)}
 });
 const quiz=vm.runInContext(source('quiz.js')+';QuizMode',env);
 const hit=cmd=>dom.quizConfig.onclick({target:{closest:()=>({dataset:{ex:cmd}})}});
 const draft=()=>JSON.parse(env.localStorage.getItem('evc.blanc.v1'));
 quiz.setup();hit('mock');hit('go');hit('pick:0');
 const first=draft();
 hit('jump:1');
 assert.doesNotMatch(dom.quizContent.innerHTML,/Correction cachée/);
 hit('back');hit('resume');
 assert.equal(draft().end,first.end);
 assert.deepEqual(draft().picks,[[0],[]]);
 assert.equal(draft().pos,1);
 hit('review');assert.equal(errors.length,0);
 hit('finish');
 assert.match(dom.quizContent.innerHTML,/1 \/ 2 · 50 %/);
 assert.equal(draft(),null);
 assert.equal(errors.length,1);
 assert.equal(errors[0].userAnswer,'Sans réponse');
 const stats=JSON.parse(env.localStorage.getItem('bf_stats'));
 assert.equal(stats.quizHistory[0].pct,50);
 assert.equal(stats.totalCards,0);
 assert.equal(stats.points,0);
 assert.equal(env.RevisionPath.stats().total,5);
 quiz.setup();hit('mock');hit('go');
 const expired=draft();expired.end=1;
 env.localStorage.setItem('evc.blanc.v1',JSON.stringify(expired));
 hit('back');hit('resume');
 assert.match(dom.quizContent.innerHTML,/Temps écoulé/);
 assert.equal(draft(),null);
});

test('Le rappel suit le bon jour, les réponses anticipées ne décalent pas la prochaine révision',()=>{
 const env=context(),path=env.RevisionPath;
 env.clock=Date.UTC(2030,11,1,12);
 vm.runInContext('Date=class extends Date { constructor(...args){ super(...(args.length?args:[clock])) } }',env);
 env.localStorage.setItem('evc.garde30.1',JSON.stringify({start:path.date()-2}));
 assert.equal(path.recalled(2),false);
 assert.equal(path.rate(14,true,0).delay,1);
 assert.equal(path.recalled(2),true);
 assert.equal(path.recalled(3),false);
 assert.equal(path.rate(14,true,1).points,0);
 assert.equal(path.read().notes[14].nextPrompt,1);
 for(const [delta,next] of [[1,3],[3,7],[7,14],[14,30],[30,30]]){
  env.clock+=delta*86400000;
  assert.deepEqual([...path.due()],[14]);
  assert.equal(path.rate(14,true,path.read().notes[14].nextPrompt).delay,next);
  assert.deepEqual([...path.due()],[]);
 }
 assert.equal(path.recalled(3),true);
 assert.equal(path.rate(11,false,1,0).delay,1);
 assert.equal(path.recalled(0),true);
 assert.equal(path.recalled(7),false);
 assert.equal(path.read().notes[11].nextPrompt,1);
});
test('Les exemples cliniques restent dans le rappel sans renommer le chapitre',()=>{
 const env=context(),path=env.RevisionPath;
 for(const f of ['data-bundle','college-layout','practice-data','college','pocket','fiches'])vm.runInContext(source(f+'.js'),env);
 for(const [id,n,word] of [['sodium',19,/natrémie/i],['potassium',20,/kaliémie/i],['floor',18,/au sol/i]]){
  assert.equal(path.chapter(id),n);
  assert.equal(env.Fiches.cards[n-1][0],vm.runInContext(`APP_DATA.chapters[${n-1}].t`,env));
  assert.match(env.Fiches.recall(n),word);
 }
});

test('Les fiches montrent les repères hors du cas facultatif et gardent l’ordre des 20 chapitres',()=>{
 const env=context();
 const root={querySelector:()=>({})},view={classList:{toggle(){}}};
 env.document={getElementById:id=>id==='synthGrid'?root:id==='vSynth'?view:null};
 env.sw=()=>env.Fiches.render();
 env.isSynthMastered=()=>false;
 env.buildFigureBlock=()=>'<figure></figure>';
 for(const f of ['data-bundle','college-layout','practice-data','college','pocket','essentiels-a','essentiels-b','essentiels-c','fiches'])vm.runInContext(source(f+'.js'),env);
 for(let n=1;n<=20;n++){
  env.Fiches.choose(n);
  const [sheet,exercise]=root.innerHTML.split('<details class="examBases" id="examCase">');
  assert.ok(exercise&&exercise.includes('Voir le corrigé proposé'));
  assert.equal((sheet.match(/class="chapterPoints"/g)||[]).length,1);
  assert.match(sheet,/Changer de chapitre/);
  assert.match(sheet,/Piège à éviter/);
  assert.doesNotMatch(sheet,/undefined|NaN|\[object Object\]/);
  assert.equal(env.Fiches.cards[n-1][0],vm.runInContext('APP_DATA.chapters['+(n-1)+'].t',env));
  assert.doesNotMatch(exercise,/class="examLines"/);
  if(n===11)assert.match(sheet,/4 points ou plus sur 12/);
  if(n===14){
   assert.match(sheet,/chaque mois et à chaque consultation/);
   assert.equal((sheet.match(/22 kg\/m²/g)||[]).length,1);
  }
 }
});
