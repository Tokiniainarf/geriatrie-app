import {med as cabinet30} from './armoire.js';
import {createPractice,hints,practical,nextIndex,tracks} from './practical.js';
import {createAcademy} from './academy.js';
import {speech} from './encounter.js';
import {wardAnswers} from './ward-answers.js';
import {wardShot} from './ward-actions.js';
import {examPlayer} from './exam-film.js';
import {visibleTime} from './screen-time.js';
import {alignPack} from './shelf-target.js';
import {start,bedside,markers,setState,cameraAction} from './ward.js';
import {book,drills,families,sources} from './data.js';
import {cases,chapters,interim} from './cases.js';
import {actions,diagram} from './targets.js';
import {I} from './icons.js';
const $=s=>document.querySelector(s), panel=$('#panel'),modal=$('#modal'),all=Object.values(book);
const fmt=x=>String(x).replace('.',','),pad=n=>String(n).padStart(2,'0'),french=t=>new Date(t).toLocaleDateString('fr-FR',{day:'numeric',month:'short'}),week=7*864e5;
function shuffle(list){let a=[...list];for(let n=a.length-1;n>0;n--){let j=Math.floor(Math.random()*(n+1));[a[n],a[j]]=[a[j],a[n]]}return a}
const button=(act,html,cls='',attrs='')=>`<button type="button" class="${cls}" data-a="${act}" ${attrs}>${html}</button>`;
const icon=(act,key,label,cls='')=>button(act,I(key,21),'ico '+cls,`aria-label="${label}" title="${label}"`);
const link=(url,txt)=>`<a href="${url}" rel="noreferrer noopener" target="_blank">${txt}</a>`;
const primary=(a,txt,key='check')=>button(a,I(key,21)+txt,'primary');
const note=(title,desc,cls='')=>`<div class="note ${cls}"><strong>${title}</strong>${desc?'<div>'+desc+'</div>':''}</div>`;

let db={xp:0,stars:{},mistakes:{},last:0,quiet:true,quiz:0,correct:0},storageOk=true;
try{Object.assign(db,JSON.parse(localStorage.getItem('neurogarde.v1')||'{}'))}catch{storageOk=false}
function save(){try{localStorage.setItem('neurogarde.v1',JSON.stringify(db))}catch{storageOk=false}}
// Shared origin between the study dashboard, the game and the integrated version.
window.addEventListener('storage',e=>{
 if(e.key!=='neurogarde.v1'||!e.newValue)return;
 try{
  const fresh=JSON.parse(e.newValue);
  if(!fresh?.study||!fresh?.labs)return;
  const last=db.last;
  Object.assign(db,fresh,{last});
  header();
 }catch{}
});
let audio;
function ding(kind='click'){
 if(db.quiet)return;
 try{audio??=new AudioContext();if(audio.state==='suspended')audio.resume();let a=audio.currentTime;
 (kind==='ok'?[550,740,880]:kind==='warn'?[310,244]:[566]).forEach((hz,i)=>{let o=audio.createOscillator(),v=audio.createGain(),t=a+.089*i;o.type='sine';o.frequency.value=hz;o.connect(v);v.connect(audio.destination);v.gain.setValueAtTime(.052,t);v.gain.exponentialRampToValueAtTime(.0001,t+.17);o.start(t);o.stop(t+.18)})
 }catch{}
}
let tid;function toast(s){let t=$('#toast');t.textContent=s;t.className='toast show';clearTimeout(tid);tid=setTimeout(()=>t.className='toast',2800)}
let historyFrames=[],frameN=0;
const rejected=new Set();
const rejectedAt=(kind,n)=>rejected.has(kind+':'+n);
const blocked=(kind,n)=>rejectedAt(kind,n)?' disabled':'';
let C,step,seen,openSpot,errors,order,choice,followOrder,outcome,errMsg,retry,issue,stars,rxChoice,topic,under='sim',currentPage='',cardId,cardOrigin='shelf',quiz,filter=-1,query='',activeQuiz=null;
const spots={chat:['Interroger','Parole du patient','Entretien'],obs:['Examiner','Examen et bilan','Examen'],rx:['Traitements','Traitements en cours','Ordonnance']};
const names={agit:'Agitation',panic:'Anxiété',sad:'Humeur basse',sick:'Alerte clinique',tremor:'Tremblements',calm:'Calme',well:'Apaisement',rash:'Éruption',sleep:'Sommeil',dizzy:'Somnolence'};
const practice=createPractice({db,button,show,save});
const academy=createAcademy({db,button,show,save,ding,shuffle,toast,go:handle});
const questions=[
 'Que ressentez-vous quand on s’approche de vous ?',
 'Où avez-vous mal ?',
 'Prenez-vous encore plaisir à voir vos proches ?',
 'Qu’est-ce qui vous inquiète pour cette nuit ?',
 'Comment vous sentez-vous le matin ?',
 'Qu’avez-vous ressenti et pris ces derniers jours ?',
 'Comment vont votre appétit et votre énergie ?',
 'Que se passe-t-il le soir ?',
 'Depuis quand vous sentez-vous ainsi ?',
 'Qu’attendez-vous du traitement ?',
 'Qu’aimeriez-vous pour cette nuit ?',
 'Comment se passe la journée ?',
 'Votre père était-il déjà aussi raide ?',
 'Qu’est-ce qui pourrait vous rassurer ?'
];
function header(){
 $('#head').innerHTML=`<a class="brand" href="../index.html" aria-label="Retour à Gériatrie"><div class="logo"><svg width="23" height="23" stroke="currentColor" viewBox="0 0 24 24" fill="none" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5l-7 7 7 7m-7-7h16"/></svg></div><div>Neuro<span>Garde</span><small>Retour à Gériatrie</small></div></a><nav>${[['courseList','book','Cours'],['sim','scope','Garde'],['shelf','pill','Fiches'],['train','brain','Défis']].map(([a,k,t])=>button(a,I(k,21)+t,under===a?'active':'')).join('')}</nav><div class="toolbar">${button('progress',I('star',20)+'<b>'+db.xp+' XP</b>','xp','aria-label="Progression, '+db.xp+' XP"')}${icon('sound',db.quiet?'mute':'bell',db.quiet?'Activer le son':'Couper le son')}${icon('clue','help','Aide de cette étape')}</div>`
}
function reset(i){
 leaveFilm();clearTimeout(tid);$('#toast').className='toast';
 rejected.clear();C=cases[i]||cases[0];db.last=C.i;save();step='assess';openSpot='';seen=new Set();errors=0;stars=0;errMsg='';order=shuffle([0,1,2]);followOrder=shuffle([0,1,2]);outcome=null;rxChoice=null;cameraAction('home');hide();render()
}
function hud(){
 const v=outcome?outcome[2]:C.v;
 $('#room').innerHTML=`<div class="roomtag">${I('bed',22)} Chambre ${C.i+101}<em></em><span>${I('time',17)}${outcome?outcome[0]:'Arrivée'}</span></div>`;
 $('#tools').innerHTML=icon('cam:out','out','Dézoomer')+icon('cam:home','cam','Recentrer la vue 3D')+icon('cam:in','in','Zoomer');
 $('#hud').innerHTML=[['heart','FC',v[0],'bpm'],['pulse','TA',v[1]+'/'+v[2],'mmHg'],['oxygen','SpO₂',v[3],'%'],['temp','Temp.',Number(v[4]).toFixed(1).replace('.',','),'°C']].map(([ic,k,val,u],j)=>`<div class="val v${j}"><span>${I(ic,17)} ${k}</span><b>${val}</b> <small>${u}</small></div>`).join('');
 const choosing=step==='decide'&&!!C.dose,holding=step==='dose'&&!!C.dose;
 if(choosing||holding)$('#room').innerHTML='<div class="roomtag">Pharmacie · '+C.name.split(' ')[0]+'</div>';
 const talking=step==='assess'&&openSpot==='chat';
 const statement=C.chat.match(/« (.+?) »/);
 $('#view').classList.toggle('advancedChat',talking);
 $('#view').classList.toggle('speaking',talking);
 $('#view').classList.toggle('packView',choosing||holding);
 markers(step==='assess'?['obs','chat','rx'].map(s=>button('spot:'+s,I(seen.has(s)?'check':s,19)+'<span>'+(s==='chat'&&C.i===12?'Sa fille':spots[s][0])+'</span>',
  'pin '+s+(seen.has(s)?' done':''),`title="${spots[s][0]}" aria-label="${s==='chat'&&C.i===12?'Interroger sa fille':spots[s][0]} en 3D"${seen.has(s)?' disabled':''}`)).join(''):
  choosing?order.map((n,j)=>button('pick:'+j,book[C.choices[n]].brand,'packPin','data-pack="'+j+'"'+blocked('decide',n))).join(''):'',talking?(statement?'patient':'proche'):'',step==='assess'?openSpot:'');
 setState(C.i,outcome?outcome[1]:C.mood,v);
 if(choosing||holding){
   const round={place:'lit',role:'lot',answered:holding,still:holding,playing:false,
     slot:order.indexOf(0),packsPicked:order.map(i=>C.choices[i]),align:alignPack,text:''};
   bedside('ward',0,'round','lot',$('#pins').innerHTML,0,false,{round})
 }
 $('#feedback').innerHTML=talking?speech(statement?C.name.split(' ')[0]:'Sa fille',statement?.[1]||'Cette raideur est nouvelle.') :outcome?`<div class="effect ${step==='wrong'?'risk':''}">${I('pulse')} ${names[outcome[1]]}</div>`:''
}
function render(){
 header();hud();
 const [decision,followUp]=wardAnswers[C.i];
 let m=book[C.id],html='',foot='',pct=step==='assess'?seen.size:step==='decide'?3:step==='dose'?4:step==='finished'?6:5;
 let top=`<div class="casebar">${button('cases',I('list',16)+' Cas '+pad(tracks.indexOf(C.i)+1)+' <span>/ '+cases.length+'</span>','caselink','title="Choisir un cas"')}<div class="steps" aria-label="Avancement">${[0,1,2,3,4,5].map(i=>'<i class="'+(i<pct?'on':i===pct?'now':'')+'"></i>').join('')}</div></div>`;
 const title=`<h1>${C.name} <span>${C.age} ans</span></h1>`;
 if(step==='assess'&&openSpot==='chat'){
 const extra=C.chat.replace(/^« .+? » |^Sa fille dit que cette raideur est nouvelle. /,'');
 html='<div class="label">'+(C.i===12?'Question à sa fille':'Question à '+C.name.split(' ')[0])+'</div><h2>'+questions[C.i].replace(' ?',' ?')+'</h2>'+
   (extra?'<section class="readFact expanded"><b>Observation</b><p>'+extra+'</p></section>':'');
 foot=primary('overview','Revenir dans la chambre','cam');
 }else if(step==='assess'){
 html=(!seen.size?`<div class="beginLine">${button('practical:'+C.i,I('book',18)+'Cours du cas')}${button('clue',I('help',18)+'Un indice')}</div>`:'')+title+`<div class="status">${I('pulse',16)}${C.title}</div><p class="history">${C.history}</p>
 <div class="sectionLabel"><h3>Bilan clinique</h3><span>${seen.size}/3</span></div>
 <div class="clinicalFacts" aria-live="polite">${[...seen].reverse().map(s=>`<section class="readFact${s===openSpot?' expanded':''}"><b>${s==='chat'&&C.i===12?'Sa fille':spots[s][1]}</b><p>${C[s]}</p></section>`).join('')}</div>
 ${seen.size<3?'<p class="meta">Dans la scène · '+Object.keys(spots).filter(s=>!seen.has(s)).map(s=>spots[s][0]).join(' · ')+'</p>':''}`;
 foot=primary('decide','Choisir la prise en charge','case')+`<div class="sub">${I('shield',15)} Simulation pédagogique · Patient fictif</div>`
 }else if(step==='decide'){
 html=title+`<p>${C.task}</p>`+(C.dose?'':options(C.choices,order,'pick'));
 foot=button('assess','Revoir le bilan','secondary')+`<div class="sub">${C.dose?'Choisis la boîte sur le plateau ou au clavier.':'Une seule décision prioritaire.'}</div>`
 }else if(step==='dose'){
 html=`<div class="label">${C.id==='oxa'?'CALCUL · DOSE QUOTIDIENNE':'PRÉPARATION · VOIE ORALE'}</div><h2>${m.brand}</h2><p class="meta">${m.dci} · ${m.form}</p><p><strong>${C.dose[0]}</strong></p><form id="dosage"><label class="amount"><input id="amount" type="text" inputmode="decimal" maxlength="7" placeholder="0,00" autocomplete="off" aria-label="Quantité en ${C.dose[2]}"><b>${C.dose[2]}</b></label><div class="qtyButtons">${[.25,.5,1,5,10].map(n=>button('add:'+n,'+'+fmt(n))).join('')}${button('clear','Effacer')}</div><span role="alert" id="inputMsg"></span></form>`;
 html+=`<label class="wardGuide"><input id="guided" type="checkbox" ${(db.guided??false)?'checked':''}><span>Passer par la synapse 3D avant de voir l’évolution</span></label>`;
 foot=primary('give',C.id==='oxa'?'Valider le calcul':'Préparer cette dose','play')+button('decide','Changer de choix','textBtn')
 }else if(step==='effect'){
 html=`<div class="label">ÉVOLUTION SIMULÉE</div><div class="toggle timeLine">${historyFrames.map(([ts],idx)=>button('frame:'+idx,ts,frameN===idx?'active':'','aria-pressed="'+(idx===frameN)+'"')).join('')}</div><h2>${names[outcome[1]]}</h2><p>${outcome[3]}</p>`+note('Réponse type EVC',decision)+(frameN?vitalDelta(C.v,outcome[2]):'');
 foot=(frameN<historyFrames.length-1?primary('frame:'+(frameN+1),'Avancer dans le temps','time'):primary('follow','Réévaluer le patient','scope'))+(reduced.matches?'':button('wardReplay',I('play',18)+' Revoir le geste','textBtn'))+button('wardLab:'+C.id,I('target',19)+' Explorer la cible en 3D','textBtn')+button('card:'+C.id,'Comprendre la molécule','textBtn')
 }else if(step==='follow'){
 html=`<div class="label">SURVEILLANCE · ${outcome[0]}</div><h2>Quelle suite donner ?</h2><p>${outcome[3]}</p>`+options(C.follow,followOrder,'followPick');
 foot=button('effect','Revoir l’évolution','secondary')
 }else if(step==='wrong'){
 const message=outcome&&retry!=='follow'?outcome[3]:retry==='dose'?'Le calcul est incorrect. Reprends la quantité par prise et vérifie l’unité.':retry==='follow'?'Cette proposition de surveillance est inadaptée. Essaie une autre conduite.':'La proposition est écartée avant la prise. Essaie une autre boîte.';
 html='<div class="label red">'+I('alert',18)+' '+issue+'</div><h2>Choix incorrect</h2><p role="status">'+message+'</p>';
 foot=primary('retry','Réessayer','scope');
 }else{
 html=`<div class="won">${[0,1,2].map(n=>'<i class="'+(stars>n?'gold':'')+'">'+I('star',36)+'</i>').join('')}</div><h2>Cas terminé</h2>${note('Réponse type EVC','<p><b>Décision</b><br>'+decision+'</p><p><b>Réévaluation</b><br>'+followUp+'</p>')}<details class="eFold"><summary>Explication</summary><p>${C.why}</p></details><p>${link(m.url,'RCP · '+m.brand)}</p>`+note(m.brand+' · '+m.dci,actions[C.id][6])+`<a class="return-book" href="../index.html?chapitre=ch${C.ch}">${I('book',19)} Ch. ${C.ch} · ${chapters[C.ch]}</a>`;
 foot=primary('writing:'+C.i,'Rédiger ma réponse','book')+button('practical:'+nextIndex(C.i),'Cas suivant','secondary')+button('wardLab:'+C.id,I('target',19)+' Mission synapse 3D','textBtn')+button('lesson:'+C.id,'Cours sur la molécule','textBtn')+button('restart','Rejouer ce cas','textBtn small')
 }
 if(openSpot!=='chat'&&!['wrong','finished'].includes(step)&&!(errors&&['decide','dose','follow'].includes(step))&&(step!=='assess'||seen.size))top+=button('clue',I('help',15)+' Un indice','quickClue');
 panel.innerHTML=top+`<div class="bodyPanel">${html}</div><div class="foot">${foot}</div>`;
 panel.scrollTop=0;$('#drawer').scrollTop=0;
 if(openSpot&&step==='assess'){
   $('.readFact.expanded')?.scrollIntoView({block:'nearest'});
   $(openSpot==='chat'?'#panel [data-a="overview"]':'#pins button:not(:disabled), #panel [data-a="decide"]')?.focus({preventScroll:true});
 }
 if(step==='wrong')$('#panel [data-a="retry"]')?.focus({preventScroll:true});
 if(step==='decide'&&C.dose){$('#world').tabIndex=-1;$('#world').focus({preventScroll:true})}
}
function vitalDelta(a,b){
 let pair=v=>[v[0],v[1]+'/'+v[2],v[3]+' %',fmt(v[4])+' °C'];
 return `<div class="delta" aria-label="Comparaison des constantes"><div class="rowLabel"><small>Temps</small><s>Arrivée</s><b>${outcome[0]}</b></div>${[0,1,2,3].map((j)=>`<div><small>${['FC','TA','SpO₂','T°'][j]}</small><s>${pair(a)[j]}</s><b>${pair(b)[j]}</b></div>`).join('')}</div>`
}
function options(list,ord,prefix,isMed=false){return '<div class="opts">'+ord.map((n,j)=>{let m=book[list[n]];return button(prefix+':'+j,isMed?`<i class="boxicon" style="--med:${m.color}"></i><b>${m.brand}</b>`:`<i class="letter">${'ABC'[j]}</i><b>${list[n]}</b>`,'opt',blocked(prefix==='followPick'?'follow':'decide',n))}).join('')+'</div>'}
function mistake(k,data){db.mistakes[k]={...data,due:Date.now()+week};save()}
function fail(type,msg,back,adverse=null){
 errors++;issue=type;errMsg=msg;retry=back;step='wrong';
 if(adverse)outcome=adverse;
 mistake('cas'+C.i,{i:C.i,id:C.id,label:C.title,what:type});ding('warn');cameraAction('home');render()
}
function consider(j){
 if(step!=='decide'||order[j]===undefined||rejectedAt('decide',order[j]))return;let n=order[j];
 if(n)rejected.add('decide:'+n);
 if(n===0)return playDecision(!!C.dose);
 if(C.dose){
 fail('Confusion de spécialité','Cette spécialité ne correspond pas à la demande.','decide')
 }else{
 let state=C.i===4&&n===1?'panic':C.i===1&&n===1?'tremor':C.i===1||C.i===4?'dizzy':C.i===5?'sick':C.mood;
 let risks={
  1:['Le blocage dopaminergique peut accentuer les troubles moteurs de Parkinson.','Le somnifère peut aggraver la confusion et laisse persister la douleur.'],
  4:['Après neuf mois de prise, un arrêt brutal expose à un sevrage.','Ce deuxième sédatif peut accentuer la somnolence et provoquer une nouvelle chute.'],
  5:['Attendre expose à une aggravation de l’intoxication.','Le tremblement est un signal d’alerte. La sédation gênerait la surveillance neurologique.'],
  12:['Fièvre et rigidité après un neuroleptique constituent une urgence vitale.','Une dose de plus peut aggraver le syndrome malin.'],
  13:['Les deux traitements peuvent allonger le QT. Leur association est contre-indiquée.','Même à demi-dose, les contre-indications persistent.']
 };
 fail('Décision à risque',C.trap,'decide',['Risque possible',state,C.v,'Ton choix « '+C.choices[n]+' ». '+risks[C.i][n-1]])
 }
}
let wardFilm=null;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const roomLabel=$('#world').getAttribute('aria-label');
function syncClock(){visibleTime.pause(document.hidden||modal.open)}
document.addEventListener('visibilitychange',syncClock);
function leaveFilm(){
 if(!wardFilm)return;
 wardFilm.cancel();wardFilm=null;
 $('#stage').classList.remove('wardMotion','wardInterval');
 $('#world').setAttribute('aria-label',roomLabel);
 // Restaurer la chambre, son mobilier et les gestes du patient après le
 // gros plan. Un changement de chambre doit aussi annuler le plan suivant.
 bedside('ward',0,'','','');cameraAction('home')
}
function playDecision(selecting=false,guided=false,replay=false){
 if(wardFilm||!replay&&step!== (selecting||!C.dose?'decide':'dose'))return;
 const after=()=>{
   leaveFilm();outcome=null;
   if(selecting){
     step='dose';render();
     // Garder le clavier virtuel fermé jusqu'à la saisie.
     if(!matchMedia('(pointer:coarse)').matches)$('#amount').focus({preventScroll:true})
   }else{
     advance();
     if(guided&&!replay)academy.openLab(C.id,'ward')
   }
 };
 if(reduced.matches){after();return}
 const scene=wardShot(C,order,selecting),plans=[scene];
 const checkpoint=interim[C.i];
 if(!selecting&&checkpoint){
   const text=checkpoint[3];
   plans.push({checkpoint,label:checkpoint[0]+' · '+names[checkpoint[1]],text,
     length:Math.max(3950,Math.min(8400,text.length*49))})
 }
 const stage=$('#stage'),world=$('#world');
 step='movie';outcome=null;
 stage.classList.add('wardMotion');
 header();
 panel.innerHTML='<section class="wardClip"><div class="wardCaption" aria-live="polite" aria-atomic="true"></div>'+
   '<div class="wardRail" aria-hidden="true"><i></i></div>'+button('wardSkip','Passer l’animation','wardSkip')+'</section>';
 panel.scrollTop=0;$('#drawer').scrollTop=0;
 const bar=$('.wardRail i'),caption=$('.wardCaption');
 const total=plans.reduce((s,p)=>s+p.length,0);
 let spent=0,length=0;
 wardFilm=examPlayer(plans,{
   show(plan){
     spent+=length;length=plan.length;
     const follow=!!plan.checkpoint;
     stage.classList.toggle('wardInterval',follow);
     caption.innerHTML='<span>'+C.name+' · '+(follow?'Évolution simulée':'Simulation')+'</span>'+
       '<h2>'+plan.label+'</h2><p>'+plan.text+'</p>';
     if(follow){
       outcome=plan.checkpoint;
       bedside('ward',0,'','','');cameraAction('home');hud()
     }else{
       $('#view').classList.remove('packView','speaking','advancedChat');
       for(const sel of ['#hud','#room','#tools','#feedback'])$(sel).innerHTML='';
       setState(C.i,C.mood,C.v);bedside('ward',1,'round',scene.role,'',0,false,{round:scene})
     }
     world.setAttribute('aria-label',C.name+'. '+plan.label+'. '+plan.text)
   },
   progress(x){bar.style.transform='scaleX('+((spent+length*x)/total)+')'},
   blocked:()=>document.hidden||modal.open,
   done:after
 });
 wardFilm.start();world.tabIndex=-1;world.focus({preventScroll:true})
}
reduced.addEventListener?.('change',()=>{if(reduced.matches)wardFilm?.finish()});

function advance(){
 historyFrames=[['Arrivée',C.mood,C.v,C.history],interim[C.i],C.after].filter(Boolean);
 step='effect';frameN=historyFrames.length-1;outcome=C.after;cameraAction('home');ding('ok');render();
}
function give(){
 if(step!=='dose')return;
 let val=$('#amount').value.trim().replace(',','.');
 if(!/^(?:\d+(?:\.\d+)?|\.\d+)$/.test(val)||+val<=0){$('#inputMsg').textContent='Saisis une quantité positive, avec une virgule si besoin.';return}
 let goal=C.dose[1],guided=$('#guided').checked;
 if(+val===goal)return playDecision(false,guided);
 let high=+val>goal,sedative=['clo','zol','zop','ris','oxa'].includes(C.id);
 let alt=high&&sedative&&C.id!=='oxa'?['Risque possible','dizzy',C.v,'Une dose de départ trop forte peut entraîner une sédation excessive. Les constantes restent celles du bilan initial.']:null;
 fail('Dose à vérifier','Reprendre la quantité par prise et son unité.','dose',alt)
}
function finish(j){
 if(step!=='follow'||followOrder[j]===undefined||rejectedAt('follow',followOrder[j]))return;
 if(followOrder[j]!==0){
   rejected.add('follow:'+followOrder[j]);
   return fail('Surveillance','Cette proposition ne convient pas à l’évolution observée.','follow')
 }
 step='finished';stars=Math.max(1,3-errors);
 let best=db.stars[C.i]||0,bonus=Math.max(0,stars-best)*10;db.stars[C.i]=Math.max(best,stars);db.xp+=bonus;
 if(!errors&&db.mistakes['cas'+C.i]?.due<=Date.now())delete db.mistakes['cas'+C.i];
 save();ding('ok');render();if(bonus)toast('+'+bonus+' XP · Cas validé')
}
function interact(s){
 if(s.startsWith('pick:')){consider(+s.split(':')[1]);return}
 if(step!=='assess'||openSpot==='chat')return;
 if(!Object.hasOwn(spots,s)||seen.has(s))return;
 clearTimeout(tid);$('#toast').className='toast';$('#toast').textContent='';
 seen.add(s);openSpot=s;cameraAction(s==='rx'?'home':s);render()
}
function decide(){if(seen.size!==3){
 let missing=['chat','obs','rx'].find(s=>!seen.has(s));
 $('#pins [data-a="spot:'+missing+'"]')?.focus({preventScroll:true});
 toast('Ouvre « '+spots[missing][0]+' » pour compléter le bilan.');return
 }step='decide';openSpot='';cameraAction('home');render()}
function show(title,html,cls='',kind=''){
 academy.clean();currentPage=kind;modal.className=cls;modal.innerHTML=`<div class="mHead"><h2>${title}</h2>${icon('close','close','Fermer')}</div><div class="mBody">${html}</div>`;
 if(!modal.open)modal.showModal();syncClock();modal.scrollTop=0;header()
}
function hide(){academy.clean();if(modal.open)modal.close();syncClock();currentPage='';under='sim';header()}
function caseList(){
 show('Choisir un patient',`<p class="meta">${Object.keys(db.stars).length} cas terminés sur ${cases.length}. Chaque chambre est accessible dès maintenant.</p><div class="caseGrid">${tracks.map(i=>{const c=cases[i];return button('goto:'+i,`<i class="roomNo">${101+i}</i><span><b>${c.title}</b><small>${c.name} · ${c.age} ans · Ch. ${c.ch}</small></span>${db.stars[i]?'<em>'+db.stars[i]+I('star',17)+'</em>':''}`,'opt '+(C.i===i?'current':''))}).join('')}</div>`,'wide','cases')
}
function shelf(){
 under='shelf';
 show('Les psychotropes',`<p class="meta">12 molécules · Ouvre une fiche pour visualiser sa cible et réviser la posologie.</p>
 <label class="search">${I('search')}<input type="search" id="find" aria-label="Chercher un médicament" placeholder="DCI, nom commercial, cible…"></label>
 <div class="filters">${['Toutes',...families].map((txt,j)=>button('filter:'+(j-1),txt+(j?'s':''),filter===j-1?'active':'')).join('')}</div>
 <div id="list" class="shelf"></div>`,'wide','shelf');$('#find').value=query;renderList()
}
function renderList(){
 const norm=x=>x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 let ms=all.filter(m=>(filter===-1||filter===m.f)&&norm([m.dci,m.brand,m.family,actions[m.id][1],m.form].join(' ')).includes(norm(query.trim())));
 $('#list').innerHTML=ms.map(m=>button('card:'+m.id,`<div class="tile" style="color:${m.color};background:${m.color}15">${I('pill')}</div><span><b>${m.dci}</b><small>${m.brand}</small></span><i style="color:${m.color}">${cabinet30[m.id].risk}</i>`,'meditem')).join('')||'<p>Aucune molécule trouvée.</p>'
}
function reference(m){return link(m.url,'RCP français · '+m.brand)+' <span class="muted"> · rubriques 4.1 à 4.5 et 5.1</span>'}
function card(id,mode='mech',on=true){
 let m=book[id],a=actions[id];
 if(!['card','lab'].includes(currentPage))cardOrigin=currentPage;cardId=id;
 let title=`${m.dci} <span class="muted">· ${m.brand}</span>`;
 let tabs=`<div class="cardNav">${button('part:mech',I('brain',18)+' Où agit-elle ?',mode==='mech'?'active':'')}${button('part:dose',I('rx',18)+' Posologie',mode==='dose'?'active':'')}</div>`;
 let html=mode==='mech'?`<div class="mechanism"><section><div class="toggle">${button('mode:0','Sans médicament',!on?'active':'')}${button('mode:1','Avec médicament',on?'active':'')}</div>${diagram(id,on)}<p class="caption">Schéma simplifié · ${m.family.toLowerCase()} · ${m.brand}</p></section>
 <div class="logic"><div class="label">CIBLE PRINCIPALE ILLUSTRÉE</div><h2>${a[1]}</h2><p>${a[2]}</p><h3>${on?'Avec '+m.brand:'Sans médicament'}</h3><p>${a[on?4:3]}</p></div></div><div class="clinical"><strong>Au lit du patient</strong><p>${a[5]}</p></div>${note('À retenir',a[6])}`:
 `<div class="label">${m.family.toUpperCase()} · VOIE ORALE</div><h3>${m.form}</h3><p>${m.ind}</p>${note(m.dose,m.detail)}<div class="clinical"><strong>Vigilance en gériatrie</strong><p>${m.warn}</p></div><div class="caption">Repères du RCP pour cette indication. Vérifier les contre-indications, le terrain, les interactions et la présentation avant tout usage clinique.</div>`;
 let relevant=cases.filter(c=>c.id===id);
 let other=id==='lit'?link('https://pubmed.ncbi.nlm.nih.gov/24167688/','Signalisation du lithium'):a[0]==='gaba'?link('https://pmc.ncbi.nlm.nih.gov/articles/PMC5973310/','Récepteurs GABA-A'):'';
 show(title,tabs+`<div class="beginLine">${button('lesson:'+id,I('book',18)+'Leçon guidée')}${button('cardLab:'+id,I('target',18)+'Synapse 3D')}</div>`+html+`<div class="refs">${reference(m)} ${other}</div><div class="bottomBtns">${button('shelf',I('pill',17)+' Toutes les molécules','secondary')}${relevant.map(c=>button('goto:'+c.i,I('bed',18)+' Cas '+pad(c.i+1),'secondary')).join('')}${button(cardOrigin==='quiz'?'close':'sim',cardOrigin==='quiz'?'Retour au défi':'Reprendre la garde','primary')}</div>`,'wide drugCard','card')
}

function metrics(){
 let count=Object.keys(db.stars).length,acc=db.quiz?Math.round(db.correct*100/db.quiz)+' %':'—';
 return `<div class="metrics"><div><b>${count}/14</b>Cas terminés</div><div><b>${acc}</b>Réussite aux défis</div><div><b>${db.xp}</b>Points XP</div></div>`
}
const modes=[['number','target','Doses de mémoire','Saisis le nombre exact, sans proposition de réponse.'],['names','pill','Marques et DCI','Associe chaque spécialité à sa molécule et inversement.'],['targets','brain','Cibles et mécanismes','Retrouve le récepteur, le canal ou le transporteur.'],['safety','shield','Posologies et pièges','Retrouve les doses, les durées et les précautions.'],['mix','zap','Défi mixte','Dix questions pour varier les rappels.'],['errors','rx','Mes erreurs','Reprends une erreur en attente de révision.']];
function train(progress=false){
 under='train';let items=Object.entries(db.mistakes).sort((a,b)=>a[1].due-b[1].due);
 let cards=items.map(([id,e])=>button('review:'+id,`<div><b>${e.label}</b><small>${e.what} · ${e.due>Date.now()?'J+7 le '+french(e.due):'À réviser aujourd’hui'}</small></div><i>Rejouer</i>`,'opt errorRow')).join('');
 let journal=`<h3 class="subtitle">Fichier d’erreurs · ${items.length}</h3><p class="meta">${items.length?'Tu peux réessayer tout de suite. Une réussite sans erreur à partir de J+7 retire la question du fichier.':'Aucune erreur à réviser. Les erreurs des cas et des défis seront proposées à J+7.'}</p>${cards}`;
 let challenges=`<div class="caseGrid">${modes.filter(([a])=>a!=='errors'||items.length).map(([a,ic,t,txt])=>button('quiz:'+a,`<i class="tile">${I(ic,23)}</i><span><b>${t}</b><small>${txt}</small></span>`,'opt')).join('')}</div>`;
 show(progress?'Ma progression':'Révision EVC',metrics()+`<div class="beginLine">${button('school',I('book',18)+academy.score()+'/20 leçons')}${button('lablist',I('target',18)+Object.keys(db.labs).length+'/13 missions')}</div>`+(progress?journal+challenges:challenges+journal)+`<div class="bottomBtns">${button('cases','Choisir un cas','secondary')}${button('close','Reprendre la garde','primary')}</div><p class="caption">${storageOk?'Progression enregistrée dans ce navigateur.':'Stockage indisponible. Progression limitée à cette session.'} Chaque cas rapporte jusqu’à 30 XP, chaque bonne réponse aux défis rapporte 5 XP.</p>`,'wide','train')
}
function createQuestion(k,id){
 let m=book[id],others=shuffle(all.filter(o=>o.id!==id)),a,desc,kind='',why='';
 if(k==='number'){
 let [desc,num,unit,why]=drills[id];return {id,k,desc,kind:'Doses de mémoire',why,unit,correct:num,choices:[],key:k+'_'+id}
 }
 if(k==='names'||k==='brand'){
 let b=k==='brand';desc=b?'Quelle spécialité contient la molécule « '+m.dci+' » ?':'Quelle est la DCI de '+m.brand+' ?';
 a=[m,...others.slice(0,3)].map(x=>b?x.brand:x.dci);kind='Marques et DCI';why=m.brand+' correspond à la DCI '+m.dci.toLowerCase()+'. '+m.family+' · '+m.form+'.'
 }else if(k==='targets'){
 let groups={block:'Antagonisme D2',multi:'Profil multiple dont D4',alpha:'Antagonisme α2 présynaptique',sert:'Inhibition de SERT',gaba:'Renforcement du GABA-A',lith:'Plusieurs voies intracellulaires',sodium:'Canaux sodiques activés'};
 let target=groups[actions[id][0]];a=[target,...shuffle(Object.values(groups).filter(v=>v!==target)).slice(0,3)];desc='Quel mécanisme est illustré pour '+m.dci.toLowerCase()+' ?';kind='Cibles et mécanismes';why=actions[id][4];
 }else{
 desc=m.brand+' · '+m.ind+' '+m.q;a=m.answers;why=m.dose+'. '+(id==='ris'||id==='lit'||id==='lam'||id==='esc'||id==='oxa'||id==='zol'||id==='lor'?m.detail:m.warn);kind='Posologies et pièges'
 }
 return {id,k,desc,kind,why,choices:shuffle(a),correct:a[0],key:k+'_'+id}
}
function startQuiz(type,single=null){
 const ids=shuffle(all.map(m=>m.id));let list=single?[createQuestion(single.k,single.id)]:ids.slice(0,type==='mix'?10:12).map((id,i)=>createQuestion(type==='mix'?['targets','names','brand','safety','number'][i%5]:type==='names'&&i%2?'brand':type,id));
 quiz={list,i:0,correct:0,type,selected:null,failed:[]};renderQuiz()
}
function renderQuiz(){
 under='train';let {list,i,correct,selected,failed}=quiz,q=list[i];
 if(!q){
  show('Défi terminé','<div class="won gold">'+I('cup',59)+'</div><h2 class="center">'+correct+' / '+list.length+' au premier essai</h2><p class="center">'+(correct===list.length?'Toutes les réponses sont justes.':'Retrouve les questions manquées dans ton fichier d’erreurs.')+'</p>'+primary('train','Retour aux révisions','brain')+button('close','Reprendre la garde','textBtn'),'','end');
  return;
 }
 const answered=selected!==null,number=q.k==='number';
 const heading='<div class="label">QUESTION '+(i+1)+' / '+list.length+'</div><h3 class="question">'+q.desc+'</h3>';
 const input='<form id="numerical"><label class="amount"><input type="text" inputmode="decimal" id="numAnswer" maxlength="6" placeholder="0,00" autocomplete="off" aria-label="Réponse en '+q.unit+'"><b>'+q.unit+'</b></label><p id="inputMsg" role="alert"></p>'+primary('confirmNumber','Vérifier ma réponse')+'</form>';
 const choices=number?(answered?'':input):'<div class="opts">'+q.choices.map((s,j)=>
  button('answer:'+j,'<i class="letter">'+'ABCD'[j]+'</i><b>'+s+'</b>','opt '+(failed.includes(j)?'incorrect':selected===j?'correct':''),answered||failed.includes(j)?'disabled':'')).join('')+'</div>';
 const mark=failed.length?'Validé après reprise':'Exact · +5 XP';
 const explanation=answered?note(mark,(number?fmt(q.correct)+' '+q.unit+' · ':'')+q.why)+
   '<div class="bottomBtns">'+button('card:'+q.id,'Fiche animée','secondary')+primary('nextq',i===list.length-1?'Voir le résultat':'Question suivante','play')+'</div>':
   (failed.length?'<p role="status" class="quizRetry">'+(number?'Valeur incorrecte. Reprends le calcul et vérifie l’unité.':'Réponse incorrecte. Essaie une autre proposition.')+'</p>':'')+button('train','Quitter le défi','textBtn');
 show(q.kind,heading+choices+explanation,'','quiz');
 if(!answered&&failed.length)$('#modal #numAnswer, #modal .opt:not(:disabled)')?.focus({preventScroll:true});
}
function answer(n){
 const q=quiz.list[quiz.i];
 if(!q||quiz.selected!==null||q.k!=='number'&&(!q.choices[n]||quiz.failed.includes(n)))return;
 const first=!quiz.failed.length;
 if(first)db.quiz++;
 if((q.k==='number'?n:q.choices[n])===q.correct){
   quiz.selected=n;
   if(first){
     db.xp+=5;db.correct++;quiz.correct++;
     if(db.mistakes[q.key]?.due<=Date.now())delete db.mistakes[q.key]
   }
   ding('ok');
 }else{
   if(first)mistake(q.key,{id:q.id,k:q.k,label:book[q.id].dci,what:q.kind});
   quiz.failed.push(n);ding('warn')
 }
 save();renderQuiz()
}
function help(){
 show('Ta garde en 3D',`<p>Choisis un cas dans « Cours ». Lis l’appel, joue la garde et rédige ta réponse en trois lignes. Compare-la au corrigé et coche les idées que tu avais trouvées. Le bouton « Un indice » t’aide à chaque étape.</p><ol>
 <li><b>Explore la chambre.</b> Glisse sur la scène pour tourner. Les boutons + et − règlent le zoom. Touche les trois repères ou utilise le dossier.</li>
 <li><b>Décide.</b> Pour un traitement retenu, identifie la boîte puis saisis la dose demandée. Dans les autres cas, traite la cause ou repère une urgence.</li>
 <li><b>Observe.</b> Sélectionne les temps du suivi pour comparer le comportement, les symptômes et les constantes. Chaque erreur coûte une étoile, avec une étoile garantie pour un cas terminé.</li>
 <li><b>Révise.</b> Ouvre « Fiches » pour comparer la transmission avec et sans médicament. Les erreurs restent disponibles en révision à J+7.</li></ol>
 ${note('Cadre pédagogique','Cas inventés pour les EVC de gériatrie. Les évolutions, les délais individuels et les constantes sont scénarisés. Les tracés du moniteur sont illustratifs. Ni prédiction pharmacocinétique, ni outil de prescription. Les situations ne remplacent pas un avis médical.')}
 <h3 class="subtitle">Sources et références</h3><p>Les repères concernent les formes orales indiquées. Chaque fiche renvoie au résumé des caractéristiques du produit (RCP) de la Base de données publique des médicaments. Consultation le 11 décembre 2026. Vérifier la version en vigueur.</p><div class="refs">${sources.map(([t,u])=>link(u,t)).join('<br>')}</div>
 <p class="caption">La progression de ces exercices reste sur cet appareil.</p>${primary('close','Compris','check')}`,'','help')
}
function closePage(){
 if(currentPage==='lab')return academy.back();
 if(currentPage==='card'&&cardOrigin==='quiz')return renderQuiz();
 if(currentPage==='card'&&cardOrigin==='shelf')return shelf();
 hide()
}
function handle(a){
 let [cmd,v]=a.split(':');ding();
 switch(cmd){
 case 'close':return closePage();
 case 'courseList':under='courseList';return practice.select();
 case 'practical':under='courseList';return practice.open(+v);
 case 'bedside':return +v===C.i && step!=='finished'?hide():reset(+v);
 case 'writing':return practice.writing(+v);
 case 'correctWriting':return practice.correct();
 case 'record':return practice.record();
 case 'clue':{
  if(wardFilm)return help();
  const [first,detail]=hints(C,step,seen,errMsg);
  const title={assess:'Bilan clinique',decide:'Décision',dose:'Calcul de dose',effect:'Évolution',follow:'Surveillance',wrong:'Reprendre le cas',finished:'Réponse courte'}[step];
  return show('Un indice · '+title,`<h3>${C.name} · ${C.title}</h3><div class="prMove"><span>Pour raisonner</span><strong>${first}</strong></div>
  <details class="lex"><summary>${step==='assess'?'Que faire ensuite ?':'Voir l’explication'}</summary><p>${detail}</p></details>
  ${primary('sim','Retour au cas','play')}${button('practical:'+C.i,'Relire le cours du cas','textBtn')}${button('help','Règles et sources','textBtn')}`,'academy singleLesson practice','clue')
 }
 case 'practiceLab':return academy.openLab(cases[+v].id,'practical:'+v);
 case 'cardLab':return academy.openLab(v,'card');
 case 'wardLab':return academy.openLab(v,'ward');
 case 'sim':return hide();
 case 'shelf':return shelf();
 case 'progress':return train(true);
 case 'train':return train();
 case 'help':return help();
 case 'sound':db.quiet=!db.quiet;save();header();ding('ok');return toast(db.quiet?'Son coupé':'Son activé');
 case 'cases':return caseList();
 case 'filter':filter=+v;document.querySelectorAll('.filters button').forEach((b,j)=>b.classList.toggle('active',j-1===filter));return renderList();
 case 'goto':if(+v===C.i&&step!=='finished')return hide();return reset(+v);
 case 'cam':return cameraAction(v);
 case 'spot':return interact(v);
 case 'overview':if(step!=='assess'||openSpot!=='chat')return;openSpot='';cameraAction('home');render();$('#pins button:not(:disabled), #panel [data-a="decide"]')?.focus({preventScroll:true});return;
 case 'assess':step='assess';openSpot='';cameraAction('home');return render();
 case 'decide':return decide();
 case 'pick':return consider(+v);
 case 'add':{let input=$('#amount'),x=Number(input.value.replace(',','.'));input.value=fmt(Math.round(((isFinite(x)?x:0)+Number(v))*100)/100);return}
 case 'clear':$('#amount').value='';return;
 case 'wardSkip':return wardFilm?.finish();
 case 'wardReplay':if(step==='effect')playDecision(false,false,true);return;
 case 'give':if(step==='dose')return give();return;
 case 'frame':frameN=+v;outcome=historyFrames[frameN];return render();
 case 'effect':case 'follow':frameN=historyFrames.length-1;outcome=C.after;step=cmd;return render();
 case 'followPick':return finish(+v);

 case 'restart':return reset(C.i);
 case 'retry':if(step!=='wrong')return;
  step=retry;if(step!=='follow')outcome=null;render();
  if(step==='dose')$('#amount')?.focus();
  else if(!C.dose||step==='follow')$('#panel .opt:not(:disabled)')?.focus();
  return;
 case 'card':return card(v);
 case 'mode':return card(cardId,'mech',v==='1');
 case 'part':return card(cardId,v);
 case 'confirmNumber':{let input=$('#numAnswer'),val=input.value.trim().replace(',','.');
 if(!/^(?:\d+(?:\.\d+)?|\.\d+)$/.test(val)||+val<=0){$('#inputMsg').textContent='Saisis un nombre positif.';return}return answer(+val)}
 case 'quiz':if(v==='errors'){let first=Object.entries(db.mistakes).sort((a,b)=>a[1].due-b[1].due)[0];if(first)return handle('review:'+first[0]);return train(true)}return startQuiz(v);
 case 'answer':return answer(+v);
 case 'nextq':if(quiz.selected===null)return;quiz.i++;quiz.selected=null;quiz.failed=[];return renderQuiz();
 case 'review':{let e=db.mistakes[v];if(e?.lesson)return academy.review(e);if(e.k)return startQuiz('single',e);return reset(e.i)}
 default:under='school';return academy.act(cmd,v)
 }
}
document.addEventListener('click',e=>{let b=e.target.closest('button[data-a]');if(b&&!b.disabled)handle(b.dataset.a)});
document.addEventListener('submit',e=>{if(e.target.id==='numerical'){e.preventDefault();handle('confirmNumber');return}if(e.target.id==='dosage'){e.preventDefault();give()}});
document.addEventListener('input',e=>{if(e.target.id==='guided'){db.guided=e.target.checked;save()}if(e.target.id==='find'){query=e.target.value;renderList()}});
modal.addEventListener('cancel',e=>{e.preventDefault();closePage()});
modal.addEventListener('click',e=>{if(e.target===modal){let r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)hide()}});
document.addEventListener('keydown',e=>{if(modal.open||wardFilm||e.target.tagName==='INPUT')return;if(['+','-','0'].includes(e.key))cameraAction({'+':'in','-':'out','0':'home'}[e.key])});
start(interact);
const entry=new URLSearchParams(location.search).get('mode');
const nextCase=cases.findIndex(c=>!db.stars[c.i]);
const firstLesson=!entry||entry==='debut';
reset(firstLesson ? (db.lastPractice??1) : entry==='suite' && db.stars[db.last] && nextCase>=0 ? nextCase : db.last);
if(entry==='fiches')shelf();
if(entry==='doses')startQuiz('number');
if(entry==='bilan')train(true);

if(firstLesson){under='courseList';practice.open(C.i)}
if(entry==='cours')handle('courseList');
if(entry==='theorie')handle('school');
if(entry==='labo')handle('lablist');
if(entry==='synapse')handle('lab:syn');
const labEntry=new URLSearchParams(location.search).get('molecule');
if(entry==='mission'&&Object.hasOwn(book,labEntry))handle('lab:'+labEntry);
