import {limitCard,palierSteps,dosage} from './paliers.js';
import {equipment,protocol} from './instruments.js';
import {arrows} from './arrows.js';
import {course} from './suite.js';
import {I} from './icons.js';
import {book,sources} from './data.js';
import {med,labels,cabinet,unit,fmt,shortForm} from './armoire.js';
import {references} from './indexation.js';
import {external,links} from './sources.js';
import {topics,q,pour} from './circuit.js';
import {all,ids,groups,byGroup,read,key,today,schedule,days,dayIndex,incomplete} from './programme.js';
import {start,setState,tray,cameraAction,bedside,replay} from './ward.js';
import {signs,signById,startSigns,scoreSign,makePlayback} from './signs.js';
import {mixer} from './measure.js';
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
let seen=[],labOrder=[];
let examStage=0,unmasked=false;
let saved=true,started=false,route='',search='',family=-1,filterType='',state,caseData,s,idx,reply,order=[],mix=0,modeDay,trial=0,master;
let audio,voiceLine;
function stopDialogue(){
 if(voiceLine){window.speechSynthesis?.cancel();voiceLine=null}
}
function speak(text){
 stopDialogue();
 if(!db.sound||!window.speechSynthesis||!window.SpeechSynthesisUtterance)return;
 // No audio service is contacted. The bubble is the fallback without a local French voice.
 const voice=window.speechSynthesis.getVoices().find(v=>v.localService&&/^fr(-|$)/i.test(v.lang));
 if(!voice)return;
 const line=new SpeechSynthesisUtterance(text);
 line.lang=voice.lang;line.voice=voice;line.rate=.94;
 line.onend=line.onerror=()=>{if(line===voiceLine)voiceLine=null};
 voiceLine=line;
 window.speechSynthesis.speak(line);
}
window.addEventListener('pagehide',stopDialogue);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopDialogue()});
function chime(win=false){
 if(!db.sound||!window.AudioContext)return;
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
   if(['runs','done','sessions','miss','copies','scores','doses','pairs','signMiss','paliers'].includes(name)){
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
const clock=()=>dayIndex(db),number=()=>Object.keys(db.done).filter(k=>ids[k]).length;
const eCount=()=>Object.keys(db.miss).length,homeBtn=()=>B('home',glyph('list',19)+' Thèmes','linkish');
const ehome='../index.html';
const welcome=()=>`<a href="${ehome}" class="eBrand">${glyph('logo',19)} Gériatrie</a>`;
function header(title,up,action=homeBtn()){
 head.innerHTML=(up?B(up,`<svg width="20" height="22" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><path d="M15 5l-7 7 7 7"/></svg>${title}`,'eBack'):welcome())+action
}
function show(title,body,close='Fermer'){
 modal.className='eDialog';modal.innerHTML=`<div class="mHead"><h2>${title}</h2>${B('close',glyph('close'),'ico','aria-label="Fermer"')}</div><div class="mBody">${body}${close?secondary('close',close,'check'):''}</div>`;
 if(!modal.open)modal.showModal();modal.scrollTop=0
}
function note(msg){let n=$('#toast');n.textContent=msg;n.className='toast show';clearTimeout(note.timer);note.timer=setTimeout(()=>n.className='toast',2300)}
function page(name,html,up='home',right){
 document.body.classList.remove('inPlay','mixing','hasResult');stage.hidden=true;hub.hidden=false;header(name,up,right??(up==='home'?welcome():undefined));hub.innerHTML=`<div class="ePage">${html}${saved?'':'<p class="eWarning">Stockage indisponible. Garde cette page ouverte pour conserver ta séance.</p>'}</div>`;hub.scrollTop=0
}
const examName=k=>external[k]?({F:'EVCF',P:'EVCP',I:'QCM interne'}[k[0]]+' 20'+k.slice(1)):k.slice(0,4).toUpperCase()+' '+(k.includes('non-date')?'sans date':k.split('-')[1]);
function source(k,topic){
 const name=examName(k);
 if(external[k])return externalLink(external[k],name+' · Sujets de concours');
 return `<a class="eSrc" href="${ehome}?sujet=${k}&theme=${topic}">${name} · Manuel</a>`
}
const studyLink=(k,title)=>links[k]?externalLink(links[k],title||new URL(links[k]).hostname.replace('www.','')):'';
const refTitles={dmGuide:'HAS · Diabète de type 2, parcours 2025',metformin:'Notice professionnelle · Metformine',avkUrgent:'HAS · Saignements sous antivitamine K',tcnice:'NICE · Surveillance neurologique',fallsGuide:'HAS · Bilan après chute',tug:'HAS 2024 · Mobilité et chute',depression:'HAS · Épisode dépressif',experts:'Avis d’experts adultes · AFPBN et FondaMental',pse:'HAS · Sédation en soins palliatifs',midRcp:'RCP · Midazolam',guidePse:'HAS · Guide de fin de vie',tnc:'HAS · Bilan cognitif',diagNut:'HAS 2021 · Critères de dénutrition',priseNut:'HAS 2007 · Prise en charge nutritionnelle',refeed:'NICE · Risque de renutrition',braden:'HUG · Échelle de Braden',dress:'Assurance Maladie · Pansements',heelCare:'VA/DoD · Lésion de pression du talon',seps:'HAS 2025 · Sepsis',smal:'Collège de psychiatrie · Syndrome malin'};
const speaker=(r,c=caseData)=>r==='patient'?c.patient.split(' ·')[0]:r==='proche'?'Proche':r==='équipe'?'Équipe':'Examen';
function woundSketch(){
 return `<figure style="margin:0 auto 10px;width:min(95%,310px)"><svg viewBox="0 0 300 90" role="img" aria-label="Coupe schématique de la plaie. La perte de peau atteint la graisse. Le muscle reste recouvert.">
 <rect x="2" y="12" width="296" height="74" rx="9" fill="#f3c477"/><rect x="2" y="67" width="296" height="19" rx="6" fill="#b85650"/>
 <path fill="#d78a73" d="M2 32V8H91L108 38L124 48H169L192 35L208 8H298V32H204L185 53H108L85 32Z"/>
 <path fill="#fff" d="M88 4L110 40Q149 60 190 36L211 4Z"/>
 <path d="M2 8H90L108 38Q147 59 191 36L208 8H298" stroke="#984a3d" stroke-width="4" fill="none"/>
 <g font-size="12" font-weight="800" fill="#492d20"><text x="12" y="24">Peau</text><text x="12" y="54">Graisse</text><text x="12" y="81" fill="white">Muscle</text></g></svg></figure>`
}
function collect(){
 const last=s.entries?.[seen.at(-1)];
 if(s.entries){
  const interview=s.kind==='interview';
  return `<div class="eStep eCollect">${seen.length?'':situation()}<h1>${s.ask}</h1>
   ${caseData.id==='dressing'&&last?.[0]==='hip'?woundSketch():''}
   ${last?`<div role="status" class="finding"><b>${interview?speaker(last[0]):last[1]}</b> ${last[2]}</div>`:''}
   <div class="eOpts">${s.entries.map(([role,label],i)=>B('observe:'+i,`<i>${seen.includes(i)?'✓':i+1}</i><span>${interview?'<small>'+speaker(role)+'</small>':''}${label}</span>`,'eChoice examChoice '+(seen.includes(i)?'marked':''),'aria-pressed="'+seen.includes(i)+'"')).join('')}</div>
   ${seen.length===s.entries.length?mainBtn('collected','Revoir les observations','check'):`<div class="orderCount">${seen.length} / ${s.entries.length} · ${interview?'Pose les questions dans l’ordre de ton choix':'Glisse la loupe ou touche un repère'}</div>`}</div>`
 }
 return `<div class="eStep eCollect">${situation()}<h1>${s.ask}</h1>
 <div class="orderCount" aria-live="polite">Bon d’examens · ${seen.length} / ${s.count} groupes sélectionnés</div>
 <div class="eOpts">${labOrder.map(i=>B('lab:'+i,`<i>${seen.includes(i)?'✓':''}</i><span>${s.items[i]}</span>`,'eChoice labChoice '+(seen.includes(i)?'marked':''),'aria-pressed="'+seen.includes(i)+'"')).join('')}</div>
 ${B('sendLabs',glyph('check',18)+' Valider le bilan','ePrimary',seen.length===s.count?'':'disabled')}</div>`
}
function exploreAction(cmd,i){
 if(reply||!(s.items||s.entries))return;
 if(cmd==='sendLabs'&&s.items&&seen.length===s.count){
  const bad=seen.filter(k=>k>=s.count);
  return record(!bad.length,seen.map(k=>s.items[k]).join(' · '),bad.length?'À reconsidérer en première intention dans ce contexte · '+bad.map(k=>s.items[k]).join(', ')+'. '+s.hint:s.why);
 }
 if(cmd==='collected'&&s.entries&&seen.length===s.entries.length)return record(true,s.kind==='interview'?'Entretien terminé':'Examen terminé',s.why);
 const pos=document.getElementById('drawer').scrollTop,inside=panel.scrollTop;
 if(cmd==='lab'&&s.items?.[i]){
   if(seen.includes(i))seen=seen.filter(x=>x!==i);
   else if(seen.length>=s.count)return note('Retire un examen avant d’en choisir un autre.');
   else seen.push(i);
   panel.innerHTML=badge()+question();fitScene();
 }else if(cmd==='observe'&&s.entries?.[i]){
   seen=seen.filter(x=>x!==i);seen.push(i);
   chime();cameraAction('apply:'+i);
   if(s.kind==='inspect'){
    render();
    document.querySelectorAll?.('#pins .sitePin').forEach((el,k)=>el.classList.toggle('done',seen.includes(k)));
   }else render();
   if(s.kind==='interview'){
    if(s.entries[i][0]==='patient')cameraAction('chat');
    speak(s.entries[i][2]);
   }
 }else return;
 state.collection={step:idx,seen:[...seen]};save();
 document.getElementById('drawer').scrollTop=pos;panel.scrollTop=inside;
 if(cmd==='observe')panel.querySelector('.finding')?.scrollIntoView({block:'nearest'});
}
function findings(c,completed){
 let parts=[];
 for(let [j,x] of c.steps.entries()){
  if(j>idx)break;
  const done=completed.includes(x);
  if(x.entries)for(let [n,e] of x.entries.entries()){
    if(done||(j===idx&&seen.includes(n)))parts.push('<b>'+(x.kind==='interview'?speaker(e[0]):e[1])+'</b> '+e[2]);
  }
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

function resources(c){
 return `<details class="eFold"><summary>Annales et références</summary><p>Scénario original. Les sujets ci-dessous traitent de thèmes proches. Les corrections sont pédagogiques.</p>${c.exams.map(k=>source(k,c.group)).join('')}${studyLink(c.source,refTitles[c.source])}${(c.refs||[]).map(k=>studyLink(k,refTitles[k])).join("")}${(c.drugs||[]).map(k=>externalLink(med[k].url,"RCP · "+med[k].brand)).join("")}${['strength','fear','frail','bmi'].includes(c.id)?studyLink('consensus','Consensus européen · EWGSOP2')+studyLink('correction','Correction du seuil chez la femme'):''}${['fracture','floor'].includes(c.id)?studyLink('hip','Imagerie de hanche · NICE')+studyLink('orthoHas','Orthogériatrie · HAS'):''}${c.drug?externalLink(med[c.drug].url,'Notice et RCP · '+med[c.drug].brand):''}</details>`
}
const courseLink=(c,d,force=false)=>'play:'+c.id+(Number.isInteger(d)?':'+d:'')+(force?':new':'');
function caseRow(c,d){
 let v=db.done[c.id],run=db.runs[c.id],isDay=Number.isInteger(d),done=isDay?db.sessions[d+'-'+c.id]:v;
 return B(courseLink(c,d),`<span class="eDisc ${done?'ok':''}">${glyph(done?'check':run?'time':'play',19)}</span><span class="eName"><b>${c.title}</b><small>${c.patient} · ${c.steps.length} étapes</small>${run?progress(run.i,c.steps.length):''}</span><small class="eBadge">${run?'Reprendre':done?'Fait':c.exams.length?examName(c.exams[0]):'Jouer'}</small>`,'eRow')
}
function themeTile(k){
 let [name,icon]=topics[k],rows=byGroup(k),passed=rows.filter(c=>db.done[c.id]).length;
 return B('topic:'+k,`<i>${glyph(icon,25)}</i><b>${name}</b><small>${passed?passed+' / '+rows.length+' faits':rows.length+' cas'}</small>`,'eTile t-'+k)
}
let signScene=null;
const missedSigns=()=>signs.filter(x=>db.signMiss?.[x.id]);
function signEntry(){
 const n=db.signRun?.answers.length||0;
 return B('signes',glyph('scope',25)+'<span><b>Défi d’observation 3D</b><small>'+
   (n&&n<db.signRun.queue.length?'Reprendre · '+n+' / '+db.signRun.queue.length:missedSigns().length?missedSigns().length+' à revoir':signs.length+' scènes · Repère le signe clinique')+'</small></span>›','signEntry')
}
function signsSummary(){
 const {answers,queue,xp}=db.signRun;
 const n=answers.filter(x=>x.pick===0).length,miss=missedSigns().length;
 page('Thèmes',`<div class="eFinish">${glyph('cup',43)}${tag('Défi d’observation')}<h1>${n} / ${queue.length} au premier essai</h1>
   ${progress(n,queue.length)}<p>${xp?'+'+xp+' XP · ':''}${miss?'Reprends les signes manqués ou ouvre le dossier complet.':'Tous les signes de cette série sont acquis.'}</p></div>
   ${miss?mainBtn('signRetry','Revoir mes erreurs · '+miss,'target'):mainBtn('signRestart','Rejouer les '+signs.length+' scènes')}
   <h2 class="eSub">Poursuivre avec un cas</h2>
   ${answers.map(({id,pick})=>B('play:'+id,'<i class="eDisc '+(!pick?'ok':'')+'">'+glyph(pick?'target':'check',17)+'</i><span class="eName"><b>'+signById[id].label+'</b><small>'+ids[id].patient+'</small></span>›','eRow')).join('')}
   ${miss?secondary('signRestart','Rejouer tous les signes','play'):''}
   <a class="eSecond recallLink" href="../index.html">Ma garde du jour</a>`)
}
function showSign(solo){
 // Les exercices ciblés ne remplacent jamais une série en cours.
 if(solo&&!Object.hasOwn(signById,solo))solo=null;
 if(db.signRun?.queue?.length===6&&signs.slice(0,6).every((s,i)=>db.signRun.queue[i]===s.id)&&!db.signRun.retry)
   db.signRun.queue.push(...signs.slice(6).map(s=>s.id));
 if(!db.signRun||!db.signRun.queue?.every(id=>Object.hasOwn(signById,id)))startSigns(db);
 const run=solo?{queue:[solo],answers:[],xp:0}:db.signRun,i=run.answers.length;
 if(i>=run.queue.length)return signsSummary();
 const id=run.queue[i],sign=signById[id],patient=ids[id];
 const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 hub.hidden=true;stage.hidden=false;
 document.body.classList.remove('mixing','hasResult','practiceOnly');
 document.body.classList.add('inPlay','observing');
 if(!started){start(onScene);started=true}
 header('Thèmes','home',B('bilan',glyph('target',18)+' Bilan','eTop'));
 $('#view').classList.remove('atNight','examActive');
 $('#feedback').innerHTML='';
 $('#room').innerHTML='<div class="roomtag">'+glyph('bed',17)+patient.patient+'</div>';
 $('#tools').innerHTML='';
 const tap=id==='stroke'||sign.focus==='breath';
 $('#world').classList.toggle('signTap',tap);
 $('#world').setAttribute('aria-label',sign.label+' · scène 3D. Description disponible sous la question.');
 $('#hud').innerHTML='<div class="sceneClock"></div>'+(sign.focus==='breath'?B('countBreath','+ 1 cycle · <b aria-live="polite">0</b>','countBreath'):'');
 const choices=mixup([0,1,2]);
 panel.innerHTML=`<div class="ePhase"><b>Observation ${i+1} / ${run.queue.length}</b><span>${run.xp} XP</span></div>
 ${progress(i,run.queue.length)}
 <div class="tape"><button type="button" class="tapePlay" data-cmd="signToggle"></button>
 <input id="signSeek" type="range" min="0" max="1000" step="1" value="0" aria-label="Position dans la scène">
 ${B('signReplay','↺','tapeReplay','aria-label="Rejouer la scène"')}</div>
 <div id="signTask"><p>${sign.context}</p><h1>${sign.question}</h1>
 <details class="signAlt" ${reduced?'open':''}><summary>Lire l’observation</summary><p>${sign.description}</p></details>
 <div class="eOpts">${choices.map((pick,j)=>B('signPick:'+pick,'<i>'+('ABC'[j])+'</i><span>'+sign.options[pick]+'</span>','eChoice')).join('')}</div></div>`;
 const seek=$('#signSeek'),toggle=$('.tapePlay'),clock=$('.sceneClock');
 const player=makePlayback(sign,reduced,p=>{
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
 signScene={player,sign,cycles:0,run,solo};
 setState(patient.avatar,patient.mood,patient.v);tray(null);
 bedside(id,id==='strength'?5:0,'film',sign.focus,'',0,['stroke','fracture'].includes(id),{player});
 fitScene();panel.scrollTop=0;$('#drawer').scrollTop=0;
 $('#signTask h1').tabIndex=-1;$('#signTask h1').focus({preventScroll:true});
 save();
}
function answerSign(pick){
 if(!signScene)return;
 const {sign,player,run,solo}=signScene;
 db.signMiss??={};
 const result=scoreSign({signRun:run,signMiss:db.signMiss},sign.id,pick,globalThis.RevisionPath.award);
 if(!result)return;
 player.playing=false;player.seek(1);save();
 $('#world').classList.remove('signTap');
 $('.countBreath')?.remove();
 const {ok,xp}=result;
 if(ok){chime(true);cameraAction('success')}
 const last=run.answers.length===run.queue.length;
 $('#signTask').innerHTML=`<section class="eVerdict ${ok?'yay':'stop'}" role="status" tabindex="-1">
 <div class="eVHead"><i>${glyph(ok?'check':'alert',22)}</i><b>${ok?'Bien observé'+(xp?' · +'+xp+' XP':''):'À revoir'}</b></div>
 ${ok?'':'<p>Ton choix · '+sign.options[pick]+'</p>'}
 <b class="eGiven">${sign.options[0]}</b><p>${sign.why}</p></section>
 ${solo?mainBtn('play:'+sign.id,'Poursuivre avec '+ids[sign.id].patient.split(' ·')[0],'play')+'<a class="eSecond recallLink" href="../index.html?mode=quiz">Retour aux exercices</a>':mainBtn('signNext',last?'Voir mon résultat':'Scène suivante','play')}`;
 $('#signTask section').focus({preventScroll:true});fitScene();panel.scrollTop=0;$('#drawer').scrollTop=0;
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
 <p>${resume?'Reprends à la décision '+(db.runs[resume.id].i+1):next?'Aujourd’hui · '+(schedule(db,d).filter(c=>db.sessions[d+'-'+c.id]).length?'1 cas restant':'2 cas'):review?'Deux cas terminés. Une question pour finir ta garde.':'Retrouve les jours à venir.'}</p>
 ${review?reviewButton(d,'eGo'):B(launch,glyph('play',18)+(resume?'Reprendre':next?'Jouer le cas':'Mon programme'),'eGo')}</div>
 ${signEntry()}<div class="eSection"><h2>Choisis un thème</h2>${B('plan','Plan 30 jours','linkish')}</div>
 <div class="eGrid">${[...groups,'psy'].map(themeTile).join('')}</div>
 <div class="eSection"><h2>Mes révisions</h2></div><div class="eDouble">${secondary('bilan','Mes erreurs · '+eCount(),'target')}${secondary('archive','Annales par année','book')}</div>
 <p class="eInfo">${number()} / ${all.length} cas terminés · Patients fictifs · Formation EVC</p>
 ${B('method','Sources et mode d’emploi','linkish')}`,null,B('bilan',glyph('target',19)+' Bilan · '+number()+'/'+all.length,'eTop'))
}
function topicPage(k){
 let [title,ic,intro]=topics[k],P=k==='psy',rows=byGroup(k);
 let years=new Set(Object.keys(references).filter(id=>references[id].includes(k)&&!id.includes('non-date')).map(id=>id.split('-')[1]));
 const cards=list=>`<div class="eRows">${list.map(c=>caseRow(c)).join('')}</div>`;
 let list=P?`${signEntry()}<details class="eFold"><summary>Exercices de pharmacologie</summary>
 ${secondary('match','Associer marque, DCI et indication','target')}
 ${secondary('doses','Préparer une dose','rx')}
 ${secondary('paliers','Augmenter ou attendre ?','rx')}</details>
 <a class="eSrc" href="../index.html?mode=meds">Médicaments · toutes les familles →</a>
 ${[['Ajustement, associations et PSE',['adjust','resist','pump']],['Confusion et agitation',['haldrop','p0','p7','p12','p13']],['Anxiété, sommeil et chutes',['p4','bottle','p3','p10','p11','withdraw']],['Dépression et humeur',['mood','p2','p6','p8','p5','p9']],['Ordonnance et vigilance',['anti','patch']]].map(([label,seq])=>`<h2 class="eSub">${label}</h2>${cards(seq.map(x=>ids[x]))}`).join('')}`:cards(rows);
 let nearby=Object.keys(references).filter(id=>references[id].includes(k)).sort((a,b)=>b.slice(5,9).localeCompare(a.slice(5,9)));
 page('Thèmes',`<div class="eTitle">${tag(rows.length+' cas · '+rows.filter(c=>db.done[c.id]).length+' terminés')}<h1>${title}</h1><p>${intro}</p></div><details class="eFold eLesson"><summary>${glyph('book',19)} Leçon en 1 minute</summary>${course[k].map((t,i)=>'<p><b>'+['Reconnaître','Agir','Éviter le piège'][i]+'</b><br>'+t+'</p>').join('')}</details><div class="blindLine"><span>Réfléchir avant les choix</span>${B('blind',db.blind?'Activé':'Désactivé','toggleBlind','aria-pressed="'+!!db.blind+'"')}</div>${list}
 <details class="eFold"><summary>Retrouver les sujets du manuel</summary><p>Ce thème apparaît dans les textes de ${years.size} année${years.size>1?'s':''} du recueil. Une mention peut être secondaire.</p>${nearby.map(id=>source(id,k)).join('')}</details>
 ${P?'<details class="eFold"><summary>Approfondir si besoin</summary><p>Le parcours détaillé utilise le vocabulaire des récepteurs.</p><a class="eSrc" href="?mode=theorie">Cours de pharmacologie avancée</a><a class="eSrc" href="?mode=labo">Laboratoire 3D détaillé</a></details>':''}`,'home',B('bilan',glyph('target',19)+' Bilan','linkish'))
}
function plan(){
 const stats=globalThis.RevisionPath.stats();
 const {countdown,previous}=globalThis.RevisionPath.calendar(db);
 const pending=previous[0];
 const record=path.read();
 const completed=days.reduce((sum,[,a,b],i)=>sum+Number(!!db.sessions[i+'-'+a])+Number(!!db.sessions[i+'-'+b])+Number(path.recalled(i,record)),0);
 let j=clock(),exam=db.exam?new Date(db.exam*864e5).toISOString().slice(0,10):'';
 page('Thèmes',`<div class="eTitle">${tag(completed+' / 90 étapes')}<h1>Mon mois EVC${countdown?' · '+countdown:''}</h1>
 <p>Deux cas et un rappel par jour. Reprends tes erreurs à ton rythme.</p><p class="chain">${stats.total} XP${stats.streak?' · '+stats.streak+(stats.streak>1?' jours de suite':' jour actif'):''}</p>${progress(completed,90)}</div>
 <details class="eFold"><summary>${exam?'Échéance personnelle · '+exam.split('-').reverse().join('/'):'Ajuster à ma date d’examen'}</summary><p>Sans date, le programme commence à la première ouverture. La date personnelle place le jour 30 la veille de ton examen. Tous les cas restent accessibles.</p><label>Date de mon épreuve <input type="date" id="exam" value="${exam}"></label>${B('date','Enregistrer','eSecond')+B('noDate','Revenir au calendrier initial','linkish')}</details>
 ${incomplete(db,j)?mainBtn(courseLink(incomplete(db,j),j),'Jouer · '+incomplete(db,j).title):path.recalled(j,record)?mainBtn('home','Autres thèmes'):reviewButton(j)}
 ${pending?secondary(courseLink(ids[pending.id],pending.day),'Rattraper · J'+(pending.day+1)+' · '+ids[pending.id].title,'time'):''}
 ${eCount()?secondary('bilan','Revoir mes erreurs · '+eCount(),'target'):''}
 <div class="dayPath">${days.map(([title],i)=>{
  const cases=schedule(db,i),reviewed=path.recalled(i,record),n=cases.filter(c=>db.sessions[i+'-'+c.id]).length+Number(reviewed);
  return `<details class="eDay ${n===3?'cleared':''}" ${j===i?'open aria-current="step"':''}><summary><small>J${i+1}</small>${title}<span>${n}/3</span></summary>${cases.map(c=>caseRow(c,i)).join('')}<a class="dayRecall" href="${reviewHref(i)}">${reviewed?`✓ Rappel effectué · Revoir`:`Rappel`} · Fiche ${path.chapters[i]} →</a></details>`
 }).join('')}</div>`)
}
function archive(){
 let keys=[...Object.keys(references),...Object.keys(external)].sort((a,b)=>examName(b).split(' ').at(-1).localeCompare(examName(a).split(' ').at(-1)));
 page('Thèmes',`<div class="eTitle">${tag('2009 à 2025')}<h1>Annales</h1><p>Ouvre un sujet, puis joue un cas inspiré du même thème. Les scénarios et les corrigés sont des entraînements.</p></div>
 ${keys.map(k=>`<details class="eDay"><summary>${examName(k)}<span>${external[k]?'Ressource externe':'Manuel'}</span></summary>${source(k,'')}${all.filter(c=>c.exams.includes(k)).map(c=>caseRow(c)).join('')}</details>`).join('')}
 <p>Les années reprennent les libellés de chaque recueil. Le dossier de somnolence en EHPAD est classé 2021 dans le manuel et 2020 dans la source externe. Une section fondamentale reste sans date.</p>${studyLink('prep','Fréquences publiées par PrepEVC')}`)
}
function bilan(){
 let entries=Object.entries(db.miss).sort((a,b)=>a[1].due-b[1].due);
 page('Thèmes',`<div class="eTitle">${tag('Sur cet appareil')}<h1>Mon bilan</h1><p>${number()} cas terminés sur ${all.length} · ${Object.keys(db.doses).length} préparations réussies sur ${cabinet.length}.</p>${progress(number(),all.length)}</div>${missedSigns().length?secondary('signRetry','Signes à revoir · '+missedSigns().length,'scope'):''}<h2 class="eSub">À retravailler · ${entries.length}</h2>
 ${entries.length?'<p>Refais la décision sans aide pour la retirer. Après une erreur, reviens dès le lendemain.</p>'+entries.map(([key,r])=>B('review:'+key,`<span class="eName"><b>${r.title}</b><small>${r.txt}</small></span><i class="eBadge">${r.due<=today()?'À revoir':'Demain'}</i>`,'eRow')).join(''):'<p>Tu retrouveras ici les décisions manquées ou prises avec un indice.</p>'}
 <h2 class="eSub">Mes écrits</h2>${Object.keys(db.copies).filter(id=>ids[id]).map(id=>B('copy:'+id,ids[id].title+' · '+(db.copies[id].done?db.copies[id].n+'/3':'Brouillon'),'eSecond')).join('')||'<p>À la fin de chaque cas, compare ta réponse à trois idées clés.</p>'}
 ${db.past?'<p>Ancienne version · '+db.past+' cas validés. Les nouveaux parcours sont comptés séparément.</p>':''}${secondary('plan','Plan 30 jours','time')}`)
}
function method(){
 show('Comment réviser ?',`<p>1. Choisis un thème, puis un patient.</p><p>2. Essaie une décision. Lis le résultat et avance à ton rythme. Le rappel ne bloque pas la suite.</p><p>3. Écris ta réponse en trois lignes. Le bilan conserve les points à retravailler sur cet appareil.</p>
 <h3>Pourquoi ces thèmes ?</h3><p>Sur 16 sessions analysées par PrepEVC, la confusion revient 8 fois, la dénutrition et les chutes 7 fois chacune, les escarres et les troubles ioniques 6 fois chacun. Ces fréquences passées ne prédisent pas le prochain sujet.</p>${studyLink('prep','Lire l’analyse PrepEVC')}
 <p>Le repérage local des 26 sujets du manuel est distinct. Il cherche des mots, même dans un antécédent. Certains textes retranscrits sont incomplets.</p>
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
 ${mainBtn('calc:'+id,'Faire le calcul','rx')}<p class="eInfo">Exemple chiffré de conversion. La dose doit toujours être individualisée.</p>
 ${externalLink(m.url,'Résumé officiel du produit · France')}</section>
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
function play(c,d,restart=false,revisit){
 caseData=c;modeDay=d;master=revisit;
 const run=!restart&&!revisit&&db.runs[c.id];
 state=run||{i:0,correct:0,helped:false,day:d,seen:[],missed:[],picked:[]};
 if(run&&d===undefined)modeDay=run.day;
 if(!c.training&&!revisit){db.last=c.id;state.day=modeDay;db.runs[c.id]=state;save()}
 if(!c.training&&!started){hub.hidden=true;stage.hidden=false;document.body.classList.add('inPlay');start(onScene);started=true}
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
   if(key.startsWith('arm:')&&signScene.sign.id==='stroke')answerSign(Number(key.split(':')[1]));
   return;
 }
 if(!document.body.classList.contains('inPlay')||caseData.training||reply||modal.open)return;
 if(key==='missedSpot')return note('Vise un repère ou touche-le directement.');
 if(key.startsWith('pick:')&&s.kind==='pick')return choose(+key.split(':')[1]);
 if(['chat','obs','rx'].includes(key))return dossier(key)
}
function currentVitals(){
 let c=caseData,frame=s.frame;
 let v=frame?frame[2]:c.steps.slice(0,idx).reverse().find(x=>x.frame)?.frame[2]||c.v;
 if(!frame)for(const step of c.steps.slice(0,idx+(reply?.ok?1:0)))if(step.repeat)v=step.repeat;

 return v
}
const actions={
 head:'Observer la réponse',talk:'Mener l’entretien',mouth:'Observer la bouche',skin:'Vérifier la peau',breath:'Évaluer la respiration',
 ecg:'Examiner le cœur',belly:'Examiner le ventre',balance:'Observer le mouvement',hip:'Observer sans forcer',knee:'Examiner le genou',
 foot:'Vérifier la rougeur',pulse:'Effectuer les contrôles',sugar:'Lire le lecteur',rx:'Comparer les documents',water:'Observer le geste',meal:'Vérifier les apports'
};
function dossier(what){
 const c=caseData,v=currentVitals();
 if(started&&what==='all')cameraAction('home');
 const completed=c.steps.slice(0,idx+(reply?.ok?1:0));
 const previous=completed.map(x=>'<li>'+(x.opts?x.opts[0]:x.items?x.items.slice(0,x.count).join(', '):x.kind==='dose'?fmt(x.value)+' '+x.unit:x.why)+'</li>').join('');
 const facts=findings(c,completed);
 show(c.patient,`<p>${c.brief}</p><div class="eVitals">Pouls ${v[0]}/min · Tension ${v[1]}/${v[2]}<br>Oxygène ${v[3]} % · ${fmt(v[4])} °C</div>
 <h3>Au fil des soins</h3>${facts||'<p>Les résultats apparaîtront ici au fur et à mesure.</p>'}
 ${s.before?`<h3>${s.before[0]}</h3><p>${s.before[3]}</p>`:''}
 ${c.steps.slice(0,idx+1).filter(x=>x.frame).map(x=>`<h3>${x.frame[0]}</h3><p>${x.frame[3]}</p>`).join('')}
 ${previous?'<h3>Décisions validées</h3><ol>'+previous+'</ol>':''}`,'Retour au patient')
}
function step(n,resuming=false){
 clearTimeout(note.timer);$('#toast').className='toast';$('#toast').textContent='';
 idx=n;s=caseData.steps[n];seen=resuming&&state.collection?.step===idx?[...state.collection.seen]:[];labOrder=s.items?mixup(s.items.map((_,j)=>j)):[];reply=resuming?state.answer||null:null;order=mixup([0,1,2]);mix=0;trial=0;examStage=resuming&&state.gesture?.i===n?state.gesture.n:0;unmasked=false;
 if(!master&&state){state.i=n;save()}
 render();
 if(!master&&state.revised){delete state.revised;save();note('Cas enrichi. Reprends depuis l’examen. Tes autres résultats sont conservés.')}
}
function badge(){
 let c=caseData,total=c.steps.length,n=reply?.ok?idx+1:idx;
 const label={interview:'Interroger',inspect:'Examiner',order:'Bilan',act:s.frame?'Surveiller':s.extension?'Réévaluer':idx===0?'Évaluer':'Décider',exam:examStage?'Au lit du patient':'Examiner',decide:'Indication',select:'Choisir la molécule',regimen:'Prescrire',pick:'Trouver la boîte',dose:s.custom?'Calculer':'Écrire la dose',pour:'Préparer',name:'Retenir'}[s.kind];
 return `<div class="ePhase"><b>${master?'Révision · '+label:(idx+1)+' / '+total+' · '+label}</b>${!reply&&!examStage?B('clue',glyph('help',17)+' Rappel','eHint'):''}</div>${progress(n,total)}`
}
function situation(){
 const c=caseData;
 if(s.frame)return `<p class="eBrief"><b>${s.frame[0]}.</b> ${s.frame[3]}</p>`;
 if(s.kind==='dose'&&!s.custom)return `<p class="eBrief">${med[s.drug].brand} · ${med[s.drug].dci} · Voie orale</p>`;
 if(s.kind==='pour')return `<p class="eTaskNote">${s.label}${s.challenge?' · Vérifie la quantité avant de valider.':''}</p>`;
 if(s.kind==='name')return '';
 const prev=c.steps[idx-1];
 let txt=s.context||prev?.event||(idx===0?c.brief:'');
 if(!master&&prev?.entries)return `<details class="eFold"><summary>Revoir les observations (${prev.entries.length})</summary>${prev.entries.map(e=>'<p><b>'+e[1]+'</b> '+e[2]+'</p>').join('')}</details>`+(txt?'<p class="eBrief">'+txt+'</p>':'');
 if(master&&idx>0){
  const facts=c.steps.slice(0,idx).flatMap(x=>x.entries?x.entries.map(e=>e[2]):x.event?[x.event]:[]);
  txt=[...new Set([c.brief,...facts,txt])].filter(Boolean).join(' ')
 }
 return txt?`<p class="eBrief">${txt}</p>`:''
}
function gesture(n){
 if(examStage)cameraAction('apply:0');
 examStage=n;state.gesture={i:idx,n};save();chime();render()
}
function perform(){
 if(reply||s.kind!=='exam'||!examStage)return;
 if(examStage<(protocol(caseData,s)?.length||1))return gesture(examStage+1);
 record(true,s.opts[0],s.why)
}
function examPanel(){
 const kit=equipment(caseData,s,examStage);
 if(kit)return `<div class="eStep eExam">${tag('Examen · '+examStage+' sur '+kit.count)}${kit.image}<p aria-live="polite">${kit.detail}</p>${mainBtn('perform',kit.action,'target')}<small>Glisse l’objet sur la cible ou touche-la.</small></div>`;
 let id=caseData.id,action=actions[s.focus],detail='Touche le repère sur la scène ou utilise le bouton ci-dessous.';
 if(id==='stand'){
  action=examStage===1?'Mesurer après repos couché':'Mesurer debout avec aide';
  if(examStage===2)detail='Au repos couché · 148/82 mmHg, 76/min. Le patient peut se lever accompagné.';
 }
 if(id==='heel')action='Appuyer doucement puis relâcher';
 if(id==='p1')action='Palper puis lire le volume vésical';
 if(id==='floor')action='Inspecter sans relever';
 if(id==='low')action='Mesurer au doigt';
 return `<div class="eStep eExam">${tag('Geste simulé')}<h1>${s.opts[0]}</h1><p>${detail}</p>${mainBtn('perform',action,'target')}</div>`
}

function isHandover(){
 return !caseData.training&&!master&&!reply&&!idx&&s.kind==='act'&&!state.introDone
}
function handover(){
 const facts=state.facts||[],v=currentVitals();
 const readings='Pouls '+v[0]+'/min · '+v[1]+'/'+v[2]+' mmHg · O₂ '+v[3]+' % · '+fmt(v[4])+' °C';
 return `<div class="eStep eHandover"><h1>Prends la relève</h1>
 <p>${facts.length===2?'Les deux indices sont réunis.':'Glisse la loupe sur les repères ou touche-les.'}</p>
 ${[caseData.brief,readings].map((fact,i)=>B('intro:'+i,`<i>${facts.includes(i)?'✓':i+1}</i><span><b>${i?'Constantes':'Situation'}</b>${facts.includes(i)?'<br>'+fact:''}</span>`,'eChoice examChoice '+(facts.includes(i)?'marked':''))).join('')}
 ${mainBtn('begin','Prendre une décision')}</div>`
}
function sceneTask(c){
 if(reply)return null;
 if(isHandover()||s.kind==='inspect'){
   const complete=isHandover()?state.facts?.length===2:seen.length===s.entries.length;
   return complete?{}:{tool:'lens',label:'Loupe'}
 }
 if(s.kind==='interview')return {speaker:s.entries[seen.at(-1)]?.[0]};
 if(!examStage)return null;
 const f=s.focus,kit=equipment(c,s,examStage),action=kit?.action||'Réaliser le geste';
 let tool='lens';
 if(f==='rx'||f==='ecg'||c.id==='weight'||/^(Noter|Consigner|Transmettre)/.test(action))tool='pad';
 if(f==='pulse')tool='scope';
 if(c.id==='frail'||f==='walk'||/Chronométrer/.test(action))tool='timer';
 if(f==='grip'||/^(Palper|Presser|Relâcher|Rapprocher)/.test(action))tool='glove';
 if(f==='belly'&&examStage===2)tool='scan';
 if(['quiet','stroke'].includes(c.id)||/^(Interroger|Appeler|Écouter)/.test(action))tool='chat';
 return {tool,label:action}
}
function render(){
 let c=caseData;
 if(modal.open)modal.close();hub.hidden=true;stage.hidden=false;
 document.body.classList.add('inPlay');document.body.classList.toggle('practiceOnly',!!c.training);document.body.classList.toggle('hasResult',!!reply);
 document.body.classList.toggle('mixing',s.kind==='pour'&&!reply);
 header(master?'Bilan':c.training?(['recall','paliers'].includes(c.id)?'Psychotropes':'Préparations'):Number.isInteger(modeDay)?'Garde · J'+(modeDay+1):'Cas cliniques',master?'bilan':c.training?(['recall','paliers'].includes(c.id)?'topic:psy':'doses'):Number.isInteger(modeDay)?'plan':'topic:'+c.group,c.training?homeBtn():`<div class="playTools">${B('sound',glyph(db.sound?'sound':'quiet',17),'eTop toggleAudio','aria-label="Sons et dialogues du jeu" aria-pressed="'+!!db.sound+'"')+B('file',glyph('rx',17)+' Dossier','eTop')}</div>`);
 if(!c.training){
 let prior=c.steps.slice(0,idx).reverse().find(x=>x.mood||x.frame);
 let mood=s.frame?.[1]||prior?.mood||prior?.frame?.[1]||c.mood;
 if(reply?.ok&&s.mood)mood=s.mood;

 if(reply?.ok&&idx===c.steps.length-1&&['plate','fear','comfort','heel','agitation'].includes(c.id))mood='well';
 let v=currentVitals();
 setState(c.avatar,mood,v);
 tray(s.kind==='pick'&&!reply?order.map(i=>med[s.boxes[i]]):null);
 const falling=c.id==='floor'&&idx<3||c.id==='fracture'&&idx<2;
 const atHome=falling||c.id==='trauma'&&idx<2||c.id==='stroke'&&idx<4||c.id==='sugar';
 const spot=s.kind==='inspect'&&!reply?s.entries[seen.at(-1)]?.[0]:'';
 $('#view').classList.toggle('examActive',!!(examStage||s.entries||isHandover())&&!reply);
 const next=s.entries?.findIndex((_,i)=>!seen.includes(i));
 const action=isHandover()?['talk','pulse'].map((spot,i)=>B('intro:'+i,i+1,'pin sitePin '+(state.facts?.includes(i)?'done':''),'data-spot="'+spot+'" aria-label="'+(i?'Constantes':'Situation')+'"')).join(''):
 s.kind==='interview'&&!reply&&next>=0?B('observe:'+next,glyph('chat',19),'pin sitePin talkPin','data-spot="talk" aria-label="Question suivante"'):
 s.kind==='inspect'&&!reply?s.entries.map(([spot,name],i)=>B('observe:'+i,i+1,'pin sitePin '+(seen.includes(i)?'done':''),'data-spot="'+spot+'" aria-label="Examiner · '+name+'"')).join(''):examStage&&!reply?B('perform',glyph('target',22),'pin obs probePin','aria-label="Réaliser le geste dans la scène"'):'';
 bedside(c.id,idx,s.kind==='exam'?(reply?.ok?'done':examStage?'armed':''):spot?'observed':'',spot||s.focus,action,examStage,atHome,sceneTask(c));
 $('#view').classList.toggle('atNight',['p3','p10'].includes(c.id)&&!s.frame?.[0]?.includes('matin'));
 $('#room').innerHTML=`<div class="roomtag">${glyph('bed',18)} ${c.patient}${atHome?' · Domicile':''}</div>${falling?B('replay',glyph('play',14)+' Voir les jambes','replayBtn','aria-label="Comparer les membres sans mobiliser le patient"'):''}`;
 $('#tools').innerHTML=['out','home','in'].map((h,j)=>B('cam:'+h,glyph(['out','cam','in'][j],18),'ico','aria-label="'+['Dézoomer','Recentrer','Zoomer'][j]+'"')).join('');
 $('#hud').innerHTML=`<div class="eVitals">${glyph('heart',15)} ${v[0]} <span>${v[1]}/${v[2]}</span> O₂ ${v[3]} % <span>${fmt(v[4])} °C</span></div>`;
 let quote=s.kind==='interview'&&s.entries[seen.at(-1)];
 $('#feedback').innerHTML=quote&&!reply?`<div class="speech3"><b>${speaker(quote[0])}</b> « ${quote[2]} »</div>`:reply?`<div class="eFloat ${reply.ok?'yay':'stop'}">${glyph(reply.ok?'check':'alert',19)} ${reply.ok?(reply.xp?'+'+reply.xp+' XP':'Validé'):'À revoir'}</div>`:'';
 }
 panel.innerHTML=isHandover()?handover():badge()+(reply?result():question());
 fitScene();panel.scrollTop=0;$('#drawer').scrollTop=0;
 if(reply)$('#verdict')?.focus({preventScroll:true});
}
function question(){
 if(s.entries||s.items)return collect();
 if(examStage)return examPanel();
 if(s.opts&&db.blind&&!unmasked&&!caseData.training&&s.kind!=='pick')return `<div class="eStep">${situation()}<h1>${s.ask}</h1><p>Formule ta réponse à voix haute avant de comparer.</p>${secondary('unmask','Afficher les choix','list')}</div>`;
 let title=s.kind==='pour'?'Prépare '+s.ask:s.ask;
 const opts=s.opts?`<div class="eOpts">${order.map((n,j)=>B('pick:'+j,`<i>${'ABC'[j]}</i><span>${s.opts[n]}</span>`,'eChoice')).join('')}</div>`:
 s.kind==='dose'?`<form id="eDose"><label><input id="doseInput" maxlength="7" type="text" inputmode="decimal" placeholder="Valeur" autocomplete="off" aria-label="Réponse en ${s.unit}"><b>${s.unit}</b></label><p role="alert" id="eErr"></p>${mainBtn('submit',s.custom?'Vérifier mon calcul':'Vérifier ma dose','check')}</form>`:
 `<div id="eMix">${mixer(med[s.drug],mix,B,true)}</div>${mainBtn('submit','Vérifier la préparation','check')}`;
 return `<div class="eStep">${situation()}${device()}<h1>${title}</h1>${opts}</div>`
}
const trapCard=t=>'<div class="trap"><b>Piège EVC</b> '+t+'</div>';
function result(){
 let a=reply,c=caseData,last=idx===c.steps.length-1;
 return `<section class="eVerdict ${a.ok?'yay':'stop'}" role="status" id="verdict" tabindex="-1">
 <div class="eVHead"><i>${glyph(a.ok?'check':'alert',25)}</i><b>${a.ok?s.entries?'Observations consignées':'Bonne réponse':'À corriger'}</b></div>
 ${state.chain>=2?`<div class="chain">${state.chain} étapes de suite sans aide</div>`:''}
 <b class="eGiven">${a.ok?'Ta réponse':'Ton choix'} · ${a.choice}</b>
 <p>${a.explain}</p>${s.level!=null&&a.ok?limitCard(med[s.drug],true):''}${s.entries?'<ul class="eKeys">'+s.entries.map(e=>'<li>'+e[2]+'</li>').join('')+'</ul>':''}${a.ok&&s.event?`<div class="eMath readout"><small>${s.items?'Résultats du bilan':s.kind==='exam'?'Résultat de l’examen':s.kind==='pour'&&c.rx?'Ordonnance simulée':'Évolution'}</small>${s.event}</div>`:''}${a.ok&&s.trap?trapCard(s.trap):''}</section>
 ${mainBtn(a.ok?'continue':'retry',a.ok?(master?'Retour au bilan':last?'Voir mon résultat':'Étape suivante'):'Réessayer',a.ok?'check':'scope')}
 ${!a.ok?B('clue','Voir la correction','linkish wideBtn'):''}`
}
function record(ok,choice,explain){
 if(reply)return;
 stopDialogue();
 clearTimeout(note.timer);$('#toast').textContent='';$('#toast').className='toast';
 const c=caseData,mark=master?.key||(s.level!=null?'pal-'+s.level:null)||(c.id==='recall'?'name-'+s.drug:c.id+'_'+idx);
 const first=!trial&&!state.helped;
 if(s.level!=null){
   db.paliers??={};
   if(ok&&first)db.paliers[s.level]=true;
   else delete db.paliers[s.level];
 }
 if(!s.entries&&(!ok||state.helped)){
  state.helped=true;
  db.miss[mark]={title:c.title,txt:s.ask,id:c.id,i:s.level??idx,drug:s.drug||c.drug,due:today()+1};
  if(!state.missed.includes(idx))state.missed.push(idx)
 }else if(first)delete db.miss[mark];
 if(ok){if(first&&!s.entries)state.correct++;if(s.kind==='pour')db.doses[s.drug]=true;}
 const xp=ok?globalThis.RevisionPath.award('cas-'+mark,s.entries||!first?2:5):0;
 state.xp=(state.xp||0)+xp;
 state.chain=ok&&first?(state.chain||0)+1:0;
 trial++;reply={ok,choice,explain,xp};state.answer=reply;
 save();cameraAction('home');render();if(ok){chime(true);cameraAction('success')}
}
function choose(j){
 if(!s.opts||reply||examStage)return;
 const n=order[j];
 if(n===undefined)return;
 if(!idx)state.introDone=true;
 if(n===0&&s.kind==='exam'&&protocol(caseData,s)?.length>1)return gesture(1);
 const explanation=n===0?s.why:(s.feedback?.[n]||'')+(s.feedback?.[n]?' ':'')+(s.kind==='pick'||s.kind==='name'||s.feedback?'':s.why);
 record(n===0,s.opts[n],explanation)
}
function submit(){
 if(reply)return;
 if(s.kind==='dose'){
  const value=$('#doseInput').value.trim().replace(',','.');
  if(!/^(?:\d+(?:\.\d+)?|\.\d+)$/.test(value)||+value<=0){$('#eErr').textContent='Saisis un nombre positif. Virgule ou point accepté.';return}
  const ok=+value===s.value;
  record(ok,fmt(+value)+' '+s.unit,(ok?'':+value>s.value?'Trop élevé pour la question. ':'Trop faible pour la question. ')+s.why)
 }else if(s.kind==='pour'){
  const m=med[s.drug],ok=Math.abs(mix-s.n)<.00001;
  record(ok,fmt(mix)+' '+unit(m,mix)+' · '+fmt(mix*m.strength)+' mg',(ok?'':mix>s.n?'Quantité trop grande. ':'Quantité insuffisante. ')+s.why)
 }
}
function clue(){
 let full=reply&&!reply.ok;
 if(!reply){state.helped=true;save()}
 let html=`<p>${full?s.why:s.hint}</p>`;
 if(s.opts&&full)html=`<div class="eMath">${s.opts[0]}</div>`+html;
 if(s.items&&full)html='<div class="eMath">'+s.items.slice(0,s.count).join(' · ')+'</div>'+html;
 if(!s.custom&&(s.kind==='dose'||s.kind==='pour')){
  const m=med[s.drug];
  html+=`<div class="eMath">${m.brand} · ${m.form}</div>`+(s.kind==='pour'&&!full?`<details class="eFold"><summary>Calcul expliqué</summary>${s.why}</details>`:'')+externalLink(m.url,'Vérifier la présentation')
 }
 if(full&&s.kind==='exam')html='<p>'+s.opts[0]+'</p><p>Choisis cet examen pour découvrir le résultat.</p>';
 if(!full&&s.kind==='dose'&&!s.custom)html+='<details class="eFold"><summary>Afficher le repère de dose</summary><p>'+fmt(s.value)+' '+s.unit+'. Vérifie la fréquence dans le dossier.</p></details>';
 show(full?'Correction':'Rappel',html,full?'Retour au résultat':'Retour à la question')
}


function advance(){
 const c=caseData;
 if(master)return go('bilan');
 state.helped=false;state.answer=null;delete state.gesture;
 if(idx+1<c.steps.length)return step(idx+1);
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
 const decisions=c.steps.filter(x=>!x.entries).length;
 const missed=state.missed.filter(i=>!c.steps[i]?.entries);
 const n=decisions-new Set(missed).size;
 db.done[c.id]={n,xp:state.xp||0,best:Math.max(n,previous?.total===decisions?previous.best||0:0),total:decisions,missed,day:today()};
 if(Number.isInteger(modeDay)&&days[modeDay]?.slice(1).includes(c.id))db.sessions[modeDay+'-'+c.id]=true;
 else if(schedule(db).includes(c))db.sessions[clock()+'-'+c.id]=true;
 delete db.runs[c.id];db.last=Object.keys(db.runs).filter(k=>ids[k]).at(-1);save();go('finish:'+c.id+(Number.isInteger(modeDay)?':'+modeDay:''),true)
}
function finish(c,d){
 let score=db.done[c.id],next=Number.isInteger(d)?incomplete(db,d):byGroup(c.group).find(other=>!db.done[other.id]);
 let more=next?mainBtn(courseLink(next,d),'Cas suivant · '+next.title,'play'):secondary(Number.isInteger(d)?'plan':'home',Number.isInteger(d)?'Voir le plan':'Autres thèmes','list');
 const chapter=Number.isInteger(d)&&!next?globalThis.RevisionPath.chapters[d]:globalThis.RevisionPath.chapter(c.id);
 const recall=`<a class="${next?'eSecond':'ePrimary'} recallLink" href="${Number.isInteger(d)&&!next?reviewHref(d):ehome+'?fiche='+chapter+'&amp;rappel=1'}">${glyph('book',18)} ${Number.isInteger(d)&&!next&&path.recalled(d)?'Revoir la fiche':'Rappel de la fiche'} ${chapter}</a>`;
 let missed=(score.missed||[]).map(i=>c.steps[i]).filter(Boolean);
 page(topics[c.group][0],`<div class="eFinish">${glyph('cup',43)}<h1>Cas validé${score.xp?' · +'+score.xp+' XP':''}</h1><p>${score.n} / ${score.total} décisions réussies sans aide au premier essai</p>${progress(score.n,score.total)}</div>
 ${next?more:recall}
 <div class="eBlock">${tag('À retenir · '+c.title)}<ol class="eKeys">${c.memo.map(p=>'<li>'+p+'</li>').join('')}</ol>
 ${trapCard(c.trap)}${limitCard(med[c.drug],true)}${c.group==='psy'?secondary('paliers','Travailler les paliers et limites','rx'):''}${c.rx?`<div class="eMath"><b>Ordonnance initiale simulée · ${med[c.drug].brand} · ${med[c.drug].dci}</b><p>${c.rx}</p><p>${med[c.drug].effect}</p></div>`:''}
 ${missed.length?`<details class="eFold"><summary>Mes points à revoir · ${missed.length}</summary>${missed.map(x=>`<p><b>${x.ask}</b><br>${x.why}</p>`).join('')}</details>`:''}</div>
 ${next?(Number.isInteger(d)?'':recall):more}
 <details class="eFold"><summary>Correction étape par étape</summary>${c.steps.map((x,n)=>`<p><b>${n+1}. ${x.ask}</b><br>${x.opts?.[0]||x.items?.slice(0,x.count).join(' · ')||x.entries?.map(e=>e[2]).join(' ')||(x.kind==='dose'?fmt(x.value)+' '+x.unit:'')}<br>${x.why}${x.event?'<br>'+x.event:''}</p>`).join('')}</details>
 ${B('copy:'+c.id+(Number.isInteger(d)?':'+d:''),'Brouillon facultatif · autoévaluation','linkish wideBtn')}
 ${resources(c)}${B(courseLink(c,d,true),'Rejouer le cas','linkish wideBtn')}`,'topic:'+c.group)
}
function copy(c,d){
 const entry=db.copies[c.id]||{},frame=c.steps.find(x=>x.frame)?.frame;
 page('Retour',`<div class="eTitle">${tag('Entraînement à l’écrit · '+c.title)}<h1>À toi de répondre</h1><p>${c.patient}. ${c.brief} ${c.steps.flatMap(x=>x.entries?x.entries.map(e=>e[2]):x.event?[x.event]:[]).join(' ')} ${frame?frame[3]:''}</p></div><div class="eBlock">
 <label for="eTxt"><b>${c.question}</b></label><textarea id="eTxt" maxlength="1600" rows="5" placeholder="1. Problème et arguments&#10;2. Décision&#10;3. Surveillance"></textarea>
 <small>Cas fictif. N’inscris aucune donnée réelle. Brouillon conservé sur cet appareil.</small>${mainBtn('correct','Comparer au corrigé','check')}<div id="copyResult"></div></div>${resources(c)}`,db.done[c.id]?'finish:'+c.id+(Number.isInteger(d)?':'+d:''):'bilan');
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
 stopDialogue();
 if(signScene){
   signScene=null;document.body.classList.remove('observing');
   $('#world').classList.remove('signTap');
   $('#world').setAttribute('aria-label','Chambre 3D, faire glisser pour tourner la vue');
 }
 route=next;modal.close();document.body.classList.remove('practiceOnly');
 if(!skip){try{history[replace?'replaceState':'pushState']({},'',location.pathname+location.search+'#'+next)}catch{}}
 switch(cmd){
  case 'topic':if(Object.hasOwn(topics,id))return topicPage(id);break;
  case 'signes':return showSign(id);
  case 'plan':return plan();
  case 'archive':return archive();
  case 'bilan':return bilan();
  case 'play':if(c)return play(c,days[d]?.slice(1).includes(id)?d:undefined,day==='new'||restart==='new');break;
  case 'finish':if(c&&db.done[id])return finish(c,d);break;
  case 'copy':if(c)return copy(c,d);break;
  case 'doses':case 'shelf':return shelf(cmd==='doses');
  case 'drug':if(Object.hasOwn(med,id))return drug(id);break;
  case 'calc':if(Object.hasOwn(med,id))return play(startReview(id));break;
  case 'match':return arrows({db,save,B,glyph,mixup,page,all,tag,mainBtn,secondary});
  case 'paliers':return play(levels());
  case 'recall':return play(nameQuiz());
  case 'review':if(Object.hasOwn(db.miss,id))return review(id);return bilan()
 }
 home()
}
function handle(action){
 const [a,v]=action.split(':'), [_,id,d]=route.split(':');
 switch(a){
  case 'countBreath':return countCycle();
  case 'signToggle':if(signScene?.player.fraction===1)countCycle(true);return signScene?.player.toggle();
  case 'signReplay':if(signScene){countCycle(true);signScene.player.playing=true;signScene.player.seek(0)}return;
  case 'signPick':return answerSign(+v);
  case 'signNext':return go('signes',true);
  case 'signRestart':case 'signRetry':startSigns(db,a==='signRetry');return go('signes',route==='signes');
  case 'sound':{
   db.sound=!db.sound;save();chime();
   if(!db.sound)stopDialogue();
   else if(s.kind==='interview'&&seen.length&&!reply)speak(s.entries[seen.at(-1)][2]);
   else window.speechSynthesis?.getVoices();
   const b=$('.toggleAudio');b.setAttribute('aria-pressed',String(db.sound));b.innerHTML=glyph(db.sound?'sound':'quiet',17);return
  }
  case 'intro':if(isHandover()){
    cameraAction('apply:'+v);state.facts=[...new Set([...(state.facts||[]),+v])];save();render();chime()
  }return;
  case 'begin':if(isHandover()){state.introDone=true;save();render()}return;
  case 'method':return method();
  case 'close':modal.close();cameraAction('home');return;
  case 'date':{let date=$('#exam').value;if(!date)return note('Choisis la date de ton épreuve.');
   let t=globalThis.RevisionPath.parseExam(date);if(!t)return note('Choisis une date à venir.');
   db.exam=t;save();return plan()}
  case 'noDate':delete db.exam;save();return plan();
  case 'observe':case 'lab':case 'sendLabs':case 'collected':return exploreAction(a,+v);
  case 'file':return dossier('all');
  case 'perform':return perform();
  case 'replay':return replay();
  case 'unmask':unmasked=true;return render();
  case 'blind':db.blind=!db.blind;save();return topicPage(id);
  case 'cam':return cameraAction(v);
  case 'pick':return choose(+v);
  case 'clue':return clue();
  case 'submit':return submit();
  case 'retry':if(!reply||reply.ok)return;reply=null;state.answer=null;seen=[];delete state.collection;mix=0;save();return render();
  case 'continue':if(!reply?.ok)return;return advance();
  case 'more':case 'less':case 'big':case 'empty':{
   let m=med[s.drug],cap=m.type==='patch'?2:m.type==='pip'?20:m.type==='gt'?40:m.type==='ser'?50:m.type==='ml'?2:8;
   let next=a==='empty'?0:mix+(a==='more'?m.step:a==='less'?-m.step:m.type==='gt'?5:1);
   if(next>cap)return note('Limite de la représentation atteinte. Vérifie le rappel.');
   mix=Math.max(0,+next.toFixed(3));$('#eMix').innerHTML=mixer(m,mix,B,true);return
  }
  case 'correct':case 'assess':return correct(ids[id],d===undefined?undefined:+d,a==='assess');
  default:if(a==='shelf'||a==='doses'){search='';family=-1;filterType=''}
   go(action)
 }
}
// Deux actions différentes peuvent se suivre au même endroit sur écran tactile.
let lastCommand='';
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-cmd]');if(!b||b.disabled)return;
 if(e.detail>1&&lastCommand===b.dataset.cmd&&['pick','sendLabs','collected','continue','retry','submit','perform','unmask','signPick','signNext'].includes(b.dataset.cmd.split(':')[0]))return;
 lastCommand=b.dataset.cmd;
 handle(b.dataset.cmd)
});
document.addEventListener('input',e=>{if(e.target.id==='searchDrug'){search=e.target.value;catalog(route==='doses')}});
document.addEventListener('change',e=>{if(e.target.id==='family'){if(route==='doses')filterType=e.target.value;else family=e.target.value===''?-1:+e.target.value;catalog(route==='doses')}});
document.addEventListener('submit',e=>{if(e.target.id==='eDose'){e.preventDefault();submit()}});
modal.addEventListener('close',()=>cameraAction('home'));
const routes={signes:'signes',debut:'home',cours:'topic:psy',suite:'home',fiches:'shelf',doses:'doses',bilan:'bilan',plan:'plan',annales:'archive',psy:'topic:psy',jour:'plan'};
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
