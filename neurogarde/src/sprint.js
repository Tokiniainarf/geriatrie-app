import {course} from './suite.js';
import {I} from './icons.js';
import {book,sources} from './data.js';
import {med,labels,cabinet,unit,fmt,shortForm} from './armoire.js';
import {references} from './indexation.js';
import {external,links} from './sources.js';
import {topics,q,pour} from './circuit.js';
import {all,ids,groups,byGroup,read,key,today,schedule,days,dayIndex,incomplete} from './programme.js';
import {start,setState,tray,cameraAction,markers} from './ward.js';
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
let saved=true,started=false,route='',search='',family=-1,filterType='',state,caseData,s,idx,reply,order=[],mix=0,modeDay,trial=0,master;
const save=()=>{try{localStorage.setItem(key,JSON.stringify(db))}catch{saved=false}};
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
 document.body.classList.remove('inPlay','mixing','hasResult');stage.hidden=true;hub.hidden=false;header(name,up,right);hub.innerHTML=`<div class="ePage">${html}${saved?'':'<p class="eWarning">Stockage indisponible. Garde cette page ouverte pour conserver ta séance.</p>'}</div>`;hub.scrollTop=0
}
const examName=k=>external[k]?({F:'EVCF',P:'EVCP',I:'QCM interne'}[k[0]]+' 20'+k.slice(1)):k.slice(0,4).toUpperCase()+' '+(k.includes('non-date')?'sans date':k.split('-')[1]);
function source(k,topic){
 const name=examName(k);
 if(external[k])return externalLink(external[k],name+' · Sujets de concours');
 return `<a class="eSrc" href="${ehome}?sujet=${k}&theme=${topic}">${name} · Manuel</a>`
}
const studyLink=(k,title)=>links[k]?externalLink(links[k],title||new URL(links[k]).hostname.replace('www.','')):'';
function resources(c){
 return `<details class="eFold"><summary>Annales et références</summary><p>Scénario original. Les sujets ci-dessous traitent de thèmes proches. Les corrections sont pédagogiques.</p>${c.exams.map(k=>source(k,c.group)).join('')}${studyLink(c.source)}${c.drug?externalLink(med[c.drug].url,'Notice et RCP · '+med[c.drug].brand):''}</details>`
}
const courseLink=(c,d,force=false)=>'play:'+c.id+(Number.isInteger(d)?':'+d:'')+(force?':new':'');
function caseRow(c,d){
 let v=db.done[c.id],run=db.runs[c.id],isDay=Number.isInteger(d),done=isDay?db.sessions[d+'-'+c.id]:v;
 return B(courseLink(c,d),`<span class="eDisc ${done?'ok':''}">${glyph(done?'check':run?'time':'play',19)}</span><span class="eName"><b>${c.title}</b><small>${c.patient} · ${c.steps.length} décisions</small>${run?progress(run.i,c.steps.length):''}</span><small class="eBadge">${run?'Reprendre':done?'Fait':c.group==='psy'&&c.drug?med[c.drug].brand:c.exams.length?examName(c.exams[0]):'Jouer'}</small>`,'eRow')
}
function themeTile(k){
 let [name,icon]=topics[k],rows=byGroup(k),passed=rows.filter(c=>db.done[c.id]).length;
 return B('topic:'+k,`<i>${glyph(icon,25)}</i><b>${name}</b><small>${passed?passed+' / '+rows.length+' faits':rows.length+' cas'}</small>`,'eTile t-'+k)
}
function home(){
 let d=clock(),next=incomplete(db,d),k=ids[db.last],resume=k&&db.runs[k.id]?k:null;
 let launch=resume?courseLink(resume,db.runs[resume.id].day):next?courseLink(next,d):'plan';
 let caption=resume?resume.title:next?next.title:'Séance terminée';
 page('',`<div class="eCover">
 ${tag('Objectif EVC · Jour '+(d+1)+' / 30')}<h1>${caption}</h1>
 <p>${resume?'Reprends à la décision '+(db.runs[resume.id].i+1):next?'Aujourd’hui · '+(schedule(db,d).filter(c=>db.sessions[d+'-'+c.id]).length?'1 cas restant':'2 cas'):'Retrouve les jours à venir.'}</p>
 ${B(launch,glyph('play',18)+(resume?'Reprendre':next?'Jouer le cas':'Mon programme'),'eGo')}</div>
 <div class="eSection"><h2>Choisis un thème</h2>${B('plan','Plan 30 jours','linkish')}</div>
 <div class="eGrid">${groups.slice(0,6).map(themeTile).join('')}</div>
 ${B('topic:psy',`<i>${glyph('pill',28)}</i><span><b>Psychotropes</b><small>Cas, médicaments et doses</small></span>${glyph('play',21)}`,'psyBar')}
 <div class="eSection"><h2>Autres thèmes</h2></div><div class="eGrid altGrid">${groups.slice(6).map(themeTile).join('')}</div>
 <div class="eSection"><h2>Mes révisions</h2></div><div class="eDouble">${secondary('bilan','Mes erreurs · '+eCount(),'target')}${secondary('archive','Annales par année','book')}</div>
 <p class="eInfo">${number()} / ${all.length} cas terminés · Patients fictifs · Formation EVC</p>
 ${B('method','Sources et mode d’emploi','linkish')}`,null,B('bilan',glyph('target',19)+' Bilan · '+number()+'/'+all.length,'eTop'))
}
function topicPage(k){
 let [title,ic,intro]=topics[k],P=k==='psy',rows=byGroup(k);
 let years=new Set(Object.keys(references).filter(id=>references[id].includes(k)&&!id.includes('non-date')).map(id=>id.split('-')[1]));
 const cards=list=>`<div class="eRows">${list.map(c=>caseRow(c)).join('')}</div>`;
 let list=P?`<div class="eDouble">${secondary('shelf','Fiches médicaments','pill')}${secondary('doses','Préparer une dose','rx')}</div>${secondary('recall','Défi · marque et substance','target')}
 ${[['Confusion et agitation',['haldrop','p0','p7','p12','p13']],['Anxiété, sommeil et chutes',['p4','bottle','p3','p10','p11','withdraw']],['Dépression et humeur',['mood','p2','p6','p8','p5','p9']],['Ordonnance et vigilance',['anti','patch']]].map(([label,seq])=>`<h2 class="eSub">${label}</h2>${cards(seq.map(x=>ids[x]))}`).join('')}`:cards(rows);
 let nearby=Object.keys(references).filter(id=>references[id].includes(k)).sort((a,b)=>b.slice(5,9).localeCompare(a.slice(5,9)));
 page('Thèmes',`<div class="eTitle">${tag(rows.length+' cas · '+rows.filter(c=>db.done[c.id]).length+' terminés')}<h1>${title}</h1><p>${intro}</p></div><details class="eFold eLesson"><summary>${glyph('book',19)} Leçon en 1 minute</summary>${course[k].map((t,i)=>'<p><b>'+['Reconnaître','Agir','Éviter le piège'][i]+'</b><br>'+t+'</p>').join('')}</details>${list}
 <details class="eFold"><summary>Retrouver les sujets du manuel</summary><p>Ce thème apparaît dans les textes de ${years.size} année${years.size>1?'s':''} du recueil. Une mention peut être secondaire.</p>${nearby.map(id=>source(id,k)).join('')}</details>
 ${P?'<details class="eFold"><summary>Approfondir si besoin</summary><p>Le parcours détaillé utilise le vocabulaire des récepteurs.</p><a class="eSrc" href="?mode=theorie">Cours de pharmacologie avancée</a><a class="eSrc" href="?mode=labo">Laboratoire 3D détaillé</a></details>':''}`,'home',B('bilan',glyph('target',19)+' Bilan','linkish'))
}
function plan(){
 let j=clock(),exam=db.exam?new Date(db.exam*864e5).toISOString().slice(0,10):'';
 page('Thèmes',`<div class="eTitle">${tag('2 cas par jour · '+Object.keys(db.sessions).length+' / 60 passages')}<h1>Mon mois EVC</h1>
 <p>Joue deux cas, écris trois lignes, puis reprends tes erreurs. Les derniers jours reprennent des pièges déjà vus.</p>${progress(Object.keys(db.sessions).length,60)}</div>
 <details class="eFold"><summary>${exam?'Échéance personnelle · '+exam.split('-').reverse().join('/'):'Ajuster à ma date d’examen'}</summary><p>Sans date, le programme commence à la première ouverture. La date personnelle place le jour 30 la veille de ton examen. Tous les cas restent accessibles.</p><label>Date de mon épreuve <input type="date" id="exam" value="${exam}"></label>${B('date','Enregistrer','eSecond')+B('noDate','Revenir au calendrier initial','linkish')}</details>
 ${eCount()?secondary('bilan','Revoir mes erreurs · '+eCount(),'target'):''}
 ${days.map(([title],i)=>`<details class="eDay" ${j===i?'open':''}><summary><small>J${i+1}</small>${title}<span>${schedule(db,i).filter(c=>db.sessions[i+'-'+c.id]).length}/2</span></summary>${schedule(db,i).map(c=>caseRow(c,i)).join('')}</details>`).join('')}`)
}
function archive(){
 let keys=[...Object.keys(references),...Object.keys(external)].sort((a,b)=>examName(b).split(' ').at(-1).localeCompare(examName(a).split(' ').at(-1)));
 page('Thèmes',`<div class="eTitle">${tag('2009 à 2025')}<h1>Annales</h1><p>Ouvre un sujet, puis joue un cas inspiré du même thème. Les scénarios et les corrigés sont des entraînements.</p></div>
 ${keys.map(k=>`<details class="eDay"><summary>${examName(k)}<span>${external[k]?'Ressource externe':'Manuel'}</span></summary>${source(k,'')}${all.filter(c=>c.exams.includes(k)).map(c=>caseRow(c)).join('')}</details>`).join('')}
 <p>Les années reprennent les libellés de chaque recueil. Le dossier de somnolence en EHPAD est classé 2021 dans le manuel et 2020 dans la source externe. Une section fondamentale reste sans date.</p>${studyLink('prep','Fréquences publiées par PrepEVC')}`)
}
function bilan(){
 let entries=Object.entries(db.miss).sort((a,b)=>a[1].due-b[1].due);
 page('Thèmes',`<div class="eTitle">${tag('Sur cet appareil')}<h1>Mon bilan</h1><p>${number()} cas terminés sur ${all.length} · ${Object.keys(db.doses).length} préparations réussies sur ${cabinet.length}.</p>${progress(number(),all.length)}</div><h2 class="eSub">À retravailler · ${entries.length}</h2>
 ${entries.length?'<p>Refais la décision sans aide pour la retirer. Après une erreur, reviens dès le lendemain.</p>'+entries.map(([key,r])=>B('review:'+key,`<span class="eName"><b>${r.title}</b><small>${r.txt}</small></span><i class="eBadge">${r.due<=today()?'À revoir':'Demain'}</i>`,'eRow')).join(''):'<p>Tu retrouveras ici les décisions manquées ou prises avec un indice.</p>'}
 <h2 class="eSub">Mes écrits</h2>${Object.keys(db.copies).filter(id=>ids[id]).map(id=>B('copy:'+id,ids[id].title+' · '+(db.copies[id].done?db.copies[id].n+'/3':'Brouillon'),'eSecond')).join('')||'<p>À la fin de chaque cas, compare ta réponse à trois idées clés.</p>'}
 ${db.past?'<p>Ancienne version · '+db.past+' cas validés. Les nouveaux parcours sont comptés séparément.</p>':''}${secondary('plan','Plan 30 jours','time')}`)
}
function method(){
 show('Comment réviser ?',`<p>1. Choisis un thème, puis un patient.</p><p>2. Essaie une décision. Lis le résultat et avance à ton rythme. Le rappel ne bloque pas la suite.</p><p>3. Écris ta réponse en trois lignes. Le bilan conserve les points à retravailler sur cet appareil.</p>
 <h3>Pourquoi ces thèmes ?</h3><p>Sur 16 sessions analysées par PrepEVC, la confusion revient 8 fois, la dénutrition et les chutes 7 fois chacune, les escarres et les troubles ioniques 6 fois chacun. Ces fréquences passées ne prédisent pas le prochain sujet.</p>${studyLink('prep','Lire l’analyse PrepEVC')}
 <p>Le repérage local des 26 sujets du manuel est distinct. Il cherche des mots, même dans un antécédent. Certains textes retranscrits sont incomplets.</p>
 <h3>Cadre pédagogique</h3><p>Les 53 cas sont fictifs. L’animation montre une évolution possible. Ce jeu ne prédit aucun effet individuel. Les calculs ne valent pas prescription. Vérifier la présentation, l’indication, le terrain et le résumé des caractéristiques du produit (RCP) en vigueur.</p>${sources.map(([t,u])=>externalLink(u,t)).join('')}`)
}

function shelf(dose=false){
 page('Psychotropes',`<div class="eTitle">${tag(dose?'Atelier de calcul':'49 psychotropes · 6 traitements associés')}<h1>${dose?'Préparer une dose':'Les médicaments'}</h1>
 <p>${dose?'Lis la forme exacte, puis prépare la quantité demandée. Exercice de calcul sans administration.':'Recherche une marque ou sa substance active (DCI). Ouvre la fiche pour voir l’effet et le risque à retenir.'}</p></div>
 <div class="eSearch"><input type="search" autocomplete="off" placeholder="Nom, DCI ou risque…" aria-label="Rechercher un médicament" id="searchDrug">
 <select aria-label="${dose?'Présentation':'Famille'}" id="family"><option value="">${dose?'Toutes les formes':'Toutes les familles'}</option>${(dose?['Gouttes','Comprimés','Gélules','Seringue ou pipette','Patch']:labels).map((s,i)=>`<option value="${i}">${s}</option>`).join('')}</select></div>
 ${dose?`<div class="eShortcuts">${['hal','zol','ris','bro'].map(id=>B('calc:'+id,med[id].brand,'eTop')).join('')}</div>`:''}<div id="catalog"></div>`,'topic:psy',B(dose?'shelf':'doses',glyph(dose?'book':'rx',18)+(dose?'Fiches':'Doses'),'linkish'));
 $('#searchDrug').value=search;$('#family').value=dose?filterType:family<0?'':String(family);catalog(dose)
}
function catalog(dose){
 const found=cabinet.filter(m=>(dose?filterType===''||[['gt','ser'],['cp'],['gel'],['ml','pip','ser'],['patch']][+filterType].includes(m.type):family<0||m.f===family)&&plain([m.brand,m.dci,m.risk,m.ind,m.detail,m.effect,m.form,labels[m.f]].join(' ')).includes(plain(search.trim())));
 $('#catalog').innerHTML=labels.map((f,i)=>{
 let list=found.filter(m=>m.f===i);
 if(!list.length)return '';
 return `<h2 class="eSub">${f} <small>${list.length}</small></h2><div class="eRows">${list.map(m=>B((dose?'calc:':'drug:')+m.id,`<i class="eDisc" style="color:${m.color};background:${m.color}15">${glyph(dose&&db.doses[m.id]?'check':['gt','ml','pip','ser'].includes(m.type)?'drop':'pill')}</i><span class="eName"><b>${m.dci} <em>· ${m.brand}</em></b><small>${dose?m.form:m.risk}</small></span>${glyph(dose?'play':'book',18)}`,'eRow')).join('')}</div>`
 }).join('')||'<p>Aucun résultat. Essaie une autre orthographe ou change de filtre.</p>'
}
function drug(id){
 const m=med[id];let related=all.filter(c=>c.drug===id&&c.group==='psy');
 page('Médicaments',`<div class="eTitle">${tag(labels[m.f])}<h1>${m.brand} · ${m.dci}</h1><p>${m.ind}</p></div>
 <section class="eBlock"><h3>Effet à retenir</h3><p>${m.effect}</p><div class="eWarning"><b>À surveiller</b><br>${m.risk}</div>
 <h3>${m.form}</h3>${m.dose?'<b>'+m.dose+'</b>':''}<p>${m.detail}</p>${m.warn?'<p>'+m.warn+'</p>':''}${shortForm(m)!==m.form?'<div class="eMath">'+shortForm(m)+'</div>':''}
 ${mainBtn('calc:'+id,'Faire le calcul','rx')}<p class="eInfo">Exemple chiffré de conversion. La dose doit toujours être individualisée.</p>
 ${externalLink(m.url,'Résumé officiel du produit · France')}</section>
 ${related.map(c=>caseRow(c)).join('')}${book[id]?`<details class="eFold"><summary>Explication avancée facultative</summary><a class="eSrc" href="?mode=mission&molecule=${id}">Voir le mécanisme détaillé en 3D</a></details>`:''}`,'shelf')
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
function onScene(key){
 if(!document.body.classList.contains('inPlay')||caseData.training||reply||modal.open)return;
 if(key.startsWith('pick:')&&s.kind==='pick')return choose(+key.split(':')[1]);
 if(['chat','obs','rx'].includes(key))return dossier(key)
}
function currentVitals(){
 let c=caseData,frame=s.frame;
 let v=frame?frame[2]:c.v;
 if(!frame)for(const step of c.steps.slice(0,idx+(reply?.ok?1:0)))if(step.repeat)v=step.repeat;
 if(!frame&&c.id==='p1'&&(idx>3||idx===3&&reply?.ok))v=[92,144,79,98,37.1];
 return v
}
function dossier(what){
 const c=caseData,v=currentVitals();
 if(started)cameraAction(what==='all'?'home':what);
 const previous=c.steps.slice(0,idx+(reply?.ok?1:0)).map((x,i)=>x.opts?'<li>'+x.opts[0]+'</li>':x.kind==='dose'?'<li>'+fmt(x.value)+' '+x.unit+'</li>':'<li>'+x.why+'</li>').join('');
 const facts=c.notes?.map((t,j)=>`<h3>${['Entretien','Examen','Ordonnance'][j]}</h3><p>${t}</p>`);
 let which=['chat','obs','rx'].indexOf(what);
 show(c.patient,`<p>${c.brief}</p><div class="eVitals">Pouls ${v[0]}/min · Tension ${v[1]}/${v[2]}<br>Oxygène ${v[3]} % · ${fmt(v[4])} °C</div>
 ${facts?which>=0?facts[which]:facts.join(''):''}
 ${s.before?`<h3>${s.before[0]}</h3><p>${s.before[3]}</p>`:''}
 ${s.frame?`<h3>${s.frame[0]}</h3><p>${s.frame[3]}</p>`:''}
 ${s.event&&reply?.ok?'<h3>Évolution</h3><p>'+s.event+'</p>':''}
 ${previous?'<h3>Décisions validées</h3><ol>'+previous+'</ol>':''}`,'Retour au patient')
}
function step(n,resuming=false){
 idx=n;s=caseData.steps[n];reply=resuming?state.answer||null:null;order=mixup([0,1,2]);mix=0;trial=0;
 if(!master&&state){state.i=n;save()}
 render()
}
function badge(){
 let c=caseData,total=c.steps.length,n=reply?.ok?idx+1:idx;
 return `<div class="ePhase"><b>${master?'Révision':(idx+1)+' / '+total+' · '+({act:s.frame?'Surveiller':idx===0?'Évaluer':'Décider',pick:'Choisir la boîte',dose:'Vérifier la dose',pour:'Préparer',name:'Retenir'}[s.kind])}</b>${!reply?B('clue',glyph('help',17)+' Rappel','eHint'):''}</div>${progress(n,total)}`
}
const safeNames={p1:'André n’urine plus. Sa vessie est distendue et douloureuse. André a une maladie de Parkinson. L’équipe demande de l’Haldol.',p4:'Temesta tous les jours depuis 9 mois. Somnolence et chute.',p5:'Lithium, anti-inflammatoire récent et déshydratation. Créatinine en hausse.',p12:'Haldol récemment introduit. Sueurs, pouls rapide et enzymes musculaires élevées.',p13:'Escitalopram en cours, QT corrigé de 516 ms et potassium à 3,0 mmol/L.'};
function situation(){
 let c=caseData;
 if(s.frame)return `<p class="eBrief"><b>${s.frame[0]}.</b> ${s.frame[3]}</p>`;
 if(s.kind==='dose')return `<p class="eBrief">${med[s.drug].brand} · ${med[s.drug].form}</p>`;
 if(s.kind==='pour')return `<p class="eTaskNote">${s.label}</p>`;
 if(s.kind==='pick')return '<p class="eTaskNote">Prescription fictive · Choisis la boîte.</p>';
 if(s.kind==='name')return '';
 let txt=idx===0?c.brief:'';
 if(idx===0&&c.id==='p1')txt+=' Son attention fluctue.';
 if(idx===0&&c.id==='p4')txt+=' '+safeNames.p4;
 if(idx===0&&c.id==='p5')txt+=' '+safeNames.p5;
 if(idx===0&&c.id==='p13')txt+=' '+safeNames.p13;
 if(idx===0&&c.id==='p6')txt+=' Diurétique en cours.';
 if(idx===0&&c.id==='p7')txt+=' Introduction spécialisée de clozapine.';
 if(idx===0&&c.id==='p9')txt+=' La lamotrigine est envisagée.';
 if(idx===1&&safeNames[c.id])txt=safeNames[c.id];
 let prev=c.steps[idx-1]?.event;
 if(prev&&s.kind==='act')txt=prev;
 if(master&&idx>0)txt=c.brief+(txt&&txt!==c.brief?' '+txt:'');
 return txt?`<p class="eBrief">${txt}</p>`:''
}
function render(){
 let c=caseData;
 if(modal.open)modal.close();hub.hidden=true;stage.hidden=false;
 document.body.classList.add('inPlay');document.body.classList.toggle('practiceOnly',!!c.training);document.body.classList.toggle('hasResult',!!reply);
 document.body.classList.toggle('mixing',s.kind==='pour'&&!reply);
 header(master?'Bilan':c.training?(c.id==='recall'?'Psychotropes':'Préparations'):topics[c.group][0],master?'bilan':c.training?(c.id==='recall'?'topic:psy':'doses'):'topic:'+c.group,c.training?homeBtn():B('file',glyph('rx',17)+' Dossier','eTop'));
 if(!c.training){
 let mood=s.frame?.[1]||c.steps.slice(0,idx).reverse().find(x=>x.mood)?.mood||c.mood;
 if(reply?.ok&&s.mood)mood=s.mood;
 if(reply?.ok&&c.id==='p1'&&idx>=3)mood='calm';
 if(reply?.ok&&idx===c.steps.length-1&&['plate','fear','comfort','heel','agitation'].includes(c.id))mood='well';
 let v=currentVitals();
 setState(c.avatar,mood,v);
 tray(s.kind==='pick'&&!reply?order.map(i=>med[s.boxes[i]]):null);
 markers('');
 $('#room').innerHTML=`<div class="roomtag">${glyph('bed',18)} ${c.patient}</div>`;
 $('#tools').innerHTML=['out','home','in'].map((h,j)=>B('cam:'+h,glyph(['out','cam','in'][j],18),'ico','aria-label="'+['Dézoomer','Recentrer','Zoomer'][j]+'"')).join('');
 $('#hud').innerHTML=`<div class="eVitals">${glyph('heart',15)} ${v[0]} <span>${v[1]}/${v[2]}</span> O₂ ${v[3]} % <span>${fmt(v[4])} °C</span></div>`;
 $('#feedback').innerHTML=reply?`<div class="eFloat ${reply.ok?'yay':'stop'}">${glyph(reply.ok?'check':'alert',19)} ${reply.ok?'Validé':'À revoir'}</div>`:'';
 }
 panel.innerHTML=badge()+(reply?result():question());
 fitScene();panel.scrollTop=0;$('#drawer').scrollTop=0;
 if(reply)$('#verdict')?.focus({preventScroll:true});
}
function question(){
 let title=s.kind==='pour'?'Prépare '+s.ask:s.ask;
 const opts=s.opts?`<div class="eOpts">${order.map((n,j)=>B('pick:'+j,`<i>${'ABC'[j]}</i><span>${s.opts[n]}</span>`,'eChoice')).join('')}</div>`:
 s.kind==='dose'?`<form id="eDose"><label><input id="doseInput" maxlength="7" type="text" inputmode="decimal" placeholder="Quantité" autocomplete="off" aria-label="Dose en ${s.unit}"><b>${s.unit}</b></label><p role="alert" id="eErr"></p>${mainBtn('submit','Vérifier ma dose','check')}</form>`:
 `<div id="eMix">${mixer(med[s.drug],mix,B)}</div>${mainBtn('submit','Vérifier la préparation','check')}`;
 return `<div class="eStep">${situation()}<h1>${title}</h1>${opts}</div>`
}
function result(){
 let a=reply,c=caseData,last=idx===c.steps.length-1;
 return `<section class="eVerdict ${a.ok?'yay':'stop'}" role="status" id="verdict" tabindex="-1">
 <div class="eVHead"><i>${glyph(a.ok?'check':'alert',25)}</i><b>${a.ok?'Bonne réponse':'À corriger'}</b></div>
 <b class="eGiven">${a.ok?'Ta réponse':'Ton choix'} · ${a.choice}</b>
 <p>${a.explain}</p>${a.ok&&s.event?`<div class="eMath">${s.event}</div>`:''}</section>
 ${mainBtn(a.ok?'continue':'retry',a.ok?(master?'Retour au bilan':last?'Voir mon résultat':'Étape suivante'):'Réessayer',a.ok?'check':'scope')}
 ${!a.ok?B('clue','Voir la correction','linkish wideBtn'):''}`
}
function record(ok,choice,explain){
 if(reply)return;
 const c=caseData,mark=master?.key||(c.id==='recall'?'name-'+s.drug:c.id+'_'+idx);
 const first=!trial&&!state.helped;
 if(!ok||state.helped){
  state.helped=true;
  db.miss[mark]={title:c.title,txt:s.ask,id:c.id,i:idx,drug:s.drug||c.drug,due:today()+1};
  if(!state.missed.includes(idx))state.missed.push(idx)
 }else if(first)delete db.miss[mark];
 if(ok){if(first)state.correct++;if(s.kind==='pour')db.doses[s.drug]=true;}
 trial++;reply={ok,choice,explain};state.answer=reply;
 save();cameraAction('home');render()
}
function choose(j){
 if(!s.opts||reply)return;
 const n=order[j];
 if(n===undefined)return;
 const explanation=n===0?s.why:(s.feedback?.[n]||'')+(s.feedback?.[n]?' ':'')+(s.kind==='pick'||s.kind==='name'||s.feedback?'':s.why);
 record(n===0,s.opts[n],explanation)
}
function submit(){
 if(reply)return;
 if(s.kind==='dose'){
  const value=$('#doseInput').value.trim().replace(',','.');
  if(!/^(?:\d+(?:\.\d+)?|\.\d+)$/.test(value)||+value<=0){$('#eErr').textContent='Saisis un nombre positif. Exemple 0,5.';return}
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
 if(s.kind==='dose'||s.kind==='pour'){
  const m=med[s.drug];
  html+=`<div class="eMath">${m.brand} · ${m.form}</div>`+(s.kind==='pour'&&!full?`<details class="eFold"><summary>Calcul expliqué</summary>${s.why}</details>`:'')+externalLink(m.url,'Vérifier la présentation')
 }
 const c=caseData;
 if(!c.training&&c.intro&&c.intro!==s.hint&&s.kind!=='pour'&&s.kind!=='dose')html+='<h3>La leçon en bref</h3><p>'+c.intro+'</p>';
 show(full?'Correction':'Rappel',html,full?'Retour au résultat':'Retour à la question')
}


function advance(){
 const c=caseData;
 if(master)return go('bilan');
 state.helped=false;state.answer=null;
 if(idx+1<c.steps.length)return step(idx+1);
 if(c.training){
   const calc=c.id!=='recall';
   let k=calc?cabinet.find(m=>!db.doses[m.id]):null;
   return page(calc?'Préparations':'Psychotropes',`<div class="eFinish">${glyph('cup',48)}<h1>${calc?'Calcul terminé':'Défi terminé'}</h1>
   <p>${state.correct} / ${c.steps.length} sans aide au premier essai</p></div>
   ${calc?`<div class="eBlock"><h3>${med[c.drug].brand} · ${med[c.drug].dci}</h3><p>${s.why}</p><p>Vigilance · ${med[c.drug].risk}</p>${secondary('drug:'+c.drug,'Voir la fiche')}</div>`:''}
   ${calc?mainBtn(k?'calc:'+k.id:'doses',k?'Calcul suivant · '+k.brand:'Autre préparation'):mainBtn('recall','Rejouer le défi')}
   ${secondary('bilan','Revoir mes erreurs','target')}`,calc?'doses':'topic:psy')
 }
 const previous=db.done[c.id];
 db.done[c.id]={n:state.correct,best:Math.max(state.correct,previous?.best||0),total:c.steps.length,missed:state.missed,day:today()};
 if(Number.isInteger(modeDay))db.sessions[modeDay+'-'+c.id]=true;
 else if(schedule(db).includes(c))db.sessions[clock()+'-'+c.id]=true;
 delete db.runs[c.id];db.last=Object.keys(db.runs).filter(k=>ids[k]).at(-1);save();go('finish:'+c.id+(Number.isInteger(modeDay)?':'+modeDay:''),true)
}
function finish(c,d){
 let score=db.done[c.id],next=Number.isInteger(d)?incomplete(db,d):byGroup(c.group).find(other=>!db.done[other.id]);
 let more=next?secondary(courseLink(next,d),'Cas suivant · '+next.title,'play'):secondary(Number.isInteger(d)?'plan':'home',Number.isInteger(d)?'Jour validé · Voir le plan':'Autres thèmes','list');
 let missed=score.missed.map(i=>c.steps[i]).filter(Boolean);
 page(topics[c.group][0],`<div class="eFinish">${glyph('cup',43)}<h1>Cas validé</h1><p>${score.n} / ${score.total} réussies sans aide au premier essai</p>${progress(score.n,score.total)}</div>
 <div class="eBlock">${tag('À retenir · '+c.title)}<ol class="eKeys">${c.memo.map(p=>'<li>'+p+'</li>').join('')}</ol>
 ${c.drug?`<div class="eMath">${med[c.drug].brand} · ${med[c.drug].dci}<p>${med[c.drug].effect}</p></div>`:''}
 ${missed.length?`<details class="eFold"><summary>Mes points à revoir · ${missed.length}</summary>${missed.map(x=>`<p><b>${x.ask}</b><br>${x.why}</p>`).join('')}</details>`:''}</div>
 ${mainBtn('copy:'+c.id+(Number.isInteger(d)?':'+d:''),'Répondre en 3 lignes','book')}${more}
 ${resources(c)}${B(courseLink(c,d,true),'Rejouer le cas','linkish wideBtn')}`,'topic:'+c.group)
}
function copy(c,d){
 const entry=db.copies[c.id]||{},frame=c.steps.at(-1).frame;
 page('Retour',`<div class="eTitle">${tag('Écrit type EVC · '+c.title)}<h1>À toi de répondre</h1><p>${c.patient}. ${c.brief} ${c.notes?.join(' ')||''} ${frame?frame[3]:''}</p></div><div class="eBlock">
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
 route=next;modal.close();document.body.classList.remove('practiceOnly');
 if(!skip){try{history[replace?'replaceState':'pushState']({},'',location.pathname+location.search+'#'+next)}catch{}}
 switch(cmd){
  case 'topic':if(Object.hasOwn(topics,id))return topicPage(id);break;
  case 'plan':return plan();
  case 'archive':return archive();
  case 'bilan':return bilan();
  case 'play':if(c)return play(c,d,day==='new'||restart==='new');break;
  case 'finish':if(c&&db.done[id])return finish(c,d);break;
  case 'copy':if(c)return copy(c,d);break;
  case 'doses':case 'shelf':return shelf(cmd==='doses');
  case 'drug':if(Object.hasOwn(med,id))return drug(id);break;
  case 'calc':if(Object.hasOwn(med,id))return play(startReview(id));break;
  case 'recall':return play(nameQuiz());
  case 'review':if(Object.hasOwn(db.miss,id))return review(id);return bilan()
 }
 home()
}
function handle(action){
 const [a,v]=action.split(':'), [_,id,d]=route.split(':');
 switch(a){
  case 'method':return method();
  case 'close':modal.close();cameraAction('home');return;
  case 'date':{let date=$('#exam').value;if(!date)return note('Choisis la date de ton épreuve.');
   let t=Date.parse(date+'T00:00:00Z')/864e5;if(!(t>today()))return note('Choisis une date à venir.');
   db.exam=t;save();return plan()}
  case 'noDate':delete db.exam;save();return plan();
  case 'file':return dossier('all');
  case 'cam':return cameraAction(v);
  case 'pick':return choose(+v);
  case 'clue':return clue();
  case 'submit':return submit();
  case 'retry':if(!reply||reply.ok)return;reply=null;state.answer=null;mix=0;save();return render();
  case 'continue':if(!reply?.ok)return;return advance();
  case 'more':case 'less':case 'big':case 'empty':{
   let m=med[s.drug],cap=m.type==='patch'?2:m.type==='pip'?20:m.type==='gt'?40:m.type==='ser'?50:m.type==='ml'?2:8;
   let next=a==='empty'?0:mix+(a==='more'?m.step:a==='less'?-m.step:m.type==='gt'?5:1);
   if(next>cap)return note('Limite de la représentation atteinte. Vérifie le rappel.');
   mix=Math.max(0,+next.toFixed(3));$('#eMix').innerHTML=mixer(m,mix,B);return
  }
  case 'correct':case 'assess':return correct(ids[id],d===undefined?undefined:+d,a==='assess');
  default:if(a==='shelf'||a==='doses'){search='';family=-1;filterType=''}
   go(action)
 }
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-cmd]');if(!b||b.disabled)return;
 if(e.detail>1&&['pick','continue','retry','submit'].includes(b.dataset.cmd.split(':')[0]))return;
 handle(b.dataset.cmd)
});
document.addEventListener('input',e=>{if(e.target.id==='searchDrug'){search=e.target.value;catalog(route==='doses')}});
document.addEventListener('change',e=>{if(e.target.id==='family'){if(route==='doses')filterType=e.target.value;else family=e.target.value===''?-1:+e.target.value;catalog(route==='doses')}});
document.addEventListener('submit',e=>{if(e.target.id==='eDose'){e.preventDefault();submit()}});
modal.addEventListener('close',()=>cameraAction('home'));
const routes={debut:'home',cours:'topic:psy',suite:'home',fiches:'shelf',doses:'doses',bilan:'bilan',plan:'plan',annales:'archive',psy:'topic:psy',jour:'plan'};
const initial=Object.hasOwn(routes,params.get('mode'))?routes[params.get('mode')]:'home';
function boot(){let r=location.hash.slice(1);go(/^[a-zA-Z0-9:_-]+$/.test(r)?r:initial,false,true)}
window.addEventListener('popstate',boot);boot();
