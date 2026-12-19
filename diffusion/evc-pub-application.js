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
window.EvcPublic={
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
  if(match([n,...g].join(' ')))list.push(['Ch. '+n+' · '+g[0],()=>showCh(n)]);
  if(match(n+' '+JSON.stringify([SYNTHESIS[i],window.Essentiels[n]])))list.push(['Fiche '+n+' · '+g[0],()=>Fiches.choose(n)]);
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
 if(byId('sizeFeedback'))byId('sizeFeedback').textContent='Taille du texte '+size;
}
function readingTools(){
 return '<div class="guideSizer"><button aria-label="Réduire le texte" onclick="textSize(-1)">A−</button><button aria-label="Agrandir le texte" onclick="textSize(1)">A+</button><span class="ws-sr-only" id="sizeFeedback" role="status"></span></div>';
}
const extras={
 6:[['NICE · Fracture de hanche','https://www.nice.org.uk/guidance/cg124/chapter/recommendations']],
 12:[['NICE · Traumatisme crânien','https://www.nice.org.uk/guidance/ng232/chapter/recommendations']],
 13:[['International Guideline · Talon','https://internationalguideline.com/heels'],['NICE · Soins de plaies de pression','https://www.nice.org.uk/guidance/cg179/chapter/recommendations'],['Wound Healing Society · Actualisation 2023','https://pmc.ncbi.nlm.nih.gov/articles/PMC11403384/']],
 20:[['UK Kidney Association · Hyperkaliémie','https://guidelines.ukkidney.org/hyperkalaemia/']]
};
function renderChapter(n){
 const g=GuideEVC[n-1],id='ch'+n,root=appViews.get('ch');
 const refs=[...(extras[n]||[]),...(window.Essentiels[n]?.refs||[])];
 const noteKey='grd_notes_'+id;
 const reviewKey='evc.guide.'+id;
 const marked=Number(getValue(reviewKey));
 const part=(i)=>`<section class="guidePart" id="etape-${i}" tabindex="-1"><h2><span>${i}</span>${esc(g[2*i+2])}</h2><p>${Pocket.gloss(g[2*i+3])}</p></section>`;
 root.innerHTML=`<div class="guidePage">
 <nav class="guideTop" aria-label="Lecture"><button onclick="sw('library')">‹ Sommaire</button><button id="guideBookmark" aria-pressed="${S.bm.includes(id)}" onclick="quickBm('${id}')">${S.bm.includes(id)?'★':'☆'} Favori</button>${readingTools()}</nav>
 <article class="guideChapter"><div class="guideEyebrow">Chapitre ${String(n).padStart(2,'0')} / 20 · ${esc(g[0])}</div>
 <h1>${esc(g[1])}</h1>
 <div class="guideCase"><b>Situation clinique fictive</b><p>${esc(g[3])}</p></div>
 <nav class="guidePlan" aria-label="Plan du chapitre">${[1,2,3].map(i=>`<button data-part="${i}">${i} · ${esc(g[2*i+2])}</button>`).join('')}</nav>
 ${marked>=1&&marked<=3?`<button class="continueReading" data-part="${marked}">Reprendre au point ${marked} ↓</button>`:''}
 ${part(1)}${buildFigureBlock(n)}${part(2)}${part(3)}
 <aside class="guideExercise"><strong>À toi de répondre</strong><p>${esc(Fiches.cards[n-1][6])}</p><details><summary>Voir la réponse proposée</summary><p>${esc(Fiches.cards[n-1][7])}</p></details></aside>
 <div class="guideChoices"><button onclick="Fiches.choose(${n})">Fiche ${n} · L’essentiel</button><a href="neurogarde/index.html#play:${g[2]}">Cas 3D associé →</a></div>
 <details class="guideNotes" ${getValue(noteKey)?'open':''}><summary>Mes notes</summary><label>Conservées sur cet appareil<textarea id="guideNotes" rows="4">${esc(getValue(noteKey))}</textarea></label><small role="status"></small></details>
 <details class="guideSources"><summary>Références et approfondissement</summary>${refs.map(([name,url])=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(name)} ↗</a>`).join('')}</details>
 </article>
 <nav class="guideChoices" aria-label="Changer de chapitre">${n>1?`<button onclick="showCh(${n-1})">‹ Ch. ${n-1}</button>`:'<button onclick="sw(\'library\')">Sommaire</button>'}${n<20?`<button onclick="showCh(${n+1})">Ch. ${n+1} · ${esc(GuideEVC[n][0])} →</button>`:'<button onclick="sw(\'quiz\')">Exercices →</button>'}</nav>
 </div>`;
 byId('guideNotes').oninput=e=>{
  const ok=persist(noteKey,e.target.value);
  if(ok)persist(noteKey+'_ts',Date.now().toString());
  e.target.parentNode.nextElementSibling.textContent=ok?'Notes enregistrées':'Stockage indisponible';
 };
 root.querySelectorAll('button[data-part]').forEach(b=>b.onclick=()=>{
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
function readAloud(n){
 idleReading();
 const voice=localVoice(),g=GuideEVC[n-1],track=byId('voiceTrack');
 track.innerHTML=`<h2>${esc(g[1])}</h2><div class="guideChoices"><button id="speechToggle" ${voice?'':'disabled'}>Pause</button><button onclick="showCh(${n})">Lire le chapitre</button></div><p>${esc(g[3])}</p>`;
 if(!voice){byId('voiceInfo').textContent='Voix locale indisponible. Tu peux lire le chapitre illustré.';track.scrollIntoView({block:'start'});return}
 const speech=liveVoice=new SpeechSynthesisUtterance([g[1],...g.slice(3,10)].join('. '));
 speech.voice=voice;speech.lang=voice.lang;speech.rate=.97;
 const btn=byId('speechToggle'),info=byId('voiceInfo');
 info.textContent='En écoute · '+g[0];
 speech.onend=speech.onerror=e=>{
  if(liveVoice!==speech)return;
  info.textContent=e.type==='end'?'Lecture terminée.':'Lecture locale interrompue.';
  btn.textContent='Réécouter';btn.onclick=()=>readAloud(n);liveVoice=null;
 };
 btn.onclick=()=>{if(speechSynthesis.paused){speechSynthesis.resume();btn.textContent='Pause'}else{speechSynthesis.pause();btn.textContent='Reprendre'}};
 speechSynthesis.resume();speechSynthesis.speak(speech);track.scrollIntoView({block:'start'});
}
window.speechSynthesis?.addEventListener?.('voiceschanged',()=>{if(byId('voiceInfo')&&localVoice()&&!liveVoice)byId('voiceInfo').textContent='Choisis un chapitre à écouter.'});
function practice(view,number){
 const n=number||RevisionPath.due()[0]||Math.max(1,Math.min(20,Number(getValue('evc.public.practice'))||1));
 const g=GuideEVC[n-1],detail=window.Essentiels[n];
 const active=view==='quiz';
 const prompt=active&&detail?detail.consigne:Fiches.cards[n-1][6];
 const answer=active&&detail?detail.correction:[Fiches.cards[n-1][7]];
 showPanel(view,active?'Quiz par chapitre':'Cartes de révision',
 `<select id="practiceSelect" aria-label="Choisir le chapitre" onchange="practice('${view}',+this.value)">${GuideEVC.map(([name],i)=>`<option value="${i+1}" ${i+1===n?'selected':''}>${i+1} · ${esc(name)}</option>`).join('')}</select>
 <article class="guideQuiz"><small>Chapitre ${n} · ${esc(g[0])}</small>
 ${active&&detail?'<p>'+esc(detail.situation)+'</p>':''}
 <h2>${esc(prompt)}</h2>
 ${active?'<label>Ma réponse<textarea id="practiceDraft" rows="3" maxlength="4000">'+esc(getValue('evc.public.draft.'+n))+'</textarea></label>':''}
 <details><summary>Vérifier ma réponse</summary><ul>${answer.map(a=>'<li>'+esc(a)+'</li>').join('')}</ul>
 <div id="cardAction" class="guideChoices" role="status"><button onclick="assessPractice(${n},false)">À revoir</button><button onclick="assessPractice(${n},true)">J’avais trouvé</button></div>
 </details></article>
 <div class="guideChoices"><button onclick="Fiches.choose(${n})">Revoir la fiche</button><button id="nextCard" onclick="practice('${view}',${n%20+1})">${active?'Question':'Carte'} suivante →</button></div>`);
 const draft=appViews.get(view).querySelector('#practiceDraft');
 if(draft)draft.oninput=()=>persist('evc.public.draft.'+n,draft.value);
 persist('evc.public.practice',n);
 window.scrollTo({top:0,behavior:'instant'});
}
function assessPractice(n,ok){
 const data=RevisionPath.rate(n,ok),stats=jsonValue('bf_stats',{}),today=new Date().toDateString();
 const count=(stats.dailyDate||stats.lastDay)===today?(Number(stats.dailyDone)||0):0;
 persist('bf_stats',JSON.stringify({...stats,dailyDate:today,dailyDone:count+1}));
 const target=appViews.get(S.view);
 target.querySelector('#cardAction').textContent=(data.points?'+'+data.points+' XP · ':'')+'Rappel '+(data.delay===1?'demain':'dans '+data.delay+' jours');
 target.querySelector('#nextCard').focus({preventScroll:true});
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
 const progress=RevisionPath.stats(),stats=jsonValue('evc.garde30.1',{}),done=Object.keys(stats.sessions||{}).length;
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
   const current=[...appViews.get('ch').querySelectorAll('.guidePart')].filter(s=>s.getBoundingClientRect().top<innerHeight*.45).pop();
   if(current){const k='evc.guide.'+S.ch,v=current.id.slice(-1);if(getValue(k)!==v)persist(k,v)}
 },{passive:true});
 window.addEventListener('pagehide',idleReading);
 restoreRoute();
 byId('appPreloader').remove();window.__geriBooted=true;
 edition();
}
boot();
