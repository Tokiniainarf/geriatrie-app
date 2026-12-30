import {acteur} from './voix.js';
import {openScope,linkVisit,closeScope} from './auscultation.js';
import {sound} from './dialogues.js';
import {alignDrawer,alignPack} from './shelf-target.js';
import {prescription,prescriptionMiss} from './prescription.js';
import {readingAt} from './pressure-time.js';
import {clockAt,phaseAt} from './timed-gait.js';
import {rooms,views} from './round.js';
import {keepVisits,carried} from './round-revisions.js';
import {synthesis} from './transmissions.js';
import {currentVisit,visitView,historyHtml,questions} from './encounter.js';
import {floorView,timeline,consequence} from './floor-play.js';
import {story,sourcesFloor} from './floor-story.js';
import {limitCard,leafletUrl,palierSteps,dosage} from './paliers.js';
import {testimony,examAnswer} from './instruments.js';
import {visibleTime} from './screen-time.js';
import {sequence,examPlayer} from './exam-film.js';
import {rxMenu,workshop} from './atelier.js';
import {arrows} from './arrows.js';
import {course} from './suite.js';
import {I} from './icons.js';
import {book,sources} from './data.js';
import {med,labels,cabinet,unit,fmt,shortForm} from './armoire.js';
import {links} from './sources.js';
import {topics,q,pour} from './circuit.js';
import {all,ids,groups,byGroup,read,key,today,schedule,days,dayIndex,incomplete} from './programme.js';
import {accepted,scoreKey,writtenCare,materialNames,visitInfo} from './skin-cases.js';
import {isWound as isWoundModel} from './wound-model.js';
import {careView,careError,pressureLabel,careLog,trayBook,scalesBook,careSequence} from './skin-play.js';
import {woundSources} from './skin-plan.js';
import {cartFor,bedsideSequence} from './bedside-tools.js';
import {start,setState,cameraAction,bedside,replay,showCare} from './ward.js';
import {comparaison} from './indices.js';
import {signById,makePlayback,filmAt} from './signs.js';
import {mixer} from './measure.js';
import {prepShot,quantityName} from './preparation.js';
const $=s=>document.querySelector(s),head=$('#head'),panel=$('#panel'),modal=$('#modal'),stage=$('#stage');
const hub=document.createElement('main');hub.id='eHub';stage.after(hub);
document.body.classList.add('sprint');

// Let longer corrections borrow space from the 3D view on small screens.
// The drawer still scrolls for large text and the on-screen keyboard.
function fitScene(){
 if(stage.hidden||document.body.classList.contains('practiceOnly')||innerWidth>850)return;
 const space=Math.floor(stage.clientHeight-panel.scrollHeight-3);
 stage.style.setProperty('--room-available',space+'px');
}
const observer=typeof ResizeObserver==='function'?new ResizeObserver(fitScene):null;
observer?.observe(panel);observer?.observe(stage);
const db=read(),now=today(),params=new URLSearchParams(location.search);
db.start??=now;
let seen=[],labOrder=[],looking=null;
let examStage=0,unmasked=false;
let saved=true,started=false,route='',search='',family=-1,filterType='',state,caseData,s,idx,reply,order=[],mix=0,modeDay,trial=0,master;
let audio,delivery=null,freeMix=false;
function stopDialogue(){
 sound.stopVoice();

}
function speak(text,role){
 stopDialogue();
 if(!db.sound||!text||!caseData||caseData.training||document.hidden||modal.open)return;
 const who=acteur(role,caseData.avatar);
 if(!who)return;
 // La réplique reste lisible même si le réseau coupe. Ne jamais
 // deviner un locuteur à partir des voix disponibles sur l'appareil.
 sound.say(text,caseData.id,who);
}
window.addEventListener('pagehide',stopDialogue);
function updateClock(){
 const paused=document.hidden||modal.open;
 visibleTime.pause(paused);
 for(const a of document.querySelector('.eExam')?.getAnimations?.({subtree:true})||[]){
    if(paused&&a.playState==='running')a.pause();
    else if(!paused&&a.playState==='paused')a.play()
 }
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopDialogue();updateClock()});
modal.addEventListener('close',()=>{if(!modal.open)closeScope();updateClock()});
function openEar(auto=false){
 if(!caseData||modal.open)return;
 stopDialogue();
 const v=visit();
 openScope({show,modal,patient:caseData.patient,caseId:caseData.id,point:caseData.id==='murmur'&&idx===0&&v?.n===2?'RC':undefined,auto:auto&&!!db.sound})
}
function storyAudio(){
 if(caseData?.id!=='floor')return;
 sound.line('floor-'+idx,idx===0&&!reply?'J’ai mal à la hanche…':idx===8&&reply?.ok?story[8].cue:'',t=>speak(t,idx===8?'proche':'patient'))
}
function woundAudio(){
 const line=panel.querySelector('.wVoice')?.textContent?.split('«')[1]?.split('»')[0]?.trim();
 sound.line(caseData.id+'-'+idx+'-'+line,line,t=>speak(t,'patient'))
}
updateClock();
function chime(win=false){
 if(!db.sound||!window.AudioContext||modal.open||sound.speaking||document.hidden)return;
 try{
  audio??=new AudioContext();if(audio.state==='suspended')audio.resume().catch(()=>{});
  (win?[523,659,784]:[440]).forEach((hz,i)=>{
    const at=audio.currentTime+i*.077,osc=audio.createOscillator(),gain=audio.createGain();
    osc.frequency.value=hz;gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(.052,at+.013);gain.gain.exponentialRampToValueAtTime(.0001,at+.22);
    osc.connect(gain);gain.connect(audio.destination);osc.start(at);osc.stop(at+.25)
  });
 }catch{}
}
// Ne remplacer que les clés modifiées depuis notre dernière lecture. Les objets des
// séances en cours restent les mêmes références pour les animations et le formulaire.
let snapshot=JSON.parse(JSON.stringify(db));
function reconcile(){
 const remote=read();
 const updated=(base,here,other,k)=>{
   if(JSON.stringify(base[k])!==JSON.stringify(here[k])||JSON.stringify(here[k])===JSON.stringify(other[k]))return;
   if(Object.hasOwn(other,k))here[k]=other[k];else delete here[k];
 };
 for(const name of new Set([...Object.keys(db),...Object.keys(remote),...Object.keys(snapshot)])){
   if(['runs','done','sessions','miss','copies','scores','doses','pairs','rxCards','signMiss','paliers'].includes(name)){
     const a=snapshot[name]||{},b=db[name]??={},c=remote[name]||{};
     for(const id of new Set([...Object.keys(a),...Object.keys(c)])){
       if(name==='runs'&&state&&b[id]===state&&route.startsWith('play:'))continue;
       updated(a,b,c,id);
     }
   }else updated(snapshot,db,remote,name);
 }
 db.start??=today();
}
const save=()=>{try{reconcile();const data=JSON.stringify(db);localStorage.setItem(key,data);snapshot=JSON.parse(data)}catch{saved=false}};
save();
const esc=v=>String(v).replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
const plain=x=>x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const B=(a,t,c='',extra='')=>`<button type="button" class="${c}" data-cmd="${a}" ${extra}>${t}</button>`;
const glyph=(i,sz=22)=>I(i,sz),tag=t=>`<div class="eTag">${t}</div>`;
const mainBtn=(a,t,ic='play')=>B(a,glyph(ic,19)+t,'ePrimary');
const secondary=(a,t,ic='book')=>B(a,glyph(ic,19)+t,'eSecond');
const externalLink=(url,title)=>`<a class="eSrc" target="_blank" rel="noopener noreferrer" href="${esc(url)}">${esc(title)}</a>`;
const mixup=arr=>{const out=arr.slice();for(let j=out.length-1;j>0;j--){let i=Math.floor(Math.random()*(j+1));[out[j],out[i]]=[out[i],out[j]]}return out};
const progress=(n,total)=>`<div class="eMeter" role="progressbar" aria-valuenow="${n}" aria-valuemin="0" aria-valuemax="${total}"><i style="width:${n/total*100}%"></i></div>`;
const clock=()=>dayIndex(db),number=()=>all.filter(c=>db.done[c.id]).length;
const dayDone=(d,id)=>globalThis.RevisionPath.sessionDone(db,d,id);
const eCount=()=>Object.keys(db.miss).length,homeBtn=()=>B('home',glyph('list',19)+' Thèmes','linkish');
const ehome='../index.html',written=ehome+'?mode=annales';
const welcome=()=>`<a href="${ehome}" class="eBrand">${glyph('logo',19)} Gériatrie</a>`;
function header(title,up,action=homeBtn()){
 head.innerHTML=(up?B(up,`<svg width="20" height="22" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><path d="M15 5l-7 7 7 7"/></svg>${title}`,'eBack'):welcome())+action
}
function show(title,body,close='Fermer'){
 stopDialogue();modal.className='eDialog';modal.innerHTML=`<div class="mHead"><h2>${title}</h2>${B('close',glyph('close'),'ico','aria-label="Fermer"')}</div><div class="mBody">${body}${close?secondary('close',close,'check'):''}</div>`;
 if(!modal.open)modal.showModal();updateClock();modal.scrollTop=0
}
function note(msg){let n=$('#toast');n.textContent=msg;n.className='toast show';clearTimeout(note.timer);note.timer=setTimeout(()=>n.className='toast',2300)}
function page(name,html,up='home',right){
 sound.close();
 document.body.classList.remove('inPlay','mixing','hasResult');stage.hidden=true;hub.hidden=false;header(name,up,right??(up==='home'?welcome():undefined));hub.innerHTML=`<div class="ePage">${html}${saved?'':'<p class="eWarning">Stockage indisponible. Garde cette page ouverte pour conserver ta séance.</p>'}</div>`;hub.scrollTop=0
}
const refTitles={globe:'Collège d’urologie · Rétention aiguë et levée d’obstacle',hypo:'Assurance Maladie · Repérer et corriger une hypoglycémie',dmGuide:'HAS · Diabète de type 2, parcours 2025',metformin:'Notice professionnelle · Metformine',avkUrgent:'HAS · Saignements sous antivitamine K',tcnice:'NICE · Surveillance neurologique',fallsGuide:'HAS · Bilan après chute',tug:'HAS 2024 · Mobilité et chute',depression:'HAS · Épisode dépressif',experts:'Avis d’experts adultes · AFPBN et FondaMental',pse:'HAS · Sédation en soins palliatifs',midRcp:'RCP · Midazolam',guidePse:'HAS · Guide de fin de vie',tnc:'HAS · Bilan cognitif',diagNut:'HAS 2021 · Critères de dénutrition',priseNut:'HAS 2007 · Prise en charge nutritionnelle',refeed:'NICE · Risque de renutrition',braden:'HUG · Échelle de Braden',dress:'Assurance Maladie · Pansements',heelCare:'VA/DoD · Lésion de pression du talon',seps:'HAS 2025 · Sepsis',smal:'Collège de psychiatrie · Syndrome malin'};
const speaker=(r,c=caseData)=>r==='patient'?c.patient.split(' ·')[0]:r==='proche'?'Proche':r==='équipe'?'Équipe':'Examen';
function visit(){
 if(reply?.ok&&s.kind==='exam')return testimony(caseData,s);
 return !reply&&s.entries&&Number.isInteger(looking)?currentVisit(caseData,s,idx,state,looking):null;
}
function startVisit(n){
 if(visit()||reply||seen.includes(n)||!s.entries[n])return;
 seen.push(n);
 looking=n;
 state.collection={step:idx,seen:[...seen],focus:n};
 save();chime();cameraAction('apply:'+n);render();
 const v=visit();
 if(v.line)speak(v.line,v.role);else if(linkVisit(caseData.id,idx,n))openEar(true);
}
function visitAction(cmd,action){
 const v=visit();
 // Old DOM events (including the second tap of a double click) cannot
 // advance a new question, a different zone or another examination.
 if(!v||v.protocol||modal.open||action!==[cmd,idx,v.n,v.k].join(':'))return;
 stopDialogue();
 if(cmd==='ask'){
   if(!v.next)return;
   state.asked??={};state.asked[idx]??={};
   state.asked[idx][v.n]=v.k+1;
   state.collection.focus=v.n;
   save();render();speak(visit().line,visit().role);
   return;
 }
 if(v.next)return;
 looking=null;delete state.collection.focus;
 if(seen.length===s.entries.length)return record(true,v.interview?'Entretien terminé':'Examen terminé',s.why);
 save();render();
 $('#pins button:not(:disabled)')?.focus({preventScroll:true});
}
function renderVisit(c,v){
 const phase='<div class="ePhase"><b>'+(master?'Révision':(idx+1)+' / '+c.steps.length)+' · '+(v.interview?'Entretien':'Examen')+'</b><small>Cas fictif</small></div>'+progress(idx,c.steps.length);
 const scanning=v.scan&&!v.line&&!prefersStill();
 const prompt=scanning?{...v,observation:'Mesure en cours…'}:v;
 const ui=visitView(prompt,{btn:B,glyph,person:c.patient,phase,idx,seen:v.protocol?1:seen.length,total:v.protocol?1:s.entries.length});
 $('#view').classList.remove('examActive');
 $('#view').classList.toggle('atNight',['p3','p10'].includes(c.id)&&!s.frame?.[0]?.includes('matin'));
 $('#world').setAttribute('aria-label',ui.label);
 $('#room').innerHTML=ui.tag;
 $('#feedback').innerHTML=ui.feedback;
 $('#tools').innerHTML=v.line||v.scan?'':B('cam:left','‹','ico','aria-label="Voir le côté gauche de l’image"')+
   B('cam:sweep',glyph('cam',17),'ico','aria-label="Recentrer et revoir l’examen"')+
   B('cam:right','›','ico','aria-label="Voir le côté droit de l’image"');
 $('#hud').innerHTML='';
 panel.innerHTML=v.protocol?badge()+'<div class="examQuote"><b>Question posée</b><p>'+esc(v.question)+'</p></div>'+result():ui.panel;
 if(!v.line&&comparaison(c.id,idx,v.spot)){
   const phase=$('.visitLabel b');if(phase)phase.id='soinPhase';
 }
 if(linkVisit(c.id,idx,v.n))$('.visitCard')?.querySelector('button')?.insertAdjacentHTML('beforebegin',B('stetho',glyph('scope',18)+' Réécouter au stéthoscope','eSecond earFast'));
 if(scanning){
   const report=$('.visitCard p');
   report.setAttribute('aria-busy','true');
   ui.task.shot.onReading=()=>{
    if(!report.isConnected)return;
    report.textContent=v.observation;
    report.setAttribute('aria-busy','false');
    $('#world').setAttribute('aria-label',v.title+'. '+v.observation);
    fitScene()
   }
 }
 if(c.id==='dressing'&&idx===0&&!v.line){
   $('#room').innerHTML='<span class="roomtag">Trochanter <small>'+['Mesure','Berges','Tolérance'][v.n]+'</small></span>'+pressureLabel('sacral',true);
   $('#tools').innerHTML='';
   showCare({id:'inspection:'+v.n,avatar:c.avatar,buttons:'',data:{subject:'cavity'},order:[],blocked:[],chosen:-1,done:false,ok:false,blind:true,
     work:{load:'free',action:['measure','edge',''][v.n],animate:true}});
   fitScene();panel.scrollTop=0;$('#drawer').scrollTop=0;
   $('.visitCard button')?.focus({preventScroll:true});
   return;
 }
 let prior=c.steps.slice(0,idx).reverse().find(x=>x.mood||x.frame);
 setState(c.avatar,s.frame?.[1]||prior?.mood||prior?.frame?.[1]||c.mood,currentVitals());
 const home=inStory()||c.id==='fracture'||c.id==='trauma'&&idx<2||c.id==='stroke'&&idx<4||c.id==='sugar';
 if(inStory())ui.task.scene={index:idx,keys:story[idx].objects,selected:seen,order:labOrder};
 bedside(c.id,idx,'observed',v.spot,'',v.protocol?examStage:0,home,ui.task);
 fitScene();panel.scrollTop=0;$('#drawer').scrollTop=0;
 if(v.protocol)return $('#verdict')?.focus({preventScroll:true});
 $('.visitCard button')?.focus({preventScroll:true});
}
function retrying(){return state.attempt?.step===idx}
function excluded(){return retrying()?state.attempt.failed:[]}
function retry(){
 if(!reply||reply.ok)return;
 // A v311/314 save may have a wrong answer but no attempt record.
 if(!retrying())rememberError(reply.n??s.opts?.indexOf(reply.choice));
 reply=null;state.answer=null;unmasked=true;
 save();render();
 $('.labEntry[aria-pressed="true"], .wProducts button:not(:disabled), .wActions button:not(:disabled), .wStages button:not(:disabled), #pins button:not(:disabled), .eChoice:not(:disabled), .eAmount:not(:disabled), #eMix [data-cmd="more"], #doseInput')?.focus({preventScroll:true});
}
function rememberError(n){
 state.helped=true;
 if(!retrying())state.attempt={step:idx,failed:[],order:[...order],labOrder:[...labOrder]};
 if(delivery?.choices&&n>=1&&n<delivery.choices.length&&!excluded().includes(n))state.attempt.failed.push(n);
 if(s.opts&&n>=1&&n<s.opts.length&&!accepted(s,n)&&!excluded().includes(n))state.attempt.failed.push(n);
}
function collect(){
 if(s.entries){
  const interview=s.kind==='interview';
  const legend=interview?'':`<ol class="zoneLegend">${s.entries.map(([,label],i)=>seen.includes(i)?'':'<li value="'+(i+1)+'">'+label+'</li>').join('')}</ol>`;
  return `<div class="eStep eCollect">${seen.length?'':situation()}<h1>${s.ask}</h1>
   ${legend}
   ${seen.length===s.entries.length?mainBtn('collected','Consigner les observations','check'):`<div class="orderCount">${seen.length} / ${s.entries.length} · ${interview?'Choisis les questions dans la scène':'Glisse la loupe ou touche un repère'}</div>`}</div>`
 }
 return ''
}
function selectedGroups(){return seen.map(k=>s.items[k]).join(' · ')}
function submitLab(){
 if(!s.items||seen.length!==s.count||reply||examMovie)return;
 if(new Set(seen).size!==s.count||seen.some(i=>i<0||i>=s.count))return record(false,selectedGroups(),'');
 return playRound()
}
function requestLab(c,focus){
 const world=$('#world'),previous=$('.labGrid')?.scrollTop||0;
 const name=c.patient.split(' ·')[0],full=seen.length===s.count;
 const status=seen.length+' / '+s.count;
 const note=full?'Retire un groupe pour le remplacer.':'La demande part au dernier choix.';
 const slots=labOrder.map(i=>{
   const active=seen.includes(i);
   const attrs='aria-pressed="'+active+'" aria-describedby="labTask"'+(reply?' disabled':'');
   return B('lab:'+i,'<i aria-hidden="true">'+(active?'✓':'')+'</i><span>'+esc(s.items[i])+'</span>','labEntry',attrs)
 }).join('');
 const board='<section class="labSheet"><div class="labRibbon"><b>'+esc(name)+' · Bilan</b><strong role="status" aria-atomic="true">'+status+'</strong></div>'+
   '<div class="labGrid" role="group" aria-labelledby="labTask">'+slots+'</div></section>';
 $('#view').classList.add('requisition');
 $('#view').classList.remove('examActive','atNight');
 $('#hud').innerHTML=$('#tools').innerHTML=$('#feedback').innerHTML=$('#room').innerHTML='';
 world.setAttribute('aria-label','Bon d’examens de '+name+'. '+s.ask);world.tabIndex=-1;
 panel.innerHTML=badge()+(reply?'<div id="labTask" class="labPrompt">'+esc(s.ask)+'</div>'+result():
  '<section class="eStep labQuestion" id="labQ"><h1 id="labTask">'+esc(s.ask)+'</h1>'+
    (s.context?'<p>'+esc(s.context)+'</p>':'')+'<p class="labNotice" role="status">'+note+'</p></section>');
 setState(c.avatar,c.mood,currentVitals());
 const round={role:'bonExamen',patient:name,place:'lit',text:s.ask,n:seen.length,count:s.count,still:true};
 bedside(c.id,idx,'round',round.role,board,0,false,{round});
 fitScene();
 if(reply){panel.scrollTop=0;$('#drawer').scrollTop=0;$('#verdict')?.focus({preventScroll:true});return}
 if(Number.isInteger(focus)){
  $('.labGrid').scrollTop=previous;
  $('[data-cmd="lab:'+focus+'"]')?.focus({preventScroll:true})
 }else{
   panel.scrollTop=0;$('#drawer').scrollTop=0;
   world.focus({preventScroll:true})
 }
}
function exploreAction(cmd,i){
 if(visit()||reply||examMovie||!(s.items||s.entries)||inStory()&&cmd!=='collected')return;
 if(cmd==='collected'&&s.entries&&seen.length===s.entries.length)return record(true,s.kind==='interview'?'Entretien terminé':'Examen terminé',s.why);
 if(cmd==='lab'&&s.items?.[i]){
   if(seen.includes(i))seen=seen.filter(x=>x!==i);
   else if(seen.length>=s.count)return note('Retire un examen avant d’en choisir un autre.');
   else seen.push(i);
   state.collection={step:idx,seen:[...seen],order:[...labOrder]};
   if(seen.length===s.count)return submitLab();
   save();return requestLab(caseData,i)
 }
 if(cmd==='observe'&&s.entries?.[i])return startVisit(i)
}
function findings(c,completed){
 let parts=[];
 for(let [j,x] of c.steps.entries()){
  if(j>idx)break;
  const done=completed.includes(x);
  if(x.entries)for(let [n,e] of x.entries.entries()){
    if(j===idx&&n===looking&&$('.visitCard [aria-busy="true"]'))continue;
    if(done||(j===idx&&seen.includes(n)))parts.push('<b>'+(x.kind==='interview'?speaker(e[0]):e[1])+'</b> '+e[2]);
  }
  if(done&&x.kind==='exam'){const t=testimony(c,x);if(t)parts.push('<b>'+t.name+'</b> · '+t.question+'<br>« '+t.line+' »')}
  if(x.round)parts.push('<b>'+esc(x.round.at)+'</b> '+esc(x.round.cue));
  if(x.event&&done)parts.push((x.items?'<b>Résultats</b> ':'')+x.event);
 }
 return parts.map(x=>'<div class="eMath">'+x+'</div>').join('');
}
function device(){
 if(s.pump)return '<div class="pumpRead"><span>PSE · IV<br><small>SIMULATION</small></span><b>― , ― mL/h</b><i></i></div>';
 if(!s.wound)return '';
 const [fill,bg,n]=({pink:['#c74955','#fcc4b2',3],flat:['#f28a88','#ffdbbc',1],wet:['#ae4345','#efb78e',8],dry:['#c99943','#f1be9e',0]})[s.wound];
 return `<svg class="skinRead" viewBox="0 0 284 76" role="img" aria-label="Schéma de plaie, humidité et fond simulés"><rect width="284" height="76" rx="14" fill="${bg}"/><path d="M56 19Q86 3 114 23T139 51Q129 69 92 61T53 52Q37 33 56 19" fill="${fill}" stroke="#fff4" stroke-width="8"/>${Array.from({length:n},(_,i)=>`<path fill="#fff9" d="M${59+i*10} ${i%2?27:35}q-8 12 0 12t0 -12"/>`).join('')}<text x="177" y="41" fill="#613328" font-weight="700" font-size="12">Schéma</text></svg>`;
}

function resources(c,shownUrl='',through=Infinity){
 // Les scénarios sont fictifs. Conserver les références cliniques une seule fois.
 const refs=new Map();
 // Une référence peut rester consultable sans inscrire dans son titre
 // la spécialité ou la substance de la question suivante.
 const hideName=c.steps?.some((q,i)=>i>through&&(q.kind==='select'||q.kind==='pick'));
 function add(url,title){
  if(hideName&&url?.includes('base-donnees-publique.medicaments.gouv.fr/'))title='RCP · produit étudié';
  if(url&&url!==shownUrl)refs.set(url,title||new URL(url).hostname.replace('www.',''));
 }
 if(c.steps?.[through]?.kind==='name'){
  const product=med[c.steps[through].drug];
  if(product)add(product.url,'RCP · '+product.brand);
 }
 for(const [label,url] of c.roundSources||[])add(url,label);
 for(const [label,url] of c.labSources||[])add(url,label);
 if(c.calculationSource)add(c.calculationSource[1],c.calculationSource[0]);
 if(c.id==='floor'){
  for(const [title,url] of Object.values(sourcesFloor))add(url,title);
 }else for(const key of [c.source,...(c.refs||[])])add(links[key],refTitles[key]);
 for(const id of [...(c.drugs||[]),c.drug])if(med[id])add(med[id].url,'RCP · '+med[id].brand);
 if(['strength','fear','frail','bmi'].includes(c.id)){
  add(links.consensus,'Consensus européen · EWGSOP2');
  add(links.correction,'Correction du seuil chez la femme');
 }
 if(c.id==='fracture'){
  add(links.hip,'Imagerie de hanche · NICE');
  add(links.orthoHas,'Orthogériatrie · HAS');
 }
 if(['fracture','trauma','wardfall'].includes(c.id)){
   for(const [title,url] of [sourcesFloor.tcl,sourcesFloor.tete])add(url,title);
 }
 if(c.id==='trauma'){
  add('https://www.nice.org.uk/guidance/ng232/chapter/recommendations','NICE NG232 · Surveillance et aggravation neurologique');
  add('https://www.ncbi.nlm.nih.gov/books/NBK554351/','NCBI Bookshelf · Repères anatomiques en traumatologie crânienne')
 }
 if(c.id==='stroke')add('https://www.ncbi.nlm.nih.gov/books/NBK27374/','NCBI Bookshelf · Anatomie de l’artère cérébrale moyenne');
 if(['dressing','heel'].includes(c.id)){
   add('https://www.internationalguideline.com/heels','International Guideline 2025 · Mise en décharge des talons');
 }
 if(c.group==='skin'){
   for(const [label,url] of woundSources)add(url,label);
   add('https://www.internationalguideline.com/skincare','International Guideline · Protéger la peau des pressions et de l’humidité');
   add('https://www.has-sante.fr/jcms/c_737112/fr/les-pansements-indications-et-utilisations-recommandees-fiche-buts#page=2','HAS · Composition et indications des pansements');
   add('https://www.has-sante.fr/upload/docs/evamed/CNEDIMTS-7852_URGOTUL_07%20octobre%202025_7852_avis.pdf#page=9','HAS, CNEDiMTS 2025 · Familles de pansements selon la plaie');
   add('https://pmc.ncbi.nlm.nih.gov/articles/PMC11403384/','WHS · Infection osseuse, talon et milieu de cicatrisation, recommandations 3.7 à 3.9 et 5');
 }
 if(c.id==='dressing'){
   add('https://www.coloplastprofessional.fr/globalassets/hcp/pdf-file/v2/fr/wound-care/products/ifu-biatain-alginate.pdf#page=1','Notice d’alginate · Exemple de comblement d’une cavité sans tasser');
   add('https://www.oxfordhealth.nhs.uk/wp-content/uploads/sites/51/2024/09/VAC-Picture-Framing-Liner.pdf#page=3','Oxford Health NHS · Protection des structures exposées dans un protocole spécialisé de pression négative');
 }
 if(c.group==='skin'){
   add('https://www.nice.org.uk/guidance/cg179/chapter/recommendations','NICE CG179 · Positionnement, massage et signes d’infection');
 }
 if(['heat','sip','weight','plate'].includes(c.id)){
   add('https://www.espen.org/files/ESPEN-Guidelines/ESPEN_practical_guideline_Clinical_nutrition_and_hydration_in_geriatrics.pdf#page=23','ESPEN 2022 · Nutrition, aide à la prise de boissons et hydratation');
 }
 if(['plate','swallow'].includes(c.id)){
   add('https://www.has-sante.fr/upload/docs/application/pdf/2025-10/dir2/avc_-_guide_du_parcours_de_sante.pdf#page=40','HAS 2025 · Déglutition et reprise orale après AVC');
 }
 if(c.id==='swallow'){
   add('https://www.omedit-normandie.fr/media-files/7508/plaquette_comprimes_ecrases.pdf#page=2','OMéDIT Normandie · Formes à libération modifiée et écrasement');
 }
 if(['sugar','low'].includes(c.id)){
   add('https://doi.org/10.2337/dc26-S006','American Diabetes Association 2026 · Resucrage et contrôle glycémique');
 }
 if(c.id==='footDM'){
   add('https://iwgdfguidelines.org/wp-content/uploads/2023/07/IWGDF-Guidelines-2023.pdf#page=26','IWGDF · Plaie, sensibilité et décharge du pied');
   add('https://www.idsociety.org/practice-guideline/diabetic-foot-infections','IWGDF et IDSA · Diagnostic et traitement des infections du pied');
 }
 if(c.id==='fracture')add(sourcesFloor.pouls[1],sourcesFloor.pouls[0]);
 if(['pe','p12','stand'].includes(c.id))add('https://www.assurance-maladie.ameli.fr/sites/default/files/Documents/guide-releve-automesure-tensionnelle.pdf#page=1','Assurance Maladie · Position du brassard de bras');
 if(['sepsis','loss'].includes(c.id))add('https://www.resus.org.uk/library/abcde-approach','Resuscitation Council UK · Circulation et recoloration cutanée');
 if(c.id==='stand')add('https://www.sfhta.eu/wp-content/uploads/2012/07/Consensus_d_experts_decembre_2014_SFHTA.pdf#page=2','SFHTA · Mesure en orthostatisme');
 if(c.id==='patch')add('https://www.ema.europa.eu/en/documents/product-information/exelon-epar-product-information_en.pdf#page=117','EMA · Exelon, dispositifs transdermiques');
 if(['p0','p1','quiet','anti','mixed','kidney'].includes(c.id))add('https://www.has-sante.fr/jcms/c_819663/fr/confusion-aigue-chez-la-personne-agee-recommandations#page=13','HAS · Confusion aiguë, facteurs déclenchants et rétention urinaire');
 if(['p2','p6','p8'].includes(c.id))add('https://www.has-sante.fr/upload/docs/application/pdf/2017-10/depression_adulte_fiche_de_synthese_pec.pdf','HAS · Épisode dépressif caractérisé, traitement et suivi');
 if(c.id==='resist')add('https://pmc.ncbi.nlm.nih.gov/articles/PMC6712810/','Consensus français d’experts · Dépression résistante de l’adulte, conditions d’association');
 if(c.id==='p0')add('https://www.has-sante.fr/jcms/c_819687/fr/recommandation-maladie-d-alzheimer-troubles-du-comportement-perturbateurs','HAS · Troubles du comportement, démarche et réévaluation des traitements');
 if(['kidney','metformin'].includes(c.id))add('https://kdigo.org/wp-content/uploads/2019/01/KDIGO-2012-AKI-Guideline-English.pdf#page=22','KDIGO · Critères de classement des atteintes rénales aiguës, tableau 2');
 if(c.id==='frail')add('https://doi.org/10.1093/gerona/56.3.M146','Fried et coll. · Phénotype de fragilité physique');
 if(c.id==='mixed')add('https://www.has-sante.fr/jcms/c_819563/fr/confusion-aigue-chez-la-personne-agee-argumentaire','HAS · Repérage et critères de la confusion aiguë');
 if(c.id==='potassium')add(sourcesFloor.potassium[1],sourcesFloor.potassium[0]);
 if(c.id==='stroke')add('https://www.has-sante.fr/upload/docs/application/pdf/2025-10/dir2/avc_-_guide_du_parcours_de_sante.pdf#page=21','HAS · Alerte et parcours AVC, 2025');
 if(['dressing','sacrum','heel'].includes(c.id)){
   add('https://www.internationalguideline.com/classification','EPUAP, NPIAP et PPPIA · Classification des lésions de pression');
   add('https://npiap.com/resource/resmgr/online_store/npiap_pressure_injury_stages.pdf#page=1','NPIAP · Tissus visibles et stades des lésions de pression');
 }
 if(['agitation','comfort','dressing'].includes(c.id))add('https://www.has-sante.fr/jcms/c_267238/fr/douleur-du-sujet-age-avec-troubles-de-la-communication-verbale-rapport-complet-pdf#page=23','HAS · Douleur et troubles de la communication');
 if(c.id==='lung')add('https://www.ameli.fr/assure/sante/themes/essoufflement-recent/je-suis-brutalement-essouffle-et-j-ai-du-mal-respirer-que-faire','Assurance Maladie · Signes de détresse respiratoire');
 if(c.id==='heel'){
   add('https://www.internationalguideline.com/assessment','International Guideline · Évaluation de la peau et blanchiment');
   add('https://pmc.ncbi.nlm.nih.gov/articles/PMC12596630/','Lésions de pression · Traitement local et protection des phlyctènes intactes');
 }
 return refs.size?`<details class="eFold"><summary>Références cliniques</summary>${Array.from(refs,([url,title])=>externalLink(url,title)).join('')}</details>`:'';
}
const courseLink=(c,d,force=false)=>'play:'+c.id+(Number.isInteger(d)?':'+d:'')+(force?':new':'');
function caseRow(c,d){
 let v=db.done[c.id],run=db.runs[c.id],isDay=Number.isInteger(d),done=isDay?dayDone(d,c.id):v;
 return B(courseLink(c,d),`<span class="eDisc ${done?'ok':''}">${glyph(done?'check':run?'time':'play',19)}</span><span class="eName"><b>${c.title}</b><small>${c.patient} · ${c.steps.length} étapes</small>${run?progress(run.i,c.steps.length):''}</span><small class="eBadge">${run?'Reprendre':done?'Fait':'Jouer'}</small>`,'eRow')
}
function themeTile(k){
 let [name,icon]=topics[k],rows=byGroup(k),passed=rows.filter(c=>db.done[c.id]).length;
 return B('topic:'+k,`<i>${glyph(icon,25)}</i><b>${name}</b><small>${passed?passed+' / '+rows.length+' faits':rows.length+' cas'}</small>`,'eTile t-'+k)
}
let signScene=null;
// Une animation apporte un élément clinique au moment où il sert à la décision.
// Le cas conserve sa consigne, son identifiant, son score et sa reprise habituels.
function endFilm(){
 if(!signScene)return;
 signScene.player.playing=false;
 signScene=null;
 document.body.classList.remove('observing');
 $('#world').classList.remove('signTap');
 $('#world').setAttribute('aria-label','Chambre 3D, faire glisser pour tourner la vue');
}
function animateDecision(sign){
 // La première faiblesse est spontanée. Le test simultané des deux bras
 // ne commence qu'après l'appel, à la demande du médecin régulateur.
 if(sign.id==='stroke')sign={...sign,description:'Éloi essaie de lever le bras droit. La main retombe près de son genou. Il n’arrive plus à s’exprimer.'};
 const id=sign.id,reduced=!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 document.body.classList.add('observing');
 $('#world').classList.toggle('signTap',id==='stroke'||sign.focus==='breath');
 $('#world').setAttribute('aria-label',sign.label+' · scène du cas. Description disponible avec la question.');
 $('#hud').innerHTML='<div class="sceneClock"></div>'+(sign.focus==='breath'?B('countBreath','+ 1 cycle · <b aria-live="polite">0</b>','countBreath'):'');
 const step=panel.querySelector('.eStep');
 step.insertAdjacentHTML('afterbegin',`<div class="tape"><button type="button" class="tapePlay" data-cmd="signToggle"></button>
 <input id="signSeek" type="range" min="0" max="1000" step="1" value="0" aria-label="Position dans la scène">
 ${B('signReplay','↺','tapeReplay','aria-label="Rejouer la scène"')}</div>
 <details class="signAlt" ${reduced?'open':''}><summary aria-label="Description de la scène">Texte</summary><p>${sign.description}</p></details>`);
 const seek=$('#signSeek'),toggle=$('.tapePlay'),clock=$('.sceneClock');
 // La mesure a déjà été montrée par le geste. Figer son résultat ici
 // et conserver la possibilité de revoir la séquence à la demande.
 const measured=(id==='strength'&&s===caseData.steps[6]||id==='p11'&&idx===1)&&caseData.steps[idx-1]?.kind==='exam';
 const player=makePlayback(sign,reduced||measured,p=>{
   seek.value=Math.round(p.fraction*1000);
   const name=p.playing?'Pause':p.fraction===1?'Revoir':'Lecture';
   if(toggle.textContent!==name)toggle.textContent=name;
   const time=sign.seconds||sign.duration,stamp=(time*p.fraction).toFixed(2).replace('.',',');
   const caption=id==='memory'?(p.fraction<.29||p.fraction>.67?'« Quel jour déjà ? »':'« Mercredi. »'):
     id==='swallow'&&p.fraction>.21&&p.fraction<.53?'Toux':
     id==='agitation'&&p.fraction>.27&&p.fraction<.89?'« Laissez-moi sortir ! »':
     sign.seconds?stamp+' s'+(id==='p11'?' · ×2':id==='strength'?' · 4 m':''):(id==='quiet'&&p.fraction>.18&&p.fraction<.6?'« Décembre… novembre… »':p.playing?'En cours':p.fraction===1?'Fin de la scène':'En pause');
   seek.setAttribute('aria-valuetext',stamp+' secondes');
   if(clock.textContent!==caption)clock.textContent=caption;
 });
 player.seek(player.fraction);
 seek.oninput=()=>{player.playing=false;player.seek(+seek.value/1000)};
 if(id==='stroke')player.spontaneous=true;
 signScene={player,sign,cycles:0};
 return {player}
}

const path=globalThis.RevisionPath;
const reviewHref=i=>ehome+'?fiche='+path.chapters[i]+'&amp;rappel=1&amp;jour='+i;
const reviewButton=(i,cls='ePrimary')=>`<a class="${cls} recallLink" href="${reviewHref(i)}">${glyph('book',18)} Faire le rappel</a>`;
function home(){
 let d=clock(),next=incomplete(db,d),k=ids[db.last],resume=k&&db.runs[k.id]?k:null;
 let launch=resume?courseLink(resume,db.runs[resume.id].day):next?courseLink(next,d):'plan';
 const review=!resume&&!next&&!path.recalled(d);
 let caption=resume?resume.title:next?next.title:review?'Place au rappel':'Séance terminée';
 page('',`<div class="eCover">
 ${tag('Objectif EVC · Jour '+(d+1)+' / 30')}<h1>${caption}</h1>
 <p>${resume?'Reprends à la décision '+(db.runs[resume.id].i+1):next?'Aujourd’hui · '+(schedule(db,d).filter(c=>dayDone(d,c.id)).length?'1 cas restant':'2 cas'):review?'Deux cas terminés. Une question pour finir ta garde.':'Retrouve les jours à venir.'}</p>
 ${review?reviewButton(d,'eGo'):B(launch,glyph('play',18)+(resume?'Reprendre':next?'Jouer le cas':'Mon programme'),'eGo')}</div>
 ${B('topic:psy',glyph('pill',21)+'<span><b>Psychotropes et morphine</b><small>Cartes, prescriptions et titration</small></span>'+glyph('play',17),'trainBar')}
 <div class="eSection"><h2>Choisis un thème</h2>${launch==='plan'&&!review?'':B('plan','Plan 30 jours','linkish')}</div>
 <div class="eGrid">${[...groups,'psy'].map(themeTile).join('')}</div>
 <p class="eInfo">${number()} / ${all.length} cas fictifs terminés</p>
 <p class="eInfo">Voix de synthèse générées par IA · <a href="credits-3d.txt" target="_blank" rel="noopener">Crédits et sons</a> · <a href="https://runway.com/" target="_blank" rel="noopener">Powered by Runway</a></p>
 <div class="eSection">${B('method','Mode d’emploi','linkish')}<a class="linkish" href="${written}">Annales ↗</a></div>`,null,B('bilan',glyph('target',19)+(eCount()?' Bilan · '+eCount()+' à revoir':' Mon bilan'),'eTop'))
}
function topicPage(k){
 let [title,ic,intro]=topics[k],P=k==='psy',rows=byGroup(k);
 const cards=list=>`<div class="eRows">${list.map(c=>caseRow(c)).join('')}</div>`;
 if(k==='skin')rows=[ids.heel,ids.dressing];
 let list=P?`
 <a class="eSrc" href="../index.html?mode=meds">Médicaments · toutes les familles →</a>
 ${[['Ajustement, associations et PSE',['adjust','resist','pump']],['Confusion et agitation',['haldrop','p0','p7','p12','p13']],['Anxiété, sommeil et chutes',['p4','bottle','p3','p10','p11','withdraw']],['Dépression et humeur',['mood','p2','p6','p8','p5','p9']],['Ordonnance et vigilance',['anti','patch']]].map(([label,seq])=>`<h2 class="eSub">${label}</h2>${cards(seq.map(x=>ids[x]))}`).join('')}`:cards(rows);
 page('Thèmes',`<div class="eTitle">${P?tag('Jeux de pharmacologie'):tag(rows.length+' cas · '+rows.filter(c=>db.done[c.id]).length+' terminés')}<h1>${P?'Psychotropes et morphine':title}</h1>${P?'':'<p>'+intro+'</p>'}</div>${P?rxMenu({B,glyph,db}):''}<details class="eFold eLesson"><summary>${glyph('book',19)} Leçon en 1 minute</summary>${course[k].map((t,i)=>'<p><b>'+['Reconnaître','Agir','Éviter le piège'][i]+'</b><br>'+t+'</p>').join('')}</details>${P?`<div class="eSection"><h2>Cas cliniques</h2>${tag(rows.filter(c=>db.done[c.id]).length+" / "+rows.length+" terminés")}</div>`:""}<div class="blindLine"><span>Réfléchir avant les choix</span>${B('blind',db.blind?'Activé':'Désactivé','toggleBlind','aria-pressed="'+!!db.blind+'"')}</div>${list}
 ${k==='skin'&&db.runs.sacrum?secondary('play:sacrum','Reprendre ma sauvegarde du sacrum','time'):''}
 ${k==='skin'&&db.done.sacrum?secondary('finish:sacrum','Bilan précédent du sacrum','book'):''}
 ${k==='skin'?secondary('wBook','Les 9 produits du chariot','book')+secondary('wScales','Échelles et suivi','book')+'<a class="eSrc" href="../index.html?chapitre=ch13">Comparer les stades dans le chapitre 13</a>':''}
 ${P?'<details class="eFold"><summary>Approfondir si besoin</summary><p>Le parcours détaillé utilise le vocabulaire des récepteurs.</p><a class="eSrc" href="?mode=theorie">Cours de pharmacologie avancée</a><a class="eSrc" href="?mode=labo">Laboratoire 3D détaillé</a></details>':''}`,'home',B('bilan',glyph('target',19)+' Bilan','linkish'))
}
function plan(){
 const stats=globalThis.RevisionPath.stats();
 const {countdown,previous}=globalThis.RevisionPath.calendar(db);
 const pending=previous[0];
 const record=path.read();
 const completed=days.reduce((sum,[,a,b],i)=>sum+Number(dayDone(i,a))+Number(dayDone(i,b))+Number(path.recalled(i,record)),0);
 let j=clock(),exam=db.exam?new Date(db.exam*864e5).toISOString().slice(0,10):'';
 page('Thèmes',`<div class="eTitle">${tag(completed+' / 90 étapes')}<h1>Mon mois EVC${countdown?' · '+countdown:''}</h1>
 <p>Deux cas et un rappel par jour. Reprends tes erreurs à ton rythme.</p><p class="chain">${stats.total} XP${stats.streak?' · '+stats.streak+(stats.streak>1?' jours de suite':' jour actif'):''}</p>${progress(completed,90)}</div>
 <details class="eFold"><summary>${exam?'Échéance personnelle · '+exam.split('-').reverse().join('/'):'Ajuster à ma date d’examen'}</summary><p>Sans date, le programme commence à la première ouverture. La date personnelle place le jour 30 la veille de ton examen. Tous les cas restent accessibles.</p><label>Date de mon épreuve <input type="date" id="exam" value="${exam}"></label>${B('date','Enregistrer','eSecond')+B('noDate','Revenir au calendrier initial','linkish')}</details>
 ${incomplete(db,j)?mainBtn(courseLink(incomplete(db,j),j),'Jouer · '+incomplete(db,j).title):path.recalled(j,record)?mainBtn('home','Autres thèmes'):reviewButton(j)}
 ${pending?secondary(courseLink(ids[pending.id],pending.day),'Rattraper · J'+(pending.day+1)+' · '+ids[pending.id].title,'time'):''}
 ${eCount()?secondary('bilan','Revoir mes erreurs · '+eCount(),'target'):''}
 <div class="dayPath">${days.map(([title],i)=>{
  const cases=schedule(db,i),reviewed=path.recalled(i,record),n=cases.filter(c=>dayDone(i,c.id)).length+Number(reviewed);
  return `<details class="eDay ${n===3?'cleared':''}" ${j===i?'open aria-current="step"':''}><summary><small>J${i+1}</small>${title}<span>${n}/3</span></summary>${cases.map(c=>caseRow(c,i)).join('')}<a class="dayRecall" href="${reviewHref(i)}">${reviewed?`✓ Rappel effectué · Revoir`:`Rappel`} · Fiche ${path.chapters[i]} →</a></details>`
 }).join('')}</div>`)
}
function bilan(){
 let entries=Object.entries(db.miss).sort((a,b)=>a[1].due-b[1].due);
 page('Thèmes',`<div class="eTitle">${tag('Sur cet appareil')}<h1>Mon bilan</h1><p>${number()} cas terminés sur ${all.length} · ${Object.keys(db.doses).length} préparations réussies sur ${cabinet.length}.</p>${progress(number(),all.length)}</div><h2 class="eSub">À retravailler · ${entries.length}</h2>
 ${entries.length?'<p>Refais la décision sans aide pour la retirer. Après une erreur, reviens dès le lendemain.</p>'+entries.map(([key,r])=>B('review:'+key,`<span class="eName"><b>${r.title}</b><small>${r.txt}</small></span><i class="eBadge">${r.due<=today()?'À revoir':'Demain'}</i>`,'eRow')).join(''):'<p>Tu retrouveras ici les décisions manquées ou prises avec un indice.</p>'}
 <h2 class="eSub">Mes réponses aux cas</h2>${Object.keys(db.copies).filter(id=>ids[id]).map(id=>B('copy:'+id,ids[id].title+' · '+(db.copies[id].done?db.copies[id].n+'/3':'Brouillon'),'eSecond')).join('')||'<p>À la fin de chaque cas, compare ta réponse à trois idées clés.</p>'}
 ${db.past?'<p>Ancienne version · '+db.past+' cas validés. Les nouveaux parcours sont comptés séparément.</p>':''}${secondary('plan','Plan 30 jours','time')}`)
}
function method(){
 show('Comment réviser ?',`<p>1. Choisis un thème, puis un patient.</p><p>2. Essaie une décision. Lis le résultat et avance à ton rythme. Le rappel ne bloque pas la suite.</p><p>3. Écris ta réponse en trois lignes. Le bilan conserve les points à retravailler sur cet appareil.</p>
 <h3>Cadre pédagogique</h3><p>Les patients et les mesures sont fictifs. L’animation montre une évolution possible. Ce jeu ne prédit aucun effet individuel. Les calculs ne valent pas prescription. Vérifier la présentation, l’indication, le terrain et le résumé des caractéristiques du produit (RCP) en vigueur.</p>${sources.map(([t,u])=>externalLink(u,t)).join('')}`)
}

function shelf(dose=false){
 page('Psychotropes',`<div class="eTitle">${tag(dose?'Atelier de calcul':'49 psychotropes · 6 traitements associés')}<h1>${dose?'Préparer une dose':'Psychotropes et traitements associés'}</h1>
 <p>${dose?'Lis la forme exacte, puis prépare la quantité demandée. Exercice de calcul sans administration.':'Recherche une marque ou sa substance active (DCI). Ouvre la fiche pour voir l’effet et le risque à retenir.'}</p></div>
 ${secondary('paliers','Défi · Paliers et doses maximales','rx')}
 <div class="eSearch"><input type="search" autocomplete="off" placeholder="Nom, DCI ou risque…" aria-label="Rechercher un médicament" id="searchDrug">
 <select aria-label="${dose?'Présentation':'Famille'}" id="family"><option value="">${dose?'Toutes les formes':'Toutes les familles'}</option>${(dose?['Gouttes','Comprimés','Gélules','Seringue ou pipette','Patch']:labels).map((s,i)=>`<option value="${i}">${s}</option>`).join('')}</select></div>
 ${dose?`<div class="eShortcuts">${['hal','zol','ris','bro'].map(id=>B('calc:'+id,med[id].brand,'eTop')).join('')}</div>`:''}<div id="catalog"></div>`,'topic:psy',B(dose?'shelf':'doses',glyph(dose?'book':'rx',18)+(dose?'Fiches du thème':'Doses'),'linkish'));
 $('#searchDrug').value=search;$('#family').value=dose?filterType:family<0?'':String(family);catalog(dose)
}
function catalog(dose){
 const found=cabinet.filter(m=>(dose?filterType===''||[['gt','ser'],['cp'],['gel'],['ml','pip','ser'],['patch']][+filterType].includes(m.type):family<0||m.f===family)&&plain([m.brand,m.dci,m.risk,m.ind,m.detail,m.effect,m.form,...dosage[m.id],labels[m.f]].join(' ')).includes(plain(search.trim())));
 $('#catalog').innerHTML=labels.map((f,i)=>{
 let list=found.filter(m=>m.f===i);
 if(!list.length)return '';
 return `<h2 class="eSub">${f} <small>${list.length}</small></h2><div class="eRows">${list.map(m=>B((dose?'calc:':'drug:')+m.id,`<i class="eDisc" style="color:${m.color};background:${m.color}15">${glyph(dose&&db.doses[m.id]?'check':['gt','ml','pip','ser'].includes(m.type)?'drop':'pill')}</i><span class="eName"><b>${m.dci} <em>· ${m.brand}</em></b><small>${dose?m.form:m.risk}</small></span>${glyph(dose?'play':'book',18)}`,'eRow')).join('')}</div>`
 }).join('')||'<p>Aucun résultat. Essaie une autre orthographe ou change de filtre.</p>'
}
function drug(id){
 const m=med[id];let related=all.filter(c=>(c.drug===id||c.drugs?.includes(id))&&c.group==='psy');
 page('Médicaments',`<div class="eTitle">${tag(labels[m.f])}<h1>${m.brand} · ${m.dci}</h1><p>${m.ind}</p></div>
 <section class="eBlock"><h3>Effet à retenir</h3><p>${m.effect}</p><div class="eWarning"><b>À surveiller</b><br>${m.risk}</div>
 <h3>${m.form}</h3>${limitCard(m)}<details class="eFold"><summary>Forme et précautions</summary><p>${m.detail}</p>${m.warn?'<p>'+m.warn+'</p>':''}</details>${shortForm(m)!==m.form?'<div class="eMath">'+shortForm(m)+'</div>':''}
 ${secondary('posologie:'+id,'Cartes de posologie','book')}${mainBtn('calc:'+id,'Faire le calcul','rx')}<p class="eInfo">Exemple chiffré de conversion. La dose doit toujours être individualisée.</p>
 ${leafletUrl(m)===m.url?'':externalLink(m.url,'Résumé du produit · France')}</section>
 ${related.map(c=>caseRow(c)).join('')}${book[id]?`<details class="eFold"><summary>Explication avancée facultative</summary><a class="eSrc" href="?mode=mission&molecule=${id}">Voir le mécanisme détaillé en 3D</a></details>`:''}`,'shelf')
}
function levels(single){
 const pool=single?[single]:mixup(palierSteps).sort((a,b)=>Number(!!db.paliers?.[a.level])-Number(!!db.paliers?.[b.level])).slice(0,6);
 return {id:'paliers',group:'psy',title:'Adapter la dose',patient:'Consultations indépendantes',training:true,steps:pool.map(s=>({...s,context:med[s.drug].brand+' · '+med[s.drug].dci+' — '+s.context}))}
}
function startReview(mid){
 let m=med[mid];return {id:'calc-'+mid,patient:m.brand,group:'psy',title:m.dci,steps:[pour(m)],drug:mid,v:[78,130,70,97,37],mood:'calm',avatar:2,brief:'Calcul sur une ordonnance fictive. Aucune administration.',training:true}
}
function nameQuiz(){
 let pool=mixup(cabinet.filter(m=>m.f!==5)).slice(0,6);
 return {id:'recall',group:'psy',title:'Marques et DCI',patient:'Défi de mémoire',training:true,steps:pool.map((m,i)=>{
 let others=mixup(cabinet.filter(x=>x.f===m.f&&x.id!==m.id)).slice(0,2);
 const which=i%2?'brand':'dci';
 return q(i%2?'Quelle marque contient '+m.dci.toLowerCase()+' ?':'Quelle substance contient '+m.brand+' ?',m[which],...others.map(a=>a[which]),m.brand+' contient '+m.dci.toLowerCase()+'. '+m.risk+'.',labels[m.f]+' · '+m.effect,{drug:m.id,kind:'name',feedback:[m,...others].map(a=>a.brand+' contient '+a.dci.toLowerCase()+'.')})
 })}
}
// Une ancienne réponse sur une radiographie négative n'est jamais présentée
// comme un choix de prothèse. La prochaine nouvelle partie adopte le cas révisé.
function previousHip(c){
 return {...c,occultHip:true,steps:[...c.beforeHip,...c.steps.slice(c.beforeHip.length)]}
}
function play(c,d,restart=false,revisit){
 const run=!restart&&!revisit&&db.runs[c.id];
 if(c.beforeHip&&(run?.occultHip||revisit&&db.miss[revisit.key]?.occultHip))c=previousHip(c);
 const oldVisits=carried(c,run,revisit&&db.miss[revisit.key]);
 c=keepVisits(c,oldVisits);
 caseData=c;modeDay=d;master=revisit;
 state=run||{i:0,correct:0,helped:false,day:d,seen:[],missed:[],picked:[]};
 if(!revisit&&c.revisedVisits)state.oldVisits=oldVisits;
 if(run&&d===undefined)modeDay=run.day;
 if(!c.training&&!revisit){db.last=c.id;state.day=modeDay;db.runs[c.id]=state;save()}
 if((!c.training||c.id.startsWith('calc-'))&&!started){hub.hidden=true;stage.hidden=false;document.body.classList.add('inPlay');document.body.classList.remove('practiceOnly');start(onScene);started=true}
 step(revisit?.i??state.i,!!run)
}
function countCycle(reset=false){
 const count=$('.countBreath b');
 if(!count||!signScene)return;
 signScene.cycles=reset?0:signScene.cycles+1;
 count.textContent=signScene.cycles;
}
function onScene(key){
 if(signScene){
   if(key==='breath')countCycle();
   if(key.startsWith('arm:')&&signScene.sign.id==='stroke')note(key==='arm:0'?'Bras droit du patient':'Bras gauche du patient');
   return;
 }
 if(!document.body.classList.contains('inPlay')||caseData.training||reply||modal.open)return;
 if(key.startsWith('wound:'))return woundAction(key);
 if(key.startsWith('care:'))return careChoice(key);
 if(key==='missedSpot')return note('Vise un repère ou touche-le directement.');
 if(key.startsWith('pick:')&&s.kind==='pick')return choose(+key.split(':')[1]);
 if(['chat','obs','rx'].includes(key))return dossier(key)
}
function currentVitals(){
 let c=caseData,frame=s.frame;
 if(s.treatment?.v)return s.treatment.v;
 let v=frame?frame[2]:c.steps.slice(0,idx).reverse().find(x=>x.frame)?.frame[2]||c.v;
 if(!frame)for(const step of c.steps.slice(0,idx+(reply?.ok?1:0)))if(step.repeat)v=step.repeat;

 return v
}
const inStory=()=>caseData?.id==='floor';
function dossier(what){
 const c=caseData,v=currentVitals();
 if(started&&what==='all')cameraAction('home');
 if(inStory()){
  const items=timeline(state.storyPath,c.steps,idx+Number(!!reply?.ok));
  const pending=!reply&&s.entries?seen.map(n=>'<p><b>'+s.entries[n][1]+'</b> '+s.entries[n][2]+'</p>').join(''):'';
  return show(c.patient,'<p>Simulation fictive · '+c.brief+'</p>'+
   '<div class="eVitals">Au premier bilan · '+v[0]+'/min · '+v[1]+'/'+v[2]+' mmHg · SpO₂ '+v[3]+' % · '+fmt(v[4])+' °C</div>'+
   (items?'<h3>Transmissions</h3><ol class="gTimeline">'+items+'</ol>':'')+pending+historyHtml(c,state,idx+1)+
   (!reply?'<h3>'+story[idx].place+'</h3><p>'+s.context+'</p>':'')+
   '<a class="eSrc" href="'+ehome+'?fiche=12">Fiche 12 · Chutes</a><a class="eSrc" href="'+written+'">Annales</a>','Retour au cas');
 }
 const completed=c.steps.slice(0,idx+(reply?.ok?1:0));
 const previous=completed.filter(x=>!x.entries&&!x.treatment).map(x=>'<li>'+(x.opts?x.opts[0]:x.items?x.items.slice(0,x.count).join(', '):x.kind==='dose'?fmt(x.value)+' '+x.unit:x.why)+'</li>').join('');
 const facts=findings(c,completed);
 show(c.patient,`<p>${c.brief}</p><div class="eVitals">${s.round?'Dernières mesures avant le suivi<br>':''}Pouls ${v[0]}/min · Tension ${v[1]}/${v[2]}<br>Oxygène ${v[3]} % · ${fmt(v[4])} °C</div>
 ${s.treatment?'<div class="eMath"><b>'+s.treatment.site+'</b> · '+(s.treatment.arrival&&!state.heelRaised&&!reply?'Le talon gauche porte sur le matelas.':s.treatment.key==='lifted'&&reply?.ok?'Le talon et le creux du genou sont libres.':s.treatment.position)+'</div>':''}
 ${careLog(c,state,completed.length)}<h3>Au fil des soins</h3>${historyHtml(c,state,idx+1)}${facts||'<p>Les résultats apparaîtront ici au fur et à mesure.</p>'}
 ${s.before?`<h3>${s.before[0]}</h3><p>${s.before[3]}</p>`:''}
 ${c.steps.slice(0,idx+1).filter(x=>x.frame).map(x=>`<h3>${x.frame[0]}</h3><p>${x.frame[3]}</p>`).join('')}
 ${previous?'<h3>Décisions validées</h3><ol>'+previous+'</ol>':''}`,'Retour au patient')
}
function step(n,resuming=false){
 lastCommand=''; // Même emplacement possible, autre étape ou autre cas.
 clearTimeout(note.timer);$('#toast').className='toast';$('#toast').textContent='';
 woundMode={};woundAnimate='';
 roundStill=resuming&&!!state.answer?.ok;
 idx=n;s=caseData.steps[n];seen=resuming&&state.collection?.step===idx?[...state.collection.seen]:[];labOrder=s.items?mixup(s.items.map((_,j)=>j)):[];reply=resuming?state.answer||null:null;order=mixup([0,1,2]);mix=0;trial=0;examStage=resuming&&state.gesture?.i===n?state.gesture.n:0;unmasked=false;
 delivery=prepShot(caseData,s,n)||s.calculation||prescription(caseData,s);
 freeMix=!!db.blind;
 if(delivery?.choices&&state.mixing?.i===n){
   const memo=state.mixing;
   if(Number.isFinite(memo.amount)&&memo.amount>=0)mix=memo.amount;
   if(Array.isArray(memo.order)&&memo.order.slice().sort().join()==='0,1,2')order=memo.order.slice();
   freeMix=!!memo.manual||!!db.blind
 }
 if(delivery?.choices)state.mixing={i:n,amount:mix,manual:freeMix,order:order.slice()};
 looking=null;
 if(resuming&&state.collection?.step===idx){
   if(s.items&&state.collection.order?.slice().sort().join()===s.items.map((_,j)=>j).sort().join())labOrder=[...state.collection.order];
   if(s.entries&&seen.includes(state.collection.focus))looking=state.collection.focus;
   // Old saves already contain the physical finding. Resume at the first
   // unasked question without touching the old tally, XP or visit order.
   else if(!reply&&['floor','fracture'].includes(caseData.id)&&seen.includes(0)&&
     (state.asked?.[n]?.[0]||0)<questions(caseData.id,s,0).length)looking=0;
 }
 const care=cartFor(caseData,idx);
 if(s.treatment){
   order=s.opts.map((_,j)=>j);
   const t=s.treatment;
   if(t.grade)order.sort((a,b)=>s.opts[a].startsWith('Non')?1:s.opts[b].startsWith('Non')?-1:s.opts[a].localeCompare(s.opts[b],'fr'));
   else if(t.equipment){const keys=Object.keys(materialNames);order.sort((a,b)=>keys.indexOf(t.equipment[a])-keys.indexOf(t.equipment[b]))}
   else order=mixup(order);
 }
 if((s.treatment||care||delivery?.record||s.kind==='pick')&&resuming&&state.tray?.step===idx&&Array.isArray(state.tray.order)&&state.tray.order.slice().sort().join()===order.slice().sort().join()){
   order=state.tray.order.slice();
 }
 if(retrying()){
   if(state.attempt.order?.length===order.length)order=[...state.attempt.order];else state.attempt.order=[...order];
   labOrder=[...state.attempt.labOrder];unmasked=true;trial=1;
 }
 if(care||s.treatment||delivery?.record||s.kind==='pick')state.tray={step:idx,order:order.slice()};
 // Une partie de la version précédente peut déjà avoir une réponse,
 // sans l'indice de l'objet 3D. Ne jamais rejouer la décision ni créditer son XP.
 if(inStory()&&reply&&s.opts&&!Number.isInteger(reply.n)){
   const n=s.opts.indexOf(reply.choice);
   if(n>=0){reply.n=n;state.storyPath??={};state.storyPath[idx]={ok:reply.ok,n}}
 }
 if(!master&&state){state.i=n;save()}
 if(s.kind==='exam'&&reply?.ok)examStage=sequence(caseData,s).at(-1)?.n||0;
 const resumeExam=s.kind==='exam'&&examStage&&!reply;
 if(resumeExam)examStage=Math.max(2,examStage);
 render();
 if(resumeExam)return playExam(true);
 if((s.round||delivery||s.report)&&!reply&&resuming&&state.inFlight===idx)return playRound();
 if(resuming&&!master&&state.legacySkin&&!state.notifiedSkin){
   state.notifiedSkin=true;save();note('Parcours enrichi. Reprise au soin correspondant, avec tes résultats précédents.')
 }
 if(!master&&state.revised){delete state.revised;save();note('Cas enrichi. Reprends depuis l’examen. Tes autres résultats sont conservés.')}
}
function badge(){
 let c=caseData,total=c.steps.length,n=reply?.ok?idx+1:idx;
 const label={interview:'Interroger',inspect:'Examiner',order:'Bilan',act:s.frame?'Surveiller':s.extension?'Réévaluer':idx===0?'Évaluer':'Décider',exam:examStage?'Au lit du patient':'Examiner',decide:'Indication',select:'Choisir la molécule',regimen:'Prescrire',pick:'Trouver la boîte',dose:s.custom?'Calculer':'Écrire la dose',pour:'Préparer',name:'Retenir'}[s.kind];
 return `<div class="ePhase"><b>${master?'Révision · '+label:(idx+1)+' / '+total+' · '+label}</b>${!reply&&!examStage&&!retrying()&&!s.entries&&!cartFor(c,idx)?B('clue',glyph('help',17)+' Rappel','eHint'):''}</div>${progress(n,total)}`
}
function situation(film){
 if(s.round)return spoken(s.round.voice)?'':'<p class="eBrief">'+esc(s.round.cue)+'</p>';
 if(s.scale)return '<p>'+esc(caseData.patient.split(' ·')[0])+' · Cotations relevées avec l’équipe.</p><ul class="wScale">'+s.scale.rows.map(([label,n])=>'<li>'+esc(label)+' <b>'+n+'</b></li>').join('')+'</ul>';
 // La mesure se fait dans la scène. La description fournit la même information sans animation.
 if(film&&!master){
  const cue={
   p11:'Sous morphine, pendant l’alerte. Deux cycles respiratoires en 15 secondes.',
   strength:'Marche à allure habituelle. Simone a parcouru 4 mètres en 6,25 secondes.',
   fracture:'Chute de sa hauteur, douleur de hanche. Berthe est encore au sol.',
   stroke:'À domicile, difficulté soudaine à parler. Observe les deux bras.',
   p5:'Téralithe, ajout d’ibuprofène. Diarrhées, créatinine en hausse, confusion et marche instable.',
   lung:'Toux et confusion récente en période de grippe. Saturation à 88 % à l’air ambiant.',
   swallow:'Après un AVC, toux et voix humide dès la première gorgée. Elle respire et parle.',
   agitation:'J3 après chirurgie d’une fracture. Elle ne reconnaît plus les soignants. L’équipe peut rester.'
  }[film.id];
  if(cue)return `<p class="eBrief">${cue}</p>`;
 }
 const c=caseData;
 if(s.frame)return `<p class="eBrief"><b>${s.frame[0]}.</b> ${s.frame[3]}</p>`;
 if(s.kind==='dose'&&!s.custom)return `<p class="eBrief">${med[s.drug].brand} · ${med[s.drug].dci} · Voie orale${s.context?'<br>'+esc(s.context):''}</p>`;
 if(s.kind==='pour')return `<p class="eTaskNote">${s.label}${s.challenge?' · Vérifie la quantité avant de valider.':''}</p>`;
 if(s.kind==='name')return '';
 const prev=c.steps[idx-1];
 let txt=s.context||prev?.event||(idx===0?c.brief:'');
 if(!master&&prev?.kind==='exam'&&prev.event&&txt===prev.event)return '<details class="eFold"><summary>Relire le résultat de l’examen</summary><p>'+txt+'</p></details>';
 if(!master&&prev?.entries)return `<details class="eFold"><summary>Revoir les observations (${prev.entries.length})</summary>${prev.entries.map(e=>'<p><b>'+e[1]+'</b> '+e[2]+'</p>').join('')+historyHtml(c,state,idx,idx-1)}</details>`+(txt?'<p class="eBrief">'+txt+'</p>':'');
 if(master&&idx>0){
  const facts=c.steps.slice(0,idx).flatMap(x=>x.entries?[synthesis(c,x)]:x.event?[x.event]:[]);
  txt=[...new Set([c.brief,...facts,txt])].filter(Boolean).join(' ')
 }
 return txt?`<p class="eBrief">${txt}</p>`:''
}
let examMovie;
const prefersStill=()=>!window.matchMedia||window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function stopExam(){
 examMovie?.cancel();examMovie=null;
 $('#view').classList.remove('examMovie');
}
function playExam(resume=false){
 if(examMovie||s.kind!=='exam'||reply&&!reply.ok)return;
 const frames=sequence(caseData,s);
 const captured=caseData,at=idx;
 const offset=resume?Math.max(0,frames.findIndex(x=>x.n===examStage)):0;
 function done(){
   if(captured!==caseData||idx!==at)return;
   stopExam();examStage=frames.at(-1)?.n||0;
   if(!reply){
     delete state.gesture;
     record(true,s.opts[0],s.why,0)
   }else render();
   const t=testimony(caseData,s);
   if(t)speak(t.line,t.role)
 }
 if(!frames.length||prefersStill()&&!reply)return done();
 stopDialogue();endFilm();
 // On peut quitter et reprendre pendant l'animation. Une relecture ne
 // modifie pas la sauvegarde et ne traverse jamais la question suivante.
 const show=(frame,j)=>{
   examStage=frame.n;
   if(!reply){state.gesture={i:idx,n:frame.n};save()}
   presentExam(captured,frame,j+offset,frames.length)
 };
 const reveal=frame=>{
   const results=$('.examReadout');
   if(!results||captured!==caseData||idx!==at)return;
   $('#world').setAttribute('aria-label',frame.title+'. '+frame.detail);
   // Les volumes, valeurs et légendes de résultat deviennent visibles
   // ensemble, visuellement comme dans l'arbre d'accessibilité.
   $('.eExam').classList.remove('inProgress');
   $('.examWaiting')?.remove();
   results.innerHTML='<b>Constat</b><p>'+esc(frame.detail)+'</p>';
   fitScene()
 };
 const rendered=frame=>{
   const world=$('#world');
   if(captured.id!=='stroke'||!world.dataset.engine?.startsWith('three.js'))return true;
   return world.dataset.examReady===String(frame.n)
 };
 examMovie=examPlayer(frames.slice(offset),{show,reveal,rendered,blocked:()=>document.hidden||modal.open,done});
 examMovie.start()
}
function presentExam(c,frame,j,count){
 const first=!$('#view').classList.contains('examMovie');
 const selected=document.activeElement?.dataset?.cmd;
 const world=$('#world');
 $('#view').classList.remove('careView','careDone','visitView','speaking','packView','talkView','wPosition');
 $('#view').classList.add('examActive','examMovie');
 document.body.classList.remove('hasResult');
 delete world.dataset.examReady;
 world.setAttribute('aria-label',frame.title+' · geste en cours.');
 $('#room').innerHTML='<span class="roomtag">'+glyph('scope',17)+' '+esc(c.patient.split(' ·')[0])+'</span>';
 $('#feedback').innerHTML=$('#tools').innerHTML=$('#hud').innerHTML='';
 let prior=c.steps.slice(0,idx).reverse().find(x=>x.mood||x.frame);
 setState(c.avatar,s.frame?.[1]||prior?.mood||prior?.frame?.[1]||c.mood,currentVitals());
 const home=c.id==='stroke'||c.id==='fracture'||c.id==='trauma'&&idx<2||c.id==='sugar';
 const readTrack=frame.time?(seconds,meters)=>{
   const clock=panel.querySelector('.stride time');
   if(!clock)return;
   clock.textContent=seconds.toFixed(2).replace('.',',')+' s';
   clock.parentElement.style.setProperty('--metres',meters*21+'%')
 }:null;
 bedside(c.id,idx,'armed',s.focus,'',frame.n,home,{shot:frame.shot,readTrack});
 panel.innerHTML='<div class="ePhase"><b>Examen · '+(j+1)+' / '+count+'</b><small>Cas fictif</small></div>'+
   progress(j+1,count)+'<div class="eStep eExam inProgress" style="--at:'+frame.delay+'s"><div role="status" aria-atomic="true"><h1>'+esc(frame.title)+'</h1>'+
   (frame.delay>1?'<div class="examWaiting" aria-hidden="true">'+(frame.shot?.spot==='scan'?'Mesure du volume vésical…':c.id==='sip'?'Observation de la prise de boisson…':c.id==='p11'?'Comptage sur 15 secondes simulées…':s.focus==='walk'||c.id==='frail'?'Marche sur 4 m à son rythme…':'Observation du mouvement…')+'</div>':'')+
   frame.image+'<div class="examReadout"></div></div>'+
   '<div class="examTransport">'+(count>1?B('examHold','Garder cette vue','examHold','aria-pressed="false"'):'')+
   B('examSkip','Passer l’animation','examSkip')+'</div></div>';
 fitScene();panel.scrollTop=0;$('#drawer').scrollTop=0;
 if(!first&&(selected==='examHold'||selected==='examSkip'))$('[data-cmd="'+selected+'"]')?.focus({preventScroll:true});
 else if(first){world.tabIndex=-1;world.focus({preventScroll:true})}
}

function isHandover(){
 return !s.round?.direct&&!s.treatment&&!inStory()&&!caseData.training&&!master&&!reply&&!idx&&s.kind==='act'&&!state.introDone
}
function chambre(){
 if(caseData.id!=='p1'||!$('#world').dataset?.engine?.startsWith('three'))return '';
 const pieces={s:'Moniteur',p:'Porte',f:'Rideau',m:'Paravent',t:'Chevet',c:'Chariot',r:'Déambulateur',b:'Barrière'};
 return '<details id="eVisite"><summary style="cursor:pointer;color:#16665c;font-weight:720;min-height:36px;padding:7px 0">Explorer la chambre</summary><div class="eAmounts" style="grid-template-columns:repeat(auto-fit,minmax(122px,1fr))">'+
   Object.entries(pieces).map(([k,v])=>B('piece:'+k,v,'eSecond','aria-pressed="false" style="min-height:44px;font-size:.92rem;padding:8px 3px;margin:0"')).join('')+
   B('piece:revoir','Revoir l’arrivée','eSecond','style="min-height:44px;font-size:.92rem;padding:8px 3px;margin:0"')+'</div></details>'
}
function handover(){
 const facts=state.facts||[],v=currentVitals();
 const readings='Pouls '+v[0]+'/min · '+v[1]+'/'+v[2]+' mmHg · O₂ '+v[3]+' % · '+fmt(v[4])+' °C';
 return `<div class="eStep eHandover"><h1>Prends la relève</h1>
 <p>${facts.length===2?'Les deux indices sont réunis.':'Glisse la loupe sur les repères ou touche-les.'}</p>
 <ol class="zoneLegend">${[caseData.brief,readings].map((fact,i)=>`<li><b>${i?'Constantes':'Situation'}</b>${facts.includes(i)?' · '+fact:''}</li>`).join('')}</ol>
 ${mainBtn('begin','Prendre une décision')}${chambre()}</div>`
}
function sceneTask(c){
 if(reply)return null;
 if(isHandover()||s.kind==='inspect'){
   const complete=isHandover()?state.facts?.length===2:seen.length===s.entries.length;
   return complete?{}:{tool:'lens',label:'Loupe'}
 }
 if(s.kind==='interview')return {};
 return null
}
function sceneButtons(task){
 if(reply)return '';
 if(isHandover()||s.kind==='inspect'){
  const intro=isHandover(),done=intro?state.facts||[]:seen;
  const entries=intro?[['talk','Situation'],['pulse','Constantes']]:s.entries;
  return entries.map(([spot,name],i)=>{
    const hit=done.includes(i);
    if(intro&&caseData.id==='p1'){
     const icon=hit?'✓':glyph(i?'pulse':'chat',17);
     return B('intro:'+i,'<span style="display:grid;place-items:center;width:30px;height:30px;background:#075665;color:white;border:2px solid white;box-shadow:0 2px 6px #00273255;border-radius:50%">'+icon+'</span>','pin sitePin actionSoin'+(hit?' done':''),
      'style="background:transparent;box-shadow:none;border-color:transparent" data-spot="'+spot+'" aria-label="'+esc((i+1)+' · '+name)+'"'+(hit?' disabled':''));
    }
    return B((intro?'intro:':'observe:')+i,hit?'✓':i+1,'pin sitePin'+(hit?' done':''),
     'data-spot="'+spot+'" aria-label="'+esc((i+1)+' · '+name)+'"'+(hit?' disabled':''));
  }).join('')
 }
 if(s.kind==='interview'){
  const remaining=s.entries.map(([role,question],i)=>seen.includes(i)?'':B('observe:'+i,
    '<b>'+speaker(role)+'</b><span>'+question.replace(/ [?!]$/,m=>' '+m[1])+'</span>','askPatient')).join('');
  return remaining?'<div class="talkList" role="group" aria-label="Entretien">'+remaining+'</div>':''
 }
 if(s.kind==='pick')return order.map((n,j)=>B('pick:'+j,s.opts[n],'packPin','data-pack="'+j+'"'+(excluded().includes(n)?' disabled':''))).join('');
 return ''
}
function takeObject(i,n){
 if(!inStory()||idx!==i||reply||examMovie||visit()||excluded().includes(n)||modal.open||!document.body.classList.contains('inPlay')||!story[i].labels[n])return;
 if(s.opts){
   if(db.blind&&!unmasked)return;
   return record(n===0,s.opts[n],s.why,n);
 }
 if(s.entries)return startVisit(n);
 if(s.items&&seen.includes(n))seen=seen.filter(k=>k!==n);
 else if(s.items&&seen.length>=s.count)return note('Retire un examen avant d’en choisir un autre.');
 else seen.push(n);
 state.collection={step:idx,seen:[...seen],order:[...labOrder]};
 if(seen.length===s.count)return submitLab();
 save();render();chime();
 const dest=('#pins [data-object="'+n+'"]');
 $(dest)?.focus({preventScroll:true});
}
function renderStory(c){
 storyAudio();
 const view=floorView({index:idx,step:s,answer:reply,selected:seen,order,labOrder,review:master,
  excluded:excluded(),retrying:retrying(),blind:db.blind&&!unmasked,btn:B,glyph,link:externalLink,progress});
 $('#view').classList.remove('examActive','atNight');
 $('#world').setAttribute('aria-label',story[idx].place+' · Élise, 91 ans. '+(reply?.ok?s.event:reply?'Choix incorrect. Réessaie.':s.ask+' '+s.context));
 $('#room').innerHTML=view.tag;
 $('#feedback').innerHTML=view.feedback;
 $('#tools').innerHTML='';$('#hud').innerHTML='';
 panel.innerHTML=view.html;
 setState(c.avatar,idx===9?'well':idx===8?'calm':c.mood,currentVitals());
 bedside(c.id,idx,'','',view.pins,0,idx<3||idx===9,{scene:view.task});
 fitScene();panel.scrollTop=0;$('#drawer').scrollTop=0;
 if(reply)$('#verdict')?.focus({preventScroll:true});
 else{
   // Laisser le choix neutre. Tab entre dans les gestes sans sauter la scène.
   $('#world').tabIndex=-1;
   $('#world').focus({preventScroll:true});
 }
}
// Une seule commande pour un objet touché, déposé sur la maquette ou
// activé au clavier. Une commande d’une ancienne étape est sans effet.
function careChoice(key){
 const [,id,i,j]=key.split(':');
 if(!caseData||id!==caseData.id||+i!==idx||reply||examStage||modal.open||
   !document.body.classList.contains('inPlay')||db.blind&&!unmasked||
   !cartFor(caseData,idx)||!['0','1','2'].includes(j))return;
 choose(+j)
}
function renderCare(c,data){
 const blind=!!(db.blind&&!unmasked&&!reply),id='care:'+c.id+':'+idx;
 const chosen=reply?order.indexOf(reply.n??s.opts.indexOf(reply.choice)):-1;
 const blocked=order.map((n,j)=>excluded().includes(n)?j:-1).filter(j=>j>=0);
 const buttons=blind||reply?.ok?'':'<div class="careDock">'+order.map((n,j)=>{
   const item=data.options[n];
   const state=reply&&j===chosen||blocked.includes(j)?' rejected':'';
   const label=item.label;
   return B(id+':'+j,esc(label),'carePick'+state,(reply||blocked.includes(j)?'disabled ':'')+
    'aria-label="'+esc(label+(state?' · déjà essayé':''))+'"');
 }).join('')+'</div>';
 const room=$('#room');
 const lens=!blind&&!reply&&['sole','coldFoot'].includes(data.subject);
 const controls=lens?B('cam:detail',glyph('in',19)+glyph('out',19)+'<span>Zoom</span>',['sole','coldFoot'].includes(data.subject)?'careLens careSole':'careLens','aria-pressed="false" aria-label="Examiner la peau de près"'):'';
 room.innerHTML='<span class="roomtag">'+esc(data.caption)+'</span>'+pressureLabel(data.subject,reply?.ok)+controls+
   (reply?B('cam:sweep',glyph('play',16)+' Revoir','careAgain','aria-label="Revoir le geste sans le recompter"'):'');
 $('#hud').innerHTML=$('#feedback').innerHTML='';
 $('#tools').innerHTML=lens?
   B('cam:left','‹','ico','aria-label="Tourner la vue à gauche"')+
   B('cam:right','›','ico','aria-label="Tourner la vue à droite"'):'';
 $('#view').classList.remove('examActive','atNight');
 const prompt=blind?'<p>Formule ta réponse avant de regarder le matériel.</p>'+secondary('unmask','Afficher le plateau','list'):
   '<p class="careHint">Touche le matériel ou glisse-le vers la zone de soin.</p>';
 $('#world').setAttribute('aria-label',data.caption+'. '+data.context+' '+(reply?'Résultat du geste.':data.question));
 $('#world').tabIndex=-1;
 const sequence=reply?.ok?bedsideSequence(data):[];
 panel.innerHTML=badge()+clipMarkup(sequence)+(reply?result(data):
  '<section class="eStep careTask"><small>'+esc(c.patient)+' · Cas fictif</small><p class="eBrief">'+esc(data.context)+'</p><h1>'+
  esc(data.question)+'</h1>'+prompt+'</section>');
 showCare({id,avatar:c.avatar,buttons,data,order,blocked,chosen,done:!!reply,ok:!!reply?.ok,blind,sequence});
 panel.scrollTop=0;$('#drawer').scrollTop=0;fitScene();
 if(reply)$('#verdict')?.focus({preventScroll:true});
 else $('#world').focus({preventScroll:true});
}

let woundMode={},woundAnimate='';
function woundAction(key){
 const [,id,num,cmd,j]=key.split(':');
 if(!caseData||id!==caseData.id||+num!==idx||!s.treatment||!document.body.classList.contains('inPlay')||modal.open)return;
 const w=s.treatment;
 const covered=!!w.remove&&!state.openedCare?.[idx]&&!reply;
 const initial=!!w.arrival&&!state.heelRaised&&!reply;
 const operation=cmd==='touch'?initial?'lift':covered?'open':'':cmd;
 if(operation==='scales')return show('Échelles au lit du patient',scalesBook(),'Retour au soin');
 if(operation==='kit'){
   return show('Le chariot',trayBook(),'Retour au soin');
 }
 if(operation==='load'){
   const v=careView({c:caseData,i:idx,run:state,reply,buttons:B,icon:glyph,esc,order,blocked:excluded(),mode:woundMode}).shown;
   return show('Appui · '+v.site,'<p>'+v.position+'</p><p>Le matériel local protège la peau. Contrôle séparément les points d’appui après toute mobilisation.</p>','Retour au soin');
 }
 if(operation==='lift'){
   if(!initial)return;
   state.heelRaised=true;woundAnimate='lift';woundMode={};
   save();render();chime();return;
 }
 if(initial)return;
 if(operation==='open'){
   if(!covered)return;
   state.openedCare??={};state.openedCare[idx]=true;woundAnimate='open';woundMode={};
   save();render();chime();return;
 }
 if(covered)return;
 if(['before','cut'].includes(operation)){
   if(operation==='before'&&!w.before||operation==='cut'&&!isWoundModel(woundMode.before&&w.before?visitInfo(w.before).subject:w.subject))return;
   woundMode[operation]=!woundMode[operation];
   render();
   $('#pins [data-cmd="wound:'+id+':'+idx+':'+operation+'"]')?.focus({preventScroll:true});
   return;
 }
 if(operation==='replay'&&(reply?.ok||!reply&&(w.arrival||w.remove))&&!woundMode.before)return cameraAction('sweep');
 if(operation==='off')return note('Vise le repère du soin. Aucun geste n’a été compté.');
 const slot=j;
 if(!['use','drop'].includes(operation)||!/^\d+$/.test(slot)||woundMode.before||reply||db.blind&&!unmasked)return;
 const n=order[+slot];if(n===undefined||excluded().includes(n))return;
 const ok=accepted(s,n);
 woundMode={};
 if(ok){
   state.careNotes??={};
   state.careNotes[idx]={n};woundAnimate='apply';
 }else if(w.equipment)woundAnimate='reject';
 record(ok,s.opts[n],s.why,n);
}
function clipMarkup(sequence){
 return sequence.length?'<section class="wFilm"><strong aria-live="polite"></strong><div><i></i></div>'+
   B('cam:skipShot',glyph('play',14)+' Passer l’animation','linkish')+'</section>':''
}
function renderWound(c){
 const blind=!!(db.blind&&!unmasked&&!reply);
 const ui=careView({c,i:idx,run:state,reply,buttons:B,icon:glyph,esc,order,blocked:excluded(),mode:woundMode,blind,animate:woundAnimate});
 woundAnimate='';
 $('#view').classList.remove('examActive','atNight');
 $('#view').classList.toggle('showEarlier',ui.then);
 $('#room').innerHTML=ui.room;
 $('#hud').innerHTML=$('#feedback').innerHTML=$('#tools').innerHTML='';
 const world=$('#world');
 world.setAttribute('aria-label',ui.caption);
 world.tabIndex=-1;
 const caption=master?'Révision':(idx+1)+' / '+c.steps.length;
 const stepLabel=caption+' · '+esc(c.patient.split(' ·')[0])+' · Cas fictif';
 const sequence=careSequence(ui.work);
 const clip=clipMarkup(sequence);
 panel.innerHTML='<div class="wHeading"><b>'+stepLabel+'</b>'+ui.infoButton+'</div>'+clip+
    progress(idx+Number(!!reply?.ok),c.steps.length)+ui.q+(reply&&!ui.then?result():'');
 woundAudio();
 showCare({id:ui.id,avatar:c.avatar,buttons:ui.pins,data:{subject:ui.subject},order:[],blocked:[],chosen:-1,
   done:!!reply,ok:!!reply?.ok,blind:true,work:ui.work,sequence});
 panel.scrollTop=0;$('#drawer').scrollTop=0;fitScene();
 if(reply&&!ui.then)$('#verdict')?.focus({preventScroll:true});
 else world.focus({preventScroll:true});
}
function renderAtWound(c){
 const scale=s.scale;
 const site=visitInfo(scale?.key||'wet');
 const heading='<div class="wHeading"><b>'+(idx+1)+' / '+c.steps.length+' · '+esc(c.patient.split(' ·')[0])+' · Cas fictif<small>'+esc(s.segment)+'</small></b>'+
   (scale?B('wScales',glyph('book',15)+' Échelles','wGuide'):'')+'</div>'+progress(idx+Number(!!reply?.ok),c.steps.length);
 $('#view').classList.remove('examActive','atNight');
 $('#room').innerHTML='<span class="roomtag">'+site.site+' <small>'+(scale?'Prévention':site.when)+'</small></span>'+pressureLabel('sacral',true);
 $('#hud').innerHTML=$('#feedback').innerHTML=$('#tools').innerHTML='';
 const buttons=scale||reply?'':'<div class="wTools">'+s.entries.map(([,label],i)=>B('observe:'+i,(seen.includes(i)?'✓ ':'')+['Fond','Berges','Douleur'][i],'wControl','aria-label="'+esc(label)+'" '+(seen.includes(i)?'disabled':''))).join('')+'</div>';
 const world=$('#world');
 world.setAttribute('aria-label',site.site+' · '+site.position+'. '+s.ask);world.tabIndex=-1;
 panel.innerHTML=heading+(reply?result():scale?question():
  '<section class="wCase"><h1>Au chevet de Gisèle</h1><p>'+esc(c.brief)+'</p><p>'+esc(s.ask)+'</p>'+
  '<div class="orderCount" aria-live="polite">'+seen.length+' / '+s.entries.length+' observations</div></section>');
 showCare({id:'inspect:'+c.id+':'+idx,avatar:c.avatar,buttons,data:{subject:site.subject},order:[],blocked:[],chosen:-1,
   done:!!reply,ok:!!reply?.ok,blind:true,work:{load:'free',base:site.key==='deep'?'absorb':'',action:reply?.ok&&!scale?'measure':''}});
 panel.scrollTop=0;$('#drawer').scrollTop=0;fitScene();
 if(reply)$('#verdict')?.focus({preventScroll:true});else world.focus({preventScroll:true});
}
let roundStill=false;
const spoken=role=>role==='p'||role==='ide'||role==='fam';
function playRound(){
 const r=s.round||delivery||s.report;
 if(!r||examMovie||reply&&!reply.ok)return;
 endFilm();
 const at=idx,captured=caseData;
 const length=r.duration||(r.action==='lever'||r.sit?3680:r.action==='tel'?2580:spoken(r.action)?0:2460);
 function done(){
  if(at!==idx||caseData!==captured)return;
  stopExam();roundStill=!!length;
  if(reply)render();
  else{
   delete state.inFlight;
   if(s.items)record(true,selectedGroups(),s.why);
   else record(true,delivery?.named||delivery?.decision||s.opts[0],s.why,0)
  }
 }
 if(!length||prefersStill())return done();
 if(!reply){state.inFlight=idx;save()}
 roundStill=false;stopDialogue();
 let bar,dial,phase,bp,caption,previousWords='';
 examMovie=examPlayer([{length}],{
   show(){renderRound(captured,true);bar=$('.roundTimeline i');dial=$('.tugDial');phase=$('.tugPhase');bp=$('.bpMonitor');caption=r.captions&&$('.roundMovie .roundTime')},
   progress(ratio){
     if(bar)bar.style.transform='scaleX('+ratio+')';
     if(caption){
       let label=r.play;
       for(const [ms,next] of r.captions)if(ms<=length*ratio)label=next;
       if(caption.textContent!==label)caption.textContent=label
     }
     if(bp){
       const [position,values,complaint]=readingAt(r,length*ratio/1000);
       if(phase.textContent!==position)phase.textContent=position;
       const next=values?values[0]+'/'+values[1]+' mmHg   ·   '+values[2]+'/min':position==='Retour au fauteuil'?'Relevé terminé':position==='Lever accompagné'?'Sous surveillance':'Mesure en cours';
       if(bp.textContent!==next)bp.textContent=next;
       const words=complaint?'« '+complaint+' »':'';
       if(previousWords!==words){
          previousWords=words;
          $('#feedback').innerHTML=words?'<div role="status" class="speech"><b>'+esc(captured.patient.split(' ·')[0])+'</b><span>'+esc(words)+'</span></div>':'';
          $('#view').classList.toggle('speaking',!!words)
       }
     }
     if(dial){
       const t=clockAt(length*ratio/1000);
       dial.textContent=t.toFixed(1).replace('.',',')+' s';
       const caption=phaseAt(t);
       if(phase.textContent!==caption)phase.textContent=caption
     }
   },
   blocked:()=>document.hidden||modal.open,done
 });
 examMovie.start()
}
function renderRound(c,playing=false){
 const r=s.round||delivery||s.report,answered=playing||!!reply?.ok;
 const decision=delivery?.decision||s.report?.decision||s.opts?.[0];
 if(delivery||s.report||r.direct){
  $('#view').classList.remove('storyView','requisition','careView','careDone','woundView');panel.classList.remove('storyPanel');
  document.body.classList.remove('practiceOnly','mixing');
  document.body.classList.toggle('hasResult',!!reply&&!playing);
  $('#view').classList.add('roundView');
  $('#view').classList.remove('packView');
  $('#view').classList.toggle('doseQuestion',!answered&&(s.kind==='pour'||s.kind==='dose'))
 }
 const role=answered?r.action:r.voice,text=answered?(s.event||r.effect):r.cue;
 const talk=!playing&&spoken(role),name=c.training?'Exercice':c.patient.split(' ·')[0],speaker=role==='p'?name:views[role];
 const subject=answered?r.subject:r.label;
 const place=(delivery||s.report||answered)&&r.location?r.location:c.id==='trauma'?'Urgences':rooms[r.place];
 const message=esc(text);
 const world=$('#world');
 $('#view').classList.remove('atNight','examActive');
 $('#view').classList.toggle('speaking',talk);
 $('#view').classList.toggle('transfer',role==='lever');
 $('#tools').innerHTML=$('#hud').innerHTML='';
 $('#room').innerHTML='<div class="roomtag">'+esc(place)+' · '+esc(name)+'</div>';
 $('#feedback').innerHTML=talk?'<div role="status" class="speech"><b>'+esc(speaker)+'</b><span>'+message+'</span></div>':'';
 world.setAttribute('aria-label',place+' · '+name+'. '+(playing?decision+' · en cours.':(subject||speaker)+'. '+text));
 const round={...r,role,text,subject,answered,playing,slot:order.indexOf(0),packsPicked:s.boxes&&order.map(k=>s.boxes[k]),values:answered?r.values:r.read,patient:name,still:roundStill,
    standing:r.standing&&!r.sit||!!r.sit&&!answered,returnToSeat:r.sit&&answered};
 setState(c.avatar,reply&&!answered?'sad':r.mood||'calm',currentVitals());
 let pins='';
 if(r.record){
   if(answered)round.drugSlots=order.map(n=>s.opts[n]);
   else{
     pins=order.map((n,j)=>B('pick:'+j,'<span>'+esc(s.opts[n])+'</span>','drugLabel',
       'data-drug="'+j+'"'+(excluded().includes(n)?' disabled':''))).join('');
     round.align=alignDrawer
   }
 }
 $('#view').classList.toggle('drugView',!!pins);
 if(r.action==='lot'&&!answered){
   pins=sceneButtons();round.align=alignPack;$('#view').classList.add('packView')
 }
 if(r.indice&&!answered){
   if(r.indice==='soin')$('#room').innerHTML='<div class="roomtag" id="soinPhase">Au repos</div>';
   if(!prefersStill())$('#room').insertAdjacentHTML('beforeend',B('cam:signe',glyph('cam',17)+' Revoir','roomtag','style="pointer-events:auto;min-height:44px" aria-label="Revoir le signe clinique"'));
 }
 bedside(c.id,idx,'round',role,pins,0,r.place==='dom',{round});
 if(playing){
   const label=r.play||({diurese:'Lecture de la poche',auditif:'Mise en place de l’appareil',lunettes:'Remise des lunettes',boites:'Lecture des boîtes'})[r.action]||(r.sit?'Retour au fauteuil':r.action==='lever'?'Transfert accompagné':r.action==='tel'?'Appel en cours':'Consultation du dossier');
   const title=r.action==='brassard'?'<span class="tugPhase">Au lit · après 5 min</span><span class="bpMonitor"></span>':r.action==='tug'?'<span class="tugPhase">Départ assis</span><span class="tugDial" aria-hidden="true">0,0 s</span>':esc(decision);
   panel.innerHTML='<section class="eStep eExam roundMovie" role="status"><div class="roundTime">'+esc(label)+'</div><h1>'+title+'</h1><div class="roundTimeline" aria-hidden="true"><i></i></div><div class="examTransport">'+B('examSkip','Passer l’animation','examSkip')+'</div></section>';
   fitScene();panel.scrollTop=0;$('#drawer').scrollTop=0;world.tabIndex=-1;world.focus({preventScroll:true});return
 }
 const heading=badge()+(!delivery&&!s.report?'<div class="roundTime">'+esc(r.at)+'</div>':'');
 panel.innerHTML=heading+(reply?result():question());
 fitScene();panel.scrollTop=0;$('#drawer').scrollTop=0;
 if(talk&&(!roundStill||r.sit))speak(text,role);
 if(reply)$('#verdict')?.focus({preventScroll:true});
 else {world.tabIndex=-1;world.focus({preventScroll:true})}
}
function render(){
 endFilm();sound.configure(db.sound&&!caseData.training,caseData.id);
 let c=caseData;
 const film=!c.training&&!isHandover()&&!reply&&!examStage&&filmAt[c.id]===idx?signById[c.id]:null;
 if(modal.open)modal.close();hub.hidden=true;stage.hidden=false;
 document.body.classList.add('inPlay');document.body.classList.toggle('practiceOnly',!!c.training&&!delivery);document.body.classList.toggle('hasResult',!!reply);
 document.body.classList.toggle('mixing',s.kind==='pour'&&!reply&&!delivery);
 header(master?'Bilan':c.training?(['recall','paliers'].includes(c.id)?'Psychotropes':'Préparations'):Number.isInteger(modeDay)?'Garde · J'+(modeDay+1):'Cas cliniques',master?'bilan':c.training?(['recall','paliers'].includes(c.id)?'topic:psy':'doses'):Number.isInteger(modeDay)?'plan':'topic:'+c.group,c.training?homeBtn():`<div class="playTools">${B('sound',glyph(db.sound?'sound':'quiet',17),'eTop toggleAudio','aria-label="Sons et dialogues du jeu" aria-pressed="'+!!db.sound+'"')+B('stetho',glyph('scope',19)+'<span>Auscultation</span>','eTop earBtn','aria-label="Auscultation"')+B('file',glyph('rx',17)+' Dossier','eTop')}</div>`);
 const v=visit();
 $('#view').classList.toggle('visitView',!!v);
 $('#view').classList.toggle('speaking',!!v?.line||!!(inStory()&&idx===8&&reply?.ok));
 $('#view').classList.toggle('talkView',!v&&s.kind==='interview'&&!reply&&seen.length<s.entries.length);
 $('#view').classList.toggle('packView',s.kind==='pick'&&!reply);
 $('#view').classList.toggle('storyView',inStory());panel.classList.toggle('storyPanel',inStory());
 const care=!v&&!examStage&&!(s.kind==='exam'&&reply?.ok)&&cartFor(c,idx);
 const inWound=!!s.scale||!!(s.entries&&c.id==='dressing'&&idx===0&&!v?.line);
 $('#view').classList.toggle('careView',!!care||!!s.treatment||inWound);
 $('#view').classList.toggle('woundView',!!s.treatment||inWound);
 $('#view').classList.toggle('wPosition',!!(care&&c.group==='skin'));
 $('#view').classList.remove('showEarlier');
 $('#view').classList.toggle('careDone',!!((care||s.treatment)&&reply?.ok));
 $('#view').classList.remove('requisition');
 const showDelivery=delivery&&(reply?.ok||s.kind==='pour'||!!s.calculation?.voice||s.kind==='pick'&&!reply||delivery.record&&!reply&&(!db.blind||unmasked))||s.report&&reply?.ok&&!inStory();
 $('#view').classList.remove('doseQuestion','drugView');
 const showVisit=s.round&&!film&&!isHandover()||showDelivery;
 $('#view').classList.toggle('roundView',!!showVisit);
 if(showVisit)return renderRound(c);
 $('#view').classList.remove('transfer');
 if(s.treatment)return renderWound(c);
 if(care)return renderCare(c,care);
 if(v)return renderVisit(c,v);
 if(inWound)return renderAtWound(c);
 if(inStory())return renderStory(c);
 if(s.report)return requestLab(c);
 $('#world').setAttribute('aria-label',s.kind==='pick'?'Plateau de trois boîtes. Sélectionne une boîte pour en vérifier la substance.':'Chambre 3D, faire glisser pour tourner la vue');
 if(!c.training){
 let prior=c.steps.slice(0,idx).reverse().find(x=>x.mood||x.frame);
 let mood=s.frame?.[1]||prior?.mood||prior?.frame?.[1]||c.mood;
 if(reply?.ok&&s.mood)mood=s.mood;

 if(reply?.ok&&idx===c.steps.length-1&&['plate','fear','comfort','heel','agitation'].includes(c.id))mood='well';
 let v=currentVitals();
 setState(c.avatar,mood,v);
 const falling=c.id==='floor'&&idx<3||c.id==='fracture'&&idx<2;
 const atHome=falling||c.id==='trauma'&&idx<2||c.id==='stroke'&&idx<4||c.id==='sugar';
 const activeShot=s.kind==='exam'&&reply?.ok?sequence(c,s).at(-1)?.shot:null;
 $('#view').classList.toggle('examActive',!!(examStage||s.entries||isHandover())&&!reply);
 if(!film){
   const task=activeShot?{shot:activeShot}:sceneTask(c);
   bedside(c.id,idx,s.kind==='exam'?(reply?.ok?'done':examStage?'armed':''):'',s.focus,sceneButtons(task),examStage,atHome,task);
 }
 $('#view').classList.toggle('atNight',['p3','p10'].includes(c.id)&&!s.frame?.[0]?.includes('matin'));
 $('#room').innerHTML=`<div class="roomtag">${glyph('bed',18)} ${c.patient}${atHome?' · Domicile':c.id==='trauma'?' · Urgences':''}</div>${falling&&!film?B('replay',glyph('play',14)+' Voir les jambes','replayBtn','aria-label="Comparer les membres sans mobiliser le patient"'):''}`;
 $('#tools').innerHTML=['out','home','in'].map((h,j)=>B('cam:'+h,glyph(['out','cam','in'][j],18),'ico','aria-label="'+['Dézoomer','Recentrer','Zoomer'][j]+'"')).join('');
 $('#hud').innerHTML=`<div class="eVitals">${glyph('heart',15)} ${v[0]} <span>${v[1]}/${v[2]}</span> O₂ ${v[3]} % <span>${fmt(v[4])} °C</span></div>`;
 if(s.kind==='pick'||activeShot||s.kind==='exam'&&reply?.ok&&(c.id==='frail'||s.focus==='walk')){$('#hud').innerHTML='';$('#tools').innerHTML=''}
 $('#feedback').innerHTML=reply&&!(reply.ok&&s.kind==='exam')?`<div class="eFloat ${reply.ok?'yay':'stop'}">${glyph(reply.ok?'check':'alert',19)} ${reply.ok?(reply.xp?'+'+reply.xp+' XP':'Validé'):'À revoir'}</div>`:'';
 }
 panel.innerHTML=isHandover()?handover():badge()+(reply?result():question(film));
 const tour=$('#eVisite');
 if(tour)tour.addEventListener('toggle',()=>{
   if(!tour.isConnected)return;
   cameraAction('piece:'+(tour.open?'ensemble':'Escape'));
   if(tour.open)tour.scrollIntoView({block:'nearest'})
 });
 if(film){
   const task=animateDecision(film);
   bedside(c.id,idx,'film',film.focus,'',0,['stroke','fracture'].includes(c.id),task);
 }
 fitScene();panel.scrollTop=0;$('#drawer').scrollTop=0;
 if(reply)$('#verdict')?.focus({preventScroll:true});
 else if(!c.training&&(examStage||s.kind==='pick'||s.entries||isHandover())){
   $('#world').tabIndex=-1;
   $('#world').focus({preventScroll:true});
 }
}
function preparationChoice(){
 const m=med[s.drug];
 const options=freeMix?'<div id="eMix">'+mixer(m,mix,B,true)+'</div>'+mainBtn('submit','Préparer cette quantité','check'):
   '<div class="eAmounts">'+order.map((n,j)=>{
    const amount=delivery.choices[n],text=quantityName(m,amount);
    return B('amount:'+j,'<b>'+esc(text)+'</b>','eAmount',
     'aria-label="'+esc(text)+'" '+(excluded().includes(n)?'disabled':''))
   }).join('')+'</div>';
 const title=delivery.question;
 const conversion='<p class="rxLabel"><strong>'+esc(m.brand)+'</strong> · '+esc(m.dci)+'<br>'+esc(delivery.cue)+'</p>';
 const toggle=B('mixMode',freeMix?'Choisir parmi les quantités':'Calcul libre','linkish rxMode');
 return '<section class="eStep rxDecision"><small>'+esc(s.label)+'</small><h1>'+esc(title)+'</h1>'+
  conversion+options+toggle+'</section>'
}
function question(film){
 if(s.entries)return collect();
 if(s.kind==='pour'&&delivery)return preparationChoice();
 if(s.kind==='pick')return `<div class="eStep">${situation()}<h1>${s.ask}</h1><p>Touche la boîte sur le plateau ou sélectionne-la au clavier.</p></div>`;
 const prompt=film?.id==='p11'?'Quelle fréquence par minute ?':s.ask;
 if(s.opts&&db.blind&&!unmasked&&!caseData.training&&s.kind!=='pick')return `<div class="eStep">${situation(film)}<h1>${prompt}</h1><p>Formule ta réponse à voix haute avant de comparer.</p>${secondary('unmask','Afficher les choix','list')}</div>`;
 if(delivery?.record)return `<div class="eStep">${situation()}<h1>${esc(s.ask)}</h1><p>Sélectionne le tiroir de la molécule.</p></div>`;
 let title=s.kind==='pour'?'Prépare '+s.ask:prompt;
 const opts=s.opts?`<div class="eOpts">${order.map((n,j)=>B('pick:'+j,`<i>${'ABC'[j]}</i><span>${s.opts[n]}</span>`,'eChoice',excluded().includes(n)?'disabled':'')).join('')}</div>`:
 s.kind==='dose'?`<form id="eDose"><label><input id="doseInput" maxlength="7" type="text" inputmode="decimal" enterkeyhint="done" placeholder="Valeur" autocomplete="off" aria-label="Réponse en ${s.unit}"><b>${s.unit}</b></label><p role="alert" id="eErr"></p>${mainBtn('submit',s.scale||delivery?.action==='gcsNote'?'Noter le score':s.custom?'Vérifier mon calcul':'Vérifier ma dose','check')}</form>`:
 `<div id="eMix">${mixer(med[s.drug],mix,B,true)}</div>${mainBtn('submit','Vérifier la préparation','check')}`;
 return `<div class="eStep">${situation(film)}${device()}<h1>${title}</h1>${opts}</div>`
}
const trapCard=t=>'<div class="trap"><b>Piège EVC</b> '+t+'</div>';
// Même corrigé pendant le soin et à la relecture, y compris si plusieurs
// matériels sont acceptés. L’ordre visuel du chariot change à chaque partie.
function expectedLines(c,q,selected,cart,prepared){
 if(q.evc?.length)return q.evc;
 if(q.kind==='name'&&med[q.drug]){
  const m=med[q.drug];
  return [q.opts[0]===m.brand?m.brand+' ('+m.dci.toLowerCase()+').':m.dci+' ('+m.brand+').'];
 }
 const answer=prepared?.answer||writtenCare(q,selected)||examAnswer(c,q)||cart?.answer;
 if(answer)return [answer];
 if(q.items)return q.items.slice(0,q.count);
 if(q.scale)return [q.why];
 if(q.entries)return [synthesis(c,q)];
 return [];
}
function formattedAnswer(lines){
 if(lines.length===1)return '<p class="eGiven">'+esc(lines[0])+'</p>';
 return '<ol class="evcLines">'+lines.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ol>';
}
function result(care=null){
 const a=reply,c=caseData,last=idx===c.steps.length-1;
 if(!a.ok){
   const wrong=care?.options[a.n??s.opts.indexOf(a.choice)];
   const reflection=prescriptionMiss(c,s,a.n);
   const msg=reflection?esc(reflection):s.report?esc(s.report.miss):s.round?esc(s.round.miss[a.n]||'Ce choix pose un problème. Reprends la décision.'):s.treatment?esc(a.legacy?'Choix incorrect. Réessaie avec le chariot actuel.':careError(s,a.n)):wrong?esc(wrong.observation):s.items?'Ce bilan ne correspond pas à la demande. Modifie ta sélection.':
    s.kind==='dose'?'Cette valeur est incorrecte. Reprends le calcul et vérifie l’unité.':
    s.kind==='pour'?(delivery?.action==='pipette'?'La graduation ne correspond pas à la dose demandée. Relis l’unité du dispositif.':delivery?.action==='gouttes'?'Le compte ne correspond pas à la dose recherchée. Relis la quantité par goutte.':'La quantité ne correspond pas à la prescription. Vérifie le dosage d’une unité.'):
    s.kind==='pick'?'La substance de cette boîte ne correspond pas à la molécule recherchée. Essaie une autre boîte.':
    'Ce choix ne convient pas à la situation. Essaie une autre proposition.';
   return '<section class="eVerdict stop" role="status" id="verdict" tabindex="-1"><div class="eVHead"><i>'+glyph('alert',25)+'</i><b>Réponse incorrecte</b></div><p>'+msg+'</p></section>'+
     mainBtn('retry',s.items?'Modifier mon bilan':'Réessayer','play');
 }
 const title=s.scale?s.scale.name+' · '+s.value+'/'+s.unit.slice(2):s.treatment?.arrival?'Test du blanchiment':s.entries?(s.kind==='interview'?'Entretien terminé':'Examen terminé'):'Réponse validée';
 const heading=s.scale?'Plan de prévention':s.treatment?.arrival?'Observation':s.items?'Résultats du bilan':s.kind==='exam'?'Résultat de l’examen':s.kind==='pour'&&c.rx?'Ordonnance simulée':'Évolution';
 const lines=expectedLines(c,s,a.n,care,delivery);
 const response=s.entries?'<p>'+esc(lines.join(' '))+'</p>':formattedAnswer(lines.length?lines:[s.opts?.[0]||a.choice]);
 // The short answer follows the requested verb and number of elements. The
 // rationale, clinical course and references have separate roles.
 const observed=s.round&&spoken(s.round.action)?'':s.event||care?.options[0].observation||(delivery?.medicine==='sucre'?delivery.effect:'');
 const why=!s.scale&&s.why&&!delivery?.choices&&s.why!==delivery?.answer&&s.kind!=='pick'&&s.why!==(s.opts?.[0]||a.choice)?
   '<details class="eFold"><summary>Explication</summary><p>'+s.why+'</p>'+(s.trap?trapCard(s.trap):'')+'</details>':'';
 return '<section class="eVerdict yay" role="status" id="verdict" tabindex="-1">'+
   '<div class="eVHead"><i>'+glyph('check',22)+'</i><b>'+(s.treatment?.equipment?esc(s.opts[a.n??0]):care?esc(care.options[0].label):title)+'</b></div>'+
   (observed?'<div class="eMath readout"><small>'+heading+'</small>'+observed+'</div>':'')+
   '<h2>Réponse type EVC</h2>'+response+
   (s.level!=null?limitCard(med[s.drug],true):'')+'</section>'+
   mainBtn('continue',master?'Retour au bilan':last?'Voir mon résultat':'Étape suivante','check')+
   (s.round||delivery||s.report?secondary('roundReplay','Revoir la scène','play'):s.kind==='exam'?secondary('examReplay','Revoir l’examen','play'):'')+why+
   resources(c,s.level!=null?leafletUrl(med[s.drug]):'',idx);
}
function record(ok,choice,explain,n){
 if(reply)return;
 stopDialogue();
 clearTimeout(note.timer);$('#toast').textContent='';$('#toast').className='toast';
 const c=caseData,mark=master?.key||(s.level!=null?'pal-'+s.level:null)||(c.id==='recall'?'name-'+s.drug:scoreKey(c.id,idx));
 const first=!trial&&!state.helped;
 if(s.level!=null){
   db.paliers??={};
   if(ok&&first)db.paliers[s.level]=true;
   else delete db.paliers[s.level];
 }
 if(!s.entries&&(!ok||state.helped)){
  state.helped=true;
  db.miss[mark]={title:c.title,txt:s.ask,id:c.id,i:s.level??idx,drug:s.drug||c.drug,due:today()+1};
  if(c.occultHip)db.miss[mark].occultHip=true;
  if(!state.missed.includes(idx))state.missed.push(idx)
 }else if(first)delete db.miss[mark];
 if(ok){if(first&&!s.entries)state.correct++;if(s.kind==='pour')db.doses[s.drug]=true;}
 const xp=ok?globalThis.RevisionPath.award('cas-'+mark,s.entries||!first?2:5):0;
 state.xp=(state.xp||0)+xp;
 state.chain=ok&&first?(state.chain||0)+1:0;
 if(!ok)rememberError(n);
 trial++;reply={ok,choice,explain:ok?explain:'',xp};state.answer=reply;
 if(Number.isInteger(n))reply.n=n;
 if(inStory()){
   state.storyPath??={};
   const prior=state.storyPath[idx];
   const error=prior?.error||(!prior?.ok&&prior?prior:undefined);
   state.storyPath[idx]={ok,n,selected:s.items?[...seen]:undefined,...(error?{error}:{})};
 }
 save();cameraAction('home');render();if(ok)chime(false)
}
function choose(j){
 if(inStory()||s.treatment||!s.opts||reply||examStage||examMovie)return;
 const n=order[j];
 if(n===undefined||excluded().includes(n))return;
 if(!idx)state.introDone=true;
 if(n===0&&s.kind==='exam')return playExam();
 if(n===0&&(s.round||delivery))return playRound();
 record(n===0,s.opts[n],s.why,n)
}
function submit(n){
 if(reply||examMovie)return;
 if(s.kind==='dose'){
  const value=$('#doseInput').value.trim().replace(',','.');
  if(!/^(?:\d+(?:\.\d+)?|\.\d+)$/.test(value)||+value<=0){$('#eErr').textContent='Saisis un nombre positif. Virgule ou point accepté.';return}
  const ok=+value===s.value;
  if(ok&&delivery)return playRound();
  record(ok,fmt(+value)+' '+s.unit,(ok?'':+value>s.value?'Trop élevé pour la question. ':'Trop faible pour la question. ')+s.why)
 }else if(s.kind==='pour'){
  const m=med[s.drug],ok=Math.abs(mix-s.n)<.00001;
  if(ok&&delivery)return playRound();
  record(ok,fmt(mix)+' '+unit(m,mix)+' · '+fmt(mix*m.strength)+' mg',s.why,n)
 }
}
function clue(){
 if(reply||retrying()||s.entries)return;
 state.helped=true;save();
 let html='<p>'+s.hint+'</p>';
 if(!s.custom&&(s.kind==='dose'||s.kind==='pour')){
  const m=med[s.drug];
  html+='<div class="eMath">'+m.brand+' · '+m.form+'</div>'+externalLink(m.url,'Vérifier la présentation')
 }
 show('Rappel',html,'Retour à la question')
}


function advance(){
 const c=caseData;
 if(master)return go('bilan');
 state.helped=false;state.answer=null;delete state.gesture;delete state.inFlight;delete state.mixing;delete state.attempt;delete state.tray;
 let upcoming=idx+1;
 while(state.previousCare?.includes(upcoming))upcoming++;
 if(upcoming<c.steps.length)return step(upcoming);
 if(c.training){
   if(c.id==='paliers')return page('Psychotropes',`<div class="eFinish">${glyph('cup',48)}<h1>${state.correct} / ${c.steps.length} sans aide</h1><p>${Object.keys(db.paliers||{}).length} sur ${palierSteps.length} décisions acquises sur cet appareil.</p></div>${mainBtn('paliers','Rejouer · 6 décisions','rx')}${secondary('bilan','Revoir mes erreurs','target')}<h2 class="eSub">Relire les repères</h2>${[...new Set(c.steps.map(x=>x.drug))].map(id=>limitCard(med[id],true)).join('')}`,'topic:psy');
   const calc=c.id!=='recall';
   let k=calc?cabinet.find(m=>!db.doses[m.id]):null;
   return page(calc?'Préparations':'Psychotropes',`<div class="eFinish">${glyph('cup',48)}<h1>${calc?'Calcul terminé':'Défi terminé'}</h1>
   <p>${state.correct} / ${c.steps.length} sans aide au premier essai</p></div>
   ${calc?`<div class="eBlock"><h3>${med[c.drug].brand} · ${med[c.drug].dci}</h3><p>${s.why}</p><p>Vigilance · ${med[c.drug].risk}</p>${limitCard(med[c.drug],true)}${secondary('drug:'+c.drug,'Voir la fiche')}</div>`:''}
   ${calc?mainBtn(k?'calc:'+k.id:'doses',k?'Calcul suivant · '+k.brand:'Autre préparation'):mainBtn('recall','Rejouer le défi')}
   ${secondary('bilan','Revoir mes erreurs','target')}`,calc?'doses':'topic:psy')
 }
 const previous=db.done[c.id];
 const decisions=c.steps.filter((x,n)=>!x.entries&&(!state.previousCare||n>=state.previousStart||state.previousCare.includes(n))).length;
 const missed=state.missed.filter(i=>!c.steps[i]?.entries);
 const n=decisions-new Set(missed).size;
 db.done[c.id]={n,xp:state.xp||0,best:Math.max(n,previous?.total===decisions?previous.best||0:0),total:decisions,missed,day:today()};
 if(c.extraStart)db.done[c.id].stepCount=c.steps.length;
 if(c.revisedVisits)db.done[c.id].oldVisits=state.oldVisits||0;
 if(c.beforeHip&&!c.occultHip)db.done[c.id].displacedHip=true;
 if(state.legacySkin)Object.assign(db.done[c.id],{legacySkin:true,previousCare:state.previousCare,previousStart:state.previousStart});
 if(inStory())db.done[c.id].storyPath=state.storyPath;
 if(state.careNotes)db.done[c.id].careNotes=state.careNotes;
 if(state.asked)db.done[c.id].asked=state.asked;
 if(Number.isInteger(modeDay)&&(days[modeDay]?.slice(1).includes(c.id)||c.id==='sacrum'&&modeDay===5||c.id==='dressing'&&modeDay===28))db.sessions[modeDay+'-'+c.id]=true;
 else if(schedule(db).some(entry=>entry.id===c.id))db.sessions[clock()+'-'+c.id]=true;
 delete db.runs[c.id];db.last=Object.keys(db.runs).filter(k=>ids[k]).at(-1);save();go('finish:'+c.id+(Number.isInteger(modeDay)?':'+modeDay:''),true)
}
function finish(c,d){
 let score=db.done[c.id],next=Number.isInteger(d)?incomplete(db,d):byGroup(c.group).find(other=>!db.done[other.id]);
 let more=next?mainBtn(courseLink(next,d),'Cas suivant · '+next.title,'play'):secondary(Number.isInteger(d)?'plan':'home',Number.isInteger(d)?'Voir le plan':'Autres thèmes','list');
 const chapter=Number.isInteger(d)&&!next?globalThis.RevisionPath.chapters[d]:globalThis.RevisionPath.chapter(c.id);
 const recall=`<a class="${next?'eSecond':'ePrimary'} recallLink" href="${Number.isInteger(d)&&!next?reviewHref(d):ehome+'?fiche='+chapter+'&amp;rappel=1'}">${glyph('book',18)} ${Number.isInteger(d)&&!next&&path.recalled(d)?'Revoir la fiche':'Rappel de la fiche'} ${chapter}</a>`;
 if(c.beforeHip&&!score.displacedHip)c=previousHip(c);
 c=keepVisits(c,score.oldVisits??c.steps.length);
 const missed=new Set((score.missed||[]).filter(i=>c.steps[i]));
 const doseCard=limitCard(med[c.drug],true);
 const end=c.extraStart?(score.stepCount||c.extraStart):c.steps.length;
 const steps=c.steps.slice(0,end).map((x,n)=>{
   const care=cartFor(c,n);
   const preparation=prepShot(c,x,n)||x.calculation||prescription(c,x);
   const expected=expectedLines(c,x,score.careNotes?.[n]?.n,care,preparation);
   const answer=expected.map((t,i)=>(expected.length>1?(i+1)+'. ':'')+esc(t)).join('<br>')||
     esc(x.opts?.[0]||(x.kind==='dose'?fmt(x.value)+' '+x.unit:''));
   const extra=x.written||preparation?.choices||x.kind==='pick'||expected.includes(x.why)?null:x.why;
   const lines=[...new Set([answer,extra,x.event].filter(Boolean))];
   if(c.id==='floor'&&(score.storyPath?.[n]?.ok===false||score.storyPath?.[n]?.error))lines.unshift('<span class="gRisk">'+consequence(n,score.storyPath[n])+'</span>');
   return `<p>${missed.has(n)?'<span class="eTag">À revoir</span><br>':''}<b>${n+1}. ${preparation?.question||care?.question||x.ask}</b><br>${lines.join('<br>')}</p>`;
 }).join('');
 page(topics[c.group][0],`<div class="eFinish">${glyph('cup',43)}<h1>${c.id==='floor'?'Fin de la garde':'Cas validé'}${score.xp?' · +'+score.xp+' XP':''}</h1><p>${score.n} / ${score.total} décisions réussies sans aide au premier essai</p>${progress(score.n,score.total)}${score.legacySkin?'<p>Résultat conservé du parcours précédent. Le corrigé inclut aussi les soins ajoutés depuis. Rejoue le cas pour les pratiquer tous.</p>':''}</div>
 ${c.occultHip?'<p class="eMath">Bilan de la partie initiale avec radiographies négatives. Rejouer le cas ouvre la situation révisée.</p>':''}
 ${end<c.steps.length?'<p class="eMath">Bilan de la partie précédente conservé. La suite est disponible en rejouant ce cas.</p>':''}
 ${next?more:recall}
 ${score.careNotes?'<details class="eFold"><summary>Mes soins par visite</summary>'+careLog(c,score,c.steps.length)+'</details>':''}
 <div class="eBlock">${tag('À retenir · '+c.title)}<ol class="eKeys">${c.memo.map(p=>'<li>'+p+'</li>').join('')}</ol>
 ${trapCard(c.trap)}${doseCard}${c.group==='psy'?secondary('paliers','Travailler les paliers et limites','rx'):''}${c.rx?`<div class="eMath"><b>Ordonnance initiale simulée · ${med[c.drug].brand} · ${med[c.drug].dci}</b><p>${c.rx}</p><p>${med[c.drug].effect}</p></div>`:''}
 </div>
 ${next?(Number.isInteger(d)?'':recall):more}
 <details class="eFold"><summary>Corrigé du cas${missed.size?' · '+missed.size+' à revoir':''}</summary>${steps}${historyHtml(c,score,end)}</details>
 ${B('copy:'+c.id+(Number.isInteger(d)?':'+d:''),'Rédiger ma réponse','linkish wideBtn')}
 ${resources(c,leafletUrl(med[c.drug]))}${B(courseLink(c,d,true),'Rejouer le cas','linkish wideBtn')}`,'topic:'+c.group)
}
function copy(c,d){
 const entry=db.copies[c.id]||{},frame=c.steps.find(x=>x.frame)?.frame;
 page('Retour',`<div class="eTitle">${tag('Cas fictif · '+c.title)}<h1>À toi de répondre</h1><p>${c.patient}. ${c.brief} ${c.steps.slice(0,c.extraStart||c.steps.length).flatMap(x=>x.entries?[synthesis(c,x)]:x.event?[x.event]:[]).join(' ')} ${frame?frame[3]:''}</p></div><div class="eBlock">
 <label for="eTxt"><b>${c.question}</b></label><textarea id="eTxt" maxlength="1600" rows="5" placeholder="1. Problème et arguments&#10;2. Décision&#10;3. Surveillance"></textarea>
 <small>N’inscris aucune donnée réelle. Brouillon conservé sur cet appareil.</small>${mainBtn('correct','Comparer au corrigé','check')}<div id="copyResult"></div></div>${resources(c)}`,db.done[c.id]?'finish:'+c.id+(Number.isInteger(d)?':'+d:''):'bilan');
 $('#eTxt').value=entry.answer||'';
 $('#eTxt').oninput=e=>{db.copies[c.id]={answer:e.target.value};$('#copyResult').innerHTML='';save()};
}
function correct(c,d,done){
 let field=$('#eTxt'),host=$('#copyResult');
 if(!field.value.trim()){field.focus();host.innerHTML='<p>Écris ta proposition avant de comparer.</p>';return}
 if(!done)host.innerHTML=`<h3>Autoévaluation</h3><p>Coche les idées présentes dans ta copie. Ce barème est pédagogique.</p>${c.memo.map(t=>`<label class="eTick"><input type="checkbox">${t}</label>`).join('')}${mainBtn('assess','Enregistrer mon bilan','check')}`;
 else{
  let n=host.querySelectorAll('input:checked').length;
  db.copies[c.id]={answer:field.value,n,done:true};save();
  let next=Number.isInteger(d)?incomplete(db,d):byGroup(c.group).find(a=>!db.done[a.id]&&a!==c);
  host.innerHTML=`<p class="eMath">${n} / 3 idées repérées.</p>${next?mainBtn(courseLink(next,d),'Cas suivant · '+next.title):mainBtn('home','Retour aux thèmes','list')}`
 }
 host.scrollIntoView({block:'nearest'})
}
function review(k){
 let r=db.miss[k];if(!r)return bilan();
 if(r.id==='paliers'&&palierSteps[r.i])return play(levels(palierSteps[r.i]),undefined,true,{key:k,i:0});
 let c=ids[r.id]||startReview(r.drug);
 if(r.id==='recall'){
  let m=med[r.drug],others=mixup(cabinet.filter(x=>x.f===m.f&&x.id!==m.id)).slice(0,2);
  let which=r.txt.startsWith('Quelle marque')?'brand':'dci';
  c.steps=[q(r.txt,m[which],...others.map(a=>a[which]),m.brand+' · '+m.dci,m.effect,{kind:'name',drug:m.id})]
 }
 play(c,undefined,true,{key:k,i:c.training?0:r.i})
}
function go(next,replace=false,skip=false){
 const [cmd,id,day,restart]=next.split(':'),c=Object.hasOwn(ids,id)?ids[id]:null,d=/^\d+$/.test(day)&&+day<30?+day:undefined;
 closeScope();sound.close();stopDialogue();
 stopExam();endFilm();
 // « Rejouer » est une action ponctuelle. Recharger son adresse doit reprendre
 // la nouvelle garde au dernier geste et non la remettre à zéro.
 if(cmd==='play'&&id==='sacrum'&&(!db.runs.sacrum||day==='new'||restart==='new'))return go('play:heel'+(d===5?':5':''),true);
 const fresh=cmd==='play'&&c&&(day==='new'||restart==='new');
 route=fresh?next.replace(/:new$/,''):next;modal.close();document.body.classList.remove('practiceOnly');
 if(!skip||fresh){try{history[replace||skip?'replaceState':'pushState']({},'',location.pathname+location.search+'#'+route)}catch{}}
 switch(cmd){
  case 'topic':if(Object.hasOwn(topics,id))return topicPage(id);break;
  case 'signes':return go(c?'play:'+id:'home',true);
  case 'plan':return plan();
  case 'archive':return location.replace(written); // Anciens favoris et ?mode=annales
  case 'bilan':return bilan();
  case 'play':if(c)return play(c,days[d]?.slice(1).includes(id)||id==='sacrum'&&d===5?d:undefined,day==='new'||restart==='new');break;
  case 'finish':if(c&&db.done[id])return finish(c,d);break;
  case 'copy':if(c)return copy(c,d);break;
  case 'doses':case 'shelf':return shelf(cmd==='doses');
  case 'drug':if(Object.hasOwn(med,id))return drug(id);break;
  case 'calc':if(Object.hasOwn(med,id))return play(startReview(id));break;
  case 'posologie':case 'morphine':case 'prescription':case 'memoire':case 'pieges':case 'cibles':case 'mixte':case 'erreurs':
    return workshop(cmd,id,{db,save,B,glyph,mixup,page,hub,tag,mainBtn,secondary,esc});
  case 'match':return arrows({db,save,B,glyph,mixup,page,all,tag,mainBtn,secondary});
  case 'paliers':return play(levels());
  case 'recall':return play(nameQuiz());
  case 'review':if(Object.hasOwn(db.miss,id))return review(id);return bilan()
 }
 home()
}
function handle(action){
 const [a,v]=action.split(':'), [_,id,d]=route.split(':');
 if(db.sound)sound.fx(a);
 switch(a){
  case 'stetho':return openEar();
  case 'ask':case 'overview':return visitAction(a,action);
  case 'object':return takeObject(+v,+action.split(':')[2]);
  case 'countBreath':return countCycle();
  case 'signToggle':if(signScene?.player.fraction===1)countCycle(true);return signScene?.player.toggle();
  case 'signReplay':if(signScene){countCycle(true);signScene.player.playing=true;signScene.player.seek(0)}return;
  case 'sound':{
   db.sound=!db.sound;save();sound.configure(db.sound,caseData.id);
   if(!db.sound)stopDialogue();
   else if(visit()?.line)speak(visit().line,visit().role);
   else if(!examMovie&&s?.round&&spoken(reply?.ok?s.round.action:s.round.voice))speak(reply?.ok?s.event||s.round.effect:s.round.cue,reply?.ok?s.round.action:s.round.voice);
   else if(panel.querySelector('.wVoice'))woundAudio();
   else if(caseData.id==='floor')storyAudio();
   else chime();
   if(db.sound)note('Sons activés · voix de synthèse des personnages');
   const b=$('.toggleAudio');b.setAttribute('aria-pressed',String(db.sound));b.innerHTML=glyph(db.sound?'sound':'quiet',17);return
  }
  case 'intro':if(isHandover()&&['0','1'].includes(v)&&!state.facts?.includes(+v)){
    cameraAction('apply:'+v);state.facts=[...(state.facts||[]),+v];save();render();chime();
    $('#pins button:not(:disabled), .eHandover [data-cmd="begin"]')?.focus({preventScroll:true})
  }return;
  case 'begin':if(isHandover()){state.introDone=true;save();render()}return;
  case 'method':return method();
  case 'close':modal.close();cameraAction('home');return;
  case 'date':{let date=$('#exam').value;if(!date)return note('Choisis la date de ton épreuve.');
   let t=globalThis.RevisionPath.parseExam(date);if(!t)return note('Choisis une date à venir.');
   db.exam=t;save();return plan()}
  case 'noDate':delete db.exam;save();return plan();
  case 'observe':case 'lab':case 'collected':return exploreAction(a,+v);
  case 'file':return dossier('all');
  case 'examSkip':return examMovie?.finish();
  case 'examHold':if(examMovie){
    const held=examMovie.hold(),b=$('.examHold');
    b.setAttribute('aria-pressed',String(held));b.textContent=held?'Reprendre':'Garder cette vue';
   }return;
  case 'roundReplay':if((s.round||delivery||s.report)&&reply?.ok)return playRound();return;
  case 'examReplay':if(reply?.ok&&!examMovie&&s.kind==='exam')return playExam();return;
  case 'replay':return replay();
  case 'unmask':unmasked=true;return render();
  case 'blind':db.blind=!db.blind;save();return topicPage(id);
  case 'piece':if(isHandover()&&caseData.id==='p1'){
    if(v==='revoir'&&$('#eVisite'))$('#eVisite').open=false;
    return cameraAction('piece:'+v)
   }return;
  case 'cam':return cameraAction(v);
  case 'wScales':return show('Les échelles de suivi',scalesBook());
  case 'wBook':return show('Le chariot',trayBook());
  case 'wound':return woundAction(action);
  case 'care':return careChoice(action);
  case 'pick':return choose(+v);
  case 'clue':return clue();
  case 'amount':{
   if(reply||examMovie||!delivery?.choices||freeMix||!/^\d$/.test(v))return;
   const n=order[+v];
   if(n===undefined||excluded().includes(n))return;
   mix=delivery.choices[n];state.mixing.amount=mix;
   return submit(n)
  }
  case 'mixMode':{
   if(reply||examMovie||!delivery?.choices)return;
   freeMix=!freeMix;state.mixing.manual=freeMix;save();render();
   $(freeMix?'#eMix [data-cmd="more"]':'.eAmount:not(:disabled)')?.focus({preventScroll:true});
   return
  }
  case 'submit':return submit();
  case 'retry':return retry();
  case 'continue':if(!reply?.ok||examMovie)return;return advance();
  case 'more':case 'less':case 'big':case 'empty':{
   if(reply||examMovie||s.kind!=='pour')return;
   let m=med[s.drug],cap=m.type==='patch'?2:m.type==='pip'?20:m.type==='gt'?40:m.type==='ser'?50:m.type==='ml'?2:8;
   let next=a==='empty'?0:mix+(a==='more'?m.step:a==='less'?-m.step:m.type==='gt'?5:1);
   if(next>cap)return note('Limite de la représentation atteinte. Vérifie le rappel.');
   mix=Math.max(0,+next.toFixed(3));state.mixing.amount=mix;save();$('#eMix').innerHTML=mixer(m,mix,B,true);$('#eMix [data-cmd="'+a+'"]:not(:disabled)')?.focus({preventScroll:true});return
  }
  case 'correct':case 'assess':return correct(ids[id],d===undefined?undefined:+d,a==='assess');
  default:if(a==='shelf'||a==='doses'){search='';family=-1;filterType=''}
   go(action)
 }
}
// Deux actions différentes peuvent se suivre au même endroit sur écran tactile.
let lastCommand='',draggingSupply=null,skipProduct=null;
document.addEventListener('pointerdown',e=>{
 const item=e.target.closest?.('button.wProduct[data-material]');
 if(!item||item.disabled||!s?.treatment?.equipment||e.button>0||e.isPrimary===false||draggingSupply)return;
 draggingSupply={item,pointer:e.pointerId,x:e.clientX,y:e.clientY,start:idx,id:caseData.id,cmd:item.dataset.cmd}
});
document.addEventListener('pointermove',e=>{
 const d=draggingSupply;
 if(!d||d.pointer!==e.pointerId||d.start!==idx||d.id!==caseData?.id||!d.item.isConnected)return;
 if(!d.moved&&Math.hypot(d.x-e.clientX,d.y-e.clientY)<9)return;
 if(!d.moved){
   d.item.setPointerCapture(e.pointerId);d.moved=true;
   d.item.classList.add('inHand');$('#view').classList.add('placingSupply');
 }
 cameraAction({pick:d.item.dataset.material,clientX:e.clientX,clientY:e.clientY})
});
function releaseSupply(e){
 const d=draggingSupply;
 if(!d||d.pointer!==e.pointerId)return;
 draggingSupply=null;
 if(!d.moved)return;
 d.item.classList.remove('inHand');$('#view').classList.remove('placingSupply');
 skipProduct=d.item;setTimeout(()=>{if(skipProduct===d.item)skipProduct=null},350);
 if(d.start!==idx||d.id!==caseData?.id||!d.item.isConnected)return;
 cameraAction({});
 const r=$('#world').getBoundingClientRect(),width=$('#pins').getBoundingClientRect().width;
 const x=e.clientX-r.left,y=e.clientY-r.top;
 if(e.type==='pointerup'&&x>=0&&x<=width&&y>=0&&y<r.height&&cameraAction({inside:[x,y]})){
   woundAction(d.cmd.replace(':use:',':drop:'));
 }else if(e.type==='pointerup')note('Relâche dans le repère du soin ou touche l’image du produit.')
}
document.addEventListener('pointerup',releaseSupply);
document.addEventListener('pointercancel',releaseSupply);
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-cmd]');if(!b||b.disabled||b===skipProduct&&e.detail>0)return;

 if(e.detail>1&&lastCommand===b.dataset.cmd&&['care','wound','pick','amount','lab','collected','continue','retry','submit','examSkip','examReplay','unmask','signPick','signNext'].includes(b.dataset.cmd.split(':')[0]))return;
 lastCommand=b.dataset.cmd;
 handle(b.dataset.cmd);
 // Le bouton suivant peut se retrouver sous le même doigt. Intercepter la
 // deuxième impulsion localement, sans avaler une action au clavier ni la
 // première action voulue après une pause de lecture.
 if(e.detail>0&&lastCommand.startsWith('ask:')){
  const next=$('.visitCard button');
  if(next){
    next.style.pointerEvents='none';
    setTimeout(()=>{next.style.pointerEvents=''},270);
  }
 }
});
document.addEventListener('input',e=>{if(e.target.id==='searchDrug'){search=e.target.value;catalog(route==='doses')}});
document.addEventListener('change',e=>{if(e.target.id==='family'){if(route==='doses')filterType=e.target.value;else family=e.target.value===''?-1:+e.target.value;catalog(route==='doses')}});
document.addEventListener('submit',e=>{if(e.target.id==='eDose'){e.preventDefault();submit()}});
modal.addEventListener('close',()=>cameraAction('home'));
const routes={match:'match',posologie:'posologie',prescription:'prescription',morphine:'morphine',memoire:'memoire',pieges:'pieges',signes:'home',debut:'home',cours:'topic:psy',suite:'home',fiches:'shelf',doses:'doses',bilan:'bilan',plan:'plan',annales:'archive',psy:'topic:psy',jour:'plan'};
const initial=Object.hasOwn(routes,params.get('mode'))?routes[params.get('mode')]:'home';
function boot(){let r=location.hash.slice(1);go(/^[a-zA-Z0-9:_-]+$/.test(r)?r:initial,false,true)}
window.addEventListener('popstate',boot);boot();
let tomorrow;
function syncPlan(){
 clearTimeout(tomorrow);
 tomorrow=setTimeout(syncPlan,Math.max(1000,new Date().setHours(24,0,0,120)-Date.now()));
 if(document.hidden||!['plan','home','bilan'].includes(route)||!saved)return;
 reconcile();
 snapshot=JSON.parse(JSON.stringify(db));
 if(document.querySelector('#exam')?.closest('details')?.open)return;
 if(route==='plan')plan();else if(route==='home')home();else bilan();
}
window.addEventListener('pageshow',syncPlan);
window.addEventListener('storage',e=>{if(!e.key||e.key===key||e.key===path.slot)syncPlan()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncPlan()});
