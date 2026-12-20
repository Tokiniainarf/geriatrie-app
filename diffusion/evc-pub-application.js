/* Même navigation et même progression. Cette cible ne dépend pas du manuel numérisé. */
'use strict';
const appViews=new Map([...document.querySelectorAll('main .view')].map(v=>[v.id.slice(1).toLowerCase(),v]));
let navigating=false,personal=false,previousFocus=null,liveVoice=null;
function putRoute(params={},replace=false){
  if(navigating)return;
  const url=new URL(location.href);url.search='';url.hash='';
  for(const [k,v] of Object.entries(params))if(v!=null&&v!=='')url.searchParams.set(k,v);
  if(location.href===url.href)return;
  const depth=history.state?.evcDepth||0;
  history[replace?'replaceState':'pushState']({evcDepth:depth+(replace?0:1)},'',url);
}
const chapterTerms=GuideEVC.map((g,i)=>Pocket.normal([i+1,g[0],...g.slice(10),...(CoursGeriatrie[i]?[CoursGeriatrie[i].title,CoursGeriatrie[i].subject,CoursGeriatrie[i].lead,CoursGeriatrie[i].text]:[...g.slice(1),...GuideCases[i].slice(0,3)]),
 i===12?'appui exsudat nécrose phlyctène stade 1 stade 2 stade 3 stade 4 '+woundExamples.flat().join(' ')+' '+Pansements.terms:i===13?'IMC albuminémie dénutrition poids perte de poids':''].join(' ')));
window.EvcPublic={
 matchChapter(ch,query){
   const text=chapterTerms[Number(ch.id.slice(2))-1];
   return Pocket.normal(query.trim()).split(/\s+/).every(word=>text.includes(word));
 },
 chapterRow(ch,visited){
   const n=Number(ch.id.slice(2)),last=Number(getValue('evc.guide.'+ch.id));
   const course=CoursGeriatrie[n-1];
   const state=last>=1&&last<=(course?.parts.length||3)?'Reprise au point '+last:visited?'Consulté':course?course.time+' min':'3 questions';
   const label='Chapitre '+String(n).padStart(2,'0');
   return `<span class="chapterArt">${chapterEmblem(n)}</span>
    <span class="ws-chapter-copy"><span class="ws-chapter-meta">${label}${state?' · '+state:''}</span>
    <strong class="ch-row-title">${esc(ch.t)}</strong><span class="chapterTopic">${esc(ch.topic)}</span></span>`;
 },
 practice(n){sw('quiz',{n})},
 onIndex(){putRoute({mode:'synth'},true)},
 paper(id,n){putRoute({sujet:id,question:n>1?n:null},true)}
};
function showCh(id){
 const n=Number(String(id).replace(/^ch/,''));
 if(!Number.isInteger(n)||!GuideEVC[n-1])return sw('library');
 const key='ch'+n;
 S.ch=key;
 if(!S.read.includes(key)){S.read.push(key);persist('grd',JSON.stringify(S.read))}
 persist('g_last_chapter',key);
 sw('ch',{chapter:n});
}
function goBack(){
 if(history.state?.evcDepth>0)return history.back();
 if(S.view==='synth'&&Fiches.current)return Fiches.back();
 sw(S.view==='ch'?'library':'home',{replace:true});
}
function renderHome(){WorkspaceUI.renderHome()}
function idleReading(){if(liveVoice){speechSynthesis.cancel();liveVoice=null}}
function sw(view,opts={}){
 if(!appViews.has(view))view='home';
 for(const v of ['feed','quiz','flash'])if(v!==view)appViews.get(v).replaceChildren();
 if(view==='ch'&&!GuideEVC[opts.chapter-1])view='library';
 idleReading();closeSearch();
 const target=appViews.get(view);
 for(const v of appViews.values()){v.classList.toggle('active',v===target);v.hidden=v!==target}
 S.view=view;byId('btnBack').hidden=view==='home';byId('topLogoIcon').hidden=view!=='home';
 let route=view==='home'?{}:{mode:view};
 if(view==='synth'&&opts.fiche)route={fiche:opts.fiche,rappel:opts.recall?1:null,jour:opts.day};
 if(view==='ch')route={chapitre:S.ch};
 if(view==='quiz'&&opts.n)route={mode:view,n:opts.n};
 if(view==='presentations'&&opts.n)route={mode:view,n:opts.n,page:(opts.page||0)+1};
 if(view==='sujets'&&opts.paper)route={sujet:opts.paper,question:opts.index||null};
 if(view==='annales'&&opts.session)route={sujet:opts.session,question:opts.index||null};
 putRoute(route,!!opts.replace);
 WorkspaceUI.syncNavigation(view);
 window.scrollTo({top:0,behavior:'instant'});
 switch(view){
  case 'home':case 'library':renderHome();break;
  case 'ch':renderChapter(opts.chapter);break;
  case 'synth':if(!opts.fiche&&Fiches.current)Fiches.back();else Fiches.render();break;
  case 'sujets':EvcAnnals.papers(opts.paper,opts.index);break;
  case 'annales':EvcAnnals.mount(opts);break;
  case 'erreurs':EvcAnnals.journal();renderReview();break;
  case 'clinique':ClinicalAssistant.init();break;
  case 'proto':renderProto();break;
  case 'meds':Medicaments.render();break;
  case 'presentations':renderSlides(opts.n,opts.page);break;
  case 'podcasts':renderListening();break;
  case 'feed':case 'flash':case 'quiz':practice(view,opts.n);break;
  case 'dash':dashboard();break;
  case 'set':settings();break;
  case 'dict':dictionary();break;
  case 'scores':calculators();break;
  case 'fav':case 'graph':sw('library',{replace:true});return;
 }
 document.title=(view==='home'?'Révisions EVC':view==='ch'?GuideEVC[opts.chapter-1][0]:view==='synth'&&Fiches.current?'Fiche '+Fiches.current:byId('workspaceTitle').textContent)+' · Gériatrie';
}
function restoreRoute(){
 navigating=true;
 try{
  const args=new URLSearchParams(location.search);
  const n=Number(args.get('fiche')),paper=args.get('sujet')||(args.has('evcp')?'evcp-'+args.get('evcp'):'');
  const mode=args.get('mode');
  if(Number.isInteger(n)&&GuideEVC[n-1])return Fiches.choose(n,args.get('rappel')==='1',args.has('jour')?Number(args.get('jour')):undefined);
  if(args.get('chapitre'))return showCh(args.get('chapitre'));
  if(EvcAnnals.paperFor(paper)||EvcAnnals.resolve(paper)||paper==='interne-2025'){
    const patterns={conf:'confus|agitation|delirium',fall:'chut|sol|tomb',nut:'denutri|nutrition|amaigrissement',dry:'deshydrat|rehydrat|hypernatrem',skin:'escarr|plaie de pression',ions:'natrem|kaliem',cog:'cognit|memoire|alzheimer',heart:'cardia|orthostati|dyspn|fibrillation',infect:'pneum|infect|antibio',renal:'renale|creatinin|urinaire|retention',auto:'fragilit|autonomie|dependance',pain:'douleur|douloure|osteoporos|fractur',eth:'palliat|consentement|directiv',diab:'diabet|glycem|insulin',brain:'avc|vasculaire cerebral|aphasie|deglutition',sensory:'surdit|auditif|vision',mood:'depress|humeur',joint:'arthrose',rx:'medicament|iatrog',urine:'incontinence',psy:'psychotrope|neurolept|hypnotiq|benzodiaz'};
    const theme=args.get('theme');
    return EvcAnnals.open(paper,Number(args.get('question')),Object.hasOwn(patterns,theme)?patterns[theme]:null);
  }
  if(mode==='quiz'&&Number.isInteger(+args.get('n'))&&GuideEVC[Number(args.get('n'))-1])return sw('quiz',{n:Number(args.get('n'))});
  if(mode==='presentations'&&GuideEVC[Number(args.get('n'))-1])return sw(mode,{n:Number(args.get('n')),page:Math.max(0,Math.min(3,Number(args.get('page'))-1||0))});
  sw(mode==='blanc'?'sujets':mode==='videos'?'feed':mode||'home');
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
 const match=s=>q.split(/\s+/).every(v=>Pocket.normal(s).includes(v));
 GuideEVC.forEach((g,i)=>{
  const n=i+1;
  if(match(chapterTerms[i]))list.push(['Ch. '+n+' · '+g[0],()=>showCh(n)]);
  if(match([g[3],GuideCases[i][2],window.Essentiels[n]?.situation,window.Essentiels[n]?.consigne].join(' ')))list.push(['Exercices '+n+' · '+g[0],()=>sw('quiz',{n})]);
  const d=window.Essentiels[n]||{};
  if(match([n,g[0],JSON.stringify(Fiches.cards[i].slice(0,6)),JSON.stringify(d.lignes)].join(' ')))list.push(['Fiche '+n+' · '+g[0],()=>Fiches.choose(n)]);
 });
 for(const row of Medicaments.records)if(match(row.dci+' '+row.brand))list.push(['Médicament · '+row.dci,()=>Medicaments.open(row.dci)]);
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
   <aside class="solutionWhy"><b>Raisonnement</b><p>${esc(why)}</p></aside></details>
  </div>`
}
function renderChapter(n){
 const g=GuideEVC[n-1],id='ch'+n,root=appViews.get('ch'),lesson=CoursGeriatrie[n-1];
 const parts=lesson?.parts||GuideTraining[n].map(([heading])=>({heading}));
 const refs=[...(extras[n]||[]),...(window.Essentiels[n]?.refs||[])].filter(([,url],i,a)=>a.findIndex(r=>r[1]===url)===i);
 const noteKey='grd_notes_'+id;
 const reviewKey='evc.guide.'+id;
 const marked=Number(getValue(reviewKey));
 const label=lesson?'Cours · '+lesson.time+' min':'Entraînement · 3 questions';
 const section=({heading,body},i)=>`<section class="guidePart" id="etape-${i+1}" data-index="${i+1}" tabindex="-1">
  <h2><span>${i+1}</span>${esc(heading)}</h2>
  ${lesson?body.map(b=>courseBody(b,n,heading)).join(''):trainBody(n,i,GuideTraining[n][i])}</section>`;
 root.innerHTML=`<div class="guidePage">
 <nav class="guideTop" aria-label="Lecture"><button onclick="sw('library')">‹ Sommaire</button><button id="guideBookmark" aria-pressed="${S.bm.includes(id)}" onclick="quickBm('${id}')">${S.bm.includes(id)?'★':'☆'} Favori</button>${readingTools()}</nav>
 <article class="guideChapter ${lesson?'longLesson':'trainingChapter'}">
 <div class="guideEyebrow">Chapitre ${String(n).padStart(2,'0')} · ${label}</div>
 <h1>${esc(lesson?.title||g[0])}</h1>
 ${marked>=1&&marked<=parts.length&&Number.isInteger(marked)?`<button class="continueReading" data-part="${marked}">Reprendre au point ${marked} · ${esc(parts[marked-1].heading)} ↓</button>`:''}
 ${lesson?`<p class="courseLead">${guideText(lesson.lead)}</p>`:`<div class="guideIntro"><b>Cas fictif</b> ${esc(g[3])}</div>`}
 <div class="guideActions">
 <details class="guideOutline"><summary>${lesson?'Plan du cours':'Questions'}</summary>
  <nav class="guidePlan" aria-label="Plan du chapitre">${parts.map(({heading},i)=>`<button data-part="${i+1}">${i+1} · ${esc(heading)}</button>`).join('')}</nav>
 </details>
 <button class="guideToVisual" type="button" aria-label="Voir le schéma · ${esc(g[10])}"><svg width="20" height="20" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="9.5" r="1.3"/><path d="M3 17l5-4 3 2 4-5 6 7"/></svg>Schéma</button>
 </div>
 ${parts.map(section).join('')}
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
 root.querySelector('.guideToVisual').onclick=()=>{
   root.querySelector('.guideZoom').focus({preventScroll:true});
   root.querySelector('.guideFigure').scrollIntoView({block:'center',behavior:'instant'})
 };
 root.querySelector('.guideToStart').onclick=()=>{
   const outline=root.querySelector('.guideOutline');outline.open=true;outline.querySelector('summary').focus({preventScroll:true});outline.scrollIntoView({block:'start',behavior:'instant'})
 };
 if(n===13)guideStage(root.querySelector('[data-stage="2"]'));
 if(n===14)setExampleWeight(56);
 updateTextTools();
 root.querySelectorAll('.guidePart abbr[title],.guideCase abbr[title]').forEach(word=>{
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
 root.querySelectorAll('button[data-part]').forEach(b=>b.onclick=()=>{
  root.querySelector('.guideOutline').open=false;
  const section=byId('etape-'+b.dataset.part);section.focus({preventScroll:true});section.scrollIntoView({block:'start',behavior:'instant'});persist(reviewKey,b.dataset.part);
 });
}

function showPanel(view,title,content,hint=''){
 appViews.get(view).innerHTML=`<section class="studyPanel"><h1>${esc(title)}</h1>${hint?'<p>'+esc(hint)+'</p>':''}${content}</section>`;
}
function chapterChoices(action){
 return '<div class="guideGrid">'+GuideEVC.map((g,i)=>`<button onclick="${action}(${i+1})"><small>Chapitre ${i+1}</small>${esc(g[0])}</button>`).join('')+'</div>';
}
const NotebookUI=window.NotebookUI={open:id=>slide(Number(id.split('ch').pop()))};
function slide(n,page=0){sw('presentations',{n,page,replace:S.view==='presentations'&&!!byId('slideText')})}
function renderSlides(n,page=0){
 const g=GuideEVC[n-1];
 if(!g)return showPanel('presentations','Présentations',chapterChoices('slide'),'Un cas et trois étapes de raisonnement par chapitre.');
 showPanel('presentations',g[0],`<nav class="guideChoices"><button onclick="sw('presentations')">Sommaire</button><span>Vue ${page+1} / 4</span></nav>
 <section class="guideSlide" id="slideText" aria-live="polite">
 <h2>${esc(page?g[page*2+2]:g[1])}</h2><p>${esc(page?g[page*2+3]:g[3])}</p>
 ${page===1?buildFigureBlock(n):page===0?Fiches.flow(n):''}</section>
 <nav class="guideChoices"><button ${page===0?'disabled':''} onclick="slide(${n},${page-1})">‹ Précédente</button>
 <button onclick="${page<3?'slide('+n+','+(page+1)+')':'Fiches.choose('+n+',true)'}">${page<3?'Suivante →':'Me tester →'}</button></nav>`);
}
function renderListening(){
 showPanel('podcasts','Écouter les chapitres',`<p id="voiceInfo" role="status"></p><div id="voiceTrack"></div>${chapterChoices('readAloud')}`,'Lecture du texte original avec une voix française installée sur cet appareil.');
 byId('voiceInfo').textContent=localVoice()?'Choisis un chapitre à écouter.':'Aucune voix française locale détectée. La transcription reste accessible.';
}
function localVoice(){return window.speechSynthesis?.getVoices().find(v=>v.localService&&/^fr(-|_)/i.test(v.lang))}
function listeningSegments(n){
 const g=GuideEVC[n-1],lesson=CoursGeriatrie[n-1];
 const queue=[];
 function add(part,text){
   const unstyled=text.replaceAll('**','').replace(/\s+/g,' ').trim();
   if(!unstyled)return;
   for(const sentence of unstyled.split(/(?<=[.!?])\s+(?=[A-ZÀ-Ü«])/u)){
     let block='';
     for(const word of sentence.split(' ')){
       if(block.length+word.length>195){queue.push([part,block]);block=''}
       block+= (block?' ':'')+word
     }
     if(block)queue.push([part,block]);
   }
 }
 const title=lesson?.title||g[0];add(title,title);add(title,lesson?.lead||g[3]);
 if(lesson)for(const {heading,body} of lesson.parts){
    add(heading,heading);
    for(const b of body){
      if(b.p||b.note)add(heading,b.p||b.note);
      if(b.list)for(const li of b.list)add(heading,li);
      if(b.table){
        const [labels,...rows]=b.table;
        for(const [name,...values] of rows)add(heading,name+'. '+values.map((v,i)=>labels[i+1]+'. '+v).join('. '))
      }
      if(b.media==='figure')add(heading,g[11]);
      if(b.media==='stages')for(const row of Pansements.stages)add(heading,row.join('. '));
      if(b.media==='supplies')for(const row of woundExamples)add(heading,row.slice(0,3).join('. '))
    }
 }else for(const [head,story,question] of GuideTraining[n]){
    add(head,head+'. '+story+' '+question)
 }
 return queue;
}
function readAloud(n){
 idleReading();
 const voice=localVoice(),track=byId('voiceTrack'),lines=listeningSegments(n);
 track.innerHTML=`<h2>${esc(lines[0][1])}</h2><div class="guideChoices"><button id="speechToggle" ${voice?'':'disabled'}>Pause</button><button onclick="showCh(${n})">${n<=17?'Lire le chapitre':'Ouvrir les questions'}</button></div><b id="listenSection"></b><p id="listenText">${esc(lines[1][1])}</p>`;
 track.scrollIntoView({block:'start'});
 if(!voice){byId('voiceInfo').textContent='Voix locale indisponible. Le texte reste disponible à la lecture.';return}
 const btn=byId('speechToggle'),info=byId('voiceInfo');
 let i=0,stopped=false;
 function next(){
  const [heading,text]=lines[i];
  const speech=liveVoice=new SpeechSynthesisUtterance(text);
  speech.voice=voice;speech.lang=voice.lang;speech.rate=.97;
  info.textContent='En écoute · Chapitre '+n;
  byId('listenSection').textContent=heading;byId('listenText').textContent=text;
  speech.onend=speech.onerror=e=>{
   if(liveVoice!==speech)return;
   if(e.type==='end'&&++i<lines.length)return next();
   info.textContent=e.type==='end'?'Lecture terminée.':'Lecture locale interrompue.';
   btn.textContent='Réécouter';btn.onclick=()=>readAloud(n);liveVoice=null;
  };
  speechSynthesis.speak(speech);
  if(stopped)speechSynthesis.pause()
 }
 btn.onclick=()=>{
  stopped=!stopped;
  if(stopped){speechSynthesis.pause();btn.textContent='Reprendre'}
  else{speechSynthesis.resume();btn.textContent='Pause'}
 };
 speechSynthesis.resume();next()
}
window.speechSynthesis?.addEventListener?.('voiceschanged',()=>{if(byId('voiceInfo')&&localVoice()&&!liveVoice)byId('voiceInfo').textContent='Choisis un chapitre à écouter.'});
function guideQuestion(n){
 const g=GuideEVC[n-1];
 const [title,why,ask,answers]=GuideCases[n-1];
 const observation=({2:'La veille, il préparait seul son petit déjeuner.',4:'Il porte un appareil auditif.',5:'À l’examen, les lignes sont droites quand elle ferme l’œil droit et ondulent quand elle ferme l’œil gauche.',8:'Un antalgique et une aide au transfert ont été proposés.',10:'L’entretien révèle une intention suicidaire immédiate.'})[n];
 return `<article class="guideQuiz chapterPractice"><small>Cas clinique fictif · ${esc(g[1])}</small>
 <p>${esc(g[3])}${observation?' '+esc(observation):''}</p>
 <h2>${esc(ask)}</h2>${draftBox('evc.public.cas.'+n+'.1','caseDraft')}
 <details><summary>Voir le corrigé proposé</summary>${modelAnswer(answers)}<aside class="solutionWhy"><b>${esc(title)}</b><p>${esc(why)}</p></aside></details>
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
 `<select id="practiceSelect" aria-label="Choisir le chapitre" onchange="practice('${view}',+this.value)">${GuideEVC.map(([name],i)=>`<option value="${i+1}" ${i+1===n?'selected':''}>${i+1} · ${esc(name)}</option>`).join('')}</select>
 <article class="guideQuiz"><small>${active?'Question type EVC':'Chapitre '+n} · ${esc(g[0])}</small>
 ${active&&detail?'<p>'+esc(detail.situation)+'</p>':''}
 <h2>${esc(prompt)}</h2>
 ${active?draftBox('evc.public.draft.'+n,'practiceDraft'):''}
 <details><summary>Vérifier ma réponse</summary>${modelAnswer(answer)}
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
 const queue=byId('evcReviewQueue'),due=RevisionPath.due();
 byId('moreReview')?.remove();
 queue.insertAdjacentHTML('beforebegin',`<div id="moreReview" class="studyPanel">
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
 byId('protoContent').innerHTML='<div class="studyPanel">'+(list.map(p=>`<details ${list.length===1?'open':''}><summary>${esc(p.title)}</summary><p>${esc(p.scope)}</p><ol>${p.steps.map(s=>'<li>'+esc(s)+'</li>').join('')}</ol>${p.alert?'<p>'+esc(p.alert)+'</p>':''}<a href="${esc(p.sourceUrl)}" rel="noopener noreferrer" target="_blank">HAS · ${esc(p.date)} ↗</a></details>`).join('')||'Aucun résultat.')+'</div>';
}
function dictionary(){
 showPanel('dict','Dictionnaire',`<input class="guideInput" type="search" placeholder="Abréviation ou définition" aria-label="Rechercher une définition" id="dictionarySearch"><dl id="dictionaryList"></dl>`);
 const search=byId('dictionarySearch');
 search.oninput=()=>{byId('dictionaryList').innerHTML=Object.entries(terms).filter(row=>Pocket.normal(row.join(' ')).includes(Pocket.normal(search.value))).map(([k,v])=>`<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')||'Aucun résultat.'};
 search.oninput();
}

const CALCULATEURS=[...new Set(CLINICAL_PATHWAYS.flatMap(p=>p.scores||[]))].map(id=>({
 id,nom:({egs:'Évaluation gériatrique standardisée',mms:'MMSE',four_at:'4AT',mna_sf:'MNA-SF',tug:'Timed Up and Go',eva_en:'Douleur · EVA ou EN',sarcopenie:'Sarcopénie',mna_complet:'MNA complet'})[id]||id.toUpperCase().replaceAll('_',' '),
 domaine:'Résultat établi avec la grille de référence',automatic:false
}));
function calculators(){
 const defs=[
  ['Indice de masse corporelle',['Poids en kg','Taille en cm'],(a,b)=>a/(b/100)**2,'kg/m²','Poids divisé par la taille en mètres au carré. À lui seul, l’IMC ne permet pas de diagnostiquer une dénutrition.',14],
  ['Évolution du poids',['Poids de référence en kg','Poids actuel en kg'],(a,b)=>(a-b)/a*100,'%','Une valeur positive correspond à une perte de poids, une valeur négative à une prise. Toujours préciser la période.',14],
  ['Variation de pression au lever',['Systolique couchée en mmHg','Systolique debout en mmHg'],(a,b)=>a-b,'mmHg','Une valeur positive indique une baisse. Relever aussi la diastolique, le pouls, les symptômes et les temps de mesure. Ne pas mettre debout si le lever est dangereux.',12],
 ];
 showPanel('scores','Scores et calculateurs',defs.map(([title,labels,fn,unit,hint,n],i)=>`<details ${i===0?'open':''}><summary>${title}</summary><form data-calc="${i}">${labels.map(name=>`<label>${name}<input required type="text" inputmode="decimal" maxlength="8" autocomplete="off"></label>`).join('')}<button>Calculer</button><output aria-live="polite"></output></form><p>${hint}</p><button onclick="Fiches.choose(${n})">Fiche et références →</button></details>`).join('')+'<p>Les grilles spécifiques restent à consulter dans leur version de référence. Un résultat déjà mesuré peut être saisi dans l’accueil patient.</p>');
 appViews.get('scores').querySelectorAll('[data-calc]').forEach(form=>{
  const [,labels,calc,unit]=defs[+form.dataset.calc];
  form.oninput=()=>form.querySelector('output').textContent='';
  form.onsubmit=e=>{
   e.preventDefault();
   const values=[...form.querySelectorAll('input')].map(i=>i.value.trim().replace(',','.'));
   form.querySelector('output').textContent=values.every(v=>/^\d+(\.\d+)?$/.test(v)&&Number(v)>0&&Number(v)<1000)?calc(...values.map(Number)).toLocaleString('fr-FR',{maximumFractionDigits:2})+' '+unit:'Vérifie les valeurs et les unités.';
  };
 });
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
    channel.port1.onmessage=e=>{personal=e.data.personal;displayPersonal();channel.port1.close()};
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
 appViews.get('feed').classList.add('bf-session-reels');
 personalize();renderHome();
 window.addEventListener('popstate',restoreRoute);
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
   const parts=appViews.get('ch').querySelectorAll('.guidePart');
   const current=[...parts].filter(s=>s.getBoundingClientRect().top<=Math.max(125,Math.min(innerHeight*.33,165))).pop();
   if(current){const k='evc.guide.'+S.ch,v=current.dataset.index;if(getValue(k)!==v)persist(k,v)}
   const pos=byId('chapterPosition')?.querySelector('span'),count=(current?.dataset.index||1)+' / '+parts.length;
   if(pos&&pos.textContent!==count)pos.textContent=count;
 },{passive:true});
 window.addEventListener('pagehide',idleReading);
 restoreRoute();
 byId('appPreloader').remove();window.__geriBooted=true;
 edition();
}
boot();
