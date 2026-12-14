/* Workspace presentation: keeps the existing reader, scores and learning engines. */
const WorkspaceUI = (() => {
  let filter = 'all';
  let query = '';
  let menuReturnFocus = null;
  const labels = {home:'Gériatrie · EVC',ch:'Le manuel',synth:'Fiches',library:'Manuel',meds:'Médicaments',podcasts:'Podcasts',flash:'Cartes',annales:'Annales EVC',dash:'Ma progression',scores:'Scores & calculateurs',proto:'Protocoles',dict:'Dictionnaire',set:'Réglages',fav:'Vos favoris',feed:'Feed',presentations:'Présentations',clinique:'Accueil patient · Consultation guidée',graph:'Parcours liés',quiz:'Exercices',erreurs:'Journal des erreurs'};
  const normalize = value => String(value).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const readObject = key => {
    try { const value=JSON.parse(localStorage.getItem(key)); return value && typeof value==='object' && !Array.isArray(value) ? value : {}; } catch { return {}; }
  };
  const icon = (path) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;

  const bookmark = icon('<path d="M6 3h12v18l-6-4-6 4Z"/>');


  function refreshPractice() {
    const stats=readObject('evc.garde30.1');
    const path=globalThis.RevisionPath;
    if(!path)return;
    const days=path.days.map(d=>d.slice(1));
    const now=path.date();
    if(!Number.isInteger(stats.start)){
      stats.start=now;
      try{localStorage.setItem('evc.garde30.1',JSON.stringify(stats))}catch{}
    }
    const url=new URL(location.href);
    if(url.searchParams.has('evc')){
      // Une date partagée n'écrase jamais le choix déjà fait sur cet appareil.
      const proposed=path.parseExam(url.searchParams.get('evc'),now);
      if(proposed&&!(stats.exam>=now)){
        stats.exam=proposed;
        try{localStorage.setItem('evc.garde30.1',JSON.stringify(stats))}catch{delete stats.exam}
      }
      url.searchParams.delete('evc');history.replaceState(history.state,'',url);
    }
    const {j,countdown,previous}=path.calendar(stats,now);
    const set=(id,value)=>{const el=document.getElementById(id);if(el)el.textContent=value;};
    const today=document.getElementById('ng-today'),errorsDue=Object.keys(stats.miss||{}).length;
    const ongoing=stats.runs?.[stats.last]&&[...days.flat(),'sugar','fragileDM','footDM','metformin'].includes(stats.last);
    const first=days[j].find(id=>!stats.sessions?.[j+'-'+id]);
    const d=ongoing?stats.runs[stats.last].day:j;
    if(today)today.href='neurogarde/index.html'+(ongoing||first?'#play:'+(ongoing?stats.last:first)+(Number.isInteger(d)?':'+d:''):'?mode=plan');
    const left=days[j].filter(id=>!stats.sessions?.[j+'-'+id]).length;
    const paired=Object.values(stats.pairs||{}).filter(row=>row?.seen&&!row.retry).length;
    set('ng-pairs',paired?paired+' / 49 sans erreur':'Marque, DCI et indication');
    const [theme,c1,c2]=path.days[j],box=document.getElementById('dayTrack');
    const due=path.due(),ch=path.chapters[j],{streak,points}=path.stats();
    const known=path.recalled(j);
    const recallLink='?fiche='+ch+'&rappel=1&jour='+j;
    const challenge=due[0]||ch;
    const pendingRecall=!ongoing&&!first&&!known;
    if(today&&pendingRecall)today.href=recallLink;
    const n=typeof ErrorJournal==='undefined'?0:ErrorJournal.countDue();
    const missed=Object.entries(stats.miss||{}).filter(([id,m])=>/^[a-zA-Z0-9_-]+$/.test(id)&&m?.due<=now).sort((a,b)=>a[1].due-b[1].due);
    const signErrors=Object.keys(stats.signMiss||{}).length;
    const run=stats.signRun;
    set('signStatus',signErrors?signErrors+' à revoir':run?.answers?.length&&run.answers.length<run.queue.length?'Reprendre · '+run.answers.length+' / '+run.queue.length:'12 scènes à observer');
    if(box){
      const chosen=ongoing&&!days[j].includes(stats.last);
      const short=chosen?'Cas en cours':theme;
      document.getElementById('ng-title').textContent=short;
      set('ng-lead',chosen?'Reprends tes décisions en 3D':left===2?(known?'Deux cas en 3D · rappel fait':'Deux cas en 3D et un rappel'):left?(known?'Un dernier cas en 3D':'Un dernier cas en 3D avant le rappel'):pendingRecall?'Deux cas terminés · dernier rappel':'Garde terminée');
      const action=ongoing||first?'Continuer':pendingRecall?'Faire le rappel':'Voir mon plan';
      set('ng-start',action);
      const link=document.querySelector('#quizConfig .todayExercise');
      if(link&&today){
        link.href=today.href;
        link.querySelector('b').textContent=action+' →';
        link.querySelector('strong').textContent=short;
      }
      set('ng-result',points+' XP aujourd’hui'+(streak?'  ·  '+streak+(streak>1?' jours de suite':' jour actif'):''));
      const node=(n,label,href,done,current)=>`<a href="${href}" class="${done?'done':current?'current':''}" ${current?'aria-current="step"':''}><b>${done?'✓':n}</b><span>${label}</span>${done?'<span class="sr-only"> terminé</span>':''}</a>`;
      box.innerHTML=`<div class="pathMeta"><strong>${countdown?'Objectif EVC · '+countdown:'Ma garde du jour'}</strong><a href="neurogarde/index.html?mode=plan">Jour ${j+1} / 30 ›</a></div>
        <div class="miniPath">${node(1,'Cas 1','neurogarde/index.html#play:'+c1+':'+j,stats.sessions?.[j+'-'+c1],first===c1)}
        ${node(2,'Cas 2','neurogarde/index.html#play:'+c2+':'+j,stats.sessions?.[j+'-'+c2],first===c2)}
        ${node(3,'Rappel',recallLink,known,!first&&!known)}</div>
        <div class="dayReview">
          ${due.length&&(!pendingRecall||challenge!==ch||due.length>1)?`<a href="?fiche=${challenge}&rappel=1">Fiches à revoir · ${due.length} →</a>`:''}
          ${missed.length?`<a href="neurogarde/index.html#review:${missed[0][0]}">Décisions à revoir · ${missed.length} →</a>`:''}
          ${n?`<button onclick="ErrorJournal.startDeferredQuiz()">QCM à refaire · ${n} →</button>`:''}
          ${!first&&known&&previous.length?`<a href="neurogarde/index.html?mode=plan">Cas à rattraper · ${previous.length} →</a>`:''}
        </div>`;
    }
    set('ng-review',errorsDue?errorsDue+' à revoir':'Mon bilan');
    set('ng-errors',errorsDue?'Cas 3D · '+errorsDue+' à revoir':'Revoir les décisions des cas 3D');

    set('ws-error-label',n?`Mes erreurs (${n})`:'Mes erreurs');
  }

  function openCaseChapter(chapters) {
    const url=new URL(location.href);
    const note=Number(url.searchParams.get('fiche'));
    if(Number.isInteger(note)&&note>=1&&note<=20){
      const recall=url.searchParams.get('rappel')==='1';
      const day=recall&&url.searchParams.has('jour')?Number(url.searchParams.get('jour')):undefined;
      url.searchParams.delete('jour');
      url.searchParams.delete('rappel');url.searchParams.delete('fiche');history.replaceState(history.state,'',url);
      setTimeout(()=>Fiches.choose(note,recall,day),0);return;
    }
    const mode=url.searchParams.get('mode');
    if(mode==='videos'){
      url.searchParams.delete('mode');history.replaceState(history.state,'',url);
      setTimeout(()=>sw('feed',{videos:true}),0);return;
    }
    if(mode==='blanc'){
      url.searchParams.delete('mode');history.replaceState(history.state,'',url);
      setTimeout(()=>sw('quiz',{mock:true}),0);return;
    }
    if(['meds','feed','library','podcasts','presentations','quiz','synth','scores','annales','sujets','flash','proto','erreurs'].includes(mode)){
      url.searchParams.delete('mode');history.replaceState(history.state,'',url);
      setTimeout(()=>sw(mode),0);return;
    }
    const session=url.searchParams.get('sujet');
    if(session&&typeof ANNALES_TEXTE!=='undefined'){
      const code=session.slice(0,4).toUpperCase(),theme=url.searchParams.get('theme');
      if(['EVCF','EVCP'].includes(code)&&ANNALES_TEXTE.collections[code]?.sessions.some(s=>s.id===session)){
        const patterns={"conf": "confus|agitation|delirium", "fall": "chut|retrouve.{0,30}sol|tombe", "nut": "denutri|malnutr|nutrition|amaigrissement", "dry": "deshydrat|rehydrat|hydratation|hypernatrem", "skin": "escarr|plaie de pression", "ions": "natrem|kaliem|hyponat|hypernat|hypokali|hyperkali", "cog": "cognit|alzheimer|memoire|dementiel|demence", "heart": "cardia|orthostati|dyspn|fibrillation|malaise|aortique", "infect": "pneum|infect|fievre|febril|antibio", "renal": "renale|creatinin|urinaire|retention|globe vesical", "auto": "fragilit|autonomie|dependance|maintien a domicile", "pain": "douleur|douloure|osteoporos|fractur|arthrose", "eth": "palliat|consentement|directiv|confiance|fin de vie", "diab": "diabet|glycem|insulin", "brain": "avc|vasculaire cerebral|aphasie|deglutition|fausse route", "sensory":"cataract|surdit|auditif|vision","mood":"depress|humeur","joint":"arthrose","rx":"medicament|iatrog","urine":"incontinence","psy": "psychotrope|neurolept|haldol|hypnotiq|benzodiaz|antidepre|anxiolyti|antipsycho|zolpidem"};
        url.searchParams.delete('sujet');url.searchParams.delete('theme');
        history.replaceState(history.state,'',url);
        setTimeout(()=>{
          sw('annales');
          window._annalesTextState={code,session,query:''};
          switchAnnalesMode('authentiques');
          const root=document.getElementById('annalesTextExplorer');
          if(!root)return;
          const re=Object.hasOwn(patterns,theme)?new RegExp(patterns[theme]):null;
          const found=re&&[...root.querySelectorAll('.annal-question,.annal-case,.annal-stem')].find(el=>re.test(normalize(el.textContent)));
          if(found)found.classList.add('ng-evcp');
          (found||root).scrollIntoView({block:'start'});
        },0);
        return;
      }
    }
    const exams={'2016':'evcp-2016-16','2021':'evcp-2021-32','2024':'evcp-2024-39'};
    const year=url.searchParams.get('evcp');
    if(Object.hasOwn(exams,year)){
      url.searchParams.delete('evcp');
      history.replaceState(history.state,'',url);
      setTimeout(()=>{
        sw('annales');
        window._annalesTextState={code:'EVCP',session:exams[year],query:''};
        switchAnnalesMode('authentiques');
        const root=document.getElementById('annalesTextExplorer');
        if(!root)return;
        const target=[...root.querySelectorAll('.annal-question,.annal-case,.annal-stem')].find(el=>
          (year==='2024'?/haldol/i:year==='2021'?/alprazolam/i:/zolpidem/i).test(el.textContent));
        if(target)target.classList.add('ng-evcp');
        (target||root).scrollIntoView({block:'start'});
      },0);
      return;
    }
    const id=url.searchParams.get('chapitre');
    if(!id||!chapters.some(ch=>ch.id===id)) return;
    url.searchParams.delete('chapitre');
    history.replaceState(history.state,'',url);
    setTimeout(()=>showCh(id),0);
  }

  let midnight;
  function refreshClock(){
    if(typeof window.setTimeout==='function'){
      window.clearTimeout(midnight);
      const next=new Date();
      midnight=window.setTimeout(refreshClock,Math.max(1000,next.setHours(24,0,0,100)-Date.now()));
    }
    if(typeof S==='undefined'||typeof APP_DATA==='undefined')return;
    if(S.view==='home')renderHome();
    else refreshPractice();
    if(S.view==='synth'&&window.Fiches&&!Fiches.current&&document.activeElement?.id!=='synthSearch')Fiches.render();
    if(S.view==='dash'&&typeof Dashboard!=='undefined')Dashboard.render();
  }
  window.addEventListener('pageshow',refreshClock);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshClock()});
  window.addEventListener('storage',e=>{
    if(!e.key||['neurogarde.v1','evc.garde30.1','evc_errors_journal','evc.parcours.1','bf_stats','bf_srs'].includes(e.key))refreshClock();
  });
  if(typeof window.setTimeout==='function')window.setTimeout(refreshClock,0);


  function renderHome() {
    if(typeof APP_DATA==='undefined') return;
    const chapters=APP_DATA.chapters;
    const stats=readObject('bf_stats');
    const today=new Date();
    const todayDone=(stats.dailyDate||stats.lastDay)===today.toDateString() ? Math.max(0,Number(stats.dailyDone)||0) : 0;
    document.getElementById('workspaceDate').textContent=today.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'});
    document.getElementById('ws-today-score').textContent='Cartes · '+todayDone+'/20';
    document.querySelector('.ws-today').setAttribute('aria-label','Réviser les cartes du jour, '+todayDone+' sur 20');
    document.getElementById('dailyCount').innerHTML=`${todayDone}<span>/ 20</span>`;
    document.getElementById('dailyRing').style.setProperty('--daily-progress',`${Math.min(100,todayDone/20*100)}%`);
    const streak=globalThis.RevisionPath?.stats().streak||0;
    document.getElementById('workspaceStreak').textContent=streak?streak+(streak>1?' jours de suite':' jour actif'):'Ta première carte t’attend.';
    const read=chapters.filter(ch=>S.read.includes(ch.id)).length;
    document.getElementById('workspaceRead').textContent=read;
    const progress=document.getElementById('workspaceProgress');
    progress.setAttribute('aria-valuemax',chapters.length);
    progress.setAttribute('aria-valuenow',read);
    progress.querySelector('span').style.width=`${read/Math.max(1,chapters.length)*100}%`;
    document.getElementById('statFav').textContent=chapters.filter(ch=>S.bm.includes(ch.id)).length;
    let last=''; try{last=localStorage.getItem('g_last_chapter');}catch{}
    const resume=chapters.find(ch=>ch.id===last);
    const button=document.getElementById('resumeStudy');
    button.innerHTML=icon('<path d="M12 6C9 3 5 3 2 4v15c3-1 7-1 10 2 3-3 7-3 10-2V4c-3-1-7-1-10 2ZM12 6v15"/>')+'<span>'+(resume?'Reprendre · Ch. '+escape(resume.id.slice(2)):'Ouvrir le manuel')+'</span>';
    refreshPractice();
    if(typeof location!=='undefined' && location.search) openCaseChapter(chapters);
    button.onclick=()=>resume?showCh(resume.id):openLibrary();
    button.title=resume?resume.t:'Commencer le premier chapitre';
    button.closest('.ws-paths').classList.toggle('hasResume',!!resume);
    if(resume)button.querySelector('span').textContent='Reprendre · '+resume.t;
    const input=document.getElementById('librarySearch');
    input.value=query;
    input.oninput=()=>{query=input.value;renderChapters();};
    document.querySelectorAll('.ws-filters [data-filter]').forEach(button=>{
      button.setAttribute('aria-pressed',String(button.dataset.filter===filter));
      button.onclick=()=>{filter=button.dataset.filter;renderChapters();};
    });
    renderChapters();
    syncNavigation(S.view || 'home',false);
  }

  function renderChapters() {
    const chapters=APP_DATA.chapters.filter(ch=>
      (filter!=='unseen'||!S.read.includes(ch.id)) &&
      (filter!=='favorites'||S.bm.includes(ch.id)) &&
      normalize(ch.t+' '+(ch.items||[]).join(' ')).includes(normalize(query))
    );
    document.querySelectorAll('.ws-filters [data-filter]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.filter===filter)));
    for(const part of [1,2]) {
      const root=document.getElementById('p'+part);
      root.innerHTML=chapters.filter(ch=>ch.part===part).map(ch=>{
        const visited=S.read.includes(ch.id), favorite=S.bm.includes(ch.id);
        const mark=globalThis.Pocket?.get('part.'+ch.id),completed=Number(globalThis.Pocket?.get('count.'+ch.id))||0;
        const status=visited&&mark!=null?'Reprendre · Partie '+(+mark+1):visited?'Consulté':'À découvrir';
        return `<article class="ws-chapter ch-row" data-chapter="${escape(ch.id)}">
          <button class="ws-chapter-open" type="button" aria-label="Ouvrir le chapitre ${escape(ch.id.replace('ch',''))} : ${escape(ch.t)}">
            <span class="ws-chapter-number">${escape(ch.id.replace('ch','').padStart(2,'0'))}</span>
            <span class="ws-chapter-copy"><span class="ws-chapter-meta">${(ch.items||[]).map(i=>escape(i)).join(' · ')||(ch.part===1?'LES FONDAMENTAUX':'ENTRAÎNEMENT')}</span><strong class="ch-row-title">${escape(ch.t)}</strong><span class="ws-chapter-status">${status} <span aria-hidden="true">·</span> ${completed?completed+' passage'+(completed>1?'s':'')+' lu'+(completed>1?'s':''):ch.part===1?'Connaissances':'Entraînement'}</span></span>
          </button><button class="ws-bookmark ${favorite?'is-saved':''}" type="button" aria-label="${favorite?'Retirer des favoris':'Ajouter aux favoris'} : ${escape(ch.t)}" aria-pressed="${favorite}">${bookmark}</button>
        </article>`;
      }).join('');
      root.querySelectorAll('[data-chapter]').forEach(card=>{
        card.querySelector('.ws-chapter-open').onclick=()=>showCh(card.dataset.chapter);
        card.querySelector('.ws-bookmark').onclick=()=>{
          const id=card.dataset.chapter;
          quickBm(id);
          const next=document.querySelector(`[data-chapter="${id}"] .ws-bookmark`)||document.querySelector('.ws-filters [data-filter="favorites"]');
          next.focus({preventScroll:true});
        };
      });
    }
    document.getElementById('partTwoLabel').hidden=!chapters.some(ch=>ch.part===2);
    document.getElementById('libraryEmpty').hidden=chapters.length>0;
    const count=`${chapters.length} chapitre${chapters.length>1?'s':''}`;
    document.getElementById('libraryCount').textContent=count;
    document.getElementById('libraryStatus').textContent=count+' affiché'+(chapters.length>1?'s':'');
  }

  function syncNavigation(view, focus=true) {
    document.getElementById('workspaceTitle').textContent=labels[view]||'Gériatrie';
    document.querySelectorAll('[data-workspace-view],#bnav [data-v]').forEach(button=>{
      const key=button.dataset.workspaceView||button.dataset.v;
      const selected=key===({ch:'library',annales:'quiz',erreurs:'quiz',flash:'quiz'}[view]||view);
      button.classList.toggle('active',selected);
      if(selected) button.setAttribute('aria-current','page'); else button.removeAttribute('aria-current');
    });
    toggleMenu(false,false);
    if(focus) document.getElementById('mainContent').focus({preventScroll:true});
  }

  function toggleMenu(force, restore=true) {
    const opening=typeof force==='boolean'?force:!document.body.classList.contains('ws-menu-open');
    const sidebar=document.getElementById('workspaceSidebar');
    document.body.classList.toggle('ws-menu-open',opening);
    document.querySelector('.ws-scrim').hidden=!opening;
    document.querySelectorAll('[aria-controls="workspaceSidebar"]').forEach(b=>b.setAttribute('aria-expanded',String(opening)));
    if(opening) {
      menuReturnFocus=document.activeElement;
      sidebar.querySelector('a,button').focus();
    } else if(restore && menuReturnFocus) {
      menuReturnFocus.focus();menuReturnFocus=null;
    }
  }
  function openLibrary() { sw('library'); }
  document.addEventListener('keydown',event=>{
    const editing=event.target.matches('input,textarea,select,[contenteditable="true"]');
    if(event.key==='/'&&!editing&&!event.ctrlKey&&!event.metaKey){event.preventDefault();toggleSearch();return;}
    if(event.key==='Escape'&&document.getElementById('searchBar').classList.contains('open')){event.preventDefault();closeSearch(true);return;}
    if(!document.body.classList.contains('ws-menu-open'))return;
    if(event.key==='Escape'){event.preventDefault();toggleMenu(false);return;}
    if(event.key!=='Tab')return;
    const nodes=[...document.querySelectorAll('#workspaceSidebar a,#workspaceSidebar button')];
    const first=nodes[0],last=nodes[nodes.length-1];
    if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
    else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
  });
  return {renderHome,refreshPractice,syncNavigation,toggleMenu,openLibrary};
})();
window.WorkspaceUI=WorkspaceUI;
