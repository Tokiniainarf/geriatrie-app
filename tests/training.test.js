const fs=require('node:fs'),vm=require('node:vm'),test=require('node:test'),assert=require('node:assert/strict');
const context={console,window:{addEventListener(){}}};
const run=code=>vm.runInNewContext(code,context);
for(const script of ['data-bundle','college-layout','practice-data','college','annales-authentiques','annales-corrections','calculateurs','protocoles-has-officiels','pocket','editorial','training','quiz']){
 run(fs.readFileSync(script+'.js','utf8'));
}
test('Chaque choix noté a une clé unique, associée à sa question, sans image indispensable',()=>{
 const bank=run('Training.bank()');
 assert.equal(bank.length,311);
 assert.equal(new Set(bank.map(q=>q.id)).size,bank.length);
 const match=run('QuizMode.match');
 for(const q of bank){
   assert.ok(q.question.trim()&&q.right.length&&q.options.length>=2,q.id);
   assert.equal(new Set(q.right).size,q.right.length,q.id);
   assert.ok(q.right.every(n=>q.options[n]?.trim()),q.id);
   assert.ok(match(q.right,[...q.right].reverse()));
   assert.ok(!match(q.right,q.right.slice(1)));
   assert.doesNotMatch(q.source,/DP (6|17) ·|mega/i);
   assert.doesNotMatch(q.question,/Question EVC\s*:\s*(Diagnostic|Évaluation et scores)/i);
 }
 const adapted=bank.filter(q=>q.id.startsWith('interne-25-'));
 assert.equal(adapted.length,9);
 assert.ok(adapted.every(q=>q.category==='cas'&&q.source==='QCM d’entraînement · adapté de la voie interne 2025'));
 assert.ok(!bank.some(q=>q.category==='annale'));
 assert.ok(bank.filter(q=>q.category==='cas').every(q=>q.why&&q.ref?.[1]?.startsWith('https://')));
});
test('Les cartes, le fil et les urgences partagent les mêmes corrections',()=>{
 const app=fs.readFileSync('app.js','utf8');
 const cards=run(app.slice(app.indexOf('function collectAllFlashcards()'),app.indexOf('window.collectAllFlashcards ='))+';collectAllFlashcards()');
 assert.ok(cards.length>1100);
 assert.equal(new Set(cards.map(c=>c.id)).size,cards.length);
 for(const [id,ch] of [[9001,11],[11001,12],[10001,9],[10010,10]])assert.equal(cards.find(c=>c.id===id).chapter,'ch'+ch);
 assert.ok(run('ANNALES.find(a=>a.id===3).questions[0].a').includes('risque'));
 assert.equal(run('MEGA_CASES.length'),0);
 assert.ok(run("PROTOCOLES_URGENCE.every(p=>p.steps.length>=3&&p.sourceUrl.startsWith('https://'))"));
});
test('Scores nutrition, vigilance, dépendance et urgences',()=>{
 const scores=run('CALCULATEURS');
 const calc=id=>scores.find(c=>c.id===id);
 for(const [id,n] of [['news2',20],['geneva_ep',22],['mna_complet',30]]){
  const c=calc(id),max=c.groups.reduce((n,g)=>n+Math.max(...g.options.map(o=>o.value)),0);
  assert.equal(max,n,id);assert.equal(c.calculer(n).max,n,id);
 }
 assert.notEqual(calc('news2').calculer(3,[3,0,0,0,0,0,0]).cat,'normal');
 assert.equal(calc('aggir').calculer(0,Array(10).fill(1)).total,'GIR 6');
 assert.equal(calc('aggir').calculer(0,Array(10).fill(3)).total,'GIR 1');
 assert.equal(calc('aggir').calculer(0,[3]).total,'Incomplet');
 const att=calc('four_at');assert.match(att.fields[2].options[1],/refus/);
 assert.equal(att.calculate({at4_alert:4,at4_attn:1}).score,'5/12');
});
test('Le quiz distingue le moment de la correction et conserve le jeu 3D',()=>{
 const content={},title={};
 const dom={quizConfig:{style:{}},quizContent:content,vQuiz:{querySelector:()=>title}};
 const env={document:{getElementById:id=>dom[id]},clearInterval(){},Training:{bank:()=>run('Training.bank()')}};
 const quiz=vm.runInNewContext(fs.readFileSync('quiz.js','utf8')+';QuizMode',env);
 const config=dom.quizConfig;
 const press=cmd=>config.onclick({target:{closest:()=>({dataset:{ex:cmd}})}});
 const select=value=>config.onchange({target:{id:'exKind',value}});
 quiz.setup();
 for(const mode of ['mock','training']){
   press(mode);
   assert.match(config.innerHTML,/Après chaque question/);
   assert.match(config.innerHTML,/En fin de série/);
   assert.match(config.innerHTML,new RegExp('data-ex="'+mode+'" aria-pressed="true"'));
   assert.doesNotMatch(config.innerHTML,/todayExercise|Examen blanc|data-ex="written"|value="annale"/i);
   assert.match(config.innerHTML,/value="ward"[^>]*>Jeu 3D/);
   assert.match(config.innerHTML,mode==='mock'?/id="exMinutes"/:/id="exSeconds"/);
 }
 select('ward');
 assert.match(config.innerHTML,/href="neurogarde\/index.html"/);
 assert.doesNotMatch(config.innerHTML,/data-ex="mock"/);
 select('flash');
 assert.match(config.innerHTML,/data-ex="flash"/);
});
