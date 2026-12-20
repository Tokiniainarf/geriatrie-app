import {I} from './icons.js';
import {book} from './data.js';
import {cases} from './cases.js';
import {actions} from './targets.js';
import {lessons,reading,groups} from './lessons.js';
import {model,mountSynapse} from './synapse.js';
const $=q=>document.querySelector(q);
const num=n=>String(n).padStart(2,'0');
const fmt=n=>String(n).replace('.',',');
const labFor=l=>l.id==='syn'||!!l.med;
const lexicon=[
 ['DCI','Dénomination commune internationale. Elle nomme la substance active.'],
 ['RCP','Résumé des caractéristiques du produit. Le document de référence d’une présentation.'],
 ['Indication','Situation dans laquelle l’utilisation du médicament est prévue. Une contre-indication interdit son utilisation dans le contexte précisé.'],
 ['Titration','Ajustement progressif de la dose, par paliers, en fonction de la réponse et de la tolérance.'],
 ['Sédation','Diminution de la vigilance. Elle peut gêner les déplacements ou masquer une aggravation.'],
 ['D2, D4, H1, α2','Des récepteurs de la dopamine (D2 et D4), de l’histamine (H1) ou de la noradrénaline (α2).'],
 ['SERT et 5-HT','SERT récupère la sérotonine (5-HT). Un ISRS réduit cette recapture.'],
 ['GABA-A et Cl⁻','Le récepteur GABA-A contient un canal pour les ions chlorure (Cl⁻). Le GABA est généralement inhibiteur dans le cerveau adulte.'],
 ['Épisode dépressif','Période où l’humeur ou l’intérêt se dégradent durablement, avec d’autres symptômes et un retentissement sur la vie quotidienne.'],
 ['Trouble bipolaire','Trouble de l’humeur avec des périodes de manie ou d’hypomanie et souvent de dépression. Une manie peut associer énergie anormalement élevée, irritabilité et moindre besoin de sommeil.'],
 ['Hallucination','Perception sans stimulus extérieur correspondant, par exemple entendre une voix sans interlocuteur présent.'],
 ['Hypotension orthostatique','Chute de la pression artérielle lors du passage en position debout. Elle peut donner des vertiges ou entraîner une chute.'],
 ['ECG et QTc','L’électrocardiogramme enregistre l’activité électrique du cœur. Le QTc est un intervalle corrigé pour la fréquence cardiaque. S’il est trop long, il signale un risque de trouble du rythme.'],
 ['Natrémie et lithiémie','Concentrations sanguines de sodium et de lithium, respectivement. mmol/L signifie millimoles par litre.'],
 ['PNN','Polynucléaires neutrophiles, des globules blancs qui contribuent aux défenses contre les infections.'],
 ['AINS, IEC, ARA2','Anti-inflammatoires non stéroïdiens, inhibiteurs de l’enzyme de conversion, antagonistes des récepteurs de l’angiotensine II. Des interactions sont possibles avec le lithium.'],
 ['Ataxie','Trouble de la coordination. La marche peut devenir instable.'],
 ['Iatrogénie','Problème de santé provoqué par un traitement ou un soin.']
];
export function createAcademy({db,button:B,show,save,ding,shuffle,go}){
 db.study??={};db.labs??={};
 const discarded=new Set();
 let active,idx,answerList,correct=false,tries=0,scene=null,phase=0,applied=false,won=false,from='map',quizOrder,completedNow=false;
 const line=(a,t,ic='play',c='primary')=>B(a,I(ic,20)+t,c);
 const pathBtn=()=>line('school','Parcours','list','smallLink');
 const glossary=()=>`<details class="lex"><summary>Petit dictionnaire médical</summary><dl>${lexicon.map(([k,v])=>`<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl></details>`;
 const ref=(u,t)=>`<a href="${u}" rel="noreferrer noopener" target="_blank">${t} ↗</a>`;
 const sources=l=>{
  let links=l.med?[ref(l.med.url,'RCP · '+l.med.brand)]:[ref(reading[l.ref][1],reading[l.ref][0])];
  if(l.med)links.push(ref(reading[1][1],'Neurotransmission'));
  if(l.id==='familles')links.push(ref('https://www.ameli.fr/assure/sante/themes/trouble-bipolaire/comprendre-troubles-bipolaires','Trouble bipolaire'),ref('https://www.ameli.fr/assure/sante/themes/sante-mentale-de-l-adulte/depression-et-troubles-de-l-humeur-de-l-adulte','Dépression'));
  if(l.id==='veille')links.push(ref(book.hal.url,'RCP · Haldol'),ref(book.lit.url,'RCP · Téralithe'),ref(book.lor.url,'RCP · Temesta'));
  if(l.id==='circuits'||l.id==='cible'||l.id==='familles')links.push(...['hal','lor','mir','esc','lam'].map(id=>ref(book[id].url,book[id].brand)));
  if(l.id==='calcul'||l.id==='boite')links.push(ref(book.ris.url,'RCP · Risperdal'),ref(book.hal.url,'RCP · Haldol'));
  if(l.id==='lit')links.push(ref('https://pubmed.ncbi.nlm.nih.gov/24167688/','Voies du lithium'));
  if(l.id==='cible'||l.med&&actions[l.id][0]==='gaba')links.push(ref('https://pharmacomedicale.org/medicaments/par-specialites/item/hypnotiques-benzodiazepines-et-apparentes','GABA-A'));
  return `<details class="lex"><summary>Sources de la leçon</summary><div class="readings">${links.join(' ')}</div></details>`
 };
 const pauseIcon=()=>'<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><rect x="5" y="4" width="5" height="16" rx="1"/><rect x="14" y="4" width="5" height="16" rx="1"/></svg>';
 const clean=()=>{scene?.dispose();scene=null};
 const key=(l,j)=>l.id+'-'+j;
 const nDone=l=>l.pages.filter((p,j)=>db.study[key(l,j)]).length;
 const passed=l=>nDone(l)===l.pages.length&&(!labFor(l)||db.labs[l.id]);
 const score=()=>lessons.filter(passed).length;
 const nextLesson=()=>lessons.find(l=>!passed(l))||lessons[0];
 const nextPage=l=>Math.max(0,l.pages.findIndex((p,j)=>!db.study[key(l,j)]));
 const get=id=>lessons.find(l=>l.id===id)||lessons[0];
 const progress=(n,total)=>`<div class="learnMeter" role="progressbar" aria-label="Progression" aria-valuenow="${n}" aria-valuemin="0" aria-valuemax="${total}"><i style="width:${100*n/total}%"></i></div>`;
 function pathway(j=0){
  const current=get(db.cursor?.id),done=score(),completed=lessons.filter(l=>db.labs[l.id]).length,rec=passed(current)?nextLesson():current;
  let grid=groups.map((label,k)=>{
   const rows=lessons.filter(l=>(l.med?l.med.f+1:0)===k&&(!j||labFor(l)));
   return `<section class="learnGroup"><h3>${label}</h3>${rows.map(l=>{
    let all=j?db.labs[l.id]:passed(l),part=nDone(l),count=l.pages.length;
    return B((j?'lab:':'lesson:')+l.id,`<i class="learnNo">${all?I('check',22):j?I('target',22):num(lessons.indexOf(l)+1)}</i><span><b>${l.title}</b><small>${j?(l.med?l.med.brand+' · '+actions[l.id][1]:'Première mission') :l.sub}</small></span><em>${all?'Validé':j?'Jouer':part===count?'Labo 3D':part?part+'/'+count:I('play',16)}</em>`,'learnTile'+(all?' done':''))
   }).join('')}</section>`
  }).join('');
  show('Mon parcours',`${B('courseList','← Cas pratiques','prCourse')}<div class="learnSwitch">${B('school','20 leçons',!j?'on':'')}${B('lablist','13 missions 3D',j?'on':'')}</div>
  <div class="learnIntro"><span class="learnKicker">${j?'Explorer la synapse':'Du neurone au patient'}</span><h2>${j?completed+' / 13 missions':done+' / 20 leçons'}</h2>${progress(j?completed:done,j?13:20)}
  <p>${j?'Fais circuler les messagers et place la molécule sur sa cible. Chaque mission est rejouable.':'Commence par les 8 bases. Pour chaque médicament, associe sa cible à un effet, une dose et un risque chez la personne âgée.'}</p>
  ${line(j?'lab:syn':'begin',j?'Explorer la synapse':done===20?'Revoir les bases':(db.cursor?'Continuer':'Je débute')+' · '+(rec.id==='syn'?'La synapse':rec.title),'play','learnGo')}</div>
  <div class="learnGrid">${grid}</div>${glossary()}<p class="caption">Cours et exercices originaux de préparation aux EVC. La validation d’une leçon avec laboratoire demande aussi de réussir sa mission 3D. Données enregistrées dans ce navigateur.</p>`,'academy','school')
 }
 function begin(){
  let l=get(db.cursor?.id);
  if(passed(l))l=nextLesson();
  if(labFor(l)&&!db.labs[l.id]&&nDone(l)===l.pages.length)return lab(l.id,'end');
  lesson(l.id)
 }
 function lesson(id,start){
  active=get(id);
  if(start==null&&nDone(active)===active.pages.length&&labFor(active)&&!db.labs[id])return lab(id,'end');
  idx=start??nextPage(active);correct=false;tries=0;
  db.cursor={id:active.id,idx};save();
  const l=active,step=l.pages[idx],n=lessons.indexOf(l)+1;
  answerList=step[5]?shuffle([...step[5]]):null;
  const title=l.med?l.title+' · '+l.med.brand:'Leçon '+num(n);
  let visual=step[2].split('|').map(txt=>`<b>${txt}</b>`).join('<i>→</i>');
  let visualLink=labFor(l)&&(l.med?idx===1:idx===0)?line('practise',l.med?'Tester dans la synapse 3D':'Explorer la synapse en 3D','target','demoLaunch'):'';
  let q=answerList?`<div class="learnChoices">${answerList.map((t,i)=>B('guess:'+i,`<i>${'ABC'[i]}</i> ${t}`,'learnAnswer')).join('')}</div>`:`<form id="learnCalc"><label class="amount"><input type="text" inputmode="decimal" id="learnNum" maxlength="7" placeholder="0,00" aria-label="Réponse en ${step[7][2]}"><b>${step[7][2]}</b></label><button class="secondary" type="submit">Vérifier</button></form>`;
  show(title,`<div class="learnTop">${pathBtn()}<b>Étape ${idx+1} sur ${l.pages.length}</b></div>
  <div class="lessonSteps">${l.pages.map((p,j)=>B('page:'+j,String(j+1),(idx===j?'current ': '')+(db.study[key(l,j)]?'checked':''),'aria-label="Étape '+(j+1)+' · '+p[0]+'"')).join('')}</div>
  <div class="readStep"><span class="learnKicker">${l.title}</span><h2>${step[0]}</h2><p>${step[1]}</p><div class="learnFlow ${step[2].split('|').some(t=>t.split(' ').some(word=>word.length>10))?'vertical':''}">${visual}</div>${visualLink}${l.med?`<p>${step[3]}</p>`:`<details class="lex"><summary>Pour comprendre</summary><p>${step[3]}</p></details>`}</div>
  <div class="learnTest"><div class="learnKicker">À toi de jouer</div><h3>${step[4].replace(/ \?$/,' ?')}</h3>${q}<div class="learnResult" role="status"></div></div>
  ${glossary()}${sources(l)}
  <div class="learnTop">${idx?line('page:'+(idx-1),'Étape précédente','book','smallLink'):pathBtn()}${line('sim','Retour en chambre','bed','smallLink')}</div>`,'academy singleLesson','lesson');
  let form=$('#learnCalc');if(form)form.onsubmit=e=>{e.preventDefault();guess(-1)}
 }
 function errorRecord(k,isLab){
  db.mistakes[k]={lesson:active.id,page:idx,lab:isLab,label:active.title,what:isLab?'Mission 3D':'Leçon · '+active.pages[idx][0],due:Date.now()+7*864e5};save()
 }
 function guess(n){
  if(correct||answerList&&document.querySelectorAll('.learnAnswer')[n]?.disabled)return;
  const l=active,p=l.pages[idx],result=$('.learnResult'),k=key(l,idx),answer=answerList?p[5][0]:p[7][1];
  let value=answerList?answerList[n]:$('#learnNum').value.trim().replace(',','.');
  if(!answerList){
   if(!/^(?:\d+(?:\.\d+)?|\.\d+)$/.test(value)){result.textContent='Entre une quantité, par exemple 0,25.';return}
   value=Number(value)
  }
  correct=value===answer;tries++;
  if(answerList){
   let buttons=[...document.querySelectorAll('.learnAnswer')];
   buttons[n].classList.add(correct?'valid':'wrong');buttons[n].disabled=true;
   if(correct)buttons.forEach(b=>b.disabled=true);
  }else if(correct){$('#learnNum').disabled=true;$('#learnCalc button').disabled=true}
  if(!correct){
   ding('warn');errorRecord('study-'+k,false);
   result.innerHTML='<div class="learnBad"><b>Réponse incorrecte.</b> '+(answerList?'Essaie une autre proposition.':'Reprends le calcul et vérifie l’unité.')+'</div>'
  }else{
   const fresh=!db.study[k];
   if(fresh){if(tries===1)db.xp+=5;db.study[k]=1}
   if(db.mistakes['study-'+k]?.due<=Date.now()&&tries===1)delete db.mistakes['study-'+k];
   save();ding('ok');
   result.innerHTML=`<div class="learnGood"><b>Réponse validée ${fresh&&tries===1?'+5 XP':tries>1?'après reprise':''}</b> ${p[6]}</div>${line('pageNext',idx<l.pages.length-1?'Étape suivante':labFor(l)&&!db.labs[l.id]?'Mission 3D':'Voir mon bilan')}`
  }
  result.scrollIntoView({block:'nearest'});
 }
 function next(){
  if(!correct)return;
  if(idx<active.pages.length-1)return lesson(active.id,idx+1);
  if(nDone(active)<active.pages.length)return lesson(active.id);
  if(labFor(active)&&!db.labs[active.id])return lab(active.id,'end');
  recap()
 }
 function recap(){
  const l=active,n=lessons.indexOf(l),next=lessons[n+1],m=l.med;
  show('Leçon validée',`<div class="learnMedal">${I('cup',40)}</div><h2 class="center">${l.title}</h2><p class="center">${score()} sur 20 leçons terminées</p>${progress(score(),20)}
  <div class="learnGood">${m?actions[l.id][6]:l.pages.map(p=>p[6]).join(' ')}</div>
  ${m?patientLinks(l.id):''}${next?line('lesson:'+next.id,'Suite · '+next.title):line('train','Défis EVC','brain')}
  ${line('page:0','Revoir cette leçon','book','secondary')}<div class="learnTop">${pathBtn()}${line('sim','Retour en chambre','bed','smallLink')}</div>`,'academy singleLesson','recap')
 }
 function patientLinks(id){return cases.filter(c=>c.id===id).map(c=>line('goto:'+c.i,'Chambre '+(101+c.i)+' · '+c.title,'bed','secondary')).join('')}
 function lab(id,origin='map'){
  discarded.clear();active=get(id);from=origin;phase=0;applied=false;won=false;tries=0;completedNow=false;
  const m=model(id),med=active.med;
  const pinButtons=m.sites.map((v,j)=>B('site:'+j,v,'synPin','aria-label="'+v+'"')).join('');
  const ctl=(cmd,icon,title)=>B('view:'+cmd,I(icon,19),'','aria-label="'+title+'" title="'+title+'"');
  show(med?med.dci+' · Labo 3D':'Ma première synapse',`<div class="labShell">
  <div class="labLeft"><div class="synViewport"><canvas aria-label="Synapse 3D. Glisse pour tourner la vue ou utilise les boutons nommés."></canvas>
  <span class="tripLabel" role="status" hidden></span>${pinButtons}${B('drugtip',I('pill',17)+(med?med.brand:''),'synDrug','hidden')}
  </div>
  <div class="synControls"><span><i></i> ${m.signal}</span>${ctl('far','out','Dézoomer')}${ctl('reset','cam','Recentrer la vue')}${ctl('near','in','Zoomer')}${B('view:pause',pauseIcon(),'','aria-label="Pause ou reprise" title="Pause ou reprise"')}</div></div>
  <section class="labRight"><div class="labTask"></div></section></div>`,'academy labMode','lab');
  scene=mountSynapse($('.synViewport'),id,site,labMotion);
  quizOrder=shuffle(m.q.slice(1));updateLab()
 }
 function updateLab(){
  const l=active,m=model(l.id),intro=l.id==='syn',molecule=l.med;
  const note=m.notes[phase],after=phase===3;
  const controls=after?`<div class="learnSwitch">${B('compare:0',intro?'Sans recapture':'Sans traitement',!applied?'on':'')}${B('compare:1',intro?'Avec recapture':'Avec traitement',applied?'on':'')}</div>`:'';
  $('.synDrug').hidden=phase!==2||intro;
  document.querySelectorAll('.synPin').forEach((b,j)=>{b.classList.toggle('shine',after&&m.target===j&&applied);b.disabled=after});
  const prompt=phase===2&&!intro?`<p class="dragguide">Glisse le jeton rose ${molecule.brand} sur sa cible ou touche son nom dans la scène.</p>`:'';
  let last=after&&!won?`<h3>${m.q[0].replace(/ \?$/,' ?')}</h3><div class="learnChoices">${quizOrder.map((v,j)=>B('predict:'+j,v,discarded.has(j)?'learnAnswer wrong':'learnAnswer',discarded.has(j)?'disabled':'')).join('')}</div>`:'';
  const challenge=[
   'À quel endroit le neurone émetteur stocke-t-il le messager avant sa libération ?',
   'Où le messager se fixe-t-il pour transmettre le signal à la cellule suivante ?',
   intro?'Quel transporteur récupère le messager libéré ?':'Repère la cible illustrée pour cette molécule.',
   'Compare les deux états. Observe le déplacement des billes, puis choisis une proposition.'
  ];
  if(won)last=`<div class="learnGood"><strong>Mission réussie ${completedNow&&!tries?'+15 XP':tries?'avec aide ou reprise':''}</strong><br>${intro?'Libérer, reconnaître, récupérer. Tu connais maintenant le trajet de la sérotonine.':actions[l.id][5]}</div>${line('labback',from==='lesson'?'Reprendre la leçon':from==='end'?'Valider la leçon':from==='card'?'Revoir la fiche':from==='ward'?'Voir le patient':from.startsWith('practical:')?'Retour au cours pratique':'Voir les missions','check')}${molecule&&from!=='ward'?patientLinks(l.id):''}${line('lesson:'+l.id,'Ouvrir le cours','book','secondary')}`;
  $('.labTask').innerHTML=`<div class="learnTop"><span class="learnKicker">${won?'Défi terminé':'Mission · '+(phase+1)+' / 4'}</span>${B('lablist','Missions','smallLink')}</div>
   ${progress(won?4:phase,4)}<h2>${after?(won&&applied?m.result:note[0]):note[0]}</h2>
   ${controls}${after?B('view:travel',I('cam',19)+'Suivre une bille','flightBtn'):''}<p>${won?(!applied?(intro?'Sans recapture, le messager reste dans la fente.':actions[l.id][3]):note[1]):challenge[phase]}</p>${prompt}
   <div class="synHint" role="status"></div>${last}
   ${!after?line('hint','Un indice','help','secondary'):''}
   <div class="learnTop">${line('labback',from==='lesson'||from==='end'?'Cours':from==='ward'?'Patient':from==='card'?'Fiche':from.startsWith('practical:')?'Cours pratique':'Missions','book','smallLink')}${B('repeatlab','Recommencer','smallLink')}</div>
   <div class="caption">Modèle simplifié, hors échelle. Les particules illustrent un sens de variation, sans valeur quantitative. Le cadrage suit le trajet.</div>`;
  $('.labRight').scrollTop=0;$('#modal').scrollTop=0;
  labMotion(scene.set(phase,applied,won))
 }
 function labMotion(paused){
   const b=$('.synControls button:last-child');
   b.innerHTML=paused?I('play',18):pauseIcon();
   b.setAttribute('aria-label',b.title=paused?'Reprendre le mouvement':'Mettre en pause')
 }
 function hint(text=''){
   const m=model(active.id),target=phase===2?m.target:phase;
   if(phase<3){
    if(!tries)tries++;
    document.querySelectorAll('.synPin').forEach((el,j)=>el.classList.toggle('shine',j===target));
    const key='« '+m.sites[target]+' »';
    const next=phase===0?'Touche « Vésicule » en haut pour libérer les billes jaunes.':phase===1?'Les billes doivent être reconnues. Touche '+key+' sur le neurone du bas.':target===1?'Pour simuler le médicament, touche une deuxième fois '+key+' sur le neurone du bas.':'Touche '+key+' sur le neurone du haut. '+m.notes[2][1];
    text=(text?text+' ':'')+next
   }
   const el=$('.synHint');el.textContent=text;el.scrollIntoView({block:'nearest'})
 }
 function site(j){
  if(phase===3)return;
  const m=model(active.id),goal=phase===2?m.target:phase;
  if(j===-1){$('.synHint').textContent='Le jeton est tombé à côté. Reprends-le.';return}
  if(goal!==j){
   document.querySelectorAll('.synPin').forEach(el=>el.classList.remove('shine'));
   ding('warn');tries++;
   $('.synHint').textContent='Ce site ne convient pas à cette étape. Essaie une autre cible.';
   return
  }
  phase++;applied=phase===3;ding('ok');updateLab();
  if(applied){const question=$('.labTask h3');question.tabIndex=-1;question.focus({preventScroll:true})}
 }
 function predict(j){
  if(won||phase!==3||discarded.has(j))return;
  const m=model(active.id),k='lab-'+active.id;
  if(quizOrder[j]!==m.q[1]){
    discarded.add(j);tries++;ding('warn');errorRecord(k,true);
    let b=document.querySelectorAll('.labTask .learnAnswer')[j];b.disabled=true;b.classList.add('wrong');
    return hint('Réponse incorrecte. Compare les deux états et essaie une autre proposition.')
  }
  won=true;completedNow=!db.labs[active.id];if(completedNow&&!tries)db.xp+=15;db.labs[active.id]=1;
  if(!tries&&db.mistakes[k]?.due<=Date.now())delete db.mistakes[k];
  ding('ok');save();applied=true;updateLab()
 }
 function back(){
  if(from==='lesson')return lesson(active.id,idx);
  if(from==='end')return won?recap():lesson(active.id,active.pages.length-1);
  if(from.startsWith('practical:'))return go(from);
  if(from==='ward')return go('sim');
  if(from==='card')return go('card:'+active.id);
  pathway(1)
 }
 function openLab(id,origin){lab(id,origin)}
 function act(cmd,v){
   switch(cmd){
    case 'school':return pathway();
    case 'begin':return begin();
    case 'lesson':return lesson(v);
    case 'page':return lesson(active.id,+v);
    case 'pageNext':return next();
    case 'guess':return guess(+v);
    case 'lablist':return pathway(1);
    case 'practise':return lab(active.id,'lesson');
    case 'lab':return lab(v);
    case 'site':return site(+v);
    case 'predict':return predict(+v);
    case 'drugtip':$('.synHint').textContent='Choisis le site dans la scène, au clavier ou au toucher.';return;
    case 'hint':return hint();
    case 'compare':if(applied!==!!+v){applied=!!+v;updateLab();$('.learnSwitch .on').focus({preventScroll:true})}return;
    case 'repeatlab':return lab(active.id,from);
    case 'labback':return back();
    case 'view':return labMotion(scene.camera(v));
   }
 }
 return {act,clean,openLab,score,review:e=>e.lab?lab(e.lesson):lesson(e.lesson,e.page),back}
}
