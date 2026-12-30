// Accès direct aux jeux de pharmacologie. Pas de garde ouverte ni de cas complété.
import {med,cabinet,labels,fmt} from './armoire.js';
import {book} from './data.js';
import {dosage,leafletUrl} from './paliers.js';
import {memoryQuestion} from './questions-memoire.js';
import {morphine,prescriptionGame} from './titration.js';

const games=[
 ['match','target','Jeu des flèches','Relier les cartes'],
 ['recall','pill','Marques et DCI','6 questions'],
 ['posologie','book','Posologies','55 cartes à retourner'],
 ['memoire','target','Doses de mémoire','Saisir la dose'],
 ['prescription','rx','Prescription','Recomposer une ligne'],
 ['morphine','drop','Morphine','Visualiser la titration'],
 ['doses','rx','Préparer une dose','Mesures en 3D'],
 ['paliers','time','Paliers','Augmenter ou attendre ?']
];
const modes={memoire:'number',pieges:'safety',cibles:'targets',mixte:'mix'};
const parts=['Départ','Paliers','Limites','Suivi'];
const asks=['Quelle dose de départ pour cette indication ?','Quand et comment ajuster la dose ?','Quelle limite ou durée faut-il retenir ?','Que vérifier avant de poursuivre ?'];
const oldKey='neurogarde.v1';
function past(){
 try{
  const x=JSON.parse(localStorage.getItem(oldKey)||'{}');
  return x&&typeof x==='object'&&!Array.isArray(x)?x:null
 }catch{return null}
}
function retries(){
 return Object.values(past()?.mistakes||{}).filter(x=>x&&Object.hasOwn(book,x.id)&&['number','safety','brand','names','targets'].includes(x.k)).sort((a,b)=>a.due-b.due)
}
export function rxMenu({B,glyph}){
 const count=retries().length;
 return `<nav class="rxGames" aria-label="Jeux de pharmacologie">${games.map(([k,ic,name,hint])=>
  B(k,'<i>'+glyph(ic,21)+'</i><span><b>'+name+'</b><small>'+hint+'</small></span>','rxLaunch')).join('')}</nav>
  <div class="rxMore">${[['pieges','Posologies et pièges'],['cibles','Cibles et mécanismes'],['mixte','Défi mixte'],...(count?[['erreurs','Mes erreurs ('+count+')']]:[])].map(([key,t])=>B(key,t)).join('')}</div>`
}
export function workshop(cmd,id,ui){
 const {hub,page,B,glyph}=ui;
 const back=B('topic:psy',glyph('pill',17)+' Jeux','linkish');
 page('Psychotropes','<section class="rxLab"></section>','topic:psy',B('home',glyph('list',19)+' Thèmes','linkish'));
 const root=hub.querySelector('.rxLab');
 if(cmd==='posologie')return flashcards(root,id,ui);
 if(cmd==='morphine')return morphine(root,ui);
 if(cmd==='prescription')return prescriptionGame(root,id,ui);
 challenge(root,cmd,ui,back)
}
function flashcards(root,id,{db,save,B,esc,hub}){
 const progress=db.rxCards??={};
 const current=Object.hasOwn(med,id)?id:Object.hasOwn(med,progress.last)?progress.last:'ris';
 let group='all',part=0,flipped=false,drug=current;
 const list=()=>cabinet.filter(m=>group==='all'||group==='retry'&&progress[m.id]?.includes('r')||group===String(m.f));
 const label=(txt,code)=>`<option value="${code}">${esc(txt)}</option>`;
 root.innerHTML=`<div class="rxHeading"><h1>Posologies</h1><span id="rxLearned"></span></div>
  <div class="rxPick"><select id="rxClass" aria-label="Famille de médicaments"></select><select id="rxSelect" aria-label="Choisir le médicament"></select></div>
  <div id="rxFace"></div>
  <p class="rxNote">Repères de révision par indication. Vérifier la forme, le terrain, les interactions et le RCP. Un plafond n’est jamais une cible.</p>`;
 const by=k=>root.querySelector('#'+k);
 function render(focus){
  const done=cabinet.filter(m=>progress[m.id]==='oooo').length;
  const again=cabinet.filter(m=>progress[m.id]?.includes('r')).length;
  by('rxClass').innerHTML=label('Toutes les familles','all')+label('À revoir · '+again,'retry')+labels.map((t,i)=>label(t,i)).join('');
  by('rxClass').value=group;
  let subset=list();
  by('rxSelect').innerHTML=subset.map(m=>label(m.dci+' · '+m.brand,m.id)).join('');
  by('rxSelect').disabled=!subset.length;
  by('rxLearned').textContent=done+' / '+cabinet.length+' acquises';
  if(!subset.length){
   by('rxFace').innerHTML='<p class="rxResult">Aucune carte à revoir pour le moment.</p><button class="ePrimary" data-all>Toutes les cartes</button>';return;
  }
  if(!subset.some(m=>m.id===drug))drug=subset[0].id;
  by('rxSelect').value=drug;
  const m=med[drug],i=subset.indexOf(m),marks=progress[drug]||'----',row=dosage[drug];
  by('rxFace').innerHTML=`<div class="rxTabs" role="group" aria-label="Repère à retenir">${parts.map((n,k)=>'<button data-part="'+k+'" aria-pressed="'+(k===part)+'">'+(marks[k]==='o'?'✓ ':marks[k]==='r'?'↻ ':'')+n+'</button>').join('')}</div>
    <button class="rxCard" data-flip aria-expanded="${flipped}">
      <span class="rxEyebrow">${esc(m.brand)} · ${esc(m.form)}</span>
      <strong>${esc(m.dci)}</strong><span>${esc(row[0])}</span>
      <span class="rxRule"></span><b>${asks[part]}</b>
      ${flipped?`<span class="rxReveal">${esc(row[part+1])}</span>`:'<span class="rxTurn">Retourner la carte ↻</span>'}
    </button>
    ${flipped?`<div class="rxGrade"><button data-grade="r">À revoir</button><button data-grade="o">Retenu ✓</button></div>`:''}
    <div class="rxPager"><button data-skip="-1" aria-label="Médicament précédent">←</button><span>${i+1} / ${subset.length} médicaments</span><button data-skip="1" aria-label="Médicament suivant">→</button></div>
    <div class="rxMore"><a href="${esc(leafletUrl(m))}" target="_blank" rel="noopener noreferrer">RCP · ${esc(m.brand)}</a>${['ris','esc','ser','zol'].includes(drug)?B('prescription:'+drug,'Prescription'):''}${B('calc:'+drug,'Préparer la dose')}${B('memoire','Doses de mémoire')}</div>`;
  if(focus)root.querySelector(focus)?.focus({preventScroll:true})
 }
 function move(step){
  const arr=list(),i=arr.findIndex(m=>m.id===drug);
  if(arr.length)drug=arr[(i+step+arr.length)%arr.length].id;
 }
 function remember(){
  progress.last=drug;progress.part=part;save()
 }
 if(!Object.hasOwn(med,id)&&Number.isInteger(progress.part)&&parts[progress.part])part=progress.part;
 by('rxClass').onchange=e=>{group=e.target.value;part=0;flipped=false;render();remember()};
 by('rxSelect').onchange=e=>{drug=e.target.value;flipped=false;render();remember()};
 root.onclick=e=>{
  const btn=e.target.closest('button:not([data-cmd])');if(!btn)return;
  const d=btn.dataset;let focus='[data-flip]';
  if('flip' in d)flipped=!flipped;
  else{
   flipped=false;
   if(d.part!=null){part=Number(d.part);focus='[data-part="'+part+'"]'}
   else if(d.grade){
    const marks=[...(progress[drug]||'----')];marks[part]=d.grade;progress[drug]=marks.join('');
    if(group==='retry'&&!marks.includes('r')){part=0}
    else if(part<3)part++;else{part=0;move(1)}
   }else if(d.skip){move(Number(d.skip));focus='[data-skip="'+d.skip+'"]'}
   else if('all' in d){group='all';part=0}
   else return
  }
  render(focus);remember();if(d.grade)hub.scrollTop=0
 };
 render();
}
// L’historique de ces défis reste compatible avec le fichier d’erreurs à J+7.
function challenge(root,cmd,{mixup,esc,B,hub},back){
 const kind=modes[cmd],todo=cmd==='erreurs'?retries():mixup(Object.keys(book)).slice(0,kind==='mix'?10:12).map((id,i)=>({id,k:kind==='mix'?['targets','names','brand','safety','number'][i%5]:kind}));
 let pos=0,points=0,attempt=0,ok=false,storage=true;
 const items=todo.map(({id,k})=>memoryQuestion(k,id,mixup));
 function draw(){
  const q=items[pos];attempt=0;ok=false;hub.scrollTop=0;
  if(!q){
    root.innerHTML=`<div class="rxHeading"><h1>${points} / ${items.length} au premier essai</h1></div>
    <p>Les erreurs restent disponibles pendant sept jours au minimum. Une réussite directe à partir de J+7 les retire du fichier.</p>
    ${B(cmd,'Rejouer','ePrimary')} ${back}`;return
  }
  root.innerHTML=`<div class="rxHeading"><h1>${esc(q.kind)}</h1><span>${pos+1} / ${items.length}</span></div>
  <section class="rxSheet"><strong class="rxQuestion">${esc(q.desc)}</strong>
  ${q.k==='number'?`<form id="rxInput"><label>Réponse en ${esc(q.unit)}<input name="number" aria-label="Réponse en ${esc(q.unit)}" inputmode="decimal" maxlength="8" autocomplete="off" placeholder="0,00" required></label><button>Vérifier</button></form>`:
     `<div class="rxOptions">${q.choices.map((t,i)=>'<button data-answer="'+i+'">'+esc(t)+'</button>').join('')}</div>`}
  <div id="rxCheck" role="status"></div><div id="rxNext"></div></section>
  <p class="rxNote">Retrouve la réponse de mémoire. En cas d’erreur, réessaie sans perdre la série.</p>`;
  const form=root.querySelector('form');
  if(form)form.onsubmit=e=>{
   e.preventDefault();const n=form.elements.number.value.trim().replace(',','.');
   if(!/^(?:\d+(?:\.\d+)?|\.\d+)$/.test(n)){root.querySelector('#rxCheck').textContent='Saisis uniquement un nombre.';return}
   answer(+n);if(!ok)form.elements.number.select()
  }
 }
 function answer(value,btn){
  if(ok||pos>=items.length)return;
  const q=items[pos],first=attempt++===0;
  ok=q.correct===value;
  if(first){
   if(ok)points++;
   try{
    const db=past();if(!db)throw Error('Sauvegarde illisible');
    db.mistakes??={};db.quiz=(db.quiz||0)+1;
    if(ok){
      db.correct=(db.correct||0)+1;db.xp=(db.xp||0)+5;
      if(db.mistakes[q.key]?.due<=Date.now())delete db.mistakes[q.key]
    }else db.mistakes[q.key]={id:q.id,k:q.k,label:book[q.id].dci,what:q.kind,due:Date.now()+7*864e5};
    localStorage.setItem(oldKey,JSON.stringify(db));
   }catch{storage=false}
  }
  const msg=root.querySelector('#rxCheck');
  if(!ok){
   if(btn)btn.disabled=true;
   msg.className='rxResult retry';
   msg.textContent='À revoir. '+(q.k==='number'?'Vérifie le calcul et l’unité.':'Essaie une autre carte.');
   if(q.k==='number')root.querySelector('#rxNext').innerHTML=`<details class="rxReading"><summary>Un indice ?</summary><p>${esc(q.why)}</p><p>Retape la réponse pour la mémoriser. Elle reste à revoir.</p></details>`;
   return
  }
  root.querySelectorAll('button,input').forEach(el=>el.disabled=true);
  msg.className='rxResult';
  msg.innerHTML=`<b>${first?'Exact':'Retrouvé après correction'} · ${q.k==='number'?fmt(value)+' '+esc(q.unit):esc(value)}</b><p>${esc(q.why)}</p>${storage?'':'<p>Progression limitée à cette page.</p>'}`;
  root.querySelector('#rxNext').innerHTML=`<button class="ePrimary" data-next>${pos+1===items.length?'Voir mon résultat':'Question suivante'} →</button><div class="rxMore">${B('posologie:'+q.id,'Voir les repères')}<a href="${esc(leafletUrl(med[q.id]))}" target="_blank" rel="noopener noreferrer">RCP ↗</a></div>`;
  root.querySelector('[data-next]').focus({preventScroll:true});msg.scrollIntoView({block:'nearest'})
 }
 root.onclick=e=>{
  const btn=e.target.closest('button');if(!btn||btn.disabled||pos>=items.length)return;
  if(btn.dataset.answer!=null)answer(items[pos].choices[+btn.dataset.answer],btn);
  if(btn.hasAttribute('data-next')&&ok){pos++;draw()}
 };
 draw()
}
