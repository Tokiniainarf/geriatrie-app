/* Entraînement à correction déterministe. Une proposition reste liée à son indice source. */
const QuizMode=(()=>{
 const $=id=>document.getElementById(id);
 const escape=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const rich=t=>window.Pocket?.gloss(t)||escape(t);
 const shuffle=a=>{const b=a.slice();for(let i=b.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b};
 const match=(keys,indices)=>keys.length===indices.length&&keys.every(x=>indices.includes(x));
 let bank,deck=[],i=0,time=0,timer,marked,order=[],done=[],picked=[],mode='cas',limit=5;
 const groups={
  cas:['Décisions cliniques','Observer, décider et surveiller'],
  annale:['Voie interne 2025','Extrait de la session'],
  college:['Questions isolées','Collège de gériatrie'],
  dossier:['Dossiers progressifs','Cas du Collège, dans l’ordre'],
  mixed:['Série mixte','Cas, extrait 2025 et Collège']
 };
 const pool=k=>bank.filter(q=>k==='mixed'?q.category!=='dossier':k===q.category);
 const btn=(cmd,txt,cls='',attrs='')=>`<button type="button" class="${cls}" data-ex="${cmd}" ${attrs}>${txt}</button>`;
 const title=()=> $('vQuiz').querySelector('h1');
 // Une seule copie en cours. Les questions et les corrigés restent dans la banque.
 const draftKey='evc.blanc.v1';
 let deferred=false,minutes=20,exam=null,storageWarning=false;
 const examClock=()=>exam?.end?Math.max(0,Math.ceil((exam.end-Date.now())/1000)):null;
 const clockText=t=>Math.floor(t/60)+':'+String(t%60).padStart(2,'0');
 function loadDraft(){
  try{
   const d=JSON.parse(localStorage.getItem(draftKey));
   if(!d||!Array.isArray(d.ids)||!d.ids.length||d.ids.length>bank.length||
     !Number.isInteger(d.pos)||d.pos<0||d.pos>=d.ids.length||!Number.isFinite(d.end))return null;
   const byId=new Map(bank.map(q=>[q.id,q]));
   if(d.ids.every((id,n)=>{
     const q=byId.get(id),order=d.order[n],picks=d.picks[n];
     const valid=v=>Array.isArray(v)&&new Set(v).size===v.length&&v.every(k=>Number.isInteger(k)&&k>=0&&k<q.options.length);
     return q&&valid(order)&&order.length===q.options.length&&valid(picks);
   }))return d;
  }catch{}
  return null;
 }
 function keepExam(){
  if(!exam)return;
  exam.pos=i;
  try{localStorage.setItem(draftKey,JSON.stringify(exam))}
  catch{storageWarning=true}
 }
 function openExam(stack,draft){
  deck=stack;i=draft?.pos??0;done=[];marked=false;
  exam=draft||{ids:deck.map(q=>q.id),picks:deck.map(()=>[]),
    end:minutes?Date.now()+minutes*60000:0,order:deck.map(optionOrder)};
  $('quizConfig').style.display='none';
  title().textContent='Examen blanc';
  keepExam();
  if(examClock()===0)return finishExam(true);
  draw();
 }
 function tickExam(){
  const t=examClock();
  if(t===0)return finishExam(true);
  if(t!=null&&$('exClock'))$('exClock').textContent=clockText(t);
 }
 function checkExam(){
  i=exam.pos;
  const left=exam.picks.filter(a=>!a.length).length;
  $('quizContent').innerHTML=`<div class="exTop"><b>Relecture</b><span id="exClock"></span></div>
  <article class="exCard"><h2>${deck.length-left} / ${deck.length} réponses renseignées</h2>
  <p>${left?'Les cases vides comptent pour zéro. ':''}Choisis un numéro pour vérifier ta réponse avant de rendre ta copie.</p>
  <div class="examGrid">${deck.map((q,n)=>btn('jump:'+n,n+1,exam.picks[n].length?'filled':'','aria-label="Question '+(n+1)+(exam.picks[n].length?', renseignée':', sans réponse')+'"')).join('')}</div>
  ${btn('finish','Rendre ma copie','exGo')}${btn('jump:'+i,'Retour aux questions','exGo alt')}</article>`;
  topView();tickExam();
 }
 function finishExam(expired=false){
  if(!exam)return;
  const sheet=exam;exam=null;clearInterval(timer);marked=true;
  try{localStorage.removeItem(draftKey)}catch{}
  done=deck.map((q,n)=>{
   const answer=sheet.picks[n],ok=match(q.right,answer);
   register(q,answer,ok);
   return {q,ok,answer};
  });
  const missing=done.filter(a=>!a.answer.length).length;
  results((expired?'Temps écoulé · ':'')+'Examen blanc',missing);
 }
 function optionOrder(q){
  const indices=q.options.map((_,j)=>j);
  return q.category==='cas'?shuffle(indices):indices;
 }
 function register(q,answer,ok){
  const text=ids=>ids.map(n=>q.options[n]).join(' • ');
  if(typeof ErrorJournal!=='undefined'){
   if(q.err)ErrorJournal.markDeferredResult(q.err,ok);
   else if(!ok)ErrorJournal.addEntry({source:'qcm-304',qid:q.id,category:groups[q.category][0],chapter:q.chapter,type:'qcm',question:(q.context?q.context+'\n':'')+q.question,userAnswer:text(answer)||'Sans réponse',correctAnswer:text(q.right),reasonNote:q.why});
  }
  return ok?globalThis.RevisionPath?.award('qcm-'+q.id,5):0;
 }
 function logScore(score,total,kind){
  try{
    const stats={streak:0,points:0,lastDay:'',dailyDone:0,totalCards:0,...JSON.parse(localStorage.getItem('bf_stats'))};
    const history=Array.isArray(stats.quizHistory)?stats.quizHistory:[];
    stats.quizHistory=[...history,{date:Date.now(),pct:Math.round(100*score/total),score,total,kind}].slice(-60);
    localStorage.setItem('bf_stats',JSON.stringify(stats));
  }catch{}
 }


 const scenes={swallow:'Au repas · Aïcha',low:'Avant le repas · André',comfort:'Pendant le soin · Jeanne',lung:'Au bord du lit · Margot',agitation:'Après l’opération · Yvette',memory:'En consultation · Aline',p11:'Respiration · Oumar',stroke:'Motricité · Éloi',p5:'Mains · Henri',strength:'Marche · Simone',quiet:'Vigilance · Odette',fracture:'Après la chute · Berthe'};
 const modes=[['ward','Cas cliniques 3D'],['signs','Observation 3D'],['flash','Cartes par chapitre']];
 let format='',scene='';
 function setup(mock){
  if(mock===true)format='';

  if(mock===true){deferred=true;mode='mixed'}
  destroy();bank=Training.bank();const host=$('quizConfig');if(!host)return;
  host.onclick=handle;$('quizContent').onclick=handle;host.hidden=false;host.style.display='block';
  $('quizContent').innerHTML='';title().textContent='Mes exercices';
  const pending=loadDraft(),num=pool(mode).length;
  const duration=deferred?(minutes?minutes+' min au total':'temps libre'):(time?time+' s par question':'temps libre');
  const opts=(pairs,cur)=>pairs.map(([v,label])=>`<option value="${v}" ${v===cur?'selected':''}>${label}</option>`).join('');
  const counts=[5,10,20,40].filter(n=>n<num).map(n=>[n,n]).concat([[num,'Tout · '+num]]);
  const size=Math.min(limit,num);
  const current=format||mode;
  const types=[...Object.entries(groups).map(([v,[s]])=>[v,s]),...(deferred?[]:modes)];
  if(!deferred)window.WorkspaceUI?.refreshPractice?.();
  const next=$('ng-today');
  const label=$('ng-title')?.textContent;
  host.innerHTML=`<div class="exPick">
    ${!deferred&&next?`<a class="todayExercise" href="${escape(next.getAttribute('href'))}"><span><small>Ma garde du jour</small><strong>${escape(label)}</strong></span><b>${escape($('ng-start')?.textContent||'Continuer')} →</b></a>`:''}
    ${pending?btn('resume','Reprendre ma copie · '+pending.picks.filter(a=>a.length).length+' / '+pending.ids.length,'exGo'):''}
    <div class="examType">${btn('training','Entraînement','','aria-pressed="'+!deferred+'"')}${btn('mock','Examen blanc','','aria-pressed="'+deferred+'"')}</div>
    <label>Contenu<select id="exKind">${opts(types,current)}</select></label>
    ${format==='ward'?'<a class="exGo launchFormat" href="neurogarde/index.html">Choisir mon patient →</a>':
     format==='flash'?btn('flash','Choisir mon chapitre →','exGo'):
     format==='signs'?`<label>Situation<select id="exScene">${opts([['','Les 12 scènes · avec reprise'],...Object.entries(scenes)],scene)}</select></label>
     <a class="exGo launchFormat" href="neurogarde/index.html${scene?'#signes:'+scene:'?mode=signes'}">${scene?'Observer le patient':'Ouvrir la série'} →</a>`:`
    <p>${groups[mode][1]} · ${num} questions disponibles</p>
    <details class="readDetail"><summary>${mode==='dossier'?'Un dossier':size+' questions'} · ${duration}</summary>
    <div class="exSettings">${mode==='dossier'?'':`<label>Questions<select id="exCount">${opts(counts,size)}</select></label>`}
    ${deferred?`<label>Temps total<select id="exMinutes">${opts([[0,'Libre'],[10,'10 min'],[20,'20 min'],[30,'30 min'],[60,'1 h'],[120,'2 h']],minutes)}</select></label>`:`<label>Chronomètre<select id="exSeconds">${opts([[0,'Libre'],[30,'30 s'],[60,'60 s'],[120,'2 min']],time)}</select></label>`}</div></details>
    ${btn('go',deferred?'Commencer l’examen →':mode==='dossier'?'Commencer le dossier →':'Commencer la série →','exGo',num&&!(deferred&&pending)?'':'disabled')}
    <small>${deferred?(pending?'Reprends la copie en cours avant de lancer un nouvel examen.':'Simulation pédagogique · Correction à la fin.'+(minutes?' Le temps continue si tu quittes.':'')):'Correction après chaque réponse.'} Un point par réponse exacte.</small>`}</div>`;
  host.onchange=e=>{
   const id=e.target.id,v=e.target.value;
   if(id==='exKind'){format=modes.some(([k])=>k===v)?v:'';if(!format)mode=v}
   if(id==='exScene')scene=Object.hasOwn(scenes,v)?v:'';
   if(id==='exCount')limit=+v;
   if(id==='exSeconds')time=+v;
   if(id==='exMinutes')minutes=+v;
   setup();
   if(!format&&id!=='exKind')host.querySelector('.readDetail').open=true;
   $(id)?.focus({preventScroll:true});
  };
 }
 function handle(ev){
  const b=ev.target.closest('[data-ex]');if(!b||b.disabled)return;
  const [cmd,v]=b.dataset.ex.split(':');
  if(examClock()===0)return finishExam(true);
  if(cmd==='flash')return sw('flash');
  if(cmd==='training'||cmd==='mock'){format='';deferred=cmd==='mock';setup();return}
  if(cmd==='resume'){
   const d=loadDraft();
   if(d)return openExam(d.ids.map(id=>bank.find(q=>q.id===id)),d);
   return setup();
  }
  if(cmd==='go')return startQuiz(mode,limit,time,deferred);
  if(exam&&cmd==='jump'&&deck[+v]){i=+v;keepExam();return draw()}
  if(exam&&cmd==='review')return checkExam();
  if(exam&&cmd==='finish')return finishExam();
  if(cmd==='pick'&&!marked){
   const j=+v,single=deck[i].right.length===1&&(deck[i].category==='cas'||deck[i].selection==='QRU');
   picked=picked.includes(j)?picked.filter(n=>n!==j):single?[j]:[...picked,j];
   $('quizContent').querySelectorAll('[data-ex^="pick:"]').forEach(el=>el.setAttribute('aria-pressed',String(picked.includes(+el.dataset.ex.split(':')[1]))));
   if(exam){exam.picks[i]=picked;keepExam()}
   else $('exValidate').disabled=!picked.length;
  }
  if(cmd==='validate'&&picked.length)grade(false);
  if(cmd==='next'&&marked){i++;if(i===deck.length)results();else draw()}
  if(cmd==='back'){setup();topView()}
  if(cmd==='errors')sw('erreurs');
  if(cmd==='due')ErrorJournal.startDeferredQuiz();
  if(cmd==='again')run(done.filter(a=>!a.ok).map(a=>a.q));
  if(cmd==='replay')run(deck.slice());
 }
 function startQuiz(type='mixed',count=10,seconds=0,mock=false){
  if(!$('quizConfig').onclick)setup();
  format='';mode=groups[type]?type:'cas';time=seconds;limit=count;
  let stack=pool(mode);
  if(mode==='dossier'){
   const v=shuffle(stack)[0]?.caseKey;stack=stack.filter(q=>q.caseKey===v);
  }else stack=shuffle(stack).slice(0,limit);
  if(mock&&stack.length)return openExam(stack);
  run(stack);
 }
 function startCustomQuiz(entries){
  setup();
  const linked=entries.map(e=>{const q=bank.find(x=>x.id===e.qid||(!e.qid&&x.question===e.question));return q&&{...q,err:e.errorJournalId}}).filter(Boolean);
  if(!linked.length){window.toast?.('Aucune question avec corrigé vérifiable pour cette série.');return}
  run(linked);
 }
 function topView(){window.scrollTo({top:0,behavior:'instant'});$('quizContent').scrollTop=0}
 function run(stack){
  if(!stack.length)return;
  title().textContent='Ma série';deck=stack;i=0;done=[];$('quizConfig').style.display='none';draw();
 }
 function draw(){
  clearInterval(timer);marked=false;picked=[];const q=deck[i];
  order=exam?exam.order[i]:optionOrder(q);
  if(exam)picked=exam.picks[i];
  const single=q.right.length===1&&(q.category==='cas'||q.selection==='QRU');
  $('quizContent').innerHTML=`<div class="exTop"><b>${i+1} / ${deck.length}</b><progress value="${i+1}" max="${deck.length}"></progress><span id="exClock"></span>${btn('back',exam?'Sortir':'Quitter')}</div>
  <article class="exCard"><div class="exOrigin">${escape(q.source)}</div>
  ${q.context?`<div class="exCase">${rich(q.context)}</div>`:''}<h2>${rich(q.question)}</h2>
  <p class="exLabel">${single?'Une réponse':'Une ou plusieurs réponses'}</p><div class="exList">${order.map((n,j)=>btn('pick:'+n,'<i>'+(order.length>7?j+1:String.fromCharCode(65+j))+'</i><span>'+escape(q.options[n])+'</span>','','aria-pressed="'+picked.includes(n)+'"')).join('')}</div>
  <div id="exFeedback">${exam?`<div class="examMoves">${i?btn('jump:'+(i-1),'‹ Précédente','exGo alt'):''}${i+1<deck.length?btn('jump:'+(i+1),'Suivante →','exGo'):btn('review','Relire ma copie','exGo')}</div>
    ${i+1<deck.length?btn('review','Relire ou terminer','examReview'):''}<small>${storageWarning?'Sauvegarde indisponible. Garde cette page ouverte.':'Copie enregistrée ici.'+(exam.end?' Le temps continue si tu sors.':'')}</small>`:btn('validate','Valider ma réponse','exGo','id="exValidate" disabled')}</div></article>`;
  topView();
  if(exam){
   if(exam.end){timer=setInterval(tickExam,250);tickExam()}
   return;
  }
  if(time>0){
   const deadline=Date.now()+time*1000;
   const tick=()=>{let left=Math.max(0,Math.ceil((deadline-Date.now())/1000));$('exClock').textContent=left+' s';if(!left)grade(true)};
   timer=setInterval(tick,250);tick();
  }
 }
 function grade(expired){
  if(marked)return;marked=true;clearInterval(timer);
  const q=deck[i],ok=!expired&&match(q.right,picked),text=ids=>ids.map(n=>q.options[n]).join(' • ');
  done.push({q,ok,answer:picked});
  const xp=register(q,picked,ok);
  $('quizContent').querySelectorAll('[data-ex^="pick:"]').forEach(b=>{
   const n=+b.dataset.ex.split(':')[1],yes=q.right.includes(n),me=picked.includes(n);
   b.disabled=true;b.classList.add(yes?'isRight':me?'isFalse':'idle');
   b.insertAdjacentHTML('beforeend',yes||me?'<small>'+(yes?(me?'✓ Choisi':'✓ Attendu'):'✕ Choisi')+'</small>':'');
  });
  const letters=order.map((n,j)=>q.right.includes(n)?order.length>7?j+1:String.fromCharCode(65+j):null).filter(Boolean);
  const why=q.why||'Le corrigé de cette édition fournit uniquement la sélection attendue.';
  $('exFeedback').innerHTML=`<section class="exVerdict ${ok?'good':''}" role="status" tabindex="-1"><b>${expired?'Temps écoulé':ok?'Bonne réponse':'À revoir'} · ${letters.join(' + ')}${xp?' · +'+xp+' XP':''}</b><p>${rich(text(q.right))}</p><div>${rich(why)}</div>${q.ref?`<a href="${q.ref[1]}" target="_blank" rel="noopener">${q.ref[0]} ↗</a>`:''}</section>${btn('next',i===deck.length-1?'Voir le bilan':'Question suivante →','exGo')}`;
  const f=$('exFeedback');f.querySelector('section').focus({preventScroll:true});f.scrollIntoView({block:f.offsetHeight>innerHeight-155?'start':'nearest'});
 }
 function results(kind='Série terminée',missing=0){
  const score=done.filter(a=>a.ok).length;
  logScore(score,deck.length,kind);
  $('quizContent').innerHTML=`<article class="exCard"><p class="exOrigin">${kind}</p><h2>${score} / ${deck.length} · ${Math.round(score*100/deck.length)} %</h2>
  ${missing?`<p>Sans réponse · ${missing}</p>`:''}<progress max="${deck.length}" value="${score}"></progress>
  ${score<deck.length?btn('again','Reprendre mes erreurs','exGo'):btn('replay','Rejouer','exGo')}${btn('back','Nouvelle série','exGo alt')}
  ${done.map(({q,ok,answer})=>`<details><summary>${ok?'✓':'×'} ${escape(q.question)}</summary><p>${rich(q.context)}</p>${ok?'':`<p>Ton choix · ${rich(answer.map(n=>q.options[n]).join(' • ')||'Sans réponse')}</p>`}<b>Attendu · ${rich(q.right.map(n=>q.options[n]).join(' • '))}</b><p>${rich(q.why)}</p>${q.game?`<a href="neurogarde/index.html#play:${q.game}">Jouer ce thème en 3D →</a>`:''}</details>`).join('')}</article>`;
  topView();
 }
 function destroy(){clearInterval(timer);timer=null;exam=null}
 return {setup,startQuiz,startCustomQuiz,destroy,match};
})();
