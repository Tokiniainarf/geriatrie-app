/* Entraînement à correction déterministe. Une proposition reste liée à son indice source. */
const QuizMode=(()=>{
 const $=id=>document.getElementById(id);
 const escape=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const rich=t=>window.Pocket?.gloss(t)||escape(t);
 const shuffle=a=>{const b=a.slice();for(let i=b.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b};
 const match=(keys,indices)=>keys.length===indices.length&&keys.every(x=>indices.includes(x));
 let bank,deck=[],i=0,time=0,timer,marked,order=[],done=[],picked=[],mode='cas',limit=10;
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
 function setup(){
  destroy();bank=Training.bank();const host=$('quizConfig');if(!host)return;
  host.onclick=handle;$('quizContent').onclick=handle;host.hidden=false;host.style.display='block';
  $('quizContent').innerHTML='';title().textContent='Ma série';
  const num=pool(mode).length;
  const opts=(pairs,cur)=>pairs.map(([v,label])=>`<option value="${v}" ${v===cur?'selected':''}>${label}</option>`).join('');
  const counts=[5,10,20,40].filter(n=>n<num).map(n=>[n,n]).concat([[num,'Tout · '+num]]);
  const size=Math.min(limit,num);
  host.innerHTML=`<div class="exPick"><label>Contenu<select id="exKind">${opts(Object.entries(groups).map(([v,[s]])=>[v,s]),mode)}</select></label>
    <p>${groups[mode][1]} · ${num} questions disponibles</p>
    <details class="readDetail"><summary>${mode==='dossier'?'Un dossier':size+' questions'} · ${time?time+' s par question':'temps libre'}</summary>
    <div class="exSettings">${mode==='dossier'?'':`<label>Questions<select id="exCount">${opts(counts,size)}</select></label>`}
    <label>Chronomètre<select id="exSeconds">${opts([[0,'Libre'],[30,'30 s'],[60,'60 s'],[120,'2 min']],time)}</select></label></div></details>
    ${btn('go',mode==='dossier'?'Commencer le dossier →':'Commencer la série →','exGo',num?'':'disabled')}
    <small>Correction après chaque réponse · 1 point par sélection exacte.</small></div>`;
  host.onchange=e=>{
   const id=e.target.id,v=e.target.value;
   if(id==='exKind')mode=v;
   if(id==='exCount')limit=+v;
   if(id==='exSeconds')time=+v;
   setup();
   if(id!=='exKind')host.querySelector('details').open=true;
   $(id)?.focus({preventScroll:true});
  };
 }
 function handle(ev){
  const b=ev.target.closest('[data-ex]');if(!b||b.disabled)return;
  const [cmd,v]=b.dataset.ex.split(':');
  if(cmd==='go')startQuiz(mode,limit,time);
  if(cmd==='pick'&&!marked){
   const j=+v,single=deck[i].right.length===1&&(deck[i].category==='cas'||deck[i].selection==='QRU');
   picked=picked.includes(j)?picked.filter(n=>n!==j):single?[j]:[...picked,j];
   $('quizContent').querySelectorAll('[data-ex^="pick:"]').forEach(el=>el.setAttribute('aria-pressed',String(picked.includes(+el.dataset.ex.split(':')[1]))));
   $('exValidate').disabled=!picked.length;
  }
  if(cmd==='validate'&&picked.length)grade(false);
  if(cmd==='next'&&marked){i++;if(i===deck.length)results();else draw()}
  if(cmd==='back'){setup();topView()}
  if(cmd==='errors')sw('erreurs');
  if(cmd==='due')ErrorJournal.startDeferredQuiz();
  if(cmd==='again')run(done.filter(a=>!a.ok).map(a=>a.q));
  if(cmd==='replay')run(deck.slice());
 }
 function startQuiz(type='mixed',count=10,seconds=0){
  if(!$('quizConfig').onclick)setup();
  mode=groups[type]?type:'cas';time=seconds;limit=count;
  let stack=pool(mode);
  if(mode==='dossier'){
   const v=shuffle(stack)[0]?.context;stack=stack.filter(q=>q.context===v);
  }else stack=shuffle(stack).slice(0,limit);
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
  deck=stack;i=0;done=[];$('quizConfig').style.display='none';draw();
 }
 function draw(){
  clearInterval(timer);marked=false;picked=[];const q=deck[i];
  order=q.options.map((_,j)=>j);if(q.category==='cas')order=shuffle(order);
  const single=q.right.length===1&&(q.category==='cas'||q.selection==='QRU');
  $('quizContent').innerHTML=`<div class="exTop"><b>${i+1} / ${deck.length}</b><progress value="${i+1}" max="${deck.length}"></progress><span id="exClock"></span>${btn('back','Quitter')}</div>
  <article class="exCard"><div class="exOrigin">${escape(q.source)}</div>
  ${q.context?`<div class="exCase">${rich(q.context)}</div>`:''}<h2>${rich(q.question)}</h2>
  <p class="exLabel">${single?'Une réponse':'Une ou plusieurs réponses'}</p><div class="exList">${order.map((n,j)=>btn('pick:'+n,'<i>'+(order.length>7?j+1:String.fromCharCode(65+j))+'</i><span>'+escape(q.options[n])+'</span>','','aria-pressed="false"')).join('')}</div>
  <div id="exFeedback">${btn('validate','Valider ma réponse','exGo','id="exValidate" disabled')}</div></article>`;
  topView();
  if(time>0){
   const deadline=Date.now()+time*1000;
   const tick=()=>{let left=Math.max(0,Math.ceil((deadline-Date.now())/1000));$('exClock').textContent=left+' s';if(!left)grade(true)};
   timer=setInterval(tick,250);tick();
  }
 }
 function grade(expired){
  if(marked)return;marked=true;clearInterval(timer);
  const q=deck[i],ok=!expired&&match(q.right,picked),text=ids=>ids.map(n=>q.options[n]).join(' • ');
  done.push({q,ok});
  const xp=ok?globalThis.RevisionPath?.award('qcm-'+q.id,5):0;
  $('quizContent').querySelectorAll('[data-ex^="pick:"]').forEach(b=>{
   const n=+b.dataset.ex.split(':')[1],yes=q.right.includes(n),me=picked.includes(n);
   b.disabled=true;b.classList.add(yes?'isRight':me?'isFalse':'idle');
   b.insertAdjacentHTML('beforeend',yes||me?'<small>'+(yes?(me?'✓ Choisi':'✓ Attendu'):'✕ Choisi')+'</small>':'');
  });
  const letters=order.map((n,j)=>q.right.includes(n)?order.length>7?j+1:String.fromCharCode(65+j):null).filter(Boolean);
  const why=q.why||'Le corrigé de cette édition fournit uniquement la sélection attendue.';
  $('exFeedback').innerHTML=`<section class="exVerdict ${ok?'good':''}" role="status" tabindex="-1"><b>${expired?'Temps écoulé':ok?'Bonne réponse':'À revoir'} · ${letters.join(' + ')}${xp?' · +'+xp+' XP':''}</b><p>${rich(text(q.right))}</p><div>${rich(why)}</div>${q.ref?`<a href="${q.ref[1]}" target="_blank" rel="noopener">${q.ref[0]} ↗</a>`:''}</section>${btn('next',i===deck.length-1?'Voir le bilan':'Question suivante →','exGo')}`;
  const f=$('exFeedback');f.querySelector('section').focus({preventScroll:true});f.scrollIntoView({block:f.offsetHeight>innerHeight-155?'start':'nearest'});
  if(typeof ErrorJournal!=='undefined'){
   if(q.err)ErrorJournal.markDeferredResult(q.err,ok);
   else if(!ok)ErrorJournal.addEntry({source:'qcm-304',qid:q.id,category:groups[q.category][0],chapter:q.chapter,type:'qcm',question:(q.context?q.context+'\n':'')+q.question,userAnswer:text(picked)||'Sans réponse',correctAnswer:text(q.right),reasonNote:q.why});
  }
 }
 function results(){
  const score=done.filter(a=>a.ok).length;
  $('quizContent').innerHTML=`<article class="exCard"><p class="exOrigin">Série terminée</p><h2>${score} bonnes réponses sur ${deck.length}</h2><progress max="${deck.length}" value="${score}"></progress>
  ${score<deck.length?btn('again','Reprendre mes erreurs','exGo'):btn('replay','Rejouer','exGo')}${btn('back','Nouvelle série','exGo alt')}
  ${done.map(({q,ok})=>`<details><summary>${ok?'✓':'×'} ${escape(q.question)}</summary><p>${rich(q.context)}</p><b>${rich(q.right.map(n=>q.options[n]).join(' • '))}</b><p>${rich(q.why)}</p>${q.game?`<a href="neurogarde/index.html#play:${q.game}">Jouer ce thème en 3D →</a>`:''}</details>`).join('')}</article>`;
  topView();
 }
 function destroy(){clearInterval(timer);timer=null}
 return {setup,startQuiz,startCustomQuiz,destroy,match};
})();
