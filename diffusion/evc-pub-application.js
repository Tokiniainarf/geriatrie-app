/* Même navigation et même progression. Cette cible ne dépend pas du manuel numérisé. */
'use strict';
const appViews=new Map([...document.querySelectorAll('main .view')].map(v=>[v.id.slice(1).toLowerCase(),v]));
let navigating=false,personal=false,previousFocus=null,liveVoice=null;
function putRoute(params={},replace=false){
  if(params.serie&&params.mode==='feed'){
   const from=new URL(location.href).searchParams.get('depuis');
   if(['annales','accueil','sujets'].includes(from))params.depuis=from;
  }
  if(navigating)return;
  const url=new URL(location.href);url.search='';url.hash='';
  for(const [k,v] of Object.entries(params))if(v!=null&&v!=='')url.searchParams.set(k,v);
  if(location.href===url.href)return;
  const depth=history.state?.evcDepth||0;
  history[replace?'replaceState':'pushState']({evcDepth:depth+(replace?0:1)},'',url);
}
const chapterTerms=GuideEVC.map((g,i)=>Pocket.normal([i+1,g[0],...g.slice(10),...(CoursGeriatrie[i]?[CoursGeriatrie[i].title,CoursGeriatrie[i].subject,CoursGeriatrie[i].lead,CoursGeriatrie[i].text,...CoursGeriatrie[i].parts.flatMap(p=>p.body.map(b=>Planches.description(b.media)))]:[...g.slice(1),...GuideCases[i].slice(0,3)]),
 i===12?heelLegends.join(' ')+' appui exsudat nécrose phlyctène stade 1 stade 2 stade 3 stade 4 '+woundExamples.flat().join(' ')+' '+Pansements.terms:i===13?'IMC albuminémie dénutrition poids perte de poids':''].join(' ')));
// Les mêmes passages alimentent la recherche du Manuel et la loupe globale.
// Les numéros des parties, déjà enregistrés par les éditions précédentes, restent stables.
const headingText=t=>t.replaceAll('**','');
const studyIndex=new Map();
function studyPlaces(n){
 if(studyIndex.has(n))return studyIndex.get(n);
 const items=[];
 function place(name,params,weight){
   const item={name,params,weight,heading:Pocket.normal(name),text:''};items.push(item);return item;
 }
 CoursGeriatrie[n-1]?.parts.forEach(({heading,body},i)=>{
   const part={partie:i+1};
   let line=place(heading,part,4),sub=0;
   for(const b of body){
     if(b.sub)line=place(headingText(b.sub),{...part,sous:++sub},5);
     else if(b.media){
       const fig=Planches.get(b.media);
       if(fig)fig.views.forEach((v,j)=>{
          const name=fig.title+(fig.views.length>1?' · '+v.name:'');
          const picture=place(name,{figure:b.media,vue:j+1},6);
          picture.text=Pocket.normal([v.caption,v.alt].join(' '));
       });
       else if(b.media==='figure'&&n===13)heelLegends.forEach((caption,j)=>{
         const picture=place(GuideEVC[n-1][10]+' · '+(j?'Talon libre':'En appui'),{figure:b.media,vue:j+1},6);
         picture.text=Pocket.normal(caption);
       });
     }else{
       const fragment=b.p||b.example||b.note||b.list?.join(' ')||b.table?.flat().join(' ')||'';
       line.text+=' '+Pocket.normal(headingText(fragment));
     }
   }
 });
 studyIndex.set(n,items);
 return items;
}
function studyMatch(n,query){
 const q=Pocket.normal(query?.trim());
 const chapter=CoursGeriatrie[n-1];
 if(!chapter||q.length<2||Pocket.normal(GuideEVC[n-1][0]+' '+chapter.title).includes(q))return null;
 const words=q.split(/\s+/);
 let best=0,place=null;
 for(const item of studyPlaces(n)){
   const all=item.heading+' '+item.text;
   if(!words.every(w=>all.includes(w)))continue;
   const score=words.every(w=>item.heading.includes(w))?20+item.weight:
       (all.includes(q)?8:1)+(item.params.figure?0:1);
   if(score>best){place=item;best=score}
 }
 return place;
}
function libraryMatch(n){
 return studyMatch(n,byId('librarySearch')?.value);
}
function storedChapterPlace(n){
 const key='evc.guide.ch'+n,part=Number(getValue(key)),lesson=CoursGeriatrie[n-1];
 if(!Number.isInteger(part)||part<1||part>(lesson?.parts.length||3))return null;
 const at=jsonValue(key+'.point',null);
 if(lesson&&at?.partie===part){
   if(at.cles===1&&lesson.keys.length)return {part,name:'Points clés',params:{cles:1}};
   const selected=studyPlaces(n).find(p=>at.figure?
     at.figure===p.params.figure&&at.vue===p.params.vue&&lesson.parts[part-1].body.some(b=>b.media===at.figure):
     p.params.partie===part&&p.params.sous===at.sous);
   if(selected)return {part,name:selected.name,params:selected.params};
 }
 return {part,name:lesson?.parts[part-1].heading||GuideTraining[n]?.[part-1]?.[0],params:{partie:part}};
}
window.EvcPublic={
 matchChapter(ch,query){
   const text=chapterTerms[Number(ch.id.slice(2))-1];
   return Pocket.normal(query.trim()).split(/\s+/).every(word=>text.includes(word));
 },
 chapterRow(ch,visited){
   const n=Number(ch.id.slice(2)),last=Number(getValue('evc.guide.'+ch.id));
   const course=CoursGeriatrie[n-1];
   const state=last>=1&&last<=(course?.parts.length||3)?'Reprise au point '+last:visited?'Consulté':course?course.time+' min':'3 questions';
   const label='Chapitre '+String(n).padStart(2,'0'),match=libraryMatch(n);
   return `<span class="chapterArt">${chapterEmblem(n)}</span>
    <span class="ws-chapter-copy"><span class="ws-chapter-meta">${label}${state?' · '+state:''}</span>
    <strong class="ch-row-title">${esc(ch.t)}</strong><span class="chapterTopic">${match?'→ '+esc(match.name):esc(ch.topic)}</span></span>`;
 },
 practice(n){sw('quiz',{n})},
 feedTab(videos,serie,question){if(S.view==='feed')putRoute({mode:videos?'videos':'feed',serie,question},true)},
 memoPosition(memo){if(S.view==='feed')putRoute({mode:'feed',memo},true)},
 onIndex(){putRoute({mode:'synth'},true)},
 paper(id,n){putRoute({sujet:id,question:n>1?n:null},true)}
};
function showCh(id,locationInChapter){
 const n=Number(String(id).replace(/^ch/,''));
 if(!Number.isInteger(n)||!GuideEVC[n-1])return sw('library');
 const key='ch'+n;
 if(S.view==='library'&&locationInChapter===undefined){
   const match=libraryMatch(n);
   if(match)locationInChapter=new URLSearchParams(match.params);
 }
 S.ch=key;
 if(!S.read.includes(key)){S.read.push(key);persist('grd',JSON.stringify(S.read))}
 persist('g_last_chapter',key);
 sw('ch',{chapter:n,locationInChapter});
}
function goBack(){
 const args=new URLSearchParams(location.search);
 if(S.view==='feed'&&args.get('depuis')==='sujets'){
  const s=EvcAnnals.resolve(args.get('serie')),index=Number(args.get('question'));
  if(s?.creator)return sw('sujets',{paper:s.id,index:s.rows[index-1]?index:1,replace:true});
 }
 if(S.view==='feed'&&args.get('depuis')==='annales'){
  const s=EvcAnnals.resolve(args.get('serie')),index=Number(args.get('question'));
  if(s&&!s.href)return sw('annales',{session:s.id,index:Number.isInteger(index)&&s.rows[index-1]?index:1,replace:true});
 }
 if(S.view==='feed'&&args.get('depuis')==='accueil')return sw('home',{replace:true});
 if(history.state?.evcDepth>0)return history.back();
 if(S.view==='synth'&&Fiches.current)return Fiches.back();
 sw(S.view==='ch'?'library':'home',{replace:true});
}
function trainingStrip(){
 return `<nav class="rxDirect" aria-label="Entraînement aux médicaments">
  <a href="neurogarde/index.html#match"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 5h3c6 0 6 14 12 14h3m-3-3 3 3-3 3M3 19h3c6 0 6-14 12-14h3m-3-3 3 3-3 3"/></svg>Jeu des flèches</a>
  <a href="neurogarde/index.html#posologie"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="m8 8 8 8M4 13l9-9a5 5 0 0 1 7 7l-9 9a5 5 0 0 1-7-7Z"/></svg>Posologies</a>
  <a href="neurogarde/index.html#prescription"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M8 3H5v18h14V3h-3M8 2h8v4H8zM9 11h6m-6 5h6"/></svg>Prescription</a>
  <a href="neurogarde/index.html#morphine"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 19h6v-5h6V9h6V4M15 4h6v6"/></svg>Morphine</a>
 </nav>`;
}
function renderHome(){
 WorkspaceUI.renderHome();
 const parent=document.querySelector('#vHome .ws-welcome');
 if(parent&&!document.getElementById('evcAnimatedHome'))parent.insertAdjacentHTML('afterend','<div id="evcAnimatedHome"></div>');
 window.EvcAnnals?.animatedHome?.();
 const id=getValue('g_last_chapter');
 if(!APP_DATA.chapters.some(ch=>ch.id===id))return;
 const mark=storedChapterPlace(+id.slice(2));
 if(mark)byId('resumeStudy').onclick=()=>showCh(id,new URLSearchParams(mark.params));
}
function idleReading(){
 // Certains moteurs déclenchent immédiatement onend lors de cancel().
 // Invalider le segment avant d'annuler empêche le départ du suivant.
 if(liveVoice){liveVoice=null;speechSynthesis.cancel()}
}
function offlineMedia(){
 const view=appViews.get(S.view);
 if(!view)return;
 view.querySelector('.mediaOffline')?.remove();
 if(navigator.onLine!==false)return;
 const label={podcasts:'Hors ligne. Les repères restent disponibles. Reconnecte-toi pour écouter les épisodes.',
   presentations:'Hors ligne. Les diaporamas d’origine demandent une connexion. Les révisions EVC restent accessibles.'}[S.view];
 if(label)view.querySelector('.page-hd')?.insertAdjacentHTML('afterend','<p class="mediaOffline" role="status">'+label+'</p>');
}
function sw(view,opts={}){
 if(S.view==='clinique'&&view!=='clinique'){
   document.querySelector('#clinicalApp .it-local')?._conversation?.stop();
   document.dispatchEvent(new CustomEvent('entretien:pause'));
 }
 if(!appViews.has(view))view='home';
 if(S.view==='feed')BrainFeed.destroy();
 if(S.view==='scores'&&view!=='scores'){appViews.get('scores').onclick=null;appViews.get('scores').replaceChildren()}
 if(S.view==='podcasts')Podcasts.closeFullPlayer();
 if(NotebookUI.nb())NotebookUI.close();
 if(view==='feed'||view==='clinique')byId('podAudioElement')?.pause();
 for(const v of ['quiz','flash'])if(v!==view)appViews.get(v).replaceChildren();
 if(view==='ch'&&!GuideEVC[opts.chapter-1])view='library';
 idleReading();closeSearch();
 const target=appViews.get(view);
 for(const v of appViews.values()){v.classList.toggle('active',v===target);v.hidden=v!==target}
 S.view=view;byId('btnBack').hidden=view==='home';byId('topLogoIcon').hidden=view!=='home';
 let route=view==='home'?{}:{mode:view};
 if(view==='synth'&&opts.fiche)route={fiche:opts.fiche,rappel:opts.recall?1:null,jour:opts.day};
 if(view==='ch'){
   route={chapitre:S.ch};
   for(const name of ['partie','sous','figure','vue','cles']){
     if(opts.locationInChapter?.has(name))route[name]=opts.locationInChapter.get(name);
   }
 }
 if(view==='meds'&&opts.med)route.med=opts.med;
 if(view==='scores'&&opts.score)route.score=opts.score;
 if(view==='feed'&&opts.videos)route.mode='videos';
 if(view==='feed'&&EvcMemos.valid(opts.memo))route.memo=opts.memo;
 if(view==='feed'&&opts.serie)route={mode:'feed',serie:opts.serie,question:opts.question};
 if(view==='quiz'&&opts.n)route={mode:view,n:opts.n};
 if(view==='presentations'&&opts.n)route={mode:view,n:opts.n,page:(opts.page||0)+1};
 if(view==='sujets'&&opts.paper)route={sujet:opts.paper,question:opts.index||null};
 if(view==='annales'&&opts.session)route={sujet:opts.session,question:opts.index||null};
 putRoute(route,!!opts.replace);
 WorkspaceUI.syncNavigation(view);
 if(view==='scores')byId('workspaceTitle').textContent='Scores';
 window.scrollTo({top:0,behavior:'instant'});
 switch(view){
  case 'home':case 'library':renderHome();if(view==='library')renderListening();break;
  case 'ch':renderChapter(opts.chapter,opts.locationInChapter);break;
  case 'synth':if(!opts.fiche&&Fiches.current)Fiches.back();else Fiches.render();break;
  case 'sujets':EvcAnnals.papers(opts.paper,opts.index);break;
  case 'annales':EvcAnnals.mount(opts);break;
  case 'erreurs':EvcAnnals.journal();renderReview();break;
  case 'clinique':ClinicalAssistant.init();document.dispatchEvent(new CustomEvent('entretien:actif'));break;
  case 'proto':renderProto();break;
  case 'meds':Medicaments.render(opts.med);break;
  case 'presentations':renderSlides(opts.n,opts.page);break;
  case 'podcasts':Podcasts.init();break;
  case 'feed':BrainFeed.init(!!opts.videos,opts.serie,opts.question,opts.memo);break;
  case 'flash':case 'quiz':practice(view,opts.n);break;
  case 'dash':dashboard();break;
  case 'set':settings();break;
  case 'dict':dictionary();break;
  case 'scores':Medicalcul.render(opts.score,opts.fromPatient);break;
  case 'fav':case 'graph':sw('library',{replace:true});return;
 }
 offlineMedia();
 document.title=(view==='home'?'Révisions EVC':view==='ch'?GuideEVC[opts.chapter-1][0]:view==='synth'&&Fiches.current?'Fiche '+Fiches.current:byId('workspaceTitle').textContent)+' · Gériatrie';
}
function restoreRoute(){
 navigating=true;
 try{
  const args=new URLSearchParams(location.search);
  const n=Number(args.get('fiche')),paper=args.get('sujet')||(args.has('evcp')?'evcp-'+args.get('evcp'):'');
  const mode=args.get('mode');
  if(Number.isInteger(n)&&GuideEVC[n-1])return Fiches.choose(n,args.get('rappel')==='1',args.has('jour')?Number(args.get('jour')):undefined);
  if(args.get('chapitre'))return showCh(args.get('chapitre'),args);
  if(EvcAnnals.paperFor(paper)||EvcAnnals.resolve(paper)||paper==='interne-2025'){
    const patterns={conf:'confus|agitation|delirium',fall:'chut|sol|tomb',nut:'denutri|nutrition|amaigrissement',dry:'deshydrat|rehydrat|hypernatrem',skin:'escarr|plaie de pression',ions:'natrem|kaliem',cog:'cognit|memoire|alzheimer',heart:'cardia|orthostati|dyspn|fibrillation',infect:'pneum|infect|antibio',renal:'renale|creatinin|urinaire|retention',auto:'fragilit|autonomie|dependance',pain:'douleur|douloure|osteoporos|fractur',eth:'palliat|consentement|directiv',diab:'diabet|glycem|insulin',brain:'avc|vasculaire cerebral|aphasie|deglutition',sensory:'surdit|auditif|vision',mood:'depress|humeur',joint:'arthrose',rx:'medicament|iatrog',urine:'incontinence',psy:'psychotrope|neurolept|hypnotiq|benzodiaz'};
    const theme=args.get('theme');
    return EvcAnnals.open(paper,Number(args.get('question')),Object.hasOwn(patterns,theme)?patterns[theme]:null);
  }
  if(mode==='quiz'&&Number.isInteger(+args.get('n'))&&GuideEVC[Number(args.get('n'))-1])return sw('quiz',{n:Number(args.get('n'))});
  if(mode==='presentations'&&GuideEVC[Number(args.get('n'))-1])return sw(mode,{n:Number(args.get('n')),page:Math.max(0,Math.min(3,Number(args.get('page'))-1||0))});
  if(mode==='meds')return sw('meds',{med:args.get('med')?.slice(0,100)});
  if(mode==='scores'||args.get('onglet')==='scores')return sw('scores',{score:args.get('score')});
  if(mode==='feed'&&EvcMemos.valid(args.get('memo')))return sw('feed',{memo:args.get('memo')});
  if(mode==='feed'&&[...EvcAnnals.feed.subjects(),...EvcAnnals.feed.mocks()].some(s=>s.id===args.get('serie')))return sw('feed',{serie:args.get('serie'),question:Number(args.get('question'))||(args.get('serie')==='priorite'?undefined:1)});
  if(mode==='videos')return sw('feed',{videos:true});
  sw(mode==='blanc'?'sujets':mode==='notebook'?'presentations':mode||'home');
 }finally{navigating=false}
}
function toggleSearch(){
 if(byId('searchBar').classList.contains('open'))return closeSearch(true);
 previousFocus=document.activeElement;byId('searchBar').classList.add('open');byId('searchInput').focus();onSearch(byId('searchInput').value);
}
function closeSearch(restore=false){
 byId('searchBar').classList.remove('open');byId('searchResults').style.display='none';
 if(restore)previousFocus?.focus();
}
function onSearch(query){
 const root=byId('searchResults'),q=Pocket.normal(query.trim());
 root.replaceChildren();
 if(!q){root.style.display='none';return}
 const list=[];
 const words=q.split(/\s+/);
 const match=s=>{const normalized=Pocket.normal(s);return words.every(v=>normalized.includes(v))};
 GuideEVC.forEach((g,i)=>{
  const n=i+1;
  if(match(chapterTerms[i])){
    const place=studyMatch(n,q);
    list.push(['Ch. '+n+' · '+g[0]+(place?' → '+place.name:''),()=>showCh(n,place?new URLSearchParams(place.params):null)]);
  }
  if(match([g[3],GuideCases[i][2],window.Essentiels[n]?.situation,window.Essentiels[n]?.consigne].join(' ')))list.push(['Exercices '+n+' · '+g[0],()=>sw('quiz',{n})]);
  const d=window.Essentiels[n]||{};
  if(match([n,g[0],JSON.stringify(Fiches.cards[i].slice(0,6)),JSON.stringify(d.lignes),EvcMemos.words(n)].join(' ')))list.push(['Fiche '+n+' · '+g[0],()=>Fiches.choose(n)]);
 });
 for(const row of CALCULATEURS)if(match(row.nom+' '+row.usage+' '+row.id+' '+(window.EvcReperes?.keywords('score:'+row.id)||'')))list.push(['Score · '+row.nom,()=>sw('scores',{score:row.id})]);
 for(const deck of NotebookUI.list())if(match('PowerPoint '+deck.title))list.push(['Présentation · '+deck.title,()=>{sw('presentations');NotebookUI.open(deck.id)}]);
 for(const pod of PODCASTS_DATA)if(match('Podcast '+pod.title))list.push(['Podcast · '+pod.title,()=>{
   sw('podcasts');Podcasts.reset();byId('podSearch').value=pod.title;Podcasts.filter();
 }]);
 for(const row of Medicaments.records)if(match(row.dci+' '+row.brand+' '+(window.EvcReperes?.keywords('med:'+row.dci)||'')))list.push(['Médicament · '+row.dci,()=>Medicaments.open(row.dci)]);
 for(const row of [...EvcAnnals.trainingCatalogue(),...EvcAnnals.catalogue()])if(match([row.title,row.tags,row.text].join(' ')))list.push([row.title,()=>EvcAnnals.open(row.session,row.index)]);
 for(const [label,action] of list.slice(0,40)){
  const b=document.createElement('button');b.textContent=label;b.onclick=action;root.appendChild(b);
 }
 if(!list.length)root.textContent='Aucun résultat pour cette recherche.';
 root.style.display='grid';
}
function personalize(){
 document.documentElement.style.setProperty('--reading-size',Math.min(26,Math.max(16,Number(getValue('gfs'))||19))+'px');
 document.documentElement.style.setProperty('--reading-height',Math.min(2.2,Math.max(1.45,Number(getValue('glh'))||1.7)));
}
function textSize(add){
 const size=Math.max(16,Math.min(26,(Number(getValue('gfs'))||19)+add));
 persist('gfs',size);personalize();
 if(byId('sizeFeedback')){
  byId('sizeFeedback').textContent='Taille du texte '+size;
  updateTextTools();
 }
}
function updateTextTools(){
 const size=Number(getComputedStyle(document.documentElement).getPropertyValue('--reading-size').replace('px',''));
 document.querySelectorAll('.guideSizer').forEach(group=>{
  const [smaller,bigger]=group.querySelectorAll('button');
  smaller.disabled=size<=16;bigger.disabled=size>=26;
 });
}
function readingTools(){
 return '<div class="guideSizer"><button aria-label="Réduire le texte" onclick="textSize(-1)">A−</button><button aria-label="Agrandir le texte" onclick="textSize(1)">A+</button><span class="ws-sr-only" id="sizeFeedback" role="status"></span></div>';
}
const extras={
 6:[['NICE · Fracture de hanche','https://www.nice.org.uk/guidance/cg124/chapter/recommendations']],
 7:[['NICE · Arthrose et exercice','https://www.nice.org.uk/guidance/ng226/chapter/Recommendations'],['EBJIS · Arthrite septique sur articulation native, 2023','https://jbji.copernicus.org/articles/8/29/2023/']],
 8:[['Collectif Doloplus · Évaluation de la douleur prolongée','https://www.doloplus.fr/lechelle-doloplus/'],['HAS · Médicaments opioïdes','https://www.has-sante.fr/upload/docs/application/pdf/2022-03/principes_generaux_dutilisation_des_medicaments_opioides_-_fiche.pdf']],
 10:[['France · Numéro national de prévention du suicide','https://3114.fr/']],
 11:[['NICE · Repérage et traitement du delirium','https://www.nice.org.uk/guidance/cg103/chapter/Recommendations'],['IDSA · Bactériurie asymptomatique et confusion','https://www.idsociety.org/practice-guideline/asymptomatic-bacteriuria/']],
 12:[['NICE · Évaluation et prévention des chutes, 2025','https://www.nice.org.uk/guidance/ng249/chapter/Recommendations'],['NICE · Traumatisme crânien','https://www.nice.org.uk/guidance/ng232/chapter/recommendations']],
 13:[['AHRQ · Outils de risque, Braden et Norton','https://www.ahrq.gov/sites/default/files/publications/files/putoolkit.pdf#page=47'],
 ['MSD · Échelle de Norton','https://www.msdmanuals.com/fr/professional/troubles-dermatologiques/ulc%C3%A8re-de-pression-escarre/ulc%C3%A8res-de-pression-escarres'],
 ['Salisbury NHS · Échelle de Braden','https://mg.salisbury.nhs.uk/media/1817/bradenscale.pdf#page=2'],
 ['East London NHS · Grille de Waterlow','https://www.elft.nhs.uk/sites/default/files/Pressure%20Ulcer%20Prevention%20and%20Management%204.3.pdf#page=9'],
 ['Stotts et coll. · Validation de l’outil PUSH','https://pubmed.ncbi.nlm.nih.gov/11723157/'],
 ['International Guideline · Stades et cicatrisation','https://www.internationalguideline.com/classification'],['HAS · Propriétés et usages des pansements','https://www.has-sante.fr/jcms/c_737112/fr/les-pansements-indications-et-utilisations-recommandees-fiche-buts#page=2'],['International Guideline · Talon','https://www.internationalguideline.com/heels'],['HAS, CNEDiMTS 2025 · Familles de pansements','https://www.has-sante.fr/upload/docs/evamed/CNEDIMTS-7852_URGOTUL_07%20octobre%202025_7852_avis.pdf#page=9'],['NICE · Soins de plaies de pression','https://www.nice.org.uk/guidance/cg179/chapter/recommendations'],['Wound Healing Society · Actualisation 2023','https://pmc.ncbi.nlm.nih.gov/articles/PMC11403384/']],
 14:[['ESPEN · Nutrition et hydratation en gériatrie','https://www.espen.org/files/ESPEN-Guidelines/ESPEN_practical_guideline_Clinical_nutrition_and_hydration_in_geriatrics.pdf'],['NICE · Risque de syndrome de renutrition','https://www.nice.org.uk/guidance/cg32/chapter/Recommendations'],['HAS · Critères de dénutrition après 70 ans','https://www.has-sante.fr/jcms/p_3297884/fr/diagnostic-de-la-denutrition-chez-la-personne-de-70-ans-et-plus-recommandations#page=14']],
 15:[['NICE · Fuites urinaires chez la femme','https://www.nice.org.uk/guidance/ng123/chapter/Recommendations'],['CDC · Indications du sondage urinaire','https://www.cdc.gov/infection-control/hcp/cauti/summary-of-recommendations.html'],['IDSA · Bactériurie asymptomatique','https://www.idsociety.org/practice-guideline/asymptomatic-bacteriuria/']],
 16:[['O’Mahony et coll. · STOPP et START, version 3','https://pubmed.ncbi.nlm.nih.gov/37256475/'],['HAS · Maladie rénale chronique','https://www.has-sante.fr/upload/docs/application/pdf/2021-09/guide__mrc.pdf']],
 17:[['Code de la santé publique · Accompagnement et soins palliatifs','https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000054137437'],['Code de la santé publique · Directives anticipées','https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000054137791']],
 20:[['UK Kidney Association · Hyperkaliémie','https://guidelines.ukkidney.org/hyperkalaemia/']]
};
function guideStage(el){
 const n=Number(el.dataset.stage),view=byId('guideStage');
 const [sign,description,care]=Pansements.stages[n];
 document.querySelectorAll('.guideGrades [data-stage]').forEach((b,i)=>b.setAttribute('aria-pressed',String(n===i)));
 view.innerHTML=`<h3>${esc(sign)}</h3><div class="guideSlice">${Pansements.slice(n)}</div><p>${esc(description)}</p>
  <div class="guideAdvice"><b>Conduite possible</b><p>${esc(care)}</p></div>`;
}
function guideTools(n,kind){
 if(n===13&&kind==='stages')return `<section class="guidePractical">
  <h3>Profondeur de la lésion</h3>
  <p>Compare les tissus atteints. Chaque coupe représente une plaie différente.</p>
  <div class="guideGrades" role="group" aria-label="Comparer les stades">
   ${['Stade 1','Stade 2','Stade 3','Stade 4','Fond masqué'].map((l,i)=>`<button type="button" data-stage="${i}" aria-pressed="${i===2}" onclick="guideStage(this)">${l}</button>`).join('')}
  </div>
  <div id="guideStage" aria-live="polite"></div>
  <p>En cicatrisation, garde le stade le plus profond constaté. Si la graisse est recouverte par le bourgeon, décris par exemple une « escarre de stade 3 en voie de cicatrisation ».</p>
 </section>`;
 if(n===13&&kind==='supplies')return `<section class="guidePractical">
  <h3>Matériel selon l’aspect de la plaie</h3>
  <p>Après décharge, évalue la douleur, la perfusion, les signes d’infection et les bords. Adapte le soin au fond et à la quantité d’exsudat.</p>
  <div class="guideSituations">${woundExamples.map(([situation,goal,example,motif])=>`<details name="soin-local">
     <summary><span>${typeof motif==='number'?chapterEmblem(motif):Pansements.art(motif)}</span>${esc(situation)}</summary>
     <div><strong>${esc(goal)}</strong><p>${esc(example)}</p></div>
    </details>`).join('')}</div>
  <p>Si la rougeur s’étend, que la douleur augmente ou que l’état général se dégrade, recherche une complication sans attendre le prochain pansement.</p>
  <a href="neurogarde/index.html#play:dressing">Choisir le matériel avec Gisèle →</a>
 </section>`;
 if(n===14&&kind==='weight')return `<section class="guidePractical">
   <h3>Variation du poids sur un mois</h3>
   <p>Exemples pour un poids initial de 60 kg. Choisis le poids mesuré un mois plus tard.</p>
   <div class="guideWeights" role="group" aria-label="Poids après un mois">${[58,57,56,54].map(p=>`<button type="button" aria-pressed="${p===56}" onclick="setExampleWeight(${p})">${p} kg</button>`).join('')}</div>
   <output id="weightResult" aria-live="polite"></output>
   <p>La perte de poids est un des critères. Pour le diagnostic, associe au moins un critère phénotypique à un critère étiologique. Pour la sévérité, vérifie aussi les autres critères de la HAS.</p>
 </section>`;
 return '';
}
function setExampleWeight(p){
 if(![58,57,56,54].includes(p))return;
 const loss=(60-p)*100/60;
 const percent=loss.toLocaleString('fr-FR',{maximumFractionDigits:1});
 const remark=loss>=10?'Le seuil de perte de poids sévère sur un mois est atteint (10 %). La dénutrition doit d’abord être diagnostiquée.':
  loss>=5?'Le critère de perte d’au moins 5 % en un mois est rempli. À lui seul, ce chiffre ne détermine pas la sévérité.':
  'Le seuil de 5 % en un mois n’est pas atteint. Une dénutrition reste possible selon les autres critères.';
 byId('weightResult').innerHTML=`<b>(60 − ${p}) ÷ 60 × 100 = ${percent} %</b>${remark}`;
 document.querySelectorAll('.guideWeights button').forEach((b,i)=>b.setAttribute('aria-pressed',String([58,57,56,54][i]===p)));
}
function guideText(t){
 return t.split('**').map((s,i)=>i%2?'<strong>'+Pocket.gloss(s)+'</strong>':Pocket.gloss(s)).join('');
}
function guideTable(rows,heading){
 const [head,...rest]=rows;
 return `<table class="courseTable" aria-label="${esc(heading)}">
 <thead><tr>${head.map(h=>' <th scope="col">'+esc(h)+'</th>').join('')}</tr></thead>
 <tbody>${rest.map(([label,...row])=>`<tr><th scope="row">${guideText(label)}</th>${row.map((v,i)=>`<td><span class="colKey" aria-hidden="true">${esc(head[i+1])}</span>${guideText(v)}</td>`).join('')}</tr>`).join('')}</tbody></table>`
}
function courseBody(block,n,title){
 if(block.example)return '<aside class="guideWorked"><b>En pratique</b><p>'+guideText(block.example)+'</p></aside>';
 if(Planches.get(block.media)){
  const id=({"muscle":"1","structure-os":"6","vigilance-fluctuante":"11","chute-pression":"12","escarre-contrainte":"13","nutrition-oedemes":"14","vessie-residu":"15","rein-unites":"16","psychotropes-signes":"16p"})[block.media];
  return (id?'<evc-coupe chapitre="'+id+'"></evc-coupe>':'')+Planches.frame(block.media);
 }
 if(block.p)return '<p>'+guideText(block.p)+'</p>';
 if(block.note)return '<aside class="guideCaution"><b>Point de vigilance</b><p>'+guideText(block.note)+'</p></aside>';
 if(block.list)return '<ul>'+block.list.map(v=>'<li>'+guideText(v)+'</li>').join('')+'</ul>';
 if(block.table)return guideTable(block.table,title);
 if(block.media==='figure')return buildFigureBlock(n);
 return guideTools(n,block.media)
}
function draftBox(key,id=''){
 return `<label class="learnerResponse">Ma réponse<textarea ${id?'id="'+id+'"':''} rows="3" maxlength="4000" data-exercise="${esc(key)}">${esc(getValue(key))}</textarea><small role="status"></small></label>`;
}
function bindDrafts(root){
 root.querySelectorAll('textarea[data-exercise]').forEach(t=>t.oninput=()=>{
   const stored=persist(t.dataset.exercise,t.value);
   const msg=stored?'Enregistrée sur cet appareil':'Stockage indisponible';
   if(t.nextElementSibling.textContent!==msg)t.nextElementSibling.textContent=msg
 });
}
function modelAnswer(answers){
 return answers.length===1?`<p>${esc(answers[0])}</p>`:`<ol>${answers.map(line=>`<li>${esc(line)}</li>`).join('')}</ol>`
}
function trainBody(n,i,row){
 const [,story,prompt,answers,why]=row;
 return `<p>${esc(story)}</p>
  <div class="guideExercise">
   <strong>Question ${i+1}</strong><p>${esc(prompt)}</p>
   ${draftBox('evc.public.cas.'+n+'.'+(i+1))}
   <details><summary>Voir le corrigé proposé</summary>${modelAnswer(answers)}
   <aside class="solutionWhy"><b>Raisonnement</b><p>${esc(why)}</p></aside>${window.EvcReperes?.group('ch:'+n)||''}</details>
  </div>`
}
function renderChapter(n,locationInChapter){
 const g=GuideEVC[n-1],id='ch'+n,root=appViews.get('ch'),lesson=CoursGeriatrie[n-1];
 const parts=lesson?.parts||GuideTraining[n].map(([heading])=>({heading}));
 const refs=[...(ReferencesCours[n]||[]),...(extras[n]||[]),...(window.Essentiels[n]?.refs||[])].filter(([,url],i,a)=>a.findIndex(r=>r[1]===url)===i);
 const noteKey='grd_notes_'+id;
 const reviewKey='evc.guide.'+id;
 const label=lesson?'Cours · '+lesson.time+' min':'Entraînement · 3 questions';
 const plates=lesson?parts.flatMap((p,index)=>p.body.flatMap(({media})=>{
   const fig=Planches.get(media);
   return fig||media==='figure'?[{id:media,title:fig?.title||g[10],views:fig?.views.length||(n===13?2:1),section:index+1}]:[];
 })):[];
 const keys=lesson?.keys||[];
 const mark=storedChapterPlace(n);
 const subitems=parts.map(p=>(p.body||[]).filter(b=>b.sub).map(b=>headingText(b.sub)));
 function planEntry({heading},i){
   const part=i+1,rows=subitems[i],start=`<button type="button" data-part="${part}">${part} · ${esc(heading)}</button>`;
   if(!rows.length)return start;
   return `<div class="guidePlanGroup">${start}
    <button type="button" class="guideDrill" data-drill="${part}" aria-expanded="false" aria-label="Sous-parties de ${esc(heading)}" aria-controls="below-${part}">
     <span>${rows.length}</span><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 6l5 5 5-5" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"/></svg>
    </button>
    <div id="below-${part}" class="guideBelow" hidden>${rows.map((h,k)=>`<button type="button" data-sub="${part}-${k+1}">${esc(h)}</button>`).join('')}</div>
   </div>`;
 }
 const section=({heading,body},i)=>{
   let sub=0;
   return `<section class="guidePart" id="etape-${i+1}" data-index="${i+1}" tabindex="-1">
    <h2><span>${i+1}</span>${esc(heading)}</h2>
    ${window.EvcReperes?.group('part:'+n+'-'+(i+1))||''}
    ${window.EvcReperes?.tools('part:'+n+'-'+(i+1))||''}
    ${lesson?body.map(b=>b.sub?
      `<h3 class="courseSub" id="etape-${i+1}-${++sub}" data-subindex="${sub}" tabindex="-1">${guideText(b.sub)}</h3>`:
      courseBody(b,n,heading)).join(''):trainBody(n,i,GuideTraining[n][i])}</section>`;
 };
 root.innerHTML=`<div class="guidePage">
 <nav class="guideTop" aria-label="Lecture"><button onclick="sw('library')">‹ Sommaire</button><button id="guideBookmark" aria-pressed="${S.bm.includes(id)}" onclick="quickBm('${id}')">${S.bm.includes(id)?'★':'☆'} Favori</button>${readingTools()}</nav>
 <article class="guideChapter ${lesson?'longLesson':'trainingChapter'}">
 <div class="guideEyebrow">Chapitre ${String(n).padStart(2,'0')} · ${label}</div>
 <h1>${esc(lesson?.title||g[0])}</h1>
 ${window.EvcReperes?.group('ch:'+n)||''}
 ${mark?`<button class="continueReading" data-part="${mark.part}">Reprendre au point ${mark.part} · ${esc(mark.name)} ↓</button>`:''}
 ${lesson?`<p class="courseLead">${guideText(lesson.lead)}</p>`:`<div class="guideIntro"><b>Cas fictif</b> ${esc(g[3])}</div>`}
 <div class="guideActions">
 <details class="guideOutline"><summary>${lesson?'Plan du cours':'Questions'}</summary>
  <nav class="guidePlan" aria-label="Plan du chapitre">${parts.map(planEntry).join('')}</nav>
 </details>
 <button class="guideToVisual" type="button" ${plates.length?'aria-expanded="false" aria-controls="coursePictures"':'aria-label="Voir le schéma · '+esc(g[10])+'"'}><svg width="20" height="20" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="9.5" r="1.3"/><path d="M3 17l5-4 3 2 4-5 6 7"/></svg>${plates.length>1?plates.length+' figures':plates.length?'1 figure':'Schéma'}</button>
 ${plates.length?`<nav id="coursePictures" class="guidePlan" aria-label="Figures du chapitre" hidden>${plates.map((f,i)=>`<button type="button" data-picture="${f.id}"><span>${i+1}</span> <span>${esc(f.title)}<small>Partie ${f.section}${f.views>1?' · '+f.views+' vues':''}</small></span></button>`).join('')}</nav>`:''}
 ${keys.length?`<button class="goToKeys" type="button">Points clés ↓</button>`:''}
 </div>
 ${parts.map(section).join('')}
 ${keys.length?`<aside class="chapterKeys" tabindex="-1" aria-labelledby="courseKeys"><h2 id="courseKeys">Points clés</h2><ul>${keys.map(k=>`<li>${guideText(k)}</li>`).join('')}</ul></aside>`:''}
 ${lesson?'':buildFigureBlock(n)}
 <div class="guideChoices afterChapter"><button onclick="Fiches.choose(${n})">Fiche ${n}</button><button onclick="EvcPublic.practice(${n})">Exercices</button><a href="neurogarde/index.html#play:${g[2]}">Cas 3D associé →</a></div>
 <details class="guideNotes" ${getValue(noteKey)?'open':''}><summary>Mes notes</summary><label>Conservées sur cet appareil<textarea id="guideNotes" rows="4">${esc(getValue(noteKey))}</textarea></label><small role="status"></small></details>
 <details class="guideSources"><summary>Références et approfondissement</summary>${refs.map(([name,url])=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(name)} ↗</a>`).join('')}</details>
 </article>
 <nav class="guideChoices" aria-label="Changer de chapitre">${n>1?`<button onclick="showCh(${n-1})">‹ Ch. ${n-1}</button>`:'<button onclick="sw(\'library\')">Sommaire</button>'}<button type="button" class="guideToStart">↑ Plan</button>${n<20?`<button onclick="showCh(${n+1})">Ch. ${n+1} ›</button>`:'<button onclick="sw(\'library\')">Sommaire</button>'}</nav>
 </div>`;
 bindDrafts(root);
 const planButton=document.createElement('button');
 planButton.type='button';planButton.id='chapterPosition';
 planButton.innerHTML='Plan <span>1 / '+parts.length+'</span> <span aria-hidden="true">⌄</span>';
 planButton.setAttribute('aria-label','Afficher le plan du chapitre '+n);
 planButton.setAttribute('aria-controls','chapterOutline');
 root.querySelector('.guideOutline').id='chapterOutline';
 byId('workspaceTitle').replaceChildren(planButton);
 planButton.onclick=()=>root.querySelector('.guideToStart').click();
 const pictureIndex=root.querySelector('#coursePictures'),picturesButton=root.querySelector('.guideToVisual'),outline=root.querySelector('.guideOutline');
 // Un choix explicite modifie le lien partageable sans ajouter d’étape au bouton Retour.
 // Le simple défilement ne modifie que le repère local.
 let lastPoint='';
 function remember(target,changeLink=false){
   if(S.view!=='ch'||S.ch!==id)return;
   const v=String(target.partie);
   if(changeLink){
     const {partie,...details}=target;
     putRoute({chapitre:id,...(target.figure||target.cles?details:target)},true);
   }
   const point=JSON.stringify(target);
   if(lastPoint===point)return;
   lastPoint=point;
   if(getValue(reviewKey)!==v)persist(reviewKey,v);
   if(getValue(reviewKey+'.point')!==point)persist(reviewKey+'.point',point);
 }
 function rememberPicture(el){
   const section=el.closest('.guidePart');
   if(section)remember({partie:+section.dataset.index,figure:el.dataset.plate||'figure',vue:Number(el.dataset.view??el.dataset.heel??0)+1},true);
 }
 root.querySelectorAll('.atlasFrame').forEach(f=>Planches.watch(f,()=>rememberPicture(f)));
 const heel=root.querySelector('figure[data-heel]');
 if(heel)heel.onView=()=>rememberPicture(heel);
 function toggleIndex(open){
   if(!pictureIndex)return;
   pictureIndex.hidden=!open;
   picturesButton.setAttribute('aria-expanded',String(open));
   if(open)outline.open=false;
 }
 function focusReading(el,focus=el){
   if(!el)return;
   toggleIndex(false);outline.open=false;
   focus?.focus({preventScroll:true});
   el.scrollIntoView({block:'start',behavior:'instant'});
 }
 function jumpPicture(key,view=0){
   const f=plates.find(f=>f.id===key);
   if(plates.length&&!f)return;
   const el=f&&f.id!=='figure'?byId('figure-'+f.id):root.querySelector('.guideFigure:not(.atlasFrame)');
   if(!el)return;
   if(view>=1&&view<=f?.views&&Number.isInteger(view))el.querySelectorAll('[data-side],.guideCompare button')[view-1]?.click();
   focusReading(el,el.querySelector('.guideZoom'));
   rememberPicture(el);
 }
 picturesButton.onclick=()=>{
   if(!pictureIndex)return jumpPicture('figure');
   toggleIndex(pictureIndex.hidden);
   if(!pictureIndex.hidden)root.querySelector('.guideActions').scrollIntoView({block:'start',behavior:'instant'});
 };
 outline.ontoggle=()=>{if(outline.open)toggleIndex(false)};
 if(pictureIndex){
   pictureIndex.onkeydown=e=>{if(e.key==='Escape'){toggleIndex(false);picturesButton.focus()}};
   root.querySelectorAll('[data-picture]').forEach(b=>b.onclick=()=>jumpPicture(b.dataset.picture));
   root.querySelectorAll('[data-plates]').forEach(b=>b.onclick=()=>{
     toggleIndex(true);
     const btn=[...pictureIndex.querySelectorAll('button')].find(x=>x.dataset.picture===b.closest('figure').dataset.plate);
     btn?.focus({preventScroll:true});btn?.scrollIntoView({block:'center',behavior:'instant'});
   });
 }
 if(keys.length)root.querySelector('.goToKeys').onclick=()=>go({cles:1});
 root.querySelector('.guideToStart').onclick=()=>{
   const position=storedChapterPlace(n);
   outline.querySelectorAll('[aria-current]').forEach(b=>b.removeAttribute('aria-current'));
   if(position){
     const {part,params}=position;
     outline.querySelector('[data-part="'+part+'"]')?.setAttribute('aria-current','location');
     if(params.sous){
       const b=outline.querySelector('[data-drill="'+part+'"]');
       if(b)toggleTopics(b,true);
       outline.querySelector('[data-sub="'+part+'-'+params.sous+'"]')?.setAttribute('aria-current','location');
     }
   }
   outline.open=true;outline.querySelector('summary').focus({preventScroll:true});outline.scrollIntoView({block:'start',behavior:'instant'})
 };
 if(n===13)guideStage(root.querySelector('[data-stage="2"]'));
 if(n===14)setExampleWeight(56);
 updateTextTools();
 root.querySelectorAll('.guidePart abbr[title],.guideCase abbr[title],.chapterKeys abbr[title]').forEach(word=>{
   const term=document.createElement('button');
   term.className='guideTerm';term.textContent=word.textContent;
   term.setAttribute('aria-label','Définition de '+word.textContent);
   term.setAttribute('aria-expanded','false');
   const definition=document.createElement('span');
   definition.className='guideDefinition';definition.hidden=true;
   definition.textContent=' ('+word.title+')';
   term.onclick=()=>{definition.hidden=!definition.hidden;term.setAttribute('aria-expanded',String(!definition.hidden))};
   word.replaceWith(term,definition);
 });
 byId('guideNotes').oninput=e=>{
  const ok=persist(noteKey,e.target.value);
  if(ok)persist(noteKey+'_ts',Date.now().toString());
  e.target.parentNode.nextElementSibling.textContent=ok?'Notes enregistrées':'Stockage indisponible';
 };
 function go(target){
   const f=target?.figure;
   const part=+target?.partie,sub=+target?.sous;
   if(f)return jumpPicture(f,+target.vue);
   if(Number.isInteger(part)&&part>=1&&part<=parts.length){
     const subsection=Number.isInteger(sub)&&sub>0&&sub<=subitems[part-1].length;
     focusReading(byId('etape-'+part+(subsection?'-'+sub:'')));
     remember(subsection?{partie:part,sous:sub}:{partie:part},true);
   }else if(keys.length&&target?.cles!==undefined){
     focusReading(root.querySelector('.chapterKeys'));
     remember({partie:parts.length,cles:1},true);
   }
 }
 function toggleTopics(b,open){
   b.setAttribute('aria-expanded',String(open));
   byId(b.getAttribute('aria-controls')).hidden=!open;
 }
 root.querySelectorAll('button[data-drill]').forEach(b=>b.onclick=()=>{
   toggleTopics(b,b.getAttribute('aria-expanded')!=='true');
 });
 outline.onkeydown=e=>{
   if(e.key!=='Escape')return;
   const below=e.target.closest('.guideBelow');
   const button=below?.parentElement.querySelector('[data-drill]');
   if(button){toggleTopics(button,false);button.focus();return}
   outline.open=false;
   outline.querySelector('summary').focus();
 };
 root.querySelectorAll('button[data-sub]').forEach(b=>b.onclick=()=>{
   const [partie,sous]=b.dataset.sub.split('-');
   go({partie,sous});
 });
 root.querySelectorAll('button[data-part]').forEach(b=>b.onclick=()=>{
   go(b.classList.contains('continueReading')?mark.params:{partie:b.dataset.part});
 });
 // Le numéro de partie historique reste lisible par les versions précédentes.
 // Le repère fin contient uniquement des identifiants de lecture, sans copie des notes.
 const stops=[...root.querySelectorAll('.guidePart')].map(section=>({
   section,stops:[...section.querySelectorAll('.courseSub,.atlasFrame,figure[data-heel]')]
 }));
 const keyBlock=root.querySelector('.chapterKeys');
 root.rememberPlace=()=>{
   if(S.view!=='ch'||S.ch!==id||outline.open||pictureIndex&&!pictureIndex.hidden)return;
   const threshold=Math.max(125,Math.min(innerHeight*.33,165));
   const part=stops.findLast(item=>item.section.getBoundingClientRect().top<=threshold);
   const v=part?.section.dataset.index||'1';
   const pos=planButton.querySelector('span'),count=v+' / '+stops.length;
   if(pos.textContent!==count)pos.textContent=count;
   if(!part)return;
   if(keyBlock&&keyBlock.getBoundingClientRect().top<=threshold)return remember({partie:parts.length,cles:1});
   const target={partie:+v};
   if(part.section.getBoundingClientRect().top<40){
     const sub=part.stops.findLast(item=>{
       const rect=item.getBoundingClientRect();
       return rect.top<=threshold&&(item.dataset.subindex||rect.bottom>threshold);
     });
     if(sub?.dataset.plate){target.figure=sub.dataset.plate;target.vue=+sub.dataset.view+1}
     else if(sub?.dataset.heel!==undefined){target.figure='figure';target.vue=+sub.dataset.heel+1}
     else if(sub?.dataset.subindex)target.sous=+sub.dataset.subindex;
   }
   remember(target);
 };
 if(locationInChapter)go(Object.fromEntries(locationInChapter));
}

function showPanel(view,title,content,hint=''){
 appViews.get(view).innerHTML=`<section class="studyPanel"><h1>${esc(title)}</h1>${hint?'<p>'+esc(hint)+'</p>':''}${content}</section>`;
}
function chapterChoices(action){
 return '<div class="guideGrid">'+GuideEVC.map((g,i)=>`<button onclick="${action}(${i+1})"><small>Chapitre ${i+1}</small>${esc(g[0])}</button>`).join('')+'</div>';
}
// Les anciens liens à quatre vues restent valides, le sommaire ouvre les véritables diaporamas.
function slide(n,page=0){sw('presentations',{n,page,replace:S.view==='presentations'&&!!byId('slideText')})}
function renderSlides(n,page=0){
 const g=GuideEVC[n-1];
 const root=appViews.get('presentations');
 root.querySelector('.studyPanel')?.remove();
 for(const el of root.children)el.hidden=!!g;
 if(!g)return NotebookUI.renderHub(true);
 root.insertAdjacentHTML('beforeend',`<section class="studyPanel"><h1>${esc(g[0])}</h1><nav class="guideChoices"><button onclick="sw('presentations')">Sommaire</button><span>Vue ${page+1} / 4</span></nav>
 ${window.EvcReperes?.group('ch:'+n)||''}
 <section class="guideSlide" id="slideText" aria-live="polite">
 <h2>${esc(page?g[page*2+2]:g[1])}</h2><p>${esc(page?g[page*2+3]:g[3])}</p>
 ${page===1?buildFigureBlock(n):page===0?Fiches.flow(n):''}</section>
 <nav class="guideChoices"><button ${page===0?'disabled':''} onclick="slide(${n},${page-1})">‹ Précédente</button>
 <button onclick="${page<3?'slide('+n+','+(page+1)+')':'Fiches.choose('+n+',true)'}">${page<3?'Suivante →':'Me tester →'}</button></nav></section>`);
}
function renderListening(){
 let reading=byId('manualAudio');
 if(!reading){
   reading=document.createElement('details');
   reading.className='studyPanel';reading.id='manualAudio';
   byId('vLibrary').append(reading);
   reading.ontoggle=()=>{if(!reading.open){idleReading();byId('voiceTrack').replaceChildren()}};
 }
 reading.innerHTML=`<summary>Lecture à voix haute du manuel</summary>
   <p id="voiceInfo" role="status"></p><div id="voiceTrack"></div>${chapterChoices('readAloud')}`;
 byId('voiceInfo').textContent=localVoice()?'Choisis un chapitre à écouter.':'Aucune voix française locale détectée. La transcription reste accessible.';
}
function localVoice(){
 if(!window.SpeechSynthesisUtterance)return;
 const voices=window.speechSynthesis?.getVoices().filter(v=>v.localService&&/^fr(?:[-_]|$)/i.test(v.lang))||[];
 return voices.find(v=>v.default)||voices.find(v=>/^fr[-_]fr$/i.test(v.lang))||voices[0];
}
function listeningSegments(n){
 const g=GuideEVC[n-1],lesson=CoursGeriatrie[n-1];
 const queue=[];
 let place={};
 function add(part,text,where=place){
   const unstyled=text.replaceAll('**','').replace(/\s+/g,' ').trim();
   if(!unstyled)return;
   for(const sentence of unstyled.split(/(?<=[.!?])\s+(?=[A-ZÀ-Ü«])/u)){
     let block='';
     for(const word of sentence.split(' ')){
       if(block&&block.length+word.length>=195){queue.push([part,block,where]);block=''}
       block+= (block?' ':'')+word
     }
     if(block)queue.push([part,block,where]);
   }
 }
 const title=lesson?.title||g[0];add(title,title);add(title,lesson?.lead||g[3]);
 if(lesson)for(const [part,{heading,body}] of lesson.parts.entries()){
    let sub=0;
    place={partie:part+1};
    add(heading,heading);
    for(const b of body){
      if(b.sub)place={partie:part+1,sous:++sub};
      if(b.p||b.note||b.sub||b.example)add(heading,b.p||b.note||b.sub||b.example);
      const plate=Planches.get(b.media);
      if(plate){
        add(heading,plate.title,{figure:b.media,vue:1});
        for(const [j,v] of plate.views.entries())add(heading,(plate.views.length>1?v.name+'. ':'')+v.caption,{figure:b.media,vue:j+1});
      }
      if(b.list)for(const li of b.list)add(heading,li);
      if(b.table){
        const [labels,...rows]=b.table;
        for(const [name,...values] of rows)add(heading,name+'. '+values.map((v,i)=>labels[i+1]+'. '+v).join('. '))
      }
      if(b.media==='figure'&&n===13)heelLegends.forEach((v,j)=>add(heading,v,{figure:b.media,vue:j+1}));
      else if(b.media==='figure')add(heading,g[11]);
      if(b.media==='stages')for(const row of Pansements.stages)add(heading,row.join('. '));
      if(b.media==='supplies')for(const row of woundExamples)add(heading,row.slice(0,3).join('. '))
    }
 }else for(const [j,[head,story,question]] of GuideTraining[n].entries()){
    add(head,head+'. '+story+' '+question,{partie:j+1})
 }
 if(lesson?.keys.length){place={cles:1};add('Points clés','Points clés');for(const line of lesson.keys)add('Points clés',line)}
 return queue;
}
function readAloud(n){
 byId('podAudioElement')?.pause();
 idleReading();
 const track=byId('voiceTrack'),lines=listeningSegments(n);
 // Une seule piste pour le chapitre. Les repères ouvrent la partie ou la vue lue.
 const sections=lines.flatMap(([label],i)=>i&&lines[i-1][0]===label?[]:[{label,start:i}]);
 const info=byId('voiceInfo');
 track.innerHTML=`<h2 tabindex="-1">${esc(lines[0][1])}</h2>
  <label for="listenAt">Commencer à</label>
  <select id="listenAt">${sections.map(({label,start},j)=>`<option value="${start}">${j===0?'Introduction':esc(label)}</option>`).join('')}</select>
  <div class="listenButtons">
    <button id="listenPrev" aria-label="Partie précédente">‹</button>
    <button id="speechToggle">Écouter</button>
    <button id="listenNext" aria-label="Partie suivante">›</button>
  </div>
  <p id="listenState" role="status"></p>
  <b id="listenSection"></b>
  <div id="listenView" hidden></div>
  <p id="listenText"></p>
  <button id="listenRead" type="button"></button>`;
 info.textContent='';
 const btn=byId('speechToggle'),select=byId('listenAt'),prev=byId('listenPrev'),next=byId('listenNext'),
       state=byId('listenState'),open=byId('listenRead'),drawing=byId('listenView');
 let i=0,section=0,playing=false,done=false;
 function display(){
   const [heading,text,point]=lines[i];
   section=sections.findLastIndex(s=>s.start<=i);
   select.value=String(sections[section].start);
   prev.disabled=!section;next.disabled=section+1===sections.length;
   byId('listenSection').textContent=section?heading:'';
   byId('listenText').textContent=heading===text&&lines[i+1]?.[0]===heading?lines[i+1][1]:text;
   const picture=point.figure?point.figure+'/'+point.vue:'';
   if((drawing.dataset.picture||'')!==picture){
     drawing.dataset.picture=picture;drawing.hidden=!picture;
     drawing.innerHTML=!picture?'':point.figure==='figure'?
       `<div class="guideDrawing">${illustration(n,point.vue-1)}</div>`:
       Planches.preview(point.figure,point.vue-1);
   }
   open.textContent=point.figure?'Voir la figure dans le cours':point.cles?'Lire les points clés':
     n>17?'Ouvrir les questions':point.partie?'Lire ce passage':'Lire le chapitre';
   open.onclick=()=>showCh(n,new URLSearchParams(point));
 }
 function refresh(){
   const available=!!localVoice();
   btn.disabled=!available&&!liveVoice;
   btn.textContent=playing?'Pause':done?'Réécouter':liveVoice?'Reprendre':'Écouter';
   const message=btn.disabled?'Voix française locale indisponible. Tu peux lire le texte.':
    playing?'Lecture en cours':done?'Lecture terminée':liveVoice?'En pause':'Prêt à écouter';
   if(state.textContent!==message)state.textContent=message;
 }
 function speak(){
   const voice=localVoice();
   if(!voice||S.view!=='library'){playing=false;refresh();return}
   const speech=liveVoice=new SpeechSynthesisUtterance(lines[i][1]);
   speech.voice=voice;speech.lang=voice.lang;speech.rate=.97;
   speech.onend=speech.onerror=e=>{
     if(liveVoice!==speech)return;
     liveVoice=null;
     if(e.type==='end'&&i<lines.length-1){
       ++i;display();
       if(playing)return speak();
     }else{
       playing=false;done=e.type==='end';
     }
     refresh();
     if(e.type==='error')state.textContent='Lecture interrompue. Le texte reste disponible.';
   };
   refresh();
   speechSynthesis.speak(speech);
 }
 function move(index){
   idleReading();done=false;i=index;display();
   if(playing){speechSynthesis.resume();speak()}else refresh();
 }
 select.onchange=()=>move(+select.value);
 prev.onclick=()=>move(sections[section-1].start);
 next.onclick=()=>move(sections[section+1].start);
 btn.onclick=()=>{
   if(playing){playing=false;speechSynthesis.pause();refresh();return}
   if(done){i=0;display();done=false}
   playing=true;
   speechSynthesis.resume();
   if(liveVoice)refresh();else speak();
 };
 track.refreshVoice=refresh;
 track.querySelector('h2').focus({preventScroll:true});
 track.scrollIntoView({block:'start',behavior:'instant'});
 display();refresh();
 if(!btn.disabled)btn.click();
}
window.speechSynthesis?.addEventListener?.('voiceschanged',()=>{
 if(S.view!=='library')return;
 const track=byId('voiceTrack');
 if(track?.refreshVoice)track.refreshVoice();
 else if(byId('voiceInfo')&&localVoice())byId('voiceInfo').textContent='Choisis un chapitre à écouter.';
});
function guideQuestion(n){
 const g=GuideEVC[n-1];
 const [title,why,ask,answers]=GuideCases[n-1];
 const observation=({2:'La veille, il préparait seul son petit déjeuner.',4:'Il porte un appareil auditif.',5:'À l’examen, les lignes sont droites quand elle ferme l’œil droit et ondulent quand elle ferme l’œil gauche.',8:'Un antalgique et une aide au transfert ont été proposés.',10:'L’entretien révèle une intention suicidaire immédiate.'})[n];
 return `<article class="guideQuiz chapterPractice"><small>Cas clinique fictif · ${esc(g[1])}</small>
 <p>${esc(g[3])}${observation?' '+esc(observation):''}</p>
 <h2>${esc(ask)}</h2>${draftBox('evc.public.cas.'+n+'.1','caseDraft')}
 <details><summary>Voir le corrigé proposé</summary>${modelAnswer(answers)}<aside class="solutionWhy"><b>${esc(title)}</b><p>${esc(why)}</p></aside>${window.EvcReperes?.group('ch:'+n)||''}</details>
 </article>`
}
function practice(view,number){
 const saved=Number(getValue('evc.public.practice'));
 const n=number||RevisionPath.due()[0]||(Number.isInteger(saved)&&GuideEVC[saved-1]?saved:1);
 const g=GuideEVC[n-1],detail=window.Essentiels[n];
 const active=view==='quiz';
 if(active)putRoute({mode:'quiz',n},true);
 const prompt=active&&detail?detail.consigne:Fiches.cards[n-1][6];
 const answer=active&&detail?detail.correction:[Fiches.cards[n-1][7]];
 showPanel(view,active?'Exercices par chapitre':'Cartes de révision',
 `${active?trainingStrip():''}<select id="practiceSelect" aria-label="Choisir le chapitre" onchange="practice('${view}',+this.value)">${GuideEVC.map(([name],i)=>`<option value="${i+1}" ${i+1===n?'selected':''}>${i+1} · ${esc(name)}</option>`).join('')}</select>
 <article class="guideQuiz"><small>${active?'Question type EVC':'Chapitre '+n} · ${esc(g[0])}</small>
 ${active&&detail?'<p>'+esc(detail.situation)+'</p>':''}
 <h2>${esc(prompt)}</h2>
 ${active?draftBox('evc.public.draft.'+n,'practiceDraft'):''}
 <details><summary>Vérifier ma réponse</summary>${modelAnswer(answer)}
 ${window.EvcReperes?.group('ch:'+n)||''}
 <div id="cardAction" class="guideChoices" role="status"><button onclick="assessPractice(${n},false)">À revoir</button><button onclick="assessPractice(${n},true)">J’avais trouvé</button></div>
 </details></article>
 ${active&&n<=17?guideQuestion(n):''}
 <div class="guideChoices"><button onclick="Fiches.choose(${n})">Revoir la fiche</button>${active?`<button onclick="showCh(${n})">${n<=17?'Lire le cours':'Ouvrir les 3 questions'}</button>`:''}<button id="nextCard" onclick="practice('${view}',${n%20+1})">${active?'Chapitre':'Carte'} suivant${active?'':'e'} →</button></div>`);
 bindDrafts(appViews.get(view));
 persist('evc.public.practice',n);
 window.scrollTo({top:0,behavior:'instant'});
}
function assessPractice(n,ok){
 const data=RevisionPath.rate(n,ok),stats=jsonValue('bf_stats',{}),today=new Date().toDateString();
 const count=(stats.dailyDate||stats.lastDay)===today?(Number(stats.dailyDone)||0):0;
 persist('bf_stats',JSON.stringify({...stats,dailyDate:today,dailyDone:count+1}));
 const target=appViews.get(S.view);
 target.querySelector('#cardAction').textContent=(data.points?'+'+data.points+' XP · ':'')+'Rappel '+(data.delay===1?'demain':'dans '+data.delay+' jours');
 const next=target.querySelector('.chapterPractice h2')||target.querySelector('#nextCard');
 if(next.tagName==='H2')next.tabIndex=-1;
 next.focus({preventScroll:true});
}
function renderReview(){
 const queue=byId('evcReviewQueue'),due=RevisionPath.due(),memos=EvcMemos.count();
 byId('moreReview')?.remove();
 queue.insertAdjacentHTML('beforebegin',`<div id="moreReview" class="studyPanel">
 ${memos?`<button type="button" onclick="sw('feed',{memo:'revoir'})">Fiches du Feed · ${memos} point${memos>1?'s':''} à revoir →</button>`:''}
 ${!queue.childElementCount?'<p>Pas de question écrite marquée « À revoir ».</p>':''}
 ${due.length?`<button onclick="Fiches.choose(${due[0]},true)">${due.length} fiche(s) à réviser</button>`:''}
 <a href="neurogarde/index.html?mode=bilan">Revoir mes décisions du jeu 3D →</a></div>`);
}
function dashboard(){
 const progress=RevisionPath.stats(),stats=jsonValue('evc.garde30.1',{}),done=RevisionPath.days.reduce((total,row,d)=>total+row.slice(1).filter(id=>RevisionPath.sessionDone(stats,d,id)).length,0);
 showPanel('dash','Ma progression',`<div class="guideGrid">
  <button onclick="sw('library')"><small>Chapitres consultés</small>${S.read.length} / 20</button>
  <button onclick="sw('synth')"><small>Fiches maîtrisées</small>${getSynthMastered().length} / 20</button>
  <a href="neurogarde/index.html?mode=bilan"><small>Cas du plan terminés</small>${done} / 60</a>
  <button onclick="sw('erreurs')"><small>Fiches à revoir aujourd’hui</small>${RevisionPath.due().length}</button>
  </div><p>${progress.total} XP au total · ${progress.streak} jour(s) de suite.</p><a href="neurogarde/index.html?mode=plan">Voir mon plan de 30 jours →</a>`);
}
function settings(){
 showPanel('set','Réglages',`<h2>Lecture</h2>${readingTools()}<p class="readingExample">Aperçu de la taille et de l’interligne du manuel.</p><label>Interligne <input type="range" min="1.45" max="2.2" step="0.05" id="lineHeight"></label>
 <div class="guideChoices"><button onclick="toggleTheme()">Changer de thème</button><a href="actualiser.html">Actualiser l’édition</a></div>
 <div id="localSettings"></div><p>Édition publique · Les chapitres et les schémas ont été écrits pour la révision. Les cas sont fictifs. L’outil ne remplace pas un avis médical. Les données de travail restent dans ce navigateur.</p>`);
 byId('lineHeight').value=Number(getValue('glh'))||1.7;
 byId('lineHeight').oninput=e=>{persist('glh',e.target.value);personalize()};
 displayPersonal();
}
function renderProto(){
 byId('protoFilters').innerHTML='<input id="protoSearch" class="guideInput" type="search" aria-label="Filtrer les protocoles" placeholder="Nom, signe clinique ou situation" oninput="filterProto()">';
 filterProto();
}
function filterProto(){
 const q=Pocket.normal(byId('protoSearch').value);
 const list=PROTOCOLES_HAS_OFFICIELS.filter(p=>Pocket.normal(p.title+' '+p.keywords+' '+p.scope).includes(q));
 byId('protoContent').innerHTML='<div class="studyPanel">'+(list.map(p=>`<details ${list.length===1?'open':''}><summary>${esc(p.title)} ${window.EvcReperes?.stamp('proto:'+p.id)||''}</summary>${window.EvcReperes?.group('proto:'+p.id)||''}<p>${esc(p.scope)}</p><ol>${p.steps.map(s=>'<li>'+esc(s)+'</li>').join('')}</ol>${p.alert?'<p>'+esc(p.alert)+'</p>':''}<a href="${esc(p.sourceUrl)}" rel="noopener noreferrer" target="_blank">HAS · ${esc(p.date)} ↗</a></details>`).join('')||'Aucun résultat.')+'</div>';
}
function dictionary(){
 showPanel('dict','Dictionnaire',`<input class="guideInput" type="search" placeholder="Abréviation ou définition" aria-label="Rechercher une définition" id="dictionarySearch"><dl id="dictionaryList"></dl>`);
 const search=byId('dictionarySearch');
 search.oninput=()=>{byId('dictionaryList').innerHTML=Object.entries({...terms,...(window.EvcReperes?.definitions||{})}).filter(row=>Pocket.normal(row.join(' ')).includes(Pocket.normal(search.value))).map(([k,v])=>`<dt>${esc(k)}</dt><dd>${esc(v)}${window.EvcReperes?.group('term:'+k)||''}${window.EvcReperes?.tools('term:'+k)||''}</dd>`).join('')||'Aucun résultat.'};
 search.oninput();
}

function displayPersonal(){
 if(!personal)return;
 const link='<a class="personalLink" href="edition-locale/">Ouvrir mon édition déjà téléchargée ↗</a>';
 if(!byId('vLibrary').querySelector('.personalLink'))byId('publicTools').insertAdjacentHTML('beforebegin',link);
 const settings=byId('localSettings');if(settings)settings.innerHTML=link;
}
async function edition(){
 if(!navigator.serviceWorker)return;
 try{
  const reg=await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'});
  const requestInfo=()=>{
    const worker=navigator.serviceWorker.controller;
    if(!worker)return;
    const channel=new MessageChannel();
    channel.port1.onmessage=e=>{
      personal=e.data.personal;displayPersonal();channel.port1.close();
      // Only refresh a reader at rest. Leave drafts, the game and other tabs alone.
      if(S.view!=='annales'||!e.data.reader||worker!==navigator.serviceWorker.controller)return;
      const loaded=['diffusion/evc-pub-annales.js','evc-annales.js','diffusion/evc-pub-scores.js'].map(f=>{
        const script=document.querySelector('script[src^="'+f+'?v="]');
        return script?new URL(script.src).searchParams.get('v'):'';
      }).join(':');
      if(e.data.reader===loaded)return;
      const view=byId('vAnnales');
      if(!view||view.querySelector('.wrUpdate'))return;
      try{
        if(!document.hidden&&!view.querySelector('details[open]')&&!document.activeElement?.matches('textarea,input,select')&&sessionStorage.getItem('evc.lecteur.actualise')!==e.data.reader){
          sessionStorage.setItem('evc.lecteur.actualise',e.data.reader);
          location.reload();return;
        }
      }catch{/* Storage may be disabled. Keep a manual link. */}
      const a=document.createElement('a');
      a.className='wrUpdate';a.textContent='Actualiser ce sujet';
      a.href='actualiser.html'+location.search;
      a.onclick=()=>{a.href='actualiser.html'+location.search};
      view.prepend(a);
    };
    worker.postMessage({type:'edition'},[channel.port2]);
  };
  navigator.serviceWorker.addEventListener('controllerchange',requestInfo);
  requestInfo();
  if(reg.active)reg.update().catch(()=>{});
 }catch{if(navigator.onLine){byId('updateStatus').hidden=false;byId('updateStatus').textContent='Le mode hors ligne n’est pas disponible pour le moment.'}}
}
function boot(){
 document.body.classList.add('publicEdition');
 const nav=[...byId('bnav').querySelectorAll('button')];
 const options=[['library','Manuel'],['synth','Fiches'],['quiz','Exercices']];
 options.forEach(([view,name],i)=>{
  const button=nav[i+1],icon=document.querySelector('[data-workspace-view="'+view+'"] svg').cloneNode(true);
  button.dataset.v=view;button.onclick=()=>sw(view);button.querySelector('span').textContent=name;button.querySelector('svg').replaceWith(icon);
 });
 const meds=document.querySelector('#vMeds .rxTools');
 meds.insertAdjacentHTML('beforebegin',trainingStrip());
 const play=document.querySelector('#vHome .ng');
 play.insertAdjacentHTML('afterend','<div class="rxHome"><a href="neurogarde/index.html#topic:psy">Psychotropes et doses <span>Tous les jeux →</span></a>'+trainingStrip()+'</div>');
 // Les autres raccourcis sont déjà dans la barre du bas sur mobile.
 const media=document.querySelector('#vHome .directMedia');
 media.replaceChildren(...[['feed','Feed'],['podcasts','Podcasts'],['presentations','Présentations'],['scores','Scores']].map(([view,label])=>{
   const button=document.createElement('button'),name=document.createElement('span');
   button.type='button';button.onclick=()=>sw(view);name.textContent=label;
   button.append(document.querySelector('[data-workspace-view="'+view+'"] svg').cloneNode(true),name);
   return button;
 }));
 document.addEventListener('play',event=>{
   if(event.target.id==='podAudioElement')idleReading();
 },true);
 personalize();renderHome();
 window.addEventListener('popstate',restoreRoute);
 window.addEventListener('offline',offlineMedia);
 window.addEventListener('online',offlineMedia);
 window.addEventListener('storage',e=>{
   if(['grd','gbm','gsynth_mastered'].includes(e.key)){
    S.read=arrayValue('grd');S.bm=arrayValue('gbm');
    if(S.view==='home'||S.view==='library')renderHome();
    if(S.view==='synth'&&!Fiches.current)Fiches.render();
   }
 });
 window.addEventListener('scroll',()=>{
   const p=byId('readingProgress');
   if(S.view!=='ch'){p.style.width='0';return}
   p.style.width=Math.max(0,Math.min(100,scrollY*100/Math.max(1,document.documentElement.scrollHeight-innerHeight)))+'%';
   appViews.get('ch').rememberPlace?.();
 },{passive:true});
 window.addEventListener('pagehide',idleReading);
 restoreRoute();
 byId('appPreloader').remove();window.__geriBooted=true;
 edition();
}
boot();
